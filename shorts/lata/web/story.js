// "Ang Lata ni Tatay": shots, cameras, 3D actors, props. Line frames come from timing.js (assemble.py), 30 fps.
// Structure (like Rina's story): the exciting night first (hook), flashback, back to that night in the middle, twist, epilogue.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const IN = (f, id) => f >= A(id) && f <= Bn(id);
// on-screen talkers (Lia's narration is a voice-over: nobody lip-flaps to it)
const SPK = {};
[1, 3, 8, 18, 27, 30, 32, 33, 35, 41].forEach((i) => (SPK[i] = 'L'));
[2, 10, 12, 19, 22, 26, 28, 36, 40].forEach((i) => (SPK[i] = 'T'));
[7, 16].forEach((i) => (SPK[i] = 'B'));
[14, 38].forEach((i) => (SPK[i] = 'M'));
[31].forEach((i) => (SPK[i] = 'D'));
const GRP = { lia: 'L', liaKid: 'L', liaSch: 'L', liaGrad: 'L', liaNurse: 'L', berto: 'T', bertoH: 'T', beaKid: 'B', beaSch: 'B', maestra: 'M', doc: 'D' };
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
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = yaw / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, moving: f > fa && f < fb };
};
const ST = X.street, HX = X.house, CL = X.cls, HO = X.hosp, HL = X.hall;
const P = (p) => [ST + p[0], p[1], p[2]];   // street-local -> world
const Q = (p) => [HX + p[0], p[1], p[2]];   // house-local -> world

// ===== story phases (frames) =====
const F_CART = A(5) - 12, F_PHOTO = A(6) - 8, F_BEA = A(7) - 8, F_NOCHE = A(9) - 10, F_WALK = A(13) - 10, F_CLASS = A(14) - 8, F_COINS = at(17, 0.45),
  F_NIGHT = A(21) - 12, F_HOSP = A(31) - 8, F_TRIKE = A(32) - 8, F_HUG = A(33) - 8, F_GRAD = A(37) - 12, F_END = A(39) - 12;
const K1 = 52, K4 = at(4, 0.5), K7 = at(7, 0.35), K7b = at(7, 0.62), K11 = A(11) - 6, K15 = at(15, 0.45), K23 = A(23) - 6, K24 = at(24, 0.55), K29 = at(29, 0.5), K37 = at(37, 0.5), K38 = at(38, 0.55), K42 = A(42) - 10;

// ----- house-local positions -----
const STOOL_L = [-0.1, 0, -0.3], STOOL_T = [1.3, 0, -0.3];
const L_DOOR = [1.35, 0, 0.55], T_STAND = [0.45, 0, 0.35], L_TABLE = [1.0, 0, 0.38], SHELF = [-1.72, 0, 0.05], T_TABLE = [0.45, 0, 0.3];
const fxFB = { sat: 0.5, warm: 0.45, vig: 0.55 };   // flashback look (faded, warm)

// ===== 1 — HOOK: the night she leaves (Christmas, sopas) =====
SH('h_wide', 0, 'house', 'home', [C(0, [HX + 0.9, 1.6, 3.9], [HX + 0.9, 1.0, 0.2], 46), C(K1, [HX + 0.9, 1.5, 3.4], [HX + 0.9, 1.05, 0.3], 44)], { fx: { warm: 0.25 } });
TKS('h_lia1', K1, 'house', 'home', 'lia', -70, 1.15, 0.95, { dy: -0.05, fx: { warm: 0.2, vig: 0.4 }, kicks: [[at(1, 0.1), 0.01]] });
TKS('h_tatay2', A(2) - 4, 'house', 'home', 'bertoH', 55, 1.1, 0.95, { dy: -0.05, fx: { warm: 0.2, vig: 0.4 } });
SH('h_door3', A(3) - 4, 'house', 'home', [C(A(3) - 4, [HX - 0.3, 1.5, 2.3], [HX + 1.3, 1.0, 0.3], 42), C(A(4) - 6, [HX - 0.1, 1.45, 2.0], [HX + 1.5, 1.05, 0.5], 40)], { fx: { warm: 0.2 } });
TKS('h_lia4', A(4) - 6, 'house', 'home', 'lia', -55, 1.05, 0.85, { dy: -0.05, fx: { warm: 0.2, vig: 0.5 } });
SH('h_tin4', K4, 'house', 'home', [C(K4, [HX - 1.1, 1.4, 0.9], [HX - 2.0, 1.18, 0.05], 30), C(F_CART - 1, [HX - 1.55, 1.27, 0.45], [HX - 2.0, 1.2, 0.05], 22)], { fx: { warm: 0.35, vig: 0.6 } });
// ===== 2 — flashback: the Christmases without gifts =====
TKS('f_cart5', F_CART, 'street', 'dawn', 'berto', 25, 1.75, 1.6, { dy: -0.4, up: -0.15, fov: 40, fx: { warm: 0.3 } });
SH('f_photo6', F_PHOTO, 'house', 'lab', [C(F_PHOTO, [HX + 0.95, 1.72, -1.0], [HX + 1.0, 1.74, -1.62], 34), C(at(6, 0.4), [HX - 0.6, 1.4, 2.2], [HX - 1.0, 0.9, 0.1], 40), C(F_BEA - 1, [HX - 0.9, 1.25, 1.75], [HX - 1.0, 0.85, 0.1], 38)], { fx: { warm: 0.3 }, houseDay: 1 });
TKS('f_bea7', F_BEA, 'street', 'lab', 'beaKid', 15, 1.05, 0.95, { dy: -0.03, fx: { warm: 0.2 } });
SH('f_shoes7', K7, 'street', 'lab', [C(K7, [ST - 4.0, 0.45, -1.45], [ST - 4.35, 0.2, -2.3], 32), C(K7b, [ST - 4.1, 0.38, -1.6], [ST - 4.35, 0.18, -2.3], 28)], { fx: { warm: 0.2 } });
TKS('f_bea7b', K7b, 'street', 'lab', 'beaKid', 25, 1.0, 0.95, { dy: -0.03, fx: { warm: 0.2 } });
TKS('f_lia8', A(8) - 4, 'street', 'lab', 'liaKid', -95, 1.0, 0.9, { dy: -0.03, fx: { warm: 0.2 } });
SH('f_noche9', F_NOCHE, 'house', 'home', [C(F_NOCHE, [HX + 0.6, 1.75, 3.5], [HX + 0.6, 0.85, -0.3], 46), C(A(10) - 6, [HX + 0.6, 1.6, 3.0], [HX + 0.6, 0.85, -0.3], 44)], { fx: { warm: 0.3 } });
TKS('f_tatay10', A(10) - 4, 'house', 'home', 'bertoH', -55, 1.1, 0.95, { dy: -0.05, fx: { warm: 0.3 } });
SH('f_hair11', K11, 'house', 'home', [C(K11, [HX - 0.3, 1.3, 1.7], [HX + 0.15, 0.9, -0.15], 40), C(A(12) - 6, [HX - 0.3, 1.2, 1.25], [HX + 0.1, 0.85, -0.2], 36)], { fx: { warm: 0.3 } });
TKS('f_tatay12', A(12) - 4, 'house', 'home', 'bertoH', -30, 1.1, 0.95, { dy: -0.05, fx: { warm: 0.3 } });
// ===== 3 — growing up, the tampo =====
SH('g_walk13', F_WALK, 'street', 'lab', [C(F_WALK, [ST + 0.6, 1.15, 0.4], [ST + 2.4, 0.85, -2.0], 38), C(F_CLASS - 1, [ST - 1.4, 1.1, 0.2], [ST - 0.6, 0.85, -2.0], 38)], { fx: { warm: 0.15 } });
SH('g_class14', F_CLASS, 'cls', 'lab', [C(F_CLASS, [CL + 0.6, 2.0, -2.1], [CL - 0.3, 0.75, 1.3], 50), C(at(14, 0.5), [CL + 0.5, 1.8, -1.6], [CL - 0.3, 0.75, 1.3], 46)], { fx: { warm: 0.15 } });
TKS('g_maestra14', at(14, 0.5), 'cls', 'lab', 'maestra', 25, 1.1, 1.0, { dy: -0.04, fx: { warm: 0.15 } });
TKS('g_lia15', A(15) - 4, 'cls', 'lab', 'liaSch', 165, 1.05, 0.95, { dy: -0.04, fx: { warm: 0.15 } });
SH('g_gift15', K15, 'cls', 'lab', [C(K15, [CL - 0.6, 1.1, 0.35], [CL - 0.62, 0.6, 0.88], 32), C(A(16) - 6, [CL - 0.6, 1.0, 0.45], [CL - 0.62, 0.6, 0.88], 28)], { fx: { warm: 0.15 } });
TKS('g_bea16', A(16) - 4, 'cls', 'lab', 'beaSch', -140, 1.15, 1.0, { dy: -0.04, fx: { warm: 0.15 } });
SH('g_laugh17', A(17) - 4, 'cls', 'lab', [C(A(17) - 4, [CL - 0.3, 1.75, -1.7], [CL - 0.5, 0.7, 1.3], 46), C(F_COINS - 1, [CL - 0.4, 1.5, -1.1], [CL - 0.6, 0.7, 1.2], 40)], { fx: { warm: 0.15 } });
SH('g_coins17', F_COINS, 'house', 'home', [C(F_COINS, [HX + 0.1, 1.35, 1.5], [HX + 1.3, 0.85, -0.2], 40), C(A(18) - 6, [HX + 0.2, 1.3, 1.6], [HX + 1.1, 0.9, 0.1], 42)], { fx: { warm: 0.25 } });
TKS('g_lia18', A(18) - 4, 'house', 'home', 'liaSch', -160, 1.2, 1.1, { dy: -0.04, fx: { warm: 0.25 }, kicks: [[A(18) + 3, 0.008]] });
TKS('g_tatay19', A(19) - 4, 'house', 'home', 'bertoH', 10, 1.1, 0.95, { dy: -0.05, fx: { warm: 0.25 } });
SH('g_win20', A(20) - 4, 'house', 'home', [C(A(20) - 4, [HX - 0.2, 1.5, 2.4], [HX - 0.9, 1.15, -1.0], 40), C(F_NIGHT - 1, [HX - 0.6, 1.45, 1.4], [HX - 1.0, 1.4, -1.4], 36)], { fx: { warm: 0.25, vig: 0.45 } });
// ===== 4 — back to that night =====
SH('n_door21', F_NIGHT, 'house', 'home', [C(F_NIGHT, [HX - 0.6, 1.55, 3.1], [HX + 1.3, 1.2, 0.5], 44), C(A(22) - 6, [HX - 0.4, 1.5, 2.8], [HX + 1.4, 1.2, 0.5], 42)], { fx: { warm: 0.25 } });
TKS('n_tatay22', A(22) - 4, 'house', 'home', 'bertoH', 50, 1.1, 0.9, { dy: -0.05, fx: { warm: 0.25, vig: 0.45 } });
SH('n_tin23', K23, 'house', 'home', [C(K23, [HX + 0.2, 1.55, 2.9], [HX + 0.1, 1.15, 0.2], 44), C(at(23, 0.42), [HX - 0.8, 1.55, 2.6], [HX - 1.55, 1.15, 0.0], 44), C(at(23, 0.95), [HX + 0.1, 1.5, 2.6], [HX + 0.4, 1.0, 0.0], 44)], { fx: { warm: 0.25 } });
SH('n_open24', A(24) - 6, 'house', 'home', [C(A(24) - 6, [HX + 0.62, 2.05, 0.12], [HX + 0.62, 0.75, -0.3], 40), C(K24, [HX + 0.62, 1.95, 0.05], [HX + 0.62, 0.75, -0.3], 34)], { fx: { warm: 0.3 } });
TKS('n_lia24', K24, 'house', 'home', 'lia', 160, 1.1, 0.95, { dy: -0.06, fx: { warm: 0.3 } });
SH('n_money25', A(25) - 4, 'house', 'home', [C(A(25) - 4, [HX + 0.65, 1.95, 0.1], [HX + 0.65, 0.75, -0.15], 36), C(A(26) - 6, [HX + 0.65, 1.85, 0.05], [HX + 0.65, 0.75, -0.12], 30)], { fx: { warm: 0.35 } });
TKS('n_tatay26', A(26) - 4, 'house', 'home', 'bertoH', 25, 1.1, 0.95, { dy: -0.05, fx: { warm: 0.3 } });
TKS('n_lia27', A(27) - 4, 'house', 'home', 'lia', -55, 1.0, 0.9, { dy: -0.05, fx: { warm: 0.3, vig: 0.45 } });
TKS('n_tatay28', A(28) - 4, 'house', 'home', 'bertoH', 25, 1.05, 0.95, { dy: -0.05, fx: { warm: 0.3 } });
// ===== 5 — the last envelope =====
SH('t_items29', A(29) - 8, 'house', 'home', [C(A(29) - 8, [HX + 0.85, 1.95, 0.12], [HX + 0.85, 0.75, -0.08], 32), C(K29, [HX + 0.85, 1.85, 0.08], [HX + 0.85, 0.75, -0.06], 26)], { fx: { warm: 0.35, vig: 0.5 } });
TKS('t_lia29', K29, 'house', 'home', 'lia', 160, 1.0, 0.9, { dy: -0.1, fx: { warm: 0.3, vig: 0.5 } });
TKS('t_read30', A(30) - 4, 'house', 'home', 'lia', -165, 1.0, 0.88, { dy: -0.1, fx: { warm: 0.3, vig: 0.5 } });
SH('t_hosp31', F_HOSP, 'hosp', 'hosp', [C(F_HOSP, [HO + 1.3, 1.55, 2.7], [HO + 0.3, 1.1, 0.5], 42), C(F_TRIKE - 1, [HO + 1.1, 1.45, 2.2], [HO + 0.3, 1.15, 0.55], 38)], { fx: fxFB });
SH('t_trike32', F_TRIKE, 'street', 'dawn', [C(F_TRIKE, [ST - 0.15, 1.5, 5.2], [ST - 0.1, 1.05, 2.1], 46), C(at(32, 0.6), [ST - 0.05, 1.5, 5.1], [ST + 0.05, 1.05, 2.1], 46), C(F_HUG - 1, [ST + 1.3, 1.45, 5.0], [ST + 1.9, 1.0, 2.5], 44)], { fx: fxFB });
TKS('t_read33', F_HUG, 'house', 'home', 'lia', 165, 1.0, 0.85, { dy: -0.1, fx: { warm: 0.35, vig: 0.55 } });
SH('t_hug34', A(34) - 6, 'house', 'home', [C(A(34) - 6, [HX + 0.1, 1.5, 2.1], [HX + 0.75, 1.2, 0.33], 36), C(A(35) - 6, [HX + 0.15, 1.45, 1.75], [HX + 0.78, 1.25, 0.33], 30)], { fx: { warm: 0.4 } });
TKS('t_lia35', A(35) - 4, 'house', 'home', 'lia', -40, 1.0, 0.9, { dy: -0.04, fx: { warm: 0.4 } });
TKS('t_tatay36', A(36) - 4, 'house', 'home', 'bertoH', 45, 1.05, 0.95, { dy: -0.05, fx: { warm: 0.4 } });
// ===== 6 — four years later: the sukli =====
SH('e_grad37', F_GRAD, 'hall', 'hall', [C(F_GRAD, [HL + 0.0, 3.2, 4.2], [HL + 0.0, 1.2, -6.0], 44), C(K37, [HL + 0.4, 2.4, 0.2], [HL + 0.6, 1.5, -6.0], 40)], { fx: { warm: 0.2 } });
TKS('e_lia37', K37, 'hall', 'hall', 'liaGrad', 10, 1.2, 1.05, { dy: -0.04, fx: { warm: 0.2 } });
TKS('e_maestra38', A(38) - 4, 'hall', 'hall', 'maestra', 15, 1.2, 1.1, { dy: -0.04, fx: { warm: 0.2 } });
TKS('e_tatay38', K38, 'hall', 'hall', 'berto', 165, 1.2, 1.05, { dy: -0.04, fx: { warm: 0.25 } });
SH('e_cart39', F_END, 'street', 'lab', [C(F_END, [ST + 0.4, 1.5, 4.2], [ST + 1.2, 0.9, -0.8], 42), C(A(40) - 6, [ST + 0.9, 1.35, 2.6], [ST + 1.4, 0.95, -0.7], 40)], { fx: { warm: 0.25 } });
TKS('e_tatay40', A(40) - 4, 'street', 'lab', 'berto', 0, 1.1, 0.95, { dy: -0.04, fx: { warm: 0.25 } });
TKS('e_lia41', A(41) - 4, 'street', 'lab', 'liaNurse', -80, 1.05, 0.95, { dy: -0.04, fx: { warm: 0.25 } });
SH('e_end', K42, 'street', 'lab', [C(K42, [ST + 1.3, 1.35, 2.1], [ST + 1.5, 1.0, -0.8], 40), C(at(42, 0.5), [ST + 1.3, 2.0, 3.8], [ST + 1.5, 1.0, -0.8], 42), C(TT - 1, [ST + 0.8, 5.2, 9.0], [ST + 1.4, 1.5, -1.0], 48)], { fx: { warm: 0.35 } });

const LSPAN = { street: [[ST, 0, 0], 14], house: [[HX, 0, 0], 6], cls: [[CL, 0, 0], 7], hosp: [[HO, 0, 0], 6], hall: [[HL, 0, 0], 14] };
SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; const L = LSPAN[s.set]; s.at = L[0]; s.span = L[1]; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[F_CART, 'zoom'], [F_NOCHE, 'whip'], [F_WALK, 'zoom'], [F_CLASS, 'whip'], [F_COINS, 'whip'], [F_NIGHT, 'iris'], [F_HOSP, 'zoom'], [F_HUG, 'zoom'], [F_GRAD, 'iris'], [F_END, 'whip']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 50)) / 45) });

// ---------------- world state ----------------
const kidPhase = (f) => f >= F_CART && f < F_WALK;
const cartAt = (f) => {
  if (f >= F_CART && f < F_PHOTO) { const t = clamp((f - F_CART) / (F_PHOTO - F_CART)); return [lerp(-6.5, 0.6, t), 1.2, 0]; }
  if (f >= F_BEA && f < F_NOCHE) return [-7.2, -0.9, 0];
  if (f >= F_WALK && f < F_CLASS) return [-6.5, -0.9, 0];
  return null; };
export const worldAt = (f) => { const S = shotAt(f);
  const night = f < F_CART || (f >= F_NOCHE && f < F_WALK) || (f >= F_COINS && f < F_HOSP) || (f >= F_HUG && f < F_GRAD);
  const tinTaken = f >= at(23, 0.5) && f < F_GRAD;
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false,
    houseDay: S.set === 'house' && !night, motor: [-40, 0, 0, 0, 0, 0], trike: f >= F_TRIKE && f < F_HUG ? [-1.0, 1.0, 90, 0] : null, cat: null, kits: null, bench: 1,
    cart: cartAt(f), cart2: f >= F_END ? [2.0, -0.85, 0, 1] : null,
    sopas: (f < F_CART) || (f >= F_NOCHE && f < F_WALK) || (f >= F_NIGHT && f < F_GRAD), coinsH: f >= F_COINS && f < F_NIGHT,
    tinShelf: !tinTaken, tinTable: f >= at(23, 0.92) && f < F_GRAD, envs: f >= A(24) - 6 && f < F_GRAD, money: f >= A(25) - 6 && f < F_GRAD,
    lampK: S.lampK ?? (S.set === 'house' || S.set === 'street' ? (night ? 1.4 : 0.5) : 0.6) }; };

// ---------------- actors ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const T = (c) => talking(c, f);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, talk: T(c), ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, talk: T(c), ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, talk: T(c), ex: o.ex ?? 'neutral', armL: w.moving ? o.wArmL : (o.armL ?? 'relax'), armR: w.moving ? o.wArmR : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), lean: o.lean }); };
  const bag = (c) => add({ p: 'bag', on: c, part: 'spine', off: [0, 0.02, -0.17], follow: true });

  // ---------------- HOUSE ----------------
  if (set === 'house') {
    if (f < F_CART) {   // hook: Lia (18) at the door with her bag, Tatay pleading
      const Lp = f < A(3) ? L_DOOR : [1.75, 0, 0.62];
      const Li = stand('lia', Q(Lp), f < at(3, 0.2) ? face(L_DOOR, T_STAND) : 75, { seed: 3, ex: 'cry', armL: 'relax', armR: f < A(1) + 30 ? 'relax' : 'point', bow: -0.04 });
      if (f >= at(1, 0.55) && f < A(2)) { Li.armR = 'open'; Li.ex = 'cry'; }
      if (f >= A(2)) { Li.armR = 'relax'; Li.head = headTo(Q(Lp), Li.ry, Q(T_STAND), f, 3, 50); }
      if (f >= A(3)) { Li.ex = 'stern'; Li.armR = 'reach'; Li.head = [0, -2, 0]; }
      bag('lia');
      const Ta = stand('bertoH', Q(T_STAND), face(T_STAND, L_DOOR), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' }); Ta.head = headTo(Q(T_STAND), Ta.ry, Q(Lp), f, 2);
      if (f >= A(2) - 6) { Ta.armR = 'reach'; Ta.ex = 'cry'; }
      if (f >= A(4)) { Ta.ex = 'cry'; Ta.armR = 'chest'; Ta.bow = 0.15; }
      if (f >= A(4) - 6) { Li.ry = face(Lp, T_STAND) - 15; Li.ex = 'cry'; Li.armR = 'relax'; Li.head = [0, 8, 0]; }
      return L;
    }
    if (f >= F_PHOTO && f < F_BEA) {   // day: Tatay and little Lia on the bench under Nanay's photo
      const Ta = sit('bertoH', Q([-1.3, 0, 0.1]), 10, 0.44, { seed: 2, ex: 'warm', armL: 'counter', armR: 'reach' }); Ta.head = headTo(Q([-1.3, 0, 0.1]), 10, Q([-0.7, 0, 0.1]), f, 2, 45);
      const Li = sit('liaKid', Q([-0.75, 0, 0.12]), -10, 0.44, { seed: 3, ex: 'laugh', armL: 'counter', armR: 'counter' }); Li.head = headTo(Q([-0.75, 0, 0.1]), -10, Q([-1.3, 0, 0.1]), f, 3, 45);
      return L;
    }
    if (f >= F_NOCHE && f < F_WALK) {   // Noche Buena: sopas, little Lia, Tatay; then the hair stroke and the scar
      const Li = sit('liaKid', Q(STOOL_L), 90, 0.45, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' }); Li.head = headTo(Q(STOOL_L), 90, Q(STOOL_T), f, 3, 40);
      if (f < A(10)) Li.head[1] = 10;
      if (f >= K11) { Li.ex = 'shy'; Li.armL = f > at(11, 0.55) ? 'chest' : 'counter'; Li.head = headTo(Q(STOOL_L), 90, Q([0.45, 0, 0.08]), f, 3, 60); Li.head[1] = -8; }
      let Ta;
      if (f < K11) { Ta = sit('bertoH', Q(STOOL_T), -90, 0.45, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); Ta.head = headTo(Q(STOOL_T), -90, Q(STOOL_L), f, 2); if (IN(f, 10)) { Ta.ex = 'sad'; Ta.armR = 'open'; } }
      else { const w = path(f, K11, K11 + 40, [Q([1.3, 0, 0.15]), Q([0.45, 0, 0.08])], 0.9);
        Ta = add({ c: 'bertoH', ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : -120, seed: 2, talk: T('bertoH'), ex: 'warm', armL: w.moving ? undefined : 'relax', armR: w.moving ? undefined : (f < at(11, 0.55) ? 'reach' : 'relax'), head: w.moving ? [0, 0, 0] : [0, 18, 0], bow: w.moving ? 0 : 0.18 });
        if (f >= A(12) - 4) { Ta.ex = 'smile'; Ta.armR = 'open'; Ta.ry = -75; Ta.head = breath(f, 2); Ta.bow = 0.05; } }
      return L;
    }
    if (f >= F_COINS && f < F_NIGHT) {   // Tatay counting coins; Lia (12) comes home crying and shouts
      const Ta = sit('bertoH', Q(STOOL_T), -90, 0.45, { seed: 2, ex: 'neutral', armL: 'counter', armR: (f >> 3) % 2 ? 'count' : 'counter' }); Ta.head = [0, 14, 0];
      const w = path(f, F_COINS + 10, A(18) - 10, [Q([2.4, 0, 0.75]), Q([1.6, 0, 0.7]), Q([0.7, 0, 0.6])], 0.85);
      const Li = add({ c: 'liaSch', ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : face([0.7, 0, 0.6], STOOL_T), seed: 3, talk: T('liaSch'), ex: 'cry', armL: w.moving ? undefined : 'relax', armR: w.moving ? undefined : 'relax', head: w.moving ? [0, 10, 0] : breath(f, 3) });
      if (f >= A(18) - 6) { Ta.ry = face(STOOL_T, [0.7, 0, 0.6]); Ta.armR = 'counter'; Ta.ex = 'sad'; Ta.head = breath(f, 2); Li.ex = 'stern'; Li.armR = IN(f, 18) ? 'point' : 'relax'; }
      if (f >= A(19)) { Li.ex = 'cry'; Li.armR = 'relax'; Ta.ex = 'sad'; Ta.armR = 'chest'; }
      if (f >= A(20) - 4) { const w2 = path(f, A(20) - 4, A(20) + 60, [Q([0.7, 0, 0.6]), Q([-0.8, 0, -0.9])], 0.85); Object.assign(Li, w2, { y: 0, mode: w2.moving ? 'walk' : 'stand', ry: w2.moving ? w2.ry : 180, ex: 'sad', armL: w2.moving ? undefined : 'cross', armR: w2.moving ? undefined : 'cross', head: [0, -10, 0] });
        Ta.ry = -60; Ta.head = [-20, 12, 0]; }
      return L;
    }
    // that night again (21-36): door, the tin, the envelopes, the letter, the hug
    let Lp = L_DOOR, Lry = 80;
    if (f < A(22) - 4) { const w = path(f, F_NIGHT + 6, A(21) + 40, [Q([1.2, 0, 0.45]), Q([1.75, 0, 0.62])], 1.0); Lp = [w.x - HX, 0, w.z]; Lry = w.moving ? w.ry : 70; }
    else if (f < K23 + 60) { Lp = [1.75, 0, 0.62]; Lry = face([1.75, 0, 0.62], T_STAND); }
    else { const w = path(f, K23 + 60, K23 + 120, [Q([1.75, 0, 0.62]), Q(L_TABLE)], 0.95); Lp = [w.x - HX, 0, w.z]; Lry = w.moving ? w.ry : 180; }
    const Li = add({ c: 'lia', x: HX + Lp[0], y: 0, z: Lp[2], ry: Lry, mode: 'stand', seed: 3, talk: T('lia'), ex: 'stern', armL: 'relax', armR: 'relax', head: breath(f, 3) });
    if (f >= K23 + 60 && f < K23 + 120) { const w = path(f, K23 + 60, K23 + 120, [Q([1.75, 0, 0.62]), Q(L_TABLE)], 0.95); Object.assign(Li, { mode: w.moving ? 'walk' : 'stand', phase: w.phase, armL: undefined, armR: undefined }); }
    if (f < A(22)) Li.ex = 'stern';
    if (f >= A(22)) { Li.ex = 'sad'; Li.head = headTo(Q(Lp), Lry, Q(T_STAND), f, 3, 50); }
    if (f >= A(24) - 6) { Li.ex = 'shock'; Li.armL = 'reach'; Li.armR = 'reach'; Li.head = [0, 22, 0]; Li.bow = 0.12; }
    if (f >= A(25)) { Li.ex = 'shock'; Li.armL = 'hold'; Li.armR = 'reach'; }
    if (f >= A(26) - 4) { Li.ry = face(L_TABLE, T_TABLE); Li.armL = 'relax'; Li.armR = 'relax'; Li.bow = 0; Li.head = breath(f, 3); Li.ex = 'moved'; }
    if (f >= A(27) - 4) { Li.ex = 'cry'; Li.armL = 'chest'; }
    if (f >= A(29) - 8) { Li.ry = 180; Li.ex = 'sad'; Li.armL = 'hold'; Li.armR = 'hold'; Li.head = [0, 20, 0]; }
    if (f >= A(30) - 4) { Li.ex = 'cry'; Li.head = [0, 14, 0]; add({ p: 'letter', on: 'lia', part: 'hand', side: 1, off: [-0.09, 0.08, 0.08], rx: -0.5, follow: true }); }
    if (f >= F_HUG) { Li.armL = 'chest'; Li.armR = 'hold'; }
    if (f >= A(34) - 6) { Li.x = HX + 0.85; Li.z = 0.33; Li.ry = -90; Li.armL = 'hug'; Li.armR = 'hug'; Li.ex = 'cry'; Li.head = [0, 6, 0]; Li.bow = 0.06; }
    if (f >= A(35) - 4) { Li.x = HX + 0.95; Li.armL = 'chest'; Li.armR = 'relax'; Li.bow = 0.02; Li.head = [0, 4, 0]; }
    if (f >= A(36)) Li.ex = 'moved';
    if (f < A(34) - 6) bag('lia'); else add({ p: 'bag', at: [HX + 1.25, 0.15, 0.62], rx: 1.4, ry: 30 });
    // Tatay
    let Ta;
    if (f < K23 + 4) { Ta = stand('bertoH', Q(T_STAND), face(T_STAND, Lp), { seed: 2, ex: 'cry', armL: 'relax', armR: 'reach' }); Ta.head = headTo(Q(T_STAND), Ta.ry, Q(Lp), f, 2); if (f < A(22) - 6) { Ta.ex = 'sad'; Ta.armR = 'relax'; } }
    else if (f < at(23, 0.45)) { const w = path(f, K23 + 4, at(23, 0.42), [Q(T_STAND), Q(SHELF)], 0.95); Ta = add({ c: 'bertoH', ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : -90, seed: 2, ex: 'sad', armL: w.moving ? undefined : 'relax', armR: w.moving ? undefined : 'holdHi', head: w.moving ? [0, 0, 0] : [0, -8, 0] }); }
    else if (f < at(23, 0.92)) { const w = path(f, at(23, 0.5), at(23, 0.9), [Q(SHELF), Q(T_TABLE)], 0.95); Ta = add({ c: 'bertoH', ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : 160, seed: 2, ex: 'sad', armL: 'hold', armR: 'hold', head: [0, 14, 0] });
      if (f >= at(23, 0.5)) add({ p: 'tin', on: 'bertoH', part: 'hand', side: 1, off: [-0.1, -0.06, 0.05], follow: true }); }
    else { Ta = stand('bertoH', Q(T_TABLE), face(T_TABLE, L_TABLE), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' }); Ta.head = headTo(Q(T_TABLE), Ta.ry, Q(L_TABLE), f, 2, 45);
      if (f >= A(24) - 6 && f < A(26) - 4) { Ta.ex = 'shy'; Ta.head[1] = 12; }
      if (f >= A(26) - 4 && f < A(29) - 8) { Ta.ry -= 30; Ta.head = [0, 6, 0]; }
      if (f >= A(26) - 4) { Ta.ex = 'shy'; Ta.armR = 'open'; }
      if (f >= A(28) - 4) { Ta.ex = 'warm'; Ta.armR = 'offer'; }
      if (f >= A(29) - 8) { Ta.armR = 'relax'; Ta.ex = 'sad'; }
      if (f >= F_HUG) { Ta.ex = 'cry'; Ta.armR = 'chest'; }
      if (f >= A(34) - 6) { Ta.x = HX + 0.55; Ta.z = 0.32; Ta.ry = 90; Ta.armL = 'hug'; Ta.armR = 'hug'; Ta.ex = 'cry'; Ta.head = [0, 4, 0]; }
      if (f >= A(35) - 4) { Ta.x = HX + 0.4; Ta.armL = 'reach'; Ta.armR = 'reach'; Ta.head = [0, 2, 0]; }
      if (f >= A(36) - 4) { Ta.ex = 'laugh'; } }
    if (f >= A(29) - 8) { add({ p: 'receipt', at: [HX + 0.72, 0.752, -0.06], rx: -Math.PI / 2, ry: 12 }); add({ p: 'photo', at: [HX + 0.95, 0.752, -0.12], rx: -Math.PI / 2, ry: -10 });
      if (f < A(30) - 4) add({ p: 'letter', at: [HX + 0.86, 0.754, 0.05], rx: -Math.PI / 2, ry: 4 }); }
    return L;
  }

  // ---------------- CLASSROOM (Christmas party) ----------------
  if (set === 'cls') {
    let k = 0; const D3 = [[-2.1, 0.1], [-0.7, 0.1], [0.7, 0.1], [2.1, 0.1], [-2.1, 1.15], [-0.7, 1.15], [0.7, 1.15], [2.1, 1.15], [-2.1, 2.2], [-0.7, 2.2], [0.7, 2.2], [2.1, 2.2]];
    const LIA = [CL - 0.7, 0, 1.13], laugh = f >= A(16) + 10;
    D3.forEach(([x, z], i) => { if (i === 5 || i === 6) return; const c = 'k' + k++; const p = [CL + x, 0, z];
      add({ c, x: p[0], y: 0, z: z - 0.02, ry: 180, mode: 'sit', seatH: 0.38, seed: 30 + k, ex: laugh ? 'laugh' : 'smile', armL: laugh && k % 2 ? 'point' : 'counter', armR: laugh && k % 3 === 0 ? 'mouth' : 'counter', head: laugh ? headTo(p, 180, LIA, f, 30 + k, 70) : headTo(p, 180, [CL + 1.6, 0, -1.9], f, 30 + k, 40) }); });
    const Li = add({ c: 'liaSch', x: LIA[0], y: 0, z: LIA[2], ry: 180, mode: 'sit', seatH: 0.38, seed: 3, talk: T('liaSch'), ex: f >= A(15) ? 'sad' : 'smile', armL: 'counter', armR: 'counter', head: breath(f, 3) });
    if (f >= A(15)) Li.head = [0, 14, 0];
    if (laugh) { Li.ex = 'cry'; Li.armL = 'face'; Li.armR = 'face'; Li.head = [0, 18, 0]; }
    add({ p: 'gift', at: [CL - 0.62, 0.635, 0.88], ry: 188 });
    const bp = f >= A(16) - 10 ? [CL + 0.45, 0, 1.4] : [CL + 0.7, 0, 1.13];
    const Be = f >= A(16) - 10 ? stand('beaSch', bp, face(bp, LIA), { seed: 5, ex: 'laugh', armL: 'hips', armR: 'point' }) : add({ c: 'beaSch', x: bp[0], y: 0, z: bp[2], ry: 180, mode: 'sit', seatH: 0.38, seed: 5, ex: 'smile', armL: 'counter', armR: 'counter', head: breath(f, 5) });
    if (f >= A(16) - 10) Be.head = headTo(bp, Be.ry, LIA, f, 5);
    add({ p: 'giftB', at: [CL + 0.82, 0.635, 0.88], ry: -10 });
    const M = stand('maestra', [CL + 1.6, 0, -1.9], -20, { seed: 7, ex: 'smile', armL: 'relax', armR: IN(f, 14) ? 'open' : 'relax' });
    if (laugh) { M.ex = 'shock'; M.armL = 'chest'; M.head = headTo([CL + 1.6, 0, -1.9], -20, LIA, f, 7, 40); }
    return L;
  }

  // ---------------- HOSPITAL (flashback) ----------------
  if (set === 'hosp') {
    const B = stand('bertoY', [HO + 0.6, 0, 0.35], -60, { seed: 2, ex: 'cry', armL: 'hold', armR: 'hold' }); B.head = [0, 16, 0];
    if (f > at(31, 0.4)) { B.head = headTo([HO + 0.6, 0, 0.35], -60, [HO - 0.05, 0, 0.85], f, 2); B.ex = 'shock'; }
    add({ p: 'baby', on: 'bertoY', part: 'hand', side: 1, off: [-0.12, 0.04, 0.08], ry: 90, follow: true });
    const Dc = stand('doc', [HO - 0.05, 0, 0.85], face([HO - 0.05, 0, 0.85], [HO + 0.6, 0, 0.35]), { seed: 8, ex: 'stern', armL: 'relax', armR: IN(f, 31) ? 'open' : 'relax' }); Dc.head = headTo([HO - 0.05, 0, 0.85], Dc.ry, [HO + 0.6, 0, 0.35], f, 8);
    return L;
  }

  // ---------------- HALL (graduation) ----------------
  if (set === 'hall') {
    const SY = 1.07, clap = f >= A(38) + 6;
    const w = path(f, F_GRAD + 10, at(37, 0.45), [[HL + 3.2, SY, -6.1], [HL + 0.9, SY, -5.9]], 0.9);
    const Lg = add({ c: 'liaGrad', ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : 0, seed: 3, ex: 'proud', armL: w.moving ? undefined : 'relax', armR: w.moving ? undefined : 'hold', head: w.moving ? [0, 0, 0] : breath(f, 3) });
    if (clap) { Lg.ex = 'moved'; Lg.armR = 'wave'; Lg.head = headTo([HL + 0.9, 0, -5.9], 0, [HL + 1.5, 0, -2.6], f, 3, 40); }
    if (!w.moving) add({ p: 'diploma', on: 'liaGrad', part: 'hand', side: 1, off: [0, 0.02, 0.05], follow: true });
    const M = stand('maestra', [HL - 0.05, SY, -6.05], 10, { seed: 7, ex: 'proud', armL: 'relax', armR: IN(f, 38) ? 'open' : 'relax' });
    // the crowd: graduates in front rows, families behind; Tatay in row 1 seat x 1.5
    const seats = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) { if (c === 4 || c === 5) continue; seats.push([-4.5 + c * 1.0, -2.6 + r * 1.1]); }
    const who = ['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'x0', 'x1', 'x2', 'x3', 'x4', 'x5'];
    let n = 0; for (const [x, z] of seats) { if (x === 1.5 && z === -2.6) continue; if (n >= who.length) break; if ((x * 7 + z * 3) % 2 === 0 && n > 6) continue; const c = who[n++];
      const p = [HL + x, 0, z]; add({ c, x: p[0], y: 0, z: z + 0.03, ry: 180, mode: clap ? 'stand' : 'sit', seatH: 0.46, seed: 40 + n, ex: clap ? 'laugh' : 'smile', armL: clap ? 'clap' : 'counter', armR: clap ? 'clap' : 'counter', head: breath(f, 40 + n) }); }
    const Tp = [HL + 1.5, 0, -2.6 + 0.03];
    const Ta = add({ c: 'berto', x: Tp[0], y: 0, z: Tp[2], ry: 180, mode: f >= K38 - 10 ? 'stand' : 'sit', seatH: 0.46, seed: 2, ex: f >= K38 - 10 ? 'moved' : 'proud', armL: f >= K38 - 10 ? 'clap' : 'counter', armR: f >= K38 - 10 ? 'clap' : 'counter', head: breath(f, 2) });
    return L;
  }

  // ---------------- STREET ----------------
  if (f >= F_CART && f < F_PHOTO) {   // Tatay pushes the cart, ringing the bell; little Lia walks beside him
    const c = cartAt(f), ph = (c[0] + 6.5) / 0.75;
    add({ c: 'berto', x: ST + c[0] - 1.3, y: 0, z: 1.2, ry: 90, mode: 'walk', phase: ph, seed: 2, ex: 'smile', armL: 'reach', armR: (f >> 3) % 2 ? 'holdHi' : 'hold', head: [-10, 0, 0], lean: 0.12 });
    add({ p: 'bell', on: 'berto', part: 'hand', side: 1, off: [0, 0.02, 0.0], follow: true });
    add({ c: 'liaKid', x: ST + c[0] - 1.05, y: 0, z: 1.75, ry: 90, mode: 'walk', phase: ph * 1.25 + 0.3, seed: 3, ex: 'laugh', armL: 'reach', armR: 'wave', head: [-25, -6, 0] });
    return L;
  }
  if (f >= F_BEA && f < F_NOCHE) {   // little Bea shows off her new shoes; little Lia has nothing
    const BP = P([-4.4, 0.15, -2.3]), LP = P([-3.75, 0.15, -1.95]);
    const Be = stand('beaKid', BP, face(BP, LP), { seed: 5, ex: 'grin', armL: 'hips', armR: f < K7b && f >= K7 ? 'point' : 'open' }); Be.head = headTo(BP, Be.ry, LP, f, 5);
    if (f >= K7 && f < K7b) { Be.head = [0, 24, 0]; Be.ex = 'proud'; }
    if (f >= A(8)) { Be.armR = 'hips'; Be.ex = 'smile'; }
    const Li = stand('liaKid', LP, face(LP, BP), { seed: 3, ex: 'smile', armL: 'relax', armR: 'relax' }); Li.head = headTo(LP, Li.ry, BP, f, 3);
    if (f >= K7) { Li.ex = 'sad'; }
    if (f >= A(8)) { Li.ex = 'shy'; Li.armL = 'chest'; Li.head[1] = 10; }
    stand('x1', P([-5.6, 0.15, -2.7]), 10, { seed: 21, ex: 'smile', armL: 'counter', armR: 'relax' });
    return L;
  }
  if (f >= F_WALK && f < F_CLASS) {   // Lia, older, walking to school alone
    walk('liaSch', F_WALK, F_CLASS + 20, [P([3.2, 0.15, -2.0]), P([-2.5, 0.15, -2.0])], { seed: 3, ex: 'sad' });
    walk('x0', F_WALK, F_CLASS, [P([-6, 0.15, -2.6]), P([1.5, 0.15, -2.6])], { seed: 22, ex: 'smile' });
    walk('x4', F_WALK, F_CLASS, [P([5, 0, 2.6]), P([-3, 0, 2.6])], { seed: 23, ex: 'neutral' });
    return L;
  }
  if (f >= F_TRIKE && f < F_HUG) {   // flashback: young Berto sells his tricycle
    const B = stand('bertoY', P([0.3, 0, 2.0]), -75, { seed: 2, ex: 'sad', armL: 'relax', armR: f < at(32, 0.4) ? 'reach' : 'relax' }); B.head = [0, 12, 0];
    const Bu = stand('x2', P([-0.38, 0, 2.2]), 105, { seed: 24, ex: 'neutral', armL: 'relax', armR: f < at(32, 0.4) ? 'offer' : 'relax' });
    if (f < at(32, 0.4)) add({ p: 'env', on: 'x2', part: 'hand', side: 1, off: [0, 0.0, 0.05], follow: true });
    else add({ p: 'env', on: 'bertoY', part: 'hand', side: -1, off: [0, 0.0, 0.05], follow: true });
    if (f >= at(32, 0.55)) { const w = path(f, at(32, 0.55), F_HUG + 30, [P([0.3, 0, 2.0]), P([3.5, 0, 2.8])], 0.85); Object.assign(B, w, { y: 0, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : 90, armL: undefined, armR: undefined, head: [0, 14, 0] }); }
    return L;
  }
  // epilogue: the new blue cart
  const CP = [2.0, 0, -0.85];
  if (f < K42) {
    const wT = path(f, F_END, A(39) + 120, [P([-3.5, 0, 1.0]), P([0.6, 0, 0.35])], 0.75), wL = path(f, F_END, A(39) + 120, [P([-3.0, 0, 1.55]), P([1.1, 0, 0.75])], 0.8);
    const Ta = add({ c: 'berto', ...wT, mode: wT.moving ? 'walk' : 'stand', ry: wT.moving ? wT.ry : 110, seed: 2, ex: 'smile', armL: 'face', armR: 'face', head: [0, 0, 0] });
    const Li = add({ c: 'liaNurse', ...wL, mode: wL.moving ? 'walk' : 'stand', ry: wL.moving ? wL.ry : -60, seed: 3, ex: 'laugh', armL: 'reach', armR: 'relax', head: [-30, 0, 0] });
    if (f >= at(39, 0.7)) { Ta.armL = 'open'; Ta.armR = 'open'; Ta.ex = 'shock'; Ta.ry = 120; Ta.head = headTo([wT.x, 0, wT.z], 120, P(CP), f, 2, 40); Li.armL = 'open'; Li.ry = -40; Li.head = headTo([wL.x, 0, wL.z], -40, [wT.x, 0, wT.z], f, 3, 50); }
    if (f >= A(40)) { Ta.ex = 'laugh'; Ta.ry = face([wT.x, 0, wT.z], [wL.x, 0, wL.z]) - 40; Ta.head = breath(f, 2); Ta.armR = 'chest'; Ta.armL = 'open'; }
    if (f >= A(41) - 4) { Ta.ex = 'moved'; Li.ex = 'smile'; Li.armL = 'relax'; Li.armR = 'relax'; Li.ry = face([wL.x, 0, wL.z], [wT.x, 0, wT.z]); Li.head = breath(f, 3); }
  } else {   // ending: Tatay rings the bell at his new cart, Lia hugs his side
    add({ c: 'berto', x: ST + 0.6, y: 0, z: -0.55, ry: 25, seed: 2, ex: 'laugh', armL: 'reach', armR: (f >> 3) % 2 ? 'holdHi' : 'hold', head: breath(f, 2) });
    add({ p: 'bell', on: 'berto', part: 'hand', side: 1, off: [0, 0.02, 0.0], follow: true });
    add({ c: 'liaNurse', x: ST + 0.05, y: 0, z: -0.25, ry: 60, seed: 3, ex: 'laugh', armL: 'relax', armR: 'hug', head: [-20, 0, 0] });
    for (const [c, x, z, ry, s] of [['x0', 3.4, 0.4, -100, 22], ['x3', 3.9, 0.9, -110, 25], ['k0', 2.9, 0.9, -150, 26], ['k1', 3.3, 1.3, -140, 27]]) stand(c, P([x, 0, z]), ry, { seed: s, ex: 'laugh', armR: 'wave' });
  }
  return L;
};
