// Sets: the land of Mindanao with its mountains and the people's cave (x 0), and Haring Indarapatra's palace (x PX).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

export const PX = -120, CAVE = [-6, 0, -10];
export const MTS = { kabalalan: [-34, -70, 18, 26], matutum: [0, -95, 26, 40], gurayan: [36, -75, 19, 28] };

export const build = () => {
  const H = {};
  const M = { grass: toon('#ffffff', P.grass('#5f9a45', 7)), rock: toon('#7a7468'), rock2: toon('#6a645a'), trunk: toon('#6f5640'), leaf: toon('#3f7a3a'), leaf2: toon('#4f8a42'),
    mtn: toon('#4f7a4a'), mtn2: toon('#5f8a52'), wood: toon('#8a5a34'), woodD: toon('#5a3a22'), gold: toon('#e2b23a'), roof: toon('#6a3a2a'), wall: toon('#e8d8b0') };
  tbox(400, 0.2, 300, M.grass, { y: -0.1, z: -60 });
  for (const [k, [x, z, r, h]] of Object.entries(MTS)) { cone(r, h, k === 'matutum' ? M.mtn : M.mtn2, { x, y: h / 2 - 1, z, seg: 9 }); if (k === 'matutum') cone(r * 0.25, h * 0.2, M.rock, { x, y: h - 1 - h * 0.08, z, seg: 9 }); }
  for (let i = 0; i < 10; i++) cone(14 + (i % 3) * 5, 18 + (i % 4) * 5, i % 2 ? M.mtn : M.mtn2, { x: -110 + i * 24, y: 8, z: -140 - (i % 3) * 10, seg: 8 });
  // the cave
  const C = group({ x: CAVE[0], z: CAVE[2] }); const dome = sph(4.5, M.rock, { parent: C, seg: 20 }); dome.scale.set(1.3, 0.8, 1);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#0e0b10' })); hole.position.set(0, 0.02, 4.45); C.add(hole);
  for (const [x, z, r] of [[-5, 3, 1.2], [5, 2.5, 1.0], [3.5, 4, 0.7]]) { const b = sph(r, M.rock2, { x, y: r * 0.4, z, parent: C, seg: 10 }); b.scale.y = 0.6; }
  // trees
  const rng = P.rng(4);
  const palm = (x, z, lean, hgt, parent) => { const g = group({ x, z, parent }); const n = 6;
    for (let i = 0; i < n; i++) cyl(0.12, 0.14, hgt / n + 0.02, M.trunk, { x: Math.sin(lean) * hgt * (i + 0.5) / n, y: (i + 0.5) * hgt / n, rz: -lean, parent: g, seg: 8 });
    const top = group({ x: Math.sin(lean) * hgt, y: hgt, parent: g });
    for (let i = 0; i < 7; i++) { const f = cone(0.2, 2.2, i % 2 ? M.leaf : M.leaf2, { parent: top, seg: 4 }); f.rotation.set(0, i * 0.9, Math.PI / 2 + 0.45); f.position.set(0.9 * Math.cos(-i * 0.9), -0.3, 0.9 * Math.sin(-i * 0.9)); f.scale.set(1, 1, 0.25); } };
  for (let i = 0; i < 16; i++) palm(-40 + rng() * 80, -14 - rng() * 30, (rng() - 0.5) * 0.4, 5 + rng() * 2);
  // ================= the palace (x PX): a raised house with a swept roof =================
  const T = group({ x: PX, z: -6 });
  tbox(60, 0.2, 40, M.grass, { y: -0.08, parent: T });
  for (const [x, z] of [[-3, -2], [3, -2], [-3, 2], [3, 2], [0, -2], [0, 2]]) cyl(0.25, 0.3, 2.2, M.woodD, { x, y: 1.1, z, parent: T, seg: 10 });
  tbox(7.2, 0.3, 5, M.wood, { y: 2.3, parent: T }); tbox(6.6, 2.4, 4.4, M.wall, { y: 3.6, parent: T });
  for (const sd of [-1, 1]) { const r = tbox(4.6, 0.3, 5.6, M.roof, { x: sd * 2.0, y: 5.6, parent: T }); r.rotation.z = -sd * 0.55; }
  for (const sd of [-1, 1]) { const tip = cone(0.25, 1.4, M.gold, { x: sd * 3.9, y: 5.2, z: 2.7, parent: T, seg: 6 }); tip.rotation.z = sd * 0.9; }
  tbox(7.0, 0.25, 0.25, M.gold, { y: 4.85, z: 2.25, parent: T }); tbox(1.2, 1.8, 0.1, M.woodD, { y: 3.3, z: 2.22, parent: T });
  for (let i = 0; i < 5; i++) tbox(1.6, 0.12, 0.4, M.woodD, { y: 0.25 + i * 0.45, z: 2.6 + i * 0.35, parent: T });
  for (let i = 0; i < 6; i++) palm(PX - 12 + i * 5, -14 - (i % 2) * 4, (rng() - 0.5) * 0.3, 5 + rng() * 2);
  return H;
};
