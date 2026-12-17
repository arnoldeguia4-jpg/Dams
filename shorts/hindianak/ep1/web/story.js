// "Hindi Ko Siya Anak" Ep1 "Ang Papel": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
// Faces stay clear: big cards are full-screen inserts, chips in the top band, name tags in the bottom band; close-up cameras sit on the face side.
// Spacing: every character keeps >= 0.45 m from the others and >= 0.2 m from furniture and walls (checked with clip.mjs).
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const wrap = (a) => ((a + 540) % 360) - 180;
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const headTo = (pos, ry, to, f, s, lim = 32) => { const b = breath(f, s); return [clamp(wrap(face(pos, to) - ry), -lim, lim) + b[0], b[1], b[2]]; };
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.85), r = yaw / D; return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const TKC = (id, a, set, light, c, ry, side, d0, d1, o = {}) => TKS(id, a, set, light, c, ry + side * (o.deg ?? 30), d0, d1, { dy: -0.05, fov: 33, ...o });
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, moving: f > fa && f < fb };
};
const at3 = (x0) => (p) => [x0 + p[0], p[1], p[2]];
const L_ = at3(X.lorna), K_ = at3(X.kwarto), TY = at3(X.talyer), HO = at3(X.hosp), HL = at3(X.hall), GT = at3(X.gate), MU = at3(X.muni);

// ----- places (local to each set) -----
// talyer: crate (left), Nanay beside it, the motorcycle (right), the house door (right wall), the front, the street
const CRATE = [-2.15, 0, -0.32], NAN_T = [-1.35, 0, 0.12], WORK = [1.08, 0, -0.95], BUYER = [1.75, 0, 0.0], DOORT = [2.8, 0, 0.35];
// the car (parked at x 0.2, z 4.75): front + rear doors on the street side
const DXC_IN = [0.55, 0, 4.2], DXC_OUT = [0.55, 0, 3.45], CEC_IN = [-0.45, 0, 4.2], CEC_OUT = [-0.45, 0, 3.45], INDOOR = [4.0, 0, 0.35];
const RF = [0.05, 0, 0.8], CF = [-0.5, 0, 1.95], DF = [0.6, 0, 2.15], AYF = [0.62, 0, 0.45], CELN = [-0.55, 0, 3.2], RICN = [-0.35, 0, 2.15];
// house (lorna set): armchair by the phone, sofa, dining chairs, kitchen
const NCH = [-1.45, 0, -1.98], BY_CH = [-0.72, 0, -1.48], SOFA = [1.55, 0, -2.12], SOFA2 = [2.2, 0, -2.12], DB = [1.7, 0, 0.22], BEHIND = [1.7, 0, -0.38], KIT = [-2.35, 0, 0.75], KIT_R = [-1.45, 0, 0.95];
const DOORH = [0.2, 0, 1.95], RDOOR = [0.55, 0, 0.85], AYDOOR = [1.15, 0, 1.0], AYCARD = [1.55, 0, -1.3];
// Ayla's room (kwarto): on the bed
const AYB = [-1.05, 0, -0.86], RIB = [-0.3, 0, -0.86], DESK = [0.92, 0, -0.32];
// hospital
const BEDP = [-0.4, 0, -0.72], RH = [0.45, 0, -0.42], DOKH = [0.35, 0, 1.15], NANH = [0.42, 0, -0.45];
// munisipyo
const OFF = [0.0, 0, -1.15], RM = [-0.35, 0, 0.3], CM = [0.38, 0, 0.3], NM = [1.25, 0, 0.75];
// school gate + hall
const RG0 = [-0.3, 0, 4.2], RG1 = [-0.3, 0, -0.2], AG0 = [0.3, 0, 4.2], AG1 = [0.3, 0, -0.2], AYST = [-1.1, 1.02, -6.0], RHALL = [0.0, 0, -1.45];
const night = { night: true, lampK: 1.15 };

// ===== shots =====
// HOOK (no text): Ayla's room at night, then Rico alone in the talyer with the paper
SH('a_room1', 0, 'kwarto', 'home', [C(0, K_([0.9, 1.35, 1.45]), K_([-0.65, 0.85, -0.85]), 44), C(Bn(1), K_([0.45, 1.2, 0.85]), K_([-0.7, 0.88, -0.85]), 38)], { ...night, fx: { warm: 0.2, vig: 0.5 } });
TKS('a_ayla2', A(2) - 6, 'kwarto', 'home', 'aylaH', 14, 0.78, 0.62, { ...night, fov: 32, fx: { warm: 0.25, vig: 0.5 } });
SH('a_paper3', A(3) - 6, 'talyer', 'night', [C(A(3) - 6, TY([-0.6, 1.3, 1.6]), TY([-2.1, 0.8, -0.35]), 44), C(Bn(3) + 10, TY([-1.3, 1.15, 0.75]), TY([-2.15, 0.85, -0.35]), 36)], { ...night, fx: { vig: 0.55 } });
// ACT 1: the news
SH('b_talyer4', A(4) - 10, 'talyer', 'day', [C(A(4) - 10, TY([-0.6, 1.6, 3.4]), TY([1.2, 0.9, -1.0]), 46), C(Bn(4), TY([0.0, 1.45, 1.6]), TY([1.4, 0.95, -1.0]), 40)]);
SH('b_wait5', A(5) - 6, 'talyer', 'night', [C(A(5) - 6, TY([1.6, 1.5, 0.2]), TY([-0.4, 1.1, 2.8]), 44), C(Bn(5), TY([1.2, 1.45, 0.9]), TY([-0.45, 1.15, 2.9]), 40)], { ...night });
TKC('b_cel6', A(6) - 4, 'talyer', 'night', 'celineY', face(CELN, RICN), -1, 0.8, 0.66, { deg: 28, ...night });
TKS('b_rico7', A(7) - 4, 'talyer', 'night', 'ricoY', face(RICN, CELN) + 8, 0.85, 0.7, { ...night, fov: 34, fx: { vig: 0.5 } });
TKC('b_nanay8', A(8) - 6, 'lorna', 'home', 'nanayC', face(KIT, KIT_R), 1, 0.85, 0.72, { deg: 28, fx: { warm: 0.15 } });
TKC('b_promise9', A(9) - 4, 'talyer', 'night', 'ricoY', face(RICN, CELN), 1, 0.78, 0.66, { deg: 30, ...night });
SH('b_sell10', A(10) - 8, 'talyer', 'day', [C(A(10) - 8, TY([0.9, 1.5, 2.5]), TY([0.9, 1.05, -0.2]), 44), C(at(10, 0.36), TY([0.9, 1.45, 2.1]), TY([0.9, 1.1, -0.2]), 40)]);
SH('b_wed10', at(10, 0.38), 'muni', 'day', [C(at(10, 0.38), MU([-1.3, 1.6, -1.7]), MU([0.35, 1.15, 0.4]), 48), C(Bn(10) + 4, MU([-1.15, 1.55, -1.55]), MU([0.35, 1.15, 0.45]), 44)]);
TKC('b_cel11', A(11) - 4, 'muni', 'day', 'celineY', 180, 1, 0.8, 0.68, { deg: 25 });
// AYLA IS BORN
SH('c_born12', A(12) - 10, 'hosp', 'hosp', [C(A(12) - 10, HO([1.15, 1.5, 1.55]), HO([-0.1, 0.95, -0.6]), 46), C(at(12, 0.5), HO([0.95, 1.4, 1.05]), HO([0.1, 1.0, -0.5]), 40)], { ...night, fx: { warm: 0.12 } });
TKS('c_finger12', at(12, 0.52), 'hosp', 'hosp', 'ricoY', -60, 0.85, 0.72, { ...night, fov: 32, dy: -0.12, fx: { warm: 0.15 } });
TKS('c_hi13', A(13) - 6, 'hosp', 'hosp', 'ricoY', -95, 0.82, 0.7, { ...night, fov: 34, fx: { warm: 0.2 } });
SH('c_work14', A(14) - 8, 'talyer', 'day', [C(A(14) - 8, TY([-0.2, 1.5, 1.4]), TY([1.5, 0.9, -1.1]), 42), C(Bn(14), TY([0.25, 1.35, 0.6]), TY([1.5, 0.95, -1.1]), 38)]);
SH('c_milk15', A(15) - 8, 'lorna', 'home', [C(A(15) - 8, L_([0.6, 1.4, 0.4]), L_([1.6, 0.85, -2.0]), 42), C(at(15, 0.55), L_([0.95, 1.3, -0.55]), L_([1.6, 0.9, -2.0]), 36)], { ...night, fx: { warm: 0.2 } });
SH('c_braid15', at(15, 0.57), 'lorna', 'home', [C(at(15, 0.57), L_([1.7, 1.45, 2.45]), L_([1.7, 1.0, -0.1]), 40), C(Bn(15) + 6, L_([1.7, 1.35, 2.0]), L_([1.7, 1.05, -0.1]), 36)], { fx: { warm: 0.18 } });
TKC('c_ayla16', A(16) - 4, 'lorna', 'home', 'aylaS', 0, 1, 0.62, 0.52, { deg: 18, fx: { warm: 0.18 } });
SH('c_rico17', A(17) - 4, 'lorna', 'home', [C(A(17) - 4, L_([1.75, 1.95, 1.7]), L_([1.7, 1.15, -0.1]), 40), C(Bn(17) + 6, L_([1.72, 1.9, 1.45]), L_([1.7, 1.18, -0.1]), 36)], { fx: { warm: 0.18 } });
SH('c_away18', A(18) - 6, 'lorna', 'home', [C(A(18) - 6, L_([-0.4, 1.5, 0.7]), L_([-1.45, 0.95, -2.0]), 44), C(at(18, 0.35), L_([-0.3, 1.5, 0.7]), L_([-1.45, 0.95, -2.0]), 44), C(Bn(18), L_([0.4, 1.45, 0.4]), L_([1.6, 0.95, -1.8]), 44)], { fx: { warm: 0.1 } });
TKC('c_cel19', A(19) - 6, 'lorna', 'home', 'celineY', face(DOORH, RDOOR), -1, 0.82, 0.7, { deg: 28, fx: { warm: 0.05 } });
SH('c_phone20', A(20) - 8, 'lorna', 'home', [C(A(20) - 8, L_([0.6, 1.45, 0.9]), L_([-1.4, 0.85, -2.0]), 44), C(Bn(20), L_([0.0, 1.3, 0.2]), L_([-1.45, 0.85, -2.05]), 40)], { ...night, fx: { warm: 0.15, vig: 0.5 } });
TKC('c_ayla21', A(21) - 4, 'lorna', 'home', 'aylaS', 25, 1, 0.66, 0.56, { deg: 10, ...night, fx: { warm: 0.18 } });
TKC('c_rico22', A(22) - 4, 'lorna', 'home', 'ricoW', face(BY_CH, NCH), 1, 0.72, 0.62, { deg: 35, ...night, fx: { warm: 0.18 } });
SH('c_hug23', A(23) - 6, 'lorna', 'home', [C(A(23) - 6, L_([-2.7, 1.5, 0.2]), L_([-1.1, 1.0, -1.75]), 44), C(Bn(23) + 6, L_([-2.6, 1.45, -0.1]), L_([-1.1, 1.0, -1.75]), 40)], { ...night, fx: { warm: 0.22, vig: 0.5 } });
// THE YEARS
SH('d_school24', A(24) - 10, 'gate', 'day', [C(A(24) - 10, GT([0.0, 1.3, -3.2]), GT([0.0, 1.0, 3.5]), 46), C(at(24, 0.48), GT([0.0, 1.25, -2.4]), GT([0.0, 0.95, 1.0]), 42)]);
SH('d_recital24', at(24, 0.5), 'hall', 'hall', [C(at(24, 0.5), HL([1.5, 1.8, -1.2]), HL([-0.8, 1.5, -6.0]), 40), C(at(24, 0.72), HL([1.2, 1.7, -1.6]), HL([-0.9, 1.55, -6.0]), 36)]);
TKS('d_clap24', at(24, 0.74), 'hall', 'hall', 'ricoW', 200, 1.0, 0.85, { fov: 34 });
SH('d_card25', A(25) - 8, 'lorna', 'home', [C(A(25) - 8, L_([0.4, 1.35, 0.3]), L_([1.6, 0.85, -1.9]), 42), C(Bn(25) + 4, L_([0.75, 1.25, -0.45]), L_([1.6, 0.9, -1.85]), 36)], { fx: { warm: 0.2 } });
TKC('d_read26', A(26) - 4, 'lorna', 'home', 'aylaH', 180, 1, 0.62, 0.55, { deg: 25, fx: { warm: 0.2 } });
SH('d_wallet27', A(27) - 6, 'talyer', 'day', [C(A(27) - 6, TY([0.1, 1.65, 1.0]), TY([1.05, 1.3, -0.9]), 40), C(Bn(27) + 6, TY([0.4, 1.62, 0.5]), TY([1.05, 1.32, -0.9]), 36)], { fx: { warm: 0.12 } });
// THE ACCIDENT, THE HOSPITAL
SH('e_road28', A(28) - 8, 'gate', 'day', [C(A(28) - 8, GT([2.4, 1.3, 1.6]), GT([0.3, 0.8, 4.4]), 44), C(Bn(28), GT([2.0, 1.25, 2.4]), GT([0.3, 0.8, 4.6]), 40)], { fx: { sat: 0.95 } });
SH('e_run29', A(29) - 4, 'gate', 'day', [C(A(29) - 4, GT([0.6, 1.2, 4.9]), GT([0.0, 1.2, 0.0]), 46), C(Bn(29) + 6, GT([0.5, 1.2, 5.3]), GT([0.0, 1.2, 2.5]), 50)], { fx: { sat: 0.9, vig: 0.5 }, kicks: [[A(29) + 4, 0.02]] });
SH('e_ward30', A(30) - 8, 'hosp', 'hosp', [C(A(30) - 8, HO([1.3, 1.55, 1.7]), HO([-0.1, 0.95, -0.6]), 48), C(Bn(30), HO([1.05, 1.45, 1.2]), HO([0.15, 1.05, -0.5]), 42)]);
TKC('e_rico31', A(31) - 4, 'hosp', 'hosp', 'ricoW', face(RH, DOKH), 1, 0.72, 0.62, { deg: 30, kicks: [[A(31) + 6, 0.015]] });
TKC('e_doc32', A(32) - 4, 'hosp', 'hosp', 'doktora', face(DOKH, RH), -1, 0.8, 0.7, { deg: 30 });
TKC('e_rico33', A(33) - 4, 'hosp', 'hosp', 'ricoW', face(RH, DOKH), 1, 0.7, 0.62, { deg: 25 });
TKC('e_doc34', A(34) - 4, 'hosp', 'hosp', 'doktora', face(DOKH, RH), -1, 0.72, 0.62, { deg: 25 });
SH('e_numb35', A(35) - 6, 'hosp', 'hosp', [C(A(35) - 6, HO([0.9, 1.35, 1.6]), HO([0.45, 1.45, -0.42]), 40), C(Bn(35) + 8, HO([0.7, 1.45, 0.75]), HO([0.45, 1.5, -0.42]), 30)], { fx: { sat: 0.7, vig: 0.6 } });
SH('e_donate36', A(36) - 8, 'hosp', 'hosp', [C(A(36) - 8, HO([-0.25, 1.55, 1.75]), HO([0.0, 1.0, -0.7]), 50), C(Bn(36), HO([-0.15, 1.5, 1.45]), HO([0.05, 1.05, -0.7]), 46)], { fx: { sat: 0.85 } });
// THE DNA
SH('f_awake37', A(37) - 10, 'lorna', 'home', [C(A(37) - 10, L_([0.3, 1.45, 0.4]), L_([1.6, 0.9, -2.05]), 44), C(Bn(37), L_([0.85, 1.3, -0.6]), L_([1.6, 0.95, -2.05]), 36)], { ...night, lampK: 0.6, fx: { vig: 0.6, sat: 0.8 } });
SH('f_env38', A(38) - 6, 'kwarto', 'home', [C(A(38) - 6, K_([0.2, 1.3, 1.25]), K_([-0.3, 0.85, -0.86]), 42), C(Bn(38), K_([0.0, 1.2, 0.6]), K_([-0.3, 0.9, -0.86]), 36)], { fx: { sat: 0.85 } });
SH('f_open39', A(39) - 6, 'talyer', 'night', [C(A(39) - 6, TY([-1.4, 1.25, 1.2]), TY([-2.15, 0.95, -0.3]), 38), C(Bn(39) + 30, TY([-1.75, 1.2, 0.6]), TY([-2.15, 0.95, -0.3]), 32)], { ...night, fx: { vig: 0.6 } });
SH('f_floor40', A(40) - 8, 'talyer', 'night', [C(A(40) - 8, TY([0.4, 1.7, 2.0]), TY([-2.0, 0.6, -0.4]), 46), C(Bn(40), TY([-0.6, 1.4, 1.1]), TY([-2.1, 0.7, -0.4]), 40)], { ...night, lampK: 0.7, fx: { vig: 0.6, sat: 0.8 } });
TKC('f_nanay41', A(41) - 6, 'talyer', 'night', 'nanayC', face(NAN_T, CRATE), 1, 0.85, 0.72, { deg: 30, ...night, lampK: 0.8 });
TKC('f_rico42', A(42) - 4, 'talyer', 'night', 'ricoW', 30, 1, 0.66, 0.56, { deg: 12, ...night, lampK: 0.8, dy: -0.1 });
TKC('f_nanay43', A(43) - 4, 'talyer', 'night', 'nanayC', face(NAN_T, CRATE), 1, 0.7, 0.62, { deg: 25, ...night, lampK: 0.8 });
TKC('f_rico44', A(44) - 2, 'talyer', 'night', 'ricoW', 30, 1, 0.6, 0.52, { deg: 12, ...night, lampK: 0.8, kicks: [[A(44) + 4, 0.02]] });
TKC('f_nanay45', A(45) - 6, 'talyer', 'night', 'nanayC', face(NAN_T, CRATE), 1, 0.72, 0.6, { deg: 22, ...night, lampK: 0.85, fx: { warm: 0.15 } });
SH('f_bed46', A(46) - 10, 'kwarto', 'home', [C(A(46) - 10, K_([0.95, 1.3, 1.35]), K_([-0.65, 0.85, -0.86]), 44), C(Bn(46), K_([0.35, 1.15, 0.55]), K_([-0.68, 0.88, -0.86]), 38)], { ...night, fx: { warm: 0.22, vig: 0.5 } });
TKS('f_ayla47', A(47) - 4, 'kwarto', 'home', 'aylaH', 18, 0.62, 0.54, { ...night, fov: 32, fx: { warm: 0.28, vig: 0.5 } });
// THE RETURN
SH('g_car48', A(48) - 10, 'talyer', 'day', [C(A(48) - 10, TY([1.2, 1.45, -1.6]), TY([-0.6, 1.0, 4.0]), 46), C(Bn(48), TY([0.9, 1.4, -0.7]), TY([-0.5, 1.1, 3.0]), 44)]);
SH('g_dex49', A(49) - 6, 'talyer', 'day', [C(A(49) - 6, TY([-1.3, 1.5, 0.5]), TY([0.6, 1.3, 2.4]), 40), C(Bn(49), TY([-0.9, 1.5, 0.9]), TY([0.6, 1.4, 2.3]), 34)]);
TKC('g_cel50', A(50) - 4, 'talyer', 'day', 'celineW', face(CF, RF), 1, 0.8, 0.7, { deg: 28 });
TKS('g_rico51', A(51) - 4, 'talyer', 'day', 'ricoW', face(RF, CF) - 10, 0.72, 0.66, { fov: 32 });
TKC('g_cel52', A(52) - 4, 'talyer', 'day', 'celineW', face(CF, RF), 1, 0.75, 0.66, { deg: 22 });
TKC('g_dex53', A(53) - 4, 'talyer', 'day', 'dexter', face(DF, RF), -1, 0.8, 0.7, { deg: 28 });
TKC('g_cel54', A(54) - 4, 'talyer', 'day', 'celineW', face(CF, RF), 1, 0.78, 0.66, { deg: 30 });
SH('g_three54', at(54, 0.55), 'talyer', 'day', [C(at(54, 0.55), TY([2.9, 1.55, -0.9]), TY([0.0, 1.15, 1.4]), 50), C(Bn(54) + 4, TY([2.7, 1.5, -0.6]), TY([0.0, 1.15, 1.4]), 48)]);
TKC('g_rico55', A(55) - 4, 'talyer', 'day', 'ricoW', face(RF, CF), -1, 0.72, 0.6, { deg: 25, kicks: [[at(55, 0.3), 0.012]] });
TKC('g_cel56', A(56) - 4, 'talyer', 'day', 'celineW', face(CF, RF), 1, 0.7, 0.6, { deg: 20 });
SH('g_alone57', A(57) - 6, 'talyer', 'day', [C(A(57) - 6, TY([0.15, 1.4, 1.85]), TY([0.05, 1.45, 0.8]), 40), C(Bn(57), TY([0.12, 1.45, 1.6]), TY([0.05, 1.5, 0.8]), 34)], { fx: { sat: 0.8, vig: 0.5 } });
SH('g_door58', A(58) - 6, 'talyer', 'day', [C(A(58) - 6, TY([-0.6, 1.45, 2.3]), TY([2.4, 0.9, 0.3]), 44), C(Bn(58), TY([0.4, 1.2, 1.9]), TY([2.6, 0.85, 0.35]), 38)]);
TKS('g_ayla59', A(59) - 4, 'talyer', 'day', 'aylaH', face(AYF, RF) + 20, 0.6, 0.52, { fov: 32 });
SH('g_hug60', A(60) - 6, 'talyer', 'day', [C(A(60) - 6, TY([2.25, 1.45, 1.1]), TY([0.05, 1.05, 0.62]), 44), C(A(60) + 24, TY([2.0, 1.35, 1.04]), TY([0.03, 1.0, 0.63]), 40), C(Bn(60), TY([1.85, 1.3, 1.0]), TY([0.02, 1.0, 0.64]), 38)], { fx: { warm: 0.1, vig: 0.5 } });
TKC('g_cel61', A(61) - 4, 'talyer', 'day', 'celineW', face(CF, RF), 1, 0.8, 0.72, { deg: 25 });
SH('g_end62', at(61, 0.85), 'talyer', 'day', [C(at(61, 0.85), TY([0.4, 1.2, 1.9]), TY([0.3, 0.95, 0.5]), 40), C(A(62) + 60, TY([0.5, 1.5, 3.2]), TY([0.3, 1.0, 0.5]), 44), C(TOTAL, TY([0.6, 3.2, 7.8]), TY([0.3, 1.3, 0.3]), 46)], { fx: { warm: 0.12, vig: 0.55 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(12) - 10, 'iris'], [A(14) - 8, 'whip'], [A(18) - 6, 'iris'], [A(24) - 10, 'iris'], [A(28) - 8, 'iris'], [A(30) - 8, 'whip'], [A(37) - 10, 'iris'], [A(46) - 10, 'iris'], [A(48) - 10, 'iris']];
// the accident: a white flash and a horn (no impact shown)
export const lookAt = (f) => { const k = f - at(28, 0.82); return { flash: k >= 0 && k < 14 ? 1 - k / 14 : 0, fade: 0 }; };

// ===== overlays (no text in the first or last seconds) =====
export const OVERLAYS = [
  { a: A(4) - 4, b: at(4, 0.42), k: 'chip', text: 'WALONG TAON ANG NAKARAAN', col: '#ffd88a', y: 300 },
  { a: at(12, 0.04), b: at(12, 0.4), k: 'chip', text: '3:00 NG MADALING-ARAW', col: '#ffd88a', y: 300 },
  { a: at(20, 0.08), b: at(20, 0.55), k: 'chip', text: 'NASA DUBAI SI MAMA', col: '#9ad8f0', y: 300 },
  { a: A(24) - 4, b: at(24, 0.4), k: 'chip', text: 'PAGKALIPAS NG ILANG TAON', col: '#ffd88a', y: 300 },
  { a: at(26, 0.28), b: Bn(26) + 8, k: 'card', lines: ['Para sa pinakamagaling', 'na mekaniko.', 'Kaya mong ayusin lahat, Papa.', "Pati ako 'pag umiiyak.", '- Ayla'] },
  { a: at(32, 0.04), b: at(32, 0.42), k: 'name', name: 'DRA. REYES', sub: 'pediatrician', col: '#9ad8f0', y: 1660 },
  { a: at(32, 0.5), b: Bn(32) + 10, k: 'chip', text: 'RICO: TYPE O  •  AYLA: TYPE AB', col: '#ff9a8a', y: 300 },
  { a: at(38, 0.55), b: Bn(38), k: 'chip', text: 'SAMPUNG ARAW', col: '#ffd88a', y: 300 },
  { a: A(39) - 2, b: A(40) - 10, k: 'dna' },
  { a: A(48) - 4, b: at(48, 0.4), k: 'chip', text: 'ISANG BUWAN PAGKATAPOS', col: '#ffd88a', y: 300 },
  { a: at(53, 0.05), b: at(53, 0.5), k: 'name', name: 'DEXTER', sub: 'ang totoong ama', col: '#ff9a8a', y: 1660 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const nt = S.night || S.light === 'night';
  const alas = { handUp: false, plugged: true, blanket: false, tarp: false, lechon: false, champ: false, tapeBox: false, tapes: false, player: false, ring: false, payUp: false, rec: false, mday: false, noFront: !!S.noFront };
  const carIn = (f0, f1) => { const t = ss(win(f, f0, f1)); return [lerp(-11, 0.2, t), 4.75, 0]; };
  const anak = {
    car: id === 'g_car48' ? carIn(A(48) - 10, at(48, 0.42)) : (S.set === 'talyer' && f >= A(49) - 6 && f < at(61, 0.85)) ? [0.2, 4.75, 0]
      : id === 'g_end62' ? (f < A(62) + 20 ? [0.2, 4.75, 0] : [lerp(0.2, 12, ss(win(f, A(62) + 20, A(62) + 150))), 4.75, 0]) : null,
    door: id === 'f_nanay41' ? 1 : ['g_door58', 'g_ayla59'].includes(id) ? ss(win(f, A(58) - 6, at(58, 0.3))) : ['f_floor40'].includes(id) && f > at(40, 0.85) ? ss(win(f, at(40, 0.85), Bn(40))) : 0,
    carDoor: id === 'g_car48' ? [Math.min(ss(win(f, at(48, 0.42), at(48, 0.42) + 10)), 1 - ss(win(f, at(48, 0.42) + 38, at(48, 0.42) + 52))), Math.min(ss(win(f, at(48, 0.42) + 8, at(48, 0.42) + 18)), 1 - ss(win(f, at(48, 0.42) + 48, at(48, 0.42) + 62)))] : [0, 0],
    court: false, fday: false };
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: false, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas, anak,
    lampK: S.lampK ?? (nt ? 1.15 : 0.75) }; };

// ===== actors =====
const SPK = { 2: 'aylaH', 6: 'celineY', 8: 'nanayC', 9: 'ricoY', 13: 'ricoY', 16: 'aylaS', 17: 'ricoW', 19: 'celineY', 21: 'aylaS', 22: 'ricoW', 26: 'aylaH', 29: 'ricoW', 31: 'ricoW', 32: 'doktora', 33: 'ricoW', 34: 'doktora',
  41: 'nanayC', 42: 'ricoW', 43: 'nanayC', 44: 'ricoW', 45: 'nanayC', 47: 'aylaH', 50: 'celineW', 51: 'ricoW', 52: 'celineW', 53: 'dexter', 54: 'celineW', 55: 'ricoW', 56: 'celineW', 59: 'aylaH', 61: 'celineW' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const EAR = [1.32, 0.58, 2.62]; const ear = (c, key = 'cell', side = 1) => { const o = L.find((a) => a.c === c); if (o) { if (side < 0) o.armL = EAR; else o.armR = EAR; } return prop(key, c, 'hand', side, [0, 0.05, 0.02], { rx: 0.1 }); };
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const nod = (o, k = 1) => { o.head = [o.head[0], o.head[1] + 7 * k * Math.sin(f * 0.35), o.head[2]]; return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f;
    const inside = new Set(L.filter((o) => o.c && o.noClip && !o.hugs).map((o) => o.c)); for (let i = L.length - 1; i >= 0; i--) if (L[i].p && inside.has(L[i].on)) L.splice(i, 1); return L; };
  const ph = (a, b) => f >= a && f <= b;
  // a close hug: both bodies touching, arms round each other
  const hug = (a, b) => { a.hugs = b.c; b.hugs = a.c; return a; };
  // a kneeling adult (facing ry) with a child in his arms: chests touching, her head beside his (side +1 = his right)
  const hugPair = (r, a, side, d = 0.27, off = 0.2) => { const t = r.ry / D, fx = Math.sin(t), fz = Math.cos(t);
    a.x = r.x + fx * d + (-fz) * off * side; a.z = r.z + fz * d + fx * off * side; a.y = r.y || 0;
    a.ry = r.ry + 180; a.mode = 'stand'; r.kneelSide = side; hug(r, a); r.armL = 'wrap'; r.armR = 'wrap'; a.armL = 'wrapLo'; a.armR = 'wrapLo'; a.lean = 0.1; return a; };
  // getting out of a car: in the seat (hidden by the body), ducking out of the open door, standing up
  const carOut = (c, f0, inP, outP, ry, o = {}) => { if (f < f0) return { c, x: inP[0], z: inP[2], ry };  // still inside the closed car: not drawn
    const t = ss(win(f, f0, f0 + 22)), u = ss(win(f, f0 + 12, f0 + 30)); return add({ c, x: lerp(inP[0], outP[0], t), y: 0, z: lerp(inP[2], outP[2], t), ry, mode: 'kneel', kneel: 0.75 * (1 - u), bow: 0.55 * (1 - u), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', armL: 'relax', armR: f < f0 + 20 ? 'reach' : 'relax', head: [0, -10 * (1 - u), 0], noClip: t < 0.9, ...o }); };

  // ---------------- talyer ----------------
  if (set === 'talyer') {
    // the hook + the DNA night: Rico on his crate
    if (['a_paper3', 'f_open39', 'f_floor40', 'f_nanay41', 'f_rico42', 'f_nanay43', 'f_rico44', 'f_nanay45'].includes(id)) {
      const r = sit('ricoW', TY(CRATE), 30, 0.42, { seed: 3, ex: 'sad', armL: 'hold', armR: 'hold', lean: 0.18 }); r.head = [0, -22, 0];
      if (['a_paper3', 'f_open39'].includes(id)) { prop('dna', 'ricoW', 'hand', 1, [-0.08, 0.04, 0.08], { rx: -1.0 }); r.ex = id === 'f_open39' && f > A(39) ? 'shock' : 'sad'; }
      if (id === 'f_floor40') { r.ex = 'cry'; r.armL = 'face'; r.armR = 'face'; r.lean = 0.3; r.head = [0, -25, 0]; }
      if (id.startsWith('f_') && id !== 'f_open39' && id !== 'f_floor40') { const t41 = id === 'f_nanay41';
        const n = t41 ? walk('nanayC', A(41) - 6, at(41, 0.7), [TY(INDOOR), TY([2.4, 0, 0.42]), TY([0.6, 0, 0.6]), TY(NAN_T)], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: face(NAN_T, CRATE), armL: 'chest', armR: 'relax' })
          : stand('nanayC', TY(NAN_T), face(NAN_T, CRATE), { seed: 2, ex: 'sad', armL: 'chest', armR: 'relax' });
        if (n.x - X.talyer > 3.3) n.noClip = true; if (!t41 || f > at(41, 0.7)) look(n, NAN_T, CRATE, 40); look(r, CRATE, NAN_T, 35); r.head[1] -= 8;
        if (id === 'f_rico42') { r.ex = 'cry'; r.armR = 'open'; r.armL = 'hold'; prop('dna', 'ricoW', 'hand', 1, [0, 0.04, 0.06], { rx: -0.6 }); }
        if (id === 'f_nanay43') { n.ex = 'stern'; n.armR = 'point'; }
        if (id === 'f_rico44') { r.ex = 'cry'; r.armL = 'face'; r.armR = 'face'; r.head = [0, -10, 0]; }
        if (id === 'f_nanay45') { n.ex = f > at(45, 0.7) ? 'moved' : 'warm'; n.armR = f > at(45, 0.75) ? 'reach' : 'open'; n.bow = 0.12; nod(n, 0.3); r.ex = f > at(45, 0.7) ? 'moved' : 'cry'; } } }
    if (id === 'b_talyer4' || id === 'c_work14' || id === 'd_wallet27') { const yng = id === 'b_talyer4'; const k = yng ? 'ricoY' : 'ricoW';
      const r = stand(k, TY(WORK), 90, { seed: 3, ex: 'smile', armR: f % 80 < 45 ? 'wipe' : 'reach', armL: 'counter', bow: 0.15 }); r.head = [10 * Math.sin(f * 0.03), -10, 0];
      if (id === 'd_wallet27') { r.ry = 20; r.bow = 0; r.armR = 'hold'; r.armL = 'hold'; r.ex = 'moved'; r.head = [0, -14, 0]; prop('wallet', k, 'hand', 1, [-0.05, 0.03, 0.06], { rx: -1.2 }); if (f < at(27, 0.5)) prop('cardF', k, 'hand', -1, [0.03, 0.1, 0.06], { rx: -0.5 }); } }
    if (['b_wait5', 'b_cel6', 'b_rico7', 'b_promise9'].includes(id)) {
      const r = id === 'b_wait5' ? walk('ricoY', A(5) + 10, at(5, 0.85), [TY([1.0, 0, -0.6]), TY(RICN)], { seed: 3, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: face(RICN, CELN), armR: 'wave' }) : stand('ricoY', TY(RICN), face(RICN, CELN), { seed: 3, ex: 'neutral' });
      const c = stand('celineY', TY(CELN), face(CELN, RICN), { seed: 4, ex: 'sad', armL: 'hold', armR: 'hold' }); look(c, CELN, RICN, 25); c.head[1] -= 10;
      if (id === 'b_cel6') { c.ex = 'sad'; c.armR = 'chest'; c.head[1] = -2; }
      if (id === 'b_rico7') { r.ex = 'shock'; r.armL = 'open'; r.armR = 'open'; }
      if (id === 'b_promise9') { r.ex = 'proud'; r.armL = 'offer'; r.armR = 'offer'; c.ex = 'warm'; look(r, RICN, CELN, 25); } }
    if (id === 'b_sell10') { const RS = [0.45, 0, 0.35], BS = [1.35, 0, 0.1]; const r = stand('ricoY', TY(RS), 45, { seed: 3, ex: 'sad', armR: f < at(10, 0.18) ? 'hold' : 'offer' }); const b = stand('rider', TY(BS), -45, { seed: 7, ex: 'smile', armR: f < at(10, 0.18) ? 'offer' : 'hold' });
      look(r, RS, BS, 30); prop(f < at(10, 0.18) ? 'bill' : 'key', f < at(10, 0.18) ? 'rider' : 'rider', 'hand', 1, [0, 0.03, 0.06], { rx: -1.2 }); }
    // the return: Celine + Dexter at the front, Rico facing them, Ayla at the house door
    if (id.startsWith('g_')) {
      const arrive = id === 'g_car48', c0 = at(48, 0.42) + 12, x0 = at(48, 0.42) + 4;
      const cw = arrive ? (f < c0 + 30 ? carOut('celineW', c0, TY(CEC_IN), TY(CEC_OUT), 180, { seed: 4 }) : walk('celineW', c0 + 32, Bn(48) + 4, [TY(CEC_OUT), TY(CF)], { seed: 4, ex: 'neutral', armLw: 'swing', armRw: 'relax', ry: face(CF, RF), armL: 'relax', armR: 'hold' })) : stand('celineW', TY(CF), face(CF, RF), { seed: 4, ex: 'stern', armR: 'hold' });
      if ((id !== 'g_end62' || f < at(61, 1) + 20) && !(arrive && f < c0)) prop('gbag', 'celineW', 'hand', 1, [0, 0, 0.02]);
      const dx = arrive ? (f < x0 ? null : f < x0 + 30 ? carOut('dexter', x0, TY(DXC_IN), TY(DXC_OUT), 180, { seed: 5 }) : walk('dexter', x0 + 32, Bn(48), [TY(DXC_OUT), TY(DF)], { seed: 5, armLw: 'swing', armRw: 'swing', ry: face(DF, RF) })) : stand('dexter', TY(DF), face(DF, RF), { seed: 5, ex: 'neutral', armL: 'pocket', armR: 'relax' });
      const r = stand('ricoW', TY(RF), face(RF, CF) + 10, { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' });
      if (arrive) { r.ry = 160; r.ex = 'shock'; } look(r, RF, id === 'g_dex49' || id === 'g_dex53' ? DF : CF, 35);
      if (id === 'g_dex49') { dx.armR = 'relax'; dx.ex = 'neutral'; dx.armL = 'pocket'; }
      if (id === 'g_cel50') { cw.ex = 'neutral'; cw.armL = 'open'; look(cw, CF, RF, 20); }
      if (id === 'g_rico51') { r.ex = 'stern'; }
      if (id === 'g_cel52') { cw.ex = f > at(52, 0.4) ? 'stern' : 'shock'; cw.armL = 'point'; }
      if (id === 'g_dex53' && dx) { dx.ex = 'sad'; dx.armL = 'chest'; dx.armR = 'open'; look(dx, DF, RF, 20); }
      if (id === 'g_cel54' || id === 'g_three54') { cw.ex = 'stern'; cw.armL = f % 70 < 40 ? 'point' : 'open'; r.ex = 'stern'; if (dx) { dx.ex = 'sad'; look(dx, DF, CF, 40); } }
      if (id === 'g_rico55') { r.ex = 'stern'; r.armR = 'point'; r.armL = 'hips'; }
      if (id === 'g_cel56') { cw.ex = 'stern'; cw.armL = 'cross'; cw.armR = 'cross'; }
      if (id === 'g_alone57') { r.ex = 'sad'; r.head = [0, -16, 0]; }
      // Ayla at the house door (door opens behind Rico), then she comes to him
      if (['g_door58', 'g_ayla59', 'g_hug60', 'g_cel61', 'g_end62'].includes(id)) {
        const ay = id === 'g_door58' ? walk('aylaH', at(58, 0.3), Bn(58) + 4, [TY(INDOOR), TY(DOORT), TY(AYF)], { seed: 6, ex: 'shock', armLw: 'hold', armRw: 'swing', ry: face(AYF, RF), armL: 'hold', armR: 'relax' })
          : stand('aylaH', TY(AYF), face(AYF, RF), { seed: 6, ex: 'sad', armL: 'hold', armR: 'relax' });
        if (ay.x - X.talyer > 3.3) ay.noClip = true; prop('jeep', 'aylaH', 'hand', -1, [0.05, 0.02, 0.06]); if (id === 'g_door58') { r.ry = 180 + 60; look(r, RF, [ay.x - X.talyer, 0, ay.z], 50); }
        if (id === 'g_ayla59') { ay.ex = 'cry'; look(ay, AYF, RF, 30); look(r, RF, AYF, 40); r.ry = face(RF, AYF); }
        if (['g_hug60', 'g_cel61', 'g_end62'].includes(id)) { r.ry = face(RF, AYF); r.mode = 'kneel'; r.kneel = id === 'g_hug60' ? ss(win(f, A(60) - 6, A(60) + 14)) : 1; r.lean = 0.1; r.ex = 'cry'; ay.ex = 'cry';
          const tg = { x: r.x, z: r.z, ry: r.ry }, ta = {}; hugPair(tg, ta, -1); const t = id === 'g_hug60' ? ss(win(f, A(60) + 2, A(60) + 22)) : 1;
          ay.x = lerp(TY(AYF)[0], ta.x, t); ay.z = lerp(AYF[2], ta.z, t); ay.ry = face(AYF, RF); if (t > 0.02 && t < 0.98) { ay.mode = 'walk'; ay.phase = t * 0.4; }
          if (t >= 0.98) { hugPair(r, ay, -1); r.head = [12, 2, 0]; ay.head = [12, 4, 0]; } else { r.kneelSide = -1; r.armL = 'offer'; r.armR = 'offer'; ay.armL = 'reach'; ay.armR = 'reach'; } } }
      if (id === 'g_cel61') { cw.ex = 'stern'; cw.armL = 'point'; }
      if (id === 'g_end62') { const t0 = at(61, 1) + 20; const L2 = L.filter((o) => o.c !== 'celineW' && o.c !== 'dexter' && !(o.p === 'gbag')); if (f > t0) { L.length = 0; L.push(...L2); } } }
    return done();
  }
  // ---------------- house (lorna set) ----------------
  if (set === 'lorna') {
    if (id === 'b_nanay8') { const n = stand('nanayC', L_(KIT), face(KIT, KIT_R), { seed: 2, ex: 'stern', armR: f % 70 < 40 ? 'point' : 'open', armL: 'hips' }); look(n, KIT, KIT_R, 25);
      const r = stand('ricoY', L_(KIT_R), face(KIT_R, KIT), { seed: 3, ex: 'sad', armL: 'pocket', armR: 'pocket' }); r.head = [0, -8, 0]; }
    if (id === 'c_milk15') { const r = sit('ricoW', L_(SOFA), 0, 0.46, { seed: 3, ex: 'drowsy', armL: 'hold', armR: 'holdHi', lean: 0.05 }); r.head = [0, -18, 0]; prop('baby', 'ricoW', 'hand', -1, [0.12, 0.02, 0.06], { rz: Math.PI / 2 }); prop('milk', 'ricoW', 'hand', 1, [-0.02, 0.0, 0.04], { rx: 2.2 }); }
    if (id === 'c_braid15' || id === 'c_ayla16' || id === 'c_rico17') { const a = sit('aylaS', L_(DB), 0, 0.47, { seed: 6, ex: id === 'c_ayla16' ? 'laugh' : 'grin', armL: 'hold', armR: id === 'c_ayla16' ? 'point' : 'hold' });
      const r = stand('ricoW', L_(BEHIND), 0, { seed: 3, ex: id === 'c_rico17' ? 'laugh' : 'smile', armL: 'holdHi', armR: 'holdHi', bow: 0.1 }); r.head = [0, -18, 0]; if (id === 'c_ayla16') a.head = [-12, 6, 0]; if (id === 'c_rico17') { r.armR = 'open'; r.head = [8, -6, 0]; } }
    if (id === 'c_away18') { const c = sit('celineY', L_(NCH), 0, 0.47, { seed: 4, ex: 'neutral', armL: 'hold', armR: 'hold' }); prop('cell', 'celineY', 'hand', 1, [0, 0.04, 0.02], { rx: -0.25, ry: 180 }); c.head = [0, -16, 0];
      const r = sit('ricoW', L_(SOFA), 0, 0.46, { seed: 3, ex: 'grin', armL: 'hold', armR: 'wave' }); const a = stand('aylaS', L_([1.6, 0, -1.25]), 170, { seed: 6, ex: 'laugh', armL: 'open', armR: 'clap' }); look(r, SOFA, [1.6, 0, -1.25], 30); }
    if (id === 'c_cel19') { const c = stand('celineY', L_(DOORH), face(DOORH, RDOOR), { seed: 4, ex: 'stern', armR: 'hold', armL: 'relax' }); prop('case1', 'celineY', 'hand', 1, [0, -0.12, 0.05]);
      const r = stand('ricoW', L_(RDOOR), face(RDOOR, DOORH), { seed: 3, ex: 'shock', armL: 'open', armR: 'relax' }); const a = stand('aylaS', L_(AYDOOR), face(AYDOOR, DOORH), { seed: 6, ex: 'sad', armL: 'hold', armR: 'reach' }); look(c, DOORH, RDOOR, 20); }
    if (['c_phone20', 'c_ayla21', 'c_rico22', 'c_hug23'].includes(id)) { const a = sit('aylaS', L_(NCH), 25, 0.47, { seed: 6, ex: 'sad', armL: 'hold', armR: 'hold' }); a.head = [-30, 4, 0];
      if (id !== 'c_phone20' || f > at(20, 0.55)) { const r = stand('ricoW', L_(BY_CH), face(BY_CH, NCH), { seed: 3, ex: 'warm', armL: 'relax', armR: 'relax', bow: 0.15 }); look(r, BY_CH, NCH, 30); look(a, NCH, BY_CH, 40);
        if (id === 'c_rico22') { r.armR = 'reach'; r.bow = 0.25; } if (id === 'c_hug23') { const t = 25 / D, k = ss(win(f, A(23) - 6, A(23) + 12)); r.x = L_(NCH)[0] + Math.sin(t) * lerp(0.87, 0.5, k) - Math.cos(t) * 0.1 * k; r.z = NCH[2] + Math.cos(t) * lerp(0.87, 0.5, k) + Math.sin(t) * 0.1 * k; r.ry = 205;
          r.mode = 'kneel'; r.kneel = k; r.kneelSide = 1; r.lean = 0.28 * k; r.armL = k > 0.8 ? 'wrap' : 'offer'; r.armR = k > 0.8 ? 'wrap' : 'offer'; r.ex = 'moved'; r.head = [8, 6, 0]; a.armL = 'wrapLo'; a.armR = 'wrapLo'; a.ex = 'cry'; a.head = [-10, 6, 0]; a.lean = 0.15; hug(r, a); } } }
    if (id === 'd_card25' || id === 'd_read26') { const r = sit('ricoW', L_(SOFA), 0, 0.46, { seed: 3, ex: 'warm', armL: 'hold', armR: 'hold' }); const a = stand('aylaH', L_(AYCARD), 180 + 8, { seed: 6, ex: 'grin', armL: 'holdHi', armR: 'holdHi' });
      prop('cardF', 'aylaH', 'hand', 1, [-0.06, 0.08, 0.04], { rx: 0.2 }); look(r, SOFA, AYCARD, 30); if (id === 'd_card25' && f > at(25, 0.5)) { r.ex = 'moved'; } if (id === 'd_read26') { a.ex = 'proud'; } }
    if (id === 'f_awake37') { const r = sit('ricoW', L_(SOFA), 0, 0.46, { seed: 3, ex: 'sad', armL: 'hold', armR: 'face', lean: 0.12 }); r.head = [0, -10, 0]; }
    return done();
  }
  // ---------------- Ayla's room ----------------
  if (set === 'kwarto') {
    if (['a_room1', 'a_ayla2', 'f_bed46', 'f_ayla47'].includes(id)) { const a = sit('aylaH', K_(AYB), 15, 0.46, { seed: 6, ex: 'drowsy', armL: 'hold', armR: 'reach', straight: true }); look(a, AYB, RIB, 30);
      const r = sit('ricoW', K_(RIB), -25, 0.46, { seed: 3, ex: 'warm', armL: 'offer', armR: 'hold' }); look(r, RIB, AYB, 35);
      if (id === 'a_ayla2' || id === 'f_ayla47') { a.ex = f % 120 < 80 ? 'drowsy' : 'sleep'; } if (id === 'f_bed46') { a.ex = 'sleep'; r.ex = 'moved'; } }
    if (id === 'f_env38') { const r = sit('ricoW', K_(RIB), 0, 0.46, { seed: 3, ex: 'sad', armL: 'hold', armR: 'holdHi', lean: 0.1 }); r.head = [0, -16, 0]; prop('env', 'ricoW', 'hand', 1, [-0.03, 0.04, 0.06], { rx: -0.9 }); }
    return done();
  }
  // ---------------- hospital ----------------
  if (set === 'hosp') {
    if (['c_born12', 'c_finger12', 'c_hi13'].includes(id)) { const c = sit('celineY', HO(BEDP), 0, 0.62, { seed: 4, ex: 'neutral', armL: 'hold', armR: 'hold', straight: true }); c.head = [-20, 4, 0];
      const r = stand('ricoY', HO(RH), -90, { seed: 3, ex: 'moved', armL: 'hold', armR: 'hold', bow: 0.1 }); r.head = [0, -22, 0]; prop('baby', 'ricoY', 'hand', 1, [-0.12, 0.04, 0.06], { rz: Math.PI / 2 });
      if (id === 'c_hi13') { r.ex = f % 90 < 60 ? 'moved' : 'grin'; } }
    if (['e_ward30', 'e_rico31', 'e_doc32', 'e_rico33', 'e_doc34', 'e_numb35', 'e_donate36'].includes(id)) { const a = sit('aylaG', HO(BEDP), 0, 0.62, { seed: 6, ex: 'sleep', armL: 'hold', armR: 'hold', straight: true });
      if (id !== 'e_donate36') { const r = stand('ricoW', HO(RH), face(RH, DOKH), { seed: 3, ex: 'shock', armL: 'chest', armR: 'relax' }); const d = stand('doktora', HO(DOKH), face(DOKH, RH), { seed: 8, ex: 'warm', armL: 'hold', armR: 'relax' }); look(d, DOKH, RH, 20);
        if (id === 'e_ward30') { r.armR = f > at(30, 0.6) ? 'holdHi' : 'relax'; r.armL = f > at(30, 0.6) ? 'chest' : 'relax'; r.ex = 'sad'; }
        if (id === 'e_rico31') { r.ex = 'cry'; r.armR = 'offer'; r.armL = 'chest'; }
        if (id === 'e_doc32' || id === 'e_doc34') { d.ex = 'sad'; d.armR = f % 80 < 45 ? 'open' : 'relax'; r.ex = 'shock'; }
        if (id === 'e_rico33') { r.ex = 'shock'; r.armL = 'open'; r.armR = 'open'; }
        if (id === 'e_numb35') { r.ex = 'sad'; r.head = [0, -18, 0]; d.ex = 'sad'; } }
      else { const n = stand('nanayC', HO(NANH), face(NANH, BEDP), { seed: 2, ex: 'warm', armL: 'chest', armR: 'reach', bow: 0.1 }); look(n, NANH, BEDP, 30); a.ex = 'sleep';
        const r = stand('ricoW', HO([1.3, 0, -0.95]), 160, { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }); r.head = [0, -20, 0]; } }
    return done();
  }
  // ---------------- munisipyo: the wedding ----------------
  if (set === 'muni') { const o = stand('dadA', MU(OFF), 0, { seed: 7, ex: 'smile', armL: 'hold', armR: f % 90 < 50 ? 'open' : 'relax' }); prop('folder', 'dadA', 'hand', -1, [0.04, 0.02, 0.06]);
    const r = stand('ricoY', MU(RM), 180, { seed: 3, ex: 'smile', armL: 'relax', armR: 'relax' }); const c = stand('celineY', MU(CM), 180, { seed: 4, ex: id === 'b_cel11' ? 'sad' : 'neutral', armL: 'hold', armR: 'relax' });
    const n = stand('nanayC', MU(NM), face(NM, CM) + 20, { seed: 2, ex: 'grin', armL: 'carry', armR: 'carry' }); prop('pansit', 'nanayC', 'hand', 1, [-0.14, 0.06, 0.1]);
    if (id === 'b_cel11') { c.head = [25, -10, 0]; r.ex = 'grin'; look(r, RM, CM, 30); }
    return done(); }
  // ---------------- school gate: drop-off, the accident ----------------
  if (set === 'gate') {
    if (id === 'd_school24') { const r = walk('ricoW', A(24) - 10, at(24, 0.45), [GT(RG0), GT(RG1)], { seed: 3, ex: 'grin', armLw: 'swing', armRw: 'offer', ry: 0, armR: 'wave', stride: 0.95 }); const a = walk('aylaU', A(24) - 10, at(24, 0.45), [GT(AG0), GT(AG1)], { seed: 6, ex: 'laugh', armLw: 'offer', armRw: 'swing', ry: 180, armR: 'wave', stride: 0.7 });
      prop('bag', 'aylaU', 'spine', 1, [0, 0.05, -0.14]); }
    if (id === 'e_road28') { const a = walk('aylaU', A(28) - 8, at(28, 0.6), [GT([0.3, 0, 2.0]), GT([0.3, 0, 4.6])], { seed: 6, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: 180, stride: 0.7 });
      if (f > at(28, 0.6)) { a.ry = 120; a.ex = 'shock'; a.armL = 'open'; a.armR = 'open'; } }
    if (id === 'e_run29') { const r = walk('ricoW', A(29) - 4, Bn(29), [GT([0.0, 0, -0.6]), GT([0.0, 0, 3.6])], { seed: 3, ex: 'cry', armLw: 'swing', armRw: 'reach', run: true, stride: 1.6, lean: 0.15, ry: 0, armR: 'reach', armL: 'reach' }); }
    return done(); }
  // ---------------- hall: the recital ----------------
  if (set === 'hall') { const a = stand('aylaU', HL(AYST), 0, { seed: 6, ex: 'grin', armL: f % 60 < 30 ? 'wave' : 'open', armR: f % 60 < 30 ? 'open' : 'wave' }); a.ry = 10 * Math.sin(f * 0.08);
    const r = stand('ricoW', HL(RHALL), 180, { seed: 3, ex: 'laugh', armL: 'clap', armR: 'clap' }); look(r, RHALL, AYST, 30);
    for (const [k, x, z] of [['momA', -1.5, -2.6], ['dadB', -2.5, -2.6], ['momB', 1.5, -1.5], ['dadA', 2.5, -2.6], ['momA', -3.5, -1.5]]) { if (L.find((o) => o.c === k)) continue; sit(k, HL([x, 0, z - 0.03]), 180, 0.48, { seed: x * 3, ex: 'smile', armL: 'clap', armR: 'clap' }); }
    return done(); }
  return done();
};
