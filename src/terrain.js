// Home Hero: True 3D WebGL2 Displaced Career Terrain Mesh (Hero.jsx).
// Loaded lazily only on pages containing [data-terrain-hero].
export function initCareerTerrain(still, html) {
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
  const nextTag = svg?.querySelector('[data-next-tag]');
  const pinsGroup = svg?.querySelector('[data-trail-pins]');
  const eraEl = hero.querySelector('[data-terrain-era]');
  const dockEls = [...hero.querySelectorAll('[data-dock-wp]')];
  const pinEls = [...hero.querySelectorAll('[data-wp-pin]')];

  const WPS = [
    { id: 'w1', u: 0.30, v: 0.70, tone: 'teal', era: '2017 - 2024 · Abzooba' },
    { id: 'w2', u: 0.50, v: 0.56, tone: 'lime', era: '2025 - 2026 · NVIDIA' },
    { id: 'w3', u: 0.70, v: 0.46, tone: 'accent', era: '2026 - 2027 · Stony Brook' },
  ];

  // Shared mathematical heightfield (identical in GLSL vertex shader and JS 3D pin projection!)
  function heightJS(u, v) {
    const edgeV = Math.sin(Math.min(1, Math.max(0, v)) * Math.PI);
    const edgeU = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
    const env = Math.pow(Math.max(0, edgeV), 0.55) * Math.pow(Math.max(0, edgeU), 0.28);

    const p1 = Math.exp(-((u - 0.30) ** 2 / 0.018 + (v - 0.70) ** 2 / 0.10)) * 0.36;
    const p2 = Math.exp(-((u - 0.50) ** 2 / 0.012 + (v - 0.56) ** 2 / 0.09)) * 0.66;
    const p3 = Math.exp(-((u - 0.70) ** 2 / 0.012 + (v - 0.46) ** 2 / 0.09)) * 0.86;
    // The next, taller peak: where the path goes after models and agents (drawn misty in the shader)
    const p4 = Math.exp(-((u - 0.88) ** 2 / 0.014 + (v - 0.34) ** 2 / 0.09)) * 1.12;
    const ridge = Math.exp(-((v - 0.58) ** 2 / 0.12)) * (0.06 + u * 0.14);
    return Math.max(0, (p1 + p2 + p3 + p4 + ridge) * env);
  }

  // Smooth trail curve through the stops (0.30, 0.70), (0.50, 0.56), (0.70, 0.46), then on to the next peak (0.88, 0.34)
  function trailV(u) {
    const P = [[0.16, 0.80], [0.30, 0.70], [0.50, 0.56], [0.70, 0.46], [0.88, 0.34]];
    if (u <= P[0][0]) return P[0][1];
    for (let i = 0; i < P.length - 1; i++) {
      const [a, va] = P[i], [b, vb] = P[i + 1];
      if (u <= b) { const k = (u - a) / (b - a), s = k * k * (3 - 2 * k); return va + (vb - va) * s; }
    }
    return P[P.length - 1][1];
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

      float p1 = exp(-(((uv.x - 0.30)*(uv.x - 0.30))/0.018 + ((uv.y - 0.70)*(uv.y - 0.70))/0.10)) * 0.36;
      float p2 = exp(-(((uv.x - 0.50)*(uv.x - 0.50))/0.012 + ((uv.y - 0.56)*(uv.y - 0.56))/0.09)) * 0.66;
      float p3 = exp(-(((uv.x - 0.70)*(uv.x - 0.70))/0.012 + ((uv.y - 0.46)*(uv.y - 0.46))/0.09)) * 0.86;
      float p4 = exp(-(((uv.x - 0.88)*(uv.x - 0.88))/0.014 + ((uv.y - 0.34)*(uv.y - 0.34))/0.09)) * 1.12;
      float ridge = exp(-(((uv.y - 0.58)*(uv.y - 0.58))/0.12)) * (0.06 + uv.x * 0.14);

      float organic = smoothstep(0.32, 0.90, uv.x);
      float breathe = (sin(uv.x * 14.0 + t * 0.9) * cos(uv.y * 10.0 - t * 0.65)) * 0.042 * (0.4 + organic);
      return max(0.0, (p1 + p2 + p3 + p4 + ridge + breathe) * env);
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

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float lineAA(float d, float w) { return 1.0 - smoothstep(0.0, w, d); }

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

      vec3 slope = mix(vec3(0.067, 0.176, 0.141), vec3(0.075, 0.165, 0.486), u_light);
      vec3 onField = mix(vec3(0.957, 0.949, 0.918), vec3(1.0, 1.0, 1.0), u_light);
      vec3 fieldEm = mix(vec3(0.961, 0.835, 0.278), vec3(1.0, 0.847, 0.302), u_light);

      float focusGlow = exp(-pow((v_uv.x - u_focusU) * 4.5, 2.0));
      float focusDist = abs(v_uv.x - u_focusU);
      float ripple = smoothstep(0.65, 1.0, sin(focusDist * 42.0 - u_time * 3.6)) * exp(-focusDist * 6.0);
      float edgeFade = sin(v_uv.y * 3.14159265) * smoothstep(0.0, 0.08, v_uv.x) * smoothstep(1.0, 0.92, v_uv.x);

      vec3 lineCol = mix(onField, fieldEm, clamp(focusGlow * 0.42 + ripple * 0.35, 0.0, 0.55));
      float lineWeight = max(
        max(grid * gridMask * 0.05, contour * (0.14 + v_h * 0.16 + focusGlow * 0.10 + ripple * 0.12)),
        majorContour * (0.24 + focusGlow * 0.18 + ripple * 0.14)
      );
      // The ground changes material along the path.
      // Systems years: circuit traces and vias etched into the slope.
      float sysMask = (1.0 - smoothstep(0.50, 0.62, v_uv.x)) * smoothstep(0.06, 0.16, v_uv.x);
      vec2 tc = v_uv * vec2(26.0, 17.0);
      vec2 cell = floor(tc), f = fract(tc);
      float r = hash(cell);
      vec2 fw = max(vec2(0.001), fwidth(tc));
      float hSeg = lineAA(abs(f.y - 0.5) / fw.y, 1.1) * step(r, 0.42);
      float vSeg = lineAA(abs(f.x - 0.5) / fw.x, 1.1) * step(0.42, r) * step(r, 0.70);
      float via = lineAA(length((f - 0.5) / fw) - 2.2, 1.2) * step(0.88, r);
      float traces = max(max(hSeg, vSeg), via);

      // Models and agents: the surface turns into a reconstructed triangle mesh.
      vec2 mq = (v_uv - vec2(0.70, 0.46)) / vec2(0.10, 0.20);
      float meshMask = 1.0 - smoothstep(0.55, 1.0, length(mq));
      vec2 mp = v_uv * vec2(34.0, 22.0);
      float m1 = mp.x;
      float m2 = mp.x * 0.5 + mp.y;
      float m3 = mp.x * 0.5 - mp.y;
      float d1 = abs(fract(m1) - 0.5) / max(0.001, fwidth(m1));
      float d2 = abs(fract(m2) - 0.5) / max(0.001, fwidth(m2));
      float d3 = abs(fract(m3) - 0.5) / max(0.001, fwidth(m3));
      float tri = max(max(lineAA(d1, 1.0), lineAA(d2, 1.0)), lineAA(d3, 1.0));
      float meshLift = smoothstep(0.10, 0.55, v_h);

      // Next: not mapped yet, only a sparse scatter of points in mist.
      float mist = smoothstep(0.80, 0.93, v_uv.x);
      vec2 sc = v_uv * vec2(70.0, 44.0);
      vec2 sCell = floor(sc), sf = fract(sc) - 0.5;
      vec2 jit = vec2(hash(sCell + 3.1), hash(sCell + 7.7)) - 0.5;
      float dotD = length((sf - jit * 0.6) / max(vec2(0.001), fwidth(sc)));
      float stipple = lineAA(dotD - 1.0, 1.2) * step(0.55, hash(sCell + 1.3))
        * (0.6 + 0.4 * sin(u_time * 1.3 + hash(sCell) * 6.28));

      lineWeight *= 1.0 - mist * 0.70;
      lineWeight *= 1.0 - meshMask * meshLift * 0.35;
      lineWeight = max(lineWeight, traces * sysMask * (0.30 + v_h * 0.30));
      lineWeight = max(lineWeight, tri * meshMask * meshLift * (0.12 + focusGlow * 0.10 + ripple * 0.10));
      lineWeight = max(lineWeight, stipple * mist * (0.20 + v_h * 0.30));
      float fillAlpha = clamp(v_h * 0.28, 0.0, 0.34) * edgeFade * (1.0 - mist * 0.35);
      float alpha = clamp(max(fillAlpha, lineWeight * edgeFade), 0.0, 0.92);
      vec3 col = mix(slope, lineCol, clamp(lineWeight / max(0.001, alpha), 0.0, 1.0));
      col += fieldEm * (focusGlow * v_h * 0.06 + ripple * 0.05);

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

  const nx = 60, ny = 40;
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

  let revealed = false;

  let isLight = html.getAttribute('data-theme') === 'light';
  let rafId = 0;
  let last = performance.now();
  let wakeTerrain = () => {};
  const syncTheme = () => { isLight = html.getAttribute('data-theme') === 'light'; wakeTerrain(); };
  new MutationObserver(syncTheme).observe(html, { attributes: true, attributeFilter: ['data-theme'] });

  let w = 1, h = 1, t = 0, onScreen = true;
  let tiltX = 0, tiltY = 0, tTiltX = 0, tTiltY = 0;
  let focusU = 0.70, tFocusU = 0.70;
  let lastOverlayKey = '';
  let sceneEls = [];
  let animRefs = null;
  let activeWpIdx = 2;
  let activeSettled = true;

  function toScreen(u, v, z) {
    const p = projectNDC(u, v, z, tiltX, tiltY);
    return { x: (p.x * 0.5 + 0.5) * w, y: (0.5 - p.y * 0.5) * h };
  }

  // Place each waypoint card where it covers the least: stop graphics, the headline column,
  // the bottom dock, the climber and the other cards. The active card is placed first.
  let pinPts = null;
  function layoutPins() {
    if (!pinPts || !pinEls.length) return;
    const hr = hero.getBoundingClientRect();
    const rel = (r, pad = 0) => ({ l: r.left - hr.left - pad, t: r.top - hr.top - pad, r: r.right - hr.left + pad, b: r.bottom - hr.top + pad });
    const obstacles = [];
    const textCol = hero.querySelector('h1')?.parentElement;
    if (textCol) obstacles.push({ ...rel(textCol.getBoundingClientRect(), 16), wgt: 3 });
    sceneEls.forEach((el) => obstacles.push({ ...rel(el.getBoundingClientRect(), 6), wgt: 2 }));
    if (climber && climber.getAttribute('opacity') === '1') obstacles.push({ ...rel(climber.getBoundingClientRect(), 4), wgt: 1 });
    if (nextTag) obstacles.push({ ...rel(nextTag.getBoundingClientRect(), 6), wgt: 1 });
    const dock = hero.querySelector('.hero-dock');
    const floor = dock && dock.offsetParent ? dock.getBoundingClientRect().top - hr.top - 8 : hr.height - 12;
    const overlap = (a, o) => Math.max(0, Math.min(a.r, o.r) - Math.max(a.l, o.l)) * Math.max(0, Math.min(a.b, o.b) - Math.max(a.t, o.t));
    const order = [activeWpIdx, ...pinEls.map((_, i) => i).filter((i) => i !== activeWpIdx)];
    order.forEach((idx) => {
      const el = pinEls[idx];
      const inner = el?.firstElementChild;
      const pt = pinPts[idx];
      if (!inner || !pt) return;
      const bw = inner.offsetWidth, bh = inner.offsetHeight;
      const g = 16, far = 56;
      const cands = [
        [g, 8], [g, -bh - 8], [-bw - g, 8], [-bw - g, -bh - 8], [g, -bh / 2], [-bw - g, -bh / 2],
        [-bw / 2, g + 6], [far, 8 + far / 2], [far, -bh - far / 2], [-bw - far, 8 + far / 2], [-bw - far, -bh - far / 2],
        [-bw / 2, g + far],
      ];
      let best = null;
      cands.forEach(([dx, dy], ci) => {
        const box = { l: pt.x + dx, t: pt.y + dy, r: pt.x + dx + bw, b: pt.y + dy + bh };
        let cost = ci * 40;
        obstacles.forEach((o) => { cost += overlap(box, o) * o.wgt; });
        cost += Math.max(0, 12 - box.l) * bh * 4 + Math.max(0, box.r - (hr.width - 12)) * bh * 4;
        cost += Math.max(0, 12 - box.t) * bw * 4 + Math.max(0, box.b - floor) * bw * 4;
        if (!best || cost < best.cost) best = { cost, dx, dy, box };
      });
      // Move the link itself (not just its inner card) so clicks and focus land where the card is drawn.
      el.style.transform = `translate3d(${Math.round(pt.x + best.dx)}px, ${Math.round(pt.y + best.dy)}px, 0)`;
      inner.style.transform = 'none';
      obstacles.push({ ...best.box, l: best.box.l - 8, t: best.box.t - 8, r: best.box.r + 8, b: best.box.b + 8, wgt: 3 });
    });
  }

  function applyMilestoneStates() {
    pinEls.forEach((el, idx) => {
      const state = activeSettled
        ? (idx === activeWpIdx ? 'active' : 'done')
        : (idx < activeWpIdx ? 'done' : idx === activeWpIdx ? 'active' : 'queued');
      el.dataset.state = state;
      el.style.opacity = state === 'active' ? '1' : state === 'done' ? '0.94' : '0.82';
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
      eraEl.style.color = cur.tone === 'accent' ? 'var(--field-em)' : `var(--field-${cur.tone})`;
    }
    dockEls.forEach((el, idx) => {
      el.classList.toggle('hidden', idx !== activeWpIdx);
    });    requestAnimationFrame(layoutPins);
  }

  function syncOverlay(force = false) {
    const key = `${w}|${h}|${tiltX.toFixed(2)}|${tiltY.toFixed(2)}`;
    if (!force && key === lastOverlayKey) return;
    lastOverlayKey = key;

    if (svg) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    let d = '';
    for (let s = 0; s <= 36; s++) {
      const u = 0.16 + (s / 36) * 0.34;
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
      const u = 0.50 + k * 0.20;
      const v = trailV(u);
      const arcZ = heightJS(u, v) + 0.02 + Math.sin(k * Math.PI) * 0.44;
      const pt = toScreen(u, v, arcZ);
      dfl += `${s === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }
    if (trailFlight) trailFlight.setAttribute('d', dfl);
    if (flightTag) {
      const midU = 0.60;
      const midV = trailV(midU);
      const midPt = toScreen(midU, midV, heightJS(midU, midV) + 0.46);
      flightTag.setAttribute('transform', `translate(${midPt.x.toFixed(1)} ${(midPt.y - 16).toFixed(1)})`);
      flightTag.setAttribute('opacity', '0.9');
    }

    let df = '';
    for (let s = 0; s <= 10; s++) {
      const u = 0.70 + (s / 10) * 0.18;
      const v = trailV(u);
      const pt = toScreen(u, v, heightJS(u, v) + 0.02);
      df += `${s === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }
    if (trailFuture) trailFuture.setAttribute('d', df);
    if (nextTag) {
      const np = toScreen(0.88, trailV(0.88), heightJS(0.88, trailV(0.88)) + 0.10);
      nextTag.setAttribute('transform', `translate(${np.x.toFixed(1)} ${(np.y - 14).toFixed(1)})`);
      nextTag.setAttribute('opacity', '1');
    }

    if (pinsGroup) {
      const sceneScale = Math.min(1.08, Math.max(0.8, w / 1340));
      const sc = sceneScale.toFixed(3);
      const sbuDx = w < 1240 ? 22 : 42;
      const pts = [
        toScreen(0.30, trailV(0.30), heightJS(0.30, trailV(0.30)) + 0.02),
        toScreen(0.50, trailV(0.50), heightJS(0.50, trailV(0.50)) + 0.02),
        toScreen(0.70, trailV(0.70), heightJS(0.70, trailV(0.70)) + 0.02),
      ];

      if (!sceneEls.length) {
        let markup = '';

        // 1) ABZOOBA (u=0.30, v=0.70): DB/DVC Cylinder -> K8s MLOps Pod -> ONNX/FastAPI Endpoint
        markup += `<g class="wp-scene" data-wp-scene="0" style="--wc:var(--field-teal)" transform="translate(${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)})">`;
        markup += `<circle class="wp-beacon" cx="0" cy="0" r="10"/>`;
        markup += `<circle cx="0" cy="0" r="10" fill="var(--field-teal)" opacity="0.24"/>`;
        markup += `<path d="M0 0 L-5.5 -8 A6.5 6.5 0 1 1 5.5 -8 Z" fill="var(--field-teal)"/>`;
        markup += `<circle cx="0" cy="-11" r="2.4" fill="var(--field)"/>`;
        markup += `<g data-wp-offset="0" transform="translate(0 ${(-64 * sceneScale).toFixed(1)}) scale(${sc})"><g class="wp-art" stroke-linecap="round" stroke-linejoin="round">`;
        // Left: MinIO / DVC database cylinder
        markup += `<g transform="translate(-48 1)">`;
        markup += `<ellipse cx="0" cy="-9" rx="10" ry="3.4" fill="var(--field-sheet)" stroke="var(--pink)" stroke-width="1.4"/>`;
        markup += `<path d="M-10 -9 V7 A10 3.4 0 0 0 10 7 V-9" fill="var(--field-sheet)" stroke="var(--pink)" stroke-width="1.4"/>`;
        markup += `<path d="M-10 -1 A10 3.4 0 0 0 10 -1" fill="none" stroke="var(--pink)" stroke-width="1.1" opacity="0.65"/>`;
        markup += `<text x="0" y="6.5" text-anchor="middle" font-family="var(--font-mono)" font-size="5.5" font-weight="700" fill="var(--pink)">DVC</text>`;
        markup += `</g>`;
        markup += `<path d="M-38 1 H-18" stroke="var(--field-pink)" stroke-width="1.4" opacity="0.65" fill="none"/>`;
        markup += `<circle class="tr-pkt-in" cx="-44" cy="8" r="2.6" fill="var(--field-pink)"/>`;
        // Center: K8s / Docker MLOps pod with live layer bars
        markup += `<rect x="-18" y="-16" width="38" height="34" rx="4.5" fill="var(--field-sheet)" stroke="var(--teal)" stroke-width="1.6"/>`;
        markup += `<path d="M-18 -9 H20" stroke="var(--teal)" stroke-width="1" opacity="0.45"/>`;
        markup += `<text x="1" y="-11" text-anchor="middle" font-family="var(--font-mono)" font-size="5.5" font-weight="700" fill="var(--teal)">K8s · MLOps</text>`;
        markup += `<g transform="translate(-12 -4)"><rect class="tr-cell-1" x="0" y="0" width="26" height="4.4" rx="1.5" fill="var(--pink)"/></g>`;
        markup += `<g transform="translate(-12 3)"><rect class="tr-cell-2" x="0" y="0" width="26" height="4.4" rx="1.5" fill="var(--teal)"/></g>`;
        markup += `<g transform="translate(-12 10)"><rect class="tr-cell-3" x="0" y="0" width="26" height="4.4" rx="1.5" fill="var(--teal)"/></g>`;
        // Right: FastAPI / ONNX serving node
        markup += `<path d="M20 1 H34" stroke="var(--field-teal)" stroke-width="1.4" opacity="0.65" fill="none"/>`;
        markup += `<circle class="tr-pkt-out" cx="20" cy="1" r="2.6" fill="var(--field-teal)"/>`;
        markup += `<rect x="34" y="-12" width="30" height="26" rx="4" fill="var(--field-sheet)" stroke="var(--teal)" stroke-width="1.5"/>`;
        markup += `<text x="49" y="-1" text-anchor="middle" font-family="var(--font-mono)" font-size="6.5" font-weight="700" fill="var(--teal)">ONNX</text>`;
        markup += `<text x="49" y="7" text-anchor="middle" font-family="var(--font-mono)" font-size="5.5" fill="var(--ink)" opacity="0.78">API 2×</text>`;
        markup += `<circle class="tr-api-ok" cx="60" cy="-8" r="2.3" fill="var(--pass)"/>`;
        markup += `<rect x="-54" y="23" width="112" height="14" rx="7" fill="var(--field-sheet)" fill-opacity="0.96" stroke="var(--teal)" stroke-width="1" stroke-opacity="0.45"/>`;
        markup += `<text x="2" y="32.5" text-anchor="middle" font-family="var(--font-mono)" font-size="7.5" font-weight="600" fill="var(--teal)">DVC · K8s · ONNX API</text>`;
        markup += `</g></g></g>`;

        // 2) NVIDIA (u=0.50, v=0.56): GPU -> Windows VM CI
        markup += `<g class="wp-scene" data-wp-scene="1" style="--wc:var(--field-lime)" transform="translate(${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)})">`;
        markup += `<circle class="wp-beacon" cx="0" cy="0" r="10"/>`;
        markup += `<circle cx="0" cy="0" r="10" fill="var(--field-lime)" opacity="0.24"/>`;
        markup += `<path d="M0 0 L-5.5 -8 A6.5 6.5 0 1 1 5.5 -8 Z" fill="var(--field-lime)"/>`;
        markup += `<circle cx="0" cy="-11" r="2.4" fill="var(--field)"/>`;
        markup += `<g data-wp-offset="1" transform="translate(0 ${(-68 * sceneScale).toFixed(1)}) scale(${sc})"><g class="wp-art" stroke-linecap="round" stroke-linejoin="round" stroke="var(--lime)" fill="none">`;
        // Top: Windows VM window with 4-pane glyph + CI bar
        markup += `<g transform="translate(0 -24)">`;
        markup += `<rect x="-32" y="-14" width="64" height="27" rx="4" fill="var(--field-sheet)" stroke-width="1.5"/>`;
        markup += `<line x1="-32" y1="-6" x2="32" y2="-6" stroke-width="1" opacity="0.5"/>`;
        markup += `<text x="-26" y="-8.5" font-family="var(--font-mono)" font-size="5.5" font-weight="700" fill="var(--lime)" stroke="none">Windows VM · CI</text>`;
        markup += `<rect x="-26" y="-1" width="9" height="9" rx="1" stroke-width="1.1" opacity="0.85"/>`;
        markup += `<line x1="-21.5" y1="-1" x2="-21.5" y2="8" stroke-width="1"/><line x1="-26" y1="3.5" x2="-17" y2="3.5" stroke-width="1"/>`;
        markup += `<rect x="-12" y="1" width="32" height="4.5" rx="1.5" stroke-width="1" opacity="0.4"/>`;
        markup += `<g transform="translate(-12 1)"><rect class="tr-ci-bar" x="0" y="0" width="32" height="4.5" rx="1.5" fill="var(--lime)" stroke="none"/></g>`;
        markup += `<g transform="translate(25 3.2)"><circle class="tr-ci-pass" cx="0" cy="0" r="2.6" fill="var(--pass)" stroke="none"/></g>`;
        markup += `</g>`;
        // Middle: GPU to VM link
        markup += `<line x1="-34" y1="-5" x2="34" y2="-5" stroke="var(--field-lime)" stroke-width="1.1" stroke-dasharray="3 2.5" opacity="0.65"/>`;
        markup += `<line x1="0" y1="6" x2="0" y2="-11" stroke="var(--field-em)" stroke-width="1.3" opacity="0.55"/>`;
        markup += `<circle class="tr-gpu-pkt" cx="0" cy="0" r="2.4" fill="var(--field-em)" stroke="none"/>`;
        markup += `<circle class="tr-gpu-pkt-2" cx="0" cy="0" r="2.2" fill="var(--field-lime)" stroke="none"/>`;
        // Bottom: Dual-fan GPU silhouette
        markup += `<g transform="translate(0 16)">`;
        markup += `<rect x="-36" y="-12" width="72" height="24" rx="4" fill="var(--field-sheet)" stroke-width="1.6"/>`;
        markup += `<path d="M-36 -7 H-40 V8 H-36 M-24 12 V16 H-8 V12 M-2 12 V16 H14 V12" stroke-width="1.3"/>`;
        markup += `<g transform="translate(-18 0)"><g class="tr-spin"><circle cx="0" cy="0" r="7.5" stroke-width="1.3"/><path d="M-6 0 H6 M0 -6 V6" stroke-width="1.5"/><circle cx="0" cy="-4.5" r="1.4" fill="var(--lime)" stroke="none"/></g></g>`;
        markup += `<g transform="translate(8 0)"><g class="tr-spin"><circle cx="0" cy="0" r="7.5" stroke-width="1.3"/><path d="M-6 0 H6 M0 -6 V6" stroke-width="1.5"/><circle cx="0" cy="-4.5" r="1.4" fill="var(--lime)" stroke="none"/></g></g>`;
        markup += `<text x="27" y="2.5" text-anchor="middle" font-family="var(--font-mono)" font-size="6.5" font-weight="700" fill="var(--lime)" stroke="none">GPU</text>`;
        markup += `</g>`;
        markup += `<rect x="-54" y="34" width="108" height="14" rx="7" fill="var(--field-sheet)" fill-opacity="0.96" stroke="var(--lime)" stroke-width="1" stroke-opacity="0.45"/>`;
        markup += `<text x="0" y="43.5" text-anchor="middle" font-family="var(--font-mono)" font-size="7.5" font-weight="600" fill="var(--lime)" stroke="none">GPU · K8s · Win VM</text>`;
        markup += `</g></g></g>`;

        // 3) STONY BROOK (u=0.70, v=0.46): 3D Head Mesh + Neural/VLM Attention + RV64IMA Clock Wave
        markup += `<g class="wp-scene" data-wp-scene="2" style="--wc:var(--field-em)" transform="translate(${pts[2].x.toFixed(1)} ${pts[2].y.toFixed(1)})">`;
        markup += `<circle class="wp-beacon" cx="0" cy="0" r="10"/>`;
        markup += `<circle cx="0" cy="0" r="10" fill="var(--field-em)" opacity="0.26"/>`;
        markup += `<path d="M0 0 L-5.5 -8 A6.5 6.5 0 1 1 5.5 -8 Z" fill="var(--field-em)"/>`;
        markup += `<circle cx="0" cy="-11" r="2.4" fill="var(--field)"/>`;
        markup += `<g data-wp-offset="2" transform="translate(${(sbuDx * sceneScale).toFixed(1)} ${(-64 * sceneScale).toFixed(1)}) scale(${sc})"><g class="wp-art" stroke-linecap="round" stroke-linejoin="round">`;
        // Opened research box: 3D Mesh (left) | Neural Net (center) | RISC-V Wave (right)
        markup += `<rect x="-44" y="2" width="88" height="36" rx="4.5" fill="var(--field-sheet)" stroke="var(--accent)" stroke-width="1.6"/>`;
        markup += `<line x1="-16" y1="2" x2="-16" y2="38" stroke="var(--accent)" stroke-width="0.9" opacity="0.32"/>`;
        markup += `<line x1="18" y1="2" x2="18" y2="38" stroke="var(--accent)" stroke-width="0.9" opacity="0.32"/>`;
        // Left tile: 3D GNM head wireframe
        markup += `<ellipse cx="-30" cy="18" rx="9" ry="12" fill="none" stroke="var(--accent)" stroke-width="1.2"/>`;
        markup += `<ellipse cx="-30" cy="18" rx="4.5" ry="12" fill="none" stroke="var(--accent)" stroke-width="0.8" opacity="0.5"/>`;
        markup += `<path d="M-38 15 Q-30 18 -22 15 M-38 22 Q-30 25 -22 22" fill="none" stroke="var(--accent)" stroke-width="0.8" opacity="0.65"/>`;
        markup += `<text x="-30" y="35.5" text-anchor="middle" font-family="var(--font-mono)" font-size="5" fill="var(--accent)">GNM</text>`;
        // Center tile: VLM neural graph + animated scan & tokens
        markup += `<g stroke="var(--accent)" stroke-width="0.9" opacity="0.42">`;
        markup += `<line x1="-10" y1="12" x2="1" y2="9"/><line x1="-10" y1="12" x2="1" y2="19"/><line x1="-10" y1="12" x2="1" y2="28"/>`;
        markup += `<line x1="-10" y1="25" x2="1" y2="9"/><line x1="-10" y1="25" x2="1" y2="19"/><line x1="-10" y1="25" x2="1" y2="28"/>`;
        markup += `<line x1="1" y1="9" x2="12" y2="13"/><line x1="1" y1="19" x2="12" y2="13"/><line x1="1" y1="19" x2="12" y2="26"/><line x1="1" y1="28" x2="12" y2="26"/>`;
        markup += `</g>`;
        markup += `<circle cx="-10" cy="12" r="2" fill="var(--ink)" opacity="0.8"/><circle cx="-10" cy="25" r="2" fill="var(--ink)" opacity="0.8"/>`;
        markup += `<circle cx="1" cy="9" r="2" fill="var(--accent)"/><circle cx="1" cy="19" r="2" fill="var(--accent)"/><circle cx="1" cy="28" r="2" fill="var(--accent)"/>`;
        markup += `<circle cx="12" cy="13" r="2" fill="var(--accent)"/><circle cx="12" cy="26" r="2" fill="var(--accent)"/>`;
        markup += `<circle class="tr-nn-1" cx="-12" cy="12" r="2.2" fill="var(--field-sheet)" stroke="var(--accent)" stroke-width="1.1"/>`;
        markup += `<circle class="tr-nn-2" cx="-12" cy="25" r="2.2" fill="var(--field-sheet)" stroke="var(--ink)" stroke-width="1.1"/>`;
        markup += `<line class="tr-scan-line" x1="-38" y1="6" x2="14" y2="6" stroke="var(--accent)" stroke-width="1.4" opacity="0.85"/>`;
        // Right tile: RV64IMA clock & pipeline wave
        markup += `<path d="M22 20 V11 H27 V20 H32 V11 H37 V20 H41" fill="none" stroke="var(--accent)" stroke-width="1.3"/>`;
        markup += `<text x="31" y="33" text-anchor="middle" font-family="var(--font-mono)" font-size="5.2" font-weight="700" fill="var(--accent)">RV64</text>`;
        // Floating lid + orbital ring + sparks
        markup += `<path class="tr-bob" d="M-36 -8 L0 -18 L36 -8 L0 1 Z" fill="var(--field-sheet)" stroke="var(--field-em)" stroke-width="1.4"/>`;
        markup += `<g transform="translate(0 -11)"><g class="tr-orbit"><circle cx="0" cy="0" r="18" stroke="var(--field-em)" stroke-width="1.1" stroke-dasharray="4 5" fill="none" opacity="0.7"/><circle cx="18" cy="0" r="2.2" fill="var(--field-em)"/><circle cx="-18" cy="0" r="2.2" fill="var(--on-field)" opacity="0.75"/></g></g>`;
        markup += `<rect class="tr-spark" x="-18" y="-21" width="5.5" height="5.5" rx="1" fill="var(--field-sheet)" stroke="var(--on-field)" stroke-width="1.2"/>`;
        markup += `<polygon class="tr-spark tr-spark-2" points="12,-24 17.5,-18.5 12,-13 6.5,-18.5" fill="var(--field-sheet)" stroke="var(--field-em)" stroke-width="1.2"/>`;
        markup += `<rect x="-56" y="43" width="112" height="14" rx="7" fill="var(--field-sheet)" fill-opacity="0.96" stroke="var(--accent)" stroke-width="1" stroke-opacity="0.45"/>`;
        markup += `<text x="0" y="52.5" text-anchor="middle" font-family="var(--font-mono)" font-size="7.5" font-weight="600" fill="var(--accent)">3D Mesh · VLM · RISC-V</text>`;
        markup += `</g></g></g>`;

        pinsGroup.innerHTML = markup;
        sceneEls = [...pinsGroup.querySelectorAll('[data-wp-scene]')];
        animRefs = {
          pktIn: pinsGroup.querySelector('.tr-pkt-in'),
          pktOut: pinsGroup.querySelector('.tr-pkt-out'),
          apiOk: pinsGroup.querySelector('.tr-api-ok'),
          cells: [pinsGroup.querySelector('.tr-cell-1'), pinsGroup.querySelector('.tr-cell-2'), pinsGroup.querySelector('.tr-cell-3')],
          fans: [...pinsGroup.querySelectorAll('.tr-spin')],
          gpu1: pinsGroup.querySelector('.tr-gpu-pkt'),
          gpu2: pinsGroup.querySelector('.tr-gpu-pkt-2'),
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
      pinPts = pts;
      requestAnimationFrame(layoutPins);
    }
  }

  const CLIMB_SEGMENTS = [
    { type: 'walk', from: 0.16, to: 0.30, dur: 1.25, wp: 0 },
    { type: 'pause', at: 0.30, dur: 1.5, wp: 0 },
    { type: 'walk', from: 0.30, to: 0.50, dur: 1.65, wp: 1 },
    { type: 'pause', at: 0.50, dur: 1.5, wp: 1 },
    { type: 'flight', from: 0.50, to: 0.70, dur: 1.9, wp: 2 },
    { type: 'pause', at: 0.70, dur: 0.9, wp: 2 },
    { type: 'walk', from: 0.70, to: 0.81, dur: 1.4, wp: 2 },
  ];
  const CLIMB_TOTAL = CLIMB_SEGMENTS.reduce((sum, seg) => sum + seg.dur, 0);
  const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - ((-2 * k + 2) ** 3) / 2);

  const climber = svg?.querySelector('[data-trail-climber]');
  const plane = svg?.querySelector('[data-trail-plane]');
  const replayBtn = hero.querySelector('[data-terrain-replay]');
  let climbElapsed = still() ? CLIMB_TOTAL : 0;
  let climbing = !still();
  let forceClimb = false;
  let lastClimbU = still() ? 0.81 : 0.16;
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
    return { u: 0.81, walking: false, flying: false, flightK: 0, wp: 2, settled: true };
  }

  const trailCat = svg?.querySelector('[data-trail-cat]');
  function updateClimber(u, walking, flying = false, flightK = 0) {
    lastClimbU = u;
    lastFlying = flying;
    lastFlightK = flightK;
    if (plane) plane.setAttribute('opacity', '0');
    if (!climber) return;
    const v = trailV(u);
    const ground = heightJS(u, v) + 0.02;
    const selfFly = climber.dataset.flies === 'true';
    if (flying && !selfFly && plane) {
      const arcZ = ground + Math.sin(flightK * Math.PI) * 0.44;
      const fp = toScreen(u, v, arcZ);
      const k2 = Math.min(1, flightK + 0.02);
      const u2 = 0.50 + k2 * 0.20;
      const fp2 = toScreen(u2, trailV(u2), heightJS(u2, trailV(u2)) + 0.02 + Math.sin(k2 * Math.PI) * 0.44);
      const fdeg = (Math.atan2(fp2.y - fp.y, fp2.x - fp.x) * 180) / Math.PI;
      plane.setAttribute('transform', `translate(${fp.x.toFixed(1)} ${fp.y.toFixed(1)}) rotate(${fdeg.toFixed(1)})`);
      plane.setAttribute('opacity', '1');
      climber.setAttribute('opacity', '0');
      return;
    }
    const lift = flying ? Math.sin(flightK * Math.PI) * 0.44 : 0;
    const hover = Number(climber.dataset.lift || 0);
    const pt = toScreen(u, v, ground + hover + lift);
    const peak = toScreen(0.88, 0.34, heightJS(0.88, 0.34));
    const aim = (Math.atan2(peak.y - pt.y, peak.x - pt.x) * 180) / Math.PI;
    climber.querySelectorAll('[data-aim]').forEach((el) => {
      const [ax, ay] = (el.dataset.aim || '0 0').split(' ');
      el.setAttribute('transform', `translate(${ax} ${ay}) rotate(${aim.toFixed(1)})`);
    });
    const flies = climber.dataset.flies === 'true';
    const tilt = flies ? (walking || flying ? (flying ? 12 : 8) : 0) : (walking ? 7 : 0);
    const final = !walking && !flying && u > 0.79;
    climber.setAttribute('data-final', String(final));
    if (trailCat) {
      const cu = 0.83, cv = trailV(cu) + 0.05;
      const cp = toScreen(cu, cv, heightJS(cu, cv) + 0.02);
      trailCat.setAttribute('transform', `translate(${cp.x.toFixed(1)} ${cp.y.toFixed(1)}) scale(1.35)`);
      trailCat.setAttribute('opacity', final ? '1' : '0');
    }
    climber.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${tilt}) scale(1.4)`);
    climber.setAttribute('data-walking', String(Boolean(walking)));
    climber.setAttribute('data-flying', String(Boolean(flying)));
    climber.setAttribute('opacity', '1');
  }

  function settleClimb() {
    climbElapsed = CLIMB_TOTAL;
    climbing = false;
    forceClimb = false;
    updateClimber(0.81, false, false, 0);
    syncPinStates(2, true);
    tFocusU = 0.70;
    syncReplayButton();
  }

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
    wakeTerrain();
  });

  wakeTerrain = () => {
    if (!rafId && onScreen && !document.hidden) {
      last = performance.now();
      rafId = requestAnimationFrame(render);
    }
  };

  function resize() {
    const r = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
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
    wakeTerrain();
  }
  resize();
  // WebGL2 and overlay geometry are ready: mount desktop pins/SVG at opacity 0 before revealing.
  hero.dataset.terrainReady = '1';
  window.addEventListener('resize', resize, { passive: true });
  // The hero changes height once the fallback list hides, without a window resize. Keep geometry in sync.
  if ('ResizeObserver' in window) {
    let lastSize = `${w}x${h}`;
    new ResizeObserver(() => {
      const r = hero.getBoundingClientRect();
      const next = `${Math.max(320, Math.round(r.width))}x${Math.max(460, Math.round(r.height))}`;
      if (next !== lastSize) { lastSize = next; resize(); }
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', wakeTerrain);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      onScreen = entries[0]?.isIntersecting ?? true;
      if (onScreen) wakeTerrain();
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

    if (activeWpIdx === 1) {
      const fanDeg = (time * 260) % 360;
      animRefs.fans.forEach((f) => f.setAttribute('transform', `rotate(${fanDeg.toFixed(1)})`));
      const v1 = (time * 0.85) % 1;
      const v2 = (time * 0.85 + 0.5) % 1;
      if (animRefs.gpu1) {
        animRefs.gpu1.setAttribute('transform', `translate(0 ${(6 - v1 * 18).toFixed(1)})`);
        animRefs.gpu1.setAttribute('opacity', String(Math.sin(v1 * Math.PI).toFixed(2)));
      }
      if (animRefs.gpu2) {
        animRefs.gpu2.setAttribute('transform', `translate(0 ${(6 - v2 * 18).toFixed(1)})`);
        animRefs.gpu2.setAttribute('opacity', String(Math.sin(v2 * Math.PI).toFixed(2)));
      }
      const ci = (time * 0.42) % 1;
      if (animRefs.ciBar) animRefs.ciBar.setAttribute('transform', `scale(${Math.min(1, ci * 1.35).toFixed(2)} 1)`);
      if (animRefs.ciPass) animRefs.ciPass.setAttribute('opacity', ci > 0.72 ? '1' : '0.18');
    } else {
      if (animRefs.gpu1) animRefs.gpu1.setAttribute('opacity', '0');
      if (animRefs.gpu2) animRefs.gpu2.setAttribute('opacity', '0');
      if (animRefs.ciBar) animRefs.ciBar.setAttribute('transform', 'scale(1 1)');
      if (animRefs.ciPass) animRefs.ciPass.setAttribute('opacity', '0.85');
    }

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

  let lastSvg = 0;
  function render(now) {
    rafId = 0;
    if (document.hidden || !onScreen) return;
    const minStep = climbing ? 22 : 33;
    if (revealed && now - last < minStep) {
      if (!still() || forceClimb) rafId = requestAnimationFrame(render);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    t += dt;
    const dtx = (tTiltX - tiltX) * 0.12;
    const dty = (tTiltY - tiltY) * 0.12;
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
    } else if (Math.abs(dtx) > 0.005 || Math.abs(dty) > 0.005) {
      updateClimber(lastClimbU, false, lastFlying, lastFlightK);
    }

    if (html.getAttribute('data-motion') !== 'off' && now - lastSvg >= 33) {
      lastSvg = now;
      animateStopVisuals(t);
    }

    focusU += (tFocusU - focusU) * 0.1;

    gl.clearColor(0.0, 0.0, 0.0, 0.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.uniform1f(uTime, t);
    gl.uniform2f(uTilt, tiltX, tiltY);
    gl.uniform1f(uFocusU, focusU);
    gl.uniform1f(uLight, isLight ? 1.0 : 0.0);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);

    if (!revealed) {
      revealed = true;
      requestAnimationFrame(() => { hero.dataset.terrainVisible = '1'; });
    }

    if (Math.abs(dtx) > 0.005 || Math.abs(dty) > 0.005) syncOverlay(false);
    if (!still() || forceClimb) rafId = requestAnimationFrame(render);
  }
  wakeTerrain();
}
