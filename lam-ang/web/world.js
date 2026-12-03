// Sets for "Biag ni Lam-ang": an Ilocano coastal village (x 0; Ines's house with a ladder at HOUSE, a small kubo at KUBO), and the sea floor (UX)
// where the giant berkakan fish lives (the sea plane is hidden there).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group, LIGHTS } from './engine.js';
import * as P from './paint.js';

export const IS = [0, 0, -62], LEDGE = [0, 0, -50.5], HOUSE = [-7, 0, -4], BOAT = [5.5, 0, -15.2], KUBO = [6, 0, -6], UX = 300;
Object.assign(LIGHTS, {
  under: { az: 10, el: 70, sun: '#bfe8ff', si: 2.0, sky: '#7fc4e8', gnd: '#2a5a7a', hi: 1.3, top: '#0e3a64', hor: '#2f7fb0', fog: [6, 46], card: [0.86, 0.96, 1.04], sat: 1.05, gain: 1.0 },
  deep: { az: 10, el: 70, sun: '#9fc8ff', si: 1.6, sky: '#4a7ab0', gnd: '#1a3048', hi: 1.2, top: '#081a3a', hor: '#173e6a', fog: [4, 34], card: [0.8, 0.88, 1.0], sat: 1.0, gain: 1.0 },
});

const waterTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = P.rng(3);
  g.fillStyle = '#3f8fc4'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { g.strokeStyle = 'rgba(230,245,255,0.5)'; g.lineWidth = 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 18, y); g.stroke(); }
  const t = P.ctex(c); t.repeat.set(60, 60); return t; })();

export const build = () => {
  const H = {};
  const M = { grass: toon('#ffffff', P.grass('#5f9a45', 7)), sand: toon('#e9d6a0'), rock: toon('#7d766c'), rock2: toon('#6a645a'), rock3: toon('#8f877a'), trunk: toon('#6f5640'), leaf: toon('#3f7a3a'), leaf2: toon('#4f8a42'),
    wall: toon('#c9a46a'), wall2: toon('#d8b77a'), roof: toon('#8a6a3a'), post: toon('#6a4428'), boat: toon('#b8553a'), boat2: toon('#f0e6d0'), plant: toon('#4f9a3a') };
  H.sea = plane(4000, 4000, unlit('#ffffff', waterTex), { y: 0, rx: -Math.PI / 2 });
  const rng = P.rng(13);
  const palm = (x, z, lean, hgt, parent) => { const g = group({ x, z, parent }); const n = 6;
    for (let i = 0; i < n; i++) cyl(0.12, 0.14, hgt / n + 0.02, M.trunk, { x: Math.sin(lean) * hgt * (i + 0.5) / n, y: (i + 0.5) * hgt / n, rz: -lean, parent: g, seg: 8 });
    const top = group({ x: Math.sin(lean) * hgt, y: hgt, parent: g });
    for (let i = 0; i < 7; i++) { const f = cone(0.2, 2.2, i % 2 ? M.leaf : M.leaf2, { parent: top, seg: 4 }); f.rotation.set(0, i * 0.9, Math.PI / 2 + 0.45); f.position.set(0.9 * Math.cos(-i * 0.9), -0.3, 0.9 * Math.sin(-i * 0.9)); f.scale.set(1, 1, 0.25); }
    return g; };
  // ---- the village land: a big sandy shore (north edge at z ≈ -16), grass behind
  const V = group({}); const sand = cyl(30, 30, 0.12, M.sand, { parent: V, y: 0.0, z: 10, seg: 64 }); sand.scale.set(1.4, 1, 0.9); const top = cyl(26, 26, 0.12, M.grass, { parent: V, y: 0.02, z: 18, seg: 64 }); top.scale.set(1.4, 1, 0.75);
  const hut = (x, z, ry, s = 1, parent = V) => { const g = group({ x, z, ry, parent }); g.scale.setScalar(s); for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tbox(0.15, 1.8, 0.15, M.post, { x: px, y: 0.85, z: pz, parent: g });
    tbox(2.4, 1.4, 2.4, M.wall, { y: 2.4, parent: g }); const r = cone(2.2, 1.8, M.roof, { y: 4.0, seg: 4, parent: g }); r.rotation.y = Math.PI / 4;
    tbox(0.8, 1.0, 0.06, M.post, { y: 2.3, z: 1.22, parent: g }); return g; };
  hut(3, -2, -0.15); hut(8, 1, -0.3); hut(-2, 3, 0.1); hut(12, -3, -0.4);
  // Maryam's father's house: bigger, with a ladder
  H.house = hut(HOUSE[0], HOUSE[2], 0.15, 1.35); H.roof = H.house.children.find((m) => m.geometry && m.geometry.type === 'ConeGeometry');
  for (let i = 0; i < 4; i++) tbox(0.9, 0.08, 0.08, M.post, { x: HOUSE[0] + 0.2, y: 0.3 + i * 0.35, z: HOUSE[2] + 1.9, rx: 0.3 });
  for (const [x, z] of [[-14, -6], [-11, 2], [14, -8], [-3, -9], [9, -10], [-9, -11], [17, -2], [-17, -2], [1, 6], [6, 6]]) palm(x, z, (rng() - 0.5) * 0.4, 5 + rng() * 2, V);
  // a row of young trees Maryam planted along the shore
  for (let i = 0; i < 6; i++) { const x = -12 + i * 1.4, z = -13.0 + (i % 2) * 0.3; cyl(0.04, 0.05, 0.6, M.trunk, { x, y: 0.4, z, seg: 6 }); sph(0.28, M.plant, { x, y: 0.82, z, seg: 10 }); }
  // the bangka (with outriggers) pulled up on the sand
  const B = group({ x: BOAT[0], z: BOAT[2], ry: 0.35 }); H.boat = B;
  const hull = sph(1, M.boat, { parent: B, y: 0.25, seg: 20 }); hull.scale.set(2.2, 0.32, 0.42);
  const rim = sph(1, M.boat2, { parent: B, y: 0.36, seg: 20 }); rim.scale.set(2.1, 0.08, 0.36);
  for (const sd of [-1, 1]) { const o = cyl(0.07, 0.07, 3.6, M.boat2, { parent: B, y: 0.25, z: sd * 1.4, rz: Math.PI / 2, seg: 8 }); for (const x of [-0.9, 0.9]) tbox(0.06, 0.06, 1.4, M.post, { parent: B, x, y: 0.42, z: sd * 0.7 }); }
  // ---- the small kubo that the rooster's crow knocks down (animated by tick)
  H.kubo = hut(KUBO[0], KUBO[2], -0.2, 0.9);
  // ---- the sea floor far away (UX): sand, rocks, seaweed, a sunken log
  const U = group({ x: UX }); H.under = U; const sf = cyl(40, 40, 0.2, M.sand, { parent: U, y: -0.1, seg: 48 });
  const r3 = P.rng(21); const weed = toon('#3f9a6a'), weed2 = toon('#2f7a5a'), coral = toon('#e8806a'), coral2 = toon('#f0b04a');
  for (let i = 0; i < 40; i++) { const x = (r3() - 0.5) * 40, z = -4 - r3() * 30; if (Math.abs(x) < 3 && z > -9) continue; const h = 1 + r3() * 3; const c = cone(0.25 + r3() * 0.2, h, i % 2 ? weed : weed2, { parent: U, x, y: h / 2, z, seg: 5 }); c.rotation.z = (r3() - 0.5) * 0.5; }
  for (let i = 0; i < 14; i++) { const x = (r3() - 0.5) * 30, z = -6 - r3() * 24; if (Math.abs(x) < 3 && z > -9) continue; const b = sph(0.6 + r3() * 1.6, i % 3 ? M.rock2 : M.rock, { parent: U, x, y: 0.2, z, seg: 10 }); b.scale.y = 0.55; }
  for (let i = 0; i < 10; i++) { const x = (r3() - 0.5) * 24, z = -5 - r3() * 16; if (Math.abs(x) < 3 && z > -9) continue; sph(0.35 + r3() * 0.3, i % 2 ? coral : coral2, { parent: U, x, y: 0.3, z, seg: 8 }); }
  // ---- Pulong Bato: a tall rock island with cliffs, a grassy crown and a little sand ledge facing the village
  const I = group({ x: IS[0], z: IS[2] }); H.island = I;
  cyl(13, 13.6, 0.14, M.sand, { parent: I, y: -0.01, seg: 48 });
  const r2 = P.rng(7);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = 5.2 + r2() * 1.2, hh = 10 + r2() * 5;
    const c = cyl(1.9 + r2() * 0.6, 2.4 + r2() * 0.6, hh, i % 3 === 0 ? M.rock : i % 3 === 1 ? M.rock2 : M.rock3, { parent: I, x: Math.cos(a) * rr * 0.55, y: hh / 2, z: Math.sin(a) * rr * 0.55, seg: 7 }); c.rotation.y = r2() * 3; }
  const core = cyl(5.2, 6.4, 13, M.rock, { parent: I, y: 6.5, seg: 9 });
  const crown = sph(5.6, M.grass, { parent: I, y: 13.2, seg: 20 }); crown.scale.set(1, 0.28, 1);
  for (const [x, z, l] of [[-2, -1, -0.2], [1.5, 1.5, 0.25], [3, -2, 0.1], [-3.5, 2, -0.3]]) palm(x, z, l, 3.6, group({ y: 13.6, parent: I }));
  for (const [x, z, r] of [[-6, 6, 1.1], [6.5, 5, 0.9], [-4.5, 9, 0.7], [7, -2, 1.2], [3.6, 9.5, 0.6]]) { const b = sph(r, M.rock2, { parent: I, x, y: r * 0.35, z, seg: 10 }); b.scale.y = 0.6; }
  // far islands on the horizon
  for (const [x, z, r] of [[-90, -200, 30], [110, -230, 40], [-200, -150, 25]]) { const f = cone(r, r * 0.6, M.rock2, { x, y: r * 0.25, z, seg: 9 }); }
  return H;
};

