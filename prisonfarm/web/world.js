// "The Prisoner Who Got the Police to Dig" sets: prison cell (origin), rice farm (x 150), warden's office (x -150).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

const M = { wood: toon('#8a5a34'), dark: toon('#2a2a30'), iron: toon('#4a4a52'), stone: toon('#9a948a'), mud: toon('#7a5a3a'), hard: toon('#a8885a'), green: toon('#4f8a3a'), thatch: toon('#c9a850'), bamboo: toon('#b89a5a') };

export const build = () => {
  const H = {};
  for (let i = 0; i < 7; i++) { const c = plane(46, 20, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -150 + i * 100, y: 60 + (i % 3) * 12, z: -240 }); c.userData.noND = true; }
  // ---------------- prison cell (origin) ----------------
  tbox(14, 0.1, 10, toon('#ffffff', P.tiles('#8a8a84', '#5a5a56', 3, 8)), { y: 0.05, tm: 2 });
  tbox(14, 5, 0.3, toon('#ffffff', P.plaster('#8a8478', 12)), { y: 2.5, z: -3 });
  for (const x of [-3.2, 3.2]) tbox(0.3, 5, 6, toon('#ffffff', P.plaster('#7a756a', 13)), { x, y: 2.5, z: -0.2 });
  for (let i = 0; i < 13; i++) cyl(0.04, 0.04, 4.2, M.iron, { x: -3 + i * 0.5, y: 2.1, z: 2.6, seg: 6 });
  tbox(6.4, 0.12, 0.12, M.iron, { y: 4.2, z: 2.6 }); tbox(6.4, 0.12, 0.12, M.iron, { y: 0.2, z: 2.6 }); tbox(6.4, 0.08, 0.08, M.iron, { y: 2.2, z: 2.6 });
  tbox(2.2, 0.4, 0.9, toon('#6a6a72'), { x: -1.8, y: 0.5, z: -2.2 }); tbox(2.0, 0.15, 0.8, toon('#d8d0c0'), { x: -1.8, y: 0.78, z: -2.2 });
  tbox(1.0, 0.7, 0.08, toon('#1c2442'), { x: 1.4, y: 3.4, z: -2.84 }); for (let i = 0; i < 4; i++) tbox(0.04, 0.7, 0.1, M.iron, { x: 1.0 + i * 0.27, y: 3.4, z: -2.82 });
  tbox(0.9, 0.06, 0.5, M.wood, { x: 1.8, y: 0.9, z: -2.4 }); tbox(0.06, 0.88, 0.06, M.wood, { x: 1.4, y: 0.44, z: -2.2 }); tbox(0.06, 0.88, 0.06, M.wood, { x: 2.2, y: 0.44, z: -2.2 });
  H.cellLight = new THREE.PointLight('#ffd890', 1.6, 10, 1.5); H.cellLight.position.set(0, 3.8, 0); scene.add(H.cellLight);
  // ---------------- rice farm (x 150) ----------------
  const F = group({ x: 150 });
  tbox(200, 0.1, 160, toon('#ffffff', P.grass('#7aa84a', 7)), { y: -0.06, parent: F, tm: 8 });
  H.plots = []; const NX = 10, NZ = 6;
  for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const x = -9 + i * 2, z = -10 + k * 2; const g = group({ x, z, parent: F });
    const hard = tbox(1.9, 0.12, 1.9, M.hard, { y: 0.0, parent: g }); const crack = tbox(1.2, 0.02, 0.06, toon('#6a5030'), { y: 0.07, parent: g, ry: (i * 7 + k * 3) % 3 }); const dug = group({ parent: g });
    tbox(1.9, 0.1, 1.9, M.mud, { y: -0.02, parent: dug }); for (let r = 0; r < 3; r++) { const m = cyl(0.18, 0.18, 1.8, toon('#6a4a2e'), { x: -0.6 + r * 0.6, y: 0.06, rx: Math.PI / 2, parent: dug, seg: 6 }); m.scale.set(1, 1, 0.6); }
    dug.visible = false; H.plots.push({ hard, crack, dug, d: Math.hypot(x, z + 4) }); }
  H.plots.sort((a, b) => a.d - b.d);
  for (let i = 0; i < 22; i++) tbox(0.2, 0.3, 2, toon('#8a6a42'), { x: -10 + (i % 11) * 2, y: 0.1, z: i < 11 ? -11 : 1, parent: F, ry: i < 11 ? Math.PI / 2 : Math.PI / 2 });
  const hut = group({ x: 7, z: -14, parent: F }); for (const [dx, dz] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]]) cyl(0.1, 0.1, 1.4, M.bamboo, { x: dx, y: 0.7, z: dz, parent: hut, seg: 6 });
  tbox(3.4, 0.15, 2.8, M.bamboo, { y: 1.45, parent: hut }); tbox(3.2, 1.6, 2.6, toon('#c9a46a'), { y: 2.3, parent: hut }); const rf = cone(2.8, 1.8, M.thatch, { y: 4.0, parent: hut, seg: 4 }); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.85);
  for (let i = 0; i < 8; i++) { const t = group({ x: -16 + i * 4.5, z: -22 - (i % 2) * 3, parent: F }); const tr = cyl(0.15, 0.2, 5, toon('#8a6a42'), { y: 2.5, parent: t, seg: 6 }); tr.rotation.z = 0.08 * ((i % 3) - 1);
    for (let k = 0; k < 6; k++) { const l = cone(0.25, 2.4, M.green, { y: 5, parent: t, seg: 4 }); l.rotation.z = Math.PI / 2 + 0.4; l.rotation.y = k * Math.PI / 3; l.position.x = Math.cos(k * Math.PI / 3) * 0.9; l.position.z = Math.sin(k * Math.PI / 3) * 0.9; l.position.y = 4.7; } }
  for (let i = 0; i < 5; i++) { const m = cone(18, 22, toon('#5a7a6a'), { x: -60 + i * 30, y: 10, z: -70, parent: F, seg: 6 }); m.scale.set(1.4, 1, 1); }
  // ---------------- warden's office (x -150) ----------------
  const O = group({ x: -150 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#6a4a32', 41, 6)), { y: 0.06, parent: O, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#b8b098', 42)), { y: 2.5, z: -3, parent: O });
  tbox(2.6, 0.1, 1.2, M.wood, { y: 0.92, z: -0.6, parent: O }); tbox(2.5, 0.86, 1.1, toon('#5a3a22'), { y: 0.45, z: -0.6, parent: O });
  for (let i = 0; i < 5; i++) tbox(0.5, 0.03, 0.36, toon('#f4ecd2'), { x: -0.9 + (i % 2) * 0.1, y: 0.99 + i * 0.03, z: -0.7, parent: O });
  tbox(1.4, 1.0, 0.06, toon('#3a5a3a'), { x: 2.2, y: 2.9, z: -2.88, parent: O }); tbox(1.0, 1.2, 0.06, toon('#d9cba0'), { x: -2.2, y: 2.9, z: -2.88, parent: O });
  return H;
};
