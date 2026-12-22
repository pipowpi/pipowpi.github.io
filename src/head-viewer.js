// Native WebGL2 side-by-side 3D head mesh comparison viewer (FLAME vs. GNM).
// Zero external 3D libraries; lazy-loaded only when [data-head-viewer] is mounted.
// Both meshes face +Z with +Y up, centered at (0, 0, 0) within a unit sphere (r ≈ 1.0),
// so a camera at (0, 0, 2.75) looking at (0, 0, 0) frames both heads identically.

const VERT_SRC = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNorm;

uniform mat4 uProj;
uniform mat4 uModelView;
uniform mat3 uNormMat;

out vec3 vNorm;
out vec3 vViewPos;

void main() {
  vec4 mv = uModelView * vec4(aPos, 1.0);
  vViewPos = mv.xyz;
  vNorm = normalize(uNormMat * aNorm);
  gl_Position = uProj * mv;
}
`;

const FRAG_CLAY_SRC = `#version 300 es
precision highp float;
in vec3 vNorm;
in vec3 vViewPos;

uniform vec3 uBaseColor;
uniform vec3 uRimColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform float uRimBoost;
uniform float uWireFill;

out vec4 fragColor;

void main() {
  vec3 N = normalize(vNorm);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vViewPos);

  if (uWireFill > 0.5) {
    // Recessed hidden-line occlusion fill in wireframe mode
    float ndl = max(dot(N, normalize(vec3(-0.4, 0.7, 0.8))), 0.0);
    vec3 col = uBaseColor * (0.86 + 0.14 * ndl);
    fragColor = vec4(col, 1.0);
    return;
  }

  // Rembrandt studio lighting + subtle warm amber Fresnel rim
  vec3 Lkey  = normalize(vec3(-0.76, 0.68, 0.58));
  vec3 Lfill = normalize(vec3(0.82, -0.18, 0.35));
  vec3 Lrim  = normalize(vec3(0.72, 0.36, -0.62));

  float dotKey = dot(N, Lkey);
  float keyDiff  = max(dotKey, 0.0) * 0.92 + pow(clamp(dotKey * 0.5 + 0.5, 0.0, 1.0), 2.2) * 0.18;
  float fillDiff = max(dot(N, Lfill), 0.0) * 0.16;
  float rimLight = pow(max(dot(N, Lrim), 0.0), 2.6) * 0.58;

  // Hemisphere ambient
  float hemi = N.y * 0.5 + 0.5;
  vec3 ambient = mix(uGroundColor, uSkyColor, hemi) * 0.22;

  // Soft grazing Fresnel silhouette lift
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

  // Subtle matte-clay micro-specular
  vec3 H = normalize(Lkey + V);
  float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.11;

  vec3 color = uBaseColor * (ambient + keyDiff + fillDiff)
             + uRimColor * ((rimLight + fresnel * 0.28) * uRimBoost)
             + vec3(spec);

  color = pow(clamp((color / (color + vec3(0.22))) * 1.18, 0.0, 1.0), vec3(0.92));
  fragColor = vec4(color, 1.0);
}
`;

const FRAG_WIRE_SRC = `#version 300 es
precision highp float;
in vec3 vNorm;
in vec3 vViewPos;

uniform vec3 uWireColor;
uniform vec3 uRimColor;
uniform float uWireAlpha;

out vec4 fragColor;

void main() {
  vec3 N = normalize(vNorm);
  vec3 V = normalize(-vViewPos);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.2);
  vec3 col = mix(uWireColor, uRimColor, fresnel * 0.55);
  fragColor = vec4(col, uWireAlpha + fresnel * 0.22);
}
`;

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader error: ${log}`);
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(`Program link error: ${gl.getProgramInfoLog(prog)}`);
  }
  return prog;
}

function perspective(fovY, aspect, near, far) {
  const f = 1.0 / Math.tan(fovY * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function buildModelView(yaw, pitch, camZ = 2.75) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cx = Math.cos(pitch), sx = Math.sin(pitch);

  const r00 = cy;
  const r01 = 0;
  const r02 = sy;

  const r10 = sx * sy;
  const r11 = cx;
  const r12 = -sx * cy;

  const r20 = -cx * sy;
  const r21 = sx;
  const r22 = cx * cy;

  // Both neutral meshes are centered at (0, 0, 0) in unit sphere
  const mv = new Float32Array([
    r00, r10, r20, 0,
    r01, r11, r21, 0,
    r02, r12, r22, 0,
    0.0, 0.0, -camZ, 1,
  ]);
  const normMat = new Float32Array([
    r00, r10, r20,
    r01, r11, r21,
    r02, r12, r22,
  ]);
  return { mv, normMat };
}

function buildEdgeIndices(triIndices) {
  const seen = new Set();
  const edges = [];
  for (let i = 0; i < triIndices.length; i += 3) {
    const a = triIndices[i];
    const b = triIndices[i + 1];
    const c = triIndices[i + 2];
    const pairs = [[a, b], [b, c], [c, a]];
    for (let k = 0; k < 3; k++) {
      const u = pairs[k][0] < pairs[k][1] ? pairs[k][0] : pairs[k][1];
      const v = pairs[k][0] < pairs[k][1] ? pairs[k][1] : pairs[k][0];
      const key = (u << 16) | v;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push(u, v);
      }
    }
  }
  return new Uint16Array(edges);
}

const meshCache = new Map();

async function fetchMesh(url) {
  if (meshCache.has(url)) return meshCache.get(url);
  const promise = fetch(url).then(async (res) => {
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    const buf = await res.arrayBuffer();
    const view = new DataView(buf);
    const vertexCount = view.getUint32(0, true);
    const triCount = view.getUint32(4, true);

    let offset = 8;
    const posBytes = vertexCount * 3 * 4;
    const positions = new Float32Array(buf, offset, vertexCount * 3);
    offset += posBytes;

    const normBytes = vertexCount * 3;
    const normals = new Int8Array(buf, offset, vertexCount * 3);
    offset += normBytes + ((2 - (normBytes % 2)) % 2);

    const indices = new Uint16Array(buf, offset, triCount * 3);
    const edgeIndices = buildEdgeIndices(indices);
    return { vertexCount, triCount, positions, normals, indices, edgeIndices };
  });
  meshCache.set(url, promise);
  return promise;
}

function uploadMesh(gl, data) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  const normBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
  gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.BYTE, true, 0, 0);

  const triBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);

  const edgeBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, edgeBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.edgeIndices, gl.STATIC_DRAW);

  gl.bindVertexArray(null);
  return {
    vao,
    triBuf,
    edgeBuf,
    triCount: data.indices.length,
    edgeCount: data.edgeIndices.length,
  };
}

function readPalette(html) {
  const dark = html.getAttribute('data-theme') !== 'light';
  if (dark) {
    return {
      flameBase: [0.54, 0.53, 0.51], // warm stone gray (matches Figure 1 FLAME)
      gnmBase: [0.50, 0.59, 0.68],   // cool studio slate-blue (matches Figure 1 GNM)
      clayFill: [0.09, 0.095, 0.11],
      rim: [0.76, 0.82, 0.90],
      sky: [0.80, 0.82, 0.86],
      ground: [0.14, 0.14, 0.16],
      wire: [0.84, 0.84, 0.82],
      wireAlpha: 0.42,
    };
  }
  return {
    flameBase: [0.52, 0.51, 0.49],
    gnmBase: [0.46, 0.56, 0.66],
    clayFill: [0.94, 0.93, 0.91],
    rim: [0.32, 0.44, 0.58],
    sky: [0.94, 0.93, 0.91],
    ground: [0.24, 0.24, 0.26],
    wire: [0.18, 0.18, 0.21],
    wireAlpha: 0.46,
  };
}

const mounted = new WeakSet();

export function mountHeadViewer(root, html = document.documentElement) {
  if (!root || mounted.has(root)) return;
  const canvas = root.querySelector('canvas[data-head-canvas]');
  if (!canvas) return;
  mounted.add(root);

  const statusEl = root.querySelector('[data-head-status]');
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    depth: true,
    powerPreference: 'default',
  });
  if (!gl) {
    if (statusEl) statusEl.textContent = 'WebGL2 unavailable in this browser.';
    return;
  }

  let clayProg, wireProg;
  try {
    clayProg = createProgram(gl, VERT_SRC, FRAG_CLAY_SRC);
    wireProg = createProgram(gl, VERT_SRC, FRAG_WIRE_SRC);
  } catch (err) {
    if (statusEl) statusEl.textContent = '3D viewer initialization failed.';
    return;
  }

  const clayLoc = {
    proj: gl.getUniformLocation(clayProg, 'uProj'),
    mv: gl.getUniformLocation(clayProg, 'uModelView'),
    normMat: gl.getUniformLocation(clayProg, 'uNormMat'),
    base: gl.getUniformLocation(clayProg, 'uBaseColor'),
    rim: gl.getUniformLocation(clayProg, 'uRimColor'),
    sky: gl.getUniformLocation(clayProg, 'uSkyColor'),
    ground: gl.getUniformLocation(clayProg, 'uGroundColor'),
    rimBoost: gl.getUniformLocation(clayProg, 'uRimBoost'),
    wireFill: gl.getUniformLocation(clayProg, 'uWireFill'),
  };
  const wireLoc = {
    proj: gl.getUniformLocation(wireProg, 'uProj'),
    mv: gl.getUniformLocation(wireProg, 'uModelView'),
    normMat: gl.getUniformLocation(wireProg, 'uNormMat'),
    wire: gl.getUniformLocation(wireProg, 'uWireColor'),
    rim: gl.getUniformLocation(wireProg, 'uRimColor'),
    alpha: gl.getUniformLocation(wireProg, 'uWireAlpha'),
  };

  const DEFAULT_YAW = 0.0;
  const DEFAULT_PITCH = 0.0;
  let yaw = DEFAULT_YAW;
  let pitch = DEFAULT_PITCH;
  let targetYaw = DEFAULT_YAW;
  let targetPitch = DEFAULT_PITCH;
  let mode = 'clay'; // 'clay' | 'wireframe'
  let meshes = null;
  let rafId = 0;
  let visible = true;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(rect.width * dpr));
    const h = Math.max(2, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return true;
  }

  function drawMeshInViewport(mesh, x, y, w, h, proj, mv, normMat, pal, baseColor, rimBoost) {
    gl.viewport(x, y, w, h);
    gl.scissor(x, y, w, h);

    gl.bindVertexArray(mesh.vao);

    if (mode === 'wireframe') {
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.1, 1.1);
      gl.useProgram(clayProg);
      gl.uniformMatrix4fv(clayLoc.proj, false, proj);
      gl.uniformMatrix4fv(clayLoc.mv, false, mv);
      gl.uniformMatrix3fv(clayLoc.normMat, false, normMat);
      gl.uniform3fv(clayLoc.base, pal.clayFill);
      gl.uniform3fv(clayLoc.rim, pal.rim);
      gl.uniform3fv(clayLoc.sky, pal.sky);
      gl.uniform3fv(clayLoc.ground, pal.ground);
      gl.uniform1f(clayLoc.rimBoost, rimBoost);
      gl.uniform1f(clayLoc.wireFill, 1.0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.triBuf);
      gl.drawElements(gl.TRIANGLES, mesh.triCount, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(wireProg);
      gl.uniformMatrix4fv(wireLoc.proj, false, proj);
      gl.uniformMatrix4fv(wireLoc.mv, false, mv);
      gl.uniformMatrix3fv(wireLoc.normMat, false, normMat);
      gl.uniform3fv(wireLoc.wire, pal.wire);
      gl.uniform3fv(wireLoc.rim, rimBoost > 0.6 ? pal.rim : pal.wire);
      gl.uniform1f(wireLoc.alpha, pal.wireAlpha);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.edgeBuf);
      gl.drawElements(gl.LINES, mesh.edgeCount, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.BLEND);
    } else {
      gl.useProgram(clayProg);
      gl.uniformMatrix4fv(clayLoc.proj, false, proj);
      gl.uniformMatrix4fv(clayLoc.mv, false, mv);
      gl.uniformMatrix3fv(clayLoc.normMat, false, normMat);
      gl.uniform3fv(clayLoc.base, baseColor);
      gl.uniform3fv(clayLoc.rim, pal.rim);
      gl.uniform3fv(clayLoc.sky, pal.sky);
      gl.uniform3fv(clayLoc.ground, pal.ground);
      gl.uniform1f(clayLoc.rimBoost, rimBoost);
      gl.uniform1f(clayLoc.wireFill, 0.0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.triBuf);
      gl.drawElements(gl.TRIANGLES, mesh.triCount, gl.UNSIGNED_SHORT, 0);
    }

    gl.bindVertexArray(null);
  }

  function render() {
    if (!meshes || !visible) return;
    if (!resize()) return;

    const W = canvas.width;
    const H = canvas.height;
    const halfW = Math.floor(W / 2);
    const halfAspect = halfW / H;

    const baseFov = (38 * Math.PI) / 180;
    const fovY = halfAspect < 0.85
      ? 2 * Math.atan(Math.tan(baseFov * 0.5) / (halfAspect / 0.85))
      : baseFov;
    const proj = perspective(fovY, halfAspect, 0.1, 20.0);
    const { mv, normMat } = buildModelView(yaw, pitch, 2.75);
    const pal = readPalette(html);

    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.SCISSOR_TEST);

    drawMeshInViewport(meshes.flame, 0, 0, halfW, H, proj, mv, normMat, pal, pal.flameBase, 0.20);
    drawMeshInViewport(meshes.gnm, halfW, 0, W - halfW, H, proj, mv, normMat, pal, pal.gnmBase, 0.32);

    gl.disable(gl.SCISSOR_TEST);
  }

  function tick() {
    rafId = 0;
    const dy = targetYaw - yaw;
    const dp = targetPitch - pitch;
    yaw += dy * 0.24;
    pitch += dp * 0.24;
    render();
    if (Math.abs(dy) > 0.0005 || Math.abs(dp) > 0.0005) {
      rafId = requestAnimationFrame(tick);
    } else {
      yaw = targetYaw;
      pitch = targetPitch;
      render();
    }
  }

  function schedule() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  // Synced pointer drag-to-rotate (no wheel hijacking)
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.dataset.dragging = '1';
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetYaw += dx * 0.0085;
    targetPitch = Math.max(-0.65, Math.min(0.65, targetPitch + dy * 0.0065));
    schedule();
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    delete canvas.dataset.dragging;
    try { canvas.releasePointerCapture?.(e.pointerId); } catch (_) { /* ignore */ }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener('dblclick', () => {
    targetYaw = DEFAULT_YAW;
    targetPitch = DEFAULT_PITCH;
    schedule();
  });

  // Keyboard support on canvas for accessibility
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); targetYaw -= 0.18; schedule(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); targetYaw += 0.18; schedule(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); targetPitch = Math.max(-0.65, targetPitch - 0.12); schedule(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); targetPitch = Math.min(0.65, targetPitch + 0.12); schedule(); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); targetYaw = DEFAULT_YAW; targetPitch = DEFAULT_PITCH; schedule(); }
  });

  // Clay / Wireframe mode buttons
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-head-mode]');
    if (!btn) return;
    const next = btn.dataset.headMode;
    if (next !== 'clay' && next !== 'wireframe') return;
    mode = next;
    root.querySelectorAll('[data-head-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.headMode === mode));
    });
    render();
  });

  // Observe theme changes & layout resizes
  new MutationObserver(() => render()).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => render()).observe(canvas);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) render();
    }).observe(root);
  }

  // Load packed binary meshes
  const flameUrl = root.dataset.flameUrl;
  const gnmUrl = root.dataset.gnmUrl;
  Promise.all([fetchMesh(flameUrl), fetchMesh(gnmUrl)])
    .then(([flameData, gnmData]) => {
      meshes = {
        flame: uploadMesh(gl, flameData),
        gnm: uploadMesh(gl, gnmData),
      };
      if (statusEl) statusEl.hidden = true;
      root.dataset.ready = '1';
      render();
    })
    .catch(() => {
      if (statusEl) statusEl.textContent = 'Could not load 3D mesh buffers.';
    });
}
