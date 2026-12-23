// Formes organiques : on décrit un volume par sa distance à la surface, puis on le transforme en maillage (surface nets).
import * as THREE from "three";
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
// cône arrondi de a (rayon ra) à b (rayon rb), avec plis de tissu en option
export function cone(a, b, ra, rb, wr = 0, wf = 5) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1e-6;
  return (x, y, z) => { const px = x - a.x, py = y - a.y, pz = z - a.z; let h = (px * dx + py * dy + pz * dz) / l2; h = h < 0 ? 0 : h > 1 ? 1 : h; const qx = px - dx * h, qy = py - dy * h, qz = pz - dz * h; let d = Math.sqrt(qx * qx + qy * qy + qz * qz) - (ra + (rb - ra) * h); if (wr && d < 0.03) d += wr * Math.sin(h * wf * 6.283 + 9 * (qx - qz) + 5 * qy); return d; };
}
export const ell = (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = Math.sqrt(a * a + b * b + d * d), k1 = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2) || 1; return k * (k - 1) / k1; };
export const box = (c, s, r) => (x, y, z) => { const a = Math.abs(x - c[0]) - s[0] + r, b = Math.abs(y - c[1]) - s[1] + r, d = Math.abs(z - c[2]) - s[2] + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r; };
let F = new Float32Array(0), ID = new Int32Array(0);
export function mesh(f, min, max, h, geo) {
  const B = 4, nx = Math.ceil((max.x - min.x) / h / B) * B + 1, ny = Math.ceil((max.y - min.y) / h / B) * B + 1, nz = Math.ceil((max.z - min.z) / h / B) * B + 1, N = nx * ny * nz, sx = 1, sy = nx, sz = nx * ny;
  if (F.length < N) { F = new Float32Array(N); ID = new Int32Array(N); } F.fill(1, 0, N);
  const reach = h * B * 0.9 + h * 2; // blocs loin de la surface : ignorés
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) {
    const c = f(min.x + (i + 2) * h, min.y + (j + 2) * h, min.z + (k + 2) * h); if (Math.abs(c) > reach) { if (c < 0) for (let c2 = 0; c2 <= B; c2++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q = i + a + (j + b) * sy + (k + c2) * sz; if (F[q] === 1) F[q] = c; } continue; }
    for (let c2 = 0; c2 <= B; c2++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) F[i + a + (j + b) * sy + (k + c2) * sz] = f(min.x + (i + a) * h, min.y + (j + b) * h, min.z + (k + c2) * h);
  }
  const P = [], I = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz; let m = 0, n = 0, x = 0, y = 0, z = 0;
    for (let c = 0; c < 8; c++) if (F[o + (c & 1) + ((c >> 1) & 1) * sy + (c >> 2) * sz] < 0) m |= 1 << c;
    if (m === 0 || m === 255) { ID[o] = -1; continue; }
    for (let c = 0; c < 8; c++) for (let ax = 0; ax < 3; ax++) { const d = 1 << ax; if (c & d) continue; const e = c | d, ia = (m >> c) & 1, ib = (m >> e) & 1; if (ia === ib) continue; const va = F[o + (c & 1) + ((c >> 1) & 1) * sy + (c >> 2) * sz], vb = F[o + (e & 1) + ((e >> 1) & 1) * sy + (e >> 2) * sz], t = va / (va - vb); x += (c & 1) + (ax === 0 ? t : 0); y += ((c >> 1) & 1) + (ax === 1 ? t : 0); z += (c >> 2) + (ax === 2 ? t : 0); n++; }
    ID[o] = P.length / 3; P.push(min.x + (i + x / n) * h, min.y + (j + y / n) * h, min.z + (k + z / n) * h);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + j * sy + k * sz, a = F[o] < 0; if (a !== F[o + sx] < 0) quad(ID[o - sy - sz], ID[o - sz], ID[o], ID[o - sy], !a); if (a !== F[o + sy] < 0) quad(ID[o - sx - sz], ID[o - sx], ID[o], ID[o - sz], !a); if (a !== F[o + sz] < 0) quad(ID[o - sx - sy], ID[o - sy], ID[o], ID[o - sx], !a); }
  const p = new Float32Array(P), nn = new Float32Array(P.length), e = h * 0.6;
  for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; nn[i] = a / l; nn[i + 1] = b / l; nn[i + 2] = c / l; }
  if (geo) geo.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); return g;
}
