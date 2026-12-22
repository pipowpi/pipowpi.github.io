"""Frame-pacing and jitter test across desktop, 2x throttled laptop, and 4x throttled phone.

    python3 tests/jitter_test.py --base http://localhost:8000/
"""
import argparse
import sys
from playwright.sync_api import sync_playwright

PAGES = ['', 'work/', 'projects/', 'writing/', 'about/']
DEVICES = [
    {'name': 'desktop-1440', 'viewport': {'width': 1440, 'height': 900}, 'dpr': 1, 'mobile': False, 'cpu': 1, 'p95': 28.0, 'lt': 1},
    {'name': 'laptop-1024-2x', 'viewport': {'width': 1024, 'height': 768}, 'dpr': 2, 'mobile': False, 'cpu': 2, 'p95': 34.0, 'lt': 2},
    {'name': 'phone-390-4x', 'viewport': {'width': 390, 'height': 844}, 'dpr': 2, 'mobile': True, 'cpu': 4, 'p95': 48.0, 'lt': 3},
]

PROBE_JS = """
window.__jitter = { cls: 0, longTasks: [] };
try {
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) if (!e.hadRecentInput) window.__jitter.cls += e.value;
  }).observe({ type: 'layout-shift', buffered: true });
} catch {}
try {
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__jitter.longTasks.push(Math.round(e.duration));
  }).observe({ type: 'longtask', buffered: true });
} catch {}
"""

SAMPLE_SCROLL_JS = """
async () => {
  const deltas = [];
  let running = true;
  let last = performance.now();
  function tick(now) { deltas.push(now - last); last = now; if (running) requestAnimationFrame(tick); }
  requestAnimationFrame(tick);

  const replay = document.querySelector('[data-terrain-replay]');
  if (replay && getComputedStyle(replay).display !== 'none') {
    replay.click();
    await new Promise((r) => setTimeout(r, 900));
  }
  const maxY = Math.max(0, document.body.scrollHeight - window.innerHeight);
  for (let y = 0; y <= maxY; y += 140) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 35));
  }
  await new Promise((r) => setTimeout(r, 350));
  running = false;

  deltas.sort((a, b) => a - b);
  const n = deltas.length || 1;
  return {
    p50: deltas[Math.floor(n * 0.50)] || 0,
    p95: deltas[Math.floor(n * 0.95)] || 0,
    max: deltas[n - 1] || 0,
    dropPct: (deltas.filter((d) => d > 33.4).length / n) * 100,
    cls: window.__jitter.cls,
    longTasks: window.__jitter.longTasks,
  };
}
"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://localhost:8000/')
    args = ap.parse_args()
    fails, rows = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for dev in DEVICES:
            for path in PAGES:
                ctx = browser.new_context(viewport=dev['viewport'], device_scale_factor=dev['dpr'], is_mobile=dev['mobile'], has_touch=dev['mobile'])
                ctx.route('https://gc.zgo.at/**', lambda r: r.fulfill(status=200, content_type='application/javascript', body=''))
                ctx.add_init_script(PROBE_JS)
                page = ctx.new_page()
                if dev['cpu'] > 1:
                    cdp = ctx.new_cdp_session(page)
                    cdp.send('Emulation.setCPUThrottlingRate', {'rate': dev['cpu']})
                page.goto(args.base + path, wait_until='load')
                page.wait_for_timeout(600)
                res = page.evaluate(SAMPLE_SCROLL_JS)
                ctx.close()
                label = f"{dev['name']} /{path}"
                lt = len(res['longTasks'])
                rows.append(f"  {label:<26} p50 {res['p50']:>4.1f}ms  p95 {res['p95']:>5.1f}ms  max {res['max']:>5.1f}ms  drop {res['dropPct']:>4.1f}%  LT {lt}  CLS {res['cls']:.3f}")
                if res['p95'] > dev['p95']: fails.append(f"{label}: p95 {res['p95']:.1f}ms > {dev['p95']}ms")
                if lt > dev['lt']: fails.append(f"{label}: {lt} long tasks > {dev['lt']}")
                if res['cls'] > 0.05: fails.append(f"{label}: CLS {res['cls']:.3f} > 0.05")
        browser.close()
    print('Frame pacing & jitter (climb + full-page scroll):\n' + '\n'.join(rows))
    if fails:
        print('\nJitter budgets missed:\n  ' + '\n  '.join(fails))
        sys.exit(1)

if __name__ == '__main__':
    main()

