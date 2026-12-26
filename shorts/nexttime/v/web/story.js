// "Next Time": shots, cameras, actors and overlays keyed to timing.js (30 fps). MIKA narrates.
// Sets: bahay (Lola's house), gate (the school), jhouse (Ivan's house front), kwarto (Ivan's room), reg, hall (graduation), cafe (the resto, inside + outside).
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
// bahay: Lola at the door, Mika at the laundry table (faces +z, the table in front of her), the gate z 3.4; the street beyond
const LD = [0.05, 0.6], LAB = [2.0, 1.2], TAB = [2.0, 1.75], LG = [0.3, 2.95], NB = [0.3, 4.15];
const MG = [0.2, 4.1], IG = [0.95, 4.35], MOTB = [2.6, 5.3];
// gate (school): the opening x -1.9..1.9 at z -1; the street z 3.5..7.5
const MS = [-0.25, 1.6], IS = [0.5, 1.7], MOTS = [1.5, 4.9];
// jhouse: door z 0, porch z 0..2.4, gate z 3.4
const IJ = [0.35, 1.55], MJ = [-0.35, 1.75], MDJ = [-0.05, 0.75], LJ = [0.35, 2.05];
// kwarto: bed edge seats (seat 0.47, face +z), the desk chair (faces -x), the open floor
const KM = [-0.95, -0.86], KI = [-0.2, -0.86], KS = 0.47, DC = [0.95, -0.9], KF = [-0.15, -0.2];
// cafe: inside the window table, the counter; outside on the sidewalk (y 0.1)
const RM = [2.3, -1.6], RC = [1.7, -1.0], RB = [-0.7, -3.4], RK = [0.05, -3.2], MO = [-1.35, 1.05], IO = [-0.6, 1.15];
// hall: on the stage (y 1.07)
const SY = 1.07, HM_ = [1.1, -6.1], HI_ = [1.75, -6.0], HP = [0, -5.75];
// reg: Mika at the window
const RG = [0.0, -0.45];

// ===== shots =====
const DY = 'day', NT = 'night', HO = 'home', DU = 'dusk', RE = 'resto', HL = 'hall';
const KN = { night: true, lampK: 0.75 }, KD = { kwDay: true };
const fMI = face(MG, IG), fIM = face(IG, MG), fMSI = face(MS, IS), fISM = face(IS, MS), fLM = face(LD, LAB), fML = face(LAB, LD);
const fIJ = face(IJ, MJ), fMJ = face(MJ, IJ), fLJ = face(LJ, MDJ), fMDJ = face(MDJ, LJ), fMO = face(MO, IO), fIO = face(IO, MO);
// HOOK: Mika alone on the bed edge at night
TKS('h1', 0, 'kwarto', HO, 'ntMikaN', 0, 0.62, 0.48, { fov: 33, dy: -0.1, ...KN });
// ANG HATID-SUNDO: Lola's gate, morning
TKC('b2', A(2) - 12, 'bahay', DY, 'ntMikaS', 70, -1, 0.56, 0.5, { deg: 26 });
SH2('b3', A(3) - 4, Bn(3) + 4, 'bahay', DY, [3.2, 1.6, 6.8], [0.9, 1.15, 4.2], 44, [3.4, 1.7, 7.4], [1.2, 1.1, 4.4], 46);
SH2('g4', A(4) - 4, Bn(4) + 4, 'gate', DY, [0.4, 1.6, -3.2], [0.6, 1.1, 3.2], 48, [0.3, 1.55, -2.8], [0.5, 1.1, 2.4], 46);
SH2('g5', A(5) - 4, Bn(5) + 4, 'gate', DU, [-0.9, 1.55, 5.4], [0.3, 1.25, 0.6], 44, [-0.7, 1.5, 4.8], [0.2, 1.25, 1.0], 40);
TKC('g6', A(6) - 4, 'gate', DU, 'ntMikaS', fMSI, -1, 0.56, 0.5, { deg: 26 });
TKC('g7', A(7) - 4, 'gate', DU, 'ntIvan', fISM, 1, 0.48, 0.42, { deg: 28 });
TKC('g7b', at(7, 0.55), 'gate', DU, 'ntMikaS', fMSI, -1, 0.6, 0.54, { deg: 30 });
SH2('g8', A(8) - 4, Bn(8) + 6, 'gate', DU, [-10.8, 1.5, 5.0], [-5.0, 1.15, 2.8], 40, [-10.8, 1.5, 4.8], [-7.0, 1.15, 2.8], 44);
// ANG MGA SUMBAT: Lola's porch (day), the neighbour at the gate, the gate at night
SH2('b9', A(9) - 14, Bn(9) + 4, 'bahay', DY, [0.8, 1.9, 6.4], [1.0, 1.0, 1.0], 46, [0.9, 1.75, 5.6], [1.0, 1.0, 1.0], 44);
SH2('b10', A(10) - 4, Bn(10) + 4, 'bahay', DY, [2.9, 1.5, 2.9], [0.9, 1.2, 0.9], 52, [2.8, 1.5, 2.75], [0.9, 1.2, 0.9], 50);
TKC('b11', A(11) - 4, 'bahay', DY, 'lola', fLM, -1, 0.44, 0.38, { deg: 28 });
TKC('b11b', at(11, 0.6), 'bahay', DY, 'ntMikaH', 0, 1, 0.48, 0.42, { deg: 18 });
SH2('b12', A(12) - 4, Bn(12) + 4, 'bahay', DY, [-1.4, 1.55, 5.4], [0.5, 1.35, 3.5], 42, [-1.3, 1.52, 5.1], [0.5, 1.35, 3.5], 40);
TKC('n13', A(13) - 10, 'bahay', NT, 'ntIvan', fIM, 1, 0.62, 0.52, { deg: 40, ...KN });
TKC('n14', A(14) - 4, 'bahay', NT, 'ntMikaH', fMI, -1, 0.46, 0.4, { deg: 30, ...KN });
TKC('n14b', at(14, 0.5), 'bahay', NT, 'ntIvan', fIM, 1, 0.5, 0.46, { deg: 34, ...KN });
TKC('n15', A(15) - 4, 'bahay', NT, 'ntMikaH', fMI, -1, 0.42, 0.36, { deg: 26, ...KN });
TKC('n16', A(16) - 4, 'bahay', NT, 'ntIvan', fIM, 1, 0.46, 0.4, { deg: 34, ...KN });
SH2('n17', A(17) - 4, Bn(17) + 4, 'bahay', NT, [1.2, 1.6, 6.8], [0.2, 1.2, 1.5], 46, [1.3, 1.6, 7.2], [0.8, 1.1, 3.6], 48, KN);
TKC('n18', A(18) - 4, 'bahay', NT, 'lola', 0, 1, 0.46, 0.4, { deg: 20, ...KN });
// ANG GRADUATION
SH2('j19', A(19) - 12, Bn(19) + 4, 'jhouse', DY, [1.4, 1.55, 4.6], [0.0, 1.25, 1.6], 42, [1.2, 1.5, 4.2], [0.0, 1.25, 1.6], 38);
TKC('k20', A(20) - 4, 'kwarto', HO, 'ntMikaH', 10, 1, 0.48, 0.42, { deg: 24, ...KN });
TKC('k21', A(21) - 4, 'kwarto', HO, 'ntIvanH', -10, -1, 0.48, 0.42, { deg: 24, ...KN });
SH2('r22', A(22) - 4, at(22, 0.5), 'reg', DY, [0, 1.45, -1.7], [0, 1.32, 0.6], 54, [0, 1.45, -1.62], [0, 1.32, 0.6], 52);
SH2('j22', at(22, 0.5), Bn(22) + 4, 'jhouse', DU, [1.3, 1.5, 0.5], [0.4, 1.3, 2.6], 44, [1.2, 1.5, 0.6], [0.35, 1.3, 2.4], 42);
TKC('j23', A(23) - 4, 'jhouse', DU, 'lola', fLJ, 1, 0.54, 0.48, { deg: 26 });
TKC('j24', A(24) - 4, 'jhouse', DU, 'ntMikaH', fMDJ, -1, 0.46, 0.4, { deg: 26 });
SH2('j25', A(25) - 4, Bn(25) + 4, 'jhouse', DU, [1.6, 1.5, 4.4], [0.1, 1.25, 1.0], 44, [1.5, 1.5, 4.0], [0.1, 1.25, 1.2], 40);
SH2('h26', A(26) - 6, Bn(26) + 2, 'hall', HL, [0.8, 1.9, 1.8], [0.9, 1.7, -6.0], 40, [0.85, 1.95, 0.6], [1.0, 1.75, -6.0], 36);
TKC('h27', A(27) - 4, 'hall', HL, 'ntMikaG', -18, -1, 0.5, 0.44, { deg: 22 });
// ANG PAG-IIPON
SH2('r28', A(28) - 10, Bn(28) + 4, 'cafe', RE, [0.75, 1.55, -0.2], [0.95, 1.15, -2.4], 46, [0.75, 1.5, -0.3], [0.95, 1.2, -2.0], 42);
TKC('k29', A(29) - 4, 'kwarto', HO, 'ntMikaH', 12, 1, 0.48, 0.42, { deg: 24, ...KN });
TKC('k30', A(30) - 4, 'kwarto', HO, 'ntIvanH', -12, -1, 0.48, 0.42, { deg: 24, ...KN });
SH2('k31', A(31) - 4, Bn(31) + 4, 'kwarto', HO, [-0.57, 1.3, 1.6], [-0.57, 0.98, -0.86], 54, [-0.57, 1.25, 1.35], [-0.57, 0.98, -0.86], 50, KN);
// ANG MENSAHE
SH2('k32', A(32) - 14, Bn(32) + 4, 'kwarto', HO, [-1.85, 1.45, 1.65], [-0.3, 1.0, -0.88], 54, [-1.78, 1.43, 1.55], [-0.3, 1.0, -0.88], 51, KN);
SH2('k33', A(33) - 4, Bn(33) + 4, 'kwarto', NT, [-0.75, 1.4, 1.4], [-0.72, 0.75, -1.0], 54, [-0.75, 1.35, 1.2], [-0.72, 0.78, -1.0], 50, { night: true, lampK: 0.35 });
TKS('k35', A(35) - 4, 'kwarto', NT, 'ntMikaN', 0, 0.5, 0.42, { fov: 33, dy: -0.08, night: true, lampK: 0.35 });
SH2('k36', A(36) - 4, Bn(36) + 4, 'kwarto', HO, [-1.85, 1.45, 1.65], [-0.3, 1.1, -0.9], 54, [-1.78, 1.43, 1.55], [-0.3, 1.1, -0.9], 51, KN);
TKS('k37', A(37) - 4, 'kwarto', HO, 'ntMikaN', 0, 0.48, 0.42, { fov: 33, ...KN });
SH2('k38', A(38) - 4, Bn(38) + 4, 'kwarto', HO, [-0.4, 1.45, 1.4], [0.2, 1.0, -0.5], 52, [-0.5, 1.35, 1.1], [-0.7, 0.9, -0.86], 46, KN);
TKS('k40', A(40) - 4, 'kwarto', HO, 'ntMikaN', 0, 0.44, 0.36, { fov: 33, ...KN });
// ANG ANIBERSARYO
SH2('k43', A(43) - 16, Bn(43) + 4, 'kwarto', HO, [-1.85, 1.45, 1.65], [-0.3, 1.0, -0.88], 54, [-1.78, 1.43, 1.55], [-0.3, 1.0, -0.88], 51, KN);
TKS('k44', A(44) - 4, 'kwarto', HO, 'ntMikaN', 0, 0.52, 0.46, { fov: 33, ...KN });
SH2('k45', A(45) - 4, Bn(45) + 4, 'kwarto', NT, [-1.85, 1.45, 1.65], [-0.3, 1.0, -0.88], 54, [-1.78, 1.43, 1.55], [-0.3, 1.0, -0.88], 51, { night: true, lampK: 0.3 });
SH2('j46', A(46) - 4, Bn(46) + 4, 'jhouse', NT, [1.4, 1.5, 4.6], [0.2, 1.3, 0.8], 44, [1.2, 1.45, 4.0], [0.25, 1.3, 0.9], 40, KN);
TKS('k47', A(47) - 4, 'kwarto', NT, 'ntMikaN', 0, 0.5, 0.44, { fov: 33, night: true, lampK: 0.35 });
TKS('k49', A(49) - 4, 'kwarto', NT, 'ntMikaN', 0, 0.46, 0.38, { fov: 33, night: true, lampK: 0.35 });
TKC('k50a', A(50) - 4, 'kwarto', DY, 'ntMikaN', 0, 1, 0.5, 0.46, { deg: 20, ...KD });
SH2('r50b', at(50, 0.34), at(50, 0.68), 'cafe', RE, [0.75, 1.5, -0.25], [0.9, 1.3, -1.6], 42, [0.78, 1.48, -0.4], [0.9, 1.3, -1.6], 38);
TKC('k50c', at(50, 0.68), 'kwarto', HO, 'ntMikaN', 0, -1, 0.5, 0.44, { deg: 22, ...KN });
// ANG PAGLAMIG
SH2('k51', A(51) - 10, Bn(51) + 4, 'kwarto', HO, [-1.85, 1.45, 1.65], [-0.3, 1.1, -0.9], 54, [-1.78, 1.43, 1.55], [-0.3, 1.1, -0.9], 51, KN);
SH2('k52', A(52) - 4, Bn(52) + 4, 'kwarto', HO, [-0.9, 1.35, 1.2], [-0.95, 0.95, -0.86], 46, [-0.9, 1.3, 1.0], [-0.95, 0.95, -0.86], 42, KN);
TKC('k53', A(53) - 4, 'kwarto', HO, 'ntIvanH', -14, -1, 0.5, 0.44, { deg: 24, ...KN });
SH2('k54', A(54) - 4, Bn(54) + 4, 'kwarto', HO, [-0.55, 1.4, 1.3], [-0.58, 0.95, -0.86], 48, [-0.55, 1.35, 1.1], [-0.58, 0.95, -0.86], 44, KN);
TKS('k55', A(55) - 4, 'kwarto', NT, 'ntMikaN', 0, 0.5, 0.42, { fov: 33, night: true, lampK: 0.35 });
// ANG PAG-ALIS
SH2('k56', A(56) - 14, Bn(56) + 4, 'kwarto', DY, [-0.4, 1.5, 1.4], [-0.5, 0.9, -0.9], 50, [-0.4, 1.45, 1.2], [-0.5, 0.9, -0.9], 46, KD);
TKC('k57', A(57) - 4, 'kwarto', DY, 'ntIvanH', 0, 1, 0.52, 0.46, { deg: 24, ...KD });
SH2('b58', A(58) - 4, Bn(58) + 4, 'bahay', 'dawn', [-1.0, 1.5, 8.6], [-4.0, 1.1, 5.8], 44, [-1.2, 1.5, 8.4], [-2.8, 1.1, 5.6], 44);
// SA BAHAY NI LOLA
SH2('b59', A(59) - 10, Bn(59) + 4, 'bahay', DY, [-0.9, 1.55, 1.2], [-0.1, 1.2, 4.4], 44, [-0.85, 1.52, 1.3], [0.0, 1.2, 4.2], 42);
TKC('b60', A(60) - 4, 'bahay', DY, 'lola', 0, 1, 0.46, 0.42, { deg: 24 });
TKC('b61', A(61) - 4, 'bahay', DY, 'lola', 90, -1, 0.44, 0.4, { deg: 34 });
TKC('b61b', at(61, 0.55), 'bahay', DY, 'ntMikaH', -90, 1, 0.46, 0.42, { deg: 34 });
SH2('b62', A(62) - 4, Bn(62) + 30, 'bahay', DY, [0.4, 1.5, 3.4], [0.2, 1.25, 1.55], 40, [0.4, 1.45, 3.1], [0.2, 1.25, 1.55], 36);
// TATLONG BUWAN
SH2('r63', A(63) - 16, Bn(63) + 4, 'reg', DY, [0, 1.45, -1.7], [0, 1.32, 0.6], 54, [0, 1.45, -1.62], [0, 1.32, 0.6], 52);
SH2('r64', A(64) - 4, Bn(64) + 4, 'cafe', RE, [-0.3, 1.5, -0.9], [-0.3, 1.25, -3.3], 44, [-0.3, 1.5, -1.2], [-0.3, 1.25, -3.3], 40);
SH2('o65', A(65) - 4, Bn(65) + 4, 'cafe', NT, [-1.0, 1.6, 4.6], [-1.0, 1.2, 0.8], 46, [-0.95, 1.55, 3.8], [-1.0, 1.25, 1.0], 42, KN);
TKC('o66', A(66) - 4, 'cafe', NT, 'ntIvan', fIO, 1, 0.48, 0.42, { deg: 30, ...KN });
TKC('o67', A(67) - 4, 'cafe', NT, 'ntMikaR', fMO, -1, 0.46, 0.4, { deg: 30, ...KN });
TKC('o68', A(68) - 4, 'cafe', NT, 'ntMikaR', fMO, -1, 0.42, 0.36, { deg: 26, ...KN });
TKC('o69', A(69) - 4, 'cafe', NT, 'ntIvan', fIO, 1, 0.46, 0.42, { deg: 30, ...KN });
TKC('o70', A(70) - 4, 'cafe', NT, 'ntMikaR', fMO, -1, 0.46, 0.42, { deg: 26, ...KN });
SH2('o71', A(71) - 4, at(71, 0.55), 'cafe', NT, [-1.0, 1.6, 4.8], [-1.6, 1.2, 1.0], 46, [-1.4, 1.7, 5.4], [-3.0, 1.2, 1.0], 48, KN);
SH2('b71', at(71, 0.55), Bn(71) + 4, 'bahay', DU, [1.8, 1.55, 8.4], [-1.8, 1.2, 5.3], 44, [1.6, 1.52, 8.0], [0.0, 1.2, 4.0], 42);
SH2('b72', A(72) - 4, Bn(72) + 4, 'bahay', DU, [0.9, 1.55, 6.4], [0.2, 1.25, 2.4], 44, [0.8, 1.5, 5.8], [0.2, 1.25, 2.4], 40);
SH2('b73', A(73) - 4, TT, 'bahay', DU, [0.5, 1.5, 4.0], [0.2, 1.25, 1.7], 40, [0.6, 1.8, 6.4], [0.2, 1.3, 1.7], 46);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(9) - 18, 'iris'], [A(19) - 16, 'iris'], [A(28) - 14, 'iris'], [A(43) - 18, 'iris'], [A(59) - 14, 'iris'], [A(63) - 18, 'iris']];
export const lookAt = (f) => ({ flash: f >= A(26) && f < A(26) + 5 ? 1 - (f - A(26)) / 5 : 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays =====
export const OVERLAYS = [
  { a: A(3) + 20, b: at(3, 0.95), k: 'name', name: 'IVAN', sub: 'ang boyfriend ni Mika', col: '#c8283a', y: 1640 },
  { a: A(9) + 2, b: Bn(9) + 4, k: 'name', name: 'LOLA', sub: 'ang lola ni Mika', col: '#7a5aa8', y: 1640 },
  { a: A(34) - 2, b: Bn(34) + 8, k: 'ntMsg', from: 'Jomar', text: 'Hindi raw makakasama si Rica, pre.', dim: true },
  { a: A(39) - 2, b: Bn(39) + 8, k: 'ntMsg', from: 'Jomar', mine: 'Ah sige pre, \'wag na lang. Next time na lang siguro.', text: 'Hindi raw makakasama si Rica, pre.', dim: true },
  { a: at(44, 0.2), b: Bn(44) + 4, k: 'ntDay', dim: true },
  { a: A(48) - 2, b: Bn(48) + 8, k: 'ntMsg', from: 'Rica', mine: 'Happy birthday, Rica. Hehe.', dim: true, time: '2:07 AM' },
  { a: at(50, 0.02), b: at(50, 0.3), k: 'chip', text: 'UMAGA', col: '#ffd88a', y: 300 },
  { a: at(50, 0.36), b: at(50, 0.64), k: 'chip', text: 'TANGHALI', col: '#ffd88a', y: 300 },
  { a: at(50, 0.7), b: Bn(50), k: 'chip', text: 'GABI', col: '#ffd88a', y: 300 },
  { a: A(63) + 4, b: at(63, 0.55), k: 'chip', text: 'TATLONG BUWAN ANG LUMIPAS', col: '#ffd88a', y: 300 },
  { a: at(73, 0.2), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];
// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const pk = { parol: false, xl: false, noTree: true, door: S.door ?? 1, gate: S.gate ?? (is('n17') ? 1 : 0), plates: false };
  const ps = { line: false, bench: false };
  const bg = { smoke: false, grill: true, open: true, jar: true, plate: false, oath: false, gard: false, resto: false, kitJar: false };
  const mv = { pillow: true, bake: true, t1cups: set === 'cafe', t1ens: set === 'cafe' };
  let motor = [900, 0, 0, 0];
  if (set === 'bahay' && (is('b2', 'b3') || pre('n1'))) motor = [X.bahay + MOTB[0], 0, MOTB[1], 90];
  if (set === 'gate' && id === 'g4') motor = [X.gate + MOTS[0], 0, MOTS[1], 90];
  return { rain: 0, rainX: X.street, rainZ: 2, kwDay: !!S.kwDay, wind: 0, kw: {},
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false } , kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: set === 'jhouse' ? 1 : 0 },
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };


// ===== actors =====
// lip-sync: dialogue only (Mika's narration has no mouth)
const SPK = { 2: 'mika', 6: 'mika', 14: 'mika', 15: 'mika', 20: 'mika', 24: 'mika', 29: 'mika', 37: 'mika', 62: 'mika', 67: 'mika', 68: 'mika', 70: 'mika', 73: 'mika',
  7: 'ivan', 13: 'ivan', 16: 'ivan', 21: 'ivan', 30: 'ivan', 36: 'ivan', 51: 'ivan', 53: 'ivan', 57: 'ivan', 66: 'ivan', 69: 'ivan',
  10: 'lola', 11: 'lola', 18: 'lola', 23: 'lola', 60: 'lola', 61: 'lola', 72: 'lola', 26: 'ntMC', 64: 'ntBoss' };
const base = (c) => (c.startsWith('ntMika') ? 'mika' : c.startsWith('ntIvan') ? 'ivan' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PH = [0, 0.02, 0.05], MEDAL_ON = [0, -0.27, 0.12];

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

  // ---------------- LOLA'S HOUSE ----------------
  if (set === 'bahay') { const B = at_(X.bahay);
    if (is('b2', 'b3')) {
      const hg = is('b3') && f < at(3, 0.5);
      let m, iv;
      if (hg) { m = stand('ntMikaS', B([0.72, 4.3]), 90, { seed: 3, ex: 'laugh' }); iv = stand('ntIvan', B([1.12, 4.3]), -90, { seed: 2, ex: 'warm' }); hug(iv, m); m.head = [-28, 6, 0]; iv.head = [30, 4, 0]; }
      else { m = stand('ntMikaS', B([0.55, 4.25]), 70, { seed: 3, ex: 'laugh', armL: 'open', armR: 'open' });
        iv = is('b3') ? walk('ntIvan', at(3, 0.52), at(3, 0.78), [B([1.12, 4.3]), B([2.1, 4.85])], { seed: 2, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: -90, stride: 0.85 }) : stand('ntIvan', B([1.35, 4.5]), -110, { seed: 2, ex: 'laugh', armL: 'hold' });
        if (is('b3')) { m.armL = 'relax'; m.armR = f % 40 < 20 ? 'wave' : 'open'; m.ex = 'smile'; if (f > at(3, 0.78)) { iv.armR = 'wave'; } } }
      return done(); }
    if (is('b9', 'b10', 'b11', 'b11b', 'b12')) {
      add({ p: 'basinT', at: B(TAB), ry: 0, s: 1.0 });
      const m = stand('ntMikaH', B(LAB), 0, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' }); m.head = [0, 18 + 4 * Math.sin(f * 0.2), 0];
      let l;
      if (is('b12')) { l = stand('lola', B(LG), 10, { seed: 7, ex: 'stern', armL: 'hips', armR: f % 60 < 30 ? 'point' : 'open' }); const n = stand('gst1', B(NB), 180, { seed: 9, ex: 'shock', armL: 'chest', armR: 'relax' }); look(n, NB, LG, 24); m.ex = 'cry'; }
      else l = stand('lola', B(LD), fLM, { seed: 7, ex: 'angry', armL: 'hips', armR: 'point' });
      if (is('b9')) { l.ex = 'stern'; l.armR = 'relax'; }
      if (is('b10')) { const t0 = A(10) + 14, t1 = A(10) + 26;
        if (f < t0) { l.armR = 'holdHi'; prop('clothesN', 'lola', 'hand', 1, [0, 0, 0.08], { s: 1.0 }); }
        else { const u = clamp((f - t0) / (t1 - t0), 0, 1), p0 = B([LD[0] + 0.3, LD[1] + 0.2], 1.3), p1 = B([TAB[0] - 0.25, TAB[1] - 0.12], 0.82);
          add({ p: 'clothesN', at: [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + 0.5 * Math.sin(u * Math.PI), lerp(p0[2], p1[2], u)], ry: u * 200, s: 1.0 }); l.armR = 'reach'; if (f > t1) m.ex = 'shock'; } }
      if (is('b11')) { l.ex = 'angry'; l.armR = f % 44 < 22 ? 'point' : 'open'; }
      if (is('b11b')) { m.ex = 'cry'; }
      return done(); }
    if (pre('n')) {
      const nt = id !== 'n18';
      if (is('n13', 'n14', 'n14b', 'n15', 'n16')) {
        const m = stand('ntMikaH', B(MG), fMI, { seed: 3, ex: 'cry', armL: 'face', armR: 'chest' });
        const iv = is('n13') ? walk('ntIvan', A(13) - 10, A(13) + 18, [B([2.4, 4.7]), B(IG)], { seed: 2, ex: 'shock', armLw: 'swing', armRw: 'swing', ry: fIM, stride: 0.9 }) : stand('ntIvan', B(IG), fIM, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
        if (is('n13')) { iv.armR = 'open'; iv.armL = 'open'; }
        if (is('n14', 'n14b')) { m.armL = f % 70 < 35 ? 'face' : 'chest'; m.armR = 'open'; }
        if (is('n15')) { m.armL = 'face'; m.armR = 'face'; m.head = [0, 14, 0]; }
        if (is('n16')) { iv.ex = 'stern'; iv.armR = 'reach'; iv.armL = 'chest'; m.ex = 'sad'; }
        look(iv, IG, MG, 30); return done(); }
      if (is('n17')) {
        const m = walk('ntMikaH', A(17) + 6, Bn(17) - 6, [B([0.0, -1.2]), B([0.05, 0.9]), B([0.2, 3.0]), B(MG)], { seed: 3, ex: 'stern', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: fMI, stride: 0.85 });
        prop('duffelN', 'ntMikaH', 'hand', 1, [0, -0.04, 0.02], { s: 1.0 });
        const iv = stand('ntIvan', B(IG), fIM, { seed: 2, ex: 'warm' }); look(iv, IG, [m.x - X.bahay, m.z], 34);
        return done(); }
      if (is('n18')) { const l = stand('lola', B(LD), 0, { seed: 7, ex: 'stern', armL: 'hips', armR: 'hips' }); l.head = [8, -4, 0]; return done(); }
    }
    if (is('b58')) { walk('ntMikaH', A(58) - 4, Bn(58) + 4, [B([-5.6, 6.0]), B([-2.2, 5.5])], { seed: 3, ex: 'sad', armLw: 'swing', armRw: 'hold', armR: 'hold', stride: 0.8, lin: true }); prop('duffelN', 'ntMikaH', 'hand', 1, [0, -0.04, 0.02], { s: 1.0 }); return done(); }
    if (is('b59', 'b60')) {
      const m = is('b59') ? walk('ntMikaH', A(59) - 10, at(59, 0.8), [B([-1.6, 5.2]), B([0.1, 4.0])], { seed: 3, ex: 'sad', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: 180, stride: 0.8 }) : stand('ntMikaH', B([0.1, 4.0]), 180, { seed: 3, ex: 'cry', armR: 'hold' });
      prop('duffelN', 'ntMikaH', 'hand', 1, [0, -0.04, 0.02], { s: 1.0 });
      if (is('b60')) { const l = stand('lola', B(LD), 0, { seed: 7, ex: 'shock', armL: 'chest', armR: 'open' }); if (f > at(60, 0.5)) { l.ex = 'warm'; l.armR = 'wave'; } }
      return done(); }
    if (is('b61', 'b61b', 'b62')) {
      const hg = is('b62') && f > A(62) + 2;
      const l = stand('lola', B(hg ? [0.02, 1.55] : [-0.15, 1.55]), 90, { seed: 7, ex: 'sad', armL: 'chest', armR: 'open' });
      const m = stand('ntMikaH', B(hg ? [0.42, 1.55] : [0.55, 1.55]), -90, { seed: 3, ex: 'cry', armL: 'chest', armR: 'relax' });
      if (is('b61')) { l.ex = f > at(61, 0.7) ? 'cry' : 'sad'; l.armR = f % 60 < 30 ? 'open' : 'chest'; }
      if (hg) { hug(l, m); l.ex = 'cry'; m.ex = 'cry'; l.head = [-30, 4, 0]; m.head = [30, 8, 0]; }
      return done(); }
    if (is('b71', 'b72', 'b73')) {
      const l = stand('lola', B(is('b73') ? [0.0, 1.55] : LD), is('b73') ? 90 : 0, { seed: 7, ex: 'laugh', armL: 'hips', armR: 'wave' });
      let m;
      if (is('b71')) m = walk('ntMikaC', at(71, 0.55), Bn(71) + 4, [B([-3.0, 5.6]), B([-0.4, 4.6]), B([0.1, 3.9])], { seed: 3, ex: 'warm', armLw: 'swing', armRw: 'swing', ry: 180, stride: 0.85 });
      else if (is('b72')) m = walk('ntMikaC', A(72) + 4, Bn(72), [B([0.1, 3.9]), B([0.3, 2.4]), B([0.42, 1.7])], { seed: 3, ex: 'laugh', armLw: 'swing', armRw: 'swing', ry: -90, stride: 0.85 });
      else { m = stand('ntMikaC', B([0.4, 1.55]), -90, { seed: 3, ex: 'laugh' }); hug(m, l); m.head = [30, 6, 0]; l.head = [-30, 4, 0]; l.ex = 'warm'; }
      if (is('b71')) { l.armR = 'relax'; l.ex = 'smile'; }
      return done(); }
    return done(); }

  // ---------------- THE SCHOOL GATE + THE WALK HOME ----------------
  if (set === 'gate') { const G = at_(X.gate);
    if (is('g4')) {
      const m = walk('ntMikaS', A(4) + 16, Bn(4) - 4, [G([0.2, 4.0]), G([0.2, 1.0]), G([0.1, -1.6])], { seed: 3, ex: 'laugh', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: 180, stride: 0.8 });
      const iv = stand('ntIvan', G([1.0, 4.35]), 200, { seed: 2, ex: 'laugh', armL: 'hold', armR: f % 36 < 18 ? 'wave' : 'open' }); prop('helmetN', 'ntIvan', 'hand', -1, [0, -0.05, 0.08], { s: 1.0 });
      return done(); }
    if (is('g5', 'g6', 'g7', 'g7b')) {
      const m = is('g5') ? walk('ntMikaS', A(5) - 4, at(5, 0.75), [G([0.0, -3.0]), G([-0.1, 0.4]), G(MS)], { seed: 3, ex: 'smile', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: fMSI, stride: 0.8 }) : stand('ntMikaS', G(MS), fMSI, { seed: 3, ex: 'shock', armL: 'open', armR: 'hold' });
      const iv = stand('ntIvan', G(IS), is('g5') && f < at(5, 0.6) ? 180 : fISM, { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' });
      if (is('g5') && f > at(5, 0.75)) { m.ex = 'shock'; }
      if (is('g6')) { m.ex = 'shock'; m.armL = 'open'; }
      if (is('g7')) { iv.ex = f % 80 < 40 ? 'laugh' : 'shy'; iv.armL = 'face'; iv.armR = 'open'; }
      if (is('g7b')) { iv.ex = 'laugh'; iv.armR = 'open'; m.ex = 'laugh'; m.armL = 'chest'; }
      if (!is('g5')) { look(m, MS, IS, 30); look(iv, IS, MS, 30); }
      return done(); }
    if (is('g8')) {
      const p0 = A(8) - 4, p1 = Bn(8) + 6;
      walk('ntMikaS', p0, p1, [G([-1.0, 2.55]), G([-8.0, 2.55])], { seed: 3, ex: 'laugh', armLw: 'down', armRw: 'swing', stride: 0.9, lin: true });
      walk('ntIvan', p0, p1, [G([-1.0, 3.05]), G([-8.0, 3.05])], { seed: 2, ex: 'smile', armLw: 'hold', armRw: 'down', stride: 0.95, lin: true });
      prop('bagN', 'ntIvan', 'hand', -1, [0, 0, 0.04], { s: 0.55 });
      return done(); }
    return done(); }

  // ---------------- IVAN'S HOUSE (front) ----------------
  if (set === 'jhouse') { const J = at_(X.jhouse);
    if (is('j19')) { const iv = stand('ntIvanW', J(IJ), fIJ, { seed: 2, ex: 'smile', armR: 'offer' }); const m = stand('ntMikaS', J(MJ), fMJ, { seed: 3, ex: 'laugh', armL: 'relax', armR: 'reach' }); look(iv, IJ, MJ, 30); look(m, MJ, IJ, 30);
      if (f < at(19, 0.5)) prop('env', 'ntIvanW', 'hand', 1, [0, 0, 0.06], { s: 1.0 }); else { prop('env', 'ntMikaS', 'hand', 1, [0, 0, 0.06], { s: 1.0 }); iv.armR = 'relax'; m.armR = 'chest'; }
      return done(); }
    if (is('j22', 'j23', 'j24', 'j25')) {
      const l = is('j22') ? walk('lola', at(22, 0.5), Bn(22), [J([0.5, 3.0]), J(LJ)], { seed: 7, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: fLJ, stride: 0.7 }) : stand('lola', J(LJ), fLJ, { seed: 7, ex: 'smile', armL: 'chest', armR: 'offer' });
      const m = is('j25') ? walk('ntMikaH', at(25, 0.25), Bn(25), [J(MDJ), J([-0.05, -1.4])], { seed: 3, ex: 'stern', armLw: 'swing', armRw: 'swing', ry: fMDJ, stride: 0.8 }) : stand('ntMikaH', J(MDJ), fMDJ, { seed: 3, ex: 'neutral' });
      if (!is('j25')) { look(m, MDJ, LJ, 30); look(l, LJ, MDJ, 30); }
      if (is('j23')) { l.ex = 'smile'; l.armR = f % 60 < 30 ? 'offer' : 'chest'; }
      if (is('j24')) { m.ex = 'stern'; m.armL = 'open'; }
      if (is('j25')) { l.ex = 'angry'; l.armL = 'hips'; l.armR = 'hips'; }
      return done(); }
    if (is('j46')) { const iv = stand('ntIvanH', J([0.65, 1.7]), 15, { seed: 2, ex: 'laugh', armR: 'holdHi', armL: 'relax' }); iv.head = [0, 16, 0]; prop('phone', 'ntIvanH', 'hand', 1, PH, { s: 1.0 });
      const m = stand('ntMikaN', J([-0.2, -0.15]), 20, { seed: 3, ex: 'sad', armL: 'chest', armR: 'relax' }); look(m, [-0.2, -0.15], [0.65, 1.7], 30); return done(); }
    return done(); }

  // ---------------- IVAN'S ROOM ----------------
  if (set === 'kwarto') { const K = at_(X.kwarto);
    const mk = (c, o = {}) => sit(c, K(KM), 0, KS, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter', ...o });
    const ik = (c, o = {}) => sit(c, K(KI), 0, KS, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter', ...o });
    const phoneM = (c) => prop('phone2', c, 'hand', 1, PH, { s: 1.0 });
    if (is('h1')) { const m = mk('ntMikaN', { ex: f > at(1, 0.5) ? 'cry' : 'sad', armR: 'holdHi' }); m.head = [breath(f, 3)[0] * 0.5, 16, 0]; phoneM('ntMikaN'); return done(); }
    if (is('k20', 'k21')) { const m = mk('ntMikaH', { ry: 10, ex: 'sad', armR: 'holdHi' }); const iv = ik('ntIvanH', { ry: -10, ex: 'warm' }); prop('paper', 'ntMikaH', 'hand', 1, [0, 0.02, 0.06], { rx: 0.9 }); m.armR = 'hold';
      look(m, KM, KI, 40); look(iv, KI, KM, 40); if (is('k21')) { iv.ex = 'laugh'; iv.armL = 'chest'; iv.armR = 'open'; m.ex = 'moved'; } return done(); }
    if (is('k29', 'k30', 'k31')) { const m = mk('ntMikaH', { ry: 12, ex: 'laugh', armR: 'offer' }); const iv = ik('ntIvanH', { ry: -12, ex: 'laugh', armL: 'offer' }); look(m, KM, KI, 40); look(iv, KI, KM, 40);
      if (is('k29')) prop('gift', 'ntMikaH', 'hand', 1, [0, 0, 0.08], { s: 0.55 });
      else { prop('gift', 'ntIvanH', 'hand', 1, [0, 0, 0.08], { s: 0.55 }); iv.armR = 'hold'; prop('giftI', 'ntIvanH', 'hand', -1, [0, 0, 0.08], { s: 0.8 }); m.armR = 'chest'; m.armL = 'chest'; }
      if (is('k31')) { m.ex = 'warm'; iv.ex = 'warm'; sway(m); } return done(); }
    if (is('k32', 'k43', 'k44', 'k45')) { const iv = sit('ntIvanH', K(DC), -90, 0.46, { seed: 2, ex: 'laugh', armR: 'holdHi', armL: 'counter' }); iv.head = [0, 18, 0]; prop('phone', 'ntIvanH', 'hand', 1, PH, { s: 1.0 });
      const m = mk('ntMikaN', { ex: 'sad' }); look(m, KM, DC, 34);
      if (is('k43')) { m.ex = 'neutral'; m.head = [0, 18, 0]; add({ p: 'clothesN2', at: K([-1.45, -1.05], KS), ry: 20, s: 1.0 }); m.armR = 'counter'; }
      if (is('k44')) { m.ex = f > at(44, 0.6) ? 'sad' : 'smile'; m.armR = 'holdHi'; m.head = [0, 16, 0]; phoneM('ntMikaN'); }
      if (is('k45')) { m.ex = 'sleep'; m.head = [0, 22, 0]; iv.ex = 'smile'; }
      return done(); }
    if (is('k33', 'k35', 'k36', 'k37', 'k38', 'k40', 'k47', 'k49', 'k50a', 'k50c', 'k55')) {
      const m = mk('ntMikaN', { ex: 'shock', armR: 'holdHi' }); m.head = [0, 16, 0];
      if (is('k33')) { lie('ntIvanH', K([0.05, -1.18], 0.47), 90, { seed: 2 }); m.ex = 'neutral'; m.head = [0, 14, 0]; phoneM('ntMikaN'); }
      if (is('k35')) { lie('ntIvanH', K([0.05, -1.18], 0.47), 90, { seed: 2 }); m.ex = 'shock'; phoneM('ntMikaN'); }
      if (is('k36')) { const iv = stand('ntIvanH', K(KF), face(KF, KM), { seed: 2, ex: 'angry', armR: 'point', armL: 'holdHi' }); prop('phone2', 'ntIvanH', 'hand', -1, PH, { s: 1.0 }); look(iv, KF, KM, 30); m.ex = 'shock'; m.armR = 'chest'; m.armL = 'chest'; look(m, KM, KF, 40); }
      if (is('k37')) { m.ex = 'sad'; m.armR = 'chest'; m.head = [0, 20, 0]; }
      if (is('k38')) { walk('ntIvanH', A(38) - 4, at(38, 0.4), [K(KF), K([1.2, 0.6]), K([1.9, 1.6])], { seed: 2, ex: 'angry', armLw: 'swing', armRw: 'hold', stride: 0.9 }); if (f > at(38, 0.45)) { m.ex = 'shock'; phoneM('ntMikaN'); } else { m.ex = 'sad'; m.armR = 'chest'; } }
      if (is('k40', 'k49')) { m.ex = 'cry'; m.armL = 'face'; phoneM('ntMikaN'); }
      if (is('k47')) { m.ex = f > at(47, 0.55) ? 'shock' : 'sad'; phoneM('ntMikaN'); }
      if (is('k50a')) { m.c = 'ntMikaH'; m.ex = 'sad'; phoneM('ntMikaH'); }
      if (is('k50c')) { m.ex = 'sad'; phoneM('ntMikaN'); m.head = [0, 22, 0]; }
      if (is('k55')) { m.ex = 'neutral'; phoneM('ntMikaN'); }
      return done(); }
    if (is('k51')) { const iv = stand('ntIvan', K(KF), face(KF, KM), { seed: 2, ex: 'smile', armL: 'hold', armR: f % 40 < 20 ? 'wave' : 'relax' }); prop('helmetN', 'ntIvan', 'hand', -1, [0, -0.05, 0.08], { s: 1.0 }); look(iv, KF, KM, 30);
      const m = mk('ntMikaH', { ex: 'neutral' }); m.head = [0, 10, 0]; add({ p: 'books', at: K([-0.95, -0.55], 0.62), rx: -0.9, ry: 0, s: 1.4 }); return done(); }
    if (is('k52')) { const m = mk('ntMikaH', { ex: 'warm', armR: 'holdHi', armL: 'holdHi' }); m.head = [0, 18, 0]; prop('books', 'ntMikaH', 'hand', 1, [0, 0.02, 0.07], { s: 1.4 }); return done(); }
    if (is('k53', 'k54')) { const iv = ik('ntIvanH', { ry: -14, ex: 'shy', armL: 'open', armR: 'open' }); look(iv, KI, KM, 40);
      const m = mk('ntMikaN', { ry: is('k54') ? -38 : 0, ex: 'sad', armL: 'chest', armR: 'chest' }); m.head = is('k54') ? [-12, 16, 0] : [10, 10, 0];
      if (is('k54')) { iv.ex = 'sad'; iv.armL = 'counter'; iv.armR = 'counter'; } return done(); }
    if (is('k56', 'k57')) {
      if (is('k56')) { const iv = ik('ntIvanH', { ex: f < at(56, 0.4) ? 'sleep' : 'shock' }); iv.head = f < at(56, 0.5) ? [0, 6, 0] : [-30 * Math.sin(f * 0.08), 0, 0]; }
      else { const iv = stand('ntIvanH', K(KF), 0, { seed: 2, ex: 'shock', armL: 'open', armR: 'open' }); iv.ry = 20 * Math.sin(f * 0.07); iv.head = [26 * Math.sin(f * 0.13), 0, 0]; }
      return done(); }
    return done(); }

  // ---------------- THE REGISTRAR ----------------
  if (set === 'reg') { const R = at_(X.reg);
    const m = stand(is('r63') ? 'ntMikaC' : 'ntMikaS', R(RG), 180, { seed: 3, ex: 'smile', armL: 'relax', armR: 'offer' });
    prop(is('r63') ? 'paper' : 'money', m.c, 'hand', 1, [0, 0.02, 0.06], { rx: 0.4 }); if (is('r63') && f > at(63, 0.6)) m.ex = 'laugh';
    return done(); }

  // ---------------- THE GRADUATION ----------------
  if (set === 'hall') { const H3 = at_(X.hall);
    for (const [c, x, z] of [['gF3', -1.5, -2.6], ['gM3', 1.5, -2.6], ['gst3', -2.5, -1.5], ['gst6', 2.5, -1.5], ['gst7', -1.5, -0.4], ['gst8', 1.5, -0.4]]) { const g = sit(c, H3([x, z - 0.02]), 180, 0.46, { seed: x * 7 + z, ex: 'laugh', armL: f % 30 < 15 ? 'clap' : 'open', armR: 'clap' }); }
    const mc = stand('ntMC', H3([HP[0], HP[1] - 0.45], SY), 0, { seed: 9, ex: 'laugh', armL: 'counter', armR: 'open' });
    const iv = stand('ntIvanW', H3(HI_, SY), face(HI_, HM_), { seed: 2, ex: 'laugh', armL: 'relax', armR: 'relax' });
    let m;
    if (is('h26')) { m = walk('ntMikaG', A(26) - 6, A(26) + 46, [H3([3.4, -6.5], SY), H3([1.3, -6.5], SY), H3(HM_, SY)], { seed: 3, ex: 'laugh', armLw: 'swing', armRw: 'swing', ry: 0, stride: 0.75 }); }
    else { m = stand('ntMikaG', H3(HM_, SY), -18, { seed: 3, ex: 'moved', armL: 'chest', armR: 'relax' }); look(iv, HI_, HM_, 34);
      if (f < at(27, 0.35)) { iv.armL = 'reach'; iv.armR = 'reach'; prop('medalN', 'ntIvanW', 'hand', 1, [0, 0, 0.08], { s: 1.0 }); }
      else { prop('medalN', 'ntMikaG', 'neck', 1, MEDAL_ON, {}); m.ex = 'cry'; m.armL = 'relax'; m.armR = f > at(27, 0.6) ? 'face' : 'relax'; iv.ex = 'warm'; } }
    return done(); }

  // ---------------- THE RESTO (inside + outside) ----------------
  if (set === 'cafe') { const C3 = at_(X.cafe), O3 = (p) => C3(p, 0.1);
    if (is('r28')) { sit('gst2', C3(RC), 90, 0.46, { seed: 5, ex: 'smile' }); sit('gst5', C3([2.9, -1.0]), -90, 0.46, { seed: 6, ex: 'laugh' });
      const m = walk('ntMikaR', A(28) - 10, at(28, 0.4), [C3([1.0, -3.9]), C3([0.9, -1.6])], { seed: 3, ex: 'smile', armLw: 'hold', armRw: 'hold', armL: 'offer', armR: 'offer', ry: 0, stride: 0.75 });
      prop('trayR', 'ntMikaR', 'hand', 1, [0, 0.02, 0.1], { s: 1.0 }); return done(); }
    if (is('r50b')) { const m = stand('ntMikaR', C3([0.9, -1.6]), 0, { seed: 3, ex: 'sad', armR: 'holdHi' }); m.head = [0, 18, 0]; prop('phone2', 'ntMikaR', 'hand', 1, PH, { s: 1.0 }); return done(); }
    if (is('r64')) { const b = stand('ntBoss', C3(RB), 60, { seed: 8, ex: 'laugh', armL: 'open', armR: 'offer' }); const m = stand('ntMikaR', C3(RK), -60, { seed: 3, ex: 'shock', armL: 'chest', armR: 'reach' }); look(b, RB, RK, 30); look(m, RK, RB, 30);
      const cw = stand('gst4', C3([1.0, -4.0]), -20, { seed: 4, ex: 'laugh', armL: 'clap', armR: 'clap' });
      if (f < at(64, 0.5)) prop('badgeN', 'ntBoss', 'hand', 1, [0, 0, 0.06], { s: 1.0 }); else { prop('badgeN', 'ntMikaR', 'neck', 1, [0.08, -0.12, 0.13], {}); m.ex = 'laugh'; m.armR = 'chest'; }
      return done(); }
    if (pre('o')) {
      const m = is('o65') ? walk('ntMikaR', A(65) - 4, at(65, 0.45), [O3([-2.1, -0.6]), O3([-2.0, 0.6]), O3(MO)], { seed: 3, ex: 'neutral', armLw: 'swing', armRw: 'swing', ry: fMO, stride: 0.8 })
        : is('o71') ? walk('ntMikaR', A(71) + 6, at(71, 0.55), [O3(MO), O3([-2.4, 1.2]), O3([-5.6, 1.3])], { seed: 3, ex: 'warm', armLw: 'swing', armRw: 'swing', stride: 0.85 })
        : stand('ntMikaR', O3(MO), fMO, { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' });
      const iv = stand('ntIvan', O3(IO), fIO, { seed: 2, ex: 'sad', armL: 'relax', armR: 'offer' }); prop('bouquet', 'ntIvan', 'hand', 1, [0, -0.02, 0.08], { s: 1.0 });
      if (!is('o65', 'o71')) { look(m, MO, IO, 30); look(iv, IO, MO, 30); }
      if (is('o65')) { iv.ex = 'smile'; }
      if (is('o66')) { iv.ex = 'sad'; iv.armL = 'chest'; }
      if (is('o67')) { m.ex = 'warm'; m.armL = 'chest'; }
      if (is('o68')) { m.ex = 'stern'; m.armL = 'open'; }
      if (is('o69')) { iv.ex = 'shy'; iv.armL = 'open'; }
      if (is('o70')) { m.ex = 'smile'; iv.ex = 'sad'; }
      if (is('o71')) { iv.armR = 'relax'; iv.ex = 'sad'; iv.head = [0, 22, 0]; }
      return done(); }
    return done(); }
  return done();
};
