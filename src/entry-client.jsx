// Runs on every page. Plain JavaScript only (no React), so pages without islands stay light.
// React and the island components are loaded on demand from hydrate.jsx.
const html = document.documentElement;

// ---- Theme: follows the system setting (boot script in build.mjs) until the visitor uses the toggle,
// which is remembered in localStorage.
function setTheme(next) {
  html.setAttribute('data-theme', next);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', next === 'dark' ? '#121316' : '#F4F4F2'));
  syncThemeButtons();
}
function savedTheme() {
  try { return localStorage.getItem('gkk-theme'); } catch (e) { return null; }
}
window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', (e) => {
  if (!savedTheme()) setTheme(e.matches ? 'light' : 'dark');
});

function syncThemeButtons() {
  const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
    b.setAttribute('aria-label', `Switch to ${next} mode`);
    b.title = `Switch to ${next} mode`;
  });
}

// ---- Motion toggle: pauses every animation on the site, remembered in localStorage.
function syncMotionButtons() {
  const off = html.getAttribute('data-motion') === 'off';
  document.querySelectorAll('[data-motion-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(off));
    const label = b.querySelector('.motion-label');
    if (label) label.textContent = off ? 'Play animations' : 'Pause animations';
  });
}

function store(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
}

document.addEventListener('click', (e) => {
  const theme = e.target.closest('[data-theme-toggle]');
  if (theme) {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    store('gkk-theme', next);
    setTheme(next);
    return;
  }
  const motion = e.target.closest('[data-motion-toggle]');
  if (motion) {
    const off = html.getAttribute('data-motion') !== 'off';
    if (off) html.setAttribute('data-motion', 'off'); else html.removeAttribute('data-motion');
    store('gkk-motion', off ? 'off' : 'on');
    syncMotionButtons();
    restartDiagrams();
    return;
  }
  const palette = e.target.closest('[data-palette-open]');
  if (palette) { openPalette(); return; }
  // ---- The π chip's LED: a small easter egg that "overclocks" the chip for a few seconds.
  const oc = e.target.closest('[data-overclock]');
  if (oc) {
    const chip = oc.closest('.hero-chip');
    chip.classList.remove('overclock');
    void chip.getBoundingClientRect(); // restart the animation if clicked again
    chip.classList.add('overclock');
    clearTimeout(chip.ocTimer);
    chip.ocTimer = setTimeout(() => chip.classList.remove('overclock'), 4500);
    return;
  }
  // ---- Phone panels (Collapsible): open and close.
  const clps = e.target.closest('[data-clps]');
  if (clps) {
    const box = clps.parentElement;
    const open = !box.hasAttribute('data-open');
    box.toggleAttribute('data-open', open);
    clps.setAttribute('aria-expanded', String(open));
    clps.querySelector('.clps-text').textContent = `${open ? 'Hide' : 'Show'} ${clps.dataset.label}`;
    clps.querySelector('.clps-sign').textContent = open ? '−' : '+';
  }
});
syncThemeButtons();
syncMotionButtons();

// ---- ⌘K / Ctrl+K / "/" opens the jump box (palette.js, loaded the first time it is used).
// The header hint says ⌘K on Apple devices and Ctrl K everywhere else.
if (!/Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent)) {
  document.querySelectorAll('[data-kbd-hint]').forEach((k) => { k.textContent = 'Ctrl K'; });
}
function openPalette() { import('./palette.js').then((m) => m.openPalette()); }
document.addEventListener('keydown', (e) => {
  const typing = e.target.closest('input, textarea, select, [contenteditable]');
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) {
    e.preventDefault();
    openPalette();
  }
});

// ---- Visitor counts (GoatCounter), only when the site has it turned on (SITE.goatcounter).
if (document.querySelector('script[data-goatcounter]')) import('./analytics.js');

// ---- Wide charts that scroll sideways on phones start at their newest end.
document.querySelectorAll('[data-scroll-end]').forEach((el) => { el.scrollLeft = el.scrollWidth; });

// ---- On-page menus marked data-spy underline the section being read.
const spy = document.querySelector('nav[data-spy]');
if (spy && 'IntersectionObserver' in window) {
  const links = new Map([...spy.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
  const visible = new Set();
  const so = new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? visible.add(en.target.id) : visible.delete(en.target.id)));
    const current = [...links.keys()].find((id) => visible.has(id));
    links.forEach((a, id) => (id === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  }, { rootMargin: '-120px 0px -55% 0px' });
  links.forEach((_, id) => { const sec = document.getElementById(id); if (sec) so.observe(sec); });
}

// ---- Pause looping CSS animations while they are off screen. Each animated element is watched
// through its parent, because a moving element can be clipped out of view by its own animation.
const LOOPS = '.rot, .ping, .busy-fill, .tline, .conn, .mt-spin, .mt-scan, .tassel, .door-glow, .chip-comet, .chip-ticker, .chip-led, [class*="animate-"]';
// Each loop is watched through its HTML container (the chip or the diagram, not an inner SVG
// element, whose box browsers measure differently). Scanned again when islands add new loops.
let watchLoops = () => {};
if ('IntersectionObserver' in window) {
  const kids = new Map();     // container -> its looping elements
  const shown = new Map();    // container -> on screen?
  const seen = new WeakSet();
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      shown.set(en.target, en.isIntersecting);
      kids.get(en.target).forEach((el) => el.toggleAttribute('data-paused', !en.isIntersecting));
    }
  });
  watchLoops = () => document.querySelectorAll(LOOPS).forEach((el) => {
    if (seen.has(el)) return;
    seen.add(el);
    const host = el.closest('.hero-chip, .motif') || el.parentElement;
    if (!kids.has(host)) { kids.set(host, new Set()); io.observe(host); }
    kids.get(host).add(el);
    if (shown.has(host)) el.toggleAttribute('data-paused', !shown.get(host));
  });
  requestAnimationFrame(watchLoops);
}

// ---- Diagrams (components/Diagrams.jsx): each stepped drawing holds one prerendered frame per step.
// While it is on screen and motion is allowed, advance data-step every data-ms; otherwise it shows
// its resting frame (data-rest). No React involved.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduceMotion.matches || html.getAttribute('data-motion') === 'off';
const timers = new Map();
function stopDiagram(el, rest) {
  clearInterval(timers.get(el));
  timers.delete(el);
  if (rest) el.dataset.step = el.dataset.rest;
}
function startDiagram(el) {
  if (timers.has(el) || still()) return;
  const n = Number(el.dataset.steps);
  timers.set(el, setInterval(() => {
    if (!el.isConnected) { stopDiagram(el); dio.unobserve(el); return; } // removed by an island re-render
    el.dataset.step = String((Number(el.dataset.step) + 1) % n);
  }, Number(el.dataset.ms)));
}
const dio = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => entries.forEach((en) => (en.isIntersecting ? startDiagram(en.target) : stopDiagram(en.target))))
  : null;
const watched = new WeakSet();
function watchDiagrams() {
  if (!dio) return;
  document.querySelectorAll('.motif[data-steps]').forEach((el) => {
    if (!watched.has(el)) { watched.add(el); dio.observe(el); }
  });
}
// Called when the pause button is pressed: stop everything at rest, or re-check what is on screen.
function restartDiagrams() {
  if (!dio) return;
  document.querySelectorAll('.motif[data-steps]').forEach((el) => {
    stopDiagram(el, still());
    dio.unobserve(el);
    dio.observe(el);
  });
}
watchDiagrams();
// Islands (the writing list) can add or replace diagrams after the page loads.
let pending = false;
new MutationObserver(() => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; watchDiagrams(); watchLoops(); });
}).observe(document.getElementById('root'), { childList: true, subtree: true });

// ---- Islands: load React and hydrate only the interactive parts, each one as it comes near the
// screen. Until then the server-rendered HTML is already complete, so nothing is missing.
const islands = [...document.querySelectorAll('[data-island]')];
if (islands.length) {
  const hydrate = (els) => import('./hydrate.jsx').then((m) => m.hydrateIslands(els));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const near = entries.filter((en) => en.isIntersecting).map((en) => en.target);
      if (!near.length) return;
      near.forEach((el) => io.unobserve(el));
      hydrate(near);
    }, { rootMargin: '300px 0px' });
    // display: contents boxes have no size, so watch each island's first child element.
    islands.forEach((el) => { io.observe(el.firstElementChild || el); });
  } else hydrate(islands);
}
