// Cut schedule shared by the renderer and the audio script.
export const FPS = 30, END = 34.5, LEVELS = 7;            // 2^7 = 128 per side
export const cuts = [];                                    // {t, axis:'x'|'z', k, n, level}
for (let l = 1; l <= LEVELS; l++) for (const axis of ['x', 'z'])
  for (let k = 1; k < 2 ** l; k += 2) cuts.push({ axis, k, n: 2 ** l, level: l });
{ let t = 0.45; const d = cuts.map((_, i) => 1 / (1.95 + 0.1 * i)); const s = 25.75 / d.slice(0, -1).reduce((a, b) => a + b);
  cuts.forEach((c, i) => { c.t = t; t += d[i] * s; }); }
export const T = { knifeOut: 26.35, tilt: 26.6, tiltEnd: 27.2, title: 27.05, counterOut: 28.0, grow: 28.25, growEnd: 28.6,
  punch1: 30.3, punch2: 31.6, wide: 33.1 };
