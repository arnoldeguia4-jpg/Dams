// Demo reel + stills + character lineup.  ?mode=reel (default) | lineup | poses   &w=&h=
import { THREE, setLight, setCam, camFromKeys, render, lensFx, lerp, clamp, follow } from './engine.js';
import { build, SET, parkH } from './world.js';
import { makeCast, CAST } from './cast.js';
import { POSE, mixPose, Stick, feel } from './stickman.js';

build();
const C = makeCast();
const qs = new URLSearchParams(location.search), mode = qs.get('mode') || 'story';
const S = SET.street[0], Pk = SET.park[0], Rm = SET.room[0];

const LIGHT = {
  street: { sunEl: 17, sunAz: -55, sunColor: '#ffc890', sunI: 3.6, top: '#4a74b0', hor: '#f0cfa8', gnd: '#5a5044', haze: 1, clouds: 0.45, fog: '#d8bfa0', fogDensity: 0.0075, exposure: 1.05, hemiI: 0.4, span: 40 },
  park: { sunEl: 42, sunAz: 35, sunColor: '#fff2dc', sunI: 3.4, top: '#3a6cb6', hor: '#cfe0ee', gnd: '#5a6040', haze: 0.6, clouds: 0.55, fog: '#c4d4e0', fogDensity: 0.006, exposure: 1.0, hemiI: 0.45, span: 40 },
  room: { sunEl: 24, sunAz: 200, sunColor: '#ffe2b8', sunI: 5, top: '#4a7ac0', hor: '#dfe8f0', gnd: '#6a6458', haze: 0.7, clouds: 0.4, exposure: 1.15, hemiI: 0.1, envI: 0.35, span: 12 },
};
const walkAt = (t, v, stride) => ((t * v) / stride) % 1; // gait phase from distance walked (v in m/frame, stride m per cycle)

// ---- shots: each returns camera + actor states for local frame t ----
const SHOTS = [
  { id: 'street', len: 105, light: { ...LIGHT.street, focus: [S + 2, 0, -4] },
    cam: [{ f: 0, pos: [S + 1.6, 1.4, 5.2], look: [S + 2.3, 1.1, -6], fov: 50 }, { f: 105, pos: [S + 1.9, 1.35, 4.4], look: [S + 2.4, 1.1, -6], fov: 48 }],
    actors: (t) => [['juan', { x: S + 0.1 + t * 0.03, z: -1.8, pose: POSE.walk(walkAt(t, 0.03, 1.3)), face: 1 }],
      ['ramon', { x: S + 5.1, z: -11, pose: t < 60 ? POSE.think(t) : POSE.point(t), face: -1, talk: t >= 60 }],
      ['kiko', { x: S + 4.3, z: -5, pose: t < 50 ? POSE.wave(t) : POSE.cheer(t), face: -1, expr: t < 50 ? null : 'surprised' }]] },
  { id: 'park', len: 105, light: { ...LIGHT.park, focus: [Pk, 0, -3] },
    cam: [{ f: 0, pos: [Pk + 1.4, 1.3, 5.6], look: [Pk - 0.4, 1.0, -4], fov: 46 }, { f: 105, pos: [Pk + 0.9, 1.3, 4.8], look: [Pk - 0.4, 1.0, -4], fov: 44 }],
    actors: (t) => [['maria', { x: Pk - 0.75, z: -2.2, pose: POSE.talk(t), face: 1, talk: t < 50 }],
      ['lolo', { x: Pk + 0.35, z: -2.5, pose: t < 50 ? POSE.stand(t) : POSE.point(t), face: -1, talk: t >= 50 }],
      ['kiko', { x: Pk - 6 + t * 0.085, z: -8, pose: POSE.run(walkAt(t, 0.085, 1.7)), face: 1 }]] },
  { id: 'room', len: 105, light: { ...LIGHT.room, focus: [Rm, 1, -1] },
    cam: [{ f: 0, pos: [Rm + 1.5, 1.45, 2.7], look: [Rm - 1.7, 0.9, -0.6], fov: 58 }, { f: 105, pos: [Rm + 1.2, 1.4, 2.4], look: [Rm - 1.7, 0.9, -0.6], fov: 56 }],
    actors: (t) => [['ana', { x: Rm - 2.05, z: 0.25, y: 0.14, pose: t < 55 ? POSE.sit(t) : mixPose(POSE.sit(t), { ...POSE.sit(t), shN: 120, elN: 30 + 25 * Math.sin(t * 0.45) }, clamp((t - 55) / 10)), face: 1 }],
      ['juan', { x: Rm - 0.75, z: -1.3, pose: t < 40 ? POSE.wave(t) : POSE.talk(t), face: -1, talk: t >= 40 }]] },
];
const starts = []; let tot = 0; for (const s of SHOTS) { starts.push(tot); tot += s.len; }

const shoot = (shot, t, f) => {
  const st = camFromKeys(shot.cam, t); setCam(st); setLight(shot.light);
  const on = new Set(); for (const [k, s] of shot.actors(t)) { C[k].update({ ...s, t: f }); on.add(k); }
  for (const k in C) if (!on.has(k)) C[k].update({ visible: false });
  render(f);
};

const lineup = (f) => { // all six on the crosswalk, landscape
  setLight({ ...LIGHT.street, sunEl: 26, sunAz: -35, focus: [S, 0, -2] });
  setCam({ pos: [S, 1.25, 6.2], look: [S, 0.95, -2], fov: 30 });
  const order = ['kiko', 'maria', 'juan', 'ramon', 'ana', 'lolo'];
  order.forEach((k, i) => C[k].update({ x: S - 3.1 + i * 1.24, z: -1.8, pose: { ...POSE.stand(f + i * 9), shN: 4, shF: -4 }, face: i < 3 ? 1 : -1, t: f }));
  render(f);
};
let extra = null;
const poses = (f) => { // Juan's action range in the park, landscape
  setLight({ ...LIGHT.park, sunEl: 35, focus: [Pk, 0, -2] }); setCam({ pos: [Pk, 1.15, 7.6], look: [Pk, 0.95, -2], fov: 30 });
  for (const k in C) C[k].update({ visible: false });
  const list = [POSE.walk(0.15), POSE.run(0.22), POSE.wave(10), POSE.point(), POSE.think(), POSE.cheer(6), POSE.jump(0.5)];
  if (!extra) extra = list.map(() => new Stick(CAST.juan));
  list.forEach((p, i) => extra[i].update({ x: Pk - 3.3 + i * 1.1, z: -1.8 - (i % 2) * 0.4, y: 0, pose: p, face: 1, t: f }));
  render(f);
};

const close = (f) => { // portraits: three at a time, camera at face height
  const i = +(qs.get('i') || 0), trio = i ? ['ramon', 'ana', 'lolo'] : ['kiko', 'maria', 'juan'];
  setLight({ ...LIGHT.park, sunEl: 30, sunAz: 20, focus: [Pk, 0, -2] }); setCam({ pos: [Pk, 1.25, 1.9], look: [Pk, 1.12, -2], fov: 34 });
  for (const k in C) C[k].update({ visible: false });
  trio.forEach((k, j) => C[k].update({ x: Pk - 1.0 + j * 1.0, z: -1.8, pose: POSE.stand(f + j * 9), face: j === 0 ? 1 : -1, t: f + 20 }));
  render(f);
};
// ---------------- EMOTION SHEET: three characters per frame, one emotion each ----------------
export const EMO_SHEET = [['happy', 'joy', 'laughing'], ['love', 'proud', 'determined'], ['sad', 'crying', 'tired'], ['angry', 'furious', 'disgusted'], ['surprised', 'shocked', 'scared'], ['worried', 'nervous', 'thinking']];
const emoSheet = (f) => { const i = +(qs.get('i') || 0), who = [['juan', 'maria', 'kiko'], ['ana', 'lolo', 'ramon'], ['maria', 'kiko', 'lolo'], ['ramon', 'juan', 'ana'], ['kiko', 'juan', 'maria'], ['ana', 'ramon', 'lolo']][i];
  setLight({ ...LIGHT.park, sunEl: 30, sunAz: 20, focus: [Pk, 0, -2] }); setCam({ pos: [Pk, 1.2, 1.6], look: [Pk, 1.1, -2], fov: 36 });
  for (const k in C) C[k].update({ visible: false });
  who.forEach((k, j) => { const emo = EMO_SHEET[i][j]; C[k].update({ x: Pk - 1.05 + j * 1.05, z: -1.8, pose: feel(emo, f), emo, face: 1, t: f }); });
  render(f);
};

// ---------------- STORY: emotion demo, the camera never stops and always frames the subject ----------------
const head = (key, x, z, extra = 0) => [x, C[key].def.h * 0.86 + extra, z];
const SCENES = [
  { id: 'surprise', len: 90, light: { ...LIGHT.street, focus: [S + 1, 0, -2] }, actors: (t) => { const x = S - 0.3 + Math.min(t, 55) * 0.032;
      return { cast: [['juan', { x, z: -1.8, pose: t < 55 ? POSE.walk(((t * 0.032) / 1.3) % 1) : feel('shocked', t), emo: t < 55 ? 'happy' : 'shocked', face: 1 }],
        ['ramon', { x: S + 4.6, z: -9, pose: POSE.walk(((t * 0.03) / 1.4) % 1), face: -1, emo: 'neutral' }]], cam: { target: head('juan', x, -1.8, -0.1), move: 'arcR+craneDown', dist: 3.1, height: 0.15, yaw: 12, fov: 42 } }; } },
  { id: 'comfort', len: 90, light: { ...LIGHT.park, focus: [Pk, 0, -2] }, actors: (t) => ({
      cast: [['maria', { x: Pk - 0.45, z: -2.2, pose: feel('crying', t), emo: 'crying', face: 1 }], ['lolo', { x: Pk + 0.45, z: -2.3, pose: t < 45 ? feel('worried', t) : POSE.talk(t), emo: t < 45 ? 'worried' : 'happy', talk: t >= 45, face: -1 }]],
      cam: { target: [Pk, 1.25, -2.25], move: 'orbit', swing: 18, dist: 3.4, height: 0.05, fov: 40 } }) },
  { id: 'joy', len: 90, light: { ...LIGHT.park, focus: [Pk + 1, 0, -5] }, actors: (t) => ({
      cast: [['kiko', { x: Pk + 1.4, z: -5, pose: t < 28 ? feel('surprised', t) : feel('joy', t), emo: t < 28 ? 'surprised' : 'joy', face: -1 }]],
      cam: { target: head('kiko', Pk + 1.4, -5, -0.05), move: 'craneUp+push', dist: 2.6, height: 0, crane: 1.0, yaw: -8, fov: 40 } }) },
  { id: 'angry', len: 90, light: { ...LIGHT.room, focus: [Rm, 1, -1] }, actors: (t) => ({
      cast: [['ramon', { x: Rm - 0.7, z: -1.1, pose: feel(t < 40 ? 'angry' : 'furious', t), emo: t < 40 ? 'angry' : 'furious', talk: t >= 40, face: 1 }], ['juan', { x: Rm + 0.35, z: -0.8, pose: feel('nervous', t), emo: 'nervous', face: -1 }]],
      cam: { target: head('ramon', Rm - 0.45, -1.0, -0.1), move: 'push+arcL', dist: 2.7, height: -0.35, swing: 24, yaw: 10, fov: 44 } }) },
  { id: 'kilig', len: 90, light: { ...LIGHT.room, focus: [Rm, 1, -1] }, actors: (t) => ({
      cast: [['ana', { x: Rm - 2.05, z: 0.25, y: 0.14, pose: POSE.sit(t), emo: t < 45 ? 'love' : 'embarrassed', face: 1 }]],
      cam: { target: [Rm - 2.0, 1.12, 0.25], move: 'arcR+craneDown', dist: 2.3, height: 0.1, yaw: 70, swing: 26, crane: 0.6, fov: 42 } }) },
  { id: 'finale', len: 105, light: { ...LIGHT.street, sunEl: 22, focus: [S, 0, -2] }, actors: (t) => {
      const order = [['kiko', 'joy'], ['maria', 'laughing'], ['juan', 'happy'], ['ramon', 'proud'], ['ana', 'joy'], ['lolo', 'laughing']];
      return { cast: order.map(([k, e], i) => [k, { x: S - 2.6 + i * 1.04, z: -1.8, pose: feel(e, t + i * 7), emo: e, face: i < 3 ? 1 : -1 }]),
        cam: { target: [S, 1.2, -1.8], move: 'arcL+craneUp', dist: 7.4, height: 0.1, swing: 20, crane: 1.4, fov: 40 } }; } },
];
const sStarts = []; let sTot = 0; for (const s of SCENES) { sStarts.push(sTot); sTot += s.len; }
const story = (f) => { let i = 0; while (i + 1 < SCENES.length && sStarts[i + 1] <= f) i++; const sc = SCENES[i], t = f - sStarts[i];
  const { cast, cam } = sc.actors(t); setCam(follow({ ...cam, t, len: sc.len, seed: i })); setLight(sc.light);
  const on = new Set(); for (const [k, st] of cast) { C[k].update({ ...st, t: f }); on.add(k); } for (const k in C) if (!on.has(k)) C[k].update({ visible: false });
  render(f); };

window.TOTAL = mode === 'story' ? sTot : tot;
window.renderFrame = (f) => {
  if (mode === 'lineup') return lineup(f), true;
  if (mode === 'poses') return poses(f), true;
  if (mode === 'close') return close(f), true;
  if (mode === 'emo') return emoSheet(f), true;
  if (mode === 'story') return story(f), true;
  let i = 0; while (i + 1 < SHOTS.length && starts[i + 1] <= f) i++;
  shoot(SHOTS[i], f - starts[i], f); return true;
};
window.ready = true;
