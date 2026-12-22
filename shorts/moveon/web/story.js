// "Ang Payong sa Bag Ko": shots, cameras, actors and overlays keyed to timing.js (30 fps). TESSA narrates.
// Sets: apt (Tessa and Ramil's home), talyer, bahay (Nanay's house), gym, resto (dates), rent (Darwin's room), bagyo (the office in the typhoon, the waiting shed, the trike).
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
// apt: dining chairs (seat 0.47) CHL faces +x, CHR faces -x; the sofa seat 0.45 faces +z; the doorway x -0.5..0.5 at z 0 (inside is z < 0)
const CHL = [-1.95, -2.3], CHR = [-0.55, -2.3], SOF = [1.35, -3.5], KST = [-2.4, -2.6], TD = [0.2, -1.15], RD = [-0.7, -1.55], CS = 0.47, SS = 0.45;
// bagyo: the shed bench (seat 0.46) faces +z; the lobby doors at x 3.5; the trike for the ride parked on the road
const RF2 = [0.95, -1.15]; const SB = [-0.3, -1.65], SBS = 0.46, LB = [3.3, -6.1], RF = [-0.05, -0.85], TR = [-4.0, 2.4];
const DRV = [TR[0] - 0.15, TR[1]], PAS = [TR[0] - 0.4, TR[1] - 0.75];   // driver on the motor seat (0.78), Tessa in the sidecar (0.53)
// bahay (Nanay's house): the papag edge (seat 0.46, faces -z), the stove, the porch, the gate at z 3.4, the street
const PB = [1.95, -1.42], PL = [1.3, -1.42], PSH = 0.46, STOVE = [-2.42, -1.5], GT = [0.0, 2.85], TB = [0.4, 5.15];
const PT = [0.45, 2.3], PN = [-0.35, 2.45];
// gym, resto, rent (Darwin's room), talyer
const GD = [0.55, 0.1], GT2 = [-0.4, 0.35], RT = [-0.35, 0.85], RDw = [0.45, 0.9], DB = [-0.55, -0.42], TY = [0.4, 0.7];

// ===== shots =====
const DY = 'day', NT = 'night', HM = 'home', ST = 'storm', FL = 'flash', DW = 'dawn', RE = 'resto', MK = 'mkt';
const N = { night: true };
// HOOK: the waiting shed in the storm, then the morning she left
SH2('h1a', 0, at(1, 0.5), 'bagyo', ST, [-0.3, 1.35, 2.4], [-0.3, 0.95, -1.6], 48, [-0.3, 1.25, 1.2], [-0.3, 1.0, -1.6], 40, { ...N, lampK: 1.0 });
TKS('h1b', at(1, 0.5), 'bagyo', ST, 'teO', 0, 0.56, 0.48, { ...N, fov: 33, dy: -0.08 });
SH2('h2a', A(2) - 6, at(2, 0.5), 'apt', DY, [-1.7, 1.55, -0.45], [0.0, 1.15, -1.45], 52, [-1.5, 1.5, -0.6], [0.0, 1.15, -1.4], 48);
TKC('h2b', at(2, 0.5), 'apt', DY, 'teM', face(TD, RD), -1, 0.58, 0.52, { deg: 28 });
TKC('h3', A(3) - 4, 'apt', DY, 'raH', face(RD, TD), 1, 0.6, 0.54, { deg: 28 });
SH2('h4a', A(4) - 4, at(4, 0.55), 'apt', DY, [3.4, 1.5, 1.5], [0.2, 1.15, 0.3], 50, [3.2, 1.45, 1.4], [1.0, 1.15, 0.6], 46);
SH2('h4b', at(4, 0.55), Bn(4) + 8, 'apt', DY, [0.2, 1.3, -1.9], [0.78, 1.1, -0.3], 40, [0.3, 1.28, -1.6], [0.78, 1.05, -0.3], 34);
// SI RAMIL: the talyer, the thermos, the zipper, the umbrella in the bag
SH2('r5a', A(5) - 8, at(5, 0.5), 'talyer', DY, [1.5, 1.45, 4.6], [0.3, 1.0, 0.4], 50, [1.3, 1.4, 3.8], [0.3, 1.0, 0.5], 46);
TKC('r5b', at(5, 0.5), 'talyer', DY, 'raT', 30, 1, 0.6, 0.54, { deg: 24 });
SH2('r6a', A(6) - 6, at(6, 0.35), 'apt', HM, [-0.5, 1.45, -0.7], [-1.25, 1.0, -2.7], 50, [-0.6, 1.42, -0.95], [-1.25, 1.0, -2.7], 46, { ...N });
SH2('r6b', at(6, 0.35), at(6, 0.7), 'apt', HM, [1.4, 1.2, -1.6], [1.5, 0.85, -3.5], 48, [1.4, 1.15, -1.9], [1.5, 0.85, -3.5], 42, { ...N });
TKS('r6c', at(6, 0.7), 'apt', HM, 'raH', 0, 0.5, 0.42, { ...N, part: 'hand', side: 1, fov: 36, dy: 0.02, up: 0.12 });
TKC('r7', A(7) - 4, 'apt', DY, 'raT', face(RD, TD), 1, 0.58, 0.52, { deg: 26 });
TKC('r8', A(8) - 4, 'apt', DY, 'teO', 90, -1, 0.62, 0.55, { deg: 30 });
SH2('r9a', A(9) - 8, at(9, 0.4), 'bahay', DY, [1.6, 1.3, -3.6], [1.6, 0.95, -1.4], 50, [1.6, 1.25, -3.3], [1.6, 0.95, -1.4], 46);
TKC('r9b', at(9, 0.4), 'bahay', DY, 'naD', 180, 1, 0.56, 0.5, { deg: 28 });
TKC('r10', A(10) - 6, 'bahay', DY, 'teM', 180, -1, 0.5, 0.44, { deg: 30, dy: -0.06 });
// SI DARWIN: the gym, the dates
SH2('d11a', A(11) - 10, at(11, 0.5), 'gym', MK, [0.1, 1.5, 3.8], [0.1, 1.1, 0.2], 52, [0.1, 1.45, 3.2], [0.1, 1.1, 0.2], 48);
TKC('d11b', at(11, 0.5), 'gym', MK, 'daG', face(GD, GT2), 1, 0.6, 0.54, { deg: 30 });
TKC('d12', A(12) - 4, 'gym', MK, 'daG', face(GD, GT2), 1, 0.56, 0.5, { deg: 32 });
TKC('d13', A(13) - 4, 'gym', MK, 'teM', face(GT2, GD), 1, 0.56, 0.5, { deg: 30 });
SH2('d14a', A(14) - 6, at(14, 0.5), 'apt', HM, [0.9, 1.5, -1.0], [-1.6, 1.0, -2.4], 50, [0.75, 1.45, -1.2], [-1.6, 1.0, -2.4], 46, { ...N, lampK: 0.7 });
SH2('d14b', at(14, 0.5), Bn(14) + 4, 'apt', HM, [0.2, 1.3, -1.8], [0.75, 1.0, -0.16], 40, [0.3, 1.28, -1.55], [0.75, 1.0, -0.16], 34, { ...N, lampK: 0.7 });
SH2('d15', A(15) - 8, Bn(15) + 6, 'resto', RE, [0.05, 1.45, 4.0], [0.05, 1.3, 0.7], 52, [0.05, 1.45, 3.7], [0.05, 1.3, 0.7], 50, { ...N });
SH2('d16a', A(16) - 4, at(16, 0.6), 'resto', RE, [0.05, 1.2, 4.2], [0.05, 0.75, 0.6], 54, [0.05, 1.2, 3.9], [0.05, 0.75, 0.6], 52, { ...N });
TKC('d16b', at(16, 0.6), 'resto', RE, 'teD', 6, -1, 0.56, 0.5, { ...N, deg: 22 });
// ANG GABI NG BAGYO
SH2('b17a', A(17) - 10, at(17, 0.5), 'bagyo', ST, [-3.5, 2.4, 6.5], [1.5, 1.2, -4.0], 52, [-2.8, 2.2, 5.6], [1.8, 1.2, -4.5], 48, { ...N });
TKC('b17b', at(17, 0.5), 'bagyo', ST, 'teO', 0, -1, 0.62, 0.55, { ...N, deg: 30 });
TKC('b18', A(18) - 6, 'bagyo', ST, 'coW', face([4.4, -5.0], LB), -1, 0.58, 0.52, { ...N, deg: 40 });
TKC('b19', A(19) - 4, 'bagyo', ST, 'teO', 40, -1, 0.54, 0.48, { ...N, deg: 26 });
TKC('b20', A(20) - 4, 'bagyo', ST, 'teO', 0, 1, 0.5, 0.44, { ...N, deg: 24 });
SH2('b21a', A(21) - 6, at(21, 0.45), 'rent', HM, [0.9, 1.45, 1.4], [-0.5, 0.85, -0.5], 50, [0.75, 1.4, 1.15], [-0.5, 0.85, -0.5], 46, { ...N, lampK: 0.6 });
TKC('b21b', at(21, 0.45), 'rent', HM, 'daN', 0, 1, 0.52, 0.46, { ...N, lampK: 0.6, deg: 26, dy: 0.12 });
TKC('b22', A(22) - 4, 'bagyo', ST, 'teO', 0, -1, 0.5, 0.44, { ...N, deg: 26 });
SH2('b23', A(23) - 6, Bn(23) + 4, 'bagyo', ST, [0.6, 1.3, 2.6], [-0.3, 0.9, -1.6], 48, [0.4, 1.22, 1.6], [-0.3, 0.9, -1.6], 42, { ...N });
TKS('b24', A(24) - 4, 'bagyo', ST, 'teO', -20, 0.5, 0.42, { ...N, part: 'hand', side: 1, fov: 38, dy: 0.08, up: 0.18 });
TKS('b25', A(25) - 4, 'bagyo', ST, 'teO', 15, 0.46, 0.4, { ...N, part: 'hand', side: 1, fov: 38, dy: 0.1, up: 0.16 });
SH2('b26', A(26) - 6, Bn(26) + 6, 'bagyo', ST, [-0.3, 1.0, 1.0], [-0.3, 1.25, -1.6], 44, [-0.3, 1.02, 0.75], [-0.3, 1.25, -1.6], 40, { ...N });
TKS('b27', A(27) - 6, 'bagyo', ST, 'teO', 10, 0.48, 0.42, { ...N, fov: 33 });
// the nights she woke him (flashback)
SH2('b28a', A(28) - 8, at(28, 0.5), 'apt', FL, [3.2, 1.55, -0.5], [0.85, 1.05, -2.9], 56, [3.1, 1.5, -0.7], [0.85, 1.05, -2.9], 52, { ...N, lampK: 0.6 });
TKC('b28b', at(28, 0.5), 'apt', FL, 'raH', 0, 1, 0.56, 0.5, { ...N, lampK: 0.6, deg: 26, dy: 0.1 });
TKC('b29', A(29) - 4, 'apt', FL, 'teH', face([0.3, -2.4], SOF), -1, 0.56, 0.5, { ...N, lampK: 0.6, deg: 26 });
TKC('b30', A(30) - 4, 'apt', FL, 'raH', 0, 1, 0.5, 0.44, { ...N, lampK: 0.6, deg: 22, dy: 0.1 });
// ANG TAWAG
TKS('c31', A(31) - 8, 'bagyo', ST, 'teO', -15, 0.5, 0.42, { ...N, part: 'hand', side: 1, fov: 38, dy: 0.12, up: 0.16 });
TKC('c32', A(32) - 4, 'apt', HM, 'raH', face(RD, [0.6, -0.4]), 1, 0.56, 0.5, { ...N, deg: 28 });
TKS('c33', A(33) - 4, 'bagyo', ST, 'teO', 0, 0.5, 0.44, { ...N, fov: 33 });
TKC('c34', A(34) - 4, 'bagyo', ST, 'teO', 0, 1, 0.52, 0.46, { ...N, deg: 24 });
SH2('c35', A(35) - 4, Bn(35) + 10, 'apt', HM, [2.9, 1.5, 1.7], [0.1, 1.15, -0.6], 50, [2.8, 1.5, 1.6], [1.2, 1.25, 0.9], 50, { ...N });
// SA ULAN: the trike, the salabat, the ride
SH2('u36a', A(36) - 8, at(36, 0.55), 'bagyo', ST, [1.4, 1.3, 0.1], [-5.0, 0.9, 1.6], 50, [1.3, 1.28, 0.0], [0.2, 0.9, 1.5], 48, { ...N });
SH2('u36b', at(36, 0.55), Bn(36) + 4, 'bagyo', ST, [3.3, 1.45, 2.4], [0.5, 1.05, 1.4], 50, [3.1, 1.45, 2.3], [0.45, 1.1, 1.5], 46, { ...N });
TKC('u37', A(37) - 4, 'bagyo', ST, 'raR', face([0.95, -1.15], [-0.3, -1.65]), 1, 0.56, 0.5, { ...N, deg: 30 });
SH2('u38', A(38) - 8, Bn(38) + 4, 'bagyo', ST, [-1.6, 1.35, 2.15], [-4.2, 1.15, 2.05], 50, [-1.9, 1.32, 2.1], [-4.2, 1.15, 2.05], 46, { ...N });
TKC('u39', A(39) - 4, 'bagyo', ST, 'teO', 90, -1, 0.5, 0.44, { ...N, deg: 18, dy: 0.05 });
TKC('u40', A(40) - 4, 'bagyo', ST, 'raR', 90, -1, 0.52, 0.46, { ...N, deg: 22 });
TKC('u41', A(41) - 4, 'bagyo', ST, 'teO', 90, -1, 0.46, 0.4, { ...N, deg: 16, dy: 0.05 });
SH2('u42', A(42) - 6, Bn(42) + 4, 'bagyo', ST, [-0.2, 2.2, 5.6], [-4.0, 1.0, 2.2], 50, [-0.6, 2.0, 5.0], [-4.0, 1.0, 2.2], 46, { ...N });
TKC('u43a', A(43) - 4, 'bagyo', ST, 'raR', 90, -1, 0.5, 0.44, { ...N, deg: 20 });
TKC('u43b', at(43, 0.62), 'bagyo', ST, 'teO', 90, -1, 0.48, 0.42, { ...N, deg: 16, dy: 0.05 });
TKC('u44', A(44) - 4, 'bagyo', ST, 'raR', 90, -1, 0.46, 0.4, { ...N, deg: 18 });
TKC('u45', A(45) - 4, 'bagyo', ST, 'teO', 90, -1, 0.5, 0.42, { ...N, deg: 16, dy: 0.05 });
SH2('u46a', A(46) - 8, at(46, 0.45), 'bahay', ST, [3.2, 1.5, 7.6], [0.2, 1.0, 3.6], 50, [2.9, 1.45, 7.1], [0.2, 1.0, 3.6], 46, { ...N, lampK: 0.9 });
TKC('u46b', at(46, 0.45), 'bahay', ST, 'raR', 90, -1, 0.56, 0.5, { ...N, lampK: 0.9, deg: 10 });
// KINABUKASAN (Nanay's house, dawn)
SH2('k47a', A(47) - 10, at(47, 0.55), 'bahay', DW, [-0.6, 1.6, -0.5], [-2.6, 1.0, -1.5], 50, [-0.9, 1.5, -0.7], [-2.6, 1.05, -1.5], 46, { ...N });
TKC('k47b', at(47, 0.55), 'bahay', DW, 'teH', 30, 1, 0.6, 0.54, { ...N, deg: 30 });
SH2('k48a', A(48) - 6, at(48, 0.5), 'bahay', DW, [1.6, 1.3, -3.6], [1.6, 0.95, -1.4], 50, [1.6, 1.25, -3.3], [1.6, 0.95, -1.4], 46, { ...N });
TKC('k48b', at(48, 0.5), 'bahay', DW, 'teH', 180, -1, 0.5, 0.44, { ...N, deg: 26, dy: -0.06 });
SH2('k49', A(49) - 4, Bn(49) + 10, 'bahay', DW, [1.6, 1.32, -3.9], [1.6, 0.98, -1.4], 50, [1.6, 1.3, -3.65], [1.6, 0.98, -1.4], 46, { ...N });
// PAGKALIPAS NG ISANG TAON
SH2('y50a', A(50) - 10, at(50, 0.45), 'bahay', DY, [1.6, 1.35, -3.6], [1.95, 0.95, -1.4], 46, [1.7, 1.3, -3.3], [1.95, 0.95, -1.4], 42);
SH2('y50b', at(50, 0.45), Bn(50) + 4, 'bahay', DY, [1.95, 1.5, -3.5], [1.95, 0.7, -1.42], 46, [1.95, 1.48, -3.3], [1.95, 0.7, -1.42], 44);
SH2('y51a', A(51) - 6, at(51, 0.5), 'talyer', FL, [1.5, 1.45, 4.4], [0.3, 1.1, 0.5], 48, [1.3, 1.4, 3.8], [0.3, 1.1, 0.6], 44);
TKC('y51b', at(51, 0.5), 'talyer', FL, 'raS', 30, 1, 0.56, 0.5, { deg: 24 });
SH2('y52a', A(52) - 8, at(52, 0.55), 'bahay', DY, [0.1, 1.5, 6.8], [0.05, 1.1, 2.4], 46, [0.1, 1.45, 6.2], [0.05, 1.1, 2.4], 42);
TKC('y52b', at(52, 0.55), 'bahay', DY, 'teM', face(PT, PN), 1, 0.56, 0.5, { deg: 30 });
SH2('y53a', A(53) - 8, at(53, 0.5), 'bahay', DY, [-0.2, 1.5, 10.2], [-2.4, 1.2, 6.0], 50, [0.3, 1.45, 9.6], [0.4, 1.2, 6.0], 46);
TKS('y53b', at(53, 0.5), 'bahay', DY, 'teM', 0, 0.95, 0.8, { fov: 36, dy: 0.1 });

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(2) - 6, 'iris'], [A(5) - 8, 'whip'], [A(6) - 6, 'zoom'], [A(9) - 8, 'whip'], [A(11) - 10, 'iris'], [A(14) - 6, 'whip'], [A(15) - 8, 'zoom'],
  [A(17) - 10, 'iris'], [A(21) - 6, 'whip'], [A(22) - 4, 'whip'], [A(28) - 8, 'iris'], [A(31) - 8, 'iris'], [A(32) - 4, 'whip'], [A(33) - 4, 'whip'], [A(35) - 4, 'whip'], [A(36) - 8, 'zoom'],
  [A(46) - 8, 'iris'], [A(47) - 10, 'iris'], [A(50) - 10, 'iris'], [A(51) - 6, 'whip'], [A(52) - 8, 'whip']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 20 ? (f - (TT - 20)) / 20 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: at(5, 0.5) + 4, b: Bn(5) + 4, k: 'name', name: 'RAMIL', sub: 'asawa ko • mekaniko', col: '#2a5aa8', y: 1640 },
  { a: at(9, 0.42), b: Bn(9) + 4, k: 'name', name: 'NANAY', sub: '', col: '#5aa0b8', y: 1640 },
  { a: at(11, 0.52), b: Bn(11) + 4, k: 'name', name: 'DARWIN', sub: 'taga-gym', col: '#3af0a0', y: 1640 },
  { a: A(16) + 4, b: at(16, 0.58), k: 'uPost', y: 1330 },
  { a: A(17) - 4, b: at(17, 0.48), k: 'chip', text: 'AGOSTO • SIGNAL NO. 2', col: '#ffd88a', y: 300 },
  { a: A(20) + 4, b: Bn(20) + 4, k: 'lcall', name: 'Darwin 💪', ring: true, bg: '#1e1e24', skin: '#c48a5e', hair: '#2a1a12', top: '#f2f0ea', y: 260 },
  { a: A(21) + 2, b: Bn(21), k: 'lcall', name: 'Darwin 💪', t0: 3, bg: '#1e1e24', skin: '#c48a5e', hair: '#2a1a12', top: '#f2f0ea', y: 260 },
  { a: at(23, 0.55), b: Bn(23) + 6, k: 'uBatt', y: 300 },
  { a: A(26) - 2, b: Bn(26) + 6, k: 'uNote', lines: ['Tess, kung umuulan at wala ako', "sa tabi mo, gamitin mo 'to.", 'Pero tawagan mo muna ako, ha.', 'Kahit anong oras.', 'Susunduin kita.'], y: 1360 },
  { a: at(31, 0.55), b: Bn(31) + 4, k: 'lcall', name: 'Ramil', ring: true, bg: '#cfe4f2', skin: '#a8704a', hair: '#16100c', top: '#3a6a4a', y: 260 },
  { a: A(32) - 2, b: Bn(35) + 6, k: 'lcall', name: 'Ramil', t0: 1, bg: '#cfe4f2', skin: '#a8704a', hair: '#16100c', top: '#3a6a4a', y: 260 },
  { a: A(47) - 6, b: at(47, 0.4), k: 'chip', text: 'KINABUKASAN', col: '#ffd88a', y: 300 },
  { a: A(50) - 6, b: at(50, 0.4), k: 'chip', text: 'PAGKALIPAS NG ISANG TAON', col: '#ffd88a', y: 300 },
  { a: at(50, 0.47), b: Bn(50) + 4, k: 'uMsg', text: 'Tess, okay na ako dito. Sana ikaw rin. ☔', y: 1300 },
  { a: A(51) + 4, b: at(51, 0.48), k: 'chip', text: 'RIYADH, SAUDI ARABIA', col: '#ffd88a', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true }, ub = { flood: set === 'bagyo' }; let lp = null, rain = 0, rainX = X.street, rainZ = 0;
  if (set === 'apt') {
    pw.bag = is('h2a', 'h2b', 'h3') || (is('h4a') && f < A(4) + 10); pw.door = is('h4a') ? ss(win(f, A(4) + 4, A(4) + 30)) : is('r8') ? ss(win(f, A(8) + 10, A(8) + 40)) : is('c35') ? 1 : 0;
    pw.mugs = is('r7', 'r8'); pw.dark = S.light === FL;
    ub.umbD = is('h4b', 'd14a', 'd14b') || (is('h4a') && f > at(4, 0.4)); ub.therm = is('r6b', 'r6c') || pre('d14') || is('c32'); ub.wBag = false; }
  if (set === 'bagyo') { rain = 1; rainX = X.bagyo; rainZ = 1.0;
    const arr = is('u36a') ? [lerp(-14, 0.6, ss(win(f, A(36) - 8, at(36, 0.5)))), 1.6, 90, 0, 3.0] : null;
    ub.trike = arr || (is('u36b', 'u37') ? [0.6, 1.6, 90, 0, 2.2] : (S.id[0] === 'u' ? [TR[0], TR[1], 90, 0.015 * Math.sin(f * 0.5), 2.0] : null));
    ub.car = is('b17a', 'b17b', 'b18') ? [7.0, 1.9, 0] : null; }
  if (set === 'bahay') { lp = { steamOn: false };
    if (pre('u46')) { rain = 0.9; rainX = X.bahay; rainZ = 7.0; ub.trikeB = [TB[0], TB[1], 90, 0, 2.2]; ub.wet2 = true; }
    if (pre('k47') || pre('k48') || is('k49')) ub.thermB = [-3.0, 0.92, -0.72];
    if (pre('y53')) { rain = 0.3; rainX = X.bahay; rainZ = 7.0; } }
  if (set === 'talyer') ub.saudi = pre('y51');
  return { rain, rainX, rainZ, kwDay: false,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false, banP: true }, ks: { xmas: false, sgabi: false, flutes: false, door: 0 },
    pw, pk: { parol: false, xl: false }, lp, ub,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue only; her narration has no mouth. Line 18 is the office mate (Nanay's voice track); 26 is the note (no mouth).
const SPK = { 3: 'ramil', 7: 'ramil', 9: 'nanay', 12: 'darwin', 15: 'darwin', 18: 'cowork', 19: 'tessa', 20: 'tessa', 21: 'darwin', 30: 'ramil', 32: 'ramil', 34: 'tessa', 35: 'ramil',
  37: 'ramil', 39: 'tessa', 40: 'ramil', 41: 'tessa', 43: 'ramil', 44: 'ramil', 46: 'ramil', 49: 'nanay', 51: 'ramil' };
const base = (c) => (c.startsWith('te') ? 'tessa' : c.startsWith('ra') ? 'ramil' : c.startsWith('da') ? 'darwin' : c.startsWith('na') ? 'nanay' : c.startsWith('co') ? 'cowork' : c);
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

  // ---------------- THE HOME (apt) ----------------
  if (set === 'apt') { const A3 = at_(X.apt);
    if (pre('h2') || is('h3')) { // the morning she left: the packed bag by the door, Ramil by the table
      const t = stand('teM', A3(TD), face(TD, RD), { seed: 2, ex: 'stern', armL: 'relax', armR: 'relax' }); prop('bagT', 'teM', 'hand', 1, [0, -0.12, 0.02], { s: 0.55 });
      const r = stand('raH', A3(RD), face(RD, TD), { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' }); look(t, TD, RD, 30); look(r, RD, TD, 30);
      if (is('h2b')) { t.ex = 'sad'; t.head = [0, 8, 0]; }
      if (is('h3')) { r.ex = 'warm'; r.armR = 'offer'; prop('foldU', 'raH', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 }); t.ex = 'stern'; }
      return done(); }
    if (pre('h4')) { // she walks out; he stays; the umbrella stays behind the door
      if (is('h4a')) { const t = walk('teM', A(4) - 4, at(4, 0.62), [A3(TD), A3([0.2, -0.45]), A3([0.2, 0.9]), A3([2.6, 1.1])], { seed: 2, ex: 'stern', armLw: 'swing', armRw: 'relax', stride: 0.9 }); prop('bagT', 'teM', 'hand', 1, [0, -0.12, 0.02], { s: 0.55 }); }
      const r = stand('raH', A3(RD), face(RD, [0.05, -0.3]), { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' }); if (is('h4b')) { r.ex = 'sad'; r.head = [0, 12, 0]; }
      return done(); }
    if (pre('r6')) { // night: salabat in the thermos; the zipper on the sofa; the umbrella into the bag
      if (is('r6a')) { const r = stand('raH', A3([-1.25, -3.05]), 0, { seed: 4, ex: 'warm', armL: 'hold', armR: 'hold' }); prop('thermP', 'raH', 'hand', 1, [0, -0.06, 0.04], { s: 0.85 }); return done(); }
      const r = sit('raH', A3(SOF), 0, SS, { seed: 4, ex: 'warm', armL: 'hold', armR: 'hold' }); prop('bagT', 'raH', 'hand', -1, [0, -0.04, 0.06], { s: 0.55, ry: 90 });
      if (is('r6c')) { prop('foldU', 'raH', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); r.ex = 'grin'; } r.head = [0, 16, 0]; return done(); }
    if (is('r7', 'r8')) { // morning: she leaves for work; "text mo ako"
      const t = is('r8') ? walk('teO', A(8) - 4, at(8, 0.9), [A3(TD), A3([0.2, -0.45]), A3([0.2, 0.9]), A3([2.4, 1.1])], { seed: 2, ex: 'neutral', armLw: 'swing', armRw: 'holdHi', stride: 0.9 })
        : stand('teO', A3(TD), face(TD, [0.05, 0.4]), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'holdHi' }); prop('phT', 'teO', 'hand', 1, PH, { s: 1.0 });
      if (is('r8') && !t.moving) t.ex = 'sad'; if (is('r8')) { t.ex = 'stern'; }
      const r = stand('raT', A3(RD), face(RD, TD), { seed: 4, ex: 'warm', armL: 'relax', armR: 'wave' }); look(r, RD, TD, 30); return done(); }
    if (pre('d14')) { // the empty house: Ramil alone at the table with the thermos
      const r = sit('raT', A3(CHL), 90, CS, { seed: 4, ex: 'sad', armL: 'counter', armR: 'counter' }); r.head = [0, 14, 0]; if (is('d14b')) L.pop(); return done(); }
    if (pre('b28') || is('b29', 'b30')) { // flashback: she wakes him on the sofa (the cockroach, the fear, the hunger)
      const r = sit('raH', A3(SOF), 0, SS, { seed: 4, ex: 'sleep', armL: 'counter', armR: 'face' }); const tp = [0.35, -2.35]; const t = stand('teH', A3(tp), face(tp, SOF), { seed: 2, ex: 'shock', armL: 'relax', armR: 'point' });
      if (f > at(28, 0.45)) { r.ex = 'warm'; r.armR = 'open'; } if (is('b29')) { t.ex = 'sad'; t.armR = 'chest'; }
      if (is('b30')) { r.ex = 'warm'; r.armR = 'holdHi'; prop('phR', 'raH', 'hand', 1, PH, { s: 1.0 }); r.head = [0, 0, 0]; L.splice(L.indexOf(t), 1); }
      if (!is('b30')) look(r, SOF, tp, 30); return done(); }
    if (is('c32', 'c35')) { // the call: Ramil up from the table, then out the door with the towel and the thermos
      if (is('c32')) { const r = stand('raH', A3(RD), face(RD, [0.6, -0.4]), { seed: 4, ex: 'shock', armL: 'relax', armR: 'holdHi' }); prop('phR', 'raH', 'hand', 1, PH, { s: 1.0 }); return done(); }
      const r = walk('raH', A(35) - 4, Bn(35) + 10, [A3([1.0, -1.95]), A3([0.45, -1.0]), A3([0.25, 0.2]), A3([0.7, 0.85]), A3([1.4, 1.05])], { seed: 4, ex: 'stern', armLw: 'hold', armRw: 'hold', run: true, stride: 1.3, lean: 0.12 });
      prop('thermP', 'raH', 'hand', 1, [0, -0.06, 0.04], { s: 0.85 }); prop('towel', 'raH', 'hand', -1, [0, -0.02, 0.04], { s: 1.4 }); return done(); }
    return done(); }

  // ---------------- TALYER (and the Saudi workshop) ----------------
  if (set === 'talyer') { const T3 = at_(X.talyer); const sa = pre('y51');
    const r = stand(sa ? 'raS' : 'raT', T3(TY), 30, { seed: 4, ex: 'warm', armL: 'relax', armR: 'hold' });
    if (!sa) prop('hammer', 'raT', 'hand', 1, [0, -0.02, 0.04], { s: 1.0 }); else { r.armR = 'holdHi'; r.ex = 'grin'; prop('phR', 'raS', 'hand', 1, PH, { s: 1.0 }); }
    r.head = breath(f, 4); return done(); }

  // ---------------- NANAY'S HOUSE (bahay) ----------------
  if (set === 'bahay') { const B3 = at_(X.bahay);
    if (pre('r9') || is('r10')) { const t = sit('teM', B3(PB), 180, PSH, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' }); const n = sit('naD', B3(PL), 180, PSH, { seed: 5, ex: 'warm', armL: 'counter', armR: 'reach' });
      look(t, PB, PL, 40); look(n, PL, PB, 40); if (is('r10')) { t.ex = 'stern'; t.head = [0, -26, 0]; n.ex = 'sad'; } return done(); }
    if (pre('u46')) { // the drop-off at the gate in the rain
      sit('raR', B3([TB[0] - 0.15, TB[1]], 0), 90, 0.78, { seed: 4, ex: 'warm', armL: 'reach', armR: 'reach', noClip: true });
      const r = L[L.length - 1]; r.y = 0; look(r, [TB[0] - 0.15, TB[1]], GT, 60);
      const t = stand('teO', B3(GT), 0, { seed: 2, ex: 'cry', armL: 'relax', armR: 'chest' }); look(t, GT, [TB[0], TB[1]], 30); prop('towel', 'teO', 'hand', -1, [0, -0.02, 0.04], { s: 1.4 }); return done(); }
    if (pre('k47')) { const t = stand('teH', B3(STOVE), 30, { seed: 2, ex: 'sad', armL: 'hold', armR: 'hold' }); prop('thermP', 'teH', 'hand', 1, [0, -0.06, 0.04], { s: 0.85 });
      if (f > at(47, 0.6)) { t.ry = 30; L.pop(); prop('foldU', 'teH', 'hand', 1, [0, 0, 0.05], { s: 1.0 }); prop('bagT', 'teH', 'hand', -1, [0, -0.1, 0.02], { s: 0.55 }); } return done(); }
    if (pre('k48') || is('k49')) { const t = sit('teH', B3(PB), 180, PSH, { seed: 2, ex: 'cry', armL: 'face', armR: 'chest' }); t.head = [0, 16, 0];
      const n = is('k49') || (is('k48b') && f > at(48, 0.8)) ? sit('naD', B3(PL), 180, PSH, { seed: 5, ex: 'sad', armL: 'counter', armR: 'reach' }) : null;
      if (is('k49')) { n.ex = 'warm'; look(n, PL, PB, 40); t.ex = 'moved'; t.armL = 'counter'; } return done(); }
    if (pre('y50')) { const t = sit('teM', B3(PB), 180, PSH, { seed: 2, ex: 'warm', armL: 'counter', armR: 'holdHi' }); prop('phT', 'teM', 'hand', 1, PH, { s: 1.0 }); t.head = [0, 18, 0]; if (is('y50b')) t.ex = 'moved'; return done(); }
    if (pre('y52')) { const t = stand('teM', B3(PT), face(PT, PN), { seed: 2, ex: 'warm', armL: 'relax', armR: 'offer' }); const n = stand('naD', B3(PN), face(PN, PT), { seed: 5, ex: 'grin', armL: 'hold', armR: 'reach' });
      prop('bagN', 'naD', 'hand', -1, [0, -0.1, 0.02], { s: 0.55 }); prop('foldU', f > at(52, 0.7) ? 'naD' : 'teM', 'hand', 1, [0, 0, 0.05], { s: 1.0 }); look(t, PT, PN, 30); look(n, PN, PT, 30); return done(); }
    if (pre('y53')) { const t = walk('teM', A(53) - 8, at(53, 0.45), [B3([-3.4, 6.1]), B3([0.4, 6.1])], { seed: 2, ex: 'warm', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: 0, stride: 0.8 });
      prop('umbO', 'teM', 'hand', 1, [0, 0.12, 0], { s: 0.95 }); if (!t.moving) { t.ry = 0; t.ex = 'warm'; } return done(); }
    return done(); }

  // ---------------- GYM ----------------
  if (set === 'gym') { const G3 = at_(X.gym);
    const d = stand('daG', G3(GD), face(GD, GT2), { seed: 6, ex: 'grin', armL: 'relax', armR: 'hold' }); const t = stand('teM', G3(GT2), face(GT2, GD), { seed: 2, ex: 'shy', armL: 'relax', armR: 'chest' });
    if (is('d11a')) { d.armR = 'holdHi'; d.ry = face(GD, [0.1, 3.0]); } prop('dumb', 'daG', 'hand', 1, [0, -0.02, 0.02], { s: 1.0 });
    look(d, GD, GT2, 30); look(t, GT2, GD, 30); if (is('d12')) { d.ex = 'grin'; d.armL = 'chest'; } if (is('d13')) { t.ex = 'shy'; t.head[1] += 6; }
    return done(); }

  // ---------------- RESTO (the dates) ----------------
  if (set === 'resto') { const R3 = at_(X.resto);
    const t = stand('teD', R3(RT), 8, { seed: 2, ex: 'laugh', armL: 'relax', armR: 'relax' }); const d = stand('daN', R3(RDw), -8, { seed: 6, ex: 'grin', armL: 'relax', armR: 'holdHi' });
    if (is('d15')) { prop('phD', 'daN', 'hand', 1, PH, { s: 1.0 }); d.ex = 'laugh'; t.ex = 'grin'; t.armL = 'wave'; }
    else { d.armR = 'relax'; t.armR = 'hold'; t.armL = 'hold'; prop('bouquet', 'teD', 'hand', 1, [0, 0.0, 0.08], { s: 0.9 }); look(t, RT, RDw, 30); look(d, RDw, RT, 30); if (is('d16b')) t.ex = 'warm'; }
    return done(); }

  // ---------------- DARWIN'S ROOM ----------------
  if (set === 'rent') { const R3 = at_(X.rent); const d = sit('daN', R3(DB), 0, 0.48, { seed: 6, ex: 'drowsy', armL: 'counter', armR: 'holdHi' }); prop('phD', 'daN', 'hand', 1, PH, { s: 1.0 }); d.head = [0, 0, 0];
    if (f > at(21, 0.6)) d.ex = 'stern'; return done(); }

  // ---------------- THE OFFICE IN THE TYPHOON (bagyo) ----------------
  if (set === 'bagyo') { const Y3 = at_(X.bagyo);
    if (is('b17a', 'b17b', 'b18', 'b19', 'b20', 'b22')) {
      const t = stand('teO', Y3(LB), 0, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' }); prop('bagT', 'teO', 'hand', -1, [0, -0.12, 0.02], { s: 0.5 });
      if (is('b18', 'b19')) { const CW = [4.4, -5.0]; const c = is('b18') && f < at(18, 0.8) ? stand('coW', Y3(CW), face(CW, LB), { seed: 8, ex: 'grin', armL: 'relax', armR: 'wave' }) : walk('coW', at(18, 0.8), Bn(19) + 20, [Y3(CW), Y3([5.3, -2.5]), Y3([5.6, 0.2])], { seed: 8, ex: 'grin', armLw: 'swing', armRw: 'swing', stride: 0.85 });
        t.ry = face(LB, CW); look(t, LB, CW, 50); if (is('b19')) { t.ex = 'grin'; t.armR = 'relax'; } }
      if (is('b20', 'b22')) { t.armR = 'phone'; prop('phT', 'teO', 'hand', 1, PH, { s: 1.0 }); t.ex = is('b22') ? 'cry' : 'shock'; if (is('b22') && f > at(22, 0.3)) { t.armR = 'relax'; L.pop(); } }
      return done(); }
    // the shed bench
    const t = sit('teO', Y3(SB), 0, SBS, { seed: 2, ex: 'cry', armL: 'counter', armR: 'counter' });
    if (pre('h1')) { t.ex = is('h1b') && f < at(1, 0.8) ? 'angry' : 'cry'; t.armL = 'hold'; t.armR = 'hold'; prop('foldU', 'teO', 'hand', 1, [0, 0, 0.05], { s: 1.0 }); }
    if (is('b23')) { t.ex = 'sad'; t.armR = 'holdHi'; prop('phT', 'teO', 'hand', 1, PH, { s: 1.0 }); t.head = [0, 14, 0]; }
    if (is('b24')) { t.ex = 'neutral'; t.armL = 'hold'; t.armR = 'hold'; prop('bagT', 'teO', 'hand', -1, [0.06, -0.05, 0.1], { s: 0.55 }); t.head = [0, 22, 0]; }
    if (is('b25')) { t.ex = f > at(25, 0.5) ? 'shock' : 'neutral'; t.armR = 'hold'; t.armL = 'hold'; prop(f > at(25, 0.5) ? 'plastic' : 'foldU', 'teO', 'hand', 1, [0, 0, 0.05], { s: 1.2 }); t.head = [0, 20, 0]; }
    if (is('b26', 'b27')) { t.ex = is('b27') ? 'cry' : 'moved'; t.armR = 'hold'; t.armL = 'hold'; prop('plastic', 'teO', 'hand', 1, [0, 0, 0.05], { s: 1.2 }); t.head = [0, 14, 0]; if (is('b27')) { t.armL = 'face'; } }
    if (is('c31')) { t.ex = 'cry'; t.armR = 'hold'; t.armL = 'hold'; prop('phT', 'teO', 'hand', 1, PH, { s: 1.0 }); t.head = [0, 18, 0]; }
    if (is('c33', 'c34')) { t.ex = 'cry'; t.armR = 'phone'; prop('phT', 'teO', 'hand', 1, PH, { s: 1.0 }); }
    if (pre('u36') || is('u37')) {
      const off = pre('u36');
      if (off) { const tx = is('u36a') ? lerp(-14, 0.6, ss(win(f, A(36) - 8, at(36, 0.5)))) : 0.6; sit('raR', Y3([tx - 0.15, 1.6]), 90, 0.78, { seed: 4, ex: 'stern', armL: 'reach', armR: 'reach', noClip: true }); }
      else { const r = walk('raR', at(36, 0.62), at(36, 0.95), [Y3([1.9, 1.2]), Y3([1.5, 0.0]), Y3(RF2)], { seed: 4, ex: 'sad', armLw: 'hold', armRw: 'hold', ry: face(RF2, SB), stride: 0.8 }); prop('thermP', 'raR', 'hand', 1, [0, -0.06, 0.04], { s: 0.85 }); prop('towel', 'raR', 'hand', -1, [0, -0.02, 0.04], { s: 1.4 });
        if (!r.moving) { look(r, RF2, SB, 40); r.armR = 'offer'; } }
      t.ex = 'moved'; t.armL = 'counter'; t.armR = 'counter'; look(t, SB, [0.4, 0.5], 40);
      if (is('u37')) { t.armR = 'reach'; t.ex = 'cry'; }
      return done(); }
    if (S.id[0] === 'u') { // the ride: Tessa in the sidecar, Ramil on the motor seat
      L.pop(); const by = 0.015 * Math.sin(f * 0.5);
      const t2 = sit('teO', Y3(PAS, by), 90, 0.53, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter', noClip: true });
      const r = sit('raR', Y3(DRV, by), 90, 0.78, { seed: 4, ex: 'sad', armL: 'reach', armR: 'reach', noClip: true }); t2.head = breath(f, 2); r.head = breath(f, 4);
      if (is('u39', 'u41')) { t2.ex = is('u41') ? 'cry' : 'sad'; t2.head = [0, -24, 0]; }
      if (is('u40', 'u43a', 'u44')) { r.ex = is('u44') ? 'sad' : 'moved'; r.head = [0, 20, 0]; }
      if (is('u43b', 'u45')) { t2.ex = 'cry'; t2.armL = 'face'; t2.head = [0, -16, 0]; }
      return done(); }
    return done(); }
  return done();
};
