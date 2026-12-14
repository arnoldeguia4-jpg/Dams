// Sets for "Ang Sulat sa Dulo ng Mundo" (Amundsen, South Pole 1911): the polar plateau (x 0) with the Polheim tent behind-right of the
// acting area, ice ridges and far mountains; the sea with the Fram (SEA_X); Scott's camp on the ice (BX). 3D world, 2D characters.
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, group, LIGHTS } from './engine.js';

export const Z = -3;                 // where the characters stand at the Pole
export const TENT = [2.4, 0, -5.6];  // Polheim tent
export const SEA_X = 400;            // the Fram at sea
export const BX = -400;              // Scott's camp
Object.assign(LIGHTS, {
  polar: { az: 30, el: 28, sun: '#fff4e6', si: 2.4, sky: '#dfeaff', gnd: '#a8b8d8', hi: 1.2, top: '#4f86d0', hor: '#e6eefa', fog: [40, 420], card: [1.0, 1.0, 1.02], sat: 1.06, gain: 1.0 },
  polarGold: { az: 15, el: 12, sun: '#ffd0a0', si: 2.4, sky: '#e6c8d0', gnd: '#8a8aa8', hi: 1.05, top: '#6a7ac8', hor: '#ffd0b0', fog: [40, 380], card: [1.04, 0.97, 0.92], sat: 1.1, gain: 1.0 },
  blizzard: { az: -20, el: 45, sun: '#c8d0e0', si: 1.6, sky: '#b8c4d8', gnd: '#6a7488', hi: 1.45, top: '#7a8aa4', hor: '#c8d2e2', fog: [6, 60], card: [0.92, 0.95, 1.0], sat: 0.85, gain: 1.0 },
  grey: { az: -10, el: 30, sun: '#dde4f0', si: 1.9, sky: '#c4ccd8', gnd: '#7a8496', hi: 1.35, top: '#8a96ac', hor: '#d0d6e0', fog: [30, 260], card: [0.95, 0.97, 1.0], sat: 0.92, gain: 1.0 },
  polarNight: { az: -30, el: 40, sun: '#c8d4ff', si: 1.9, sky: '#9aaee0', gnd: '#3a3c5c', hi: 1.4, top: '#121a3e', hor: '#3a4a86', fog: [40, 380], card: [0.88, 0.92, 1.02], sat: 1.0, gain: 1.0 },
});

export const build = () => {
  const H = {};
  const M = { snow: toon('#f4f8ff'), snow2: toon('#e2eaf8'), ice: toon('#bcd6ee'), rock: toon('#5a5e6a'), tent: toon('#6a5a44'), tent2: toon('#7a6a50'), wood: toon('#8a5a34'), hull: toon('#2a2a30'), red: toon('#a83a2a'), sail: toon('#efe8d8'), sea: toon('#2f5f8c'), hut: toon('#7a5a3a'), crev: unlit('#2a4a7a') };
  M.far = toon('#eef3ff'); M.far.fog = false;
  const rng = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  // ---- the plateau: one big snow plane everywhere + low drifts (never in the acting area)
  tbox(2400, 0.2, 1400, M.snow, { y: -0.1, z: -200 });
  const drift = (x, z, r, mat = M.snow2) => { const b = sph(r, mat, { x, y: 0, z, seg: 18 }); b.scale.set(1.6, 0.22, 1); return b; };
  for (const cx of [0, BX]) for (let i = 0; i < 70; i++) { const x = cx + (rng() - 0.5) * 120, z = -8 - rng() * 110; if (Math.abs(x - cx) < 6 && z > -12) continue; drift(x, z, 1.5 + rng() * 4); }
  // far mountains (Transantarctic-like) on the horizon
  for (const cx of [0, BX]) for (let i = 0; i < 16; i++) { const x = cx - 300 + i * 40 + (rng() - 0.5) * 20, z = -320 - rng() * 60, hgt = 40 + rng() * 50;
    const m = cone(30 + rng() * 20, hgt, M.rock, { x, y: hgt / 2 - 2, z, seg: 6 }); m.material = M.rock; const cap = cone(14 + rng() * 6, hgt * 0.4, M.far, { x, y: hgt * 0.8 - 2, z, seg: 6 }); }
  // ---- Polheim tent (behind-right of the acting area)
  const T = group({ x: TENT[0], z: TENT[2] }); H.tent = T;
  const tc = cone(1.4, 2.6, M.tent, { y: 1.3, parent: T, seg: 4 }); tc.rotation.y = Math.PI / 4;
  tbox(0.6, 0.9, 0.05, unlit('#2a2018'), { y: 0.45, z: 0.86, parent: T }); // door opening
  cyl(0.035, 0.035, 0.8, M.wood, { y: 2.85, parent: T, seg: 8 });
  // flagpole at the Pole (flag itself is a card)
  cyl(0.04, 0.04, 3.4, M.wood, { x: -1.6, y: 1.7, z: -4.6, seg: 8 }); H.poleX = -1.6;
  // ---- the crevasse (danger shot) far to the side of the plateau
  tbox(6, 0.25, 0.7, M.crev, { x: 60, y: -0.02, z: -3.4 }); tbox(6.2, 0.06, 0.12, M.ice, { x: 60, y: 0.02, z: -3.0 }); tbox(6.2, 0.06, 0.12, M.ice, { x: 60, y: 0.02, z: -3.8 });
  // ---- Scott's camp: a hut and a few crates
  const B = group({ x: BX - 5, z: -9 }); tbox(5, 2.6, 3.5, M.hut, { y: 1.3, parent: B }); const roof = tbox(5.6, 0.3, 4.2, M.snow2, { y: 2.75, parent: B });
  for (let i = 0; i < 4; i++) tbox(0.7, 0.5, 0.6, M.wood, { x: BX + 4 + (i % 2) * 0.8, y: 0.25 + Math.floor(i / 2) * 0.5, z: -7.5 });
  // ---- the sea with the Fram
  tbox(400, 0.2, 1200, M.sea, { x: SEA_X, y: 0.05, z: -200 }); H.sea = null;
  for (let i = 0; i < 18; i++) { const b = sph(2 + rng() * 4, M.snow, { x: SEA_X - 160 + rng() * 320, y: 0, z: -60 - rng() * 140, seg: 10 }); b.scale.y = 0.4; } // icebergs
  const F = group({ x: SEA_X, z: -6 }); H.fram = F;
  const hull = tbox(9, 1.6, 2.4, M.hull, { y: 0.8, parent: F }); tbox(9.2, 0.25, 2.6, M.red, { y: 0.2, parent: F });
  tbox(8.6, 0.2, 2.2, M.wood, { y: 1.65, parent: F }); const bow = cone(1.25, 2.2, M.hull, { x: 5.4, y: 0.95, parent: F, seg: 4 }); bow.rotation.z = -Math.PI / 2; bow.scale.z = 0.95;
  for (const [x, hgt] of [[-2.6, 7], [0.4, 8.5], [3.2, 6.5]]) { cyl(0.09, 0.12, hgt, M.wood, { x, y: 1.7 + hgt / 2, parent: F, seg: 8 }); for (const y of [0.45, 0.75]) tbox(0.08, hgt * 0.22, 2.4, M.sail, { x: x + 0.08, y: 1.7 + hgt * y, parent: F }); }
  tbox(1.6, 0.9, 1.6, M.hut, { x: -3.8, y: 2.1, parent: F });
  return H;
};
