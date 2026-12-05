// Sets for "Mayari at Apolaki": one open sky kingdom on a floor of clouds. The acting area (x -4..4, z -5..-1) is kept EMPTY so
// nothing ever covers the gods; the throne and the cloud palace sit far behind it, cloud puffs only at the far sides and back.
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, group, LIGHTS } from './engine.js';

export const Z = -3;            // where the gods stand
export const THR = [-16, 0, -12];  // Bathala's throne (off to the side, never behind the acting area)
export const SX = 500;           // open sky location for the sun/moon shots (nothing built there)

// extra light presets: bright heaven, red battle sky, a clear moonlit night (cards stay bright so faces read)
Object.assign(LIGHTS, {
  heaven: { az: 20, el: 45, sun: '#fff6e6', si: 2.5, sky: '#eef2ff', gnd: '#c8b8d8', hi: 1.25, top: '#5fa0e8', hor: '#ffe6d6', fog: [50, 520], card: [1.03, 1.0, 0.98], sat: 1.1, gain: 1.0 },
  war: { az: -25, el: 30, sun: '#ffb486', si: 2.4, sky: '#d89090', gnd: '#4a2a3a', hi: 1.05, top: '#40142c', hor: '#f0683c', fog: [50, 420], card: [1.05, 0.92, 0.86], sat: 1.12, gain: 1.0 },
  moonlit: { az: -30, el: 40, sun: '#c8d4ff', si: 1.9, sky: '#9aaee0', gnd: '#3a3c5c', hi: 1.4, top: '#121a3e', hor: '#3a4a86', fog: [50, 380], card: [0.86, 0.9, 1.02], sat: 1.0, gain: 1.0 },
  dim: { az: -20, el: 35, sun: '#c8c4ff', si: 1.9, sky: '#8a86c8', gnd: '#3a3456', hi: 1.4, top: '#1e1a40', hor: '#5a4a86', fog: [50, 380], card: [0.9, 0.88, 1.0], sat: 1.0, gain: 1.0 },
  rainy: { az: -20, el: 55, sun: '#b8c4d8', si: 1.6, sky: '#8a98b0', gnd: '#2a3038', hi: 1.35, top: '#1a2230', hor: '#4a5868', fog: [40, 300], card: [0.86, 0.9, 0.98], sat: 0.9, gain: 1.0 },
  dusk: { az: 15, el: 16, sun: '#ffc890', si: 2.3, sky: '#c9a4c8', gnd: '#5a4a6a', hi: 1.05, top: '#6a5aa8', hor: '#ffb48a', fog: [50, 420], card: [1.05, 0.96, 0.9], sat: 1.1, gain: 1.0 },
});

export const build = () => {
  const H = {};
  const M = { cloud: toon('#fbf8ff'), cloud2: toon('#eee8fa'), gold: toon('#f2c440'), gold2: toon('#d9a12a'), marble: toon('#fffaf0'), red: toon('#c2453c'), teal: toon('#3fa0a8') };
  M.far = toon('#f6f0ff'); M.far.fog = false;
  // the cloud floor: a big soft plane plus low bumps so it reads as cloud, not ground
  tbox(1400, 0.2, 1400, M.cloud, { y: -0.1, z: -200 });
  const rng = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const puff = (x, z, r, mat = M.cloud) => { const g = group({ x, z }); for (let i = 0; i < 5; i++) { const b = sph(r * (0.6 + rng() * 0.5), i % 2 ? M.cloud : mat, { parent: g, x: (i - 2) * r * 0.7, y: r * 0.1, z: (rng() - 0.5) * r, seg: 16 }); b.scale.y = 0.55; } return g; };
  // floor bumps everywhere except the acting area and the camera side
  for (let i = 0; i < 120; i++) { const x = (rng() - 0.5) * 140, z = -10 - rng() * 120; if (Math.abs(x) < 7 && z > -14) continue; if (Math.abs(x - THR[0]) < 8 && z > -20) continue; puff(x, z, 1.2 + rng() * 2.4, M.cloud2); }
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const x = s * (9 + rng() * 10), z = 6 - i * 3, r = 1 + rng() * 1.4; if (Math.abs(x - THR[0]) < 8 && z > -20) continue; puff(x, z, r, M.cloud2); }
  // tall cloud towers far away on the horizon
  for (let i = 0; i < 14; i++) { const x = -260 + i * 40 + (rng() - 0.5) * 20, z = -260 - rng() * 60; const c = sph(18 + rng() * 16, M.far, { x, y: 4, z, seg: 18 }); c.scale.y = 0.8 + rng() * 0.6; }
  for (let i = 0; i < 12; i++) { const x = SX - 220 + i * 40 + (rng() - 0.5) * 20, z = -230 - rng() * 60; const c = sph(16 + rng() * 14, M.far, { x, y: 2, z, seg: 18 }); c.scale.y = 0.6 + rng() * 0.5; }
  for (let i = 0; i < 40; i++) puff(SX + (rng() - 0.5) * 160, -30 - rng() * 120, 2 + rng() * 3, M.cloud2);
  // the cloud palace far behind: a marble colonnade and a golden dome
  const P = group({ x: -46, z: -80 });
  tbox(40, 1.2, 14, M.marble, { y: 0.6, parent: P }); tbox(36, 1.0, 12, M.marble, { y: 1.7, parent: P });
  for (let i = 0; i < 9; i++) { cyl(0.8, 0.9, 12, M.marble, { x: -16 + i * 4, y: 8.2, z: 5, parent: P, seg: 16 }); tbox(2.2, 0.6, 2.2, M.gold, { x: -16 + i * 4, y: 14.4, z: 5, parent: P }); }
  tbox(38, 1.6, 12, M.marble, { y: 15.4, parent: P }); tbox(38.4, 0.4, 12.4, M.gold, { y: 16.3, parent: P });
  cyl(9, 10, 5, M.marble, { y: 18.8, parent: P, seg: 32 }); const dome = sph(9, M.gold, { y: 21, parent: P, seg: 32 }); dome.scale.y = 0.85; cone(0.7, 4, M.gold2, { y: 30.5, parent: P });
  // Bathala's throne on a cloud dais (behind the acting area, never in front of anyone)
  const T = group({ x: THR[0], z: THR[2] }); H.throne = T;
  cyl(3.4, 3.8, 0.7, M.cloud2, { y: 0.35, parent: T, seg: 32 }); cyl(2.6, 3.0, 0.5, M.marble, { y: 0.95, parent: T, seg: 32 });
  tbox(2.4, 0.5, 1.6, M.gold, { y: 1.6, parent: T }); tbox(2.4, 3.6, 0.4, M.gold, { y: 3.2, z: -0.7, parent: T }); tbox(2.6, 0.4, 0.6, M.gold2, { y: 5.0, z: -0.7, parent: T });
  for (const s of [-1, 1]) { tbox(0.3, 1.2, 1.6, M.gold2, { x: s * 1.15, y: 2.1, parent: T }); sph(0.35, M.red, { x: s * 1.15, y: 5.4, z: -0.7, parent: T, seg: 12 }); }
  sph(0.5, M.teal, { y: 4.3, z: -0.45, parent: T, seg: 16 });
  for (const s of [-1, 1]) puff(THR[0] + s * 3.4, THR[2] - 0.5, 1.6);
  return H;
};
