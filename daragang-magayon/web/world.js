// Sets for "Daragang Magayon": the Albay village with Mayon behind (x 0), the river (RX), Pagtuga's camp (PX), the burial field where the mound grows (BX).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

export const MAYON = [0, 0, -300], MH = 110, MR = 85, RX = 70, PX = -70, BX = 140;

export const build = () => {
  const H = {};
  const M = { grass: toon('#ffffff', P.grass('#5f9a45', 7)), dirt: toon('#9a7a52'), rock: toon('#7d766c'), trunk: toon('#6f5640'), leaf: toon('#3f7a3a'), leaf2: toon('#4f8a42'),
    wall: toon('#c9a46a'), roof: toon('#8a6a3a'), post: toon('#6a4428'), mayon: toon('#5f8a4f'), mayon2: toon('#6f6a60'), mayon3: toon('#4f4b46'), water: toon('#3f8fc4'), sand: toon('#d9c690'), flower: toon('#e86a8a') };
  tbox(1200, 0.2, 900, M.grass, { y: -0.1, z: -200 });
  for (const m of [M.mayon, M.mayon2, M.mayon3]) m.fog = false;
  // Mayon: a near-perfect cone with darker upper slopes and a grey crater cap
  const V = group({ x: MAYON[0], z: MAYON[2] });
  cone(MR, MH, M.mayon, { y: MH / 2, parent: V, seg: 48 });
  cone(MR * 0.55, MH * 0.55, M.mayon2, { y: MH - MH * 0.275 + 0.3, parent: V, seg: 48 });
  cone(MR * 0.2, MH * 0.2, M.mayon3, { y: MH - MH * 0.1 + 0.5, parent: V, seg: 32 });
  for (let i = 0; i < 8; i++) cone(20 + (i % 3) * 8, 18 + (i % 2) * 8, M.mayon, { x: -260 + i * 75, y: 8, z: -380 - (i % 3) * 20, seg: 10 });
  const rng = P.rng(13);
  const palm = (x, z, lean, hgt, parent) => { const g = group({ x, z, parent }); const n = 6;
    for (let i = 0; i < n; i++) cyl(0.12, 0.14, hgt / n + 0.02, M.trunk, { x: Math.sin(lean) * hgt * (i + 0.5) / n, y: (i + 0.5) * hgt / n, rz: -lean, parent: g, seg: 8 });
    const top = group({ x: Math.sin(lean) * hgt, y: hgt, parent: g });
    for (let i = 0; i < 7; i++) { const f = cone(0.2, 2.2, i % 2 ? M.leaf : M.leaf2, { parent: top, seg: 4 }); f.rotation.set(0, i * 0.9, Math.PI / 2 + 0.45); f.position.set(0.9 * Math.cos(-i * 0.9), -0.3, 0.9 * Math.sin(-i * 0.9)); f.scale.set(1, 1, 0.25); }
    return g; };
  const hut = (x, z, ry, s = 1) => { const g = group({ x, z, ry }); g.scale.setScalar(s); for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.15, 1.8, 0.15, M.post, { x: px, y: 0.85, z: pz, parent: g });
    tbox(2.4, 1.4, 2.4, M.wall, { y: 2.4, parent: g }); const r = cone(2.2, 1.8, M.roof, { y: 4.0, seg: 4, parent: g }); r.rotation.y = Math.PI / 4; tbox(0.8, 1.0, 0.06, M.post, { y: 2.3, z: 1.22, parent: g }); return g; };
  // the village (x 0): huts on both sides of a path, the chief's bigger house, palms; Mayon fills the back
  hut(-5, -7, 0.2); hut(5, -8, -0.2); hut(-9, -2, 0.4); hut(9, -3, -0.3); hut(-1, -14, 0, 1.4);
  for (const [x, z] of [[-13, -9], [13, -11], [-7, -16], [7, -18], [-16, 0], [16, 1], [-3, -20], [11, -22]]) palm(x, z, (rng() - 0.5) * 0.4, 5 + rng() * 2);
  // the river (x RX): water strip with sandy banks and rocks
  tbox(7, 0.06, 120, M.water, { x: RX, y: 0.02, z: -40 }); for (const sx of [-1, 1]) tbox(2.4, 0.05, 120, M.sand, { x: RX + sx * 4.6, y: 0.01, z: -40 });
  for (const [x, z, r] of [[RX - 3, -3, 0.6], [RX + 3.2, -6, 0.8], [RX - 2.6, -12, 0.5], [RX + 2.4, 2, 0.5]]) { const b = sph(r, M.rock, { x, y: r * 0.3, z, seg: 10 }); b.scale.y = 0.6; }
  for (const [x, z] of [[RX - 8, -8], [RX + 8, -12], [RX - 9, 2], [RX + 9, -2]]) palm(x, z, (rng() - 0.5) * 0.4, 5 + rng() * 2);
  // Pagtuga's camp (x PX): a big dark hall with red banners
  const C = hut(PX, -8, 0, 1.6); tbox(0.1, 3, 0.1, M.post, { x: PX - 3.5, y: 1.5, z: -4 }); tbox(1.0, 1.4, 0.04, toon('#c2453c'), { x: PX - 3.0, y: 2.4, z: -4 }); tbox(0.1, 3, 0.1, M.post, { x: PX + 3.5, y: 1.5, z: -4 }); tbox(1.0, 1.4, 0.04, toon('#c2453c'), { x: PX + 4.0, y: 2.4, z: -4 });
  for (const [x, z] of [[PX - 10, -10], [PX + 10, -12], [PX - 6, -16]]) palm(x, z, (rng() - 0.5) * 0.4, 5 + rng() * 2);
  // burial field (x BX): a small earthen mound with flowers, and the volcano that grows out of it (scaled by tick)
  H.mound = group({ x: BX, z: -6 }); const md = sph(1.4, M.dirt, { parent: H.mound, seg: 20 }); md.scale.set(1.2, 0.45, 1.0);
  for (let i = 0; i < 7; i++) sph(0.12, M.flower, { parent: H.mound, x: -1 + i * 0.33, y: 0.5 + (i % 2) * 0.1, z: 0.6, seg: 8 });
  H.grow = group({ x: BX, z: -6 }); cone(1, 1.3, M.mayon, { y: 0.65, parent: H.grow, seg: 40 }); cone(0.55, 0.715, M.mayon2, { y: 1.3 - 0.357, parent: H.grow, seg: 40 }); cone(0.2, 0.26, M.mayon3, { y: 1.3 - 0.13, parent: H.grow, seg: 24 });
  H.grow.scale.setScalar(0.001);
  return H;
};
