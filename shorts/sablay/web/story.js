// "Ang Sablay ni Nica": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
// Faces stay clear: big cards are full-screen inserts, chips in the top band, name tags in the bottom band; close-up cameras sit on the open side.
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
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, moving: f > fa && f < fb };
};
const S_ = (p) => [X.sala + p[0], p[1], p[2]];   // family sala (sofa z -1.45 facing +z, dining table (-1.75, 1.0))
const Hh = (p) => [X.hall + p[0], p[1], p[2]];   // school hall (stage top y 1.07, front edge z -5.0; chairs face -z)
const Y = (p) => [X.yard + p[0], p[1], p[2]];    // house front z -2.0, gate z 5.6
const N = (p) => [X.store + p[0], p[1], p[2]];   // karinderya (counter z -1.55)
const M = (p) => [X.muni + p[0], p[1], p[2]];    // cooperative (counter z -0.55)
const R_ = (p) => [X.room + p[0], p[1], p[2]];   // Nica's little room above the karinderya
const W_ = (p) => [X.work + p[0], p[1], p[2]];   // karinderya kitchen sink
const O_ = (p) => [X.office + p[0], p[1], p[2]]; // Nica's office
const P = (p) => [X.recep + p[0], p[1], p[2]];   // Lolo's 85th (stage top y 0.3)
const T_ = (p) => [X.street + p[0], p[1], p[2]]; // rainy Manila street

// ----- places -----
const SOFA_L = [-1.45, 0, -1.45], SOFA_R = [-0.45, 0, -1.45], SEAT = 0.47, NS4 = [0.7, 0, -0.6], NST = [1.4, 0, 0.6];
const BCH = [-2.15, 0, 0.38];
const ST = 1.07, NSTG = [0.9, ST, -6.0], ISTG = [1.55, ST, -5.72];
const MOT = [1.3, 0, 0.5], NY = [-0.3, 0, 1.75], RY = [0.25, 0, 0.25], CY = [1.0, 0, -0.75], JY = [2.0, 0, -0.3];
const JW = [1.3, 0, -0.3], ND = [-0.3, 0, -1.5], CD = [-1.1, 0, -1.4];
const NG = [0.9, 0, 3.9], LG = [0.75, 0, 4.9];
const BIN = [-0.45, 0, -2.15], NKA = [0.65, 0, -0.8];
const CLK = [0, 0, -1.05], NMU = [-0.4, 0, 0.15];
const RS = [1.9, 0.3, -4.0], NP = [0.6, 0.3, -4.0], LOLOS = [-0.45, 0.3, -5.2], CORAS = [0.45, 0.3, -5.2];
const NSEAT = [0.49, 0, -0.55], JSEAT = [-0.49, 0, -0.55], TCEN = [0, 0, -1.4];
const NPOD = [0.0, ST, -6.05], PSTG = [1.2, ST, -6.05], NPIN = [0.58, ST, -5.95], ISTG2 = [1.95, ST, -5.7];

// ===== shots =====
// 1 hook: Nica alone on the stage; at home, the new motorcycle with a red bow
SH('a_stage1', 0, 'hall', 'hall', [C(0, Hh([0.9, 2.25, -2.9]), Hh([0.9, 2.65, -6.0]), 40), C(at(1, 0.5), Hh([0.9, 2.3, -3.5]), Hh([0.9, 2.6, -6.0]), 36)], { fx: { sat: 0.8, vig: 0.5 } });
SH('a_motor1', at(1, 0.52), 'yard', 'day', [C(at(1, 0.52), Y([3.4, 1.5, 4.8]), Y([1.0, 1.25, 0.2]), 44), C(Bn(1) + 10, Y([3.0, 1.45, 4.2]), Y([1.0, 1.3, 0.2]), 42)]);
// 2-3 favoritism; Nica studies at night
SH('b_sala2', A(2) - 10, 'sala', 'day', [C(A(2) - 10, S_([-0.6, 1.55, 2.7]), S_([-0.7, 1.05, -1.2]), 46), C(at(2, 0.55), S_([-0.7, 1.5, 2.2]), S_([-0.7, 1.05, -1.2]), 44)]);
TKS('b_nica2', at(2, 0.58), 'sala', 'day', 'nicaN', -115, 1.0, 0.9, { dy: -0.05, fov: 33 });
SH('b_study3', A(3) - 8, 'sala', 'home', [C(A(3) - 8, S_([-2.1, 1.45, 2.9]), S_([-2.15, 1.0, 0.5]), 42), C(Bn(3) + 10, S_([-2.1, 1.38, 2.3]), S_([-2.15, 1.0, 0.5]), 38)], { night: true, lampK: 1.0 });
// 4-5 Nica asks; Cora refuses
TKS('c_nica4', A(4) - 8, 'sala', 'home', 'nicaN', -92, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
SH('c_two5', A(5) - 6, 'sala', 'home', [C(A(5) - 6, S_([0.6, 1.5, 1.6]), S_([-0.7, 1.0, -1.3]), 44)], { night: true });
TKS('c_cora5', at(5, 0.3), 'sala', 'home', 'coraM', 25, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('c_nica5', at(5, 0.85), 'sala', 'home', 'nicaN', -92, 0.95, 0.88, { dy: -0.05, fov: 33, night: true, fx: { vig: 0.5 } });
// 6-8 graduation day: alone in the row; nobody stands; Mang Isko claps and pins the medal
SH('d_hall6', A(6) - 10, 'hall', 'hall', [C(A(6) - 10, Hh([1.3, 2.4, -4.9]), Hh([2.4, 0.95, -1.6]), 50), C(at(6, 0.5), Hh([1.4, 2.25, -4.6]), Hh([2.3, 0.95, -1.8]), 46)]);
SH('d_alone6', at(6, 0.55), 'hall', 'hall', [C(at(6, 0.55), Hh([1.75, 1.3, -4.1]), Hh([1.5, 1.05, -2.2]), 38), C(Bn(6) + 6, Hh([1.7, 1.25, -3.8]), Hh([1.5, 1.05, -2.2]), 34)]);
SH('d_stage7', A(7) - 4, 'hall', 'hall', [C(A(7) - 4, Hh([0.9, 2.1, -2.4]), Hh([0.9, 2.3, -6.0]), 42), C(at(7, 0.42), Hh([0.9, 2.15, -3.0]), Hh([0.9, 2.4, -6.0]), 36)], { fx: { vig: 0.5 } });
TKS('d_isko7', at(7, 0.44), 'hall', 'hall', 'isko', 180, 1.2, 0.95, { dy: -0.05, fov: 34, kicks: [[at(7, 0.5), 0.015]] });
SH('d_walk7', at(7, 0.74), 'hall', 'hall', [C(at(7, 0.74), Hh([-3.6, 1.7, -3.6]), Hh([0.0, 1.1, 1.0]), 46), C(A(8) - 6, Hh([-3.4, 1.7, -3.9]), Hh([0.2, 1.1, -1.5]), 46)]);
TKS('d_isko8', A(8) - 4, 'hall', 'hall', 'isko', -70, 1.0, 0.9, { dy: -0.05, fov: 33 });
SH('d_pin8', at(8, 0.55), 'hall', 'hall', [C(at(8, 0.55), Hh([1.25, 2.4, -3.5]), Hh([1.2, 2.3, -5.9]), 38), C(Bn(8) + 10, Hh([1.25, 2.38, -3.9]), Hh([1.2, 2.3, -5.9]), 34)], { fx: { warm: 0.3 } });
// 9-13 home: the motorcycle with a red bow; the scholarship; "Wala tayong pera"
SH('e_home9', A(9) - 10, 'yard', 'day', [C(A(9) - 10, Y([-0.4, 1.6, 5.2]), Y([0.9, 1.0, 0.2]), 46), C(Bn(9), Y([-0.3, 1.55, 4.4]), Y([0.9, 1.0, 0.2]), 44)]);
TKS('e_nica10', A(10) - 4, 'yard', 'day', 'nicaG', 195, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('e_rudy11', A(11) - 3, 'yard', 'day', 'rudyP', 20, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('e_nica12', A(12) - 3, 'yard', 'day', 'nicaG', 195, 0.95, 0.86, { dy: -0.05, fov: 33 });
TKS('e_rudy13', A(13) - 3, 'yard', 'day', 'rudyP', 20, 0.98, 0.86, { dy: -0.05, fov: 33, kicks: [[A(13) + 4, 0.015]] });
// 14-17 rainy night: Jomar wipes the muddy motorcycle with the sablay
SH('f_rain14', A(14) - 10, 'yard', 'night', [C(A(14) - 10, Y([0.4, 1.8, 5.0]), Y([0.4, 0.9, -0.8]), 46), C(Bn(14), Y([0.6, 1.6, 3.6]), Y([0.8, 0.9, -0.6]), 42)], { night: true });
TKS('f_jomar15', A(15) - 4, 'yard', 'night', 'jomarJ', 10, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('f_nica16', A(16) + 5, 'yard', 'night', 'nicaN', 40, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, kicks: [[A(16) + 8, 0.02]] });
TKS('f_cora17', A(17) - 4, 'yard', 'night', 'coraM', 60, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
// 18-20 she leaves; Lolo Andoy at the gate
SH('g_leave18', A(18) - 8, 'yard', 'night', [C(A(18) - 8, Y([2.6, 1.6, 5.0]), Y([0.4, 1.05, 1.2]), 46), C(Bn(18), Y([2.6, 1.6, 5.0]), Y([0.6, 1.1, 3.4]), 42)], { night: true });
TKS('g_lolo19', A(19) - 4, 'yard', 'night', 'loloA', -165, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('g_nica19', at(19, 0.82), 'yard', 'night', 'nicaN', -40, 0.95, 0.88, { dy: -0.05, fov: 33, night: true });
TKS('g_lolo20', A(20) - 4, 'yard', 'night', 'loloA', -165, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, fx: { warm: 0.25 } });
// 21-23 Manila: three nights out in the rain; the karinderya; five years
SH('h_rain21', A(21) - 10, 'street', 'street', [C(A(21) - 10, T_([7.5, 1.5, 1.6]), T_([4.3, 1.0, -3.0]), 46), C(at(21, 0.52), T_([6.4, 1.4, 0.6]), T_([4.3, 0.9, -3.1]), 40)], { night: true });
SH('h_sign21', at(21, 0.54), 'store', 'day', [C(at(21, 0.54), N([1.6, 1.7, 2.8]), N([1.9, 1.75, -1.1]), 40), C(Bn(21) + 6, N([2.1, 1.85, 1.3]), N([2.25, 1.88, -1.1]), 34)], { lampK: 0.6 });
TKS('h_bining22', A(22) - 4, 'store', 'day', 'bining', 15, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.6 });
TKS('h_sink23', A(23) - 8, 'work', 'home', 'nicaA', -40, 1.05, 0.95, { dy: -0.05, fov: 34, lampK: 1.0 });
SH('h_study23', at(23, 0.32), 'room', 'home', [C(at(23, 0.32), R_([0.0, 1.4, 1.2]), R_([0.05, 1.1, -1.0]), 46), C(at(23, 0.72), R_([0.1, 1.35, 0.95]), R_([0.05, 1.1, -1.0]), 44)], { night: true, lampK: 1.2 });
SH('h_sablay23', at(23, 0.74), 'room', 'home', [C(at(23, 0.74), R_([-0.45, 1.45, 0.6]), R_([-0.6, 1.35, -1.5]), 40), C(Bn(23) + 10, R_([-0.5, 1.45, 0.2]), R_([-0.6, 1.35, -1.5]), 38)], { night: true, lampK: 1.2, fx: { vig: 0.5 } });
// 24-26 Christmas calls
SH('i_xmas24', A(24) - 10, 'room', 'home', [C(A(24) - 10, R_([0.15, 1.45, 1.1]), R_([0.2, 1.15, -0.8]), 44), C(Bn(24), R_([0.2, 1.4, 0.8]), R_([0.25, 1.15, -0.8]), 40)], { night: true, lampK: 1.2 });
TKS('i_cora25', A(25) - 3, 'sala', 'home', 'coraM', -15, 1.0, 0.9, { dy: -0.05, fov: 34, night: true });
TKS('i_nica26', A(26) - 6, 'room', 'home', 'nicaN', 0, 0.95, 0.86, { dy: -0.05, fov: 33, night: true, lampK: 1.2, fx: { vig: 0.5 } });
// 27 CPA board; partner; thirty branches
SH('j_board27', A(27) - 10, 'office', 'hosp', [C(A(27) - 10, O_([0.0, 1.6, 2.4]), O_([0.0, 1.2, -1.5]), 46)], { lampK: 1.0 });
SH('j_kusina27', at(27, 0.42), 'store', 'day', [C(at(27, 0.42), N([0.0, 2.0, 7.4]), N([0.0, 2.3, -1.1]), 50), C(Bn(27) + 10, N([0.0, 1.95, 6.8]), N([0.0, 2.3, -1.1]), 50)], { lampK: 0.6 });
// 28-30 the call from the cooperative
SH('k_office28', A(28) - 10, 'office', 'hosp', [C(A(28) - 10, O_([-1.0, 1.5, 2.1]), O_([0.0, 1.05, -0.5]), 44), C(Bn(28), O_([-0.8, 1.45, 1.7]), O_([0.0, 1.05, -0.5]), 40)], { lampK: 1.0 });
TKS('k_off29', A(29) - 3, 'muni', 'hosp', 'offc', 10, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 1.0 });
TKS('k_nica30', A(30) - 3, 'office', 'hosp', 'nicaC', 0, 0.95, 0.85, { dy: -0.05, fov: 33, lampK: 1.0, kicks: [[A(30) + 3, 0.02]] });
// 31-32 the forged signature; the pickup
SH('l_coop31', A(31) - 8, 'muni', 'hosp', [C(A(31) - 8, M([-2.2, 1.55, 0.9]), M([0.8, 1.1, 0.4]), 46)], { lampK: 1.0 });
SH('l_loan31', at(31, 0.2), 'muni', 'hosp', [C(at(31, 0.2), M([-0.6, 1.55, 0.3]), M([-0.6, 1.1, -0.5]), 40)], { lampK: 1.0 });
SH('l_pick32', A(32) - 6, 'yard', 'day', [C(A(32) - 6, Y([1.2, 1.7, 5.3]), Y([1.6, 1.0, 1.4]), 50), C(Bn(32), Y([1.3, 1.65, 4.8]), Y([1.8, 1.05, 1.5]), 48)]);
// 33-44 Lolo's 85th birthday
SH('m_party33', A(33) - 10, 'recep', 'resto', [C(A(33) - 10, P([0.0, 2.6, 6.4]), P([0.0, 2.3, -3.6]), 48), C(Bn(33), P([0.2, 2.4, 5.0]), P([0.2, 2.2, -3.6]), 46)]);
TKS('m_rudy34', A(34) - 4, 'recep', 'resto', 'rudyP', -15, 1.0, 0.9, { dy: -0.05, fov: 33 });
SH('m_clap35', A(35) - 2, 'recep', 'resto', [C(A(35) - 2, P([0.3, 2.0, -3.2]), P([0.0, 1.0, 0.4]), 50), C(Bn(35) + 6, P([0.3, 1.95, -3.0]), P([0.0, 1.0, 0.6]), 48)]);
TKS('m_rudy36', A(36) - 3, 'recep', 'resto', 'rudyP', -15, 0.95, 0.85, { dy: -0.05, fov: 33 });
TKS('m_nica36', at(36, 0.86), 'recep', 'resto', 'nicaC', -165, 0.95, 0.9, { dy: -0.05, fov: 33 });
TKS('m_walk37', A(37) - 4, 'recep', 'resto', 'nicaC', -155, 1.5, 1.15, { dy: -0.15, fov: 42, up: 0.1 });
SH('m_photo37', at(37, 0.5), 'hall', 'hall', [C(at(37, 0.5), Hh([1.22, 2.35, -3.1]), Hh([1.22, 2.3, -5.9]), 44)], { fx: { warm: 0.3 } });
TKS('m_lolo38', A(38) - 4, 'recep', 'resto', 'loloA', 0, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('m_lolo39', A(39) - 3, 'recep', 'resto', 'loloA', 0, 0.95, 0.85, { dy: -0.05, fov: 33, kicks: [[A(39) + 4, 0.02]] });
TKS('m_rudy39', at(39, 0.8), 'recep', 'resto', 'rudyP', -15, 0.95, 0.88, { dy: -0.05, fov: 33 });
TKS('m_jomar40', A(40) - 4, 'recep', 'resto', 'jomarL', 132, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('m_nica41', A(41) - 4, 'recep', 'resto', 'nicaC', 15, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('m_nica42', A(42) - 3, 'recep', 'resto', 'nicaC', 15, 0.92, 0.84, { dy: -0.05, fov: 33 });
SH('m_tow43', A(43) - 8, 'yard', 'day', [C(A(43) - 8, Y([0.6, 1.8, 5.3]), Y([-0.6, 0.9, 0.8]), 50), C(at(43, 0.6), Y([0.4, 1.8, 5.2]), Y([-2.2, 0.9, 0.8]), 50)]);
TKS('m_jom43', at(43, 0.62), 'yard', 'day', 'jomarL', -85, 1.05, 0.95, { dy: -0.05, fov: 34 });
TKS('m_nica44', A(44) - 6, 'recep', 'resto', 'nicaC', 50, 1.0, 0.9, { dy: -0.05, fov: 33, fx: { warm: 0.2 } });
SH('m_par44', at(44, 0.72), 'recep', 'resto', [C(at(44, 0.72), P([1.9, 1.75, -1.5]), P([2.2, 1.6, -4.25]), 46)]);
// 45-48 the last medal
SH('n_hall45', A(45) - 10, 'hall', 'hall', [C(A(45) - 10, Hh([0.4, 2.6, 4.4]), Hh([0.4, 1.9, -5.6]), 46), C(at(45, 0.55), Hh([0.6, 2.3, 2.6]), Hh([0.6, 1.8, -5.6]), 44)]);
SH('n_paolo45', at(45, 0.58), 'hall', 'hall', [C(at(45, 0.58), Hh([1.75, 1.3, -4.1]), Hh([1.5, 1.0, -2.2]), 38), C(Bn(45) + 6, Hh([1.7, 1.25, -3.8]), Hh([1.5, 1.0, -2.2]), 34)]);
SH('n_stage46', A(46) - 4, 'hall', 'hall', [C(A(46) - 4, Hh([0.7, 2.2, -2.2]), Hh([0.6, 2.3, -6.0]), 44), C(at(46, 0.45), Hh([0.7, 2.2, -2.6]), Hh([0.65, 2.35, -6.0]), 42)]);
TKS('n_isko46', at(46, 0.48), 'hall', 'hall', 'iskoO', 180, 1.1, 0.92, { dy: -0.05, fov: 34, fx: { warm: 0.25 } });
TKS('n_nica47', A(47) - 4, 'hall', 'hall', 'nicaC', 60, 1.0, 0.9, { dy: -0.05, fov: 33, fx: { warm: 0.25 } });
TKS('n_paolo48', A(48) - 3, 'hall', 'hall', 'paoloV', -40, 0.95, 0.85, { dy: -0.03, fov: 33, fx: { warm: 0.3 } });
SH('n_end49', A(49) - 8, 'hall', 'hall', [C(A(49) - 8, Hh([1.25, 2.25, -1.4]), Hh([1.25, 2.2, -5.9]), 46), C(TOTAL, Hh([1.25, 2.25, -2.2]), Hh([1.25, 2.2, -5.9]), 44)], { fx: { warm: 0.35 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(2) - 10, 'iris'], [A(6) - 10, 'zoom'], [A(9) - 10, 'whip'], [A(14) - 10, 'iris'], [A(18) - 8, 'iris'], [A(21) - 10, 'zoom'], [A(24) - 10, 'iris'],
  [A(27) - 10, 'zoom'], [A(28) - 10, 'whip'], [A(31) - 8, 'whip'], [A(33) - 10, 'zoom'], [A(43) - 8, 'whip'], [A(45) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays =====
export const OVERLAYS = [
  { a: 0, b: at(1, 0.5), k: 'hook', lines: ['WALANG DUMALO SA', 'GRADUATION NIYA...', 'PERO SI BUNSO,', 'BINILHAN NG MOTOR.'] },
  { a: at(1, 0.6), b: Bn(1) + 8, k: 'end', text: 'ANG SABLAY NI NICA', sub: 'Isang kwentong may aral', y: 300, fadeOut: true },
  { a: at(3, 0.62), b: Bn(3) + 6, k: 'chip', text: 'VALEDICTORIAN', col: '#f2c230', y: 300 },
  { a: A(6) - 6, b: at(6, 0.5), k: 'chip', text: 'GRADUATION DAY', col: '#ffd88a', y: 300 },
  { a: A(8) + 4, b: at(8, 0.5), k: 'name', name: 'MANG ISKO', sub: 'janitor ng paaralan', col: '#7ab0e8', y: 1660 },
  { a: at(10, 0.45), b: Bn(10) + 4, k: 'chip', text: '₱4,000 / BUWAN LANG', col: '#7ae07a', y: 300 },
  { a: A(14) - 6, b: at(14, 0.5), k: 'chip', text: 'KINAGABIHAN', col: '#a8c8ff', y: 300 },
  { a: A(19) + 4, b: Bn(19), k: 'chip', text: '₱2,500 MULA SA LUMANG RADYO', col: '#7ae07a', y: 300 },
  { a: A(21) - 6, b: at(21, 0.45), k: 'chip', text: 'MAYNILA', col: '#a8c8ff', y: 300 },
  { a: A(23) - 4, b: at(23, 0.3), k: 'chip', text: 'LIMANG TAON', col: '#ffd88a', y: 300 },
  { a: A(24) - 6, b: at(24, 0.9), k: 'chip', text: 'PASKO', col: '#ff8a8a', y: 300 },
  { a: at(24, 0.5), b: at(25, 0.25), k: 'call', name: 'MAMA', pick: 0.55, y: 300 },
  { a: A(27) - 8, b: at(27, 0.4), k: 'board' },
  { a: at(27, 0.6), b: Bn(27) + 6, k: 'chip', text: '30 BRANCHES', col: '#7ae07a', y: 300 },
  { a: at(28, 0.35), b: at(29, 0.2), k: 'call', name: 'KOOPERATIBA', pick: 0.6, y: 300 },
  { a: at(31, 0.2), b: Bn(31) + 6, k: 'loan', tag: "HINDI KO PIRMA 'YAN!" },
  { a: A(32) + 4, b: Bn(32), k: 'chip', text: 'BAGONG PICKUP NI JOMAR', col: '#ff8a8a', y: 300 },
  { a: A(33) - 6, b: at(33, 0.7), k: 'chip', text: 'IKA-85 KAARAWAN NI LOLO ANDOY', col: '#ffd88a', y: 1720 },
  { a: at(37, 0.5), b: Bn(37) + 10, k: 'photo', cap: 'Graduation, 2016' },
  { a: A(43) - 6, b: at(43, 0.45), k: 'chip', text: 'KINABUKASAN', col: '#ffd88a', y: 300 },
  { a: A(45) - 6, b: at(45, 0.4), k: 'chip', text: 'MAKALIPAS ANG ILANG BUWAN', col: '#ffd88a', y: 300 },
  { a: A(49), b: Bn(49) + 10, k: 'end', text: 'HINDI DUGO ANG SUKATAN NG PAMILYA', sub: "kundi kung sino ang tumayo para sa 'yo", y: 300, fadeOut: true },
  { a: A(50), b: TOTAL, k: 'end', text: 'MAY MANG ISKO KA BA?', sub: 'I-share para sa kanya  •  I-follow si Dams', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = !!S.night || S.light === 'night' || S.light === 'street';
  const yard = S.set === 'yard';
  const tow = ss(win(f, at(43, 0.3), Bn(43) + 30));
  return { rain: id.startsWith('f_') ? 1 : id.startsWith('g_') ? 0.35 : id === 'h_rain21' ? 1 : 0, rainX: yard ? X.yard : X.street,
    flood: false, coins: false, bread: id === 'i_nica26', garland: id.startsWith('i_'), letter: false, cupDoor: false, deskCup: S.set === 'office', cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: !night, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: false, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, kakanin: false, school: false, trikeY: null,
    motorY: yard && f < A(32) - 6 ? [MOT[0], MOT[2], 90] : null, motorBow: yard && f < A(14) - 10, mud: id.startsWith('f_'),
    pickY: yard && f >= A(32) - 6 ? [lerp(0.4, -16, tow), 1.0, 0] : null,
    kusina: id === 'j_kusina27', sablayRoom: S.set === 'room',
    night, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: id === 'b_study3' ? 'empty' : null, toyBox: false, rec: false, carY: null,
    lampK: S.lampK ?? (yard ? (night ? 0.8 : 0.0) : night ? 1.25 : 0.7) }; };
// ===== actors =====
const SPK = { 4: 'nicaN', 5: 'coraM', 8: 'isko', 10: 'nicaG', 11: 'rudyP', 12: 'nicaG', 13: 'rudyP', 15: 'jomarJ', 16: 'nicaN', 17: 'coraM', 19: 'loloA', 20: 'loloA', 22: 'bining', 25: 'coraM',
  29: 'offc', 30: 'nicaC', 34: 'rudyP', 36: 'rudyP', 38: 'loloA', 39: 'loloA', 40: 'jomarL', 41: 'nicaC', 42: 'nicaC', 44: 'nicaC', 47: 'nicaC', 48: 'paoloV' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PHONE = [0.95, 0.12, 1.65];
const MEDAL_ON = [0, -0.27, 0.12];
const seatAt = (t, k) => { const a = k * Math.PI / 3 + Math.PI / 6; return [t[0] + 0.98 * Math.sin(a), 0, t[1] + 0.98 * Math.cos(a)]; };
const TABLES = [[-3.2, -1.6], [0, -1.4], [3.2, -1.6], [-3.4, 1.4], [0, 1.8], [3.4, 1.4]];
const GUESTS = [['c1', 0, 0], ['c2', 0, 5], ['c3', 2, 0], ['c4', 2, 5], ['nanayJ', 3, 0], ['tonyo', 3, 5], ['lola', 5, 0], ['c5', 5, 5], ['lolo', 4, 0]];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const phone = (c, side = 1, key = 'phone') => prop(key, c, 'hand', side, [0, 0.04, 0.02], { rx: -0.25, ry: 180 });
  const done = () => { for (const o of L) if (o.c && talking(o.c, f)) o.talk = f; return L; };
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const rm = (pred) => { const i = L.findIndex(pred); if (i >= 0) L.splice(i, 1); };
  const nod = (o, k = 1) => { o.head = [o.head[0], o.head[1] + 7 * k * Math.sin(f * 0.35), o.head[2]]; return o; };
  const clapA = (o, s = 0) => { const k = 0.5 + 0.5 * Math.sin(f * 0.9 + s); o.armL = [1.0, 0.25 - 0.2 * k, 1.2]; o.armR = [1.0, 0.25 - 0.2 * k, 1.2]; return o; };
  const medal = (c) => prop('medal', c, 'neck', 1, c === 'paoloV' ? [0, -0.2, 0.1] : MEDAL_ON, {});

  // ---------------- HALL ----------------
  if (set === 'hall') {
    const late = id.startsWith('n_');
    const crowd = () => {   // graduates in the first row, parents behind them; the seat behind the lone student stays empty
      const g = [['gM', 2.5, 0], ['gF', 3.5, 0], ['c1', 2.5, 1], ['c2', 3.5, 1], ['c4', -1.5, 1], ['c3', -2.5, 1], ['nanayJ', -1.5, 2], ['tonyo', 3.5, 2], ['lola', -2.5, 2], ['c5', 2.5, 2]];
      g.forEach(([c, x, r], i) => { const o = sit(c, Hh([x, 0, -2.6 + r * 1.1]), 180, 0.46, { seed: 10 + i, ex: 'smile', armL: 'counter', armR: 'counter' }); o.head = [o.head[0] + (i % 3 - 1) * 8, o.head[1] - 4, 0]; });
    };
    if (id === 'a_stage1' || id === 'd_stage7') {
      const n = stand('nicaG', Hh(NSTG), 8, { seed: 1, ex: 'sad', armL: 'relax', armR: 'relax' }); n.head = [6 * Math.sin(f * 0.03), 4, 0];
      if (id === 'd_stage7') { n.ex = f > at(7, 0.25) ? 'sad' : 'shy'; n.head = [14 * Math.sin(f * 0.025), 2, 0]; }
      return done();
    }
    if (id === 'm_photo37' || id === 'd_pin8') {
      const n = stand('nicaG', Hh(NSTG), face(NSTG, ISTG), { seed: 1, ex: 'moved', armL: 'relax', armR: 'relax' }); look(n, NSTG, ISTG, 30);
      const i = stand('isko', Hh(ISTG), face(ISTG, NSTG), { seed: 4, ex: 'proud', armL: 'relax', armR: 'relax' }); look(i, ISTG, NSTG, 30);
      medal('nicaG');
      if (id === 'd_pin8') { i.armL = 'relax'; i.armR = 'chest'; if (f > at(8, 0.8)) { i.ex = 'laugh'; i.armL = 'chest'; i.armR = 'chest'; n.ex = 'cry'; n.armL = 'chest'; } }
      if (id === 'm_photo37') { n.ry = 25; n.ex = 'smile'; n.head = [0, 0, 0]; i.ex = 'proud'; i.armR = 'chest'; }
      return done();
    }
    crowd();
    if (id === 'd_hall6' || id === 'd_alone6') {
      const n = sit('nicaG', Hh([1.5, 0, -2.6]), 180, 0.46, { seed: 1, ex: 'sad', armL: 'counter', armR: 'counter' }); n.head = [-6, id === 'd_alone6' && f > at(6, 0.75) ? 18 : -6, 0];
      if (id === 'd_alone6' && f > at(6, 0.75)) n.ex = 'shy';
      return done();
    }
    if (id === 'd_isko7' || id === 'd_walk7') {
      const n = stand('nicaG', Hh(NSTG), 8, { seed: 1, ex: 'shock', armL: 'relax', armR: 'relax' }); n.head = [0, 6, 0];
      const i = id === 'd_isko7' ? stand('isko', Hh([0.0, 0, 4.2]), 180, { seed: 4, ex: 'laugh' }) : walk('isko', at(7, 0.74), A(8) - 2, [[0.0, 0, 4.2], [0.0, 0, -2.0], [1.0, 0, -3.3]].map(Hh), { seed: 4, ex: 'proud', armLw: 'relax', armRw: 'relax' });
      if (id === 'd_isko7') { clapA(i); i.head = [0, 8, 0]; }
      return done();
    }
    if (id === 'd_isko8') {
      const n = stand('nicaG', Hh(NSTG), face(NSTG, ISTG), { seed: 1, ex: 'moved', armL: 'relax', armR: 'relax' }); look(n, NSTG, ISTG, 30);
      const i = walk('isko', A(8) - 4, at(8, 0.2), [[2.6, ST, -5.3], ISTG].map(Hh), { seed: 4, ex: 'proud', ry: face(ISTG, NSTG), armLw: 'relax', armRw: 'relax', armR: 'offer' });
      if (!i.moving) { look(i, ISTG, NSTG, 30); i.armR = f > at(8, 0.35) ? [1.35, 0.05, 0.35] : 'offer'; i.armL = f > at(8, 0.35) ? [1.35, -0.05, 0.35] : 'relax'; }
      if (f > at(8, 0.42)) medal('nicaG'); else prop('medal', 'isko', 'hand', 1, [0, 0.0, 0.06], {});
      return done();
    }
    // the last medal (Paolo)
    if (id === 'n_hall45' || id === 'n_paolo45') {
      const n = stand('nicaC', Hh(NPOD), 0, { seed: 1, ex: 'warm', armL: 'counter', armR: 'open' }); n.armR = f % 90 < 45 ? 'open' : 'relax';
      const p = sit('paoloV', Hh([1.5, 0, -2.6]), 180, 0.46, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' }); p.head = [-4, id === 'n_paolo45' && f > at(45, 0.8) ? 20 : -8, 0];
      return done();
    }
    const n = id === 'n_stage46' ? walk('nicaC', at(46, 0.15), at(46, 0.45), [NPOD, NPIN].map(Hh), { seed: 1, ex: 'warm', ry: face(NPIN, PSTG), armLw: 'relax', armRw: 'relax', stride: 0.8 }) : stand('nicaC', Hh(NPIN), face(NPIN, PSTG), { seed: 1, ex: 'warm', armL: 'relax', armR: 'relax' });
    const p = stand('paoloV', Hh(PSTG), id === 'n_stage46' && f < at(46, 0.4) ? 5 : face(PSTG, NPIN), { seed: 3, ex: 'shy', armL: 'relax', armR: 'relax' });
    if (!n.moving) look(n, NPIN, PSTG, 30);
    if (id === 'n_isko46') { L.length = 0; const i = stand('iskoO', Hh([0.0, 0, 4.2]), 180, { seed: 4, ex: 'laugh' }); clapA(i); i.head = [0, 8, 0]; return done(); }
    if (id === 'n_nica47') { n.ry = 70; n.ex = f > at(47, 0.5) ? 'moved' : 'warm'; if (f < at(47, 0.35)) { n.armR = [1.35, 0.05, 0.35]; n.armL = [1.35, -0.05, 0.35]; } else { n.armR = 'offer'; prop('env', 'nicaC', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 }); } }
    if (id === 'n_nica47' && f > at(47, 0.3) || id === 'n_paolo48' || id === 'n_end49') medal('paoloV');
    if (id === 'n_paolo48') { p.ex = f > at(48, 0.4) ? 'cry' : 'moved'; p.armR = 'hold'; prop('env', 'paoloV', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 }); look(p, PSTG, NPIN, 30); n.ex = 'moved'; }
    if (id === 'n_end49') { n.ry = 35; p.ry = -10; n.ex = 'warm'; p.ex = 'smile'; n.head = [0, 0, 0]; p.head = [0, 0, 0]; prop('env', 'paoloV', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 });
      const i = stand('iskoO', Hh(ISTG2), -20, { seed: 4, ex: 'laugh' }); clapA(i); if (f > A(50)) { n.armR = 'wave'; p.armL = 'wave'; } }
    return done();
  }

  // ---------------- SALA ----------------
  if (set === 'sala') {
    if (id === 'b_sala2' || id === 'b_nica2') {
      const j = sit('jomarJ', S_(SOFA_R), -5, SEAT, { seed: 2, ex: 'laugh', armL: 'counter', armR: PHONE }); phone('jomarJ', 1, 'phone2');
      const c = stand('coraM', S_([0.35, 0, -1.0]), face([0.35, 0, -1.0], SOFA_R), { seed: 5, ex: 'smile', armL: 'relax', armR: 'offer' }); look(c, [0.35, 0, -1.0], SOFA_R, 30);
      prop('box', 'coraM', 'hand', 1, [0, 0.02, 0.1], { s: 0.7 });
      const r = stand('rudyP', S_([-2.3, 0, -0.8]), face([-2.3, 0, -0.8], SOFA_R), { seed: 6, ex: 'proud', armL: 'hips', armR: 'hips' }); look(r, [-2.3, 0, -0.8], SOFA_R, 30);
      const n = stand('nicaN', S_(NST), face(NST, SOFA_R), { seed: 1, ex: 'sad', armL: 'relax', armR: 'hold' }); look(n, NST, SOFA_R, 30);
      prop('bag', 'nicaN', 'hand', 1, [0, -0.12, 0.0], {});
      if (id === 'b_nica2') { n.head = [n.head[0], -6, 0]; }
      return done();
    }
    if (id === 'b_study3') {
      const n = sit('nicaN', S_(BCH), 0, SEAT, { seed: 1, ex: 'neutral', armL: 'counter', armR: [1.1, 0.1, 0.7 + 0.06 * Math.sin(f * 0.6)], lean: 0.12 }); n.head = [-18, 0, 0];
      prop('notebook', null, null, null, null, { at: S_([-2.12, 0.775, 0.78]), follow: false });
      if (f > at(3, 0.6)) { n.ex = 'proud'; n.head = [0, 0, 0]; n.armR = 'counter'; medal('nicaN'); }
      return done();
    }
    if (id.startsWith('c_')) {
      const r = sit('rudyP', S_(SOFA_L), 10, SEAT, { seed: 6, ex: 'neutral', armL: 'counter', armR: 'counter' });
      const c = sit('coraM', S_(SOFA_R), 0, SEAT, { seed: 5, ex: 'neutral', armL: 'counter', armR: PHONE }); phone('coraM', 1, 'phone2');
      const n = stand('nicaN', S_(NS4), face(NS4, [-0.95, 0, -1.45]), { seed: 1, ex: 'smile', armL: 'chest', armR: 'relax' });
      look(n, NS4, SOFA_R, 30); look(r, SOFA_L, NS4, 30); look(c, SOFA_R, NS4, 30);
      if (id === 'c_nica4') { n.ex = f > at(4, 0.5) ? 'warm' : 'smile'; n.armR = f > at(4, 0.55) ? 'open' : 'relax'; c.head = [-14, 0, 0]; r.head = [-6, 10, 0]; }
      if (id === 'c_cora5' || id === 'c_two5') { c.ex = 'stern'; c.armR = 'counter'; c.armL = f > at(5, 0.6) ? 'point' : 'counter'; rm((o) => o.p === 'phone2'); n.ex = 'sad'; }
      if (id === 'c_nica5') { n.ex = 'cry'; n.head = [-12, -10, 0]; n.armL = 'relax'; rm((o) => o.p === 'phone2'); }
      return done();
    }
    if (id === 'i_cora25') {
      const c = stand('coraM', S_([0.6, 0, -0.3]), -20, { seed: 5, ex: 'stern', armL: 'relax', armR: 'phone' }); phone('coraM');
      const j = sit('jomarJ', S_(SOFA_R), 0, SEAT, { seed: 2, ex: 'laugh', armL: 'counter', armR: 'wave' });
      const r = sit('rudyP', S_(SOFA_L), 0, SEAT, { seed: 6, ex: 'laugh', armL: 'counter', armR: 'counter' });
      if (f > at(25, 0.7)) c.ex = 'grin';
      return done();
    }
    return done();
  }

  // ---------------- YARD ----------------
  if (set === 'yard') {
    if (id === 'a_motor1') {
      const j = stand('jomarJ', Y(JY), -20, { seed: 2, ex: 'laugh', armL: 'relax', armR: 'wave' });
      const r = stand('rudyP', Y(RY), 15, { seed: 6, ex: 'proud', armL: 'hips', armR: 'point' });
      const c = stand('coraM', Y(CY), 5, { seed: 5, ex: 'laugh', armL: 'clap', armR: 'clap' }); clapA(c, 1);
      return done();
    }
    if (id.startsWith('e_')) {
      const j = stand('jomarJ', Y(JY), face(JY, NY), { seed: 2, ex: 'grin', armL: 'relax', armR: 'relax' });
      const r = stand('rudyP', Y(RY), face(RY, NY), { seed: 6, ex: 'smile', armL: 'hips', armR: 'relax' });
      const c = stand('coraM', Y(CY), face(CY, NY), { seed: 5, ex: 'smile', armL: 'relax', armR: 'relax' });
      const n = id === 'e_home9' ? walk('nicaG', A(9) - 6, at(9, 0.7), [[0.8, 0, 6.8], [0.7, 0, 4.4], NY].map(Y), { seed: 1, ex: 'smile', ry: face(NY, RY), armLw: 'relax', armRw: 'hold', armR: 'hold' }) : stand('nicaG', Y(NY), face(NY, RY), { seed: 1, ex: 'neutral', armL: 'relax', armR: 'hold' });
      medal('nicaG');
      if (id === 'e_home9') { if (f > at(9, 0.7)) { n.ex = 'shock'; look(n, NY, MOT, 30); } j.ry = -10; j.armR = 'wave'; j.ex = 'laugh'; r.ry = 30; c.ry = -10; look(r, RY, MOT, 30); }
      else { look(n, NY, RY, 30); look(r, RY, NY, 30); look(c, CY, NY, 30); look(j, JY, NY, 30); }
      if (id === 'e_nica10') { n.ex = f > at(10, 0.4) ? 'warm' : 'shy'; n.armL = f > at(10, 0.45) ? 'open' : 'relax'; }
      if (id === 'e_rudy11') { r.ex = f < at(11, 0.4) ? 'laugh' : 'stern'; r.armR = f > at(11, 0.5) ? 'open' : 'relax'; n.ex = 'sad'; }
      if (id === 'e_nica12') { n.ex = 'cry'; n.armL = f > at(12, 0.4) ? 'point' : 'relax'; r.ex = 'stern'; }
      if (id === 'e_rudy13') { r.ex = 'stern'; r.armR = f > at(13, 0.2) ? 'point' : 'hips'; j.ex = 'grin'; }
      return done();
    }
    if (id.startsWith('f_')) {
      const j = id === 'f_rain14' ? walk('jomarJ', at(14, 0.35), at(14, 0.75), [[0.6, 0, -1.7], [1.6, 0, -1.0], JW].map(Y), { seed: 2, ex: 'grin', ry: 0, armLw: 'relax', armRw: 'hold', armL: 'wipe', armR: 'wipe' }) : stand('jomarJ', Y(JW), 0, { seed: 2, ex: 'laugh', armL: 'wipe', armR: 'wipe' });
      if (id === 'f_rain14' && f < at(14, 0.35)) { j.x = Y([0.6, 0, -1.7])[0]; j.z = -1.7; }
      if (!j.moving && (id !== 'f_rain14' || f > at(14, 0.75))) { j.armR = [0.9, 0.3 + 0.15 * Math.sin(f * 0.4), 1.0]; j.armL = [0.8, 0.25 - 0.15 * Math.sin(f * 0.4), 1.0]; j.head = [-14, 0, 0]; }
      prop('sash', 'jomarJ', 'hand', 1, [0, -0.05, 0.05], {});
      if (id === 'f_jomar15') { j.ex = 'laugh'; j.head = [-2, -8, 0]; }
      if (id === 'f_rain14' || id === 'f_jomar15') return done();
      const n = stand('nicaN', Y(ND), face(ND, JW), { seed: 1, ex: 'shock', armL: 'mouth', armR: 'reach' }); look(n, ND, JW, 30);
      const c = stand('coraM', Y(CD), face(CD, ND), { seed: 5, ex: 'stern', armL: 'hips', armR: 'hips' }); look(c, CD, ND, 30);
      if (id === 'f_nica16') { n.ex = f > at(16, 0.5) ? 'cry' : 'shock'; j.ex = 'grin'; j.head = [0, -20, 0]; }
      if (id === 'f_cora17') { c.armR = f > at(17, 0.3) ? 'point' : 'hips'; n.ex = 'cry'; n.armL = 'chest'; n.armR = 'relax'; }
      return done();
    }
    if (id.startsWith('g_')) {
      const l = id === 'g_leave18' ? walk('loloA', at(18, 0.55), Bn(18) - 4, [[-2.6, 0, 4.7], LG].map(Y), { seed: 7, ex: 'sad', ry: face(LG, NG), armLw: 'relax', armRw: 'relax', stride: 0.8 }) : stand('loloA', Y(LG), face(LG, NG), { seed: 7, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (id === 'g_leave18' && f < at(18, 0.55)) rm((o) => o.c === 'loloA');
      const n = id === 'g_leave18' ? walk('nicaN', A(18) - 4, at(18, 0.7), [[0.0, 0, -1.6], [0.6, 0, 2.0], NG].map(Y), { seed: 1, ex: 'sad', ry: face(NG, LG), armLw: 'relax', armRw: 'hold', armR: 'hold' }) : stand('nicaN', Y(NG), face(NG, LG), { seed: 1, ex: 'sad', armL: 'relax', armR: 'hold' });
      prop('bag', 'nicaN', 'hand', 1, [0, -0.12, 0.0], {});
      if (!n.moving) look(n, NG, LG, 30); if (!l.moving) look(l, LG, NG, 30);
      if (id === 'g_leave18' && f > at(18, 0.7)) { n.ex = 'shock'; l.armR = 'reach'; }
      if (id === 'g_lolo19') { l.ex = 'warm'; l.armR = f > at(19, 0.3) ? 'offer' : 'reach'; if (f > at(19, 0.3)) prop('env', 'loloA', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 }); }
      if (id === 'g_nica19') { n.ex = 'cry'; n.armL = 'offer'; prop('env', 'nicaN', 'hand', -1, [0, 0.02, 0.06], { rx: 0.3 }); l.ex = 'warm'; }
      if (id === 'g_lolo20') { l.ex = 'moved'; l.armR = 'chest'; l.armL = 'reach'; n.ex = 'cry'; }
      return done();
    }
    if (id === 'l_pick32') {
      const j = stand('jomarL', Y([3.3, 0, 2.9]), -45, { seed: 2, ex: 'grin', armL: 'point', armR: 'hips' }); j.head = [0, -10, 0];
      const r = stand('rudyP', Y([-2.4, 0, 2.2]), 20, { seed: 6, ex: 'proud', armL: 'cross', armR: 'cross' });
      return done();
    }
    if (id === 'm_tow43' || id === 'm_jom43') {
      const j = stand('jomarL', Y([2.6, 0, 2.5]), -118, { seed: 2, ex: 'shock', armL: 'mouth', armR: 'reach' });
      const r = stand('rudyP', Y([3.4, 0, 1.4]), -100, { seed: 6, ex: 'sad', armL: 'relax', armR: 'relax' }); r.head = [-16, 0, 0];
      const o = stand('offc', Y([1.3, 0, 3.4]), -120, { seed: 8, ex: 'neutral', armL: 'relax', armR: 'point' }); prop('folder', 'offc', 'hand', -1, [0, -0.06, 0.05], { rx: 0.2 });
      return done();
    }
    return done();
  }

  // ---------------- STREET / STORE / WORK / ROOM ----------------
  if (set === 'street') {
    const n = sit('nicaN', T_([4.5, 0.15, -3.12]), 0, 0.46, { seed: 1, ex: 'sad', armL: 'hug', armR: 'hug', lean: 0.1 }); n.head = [-10, 0, 0];
    prop('bag', null, null, null, null, { at: T_([4.95, 0.62, -3.1]), follow: false });
    return done();
  }
  if (set === 'store') {
    if (id === 'h_sign21') return done();
    if (false) { const n = stand('nicaN', N([1.3, 0.12, 0.2]), 160, { seed: 1, ex: 'shock', armL: 'relax', armR: 'point' }); look(n, [1.3, 0, 0.2], [2.25, 0, -1.08], 30); n.head = [n.head[0], 14, 0]; return done(); }
    if (id === 'j_kusina27') {
      const n = stand('nicaC', N([0.45, 0.12, 0.4]), -10, { seed: 1, ex: 'proud', armL: 'relax', armR: 'wave' });
      const b = stand('bining', N([-0.45, 0.12, 0.35]), 10, { seed: 7, ex: 'laugh', armL: 'relax', armR: 'chest' });
      return done();
    }
    const b = stand('bining', N(BIN), face(BIN, NKA), { seed: 7, ex: 'warm', armL: 'counter', armR: 'open' }); look(b, BIN, NKA, 30);
    const n = stand('nicaN', N(NKA), face(NKA, BIN), { seed: 1, ex: 'moved', armL: 'relax', armR: 'hold' }); look(n, NKA, BIN, 30);
    prop('bag', 'nicaN', 'hand', 1, [0, -0.12, 0.0], {});
    if (f > at(22, 0.6)) { b.armR = 'point'; b.ex = 'smile'; }
    return done();
  }
  if (set === 'work') {
    const n = stand('nicaA', W_([0.05, 0, -1.1]), -90, { seed: 1, ex: 'neutral', armL: 'reach', armR: [0.9, 0.2 + 0.1 * Math.sin(f * 0.5), 1.0] }); n.head = [-10, -10, 0];
    prop('plate', 'nicaA', 'hand', 1, [0, 0.02, 0.06], { rx: 1.2 });
    return done();
  }
  if (set === 'room') {
    if (id === 'h_sablay23') return done();
    const n = sit('nicaN', R_([0.35, 0, -0.85]), 0, 0.46, { seed: 1, ex: 'neutral', armL: 'counter', armR: 'counter', lean: 0.1 });
    if (id === 'h_study23') { n.ex = 'neutral'; n.head = [-16, 0, 0]; n.armR = [1.1, 0.1, 0.7 + 0.06 * Math.sin(f * 0.6)]; prop('notebook', null, null, null, null, { at: R_([0.35, 0.745, -0.45]), follow: false }); }
    if (id === 'i_xmas24') { n.armR = PHONE; phone('nicaN'); n.ex = f > at(25, 0) ? 'sad' : 'smile'; }
    if (id === 'i_nica26') { n.ex = 'cry'; n.head = [-12, 0, 0]; n.armL = 'counter'; n.armR = 'counter'; prop('phone', null, null, null, null, { at: R_([0.2, 0.75, -0.4]), follow: false, rx: -Math.PI / 2 }); }
    return done();
  }

  // ---------------- OFFICE / COOPERATIVE ----------------
  if (set === 'office') {
    if (id === 'j_board27') return done();
    const n = sit('nicaC', O_([0, 0, -0.55]), 0, 0.49, { seed: 1, ex: 'neutral', armL: 'counter', armR: 'counter' });
    if (id === 'k_office28') { n.head = [-12, 0, 0]; if (f > at(28, 0.4)) { n.armR = PHONE; phone('nicaC'); n.head = [0, 0, 0]; } }
    if (id === 'k_nica30') { L.length = 0; const s = stand('nicaC', O_([0, 0, -0.75]), 0, { seed: 1, ex: 'shock', armL: 'mouth', armR: 'phone' }); phone('nicaC'); if (f > at(30, 0.5)) { s.ex = 'stern'; s.armL = 'hips'; } }
    return done();
  }
  if (set === 'muni') {
    if (id === 'l_loan31') return done();
    const o = stand('offc', M(CLK), 0, { seed: 8, ex: 'neutral', armL: 'counter', armR: 'counter' });
    if (id === 'k_off29') { o.armR = 'phone'; phone('offc'); o.ex = 'sad'; return done(); }
    const n = walk('nicaC', A(31) - 6, at(31, 0.12), [[2.4, 0, 1.6], NMU].map(M), { seed: 1, ex: 'stern', ry: face(NMU, CLK), armLw: 'relax', armRw: 'relax' });
    look(o, CLK, [n.x - X.muni, 0, n.z], 30); if (!n.moving) look(n, NMU, CLK, 30);
    return done();
  }

  // ---------------- LOLO'S 85th ----------------
  if (set === 'recep') {
    GUESTS.forEach(([c, t, k], i) => { const p = seatAt(TABLES[t], k), o = sit(c, P(p), face(p, [TABLES[t][0], 0, TABLES[t][1]]), 0.46, { seed: 20 + i, ex: 'smile', armL: 'counter', armR: 'counter' }); look(o, p, RS, 50); });
    const lo = sit('loloA', P(LOLOS), 0, 0.46, { seed: 7, ex: 'neutral', armL: 'counter', armR: 'counter' });
    const co = sit('coraM', P(CORAS), 0, 0.46, { seed: 5, ex: 'smile', armL: 'counter', armR: 'counter' });
    const r = stand('rudyP', P(RS), -15, { seed: 6, ex: 'proud', armL: 'relax', armR: 'phone' }); prop('mic', 'rudyP', 'hand', 1, [0, 0.03, 0.03], { rx: -0.5 });
    const jm = sit('jomarL', P(JSEAT), face(JSEAT, TCEN), 0.46, { seed: 2, ex: 'grin', armL: 'counter', armR: 'counter' }); look(jm, JSEAT, RS, 40);
    const nicaAt = id === 'm_walk37' ? 'walk' : (f >= A(37) ? 'stage' : 'seat');
    let n;
    if (nicaAt === 'seat') { n = sit('nicaC', P(NSEAT), face(NSEAT, TCEN), 0.46, { seed: 1, ex: 'neutral', armL: 'counter', armR: 'counter' }); look(n, NSEAT, RS, 40); }
    else if (nicaAt === 'walk') { n = walk('nicaC', A(37) + 6, at(37, 0.42), [NSEAT, [1.4, 0, -0.4], [1.5, 0, -2.6], [0.8, 0, -3.4], NP].map(P), { seed: 1, ex: 'stern', ry: face(NP, LOLOS), armLw: 'relax', armRw: 'hold', armR: 'offer' }); prop('photo', 'nicaC', 'hand', 1, [0, 0.02, 0.06], { rx: 0.4 }); }
    else { n = stand('nicaC', P(NP), face(NP, LOLOS), { seed: 1, ex: 'stern', armL: 'relax', armR: 'relax' }); look(n, NP, LOLOS, 30); }
    look(lo, LOLOS, n.moving ? [n.x - X.recep, 0, n.z] : RS, 35); look(co, CORAS, RS, 35);
    if (id === 'm_party33') { r.armR = 'wave'; rm((o) => o.p === 'mic'); }
    if (id === 'm_rudy34') { r.ex = f > at(34, 0.55) ? 'proud' : 'grin'; r.armL = f > at(34, 0.45) ? 'chest' : 'open'; }
    if (id === 'm_clap35') L.forEach((o) => { if (o.c && o.mode === 'sit' && o.c !== 'nicaC' && o.c !== 'loloA') { clapA(o, o.seed); o.ex = 'laugh'; } });
    if (id === 'm_rudy36') { r.ex = f > at(36, 0.5) ? 'grin' : 'proud'; r.armL = f > at(36, 0.3) ? 'point' : 'relax'; r.ry = -35; }
    if (id === 'm_nica36') { n.ex = 'stern'; n.head = [n.head[0], -6, 0]; }
    if (f >= A(37) && !n.moving) { lo.ex = 'shock'; prop('photo', 'loloA', 'hand', 1, [0, 0.02, 0.06], { rx: 0.4 }); lo.armR = 'hold'; r.ex = 'shock'; r.armR = 'relax'; rm((o) => o.p === 'mic'); }
    if (id === 'm_lolo38' || id === 'm_lolo39' || id === 'm_rudy39' || id === 'm_jomar40' || id.startsWith('m_nica4') || id === 'm_par44') {
      rm((o) => o.c === 'loloA'); const l2 = stand('loloA', P([LOLOS[0], 0.3, -5.12]), 0, { seed: 7, ex: 'stern', armL: 'relax', armR: 'hold' }); look(l2, LOLOS, RS, 14);
      if (id === 'm_lolo39') { l2.ex = 'stern'; l2.armL = f > at(39, 0.3) ? 'point' : 'relax'; }
      if (id === 'm_rudy39') { r.ex = 'shock'; r.armL = 'chest'; r.head = [r.head[0] - 10, -10, 0]; }
      if (id === 'm_jomar40' || id === 'm_nica41' || id === 'm_nica42') { rm((o) => o.c === 'jomarL'); const jp = [JSEAT[0] - 0.1, 0, JSEAT[2] + 0.2]; const j2 = stand('jomarL', P(jp), face(jp, NP), { seed: 2, ex: 'stern', armL: 'relax', armR: 'point' }); look(j2, jp, NP, 30); n.ry = face(NP, jp); look(n, NP, jp, 30);
        if (id !== 'm_jomar40') { j2.ex = 'shock'; j2.armR = 'relax'; n.ex = id === 'm_nica42' ? 'stern' : 'neutral'; n.armR = f % 80 < 40 ? 'open' : 'count'; } }
      if (id !== 'm_lolo38' && id !== 'm_lolo39' && id !== 'm_rudy39') { rm((o) => o.c === 'coraM'); const cp = id === 'm_par44' || id === 'm_nica44' ? [2.55, 0.3, -4.45] : [-1.2, 0.3, -4.55]; const c2 = stand('coraM', P(cp), id === 'm_par44' || id === 'm_nica44' ? -30 : 20, { seed: 5, ex: 'shock', armL: 'chest', armR: 'relax' }); look(c2, cp, NP, 40); if (id === 'm_nica44' || id === 'm_par44') { c2.ex = 'sad'; c2.head = [-16, 0, 0]; } }
      if (id === 'm_nica44' || id === 'm_par44') { r.ex = 'sad'; r.head = [-16, 0, 0]; r.ry = -40; n.ry = face(NP, RS); look(n, NP, RS, 30); n.ex = 'moved'; }
    }
    return done();
  }
  return done();
};
