// "Why Hasn't the Leaning Tower of Pisa Fallen?" sets: Piazza (origin), building site (x 150), architect room (x -150),
// soil cutaway (x 300), battlefield (x 450), what-if (x 600).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';
import { drawSoil, drawPlan } from './cast.js';

const M = { wood: toon('#8a5a34'), dark: toon('#2a2a30'), marble: toon('#f4f0e4'), shade: toon('#c9c0aa'), green: toon('#3f6a3a'), roof: toon('#b0553a'), tent: toon('#e8dcc0') };
const dyn = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = P.ctex(c, false); let key = null;
  return { tex: t, set: (k, ...a) => { if (k === key) return; key = k; const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, ...a); t.needsUpdate = true; } }; };

// the bell tower: 8 storeys (base, 6 loggias, bell chamber), ~16.5 m; returns { g (pivot at base), levels[] }
export const makeTower = (x, z, parent) => {
  const g = group({ x, z, parent }), levels = []; let y = 0;
  for (let i = 0; i < 8; i++) {
    const L = group({ y, parent: g }), top = i === 7, h = i === 0 ? 2.6 : top ? 1.8 : 2.0, r = top ? 1.6 : 2.2;
    cyl(r - 0.15, r - 0.15, h, i === 0 ? M.marble : M.shade, { y: h / 2, parent: L, seg: 20 });
    if (i > 0) for (let k = 0; k < (top ? 8 : 14); k++) { const a = k / (top ? 8 : 14) * Math.PI * 2; cyl(0.09, 0.09, h - 0.2, M.marble, { x: Math.cos(a) * (r + 0.05), z: Math.sin(a) * (r + 0.05), y: h / 2, parent: L, seg: 6 }); }
    else for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; tbox(0.18, h - 0.3, 0.12, M.shade, { x: Math.cos(a) * (r + 0.02), z: Math.sin(a) * (r + 0.02), y: h / 2, ry: -a + Math.PI / 2, parent: L }); }
    cyl(r + 0.25, r + 0.25, 0.16, M.marble, { y: h, parent: L, seg: 24 });
    if (top) { cyl(r * 0.8, r + 0.1, 0.5, M.marble, { y: h + 0.3, parent: L, seg: 24 }); }
    levels.push(L); y += h + 0.02;
  }
  return { g, levels };
};

export const build = () => {
  const H = {};
  for (let i = 0; i < 6; i++) { const c = plane(40, 18, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -120 + i * 60, y: 50 + (i % 3) * 10, z: -220 }); c.userData.noND = true; }
  // ---------------- Piazza (origin) ----------------
  tbox(200, 0.1, 160, toon('#ffffff', P.grass('#7aa84a', 7)), { y: -0.05, tm: 8 });
  tbox(3.2, 0.03, 40, toon('#e9e0c9'), { y: 0.01, z: 14, x: 2 });
  H.tower = makeTower(0, 0); H.tower.g.rotation.z = -0.09; H.tower.g.rotation.x = 0.0;
  const duo = group({ x: -20, z: -14 }); tbox(9, 8, 22, M.marble, { y: 4, parent: duo }); const rf = cone(7.5, 3.4, M.roof, { y: 9.7, parent: duo, seg: 4 }); rf.rotation.y = Math.PI / 4; rf.scale.set(0.85, 1, 2.1);
  tbox(5, 11, 6, M.marble, { y: 5.5, z: 6, parent: duo }); sph(3.4, M.shade, { y: 11, z: -4, parent: duo, seg: 16 });
  const bap = group({ x: -44, z: -6 }); cyl(6, 6, 7, M.marble, { y: 3.5, parent: bap, seg: 28 }); sph(5.4, M.roof, { y: 7, parent: bap, seg: 20 });
  for (let i = 0; i < 10; i++) { const t = group({ x: 18 + i * 6, z: -16 - (i % 3) * 4 }); cyl(0.2, 0.3, 3, M.wood, { y: 1.5, parent: t, seg: 6 }); cone(1.3, 6, toon('#2f5a3a'), { y: 5.5, parent: t, seg: 8 }); }
  // ---------------- building site (x 150) ----------------
  const S = group({ x: 150 });
  tbox(60, 0.1, 50, toon('#ffffff', P.dirt('#b89a6a', 61)), { y: -0.04, parent: S, tm: 4 });
  H.site = makeTower(150, 0);
  for (const [px, pz] of [[-2.9, 1.6], [2.9, 1.6], [-2.9, -1.6], [2.9, -1.6]]) tbox(0.14, 6.4, 0.14, M.wood, { x: px, y: 3.2, z: pz, parent: S });
  for (const hy of [2.0, 4.2]) { tbox(6.0, 0.08, 0.1, M.wood, { y: hy, z: 1.6, parent: S }); tbox(6.0, 0.08, 0.1, M.wood, { y: hy, z: -1.6, parent: S }); }
  for (let i = 0; i < 5; i++) tbox(0.9, 0.45, 0.6, M.marble, { x: -4.6 + (i % 3) * 0.95, y: 0.23 + Math.floor(i / 3) * 0.46, z: 2.6, parent: S });
  for (let i = 0; i < 4; i++) tbox(0.9, 0.45, 0.6, M.marble, { x: 3.8 + (i % 2) * 0.95, y: 0.23 + Math.floor(i / 2) * 0.46, z: 2.4, parent: S });
  H.weeds = group({ parent: S }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 2.6 + (i % 5) * 0.5; const w = cone(0.18, 0.7 + (i % 3) * 0.25, toon('#4f8a3a'), { x: Math.cos(a) * r, z: Math.sin(a) * r + 0.6, y: 0.3, parent: H.weeds, seg: 5 }); w.rotation.z = 0.2 * Math.sin(i); }
  H.year = dyn(900, 360, (g, n) => { g.fillStyle = '#2a1e16'; g.fillRect(0, 0, 900, 360); g.strokeStyle = '#c9a040'; g.lineWidth = 16; g.strokeRect(8, 8, 884, 344);
    g.fillStyle = '#f2d98a'; g.font = 'bold 70px Georgia, serif'; g.textAlign = 'center'; g.fillText('YEAR', 450, 95); g.font = 'bold 190px Georgia, serif'; g.fillStyle = '#ffe066'; g.fillText(String(n), 450, 290); });
  tbox(0.1, 1.2, 0.1, M.wood, { x: 150, y: 0.6, z: 3.2 }); plane(1.6, 0.64, unlit('#ffffff', H.year.tex), { x: 150, y: 1.35, z: 3.26 });
  // ---------------- architect room (x -150) ----------------
  const A = group({ x: -150 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#8a6a4a', 41, 6)), { y: 0.06, parent: A, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#e2d6bc', 42)), { y: 2.5, z: -3, parent: A });
  tbox(2.6, 0.1, 1.1, M.wood, { x: 1.6, y: 0.92, z: -1.8, parent: A }); tbox(2.5, 0.86, 1.0, toon('#5a3a22'), { x: 1.6, y: 0.45, z: -1.8, parent: A });
  H.plan = dyn(1100, 900, (g, k, a, b) => drawPlan(g, k, a, b));
  tbox(2.36, 1.96, 0.06, toon('#5a3a22'), { x: -150, y: 2.55, z: -2.9 }); plane(2.2, 1.8, unlit('#ffffff', H.plan.tex), { x: -150, y: 2.55, z: -2.86 });
  // ---------------- soil cutaway (x 300) ----------------
  tbox(30, 20, 0.2, toon('#1c1a26'), { x: 300, y: 8, z: -1.0 });
  tbox(30, 0.1, 20, toon('#2a2632'), { x: 300, y: -0.05, z: 4 });
  H.soil = dyn(1000, 1600, (g, s) => drawSoil(g, s));
  plane(4.0, 6.4, unlit('#ffffff', H.soil.tex), { x: 300, y: 3.6, z: -0.85 });
  // ---------------- battlefield (x 450) ----------------
  const B = group({ x: 450 });
  tbox(120, 0.1, 80, toon('#ffffff', P.grass('#8aa84a', 9)), { y: -0.04, parent: B, tm: 8 });
  for (let i = 0; i < 6; i++) { const h = sph(9 + (i % 3) * 3, toon('#6a8a4a'), { x: -36 + i * 15, y: -4, z: -30 - (i % 2) * 8, parent: B, seg: 16 }); h.scale.set(1.6, 0.8, 1); }
  for (let i = 0; i < 5; i++) { cone(1.4, 2.4, M.tent, { x: -9 + i * 4.4, y: 1.2, z: -7 - (i % 2) * 2, parent: B, seg: 6 }); tbox(0.06, 1.6, 0.06, M.wood, { x: -9 + i * 4.4, y: 3.0, z: -7 - (i % 2) * 2, parent: B }); }
  for (let i = 0; i < 14; i++) tbox(0.22, 1.4 + (i % 2) * 0.2, 0.22, M.wood, { x: -12 + i * 1.9, y: 0.7, z: -4.2, parent: B });
  // ---------------- what-if (x 600) ----------------
  tbox(120, 0.1, 80, toon('#ffffff', P.grass('#6a8a4a', 11)), { x: 600, y: -0.03, tm: 8 });
  H.ghost = makeTower(600, 0); H.ghost.g.rotation.z = -0.09;
  return H;
};
