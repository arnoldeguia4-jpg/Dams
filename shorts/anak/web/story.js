// "Hindi Ako Retirement Plan": shots, cameras, 3D actors, props. Line frames come from timing.js (assemble.py), 30 fps.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const IN = (f, id) => f >= A(id) && f <= Bn(id);
// on-screen talkers (narration lines are left out so nobody lip-flaps over a voice-over)
const SPK = {};
[2, 8, 15, 19, 21, 28, 30, 32, 42, 43, 44, 45, 47, 61, 62].forEach((i) => (SPK[i] = 'R'));
[1, 3, 7, 9, 11, 14, 16, 20, 22, 24, 31, 33, 36, 38, 41, 46, 53, 55, 57, 59, 60, 64].forEach((i) => (SPK[i] = 'C'));
[10, 17, 35, 48, 49, 63].forEach((i) => (SPK[i] = 'T'));
[6, 23, 34, 39, 50, 54, 56].forEach((i) => (SPK[i] = 'J'));
[27, 29, 40, 51].forEach((i) => (SPK[i] = 'P'));
const GRP = { rina: 'R', rinaHome: 'R', rinaCol: 'R', rinaGrad: 'R', rinaW: 'R', rinaBake: 'R', rinaKid: 'R', cora: 'C', coraP: 'C', coraOld: 'C', tonyo: 'T', tonyoB: 'T', jomar: 'J', jomarKid: 'J', paolo: 'P', paoloB: 'P' };
const talking = (c, f) => { const g = GRP[c]; for (const k in SPK) if (SPK[k] === g && f >= LT[k][0] && f <= LT[k][1]) return f; return false; };
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const wrap = (a) => ((a + 540) % 360) - 180;
const headTo = (pos, ry, to, f, s, lim = 32) => { const b = breath(f, s); return [clamp(wrap(face(pos, to) - ry), -lim, lim) + b[0], b[1], b[2]]; };
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = (o.abs ? yaw : faceYaw(c, f, sh) * (1 - (o.pull ?? (set === 'recep' ? 0 : 0.55))) + yaw * (set === 'recep' ? 1 : 0.4)) / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
// where an actor's face points (body ry + head yaw), averaged over ±8 frames so the camera never jerks
const faceYaw = (c, f, sh) => { let sx = 0, sz = 0;
  for (let k = -8; k <= 8; k += 2) { const g = clamp(f + k, sh.a, sh.b), a = actorsAt(g).find((x) => x.c === c); if (!a) continue; const y = ((a.ry || 0) + ((a.head && a.head[0]) || 0)) / D; sx += Math.sin(y); sz += Math.cos(y); }
  return Math.atan2(sx, sz) * D; };
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), mode: f > fa && f < fb ? 'walk' : 'stand', phase: s / strideM, moving: f > fa && f < fb };
};
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const HS = X.house, HL = X.hall, WK = X.work, OF = X.office, RS = X.resto, RC = X.recep, BK = X.bakery;
const P = (base, p) => [base + p[0], p[1], p[2]];

// ===== scene starts =====
const S2 = A(5) - 12, S3 = A(13) - 12, S4 = A(18) - 12, S5 = A(26) - 12, S6 = A(31) - 12, S7 = A(37) - 14, S8 = A(52) - 12, S9 = A(58) - 12;
const SC = [0, S2, S3, S4, S5, S6, S7, S8, S9];
const scene = (f) => { let s = 1; for (let i = 1; i < SC.length; i++) if (f >= SC[i]) s = i + 1; return s; };

// ===== 1 — HOOK: the reception =====
SH('h_open', 0, 'recep', 'resto', [C(0, [RC - 0.6, 2.6, 5.2], [RC + 0.2, 1.2, -3.6], 46), C(at(1, 0.55), [RC + 0.2, 2.0, 2.0], [RC + 0.4, 1.2, -3.4], 42)], { kicks: [[A(1) + 4, 0.012]] });
TKS('h_cora1', at(1, 0.55), 'recep', 'resto', 'coraP', 22, 1.35, 1.1, { kicks: [[at(1, 0.6), 0.01]] });
TKS('h_rina2', A(2) - 4, 'recep', 'resto', 'rinaW', 8, 1.3, 1.05);
TKS('h_cora3', A(3) - 4, 'recep', 'resto', 'coraP', 12, 1.3, 1.0, { kicks: [[A(3) + 6, 0.014]] });
TKS('h_rina4', A(4) - 4, 'recep', 'resto', 'rinaW', -12, 1.2, 0.9);
// ===== 2 — childhood (province house) =====
const hCora = [0.2, 0, 0.25], hJom = [1.0, 0, 0.55], hRina = [-0.75, 0, 0.7], hBench = [-1.45, 0, 0.1];
SH('k_wide', S2, 'house', 'lab', [C(S2, [HS + 0.2, 1.8, 5.4], [HS + 0.1, 0.85, 0.3], 44), C(A(6) - 4, [HS + 0.15, 1.6, 4.6], [HS + 0.1, 0.85, 0.35], 42)], { houseDay: 1 });
TKS('k_jomar6', A(6) - 4, 'house', 'lab', 'jomarKid', -15, 1.25, 1.05, { houseDay: 1, dy: -0.08 });
TKS('k_cora7', A(7) - 4, 'house', 'lab', 'cora', 25, 1.3, 1.05, { houseDay: 1 });
TKS('k_rina8', A(8) - 4, 'house', 'lab', 'rinaKid', 18, 1.2, 1.0, { houseDay: 1, dy: -0.08 });
TKS('k_cora9', A(9) - 4, 'house', 'lab', 'cora', -20, 1.3, 1.05, { houseDay: 1, kicks: [[A(9) + 4, 0.012]] });
TKS('k_tonyo10', A(10) - 4, 'house', 'lab', 'tonyo', 14, 1.3, 1.1, { houseDay: 1 });
TKS('k_cora11', A(11) - 4, 'house', 'lab', 'cora', -35, 1.25, 1.0, { houseDay: 1, kicks: [[A(11) + 3, 0.014]] });
SH('k_bday', A(12) - 12, 'house', 'night', [C(A(12) - 12, [HS - 0.6, 1.3, 2.4], [HS - 1.4, 0.75, 0.1], 38), C(at(12, 0.5), [HS - 0.9, 1.15, 1.5], [HS - 1.45, 0.8, 0.1], 34)]);
SH('k_party', at(12, 0.5), 'house', 'lab', [C(at(12, 0.5), [HS + 0.2, 1.55, 3.2], [HS + 0.3, 0.9, -0.1], 44), C(S3, [HS + 0.0, 1.45, 2.7], [HS + 0.1, 0.9, -0.1], 42)], { houseDay: 1, fx: { warm: 0.2 } });
// ===== 3 — college =====
SH('c_work', S3, 'work', 'lab', [C(S3, [WK + 0.9, 1.55, 1.6], [WK - 0.9, 1.0, -1.1], 42), C(A(14) - 12, [WK + 0.4, 1.45, 0.9], [WK - 0.9, 1.05, -1.0], 38)]);
const cCora = [0.55, 0, 0.2], cRina = [-0.45, 0, 0.55];
SH('c_two', A(14) - 12, 'house', 'night', [C(A(14) - 12, [HS - 0.3, 1.7, 4.6], [HS - 0.3, 0.95, 0.3], 44), C(at(14, 0.4), [HS - 0.25, 1.6, 4.0], [HS - 0.3, 1.0, 0.3], 42)]);
TKS('c_cora14', at(14, 0.4), 'house', 'night', 'cora', -15, 1.3, 1.1);
TKS('c_rina15', A(15) - 4, 'house', 'night', 'rinaCol', 18, 1.3, 1.05);
TKS('c_cora16', A(16) - 4, 'house', 'night', 'cora', -22, 1.25, 1.0);
TKS('c_tonyo17', A(17) - 4, 'house', 'night', 'tonyo', 12, 1.3, 1.1);
// ===== 4 — graduation, first salary =====
const gRina = [0.9, 1.07, -5.5];
SH('g_stage', S4, 'hall', 'hall', [C(S4, [HL + 1.4, 1.9, 0.2], [HL + 0.6, 1.9, -5.6], 40), C(at(18, 0.5), [HL + 1.2, 2.0, -1.6], [HL + 0.8, 2.2, -5.6], 36)]);
SH('g_alone', at(18, 0.5), 'hall', 'hall', [C(at(18, 0.5), [HL + 0.0, 1.6, 2.4], [HL + 0.0, 1.15, -1.0], 40), C(A(19) - 12, [HL + 0.0, 1.45, 1.3], [HL + 0.0, 1.2, -1.0], 36)]);
const wCora = [0.35, 0, 0.2], wRina = [-0.55, 0, 0.65], wJom = [1.35, 0, -0.3];
SH('w_in', A(19) - 12, 'house', 'lab', [C(A(19) - 12, [HS + 0.3, 1.75, 5.2], [HS + 0.3, 0.95, 0.3], 44), C(at(19, 0.35), [HS + 0.1, 1.6, 4.4], [HS + 0.1, 1.0, 0.35], 42)], { houseDay: 1 });
TKS('w_rina19', at(19, 0.35), 'house', 'lab', 'rina', 18, 1.3, 1.1, { houseDay: 1 });
TKS('w_cora20', A(20) - 4, 'house', 'lab', 'cora', -12, 1.3, 1.05, { houseDay: 1 });
TKS('w_rina21', A(21) - 4, 'house', 'lab', 'rina', 22, 1.25, 1.05, { houseDay: 1 });
TKS('w_cora22', A(22) - 4, 'house', 'lab', 'cora', -18, 1.25, 1.0, { houseDay: 1, kicks: [[A(22) + 4, 0.01]] });
TKS('w_jomar23', A(23) - 4, 'house', 'lab', 'jomar', -10, 1.3, 1.1, { houseDay: 1 });
TKS('w_cora24', A(24) - 4, 'house', 'lab', 'cora', 5, 1.3, 1.05, { houseDay: 1 });
SH('w_grind', A(25) - 12, 'office', 'night', [C(A(25) - 12, [OF + 1.3, 1.7, 2.6], [OF, 0.95, -0.5], 44), C(S5, [OF + 0.5, 1.4, 1.3], [OF, 1.0, -0.55], 36)]);
// ===== 5 — Paolo =====
const pRina = [-0.3, 0, -0.55], pPao = [0.8, 0, -0.3];
SH('p_office', S5, 'office', 'lab', [C(S5, [OF - 1.1, 1.65, 2.6], [OF + 0.2, 1.0, -0.5], 42), C(A(27) - 4, [OF - 0.9, 1.55, 1.9], [OF + 0.2, 1.05, -0.5], 40)]);
TKS('p_paolo27', A(27) - 4, 'office', 'lab', 'paolo', -25, 1.3, 1.1);
TKS('p_rina28', A(28) - 4, 'office', 'lab', 'rina', 32, 1.25, 1.0);
SH('p_resto', A(29) - 12, 'resto', 'resto', [C(A(29) - 12, [RS + 0.2, 1.55, 2.2], [RS + 0.2, 1.0, -0.8], 42), C(at(29, 0.3), [RS + 0.3, 1.45, 1.5], [RS + 0.25, 1.05, -0.8], 40)], { fx: { warm: 0.22 } });
TKS('p_paolo29', at(29, 0.3), 'resto', 'resto', 'paolo', -28, 1.3, 1.05, { fx: { warm: 0.22 } });
TKS('p_rina30', A(30) - 4, 'resto', 'resto', 'rina', 30, 1.25, 1.0, { fx: { warm: 0.25 } });
SH('p_yes', at(30, 0.55), 'resto', 'resto', [C(at(30, 0.55), [RS + 0.3, 1.45, 1.4], [RS + 0.2, 1.15, -0.8], 40), C(S6, [RS + 0.2, 1.7, 2.3], [RS + 0.2, 1.1, -0.8], 44)], { fx: { warm: 0.28 } });
// ===== 6 — the opposition (house, night) =====
SH('o_wide', S6, 'house', 'night', [C(S6, [HS + 0.3, 1.75, 5.2], [HS + 0.3, 0.95, 0.3], 44), C(at(31, 0.3), [HS + 0.2, 1.6, 4.4], [HS + 0.2, 1.0, 0.35], 42)], { kicks: [[A(31) + 2, 0.012]] });
TKS('o_cora31', at(31, 0.3), 'house', 'night', 'cora', -12, 1.25, 1.0);
TKS('o_rina32', A(32) - 4, 'house', 'night', 'rina', 18, 1.3, 1.05);
TKS('o_cora33', A(33) - 4, 'house', 'night', 'cora', -20, 1.25, 1.0);
TKS('o_jomar34', A(34) - 4, 'house', 'night', 'jomar', -12, 1.3, 1.1);
TKS('o_tonyo35', A(35) - 4, 'house', 'night', 'tonyo', 12, 1.3, 1.1);
TKS('o_cora36', A(36) - 4, 'house', 'night', 'cora', 0, 1.2, 0.95, { kicks: [[A(36) + 4, 0.016]] });
// ===== 7 — the wedding =====
SH('r_wide', S7, 'recep', 'resto', [C(S7, [RC + 0.4, 3.0, 6.0], [RC + 0.2, 1.3, -3.6], 46), C(A(38) - 4, [RC + 0.4, 2.1, 1.8], [RC + 0.6, 1.2, -3.4], 42)]);
TKS('r_cora38', A(38) - 4, 'recep', 'resto', 'coraP', 20, 1.35, 1.1);
TKS('r_cora38b', at(38, 0.55), 'recep', 'resto', 'coraP', 10, 1.2, 1.0);
TKS('r_jomar39', A(39) - 4, 'recep', 'resto', 'jomar', 20, 1.3, 1.1);
TKS('r_paolo40', A(40) - 4, 'recep', 'resto', 'paoloB', 18, 1.3, 1.1);
TKS('r_cora41', A(41) - 4, 'recep', 'resto', 'coraP', 18, 1.3, 1.05, { kicks: [[A(41) + 4, 0.01]] });
TKS('r_rina42', A(42) - 4, 'recep', 'resto', 'rinaW', -35, 1.3, 1.1);
TKS('r_rina43', A(43) - 4, 'recep', 'resto', 'rinaW', -35, 1.25, 1.05);
SH('r_guests44', at(44, 0.5), 'recep', 'resto', [C(at(44, 0.5), [RC - 1.6, 1.55, -3.5], [RC - 3.3, 0.95, -1.3], 40), C(A(45) - 4, [RC - 1.8, 1.5, -3.3], [RC - 3.3, 0.95, -1.3], 38)]);
TKS('r_rina45', A(45) - 4, 'recep', 'resto', 'rinaW', -32, 1.2, 0.95);
TKS('r_cora46', A(46) - 4, 'recep', 'resto', 'coraP', 8, 1.2, 0.95, { kicks: [[A(46) + 2, 0.01]] });
TKS('r_rina47', A(47) - 4, 'recep', 'resto', 'rinaW', -30, 1.15, 0.9);
TKS('r_tonyo48', A(48) - 4, 'recep', 'resto', 'tonyoB', 15, 1.35, 1.1);
TKS('r_tonyo49', A(49) - 4, 'recep', 'resto', 'tonyoB', 10, 1.25, 1.0);
TKS('r_jomar50', A(50) - 4, 'recep', 'resto', 'jomar', 15, 1.3, 1.1);
TKS('r_paolo51', A(51) - 4, 'recep', 'resto', 'paoloB', 15, 1.3, 1.1);
SH('r_dance', at(51, 0.7), 'recep', 'resto', [C(at(51, 0.7), [RC + 0.0, 2.0, 1.4], [RC - 0.1, 1.2, -3.6], 42), C(S8, [RC + 0.0, 2.6, 3.2], [RC - 0.1, 1.2, -3.6], 46)], { fx: { warm: 0.25 } });
// ===== 8 — karma (house, grey) =====
const kCora = [0.0, 0, 0.3], kJom = [1.05, 0, 0.35];
SH('x_wide', S8, 'house', 'gloom', [C(S8, [HS + 0.5, 1.75, 4.4], [HS + 0.5, 1.0, 0.3], 44), C(A(53) - 4, [HS + 0.5, 1.6, 3.6], [HS + 0.5, 1.05, 0.3], 42)], { houseDay: 1 });
TKS('x_cora53', A(53) - 4, 'house', 'gloom', 'cora', 15, 1.3, 1.05, { houseDay: 1, kicks: [[A(53) + 3, 0.012]] });
TKS('x_jomar54', A(54) - 4, 'house', 'gloom', 'jomar', -15, 1.3, 1.1, { houseDay: 1 });
TKS('x_cora55', A(55) - 4, 'house', 'gloom', 'cora', 22, 1.25, 1.0, { houseDay: 1 });
TKS('x_jomar56', A(56) - 4, 'house', 'gloom', 'jomar', -20, 1.3, 1.1, { houseDay: 1 });
SH('x_leave', at(56, 0.65), 'house', 'gloom', [C(at(56, 0.65), [HS - 0.4, 1.5, 2.6], [HS + 0.5, 1.0, 0.4], 44), C(S9, [HS - 0.2, 1.3, 1.6], [HS + 0.1, 1.0, 0.2], 38)], { houseDay: 1 });
// ===== 9 — the true win (bakery) =====
const bRina = [-0.45, 0, 0.5], bCora = [0.4, 0, 0.55], bTon = [1.1, 0, 0.85], bPao = [0.6, 0, -1.15];
SH('b_wide', S9, 'bakery', 'lab', [C(S9, [BK + 0.0, 1.8, 4.2], [BK + 0.0, 1.4, -1.2], 44), C(A(59) - 4, [BK + 0.2, 1.6, 3.0], [BK + 0.0, 1.25, -0.6], 42)], { fx: { warm: 0.22 } });
TKS('b_cora59', A(59) - 4, 'bakery', 'lab', 'coraOld', -25, 1.3, 1.05, { fx: { warm: 0.18 } });
TKS('b_cora60', A(60) - 4, 'bakery', 'lab', 'coraOld', -18, 1.2, 0.95, { fx: { warm: 0.18 } });
TKS('b_rina61', A(61) - 4, 'bakery', 'lab', 'rinaBake', 25, 1.3, 1.05, { fx: { warm: 0.22 } });
TKS('b_rina62', A(62) - 4, 'bakery', 'lab', 'rinaBake', 15, 1.25, 1.0, { fx: { warm: 0.22 } });
TKS('b_tonyo63', A(63) - 4, 'bakery', 'lab', 'tonyo', -15, 1.3, 1.05, { fx: { warm: 0.24 } });
SH('b_hug', A(64) - 4, 'bakery', 'lab', [C(A(64) - 4, [BK + 0.0, 1.5, 2.2], [BK + 0.0, 1.25, 0.5], 38), C(A(65) - 6, [BK + 0.0, 1.5, 1.8], [BK + 0.0, 1.3, 0.5], 34)], { fx: { warm: 0.28 } });
SH('b_end', A(65) - 6, 'bakery', 'lab', [C(A(65) - 6, [BK + 0.0, 1.5, 1.9], [BK + 0.0, 1.3, 0.4], 36), C(TT - 1, [BK + 0.0, 2.0, 4.4], [BK + 0.0, 1.5, -1.0], 46)], { fx: { warm: 0.3 } });

const LSPAN = { house: [[HS, 0, 0], 6], hall: [[HL, 0, 0], 14], work: [[WK, 0, 0], 6], office: [[OF, 0, 0], 7], resto: [[RS, 0, 0], 6], recep: [[RC, 0, 0], 14], bakery: [[BK, 0, 0], 7] };
SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; s.at = LSPAN[s.set][0]; s.span = LSPAN[s.set][1]; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[S2, 'iris'], [A(12) - 12, 'zoom'], [S3, 'whip'], [A(14) - 12, 'whip'], [S4, 'iris'], [A(19) - 12, 'whip'], [A(25) - 12, 'zoom'], [S5, 'iris'], [A(29) - 12, 'whip'], [S6, 'whip'], [S7, 'iris'], [S8, 'iris'], [S9, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 50)) / 45) });
export const worldAt = (f) => { const S = shotAt(f); return { rain: 0, rainX: X.street, coins: false, letter: false, cupDoor: false, deskCup: S.set === 'office', motor: [0, -50, 0, 0, 0, 0], houseDay: !!S.houseDay, lampK: 1 }; };

// ---------------- actors ----------------
// reception seats: 6 round tables, 6 chairs each at angle a (0 = +z side); the sitter faces the table centre.
const TABLES = [[-3.2, -1.6], [0, -1.4], [3.2, -1.6], [-3.4, 1.4], [0, 1.8], [3.4, 1.4]];
const seat = (t, a) => { const [x, z] = TABLES[t], r = a / D; return [x + 0.98 * Math.sin(r), 0, z + 0.98 * Math.cos(r), a + 180]; };
const GUESTS = [[0, 90], [0, 210], [0, 330], [1, 90], [1, 270], [1, 30], [2, 90], [2, 30], [3, 150], [3, 270], [4, 150], [4, 210], [5, 90], [5, 210]].map(([t, a]) => seat(t, a));
const TONSEAT = seat(2, 330);
const rCora = [1.6, 0, -2.9], rJom = [2.4, 0, -2.6], rRinaF = [-0.45, 0.3, -3.9], rPaoF = [0.55, 0.3, -4.2], rRinaS = [-0.45, 0.3, -5.2], rPaoS = [0.45, 0.3, -5.2];
const STAGE = [0, 1.3, -4.2];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [], sc = scene(f);
  const add = (o) => (L.push(o), o);
  const T = (c) => talking(c, f);
  const stand = (c, base, p, ry, o = {}) => add({ c, x: base + p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, talk: T(c), ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });

  if (set === 'recep') {
    // guests: seated, heads to whoever is talking / to the stage
    const focus = f < A(2) - 4 || (f >= A(3) - 4 && f < A(42) - 4 && !IN(f, 40)) || IN(f, 46) || (f >= A(48) - 4 && f < A(51)) ? [rCora[0], 1.4, rCora[2]] : STAGE;
    const cheer = f >= at(51, 0.7);
    GUESTS.forEach((g, i) => { const pos = [RC + g[0], 0, g[2]];
      add({ c: 'x' + i, x: pos[0], y: 0, z: g[2], ry: g[3], mode: 'sit', seatH: 0.46, seed: 30 + i, ex: cheer ? 'smile' : f < A(1) ? 'smile' : (f > A(45) && f < A(48)) ? (i % 3 ? 'shock' : 'sad') : (i % 4 === 0 ? 'stern' : 'shock'), armL: cheer && i % 2 ? 'clap' : 'counter', armR: cheer && i % 2 ? 'clap' : 'counter', head: headTo(pos, g[3], [RC + focus[0], 0, focus[2]], f, i) }); });
    // Cora with mic + list, Jomar beside her
    const cp = [RC + rCora[0], 0, rCora[2]];
    const late = f >= A(46) - 4;
    const Co = stand('coraP', RC, rCora, -60, { seed: 2, ex: f < A(1) ? 'grin' : late ? (f < A(48) ? 'shock' : 'sad') : f >= A(42) - 4 ? 'stern' : 'stern', armR: 'mouth', armL: 'offer' });
    Co.head = headTo(cp, -60, [RC + rRinaF[0], 0, rRinaF[2]], f, 2);
    if (IN(f, 38) || IN(f, 3)) Co.ex = 'grin';
    if (IN(f, 41)) { Co.ex = 'stern'; Co.armL = 'point'; }
    if (late) { Co.armR = 'chest'; Co.armL = 'relax'; }
    if (!late) { add({ p: 'mic', on: 'coraP', part: 'hand', side: 1, off: [0, 0.02, 0.03], follow: true }); add({ p: 'list', on: 'coraP', part: 'hand', side: -1, off: [0, 0, 0.04], follow: true }); }
    const leave = f >= A(50) + 10;
    const jw = leave ? path(f, A(50) + 10, A(50) + 80, [[RC + rJom[0], 0, rJom[2]], [RC + 4.6, 0, -2.4], [RC + 6.5, 0, 2.0]], 1.05) : null;
    const Jo = add({ c: 'jomar', x: RC + rJom[0], y: 0, z: rJom[2], ry: -70, seed: 4, talk: T('jomar'), ex: f < A(45) ? 'grin' : 'shock', armL: 'hips', armR: IN(f, 39) ? 'open' : 'relax', head: headTo([RC + rJom[0], 0, rJom[2]], -70, [RC + rRinaF[0], 0, rRinaF[2]], f, 4) });
    if (f >= A(50) - 4) { Jo.armR = 'reach'; Jo.armL = 'relax'; Jo.ex = 'shock'; Jo.head = headTo([RC + rJom[0], 0, rJom[2]], -70, cp, f, 4); }
    if (jw && jw.moving) Object.assign(Jo, jw, { armL: undefined, armR: undefined, head: [0, 0, 0] });
    if (jw && !jw.moving) Jo.visible = false;
    // Cora follows Jomar? No: she stays, broken, then sits; Tonyo comes over
    // the couple
    const rinaWalk = path(f, A(41) - 40, A(42) - 6, [rRinaS, [-1.55, 0.3, -5.0], [-1.55, 0.3, -4.0], rRinaF], 1.0);
    const paoWalk = path(f, A(39) - 50, A(40) + 10, [rPaoS, [1.55, 0.3, -5.0], [1.55, 0.3, -4.0], rPaoF], 1.0);
    const rinaUp = f >= A(41) - 40, paoUp = f >= A(39) - 50;
    const R = add({ c: 'rinaW', x: RC + rRinaS[0], y: 0.3, z: rRinaS[2], ry: 0, mode: 'sit', seatH: 0.46, seed: 3, talk: T('rinaW'), ex: f < A(1) ? 'smile' : f < A(4) + 10 && f >= A(4) - 4 ? 'cry' : 'shock', armL: 'counter', armR: 'counter', head: headTo([RC + rRinaS[0], 0, rRinaS[2]], 0, cp, f, 3) });
    const Pa = add({ c: 'paoloB', x: RC + rPaoS[0], y: 0.3, z: rPaoS[2], ry: 0, mode: 'sit', seatH: 0.46, seed: 5, talk: T('paoloB'), ex: f < A(1) ? 'smile' : 'shock', armL: 'counter', armR: 'counter', head: headTo([RC + rPaoS[0], 0, rPaoS[2]], 0, cp, f, 5) });
    if (sc === 7) {
      R.ex = f < A(42) - 4 ? 'sad' : 'stern'; Pa.ex = 'stern';
      if (paoUp) { Object.assign(Pa, { x: RC + paoWalk.x, y: 0.3, z: paoWalk.z, ry: paoWalk.moving ? paoWalk.ry : 25, mode: paoWalk.mode, phase: paoWalk.phase, armL: paoWalk.moving ? undefined : 'relax', armR: paoWalk.moving ? undefined : IN(f, 40) ? 'open' : 'relax' });
        Pa.head = paoWalk.moving ? [0, 0, 0] : headTo([RC + rPaoF[0], 0, rPaoF[2]], 25, f >= A(48) - 4 && f < at(51, 0.7) ? [RC + TONSEAT[0], 0, TONSEAT[2]] : cp, f, 5); }
      if (rinaUp) { Object.assign(R, { x: RC + rinaWalk.x, y: 0.3, z: rinaWalk.z, ry: rinaWalk.moving ? rinaWalk.ry : 30, mode: rinaWalk.mode, phase: rinaWalk.phase, armL: rinaWalk.moving ? undefined : 'relax', armR: rinaWalk.moving ? undefined : 'hold' });
        R.head = rinaWalk.moving ? [0, 0, 0] : headTo([RC + rRinaF[0], 0, rRinaF[2]], 30, cp, f, 3); }
      if (f >= A(42) - 4 && f < A(48) - 4) { add({ p: 'note', on: 'rinaW', part: 'hand', side: 1, off: [-0.03, 0.02, 0.07], rx: -0.9, follow: true }); if (f >= A(43) - 4 && f < Bn(44)) R.armR = 'offer'; }
      if (f >= A(45)) R.ex = f < A(47) ? 'cry' : 'moved';
      if (f >= A(47) && f <= Bn(47)) { R.armL = 'chest'; }
      if (f >= A(48) - 4) { R.ex = 'moved'; R.head = headTo([RC + rRinaF[0], 0, rRinaF[2]], 30, [RC + TONSEAT[0], 0, TONSEAT[2]], f, 3); }
      if (f >= at(51, 0.7)) { R.ex = 'warm'; Pa.ex = 'warm'; R.head = [-40, 4, 6]; Pa.head = [40, 4, -6]; R.armL = 'hug'; Pa.armR = 'hug'; R.ry = 70; Pa.ry = -70; R.x = RC - 0.22; Pa.x = RC + 0.22; R.z = Pa.z = -4.0; }
    }
    // Tonyo: seated, stands at 48, walks to the couple after 51
    const tp = [RC + TONSEAT[0], 0, TONSEAT[2]];
    const Tn = add({ c: 'tonyoB', x: tp[0], y: 0, z: tp[2], ry: TONSEAT[3], mode: 'sit', seatH: 0.46, seed: 6, talk: T('tonyoB'), ex: sc === 7 && f > A(44) ? 'sad' : 'shock', armL: 'counter', armR: 'counter', head: headTo(tp, TONSEAT[3], cp, f, 6) });
    if (f >= A(48) - 4) { Object.assign(Tn, { mode: 'stand', ry: -60, ex: 'cry', armL: 'relax', armR: IN(f, 48) ? 'open' : 'chest', head: headTo(tp, -60, f < A(49) ? cp : [RC + rRinaF[0], 0, rRinaF[2]], f, 6) });
      if (f >= at(51, 0.7)) { const w = path(f, at(51, 0.7), at(51, 0.7) + 110, [[tp[0], 0, tp[2]], [RC + 1.2, 0, -2.9], [RC + 0.6, 0, -3.35]], 1.0); Object.assign(Tn, w, { ry: w.moving ? w.ry : 180, ex: 'moved', armL: w.moving ? undefined : 'clap', armR: w.moving ? undefined : 'clap', head: w.moving ? [0, 0, 0] : breath(f, 6) }); } }
    return L;
  }

  if (set === 'house') {
    const hp = (p) => [HS + p[0], 0, p[2]];
    if (sc === 2) {
      if (id === 'k_bday') { add({ c: 'rinaKid', x: HS + hBench[0] + 0.1, y: 0, z: hBench[2], ry: 0, mode: 'sit', seatH: 0.44, seed: 3, ex: 'sad', armL: 'counter', armR: 'counter', bow: 0.15, head: [0, -16, 0] }); return L; }
      if (id === 'k_party') {
        const J = stand('jomarKid', HS, [0.4, 0, 0.35], 0, { seed: 4, ex: 'laugh', armL: 'wave', armR: 'wave', head: [6 * Math.sin(f * 0.2), 6, 4] });
        const Co = stand('cora', HS, [-0.25, 0, 0.1], 30, { seed: 2, ex: 'laugh', armL: 'clap', armR: 'clap' }); Co.head = headTo(hp([-0.25, 0, 0.1]), 30, hp([0.4, 0, 0.35]), f, 2);
        stand('tonyo', HS, [1.15, 0, 0.0], -30, { seed: 6, ex: 'smile', armL: 'clap', armR: 'clap' });
        const R = stand('rinaKid', HS, [-1.55, 0, 0.75], 55, { seed: 3, ex: 'sad', armL: 'cross', armR: 'cross' }); R.head = headTo(hp([-1.55, 0, 0.75]), 55, hp([0.4, 0, 0.35]), f, 3);
        add({ p: 'bread', at: [HS + 0.6, 0.76, -0.3] });
        return L;
      }
      const Co = stand('cora', HS, hCora, 0, { seed: 2, ex: 'smile' });
      const J = stand('jomarKid', HS, hJom, -25, { seed: 4, ex: 'grin', armR: IN(f, 6) ? 'point' : 'relax', armL: 'relax' }); J.head = headTo(hp(hJom), -25, hp(hCora), f, 4);
      const R = stand('rinaKid', HS, hRina, 25, { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }); R.head = headTo(hp(hRina), 25, hp(hCora), f, 3);
      const Tn = add({ c: 'tonyo', x: HS + hBench[0], y: 0, z: hBench[2], ry: 25, mode: 'sit', seatH: 0.44, seed: 6, talk: T('tonyo'), ex: 'sad', armL: 'counter', armR: 'counter', head: headTo(hp(hBench), 25, hp(hCora), f, 6) });
      if (f < A(8) - 4) { Co.ry = 30; Co.ex = 'smile'; Co.armR = IN(f, 7) ? 'reach' : 'relax'; Co.head = headTo(hp(hCora), 30, hp(hJom), f, 2); J.ex = f >= A(7) ? 'laugh' : 'grin'; }
      else if (f < A(10) - 4) { Co.ry = -28; Co.ex = f < A(9) ? 'stern' : 'stern'; Co.armL = 'hips'; Co.armR = IN(f, 9) ? 'point' : 'hips'; Co.head = headTo(hp(hCora), -28, hp(hRina), f, 2);
        R.ex = f < A(9) ? 'sad' : 'cry'; if (IN(f, 8)) { R.head = [10, -22, 0]; R.armR = 'offer'; } }
      else { Co.ry = -35; Co.ex = 'stern'; Co.armL = 'hips'; Co.armR = IN(f, 11) ? 'point' : 'hips'; Co.head = headTo(hp(hCora), -35, hp(hBench), f, 2); Tn.ex = f >= A(11) ? 'shock' : 'sad'; if (IN(f, 10)) Tn.armR = 'open'; }
      return L;
    }
    if (sc === 3) {
      const Co = stand('cora', HS, cCora, -25, { seed: 2, ex: 'neutral', armL: 'cross', armR: 'cross' }); Co.head = headTo(hp(cCora), -25, hp(cRina), f, 2);
      const R = stand('rinaCol', HS, cRina, 25, { seed: 3, ex: 'sad' }); R.head = headTo(hp(cRina), 25, hp(cCora), f, 3);
      const Tn = add({ c: 'tonyo', x: HS + hBench[0], y: 0, z: hBench[2], ry: 25, mode: 'sit', seatH: 0.44, seed: 6, talk: T('tonyo'), ex: 'sad', armL: 'counter', armR: 'counter', head: headTo(hp(hBench), 25, hp(cRina), f, 6) });
      if (IN(f, 14)) { Co.armR = 'point'; Co.armL = 'hips'; }
      if (f >= A(15) - 4) { R.ex = 'sad'; if (IN(f, 15)) R.armR = 'chest'; }
      if (f >= A(16) - 4) { Co.ex = IN(f, 16) ? 'laugh' : 'smile'; Co.armL = 'hips'; Co.armR = IN(f, 16) ? 'open' : 'hips'; R.ex = 'cry'; }
      if (f >= A(17) - 4) { Tn.armR = 'offer'; Tn.ex = 'sad'; }
      return L;
    }
    if (sc === 4 || sc === 6) {
      const night = sc === 6;
      const Co = stand('cora', HS, wCora, -25, { seed: 2, ex: night ? 'stern' : 'neutral', armL: 'hips', armR: 'hips' }); Co.head = headTo(hp(wCora), -25, hp(wRina), f, 2);
      const Jo = stand('jomar', HS, wJom, -30, { seed: 4, ex: 'grin', armL: 'cross', armR: 'cross' }); Jo.head = headTo(hp(wJom), -30, hp(wRina), f, 4);
      const Tn = add({ c: 'tonyo', x: HS + hBench[0], y: 0, z: hBench[2], ry: 25, mode: 'sit', seatH: 0.44, seed: 6, talk: T('tonyo'), ex: 'sad', armL: 'counter', armR: 'counter', head: headTo(hp(hBench), 25, hp(wCora), f, 6) });
      let rp = { x: HS + wRina[0], y: 0, z: wRina[2], ry: 25, mode: 'stand' };
      if (!night && f < at(19, 0.3)) { const w = path(f, A(19) - 12, at(19, 0.3), [[HS + wRina[0] - 0.1, 0, 2.6], [HS + wRina[0], 0, wRina[2]]], 1.0); rp = { ...w, ry: w.moving ? w.ry : 25 }; }
      const R = add({ c: 'rina', ...rp, seed: 3, talk: T('rina'), ex: night ? 'neutral' : 'grin', armL: rp.moving ? undefined : 'relax', armR: rp.moving ? undefined : 'relax', head: rp.moving ? [0, 0, 0] : headTo(hp(wRina), 25, hp(wCora), f, 3) });
      if (!night) {
        if (IN(f, 19) && !rp.moving) { R.armR = 'wave'; R.ex = 'laugh'; Co.ex = 'smile'; }
        if (f >= A(20) - 4) { Co.ex = 'grin'; Co.armR = f < at(22, 0.5) ? 'reach' : 'hold'; Co.armL = 'relax'; R.ex = 'shock'; }
        if (f >= A(21) - 4 && f < at(22, 0.5)) { R.armR = 'hold'; R.ex = 'sad'; add({ p: 'card', on: 'rina', part: 'hand', side: 1, off: [-0.02, 0.03, 0.05], follow: true }); }
        if (f >= at(22, 0.5) && f < A(25) - 12) add({ p: 'card', on: 'cora', part: 'hand', side: 1, off: [-0.02, 0.03, 0.05], follow: true });
        if (f >= A(22) - 4) { Co.ex = 'stern'; R.ex = 'sad'; }
        if (f >= A(23) - 4) { Jo.ry = -40; Jo.ex = IN(f, 23) ? 'sad' : 'grin'; Jo.armL = 'relax'; Jo.armR = IN(f, 23) ? 'open' : 'relax'; Jo.head = headTo(hp(wJom), -40, hp(wRina), f, 4); }
        if (f >= A(24) - 4) { Co.armR = 'point'; Co.armL = 'hips'; Co.ex = 'stern'; R.ex = 'cry'; }
      } else {
        R.ex = 'neutral'; Co.ex = 'stern';
        if (IN(f, 31)) { Co.armL = 'open'; Co.armR = 'open'; Co.ex = 'shock'; R.ex = 'shock'; }
        if (f >= A(32) - 4) { R.ex = 'stern'; if (IN(f, 32)) R.armR = 'chest'; }
        if (IN(f, 33)) { Co.armR = 'point'; Co.armL = 'hips'; }
        if (f >= A(34) - 4) { Jo.ex = 'grin'; }
        if (IN(f, 35)) { Tn.armR = 'open'; Tn.head = headTo(hp(hBench), 25, hp(wCora), f, 6); }
        if (f >= A(36) - 4) { Co.ex = 'stern'; Co.armR = 'point'; Co.armL = 'hips'; Co.ry = IN(f, 36) && f < at(36, 0.35) ? -70 : -35; Co.head = headTo(hp(wCora), Co.ry, f < at(36, 0.35) ? hp(hBench) : hp(wRina), f, 2); R.ex = 'cry'; Tn.ex = 'shock'; }
      }
      return L;
    }
    // sc 8 — karma
    const Co = stand('cora', HS, kCora, 40, { seed: 2, ex: 'shock', armL: 'relax', armR: 'holdHi' }); Co.head = headTo(hp(kCora), 40, hp(kJom), f, 2);
    if (f < A(55) - 4) add({ p: 'env', on: 'cora', part: 'hand', side: 1, off: [0, 0.03, 0.06], rx: -1.2, follow: true });
    let jp = { x: HS + kJom[0], y: 0, z: kJom[2], ry: -50, mode: 'stand' };
    if (f >= at(56, 0.65)) { const w = path(f, at(56, 0.65), at(56, 0.65) + 70, [[HS + kJom[0], 0, kJom[2]], [HS + 1.2, 0, 1.4], [HS + 1.6, 0, 3.4]], 1.05); jp = { ...w }; }
    const Jo = add({ c: 'jomar', ...jp, seed: 4, talk: T('jomar'), ex: f < A(54) - 4 ? 'shock' : f < A(56) - 4 ? 'stern' : 'stern', armL: jp.moving ? undefined : 'hips', armR: jp.moving ? undefined : 'relax', head: jp.moving ? [0, 0, 0] : headTo(hp(kJom), -50, hp(kCora), f, 4) });
    if (IN(f, 54)) Jo.armR = 'open';
    if (f >= at(56, 0.65) && !jp.moving) Jo.visible = false;
    if (f >= A(55) - 4) { Co.ex = 'cry'; Co.armR = IN(f, 55) ? 'open' : 'chest'; Co.armL = IN(f, 55) ? 'open' : 'relax'; }
    if (f >= at(56, 0.65)) { Co.armR = 'reach'; Co.ex = 'cry'; Co.ry = 30; Co.head = [0, 4, 0]; Co.head = headTo(hp(kCora), 30, [jp.x, 0, jp.z], f, 2); }
    return L;
  }

  if (set === 'hall') {
    if (id === 'g_stage') {
      const R = add({ c: 'rinaGrad', x: HL + gRina[0], y: gRina[1], z: gRina[2], ry: 0, seed: 3, ex: f < at(18, 0.3) ? 'proud' : 'sad', armR: 'holdHi', armL: 'relax', head: breath(f, 3) });
      add({ p: 'diploma', on: 'rinaGrad', part: 'hand', side: 1, off: [0, 0.02, 0.04] });
      // audience: other families, all looking at the stage
      for (let i = 0; i < 10; i++) { const c = [0, 1, 2, 3, 6, 7, 8, 9, 2, 7][i], r = i < 8 ? 0 : 1; add({ c: 'x' + i, x: HL - 4.5 + c * 1.0, y: 0, z: -2.6 + r * 1.1, ry: 180, mode: 'sit', seatH: 0.46, seed: 40 + i, ex: 'smile', armL: 'counter', armR: 'counter', head: breath(f, i) }); }
      return L;
    }
    // alone in the aisle; families hug around her
    const R = add({ c: 'rinaGrad', x: HL, y: 0, z: -1.0, ry: 0, seed: 3, ex: 'sad', armR: 'hold', armL: 'relax', head: [8 * Math.sin(f * 0.03), -10, 0] });
    add({ p: 'diploma', on: 'rinaGrad', part: 'hand', side: 1, off: [0, 0.02, 0.04] });
    const pairs = [[-2.1, -1.9], [2.2, -2.3], [-3.4, -0.4]];
    pairs.forEach(([x, z], i) => { add({ c: 'x' + (2 * i), x: HL + x - 0.2, y: 0, z, ry: 80, seed: 50 + i, ex: 'laugh', armL: 'hug', armR: 'hug', head: [0, 4, 6] }); add({ c: 'x' + (2 * i + 1), x: HL + x + 0.2, y: 0, z, ry: -80, seed: 60 + i, ex: 'laugh', armL: 'hug', armR: 'hug', head: [0, 4, -6] }); });
    return L;
  }

  if (set === 'work') {
    const turn = win(f, at(13, 0.55), at(13, 0.7));
    add({ c: 'rinaCol', x: WK - 1.0, y: 0, z: -0.62, ry: lerp(165, 25, ss(turn)), seed: 3, ex: 'sad', armL: turn > 0.5 ? 'relax' : 'hold', armR: turn > 0.5 ? 'face' : 'hold', head: [0, turn > 0.5 ? -6 : -25, 0] });
    if (f >= at(13, 0.4)) add({ c: 'x3', x: WK + 1.2, y: 0, z: 0.2, ry: -60, seed: 20, ex: 'stern', armL: 'hips', armR: 'point', head: breath(f, 1) });
    return L;
  }

  if (set === 'office') {
    if (id === 'w_grind') {
      add({ c: 'rina', x: OF + pRina[0], y: 0, z: pRina[2], ry: 0, mode: 'sit', seatH: 0.46, seed: 3, ex: 'sad', armL: 'counter', armR: 'count', bow: 0.12, head: [6 * Math.sin(f * 0.05), -12, 0] });
      return L;
    }
    const R = add({ c: 'rina', x: OF + pRina[0], y: 0, z: pRina[2], ry: 0, mode: 'sit', seatH: 0.46, seed: 3, talk: T('rina'), ex: 'sad', armL: 'counter', armR: 'count', head: [6 * Math.sin(f * 0.05), -8, 0] });
    const w = path(f, S5, A(27) - 10, [[OF + 1.8, 0, -1.6], [OF + 1.6, 0, 0.1], [OF + pPao[0], 0, pPao[2]]], 0.95);
    const Pa = add({ c: 'paolo', ...w, ry: w.moving ? w.ry : -60, seed: 5, talk: T('paolo'), ex: 'warm', armR: w.moving || f < at(27, 0.3) ? 'offer' : 'relax', armL: w.moving ? undefined : 'relax', head: w.moving ? [0, 0, 0] : headTo([OF + pPao[0], 0, pPao[2]], -60, [OF + pRina[0], 0, pRina[2]], f, 5) });
    if (f < at(27, 0.3)) add({ p: 'cup', on: 'paolo', part: 'hand', side: 1, off: [-0.04, -0.06, 0.03] }); else { R.armL = 'hold'; R.armR = 'hold'; add({ p: 'cup', on: 'rina', part: 'hand', side: 1, off: [-0.05, -0.05, 0.04] }); }
    if (f >= A(27) - 10) { R.head = headTo([OF + pRina[0], 0, pRina[2]], 0, [OF + pPao[0], 0, pPao[2]], f, 3); R.head[1] = 8; R.ex = f >= A(28) ? 'moved' : 'shock'; }
    for (let i = 0; i < 2; i++) add({ c: 'x' + i, x: OF + [-1.8, -1.8][i], y: 0, z: [-1.45, 0.65][i], ry: 0, mode: 'sit', seatH: 0.46, seed: 20 + i, ex: 'neutral', armL: 'counter', armR: 'count', head: breath(f, i) });
    return L;
  }

  if (set === 'resto') {
    const rp = [RS, 0, -0.95], pp = [RS + 0.62, 0, -0.55];
    const yes = f >= at(30, 0.55);
    const R = add({ c: 'rina', x: rp[0], y: 0, z: rp[2], ry: 0, mode: 'sit', seatH: 0.46, seed: 3, talk: T('rina'), ex: f < A(29) ? 'smile' : f < A(30) - 4 ? 'shock' : 'moved', armL: 'counter', armR: f >= A(30) - 4 ? 'chest' : 'counter', head: headTo(rp, 0, pp, f, 3) });
    const Pa = add({ c: 'paolo', x: pp[0], y: 0, z: pp[2], ry: -60, seed: 5, talk: T('paolo'), ex: f < at(29, 0.3) ? 'shy' : 'warm', armR: f >= at(29, 0.3) ? 'offer' : 'relax', armL: 'relax', head: headTo(pp, -60, rp, f, 5) });
    if (f >= at(29, 0.3) && !yes) add({ p: 'ring', on: 'paolo', part: 'hand', side: 1, off: [0, 0.03, 0.03], follow: true });
    if (yes) { Object.assign(R, { mode: 'stand', x: RS + 0.15, z: -0.6, ry: 75, armL: 'hug', armR: 'hug', ex: 'moved', head: [0, 4, 6] }); Object.assign(Pa, { x: RS + 0.55, z: -0.6, ry: -105, armL: 'hug', armR: 'hug', ex: 'warm', head: [0, 4, -6] }); }
    for (let i = 0; i < 4; i++) { const [x, z] = [[-1.7, -1.85], [1.7, -1.85], [-1.7, 0.35], [1.7, 0.35]][i]; const ry = z < 0 ? 0 : 180; add({ c: 'x' + (i + 2), x: RS + x, y: 0, z, ry, mode: 'sit', seatH: 0.46, seed: 10 + i, ex: yes ? 'laugh' : 'smile', armL: yes ? 'clap' : 'counter', armR: yes ? 'clap' : 'counter', head: headTo([RS + x, 0, z], ry, pp, f, i + 4, 50) }); }
    return L;
  }

  // bakery
  const bp = (p) => [BK + p[0], 0, p[2]];
  const late = f >= at(58, 0.65);
  const Pa = stand('paolo', BK, bPao, -15, { seed: 5, ex: 'smile', armL: 'hold', armR: 'hold' });
  if (f < at(58, 0.65)) add({ p: 'bread', on: 'paolo', part: 'hand', side: 1, off: [0.12, 0.0, 0.12], follow: true });
  // Rina: behind the counter, then walks round to meet her mother
  let rp = { x: BK - 0.5, y: 0, z: -1.15, ry: 0, mode: 'stand' };
  if (late) { const w = path(f, at(58, 0.8), A(60) - 10, [[BK - 0.5, 0, -1.15], [BK - 1.95, 0, -1.05], [BK - 1.95, 0, 0.3], [BK + bRina[0], 0, bRina[2]]], 1.0); rp = { ...w, ry: w.moving ? w.ry : 60 }; }
  const R = add({ c: 'rinaBake', ...rp, seed: 3, talk: T('rinaBake'), ex: late ? 'shock' : 'smile', armL: rp.moving ? undefined : 'relax', armR: rp.moving ? undefined : 'relax', head: rp.moving ? [0, 0, 0] : breath(f, 3) });
  if (!late) { R.armR = 'offer'; R.ex = 'laugh'; }
  // customers leave as the parents arrive
  [[-1.5, 0.6, 200], [1.6, 0.4, 160]].forEach(([x, z, ry], i) => { if (f < A(60)) { const w = path(f, at(58, 0.55) + i * 12, at(58, 0.55) + 80 + i * 12, [[BK + x, 0, z], [BK + x * 1.3, 0, 3.6]], 1.0); add({ c: 'x' + i, ...w, ry: w.moving ? w.ry : ry, seed: 70 + i, ex: 'smile', armR: w.moving ? undefined : 'reach', head: [0, 0, 0] }); } });
  if (late) {
    const cw = path(f, at(58, 0.6), A(59) - 6, [[BK + 0.6, 0, 3.6], [BK + bCora[0], 0, bCora[2]]], 0.85);
    const tw = path(f, at(58, 0.6) + 10, A(59) + 4, [[BK + 1.4, 0, 3.8], [BK + bTon[0], 0, bTon[2]]], 0.9);
    const Co = add({ c: 'coraOld', ...cw, ry: cw.moving ? cw.ry : -60, seed: 2, talk: T('coraOld'), ex: 'cry', armL: cw.moving ? undefined : 'relax', armR: cw.moving ? undefined : 'chest', head: cw.moving ? [0, -10, 0] : headTo(bp(bCora), -60, bp(bRina), f, 2) });
    const Tn = add({ c: 'tonyo', ...tw, ry: tw.moving ? tw.ry : -50, seed: 6, talk: T('tonyo'), ex: 'sad', armL: tw.moving ? undefined : 'relax', armR: tw.moving ? undefined : 'relax', head: tw.moving ? [0, -6, 0] : headTo(bp(bTon), -50, bp(bRina), f, 6) });
    if (!rp.moving && f >= A(60) - 10) R.head = headTo(bp(bRina), 60, bp(bCora), f, 3);
    if (f >= A(60) - 4) { Co.head[1] = -12; R.ex = 'sad'; }
    if (f >= A(61) - 4) { R.ex = 'warm'; R.armR = IN(f, 61) ? 'reach' : 'relax'; Co.ex = 'moved'; }
    if (f >= A(62) - 4) { R.ex = 'smile'; R.armR = IN(f, 62) ? 'open' : 'relax'; Pa.ex = 'warm'; }
    if (f >= A(63) - 4) { Tn.ex = 'moved'; Tn.armR = 'chest'; R.ex = 'warm'; }
    if (f >= A(64) - 4) { R.x = BK - 0.2; Co.x = BK + 0.2; R.z = Co.z = 0.5; R.ry = 80; Co.ry = -100; R.armL = R.armR = 'hug'; Co.armL = Co.armR = 'hug'; R.ex = 'moved'; Co.ex = 'moved'; R.head = [0, 4, 6]; Co.head = [0, 4, -6]; }
    if (f >= A(65) - 6) { Tn.ex = 'warm'; Pa.ex = 'warm'; Tn.armR = 'relax'; }
  }
  return L;
};
