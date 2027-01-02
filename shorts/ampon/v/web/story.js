// "Himig": shots, cameras, actors and overlays keyed to timing.js (30 fps). NESTOR narrates; LIZA, DORY, HIMIG, CORA (also Marga and Ma'am Gina) talk.
// Sets: hall (the school covered court, "ARAW NG PAMILYA"), kpista (the pista stage, flashback), bakery (the panaderya then and now), plaza (night bench),
// church (both weddings), house (Nestor and Liza's house), hosp (the clinic), lorna (Ate Cora's house), condo (Marga's house), kwarto (the old room at Ate Cora's),
// garden (the Saturday guitar lessons). The camera only glides (no shake). Close-ups sit on the face side of whoever talks.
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
// hall: stage deck top 1.07 (z -8.2..-5.0); Himig at the mic (0, -6.15); Ma'am Gina stage left; the audience faces -z; Nestor behind the mixer at the back (3.2, 5.15) facing -z;
// the side aisle by the stage steps: Dory (5.3, -3.25), Nestor comes to (5.3, -1.9), Himig comes down the steps to (4.65, -2.45)
const DK = 1.07, HM = [0, -6.15], GN = [-1.75, -5.75], NM = [3.2, 5.15], DS = [-1.5, -2.6], D2 = [5.3, -3.25], N2 = [5.3, -1.9], H2 = [5.0, -2.35];
const AUD = ['kkCr1', 'kkCr2', 'kkCr3', 'kkCr4', 'kkM1', 'kkM2', 'kkCl2', 'kkCl3', 'hrStud1', 'hrStud2', 'hmKid1', 'luGuest1', 'luGuest2', 'hmKid2'];
const SEATS = [[-3.5, -2.6], [-2.5, -2.6], [1.5, -2.6], [2.5, -2.6], [3.5, -2.6], [-3.5, -1.5], [-2.5, -1.5], [-1.5, -1.5], [1.5, -1.5], [2.5, -1.5], [3.5, -1.5], [-2.5, -0.4], [1.5, -0.4], [-1.5, -0.4]];
// kpista: deck top 0.8 (z -3.4..-0.8), the singer at the mic (0.05, -1.7), young Nestor with the guitar (-1.15, -1.95); the crowd below at z 0.6..2.2 facing -z
const PK = 0.8, PN = [-1.15, -1.95], PS = [0.05, -1.7];
// bakery: the counter z -0.6 (top 0.9); the seller behind it at (0, -1.2) facing +z; the buyer in front (-0.35, 0.22); the oven corner (1.55, -1.25)
const LB = [0, -1.2], NB = [-0.35, 0.22], OV = [1.55, -1.25];
// plaza: the bench at (-4.6, 1.2) facing +x
const NP = [-4.55, 0.8], LP = [-4.55, 1.6];
// church: the couple at the altar steps face each other, the priest on the platform
const GR = [0.42, -4.55], BR = [-0.42, -4.55], PR_ = [0, -5.45];
// house: the table (0.6, -0.3) top 0.745; stools (-0.1, -0.3) and (1.3, -0.3) seat 0.45; the front door on the right wall (2.12, 0.75); the calendar (0.15, 1.6, -1.6)
const SL = [-0.1, -0.3], SR = [1.3, -0.3], LH = [0.15, 0.55], NH = [1.4, 0.62], DOOR = [1.9, 0.72], LK = [0.6, -0.9];
// hosp (clinic): the bed (-0.4, -0.3) top 0.62; the patient sits on its edge (0.12, -0.25) facing +x; the doctor (1.05, -0.15)
const HB = [0.12, -0.25], HD = [1.3, -0.1];
// lorna (Ate Cora's): the long table (0.2, -0.6): back-row seats z -1.22 (face +z), front-row seats z 0.02 (face -z) at x -0.6 / 0.2 / 1.0
const CL = [-0.6, -1.22], CN = [0.2, -1.22], CC = [1.0, -1.22], CH_ = [1.0, 0.02];
// condo (Marga's house): the sofa (-1.2, -1.3) seat 0.43
const MS = [-1.2, -1.2], MM = [0.55, 0.15];
// kwarto: the aparador on the left wall (-1.62, 0.55) facing +x; the bed (-0.7, -1.15) top 0.46
const KA = [-1.0, 0.5], KC = [0.95, 0.95], KB = [-0.45, -0.55];
// garden: the two stools (-0.55, -0.45) and (0.55, -0.45) seat 0.45; the house door (2.2, -2.45)
const GN_ = [-0.55, 0.7], GH = [0.55, 0.7], GL = [2.2, -2.35];

const DY = 'day', NT = 'night', HO = 'home', HL = 'hall';
const MEM = { mem: true, fx: { sat: 0.55, warm: 0.4, vig: 0.5 } };
const MEM2 = { mem: true, fx: { sat: 0.78, warm: 0.22, vig: 0.35 } };

// ===== shots =====
// HOOK: the Family Day program, Nestor at the mixer
SH2('a1', 0, at(1, 0.5), 'hall', HL, [0.3, 3.0, 7.6], [0.1, 2.4, -5.0], 50, [0.25, 2.8, 6.4], [0.1, 2.4, -5.0], 48);
TKS('a1b', at(1, 0.5), 'hall', HL, 'nsT', 180 + 25, 0.5, 0.42);
SH2('a2', A(2) - 4, at(2, 0.62), 'hall', HL, [1.0, 2.1, -0.4], [1.0, 1.95, -6.2], 50, [0.6, 2.1, -1.2], [0.3, 1.95, -6.2], 46);
TKS('a2b', at(2, 0.62), 'hall', HL, 'himig', 15, 0.46, 0.4, { dy: -0.06 });
TKC('a3', A(3) - 4, 'hall', HL, 'gina', 30, 1, 0.44, 0.38);
TKS('a4', A(4) - 4, 'hall', HL, 'himig', 0, 0.42, 0.36, { dy: -0.05 });
SH2('a5', A(5) - 4, at(5, 0.5), 'hall', HL, [2.2, 1.75, 3.6], [3.2, 1.5, 5.1], 40, [2.45, 1.7, 3.9], [3.2, 1.5, 5.1], 34);
TKS('a5b', at(5, 0.5), 'hall', HL, 'nsT', 180 - 25, 0.44, 0.38);
TKS('a6', A(6) - 6, 'hall', HL, 'dory', 180 + 15, 0.46, 0.4, { dy: -0.1 });
SH2('a6b', at(6, 0.6), A(7) - 20, 'hall', HL, [0.2, 2.1, -1.0], [0, 2.0, -6.2], 46, [0.2, 2.05, -1.8], [0, 2.0, -6.2], 42);
// ANG KANTA (16 years ago): the pista band, the panaderya, the plaza, the wedding, the song at home
SH2('b7', A(7) - 18, at(7, 0.55), 'kpista', NT, [2.6, 2.0, 4.6], [-0.4, 1.7, -2.0], 50, [2.2, 1.9, 3.8], [-0.6, 1.75, -2.0], 46, { ...MEM, night: true });
TKS('b7b', at(7, 0.55), 'kpista', NT, 'nsY', 40, 0.48, 0.42, { ...MEM, night: true });
SH2('b8', A(8) - 4, at(8, 0.55), 'bakery', DY, [0.0, 1.75, 3.4], [0, 1.6, -0.8], 56, [0.0, 1.72, 3.0], [0, 1.6, -0.8], 56, MEM);
TKC('b8b', at(8, 0.55), 'bakery', DY, 'lzY', 0, -1, 0.46, 0.4, MEM);
TKC('b9', A(9) - 4, 'bakery', DY, 'lzY', 0, 1, 0.44, 0.38, MEM);
TKC('b10', A(10) - 4, 'bakery', DY, 'nsY', 180, -1, 0.44, 0.4, MEM);
SH2('b11', A(11) - 14, at(11, 0.6), 'plaza', NT, [-1.9, 1.3, 1.35], [-4.55, 0.95, 1.2], 48, [-2.3, 1.28, 1.3], [-4.55, 0.95, 1.2], 44, { ...MEM, night: true });
TKS('b11b', at(11, 0.6), 'plaza', NT, 'nsY', 75 + 15, 0.44, 0.4, { ...MEM, night: true, dy: -0.08 });
TKS('b12', A(12) - 4, 'plaza', NT, 'lzYo', 108 - 20, 0.42, 0.37, { ...MEM, night: true, dy: -0.08 });
SH2('b13', A(13) - 14, Bn(13) + 6, 'church', DY, [0.15, 1.6, -0.6], [0, 1.45, -4.8], 46, [0.15, 1.58, -1.6], [0, 1.45, -4.8], 40, MEM);
SH2('b14', A(14) - 10, at(14, 0.5), 'house', HO, [0.6, 1.5, 2.0], [0.6, 1.2, -0.6], 46, [0.6, 1.45, 1.6], [0.6, 1.2, -0.6], 42, MEM);
TKS('b14b', at(14, 0.5), 'house', HO, 'lzH', -20, 0.44, 0.38, { ...MEM, dy: -0.08 });
// APAT NA TAON: the calendar, the silent mornings, the clinic, the Thursday
SH2('c15', A(15) - 18, Bn(15) + 4, 'house', HO, [0.45, 1.5, 1.2], [0.45, 1.42, -1.55], 50, [0.45, 1.5, 0.9], [0.45, 1.45, -1.55], 46, MEM2);
SH2('c16', A(16) - 4, at(16, 0.55), 'house', HO, [0.6, 1.5, 2.0], [0.6, 1.15, -0.5], 46, [0.55, 1.45, 1.6], [0.6, 1.15, -0.5], 42, MEM2);
TKS('c16b', at(16, 0.55), 'house', HO, 'lzH', 10, 0.44, 0.38, { ...MEM2, dy: -0.08 });
SH2('c17', A(17) - 10, Bn(17), 'hosp', DY, [0.8, 1.5, 2.3], [0.8, 1.2, -0.25], 58, [0.8, 1.48, 2.05], [0.8, 1.2, -0.25], 56, MEM2);
SH2('c18', A(18) - 4, Bn(18), 'house', HO, [-0.7, 1.5, 2.0], [1.3, 1.2, 0.3], 48, [-0.4, 1.5, 1.8], [1.6, 1.2, 0.4], 44, MEM2);
TKC('c19', A(19) - 4, 'house', HO, 'lzH', face(LH, NH), -1, 0.44, 0.38, MEM2);
TKC('c20', A(20) - 4, 'house', HO, 'nsH', face(NH, LH), 1, 0.44, 0.38, MEM2);
TKC('c21', A(21) - 4, 'house', HO, 'lzH', face(LH, NH), -1, 0.4, 0.36, MEM2);
// SI ATE CORA: Sunday lunch
SH2('d22', A(22) - 18, Bn(22), 'lorna', HO, [0.3, 1.9, 3.2], [0.2, 1.0, -1.0], 50, [0.3, 1.8, 2.6], [0.2, 1.0, -1.0], 46, MEM2);
TKC('d23', A(23) - 4, 'lorna', HO, 'hmCora', 0, -1, 0.44, 0.38, MEM2);
TKS('d23b', at(23, 0.72), 'lorna', HO, 'lzH', 15, 0.42, 0.38, { ...MEM2, dy: -0.08 });
SH2('d24', A(24) - 4, Bn(24), 'lorna', HO, [0.6, 1.32, 0.95], [0.6, 1.05, -1.22], 48, [0.6, 1.3, 0.75], [0.6, 1.05, -1.22], 44, MEM2);
TKS('d25', A(25) - 4, 'lorna', HO, 'nsH', 10, 0.44, 0.4, { ...MEM2, dy: -0.08 });
SH2('d26', A(26) - 4, Bn(26) + 6, 'lorna', HO, [-0.4, 1.3, 0.0], [-0.6, 1.0, -1.22], 36, [-0.45, 1.25, -0.25], [-0.6, 1.0, -1.22], 32, MEM2);
// ANG GABING PINAALIS KO SIYA: rain, the champorado, the envelope
SH2('e27', A(27) - 18, Bn(27) + 4, 'house', HO, [-0.6, 1.55, 2.1], [1.6, 1.3, 0.6], 48, [-0.3, 1.5, 1.8], [1.4, 1.3, 0.5], 44, { ...MEM2, night: true });
SH2('e28', A(28) - 4, Bn(28), 'house', HO, [0.62, 1.35, 0.9], [0.62, 0.78, -0.3], 44, [0.6, 1.25, 0.6], [0.62, 0.78, -0.3], 38, { ...MEM2, night: true });
TKC('e29', A(29) - 4, 'house', HO, 'lzH', 90, -1, 0.44, 0.38, { ...MEM2, night: true });
TKC('e30', A(30) - 4, 'house', HO, 'nsWet', face(NH, SL), 1, 0.44, 0.4, { ...MEM2, night: true });
TKC('e31', A(31) - 4, 'house', HO, 'lzH', 90, -1, 0.4, 0.36, { ...MEM2, night: true });
TKC('e32', A(32) - 4, 'house', HO, 'nsWet', face(NH, SL), 1, 0.42, 0.36, { ...MEM2, night: true });
SH2('e33', A(33) - 4, Bn(33), 'house', HO, [0.65, 1.55, 3.4], [0.65, 1.1, 0.0], 52, [0.62, 1.52, 3.1], [0.65, 1.1, 0.0], 50, { ...MEM2, night: true });
TKC('e34', A(34) - 4, 'house', HO, 'lzH', 90, -1, 0.42, 0.36, { ...MEM2, night: true });
TKC('e35', A(35) - 4, 'house', HO, 'nsWet', face(NH, SL), 1, 0.44, 0.4, { ...MEM2, night: true });
SH2('e36', A(36) - 4, Bn(36), 'house', HO, [-0.5, 1.4, -1.3], [-1.0, 1.0, 0.5], 50, [-0.55, 1.4, -1.15], [-1.0, 1.0, 0.5], 46, { ...MEM2, night: true });
SH2('e37', A(37) - 10, Bn(37) + 6, 'house', HO, [-0.4, 1.5, 1.55], [0.4, 1.15, 0.35], 52, [-0.2, 1.5, 1.5], [1.8, 1.15, 0.7], 50, MEM2);
// ANG PANGALAWANG ASAWA
SH2('f38', A(38) - 18, at(38, 0.6), 'lorna', HO, [-1.6, 1.6, 3.4], [-1.9, 1.3, 0.7], 44, [-1.75, 1.55, 2.9], [-1.9, 1.3, 0.7], 40, MEM2);
TKC('f38b', at(38, 0.6), 'lorna', HO, 'marga', face([-1.3, 0.95], [-2.45, 0.9]), 1, 0.44, 0.4, MEM2);
TKC('f39', A(39) - 4, 'lorna', HO, 'hmCora', face([-1.9, 0.45], [-2.45, 0.9]), 1, 0.44, 0.38, MEM2);
SH2('f40', A(40) - 14, Bn(40) + 2, 'church', DY, [0.15, 1.6, -0.6], [0, 1.45, -4.8], 46, [0.15, 1.58, -1.6], [0, 1.45, -4.8], 40, MEM2);
SH2('f41', A(41) - 4, Bn(41) + 4, 'condo', HO, [-0.2, 1.55, 3.0], [-0.2, 1.0, -1.0], 56, [-0.2, 1.52, 2.8], [-0.25, 1.0, -1.0], 54, MEM2);
SH2('f42', A(42) - 10, at(42, 0.55), 'hosp', DY, [0.8, 1.5, 2.3], [0.8, 1.2, -0.2], 58, [0.8, 1.48, 2.05], [0.8, 1.2, -0.2], 56, MEM2);
TKS('f42b', at(42, 0.55), 'hosp', DY, 'nsM', 90 + 25, 0.44, 0.36, { ...MEM2, dy: -0.08 });
TKC('f43', A(43) - 4, 'condo', HO, 'marga', face(MM, MS), 1, 0.44, 0.38, MEM2);
TKS('f44', A(44) - 4, 'condo', HO, 'nsM', 20, 0.44, 0.38, { ...MEM2, dy: -0.08 });
SH2('f45', A(45) - 4, Bn(45) + 6, 'condo', HO, [0.4, 1.7, 3.0], [-0.3, 1.0, -0.6], 52, [0.3, 1.75, 3.4], [-0.3, 1.0, -0.6], 54, MEM2);
// ANG BATANG KUMAKANTA (now)
SH2('g46', A(46) - 18, at(46, 0.5), 'hall', HL, [0.3, 2.2, -0.6], [0, 2.05, -6.2], 44, [0.25, 2.15, -1.8], [0, 2.05, -6.2], 38);
TKS('g46b', at(46, 0.5), 'hall', HL, 'nsT', 180 + 20, 0.44, 0.38);
SH2('g47', A(47) - 4, Bn(47), 'hall', HL, [4.1, 1.6, -1.2], [5.0, 1.35, 2.6], 46, [4.2, 1.6, -1.0], [5.2, 1.35, 0.0], 46);
TKC('g48', A(48) - 4, 'hall', HL, 'dory', 0, 1, 0.46, 0.4);
TKC('g49', A(49) - 4, 'hall', HL, 'nsT', 180, 1, 0.44, 0.38);
TKC('g50', A(50) - 4, 'hall', HL, 'dory', 0, -1, 0.44, 0.38);
TKS('g51', A(51) - 4, 'hall', HL, 'nsT', 180 - 15, 0.46, 0.34);
TKC('g52', A(52) - 4, 'hall', HL, 'dory', 0, 1, 0.42, 0.38);
TKC('g53', A(53) - 4, 'hall', HL, 'nsT', 180, -1, 0.42, 0.36);
TKC('g54', A(54) - 4, 'hall', HL, 'dory', 0, -1, 0.42, 0.36);
SH2('g55', A(55) - 4, Bn(55), 'hall', HL, [2.0, 1.6, -2.55], [5.3, 1.42, -2.55], 48, [2.3, 1.6, -2.55], [5.3, 1.42, -2.55], 46);
TKS('g56', A(56) - 4, 'hall', HL, 'nsT', 180 + 30, 0.42, 0.36);
// "SABI PO NI MAMA…"
SH2('h57', A(57) - 18, Bn(57), 'hall', HL, [3.4, 1.5, -0.6], [4.9, 1.0, -2.3], 46, [3.6, 1.45, -1.0], [4.95, 1.0, -2.3], 42);
TKS('h58', A(58) - 4, 'hall', HL, 'nsT', face(N2, H2) - 30, 0.44, 0.38, { dy: -0.08 });
TKS('h59', A(59) - 4, 'hall', HL, 'himig', face(H2, N2) + 30, 0.44, 0.38, { dy: -0.06 });
TKS('h60', A(60) - 4, 'hall', HL, 'himig', face(H2, N2) - 25, 0.42, 0.36, { dy: -0.06 });
TKS('h61', A(61) - 4, 'hall', HL, 'nsT', face(N2, H2) - 30, 0.42, 0.36, { dy: -0.08 });
SH2('h61b', at(61, 0.62), Bn(61) + 8, 'hall', HL, [2.9, 1.5, 0.2], [4.6, 1.0, -2.4], 46, [2.8, 1.55, 0.6], [4.5, 1.0, -2.6], 48);
// ANG TATLONG SULAT
SH2('i62', A(62) - 18, at(62, 0.6), 'kwarto', HO, [-1.15, 1.55, 1.6], [-1.1, 1.35, 0.3], 68, [-1.15, 1.55, 1.55], [-1.1, 1.35, 0.3], 64, { night: true });
TKS('i62b', at(62, 0.6), 'kwarto', HO, 'nsT', 40, 0.44, 0.38, { night: true, dy: -0.06 });
TKC('i63', A(63) - 4, 'kwarto', HO, 'hmCoraN', face(KC, KA), 1, 0.44, 0.38, { night: true });
TKC('i64', A(64) - 4, 'kwarto', HO, 'nsT', face(KA, KC), -1, 0.42, 0.36, { night: true });
SH2('i65', A(65) - 8, Bn(65) + 2, 'kwarto', HO, [-0.2, 1.3, 1.3], [-0.45, 0.85, -0.5], 42, [-0.25, 1.25, 1.0], [-0.45, 0.85, -0.5], 38, { night: true });
TKS('i66', A(66) - 4, 'kwarto', HO, 'nsT', 20, 0.44, 0.4, { night: true, dy: -0.08 });
SH2('i67', A(67) - 4, Bn(67) + 2, 'kwarto', HO, [0.05, 1.3, 1.05], [-0.45, 0.9, -0.45], 40, [0.0, 1.28, 0.9], [-0.45, 0.9, -0.45], 38, { night: true });
TKS('i68', A(68) - 4, 'kwarto', HO, 'nsT', -20, 0.44, 0.4, { night: true, dy: -0.08 });
TKS('i69', A(69) - 4, 'kwarto', HO, 'nsT', 15, 0.42, 0.36, { night: true, dy: -0.08 });
TKS('i70', A(70) - 4, 'kwarto', HO, 'nsT', -15, 0.44, 0.4, { night: true, dy: -0.08 });
TKS('i70b', at(70, 0.72), 'kwarto', HO, 'nsT', 20, 0.4, 0.34, { night: true, dy: -0.08 });
SH2('i71', A(71) - 10, Bn(71) + 6, 'lorna', HO, [-0.3, 1.6, 4.2], [-0.3, 1.05, -0.2], 60, [-0.25, 1.58, 4.0], [-0.25, 1.05, -0.2], 58, { night: true });
// ANG PANADERYA (now)
SH2('j72', A(72) - 18, at(72, 0.55), 'bakery', DY, [0.15, 1.9, 5.2], [0, 1.75, -1.2], 54, [0.12, 1.85, 4.4], [0, 1.75, -1.2], 52);
TKC('j72b', at(72, 0.55), 'bakery', DY, 'lzP', 0, 1, 0.46, 0.4);
TKC('j73', A(73) - 4, 'bakery', DY, 'lzP', 0, -1, 0.44, 0.4);
TKS('j74', A(74) - 4, 'bakery', DY, 'nsT', 180 - 35, 0.48, 0.4);
TKC('j75', A(75) - 4, 'bakery', DY, 'lzP', 0, 1, 0.44, 0.4);
TKC('j76', A(76) - 4, 'bakery', DY, 'nsT', 180, -1, 0.44, 0.38);
TKC('j77', A(77) - 4, 'bakery', DY, 'lzP', 0, 1, 0.44, 0.38);
TKC('j78', A(78) - 4, 'bakery', DY, 'lzP', 0, -1, 0.42, 0.36);
SH2('j79', A(79) - 14, Bn(79), 'bakery', DY, [0.2, 1.55, 3.4], [0.2, 1.15, -0.4], 48, [0.2, 1.5, 3.0], [0.2, 1.15, -0.4], 44);
TKC('j80', A(80) - 4, 'bakery', DY, 'lzP', 0, 1, 0.44, 0.38);
TKS('j81', A(81) - 4, 'bakery', DY, 'himigC', face([0.55, 0.35], NB) + 30, 0.42, 0.36, { dy: -0.06 });
TKS('j82', A(82) - 4, 'bakery', DY, 'nsT', face(NB, [0.55, 0.35]) - 30, 0.42, 0.36, { dy: -0.08 });
SH2('j82b', at(82, 0.7), A(83) - 20, 'bakery', DY, [0.1, 1.5, 2.6], [0.1, 1.05, -0.2], 46, [0.1, 1.55, 3.0], [0.1, 1.05, -0.2], 48);
// WAKAS: Saturday guitar lessons
SH2('k83', A(83) - 18, at(83, 0.6), 'garden', DY, [0.3, 1.75, 4.8], [0.3, 1.1, -0.8], 54, [0.25, 1.65, 4.2], [0.2, 1.05, -0.8], 52);
TKS('k84', at(83, 0.6), 'garden', DY, 'himigC', -55 + 15, 0.44, 0.38, { dy: -0.06 });
TKS('k84b', at(84, 0.5), 'garden', DY, 'nsT', 55 - 15, 0.44, 0.38, { dy: -0.08 });
SH2('k85', A(85) - 4, Bn(85), 'garden', DY, [0.0, 1.35, 3.0], [0.0, 0.95, 0.6], 46, [0.0, 1.45, 3.4], [0.0, 0.95, 0.5], 48);
TKS('k86', A(86) - 4, 'garden', DY, 'himigC', -55 + 20, 0.42, 0.36, { dy: -0.06 });
TKS('k87', A(87) - 4, 'garden', DY, 'nsT', 55 - 20, 0.42, 0.38, { dy: -0.08 });
SH2('k87b', at(87, 0.6), TT, 'garden', DY, [0.9, 1.6, 3.6], [0.7, 1.15, -0.6], 48, [1.0, 1.9, 5.0], [0.7, 1.3, -0.8], 50);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
SHOTS.forEach((s) => { if (!s.track && s.cam.length === 2) s.cam[1].f = Math.max(s.cam[1].f, s.b); });

const IR = [7, 15, 22, 27, 38, 46, 62, 72, 83];
export const TRANSITIONS = [...IR.map((n) => [A(n) - 18, 'iris']), [A(11) - 14, 'iris'], [A(13) - 14, 'iris'], [A(14) - 10, 'iris'], [A(17) - 10, 'iris'], [A(40) - 14, 'iris'], [A(41) - 4, 'iris'], [A(42) - 10, 'iris'], [A(43) - 4, 'iris'], [A(71) - 10, 'iris']].sort((a, b) => a[0] - b[0]);
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (one at a time) =====
export const OVERLAYS = [
  { a: at(2, 0.66), b: Bn(2), k: 'name', name: 'HIMIG', sub: 'grade six, 11 taon', col: '#e8a030', y: 1640 },
  { a: at(6, 0.1), b: at(6, 0.5), k: 'name', name: 'ALING DORY', sub: 'ang dati kong biyenan', col: '#6a4a7a', y: 1640 },
  { a: at(6, 0.62), b: A(7) - 22, k: 'kkYear', text: 'HIMIG', sub: 'isang kwento ng Dams Studio', px: 70, subPx: 28, subDy: 58, y: 330 },
  { a: A(7) - 8, b: at(7, 0.4), k: 'chip', text: 'LABING-ANIM NA TAON NA ANG NAKARAAN', col: '#ffd88a', y: 200 },
  { a: at(7, 0.6), b: Bn(7), k: 'name', name: 'NESTOR', sub: 'gitarista ng banda ng pistahan', col: '#2a3a6a', y: 1640 },
  { a: at(8, 0.6), b: Bn(8), k: 'name', name: 'LIZA', sub: 'anak ng panadera', col: '#c8643a', y: 1640 },
  { a: at(22, 0.3), b: Bn(22), k: 'name', name: 'ATE CORA', sub: 'ate ni Nestor', col: '#c8186a', y: 1640 },
  { a: at(38, 0.62), b: Bn(38), k: 'name', name: 'MARGA', sub: 'taga-bangko', col: '#1e3a5a', y: 1640 },
  { a: at(40, 0.15), b: Bn(40), k: 'chip', text: 'ISANG TAON… LIMA… SAMPU…', col: '#ffd88a', y: 200 },
  { a: A(46) - 14, b: at(46, 0.35), k: 'chip', text: 'NGAYON', col: '#ffd88a', y: 200 },
  { a: at(52, 0.3), b: Bn(52) + 6, k: 'hmUSc' },
  { a: A(66) - 2, b: Bn(66) + 6, k: 'hmLetter', img: 'us', lines: ['Nasa loob ang ultrasound.', 'Magiging tatay ka na.', 'Alam kong galit ka,', 'pero umuwi ka lang,', 'at kalilimutan ko ang lahat.'], sign: '— Liza' },
  { a: A(68) - 2, b: Bn(68) + 6, k: 'hmLetter', img: 'baby', lines: ['Isinilang ko na siya. Babae.', 'Himig ang pangalan niya,', 'galing sa kanta mo.', 'Kamukha mo siya', 'kapag nakasimangot.'], sign: '— Liza' },
  { a: A(70) - 2, b: at(70, 0.72) - 1, k: 'hmLetter', lines: ['Ito na ang huli kong sulat.', "Hindi ko siya itatago sa'yo.", 'Pero hindi na kita hihintayin.', 'Kapag narinig mo siyang kumanta,', 'sana malaman mong hindi ako', 'ang hindi nagsalita.', 'Ikaw ang hindi nakinig.'], sign: '— Liza' },
  { a: at(87, 0.66), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const lu = { on: false, fire: false, bubbles: false, dishes: false, kawaliK: false, tv: false, boxOpen: false, boxK: 0, plates: false, tvFire: false,
    court: false, pile: false, karin: false, rentK: false, rentDoor: 0, open: null, tarp: false };
  const hm = { hall: set === 'hall', music: is('a2b', 'a4', 'a5', 'g46', 'g46b') ? 1 : 0.3, pista: set === 'kpista', bakery: set === 'bakery' ? (pre('b') ? 'dory' : 'him') : null,
    cal: set === 'house' && (pre('c') || pre('b')), coraTab: set === 'lorna' && !pre('f'), apar: set === 'kwarto', apOpen: is('i62') ? ss(win(f, A(62) - 10, A(62) + 20)) : (is('i62b') ? 1 : 0),
    envTaken: is('i62') ? f > at(62, 0.55) : pre('i'), stools: set === 'garden', condoSpk: (set === 'condo' && !is('f41')) || is('f45') };
  const mr = { home: true, karin: true, arch: false, rope: false, ribbon: false, tarp: false, aptNoX: true };
  const bg = { smoke: false, grill: false, open: true, jar: false, plate: false, oath: false, gard: false, resto: false, kitJar: false, kitSign: false };
  return { rain: 0, rainX: X[set] || 0, rainZ: 5.3, kwDay: false, wind: 0.1, kw: {}, sb: { sun: false, sabay: false, flip: null, spill: false, car: null, stall: false }, f,
    kk: { bubbles: false, labaNight: false, flood: false, bus: [0, 0], radiosOn: false, bits: false, pandesal: false, candleLit: false, pansit: false, adobo: false, noteT: false, puddle: false, noChair: false, flat: false, noRinse: false, basket: false, officeNight: false },
    hr: { talyer: 'old', board: false, bike: null, spin: 0.03 }, lu, hm,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: true }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: 0 },
    pw: { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, pk: { parol: false, xl: false, noTree: true, boxOut: true, door: 1, gate: 0, plates: false, food: false, feast: false, wake: false, van: null, ap: 0 },
    lp: null, ub: { flood: false }, mv: { pillow: true, bake: false, t1cups: false, t1ens: false }, mr, ps: { line: false, bench: false }, bg, ky: { sign: false, stool: false },
    lampK: S.lampK ?? (nt ? 1.1 : 0.5) }; };

// ===== actors =====
// lip-sync: dialogue only (Nestor's narration has no mouth; the letters 66/68/70 and the humming 74 have none either)
const SPK = { 10: 'nestor', 20: 'nestor', 30: 'nestor', 32: 'nestor', 35: 'nestor', 49: 'nestor', 53: 'nestor', 58: 'nestor', 64: 'nestor', 76: 'nestor', 82: 'nestor',
  9: 'liza', 12: 'liza', 14: 'liza', 19: 'liza', 21: 'liza', 29: 'liza', 31: 'liza', 34: 'liza', 75: 'liza', 77: 'liza', 78: 'liza', 80: 'liza',
  50: 'dory', 52: 'dory', 54: 'dory', 55: 'dory', 4: 'himig', 57: 'himig', 59: 'himig', 60: 'himig', 79: 'himig', 81: 'himig', 86: 'himig',
  23: 'cora', 24: 'cora', 39: 'cora', 63: 'cora', 43: 'marga', 3: 'gina' };
const base = (c) => (c.startsWith('ns') ? 'nestor' : c.startsWith('lz') ? 'liza' : c.startsWith('himig') ? 'himig' : c.startsWith('hmCora') ? 'cora' : c.startsWith('marga') ? 'marga' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'lap', armR: 'lap', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05, !!o.lin); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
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
  const stir = (o) => { const w = f * 0.16 + (o.seed || 0); o.armR = [0.9 + 0.12 * Math.sin(w), 0.12 + 0.1 * Math.cos(w), 0.6 + 0.12 * Math.sin(w * 2)]; o.armL = 'counter'; return o; };
  const eat = (o) => { const w = (f + (o.seed || 0) * 17) % 90; o.armR = w < 30 ? [0.55 + 0.5 * ss(w / 30), 0.1, 1.2 + 0.9 * ss(w / 30)] : w < 45 ? [0.62, 0.1, 2.15] : [1.05 - 0.5 * ss((w - 45) / 45), 0.1, 2.1 - 0.9 * ss((w - 45) / 45)]; o.armL = 'counter'; return o; };
  // guitar across the player's body: the neck to the player's left, the right hand strums
  const strum = (o, k = 1, gp = 'guitar') => { const w = f * 0.5 + (o.seed || 0); o.armR = [0.7, 0.05, 1.35 + 0.18 * k * Math.sin(w)]; o.armL = [1.05, 0.55, 0.55]; prop(gp, o.c, 'spine', 1, [0.0, 0.02, 0.2], { rz: 1.25, s: 1.0 }); return o; };
  const clapper = (o, i) => { if ((f + i * 13) % 50 < 25) o.armL = o.armR = 'clap'; o.ex = 'grin'; return o; };

  // ======================= THE SCHOOL COURT (now) =======================
  if (set === 'hall') { const Hh = at_(X.hall);
    const clap = is('a1', 'a3', 'a6', 'a6b') || (is('g46') && f > at(46, 0.35));
    AUD.forEach((c, i) => { const p = SEATS[i]; const o = sit(c, Hh(p), 180, 0.46, { seed: 40 + i, ex: 'smile' }); o.head = [3 * Math.sin(f * 0.02 + i), 6, 0]; if (clap) clapper(o, i); });
    const side = (pre('g') && !is('g46', 'g46b')) || pre('h');
    // Nestor at the mixer with the headphones (they fall on line 5)
    if (!side) { const n = stand('nsT', Hh(NM), 180, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' }); n.head = [0, 16, 0];
      const drop = is('a5', 'a5b') ? f > at(5, 0.12) : pre('a6') || is('g46', 'g46b');
      if (!drop) prop('hp', 'nsT', 'head', 1, [0, 0.05, 0], { s: 1.0 }); else add({ p: 'hp', at: [X.hall + 3.0, 0.8, 4.62], ry: 20, s: 1.0 });
      if (pre('a1')) { n.ex = 'sad'; n.armR = [0.9, 0.1, 0.6 + 0.1 * Math.sin(f * 0.1)]; }
      if (is('a2', 'a2b', 'a3', 'a4')) { n.head = [0, 8, 0]; n.ex = 'neutral'; }
      if (is('a5', 'a5b')) { n.ex = 'shock'; n.armL = n.armR = f > at(5, 0.12) ? 'relax' : 'reach'; tremble(n, 0.6); n.head = [0, -4, 0]; }
      if (is('a6', 'a6b')) { n.ex = 'shock'; look(n, NM, DS, 40); }
      if (is('g46', 'g46b')) { n.ex = 'cry'; n.armL = 'counter'; n.armR = 'chest'; tremble(n, 0.4); n.head = [0, 4, 0]; } }
    // Himig on stage (walks in on line 2, sings 4 and 46); Ma'am Gina with the mic
    if (pre('a') || is('g46', 'g46b')) { const h = is('a2') ? walk('himig', A(2) + 20, at(2, 0.55), [Hh([3.2, -6.3], DK), Hh(HM, DK)], { seed: 6, ex: 'smile', stride: 0.55, ry: 0 })
        : stand('himig', Hh(HM, DK), 0, { seed: 6, ex: 'smile', armL: 'relax', armR: 'relax' });
      prop('micH2', 'himig', 'hand', 1, [0, 0.03, 0.05], { rx: -0.35, s: 1.0 }); h.armR = [0.8, 0.12, 1.95];
      if (is('a4', 'a5', 'a5b', 'a6', 'a6b', 'a2b', 'g46', 'g46b')) { h.ex = 'smile'; h.armL = f % 160 < 80 ? 'open' : 'chest'; h.head = [6 * Math.sin(f * 0.03), -4, 4 * Math.sin(f * 0.02)]; }
      if (is('a1')) h.x = X.hall + 6;
      stand('gina', Hh(GN, DK), 30, { seed: 9, ex: 'grin', armL: 'hold', armR: is('a3') ? (f % 80 < 40 ? 'open' : 'point') : 'relax' }); prop('micH', 'gina', 'hand', -1, [0, 0.02, 0.04], { s: 1.0 }); }
    // Dory in the front row, then by the side aisle
    if (!side) { const d = sit('dory', Hh(DS), 180, 0.46, { seed: 5, ex: 'smile' }); d.head = [0, 6, 0]; if (clap) clapper(d, 3); if (clap || is('a4', 'a5', 'a5b')) d.ex = 'moved'; }
    else { const DP = pre('h') ? [5.95, -2.7] : D2; const d = stand('dory', Hh(DP), pre('h') ? -60 : 0, { seed: 5, ex: 'neutral', armL: 'hold', armR: 'relax' }); prop('bag', 'dory', 'hand', -1, [0, -0.06, 0.03], { s: 0.6 }); look(d, DP, N2, 30);
      const n = is('g47') ? walk('nsT', A(47) + 6, Bn(47) - 4, [Hh([4.0, 3.9]), Hh([5.2, 3.3]), Hh([5.3, 1.5]), Hh(N2)], { seed: 2, ex: 'sad', stride: 0.62, ry: 180 }) : stand('nsT', Hh(N2), 180, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (!n.moving) look(n, N2, D2, 30);
      if (is('g49')) { n.ex = 'shock'; n.armR = 'open'; tremble(n, 0.6); }
      if (is('g50')) { d.ex = 'stern'; d.armR = 'chest'; }
      if (is('g51')) { n.ex = 'shock'; n.armL = 'chest'; tremble(n, 0.5); }
      if (is('g52')) { d.ex = 'stern'; d.armR = 'open'; n.ex = 'shock'; }
      if (is('g53')) { n.ex = 'cry'; n.armL = n.armR = 'open'; tremble(n, 0.6); }
      if (is('g54')) { d.ex = 'angry'; d.armR = 'point'; n.ex = 'shock'; }
      if (is('g55')) { d.ex = 'sad'; d.armR = 'relax'; n.ex = 'cry'; n.armL = 'chest'; }
      if (is('g56')) { n.ex = 'cry'; n.armL = 'chest'; n.head = [0, 14, 0]; tremble(n, 0.4); }
      // Himig comes down from the stage with her medal
      if (pre('h')) { const kneel = !is('h57') || f > at(57, 0.75);
        const leave = is('h61b') && f > at(61, 0.66);
        const hi = is('h57') ? walk('himig', A(57) - 14, at(57, 0.35), [Hh([4.0, -4.7], DK * 0.75), Hh([4.0, -3.6]), Hh(H2)], { seed: 6, ex: 'grin', stride: 0.5, ry: face(H2, N2) })
          : leave ? walk('himig', at(61, 0.66), Bn(61), [Hh(H2), Hh([5.4, -2.75])], { seed: 6, ex: 'smile', stride: 0.45, ry: face([5.4, -2.75], N2) })
            : stand('himig', Hh(H2), face(H2, N2), { seed: 6, ex: 'smile', armL: 'relax', armR: 'relax' });
        prop('medalH', 'himig', 'spine', 1, [0, 0.0, 0.13], { s: 1.0 });
        if (!hi.moving && !leave) { look(hi, H2, N2, 30); hi.head[1] += kneel ? 0 : -14; }
        n.ry = face(N2, H2); n.head = headTo(N2, n.ry, H2, f, 2); n.head[1] += kneel ? 0 : 18; if (kneel) { n.mode = 'kneel'; n.kneel = is('h57') ? ss(win(f, at(57, 0.75), Bn(57))) : 1; }
        if (is('h57')) { hi.ex = 'grin'; if (!hi.moving) hi.armR = f % 60 < 30 ? 'open' : 'point'; n.ex = 'moved'; }
        if (is('h58')) { n.ex = 'cry'; n.armR = 'reach'; hi.ex = 'smile'; }
        if (is('h59')) { hi.ex = 'grin'; hi.armR = 'chest'; hi.armL = 'relax'; n.ex = 'cry'; }
        if (is('h60')) { hi.ex = 'smile'; hi.armR = 'open'; hi.head[1] += 6; n.ex = 'cry'; tremble(n, 0.5); }
        if (is('h61', 'h61b')) { n.ex = 'cry'; n.armL = 'chest'; tremble(n, 0.6); if (leave && !hi.moving) hi.armR = 'wave'; }
        d.ex = is('h61', 'h61b') ? 'moved' : 'neutral'; look(d, DP, H2, 40); } }
    return done(); }

  // ======================= THE PISTA (flashback) =======================
  if (set === 'kpista') { const K = at_(X.kpista);
    const n = stand('nsY', K(PN, PK), 20, { seed: 2, ex: 'grin' }); strum(n);
    const s = stand('hmBand1', K(PS, PK), 0, { seed: 8, ex: 'grin', armL: 'hold', armR: f % 120 < 60 ? 'open' : 'relax' }); s.head = breath(f, 8);
    const crowd = [['kkCr1', [-1.6, 0.7]], ['kkM1', [-0.5, 0.9]], ['kkCr2', [0.6, 0.6]], ['luGuest1', [-2.2, 1.6]], ['kkM2', [1.2, 1.7]], ['kkCl2', [-1.0, 2.2]], ['hrStud1', [0.2, 2.0]]];
    crowd.forEach(([c, p], i) => { const o = stand(c, K(p), 180, { seed: 30 + i, ex: 'grin' }); o.head = [4 * Math.sin(f * 0.05 + i), 10, 0]; if ((f + i * 17) % 90 < 45) o.armL = o.armR = i % 2 ? 'wave' : 'clap'; });
    const lz = stand('lzYo', K([1.75, 1.0]), face([1.75, 1.0], PN), { seed: 5, ex: 'smile', armL: 'hold', armR: 'relax' }); look(lz, [1.75, 1.0], PN, 30);
    if (is('b7b')) { n.ex = 'smile'; look(n, PN, [1.75, 1.0], 40); }
    return done(); }

  // ======================= THE PANADERYA =======================
  if (set === 'bakery') { const B = at_(X.bakery);
    if (pre('b')) { const lz = stand('lzY', B(LB), 0, { seed: 5, ex: 'smile', armL: 'counter', armR: 'counter' });
      const n = is('b8') ? walk('nsY', A(8) - 4, at(8, 0.45), [B([-1.0, 2.4]), B(NB)], { seed: 2, ex: 'smile', stride: 0.7, ry: 180 }) : stand('nsY', B(NB), 180, { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' });
      if (!n.moving) look(n, NB, LB, 30); look(lz, LB, NB, 30);
      if (is('b9', 'b8b')) { lz.ex = 'grin'; lz.armR = 'offer'; prop('supotB', 'lzY', 'hand', 1, [0, -0.12, 0.05], { s: 1.0 }); lz.head[2] += 6; }
      if (is('b10')) { n.ex = 'laugh'; n.armR = 'relax'; n.armL = 'offer'; prop('supotB', 'nsY', 'hand', -1, [0, -0.12, 0.05], { s: 1.0 }); n.head[1] += 8; lz.ex = 'laugh'; lz.armR = 'chest'; }
      stand('kkCr3', B([1.6, 0.9]), face([1.6, 0.9], LB), { seed: 30, ex: 'smile', armL: 'hold', armR: 'relax' });
      return done(); }
    // now: "Panaderya ni Himig", the queue, Liza in her "D" apron
    const Q = [['kkCr1', [1.2, 0.4]], ['kkM1', [1.6, 1.2]], ['luGuest2', [2.1, 0.5]], ['kkCl3', [-1.5, 0.6]]];
    Q.forEach(([c, p], i) => { if ((pre('j8') || is('j79')) && i === 0) return; const o = stand(c, B(p), face(p, LB), { seed: 30 + i, ex: 'smile', armL: i % 2 ? 'hold' : 'relax' }); if (i === 0) prop('supotB2', c, 'hand', -1, [0, -0.12, 0.05], { s: 1.0 }); look(o, p, LB, 30); });
    const inKit = is('j74') && f < at(74, 0.55);
    const lz = is('j74') && !inKit ? walk('lzP', at(74, 0.55), Bn(74) - 2, [B(OV), B([0.9, -1.2]), B(LB)], { seed: 5, ex: 'neutral', stride: 0.55, ry: 0 })
      : inKit ? stand('lzP', B(OV), 90, { seed: 5, ex: 'smile' }) : stand('lzP', B(LB), 0, { seed: 5, ex: 'smile', armL: 'counter', armR: 'counter' });
    if (inKit) { work(lz, 0.6); lz.head = [0, 14, 0]; }
    const showN = !is('j72', 'j72b', 'j73') || (is('j73') && f > at(73, 0.5));
    if (is('j72', 'j72b')) { lz.armR = f % 90 < 45 ? 'offer' : 'counter'; lz.ex = 'grin'; look(lz, LB, [1.2, 0.4], 30); if (lz.armR === 'offer') prop('supotB', 'lzP', 'hand', 1, [0, -0.12, 0.05], { s: 1.0 }); }
    if (is('j73')) { lz.ex = 'grin'; lz.armR = 'point'; look(lz, LB, [1.6, 1.2], 30); }
    if (showN) { const n = stand('nsT', B(NB), 180, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (is('j74')) { n.ex = 'moved'; look(n, NB, OV, 50); n.head[1] -= 4; }
      else if (!pre('j8') && !is('j79')) look(n, NB, LB, 30);
      if (is('j75')) { lz.ex = 'neutral'; look(lz, LB, NB, 30); n.ex = 'sad'; }
      if (is('j76')) { n.ex = 'cry'; n.armL = n.armR = 'chest'; tremble(n, 0.4); look(lz, LB, NB, 30); lz.ex = 'neutral'; }
      if (is('j77')) { lz.ex = 'smile'; lz.armR = 'chest'; look(lz, LB, NB, 30); }
      if (is('j78')) { lz.ex = 'stern'; lz.armR = 'point'; look(lz, LB, NB, 30); }
      // Himig runs in from the street
      if (is('j79', 'j80', 'j81', 'j82', 'j82b')) { const HP = [0.55, 0.35];
        const hi = is('j79') ? walk('himigC', A(79) - 12, at(79, 0.55), [B([1.0, 3.4]), B(HP)], { seed: 6, ex: 'grin', stride: 0.6, run: true, ry: face(HP, LB) })
          : stand('himigC', B(HP), face(HP, NB), { seed: 6, ex: 'smile', armL: 'relax', armR: 'relax' });
        if (is('j79') && !hi.moving) { hi.armR = 'point'; hi.ex = 'grin'; look(hi, HP, LB, 30); }
        look(lz, LB, HP, 30); n.ex = 'moved'; look(n, NB, HP, 40);
        if (is('j80')) { lz.ex = 'smile'; lz.armR = 'offer'; look(lz, LB, f > at(80, 0.5) ? NB : HP, 30); look(hi, HP, NB, 30); }
        if (is('j81')) { hi.ex = 'shock'; hi.armL = hi.armR = 'chest'; look(hi, HP, NB, 30); hi.head[1] -= 10; }
        if (is('j82', 'j82b')) { n.ry = face(NB, HP); n.mode = 'kneel'; n.kneel = ss(win(f, A(82) - 4, A(82) + 14)); n.ex = 'cry'; n.armL = n.armR = 'reach'; n.head = headTo(NB, n.ry, HP, f, 2); hi.ex = f > at(82, 0.6) ? 'cry' : 'moved'; hi.armL = hi.armR = f > at(82, 0.6) ? 'reach' : 'chest'; lz.ex = 'moved'; } } }
    return done(); }

  // ======================= THE PLAZA (flashback, night) =======================
  if (set === 'plaza') { const P = at_(X.plaza);
    const n = sit('nsY', P(NP), 75, 0.45, { seed: 2, ex: 'smile' }); strum(n, 0.8);
    const lz = sit('lzYo', P(LP), 108, 0.45, { seed: 5, ex: 'smile', armL: 'lap', armR: 'lap' }); look(lz, LP, NP, 40); look(n, NP, LP, 40);
    if (is('b12')) { lz.ex = 'moved'; lz.armR = 'chest'; }
    return done(); }

  // ======================= THE CHURCH (weddings) =======================
  if (set === 'church') { const Ch = at_(X.church); const first = pre('b');
    const g = stand(first ? 'nsWed' : 'nsWed2', Ch(GR), -90, { seed: 2, ex: first ? 'grin' : 'smile' }); const b = stand(first ? 'lzW' : 'margaW', Ch(BR), 90, { seed: 5, ex: first ? 'grin' : 'neutral', armL: 'hold', armR: 'hold' });
    prop('bqH', first ? 'lzW' : 'margaW', 'hand', 1, [0.0, -0.06, 0.08], { s: 0.8 });
    g.armR = f % 140 < 70 ? 'offer' : 'relax'; look(g, GR, BR, 30); look(b, BR, GR, 30);
    stand('pari', Ch(PR_, 0.3), 0, { seed: 9, ex: 'smile', armL: 'hold', armR: f % 120 < 60 ? 'open' : 'relax' });
    const G_ = first ? ['dory', 'kkCr1', 'kkM1', 'luGuest1', 'kkCl2', 'hrStud2'] : ['hmCora', 'hmBro', 'kkCr2', 'luGuest2', 'kkM2', 'hmKid3'];
    [[-1.7, -3.2], [-2.6, -3.2], [1.7, -3.2], [2.6, -3.2], [-1.7, -2.2], [1.7, -2.2]].forEach((p, i) => { const o = sit(G_[i], Ch(p), 180, 0.45, { seed: 40 + i, ex: 'smile' }); o.head = [0, 6, 0]; });
    return done(); }

  // ======================= NESTOR AND LIZA'S HOUSE =======================
  if (set === 'house') { const Hs = at_(X.house);
    if (is('b14', 'b14b')) { const lz = stand('lzH', Hs(LK), 0, { seed: 5, ex: 'smile' }); stir(lz); lz.head = [0, 12, 0]; add({ p: 'champH', at: [X.house + 0.55, 0.75, -0.42], s: 1.2 });
      const n = sit('nsH', Hs(SR), -90, 0.45, { seed: 2, ex: 'smile', armL: 'counter', armR: 'lap' }); look(n, SR, LK, 40); if (is('b14b')) { lz.head = [10 * Math.sin(f * 0.03), 8, 6 * Math.sin(f * 0.02)]; } return done(); }
    if (is('c15')) { stand('lzH', Hs([0.75, -1.1]), -70, { seed: 5, ex: 'sad', armL: 'relax', armR: [1.2, 0.15, 0.35] }); return done(); }
    if (is('c16', 'c16b')) { const lz = stand('lzH', Hs(LK), 0, { seed: 5, ex: 'sad' }); stir(lz); lz.head = [0, 20, 0]; add({ p: 'champH', at: [X.house + 0.55, 0.75, -0.42], s: 1.2 });
      const n = sit('nsH', Hs(SR), -90, 0.45, { seed: 2, ex: 'neutral' }); eat(n); n.head = [0, 14, 0]; return done(); }
    if (is('c18')) { const n = walk('nsH', A(18) + 4, Bn(18) - 10, [Hs([0.1, 0.35]), Hs([1.45, 0.35]), Hs(DOOR)], { seed: 2, ex: 'neutral', stride: 0.7, ry: 90 }); prop('guitar', 'nsH', 'spine', 1, [0.05, -0.05, -0.2], { rz: 0.5, s: 1.0 });
      const lz = stand('lzH', Hs(LK), 0, { seed: 5, ex: 'sad', armL: 'counter', armR: 'counter' }); look(lz, LK, [n.x - X.house, n.z], 50); return done(); }
    if (pre('c')) { const lz = stand('lzH', Hs(LH), face(LH, NH), { seed: 5, ex: 'smile', armL: 'relax', armR: 'relax' }); const n = stand('nsH', Hs(NH), face(NH, LH), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' });
      prop('guitar', 'nsH', 'spine', 1, [0.05, -0.05, -0.2], { rz: 0.5, s: 1.0 }); look(lz, LH, NH, 30); look(n, NH, LH, 30);
      if (is('c19')) { lz.ex = 'smile'; lz.armR = 'reach'; lz.armL = 'chest'; }
      if (is('c20')) { n.ex = 'angry'; n.armR = 'open'; n.armL = 'hips'; lz.ex = 'sad'; }
      if (is('c21')) { lz.ex = 'sad'; lz.armL = 'chest'; lz.head[1] += 12; n.ex = 'stern'; }
      return done(); }
    // the night of the envelope
    if (pre('e')) { const night = !is('e37');
      if (night && !is('e36')) { add({ p: 'champH', at: [X.house + 0.4, 0.75, -0.3], s: 1.2 }); add({ p: 'tuyo', at: [X.house + 0.62, 0.755, -0.22], s: 1.2 }); }
      const envOnTable = night && (is('e27', 'e28', 'e29', 'e30', 'e31', 'e32') || (is('e33') && f < at(33, 0.3)));
      if (envOnTable) add({ p: 'envW', at: [X.house + 0.82, 0.752, -0.1], ry: 20, s: 1.2 });
      if (is('e36')) { const lz = stand('lzH', Hs([-1.0, 0.55]), 180, { seed: 5, ex: 'sad' }); work(lz, 0.5); lz.head = [0, 22, 0]; add({ p: 'caseH', at: [X.house - 1.0, 0.47, 0.1], ry: 0, s: 1.0 });
        const n = stand('nsWet', Hs(NH), face(NH, [-1.0, 0.55]), { seed: 2, ex: 'stern', armL: 'cross', armR: 'cross' }); look(n, NH, [-1.0, 0.55], 20); return done(); }
      if (is('e37')) { walk('nsH', A(37) + 10, Bn(37) - 6, [Hs([0.0, 0.35]), Hs([1.45, 0.35]), Hs(DOOR)], { seed: 2, ex: 'sad', stride: 0.7, ry: 90, armRw: 'carry' }); prop('duffelH', 'nsH', 'hand', 1, [0, -0.2, 0.02], { s: 0.9 }); return done(); }
      const lz = sit('lzH', Hs(SL), 90, 0.45, { seed: 5, ex: 'smile', armL: 'counter', armR: 'lap' });
      const n = is('e27') ? walk('nsWet', A(27) + 6, Bn(27) - 10, [Hs([1.8, 0.72]), Hs(NH)], { seed: 2, ex: 'sad', stride: 0.5, ry: face(NH, SL) }) : stand('nsWet', Hs(NH), face(NH, SL), { seed: 2, ex: 'stern', armL: 'relax', armR: 'relax' });
      if (!n.moving) look(n, NH, SL, 30); look(lz, SL, NH, 50); n.head[2] += 4 * Math.sin(f * 0.04); n.lean = 0.04 + 0.02 * Math.sin(f * 0.03);
      if (is('e29')) { lz.ex = 'smile'; lz.armR = 'reach'; }
      if (is('e30')) { n.ex = 'stern'; n.armR = 'open'; lz.ex = 'neutral'; }
      if (is('e31')) { lz.ex = 'shock'; lz.armR = 'chest'; }
      if (is('e32')) { n.ex = 'angry'; n.armR = 'point'; lz.ex = 'shock'; }
      const holdE = is('e34', 'e35') || (is('e33') && f >= at(33, 0.3));
      if (holdE) { lz.armL = lz.armR = 'read'; prop('envW', 'lzH', 'hand', 1, [-0.05, 0.02, 0.06], { rx: -1.2, s: 1.2 }); lz.ex = 'sad'; }
      if (is('e35')) { n.ex = 'stern'; n.ry = face(NH, SL) + 60 * ss(win(f, A(35), Bn(35))); n.armL = n.armR = 'relax'; }
      return done(); }
    return done(); }

  // ======================= THE CLINIC =======================
  if (set === 'hosp') { const Ho = at_(X.hosp);
    const who = pre('c') ? 'lzH' : 'nsM'; const p = sit(who, Ho(HB), 90, 0.62, { seed: 5, ex: 'sad', armL: 'lap', armR: 'lap' }); look(p, HB, HD, 30);
    const d = stand('hmDoc', Ho(HD), -90, { seed: 9, ex: 'neutral', armL: 'read', armR: 'relax' }); prop('clipH', 'hmDoc', 'hand', -1, [0.02, 0.04, 0.06], { rx: -0.9, s: 1.0 }); look(d, HD, HB, 30);
    if (pre('c')) { d.armR = f % 100 < 50 ? 'open' : 'relax'; p.head[1] += 8; }
    if (is('f42')) { d.armR = f > at(42, 0.2) ? 'open' : 'relax'; p.ex = f > at(42, 0.3) ? 'shock' : 'neutral'; }
    if (is('f42b')) { p.ex = 'shock'; p.armL = 'chest'; tremble(p, 0.5); }
    return done(); }

  // ======================= ATE CORA'S HOUSE =======================
  if (set === 'lorna') { const Lo = at_(X.lorna);
    if (pre('f')) { const NA = [-2.45, 0.9], CA = [-1.9, 0.45], MA = [-1.3, 0.95];
      const n = stand('nsM', Lo(NA), face(NA, MA), { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' }); const c = stand('hmCora', Lo(CA), face(CA, NA), { seed: 4, ex: 'grin', armL: 'hips', armR: 'open' });
      const m = stand('marga', Lo(MA), face(MA, NA), { seed: 5, ex: 'smile', armL: 'hold', armR: 'relax' }); prop('bag', 'marga', 'hand', -1, [0, -0.06, 0.03], { s: 0.6 }); look(n, NA, MA, 30); look(m, MA, NA, 30); look(c, CA, NA, 40);
      if (is('f39')) { c.armR = 'point'; c.ex = 'grin'; look(c, CA, MA, 40); }
      return done(); }
    if (is('i71')) { const K = [0.6, 0.45]; const n = walk("nsT", at(71, 0.45), Bn(71) + 4, [Lo(K), Lo([1.45, 0.45]), Lo([1.95, 1.3]), Lo([2.2, 3.2])], { seed: 2, ex: 'stern', stride: 0.7, ry: 180, armR: 'reach' }); prop('duffelH', 'nsT', 'hand', -1, [0, -0.2, 0.02], { s: 0.9 });
      if (f > at(71, 0.35)) add({ p: 'keyH', at: [X.lorna + 0.55, 0.79, -0.32], s: 1.2 }); else { n.armR = 'offer'; prop('keyH', 'nsT', 'hand', 1, [0, -0.02, 0.05], { s: 1.2 }); }
      const c = stand('hmCoraN', Lo([-1.2, 0.6]), face([-1.2, 0.6], K), { seed: 4, ex: 'shock', armL: 'chest', armR: 'relax' }); look(c, [-1.2, 0.6], [n.x - X.lorna, n.z], 40); return done(); }
    // Sunday lunch
    const lz = sit('lzH', Lo(CL), 0, 0.46, { seed: 5, ex: 'sad', armL: 'counter', armR: 'lap' }); const n = sit('nsH', Lo(CN), 0, 0.46, { seed: 2, ex: 'neutral' }); eat(n); n.head = [0, 12, 0];
    const c = sit('hmCora', Lo(CC), 0, 0.46, { seed: 4, ex: 'grin', armL: 'counter', armR: 'counter' }); if (!is('d24')) { const h = sit('hmBro', Lo(CH_), 180, 0.46, { seed: 8, ex: 'smile' }); eat(h); }
    look(lz, CL, [0.2, -0.6], 30); lz.head[1] += 10;
    [['hmKid1', 0], ['hmKid2', 70], ['hmKid3', 140]].forEach(([k, o], i) => { const T = 240, u = ((f + o) % T) / T, fw = u < 0.5, t = fw ? u * 2 : (1 - u) * 2, z = 1.0 + 0.25 * i, x = -2.2 + 4.6 * ss(t);
      add({ c: k, x: X.lorna + x, y: 0, z, ry: fw ? 90 : -90, mode: 'run', phase: x / 0.9, seed: 50 + i, ex: 'laugh', armL: 'relax', armR: 'relax', head: [0, 0, 0] }); });
    if (is('d23')) { c.ex = 'grin'; c.armR = 'point'; look(c, CC, CL, 50); lz.ex = 'sad'; }
    if (is('d23b')) { lz.ex = 'sad'; lz.head[1] += 8; c.ex = 'laugh'; c.armR = 'chest'; }
    if (is('d24')) { c.ex = 'stern'; c.armR = 'open'; c.lean = 0.1; look(c, CC, CN, 60); n.ex = 'sad'; }
    if (is('d25')) { n.ex = 'sad'; n.armR = 'counter'; n.head = [0, 18, 0]; lz.ex = 'sad'; }
    if (is('d26')) { lz.ex = 'cry'; lz.head = [0, 18, 0]; }
    return done(); }

  // ======================= MARGA'S HOUSE =======================
  if (set === 'condo') { const Co = at_(X.condo);
    const n = sit('nsM', Co(MS), 0, 0.43, { seed: 2, ex: 'sad', armL: 'lap', armR: 'lap' }); n.head = [0, 14, 0];
    if (is('f41')) { const m = stand('marga', Co([0.75, -1.0]), -45, { seed: 5, ex: 'neutral', armL: 'cross', armR: 'cross' }); m.head = [0, 6, 0]; return done(); }
    if (is('f45')) { walk('marga', A(45) - 4, Bn(45), [Co(MM), Co([0.2, 1.4]), Co([-0.2, 3.2])], { seed: 5, ex: 'stern', stride: 0.7, ry: 180, armRw: 'carry' }); prop('caseH', 'marga', 'hand', 1, [0, -0.3, 0.02], { s: 0.9 }); return done(); }
    const m = stand('marga', Co(MM), face(MM, MS), { seed: 5, ex: 'stern', armL: 'relax', armR: 'carry' }); prop('caseH', 'marga', 'hand', 1, [0, -0.3, 0.02], { s: 0.9 }); look(m, MM, MS, 30); look(n, MS, MM, 30);
    if (is('f43')) { m.ex = 'angry'; m.armL = f % 90 < 45 ? 'point' : 'relax'; n.ex = 'shock'; }
    if (is('f44')) { n.ex = 'cry'; n.armL = 'chest'; n.head[1] += 10; }
    return done(); }

  // ======================= THE OLD ROOM AT ATE CORA'S =======================
  if (set === 'kwarto') { const Kw = at_(X.kwarto);
    if (is('i62', 'i62b')) { const found = is('i62b') || f > at(62, 0.55); const n = stand('nsT', Kw(KA), found ? 20 : -90, { seed: 2, ex: found ? 'shock' : 'stern' });
      if (!found) { n.armL = n.armR = 'reach'; n.head = [8 * Math.sin(f * 0.1), 12, 0]; } else { n.armL = n.armR = 'read'; prop('envW3', 'nsT', 'hand', 1, [-0.05, 0.02, 0.06], { rx: -1.2, s: 1.2 }); tremble(n, 0.5); }
      return done(); }
    if (is('i63', 'i64')) { const n = stand('nsT', Kw(KA), face(KA, KC), { seed: 2, ex: 'angry', armL: 'read', armR: 'relax' }); prop('envW3', 'nsT', 'hand', -1, [0.05, 0.02, 0.06], { rx: -1.2, s: 1.2 });
      const c = stand('hmCoraN', Kw(KC), face(KC, KA), { seed: 4, ex: 'angry', armL: 'hips', armR: 'point' }); look(c, KC, KA, 30); look(n, KA, KC, 30);
      if (is('i63')) { c.armR = f % 80 < 40 ? 'point' : 'chest'; n.ex = 'shock'; }
      if (is('i64')) { n.ex = 'angry'; n.armR = f % 70 < 35 ? 'open' : 'point'; tremble(n, 0.5); c.ex = 'shock'; c.armR = 'chest'; }
      return done(); }
    // reading the letters on the bed
    const n = sit('nsT', Kw(KB), 0, 0.46, { seed: 2, ex: 'sad', armL: 'read', armR: 'read' }); n.head = [0, 18, 0];
    if (is('i67')) prop('photoB', 'nsT', 'hand', 1, [-0.04, 0.03, 0.07], { rx: -1.0, s: 1.2 }); else prop('paperH', 'nsT', 'hand', 1, [-0.06, 0.04, 0.08], { rx: -1.05, s: 1.0 });
    add({ p: 'envW3', at: [X.kwarto - 0.05, 0.47, -0.75], ry: 30, s: 1.2 });
    if (is('i66', 'i68')) n.ex = 'moved';
    if (is('i69', 'i70')) { n.ex = 'cry'; tremble(n, 0.4); }
    if (is('i70b')) { n.ex = 'cry'; n.armL = 'chest'; n.armR = 'lap'; n.head = [0, 10, 0]; tremble(n, 0.6); }
    return done(); }

  // ======================= THE GARDEN (Saturday lessons) =======================
  if (set === 'garden') { const Gd = at_(X.garden);
    const n = sit('nsT', Gd(GN_), 55, 0.45, { seed: 2, ex: 'smile' }); strum(n, 0.6, 'guitar');
    const h = sit('himigC', Gd(GH), -55, 0.45, { seed: 6, ex: 'grin' }); strum(h, 1, 'guitar2');
    look(n, GN_, GH, 40); look(h, GH, GN_, 40);
    const lz = stand('lzP', Gd(GL), -25, { seed: 5, ex: 'smile', armL: 'cross', armR: 'cross' }); look(lz, GL, [0, 0.7], 30);
    if (is('k84', 'k86')) h.ex = 'laugh';
    if (is('k87', 'k87b')) n.ex = 'moved';
    return done(); }
  return done(); };
