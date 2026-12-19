// "Pinatawad Niya Ako": shots, cameras, actors and overlays keyed to timing.js (30 fps). Kevin narrates.
// Sets (world.js): apt (Kevin & Joy's apartment), recep (office Christmas party), park (parking lot), nst (nurse station), office, gardenR (Simbang Gabi churchyard).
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

const AP = at3(X.apt), PK = at3(X.park), NS = at3(X.nst), RC = at3(X.recep), GR = at3(X.gardenR), OF = at3(X.office);
const SH2 = (id, a, b, set, light, p0, l0, v0, p1, l1, v1, o = {}) => { const T = at3(X[set]); SH(id, a, set, light, [C(a, T(p0), T(l0), v0), C(b, T(p1 || p0), T(l1 || l0), v1 || v0)], o); };

// ===== places (local to each set; [x, z]) =====
// apartment: the stove (Kevin cooks facing -x), Joy in the kitchen, the dining chairs, the sofa seats, the talking spots (face each other along x), the door
const KST = [-2.4, -2.6], JK = [-1.5, -3.45], CHL = [-1.95, -2.3], CHR = [-0.55, -2.3], SOK = [0.98, -3.6], SOJ = [1.5, -3.6];
const KA = [-0.05, -2.2], JA = [0.7, -2.2], KAR = 72, JAR = -72;
const KDR = [0.45, -0.85], JDR = [0.0, -0.42];
// party: Kevin's seat at the centre table (faces +z), the dance floor, the bar
const KSEAT = [0.49, -2.25], KSR = -30, TRP = [1.02, -2.85], KDF = [-0.32, -3.1], TDF = [0.3, -3.1];
// parking lot: the curb wait, the kiss, the photographer by the cars, the taxi
const KPK = [-0.38, 0.9], TPK = [0.2, 0.9], TPK2 = [-0.08, 0.9], KPK2 = [-0.85, 0.95], PHO = [-4.7, -1.55], TAXI = [-2.6, 4.0];
// nurse station: nurses behind the counter, Kevin in front
const LZ = [0.35, -1.75], JNS = [-0.55, -1.75], KN = [0.15, -0.55];
// churchyard: the talk (face each other along x), the stall, Andrea
const KZ = [0.2, 0.25], JZ = [0.92, 0.25], KZR = 72, JZR = -72, AST = [-2.85, 1.0], AZ = [-0.42, 0.45];
// office: the aisle at x 0.9, Kevin's desk chair (0, -0.55)
const KOF = [0, -0.55];

// ===== shots =====
const DAY = 'day', NT = 'home', DK = 'night', PTY = 'party', HSP = 'hosp';
// HOOK: 2 AM, the dark apartment, Joy's phone in Kevin's hand (no text in the first seconds)
SH2('h1a', 0, A(1) + 70, 'apt', DK, [0.9, 1.75, -0.4], [-1.7, 1.05, -2.4], 50, [0.2, 1.5, -1.0], [-1.8, 1.05, -2.35], 44, { night: true, lampK: 0.55 });
TKS('h1b', A(1) + 72, 'apt', DK, 'kevN', 90 + 28, 0.62, 0.54, { fov: 32, night: true, lampK: 0.55, up: 0.02 });
TKS('h2', A(2) - 6, 'apt', DK, 'kevN', 90 + 40, 0.5, 0.44, { part: 'hand', side: 1, fov: 36, dy: 0.06, up: 0.1, night: true, lampK: 0.55 });
TKS('h3', A(3) - 4, 'apt', DK, 'kevN', 90 + 22, 0.6, 0.5, { fov: 32, night: true, lampK: 0.55 });
// THREE YEARS: the burnt sinangag (morning)
SH2('a4a', A(4) - 10, at(4, 0.5), 'apt', DAY, [-2.45, 1.6, -0.55], [-2.45, 1.15, -2.7], 50, [-2.35, 1.58, -0.8], [-2.3, 1.15, -2.8], 46);
SH2('a4b', at(4, 0.5), Bn(4), 'apt', DAY, [0.6, 1.6, -0.4], [-1.95, 1.15, -3.0], 50, [0.45, 1.58, -0.55], [-1.95, 1.15, -3.0], 48);
TKC('a5', A(5) - 4, 'apt', DAY, 'jyH', face(JK, KST), 1, 0.72, 0.64, { deg: 30 });
TKC('a6', A(6) - 4, 'apt', DAY, 'kev', face(KST, JK), -1, 0.72, 0.64, { deg: 30 });
// the night-shift mornings: the door, the coffee, the hug, asleep on his shoulder
SH2('a7a', A(7) - 6, at(7, 0.5), 'apt', DAY, [1.3, 1.6, -0.25], [0.25, 1.2, -1.5], 56, [1.2, 1.56, -0.35], [0.25, 1.2, -1.5], 52);
SH2('a7b', at(7, 0.5), Bn(7), 'apt', DAY, [1.25, 1.25, -1.25], [1.25, 0.95, -3.6], 50, [1.25, 1.2, -1.55], [1.25, 0.95, -3.6], 46);
TKC('a8', A(8) - 4, 'apt', DAY, 'jyN', 0, -1, 0.66, 0.58, { deg: 30, dy: -0.14 });
TKC('a9', A(9) - 4, 'apt', DAY, 'kev', 0, 1, 0.66, 0.58, { deg: 30 });
// THE OFFICE CHRISTMAS PARTY
SH2('x10', A(10) - 10, Bn(10), 'recep', PTY, [0.4, 2.5, 4.6], [0, 1.6, -3.6], 52, [0.35, 1.9, 2.2], [0.1, 1.3, -3.0], 48, { night: true });
SH2('x11a', A(11) - 4, at(11, 0.55), 'recep', PTY, [-0.2, 1.4, -0.3], [0.47, 1.05, -2.25], 40, [-0.15, 1.38, -0.45], [0.47, 1.05, -2.25], 38, { night: true });
SH2('x11b', at(11, 0.55), Bn(11), 'recep', PTY, [0.3, 1.45, -0.5], [0.8, 1.15, -2.6], 46, [0.35, 1.43, -0.65], [0.8, 1.15, -2.6], 44, { night: true });
TKC('x12', A(12) - 4, 'recep', PTY, 'trn', face(TRP, KSEAT), 1, 0.7, 0.62, { deg: 30, night: true });
SH2('x13a', A(13) - 6, at(13, 0.42), 'recep', PTY, [0.05, 1.5, -1.85], [0, 1.15, -3.15], 54, [0.02, 1.45, -2.0], [0, 1.15, -3.12], 50, { night: true });
SH2('k13b', at(13, 0.42), Bn(13), 'park', DK, [-0.2, 1.55, 3.4], [-0.2, 1.3, 0.9], 38, [-0.2, 1.52, 3.1], [-0.2, 1.32, 0.9], 34, { night: true });
SH2('k14', A(14) - 4, Bn(14), 'park', DK, [-1.0, 1.5, 2.6], [-0.15, 1.35, 0.9], 44, [-0.95, 1.48, 2.45], [-0.15, 1.35, 0.9], 42, { night: true });
TKC('k15', A(15) - 4, 'park', DK, 'kevX', 90, -1, 0.7, 0.62, { deg: 32, night: true });
SH2('k16', A(16) - 6, Bn(16), 'park', DK, [4.0, 1.7, 3.6], [-1.4, 1.1, 2.4], 50, [3.7, 1.68, 3.6], [-1.4, 1.1, 2.5], 48, { night: true });
// JOY FINDS OUT: the group chat, the nurse station, the fight at home
SH2('n17', at(17, 0.55), Bn(17), 'nst', HSP, [0.1, 1.55, 0.9], [-0.45, 1.35, -1.75], 40, [0.0, 1.5, 0.5], [-0.5, 1.38, -1.75], 34);
SH2('a18w', A(18) - 6, A(18) + 30, 'apt', NT, [0.33, 1.6, -0.15], [0.33, 1.15, -2.2], 58, [0.33, 1.55, -0.35], [0.33, 1.15, -2.2], 56, { night: true });
TKC('a18', A(18) + 31, 'apt', NT, 'jyH', JAR, 1, 0.7, 0.62, { deg: 30, night: true });
TKC('a19', A(19) - 4, 'apt', NT, 'kevO', KAR, -1, 0.72, 0.64, { deg: 30, night: true });
TKC('a20', A(20) - 4, 'apt', NT, 'jyH', JAR, 1, 0.68, 0.6, { deg: 30, night: true });
SH2('a21a', A(21) - 6, at(21, 0.5), 'apt', NT, [0.6, 1.45, -0.6], [0.3, 0.95, -2.2], 52, [0.55, 1.4, -0.8], [0.3, 0.95, -2.2], 48, { night: true });
TKS('a21b', at(21, 0.5), 'apt', NT, 'kevO', KAR - 30, 0.62, 0.55, { fov: 34, night: true, dy: -0.1 });
TKC('a22', A(22) - 4, 'apt', NT, 'jyH', JAR, 1, 0.66, 0.58, { deg: 32, night: true, dy: -0.2 });
SH2('a23', A(23) - 6, Bn(23), 'apt', NT, [0.95, 1.5, -0.7], [0.33, 1.2, -2.2], 46, [0.8, 1.45, -1.0], [0.33, 1.2, -2.2], 40, { night: true });
// THE LITTLE THINGS
SH2('o24', A(24) - 10, Bn(24), 'office', DAY, [0.9, 1.6, 2.4], [0.9, 1.15, -0.6], 46, [0.95, 1.55, 2.2], [0.9, 1.15, 0.6], 44);
SH2('a25a', A(25) - 10, at(25, 0.5), 'apt', NT, [-1.25, 1.55, -0.6], [-1.25, 0.95, -2.3], 50, [-1.2, 1.5, -0.85], [-1.25, 0.95, -2.3], 46, { night: true });
TKS('a25b', at(25, 0.5), 'apt', NT, 'jyH', -90 + 25, 0.62, 0.55, { fov: 33, night: true });
TKC('a26', A(26) - 4, 'apt', NT, 'jyN', face(JDR, [-0.6, -1.7]), -1, 0.7, 0.62, { deg: 30, night: true });
SH2('a27a', A(27) - 6, at(27, 0.55), 'apt', NT, [1.0, 1.15, -2.25], [1.5, 0.95, -3.6], 42, [1.1, 1.1, -2.4], [1.5, 0.92, -3.6], 36, { night: true });
TKS('a27b', at(27, 0.55), 'apt', NT, 'jyH', 0, 0.5, 0.42, { part: 'hand', side: 1, fov: 36, dy: 0.15, up: 0.12, night: true });
TKC('a28', A(28) - 4, 'apt', NT, 'kev', face([-0.55, -1.95], SOJ), -1, 0.7, 0.62, { deg: 30, night: true });
TKC('a29', A(29) - 4, 'apt', NT, 'jyH', face(SOJ, [-0.55, -1.95]) * 0.5, -1, 0.68, 0.6, { deg: 30, night: true, dy: -0.16 });
SH2('a30', A(30) - 6, Bn(30), 'apt', NT, [0.6, 1.7, -0.45], [-1.5, 1.0, -2.3], 48, [0.3, 1.6, -0.8], [-1.6, 1.0, -2.3], 42, { night: true, lampK: 0.8 });
// THE NIGHT AT THE HOSPITAL
SH2('a31a', A(31) - 10, at(31, 0.45), 'apt', NT, [-2.45, 1.6, -0.55], [-2.45, 1.15, -2.7], 50, [-2.35, 1.58, -0.8], [-2.3, 1.15, -2.8], 46, { night: true });
SH2('n31b', at(31, 0.45), Bn(31), 'nst', HSP, [0.9, 1.6, -1.6], [-1.0, 1.2, 0.0], 50, [0.85, 1.58, -1.55], [-0.3, 1.2, -0.3], 48, { night: true });
TKC('n32', A(32) - 4, 'nst', HSP, 'lzN', face(LZ, KN), 1, 0.7, 0.62, { deg: 28, night: true });
TKC('n33', A(33) - 4, 'nst', HSP, 'kevN', face(KN, LZ), -1, 0.62, 0.54, { deg: 26, night: true });
TKC('n34', A(34) - 4, 'nst', HSP, 'lzN', face(LZ, KN), -1, 0.68, 0.6, { deg: 28, night: true });
TKC('n35', A(35) - 4, 'nst', HSP, 'kevN', face(KN, LZ), 1, 0.86, 0.78, { deg: 28, dy: 0.02, night: true });
// THE TRUTH: 2 AM
SH2('a36a', A(36) - 10, at(36, 0.5), 'apt', DK, [0.9, 1.6, -0.6], [-1.7, 1.0, -2.3], 50, [0.5, 1.5, -0.9], [-1.75, 1.0, -2.3], 44, { night: true, lampK: 0.55 });
SH2('a36b', at(36, 0.5), Bn(36), 'apt', DK, [1.4, 1.5, -1.9], [-0.1, 1.2, -0.2], 48, [1.3, 1.48, -1.8], [-0.1, 1.2, -0.3], 46, { night: true, lampK: 0.55 });
TKS('a37', A(37) - 6, 'apt', DK, 'kevN', 90 + 35, 0.5, 0.44, { part: 'hand', side: 1, fov: 36, dy: 0.06, up: 0.1, night: true, lampK: 0.55 });
TKC('a38', A(38) - 4, 'apt', DK, 'jyO', face(JDR, CHL), -1, 0.68, 0.6, { deg: 30, night: true, lampK: 0.6 });
TKC('a39', A(39) - 4, 'apt', DK, 'kevN', KAR, -1, 0.66, 0.58, { deg: 30, night: true, lampK: 0.6 });
TKC('a40', A(40) - 4, 'apt', DK, 'jyO', JAR, 1, 0.66, 0.58, { deg: 30, night: true, lampK: 0.6 });
TKC('a41', A(41) - 4, 'apt', DK, 'kevN', KAR, -1, 0.6, 0.55, { deg: 30, night: true, lampK: 0.6 });
TKC('a42', A(42) - 4, 'apt', DK, 'jyO', JAR, 1, 0.6, 0.55, { deg: 30, night: true, lampK: 0.6 });
SH2('a43a', A(43) - 4, at(43, 0.5), 'apt', DK, [0.33, 1.6, -0.15], [0.33, 1.15, -2.2], 58, [0.33, 1.52, -0.6], [0.33, 1.15, -2.2], 52, { night: true, lampK: 0.6 });
TKS('a43b', at(43, 0.5), 'apt', DK, 'kevN', KAR + 30, 0.6, 0.5, { fov: 32, night: true, lampK: 0.6 });
TKC('a44a', A(44) - 4, 'apt', DK, 'jyO', JAR, 1, 0.7, 0.62, { deg: 30, night: true, lampK: 0.6 });
SH2('a44b', at(44, 0.55), Bn(44), 'apt', DK, [0.33, 1.5, -0.2], [0.33, 1.2, -2.2], 60, [0.33, 1.48, -0.3], [0.33, 1.2, -2.2], 58, { night: true, lampK: 0.6 });
TKC('a45', A(45) - 4, 'apt', DK, 'kevN', KAR, -1, 0.7, 0.62, { deg: 30, night: true, lampK: 0.6 });
TKC('a46', A(46) - 4, 'apt', DK, 'jyO', JAR, 1, 0.68, 0.6, { deg: 30, night: true, lampK: 0.6 });
TKC('a47', A(47) - 4, 'apt', DK, 'kevN', KAR, -1, 0.62, 0.55, { deg: 30, night: true, lampK: 0.6 });
// LEAVING (morning)
SH2('a48a', A(48) - 10, at(48, 0.5), 'apt', DAY, [-0.9, 1.6, -3.7], [-1.25, 1.5, -1.9], 50, [-0.95, 1.56, -3.6], [-1.25, 1.5, -1.9], 46, { lampK: 0.5 });
TKS('a48b', at(48, 0.5), 'apt', DAY, 'kevN', 180 - 20, 0.5, 0.42, { part: 'hand', side: 1, fov: 38, dy: 0.06, up: 0.2, lampK: 0.5 });
SH2('a49', A(49) - 6, Bn(49), 'apt', DAY, [-1.4, 1.55, -1.9], [0.15, 1.2, -0.6], 46, [-1.3, 1.52, -1.8], [0.15, 1.2, -0.6], 42, { lampK: 0.5 });
TKC('a50', A(50) - 4, 'apt', DAY, 'kevN', face([0.05, -0.3], [0.45, -1.15]), 1, 0.66, 0.58, { deg: 30, lampK: 0.5 });
SH2('a51', A(51) - 10, Bn(51), 'apt', NT, [0.3, 1.5, -0.9], [-1.45, 1.0, -2.3], 46, [0.1, 1.45, -1.1], [-1.45, 0.98, -2.3], 40, { night: true, lampK: 0.6 });
SH2('o52', A(52) - 10, Bn(52), 'office', DAY, [-1.0, 1.4, 1.4], [0, 1.05, -0.5], 46, [-0.85, 1.35, 1.1], [0, 1.05, -0.5], 40);
// NEXT CHRISTMAS: Simbang Gabi
SH2('s53a', A(53) - 10, at(53, 0.55), 'gardenR', PTY, [0.6, 3.2, 7.4], [0, 2.4, -3.6], 52, [0.5, 2.0, 4.6], [0.1, 1.5, -1.6], 48, { night: true });
SH2('s53b', at(53, 0.55), Bn(53), 'gardenR', PTY, [1.55, 1.55, 2.4], [0.5, 1.25, 0.2], 44, [1.45, 1.52, 2.2], [0.55, 1.25, 0.2], 40, { night: true });
TKC('s54', A(54) - 4, 'gardenR', PTY, 'jyC', JZR, 1, 0.68, 0.6, { deg: 30, night: true });
TKC('s55', A(55) - 4, 'gardenR', PTY, 'kevC', KZR, -1, 0.68, 0.6, { deg: 30, night: true });
TKC('s56', A(56) - 4, 'gardenR', PTY, 'jyC', JZR, 1, 0.72, 0.64, { deg: 30, night: true });
SH2('s57', A(57) - 4, Bn(57), 'gardenR', PTY, [0.56, 1.6, 2.6], [0.56, 1.25, 0.25], 46, [0.56, 1.55, 2.3], [0.56, 1.25, 0.25], 42, { night: true });
TKC('s58', A(58) - 4, 'gardenR', PTY, 'kevC', KZR, -1, 0.66, 0.58, { deg: 30, night: true });
TKC('s59a', A(59) - 4, 'gardenR', PTY, 'jyC', JZR, 1, 0.66, 0.58, { deg: 30, night: true });
SH2('s59b', at(59, 0.6), A(60) - 4, 'gardenR', PTY, [1.4, 1.55, 2.0], [0.56, 1.25, 0.25], 42, [1.3, 1.52, 1.8], [0.56, 1.25, 0.25], 38, { night: true });
SH2('s60', A(60) - 3, Bn(60), 'gardenR', PTY, [-0.6, 1.5, 3.2], [-2.8, 1.25, 0.9], 42, [-0.7, 1.48, 3.0], [-2.8, 1.25, 0.9], 40, { night: true });
SH2('s61a', A(61) - 4, at(61, 0.5), 'gardenR', PTY, [0.4, 1.6, 3.4], [-0.6, 1.2, 0.6], 50, [0.3, 1.55, 3.1], [-0.3, 1.2, 0.4], 46, { night: true });
TKC('s61b', at(61, 0.5), 'gardenR', PTY, 'andr', face(AZ, KZ), -1, 0.7, 0.62, { deg: 30, night: true });
TKC('s62', A(62) - 4, 'gardenR', PTY, 'jyC', face(JZ, AZ), 1, 0.68, 0.6, { deg: 30, night: true });
TKC('s63', A(63) - 4, 'gardenR', PTY, 'kevC', KZR, -1, 0.68, 0.6, { deg: 30, night: true });
SH2('s64', A(64) - 6, Bn(64), 'gardenR', PTY, [1.6, 1.7, 3.8], [0.0, 1.2, 0.8], 46, [1.2, 1.65, 3.4], [-0.3, 1.2, 0.9], 44, { night: true });
SH2('s65', A(65) - 6, TT, 'gardenR', PTY, [0.4, 1.6, 4.2], [-0.4, 1.3, 0.6], 46, [0.6, 4.6, 8.4], [0, 2.4, -2.0], 56, { night: true });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(7) - 6, 'whip'], [A(10) - 10, 'iris'], [at(13, 0.42), 'whip'], [A(17) - 6, 'zoom'], [at(17, 0.55), 'whip'], [A(18) - 6, 'whip'],
  [A(24) - 10, 'whip'], [A(25) - 10, 'whip'], [A(31) - 10, 'iris'], [at(31, 0.45), 'whip'], [A(36) - 10, 'iris'], [A(43) - 4, 'zoom'], [A(48) - 10, 'iris'], [A(51) - 10, 'whip'], [A(52) - 10, 'whip'],
  [A(53) - 10, 'iris'], [A(60) - 3, 'whip']];
export const lookAt = (f) => { const fl = A(16) + 40; return { flash: f >= fl && f < fl + 5 ? 1 - (f - fl) / 5 : 0, fade: 0 }; };

// ===== overlays (no text in the first or last seconds; cards only in empty bands, never over a face) =====
export const OVERLAYS = [
  { a: A(2) - 2, b: Bn(2) + 6, k: 'rmsg', play: true, time: '2:07 AM', y: 1560 },
  { a: A(4) + 20, b: at(4, 0.48), k: 'name', name: 'KEVIN', sub: '28, taga-opisina', col: '#1f7a7a', y: 1660 },
  { a: at(4, 0.52), b: Bn(4) + 4, k: 'name', name: 'JOY', sub: '27, nurse • 3 taon na kami', col: '#c8b4e8', y: 1660 },
  { a: A(10) - 4, b: at(10, 0.6), k: 'chip', text: 'CHRISTMAS PARTY NG OPISINA', col: '#ffd88a', y: 300 },
  { a: at(11, 0.62), b: Bn(11) + 4, k: 'name', name: 'TRINA', sub: 'bagong katrabaho', col: '#127a5a', y: 1660 },
  { a: A(17) - 6, b: at(17, 0.55) - 1, k: 'gchat' },
  { a: at(21, 0.12), b: at(21, 0.5) - 2, k: 'proof', y: 310 },
  { a: A(25) + 10, b: at(25, 0.48), k: 'chip', text: 'ILANG BUWAN ANG LUMIPAS', col: '#ffd88a', y: 300 },
  { a: at(32, 0.05), b: at(32, 0.55), k: 'name', name: 'LIZA', sub: 'katrabaho ni Joy', col: '#2a3a7a', y: 1660 },
  { a: at(35, 0.05), b: Bn(35) + 4, k: 'rmsg', reveal: true, time: '9:41 PM', y: 300 },
  { a: A(36) - 4, b: at(36, 0.45), k: 'chip', text: 'ALAS-DOS NG MADALING-ARAW', col: '#ffd88a', y: 300 },
  { a: A(37) - 2, b: Bn(37) + 6, k: 'rmsg', play: true, time: '2:07 AM', y: 1560 },
  { a: A(48) - 4, b: at(48, 0.45), k: 'chip', text: 'KINABUKASAN', col: '#ffd88a', y: 300 },
  { a: A(53) - 4, b: at(53, 0.5), k: 'chip', text: 'ISANG TAON ANG LUMIPAS', col: '#ffd88a', y: 300 },
  { a: at(60, 0.1), b: Bn(60) + 8, k: 'name', name: 'ANDREA', sub: '', col: '#d8283a', y: 1660 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night || S.light === NT || S.light === DK;
  const is = (...k) => k.includes(id); const pw = {};
  if (set === 'apt') {
    pw.dark = S.light === DK; pw.tree = true;
    pw.pan = is('a4a', 'a4b', 'a5', 'a6'); pw.smoke = pw.pan; pw.pot = is('a31a');
    pw.plates = is('a25a', 'a25b'); pw.phoneT = is('h1a') ? false : is('a25a', 'a36a', 'a36b') || (is('a25b')); pw.phoneLit = is('a36b') && f > at(36, 0.8);
    pw.mugs = is('a7b', 'a8', 'a9'); pw.keys = is('a48b', 'a49', 'a50', 'a51') || (is('a48a') && f > at(48, 0.35)); pw.ring = pw.keys; pw.bag = false;
    pw.door = is('a7a') ? ss(win(f, A(7) + 10, A(7) + 40)) * (1 - ss(win(f, at(7, 0.42), at(7, 0.5)))) : is('a36b') ? ss(win(f, at(36, 0.55), at(36, 0.7))) : is('a37', 'a38') ? 1 : is('a26') ? 1
      : is('a49', 'a50') ? 1 : 0;
  }
  const ks = { xmas: set === 'recep', sgabi: set === 'gardenR' };
  return { rain: 0, rainX: X.street, rainZ: 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: false, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false }, ks: { ...ks, flutes: false },
    pw: { ...pw, taxi: set === 'park' && S.id === 'k16' ? TAXI : null },
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue lines only (Kevin's narration has no mouth; 2 and 37 are Ramon's voice message)
const SPK = { 5: 'joy', 6: 'kev', 8: 'joy', 9: 'kev', 12: 'trina', 14: 'trina', 15: 'kev', 18: 'joy', 19: 'kev', 20: 'joy', 22: 'joy', 26: 'joy', 29: 'joy', 32: 'liza', 33: 'kev', 34: 'liza',
  38: 'joy', 39: 'kev', 40: 'joy', 41: 'kev', 42: 'joy', 44: 'joy', 45: 'kev', 46: 'joy', 47: 'kev', 49: 'joy', 50: 'kev', 54: 'joy', 55: 'kev', 56: 'joy', 57: 'joy', 58: 'kev', 59: 'joy', 60: 'andrea', 62: 'joy', 63: 'kev' };
const BASE = { kev: 'kev', kevO: 'kev', kevX: 'kev', kevN: 'kev', kevC: 'kev', jyH: 'joy', jyN: 'joy', jyO: 'joy', jyC: 'joy', trn: 'trina', lzN: 'liza', andr: 'andrea' };
const talking = (c, f) => { const b = BASE[c] || c; for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PH = [0, 0.02, 0.05];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), keep: o.keep }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const free = (p, pos, o = {}) => add({ p, at: pos, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id);
  const P2 = (T) => (p, y = 0) => T([p[0], y, p[1]]);
  const A3 = P2(AP), K3 = P2(PK), N3 = P2(NS), R3 = P2(RC), Z3 = P2(GR), O3 = P2(OF);
  const blend = (a, b) => ss(win(f, a, b));
  const clapA = (o, s) => { const k = Math.sin(f * 0.7 + s) > 0; o.armL = k ? 'clap' : [0.95, -0.12, 1.3, 1.1]; o.armR = o.armL; return o; };

  // ---------------- APARTMENT ----------------
  if (set === 'apt') {
    // hook + 2 AM: Kevin waits in the dark on the dining chair; Joy comes in; the fight standing in the middle of the room
    if (is('h1a', 'h1b', 'h2', 'h3', 'a36a', 'a36b', 'a37')) {
      const k = sit('kevN', A3(CHL), 90, 0.47, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' });
      const hold = is('h1a', 'h1b', 'h2', 'h3') || (is('a37'));
      if (hold) { k.armR = 'holdHi'; k.armL = 'counter'; prop('phoneJ', 'kevN', 'hand', 1, PH, { s: 1.1 }); k.head = [10, 16, 0]; }
      if (is('h1b')) k.ex = 'cry'; if (is('h3')) { k.ex = 'cry'; k.head = [14, 10, 0]; }
      if (is('a36b')) look(k, CHL, [0, -0.4], 40);
      if (is('a36b', 'a37')) { const t0 = at(36, 0.6), t1 = Bn(36) - 10;
        const j = walk('jyO', t0, t1, [A3([0, 1.4]), A3([0, 0.2]), A3(JDR)], { seed: 3, ex: 'neutral', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: face(JDR, CHL) }); if (is('a37')) { j.ex = 'shock'; j.armR = 'chest'; } }
      return done(); }
    if (is('a38')) { sit('kevN', A3(CHL), 90, 0.47, { seed: 2, ex: 'sad', armR: 'holdHi', head: [20, 6, 0] }); prop('phoneJ', 'kevN', 'hand', 1, PH, { s: 1.1 });
      const j = stand('jyO', A3(JDR), face(JDR, CHL), { seed: 3, ex: 'shock', armR: 'chest', armL: 'relax' }); return done(); }
    if (is('a39', 'a40', 'a41', 'a42', 'a43a', 'a43b', 'a44a', 'a44b', 'a45', 'a46', 'a47')) {
      const k = stand('kevN', A3(KA), KAR, { seed: 2, ex: 'sad', armR: 'holdHi', armL: 'relax' }); prop('phoneJ', 'kevN', 'hand', 1, PH, { s: 1.1 });
      const j = stand('jyO', A3(JA), JAR, { seed: 3, ex: 'cry', armL: 'relax', armR: 'chest' });
      if (is('a39')) { k.ex = 'stern'; k.armR = 'offer'; } if (is('a41')) { k.ex = 'angry'; k.armR = 'relax'; k.armL = 'hips'; }
      if (is('a40', 'a42')) { j.ex = 'cry'; j.head = [0, 14, 0]; j.armL = 'chest'; } if (is('a43a', 'a43b')) { k.ex = 'cry'; k.armR = 'relax'; k.armL = 'face'; j.ex = 'cry'; }
      if (is('a44a', 'a44b')) { j.ex = 'cry'; j.armR = 'open'; j.armL = 'chest'; k.ex = 'sad'; k.armR = 'relax'; }
      if (is('a45')) { k.ex = 'cry'; k.armR = 'chest'; k.armL = 'open'; } if (is('a46')) { j.ex = 'cry'; j.armR = 'reach'; j.armL = 'reach'; } if (is('a47')) { k.ex = 'sad'; k.armR = 'relax'; k.armL = 'relax'; k.head = [0, 10, 0]; }
      if (!is('a39', 'a41', 'a45', 'a47')) look(k, KA, JA, 30);
      return done(); }
    // morning: the burnt sinangag
    if (is('a4a', 'a4b', 'a5', 'a6')) {
      const turn = is('a6') || (is('a5') && f > at(5, 0.5));
      const k = stand('kev', A3(KST), turn ? face(KST, JK) : is('a4b') ? 95 : lerp(lerp(-90, 10, blend(A(4) + 5, A(4) + 35)), 95, blend(A(4) + 95, A(4) + 125)), { seed: 2, ex: turn ? 'grin' : 'smile', armR: turn ? 'open' : 'hold', armL: 'relax' });
      if (is('a6')) { k.ex = 'laugh'; k.armR = 'chest'; }
      const jw = walk('jyH', A(4) + 60, A(4) + 140, [A3([0.3, -3.2]), A3([-0.6, -3.35]), A3(JK)], { seed: 3, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: is('a4a', 'a4b') ? -15 : face(JK, KST) });
      if (!jw.moving) { jw.armL = 'hips'; jw.armR = is('a5') ? 'point' : 'hips'; jw.ex = is('a5') ? 'laugh' : 'smile'; look(jw, JK, KST, 30); }
      if (is('a6')) { jw.ex = 'laugh'; jw.armR = 'mouth'; }
      return done(); }
    // night-shift mornings: the door, the coffee, the hug; then the sofa
    if (is('a7a')) {
      const t0 = A(7) + 12, t1 = A(7) + 70, hug = f > at(7, 0.3);
      const K7 = [0.35, -1.7], J7 = [0.2, -1.28];
      const k = stand('kev', A3(K7), hug ? face(K7, J7) : face(K7, [1.3, -0.25]), { seed: 2, ex: 'warm', armR: hug ? 'wrap' : 'offer', armL: hug ? 'wrap' : 'relax' });
      if (!hug) prop('cupK', 'kev', 'hand', 1, [0, 0.0, 0.04], { s: 1.0 });
      const j = walk('jyN', t0, t1, [A3([0, 1.3]), A3([0, 0.3]), A3([0.1, -0.6]), A3(J7)], { seed: 3, ex: 'drowsy', armLw: 'swing', armRw: 'swing', ry: face(J7, K7) });
      if (!j.moving) { j.ex = hug ? 'sleep' : 'warm'; j.armL = hug ? 'wrap' : 'relax'; j.armR = hug ? 'wrap' : 'reach'; if (hug) { j.hugs = 'kev'; k.hugs = 'jyN'; } }
      return done(); }
    if (is('a7b', 'a8', 'a9')) {
      const k = sit('kev', A3(SOK), 0, 0.46, { seed: 2, ex: 'warm', armL: 'relax', armR: [0.5, 0.35, 0.9] });
      const j = sit('jyN', A3([SOJ[0] - 0.08, SOJ[1]]), -6, 0.46, { seed: 3, ex: 'sleep', armL: 'counter', armR: 'counter', head: [-8, 4, 22] }); k.hugs = 'jyN'; j.hugs = 'kev';
      if (is('a8')) { j.ex = 'drowsy'; j.head = [-18, 0, 14]; j.armR = [0.6, -0.2, 1.4]; } if (is('a9')) { k.ex = 'warm'; k.head = [18, 4, 0]; k.armL = 'chest'; j.ex = 'warm'; j.head = [-16, -2, 12]; }
      return done(); }
    // the fight (that evening): Joy with the photo on her phone, Kevin still in his office shirt
    if (is('a18w', 'a18', 'a19', 'a20', 'a21a', 'a21b', 'a22', 'a23')) {
      const kneel = is('a21a', 'a21b', 'a22') ? (is('a21a') ? blend(A(21) + 4, A(21) + 40) : 1) : 0, hug = is('a23') && f > A(23) + 20;
      const kp = hug ? [0.2, -2.2] : KA, jp = hug ? [0.48, -2.2] : JA;
      const k = add({ c: 'kevO', x: A3(kp)[0], y: 0, z: A3(kp)[2], ry: hug ? 90 : KAR, mode: kneel > 0 ? 'kneel' : 'stand', kneel, seed: 2, ex: 'sad', armL: 'relax', armR: 'relax', head: breath(f, 2) });
      const j = stand('jyH', A3(jp), hug ? -90 : JAR, { seed: 3, ex: 'angry', armR: 'holdHi', armL: 'relax' });
      if (!hug && !is('a22')) prop('phone2', 'jyH', 'hand', 1, PH, { s: 1.1 });
      if (is('a18w', 'a18')) { j.ex = 'cry'; j.armR = 'holdHi'; j.armL = 'point'; } if (is('a19')) { k.ex = 'sad'; k.armR = 'open'; k.armL = 'chest'; j.ex = 'cry'; }
      if (is('a20')) { j.ex = 'angry'; j.armL = 'hips'; } if (is('a21a', 'a21b')) { k.ex = 'cry'; k.armR = 'offer'; k.armL = 'relax'; k.head = [0, -16, 0]; prop('phoneK', 'kevO', 'hand', 1, PH, { s: 1.1 }); j.ex = 'cry'; j.armR = 'relax'; j.head = [0, 22, 0]; }
      if (is('a22')) { j.ex = 'cry'; j.armR = 'chest'; j.armL = 'relax'; j.head = [0, 18, 0]; k.ex = 'moved'; k.head = [0, -18, 0]; }
      if (hug) { k.ex = 'cry'; j.ex = 'cry'; k.armL = k.armR = 'wrap'; j.armL = j.armR = 'wrap'; k.hugs = 'jyH'; j.hugs = 'kevO'; }
      else if (is('a23')) { k.ex = 'moved'; j.ex = 'cry'; }
      if (is('a18w', 'a18', 'a20')) look(j, JA, KA, 30);
      return done(); }
    // the little things: dinner with the face-down phone, the overtime, the bracelet, the silence
    if (is('a25a', 'a25b')) {
      const k = sit('kev', A3(CHL), 90, 0.47, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' });
      const j = sit('jyH', A3(CHR), -90, 0.47, { seed: 3, ex: 'neutral', armL: 'counter', armR: 'counter' });
      if (f > at(25, 0.55)) { j.ex = 'shy'; j.armR = 'holdHi'; j.ry = -120; prop('phone2', 'jyH', 'hand', 1, PH, { s: 1.1 }); look(k, CHL, CHR, 30); k.ex = 'sad'; }
      return done(); }
    if (is('a26')) {
      const k = stand('kev', A3([-0.6, -1.7]), face([-0.6, -1.7], JDR), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
      const j = stand('jyN', A3(JDR), face(JDR, [-0.6, -1.7]), { seed: 3, ex: 'neutral', armR: 'relax', armL: 'hold' }); prop('bag', 'jyN', 'hand', -1, [0, -0.06, 0.02], { s: 0.7 });
      return done(); }
    if (is('a27a', 'a27b', 'a28', 'a29')) {
      const j = sit('jyH', A3(SOJ), is('a29') ? face(SOJ, [-0.55, -1.95]) * 0.5 : 0, 0.46, { seed: 3, ex: 'shy', armR: 'holdHi', armL: 'counter' }); prop('phone2', 'jyH', 'hand', 1, PH, { s: 1.1 });
      if (is('a27b')) { j.head = [0, 22, 0]; j.ex = 'warm'; } if (is('a29')) { j.ex = 'angry'; j.armR = 'counter'; j.armL = 'open'; }
      const k = stand('kev', A3([-0.55, -1.95]), face([-0.55, -1.95], SOJ), { seed: 2, ex: 'sad', armL: 'cross', armR: 'cross' }); if (is('a29')) { k.armL = 'relax'; k.armR = 'relax'; }
      if (is('a27a', 'a27b')) k.keep = false;
      return done(); }
    if (is('a30')) {
      const k = sit('kev', A3(CHL), 90, 0.47, { seed: 2, ex: 'sad', armL: 'counter', armR: 'face' });
      const jw = walk('jyH', A(30) + 10, at(30, 0.7), [A3(SOJ), A3([1.2, -2.2]), A3([3.0, -1.2])], { seed: 3, armLw: 'swing', armRw: 'holdHi', armR: 'holdHi' }); prop('phone2', 'jyH', 'hand', 1, PH, { s: 1.1 });
      if (!jw.moving && f > at(30, 0.7)) L.splice(L.indexOf(jw), 1);
      return done(); }
    if (is('a31a')) { const k = stand('kev', A3(KST), lerp(-90, -35, blend(A(31) + 5, A(31) + 35)), { seed: 2, ex: 'warm', armR: 'hold', armL: 'relax' }); if (f > at(31, 0.3)) { k.ry = -35; k.armR = 'holdHi'; k.ex = 'smile'; prop('sopasC', 'kev', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 }); } return done(); }
    // leaving: keys + ring on the table, Joy at the door, then Joy alone
    if (is('a48a', 'a48b')) {
      const k = stand('kevN', A3([-1.25, -1.62]), 180, { seed: 2, ex: 'sad', armR: is('a48a') && f < at(48, 0.35) ? 'reach' : 'relax', armL: 'hold' }); prop('duffel', 'kevN', 'sh', -1, [0.05, -0.32, -0.02], { s: 0.9 });
      return done(); }
    if (is('a49', 'a50')) {
      const k = stand('kevN', A3([0.05, -0.3]), face([0.05, -0.3], [0.45, -1.15]), { seed: 2, ex: 'cry', armL: 'hold', armR: 'relax' }); prop('duffel', 'kevN', 'sh', -1, [0.05, -0.32, -0.02], { s: 0.9 });
      const j = walk('jyH', A(49) - 6, A(49) + 30, [A3([1.4, -2.6]), A3([0.45, -1.15])], { seed: 3, ex: 'cry', armLw: 'reach', armRw: 'reach', run: true, stride: 1.2, ry: face([0.45, -1.15], [0.05, -0.3]) });
      if (!j.moving) { j.ex = 'cry'; j.armR = 'reach'; j.armL = 'chest'; }
      if (is('a50') && f > at(50, 0.75)) { const kw = walk('kevN', at(50, 0.75), Bn(50) + 30, [A3([0.05, -0.3]), A3([0, 1.2])], { seed: 2, ex: 'cry', armLw: 'hold', armRw: 'swing' }); L.splice(L.indexOf(k), 1); }
      return done(); }
    if (is('a51')) { const j = sit('jyH', A3(CHR), -90, 0.47, { seed: 3, ex: 'cry', armL: 'face', armR: 'holdHi' }); prop('phone2', 'jyH', 'hand', 1, PH, { s: 1.1 }); return done(); }
    return done(); }

  // ---------------- PARTY ----------------
  if (set === 'recep') {
    const T0 = [0, -1.4], seat = (k, c, o = {}) => { const a = (k * 60 + 30) * Math.PI / 180, x = T0[0] + 0.98 * Math.sin(a), z = T0[1] + 0.98 * Math.cos(a); return sit(c, R3([x, z]), face([x, z], T0), 0.46, o); };
    const seatAt = (cx, cz, k, c, o = {}) => { const a = (k * 60 + 30) * Math.PI / 180, x = cx + 0.98 * Math.sin(a), z = cz + 0.98 * Math.cos(a); return sit(c, R3([x, z]), face([x, z], [cx, cz]), 0.46, o); };
    const dance = is('x13a');
    const g1 = seat(3, 'og1', { seed: 11, ex: 'laugh' }); const g2 = seat(4, 'og2', { seed: 12, ex: 'smile' }); const g3 = seat(1, 'og3', { seed: 13, ex: 'laugh' });
    const g4 = seatAt(3.2, -1.6, 2, 'og4', { seed: 14, ex: 'laugh' }); const g5 = seatAt(3.2, -1.6, 3, 'og5', { seed: 15, ex: 'smile' });
    const g6 = seatAt(-3.2, -1.6, 2, 'og6', { seed: 16, ex: 'laugh' });
    if (dance) { clapA(g1, 1); clapA(g3, 2); clapA(g4, 3); g2.armR = 'wave'; }
    else { g1.armR = 'mouth'; prop('flute2', 'og1', 'hand', 1, [0, 0, 0.03], { s: 1 }); g3.armR = 'open'; }
    if (dance) {
      const bob = Math.abs(Math.sin(f * 0.22));
      const k = stand('kevX', R3(KDF, 0.02 * bob), 58, { seed: 2, ex: 'laugh', armL: [0.6, 0.5, 1.2], armR: [1.4 + 0.4 * Math.sin(f * 0.22), 0.4, 0.6] });
      const t = stand('trn', R3(TDF, 0.02 * bob), -58, { seed: 4, ex: 'laugh', armL: [1.5 + 0.4 * Math.sin(f * 0.22 + 1), 0.4, 0.5], armR: [0.7, 0.5, 1.1] }); k.head = [0, 0, 8 * Math.sin(f * 0.11)]; t.head = [0, 0, -8 * Math.sin(f * 0.11)];
      return done(); }
    const k = seat(2, 'kevX', { seed: 2, ex: 'smile', armR: 'mouth', armL: 'counter' }); prop('flute', 'kevX', 'hand', 1, [0, 0, 0.03], { s: 1 });
    if (is('x11a')) { const up = Math.sin(f * 0.12) > 0.2; k.armR = up ? 'mouth' : 'counter'; k.ex = 'drowsy'; }
    if (is('x10')) k.ex = 'laugh';
    if (is('x11b', 'x12')) { k.armR = 'counter'; k.ex = 'drowsy'; look(k, KSEAT, TRP, 34);
      const t = walk('trn', at(11, 0.5), at(11, 0.85), [R3([2.4, -3.3]), R3([1.6, -3.2]), R3(TRP)], { seed: 4, ex: 'smile', armLw: 'swing', armRw: 'holdHi', ry: face(TRP, KSEAT), armR: 'holdHi' }); prop('flute3', 'trn', 'hand', 1, [0, 0, 0.03], { s: 1 });
      if (is('x12')) { t.ex = 'laugh'; t.armL = 'reach'; t.armR = 'holdHi'; } }
    return done(); }

  // ---------------- PARKING LOT ----------------
  if (set === 'park') {
    const kiss = is('k13b') && f > at(13, 0.7);
    if (is('k13b', 'k14')) {
      const k = stand('kevX', K3(KPK), 90, { seed: 2, ex: 'drowsy', armL: 'pocket', armR: 'relax' });
      const t = stand('trn', K3(kiss ? TPK2 : TPK), -90, { seed: 4, ex: 'smile', armL: 'relax', armR: 'relax' });
      if (kiss) { t.armL = 'neck'; t.armR = 'neck'; t.ex = 'shy'; t.head = [0, -8, -14]; t.lean = 0.12; k.ex = 'shock'; k.head = [0, -6, 10]; k.hugs = 'trn'; t.hugs = 'kevX'; }
      if (is('k14')) { t.armL = 'reach'; t.armR = 'relax'; t.ex = 'shy'; t.head = [0, -6, -10]; t.lean = 0.06; k.ex = 'shock'; k.ry = 30; k.head = [0, 14, 0]; }
      return done(); }
    if (is('k15')) { const push = blend(A(15), A(15) + 20);
      const k = stand('kevX', K3([lerp(KPK[0], KPK2[0], push), 0.9]), 90, { seed: 2, ex: 'stern', armR: 'reach', armL: 'open' });
      const t = stand('trn', K3([lerp(TPK[0], TPK[0] + 0.2, push), 0.9]), -90, { seed: 4, ex: 'shock', armL: 'chest', armR: 'relax' }); return done(); }
    if (is('k16')) {
      const kw = walk('kevX', A(16) + 10, at(16, 0.85), [K3(KPK2), K3([-1.05, 1.6], 0.15), K3([-1.3, 2.7], 0.15)], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'swing', stride: 0.9 });
      const ph = stand('og5', K3(PHO), face(PHO, KPK), { seed: 15, ex: 'grin', armR: 'phone', armL: 'relax' }); ph.armR = [1.3, 0.1, 1.2, 0.2]; prop('phoneK', 'og5', 'hand', 1, PH, { s: 1.1 });
      return done(); }
    return done(); }

  // ---------------- NURSE STATION ----------------
  if (set === 'nst') {
    if (is('n17')) { const j = stand('jyN', N3(JNS), 15, { seed: 3, ex: 'shock', armR: 'holdHi', armL: 'mouth' }); prop('phone2', 'jyN', 'hand', 1, PH, { s: 1.1 }); j.head = [0, 16, 0];
      const l = stand('lzN', N3([0.55, -1.75]), face([0.55, -1.75], JNS), { seed: 6, ex: 'shock', armL: 'relax', armR: 'relax' }); return done(); }
    const l = stand('lzN', N3(LZ), face(LZ, KN), { seed: 6, ex: 'neutral', armL: 'counter', armR: 'counter' });
    let k;
    if (is('n31b')) k = walk('kevN', at(31, 0.45), Bn(31) - 6, [N3([-3.5, 0.4]), N3([-1.2, 0.0]), N3(KN)], { seed: 2, ex: 'smile', armLw: 'swing', armRw: 'holdHi', armR: 'holdHi', ry: face(KN, LZ) });
    else k = stand('kevN', N3(KN), face(KN, LZ), { seed: 2, ex: 'smile', armR: 'holdHi', armL: 'relax' });
    prop('sopasC', 'kevN', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 });
    if (is('n32')) { l.ex = 'shock'; l.armR = 'open'; } if (is('n33')) { k.ex = 'shock'; } if (is('n34')) { l.ex = 'sad'; l.armR = 'chest'; l.armL = 'counter'; k.ex = 'shock'; }
    if (is('n35')) { k.ex = 'cry'; k.armR = 'hold'; k.head = [0, 12, 0]; l.ex = 'sad'; }
    return done(); }

  // ---------------- OFFICE ----------------
  if (set === 'office') {
    if (is('o24')) { const k = walk('kevO', A(24) - 10, Bn(24), [O3([0.9, -2.1]), O3([0.9, 1.2])], { seed: 2, ex: 'sad', armLw: 'carry', armRw: 'carry', armL: 'carry', armR: 'carry', stride: 0.85, lin: true });
      prop('box2', 'kevO', 'hand', 1, [-0.12, -0.2, 0.14], { s: 0.9 });
      const c1 = sit('og5', O3([-1.8, -1.45]), 0, 0.49, { seed: 15, ex: 'neutral', armL: 'counter', armR: 'counter' }); look(c1, [-1.8, -1.45], [0.9, -0.5], 40);
      const c2 = sit('og2', O3([1.8, -1.45]), 0, 0.49, { seed: 12, ex: 'neutral', armL: 'counter', armR: 'counter' }); look(c2, [1.8, -1.45], [0.9, 0.0], 40);
      return done(); }
    if (is('o52')) { const k = sit('kevO', O3(KOF), 0, 0.49, { seed: 2, ex: 'smile', armL: 'counter', armR: Math.sin(f * 0.04) > 0.3 ? 'mouth' : 'counter' }); prop('cupK', 'kevO', 'hand', 1, [0, 0, 0.04], { s: 1 });
      sit('og1', O3([-1.8, 0.65]), 0, 0.49, { seed: 11, ex: 'neutral', armL: 'counter', armR: 'counter' }); return done(); }
    return done(); }

  // ---------------- CHURCHYARD (Simbang Gabi) ----------------
  if (set === 'gardenR') {
    // the crowd after mass
    const cw = [['gw1', [-1.9, -2.1], 30], ['gw2', [-1.4, -2.25], -20], ['gw3', [2.1, -2.4], -40], ['gw4', [2.6, -2.1], -120], ['og1', [-2.4, 2.2], 120], ['og4', [3.2, 0.8], -90], ['gw6', [-2.5, -0.4], 90], ['og6', [2.6, 3.4], -150]];
    cw.forEach(([c, p, r], i) => { const o = stand(c, Z3(p), r, { seed: 20 + i, ex: i % 2 ? 'smile' : 'laugh', armL: 'relax', armR: i % 3 ? 'relax' : 'hold' }); });
    const vend = stand('gw5', Z3([-4.15, 0.6]), 90, { seed: 30, ex: 'smile', armL: 'counter', armR: 'counter' });
    const andrea = () => { let a;
      if (is('s60')) { a = stand('andr', Z3(AST), face(AST, KZ), { seed: 8, ex: 'laugh', armR: 'wave', armL: 'holdHi' }); }
      else if (is('s61a')) a = walk('andr', A(61) - 2, at(61, 0.45), [Z3(AST), Z3([-1.6, 0.8]), Z3(AZ)], { seed: 8, ex: 'laugh', armLw: 'holdHi', armRw: 'swing', armL: 'holdHi', ry: face(AZ, KZ) });
      else if (is('s61b', 's62', 's63', 's64', 's65')) a = stand('andr', Z3(AZ), face(AZ, KZ), { seed: 8, ex: 'smile', armL: 'holdHi', armR: 'relax' });
      else a = stand('andr', Z3(AST), 90, { seed: 8, ex: 'smile', armL: 'counter', armR: 'counter' });
      prop('bibingka', 'andr', 'hand', -1, [0, 0.01, 0.06], { s: 0.6 }); return a; };
    if (is('s53a')) { const t0 = at(53, 0.1), t1 = at(53, 0.5);
      walk('kevC', t0, t1, [Z3([0, -3.6]), Z3([0.1, -1.6]), Z3([KZ[0], KZ[1]])], { seed: 2, ex: 'warm', armLw: 'swing', armRw: 'pocket', ry: 0 });
      walk('jyC', t0 + 30, t1 + 20, [Z3([0.3, -3.6]), Z3([0.6, -1.4]), Z3([0.8, -0.3])], { seed: 3, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: 10 });
      andrea(); return done(); }
    const tap = is('s53b') ? blend(A(53) + 10, at(53, 0.85)) : 1;
    const k = stand('kevC', Z3(KZ), is('s53b') ? lerp(0, KZR, ss(win(f, at(53, 0.8), Bn(53)))) : KZR, { seed: 2, ex: 'warm', armL: 'pocket', armR: 'relax' });
    const jp = is('s53b') ? [lerp(0.8, JZ[0], tap), lerp(-0.3, JZ[1], tap)] : JZ;
    const j = stand('jyC', Z3(jp), is('s53b') ? face(jp, KZ) : JZR, { seed: 3, ex: 'smile', armL: 'relax', armR: 'relax' });
    if (is('s53b') && f > at(53, 0.6) && f < at(53, 0.85)) { j.armR = 'reach'; }
    if (is('s54')) { j.ex = 'smile'; j.armR = 'chest'; } if (is('s55')) { k.ex = 'smile'; k.armR = 'open'; }
    if (is('s56')) { j.ex = 'warm'; j.armR = 'open'; j.armL = 'chest'; } if (is('s57')) { j.ex = 'moved'; j.armR = 'chest'; j.armL = 'chest'; k.ex = 'moved'; }
    if (is('s58')) { k.ex = 'warm'; k.armR = 'chest'; } if (is('s59a')) { j.ex = 'moved'; j.armR = 'face'; }
    if (is('s59b')) { const hp = [0.38, 0.25], jp2 = [0.72, 0.25]; k.x = Z3(hp)[0]; j.x = Z3(jp2)[0]; k.ry = 90; j.ry = -90; k.armL = k.armR = 'wrap'; j.armL = j.armR = 'wrap'; k.hugs = 'jyC'; j.hugs = 'kevC'; k.ex = 'warm'; j.ex = 'moved'; }
    if (is('s60')) { k.ry = face(KZ, AST); k.ex = 'laugh'; j.ry = face(JZ, AST); j.ex = 'smile'; }
    if (is('s61a', 's61b')) { look(k, KZ, AZ, 40); k.ex = 'warm'; j.ex = 'smile'; look(j, JZ, AZ, 40); }
    if (is('s62')) { j.ry = face(JZ, AZ); j.ex = 'smile'; j.armR = 'open'; } if (is('s63')) { k.ex = 'smile'; k.armR = 'open'; }
    if (is('s64', 's65')) { L.splice(L.indexOf(j), 1); const jw = walk('jyC', A(64) + 20, Bn(65), [Z3(JZ), Z3([1.4, 2.2]), Z3([1.0, 6.0]), Z3([0.6, 9.0])], { seed: 3, ex: 'smile', armLw: 'swing', armRw: 'swing', stride: 0.8 });
      k.ry = face(KZ, AZ) - 20; k.armL = 'hug'; k.ex = 'laugh'; if (f < A(64) + 60) look(k, KZ, [1.4, 2.2], 40); }
    andrea();
    return done(); }
  return done();
};
