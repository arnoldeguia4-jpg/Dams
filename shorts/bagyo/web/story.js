// "Ako ang Bagyo": music video. Shots keyed to the song's sections (seconds), 30 fps.
import { ss, win, clamp, lerp } from './engine.js';
import { TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const F = (s) => Math.round(s * 30);
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const C = (s, pos, look, fov = 38) => ({ f: F(s), pos, look, fov });
const RM = X.room, ST = X.street, HS = X.house, RF = X.roof;
const SHOTS_ = [];
const SH = (id, s, set, light, cam, o = {}) => SHOTS_.push({ id, a: F(s), set, light, cam, ...o });
const TKS = (id, s, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a: F(s), set, light, cam: [C(s, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = yaw / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const path = (f, fa, fb, pts, strideM = 1.2) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), mode: f > fa && f < fb ? 'walk' : 'stand', phase: s / strideM, moving: f > fa && f < fb };
};
const G = 0.15;
const PARA = [RF, 0, -2.9];

// ===== intro: the rooftop, clouds gathering (0–26) =====
SH('r_open', 0, 'roof', 'gloom', [C(0, [RF + 2.6, 3.4, 4.6], [RF, 1.3, -8], 44), C(8, [RF + 1.3, 2.0, 1.4], [RF, 1.3, -8], 42)], { wind: 0.3 });
TKS('r_face', 8, 'roof', 'gloom', 'damsH', 180, 1.5, 1.2, { wind: 0.35 });
SH('r_city', 15, 'roof', 'gloom', [C(15, [RF + 0.45, 1.65, -0.1], [RF - 0.2, 2.0, -14], 46), C(20, [RF + 0.4, 1.6, -0.6], [RF - 0.2, 2.1, -14], 44)], { wind: 0.45 });
TKS('r_drop', 20, 'roof', 'gloom', 'damsH', 150, 1.3, 1.05, { wind: 0.5, rain: 0.25 });
// ===== verse 1: the day she spun him around (26–37) =====
const SPC = [ST + 0.3, G, -2.5];
SH('st_spin', 26, 'street', 'day', [C(26, [ST + 0.3, 1.55, 1.4], [ST + 0.3, 1.1, -2.5], 40), C(32, [ST + 0.3, 1.45, 0.6], [ST + 0.3, 1.15, -2.5], 38)]);
TKS('st_dizzy', 32, 'street', 'day', 'damsH', 55, 1.45, 1.2);
// ===== pre-chorus: alone in the room (37–55) =====
SH('rm_cry', 37, 'room', 'night', [C(37, [RM + 1.4, 1.5, 1.7], [RM + 0.3, 0.95, -0.75], 40), C(42, [RM + 1.0, 1.35, 1.1], [RM + 0.3, 0.95, -0.75], 38)]);
TKS('rm_tears', 42, 'room', 'night', 'damsH', 15, 1.3, 1.05);
TKS('rm_rise', 48, 'room', 'night', 'damsH', 10, 1.6, 1.15, { up: -0.3, dy: 0.02, kicks: [[F(50.5), 0.02]] });
// ===== chorus 1: the storm (55–86) =====
SH('r_storm', 55, 'roof', 'storm', [C(55, [RF + 0.4, 0.6, 2.4], [RF, 1.6, -3], 46), C(62, [RF + 0.3, 0.75, 0.9], [RF, 1.6, -3], 42)], { wind: 1, rain: 1, kicks: [[F(55.5), 0.025]] });
SH('h_couple', 62, 'house', 'night', [C(62, [HS - 1.0, 1.5, 3.2], [HS - 1.0, 0.95, 0.1], 42), C(68, [HS - 1.0, 1.4, 2.7], [HS - 1.0, 0.95, 0.1], 40)]);
TKS('r_whisper', 68, 'roof', 'storm', 'damsH', 15, 1.3, 1.05, { wind: 1, rain: 1 });
SH('r_yero', 74, 'roof', 'storm', [C(74, [RF - 1.0, 1.3, 3.4], [RF + 0.2, 1.6, -2.5], 46), C(81, [RF - 0.8, 1.2, 2.8], [RF + 0.2, 1.6, -2.5], 44)], { wind: 1, rain: 1, yero: 1 });
SH('h_flick', 81, 'house', 'night', [C(81, [HS - 1.0, 1.45, 2.9], [HS - 1.0, 0.95, 0.1], 42), C(86, [HS - 1.0, 1.35, 2.4], [HS - 1.0, 1.0, 0.1], 40)], { flicker: 1 });
SH('r_sit', 86, 'roof', 'storm', [C(86, [RF + 3.6, 1.5, -0.3], [RF + 1.5, 1.1, -3.2], 40), C(92, [RF + 3.1, 1.4, -0.8], [RF + 1.5, 1.1, -3.2], 38)], { wind: 0.4, rain: 0.45 });
// ===== verse 2: the hidden photo (92–113) =====
SH('h_visit', 92, 'house', 'gloom', [C(92, [HS + 0.8, 1.5, 2.9], [HS + 0.5, 1.0, -0.2], 42), C(97, [HS + 0.7, 1.45, 2.4], [HS + 0.5, 1.0, -0.1], 40)], { houseDay: 1 });
SH('h_frame', 97, 'house', 'gloom', [C(97, [HS - 1.45, 1.25, -0.95], [HS + 0.35, 0.85, 0.25], 44), C(101, [HS - 1.3, 1.2, -0.85], [HS + 0.35, 0.85, 0.25], 40)], { houseDay: 1 });
SH('h_hand', 101, 'house', 'gloom', [C(101, [HS + 0.65, 1.5, 3.1], [HS + 0.65, 1.15, 0.4], 40), C(106, [HS + 0.65, 1.45, 2.6], [HS + 0.65, 1.15, 0.4], 38)], { houseDay: 1 });
TKS('h_hope', 106, 'house', 'gloom', 'damsH', -150, 1.3, 1.05, { houseDay: 1 });
// ===== pre-chorus 2: walking out into the rain (113–120) =====
SH('st_walk', 113, 'street', 'gloom', [C(113, [0, 1, 0], [0, 1, 0], 40)], { rain: 0.35, track: (f) => ({ c: 'damsH', part: 'spine', lo: [0, 0.25, 0], off: [-1.6, 0.35, 2.6], fov: 40 }) });
// ===== chorus 2: the umbrella across the road (120–150) =====
const DST = [ST - 1.0, G, -2.2];
SH('st_rain', 120, 'street', 'storm', [C(120, [ST + 0.2, 1.9, 5.3], [ST - 0.8, 1.1, -2.2], 46), C(128, [ST + 0.0, 1.85, 5.2], [ST - 0.9, 1.1, -2.2], 44)], { rain: 1, kicks: [[F(121), 0.015]] });
SH('st_couple', 128, 'street', 'storm', [C(128, [0, 1, 0], [0, 1, 0], 36)], { rain: 1, track: (f) => ({ c: 'mara', part: 'head', lo: [0, -0.1, 0], off: [-2.0, 0.1, 1.2], fov: 38 }) });
TKS('st_dams', 134, 'street', 'storm', 'damsH', 15, 1.3, 1.05, { rain: 1 });
SH('r_yero2', 141, 'roof', 'storm', [C(141, [RF + 1.0, 1.3, 3.2], [RF - 0.2, 1.6, -2.5], 46), C(150, [RF + 0.8, 1.2, 2.6], [RF - 0.2, 1.6, -2.5], 44)], { wind: 1, rain: 1, yero: 1 });
// ===== bridge (150–180) =====
SH('r_dark', 150, 'roof', 'storm', [C(150, [RF + 1.3, 1.3, 0.9], [RF, 1.0, -1.5], 40), C(158, [RF + 0.9, 1.2, 0.3], [RF, 1.0, -1.5], 36)], { wind: 1, rain: 1 });
SH('r_sky2', 158, 'roof', 'storm', [C(158, [RF + 0.4, 0.5, 0.3], [RF - 0.2, 3.5, -10], 50), C(166, [RF + 0.3, 0.45, 0.0], [RF - 0.2, 3.8, -10], 48)], { wind: 1, rain: 1 });
SH('h_walls', 166, 'house', 'night', [C(166, [HS - 1.0, 1.3, 2.1], [HS - 1.0, 0.95, 0.1], 40), C(171, [HS - 1.0, 1.2, 1.6], [HS - 1.0, 1.0, 0.1], 36)], { flicker: 1, kicks: [[F(166.3), 0.02], [F(168.5), 0.02]] });
TKS('r_scream', 171, 'roof', 'storm', 'damsH', 5, 1.7, 1.2, { wind: 1, rain: 1, up: -0.35, dy: 0.05, kicks: [[F(172), 0.03]] });
// ===== rap: everyone leaves (180–231) =====
const CURB = [ST + 0.5, 0, -1.55];
SH('st_pass', 180, 'street', 'storm', [C(180, [ST + 0.5, 0.95, 1.5], [ST + 0.5, 0.75, -1.8], 40), C(192, [ST + 0.5, 0.9, 0.8], [ST + 0.5, 0.75, -1.8], 38)], { rain: 0.8 });
SH('st_alone', 192, 'street', 'storm', [C(192, [ST + 0.5, 4.5, 2.6], [ST + 0.5, 0.3, -1.6], 44), C(203, [ST + 0.5, 6.8, 4.2], [ST + 0.5, 0.3, -1.6], 46)], { rain: 0.8 });
SH('rm_try', 203, 'room', 'night', [C(203, [RM + 1.3, 1.5, 1.5], [RM + 0.3, 0.9, -0.7], 40), C(208, [RM + 0.8, 1.2, 0.4], [RM + 0.3, 0.8, -0.5], 36)], { letter: 1 });
TKS('rm_write', 208, 'room', 'night', 'damsH', -20, 1.3, 1.05, { letter: 1 });
TKS('rm_wound', 213, 'room', 'night', 'damsH', 15, 1.2, 1.0, { letter: 1 });
SH('rm_window', 219, 'room', 'night', [C(219, [RM + 0.15, 1.55, 0.8], [RM + 0.7, 1.5, -1.52], 42), C(231, [RM + 0.4, 1.55, 0.1], [RM + 0.7, 1.5, -1.52], 38)], { kicks: [[F(224), 0.02]] });
// ===== the storm passes (231–277) =====
SH('r_calm', 231, 'roof', 'gloom', [C(231, [RF + 1.5, 2.0, 1.5], [RF - 0.5, 1.5, -15], 46), C(234, [RF + 1.5, 2.0, 1.4], [RF - 0.5, 1.6, -15], 46)], { wind: 0.2 });
SH('r_dawn', 234, 'roof', 'dawn', [C(234, [RF + 1.5, 1.9, 1.5], [RF - 0.5, 4.5, -15], 48), C(242, [RF + 1.0, 1.8, 0.2], [RF - 0.5, 4.5, -15], 46)], { rainbow: 1, fx: { warm: 0.25, bloom: 0.4 } });
TKS('r_letgo', 242, 'roof', 'dawn', 'damsH', 160, 1.3, 1.1, { rainbow: 1, fx: { warm: 0.25 } });
SH('st_happy', 248, 'street', 'day', [C(248, [0, 1, 0], [0, 1, 0], 42)], { fx: { warm: 0.2 }, track: (f) => ({ c: 'leo', part: 'spine', lo: [0, 0.1, 0.2], off: [-0.6, 2.6, 3.4], fov: 42 }) });
TKS('r_smile', 254, 'roof', 'dawn', 'damsH', 165, 1.3, 1.1, { rainbow: 1, fx: { warm: 0.25 } });
SH('r_walk', 260, 'roof', 'dawn', [C(260, [0, 1, 0], [0, 1, 0], 40)], { rainbow: 1, fx: { warm: 0.28, bloom: 0.4 }, track: (f) => ({ c: 'damsH', part: 'spine', lo: [0, 0.3, 0], off: [-1.7, 0.35, 1.2], fov: 40 }) });
SH('r_end', 268, 'roof', 'dawn', [C(268, [RF + 1.0, 2.0, 2.0], [RF - 2, 2.5, -10], 46), C(277.3, [RF + 1.5, 5.0, 4.0], [RF - 2, 10, -40], 48)], { rainbow: 1, fx: { warm: 0.28, bloom: 0.45 } });

const LSPAN = { room: [[RM, 0, 0], 5], house: [[HS, 0, 0], 5], street: [[ST, 0, 0], 12], roof: [[RF, 0, 0], 9] };
const RAINX = { street: ST, roof: RF };
SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; s.at = LSPAN[s.set][0]; s.span = LSPAN[s.set][1]; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[F(26), 'whip'], [F(37), 'zoom'], [F(55), 'punch'], [F(92), 'iris'], [F(120), 'punch'], [F(150), 'zoom'], [F(180), 'whip'], [F(234), 'iris']];
const BOLTS = [50.5, 55.5, 62.5, 70, 77.2, 121, 128.2, 135.5, 143, 150.5, 158, 160.5, 163, 166.3, 168.5, 172, 186, 199, 224, 231.4].map(F);
const bolt = (f) => BOLTS.reduce((m, b) => Math.max(m, f >= b ? Math.exp(-(f - b) / 3) * (1 - (f - b === 1 ? 0.6 : 0)) : 0), 0);
export const lookAt = (f) => { const S = shotAt(f); const lit = S.set === 'roof' || S.set === 'street' || S.set === 'room'; return { flash: lit && S.light !== 'day' && S.light !== 'dawn' ? bolt(f) * 0.5 : 0, fade: clamp((f - F(274.5)) / 80) }; };

// ---- flying yero sheets ----
const yeroAt = (f, S) => { if (!S.yero) return null; const out = [];
  for (let i = 0; i < 4; i++) { const t = ((f - S.a) / 70 - i * 0.55); const tt = t - Math.floor(t); if (t < 0) { out.push(null); continue; }
    const dir = i % 2 ? 1 : -1; out.push([RF + dir * lerp(-9, 9, tt), 1.4 + i * 0.5 + 1.2 * Math.sin(tt * 3.1) , -1.2 - i * 0.9, tt * 9 + i, tt * 6 * dir, tt * 4]); }
  return out; };
export const worldAt = (f) => {
  const S = shotAt(f);
  let rain = S.rain || 0; if (S.id === 'st_walk') rain = 0.35 * ss(win(f, S.a, S.b));
  const flick = S.flicker ? (Math.sin(f * 1.7) + Math.sin(f * 0.53) > 0.6 || bolt(f) > 0.4 ? 1.4 : 0.25) : 1;
  return { rain, rainX: RAINX[S.set] ?? ST, wind: S.wind || 0, yero: yeroAt(f, S), rainbow: S.rainbow ? ss(win(f, F(234), F(246))) : 0, houseDay: !!S.houseDay, letter: !!S.letter, lampK: flick, coins: true, motor: [0, -50, 0, 0, 0, 0] };
};

// ---------------- actors ----------------
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const t = (s) => f >= F(s);
  const sing = (a, b) => f >= F(a) && f <= F(b);
  if (set === 'roof') {
    if (f < F(55)) { // intro + first drops: hands on the parapet, looking at the city
      add({ c: 'damsH', ...{ x: PARA[0], y: 0, z: PARA[2] }, ry: 180, seed: 2, armL: 'counter', armR: 'counter', ex: 'sad', head: [8 * Math.sin(f * 0.02), id === 'r_drop' ? -18 : 2, 0], gaze: id === 'r_drop' ? [0, -0.5] : [0, 0] });
      return L;
    }
    if (f < F(86) || (f >= F(141) && f < F(150))) {
      const d = add({ c: 'damsH', x: RF, y: 0, z: -2.2, ry: 0, seed: 2, armL: 'open', armR: 'open', ex: 'stern', head: [0, 10, 0], lean: -0.05, talk: id === 'r_whisper' ? f : false });
      if (id === 'r_whisper') { d.armL = 'relax'; d.armR = 'relax'; d.ex = f < F(71) ? 'sad' : 'stern'; d.head = breath(f, 1); }
      return L;
    }
    if (f < F(92)) { add({ c: 'damsH', x: RF + 1.5, y: 0, z: -3.3, ry: 0, mode: 'sit', seatH: 0.92, seed: 2, armL: 'relax', armR: 'relax', ex: 'cry', head: [0, -20, 0], bow: 0.15 }); return L; }
    if (f < F(158)) { add({ c: 'damsH', x: RF, y: 0, z: -1.5, ry: 0, seed: 2, armL: 'relax', armR: 'chest', ex: 'cry', head: [0, -18, 0], bow: 0.2 * ss(win(f, F(150), F(154))) }); return L; }
    if (f < F(171)) { add({ c: 'damsH', x: RF, y: 0, z: -1.5, ry: 180, seed: 2, armL: 'open', armR: 'open', ex: 'stern', head: [0, 25, 0] }); return L; }
    if (f < F(231)) { const k = ss(win(f, F(171), F(172.5))); add({ c: 'damsH', x: RF, y: 0, z: -1.5, ry: 0, seed: 2, armL: k > 0.5 ? 'open' : 'relax', armR: k > 0.5 ? 'open' : 'relax', ex: k > 0.5 ? 'shock' : 'stern', talk: f, head: [0, 18 * k, 0], lean: -0.1 * k }); return L; }
    // the storm passes: letter, let go, walk away
    if (f < F(260)) {
      const d = add({ c: 'damsH', x: PARA[0], y: 0, z: PARA[2], ry: 180, seed: 2, armL: 'counter', armR: 'hold', ex: f < F(242) ? 'sad' : f < F(254) ? 'moved' : 'warm', head: breath(f, 1) });
      const rel = F(245.5);
      if (f < rel) add({ p: 'env', on: 'damsH', part: 'hand', side: 1, off: [-0.05, 0.02, 0.05], rx: -0.9, follow: true });
      else { const u = win(f, rel, rel + 180); d.armR = f < rel + 25 ? 'reach' : 'relax'; add({ p: 'env', at: [lerp(RF + 0.15, RF - 4, u), lerp(1.25, 7.5, u) + 0.2 * Math.sin(u * 20), lerp(-3.35, -24, u)], rx: u * 14, ry: u * 9, rz: u * 6 }); }
      if (f >= F(242)) d.head = [0, 12, 0];
      return L;
    }
    const w = path(f, F(262), F(272), [PARA, [RF - 0.6, 0, -1.0], [RF - 3.2, 0, 1.0]], 1.1);
    if (f < F(262)) w.ry = lerp(180, 0, ss(win(f, F(260), F(262))));
    add({ c: 'damsH', ...w, seed: 2, ex: 'warm', head: [0, 6, 0] });
    return L;
  }
  if (set === 'street') {
    if (id === 'st_spin' || id === 'st_dizzy') {
      const a0 = F(26), a1 = F(31.5), u = ss(win(f, a0, a1)), ang = u * Math.PI * 4 + Math.PI, r = 0.38;
      const pd = [SPC[0] + Math.sin(ang) * r, G, SPC[2] + Math.cos(ang) * r], pm = [SPC[0] - Math.sin(ang) * r, G, SPC[2] - Math.cos(ang) * r];
      const spinning = f > a0 && f < a1;
      const dz = f > a1 ? Math.sin((f - a1) * 0.12) * 6 * (1 - win(f, a1, a1 + 60)) : 0;
      add({ c: 'damsH', x: pd[0], y: G, z: pd[2], ry: face(pd, SPC), mode: spinning ? 'walk' : 'stand', phase: u * r * Math.PI * 4 / 0.5, armR: 'reach', armL: spinning ? 'reach' : 'relax', ex: f > F(33) ? 'shy' : 'laugh', seed: 2, head: [0, 0, dz] });
      add({ c: 'mara', x: pm[0], y: G, z: pm[2], ry: face(pm, SPC), mode: spinning ? 'walk' : 'stand', phase: u * r * Math.PI * 4 / 0.5 + 0.5, armR: 'reach', armL: spinning ? 'reach' : 'open', ex: 'laugh', seed: 6, head: [0, 4, 6] });
      return L;
    }
    if (id === 'st_walk') { const w = path(f, F(113), F(120), [[ST - 3.5, G, -2.6], [ST - 1.0, G, -2.4]], 0.9); add({ c: 'damsH', ...w, armL: 'pocket', armR: 'pocket', ex: 'sad', seed: 2, head: [0, -15, 0], lean: 0.08 }); return L; }
    if (id === 'st_rain' || id === 'st_couple' || id === 'st_dams') {
      const d = add({ c: 'damsH', x: DST[0], y: G, z: DST[2], ry: 15, seed: 2, armL: 'relax', armR: 'relax', ex: f < F(134) ? 'sad' : f < F(137) ? 'cry' : 'stern', head: [f < F(134) ? 30 * Math.sin(Math.min(1, (f - F(120)) / 150) * 1.4) : 0, -4, 0], talk: id === 'st_dams' ? f : false });
      const cx = lerp(ST + 2.2, ST - 3.8, win(f, F(120), F(141)));
      add({ c: 'leo', x: cx, y: 0, z: 3.15, ry: -90, mode: 'walk', phase: (F(141) - f) * 6 / (F(141) - F(120)) / 0.6, armR: 'holdHi', armL: 'hug', ex: 'grin', seed: 8, head: [25, 0, 0] });
      add({ c: 'mara', x: cx - 0.05, y: 0, z: 3.55, ry: -90, mode: 'walk', phase: (F(141) - f) * 6 / (F(141) - F(120)) / 0.55 + 0.5, armL: 'relax', armR: 'relax', ex: 'laugh', seed: 6, head: [-25, 2, 6] });
      add({ p: 'umb', at: [cx + 0.1, 1.3, 3.35] });
      return L;
    }
    if (id === 'st_pass' || id === 'st_alone') {
      add({ c: 'damsH', ...{ x: CURB[0], y: 0, z: CURB[2] }, ry: 0, mode: 'sit', seatH: 0.17, seed: 2, armL: 'relax', armR: 'relax', ex: 'cry', head: [0, -22, 0], bow: 0.25, gaze: [0, -0.4] });
      const P = [[0, -1, 180, 0], [1, 1, 186, 0.3], [2, -1, 191, 0.2], [3, 1, 196, 0.1], [4, -1, 201, 0.4], [5, 1, 205, 0.2]];
      for (const [i, dir, s0, zo] of P) { const fa = F(s0 - 6), fb = F(s0 + 6); if (f < fa || f > fb) continue;
        const w = path(f, fa, fb, [[ST + 0.5 - dir * 7, G, -2.5 - zo], [ST + 0.5 + dir * 7, G, -2.5 - zo]], 1.0); w.mode = 'walk'; w.phase = (f - fa) * 14 / (fb - fa) / 1.0;
        add({ c: 'x' + i, ...w, seed: 10 + i, ex: 'neutral', head: [0, -6, 0] }); }
      if (f >= F(192) && f < F(199)) add({ p: 'umb', at: [ST + 0.5 - 7 + 14 * win(f, F(190), F(202)), G + 1.15, -2.6] });
      return L;
    }
    // st_happy: Mara and Leo, sunny, holding hands
    const w = path(f, F(248), F(256), [[ST + 2.5, 0, 0.9], [ST - 3.5, 0, 0.9]], 0.95);
    add({ c: 'leo', ...w, seed: 8, armL: 'reach', ex: 'grin', head: [-30, 0, 0] });
    add({ c: 'mara', ...w, z: 1.35, phase: w.phase + 0.5, seed: 6, armR: 'reach', ex: 'laugh', head: [30, 4, 0] });
    return L;
  }
  if (set === 'house') {
    if (S.houseDay) {
      const md = { x: HS + 0.35, y: 0, z: 0.25 };
      let dm = path(f, F(92.5), F(96.5), [[HS + 1.9, 0, 2.4], [HS + 0.95, 0, 0.55]], 0.95);
      if (f >= F(96.5)) dm.ry = -117;
      const M = add({ c: 'mara', ...md, ry: f < F(93.5) ? -150 : 63, seed: 6, armL: 'relax', armR: 'relax', ex: f < F(93.5) ? 'smile' : f < F(101) ? 'shock' : 'warm', head: breath(f, 5) });
      const Dd = add({ c: 'damsH', ...dm, seed: 2, ex: f < F(101) ? 'smile' : f < F(106) ? 'shy' : 'moved', armL: dm.moving ? undefined : 'relax', armR: dm.moving ? undefined : 'relax', head: dm.moving ? [0, 0, 0] : breath(f, 1) });
      if (f < F(93.5)) { M.armR = 'hold'; M.armL = 'hold'; M.head = [0, -20, 0]; add({ p: 'frame', on: 'mara', part: 'hand', side: 1, off: [-0.08, 0.06, 0.06], ry: 0, follow: true }); }
      else if (f < F(101)) { M.armR = 'pocket'; M.head = [-10, 0, 0]; add({ p: 'frame', at: [HS + 0.19, 0.85, 0.15], ry: 243 }); }
      else { M.armL = 'reach'; Dd.armR = 'reach'; M.head = [0, 6, 6]; }
      return L;
    }
    const M = add({ c: 'mara', x: HS - 1.3, y: 0, z: 0.08, ry: 8, mode: 'sit', seatH: 0.44, seed: 6, armL: 'relax', armR: 'relax', ex: 'laugh', head: [25, 0, 6] });
    const Lo = add({ c: 'leo', x: HS - 0.68, y: 0, z: 0.08, ry: -8, mode: 'sit', seatH: 0.44, seed: 8, armL: 'relax', armR: 'relax', ex: 'grin', head: [-25, 0, 0] });
    if (S.flicker) { M.ex = 'shock'; M.head = [-30, 15, 0]; M.gaze = [-0.4, 0.4]; Lo.armR = 'hug'; Lo.ex = 'shock'; Lo.head = [-20, 10, 0]; M.armL = 'chest'; }
    return L;
  }
  // room
  const R = { c: 'damsH', x: RM + 0.35, y: 0, z: -0.85, ry: 0, mode: 'sit', seatH: 0.46, seed: 2, armL: 'counter', armR: 'counter', ex: 'sad', head: breath(f, 1) };
  if (id === 'rm_cry') { R.armR = 'hold'; R.head = [0, -22, 0]; R.gaze = [0, -0.6]; add(R); add({ p: 'phone', on: 'damsH', part: 'hand', side: 1, off: [-0.04, 0.03, 0.05], rx: -1.0, follow: true }); return L; }
  if (id === 'rm_tears') { R.ex = 'cry'; R.armR = 'face'; R.bow = 0.2; R.head = [0, -15, 0]; add(R); return L; }
  if (id === 'rm_rise') { const k = ss(win(f, F(48.5), F(50.5))); add({ ...R, mode: k > 0.5 ? 'stand' : 'sit', z: k > 0.5 ? -0.6 : -0.85, ex: 'stern', armL: 'relax', armR: 'relax', head: [0, 6 * k, 0] }); return L; }
  if (id === 'rm_try' || id === 'rm_write') { R.armR = 'count'; R.ex = 'sad'; R.head = [0, -22, 0]; R.gaze = [0, -0.6]; add(R); return L; }
  if (id === 'rm_wound') { R.armR = 'chest'; R.ex = 'cry'; R.head = [0, -8, 0]; add(R); return L; }
  // rm_window
  const w = path(f, F(219), F(222), [[RM + 0.35, 0, -0.6], [RM + 0.7, 0, -1.2]], 0.9);
  add({ c: 'damsH', ...w, seed: 2, ex: 'sad', armR: !w.moving && f > F(225) ? 'reach' : undefined, armL: w.moving ? undefined : 'relax', head: [0, 4, 0] });
  return L;
};
