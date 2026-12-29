// "Nasaan Ka Noon, Kuya?": shots, cameras, actors and overlays keyed to timing.js (30 fps). MARCO narrates; JEROME, NANAY, RAMON and the extras talk.
// Sets: bahay (the family house: the wake, the porch in the rain, the dining table), kkalye (the barrio road home from school), hosp (Nanay's hospital room),
// kwarto (Marco's dorm in Manila), kbus (the bus terminal in the rain), site (the construction site), hall (the graduation hall).
// Close-up cameras sit on the face side of whoever talks; the camera only glides (no shake).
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
const TW = (id, a, set, light, c1, c2, s2, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 40)], at: [X[set], 0, 0], span: 12, ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)); return { c: c1, c2, s2, part: 'head', lo: [0, o.dy ?? -0.15, 0], off: [0, 0, 0], dist: lerp(d0, d1, t), up: o.up ?? 0.05, skew: o.skew || 0, mix: o.mix ?? 0.5, fov: o.fov || 40 }; };
  SHOTS_.push(sh); };
const SH2 = (id, a, b, set, light, p0, l0, v0, p1, l1, v1, o = {}) => { const T = at3(X[set]); SH(id, a, set, light, [C(a, T(p0), T(l0), v0), C(b, T(p1 || p0), T(l1 || l0), v1 || v0)], o); };

// ===== places (local [x, z] in each set) =====
// bahay: inside z -5..0 (front wall z 0, doorway x -0.5..0.5); the table T1 centre (-0.4, -2.7) top 0.76; chairs F1/F2 (far, face +z), N1/N2 (near, face -z), HEADc faces +x;
// the aparador (x 3.2, z -3.4, faces -x); the casket (-0.4, -4.05) in the wake; mourners' chairs rows z -2.35 / -1.45; porch z 0..2.6, gate z 3.4, street z 3.6..10
const F1 = [-1.15, -3.45], F2 = [-0.35, -3.45], N1 = [-1.15, -1.95], N2 = [-0.35, -1.95], SHB = 0.48;
const MH = [0.05, 0.55], JH = [0.1, 1.55], JH2 = [0.35, 2.5], JR = [0.55, 3.05];                    // the hook: Marco at the door, Jerome on the porch, then in the rain
const NY = F2, JY = [0.95, -2.0], MTp = [2.15, -1.45], JKn = [1.55, -1.5];                          // the leaving: Nanay at the table, Jerome with his bag, Marco by the wall
const PN = [-0.4, 1.3], PM = [-1.05, 1.25], PR_ = [0.55, 1.5], VAN = [-2.2, 5.4];                   // Tito Ramon's visit on the porch
const APc = [2.55, -3.35], CAB = [2.0, -4.62];                                                     // in front of the aparador; the low cabinet (the tin on top)
const MJ = [0.95, -1.95], JOYp = [0.2, -1.6];                                                    // Marco and Joy by the table (line 25-26)
const RW = [-0.2, -2.9], MW = [-2.05, -1.45], MOURN = [[-2.6, -2.35], [-2.6, -1.45], [1.25, -2.35], [1.8, -2.35], [2.35, -1.45], [1.25, -1.45]];
const RF = [-0.05, -3.25], NURSEp = [1.8, -1.45], MF = [0.35, -1.7], JF = [-0.3, -1.45];          // the showdown: Ramon by the casket, Marco and Jerome come in
// kkalye (the road along z; the school gate arch at z -10)
const MK = [0.32, 0.9], JK = [-0.32, 0.9];
// hosp: the bed (-0.4, -0.72) seat 0.62; the stool by the bed; the window (1.0, -1.72)
const BEDP = [-0.4, -0.72], STL = [0.62, -0.5], NRS = [0.9, 0.6], WIN = [1.2, -1.15];
// kbus: the bench at (-3.0, 0) (seat 0.47, faces +x); Marco runs down the platform
const JB = [-2.85, 0.15], MB = [-2.1, 0.0];
// hall: the stage deck z -8.2..-5.0 (top 1.07), the podium (0, -5.6), the stairs at x 4.0 (bottom z -3.9 .. top z -4.95), chairs face -z (rows from z -2.6)
const POD = [0, -5.15], STG = [0.9, -5.6], EMC = [-1.4, -5.6], JA = [-0.95, -1.5], JOA = [-1.95, -1.5];

const DY = 'day', NT = 'night', HO = 'home', DU = 'dusk', ST = 'storm', HP = 'hosp', WK = 'gloom', HL = 'hall';
const MEM = { mem: true, fx: { sat: 0.55, warm: 0.4, vig: 0.5 } };
// the push after line 3; Jerome stumbles back, catches himself, then stands in the rain
const PUSH = { go: Bn(3) + 2, hit: Bn(3) + 16, stag: Bn(3) + 38, rain: A(4) - 4 };

// ===== shots =====
// HOOK: the wake, the porch, the rain
SH2('h1', 0, at(1, 0.45), 'bahay', WK, [1.5, 1.5, 3.15], [0.05, 1.2, 0.9], 50, [1.35, 1.48, 2.95], [0.05, 1.2, 0.95], 48, { night: true, lampK: 0.8 });
TKC('h1b', at(1, 0.45), 'bahay', WK, 'kyMarcoW', 0, 1, 0.46, 0.4, { deg: 30, night: true, lampK: 0.8 });
TKC('h2', A(2) - 6, 'bahay', WK, 'kyJerome', 180, -1, 0.46, 0.4, { deg: 30, night: true, lampK: 0.8 });
TKC('h3', A(3) - 6, 'bahay', WK, 'kyMarcoW', 0, -1, 0.44, 0.38, { deg: 30, night: true, lampK: 0.8 });
TKC('h3b', at(3, 0.55), 'bahay', WK, 'kyMarcoW', 0, 1, 0.4, 0.36, { deg: 34, night: true, lampK: 0.8 });
SH2('h3c', PUSH.go - 6, PUSH.rain, 'bahay', WK, [1.75, 1.45, 3.2], [0.2, 1.05, 1.5], 54, [1.65, 1.45, 3.15], [0.25, 1.05, 1.8], 52, { night: true, lampK: 0.8 });
TKS('h4', PUSH.rain, 'bahay', WK, 'kyJerome', 200, 0.46, 0.4, { night: true, lampK: 0.8, dy: -0.1 });
TKS('h5', at(5, 0.05), 'bahay', WK, 'kyMarcoW', 15, 0.48, 0.42, { night: true, lampK: 0.8, dy: -0.1 });
SH2('h5b', at(5, 0.4), at(5, 0.78), 'bahay', WK, [-1.6, 1.5, 7.6], [0.3, 1.2, 1.6], 48, [-1.4, 1.5, 7.0], [0.3, 1.2, 1.8], 46, { night: true, lampK: 0.8 });
SH2('h5c', at(5, 0.78), Bn(5) + 20, 'bahay', WK, [0.4, 2.2, 9.2], [0.0, 1.5, 0.0], 50, [0.4, 2.3, 8.6], [0.0, 1.6, 0.0], 48, { night: true, lampK: 0.8 });
// SAGOT KITA, BUNSO: the road home from school (a long time ago, dusk)
SH2('k6', A(6) - 18, at(6, 0.6), 'kkalye', DU, [0.6, 1.25, 4.6], [0.0, 0.9, -3.5], 44, [0.5, 1.2, 3.9], [0.0, 0.85, -1.5], 42);
TW('k6b', at(6, 0.6), 'kkalye', DU, 'kyMarcoK', 'kyJeromeKs', 1, 2.6, 2.3, { fov: 40, dy: -0.25, skew: 20 });
SH2('k7', A(7) - 4, Bn(7) + 4, 'kkalye', DU, [1.5, 1.05, 3.0], [0.0, 0.85, 0.2], 40, [1.3, 1.0, 2.6], [0.0, 0.85, 0.6], 38);
TKC('k8', A(8) - 4, 'kkalye', DU, 'kyMarcoK', -90, 1, 0.36, 0.32, { deg: 34, dy: -0.06 });
TKC('k9', A(9) - 4, 'kkalye', DU, 'kyJeromeKs', 90, -1, 0.42, 0.36, { deg: 34 });
SH2('k9b', at(9, 0.62), Bn(9) + 6, 'kkalye', DU, [0.75, 0.45, 2.0], [0.3, 0.12, 0.95], 36, [0.7, 0.42, 1.85], [0.3, 0.12, 0.95], 32);
SH2('k10', A(10) - 4, Bn(10) + 4, 'kkalye', DU, [0.2, 1.15, 6.6], [0.0, 0.8, 2.0], 42, [0.2, 1.1, 6.0], [0.0, 0.8, 3.4], 40);
// ANG PAG-ALIS: the night Jerome left for Manila
SH2('p11', A(11) - 18, at(11, 0.5), 'bahay', HO, [0.9, 1.65, -0.3], [-0.2, 1.0, -3.0], 54, [0.8, 1.62, -0.5], [-0.2, 1.0, -3.0], 50, { night: true });
TKC('p11b', at(11, 0.5), 'bahay', HO, 'kyNanay', 0, -1, 0.48, 0.42, { deg: 30, night: true });
TKC('p12', A(12) - 4, 'bahay', HO, 'kyJeromeY', face(JY, NY), 1, 0.46, 0.4, { deg: 32, night: true });
TKC('p13', A(13) - 4, 'bahay', HO, 'kyNanay', 0, -1, 0.46, 0.4, { deg: 30, night: true });
TW('p14', A(14) - 10, 'bahay', HO, 'kyJeromeY', 'kyMarcoT', 1, 2.2, 1.9, { fov: 40, dy: -0.3, night: true, skew: 15 });
TKC('p14b', at(14, 0.45), 'bahay', HO, 'kyJeromeY', face(JKn, MTp), 1, 0.44, 0.38, { deg: 34, night: true, dy: -0.1 });
SH2('p15', A(15) - 6, at(15, 0.55), 'bahay', NT, [1.6, 1.5, 7.0], [0.0, 1.1, 1.6], 46, [1.4, 1.5, 6.4], [0.2, 1.1, 2.6], 44, { night: true });
SH2('p15b', at(15, 0.55), Bn(15) + 8, 'bahay', HO, [-0.2, 1.3, -1.2], [-0.45, 0.85, -2.75], 40, [-0.22, 1.25, -1.35], [-0.45, 0.82, -2.75], 36, { night: true });
// ANG TITO: a year later, the shiny van
SH2('t16', A(16) - 30, at(16, 0.55), 'bahay', DY, [2.3, 1.65, 8.2], [-0.8, 1.0, 3.6], 50, [2.0, 1.6, 7.2], [-0.2, 1.0, 2.4], 48);
TKC('t16b', at(16, 0.55), 'bahay', DY, 'kyRamon', face(PR_, PN), 1, 0.5, 0.44, { deg: 30 });
SH2('t17', A(17) - 4, Bn(17) + 4, 'bahay', DY, [1.8, 1.55, 4.3], [-0.25, 1.15, 1.2], 44, [1.6, 1.5, 3.9], [-0.25, 1.15, 1.2], 40);
TKC('t18', A(18) - 4, 'bahay', DY, 'kyRamon', face(PR_, PN), 1, 0.46, 0.4, { deg: 30 });
TKC('t19', A(19) - 4, 'bahay', DY, 'kyNanay', face(PN, PR_), -1, 0.46, 0.4, { deg: 30 });
TKC('t20', A(20) - 4, 'bahay', DY, 'kyRamon', face(PR_, PM), 1, 0.48, 0.42, { deg: 28 });
SH2('t21', A(21) - 6, at(21, 0.5), 'bahay', HO, [0.6, 1.45, -0.6], [-0.35, 0.95, -2.2], 46, [0.5, 1.4, -0.8], [-0.35, 0.95, -2.2], 42, { night: true });
TKS('t21b', at(21, 0.5), 'bahay', HO, 'kyMarcoT', -160, 0.46, 0.4, { night: true, dy: -0.1 });
// ANG PAGLAKI: the dorm in Manila, the tin, Joy
TKS('g22', A(22) - 18, 'kwarto', NT, 'kyMarco', 10, 0.75, 0.62, { night: true, dy: -0.05, fov: 40 });
TKS('g22b', at(22, 0.55), 'kwarto', NT, 'kyMarco', 30, 0.42, 0.38, { night: true, dy: -0.1 });
TKS('g23', A(23) - 4, 'kwarto', NT, 'kyMarco', 30, 0.44, 0.4, { night: true, dy: -0.1 });
SH2('g24', A(24) - 6, at(24, 0.45), 'bahay', DY, [0.9, 1.6, -0.5], [-0.6, 1.0, -3.0], 50, [0.75, 1.55, -0.75], [-0.6, 1.0, -3.0], 46);
SH2('g24b', at(24, 0.45), Bn(24) + 4, 'bahay', DY, [-0.35, 1.3, -1.75], [-0.75, 0.9, -2.95], 40, [-0.4, 1.25, -1.9], [-0.75, 0.88, -2.95], 36);
TKC('g25', A(25) - 4, 'bahay', DY, 'kyJoy', face(JOYp, MJ), 1, 0.46, 0.4, { deg: 30 });
TKC('g26', A(26) - 4, 'bahay', DY, 'kyMarco', face(MJ, JOYp), -1, 0.46, 0.4, { deg: 30 });
// ANG SAKIT NI NANAY: the hospital
SH2('s27', A(27) - 18, at(27, 0.45), 'hosp', HP, [1.4, 1.6, 2.2], [-0.2, 1.0, -0.6], 46, [1.3, 1.55, 1.9], [-0.2, 1.0, -0.6], 42);
TKC('s27b', at(27, 0.45), 'hosp', HP, 'kyNurse', face(NRS, STL), 1, 0.48, 0.42, { deg: 30 });
TKC('s28', A(28) - 6, 'hosp', HP, 'kyMarco', face(STL, NRS), -1, 0.44, 0.4, { deg: 30 });
TKC('s29', A(29) - 4, 'hosp', HP, 'kyNurse', face(NRS, STL), -1, 0.46, 0.4, { deg: 30 });
TKS('s30', A(30) - 4, 'hosp', HP, 'kyMarco', -25, 0.66, 0.56, { dy: -0.08, fov: 36 });
TKS('s31', A(31) - 6, 'hosp', HP, 'kyMarco', 25, 0.44, 0.4, { dy: -0.1 });
SH2('s32', A(32) - 8, at(32, 0.5), 'hosp', HP, [0.9, 1.4, 1.5], [0.05, 0.95, -0.6], 46, [0.8, 1.38, 1.3], [0.05, 0.95, -0.6], 42);
TKC('s32b', at(32, 0.5), 'hosp', HP, 'kyNanayH', face(BEDP, STL), -1, 0.44, 0.4, { deg: 34 });
TKC('s33', A(33) - 4, 'hosp', HP, 'kyMarco', face(STL, BEDP), -1, 0.44, 0.38, { deg: 30 });
TKC('s34', A(34) - 4, 'hosp', HP, 'kyNanayH', face(BEDP, STL), -1, 0.4, 0.36, { deg: 34 });
// ANG LAMAY: Tito Ramon's loud mouth, midnight, the tin, the letter
SH2('w35', A(35) - 18, at(35, 0.45), 'bahay', WK, [-2.0, 1.65, -0.35], [0.7, 1.05, -2.4], 54, [-1.85, 1.62, -0.5], [0.7, 1.05, -2.4], 50, { night: true, lampK: 0.7 });
TKC('w35b', at(35, 0.45), 'bahay', WK, 'kyRamon', 95, -1, 0.42, 0.38, { deg: 30, night: true, lampK: 0.7 });
SH2('w36', A(36) - 6, at(36, 0.55), 'bahay', WK, [0.4, 1.4, -1.0], [2.6, 0.9, -3.4], 46, [0.6, 1.35, -1.3], [2.7, 0.75, -3.4], 42, { night: true, lampK: 0.3 });
SH2('w36b', at(36, 0.55), Bn(36) + 4, 'bahay', WK, [1.15, 1.25, -2.35], [2.4, 0.6, -3.4], 46, [1.2, 1.2, -2.45], [2.4, 0.58, -3.4], 42, { night: true, lampK: 0.3 });
SH2('w37', A(37) - 4, at(37, 0.3), 'bahay', WK, [1.95, 0.85, -2.85], [2.25, 0.05, -3.45], 40, [2.0, 0.78, -2.95], [2.25, 0.05, -3.45], 34, { night: true, lampK: 0.3 });
TKS('w38', A(38) - 4, 'bahay', WK, 'kyMarcoW', -110, 0.44, 0.38, { night: true, lampK: 0.3, dy: -0.06 });
TKS('w39', A(39) - 4, 'bahay', WK, 'kyMarcoW', -95, 0.42, 0.36, { night: true, lampK: 0.3, dy: -0.06 });
SH2('w40', A(40) - 8, at(40, 0.2), 'bahay', WK, [1.95, 0.95, -2.9], [2.3, 0.55, -3.45], 40, [2.0, 0.9, -3.0], [2.3, 0.55, -3.45], 36, { night: true, lampK: 0.3 });
SH2('w41', A(41) - 6, at(41, 0.4), 'site', DY, [2.4, 1.6, 4.2], [-0.4, 1.3, -1.6], 46, [2.1, 1.55, 3.6], [-0.4, 1.4, -1.6], 44, MEM);
SH2('w41b', at(41, 0.4), Bn(41) + 4, 'hosp', HP, [1.3, 1.55, 1.9], [-0.35, 0.95, -0.4], 44, [1.15, 1.5, 1.6], [-0.35, 0.95, -0.4], 40, MEM);
SH2('w42', A(42) - 6, at(42, 0.55), 'bahay', DY, [0.45, 1.6, 8.4], [0.45, 1.2, 4.4], 50, [0.45, 1.58, 8.0], [0.45, 1.2, 4.4], 46, MEM);
TKS('w42b', at(42, 0.55), 'bahay', WK, 'kyMarcoW', -100, 0.44, 0.38, { night: true, lampK: 0.3, dy: -0.06 });
// ANG PAGHAHANAP: the terminal in the rain
SH2('r43', A(43) - 30, A(44) - 4, 'kbus', ST, [-1.4, 1.5, 5.8], [-2.4, 1.1, -1.0], 46, [-1.5, 1.45, 4.4], [-2.6, 1.0, 0.0], 44, { night: true });
TKC('r44', A(44) - 4, 'kbus', ST, 'kyJeromeC', 90, -1, 0.46, 0.4, { deg: 34, night: true, dy: -0.08 });
SH2('r44b', at(44, 0.75), A(45) - 2, 'kbus', ST, [-1.75, 0.8, -1.15], [-2.65, 0.32, -0.05], 44, [-1.8, 0.75, -1.05], [-2.65, 0.32, -0.05], 40, { night: true });
TKC('r45', A(45) - 2, 'kbus', ST, 'kyMarcoC', -90, 1, 0.44, 0.38, { deg: 32, night: true });
TKC('r46', A(46) - 4, 'kbus', ST, 'kyJeromeC', 90, -1, 0.44, 0.38, { deg: 32, night: true, dy: -0.08 });
SH2('r47', A(47) - 4, A(48) - 4, 'kbus', ST, [-1.0, 1.35, 1.8], [-2.5, 0.95, 0.0], 46, [-1.1, 1.32, 1.6], [-2.5, 0.95, 0.0], 42, { night: true });
TKC('r48', A(48) - 4, 'kbus', ST, 'kyMarcoC', -90, 1, 0.4, 0.34, { deg: 34, night: true, dy: -0.04 });
TKC('r49', A(49) - 4, 'kbus', ST, 'kyJeromeC', 90, -1, 0.44, 0.38, { deg: 40, night: true, dy: -0.08 });
SH2('r49b', at(49, 0.7), A(50) - 18, 'kbus', DU, [-0.2, 1.7, 3.6], [-2.6, 0.9, 0.0], 46, [-0.5, 1.8, 3.2], [-2.6, 1.0, 0.0], 44);
// ANG HARAPAN: the last day of the wake
SH2('f50', A(50) - 18, at(50, 0.45), 'bahay', WK, [0.7, 1.6, -0.2], [-0.2, 1.1, -3.4], 52, [0.6, 1.58, -0.45], [-0.2, 1.1, -3.4], 48, { lampK: 0.8 });
TKC('f50b', at(50, 0.45), 'bahay', WK, 'kyRamon', 0, 1, 0.48, 0.42, { deg: 28, lampK: 0.8 });
SH2('f51', A(51) - 30, Bn(51) + 6, 'bahay', WK, [-1.0, 1.6, -3.6], [0.0, 1.2, -0.6], 48, [-1.0, 1.6, -3.4], [0.1, 1.2, -1.0], 46, { lampK: 0.8 });
TKC('f52', A(52) - 4, 'bahay', WK, 'kyRamon', face(RF, MF), 1, 0.46, 0.4, { deg: 28, lampK: 0.8 });
TKC('f53', A(53) - 4, 'bahay', WK, 'kyMarcoW', face(MF, RF), -1, 0.46, 0.4, { deg: 30, lampK: 0.8 });
TKC('f54', A(54) - 4, 'bahay', WK, 'kyMarcoW', face(MF, RF), 1, 0.44, 0.38, { deg: 28, lampK: 0.8 });
TKC('f55', A(55) - 6, 'bahay', WK, 'kyNurse', face(NURSEp, RF), 1, 0.48, 0.42, { deg: 30, lampK: 0.8 });
TKC('f56', A(56) - 4, 'bahay', WK, 'kyRamon', face(RF, MF), -1, 0.44, 0.38, { deg: 30, lampK: 0.8 });
SH2('f57', A(57) - 6, at(57, 0.45), 'bahay', WK, [-1.2, 1.6, -3.7], [0.2, 1.2, -0.4], 48, [-1.1, 1.6, -3.5], [0.2, 1.2, 0.4], 46, { lampK: 0.8 });
SH2('f57b', at(57, 0.45), Bn(57) + 6, 'bahay', DY, [1.0, 1.8, 10.5], [-1.0, 1.1, 4.2], 54, [0.8, 1.75, 10.0], [-1.6, 1.1, 4.6], 52);
// ANG PANGAKO: the graduation, the site, the house
SH2('e58', A(58) - 18, at(58, 0.5), 'hall', HL, [0.6, 2.2, 3.6], [0.4, 1.5, -5.4], 50, [0.5, 2.1, 2.6], [0.4, 1.5, -5.4], 46);
TKC('e58b', at(58, 0.5), 'hall', HL, 'kyEmcee', 20, 1, 0.48, 0.42, { deg: 26 });
TKS('e59', A(59) - 6, 'hall', HL, 'kyMarcoG', 0, 0.48, 0.42, { dy: -0.1 });
TKC('e59b', at(59, 0.62), 'hall', HL, 'kyJeromeE', 180, 1, 0.48, 0.42, { deg: 24 });
SH2('e59c', at(59, 0.82), A(60) - 6, 'hall', HL, [1.2, 2.1, 0.4], [3.2, 1.6, -4.8], 48, [1.4, 2.1, 0.0], [3.0, 1.7, -5.0], 46);
TW('e60', A(60) - 6, 'hall', HL, 'kyJeromeE', 'kyMarcoG', 1, 2.2, 1.9, { fov: 40, dy: -0.25, skew: -10 });
SH2('e61', A(61) - 18, at(61, 0.55), 'site', DY, [1.6, 1.6, 5.4], [-0.6, 1.4, -1.0], 46, [1.4, 1.55, 4.6], [-0.6, 1.4, -1.0], 44);
SH2('e61b', at(61, 0.55), Bn(61) + 4, 'site', DY, [0.4, 1.62, 6.6], [-2.3, 1.62, 1.5], 34, [0.3, 1.62, 6.2], [-2.3, 1.62, 1.5], 32);
SH2('e62', A(62) - 6, at(62, 0.55), 'bahay', DY, [1.8, 1.7, 7.4], [0.0, 1.4, 0.4], 46, [1.5, 1.65, 6.6], [0.0, 1.4, 0.4], 42);
SH2('e62b', at(62, 0.55), Bn(62) + 4, 'bahay', DY, [0.95, 1.5, 1.25], [0.85, 1.42, 0.05], 36, [0.92, 1.48, 1.05], [0.85, 1.42, 0.05], 32);
TKC('e63', A(63) - 6, 'bahay', DY, 'kyJeromeE', 90, -1, 0.46, 0.4, { deg: 30 });
TKC('e64', A(64) - 4, 'bahay', DY, 'kyMarco', -90, 1, 0.46, 0.4, { deg: 30 });
TKS('e65', A(65) - 8, 'bahay', DY, 'kyMarco', 0, 0.46, 0.38, { dy: -0.12, up: 0.0 });

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
SHOTS.forEach((s) => { if (!s.track && s.cam.length === 2) s.cam[1].f = Math.max(s.cam[1].f, s.b); });

const IR = [6, 11, 16, 22, 27, 35, 43, 50, 58];
export const TRANSITIONS = [...IR.map((n) => [A(n) - 18, 'iris']), [A(41) - 6, 'iris'], [A(42) - 6, 'iris'], [at(42, 0.55), 'iris'], [A(61) - 18, 'iris'], [A(62) - 6, 'iris']].sort((a, b) => a[0] - b[0]);
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (one at a time) =====
export const OVERLAYS = [
  { a: at(5, 0.8), b: Bn(5) + 18, k: 'kkYear', text: 'NASAAN KA NOON, KUYA?', sub: 'isang kwento ng Dams Studio', px: 62, subPx: 28, subDy: 56, y: 330 },
  { a: A(6) - 8, b: at(6, 0.4), k: 'chip', text: 'NOONG BATA PA KAMI', col: '#ffd88a', y: 200 },
  { a: at(8, 0.1), b: at(8, 0.7), k: 'name', name: 'MARCO', sub: 'ang bunso', col: '#2f6ab8', y: 1640 },
  { a: A(9) + 2, b: at(9, 0.55), k: 'name', name: 'KUYA JEROME', sub: 'siyam na taon ang tanda', col: '#b8402a', y: 1640 },
  { a: at(11, 0.55), b: Bn(11), k: 'name', name: 'NANAY ISING', sub: 'labandera', col: '#7a5aa0', y: 1640 },
  { a: A(16) - 26, b: A(16) + 30, k: 'chip', text: 'MAKALIPAS ANG ISANG TAON', col: '#ffd88a', y: 200 },
  { a: at(16, 0.6), b: Bn(16), k: 'name', name: 'TITO RAMON', sub: 'pinsan ni Tatay, may hardware', col: '#8a6a2a', y: 1640 },
  { a: A(22) - 14, b: at(22, 0.45), k: 'chip', text: 'MAKALIPAS ANG LIMANG TAON', col: '#ffd88a', y: 200 },
  { a: A(23) - 2, b: Bn(23) + 4, k: 'kkCall', name: 'Tito Ramon', col: '#8a6a2a', y: 230 },
  { a: at(25, 0.1), b: at(25, 0.6), k: 'name', name: 'JOY', sub: 'nobya ni Marco', col: '#e888a4', y: 1640 },
  { a: A(31) - 2, b: Bn(31) + 4, k: 'kkCall', name: 'Tito Ramon', col: '#8a6a2a', y: 230 },
  { a: at(37, 0.3), b: Bn(38) + 6, k: 'hrList', title: 'PADALA', sub: 'Para kay: Ising Dela Cruz', band: '#7a1e2e', rowH: 92, rows: [['Mula kay', 'Jerome Dela Cruz', 'P6,000'], ['Mula kay', 'Jerome Dela Cruz', 'P6,000'], ['Mula kay', 'Jerome Dela Cruz', 'P6,000'], ['Mula kay', 'Jerome Dela Cruz', 'P6,000'], ['...', 'buwan-buwan', '8 taon'], ['Para sa:', 'tuition ni Marco', '']] },
  { a: at(40, 0.2), b: Bn(40) + 6, k: 'kwNote', lines: ['Anak,', 'kung binabasa mo ito,', 'wala na ako.', 'Ipinangako ko sa kuya mo', 'na hindi ko sasabihin.', 'Pero hindi ko kayang', 'umalis nang galit ka sa kanya.'], sign: '— Nanay', bills: false },
  { a: A(58) - 14, b: at(58, 0.4), k: 'chip', text: 'ISANG TAON MAKALIPAS', col: '#ffd88a', y: 200 },
  { a: at(65, 0.9), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const wake = pre('h') || pre('w') && !is('w41', 'w41b', 'w42') || pre('f') && !is('f57b');
  const vanX = is('t16') ? lerp(-16, VAN[0], ss(win(f, A(16) - 30, A(16) + 10))) : VAN[0];
  const pk = { parol: false, xl: false, noTree: true, boxOut: true, door: 1, gate: pre('t') || is('p15', 'h5b', 'h5c', 'f57b', 'w42') ? 1 : 0, plates: false, food: false, feast: false, wake,
    van: pre('t') || is('w42') ? [vanX, VAN[1]] : is('f57b') ? [lerp(VAN[0], -18, ss(win(f, at(57, 0.7), Bn(57) + 6))), VAN[1]] : null, ap: is('w36b', 'w37', 'w38', 'w39', 'w40', 'w42b') || is('w36') && f > at(36, 0.4) ? 1 : 0 };
  const ps = { line: false, bench: false };
  const bg = { smoke: false, grill: true, open: true, jar: true, plate: false, oath: false, gard: false, resto: false, kitJar: false };
  const mv = { pillow: true, bake: true, t1cups: false, t1ens: false };
  const sb = { sun: false, sabay: false, flip: null, spill: false, car: null, stall: false };
  const kk = { bubbles: false, labaNight: false, flood: false, bus: [0, 0], radiosOn: false, bits: false, pandesal: false, candleLit: false, pansit: false, adobo: false, noteT: false, puddle: false,
    noChair: false, flat: false, noRinse: false, basket: false, officeNight: false };
  const hr = { talyer: 'old', board: false, bike: null, spin: 0.03 };
  let rain = 0, rainX = X[set] || 0, rainZ = 5.3;
  if (pre('h')) { rain = 1; rainX = X.bahay; rainZ = 7.2; }
  if (set === 'kbus' && !is('r49b')) { rain = is('r49') ? 1 - 0.7 * ss(win(f, at(49, 0.4), Bn(49))) : 1; rainX = X.kbus - 11.4; rainZ = -2; }
  if (is('r49b')) { rain = 0.3 * (1 - ss(win(f, S.a, S.a + 40))); rainX = X.kbus - 11.4; rainZ = -2; }
  return { rain, rainX, rainZ, kwDay: false, wind: rain ? 0.4 : 0.1, kw: {}, sb, f, kk, hr,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: 0 },
    pw, pk, lp: null, ub, mv, mr, ps, bg, ky: { sign: set === 'site' && pre('e'), stool: set === 'hosp' },
    lampK: S.lampK ?? (nt ? 1.1 : S.light === DU ? 0.9 : 0.5) }; };

// ===== actors =====
// lip-sync: dialogue only (narration and Nanay's letter have no mouth)
const SPK = { 1: 'marco', 3: 'marco', 26: 'marco', 28: 'marco', 33: 'marco', 37: 'marco', 38: 'marco', 43: 'marco', 45: 'marco', 48: 'marco', 51: 'marco', 53: 'marco', 54: 'marco', 59: 'marco', 64: 'marco', 65: 'marco',
  2: 'jerome', 4: 'jerome', 9: 'jeromeK', 12: 'jerome', 14: 'jerome', 44: 'jerome', 46: 'jerome', 47: 'jerome', 49: 'jerome', 60: 'jerome', 63: 'jerome',
  11: 'nanay', 13: 'nanay', 19: 'nanay', 32: 'nanay', 34: 'nanay',
  16: 'ramon', 18: 'ramon', 20: 'ramon', 35: 'ramon', 50: 'ramon', 52: 'ramon', 56: 'ramon',
  8: 'kyMarcoK', 25: 'kyJoy', 27: 'kyNurse', 29: 'kyNurse', 55: 'kyNurse', 58: 'kyEmcee' };
const base = (c) => (c.startsWith('kyMarcoK') ? 'kyMarcoK' : c.startsWith('kyJeromeK') ? 'jeromeK' : c.startsWith('kyMarco') ? 'marco' : c.startsWith('kyJerome') ? 'jerome' : c.startsWith('kyNanay') ? 'nanay' : c === 'kyRamon' ? 'ramon' : c);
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
  const tremble = (o, k = 1) => { o.head = [o.head[0] + 1.5 * k * Math.sin(f * 0.9), o.head[1] + 1.2 * k * Math.sin(f * 1.3), o.head[2]]; return o; };
  const work = (o, k = 1) => { const w = f * 0.2 + (o.seed || 0); o.armR = [0.95 + 0.15 * k * Math.sin(w), 0.1, 0.55 + 0.35 * k * Math.sin(w + 1.1)]; o.armL = [0.8 + 0.1 * k * Math.sin(w * 0.7 + 2), 0.12, 0.5 + 0.2 * Math.sin(w * 0.6)]; return o; };
  const fold = (o) => { const w = f * 0.09 + (o.seed || 0); o.armR = [0.75 + 0.2 * Math.sin(w), 0.12, 0.45 + 0.3 * Math.sin(w + 0.9)]; o.armL = [0.75 + 0.2 * Math.sin(w + 3.1), 0.12, 0.45 + 0.3 * Math.sin(w + 4.0)]; return o; };
  const B3 = at_(X.bahay);
  const mourners = (gloomDay) => { const who = ['kkCr2', 'kkCr3', 'kkM1', 'kkM2', 'kkCl2', 'kkTatay'];
    MOURN.forEach((p, i) => { if (gloomDay && i === 4) return; const o = sit(who[i], B3(p), p[0] < 0 ? 25 : -25, SHB, { seed: 20 + i, ex: 'sad' }); o.head = [o.head[0], 8 + o.head[1], o.head[2]]; if ((f + i * 70) % 260 < 60) o.head[0] += i % 2 ? 12 : -12; }); };

  // ======================= THE HOUSE (bahay) =======================
  if (set === 'bahay') {
    // ---- the hook: the wake inside, Marco at the door, Jerome on the porch in the rain ----
    if (pre('h')) { mourners(false);
      const r = stand('kyRamon', B3([-1.0, -0.95]), 20, { seed: 9, ex: 'grin', armL: 'hips', armR: 'relax' }); look(r, [-1.0, -0.95], MH, 40);
      const pushing = f >= PUSH.go && f < PUSH.stag;
      const mp = f < PUSH.go ? MH : f < PUSH.hit ? null : f < PUSH.stag + 24 ? [0.1, 1.05] : null;
      let m;
      if (f < PUSH.go) m = stand('kyMarcoW', B3(MH), 0, { seed: 2, ex: 'angry', armL: 'relax', armR: 'relax' });
      else if (f < PUSH.hit) m = walk('kyMarcoW', PUSH.go, PUSH.hit, [B3(MH), B3([0.1, 1.05])], { seed: 2, ex: 'angry', armLw: 'reach', armRw: 'reach', stride: 0.6, lin: true });
      else if (f < PUSH.stag + 24) m = stand('kyMarcoW', B3([0.1, 1.05]), 0, { seed: 2, ex: 'angry', armL: f < PUSH.hit + 8 ? 'reach' : 'relax', armR: f < PUSH.hit + 8 ? 'reach' : 'relax' });
      else m = walk('kyMarcoW', PUSH.stag + 24, PUSH.rain + 20, [B3([0.1, 1.05]), B3(MH)], { seed: 2, ex: 'cry', ry: 0, armLw: undefined, armRw: undefined, stride: 0.6 });
      if (m.moving && f > PUSH.stag) m.ry = 180 + 0 * m.ry; if (!m.moving && f > PUSH.stag + 24) m.ry = 0;
      if (is('h1')) { m.armR = f > at(1, 0.2) ? 'point' : 'relax'; tremble(m, 0.4); } if (is('h1b')) { m.armR = 'relax'; m.armL = 'relax'; tremble(m, 0.5); }
      if (is('h3', 'h3b')) { m.ex = f < at(3, 0.7) ? 'angry' : 'cry'; m.armR = f % 70 < 36 ? 'chest' : 'open'; m.armL = 'relax'; tremble(m, 0.6); }
      if (pre('h4') || pre('h5')) { m.ex = 'cry'; m.armL = 'face'; if (is('h5')) { m.ex = 'sad'; m.armL = 'relax'; m.head = [0, 10, 0]; } }
      // Jerome: soaked; takes the push, stumbles to the edge of the porch, then stands in the rain
      let j;
      if (f < PUSH.hit) j = stand('kyJerome', B3(JH), 180, { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' });
      else if (f < PUSH.stag) { const k = ss(win(f, PUSH.hit, PUSH.stag)); j = stand('kyJerome', B3([lerp(JH[0], JH2[0], k), lerp(JH[1], JH2[1], k)]), 180 - 10 * k, { seed: 4, ex: 'shock', armL: 'open', armR: 'open', lean: -0.18 * Math.sin(Math.PI * k) }); j.head = [0, -12 * Math.sin(Math.PI * k), 6 * Math.sin(Math.PI * k)]; }
      else if (f < PUSH.rain) j = walk('kyJerome', PUSH.stag + 6, PUSH.rain, [B3(JH2), B3(JR)], { seed: 4, ex: 'sad', ry: face(JR, MH), stride: 0.55 });
      else if (is('h5b', 'h5c')) j = walk('kyJerome', at(5, 0.42), Bn(5) + 18, [B3(JR), B3([0.15, 3.45]), B3([0.35, 5.0]), B3([7.0, 5.3])], { seed: 4, ex: 'sad', armLw: undefined, armRw: undefined, stride: 0.75 });
      else j = stand('kyJerome', B3(JR), face(JR, MH), { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (!j.moving && f < PUSH.hit) { look(j, JH, MH, 30); j.head[1] += 12; }
      if (is('h2')) { j.ex = 'sad'; j.armR = 'chest'; j.head[1] = 4; }
      if (is('h3', 'h3b')) { j.ex = 'sad'; j.head[1] = 16; }
      if (is('h4')) { j.ex = 'cry'; j.head = [0, 14, 0]; }
      if (is('h5') && !j.moving) { j.ex = 'sad'; }
      return done(); }

    // ---- the night Jerome left ----
    if (pre('p')) {
      if (is('p15')) { // the gate at night: Jerome walks away, Nanay and Marco at the door
        const n = stand('kyNanay', B3([-0.35, 0.45]), 10, { seed: 3, ex: 'cry', armL: 'chest', armR: f % 80 < 40 ? 'wave' : 'relax' });
        const m = stand('kyMarcoT', B3([0.4, 0.6]), 0, { seed: 6, ex: 'sad', armR: 'wave', armL: 'relax' });
        const j = walk('kyJeromeY', A(15) - 6, at(15, 0.55), [B3([0.1, 1.2]), B3([0.1, 3.45]), B3([0.4, 5.0]), B3([6.5, 5.3])], { seed: 4, ex: 'sad', armLw: undefined, armRw: 'hold', stride: 0.8 });
        prop('bagJ', 'kyJeromeY', 'hand', 1, [0, -0.08, 0.02], { s: 1.0 }); look(n, [-0.35, 0.45], [j.x - X.bahay, j.z], 40); look(m, [0.4, 0.6], [j.x - X.bahay, j.z], 40);
        if (j.x - X.bahay > 3) { j.ry = 90; } return done(); }
      if (is('p15b')) { const n = sit('kyNanay', B3(F2), 0, SHB, { seed: 3, ex: 'sad', armL: 'counter', armR: 'lap' }); n.head = [-16, 22, 0];
        const m = sit('kyMarcoT', B3(F1), 20, SHB, { seed: 6, ex: 'sad', armL: 'lap', armR: 'counter' }); m.head = [-18, 14, 0];
        add({ p: 'phoneM', at: B3([-0.75, -2.85], 0.79), rx: -Math.PI / 2, ry: 20, s: 1.0 }); return done(); }
      const n = sit('kyNanay', B3(NY), 0, SHB, { seed: 3, ex: 'sad' }); fold(n); prop('shirtW', 'kyNanay', 'hand', 1, [0, -0.01, 0.06], { s: 0.9 });
      add({ p: 'labaB', at: B3([-1.05, -2.85], 0.79), s: 0.85 });
      const kneel = f >= A(14) - 4;
      const j = !kneel ? stand('kyJeromeY', B3(JY), face(JY, NY), { seed: 4, ex: 'sad', armL: 'relax', armR: 'hold' })
        : f < A(14) + 20 ? walk('kyJeromeY', A(14) - 4, A(14) + 20, [B3(JY), B3(JKn)], { seed: 4, ex: 'smile', armLw: undefined, armRw: 'hold', stride: 0.6, ry: face(JKn, MTp) })
          : stand('kyJeromeY', B3(JKn), face(JKn, MTp), { seed: 4, ex: 'smile', mode: 'kneel', kneel: 1, armL: 'reach', armR: 'relax' });
      if (!kneel || f < A(14) + 20) prop('bagJ', 'kyJeromeY', 'hand', 1, [0, -0.08, 0.02], { s: 1.0 }); else add({ p: 'bagJ', at: B3([1.3, -1.75], 0.12), ry: 30, s: 1.0 });
      if (!j.moving) look(j, kneel ? JKn : JY, kneel ? MTp : NY, 30);
      const m = stand('kyMarcoT', B3(MTp), face(MTp, JY), { seed: 6, ex: 'sad', armL: 'relax', armR: 'relax' }); look(m, MTp, kneel ? JKn : JY, 30);
      look(n, NY, JY, 34);
      if (is('p11', 'p11b')) { n.ex = 'sad'; fold(n); }
      if (is('p12')) { j.armR = 'open'; j.ex = 'neutral'; n.ex = 'sad'; }
      if (is('p13')) { n.ex = 'cry'; n.armL = 'chest'; n.armR = 'lap'; L.splice(L.findIndex((o) => o.p === 'shirtW'), 1); j.ex = 'sad'; }
      if (is('p14', 'p14b')) { n.ex = 'cry'; n.armR = 'lap'; n.armL = 'chest'; L.splice(L.findIndex((o) => o.p === 'shirtW'), 1); m.ex = f > at(14, 0.6) ? 'smile' : 'sad'; if (!j.moving) { j.ex = 'smile'; j.armL = 'reach'; j.armR = f > at(14, 0.5) ? 'point' : 'relax'; } }
      return done(); }

    // ---- a year later: Tito Ramon's first visit ----
    if (pre('t')) {
      if (pre('t21')) { // the tuition, every month
        const m = sit('kyMarcoT', B3(N2), 180, SHB, { seed: 6, ex: 'neutral', armL: 'counter', armR: 'counter' }); work(m, 0.4); m.head = [-20, 0, 0];
        add({ p: 'ledger', at: B3([-0.35, -2.4], 0.79), rx: -Math.PI / 2, ry: 180, s: 1.2 });
        const n = stand('kyNanay', B3([0.45, -2.35]), face([0.45, -2.35], N2), { seed: 3, ex: 'smile', armL: 'relax', armR: f < at(21, 0.6) ? 'offer' : 'relax' }); look(n, [0.45, -2.35], N2, 40);
        if (f < at(21, 0.6)) prop('envL', 'kyNanay', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 }); else add({ p: 'envL', at: B3([-0.05, -2.45], 0.79), ry: 70, s: 1.0 });
        if (is('t21b')) { m.ex = f > at(21, 0.7) ? 'smile' : 'neutral'; m.head = [-8, 10, 0]; }
        return done(); }
      const n = stand('kyNanay', B3(PN), face(PN, PR_), { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' });
      const m = stand('kyMarcoT', B3(PM), face(PM, PR_), { seed: 6, ex: 'neutral', armL: 'relax', armR: 'relax' });
      const inR = A(16) + 6, inB = at(16, 0.55);
      const r = f < inR ? null : f < inB ? walk('kyRamon', inR, inB, [B3([VAN[0] + 1.6, VAN[1] - 1.0]), B3([0.25, 3.7]), B3(PR_)], { seed: 9, ex: 'grin', armLw: 'carry', armRw: 'carry', stride: 0.75, ry: face(PR_, PN) })
        : stand('kyRamon', B3(PR_), face(PR_, PN), { seed: 9, ex: 'grin', armL: 'carry', armR: 'carry' });
      const handed = f > at(17, 0.45);
      if (r) { if (!handed) prop('grocR', 'kyRamon', 'hand', 1, [-0.12, -0.12, 0.14], { s: 0.8 }); else { add({ p: 'grocR', at: B3([-0.05, 0.55], 0.0), ry: 10, s: 0.8 }); r.armL = 'relax'; r.armR = 'relax'; } }
      if (r && !r.moving) look(r, PR_, is('t20') ? PM : PN, 34);
      look(n, PN, r ? [r.x - X.bahay, r.z] : [0.3, 4], 40); look(m, PM, r ? [r.x - X.bahay, r.z] : [0.3, 4], 40);
      if (is('t16', 't16b') && r) { r.ex = 'laugh'; if (f > at(16, 0.6)) { r.armR = handed ? 'wave' : r.armR; } n.ex = 'shock'; m.ex = 'shock'; }
      if (is('t17')) { r.ex = 'grin'; n.ex = 'smile'; m.ex = 'smile'; }
      if (is('t18')) { r.ex = 'sad'; r.armR = 'chest'; n.ex = 'shock'; m.ex = 'sad'; }
      if (is('t19')) { n.ex = 'stern'; n.armL = 'hips'; r.ex = 'grin'; m.ex = 'sad'; }
      if (is('t20')) { r.ex = 'grin'; r.armR = 'open'; if (f > at(20, 0.5)) { r.armR = 'reach'; } m.ex = 'sad'; m.head = [m.head[0], 10, 0]; n.ex = 'stern'; }
      return done(); }

    // ---- home from Manila: the tin, Joy ----
    if (pre('g')) {
      const tinOnTable = B3([-0.75, -2.85], 0.785);
      const n = stand('kyNanayO', B3([-0.75, -3.3]), 0, { seed: 3, ex: 'neutral', armL: 'offer', armR: 'offer' }); n.head = [-26, 0, 0];
      add({ p: 'tinC', at: tinOnTable, s: 1.0 });
      if (f < at(24, 0.7)) prop('letterP', 'kyNanayO', 'hand', 1, [0, 0.02, 0.07], { rx: -1.2, s: 0.7 });
      if (is('g24') && f > at(24, 0.3)) { n.head = [-4, 30, 0]; n.ex = 'shock'; n.armL = 'reach'; n.armR = 'relax'; }
      const mIn = is('g24');
      const m = mIn ? walk('kyMarco', A(24) - 6, at(24, 0.45), [B3([0, 0.6]), B3([0.1, -1.0]), B3(MJ)], { seed: 2, ex: 'smile', armLw: undefined, armRw: 'hold', stride: 0.8, ry: face(MJ, [-0.75, -3.0]) })
        : stand('kyMarco', B3(MJ), face(MJ, is('g25', 'g26') ? JOYp : [-0.75, -3.0]), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' });
      if (mIn) prop('bagJ', 'kyMarco', 'hand', 1, [0, -0.08, 0.02], { s: 1.0 });
      if (!m.moving) look(m, MJ, is('g25') ? JOYp : [-0.75, -2.85], 34);
      if (is('g25', 'g26')) { n.armL = n.armR = 'relax'; n.head = [-6, 20, 0]; n.ex = 'sad'; n.x = X.bahay + 1.9; n.z = -4.3; n.ry = -30; look(n, [1.9, -4.3], MJ, 40);
        const j = stand('kyJoy', B3(JOYp), face(JOYp, MJ), { seed: 8, ex: 'smile', armL: 'relax', armR: 'relax' }); look(j, JOYp, MJ, 30);
        if (is('g25')) { j.armR = f < at(25, 0.55) ? 'point' : 'open'; j.ex = 'laugh'; if (f < at(25, 0.5)) look(j, JOYp, [-0.75, -2.85], 30); }
        if (is('g26')) { m.ex = 'smile'; m.armR = 'open'; m.armL = 'open'; j.ex = 'smile'; } }
      return done(); }

    // ---- the wake at night: Ramon's loud mouth; midnight: the tin, the receipts, the letter ----
    if (pre('w')) {
      if (is('w42')) { // memory: Ramon at the gate spreading the lie
        const r = stand('kyRamon', B3([0.4, 4.2]), 0, { seed: 9, ex: 'grin', armL: 'hips', armR: f % 70 < 35 ? 'point' : 'open' }); look(r, [0.4, 4.2], f % 140 < 70 ? [-0.45, 4.6] : [1.3, 4.7], 40);
        const a = stand('kkCr2', B3([-0.45, 4.6]), face([-0.45, 4.6], [0.4, 4.2]), { seed: 21, ex: 'shock', armL: 'mouth', armR: 'relax' }); look(a, [-0.45, 4.6], [0.4, 4.2], 30);
        const b = stand('kkCr3', B3([1.3, 4.7]), face([1.3, 4.7], [0.4, 4.2]), { seed: 22, ex: 'stern', armL: 'cross', armR: 'cross' }); look(b, [1.3, 4.7], [0.4, 4.2], 30);
        if (f % 90 < 45) r.head = [r.head[0] - 20, 4, 0];
        return done(); }
      if (is('w35', 'w35b')) { mourners(false);
        const r = stand('kyRamon', B3([-0.5, -2.0]), 95, { seed: 9, ex: 'grin', armL: 'hips', armR: f % 60 < 30 ? 'point' : 'open' }); look(r, [-0.5, -2.0], [1.25, -2.35], 40);
        const m = sit('kyMarcoW', B3([2.35, -2.35]), -35, SHB, { seed: 2, ex: 'sad', armL: 'lap', armR: 'lap' }); m.head = [0, 22, 0];
        if (is('w35b')) r.ex = 'laugh'; return done(); }
      // midnight: Marco alone; the aparador, the tin
      if (is('w36')) { const k = f > at(36, 0.4);
        const m = !k ? walk('kyMarcoW', A(36) - 6, at(36, 0.4), [B3([0.4, -1.0]), B3([0.4, -2.95]), B3([2.0, -3.05]), B3(APc)], { seed: 2, ex: 'sad', armLw: undefined, armRw: undefined, stride: 0.6, ry: 90 }) : stand('kyMarcoW', B3(APc), 90, { seed: 2, ex: 'sad', mode: 'kneel', kneel: 1, armL: 'reach', armR: 'reach' });
        if (k) m.head = [0, 18, 0]; return done(); }
      const MKN = [2.5, -3.4], TIN = [2.05, -3.4];
      const m = stand('kyMarcoW', B3(MKN), -90, { seed: 2, ex: 'sad', mode: 'kneel', kneel: 1, armL: 'reach', armR: 'reach' }); m.head = [0, 26, 0];
      if (is('w36b')) { const tk = ss(win(f, S.a, S.a + 40)); m.ry = lerp(90, -90, tk); m.armL = m.armR = 'carry'; prop('tinC', 'kyMarcoW', 'hand', 1, [-0.12, -0.05, 0.14], { s: 1.0 }); if (f > S.a + 46) { L.pop(); add({ p: 'tinC', at: B3(TIN, 0.0), s: 1.0 }); m.armL = m.armR = 'reach'; } return done(); }
      add({ p: 'tinO', at: B3(TIN, 0.0), ry: -90, s: 1.0 });
      if (is('w37', 'w38')) { m.armR = 'read'; m.armL = 'reach'; prop('rcpt', 'kyMarcoW', 'hand', 1, [0, 0.02, 0.06], { rx: -1.2, s: 1.0 }); m.ex = is('w38') ? 'shock' : 'sad'; m.head = [-8, 18, 0]; if (is('w38')) tremble(m, 0.6); }
      if (is('w39')) { m.ex = 'cry'; m.armL = m.armR = 'chest'; prop('tsin', 'kyMarcoW', 'hand', 1, [0, 0.0, 0.05], { s: 0.9, rx: -0.6 }); m.head = [-10, 18, 0]; tremble(m, 0.8); }
      if (is('w40', 'w42b')) { m.armL = m.armR = 'read2'; prop('letterN', 'kyMarcoW', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 0.9 }); m.ex = 'cry'; m.head = [-6, 16, 0]; if (is('w42b')) { m.ex = f > at(42, 0.8) ? 'angry' : 'cry'; tremble(m, 0.5); } }
      return done(); }

    // ---- the last day of the wake: the showdown ----
    if (pre('f') && !is('f57b')) { mourners(true);
      const nu = is('f55', 'f56', 'f57') && f > A(55) - 6 ? stand('kyNurse', B3([1.8, -0.95]), face([1.8, -0.95], RF), { seed: 30, ex: 'stern', armL: 'relax', armR: 'open' }) : sit('kyNurse', B3(NURSEp), -25, SHB, { seed: 30, ex: 'sad' });
      if (!is('f55', 'f56', 'f57')) nu.head = [0, 8, 0]; else look(nu, NURSEp, RF, 34);
      const out = is('f57') && f > at(57, 0.05);
      const r = !out ? stand('kyRamon', B3(RF), 0, { seed: 9, ex: 'grin', armL: 'relax', armR: 'hold' }) : walk('kyRamon', at(57, 0.05), at(57, 0.45), [B3(RF), B3([0.75, -1.0]), B3([0.05, -0.2]), B3([0.05, 1.6])], { seed: 9, ex: 'sad', armLw: undefined, armRw: undefined, stride: 0.75 });
      if (!out) prop('landP', 'kyRamon', 'hand', 1, [0, 0.04, 0.08], { rx: -1.15, s: 1.0 });
      const inM = is('f51') && f < A(51) - 2;
      const m = inM ? walk('kyMarcoW', A(51) - 30, A(51) - 2, [B3([0.1, 0.9]), B3(MF)], { seed: 2, ex: 'stern', armLw: 'carry', armRw: 'carry', stride: 0.75, ry: face(MF, RF) }) : (is('f50', 'f50b') ? null : stand('kyMarcoW', B3(MF), face(MF, RF), { seed: 2, ex: 'stern', armL: 'carry', armR: 'carry' }));
      const j = is('f50', 'f50b') ? null : is('f51') && f < A(51) + 50 ? walk('kyJerome', A(51) - 4, A(51) + 52, [B3([0.15, 2.4]), B3([0.15, -0.5]), B3(JF)], { seed: 4, ex: 'sad', armLw: 'hold', armRw: undefined, stride: 0.55, ry: face(JF, RF) }) : stand('kyJerome', B3(JF), face(JF, RF), { seed: 4, ex: 'sad', armL: 'hold', armR: 'relax' });
      if (j) prop('crutch', 'kyJerome', 'hand', -1, [0, -0.7, 0.02], { s: 1.0 });
      if (m) { if (!is('f53') || f < at(53, 0.15)) prop('tinC', 'kyMarcoW', 'hand', 1, [-0.12, -0.05, 0.14], { s: 1.0 }); else { m.armR = 'holdHi'; m.armL = 'relax'; prop('tinC', 'kyMarcoW', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 }); } if (!m.moving) look(m, MF, RF, 34); }
      if (j && !j.moving) look(j, JF, RF, 30);
      if (!out) look(r, RF, m ? MF : [0, 0], 34);
      if (is('f50', 'f50b')) { r.armR = 'holdHi'; r.ex = 'grin'; if (f % 80 < 40) r.armL = 'open'; }
      if (is('f51')) { r.ex = 'shock'; r.armR = 'hold'; }
      if (is('f52')) { r.ex = 'laugh'; r.armL = 'point'; m.ex = 'stern'; j.ex = 'sad'; j.head[1] += 10; }
      if (is('f53')) { m.ex = 'stern'; r.ex = 'shock'; }
      if (is('f54')) { m.ex = 'angry'; m.armR = 'point'; m.armL = 'carry'; r.ex = 'shock'; L.splice(L.findIndex((o) => o.p === 'tinC'), 1); prop('tinC', 'kyMarcoW', 'hand', -1, [0.12, -0.05, 0.14], { s: 1.0 }); }
      if (is('f55')) { r.ex = 'shock'; m.ex = 'stern'; }
      if (is('f56')) { r.ex = 'sad'; r.armL = 'face'; tremble(r, 0.8); m.ex = 'stern'; }
      if (is('f57')) { m.ex = 'neutral'; j.ex = 'sad'; for (const o of L) if (o.c && o.mode === 'sit' && out && r.moving) look(o, [o.x - X.bahay, o.z], [r.x - X.bahay, r.z], 50); if (out && !r.moving) L.splice(L.indexOf(r), 1); }
      return done(); }
    if (is('f57b')) { const k = at(57, 0.7);
      if (f < k) { const r = walk('kyRamon', S.a, k, [B3([0.05, 1.6]), B3([0.2, 3.7]), B3([VAN[0] + 1.6, VAN[1] - 1.0])], { seed: 9, ex: 'sad', armLw: undefined, armRw: undefined, stride: 0.8 }); }
      const nb = [['kkCr2', [-1.4, 2.8], 'cross', 'cross'], ['kkTatay', [-0.6, 3.0], 'hips', 'point'], ['kkM1', [0.9, 2.85], 'mouth', 'relax']].map(([c, p, l, r_], i) => { const o = stand(c, B3(p), 180, { seed: 21 + i, ex: 'stern', armL: l, armR: r_ }); const rr = L.find((q) => q.c === 'kyRamon'); look(o, p, rr ? [rr.x - X.bahay, rr.z] : [VAN[0], VAN[1]], 50); return o; });
      return done(); }

    // ---- the new house: the tsinelas by the door ----
    if (pre('e')) {
      const j = stand('kyJeromeE', B3([-0.55, 1.2]), 90, { seed: 4, ex: 'smile', armL: 'relax', armR: 'relax' }), m = stand('kyMarco', B3([0.25, 1.2]), -90, { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' });
      look(j, [-0.55, 1.2], [0.25, 1.2], 30); look(m, [0.25, 1.2], [-0.55, 1.2], 30);
      add({ p: 'tsinW', at: B3([0.85, 0.13], 1.45), rx: Math.PI / 2, ry: 0, s: 1.0 });
      if (is('e62', 'e62b')) { j.ry = m.ry = 0; j.head = breath(f, 4); m.head = breath(f, 2); j.ex = m.ex = 'smile'; }
      if (is('e63')) { j.ex = 'laugh'; j.armR = 'reach'; }
      if (is('e64')) { m.ex = 'smile'; m.armR = 'chest'; j.ex = 'smile'; }
      if (is('e65')) { m.ry = 0; m.head = [0, 0, 0]; m.gaze = [0, 0]; m.ex = 'warm'; j.ry = 30; look(j, [-0.55, 1.2], [0.25, 1.2], 40); j.ex = 'smile'; }
      return done(); }
    return done(); }

  // ======================= THE ROAD HOME FROM SCHOOL =======================
  if (set === 'kkalye') { const K = at_(X.kkalye);
    const gave = f >= at(9, 0.62), worn = gave;
    const jc = gave ? 'kyJeromeK' : 'kyJeromeKs', mc = worn ? 'kyMarcoKb' : 'kyMarcoK';
    if (is('k10')) { const j = walk(jc, A(10) - 4, Bn(10) + 10, [K(JK), K([-0.3, 4.6])], { seed: 4, ex: 'smile', armLw: undefined, armRw: 'hold', stride: 0.6 }); const m = walk(mc, A(10) - 4, Bn(10) + 10, [K(MK), K([0.3, 4.6])], { seed: 6, ex: 'laugh', armLw: 'hold', armRw: undefined, stride: 0.42 }); prop('bagJ', jc, 'hand', 1, [0, -0.08, 0.02], { s: 0.8 }); return done(); }
    const home = f < Bn(7) - 4;
    const j = home ? walk(jc, A(6) - 30, Bn(7) - 4, [K([-0.32, -5.2]), K(JK)], { seed: 4, ex: 'smile', armLw: undefined, armRw: 'hold', stride: 0.62, ry: 90 }) : stand(jc, K(JK), 90, { seed: 4, ex: 'smile', armR: 'hold' });
    const m = home ? walk(mc, A(6) - 30, Bn(7) - 4, [K([0.32, -5.2]), K(MK)], { seed: 6, ex: 'laugh', armLw: undefined, armRw: undefined, stride: 0.45, ry: -90 }) : stand(mc, K(MK), -90, { seed: 6, ex: 'sad' });
    prop('bagJ', jc, 'hand', 1, [0, -0.08, 0.02], { s: 0.8 });
    if (!home) { look(j, JK, MK, 30); look(m, MK, JK, 30); }
    if (is('k7')) { m.ex = 'laugh'; j.ex = 'laugh'; if (f % 50 < 25) m.armR = 'wave'; }
    if (is('k8')) { m.ex = 'cry'; m.armR = 'relax'; m.armL = 'face'; m.head = [0, 18, 0]; j.ex = 'sad'; }
    if (is('k9', 'k9b')) { m.ex = worn ? 'laugh' : 'sad';
      if (is('k9')) { const kn = f > at(9, 0.2); if (kn) { j.mode = 'kneel'; j.kneel = 1; j.armR = 'reach'; j.armL = 'reach'; look(j, JK, MK, 30); j.head[1] = 14; } else { j.armR = 'chest'; j.ex = 'smile'; } }
      else { j.ex = 'smile'; j.mode = 'kneel'; j.kneel = 1; j.armR = 'reach'; j.armL = 'relax'; m.ex = 'laugh'; } }
    return done(); }

  // ======================= THE DORM =======================
  if (set === 'kwarto') { const R = at_(X.kwarto);
    const m = sit('kyMarco', R([0.95, -0.9]), 90, 0.46, { seed: 2, ex: 'neutral', armL: 'read', armR: 'read' }); m.head = [-14, -6 + 4 * Math.sin(f * 0.05), 0];
    if (is('g22', 'g22b')) prop('ledger', 'kyMarco', 'hand', 1, [0, 0.02, 0.08], { rx: -1.1, s: 1.2 });
    if (is('g23')) { m.ry = 40; m.armR = 'phone'; m.armL = 'lap'; m.ex = f % 100 < 50 ? 'smile' : 'neutral'; m.head = [0, -8 + 6 * Math.sin(f * 0.06), 0]; prop('phoneM', 'kyMarco', 'hand', 1, [0, 0.0, 0.03], { s: 1.0, read: false }); }
    return done(); }

  // ======================= THE HOSPITAL =======================
  if (set === 'hosp') { const Ho = at_(X.hosp);
    if (is('w41b')) { const j = sit('kyJeromeH', Ho(BEDP), 0, 0.62, { seed: 4, ex: 'cry', armL: 'lap', armR: 'lap', straight: true }); j.head = [-10, 6, 0];
      const n = sit('kyNanay', Ho(STL), -90, 0.46, { seed: 3, ex: 'cry', armL: 'face', armR: 'reach' }); look(n, STL, BEDP, 40); if (f > at(41, 0.7)) { j.head = [0, 30 * Math.sin(f * 0.18), 0]; j.ex = 'sad'; } return done(); }
    const nn = sit('kyNanayH', Ho(BEDP), 0, 0.62, { seed: 3, ex: 'sad', armL: 'lap', armR: 'lap', straight: true }); nn.head = [-6, 14, 0];
    const nurseIn = is('s27', 's27b', 's28', 's29');
    if (nurseIn) { const u = is('s27') && f < at(27, 0.4) ? walk('kyNurse', A(27) - 30, at(27, 0.4), [Ho([1.5, 1.6]), Ho(NRS)], { seed: 30, ex: 'neutral', armLw: 'hold', armRw: undefined, stride: 0.7, ry: face(NRS, STL) }) : stand('kyNurse', Ho(NRS), face(NRS, STL), { seed: 30, ex: 'neutral', armL: 'hold', armR: 'relax' });
      prop('folder', 'kyNurse', 'hand', -1, [0, 0.02, 0.06], { s: 1.0 }); if (!u.moving) look(u, NRS, [0.7, -0.3], 30); if (is('s29')) { u.ex = 'smile'; u.armR = 'open'; } if (is('s27b')) { u.ex = 'sad'; u.armR = f % 80 < 40 ? 'open' : 'relax'; } }
    if (is('s27')) { const m = sit('kyMarco', Ho(STL), -90, 0.46, { seed: 2, ex: 'sad', armL: 'lap', armR: 'lap' }); look(m, STL, f > at(27, 0.2) ? NRS : BEDP, 50); return done(); }
    if (is('s27b', 's28', 's29')) { const m = stand('kyMarco', Ho([1.05, -0.15]), face([1.05, -0.15], NRS), { seed: 2, ex: is('s28') ? 'shock' : 'sad', armL: 'relax', armR: 'relax' }); look(m, [1.05, -0.15], NRS, 30); if (is('s28')) { m.armR = 'open'; tremble(m, 0.4); } if (is('s29')) m.ex = 'shock'; return done(); }
    if (is('s30', 's31')) { const go = false; const m = go ? walk('kyMarco', A(30) - 4, at(30, 0.6), [Ho([1.05, -0.15]), Ho([1.25, -0.6]), Ho(WIN)], { seed: 2, ex: 'neutral', armLw: undefined, armRw: 'phone', stride: 0.6, ry: 10 }) : stand('kyMarco', Ho(WIN), 10, { seed: 2, ex: 'neutral', armL: 'relax', armR: 'phone' });
      prop('phoneM', 'kyMarco', 'hand', 1, [0, 0.0, 0.03], { s: 1.0 }); if (is('s30')) { m.head = [-6, -10 + 5 * Math.sin(f * 0.05), 0]; m.armR = f < at(30, 0.55) ? 'pocket' : 'phone'; } if (is('s31')) { m.ex = 'smile'; m.head = [0, 6 + 4 * Math.sin(f * 0.07), 0]; } return done(); }
    const m = sit('kyMarco', Ho(STL), -90, 0.46, { seed: 2, ex: 'sad', armL: 'lap', armR: 'reach' }); look(m, STL, BEDP, 40); nn.armR = 'reach'; look(nn, BEDP, STL, 40);
    if (is('s32', 's32b')) { nn.ex = 'sad'; }
    if (is('s33')) { m.ex = 'angry'; m.armR = 'lap'; m.armL = 'lap'; nn.ex = 'sad'; }
    if (is('s34')) { nn.ex = 'cry'; m.ex = 'sad'; tremble(nn, 0.3); }
    return done(); }

  // ======================= THE TERMINAL =======================
  if (set === 'kbus') { const Kb = at_(X.kbus);
    const j = sit('kyJeromeC', Kb(JB), 90, 0.47, { seed: 4, ex: 'sad', armL: 'lap', armR: 'lap' }); j.head = [-10, 10, 0];
    add({ p: 'crutch', at: Kb([-3.05, 0.95], 0.0), rz: -0.22, ry: 90, s: 1.0 }); add({ p: 'prosth', at: Kb([-2.95, -0.55], 0.47), rz: Math.PI / 2, ry: 0, s: 1.0 }); add({ p: 'bagJ', at: Kb([-2.95, -0.95], 0.6), ry: 90, s: 1.0 });
    const mp = MB;
    const m = is('r43') ? walk('kyMarcoC', A(43) - 30, A(44) - 6, [Kb([-1.4, -7.5]), Kb([-1.6, -2.0]), Kb(mp)], { seed: 2, ex: 'cry', armLw: undefined, armRw: undefined, run: true, stride: 1.25, lean: 0.12, ry: -90 })
      : stand('kyMarcoC', Kb(mp), -90, { seed: 2, ex: 'cry', armL: 'relax', armR: 'relax' });
    if (!m.moving) look(m, mp, JB, 34);
    if (is('r43') && !m.moving || is('r44', 'r44b')) { j.head = [0, -4, 0]; j.ry = 90; look(j, JB, mp, 40); j.ex = 'shock'; }
    if (is('r44b')) { m.ex = 'shock'; m.head = [0, 26, 0]; }
    if (is('r45')) { m.ex = 'cry'; m.armR = 'open'; m.armL = 'open'; tremble(m, 0.5); look(j, JB, mp, 40); j.ex = 'sad'; }
    if (is('r46', 'r47')) { look(j, JB, mp, 40); j.ex = f % 120 < 70 ? 'smile' : 'sad'; m.ex = 'cry'; if (is('r47')) { j.armR = f % 90 < 45 ? 'open' : 'lap'; } }
    if (is('r48', 'r49', 'r49b')) { m.x = X.kbus - 2.3; m.z = 0.15; m.ry = -90; m.mode = 'kneel'; m.kneel = 1; m.ex = 'cry'; look(j, JB, [-2.3, 0.15], 40);
      if (f > A(48) + 40 || is('r49', 'r49b')) { hug(m, j); j.ex = is('r49') ? 'smile' : 'cry'; m.head = [0, 0, 0]; j.head = [0, 0, 0]; } else { m.armL = m.armR = 'reach'; tremble(m, 0.6); } }
    return done(); }

  // ======================= THE CONSTRUCTION SITE =======================
  if (set === 'site') { const Si = at_(X.site);
    if (is('w41')) { // memory: Jerome on the second-level slab, the fall
      const t0 = at(41, 0.18), t1 = at(41, 0.3); const k = ss(win(f, t0, t1));
      const j = stand('kyJeromeS', Si([-0.6, lerp(-2.15, -1.6, k)], lerp(3.55, 0.05, k * k)), 0, { seed: 4, ex: f < t0 ? 'neutral' : 'shock', armL: f < t0 ? 'carry' : 'open', armR: f < t0 ? 'carry' : 'open', lean: f < t0 ? 0 : 0.5 * k });
      if (f < t0) prop('plank', 'kyJeromeS', 'hand', 1, [0, 0.05, 0.12], { s: 1.0, ry: 90 }); else add({ p: 'plank', at: Si([-0.3, lerp(-2.4, -1.2, k)], lerp(3.6, 0.03, k)), rz: 2 * k, ry: 90, s: 1.0 });
      if (f > t1) { j.mode = 'sit'; j.seatH = 0.05; j.ex = 'cry'; j.armL = 'reach'; j.armR = 'lap'; j.lean = 0; }
      return done(); }
    const m = stand('kyMarcoE', Si([-0.2, 1.7]), -20, { seed: 2, ex: 'smile', armL: 'hold', armR: 'point' }); prop('folder', 'kyMarcoE', 'hand', -1, [0, 0.02, 0.06], { s: 1.0 });
    const w1 = stand('kkCr1', Si([-1.0, -1.5]), 30, { seed: 31, ex: 'smile', mode: 'kneel', kneel: 1, lean: 0.2 }); work(w1);
    const w2 = stand('kkCl3', Si([1.6, -1.1]), -40, { seed: 32, ex: 'smile' }); w2.armR = [1.0 + 0.1 * Math.sin(f * 0.2), 0.1, 0.6]; w2.armL = [0.9, 0.12, 0.5];
    look(m, [-0.2, 1.7], [1.6, -1.1], 40); if (f % 110 < 55) m.armR = 'relax';
    return done(); }

  // ======================= THE GRADUATION =======================
  if (set === 'hall') { const Hh = at_(X.hall), DK = 1.07;
    const grads = ['gM3', 'liaGrad', 'gM2', 'rinaGrad', 'gF3', 'trinaGrad']; [[-4.5, -2.6], [-3.5, -2.6], [-2.5, -2.6], [1.5, -2.6], [2.5, -2.6], [4.5, -2.6]].forEach((p, i) => { const o = sit(grads[i], Hh(p), 180, 0.46, { seed: 40 + i, ex: 'smile' }); o.head = [0, 6, 0]; });
    const crowd = ['kkCr2', 'kkM2', 'kkCr3', 'kkM1']; [[-4.5, -1.5], [-3.5, -1.5], [1.5, -1.5], [4.5, -1.5]].forEach((p, i) => { const o = sit(crowd[i], Hh(p), 180, 0.46, { seed: 50 + i, ex: 'smile' }); if (f > A(60)) o.ex = 'laugh'; });
    const e = stand('kyEmcee', Hh(EMC, DK), 20, { seed: 60, ex: 'smile', armL: 'hold', armR: 'relax' }); prop('micH', 'kyEmcee', 'hand', -1, [0, 0.02, 0.04], { s: 1.0 }); if (is('e58b')) { e.armL = 'hold'; e.armR = f % 80 < 40 ? 'open' : 'relax'; }
    // Marco: up the stairs to the podium; then to the top of the stairs to meet Jerome
    const up = f < at(58, 0.95);
    const meet0 = at(59, 0.72), meet1 = at(59, 0.95);
    const m = up ? walk('kyMarcoG', A(58) - 18, at(58, 0.95), [Hh([3.4, -3.3]), Hh([4.0, -3.75], 0.25), Hh([4.0, -4.95], DK), Hh([1.0, -6.15], DK), Hh([0, -6.15], DK)], { seed: 2, ex: 'smile', armLw: undefined, armRw: undefined, stride: 0.6, ry: 0 })
      : f < meet0 ? stand('kyMarcoG', Hh([0, -6.15], DK), 0, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' })
        : walk('kyMarcoG', meet0, meet1, [Hh([0, -6.15], DK), Hh([1.2, -6.1], DK), Hh([2.25, -6.05], DK)], { seed: 2, ex: 'cry', armLw: undefined, armRw: 'hold', stride: 0.65, ry: 90 });
    if (f >= meet0) prop('medalK', f > A(60) + 12 ? 'kyJeromeE' : 'kyMarcoG', f > A(60) + 12 ? 'neck' : 'hand', 1, f > A(60) + 12 ? [0, -0.3, 0.13] : [0, -0.02, 0.06], { s: 1.0 });
    else if (!up) add({ p: 'medalK', at: Hh([0.25, -5.75], 2.2), s: 1.0, rx: -1.3 });
    if (is('e59') && f < meet0) { m.ex = f > at(59, 0.4) ? 'cry' : 'smile'; m.armR = f % 90 < 45 ? 'open' : 'counter'; if (f > at(59, 0.55)) { m.armR = 'point'; } }
    // Jerome and Joy in the second row; Jerome walks up the stairs
    const climb0 = at(59, 0.7), climb1 = A(60) + 8;
    const j = f < climb0 ? sit('kyJeromeE', Hh([3.5, -1.5]), 180, 0.46, { seed: 4, ex: f > at(59, 0.5) ? 'cry' : 'smile', armL: 'lap', armR: 'lap' })
      : f < climb1 ? walk('kyJeromeE', climb0, climb1, [Hh([3.5, -1.95]), Hh([3.7, -3.1]), Hh([4.0, -3.75], 0.25), Hh([4.0, -4.95], DK), Hh([4.0, -5.95], DK), Hh([2.9, -5.95], DK)], { seed: 4, ex: 'cry', armLw: undefined, armRw: undefined, stride: 0.55, ry: -90 })
        : stand('kyJeromeE', Hh([2.9, -5.95], DK), -90, { seed: 4, ex: 'cry', armL: 'relax', armR: 'relax' });
    const jo = sit('kyJoy', Hh([2.5, -1.5]), 180, 0.46, { seed: 8, ex: 'smile', armL: 'lap', armR: 'lap' }); if (f > at(59, 0.6)) { jo.ex = 'laugh'; jo.armL = jo.armR = f % 30 < 15 ? 'clap' : 'open'; }
    if (is('e59b')) { j.ex = 'cry'; j.armL = 'face'; tremble(j, 0.4); }
    if (is('e60')) { if (!j.moving) { j.ex = f > A(60) + 30 ? 'laugh' : 'cry'; j.armL = 'chest'; } if (!m.moving) { m.ry = 90; m.ex = 'cry'; m.armR = f < A(60) + 14 ? 'reach' : 'relax'; m.armL = f < A(60) + 14 ? 'reach' : 'relax'; } if (f > A(60) + 50 && !m.moving && !j.moving) { hug(m, j); } }
    return done(); }
  return done(); };
