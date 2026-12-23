// "Walang Mararating": shots, cameras, actors and overlays keyed to timing.js (30 fps). NOEL narrates.
// Sets: open (Kainan ni Noel, branch 3), bahay (Tita Baby's house), airport, gate (school + the turon stall), kanto (inuman, barangay), site, plaza, karin, apt (home corridor).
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
// open: Noel at the door, the queue along z -1.25 facing -x (Tita at Q[2], Carlo at Q[3]); the talk spot behind the rope; Bogs' spot from the kitchen
const NO = [0.0, -2.05], Q = [[1.8, -1.25], [2.5, -1.25], [3.2, -1.25], [3.9, -1.25], [4.6, -1.25], [5.3, -1.25]], NT2 = [2.9, -2.35], BG = [1.35, -2.6], NR = [-1.25, -2.35];
const NE = [-0.45, -1.5], ME = [0.45, -1.5];
// bahay: the fight spots, the kid in the corner, Papa kneeling at the door, the kid at the doorway; day: Tita + Carlo, the kid with the plates; Tita/teen Noel by the aparador
const MF = [1.2, -3.0], PF = [2.3, -2.4], KC = [-1.9, -1.0], PD = [0.0, -0.75], KD = [0.0, -1.45], KO = [0.0, -0.3];
const TI = [1.25, -1.45], KP = [0.25, -1.3], CK = [1.9, -2.15], TT3 = [1.6, -3.0], NT3 = [1.4, -1.55];
// airport: Mama kneeling to the kid, Tita behind
const MA = [0.5, -1.6], KA = [-0.15, -1.6], TA = [-0.9, -1.0];
// kanto: the inuman table (1.3, -2.2): Noel faces +z, Bogs faces -x, the friend faces +x; the barangay bench; the day walk on the road
const IN = [1.3, -2.78], IB = [1.95, -2.2], IK = [0.65, -2.2], BN = [-8.3, -2.6], BK2 = [-9.0, -2.6], TN = [-6.9, -2.25], ND = [-1.6, 0.6];
// site: the bench (0.8, 0.9): Anton at 0.45, Noel at 1.2
const SA = [0.45, 0.9], SN = [1.2, 0.9];
// plaza: Anton in the middle, the group in a half circle open to +z
const PA = [0.0, -2.3], PN = [-1.0, -1.6], P1 = [1.0, -1.6], P2 = [-1.7, -2.45], P3x = [1.7, -2.45];
// gate: the stall (Noel behind at z 0.85), Anton / Tita in front at the side, the students in front
const GN = [-6.0, 0.85], GA = [-5.2, 2.3], GT = [-5.1, 2.35], S1 = [-6.45, 2.35], S2 = [-5.65, 2.45], S3 = [-6.9, 2.9];
// karin: Noel behind the counter, the staff; the flood; the bench (left table, front bench z 0.2 faces +z); Anton between the tables
const RN = [-0.3, -1.95], RS = [1.0, -1.95], RB = [-1.2, 0.2], RA = [0.0, 1.0], RF = [0.0, 0.3];
// apt corridor: Mama by the door, Noel arriving from +x
const AM = [0.0, 0.8], AN = [1.25, 1.05];

// ===== shots =====
const DY = 'day', NI = 'night', HM = 'home', DK = 'dusk', ST = 'storm', GL = 'gloom', DW = 'dawn';
const N = { night: true };
// HOOK: the grand opening of branch 3; Tita in the queue
SH2('h1a', 0, at(1, 0.5), 'open', DY, [0.8, 2.0, 9.4], [0.6, 2.35, -3.0], 52, [0.6, 1.9, 8.4], [0.5, 2.3, -3.0], 52);
TKC('h1b', at(1, 0.5), 'open', DY, 'noB', 0, 1, 0.6, 0.52, { deg: 26 });
SH2('h2a', A(2) - 4, at(2, 0.55), 'open', DY, [0.9, 1.5, 0.7], [3.6, 1.25, -1.25], 46, [1.0, 1.5, 0.5], [3.6, 1.25, -1.25], 40);
TKC('h2b', at(2, 0.55), 'open', DY, 'tiO', -90, 1, 0.58, 0.5, { deg: 34 });
TKC('h3', A(3) - 4, 'open', DY, 'tiO', -90, 1, 0.5, 0.44, { deg: 40 });
// ANG BATANG INIWAN: the fight, the broken plate, Papa at the door, the empty doorway
SH2('b4a', A(4) - 8, at(4, 0.45), 'bahay', HM, [0.6, 1.55, -0.3], [1.75, 1.1, -2.7], 60, [0.65, 1.52, -0.4], [1.75, 1.1, -2.7], 56, { ...N, lampK: 0.8 });
TKC('b4b', at(4, 0.45), 'bahay', HM, 'paN', -120, -1, 0.56, 0.5, { ...N, deg: 34, lampK: 0.8 });
TKC('b4c', at(4, 0.72), 'bahay', HM, 'noK', 60, 1, 0.46, 0.42, { ...N, deg: 30, lampK: 0.8 });
TKC('b5', A(5) - 4, 'bahay', HM, 'paN', 180, 1, 0.5, 0.46, { ...N, deg: 28, lampK: 0.8 });
SH2('b6', A(6) - 6, Bn(6) + 14, 'bahay', NI, [0.0, 1.05, 2.2], [0.0, 0.95, -0.3], 44, [0.0, 1.02, 1.9], [0.0, 0.95, -0.3], 40, { ...N, lampK: 0.8 });
// the airport
SH2('a7', A(7) - 8, at(7, 0.99), 'airport', DY, [0.2, 1.45, 2.4], [0.0, 1.0, -1.5], 50, [0.15, 1.4, 2.0], [0.0, 1.0, -1.5], 46);
TKC('a8a', A(8) - 4, 'airport', DY, 'coA', -90, -1, 0.5, 0.44, { deg: 30, dy: -0.08 });
TKC('a8b', at(8, 0.62), 'airport', DY, 'noK', 90, 1, 0.42, 0.38, { deg: 30 });
// Tita's house: the plates, Carlo's medal, "wala kang mararating"
TKC('t9', A(9) - 6, 'bahay', DY, 'tiB', -90, 1, 0.56, 0.5, { deg: 32 });
SH2('t10', A(10) - 4, Bn(10) + 4, 'bahay', DY, [1.6, 1.45, -0.3], [1.6, 1.0, -2.85], 56, [1.6, 1.42, -0.45], [1.6, 1.0, -2.85], 52);
TKC('t11a', A(11) - 4, 'bahay', DY, 'tiB', -100, 1, 0.52, 0.46, { deg: 30 });
TKC('t11b', at(11, 0.7), 'bahay', DY, 'noK', 80, 1, 0.42, 0.38, { deg: 26 });
// ANG PAGKALIGAW: out of school, the kanto nights, the morning after, Tita, the barangay, Mama's call
SH2('g12', A(12) - 10, Bn(12) + 4, 'gate', DY, [1.4, 1.45, 5.2], [0.0, 1.2, -0.5], 50, [1.0, 1.42, 4.6], [-2.0, 1.15, 1.2], 50);
SH2('k13', A(13) - 6, Bn(13) + 2, 'kanto', NI, [1.4, 1.55, 1.6], [1.3, 0.95, -2.4], 50, [1.35, 1.5, 1.2], [1.3, 0.95, -2.4], 46, { ...N });
TKC('k14', A(14) - 4, 'kanto', NI, 'boT', -90, 1, 0.52, 0.46, { ...N, deg: 32 });
TKC('k15', A(15) - 6, 'kanto', DW, 'noT', 0, 1, 0.56, 0.5, { deg: 24 });
TKC('t16', A(16) - 6, 'bahay', DY, 'tiB', face(TT3, NT3), -1, 0.46, 0.42, { deg: 30 });
SH2('k17a', A(17) - 6, at(17, 0.45), 'kanto', NI, [0.6, 1.5, 2.1], [0.6, 1.0, -1.8], 56, [0.7, 1.48, 1.9], [0.8, 1.0, -1.8], 52, { ...N });
SH2('k17b', at(17, 0.45), Bn(17) + 4, 'kanto', NI, [-7.6, 1.45, 1.0], [-8.2, 1.0, -2.6], 48, [-7.7, 1.42, 0.7], [-8.3, 1.0, -2.6], 44, { ...N });
TKC('k18', A(18) - 4, 'kanto', NI, 'noT', 0, 1, 0.5, 0.44, { ...N, deg: 26, dy: -0.1 });
TKC('k19', A(19) - 4, 'kanto', NI, 'noT', 0, -1, 0.46, 0.4, { ...N, deg: 22, dy: -0.1 });
// ANG MGA BAGONG KAIBIGAN: the site, Anton's notebook, the group at the plaza, Bogs calling
TKS('s20a', A(20) - 10, 'site', DY, 'noW', 120, 0.9, 0.8, { fov: 40, dy: -0.25 });
SH2('s20b', at(20, 0.55), Bn(20) + 4, 'site', DY, [0.85, 1.25, 3.3], [0.85, 0.95, 0.9], 48, [0.85, 1.22, 3.0], [0.85, 0.95, 0.9], 44);
TKC('s21', A(21) - 4, 'site', DY, 'anW', 0, -1, 0.5, 0.44, { deg: 28, dy: -0.1 });
SH2('p22', A(22) - 8, Bn(22) + 4, 'plaza', NI, [0.0, 1.6, 2.4], [0.0, 1.1, -2.0], 52, [0.0, 1.55, 1.9], [0.0, 1.1, -2.0], 48, { ...N });
TKC('p23a', A(23) - 4, 'plaza', NI, 'anC', 0, 1, 0.56, 0.5, { ...N, deg: 26 });
TKC('p23b', at(23, 0.62), 'plaza', NI, 'noC', 135, -1, 0.5, 0.46, { ...N, deg: 26 });
TKC('k24', A(24) - 4, 'kanto', DY, 'boT', -60, 1, 0.52, 0.46, { deg: 30, dy: -0.1 });
TKC('k25', A(25) - 4, 'kanto', DY, 'noC', 120, -1, 0.52, 0.46, { deg: 28 });
TKC('k26', A(26) - 4, 'kanto', DY, 'boT', -60, 1, 0.48, 0.42, { deg: 30, dy: -0.1 });
TKS('k27', A(27) - 6, 'kanto', DY, 'noC', -90, 0.62, 0.7, { fov: 36, dy: -0.15 });
// ANG UNANG PUWESTO: the turon stall at the school gate
SH2('u28', A(28) - 10, Bn(28) + 4, 'gate', DY, [-4.2, 1.5, 5.2], [-6.0, 1.05, 1.3], 48, [-4.6, 1.45, 4.4], [-6.0, 1.05, 1.3], 44);
TKC('u29', A(29) - 4, 'gate', DY, 'noS', 0, 1, 0.54, 0.48, { deg: 26 });
TKC('u30a', A(30) - 4, 'gate', DY, 'anC', face(GA, GN), -1, 0.54, 0.48, { deg: 30 });
TKC('u30b', at(30, 0.65), 'gate', DY, 'noS', 0, 1, 0.5, 0.46, { deg: 30 });
TKC('u31a', A(31) - 4, 'gate', DY, 'noS', 0, -1, 0.56, 0.5, { deg: 28 });
SH2('u31b', at(31, 0.5), Bn(31) + 4, 'gate', DY, [-5.0, 1.45, 0.95], [-5.6, 1.2, 2.7], 50, [-5.05, 1.43, 1.0], [-5.6, 1.2, 2.7], 46);
TKC('u32', A(32) - 4, 'gate', DK, 'noS', 0, 1, 0.52, 0.46, { deg: 28, dy: -0.14 });
TKC('u33', A(33) - 4, 'gate', DY, 'tiB', face(GT, GN), -1, 0.54, 0.48, { deg: 30 });
TKC('u34', A(34) - 4, 'gate', DY, 'noS', 0, 1, 0.48, 0.42, { deg: 24 });
// ANG PAGSUBOK: the karinderya, the flood, Anton, the bayanihan, Mama's video call
SH2('r35', A(35) - 10, Bn(35) + 4, 'karin', DY, [0.0, 1.6, 4.4], [0.0, 1.15, -1.0], 52, [0.0, 1.55, 3.8], [0.0, 1.15, -1.0], 48);
SH2('r36a', A(36) - 8, at(36, 0.5), 'karin', ST, [0.5, 1.5, 3.8], [0.0, 1.0, 0.0], 52, [0.4, 1.45, 3.4], [0.0, 1.0, 0.0], 48, { ...N, lampK: 0.4 });
TKC('r36b', at(36, 0.5), 'karin', ST, 'noR', 0, 1, 0.52, 0.46, { ...N, deg: 24, lampK: 0.4 });
TKC('r37', A(37) - 6, 'karin', GL, 'noR', 0, 1, 0.5, 0.44, { deg: 24, dy: -0.1 });
TKC('r38', A(38) - 4, 'karin', GL, 'anC', face(RA, RB), -1, 0.52, 0.46, { deg: 28 });
SH2('r39', A(39) - 6, Bn(39) + 4, 'karin', DY, [0.6, 1.55, 3.9], [-0.3, 1.1, -0.2], 54, [0.5, 1.52, 3.5], [-0.3, 1.1, -0.2], 50);
TKC('r40', A(40) - 4, 'karin', DY, 'noR', 0, 1, 0.56, 0.5, { deg: 26 });
// ANG GRAND OPENING (ten years later)
SH2('o41a', A(41) - 10, at(41, 0.55), 'open', DY, [-0.2, 1.5, 0.9], [-0.7, 1.2, -2.4], 48, [-0.25, 1.48, 0.6], [-0.7, 1.2, -2.4], 44);
SH2('o41b', at(41, 0.55), Bn(41) + 4, 'open', DY, [1.2, 2.0, 9.4], [1.0, 2.35, -3.0], 52, [1.0, 1.95, 8.6], [0.9, 2.3, -3.0], 52);
TKC('o42', A(42) - 4, 'open', DY, 'noB', 75, -1, 0.54, 0.48, { deg: 30 });
TKC('o43', A(43) - 4, 'open', DY, 'tiO', face(Q[2], NT2), 1, 0.54, 0.48, { deg: 45 });
TKC('o44', A(44) - 4, 'open', DY, 'noB', face(NT2, Q[2]), -1, 0.5, 0.44, { deg: 30 });
TKC('o45a', A(45) - 4, 'open', DY, 'noB', face(NT2, Q[3]), -1, 0.54, 0.48, { deg: 30 });
TKC('o45b', at(45, 0.7), 'open', DY, 'caA', face(Q[3], NT2), -1, 0.5, 0.46, { deg: 30 });
TKC('o46', A(46) - 4, 'open', DY, 'tiO', face(Q[2], NT2), 1, 0.5, 0.44, { deg: 45 });
TKC('o47', A(47) - 4, 'open', DY, 'noB', face(NT2, Q[2]), -1, 0.5, 0.44, { deg: 28 });
SH2('o48a', A(48) - 8, at(48, 0.4), 'open', DY, [-1.6, 1.5, 0.4], [0.4, 1.2, -2.8], 50, [-1.4, 1.48, 0.3], [0.7, 1.2, -2.7], 46);
TKC('o48b', at(48, 0.4), 'open', DY, 'boA', face(BG, NT2), 1, 0.5, 0.46, { deg: 20 });
// home at night: Mama at the door with her suitcase
SH2('m49', A(49) - 10, at(50, 0.15), 'apt', NI, [0.8, 1.55, 4.4], [0.7, 1.05, 0.9], 56, [0.75, 1.52, 4.1], [0.7, 1.05, 0.9], 52, { ...N });
TKC('m50a', at(50, 0.15), 'apt', NI, 'coH', face(AM, AN), -1, 0.5, 0.44, { ...N, deg: 40 });
SH2('m50b', Bn(50) - 4, Bn(50) + 8, 'apt', NI, [-1.6, 1.5, 2.0], [0.3, 1.15, 0.85], 50, [-1.4, 1.48, 1.9], [0.3, 1.15, 0.85], 44, { ...N });
// ARAL: the lit restaurant at night, Noel and Mama
SH2('e51', A(51) - 10, Bn(51) + 4, 'open', NI, [0.0, 1.6, 6.0], [0.0, 2.0, -2.6], 55, [0.0, 1.55, 5.0], [0.0, 1.8, -2.6], 52, { ...N });
TKC('e52', A(52) - 4, 'open', NI, 'noB', 0, 1, 0.56, 0.5, { ...N, deg: 20 });
SH2('e53', A(53) - 6, TT, 'open', NI, [0.0, 1.5, 2.4], [0.0, 1.35, -1.5], 44, [0.0, 1.9, 6.4], [0.0, 2.1, -2.6], 55, { ...N });

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(4) - 8, 'iris'], [A(7) - 8, 'whip'], [A(9) - 6, 'whip'], [A(12) - 10, 'iris'], [A(13) - 6, 'whip'], [A(16) - 6, 'whip'], [A(17) - 6, 'whip'],
  [A(20) - 10, 'iris'], [A(22) - 8, 'whip'], [A(24) - 4, 'whip'], [A(28) - 10, 'iris'], [A(35) - 10, 'iris'], [A(36) - 8, 'zoom'], [A(37) - 6, 'whip'], [A(39) - 6, 'whip'],
  [A(41) - 10, 'iris'], [A(49) - 10, 'iris'], [A(51) - 10, 'iris']];
export const lookAt = (f) => ({ flash: f > at(4, 0.42) && f < at(4, 0.42) + 6 ? 0.6 * (1 - (f - at(4, 0.42)) / 6) : 0, fade: f > TT - 20 ? (f - (TT - 20)) / 20 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: A(2) + 40, b: at(2, 0.5), k: 'name', name: 'NOEL', sub: 'may-ari • Kainan ni Noel', col: '#e8c050', y: 1640 },
  { a: A(4) - 2, b: at(4, 0.42), k: 'chip', text: 'NOONG SIYAM NA TAON AKO', col: '#ffd88a', y: 300 },
  { a: at(9, 0.3), b: Bn(9) + 4, k: 'name', name: 'TITA BABY', sub: 'ang tiyahing nagpalaki sa akin', col: '#5a9a8a', y: 1640 },
  { a: A(12) - 4, b: at(12, 0.45), k: 'chip', text: 'SECOND YEAR HIGH SCHOOL', col: '#ffd88a', y: 300 },
  { a: at(14, 0.2), b: Bn(14) + 4, k: 'name', name: 'BOGS', sub: 'barkada sa kanto', col: '#c8302a', y: 1640 },
  { a: A(18) + 2, b: Bn(18) + 6, k: 'lcall', name: 'Mama (Dubai) ❤️', t0: 1, bg: '#f2e6d8', skin: '#c8926a', hair: '#2a1a12', top: '#3a6aa8', y: 260 },
  { a: at(21, 0.15), b: Bn(21) + 4, k: 'name', name: 'ANTON', sub: 'kasama sa construction', col: '#e87a2a', y: 1640 },
  { a: A(28) - 6, b: at(28, 0.45), k: 'chip', text: 'PUHUNAN: ₱500', col: '#ffd88a', y: 300 },
  { a: A(35) - 6, b: at(35, 0.45), k: 'chip', text: 'PAGKALIPAS NG DALAWANG TAON', col: '#ffd88a', y: 300 },
  { a: A(40) + 2, b: Bn(40) + 6, k: 'lcall', name: 'Mama 📹 video call', t0: 3, bg: '#f2e6d8', skin: '#c8926a', hair: '#2a1a12', top: '#9a2a3a', y: 260 },
  { a: A(41) - 6, b: at(41, 0.4), k: 'chip', text: 'SAMPUNG TAON ANG LUMIPAS', col: '#ffd88a', y: 300 },
  { a: at(48, 0.45), b: Bn(48) + 4, k: 'name', name: 'BOGS', sub: '3 taon nang walang alak', col: '#e8c050', y: 1640 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false }, mv = { pillow: true, bake: true };
  const mr = { home: true, karin: true, arch: true, rope: true, aptNoX: true };
  const pk = { parol: false, xl: false, door: 0, gate: 0 };
  if (set === 'open') { mr.ribbon = pre('h') || (is('o41a') && f < at(41, 0.3)); if (pre('e')) { mr.rope = false; mr.tarp = true; } }
  if (set === 'bahay') { pk.door = is('b5', 'b6') ? 1 : is('t16') ? 0.6 : 0; pk.plates = false; }
  if (set === 'gate') { mr.stall = !is('g12'); mr.ledger = is('u32'); }
  if (set === 'kanto') { mr.inum = is('k15') ? 'empty' : (pre('k1') || pre('k2')) && !pre('k17b') && !is('k18', 'k19') ? true : false; if (pre('k2')) mr.inum = 'empty'; }
  if (set === 'karin') { mr.flood = pre('r36'); mr.mess = is('r37', 'r38'); mr.bunt = is('r39', 'r40'); }
  return { rain: set === 'karin' && pre('r36') ? 1 : 0, rainX: X.karin, rainZ: 2, kwDay: false, wind: set === 'karin' && pre('r36') ? 0.6 : 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { xmas: false, sgabi: false, flutes: false, door: 0 },
    pw, pk, lp: null, ub, mv, mr,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue only; Noel's narration has no mouth. 18 and 40 are Mama on the phone (no one on screen).
const SPK = { 3: 'tita', 5: 'papa', 8: 'mama', 9: 'tita', 11: 'tita', 14: 'bogs', 16: 'tita', 21: 'anton', 23: 'anton', 24: 'bogs', 25: 'noel', 26: 'bogs', 30: 'anton', 33: 'tita',
  37: 'noel', 38: 'anton', 43: 'tita', 45: 'noel', 46: 'tita', 47: 'noel', 48: 'bogs', 50: 'mama' };
const base = (c) => (c.startsWith('no') ? 'noel' : c.startsWith('ti') ? 'tita' : c.startsWith('co') ? 'mama' : c.startsWith('bo') ? 'bogs' : c.startsWith('an') ? 'anton' : c.startsWith('pa') ? 'papa' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PH = [0, 0.02, 0.05];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), noClip: o.noClip }); };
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


  // ---------------- KAINAN NI NOEL (branch 3) ----------------
  if (set === 'open') { const O3 = at_(X.open);
    if (pre('e')) { // night: Noel and Mama in front of the lit restaurant
      const n = stand('noB', O3(NE), 0, { seed: 2, ex: 'warm', armL: 'relax', armR: 'relax' }); const m = stand('coH', O3(ME), 0, { seed: 5, ex: 'warm', armL: 'relax', armR: 'reach' });
      look(m, ME, NE, 40); if (is('e52')) { n.ex = 'warm'; n.armR = 'open'; } if (is('e53')) { n.ex = f > at(53, 0.6) ? 'grin' : 'proud'; look(n, NE, [0, 4], 20); if (f > at(53, 0.7)) look(n, NE, ME, 40); m.ex = 'laugh'; }
      return done(); }
    // the queue (extras + Tita + Carlo)
    const qx = ['q1', 'q2', null, null, 'q3', 'q4'];
    const qs = Q.map((p, i) => qx[i] ? stand(qx[i], O3(p), -90, { seed: 10 + i, ex: i % 2 ? 'grin' : 'smile', armL: 'relax', armR: i === 4 ? 'phone' : 'relax' }) : null);
    const t = stand('tiO', O3(Q[2]), -90, { seed: 4, ex: 'neutral', armL: 'relax', armR: 'hold' }); const c = stand('caA', O3(Q[3]), -90, { seed: 6, ex: 'neutral', armL: 'relax', armR: 'pocket' });
    if (pre('h')) {
      const n = stand('noB', O3(NO), 0, { seed: 2, ex: 'proud', armL: 'relax', armR: 'relax' });
      if (is('h1a')) look(n, NO, [3, 0], 30);
      if (is('h2a', 'h2b')) { look(n, NO, Q[2], 50); t.ex = 'neutral'; qs[0].ex = 'grin'; }
      if (is('h3')) { t.ex = 'shock'; t.armR = 'chest'; t.ry = face(Q[2], NO); look(t, Q[2], NO, 30); c.ex = 'shock'; }
      return done(); }
    // ten years later: the ribbon, Tita and Carlo, Bogs
    if (pre('o41') || is('o42')) {
      const cut = at(41, 0.3); const n = is('o41a') ? stand('noB', O3(NR), 40, { seed: 2, ex: 'grin', armL: 'relax', armR: f < cut ? 'holdHi' : 'wave' }) : stand('noB', O3(NO), 0, { seed: 2, ex: 'proud', armL: 'relax', armR: 'relax' });
      if (is('o41a')) { prop('scis', 'noB', 'hand', 1, [0, -0.02, 0.04], { s: 1.2 }); qs.forEach((q) => q && (q.armL = 'clap', q.armR = 'clap', q.ex = 'laugh')); t.ex = 'smile'; c.ex = 'smile'; }
      if (is('o42')) { look(n, NO, Q[2], 60); n.ex = f > at(42, 0.5) ? 'shock' : 'proud'; }
      return done(); }
    const n = stand('noB', O3(NT2), face(NT2, Q[2]), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' }); look(n, NT2, Q[2], 30);
    t.ry = face(Q[2], NT2); c.ry = face(Q[3], NT2); look(t, Q[2], NT2, 30); look(c, Q[3], NT2, 30); t.ex = 'shy'; c.ex = 'shy'; c.armR = 'relax';
    if (is('o43')) { t.ex = 'sad'; t.armR = 'open'; t.armL = 'chest'; }
    if (is('o44')) { n.ex = f < at(44, 0.55) ? 'stern' : 'neutral'; }
    if (pre('o45')) { look(n, NT2, Q[3], 40); n.ex = 'warm'; n.armR = 'offer'; c.ex = is('o45b') ? 'moved' : 'shock'; t.ex = 'moved'; }
    if (is('o46')) { t.ex = 'cry'; t.armL = 'chest'; t.armR = 'chest'; }
    if (is('o47')) { n.ex = 'warm'; n.armR = 'reach'; t.ex = 'moved'; }
    if (pre('o48')) { const arr = at(48, 0.35);
      const b = is('o48a') && f < arr ? walk('boA', A(48) - 8, arr, [O3([0.0, -5.2]), O3([0.0, -3.0]), O3([0.6, -2.7]), O3(BG)], { seed: 8, ex: 'grin', armLw: 'swing', armRw: 'swing', ry: face(BG, NT2), stride: 0.85 })
        : stand('boA', O3(BG), face(BG, NT2), { seed: 8, ex: 'laugh', armL: 'relax', armR: 'wave' });
      n.ry = face(NT2, BG); look(n, NT2, BG, 30); n.ex = 'laugh'; t.ex = 'smile'; if (b.mode !== 'walk') look(b, BG, NT2, 30); if (f > at(48, 0.6)) { b.armR = 'chest'; b.ex = 'moved'; } }
    return done(); }

  // ---------------- TITA BABY'S HOUSE (bahay) ----------------
  if (set === 'bahay') { const B3 = at_(X.bahay);
    if (pre('b4')) { // the fight: Mama and Papa, the broken plate, the kid in the corner
      const m = stand('coA', B3(MF), face(MF, PF), { seed: 5, ex: 'cry', armL: 'chest', armR: 'open' }); const p = stand('paN', B3(PF), face(PF, MF), { seed: 3, ex: 'angry', armL: 'relax', armR: 'point' }); const k = stand('noK', B3(KC), 60, { seed: 2, ex: 'shock', armL: 'chest', armR: 'chest' });
      look(m, MF, PF, 30); look(p, PF, MF, 30); look(k, KC, [1.2, -1.6], 40);
      if (f > at(4, 0.42)) { add({ p: 'plateB', at: [X.bahay + 1.6, 0.012, -2.5], rx: 0, ry: 30, s: 1.0 }); add({ p: 'plateK2', at: [X.bahay + 1.85, 0.012, -2.35], rx: 0.3, ry: 80, s: 0.6 }); }
      if (is('b4b')) { p.armR = f % 50 < 25 ? 'point' : 'open'; }
      if (is('b4c')) { k.ex = 'cry'; k.armL = 'face'; k.armR = 'chest'; }
      return done(); }
    if (is('b5')) { const p = add({ c: 'paN', x: X.bahay + PD[0], y: 0, z: PD[1], ry: 180, mode: 'kneel', seed: 3, ex: 'sad', armL: 'relax', armR: 'reach', head: breath(f, 3) }); const k = stand('noK', B3(KD), 0, { seed: 2, ex: 'cry', armL: 'chest', armR: 'chest' });
      prop('bag', 'paN', 'hand', -1, [0, -0.1, 0], { s: 1.0 }); p.head = [0, -6, 0]; k.head = [0, 8, 0]; return done(); }
    if (is('b6')) { const k = stand('noK', B3(KO), 0, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' }); k.head = [0, -4, 0]; return done(); }
    if (pre('t9') || pre('t10') || pre('t11')) { // the kid with the plates; Tita praising Carlo's medal
      const t = stand('tiB', B3(TI), face(TI, KP), { seed: 4, ex: 'stern', armL: 'hips', armR: 'point' }); const k = stand('noK', B3(KP), face(KP, TI), { seed: 2, ex: 'sad', armL: 'hold', armR: 'hold' });
      prop('plateK', 'noK', 'hand', 1, [0.0, -0.02, 0.06], { s: 1.0 }); look(t, TI, KP, 30); look(k, KP, TI, 30);
      const c10 = () => { const c = L.find((o) => o.c === 'caK'); c.x = X.bahay + 2.05; c.z = -2.85; c.ry = -110; c.head = breath(f, 6); };
      if (pre('t10') || pre('t11')) { const c = stand('caK', B3(CK), face(CK, TI), { seed: 6, ex: 'proud', armL: 'relax', armR: 'chest' }); look(c, CK, TI, 30); }
      if (is('t10')) { t.x = X.bahay + 1.15; t.z = -2.85; c10(); t.ry = 70; look(t, [1.15, -2.85], [2.05, -2.85], 30); t.ex = 'laugh'; t.armL = 'reach'; t.armR = 'clap'; k.ex = 'sad'; k.head = [0, 10, 0]; }
      if (pre('t11')) { t.ry = face(TI, KP) - 10; t.ex = 'angry'; t.armL = 'hips'; t.armR = f % 60 < 30 ? 'point' : 'open'; if (is('t11b')) { k.ex = 'cry'; k.head = [0, 12, 0]; } }
      return done(); }
    if (is('t16')) { // teen Noel home in the morning; Tita by the aparador
      const t = stand('tiB', B3(TT3), face(TT3, NT3), { seed: 4, ex: 'angry', armL: 'cross', armR: 'cross' }); const n = stand('noT', B3(NT3), face(NT3, TT3), { seed: 2, ex: 'drowsy', armL: 'relax', armR: 'pocket' });
      look(t, TT3, NT3, 30); n.head = [0, 12, 0]; if (f > at(16, 0.5)) { t.armL = 'hips'; t.armR = 'point'; } return done(); }
    return done(); }

  // ---------------- THE AIRPORT ----------------
  if (set === 'airport') { const P3_ = at_(X.airport);
    const m = add({ c: 'coA', x: X.airport + MA[0], y: 0, z: MA[1], ry: -90, mode: is('a7') ? 'stand' : 'kneel', seed: 5, ex: 'cry', armL: 'reach', armR: 'reach', head: breath(f, 5) });
    const k = stand('noK', P3_(KA), 90, { seed: 2, ex: 'cry', armL: 'chest', armR: 'chest' }); const t = stand('tiB', P3_(TA), face(TA, MA), { seed: 4, ex: 'neutral', armL: 'cross', armR: 'cross' });
    add({ p: 'caseM', at: [X.airport + MA[0] + 0.55, 0.72, MA[1] - 0.2], ry: -90, s: 1.0 });
    if (is('a7')) { m.armL = 'relax'; m.armR = 'reach'; m.ex = 'sad'; look(m, MA, KA, 40); }
    if (pre('a8')) { m.head = [0, 4, 0]; if (f > at(8, 0.55)) { m.armL = 'chest'; m.armR = 'reach'; } }
    return done(); }

  // ---------------- THE KANTO ----------------
  if (set === 'kanto') { const K3 = at_(X.kanto);
    if (is('k13', 'k14', 'k15') || is('k17a')) { // the inuman table
      const morning = is('k15');
      const n = sit('noT', K3(IN), 0, 0.45, { seed: 2, ex: morning ? 'sad' : 'grin', armL: 'counter', armR: morning ? 'face' : 'counter' });
      if (!morning) { const b = sit('boT', K3(IB), -90, 0.45, { seed: 8, ex: 'laugh', armL: 'counter', armR: 'holdHi' }); const k = sit('bk1', K3(IK), 90, 0.45, { seed: 9, ex: 'laugh', armL: 'counter', armR: 'mouth' });
        prop('glassB', 'boT', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }); stand('bk2', K3([2.75, -1.75]), -120, { seed: 11, ex: 'grin', armL: 'relax', armR: 'hold' }); prop('btl1', 'bk2', 'hand', 1, [0, -0.04, 0.03], { s: 0.9 });
        look(b, IB, IN, 30); look(k, IK, IB, 30); look(n, IN, IB, 40);
        if (is('k14')) { look(b, IB, [0.3, -1.4], 30); b.armR = f % 40 < 20 ? 'holdHi' : 'hold'; b.ex = 'laugh'; n.ex = 'laugh'; }
        if (is('k17a')) { const tn = walk('tnd', A(17) - 6, at(17, 0.3), [K3([-4.5, 0.6]), K3([-0.4, -0.2]), K3([0.3, -1.0])], { seed: 12, ex: 'stern', armLw: 'swing', armRw: 'point', ry: face([0.3, -1.0], IN), stride: 0.9 });
          if (tn.mode !== 'walk') { tn.armR = 'point'; } if (f > at(17, 0.2)) { n.ex = 'shock'; b.ex = 'shock'; k.ex = 'shock'; b.armR = 'relax'; } } }
      else n.head = [0, 14, 0];
      return done(); }
    if (pre('k17b') || is('k18', 'k19')) { // the barangay bench, the call
      const n = sit('noT', K3(BN), 0, 0.45, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); const k = sit('bk1', K3(BK2), 0, 0.45, { seed: 9, ex: 'sad', armL: 'counter', armR: 'face' });
      const tn = stand('tnd', K3(TN), face(TN, BN), { seed: 12, ex: 'stern', armL: 'cross', armR: 'cross' }); look(tn, TN, BN, 30);
      if (is('k18', 'k19')) { n.armR = 'phone'; prop('phN', 'noT', 'hand', 1, PH, { s: 1.0 }); n.ex = is('k19') ? 'cry' : 'sad'; n.head = [0, 10, 0]; }
      return done(); }
    if (pre('k2')) { // day: Bogs calls from the table, Noel walks past and goes
      const b = sit('boT', K3(IB), -60, 0.45, { seed: 8, ex: 'grin', armL: 'counter', armR: 'wave' }); const k = sit('bk1', K3(IK), 90, 0.45, { seed: 9, ex: 'grin', armL: 'counter', armR: 'hold' }); look(k, IK, IB, 30);
      if (is('k27')) { walk('noC', A(27) - 6, Bn(27) + 8, [K3(ND), K3([-7.5, 0.7])], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'hold', stride: 0.95 }); prop('nbN', 'noC', 'hand', 1, [0, -0.03, 0.05], { s: 1.2 }); b.ex = 'sad'; b.armR = 'counter'; look(b, IB, [-3, 0.6], 40); return done(); }
      const n = stand('noC', K3(ND), face(ND, IB), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'hold' }); prop('nbN', 'noC', 'hand', 1, [0, -0.03, 0.05], { s: 1.2 });
      look(b, IB, ND, 40); look(n, ND, IB, 30);
      if (is('k24')) { n.ex = 'neutral'; }
      if (is('k25')) { n.ex = 'warm'; n.armL = 'wave'; b.ex = 'shock'; }
      if (is('k26')) { b.ex = 'angry'; b.armR = 'point'; k.ex = 'stern'; n.ex = 'sad'; }
      return done(); }
    return done(); }

  // ---------------- THE SCHOOL GATE ----------------
  if (set === 'gate') { const G3 = at_(X.gate);
    if (is('g12')) { walk('noT', A(12) - 10, Bn(12) + 4, [G3([0.0, -3.6]), G3([0.0, 1.3]), G3([-1.2, 2.4]), G3([-5.5, 2.6])], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'swing', stride: 0.9 });
      stand('st1', G3([1.3, -2.2]), 160, { seed: 13, ex: 'grin', armL: 'relax', armR: 'wave' }); stand('st2', G3([1.95, -2.5]), -150, { seed: 14, ex: 'laugh', armL: 'relax', armR: 'relax' }); return done(); }
    // the stall
    const n = stand('noS', G3(GN), 0, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' });
    if (is('u28')) { n.ex = 'grin'; n.armR = 'wave'; return done(); }
    if (is('u29')) { n.ex = 'sad'; n.armR = 'count'; add({ p: 'cash', at: [X.gate - 5.85, 0.83, 1.5], ry: 20, s: 0.8 }); stand('st3', G3([-7.6, 3.3]), 160, { seed: 15, ex: 'neutral' }); return done(); }
    if (pre('u30')) { const a = stand('anC', G3(GA), face(GA, GN), { seed: 7, ex: 'warm', armL: 'relax', armR: 'point' }); prop('nbA', 'anC', 'hand', -1, [0, -0.03, 0.05], { s: 1.2 }); look(a, GA, GN, 30); look(n, GN, GA, 40);
      if (f % 70 < 35) a.armR = 'count'; if (is('u30b')) { n.ex = 'moved'; n.armR = 'chest'; } return done(); }
    if (pre('u31')) { const s1 = stand('st1', G3(S1), face(S1, GN), { seed: 13, ex: 'grin', armL: 'relax', armR: 'reach' }); const s2 = stand('st2', G3(S2), face(S2, GN), { seed: 14, ex: 'laugh', armL: 'relax', armR: 'hold' }); const s3 = stand('st3', G3(S3), face(S3, GN), { seed: 15, ex: 'grin', armL: 'relax', armR: 'hold' });
      prop('cupP', 'st2', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 }); prop('turon2', 'st3', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 }); prop('turon', 'noS', 'hand', 1, [0, -0.02, 0.05], { s: 1.0 });
      n.ex = 'laugh'; n.armR = 'offer'; look(n, GN, S1, 40); return done(); }
    if (is('u32')) { n.ex = 'neutral'; n.armR = 'counter'; n.armL = 'counter'; n.head = [0, 16, 0]; return done(); }
    if (is('u33', 'u34')) { const t = stand('tiB', G3(GT), face(GT, GN), { seed: 4, ex: 'stern', armL: 'hips', armR: 'point' }); look(t, GT, GN, 30); look(n, GN, GT, 40);
      if (is('u33')) { t.armR = f % 60 < 30 ? 'point' : 'open'; n.ex = 'neutral'; } else { n.ex = 'warm'; t.ex = 'stern'; } return done(); }
    return done(); }

  // ---------------- THE CONSTRUCTION SITE ----------------
  if (set === 'site') { const S3_ = at_(X.site);
    if (is('s20a')) { walk('noW', A(20) - 10, at(20, 0.55) + 4, [S3_([-3.8, 1.6]), S3_([-1.0, 0.0]), S3_([1.45, -1.05])], { seed: 2, ex: 'neutral', armLw: 'swing', armRw: 'swing', stride: 0.8 });
      sit('anW', S3_(SA), 0, 0.45, { seed: 7, ex: 'neutral', armL: 'hold', armR: 'counter' }); prop('nbA', 'anW', 'hand', -1, [0, -0.03, 0.05], { s: 1.2 }); return done(); }
    const a = sit('anW', S3_(SA), 0, 0.45, { seed: 7, ex: 'warm', armL: 'hold', armR: 'counter' }); prop('nbA', 'anW', 'hand', -1, [0, -0.03, 0.05], { s: 1.2 }); const n = sit('noW', S3_(SN), 0, 0.45, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' });
    look(a, SA, SN, 40); look(n, SN, SA, 40); if (is('s21')) { a.armR = f % 60 < 30 ? 'point' : 'count'; n.ex = 'moved'; } return done(); }

  // ---------------- THE PLAZA (the group) ----------------
  if (set === 'plaza') { const L3 = at_(X.plaza);
    const a = stand('anC', L3(PA), 0, { seed: 7, ex: 'grin', armL: 'hold', armR: 'count' }); prop('nbA', 'anC', 'hand', -1, [0, -0.03, 0.05], { s: 1.2 });
    const n = stand('noC', L3(PN), face(PN, PA), { seed: 2, ex: 'neutral', armL: 'hold', armR: 'relax' }); prop('nbN', 'noC', 'hand', -1, [0, -0.03, 0.05], { s: 1.2 });
    const g1 = stand('gr1', L3(P1), face(P1, PA), { seed: 16, ex: 'smile', armL: 'relax', armR: 'phone' }); prop('phM', 'gr1', 'hand', 1, PH, { s: 1.0 });
    const g2 = stand('gr2', L3(P2), face(P2, PA), { seed: 17, ex: 'grin', armL: 'cross', armR: 'cross' }); const g3 = stand('gr3', L3(P3x), face(P3x, PA), { seed: 18, ex: 'smile', armL: 'relax', armR: 'hold' });
    [n, g1, g2, g3].forEach((o, i) => look(o, [PN, P1, P2, P3x][i], PA, 40));
    if (f % 80 < 40) a.armR = 'point'; if (is('p23b')) { n.armR = 'counter'; n.head = [0, 12, 0]; n.ex = 'warm'; } if (is('p22')) look(a, PA, PN, 40);
    return done(); }

  // ---------------- THE KARINDERYA ----------------
  if (set === 'karin') { const R3 = at_(X.karin);
    if (is('r35')) { const n = stand('noR', R3(RN), 0, { seed: 2, ex: 'grin', armL: 'counter', armR: 'counter' }); const s = stand('sf1', R3(RS), 0, { seed: 19, ex: 'smile', armL: 'counter', armR: 'counter' });
      const c1 = sit('q2', R3([-1.55, 0.2]), 0, 0.45, { seed: 20, ex: 'smile' }); const c2 = sit('q3', R3([-0.85, 0.2]), 0, 0.45, { seed: 21, ex: 'laugh' }); const c3 = sit('q1', R3([1.5, 0.2]), 0, 0.45, { seed: 22, ex: 'grin' }); look(c1, [-1.55, 0.2], [-0.85, 0.2], 40); look(c2, [-0.85, 0.2], [-1.55, 0.2], 40);
      if (f % 70 < 35) n.armR = 'offer'; return done(); }
    if (pre('r36')) { const n = stand('noR', R3(RF), 0, { seed: 2, ex: 'shock', armL: 'chest', armR: 'chest' }); if (is('r36b')) { n.ex = 'cry'; n.armL = 'face'; } return done(); }
    if (is('r37', 'r38')) { const n = sit('noR', R3(RB), 0, 0.45, { seed: 2, ex: 'cry', armL: 'face', armR: 'counter' }); const a = stand('anC', R3(RA), face(RA, RB), { seed: 7, ex: 'sad', armL: 'relax', armR: 'reach' }); look(a, RA, RB, 30);
      if (is('r38')) { a.ex = 'warm'; a.armR = f % 60 < 30 ? 'reach' : 'point'; n.ex = 'sad'; n.armL = 'counter'; look(n, RB, RA, 40); } return done(); }
    if (is('r39')) { const n = stand('noR', R3([-1.6, 1.75]), 30, { seed: 2, ex: 'grin', armL: 'relax', armR: 'hold' }); prop('broomP', 'noR', 'hand', 1, [0, 0, 0.05], { s: 1.0 });
      walk('gr1', A(39) - 6, at(39, 0.6), [R3([0.6, 3.2]), R3([0.0, 1.8]), R3([0.0, 0.0]), R3([0.5, -0.75])], { seed: 16, ex: 'grin', armLw: 'carry', armRw: 'carry', ry: 180, stride: 0.8 }); prop('potA', 'gr1', 'hand', 1, [0.1, -0.02, 0.12], { s: 0.9 });
      const g2 = stand('gr2', R3([2.25, 1.45]), -90, { seed: 17, ex: 'neutral', armL: 'relax', armR: 'hold' }); prop('hammer', 'gr2', 'hand', 1, [0, -0.02, 0.05], { s: 1.0 }); if (f % 30 < 15) g2.armR = 'holdHi';
      const a = stand('anC', R3([-0.9, -0.6]), 20, { seed: 7, ex: 'grin', armL: 'relax', armR: 'wipe' }); const s = stand('sf1', R3(RS), 0, { seed: 19, ex: 'smile', armL: 'counter', armR: 'wipe' });
      return done(); }
    if (is('r40')) { const n = stand('noR', R3(RN), 0, { seed: 2, ex: 'moved', armL: 'counter', armR: 'holdHi' }); prop('phN', 'noR', 'hand', 1, PH, { s: 1.0 }); n.head = [0, 14, 0]; if (f > at(40, 0.5)) n.ex = 'cry';
      sit('q2', R3([-1.55, 0.2]), 0, 0.45, { seed: 20, ex: 'smile' }); sit('q4', R3([1.5, 0.2]), 0, 0.45, { seed: 23, ex: 'grin' }); return done(); }
    return done(); }

  // ---------------- HOME (apt corridor) ----------------
  if (set === 'apt') { const A3 = at_(X.apt);
    const m = stand('coH', A3(AM), face(AM, AN), { seed: 5, ex: 'warm', armL: 'relax', armR: 'reach' }); add({ p: 'caseM', at: [X.apt - 0.55, 0.72, 0.85], ry: 90, s: 1.0 });
    const arr = at(49, 0.75); const hugAt = at(50, 0.72);
    const n = is('m49') && f < arr ? walk('noB', A(49) - 10, arr, [A3([4.2, 1.2]), A3(AN)], { seed: 2, ex: 'neutral', armLw: 'swing', armRw: 'swing', ry: face(AN, AM), stride: 0.9 })
      : stand('noB', A3(is('m50b') ? [0.55, 0.95] : AN), face(AN, AM), { seed: 2, ex: 'shock', armL: 'relax', armR: 'relax' });
    if (n.mode !== 'walk') look(n, AN, AM, 30); look(m, AM, AN, 30);
    if (is('m49') && f > arr) { n.ex = 'shock'; }
    if (is('m50a')) { m.ex = 'cry'; m.armL = 'chest'; m.armR = 'reach'; }
    if (is('m50b')) { n.ex = 'cry'; m.ex = 'cry'; n.armL = 'hug'; n.armR = 'hug'; m.armL = 'hug'; m.armR = 'hug'; n.hugs = 'coH'; m.hugs = 'noB'; }
    return done(); }
  return done();
};
