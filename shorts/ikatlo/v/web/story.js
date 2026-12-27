// "Ikatlong Beses": shots, cameras, actors and overlays keyed to timing.js (30 fps). LANCE narrates.
// Sets: kwarto (Lance's room), cls (the Grade 12 classroom), gate (the school gate + bench + street), hall (graduation), bahay (the street + the dining room inside), condo (Jessa's dorm in the city).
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
// kwarto: bed edge seats (seat 0.47, face +z), the desk chair (faces -x), the open floor, the door (1.9, 1.6)
const KM = [-0.95, -0.86], KI = [-0.2, -0.86], KS = 0.47, DC = [0.95, -0.9], KF = [-0.15, -0.2];
// cls: desks (sitter faces -z, seat 0.38); Lance's, Migo's, Jessa's; the front (after class)
const CS = 0.38, LD_ = [-0.7, 1.19], MD_ = [-2.1, 1.19], JD_ = [0.7, 0.14], L2 = [-0.3, -1.5], J2 = [0.45, -1.55];
// gate: the opening x -1.9..1.9 at z -1; the bench (-3.6, 0.4) seat 0.47 faces +z; the street z 3.5..7.5
const MS = [-0.25, 1.6], IS = [0.5, 1.7], JB = [-3.9, 0.45], LB = [-3.3, 0.45], BS = 0.47, MG_ = [1.4, 2.4], LG_ = [0.15, 1.8];
// hall: on the stage (y 1.07)
const SY = 1.07, HM_ = [1.1, -6.1], HI_ = [1.75, -6.0], HP = [0, -5.75];
// bahay street: Jessa at the gate, Lance beside her; the jeep on the street
const BJ = [0.2, 4.1], BL = [0.95, 4.35];
// bahay inside: the dining table T1 (-0.4, -2.7); far chairs z -3.45 face +z; Tatay's head chair (-1.95, -2.7) faces +x; the open floor on the right
const DL = [-0.35, -3.42], DN = [-1.15, -3.42], DT = [-1.92, -2.7], NS = [1.15, -2.95], L5 = [1.0, -1.25], N5 = [1.0, -1.95], T5 = [1.8, -2.35];
// condo: Jessa on the sofa (seat 0.44, faces +z)
const QJ = [-1.2, -1.2];

// ===== shots =====
const DY = 'day', NT = 'night', HO = 'home', DU = 'dusk', HL = 'hall';
const KN = { night: true, lampK: 0.75 }, KD = { kwDay: true }, KX = { night: true, lampK: 0.35 };
const fMSI = face(MS, IS), fISM = face(IS, MS), fLN = face(L5, N5), fNL = face(N5, L5), fBJL = face(BJ, BL), fBLJ = face(BL, BJ), fMGL = face(MG_, LG_), fLGM = face(LG_, MG_);
const fNSD = face(NS, DL);
// HOOK: Lance alone on the bed edge at night
TKS('k1', 0, 'kwarto', HO, 'ikLanceH', 0, 0.62, 0.48, { fov: 33, dy: -0.1, ...KX });
// ANG UNANG KITA: the classroom
SH2('c2', A(2) - 14, at(2, 0.5), 'cls', DY, [1.9, 1.55, -2.2], [0.1, 0.95, 1.0], 52, [1.7, 1.5, -1.9], [0.1, 0.95, 1.0], 48);
TKC('c2b', at(2, 0.5), 'cls', DY, 'ikJessaS', 180, -1, 0.52, 0.46, { deg: 26 });
TKC('c3', A(3) - 4, 'cls', DY, 'ikLanceS', 180, -1, 0.5, 0.44, { deg: 30 });
TKC('c4', A(4) - 4, 'cls', DY, 'ikMigoS', 180, -1, 0.52, 0.46, { deg: 30 });
TKC('c5', A(5) - 4, 'cls', DY, 'ikLanceS', 180, 1, 0.5, 0.44, { deg: 30 });
// ANG UNANG AMIN: the gate, afternoon
SH2('g6', A(6) - 14, Bn(6) + 4, 'gate', DU, [-0.9, 1.55, 5.4], [0.3, 1.25, 0.6], 44, [-0.7, 1.5, 4.8], [0.2, 1.25, 1.0], 40);
TKC('g7', A(7) - 4, 'gate', DU, 'ikLanceS', fISM, 1, 0.48, 0.42, { deg: 28 });
TKC('g8', A(8) - 4, 'gate', DU, 'ikJessaS', fMSI, -1, 0.52, 0.46, { deg: 26 });
SH2('g9', A(9) - 4, Bn(9) + 4, 'gate', DU, [-10.8, 1.5, 5.0], [-5.0, 1.15, 2.8], 40, [-10.8, 1.5, 4.8], [-7.0, 1.15, 2.8], 44, { lampK: 1.0 });
// ANG PANGALAWANG AMIN: the empty classroom after class
SH2('c10', A(10) - 14, Bn(10) + 4, 'cls', DY, [0.1, 1.45, 1.0], [0.05, 1.1, -1.5], 48, [0.1, 1.45, 0.7], [0.05, 1.15, -1.5], 44);
TKC('c11', A(11) - 4, 'cls', DY, 'ikLanceS', 90, -1, 0.5, 0.44, { deg: 30 });
TKC('c12', A(12) - 4, 'cls', DY, 'ikJessaS', -90, 1, 0.5, 0.44, { deg: 30 });
TKS('k13', A(13) - 4, 'kwarto', HO, 'ikLanceS', 0, 0.56, 0.46, { fov: 33, ...KN });
// ANG PAGKAKATAON: the classmates' talk, then the bench by the gate
SH2('c14', A(14) - 14, Bn(14) + 4, 'cls', DY, [1.4, 1.5, -2.2], [0.08, 1.05, 0.5], 50, [1.3, 1.45, -2.0], [0.08, 1.05, 0.5], 46);
SH2('g15', A(15) - 4, Bn(15) + 4, 'gate', DU, [-3.6, 1.25, 2.6], [-3.7, 0.95, 0.45], 46, [-3.6, 1.2, 2.3], [-3.75, 0.95, 0.45], 42);
SH2('g16', A(16) - 4, Bn(16) + 4, 'gate', DU, [-5.4, 1.5, 3.1], [-3.2, 0.95, 0.7], 46, [-5.2, 1.45, 2.8], [-3.4, 0.95, 0.6], 42);
TKC('g17', A(17) - 4, 'gate', DU, 'ikLanceS', -15, -1, 0.5, 0.44, { deg: 28 });
TKC('g18', A(18) - 4, 'gate', DU, 'ikJessaS', 15, 1, 0.5, 0.44, { deg: 20 });
TKC('g19', A(19) - 4, 'gate', DU, 'ikLanceS', -15, -1, 0.46, 0.4, { deg: 22 });
// ANG PAGHIHINTAY
SH2('c20', A(20) - 14, Bn(20) + 4, 'cls', DY, [1.05, 1.55, 1.45], [0.62, 1.2, -0.6], 48, [1.0, 1.5, 1.25], [0.62, 1.2, -0.6], 44);
TKC('g21', A(21) - 4, 'gate', DY, 'ikMigoS', fMGL, -1, 0.5, 0.44, { deg: 42 });
TKC('g22', A(22) - 4, 'gate', DY, 'ikLanceS', fLGM, -1, 0.5, 0.44, { deg: 42 });
SH2('g23', A(23) - 4, Bn(23) + 4, 'gate', DU, [-10.8, 1.5, 5.0], [-4.6, 1.15, 2.8], 40, [-10.8, 1.5, 4.8], [-7.4, 1.15, 2.8], 44);
TKS('k24', A(24) - 4, 'kwarto', HO, 'ikLanceH', 0, 0.56, 0.46, { fov: 33, ...KN });
TKC('g25', A(25) - 4, 'gate', DU, 'ikJessaS', fMSI, -1, 0.5, 0.44, { deg: 26 });
TKC('g26', A(26) - 4, 'gate', DU, 'ikLanceS', fISM, 1, 0.48, 0.42, { deg: 28 });
// ANG GRADUATION
SH2('h27', A(27) - 14, Bn(27) + 4, 'hall', HL, [0.8, 2.1, 2.6], [0.6, 1.4, -4.0], 44, [0.8, 1.95, 1.8], [0.8, 1.5, -5.0], 40);
SH2('h28', A(28) - 4, Bn(28) + 4, 'hall', HL, [0.8, 1.9, 1.8], [0.9, 1.7, -6.0], 40, [0.85, 1.95, 0.9], [1.0, 1.75, -6.0], 36);
SH2('h29', A(29) - 4, Bn(29) + 4, 'hall', HL, [0.85, 1.95, 0.9], [1.0, 1.75, -6.0], 36, [0.9, 1.95, 0.3], [1.2, 1.75, -6.0], 34);
SH2('g30', A(30) - 4, Bn(30) + 4, 'gate', DY, [-0.9, 1.55, 5.4], [0.3, 1.25, 0.6], 44, [-0.7, 1.5, 4.8], [0.2, 1.25, 1.0], 40);
TKC('g31', A(31) - 4, 'gate', DY, 'ikJessaG', fMSI, -1, 0.52, 0.46, { deg: 26 });
TKC('g32', A(32) - 4, 'gate', DY, 'ikLanceG', fISM, 1, 0.5, 0.44, { deg: 28 });
SH2('g33', A(33) - 4, Bn(33) + 4, 'gate', DY, [0.3, 1.55, 4.4], [0.15, 1.25, 1.65], 40, [0.35, 1.6, 5.0], [0.15, 1.3, 1.65], 44);
// ANG PAGHIHIWALAY NG DAAN
SH2('g34', A(34) - 14, Bn(34) + 4, 'gate', DY, [-10.8, 1.5, 5.0], [-4.0, 1.15, 2.8], 40, [-10.8, 1.5, 4.8], [-7.8, 1.15, 2.8], 44);
TKC('b35', A(35) - 4, 'bahay', 'dawn', 'ikJessaK', fBJL, -1, 0.5, 0.44, { deg: 30 });
TKC('b36', A(36) - 4, 'bahay', 'dawn', 'ikLanceC', fBLJ, 1, 0.5, 0.44, { deg: 34 });
SH2('b37', A(37) - 4, at(37, 0.35), 'bahay', 'dawn', [-2.2, 1.6, 10.6], [-1.6, 1.1, 5.4], 50, [-2.3, 1.6, 10.3], [-1.9, 1.1, 5.6], 48);
TKC('b37b', at(37, 0.35), 'bahay', 'dawn', 'ikLanceC', -100, 1, 0.48, 0.42, { deg: 30 });
SH2('b37c', at(37, 0.68), Bn(37) + 4, 'bahay', 'dawn', [1.4, 1.6, 10.4], [-3.5, 1.2, 6.2], 46, [1.2, 1.6, 10.2], [-6.5, 1.2, 6.2], 48);
// ANG LDR
TKS('k38', A(38) - 14, 'kwarto', HO, 'ikLanceH', 0, 0.56, 0.48, { fov: 33, ...KN });
TKS('q39', A(39) - 4, 'condo', HO, 'ikJessaK', 0, 0.52, 0.46, { fov: 33, night: true });
TKS('k40', A(40) - 4, 'kwarto', HO, 'ikLanceH', 0, 0.5, 0.42, { fov: 33, ...KN });
TKS('k41', A(41) - 4, 'kwarto', HO, 'ikLanceH', 12, 0.62, 0.56, { fov: 34, dy: -0.36, ...KN });
TKS('k42', A(42) - 4, 'kwarto', HO, 'ikLanceH', -12, 0.62, 0.56, { fov: 34, dy: -0.36, ...KN });
TKS('q43', A(43) - 4, 'condo', HO, 'ikJessaK', 15, 0.62, 0.56, { fov: 34, dy: -0.36, night: true });
SH2('k44', A(44) - 4, Bn(44) + 4, 'kwarto', NT, [-0.95, 1.3, 1.6], [-0.95, 0.95, -0.86], 50, [-0.95, 1.25, 1.2], [-0.95, 0.95, -0.86], 44, KX);
// ANG PAGOD
TKC('k45', A(45) - 14, 'kwarto', DY, 'ikLanceH', -90, 1, 0.52, 0.46, { deg: 26, ...KD });
SH2('d46', A(46) - 4, Bn(46) + 4, 'bahay', HO, [2.9, 1.55, -0.3], [0.65, 1.0, -2.98], 50, [2.8, 1.52, -0.5], [0.65, 1.0, -2.98], 46);
TKC('d47', A(47) - 4, 'bahay', HO, 'ikLanceH', 0, 1, 0.5, 0.44, { deg: 28 });
TKS('k48', A(48) - 4, 'kwarto', NT, 'ikLanceH', 0, 0.64, 0.58, { fov: 34, dy: -0.36, ...KX });
TKS('k48b', at(48, 0.62), 'kwarto', NT, 'ikLanceH', 0, 0.5, 0.42, { fov: 33, ...KX });
TKS('k49', A(49) - 4, 'kwarto', NT, 'ikLanceH', 10, 0.44, 0.38, { fov: 33, ...KX });
// ANG PAALAM: the video call
TKS('q50', A(50) - 14, 'condo', HO, 'ikJessaK', 0, 0.5, 0.44, { fov: 33, night: true });
TKS('k51', A(51) - 4, 'kwarto', HO, 'ikLanceH', 0, 0.5, 0.44, { fov: 33, ...KN });
TKS('q52', A(52) - 4, 'condo', HO, 'ikJessaK', -10, 0.48, 0.42, { fov: 33, night: true });
TKS('k53', A(53) - 4, 'kwarto', HO, 'ikLanceH', 8, 0.5, 0.4, { fov: 33, ...KN });
TKS('k54', A(54) - 4, 'kwarto', HO, 'ikLanceH', -8, 0.46, 0.4, { fov: 33, ...KN });
TKS('q55', A(55) - 4, 'condo', HO, 'ikJessaK', 10, 0.5, 0.44, { fov: 33, night: true });
SH2('k56', A(56) - 4, Bn(56) + 4, 'kwarto', NT, [-1.85, 1.45, 1.65], [-0.6, 1.0, -0.88], 54, [-1.75, 1.4, 1.4], [-0.7, 0.95, -0.88], 50, KX);
// SA HARAP NI NANAY: the dining room
SH2('d57', A(57) - 14, Bn(57) + 4, 'bahay', HO, [2.7, 1.5, -2.9], [0.3, 1.2, -1.1], 54, [2.65, 1.48, -2.8], [0.3, 1.2, -1.1], 51);
TKC('d58', A(58) - 4, 'bahay', HO, 'ikNanay', fNL, 1, 0.48, 0.42, { deg: 30 });
TKC('d59', A(59) - 4, 'bahay', HO, 'ikLanceH', fLN, -1, 0.48, 0.42, { deg: 30 });
TKC('d60', A(60) - 4, 'bahay', HO, 'ikNanay', fNL, 1, 0.46, 0.4, { deg: 26 });
TKC('d60b', at(60, 0.55), 'bahay', HO, 'ikLanceH', fLN, -1, 0.46, 0.4, { deg: 26 });
SH2('d61', A(61) - 4, Bn(61) + 4, 'bahay', HO, [2.9, 1.5, -1.5], [1.0, 1.2, -1.65], 44, [2.7, 1.48, -1.55], [1.0, 1.2, -1.65], 40);
TKC('d62', A(62) - 4, 'bahay', HO, 'ikTatay', 90, -1, 0.5, 0.44, { deg: 30 });
// ANG PAGBANGON
SH2('k63', A(63) - 14, Bn(63) + 4, 'kwarto', DY, [-0.4, 1.5, 1.5], [-0.2, 1.2, -0.3], 50, [-0.4, 1.45, 1.25], [-0.2, 1.25, -0.3], 46, KD);
TKC('c64', A(64) - 4, 'cls', DY, 'ikLanceC', 180, -1, 0.5, 0.44, { deg: 28 });
SH2('k64b', at(64, 0.5), Bn(64) + 4, 'kwarto', DY, [-0.95, 1.3, 1.5], [-0.95, 0.95, -0.86], 48, [-0.95, 1.25, 1.2], [-0.95, 0.95, -0.86], 44, KD);
TKC('k65', A(65) - 4, 'kwarto', DY, 'ikMigo', -10, -1, 0.48, 0.42, { deg: 24, ...KD });
TKC('k66', A(66) - 4, 'kwarto', DY, 'ikLanceH', 10, 1, 0.48, 0.42, { deg: 24, ...KD });
// ANG MENSAHE
TKS('k67', A(67) - 14, 'kwarto', HO, 'ikLanceH', 0, 0.64, 0.58, { fov: 34, dy: -0.36, ...KN });
TKS('k68', A(68) - 4, 'kwarto', HO, 'ikLanceH', 10, 0.5, 0.42, { fov: 33, ...KN });
TKS('k69', A(69) - 4, 'kwarto', HO, 'ikLanceH', -10, 0.46, 0.4, { fov: 33, ...KN });
SH2('k70', A(70) - 4, Bn(70) + 4, 'kwarto', HO, [-0.95, 1.3, 1.6], [-0.95, 1.0, -0.86], 50, [-0.95, 1.4, 1.9], [-0.95, 1.05, -0.86], 52, KN);
// WAKAS
TKC('d71', A(71) - 14, 'bahay', HO, 'ikNanay', 20, 1, 0.5, 0.44, { deg: 24 });
TKS('k72', A(72) - 4, 'kwarto', DY, 'ikLanceH', 10, 0.56, 0.5, { fov: 34, ...KD });
SH2('d73', A(73) - 4, TT, 'bahay', HO, [2.2, 1.55, -2.2], [-1.0, 0.95, -3.0], 52, [2.5, 1.7, -2.1], [-1.0, 1.0, -3.0], 56);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
// every camera move runs to the end of its shot (no frozen frames)
SHOTS.forEach((s) => { if (!s.track && s.cam.length === 2) s.cam[1].f = Math.max(s.cam[1].f, s.b); });

const IR = [6, 10, 14, 20, 27, 34, 38, 45, 50, 57, 63, 67, 71];
export const TRANSITIONS = IR.map((n) => [A(n) - 18, 'iris']);
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays =====
const CY = 1390;
export const OVERLAYS = [
  { a: at(2, 0.56), b: at(2, 0.95), k: 'name', name: 'JESSA', sub: 'ang bagong kaklase', col: '#c8486a', y: 1640 },
  { a: A(3) + 4, b: Bn(3), k: 'name', name: 'LANCE', sub: 'Grade 12', col: '#7a1e2e', y: 1640 },
  { a: A(4) + 4, b: Bn(4), k: 'name', name: 'MIGO', sub: 'ang barkada ni Lance', col: '#3a8a4a', y: 1640 },
  { a: A(10) + 6, b: at(10, 0.9), k: 'chip', text: 'ISANG BUWAN ANG LUMIPAS', col: '#ffd88a', y: 200 },
  { a: A(27) + 6, b: at(27, 0.9), k: 'chip', text: 'MAKALIPAS ANG ISANG TAON', col: '#ffd88a', y: 200 },
  { a: A(38) + 6, b: Bn(39), k: 'ikCall', name: 'Jessa ❤', y: 250, t0: 1520 },
  { a: A(41) - 2, b: Bn(41) + 6, k: 'ikChat', from: 'Jessa ❤', y: CY, dim: true, time: '9:42 PM', msgs: [['Hal, kumain ka na? Miss na kita.', 1, 0.02], ['Busy.', 0, 0.18], ['Tawag ako mamaya?', 1, 0.4], ['Pagod.', 0, 0.55], ['Okay lang ba tayo?', 1, 0.72], ['Mamaya na.', 0, 0.86]] },
  { a: A(42) - 2, b: Bn(42) + 6, k: 'ikChat', from: 'Jessa ❤', y: CY, dim: true, time: '11:15 PM', msgs: [['Jess, may problema ba tayo? Pwede nating pag-usapan.', 1, 0.05]], seen: 0.6 },
  { a: A(43) - 2, b: Bn(43) + 6, k: 'ikChat', from: 'Jessa ❤', y: CY, dim: true, time: '11:40 PM', msgs: [['Lance, ang dami kong ginagawa. Wag mo naman akong i-pressure.', 0, 0.05]] },
  { a: A(45) + 4, b: at(45, 0.8), k: 'chip', text: 'MAHIGIT ISANG TAON', col: '#ffd88a', y: 200 },
  { a: A(48) - 2, b: at(48, 0.6), k: 'ikChat', from: 'Jessa ❤', y: CY, dim: true, time: '2:07 AM', seen: 0.75, msgs: [['Good morning, hal. Ingat ka sa klase ha.', 1, 0.03], ['Hal, sabay tayo kumain mamaya? Video call lang.', 1, 0.25], ['Miss na kita. Kahit isang reply lang po.', 1, 0.5]] },
  { a: A(50) - 10, b: Bn(51) + 4, k: 'ikCall', name: 'Jessa ❤', y: 250, t0: 47 },
  { a: A(56) - 2, b: at(56, 0.45), k: 'ikCall', name: 'Jessa ❤', y: 250, t0: 312, end: 0 },
  { a: A(63) + 4, b: at(63, 0.9), k: 'chip', text: 'MAKALIPAS ANG ILANG BUWAN', col: '#ffd88a', y: 200 },
  { a: A(67) - 4, b: Bn(67) + 8, k: 'ikVm', y: CY, dim: true, len: 4.8 },
  { a: at(73, 0.25), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];
// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const food = is('d46', 'd47', 'd71', 'd73');
  const pk = { parol: false, xl: false, noTree: true, door: S.door ?? 1, gate: 0, plates: food, food, feast: is('d71', 'd73') };
  const ps = { line: false, bench: false };
  const bg = { smoke: false, grill: true, open: true, jar: true, plate: false, oath: false, gard: false, resto: false, kitJar: false };
  const mv = { pillow: true, bake: true, t1cups: false, t1ens: false };
  let jeep = null;
  if (set === 'bahay' && pre('b')) { const JX = X.bahay - X.street, k = id === 'b37c' ? ss(win(f, at(37, 0.7), Bn(37) + 4)) : 0; jeep = [JX - 4.0 - 9 * k, 6.4, -90, 0]; }
  return { rain: 0, rainX: X.street, rainZ: 2, kwDay: !!S.kwDay, wind: 0, kw: {},
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: 0 },
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue only (Lance's narration has no mouth; typed messages and the voice message have none either)
const SPK = { 5: 'lance', 7: 'lance', 11: 'lance', 17: 'lance', 22: 'lance', 26: 'lance', 32: 'lance', 36: 'lance', 47: 'lance', 51: 'lance', 54: 'lance', 59: 'lance', 66: 'lance', 69: 'lance', 72: 'lance',
  8: 'jessa', 12: 'jessa', 18: 'jessa', 25: 'jessa', 31: 'jessa', 35: 'jessa', 39: 'jessa', 50: 'jessa', 52: 'jessa', 55: 'jessa',
  46: 'nanay', 58: 'nanay', 60: 'nanay', 61: 'nanay', 71: 'nanay', 4: 'migo', 21: 'migo', 65: 'migo', 28: 'mc', 29: 'mc', 62: 'tatay' };
const base = (c) => (c.startsWith('ikL') ? 'lance' : c.startsWith('ikJ') ? 'jessa' : c.startsWith('ikN') ? 'nanay' : c.startsWith('ikT') ? 'tatay' : c.startsWith('ikM') ? 'migo' : c === 'ntMC' ? 'mc' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PH = [0, 0.02, 0.05];
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05, !!o.lin); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const lie = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, rx: -90, seed: o.seed ?? 1, ex: 'sleep', armL: 'relax', armR: 'relax', head: [0, 0, 0], noClip: true, ...o });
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

  const phoneOn = (c, side = 1) => prop('phone2', c, 'hand', side, PH, { s: 1.0 });

  // ---------------- LANCE'S ROOM ----------------
  if (set === 'kwarto') { const K = at_(X.kwarto);
    const lk = (o = {}) => sit(o.c || 'ikLanceH', K(KM), o.ry ?? 0, KS, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter', ...o });
    if (is('k1', 'k38', 'k40', 'k41', 'k42', 'k48', 'k48b', 'k49', 'k51', 'k53', 'k54', 'k67', 'k68', 'k69', 'k24')) {
      const l = lk({ armR: 'holdHi', ex: 'sad' }); l.head = [breath(f, 2)[0] * 0.5, 16, 0]; phoneOn(l.c);
      if (is('k1')) l.ex = f > at(1, 0.55) ? 'cry' : 'sad';
      if (is('k24')) { l.ex = 'smile'; sway(l, 0.6); }
      if (is('k38')) { l.ex = 'laugh'; l.head = [0, 8, 0]; }
      if (is('k40')) { l.ex = f > at(40, 0.5) ? 'sad' : 'smile'; l.head = [0, 10, 0]; }
      if (is('k41', 'k42', 'k48', 'k67')) { l.ex = is('k67') ? 'shock' : 'sad'; l.head = [0, 18, 0]; }
      if (is('k48b', 'k49')) { l.ex = 'cry'; l.armL = 'face'; }
      if (is('k51')) { l.ex = 'shock'; l.head = [0, 6, 0]; l.armL = 'open'; }
      if (is('k53')) { l.ex = 'cry'; l.head = [0, 8, 0]; }
      if (is('k54')) { l.ex = 'cry'; l.head = [0, 4, 0]; l.armL = f % 50 < 25 ? 'open' : 'chest'; }
      if (is('k68')) { l.ex = f > at(68, 0.55) ? 'warm' : 'neutral'; l.head = [0, 12, 0]; }
      if (is('k69')) { l.ex = 'warm'; l.head = [0, 6, 0]; }
      return done(); }
    if (is('k13')) { const l = lk({ c: 'ikLanceS', ex: 'sad', armL: 'counter', armR: 'counter' }); l.head = [0, 22, 0]; return done(); }
    if (is('k44')) { const l = lk({ ex: 'cry', armL: 'face', armR: 'counter' }); l.head = [0, 24, 0]; add({ p: 'phone', at: K([-0.55, -1.0], KS + 0.02), rx: -Math.PI / 2, ry: 30, s: 1.0 }); return done(); }
    if (is('k45')) { const l = sit('ikLanceH', K(DC), -90, 0.46, { seed: 2, ex: 'sad', armL: 'counter', armR: 'holdHi' }); l.head = [0, 18, 0]; phoneOn('ikLanceH'); return done(); }
    if (is('k56')) { const l = lk({ ex: 'cry', armL: 'face', armR: 'face' }); l.head = [0, 22, 0]; add({ p: 'phone', at: K([-0.55, -1.0], KS + 0.02), rx: -Math.PI / 2, ry: 30, s: 1.0 }); return done(); }
    if (is('k63')) { const l = stand('ikLanceH', K(KF), 0, { seed: 2, ex: 'smile', armL: f % 80 < 40 ? 'open' : 'relax', armR: f % 80 < 40 ? 'open' : 'relax' }); l.head = [8 * Math.sin(f * 0.05), -6, 0]; return done(); }
    if (is('k64b', 'k65', 'k66')) {
      const l = lk({ ry: 10, ex: 'laugh', armL: 'counter', armR: 'counter' }); prop('guitar', 'ikLanceH', 'spine', 1, [0, 0.04, 0.32], { rz: -0.9, s: 1.0 }); l.armR = 'chest'; l.armL = 'counter';
      if (!is('k64b')) { const m = sit('ikMigo', K(KI), -10, KS, { seed: 5, ex: 'laugh', armL: 'counter', armR: 'open' }); look(m, KI, KM, 40); look(l, KM, KI, 40); if (is('k66')) { m.armR = 'clap'; m.armL = 'clap'; } }
      else { l.ex = 'smile'; l.head = [0, 14, 0]; sway(l, 0.8); }
      return done(); }
    if (is('k70')) { const l = lk({ ex: 'warm', armL: 'counter', armR: 'counter' }); l.head = [0, f > at(70, 0.4) ? -8 : 10, 0]; add({ p: 'phone', at: K([-0.55, -1.0], KS + 0.02), rx: -Math.PI / 2, ry: 30, s: 1.0 }); return done(); }
    if (is('k72')) { const l = stand('ikLanceH', K(KF), 20, { seed: 2, ex: 'laugh', armL: 'relax', armR: f % 40 < 20 ? 'wave' : 'open' }); l.head = [16, 0, 0]; return done(); }
    return done(); }

  // ---------------- THE CLASSROOM ----------------
  if (set === 'cls') { const R = at_(X.cls);
    const desk = (c, p, o = {}) => sit(c, R(p), 180, CS, { seed: p[0] * 3 + p[1], ex: 'neutral', armL: 'counter', armR: 'counter', ...o });
    if (is('c2', 'c2b', 'c3', 'c4', 'c5', 'c14', 'c20', 'c64')) {
      const hero = is('c64') ? 'ikLanceC' : 'ikLanceS';
      const l = desk(hero, LD_, { seed: 2, ex: 'smile' });
      desk('ikX1', [2.1, 0.14], { ex: 'laugh' }); desk('ikX3', [2.1, 1.19], { ex: 'smile' }); if (!is('c14')) desk('ikX4', [-0.7, 2.24], { ex: 'neutral' });
      if (!is('c14', 'c20')) desk('ikX2', [0.7, 1.19], { ex: 'smile' });
      if (!is('c64')) { const m = desk('ikMigoS', MD_, { seed: 5, ex: 'laugh' }); if (is('c4')) { look(m, MD_, LD_, 40); m.armR = 'point'; } if (is('c5')) look(m, MD_, LD_, 40); }
      if (is('c2', 'c2b', 'c3', 'c4', 'c5', 'c20')) { const j = desk('ikJessaS', JD_, { seed: 3, ex: 'smile', armL: 'holdHi', armR: 'holdHi' }); j.head = [0, 14, 0]; prop('books', 'ikJessaS', 'hand', 1, [0, 0.02, 0.07], { s: 1.4 });
        if (is('c2', 'c2b') && f % 150 > 90) { j.head = [30, 2, 0]; j.ex = 'laugh'; }
        if (is('c20')) { j.ex = 'laugh'; j.armR = 'reach'; j.head = [0, 0, 0]; look(j, JD_, [0.66, -0.62], 40); } }
      if (is('c2', 'c2b', 'c3')) { l.ex = is('c3') ? 'moved' : 'smile'; look(l, LD_, JD_, 40); }
      if (is('c4')) { l.ex = 'shy'; look(l, LD_, JD_, 40); }
      if (is('c5')) { l.ex = 'shy'; look(l, LD_, MD_, 40); l.armL = 'open'; }
      if (is('c14')) { const a = stand('ikX2', R([0.0, 1.6]), 200, { seed: 7, ex: 'laugh', armL: 'face', armR: 'open' }), b = stand('ikX4', R([0.0, 0.75]), 20, { seed: 8, ex: 'shock', armL: 'chest', armR: 'relax' }); look(a, [0.0, 1.6], [0.0, 0.75], 30); look(b, [0.0, 0.75], [0.0, 1.6], 30);
        l.ex = 'shock'; look(l, LD_, [0.0, 0.3], 40); }
      if (is('c20')) { L.splice(L.indexOf(l), 1); const s = stand('ikLanceS', R([0.66, -0.62]), 0, { seed: 2, ex: 'laugh', armR: 'offer' }); look(s, [0.66, -0.62], JD_, 30);
        if (f < at(20, 0.45)) prop('mtea', 'ikLanceS', 'hand', 1, [0, 0, 0.06], { s: 1.0 }); else { prop('mtea', 'ikJessaS', 'hand', 1, [0, 0, 0.06], { s: 1.0 }); s.armR = 'relax'; } }
      if (is('c64')) { l.ex = 'smile'; l.armR = 'holdHi'; l.head = [0, 18, 0]; prop('books', hero, 'hand', 1, [0, 0.02, 0.07], { s: 1.4 }); }
      return done(); }
    if (is('c10', 'c11', 'c12')) {
      const j = stand('ikJessaS', R(J2), -90, { seed: 3, ex: 'neutral', armL: 'hold', armR: 'hold' }); prop('books', 'ikJessaS', 'hand', 1, [0, 0.02, 0.06], { s: 1.4 });
      const l = is('c10') ? walk('ikLanceS', A(10) - 14, at(10, 0.8), [R([-1.4, 2.6]), R([-1.4, -0.6]), R(L2)], { seed: 2, ex: 'neutral', armLw: 'swing', armRw: 'swing', ry: 90, stride: 0.85 }) : stand('ikLanceS', R(L2), 90, { seed: 2, ex: 'shy', armL: 'chest', armR: 'open' });
      if (is('c10') && f > at(10, 0.8)) { look(j, J2, L2, 30); j.ex = 'smile'; }
      if (is('c11')) { look(j, J2, L2, 30); look(l, L2, J2, 30); l.armL = f % 70 < 35 ? 'chest' : 'open'; }
      if (is('c12')) { look(j, J2, L2, 30); look(l, L2, J2, 30); j.ex = 'sad'; j.head[1] = 10; l.ex = 'sad'; }
      return done(); }
    return done(); }

  // ---------------- THE SCHOOL GATE, THE BENCH, THE WALK HOME ----------------
  if (set === 'gate') { const G = at_(X.gate);
    const uni = !is('g30', 'g31', 'g32', 'g33', 'g34'), Lc = uni ? 'ikLanceS' : is('g34') ? 'ikLanceC' : 'ikLanceG', Jc = uni ? 'ikJessaS' : is('g34') ? 'ikJessaC' : 'ikJessaG';
    if (is('g6', 'g7', 'g8', 'g25', 'g26', 'g30', 'g31', 'g32')) {
      const walkin = is('g6', 'g30');
      const j = walkin ? walk(Jc, A(is('g6') ? 6 : 30) - 14, at(is('g6') ? 6 : 30, 0.75), [G([0.0, -3.0]), G([-0.1, 0.4]), G(MS)], { seed: 3, ex: 'smile', armLw: 'swing', armRw: is('g30') ? 'reach' : 'hold', armR: 'hold', ry: fMSI, stride: 0.8 }) : stand(Jc, G(MS), fMSI, { seed: 3, ex: 'neutral', armL: 'relax', armR: 'hold' });
      const l = is('g30') ? walk(Lc, A(30) - 14, at(30, 0.75), [G([0.45, -3.3]), G([0.55, 0.3]), G(IS)], { seed: 2, ex: 'laugh', armLw: 'reach', armRw: 'swing', ry: fISM, stride: 0.8 }) : stand(Lc, G(IS), is('g6') && f < at(6, 0.6) ? -50 : fISM, { seed: 2, ex: 'shy', armL: 'relax', armR: 'relax' });
      if (uni && !is('g30')) prop('books', Jc, 'hand', 1, [0, 0.02, 0.06], { s: 1.4 });
      if (!walkin) { look(j, MS, IS, 30); look(l, IS, MS, 30); }
      if (is('g6')) { l.ex = 'shy'; l.armL = 'chest'; }
      if (is('g7')) { l.ex = 'shy'; l.armL = 'chest'; l.armR = 'open'; j.ex = 'shock'; }
      if (is('g8')) { j.ex = 'sad'; j.armL = 'chest'; l.ex = 'sad'; }
      if (is('g25')) { j.ex = 'moved'; j.armL = 'chest'; l.ex = 'smile'; }
      if (is('g26')) { l.ex = 'warm'; j.ex = 'shy'; }
      if (is('g30', 'g31', 'g32')) { for (const [c, x, z, r] of [['gF3', -2.6, -2.4, 30], ['gM3', -2.0, -2.0, -150], ['gst7', 2.8, -2.2, -60]]) stand(c, G([x, z]), r, { seed: x * 5, ex: 'laugh', armL: 'relax', armR: f % 50 < 25 ? 'wave' : 'open' }); }
      if (is('g31')) { j.ex = 'shy'; j.armL = 'chest'; l.ex = 'shock'; }
      if (is('g32')) { l.ex = 'laugh'; l.armL = 'open'; l.armR = 'open'; j.ex = 'laugh'; }
      return done(); }
    if (is('g33')) { const j = stand(Jc, G([-0.05, 1.65]), 90, { seed: 3, ex: 'laugh' }), l = stand(Lc, G([0.35, 1.65]), -90, { seed: 2, ex: 'cry' }); hug(l, j); j.head = [-28, 6, 0]; l.head = [30, 4, 0];
      for (const [c, x, z, r] of [['gF3', -2.6, -2.4, 30], ['gM3', -2.0, -2.0, -150], ['gst7', 2.8, -2.2, -60]]) stand(c, G([x, z]), r, { seed: x * 5, ex: 'laugh', armL: 'clap', armR: 'clap' });
      return done(); }
    if (is('g9')) { walk('ikLanceS', A(9) - 4, Bn(9) + 4, [G([-1.0, 2.8]), G([-8.0, 2.8])], { seed: 2, ex: 'sad', armLw: 'down', armRw: 'down', stride: 0.8, lin: true }); return done(); }
    if (is('g23', 'g34')) { const n = is('g23') ? 23 : 34;
      const j = walk(Jc, A(n) - 4, Bn(n) + 4, [G([-1.0, 2.55]), G([-8.0, 2.55])], { seed: 3, ex: 'laugh', armLw: 'swing', armRw: 'hold', stride: 0.9, lin: true });
      const l = walk(Lc, A(n) - 4, Bn(n) + 4, [G([-1.0, 3.05]), G([-8.0, 3.05])], { seed: 2, ex: 'smile', armLw: 'hold', armRw: 'swing', stride: 0.95, lin: true });
      if (uni) prop('books', Lc, 'hand', -1, [0, 0.02, 0.06], { s: 1.4 }); j.head = [-20, 0, 0]; l.head = [20, 0, 0];
      return done(); }
    if (is('g15', 'g16', 'g17', 'g18', 'g19')) {
      const j = sit('ikJessaS', G(JB), 15, BS, { seed: 3, ex: 'cry', armL: 'face', armR: 'relax' }); j.head = [0, 18, 0];
      let l = null;
      if (is('g16')) { l = f < at(16, 0.75) ? walk('ikLanceS', A(16) - 4, at(16, 0.75), [G([-0.8, -1.6]), G([-1.6, 1.0]), G([-3.3, 0.75])], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: 0, stride: 0.85 }) : sit('ikLanceS', G(LB), -15, BS, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' }); }
      if (is('g17', 'g18', 'g19')) { l = sit('ikLanceS', G(LB), -15, BS, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' }); look(l, LB, JB, 40); look(j, JB, LB, 40); j.ex = 'sad'; j.armL = 'relax'; j.armR = 'relax'; }
      if (is('g17')) { l.armR = 'chest'; l.ex = 'warm'; }
      if (is('g18')) { j.ex = 'moved'; j.armL = 'chest'; l.ex = 'shock'; }
      if (is('g19')) { l.ex = 'laugh'; j.ex = 'smile'; }
      return done(); }
    if (is('g21', 'g22')) {
      const m = stand('ikMigoS', G(MG_), fMGL, { seed: 5, ex: 'laugh', armL: 'open', armR: f % 40 < 20 ? 'wave' : 'point' });
      stand('ikX1', G([2.2, 2.9]), -120, { seed: 6, ex: 'laugh', armL: 'relax', armR: 'wave' }); stand('ikX3', G([2.3, 1.9]), -70, { seed: 7, ex: 'smile' });
      const l = stand('ikLanceS', G(LG_), fLGM, { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' }); look(m, MG_, LG_, 30); look(l, LG_, MG_, 30);
      prop('books', 'ikLanceS', 'hand', -1, [0, 0.02, 0.06], { s: 1.4 }); l.armL = 'hold';
      if (is('g22')) { l.armR = 'open'; m.ex = 'shock'; m.armR = 'open'; }
      return done(); }
    return done(); }

  // ---------------- THE GRADUATION ----------------
  if (set === 'hall') { const H3 = at_(X.hall);
    const seats = [['gF3', -2.5, -1.5], ['gM3', 2.5, -1.5], ['gst7', -1.5, -0.4], ['gst8', 1.5, -0.4], ['gst3', -2.5, -0.4], ['gst6', 2.5, -0.4]];
    if (!is('h28')) seats.push(['ikLanceG', -1.5, -2.6]); if (!is('h29')) seats.push(['ikJessaG', 1.5, -2.6]);
    if (is('h29')) L.push(...[]);
    for (const [c, x, z] of seats) sit(c, H3([x, z - 0.02]), 180, 0.46, { seed: x * 7 + z, ex: 'laugh', armL: is('h27') ? 'counter' : f % 30 < 15 ? 'clap' : 'open', armR: is('h27') ? 'counter' : 'clap' });
    stand('ntMC', H3([HP[0], HP[1] - 0.45], SY), 0, { seed: 9, ex: 'laugh', armL: 'counter', armR: 'open' });
    if (is('h28')) walk('ikLanceG', A(28) - 4, Bn(28) - 4, [H3([3.4, -6.5], SY), H3([1.3, -6.5], SY), H3(HM_, SY)], { seed: 2, ex: 'laugh', armLw: 'swing', armRw: 'swing', ry: 0, stride: 0.75 });
    if (is('h29')) { const l = stand('ikLanceG', H3(HI_, SY), -30, { seed: 2, ex: 'laugh', armL: 'clap', armR: 'clap' }); walk('ikJessaG', A(29) - 4, Bn(29) - 4, [H3([3.4, -6.5], SY), H3([1.3, -6.5], SY), H3(HM_, SY)], { seed: 3, ex: 'laugh', armLw: 'swing', armRw: 'swing', ry: 0, stride: 0.7 }); }
    return done(); }

  // ---------------- THE STREET (the jeep) + THE DINING ROOM ----------------
  if (set === 'bahay') { const B = at_(X.bahay);
    if (is('b35', 'b36', 'b37', 'b37b', 'b37c')) {
      if (!is('b37c')) {
        const j = is('b37') ? walk('ikJessaK', A(37) - 4, at(37, 0.4), [B(BJ), B([-0.5, 4.8]), B([-1.4, 6.0])], { seed: 3, ex: 'cry', armLw: 'swing', armRw: 'hold', armR: 'hold', stride: 0.75 }) : stand('ikJessaK', B(BJ), fBJL, { seed: 3, ex: 'sad', armL: 'relax', armR: 'hold' });
        if (!is('b37b')) prop('duffelN', 'ikJessaK', 'hand', 1, [0, -0.04, 0.02], { s: 1.0 });
        if (is('b37b')) L.splice(L.indexOf(j), 1);
        const l = stand('ikLanceC', B(BL), is('b37', 'b37b') ? -100 : fBLJ, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
        if (is('b35', 'b36')) { look(j, BJ, BL, 30); look(l, BL, BJ, 30); }
        if (is('b35')) { j.ex = 'sad'; j.armL = 'chest'; }
        if (is('b36')) { l.ex = 'warm'; l.armR = 'chest'; l.armL = 'open'; j.ex = 'moved'; }
        if (is('b37b')) { l.ex = 'cry'; l.armL = 'face'; l.armR = f % 60 < 30 ? 'wave' : 'relax'; }
      } else { const l = stand('ikLanceC', B(BL), -100, { seed: 2, ex: 'cry', armL: 'face', armR: 'wave' }); }
      return done(); }
    if (is('d46', 'd47')) { const l = sit('ikLanceH', B(DL), 0, 0.46, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); l.head = [0, 18, 0];
      const n = stand('ikNanay', B(NS), fNSD, { seed: 7, ex: 'sad', armL: 'chest', armR: f % 60 < 30 ? 'offer' : 'open' }); look(n, NS, DL, 30);
      if (is('d47')) { look(l, DL, NS, 34); l.ex = 'smile'; l.head[1] = 4; n.armR = 'relax'; }
      return done(); }
    if (is('d57', 'd58', 'd59', 'd60', 'd60b', 'd61', 'd62')) {
      const hg = is('d61', 'd62');
      const l = stand('ikLanceH', B(hg ? [1.0, -1.42] : L5), fLN, { seed: 2, ex: 'cry', armL: 'face', armR: 'relax' });
      const n = stand('ikNanay', B(hg ? [1.0, -1.82] : N5), fNL, { seed: 7, ex: 'sad', armL: 'open', armR: 'open' });
      const t = sit('ikTatay', B(DT), 90, 0.46, { seed: 9, ex: 'sad', armL: 'counter', armR: 'counter' });
      if (is('d57')) { n.ex = 'shock'; n.armL = 'chest'; n.armR = 'relax'; }
      if (!is('d57')) { look(l, L5, N5, 30); look(n, N5, L5, 30); }
      if (is('d59')) { l.armL = 'chest'; l.armR = f % 60 < 30 ? 'open' : 'chest'; }
      if (is('d60', 'd60b')) { n.ex = 'warm'; n.armL = 'chest'; n.armR = f % 70 < 35 ? 'open' : 'reach'; }
      if (hg) { hug(n, l); n.ex = 'cry'; l.ex = 'cry'; n.head = [0, 6, 0]; l.head = [0, 14, 0]; }
      if (is('d62')) { t.ex = 'warm'; t.armR = 'open'; t.armL = 'counter'; look(t, DT, [1.0, -1.6], 40); }
      return done(); }
    if (is('d71', 'd73')) {
      if (is('d71')) { const n = stand('ikNanay', B(NS), 20, { seed: 7, ex: 'laugh', armL: 'hips', armR: f % 40 < 20 ? 'wave' : 'open' }); const t = sit('ikTatay', B(DT), 90, 0.46, { seed: 9, ex: 'smile' }); return done(); }
      const t = sit('ikTatay', B(DT), 90, 0.46, { seed: 9, ex: 'laugh', armL: 'counter', armR: 'counter' }), n = sit('ikNanay', B(DN), 0, 0.46, { seed: 7, ex: 'laugh', armL: 'counter', armR: 'counter' });
      const l = sit('ikLanceH', B(DL), 0, 0.46, { seed: 2, ex: 'laugh', armL: 'counter', armR: f % 60 < 30 ? 'open' : 'counter' }); look(l, DL, DT, 40); look(n, DN, DL, 40); look(t, DT, DL, 40);
      return done(); }
    return done(); }

  // ---------------- JESSA'S DORM ----------------
  if (set === 'condo') { const Q = at_(X.condo);
    const j = sit('ikJessaK', Q(QJ), 0, 0.44, { seed: 3, ex: 'smile', armL: 'counter', armR: 'holdHi' }); j.head = [0, 12, 0]; phoneOn('ikJessaK');
    if (is('q39')) { j.ex = 'smile'; }
    if (is('q43')) { j.ex = 'angry'; j.head = [0, 20, 0]; add({ p: 'laptop', at: Q([-0.55, -1.1], 0.44), ry: -30, s: 1.0 }); }
    if (is('q50')) { j.ex = 'stern'; j.head = [0, 6, 0]; }
    if (is('q52')) { j.ex = 'sad'; j.head = [0, 8, 0]; j.armL = 'chest'; }
    if (is('q55')) { j.ex = 'sad'; j.head = [0, 10, 0]; }
    return done(); }
  return done();
};
