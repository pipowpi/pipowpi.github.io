// Runs on every page. Plain JavaScript only (no React), so pages without islands stay light.
// React and the island components are loaded on demand from hydrate.jsx.
// Page-specific modules (terrain.js, git-career.js) are loaded only when their element exists.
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

let onMotionChange = () => {};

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
    onMotionChange();
    return;
  }
  const palette = e.target.closest('[data-palette-open]');
  if (palette) { openPalette(); return; }
  const oc = e.target.closest('[data-overclock]');
  if (oc) {
    const chip = oc.closest('.hero-chip');
    chip.classList.remove('overclock');
    void chip.getBoundingClientRect();
    chip.classList.add('overclock');
    clearTimeout(chip.ocTimer);
    chip.ocTimer = setTimeout(() => chip.classList.remove('overclock'), 4500);
    return;
  }
  const stepBtn = e.target.closest('[data-step-btn]');
  if (stepBtn) {
    const fig = stepBtn.closest('figure');
    const motif = fig?.querySelector('.motif[data-steps]');
    if (motif) {
      motif.dataset.manual = '1';
      stopDiagram(motif, false);
      setDiagramStep(motif, stepBtn.dataset.stepBtn);
    }
    return;
  }
  const stackTab = e.target.closest('[data-stack-tab]');
  if (stackTab) {
    const con = stackTab.closest('[data-stack-console]');
    if (con) {
      con.dataset.activeDomain = stackTab.dataset.stackTab;
      con.querySelectorAll('[data-stack-tab]').forEach((b) => {
        const on = b === stackTab;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
    }
    return;
  }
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

if (!/Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent)) {
  document.querySelectorAll('[data-kbd-hint]').forEach((k) => { k.textContent = 'Ctrl K'; });
}
function openPalette() { import('./palette.js').then((m) => m.openPalette()); }
document.addEventListener('keydown', (e) => {
  const tab = e.target.closest?.('[data-stack-tab]');
  if (tab && ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
    const con = tab.closest('[data-stack-console]');
    const tabs = [...(con?.querySelectorAll('[data-stack-tab]') || [])];
    const i = tabs.indexOf(tab);
    if (i >= 0 && tabs.length) {
      e.preventDefault();
      const step = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      next.click();
      return;
    }
  }
  const typing = e.target.closest('input, textarea, select, [contenteditable]');
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) {
    e.preventDefault();
    openPalette();
  }
});

if (document.querySelector('script[data-goatcounter]')) import('./analytics.js');
document.querySelectorAll('[data-scroll-end]').forEach((el) => { el.scrollLeft = el.scrollWidth; });

const spy = document.querySelector('nav[data-spy]');
if (spy) {
  const items = [...spy.querySelectorAll('a[href^="#"]')]
    .map((a) => ({ id: a.getAttribute('href').slice(1), a, sec: document.getElementById(a.getAttribute('href').slice(1)) }))
    .filter((x) => x.sec);
  if (items.length) {
    let raf = 0;
    const syncSpy = () => {
      raf = 0;
      spy.toggleAttribute('data-stuck', spy.getBoundingClientRect().top <= 66);
      const offset = 150;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = items[0].id;
      if (atBottom) {
        current = items[items.length - 1].id;
      } else {
        for (const it of items) {
          if (it.sec.getBoundingClientRect().top <= offset) current = it.id;
        }
      }
      items.forEach(({ a, id }) => (id === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(syncSpy); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('hashchange', onScroll);
    syncSpy();
  }
}

const LOOPS = '.rot, .ping, .busy-fill, .tline, .conn, .mt-spin, .mt-scan, .tassel, .door-glow, .chip-comet, .chip-ticker, .chip-led, .terrain-trail-comet, .st-blink, .st-beam, .st-bar, .st-pulse-dot, .st-led, .st-arrow, .st-step-3, .st-step-4, .st-step-5, .st-tok-3, .st-stride, .st-trace-dot, .st-scan-y, .cue-dash, .cue-dash-rev, .cue-pulse, .cue-scan-bar, .cue-wave, .sim-sbx, .sim-sbx-bar, .sim-vm, .sim-pkt, .sim-block, .ag-chip, .ag-step, .ag-orbit, .ag-pkt, .act-spin, .act-pulse, .act-code, .act-wrench, .act-pen, .act-ink, [class*="animate-"]';
let watchLoops = () => {};
if ('IntersectionObserver' in window) {
  const kids = new Map();
  const shown = new Map();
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
    const host = el.closest('.hero-chip, .motif, .hero-stage') || el.parentElement;
    if (!kids.has(host)) { kids.set(host, new Set()); io.observe(host); }
    kids.get(host).add(el);
    if (shown.has(host)) el.toggleAttribute('data-paused', !shown.get(host));
  });
  requestAnimationFrame(watchLoops);
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduceMotion.matches || html.getAttribute('data-motion') === 'off';
reduceMotion.addEventListener?.('change', () => { restartDiagrams(); onMotionChange(); });

const timers = new Map();
function syncDiagramButtons(el) {
  const fig = el.closest('figure');
  if (!fig) return;
  fig.querySelectorAll('[data-step-btn]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.stepBtn === el.dataset.step));
  });
}
function setDiagramStep(el, step) {
  el.dataset.step = String(step);
  syncDiagramButtons(el);
}
function stopDiagram(el, rest) {
  clearInterval(timers.get(el));
  timers.delete(el);
  if (rest) setDiagramStep(el, el.dataset.rest);
}
function startDiagram(el) {
  if (timers.has(el) || still() || el.dataset.manual === '1') return;
  const n = Number(el.dataset.steps);
  timers.set(el, setInterval(() => {
    if (!el.isConnected) { stopDiagram(el); dio.unobserve(el); return; }
    setDiagramStep(el, (Number(el.dataset.step) + 1) % n);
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
function restartDiagrams() {
  if (!dio) return;
  document.querySelectorAll('.motif[data-steps]').forEach((el) => {
    delete el.dataset.manual;
    stopDiagram(el, still());
    dio.unobserve(el);
    dio.observe(el);
  });
}
watchDiagrams();
let pending = false;
new MutationObserver((muts) => {
  if (pending || !muts.some((m) => m.addedNodes.length)) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; watchDiagrams(); watchLoops(); });
}).observe(document.getElementById('root'), { childList: true, subtree: true });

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
    islands.forEach((el) => { io.observe(el.firstElementChild || el); });
  } else hydrate(islands);
}

// ---- Home Hero 3D WebGL2 Career Terrain (loaded only on Home, after load so LCP paints first).
if (document.querySelector('[data-terrain-hero]')) {
  const startTerrain = () => requestAnimationFrame(() => setTimeout(() => {
    import('./terrain.js').then((m) => m.initCareerTerrain(still, html));
  }, 0));
  if (document.readyState === 'complete') startTerrain();
  else window.addEventListener('load', startTerrain, { once: true });
}

// ---- Work page Git Career Graph inspector (loaded only on Work).
if (document.querySelector('[data-git-career]')) {
  import('./git-career.js').then((m) => m.initGitCareer());
}

// ---- Per-page uniform Canvas2D backdrop (cross-fades smoothly on Home as Hero scrolls out).
// When motion is paused (prefers-reduced-motion or Pause toggle), draws one settled frame and
// stops the rAF loop completely, redrawing only on resize, theme change, or scroll.
function initVectorField() {
  const canvas = document.querySelector('[data-vector-bg]');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const page = canvas.dataset.page || 'home';
  const hero = document.querySelector('[data-terrain-hero]');
  let blend = hero ? 0 : 1;
  let targetBlend = blend;
  const smoothstep = (k) => k * k * (3 - 2 * k);

  let w = 0, h = 0, t = 0;
  let mx = 0, my = 0, tx = 0, ty = 0, hasMouse = false;
  let accent = '#FFB224', teal = '#38C9B0', lime = '#C3E26B', ink = '#EEEDEA';
  let rafId = 0;
  let dirty = false;

  function drawWireframeTerrain(alphaScale = 1) {
    if (alphaScale <= 0.01) return;
    const rows = 18;
    ctx.lineWidth = 1.15;
    for (let r = 0; r < rows; r++) {
      const baseY = h * (0.08 + (r / (rows - 1)) * 0.86);
      const col = r < 6 ? teal : r < 12 ? lime : accent;
      ctx.strokeStyle = r % 3 === 0 ? ink : col;
      ctx.globalAlpha = (r % 3 === 0 ? 0.085 : 0.145) * alphaScale;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const dx = mx - x;
        const dy = my - baseY;
        const dist = Math.hypot(dx, dy);
        const pull = Math.max(0, 1 - dist / (Math.min(w, h) * 0.45));
        const wave = Math.sin(x * 0.0045 + t * 0.6 + r * 0.55) * 14 + Math.cos(x * 0.009 - t * 0.4) * 7;
        const y = baseY + wave - pull * pull * 28;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.055 * alphaScale;
    for (let x = 80; x < w; x += 120) {
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        const baseY = h * (0.08 + (r / (rows - 1)) * 0.86);
        const dist = Math.hypot(mx - x, my - baseY);
        const pull = Math.max(0, 1 - dist / (Math.min(w, h) * 0.45));
        const wave = Math.sin(x * 0.0045 + t * 0.6 + r * 0.55) * 14 + Math.cos(x * 0.009 - t * 0.4) * 7;
        const y = baseY + wave - pull * pull * 28;
        if (r === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawBlueprintDots(alphaScale = 1) {
    if (alphaScale <= 0.01) return;
    const gap = w < 640 ? 28 : 26;
    const rad = Math.min(w, h) * 0.34;
    const radSq = rad * rad;
    const hot = [];

    // Batch all resting dots into 1 path and resting ticks into 1 path (~2 draw calls instead of ~1,800).
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.105 * alphaScale;
    ctx.beginPath();
    let row = 0;
    for (let y = gap * 0.5; y < h; y += gap, row++) {
      let col = 0;
      for (let x = gap * 0.5; x < w; x += gap, col++) {
        const dx = mx - x;
        const dy = my - y;
        const dSq = dx * dx + dy * dy;
        const isTick = row % 4 === 1 && col % 4 === 1;
        if (dSq < radSq) {
          const prox = 1 - Math.sqrt(dSq) / rad;
          if (prox > 0.25) { hot.push(x, y, prox, isTick ? 1 : 0); continue; }
        }
        if (!isTick) ctx.rect(x - 1, y - 1, 2, 2);
      }
    }
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.13 * alphaScale;
    ctx.beginPath();
    for (let y = gap * 1.5; y < h; y += gap * 4) {
      for (let x = gap * 1.5; x < w; x += gap * 4) {
        ctx.moveTo(x - 3.5, y); ctx.lineTo(x + 3.5, y);
        ctx.moveTo(x, y - 3.5); ctx.lineTo(x, y + 3.5);
      }
    }
    ctx.stroke();

    if (hot.length) {
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.28 * alphaScale;
      ctx.beginPath();
      for (let i = 0; i < hot.length; i += 4) {
        if (!hot[i + 3]) {
          const s = 2.2 + hot[i + 2] * 1.4;
          ctx.rect(hot[i] - s * 0.5, hot[i + 1] - s * 0.5, s, s);
        }
      }
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.34 * alphaScale;
      ctx.beginPath();
      for (let i = 0; i < hot.length; i += 4) {
        if (hot[i + 3]) {
          const x = hot[i], y = hot[i + 1];
          ctx.moveTo(x - 3.5, y); ctx.lineTo(x + 3.5, y);
          ctx.moveTo(x, y - 3.5); ctx.lineTo(x, y + 3.5);
        }
      }
      ctx.stroke();
    }
  }

  function drawFrame() {
    ctx.clearRect(0, 0, w, h);
    if (page === 'home') {
      drawBlueprintDots(1 - blend * 0.78);
      drawWireframeTerrain(blend * 0.52);
    } else {
      drawBlueprintDots(0.75);
    }
    ctx.globalAlpha = 1;
  }

  function scheduleStaticDraw() {
    if (dirty || rafId) return;
    dirty = true;
    requestAnimationFrame(() => {
      dirty = false;
      blend = targetBlend;
      drawFrame();
    });
  }

  function updateScrollBlend() {
    if (!hero) { targetBlend = 1; return; }
    const hh = Math.max(1, hero.offsetHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / hh));
    const k = Math.min(1, Math.max(0, (p - 0.14) / 0.56));
    targetBlend = smoothstep(k);
    if (still()) scheduleStaticDraw();
  }
  if (hero) {
    updateScrollBlend();
    window.addEventListener('scroll', updateScrollBlend, { passive: true });
    window.addEventListener('resize', updateScrollBlend, { passive: true });
  }

  const syncCols = () => {
    const cs = getComputedStyle(html);
    accent = cs.getPropertyValue('--accent').trim() || '#FFB224';
    teal = cs.getPropertyValue('--teal').trim() || '#38C9B0';
    lime = cs.getPropertyValue('--lime').trim() || '#C3E26B';
    ink = cs.getPropertyValue('--ink').trim() || '#EEEDEA';
    if (still()) scheduleStaticDraw();
  };
  syncCols();
  new MutationObserver(syncCols).observe(html, { attributes: true, attributeFilter: ['data-theme'] });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!hasMouse) { mx = tx = w * 0.72; my = ty = h * 0.42; }
    if (page !== 'home' || still() || (blend <= 0.01 && targetBlend <= 0.01)) {
      scheduleStaticDraw();
    }
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  let lastDraw = 0;
  function render(now) {
    if (still() || page !== 'home') {
      rafId = 0;
      blend = targetBlend;
      drawFrame();
      return;
    }
    if (!document.hidden) {
      if (hero) {
        blend += (targetBlend - blend) * 0.14;
        if (Math.abs(targetBlend - blend) < 0.005) blend = targetBlend;
      }
      // Pause completely while at the top in the 3D WebGL2 Hero (0% Canvas2D CPU overlap).
      if (hero && blend <= 0.01 && targetBlend <= 0.01) {
        rafId = 0;
        drawFrame();
        return;
      }
      if (now - lastDraw >= 40) {
        lastDraw = now;
        mx += (tx - mx) * 0.14;
        my += (ty - my) * 0.14;
        drawFrame();
        if (blend > 0.01) t += 0.032;
      }
    }
    rafId = requestAnimationFrame(render);
  }

  function wake() {
    if (still() || page !== 'home') { scheduleStaticDraw(); return; }
    if (hero && blend <= 0.01 && targetBlend <= 0.01) return;
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  if (hero) {
    window.addEventListener('scroll', wake, { passive: true });
  }
  if (page === 'home') {
    window.addEventListener('pointermove', (e) => {
      hasMouse = true;
      tx = e.clientX;
      ty = e.clientY;
    }, { passive: true });
  }

  function syncLoop() {
    if (still() || page !== 'home') {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      scheduleStaticDraw();
    } else {
      drawFrame();
      wake();
    }
  }
  onMotionChange = syncLoop;
  syncLoop();
}
requestAnimationFrame(() => setTimeout(initVectorField, 0));

// ---- Subtle opacity-only scroll-reveal for below-the-fold sections (zero vertical jump).
if ('IntersectionObserver' in window && !still()) {
  const sections = [...document.querySelectorAll('main section')];
  const ro = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.dataset.reveal = 'in'; ro.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -2% 0px', threshold: 0.03 });
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top > window.innerHeight * 0.92) {
      s.dataset.reveal = '';
      ro.observe(s);
    }
  });
}
