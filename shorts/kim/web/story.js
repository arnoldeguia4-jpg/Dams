// "Puro Lalaki ang Barkada": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
// Faces stay clear: big cards are full-screen inserts, chips in the top band; close-up cameras sit on the open side between the two rows.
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
const S_ = (p) => [X.sala + p[0], p[1], p[2]];   // family sala (sofa z -1.45 facing +z)
const Hh = (p) => [X.hall + p[0], p[1], p[2]];   // university hall (stage top y 1.07; chairs face -z)
const Y = (p) => [X.yard + p[0], p[1], p[2]];    // old house in Purok Tres: house front z -2.0, gate z 5.6
const N = (p) => [X.store + p[0], p[1], p[2]];   // karinderya sa kanto (counter z -1.55, study table z 1.25, grill x 2.6)
const O_ = (p) => [X.office + p[0], p[1], p[2]]; // Kim's construction office
const T_ = (p) => [X.street + p[0], p[1], p[2]]; // town street
const K_ = (p) => [X.cls + p[0], p[1], p[2]];    // engineering classroom (desks face -z, board z -2.7)

// ----- places -----
const SOFA_L = [-1.45, 0, -1.45], SOFA_R = [-0.45, 0, -1.45], SEAT = 0.47, BCH = [-2.15, 0, 0.38];
const ST = 1.07, KSTG = [0.9, ST, -6.0];
// yard (the flash-forward and the ending): Kim + barkada in row A, the detractors in row B
const K0 = [0.8, 0, 3.5], BOG = [-0.05, 0, 3.65], MIG = [1.65, 0, 3.65], DOD = [-1.0, 0, 4.2], JEP = [2.6, 0, 4.2];
const KUY = [-0.1, 0, 1.35], TIT = [0.65, 0, 1.3], LUD = [1.4, 0, 1.35], NAN = [2.15, 0, 1.15], NANF = [1.6, 0, 2.4], LUC = [3.4, 0, 2.8], DOOR = [0.6, 0, -1.7];
// kanto by day
const KK = [2.6, 0, 1.1], BG = [1.85, 0, 0.95], MG = [3.35, 0, 0.95], DG = [1.4, 0, 0.5], JG = [3.8, 0, 0.5], LK = [-1.0, 0, 0.6], NJ = [-0.2, 0, 1.15];
// the study table at night (benches z 0.53 facing +z and z 1.97 facing -z)
const KT = [0, 0, 0.53], BT = [-0.6, 0, 0.53], MT = [0.6, 0, 0.53], DT = [-0.75, 0, 1.97], JT = [0.75, 0, 1.97];
// sala
const ND9 = [0.1, 0, 0.3], KD9 = [1.2, 0, 0.9], KF = [0.6, 0, 0.2], KJ = [0.3, 0, -0.2];
// yard (gossip, motor sale, the gate)
const LUD8 = [0.9, 0, 4.2], NAN8 = [0.6, 0, 2.6], MOT = [1.4, 0, 0.4];
// classroom seats
const KC = [-0.7, 0, 0.08], BC = [0.7, 0, 0.08];

// ===== shots =====
// 1-5 flash-forward: the black SUV, Kim and four men; the people who doubted her now praise her
SH('a_arr1', 0, 'yard', 'day', [C(0, Y([4.2, 1.45, 6.4]), Y([-2.5, 0.95, 7.6]), 46), C(at(1, 0.4), Y([4.0, 1.45, 6.2]), Y([0.0, 1.0, 7.4]), 46), C(at(1, 0.7), Y([3.8, 1.5, 6.0]), Y([0.8, 1.1, 6.2]), 44)]);
TKS('a_walk1', at(1, 0.71), 'yard', 'day', 'kimB', 165, 1.5, 1.1, { dy: -0.12, up: -0.2, fov: 40 });
TKS('a_lud2', A(2) - 6, 'yard', 'day', 'luding', -110, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('a_tito3', A(3) - 6, 'yard', 'day', 'titoB', -22, 1.1, 0.95, { dy: -0.05, fov: 34 });
TKS('a_nan4', A(4) - 4, 'yard', 'day', 'nanayL', -5, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('a_kim4', at(4, 0.72), 'yard', 'day', 'kimB', -150, 1.0, 0.92, { dy: -0.05, fov: 33 });
TKS('a_kim5', A(5) - 8, 'yard', 'day', 'kimB', 160, 0.98, 0.72, { dy: -0.05, fov: 33, fx: { sat: 0.75, vig: 0.55 } });
// 6-7 ten years earlier: Kim, 16, with her barkada at the kanto
SH('b_kanto6', A(6) - 10, 'store', 'day', [C(A(6) - 10, N([2.6, 1.6, 6.0]), N([2.6, 1.05, 0.8]), 50), C(at(6, 0.36), N([2.6, 1.5, 4.8]), N([2.6, 1.1, 0.8]), 46)], { lampK: 0.5 });
TKS('b_kim6', at(6, 0.37), 'store', 'day', 'kimT', -25, 1.1, 0.95, { dy: -0.05, fov: 33, lampK: 0.5 });
SH('b_boys6', at(6, 0.7), 'store', 'day', [C(at(6, 0.7), N([0.9, 1.45, 3.4]), N([1.8, 1.15, 0.8]), 40), C(Bn(6) + 4, N([4.3, 1.45, 3.4]), N([3.5, 1.15, 0.8]), 40)], { lampK: 0.5 });
SH('b_lud7', A(7) - 6, 'store', 'day', [C(A(7) - 6, N([-0.6, 1.45, 5.6]), N([1.6, 1.15, 1.0]), 42), C(Bn(7) + 6, N([-0.5, 1.45, 5.3]), N([1.2, 1.2, 1.6]), 40)], { lampK: 0.5 });
// 8 gossip at the gate
SH('c_yard8', A(8) - 10, 'yard', 'day', [C(A(8) - 10, Y([4.6, 1.6, 0.6]), Y([0.75, 1.1, 3.4]), 44)]);
TKS('c_lud8', at(8, 0.22), 'yard', 'day', 'luding', -140, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('c_nan8', at(8, 0.84), 'yard', 'day', 'nanayD', 40, 1.0, 0.92, { dy: -0.05, fov: 33 });
// 9-12 the scolding in the sala
SH('d_sala9', A(9) - 10, 'sala', 'day', [C(A(9) - 10, S_([0.65, 1.55, 3.8]), S_([0.65, 1.1, 0.5]), 50), C(at(9, 0.28), S_([0.65, 1.5, 3.4]), S_([0.65, 1.1, 0.5]), 48)]);
TKS('d_nan9', at(9, 0.3), 'sala', 'day', 'nanayD', 26, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('d_kim10', A(10) - 4, 'sala', 'day', 'kimT', -83, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('d_kuya11', A(11) - 4, 'sala', 'day', 'kuyaT', 0, 1.0, 0.9, { dy: -0.05, fov: 33 });
SH('d_alone12', A(12) - 8, 'sala', 'day', [C(A(12) - 8, S_([-0.6, 2.2, 2.8]), S_([1.1, 0.95, 0.7]), 44), C(Bn(12) + 10, S_([-0.8, 2.5, 3.2]), S_([1.1, 0.9, 0.7]), 46)], { fx: { sat: 0.85, vig: 0.5 } });
// 13 the dream: a bridge over the river
SH('e_study13', A(13) - 10, 'sala', 'home', [C(A(13) - 10, S_([-2.1, 1.45, 2.9]), S_([-2.15, 1.0, 0.5]), 42), C(at(13, 0.45), S_([-2.1, 1.38, 2.3]), S_([-2.15, 1.0, 0.5]), 38)], { night: true, lampK: 1.0 });
// 14-16 she passed engineering
SH('f_wide14', A(14) - 8, 'sala', 'day', [C(A(14) - 8, S_([1.2, 1.55, 3.2]), S_([0.0, 1.0, -0.6]), 46)]);
TKS('f_kim14', at(14, 0.42), 'sala', 'day', 'kimT', -100, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('f_nan15', A(15) - 4, 'sala', 'day', 'nanayD', 0, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('f_tito16', A(16) - 4, 'sala', 'day', 'titoB', -5, 1.0, 0.88, { dy: -0.05, fov: 33 });
TKS('f_kim16', at(16, 0.8), 'sala', 'day', 'kimT', -100, 0.95, 0.88, { dy: -0.05, fov: 33, fx: { vig: 0.5 } });
// 17 she does not give up
TKS('g_gate17', A(17) - 6, 'yard', 'dawn', 'kimT', 55, 1.15, 0.95, { dy: -0.05, fov: 34, fx: { warm: 0.3 } });
// 18-21 college: the only girl among thirty; night study at the karinderya; they walk her home
SH('h_cls18', A(18) - 10, 'cls', 'hosp', [C(A(18) - 10, K_([0.9, 2.0, -2.3]), K_([-0.4, 0.7, 0.8]), 50), C(at(18, 0.6), K_([0.5, 1.85, -2.0]), K_([-0.5, 0.75, 0.5]), 44)], { lampK: 0.8 });
TKS('h_bogs19', A(19) - 4, 'cls', 'hosp', 'bogsT', -150, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.8 });
TKS('h_kim20', A(20) - 4, 'cls', 'hosp', 'kimC', 150, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.8 });
SH('i_tab21', A(21) - 10, 'store', 'night', [C(A(21) - 10, N([0, 1.95, 4.8]), N([0, 0.95, 1.0]), 44), C(at(21, 0.55), N([0, 1.75, 3.9]), N([0, 0.95, 1.0]), 42)], { night: true, lampK: 1.2 });
SH('i_walk21', at(21, 0.56), 'store', 'mktN', [C(at(21, 0.56), N([3.6, 1.5, 5.0]), N([0.2, 1.1, 2.9]), 44), C(Bn(21) + 10, N([3.8, 1.5, 5.2]), N([1.4, 1.1, 2.9]), 42)], { night: true, lampK: 1.2 });
// 22-23 Nanay loses her job
SH('j_sala22', A(22) - 10, 'sala', 'home', [C(A(22) - 10, S_([0.9, 1.55, 2.9]), S_([-0.55, 1.0, -0.8]), 46), C(Bn(22), S_([0.7, 1.5, 2.5]), S_([-0.55, 1.0, -0.8]), 44)], { night: true });
TKS('j_nan23', A(23) - 4, 'sala', 'home', 'nanayD', 10, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('j_kim23', at(23, 0.84), 'sala', 'home', 'kimC', -95, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, fx: { vig: 0.5 } });
// 24-27 "Hindi pwede": the envelope
SH('k_tab24', A(24) - 8, 'store', 'night', [C(A(24) - 8, N([0, 1.7, 3.9]), N([0, 0.95, 0.8]), 42)], { night: true, lampK: 1.2 });
TKS('k_kim24', at(24, 0.3), 'store', 'night', 'kimC', 0, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, lampK: 1.2 });
TKS('k_migs25', A(25) - 4, 'store', 'night', 'migsT', -15, 1.0, 0.9, { dy: -0.05, fov: 33, night: true, lampK: 1.2 });
TKS('l_env26', A(26) - 8, 'sala', 'day', 'kimC', 10, 1.0, 0.85, { dy: -0.08, fov: 34 });
SH('l_motor26', at(26, 0.37), 'yard', 'day', [C(at(26, 0.37), Y([1.55, 1.6, 5.4]), Y([1.55, 1.3, 1.5]), 40), C(at(26, 0.53), Y([1.6, 1.55, 5.0]), Y([1.55, 1.3, 1.5]), 38)]);
TKS('l_migs26', at(26, 0.54), 'street', 'day', 'migsT', 50, 1.3, 1.1, { dy: -0.1, fov: 36 });
TKS('l_water26', at(26, 0.76), 'store', 'day', 'dodongT', 45, 1.45, 1.25, { dy: -0.1, fov: 38, lampK: 0.5 });
TKS('k_bogs27', A(27) - 4, 'store', 'night', 'bogsT', 15, 1.0, 0.9, { dy: -0.05, fov: 33, night: true, lampK: 1.2 });
TKS('k_kim27', at(27, 0.82), 'store', 'night', 'kimC', 0, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, lampK: 1.2, fx: { warm: 0.25 } });
// 28-31 cum laude; no family in the audience; four men cheering loudest
SH('m_stage28', A(28) - 10, 'hall', 'hall', [C(A(28) - 10, Hh([0.9, 2.25, -2.9]), Hh([0.9, 2.6, -6.0]), 40), C(Bn(28), Hh([0.9, 2.3, -3.5]), Hh([0.9, 2.6, -6.0]), 36)]);
SH('m_crowd29', A(29) - 6, 'hall', 'hall', [C(A(29) - 6, Hh([0.9, 2.3, -4.6]), Hh([0.9, 1.0, -1.0]), 46), C(Bn(29), Hh([0.9, 2.1, -3.8]), Hh([0.9, 1.25, -0.2]), 42)]);
TKS('m_migs30', A(30) - 4, 'hall', 'hall', 'migsT', 205, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('m_kim30', at(30, 0.62), 'hall', 'hall', 'kimG', 25, 1.0, 0.9, { dy: -0.05, fov: 33, fx: { warm: 0.25 } });
TKS('m_lud31', A(31) - 4, 'store', 'day', 'luding', 25, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.5 });
// 32 board exam: top 7
SH('n_top32', A(32) - 6, 'store', 'day', [C(A(32) - 6, N([2.6, 1.55, 4.8]), N([2.6, 1.15, 0.8]), 46), C(Bn(32) + 10, N([2.6, 1.5, 4.0]), N([2.6, 1.2, 0.8]), 44)], { lampK: 0.5, kicks: [[A(32) + 40, 0.02]] });
// 33-34 five years later: her own company; the bridge
SH('o_desk33', A(33) - 10, 'office', 'hosp', [C(A(33) - 10, O_([-0.9, 1.5, 1.9]), O_([0.0, 1.05, -0.5]), 42), C(at(33, 0.55), O_([-0.7, 1.45, 1.6]), O_([0.0, 1.05, -0.5]), 40)], { lampK: 1.0 });
SH('o_team33', at(33, 0.56), 'office', 'hosp', [C(at(33, 0.56), O_([0, 1.5, 5.0]), O_([0, 1.15, 0.7]), 46), C(Bn(34) + 10, O_([0, 1.48, 4.4]), O_([0, 1.15, 0.7]), 46)], { lampK: 1.0 });
// 35-50 now: the line of people who once mocked her
SH('p_wide35', A(35) - 10, 'yard', 'day', [C(A(35) - 10, Y([0.9, 3.1, -0.5]), Y([0.9, 1.0, 3.6]), 52), C(Bn(35), Y([0.9, 2.9, -0.2]), Y([0.9, 1.05, 3.6]), 50)]);
TKS('p_tito36', A(36) - 4, 'yard', 'day', 'titoB', -22, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('p_lud37', A(37) - 4, 'yard', 'day', 'luding', 10, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('p_kuya38', A(38) - 4, 'yard', 'day', 'kuyaO', 0, 1.0, 0.88, { dy: -0.05, fov: 33 });
TKS('p_kim39', A(39) - 4, 'yard', 'day', 'kimB', -150, 1.0, 0.86, { dy: -0.05, fov: 33, kicks: [[at(39, 0.3), 0.015]] });
SH('p_sil40', at(39, 0.97), 'yard', 'day', [C(at(39, 0.97), Y([1.0, 3.2, 5.2]), Y([1.0, 0.95, 1.2]), 58), C(Bn(40) + 10, Y([1.0, 3.0, 5.0]), Y([1.0, 1.0, 1.2]), 56)], { fx: { sat: 0.9 } });
TKS('p_kim41', A(41) - 4, 'yard', 'day', 'kimB', -150, 0.95, 0.88, { dy: -0.05, fov: 33 });
TKS('p_tito42', A(42) - 3, 'yard', 'day', 'titoB', 25, 1.0, 0.9, { dy: -0.05, fov: 33, kicks: [[A(42) + 3, 0.015]] });
TKS('p_bogs43', A(43) - 4, 'yard', 'day', 'bogsE', 185, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('p_kim44', A(44) - 4, 'yard', 'day', 'kimB', 140, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('p_migs45', A(45) - 4, 'yard', 'day', 'migsE', -165, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('p_lud45', at(45, 0.84), 'yard', 'day', 'luding', 30, 0.95, 0.88, { dy: -0.05, fov: 33 });
TKS('p_kim46', A(46) - 4, 'yard', 'day', 'kimB', -160, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('p_kuya47', A(47) - 3, 'yard', 'day', 'kuyaO', 45, 0.95, 0.85, { dy: -0.05, fov: 33 });
TKS('p_kim48', A(48) - 4, 'yard', 'day', 'kimB', 160, 1.0, 0.9, { dy: -0.05, fov: 33, fx: { warm: 0.2 } });
TKS('p_nan49', A(49) - 4, 'yard', 'day', 'nanayL', -65, 1.0, 0.88, { dy: -0.05, fov: 33, fx: { warm: 0.25 } });
TKS('p_kim50', A(50) - 4, 'yard', 'day', 'kimB', 160, 0.95, 0.85, { dy: -0.05, fov: 33, fx: { warm: 0.3 } });
SH('p_end50', at(50, 0.9), 'yard', 'day', [C(at(50, 0.9), Y([3.6, 2.4, 2.2]), Y([1.2, 1.1, 2.9]), 46), C(A(51) - 11, Y([4.2, 3.0, 2.0]), Y([1.2, 1.0, 2.9]), 50)], { fx: { warm: 0.3 } });
// 51-53 that night at the old karinderya
SH('q_tab51', A(51) - 10, 'store', 'night', [C(A(51) - 10, N([0, 2.1, 5.4]), N([0, 0.95, 1.1]), 44), C(Bn(51), N([0, 1.8, 4.0]), N([0, 0.95, 1.0]), 42)], { night: true, lampK: 1.2, fx: { warm: 0.25 } });
TKS('q_bogs52', A(52) - 4, 'store', 'night', 'bogsE', 15, 1.0, 0.9, { dy: -0.05, fov: 33, night: true, lampK: 1.2, fx: { warm: 0.25 } });
TKS('q_kim53', A(53) - 4, 'store', 'night', 'kimB', -5, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, lampK: 1.2, fx: { warm: 0.3 } });
SH('q_end53', Bn(53) - 6, 'store', 'night', [C(Bn(53) - 6, N([0, 1.6, 3.4]), N([0, 1.0, 1.0]), 42), C(TOTAL, N([0, 2.6, 7.0]), N([0, 1.0, 1.0]), 46)], { night: true, lampK: 1.2, fx: { warm: 0.3 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(6) - 10, 'iris'], [A(8) - 10, 'whip'], [A(9) - 10, 'whip'], [A(13) - 10, 'iris'], [A(14) - 8, 'whip'], [A(17) - 6, 'whip'], [A(18) - 10, 'zoom'], [A(21) - 10, 'iris'],
  [A(22) - 10, 'iris'], [A(24) - 8, 'whip'], [at(26, 0.37), 'whip'], [at(26, 0.54), 'whip'], [at(26, 0.76), 'whip'], [A(28) - 10, 'zoom'], [A(31) - 4, 'whip'], [A(32) - 6, 'whip'], [A(33) - 10, 'zoom'], [A(35) - 10, 'zoom'], [A(51) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text at the very start or at the end) =====
export const OVERLAYS = [
  { a: A(6) - 6, b: at(6, 0.3), k: 'chip', text: 'SAMPUNG TAON ANG NAKARAAN', col: '#ffd88a', y: 300 },
  { a: at(13, 0.42), b: Bn(13) + 8, k: 'bridge', style: 'sketch' },
  { a: A(18) - 6, b: at(18, 0.5), k: 'chip', text: 'CIVIL ENGINEERING', col: '#a8c8ff', y: 300 },
  { a: A(22) - 6, b: at(22, 0.9), k: 'chip', text: 'IKATLONG TAON', col: '#ffd88a', y: 300 },
  { a: at(26, 0.12), b: at(26, 0.36), k: 'chip', text: '₱18,000', col: '#7ae07a', y: 300 },
  { a: at(28, 0.3), b: Bn(28) + 6, k: 'chip', text: 'CUM LAUDE', col: '#f2c230', y: 300 },
  { a: A(32) + 6, b: Bn(32) + 6, k: 'chip', text: 'TOP 7 - CE BOARD EXAM', col: '#7ae07a', y: 300 },
  { a: A(33) - 6, b: at(33, 0.45), k: 'chip', text: 'MAKALIPAS ANG LIMANG TAON', col: '#ffd88a', y: 300 },
  { a: A(34) - 4, b: Bn(34) + 10, k: 'bridge' },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = !!S.night || S.light === 'night' || S.light === 'street';
  const yard = S.set === 'yard';
  const arrive = ss(win(f, 0, at(1, 0.33)));
  const car = yard && (id.startsWith('a_') || id.startsWith('p_')) ? [lerp(-14, -1.6, id === 'a_arr1' ? arrive : 1), 7.6, 0] : null;
  return { rain: 0, rainX: X.yard, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: S.set === 'office', cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: !night, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: false, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, kakanin: false, school: false, trikeY: null,
    motorY: id === 'l_motor26' ? [MOT[0], MOT[2], 90] : null, motorBow: false, mud: false, pickY: null, kusina: false, sablayRoom: false,
    kimTab: S.set === 'store' && night,
    night, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: id === 'e_study13' ? 'empty' : null, toyBox: false, rec: false, carY: car,
    lampK: S.lampK ?? (yard ? (night ? 0.8 : 0.0) : night ? 1.25 : 0.7) }; };

// ===== actors =====
const SPK = { 2: 'luding', 3: 'titoB', 4: 'nanayL', 8: 'luding', 9: 'nanayD', 10: 'kimT', 11: 'kuyaT', 14: 'kimT', 15: 'nanayD', 16: 'titoB', 19: 'bogsT', 20: 'kimC', 23: 'nanayD', 24: 'kimC', 25: 'migsT',
  27: 'bogsT', 30: 'migsT', 31: 'luding', 36: 'titoB', 37: 'luding', 38: 'kuyaO', 39: 'kimB', 41: 'kimB', 42: 'titoB', 43: 'bogsE', 44: 'kimB', 45: 'migsE', 46: 'kimB', 47: 'kuyaO', 48: 'kimB', 49: 'nanayL', 50: 'kimB',
  52: 'bogsE', 53: 'kimB' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PHONE = [0.95, 0.12, 1.65];
const MEDAL_ON = [0, -0.27, 0.12];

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
  const clapA = (o, s = 0) => { const k = 0.5 + 0.5 * Math.sin(f * 0.9 + s); o.armL = [1.0, 0.25 - 0.2 * k, 1.2]; o.armR = [1.0, 0.25 - 0.2 * k, 1.2]; return o; };
  const cheer = (o, s = 0) => { const k = Math.sin(f * 0.5 + s); o.armL = [2.6 + 0.2 * k, 0.2, 0.3]; o.armR = [2.6 - 0.2 * k, -0.2, 0.3]; o.ex = 'laugh'; return o; };
  const bob = (o, s = 0, a = 0.03) => { o.y = (o.y || 0) + a * Math.max(0, Math.sin(f * 0.45 + s)); return o; };

  // ---------------- YARD ----------------
  if (set === 'yard') {
    if (id.startsWith('a_') || id.startsWith('p_')) {
      const cold = id.startsWith('a_');
      const P0 = (x0) => [[x0, 0, 8.4], [0.75, 0, 6.8], [0.78, 0, 5.6]];
      const crew = [['kimB', K0, 0.4, 117, 262, 1], ['bogsE', BOG, 0.0, 135, 285, 2], ['migsE', MIG, 0.9, 153, 305, 3], ['dodongE', DOD, -0.3, 171, 325, 4], ['jepoyE', JEP, 1.2, 189, 345, 5]];
      const A_ = {};
      for (const [c, p, x0, f0, f1, s] of crew) {
        if (cold && f < 112) continue;
        const ry = face(p, TIT);
        A_[c] = cold ? walk(c, f0, f1, [...P0(x0), p].map(Y), { seed: s, ex: c === 'kimB' ? 'neutral' : 'smile', ry, armLw: 'relax', armRw: 'relax', armL: c === 'kimB' ? 'relax' : 'hips', armR: c === 'kimB' ? 'relax' : 'relax' })
          : stand(c, Y(p), ry, { seed: s, ex: c === 'kimB' ? 'neutral' : 'smile', armL: c === 'kimB' ? 'relax' : 'hips', armR: 'relax' });
        if (!A_[c].moving) look(A_[c], p, TIT, 30);
      }
      const k = A_.kimB, bo = A_.bogsE, mi = A_.migsE;
      // the detractors
      const ti = cold ? (f < A(3) - 40 ? null : walk('titoB', A(3) - 40, at(3, 0.3), [DOOR, TIT].map(Y), { seed: 6, ex: 'laugh', ry: face(TIT, K0), armLw: 'relax', armRw: 'relax', armL: 'open', armR: 'open', stride: 0.95 }))
        : stand('titoB', Y(TIT), face(TIT, K0), { seed: 6, ex: 'grin', armL: 'relax', armR: 'relax' });
      const lu = cold ? stand('luding', Y(LUC), face(LUC, K0), { seed: 7, ex: 'stern', armL: 'mouth', armR: 'hips' })
        : id === 'p_wide35' ? walk('luding', A(35) + 4, at(35, 0.7), [LUC, [2.4, 0, 1.9], LUD].map(Y), { seed: 7, ex: 'shy', ry: face(LUD, K0), armLw: 'relax', armRw: 'relax', armL: 'relax', armR: 'chest', stride: 0.85 })
        : stand('luding', Y(LUD), face(LUD, K0), { seed: 7, ex: 'shy', armL: 'relax', armR: 'chest' });
      const ku = stand(cold ? 'kuyaO' : 'kuyaO', Y(KUY), face(KUY, K0), { seed: 8, ex: cold ? 'grin' : 'shy', armL: 'relax', armR: cold ? 'wave' : 'relax' });
      const nanW = !cold && f >= at(48, 0.1);
      const na = nanW ? walk('nanayL', at(48, 0.1), at(48, 0.42), [NAN, NANF].map(Y), { seed: 9, ex: 'sad', ry: face(NANF, K0), armLw: 'relax', armRw: 'relax', stride: 0.8 })
        : stand('nanayL', Y(NAN), face(NAN, K0), { seed: 9, ex: cold ? 'laugh' : 'sad', armL: cold ? 'reach' : 'chest', armR: cold ? 'reach' : 'relax' });
      const nP = nanW ? NANF : NAN;
      if (ti && !ti.moving) look(ti, TIT, K0, 30); if (!lu.moving) look(lu, cold ? LUC : LUD, cold ? NAN : K0, 40); look(ku, KUY, K0, 30); if (!na.moving) look(na, nP, K0, 30);
      if (cold) {
        if (k && !k.moving) { k.ex = f > A(4) ? 'neutral' : 'neutral'; }
        if (id === 'a_lud2') { lu.ex = f > at(2, 0.5) ? 'grin' : 'stern'; }
        if (ti && f >= A(3) && f <= Bn(3) + 20) { ti.ex = 'laugh'; if (!ti.moving) { ti.armL = 'open'; ti.armR = f > at(3, 0.6) ? 'chest' : 'open'; } }
        if (f >= A(4) - 6) { na.ex = 'laugh'; na.armL = 'reach'; na.armR = 'reach'; }
        if (id === 'a_kim4' || id === 'a_kim5') { k.ex = 'neutral'; k.head = [k.head[0], -4, 0]; ti && (ti.ex = 'grin'); }
        return done();
      }
      // ---- now: the line of people asking for help ----
      if (id === 'p_wide35' || id === 'p_tito36') { ti.ex = 'grin'; ti.armL = 'chest'; ti.armR = f > at(36, 0.4) ? 'open' : 'relax'; }
      if (id === 'p_lud37') { lu.ex = 'sad'; lu.armR = 'chest'; lu.armL = f > at(37, 0.5) ? 'open' : 'relax'; }
      if (id === 'p_kuya38') { ku.ex = 'shy'; ku.armR = 'relax'; ku.armL = 'face'; ku.head = [ku.head[0], -6, 0]; }
      if (id === 'p_kim39') { k.ex = f > at(39, 0.3) ? 'stern' : 'neutral'; k.armR = f > at(39, 0.45) ? 'open' : 'relax'; }
      if (f >= at(39, 0.35) && f < A(41)) { ti.ex = 'shock'; ti.armL = 'mouth'; lu.ex = 'shock'; ku.ex = 'sad'; na.ex = 'sad'; ku.head = [ku.head[0], -12, 0]; na.head = [na.head[0], -10, 0]; }
      if (id === 'p_kim41') { k.ex = f > at(41, 0.2) ? 'warm' : 'neutral'; k.armR = f > at(41, 0.5) ? 'point' : 'open'; ti.ex = 'smile'; }
      if (id === 'p_tito42') { ti.ex = 'shock'; ti.armL = 'mouth'; ti.armR = 'relax'; look(ti, TIT, BOG, 40); }
      if (id === 'p_bogs43') { bo.ex = f > at(43, 0.5) ? 'grin' : 'smile'; bo.armL = 'hips'; bo.armR = f > at(43, 0.4) ? 'chest' : 'relax'; look(bo, BOG, TIT, 30); ti.ex = 'shock'; look(ti, TIT, BOG, 40); }
      if (id === 'p_kim44') { k.ry = face(K0, LUD); look(k, K0, LUD, 30); k.ex = 'warm'; k.armR = f > at(44, 0.45) ? 'point' : 'open'; }
      if (id === 'p_migs45' || id === 'p_lud45') { mi.ry = face(MIG, LUD); look(mi, MIG, LUD, 30); mi.ex = 'grin'; mi.armR = 'chest'; mi.armL = 'hips'; lu.ry = face(LUD, MIG); look(lu, LUD, MIG, 30); lu.ex = id === 'p_lud45' ? 'shy' : 'shock'; lu.armL = 'mouth'; }
      if (id === 'p_kim46' || id === 'p_kuya47') { k.ry = face(K0, KUY); look(k, K0, KUY, 30); k.ex = 'warm'; k.armR = id === 'p_kim46' && f > at(46, 0.4) ? 'open' : 'relax'; }
      if (id === 'p_kuya47') { ku.ex = 'moved'; ku.armL = 'chest'; ku.armR = 'relax'; ku.head = [ku.head[0], -4, 0]; }
      if (f >= A(48) - 4) { k.ry = face(K0, nP); look(k, K0, nP, 30); if (!na.moving) look(na, nP, K0, 30); }
      if (id === 'p_kim48') { k.ex = 'moved'; if (f > at(48, 0.15)) { k.armR = 'offer'; prop('key', 'kimB', 'hand', 1, [0, 0.02, 0.06], {}); } }
      if (id === 'p_nan49') { na.ex = f > at(49, 0.3) ? 'cry' : 'moved'; na.armR = 'hold'; na.armL = 'chest'; prop('key', 'nanayL', 'hand', 1, [0, 0.02, 0.06], {}); k.ex = 'moved'; }
      if (id === 'p_kim50' || id === 'p_end50') { k.ex = f > at(50, 0.4) ? 'warm' : 'moved'; k.armR = 'reach'; na.ex = 'moved'; na.armL = 'reach'; na.armR = 'hold'; prop('key', 'nanayL', 'hand', 1, [0, 0.02, 0.06], {}); }
      if (id === 'p_end50') { bo.ex = 'smile'; mi.ex = 'smile'; ti.ex = 'smile'; lu.ex = 'smile'; ku.ex = 'smile'; }
      return done();
    }
    if (id.startsWith('c_')) {
      const lu = stand('luding', Y(LUD8), face(LUD8, NAN8), { seed: 7, ex: 'stern', armL: 'mouth', armR: 'relax' }); look(lu, LUD8, NAN8, 30);
      const na = stand('nanayD', Y(NAN8), face(NAN8, LUD8), { seed: 9, ex: 'neutral', armL: 'relax', armR: 'relax' }); look(na, NAN8, LUD8, 30);
      if (f > at(8, 0.25)) { lu.armL = 'relax'; lu.armR = f > at(8, 0.55) ? 'point' : 'open'; lu.ex = f > at(8, 0.7) ? 'grin' : 'stern'; }
      if (id === 'c_nan8') { na.ex = f > at(8, 0.93) ? 'stern' : 'shock'; na.armL = 'chest'; }
      return done();
    }
    if (id === 'g_gate17') {
      const k = stand('kimT', Y([0.8, 0, 3.6]), 90, { seed: 1, ex: 'sad', armL: 'wipe', armR: 'hold' }); prop('paper', 'kimT', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 });
      if (f > at(17, 0.45)) { k.ex = 'proud'; k.armL = 'relax'; k.head = [k.head[0], 4, 0]; }
      return done();
    }
    if (id === 'l_motor26') {
      const BB = [1.25, 0, 1.75], TB = [1.85, 0, 1.6];
      const b = stand('bogsT', Y(BB), 60, { seed: 2, ex: 'sad', armL: 'relax', armR: 'offer' }); look(b, BB, TB, 40);
      const t = stand('tonyo', Y(TB), -70, { seed: 11, ex: 'smile', armL: 'relax', armR: 'reach' }); look(t, TB, BB, 40);
      if (f < at(26, 0.45)) prop('key', 'bogsT', 'hand', 1, [0, 0.02, 0.06], {}); else { prop('key', 'tonyo', 'hand', 1, [0, 0.02, 0.06], {}); b.armR = 'relax'; b.ex = 'smile'; }
      return done();
    }
    return done();
  }

  // ---------------- STORE (kanto) ----------------
  if (set === 'store') {
    const night = !!S.night;
    if (!night && (id.startsWith('b_') || id === 'n_top32')) {
      const kc = id === 'n_top32' ? 'kimC' : 'kimT';
      const k = stand(kc, N(KK), 0, { seed: 1, ex: 'laugh', armL: 'relax', armR: 'chest' });
      const b = stand('bogsT', N(BG), 25, { seed: 2, ex: 'laugh', armL: 'relax', armR: 'point' }); look(b, BG, KK, 30);
      const m = stand('migsT', N(MG), -25, { seed: 3, ex: 'grin', armL: 'hips', armR: 'relax' }); look(m, MG, KK, 30);
      const d = stand('dodongT', N(DG), 35, { seed: 4, ex: 'smile', armL: 'cross', armR: 'cross' }); look(d, DG, KK, 30);
      const j = stand('jepoyT', N(JG), -35, { seed: 5, ex: 'laugh', armL: 'relax', armR: 'mouth' }); look(j, JG, KK, 30);
      if (id === 'n_top32') {
        k.armR = 'phone'; phone('kimC'); k.ex = f > A(32) + 30 ? 'laugh' : 'shock'; k.head = [k.head[0], f > A(32) + 30 ? -4 : 10, 0];
        if (f > A(32) + 36) { k.armL = 'wave'; [b, m, d, j].forEach((o, i) => { cheer(o, i * 1.3); bob(o, i * 1.7); look(o, [o.x - X.store, 0, o.z], KK, 30); }); }
        else [b, m, d, j].forEach((o) => { o.ex = 'shock'; o.armL = 'relax'; o.armR = 'relax'; });
        return done();
      }
      // isaw and laughter; Kim tells the story, the boys crack up
      const tick = Math.floor(f / 45) % 4;
      k.armR = tick % 2 ? 'chest' : 'open'; k.ex = tick === 3 ? 'grin' : 'laugh'; k.head = headTo(KK, 0, [BG, MG, BG, MG][tick], f, 1, 35);
      b.armR = tick === 1 ? 'chest' : 'point'; m.armL = tick === 2 ? 'clap' : 'hips'; if (tick === 2) clapA(m, 1);
      if (id === 'b_lud7') { const LW = [0.0, 0, 3.9]; const lu = stand('luding', N(LW), -40, { seed: 7, ex: 'stern', armL: 'cross', armR: 'cross' }); look(lu, LW, KK, 60); if (f > at(7, 0.5)) { lu.ex = 'stern'; lu.head = [lu.head[0] - 6, lu.head[1], 0]; } }
      return done();
    }
    if (id === 'm_lud31') {
      const lu = stand('luding', N(LK), face(LK, NJ), { seed: 7, ex: 'grin', armL: 'mouth', armR: 'relax' }); look(lu, LK, NJ, 30);
      const nj = stand('nanayJ', N(NJ), face(NJ, LK), { seed: 12, ex: 'smile', armL: 'relax', armR: 'relax' }); look(nj, NJ, LK, 30);
      if (f > at(31, 0.45)) { lu.armL = 'relax'; lu.armR = 'point'; lu.ex = 'stern'; }
      return done();
    }
    if (id === 'l_water26') {
      const d = walk('dodongT', at(26, 0.76) - 4, Bn(26) + 6, [[-1.6, 0, 2.6], [2.2, 0, 2.6]].map(N), { seed: 4, ex: 'grin', armLw: 'hold', armRw: 'hold', armL: 'hold', armR: 'hold', stride: 0.85 });
      const j = walk('jepoyT', at(26, 0.76) - 4, Bn(26) + 6, [[-2.6, 0, 2.0], [1.2, 0, 2.0]].map(N), { seed: 5, ex: 'smile', armLw: 'hold', armRw: 'hold', armL: 'hold', armR: 'hold', stride: 0.85 });
      prop('box', 'dodongT', 'hand', 1, [-0.1, 0.05, 0.12], { s: 0.8 }); prop('tbox', 'jepoyT', 'hand', 1, [-0.1, 0.05, 0.12], { s: 0.8 });
      return done();
    }
    if (id === 'i_walk21') {
      const fa = at(21, 0.56) - 6, fb = Bn(21) + 14;
      const k = walk('kimC', fa, fb, [[-1.2, 0, 3.35], [2.4, 0, 3.35]].map(N), { seed: 1, ex: 'laugh', armLw: 'relax', armRw: 'hold', stride: 0.95 });
      prop('bag', 'kimC', 'hand', 1, [0, -0.12, 0.0], {});
      const b = walk('bogsT', fa, fb, [[-0.7, 0, 2.8], [2.9, 0, 2.8]].map(N), { seed: 2, ex: 'laugh', armLw: 'relax', armRw: 'relax', stride: 0.95 });
      const m = walk('migsT', fa, fb, [[-1.9, 0, 2.75], [1.7, 0, 2.75]].map(N), { seed: 3, ex: 'smile', armLw: 'relax', armRw: 'relax', stride: 0.95 });
      const d = walk('dodongT', fa, fb, [[-2.5, 0, 2.2], [1.1, 0, 2.2]].map(N), { seed: 4, ex: 'smile', armLw: 'relax', armRw: 'relax', stride: 0.95 });
      const j = walk('jepoyT', fa, fb, [[-3.2, 0, 2.2], [0.4, 0, 2.2]].map(N), { seed: 5, ex: 'grin', armLw: 'relax', armRw: 'relax', stride: 0.95 });
      return done();
    }
    // the study table at night
    const late = id.startsWith('q_');
    const kc = late ? 'kimB' : 'kimC', bc = late ? 'bogsE' : 'bogsT', mc = late ? 'migsE' : 'migsT', dc = late ? 'dodongE' : 'dodongT', jc = late ? 'jepoyE' : 'jepoyT';
    const k = sit(kc, N(KT), 0, SEAT, { seed: 1, ex: 'smile', armL: 'counter', armR: 'counter' });
    const b = sit(bc, N(BT), 15, SEAT, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' }); look(b, BT, KT, 40);
    const m = sit(mc, N(MT), -15, SEAT, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' }); look(m, MT, KT, 40);
    const d = sit(dc, N(DT), 165, SEAT, { seed: 4, ex: 'smile', armL: 'counter', armR: 'counter' }); look(d, DT, KT, 40);
    const j = sit(jc, N(JT), -165, SEAT, { seed: 5, ex: 'smile', armL: 'counter', armR: 'counter' }); look(j, JT, KT, 40);
    if (!late) prop('notebook', null, null, null, null, { at: N([0.05, 0.775, 1.0]), follow: false });
    if (id === 'i_tab21') { k.ex = 'neutral'; k.armR = f % 80 < 40 ? 'point' : 'open'; [b, m, d, j].forEach((o) => { o.head = [o.head[0], -12, 0]; o.ex = 'neutral'; }); if (f > at(21, 0.35)) { b.ex = 'grin'; b.armR = 'chest'; } }
    if (id === 'k_tab24' || id === 'k_kim24') { k.ex = 'cry'; k.head = [k.head[0], -10, 0]; k.armL = 'face'; [b, m, d, j].forEach((o) => { o.ex = 'sad'; }); }
    if (id === 'k_kim24' && f > at(24, 0.5)) { k.armL = 'counter'; k.head = [0, -4, 0]; }
    if (id === 'k_migs25') { k.ex = 'sad'; m.ex = 'stern'; m.armR = 'reach'; m.armL = 'counter'; look(m, MT, KT, 45); }
    if (id === 'k_bogs27' || id === 'k_kim27') { k.ex = id === 'k_kim27' ? (f > at(27, 0.9) ? 'moved' : 'cry') : 'cry'; k.armR = 'hold'; prop('env', kc, 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 });
      b.ex = 'warm'; b.armR = f > at(27, 0.35) ? 'point' : 'open'; look(b, BT, KT, 45); [m, d, j].forEach((o) => { o.ex = 'warm'; }); }
    if (late) { const tick = Math.floor(f / 50) % 3; [b, m, d, j].forEach((o, i) => { o.ex = (tick + i) % 2 ? 'laugh' : 'grin'; });
      prop('plate', null, null, null, null, { at: N([-0.25, 0.79, 1.15]), follow: false }); k.ex = 'laugh';
      if (id === 'q_bogs52') { b.ex = 'grin'; b.armR = 'open'; look(b, BT, KT, 45); k.ex = 'smile'; }
      if (id === 'q_kim53' || id === 'q_end53') { k.ex = f > at(53, 0.5) ? 'laugh' : 'grin'; k.armR = f < at(53, 0.6) ? 'point' : 'counter'; look(k, KT, BT, 40); b.ex = f > at(53, 0.6) ? 'laugh' : 'shock'; if (id === 'q_end53') [k, b, m, d, j].forEach((o) => { o.ex = 'laugh'; }); } }
    return done();
  }

  // ---------------- SALA ----------------
  if (set === 'sala') {
    if (id.startsWith('d_')) {
      const n = id === 'd_alone12' ? walk('nanayD', A(12) - 6, Bn(12), [ND9, [-1.0, 0, 0.0], [-2.6, 0, -0.2]].map(S_), { seed: 9, ex: 'stern', armLw: 'relax', armRw: 'relax', stride: 0.9 })
        : stand('nanayD', S_(ND9), face(ND9, KD9), { seed: 9, ex: 'stern', armL: 'hips', armR: 'point' });
      const kd = id === 'd_sala9' ? walk('kimT', A(9) - 10, at(9, 0.12), [[2.0, 0, 1.6], KD9].map(S_), { seed: 1, ex: 'smile', ry: face(KD9, ND9), armLw: 'relax', armRw: 'relax' })
        : stand('kimT', S_(KD9), face(KD9, ND9), { seed: 1, ex: 'sad', armL: 'relax', armR: 'relax' });
      const ku = sit('kuyaT', S_(SOFA_L), 25, SEAT, { seed: 8, ex: 'grin', armL: 'counter', armR: PHONE }); phone('kuyaT', 1, 'phone2'); look(ku, SOFA_L, KD9, 40);
      if (!n.moving) look(n, ND9, KD9, 30); if (!kd.moving) look(kd, KD9, ND9, 30);
      if (id === 'd_sala9' && !kd.moving) kd.ex = 'shock';
      if (id === 'd_nan9') { n.armR = f > at(9, 0.55) ? 'point' : 'hips'; n.armL = 'hips'; }
      if (id === 'd_kim10') { kd.ex = f > at(10, 0.6) ? 'stern' : 'sad'; kd.armR = 'open'; kd.armL = f > at(10, 0.4) ? 'chest' : 'open'; n.ex = 'stern'; n.armR = 'relax'; }
      if (id === 'd_kuya11') { ku.ex = f > at(11, 0.5) ? 'grin' : 'laugh'; ku.armR = f > at(11, 0.45) ? 'point' : PHONE; if (f > at(11, 0.45)) rm((o) => o.p === 'phone2'); kd.ex = 'sad'; }
      if (id === 'd_alone12') { kd.ry = -60; kd.ex = 'sad'; kd.head = [0, -12, 0]; ku.head = [-10, -14, 0]; ku.ex = 'neutral'; }
      return done();
    }
    if (id === 'e_study13') {
      const k = sit('kimT', S_(BCH), 0, SEAT, { seed: 1, ex: 'neutral', armL: 'counter', armR: [1.1, 0.1, 0.7 + 0.06 * Math.sin(f * 0.6)], lean: 0.12 }); k.head = [-18, 0, 0];
      prop('notebook', null, null, null, null, { at: S_([-2.12, 0.775, 0.78]), follow: false });
      if (f > at(13, 0.3)) { k.ex = 'smile'; }
      return done();
    }
    if (id.startsWith('f_')) {
      const n = sit('nanayD', S_(SOFA_L), 30, SEAT, { seed: 9, ex: 'neutral', armL: 'counter', armR: 'counter' });
      const t = sit('titoB', S_(SOFA_R), 15, SEAT, { seed: 6, ex: 'neutral', armL: 'counter', armR: 'counter' });
      const k = id === 'f_wide14' ? walk('kimT', A(14) - 8, at(14, 0.35), [[2.6, 0, 1.8], KF].map(S_), { seed: 1, ex: 'laugh', ry: face(KF, [-0.95, 0, -1.45]), armLw: 'offer', armRw: 'relax', run: true, stride: 1.3 })
        : stand('kimT', S_(KF), face(KF, [-0.95, 0, -1.45]), { seed: 1, ex: 'grin', armL: 'relax', armR: 'offer' });
      prop('paper', 'kimT', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 });
      if (!k.moving) { k.armR = 'offer'; look(k, KF, SOFA_L, 30); } look(n, SOFA_L, KF, 40); look(t, SOFA_R, KF, 40);
      if (id === 'f_kim14' || id === 'f_wide14') { k.ex = 'laugh'; n.ex = 'neutral'; t.ex = 'neutral'; }
      if (id === 'f_nan15') { n.ex = f > at(15, 0.3) ? 'stern' : 'shock'; n.armR = f > at(15, 0.5) ? 'point' : 'counter'; k.ex = 'shock'; }
      if (id === 'f_tito16' || id === 'f_kim16') { t.ex = f < at(16, 0.35) ? 'neutral' : 'laugh'; t.armR = f > at(16, 0.5) ? 'point' : 'open'; n.ex = 'stern'; k.ex = 'sad'; k.armR = 'relax'; }
      if (id === 'f_kim16') { k.ex = 'cry'; k.head = [k.head[0], -10, 0]; }
      return done();
    }
    if (id.startsWith('j_')) {
      const n = sit('nanayD', S_(SOFA_L), 35, SEAT, { seed: 9, ex: 'sad', armL: 'counter', armR: 'hold' }); prop('letter', 'nanayD', 'hand', 1, [0, 0.02, 0.06], { rx: 0.4 });
      const k = id === 'j_sala22' ? walk('kimC', A(22), at(22, 0.5), [[1.6, 0, 1.6], KJ].map(S_), { seed: 1, ex: 'smile', ry: face(KJ, SOFA_L), armLw: 'relax', armRw: 'hold', armR: 'hold' })
        : stand('kimC', S_(KJ), face(KJ, SOFA_L), { seed: 1, ex: 'sad', armL: 'relax', armR: 'hold' });
      prop('bag', 'kimC', 'hand', 1, [0, -0.12, 0.0], {});
      if (!k.moving) look(k, KJ, SOFA_L, 30); look(n, SOFA_L, id === 'j_sala22' ? [-1.45, 0, 0] : KJ, 40);
      if (id === 'j_sala22') { n.head = [n.head[0], -14, 0]; if (id === 'j_sala22' && !k.moving && f > Bn(22) - 10) k.ex = 'shock'; }
      if (id === 'j_nan23') { n.ex = f > at(23, 0.55) ? 'stern' : 'sad'; n.armL = f > at(23, 0.6) ? 'point' : 'counter'; }
      if (id === 'j_kim23') { k.ex = 'cry'; k.head = [k.head[0], -8, 0]; }
      return done();
    }
    if (id === 'l_env26') {
      const p = [0.4, 0, 0.4];
      const k = stand('kimC', S_(p), 25, { seed: 1, ex: 'shock', armL: 'mouth', armR: 'hold' }); prop('env', 'kimC', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 });
      if (f > at(26, 0.2)) { k.ex = 'cry'; k.armL = 'chest'; }
      return done();
    }
    return done();
  }

  // ---------------- CLASSROOM ----------------
  if (set === 'cls') {
    const D3 = [[-2.1, 0.1, 'jepoyT'], [2.1, 0.1, 'c1'], [-2.1, 1.15, 'c3'], [-0.7, 1.15, 'migsT'], [0.7, 1.15, 'dodongT'], [2.1, 1.15, 'c5'], [-2.1, 2.2, 'kevinB'], [-0.7, 2.2, 'kevinR'], [0.7, 2.2, 'dennis'], [2.1, 2.2, 'sB']];
    D3.forEach(([x, z, c], i) => { const p = [x, 0, z - 0.02]; const o = sit(c, K_(p), 180, 0.38, { seed: 30 + i, ex: i % 3 ? 'neutral' : 'smile', armL: 'counter', armR: 'counter' }); o.head = headTo(p, 180, id === 'h_cls18' ? [1.6, 0, -2.5] : KC, f, 30 + i, 40); });
    const k = sit('kimC', K_(KC), 180, 0.38, { seed: 1, ex: 'neutral', armL: 'counter', armR: [1.1, 0.1, 0.7 + 0.06 * Math.sin(f * 0.6)] }); k.head = [-14, 0, 0];
    const b = sit('bogsT', K_(BC), 180, 0.38, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); b.head = [-10, 0, 0];
    if (id === 'h_bogs19') { look(b, BC, KC, 60); b.ex = f > at(19, 0.6) ? 'sad' : 'grin'; b.armR = 'open'; look(k, KC, BC, 50); k.ex = 'neutral'; k.armR = 'counter'; }
    if (id === 'h_kim20') { look(k, KC, BC, 60); k.ex = f > at(20, 0.45) ? 'grin' : 'smile'; k.armR = f > at(20, 0.5) ? 'point' : 'counter'; look(b, BC, KC, 50); b.ex = f > at(20, 0.6) ? 'laugh' : 'smile'; }
    return done();
  }

  // ---------------- HALL ----------------
  if (set === 'hall') {
    if (id === 'm_stage28' || id === 'm_kim30') {
      const k = stand('kimG', Hh(KSTG), 8, { seed: 1, ex: 'proud', armL: 'relax', armR: 'hold' }); prop('paper', 'kimG', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 }); prop('medal', 'kimG', 'neck', 1, MEDAL_ON, {});
      if (id === 'm_kim30') { k.ex = 'laugh'; k.armL = 'wave'; k.head = [0, 6, 0]; }
      return done();
    }
    const g = [['gM', 2.5, 0], ['gF', 3.5, 0], ['c1', 2.5, 1], ['c2', 3.5, 1], ['c4', -1.5, 1], ['c3', -2.5, 1], ['nanayJ', -1.5, 2], ['tonyo', 3.5, 2], ['lola', -2.5, 2], ['c5', 2.5, 2], ['lolo', -1.5, 0], ['dennis', -2.5, 0]];
    g.forEach(([c, x, r], i) => { const o = sit(c, Hh([x, 0, -2.6 + r * 1.1]), 180, 0.46, { seed: 10 + i, ex: 'smile', armL: 'counter', armR: 'counter' }); clapA(o, i); });
    const bx = [['bogsT', -0.2], ['migsT', 0.6], ['dodongT', 1.4], ['jepoyT', 2.2]];
    bx.forEach(([c, x], i) => { const o = stand(c, Hh([x, 0, 0.9]), 180, { seed: 2 + i, ex: 'laugh' }); cheer(o, i * 1.4); bob(o, i * 1.9, 0.05); });
    if (id === 'm_migs30') { const m = L.find((o) => o.c === 'migsT'); m.armL = 'mouth'; m.armR = 'wave'; m.ex = 'laugh'; }
    return done();
  }

  // ---------------- STREET (Migs' Saturday construction job) ----------------
  if (set === 'street') {
    const m = walk('migsT', at(26, 0.54) - 4, Bn(26) - 70, [[2.6, 0, 0.6], [6.0, 0, 0.6]].map(T_), { seed: 3, ex: 'grin', armLw: 'hold', armRw: 'relax', armL: 'hold', stride: 0.9 });
    prop('plank', 'migsT', 'sh', -1, [0, 0.06, 0], {});
    return done();
  }

  // ---------------- OFFICE ----------------
  if (set === 'office') {
    if (id === 'o_desk33') { const k = sit('kimB', O_([0, 0, -0.55]), 0, 0.49, { seed: 1, ex: 'neutral', armL: 'counter', armR: [1.1, 0.1, 0.7 + 0.06 * Math.sin(f * 0.6)] }); k.head = [-12, 0, 0]; if (f > at(33, 0.35)) { k.ex = 'smile'; k.head = [0, 0, 0]; } return done(); }
    const team = [['kimH', [0, 0, 1.0], 0], ['bogsE', [-0.55, 0, 0.7], 12], ['migsE', [0.55, 0, 0.7], -12], ['dodongE', [-1.0, 0, 0.35], 18], ['jepoyE', [1.0, 0, 0.35], -18]];
    team.forEach(([c, p, ry], i) => { const o = stand(c, O_(p), ry, { seed: 1 + i, ex: i ? 'grin' : 'proud', armL: i ? 'cross' : 'hips', armR: i ? 'cross' : 'hips' }); if (i === 1 || i === 2) { o.armL = 'hips'; o.armR = 'hips'; } });
    return done();
  }
  return done();
};
