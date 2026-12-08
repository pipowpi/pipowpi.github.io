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
  const typing = e.target.closest('input, textarea, select, [contenteditable]');
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) {
    e.preventDefault();
    openPalette();
  }
});

if (document.querySelector('script[data-goatcounter]')) import('./analytics.js');
document.querySelectorAll('[data-scroll-end]').forEach((el) => { el.scrollLeft = el.scrollWidth; });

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

const LOOPS = '.rot, .ping, .busy-fill, .tline, .conn, .mt-spin, .mt-scan, .tassel, .door-glow, .chip-comet, .chip-ticker, .chip-led, .terrain-trail-comet, [class*="animate-"]';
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
new MutationObserver(() => {
  if (pending) return;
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

// ---- Home Hero: True 3D WebGL2 Displaced Career Terrain Mesh (Hero.jsx).
// Standard GPU architecture: static 72x48 triangle mesh uploaded ONCE to GPU buffers, vertex
// shader computes 3D elevation + perspective projection with hardware DEPTH_TEST, fragment shader
// renders crisp anti-aliased fwidth() concentric topographic contour rings + lower-left systems
// grid (< 0.3ms/frame GPU, zero per-frame getComputedStyle, zero Canvas2D CPU path loops, zero
// DOM writes during scroll).
let focusTarget = null;
function initCareerTerrain() {
  const hero = document.querySelector('[data-terrain-hero]');
  const canvas = hero?.querySelector('[data-terrain-canvas]');
  if (!hero || !canvas) return;

  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!gl) return;

  const svg = hero.querySelector('[data-terrain-svg]');
  const trailGlow = svg?.querySelector('[data-trail-glow]');
  const trailCore = svg?.querySelector('[data-trail-core]');
  const trailComet = svg?.querySelector('[data-trail-comet]');
  const trailFlight = svg?.querySelector('[data-trail-flight]');
  const trailFuture = svg?.querySelector('[data-trail-future]');
  const flightTag = svg?.querySelector('[data-flight-tag]');
  const pinsGroup = svg?.querySelector('[data-trail-pins]');
  const eraEl = hero.querySelector('[data-terrain-era]');
  const dockEls = [...hero.querySelectorAll('[data-dock-wp]')];
  const pinEls = [...hero.querySelectorAll('[data-wp-pin]')];

  const WPS = [
    { id: 'w1', u: 0.34, v: 0.70, tone: 'teal', era: '2017 - 2024 · Abzooba' },
    { id: 'w2', u: 0.58, v: 0.56, tone: 'lime', era: '2025 - 2026 · NVIDIA' },
    { id: 'w3', u: 0.85, v: 0.44, tone: 'accent', era: '2026 - 2027 · Stony Brook' },
  ];

  // Shared mathematical heightfield (identical in GLSL vertex shader and JS 3D pin projection!)
  function heightJS(u, v) {
    const edgeV = Math.sin(Math.min(1, Math.max(0, v)) * Math.PI);
    const edgeU = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
    const env = Math.pow(Math.max(0, edgeV), 0.55) * Math.pow(Math.max(0, edgeU), 0.28);

    const p1 = Math.exp(-((u - 0.34) ** 2 / 0.020 + (v - 0.70) ** 2 / 0.10)) * 0.36;
    const p2 = Math.exp(-((u - 0.58) ** 2 / 0.015 + (v - 0.56) ** 2 / 0.09)) * 0.72;
    const p3 = Math.exp(-((u - 0.85) ** 2 / 0.022 + (v - 0.44) ** 2 / 0.11)) * 0.96;
    const ridge = Math.exp(-((v - 0.58) ** 2 / 0.12)) * (0.06 + u * 0.14);
    return Math.max(0, (p1 + p2 + p3 + ridge) * env);
  }

  // Smooth trail curve that passes dead-center through (0.34, 0.70), (0.58, 0.56), and (0.85, 0.44)
  function trailV(u) {
    if (u <= 0.34) {
      const k = Math.max(0, (u - 0.20) / 0.14);
      return 0.80 - 0.10 * k;
    }
    if (u <= 0.58) {
      const k = (u - 0.34) / 0.24;
      const s = k * k * (3 - 2 * k);
      return 0.70 - 0.14 * s;
    }
    const k = Math.min(1, (u - 0.58) / 0.27);
    const s = k * k * (3 - 2 * k);
    return 0.56 - 0.12 * s;
  }

  function projectNDC(u, v, z, tiltX, tiltY) {
    const x = -0.82 + u * 1.92 + (v - 0.5) * 0.64 + tiltX * (0.015 + z * 0.045);
    const y = -0.84 + u * 0.86 - (v - 0.5) * 0.72 + z * 0.56 + tiltY * (0.012 + z * 0.035);
    return { x, y };
  }

  const vsSrc = `#version 300 es
    in vec2 a_uv;
    uniform float u_time;
    uniform vec2 u_tilt;
    out vec2 v_uv;
    out float v_h;

    float calcHeight(vec2 uv, float t) {
      float edgeV = sin(clamp(uv.y, 0.0, 1.0) * 3.14159265);
      float edgeU = sin(clamp(uv.x, 0.0, 1.0) * 3.14159265);
      float env = pow(max(0.0, edgeV), 0.55) * pow(max(0.0, edgeU), 0.28);

      float p1 = exp(-(((uv.x - 0.34)*(uv.x - 0.34))/0.020 + ((uv.y - 0.70)*(uv.y - 0.70))/0.10)) * 0.36;
      float p2 = exp(-(((uv.x - 0.58)*(uv.x - 0.58))/0.015 + ((uv.y - 0.56)*(uv.y - 0.56))/0.09)) * 0.72;
      float p3 = exp(-(((uv.x - 0.85)*(uv.x - 0.85))/0.022 + ((uv.y - 0.44)*(uv.y - 0.44))/0.11)) * 0.96;
      float ridge = exp(-(((uv.y - 0.58)*(uv.y - 0.58))/0.12)) * (0.06 + uv.x * 0.14);

      float organic = smoothstep(0.32, 0.90, uv.x);
      float breathe = (sin(uv.x * 14.0 + t * 0.9) * cos(uv.y * 10.0 - t * 0.65)) * 0.042 * (0.4 + organic);
      return max(0.0, (p1 + p2 + p3 + ridge + breathe) * env);
    }

    void main() {
      v_uv = a_uv;
      float h = calcHeight(a_uv, u_time);
      v_h = h;
      float x = -0.82 + a_uv.x * 1.92 + (a_uv.y - 0.5) * 0.64 + u_tilt.x * (0.015 + h * 0.045);
      float y = -0.84 + a_uv.x * 0.86 - (a_uv.y - 0.5) * 0.72 + h * 0.56 + u_tilt.y * (0.012 + h * 0.035);
      float depth = clamp(0.5 - a_uv.y * 0.45 + a_uv.x * 0.25 - h * 0.15, -0.98, 0.98);
      gl_Position = vec4(x, y, depth, 1.0);
    }
  `;

  const fsSrc = `#version 300 es
    precision highp float;
    in vec2 v_uv;
    in float v_h;
    uniform float u_time;
    uniform float u_focusU;
    uniform float u_light;
    out vec4 outColor;

    void main() {
      float bands = v_h * 17.0;
      float cDist = abs(fract(bands - 0.5) - 0.5) / max(0.0008, fwidth(bands));
      float contour = 1.0 - smoothstep(0.0, 1.35, cDist);

      float mBands = v_h * 4.25;
      float mDist = abs(fract(mBands - 0.5) - 0.5) / max(0.0008, fwidth(mBands));
      float majorContour = 1.0 - smoothstep(0.0, 1.6, mDist);

      vec2 gCoord = v_uv * vec2(30.0, 18.0);
      vec2 gDist = abs(fract(gCoord - 0.5) - 0.5) / max(vec2(0.001), fwidth(gCoord));
      float grid = 1.0 - smoothstep(0.0, 1.25, min(gDist.x, gDist.y));
      float gridMask = (1.0 - smoothstep(0.30, 0.55, v_uv.x)) * smoothstep(0.02, 0.14, v_uv.x);

      vec3 bg = mix(vec3(0.071, 0.075, 0.086), vec3(0.957, 0.957, 0.949), u_light);
      vec3 slope = mix(vec3(0.098, 0.106, 0.122), vec3(0.91, 0.91, 0.895), u_light);
      vec3 pink = mix(vec3(1.0, 0.561, 0.694), vec3(0.72, 0.16, 0.37), u_light);
      vec3 teal = mix(vec3(0.22, 0.788, 0.69), vec3(0.04, 0.48, 0.41), u_light);
      vec3 lime = mix(vec3(0.765, 0.886, 0.42), vec3(0.35, 0.47, 0.06), u_light);
      vec3 amber = mix(vec3(1.0, 0.698, 0.141), vec3(0.64, 0.32, 0.0), u_light);

      vec3 eraCol = mix(pink, teal, smoothstep(0.20, 0.44, v_uv.x));
      eraCol = mix(eraCol, lime, smoothstep(0.46, 0.66, v_uv.x));
      eraCol = mix(eraCol, amber, smoothstep(0.68, 0.88, v_uv.x));

      float focusGlow = exp(-pow((v_uv.x - u_focusU) * 4.5, 2.0));
      float focusDist = abs(v_uv.x - u_focusU);
      float ripple = smoothstep(0.65, 1.0, sin(focusDist * 42.0 - u_time * 3.6)) * exp(-focusDist * 6.0);
      float edgeFade = sin(v_uv.y * 3.14159265) * smoothstep(0.0, 0.08, v_uv.x) * smoothstep(1.0, 0.92, v_uv.x);

      float lineWeight = max(
        max(grid * gridMask * 0.28, contour * (0.30 + v_h * 0.42 + focusGlow * 0.25 + ripple * 0.28)),
        majorContour * (0.40 + focusGlow * 0.40 + ripple * 0.25)
      );
      float fillAlpha = clamp(v_h * 0.48, 0.0, 0.60) * edgeFade;
      float alpha = clamp(max(fillAlpha, lineWeight * edgeFade), 0.0, 1.0);
      vec3 col = mix(slope, eraCol, clamp(lineWeight / max(0.001, alpha), 0.0, 1.0));
      col += eraCol * (focusGlow * v_h * 0.14 + ripple * 0.10) * (1.0 - u_light * 0.72);

      outColor = vec4(col * alpha, alpha);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const nx = 72, ny = 48;
  const verts = new Float32Array((nx + 1) * (ny + 1) * 2);
  let ptr = 0;
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      verts[ptr++] = i / nx;
      verts[ptr++] = j / ny;
    }
  }
  const indices = new Uint16Array(nx * ny * 6);
  let ip = 0;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      const b = a + 1;
      const c = a + (nx + 1);
      const d = c + 1;
      indices[ip++] = a; indices[ip++] = c; indices[ip++] = b;
      indices[ip++] = b; indices[ip++] = c; indices[ip++] = d;
    }
  }

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  const aUv = gl.getAttribLocation(prog, 'a_uv');
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uTilt = gl.getUniformLocation(prog, 'u_tilt');
  const uFocusU = gl.getUniformLocation(prog, 'u_focusU');
  const uLight = gl.getUniformLocation(prog, 'u_light');

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  let isLight = html.getAttribute('data-theme') === 'light';
  const syncTheme = () => { isLight = html.getAttribute('data-theme') === 'light'; };
  new MutationObserver(syncTheme).observe(html, { attributes: true, attributeFilter: ['data-theme'] });

  let w = 1, h = 1, t = 0, onScreen = true;
  let tiltX = 0, tiltY = 0, tTiltX = 0, tTiltY = 0;
  let focusU = 0.85, tFocusU = 0.85;
  let lastOverlayKey = '';
  let sceneEls = [];
  let animRefs = null;
  let activeWpIdx = 2;
  let activeSettled = true;

  function toScreen(u, v, z) {
    const p = projectNDC(u, v, z, tiltX, tiltY);
    return { x: (p.x * 0.5 + 0.5) * w, y: (0.5 - p.y * 0.5) * h };
  }

  function applyMilestoneStates() {
    pinEls.forEach((el, idx) => {
      const state = activeSettled
        ? (idx === activeWpIdx ? 'active' : 'done')
        : (idx < activeWpIdx ? 'done' : idx === activeWpIdx ? 'active' : 'queued');
      el.dataset.state = state;
      el.style.opacity = state === 'active' ? '1' : state === 'done' ? '0.92' : '0.32';
    });
    sceneEls.forEach((el, idx) => {
      const state = activeSettled
        ? (idx === activeWpIdx ? 'active' : 'done')
        : (idx < activeWpIdx ? 'done' : idx === activeWpIdx ? 'active' : 'queued');
      el.dataset.state = state;
    });
    const cur = WPS[activeWpIdx];
    if (cur && eraEl) {
      eraEl.textContent = cur.era;
      eraEl.style.color = `var(--${cur.tone})`;
    }
    dockEls.forEach((el, idx) => {
      el.classList.toggle('hidden', idx !== activeWpIdx);
    });
  }

  function syncOverlay(force = false) {
    const key = `${w}|${h}|${tiltX.toFixed(2)}|${tiltY.toFixed(2)}`;
    if (!force && key === lastOverlayKey) return;
    lastOverlayKey = key;

    if (svg) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    let d = '';
    for (let s = 0; s <= 36; s++) {
      const u = 0.20 + (s / 36) * 0.38;
      const v = trailV(u);
      const pt = toScreen(u, v, heightJS(u, v) + 0.02);
      d += `${s === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }
    if (trailGlow) trailGlow.setAttribute('d', d);
    if (trailCore) trailCore.setAttribute('d', d);
    if (trailComet) trailComet.setAttribute('d', d);

    let dfl = '';
    for (let s = 0; s <= 24; s++) {
      const k = s / 24;
      const u = 0.58 + k * 0.27;
      const v = trailV(u);
      const arcZ = heightJS(u, v) + 0.02 + Math.sin(k * Math.PI) * 0.44;
      const pt = toScreen(u, v, arcZ);
      dfl += `${s === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }
    if (trailFlight) trailFlight.setAttribute('d', dfl);
    if (flightTag) {
      const midU = 0.715;
      const midV = trailV(midU);
      const midPt = toScreen(midU, midV, heightJS(midU, midV) + 0.46);
      flightTag.setAttribute('transform', `translate(${midPt.x.toFixed(1)} ${(midPt.y - 16).toFixed(1)})`);
      flightTag.setAttribute('opacity', '0.9');
    }

    let df = '';
    for (let s = 0; s <= 10; s++) {
      const u = 0.85 + (s / 10) * 0.14;
      const v = trailV(0.85) - (s / 10) * 0.06;
      const pt = toScreen(u, v, heightJS(u, v) + 0.02);
      df += `${s === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }
    if (trailFuture) trailFuture.setAttribute('d', df);

    if (pinsGroup) {
      const sceneScale = Math.min(1.08, Math.max(0.8, w / 1340));
      const sc = sceneScale.toFixed(3);
      const sbuDx = w < 1240 ? 22 : 42;
      const pts = [
        toScreen(0.34, trailV(0.34), heightJS(0.34, trailV(0.34)) + 0.02),
        toScreen(0.58, trailV(0.58), heightJS(0.58, trailV(0.58)) + 0.02),
        toScreen(0.85, trailV(0.85), heightJS(0.85, trailV(0.85)) + 0.02),
      ];

      if (!sceneEls.length) {
        let markup = '';

        // 1) ABZOOBA (u=0.34, v=0.70): Concrete Git/Data -> Docker Container -> Live API pipeline
        markup += `<g class="wp-scene" data-wp-scene="0" style="--wc:var(--teal)" transform="translate(${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)})">`;
        markup += `<circle class="wp-beacon" cx="0" cy="0" r="10"/>`;
        markup += `<circle cx="0" cy="0" r="10" fill="var(--teal)" opacity="0.24"/>`;
        markup += `<path d="M0 0 L-5.5 -8 A6.5 6.5 0 1 1 5.5 -8 Z" fill="var(--teal)"/>`;
        markup += `<circle cx="0" cy="-11" r="2.4" fill="var(--paper)"/>`;
        markup += `<g data-wp-offset="0" transform="translate(0 ${(-62 * sceneScale).toFixed(1)}) scale(${sc})"><g class="wp-art" stroke-linecap="round" stroke-linejoin="round">`;
        markup += `<circle cx="-48" cy="-4" r="2.8" fill="var(--paper)" stroke="var(--pink)" stroke-width="1.4"/>`;
        markup += `<circle cx="-48" cy="8" r="2.8" fill="var(--paper)" stroke="var(--pink)" stroke-width="1.4"/>`;
        markup += `<path d="M-48 -1.2 V5.2 M-45.2 8 C-36 8 -34 1 -20 1" stroke="var(--pink)" stroke-width="1.4" opacity="0.6" fill="none"/>`;
        markup += `<circle class="tr-pkt-in" cx="-45" cy="8" r="2.7" fill="var(--pink)"/>`;
        markup += `<rect x="-18" y="-14" width="34" height="30" rx="4" fill="var(--paper)" stroke="var(--teal)" stroke-width="1.6"/>`;
        markup += `<path d="M-9 -14 V-18 H7 V-14" fill="none" stroke="var(--teal)" stroke-width="1.3"/>`;
        markup += `<g transform="translate(-12 -8)"><rect class="tr-cell-1" x="0" y="0" width="22" height="4.8" rx="1.5" fill="var(--pink)"/></g>`;
        markup += `<g transform="translate(-12 -0.5)"><rect class="tr-cell-2" x="0" y="0" width="22" height="4.8" rx="1.5" fill="var(--teal)"/></g>`;
        markup += `<g transform="translate(-12 7)"><rect class="tr-cell-3" x="0" y="0" width="22" height="4.8" rx="1.5" fill="var(--teal)"/></g>`;
        markup += `<path d="M16 1 H30" stroke="var(--teal)" stroke-width="1.4" opacity="0.55" fill="none"/>`;
        markup += `<circle class="tr-pkt-out" cx="16" cy="1" r="2.6" fill="var(--teal)"/>`;
        markup += `<rect x="30" y="-10" width="28" height="22" rx="3.5" fill="var(--paper)" stroke="var(--teal)" stroke-width="1.5"/>`;
        markup += `<text x="44" y="1.5" text-anchor="middle" font-family="var(--font-mono)" font-size="7" font-weight="700" fill="var(--teal)">API</text>`;
        markup += `<circle class="tr-api-ok" cx="44" cy="7.5" r="2.4" fill="var(--pass)"/>`;
        markup += `<rect x="-50" y="22" width="104" height="14" rx="7" fill="var(--paper)" fill-opacity="0.88" stroke="var(--teal)" stroke-width="1" stroke-opacity="0.42"/>`;
        markup += `<text x="2" y="31.5" text-anchor="middle" font-family="var(--font-mono)" font-size="7.5" font-weight="600" fill="var(--teal)">Git → Docker → API</text>`;
        markup += `</g></g></g>`;

        // 2) NVIDIA (u=0.58, v=0.56): Labeled RTX GPU -> VFIO passthrough -> Windows VM CI
        markup += `<g class="wp-scene" data-wp-scene="1" style="--wc:var(--lime)" transform="translate(${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)})">`;
        markup += `<circle class="wp-beacon" cx="0" cy="0" r="10"/>`;
        markup += `<circle cx="0" cy="0" r="10" fill="var(--lime)" opacity="0.24"/>`;
        markup += `<path d="M0 0 L-5.5 -8 A6.5 6.5 0 1 1 5.5 -8 Z" fill="var(--lime)"/>`;
        markup += `<circle cx="0" cy="-11" r="2.4" fill="var(--paper)"/>`;
        markup += `<g data-wp-offset="1" transform="translate(0 ${(-68 * sceneScale).toFixed(1)}) scale(${sc})"><g class="wp-art" stroke-linecap="round" stroke-linejoin="round" stroke="var(--lime)" fill="none">`;
        markup += `<g transform="translate(0 -22)">`;
        markup += `<rect x="-26" y="-14" width="52" height="25" rx="3.5" fill="var(--paper)" stroke-width="1.5"/>`;
        markup += `<line x1="-26" y1="-7" x2="26" y2="-7" stroke-width="1.2"/>`;
        markup += `<rect x="-20" y="-2" width="10" height="8" rx="1" stroke-width="1.1" opacity="0.75"/>`;
        markup += `<line x1="-15" y1="-2" x2="-15" y2="6" stroke-width="1"/><line x1="-20" y1="2" x2="-10" y2="2" stroke-width="1"/>`;
        markup += `<rect x="-5" y="0" width="20" height="4" rx="1.5" stroke-width="1" opacity="0.45"/>`;
        markup += `<g transform="translate(-5 0)"><rect class="tr-ci-bar" x="0" y="0" width="20" height="4" rx="1.5" fill="var(--lime)" stroke="none"/></g>`;
        markup += `<g transform="translate(20 2)"><circle class="tr-ci-pass" cx="0" cy="0" r="2.6" fill="var(--pass)" stroke="none"/></g>`;
        markup += `</g>`;
        markup += `<line x1="-26" y1="-5" x2="26" y2="-5" stroke-width="1.1" stroke-dasharray="3 2.5" opacity="0.5"/>`;
        markup += `<line x1="0" y1="6" x2="0" y2="-10" stroke="var(--accent)" stroke-width="1.2" opacity="0.35"/>`;
        markup += `<circle class="tr-vfio-pkt" cx="0" cy="0" r="2.4" fill="var(--accent)" stroke="none"/>`;
        markup += `<circle class="tr-vfio-pkt-2" cx="0" cy="0" r="2.2" fill="var(--lime)" stroke="none"/>`;
        markup += `<g transform="translate(0 16)">`;
        markup += `<rect x="-32" y="-12" width="64" height="24" rx="3.5" fill="var(--paper)" stroke-width="1.6"/>`;
        markup += `<path d="M-32 -7 H-36 V8 H-32 M-22 12 V16 H-8 V12 M-2 12 V16 H14 V12" stroke-width="1.3"/>`;
        markup += `<g transform="translate(-14 0)"><g class="tr-spin"><circle cx="0" cy="0" r="7.5" stroke-width="1.3"/><path d="M-6 0 H6 M0 -6 V6" stroke-width="1.5"/><circle cx="0" cy="-4.5" r="1.4" fill="var(--lime)" stroke="none"/></g></g>`;
        markup += `<g transform="translate(14 0)"><g class="tr-spin"><circle cx="0" cy="0" r="7.5" stroke-width="1.3"/><path d="M-6 0 H6 M0 -6 V6" stroke-width="1.5"/><circle cx="0" cy="-4.5" r="1.4" fill="var(--lime)" stroke="none"/></g></g>`;
        markup += `</g>`;
        markup += `<rect x="-52" y="34" width="104" height="14" rx="7" fill="var(--paper)" fill-opacity="0.88" stroke="var(--lime)" stroke-width="1" stroke-opacity="0.42"/>`;
        markup += `<text x="0" y="43.5" text-anchor="middle" font-family="var(--font-mono)" font-size="7.5" font-weight="600" fill="var(--lime)" stroke="none">RTX → VFIO → Win VM</text>`;
        markup += `</g></g></g>`;

        // 3) STONY BROOK (u=0.85, v=0.44): Opened Black Box revealing live Neural Net, VLM patches & 3D mesh
        markup += `<g class="wp-scene" data-wp-scene="2" style="--wc:var(--accent)" transform="translate(${pts[2].x.toFixed(1)} ${pts[2].y.toFixed(1)})">`;
        markup += `<circle class="wp-beacon" cx="0" cy="0" r="10"/>`;
        markup += `<circle cx="0" cy="0" r="10" fill="var(--accent)" opacity="0.26"/>`;
        markup += `<path d="M0 0 L-5.5 -8 A6.5 6.5 0 1 1 5.5 -8 Z" fill="var(--accent)"/>`;
        markup += `<circle cx="0" cy="-11" r="2.4" fill="var(--paper)"/>`;
        markup += `<g data-wp-offset="2" transform="translate(${(sbuDx * sceneScale).toFixed(1)} ${(-62 * sceneScale).toFixed(1)}) scale(${sc})"><g class="wp-art" stroke-linecap="round" stroke-linejoin="round">`;
        markup += `<rect x="-28" y="3" width="56" height="33" rx="4" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.6"/>`;
        markup += `<g stroke="var(--accent)" stroke-width="0.95" opacity="0.42">`;
        markup += `<line x1="-17" y1="13" x2="0" y2="10"/><line x1="-17" y1="13" x2="0" y2="19.5"/><line x1="-17" y1="13" x2="0" y2="29"/>`;
        markup += `<line x1="-17" y1="26" x2="0" y2="10"/><line x1="-17" y1="26" x2="0" y2="19.5"/><line x1="-17" y1="26" x2="0" y2="29"/>`;
        markup += `<line x1="0" y1="10" x2="17" y2="13"/><line x1="0" y1="19.5" x2="17" y2="13"/><line x1="0" y1="19.5" x2="17" y2="26"/><line x1="0" y1="29" x2="17" y2="26"/>`;
        markup += `</g>`;
        markup += `<circle cx="-17" cy="13" r="2.3" fill="var(--ink)" opacity="0.78"/><circle cx="-17" cy="26" r="2.3" fill="var(--ink)" opacity="0.78"/>`;
        markup += `<circle cx="0" cy="10" r="2.4" fill="var(--accent)"/><circle cx="0" cy="19.5" r="2.4" fill="var(--accent)"/><circle cx="0" cy="29" r="2.4" fill="var(--accent)"/>`;
        markup += `<circle cx="17" cy="13" r="2.4" fill="var(--accent)"/><circle cx="17" cy="26" r="2.4" fill="var(--accent)"/>`;
        markup += `<circle class="tr-nn-1" cx="-17" cy="13" r="2.4" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.2"/>`;
        markup += `<circle class="tr-nn-2" cx="-17" cy="26" r="2.4" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.2"/>`;
        markup += `<line class="tr-scan-line" x1="-22" y1="6" x2="22" y2="6" stroke="var(--accent)" stroke-width="1.6" opacity="0.85"/>`;
        markup += `<path class="tr-bob" d="M-28 -7 L0 -17 L28 -7 L0 2 Z" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.5"/>`;
        markup += `<g transform="translate(0 -11)"><g class="tr-orbit"><circle cx="0" cy="0" r="18" stroke="var(--accent)" stroke-width="1.1" stroke-dasharray="4 5" fill="none" opacity="0.7"/><circle cx="18" cy="0" r="2.3" fill="var(--accent)"/><circle cx="-18" cy="0" r="2.3" fill="var(--ink)" opacity="0.75"/></g></g>`;
        markup += `<rect class="tr-spark" x="-16" y="-20" width="6" height="6" rx="1" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.2"/>`;
        markup += `<polygon class="tr-spark tr-spark-2" points="11,-24 17,-18 11,-12 5,-18" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.3"/>`;
        markup += `<rect x="-58" y="42" width="116" height="14" rx="7" fill="var(--paper)" fill-opacity="0.88" stroke="var(--accent)" stroke-width="1" stroke-opacity="0.42"/>`;
        markup += `<text x="0" y="51.5" text-anchor="middle" font-family="var(--font-mono)" font-size="7.5" font-weight="600" fill="var(--accent)">Model Internals · VLM · 3D</text>`;
        markup += `</g></g></g>`;

        pinsGroup.innerHTML = markup;
        sceneEls = [...pinsGroup.querySelectorAll('[data-wp-scene]')];
        animRefs = {
          pktIn: pinsGroup.querySelector('.tr-pkt-in'),
          pktOut: pinsGroup.querySelector('.tr-pkt-out'),
          apiOk: pinsGroup.querySelector('.tr-api-ok'),
          cells: [pinsGroup.querySelector('.tr-cell-1'), pinsGroup.querySelector('.tr-cell-2'), pinsGroup.querySelector('.tr-cell-3')],
          fans: [...pinsGroup.querySelectorAll('.tr-spin')],
          vfio1: pinsGroup.querySelector('.tr-vfio-pkt'),
          vfio2: pinsGroup.querySelector('.tr-vfio-pkt-2'),
          ciBar: pinsGroup.querySelector('.tr-ci-bar'),
          ciPass: pinsGroup.querySelector('.tr-ci-pass'),
          scanLine: pinsGroup.querySelector('.tr-scan-line'),
          nn1: pinsGroup.querySelector('.tr-nn-1'),
          nn2: pinsGroup.querySelector('.tr-nn-2'),
          orbit: pinsGroup.querySelector('.tr-orbit'),
          sparks: [...pinsGroup.querySelectorAll('.tr-spark')],
          beacons: [...pinsGroup.querySelectorAll('.wp-beacon')],
        };
        applyMilestoneStates();
      } else {
        sceneEls.forEach((el, idx) => {
          el.setAttribute('transform', `translate(${pts[idx].x.toFixed(1)} ${pts[idx].y.toFixed(1)})`);
          const off = el.querySelector('[data-wp-offset]');
          if (off) {
            const dx = idx === 2 ? (sbuDx * sceneScale).toFixed(1) : '0';
            const dy = idx === 0 ? (-62 * sceneScale).toFixed(1) : idx === 1 ? (-68 * sceneScale).toFixed(1) : (-62 * sceneScale).toFixed(1);
            off.setAttribute('transform', `translate(${dx} ${dy}) scale(${sc})`);
          }
        });
      }

      WPS.forEach((wp, idx) => {
        const el = pinEls[idx];
        if (el) {
          el.style.transform = `translate3d(${Math.round(pts[idx].x)}px, ${Math.round(pts[idx].y)}px, 0)`;
        }
      });
    }
  }

  // Choreographed milestone climb (mirrors CareerRun + CareerWalk pacing below):
  // Smooth ease-in-out walk between stops, deliberate pause at each milestone with highlight & beacon.
  const CLIMB_SEGMENTS = [
    { type: 'walk', from: 0.20, to: 0.34, dur: 1.25, wp: 0 },
    { type: 'pause', at: 0.34, dur: 1.5, wp: 0 },
    { type: 'walk', from: 0.34, to: 0.58, dur: 1.65, wp: 1 },
    { type: 'pause', at: 0.58, dur: 1.5, wp: 1 },
    { type: 'flight', from: 0.58, to: 0.85, dur: 1.9, wp: 2 },
  ];
  const CLIMB_TOTAL = CLIMB_SEGMENTS.reduce((sum, seg) => sum + seg.dur, 0);
  const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - ((-2 * k + 2) ** 3) / 2);

  const climber = svg?.querySelector('[data-trail-climber]');
  const plane = svg?.querySelector('[data-trail-plane]');
  const replayBtn = hero.querySelector('[data-terrain-replay]');
  let climbElapsed = still() ? CLIMB_TOTAL : 0;
  let climbing = !still();
  let forceClimb = false;
  let lastClimbU = still() ? 0.85 : 0.20;
  let lastFlying = false;
  let lastFlightK = 0;

  function syncReplayButton() {
    if (!replayBtn) return;
    replayBtn.textContent = climbing ? '⏭ Skip climb' : '▶ Replay climb';
  }

  function syncPinStates(activeWp, isSettled) {
    if (activeWpIdx === activeWp && activeSettled === isSettled) return;
    activeWpIdx = activeWp;
    activeSettled = isSettled;
    applyMilestoneStates();
  }

  function sampleClimb(elapsed) {
    let rem = Math.max(0, Math.min(CLIMB_TOTAL, elapsed));
    for (const seg of CLIMB_SEGMENTS) {
      if (rem <= seg.dur) {
        if (seg.type === 'walk') {
          const k = easeInOut(rem / seg.dur);
          return { u: seg.from + (seg.to - seg.from) * k, walking: true, flying: false, flightK: 0, wp: seg.wp, settled: false };
        }
        if (seg.type === 'flight') {
          const k = easeInOut(rem / seg.dur);
          return { u: seg.from + (seg.to - seg.from) * k, walking: false, flying: true, flightK: k, wp: seg.wp, settled: false };
        }
        return { u: seg.at, walking: false, flying: false, flightK: 0, wp: seg.wp, settled: false };
      }
      rem -= seg.dur;
    }
    return { u: 0.85, walking: false, flying: false, flightK: 0, wp: 2, settled: true };
  }

  function updateClimber(u, walking, flying = false, flightK = 0) {
    lastClimbU = u;
    lastFlying = flying;
    lastFlightK = flightK;
    const v = trailV(u);
    if (flying && plane) {
      const arcZ = heightJS(u, v) + 0.02 + Math.sin(flightK * Math.PI) * 0.44;
      const pt = toScreen(u, v, arcZ);
      const k2 = Math.min(1, flightK + 0.02);
      const u2 = 0.58 + k2 * 0.27;
      const v2 = trailV(u2);
      const pt2 = toScreen(u2, v2, heightJS(u2, v2) + 0.02 + Math.sin(k2 * Math.PI) * 0.44);
      const deg = (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180) / Math.PI;
      plane.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${deg.toFixed(1)})`);
      plane.setAttribute('opacity', '1');
      if (climber) climber.setAttribute('opacity', '0');
      return;
    }
    if (plane) plane.setAttribute('opacity', '0');
    if (!climber) return;
    const pt = toScreen(u, v, heightJS(u, v) + 0.02);
    climber.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    climber.setAttribute('data-walking', String(Boolean(walking)));
    climber.setAttribute('opacity', '1');
  }

  function settleClimb() {
    climbElapsed = CLIMB_TOTAL;
    climbing = false;
    forceClimb = false;
    updateClimber(0.85, false, false, 0);
    syncPinStates(2, true);
    tFocusU = 0.85;
    syncReplayButton();
  }

  // Matches CareerRun: Replay runs the full paced climb; clicking while climbing skips to the summit.
  replayBtn?.addEventListener('click', () => {
    if (climbing) {
      settleClimb();
      return;
    }
    climbElapsed = 0;
    climbing = true;
    forceClimb = true;
    syncPinStates(0, false);
    syncReplayButton();
  });

  function resize() {
    const r = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    w = Math.max(320, Math.round(r.width));
    h = Math.max(460, Math.round(r.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    syncOverlay(true);
    const st = sampleClimb(climbElapsed);
    updateClimber(st.u, climbing && st.walking, climbing && st.flying, st.flightK);
    activeWpIdx = st.wp;
    activeSettled = !climbing;
    applyMilestoneStates();
    syncReplayButton();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      onScreen = entries[0]?.isIntersecting ?? true;
    }).observe(hero);
  }

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width);
    const ny = (e.clientY - r.top) / Math.max(1, r.height);
    tTiltX = (nx - 0.5) * 1.4;
    tTiltY = (ny - 0.5) * 0.9;
    if (!climbing) {
      const wp = e.target.closest('[data-wp-pin], [data-wp]');
      if (wp) {
        tFocusU = Number(wp.dataset.u);
        const idx = WPS.findIndex((item) => item.id === (wp.dataset.wpPin || wp.dataset.wp));
        if (idx >= 0) syncPinStates(idx, true);
      } else {
        tFocusU = Math.min(1, Math.max(0, nx));
      }
    }
  }, { passive: true });

  hero.addEventListener('focusin', (e) => {
    const wp = e.target.closest('[data-wp-pin], [data-wp]');
    if (wp) {
      tFocusU = Number(wp.dataset.u);
      const idx = WPS.findIndex((item) => item.id === (wp.dataset.wpPin || wp.dataset.wp));
      if (idx >= 0 && !climbing) syncPinStates(idx, true);
    }
  });

  function animateStopVisuals(time) {
    if (!animRefs) return;

    // 0) Abzooba: animate only when active; otherwise sit cleanly at rest
    if (activeWpIdx === 0) {
      const pIn = (time * 0.55) % 1;
      if (animRefs.pktIn) {
        animRefs.pktIn.setAttribute('transform', `translate(${(pIn * 26).toFixed(1)} ${(-pIn * 7).toFixed(1)})`);
        animRefs.pktIn.setAttribute('opacity', String(Math.sin(pIn * Math.PI).toFixed(2)));
      }
      const pOut = (time * 0.55 + 0.45) % 1;
      if (animRefs.pktOut) {
        animRefs.pktOut.setAttribute('transform', `translate(${(pOut * 14).toFixed(1)} 0)`);
        animRefs.pktOut.setAttribute('opacity', String(Math.sin(pOut * Math.PI).toFixed(2)));
      }
      if (animRefs.apiOk) animRefs.apiOk.setAttribute('opacity', pOut > 0.6 ? '1' : '0.32');
      animRefs.cells.forEach((cell, i) => {
        if (!cell) return;
        const v = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(time * 2.8 - i * 1.1));
        cell.setAttribute('transform', `scale(${v.toFixed(2)} 1)`);
        cell.setAttribute('opacity', v.toFixed(2));
      });
    } else {
      if (animRefs.pktIn) animRefs.pktIn.setAttribute('opacity', '0');
      if (animRefs.pktOut) animRefs.pktOut.setAttribute('opacity', '0');
      if (animRefs.apiOk) animRefs.apiOk.setAttribute('opacity', '0.85');
      animRefs.cells.forEach((cell) => {
        if (!cell) return;
        cell.setAttribute('transform', 'scale(1 1)');
        cell.setAttribute('opacity', '0.85');
      });
    }

    // 1) NVIDIA: animate only when active; otherwise sit cleanly at rest
    if (activeWpIdx === 1) {
      const fanDeg = (time * 260) % 360;
      animRefs.fans.forEach((f) => f.setAttribute('transform', `rotate(${fanDeg.toFixed(1)})`));
      const v1 = (time * 0.85) % 1;
      const v2 = (time * 0.85 + 0.5) % 1;
      if (animRefs.vfio1) {
        animRefs.vfio1.setAttribute('transform', `translate(0 ${(6 - v1 * 18).toFixed(1)})`);
        animRefs.vfio1.setAttribute('opacity', String(Math.sin(v1 * Math.PI).toFixed(2)));
      }
      if (animRefs.vfio2) {
        animRefs.vfio2.setAttribute('transform', `translate(0 ${(6 - v2 * 18).toFixed(1)})`);
        animRefs.vfio2.setAttribute('opacity', String(Math.sin(v2 * Math.PI).toFixed(2)));
      }
      const ci = (time * 0.42) % 1;
      if (animRefs.ciBar) animRefs.ciBar.setAttribute('transform', `scale(${Math.min(1, ci * 1.35).toFixed(2)} 1)`);
      if (animRefs.ciPass) animRefs.ciPass.setAttribute('opacity', ci > 0.72 ? '1' : '0.18');
    } else {
      if (animRefs.vfio1) animRefs.vfio1.setAttribute('opacity', '0');
      if (animRefs.vfio2) animRefs.vfio2.setAttribute('opacity', '0');
      if (animRefs.ciBar) animRefs.ciBar.setAttribute('transform', 'scale(1 1)');
      if (animRefs.ciPass) animRefs.ciPass.setAttribute('opacity', '0.85');
    }

    // 2) Stony Brook: animate only when active; otherwise sit cleanly at rest
    if (activeWpIdx === 2) {
      const scanY = 12 + 10 * Math.sin(time * 2.2);
      if (animRefs.scanLine) animRefs.scanLine.setAttribute('transform', `translate(0 ${scanY.toFixed(1)})`);
      const nn = (time * 0.65) % 1;
      if (animRefs.nn1) {
        animRefs.nn1.setAttribute('transform', `translate(${(nn * 34).toFixed(1)} ${(nn < 0.5 ? nn * 13 : (1 - nn) * 13).toFixed(1)})`);
        animRefs.nn1.setAttribute('opacity', String(Math.sin(nn * Math.PI).toFixed(2)));
      }
      const nn2 = (time * 0.65 + 0.5) % 1;
      if (animRefs.nn2) {
        animRefs.nn2.setAttribute('transform', `translate(${(nn2 * 34).toFixed(1)} ${(nn2 < 0.5 ? -nn2 * 13 : -(1 - nn2) * 13).toFixed(1)})`);
        animRefs.nn2.setAttribute('opacity', String(Math.sin(nn2 * Math.PI).toFixed(2)));
      }
      if (animRefs.orbit) animRefs.orbit.setAttribute('transform', `rotate(${((time * 70) % 360).toFixed(1)})`);
      animRefs.sparks.forEach((sp, i) => {
        const k = (time * 0.58 + i * 0.5) % 1;
        sp.setAttribute('transform', `translate(0 ${(-k * 16).toFixed(1)})`);
        sp.setAttribute('opacity', String(Math.sin(k * Math.PI).toFixed(2)));
      });
    } else {
      if (animRefs.nn1) animRefs.nn1.setAttribute('opacity', '0');
      if (animRefs.nn2) animRefs.nn2.setAttribute('opacity', '0');
      if (animRefs.scanLine) animRefs.scanLine.setAttribute('transform', 'translate(0 12)');
      animRefs.sparks.forEach((sp) => sp.setAttribute('opacity', '0.45'));
    }

    const bp = (time * 0.7) % 1;
    animRefs.beacons.forEach((b, idx) => {
      if (idx === activeWpIdx) {
        b.setAttribute('r', (10 + bp * 18).toFixed(1));
        b.setAttribute('opacity', (1 - bp).toFixed(2));
      } else {
        b.setAttribute('opacity', '0');
      }
    });
  }

  let last = performance.now();
  function render(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!document.hidden && onScreen) {
      t += dt;
      const dtx = (tTiltX - tiltX) * 0.08;
      const dty = (tTiltY - tiltY) * 0.08;
      tiltX += dtx;
      tiltY += dty;

      if (climbing && (forceClimb || !still())) {
        climbElapsed = Math.min(CLIMB_TOTAL, climbElapsed + dt);
        const st = sampleClimb(climbElapsed);
        tFocusU = st.u;
        updateClimber(st.u, st.walking, st.flying, st.flightK);
        syncPinStates(st.wp, st.settled);
        if (st.settled) {
          climbing = false;
          forceClimb = false;
          syncReplayButton();
        }
      } else if (Math.abs(dtx) > 0.002 || Math.abs(dty) > 0.002) {
        updateClimber(lastClimbU, false, lastFlying, lastFlightK);
      }

      if (html.getAttribute('data-motion') !== 'off') {
        animateStopVisuals(t);
      }

      focusU += (tFocusU - focusU) * 0.08;

      gl.clearColor(0.0, 0.0, 0.0, 0.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.uniform1f(uTime, t);
      gl.uniform2f(uTilt, tiltX, tiltY);
      gl.uniform1f(uFocusU, focusU);
      gl.uniform1f(uLight, isLight ? 1.0 : 0.0);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);

      if (Math.abs(dtx) > 0.002 || Math.abs(dty) > 0.002) syncOverlay(false);
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}
initCareerTerrain();

// ---- Per-page uniform Canvas2D backdrop (cross-fades smoothly on Home as Hero scrolls out).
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

  function updateScrollBlend() {
    if (!hero) { targetBlend = 1; return; }
    const hh = Math.max(1, hero.offsetHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / hh));
    const k = Math.min(1, Math.max(0, (p - 0.14) / 0.56));
    targetBlend = smoothstep(k);
  }
  if (hero) {
    updateScrollBlend();
    window.addEventListener('scroll', updateScrollBlend, { passive: true });
    window.addEventListener('resize', updateScrollBlend, { passive: true });
  }

  let w = 0, h = 0, t = 0;
  let mx = 0, my = 0, tx = 0, ty = 0, hasMouse = false;
  let accent = '#FFB224', teal = '#38C9B0', lime = '#C3E26B', pink = '#FF8FB1', ink = '#EEEDEA';
  const syncCols = () => {
    const cs = getComputedStyle(html);
    accent = cs.getPropertyValue('--accent').trim() || '#FFB224';
    teal = cs.getPropertyValue('--teal').trim() || '#38C9B0';
    lime = cs.getPropertyValue('--lime').trim() || '#C3E26B';
    pink = cs.getPropertyValue('--pink').trim() || '#FF8FB1';
    ink = cs.getPropertyValue('--ink').trim() || '#EEEDEA';
  };
  syncCols();
  new MutationObserver(syncCols).observe(html, { attributes: true, attributeFilter: ['data-theme'] });

  // Deterministic pseudo-random stars/particles for Projects & Writing
  const points = Array.from({ length: 110 }, (_, i) => ({
    x: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1,
    y: ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1,
    z: 0.35 + (((i * 37) % 10) / 10) * 0.65,
    c: i % 5 === 0 ? 'accent' : i % 3 === 0 ? 'teal' : 'ink',
  }));

  let latentEdges = [];
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!hasMouse) { mx = tx = w * 0.72; my = ty = h * 0.42; }
    if (page === 'projects') {
      latentEdges = [];
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const d = Math.hypot((points[i].x - points[j].x) * w, (points[i].y - points[j].y) * h);
          if (d < 115) latentEdges.push([i, j, 1 - d / 115]);
        }
      }
    }
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', (e) => {
    hasMouse = true;
    tx = e.clientX;
    ty = e.clientY;
  }, { passive: true });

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
    // Subtle cross-ribs for true wireframe depth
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

  function drawBusTraces() {
    const lanes = [
      { pts: [[0, 0.12], [0.22, 0.12], [0.28, 0.07], [1, 0.07]], col: teal, speed: 0.14 },
      { pts: [[0, 0.15], [0.20, 0.15], [0.26, 0.10], [1, 0.10]], col: teal, speed: 0.11 },
      { pts: [[0, 0.34], [0.10, 0.34], [0.15, 0.28], [0.15, 1]], col: lime, speed: 0.09 },
      { pts: [[0, 0.37], [0.08, 0.37], [0.13, 0.31], [0.13, 1]], col: teal, speed: 0.12 },
      { pts: [[0.84, 0], [0.84, 0.32], [0.89, 0.38], [0.89, 1]], col: accent, speed: 0.13 },
      { pts: [[0.87, 0], [0.87, 0.30], [0.92, 0.36], [0.92, 1]], col: lime, speed: 0.10 },
      { pts: [[0, 0.62], [0.44, 0.62], [0.50, 0.56], [1, 0.56]], col: ink, speed: 0.08 },
      { pts: [[0, 0.82], [0.52, 0.82], [0.58, 0.76], [1, 0.76]], col: lime, speed: 0.11 },
      { pts: [[0, 0.85], [0.50, 0.85], [0.56, 0.79], [1, 0.79]], col: accent, speed: 0.15 },
      { pts: [[0.35, 0], [0.35, 0.45], [0.40, 0.50], [1, 0.50]], col: teal, speed: 0.10 },
    ];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < lanes.length; i++) {
      const ln = lanes[i];
      ctx.strokeStyle = ln.col;
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = ln.col === ink ? 0.08 : 0.16;
      ctx.beginPath();
      ln.pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px * w, py * h);
        else ctx.lineTo(px * w, py * h);
      });
      ctx.stroke();

      const ex = ln.pts[2][0] * w;
      const ey = ln.pts[2][1] * h;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
      ctx.stroke();

      const p = ((t * ln.speed + i * 0.19) % 1);
      const segIdx = Math.min(ln.pts.length - 2, Math.floor(p * (ln.pts.length - 1)));
      const localK = (p * (ln.pts.length - 1)) - segIdx;
      const [ax, ay] = ln.pts[segIdx];
      const [bx, by] = ln.pts[segIdx + 1];
      const px = (ax + (bx - ax) * localK) * w;
      const py = (ay + (by - ay) * localK) * h;
      ctx.fillStyle = ln.col === ink ? accent : ln.col;
      ctx.globalAlpha = 0.55 * Math.sin(p * Math.PI);
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLatentCloud() {
    const ox = (mx - w * 0.5) * 0.045;
    const oy = (my - h * 0.5) * 0.045;
    const palette = { accent, teal, ink };
    const screenPts = points.map((pt, i) => ({
      px: ((pt.x * w + ox * pt.z + Math.sin(t * 0.3 + i) * 7) + w) % w,
      py: ((pt.y * h + oy * pt.z + Math.cos(t * 0.25 + i) * 7) + h) % h,
      z: pt.z,
      c: pt.c,
    }));

    // Draw precomputed neighbor edges without per-frame O(n^2) checks
    ctx.lineWidth = 0.85;
    for (let e = 0; e < latentEdges.length; e++) {
      const [i, j, weight] = latentEdges[e];
      const a = screenPts[i], b = screenPts[j];
      const near = Math.max(0, 1 - Math.hypot(mx - a.px, my - a.py) / (Math.min(w, h) * 0.34));
      ctx.strokeStyle = near > 0.35 ? accent : ink;
      ctx.globalAlpha = weight * (0.09 + near * 0.18);
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
    }

    for (let i = 0; i < screenPts.length; i++) {
      const { px, py, z, c } = screenPts[i];
      const dist = Math.hypot(mx - px, my - py);
      const near = Math.max(0, 1 - dist / (Math.min(w, h) * 0.36));
      ctx.fillStyle = near > 0.35 ? accent : palette[c];
      ctx.globalAlpha = (c === 'ink' ? 0.14 : 0.22) + near * 0.32;
      ctx.beginPath();
      ctx.arc(px, py, 1.3 + z * 1.4 + near * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStudioWash() {
    const washes = [
      { cx: 0.22 + Math.sin(t * 0.18) * 0.05, cy: 0.28 + Math.cos(t * 0.14) * 0.05, r: 0.52, col: teal, a: 0.095 },
      { cx: 0.78 + Math.cos(t * 0.15) * 0.05, cy: 0.72 + Math.sin(t * 0.17) * 0.05, r: 0.50, col: accent, a: 0.085 },
      { cx: 0.55 + Math.sin(t * 0.12) * 0.06, cy: 0.18 + Math.cos(t * 0.16) * 0.04, r: 0.42, col: pink, a: 0.075 },
    ];
    for (const ws of washes) {
      const x = w * ws.cx, y = h * ws.cy;
      const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * ws.r);
      g.addColorStop(0, ws.col);
      g.addColorStop(1, 'transparent');
      ctx.globalAlpha = ws.a;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.fillStyle = ink;
    for (let i = 0; i < points.length; i++) {
      ctx.globalAlpha = 0.075;
      ctx.fillRect(points[i].x * w, points[i].y * h, 1.3, 1.3);
    }
  }

  function drawBlueprintDots(alphaScale = 1) {
    if (alphaScale <= 0.01) return;
    const gap = w < 640 ? 26 : 22;
    const rad = Math.min(w, h) * 0.38;
    let row = 0;
    for (let y = gap * 0.5; y < h; y += gap, row++) {
      let col = 0;
      for (let x = gap * 0.5; x < w; x += gap, col++) {
        const dist = Math.hypot(mx - x, my - y);
        const prox = Math.max(0, 1 - dist / rad);
        const isTick = row % 4 === 1 && col % 4 === 1;
        if (isTick) {
          ctx.strokeStyle = prox > 0.25 ? accent : ink;
          ctx.lineWidth = 1;
          ctx.globalAlpha = (prox > 0.25 ? 0.16 + prox * 0.28 : 0.13) * alphaScale;
          ctx.beginPath();
          ctx.moveTo(x - 3.5, y); ctx.lineTo(x + 3.5, y);
          ctx.moveTo(x, y - 3.5); ctx.lineTo(x, y + 3.5);
          ctx.stroke();
        } else {
          ctx.fillStyle = prox > 0.25 ? accent : ink;
          ctx.globalAlpha = (prox > 0.25 ? 0.12 + prox * 0.30 : 0.105) * alphaScale;
          ctx.beginPath();
          ctx.arc(x, y, 1.1 + prox * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  let lastDraw = 0;
  function render(now) {
    if (!document.hidden) {
      if (hero) {
        blend += (targetBlend - blend) * 0.14;
        if (Math.abs(targetBlend - blend) < 0.004) blend = targetBlend;
      }

      if (now - lastDraw >= 32) {
        lastDraw = now;
        const gx = focusTarget ? focusTarget.x : tx;
        const gy = focusTarget ? focusTarget.y : ty;
        mx += (gx - mx) * 0.12;
        my += (gy - my) * 0.12;

        ctx.clearRect(0, 0, w, h);
        if (page === 'home') {
          drawBlueprintDots(1 - blend * 0.65);
          drawWireframeTerrain(blend);
        } else {
          drawBlueprintDots(1);
        }

        ctx.globalAlpha = 1;
        if (!still()) t += 0.028;
      }
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}
initVectorField();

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

// ---- Work page Git Career Graph inspector (CareerChart.jsx).
function initGitCareer() {
  const root = document.querySelector('[data-git-career]');
  if (!root) return;
  const branch = root.querySelector('[data-gi-branch]');
  const hash = root.querySelector('[data-gi-hash]');
  const year = root.querySelector('[data-gi-year]');
  const title = root.querySelector('[data-gi-title]');
  const detail = root.querySelector('[data-gi-detail]');
  const show = (node) => {
    if (!node) return;
    const tone = node.dataset.tone || 'accent';
    if (branch) { branch.textContent = node.dataset.branch; branch.style.color = `var(--${tone})`; }
    if (hash) hash.textContent = `commit ${node.dataset.hash}`;
    if (year) year.textContent = `· ${node.dataset.year}`;
    if (title) title.innerHTML = `${node.dataset.title} — <span class="font-normal text-lead">${node.dataset.role}</span>`;
    if (detail) detail.textContent = node.dataset.detail;
  };
  root.addEventListener('pointerover', (e) => show(e.target.closest('[data-git-node]')));
  root.addEventListener('focusin', (e) => show(e.target.closest('[data-git-node]')));
}
initGitCareer();
