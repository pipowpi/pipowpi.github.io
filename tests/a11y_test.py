"""Accessibility checks for the built site, in light and dark, on a phone and a desktop.

    python3 tests/a11y_test.py --base http://localhost:8000/ [--axe path/to/axe.min.js]

Our own checks (these fail the run):
  - text contrast: every visible piece of text against the background behind it, at least 4.5:1
    (3:1 for large text: 24px, or 18.66px bold), with the colors the browser actually computed
  - every link, button and form field has a name a screen reader can say
  - every image has alt text (empty alt only for decoration), the page has a language and a title
  - exactly one h1, and headings that do not skip a level on the way down (h2 to h4)
  - no repeated ids
With --axe (CI installs axe-core and passes its path), axe-core runs as well. Its findings are
reported, and only "serious" or "critical" ones fail the run when --axe-strict is set.
Exits 1 if any check fails.
"""
import argparse
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


def no_analytics(target):
    """Answer GoatCounter's script with an empty one, so tests never depend on (or count as) visits."""
    target.route('https://gc.zgo.at/**', lambda r: r.fulfill(status=200, content_type='application/javascript', body=''))

PAGES = ['', 'work/', 'work/rtx-ci/', 'work/xpresso/', 'projects/', 'writing/', 'about/', '404.html']
SIZES = {'390': {'width': 390, 'height': 844}, '1440': {'width': 1440, 'height': 900}}

CHECK_JS = r"""
() => {
  const out = { contrast: [], names: [], images: [], headings: [], ids: [], doc: [] };
  const hidden = (el) => el.closest('[aria-hidden="true"], .sr-only, [hidden], dialog:not([open])');
  const shown = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0 && r.width > 0 && r.height > 0; };
  const short = (el) => (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 50);

  // ---- Contrast. Colors come back from getComputedStyle as rgb()/rgba() or color(srgb ...).
  const parse = (c) => {
    let m = c.match(/rgba?\(([\d.]+),?\s*([\d.]+),?\s*([\d.]+)(?:,?\s*\/?\s*([\d.]+%?))?\)/);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]];
    m = c.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/);
    if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]];
    return null;
  };
  const over = (top, under) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1); };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // The background behind an element: stack translucent backgrounds up to the first opaque one.
  // Returns null when an image or gradient is in the way (can't be judged from styles alone).
  const backdrop = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none' && !/^url\(/.test(s.backgroundImage) && e !== document.body && e !== document.documentElement) return null;
      const c = parse(s.backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    let base = [255, 255, 255, 1];
    if (!layers.length || layers[layers.length - 1][3] < 1) base = parse(getComputedStyle(document.body).backgroundColor) || base;
    return layers.reverse().reduce((acc, c) => over(c, acc), base);
  };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el || seen.has(el) || el.closest('svg, script, style, noscript') || hidden(el) || !shown(el)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const fg = parse(s.color);
    const bg = backdrop(el);
    if (!fg || !bg) continue;
    const size = parseFloat(s.fontSize);
    const large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
    const need = large ? 3 : 4.5;
    // Text inside a disabled control is exempt.
    if (el.closest('[disabled], [aria-disabled="true"]')) continue;
    const r = ratio(over([fg[0], fg[1], fg[2], fg[3] * (+s.opacity || 1)], bg), bg);
    if (r < need) out.contrast.push(`"${n.textContent.trim().slice(0, 40)}" ${r.toFixed(2)}:1 (needs ${need}:1)`);
  }

  // ---- Names for links, buttons and fields.
  const nameOf = (el) => {
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const by = el.getAttribute('aria-labelledby');
    if (by) return by.split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ');
    if (el.id && document.querySelector(`label[for="${el.id}"]`)) return document.querySelector(`label[for="${el.id}"]`).textContent;
    if (el.closest('label')) return el.closest('label').textContent;
    const alt = [...el.querySelectorAll('img[alt]')].map((i) => i.alt).join(' ');
    const titled = [...el.querySelectorAll('svg title')].map((t) => t.textContent).join(' ');
    return (el.textContent + ' ' + alt + ' ' + titled + ' ' + (el.title || '') + ' ' + (el.placeholder || '')).trim();
  };
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link]')) {
    if (el.closest('[aria-hidden="true"]') && el.tabIndex < 0) continue;
    if (el.closest('dialog:not([open])')) continue;
    if (!nameOf(el).trim()) out.names.push(`${el.tagName.toLowerCase()} ${el.outerHTML.slice(0, 80)}`);
  }
  for (const img of document.querySelectorAll('img')) if (!img.hasAttribute('alt')) out.images.push(img.getAttribute('src'));
  for (const svg of document.querySelectorAll('svg[role=img]')) if (!svg.getAttribute('aria-label') && !svg.querySelector('title')) out.images.push('svg role=img without a name');

  // ---- Headings.
  const hs = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter((h) => !h.closest('dialog:not([open])'));
  const h1s = hs.filter((h) => h.tagName === 'H1').length;
  if (h1s !== 1) out.headings.push(`${h1s} h1 elements (want exactly 1)`);
  let last = 0;
  for (const h of hs) { const lvl = +h.tagName[1]; if (last && lvl > last + 1) out.headings.push(`h${last} then h${lvl}: "${short(h)}"`); last = lvl; }

  // ---- Document.
  if (!document.documentElement.lang) out.doc.push('<html> has no lang');
  if (!document.title.trim()) out.doc.push('page has no title');
  const ids = {};
  for (const el of document.querySelectorAll('[id]')) ids[el.id] = (ids[el.id] || 0) + 1;
  out.ids = Object.entries(ids).filter(([, n]) => n > 1).map(([id, n]) => `#${id} x${n}`);
  return out;
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://localhost:8000/')
    ap.add_argument('--axe', help='path to axe.min.js (axe-core); runs axe as well')
    ap.add_argument('--axe-strict', action='store_true', help='fail on serious or critical axe findings')
    ap.add_argument('--report', default='', help='write axe findings to this JSON file')
    args = ap.parse_args()
    axe_src = Path(args.axe).read_text() if args.axe and Path(args.axe).exists() else None
    if args.axe and not axe_src:
        print(f'axe-core not found at {args.axe}; running our own checks only.')
    fails, axe_found, report = [], [], []
    pages = PAGES
    with sync_playwright() as p:
        browser = p.chromium.launch()
        # Plus the first post, when the build has any.
        probe = browser.new_page()
        no_analytics(probe)
        probe.goto(args.base + 'writing/')
        first = probe.evaluate("document.querySelector('#posts li[data-slug]')?.dataset.slug || null")
        probe.close()
        pages = PAGES + ([f'writing/{first}/'] if first else [])
        for theme in ['dark', 'light']:
            for size, vp in SIZES.items():
                ctx = browser.new_context(viewport=vp, reduced_motion='reduce')
                no_analytics(ctx)
                ctx.add_init_script(f"try {{ localStorage.setItem('gkk-theme', '{theme}') }} catch (e) {{}}")
                page = ctx.new_page()
                for path in pages:
                    page.goto(args.base + path, wait_until='networkidle')
                    page.evaluate('document.fonts.ready')
                    # Scroll through once so islands lower down render as visitors would see them.
                    page.evaluate('async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }')
                    page.wait_for_timeout(300)
                    r = page.evaluate(CHECK_JS)
                    where = f'/{path} {theme} {size}px'
                    for kind, items in r.items():
                        for it in dict.fromkeys(items):
                            fails.append(f'{where} [{kind}] {it}')
                    if axe_src:
                        page.evaluate(axe_src)
                        res = page.evaluate("() => axe.run(document, { resultTypes: ['violations'] })")
                        for v in res['violations']:
                            report.append({'page': where, 'id': v['id'], 'impact': v['impact'], 'help': v['help'], 'nodes': [n['target'] for n in v['nodes']][:5]})
                            if v['impact'] in ('serious', 'critical'):
                                axe_found.append(f'{where} [axe {v["impact"]}] {v["id"]}: {v["help"]} ({len(v["nodes"])} found)')
                ctx.close()
        browser.close()
    if args.report:
        Path(args.report).parent.mkdir(parents=True, exist_ok=True)
        Path(args.report).write_text(json.dumps(report, indent=2))
    if axe_found:
        print(f'axe-core findings, serious or critical ({len(axe_found)}):\n  ' + '\n  '.join(axe_found))
        if args.axe_strict:
            fails += axe_found
    elif axe_src:
        print('axe-core: no serious or critical findings.')
    if fails:
        print(f'\nAccessibility checks failed ({len(fails)}):\n  ' + '\n  '.join(fails))
        sys.exit(1)
    print(f'Accessibility checks passed: {len(pages)} pages, 2 themes, 2 sizes.')


if __name__ == '__main__':
    main()
