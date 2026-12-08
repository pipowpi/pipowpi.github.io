"""Visual check: screenshots of this build compared with the live site, page by page.

    python3 tests/visual_diff.py --base http://localhost:8000/ --ref https://pipowpi.github.io/ --out .screens/visual

Takes a full-page screenshot of each page at 390 and 1440px, in light and dark, with animations
paused, from both sites, and compares them pixel by pixel (the footer's build stamp is masked, since
it changes on every build). A page counts as changed when its height differs or more than 0.2% of
its pixels differ. Changed pages are saved as before / after / diff images in --out.

Exits 1 when anything changed, unless --approve is passed. In CI, a pull request passes this check
once the "visual change ok" label is added, after looking at the images: the label is the approval.
A page that does not exist on the live site yet is listed as new, not as a failure.
"""
import argparse
import sys
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright


def no_analytics(target):
    """Answer GoatCounter's script with an empty one, so tests never depend on (or count as) visits."""
    target.route('https://gc.zgo.at/**', lambda r: r.fulfill(status=200, content_type='application/javascript', body=''))

PAGES = ['', 'work/', 'projects/', 'writing/', 'about/', '404.html']
WIDTHS = [390, 1440]
THRESHOLD = 0.002  # share of pixels that may differ (antialiasing noise)
STAMP = 'footer p:has-text("Built and tested"), footer p:has-text("Local build"), footer p:has-text("GoatCounter")'


def probe(url):
    """Return ('ok', status), ('missing', 404), or ('error', reason) so outages never look like new pages."""
    try:
        with urllib.request.urlopen(urllib.request.Request(url, method='HEAD'), timeout=20) as r:
            return ('ok', r.status) if r.status < 400 else ('error', f'HTTP {r.status}')
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return ('missing', 404)
        return ('error', f'HTTP {e.code}')
    except Exception as e:
        return ('error', f'{type(e).__name__}: {e}')


def shoot(ctx, url, path):
    page = ctx.new_page()
    page.goto(url, wait_until='networkidle')
    page.evaluate('document.fonts.ready')
    page.evaluate('async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }')
    page.wait_for_timeout(500)
    page.screenshot(path=str(path), full_page=True, mask=[page.locator(STAMP)], animations='disabled')
    page.close()


def compare(a_path, b_path, diff_path):
    a, b = Image.open(a_path).convert('RGB'), Image.open(b_path).convert('RGB')
    if a.size != b.size:
        return f'height {a.size[1]}px -> {b.size[1]}px'
    d = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 24 else 0)
    share = sum(d.histogram()[255:]) / (a.size[0] * a.size[1])
    if share <= THRESHOLD:
        return None
    # Diff image: the new screenshot, faded, with changed pixels in magenta.
    faded = Image.blend(b, Image.new('RGB', b.size, (255, 255, 255)), 0.7)
    faded.paste(Image.new('RGB', b.size, (230, 0, 160)), mask=d)
    faded.save(diff_path)
    return f'{share * 100:.2f}% of pixels'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', required=True, help='this build')
    ap.add_argument('--ref', required=True, help='the site to compare against (the live site)')
    ap.add_argument('--out', default='.screens/visual')
    ap.add_argument('--approve', action='store_true', help='report changes without failing')
    args = ap.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    changed, new, errors = [], [], []
    compared = 0
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for theme in ['dark', 'light']:
            for w in WIDTHS:
                ctx = browser.new_context(viewport={'width': w, 'height': 900}, reduced_motion='reduce')
                no_analytics(ctx)
                ctx.add_init_script(f"try {{ localStorage.setItem('gkk-theme', '{theme}'); localStorage.setItem('gkk-motion', 'off') }} catch (e) {{}}")
                for path in PAGES:
                    name = f'{(path.strip("/").replace("/", "-").replace(".html", "") or "home")}-{w}-{theme}'
                    status, detail = probe(args.ref + path)
                    if status == 'missing':
                        new.append(name)
                        continue
                    if status == 'error':
                        errors.append(f'{name}: baseline unreachable ({detail})')
                        continue
                    before, after, diff = out / f'{name}-before.png', out / f'{name}-after.png', out / f'{name}-diff.png'
                    shoot(ctx, args.ref + path, before)
                    shoot(ctx, args.base + path, after)
                    compared += 1
                    what = compare(before, after, diff)
                    if what:
                        changed.append(f'{name}: {what}')
                    else:
                        before.unlink()
                        after.unlink()
                ctx.close()
        browser.close()
    if new:
        print(f'New pages (not on {args.ref} yet): {", ".join(new)}')
    if errors:
        print(f'Baseline fetch errors ({len(errors)}):\n  ' + '\n  '.join(errors))
        sys.exit(1)
    if compared == 0:
        print(f'No visual comparisons ran against {args.ref}.')
        sys.exit(1)
    if not changed:
        print(f'No visual changes against {args.ref} ({compared} comparisons ran).')
        return
    print(f'Visual changes against {args.ref} ({len(changed)} of {compared} comparisons); before, after and diff images are in {out}/:\n  ' + '\n  '.join(changed))
    if args.approve:
        print('Approved (--approve): not failing.')
        return
    print('\nIf these changes are intended, add the "visual change ok" label to the pull request.')
    sys.exit(1)


if __name__ == '__main__':
    main()
