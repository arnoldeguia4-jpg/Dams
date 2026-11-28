// "Why Is It Called Velcro?" sets: Swiss hills 1941 (origin), cabin (x 150), workshop (x -150).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

const M = { wood: toon('#8a5a34'), dark: toon('#2a2a30'), white: toon('#f2efe6'), green: toon('#3f6a3a'), pine: toon('#2f5a3a'), rock: toon('#8d8478'), snow: toon('#f4f8ff'), steel: toon('#8d949c') };
const lab = (s, w, h, bg, fg, fs = 120) => unlit('#ffffff', P.label(s, { w: 1024, h: Math.round(1024 * h / w), bg, fg, font: `bold ${fs}px Georgia, serif` }));

export const build = () => {
  const H = {};
  // ---------------- Swiss hills (origin) ----------------
  tbox(600, 0.1, 400, toon('#ffffff', P.grass('#7aa84a', 7)), { y: -0.05, tm: 10 });
  tbox(60, 0.03, 2.2, toon('#c9a874'), { y: 0.02, z: 0.6 });
  for (let i = 0; i < 6; i++) { const m = group({ x: -60 + i * 26, z: -70 - (i % 2) * 20 }); cone(18 + (i % 3) * 5, 30 + (i % 2) * 10, M.rock, { y: 15 + (i % 2) * 5, parent: m, seg: 6 }); cone(7, 10, M.snow, { y: 26 + (i % 2) * 10, parent: m, seg: 6 }); }
  for (let i = 0; i < 14; i++) { const t = group({ x: -26 + i * 4, z: -6 - (i % 3) * 3 }); cyl(0.15, 0.2, 1.2, M.wood, { y: 0.6, parent: t, seg: 6 }); cone(1.2, 3.2, M.pine, { y: 2.6, parent: t, seg: 8 }); }
  for (let i = 0; i < 12; i++) tbox(0.08, 0.9, 0.08, M.wood, { x: -12 + i * 2, y: 0.45, z: -2.4 }); tbox(24, 0.06, 0.06, M.wood, { y: 0.75, z: -2.4 });
  for (let i = 0; i < 8; i++) { const b = sph(0.35, toon('#4a7a3a'), { x: -9 + i * 2.4, y: 0.2, z: -1.6 + (i % 2) * 0.4, seg: 8 }); b.scale.set(1.4, 0.8, 1.2); }
  for (let i = 0; i < 6; i++) { const c = plane(40, 18, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -120 + i * 50, y: 55 + (i % 3) * 10, z: -200 }); c.userData.noND = true; }
  // ---------------- cabin (x 150) ----------------
  const K = group({ x: 150 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#9a6a40', 21, 6)), { y: 0.06, parent: K, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.planks('#8a5a34', 22, 6)), { y: 2.5, z: -3, parent: K });
  tbox(1.2, 2.2, 0.1, toon('#5a3a22'), { x: -2.4, y: 1.1, z: -2.88, parent: K }); tbox(1.3, 1.1, 0.1, toon('#bcd8ef'), { x: 2.2, y: 2.2, z: -2.88, parent: K });
  const rug = cyl(1.6, 1.6, 0.02, toon('#c0353a'), { y: 0.12, z: 0.2, parent: K, seg: 24 }); rug.scale.set(1.2, 1, 0.8);
  // ---------------- workshop (x -150) ----------------
  const W = group({ x: -150 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#7a5a3a', 31, 6)), { y: 0.06, parent: W, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#d6cdb8', 32)), { y: 2.5, z: -3, parent: W });
  tbox(3.2, 0.1, 1.1, M.wood, { y: 0.92, z: -1.9, parent: W }); tbox(3.1, 0.86, 1.0, toon('#5a3a22'), { y: 0.45, z: -1.9, parent: W });
  const mic = group({ x: -0.8, y: 0.97, z: -1.9, parent: W }); tbox(0.5, 0.08, 0.4, M.dark, { y: 0.04, parent: mic }); tbox(0.08, 0.7, 0.08, M.dark, { x: -0.15, y: 0.4, parent: mic });
  const tube = cyl(0.08, 0.1, 0.55, M.steel, { x: 0.02, y: 0.65, parent: mic, seg: 12 }); tube.rotation.z = 0.35; cyl(0.12, 0.12, 0.04, M.steel, { y: 0.25, parent: mic, seg: 12 });
  H.samples = []; for (let i = 0; i < 6; i++) { const s = tbox(0.35, 0.03, 0.25, toon(['#5a8fc2', '#c0353a', '#3f6a3a', '#f2c440', '#8a5ac9', '#c98a4a'][i]), { x: 0.3 + (i % 3) * 0.42, y: 0.99 + Math.floor(i / 3) * 0.035, z: -1.8 + (i % 2) * 0.15, parent: W }); s.rotation.y = i * 0.4; H.samples.push(s); }
  H.board = plane(2.4, 0.55, lab('HOOK + LOOP', 2.4, 0.55, '#2a2030', '#f2d98a', 120), { y: 3.5, z: -2.88, parent: W });
  const pc = document.createElement('canvas'); pc.width = 700; pc.height = 900; const g = pc.getContext('2d');
  g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, 700, 900); g.strokeStyle = '#2a2030'; g.lineWidth = 12; g.strokeRect(8, 8, 684, 884);
  g.fillStyle = '#2a2030'; g.textAlign = 'center'; g.font = 'bold 60px Georgia, serif'; g.fillText('PATENT', 350, 110); g.font = 'italic 44px Georgia, serif'; g.fillText('1955', 350, 175);
  g.fillStyle = '#c0353a'; g.font = 'bold 92px Georgia, serif'; g.fillText('HOOK & LOOP', 350, 340);
  g.fillStyle = '#2a2030'; g.font = 'italic 40px Georgia, serif'; g.fillText('G. de Mestral', 350, 430);
  g.fillStyle = '#8a8070'; for (let i = 0; i < 6; i++) g.fillRect(90, 510 + i * 40, 520, 10);
  g.fillStyle = '#c0353a'; g.beginPath(); g.arc(560, 790, 60, 0, 7); g.fill();
  H.doc = plane(1.2, 1.55, unlit('#ffffff', P.ctex(pc, false)), { x: -150 + 2.6, y: 2.1, z: -2.88 });
  return H;
};
