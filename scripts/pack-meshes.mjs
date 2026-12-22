#!/usr/bin/env node
// Packs Wavefront .obj head meshes (FLAME, GNM) into compact binary buffers (.bin)
// for the native WebGL2 comparison viewer (src/head-viewer.js).
//
// Binary layout (little-endian):
//   [0..4)    uint32  vertexCount
//   [4..8)    uint32  triCount
//   next      float32[vertexCount * 3]  positions (x, y, z) — preserved verbatim in unit sphere
//   next      int8[vertexCount * 3]     smooth area-weighted vertex normals (snorm8, * 127)
//   (padded to 2-byte alignment if needed)
//   next      uint16[triCount * 3]      triangle indices
//
// Usage: node scripts/pack-meshes.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MESH_DIR = path.join(ROOT, 'assets', 'meshes');

function parseObj(text) {
  const positions = [];
  const indices = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line[0] === '#') continue;
    if (line[0] === 'v' && line[1] === ' ') {
      const parts = line.split(/\s+/);
      positions.push(parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3]));
    } else if (line[0] === 'f' && line[1] === ' ') {
      const parts = line.split(/\s+/).slice(1);
      const face = parts.map((tok) => {
        const idx = parseInt(tok.split('/')[0], 10);
        return idx < 0 ? positions.length / 3 + idx : idx - 1;
      });
      for (let k = 1; k + 1 < face.length; k++) {
        indices.push(face[0], face[k], face[k + 1]);
      }
    }
  }
  return {
    positions: new Float32Array(positions),
    indices: new Uint16Array(indices),
    vertexCount: positions.length / 3,
    triCount: indices.length / 3,
  };
}

function computeSmoothNormals(positions, indices, vertexCount) {
  const accum = new Float32Array(vertexCount * 3);
  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;

    const ax = positions[i0], ay = positions[i0 + 1], az = positions[i0 + 2];
    const bx = positions[i1], by = positions[i1 + 1], bz = positions[i1 + 2];
    const cx = positions[i2], cy = positions[i2 + 1], cz = positions[i2 + 2];

    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;

    // Cross product (area-weighted normal)
    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;

    accum[i0] += nx; accum[i0 + 1] += ny; accum[i0 + 2] += nz;
    accum[i1] += nx; accum[i1 + 1] += ny; accum[i1 + 2] += nz;
    accum[i2] += nx; accum[i2 + 1] += ny; accum[i2 + 2] += nz;
  }

  const out = new Int8Array(vertexCount * 3);
  for (let v = 0; v < vertexCount; v++) {
    const j = v * 3;
    const nx = accum[j], ny = accum[j + 1], nz = accum[j + 2];
    const len = Math.hypot(nx, ny, nz) || 1;
    out[j] = Math.max(-127, Math.min(127, Math.round((nx / len) * 127)));
    out[j + 1] = Math.max(-127, Math.min(127, Math.round((ny / len) * 127)));
    out[j + 2] = Math.max(-127, Math.min(127, Math.round((nz / len) * 127)));
  }
  return out;
}

function packMesh(name) {
  const srcPath = path.join(MESH_DIR, `${name}.obj`);
  const dstPath = path.join(MESH_DIR, `${name}.bin`);
  const raw = fs.readFileSync(srcPath, 'utf8');
  const { positions, indices, vertexCount, triCount } = parseObj(raw);
  if (vertexCount > 65535) throw new Error(`${name}.obj exceeds uint16 vertex limit (${vertexCount})`);
  const normals = computeSmoothNormals(positions, indices, vertexCount);

  const posBytes = positions.byteLength;
  const normBytes = normals.byteLength;
  const pad = (2 - (normBytes % 2)) % 2;
  const idxBytes = indices.byteLength;
  const totalBytes = 8 + posBytes + normBytes + pad + idxBytes;

  const buf = new ArrayBuffer(totalBytes);
  const view = new DataView(buf);
  view.setUint32(0, vertexCount, true);
  view.setUint32(4, triCount, true);

  let offset = 8;
  new Uint8Array(buf, offset, posBytes).set(new Uint8Array(positions.buffer));
  offset += posBytes;
  new Uint8Array(buf, offset, normBytes).set(new Uint8Array(normals.buffer));
  offset += normBytes + pad;
  new Uint8Array(buf, offset, idxBytes).set(new Uint8Array(indices.buffer));

  fs.writeFileSync(dstPath, Buffer.from(buf));
  console.log(`Packed ${name}.bin: ${vertexCount} verts, ${triCount} tris (${(totalBytes / 1024).toFixed(1)} KB, from ${(raw.length / 1024).toFixed(1)} KB .obj)`);
}

for (const name of ['flame', 'gnm']) {
  packMesh(name);
}
