// "Why Do We Have Time Zones?" sets: 1800s town square (origin), info room (x -150), railway (x 150), station hall (x 300),
// Irish country station (x 450), Chicago boardroom (x 600), Washington conference hall (x 750).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';
import { drawInfo, drawClockSq } from './cast.js';

const M = { wood: toon('#8a5a34'), dark: toon('#2a2a30'), brick: toon('#ffffff', P.brick('#9a5a44', 4)), stone: toon('#d8cdb0'), slate: toon('#5d6470'), iron: toon('#3a3a44'), brass: toon('#c9a040'), red: toon('#a83a3a'), green: toon('#3f6a3a') };
const dyn = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = P.ctex(c, false); let key = null;
  return { tex: t, set: (k, ...a) => { if (k === key) return; key = k; const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, ...a); t.needsUpdate = true; } }; };
const clockDyn = () => dyn(256, 256, (g, h) => drawClockSq(g, h));
const clockMesh = (C, r, o) => { const m = plane(r * 2, r * 2, unlit('#ffffff', C.tex, { transparent: true }), o); return m; };

const house = (x, z, w, h, col, parent, ry = 0) => { const g = group({ x, z, parent, ry }); tbox(w, h, 4, toon(col), { y: h / 2, parent: g }); const r = cone(w * 0.78, 2.2, M.slate, { y: h + 1.1, parent: g, seg: 4 }); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.7);
  for (let i = 0; i < Math.max(1, Math.floor(w / 1.6)); i++) for (let j = 0; j < Math.floor(h / 2.2); j++) tbox(0.7, 1.0, 0.08, toon('#3a4a5a'), { x: -w / 2 + 1 + i * 1.6, y: 1.4 + j * 2.2, z: 2.02, parent: g }); return g; };

export const makeTrain = (parent, col = '#2a2a30', car = '#8a2a2a') => { const T = group({ parent });
  const boiler = cyl(0.75, 0.75, 3.6, toon(col), { x: 0.6, y: 1.55, rz: Math.PI / 2, parent: T, seg: 16 }); boiler.rotation.z = Math.PI / 2;
  cyl(0.25, 0.35, 1.0, toon(col), { x: 1.8, y: 2.7, parent: T, seg: 10 }); cyl(0.5, 0.3, 0.4, toon(col), { x: 1.8, y: 3.3, parent: T, seg: 10 });
  sph(0.3, M.brass, { x: 0.6, y: 2.35, parent: T, seg: 10 }); tbox(1.8, 2.4, 1.7, toon(car), { x: -2.0, y: 2.0, parent: T }); tbox(2.0, 0.2, 1.9, toon(col), { x: -2.0, y: 3.3, parent: T });
  tbox(5.6, 0.35, 1.6, M.iron, { x: -0.4, y: 0.75, parent: T }); const cc = cone(0.8, 1.0, M.red, { x: 2.8, y: 0.7, parent: T, seg: 4 }); cc.rotation.z = -Math.PI / 2; sph(0.22, unlit('#ffe9a0'), { x: 2.45, y: 2.0, parent: T, seg: 10 });
  for (const x of [-2.6, -1.4, 0.2, 1.4]) for (const z of [-0.8, 0.8]) cyl(0.5, 0.5, 0.15, M.red, { x, y: 0.55, z, rx: Math.PI / 2, parent: T, seg: 14 });
  const car2 = group({ x: -6.2, parent: T }); tbox(5.0, 2.2, 1.8, toon('#3a5a3a'), { y: 1.9, parent: car2 }); tbox(5.2, 0.15, 2.0, toon(col), { y: 3.05, parent: car2 }); for (let i = 0; i < 4; i++) tbox(0.7, 0.6, 0.06, unlit('#ffe9a0'), { x: -1.8 + i * 1.2, y: 2.2, z: 0.92, parent: car2 }); for (const x of [-1.6, 1.6]) for (const z of [-0.8, 0.8]) cyl(0.4, 0.4, 0.15, M.iron, { x, y: 0.45, z, rx: Math.PI / 2, parent: car2, seg: 12 });
  return T; };
const track = (x0, x1, z, parent) => { tbox(x1 - x0, 0.08, 0.1, M.iron, { x: (x0 + x1) / 2, y: 0.12, z: z - 0.8, parent }); tbox(x1 - x0, 0.08, 0.1, M.iron, { x: (x0 + x1) / 2, y: 0.12, z: z + 0.8, parent });
  for (let x = x0; x < x1; x += 1.2) tbox(0.3, 0.08, 2.2, M.wood, { x, y: 0.05, z, parent }); };

export const build = () => {
  const H = {};
  for (let i = 0; i < 9; i++) { const c = plane(46, 20, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -200 + i * 120, y: 60 + (i % 3) * 12, z: -240 }); c.userData.noND = true; }
  H.info = dyn(2000, 1125, (g, s) => drawInfo(g, s));
  const infoMat = unlit('#ffffff', H.info.tex);
  // ---------------- town square (origin) ----------------
  tbox(300, 0.1, 200, toon('#ffffff', P.cobble('#9a8a74', 6)), { y: -0.05, tm: 3 });
  const tower = group({ z: -5 }); tbox(3.2, 9, 3.2, M.brick, { y: 4.5, parent: tower }); tbox(3.6, 0.4, 3.6, M.stone, { y: 9.2, parent: tower }); const rf = cone(2.6, 2.6, M.slate, { y: 10.7, parent: tower, seg: 4 }); rf.rotation.y = Math.PI / 4;
  H.bell = group({ y: 8.4, z: 0, parent: tower }); cone(0.7, 1.0, M.brass, { y: -0.5, parent: H.bell, seg: 12 });
  tbox(3.3, 1.2, 0.5, M.stone, { y: 8.4, z: 1.4, parent: tower, });
  H.townClock = clockDyn(); clockMesh(H.townClock, 1.15, { y: 6.6, z: 1.65, parent: tower });
  const cols = ['#efe0c0', '#e6d3b0', '#d9b88a', '#e9dcc0', '#c9a88a'];
  for (let i = 0; i < 6; i++) house(-17 + i * 6.8 + (i > 2 ? 0 : 0), -6 - (i % 2), 5, 5 + (i % 3) * 1.5, cols[i % 5]);
  for (let i = 0; i < 4; i++) house(-20 + i * 13.3, 10, 5, 5, cols[(i + 2) % 5], null, Math.PI);
  H.dial = group({ x: 3.4, z: 2.2 }); cyl(0.5, 0.6, 0.9, M.stone, { y: 0.45, parent: H.dial, seg: 12 }); cyl(0.75, 0.75, 0.08, toon('#e8e2d2'), { y: 0.95, parent: H.dial, seg: 20 }); const gn = tbox(0.04, 0.5, 0.5, M.iron, { y: 1.15, parent: H.dial }); gn.rotation.x = 0.6;
  // ---------------- info room (x -150) ----------------
  const R = group({ x: -150 });
  tbox(16, 0.1, 10, toon('#ffffff', P.planks('#7a5a3a', 41, 6)), { y: 0.06, parent: R, tm: 1.4 });
  tbox(16, 6, 0.2, toon('#ffffff', P.plaster('#d8c8a8', 42)), { y: 3, z: -3, parent: R });
  tbox(4.3, 2.5, 0.08, M.wood, { y: 2.6, z: -2.92, parent: R }); plane(4.0, 2.25, infoMat, { x: -150, y: 2.6, z: -2.84 });
  tbox(2.6, 0.1, 1.1, M.wood, { x: 3.4, y: 0.92, z: -1.6, parent: R }); tbox(2.5, 0.86, 1.0, toon('#5a3a22'), { x: 3.4, y: 0.45, z: -1.6, parent: R });
  // ---------------- railway (x 150) ----------------
  const L = group({ x: 150 });
  tbox(500, 0.1, 160, toon('#ffffff', P.grass('#7a9a4a', 7)), { y: -0.04, parent: L, tm: 8 });
  tbox(500, 0.1, 4.2, toon('#ffffff', P.dirt('#9a8a6a', 33)), { y: 0.0, z: 0, parent: L, tm: 3 }); track(-240, 240, 0, L);
  for (let i = 0; i < 14; i++) { const t = group({ x: -120 + i * 18, z: -8 - (i % 3) * 3, parent: L }); cyl(0.2, 0.3, 2.4, M.wood, { y: 1.2, parent: t, seg: 6 }); sph(1.5, M.green, { y: 3.2, parent: t, seg: 10 }); }
  for (let i = 0; i < 6; i++) { const h = sph(20, toon('#6a8a4a'), { x: -200 + i * 80, y: -10, z: -60, parent: L, seg: 16 }); h.scale.set(2, 0.8, 1); }
  H.trainA = makeTrain(L); H.trainA.position.set(0, 0, 0);
  H.trainB = makeTrain(L, '#3a2a22', '#2a4a8a'); H.trainB.position.set(40, 0, 0); H.trainB.rotation.y = Math.PI;
  H.stations = []; for (let i = 0; i < 6; i++) { const s = group({ x: -100 + i * 40, z: 4.4, parent: L }); tbox(4, 2.8, 2, toon(cols[i % 5]), { y: 1.4, parent: s }); const r = cone(3.2, 1.2, M.red, { y: 3.4, parent: s, seg: 4 }); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.6);
    const C = clockDyn(); C.set(i, 11.6 + i * 0.13); clockMesh(C, 0.45, { y: 2.2, z: 1.02, parent: s }); H.stations.push(s); }
  // ---------------- station hall (x 300) ----------------
  const S = group({ x: 300 });
  tbox(20, 0.1, 12, toon('#ffffff', P.tiles('#c9bfa8', '#8a7a68', 3, 8)), { y: 0.05, parent: S, tm: 2 });
  tbox(20, 7, 0.2, toon('#ffffff', P.plaster('#c8b89a', 52)), { y: 3.5, z: -3, parent: S });
  tbox(20, 0.4, 0.3, M.wood, { y: 4.7, z: -2.85, parent: S });
  H.hallClocks = []; const names = ['N.Y.C.', 'PENN', 'B&O', 'ERIE', 'READING', 'LEHIGH'];
  for (let i = 0; i < 6; i++) { const C = clockDyn(); H.hallClocks.push(C); clockMesh(C, 0.6, { x: 300 - 4.5 + i * 1.8, y: 3.6, z: -2.86 }); plane(1.4, 0.35, unlit('#ffffff', P.label(names[i], { w: 512, h: 128, bg: '#2a2030', fg: '#f2d98a', font: 'bold 80px Georgia, serif' })), { x: 300 - 4.5 + i * 1.8, y: 2.65, z: -2.86 }); }
  for (const x of [-3, 3]) { tbox(2.6, 0.12, 0.6, M.wood, { x, y: 0.55, z: 0.5, parent: S }); for (const dx of [-1.1, 1.1]) tbox(0.1, 0.5, 0.5, M.iron, { x: x + dx, y: 0.28, z: 0.5, parent: S }); }
  // ---------------- Irish station (x 450) ----------------
  const I = group({ x: 450 });
  tbox(200, 0.1, 100, toon('#ffffff', P.grass('#5a7a4a', 9)), { y: -0.04, parent: I, tm: 8 });
  tbox(14, 0.6, 3, M.stone, { y: 0.3, z: -0.5, parent: I }); track(-60, 60, 2.6, I);
  const hut = group({ x: -4, z: -3.2, parent: I }); tbox(4, 3, 2.4, M.brick, { y: 1.8, parent: hut }); const hr = cone(3.1, 1.3, M.slate, { y: 3.95, parent: hut, seg: 4 }); hr.rotation.y = Math.PI / 4; hr.scale.set(1, 1, 0.65); tbox(0.9, 1.8, 0.08, toon('#3a2a22'), { y: 1.5, z: 1.22, parent: hut });
  tbox(2.6, 0.12, 0.6, M.wood, { x: 1.0, y: 1.05, z: -1.2, parent: I }); for (const dx of [-1.1, 1.1]) tbox(0.1, 0.45, 0.5, M.iron, { x: 1.0 + dx, y: 0.83, z: -1.2, parent: I });
  H.tt = dyn(900, 1000, (g, k) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, 900, 1000); g.strokeStyle = '#3a2a22'; g.lineWidth = 26; g.strokeRect(13, 13, 874, 974); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a2030'; g.font = 'bold 84px Georgia, serif'; g.fillText('DEPARTURES', 450, 120); g.fillRect(80, 180, 740, 8);
    g.font = 'bold 74px Georgia, serif'; g.fillText('LONDONDERRY', 450, 290); g.font = 'bold 200px Georgia, serif'; g.fillText('5:35', 380, 520); g.fillStyle = k >= 2 ? '#2f9a4a' : '#c0353a'; g.font = 'bold 130px Georgia, serif'; g.fillText(k >= 2 ? 'A.M.' : 'P.M.', 450, 720);
    if (k >= 1) { g.strokeStyle = '#c0353a'; g.lineWidth = 16; g.beginPath(); g.ellipse(450, 720, 200, 95, 0, 0, 7); g.stroke(); } if (k >= 2) { g.strokeStyle = '#c0353a'; g.lineWidth = 22; g.beginPath(); g.moveTo(250, 650); g.lineTo(650, 800); g.stroke(); } g.fillStyle = '#8a8070'; for (let i = 0; i < 2; i++) g.fillRect(140, 860 + i * 40, 620, 14); });
  tbox(0.1, 2.2, 0.1, M.wood, { x: 450 + 3.6, y: 1.7, z: -1.5 }); tbox(1.7, 1.9, 0.06, toon('#3a2a22'), { x: 450 + 3.6, y: 2.4, z: -1.47 }); plane(1.5, 1.667, unlit('#ffffff', H.tt.tex), { x: 450 + 3.6, y: 2.4, z: -1.43 });
  H.irishClock = clockDyn(); clockMesh(H.irishClock, 0.45, { x: 450 - 4, y: 3.1, z: -1.95 });
  const lamp = group({ x: 450 - 1.2, z: -1.4 }); cyl(0.06, 0.08, 3.2, M.iron, { y: 2.2, parent: lamp, seg: 6 }); sph(0.25, unlit('#ffe9a0'), { y: 3.9, parent: lamp, seg: 10 });
  H.lampLight = new THREE.PointLight('#ffd890', 2.0, 9, 1.5); H.lampLight.position.set(450 - 1.2, 3.6, -1); scene.add(H.lampLight);
  H.trainI = makeTrain(I); H.trainI.position.set(40, 0, 2.6);
  // ---------------- Chicago boardroom (x 600) ----------------
  const B = group({ x: 600 });
  tbox(16, 0.1, 10, toon('#ffffff', P.planks('#6a4a32', 51, 6)), { y: 0.06, parent: B, tm: 1.4 });
  tbox(16, 6, 0.2, toon('#ffffff', P.plaster('#b8a88a', 53)), { y: 3, z: -3, parent: B });
  for (const x of [-6, 6]) tbox(0.4, 6, 0.4, M.wood, { x, y: 3, z: -2.8, parent: B });
  tbox(4.3, 2.5, 0.08, M.wood, { y: 2.9, z: -2.92, parent: B }); plane(4.0, 2.25, infoMat, { x: 600, y: 2.9, z: -2.84 });
  tbox(5, 0.12, 1.4, toon('#5a3a22'), { y: 0.85, z: 0.4, parent: B }); tbox(4.8, 0.8, 1.2, toon('#4a2a1a'), { y: 0.42, z: 0.4, parent: B });
  // ---------------- Washington conference hall (x 750) ----------------
  const W = group({ x: 750 });
  tbox(20, 0.1, 12, toon('#ffffff', P.planks('#7a4a2a', 61, 6)), { y: 0.06, parent: W, tm: 1.4 });
  tbox(20, 7, 0.2, toon('#ffffff', P.plaster('#e2d8c0', 62)), { y: 3.5, z: -3, parent: W });
  for (let i = 0; i < 8; i++) { const fc = ['#c0353a', '#2b4c9a', '#f4f0e4', '#2f7a3a', '#e8c040', '#2a2a30', '#c06a3a', '#6a3a8a'][i]; const fxp = -9.2 + i * 0.95; tbox(0.05, 3.2, 0.05, M.brass, { x: fxp, y: 1.6, z: -2.4, parent: W }); tbox(0.8, 0.55, 0.03, toon(fc), { x: fxp + 0.42, y: 2.9, z: -2.4, parent: W }); }
  tbox(4.3, 2.5, 0.08, M.wood, { y: 3.2, z: -2.92, parent: W }); plane(4.0, 2.25, infoMat, { x: 750, y: 3.2, z: -2.84 });
  H.tally = dyn(900, 500, (g, y, n) => { g.fillStyle = '#1c1420'; g.fillRect(0, 0, 900, 500); g.strokeStyle = '#c9a040'; g.lineWidth = 16; g.strokeRect(8, 8, 884, 484); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 80px Georgia, serif'; g.fillStyle = '#5fd16a'; g.fillText('YES', 225, 110); g.fillStyle = '#ff5a4a'; g.fillText('NO', 675, 110); g.font = 'bold 220px Georgia, serif'; g.fillStyle = '#ffffff'; g.fillText(String(y), 225, 320); g.fillText(String(n), 675, 320); g.fillStyle = '#c9a040'; g.fillRect(445, 60, 10, 400); });
  tbox(1.9, 1.06, 0.06, M.wood, { x: 750 + 3.8, y: 3.2, z: -2.9 }); plane(1.8, 1.0, unlit('#ffffff', H.tally.tex), { x: 750 + 3.8, y: 3.2, z: -2.84 });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) tbox(1.6, 0.8, 0.6, toon('#5a3a22'), { x: -5 + i * 3.3, y: 0.42, z: 1.2 + r * 2.4, parent: W });
  return H;
};
