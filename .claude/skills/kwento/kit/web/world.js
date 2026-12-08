// "Maling Send" sets: bedroom (x 0), sala (x 40), D-Motors shop (x 80), café (x 120), Lia's office (x 160), wedding venue (x 220), new shop street (x 300).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';
import { drawSign, drawScreen } from './castx.js';

export const BED = 0, SALA = 40, SHOP = 80, CAFE = 120, OFF = 160, VEN = 220, EXT = 300;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const live = (w, h) => { const [c, g] = cv(w, h); const tex = P.ctex(c, false); return { tex, g, c, draw: (fn) => { g.clearRect(0, 0, w, h); fn(g, w, h); tex.needsUpdate = true; } }; };
const pic = (w, h, fn) => { const [c, g] = cv(w, h); fn(g, w, h); return P.ctex(c, false); };
const card = (tex, w, h, o) => { const m = plane(w, h, unlit('#ffffff', tex, { transparent: true }), o); m.userData.noND = true; return m; };
const R = (s) => { let x = s >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
const pl = (col, int, dist, x, y, z) => { const l = new THREE.PointLight(col, int, dist, 1.3); l.position.set(x, y, z); scene.add(l); return l; };

/** room shell: floor, back wall at z=-3, side walls at x=+-w/2 */
const room = (G, { w = 10, floor, wall, side, h = 4.2, back = -3, front = 9 }) => {
  tbox(w + 0.4, 0.1, front - back + 0.2, toon('#ffffff', floor), { y: -0.05, z: (front + back) / 2, parent: G, tm: 1.4 });
  tbox(w + 0.4, h, 0.2, toon('#ffffff', wall), { y: h / 2, z: back - 0.1, parent: G });
  for (const s of [-1, 1]) tbox(0.2, h, front - back, toon('#ffffff', side || wall), { x: s * (w / 2 + 0.1), y: h / 2, z: (front + back) / 2, parent: G });
};
const frame = (G, tex, w, h, x, y, z, col = '#5a3a22', ry = 0) => { const bx = tbox(w + 0.12, h + 0.12, 0.06, toon(col), { x, y, z, ry, parent: G }); const m = plane(w, h, unlit('#ffffff', tex), { x: x + Math.sin(ry) * 0.035, y, z: z + Math.cos(ry) * 0.035, ry, parent: G }); m.userData.noND = true; m.userData.box = bx; return m; };
const plant = (G, x, z, s = 1) => { cyl(0.22 * s, 0.17 * s, 0.4 * s, toon('#b8643a'), { x, y: 0.2 * s, z, parent: G }); for (let i = 0; i < 6; i++) sph(0.24 * s, toon(i % 2 ? '#4a8a3a' : '#5ea04a'), { x: x + 0.18 * s * Math.cos(i), y: 0.6 * s + 0.12 * s * (i % 3), z: z + 0.18 * s * Math.sin(i), parent: G }); };
const chair = (G, x, z, ry = 0, col = '#8a5a34') => { const c = group({ x, z, ry, parent: G }); tbox(0.46, 0.06, 0.46, toon(col), { y: 0.46, parent: c }); tbox(0.46, 0.5, 0.06, toon(col), { y: 0.72, z: -0.2, parent: c }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.05, 0.46, 0.05, toon(col), { x: a * 0.2, y: 0.23, z: b * 0.2, parent: c }); return c; };
const table = (G, x, z, w = 1.0, d = 0.7, hgt = 0.75, col = '#a8743f', round = false) => { if (round) { cyl(w / 2, w / 2, 0.05, toon(col), { x, y: hgt, z, parent: G }); cyl(0.05, 0.05, hgt, toon('#3a2a20'), { x, y: hgt / 2, z, parent: G }); cyl(0.25, 0.25, 0.04, toon('#3a2a20'), { x, y: 0.02, z, parent: G }); return; }
  tbox(w, 0.06, d, toon(col), { x, y: hgt, z, parent: G }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.06, hgt, 0.06, toon('#5a3a22'), { x: x + a * (w / 2 - 0.06), y: hgt / 2, z: z + b * (d / 2 - 0.06), parent: G }); };
const lamp = (G, x, y, z, col = '#ffe6b0') => { cyl(0.02, 0.02, 0.8, toon('#2a2a30'), { x, y: y + 0.4, z, parent: G }); const s = cone(0.26, 0.24, toon(col, null, { emissive: new THREE.Color(col), emissiveIntensity: 0.6 }), { x, y, z, parent: G }); s.rotation.x = Math.PI; return s; };

export const build = () => {
  const H = {};
  // ================= bedroom (x 0), night =================
  const B = group({ x: BED });
  room(B, { floor: P.planks('#7a5a3e', 11, 7), wall: P.plaster('#46507e', 12), side: P.plaster('#3e4672', 13) });
  const bed = group({ x: 0.2, z: -1.6, parent: B });
  tbox(2.2, 0.4, 2.4, toon('#6a4a32'), { y: 0.2, z: 0.6, parent: bed }); tbox(2.1, 0.22, 2.3, toon('#f2efe6'), { y: 0.5, z: 0.6, parent: bed });
  tbox(2.1, 0.12, 1.5, toon('#5a7ac8'), { y: 0.64, z: 1.05, parent: bed }); tbox(2.3, 1.3, 0.12, toon('#5a3a26'), { y: 0.65, z: -0.62, parent: bed });
  for (const s of [-0.5, 0.5]) tbox(0.7, 0.18, 0.4, toon('#ffffff'), { x: s, y: 0.7, z: -0.25, parent: bed });
  tbox(0.6, 0.6, 0.5, toon('#5a3a26'), { x: -1.5, y: 0.3, z: -2.4, parent: B }); H.bedLamp = cone(0.2, 0.3, toon('#ffe0a0', null, { emissive: new THREE.Color('#ffd080'), emissiveIntensity: 0.8 }), { x: -1.5, y: 0.85, z: -2.4, parent: B });
  const nightWin = pic(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0e1430'); gr.addColorStop(1, '#2a3260'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(360, 130, 54, 0, 7); g.fill(); g.fillStyle = '#0e1430'; g.beginPath(); g.arc(384, 116, 50, 0, 7); g.fill();
    const r = R(3); for (let i = 0; i < 8; i++) { const bw = 50 + r() * 40, bh = 120 + r() * 200, x = i * 66 - 10; g.fillStyle = '#141a34'; g.fillRect(x, h - bh, bw, bh); for (let k = 0; k < 14; k++) if (r() > 0.55) { g.fillStyle = '#ffd880'; g.fillRect(x + 8 + (k % 3) * 14, h - bh + 14 + Math.floor(k / 3) * 26, 7, 10); } }
    g.strokeStyle = '#5a3a26'; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
  frame(B, nightWin, 1.5, 1.5, 2.6, 2.2, -2.98, '#5a3a26');
  for (const s of [-1, 1]) tbox(0.3, 2.0, 0.08, toon('#8a3a4a'), { x: 2.6 + s * 0.95, y: 2.1, z: -2.9, parent: B });
  const TX = []; H.texts = TX;
  TX.push(frame(B, pic(400, 300, (g, w, h) => { g.fillStyle = '#f6e6ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#e83a5a'; g.font = '900 120px Georgia'; g.textAlign = 'center'; g.fillText('D ♥ B', w / 2, h / 2 + 40); }), 0.8, 0.6, -2.4, 2.3, -2.98));
  H.bedLight = pl('#ffc880', 0, 9, BED - 1.4, 1.5, -1.6); H.phoneGlow = pl('#9fd4ff', 0, 4, BED, 1.4, 0.6);

  // ================= sala (x 40) =================
  const S = group({ x: SALA });
  room(S, { floor: P.planks('#b08050', 21, 6), wall: P.plaster('#ecdcb8', 22), side: P.plaster('#e2d0a8', 23) });
  tbox(10, 1.0, 0.06, toon('#c9a86a'), { y: 0.5, z: -2.96, parent: S });
  const sofa = group({ z: -2.2, parent: S }); tbox(2.8, 0.45, 0.9, toon('#7a8fc0'), { y: 0.35, parent: sofa }); tbox(2.8, 0.7, 0.22, toon('#6a7fb0'), { y: 0.8, z: -0.36, parent: sofa }); for (const s of [-1, 1]) tbox(0.24, 0.62, 0.9, toon('#6a7fb0'), { x: s * 1.4, y: 0.45, parent: sofa });
  for (const s of [-0.7, 0.7]) tbox(0.5, 0.42, 0.14, toon(s < 0 ? '#f29bb8' : '#f2c440'), { x: s, y: 0.75, z: -0.2, ry: s * 0.2, parent: sofa });
  table(S, 0, -0.6, 1.3, 0.6, 0.4, '#8a5a34'); tbox(0.3, 0.02, 0.22, toon('#f6f2ea'), { x: 0.3, y: 0.44, z: -0.6, parent: S });
  frame(S, pic(600, 400, (g, w, h) => { g.fillStyle = '#ffe6ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6fd0'; g.beginPath(); g.ellipse(230, 300, 70, 110, 0, 0, 7); g.fill(); g.fillStyle = '#f29bb8'; g.beginPath(); g.ellipse(370, 300, 70, 110, 0, 0, 7); g.fill(); for (const x of [230, 370]) { g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(x, 160, 60, 0, 7); g.fill(); } g.fillStyle = '#e83a5a'; g.font = '900 80px Georgia'; g.textAlign = 'center'; g.fillText('♥', 300, 120); }), 1.2, 0.8, 0, 2.5, -2.98);
  lamp(S, -2.2, 1.7, -2.4); cyl(0.2, 0.25, 0.08, toon('#2a2a30'), { x: -2.2, y: 0.04, z: -2.4, parent: S }); cyl(0.02, 0.02, 1.4, toon('#2a2a30'), { x: -2.2, y: 0.75, z: -2.4, parent: S });
  plant(S, 2.3, -2.4, 1.3); H.salaLight = pl('#ffd8a0', 0, 10, SALA - 2.0, 2.2, -1.5);
  cyl(1.4, 1.4, 0.02, toon('#c0506a'), { y: 0.01, z: -0.6, parent: S, seg: 40 });

  // ================= D-Motors shop (x 80) =================
  const D = group({ x: SHOP });
  room(D, { w: 12, floor: P.tiles('#a8a8a4', '#7a7a78', 31, 4), wall: P.corrugated('#9aa6b0', 32), side: P.brick('#9a5a44', 33) });
  H.shopSign = card(pic(1000, 300, (g) => drawSign(g, 'D-MOTORS')), 3.4, 1.02, { y: 3.3, z: -2.88, parent: D }); TX.push(H.shopSign);
  const peg = pic(1024, 512, (g, w, h) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a6a48'; for (let x = 20; x < w; x += 40) for (let y = 20; y < h; y += 40) g.fillRect(x, y, 6, 6);
    g.fillStyle = '#5a6268'; g.strokeStyle = '#1a1a20'; g.lineWidth = 6; const tool = (x, y, k) => { g.save(); g.translate(x, y); g.rotate(k * 0.3); g.beginPath(); g.roundRect(-12, -110, 24, 220, 10); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -120, 30, 0, 7); g.fill(); g.stroke(); g.restore(); };
    for (let i = 0; i < 9; i++) tool(80 + i * 105, 250, (i % 3) - 1); g.fillStyle = '#e2303a'; g.fillRect(80, 420, 300, 40); });
  frame(D, peg, 3.2, 1.6, -3.4, 2.0, -2.95, '#3a3a40');
  tbox(3.0, 0.9, 0.8, toon('#5a4a3a'), { x: -3.4, y: 0.45, z: -2.4, parent: D }); tbox(3.1, 0.08, 0.9, toon('#8a6a48'), { x: -3.4, y: 0.92, z: -2.4, parent: D });
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.14, 12, 24), toon('#24242a')); t.rotation.x = Math.PI / 2; t.position.set(4.2, 0.14 + i * 0.27, -2.2); t.castShadow = true; D.add(t); }
  // car
  const car = group({ x: 2.6, z: -0.8, ry: -0.35, parent: D });
  tbox(3.4, 0.7, 1.6, toon('#c0303a'), { y: 0.65, parent: car }); tbox(1.9, 0.6, 1.5, toon('#c0303a'), { x: -0.2, y: 1.28, parent: car });
  tbox(1.7, 0.45, 1.52, toon('#9fd4ff'), { x: -0.2, y: 1.3, parent: car });
  for (const [a, b] of [[-1.1, 0.8], [1.1, 0.8], [-1.1, -0.8], [1.1, -0.8]]) { const w = cyl(0.36, 0.36, 0.26, toon('#1a1a20'), { x: a, y: 0.36, z: b, parent: car }); w.rotation.x = Math.PI / 2; }
  H.hood = tbox(1.1, 0.06, 1.5, toon('#c0303a'), { x: 1.15, y: 1.02, parent: car }); H.hood.rotation.z = 0.5; H.hood.position.y = 1.3;
  H.shopDay = pl('#fff0d0', 0, 14, SHOP, 3.6, 1); H.shopNight = pl('#ffd28a', 0, 7, SHOP - 0.6, 2.4, 0.2);
  H.shopBulb = sph(0.12, toon('#fff2c0', null, { emissive: new THREE.Color('#ffe080'), emissiveIntensity: 1 }), { x: -0.6, y: 3.2, z: 0.2, parent: D }); cyl(0.01, 0.01, 1.0, toon('#202020'), { x: -0.6, y: 3.8, z: 0.2, parent: D });
  // rainy window on the right wall
  const rainWin = pic(512, 512, (g, w, h) => { g.fillStyle = '#1a2440'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(180,200,255,0.5)'; g.lineWidth = 3; const r = R(9); for (let i = 0; i < 80; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 40); g.stroke(); } g.strokeStyle = '#3a3a40'; g.lineWidth = 18; g.strokeRect(0, 0, w, h); });
  H.rainWin = frame(D, rainWin, 1.6, 1.4, 6.0 - 0.02, 2.3, 0.5, '#3a3a40', -Math.PI / 2);
  H.stool = group({ x: -0.6, z: -0.6, parent: D }); cyl(0.3, 0.3, 0.06, toon('#3a3a40'), { y: 0.62, parent: H.stool }); cyl(0.04, 0.04, 0.6, toon('#5a5a60'), { y: 0.3, parent: H.stool });

  // ================= café (x 120) =================
  const C = group({ x: CAFE });
  room(C, { floor: P.tiles('#e8dcc8', '#a8987e', 41, 6), wall: P.brick('#b8704a', 42), side: P.plaster('#f0e2c8', 43) });
  const street = pic(1024, 512, (g, w, h) => { g.fillStyle = '#bfe0f4'; g.fillRect(0, 0, w, h); g.fillStyle = '#9ab0c0'; for (let i = 0; i < 6; i++) g.fillRect(i * 180, 120 - (i % 3) * 40, 150, 400); g.fillStyle = '#7a8a8a'; g.fillRect(0, 380, w, 132); g.fillStyle = '#ffffff'; for (let x = 0; x < w; x += 120) g.fillRect(x, 440, 60, 8);
    g.fillStyle = '#5ea04a'; for (const x of [100, 620]) { g.beginPath(); g.arc(x, 300, 70, 0, 7); g.fill(); } g.strokeStyle = '#3a2a20'; g.lineWidth = 20; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = '900 64px Georgia'; g.textAlign = 'center'; });
  frame(C, street, 4.4, 2.2, 0.6, 2.0, -2.97, '#3a2a20');
  const menu = pic(512, 640, (g, w, h) => { g.fillStyle = '#20282a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f0e0'; g.font = '900 60px Georgia'; g.textAlign = 'center'; g.fillText('MENU', w / 2, 80); g.font = '600 40px Georgia'; g.textAlign = 'left';
    ['Kapeng Barako  ₱90', 'Latte  ₱140', 'Ube Latte  ₱160', 'Milk Tea  ₱120', 'Ensaymada  ₱75', 'Turon  ₱45'].forEach((s, i) => g.fillText(s, 40, 170 + i * 76)); });
  TX.push(frame(C, menu, 1.0, 1.25, -3.8, 2.4, -2.97, '#3a2a20'));
  tbox(2.2, 1.05, 0.7, toon('#6a4a32'), { x: -3.6, y: 0.52, z: -1.6, parent: C }); tbox(2.3, 0.08, 0.8, toon('#d8c8a8'), { x: -3.6, y: 1.08, z: -1.6, parent: C });
  cyl(0.18, 0.2, 0.4, toon('#2a2a30'), { x: -3.9, y: 1.32, z: -1.7, parent: C }); for (let i = 0; i < 3; i++) cyl(0.06, 0.05, 0.12, toon('#f6f2ea'), { x: -3.2 + i * 0.16, y: 1.18, z: -1.5, parent: C });
  table(C, 0.9, -1.4, 0.9, 0.9, 0.74, '#d8c8a8', true); chair(C, 0.35, -1.4, Math.PI / 2, '#5a3a22'); chair(C, 1.45, -1.4, -Math.PI / 2, '#5a3a22');
  for (let i = 0; i < 2; i++) cyl(0.05, 0.045, 0.1, toon('#f6f2ea'), { x: 0.75 + i * 0.3, y: 0.82, z: -1.4, parent: C });
  table(C, -1.4, 1.2, 0.8, 0.8, 0.74, '#d8c8a8', true); chair(C, -1.4, 1.75, 0, '#5a3a22'); cyl(0.05, 0.045, 0.1, toon('#f6f2ea'), { x: -1.4, y: 0.82, z: 1.1, parent: C });
  for (const x of [-1.4, 0.9]) { cyl(0.01, 0.01, 1.2, toon('#202020'), { x, y: 3.6, z: x < 0 ? 1.2 : -1.4, parent: C }); cone(0.24, 0.22, toon('#2f5f4a', null, { emissive: new THREE.Color('#ffd080'), emissiveIntensity: 0.25 }), { x, y: 2.95, z: x < 0 ? 1.2 : -1.4, parent: C }); }
  plant(C, 3.8, -2.3, 1.4); H.cafeLight = pl('#ffe0b0', 0, 12, CAFE + 0.5, 3.0, 0);

  // ================= Lia's office (x 160) =================
  const O = group({ x: OFF });
  room(O, { floor: P.tiles('#cfd8de', '#9aa6ae', 51, 5), wall: P.plaster('#dfe8ea', 52), side: P.plaster('#d4dee2', 53) });
  tbox(2.4, 0.08, 1.1, toon('#8a5a34'), { y: 0.78, z: -1.2, parent: O }); tbox(2.3, 0.74, 0.08, toon('#6a4a2a'), { y: 0.38, z: -0.68, parent: O });
  const lap = group({ x: -0.4, y: 0.82, z: -1.25, parent: O }); tbox(0.7, 0.03, 0.46, toon('#3a3a44'), { parent: lap });
  H.lapScreen = tbox(0.7, 0.46, 0.03, toon('#3a3a44'), { y: 0.23, z: -0.23, parent: lap }); H.lapScreen.rotation.x = -0.25;
  for (let i = 0; i < 4; i++) tbox(0.42, 0.02, 0.58, toon('#fbf8f2'), { x: 0.55 + (i % 2) * 0.04, y: 0.83 + i * 0.02, z: -1.15, ry: i * 0.08, parent: O });
  for (let s = 0; s < 2; s++) { const x = s ? 2.6 : -2.6; tbox(1.6, 2.6, 0.4, toon('#6a4a2a'), { x, y: 1.3, z: -2.75, parent: O }); for (let r = 0; r < 4; r++) { tbox(1.5, 0.04, 0.38, toon('#8a6a48'), { x, y: 0.4 + r * 0.62, z: -2.72, parent: O }); for (let b = 0; b < 7; b++) tbox(0.16, 0.42, 0.28, toon(['#2f6fd0', '#c0303a', '#2b8a4a', '#e8c040'][(b + r + s) % 4]), { x: x - 0.6 + b * 0.19, y: 0.64 + r * 0.62, z: -2.72, parent: O }); } }
  TX.push(frame(O, pic(600, 440, (g, w, h) => { g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a040'; g.lineWidth = 16; g.strokeRect(20, 20, w - 40, h - 40); g.fillStyle = '#2a2030'; g.font = '900 54px Georgia'; g.textAlign = 'center'; g.fillText('PARALEGAL', w / 2, 170); g.font = 'italic 600 40px Georgia'; g.fillText('Lia M. Santos', w / 2, 260); g.fillStyle = '#c0303a'; g.beginPath(); g.arc(w / 2, 350, 36, 0, 7); g.fill(); }), 1.0, 0.74, 0, 2.4, -2.97, '#c9a040'));
  plant(O, 1.4, -2.4, 1.1); chair(O, 0, -2.0, 0, '#2a2a34'); H.offLight = pl('#f4f8ff', 0, 12, OFF, 3.4, 0.5);

  // ================= wedding venue (x 220) =================
  const V = group({ x: VEN });
  tbox(14, 0.1, 26, toon('#ffffff', P.tiles('#efe6da', '#cbbca8', 61, 4)), { y: -0.05, z: 4, parent: V, tm: 2 });
  tbox(14, 7, 0.2, toon('#ffffff', P.curtain('#f2e6e0', 62)), { y: 3.5, z: -8.1, parent: V });
  for (const s of [-1, 1]) tbox(0.2, 7, 26, toon('#ffffff', P.plaster('#f4ece4', 63)), { x: s * 7.1, y: 3.5, z: 4, parent: V });
  tbox(14, 7, 0.2, toon('#ffffff', P.plaster('#efe4da', 64)), { y: 3.5, z: 17, parent: V });
  tbox(1.3, 0.02, 21, toon('#f6f2ea'), { y: 0.01, z: 5, parent: V }); for (const s of [-1, 1]) tbox(0.05, 0.022, 21, toon('#d9b45a'), { x: s * 0.66, y: 0.012, z: 5, parent: V });
  tbox(6, 0.3, 3, toon('#f6efe6'), { y: 0.15, z: -6.4, parent: V }); tbox(6, 0.15, 3.4, toon('#efe4d6'), { y: 0.07, z: -6.2, parent: V });
  tbox(1.8, 1.0, 0.7, toon('#fbf8f2'), { y: 0.8, z: -7.2, parent: V }); tbox(1.9, 0.06, 0.8, toon('#d9b45a'), { y: 1.32, z: -7.2, parent: V });
  for (const x of [-2.6, -2.2, 2.2, 2.6]) { cyl(0.06, 0.06, 1.2 + (x * 7 % 3) * 0.2, toon('#d9b45a'), { x, y: 0.9, z: -7.4, parent: V }); sph(0.07, toon('#ffe080', null, { emissive: new THREE.Color('#ffc040'), emissiveIntensity: 1 }), { x, y: 1.6 + (x * 7 % 3) * 0.1, z: -7.4, parent: V }); }
  // flower arch
  const arch = group({ z: -5.6, parent: V }); const at = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.08, 10, 40, Math.PI), toon('#f6f2ea')); at.position.y = 1.4; arch.add(at);
  for (const s of [-1, 1]) cyl(0.08, 0.08, 1.4, toon('#f6f2ea'), { x: s * 1.9, y: 0.7, parent: arch });
  for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI, r = 1.9; sph(0.17 + (i % 3) * 0.03, toon(['#f29bb8', '#ffffff', '#f6c0d0'][i % 3]), { x: r * Math.cos(a), y: 1.4 + r * Math.sin(a), z: 0, parent: arch }); if (i % 2) sph(0.12, toon('#6aa86a'), { x: r * Math.cos(a) * 1.07, y: 1.4 + r * Math.sin(a) * 1.07, z: 0.05, parent: arch }); }
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) sph(0.17, toon(['#f29bb8', '#ffffff', '#6aa86a'][k % 3]), { x: s * 1.9 + (k % 2) * 0.1 * s, y: 0.2 + k * 0.22, z: 0.05, parent: arch });
  // big screen
  tbox(5.4, 3.1, 0.12, toon('#1a1a20'), { y: 4.6, z: -7.95, parent: V });
  H.screen = live(1600, 900); const sm = plane(5.2, 2.925, unlit('#ffffff', H.screen.tex), { y: 4.6, z: -7.87, parent: V }); sm.userData.noND = true; H.screenMesh = sm;
  H.drawScreen = (mode, t, noText) => H.screen.draw((g) => drawScreen(g, mode, t, noText));
  // chairs (rows both sides)
  H.seats = [];
  for (let r = 0; r < 6; r++) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = s * (1.25 + k * 0.62), z = -2.6 + r * 1.35; chair(V, x, z, Math.PI, '#f6f2ea'); H.seats.push([VEN + x, z]); }
  // chandeliers + doors
  for (const z of [-3, 3, 9]) { cyl(0.01, 0.01, 1.4, toon('#c9a040'), { y: 6.3, z, parent: V }); const ch = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.05, 8, 24), toon('#d9b45a')); ch.rotation.x = Math.PI / 2; ch.position.set(0, 5.5, z); V.add(ch); for (let i = 0; i < 8; i++) sph(0.07, toon('#fff2c0', null, { emissive: new THREE.Color('#ffe080'), emissiveIntensity: 1 }), { x: 0.6 * Math.cos(i * 0.785), y: 5.62, z: z + 0.6 * Math.sin(i * 0.785), parent: V }); }
  H.doors = []; for (const s of [-1, 1]) { const d = group({ x: s * 1.3, z: 16.88, parent: V }); tbox(1.3, 3.2, 0.1, toon('#f6efe6'), { x: -s * 0.65, y: 1.6, parent: d }); tbox(1.0, 2.4, 0.04, toon('#e8dcc8'), { x: -s * 0.65, y: 1.6, z: -0.06, parent: d }); sph(0.06, toon('#d9b45a'), { x: -s * 1.2, y: 1.5, z: -0.1, parent: d }); H.doors.push(d); }
  tbox(2.9, 3.4, 0.05, toon('#3a2a20'), { y: 1.7, z: 16.93, parent: V }); tbox(3.1, 0.2, 0.2, toon('#d9b45a'), { y: 3.4, z: 16.85, parent: V });
  for (const x of [-6.9, 6.9]) for (const z of [-4, 2, 8, 14]) { for (let k = 0; k < 4; k++) sph(0.16, toon(['#f29bb8', '#ffffff', '#6aa86a', '#f6c0d0'][k]), { x: x * 0.98, y: 2.6 + (k % 2) * 0.2, z: z + k * 0.2 - 0.3, parent: V }); }
  H.banner = group({ y: 7.5, z: -5.0, parent: V }); tbox(5.0, 0.06, 0.06, toon('#c9a040'), { y: 0.65, parent: H.banner });
  TX.push(card(pic(1000, 300, (g) => drawSign(g, 'D-MOTORS 2', 'GRAND OPENING · LUNES!', '#1f4fae')), 4.6, 1.38, { parent: H.banner, z: 0.05 }));
  H.venLight = pl('#ffe6c8', 0, 30, VEN, 5.5, 2); H.venLight2 = pl('#ffd8b0', 0, 24, VEN, 4, -5); H.spot = pl('#ffffff', 0, 9, VEN, 3.2, -4.6);

  // ================= new shop street (x 300), sunset =================
  const E = group({ x: EXT });
  tbox(60, 0.1, 40, toon('#ffffff', P.cobble('#9a948a', 71)), { y: -0.05, z: 0, parent: E, tm: 2 });
  tbox(60, 0.04, 4, toon('#4a4a52'), { y: 0.01, z: 8, parent: E }); for (let x = -28; x < 30; x += 3) tbox(1.4, 0.05, 0.14, toon('#f2efe6'), { x, y: 0.02, z: 8, parent: E });
  for (const [x, sign] of [[-5.2, 'D-MOTORS'], [5.2, 'D-MOTORS 2']]) { const b = group({ x, parent: E });
    tbox(9.6, 5.2, 4, toon('#ffffff', P.plaster(x < 0 ? '#e8e0d0' : '#f4ead6', 72)), { y: 2.6, z: -4, parent: b });
    tbox(5.2, 3.2, 0.1, toon('#ffffff', P.corrugated('#b8c2c8', 73)), { y: 1.6, z: -1.98, parent: b });
    tbox(5.2, 0.9, 0.12, toon('#2a2a30'), { y: 3.2, z: -1.95, parent: b });
    TX.push(card(pic(1000, 300, (g) => drawSign(g, sign)), 3.6, 1.08, { y: 4.3, z: -1.9, parent: b })); }
  H.ribbon = group({ x: 5.2, y: 1.2, z: -1.6, parent: E }); tbox(5.4, 0.12, 0.02, toon('#e2303a'), { parent: H.ribbon }); for (const s of [-1, 1]) sph(0.24, toon('#e2303a'), { x: s * 0.25, parent: H.ribbon });
  for (const x of [-11, 11]) { cyl(0.2, 0.26, 2, toon('#6a4a2e'), { x, y: 1, z: -1, parent: E }); sph(1.4, toon('#5ea04a'), { x, y: 2.8, z: -1, parent: E }); }
  for (const x of [-9, 0, 9]) { cyl(0.06, 0.06, 3.6, toon('#2a2a34'), { x, y: 1.8, z: 5.6, parent: E }); sph(0.2, toon('#fff2c0', null, { emissive: new THREE.Color('#ffe080'), emissiveIntensity: 1 }), { x, y: 3.7, z: 5.6, parent: E }); }
  for (let i = 0; i < 6; i++) { const bal = sph(0.3, toon(['#e2303a', '#2f6fd0', '#f2c440'][i % 3]), { x: 5.2 + (i - 2.5) * 0.9, y: 3.4 + (i % 2) * 0.3, z: -1.7, parent: E }); cyl(0.005, 0.005, 1.2, toon('#ffffff'), { x: 5.2 + (i - 2.5) * 0.9, y: 2.7, z: -1.7, parent: E }); }
  H.extSun = sph(30, unlit('#ffb070'), { x: -60, y: 26, z: -300, parent: E }); H.extSun.userData.noND = true;

  H.lights = [H.bedLight, H.phoneGlow, H.salaLight, H.shopDay, H.shopNight, H.cafeLight, H.offLight, H.venLight, H.venLight2, H.spot];
  return H;
};
