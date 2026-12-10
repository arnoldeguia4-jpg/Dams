// "Sobra Lang 'Yan": shots, cameras, 3D actors, props. Line frames come from timing.js (assemble.py), 30 fps.
import { ss, win, clamp, lerp, back } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const SPK = { 3: 'iba', 8: 'bata', 10: 'bata', 11: 'nena', 21: 'dams', 24: 'dams', 26: 'nenaOld', 28: 'dams' };
const talking = (who, f) => { for (const k in SPK) if (SPK[k] === who && f >= LT[k][0] && f <= LT[k][1]) return true; return false; };
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
/** camera in front of a point: P [x,y,z] (eye height), facing yaw ry (deg), distance d, orbit angle a (deg), height offset dh */
const fr = (P, ry, d, a = 0, dh = 0.05) => { const r = (ry + a) / D; return [P[0] + Math.sin(r) * d, P[1] + dh, P[2] + Math.cos(r) * d]; };
const C = (f, pos, look, fov = 36) => ({ f, pos, look, fov });
const SHOTS_ = [];
/** close-up that follows a character's head: camera direction yaw (deg, world), distance d0 -> d1 over the shot */
const TKS = (id, a, c, yaw, d0, d1, o = {}) => { const sh = { id, a, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.15), r = yaw / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const SH = (id, a, cam, o = {}) => SHOTS_.push({ id, a, cam, ...o });
// walking: position along a polyline with smooth start/stop; stride matched to distance (phase in cycles)
const path = (f, fa, fb, pts, strideM = 1.25) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  return { x: p[0], y: p[1], z: p[2], ry: face(a, b), mode: f > fa && f < fb ? 'walk' : 'stand', phase: s / strideM, moving: f > fa && f < fb };
};
const G = 0.15; // sidewalk / floor height
// fixed marks
const NENA_C = [0.15, G, 0.15], BENCH_PK = [3.3, 0.68, 2.6], KID = [1.6, G, 2.95];
const NENA_O = [0.75, G, 2.35];
const KID_B = [3.15, G, 3.05], NENA_F = [1.55, G, 1.75];
const N4 = [0.0, G, 2.0], DAMS_F = [0.8, G, 3.05];
const DSEAT = [-1.1, G, 1.68], TABLE_PK = [-1.1, 0.925, 2.18];
const IBA = { c: 'iba', x: -2.2, y: G, z: 3.1, ry: 70, mode: 'sit', seatH: 0.47 };

// ---------------- shots ----------------
// 1 — karinderya at night
SH('open', 0, [C(0, [0.6, 4.4, 14.5], [0.3, 2.3, 1.5], 42), C(A(2) - 8, [0.3, 2.5, 8.6], [0.3, 1.9, 1.5], 40)], { pots: 5 });
TKS('wrap', A(2) - 8, 'nena', 10, 1.25, 1.0, { up: 0.22, dy: -0.22, fov: 36 });
SH('place', at(2, 0.5), [C(at(2, 0.5), [1.6, 1.45, 6.2], [3.1, 0.95, 2.4], 38), C(A(3) - 8, [2.2, 1.2, 5.0], [3.2, 0.85, 2.5], 36)]);
TKS('laugh', A(3) - 6, 'iba', 60, 1.8, 1.5, { kicks: [[A(3) + 4, 0.02]], fov: 34 });
SH('ignore', A(4) - 6, [C(A(4) - 6, [1.0, 1.7, 7.4], [1.6, 1.2, 2.0], 40), C(A(5) - 10, [0.8, 1.6, 6.6], [1.2, 1.15, 1.8], 38)]);
// 2 — Dams
TKS('kidwalk', A(5) - 8, 'bata', 10, 2.6, 2.0, { dy: -0.35, fov: 40, k: 1 });
TKS('hungry', A(6) - 4, 'bata', -165, 1.4, 1.1, { pots: 5 });
SH('offer', A(7) - 4, [C(A(7) - 4, [1.6, 1.35, 5.2], [1.2, 1.05, 2.65], 36), C(A(8) - 6, [1.5, 1.3, 4.7], [1.2, 1.05, 2.65], 33)]);
TKS('proud', A(8) - 4, 'bata', -90, 1.5, 1.2);
SH('pkins', A(9) - 4, [C(A(9) - 4, [2.75, 1.05, 3.6], [3.3, 0.72, 2.6], 34), C(at(9, 0.5), [2.95, 0.95, 3.25], [3.3, 0.72, 2.6], 30)]);
TKS('kidthink', at(9, 0.5), 'bata', 70, 1.5, 1.25);
TKS('ask', A(10) - 4, 'bata', -150, 1.6, 1.3);
TKS('answer', A(11) - 4, 'nena', 75, 1.5, 1.2);
TKS('nightly', A(12) - 4, 'bata', 30, 2.6, 3.2, { dy: -0.4, fov: 40, k: 1 });
// 3 — the storm
SH('storm', A(13) - 6, [C(A(13) - 6, [0.5, 3.4, 12.5], [0.3, 1.9, 1.0], 42), C(A(14) - 8, [0.3, 2.1, 7.5], [0.2, 1.5, 1.0], 38)], { storm: 1, pots: 1 });
TKS('onepot', A(14) - 4, 'nena', 10, 1.3, 1.05, { storm: 1, pots: 1, up: 0.25, dy: -0.25, fov: 36 });
SH('rainpk', at(14, 0.48), [C(at(14, 0.48), [1.7, 1.5, 6.4], [3.1, 1.1, 2.5], 38), C(A(15) - 6, [2.1, 1.3, 5.4], [3.2, 1.0, 2.5], 36)], { storm: 1, pots: 1 });
TKS('wait', A(15) - 4, 'nena', 25, 1.5, 1.25, { storm: 1, pots: 1 });
SH('empty', at(15, 0.46), [C(at(15, 0.46), [2.6, 1.0, 1.6], [0.0, 1.0, 7.0], 42), C(A(16) - 6, [2.7, 1.0, 1.9], [0.5, 1.0, 7.0], 40)], { storm: 1, pots: 1 });
SH('alone', A(16) - 4, [C(A(16) - 4, [2.7, 1.1, 3.9], [3.3, 0.72, 2.6], 36), C(A(17) - 12, [3.05, 0.86, 3.05], [3.3, 0.72, 2.6], 30)], { storm: 1, pots: 1 });
// 4 — fifteen years later
TKS('old', A(17) - 12, 'nenaOld', -40, 2.2, 1.8, { later: 1, pots: 2, dy: -0.3, fov: 38, k: 1 });
SH('remata', A(18) - 4, [C(A(18) - 4, [3.2, 1.75, 4.8], [3.4, 1.75, 1.76], 40), C(at(18, 0.5), [3.3, 1.75, 4.3], [3.4, 1.75, 1.76], 40)], { later: 1, pots: 2 });
TKS('worry', at(18, 0.5), 'nenaOld', 45, 1.5, 1.25, { later: 1, pots: 2 });
SH('car', A(19) - 4, [C(A(19) - 4, [-1.6, 0.55, 4.6], [3.0, 0.8, 6.6], 44), C(A(20) - 6, [-1.2, 0.6, 4.4], [1.8, 0.85, 6.4], 42)], { later: 1, pots: 2, kicks: [[at(19, 0.75), 0.015]] });
TKS('enter', A(20) - 4, 'dams', -150, 3.0, 2.0, { later: 1, pots: 2, dy: -0.45, up: -0.35, fov: 40, k: 1 });
TKS('tira', A(21) - 6, 'dams', -165, 1.6, 1.3, { later: 1, pots: 2 });
TKS('freeze', A(22) - 4, 'nenaOld', 55, 1.4, 1.0, { later: 1, pots: 2, kicks: [[A(22) + 2, 0.02]] });
SH('wrist', at(22, 0.37), [C(at(22, 0.37), [0, 1, 0], [0, 1, 0], 30)], { later: 1, pots: 2, track: (f) => ({ c: 'dams', part: 'hand', side: 1, lo: [0, 0.03, 0], off: [-0.5 + 0.1 * win(f, at(22, 0.37), A(23)), 0.12, -0.7 + 0.12 * win(f, at(22, 0.37), A(23))], fov: 32 }) });
TKS('opens', A(23) - 4, 'dams', 0, 1.5, 1.25, { later: 1, pots: 2, up: 0.12, dy: -0.15 });
SH('food', at(23, 0.31), [C(at(23, 0.31), [-1.05, 1.5, 2.85], [-1.1, 0.93, 2.18], 34), C(A(24) - 6, [-1.07, 1.4, 2.7], [-1.1, 0.93, 2.18], 30)], { later: 1, pots: 2, steam: 1 });
TKS('cry', A(24) - 4, 'dams', 0, 1.35, 1.1, { later: 1, pots: 2 });
SH('env', A(25) - 4, [C(A(25) - 4, [-0.55, 1.5, 3.0], [-0.8, 0.93, 2.25], 36), C(at(25, 0.45), [-0.6, 1.4, 2.85], [-0.75, 0.93, 2.3], 32)], { later: 1, pots: 2 });
SH('envtwo', at(25, 0.46), [C(at(25, 0.46), [-3.6, 1.6, 4.5], [-0.75, 1.1, 1.95], 40), C(A(26) - 6, [-3.3, 1.55, 4.2], [-0.75, 1.1, 1.95], 38)], { later: 1, pots: 2 });
TKS('limos', A(26) - 4, 'nenaOld', -60, 1.5, 1.2, { later: 1, pots: 2 });
TKS('smile', A(27) - 4, 'dams', 10, 1.4, 1.15, { later: 1, pots: 2 });
SH('sobra', A(28) - 4, [C(A(28) - 4, [-3.6, 1.6, 4.5], [-0.75, 1.1, 1.95], 40), C(at(28, 0.6), [-3.3, 1.55, 4.2], [-0.75, 1.1, 1.95], 38)], { later: 1, pots: 2 });
TKS('sobra2', at(28, 0.6), 'nenaOld', -60, 1.5, 1.25, { later: 1, pots: 2 });
// 5 — the lesson
SH('warm', A(29) - 8, [C(A(29) - 8, [-3.3, 1.55, 4.2], [-0.75, 1.1, 1.95], 38), C(A(30) - 6, [-3.2, 2.1, 5.6], [-0.6, 1.3, 2.0], 40)], { later: 1, pots: 5, bright: 1 });
SH('end', A(30) - 6, [C(A(30) - 6, [-0.2, 1.9, 6.8], [-0.4, 1.4, 2.4], 40), C(TOTAL - 1, [1.0, 5.4, 14.5], [0.6, 3.0, 1.0], 44)], { later: 1, pots: 5, bright: 1 });

SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; s.light = s.storm ? 'storm' : 'street'; s.at = [0.5, 0, 2.5]; s.span = 9; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(5) - 8, 'whip'], [A(13) - 6, 'zoom'], [A(17) - 12, 'iris'], [A(19) - 4, 'whip'], [A(29) - 8, 'zoom'], [at(22, 0.37), 'punch'], [at(28, 0.15), 'punch']];
export const lookAt = (f) => ({ flash: Math.max(0, 1 - Math.abs(f - (A(13) - 6)) / 6) * 0.6 });
export const worldAt = (f) => {
  const S = shotAt(f), later = !!S.later;
  const kidGone = f > A(15);
  return {
    rain: S.storm ? 1 : 0, wet: S.storm ? 0.45 : later ? 0.1 : 0.12, pots: S.pots ?? 5,
    // packet on the bench: placed in line 2, taken in line 10; placed again in the storm; final shot has a new one
    packet: (f >= at(2, 0.78) && f < A(10) - 4) || (f >= at(14, 0.8) && f < A(17) - 12) || f >= A(30),
    car: later && f >= A(19), carX: lerp(12, 1.5, ss(win(f, A(19), at(19, 0.78)))), notice: later && f < A(29),
    lamp: S.storm ? 1.8 : later ? (S.bright ? lerp(1.6, 3.0, win(f, A(29), A(30))) : 1.6) : 2.6,
    steam: null,
  };
};

// ---------------- actors ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, L = [];
  const add = (o) => (L.push(o), o);
  const T = (c) => talking(c, f);
  // scene 1–2: young Nena + kid + tambay
  if (['open', 'wrap', 'place', 'laugh', 'ignore'].includes(id)) {
    add({ ...IBA, ex: f >= A(3) - 8 && f < A(5) ? 'laugh' : 'grin', talk: T('iba'), armR: f >= A(3) && f < A(4) ? 'point' : 'relax', armL: 'relax', head: [f >= A(3) ? 25 : 10, 0, 0], seed: 5 });
    if (id === 'open') add({ c: 'nena', x: NENA_C[0], y: G, z: NENA_C[2], ry: 0, armR: 'counter', armL: 'counter', ex: 'smile', seed: 3, head: [8 * Math.sin(f * 0.04), -10, 0] });
    if (id === 'wrap') { add({ c: 'nena', x: NENA_C[0], y: G, z: NENA_C[2], ry: 0, armR: 'hold', armL: 'hold', ex: 'smile', seed: 3, head: [0, -22, 0], gaze: [0, -0.6] });
      add({ p: 'pk', on: 'nena', part: 'hand', side: 1, off: [-0.1, -0.02, 0.06], ry: 10 * Math.sin(f * 0.1) }); }
    if (id === 'place' || id === 'laugh' || id === 'ignore') {
      let n;
      if (f < at(2, 0.78)) { n = path(f, at(2, 0.5), at(2, 0.7), [[2.1, G, 1.7], [3.25, G, 2.15]], 1.2); n.ry = f > at(2, 0.69) ? 0 : n.ry; }
      else if (f < A(4)) n = { x: 3.25, y: G, z: 2.15, ry: f < A(3) ? 0 : -70, mode: 'stand' };
      else n = path(f, A(4), A(4) + 100, [[3.25, G, 2.15], [2.4, G, 1.9], [1.7, G, 1.55]], 1.2);
      const bend = id === 'place' ? clamp(1 - Math.abs(f - at(2, 0.76)) / 18) : 0;
      add({ c: 'nena', ...n, armR: f < at(2, 0.78) ? (bend > 0.2 ? 'reach' : 'hold') : undefined, armL: n.mode === 'walk' ? undefined : 'relax', bow: bend * 0.45, ex: f >= A(3) + 20 ? 'smile' : 'warm', seed: 3, head: [f >= A(3) && f < A(4) ? -20 : 0, bend * 15, 0] });
      if (f < at(2, 0.78)) add({ p: 'pk', on: 'nena', part: 'hand', side: 1, off: [0, -0.07, 0.04] });
    }
    return L;
  }
  if (['kidwalk', 'hungry', 'offer', 'proud', 'pkins', 'kidthink', 'ask', 'answer', 'nightly'].includes(id)) {
    // kid
    let k;
    if (id === 'kidwalk') { k = path(f, A(5) - 8, at(5, 0.82), [[-7.0, G, 3.2], [0.6, G, 3.25], [KID[0], G, KID[2]]], 1.0); if (f > at(5, 0.82)) k.ry = lerp(90, 20, ss(win(f, at(5, 0.82), at(5, 0.92)))); }
    else if (id === 'ask' || (id === 'kidthink' && f > A(10) - 40)) k = path(f, A(10) - 40, A(10) - 5, [KID, [KID_B[0], G, KID_B[2]]], 1.0);
    else if (id === 'pkins') k = { x: KID[0], y: G, z: KID[2], ry: -140, mode: 'stand' };
    else if (id === 'answer') k = { x: KID_B[0], y: G, z: KID_B[2], ry: -125, mode: 'stand' };
    else if (id === 'nightly') k = path(f, A(12) - 4, A(13) - 6, [[KID_B[0], G, KID_B[2]], [4.4, G, 3.4], [7.0, G, 3.5]], 1.0);
    else k = { x: KID[0], y: G, z: KID[2], ry: id === 'kidthink' ? 75 : -120, mode: 'stand' };
    const hasPk = f >= A(10) - 4;
    const kid = { c: 'bata', ...k, seed: 7, ex: 'neutral' };
    if (id === 'kidwalk') { kid.armR = undefined; kid.ex = f > at(5, 0.85) ? 'smile' : 'neutral'; kid.head = f > at(5, 0.85) ? [0, 0, 6] : [0, 0, 0]; }
    if (id === 'hungry') { kid.ex = 'hungry'; kid.ry = -170; kid.armL = 'chest'; kid.gaze = [0.1, -0.35]; kid.head = [0, -8, 0]; }
    if (id === 'offer') { kid.ex = f < A(7) + 50 ? 'shock' : 'shy'; kid.head = [0, -5, 0]; }
    if (id === 'proud') { kid.ex = 'proud'; kid.armR = 'chest'; kid.bow = clamp(1 - Math.abs(f - (A(8) + 20)) / 14) * 0.3; kid.head = [8 * Math.sin((f - A(8)) * 0.25) * win(f, at(8, 0.25), at(8, 0.5)) * (1 - win(f, at(8, 0.6), at(8, 0.7))), 0, 0]; kid.talk = T('bata'); }
    if (id === 'kidthink') { kid.ex = 'hungry'; kid.gaze = [0.3, -0.2]; kid.head = [5, -5, 4]; }
    if (id === 'ask' && f > A(10) - 8) kid.ry = lerp(kid.ry, -125, ss(win(f, A(10) - 8, A(10) + 6)));
    if (id === 'ask') { kid.ex = 'shy'; kid.talk = T('bata'); kid.armR = 'hold'; kid.armL = 'hold'; kid.head = [-15, 0, 6]; }
    if (id === 'answer') { kid.ex = f > at(11, 0.6) ? 'grin' : 'shy'; kid.armR = 'hold'; kid.armL = 'hold'; kid.bow = f > at(11, 0.75) ? 0.25 * clamp(1 - Math.abs(f - at(11, 0.82)) / 14) : 0; }
    if (id === 'nightly') { kid.ex = 'grin'; kid.armR = 'hold'; kid.armL = k.moving ? undefined : 'hold'; }
    add(kid);
    if (hasPk) add({ p: 'pk', on: 'bata', part: 'hand', side: 1, off: [-0.06, -0.07, 0.06], ry: 20 });
    // Nena
    let n = null;
    if (id === 'hungry') n = null;
    else if (id === 'offer' || id === 'proud') n = { x: NENA_O[0], y: G, z: NENA_O[2], ry: id === 'kidthink' ? 110 : 60, armR: f > A(7) + 6 && f < A(8) + 6 ? 'offer' : f >= A(8) + 6 && f < A(9) ? 'hold' : 'relax', armMix: id === 'offer' ? ss(win(f, A(7) + 6, A(7) + 26)) : undefined, ex: id === 'proud' && f > at(8, 0.6) ? 'warm' : 'smile' };
    else if (id === 'ask' || id === 'answer' || id === 'nightly' || id === 'pkins') n = { x: NENA_F[0], y: G, z: NENA_F[2], ry: 55, ex: id === 'answer' ? 'grin' : 'smile', armR: id === 'answer' ? (f < at(11, 0.6) ? 'shake' : 'open') : id === 'nightly' ? 'chest' : 'relax', armL: id === 'answer' && f > at(11, 0.6) ? 'open' : 'relax', talk: T('nena'), head: id === 'nightly' ? [35, 0, 5] : [0, 0, 0] };
    if (n) add({ c: 'nena', ...n, mode: 'stand', seed: 3 });
    if (id === 'offer' || id === 'proud') if (f > A(7) + 6 && f < A(9)) add({ p: 'plate', on: 'nena', part: 'hand', side: 1, off: [0, -0.02, 0.04] });
    if (id === 'nightly') add({ ...IBA, ex: 'smile', head: [0, 0, 0], seed: 5 });
    return L;
  }
  if (['storm', 'onepot', 'rainpk', 'wait', 'empty', 'alone'].includes(id)) {
    if (id === 'storm' || id === 'onepot') add({ c: 'nena', x: NENA_C[0], y: G, z: NENA_C[2], ry: 0, armR: id === 'onepot' ? 'hold' : 'counter', armL: 'counter', ex: 'sad', seed: 3, head: [0, id === 'onepot' ? -18 : -5, 0] });
    if (id === 'rainpk') { const n = path(f, at(14, 0.48), at(14, 0.72), [[2.1, G, 1.7], [3.25, G, 2.15]], 1.1); if (f > at(14, 0.71)) n.ry = 0;
      const bend = clamp(1 - Math.abs(f - at(14, 0.79)) / 16);
      add({ c: 'nena', ...n, armR: f < at(14, 0.8) ? (bend > 0.2 ? 'reach' : 'hold') : 'relax', armL: 'holdHi', bow: bend * 0.35, ex: 'sad', seed: 3 });
      add({ p: 'umb', on: 'nena', part: 'hand', side: -1, off: [0, -0.35, 0] });
      if (f < at(14, 0.8)) add({ p: 'pk', on: 'nena', part: 'hand', side: 1, off: [0, -0.07, 0.04] }); }
    if (id === 'wait') add({ c: 'nena', x: NENA_F[0], y: G, z: NENA_F[2], ry: 20, armR: 'chest', armL: 'relax', ex: 'sad', seed: 3, head: [15 * Math.sin(f * 0.03), 0, 0], gaze: [0.3 * Math.sin(f * 0.04), 0] });
    if (id === 'empty') add({ c: 'nena', x: NENA_F[0], y: G, z: NENA_F[2], ry: 20, armR: 'chest', ex: 'sad', seed: 3 });
    return L;
  }
  // scene 4–5: grown-up Dams + old Nena
  if (id === 'old') add({ c: 'nenaOld', x: -0.2, y: G, z: 2.35, ry: -90, armR: 'wipe', armL: 'counter', bow: 0.2, ex: 'sad', seed: 3, head: [0, -15, 0] });
  if (id === 'remata' || id === 'worry' || id === 'car') add({ c: 'nenaOld', x: N4[0], y: G, z: N4[2], ry: id === 'car' ? 40 : 20, armR: 'chest', armL: 'relax', ex: 'sad', seed: 3, head: id === 'worry' ? [25, -5, 0] : [0, 0, 0], gaze: id === 'worry' ? [0.6, 0] : [0, 0] });
  if (id === 'car' && f > at(19, 0.85)) add({ c: 'dams', x: 2.3, y: 0, z: 5.7, ry: -150, seed: 2, ex: 'neutral' });
  if (id === 'enter') { add({ c: 'dams', ...path(f, A(20) - 4, at(20, 0.9), [[2.3, 0, 5.7], [1.6, 0.06, 4.1], [DAMS_F[0], G, DAMS_F[2]]], 1.4), seed: 2, ex: 'neutral' });
    add({ c: 'nenaOld', x: N4[0], y: G, z: N4[2], ry: 37, armR: 'chest', ex: 'shock', seed: 3 }); }
  if (['tira', 'freeze', 'wrist'].includes(id)) {
    add({ c: 'dams', x: DAMS_F[0], y: G, z: DAMS_F[2], ry: -143, seed: 2, ex: id === 'tira' ? 'warm' : 'smile', talk: T('dams'), armR: id === 'wrist' ? 'offer' : 'relax', armMix: id === 'wrist' ? 0.6 : undefined, armL: 'relax', head: [0, -5, 0] });
    add({ c: 'nenaOld', x: N4[0], y: G, z: N4[2], ry: 37, armR: id === 'freeze' ? 'mouth' : 'chest', ex: id === 'tira' ? 'sad' : 'shock', seed: 3, gaze: id === 'wrist' ? [0.2, -0.5] : [0, 0] });
  }
  if (['opens', 'food', 'cry', 'env', 'envtwo', 'limos', 'smile', 'sobra', 'sobra2', 'warm', 'end'].includes(id)) {
    const d = { c: 'dams', x: DSEAT[0], y: G, z: DSEAT[2], ry: 0, mode: 'sit', seatH: 0.47, seed: 2, talk: T('dams'), ex: 'warm', armL: 'counter', armR: 'counter' };
    if (id === 'opens') { d.ex = 'neutral'; d.head = [0, -25, 0]; d.gaze = [0, -0.6]; d.armR = 'counter'; d.armL = 'counter'; }
    if (id === 'food') d.ex = 'moved';
    if (id === 'cry') { d.ex = 'moved'; d.armR = f > at(24, 0.6) ? 'chest' : 'counter'; }
    if (id === 'env' || id === 'envtwo') { d.ex = 'warm'; d.armR = 'reach'; d.armMix = 0.6; }
    if (id === 'smile') { d.ex = 'grin'; d.head = [0, 0, 6]; }
    if (id === 'sobra' || id === 'sobra2') { d.ex = 'warm'; d.armR = 'open'; d.armL = 'counter'; d.head = [25, 0, 0]; }
    if (id === 'warm' || id === 'end') { d.ex = 'laugh'; d.armR = 'open'; d.head = [30, 0, 0]; }
    if (id === 'cry' || id === 'smile' || id === 'opens' || id === 'food') d.head = d.head || [0, -6, 0];
    add(d);
    const n = { c: 'nenaOld', x: -0.05, y: G, z: 2.05, ry: -95, seed: 3, talk: T('nenaOld'), ex: 'moved', armR: 'chest', armL: 'relax' };
    if (id === 'opens' || id === 'food') { n.ex = 'shock'; n.armR = 'mouth'; }
    if (id === 'limos') { n.ex = 'cry'; n.armR = 'shake'; n.head = [14 * Math.sin((f - A(26)) * 0.3) * win(f, A(26), A(26) + 10), 0, 0]; }
    if (id === 'sobra2') { n.ex = f > at(28, 0.85) ? 'laugh' : 'cry'; n.armR = 'mouth'; }
    if (id === 'warm' || id === 'end') { n.ex = 'laugh'; n.armR = 'chest'; n.armL = 'open'; n.head = [0, 0, -8]; }
    add(n);
    // packet / envelope on the table
    if (id === 'opens' && f < at(23, 0.2)) add({ p: 'pk2', at: TABLE_PK, ry: 20 });
    if (f >= at(23, 0.2) && !['warm', 'end'].includes(id)) add({ p: 'open', at: [-1.1, 0.925, 2.18] });
    if (['warm', 'end'].includes(id)) add({ p: 'open', at: [-1.1, 0.925, 2.18] });
    if (f >= A(25)) { const t = ss(win(f, at(25, 0.15), at(25, 0.42))); add({ p: 'env', at: [lerp(-0.95, -0.55, t), 0.925, lerp(1.98, 2.42, t)], ry: 20 }); }
  }
  return L;
};
