// "Hindi Ko Siya Kilala": shots, cameras, 3D actors, props. Line frames come from timing.js (assemble.py), 30 fps.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const IN = (f, id) => f >= A(id) && f <= Bn(id);
// on-screen talkers (Jessa's narration and the read-aloud note are left out: nobody lip-flaps over a voice-over)
const SPK = {};
[5, 13, 23, 40, 41, 43, 45, 47].forEach((i) => (SPK[i] = 'J'));
[4, 6, 8, 14, 20, 25, 30, 32, 46, 50, 53].forEach((i) => (SPK[i] = 'N'));
[11, 19, 21, 42, 49].forEach((i) => (SPK[i] = 'T'));
[16, 34].forEach((i) => (SPK[i] = 'B'));
[29, 31, 39].forEach((i) => (SPK[i] = 'R'));
const GRP = { jessaKid: 'J', jessa: 'J', jessaGrad: 'J', jessaEng: 'J', lorna: 'N', lornaHome: 'N', lornaOld: 'N', trina: 'T', trinaGrad: 'T', ben: 'B', ramos: 'R' };
const talking = (c, f) => { const g = GRP[c]; for (const k in SPK) if (SPK[k] === g && LT[k] && f >= LT[k][0] && f <= LT[k][1]) return f; return false; };
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const wrap = (a) => ((a + 540) % 360) - 180;
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const headTo = (pos, ry, to, f, s, lim = 32) => { const b = breath(f, s); return [clamp(wrap(face(pos, to) - ry), -lim, lim) + b[0], b[1], b[2]]; };
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = (o.abs ? yaw : faceYaw(c, f, sh) * (1 - (o.pull ?? 0.1)) + yaw * 0.4) / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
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
const HS = X.house, SC = X.school, GT = X.gate, PN = X.prin, HL = X.hall, OF = X.office;

// ===== scene starts =====
const S2 = A(3) - 12, S3 = A(9) - 12, S4 = A(18) - 12, S5 = A(27) - 12, S6 = A(37) - 14, S7 = A(51) - 12;
const SCN = [0, S2, S3, S4, S5, S6, S7];
const scene = (f) => { let s = 1; for (let i = 1; i < SCN.length; i++) if (f >= SCN[i]) s = i + 1; return s; };
const K13 = A(13) - 12, K15 = A(15) - 12, K26 = A(26) - 12, K28 = A(28) - 12, K34 = A(34) - 12, K36 = A(36) - 12, K7 = A(7) - 12;

// ===== 1 — HOOK: the janitress in the corridor =====
const hN = [0.45, 0, -2.4], hJ = [-1.3, 0, 0.5];
SH('h_wide', 0, 'school', 'lab', [C(0, [SC + 0.7, 1.75, 5.6], [SC + 0.1, 1.0, -3.0], 44), C(at(1, 0.5), [SC + 0.5, 1.5, 1.6], [SC + 0.3, 1.0, -2.4], 38)]);
TKS('h_lorna1', at(1, 0.5), 'school', 'lab', 'lorna', -20, 1.35, 1.1, { dy: -0.06 });
TKS('h_jessa2', A(2) - 4, 'school', 'lab', 'jessa', 20, 1.3, 1.05);
SH('h_two', at(2, 0.6), 'school', 'lab', [C(at(2, 0.6), [SC - 0.9, 1.5, -7.2], [SC - 1.1, 1.1, -0.5], 36), C(S2, [SC - 0.9, 1.45, -6.8], [SC - 1.0, 1.15, -3.0], 34)]);
// ===== 2 — childhood + the scholarship (house, day) =====
const kN = [0.25, 0, 0.5], kK = [-0.65, 0, 0.85], lJ = [-0.4, 0, 0.7], lN = [0.45, 0, 0.5];
SH('k_wide', S2, 'house', 'lab', [C(S2, [HS + 0.2, 1.7, 5.0], [HS - 0.1, 0.8, 0.4], 44), C(A(4) - 4, [HS + 0.1, 1.45, 3.8], [HS - 0.1, 0.8, 0.5], 40)], { houseDay: 1, fx: { warm: 0.22 } });
TKS('k_lorna4', A(4) - 4, 'house', 'lab', 'lornaHome', -20, 1.3, 1.1, { houseDay: 1, fx: { warm: 0.22 } });
TKS('k_kid5', A(5) - 4, 'house', 'lab', 'jessaKid', 15, 1.2, 1.0, { houseDay: 1, dy: -0.08, fx: { warm: 0.22 } });
TKS('k_lorna6', A(6) - 4, 'house', 'lab', 'lornaHome', -25, 1.25, 1.0, { houseDay: 1, fx: { warm: 0.22 } });
SH('k_letter', K7, 'house', 'lab', [C(K7, [HS + 0.0, 1.6, 3.8], [HS + 0.0, 1.05, 0.5], 42), C(at(7, 0.55), [HS - 0.1, 1.5, 2.8], [HS - 0.1, 1.1, 0.55], 38)], { houseDay: 1, fx: { warm: 0.2 } });
TKS('k_jessa7', at(7, 0.55), 'house', 'lab', 'jessa', 18, 1.25, 1.0, { houseDay: 1, fx: { warm: 0.2 } });
TKS('k_lorna8', A(8) - 4, 'house', 'lab', 'lornaHome', -40, 1.25, 1.0, { abs: 1, houseDay: 1, fx: { warm: 0.22 } });
SH('k_hug', at(8, 0.6), 'house', 'lab', [C(at(8, 0.6), [HS + 0.05, 1.5, 2.3], [HS + 0.05, 1.15, 0.6], 38), C(S3, [HS + 0.05, 1.6, 2.9], [HS + 0.05, 1.15, 0.6], 40)], { houseDay: 1, fx: { warm: 0.26 } });
// ===== 3 — the new school, the shame =====
SH('s_gate', S3, 'gate', 'lab', [C(S3, [GT + 0.3, 2.0, 11.5], [GT + 0.0, 1.9, -1.5], 46), C(A(10) - 12, [GT + 0.1, 1.55, 5.2], [GT + 0.0, 1.3, -1.0], 40)]);
const cN = [0.35, 0, -3.0], cJ = [-0.35, 0, 0.6], cT = [0.75, 0, 0.35], cF1 = [1.35, 0, 0.75], cF2 = [0.3, 0, 1.1];
SH('s_see', A(10) - 12, 'school', 'lab', [C(A(10) - 12, [SC + 1.0, 1.5, -5.2], [SC - 0.4, 1.2, 2.0], 40), C(at(10, 0.55), [SC + 0.9, 1.45, -4.8], [SC - 0.35, 1.2, 0.6], 36)]);
TKS('s_jessa10', at(10, 0.55), 'school', 'lab', 'jessa', 10, 1.25, 1.0, { kicks: [[at(10, 0.6), 0.008]] });
TKS('s_trina11', A(11) - 4, 'school', 'lab', 'trina', 22, 1.35, 1.1);
SH('s_laugh', A(12) - 6, 'school', 'lab', [C(A(12) - 6, [SC + 0.4, 1.5, -1.4], [SC + 0.4, 1.2, 0.8], 44), C(at(12, 0.6), [SC + 0.3, 1.45, -1.0], [SC + 0.2, 1.2, 0.8], 40)]);
SH('s_alone', at(12, 0.6), 'school', 'lab', [C(at(12, 0.6), [SC + 1.3, 1.55, -0.4], [SC + 0.35, 1.15, -3.0], 40), C(K13, [SC + 1.1, 1.5, -1.0], [SC + 0.35, 1.15, -3.0], 36)]);
const pJ = [-0.15, 0, 0.8], pN = [-1.2, 0, 0.1];
SH('s_home', K13, 'house', 'night', [C(K13, [HS - 0.3, 1.6, 4.2], [HS - 0.6, 0.9, 0.4], 42), C(A(13) + 6, [HS - 0.4, 1.5, 3.2], [HS - 0.6, 0.95, 0.4], 40)]);
TKS('s_jessa13', A(13) + 6, 'house', 'night', 'jessa', 15, 1.25, 1.0);
TKS('s_lorna14', A(14) - 4, 'house', 'night', 'lorna', -10, 1.25, 1.0, { dy: -0.06 });
const gB = [3.0, 0, 1.75], gJ = [2.05, 0, 2.05];
SH('s_guard', K15, 'gate', 'lab', [C(K15, [GT + 0.6, 1.7, 7.0], [GT + 2.2, 1.1, 1.4], 42), C(A(16) - 4, [GT + 1.4, 1.6, 5.0], [GT + 2.6, 1.15, 1.6], 38)]);
TKS('s_ben16', A(16) - 4, 'gate', 'lab', 'ben', -50, 1.35, 1.1, { abs: 1 });
SH('s_note', at(16, 0.75), 'gate', 'lab', [C(at(16, 0.75), [GT + 1.3, 1.55, 5.0], [GT + 2.3, 1.0, 2.1], 40), C(S4, [GT + 1.5, 1.5, 4.3], [GT + 2.4, 1.0, 2.1], 36)]);
// ===== 4 — "Hindi ko siya kilala" (corridor) =====
const dN = [0.55, 0, -2.6], dT = [-0.25, 0, -1.1], dJ = [-1.35, 0, -0.35], dF1 = [-0.55, 0, -1.45], dF2 = [0.7, 0, -0.45];
SH('d_wide', S4, 'school', 'lab', [C(S4, [SC - 1.0, 1.65, -5.6], [SC - 0.3, 1.1, -0.6], 44), C(A(19) - 4, [SC - 0.9, 1.55, -4.8], [SC - 0.3, 1.1, -0.8], 40)]);
TKS('d_trina19', A(19) - 4, 'school', 'lab', 'trina', 120, 1.3, 1.05, { abs: 1 });
TKS('d_lorna20', A(20) - 4, 'school', 'lab', 'lorna', -15, 1.3, 1.1, { dy: -0.06 });
TKS('d_trina21', A(21) - 4, 'school', 'lab', 'trina', -30, 1.3, 1.05, { abs: 1 });
TKS('d_lorna22', A(22) - 4, 'school', 'lab', 'lorna', -10, 1.2, 0.95, { dy: -0.06 });
TKS('d_jessa23', A(23) - 6, 'school', 'lab', 'jessa', 95, 1.15, 0.95, { abs: 1, kicks: [[A(23) + 2, 0.014]] });
TKS('d_lorna24', A(24) - 4, 'school', 'lab', 'lorna', -70, 1.2, 1.05, { abs: 1, dy: -0.08 });
TKS('d_lorna25', A(25) - 4, 'school', 'lab', 'lorna', -20, 1.15, 0.95, { dy: -0.06 });
SH('d_night', K26, 'house', 'night', [C(K26, [HS + 1.5, 1.5, 3.2], [HS - 0.9, 0.75, 0.0], 40), C(S5, [HS + 0.6, 1.35, 2.0], [HS - 0.95, 0.8, 0.05], 34)], { fx: { vig: 0.5 } });
// ===== 5 — the truth (night) =====
SH('t_corr', S5, 'school', 'night', [C(S5, [SC + 0.25, 1.5, -8.6], [SC + 0.0, 1.15, 2.0], 36), C(K28, [SC + 0.15, 1.5, -7.6], [SC + 0.05, 1.15, -3.0], 34)], { fx: { vig: 0.45 } });
const nR = [-0.75, 0, -0.2], nN = [0.35, 0, 0.35], nJ = [1.55, 0, 1.45];
SH('t_prin', K28, 'prin', 'night', [C(K28, [PN + 0.4, 1.75, 6.0], [PN + 0.35, 1.0, 0.0], 48), C(A(29) - 4, [PN + 0.35, 1.65, 5.2], [PN + 0.35, 1.0, 0.1], 46)]);
TKS('t_ramos29', A(29) - 4, 'prin', 'night', 'ramos', -15, 1.3, 1.1);
TKS('t_lorna30', A(30) - 4, 'prin', 'night', 'lorna', 15, 1.3, 1.05, { dy: -0.06 });
TKS('t_ramos31', A(31) - 4, 'prin', 'night', 'ramos', -20, 1.25, 1.05);
TKS('t_lorna32', A(32) - 4, 'prin', 'night', 'lorna', 20, 1.25, 1.0, { dy: -0.06 });
TKS('t_jessa33', A(33) - 4, 'prin', 'night', 'jessa', 0, 1.15, 0.95, { kicks: [[A(33) + 4, 0.01]] });
const bB = [3.0, 0, 1.75], bJ = [2.15, 0, 2.0], bBench = [-3.6, 0, 0.4];
SH('t_gate', K34, 'gate', 'night', [C(K34, [GT + 0.8, 1.7, 6.2], [GT + 2.2, 1.1, 1.0], 42), C(A(34) - 4, [GT + 1.5, 1.6, 4.6], [GT + 2.6, 1.15, 1.6], 38)], { lampK: 1.4 });
TKS('t_ben34', A(34) - 4, 'gate', 'night', 'ben', -50, 1.3, 1.1, { abs: 1, lampK: 1.4 });
SH('t_box', A(35) - 6, 'gate', 'night', [C(A(35) - 6, [GT - 3.1, 1.45, 2.6], [GT - 3.6, 0.8, 0.4], 40), C(at(35, 0.45), [GT - 3.3, 1.3, 1.9], [GT - 3.6, 0.85, 0.4], 34)], { lampK: 1.4 });
TKS('t_jessa35', at(35, 0.45), 'gate', 'night', 'jessa', 0, 1.15, 0.95, { lampK: 1.4, dy: -0.05 });
SH('t_note', K36, 'house', 'night', [C(K36, [HS - 0.7, 1.4, 2.6], [HS - 1.0, 0.75, 0.1], 38), C(S6, [HS - 0.85, 1.15, 1.35], [HS - 1.0, 0.82, 0.1], 30)], { lampK: 1.5, fx: { warm: 0.3, vig: 0.4 } });
// ===== 6 — graduation =====
const POD = [0, 1.07, -5.95], RSIDE = [1.45, 1.07, -6.2], CUR = [5.55, 0, 8.55], MEET_J = [0.0, 0, -0.5], MEET_N = [0.0, 0, 0.35];
const ROWX = [-4.5, -3.5, -2.5, -1.5, 1.5, 2.5, 3.5, 4.5], ROWZ = [-2.6, -1.5, -0.4, 0.7, 1.8, 2.9];
const GRADS = []; for (let i = 0; i < 12; i++) GRADS.push([ROWX[i % 8], ROWZ[Math.floor(i / 8)]]);
const JSEAT = [ROWX[3], ROWZ[0] + 0, 0], TSEAT = [ROWX[5], ROWZ[0]];
GRADS[3] = [ROWX[4], ROWZ[1]]; GRADS[5] = [ROWX[5], ROWZ[1]]; // Jessa's and Trina's own seats (row 0) stay free
const PARENTS = []; for (let i = 0; i < 12; i++) PARENTS.push([ROWX[(i * 3) % 8], ROWZ[2 + Math.floor(i / 4)]]);
SH('g_wide', S6, 'hall', 'hall', [C(S6, [HL + 0.0, 4.2, 9.0], [HL + 0.0, 1.6, -5.0], 46), C(A(38) - 12, [HL + 0.0, 3.0, 4.5], [HL + 0.0, 1.5, -5.0], 42)]);
SH('g_look', A(38) - 12, 'hall', 'hall', [C(A(38) - 12, [HL - 0.2, 1.3, -1.4], [HL - 1.5, 1.05, -2.6], 38), C(at(38, 0.4), [HL - 0.4, 1.25, -1.6], [HL - 1.5, 1.08, -2.6], 34)]);
SH('g_far', at(38, 0.4), 'hall', 'hall', [C(at(38, 0.4), [HL - 1.2, 1.5, -1.5], [HL + CUR[0], 1.05, CUR[2]], 26), C(A(39) - 4, [HL - 1.0, 1.5, -0.8], [HL + CUR[0], 1.1, CUR[2]], 20)]);
TKS('g_ramos39', A(39) - 4, 'hall', 'hall', 'ramos', 0, 1.35, 1.1);
TKS('g_jessa40', A(40) - 4, 'hall', 'hall', 'jessaGrad', 0, 1.35, 1.1, { pull: 1 });
TKS('g_jessa41', A(41) - 4, 'hall', 'hall', 'jessaGrad', -18, 1.2, 0.95, { pull: 1 });
TKS('g_trina42', A(42) - 4, 'hall', 'hall', 'trinaGrad', 15, 1.25, 1.05);
TKS('g_jessa43', A(43) - 4, 'hall', 'hall', 'jessaGrad', 20, 1.3, 1.1, { pull: 1, kicks: [[A(43) + 4, 0.014]] });
SH('g_stand', A(44) - 4, 'hall', 'hall', [C(A(44) - 4, [HL + 6.6, 2.4, -1.8], [HL - 2.0, 1.2, 0.6], 46), C(A(45) - 4, [HL + 6.2, 2.2, -1.2], [HL - 2.0, 1.2, 0.8], 44)]);
TKS('g_jessa45', A(45) - 4, 'hall', 'hall', 'jessaGrad', 15, 1.3, 1.1, { pull: 1 });
SH('g_aisle', at(45, 0.7), 'hall', 'hall', [C(at(45, 0.7), [HL + 2.4, 2.3, -3.8], [HL - 0.3, 1.0, 3.5], 46), C(A(46) + 4, [HL + 2.1, 2.1, -3.2], [HL - 0.3, 1.0, 2.5], 44)]);
TKS('g_lorna46', A(46) + 4, 'hall', 'hall', 'lorna', 0, 1.3, 1.05, { dy: -0.06 });
TKS('g_jessa47', A(47) - 4, 'hall', 'hall', 'jessaGrad', 55, 1.2, 1.0, { abs: 1 });
SH('g_medal', A(48) - 4, 'hall', 'hall', [C(A(48) - 4, [HL + 1.15, 1.6, -1.8], [HL + 0.0, 1.3, 0.35], 36), C(A(49) - 6, [HL + 1.0, 1.55, -1.5], [HL + 0.0, 1.3, 0.35], 32)], { fx: { warm: 0.2 } });
TKS('g_trina49', A(49) - 4, 'hall', 'hall', 'trinaGrad', -10, 1.3, 1.05, { abs: 1, fx: { warm: 0.15 } });
TKS('g_lorna50', A(50) - 4, 'hall', 'hall', 'lorna', -160, 1.25, 1.0, { abs: 1, dy: -0.06, fx: { warm: 0.2 } });
// ===== 7 — today =====
const oJ = [0.0, 0, -0.55], oN = [0.85, 0, 0.6];
SH('e_wide', S7, 'office', 'lab', [C(S7, [OF + 0.4, 1.7, 3.2], [OF + 0.0, 1.0, -0.4], 42), C(A(52) - 6, [OF + 0.25, 1.45, 1.7], [OF + 0.0, 0.95, -0.3], 38)], { fx: { warm: 0.18 } });
TKS('e_jessa52', at(52, 0.4), 'office', 'lab', 'jessaEng', 10, 1.25, 1.0, { fx: { warm: 0.18 } });
TKS('e_lorna53', A(53) - 4, 'office', 'lab', 'lornaOld', -80, 1.3, 1.05, { abs: 1, fx: { warm: 0.22 } });
SH('e_end', A(54) - 4, 'office', 'lab', [C(A(54) - 4, [OF + 0.45, 1.5, 2.2], [OF + 0.45, 1.25, 0.55], 38), C(TT - 1, [OF + 0.4, 2.2, 5.0], [OF + 0.3, 1.2, -0.5], 46)], { fx: { warm: 0.3 } });

const LSPAN = { house: [[HS, 0, 0], 6], school: [[SC, 0, -2], 10], gate: [[GT, 0, 0], 12], prin: [[PN, 0, 0], 6], hall: [[HL, 0, 0], 14], office: [[OF, 0, 0], 7] };
SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; s.at = LSPAN[s.set][0]; s.span = LSPAN[s.set][1]; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[S2, 'iris'], [K7, 'zoom'], [S3, 'iris'], [A(10) - 12, 'whip'], [K13, 'whip'], [K15, 'whip'], [S4, 'iris'], [K26, 'zoom'], [S5, 'iris'], [K28, 'whip'], [K34, 'whip'], [K36, 'zoom'], [S6, 'iris'], [S7, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 50)) / 45) });
export const worldAt = (f) => { const S = shotAt(f), sc = scene(f);
  return { rain: 0, rainX: X.street, coins: false, letter: false, cupDoor: false, deskCup: false, motor: [0, -50, 0, 0, 0, 0], houseDay: !!S.houseDay, lampK: S.lampK ?? (S.light === 'night' ? 0.8 : 1),
    spill: sc === 4 && f >= at(18, 0.55), baonGate: S.set === 'gate' && sc === 3 && f >= at(15, 0.55) && f < at(16, 0.3) }; };

// ---------------- actors ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [], sc = scene(f);
  const add = (o) => (L.push(o), o);
  const T = (c) => talking(c, f);
  const stand = (c, base, p, ry, o = {}) => add({ c, x: base + p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, talk: T(c), ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const walker = (c, base, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts.map((p) => [base + p[0], p[1], p[2]]), o.stride ?? 1.05); return add({ c, ...w, ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, talk: T(c), ex: o.ex ?? 'neutral', armL: w.moving ? undefined : (o.armL ?? 'relax'), armR: w.moving ? undefined : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  // the mop: hangs from the right hand, sweeping side to side
  const mop = (c, k = 1) => { const sw = Math.sin(f * 0.11) * 0.35 * k; add({ p: 'mop', on: c, part: 'hand', side: 1, off: [0.02, -0.02, 0.06], rx: 0.45, rz: sw, follow: true }); };
  const mopper = (c, base, p, ry, o = {}) => { const sw = Math.sin(f * 0.11) * 14; return stand(c, base, p, ry + sw * (o.k ?? 1), { armR: 'hold', armL: 'hold', bow: 0.12, ...o }); };

  if (set === 'school') {
    const sp = (p) => [SC + p[0], 0, p[2]];
    if (sc === 1) {
      const N = mopper('lorna', SC, hN, -30, { seed: 2, ex: 'neutral', head: [0, -14, 0] }); mop('lorna');
      add({ p: 'bucket', at: [SC + 1.05, 0, -1.9], ry: -30 });
      if (f >= at(1, 0.6)) { N.armL = 'offer'; N.head = [0, -6, 0]; N.ex = 'warm'; add({ p: 'baon', on: 'lorna', part: 'hand', side: -1, off: [0, -0.2, 0.03], follow: true }); }
      const J = stand('jessa', SC, hJ, 160, { seed: 3, ex: 'sad', armL: 'hold', armR: 'relax' }); J.head = headTo(sp(hJ), 160, sp(hN), f, 3);
      add({ p: 'book', on: 'jessa', part: 'hand', side: -1, off: [0, 0, 0.05], rx: 1.4, follow: true });
      if (f >= at(2, 0.6)) { const w = path(f, at(2, 0.62), at(2, 0.62) + 80, [sp(hJ), [SC - 1.1, 0, -1.6], [SC - 1.0, 0, -5.0]], 1.05); Object.assign(J, w, { armL: w.moving ? undefined : 'hold', armR: w.moving ? undefined : 'relax', head: w.moving ? [0, -10, 0] : J.head }); }
      // students passing
      walker('s0', SC, 0, 150, [[-0.6, 0, 4.5], [-0.7, 0, -4.2]], { seed: 20 }); walker('s1', SC, 10, 170, [[1.3, 0, -7], [1.5, 0, 5]], { seed: 21 });
      stand('s2', SC, [1.7, 0, 1.6], -90, { seed: 22, ex: 'smile', armL: 'hold' }); stand('s3', SC, [1.25, 0, 2.1], 130, { seed: 23, ex: 'laugh', armR: 'open' });
      return L;
    }
    if (sc === 3) {
      const N = mopper('lorna', SC, cN, 10, { seed: 2, head: [0, -12, 0] }); mop('lorna'); add({ p: 'bucket', at: [SC + 1.0, 0, -3.3], ry: 20 });
      let jp = { x: SC + cJ[0], y: 0, z: cJ[2], ry: 180, mode: 'stand' };
      if (f < at(10, 0.5)) { const w = path(f, A(10) - 12, at(10, 0.5), [[SC - 0.6, 0, 3.8], sp(cJ)], 1.05); jp = { ...w, ry: w.moving ? w.ry : 180 }; }
      const J = add({ c: 'jessa', ...jp, seed: 3, talk: T('jessa'), ex: f < at(10, 0.45) ? 'neutral' : 'shock', armL: jp.moving ? undefined : 'hold', armR: jp.moving ? undefined : 'relax', head: jp.moving ? [0, 0, 0] : headTo(sp(cJ), 180, sp(cN), f, 3) });
      add({ p: 'book', on: 'jessa', part: 'hand', side: -1, off: [0, 0, 0.05], rx: 1.4, follow: true });
      if (f >= at(10, 0.5)) { N.head = headTo(sp(cN), 10, sp(cJ), f, 2); N.ex = 'shock'; }
      const Tr = stand('trina', SC, cT, -150, { seed: 5, ex: 'grin', armL: 'hips', armR: 'relax' });
      const F1 = stand('s1', SC, cF1, -140, { seed: 21, ex: 'grin', armL: 'cross', armR: 'cross' }), F2 = stand('s3', SC, cF2, 170, { seed: 23, ex: 'grin', armL: 'hold', armR: 'relax' });
      if (f < A(11) - 4) { Tr.visible = f >= at(10, 0.6); F1.visible = Tr.visible; F2.visible = Tr.visible; }
      Tr.head = headTo(sp(cT), -150, f >= A(11) && f < at(11, 0.55) ? sp(cN) : sp(cJ), f, 5);
      if (IN(f, 11)) { Tr.ex = 'laugh'; Tr.armR = f < at(11, 0.5) ? 'point' : 'mouth'; F1.ex = 'laugh'; F2.ex = 'laugh'; }
      if (f >= A(12) - 6) { Tr.ex = 'laugh'; F1.ex = 'laugh'; F2.ex = 'laugh'; F1.armR = 'mouth'; J.ex = 'grin'; J.ry = -170; J.head = headTo(sp(cJ), -170, sp(cT), f, 3); Tr.ry = 170; Tr.head = headTo(sp(cT), 170, sp(cJ), f, 5); }
      if (id === 's_alone') { N.ex = 'sad'; N.head = [0, -18, 0]; }
      F1.head = headTo(sp(cF1), -140, sp(cN), f, 21); F2.head = headTo(sp(cF2), 170, sp(cN), f, 23);
      return L;
    }
    if (sc === 4) {
      const N = mopper('lorna', SC, dN, face(dN, dT), { seed: 2, head: [0, -12, 0] }); mop('lorna', f < A(20) ? 1 : 0.6); add({ p: 'bucket', at: [SC + 1.2, 0, -3.1], ry: 20 });
      const Tr = stand('trina', SC, dT, face(dT, dN), { seed: 5, ex: 'grin', armL: 'hips', armR: 'holdHi' });
      const pour = f >= at(18, 0.45) && f < at(18, 0.75);
      if (f < at(18, 0.75)) add({ p: 'juice', on: 'trina', part: 'hand', side: 1, off: [0, 0.02, 0.04], rx: pour ? 2.4 : 0, follow: true });
      if (pour) { Tr.armR = 'offer'; Tr.ex = 'grin'; }
      if (f >= at(18, 0.75)) Tr.armR = 'relax';
      const J = stand('jessa', SC, dJ, face(dJ, dT), { seed: 3, ex: 'shock', armL: 'hold', armR: 'relax' });
      add({ p: 'book', on: 'jessa', part: 'hand', side: -1, off: [0, 0, 0.05], rx: 1.4, follow: true });
      const F1 = stand('s1', SC, dF1, face(dF1, dN), { seed: 21, ex: 'grin', armL: 'cross', armR: 'cross' }), F2 = stand('s3', SC, dF2, face(dF2, dN), { seed: 23, ex: 'grin', armL: 'hold', armR: 'relax' });
      stand('s0', SC, [-1.6, 0, -4.4], 30, { seed: 24, ex: 'shock' }); stand('s2', SC, [1.5, 0, -4.8], -20, { seed: 25, ex: 'shock' });
      N.head = headTo(sp(dN), N.ry, sp(dT), f, 2); J.head = headTo(sp(dJ), J.ry, sp(dN), f, 3);
      if (IN(f, 19)) { Tr.armR = 'point'; Tr.ex = 'stern'; F1.ex = 'laugh'; }
      if (f >= A(20) - 4) { N.ex = 'neutral'; N.bow = 0.25; N.head = [0, -16, 0]; }
      if (f >= A(21) - 4) { Tr.ex = 'laugh'; Tr.ry = face(dT, dJ); Tr.armR = IN(f, 21) && f > at(21, 0.4) ? 'point' : 'hips'; Tr.head = headTo(sp(dT), Tr.ry, f < at(21, 0.5) ? sp(dJ) : sp(dN), f, 5); F1.ex = F2.ex = 'laugh'; F1.armR = 'mouth'; }
      if (f >= A(22) - 4) { N.ry = face(dN, dJ); N.bow = 0.05; N.head = headTo(sp(dN), N.ry, sp(dJ), f, 2); N.ex = 'sad'; N.armL = 'relax'; J.head = headTo(sp(dJ), J.ry, sp(dN), f, 3); J.ex = 'shock'; F1.head = headTo(sp(dF1), F1.ry, sp(dJ), f, 21); F2.head = headTo(sp(dF2), F2.ry, sp(dJ), f, 23); }
      if (f >= A(23) - 6) { J.ex = 'stern'; J.ry = face(dJ, dT); J.head = headTo(sp(dJ), J.ry, sp(dT), f, 3); J.armL = 'cross'; J.armR = 'cross'; }
      if (f >= A(24) - 4) { N.ex = f < at(24, 0.45) ? 'shock' : 'warm'; if (f > at(24, 0.6)) { N.bow = 0.25; N.head = [0, -18, 0]; N.ry = face(dN, dT) + Math.sin(f * 0.11) * 14; N.armL = 'hold'; } Tr.ex = 'laugh'; F1.ex = F2.ex = 'laugh'; }
      if (f >= A(25) - 4) { N.ex = 'warm'; N.bow = 0.1; N.ry = face(dN, dT); N.head = headTo(sp(dN), N.ry, sp(dT), f, 2); }
      return L;
    }
    // sc 5: night corridor, Jessa walks alone
    const w = path(f, S5, K28 - 4, [[SC + 0.1, 0, 5.4], [SC + 0.1, 0, -4.5]], 1.0);
    add({ c: 'jessa', ...w, ry: w.moving ? w.ry : 180, seed: 3, ex: 'neutral', head: [0, 0, 0] });
    return L;
  }

  if (set === 'house') {
    const hp = (p) => [HS + p[0], 0, p[2]];
    if (sc === 2) {
      if (f < K7) {
        const N = mopper('lornaHome', HS, kN, -40, { seed: 2, ex: 'smile' }); mop('lornaHome');
        const K = stand('jessaKid', HS, kK, 30, { seed: 3, ex: 'grin', armL: 'relax', armR: 'relax' }); K.head = headTo(hp(kK), 30, hp(kN), f, 3);
        if (f >= A(4) - 4) { N.ry = -60; N.ex = IN(f, 4) ? 'laugh' : 'smile'; N.head = headTo(hp(kN), -60, hp(kK), f, 2); if (IN(f, 4) && f > at(4, 0.5)) N.armL = 'point'; }
        if (f >= A(5) - 4) { K.ex = 'laugh'; K.armR = IN(f, 5) ? 'wave' : 'relax'; K.armL = IN(f, 5) ? 'wave' : 'relax'; }
        if (f >= A(6) - 4) { N.ex = 'warm'; N.armR = 'reach'; N.armL = 'relax'; N.ry = -55; K.ex = 'smile'; }
        if (f < A(6) - 4) add({ p: 'bucket', at: [HS + 0.9, 0, 0.3], ry: 40 });
        return L;
      }
      const hug = f >= at(8, 0.6);
      const J = stand('jessa', HS, lJ, 35, { seed: 3, ex: f < at(7, 0.4) ? 'neutral' : 'grin', armL: 'hold', armR: 'hold' }); J.head = f < at(7, 0.5) ? [0, -14, 0] : headTo(hp(lJ), 35, hp(lN), f, 3);
      const N = stand('lornaHome', HS, lN, -45, { seed: 2, ex: 'proud', armL: 'relax', armR: 'chest' }); N.head = headTo(hp(lN), -45, hp(lJ), f, 2);
      if (!hug) add({ p: 'env', on: 'jessa', part: 'hand', side: 1, off: [-0.06, 0.02, 0.06], rx: -1.3, follow: true });
      if (f >= A(8) - 4) { N.ex = 'moved'; N.armR = IN(f, 8) ? 'open' : 'chest'; J.ex = 'laugh'; }
      if (hug) { Object.assign(J, { x: HS - 0.1, z: 0.6, ry: 80, armL: 'hug', armR: 'hug', ex: 'laugh', head: [0, 4, 6] }); Object.assign(N, { x: HS + 0.28, z: 0.6, ry: -100, armL: 'hug', armR: 'hug', ex: 'moved', head: [0, 4, -6] }); }
      return L;
    }
    if (sc === 3) {
      const N = add({ c: 'lorna', x: HS + pN[0], y: 0, z: pN[2], ry: 30, mode: 'sit', seatH: 0.44, seed: 2, talk: T('lorna'), ex: 'neutral', armL: 'counter', armR: 'counter', head: headTo(hp(pN), 30, hp(pJ), f, 2) });
      const J = stand('jessa', HS, pJ, -70, { seed: 3, ex: 'sad', armL: 'hold', armR: 'chest' }); J.head = headTo(hp(pJ), -70, hp(pN), f, 3);
      if (IN(f, 13)) { J.armR = f < at(13, 0.5) ? 'open' : 'chest'; J.ex = 'sad'; N.ex = 'shock'; }
      if (f >= A(14) - 4) { N.ex = f < at(14, 0.35) ? 'sad' : 'warm'; N.head[1] = f < at(14, 0.3) ? -14 : 0; if (IN(f, 14) && f > at(14, 0.5)) N.armR = 'offer'; J.ex = 'sad'; J.head[1] = -8; }
      return L;
    }
    if (sc === 4) {
      add({ c: 'lornaHome', x: HS - 1.0, y: 0, z: 0.1, ry: 15, mode: 'sit', seatH: 0.44, seed: 2, ex: 'cry', armL: 'face', armR: 'face', bow: 0.2, head: [0, -18 + 4 * Math.sin(f * 0.21), 2 * Math.sin(f * 0.33)] });
      add({ c: 'jessa', x: HS + 1.7, y: 0, z: 1.3, ry: -115, seed: 3, ex: 'cry', armL: 'chest', armR: 'face', head: [0, -6, 0] });
      return L;
    }
    // sc 5: flashback, Nanay writing the last note
    add({ c: 'lorna', x: HS - 1.0, y: 0, z: 0.1, ry: 10, mode: 'sit', seatH: 0.44, seed: 2, ex: 'warm', armL: 'hold', armR: 'count', bow: 0.15, head: [0, -20, 0] });
    add({ p: 'note', on: 'lorna', part: 'hand', side: -1, off: [0.03, 0.02, 0.05], rx: -1.0, follow: true });
    return L;
  }

  if (set === 'gate') {
    const gp = (p) => [GT + p[0], 0, p[2]];
    if (sc === 3 && f < S4) {
      // morning crowd going in
      if (f < K15) {
        ['s0', 's1', 's2', 's3', 's4', 's5'].forEach((c, i) => walker(c, GT, S3 + i * 14 - 20, S3 + 160 + i * 14, [[-2.4 + i * 0.9, 0, 6.5 + (i % 2) * 0.8], [-1.2 + i * 0.45, 0, -4.5]], { seed: 30 + i }));
        walker('jessa', GT, S3 + 40, A(10) - 12, [[-0.3, 0, 7.2], [0.1, 0, 2.0], [0.2, 0, -3.5]], { seed: 3, ex: 'sad', stride: 0.95 });
        stand('ben', GT, gB, -60, { seed: 6, ex: 'smile', armL: 'hips', armR: 'wave' });
        return L;
      }
      const B = stand('ben', GT, gB, -60, { seed: 6, ex: 'smile', armL: 'hips', armR: 'relax' });
      if (f < A(16) - 4) {
        const w = path(f, K15, at(15, 0.5), [[GT - 1.2, 0, 6.5], [GT + 2.3, 0, 2.1]], 0.95), back = f >= at(15, 0.7);
        const w2 = path(f, at(15, 0.72), at(15, 0.72) + 110, [[GT + 2.3, 0, 2.1], [GT + 0.6, 0, 0.5], [GT + 0.3, 0, -4.5]], 0.95);
        const N = add({ c: 'lorna', ...(back ? w2 : w), seed: 2, ex: 'warm', head: [0, 0, 0] });
        if (!N.moving) { N.ry = back ? N.ry : 60; N.armR = f < at(15, 0.55) ? 'offer' : 'relax'; N.armL = 'relax'; N.head = headTo([N.x, 0, N.z], N.ry, gp(gB), f, 2); }
        if (f < at(15, 0.55)) add({ p: 'baon', on: 'lorna', part: 'hand', side: N.moving ? -1 : 1, off: [0, -0.2, 0.03], follow: true });
        B.head = headTo(gp(gB), -60, [N.x, 0, N.z], f, 6); if (f > at(15, 0.5)) B.armR = 'wave';
        return L;
      }
      const w = path(f, A(16) - 4, at(16, 0.35), [[GT - 0.8, 0, 6.0], [GT + gJ[0], 0, gJ[2]]], 1.0);
      const J = add({ c: 'jessa', ...w, ry: w.moving ? w.ry : 70, seed: 3, ex: 'neutral', head: w.moving ? [0, 0, 0] : headTo(gp(gJ), 70, gp(gB), f, 3) });
      B.ry = -75; B.head = headTo(gp(gB), -75, gp(gJ), f, 6); B.ex = IN(f, 16) ? 'grin' : 'smile';
      const handed = f >= at(16, 0.45);
      if (!handed) { B.armR = IN(f, 16) ? 'offer' : 'relax'; add({ p: 'baon', on: 'ben', part: 'hand', side: 1, off: [0, -0.2, 0.03], follow: true }); }
      else { if (!J.moving) { J.armL = 'hold'; J.armR = 'hold'; } add({ p: 'baon', on: 'jessa', part: 'hand', side: -1, off: [0, -0.2, 0.03], follow: true }); }
      if (f >= A(17) - 4) { J.ex = 'stern'; J.head = [0, -16, 0]; const toss = f >= at(17, 0.55);
        if (!toss) { J.armR = 'hold'; add({ p: 'note', on: 'jessa', part: 'hand', side: 1, off: [0, 0.02, 0.05], rx: -0.8, s: lerp(1, 0.45, win(f, at(17, 0.25), at(17, 0.5))), follow: true }); }
        else { J.armR = f < at(17, 0.75) ? 'reach' : 'relax'; J.ry = lerp(70, 40, ss(win(f, at(17, 0.5), at(17, 0.6)))); J.head = [0, -10, 0]; }
        B.ex = 'sad'; B.armR = 'relax'; }
      return L;
    }
    // night: Ben gives the box, Jessa reads on the bench
    const B = stand('ben', GT, bB, -70, { seed: 6, ex: 'sad', armL: 'hold', armR: 'hold' });
    if (id !== 't_box' && id !== 't_jessa35') {
      const w = path(f, K34, A(34) - 6, [[GT + 0.3, 0, -3.5], [GT + 0.8, 0, 0.6], [GT + bJ[0], 0, bJ[2]]], 1.0);
      const J = add({ c: 'jessa', ...w, ry: w.moving ? w.ry : 75, seed: 3, ex: 'cry', head: w.moving ? [0, -12, 0] : headTo(gp(bJ), 75, gp(bB), f, 3) });
      B.head = headTo(gp(bB), -70, gp(bJ), f, 6); B.ex = 'warm';
      const give = f >= at(34, 0.7);
      if (IN(f, 34)) B.armR = B.armL = 'offer';
      add({ p: 'box', on: give ? 'jessa' : 'ben', part: 'hand', side: 1, off: give ? [-0.1, -0.12, 0.12] : [-0.1, -0.12, 0.12], follow: true });
      if (give) { J.armL = J.armR = 'hold'; B.armL = B.armR = 'relax'; J.ex = 'cry'; }
      return L;
    }
    B.armL = B.armR = 'relax'; B.ry = -110; B.head = headTo(gp(bB), -110, gp(bBench), f, 6);
    const J = add({ c: 'jessa', x: GT + bBench[0], y: 0, z: bBench[2], ry: 0, mode: 'sit', seatH: 0.44, seed: 3, ex: 'cry', armL: 'hold', armR: 'hold', bow: 0.1, head: [0, -24, 0] });
    add({ p: 'box', at: [GT + bBench[0] + 0.45, 0.47, bBench[2]], ry: 20 });
    add({ p: 'note', on: 'jessa', part: 'hand', side: 1, off: [-0.04, 0.03, 0.05], rx: -0.9, follow: true });
    if (f > at(35, 0.6)) { J.armL = 'chest'; J.ex = 'cry'; J.head = [0, -12 + 3 * Math.sin(f * 0.2), 0]; }
    return L;
  }

  if (set === 'prin') {
    const pp = (p) => [PN + p[0], 0, p[2]];
    const R = stand('ramos', PN, nR, face(nR, nN), { seed: 6, ex: 'sad', armL: 'relax', armR: 'relax' }); R.head = headTo(pp(nR), R.ry, pp(nN), f, 6);
    const N = mopper('lorna', PN, nN, face(nN, nR), { seed: 2, ex: 'neutral', k: f < A(30) - 4 ? 1 : 0.3 }); mop('lorna', f < A(30) - 4 ? 1 : 0.3); N.head = headTo(pp(nN), N.ry, pp(nR), f, 2);
    add({ p: 'bucket', at: [PN + 1.15, 0, 0.1], ry: -30 });
    const J = stand('jessa', PN, nJ, face(nJ, nN), { seed: 3, ex: 'shock', armL: 'chest', armR: 'relax' }); J.head = headTo(pp(nJ), J.ry, pp(nN), f, 3);
    if (IN(f, 29)) { R.armR = 'open'; R.ex = 'sad'; }
    if (f >= A(30) - 4) { N.ex = 'warm'; N.bow = 0.05; if (IN(f, 30)) N.armL = 'chest'; }
    if (IN(f, 31)) { R.armR = 'offer'; R.armL = 'relax'; R.ex = 'neutral'; }
    if (f >= A(32) - 4) { N.ex = f < at(32, 0.6) ? 'sad' : 'moved'; N.armL = IN(f, 32) ? 'chest' : 'hold'; J.ex = 'cry'; J.armR = 'face'; }
    if (f >= A(33) - 4) { J.ex = 'cry'; J.armR = 'mouth'; J.armL = 'chest'; J.head[1] = -6; }
    return L;
  }

  if (set === 'hall') {
    const hp = (p) => [HL + p[0], 0, p[2]];
    const up = f >= A(44) - 4, nanayAt = [HL + CUR[0], 0, CUR[2]];
    // graduates and families
    GRADS.forEach((g, i) => { const pos = [HL + g[0], 0, g[1]], ry = up ? 0 : 180;
      add({ c: 'g' + i, x: pos[0], y: 0, z: g[1], ry, mode: up ? 'stand' : 'sit', seatH: 0.46, seed: 40 + i, ex: up ? (i % 3 ? 'moved' : 'smile') : 'smile', armL: up ? 'clap' : 'counter', armR: up ? 'clap' : 'counter', head: up ? headTo(pos, ry, f < A(46) ? nanayAt : hp(MEET_N), f, 40 + i) : breath(f, 40 + i) }); });
    PARENTS.forEach((g, i) => { const pos = [HL + g[0], 0, g[1]], ry = up ? 0 : 180;
      add({ c: 'x' + i, x: pos[0], y: 0, z: g[1], ry, mode: up ? 'stand' : 'sit', seatH: 0.46, seed: 60 + i, ex: up ? (i % 2 ? 'moved' : 'shock') : 'smile', armL: up ? 'clap' : 'counter', armR: up ? 'clap' : 'counter', head: up ? headTo(pos, ry, f < A(46) ? nanayAt : hp(MEET_N), f, 60 + i) : breath(f, 60 + i) }); });
    // Trina
    const tpos = hp([TSEAT[0], 0, TSEAT[1]]);
    const Tr = add({ c: 'trinaGrad', x: tpos[0], y: 0, z: TSEAT[1], ry: up ? 0 : 180, mode: up ? 'stand' : 'sit', seatH: 0.46, seed: 5, talk: T('trinaGrad'), ex: f < A(41) ? 'smile' : 'shock', armL: up ? 'chest' : 'counter', armR: up ? 'mouth' : 'counter', head: breath(f, 5) });
    if (IN(f, 42)) { Tr.head = [-30, 0, 0]; Tr.armR = 'mouth'; }
    if (f >= A(49) - 70) { const w = path(f, A(49) - 70, A(49) - 8, [tpos, [HL + 0.6, 0, -1.6], [HL + 0.75, 0, -0.75]], 0.95); Object.assign(Tr, w, { ry: w.moving ? w.ry : -40, mode: w.mode, ex: 'sad', armL: w.moving ? undefined : 'relax', armR: w.moving ? undefined : (IN(f, 49) ? 'chest' : 'relax'), head: w.moving ? [0, -10, 0] : headTo([HL + 0.75, 0, -0.75], -40, hp(MEET_N), f, 5) }); }
    // Ramos at the podium, then aside
    const ramAt = f < A(40) - 4 ? POD : RSIDE;
    const R = add({ c: 'ramos', x: HL + ramAt[0], y: ramAt[1], z: ramAt[2], ry: f < A(40) - 4 ? 0 : -20, seed: 6, talk: T('ramos'), ex: 'proud', armL: 'relax', armR: IN(f, 39) ? 'open' : 'relax', head: breath(f, 6) });
    if (f >= A(40) - 4 && f < A(43)) R.head = headTo([HL + RSIDE[0], 0, RSIDE[2]], -20, hp(POD), f, 6);
    if (up) { R.armL = R.armR = 'clap'; R.ex = 'moved'; R.ry = 0; }
    if (f < A(40) - 4) add({ p: 'mic', at: [HL + 0.0, 2.32, -5.45], rx: 0.4 });
    // Jessa: in her seat, at the podium from 40, then down the aisle to her mother
    let J;
    if (f < A(40) - 4) {
      const pos = hp(JSEAT);
      J = add({ c: 'jessaGrad', x: pos[0], y: 0, z: JSEAT[1], ry: 180, mode: f < A(39) ? 'sit' : 'stand', seatH: 0.46, seed: 3, ex: f < A(39) ? 'sad' : 'shock', armL: 'counter', armR: 'counter', head: breath(f, 3) });
      if (id === 'g_look' || id === 'g_far') { J.ry = 95; J.head = headTo(pos, 95, nanayAt, f, 3, 45); J.ex = 'sad'; }
      if (f >= A(39)) { J.armL = J.armR = 'relax'; }
    } else {
      J = add({ c: 'jessaGrad', x: HL + POD[0], y: POD[1], z: POD[2] + 0.05, ry: 0, seed: 3, talk: T('jessaGrad'), ex: 'sad', armL: 'counter', armR: 'counter', head: breath(f, 3) });
      if (IN(f, 41)) { J.ex = 'cry'; J.head = [0, -10, 0]; }
      if (f >= A(43) - 4) { J.ex = 'cry'; J.armR = f < A(44) ? 'point' : 'counter'; J.head = headTo(hp(POD), 0, nanayAt, f, 3, 18); }
      if (f >= A(45) - 4) { J.ex = 'moved'; J.armR = 'reach'; J.armL = 'relax'; }
      const jw = path(f, at(45, 0.55), A(47) - 8, [[HL + POD[0], POD[1], POD[2] + 0.05], [HL + 2.6, POD[1], -5.4], [HL + 4.0, POD[1], -5.05], [HL + 4.0, 0, -3.75], [HL + 0.4, 0, -3.2], [HL + MEET_J[0], 0, MEET_J[2]]], 1.25);
      if (f >= at(45, 0.55)) Object.assign(J, jw, { ry: jw.moving ? jw.ry : 0, ex: 'cry', armL: jw.moving ? undefined : 'relax', armR: jw.moving ? undefined : 'relax', head: jw.moving ? [0, 0, 0] : headTo(hp(MEET_J), 0, hp(MEET_N), f, 3) });
    }
    if (f < A(40) - 4 && f >= A(39) && id !== 'g_ramos39') J.ex = 'shock';
    // Nanay: by the curtain, then walks down the aisle
    let N = add({ c: 'lorna', x: nanayAt[0], y: 0, z: nanayAt[2], ry: 200, seed: 2, talk: T('lorna'), ex: 'warm', armL: 'relax', armR: 'hold', head: breath(f, 2), bow: 0.05 });
    if (f < A(45)) add({ p: 'mop', on: 'lorna', part: 'hand', side: 1, off: [0.02, -0.02, 0.06], rx: 0.15, follow: true });
    if (f >= A(43)) { N.ex = 'shock'; N.armR = 'relax'; N.armL = 'chest'; }
    if (f >= A(44) - 4) N.ex = 'cry';
    const nw = path(f, A(45) + 6, A(47) - 8, [[nanayAt[0], 0, nanayAt[2]], [HL + 0.0, 0, 7.6], [HL + MEET_N[0], 0, MEET_N[2]]], 1.15);
    if (f >= A(45) + 6) Object.assign(N, nw, { ry: nw.moving ? nw.ry : 180, ex: 'cry', armL: nw.moving ? undefined : 'chest', armR: nw.moving ? undefined : (IN(f, 46) ? 'open' : 'relax'), head: nw.moving ? [0, -6, 0] : headTo(hp(MEET_N), 180, hp(MEET_J), f, 2) });
    if (f >= A(47) - 8) { N.ex = 'moved'; J.ex = 'moved'; if (IN(f, 47)) J.armR = 'chest'; }
    const medal = f >= A(48) - 4;
    if (medal) { const hung = f >= at(48, 0.45);
      if (!hung) { J.armR = 'offer'; J.armL = 'offer'; add({ p: 'medal', on: 'jessaGrad', part: 'hand', side: 1, off: [-0.08, 0.1, 0.06], follow: true }); }
      else add({ p: 'medal', on: 'lorna', part: 'neck', off: [0, -0.24, 0.15], follow: true });
      if (hung && f < A(49) - 70) { J.armL = 'relax'; J.armR = 'chest'; N.armL = 'chest'; N.armR = 'relax'; J.ex = N.ex = 'moved'; N.head = headTo(hp(MEET_N), 180, hp(MEET_J), f, 2); N.head[1] = -10; }
      N.ex = hung ? 'moved' : 'shock'; }
    if (f >= A(49) - 8) { Object.assign(J, { x: HL + 0.35, z: -0.2, ry: 200, head: headTo([HL + 0.35, 0, -0.2], 200, [HL + 0.75, 0, -0.75], f, 3) }); N.ry = 180 + 25; N.head = headTo(hp(MEET_N), N.ry, [HL + 0.75, 0, -0.75], f, 2); N.ex = 'warm'; J.ex = 'warm'; }
    if (IN(f, 50)) { N.armR = 'reach'; N.ex = 'smile'; }
    if (f < A(48) - 4 && f >= A(47) - 8) J.head = headTo(hp(MEET_J), 0, hp(MEET_N), f, 3);
    return L;
  }

  if (set === 'office') {
    const op = (p) => [OF + p[0], 0, p[2]];
    const hug = f >= A(54) - 4;
    const J = add({ c: 'jessaEng', x: OF + oJ[0], y: 0, z: oJ[2], ry: 0, mode: 'sit', seatH: 0.46, seed: 3, ex: 'neutral', armL: 'counter', armR: 'count', head: [6 * Math.sin(f * 0.05), -10, 0] });
    if (f >= A(52) - 6) { J.armR = 'hold'; J.armL = 'counter'; J.ex = 'warm'; J.head = [0, -6, 0]; if (f < A(53) - 4) add({ p: 'note', on: 'jessaEng', part: 'hand', side: 1, off: [-0.03, 0.02, 0.06], rx: -1.0, follow: true }); }
    add({ p: 'baon', at: [OF - 0.35, 0.76, 0.05], ry: 20 });
    for (let i = 0; i < 2; i++) add({ c: 'x' + i, x: OF + [-1.8, 1.8][i], y: 0, z: [-1.45, -1.45][i], ry: 0, mode: 'sit', seatH: 0.46, seed: 20 + i, ex: 'neutral', armL: 'counter', armR: 'count', head: breath(f, i) });
    if (f >= A(53) - 40) {
      const w = path(f, A(53) - 40, A(53) + 6, [[OF + 2.6, 0, 2.6], op(oN)], 0.95);
      const N = add({ c: 'lornaOld', ...w, ry: w.moving ? w.ry : -120, seed: 2, talk: T('lornaOld'), ex: 'laugh', armL: w.moving ? undefined : 'hips', armR: w.moving ? undefined : 'offer', head: w.moving ? [0, 0, 0] : headTo(op(oN), -120, op(oJ), f, 2) });
      if (!hug) add({ p: 'baon2', on: 'lornaOld', part: 'hand', side: 1, off: [0, -0.2, 0.03], follow: true });
      if (f >= A(53) - 4) { J.ex = 'laugh'; J.head = headTo(op(oJ), 0, op(oN), f, 3); J.armR = 'relax'; }
      if (hug) { Object.assign(J, { mode: 'stand', x: OF + 0.25, z: 0.62, ry: 80, armL: 'hug', armR: 'hug', ex: 'moved', head: [0, 4, 6] }); Object.assign(N, { x: OF + 0.65, z: 0.62, ry: -100, armL: 'hug', armR: 'hug', ex: 'moved', head: [0, 4, -6] }); }
    }
    return L;
  }
  return L;
};
