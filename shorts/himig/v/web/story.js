// "Luto ni Nanay": shots, cameras, actors and overlays keyed to timing.js (30 fps). CELIA narrates; AMANDA, ISLAW, MIKA and the extras talk.
// Sets: hall (the TV studio "Lutong Pamana"), hotelK (the kitchen of Kusina ni Señora), open (the restaurant front), sala (Amanda's house),
// party (the apo's birthday), muni (the munisipyo), lako (the street where Celia sells kakanin), rent (the barong-barong), brgy (the court),
// karin (Kusina ni Pacing inside). The camera only glides (no shake). Close-ups sit on the face side of whoever talks.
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
// hall: the stage deck top 1.07 (z -8.2..-5.0); Amanda's station x -1.55 and Celia's x 1.55 (z -6.55), the cooks stand behind them at z -7.2 facing +z;
// the steel box on its stand (0, -5.45); the host by the box; audience chairs face -z (x -4.5 + c, z -2.6 + r * 1.1, seat 0.46; c 4/5 is the aisle)
const DK = 1.07, CS = [1.55, -7.2], AS = [-1.55, -7.2], HS = [0.75, -5.65], JS = [-0.8, -5.75], ISA = [-1.5, -1.5];
const AUD = ['kkCr1', 'kkCr2', 'kkCr3', 'kkCr4', 'kkM1', 'kkM2', 'kkCl2', 'kkCl3', 'hrStud1', 'hrStud2', 'hrStud3', 'gM2', 'luGuest1', 'luGuest2'];
const SEATS = [[-3.5, -2.6], [-2.5, -2.6], [-1.5, -2.6], [1.5, -2.6], [2.5, -2.6], [3.5, -2.6], [-3.5, -1.5], [-2.5, -1.5], [1.5, -1.5], [2.5, -1.5], [3.5, -1.5], [-2.5, -0.4], [1.5, -0.4], [-1.5, -0.4]];
// hotelK: the cook island (-1.5, 0.95) — the cook at (-1.5, 0.38) facing +z; the sink island (1.55, 0.95) — the washer at (1.55, 0.38) facing +z;
// the rice sack (-2.45, -0.55) seat 0.42; the kitchen door with the logo on the right wall (3.12, z 1.9); the prep table (0, -0.35) — Islaw behind it at z -1.05
const PC = [-1.5, 0.38], SK = [-2.45, -0.55], SKH = 0.44, SN = [1.55, 0.38], DR = [2.75, 1.95], IK = [-0.45, -1.05], AK = [0.35, 1.7], CJ = [1.75, 1.95];
const KID_RY = face(SK, PC);
// sala (Amanda's house): Amanda and the girl in black in front of the sofa
const SA = [0.55, 0.15], SC = [-0.1, 0.45];
// muni: the counter z -0.55 (top 1.07): the clerk behind it, Celia in front
const MC = [0.1, -1.1], MCe = [0.1, 0.15];
// lako: the sidewalk z -1.75 (street at +z)
const LC = [2.0, -0.9], LM = [1.4, -0.8];
// rent: the bed (top 0.48) along the back wall; the door on the right wall (x 1.73, z -1.1..-0.28); the kitchen table (1.05, 0.25) with the kalan; the bangkito (1.05, -0.5)
const RC = [-0.2, -0.6], RM = [-0.95, -0.7], RI = [0.95, -0.55], RCk = [0.35, 0.12], RMk = [1.05, -0.5];
// party: the house front at z -4, guests in the yard
const PCe = [0.85, 0.4], PMi = [0.25, 0.55], PA = [-0.55, -0.6], PAp = [-1.05, -0.9];
// brgy (court): the judge at the head chair; Celia and Amanda on both sides of the long table
const CJd = [0, -2.2], CCe = [-0.78, 0.2], CAm = [0.78, 0.2];
// open: the storefront glass z -3.2 (door gap x -0.6..0.6), the sidewalk, the queue at z -1.25 facing -x
const QUEUE = [[1.4, -1.25], [2.1, -1.25], [2.8, -1.3], [3.5, -1.2], [4.2, -1.25], [4.9, -1.3], [5.6, -1.2], [6.3, -1.25]];
// karin: the counter z -1.35 (top 0.95), the cook behind it at z -1.95; the sack (-2.3, -0.45); the old apron framed on the back wall (2.0, -2.4)
const KCe = [0.3, -1.95], KAm = [0.3, -0.8], KMi = [-2.3, -0.45];

const DY = 'day', NT = 'night', HO = 'home', HL = 'hall', KT = 'mall', FL = 'flash', MK = 'mkt', DU = 'dusk';
const MEM = { mem: true, fx: { sat: 0.55, warm: 0.4, vig: 0.5 } };

// ===== shots =====
// HOOK: the finals of "Lutong Pamana"; the steel box
SH2('a1', 0, at(1, 0.5), 'hall', HL, [0.3, 2.0, 2.4], [0, 2.0, -6.5], 50, [0.3, 2.05, 1.2], [0, 2.0, -6.5], 46, { night: true });
TKS('a1b', at(1, 0.5), 'hall', HL, 'luCeliaF', 15, 0.5, 0.42, { night: true });
SH2('a2', A(2) - 4, at(2, 0.6), 'hall', HL, [0.55, 2.55, -3.9], [0, 2.2, -5.45], 34, [0.45, 2.45, -4.3], [0, 2.18, -5.45], 30, { night: true });
TKS('a2b', at(2, 0.6), 'hall', HL, 'luHost', -40, 0.46, 0.4, { night: true });
TKC('a3', A(3) - 4, 'hall', HL, 'luAmandaG', 0, 1, 0.44, 0.38, { night: true });
TKS('a4', A(4) - 4, 'hall', HL, 'luCeliaF', -20, 0.46, 0.4, { night: true });
// ANG KUWADERNO NI NANAY (12 years ago): the kitchen, the rice sack, the notebook
SH2('b5', A(5) - 18, at(5, 0.5), 'hotelK', FL, [0.6, 1.7, 4.6], [-1.3, 1.1, 0.0], 50, [0.4, 1.65, 3.9], [-1.4, 1.1, 0.0], 46, MEM);
TKC('b5b', at(5, 0.5), 'hotelK', FL, 'luPacing', 0, -1, 0.46, 0.4, MEM);
SH2('b6', A(6) - 4, at(6, 0.5), 'hotelK', FL, [-0.15, 1.35, 0.5], [-2.0, 0.85, -0.25], 50, [-0.3, 1.3, 0.45], [-2.1, 0.82, -0.3], 46, MEM);
TKC('b6b', at(6, 0.5), 'hotelK', FL, 'luPacing', -30, -1, 0.42, 0.38, MEM);
TKS('b7', A(7) - 4, 'hotelK', FL, 'luCeliaK', KID_RY, 0.4, 0.36, { ...MEM, dy: -0.08 });
TKC('b8', A(8) - 4, 'hotelK', FL, 'luPacing', -40, 1, 0.44, 0.4, MEM);
SH2('b9', A(9) - 4, Bn(9) + 6, 'hotelK', FL, [-0.9, 1.45, 2.6], [-2.0, 1.0, -0.1], 44, [-1.0, 1.4, 2.3], [-2.0, 1.0, -0.1], 40, MEM);
SH2('b10', A(10) - 18, at(10, 0.45), 'hotelK', FL, [0.4, 1.75, 4.8], [-0.6, 1.1, -0.4], 52, [0.3, 1.7, 4.3], [-1.0, 1.05, 0.0], 48, MEM);
SH2('b10b', at(10, 0.45), A(11) - 9, 'hotelK', FL, [0.45, 1.3, 0.45], [-1.6, 0.6, 0.3], 48, [0.35, 1.25, 0.45], [-1.7, 0.6, 0.3], 44, MEM);
TKC('b11', A(11) - 8, 'hotelK', FL, 'luAmandaY', face(AK, PC), 1, 0.46, 0.4, MEM);
SH2('c12', A(12) - 14, Bn(12) + 8, 'open', NT, [1.9, 1.35, 3.6], [0.1, 1.0, -1.6], 46, [1.6, 1.3, 3.0], [0.1, 0.95, -1.6], 42, { ...MEM, night: true });
SH2('b13', A(13) - 10, Bn(13) + 6, 'hotelK', FL, [-0.2, 1.35, 3.4], [-1.5, 0.95, 0.6], 46, [-0.4, 1.3, 3.0], [-1.6, 0.95, 0.6], 42, MEM);
// ANG UTANG: Amanda's sweet trap; the girl becomes a dishwasher; the payslip
SH2('d14', A(14) - 10, at(14, 0.5), 'sala', HO, [0.3, 1.4, 2.7], [0.25, 1.1, 0.3], 42, [0.3, 1.38, 2.3], [0.25, 1.1, 0.3], 38, MEM);
TKC('d14b', at(14, 0.5), 'sala', HO, 'luAmandaY', face(SA, SC), 1, 0.46, 0.4, MEM);
TKC('e15', A(15) - 6, 'hotelK', FL, 'luCeliaKW', 0, 1, 0.48, 0.42, { ...MEM, dy: -0.06 });
SH2('e16', A(16) - 4, Bn(16) + 6, 'hotelK', FL, [2.1, 1.3, 2.0], [1.5, 0.95, 0.6], 40, [2.0, 1.28, 1.8], [1.5, 0.95, 0.6], 36, MEM);
TKC('e17', A(17) - 6, 'hotelK', FL, 'luCeliaKW', 0, -1, 0.46, 0.42, { ...MEM, dy: -0.06 });
TKC('g17', at(17, 0.5), 'hotelK', KT, 'luCelia', 0, -1, 0.46, 0.42);
SH2('f18', A(18) - 10, at(18, 0.5), 'open', DY, [0.8, 1.7, 7.6], [0.1, 2.9, -3.0], 52, [0.7, 1.65, 7.0], [0.1, 2.9, -3.0], 50);
SH2('f18b', at(18, 0.5), Bn(18) + 6, 'open', DY, [-0.6, 1.5, 2.2], [3.2, 1.6, -1.6], 46, [-0.4, 1.5, 2.0], [3.6, 1.6, -1.6], 44);
TKC('g19', A(19) - 8, 'hotelK', KT, 'luCelia', 0, 1, 0.5, 0.44);
// ANG TIRANG SARSA (now): Mika at the door; the party; the sack; the sauce; the logo
SH2('g20', A(20) - 18, at(20, 0.5), 'hotelK', KT, [0.2, 1.55, 4.8], [2.2, 1.05, 1.3], 48, [0.3, 1.5, 4.3], [2.3, 1.0, 1.4], 44);
TKC('g21', at(20, 0.5), 'hotelK', KT, 'luMika', face(DR, SN), -1, 0.42, 0.38, { dy: -0.06 });
SH2('h22', A(22) - 10, at(22, 0.55), 'party', DY, [1.6, 1.55, 4.8], [0.0, 1.0, -0.4], 48, [1.3, 1.5, 4.0], [0.2, 1.0, -0.2], 44);
TKC('h23', at(22, 0.55), 'party', DY, 'luAmanda', face(PA, PMi), 1, 0.46, 0.4);
TKS('h23b', at(23, 0.75), 'party', DY, 'luMika', face(PMi, PA), 0.42, 0.38, { dy: -0.04 });
TKS('g24', A(24) - 10, 'hotelK', KT, 'luMika', KID_RY, 0.42, 0.38, { dy: -0.06 });
TKC('g25', A(25) - 4, 'hotelK', KT, 'luCelia', 0, -1, 0.46, 0.4);
TKS('g26', A(26) - 2, 'hotelK', KT, 'luCelia', 10, 0.38, 0.34);
SH2('g27', A(27) - 4, at(27, 0.45), 'hotelK', KT, [-1.7, 1.5, 1.75], [-1.9, 1.0, 0.95], 34, [-1.75, 1.42, 1.55], [-1.9, 1.0, 0.95], 30);
TKS('g27b', at(27, 0.45), 'hotelK', KT, 'luCelia', -15, 0.38, 0.34);
SH2('g28', A(28) - 4, at(28, 0.6), 'hotelK', KT, [1.75, 1.5, 1.45], [3.09, 1.45, 1.9], 34, [2.1, 1.48, 1.6], [3.09, 1.45, 1.9], 28);
TKC('g28b', at(28, 0.6), 'hotelK', KT, 'luCelia', 40, 1, 0.42, 0.38);
// ANG MAGNANAKAW: the munisipyo; the bag
SH2('i29', A(29) - 18, Bn(29) + 4, 'muni', DY, [1.7, 1.6, 2.8], [0.0, 1.2, -0.8], 48, [1.5, 1.6, 2.3], [0.0, 1.2, -0.8], 44);
TKC('i30', A(30) - 4, 'muni', DY, 'luClerk', 0, -1, 0.46, 0.4);
TKC('i31', A(31) - 4, 'muni', DY, 'luCeliaP', 180, 1, 0.46, 0.4);
SH2('j32', A(32) - 14, at(32, 0.6), 'hotelK', KT, [0.2, 1.6, 4.6], [1.0, 1.1, 1.6], 48, [0.4, 1.55, 4.0], [1.0, 1.1, 1.7], 44);
TKC('j33', at(32, 0.6), 'hotelK', KT, 'luAmanda', face(AK, CJ), -1, 0.46, 0.4);
TKC('j34', A(34) - 4, 'hotelK', KT, 'luCelia', face(CJ, AK), 1, 0.44, 0.38);
TKC('j35', A(35) - 4, 'hotelK', KT, 'luAmanda', face(AK, CJ), -1, 0.44, 0.38);
SH2('j36', A(36) - 6, Bn(36) + 8, 'hotelK', KT, [-0.4, 1.55, 4.4], [1.6, 1.1, 2.2], 46, [-0.2, 1.5, 4.0], [2.0, 1.0, 3.0], 44);
// ANG SAKSI: the kakanin on the street; Mang Islaw at night
SH2('k37', A(37) - 18, at(37, 0.5), 'lako', MK, [2.9, 1.5, 3.0], [2.6, 1.0, -1.0], 48, [2.8, 1.45, 2.6], [2.6, 1.0, -1.0], 44);
TKC('k37b', at(37, 0.5), 'lako', MK, 'luCeliaP', 10, -1, 0.46, 0.4);
SH2('l38', A(38) - 18, at(38, 0.55), 'rent', NT, [1.4, 1.5, 2.0], [0.2, 1.1, -0.6], 50, [1.3, 1.45, 1.7], [0.3, 1.1, -0.6], 46, { night: true });
TKC('l39', at(38, 0.55), 'rent', NT, 'luIslawH', face(RI, RC), -1, 0.46, 0.4, { night: true });
TKC('l40', A(40) - 4, 'rent', NT, 'luIslawH', face(RI, RC), -1, 0.42, 0.38, { night: true });
TKC('l41', A(41) - 4, 'rent', NT, 'luIslawH', face(RI, RC), 1, 0.44, 0.4, { night: true, deg: 20 });
TKC('l42', A(42) - 4, 'rent', NT, 'luCeliaP', face(RC, RI), -1, 0.42, 0.38, { night: true });
TKC('l43', A(43) - 4, 'rent', NT, 'luIslawH', face(RI, RC), -1, 0.44, 0.4, { night: true });
TKC('l44', A(44) - 4, 'rent', NT, 'luIslawH', face(RI, RC), -1, 0.4, 0.36, { night: true, deg: 34 });
TKS('l45', A(45) - 4, 'rent', NT, 'luCeliaP', face(RC, RI) - 25, 0.4, 0.36, { night: true });
// ANG PAGHAHANDA: the little kitchen at night
SH2('m46', A(46) - 18, at(46, 0.6), 'rent', NT, [1.55, 1.45, 2.0], [0.7, 1.0, -0.1], 48, [1.5, 1.42, 1.8], [0.75, 1.0, -0.1], 44, { night: true });
TKS('m47', at(46, 0.6), 'rent', NT, 'luMika', 15, 0.42, 0.38, { night: true, dy: -0.06 });
TKC('m48', A(48) - 4, 'rent', NT, 'luCeliaP', 90, -1, 0.46, 0.4, { night: true, deg: 40 });
// ANG FINALS
SH2('n49', A(49) - 18, at(49, 0.5), 'hall', HL, [-0.8, 1.9, 2.8], [0.0, 2.1, -6.5], 50, [-0.6, 2.0, 1.6], [0.2, 2.1, -6.0], 46, { night: true });
TKS('n49b', at(49, 0.5), 'hall', HL, 'luHost', 10, 0.48, 0.42, { night: true });
TKC('n50', A(50) - 4, 'hall', HL, 'luAmandaG', 0, 1, 0.46, 0.4, { night: true });
SH2('n51', A(51) - 4, Bn(51) + 8, 'hall', HL, [2.7, 3.0, -4.2], [1.55, 2.5, -7.0], 44, [2.5, 2.95, -4.6], [1.55, 2.5, -7.0], 40, { night: true });
TKC('n52', A(52) - 4, 'hall', HL, 'luJudge', 20, 1, 0.46, 0.4, { night: true });
TKC('n53', A(53) - 4, 'hall', HL, 'luAmandaG', 0, 1, 0.44, 0.4, { night: true });
TKC('n54', A(54) - 4, 'hall', HL, 'luCeliaF', 0, -1, 0.44, 0.4, { night: true });
TKC('n55', A(55) - 4, 'hall', HL, 'luAmandaG', 0, 1, 0.42, 0.38, { night: true });
TKS('n56', A(56) - 4, 'hall', HL, 'luCeliaF', -15, 0.42, 0.36, { night: true });
TKC('n57', A(57) - 4, 'hall', HL, 'luAmandaG', 0, 1, 0.42, 0.38, { night: true, deg: 36 });
SH2('n58', A(58) - 4, Bn(58) + 4, 'hall', HL, [0.6, 2.6, -4.0], [0, 2.2, -5.45], 34, [0.45, 2.5, -4.4], [0, 2.2, -5.45], 30, { night: true });
TKS('n60', at(60, 0.9), 'hall', HL, 'luCeliaF', 10, 0.44, 0.4, { night: true });
TKS('n61', A(61) - 6, 'hall', HL, 'luIslawH', 180, 0.5, 0.44, { night: true, dy: -0.1 });
SH2('n62', A(62) - 6, at(62, 0.5), 'hall', HL, [-1.5, 1.85, -2.6], [-1.55, 2.1, -7.2], 52, [-1.5, 1.85, -3.0], [-1.55, 2.1, -7.2], 48, { night: true });
TKC('n62b', at(62, 0.5), 'hall', HL, 'luAmandaG', 0, -1, 0.46, 0.42, { night: true });
// KARMA: the court; the closed restaurant
SH2('o63', A(63) - 14, Bn(63) + 6, 'brgy', DY, [0.2, 1.75, 3.4], [0.0, 1.0, -0.8], 50, [0.1, 1.7, 2.8], [0.0, 1.0, -0.6], 46);
SH2('p64', A(64) - 6, Bn(64) + 8, 'open', DU, [2.6, 1.55, 4.6], [0.4, 1.6, -2.2], 48, [2.2, 1.5, 3.9], [0.1, 1.6, -2.4], 44);
// KUSINA NI PACING (a year later)
SH2('q65', A(65) - 18, at(65, 0.6), 'open', DY, [0.6, 1.7, 7.8], [0.1, 2.9, -3.0], 52, [0.5, 1.65, 7.2], [0.1, 2.9, -3.0], 50);
TKS('q66', at(65, 0.6), 'open', DY, 'luMika', 20, 0.44, 0.4, { dy: -0.04 });
SH2('r67', A(67) - 10, at(67, 0.6), 'karin', DY, [0.0, 1.6, 3.8], [0.0, 1.55, -1.5], 54, [0.0, 1.58, 3.4], [0.0, 1.55, -1.5], 52);
TKS('r67b', at(67, 0.6), 'karin', DY, 'luMika', face(KMi, KCe), 0.42, 0.38, { dy: -0.04 });
SH2('r68', A(68) - 4, Bn(68) + 6, 'karin', DY, [1.6, 1.5, -0.7], [2.0, 1.5, -2.4], 38, [1.75, 1.5, -1.0], [2.0, 1.5, -2.4], 32);
SH2('q69', A(69) - 10, Bn(69) + 4, 'open', DY, [1.6, 1.5, 1.2], [4.9, 1.35, -1.3], 40, [2.0, 1.48, 1.0], [4.9, 1.35, -1.3], 36);
TKC('r70', A(70) - 6, 'karin', DY, 'luAmandaO', 180, 1, 0.44, 0.4);
TKC('r71', A(71) - 4, 'karin', DY, 'luCeliaE', 0, -1, 0.44, 0.4);
SH2('r71b', at(71, 0.85), TT, 'karin', DY, [0.2, 1.7, 3.0], [-0.6, 1.0, -1.2], 50, [0.2, 1.75, 3.6], [-0.6, 1.05, -1.2], 52);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
SHOTS.forEach((s) => { if (!s.track && s.cam.length === 2) s.cam[1].f = Math.max(s.cam[1].f, s.b); });

const IR = [5, 14, 20, 29, 37, 49, 63, 65];
export const TRANSITIONS = [...IR.map((n) => [A(n) - 18, 'iris']), [A(12) - 14, 'iris'], [A(13) - 10, 'iris'], [A(22) - 10, 'iris'], [A(24) - 10, 'iris'], [A(32) - 14, 'iris'], [A(38) - 18, 'iris'], [A(46) - 18, 'iris']].sort((a, b) => a[0] - b[0]);
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (one at a time) =====
export const OVERLAYS = [
  { a: at(4, 0.55), b: Bn(4) + 16, k: 'kkYear', text: 'LUTO NI NANAY', sub: 'isang kwento ng Dams Studio', px: 70, subPx: 28, subDy: 58, y: 330 },
  { a: A(5) - 8, b: at(5, 0.4), k: 'chip', text: 'LABINDALAWANG TAON NA ANG NAKARAAN', col: '#ffd88a', y: 200 },
  { a: at(5, 0.55), b: Bn(5), k: 'name', name: 'ALING PACING', sub: 'kusinera, nanay ni Celia', col: '#7a5a3a', y: 1640 },
  { a: at(7, 0.1), b: Bn(7), k: 'name', name: 'CELIA', sub: 'noong bata pa', col: '#d8a020', y: 1640 },
  { a: at(9, 0.2), b: Bn(9) + 4, k: 'luBook', lines: [], girl: true },
  { a: at(11, 0.1), b: Bn(11), k: 'name', name: 'SEÑORA AMANDA', sub: 'may-ari ng restawran', col: '#7a1e3a', y: 1640 },
  { a: A(16) + 2, b: Bn(16) + 4, k: 'luPay', n: 1 },
  { a: A(20) - 14, b: at(20, 0.35), k: 'chip', text: 'NGAYON', col: '#ffd88a', y: 200 },
  { a: at(21, 0.15), b: at(21, 0.75), k: 'name', name: 'MIKA', sub: 'anak ni Celia, 8 taon', col: '#e888a4', y: 1640 },
  { a: at(30, 0.25), b: Bn(30) + 10, k: 'luReg' },
  { a: at(39, 0.1), b: at(39, 0.85), k: 'name', name: 'MANG ISLAW', sub: 'dating katulong ni Pacing', col: '#5a6a3a', y: 1640 },
  { a: A(49) - 14, b: at(49, 0.3), k: 'chip', text: 'ANG GRAND FINALS', col: '#ffd88a', y: 200 },
  { a: at(58, 0.35), b: at(60, 0.88), k: 'luBook', tv: true, lines: ['Para sa anak kong si Celia.', 'Huwag mong kalilimutan', 'ang kamias.', '— Nanay Pacing'], girlAt: 0.72, circle: true },
  { a: at(63, 0.35), b: Bn(63) + 6, k: 'luPay', n: 144 },
  { a: A(65) - 14, b: at(65, 0.45), k: 'chip', text: 'MAKALIPAS ANG ISANG TAON', col: '#ffd88a', y: 200 },
  { a: at(71, 0.9), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const lu = { on: set === 'hotelK', fire: true, bubbles: true, dishes: true, kawaliK: true, tv: set === 'hall', boxOpen: false, boxK: 0, plates: false, tvFire: true,
    court: set === 'brgy', pile: set === 'brgy', karin: set === 'karin', rentK: pre('m'), rentDoor: 0, open: null, tarp: false };
  if (pre('b') || pre('e')) lu.bubbles = pre('e');
  if (is('b13')) lu.fire = false;
  if (set === 'hall') { const op = f >= A(58) - 2; lu.boxOpen = op; lu.boxK = op ? ss(win(f, A(58) - 2, A(58) + 30)) : 0; lu.plates = f >= A(52) - 30; if (pre('a')) { lu.boxOpen = false; lu.plates = false; } }
  if (pre('l')) lu.rentDoor = is('l38') ? ss(win(f, A(38) - 6, at(38, 0.3))) * (1 - ss(win(f, at(38, 0.7), Bn(38) + 10))) : 0;
  if (set === 'open') { lu.open = is('p64') ? 'closed' : pre('q') ? 'pac' : 'sen'; lu.tarp = !is('p64'); }
  const mr = { home: true, karin: true, arch: false, rope: set === 'open' && !is('c12', 'p64'), ribbon: false, tarp: false, aptNoX: true };
  const bg = { smoke: false, grill: false, open: true, jar: false, plate: false, oath: false, gard: false, resto: false, kitJar: false, kitSign: false };
  return { rain: 0, rainX: X[set] || 0, rainZ: 5.3, kwDay: set === 'lako', wind: 0.1, kw: {}, sb: { sun: false, sabay: false, flip: null, spill: false, car: null, stall: false }, f,
    kk: { bubbles: false, labaNight: false, flood: false, bus: [0, 0], radiosOn: false, bits: false, pandesal: false, candleLit: false, pansit: false, adobo: false, noteT: false, puddle: false, noChair: false, flat: false, noRinse: false, basket: false, officeNight: false },
    hr: { talyer: 'old', board: false, bike: null, spin: 0.03 }, lu,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: set === 'party', banner2: false, noBanner: true, banner3: false, bday: set === 'party', kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: 0 },
    pw: { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, pk: { parol: false, xl: false, noTree: true, boxOut: true, door: 1, gate: 0, plates: false, food: false, feast: false, wake: false, van: null, ap: 0 },
    lp: null, ub: { flood: false }, mv: { pillow: true, bake: true, t1cups: false, t1ens: false }, mr, ps: { line: false, bench: false }, bg, ky: { sign: false, stool: false },
    lampK: S.lampK ?? (nt ? 1.1 : 0.5) }; };

// ===== actors =====
// lip-sync: dialogue only (Celia's narration has no mouth)
const SPK = { 34: 'celia', 42: 'celia', 54: 'celia', 56: 'celia', 71: 'celia',
  3: 'amanda', 11: 'amanda', 14: 'amanda', 23: 'amanda', 33: 'amanda', 35: 'amanda', 50: 'amanda', 53: 'amanda', 55: 'amanda', 57: 'amanda', 70: 'amanda',
  39: 'islaw', 40: 'islaw', 41: 'islaw', 43: 'islaw', 44: 'islaw', 61: 'islaw',
  7: 'luCeliaK', 21: 'luMika', 24: 'luMika', 47: 'luMika', 66: 'luMika',
  30: 'luClerk', 49: 'luHost', 52: 'luJudge', 59: 'luHost' };
const base = (c) => (c === 'luCeliaK' ? c : c.startsWith('luCeliaK') ? 'kidB' : c.startsWith('luCelia') ? 'celia' : c.startsWith('luAmanda') ? 'amanda' : c.startsWith('luIslaw') ? 'islaw' : c);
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
  const drop = (pred) => { const i = L.findIndex(pred); if (i >= 0) L.splice(i, 1); };
  const tremble = (o, k = 1) => { o.head = [o.head[0] + 1.5 * k * Math.sin(f * 0.9), o.head[1] + 1.2 * k * Math.sin(f * 1.3), o.head[2]]; return o; };
  const work = (o, k = 1) => { const w = f * 0.2 + (o.seed || 0); o.armR = [0.95 + 0.15 * k * Math.sin(w), 0.1, 0.55 + 0.35 * k * Math.sin(w + 1.1)]; o.armL = [0.8 + 0.1 * k * Math.sin(w * 0.7 + 2), 0.12, 0.5 + 0.2 * Math.sin(w * 0.6)]; return o; };
  const stir = (o) => { const w = f * 0.16 + (o.seed || 0); o.armR = [0.9 + 0.12 * Math.sin(w), 0.12 + 0.1 * Math.cos(w), 0.6 + 0.12 * Math.sin(w * 2)]; o.armL = 'counter'; return o; };

  // ======================= THE TV STUDIO =======================
  if (set === 'hall') { const Hh = at_(X.hall);
    AUD.forEach((c, i) => { const p = SEATS[i]; const o = sit(c, Hh(p), 180, 0.46, { seed: 40 + i, ex: 'neutral' }); o.head = [3 * Math.sin(f * 0.02 + i), 6, 0];
      if (f > A(52) && f < A(53)) o.ex = 'shock'; if (f > A(58) && f < A(62)) o.ex = 'shock'; if (f >= A(62)) o.ex = 'angry'; if (is('a1') || f > A(49) && f < A(50)) { o.ex = 'grin'; if ((f + i * 13) % 50 < 25) o.armL = o.armR = 'clap'; } });
    const isl = is('n61', 'n62', 'n62b') ? stand('luIslawH', Hh([ISA[0], ISA[1] + 0.55]), 180, { seed: 7, ex: 'angry', armL: 'relax', armR: 'point' }) : sit('luIslawH', Hh(ISA), 180, 0.46, { seed: 7, ex: 'sad' });
    if (is('n61')) { tremble(isl, 0.6); isl.armR = f % 70 < 40 ? 'point' : 'chest'; }
    const c = stand('luCeliaF', Hh(CS, DK), 0, { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' });
    const a = stand('luAmandaG', Hh(AS, DK), 0, { seed: 5, ex: 'grin', armL: 'hips', armR: 'relax' });
    const h = stand('luHost', Hh(HS, DK), -90, { seed: 9, ex: 'grin', armL: 'hold', armR: 'relax' }); prop('micH', 'luHost', 'hand', -1, [0, 0.02, 0.04], { s: 1.0 });
    const showJ = f >= A(52) - 30 && !pre('a');
    const j = showJ ? stand('luJudge', Hh(JS, DK), 20, { seed: 11, ex: 'neutral', armL: 'hold', armR: 'mouth' }) : null;
    if (j) { prop('plateA', 'luJudge', 'hand', -1, [0, 0.0, 0.08], { s: 1.0 }); prop('sandok', 'luJudge', 'hand', 1, [0, 0.06, 0.02], { s: 0.8 }); j.armR = f % 60 < 30 ? 'mouth' : 'relax'; }
    look(c, CS, [0, -5.45]); look(a, AS, [0, -5.45]);
    // the hook = the moment before the box opens (same as line 57)
    if (pre('a')) { h.armR = 'reach'; h.ex = 'neutral'; c.ex = 'neutral';
      if (f > A(3) - 4) { a.ex = 'shock'; a.armR = 'reach'; a.armL = 'reach'; tremble(a, 0.8); look(a, AS, [0, -5.45], 40); h.ex = 'shock'; h.armR = 'relax'; look(h, HS, AS, 40); }
      if (is('a4')) c.ex = 'sad'; }
    if (is('n49', 'n49b')) { h.ry = 0; h.armR = f % 80 < 40 ? 'open' : 'point'; h.head = breath(f, 9); h.ex = 'grin'; if (f > at(49, 0.7)) { h.ex = 'shock'; look(h, HS, CS, 40); } }
    if (is('n50')) { a.ex = 'grin'; a.armR = 'point'; a.armL = 'hips'; look(a, AS, CS, 40); c.ex = 'neutral'; }
    if (is('n51')) { stir(c); c.head = [-4, 22, 0]; c.ex = 'neutral'; stir(a); prop('sandok', 'luCeliaF', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 }); }
    if (is('n52')) { j.ex = 'shock'; j.armR = 'open'; look(j, JS, f % 120 < 60 ? AS : CS, 22); }
    if (is('n53')) { a.ex = 'grin'; a.armR = 'point'; look(a, AS, [0, -5.45], 40); }
    if (is('n54')) { c.ex = 'angry'; c.armR = 'open'; look(c, CS, AS, 40); a.ex = 'neutral'; }
    if (is('n55')) { a.ex = 'shock'; a.armL = 'chest'; a.armR = 'relax'; look(a, AS, CS, 40); if (f > at(55, 0.4)) { a.ex = 'grin'; a.armR = 'open'; } }
    if (is('n56')) { c.ex = 'sad'; c.armR = 'chest'; look(c, CS, AS, 40); }
    if (is('n57')) { a.ex = 'shock'; a.armR = 'reach'; a.armL = 'reach'; tremble(a, 0.9); look(a, AS, [0, -5.45], 40); h.armR = 'reach'; }
    if (is('n58')) { h.armR = 'reach'; h.armL = 'reach'; h.ex = 'shock'; drop((o) => o.p === 'micH'); }
    if (is('n60')) { c.ex = 'sad'; c.armL = c.armR = 'chest'; tremble(c, 0.3); }
    if (f >= A(61) - 6) { a.ex = 'shock'; look(a, AS, ISA, 50); tremble(a, 0.7); a.armL = 'face'; a.armR = 'relax'; c.ex = 'sad'; look(c, CS, ISA, 40); }
    if (is('n62', 'n62b')) { [['luCook1', [-2.45, -4.75], 'point'], ['luCook2', [-0.55, -4.8], 'cross']].forEach(([k, p, ar], i) => { stand(k, Hh(p), face(p, AS), { seed: 30 + i, ex: 'angry', armL: ar === 'cross' ? 'cross' : 'relax', armR: ar }); });
      a.ex = 'shock'; a.armL = 'face'; look(a, AS, [-1.4, -4.4], 50); }
    return done(); }

  // ======================= THE KITCHEN OF KUSINA NI SEÑORA =======================
  if (set === 'hotelK') { const K = at_(X.hotelK);
    // ---- 12 years ago ----
    if (pre('b')) {
      if (is('b13')) { const k = walk('luCeliaKB', A(13) - 10, at(13, 0.4), [K([2.4, 1.9]), K([0.2, 0.45]), K([-1.5, 0.35])], { seed: 3, ex: 'sad', stride: 0.5, ry: 0 }); if (f > at(13, 0.6)) k.ry = 0;
        if (!k.moving) { k.armL = k.armR = 'reach'; k.head = [20 * Math.sin(f * 0.05), 16, 0]; k.ex = f > at(13, 0.8) ? 'sad' : 'shock'; } return done(); }
      const down = f >= at(10, 0.45);
      const p = stand('luPacing', K(PC), 0, { seed: 4, ex: 'smile' }); stir(p);
      const isl = stand('luIslaw', K(IK), 0, { seed: 7, ex: 'neutral' }); work(isl, 0.6); isl.head = [0, 18, 0];
      if (!down) { const kid = sit('luCeliaK', K(SK), KID_RY, SKH, { seed: 3, ex: 'smile', armL: 'lap', armR: 'lap' }); look(kid, SK, PC, 40);
        if (is('b7')) { kid.armR = 'point'; look(p, PC, SK, 40); }
        stand('luCook1', K([0.75, -1.35]), 180, { seed: 8 }); work(L[L.length - 1], 0.8); }
      if (is('b6b', 'b8')) { p.armL = p.armR = 'read'; prop('book', 'luPacing', 'hand', 1, [0, 0.03, 0.07], { rx: -1.1, s: 1.0 }); p.head = [-6, 16, 0]; if (is('b8')) { p.ry = -40; look(p, PC, SK, 40); } }
      if (is('b9')) { p.ry = -30; look(p, PC, SK, 40); }
      if (is('b10') && !down) { const k = ss(win(f, at(10, 0.15), at(10, 0.45))); p.ex = 'sad'; p.armL = 'counter'; p.armR = 'face'; p.lean = 0.12 * k; p.head = [8 * Math.sin(f * 0.15) * k, 14 * k, 6 * k]; }
      if (down) { p.mode = 'kneel'; p.kneel = 1; p.ex = 'sleep'; p.armL = 'counter'; p.armR = 'relax'; p.head = [0, 30, 10]; p.lean = 0.2;
        const ip = [-2.1, 0.05]; isl.x = K(ip)[0]; isl.z = ip[1]; isl.ry = face(ip, PC); isl.mode = 'kneel'; isl.kneel = 1; isl.armL = isl.armR = 'reach'; isl.ex = 'shock'; isl.head = [0, 10, 0];
        stand('luCeliaK', K([-0.8, -0.2]), face([-0.8, -0.2], PC), { seed: 3, ex: 'cry', armL: 'reach', armR: 'face' }); }
      if (is('b11')) { const am = walk('luAmandaY', A(11) - 8, A(11) + 20, [K(DR), K(AK)], { seed: 5, ex: 'angry', stride: 0.75, ry: face(AK, PC) }); if (!am.moving) { am.armR = f % 60 < 34 ? 'point' : 'open'; am.armL = 'hips'; look(am, AK, PC, 40); } }
      return done(); }
    // ---- the girl becomes a dishwasher ----
    if (pre('e')) { const k = stand('luCeliaKW', K(SN), 0, { seed: 3, ex: 'sad' }); work(k, 0.7); k.head = [0, 20, 0];
      const isl = stand('luIslaw', K(IK), 0, { seed: 7, ex: 'sad' }); work(isl, 0.5); isl.head = [0, 18, 0];
      return done(); }
    // ---- now ----
    const cel = (c = 'luCelia') => { const o = stand(c, K(SN), 0, { seed: 2, ex: 'neutral' }); work(o, 0.7); o.head = [0, 18, 0]; return o; };
    if (is('g17', 'g19')) { const c = cel(); const isl = stand('luIslaw', K(IK), 0, { seed: 7 }); work(isl, 0.5); isl.head = [0, 18, 0];
      const ck = stand('luCook1', K(PC), 0, { seed: 8 }); stir(ck); prop('sandok', 'luCook1', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 });
      if (is('g19')) { const w = walk('luCook2', A(19) - 8, Bn(19), [K([-0.6, 1.5]), K([2.75, 1.9])], { seed: 9, armLw: 'carry', armRw: 'carry', stride: 0.7 }); prop('plateA', 'luCook2', 'hand', 1, [-0.12, 0.0, 0.14], { s: 1.0 });
        c.ex = 'sad'; c.armL = c.armR = 'counter'; look(c, SN, [w.x - X.hotelK, w.z], 50); }
      return done(); }
    if (is('g20', 'g21')) { const c = cel(); const m = stand('luMika', K(DR), face(DR, SN), { seed: 6, ex: 'smile', armL: 'relax', armR: 'relax' }); look(m, DR, SN, 30);
      if (is('g21')) { m.armR = 'chest'; m.armL = 'open'; c.armL = c.armR = 'counter'; look(c, SN, DR, 50); c.ex = 'smile'; }
      const ck = stand('luCook1', K(PC), 0, { seed: 8 }); stir(ck); return done(); }
    if (pre('g')) {
      const m = sit('luMika', K(SK), KID_RY, SKH, { seed: 6, ex: 'sad', armL: 'lap', armR: 'lap' }); m.head = [0, 12, 0]; if (is('g24')) { m.armL = 'chest'; look(m, SK, PC, 30); }
      const c = stand('luCelia', K(PC), 0, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' }); look(c, PC, SK, 40);
      if (is('g25')) { const t = f > at(25, 0.5); c.armR = t ? 'mouth' : 'reach'; prop('sandok', 'luCelia', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 }); c.head = t ? [0, 0, 0] : [-10, 26, 0]; }
      if (is('g26', 'g27', 'g27b')) { c.ex = 'shock'; c.armR = 'relax'; c.armL = 'mouth'; c.head = breath(f, 2); tremble(c, is('g26') ? 0.3 : 0.8); if (is('g27b')) c.ex = 'sad'; }
      if (is('g28', 'g28b')) { c.ry = 40; c.ex = 'shock'; look(c, PC, [3.1, 1.9], 50); c.armL = c.armR = 'relax'; tremble(c, 0.4); }
      return done(); }
    // ---- the frame-up ----
    if (pre('j')) {
      const inn = is('j32') && f < at(32, 0.5);
      const c = is('j36') ? walk('luCelia', A(36) - 6, Bn(36) + 8, [K(CJ), K([2.3, 2.4]), K([2.5, 4.4])], { seed: 2, ex: 'angry', stride: 0.75 })
        : inn ? walk('luCelia', A(32) - 14, at(32, 0.5), [K([2.6, 4.2]), K([2.2, 2.6]), K(CJ)], { seed: 2, ex: 'neutral', stride: 0.75, ry: face(CJ, AK) })
          : stand('luCelia', K(CJ), face(CJ, AK), { seed: 2, ex: 'shock', armL: 'relax', armR: 'relax' });
      const a = stand('luAmanda', K(AK), face(AK, CJ), { seed: 5, ex: 'angry', armL: 'hold', armR: 'relax' }); look(a, AK, [c.x - X.hotelK, c.z], 40);
      prop('bag', 'luAmanda', 'hand', -1, [0, -0.06, 0.03], { s: 0.65 });
      if (!c.moving) look(c, CJ, AK, 40);
      if (is('j33')) { a.armR = 'holdHi'; prop('money', 'luAmanda', 'hand', 1, [0, 0.03, 0.05], { s: 1.0 }); }
      if (is('j34')) { c.ex = 'cry'; c.armL = c.armR = 'chest'; a.ex = 'angry'; }
      if (is('j35')) { a.ex = 'angry'; a.armR = 'point'; look(a, AK, CJ, 50); c.ex = 'cry'; }
      if (is('j36')) { a.ex = 'grin'; a.armL = 'hold'; a.armR = 'hips'; }
      const isl = stand('luIslaw', K(IK), 0, { seed: 7, ex: 'sad' }); look(isl, IK, AK, 40);
      return done(); }
    return done(); }

  // ======================= THE RESTAURANT FRONT =======================
  if (set === 'open') { const O = at_(X.open);
    if (is('c12')) { const k = stand('luCeliaKB', O([0.3, -1.7]), 20, { seed: 3, ex: 'cry', armL: 'face', armR: 'relax' }); tremble(k, 0.4);
      stand('luIslaw', O([0.85, -1.85]), face([0.85, -1.85], [0.3, -1.7]), { seed: 7, ex: 'sad', armL: 'relax', armR: 'reach' }); return done(); }
    if (is('p64')) { walk('luAmanda', A(64) - 6, Bn(64) + 8, [O([0.0, -2.6]), O([0.4, -1.4]), O([5.5, -1.0])], { seed: 5, ex: 'sad', stride: 0.6, armLw: 'hold' }); prop('bag', 'luAmanda', 'hand', -1, [0, -0.06, 0.03], { s: 1.0 }); return done(); }
    const Q = ['kkCr1', 'kkM1', 'kkCr2', 'luGuest1', 'kkM2', 'kkCr3', 'luGuest2', 'kkCl2'];
    QUEUE.forEach((p, i) => { if (is('q69') && i === 4) return; const o = stand(Q[i], O(p), -90, { seed: 20 + i, ex: i % 3 ? 'smile' : 'neutral', armL: i % 2 ? 'cross' : 'relax' }); if ((f + i * 40) % 200 < 70) look(o, p, [p[0] - 1, p[1] + 1], 40); });
    if (is('q69')) { const a = stand('luAmandaO', O(QUEUE[4]), -90, { seed: 5, ex: 'sad', armL: 'chest', armR: 'relax' }); a.head = [0, 22, 0]; }
    if (pre('q') && !is('q69')) { const m = stand('luMika', O([-0.8, -1.5]), 25, { seed: 6, ex: 'laugh', armL: 'relax', armR: 'relax' }); if (is('q66')) { m.armL = m.armR = f % 40 < 20 ? 'wave' : 'open'; m.ry = 15; }
      const c = stand('luCeliaE', O([0.2, -2.7]), 0, { seed: 2, ex: 'smile' }); look(c, [0.2, -2.7], [-0.8, -1.5], 40); }
    if (pre('f')) { stand('luCook2', O([-0.3, -2.75]), 30, { seed: 9, ex: 'smile', armL: 'hold', armR: 'wave' }); prop('plateA', 'luCook2', 'hand', -1, [0, 0, 0.08], { s: 1.0 }); }
    return done(); }

  // ======================= AMANDA'S HOUSE (12 years ago) =======================
  if (set === 'sala') { const Sa = at_(X.sala);
    const a = stand('luAmandaY', Sa(SA), -45, { seed: 5, ex: 'smile', armL: 'relax', armR: f % 120 < 70 ? 'reach' : 'relax' }); look(a, SA, SC, 40);
    const k = stand('luCeliaKB', Sa(SC), 15, { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }); look(k, SC, SA, 40); k.head[1] += 10;
    if (f > at(14, 0.45)) { a.ex = 'grin'; a.armR = 'point'; a.armL = 'hips'; k.ex = 'shock'; }
    return done(); }

  // ======================= THE BIRTHDAY PARTY =======================
  if (set === 'party') { const P = at_(X.party);
    const g = [['kkCr4', [-2.0, -0.2]], ['kkCl3', [-2.6, 0.4]], ['hrStud1', [1.9, -0.9]], ['hrStud2', [2.5, -0.4]], ['luGuest1', [-1.6, 1.2]], ['luGuest2', [2.0, 1.1]]];
    g.forEach(([c, p], i) => { const o = stand(c, P(p), face(p, PA), { seed: 30 + i, ex: is('h23', 'h23b') ? 'shock' : 'smile', armL: i % 2 ? 'hold' : 'relax' }); look(o, p, is('h22') ? [p[0] + 1, p[1]] : PMi, 40); });
    const c = stand('luCelia', P(PCe), -30, { seed: 2, ex: 'neutral', armL: 'reach', armR: 'hold' }); c.head = [0, 22, 0]; prop('sack', 'luCelia', 'hand', 1, [0, -0.08, 0.02], { s: 0.8 });
    const m = stand('luMika', P(PMi), face(PMi, PA), { seed: 6, ex: 'smile', armL: 'relax', armR: 'reach' }); if (is('h22')) { m.ry = 20; m.head = [0, 20, 0]; m.ex = 'neutral'; }
    const a = stand('luAmanda', P(PA), face(PA, PMi), { seed: 5, ex: 'grin', armL: 'hips' }); const ap = stand('luApo', P(PAp), face(PAp, PMi), { seed: 12, ex: 'smile' });
    if (is('h23', 'h23b')) { a.ex = 'angry'; a.armR = 'point'; look(a, PA, PMi, 40); m.ex = is('h23b') ? 'cry' : 'shock'; m.armR = 'relax'; m.armL = 'chest'; c.ex = 'sad'; look(c, PCe, PMi, 50); ap.ex = 'grin'; }
    return done(); }

  // ======================= THE MUNISIPYO =======================
  if (set === 'muni') { const M = at_(X.muni);
    const k = stand('luClerk', M(MC), 0, { seed: 11, ex: 'neutral', armL: 'counter', armR: 'counter' }); look(k, MC, MCe, 30);
    const c = is('i29') ? walk('luCeliaP', A(29) - 18, Bn(29), [M([1.3, 2.0]), M(MCe)], { seed: 2, ex: 'neutral', stride: 0.7, ry: 180 }) : stand('luCeliaP', M(MCe), 180, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'relax' });
    if (is('i30')) { k.ex = 'sad'; k.armR = f % 80 < 40 ? 'open' : 'counter'; }
    if (is('i31')) { c.ex = 'shock'; c.armL = 'mouth'; tremble(c, 0.5); }
    return done(); }

  // ======================= SELLING KAKANIN ON THE STREET =======================
  if (set === 'lako') { const Lk = at_(X.lako);
    const c = stand('luCeliaP', Lk(LC), 10, { seed: 2, ex: 'sad', armL: 'carry', armR: 'carry' }); prop('bilao', 'luCeliaP', 'hand', 1, [-0.12, 0.02, 0.16], { s: 1.0 });
    stand('luMika', Lk(LM), 20, { seed: 6, ex: 'sad', armL: 'relax', armR: f % 90 < 45 ? 'wave' : 'relax' });
    [['luCook1', [3.35, -0.7]], ['luCook2', [3.9, -1.05]]].forEach(([k, p], i) => { const o = stand(k, Lk(p), face(p, LC), { seed: 30 + i, ex: 'laugh', armL: i ? 'mouth' : 'hips', armR: 'point' }); look(o, p, LC, 30); });
    look(c, LC, [3.6, -0.9], 50); c.head[1] += 10;
    return done(); }

  // ======================= THE BARONG-BARONG =======================
  if (set === 'rent') { const R = at_(X.rent);
    if (pre('m')) { const c = stand('luCeliaP', R(RCk), 90, { seed: 2, ex: 'neutral' }); stir(c); prop('sandok', 'luCeliaP', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 }); c.head = [0, 18, 0];
      const m = stand('luMika', R(RMk, 0.32), 15, { seed: 6, ex: 'stern', armL: 'counter', armR: 'counter' }); work(m, 0.5); m.head = [0, 22, 0]; prop('knife', 'luMika', 'hand', 1, [0, 0.0, 0.04], { s: 0.8, rx: -1.4 });
      if (is('m47')) { m.ex = 'smile'; look(m, RMk, RCk, 40); }
      if (is('m48')) { c.ex = 'sad'; c.head = [0, 22, 0]; }
      return done(); }
    const inn = is('l38') && f < at(38, 0.6), gone = is('l38') && f < at(38, 0.2);
    const i = gone ? null : inn ? walk('luIslawH', at(38, 0.2), at(38, 0.6), [R([2.4, -0.7]), R(RI)], { seed: 7, ex: 'sad', stride: 0.55, ry: face(RI, RC) }) : stand('luIslawH', R(RI), face(RI, RC), { seed: 7, ex: 'sad', armL: 'chest', armR: 'relax' });
    const cp = is('l38') ? [0.5, 0.0] : RC;
    const c = is('l38') ? stand('luCeliaP', R(cp), 90, { seed: 2, ex: 'shock' }) : sit('luCeliaP', R(RC), face(RC, RI), 0.48, { seed: 2, ex: 'sad', armL: 'lap', armR: 'lap' });
    const m = sit('luMika', R(RM), 20, 0.48, { seed: 6, ex: 'sad' }); look(m, RM, RI, 40);
    if (i && !i.moving) look(i, RI, RC, 30); look(c, cp, i ? RI : [1.7, -0.7], 40);
    if (i && !is('l38')) { i.armR = f % 90 < 45 ? 'open' : 'chest'; tremble(i, 0.5); }
    if (is('l40')) { i.ex = 'sad'; i.armL = 'face'; c.ex = 'shock'; }
    if (is('l41')) { i.head[1] += 16; }
    if (is('l42')) { c.ex = 'stern'; c.armR = 'reach'; }
    if (is('l43', 'l44')) { i.ex = 'stern'; i.armR = 'point'; }
    if (is('l45')) { c.ex = 'stern'; }
    return done(); }

  // ======================= THE COURT =======================
  if (set === 'brgy') { const B = at_(X.brgy);
    sit('luJudge', B(CJd), 0, 0.46, { seed: 11, ex: 'stern', armL: 'counter', armR: 'counter' });
    const c = sit('luCeliaP', B(CCe), 90, 0.46, { seed: 2, ex: 'stern', armL: 'counter', armR: f > at(63, 0.2) ? 'reach' : 'counter' });
    const a = sit('luAmanda', B(CAm), -90, 0.46, { seed: 5, ex: 'sad', armL: 'lap', armR: 'face' }); a.head = [0, 18, 0];
    [['kkCr1', [-2.0, 1.6]], ['kkM1', [2.0, 1.6]], ['luCook1', [-2.5, 0.9]], ['luCook2', [2.5, 0.9]]].forEach(([k, p], i) => { stand(k, B(p), face(p, [0, 0.2]), { seed: 30 + i, ex: 'stern', armL: 'cross', armR: 'cross' }); });
    look(c, CCe, CJd, 50);
    return done(); }

  // ======================= KUSINA NI PACING =======================
  if (set === 'karin') { const Kr = at_(X.karin);
    const c = stand('luCeliaE', Kr(KCe), 0, { seed: 2, ex: 'smile' }); stir(c); c.head = [0, 14, 0];
    const m = sit('luMika', Kr(KMi), face(KMi, KCe), 0.44, { seed: 6, ex: 'smile', armL: 'lap', armR: 'hold' }); prop('sandok', 'luMika', 'hand', 1, [0, 0.02, 0.03], { s: 0.8 }); look(m, KMi, KCe, 40);
    [['kkCr4', [-1.2, 0.2]], ['kkCl3', [1.25, 0.2]], ['hrStud3', [1.25, 1.1]]].forEach(([k, p], i) => { sit(k, Kr(p), p[1] < 0.6 ? 0 : 180, 0.45, { seed: 40 + i, ex: 'smile', armL: 'counter', armR: 'counter' }); });
    if (is('r70', 'r71', 'r71b')) { const a = stand('luAmandaO', Kr(KAm), 180, { seed: 5, ex: 'sad', armL: 'chest', armR: 'relax' }); a.head = [0, 16, 0]; c.armL = 'relax'; c.armR = 'relax'; look(c, KCe, KAm, 30);
      if (is('r71', 'r71b')) { c.armR = 'offer'; c.armL = 'offer'; c.ex = 'smile'; prop('plateA', 'luCeliaE', 'hand', 1, [-0.1, 0.0, 0.12], { s: 1.0 }); if (f > at(71, 0.7)) { a.ex = 'moved'; a.head = breath(f, 5); } }
      if (is('r71b')) { m.ex = 'laugh'; } }
    if (is('r67b')) m.ex = 'laugh';
    return done(); }
  return done(); };
