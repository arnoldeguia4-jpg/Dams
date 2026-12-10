// PREVIEW story (look test): a few frames of each character and the set. Replaced once the voice timing exists.
export const TOTAL = 60;
const C = (f, pos, look, fov = 35) => ({ f, pos, look, fov });
const SH = (id, a, b, cam, o = {}) => ({ id, a, b, cam, ...o });
export const SHOTS = [
  SH('wide', 0, 9, [C(0, [0.2, 2.2, 10.5], [0.1, 2.4, 1.5], 46)]),
  SH('nena', 10, 19, [C(10, [0.6, 1.6, 2.4], [0.1, 1.3, 0.2], 34)]),
  SH('bata', 20, 29, [C(20, [3.2, 1.25, 5.0], [3.0, 1.0, 2.9], 32)]),
  SH('dams', 30, 39, [C(30, [-0.6, 1.75, 4.6], [-0.4, 1.55, 2.6], 32)]),
  SH('packet', 40, 49, [C(40, [2.75, 1.05, 3.55], [3.3, 0.72, 2.6], 34)], { rain: 1 }),
  SH('lineup', 50, 59, [C(50, [0.5, 1.4, 9.8], [0.5, 1.0, 2.7], 34)]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const lookAt = () => ({ flash: 0 });
export const worldAt = (f) => { const S = shotAt(f); return { rain: S.rain || 0, wet: S.rain ? 0.35 : 0.12, packet: true, car: false }; };
export const actorsAt = (f) => {
  const S = shotAt(f).id;
  if (S === 'wide') return [{ c: 'nena', x: 0.3, z: 0.2, ry: 0, armL: 'counter', armR: 'counter', ex: 'smile' }, { c: 'iba', x: -0.6, z: 3.4, ry: 30, ex: 'laugh', armR: 'point', talk: true, head: [20, 0, 0] }, { c: 'bata', x: 3.0, z: 4.2, ry: -40, mode: 'walk', phase: f / 20 }];
  if (S === 'nena') return [{ c: 'nena', x: 0.1, z: 0.2, ry: 8, armR: 'wave', armL: 'counter', ex: 'grin', talk: true, seed: 3 }];
  if (S === 'bata') return [{ c: 'bata', x: 3.0, z: 2.95, ry: 15, armR: 'chest', ex: 'shy', head: [0, -8, 4], gaze: [-0.3, -0.2] }];
  if (S === 'dams') return [{ c: 'dams', x: -0.4, z: 2.6, ry: 10, armR: 'offer', ex: 'warm', talk: true, seed: 2 }];
  if (S === 'packet') return [];
  return [{ c: 'bata', x: -1.4, z: 2.9, ry: 15, ex: 'proud', armL: 'hips', armR: 'hips' }, { c: 'nena', x: -0.45, z: 2.9, ry: 5, ex: 'smile', armR: 'wave' }, { c: 'dams', x: 0.6, z: 2.9, ry: -5, ex: 'smile', armR: 'pocket' }, { c: 'nenaOld', x: 1.55, z: 2.9, ry: -10, ex: 'moved' }, { c: 'iba', x: 2.45, z: 3.0, ry: -20, ex: 'grin', armL: 'cross', armR: 'cross' }];
};
