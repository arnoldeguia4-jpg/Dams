// "Dalawang Gulong" sets: car lot at night (x 0), warehouse (x 40), house (x 80), yard (x 120), street corner at night (x 160),
// province farm (x 200), D-TRADE garage (x 240). Every text mesh goes in H.texts (text-safe framing in main.js).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group, place } from './engine.js';
import * as P from './paint.js';
import { drawSign } from './castx.js';

export const LOT = 0, WARE = 40, HOUSE = 80, YARD = 120, KANTO = 160, FARM = 200, GAR = 240;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const pic = (w, h, fn) => { const [c, g] = cv(w, h); fn(g, w, h); return P.ctex(c, false); };
const card = (tex, w, h, o) => { const m = plane(w, h, unlit('#ffffff', tex, { transparent: true }), o); m.userData.noND = true; return m; };
const R = (s) => { let x = s >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
const pl = (col, int, dist, x, y, z) => { const l = new THREE.PointLight(col, int, dist, 1.3); l.position.set(x, y, z); scene.add(l); return l; };
const glow = (col, k = 0.9) => toon(col, null, { emissive: new THREE.Color(col), emissiveIntensity: k });
const torus = (r, t, mat, o) => place(new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 28), mat), o);

const room = (G, { w = 10, floor, wall, side, h = 4.2, back = -3, front = 9 }) => {
  tbox(w + 0.4, 0.1, front - back + 0.2, toon('#ffffff', floor), { y: -0.05, z: (front + back) / 2, parent: G, tm: 1.4 });
  tbox(w + 0.4, h, 0.2, toon('#ffffff', wall), { y: h / 2, z: back - 0.1, parent: G });
  for (const s of [-1, 1]) tbox(0.2, h, front - back, toon('#ffffff', side || wall), { x: s * (w / 2 + 0.1), y: h / 2, z: (front + back) / 2, parent: G });
};
const frame = (G, tex, w, h, x, y, z, col = '#5a3a22') => { const bx = tbox(w + 0.12, h + 0.12, 0.06, toon(col), { x, y, z, parent: G }); const m = plane(w, h, unlit('#ffffff', tex), { x, y, z: z + 0.035, parent: G }); m.userData.noND = true; m.userData.box = bx; return m; };
const plant = (G, x, z, s = 1) => { cyl(0.22 * s, 0.17 * s, 0.4 * s, toon('#b8643a'), { x, y: 0.2 * s, z, parent: G }); for (let i = 0; i < 6; i++) sph(0.24 * s, toon(i % 2 ? '#4a8a3a' : '#5ea04a'), { x: x + 0.18 * s * Math.cos(i), y: 0.6 * s + 0.12 * s * (i % 3), z: z + 0.18 * s * Math.sin(i), parent: G }); };
/** chair: seat top at y 0.46, backrest on the -z side (a sitter faces +z) */
export const chair = (G, x, z, ry = 0, col = '#8a5a34') => { const c = group({ x, z, ry, parent: G }); tbox(0.46, 0.06, 0.46, toon(col), { y: 0.43, parent: c }); tbox(0.46, 0.5, 0.06, toon(col), { y: 0.72, z: -0.2, parent: c });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.05, 0.43, 0.05, toon(col), { x: a * 0.2, y: 0.215, z: b * 0.2, parent: c }); return c; };
const table = (G, x, z, w = 1.0, d = 0.7, hgt = 0.75, col = '#a8743f') => { tbox(w, 0.06, d, toon(col), { x, y: hgt, z, parent: G }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.06, hgt, 0.06, toon('#5a3a22'), { x: x + a * (w / 2 - 0.06), y: hgt / 2, z: z + b * (d / 2 - 0.06), parent: G }); };
const tree = (G, x, z, s = 1) => { cyl(0.16 * s, 0.24 * s, 3.2 * s, toon('#7a5a3a'), { x, y: 1.6 * s, z, parent: G }); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const l = tbox(1.6 * s, 0.05, 0.36 * s, toon(i % 2 ? '#3f8a3a' : '#5aa84a'), { x: x + Math.cos(a) * 0.7 * s, y: 3.15 * s, z: z + Math.sin(a) * 0.7 * s, ry: -a, parent: G }); l.rotation.z = 0.35; } };
const bush = (G, x, z, s = 1) => { for (let i = 0; i < 4; i++) sph(0.4 * s, toon(i % 2 ? '#4a8a3a' : '#5ea04a'), { x: x + (i - 1.5) * 0.35 * s, y: 0.3 * s, z: z + (i % 2) * 0.2, parent: G }); };

/** tyre: torus + rim. Returns { g, mat } so the colour can go from muddy to glossy black. */
export const tyre = (G, x, y, z, o = {}) => { const g = group({ x, y, z, ry: o.ry || 0, parent: G }); const mat = toon(o.col || '#1d1d22');
  const t = torus(0.3, 0.12, mat, { parent: g }); if (o.flat) t.rotation.x = Math.PI / 2;
  const rim = cyl(0.19, 0.19, 0.14, toon(o.rim || '#b8bec6'), { parent: g, rx: o.flat ? 0 : Math.PI / 2 });
  return { g, mat, rimMat: rim.material }; };
/** motorcycle facing +x. Returns { g, mats } (body materials, for rust -> shine). */
export const motor = (G, x, z, col = '#c0303a', o = {}) => { const g = group({ x, z, ry: o.ry || 0, parent: G }), body = toon(col), metal = toon(o.metal || '#9aa3aa');
  for (const s of [-1, 1]) { const t = torus(0.3, 0.08, toon('#1d1d22'), { x: s * 0.62, y: 0.38, parent: g }); cyl(0.12, 0.12, 0.1, metal, { x: s * 0.62, y: 0.38, parent: g, rx: Math.PI / 2 }); }
  tbox(0.9, 0.22, 0.26, body, { x: 0.05, y: 0.72, parent: g }); tbox(0.55, 0.12, 0.28, toon('#1d1a1a'), { x: -0.28, y: 0.86, parent: g });
  tbox(0.36, 0.3, 0.22, metal, { x: 0.0, y: 0.5, parent: g }); tbox(0.08, 0.6, 0.08, metal, { x: 0.52, y: 0.72, rz: -0.35, parent: g });
  tbox(0.06, 0.06, 0.6, toon('#2a2a30'), { x: 0.62, y: 1.02, parent: g }); const hl = sph(0.09, glow('#fff6c8', 0.4), { x: 0.68, y: 0.86, parent: g });
  tbox(0.3, 0.1, 0.24, body, { x: 0.6, y: 0.62, parent: g }); tbox(0.5, 0.06, 0.06, metal, { x: -0.3, y: 0.4, z: 0.16, parent: g });
  return { g, body, metal, hl }; };
/** car facing +z (front at +z). */
export const car = (G, x, z, col = '#2f6fd0', o = {}) => { const g = group({ x, z, ry: o.ry || 0, parent: G }), body = toon(col), glass = toon('#9fc4e0'), dark = toon('#1d1d22');
  tbox(1.84, 0.56, 4.1, body, { y: 0.62, parent: g }); tbox(1.6, 0.46, 2.1, glass, { y: 1.13, z: -0.25, parent: g }); tbox(1.66, 0.08, 1.9, body, { y: 1.38, z: -0.3, parent: g });
  for (const s of [-1, 1]) tbox(0.08, 0.46, 0.1, body, { x: s * 0.78, y: 1.13, z: 0.75, parent: g });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { cyl(0.36, 0.36, 0.26, dark, { x: a * 0.86, y: 0.36, z: b * 1.32, rz: Math.PI / 2, parent: g }); cyl(0.2, 0.2, 0.28, toon('#c8ccd2'), { x: a * 0.87, y: 0.36, z: b * 1.32, rz: Math.PI / 2, parent: g }); }
  for (const s of [-1, 1]) { sph(0.12, glow('#fff6d0', 0.8), { x: s * 0.62, y: 0.72, z: 2.03, parent: g }); sph(0.1, glow('#e2303a', 0.6), { x: s * 0.66, y: 0.72, z: -2.03, parent: g }); }
  tbox(1.0, 0.12, 0.06, toon('#c8ccd2'), { y: 0.48, z: 2.06, parent: g });
  if (o.ribbon) { const rb = group({ parent: g }); tbox(0.14, 0.02, 4.14, toon('#e2303a'), { y: 1.43, z: -0.3, parent: rb }); tbox(1.9, 0.6, 0.14, toon('#e2303a'), { y: 0.66, z: 0.2, parent: rb });
    for (const s of [-1, 1]) sph(0.2, toon('#e2303a'), { x: s * 0.2, y: 1.55, z: -0.3, parent: rb }); g.userData.ribbon = rb; }
  return { g, body }; };
const stringLights = (G, pts, y, n = 18) => { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]]; for (let i = 0; i < n; i++) { const t = i / n, sag = 0.35 * Math.sin(Math.PI * t);
  sph(0.07, glow(['#ffe680', '#ff9a6a', '#8ad0ff', '#ffffff'][i % 4], 1.0), { x: a[0] + (b[0] - a[0]) * t, y: y - sag, z: a[1] + (b[1] - a[1]) * t, parent: G, cast: false }); } } };
const lampPost = (G, x, z, h = 4.2) => { cyl(0.07, 0.09, h, toon('#2a2a30'), { x, y: h / 2, z, parent: G }); tbox(0.7, 0.06, 0.12, toon('#2a2a30'), { x: x + 0.3, y: h, z, parent: G });
  return sph(0.16, glow('#ffe6a0', 1.2), { x: x + 0.6, y: h - 0.12, z, parent: G }); };

export const build = () => {
  const H = { texts: [], lights: [] }; const TX = H.texts;
  const L = (k, col, dist, x, y, z) => { H[k] = pl(col, 0, dist, x, y, z); H.lights.push(H[k]); };

  // ================= car lot, night (x 0) =================
  const LT_ = group({ x: LOT });
  tbox(36, 0.1, 50, toon('#ffffff', P.cobble('#4a4a52', 81)), { y: -0.05, z: 0, parent: LT_, tm: 3 });
  for (let x = -12; x <= 12; x += 3) if (Math.abs(x) > 1) tbox(0.08, 0.02, 4.6, toon('#e8e4d8'), { x, y: 0.01, z: -4.2, parent: LT_ }); // parking lines
  const lotCars = [['#c0303a', -9], ['#f4f4f0', -6], ['#2f6fd0', -3], ['#2a2a30', 3], ['#e8c040', 6], ['#5a8a5a', 9]];
  for (const [c, x] of lotCars) car(LT_, x, -4.4, c);
  for (const [c, x] of [['#7a8a9a', -10.5], ['#b85a2a', 10.5]]) car(LT_, x, 2.2, c, { ry: Math.PI / 2 * (x < 0 ? 1 : -1) });
  for (let i = 0; i < 6; i++) motor(LT_, -7.2 + i * 1.0, 6.8, ['#c0303a', '#2f6fd0', '#2a2a30', '#e87a30', '#f4f4f0', '#5a8a5a'][i], { ry: -Math.PI / 2 });
  // office booth + D-AUTO sign
  tbox(5.2, 3.0, 2.6, toon('#ffffff', P.plaster('#e8e0d0', 82)), { y: 1.5, z: -9.4, parent: LT_ }); tbox(5.4, 0.2, 2.8, toon('#2a2a30'), { y: 3.1, z: -9.4, parent: LT_ });
  tbox(2.2, 1.3, 0.06, glow('#ffe6b0', 0.55), { x: -1.0, y: 1.6, z: -8.08, parent: LT_ }); tbox(0.9, 2.1, 0.06, toon('#5a3a26'), { x: 1.5, y: 1.05, z: -8.08, parent: LT_ });
  TX.push(card(pic(1000, 300, (g) => drawSign(g, 'D-AUTO', 'BUY · SELL · TRADE')), 3.6, 1.08, { y: 4.0, z: -8.0, parent: LT_ }));
  stringLights(LT_, [[-12, -7.8], [-4, 0.5], [4, 0.5], [12, -7.8]], 4.4);
  for (const x of [-12.5, 12.5]) cyl(0.06, 0.06, 4.6, toon('#2a2a30'), { x, y: 2.3, z: -7.8, parent: LT_ });
  H.lotLamps = [lampPost(LT_, -6, 3.5), lampPost(LT_, 6, 3.5)];
  // meeting table in front of the booth (Daniel and Rico sit here)
  table(LT_, 0, -6.1, 0.9, 0.8, 0.74, '#f4f0e6'); chair(LT_, -0.78, -6.1, Math.PI / 2, '#2a2a30'); chair(LT_, 0.78, -6.1, -Math.PI / 2, '#2a2a30');
  cyl(0.05, 0.045, 0.12, toon('#f6f2ea'), { x: -0.2, y: 0.83, z: -6.0, parent: LT_ }); cyl(0.05, 0.045, 0.12, toon('#f6f2ea'), { x: 0.2, y: 0.83, z: -6.2, parent: LT_ });
  H.gift = car(LT_, 5.4, -1.4, '#f4f4f0', { ry: -0.5, ribbon: true });
  L('lotLight', '#ffd8a0', 22, LOT, 4.0, -3); L('lotLight2', '#a8c0ff', 30, LOT - 4, 6, 6); L('lotLamp1', '#ffe6a0', 12, LOT - 5.4, 4, 3.5); L('lotLamp2', '#ffe6a0', 12, LOT + 6.6, 4, 3.5);

  // ================= warehouse (x 40), day =================
  const W_ = group({ x: WARE });
  room(W_, { w: 12, floor: P.tiles('#b8b4ac', '#8a8680', 21, 6), wall: P.corrugated('#a8b0b6', 22), side: P.corrugated('#9aa4aa', 23), h: 5 });
  const box = (G, x, y, z, s = 0.6) => tbox(s, s * 0.8, s, toon(['#c9a070', '#b8905a', '#d8b080'][Math.floor(Math.abs(x * 7 + y * 3)) % 3], P.flat ? null : null), { x, y: y + s * 0.4, z, parent: G });
  for (const sx of [-4.2, 4.2]) { for (let r = 0; r < 3; r++) { tbox(2.6, 0.08, 1.0, toon('#3a5a8a'), { x: sx, y: 0.04 + r * 1.3, z: -2.4, parent: W_ }); for (let i = 0; i < 3; i++) box(W_, sx - 0.8 + i * 0.8, 0.08 + r * 1.3, -2.4, 0.62); }
    for (const dx of [-1.25, 1.25]) tbox(0.08, 3.9, 0.08, toon('#e87a30'), { x: sx + dx, y: 1.95, z: -2.4, parent: W_ }); }
  for (let i = 0; i < 4; i++) box(W_, -1.4 + (i % 2) * 0.7, Math.floor(i / 2) * 0.5, -1.6, 0.62);
  tbox(1.2, 0.14, 1.0, toon('#a87a4a'), { x: 1.6, y: 0.07, z: -0.6, parent: W_ }); box(W_, 1.4, 0.14, -0.6); box(W_, 1.9, 0.14, -0.7, 0.5);
  for (const x of [-3, 0, 3]) { cyl(0.01, 0.01, 1.0, toon('#202020'), { x, y: 4.5, z: 0, parent: W_ }); cone(0.4, 0.3, glow('#f4f8ff', 0.5), { x, y: 3.95, z: 0, parent: W_ }); }
  L('wareLight', '#f4f8ff', 16, WARE, 3.8, 1);

  // ================= house (x 80): kitchen-sala (right) + Daniel's corner (left) =================
  const HS = group({ x: HOUSE });
  room(HS, { w: 12, floor: P.planks('#9a7a5a', 31, 6), wall: P.plaster('#e8d8b8', 32), side: P.plaster('#dccaa6', 33) });
  // kitchen table with tuyo, rice, two chairs (sitters face +z / sideways)
  table(HS, 2.4, -1.0, 1.3, 0.8, 0.74, '#a8743f'); chair(HS, 1.45, -1.0, Math.PI / 2, '#7a4a2a'); chair(HS, 3.35, -1.0, -Math.PI / 2, '#7a4a2a');
  cyl(0.18, 0.14, 0.05, toon('#f4f4f0'), { x: 2.2, y: 0.79, z: -1.1, parent: HS }); tbox(0.18, 0.03, 0.06, toon('#c9a060'), { x: 2.2, y: 0.82, z: -1.1, parent: HS });
  cyl(0.14, 0.12, 0.1, toon('#f4f4f0'), { x: 2.65, y: 0.81, z: -1.1, parent: HS }); sph(0.11, toon('#fbfbf6'), { x: 2.65, y: 0.86, z: -1.1, parent: HS });
  tbox(1.8, 0.9, 0.6, toon('#c8b89a'), { x: 4.6, y: 0.45, z: -2.6, parent: HS }); tbox(1.9, 0.06, 0.7, toon('#e8e4dc'), { x: 4.6, y: 0.92, z: -2.6, parent: HS });
  cyl(0.2, 0.2, 0.3, toon('#5a5a62'), { x: 4.3, y: 1.1, z: -2.6, parent: HS });
  const winTex = (night) => pic(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#0e1430' : '#8ac4ee'); gr.addColorStop(1, night ? '#2a3260' : '#d8ecf8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = night ? '#141a34' : '#5ea04a'; for (let i = 0; i < 6; i++) g.fillRect(i * 90, h - 140 - (i % 3) * 40, 70, 200); g.strokeStyle = '#6a4a2a'; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); });
  H.winDay = frame(HS, winTex(false), 1.4, 1.2, 1.2, 2.3, -2.98, '#6a4a2a'); H.winNight = frame(HS, winTex(true), 1.4, 1.2, 1.2, 2.3, -2.97, '#6a4a2a');
  for (const s of [-1, 1]) tbox(0.28, 1.7, 0.06, toon('#c96a5a'), { x: 1.2 + s * 0.86, y: 2.25, z: -2.9, parent: HS });
  cyl(0.28, 0.28, 0.05, toon('#f4f0e6'), { x: 3.4, y: 3.2, z: -2.95, rx: Math.PI / 2, parent: HS }); // wall clock (no text)
  tbox(0.03, 0.16, 0.02, toon('#2a2030'), { x: 3.4, y: 3.25, z: -2.91, parent: HS });
  // Daniel's corner: bed + shelves that fill up with stock (H.stock: groups shown one by one)
  tbox(1.2, 0.4, 2.0, toon('#6a4a32'), { x: -4.6, y: 0.2, z: -1.6, parent: HS }); tbox(1.1, 0.16, 1.9, toon('#5a7ac8'), { x: -4.6, y: 0.48, z: -1.6, parent: HS });
  for (let r = 0; r < 3; r++) tbox(2.6, 0.06, 0.5, toon('#8a6a48'), { x: -2.4, y: 0.5 + r * 0.8, z: -2.7, parent: HS }); for (const dx of [-1.3, 1.3]) tbox(0.06, 2.3, 0.5, toon('#7a5a3a'), { x: -2.4 + dx, y: 1.15, z: -2.7, parent: HS });
  H.stock = [];
  const st = (fn) => { const g = group({ parent: HS }); fn(g); g.visible = false; H.stock.push(g); };
  st((g) => { tyre(g, -4.0, 0.42, 0.2, { flat: true }); tyre(g, -4.0, 0.18, 0.2, { flat: true }); });
  st((g) => { for (let i = 0; i < 3; i++) tbox(0.16, 0.3, 0.03, toon('#22222a'), { x: -3.3 + i * 0.25, y: 0.69, z: -2.6, parent: g }); });
  st((g) => { tbox(0.4, 0.6, 0.36, toon('#2a2a30'), { x: -1.6, y: 0.83, z: -2.62, parent: g }); for (const y of [0.68, 0.98]) cyl(0.1, 0.1, 0.03, toon('#5a5a66'), { x: -1.6, y, z: -2.42, rx: Math.PI / 2, parent: g }); });
  st((g) => { cyl(0.05, 0.08, 0.9, toon('#f4f4f0'), { x: -1.0, y: 0.45, z: -1.8, parent: g }); cyl(0.32, 0.32, 0.08, toon('#7ac0e8'), { x: -1.0, y: 1.05, z: -1.78, rx: Math.PI / 2, parent: g }); });
  st((g) => { tbox(0.5, 0.03, 0.36, toon('#3a3a44'), { x: -2.4, y: 1.33, z: -2.65, parent: g }); const sc = tbox(0.5, 0.32, 0.02, toon('#5a7ab0'), { x: -2.4, y: 1.5, z: -2.82, parent: g }); sc.rotation.x = -0.25; });
  st((g) => { for (let i = 0; i < 4; i++) tbox(0.5, 0.36, 0.5, toon('#c9a070'), { x: -3.6 + (i % 2) * 0.55, y: 0.18 + Math.floor(i / 2) * 0.37, z: -0.4, parent: g }); });
  st((g) => { for (let i = 0; i < 3; i++) tbox(0.2, 0.2, 0.2, toon(['#e2303a', '#2f6fd0', '#2b8a4a'][i]), { x: -3.1 + i * 0.3, y: 2.21, z: -2.6, parent: g }); tbox(0.6, 0.14, 0.3, toon('#e8e4dc'), { x: -1.8, y: 2.2, z: -2.6, parent: g }); });
  for (const x of [-2, 3]) { cyl(0.01, 0.01, 1.2, toon('#202020'), { x, y: 3.6, z: -0.6, parent: HS }); cone(0.3, 0.24, glow('#ffe0a0', 0.7), { x, y: 3.0, z: -0.6, parent: HS }); }
  L('houseLight', '#ffe0b0', 14, HOUSE + 0.5, 3.0, 0.5);

  // ================= yard (x 120), day =================
  const Y_ = group({ x: YARD });
  tbox(40, 0.1, 30, toon('#ffffff', P.tiles('#c8c4bc', '#a8a49c', 41, 3)), { y: -0.05, z: 4, parent: Y_, tm: 2 });
  tbox(14, 3.6, 0.3, toon('#ffffff', P.weatherboard('#d8c49a', 42)), { y: 1.8, z: -3.2, parent: Y_ }); tbox(14.6, 0.3, 1.2, toon('#7a3a2a'), { y: 3.75, z: -2.8, parent: Y_ });
  tbox(1.0, 2.1, 0.08, toon('#6a4a2a'), { x: -2.0, y: 1.05, z: -3.02, parent: Y_ }); frame(Y_, pic(256, 256, (g, w, h) => { g.fillStyle = '#9ac8e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4a2a'; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }), 1.2, 1.0, 1.2, 2.0, -3.02, '#6a4a2a');
  for (let i = 0; i < 9; i++) tbox(0.06, 1.8, 0.06, toon('#4a5a6a'), { x: 4.2 + i * 0.3, y: 0.9, z: 2.6, parent: Y_ }); tbox(2.6, 0.08, 0.08, toon('#4a5a6a'), { x: 5.4, y: 1.75, z: 2.6, parent: Y_ });
  for (const [x, z] of [[-5.5, -2.4], [5.5, -2.4]]) bush(Y_, x, z, 1.2); plant(Y_, -3.2, -2.5, 1.0); plant(Y_, 3.4, -2.6, 1.1);
  cyl(0.02, 0.02, 2.2, toon('#7a5a3a'), { x: -6, y: 1.1, z: 0, parent: Y_ }); cyl(0.02, 0.02, 2.2, toon('#7a5a3a'), { x: -6, y: 1.1, z: 3, parent: Y_ });
  for (let i = 0; i < 4; i++) tbox(0.5, 0.6, 0.02, toon(['#e2303a', '#f4f4f0', '#2f6fd0', '#e8c040'][i]), { x: -6, y: 1.8, z: 0.4 + i * 0.7, ry: Math.PI / 2, parent: Y_ });
  cyl(0.3, 0.24, 0.42, toon('#3a8ae8'), { x: 1.4, y: 0.21, z: 0.9, parent: Y_ }); cyl(0.27, 0.27, 0.02, toon('#f4f4f0'), { x: 1.4, y: 0.41, z: 0.9, parent: Y_ }); // bucket with foam
  for (let i = 0; i < 5; i++) sph(0.08, toon('#ffffff'), { x: 1.3 + (i % 3) * 0.1, y: 0.45, z: 0.85 + (i % 2) * 0.1, parent: Y_ });
  H.tyres = [tyre(Y_, -0.5, 0.42, 1.1, { col: '#6a5a44', rim: '#7a6a5a' }), tyre(Y_, 0.35, 0.42, 1.0, { col: '#6a5a44', rim: '#7a6a5a' })];
  H.mud = []; for (let i = 0; i < 10; i++) H.mud.push(sph(0.06, toon('#5a4a32'), { x: (i < 5 ? -0.5 : 0.35) + 0.03 * (i % 2), y: 0.25 + (i % 5) * 0.08, z: 1.16 + (i < 5 ? 0 : -0.1), parent: Y_ }));
  H.yardMotors = [motor(Y_, -1.6, 1.8, '#c0303a', { ry: 0.25, metal: '#8a6a4a' })]; // the first motor (rust -> shine)
  for (const [x, c] of [[3.0, '#2f6fd0'], [4.4, '#2a2a30'], [5.8, '#e87a30'], [-3.6, '#f4f4f0']]) { const m = motor(Y_, x, 0.6, c, { ry: -0.3 }); m.g.visible = false; H.yardMotors.push(m); }
  L('yardLight', '#fff6e0', 18, YARD, 4, 2);

  // ================= street corner, night (x 160) =================
  const K = group({ x: KANTO });
  tbox(36, 0.1, 40, toon('#ffffff', P.cobble('#5a5a62', 51)), { y: -0.05, z: 6, parent: K, tm: 2 });
  tbox(36, 0.04, 6, toon('#3a3a42'), { y: 0.01, z: 6, parent: K }); for (let x = -16; x < 17; x += 3) tbox(1.4, 0.05, 0.12, toon('#e8e4d8'), { x, y: 0.03, z: 6, parent: K });
  tbox(36, 0.18, 0.3, toon('#a8a49c'), { y: 0.09, z: 2.9, parent: K });
  // sari-sari store: counter window with a grille, awning, shelves of colour
  tbox(5.0, 3.2, 3.0, toon('#ffffff', P.weatherboard('#7aa86a', 52)), { x: -2.6, y: 1.6, z: -2.0, parent: K });
  tbox(2.6, 1.2, 0.06, glow('#ffe6b0', 0.6), { x: -2.6, y: 1.5, z: -0.48, parent: K }); for (let i = 0; i < 9; i++) tbox(0.03, 1.2, 0.03, toon('#3a3a42'), { x: -3.8 + i * 0.3, y: 1.5, z: -0.42, parent: K });
  for (let i = 0; i < 12; i++) tbox(0.16, 0.22, 0.1, toon(['#e2303a', '#e8c040', '#2f6fd0', '#2b8a4a'][i % 4]), { x: -3.6 + (i % 6) * 0.4, y: 1.25 + Math.floor(i / 6) * 0.45, z: -0.55, parent: K });
  const aw = tbox(5.4, 0.08, 1.5, toon('#e2303a'), { x: -2.6, y: 2.75, z: -0.2, parent: K }); aw.rotation.x = 0.25;
  tbox(1.4, 0.75, 0.6, toon('#6a4a2a'), { x: 0.6, y: 0.375, z: -0.8, parent: K }); // bench
  cyl(0.06, 0.05, 0.26, toon('#5a3a1a'), { x: 0.4, y: 0.88, z: -0.8, parent: K }); cyl(0.06, 0.05, 0.26, toon('#3a6a2a'), { x: 0.7, y: 0.88, z: -0.8, parent: K });
  H.kLamp = lampPost(K, 3.2, 2.4, 4.4);
  tbox(4.0, 3.0, 2.0, toon('#ffffff', P.plaster('#c8c0b0', 53)), { x: 5.8, y: 1.5, z: -2.4, parent: K });
  H.ricoCar = car(K, 3.4, 4.3, '#c0303a', { ry: -Math.PI / 2 }); H.scamCar = car(K, -1.2, 4.2, '#2a2a30', { ry: -Math.PI / 2 });
  L('kLight', '#ffe6a0', 14, KANTO + 3.8, 4.2, 2.4); L('kStore', '#ffd8a0', 9, KANTO - 2.6, 2.0, 0.6);

  // ================= province farm (x 200), day =================
  const F = group({ x: FARM });
  tbox(36, 0.1, 60, toon('#ffffff', P.grass('#6aa84a', 61)), { y: -0.05, z: 0, parent: F, tm: 3 });
  tbox(36, 0.06, 14, toon('#ffffff', P.wheat ? P.wheat('#9ac85a', 62) : null), { y: 0.0, z: -14, parent: F, tm: 3 });
  tbox(4.0, 2.4, 3.0, toon('#ffffff', P.weatherboard('#c8a870', 63)), { x: -3.6, y: 1.8, z: -3.6, parent: F });
  for (const [x, z] of [[-5.4, -2.2], [-1.8, -2.2], [-5.4, -5], [-1.8, -5]]) cyl(0.1, 0.1, 1.0, toon('#8a6a3a'), { x, y: 0.5, z, parent: F });
  const roof = cone(3.4, 1.8, toon('#b8944a'), { x: -3.6, y: 3.9, z: -3.6, parent: F, seg: 4 }); roof.rotation.y = Math.PI / 4;
  tree(F, 3.6, -5.2, 1.2); tree(F, 7.0, -8.0, 1.4); tree(F, -9.0, -7.0, 1.3); bush(F, 5, -2.6, 1.1); bush(F, -7, -1.6, 1.0);
  H.oldMotor = motor(F, 1.0, -1.6, '#8a4a2a', { ry: 0.3, metal: '#7a5a3a' });
  L('farmLight', '#fff6e0', 16, FARM, 4, 2);

  // ================= D-TRADE garage (x 240), day =================
  const G_ = group({ x: GAR });
  room(G_, { w: 12, floor: P.tiles('#a8a8a4', '#7a7a78', 71, 4), wall: P.corrugated('#9aa6b0', 72), side: P.brick('#9a5a44', 73), h: 4.6 });
  tbox(30, 0.1, 20, toon('#ffffff', P.cobble('#8a8a8e', 74)), { y: -0.06, z: 18, parent: G_, tm: 2 });
  H.tradeSign = card(pic(1000, 300, (g) => drawSign(g, 'D-TRADE', 'BUY & SELL')), 3.2, 0.96, { y: 3.6, z: -2.88, parent: G_ }); TX.push(H.tradeSign);
  const peg = pic(1024, 512, (g, w, h) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a6a48'; for (let x = 20; x < w; x += 40) for (let y = 20; y < h; y += 40) g.fillRect(x, y, 6, 6);
    g.fillStyle = '#5a6268'; g.strokeStyle = '#1a1a20'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.save(); g.translate(80 + i * 105, 250); g.rotate(((i % 3) - 1) * 0.3); g.beginPath(); g.roundRect(-12, -110, 24, 220, 10); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -120, 30, 0, 7); g.fill(); g.stroke(); g.restore(); } });
  frame(G_, peg, 2.6, 1.3, -3.9, 1.9, -2.96, '#6a4a2a');
  for (let i = 0; i < 4; i++) motor(G_, 3.2 + (i % 2) * 1.4, -2.0 + Math.floor(i / 2) * 1.6, ['#2f6fd0', '#c0303a', '#2a2a30', '#e87a30'][i], { ry: -Math.PI / 2 + 0.2 });
  H.firstCar = car(G_, -1.2, 0.2, '#6a8aa8', { ry: 0.35 });
  tbox(0.8, 0.9, 0.5, toon('#c0303a'), { x: -5.2, y: 0.45, z: -2.4, parent: G_ }); for (let i = 0; i < 3; i++) tbox(0.76, 0.03, 0.46, toon('#2a2a30'), { x: -5.2, y: 0.3 + i * 0.3, z: -2.13, parent: G_ });
  for (const x of [-4, 4]) { cyl(0.01, 0.01, 1.0, toon('#202020'), { x, y: 4.1, z: 0, parent: G_ }); cone(0.4, 0.3, glow('#f4f8ff', 0.5), { x, y: 3.55, z: 0, parent: G_ }); }
  L('garLight', '#f4f8ff', 16, GAR, 3.6, 1.5);

  /** per-frame world state from story.worldAt */
  H.update = (w) => {
    const dirty = new THREE.Color('#6a5a44'), clean = new THREE.Color('#141418'), rimD = new THREE.Color('#7a6a5a'), rimC = new THREE.Color('#e4e8ee');
    for (const t of H.tyres) { t.mat.color.copy(dirty).lerp(clean, w.shine); t.rimMat.color.copy(rimD).lerp(rimC, w.shine); }
    H.mud.forEach((m, i) => { m.visible = w.shine < 0.15 + 0.08 * i; });
    const m0 = H.yardMotors[0], rust = new THREE.Color('#8a4a2a'), red = new THREE.Color('#c0303a'), mr = new THREE.Color('#8a6a4a'), mc = new THREE.Color('#c8ced4');
    m0.body.color.copy(rust).lerp(red, w.fix); m0.metal.color.copy(mr).lerp(mc, w.fix); m0.g.visible = w.motors >= 1;
    H.yardMotors.forEach((m, i) => { if (i) m.g.visible = w.motors > i; });
    H.stock.forEach((g, i) => { g.visible = w.stock > i; });
    H.winDay.visible = !w.night; H.winNight.visible = !!w.night; H.winDay.userData.box.visible = true;
    H.scamCar.g.position.x = w.scamCarX; H.ricoCar.g.visible = !!w.ricoCar; H.scamCar.g.visible = !!w.scamCar; H.gift.g.visible = w.gift; if (H.gift.g.userData.ribbon) H.gift.g.userData.ribbon.visible = w.ribbon;
    const fc = new THREE.Color('#6a8aa8'), fs = new THREE.Color('#4a8ad8'); H.firstCar.body.color.copy(fc).lerp(fs, w.carShine);
  };
  return H;
};
