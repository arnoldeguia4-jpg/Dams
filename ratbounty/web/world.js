// "The Rat Bounty That Created More Rats" sets: Hanoi street 1902 (origin), sewer (x 150), bounty office (x -150), rat farm (x 300), lesson board (x 450).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

const M = { wood: toon('#8a5a34'), dark: toon('#2a2a30'), white: toon('#f2efe6'), green: toon('#3f6a3a'), iron: toon('#4a4a52'), bamboo: toon('#b89a5a'), brick: toon('#ffffff', P.brick('#8a5a44', 4)) };
const lab = (s, w, h, bg, fg, fs = 120) => unlit('#ffffff', P.label(s, { w: 1024, h: Math.round(1024 * h / w), bg, fg, font: `bold ${fs}px Georgia, serif` }));
const dyn = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = P.ctex(c, false); let key = null;
  return { tex: t, set: (k, ...a) => { if (k === key) return; key = k; const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, ...a); t.needsUpdate = true; } }; };

const house = (x, z, col, parent) => { const g = group({ x, z, parent }); tbox(3.6, 4.2, 3, toon(col), { y: 2.1, parent: g }); const r = cone(2.9, 1.6, toon('#8a4a3a'), { y: 5.0, parent: g, seg: 4 }); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.8);
  for (const sx of [-0.9, 0.9]) { tbox(0.7, 1.1, 0.08, toon('#3f6a5a'), { x: sx, y: 2.8, z: 1.52, parent: g }); tbox(0.06, 1.1, 0.1, toon('#2a4a3a'), { x: sx, y: 2.8, z: 1.55, parent: g }); }
  tbox(0.9, 1.6, 0.08, toon('#5a3a22'), { y: 0.8, z: 1.52, parent: g }); return g; };

export const build = () => {
  const H = {};
  // ---------------- Hanoi street (origin) ----------------
  tbox(400, 0.1, 300, toon('#ffffff', P.dirt('#b89a6a', 61)), { y: -0.05, tm: 4 });
  tbox(60, 0.03, 4, toon('#9a8a72'), { y: 0.01, z: 1.0 });
  const cols = ['#e8c86a', '#e9d9a6', '#d9b86a', '#efe0b0', '#e0c080'];
  for (let i = 0; i < 7; i++) house(-12 + i * 4, -3.5, cols[i % 5]);
  for (let i = 0; i < 5; i++) { const t = group({ x: -10 + i * 5.5 + 2.7, z: -1.3 }); cyl(0.15, 0.22, 2.4, M.wood, { y: 1.2, parent: t, seg: 6 }); sph(1.3, M.green, { y: 3.0, parent: t, seg: 10 }); }
  H.manhole = cyl(0.45, 0.45, 0.04, M.iron, { x: 0.6, y: 0.04, z: 1.0, seg: 20 });
  for (let k = 0; k < 4; k++) tbox(0.8, 0.012, 0.04, toon('#2a2a30'), { x: 0.6, y: 0.065, z: 0.7 + k * 0.2 });
  H.hole = cyl(0.42, 0.42, 0.02, toon('#0a0a0c'), { x: 0.6, y: 0.03, z: 1.0, seg: 20 }); H.hole.visible = false;
  for (let i = 0; i < 6; i++) { const c = plane(40, 18, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -120 + i * 50, y: 45 + (i % 3) * 10, z: -200 }); c.userData.noND = true; }
  // ---------------- sewer (x 150) ----------------
  const S = group({ x: 150, y: 0.3 });
  const tun = cyl(2.6, 2.6, 30, M.brick, { y: 1.4, rx: Math.PI / 2, parent: S, seg: 20, open: true }); tun.material.side = THREE.DoubleSide;
  tbox(2.2, 0.06, 30, toon('#3a5a52'), { y: -0.2, parent: S });
  for (const s of [-1, 1]) tbox(1.0, 0.3, 30, toon('#6a5a4a'), { x: s * 1.6, y: -0.05, parent: S });
  H.sewerLight = new THREE.PointLight('#ffd890', 2.5, 12, 1.5); H.sewerLight.position.set(150, 2.6, 2); scene.add(H.sewerLight);
  // ---------------- bounty office (x -150) ----------------
  const O = group({ x: -150 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#8a6a4a', 41, 6)), { y: 0.06, parent: O, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#e9d9a6'), { y: 2.5, z: -3, parent: O });
  tbox(2.6, 0.1, 1.1, M.wood, { y: 0.92, z: -1.6, parent: O }); tbox(2.5, 0.86, 1.0, toon('#5a3a22'), { y: 0.45, z: -1.6, parent: O });
  H.counter = dyn(900, 360, (g, n) => { g.fillStyle = '#141018'; g.fillRect(0, 0, 900, 360); g.strokeStyle = '#c9a040'; g.lineWidth = 16; g.strokeRect(8, 8, 884, 344);
    g.fillStyle = '#f2d98a'; g.font = 'bold 70px Georgia, serif'; g.textAlign = 'center'; g.fillText('TAILS', 450, 95); g.font = 'bold 190px Courier New, monospace'; g.fillStyle = '#ffe066'; g.fillText(String(n).padStart(5, '0'), 450, 290); });
  plane(1.8, 0.72, unlit('#ffffff', H.counter.tex), { x: -150, y: 2.9, z: -2.88 });
  plane(1.5, 0.6, lab('1 CENT / TAIL', 1.5, 0.6, '#c0353a', '#ffffff', 110), { x: -150 + 2.4, y: 2.6, z: -2.88 });
  // ---------------- rat farm (x 300) ----------------
  const F = group({ x: 300 });
  tbox(80, 0.1, 60, toon('#ffffff', P.grass('#7a9a4a', 7)), { y: -0.05, parent: F, tm: 6 });
  for (let i = 0; i < 4; i++) { const c = group({ x: -2.4 + i * 1.6, z: -1.2, parent: F }); tbox(1.2, 0.04, 0.9, M.bamboo, { y: 0.9, parent: c }); tbox(1.2, 0.04, 0.9, M.bamboo, { y: 0.02, parent: c });
    for (let k = 0; k < 7; k++) tbox(0.03, 0.9, 0.03, M.bamboo, { x: -0.55 + k * 0.18, y: 0.45, z: 0.44, parent: c }); }
  const hut = group({ x: 2, z: -5, parent: F }); tbox(4, 2.4, 3, toon('#b89a6a'), { y: 1.2, parent: hut }); const rf = cone(3.2, 1.8, toon('#c9a850'), { y: 3.2, parent: hut, seg: 4 }); rf.rotation.y = Math.PI / 4;
  for (let i = 0; i < 6; i++) { const t = group({ x: -10 + i * 4, z: -12, parent: F }); cyl(0.15, 0.2, 3, toon('#6a7a3a'), { y: 1.5, parent: t, seg: 6 }); sph(1.4, M.green, { y: 3.4, parent: t, seg: 10 }); }
  // ---------------- lesson (x 450) ----------------
  const Lg = group({ x: 450 });
  tbox(40, 0.1, 30, toon('#ffffff', P.dirt('#a88a5a', 62)), { y: -0.05, parent: Lg, tm: 4 });
  for (let i = 0; i < 5; i++) house(-8 + i * 4, -4, cols[i % 5], Lg);
  H.board = dyn(1000, 640, (g, k) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, 1000, 640); g.strokeStyle = '#6a4a2e'; g.lineWidth = 30; g.strokeRect(15, 15, 970, 610);
    g.textAlign = 'center'; g.fillStyle = '#f4f4ee'; g.font = 'bold 84px Georgia, serif'; g.fillText('PAY FOR TAILS', 500, 170);
    if (k > 0) { g.font = 'bold 120px Georgia, serif'; g.fillText('↓', 500, 330); } if (k > 1) { g.fillStyle = '#ffe066'; g.font = 'bold 96px Georgia, serif'; g.fillText('MORE RATS', 500, 500); } });
  plane(2.0, 1.28, unlit('#ffffff', H.board.tex), { x: 450, y: 1.9, z: 0.2 });
  tbox(0.08, 1.3, 0.08, M.wood, { x: 450 - 0.8, y: 0.65, z: 0.15 }); tbox(0.08, 1.3, 0.08, M.wood, { x: 450 + 0.8, y: 0.65, z: 0.15 });
  return H;
};
