#!/usr/bin/env node
// Renders a crisp, transparent-background studio clay preview PNG of the real
// FLAME and GNM meshes (assets/meshes/*.bin) using the exact same camera,
// orientation, and 3-point studio + amber Fresnel rim lighting as src/head-viewer.js.
// Zero external dependencies (pure Node + node:zlib PNG encoder).
//
// Usage: node scripts/render-head-preview.mjs

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadBin(name) {
  const buf = fs.readFileSync(path.join(ROOT, 'assets', 'meshes', `${name}.bin`));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const dv = new DataView(ab);
  const vertexCount = dv.getUint32(0, true);
  const triCount = dv.getUint32(4, true);
  let offset = 8;
  const positions = new Float32Array(ab, offset, vertexCount * 3);
  offset += vertexCount * 3 * 4;
  const normals = new Int8Array(ab, offset, vertexCount * 3);
  offset += vertexCount * 3 + ((2 - ((vertexCount * 3) % 2)) % 2);
  const indices = new Uint16Array(ab, offset, triCount * 3);
  return { vertexCount, triCount, positions, normals, indices };
}

function norm3(x, y, z) {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

// Render at 2x supersampling (1760x880 -> downsample 2x2 to 880x440) for razor-sharp edges
const OUT_W = 880;
const OUT_H = 440;
const SS = 2;
const W = OUT_W * SS;
const H = OUT_H * SS;
const HALF_W = W >> 1;

const rgba = new Float32Array(W * H * 4);
const zbuf = new Float32Array(W * H);
zbuf.fill(Infinity);

const YAW = 0.24;
const PITCH = 0.05;
const CAM_Z = 2.75;
const FOV_Y = (38 * Math.PI) / 180;
const F = 1.0 / Math.tan(FOV_Y * 0.5);
const ASPECT = HALF_W / H;

const cy = Math.cos(YAW), sy = Math.sin(YAW);
const cx = Math.cos(PITCH), sx = Math.sin(PITCH);

const r00 = cy, r01 = 0, r02 = sy;
const r10 = sx * sy, r11 = cx, r12 = -sx * cy;
const r20 = -cx * sy, r21 = sx, r22 = cx * cy;

const Lkey = norm3(-0.76, 0.68, 0.58);
const Lfill = norm3(0.82, -0.18, 0.35);
const Lrim = norm3(0.72, 0.36, -0.62);
const skyCol = [0.76, 0.79, 0.86];
const gndCol = [0.10, 0.10, 0.13];
const rimCol = [0.96, 0.65, 0.14];

function rasterizeMesh(mesh, vpX, baseCol, rimBoost) {
  const nV = mesh.vertexCount;
  const vx = new Float32Array(nV);
  const vy = new Float32Array(nV);
  const vz = new Float32Array(nV);
  const sxArr = new Float32Array(nV);
  const syArr = new Float32Array(nV);
  const nxArr = new Float32Array(nV);
  const nyArr = new Float32Array(nV);
  const nzArr = new Float32Array(nV);

  for (let i = 0; i < nV; i++) {
    const j = i * 3;
    const px = mesh.positions[j], py = mesh.positions[j + 1], pz = mesh.positions[j + 2];
    const x = r00 * px + r01 * py + r02 * pz + 0.10;
    const y = r10 * px + r11 * py + r12 * pz + 0.18;
    const z = r20 * px + r21 * py + r22 * pz - CAM_Z;
    vx[i] = x; vy[i] = y; vz[i] = z;

    const invZ = -1.0 / z;
    const ndcX = (x * (F / ASPECT)) * invZ;
    const ndcY = (y * F) * invZ;
    sxArr[i] = vpX + (ndcX * 0.5 + 0.5) * HALF_W;
    syArr[i] = (0.5 - ndcY * 0.5) * H;

    const onx = mesh.normals[j] / 127;
    const ony = mesh.normals[j + 1] / 127;
    const onz = mesh.normals[j + 2] / 127;
    const tnx = r00 * onx + r01 * ony + r02 * onz;
    const tny = r10 * onx + r11 * ony + r12 * onz;
    const tnz = r20 * onx + r21 * ony + r22 * onz;
    const nl = Math.hypot(tnx, tny, tnz) || 1;
    nxArr[i] = tnx / nl;
    nyArr[i] = tny / nl;
    nzArr[i] = tnz / nl;
  }

  const idx = mesh.indices;
  const xMinBound = vpX;
  const xMaxBound = vpX + HALF_W - 1;

  for (let t = 0; t < idx.length; t += 3) {
    const i0 = idx[t], i1 = idx[t + 1], i2 = idx[t + 2];
    const x0 = sxArr[i0], y0 = syArr[i0];
    const x1 = sxArr[i1], y1 = syArr[i1];
    const x2 = sxArr[i2], y2 = syArr[i2];

    const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
    if (Math.abs(area) < 1e-4) continue;
    const invArea = 1.0 / area;

    const minX = Math.max(xMinBound, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(xMaxBound, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));

    for (let py = minY; py <= maxY; py++) {
      const cyP = py + 0.5;
      for (let px = minX; px <= maxX; px++) {
        const cxP = px + 0.5;
        const w0 = ((x1 - cxP) * (y2 - cyP) - (y1 - cyP) * (x2 - cxP)) * invArea;
        const w1 = ((x2 - cxP) * (y0 - cyP) - (y2 - cyP) * (x0 - cxP)) * invArea;
        const w2 = 1.0 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;

        const z = -(w0 * vz[i0] + w1 * vz[i1] + w2 * vz[i2]);
        const pIdx = py * W + px;
        if (z >= zbuf[pIdx]) continue;
        zbuf[pIdx] = z;

        let nx = w0 * nxArr[i0] + w1 * nxArr[i1] + w2 * nxArr[i2];
        let ny = w0 * nyArr[i0] + w1 * nyArr[i1] + w2 * nyArr[i2];
        let nz = w0 * nzArr[i0] + w1 * nzArr[i1] + w2 * nzArr[i2];
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        if (area > 0) { nx = -nx; ny = -ny; nz = -nz; }

        const vpx = -(w0 * vx[i0] + w1 * vx[i1] + w2 * vx[i2]);
        const vpy = -(w0 * vy[i0] + w1 * vy[i1] + w2 * vy[i2]);
        const vpz = z;
        const vl = Math.hypot(vpx, vpy, vpz) || 1;
        const Vdx = vpx / vl, Vdy = vpy / vl, Vdz = vpz / vl;

        const dotKey = nx * Lkey[0] + ny * Lkey[1] + nz * Lkey[2];
        const keyDiff = Math.max(0, dotKey) * 0.92 + Math.pow(Math.max(0, Math.min(1, dotKey * 0.5 + 0.5)), 2.2) * 0.18;
        const fillDiff = Math.max(0, nx * Lfill[0] + ny * Lfill[1] + nz * Lfill[2]) * 0.16;
        const rimLight = Math.pow(Math.max(0, nx * Lrim[0] + ny * Lrim[1] + nz * Lrim[2]), 2.6) * 0.58;

        const hemi = ny * 0.5 + 0.5;
        const ambR = (gndCol[0] * (1 - hemi) + skyCol[0] * hemi) * 0.22;
        const ambG = (gndCol[1] * (1 - hemi) + skyCol[1] * hemi) * 0.22;
        const ambB = (gndCol[2] * (1 - hemi) + skyCol[2] * hemi) * 0.22;

        const ndotv = Math.max(0, nx * Vdx + ny * Vdy + nz * Vdz);
        const fresnel = Math.pow(1.0 - ndotv, 3.2);

        const hx = Lkey[0] + Vdx, hy = Lkey[1] + Vdy, hz = Lkey[2] + Vdz;
        const hl = Math.hypot(hx, hy, hz) || 1;
        const spec = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 28.0) * 0.11;

        const rimTerm = (rimLight + fresnel * 0.28) * rimBoost;
        let r = baseCol[0] * (ambR + keyDiff + fillDiff) + rimCol[0] * rimTerm + spec;
        let g = baseCol[1] * (ambG + keyDiff + fillDiff) + rimCol[1] * rimTerm + spec;
        let b = baseCol[2] * (ambB + keyDiff + fillDiff) + rimCol[2] * rimTerm + spec;

        r = Math.pow(Math.min(1, Math.max(0, (r / (r + 0.22)) * 1.18)), 0.92);
        g = Math.pow(Math.min(1, Math.max(0, (g / (g + 0.22)) * 1.18)), 0.92);
        b = Math.pow(Math.min(1, Math.max(0, (b / (b + 0.22)) * 1.18)), 0.92);

        const o = pIdx * 4;
        rgba[o] = r;
        rgba[o + 1] = g;
        rgba[o + 2] = b;
        rgba[o + 3] = 1.0;
      }
    }
  }
}

const flame = loadBin('flame');
const gnm = loadBin('gnm');

// Subtle tonal hierarchy: FLAME cooler neutral stone (left), GNM warmer sculptural clay + studio amber rim (right)
rasterizeMesh(flame, 0, [0.46, 0.47, 0.50], 0.35);
rasterizeMesh(gnm, HALF_W, [0.54, 0.52, 0.49], 1.05);

const rawPng = Buffer.alloc((OUT_W * 4 + 1) * OUT_H);
for (let y = 0; y < OUT_H; y++) {
  const rowOff = y * (OUT_W * 4 + 1);
  rawPng[rowOff] = 0;
  for (let x = 0; x < OUT_W; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let dy = 0; dy < SS; dy++) {
      for (let dx = 0; dx < SS; dx++) {
        const o = ((y * SS + dy) * W + (x * SS + dx)) * 4;
        const pa = rgba[o + 3];
        r += rgba[o] * pa;
        g += rgba[o + 1] * pa;
        b += rgba[o + 2] * pa;
        a += pa;
      }
    }
    const invN = 1.0 / (SS * SS);
    const outA = a * invN;
    const dst = rowOff + 1 + x * 4;
    if (outA > 1e-4) {
      rawPng[dst] = Math.round(Math.min(1, r / a) * 255);
      rawPng[dst + 1] = Math.round(Math.min(1, g / a) * 255);
      rawPng[dst + 2] = Math.round(Math.min(1, b / a) * 255);
      rawPng[dst + 3] = Math.round(Math.min(1, outA) * 255);
    }
  }
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(OUT_W, 0);
ihdr.writeUInt32BE(OUT_H, 4);
ihdr[8] = 8;
ihdr[9] = 6;
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const idat = zlib.deflateSync(rawPng, { level: 9 });
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', idat),
  chunk('IEND', Buffer.alloc(0)),
]);

const outPath = path.join(ROOT, 'assets', 'img', 'head-mesh-preview.png');
fs.writeFileSync(outPath, png);
console.log(`Rendered ${outPath} (${OUT_W}x${OUT_H}, ${(png.length / 1024).toFixed(1)} KB)`);
