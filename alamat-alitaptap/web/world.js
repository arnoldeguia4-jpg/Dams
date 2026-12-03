// Sets for "Alamat ng Alitaptap" (original alamat): a small village of nipa huts at the edge of a deep forest (x 0), and the forest
// itself (FX) with a winding path, big old trees, ferns and roots. 3D world, 2D characters.
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group, LIGHTS } from './engine.js';
import * as P from './paint.js';

export const FX = -60;                  // the forest clearing (where Lira gives away her flame)
export const LIRA_HUT = [-3.2, 0, -5];   // Lira's hut
Object.assign(LIGHTS, {
  forest: { az: -30, el: 40, sun: '#a9c8ff', si: 1.8, sky: '#7a9ad0', gnd: '#24304a', hi: 1.45, top: '#0c1430', hor: '#1e3456', fog: [10, 70], card: [0.86, 0.9, 1.02], sat: 1.05, gain: 1.0 },
  tempest: { az: -20, el: 55, sun: '#b8c4d8', si: 1.5, sky: '#7a8898', gnd: '#20262e', hi: 1.35, top: '#141a24', hor: '#36404e', fog: [8, 55], card: [0.84, 0.88, 0.96], sat: 0.9, gain: 1.0 },
  evening: { az: 20, el: 14, sun: '#ffb880', si: 2.2, sky: '#c4a0c8', gnd: '#4a3a5a', hi: 1.05, top: '#4a3a8a', hor: '#f0a080', fog: [30, 220], card: [1.04, 0.95, 0.9], sat: 1.1, gain: 1.0 },
});

export const build = () => {
  const H = { sway: [] };
  const M = { grass: toon('#ffffff', P.grass('#4f8a3f', 7)), dirt: toon('#8a6a48'), trunk: toon('#5f4630'), trunk2: toon('#6f5640'), leaf: toon('#2f6a34'), leaf2: toon('#3f7a3a'), leaf3: toon('#4f8a42'), fern: toon('#3a8a4a'),
    wall: toon('#c9a46a'), roof: toon('#8a6a3a'), post: toon('#6a4428'), win: unlit('#ffcf7a'), rock: toon('#6d6a64') };
  tbox(1400, 0.2, 1400, M.grass, { y: -0.1, z: -200 });
  const rng = P.rng(17);
  // a leafy tree: trunk + 3-5 leaf balls; sways with the storm (tick)
  const tree = (x, z, s = 1, parent) => { const g = group({ x, z, parent }); g.scale.setScalar(s); cyl(0.28, 0.42, 4.2, rng() > 0.5 ? M.trunk : M.trunk2, { y: 2.1, parent: g, seg: 8 });
    const top = group({ y: 4.0, parent: g }); for (let i = 0; i < 4 + Math.floor(rng() * 2); i++) sph(1.2 + rng() * 0.8, [M.leaf, M.leaf2, M.leaf3][i % 3], { x: (rng() - 0.5) * 2.0, y: rng() * 1.4, z: (rng() - 0.5) * 2.0, parent: top, seg: 12 });
    H.sway.push(top); return g; };
  const fern = (x, z, s = 1) => { const g = group({ x, z }); for (let i = 0; i < 5; i++) { const c = cone(0.18 * s, 0.9 * s, M.fern, { parent: g, y: 0.3 * s, seg: 4 }); c.rotation.set(0.9, i * 1.25, 0); c.position.set(0.25 * s * Math.cos(i * 1.25), 0.3 * s, 0.25 * s * Math.sin(i * 1.25)); } };
  // ---- the village (x 0): nipa huts on stilts with warm windows, a path into the forest behind
  const hut = (x, z, ry, s = 1) => { const g = group({ x, z, ry }); g.scale.setScalar(s); for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.15, 1.8, 0.15, M.post, { x: px, y: 0.85, z: pz, parent: g });
    tbox(2.4, 1.4, 2.4, M.wall, { y: 2.4, parent: g }); const r = cone(2.2, 1.8, M.roof, { y: 4.0, seg: 4, parent: g }); r.rotation.y = Math.PI / 4;
    tbox(0.7, 0.9, 0.06, M.post, { y: 2.3, z: 1.22, x: -0.5, parent: g }); tbox(0.5, 0.4, 0.04, M.win, { y: 2.5, z: 1.23, x: 0.55, parent: g });
    for (let i = 0; i < 4; i++) tbox(0.7, 0.06, 0.08, M.post, { x: -0.5, y: 0.3 + i * 0.4, z: 1.5 + (3 - i) * 0.12, parent: g }); return g; };
  H.liraHut = hut(LIRA_HUT[0], LIRA_HUT[2], 0.15, 1.0); hut(3.2, -6.5, -0.2, 1.05); hut(7.5, -3, -0.4, 0.95); hut(-8, -2, 0.35, 0.95);
  tbox(2.2, 0.03, 40, M.dirt, { x: 0, y: 0.01, z: -30 });
  // the forest wall behind the village
  for (let i = 0; i < 60; i++) { const x = -40 + rng() * 80, z = -12 - rng() * 30; if (Math.abs(x) < 1.6 && z > -40) continue; tree(x, z, 0.8 + rng() * 0.7); }
  for (let i = 0; i < 24; i++) fern(-14 + rng() * 28, -9 - rng() * 4, 0.8 + rng() * 0.6);
  // ---- the forest clearing (FX): big old trees all around, roots, ferns, rocks; a path through it
  const F = group({ x: FX });
  for (let i = 0; i < 70; i++) { const a = rng() * Math.PI * 2, r = 5.5 + rng() * 26; const x = Math.cos(a) * r, z = -6 + Math.sin(a) * r; if (z > 2 && Math.abs(x) < 6) continue; tree(FX + x, z, 0.9 + rng() * 0.9); }
  for (let i = 0; i < 40; i++) fern(FX + (rng() - 0.5) * 14, -2 - rng() * 12, 0.7 + rng() * 0.8);
  for (let i = 0; i < 8; i++) { const b = sph(0.4 + rng() * 0.5, M.rock, { x: FX + (rng() - 0.5) * 10, y: 0.15, z: -3 - rng() * 8, seg: 9 }); b.scale.y = 0.55; }
  tbox(1.8, 0.03, 30, M.dirt, { x: FX, y: 0.01, z: -6 });
  return H;
};
