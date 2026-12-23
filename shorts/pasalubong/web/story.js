// "Pasalubong ni Nanay": shots, cameras, actors and overlays keyed to timing.js (30 fps). JOMAR (34) narrates.
// Sets: bahay (the Malabon house: home, porch, sampayan, the wake), cls (classroom), apt (Jomar's home, the 4 AM call), work (the hall kitchen), recep (the reception hall).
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
// bahay: the rice sack corner; the doorway; T1 (-0.4, -2.7) with the head chair (-1.95, -2.7) and the far chairs (-1.15 / -0.35, -3.45); the papag (1.75, -1.25, top 0.43)
const K1 = [1.4, -2.95], NA = [0.95, -1.85], RH = [1.4, -2.55];
const KD = [-0.95, -1.05], ND = [0.05, -0.6], RD = [0.65, -0.35], LO = [-1.75, -1.55];
const N6 = [-0.75, -1.45], R6 = [0.15, -1.45];
const KH = [-1.95, -2.7], NF = [-1.15, -3.45], NT = [1.2, -2.7], K28 = [0.35, -1.6], RA30 = [2.6, -3.3];
const PB = [1.6, 0.78], KB5 = [0.85, 1.05];                         // the batya stool, the kid beside it
const BN = [-2.2, 0.5], BJ = [-1.6, 0.5], BJ2 = [-1.45, 0.98];     // the porch bench (Nanay / Jomar), Jomar standing
const JW = [-0.75, -2.15], SW = [0.25, -1.45], RW = [-0.6, -1.15], J57 = [-0.4, -3.2];   // the wake
// cls: Jomar standing in the aisle, the classmates at their desks (seat 0.36, facing -z)
const CJ = [0.0, 0.6];
// recep: Ramil serving between the tables; work: the sink
const RS1 = [1.6, -0.1], WN = [-1.0, -0.62];

// ===== shots =====
const DY = 'day', NI = 'night', HM = 'home', DK = 'dusk', GL = 'gloom', DW = 'dawn';
const N = { night: true }, FB = { fx: { warm: 0.42, vig: 0.55, bloom: 0.34 } };
// HOOK: the polo in the rice sack
SH2('h1a', 0, at(1, 0.55), 'bahay', HM, [1.0, 1.25, -4.4], [1.4, 0.8, -3.0], 52, [1.05, 1.2, -4.3], [1.4, 0.8, -3.0], 46, { ...N, lampK: 0.8 });
TKC('h1b', at(1, 0.55), 'bahay', HM, 'jk', 180, 1, 0.48, 0.44, { ...N, deg: 30, lampK: 0.8 });
TKC('h2', A(2) - 4, 'bahay', HM, 'na', face(NA, K1), 1, 0.52, 0.46, { ...N, deg: 28, lampK: 0.8 });
TKC('h3', A(3) - 4, 'bahay', HM, 'jk', face(K1, NA), 1, 0.44, 0.4, { ...N, deg: 30, lampK: 0.8 });
TKC('h4a', A(4) - 6, 'bahay', HM, 'rk', face([1.95, -2.6], K1), -1, 0.5, 0.46, { ...N, deg: 34, lampK: 0.8 });
SH2('h4b', at(4, 0.5), Bn(4) + 10, 'bahay', HM, [1.0, 1.45, -4.35], [1.4, 1.15, -2.6], 46, [1.05, 1.42, -4.25], [1.4, 1.15, -2.6], 40, { ...N, lampK: 0.8 });
// ANG PABORITO: the labandera, the new things for Kuya, the weekends
SH2('p5', A(5) - 8, Bn(5) + 4, 'bahay', DY, [1.05, 1.3, 2.05], [1.65, 0.6, 0.85], 52, [1.1, 1.25, 1.95], [1.65, 0.6, 0.9], 46);
TKC('p6a', A(6) - 4, 'bahay', DY, 'na', 90, -1, 0.56, 0.5, { deg: 34 });
TKC('p6b', at(6, 0.6), 'bahay', DY, 'jk', -90, 1, 0.46, 0.42, { deg: 30 });
SH2('p7', A(7) - 6, Bn(7) + 4, 'bahay', DY, [-0.6, 1.6, 6.4], [0.1, 1.1, 0.0], 46, [-0.5, 1.55, 6.0], [0.2, 1.1, 1.6], 46);
TKC('p8', A(8) - 4, 'bahay', DY, 'jk', face(KD, ND), 1, 0.44, 0.4, { deg: 30 });
TKC('p9', A(9) - 4, 'bahay', DY, 'naD', face(ND, KD), -1, 0.52, 0.46, { deg: 30 });
TKS('p10', A(10) - 6, 'bahay', DY, 'naD', -55, 0.95, 0.85, { fov: 38, dy: -0.25 });
// ANG PAGHIHINTAY: dressed up at dawn, left behind, Lola, the night pasalubong
SH2('w11', A(11) - 8, Bn(11) + 4, 'bahay', DW, [-0.7, 1.2, -0.25], [-0.95, 0.85, -1.05], 52, [-0.72, 1.18, -0.3], [-0.95, 0.85, -1.05], 46);
TKC('w12', A(12) - 4, 'bahay', DY, 'naD', face(ND, KD), -1, 0.52, 0.46, { deg: 30 });
TKC('w13', A(13) - 4, 'bahay', DY, 'jkB', face(KD, ND), 1, 0.44, 0.4, { deg: 30 });
TKC('w14', A(14) - 4, 'bahay', DY, 'naD', face(ND, KD), -1, 0.48, 0.44, { deg: 30 });
SH2('w15a', A(15) - 6, at(15, 0.5), 'bahay', DY, [0.4, 1.25, -0.3], [1.65, 0.75, -1.0], 50, [0.45, 1.23, -0.32], [1.65, 0.75, -1.0], 46);
SH2('w15b', at(15, 0.5), Bn(15) + 4, 'bahay', DY, [0.3, 1.3, -0.6], [1.95, 0.55, -1.25], 50, [0.4, 1.25, -0.65], [1.95, 0.55, -1.25], 44);
TKC('w16', A(16) - 4, 'bahay', DY, 'lo', 90, -1, 0.52, 0.46, { deg: 30 });
SH2('w17', A(17) - 6, Bn(17) + 4, 'bahay', HM, [1.0, 1.5, -2.6], [-0.1, 1.0, -0.4], 54, [0.95, 1.48, -2.5], [-0.1, 1.0, -0.6], 50, { ...N, lampK: 0.75 });
SH2('w18a', A(18) - 4, at(18, 0.5), 'bahay', HM, [-0.75, 1.25, -2.05], [-1.25, 0.8, -2.72], 44, [-0.8, 1.15, -2.15], [-1.25, 0.8, -2.72], 36, { ...N, lampK: 0.8 });
TKC('w18b', at(18, 0.5), 'bahay', HM, 'naD', 0, -1, 0.52, 0.46, { ...N, deg: 30, lampK: 0.8, dy: -0.1 });
SH2('w19', A(19) - 4, Bn(19) + 4, 'bahay', HM, [0.3, 1.3, -0.6], [1.95, 0.55, -1.25], 50, [0.4, 1.25, -0.65], [1.95, 0.55, -1.25], 44, { ...N, lampK: 0.75 });
TKC('w20', A(20) - 6, 'bahay', HM, 'naD', 0, -1, 0.5, 0.46, { ...N, deg: 34, lampK: 0.8, dy: -0.1 });
TKC('w21', A(21) - 4, 'bahay', HM, 'jk', 90, -1, 0.44, 0.4, { ...N, deg: 30, lampK: 0.8, dy: -0.1 });
TKC('w22', A(22) - 4, 'bahay', HM, 'naD', 0, -1, 0.48, 0.44, { ...N, deg: 30, lampK: 0.8, dy: -0.1 });
// ANG KAARAWAN
SH2('k23', A(23) - 8, Bn(23) + 4, 'bahay', DY, [2.4, 1.3, 2.0], [1.2, 0.8, 0.9], 52, [2.35, 1.28, 1.95], [1.2, 0.8, 0.9], 46);
TKC('k24', A(24) - 4, 'bahay', DY, 'jkT', face(KB5, PB), -1, 0.44, 0.4, { deg: 34 });
TKC('k25', A(25) - 4, 'bahay', DY, 'na', face(PB, KB5) , 1, 0.5, 0.46, { deg: 30, dy: -0.06 });
SH2('k26', A(26) - 6, Bn(26) + 4, 'cls', DY, [0.0, 1.35, -2.2], [0.0, 0.85, 1.0], 54, [0.0, 1.3, -2.0], [0.0, 0.85, 1.0], 48);
SH2('k27a', A(27) - 8, at(27, 0.5), 'bahay', NI, [1.6, 1.35, 3.0], [1.0, 1.05, 1.3], 50, [1.55, 1.33, 2.9], [1.0, 1.05, 1.3], 46, { ...N });
SH2('k27b', at(27, 0.5), Bn(27) + 4, 'bahay', NI, [1.2, 1.45, 1.05], [2.1, 1.5, 2.25], 44, [1.3, 1.45, 1.2], [2.1, 1.5, 2.25], 38, { ...N });
TKC('k28', A(28) - 4, 'bahay', HM, 'jkT', face(K28, NT), -1, 0.44, 0.4, { ...N, deg: 30, lampK: 0.8 });
TKC('k29', A(29) - 4, 'bahay', HM, 'na', -90, 1, 0.5, 0.46, { ...N, deg: 34, lampK: 0.8 });
TKC('k30a', A(30) - 4, 'bahay', HM, 'jkT', face(K28, NT), -1, 0.42, 0.38, { ...N, deg: 30, lampK: 0.8 });
SH2('k31', A(31) - 8, Bn(31) + 4, 'bahay', HM, [0.3, 1.3, -0.55], [1.95, 0.6, -1.2], 52, [0.4, 1.25, -0.6], [1.95, 0.6, -1.2], 46, { ...N, lampK: 0.6 });
SH2('k32', A(32) - 4, Bn(32) + 4, 'bahay', HM, [1.55, 1.2, -0.2], [2.2, 0.95, -0.95], 46, [1.58, 1.18, -0.22], [2.2, 0.95, -0.95], 42, { ...N, lampK: 0.6 });
SH2('k33a', A(33) - 8, at(33, 0.55), 'bahay', DW, [-0.75, 1.35, -2.25], [-1.15, 0.78, -2.7], 36, [-0.78, 1.32, -2.28], [-1.15, 0.78, -2.7], 30);
TKC('k33b', at(33, 0.55), 'bahay', DW, 'jkT', 124, 1, 0.52, 0.48, { deg: 30, dy: -0.1 });
TKC('k34', A(34) - 4, 'bahay', DW, 'jkT', 90, 1, 0.54, 0.5, { deg: 30, dy: -0.1 });
// ANG HULING TASA NG SALABAT
SH2('s35a', A(35) - 8, at(35, 0.5), 'bahay', DY, [-2.0, 1.5, 1.6], [-0.9, 1.25, 0.5], 50, [-1.95, 1.48, 1.55], [-0.9, 1.25, 0.5], 46);
SH2('s35b', at(35, 0.5), Bn(35) + 4, 'bahay', DY, [-0.3, 1.5, 0.9], [0.2, 1.2, 3.8], 52, [-0.3, 1.48, 0.8], [-0.2, 1.2, 2.0], 52);
SH2('s36', A(36) - 6, Bn(36) + 4, 'bahay', DK, [-1.9, 1.3, 3.1], [-1.9, 0.9, 0.5], 50, [-1.9, 1.25, 2.7], [-1.9, 0.9, 0.5], 46);
TKC('s37', A(37) - 4, 'bahay', DK, 'naO', 0, 1, 0.48, 0.44, { deg: 34, dy: -0.1 });
TKC('s38', A(38) - 4, 'bahay', DK, 'jo', 0, -1, 0.52, 0.46, { deg: 34, dy: -0.1 });
TKC('s39', A(39) - 4, 'bahay', DK, 'naO', 0, 1, 0.46, 0.42, { deg: 26, dy: -0.12 });
TKC('s40', A(40) - 4, 'bahay', DK, 'naO', 0, 1, 0.44, 0.4, { deg: 30, dy: -0.1 });
SH2('s41', A(41) - 4, Bn(41) + 4, 'bahay', DK, [-2.9, 1.5, 2.4], [-1.6, 1.15, 0.8], 52, [-2.85, 1.48, 2.3], [-1.6, 1.15, 0.8], 48);
TKC('s42', A(42) - 4, 'bahay', DK, 'naO', 0, 1, 0.48, 0.44, { deg: 34, dy: -0.1 });
TKS('s43a', A(43) - 6, 'bahay', DK, 'jo', 140, 0.6, 0.55, { fov: 34, dy: -0.15 });
SH2('s43b', at(43, 0.45), Bn(43) + 8, 'bahay', DK, [-3.6, 1.7, 6.2], [-2.0, 1.25, 0.9], 40, [-3.4, 1.65, 5.6], [-2.0, 1.25, 0.9], 34);
TKC('c44', A(44) - 8, 'apt', NI, 'joH', -90, 1, 0.5, 0.44, { ...N, deg: 30 });
TKC('c45', A(45) - 4, 'bahay', DW, 'ra', 0, 1, 0.5, 0.44, { deg: 26, lampK: 0.6 });
// ANG LAMAY (the third night)
SH2('l46a', A(46) - 8, at(46, 0.55), 'bahay', NI, [0.9, 1.6, -3.3], [0.0, 1.05, -0.7], 54, [0.85, 1.55, -3.1], [0.0, 1.05, -0.9], 50, { ...N, lampK: 0.75 });
SH2('l46b', at(46, 0.55), Bn(46) + 4, 'bahay', NI, [-0.35, 1.8, -0.45], [0.05, 1.45, -1.75], 42, [-0.32, 1.78, -0.5], [0.05, 1.45, -1.75], 38, { ...N, lampK: 0.75 });
TKC('l47', A(47) - 4, 'bahay', NI, 'raW', face(RW, JW), 1, 0.52, 0.46, { ...N, deg: 34, lampK: 0.75 });
TKC('l48', A(48) - 4, 'bahay', NI, 'joW', face(JW, SW), -1, 0.52, 0.46, { ...N, deg: 30, lampK: 0.75 });
TKC('l49a', A(49) - 4, 'bahay', NI, 'si', face(SW, JW), 1, 0.5, 0.44, { ...N, deg: 30, lampK: 0.75 });
SH2('l49b', at(49, 0.5), Bn(49) + 4, 'work', DY, [0.25, 1.5, -1.0], [-1.05, 1.15, -0.85], 46, [0.2, 1.45, -0.95], [-1.05, 1.15, -0.85], 40, { ...FB });
TKC('l50a', A(50) - 4, 'bahay', NI, 'si', face(SW, JW), 1, 0.46, 0.42, { ...N, deg: 30, lampK: 0.75 });
SH2('l50b', at(50, 0.4), Bn(50) + 4, 'recep', NI, [3.6, 1.6, 4.2], [1.0, 1.0, -0.8], 52, [3.0, 1.55, 3.6], [0.6, 1.0, -0.8], 48, { ...N, ...FB });
SH2('l51a', A(51) - 6, at(51, 0.5), 'recep', NI, [0.9, 1.5, -3.5], [0.0, 1.0, -0.4], 46, [0.85, 1.48, -3.3], [0.0, 1.0, -0.4], 42, { ...N, ...FB, lampK: 0.6 });
SH2('l51b', at(51, 0.5), Bn(51) + 4, 'bahay', HM, [0.3, 1.3, -0.6], [1.95, 0.55, -1.25], 48, [0.4, 1.25, -0.65], [1.95, 0.55, -1.25], 42, { ...N, ...FB, lampK: 0.7 });
TKC('l52', A(52) - 4, 'bahay', NI, 'joW', face(JW, RW), 1, 0.48, 0.42, { ...N, deg: 30, lampK: 0.75 });
TKC('l53', A(53) - 4, 'bahay', NI, 'raW', face(RW, JW), 1, 0.5, 0.44, { ...N, deg: 34, lampK: 0.75 });
TKC('l54a', A(54) - 4, 'bahay', NI, 'raW', face(RW, JW), 1, 0.46, 0.42, { ...N, deg: 34, lampK: 0.75 });
SH2('l54b', at(54, 0.45), Bn(54) + 4, 'bahay', DY, [0.3, 1.1, -0.2], [0.45, 0.72, -1.55], 58, [0.32, 1.08, -0.25], [0.45, 0.7, -1.55], 54, { ...FB });
TKC('l55a', A(55) - 4, 'bahay', NI, 'si', face(SW, JW), 1, 0.48, 0.44, { ...N, deg: 30, lampK: 0.75 });
SH2('l55b', at(55, 0.45), Bn(55) + 4, 'work', NI, [0.7, 1.45, -1.3], [-0.45, 1.1, 0.0], 50, [0.65, 1.43, -1.25], [-0.45, 1.1, 0.0], 46, { ...N, ...FB });
SH2('l56a', A(56) - 6, at(56, 0.55), 'bahay', HM, [-0.6, 1.35, -1.75], [-1.15, 1.0, -3.3], 48, [-0.65, 1.3, -1.9], [-1.15, 1.0, -3.3], 42, { ...N, ...FB, lampK: 0.55 });
TKC('l56b', at(56, 0.55), 'bahay', NI, 'joW', face(JW, RW), -1, 0.44, 0.4, { ...N, deg: 26, lampK: 0.75 });
TKC('l57a', A(57) - 8, 'bahay', NI, 'joW', 180, -1, 0.5, 0.44, { ...N, deg: 36, lampK: 0.75, dy: -0.1 });
TKC('l57b', at(57, 0.6), 'bahay', NI, 'joW', 180, 1, 0.56, 0.5, { ...N, deg: 40, lampK: 0.75, dy: -0.1 });
// PAALAM: every Sunday, a plate for Nanay
SH2('e58', A(58) - 8, TT, 'bahay', DY, [0.3, 1.4, -1.3], [0.1, 1.0, -3.2], 46, [0.2, 1.75, -0.3], [-0.3, 0.95, -3.0], 56);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(5) - 10, 'iris'], [A(11) - 10, 'iris'], [A(17) - 8, 'whip'], [A(23) - 10, 'iris'], [A(26) - 8, 'whip'], [A(27) - 8, 'whip'], [A(33) - 10, 'iris'],
  [A(35) - 10, 'iris'], [A(44) - 10, 'zoom'], [A(46) - 10, 'iris'], [at(49, 0.5) - 6, 'zoom'], [at(50, 0.4) - 6, 'zoom'], [at(54, 0.45) - 6, 'zoom'], [at(55, 0.45) - 6, 'zoom'], [A(56) - 8, 'zoom'], [A(58) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 24 ? (f - (TT - 24)) / 24 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: at(2, 0.45), b: Bn(2) + 4, k: 'name', name: 'NANAY LORNA', sub: 'labandera, mag-isang nagpalaki sa amin', col: '#e89a6a', y: 1640 },
  { a: at(4, 0.15), b: at(4, 0.7), k: 'name', name: 'KUYA RAMIL', sub: 'ang kuya ko', col: '#5a6a8a', y: 1640 },
  { a: A(7) - 4, b: at(7, 0.42), k: 'chip', text: 'TUWING SABADO AT LINGGO', col: '#ffd88a', y: 300 },
  { a: at(16, 0.2), b: Bn(16) + 4, k: 'name', name: 'LOLA PINING', sub: 'ang lola ko', col: '#6a8a5a', y: 1640 },
  { a: A(23) - 6, b: at(23, 0.9), k: 'chip', text: 'IKA-10 KONG KAARAWAN', col: '#ffd88a', y: 300 },
  { a: at(33, 0.62), b: at(33, 0.99), k: 'lnote', lines: ['Maligayang kaarawan,', 'bunso ko.', 'Mahal ka ni Nanay.'], sig: '— Nanay', y: 330 },
  { a: A(35) - 6, b: at(35, 0.4), k: 'chip', text: 'LUMIPAS ANG MGA TAON', col: '#ffd88a', y: 1700 },
  { a: A(44) - 6, b: Bn(44), k: 'chip', text: 'LINGGO • 4:00 NG MADALING-ARAW', col: '#ffd88a', y: 300 },
  { a: A(46) - 6, b: at(46, 0.4), k: 'chip', text: 'IKATLONG GABI NG LAMAY', col: '#ffd88a', y: 300 },
  { a: at(47, 0.45), b: Bn(47) + 4, k: 'name', name: 'ALING SION', sub: 'may-ari ng bulwagan sa bayan', col: '#7a4a8a', y: 1640 },
  { a: A(58) - 6, b: at(58, 0.45), k: 'chip', text: 'SA BAWAT LINGGO', col: '#ffd88a', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false }, mv = { pillow: true, bake: true };
  const mr = { home: true, karin: true, arch: true, rope: true, aptNoX: true };
  const pk = { parol: false, xl: false, door: 0, gate: 0, plates: false };
  const ps = { line: true, bench: true };
  let lp = {};
  if (set === 'bahay') {
    if (pre('l4') || pre('l5')) { lp = null; pk.wake = true; ps.line = false; ps.bench = false; }
    if (is('l51b', 'l54b', 'l56a')) { lp = {}; pk.wake = false; ps.line = true; }
    if (is('h1a')) ps.sackPolo = f > at(1, 0.4);
    if (is('h1b')) ps.sackPolo = true;
    if (is('p5', 'k23', 'k24', 'k25')) ps.batya = true;
    if (is('p7')) { pk.door = 1; pk.gate = 1; } if (is('w17')) pk.door = clamp((f - A(17)) / 20, 0, 1) * 0.9;
    if (pre('w18') || is('w20', 'w21', 'w22', 'l56a')) ps.feed = true;
    if (is('k27a', 'k27b')) ps.polo = true;
    if (pre('k33') || is('k34')) ps.bday = true;
    if (is('e58')) ps.sun = true;
  }
  if (set === 'recep') ps.hall = true;
  return { rain: 0, rainX: X.karin, rainZ: 2, kwDay: false, wind: 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { xmas: false, sgabi: false, flutes: false, door: 0 },
    pw, pk, lp: set === 'bahay' ? lp : null, ub, mv, mr, ps,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue only; Jomar's narration has no mouth. 45 is Ramil on the phone (on screen at the house).
const SPK = { 2: 'nanay', 3: 'kid', 8: 'kid', 9: 'nanay', 12: 'nanay', 13: 'kid', 14: 'nanay', 16: 'lola', 20: 'nanay', 21: 'kid', 24: 'kid', 25: 'nanay', 28: 'kid', 29: 'nanay', 30: 'kid', 32: 'nanay',
  37: 'nanay', 38: 'jomar', 40: 'nanay', 41: 'jomar', 42: 'nanay', 45: 'ramil', 47: 'ramil', 48: 'jomar', 49: 'sion', 50: 'sion', 52: 'jomar', 53: 'ramil', 54: 'ramil', 55: 'sion', 57: 'jomar' };
const base = (c) => (c.startsWith('jk') ? 'kid' : c.startsWith('jo') ? 'jomar' : c.startsWith('rk') || c.startsWith('ra') ? 'ramil' : c.startsWith('na') ? 'nanay' : c === 'lo' ? 'lola' : c.startsWith('si') ? 'sion' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PH = [0, 0.02, 0.05];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const lie = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, rx: -90, seed: o.seed ?? 1, ex: 'sleep', armL: 'relax', armR: 'relax', head: [0, 0, 0], noClip: true, ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), noClip: o.noClip, mute: o.mute }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    const flash = !!S.fx;
    for (const o of L) if (o.c && !o.mute && !flash && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];

  // ---------------- THE HOUSE ----------------
  if (set === 'bahay') { const B3 = at_(X.bahay);
    if (pre('h')) { // the rice sack, Nanay finds the polo, Kuya folds it and hugs the kid
      const k = stand('jk', B3(K1), 180, { seed: 2, ex: 'grin', armL: 'offer', armR: 'offer' });
      if (is('h1a', 'h1b')) { if (f < at(1, 0.4)) prop('poloF', 'jk', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 }); else { k.armL = 'relax'; k.armR = 'relax'; k.ex = 'smile'; } if (is('h1b')) { k.ex = 'smile'; k.armL = 'chest'; } return done(); }
      k.ry = face(K1, NA); const n = stand('na', B3(NA), face(NA, K1), { seed: 5, ex: 'shock', armL: 'hold', armR: 'hold' }); look(n, NA, K1, 30); look(k, K1, NA, 30);
      if (is('h2')) { prop('poloH', 'na', 'hand', 1, [0.1, 0.12, 0.08], { s: 1.0 }); n.ex = 'sad'; k.ex = 'sad'; }
      if (is('h3')) { k.ex = 'cry'; k.armL = 'chest'; k.armR = 'open'; prop('poloH', 'na', 'hand', 1, [0.1, 0.12, 0.08], { s: 1.0 }); n.ex = 'moved'; }
      if (pre('h4')) { n.armL = 'chest'; n.armR = 'chest'; n.ex = 'moved'; const r = stand('rk', B3(RH), face(RH, K1), { seed: 3, ex: 'warm', armL: 'hold', armR: 'hold' }); look(r, RH, K1, 30); k.ry = face(K1, RH);
        if (is('h4a')) { r.x = X.bahay + 1.95; r.z = -2.6; r.ry = face([1.95, -2.6], K1); look(r, [1.95, -2.6], K1, 30); k.ry = face(K1, [1.95, -2.6]); prop('poloF', 'rk', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 }); }
        else { r.armL = 'wrapLo'; r.armR = 'wrapLo'; k.armL = 'wrap'; k.armR = 'wrap'; r.hugs = 'jk'; k.hugs = 'rk'; k.ex = 'cry'; r.ex = 'moved'; r.head = [0, 18, 0]; k.head = [0, -14, 0]; add({ p: 'poloF', at: [X.bahay + 1.4, 0.8, -3.5], ry: 20, s: 1.0 }); } }
      return done(); }
    if (is('p5')) { const n = sit('na', B3(PB), 0, 0.28, { seed: 5, ex: 'neutral', armL: 'wipe', armR: 'wipe' }); if (f % 40 < 20) { n.armL = 'offer'; } else n.armR = 'offer'; n.head = [0, 18, 0]; return done(); }
    if (pre('p6')) { const n = stand('na', B3(N6), 90, { seed: 5, ex: 'warm', armL: 'relax', armR: 'offer' }); const r = stand('rk', B3(R6), -90, { seed: 3, ex: 'grin', armL: 'relax', armR: 'reach' }); prop('bag', 'na', 'hand', 1, [0, -0.1, 0], { s: 0.9 });
      const k = sit('jk', B3([1.65, -0.95]), -90, 0.43, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); look(k, [1.65, -0.95], R6, 40); look(n, N6, R6, 30); look(r, R6, N6, 30);
      if (f > at(6, 0.7)) { add({ p: 'bag', at: [X.bahay + 1.0, 0.45, -1.3], ry: 80, s: 0.75 }); } return done(); }
    if (is('p7')) { const t0 = A(7) - 6, t1 = Bn(7) + 6;
      walk('naD', t0, t1, [B3([0.2, -1.45]), B3([-0.1, -0.5]), B3([-0.15, 1.4]), B3([-0.4, 3.0]), B3([-0.45, 4.4])], { seed: 5, ex: 'smile', armLw: 'swing', armRw: 'swing', stride: 0.9 });
      walk('rkU', t0 + 48, t1 + 48, [B3([0.45, -2.0]), B3([0.15, -0.5]), B3([0.15, 1.4]), B3([-0.35, 3.0]), B3([-0.4, 3.85])], { seed: 3, ex: 'grin', armLw: 'swing', armRw: 'swing', stride: 0.9 });
      return done(); }
    if (is('p8', 'p9') || pre('w1') && (is('w12', 'w13', 'w14'))) { const kid = is('p8', 'p9') ? 'jk' : 'jkB';
      const k = stand(kid, B3(KD), face(KD, ND), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' }); const n = stand('naD', B3(ND), face(ND, KD), { seed: 5, ex: 'warm', armL: 'relax', armR: 'relax' }); const r = stand('rkU', B3(RD), face(RD, KD), { seed: 3, ex: 'neutral', armL: 'relax', armR: 'pocket' });
      look(k, KD, ND, 30); look(n, ND, KD, 30); look(r, RD, KD, 30);
      if (is('p9')) { n.armR = 'reach'; const l = stand('lo', B3(LO), face(LO, KD), { seed: 7, ex: 'smile' }); look(l, LO, KD, 30); }
      if (is('w12')) { n.ex = 'shock'; k.ex = 'grin'; k.armL = 'hips'; k.armR = 'hips'; }
      if (is('w13')) { k.ex = 'sad'; k.armL = 'chest'; k.armR = f % 60 < 30 ? 'open' : 'chest'; n.ex = 'sad'; }
      if (is('w14')) { n.ex = 'sad'; n.armR = 'reach'; k.ex = 'cry'; r.ex = 'sad'; }
      return done(); }
    if (is('p10')) { walk('naD', A(10) - 6, Bn(10) + 10, [B3([2.0, 4.8]), B3([-6.0, 5.2])], { seed: 5, ex: 'smile', armLw: 'swing', armRw: 'swing', stride: 0.9 });
      walk('rkU', A(10) - 6, Bn(10) + 10, [B3([2.75, 5.5]), B3([-5.25, 5.9])], { seed: 3, ex: 'grin', armLw: 'swing', armRw: 'swing', stride: 0.9 }); return done(); }
    if (is('w11')) { const k = stand('jkB', B3(KD), 10, { seed: 2, ex: 'grin', armL: 'hips', armR: 'hips' }); if (f > at(11, 0.6)) { k.ex = 'proud'; k.armR = 'chest'; } return done(); }
    if (pre('w15')) { if (is('w15a')) { const k = sit('jkB', B3([1.65, -0.95]), 0, 0.43, { seed: 2, ex: 'sad', armL: 'offer', armR: 'offer' }); k.head = [0, 22, 0]; add({ p: 'liteR1', at: [X.bahay + 1.15, 0.02, -0.55], ry: 10, s: 0.0001 }); }
      else lie('jk', B3([1.19, -1.25], 0.47), -90, { seed: 2, ex: 'sad' }); return done(); }
    if (is('w16')) { const l = stand('lo', B3([0.45, -1.25]), 90, { seed: 7, ex: 'warm', armL: 'relax', armR: 'wave' }); const k = sit('jk', B3([1.65, -0.95]), -90, 0.43, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); look(k, [1.65, -0.95], [0.45, -1.25], 40); look(l, [0.45, -1.25], [1.4, -0.95], 30); return done(); }
    if (is('w17')) { const k = sit('jk', B3([1.65, -0.95]), -90, 0.43, { seed: 2, ex: f > A(17) + 20 ? 'grin' : 'sleep', armL: 'counter', armR: 'counter' }); look(k, [1.65, -0.95], [0, 0.2], 50);
      walk('naD', A(17) + 6, Bn(17) + 4, [B3([0.05, 1.6]), B3([0.1, -0.4]), B3([0.0, -1.6])], { seed: 5, ex: 'warm', armLw: 'swing', armRw: 'hold', stride: 0.9, ry: 180 }); prop('balot', 'naD', 'hand', 1, [0, -0.04, 0.06], { s: 1.0 });
      walk('rkU', A(17) + 46, Bn(17) + 30, [B3([0.3, 2.6]), B3([0.2, 0.6]), B3([0.25, -0.15])], { seed: 3, ex: 'drowsy', armLw: 'swing', armRw: 'swing', stride: 0.8 }); return done(); }
    if (pre('w18') || is('w20', 'w21', 'w22')) { // the pasalubong at the table
      const n = sit('naD', B3(NF), 0, 0.46, { seed: 5, ex: 'warm', armL: 'counter', armR: 'counter' }); const k = sit('jk', B3(KH), 90, 0.46, { seed: 2, ex: 'grin', armL: 'counter', armR: 'mouth' }); look(n, NF, KH, 40); look(k, KH, [-1.25, -2.7], 30);
      prop('spoon', 'jk', 'hand', 1, [0, 0, 0.04], { s: 1.0 });
      if (pre('w18')) { k.ex = 'laugh'; k.armR = f % 50 < 25 ? 'mouth' : 'counter'; }
      if (is('w20')) { n.ex = 'warm'; look(k, KH, NF, 30); }
      if (is('w21')) { k.ex = 'laugh'; k.armL = 'chest'; look(k, KH, NF, 30); }
      if (is('w22')) { n.ex = 'warm'; if (f > at(22, 0.55)) { n.armR = 'mouth'; prop('spoon', 'naD', 'hand', 1, [0, 0, 0.04], { s: 1.0 }); n.ex = 'smile'; L.splice(L.findIndex((o) => o.p === 'spoon' && o.on === 'jk'), 1); k.armR = 'counter'; k.ex = 'sleep'; k.head = [0, 18, 0]; } }
      return done(); }
    if (is('w19') || is('l51b')) { lie('rkU', B3([1.0, -1.25], 0.47), -90, { seed: 3, ex: 'sleep' }); return done(); }
    if (pre('k23') || is('k24', 'k25')) { const n = sit('na', B3(PB), 0, 0.28, { seed: 5, ex: 'warm', armL: 'wipe', armR: 'offer' }); const k = stand('jkT', B3(KB5), face(KB5, PB), { seed: 2, ex: 'grin', armL: 'relax', armR: 'relax' });
      look(n, PB, KB5, 50); look(k, KB5, PB, 30); if (f % 50 < 25) n.armL = 'offer';
      if (is('k24')) { k.armR = f % 70 < 35 ? 'open' : 'chest'; k.ex = 'smile'; } if (is('k25')) { n.ex = 'sad'; k.ex = 'laugh'; } return done(); }
    if (pre('k27')) { const k = stand('jkT', B3([0.6, 1.1]), face([0.6, 1.1], [2.1, 2.25]), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' }); k.head = [0, -8, 0]; return done(); }
    if (is('k28', 'k29') || pre('k30')) { const n = stand('na', B3(NT), -90, { seed: 5, ex: 'sad', armL: 'hold', armR: 'hold' }); const k = stand('jkT', B3(K28), face(K28, NT), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
      const r = stand('rkU', B3(RA30), -100, { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' }); look(n, NT, K28, 40); look(k, K28, NT, 30); look(r, RA30, K28, 40); prop('poloF', 'na', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 });
      if (is('k29')) { n.ex = 'sad'; n.head[1] += 6; }
      if (pre('k30')) { k.ex = 'angry'; k.armL = 'chest'; k.armR = 'point'; n.ex = 'shock'; r.ex = 'sad'; if (is('k30b')) { k.ex = 'cry'; } }
      return done(); }
    if (is('k31', 'k32')) { lie('jkT', B3([1.15, -1.3], 0.47), -90, { seed: 2, ex: 'sad' }); const n = sit('na', B3([2.25, -0.9]), -20, 0.43, { seed: 5, ex: 'sad', armL: 'counter', armR: 'reach' }); look(n, [2.25, -0.9], [2.3, -1.3], 50); n.head[1] += 12;
      if (is('k32')) { n.ex = 'cry'; } return done(); }
    if (pre('k33') || is('k34')) { if (is('k33a')) return done();
      const k = is('k34') ? sit('jkT', B3(KH), 90, 0.46, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }) : stand('jkT', B3([-2.0, -2.15]), 135, { seed: 2, ex: 'moved', armL: 'relax', armR: 'relax' }); look(k, is('k34') ? KH : [-2.0, -2.15], [-1.2, -2.7], 40);
      if (is('k34')) { k.head[1] += 14; } return done(); }
    if (is('s35a')) { const r = stand('ra', B3([-0.8, 0.5]), -90, { seed: 3, ex: 'neutral', armL: 'counter', armR: 'wipe' }); add({ p: 'plank', at: [X.bahay - 1.5, 0.49, 0.42], ry: 0, s: 1.0 }); prop('sandp', 'ra', 'hand', 1, [0, -0.04, 0.05], { s: 1.0 });
      if (f % 30 < 15) r.armR = 'counter'; r.head = [0, 20, 0]; return done(); }
    if (is('s35b')) { const j = walk('jo', at(35, 0.5) - 4, Bn(35) + 2, [B3([3.6, 5.2]), B3([0.3, 4.4]), B3([0.0, 2.6]), B3([-0.6, 1.6])], { seed: 2, ex: 'smile', armLw: 'swing', armRw: 'hold', stride: 0.95 }); prop('bagN', 'jo', 'hand', 1, [0, -0.1, 0], { s: 0.9 });
      const n = stand('naO', B3([-1.25, 0.95]), 150, { seed: 5, ex: 'warm', armL: 'relax', armR: 'wave' }); look(n, [-1.25, 0.95], [j.x - X.bahay, j.z], 50); return done(); }
    if (pre('s3') || pre('s4') && !pre('s43')) { // the bench
      const n = sit('naO', B3(BN), 0, 0.44, { seed: 5, ex: 'warm', armL: 'counter', armR: 'holdHi' }); prop('cupN', 'naO', 'hand', 1, [0, -0.02, 0.04], { s: 1.0 });
      const standing = is('s41') && f > at(41, 0.25) || is('s42');
      const j = standing ? stand('jo', B3(BJ2), face(BJ2, BN), { seed: 2, ex: 'smile', armL: 'relax', armR: 'watch' }) : sit('jo', B3(BJ), 0, 0.44, { seed: 2, ex: 'smile', armL: 'counter', armR: 'holdHi' });
      if (!standing) prop('cupJ2', 'jo', 'hand', 1, [0, -0.02, 0.04], { s: 1.0 }); else add({ p: 'cupJ2', at: [X.bahay - 1.9, 0.47, 0.45], s: 1.0 });
      look(n, BN, standing ? BJ2 : BJ, 50); look(j, standing ? BJ2 : BJ, BN, 50);
      if (is('s37')) { n.ex = 'sad'; }
      if (is('s38')) { j.ex = 'laugh'; }
      if (is('s39')) { n.head = [0, 18, 0]; n.armR = f % 24 < 12 ? 'holdHi' : 'hold'; n.ex = 'moved'; }
      if (is('s40')) { n.ex = 'moved'; n.armL = 'reach'; }
      if (is('s41')) { j.ex = 'grin'; if (standing) j.armR = f % 50 < 25 ? 'wave' : 'relax'; }
      if (is('s42')) { n.ex = 'warm'; j.ex = 'smile'; }
      if (j.armR === 'watch') j.armR = 'relax';
      return done(); }
    if (pre('s43')) { if (is('s43a')) { const j = stand('jo', B3([-4.4, 6.0]), 150, { seed: 2, ex: 'warm', armL: 'relax', armR: f % 36 < 18 ? 'wave' : 'holdHi' }); look(j, [-4.4, 6.0], [-2.0, 0.95], 30); return done(); }
      const n = stand('naO', B3([-2.0, 1.25]), face([-2.0, 1.25], [-4.4, 6.0]), { seed: 5, ex: 'warm', armL: 'relax', armR: f % 36 < 18 ? 'wave' : 'holdHi' }); return done(); }
    if (is('c45')) { const r = stand('ra', B3([0.3, -1.4]), 0, { seed: 3, ex: 'cry', armL: 'chest', armR: 'phone' }); prop('phR2', 'ra', 'hand', 1, PH, { s: 1.0 }); r.head = [0, 10, 0]; return done(); }
    if (pre('l')) { // the wake: mourners; Aling Sion arrives; the talk; the casket
      sit('m1', B3([-2.6, -2.35]), 180, 0.45, { seed: 21, ex: 'sad' }); sit('m2', B3([2.35, -1.45]), 180, 0.45, { seed: 22, ex: 'sad', armR: 'face' }); sit('m3', B3([1.8, -2.35]), 180, 0.45, { seed: 23, ex: 'sad' });
      if (is('l51b')) { L.length = 0; lie('rkU', B3([1.0, -1.25], 0.47), -90, { seed: 3, ex: 'sleep' }); return done(); }
      if (is('l54b')) { L.length = 0; const k = stand('jkS', B3([0.45, -1.55]), 20, { seed: 2, ex: 'laugh', armL: 'open', armR: 'open', bounce: 0.04 * Math.abs(Math.sin(f * 0.25)) });
        const on = f % 12 < 6; prop(on ? 'liteR1' : 'liteB1', 'jkS', 'foot', 1, [0, -0.04, 0.03], { s: 1.0 }); prop(on ? 'liteB2' : 'liteR2', 'jkS', 'foot', -1, [0, -0.04, 0.03], { s: 1.0 });
        const r = stand('rkU', B3([1.25, -2.15]), face([1.25, -2.15], [0.45, -1.55]), { seed: 3, ex: 'drowsy', armL: 'relax', armR: 'relax' }); r.ex = 'smile'; look(r, [1.25, -2.15], [0.45, -1.55], 40); return done(); }
      if (is('l56a')) { L.length = 0; const n = sit('naD', B3(NF), 0, 0.46, { seed: 5, ex: 'smile', armL: 'counter', armR: 'mouth' }); prop('spoon', 'naD', 'hand', 1, [0, 0, 0.04], { s: 1.0 }); n.head = [0, 10, 0]; if (f % 50 > 25) n.armR = 'counter'; return done(); }
      if (pre('l46')) { const arrive = at(46, 0.42);
        const s = walk('si', A(46) - 8, arrive, [B3([0.0, 1.8]), B3([0.0, -0.3]), B3(SW)], { seed: 9, ex: 'sad', armLw: 'relax', armRw: 'hold', stride: 0.6, ry: face(SW, RW) }); prop('caneS', 'si', 'hand', 1, [0, -0.02, 0.04], { s: 1.0 });
        const hug = at(46, 0.55);
        const r = f < hug ? walk('raW', arrive - 20, hug, [B3([-0.9, -2.9]), B3([-0.2, -1.95]), B3([0.05, -1.75])], { seed: 3, ex: 'sad', armLw: 'swing', armRw: 'swing', stride: 0.8, ry: face([0.05, -1.75], SW) })
          : stand('raW', B3([0.05, -1.75]), face([0.05, -1.75], SW), { seed: 3, ex: 'cry', armL: 'hug', armR: 'hug' });
        const j = stand('joW', B3(JW), face(JW, SW), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' }); look(j, JW, SW, 30);
        if (f >= hug) { r.hugs = 'si'; s.hugs = 'raW'; s.armL = 'hug'; s.ex = 'cry'; r.head = [0, 14, 0]; j.ex = 'shock'; }
        return done(); }
      const s = stand('si', B3(SW), face(SW, JW), { seed: 9, ex: 'sad', armL: 'relax', armR: 'hold' }); prop('caneS', 'si', 'hand', 1, [0, -0.02, 0.04], { s: 1.0 });
      const r = stand('raW', B3(RW), face(RW, JW), { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (pre('l57')) { const j = stand('joW', B3(J57), 180, { seed: 2, ex: 'cry', armL: 'chest', armR: 'reach' }); j.head = [0, 16, 0]; r.ry = face(RW, J57); s.ry = face(SW, J57); r.ex = 'cry'; return done(); }
      const j = stand('joW', B3(JW), face(JW, SW), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' });
      look(s, SW, JW, 30); look(r, RW, JW, 30); look(j, JW, SW, 30);
      if (is('l47')) { r.armR = 'open'; r.ex = 'moved'; look(j, JW, RW, 40); }
      if (is('l48')) { j.ex = 'stern'; j.armL = 'cross'; j.armR = 'cross'; }
      if (pre('l49') || pre('l50')) { s.ex = 'moved'; s.armL = f % 80 < 40 ? 'open' : 'relax'; j.ex = 'shock'; j.armL = 'relax'; j.armR = 'relax'; }
      if (pre('l52')) { j.ex = 'cry'; j.ry = face(JW, RW); look(j, JW, RW, 40); r.ex = 'cry'; }
      if (pre('l53') || pre('l54')) { r.ex = 'cry'; r.armR = f % 70 < 35 ? 'open' : 'chest'; j.ex = 'cry'; j.ry = face(JW, RW); look(j, JW, RW, 40); }
      if (pre('l55')) { s.ex = 'moved'; s.armL = 'chest'; j.ex = 'cry'; j.armL = 'face'; }
      if (pre('l56')) { j.ex = 'cry'; j.armL = 'face'; j.armR = 'chest'; j.head = [0, 18, 0]; }
      return done(); }
    if (is('e58')) { // Sunday: the pansit, the plate for Nanay
      sit('ra', B3(KH), 90, 0.46, { seed: 3, ex: 'warm', armL: 'counter', armR: 'counter' }); const d = sit('dt', B3([-0.35, -3.45]), 0, 0.46, { seed: 8, ex: 'grin', armL: 'counter', armR: 'counter' }); look(d, [-0.35, -3.45], [0.35, -3.68], 40);
      const j = stand('joS', B3([0.35, -3.68]), 0, { seed: 2, ex: 'warm', armL: 'relax', armR: 'reach' }); j.head = [0, 14, 0]; if (f > at(58, 0.7)) { j.armR = 'chest'; j.ex = 'moved'; j.head = [0, 4, 0]; }
      return done(); }
    return done(); }

  // ---------------- THE CLASSROOM ----------------
  if (set === 'cls') { const C3 = at_(X.cls);
    const j = stand('jkT', C3(CJ), 180, { seed: 2, ex: 'proud', armL: 'hips', armR: 'chest' }); if (f % 60 < 30) j.armR = 'open';
    [['c4', [-0.7, 0.1]], ['c5', [0.7, 0.1]], ['c6', [-2.1, 1.15]], ['c7', [0.7, 1.15]]].forEach(([c, p], i) => { const o = sit(c, C3(p), 180, 0.36, { seed: 30 + i, ex: i % 2 ? 'laugh' : 'grin', armL: 'counter', armR: i === 1 ? 'clap' : 'counter' }); look(o, p, CJ, 50); });
    return done(); }

  // ---------------- JOMAR'S HOME (the 4 AM call) ----------------
  if (set === 'apt') { const A3 = at_(X.apt); const j = stand('joH', A3([1.25, 1.05]), -90, { seed: 2, ex: 'drowsy', armL: 'relax', armR: 'phone' }); prop('phN', 'joH', 'hand', 1, PH, { s: 1.0 }); if (f > A(45)) j.ex = 'shock'; return done(); }

  // ---------------- THE HALL KITCHEN (flashbacks) ----------------
  if (set === 'work') { const W3 = at_(X.work);
    if (is('l49b')) { const n = stand('naW', W3(WN), 180, { seed: 5, ex: 'neutral', armL: 'wipe', armR: 'offer' }); if (f % 40 < 20) { n.armL = 'offer'; n.armR = 'wipe'; } n.head = [-30, 14, 0]; return done(); }
    const s = stand('siY', W3([-0.45, -0.95]), 0, { seed: 9, ex: 'warm', armL: 'offer', armR: 'offer', mute: true }); prop('balot', 'siY', 'hand', 1, [0, -0.04, 0.06], { s: 1.0 }); prop('balot2', 'siY', 'hand', -1, [0, -0.04, 0.06], { s: 1.0 });
    const n = stand('naW', W3([-0.75, 0.05]), face([-0.75, 0.05], [-0.45, -0.95]), { seed: 5, ex: 'smile', armL: 'relax', armR: 'reach' }); const r = stand('rkU', W3([0.1, -0.05]), face([0.1, -0.05], [-0.45, -0.95]), { seed: 3, ex: 'drowsy', armL: 'relax', armR: 'relax' });
    look(s, [-0.45, -0.95], [-0.75, 0.05], 40); return done(); }

  // ---------------- THE RECEPTION HALL (flashbacks) ----------------
  if (set === 'recep') { const R3 = at_(X.recep);
    const seat = (c, t, k, o = {}) => { const [x, z] = [[-3.2, -1.6], [0, -1.4], [3.2, -1.6], [-3.4, 1.4], [0, 1.8], [3.4, 1.4]][t], a = k * Math.PI / 3 + Math.PI / 6; return sit(c, R3([x + 0.98 * Math.sin(a), z + 0.98 * Math.cos(a)]), a * 180 / Math.PI + 180, 0.46, { seed: 40 + t * 6 + k, ex: 'laugh', armL: 'counter', armR: 'counter', mute: true, ...o }); };
    if (is('l50b')) { seat('g1', 1, 0); seat('g2', 1, 1, { armR: 'mouth' }); seat('g3', 1, 5); seat('g4', 2, 5, { ex: 'grin' }); seat('m2', 2, 0);
      const r = walk('rkU', at(50, 0.4) - 6, Bn(50) + 4, [R3([3.6, 0.0]), R3([1.6, -0.05]), R3([1.6, 0.0])], { seed: 3, ex: 'neutral', armLw: 'holdHi', armRw: 'holdHi', stride: 0.8, ry: -60, armL: 'holdHi', armR: 'holdHi' }); prop('trayR', 'rkU', 'hand', 1, [-0.1, 0.02, 0.1], { s: 1.0 }); return done(); }
    // after the party: the empty hall, Ramil wiping a table
    const r = stand('rkU', R3([0.0, -0.4]), 180, { seed: 3, ex: 'drowsy', armL: 'counter', armR: 'wipe' }); if (f % 30 < 15) r.armR = 'counter'; r.head = [0, 18, 0]; return done(); }
  return done();
};
