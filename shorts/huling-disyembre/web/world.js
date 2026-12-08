// "Huling Disyembre" sets: office (x 0), Dani's apartment at night (x 40), lobby (x 80), meeting room (x 120),
// Velasco boardroom (x 160), rooftop at night (x 200), EDSA billboard street (x 240). Every text mesh goes in H.texts.
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group, place } from './engine.js';
import * as P from './paint.js';
import { drawSign, drawLogo, drawSlide, drawBillboard } from './castx.js';

export const OFF = 0, HOME = 40, LOBBY = 80, MEET = 120, BOARD = 160, ROOF = 200, EDSA = 240;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const pic = (w, h, fn) => { const [c, g] = cv(w, h); fn(g, w, h); return P.ctex(c, false); };
const card = (tex, w, h, o) => { const m = plane(w, h, unlit('#ffffff', tex, { transparent: true }), o); m.userData.noND = true; return m; };
const pl = (col, int, dist, x, y, z) => { const l = new THREE.PointLight(col, int, dist, 1.3); l.position.set(x, y, z); scene.add(l); return l; };
const glow = (col, k = 0.9) => toon(col, null, { emissive: new THREE.Color(col), emissiveIntensity: k });

const room = (G, { w = 12, floor, wall, side, h = 4.2, back = -3, front = 9 }) => {
  tbox(w + 0.4, 0.1, front - back + 0.2, toon('#ffffff', floor), { y: -0.05, z: (front + back) / 2, parent: G, tm: 1.4 });
  tbox(w + 0.4, h, 0.2, toon('#ffffff', wall), { y: h / 2, z: back - 0.1, parent: G });
  for (const s of [-1, 1]) tbox(0.2, h, front - back, toon('#ffffff', side || wall), { x: s * (w / 2 + 0.1), y: h / 2, z: (front + back) / 2, parent: G });
};
const frame = (G, tex, w, h, x, y, z, col = '#5a3a22') => { const bx = tbox(w + 0.12, h + 0.12, 0.06, toon(col), { x, y, z, parent: G }); const m = plane(w, h, unlit('#ffffff', tex), { x, y, z: z + 0.035, parent: G }); m.userData.noND = true; m.userData.box = bx; return m; };
const plant = (G, x, z, s = 1) => { cyl(0.22 * s, 0.17 * s, 0.4 * s, toon('#f4f0e6'), { x, y: 0.2 * s, z, parent: G }); for (let i = 0; i < 6; i++) sph(0.24 * s, toon(i % 2 ? '#4a8a3a' : '#5ea04a'), { x: x + 0.18 * s * Math.cos(i), y: 0.6 * s + 0.12 * s * (i % 3), z: z + 0.18 * s * Math.sin(i), parent: G }); };
/** chair: seat top at y 0.46, backrest on the -z side (a sitter faces +z) */
export const chair = (G, x, z, ry = 0, col = '#2a2a30') => { const c = group({ x, z, ry, parent: G }); tbox(0.46, 0.06, 0.46, toon(col), { y: 0.43, parent: c }); tbox(0.46, 0.5, 0.06, toon(col), { y: 0.72, z: -0.2, parent: c });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.05, 0.43, 0.05, toon('#5a5a62'), { x: a * 0.2, y: 0.215, z: b * 0.2, parent: c }); return c; };
const table = (G, x, z, w = 1.0, d = 0.7, hgt = 0.75, col = '#a8743f', leg = '#5a3a22') => { tbox(w, 0.06, d, toon(col), { x, y: hgt, z, parent: G }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.06, hgt, 0.06, toon(leg), { x: x + a * (w / 2 - 0.06), y: hgt / 2, z: z + b * (d / 2 - 0.06), parent: G }); };
/** office desk with a monitor (screen faces +z), keyboard and a mug */
const desk = (G, x, z, scr = '#5a8ad8') => { table(G, x, z, 1.4, 0.7, 0.74, '#f4f0e6', '#8a8a92'); tbox(0.62, 0.4, 0.04, toon('#22222a'), { x, y: 1.06, z: z - 0.15, parent: G }); tbox(0.56, 0.34, 0.01, glow(scr, 0.5), { x, y: 1.06, z: z - 0.125, parent: G });
  tbox(0.06, 0.2, 0.06, toon('#22222a'), { x, y: 0.86, z: z - 0.17, parent: G }); tbox(0.44, 0.02, 0.14, toon('#3a3a44'), { x, y: 0.78, z: z + 0.12, parent: G }); cyl(0.04, 0.04, 0.1, toon('#e2303a'), { x: x + 0.45, y: 0.82, z: z + 0.1, parent: G }); };
const xmasTree = (G, x, z, s = 1) => { cyl(0.08 * s, 0.1 * s, 0.4 * s, toon('#6a4a2a'), { x, y: 0.2 * s, z, parent: G });
  for (let i = 0; i < 3; i++) cone((0.75 - i * 0.2) * s, 0.8 * s, toon('#2b7a3a'), { x, y: (0.65 + i * 0.45) * s, z, parent: G });
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = (0.6 - (i % 7) * 0.07) * s; sph(0.05 * s, glow(['#ffe680', '#ff6a6a', '#8ad0ff', '#ffffff'][i % 4], 1.0), { x: x + Math.cos(a) * r, y: (0.5 + (i % 7) * 0.2) * s, z: z + Math.sin(a) * r, parent: G }); }
  sph(0.1 * s, glow('#ffe066', 1.2), { x, y: 2.05 * s, z, parent: G }); };
/** parol: a glowing five-point star lantern facing +z */
const parol = (G, x, y, z, s = 1, col = '#ffd040') => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.2 * s : 0.5 * s; pts.push(new THREE.Vector2(Math.cos(a) * r, -Math.sin(a) * r)); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.08 * s, bevelEnabled: false }), glow(col, 0.9)); place(m, { x, y, z, parent: G });
  for (let i = 0; i < 3; i++) tbox(0.03 * s, 0.5 * s, 0.01, glow(col, 0.7), { x: x - 0.12 * s + i * 0.12 * s, y: y - 0.7 * s, z: z + 0.04, parent: G }); return m; };
const stringLights = (G, pts, y, n = 18) => { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]]; for (let i = 0; i < n; i++) { const t = i / n, sag = 0.3 * Math.sin(Math.PI * t);
  sph(0.06, glow(['#ffe680', '#ff9a6a', '#8ad0ff', '#ffffff'][i % 4], 1.0), { x: a[0] + (b[0] - a[0]) * t, y: y - sag, z: a[1] + (b[1] - a[1]) * t, parent: G, cast: false }); } } };
const skyline = (G, z, night = true, n = 16, seed = 5) => { let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) { const w = 2 + r() * 3, h = 6 + r() * 16, x = -26 + i * 3.4 + r(); const win_ = pic(128, 256, (g, W, Hh) => { g.fillStyle = night ? '#1a2040' : '#8a9ab0'; g.fillRect(0, 0, W, Hh);
    for (let yy = 8; yy < Hh - 8; yy += 18) for (let xx = 8; xx < W - 8; xx += 20) { g.fillStyle = night ? (r() < 0.45 ? '#ffd890' : '#232a4a') : (r() < 0.5 ? '#c8dcf0' : '#6a7a90'); g.fillRect(xx, yy, 12, 10); } });
    tbox(w, h, 2, toon('#ffffff', win_, night ? { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.25, emissiveMap: win_ } : {}), { x, y: h / 2, z: z - r() * 6, parent: G }); } };
const rainWin = (night = true) => pic(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#0c1230' : '#8ac4ee'); gr.addColorStop(1, night ? '#28305a' : '#d8ecf8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = night ? '#141a34' : '#7a8aa0'; for (let i = 0; i < 6; i++) g.fillRect(i * 90, h - 160 - (i % 3) * 50, 70, 260);
  if (night) { g.fillStyle = '#ffd890'; for (let i = 0; i < 30; i++) g.fillRect(10 + (i * 53) % 500, h - 140 - (i * 37) % 160, 8, 8); g.strokeStyle = 'rgba(200,220,255,0.55)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = (i * 71) % w, y = (i * 113) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 40); g.stroke(); } }
  g.strokeStyle = '#4a4a52'; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); });

export const build = () => {
  const H = { texts: [], lights: [] }; const TX = H.texts;
  const L = (k, col, dist, x, y, z) => { H[k] = pl(col, 0, dist, x, y, z); H.lights.push(H[k]); };

  // ================= office floor (x 0): desks, sign, pantry on the right =================
  const O = group({ x: OFF });
  room(O, { w: 14, floor: P.tiles('#c8ccd0', '#a8acb2', 11, 6), wall: P.plaster('#eef0f2', 12), side: P.plaster('#e2e6ea', 13), h: 4.4 });
  tbox(14, 0.6, 0.06, toon('#f2c440'), { y: 3.9, z: -2.98, parent: O }); // brand stripe
  TX.push(card(pic(1000, 300, (g) => drawSign(g, 'BITUIN', 'CREATIVES', '#1f2a4a', '#ffffff', 'star')), 2.8, 0.84, { x: -2.4, y: 2.9, z: -2.92, parent: O }));
  for (const [x, z, c] of [[-4.2, -1.2, '#5a8ad8'], [-2.2, -1.2, '#e8a0b8'], [-4.2, 1.2, '#7ac0a0'], [-2.2, 1.2, '#f2c440'], [0.6, -1.2, '#8a7ad8']]) desk(O, x, z, c);
  for (const [x, z] of [[-4.2, -0.6], [-2.2, -0.6], [-4.2, 1.8], [-2.2, 1.8], [0.6, -0.6]]) chair(O, x, z + 0.25, Math.PI, '#3a3a44');
  for (const x of [-5.6, 1.9]) plant(O, x, -2.5, 1.1);
  // inspiration board (pictures only)
  frame(O, pic(512, 300, (g, w, h) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h); const C = ['#e2303a', '#2f6fd0', '#f2c440', '#2b8a4a', '#f29bb8', '#7b5ac9']; for (let i = 0; i < 8; i++) { g.save(); g.translate(50 + (i % 4) * 125, 70 + Math.floor(i / 4) * 140); g.rotate((i % 3 - 1) * 0.08); g.fillStyle = '#ffffff'; g.fillRect(-48, -48, 96, 96); g.fillStyle = C[i % 6]; g.fillRect(-40, -40, 80, 70); g.restore(); } }), 2.0, 1.2, 0.9, 2.2, -2.96, '#6a4a2a');
  // pantry: counter + coffee machine + fridge (right side)
  tbox(2.6, 0.9, 0.6, toon('#f4f4f0'), { x: 4.8, y: 0.45, z: -2.55, parent: O }); tbox(2.7, 0.06, 0.7, toon('#3a3a44'), { x: 4.8, y: 0.92, z: -2.55, parent: O });
  tbox(0.4, 0.5, 0.36, toon('#2a2a30'), { x: 4.2, y: 1.2, z: -2.6, parent: O }); sph(0.05, glow('#ff4040', 1), { x: 4.32, y: 1.32, z: -2.41, parent: O });
  tbox(0.8, 1.9, 0.7, toon('#d8dde2'), { x: 6.3, y: 0.95, z: -2.5, parent: O }); tbox(0.04, 0.5, 0.04, toon('#8a8a92'), { x: 6.0, y: 1.3, z: -2.14, parent: O });
  for (const x of [4.6, 5.0, 5.4]) cyl(0.045, 0.04, 0.1, toon(x === 5.0 ? '#2f6fd0' : '#f4f4f0'), { x, y: 1.0, z: -2.5, parent: O });
  table(O, 4.8, -0.6, 0.9, 0.9, 0.74, '#f4f0e6', '#8a8a92'); chair(O, 4.2, -0.6, Math.PI / 2); chair(O, 5.4, -0.6, -Math.PI / 2);
  H.offWin = frame(O, rainWin(true), 1.6, 1.3, 4.8, 2.4, -2.96, '#4a4a52'); H.offWinD = frame(O, rainWin(false), 1.6, 1.3, 4.8, 2.4, -2.95, '#4a4a52');
  for (const x of [-4, -1, 2, 5]) { cyl(0.01, 0.01, 0.8, toon('#202020'), { x, y: 4.0, z: 0, parent: O }); tbox(1.2, 0.06, 0.3, glow('#f4f8ff', 0.6), { x, y: 3.6, z: 0, parent: O }); }
  L('offLight', '#f4f8ff', 18, OFF, 3.6, 1.5); L('offNight', '#ffd8a0', 7, OFF + 4.8, 2.2, -0.4);

  // ================= Dani's apartment, night (x 40): sofa, coffee table, candle, window with rain, tree =================
  const A_ = group({ x: HOME });
  room(A_, { w: 10, floor: P.planks('#9a7a5a', 41, 6), wall: P.plaster('#e8d8c8', 42), side: P.plaster('#dccab6', 43) });
  // sofa: seat top 0.46, backrest at z -1.85 (sitters face +z)
  tbox(2.4, 0.4, 0.8, toon('#5a7ac8'), { y: 0.2, z: -1.4, parent: A_ }); tbox(2.4, 0.08, 0.78, toon('#6a8ad8'), { y: 0.43, z: -1.38, parent: A_ });
  tbox(2.4, 0.6, 0.2, toon('#4a6ab8'), { y: 0.7, z: -1.85, parent: A_ }); for (const s of [-1, 1]) tbox(0.2, 0.62, 0.8, toon('#4a6ab8'), { x: s * 1.3, y: 0.31, z: -1.4, parent: A_ });
  for (const [x, c] of [[-0.8, '#f2c440'], [0.85, '#e88aa8']]) { const cu = tbox(0.42, 0.42, 0.12, toon(c), { x, y: 0.72, z: -1.7, parent: A_ }); cu.rotation.z = x < 0 ? 0.15 : -0.15; }
  table(A_, 0, -0.35, 1.1, 0.55, 0.38, '#8a5a34', '#5a3a22');
  cyl(0.05, 0.05, 0.14, toon('#f6f2ea'), { x: -0.25, y: 0.48, z: -0.35, parent: A_ }); H.candle = sph(0.035, glow('#ffb040', 1.6), { x: -0.25, y: 0.58, z: -0.35, parent: A_ });
  tbox(0.36, 0.02, 0.26, toon('#f4ecd2'), { x: 0.22, y: 0.42, z: -0.33, ry: 0.2, parent: A_ }); // sketchbook on the table
  H.laptop = group({ parent: A_ }); tbox(0.42, 0.02, 0.3, toon('#8a8a92'), { x: 0.25, y: 0.42, z: -0.38, parent: H.laptop }); const lid = tbox(0.42, 0.28, 0.02, toon('#8a8a92'), { x: 0.25, y: 0.56, z: -0.52, parent: H.laptop }); lid.rotation.x = -0.2;
  tbox(0.38, 0.24, 0.01, glow('#8ab8f0', 0.6), { x: 0.25, y: 0.56, z: -0.505, rx: -0.2, parent: H.laptop });
  H.homeWin = frame(A_, rainWin(true), 1.6, 1.4, 2.6, 2.1, -2.96, '#6a4a2a'); for (const s of [-1, 1]) tbox(0.3, 1.9, 0.06, toon('#c96a8a'), { x: 2.6 + s * 0.98, y: 2.1, z: -2.9, parent: A_ });
  xmasTree(A_, -3.2, -2.0, 1.15); parol(A_, -0.0, 2.9, -2.9, 0.75, '#ffd040');
  frame(A_, pic(256, 320, (g, w, h) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd040'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 40 : 95; g.lineTo(128 + Math.cos(a) * r, 160 + Math.sin(a) * r); } g.fill(); }), 0.6, 0.75, -1.6, 2.2, -2.96, '#3a2a1e');
  tbox(0.5, 0.7, 0.4, toon('#8a5a34'), { x: 1.75, y: 0.35, z: -1.6, parent: A_ }); cyl(0.12, 0.16, 0.3, toon('#f4ecd2'), { x: 1.75, y: 0.85, z: -1.6, parent: A_ }); sph(0.12, glow('#ffe6b0', 0.4), { x: 1.75, y: 1.08, z: -1.6, parent: A_ });
  L('homeCandle', '#ffb060', 6, HOME - 0.25, 1.0, 0.2); L('homeLamp', '#ffe0b0', 9, HOME + 1.0, 2.6, 0.8);

  // ================= lobby (x 80): reception, sign, sofas, glass door (no lettering on the glass) =================
  const LB = group({ x: LOBBY });
  room(LB, { w: 14, floor: P.tiles('#e8e4dc', '#c8c4bc', 81, 5), wall: P.plaster('#f0ece4', 82), side: P.plaster('#e4e0d6', 83), h: 4.6 });
  tbox(14, 1.6, 0.06, toon('#ffffff', P.planks('#a8743f', 84, 10)), { y: 3.0, z: -2.96, parent: LB });
  TX.push(card(pic(1000, 300, (g) => drawSign(g, 'BITUIN', 'CREATIVES', '#1f2a4a', '#ffffff', 'star')), 3.0, 0.9, { x: 0.2, y: 3.0, z: -2.9, parent: LB }));
  tbox(2.8, 1.05, 0.7, toon('#1f2a4a'), { x: 0.2, y: 0.53, z: -1.9, parent: LB }); tbox(2.9, 0.06, 0.8, toon('#f2c440'), { x: 0.2, y: 1.08, z: -1.9, parent: LB });
  for (const x of [-5.6, 5.6]) plant(LB, x, -2.4, 1.3);
  for (const [x, c] of [[-4.2, '#c0303a'], [4.4, '#2b8a4a']]) { tbox(1.6, 0.4, 0.7, toon(c), { x, y: 0.2, z: -2.4, parent: LB }); tbox(1.6, 0.5, 0.18, toon(c), { x, y: 0.62, z: -2.72, parent: LB }); }
  for (let i = 0; i < 5; i++) tbox(0.06, 4.4, 0.06, toon('#4a4a52'), { x: -6.9, y: 2.2, z: -2 + i * 2, parent: LB });
  for (const x of [-3, 0, 3]) { cyl(0.01, 0.01, 0.8, toon('#202020'), { x, y: 4.2, z: 0.5, parent: LB }); sph(0.2, glow('#fff0d0', 0.9), { x, y: 3.75, z: 0.5, parent: LB }); }
  L('lobbyLight', '#fff4e0', 18, LOBBY, 3.8, 1.5);

  // ================= meeting room (x 120): table, chairs, TV with the stolen slide =================
  const M = group({ x: MEET });
  room(M, { w: 10, floor: P.tiles('#9aa0a8', '#7a8088', 121, 4), wall: P.plaster('#e4e8ec', 122), side: P.plaster('#d8dce2', 123) });
  table(M, 0, 0.4, 3.0, 1.2, 0.74, '#f4f0e6', '#5a5a62');
  for (const [x, z, r] of [[-1.0, -0.45, 0], [0.2, -0.45, 0], [1.2, -0.45, 0]]) chair(M, x, z, r);
  tbox(2.9, 1.7, 0.08, toon('#16161c'), { y: 2.2, z: -2.92, parent: M });
  H.meetSlide = card(pic(1000, 600, (g) => drawSlide(g, 'LIWANAG', 'concept ni: PAOLO')), 2.7, 1.62, { y: 2.2, z: -2.86, parent: M }); TX.push(H.meetSlide);
  plant(M, -4.2, -2.5, 1.0); plant(M, 4.2, -2.5, 1.0);
  for (const x of [-2, 2]) { cyl(0.01, 0.01, 0.8, toon('#202020'), { x, y: 3.8, z: 0.4, parent: M }); tbox(1.2, 0.06, 0.3, glow('#f4f8ff', 0.6), { x, y: 3.4, z: 0.4, parent: M }); }
  L('meetLight', '#f4f8ff', 14, MEET, 3.4, 1.4);

  // ================= Velasco boardroom (x 160): long table along x, chairs both sides, screen + sign, skyline window =================
  const B = group({ x: BOARD });
  room(B, { w: 14, floor: P.planks('#5a3a2a', 161, 8), wall: P.plaster('#2a2e3a', 162), side: P.plaster('#343846', 163), h: 4.6 });
  table(B, 0, 1.0, 4.6, 1.4, 0.76, '#3a2418', '#1a1a20');
  for (const x of [-1.6, -0.5, 0.6, 1.7]) chair(B, x, 0.05, 0, '#1a1a20');
  tbox(3.4, 2.0, 0.08, toon('#16161c'), { y: 2.4, z: -2.92, parent: B });
  H.boardSlide = card(pic(1000, 600, (g) => drawSlide(g, 'LIWANAG', 'Bituin Creatives × Velasco Group', true)), 3.2, 1.92, { y: 2.4, z: -2.86, parent: B }); TX.push(H.boardSlide);
  TX.push(card(pic(1000, 300, (g) => drawSign(g, 'VELASCO', 'GROUP', '#16161c', '#f2c440', 'v')), 2.2, 0.66, { x: -4.6, y: 3.6, z: -2.9, parent: B }));
  const bwin = pic(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ac4ee'); gr.addColorStop(1, '#e8f2fa'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6a7a90'; for (let i = 0; i < 9; i++) g.fillRect(i * 58, h - 200 - (i % 4) * 60, 46, 400); g.strokeStyle = '#1a1a20'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); });
  frame(B, bwin, 1.8, 2.2, 4.6, 2.3, -2.96, '#1a1a20');
  plant(B, -6.2, -2.4, 1.2); plant(B, 6.2, -2.4, 1.2);
  for (const x of [-1.5, 1.5]) { cyl(0.01, 0.01, 0.8, toon('#202020'), { x, y: 4.2, z: 1.0, parent: B }); sph(0.2, glow('#fff0d0', 0.9), { x, y: 3.75, z: 1.0, parent: B }); }
  L('boardLight', '#fff4e0', 16, BOARD, 3.6, 2.0);

  // ================= rooftop at night (x 200): skyline, string lights, parol, Christmas tree, food table =================
  const R_ = group({ x: ROOF });
  tbox(36, 0.1, 30, toon('#ffffff', P.tiles('#6a6e78', '#4a4e58', 201, 4)), { y: -0.05, z: 4, parent: R_, tm: 2 });
  for (const s of [-1, 1]) tbox(0.12, 1.0, 12, toon('#8a8e98'), { x: s * 6, y: 0.5, z: 1, parent: R_ }); tbox(12, 1.0, 0.12, toon('#8a8e98'), { y: 0.5, z: -4.5, parent: R_ });
  skyline(R_, -14, true, 18, 7);
  stringLights(R_, [[-6, -4.4], [-2, 2], [2, 2], [6, -4.4]], 3.2); for (const x of [-6, 6]) cyl(0.05, 0.05, 3.3, toon('#2a2a30'), { x, y: 1.65, z: -4.4, parent: R_ });
  parol(R_, -3.6, 2.6, -4.3, 0.8, '#ff6a8a'); parol(R_, 3.6, 2.6, -4.3, 0.8, '#ffd040'); xmasTree(R_, -4.6, -3.2, 1.3);
  table(R_, 3.4, -2.6, 2.0, 0.8, 0.76, '#f4f0e6', '#8a8a92'); for (let i = 0; i < 5; i++) cyl(0.16, 0.12, 0.06, toon(['#e2303a', '#f2c440', '#2b8a4a', '#f4f4f0', '#e87a30'][i]), { x: 2.6 + i * 0.4, y: 0.82, z: -2.6, parent: R_ });
  L('roofLight', '#ffd8a0', 16, ROOF, 3.0, 1.0); L('roofLight2', '#a8c0ff', 30, ROOF - 3, 6, 6);

  // ================= EDSA billboard street (x 240), day =================
  const E_ = group({ x: EDSA });
  tbox(36, 0.1, 40, toon('#ffffff', P.cobble('#9a968c', 241)), { y: -0.05, z: 4, parent: E_, tm: 2 });
  tbox(36, 0.04, 6, toon('#3a3a42'), { y: 0.01, z: -4, parent: E_ }); for (let x = -16; x < 17; x += 3) tbox(1.4, 0.05, 0.12, toon('#e8e4d8'), { x, y: 0.03, z: -4, parent: E_ });
  skyline(E_, -16, false, 18, 11);
  for (const s of [-1, 1]) tbox(0.3, 5.2, 0.3, toon('#5a5a62'), { x: s * 2.6, y: 2.6, z: -8, parent: E_ });
  tbox(7.0, 3.6, 0.2, toon('#2a2a30'), { y: 6.6, z: -8.1, parent: E_ });
  H.billboard = card(pic(1200, 600, (g) => drawBillboard(g)), 6.8, 3.4, { y: 6.6, z: -7.98, parent: E_ }); TX.push(H.billboard);
  tbox(36, 0.18, 0.3, toon('#c8c4bc'), { y: 0.09, z: -0.8, parent: E_ });
  for (const x of [-4.5, 4.5]) { cyl(0.05, 0.07, 3.6, toon('#2a2a30'), { x, y: 1.8, z: -0.6, parent: E_ }); }
  L('edsaLight', '#fff6e0', 18, EDSA, 4, 3);

  /** per-frame world state from story.worldAt */
  H.update = (w) => {
    H.offWin.visible = !!w.night; H.offWinD.visible = !w.night; H.offWin.userData.box.visible = true;
    H.laptop.visible = !!w.laptop; H.candle.visible = !!w.candle;
  };
  return H;
};
