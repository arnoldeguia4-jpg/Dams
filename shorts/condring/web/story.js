// "Para sa'yo, Verlyn": shots, cameras, actors and overlays keyed to timing.js (30 fps). AKO narrates.
// Sets: kwarto (his room), kwarto2 (her room), jhouse (her porch + gate), apt (his mother's kitchen), bahay (her family's table), court (bleachers at dusk), resto (the first-date place).
// Close-up cameras sit on the face side of whoever talks; nothing stands between the camera and the speaker.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const D = 180 / Math.PI;
const P3 = (p) => (p.length === 2 ? [p[0], 0, p[1]] : p);
const face = (a, b) => { const from = P3(a), to = P3(b); return Math.atan2(to[0] - from[0], to[2] - from[2]) * D; };
const wrap = (a) => ((a + 540) % 360) - 180;
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const headTo = (pos, ry, to, f, s, lim = 32) => { const b = breath(f, s); return [clamp(wrap(face(pos, to) - ry), -lim, lim) + b[0], b[1], b[2]]; };
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, at: [X[set], 0, 0], span: 12, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], at: [X[set], 0, 0], span: 12, ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 3.25), r = yaw / D, u = o.up1 != null ? lerp(o.up ?? 0.04, o.up1, t) : (o.up ?? 0.04); return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.12, 0], off: [Math.sin(r) * d, u, Math.cos(r) * d], fov: o.fov || 32, roll: o.roll }; };
  SHOTS_.push(sh); };
const TKC = (id, a, set, light, c, ry, side, d0, d1, o = {}) => TKS(id, a, set, light, c, ry + side * (o.deg ?? 30), d0, d1, { dy: -0.12, fov: 33, ...o });
const path = (f, fa, fb, pts, strideM = 1.1, lin = false) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t0 = win(f, fa, fb), t = lin ? t0 : ss(t0), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, s, moving: f > fa && f < fb };
};
const at3 = (x0) => (p) => [x0 + p[0], p[1], p[2]];
const SH2 = (id, a, b, set, light, p0, l0, v0, p1, l1, v1, o = {}) => { const T = at3(X[set]); SH(id, a, set, light, [C(a, T(p0), T(l0), v0), C(b, T(p1 || p0), T(l1 || l0), v1 || v0)], o); };

// ===== places (local [x, z] in each set) =====
// kwarto: bed x -1.65..0.25, z -1.65..-0.65 (top 0.46); desk on the right wall; he sits on the bed edge facing +z
const AK = [-0.55, -0.86], AKS = 0.47, MG = [0.85, 0.15];
const EA = [-0.2, -0.86], EV = [-0.8, -0.86];          // the ending: Ako (right), Verlyn (left) on the bed edge
// kwarto2 (her room): bed x -1.25..0.65, z -1.7..-0.6 (top 0.45)
const VB = [-0.15, -0.82], VS = 0.46;
// jhouse porch: the door at z 0, the gate at z 3.4
const VP = [0.0, 0.95], AP = [0.15, 1.65], AG0 = [0.0, 5.2], AG1 = [0.0, 3.0];
// apt kitchen (his mother): stove at x -2.6, z -2.65
const MM = [-2.45, -2.6], MV = [-1.6, -3.1], MA = [-0.6, -2.75];
// bahay table: Nanay at the head (faces +x), Ako + Verlyn in the far chairs (face +z)
const NV = [-1.95, -2.7], BA = [-1.15, -3.45], BV = [-0.35, -3.45];
// court bleachers (tier 1 top 0.42, z -3.3..-2.7)
const CA = [-0.4, -2.92], CM = [0.32, -2.92], CS = 0.43;
// resto: the middle table at (0, -0.4); Verlyn in the far chair (faces +z), Ako in the near chair (faces -z)
const RV = [0, -0.95], RA = [0, 0.15], RS = 0.47;

// ===== shots =====
const HM = 'home', DY = 'day', NT = 'night', DU = 'dusk', RE = 'resto';
const KN = { night: true, lampK: 0.6 }, KD = {};
// HOOK: his room, late at night. He speaks to the phone camera.
TKS('h1', 0, 'kwarto', HM, 'akH', 0, 0.62, 0.5, { fov: 33, dy: -0.1, ...KN });
TKC('h2', A(2) - 6, 'kwarto', HM, 'akH', 0, 1, 0.56, 0.52, { deg: 28, dy: 0.1, ...KN });
TKS('h3', A(3) - 4, 'kwarto', HM, 'akH', 0, 0.14, 0.1, { k: 1, up: 1.3, up1: 1.15, dy: 0, fov: 40, roll: 90, ...KN });
// 2025
SH2('y4', A(4) - 10, Bn(4), 'kwarto', HM, [1.0, 1.45, 1.55], [-0.5, 0.85, -0.85], 50, [0.75, 1.4, 1.2], [-0.5, 0.88, -0.85], 46, KN);
TKC('y5', A(5) - 4, 'kwarto', HM, 'akH', 0, -1, 0.56, 0.5, { dy: 0.14, deg: 26, ...KN });
TKC('y6', A(6) - 2, 'kwarto', HM, 'akH', 0, 1, 0.5, 0.46, { dy: 0.14, deg: 22, ...KN });
TKC('y7', A(7) - 6, 'kwarto', HM, 'mgs', face(MG, AK), 1, 0.6, 0.54, { deg: 28, ...KN });
TKC('y8', A(8) - 4, 'kwarto', HM, 'akH', face(AK, MG), -1, 0.58, 0.52, { deg: 30, ...KN });
TKC('y9', A(9) - 4, 'kwarto', HM, 'akH', 0, 1, 0.58, 0.52, { dy: 0.14, deg: 30, ...KN });
SH2('y9b', at(9, 0.66), Bn(9) + 8, 'kwarto', HM, [0.6, 1.4, 1.1], [-0.55, 0.75, -0.85], 46, [0.5, 1.35, 0.95], [-0.55, 0.75, -0.85], 42, KN);
TKC('y10', A(10) - 8, 'kwarto', DY, 'akH', 0, -1, 0.6, 0.54, { dy: 0.1, deg: 30, kw: true });
TKC('y11', A(11) - 4, 'kwarto', DY, 'akH', 0, 1, 0.54, 0.48, { deg: 26, kw: true });
// FIRST MOVE
TKC('f12', A(12) - 6, 'kwarto', HM, 'akH', 0, 1, 0.56, 0.5, { deg: 24, dy: 0.1, ...KN });
TKC('f13', A(13) - 6, 'kwarto2', HM, 'vlH', 0, -1, 0.56, 0.5, { deg: 26, dy: 0.1, ...KN });
TKC('f14', A(14) - 4, 'kwarto', HM, 'akH', 0, -1, 0.54, 0.5, { deg: 22, dy: 0.1, ...KN });
TKS('f15', A(15) - 6, 'kwarto2', HM, 'vlH', 0, 0.14, 0.1, { k: 1, up: 1.22, up1: 1.08, dy: 0, fov: 40, roll: 90, ...KN });
TKS('f15b', at(15, 0.62), 'kwarto', HM, 'akH', 0, 0.14, 0.1, { k: 1, up: 1.22, up1: 1.08, dy: 0, fov: 40, roll: 90, ...KN });
TKS('f16', A(16) - 4, 'kwarto', HM, 'akH', 0, 0.14, 0.1, { k: 1, up: 1.22, up1: 1.08, dy: 0, fov: 40, roll: 90, night: true, lampK: 0.35 });
TKS('f16b', at(16, 0.5), 'kwarto2', HM, 'vlH', 0, 0.14, 0.1, { k: 1, up: 1.22, up1: 1.08, dy: 0, fov: 40, roll: 90, night: true, lampK: 0.35 });
// PANLILIGAW (her porch at dusk)
SH2('p17', A(17) - 8, at(17, 0.5), 'jhouse', DU, [3.6, 1.5, 3.8], [0.0, 1.0, 3.2], 48, [3.0, 1.45, 1.7], [0.05, 1.05, 1.3], 46, { night: true, lampK: 0.8 });
TKC('p17b', at(17, 0.5), 'jhouse', DU, 'akP', face(AP, VP), 1, 0.6, 0.54, { deg: 34, night: true, lampK: 0.8 });
TKC('p18', A(18) - 4, 'jhouse', DU, 'vlD', face(VP, AP), -1, 0.56, 0.5, { deg: 32, night: true, lampK: 0.8 });
TKC('p19', A(19) - 4, 'jhouse', DU, 'akP', face(AP, VP), 1, 0.54, 0.48, { deg: 30, night: true, lampK: 0.8 });
TKC('p20', A(20) - 6, 'kwarto', HM, 'akH', 0, 1, 0.58, 0.52, { dy: 0.1, deg: 26, ...KN });
TKC('p21', A(21) - 4, 'kwarto2', HM, 'vlH', 0, -1, 0.52, 0.46, { deg: 24, ...KN });
SH2('p22', A(22) - 4, Bn(22) + 4, 'kwarto', HM, [0.9, 1.35, 1.5], [-0.3, 1.2, -0.2], 50, [0.8, 1.35, 1.35], [-0.3, 1.25, -0.2], 46, KN);
TKC('p23', A(23) - 4, 'apt', HM, 'mma', 60, 1, 0.6, 0.54, { deg: 26, night: true, lampK: 0.9 });
TKC('p24', A(24) - 2, 'kwarto', HM, 'akH', 30, 1, 0.56, 0.5, { deg: 30, ...KN });
// PAMILYA (her family's table, day; his mother's kitchen)
SH2('m25', A(25) - 8, Bn(25), 'bahay', DY, [-0.75, 1.5, -0.55], [-1.05, 0.95, -3.1], 46, [-0.75, 1.45, -0.85], [-1.05, 0.95, -3.1], 42);
TKC('m26', A(26) - 4, 'bahay', DY, 'nvy', 90, -1, 0.6, 0.54, { deg: 34 });
TKC('m26b', at(26, 0.62), 'bahay', DY, 'nvy', 90, 1, 0.56, 0.5, { deg: 34 });
SH2('m27', A(27) - 8, Bn(27), 'apt', DY, [0.3, 1.5, -0.5], [-2.0, 1.05, -2.85], 48, [0.15, 1.48, -0.7], [-2.0, 1.05, -2.85], 44);
// PAGBABAGO
SH2('c28', A(28) - 8, Bn(28), 'kwarto', HM, [1.15, 1.5, 1.5], [-0.55, 0.8, -0.85], 50, [0.85, 1.42, 1.15], [-0.55, 0.82, -0.85], 46, { night: true, lampK: 0.4 });
TKC('c29', A(29) - 4, 'kwarto', HM, 'akH', 0, -1, 0.54, 0.5, { deg: 24, dy: 0.1, night: true, lampK: 0.4 });
TKC('c30', A(30) - 6, 'jhouse', NT, 'vlF', face(VP, AP), -1, 0.58, 0.5, { deg: 30, night: true, lampK: 1.0, kicks: [[A(30) + 4, 0.012]] });
TKC('c30b', at(30, 0.72), 'jhouse', NT, 'akP', face(AP, VP), 1, 0.56, 0.5, { deg: 30, night: true, lampK: 1.0 });
SH2('c31', A(31) - 6, Bn(31) + 6, 'kwarto', HM, [0.6, 1.25, 0.75], [-0.55, 0.85, -0.85], 44, [0.45, 1.2, 0.55], [-0.55, 0.85, -0.85], 38, { night: true, lampK: 0.35 });
SH2('c32', A(32) - 8, at(32, 0.35), 'court', DU, [-0.05, 1.3, 0.4], [-0.05, 0.95, -2.9], 46, [-0.05, 1.25, 0.0], [-0.05, 0.95, -2.9], 42, { night: true });
TKC('c32b', at(32, 0.35), 'court', DU, 'mgs', -40, 1, 0.58, 0.52, { deg: 20, night: true });
TKC('c33', A(33) - 4, 'court', DU, 'akC', 40, -1, 0.56, 0.5, { deg: 20, night: true });
TKC('c34', A(34) - 4, 'court', DU, 'akC', 10, -1, 0.6, 0.54, { deg: 26, night: true });
TKC('c35', A(35) - 6, 'kwarto', HM, 'akH', 0, 1, 0.56, 0.5, { deg: 26, dy: 0.1, night: true, lampK: 0.4 });
// ANG USAPAN (the first-date place, the next night)
SH2('u36', A(36) - 8, Bn(36) + 4, 'resto', RE, [2.1, 1.55, 2.0], [0.2, 0.95, -0.4], 50, [1.8, 1.5, 1.7], [0.15, 0.95, -0.45], 46, { night: true });
TKC('u37', A(37) - 4, 'resto', RE, 'akR', 180, 1, 0.58, 0.52, { deg: 42, night: true });
TKC('u38', A(38) - 4, 'resto', RE, 'akR', 180, -1, 0.56, 0.5, { deg: 42, night: true });
TKC('u38b', at(38, 0.45), 'resto', RE, 'vlR', 0, 1, 0.56, 0.52, { deg: 40, night: true });
TKC('u38c', at(38, 0.74), 'resto', RE, 'akR', 180, 1, 0.5, 0.45, { deg: 40, night: true });
TKC('u39', A(39) - 2, 'resto', RE, 'vlR', 0, -1, 0.56, 0.5, { deg: 38, night: true });
TKC('u40', A(40) - 4, 'resto', RE, 'vlR', 0, 1, 0.6, 0.54, { deg: 38, night: true });
TKC('u41', A(41) - 4, 'resto', RE, 'vlR', 0, -1, 0.54, 0.48, { deg: 36, night: true });
TKC('u42', A(42) - 4, 'resto', RE, 'vlR', 0, 1, 0.52, 0.46, { deg: 36, night: true });
TKC('u42b', at(42, 0.66), 'resto', RE, 'akR', 180, -1, 0.54, 0.5, { deg: 40, night: true });
TKC('u43', A(43) - 4, 'resto', RE, 'akR', 180, 1, 0.56, 0.52, { deg: 42, night: true });
SH2('u44', A(44) - 2, Bn(44) + 10, 'resto', RE, [2.3, 1.5, 1.0], [0, 1.0, -0.4], 46, [2.15, 1.47, 0.9], [0, 1.0, -0.4], 44, { night: true });
// ENDING
SH2('e45', Bn(44) + 11, Bn(45), 'resto', RE, [2.42, 1.3, -0.4], [0, 1.0, -0.4], 58, [2.38, 1.3, -0.4], [0, 1.02, -0.4], 56, { night: true });
TKC('e46', A(46) - 4, 'resto', RE, 'akR', 180, -1, 0.56, 0.5, { deg: 44, night: true });
SH2('e47', A(47) - 4, Bn(47) + 26, 'resto', RE, [2.15, 1.45, 0.9], [0, 1.0, -0.4], 42, [2.0, 1.42, 0.8], [0, 1.0, -0.4], 41, { night: true });
SH2('z48', Bn(47) + 27, at(48, 0.4), 'kwarto', HM, [-0.5, 1.35, 1.9], [-0.5, 1.0, -0.85], 46, [-0.5, 1.3, 1.5], [-0.5, 1.02, -0.85], 42, { night: true, lampK: 0.7 });
TKC('z48b', at(48, 0.4), 'kwarto', HM, 'vlR', face(EV, EA), -1, 0.54, 0.5, { deg: 34, night: true, lampK: 0.7 });
TKC('z49', A(49) - 4, 'kwarto', HM, 'akR', face(EA, EV), 1, 0.56, 0.5, { deg: 34, night: true, lampK: 0.7 });
TKC('z50', A(50) - 4, 'kwarto', HM, 'vlR', face(EV, EA), -1, 0.54, 0.5, { deg: 30, night: true, lampK: 0.7 });
SH2('z50b', at(50, 0.6), Bn(50) + 6, 'kwarto', HM, [-0.5, 1.32, 1.6], [-0.5, 1.02, -0.85], 44, [-0.5, 1.3, 1.4], [-0.5, 1.03, -0.85], 42, { night: true, lampK: 0.7 });
TKS('z51', A(51) - 6, 'kwarto', HM, 'akR', 0, 0.56, 0.62, { fov: 34, dy: -0.12, night: true, lampK: 0.7 });
SH2('z51b', Bn(51) + 8, TT, 'kwarto', HM, [-0.5, 1.3, 1.5], [-0.5, 1.02, -0.85], 42, [-0.5, 1.6, 2.2], [-0.5, 0.98, -0.85], 46, { night: true, lampK: 0.7 });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(10) - 8, 'zoom'], [A(13) - 6, 'whip'], [A(17) - 8, 'whip'], [A(25) - 8, 'iris'], [A(28) - 8, 'zoom'], [A(30) - 6, 'whip'], [A(32) - 8, 'iris'], [A(36) - 8, 'whip'], [Bn(47) + 27, 'zoom']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 20 ? (f - (TT - 20)) / 20 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
const MSG = "Mag-usap tayo bukas. May kailangan akong sabihin sa'yo.";
export const OVERLAYS = [
  { a: A(2) - 2, b: Bn(2) + 14, k: 'vtext', text: MSG, y: 300 },
  { a: A(4) + 10, b: at(4, 0.5), k: 'chip', text: '2025', col: '#ffd88a', y: 300 },
  { a: at(5, 0.55), b: Bn(6) + 4, k: 'fbcard', y: 400 },
  { a: A(7), b: at(7, 0.7), k: 'name', name: 'MIGS', sub: 'barkada', col: '#e8742a', y: 1640 },
  { a: A(9), b: at(9, 0.62), k: 'fbcard', press: 0.38, y: 400 },
  { a: A(10) + 4, b: Bn(10) + 10, k: 'fbnot', y: 300 },
  { a: A(12), b: Bn(12) + 6, k: 'type', y: 330 },
  { a: A(13) - 4, b: Bn(13) + 4, k: 'reply', y: 330 },
  { a: A(14) + 4, b: Bn(14) + 4, k: 'daily', y: 380 },
  { a: A(15), b: at(15, 0.55), k: 'name', name: 'VERLYN', sub: 'siya', col: '#f25a8a', y: 1640 },
  { a: A(16), b: Bn(16) + 6, k: 'vcallV', name: 'Verlyn ❤', t0: 4 * 3600 + 12 * 60 + 9, y: 260 },
  { a: A(20) + 8, b: Bn(20) + 4, k: 'vcallV', name: 'Verlyn ❤', video: true, t0: 47 * 60 + 3, y: 260 },
  { a: A(23), b: Bn(23) + 4, k: 'name', name: 'MAMA', sub: 'nanay ko', col: '#2a9a9a', y: 1640 },
  { a: A(26) - 2, b: at(26, 0.5), k: 'name', name: 'TITA VILMA', sub: 'mama ni Verlyn', col: '#b84a9a', y: 1640 },
  { a: A(28) - 2, b: at(28, 0.6), k: 'chip', text: 'MAHIGIT ISANG TAON ANG LUMIPAS', col: '#ffd88a', y: 300 },
  { a: A(29), b: Bn(29) + 6, k: 'short', y: 400 },
  { a: at(35, 0.4), b: Bn(35) + 10, k: 'vtext', text: MSG, y: 300 },
  { a: A(36) - 2, b: at(36, 0.4), k: 'chip', text: 'KINABUKASAN NG GABI', col: '#ffd88a', y: 300 },
  { a: at(40, 0.32), b: Bn(40) + 6, k: 'nb', head: 'Mga hindi ko masabi:', lines: ['Sorry sa nasabi ko kagabi. Hindi ko sinasadya.', 'Natatakot lang ako na baka iwan mo rin ako.', 'Mahal kita. Hindi ko lang alam paano sabihin.'] },
  { a: A(43) + 4, b: Bn(43) + 6, k: 'shot' },
  { a: at(47, 0.12), b: Bn(47) + 27, k: 'lap' },
  { a: A(50) - 4, b: at(50, 0.6), k: 'kab2' },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id); let pk = { parol: false, xl: false };
  if (set === 'bahay') pk = { parol: true, xl: true, plates: true, food: true, feast: true };
  return { rain: 0, rainX: X.street, rainZ: 0, kwDay: !!S.kw,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false }, ks: { xmas: false, sgabi: false, flutes: false, door: 0 },
    pw: { tree: true, pan: is('p23'), smoke: is('p23'), pot: true }, pk, lp: null,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue only; his narration has no mouth. 2 and 13 are texts (no mouth).
const SPK = { 1: 'ako', 7: 'migs', 8: 'ako', 15: 'verlyn', 18: 'verlyn', 19: 'ako', 21: 'verlyn', 23: 'mama', 24: 'ako', 26: 'nvy', 30: 'verlyn', 32: 'migs', 33: 'ako',
  37: 'ako', 38: 'ako', 39: 'verlyn', 40: 'verlyn', 41: 'verlyn', 42: 'verlyn', 44: 'verlyn', 48: 'verlyn', 49: 'ako', 50: 'verlyn', 51: 'ako' };
const BASE = { akH: 'ako', akP: 'ako', akC: 'ako', akR: 'ako', vlH: 'verlyn', vlD: 'verlyn', vlF: 'verlyn', vlR: 'verlyn', mgs: 'migs', mma: 'mama', nvy: 'nvy' };
const talking = (c, f) => { const b = BASE[c] || c; for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PH = [0, 0.02, 0.05];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];
  const K3 = at_(X.kwarto), V3 = at_(X.kwarto2), J3 = at_(X.jhouse), P3_ = at_(X.apt), B3 = at_(X.bahay), C3 = at_(X.court), R3 = at_(X.resto);
  const EAR = [1.32, 0.58, 2.62]; const ear = (c, key = 'phone', side = -1) => { const o = L.find((a) => a.c === c); if (o) { if (side < 0) o.armL = EAR; else o.armR = EAR; } return prop(key, c, 'hand', side, [0, 0.05, 0.02], { rx: 0.1 }); };
  const lie = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, rx: -90, seed: o.seed ?? 1, ex: 'sleep', armL: 'relax', armR: 'relax', head: [0, 0, 0], noClip: true, ...o });
  const phoneIn = (c, side = 1) => prop('phone', c, 'hand', side, PH, { s: 1.0 });
  const bedSit = (c, o = {}) => sit(c, K3(AK), 0, AKS, { seed: 2, ex: 'sad', armR: 'holdHi', armL: 'counter', head: [0, 16, 0], ...o });

  // ---------------- HIS ROOM ----------------
  if (set === 'kwarto') {
    if (is('h1')) { const a = bedSit('akH', { ex: f > at(1, 0.55) ? 'cry' : 'sad', armR: 'chest', armL: 'counter', head: [0, 4, 0] }); a.head = [breath(f, 2)[0] * 0.5, 2, 0]; return done(); }
    if (is('h2')) { bedSit('akH', { ex: 'shock' }); phoneIn('akH'); return done(); }
    if (is('h3')) { const a = lie('akH', K3([0.12, -1.12], 0.47), 90, { seed: 2, ex: 'sad', armR: 'chest' }); a.head = [0, 0, 0]; prop('phone', 'akH', 'hand', 1, PH, { s: 1.0 }); return done(); }
    if (pre('y') || pre('f1') || is('c28', 'c29', 'c35', 'p20', 'f12', 'f14')) {
      if (is('f15b', 'f16')) { const a = lie('akH', K3([0.12, -1.12], 0.47), 90, { seed: 2, ex: is('f16') ? 'sleep' : 'laugh' }); if (is('f15b')) ear('akH', 'phone', 1); else add({ p: 'phone', at: K3([-1.25, -0.98], 0.56), rx: -Math.PI / 2, ry: 90, s: 1.0 }); return done(); }
      const day = is('y10', 'y11');
      const a = bedSit('akH', { ex: 'sad' }); phoneIn('akH');
      if (is('y4')) { a.ex = 'sad'; a.head = [0, 18, 0]; }
      if (is('y5')) { a.ex = 'neutral'; a.head = [0, 16, 0]; if (f > at(5, 0.6)) a.ex = 'shock'; }
      if (is('y6')) { a.ex = 'warm'; a.head = [0, 12, 0]; }
      if (is('y7', 'y8')) { const m = stand('mgs', K3(MG), face(MG, AK), { seed: 5, ex: 'laugh', armR: 'point', armL: 'hips' }); look(m, MG, AK, 30); a.head = headTo(AK, 0, MG, f, 2, 40); a.ex = is('y8') ? 'shy' : 'grin'; if (is('y8')) { a.armL = 'open'; } }
      if (is('y9')) { a.ex = 'shy'; a.head = [0, 14, 0]; if (f > at(9, 0.45)) { a.armR = 'open'; a.ex = 'shock'; L.splice(L.findIndex((o) => o.p === 'phone'), 1); add({ p: 'phone', at: K3([-0.95, -1.0], 0.56), rx: -Math.PI / 2, ry: 30, s: 1.0 }); } }
      if (is('y9b')) { a.armR = 'face'; a.armL = 'face'; a.ex = 'shy'; a.head = [0, 10, 0]; L.splice(L.findIndex((o) => o.p === 'phone'), 1); add({ p: 'phone', at: K3([-0.95, -1.0], 0.56), rx: -Math.PI / 2, ry: 30, s: 1.0 }); }
      if (day) { a.ex = is('y11') ? 'laugh' : 'shock'; a.head = [0, 14, 0]; if (is('y11')) { a.armL = 'face'; } }
      if (is('f12')) { a.ex = f > at(12, 0.85) ? 'shock' : 'shy'; a.armL = 'holdHi'; }
      if (is('f14')) { a.ex = 'laugh'; a.head = [0, 12, 0]; }
      if (is('p20')) { a.ex = 'grin'; a.armR = 'holdHi'; a.head = [0, 4, 0]; }
      if (is('c28')) { a.ex = 'sad'; a.head = [0, 22, 0]; }
      if (is('c29')) { a.ex = 'sad'; }
      if (is('c35')) { a.ex = 'shock'; a.head = [0, 18, 0]; }
      return done(); }
    if (is('p22')) { const a = stand('akH', K3([-0.3, -0.25]), 10, { seed: 2, ex: 'laugh', armR: 'wave', armL: 'hips' }); a.head = [0, -16, 0]; a.y = 0.06 * Math.abs(Math.sin(f * 0.35)); add({ p: 'phone', at: K3([-0.95, -1.0], 0.56), rx: -Math.PI / 2, ry: 30, s: 1.0 }); return done(); }
    if (is('p24')) { const a = stand('akH', K3([-0.3, -0.25]), 30, { seed: 2, ex: 'laugh', armR: 'mouth', armL: 'wave' }); a.head = [24, -8, 0]; return done(); }
    if (is('c31')) { bedSit('akH', { ex: 'cry', armR: 'face', armL: 'face', head: [0, 24, 0] }); return done(); }
    // the ending: both on the bed edge; the laptop on her lap, the notebook beside her
    if (pre('z')) {
      const v = sit('vlR', K3(EV), 0, AKS, { seed: 3, ex: 'moved', armL: 'counter', armR: 'counter' }); const a = sit('akR', K3(EA), 0, AKS, { seed: 2, ex: 'warm', armL: 'counter', armR: 'counter' });
      add({ p: 'laptop', at: K3([EV[0], EV[1] + 0.36], 0.6), ry: 180, s: 1.0 }); add({ p: 'nb', at: K3([-1.25, -0.95], 0.48), rx: -Math.PI / 2, ry: 20, s: 1.2 });
      look(v, EV, EA, 45); look(a, EA, EV, 45);
      if (is('z48')) { v.ex = 'cry'; v.head = f > A(48) ? headTo(EV, 0, EA, f, 3, 45) : [0, 18, 0]; a.ex = 'shy'; a.head = [-10, 6, 0]; }
      if (is('z48b')) { v.ex = 'moved'; v.armR = 'chest'; }
      if (is('z49')) { a.ex = 'moved'; a.armR = 'reach'; v.ex = 'moved'; }
      if (is('z50', 'z50b')) { v.ex = 'laugh'; a.ex = 'laugh'; if (is('z50b')) { v.armR = 'point'; a.armL = 'point'; } }
      if (pre('z51')) { a.head = [0, 0, 0]; a.ex = 'warm'; v.ex = 'warm'; v.head = [-40, 18, -14]; v.armR = 'reach'; }
      return done(); }
    return done(); }

  // ---------------- HER ROOM ----------------
  if (set === 'kwarto2') {
    if (is('f15', 'f16b')) { const v = lie('vlH', V3([0.62, -1.12], 0.46), 90, { seed: 3, ex: is('f16b') ? 'sleep' : 'laugh' }); if (is('f15')) ear('vlH', 'phone2', 1); else add({ p: 'phone2', at: V3([-0.75, -0.95], 0.55), rx: -Math.PI / 2, ry: 60, s: 1.0 }); return done(); }
    const v = sit('vlH', V3(VB), 0, VS, { seed: 3, ex: 'laugh', armR: 'holdHi', armL: 'counter', head: [0, 14, 0] }); prop('phone2', 'vlH', 'hand', 1, PH, { s: 1.0 });
    if (is('f13')) { v.ex = f > A(13) + 20 ? 'laugh' : 'shy'; v.armL = 'mouth'; }
    if (is('p21')) { v.ex = 'shy'; v.head = [0, 4, 0]; v.armL = 'chest'; }
    return done(); }

  // ---------------- HER PORCH ----------------
  if (set === 'jhouse') {
    if (pre('p1')) {
      const v = stand('vlD', J3(VP), face(VP, AP), { seed: 3, ex: 'shy', armL: 'chest', armR: 'relax' });
      const a = is('p17') ? walk('akP', A(17) - 8, at(17, 0.42), [J3(AG0), J3(AG1), J3(AP)], { seed: 2, ex: 'grin', armLw: 'swing', armRw: 'hold', armR: 'offer', ry: face(AP, VP), stride: 0.85 }) : stand('akP', J3(AP), face(AP, VP), { seed: 2, ex: 'grin', armR: 'offer', armL: 'relax' });
      if (is('p17', 'p17b') && f < at(17, 0.72)) prop('mtea', 'akP', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 }); else prop('mtea', 'vlD', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 });
      if (!(is('p17', 'p17b') && f < at(17, 0.72))) { v.armR = 'hold'; a.armR = 'relax'; v.ex = 'laugh'; }
      if (is('p18')) { v.ex = 'grin'; v.armL = 'point'; }
      if (is('p19')) { a.ex = 'warm'; a.armR = 'chest'; v.ex = 'shy'; }
      look(v, VP, AP, 30); if (!a.moving) look(a, AP, VP, 30);
      return done(); }
    // the fight (night)
    const v = stand('vlF', J3(VP), face(VP, AP), { seed: 3, ex: 'angry', armL: 'open', armR: 'point' }); const a = stand('akP', J3(AP), face(AP, VP), { seed: 2, ex: 'sad', armL: 'relax', armR: 'chest' });
    if (f > at(30, 0.5)) { v.armR = 'cross'; v.armL = 'cross'; v.ex = 'cry'; } if (is('c30b')) { a.ex = 'cry'; a.armR = 'relax'; }
    look(v, VP, AP, 30); look(a, AP, VP, 30); return done(); }

  // ---------------- HIS MOTHER'S KITCHEN ----------------
  if (set === 'apt') {
    if (is('p23')) { const m = stand('mma', P3_(MM), 60, { seed: 4, ex: 'shock', armR: 'mouth', armL: 'hold' }); m.head = [20, -6, 0]; return done(); }
    const m = stand('mma', P3_(MM), face(MM, MV), { seed: 4, ex: 'laugh', armR: 'point', armL: 'chest' }); const v = stand('vlD', P3_(MV), face(MV, MA), { seed: 3, ex: 'laugh', armL: 'mouth', armR: 'relax' }); look(m, MM, MV, 40); look(v, MV, MM, 40);
    return done(); }

  // ---------------- HER FAMILY'S TABLE ----------------
  if (set === 'bahay') {
    const n = sit('nvy', B3(NV), 90, 0.48, { seed: 6, ex: 'stern', armL: 'cross', armR: 'cross' }); const a = sit('akP', B3(BA), 0, 0.48, { seed: 2, ex: 'shy', armL: 'counter', armR: 'counter' }); const v = sit('vlD', B3(BV), 0, 0.48, { seed: 3, ex: 'grin', armL: 'counter', armR: 'counter' });
    look(n, NV, BA, 40); look(a, BA, NV, 50); look(v, BV, BA, 40);
    if (is('m26b')) { n.ex = 'laugh'; n.armR = 'offer'; n.armL = 'counter'; a.ex = 'grin'; v.ex = 'laugh'; }
    return done(); }

  // ---------------- THE COURT (dusk) ----------------
  if (set === 'court') {
    const m = sit('mgs', C3(CM), 0, CS, { seed: 5, ex: 'stern', armL: 'counter', armR: 'open' }); const a = sit('akC', C3(CA), 0, CS, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' });
    look(m, CM, CA, 50); look(a, CA, CM, 50); if (is('c33')) { a.ex = 'stern'; a.armR = 'chest'; } if (is('c34')) { a.ex = 'sad'; a.head = [0, 18, 0]; a.armR = 'holdHi'; phoneIn('akC'); }
    if (is('c32')) { a.head = [0, 16, 0]; }
    return done(); }

  // ---------------- THE FIRST-DATE PLACE ----------------
  if (set === 'resto') {
    const v = sit('vlR', R3(RV), 0, RS, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' });
    const a = is('u36') ? walk('akR', A(36) - 8, at(36, 0.8), [R3([1.0, 2.3]), R3([0.95, 1.3]), R3([0.55, 0.45])], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: face([0.55, 0.45], RV), stride: 0.85 }) : sit('akR', R3(RA), 180, RS, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' });
    if (is('u36')) look(v, RV, [a.x - X.resto, a.z], 40); else { look(v, RV, RA, 30); look(a, RA, RV, 30); }
    if (is('u37')) { a.ex = 'sad'; a.armR = 'chest'; }
    if (pre('u38')) { a.ex = 'cry'; a.armR = 'chest'; v.ex = 'cry'; v.armL = 'mouth'; }
    if (is('u39')) { v.ex = f > at(39, 0.4) ? 'laugh' : 'shock'; v.armL = 'mouth'; a.ex = 'shock'; }
    if (is('u40', 'u41', 'u42', 'u42b')) { v.ex = 'cry'; v.armR = 'offer'; prop('nb', 'vlR', 'hand', 1, [0, 0.0, 0.06], { s: 1.2 }); if (is('u42')) v.armL = 'face'; if (is('u42b')) { a.ex = 'moved'; } }
    if (is('u43')) { a.ex = 'moved'; a.armR = 'hold'; a.armL = 'hold'; prop('nb', 'akR', 'hand', 1, [0, 0.0, 0.06], { s: 1.2 }); a.head = [0, 18, 0]; }
    if (is('u44')) { v.ex = 'laugh'; a.ex = 'laugh'; v.armL = 'face'; a.armR = 'reach'; }
    if (pre('e4')) { v.ex = 'moved'; a.ex = 'moved'; v.armR = 'reach'; a.armR = 'reach'; if (is('e47')) { v.ex = 'warm'; a.ex = 'warm'; } }
    return done(); }
  return done();
};
