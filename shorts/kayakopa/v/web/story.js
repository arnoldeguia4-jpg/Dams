// "Kaya Ko Pa, 'Nak": shots, cameras, actors and overlays keyed to timing.js (30 fps). PAOLO narrates; ROSA, the boy and the extras talk.
// Sets: house (X.house), kpista, kkalye, klaba, kopis, kbus, hosp, kradyo. Close-up cameras sit on the face side of whoever talks.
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
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 3.8), r = yaw / D, u = o.up1 != null ? lerp(o.up ?? 0.04, o.up1, t) : (o.up ?? 0.04); return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.12, 0], off: [Math.sin(r) * d, u, Math.cos(r) * d], fov: o.fov || 32, roll: o.roll }; };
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
// house: the table (x 0.05..1.15, z -0.6..0, top 0.745), stools (-0.1,-0.3) (1.3,-0.3) seat 0.45, bench (-1.0,0.1) seat 0.47, open front +z
const PH = [1.45, 0.7], PT = [1.22, 0.28], RH0 = [0.15, 0.72], BITS = [0.5, 0.75], RK = [0.12, 0.78];
const SB = [-0.1, -0.3], SR = [1.3, -0.3];
// klaba: Rosa's low stool (-0.3,-0.5) seat 0.3 facing the basin; the radio stool (-1.0,-0.45) top 0.38; the gate gap in the right fence (x 6, z 2.2..3.2)
const RW = [-0.3, -0.5], RADIO = [-1.0, 0.385, -0.45], KB = [0.45, 0.55], KBs = [1.05, 0.95];
// kpista: the stage deck at y 0.8
const RS = [0, -1.7], HS = [1.35, -1.55];
const CROWD = [['kkCr1', [-1.7, 0.6]], ['kkM1', [-0.95, 1.0]], ['kkCr3', [-0.1, 0.65]], ['kkM2', [0.75, 1.05]], ['kkCr2', [1.6, 0.7]], ['kkKid', [-1.4, 1.75]], ['kkCr4', [-0.4, 1.9]], ['kkTess', [0.6, 2.0]], ['kkTatay', [1.7, 1.8]]];
// kkalye: the road x -2.2..2.2; the school gate at z -10
const GP = [1.0, -8.0], GC = [1.6, -8.6], G2 = [2.2, -8.0], G3 = [1.6, -7.4];
// kbus: Paolo's window seat (bus floor 1.0, seat top 1.47), Rosa on the platform below the window
const PB = [0.98, -0.05], RB = [0.24, 0.42];
// hosp
const BEDP = [-0.4, -0.72], PK = [0.34, -0.42], NU = [0.95, 0.95];
// kopis: the cashier window (local 0), the office (local 10)
const PC = [0, -0.35], CA = [-0.28, -1.78], PO = [10, -1.15];
// kradyo: studio chairs (local 0), the laundry (local 14)
const DJ = [-0.55, -1.05], PS = [0.55, -1.05], PE = [15.3, 1.7];
const MOMS = [['kkM1', [-2.95, -4.25]], ['kkM2', [-2.25, -4.25]], ['kkCr2', [0.35, -4.25]], ['kkTess', [2.25, -4.25]], ['kkCr4', [2.95, -4.25]]];

const DY = 'day', NT = 'night', HO = 'home', DU = 'dusk', ST = 'storm', HP = 'hosp';
const fRP = face(RH0, PH), fPR = face(PH, RH0);
// the throw: Paolo lifts the radio over his head and throws it to the floor
const THROW = (n) => n === 1 ? { lift: Bn(3) + 14, fly: Bn(3) + 26, hit: Bn(3) + 36 } : { lift: Bn(41) + 4, fly: Bn(41) + 18, hit: Bn(41) + 30 };
// the flood walk: Rosa carries Bata on her shoulders up the flooded road
const FLW = [A(19) - 24, Bn(21) + 20], FLP = [[0.3, 0, 7.2], [0.3, 0, -7.6]];
const busZ = (f) => { const a = at(46, 0.55); if (f < a) return 0; return -9 * ss(win(f, a, Bn(46) + 60)) ** 1.6; };

// ===== shots =====
// HOOK: night, rain, the shouting; the radio smashed; Rosa on her knees
SH2('h1', 0, at(1, 0.48), 'house', HO, [2.5, 1.6, 2.6], [0.75, 1.15, 0.7], 50, [2.3, 1.55, 2.35], [0.75, 1.15, 0.7], 46, { night: true, kicks: [[30, 0.6]] });
TKC('h1b', at(1, 0.48), 'house', HO, 'kkPaoY', fPR, 1, 0.5, 0.42, { deg: 34, night: true });
TKC('h2', A(2) - 6, 'house', HO, 'kkRosaO', fRP, -1, 0.46, 0.4, { deg: 34, night: true });
TKC('h3', A(3) - 6, 'house', HO, 'kkPaoY', fPR, 1, 0.42, 0.36, { deg: 30, night: true, kicks: [[A(3) + 6, 0.8]] });
SH2('h3b', Bn(3) - 4, A(4) - 4, 'house', HO, [0.2, 1.5, 3.0], [0.9, 1.0, 0.4], 46, [0.25, 1.45, 2.8], [0.8, 0.8, 0.6], 44, { night: true, kicks: [[THROW(1).hit, 1.4]] });
TKS('h4', A(4) - 4, 'house', HO, 'kkRosaO', 60, 0.42, 0.36, { night: true, dy: -0.1, up: 0.12 });
SH2('h5', at(4, 0.92), Bn(5) + 6, 'house', HO, [0.9, 1.75, 5.2], [0.5, 0.75, 0.6], 40, [0.8, 1.45, 3.6], [0.45, 0.6, 0.7], 34, { night: true });
// THE VOICE OF ROSA (1998): the fiesta stage; the invitation; the father leaves
SH2('f6', A(6) - 18, at(6, 0.55), 'kpista', NT, [3.0, 2.7, 4.4], [0, 1.9, -1.6], 46, [2.5, 2.6, 3.7], [0, 1.9, -1.6], 42, { night: true });
TKC('f6b', at(6, 0.55), 'kpista', NT, 'kkRosaY', 0, 1, 0.55, 0.46, { deg: 28, night: true });
SH2('f7', A(7) - 4, at(7, 0.55), 'kpista', NT, [-2.8, 2.6, 3.4], [0.2, 1.85, -1.5], 44, [-2.4, 2.55, 3.0], [0.2, 1.9, -1.5], 40, { night: true });
TKC('f7b', at(7, 0.55), 'kpista', NT, 'kkRosaY', 0, -1, 0.5, 0.42, { deg: 26, night: true });
TKC('f8', A(8) - 4, 'kpista', NT, 'kkHost', -40, 1, 0.48, 0.42, { deg: 30, night: true });
SH2('f8b', at(8, 0.55), Bn(8) + 6, 'kpista', NT, [0.7, 2.7, 3.4], [0.6, 1.85, -1.6], 44, [0.65, 2.65, 3.0], [0.6, 1.85, -1.6], 40, { night: true, kicks: [[at(8, 0.6), 0.5]] });
SH2('f9', A(9) - 6, Bn(9) + 4, 'house', DY, [-0.25, 1.25, 2.1], [-1.0, 0.9, 0.1], 40, [-0.45, 1.15, 1.6], [-1.0, 0.9, 0.1], 36);
SH2('f10', A(10) - 6, at(10, 0.55), 'kkalye', DU, [-0.9, 1.55, 5.4], [-0.7, 1.1, -3.0], 44, [-0.85, 1.55, 5.1], [-0.6, 1.1, -4.5], 44);
TKC('f10b', at(10, 0.55), 'kkalye', DU, 'kkRosaYs', 165, -1, 0.5, 0.44, { deg: 34 });
// THE LABAHAN: morning, the washing, the singing, the boy
SH2('k11', A(11) - 18, Bn(11) + 4, 'klaba', DY, [2.2, 1.8, 4.8], [-0.3, 0.8, -0.6], 46, [1.7, 1.6, 4.0], [-0.3, 0.75, -0.6], 42);
TKC('k12', A(12) - 4, 'klaba', DY, 'kkRosa', 0, 1, 0.52, 0.46, { deg: 26 });
SH2('k12b', at(12, 0.62), Bn(12) + 4, 'klaba', DY, [-0.45, 0.72, 0.75], [-1.0, 0.52, -0.45], 34, [-0.55, 0.7, 0.6], [-1.0, 0.52, -0.45], 32);
TKC('k13', A(13) - 4, 'klaba', DY, 'kkBata', face(KB, RW), -1, 0.4, 0.36, { deg: 30 });
TKC('k14', A(14) - 4, 'klaba', DY, 'kkRosa', 0, -1, 0.48, 0.42, { deg: 30 });
TKC('k15', A(15) - 4, 'klaba', DY, 'kkBata', face(KB, RW), -1, 0.42, 0.38, { deg: 34 });
TKC('k16', A(16) - 4, 'klaba', DY, 'kkRosa', 0, 1, 0.46, 0.4, { deg: 30 });
SH2('k17', A(17) - 6, at(17, 0.36), 'klaba', DY, [1.35, 1.45, -1.55], [0.35, 1.45, -2.0], 42, [1.25, 1.45, -1.6], [0.35, 1.5, -2.0], 40);
SH2('k17b', at(17, 0.36), at(17, 0.68), 'klaba', DY, [0.5, 0.98, 0.85], [-0.3, 0.5, -0.25], 38, [0.45, 0.95, 0.75], [-0.3, 0.52, -0.25], 36);
TKC('k17c', at(17, 0.68), 'klaba', DY, 'kkRosa', 0, -1, 0.5, 0.44, { deg: 24 });
SH2('k18', A(18) - 6, Bn(18) + 20, 'klaba', DY, [0.4, 1.2, 1.4], [-0.3, 0.85, -0.5], 38, [0.3, 1.15, 1.1], [-0.3, 0.85, -0.5], 34);
// THE FLOOD: Rosa carries the boy to school on her shoulders
SH2('w19', A(19) - 24, at(19, 0.6), 'kkalye', 'gloom', [1.4, 1.5, 1.0], [0.3, 1.35, 6.0], 42, [1.3, 1.5, 0.4], [0.3, 1.4, 3.0], 42);
SH2('w19b', at(19, 0.6), Bn(19) + 4, 'kkalye', 'gloom', [2.6, 1.35, 0.0], [0.3, 1.4, 1.2], 40, [2.6, 1.35, -1.0], [0.3, 1.4, 0.0], 38);
TKC('w20', A(20) - 4, 'kkalye', 'gloom', 'kkBata', 180, 1, 0.42, 0.38, { deg: 30 });
TKC('w21', A(21) - 4, 'kkalye', 'gloom', 'kkRosa', 180, -1, 0.48, 0.42, { deg: 30 });
// THE BIRTHDAY: a pandesal with a candle, the radio, the song
SH2('b22', A(22) - 18, Bn(22) + 4, 'house', HO, [0.6, 1.65, 3.5], [0.6, 0.9, -0.3], 48, [0.6, 1.55, 3.1], [0.6, 0.9, -0.3], 44, { night: true });
SH2('b23', A(23) - 4, Bn(23) + 4, 'house', HO, [0.35, 1.3, 1.3], [1.05, 0.95, -0.4], 42, [0.4, 1.25, 1.15], [1.05, 0.95, -0.4], 40, { night: true });
TKC('b24', A(24) - 6, 'house', HO, 'kkRosa', -90, 1, 0.48, 0.42, { deg: 30, night: true });
TKC('b25', A(25) - 4, 'house', HO, 'kkBata', 90, -1, 0.42, 0.38, { deg: 30, night: true });
TKC('b26', A(26) - 4, 'house', HO, 'kkRosa', -90, 1, 0.46, 0.4, { deg: 26, night: true });
// THE SHAME: high school gate
SH2('s27', A(27) - 18, Bn(27) + 4, 'kkalye', DY, [0.8, 2.2, 1.5], [0.6, 1.6, -9.0], 50, [0.8, 2.1, 1.0], [0.6, 1.6, -9.0], 48);
TKC('s28', A(28) - 4, 'kkalye', DY, 'kkClass', face(GC, [-0.6, -7.0]), 1, 0.46, 0.4, { deg: 30 });
TKC('s29', A(29) - 4, 'kkalye', DY, 'kkPaoT', face(GP, GC), 1, 0.44, 0.38, { deg: 30 });
TKC('s29b', at(29, 0.85), 'kkalye', DY, 'kkRosa', 180, 1, 0.52, 0.44, { deg: 30 });
SH2('s30', A(30) - 4, at(30, 0.52), 'kkalye', DY, [0.7, 1.6, -5.4], [-1.4, 1.2, -9.0], 44, [0.6, 1.6, -5.6], [-2.4, 1.2, -9.1], 42);
SH2('s30b', at(30, 0.52), Bn(30) + 4, 'house', HO, [0.85, 1.35, 1.7], [0.25, 0.9, -0.3], 42, [0.75, 1.3, 1.45], [0.25, 0.9, -0.3], 38, { night: true });
TKC('s31', A(31) - 6, 'house', HO, 'kkPaoT', 90, -1, 0.46, 0.4, { deg: 30, night: true });
// COLLEGE: the acceptance letter; "Kaya ko pa"; the double laundry at night
SH2('c32', A(32) - 18, Bn(32) + 4, 'house', DY, [0.78, 1.6, 3.9], [0.78, 1.1, 0.4], 48, [0.78, 1.55, 3.5], [0.78, 1.1, 0.4], 46);
TKC('c33', A(33) - 4, 'house', DY, 'kkPaoC', -90, 1, 0.44, 0.38, { deg: 30 });
TKC('c34', A(34) - 4, 'house', DY, 'kkRosa', 90, -1, 0.46, 0.4, { deg: 30 });
SH2('c35', A(35) - 18, at(35, 0.55), 'klaba', NT, [1.6, 1.4, 2.8], [-0.3, 0.7, -0.4], 42, [1.2, 1.3, 2.2], [-0.3, 0.7, -0.4], 38, { night: true });
TKC('c35b', at(35, 0.55), 'klaba', NT, 'kkRosa', 0, 1, 0.48, 0.42, { deg: 26, night: true });
// THE NIGHT OF THE SHOUTING
SH2('x36', A(36) - 18, at(36, 0.6), 'kopis', DY, [1.4, 1.55, 1.7], [0, 1.35, -0.7], 44, [1.25, 1.5, 1.45], [0, 1.35, -0.7], 40);
TKS('x36b', at(36, 0.6), 'kopis', DY, 'kkPaoYd', 20, 0.46, 0.4, { dy: -0.12 });
SH2('x37', A(37) - 6, at(37, 0.55), 'kkalye', ST, [1.4, 1.5, -5.2], [0.3, 1.35, 1.0], 44, [1.3, 1.45, -4.6], [0.3, 1.35, 0.0], 42, { night: true });
TKC('x37b', at(37, 0.55), 'house', HO, 'kkRosaO', fRP, -1, 0.5, 0.44, { deg: 30, night: true });
SH2('x38', A(38) - 8, at(38, 0.45), 'house', HO, [2.5, 1.6, 2.6], [0.75, 1.15, 0.7], 50, [2.3, 1.55, 2.35], [0.75, 1.15, 0.7], 46, { night: true });
TKC('x38b', at(38, 0.45), 'house', HO, 'kkRosaO', face(RH0, PT), -1, 0.46, 0.4, { deg: 30, night: true });
TKC('x39', A(39) - 4, 'house', HO, 'kkPaoY', face(PT, RH0), 1, 0.44, 0.38, { deg: 32, night: true, kicks: [[A(39) + 4, 0.6]] });
TKC('x40', A(40) - 4, 'house', HO, 'kkRosaO', face(RH0, PT), -1, 0.44, 0.38, { deg: 30, night: true });
TKC('x41', A(41) - 4, 'house', HO, 'kkPaoY', face(PT, RH0), 1, 0.4, 0.34, { deg: 30, night: true, kicks: [[A(41) + 8, 0.9]] });
SH2('x41b', at(41, 0.82), A(42) - 2, 'house', HO, [0.2, 1.5, 3.0], [0.9, 1.0, 0.4], 46, [0.25, 1.45, 2.8], [0.8, 0.8, 0.6], 44, { night: true, kicks: [[THROW(2).hit, 1.4]] });
SH2('x42', A(42) - 2, Bn(42) + 4, 'house', HO, [0.95, 0.55, 1.7], [0.5, 0.08, 0.75], 38, [0.82, 0.42, 1.35], [0.52, 0.06, 0.78], 32, { night: true });
TKC('x43', A(43) - 4, 'house', HO, 'kkPaoY', face(PT, BITS), 1, 0.44, 0.38, { deg: 34, night: true, up1: 0.0 });
// THE BUS: the night terminal in the rain
SH2('u44', A(44) - 18, Bn(44) + 4, 'kbus', ST, [-2.6, 1.8, -6.8], [0.5, 1.6, 0.6], 46, [-2.3, 1.75, -6.2], [0.5, 1.6, 0.4], 44, { night: true });
SH2('u45', A(45) - 4, Bn(45) + 4, 'kbus', ST, [1.05, 2.45, -0.95], [0.26, 1.5, 0.42], 40, [1.02, 2.42, -0.9], [0.26, 1.5, 0.42], 36, { night: true });
SH2('u46', A(46) - 4, Bn(46) + 4, 'kbus', ST, [-1.5, 2.0, -3.6], [0.9, 2.0, -0.1], 40, [-1.6, 2.0, -4.2], [0.9, 2.0, -2.5], 42, { night: true });
SH2('u47', A(47) - 6, at(47, 0.52), 'kopis', DY, [1.2, 1.5, 1.4], [0, 1.35, -0.8], 42, [1.1, 1.45, 1.2], [0, 1.35, -0.8], 38);
TKS('u47b', at(47, 0.52), 'kbus', ST, 'kkRosaOn', 150, 0.62, 0.5, { night: true, dy: -0.1, fov: 32 });
// THE CALLS: the office in Manila
SH2('p48', A(48) - 18, Bn(48) + 4, 'kopis', DY, [11.0, 1.5, 1.6], [10.0, 1.05, -0.9], 44, [10.85, 1.45, 1.3], [10.0, 1.05, -0.9], 40);
SH2('p49', A(49) - 4, at(49, 0.3), 'kopis', DY, [10.7, 1.3, 0.9], [10.0, 1.15, -1.1], 40, [10.65, 1.28, 0.75], [10.0, 1.15, -1.1], 36);
TKC('p49b', at(49, 0.3), 'klaba', DY, 'kkRosaO', 0, 1, 0.48, 0.42, { deg: 26 });
TKS('p50', A(50) - 4, 'kopis', DY, 'kkPaoEh', -24, 0.42, 0.36, { dy: -0.12 });
TKC('p51', A(51) - 4, 'klaba', DY, 'kkRosaO', 0, -1, 0.46, 0.4, { deg: 26 });
SH2('p52', A(52) - 6, Bn(52) + 4, 'kopis', DY, [10.9, 1.25, 0.8], [10.0, 1.0, -1.0], 40, [10.8, 1.22, 0.6], [10.0, 1.0, -1.0], 36);
TKS('p53', A(53) - 4, 'kopis', DY, 'kkPaoEh', 22, 0.44, 0.38, { dy: -0.12 });
TKC('p54', A(54) - 4, 'hosp', HP, 'kkNurse', face(NU, BEDP), 1, 0.48, 0.42, { deg: 30 });
TKS('p54b', at(54, 0.62), 'kopis', DY, 'kkPaoEh', -18, 0.4, 0.34, { dy: -0.12, kicks: [[at(54, 0.64), 0.7]] });
// THE HOSPITAL
SH2('o55', A(55) - 18, Bn(55) + 4, 'hosp', HP, [1.5, 1.5, 2.1], [-0.2, 0.85, -0.6], 44, [1.3, 1.45, 1.8], [-0.2, 0.85, -0.6], 40);
TKC('o56', A(56) - 4, 'hosp', HP, 'kkPaoE', -90, 1, 0.46, 0.4, { deg: 32 });
TKC('o57', A(57) - 4, 'hosp', HP, 'kkRosaH', 0, 1, 0.48, 0.42, { deg: 28 });
TKC('o58', A(58) - 4, 'hosp', HP, 'kkRosaH', 0, 1, 0.42, 0.38, { deg: 22 });
SH2('o59', A(59) - 6, Bn(59) + 4, 'hosp', HP, [0.75, 1.25, 1.6], [-0.1, 0.9, -0.6], 40, [0.65, 1.2, 1.35], [-0.1, 0.9, -0.6], 36);
TKC('o60', A(60) - 4, 'hosp', HP, 'kkRosaH', 0, 1, 0.42, 0.36, { deg: 18 });
SH2('o61', A(61) - 10, Bn(61) + 30, 'hosp', HP, [0.9, 1.4, 1.9], [-0.2, 0.9, -0.6], 40, [1.4, 1.6, 2.6], [-0.2, 0.9, -0.6], 44);
// THE RADIO, MENDED: the quiet labahan at dusk after the funeral
SH2('r62', A(62) - 18, at(62, 0.66), 'klaba', DU, [1.2, 1.5, 4.6], [3.0, 0.95, 1.2], 44, [1.0, 1.5, 4.2], [0.9, 0.9, 0.4], 42);
SH2('r62b', at(62, 0.66), Bn(62) + 4, 'klaba', DU, [-0.45, 0.78, 0.55], [-1.0, 0.5, -0.45], 34, [-0.55, 0.74, 0.42], [-1.0, 0.5, -0.45], 32);
SH2('r63', A(63) - 4, Bn(63) + 4, 'klaba', DU, [-0.6, 0.62, 0.15], [-1.0, 0.45, -0.42], 32, [-0.66, 0.6, 0.05], [-1.0, 0.45, -0.42], 30);
TKC('r64', A(64) - 4, 'klaba', DU, 'kkTess', face([1.6, 0.55], RW), 1, 0.48, 0.42, { deg: 30 });
SH2('r65', A(65) - 24, Bn(65) + 4, 'klaba', DU, [-1.25, 1.0, 1.25], [-0.55, 0.72, -0.45], 40, [-1.15, 0.98, 1.1], [-0.55, 0.72, -0.45], 36);
TKC('r66', A(66) - 4, 'klaba', DU, 'kkPaoF', -90, 1, 0.44, 0.38, { deg: 30 });
TKC('r66b', at(66, 0.55), 'kpista', NT, 'kkRosaY', 0, 1, 0.5, 0.42, { deg: 26, night: true, fx: { warm: 0.3, vig: 0.5 } });
SH2('r67', A(67) - 4, at(67, 0.5), 'klaba', DU, [-0.75, 1.3, 1.9], [-0.25, 0.85, -0.45], 42, [-0.7, 1.28, 1.7], [-0.25, 0.85, -0.45], 38);
TKC('r67b', at(67, 0.5), 'house', HO, 'kkRosa', -90, 1, 0.46, 0.4, { deg: 28, night: true, fx: { warm: 0.3, vig: 0.5 } });
TKC('r68', A(68) - 4, 'klaba', DU, 'kkPaoF', -90, 1, 0.44, 0.38, { deg: 32 });
TKC('r69', A(69) - 8, 'klaba', DU, 'kkPaoF', -90, -1, 0.46, 0.4, { deg: 30 });
SH2('r70', A(70) - 4, Bn(70) + 20, 'klaba', DU, [-1.15, 1.0, 1.1], [-0.4, 0.78, -0.5], 38, [-2.0, 1.7, 3.4], [-0.4, 0.8, -0.6], 46);
// ROSA'S SONG: a year later, the town radio and the free laundry
SH2('e71', A(71) - 18, at(71, 0.5), 'kradyo', HO, [0.0, 1.55, 2.4], [0.0, 1.15, -0.9], 46, [0.0, 1.5, 2.0], [0.0, 1.15, -0.9], 42, { night: true });
TKC('e71b', at(71, 0.5), 'kradyo', HO, 'kkDJ', 0, -1, 0.46, 0.4, { deg: 26, night: true });
SH2('e72', A(72) - 8, at(72, 0.55), 'kradyo', NT, [14.0, 3.0, 13.4], [14.0, 2.8, -1.5], 50, [14.0, 2.9, 12.6], [14.0, 2.8, -1.5], 50, { night: true });
SH2('e72b', at(72, 0.55), Bn(72) + 4, 'kradyo', NT, [14.8, 1.75, 1.3], [14.0, 1.3, -4.0], 44, [14.7, 1.7, 0.8], [14.0, 1.3, -4.0], 40, { night: true });
SH2('e73', A(73) - 4, Bn(73) + 4, 'kradyo', NT, [12.9, 1.65, -1.6], [11.6, 1.65, -4.4], 46, [12.8, 1.68, -1.9], [11.6, 1.7, -4.4], 42, { night: true });
SH2('e74', A(74) - 6, Bn(74) + 6, 'kradyo', NT, [12.0, 2.2, 7.6], [10.6, 4.4, -8.0], 50, [12.0, 2.3, 7.0], [10.5, 4.8, -8.0], 48, { night: true });
TKS('e75', A(75) - 6, 'kradyo', NT, 'kkPaoR', 0, 0.48, 0.42, { night: true, dy: -0.1, up: -0.1, up1: -0.16 });
TKS('e76', A(76) - 6, 'kradyo', NT, 'kkPaoR', 0, 0.4, 0.34, { night: true, dy: -0.12, up: 0.0 });

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
SHOTS.forEach((s) => { if (!s.track && s.cam.length === 2) s.cam[1].f = Math.max(s.cam[1].f, s.b); });

const IR = [6, 9, 10, 11, 19, 22, 27, 30, 32, 35, 36, 44, 48, 55, 62, 71];
export const TRANSITIONS = IR.map((n) => [A(n) - 18, 'iris']).sort((a, b) => a[0] - b[0]);
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (one at a time) =====
export const OVERLAYS = [
  { a: at(5, 0.55), b: Bn(5) + 4, k: 'kkYear', text: "KAYA KO PA, 'NAK", sub: 'isang kwento ng Dams Studio', px: 104, y: 330 },
  { a: A(6) - 8, b: at(6, 0.4), k: 'kkYear', text: '1998', y: 230 },
  { a: at(7, 0.1), b: at(7, 0.55), k: 'name', name: 'ROSA', sub: 'ang pinakamagandang boses sa baryo', col: '#c8302a', y: 1640 },
  { a: at(11, 0.55), b: Bn(11), k: 'name', name: 'ROSA', sub: 'labandera ng labing-limang pamilya', col: '#3a8ab0', y: 1640 },
  { a: A(13) + 2, b: Bn(13) + 4, k: 'name', name: 'PAOLO', sub: 'pitong taong gulang', col: '#d8a020', y: 1640 },
  { a: A(27) - 6, b: at(27, 0.7), k: 'chip', text: 'HIGH SCHOOL', col: '#ffd88a', y: 200 },
  { a: A(31) - 2, b: Bn(31) + 6, k: 'kwNote', lines: ["Galingan mo bukas", "sa exam, 'Nak.", "Kaya mo 'yan.", "Kaya ko pa."], sign: '— Nanay', bills: false },
  { a: A(36) - 6, b: at(36, 0.45), k: 'chip', text: 'HULING TAON SA KOLEHIYO', col: '#ffd88a', y: 200 },
  { a: A(48) + 4, b: at(48, 0.8), k: 'chip', text: 'MAYNILA, MAKALIPAS ANG ILANG TAON', col: '#ffd88a', y: 200 },
  { a: A(49) - 2, b: at(49, 0.3), k: 'kkCall', name: 'Nanay', sub: 'tumatawag...', col: '#c8486a' },
  { a: A(53) + 8, b: Bn(53) + 6, k: 'kkCall', name: 'Nanay', sub: 'tumatawag...', col: '#c8486a' },
  { a: at(63, 0.45), b: Bn(63) + 4, k: 'kkCass', text: 'Para kay Paolo', sub: '♥  — Nanay' },
  { a: A(69) + 4, b: Bn(69) + 6, k: 'kkLedger', title: 'LABADA AT AWIT', rows: [['Lunes', 'P80', 'Sa Ilalim ng Buwan'], ['Martes', 'P120', 'Kaya Ko Pa'], ['Miyerkules', 'P90', 'Awit ni Nanay'], ['Huwebes', 'P150', 'Sa Ilalim ng Buwan'], ['Biyernes', 'P100', 'Para kay Paolo'], ['Sabado', 'P200', 'Ikaw ang Aking Awit'], ['Linggo', 'P60', 'Sa Ilalim ng Buwan'], ['Kabuuan', '15 taon', 'ng mga kanta']] },
  { a: A(71) - 6, b: at(71, 0.4), k: 'chip', text: 'ISANG TAON MAKALIPAS', col: '#ffd88a', y: 1640 },
  { a: at(76, 0.88), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];
// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const pk = { parol: false, xl: false, noTree: true, door: 1, gate: 0, plates: false, food: false, feast: false };
  const ps = { line: false, bench: false };
  const bg = { smoke: false, grill: true, open: true, jar: true, plate: false, oath: false, gard: false, resto: false, kitJar: false };
  const mv = { pillow: true, bake: true, t1cups: false, t1ens: false };
  const sb = { sun: false, sabay: false, flip: null, spill: false, car: null, stall: false };
  const hook = pre('h'), clim = is('x37b', 'x38', 'x38b', 'x39', 'x40', 'x41', 'x41b', 'x42', 'x43');
  const smashed = (hook && f >= THROW(1).hit) || (clim && f >= THROW(2).hit);
  const kk = { bubbles: set === 'klaba' && !nt && !pre('r') && !S.track, labaNight: is('c35', 'c35b'), flood: pre('w'), bus: set === 'kbus' ? [0, busZ(f)] : [0, 0], radiosOn: is('e72b', 'e73', 'e74', 'e75', 'e76') || (is('e72') && f > at(72, 0.4)),
    bits: smashed, pandesal: pre('b') || is('r67b'), candleLit: pre('b') || is('r67b'), pansit: pre('b') || is('r67b'), adobo: is('s30b', 's31'), noteT: is('s30b') && f < at(30, 0.82), puddle: clim || hook,
    noChair: set === 'house', flat: is('o61') && f > at(61, 0.35), noRinse: pre('r'), officeNight: false };
  let rain = 0, rainX = X[set] || 0, rainZ = 5.3;
  if (set === 'house' && (hook || clim)) { rain = 1; rainZ = 5.3; }
  if (pre('w')) { const z = lerp(FLP[0][2], FLP[1][2], ss(win(f, FLW[0], FLW[1]))); rain = 1; rainZ = z - 3; }
  if (is('x37')) { rain = 1; rainZ = -4.5; }
  if (set === 'kbus') { rain = 1; rainX = X.kbus - 11.4; rainZ = -2; }
  return { rain, rainX, rainZ, kwDay: false, wind: rain ? 0.4 : 0.1, kw: {}, sb, f, kk,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: 0 },
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : S.light === DU ? 0.9 : 0.5) }; };

// ===== actors =====
// lip-sync: dialogue only (narration, the recorded tape and the note have no mouth)
const SPK = { 1: 'paolo', 3: 'paolo', 29: 'paolo', 33: 'paolo', 39: 'paolo', 41: 'paolo', 50: 'paolo', 56: 'paolo', 75: 'paolo', 76: 'paolo',
  2: 'rosa', 4: 'rosa', 14: 'rosa', 16: 'rosa', 21: 'rosa', 24: 'rosa', 26: 'rosa', 34: 'rosa', 38: 'rosa', 40: 'rosa', 45: 'rosa', 49: 'rosa', 51: 'rosa', 57: 'rosa', 58: 'rosa', 60: 'rosa',
  13: 'bata', 15: 'bata', 20: 'bata', 25: 'bata', 8: 'kkHost', 28: 'kkClass', 54: 'kkNurse', 64: 'kkTess', 71: 'kkDJ' };
const base = (c) => (c.startsWith('kkPao') ? 'paolo' : c.startsWith('kkRosa') ? 'rosa' : c.startsWith('kkBata') ? 'bata' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'lap', armR: 'lap', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05, !!o.lin); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const hug = (a, b) => { a.armL = a.armR = 'wrap'; b.armL = b.armR = 'wrapLo'; a.hugs = b.c; b.hugs = a.c; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && !o.mute && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];
  const sway = (o, k = 1) => { o.head = [o.head[0], o.head[1] + 3 * k * Math.sin(f * 0.11), o.head[2]]; return o; };
  const tremble = (o, k = 1) => { o.head = [o.head[0] + 1.5 * k * Math.sin(f * 0.9), o.head[1] + 1.2 * k * Math.sin(f * 1.3), o.head[2]]; return o; };
  // the washing: both forearms work the clothes in the basin, out of step
  const wash = (o, k = 1, seated = true) => { const w = f * 0.24 + (o.seed || 0); o.armL = [(seated ? 0.62 : 0.8) + 0.13 * k * Math.sin(w), 0.12, (seated ? 0.42 : 0.7) + 0.3 * k * Math.sin(w + 1.2)]; o.armR = [(seated ? 0.62 : 0.8) + 0.13 * k * Math.sin(w + Math.PI), 0.12, (seated ? 0.42 : 0.7) + 0.3 * k * Math.sin(w + Math.PI + 1.2)]; o.lean = (seated ? 0.32 : 0.18) + 0.04 * Math.sin(w * 0.5); return o; };
  const EAR = [1.32, 0.58, 2.62]; const ear = (o, key, side = 1) => { if (side < 0) o.armL = EAR; else o.armR = EAR; return prop(key, o.c, 'hand', side, [0, 0.05, 0.02], { rx: 0.1 }); };
  const shoulders = (k, ad, o = {}) => { const t = ad.ry / D, bx = -0.18; return add({ c: k, x: ad.x + Math.sin(t) * bx, y: (ad.y || 0) + 0.7, z: ad.z + Math.cos(t) * bx, ry: ad.ry, mode: 'carried', legs: 'shoulder', seed: 6, ex: 'smile', armL: 'relax', armR: 'relax', head: breath(f, 6), hugs: ad.c, noClip: true, ...o }); };
  const UP = [2.35, 0.15, 0.35];   // Rosa's arm raised to the bus window

  // ======================= THE HOUSE =======================
  if (set === 'house') { const Hh = at_(X.house);
    // the hook and the climax: the champorado, the shouting, the radio thrown down, Rosa on her knees
    if (pre('h') || is('x37b', 'x38', 'x38b', 'x39', 'x40', 'x41', 'x41b', 'x42', 'x43')) {
      const n = pre('h') ? 1 : 2, T = THROW(n), pp = n === 1 ? PH : PT;
      let p;
      if (n === 1 && is('h3b') && f < T.lift) p = walk('kkPaoY', Bn(3) - 2, T.lift - 2, [Hh(PH), Hh(PT)], { seed: 2, ex: 'angry', armLw: 'down', armRw: 'down', stride: 0.7, ry: face(PT, [0.95, -0.4]) });
      else if (is('x38') && f < at(38, 0.3)) p = walk('kkPaoY', A(38) - 40, at(38, 0.3), [Hh([1.7, 3.4]), Hh(PT)], { seed: 2, ex: 'stern', armLw: 'down', armRw: 'down', stride: 0.75, ry: face(PT, RH0) });
      else p = stand('kkPaoY', Hh(n === 1 && f < Bn(3) ? PH : PT), face(n === 1 && f < Bn(3) ? PH : PT, RH0), { seed: 2, ex: 'angry', armL: 'down', armR: 'down' });
      if (!p.moving) look(p, n === 1 && f < Bn(3) ? PH : PT, RH0, 30);
      // the radio: on the table, in his hands over his head, flying, then in pieces on the floor
      if (f < T.lift) add({ p: 'radio', at: Hh([0.95, -0.42], 0.745), ry: -20, s: 1.0 });
      else if (f < T.fly) { p.armL = 'holdHi'; p.armR = 'holdHi'; p.ry = face(PT, BITS) + 10; p.ex = 'angry'; p.lean = -0.08 * ss(win(f, T.lift, T.fly)); prop('radio', p.c, 'hand', 1, [0.0, 0.08, 0.06], { s: 1.0 }); if (f > T.lift + 8) { p.armR = [2.6, 0.1, 0.5]; p.armL = [2.5, 0.1, 0.5]; } }
      else if (f < T.hit) { const k = win(f, T.fly, T.hit); p.armR = [1.2, 0.1, 0.1]; p.armL = [1.0, 0.1, 0.2]; p.lean = 0.2; p.ry = face(PT, BITS);
        add({ p: 'radio', at: Hh([lerp(1.1, BITS[0], k), lerp(0.4, BITS[1], k)], lerp(1.95, 0.02, k * k) + 0.4 * Math.sin(k * Math.PI)), ry: 300 * k, rz: 4 * k, s: 1.0 }); }
      else { p.armL = 'down'; p.armR = 'down'; p.ry = face(PT, BITS); p.ex = f < T.hit + 30 ? 'angry' : 'shock'; p.head = [0, 18, 0]; }
      // Rosa: the champorado in her hands; after the smash she sets it down and kneels for the pieces
      const kneeling = f >= T.hit + 14;
      const r = kneeling ? stand('kkRosaO', Hh(RK), 80, { seed: 3, ex: 'sad', mode: 'kneel', kneel: ss(win(f, T.hit + 14, T.hit + 34)), armL: 'relax', armR: 'reach', lean: 0.3 }) : stand('kkRosaO', Hh(RH0), face(RH0, pp), { seed: 3, ex: 'smile', armL: 'hold', armR: 'hold' });
      if (!kneeling) { prop('champ', 'kkRosaO', 'hand', 1, [-0.05, 0.03, 0.06], { s: 1.0 }); look(r, RH0, pp, 30); }
      else { add({ p: 'champ', at: Hh([0.25, -0.12], 0.745), s: 1.0 }); r.armR = [0.95 + 0.15 * Math.sin(f * 0.12), 0.1, 0.3]; r.armL = f % 120 < 60 ? 'relax' : [0.9, 0.1, 0.4]; r.head = [0, 22 + 4 * Math.sin(f * 0.05), 0]; tremble(r, 0.4); }
      if (is('h1', 'h1b')) { r.ex = f < at(1, 0.3) ? 'smile' : 'shock'; }
      if (is('h2')) { r.ex = 'sad'; tremble(r, 0.5); }
      if (is('h3')) { r.ex = 'shock'; }
      if (is('h4')) { r.ex = 'sad'; }
      if (is('h5')) { r.ex = f < at(5, 0.5) ? 'sad' : 'cry'; p.ex = 'shock'; }
      if (is('x37b')) { L.splice(L.indexOf(p), 1); r.ex = 'smile'; r.head = [0, -4, 0]; sway(r, 0.5); }
      if (is('x38', 'x38b')) { r.ex = 'laugh'; r.armR = 'offer'; r.armL = 'hold'; }
      if (is('x39')) { r.ex = 'shock'; p.ex = 'angry'; }
      if (is('x40')) { r.ex = 'warm'; r.armR = 'offer'; p.ex = 'angry'; }
      if (is('x41')) { r.ex = 'shock'; p.ex = 'angry'; tremble(p, 0.6); }
      if (is('x42')) { p.ex = 'shock'; }
      if (is('x43')) { p.ex = f < at(43, 0.4) ? 'shock' : 'cry'; p.head = [0, 22, 0]; tremble(p, 0.5); r.ex = 'sad'; }
      return done(); }
    // 1998: Rosa with the invitation, alone on the bench
    if (is('f9')) { const r = sit('kkRosaYs', Hh([-1.0, 0.12]), 0, 0.47, { seed: 3, ex: f < at(9, 0.55) ? 'sad' : 'warm', armL: 'chest', armR: 'hold' }); prop('letterP', 'kkRosaYs', 'hand', 1, [0, 0.04, 0.08], { rx: -0.9, s: 1.0 }); r.head = [0, 14, 0]; sway(r, 0.4); return done(); }
    // the eighth birthday
    if (pre('b') || is('r67b')) {
      const k = sit('kkBata', Hh(SB), 90, 0.45, { seed: 6, ex: 'smile', armL: 'counter', armR: 'counter' }), r = sit('kkRosa', Hh(SR), -90, 0.45, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' });
      look(k, SB, SR, 40); look(r, SR, SB, 40); add({ p: 'radio', at: Hh([0.62, -0.5], 0.745), ry: 0, s: 1.0 });
      if (is('b23')) { if (f < at(23, 0.45)) { r.armR = 'reach'; r.head = [20, 10, 0]; } else { r.ex = 'warm'; r.armL = 'chest'; } k.ex = 'laugh'; }
      if (is('b24', 'r67b')) { r.ex = f % 50 < 25 ? 'warm' : 'smile'; r.armL = 'chest'; sway(r, 0.8); k.ex = 'smile'; sway(k, 0.5); }
      if (is('b25')) { k.ex = 'laugh'; if (f < at(25, 0.4)) { k.armL = 'clap'; k.armR = 'clap'; } r.ex = 'smile'; }
      if (is('b26')) { r.ex = f < at(26, 0.25) ? 'neutral' : 'warm'; r.head = [r.head[0], 4, 0]; k.ex = 'smile'; }
      return done(); }
    // the adobo and the note
    if (is('s30b', 's31')) { const p = sit('kkPaoT', Hh(SB), 90, 0.45, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); p.head = [0, 20, 0];
      if (f > at(30, 0.72)) { p.armR = f < at(30, 0.82) ? 'reach' : 'read2'; p.armL = f < at(30, 0.82) ? 'counter' : 'read2'; if (f >= at(30, 0.82)) { prop('letterP', 'kkPaoT', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 0.8 }); p.head = [0, 26, 0]; } }
      if (is('s31')) { p.ex = f < at(31, 0.6) ? 'sad' : 'cry'; tremble(p, 0.4); }
      return done(); }
    // the acceptance letter
    if (pre('c')) { const r = stand('kkRosa', Hh([0.2, 0.42]), is('c32') && f < at(32, 0.3) ? 180 : 90, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' });
      const p = is('c32') && f < at(32, 0.35) ? walk('kkPaoC', A(32) - 18, at(32, 0.35), [Hh([1.8, 3.6]), Hh([1.35, 0.45])], { seed: 2, ex: 'laugh', armLw: 'swing', armRw: 'hold', ry: -90, run: true, stride: 1.2 }) : stand('kkPaoC', Hh([1.35, 0.45]), -90, { seed: 2, ex: 'laugh', armL: 'relax', armR: 'relax' });
      if (r.ry === 180) { add({ p: 'shirtW', at: Hh([0.25, -0.15], 0.75), ry: 10 + 8 * Math.sin(f * 0.1), s: 1.0 }); r.armL = [0.85, 0.1, 0.9 + 0.2 * Math.sin(f * 0.2)]; }
      if (is('c32')) { if (f < at(32, 0.5)) { p.armR = p.moving ? 'hold' : 'offer'; prop('letterP', 'kkPaoC', 'hand', 1, [0, 0.03, 0.08], { rx: -1.2, s: 0.9 }); }
        else { r.armL = 'read2'; r.armR = 'read2'; prop('letterP', 'kkRosa', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 0.9 }); r.ex = 'shock'; if (f > at(32, 0.78)) { r.ex = 'laugh'; r.armL = 'clap'; r.armR = 'clap'; L.pop(); } } if (!p.moving) look(p, [1.35, 0.45], [0.2, 0.42], 30); look(r, [0.2, 0.42], [1.35, 0.45], 30); }
      if (is('c33')) { p.ex = 'sad'; p.head = [0, 12, 0]; r.ex = 'shock'; }
      if (is('c34')) { r.ex = 'stern'; r.armR = f > at(34, 0.3) ? 'reach' : 'relax'; p.ex = 'moved'; look(p, [1.35, 0.45], [0.2, 0.42], 30); }
      return done(); }
    return done(); }

  // ======================= THE FIESTA =======================
  if (set === 'kpista') { const P = at_(X.kpista);
    const r = stand('kkRosaY', P(RS, 0.8), 0, { seed: 3, ex: f % 44 < 22 ? 'laugh' : 'warm', armL: 'chest', armR: 'relax' }); sway(r, 1.0); r.head = [6 * Math.sin(f * 0.04), r.head[1] - 6, 4 * Math.sin(f * 0.05)];
    for (const [c, p] of CROWD) { const o = stand(c, P(p), face(p, RS) , { seed: c.length + p[0] * 3, ex: 'smile', armL: 'relax', armR: 'relax' }); look(o, p, RS, 30); o.head[1] -= 10; if ((f + p[0] * 40) % 160 < 70) { o.armL = 'clap'; o.armR = 'clap'; o.ex = 'laugh'; } }
    if (is('f8', 'f8b') || is('f7b') && f > at(7, 0.8)) { const h = stand('kkHost', P(HS, 0.8), -40, { seed: 8, ex: 'laugh', armL: 'relax', armR: 'hold' }); prop('micH', 'kkHost', 'hand', 1, [0, 0.06, 0.03], { rx: -0.3 }); look(h, HS, RS, 40);
      if (is('f8b')) { r.ex = 'laugh'; r.armL = 'mouth'; r.armR = 'relax'; look(r, RS, HS, 40); } else if (is('f8')) { r.ex = 'shock'; look(r, RS, HS, 40); } }
    if (is('r66b')) { r.ex = f % 50 < 25 ? 'laugh' : 'warm'; }
    return done(); }

  // ======================= THE ROAD =======================
  if (set === 'kkalye') { const K = at_(X.kkalye);
    if (pre('f10')) { const r = stand('kkRosaYs', K([-1.3, 3.0]), 165, { seed: 3, ex: 'sad', armL: 'chest', armR: 'relax' }); look(r, [-1.3, 3.0], [0.6, -3], 30);
      walk('kkTatay', A(10) - 40, Bn(10) + 40, [K([0.6, 1.8]), K([0.6, -9.0])], { seed: 9, ex: 'neutral', armLw: 'swing', armRw: 'hold', stride: 0.9, lin: true }); prop('duffel', 'kkTatay', 'hand', 1, [0, -0.06, 0.02], { s: 0.9 });
      if (is('f10b')) { r.ex = f < at(10, 0.75) ? 'sad' : 'cry'; tremble(r, 0.5); }
      return done(); }
    if (pre('w')) { const w = path(f, FLW[0], FLW[1], FLP.map((p) => [X.kkalye + p[0], 0, p[2]]), 0.55, true);
      const r = add({ c: 'kkRosa', ...w, mode: 'walk', phase: w.s / 0.55, seed: 3, ex: 'smile', armL: 'holdHi', armR: 'holdHi', lean: 0.12, head: breath(f, 3) });
      const k = shoulders('kkBata', r, { ex: 'smile' });
      if (is('w20')) { k.ex = 'sad'; k.armL = 'relax'; k.head = [0, 18, 0]; r.ex = 'smile'; }
      if (is('w21')) { r.ex = 'laugh'; k.ex = 'smile'; }
      return done(); }
    if (pre('s')) {
      const pa = stand('kkPaoT', K(GP), face(GP, [1.6, -8.0]), { seed: 2, ex: 'laugh', armL: 'relax', armR: 'relax' }), c = stand('kkClass', K(GC), face(GC, [1.6, -8.0]), { seed: 5, ex: 'laugh' }),
        c2 = stand('kkCl2', K(G2), face(G2, [1.6, -8.0]), { seed: 7, ex: 'laugh', armL: 'pocket' }), c3 = stand('kkCl3', K(G3), face(G3, [1.6, -8.0]), { seed: 8, ex: 'smile', armR: 'pocket' });
      // Rosa passes with the bayong of laundry; she stops after his answer, does not turn round, and goes on
      const t1 = Bn(29) + 4, t2 = Bn(29) + 34; const rp = f < t2 ? path(f, A(27) - 30, t1, [K([-0.6, -1.5]), K([-0.6, -7.4])], 0.8) : path(f, t2, at(30, 0.5), [K([-0.6, -7.4]), K([-0.6, -8.8]), K([-3.0, -9.1])], 0.8);
      const r = add({ c: 'kkRosa', ...rp, mode: rp.moving ? 'walk' : 'stand', seed: 3, ex: 'smile', armL: 'hold', armR: rp.moving ? 'swing' : 'relax', head: breath(f, 3) }); if (!rp.moving) r.ry = 180;
      prop('bayong', 'kkRosa', 'hand', -1, [0, -0.02, 0.0], { s: 1.0 });
      const rz = [rp.x - X.kkalye, rp.z];
      if (is('s28', 's29', 's29b')) { look(c, GC, rz, 40); look(c2, G2, rz, 40); look(c3, G3, rz, 40); look(pa, GP, rz, 30); }
      if (is('s28')) { c.armR = 'point'; c.ex = 'laugh'; c2.armL = 'mouth'; pa.ex = 'shock'; }
      if (is('s29')) { look(pa, GP, GC, 30); pa.ex = 'shy'; c.ex = 'smile'; }
      if (is('s29b')) { r.ex = f < Bn(29) + 8 ? 'shock' : 'warm'; if (!rp.moving) r.head = [0, 8, 0]; pa.ex = 'shy'; }
      if (is('s30')) { pa.ex = 'sad'; look(pa, GP, rz, 30); }
      return done(); }
    if (is('x37')) { walk('kkPaoY', A(37) - 20, at(37, 0.6), [K([0.3, 4.0]), K([0.3, -2.6])], { seed: 2, ex: 'stern', armLw: 'down', armRw: 'down', stride: 0.8, lean: 0.08 }); return done(); }
    return done(); }

  // ======================= THE LABAHAN =======================
  if (set === 'klaba') { const B = at_(X.klaba);
    if (pre('r')) { // after the funeral: the mended radio, Aling Tess, the tape
      add({ p: 'radioT', at: B([RADIO[0], RADIO[2]], RADIO[1]), ry: 30, s: 1.0 });
      if (f < A(68) + 30 && !is('r69', 'r70')) add({ p: 'cass', at: B([-0.85, -0.3], 0.39), rx: -Math.PI / 2, ry: 20, s: 1.0 });
      let p; if (is('r62', 'r62b')) p = walk('kkPaoF', A(62) - 40, at(62, 0.6), [B([6.6, 2.7]), B([3.0, 1.6]), B([0.45, 0.55])], { seed: 2, ex: 'sad', armLw: 'down', armRw: 'down', stride: 0.8, ry: face([0.45, 0.55], RADIO.length ? [RADIO[0], RADIO[2]] : RW) });
      else p = sit('kkPaoF', B(RW), -90, 0.3, { seed: 2, ex: 'sad', armL: 'lap', armR: 'lap' });
      if (is('r62') && !p.moving) { p.ex = 'shock'; look(p, [0.45, 0.55], [-1.0, -0.45], 40); }
      const tIn = A(64) - 70; const t = f < tIn ? null : (f < A(64) + 10 ? walk('kkTess', tIn, A(64) + 10, [B([6.6, 2.7]), B([3.2, 1.7]), B([1.6, 0.55])], { seed: 7, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: face([1.6, 0.55], RW), stride: 0.7 }) : stand('kkTess', B([1.6, 0.55]), face([1.6, 0.55], RW), { seed: 7, ex: 'sad', armL: 'chest', armR: 'relax' }));
      if (t && !t.moving) look(t, [1.6, 0.55], RW, 30);
      if (is('r64')) { p.head = [30, 8, 0]; }
      if (is('r65')) { if (f < A(65) + 4) { p.armR = 'reach'; p.lean = 0.2; } p.ex = f < at(65, 0.5) ? 'shock' : 'cry'; }
      if (is('r66', 'r67')) { p.ex = 'cry'; tremble(p, 0.4); if (t) { t.armL = 'mouth'; t.ex = 'cry'; } }
      if (is('r67') && t) { t.armL = 'relax'; t.armR = 'wipe'; }
      if (is('r68', 'r69', 'r70')) { const ld = L.findIndex((o) => o.p === 'radioT'); if (ld >= 0) L.splice(ld, 1);
        if (is('r69')) { p.armL = 'read2'; p.armR = 'read2'; prop('cass', 'kkPaoF', 'hand', 1, [0, 0.03, 0.08], { rx: -1.2, s: 1.3 }); p.ex = 'cry'; p.head = [0, 24, 0]; add({ p: 'radioT', at: B([RADIO[0], RADIO[2]], RADIO[1]), ry: 30, s: 1.0 }); }
        else { p.armL = 'cradle'; p.armR = 'cradle'; prop('radioT', 'kkPaoF', 'hand', 1, [0.08, -0.02, 0.1], { ry: 90, s: 1.0 }); p.ex = 'cry'; p.head = [0, 18, 6 * Math.sin(f * 0.04)]; tremble(p, 0.5); } }
      return done(); }
    // the washing days (and the phone calls years later)
    add({ p: 'radio', at: B([RADIO[0], RADIO[2]], RADIO[1]), ry: 30, s: 1.0 });
    const rc = pre('p') ? 'kkRosaO' : 'kkRosa';
    let r;
    if (is('k17')) { r = stand(rc, B([0.4, -1.85]), 180, { seed: 3, ex: 'smile' }); const up = (f % 70) < 40; r.armL = up ? 'holdHi' : 'relax'; r.armR = up ? 'holdHi' : 'relax'; if (up) { r.armL = [2.5, 0.2, 0.4]; r.armR = [2.5, 0.2, 0.4]; } }
    else r = wash(sit(rc, B(RW), 0, 0.3, { seed: 3, ex: 'smile' }));
    if (!is('k17')) { r.head = [r.head[0], 16 + r.head[1], r.head[2]]; if (f % 46 < 23 && !pre('p')) r.ex = 'laugh'; }
    const kid = pre('k') && !is('k17', 'k17b', 'k17c', 'k18') ? stand('kkBata', B(KB), face(KB, RW), { seed: 6, ex: 'smile', armL: 'relax', armR: 'relax' }) : (is('k17', 'k17b', 'k17c', 'k18') ? sit('kkBata', B(KBs), -150, 0.32, { seed: 6, ex: 'neutral', armL: 'read', armR: 'read' }) : null);
    if (kid && kid.mode === 'sit') { prop('books', 'kkBata', 'hand', -1, [0, 0.02, 0.06], { s: 1.4 }); kid.head = [0, 22, 0]; }
    if (kid && kid.mode !== 'sit') look(kid, KB, RW, 30);
    if (is('k13')) { kid.ex = 'smile'; r.head = [0, 0, 0]; look(r, RW, KB, 40); }
    if (is('k14')) { r.ex = 'laugh'; look(r, RW, KB, 40); kid.ex = 'laugh'; }
    if (is('k15')) { kid.ex = 'sad'; kid.armR = 'reach'; kid.armL = 'reach'; r.ex = 'smile'; }
    if (is('k16')) { r.ex = 'laugh'; look(r, RW, KB, 40); kid.ex = 'smile'; }
    if (is('k17b')) { r.armL = 'open'; r.armR = 'open'; r.lean = 0.3; r.ex = 'sad'; r.head = [0, 30, 0]; }
    if (is('k17c')) { if (f % 90 < 45) r.armL = 'wipe'; r.ex = 'sad'; r.ex = f % 90 < 45 ? 'drowsy' : 'smile'; }
    if (is('k18')) { r.ex = 'warm'; }
    if (is('c35', 'c35b')) { r.ex = f % 120 < 30 ? 'sad' : 'smile'; if (f % 120 < 30) { r.armL = 'chest'; tremble(r, 0.6); } wash(r, 1.3); if (f % 120 < 30) r.armL = 'chest'; }
    if (pre('p')) { ear(r, 'phoneR', -1); r.armR = wash({ seed: 3 }).armR; r.ex = is('p51') ? 'warm' : 'smile'; r.head = [0, 6, 0]; }
    return done(); }

  // ======================= THE SCHOOL CASHIER + THE MANILA OFFICE =======================
  if (set === 'kopis') { const O = at_(X.kopis);
    if (is('x36', 'x36b', 'u47', 'u47b')) {
      const pay = is('u47');
      const p = stand(pay ? 'kkPaoY' : 'kkPaoYd', O(PC), is('x36b') ? 20 : 180, { seed: 2, ex: pay ? 'shock' : 'sad', armL: 'relax', armR: 'relax' });
      const c = stand('kkCash', O(CA), 10, { seed: 9, ex: 'stern', armL: 'relax', armR: 'relax' }); look(c, CA, PC, 30);
      if (!pay) { c.head = [14 * Math.sin(f * 0.15), c.head[1], 0]; const s1 = stand('kkClass', O([0.95, 0.4]), face([0.95, 0.4], PC), { seed: 5, ex: 'shock', armL: 'mouth' }), s2 = stand('kkCl2', O([-0.95, 0.5]), face([-0.95, 0.5], PC), { seed: 7, ex: 'smile', armR: 'pocket' }); look(s1, [0.95, 0.4], PC, 30); look(s2, [-0.95, 0.5], PC, 30); if (is('x36b')) { p.head = [0, 24, 0]; p.ex = 'cry'; } }
      else { c.ex = 'smile'; c.armR = f < at(47, 0.25) ? 'offer' : 'relax'; if (f > at(47, 0.2)) { p.armR = 'read2'; p.armL = 'read2'; prop('letterP', p.c, 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 0.9 }); p.head = [0, 18, 0]; } else prop('letterP', 'kkCash', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 0.9 }); }
      return done(); }
    // the office: Paolo the engineer at his desk; the calls
    const p = sit('kkPaoEh', O(PO), 0, 0.51, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' }); p.head = [0, 14, 0];
    if (is('p48')) { p.ex = 'smile'; p.armR = f % 80 < 40 ? 'point' : 'counter'; add({ p: 'phoneP', at: O([10.45, -0.42], 0.778), rx: -Math.PI / 2, ry: 20, s: 1.0 }); }
    if (is('p49')) { if (f < A(49) + 12) { p.armR = 'reach'; add({ p: 'phoneP', at: O([10.45, -0.42], 0.778), rx: -Math.PI / 2, ry: 20, s: 1.0 }); } else { ear(p, 'phoneP', 1); p.ex = 'neutral'; p.head = [0, 4, 0]; } }
    if (is('p50')) { ear(p, 'phoneP', 1); p.ex = 'stern'; p.head = [-10, 10, 0]; }
    if (is('p52')) { add({ p: 'phoneP', at: O([10.3, -0.5], 0.778), rx: -Math.PI / 2, ry: 0, s: 1.0 }); p.ex = 'sad'; p.head = [-12, 26, 0]; }
    if (is('p53')) { if (f < at(53, 0.65)) { add({ p: 'phoneP', at: O([10.3, -0.5], 0.778), rx: -Math.PI / 2, ry: 0, s: 1.0 }); p.head = [-12, 26, 0]; p.ex = 'smile'; if (f > at(53, 0.45)) p.armR = 'reach'; } else { ear(p, 'phoneP', 1); p.ex = 'neutral'; } }
    if (is('p54b')) { ear(p, 'phoneP', 1); p.ex = 'shock'; p.head = [0, 0, 0]; tremble(p, 0.8); p.armL = f > at(54, 0.8) ? 'mouth' : 'counter'; }
    return done(); }

  // ======================= THE BUS =======================
  if (set === 'kbus') { const Bu = at_(X.kbus), dz = busZ(f);
    const p = sit('kkPaoY', [X.kbus + PB[0], 0, PB[1] + dz], 180, 1.47, { seed: 2, ex: 'stern', armL: 'lap', armR: 'lap', noClip: true, keep: true }); p.head = [0, 10, 0];
    const rk = is('u47b') ? 'kkRosaOn' : 'kkRosaOn';
    if (is('u44')) { const r = walk(rk, A(44) - 30, Bn(44) - 20, [Bu([-0.6, 6.0]), Bu([0.1, 2.0]), Bu(RB)], { seed: 3, ex: 'sad', armLw: 'swing', armRw: 'hold', run: true, stride: 1.1, ry: face(RB, PB) }); prop('champ2', rk, 'hand', 1, [-0.04, 0.03, 0.06], { s: 1.0 });
      if (!r.moving) { r.armR = 'hold'; r.armL = f % 24 < 12 ? UP : [2.2, 0.15, 0.5]; r.ex = 'smile'; look(r, RB, PB, 40); r.head[1] = -24; } return done(); }
    const r = stand(rk, Bu(RB), face(RB, PB), { seed: 3, ex: 'smile', armL: 'relax', armR: UP }); r.head = [r.head[0] - 6, -26, 0];
    if (is('u45')) { prop('champ2', rk, 'hand', 1, [-0.04, 0.05, 0.06], { s: 1.0 }); r.ex = f % 60 < 30 ? 'laugh' : 'smile'; p.head = [-30, 20, 0]; p.ex = 'stern'; }
    if (is('u46')) { if (f < at(46, 0.35)) { prop('champ2', rk, 'hand', 1, [-0.04, 0.05, 0.06], { s: 1.0 }); p.armR = 'reach'; } else { prop('champ2', 'kkPaoY', 'hand', 1, [-0.04, 0.03, 0.06], { s: 1.0 }); p.armR = 'hold'; r.armR = f > at(46, 0.7) ? 'wave' : 'chest'; r.ex = 'sad'; }
      p.head = [0, 18, 0]; p.ex = 'sad'; }
    if (is('u47b')) { r.armR = UP; r.ex = 'smile'; L.splice(L.indexOf(p), 1); }
    return done(); }

  // ======================= THE HOSPITAL =======================
  if (set === 'hosp') { const Ho = at_(X.hosp);
    const asleep = is('p54') || (is('o61') && f > at(61, 0.2));
    const r = sit('kkRosaH', Ho(BEDP), 0, 0.62, { seed: 3, ex: asleep ? 'sleep' : 'warm', armL: 'lap', armR: 'lap', straight: true }); r.head = [-8, 4, 0];
    if (is('p54')) { const n = stand('kkNurse', Ho(NU), face(NU, BEDP), { seed: 5, ex: 'sad', armL: 'relax' }); ear(n, 'phoneP', 1); look(n, NU, BEDP, 30); r.head = [-14, 10, 8]; return done(); }
    const p = stand('kkPaoE', Ho(PK), -90, { seed: 2, ex: 'cry', mode: 'kneel', kneel: 1, armL: 'relax', armR: 'reach', lean: 0.12 }); look(p, PK, BEDP, 40);
    r.armR = 'offer'; look(r, BEDP, PK, 40);
    if (is('o55')) { p.ex = 'sad'; r.ex = 'sleep'; }
    if (is('o56')) { p.ex = 'cry'; tremble(p, 0.6); r.ex = 'sad'; }
    if (is('o57')) { r.ex = f % 120 < 60 ? 'warm' : 'smile'; p.ex = 'cry'; }
    if (is('o58')) { r.ex = 'warm'; p.ex = 'moved'; }
    if (is('o59')) { p.ex = 'cry'; tremble(p, 0.5); r.ex = 'warm'; }
    if (is('o60')) { r.ex = f % 50 < 25 ? 'warm' : 'smile'; sway(r, 0.6); p.ex = 'cry'; }
    if (is('o61')) { if (asleep) { r.head = [-14, 16, 10]; r.armR = 'lap'; } p.ex = 'cry'; p.lean = asleep ? 0.45 : 0.12; tremble(p, 0.7); p.armL = asleep ? 'face' : 'relax'; }
    return done(); }

  // ======================= THE RADIO STATION + THE FREE LAUNDRY =======================
  if (set === 'kradyo') { const R = at_(X.kradyo);
    if (pre('e71')) { const d = sit('kkDJ', R(DJ), 0, 0.49, { seed: 5, ex: 'smile', armL: 'counter', armR: 'counter' }), p = sit('kkPaoR', R(PS), 0, 0.49, { seed: 2, ex: 'moved', armL: 'counter', armR: 'counter' });
      look(d, DJ, PS, 30); d.head = [d.head[0] * 0.4, d.head[1], 0]; if (f % 90 < 30) d.armR = 'open'; look(p, PS, DJ, 30); return done(); }
    for (const [c, m] of MOMS) { const o = stand(c, R([14 + m[0], m[1]]), 0, { seed: c.length + m[0] * 2, ex: 'smile' }); wash(o, 1, false); o.head = [0, 26, 0];
      if (is('e73', 'e74') || (is('e72b') && f > at(72, 0.7))) { o.armL = 'relax'; o.armR = 'relax'; o.lean = 0; o.head = [8 * Math.sin(m[0]), -14, 0]; o.ex = 'shock'; if (is('e74') || f > at(73, 0.5)) { o.ex = 'moved'; o.armL = 'chest'; if (c === 'kkTess') { o.armR = 'wipe'; o.ex = 'cry'; } } } }
    if (is('e72', 'e72b', 'e73', 'e74')) { walk('kkKid', A(72) - 30, Bn(74), [R([18.5, 3.6]), R([12.0, 3.2]), R([10.0, 4.6])], { seed: 9, ex: 'laugh', armLw: 'swing', armRw: 'swing', run: true, stride: 1.0 }); }
    if (is('e74', 'e75', 'e76')) { const p = stand('kkPaoR', R(PE), 0, { seed: 2, ex: 'moved', armL: 'relax', armR: 'relax' });
      if (is('e75')) { p.head = [0, -22, 0]; p.ex = f < at(75, 0.6) ? 'moved' : 'smile'; }
      if (is('e76')) { p.head = [0, 0, 0]; p.gaze = [0, 0]; p.ex = 'warm'; } }
    return done(); }
  return done();
};
