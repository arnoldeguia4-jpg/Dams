// "There's No Silver Here" sets: Zhang San's yard in a village at night (origin), Zhang's room (x -150).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';
import { drawBoard2, drawSilver, drawMoon } from './cast.js';

const M = { wood: toon('#8a5a34'), dark: toon('#2a2a30'), wall: toon('#e8d9b8'), red: toon('#b0353a'), roof: toon('#3a3f4a'), bamboo: toon('#b89a5a'), dirt: toon('#6a4a32') };
const dyn = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = P.ctex(c, false); let key = null;
  return { tex: t, set: (k, ...a) => { if (k === key) return; key = k; const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, ...a); t.needsUpdate = true; } }; };

const house = (x, z, w, parent, ry = 0) => { const g = group({ x, z, parent, ry }); tbox(w, 3.0, 3.4, M.wall, { y: 1.5, parent: g });
  for (let i = 0; i < 4; i++) tbox(0.22, 3.0, 0.22, M.red, { x: -w / 2 + 0.1 + i * (w - 0.2) / 3, y: 1.5, z: 1.72, parent: g });
  const r = tbox(w + 1.4, 0.35, 4.6, M.roof, { y: 3.2, parent: g }); const r2 = tbox(w + 0.4, 0.6, 3.0, M.roof, { y: 3.6, parent: g });
  for (const s of [-1, 1]) { const t = cone(0.25, 0.7, M.roof, { x: s * (w / 2 + 0.75), y: 3.5, z: 2.25, parent: g, seg: 4 }); t.rotation.z = -s * 0.5; }
  tbox(0.9, 1.9, 0.08, toon('#5a2a22'), { y: 0.95, z: 1.72, parent: g }); tbox(0.8, 0.7, 0.06, unlit('#ffcf7a'), { x: w / 2 - 0.8, y: 1.9, z: 1.72, parent: g }); return g; };
const lanternAt = (x, y, z, parent) => { cyl(0.01, 0.01, 0.4, M.dark, { x, y: y + 0.45, z, parent, seg: 4 }); const l = sph(0.26, unlit('#ff5a3a'), { x, y, z, parent, seg: 12 }); l.scale.set(1, 1.2, 1); cyl(0.12, 0.12, 0.06, M.dark, { x, y: y + 0.3, z, parent, seg: 8 }); };

export const build = () => {
  const H = {};
  // ---------------- village yard (origin) ----------------
  tbox(200, 0.1, 160, toon('#ffffff', P.dirt('#8a7050', 61)), { y: -0.05, tm: 4 });
  const moon = plane(40, 40, unlit('#ffffff', (() => { const c = document.createElement('canvas'); c.width = c.height = 512; drawMoon(c.getContext('2d')); return P.ctex(c, false); })(), { transparent: true, fog: false, depthWrite: false }), { x: 30, y: 80, z: -240 }); moon.userData.noND = true;
  house(0, -5.5, 6); house(-8, -5.0, 5); house(8, -5.2, 5); house(-12, 3, 5, null, Math.PI / 2); house(12, 3, 5, null, -Math.PI / 2);
  for (let i = 0; i < 18; i++) tbox(0.09, 1.3, 0.09, M.bamboo, { x: -4.5 + i * 0.53, y: 0.65, z: -2.6 });
  tbox(9.2, 0.06, 0.06, M.bamboo, { y: 1.0, z: -2.6 }); tbox(9.2, 0.06, 0.06, M.bamboo, { y: 0.5, z: -2.6 });
  for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) tbox(0.09, 1.3, 0.09, M.bamboo, { x: s * 4.5, y: 0.65, z: -2.6 + i * 0.6 }); }
  for (const [x, z] of [[-3.2, -2.6], [3.2, -2.6], [-6, -3.6], [6, -3.6], [0, -3.6]]) lanternAt(x, 2.4, z);
  // the hole, the chest, the mound
  H.hole = cyl(0.62, 0.62, 0.02, toon('#1a120c'), { y: 0.03, z: 0.4, seg: 24 });
  H.chest = group({ y: 0.0, z: 0.4 }); tbox(0.7, 0.4, 0.45, toon('#7a3a22'), { y: 0.2, parent: H.chest }); tbox(0.74, 0.06, 0.49, toon('#c9a040'), { y: 0.35, parent: H.chest });
  H.mound = sph(0.7, M.dirt, { y: -0.25, z: 0.4, seg: 16 }); H.mound.scale.set(1, 0.5, 1);
  H.pile = sph(0.45, M.dirt, { x: 1.0, y: -0.1, z: 0.8, seg: 12 }); H.pile.scale.set(1, 0.6, 1);
  // signs
  H.sign1 = dyn(1000, 720, (g, n) => drawBoard2(g, ['THERE ARE NO', '300 PIECES', 'OF SILVER', 'BURIED HERE'], n));
  H.sign2 = dyn(1000, 720, (g, n) => drawBoard2(g, ['YOUR NEIGHBOR', 'WANG ER', 'DID NOT', 'STEAL IT'], n, '#7a1a12'));
  H.s1 = group({ x: -1.15, z: 1.3 }); tbox(0.09, 1.2, 0.09, M.wood, { y: 0.6, parent: H.s1 }); plane(1.4, 1.008, unlit('#ffffff', H.sign1.tex), { y: 1.55, z: 0.06, parent: H.s1 }); tbox(1.46, 1.06, 0.05, M.wood, { y: 1.55, parent: H.s1 });
  H.s2 = group({ x: 1.15, z: 1.3 }); tbox(0.09, 1.2, 0.09, M.wood, { y: 0.6, parent: H.s2 }); plane(1.4, 1.008, unlit('#ffffff', H.sign2.tex), { y: 1.55, z: 0.06, parent: H.s2 }); tbox(1.46, 1.06, 0.05, M.wood, { y: 1.55, parent: H.s2 });
  // ---------------- Zhang's room (x -150) ----------------
  const R = group({ x: -150 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#7a5a3a', 41, 6)), { y: 0.06, parent: R, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#d8c09a', 42)), { y: 2.5, z: -3, parent: R });
  for (const x of [-3, 3]) tbox(0.3, 5, 0.3, M.red, { x, y: 2.5, z: -2.85, parent: R });
  tbox(2.4, 0.1, 1.0, M.wood, { y: 0.9, z: -1.7, parent: R }); tbox(2.3, 0.84, 0.9, toon('#5a3a22'), { y: 0.45, z: -1.7, parent: R });
  H.ingots = []; for (let i = 0; i < 30; i++) { const b = tbox(0.16, 0.07, 0.1, toon('#d8dde6'), { x: -150 - 0.9 + (i % 10) * 0.2, y: 0.99 + Math.floor(i / 10) * 0.075, z: -1.55 - (Math.floor(i / 10) % 2) * 0.12 }); H.ingots.push(b); }
  H.silver = dyn(900, 360, (g, v) => drawSilver(g, v));
  plane(1.6, 0.64, unlit('#ffffff', H.silver.tex), { x: -150, y: 2.85, z: -2.82 }); tbox(1.7, 0.72, 0.05, M.wood, { x: -150, y: 2.85, z: -2.88 });
  tbox(1.2, 1.0, 0.06, toon('#1c2442'), { x: -150 + 2.2, y: 2.6, z: -2.86 }); tbox(0.06, 1.0, 0.08, M.wood, { x: -150 + 2.2, y: 2.6, z: -2.84 }); tbox(1.2, 0.06, 0.08, M.wood, { x: -150 + 2.2, y: 2.6, z: -2.84 });
  tbox(2.2, 0.5, 1.4, toon('#7a3a3a'), { x: -150 - 3.0, y: 0.35, z: -1.8 }); tbox(0.6, 0.18, 1.0, toon('#f4f0e4'), { x: -150 - 3.8, y: 0.68, z: -1.8 });
  lanternAt(-150 - 1.5, 2.6, -2.2);
  return H;
};
