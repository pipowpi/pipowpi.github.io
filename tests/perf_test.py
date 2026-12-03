"""Speed budgets for the built site, measured the way a mid-range phone on a slow connection sees it.

    python3 tests/perf_test.py --base http://localhost:8000/ --dist dist

Each page is loaded in Chromium at 390x844 with the CPU slowed 4x and the network held to about
1.6 Mbps with 150 ms of latency (the "slow 4G" profile Lighthouse uses for phones). Budgets:
  - Largest Contentful Paint (main content on screen) within 2.0 s
  - Cumulative Layout Shift (things jumping around) under 0.05, including after the web fonts arrive
    and while scrolling to the end of the page
  - JavaScript the page downloads by the time it has been scrolled to the end, compressed (gzip), under 100 KB; CSS under 30 KB
  - total page weight, compressed, under 600 KB
GitHub Pages serves files gzip-compressed; the local server does not, so sizes are gzipped here from
the built files. Exits 1 if any budget is missed.
"""
import argparse
import gzip
import sys
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright


def no_analytics(target):
    """Answer GoatCounter's script with an empty one, so tests never depend on (or count as) visits."""
    target.route('https://gc.zgo.at/**', lambda r: r.fulfill(status=200, content_type='application/javascript', body=''))

PAGES = ['', 'work/', 'projects/', 'writing/', 'about/']
BUDGET = {'lcp': 2000, 'cls': 0.05, 'js': 100_000, 'css': 30_000, 'total': 600_000}
NETWORK = {'offline': False, 'latency': 150, 'downloadThroughput': 1.6 * 1024 * 1024 / 8, 'uploadThroughput': 750 * 1024 / 8}

OBSERVE_JS = """
window.__perf = { lcp: 0, cls: 0 };
new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
"""


def gz(path):
    return len(gzip.compress(path.read_bytes(), 9)) if path.is_file() else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://localhost:8000/')
    ap.add_argument('--dist', default='dist')
    args = ap.parse_args()
    dist = Path(args.dist)
    base_path = urlparse(args.base).path
    fails, rows = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for theme in ['dark', 'light']:
            for path in PAGES:
                ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
                no_analytics(ctx)
                ctx.add_init_script(f"try {{ localStorage.setItem('gkk-theme', '{theme}') }} catch (e) {{}}")
                ctx.add_init_script(OBSERVE_JS)
                page = ctx.new_page()
                cdp = ctx.new_cdp_session(page)
                cdp.send('Network.enable')
                cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
                cdp.send('Network.emulateNetworkConditions', NETWORK)
                cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
                files = []
                page.on('response', lambda r: files.append(r.url))
                page.goto(args.base + path, wait_until='load')
                page.wait_for_timeout(2500)  # fonts, hydration of anything on screen, late shifts
                lcp = page.evaluate('window.__perf.lcp')
                if lcp > BUDGET['lcp']:  # shared CI machines are noisy: one retry, best result counts
                    files.clear()
                    page.reload(wait_until='load')
                    page.wait_for_timeout(2500)
                    lcp = min(lcp, page.evaluate('window.__perf.lcp'))
                # Scroll to the end, so islands lower down load (their JS counts) and any shift they cause counts.
                page.evaluate('async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } }')
                page.wait_for_timeout(2500)
                m = {'lcp': lcp, 'cls': page.evaluate('window.__perf.cls')}
                local = [dist / urlparse(u).path[len(base_path):].lstrip('/') for u in files if u.startswith(args.base)]
                local = [f / 'index.html' if f.is_dir() else f for f in local]
                js = sum(gz(f) for f in local if f.suffix == '.js')
                css = sum(gz(f) for f in local if f.suffix == '.css')
                total = sum(gz(f) for f in local)
                name = f'/{path} ({theme})'
                rows.append(f'  {name:<22} LCP {m["lcp"]:>5.0f} ms   CLS {m["cls"]:.3f}   JS {js / 1000:>5.1f} KB   CSS {css / 1000:>4.1f} KB   total {total / 1000:>5.1f} KB')
                if m['lcp'] > BUDGET['lcp']: fails.append(f'{name}: LCP {m["lcp"]:.0f} ms, budget {BUDGET["lcp"]} ms')
                if m['cls'] > BUDGET['cls']: fails.append(f'{name}: layout shift {m["cls"]:.3f}, budget {BUDGET["cls"]}')
                if js > BUDGET['js']: fails.append(f'{name}: {js / 1000:.1f} KB of JavaScript, budget {BUDGET["js"] / 1000:.0f} KB')
                if css > BUDGET['css']: fails.append(f'{name}: {css / 1000:.1f} KB of CSS, budget {BUDGET["css"] / 1000:.0f} KB')
                if total > BUDGET['total']: fails.append(f'{name}: {total / 1000:.1f} KB in total, budget {BUDGET["total"] / 1000:.0f} KB')
                ctx.close()
        browser.close()
    print('Speed (phone, 4x slower CPU, slow 4G; sizes gzipped):')
    print('\n'.join(rows))
    if fails:
        print(f'\nSpeed budgets missed ({len(fails)}):\n  ' + '\n  '.join(fails))
        sys.exit(1)
    print('All speed budgets met.')


if __name__ == '__main__':
    main()
