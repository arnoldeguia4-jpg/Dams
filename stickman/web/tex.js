// Procedural PBR textures: every surface gets a colour map, a roughness map and a normal map built from a height field.
// All patterns tile seamlessly (noise lattices wrap), so they can repeat across big floors and walls.
import * as THREE from './three.module.js';

// ---------------- seeded, tileable value noise ----------------
const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const sm = (t) => t * t * (3 - 2 * t);
export const vnoise = (x, y, per, s) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi);
  const w = (a) => ((a % per) + per) % per;
  const a = hash(w(xi), w(yi), s), b = hash(w(xi + 1), w(yi), s), c = hash(w(xi), w(yi + 1), s), d = hash(w(xi + 1), w(yi + 1), s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};
/** fbm on uv in [0,1): base lattice `f` cells per tile, `o` octaves */
export const fbm = (u, v, f, o = 5, s = 1) => { let t = 0, amp = 0.5, n = 0; for (let i = 0; i < o; i++) { const p = f << i; t += amp * vnoise(u * p, v * p, p, s + i * 17); n += amp; amp *= 0.5; } return t / n; };
export const rnd = (seed) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

const cache = new Map();
/**
 * gen(size, fn, opts) -> { map, rough, normal }
 * fn(u, v, x, y) returns [r, g, b, height(0..1), roughness(0..1)] with rgb in 0..255
 */
export const gen = (key, size, fn, { normalStrength = 2, repeat = [1, 1] } = {}) => {
  if (cache.has(key)) return cache.get(key);
  const N = size, col = new ImageData(N, N), rgh = new ImageData(N, N), hgt = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [r, g, b, h, ro] = fn(x / N, y / N, x, y), i = y * N + x, j = i * 4;
    col.data[j] = r; col.data[j + 1] = g; col.data[j + 2] = b; col.data[j + 3] = 255;
    const R = Math.max(0, Math.min(255, ro * 255)); rgh.data[j] = rgh.data[j + 1] = rgh.data[j + 2] = R; rgh.data[j + 3] = 255; hgt[i] = h;
  }
  const nrm = new ImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const H = (xx, yy) => hgt[((yy + N) % N) * N + ((xx + N) % N)];
    const dx = (H(x + 1, y) - H(x - 1, y)) * normalStrength, dy = (H(x, y + 1) - H(x, y - 1)) * normalStrength;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const j = (y * N + x) * 4; nrm.data[j] = (nx * 0.5 + 0.5) * 255; nrm.data[j + 1] = (ny * 0.5 + 0.5) * 255; nrm.data[j + 2] = (nz * 0.5 + 0.5) * 255; nrm.data[j + 3] = 255;
  }
  const toTex = (img, srgb) => { const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const out = { map: toTex(col, true), rough: toTex(rgh, false), normal: toTex(nrm, false) };
  cache.set(key, out); return out;
};
const C = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

// ---------------- surfaces ----------------
export const asphalt = () => gen('asphalt', 1024, (u, v) => {
  const n = fbm(u, v, 8, 6, 3), sp = hash(Math.floor(u * 1024), Math.floor(v * 1024), 9), patch = fbm(u, v, 3, 3, 11);
  let k = 0.34 + 0.18 * n + (sp > 0.93 ? 0.16 : sp < 0.05 ? -0.08 : 0) - (patch > 0.62 ? 0.07 : 0);
  const crack = Math.abs(fbm(u, v, 4, 4, 21) - 0.5) < 0.006 ? 1 : 0; k -= crack * 0.15;
  const c = scl([118, 116, 112], k * 1.6); return [...c, n * 0.6 + sp * 0.4 - crack * 0.6, 0.86 + 0.1 * n];
}, { normalStrength: 3 });

export const pavers = () => gen('pavers', 1024, (u, v) => {
  const T = 4, gx = u * T, gy = v * T, fx = gx - Math.floor(gx), fy = gy - Math.floor(gy), id = hash(Math.floor(gx), Math.floor(gy), 5);
  const joint = Math.min(fx, 1 - fx, fy, 1 - fy) < 0.012; const n = fbm(u, v, 16, 5, 7), stain = fbm(u, v, 3, 4, 8);
  const base = mixc([172, 168, 160], [150, 146, 138], id); let c = scl(base, 0.85 + 0.25 * n - (stain > 0.6 ? 0.1 : 0));
  if (joint) c = [70, 68, 64]; return [...c, joint ? 0 : 0.6 + 0.3 * n, joint ? 1 : 0.78 + 0.15 * n];
}, { normalStrength: 4 });

/** brick facade with a grid of windows. cols x rows windows per tile. */
export const facade = (key, brick = '#9a4a34', mortar = '#b8afa2', cols = 3, rows = 2, seed = 1) => gen('facade' + key, 1024, (u, v) => {
  const n = fbm(u, v, 32, 4, seed), dirt = fbm(u, v, 4, 4, seed + 3);
  // windows
  const cu = u * cols, cv = v * rows, wx = cu - Math.floor(cu), wy = cv - Math.floor(cv), wid = hash(Math.floor(cu), Math.floor(cv), seed);
  const inWin = wx > 0.25 && wx < 0.75 && wy > 0.22 && wy < 0.78, frame = inWin && (wx < 0.28 || wx > 0.72 || wy < 0.25 || wy > 0.75 || Math.abs(wx - 0.5) < 0.012 || Math.abs(wy - 0.42) < 0.012);
  const sill = wx > 0.22 && wx < 0.78 && wy > 0.78 && wy < 0.82, lintel = wx > 0.23 && wx < 0.77 && wy > 0.18 && wy < 0.22;
  if (frame) return [228, 224, 214, 0.75, 0.5];
  if (inWin) { // glass: sky reflection gradient, some lit curtains
    const g = 1 - wy, cur = wid > 0.6 ? mixc([214, 196, 160], [170, 150, 120], fbm(u, v, 64, 2, 4)) : null;
    const glass = mixc([40, 48, 58], [120, 140, 160], g * 0.6 + 0.2 * n); const c = cur && wx > 0.55 ? scl(cur, 0.7) : glass;
    return [...c, 0.2, cur && wx > 0.55 ? 0.8 : 0.05];
  }
  if (sill || lintel) return [...scl([200, 194, 182], 0.85 + 0.2 * n), 0.9, 0.7];
  // bricks
  const BW = 26, BH = 72, by = v * BH, row = Math.floor(by), bx = u * BW + (row % 2) * 0.5, col = Math.floor(bx);
  const fx = bx - col, fy = by - row, mort = fx < 0.06 || fy < 0.12; const bid = hash(col, row, seed + 7);
  let c = mort ? scl(C(mortar), 0.85 + 0.2 * n) : scl(mixc(C(brick), scl(C(brick), 0.72), bid), 0.82 + 0.3 * n);
  c = scl(c, 1 - 0.25 * Math.max(0, dirt - 0.5) - 0.12 * Math.max(0, v - 0.85) * 6 * 0.2);
  return [...c, mort ? 0.2 : 0.55 + 0.2 * n, 0.85];
}, { normalStrength: 3 });

export const plasterFacade = (key, base = '#d9cdb4', cols = 3, rows = 2, seed = 5) => gen('pf' + key, 1024, (u, v) => {
  const n = fbm(u, v, 24, 5, seed), dirt = fbm(u, v, 3, 4, seed + 1);
  const cu = u * cols, cv = v * rows, wx = cu - Math.floor(cu), wy = cv - Math.floor(cv), wid = hash(Math.floor(cu), Math.floor(cv), seed);
  const inWin = wx > 0.28 && wx < 0.72 && wy > 0.2 && wy < 0.75, frame = inWin && (wx < 0.31 || wx > 0.69 || wy < 0.23 || wy > 0.72 || Math.abs(wx - 0.5) < 0.01);
  const shutter = !inWin && wy > 0.2 && wy < 0.75 && ((wx > 0.16 && wx < 0.28) || (wx > 0.72 && wx < 0.84));
  if (frame) return [60, 54, 48, 0.8, 0.6];
  if (inWin) { const g = 1 - wy; const c = wid > 0.7 ? [255, 214, 150] : mixc([34, 40, 48], [130, 150, 168], g * 0.7); return [...c, 0.2, 0.05]; }
  if (shutter) { const sl = (wy * 80) % 1 < 0.5; return [...scl([62, 92, 74], sl ? 0.9 : 1.05), sl ? 0.6 : 0.7, 0.6]; }
  const c = scl(C(base), (0.86 + 0.2 * n) * (1 - 0.3 * Math.max(0, dirt - 0.55)) * (1 - 0.2 * Math.max(0, v - 0.9) * 10 * 0.1));
  return [...c, 0.5 + 0.3 * n, 0.9];
}, { normalStrength: 1.6 });

export const grass = () => gen('grass', 1024, (u, v, x, y) => {
  const n = fbm(u, v, 8, 6, 31), b = hash(x, y, 4), dry = fbm(u, v, 3, 4, 32);
  let c = mixc([62, 98, 38], [108, 132, 52], n); c = mixc(c, [140, 130, 72], Math.max(0, dry - 0.55) * 2);
  c = scl(c, 0.75 + 0.5 * b * b); return [...c, b * 0.6 + n * 0.4, 0.95];
}, { normalStrength: 2.5 });

export const dirt = () => gen('dirt', 1024, (u, v, x, y) => {
  const n = fbm(u, v, 16, 6, 41), m = fbm(u, v, 4, 3, 42), p = hash(x >> 1, y >> 1, 2); let c = scl(mixc([128, 104, 76], [168, 146, 110], n), 0.9 + 0.2 * m);
  if (p > 0.96) c = mixc(c, [190, 180, 160], 0.6); if (p < 0.03) c = scl(c, 0.6);
  return [...c, n * 0.7 + (p > 0.96 ? 0.3 : 0), 0.95];
}, { normalStrength: 3 });

export const bark = () => gen('bark', 512, (u, v) => {
  const n = fbm(u * 1, v, 4, 5, 51), r = fbm(u, v * 0.25, 16, 3, 52); const ridge = Math.abs(Math.sin((u * 14 + n * 2) * Math.PI));
  const c = scl([92, 74, 58], 0.6 + 0.5 * ridge * (0.7 + 0.3 * r)); return [...c, ridge * 0.8 + r * 0.2, 0.92];
}, { normalStrength: 5 });

export const planks = (key = 'oak', base = '#a2724a', seed = 61) => gen('planks' + key, 1024, (u, v) => {
  const NP = 8, pu = u * NP, pi = Math.floor(pu), fx = pu - pi, len = 2, pv = v * len + hash(pi, 0, seed) * 3, pj = Math.floor(pv), fy = pv - pj;
  const id = hash(pi, pj, seed); const gap = fx < 0.02 || fy < 0.006;
  const grain = fbm(fx * 0.25 + id, v * 0.1 + 0.3 * fbm(u, v, 4, 3, seed), 4, 4, seed + 2), ring = Math.sin((fx * 6 + grain * 12) * Math.PI) * 0.5 + 0.5;
  let c = scl(mixc(C(base), scl(C(base), 0.66), id * 0.8), 0.82 + 0.22 * ring);
  if (gap) c = scl(c, 0.35); return [...c, gap ? 0 : 0.6 + 0.1 * ring, gap ? 1 : 0.42 + 0.15 * grain];
}, { normalStrength: 2.5 });

export const plaster = (key = 'wall', base = '#e8e0d0', seed = 71) => gen('plaster' + key, 512, (u, v) => {
  const n = fbm(u, v, 12, 6, seed); const c = scl(C(base), 0.93 + 0.1 * n); return [...c, n, 0.9];
}, { normalStrength: 1.2 });

export const fabric = (key = 'sofa', base = '#5a6a7a', seed = 81) => gen('fabric' + key, 512, (u, v, x, y) => {
  const w = ((x >> 1) + (y >> 1)) % 2, n = fbm(u, v, 8, 4, seed); const c = scl(C(base), 0.85 + 0.08 * w + 0.12 * n); return [...c, w * 0.5 + n * 0.5, 0.97];
}, { normalStrength: 1.5 });

export const rug = () => gen('rug', 1024, (u, v, x, y) => {
  const dx = Math.abs(u - 0.5), dy = Math.abs(v - 0.5), m = Math.max(dx, dy), n = fbm(u, v, 32, 3, 91), w = hash(x, y, 1);
  let c = [150, 58, 48]; if (m > 0.44) c = [40, 46, 70]; else if (m > 0.4) c = [214, 190, 140]; else if (m > 0.36) c = [40, 46, 70];
  const dia = Math.abs(dx - dy) < 0.02 || (dx + dy > 0.18 && dx + dy < 0.21); if (m < 0.34 && dia) c = [214, 190, 140];
  c = scl(c, 0.82 + 0.2 * n + 0.08 * w); return [...c, 0.5 + 0.5 * w, 1];
}, { normalStrength: 1.5 });

/** alpha leaf-cluster texture for tree foliage cards */
export const leafCard = (key = 'leaf', tint = [70, 104, 40], seed = 3) => {
  if (cache.has('leafcard' + key)) return cache.get('leafcard' + key);
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const R = rnd(seed);
  for (let i = 0; i < 140; i++) {
    const a = R() * Math.PI * 2, r = Math.sqrt(R()) * N * 0.42, x = N / 2 + Math.cos(a) * r, y = N / 2 + Math.sin(a) * r, s = 14 + R() * 20, k = 0.6 + R() * 0.6;
    g.save(); g.translate(x, y); g.rotate(R() * Math.PI * 2);
    g.fillStyle = `rgb(${tint[0] * k | 0},${tint[1] * k | 0},${tint[2] * k | 0})`;
    g.beginPath(); g.ellipse(0, 0, s * 0.45, s, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `rgba(30,40,10,0.35)`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache.set('leafcard' + key, t); return t;
};

/** ground-floor shopfront: sign band, mullioned display glass with goods, a door. One tile = 4.5 m x 3 m. */
export const shop = (key, band = '#7a2a2a', seed = 1) => gen('shop' + key, 1024, (u, v, x, y) => {
  const n = fbm(u, v, 16, 4, seed + 40);
  if (v < 0.2) { const edge = v < 0.02 || v > 0.18; return [...scl(edge ? [200, 192, 176] : C(band), 0.85 + 0.2 * n), edge ? 0.9 : 0.7, 0.6]; }
  if (v > 0.94) return [...scl([150, 146, 140], 0.8 + 0.3 * n), 0.9, 0.9];
  const door = u > 0.72 && u < 0.92, mull = Math.abs(u - 0.02) < 0.012 || Math.abs(u - 0.36) < 0.01 || Math.abs(u - 0.7) < 0.012 || Math.abs(u - 0.94) < 0.012 || Math.abs(v - 0.24) < 0.01 || (!door && Math.abs(v - 0.8) < 0.012) || (door && (Math.abs(u - 0.82) < 0.006));
  if (mull) return [52, 50, 48, 1, 0.4];
  if (!door && v > 0.8) return [...scl([96, 92, 88], 0.8 + 0.3 * n), 0.8, 0.8];
  // glass: reflection gradient, warm interior, shelves with goods
  const refl = 1 - (v - 0.24) / 0.7, inside = mixc([70, 56, 40], [150, 120, 84], fbm(u, v, 6, 3, seed + 41));
  let c = mixc(inside, [150, 170, 190], 0.35 * refl + 0.1);
  if (!door) { const sh = ((v - 0.24) * 8) % 1; if (sh < 0.08) c = scl(c, 0.6); else if (sh < 0.5) { const g = hash(Math.floor(u * 60), Math.floor((v - 0.24) * 8), seed); if (g > 0.35) c = mixc(c, [[200, 70, 50], [230, 200, 80], [60, 120, 170], [230, 230, 220]][Math.floor(g * 40) % 4], 0.55); } }
  return [...c, 0.3, 0.06];
}, { normalStrength: 2 });
