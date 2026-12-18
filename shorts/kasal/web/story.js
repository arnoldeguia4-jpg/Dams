// "Sinangla Ko ang Singsing": shots, cameras, actors and overlays keyed to timing.js (30 fps). Carla's point of view.
// Sets (world.js): mall (proposal), kanto (street: barangay hall, Sanglaan ni Aling Mercy, the small store, palengke + Carla's stall),
// pawnI (inside the sanglaan), garden (Aling Nenita's house), kwarto2 (Carla's room at night), party (Mercy's yard), flash (Nanay Rosing's room).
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
const MA = at3(X.mall), KT = at3(X.kanto), PI = at3(X.pawnI), GD = at3(X.garden), KW = at3(X.kwarto2), PY = at3(X.party), FL = at3(X.flash);

// ===== places (local to each set) =====
// mall: Trixie under the flower arch, Paolo kneeling in front of her, three shoppers, Carla watching from the back
const TX = [-0.5, -1.15], PK = [0.45, -1.5], PK2 = [0.35, -1.45], S1 = [-1.7, -0.2], S2 = [1.4, -0.35], S3 = [2.4, 0.6], CA = [2.9, 2.9], CA2 = [5.0, 5.4];
const RY_T = face(TX, PK), RY_P = face(PK, TX), RY_CA = face(CA, TX), RY_PC = face(PK2, CA) - 15;
// kanto: Carla behind her stall, the customer, Paolo at the stall; outside the sanglaan (cash + hug); barangay; the store
const CS = [7.3, -1.9], C1 = [6.45, -0.75], P8 = [8.7, -1.1], DOOR = [-2.1, -2.25], CQ = [-2.0, -0.9], PQ = [-1.62, -0.9];
const PN = [-9.8, -1.0];                                   // Paolo on the phone at night (barangay end of the street)
const M56 = [-0.55, -1.55], C56 = [0.4, -0.9], T57 = [1.3, -0.35], SHUT = [1.3, -3.0];
const SC = [1.3, -2.45], Q1 = [1.1, -1.25], Q2 = [1.85, -0.5], Q3 = [2.55, 0.15], Q4 = [3.25, 0.75];
// sanglaan interior: Mercy behind the counter window (x -0.9), Carla in front of it
const MW = [-1.0, -1.0], CW = [-0.9, 0.35];
// garden: Nenita waters the pot at (-1.6, 0.2); Carla comes in through the gate (2.2, 3.4)
const NW = [-2.3, -0.5], NPOT = [-1.6, 0.2], CG = [0.6, 1.0], GATE = [2.2, 3.4], GOUT = [2.2, 4.6];
// Carla's room: sitting on the bed edge (bed front edge z -0.6, top 0.45)
const CB = [-0.3, -0.72];
// party: Paolo with the mic, Trixie beside him, Mercy, Carla, Nenita comes in
const PP = [-0.6, -2.2], TP = [0.25, -2.3], MP = [1.6, -1.0], MS = [-1.75, -1.75], CP = [-1.9, -0.3], NP = [0.9, -1.1], PK49 = [-1.75, -1.0];
const RY_PP = 15, RY_TP = face(TP, PP), RY_MP = face(MP, PP), RY_NP = face(NP, PP), RY_K49 = face(PK49, CP), RY_CP = face(CP, PK49);
// flashback: Nanay sits on the bed edge facing +x; young Carla on the chair facing her
const NR = [-0.33, -0.6], CY = [0.55, -0.5];

// ===== shots =====
const DAY = 'day', NT = 'night';
// HOOK (no text): the mall proposal seen by Carla
TKS('h1', 0, 'mall', 'mall', 'carlaV', RY_CA + 22, 0.72, 0.62, { fov: 32, dy: -0.2 });
SH('h2a', A(2) - 6, 'mall', 'mall', [C(A(2) - 6, MA([-0.9, 1.35, 1.6]), MA([0.0, 0.95, -1.35]), 44), C(at(2, 0.55), MA([-0.75, 1.3, 1.1]), MA([0.0, 0.95, -1.35]), 42)]);
TKS('h2b', at(2, 0.55), 'mall', 'mall', 'trixie', RY_T - 40, 0.8, 0.7, { fov: 32, dy: -0.22 });
TKC('h3', A(3) - 8, 'mall', 'mall', 'pao', RY_P, 1, 0.85, 0.75, { deg: 40, dy: -0.25, kicks: [[A(3) + 10, 0.01]] });
// THE RING OF NANAY: Carla's kakanin stall in front of the palengke
SH('s4a', A(4) - 10, 'kanto', DAY, [C(A(4) - 10, KT([8.0, 2.3, 6.0]), KT([7.9, 1.9, -2.5]), 48), C(at(4, 0.55), KT([7.8, 1.7, 3.6]), KT([7.4, 1.25, -1.4]), 42)]);
TKC('s4b', at(4, 0.55), 'kanto', DAY, 'carla', 0, -1, 0.78, 0.68, { deg: 28 });
TKS('s5', A(5) - 6, 'kanto', DAY, 'carla', 18, 0.76, 0.66, { fov: 32, dy: -0.2 });
TKS('s5b', at(5, 0.5), 'kanto', DAY, 'carla', 10, 0.44, 0.38, { part: 'hand', side: -1, fov: 32, dy: 0.1, up: 0.06 });
SH('f6a', A(6) - 10, 'flash', 'flash', [C(A(6) - 10, FL([0.2, 1.3, 1.6]), FL([0.05, 1.05, -0.55]), 52), C(at(6, 0.4), FL([0.15, 1.28, 1.45]), FL([0.05, 1.05, -0.55]), 50)], { fx: { sat: 0.65, warm: 0.35, vig: 0.55 } });
TKC('f6b', at(6, 0.4), 'flash', 'flash', 'rosing', 90, 1, 0.74, 0.64, { deg: 32, fx: { sat: 0.65, warm: 0.35, vig: 0.55 } });
TKC('s7', A(7) - 6, 'kanto', DAY, 'carla', 0, 1, 0.72, 0.6, { deg: 25 });
SH('s7b', at(7, 0.55), 'kanto', DAY, [C(at(7, 0.55), KT([7.25, 1.45, -0.35]), KT([7.15, 1.2, -1.9]), 46), C(Bn(7), KT([7.22, 1.42, -0.55]), KT([7.15, 1.2, -1.9]), 42)]);
SH('s8', A(8) - 6, 'kanto', DAY, [C(A(8) - 6, KT([8.3, 1.6, 2.6]), KT([8.0, 1.1, -1.3]), 48), C(Bn(8), KT([8.2, 1.55, 2.0]), KT([8.0, 1.1, -1.3]), 46)], { fx: { warm: 0.2 } });
TKC('s9', A(9) - 4, 'kanto', DAY, 'pao', face(P8, CS), 1, 0.8, 0.7, { deg: 30, fx: { warm: 0.2 } });
SH('s10', A(10) - 6, 'kanto', DAY, [C(A(10) - 6, KT([8.0, 1.45, 1.75]), KT([8.0, 1.15, -1.4]), 54), C(Bn(10), KT([8.0, 1.42, 1.45]), KT([8.0, 1.15, -1.4]), 54)]);
// THE CALL (night)
SH('r11', A(11) - 10, 'kwarto2', 'home', [C(A(11) - 10, KW([1.1, 1.4, 1.35]), KW([-0.3, 1.0, -0.7]), 44), C(Bn(11), KW([0.8, 1.3, 0.9]), KW([-0.3, 1.05, -0.7]), 40)], { night: true });
TKC('n12a', A(12) - 4, 'kanto', NT, 'pao', 20, -1, 0.8, 0.7, { deg: 28, night: true, dy: 0.02 });
TKC('r12b', at(12, 0.55), 'kwarto2', 'home', 'carlaV', 0, 1, 0.76, 0.66, { deg: 25, night: true });
TKS('r13', A(13) - 4, 'kwarto2', 'home', 'carlaV', -32, 0.85, 0.75, { fov: 32, dy: -0.22, night: true });
// THE PAWNSHOP
SH('k14a', A(14) - 10, 'kanto', DAY, [C(A(14) - 10, KT([-2.9, 2.4, 6.1]), KT([-2.9, 1.9, -2.6]), 58), C(at(14, 0.45), KT([-2.8, 2.3, 5.8]), KT([-2.9, 1.85, -2.6]), 58)]);
SH('p14b', at(14, 0.45), 'pawnI', 'mkt', [C(at(14, 0.45), PI([1.1, 1.5, 1.8]), PI([-0.9, 1.15, -0.4]), 42), C(Bn(14), PI([0.9, 1.45, 1.4]), PI([-0.9, 1.15, -0.4]), 40)]);
TKS('p14c', at(14, 0.72), 'pawnI', 'mkt', 'carlaV', 190, 0.44, 0.38, { part: 'hand', side: 1, fov: 34, dy: 0.12 });
SH('p15', A(15) - 4, 'pawnI', 'mkt', [C(A(15) - 4, PI([0.35, 1.45, 0.95]), PI([-1.0, 1.36, -1.0]), 32), C(Bn(15), PI([0.25, 1.45, 0.8]), PI([-1.0, 1.36, -1.0]), 30)]);
TKS('p16', A(16) - 4, 'pawnI', 'mkt', 'mercy', 25, 0.64, 0.56, { fov: 32 });
SH('p17', A(17) - 4, 'pawnI', 'mkt', [C(A(17) - 4, PI([-0.3, 1.5, -1.55]), PI([-0.9, 1.36, 0.35]), 34), C(Bn(17), PI([-0.35, 1.5, -1.45]), PI([-0.9, 1.36, 0.35]), 32)]);
SH('k18', A(18) - 6, 'kanto', DAY, [C(A(18) - 6, KT([-1.75, 1.5, 2.2]), KT([-1.8, 1.1, -0.9]), 42), C(at(18, 0.5), KT([-1.8, 1.45, 1.6]), KT([-1.8, 1.15, -0.9]), 38)]);
SH('k18b', at(18, 0.5), 'kanto', DAY, [C(at(18, 0.5), KT([-2.9, 1.5, 0.6]), KT([-1.7, 1.35, -0.9]), 38), C(Bn(18), KT([-2.75, 1.5, 0.4]), KT([-1.7, 1.35, -0.9]), 34)]);
TKS('k19', A(19) - 4, 'kanto', DAY, 'pao', face(PQ, CQ) + 65, 0.7, 0.62, { fov: 32 });
// THE MOTHER WHO ISN'T SICK
TKC('s20', A(20) - 10, 'kanto', DAY, 'carla', 0, 1, 0.76, 0.66, { deg: 25, dy: 0.04, fx: { sat: 0.85 } });
SH('g21', A(21) - 6, 'garden', DAY, [C(A(21) - 6, GD([0.4, 1.5, -0.4]), GD([2.2, 1.1, 3.6]), 44), C(Bn(21), GD([0.0, 1.5, -0.6]), GD([1.0, 1.1, 1.6]), 42)]);
SH('g22', A(22) - 4, 'garden', DAY, [C(A(22) - 4, GD([0.3, 1.45, 1.7]), GD([-2.1, 0.95, -0.4]), 40), C(Bn(22), GD([-0.2, 1.4, 1.2]), GD([-2.1, 0.95, -0.4]), 36)]);
TKC('g23', A(23) - 4, 'garden', DAY, 'nenita', face(NW, CG), -1, 0.8, 0.7, { deg: 25 });
TKS('g24', A(24) - 4, 'garden', DAY, 'carlaV', face(CG, NW), 1.25, 1.05, { fov: 36, dy: -0.35, kicks: [[at(24, 0.25), 0.012]] });
SH('r25', A(25) - 10, 'kwarto2', 'home', [C(A(25) - 10, KW([1.0, 1.35, 1.2]), KW([-0.3, 0.85, -0.7]), 42), C(Bn(25), KW([0.6, 1.3, 0.7]), KW([-0.3, 0.9, -0.7]), 38)], { night: true });
TKS('r26', A(26) - 6, 'kwarto2', 'home', 'carlaV', -15, 0.66, 0.56, { fov: 32, night: true, fx: { sat: 0.8 } });
// THE PROPOSAL
SH('m27', A(27) - 10, 'mall', 'mall', [C(A(27) - 10, MA([1.0, 1.5, 5.0]), MA([4.0, 1.1, 1.5]), 44), C(Bn(27), MA([1.3, 1.5, 4.7]), MA([3.2, 1.15, 2.0]), 42)]);
SH('m28', A(28) - 6, 'mall', 'mall', [C(A(28) - 6, MA([-0.9, 1.35, 1.6]), MA([0.0, 0.95, -1.35]), 44), C(Bn(28), MA([-0.75, 1.3, 1.1]), MA([0.0, 0.95, -1.35]), 42)]);
TKC('m29', A(29) - 4, 'mall', 'mall', 'trixie', RY_T, -1, 0.8, 0.72, { deg: 30 });
SH('m30a', A(30) - 4, 'mall', 'mall', [C(A(30) - 4, MA([-0.3, 1.9, 5.8]), MA([-0.15, 1.1, -1.3]), 54), C(at(30, 0.5), MA([-0.25, 1.85, 5.3]), MA([-0.15, 1.1, -1.3]), 54)]);
TKS('m30b', at(30, 0.5), 'mall', 'mall', 'carlaV', RY_CA + 25, 1.2, 1.05, { fov: 36, dy: -0.36 });
TKS('m31', A(31) - 4, 'mall', 'mall', 'pao', RY_PC + 30, 0.82, 0.7, { fov: 32, kicks: [[at(31, 0.5), 0.01]] });
TKS('m32', A(32) - 4, 'mall', 'mall', 'trixie', 55, 0.8, 0.72, { fov: 33 });
TKC('m33', A(33) - 4, 'mall', 'mall', 'pao', face(PK2, TX), 1, 0.8, 0.72, { deg: 38 });
SH('m34', A(34) - 6, 'mall', 'mall', [C(A(34) - 6, MA([5.6, 1.5, 6.1]), MA([3.0, 1.3, 2.9]), 40), C(Bn(34), MA([6.3, 1.5, 6.5]), MA([4.9, 1.3, 5.2]), 40)]);
// THE DAUGHTER OF ALING MERCY
SH('k35', A(35) - 10, 'kanto', DAY, [C(A(35) - 10, KT([-2.9, 2.4, 6.1]), KT([-2.9, 1.9, -2.6]), 58), C(at(35, 0.45), KT([-2.8, 2.3, 5.8]), KT([-2.9, 1.85, -2.6]), 58)]);
SH('p35b', at(35, 0.45), 'pawnI', 'mkt', [C(at(35, 0.45), PI([0.6, 1.45, 1.7]), PI([-0.95, 1.15, -0.6]), 42), C(Bn(35), PI([0.3, 1.4, 1.2]), PI([-0.95, 1.2, -0.6]), 40)]);
SH('p36', A(36) - 4, 'pawnI', 'mkt', [C(A(36) - 4, PI([-0.2, 1.25, 1.05]), PI([-1.0, 1.25, -1.0]), 36), C(Bn(36), PI([-0.25, 1.25, 0.85]), PI([-1.0, 1.25, -1.0]), 34)]);
SH('p37', A(37) - 4, 'pawnI', 'mkt', [C(A(37) - 4, PI([-0.3, 1.5, -1.5]), PI([-0.9, 1.38, 0.35]), 32), C(Bn(37), PI([-0.35, 1.5, -1.4]), PI([-0.9, 1.38, 0.35]), 30)], { kicks: [[A(37) + 4, 0.012]] });
SH('p38', A(38) - 4, 'pawnI', 'mkt', [C(A(38) - 4, PI([0.6, 1.5, 0.5]), PI([-0.9, 1.05, -0.25]), 40), C(Bn(38), PI([0.4, 1.45, 0.3]), PI([-0.9, 1.05, -0.25]), 38)]);
TKS('p39', A(39) - 4, 'pawnI', 'mkt', 'mercy', 25, 0.64, 0.55, { fov: 32 });
// THE ENGAGEMENT PARTY (night)
SH('y40a', A(40) - 10, 'party', 'party', [C(A(40) - 10, PY([0.2, 4.2, 7.4]), PY([-0.4, 0.6, -1.2]), 52), C(at(40, 0.55), PY([0.0, 3.8, 6.8]), PY([-0.4, 0.7, -1.4]), 52)], { night: true });
SH('y40b', at(40, 0.55), 'party', 'party', [C(at(40, 0.55), PY([0.5, 1.5, 0.5]), PY([-0.15, 1.35, -2.2]), 46), C(Bn(40), PY([0.3, 1.5, 0.0]), PY([-0.15, 1.35, -2.2]), 44)], { night: true });
TKC('y41', A(41) - 4, 'party', 'party', 'paoB', RY_PP, 1, 0.8, 0.7, { deg: 25, night: true });
TKC('y42', A(42) - 4, 'party', 'party', 'mercy', RY_MP, 1, 0.8, 0.7, { deg: 35, night: true });
SH('y43', A(43) - 6, 'party', 'party', [C(A(43) - 6, PY([-3.3, 1.5, 0.2]), PY([-0.8, 1.2, -1.8]), 46), C(Bn(43), PY([-3.2, 1.5, -0.2]), PY([-1.6, 1.3, -2.0]), 42)], { night: true });
SH('y44a', A(44) - 4, 'party', 'party', [C(A(44) - 4, PY([-3.2, 1.55, -1.1]), PY([-2.3, 1.45, -2.5]), 38), C(at(44, 0.28), PY([-3.0, 1.55, -1.4]), PY([-2.3, 1.45, -2.5]), 34)], { night: true });
TKC('y44b', at(44, 0.28), 'party', 'party', 'paoB', RY_PP, 1, 0.74, 0.64, { deg: 25, night: true, kicks: [[at(44, 0.3), 0.01]] });
TKC('y44c', at(44, 0.55), 'party', 'party', 'trixieP', RY_TP, -1, 0.78, 0.7, { deg: 30, night: true });
SH('y44d', at(44, 0.78), 'party', 'party', [C(at(44, 0.78), PY([0.3, 1.75, -0.9]), PY([0.2, 0.85, 2.5]), 52), C(Bn(44), PY([0.3, 1.7, -0.6]), PY([0.2, 0.85, 2.5]), 50)], { night: true });
TKC('y45', A(45) - 6, 'party', 'party', 'nenitaP', RY_NP, 1, 0.8, 0.7, { deg: 30, night: true });
SH('y46', A(46) - 4, 'party', 'party', [C(A(46) - 4, PY([2.8, 1.6, 4.8]), PY([-0.2, 1.0, -0.9]), 46), C(Bn(46), PY([2.3, 1.5, 3.8]), PY([-0.2, 1.0, -0.9]), 42)], { night: true });
TKC('y47', A(47) - 4, 'party', 'party', 'trixieP', RY_TP, -1, 0.8, 0.7, { deg: 32, night: true });
SH('y48', A(48) - 4, 'party', 'party', [C(A(48) - 4, PY([-0.1, 1.45, 0.9]), PY([-0.2, 1.15, -2.25]), 42), C(Bn(48), PY([-0.15, 1.4, 0.6]), PY([-0.25, 1.1, -2.0]), 40)], { night: true, kicks: [[at(48, 0.6), 0.014]] });
SH('y49a', A(49) - 8, 'party', 'party', [C(A(49) - 8, PY([0.3, 1.4, 1.0]), PY([-1.6, 0.9, -0.9]), 44), C(at(49, 0.4), PY([0.1, 1.3, 0.7]), PY([-1.65, 0.8, -0.95]), 42)], { night: true });
TKS('y49b', at(49, 0.4), 'party', 'party', 'paoB', RY_K49 - 35, 0.76, 0.66, { fov: 32, night: true, up: 0.12 });
TKS('y50', A(50) - 4, 'party', 'party', 'carlaP', RY_CP - 45, 0.74, 0.66, { fov: 32, night: true });
TKS('y51a', A(51) - 4, 'party', 'party', 'carlaP', RY_CP - 45, 0.7, 0.62, { fov: 32, night: true });
SH('y51b', at(51, 0.55), 'party', 'party', [C(at(51, 0.55), PY([-0.1, 1.55, 1.8]), PY([-2.0, 1.0, -1.2]), 48), C(Bn(51), PY([-0.2, 1.55, 1.6]), PY([-2.0, 1.0, -1.2]), 46)], { night: true });
SH('b52', A(52) - 10, 'kanto', DAY, [C(A(52) - 10, KT([-6.0, 1.8, 4.6]), KT([-7.5, 1.35, -2.2]), 44), C(Bn(52), KT([-6.4, 1.7, 3.6]), KT([-7.6, 1.35, -2.2]), 44)]);
// THE RANSOM
SH('p53', A(53) - 10, 'pawnI', 'mkt', [C(A(53) - 10, PI([2.0, 1.5, 1.4]), PI([-1.0, 1.1, -0.35]), 48), C(Bn(53), PI([1.9, 1.48, 1.2]), PI([-1.0, 1.1, -0.35]), 46)]);
TKS('p54', A(54) - 4, 'pawnI', 'mkt', 'mercy', 25, 0.66, 0.56, { fov: 32 });
SH('p55', A(55) - 4, 'pawnI', 'mkt', [C(A(55) - 4, PI([-0.3, 1.45, -1.5]), PI([-0.9, 1.3, 0.35]), 34), C(Bn(55), PI([-0.35, 1.45, -1.4]), PI([-0.9, 1.32, 0.35]), 31)], { fx: { warm: 0.25 } });
SH('k56', A(56) - 10, 'kanto', DAY, [C(A(56) - 10, KT([-2.4, 1.5, 3.0]), KT([-0.25, 1.2, -1.4]), 46), C(at(56, 0.5), KT([-2.2, 1.45, 2.6]), KT([-0.25, 1.2, -1.4]), 44)]);
TKC('k56b', at(56, 0.5), 'kanto', DAY, 'mercy', face(M56, C56), 1, 0.8, 0.7, { deg: 30 });
TKC('k57', A(57) - 6, 'kanto', DAY, 'trixie', face(T57, C56), 1, 0.8, 0.72, { deg: 30 });
// THE NEW BEGINNING
SH('z58a', A(58) - 10, 'kanto', DAY, [C(A(58) - 10, KT([1.6, 2.1, 5.6]), KT([1.4, 1.6, -2.6]), 44), C(at(58, 0.55), KT([1.6, 1.8, 3.8]), KT([1.4, 1.4, -2.4]), 42)], { fx: { warm: 0.18 } });
TKC('z58b', at(58, 0.55), 'kanto', DAY, 'carlaW', 0, 1, 0.78, 0.68, { deg: 28, fx: { warm: 0.18 } });
SH('k59a', A(59) - 6, 'kanto', DAY, [C(A(59) - 6, KT([-5.6, 1.45, 2.4]), KT([-3.2, 1.0, 0.8]), 42), C(at(59, 0.55), KT([-5.3, 1.4, 2.0]), KT([-3.3, 1.0, 0.8]), 40)], { fx: { sat: 0.85 } });
TKC('k59b', at(59, 0.55), 'kanto', DAY, 'paoS', face([-3.6, 0.9], SC), 1, 0.8, 0.72, { deg: 25, fx: { sat: 0.85 } });
TKS('f60', A(60) - 10, 'flash', 'flash', 'rosing', 110, 0.8, 0.66, { fov: 33, fx: { sat: 0.6, warm: 0.4, vig: 0.6, bloom: 0.5 } });
TKS('z61', A(61) - 6, 'kanto', DAY, 'carlaW', 18, 0.8, 0.7, { fov: 32, dy: -0.22, fx: { warm: 0.2 } });
SH('z62', A(62) - 6, 'kanto', DAY, [C(A(62) - 6, KT([1.5, 1.6, 2.0]), KT([1.3, 1.45, -2.4]), 40), C(at(62, 0.5), KT([1.5, 2.4, 4.6]), KT([1.3, 1.6, -2.5]), 44), C(TOTAL, KT([1.4, 4.0, 6.0]), KT([1.3, 1.8, -2.6]), 48)], { fx: { warm: 0.22, vig: 0.45 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(6) - 10, 'zoom'], [A(7) - 6, 'zoom'], [A(11) - 10, 'whip'], [A(14) - 10, 'iris'], [A(20) - 10, 'whip'], [A(21) - 6, 'zoom'], [A(25) - 10, 'whip'],
  [A(27) - 10, 'iris'], [A(35) - 10, 'whip'], [A(40) - 10, 'iris'], [A(52) - 10, 'whip'], [A(53) - 10, 'zoom'], [A(56) - 10, 'whip'], [A(58) - 10, 'iris'], [A(60) - 10, 'zoom'], [A(61) - 6, 'zoom']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text in the first or last seconds; cards never over a face) =====
export const OVERLAYS = [
  { a: at(4, 0.3), b: at(4, 0.85), k: 'name', name: 'CARLA', sub: 'nagtitinda ng kakanin', col: '#b89ad8', y: 1660 },
  { a: at(8, 0.55), b: Bn(8) + 6, k: 'name', name: 'PAOLO', sub: 'boyfriend ni Carla, 3 taon na', col: '#3ac8c8', y: 1660 },
  { a: A(11) + 4, b: at(12, 0.25), k: 'call', name: 'Paolo ❤', pick: 0.55, y: 260 },
  { a: at(15, 0.05), b: at(15, 0.5), k: 'name', name: 'ALING MERCY', sub: 'may-ari ng sanglaan', col: '#2a9a6a', y: 1660 },
  { a: A(20) - 4, b: Bn(20), k: 'seen', y: 330 },
  { a: at(23, 0.05), b: at(23, 0.5), k: 'name', name: 'ALING NENITA', sub: 'nanay ni Paolo', col: '#f2d24a', y: 1660 },
  { a: at(25, 0.28), b: Bn(25) + 8, k: 'fbS' },
  { a: at(29, 0.1), b: at(29, 0.6), k: 'name', name: 'TRIXIE', sub: 'ang bagong fiancée', col: '#f28ab4', y: 1660 },
  { a: at(36, 0.12), b: at(36, 0.72), k: 'engP', y: 470 },
  { a: at(38, 0.3), b: Bn(38) + 8, k: 'twoR' },
  { a: A(58) - 4, b: at(58, 0.4), k: 'chip', text: 'MAKALIPAS ANG 3 BUWAN', col: '#ffd88a', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night || S.light === NT;
  const sg = { stall: !['b52', 'k56', 'k56b', 'k57', 'z58a', 'z58b', 'k59a', 'k59b', 'z61', 'z62'].includes(id), store: ['z58a', 'z58b', 'k59a', 'k59b', 'z61', 'z62'].includes(id),
    leaves: id === 'k59a' || id === 'k59b', mall: set === 'mall', spk: id === 'y44a' || id === 'y44b' || id === 'y43' && f > at(43, 0.7) };
  if (set === 'pawnI') { sg.pbox = ['p53'].includes(id) || (id === 'p54' && f < at(54, 0.3)); sg.tk1 = id === 'p38' || id === 'p39'; }
  if (id === 'g21' || id === 'g22') { const dx = 0.707, dz = 0.707; sg.water = [X.garden + NW[0] + dx * 0.42 + 0.707 * 0.26, 0.82, NW[1] + dz * 0.42 - 0.707 * 0.26, dx * 0.8, dz * 0.8]; }
  if (id === 'b52') sg.brgyOpen = ss(win(f, A(52) - 10, at(52, 0.4)));
  if (id === 'g24' && f > at(24, 0.25) + 10) sg.spill = [CG[0] + 0.15 * Math.sin(face(CG, NW) / D), CG[1] + 0.35 * Math.cos(face(CG, NW) / D)];
    if (set === 'party') { sg.ringFloor = (id === 'y48' && f > at(48, 0.9)) || ['y49a', 'y49b', 'y50', 'y51a', 'y51b'].includes(id); sg.fork = (id === 'y46' && f > at(46, 0.45)) || ['y47', 'y48', 'y49a', 'y49b', 'y50', 'y51a', 'y51b'].includes(id); }
  return { rain: 0, rainX: X.street, rainZ: 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: false, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg,
    lampK: S.lampK ?? (nt ? 1.15 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue lines only (narration has no mouth; 44 plays from the speaker, so Paolo's mouth stays shut)
const SPK = { 3: 'pao', 6: 'rosing', 9: 'pao', 12: 'pao', 15: 'mercy', 16: 'mercy', 17: 'carla', 19: 'pao', 23: 'nenita', 28: 'pao', 29: 'trixie', 32: 'trixie', 33: 'pao',
  36: 'mercy', 37: 'carla', 39: 'mercy', 41: 'pao', 42: 'mercy', 45: 'nenita', 47: 'trixie', 49: 'pao', 50: 'carla', 51: 'carla', 54: 'mercy', 56: 'mercy', 57: 'trixie', 60: 'rosing' };
const BASE = { carlaV: 'carla', carlaP: 'carla', carlaW: 'carla', carlaY: 'carla', paoB: 'pao', paoS: 'pao', trixieP: 'trixie', nenitaP: 'nenita' };
const talking = (c, f) => { const b = BASE[c] || c; for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const RING = [0, 0.01, 0.035], TICK = [0, 0.05, 0.03];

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
  const M3 = (p) => MA([p[0], 0, p[1]]), K3 = (p) => KT([p[0], 0, p[1]]), I3 = (p) => PI([p[0], 0, p[1]]), G3 = (p) => GD([p[0], 0, p[1]]), W3 = (p) => KW([p[0], 0, p[1]]), Y3 = (p) => PY([p[0], 0, p[1]]), F3 = (p) => FL([p[0], 0, p[1]]);
  const clapA = (o, s) => { const k = Math.sin(f * 0.7 + s) > 0; o.armL = k ? 'clap' : [0.95, -0.12, 1.3, 1.1]; o.armR = o.armL; return o; };

  // ---------------- MALL ----------------
  if (set === 'mall') {
    const late = ['m29', 'm30a', 'm30b', 'm31', 'm32', 'm33', 'm34'].includes(id) || is('h2b'), up = is('m29') ? ss(win(f, at(29, 0.45), at(29, 0.45) + 16)) : late ? 1 : 0;
    // Trixie under the arch; the ring on her finger after "yes"
    const t = stand('trixie', M3(TX), RY_T, { seed: 4, ex: 'smile', armL: 'mouth', armR: 'relax' }); if (is('h2a', 'm28')) t.ry = face(TX, [0.4, 0.6]);
    if (is('h2b')) { t.ex = 'laugh'; t.armL = 'holdHi'; t.head = [-14, -8, 0]; }
    if (is('h3', 'h2a', 'm28')) { t.ex = 'shock'; t.armL = 'mouth'; t.armR = 'mouth'; }
    if (is('m29')) { t.ex = 'laugh'; t.armL = f < at(29, 0.5) ? 'mouth' : 'holdHi'; t.armR = f < at(29, 0.5) ? 'mouth' : 'relax'; t.bounce = 0.04 * Math.abs(Math.sin(f * 0.35)); }
    if (is('m30a')) { t.ex = 'laugh'; t.armL = 'holdHi'; t.armR = 'relax'; t.ry = face(TX, [-0.6, 3.0]); }
    if (is('m31', 'm32', 'm33')) { t.ex = 'smile'; t.armL = 'hold'; look(t, TX, PK2, 40); }
    if (is('m32')) { t.ex = 'neutral'; t.ry = 75; look(t, TX, CA, 45); t.armR = 'open'; }
    if (is('m34')) { t.ex = 'laugh'; t.armL = 'holdHi'; }
    if (late && !(is('m29') && f < at(29, 0.5))) prop('ringT', 'trixie', 'hand', -1, RING, { s: is('m29') ? 2.3 : 1.6 });
    // Paolo: kneeling with the open red box, then up beside her
    const kn = 1 - up, pp = [lerp(PK[0], PK2[0], up), lerp(PK[1], PK2[1], up)];
    const p = stand('pao', M3(pp), RY_P, { seed: 5, ex: 'smile', mode: 'kneel', kneel: kn, armR: kn > 0.5 ? 'offer' : 'relax', armL: 'relax' });
    if (kn > 0.5) prop('ringB', 'pao', 'hand', 1, [0, 0.02, 0.05], { s: 1.5 });
    if (is('h3')) { p.ex = 'grin'; p.head = [0, 8, 0]; }
    if (is('m31')) { p.ex = 'shock'; p.ry = RY_PC; look(p, PK2, CA, 40); }
    if (is('m32')) { p.ex = 'shock'; p.ry = RY_PC; look(p, PK2, CA, 40); }
    if (is('m33')) { p.ex = 'grin'; p.armR = 'mouth'; look(p, PK2, TX, 30); }
    if (is('m34')) { p.ex = 'sad'; look(p, PK2, CA2, 50); }
    // shoppers in a loose half-ring, clapping after "yes"
    const clap = late || is('h2a');
    for (const [c, q, sd] of [['shp1', S1, 11], ['shp2', S2, 12], ['shp3', S3, 13]]) { const o = stand(c, M3(q), face(q, [0, -1.3]), { seed: sd, ex: clap ? 'laugh' : 'smile', armL: 'relax', armR: 'relax' }); if (clap) clapA(o, sd); else if (c === 'shp2') { o.armR = 'phone'; } }
    // two more shoppers filming with their phones (behind the arch, never in front of a face)
    if (!is('m27', 'm34')) { const a = stand('shp4', M3([-1.75, -1.95]), face([-1.75, -1.95], [0, -1.3]), { seed: 16, ex: 'laugh', armR: 'holdHi', armL: 'relax' }); prop('phone', 'shp4', 'hand', 1, [0, 0.04, 0.03]);
      const b = stand('shp5', M3([1.75, -1.95]), face([1.75, -1.95], [0, -1.3]), { seed: 17, ex: 'smile', armR: 'holdHi', armL: 'mouth' }); prop('phone2', 'shp5', 'hand', 1, [0, 0.04, 0.03]); }
    // Carla watching from the back; walks in (27), turns away and leaves (34)
    if (is('m27')) walk('carlaV', A(27) - 10, Bn(27) - 6, [M3([6.5, 0.5]), M3([4.6, 1.6]), M3(CA)], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: RY_CA, armL: 'hold', stride: 0.95 });
    else if (is('m34')) { const c = walk('carlaV', at(34, 0.15), Bn(34) + 30, [M3(CA), M3(CA2), M3([5.6, 6.0])], { seed: 2, ex: 'cry', armLw: 'chest', armRw: 'swing', stride: 0.8 }); c.ex = 'cry'; if (f < at(34, 0.15)) { c.ry = RY_CA; c.ex = 'sad'; } }
    else if (!is('h2a', 'm28', 'm29', 'h2b')) { const c = stand('carlaV', M3(CA), RY_CA, { seed: 2, ex: 'sad', armL: 'holdHi', armR: 'relax' }); prop('tk', 'carlaV', 'hand', -1, TICK, { s: is('m30b') ? 1.0 : 0.85 });
      if (is('h1')) { c.ex = 'cry'; c.head = [0, -6, 0]; }
      if (is('m30b')) { c.ex = 'cry'; }
      if (is('m31')) c.ex = 'stern'; }
    return done(); }

  // ---------------- KANTO (street) ----------------
  if (set === 'kanto') {
    // the stall mornings (4-10, 20): Carla behind the table
    if (['s4a', 's4b', 's5', 's5b', 's7', 's7b', 's8', 's9', 's10', 's20'].includes(id)) {
      const c = stand('carla', K3(CS), 0, { seed: 2, ex: 'smile', armL: 'relax', armR: 'counter' });
      // the palengke is busy: two vendors behind their stalls, a shopper passing on the sidewalk
      const v1 = stand('vnd1', K3([5.0, -1.85]), 15, { seed: 18, ex: 'smile', armL: 'relax', armR: f % 150 < 70 ? 'offer' : 'relax' }); look(v1, [5.0, -1.85], [5.5, 0.5], 30);
      const v2 = stand('vnd2', K3([10.5, -1.9]), -10, { seed: 19, ex: 'neutral', armL: 'hips', armR: 'relax' });
      if (is('s4a', 's4b', 's5', 's5b', 's7', 's7b')) walk('shp4', A(4) - 10, A(4) + 250, [K3([2.6, 0.5]), K3([11.8, 0.65])], { seed: 16, ex: 'smile', armLw: 'swing', armRw: 'hold', armR: 'hold', stride: 0.95 });
      if (is('s4a', 's4b')) { const cu = stand('cusA', K3(C1), face(C1, CS), { seed: 11, ex: 'smile', armR: f % 120 < 60 ? 'offer' : 'relax' }); look(cu, C1, CS, 30);
        c.armR = f % 120 < 60 ? 'offer' : 'counter'; look(c, CS, C1, 30); if (f % 120 < 60) prop('cash', 'cusA', 'hand', 1, [0, 0.02, 0.04], { s: 0.6 }); }
      if (is('s5', 's5b')) { c.ex = 'warm'; c.armL = 'holdHi'; c.head = [-6, -10, 0]; prop('ring', 'carla', 'hand', -1, RING, { s: 1.4 }); }
      if (is('s7')) { c.ex = 'sad'; c.armL = 'chest'; c.armR = 'chest'; c.head = [0, -8, 0]; }
      if (is('s7b')) { c.ex = 'warm'; c.armL = 'holdHi'; c.armR = 'counter'; c.head = [-4, -12, 0]; prop('ring', 'carla', 'hand', -1, RING, { s: 1.4 }); }
      if (is('s8', 's9', 's10')) { const p = walk('pao', A(8) - 6, at(8, 0.55), [K3([12.2, -0.2]), K3([9.8, -0.35]), K3(P8)], { seed: 5, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: face(P8, CS) + 50, stride: 1.0 });
        c.ry = 40; look(c, CS, P8, 40); c.ex = 'smile'; c.armR = 'relax';
        if (is('s9')) { p.ex = 'smile'; p.armR = 'open'; p.armL = 'chest'; }
        if (is('s10')) { p.ex = 'grin'; p.armR = f > at(10, 0.35) ? 'hold' : 'reach'; c.armR = f < at(10, 0.4) ? 'offer' : 'relax'; prop('cash', f < at(10, 0.35) ? 'carla' : 'pao', 'hand', 1, [0, 0.02, 0.04], { s: 0.6 });
          if (f > at(10, 0.6)) { p.armL = 'hold'; prop('phone', 'pao', 'hand', -1, [0, 0.04, 0.03]); p.head = [0, -16, 0]; } } }
      if (is('s20')) { c.ex = 'sad'; c.armR = 'hold'; c.head = [0, -16, 0]; prop('phone', 'carla', 'hand', 1, [0, 0.04, 0.03]); }
      return done(); }
    // night: Paolo "crying" on the phone
    if (is('n12a')) { const p = stand('pao', K3(PN), 20, { seed: 5, ex: 'cry', armR: 'phone' }); prop('phone', 'pao', 'hand', 1, [0, 0.04, 0.03]); p.head = [0, -8, 4 * Math.sin(f * 0.2)]; return done(); }
    // to the sanglaan door (14, 35)
    if (is('k14a', 'k35')) { const ln = is('k14a') ? 14 : 35; walk('carlaV', A(ln) - 10, at(ln, 0.45) + 6, [K3([-0.3, 2.2]), K3([-1.3, -0.6]), K3(DOOR)], { seed: 2, ex: ln === 14 ? 'sad' : 'stern', armLw: 'swing', armRw: 'swing', armL: 'chest', stride: 0.95 });
      stand('cusB', K3([6.6, -0.4]), 180, { seed: 12, ex: 'neutral', armL: 'hold' }); return done(); }
    // the money and the hug (18-19)
    if (is('k18', 'k18b', 'k19')) { const hug = !is('k18'), hk = is('k18') ? 0 : is('k19') ? 1 : ss(win(f, at(18, 0.5), at(18, 0.5) + 14));
      const cq = [lerp(-2.25, CQ[0], hk), CQ[1]], pq = [lerp(-1.35, PQ[0], hk), PQ[1]];
      const c = stand('carlaV', K3(cq), face(cq, pq), { seed: 2, ex: 'smile', armR: hug ? 'wrap' : 'offer', armL: hug ? 'wrap' : 'relax', hugs: 'pao', keep: true });
      const p = stand('pao', K3(pq), face(pq, cq), { seed: 5, ex: 'cry', armR: hug ? 'wrap' : 'reach', armL: hug ? 'wrap' : 'relax', hugs: 'carlaV' });
      if (!hug) prop('cash', f < at(18, 0.25) ? 'carlaV' : 'pao', 'hand', 1, [0, 0.02, 0.04], { s: 1.2 });
      if (is('k19')) { p.ex = 'grin'; p.head = [10, -4, 0]; c.ex = 'moved'; }
      return done(); }
    // barangay (52): the tanod walks Paolo in; Mercy with the complaint
    if (is('b52')) { const p = walk('pao', A(52) - 10, at(52, 0.75), [K3([-4.4, 0.6]), K3([-6.2, -0.8]), K3([-7.1, -2.3])], { seed: 5, ex: 'sad', armLw: 'down', armRw: 'down', stride: 0.8 }); p.ex = 'sad'; p.head = [0, -12, 0];
      walk('tanod', A(52) - 10, at(52, 0.75), [K3([-3.6, 0.9]), K3([-5.6, -0.3]), K3([-6.5, -2.0])], { seed: 14, ex: 'stern', armLw: 'swing', armRw: 'swing', stride: 0.8 });
      const m = stand('mercy', K3([-8.8, -1.6]), 60, { seed: 7, ex: 'stern', armR: 'hold' }); prop('paper', 'mercy', 'hand', 1, [0, 0.02, 0.04]); look(m, [-8.8, -1.6], [-6.5, -1.5], 40); return done(); }
    // outside the sanglaan (56-57): Mercy points at the empty store
    if (is('k56', 'k56b', 'k57')) { const m = stand('mercy', K3(M56), face(M56, C56), { seed: 7, ex: 'smile', armR: 'open' }); const c = stand('carlaV', K3(C56), face(C56, M56), { seed: 2, ex: 'shock', armL: 'chest' });
      if (is('k56') && f > at(56, 0.25)) { m.ry = face(M56, SHUT) - 30; m.armR = 'point'; look(m, M56, C56, 60); look(c, C56, SHUT, 50); c.ex = 'smile'; }
      if (is('k56b')) { m.ex = 'laugh'; c.ex = 'moved'; }
      if (is('k57')) { c.ry = face(C56, T57); c.ex = 'moved'; m.ex = 'smile'; look(m, M56, T57, 40); const t = walk('trixie', A(57) - 6, at(57, 0.3), [K3([3.8, 0.6]), K3(T57)], { seed: 4, ex: 'shy', armLw: 'swing', armRw: 'swing', ry: face(T57, C56), armL: 'chest', armR: 'chest', stride: 0.85 }); t.ex = 'shy'; }
      return done(); }
    // the store (58-62): Carla behind the counter, the queue; Paolo sweeping the road (59)
    if (is('z58a', 'z58b', 'z61', 'z62', 'k59a', 'k59b')) {
      if (!is('k59b')) { const c = stand('carlaW', K3(SC), 0, { seed: 2, ex: 'laugh', armR: 'offer', armL: 'counter' }); look(c, SC, Q1, 30);
        if (is('z61')) { c.ex = 'warm'; c.armL = 'holdHi'; c.armR = 'relax'; c.head = [-6, -8, 0]; prop('ring', 'carlaW', 'hand', -1, RING, { s: 1.4 }); }
        if (is('z62') && f > at(62, 0.45)) { c.armR = 'wave'; c.ex = 'laugh'; } }
      const q = [['trixie', Q1, 4, 'shy'], ['cusA', Q2, 11, 'smile'], ['kidQ', Q3, 15, 'laugh'], ['cusB', Q4, 12, 'smile']];
      for (const [k, p, sd, ex] of q) { const o = stand(k, K3(p), face(p, SC), { seed: sd, ex, armL: k === 'trixie' ? 'reach' : 'relax' }); if (k === 'kidQ') o.bounce = 0.03 * Math.abs(Math.sin(f * 0.25)); }
      if (is('k59a', 'k59b')) { const px = lerp(-2.6, -3.6, ss(win(f, A(59) - 6, Bn(59)))); const p = stand('paoS', K3([px, 0.9]), 270, { seed: 5, ex: 'sad', armR: 'hold', armL: 'hold', lean: 0.12 }); const sw = Math.sin(f * 0.16); p.armL = 'reach'; p.armR = 'hold'; free('broomP', KT([px - 0.3 + 0.1 * sw, 1.3, 0.95]), { rz: 0.3 + 0.1 * sw });
        if (is('k59b') || f > at(59, 0.4)) { look(p, [px, 0.9], SC, 60); p.lean = 0.02; }
        if (is('k59b')) { p.ry = face([px, 0.9], SC); p.head = breath(f, 5); }
        const t = stand('tanod', K3([-4.6, 0.0]), face([-4.6, 0.0], [px, 0.9]), { seed: 14, ex: 'stern', armL: 'cross', armR: 'cross' }); }
      return done(); }
    return done(); }

  // ---------------- SANGLAAN (inside) ----------------
  if (set === 'pawnI') {
    const m = stand('mercy', I3(MW), 0, { seed: 7, ex: 'neutral', armL: 'counter', armR: 'counter' });
    let c = null;
    if (is('p14b', 'p35b', 'p53')) { const ln = is('p14b') ? 14 : is('p35b') ? 35 : 53; c = walk('carlaV', is('p53') ? A(53) - 10 : at(ln, 0.45), is('p53') ? at(53, 0.7) : at(ln, 0.45) + 40, is('p53') ? [I3([0.6, 2.4]), I3([-0.3, 1.2]), I3(CW)] : [I3([1.2, 1.9]), I3([0.0, 1.0]), I3(CW)], { seed: 2, ex: ln === 35 ? 'stern' : 'sad', armLw: 'swing', armRw: 'swing', ry: 180, stride: 0.9 }); }
    else c = stand('carlaV', I3(CW), 180, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
    look(c, CW, MW, 30); look(m, MW, CW, 30);
    if (is('p14c')) { c.armL = 'holdHi'; c.armR = 'holdHi'; c.ex = 'cry'; prop('ring', 'carlaV', 'hand', 1, RING, { s: 1.4 }); }
    if (is('p15')) { m.armR = 'holdHi'; m.ex = 'neutral'; prop('ring', 'mercy', 'hand', 1, RING, { s: 1.4 }); m.head = [-4, -6, 0]; if (f > at(15, 0.5)) { m.armL = 'count'; m.head = [0, 0, 0]; } }
    if (is('p16')) { m.ex = 'sad'; m.armR = 'holdHi'; prop('ring', 'mercy', 'hand', 1, RING, { s: 1.4 }); }
    if (is('p17')) { c.ex = 'cry'; c.armL = 'chest'; c.armR = 'chest'; }
    if (is('p35b')) { m.armR = 'holdHi'; m.ex = 'smile'; m.head = [0, -18, 0]; prop('phone', 'mercy', 'hand', 1, [0, 0.04, 0.03]); }
    if (is('p36')) { m.ex = 'laugh'; m.armR = f < at(36, 0.1) ? 'hold' : 'offer'; prop('phone', 'mercy', 'hand', 1, [0, 0.04, 0.03]); if (f > at(36, 0.7)) { m.ex = 'smile'; m.armR = 'hold'; } }
    if (is('p37')) { c.ex = 'shock'; c.armL = 'mouth'; }
    if (is('p38')) { c.ex = 'stern'; c.armR = 'counter'; m.ex = 'shock'; m.head = [0, -12, 0]; }
    if (is('p39')) { m.ex = 'stern'; m.armL = 'cross'; m.armR = 'cross'; }
    if (is('p53')) { m.ex = 'warm'; }
    if (is('p54')) { m.ex = 'moved'; m.armR = f < at(54, 0.3) ? 'counter' : 'offer'; if (f >= at(54, 0.3)) prop('ring', 'mercy', 'hand', 1, RING, { s: 1.4 }); }
    if (is('p55')) { c.ex = f < at(55, 0.4) ? 'cry' : 'moved'; c.armL = 'holdHi'; c.armR = 'holdHi'; prop('ring', 'carlaV', 'hand', -1, RING, { s: 1.4 }); m.ex = 'moved'; }
    return done(); }

  // ---------------- NENITA'S GARDEN ----------------
  if (set === 'garden') {
    const n = stand('nenita', G3(NW), face(NW, NPOT), { seed: 8, ex: 'smile', armR: 'reach', armL: 'relax' }); if (!is('g23', 'g24')) prop('can', 'nenita', 'hand', 1, [0, 0, 0.04]);
    if (is('g21')) { n.head = [0, -10, 0]; }
    if (is('g22')) { n.head = [0, -12, 0]; n.ex = 'laugh'; n.bounce = 0.015 * Math.sin(f * 0.2); }
    if (is('g23', 'g24')) { n.ry = face(NW, CG); n.armR = is('g23') ? 'open' : 'relax'; n.armL = is('g23') && f > at(23, 0.5) ? 'chest' : 'relax'; n.ex = is('g23') ? (f < at(23, 0.3) ? 'laugh' : 'smile') : 'shock'; }
    let c;
    if (is('g21')) c = walk('carlaV', A(21) - 6, at(21, 0.85), [G3(GOUT), G3(GATE), G3([1.6, 2.2]), G3(CG)], { seed: 2, ex: 'smile', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: face(CG, NW), stride: 0.9 });
    else c = stand('carlaV', G3(CG), face(CG, NW), { seed: 2, ex: 'smile', armR: 'hold', armL: 'relax' });
    if (is('g22')) { c.ex = 'shock'; }
    if (is('g23')) { c.ex = 'shock'; }
    if (is('g24')) { c.ex = 'shock'; c.armR = f < at(24, 0.25) ? 'hold' : 'relax'; c.armL = f > at(24, 0.3) ? 'mouth' : 'relax'; }
    const drop = is('g24') ? ss(win(f, at(24, 0.25), at(24, 0.25) + 9)) : 0;
    if (!is('g24') || f < at(24, 0.25)) prop('supot', 'carlaV', 'hand', 1, [0, 0, 0.03]);
    else if (f < at(24, 0.25) + 12) { const r = face(CG, NW) / D; free('supot', [X.garden + CG[0] + 0.25 * Math.sin(r), lerp(0.78, 0.22, drop * drop), CG[1] + 0.25 * Math.cos(r)], { rz: drop * 1.2 }); }
    return done(); }

  // ---------------- CARLA'S ROOM (night) ----------------
  if (set === 'kwarto2') {
    const c = sit('carlaV', W3(CB), 0, 0.45, { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' });
    if (is('r11')) { const up = f > at(11, 0.55); c.armR = up ? 'phone' : 'reach'; c.ex = up ? 'smile' : 'neutral'; prop('phone', 'carlaV', 'hand', 1, [0, 0.04, 0.03]); if (!up) look(c, CB, [0.3, -0.2], 30); }
    if (is('r12b')) { c.armR = 'phone'; c.ex = 'shock'; c.armL = 'mouth'; prop('phone', 'carlaV', 'hand', 1, [0, 0.04, 0.03]); }
    if (is('r13')) { c.ex = 'stern'; c.armL = 'holdHi'; c.head = [-6, -8, 0]; prop('ring', 'carlaV', 'hand', -1, RING, { s: 1.4 }); }
    if (is('r25')) { c.armR = 'hold'; c.ex = 'sad'; c.head = [0, -16, 0]; prop('phone', 'carlaV', 'hand', 1, [0, 0.04, 0.03]); }
    if (is('r26')) { c.ex = 'cry'; c.armL = 'chest'; c.armR = 'hold'; prop('phone', 'carlaV', 'hand', 1, [0, 0.04, 0.03]); c.head = [0, -6, 0]; }
    return done(); }

  // ---------------- FLASHBACK: Nanay Rosing ----------------
  if (set === 'flash') {
    const n = sit('rosing', F3(NR), 90, 0.47, { seed: 9, ex: 'warm', armR: 'offer', armL: 'relax' });
    if (is('f6a', 'f6b')) { const c = sit('carlaY', F3(CY), -90, 0.47, { seed: 2, ex: 'cry', armL: 'reach', armR: 'relax' }); prop('ring', 'rosing', 'hand', 1, RING, { s: 1.4 }); if (is('f6b') && f > at(6, 0.75)) { n.armL = 'chest'; } }
    if (is('f60')) { n.ex = 'warm'; n.armR = 'chest'; n.armL = 'chest'; }
    return done(); }

  // ---------------- MERCY'S YARD PARTY ----------------
  if (set === 'party') {
    const seats = [[0, 'gst5', 25, 'smile'], [1, 'gst1', 21, 'laugh'], [2, 'gst6', 26, 'laugh'], [3, 'gst7', 27, 'smile'], [4, 'gst2', 22, 'smile'], [5, 'gst8', 28, 'laugh'], [6, 'gst3', 23, 'smile'], [7, 'gst9', 29, 'smile'], [8, 'gst4', 24, 'laugh']];
    const shocked = ['y44a', 'y44b', 'y44c', 'y44d', 'y45', 'y46', 'y47', 'y48', 'y49a', 'y49b', 'y50', 'y51a', 'y51b'].includes(id);
    for (const [i, c, sd, ex] of seats) { const sp = PSEATS[i]; const o = sit(c, Y3([sp[0], sp[1]]), sp[2], 0.45, { seed: sd, ex: shocked ? 'shock' : ex, armL: 'counter', armR: 'counter' });
      look(o, [sp[0], sp[1]], is('y45') ? NP : PP, 50); if (shocked && (sd % 2)) { o.armL = 'mouth'; } if (is('y40a', 'y40b', 'y41') && sd % 2 === 0) clapA(o, sd); }
    // Paolo with the mic; Trixie beside him
    const kneelP = is('y49a', 'y49b', 'y50', 'y51a', 'y51b');
    let p;
    if (!kneelP) { p = stand('paoB', Y3(PP), RY_PP, { seed: 5, ex: 'smile', armR: 'hold', armL: 'open' }); prop('mic', 'paoB', 'hand', 1, [0, 0.03, 0.04]); }
    else { const w = walk('paoB', A(49) - 8, A(49) + 12, [Y3(PP), Y3([-1.4, -1.6]), Y3(PK49)], { seed: 5, ex: 'cry', armLw: 'swing', armRw: 'swing', ry: RY_K49, stride: 0.9 });
      p = w; if (f > A(49) + 12) { p.mode = 'kneel'; p.kneel = is('y49a') ? ss(win(f, A(49) + 12, A(49) + 26)) : 1; p.armL = 'reach'; p.armR = 'chest'; p.ex = 'cry'; p.head = [0, 14, 0]; } }
    if (is('y41')) { p.ex = 'laugh'; p.armL = 'chest'; }
    if (is('y42', 'y43')) { p.ex = 'neutral'; look(p, PP, MP, 45); }
    if (is('y44b', 'y44d', 'y45', 'y46')) { p.ex = 'shock'; p.armR = 'relax'; p.armL = 'relax'; }
    if (is('y44c', 'y47')) { p.ex = 'shock'; look(p, PP, TP, 40); }
    if (is('y48')) { p.ex = 'shock'; p.armL = 'chest'; p.armR = 'relax'; }
    if (is('y44b', 'y44c', 'y44d', 'y45', 'y46', 'y47', 'y48')) { const i = L.findIndex((o) => o.p === 'mic'); if (i >= 0 && !is('y44b')) L.splice(i, 1); }
    const t = stand('trixieP', Y3(TP), RY_TP + 25, { seed: 4, ex: 'laugh', armL: 'hold', armR: 'relax' });
    if (is('y40a', 'y40b', 'y41', 'y42', 'y43') || is('y44a', 'y44b') ) prop('ringT', 'trixieP', 'hand', -1, RING, { s: 1.6 });
    if (is('y41')) { t.ex = 'moved'; t.armL = 'chest'; }
    if (is('y44b', 'y44c', 'y45', 'y46')) { t.ry = RY_TP; t.ex = 'shock'; t.armL = 'chest'; }
    if (is('y47')) { t.ry = RY_TP; t.ex = 'angry'; t.armR = 'open'; t.armL = 'hold'; prop('ringT', 'trixieP', 'hand', -1, RING, { s: 1.6 }); }
    if (is('y48')) { t.ry = RY_TP; t.ex = 'stern'; const k = win(f, at(48, 0.42), at(48, 0.6));
      t.armR = f < at(48, 0.3) ? 'holdHi' : f < at(48, 0.45) ? 'hold' : 'point'; t.armL = 'holdHi';
      if (f < at(48, 0.42)) prop('ringT', 'trixieP', 'hand', -1, RING, { s: 1.6 });
      else if (f < at(48, 0.9)) { const a = Y3([TP[0] - 0.12, TP[1] + 0.1]), b = Y3([PP[0] + 0.05, PP[1] + 0.12]), u = clamp(k), fall = win(f, at(48, 0.6), at(48, 0.9));
        free('ringT', [lerp(a[0], b[0], u), u < 1 ? 1.35 + 0.15 * Math.sin(Math.PI * u) : lerp(1.3, 0.02, fall * fall), lerp(a[2], b[2], u)], { s: 1.6, rx: f * 0.6 }); } }
    if (kneelP) { t.ry = RY_TP; t.ex = 'stern'; t.armL = 'cross'; t.armR = 'cross'; look(t, TP, PK49, 50); }
    // Mercy: stands, then plays Carla's phone into the speaker
    let m;
    if (is('y43')) { m = walk('mercy', A(43) - 6, at(43, 0.6), [Y3(MP), Y3([0.2, -1.3]), Y3(MS)], { seed: 7, ex: 'stern', armLw: 'swing', armRw: 'hold', ry: face(MS, [-2.4, -2.6]), armR: 'holdHi', stride: 0.95 }); prop('phone2', 'mercy', 'hand', 1, [0, 0.04, 0.03]); }
    else if (['y44a', 'y44b', 'y44c', 'y44d', 'y45', 'y46', 'y47', 'y48', 'y49a', 'y49b', 'y50', 'y51a', 'y51b'].includes(id)) { m = stand('mercy', Y3(MS), face(MS, PP), { seed: 7, ex: 'stern', armR: is('y44a', 'y44b', 'y44c', 'y44d') ? 'holdHi' : 'hold', armL: 'relax' }); prop('phone2', 'mercy', 'hand', 1, [0, 0.04, 0.03]); if (kneelP) look(m, MS, PK49, 50); }
    else { m = stand('mercy', Y3(MP), RY_MP, { seed: 7, ex: 'smile', armL: 'relax', armR: 'relax' }); if (is('y42')) { m.ex = 'stern'; m.armR = 'hold'; prop('phone2', 'mercy', 'hand', 1, [0, 0.04, 0.03]); } if (is('y40a', 'y40b', 'y41')) clapA(m, 7); }
    // Carla (navy dress) near the front
    const c = stand('carlaP', Y3(CP), face(CP, PP), { seed: 2, ex: 'stern', armL: 'relax', armR: 'relax' });
    if (is('y44c', 'y44d', 'y45', 'y46', 'y47', 'y48')) look(c, CP, PP, 30);
    if (kneelP) { c.ry = RY_CP; c.ex = is('y50', 'y51a') ? 'stern' : 'sad'; c.armL = 'cross'; c.armR = 'cross'; if (is('y51a') && f > at(51, 0.5)) { c.armR = 'point'; c.armL = 'relax'; c.ry = RY_CP + 70; look(c, CP, [3, 4], 60); } }
    // Nenita walks in (45) and stays
    if (is('y45')) { const n = walk('nenitaP', A(45) - 6, at(45, 0.3), [Y3([2.8, 0.2]), Y3([2.0, -0.4]), Y3(NP)], { seed: 8, ex: 'stern', armLw: 'swing', armRw: 'swing', ry: RY_NP, armR: 'point', stride: 1.0 }); n.ex = 'stern'; }
    else if (['y46', 'y47', 'y48', 'y49a', 'y49b', 'y50', 'y51a', 'y51b'].includes(id)) { const n = stand('nenitaP', Y3(NP), RY_NP, { seed: 8, ex: 'sad', armL: 'chest', armR: 'relax' }); if (kneelP) look(n, NP, PK49, 50); }
    // the tanods come for Paolo (51)
    if (is('y51b')) { walk('tanod', at(51, 0.55), Bn(51) + 10, [Y3([-5.6, -1.0]), Y3([-3.9, -2.0]), Y3([-3.0, -2.4])], { seed: 14, ex: 'stern', armLw: 'swing', armRw: 'swing', ry: face([-3.0, -2.4], PK49), stride: 1.0 }); }
    return done(); }
  return done();
};
// party seats are fixed by world.js (three round tables, three chairs each); mirrored here for the actors
const PSEATS = (() => { const out = []; for (const [tx, tz] of [[-3.4, 1.4], [0.6, 2.2], [3.9, 1.3]]) for (const a of [Math.PI - 0.62, Math.PI, Math.PI + 0.62]) out.push([tx + 0.88 * Math.sin(a), tz - 0.88 * Math.cos(a), -a * 180 / Math.PI]); return out; })();
