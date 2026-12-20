// "Laging Wala si Lola… Pero Laging Meron": shots, cameras, actors and overlays keyed to timing.js (30 fps). Ben narrates.
// Sets: bahay (Lola Pacing's house in Malolos: kitchen, table, papag, aparador, porch, gate, street), reg (the university registrar), office + condo (Makati), hosp, street (rain), gate (school).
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
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 2.35), r = yaw / D; return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.12, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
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

// ===== places (bahay local [x, z]) =====
const STOVE = [-2.42, -1.5];                    // Lola at the steamer (faces -x)
const PB = [1.95, -1.42], PL = [1.3, -1.42], PSH = 0.46;   // sitting on the papag edge, facing -z (toward the table)
const HEAD = [-1.95, -2.7], F1 = [-1.15, -3.45], F2 = [-0.35, -3.45], N1 = [-1.15, -1.95], N2 = [-0.35, -1.95];
const MRC = [1.15, -2.55];                      // Tita Mercy standing in the open patch (faces -x toward the table)
const KN = [1.8, -3.1];                         // Ben kneeling before the open tin (faces +z), the aparador on his right
const DOORI = [0.0, -0.7];
const SL = [-1.45, 1.38], SC1 = [-1.8, 2.85], SC2 = [-1.05, 2.9], SM = [0.25, 0.75];   // the stall: Ben behind it, customers in front, Mercy by the door
// registrar (X.reg): the window at z -1, the clerk behind it, Ben at the window, Lola's side door at x 3.3 z 1.6
const CLK = [0, -1.6], WIN = [0.0, -0.5], RB = [0.35, 0.75], RL = [0.95, 0.85];
// hospital (X.hosp): Lola in the bed (sits up), Ben on the stool, Mercy at the foot, the doctor
const KS = [0.55, -1.8], L16 = [-1.4, -1.0], T24 = [-1.3, -1.2], LT17 = [-0.3, 4.6], TM17 = [1.4, 4.3];
const LB = [-0.4, -0.65], BS = [0.62, -0.5], MF = [0.55, 0.95], DR = [1.45, 1.15];

// ===== shots =====
const DY = 'day', HM = 'home', NT = 'night', FL = 'flash', DU = 'dusk', DW = 'dawn', HSP = 'hosp', WK = 'gloom', ST = 'storm', HL = 'hall';
// HOOK: the night after the funeral. Ben on his knees before the open biscuit tin.
SH2('h1a', 0, at(1, 0.5), 'bahay', HM, [0.2, 1.5, -1.0], [1.8, 0.7, -2.9], 52, [0.9, 1.25, -1.7], [1.8, 0.75, -2.9], 44, { night: true, lampK: 0.55 });
TKS('h1b', at(1, 0.5), 'bahay', HM, 'bnB', 0, 0.62, 0.5, { fov: 34, night: true, lampK: 0.55, dy: -0.1 });
SH2('h2a', A(2) - 4, at(2, 0.45), 'bahay', HM, [1.15, 1.45, -1.75], [1.8, 0.1, -2.55], 44, [1.2, 1.3, -1.85], [1.8, 0.1, -2.55], 38, { night: true, lampK: 0.55 });
TKC('h2b', at(2, 0.45), 'bahay', HM, 'bnB', 0, -1, 0.56, 0.5, { deg: 26, night: true, lampK: 0.55 });
SH2('h3', A(3) - 4, Bn(3) + 10, 'bahay', HM, [1.95, 1.2, -3.45], [2.3, 1.0, -4.38], 40, [2.05, 1.15, -3.7], [2.3, 1.0, -4.38], 34, { night: true, lampK: 0.55 });
// ANG LOLA KONG TINDERA (memory): Mama leaves; the dawn kitchen; the market road
SH2('m4a', A(4) - 10, at(4, 0.55), 'bahay', FL, [0.1, 1.45, 8.8], [0.15, 1.0, 4.0], 48, [0.15, 1.4, 7.8], [0.15, 1.0, 4.0], 44);
TKC('m4b', at(4, 0.55), 'bahay', FL, 'bnK', 0, 1, 0.52, 0.46, { deg: 24, dy: -0.06 });
SH2('m5a', A(5) - 8, at(5, 0.4), 'bahay', DW, [-0.6, 1.6, -0.5], [-2.6, 1.0, -1.5], 50, [-0.9, 1.5, -0.7], [-2.6, 1.05, -1.5], 46, { night: true });
TKC('m5b', at(5, 0.4), 'bahay', DW, 'lpD', 60, 1, 0.62, 0.55, { deg: 30, night: true });
TKC('m6', A(6) - 4, 'bahay', DW, 'bnK', 180, -1, 0.5, 0.44, { deg: 24, dy: -0.06, night: true });
SH2('m7', A(7) - 8, Bn(7), 'bahay', DY, [-3.2, 1.4, 9.2], [-2.6, 1.4, 6.0], 46, [1.6, 1.4, 9.2], [1.6, 1.35, 6.0], 46);
TKC('m8', A(8) - 4, 'bahay', DY, 'bnK', face(KS, PL), 1, 0.5, 0.44, { deg: 30, dy: -0.06 });
TKC('m9', A(9) - 4, 'bahay', DY, 'lpD', 180, -1, 0.6, 0.54, { deg: 30 });
SH2('m10', A(10) - 6, Bn(10) + 4, 'bahay', HM, [0.7, 1.7, -0.6], [-1.1, 0.9, -3.2], 50, [0.6, 1.6, -0.8], [-1.1, 0.9, -3.2], 46, { night: true, lampK: 0.6 });
TKC('m11', A(11) - 4, 'bahay', DY, 'bnK', 180, 1, 0.62, 0.56, { deg: 26, dy: 0.0 });
// ANG PATAGONG BIGAY
TKC('p12', A(12) - 6, 'bahay', DY, 'mcD', -90, 1, 0.62, 0.55, { deg: 32 });
TKC('p13', A(13) - 4, 'bahay', DY, 'lpD', 90, -1, 0.6, 0.54, { deg: 30 });
TKC('p14b', A(14) - 4, 'bahay', DY, 'lpD', 90, 1, 0.56, 0.5, { deg: 34 });
SH2('p15', A(15) - 6, Bn(15), 'bahay', DY, [-0.6, 1.3, -3.25], [-0.35, 0.85, -2.0], 46, [-0.5, 1.2, -3.15], [-0.35, 0.82, -2.0], 40);
TKC('p16', A(16) - 2, 'bahay', DY, 'lpD', face(L16, N2), -1, 0.6, 0.54, { deg: 30 });
SH2('p17a', A(17) - 8, at(17, 0.4), 'bahay', DU, [0.55, 1.5, 9.6], [0.55, 1.2, 4.5], 50, [0.55, 1.45, 8.8], [0.55, 1.2, 4.5], 46, { night: true });
TKC('p17b', at(17, 0.4), 'bahay', DU, 'tmA', face(TM17, LT17), -1, 0.62, 0.55, { deg: 30, night: true });
TKC('p18', A(18) - 4, 'bahay', DU, 'lpM', face(LT17, TM17), -1, 0.6, 0.54, { deg: 30, night: true });
// ANG SAPATOS AT ANG HIKAW
SH2('s19', A(19) - 8, Bn(19), 'gate', DY, [0.25, 1.4, 6.3], [0.25, 1.0, 1.2], 50, [0.3, 1.35, 5.4], [0.35, 1.0, 1.6], 46);
TKS('s20', A(20) - 4, 'bahay', HM, 'bnT', 180, 0.56, 0.5, { fov: 34, night: true, lampK: 0.7, dy: -0.08 });
SH2('s21', A(21) - 4, Bn(21) + 6, 'bahay', HM, [1.62, 1.2, -3.5], [1.62, 0.9, -1.42], 48, [1.62, 1.15, -3.3], [1.62, 0.9, -1.42], 44, { night: true, lampK: 0.7 });
SH2('s22a', A(22) - 6, at(22, 0.5), 'bahay', DY, [0.0, 0.75, -1.5], [0.75, 0.12, -0.45], 40, [0.2, 1.3, -2.4], [-0.6, 1.05, -1.0], 46);
TKC('s22b', at(22, 0.5), 'bahay', DY, 'bnTn', 0, 1, 0.56, 0.5, { deg: 40 });
TKS('s23', A(23) - 4, 'bahay', DW, 'lpMn', -40, 0.46, 0.38, { fov: 32, night: true, dy: -0.06 });
TKC('s24', A(24) - 4, 'bahay', DW, 'bnTn', face(T24, STOVE), -1, 0.56, 0.5, { deg: 30, night: true });
TKC('s25', A(25) - 4, 'bahay', DW, 'lpMn', face(STOVE, T24), 1, 0.6, 0.54, { deg: 30, night: true });
TKS('s26', A(26) - 4, 'bahay', HM, 'lpMn', 60, 0.5, 0.44, { fov: 32, night: true, lampK: 0.55 });
// ANG ARAW NA NASAKTAN KO SIYA
TKC('a27', A(27) - 8, 'bahay', DY, 'bnS', -90, 1, 0.64, 0.56, { deg: 40 });
TKC('a28', A(28) - 4, 'bahay', DY, 'bnS', -90, -1, 0.6, 0.54, { deg: 32 });
TKC('a29', A(29) - 4, 'bahay', DY, 'lpMn', 90, 1, 0.6, 0.54, { deg: 30 });
TKS('a30a', A(30) - 6, 'bahay', HM, 'lpMn', 70, 0.62, 0.52, { fov: 34, night: true, lampK: 0.5 });
TKS('a30b', at(30, 0.62), 'bahay', HM, 'bnS', -90, 0.56, 0.5, { fov: 34, night: true, lampK: 0.5 });
// ANG ENROLLMENT
SH2('e31', A(31) - 8, Bn(31), 'bahay', DY, [-0.45, 1.3, -3.2], [-0.35, 0.95, -1.95], 46, [-0.4, 1.22, -3.1], [-0.35, 0.92, -1.95], 40);
TKC('e32', A(32) - 4, 'bahay', DY, 'mcD', -90, -1, 0.62, 0.56, { deg: 30 });
TKC('e33', A(33) - 4, 'bahay', DY, 'lpC', 90, 1, 0.6, 0.54, { deg: 30 });
SH2('e34', A(34) - 8, Bn(34), 'reg', HL, [-1.9, 1.6, 2.9], [0.2, 1.2, -0.6], 50, [-1.6, 1.55, 2.5], [0.3, 1.2, 0.0], 46);
SH2('e35', A(35) - 4, Bn(35), 'reg', HL, [-0.15, 1.5, 0.75], [0.0, 1.45, -1.6], 40, [-0.12, 1.5, 0.55], [0.0, 1.45, -1.6], 36);
SH2('e36', A(36) - 6, Bn(36) + 8, 'reg', HL, [-1.5, 1.45, 3.0], [1.6, 1.1, 1.2], 48, [-1.2, 1.4, 2.8], [1.2, 1.1, 1.0], 46);
TKC('e37', A(37) - 4, 'reg', HL, 'lpC', face(RL, RB), 1, 0.56, 0.5, { deg: 55 });
SH2('e38', A(38) - 4, Bn(38), 'reg', HL, [0.75, 1.45, 2.7], [0.65, 1.2, 0.8], 46, [0.7, 1.42, 2.45], [0.65, 1.22, 0.8], 42);
// ANG LUNGSOD (Makati)
SH2('c39', A(39) - 8, Bn(39), 'office', DY, [1.6, 1.6, 2.2], [0.0, 1.0, -0.5], 50, [1.3, 1.5, 1.8], [0.0, 1.0, -0.5], 46);
TKC('c40', A(40) - 4, 'bahay', DY, 'lpC', 90, -1, 0.6, 0.54, { deg: 30 });
TKC('c41', A(41) - 2, 'office', DY, 'bnA', 70, -1, 0.6, 0.54, { deg: 30 });
TKC('c42', A(42) - 2, 'bahay', DY, 'lpC', 90, 1, 0.56, 0.5, { deg: 28 });
TKC('c43', A(43) - 2, 'office', DY, 'bnA', 70, 1, 0.58, 0.52, { deg: 28 });
SH2('c44', A(44) - 6, Bn(44) + 6, 'condo', NT, [0.9, 1.4, 1.3], [-1.2, 0.9, -1.2], 46, [0.6, 1.35, 1.0], [-1.2, 0.9, -1.2], 42, { night: true, lampK: 0.8 });
TKC('c45', A(45) - 4, 'bahay', HM, 'lpC', 180, 1, 0.58, 0.52, { deg: 28, night: true, lampK: 0.55 });
// ANG TAWAG
TKC('t46a', A(46) - 10, 'office', DY, 'bnA', 70, 1, 0.6, 0.54, { deg: 26 });
TKC('t46b', at(46, 0.3), 'hosp', WK, 'mcP', 20, 1, 0.6, 0.54, { deg: 30 });
TKC('t46c', at(46, 0.82), 'office', DY, 'bnA', 70, -1, 0.5, 0.46, { deg: 22 });
TKS('t47', A(47) - 8, 'street', ST, 'bnH', 60, 1.0, 0.85, { fov: 40, dy: -0.25 });
TKC('t48', A(48) - 4, 'hosp', HSP, 'lpP', 0, 1, 0.56, 0.5, { deg: 32, dy: -0.08 });
TKC('t49', A(49) - 4, 'hosp', HSP, 'bnH', -90, 1, 0.6, 0.54, { deg: 32 });
TKC('t50', A(50) - 4, 'hosp', HSP, 'lpP', 0, 1, 0.52, 0.46, { deg: 34, dy: -0.08 });
TKS('t51', A(51) - 4, 'hosp', HSP, 'lpP', 40, 0.44, 0.38, { fov: 32, dy: -0.08 });
TKC('t52', A(52) - 4, 'hosp', HSP, 'bnH', -90, 1, 0.52, 0.48, { deg: 30 });
TKC('t53', A(53) - 8, 'hosp', WK, 'doc', face(DR, LB), -1, 0.62, 0.56, { deg: 30 });
SH2('t54', A(54) - 6, Bn(54) + 14, 'hosp', WK, [0.25, 1.6, 2.4], [0.4, 0.85, -0.35], 56, [0.25, 1.7, 2.75], [0.4, 0.85, -0.35], 58);
// ANG LATA NG BISKWIT
SH2('l55', A(55) - 10, Bn(55), 'bahay', HM, [1.25, 1.2, -1.7], [1.8, 0.6, -2.9], 48, [1.3, 1.15, -1.9], [1.8, 0.6, -2.9], 44, { night: true, lampK: 0.55 });
TKC('l56', A(56) - 4, 'bahay', HM, 'mcB', 95, 1, 0.6, 0.54, { deg: 30, night: true, lampK: 0.55 });
TKC('l57', A(57) - 4, 'bahay', HM, 'bnB', 0, 1, 0.52, 0.46, { deg: 24, night: true, lampK: 0.55 });
SH2('l58', A(58) - 6, Bn(58), 'bahay', HM, [1.6, 1.3, -1.9], [1.8, 0.8, -3.1], 44, [1.62, 1.25, -2.0], [1.8, 0.8, -3.1], 40, { night: true, lampK: 0.55 });
TKS('l59', A(59) - 6, 'bahay', DW, 'lpD', 60, 0.62, 0.5, { fov: 34, night: true, fx: { warm: 0.3 } });
SH2('l60', A(60) - 4, Bn(60) + 10, 'bahay', FL, [0.1, 1.45, 6.4], [0.0, 1.25, 2.6], 44, [0.1, 1.45, 5.6], [0.0, 1.28, 2.6], 38);
// ANG PAGPAPATULOY (a year later): the puto stall
SH2('k61a', A(61) - 10, at(61, 0.5), 'bahay', DY, [-1.45, 1.8, 4.9], [-1.45, 1.6, 1.6], 56, [-1.45, 1.75, 4.5], [-1.45, 1.55, 1.6], 52);
TKC('k61b', at(61, 0.5), 'bahay', DY, 'bnP', 0, 1, 0.58, 0.52, { deg: 30 });
TKC('k62', A(62) - 4, 'bahay', DY, 'tmB', 180, -1, 0.58, 0.52, { deg: 30 });
TKC('k63', A(63) - 4, 'bahay', DY, 'jj', 180, 1, 0.5, 0.44, { deg: 30, dy: -0.04 });
TKC('k64', A(64) - 4, 'bahay', DY, 'bnP', 0, -1, 0.58, 0.52, { deg: 28 });
TKC('k65', A(65) - 4, 'bahay', DY, 'bnP', face(SL, SC2), 1, 0.6, 0.54, { deg: 50 });
TKC('k66', A(66) - 4, 'bahay', DY, 'mcX', face(SM, SL), -1, 0.6, 0.54, { deg: 30 });
// ENDING
TKC('z67', A(67) - 8, 'bahay', DU, 'bnP', 0, 1, 0.56, 0.5, { deg: 24, night: true });
TKS('z68a', A(68) - 6, 'bahay', DU, 'bnP', 0, 0.6, 0.46, { fov: 34, night: true });
SH2('z68b', at(68, 0.72), TT, 'bahay', DU, [-1.7, 1.45, 3.4], [-1.9, 1.0, 0.7], 46, [-0.7, 2.4, 9.0], [-1.5, 1.2, 0.8], 50, { night: true });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(7) - 8, 'whip'], [A(12) - 6, 'zoom'], [A(17) - 8, 'whip'], [A(19) - 8, 'iris'], [A(27) - 8, 'zoom'], [A(31) - 8, 'iris'], [A(34) - 8, 'whip'],
  [A(39) - 8, 'iris'], [A(46) - 10, 'zoom'], [A(47) - 8, 'whip'], [A(48) - 4, 'whip'], [A(55) - 10, 'iris'], [A(59) - 6, 'zoom'], [A(61) - 10, 'iris'], [A(67) - 8, 'zoom']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 20 ? (f - (TT - 20)) / 20 : 0 });

// ===== overlays (no text in the first or last seconds; cards only in empty bands, never over a face) =====
const LOLA_AV = { bg: '#f2d8e8', skin: '#b07a52', hair: '#c8c4c4', top: '#8a8a94' };
export const OVERLAYS = [
  { a: A(4) + 12, b: at(4, 0.42), k: 'chip', text: 'MALOLOS, BULACAN • 1998', col: '#ffd88a', y: 300 },
  { a: at(4, 0.6), b: Bn(4), k: 'name', name: 'BEN', sub: 'walong taon noon', col: '#f2c84a', y: 1660 },
  { a: at(5, 0.45), b: Bn(5), k: 'name', name: 'LOLA PACING', sub: 'tindera ng puto', col: '#b89ad8', y: 1660 },
  { a: at(11, 0.42), b: Bn(11) + 4, k: 'lnote', y: 330 },
  { a: A(12) + 6, b: at(12, 0.6), k: 'name', name: 'TITA MERCY', sub: 'anak ni Lola', col: '#d8a030', y: 1660 },
  { a: at(17, 0.45), b: Bn(17), k: 'name', name: 'MANG TOMAS', sub: 'kapitbahay', col: '#e8843a', y: 1660 },
  { a: A(19) - 2, b: at(19, 0.4), k: 'chip', text: 'LABING-APAT NA TAON', col: '#ffd88a', y: 300 },
  { a: A(31) - 2, b: at(31, 0.4), k: 'chip', text: 'LABING-WALONG TAON', col: '#ffd88a', y: 300 },
  { a: A(34), b: at(34, 0.45), k: 'chip', text: 'HULING ARAW NG ENROLLMENT', col: '#ff9a8a', y: 300 },
  { a: A(39) - 2, b: at(39, 0.45), k: 'chip', text: 'MAKATI • 10 TAON ANG LUMIPAS', col: '#ffd88a', y: 300 },
  { a: A(41), b: Bn(41) + 4, k: 'lcall', name: 'Lola ❤', t0: 14, ...LOLA_AV, y: 260 },
  { a: A(43), b: Bn(43) + 4, k: 'lcall', name: 'Lola ❤', t0: 31, ...LOLA_AV, y: 260 },
  { a: at(44, 0.08), b: Bn(44) + 4, k: 'nweek' },
  { a: A(46) - 8, b: at(46, 0.28), k: 'lcall', name: 'Tita Mercy', ring: true, bg: '#f2e0b0', skin: '#b8804e', hair: '#2a1e1a', top: '#7a1e2e', y: 260 },
  { a: A(55) + 30, b: Bn(55), k: 'envs', items: [['Pang-tuition ni Ben', 560, -0.05], ['Pambili ng sapatos', 960, 0.04], ['Para sa kasal mo, apo ❤', 1360, -0.03]] },
  { a: at(57, 0.45), b: Bn(57) + 6, k: 'envs', items: [['Pamasahe pauwi ❤', 960, -0.03]] },
  { a: A(58) - 2, b: Bn(58) + 6, k: 'lletter', text: 'Lagi kong sinasabing wala, kasi gusto kong matuto kang magsikap at hindi umasa. Pero tuwing kailangan mo, laging meron. Ikaw lang ang tunay na yaman ni Lola. Itong huling sobre, pamasahe mo pauwi.' },
  { a: A(61) - 4, b: at(61, 0.35), k: 'chip', text: 'ISANG TAON ANG LUMIPAS', col: '#ffd88a', y: 300 },
];

// ===== world state =====
const inR = (f, a, b) => f >= a && f <= b;
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p); let lp = null;
  const pk = { parol: false, xl: false };
  if (set === 'bahay') {
    lp = { steamOn: is('m5a', 'm5b', 'm6', 's23', 's24', 's25', 'l59') };
    lp.bilao = is('p12', 'p13', 'p14a', 'p14b', 'e31', 'e32', 'e33', 'm9', 'm8') ; lp.coins = is('m10', 'a30a', 'a30b', 's26');
    lp.robot = is('m10'); if (is('m10')) lp.robotPos = [-1.3, 0.79, -2.95];
    lp.shoes = is('s22a'); lp.pic = pre('h') || pre('l5') || is('k61a', 'k61b', 'k62', 'k63', 'k64', 'k65', 'k66', 'z67', 'z68a', 'z68b');
    lp.tinOpen = pre('h') || is('l55', 'l56', 'l57', 'l58'); lp.tinOut = lp.tinOpen;
    lp.stall = pre('k6') || pre('z6');
    pk.ap = lp.tinOpen ? 1 : 0; pk.door = is('m4a', 'p17a', 'p18', 'l60', 'k61a', 'k66', 'z68b', 'p12', 'k65') || pre('k6') || pre('z6') ? 1 : 0;
    pk.gate = is('m4a', 'p17a', 'p18', 'l60') ? 1 : 0;
    const tx = (f2) => [lerp(1.6, 14, ss(win(f2, at(4, 0.15), at(4, 0.6)))), 7.0];
    pk.taxi = is('m4a') ? tx(f) : null; pk.taxiDoor = 0;
  }
  return { rain: is('t47') ? 1 : 0, rainX: X.street, rainZ: 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false }, ks: { xmas: false, sgabi: false, flutes: false },
    pw: { taxi: null }, pk, lp,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue lines only; Ben's narration has no mouth (1, 2 he cries aloud; 68 he speaks to the viewer). 58-60 are Lola's letter: no mouth.
const SPK = { 1: 'ben', 2: 'ben', 5: 'lola', 6: 'bata', 8: 'bata', 9: 'lola', 12: 'mercy', 13: 'lola', 14: 'lola', 17: 'tomas', 18: 'lola', 20: 'bata', 21: 'lola', 24: 'bata', 25: 'lola',
  28: 'bata', 29: 'lola', 32: 'mercy', 33: 'lola', 35: 'reg', 36: 'lola', 37: 'lola', 40: 'lola', 41: 'ben', 42: 'lola', 43: 'ben', 45: 'lola', 46: 'mercy', 48: 'lola', 49: 'ben', 50: 'lola', 51: 'lola',
  52: 'ben', 53: 'doc', 56: 'mercy', 62: 'tomas', 63: 'jj', 64: 'ben', 65: 'ben', 66: 'mercy', 68: 'ben' };
const BASE = { lpD: 'lola', lpDn: 'lola', lpM: 'lola', lpMn: 'lola', lpC: 'lola', lpP: 'lola', bnK: 'bata', bnT: 'bata', bnTn: 'bata', bnS: 'bata', bnE: 'bata',
  bnA: 'ben', bnH: 'ben', bnB: 'ben', bnP: 'ben', mcD: 'mercy', mcP: 'mercy', mcB: 'mercy', mcX: 'mercy', tmA: 'tomas', tmB: 'tomas', regR: 'reg', doc: 'doc', jj: 'jj' };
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
  const blend = (a, b) => ss(win(f, a, b));
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];
  const B3 = at_(X.bahay), H3 = at_(X.hosp), R3 = at_(X.reg), O3 = at_(X.office), C3 = at_(X.condo), G3 = at_(X.gate), S3 = at_(X.street);
  const SH_ = 0.48;
  const seat = (c, p, ry, o = {}) => sit(c, B3(p), ry, SH_, o);
  const papag = (c, p, ry, o = {}) => sit(c, B3(p), ry, PSH, o);
  const kneel = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'kneel', kneel: 1, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const EAR = [1.32, 0.58, 2.62]; const ear = (c, key = 'phone', side = -1) => { const o = L.find((a) => a.c === c); if (o) { if (side < 0) o.armL = EAR; else o.armR = EAR; } return prop(key, c, 'hand', side, [0, 0.05, 0.02], { rx: 0.1 }); };
  const lie = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, rx: -90, seed: o.seed ?? 1, ex: 'sleep', armL: 'relax', armR: 'relax', head: [0, 0, 0], noClip: true, ...o });

  // ---------------- THE HOUSE ----------------
  if (set === 'bahay') {
    // hook + the tin (night after the funeral): Ben on his knees before the aparador
    if (pre('h') || is('l55', 'l56', 'l57', 'l58')) {
      const b = kneel('bnB', B3(KN), 0, { seed: 2, ex: 'cry', armL: 'hold', armR: 'hold', head: [0, 18, 0] }); prop('env', 'bnB', 'hand', 1, [0, 0, 0.05], { s: 1.0 });
      if (is('h1b')) { b.armL = 'open'; b.armR = 'hold'; b.head = [0, -4, 0]; b.ex = f > at(1, 0.75) ? 'cry' : 'angry'; }
      if (is('h2b')) { b.head = [0, 10, 0]; }
      if (is('l56', 'l57', 'l58')) { const m = stand('mcB', B3([0.95, -3.0]), face([0.95, -3.0], KN), { seed: 4, ex: 'cry', armL: 'mouth', armR: 'chest' }); if (is('l57')) m.armL = 'face'; }
      if (is('l57')) { b.ex = 'moved'; b.head = [0, 14, 0]; }
      return done(); }
    // Mama leaves (the gate, morning)
    if (pre('m4')) {
      const n = stand('lpD', B3([-0.2, 3.95]), 10, { seed: 3, ex: 'sad', armR: 'reach', armL: 'relax' }); const k = stand('bnK', B3([0.45, 4.05]), 0, { seed: 2, ex: 'cry', armR: 'wave', armL: 'relax' });
      look(k, [0.45, 4.05], [lerp(1.6, 14, ss(win(f, at(4, 0.15), at(4, 0.6)))), 7.0], 50); look(n, [-0.2, 3.95], [0.45, 4.05], 30); n.head[1] = 14;
      if (f > at(4, 0.6)) { k.armR = 'face'; k.ex = 'cry'; }
      return done(); }
    // dawn: the steamer; the kid on the papag
    if (pre('m5') || is('m6')) {
      const r = is('m5a') ? 45 : face(STOVE, PB);
      const n = stand('lpD', B3(STOVE), r, { seed: 3, ex: 'laugh', armR: 'offer', armL: 'hold' }); if (is('m5a')) { n.armR = 'hold'; n.armL = 'hold'; n.ex = 'smile'; }
      prop('putoP', 'lpD', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 });
      const k = papag('bnK', PB, 180, { seed: 2, ex: 'drowsy', armL: 'counter', armR: 'counter' }); look(k, PB, STOVE, 40);
      if (is('m6')) { k.ex = f > at(6, 0.55) ? 'grin' : 'drowsy'; k.armR = f > at(6, 0.55) ? 'hold' : 'face'; if (f > at(6, 0.55)) prop('putoP', 'bnK', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }), L.splice(L.findIndex((o) => o.p === 'putoP' && o.on === 'lpD'), 1); }
      return done(); }
    // the market road: bilao on her head, umbrella in hand; the kid trails her
    if (is('m7')) {
      const n = walk('lpD', A(7) - 8, Bn(7), [B3([-4.2, 6.0]), B3([3.0, 6.0])], { seed: 3, ex: 'smile', armLw: 'holdHi', armRw: 'hold', stride: 0.75 }); prop('bilaoH', 'lpD', 'head', 1, [0, 0.2, 0], { s: 1.0 }); prop('umbY', 'lpD', 'hand', 1, [0, 0, 0], { s: 1.0 });
      walk('bnK', A(7) - 8, Bn(7), [B3([-5.0, 5.55]), B3([2.2, 5.55])], { seed: 2, ex: 'grin', armLw: 'swing', armRw: 'swing', stride: 0.55 });
      return done(); }
    // the robot plea (on the papag)
    if (is('m8', 'm9')) {
      const n = papag('lpD', PL, 180, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' }); look(n, PL, KS, 30);
      const k = stand('bnK', B3(KS), face(KS, PL), { seed: 2, ex: 'shy', armL: 'reach', armR: 'reach', head: [0, -10, 0] });
      if (is('m9')) { n.ex = 'laugh'; n.armR = 'open'; k.ex = 'sad'; k.armL = 'relax'; k.armR = 'relax'; k.head = [0, 6, 0]; }
      return done(); }
    // night: Lola counts coins at the table; the kid asleep on the papag; the robot
    if (is('m10')) { const n = seat('lpD', F1, 0, { seed: 3, ex: 'sad', armR: 'count', armL: 'counter', head: [0, 18, 0] });
      lie('bnK', B3([1.3, -1.25], 0.47), -90, { seed: 2 }); return done(); }
    if (is('m11')) { const k = papag('bnK', PB, 180, { seed: 2, ex: 'laugh', armL: 'hold', armR: 'hold' }); prop('robotP', 'bnK', 'hand', 1, [0, 0.0, 0.08], { s: 0.9 }); return done(); }
    // Tita Mercy scolds; Lola gives in, then slips the bill to the kid
    if (pre('p12') || is('p13')) {
      const m = stand('mcD', B3(MRC), -90, { seed: 4, ex: 'stern', armL: 'hips', armR: 'point' }); const n = seat('lpD', HEAD, 90, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' }); look(n, HEAD, MRC, 30);
      const k = seat('bnK', F2, 0, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); look(k, F2, MRC, 40);
      if (is('p13')) { m.armR = 'cross'; m.armL = 'cross'; n.ex = 'warm'; n.armR = 'open'; }
      return done(); }
    if (pre('p14')) {
      const n = stand('lpD', B3([-0.55, -1.35]), face([-0.55, -1.35], [0.05, -1.6]), { seed: 3, ex: 'grin', armR: 'offer', armL: 'mouth' }); prop('bill', 'lpD', 'hand', 1, [0, 0, 0.04], { s: 1.0 });
      const k = stand('bnK', B3([0.05, -1.6]), face([0.05, -1.6], [-0.55, -1.35]), { seed: 2, ex: 'grin', armR: 'reach', armL: 'relax' }); look(n, [-0.55, -1.35], [0.05, -1.6], 30); n.head[1] = 10;
      return done(); }
    if (is('p15', 'p16')) {
      const k = seat('bnK', N2, 180, { seed: 2, ex: 'smile', armR: 'reach', armL: 'counter', head: [0, 20, 0] }); add({ p: 'drawing', at: B3([-0.35, -2.4], 0.8), rx: -1.45, ry: 180, s: 0.6 });
      if (is('p16')) { const n = stand('lpD', B3(L16), face(L16, N2), { seed: 3, ex: 'warm', armL: 'chest', armR: 'relax' }); look(n, L16, N2, 30); }
      return done(); }
    // dusk: home late from the market; Mang Tomas at his gate across the street
    if (pre('p17') || is('p18')) {
      const n = is('p17a') ? walk('lpM', A(17) - 8, at(17, 0.36), [B3([-1.3, 4.85]), B3(LT17)], { seed: 3, ex: 'smile', armLw: 'holdHi', armRw: 'swing', ry: face(LT17, TM17), stride: 0.75 }) : stand('lpM', B3(LT17), face(LT17, TM17), { seed: 3, ex: 'smile', armL: 'holdHi', armR: 'relax' });
      prop('bilaoH', 'lpM', 'head', 1, [0, 0.2, 0], { s: 1.0 }); if (!n.moving) { n.armL = 'relax'; n.armR = is('p18') ? 'chest' : 'wave'; }
      const t = stand('tmA', B3(TM17), face(TM17, LT17), { seed: 5, ex: 'laugh', armR: 'point', armL: 'hips' });
      if (is('p18')) { n.ex = 'warm'; t.ex = 'smile'; t.armR = 'relax'; }
      return done(); }
    // 14: the torn shoes; the night on the papag
    if (is('s20', 's21')) {
      const k = papag('bnT', PB, 180, { seed: 2, ex: 'cry', armL: 'face', armR: 'counter', head: [0, 14, 0] });
      const n = papag('lpM', PL, 120, { seed: 3, ex: 'warm', armR: 'reach', armL: 'counter' }); look(n, PL, PB, 30);
      if (is('s20')) { n.ex = 'sad'; n.armR = 'counter'; k.armL = 'open'; k.armR = 'face'; k.ex = 'cry'; k.head = [0, -2, 0]; }
      return done(); }
    if (pre('s22')) {
      const c = is('s22a') ? 'bnT' : 'bnTn'; const k = stand(c, B3(is('s22a') ? [-0.6, -1.0] : [0.35, -1.15]), is('s22a') ? face([-0.6, -1.0], [0.75, -0.45]) : 0, { seed: 2, ex: is('s22a') ? 'shock' : 'laugh', armL: 'mouth', armR: 'relax' });
      if (is('s22b')) { k.armL = 'open'; k.armR = 'open'; k.head = [0, 22, 0]; } else k.head = [0, 18, 0];
      return done(); }
    if (is('s23', 's24', 's25')) {
      const n = stand('lpMn', B3(STOVE), is('s23') ? -90 : face(STOVE, T24), { seed: 3, ex: is('s25') ? 'grin' : 'neutral', armR: 'hold', armL: 'hold' });
      if (is('s25')) { n.armR = 'open'; n.armL = 'relax'; }
      const k = stand('bnTn', B3(T24), face(T24, STOVE), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' }); if (is('s23')) L.splice(L.indexOf(k), 1); if (is('s25')) k.ex = 'sad';
      return done(); }
    if (is('s26')) { const n = seat('lpMn', HEAD, 90, { seed: 3, ex: 'sad', armL: 'chest', armR: 'counter', head: [0, 12, 0] }); return done(); }
    // the day he hurt her
    if (is('a27', 'a28', 'a29')) {
      const LP_ = [-0.9, -1.4], TP_ = [0.3, -1.4];
      const n = stand('lpMn', B3(LP_), 90, { seed: 3, ex: 'sad', armL: 'hold', armR: 'hold' }); prop('bilaoH', 'lpMn', 'hand', 1, [-0.12, -0.05, 0.12], { s: 1.0 });
      const k = stand('bnS', B3(TP_), -90, { seed: 2, ex: 'angry', armR: 'point', armL: 'hips' });
      if (is('a27')) { k.armR = 'relax'; k.armL = 'relax'; k.ex = 'stern'; }
      if (is('a28') && f > at(28, 0.5)) { k.armR = 'open'; k.armL = 'open'; }
      if (is('a29')) { n.ex = 'sad'; n.armL = 'relax'; n.armR = 'chest'; k.ex = 'stern'; k.armR = 'relax'; k.armL = 'relax'; L.splice(L.findIndex((o) => o.p === 'bilaoH'), 1); }
      return done(); }
    if (is('a30a', 'a30b')) {
      if (is('a30a')) { seat('lpMn', HEAD, 90, { seed: 3, ex: 'cry', armR: 'count', armL: 'face', head: [0, 14, 0] }); }
      else { stand('bnS', B3([1.4, -2.1]), -90, { seed: 2, ex: 'cry', armL: 'chest', armR: 'relax', head: [0, 6, 0] }); }
      return done(); }
    // enrollment: the acceptance letter, Mercy says no
    if (pre('e3')) {
      const k = seat('bnE', N2, 180, { seed: 2, ex: 'sad', armR: 'holdHi', armL: 'counter' }); prop('paper2', 'bnE', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 });
      const m = stand('mcD', B3(MRC), -100, { seed: 4, ex: 'stern', armL: 'cross', armR: 'cross' }); const n = seat('lpC', HEAD, 90, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' });
      if (is('e31')) { k.ex = 'smile'; L.splice(L.indexOf(m), 1); }
      if (is('e32')) { m.armR = 'open'; m.armL = 'hips'; look(m, MRC, N2, 30); } if (is('e33')) { n.ex = 'sad'; n.head = [0, 12, 0]; }
      look(k, N2, is('e33') ? HEAD : MRC, 40);
      return done(); }
    // Lola on the phone (Ben in Makati)
    if (is('c40', 'c42')) { const n = seat('lpC', HEAD, 90, { seed: 3, ex: 'laugh', armR: 'counter', armL: 'counter' }); ear('lpC', 'phoneL'); if (is('c42')) n.ex = 'grin'; return done(); }
    if (is('c45')) { const n = papag('lpC', PL, 180, { seed: 3, ex: 'sad', armR: 'mouth', armL: 'counter' }); ear('lpC', 'phoneL'); if (f > at(45, 0.3)) n.ex = 'smile'; return done(); }
    // memory: dawn at the steamer; Lola waving at the gate
    if (is('l59')) { stand('lpD', B3(STOVE), 45, { seed: 3, ex: 'warm', armR: 'offer', armL: 'chest' }); prop('putoP', 'lpD', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }); return done(); }
    if (is('l60')) { stand('lpD', B3([0.0, 2.9]), 0, { seed: 3, ex: 'warm', armR: 'wave', armL: 'chest' }); return done(); }
    // a year later: the stall
    if (pre('k6')) {
      const b = stand('bnP', B3(SL), 0, { seed: 2, ex: 'smile', armL: 'hold', armR: 'hold' });
      if (!is('k61a', 'k61b')) {
        const t = stand('tmB', B3(SC1), face(SC1, SL), { seed: 5, ex: 'laugh', armR: 'relax', armL: 'relax' }); const j = stand('jj', B3(SC2), face(SC2, SL), { seed: 6, ex: 'grin', armR: 'reach', armL: 'relax', head: [0, -12, 0] });
        if (is('k62')) { t.ex = 'moved'; t.armR = 'chest'; b.ex = 'moved'; } if (is('k63')) { j.armR = 'point'; j.armL = 'reach'; }
        if (is('k64')) { b.ex = 'grin'; b.armR = 'open'; b.armL = 'relax'; look(b, SL, SC2, 30); }
        if (is('k65', 'k66')) { b.ry = face(SL, SC2); b.ex = 'grin'; b.armR = is('k65') ? 'offer' : 'relax'; j.ex = 'laugh'; if (is('k65')) prop('bill2', 'bnP', 'hand', 1, [0, 0, 0.04], { s: 1.0 }); }
        if (is('k66')) { const m = stand('mcX', B3(SM), face(SM, SL), { seed: 4, ex: 'laugh', armR: 'point', armL: 'chest' }); b.ex = 'laugh'; b.ry = face(SL, SM); }
      }
      return done(); }
    // ending: the porch bench at dusk, the last envelope
    if (pre('z')) { const b = sit('bnP', B3([-2.0, 0.62]), 0, 0.47, { seed: 2, ex: 'moved', armR: 'hold', armL: 'counter', head: [0, 14, 0] }); prop('env', 'bnP', 'hand', 1, [0, 0, 0.05], { s: 1.0 });
      if (pre('z68')) { b.ex = 'warm'; b.head = breath(f, 2); } return done(); }
    return done(); }

  // ---------------- SCHOOL GATE (14) ----------------
  if (set === 'gate') {
    const k = walk('bnT', A(19) - 8, Bn(19) - 20, [G3([0.2, 0.2]), G3([0.4, 2.0])], { seed: 2, ex: 'sad', armLw: 'relax', armRw: 'relax', stride: 0.6, ry: 10 }); k.head = [0, 20, 0];
    [['tB', [-1.05, 1.4], 21, 'point'], ['tG', [1.05, 1.1], 22, 'mouth'], ['kB', [-0.85, 0.45], 23, 'point']].forEach(([c, p, s2, a]) => { const o = stand(c, G3(p), face(p, [0.4, 1.8]), { seed: s2, ex: 'laugh', armR: a, armL: 'hips' }); });
    return done(); }

  // ---------------- REGISTRAR ----------------
  if (set === 'reg') {
    const c = stand('regR', R3(CLK), 0, { seed: 9, ex: 'stern', armL: 'relax', armR: 'relax' }); if (is('e35')) { c.armR = 'open'; }
    if (is('e34')) { walk('bnE', A(34) - 8, Bn(34) - 10, [R3([0.0, -0.45]), R3(RB)], { seed: 2, ex: 'sad', armLw: 'relax', armRw: 'hold', armR: 'hold', ry: 170, stride: 0.6 }); prop('paper2', 'bnE', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }); return done(); }
    const b = stand('bnE', R3(RB), is('e35') ? 170 : 60, { seed: 2, ex: 'sad', armL: 'relax', armR: 'hold' });
    const run = is('e36');
    const n = run ? walk('lpC', A(36) - 6, at(36, 0.75), [R3([3.7, 1.6]), R3([2.4, 1.3]), R3(RL)], { seed: 3, ex: 'laugh', armLw: 'swing', armRw: 'hold', armR: 'hold', run: true, stride: 0.95, ry: face(RL, RB) }) : stand('lpC', R3(RL), face(RL, RB), { seed: 3, ex: 'laugh', armR: 'offer', armL: 'chest' });
    if (!is('e35')) prop('supot', 'lpC', 'hand', 1, [0, -0.04, 0.03], { s: 1.0 }); else L.splice(L.indexOf(n), 1);
    if (run) { b.ex = 'shock'; b.ry = 60; look(b, RB, [2.4, 1.3], 50); }
    if (is('e37')) { b.ex = 'cry'; b.armL = 'mouth'; n.ex = 'laugh'; }
    if (is('e38')) { n.x = R3([0.85, 0.8])[0]; n.z = 0.8; b.x = R3([0.45, 0.8])[0]; b.z = 0.8; n.ry = -90; b.ry = 90; b.armL = b.armR = 'wrapLo'; n.armL = n.armR = 'wrap'; b.hugs = 'lpC'; n.hugs = 'bnE'; b.ex = 'cry'; n.ex = 'moved'; n.head = [30, 0, 0]; b.head = [-25, 8, 0]; L.splice(L.findIndex((o) => o.p === 'supot'), 1); }
    return done(); }

  // ---------------- OFFICE / CONDO (Makati) ----------------
  if (set === 'office') {
    const b = sit('bnA', O3([0, -0.55]), 70, 0.48, { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' });
    if (is('c41', 'c43', 't46a', 't46c')) { ear('bnA', 'phone'); b.armR = 'relax'; b.ex = is('c41') ? 'laugh' : 'neutral'; }
    if (is('t46a')) { b.ex = f > A(46) + 30 ? 'shock' : 'neutral'; } if (is('t46c')) { b.ex = 'cry'; b.armR = 'mouth'; }
    return done(); }
  if (set === 'condo') { const b = sit('bnA', C3([-1.2, -1.3]), 0, 0.43, { seed: 2, ex: 'sad', armR: 'holdHi', armL: 'counter', head: [0, 14, 0] }); prop('phone', 'bnA', 'hand', 1, PH, { s: 1.0 }); return done(); }

  // ---------------- THE STORM ROAD ----------------
  if (set === 'street') { walk('bnH', A(47) - 8, Bn(47) + 8, [S3([-4.6, 1.0]), S3([3.6, 1.0])], { seed: 2, ex: 'cry', armLw: 'swing', armRw: 'hold', run: true, stride: 1.2, lean: 0.2 }); prop('duffel', 'bnH', 'hand', 1, [0, 0.02, 0], { s: 0.9 }); return done(); }

  // ---------------- HOSPITAL ----------------
  if (set === 'hosp') {
    const gone = is('t53', 't54') || (is('t46b'));
    const n = gone ? lie('lpP', H3([-0.4, 0.4], 0.62), 0, { seed: 3 }) : sit('lpP', H3(LB), 0, 0.64, { seed: 3, ex: 'warm', armL: 'relax', armR: 'relax', straight: true, lean: -0.3, head: [14, 6, 0] });
    if (is('t46b')) { const m = stand('mcP', H3(MF), 20, { seed: 4, ex: 'cry', armR: 'chest', armL: 'relax' }); ear('mcP', 'phone'); return done(); }
    const b = gone ? stand('bnH', H3([1.02, -0.12]), -70, { seed: 2, ex: 'cry', armL: 'reach', armR: 'face', head: [0, 18, 0] }) : sit('bnH', H3(BS), -90, 0.48, { seed: 2, ex: 'cry', armR: 'reach', armL: 'counter' });
    const m = stand('mcP', H3(gone ? [-1.3, 0.3] : MF), face(gone ? [-1.3, 0.3] : MF, LB), { seed: 4, ex: 'cry', armL: 'face', armR: 'chest' });
    if (!gone) { n.armR = is('t50', 't51', 't52') ? 'reach' : 'relax'; n.head = headTo(LB, 0, BS, f, 3, 40); n.head[1] = 8;
      if (is('t48')) n.ex = 'warm'; if (is('t50', 't51')) n.ex = 'warm'; if (is('t51')) n.ex = 'grin'; if (is('t52')) { b.ex = 'laugh'; b.armL = 'face'; } if (is('t49')) { b.armR = 'open'; } }
    if (is('t53', 't54')) { const d = stand('doc', H3(DR), face(DR, LB), { seed: 8, ex: 'sad', armL: 'relax', armR: 'chest' }); if (is('t54')) L.splice(L.indexOf(d), 1); }
    return done(); }
  return done();
};
