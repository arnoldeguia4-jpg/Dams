// "Ang Singsing ng Tatay": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
// Faces stay clear: big cards are full-screen inserts; close-up cameras sit in front of the speaker with nobody in between.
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
const R_ = (p) => [X.room + p[0], p[1], p[2]];   // the rented room (back wall z -1.6, door on the right wall x 1.62 z 0.7)
const P_ = (p) => [X.pawn + p[0], p[1], p[2]];   // pawnshop (counter z -0.45, teller window x 0.9)
const S_ = (p) => [X.site + p[0], p[1], p[2]];   // construction site
const K_ = (p) => [X.bakery + p[0], p[1], p[2]]; // bakery (counter z -0.6)
const G_ = (p) => [X.gate + p[0], p[1], p[2]];   // board exam venue gate (pillars x ±2.4 z -1)
const Q_ = (p) => [X.resto + p[0], p[1], p[2]];  // restaurant (round table z -0.4)
const B_ = (p) => [X.shop + p[0], p[1], p[2]];   // Ramil's small workshop
const V_ = (p) => [X.recep + p[0], p[1], p[2]];  // wedding reception (stage top y 0.3)
const W_ = (p) => [X.show + p[0], p[1], p[2]];   // Ramil's Woodworks showroom (meeting table at the centre)
const Y_ = (p) => [X.yard + p[0], p[1], p[2]];   // the house Ramil built (front z -2, balcony above the door)

// ----- places -----
const RA = [0.8, 0, 0.45], RR = [-0.45, 0, 0.55], DOOR = [1.45, 0, 0.7], STOOL = [0.35, 0, -0.85];
const PM = [0.9, 0, -0.98], PR0 = [0.9, 0, 0.2];
const SAW = [-1.0, 0, 0.72], ERN = [2.3, 0, 1.0], RL = [1.4, 0, 0.75];
const KA = [1.0, 0, -1.15], KC = [1.0, 0, 0.25];
const BEN = [-3.6, 0, 0.45];
const QA = [-0.6, 0, -1.05], QP = [0.65, 0, -1.05], QR = [0.02, 0, -1.4], QF = [-1.25, 0, -0.75], QM = [1.3, 0, -0.75];
const BR = [0.0, 0, -1.1], BM = [1.2, 0, -0.2];
const VR = [-0.36, 0.3, -3.95], VM = [0.36, 0.3, -3.95];
const WR = [0, 0, -0.75], WA = [-0.5, 0, 0.75], WAs = [-0.5, 0, 1.3], WM = [0.95, 0, -0.55], WMd = [-3.1, 0, 0.75], WRs = [0.0, 0, -1.25];
const YR = [-0.7, 0, 0.8], YM = [0.75, 0, 0.8], YY = [0.05, 0, 1.6];
const SEAT = 0.47;

// ===== shots =====
// 1 HOOK: the line that broke him
TKS('a_and1', 0, 'room', 'home', 'andA', -55, 1.05, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('a_ram1', at(1, 0.78), 'room', 'home', 'ramW', 55, 1.0, 0.92, { dy: -0.05, fov: 33, night: true, fx: { vig: 0.5 } });
// 2-4 narrator: she leaves; the ring; the ticket; 12 years later the truth
SH('a_room2', A(2) - 8, 'room', 'home', [C(A(2) - 8, R_([-0.7, 1.6, 4.8]), R_([0.35, 1.05, 0.6]), 54), C(Bn(2), R_([-0.7, 1.6, 4.4]), R_([0.35, 1.05, 0.6]), 54)], { night: true, fx: { sat: 0.8, vig: 0.5 } });
TKS('a_ring3', A(3) - 4, 'room', 'home', 'ramW', 15, 1.0, 0.85, { dy: -0.12, up: -0.05, fov: 34, night: true, fx: { sat: 0.8, vig: 0.55 } });
SH('a_tix3', at(3, 0.5), 'room', 'home', [C(at(3, 0.5), R_([0.35, 1.3, 1.2]), R_([0.35, 0.8, -0.3]), 40)], { night: true });
TKS('a_show4', A(4) - 6, 'show', 'hosp', 'andL', -155, 1.1, 0.92, { dy: -0.05, fov: 33, fx: { sat: 0.7, vig: 0.55 } });
// 5-8 who we were
SH('b_site5', A(5) - 10, 'site', 'day', [C(A(5) - 10, S_([-0.2, 1.7, 4.6]), S_([-0.6, 1.1, 0.4]), 48), C(at(5, 0.5), S_([-0.6, 1.5, 3.4]), S_([-0.9, 1.15, 0.6]), 44)]);
TKS('b_ram5', at(5, 0.55), 'site', 'day', 'ramW', 15, 1.05, 0.92, { dy: -0.05, fov: 34 });
SH('b_bake6', A(6) - 8, 'bakery', 'mkt', [C(A(6) - 8, K_([2.6, 1.6, 2.6]), K_([0.9, 1.2, -0.9]), 42), C(at(6, 0.48), K_([2.4, 1.55, 2.2]), K_([0.9, 1.25, -0.9]), 40)], { lampK: 0.7 });
SH('b_study6', at(6, 0.5), 'room', 'home', [C(at(6, 0.5), R_([0.35, 1.5, 2.6]), R_([0.35, 0.95, -0.6]), 42), C(Bn(6) + 4, R_([0.3, 1.45, 2.2]), R_([0.35, 0.95, -0.6]), 40)], { night: true });
SH('b_two7', A(7) - 8, 'room', 'home', [C(A(7) - 8, R_([-0.7, 1.6, 4.6]), R_([0.35, 1.05, 0.6]), 54)], { night: true });
TKS('b_and7', at(7, 0.18), 'room', 'home', 'andS', -55, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
SH('b_ram8', A(8) - 4, 'room', 'home', [C(A(8) - 4, R_([0.9, 1.65, 2.3]), R_([-0.4, 1.45, 0.55]), 36)], { night: true, track: (f) => ({ c: 'ramW', part: 'head', lo: [0, -0.05, 0], off: [Math.sin(55 / D) * 1.75, 0.04, Math.cos(55 / D) * 1.75], fov: 33 }) });
// 9-11 the problem
SH('c_room9', A(9) - 10, 'room', 'home', [C(A(9) - 10, R_([-0.7, 1.6, 4.6]), R_([0.35, 1.05, 0.6]), 54)], { night: true });
TKS('c_and10', A(10) - 4, 'room', 'home', 'andS', -55, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('c_ram11', A(11) - 4, 'room', 'home', 'ramW', 10, 1.05, 0.85, { dy: -0.1, fov: 34, night: true, fx: { vig: 0.5 } });
// 12-17 the pawnshop
SH('d_pawn12', A(12) - 10, 'pawn', 'hosp', [C(A(12) - 10, P_([2.0, 1.65, 4.0]), P_([0.6, 1.15, -0.4]), 46), C(Bn(12), P_([2.0, 1.6, 3.0]), P_([0.8, 1.2, -0.5]), 44)], { lampK: 0.9 });
TKS('d_mil13', A(13) - 4, 'pawn', 'hosp', 'milT', 25, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.9 });
TKS('d_ram14', A(14) - 4, 'pawn', 'hosp', 'ramW', -160, 0.95, 0.88, { dy: -0.05, fov: 33, lampK: 0.9 });
TKS('d_mil15', A(15) - 4, 'pawn', 'hosp', 'milT', 25, 0.95, 0.85, { dy: -0.05, fov: 33, lampK: 0.9 });
TKS('d_ram16', A(16) - 4, 'pawn', 'hosp', 'ramW', -160, 0.92, 0.85, { dy: -0.05, fov: 33, lampK: 0.9 });
SH('d_mil17', A(17) - 6, 'pawn', 'hosp', [C(A(17) - 6, P_([2.2, 1.55, 2.3]), P_([0.8, 1.2, -0.6]), 38), C(Bn(17) + 10, P_([1.9, 1.5, 1.8]), P_([0.85, 1.2, -0.6]), 34)], { lampK: 0.9, fx: { warm: 0.25 } });
// 18-21 the lie
SH('e_room18', A(18) - 8, 'room', 'home', [C(A(18) - 8, R_([-0.7, 1.6, 4.6]), R_([0.35, 1.05, 0.6]), 54)], { night: true });
TKS('e_and19', A(19) - 4, 'room', 'home', 'andS', -55, 0.95, 0.88, { dy: -0.05, fov: 33, night: true });
TKS('e_ram20', A(20) - 4, 'room', 'home', 'ramW', 55, 0.95, 0.88, { dy: -0.05, fov: 33, night: true });
TKS('e_and21', A(21) - 4, 'room', 'home', 'andS', -55, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, fx: { warm: 0.25 } });
// 22-27 the hard months
SH('f_carry22', A(22) - 10, 'site', 'day', [C(A(22) - 10, S_([0.2, 1.4, 4.4]), S_([-0.8, 1.05, 0.7]), 46), C(Bn(22), S_([0.8, 1.4, 4.2]), S_([0.6, 1.05, 0.7]), 46)], { fx: { warm: 0.2 } });
TKS('f_ern23', A(23) - 4, 'site', 'day', 'ern', -60, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('f_ram24', A(24) - 4, 'site', 'day', 'ramL', 40, 0.95, 0.88, { dy: -0.05, fov: 33 });
SH('f_pawn25', A(25) - 10, 'pawn', 'night', [C(A(25) - 10, P_([0.1, 1.6, 3.8]), P_([0.7, 1.15, -0.4]), 44), C(Bn(25), P_([0.5, 1.55, 3.0]), P_([0.8, 1.2, -0.5]), 42)], { night: true, lampK: 1.1 });
TKS('f_mil26', A(26) - 4, 'pawn', 'night', 'milT', 25, 0.95, 0.88, { dy: -0.05, fov: 33, night: true, lampK: 1.1, fx: { warm: 0.25 } });
TKS('f_ram27', A(27) - 4, 'pawn', 'night', 'ramL', -160, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, lampK: 1.1, fx: { vig: 0.5 } });
// 28-30 board exam
SH('g_gate28', A(28) - 10, 'gate', 'day', [C(A(28) - 10, G_([-3.4, 1.5, 4.6]), G_([-3.4, 1.0, 0.2]), 44), C(Bn(28), G_([-3.5, 1.4, 3.6]), G_([-3.6, 0.95, 0.4]), 40)], { lampK: 0.0 });
SH('g_run29', A(29) - 6, 'gate', 'dawn', [C(A(29) - 6, G_([-2.0, 1.6, 5.2]), G_([-1.2, 1.1, -0.8]), 46), C(Bn(29), G_([-2.4, 1.5, 4.4]), G_([-2.5, 1.1, 0.6]), 44)], { lampK: 0.0 });
TKS('g_and30', A(30) - 4, 'gate', 'dawn', 'andS', -100, 1.0, 0.9, { dy: -0.05, fov: 34, lampK: 0.0, kicks: [[A(30) + 6, 0.015]] });
// 31-35 the party
SH('h_resto31', A(31) - 10, 'resto', 'resto', [C(A(31) - 10, Q_([0.0, 2.2, 3.6]), Q_([0.0, 1.15, -1.0]), 50), C(Bn(31), Q_([0.0, 2.1, 3.0]), Q_([0.0, 1.2, -1.0]), 48)], { night: true, lampK: 1.1 });
TKS('h_pao32', A(32) - 4, 'resto', 'resto', 'paoB', -15, 1.0, 0.9, { dy: -0.05, fov: 33, night: true, lampK: 1.1 });
TKS('h_ram33', A(33) - 6, 'resto', 'resto', 'ramP', 15, 0.95, 0.9, { dy: -0.05, fov: 33, night: true, lampK: 1.1 });
TKS('h_pao34', A(34) - 4, 'resto', 'resto', 'paoB', -15, 1.0, 0.92, { dy: -0.05, fov: 34, night: true, lampK: 1.1 });
SH('h_laugh35', A(35) - 6, 'resto', 'resto', [C(A(35) - 6, Q_([0.0, 2.0, 2.8]), Q_([0.0, 1.25, -1.0]), 48)], { night: true, lampK: 1.1 });
TKS('h_and35', at(35, 0.42), 'resto', 'resto', 'andA', 20, 0.95, 0.88, { dy: -0.06, fov: 33, night: true, lampK: 1.1, fx: { vig: 0.5 } });
TKS('h_ram35', at(35, 0.8), 'resto', 'resto', 'ramP', 10, 0.95, 0.88, { dy: -0.05, fov: 33, night: true, lampK: 1.1, fx: { vig: 0.55, sat: 0.85 } });
// 36-40 she leaves
SH('i_pack36', A(36) - 10, 'room', 'day', [C(A(36) - 10, R_([-0.7, 1.6, 4.6]), R_([0.35, 1.05, 0.6]), 54)], { lampK: 0.3 });
TKS('i_and37', A(37) - 4, 'room', 'day', 'andA', -48, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.3 });
TKS('i_ram38', A(38) - 4, 'room', 'day', 'ramW', 60, 1.0, 0.85, { dy: -0.05, fov: 33, lampK: 0.3, fx: { vig: 0.5 } });
SH('i_wide39', A(39) - 4, 'room', 'day', [C(A(39) - 4, R_([-0.7, 1.6, 4.6]), R_([0.35, 1.05, 0.6]), 54)], { lampK: 0.3, fx: { sat: 0.85 } });
TKS('i_ram40', A(40) - 4, 'room', 'day', 'ramW', 60, 0.95, 0.85, { dy: -0.05, fov: 33, lampK: 0.3, fx: { vig: 0.55 } });
SH('i_door40', at(40, 0.85), 'room', 'day', [C(at(40, 0.85), R_([-0.4, 1.6, 3.0]), R_([1.2, 1.1, 0.6]), 42)], { lampK: 0.3, fx: { sat: 0.8, vig: 0.5 } });
// 41-45 alone; the knock; Mila
SH('j_alone41', A(41) - 10, 'room', 'home', [C(A(41) - 10, R_([0.35, 1.5, 2.6]), R_([0.35, 0.95, -0.6]), 42)], { night: true, fx: { sat: 0.8, vig: 0.55 } });
SH('j_tix41', at(41, 0.45), 'room', 'home', [C(at(41, 0.45), R_([0.35, 1.3, 1.2]), R_([0.35, 0.8, -0.3]), 40)], { night: true });
SH('j_knock42', A(42) - 6, 'room', 'home', [C(A(42) - 6, R_([-0.7, 1.6, 4.6]), R_([0.35, 1.05, 0.6]), 54)], { night: true });
TKS('j_mil43', A(43) - 4, 'room', 'home', 'milT', -55, 0.95, 0.88, { dy: -0.05, fov: 33, night: true });
TKS('j_ram44', A(44) - 4, 'room', 'home', 'ramW', 55, 0.95, 0.88, { dy: -0.05, fov: 33, night: true });
TKS('j_mil45', A(45) - 4, 'room', 'home', 'milT', -55, 0.92, 0.84, { dy: -0.05, fov: 33, night: true, fx: { warm: 0.3 } });
// 46-47 the little workshop
SH('k_shop46', A(46) - 10, 'shop', 'day', [C(A(46) - 10, B_([0.7, 1.6, 4.4]), B_([0.6, 1.0, -0.7]), 50), C(at(46, 0.55), B_([0.6, 1.55, 3.6]), B_([0.6, 1.05, -0.7]), 48)], { lampK: 0.4 });
TKS('k_ram46', at(46, 0.56), 'shop', 'day', 'ramW', 15, 1.0, 0.9, { dy: -0.05, fov: 34, lampK: 0.4 });
SH('k_more47', A(47) - 6, 'shop', 'day', [C(A(47) - 6, B_([-1.0, 1.7, 3.8]), B_([0.6, 0.95, -0.6]), 50), C(at(47, 0.72), B_([1.8, 1.7, 3.6]), B_([0.5, 0.95, -0.7]), 50)], { lampK: 0.4, fx: { warm: 0.2 } });
// 47-50 the wedding and the ring
SH('l_wed47', at(47, 0.74), 'recep', 'resto', [C(at(47, 0.74), V_([0.0, 1.9, 0.2]), V_([0.0, 1.4, -4.2]), 40), C(Bn(47) + 6, V_([0.0, 1.85, -0.6]), V_([0.0, 1.4, -4.2]), 36)], { night: true, lampK: 1.0, fx: { warm: 0.25 } });
SH('l_ring48', A(48) - 4, 'recep', 'resto', [C(A(48) - 4, V_([0.0, 1.8, -1.5]), V_([0.0, 1.4, -3.95]), 40)], { night: true, lampK: 1.0, fx: { warm: 0.25 } });
TKS('l_mil49', A(49) - 4, 'recep', 'resto', 'milW', -35, 0.95, 0.88, { dy: -0.05, fov: 33, night: true, lampK: 1.0, fx: { warm: 0.3 } });
TKS('l_ram50', A(50) - 6, 'recep', 'resto', 'ramG', 35, 0.95, 0.85, { dy: -0.05, fov: 33, night: true, lampK: 1.0, fx: { warm: 0.35 } });
// 51-53 twelve years later
SH('m_show51', A(51) - 10, 'show', 'hosp', [C(A(51) - 10, W_([0.0, 1.75, 2.7]), W_([0.0, 1.6, -2.4]), 56), C(at(51, 0.5), W_([0.0, 1.7, 2.3]), W_([0.0, 1.45, -2.0]), 54)], { lampK: 0.8 });
TKS('m_ram51', at(51, 0.55), 'show', 'hosp', 'ramB', 15, 1.05, 0.95, { dy: -0.05, fov: 34, lampK: 0.8 });
SH('m_desk52', A(52) - 6, 'show', 'hosp', [C(A(52) - 6, W_([-1.6, 1.55, 2.9]), W_([-3.0, 1.1, 0.7]), 40)], { lampK: 0.8, fx: { warm: 0.2 } });
TKS('m_ysa53', A(53) - 4, 'show', 'hosp', 'ysa', 20, 1.0, 0.9, { dy: -0.05, fov: 34, lampK: 0.8 });
// 54-57 she comes back
SH('n_enter54', A(54) - 8, 'show', 'hosp', [C(A(54) - 8, W_([0.7, 1.6, 0.3]), W_([-0.6, 1.3, 3.4]), 44), C(at(54, 0.5), W_([0.8, 1.6, -0.6]), W_([-0.5, 1.35, 1.6]), 40)], { lampK: 0.8 });
TKS('n_ram54', at(54, 0.72), 'show', 'hosp', 'ramB', 15, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.8 });
TKS('n_and55', A(55) - 4, 'show', 'hosp', 'andL', -160, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.8 });
TKS('n_and56', A(56) - 4, 'show', 'hosp', 'andL', -150, 0.95, 0.88, { dy: -0.05, fov: 33, lampK: 0.8 });
TKS('n_ram57', A(57) - 4, 'show', 'hosp', 'ramB', 15, 0.95, 0.9, { dy: -0.05, fov: 33, lampK: 0.8 });
// 58-65 the truth
TKS('o_mil58', A(58) - 6, 'show', 'hosp', 'milB', -20, 1.0, 0.92, { dy: -0.05, fov: 33, lampK: 0.8 });
SH('o_tix59', A(59) + 6, 'show', 'hosp', [C(A(59) + 6, W_([0.2, 1.5, 1.6]), W_([0.1, 0.9, 0]), 40)], { lampK: 0.8 });
TKS('o_and60', A(60) - 4, 'show', 'hosp', 'andL', -160, 0.95, 0.85, { dy: -0.05, fov: 33, lampK: 0.8, fx: { vig: 0.5 } });
TKS('o_mil61', A(61) - 4, 'show', 'hosp', 'milB', -20, 0.95, 0.85, { dy: -0.05, fov: 33, lampK: 0.8 });
TKS('o_and62', A(62) - 4, 'show', 'hosp', 'andL', -160, 0.92, 0.82, { dy: -0.05, fov: 33, lampK: 0.8, fx: { vig: 0.55 } });
TKS('o_ram63', A(63) - 4, 'show', 'hosp', 'ramB', 15, 0.95, 0.85, { dy: -0.05, fov: 33, lampK: 0.8, fx: { warm: 0.2 } });
TKS('o_ram64', A(64) - 4, 'show', 'hosp', 'ramB', 25, 1.0, 0.92, { dy: -0.05, fov: 34, lampK: 0.8 });
TKS('o_and65', A(65) - 4, 'show', 'hosp', 'andL', -150, 0.95, 0.88, { dy: -0.05, fov: 33, lampK: 0.8, fx: { warm: 0.2 } });
// 66-70 home
SH('p_leave66', A(66) - 10, 'show', 'hosp', [C(A(66) - 10, W_([0.3, 1.6, -0.8]), W_([-0.6, 1.2, 2.6]), 46)], { lampK: 0.8, fx: { sat: 0.9 } });
SH('p_home66', at(66, 0.42), 'yard', 'dawn', [C(at(66, 0.42), Y_([0.0, 2.6, 7.6]), Y_([0.0, 2.4, -1.8]), 48), C(Bn(66), Y_([0.0, 1.8, 5.2]), Y_([0.0, 1.6, -0.5]), 46)], { fx: { warm: 0.3 } });
TKS('p_ysa67', A(67) - 4, 'yard', 'dawn', 'ysa', 172, 1.0, 0.9, { dy: -0.05, fov: 34, fx: { warm: 0.3 } });
TKS('p_ram68', A(68) - 4, 'yard', 'dawn', 'ramH', 10, 0.95, 0.88, { dy: -0.05, fov: 33, fx: { warm: 0.35 } });
SH('p_fam69', A(69) - 8, 'yard', 'dawn', [C(A(69) - 8, Y_([0.0, 1.5, 4.4]), Y_([0.0, 1.0, 1.0]), 44), C(at(69, 0.6), Y_([0.0, 2.2, 6.0]), Y_([0.0, 1.6, -0.5]), 48)], { fx: { warm: 0.35 } });
SH('p_end70', A(70) - 6, 'yard', 'dawn', [C(A(70) - 6, Y_([0.0, 2.2, 6.0]), Y_([0.0, 1.6, -0.5]), 48), C(TOTAL, Y_([0.0, 3.6, 9.5]), Y_([0.0, 2.6, -1.0]), 50)], { fx: { warm: 0.35 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(2) - 8, 'whip'], [A(4) - 6, 'zoom'], [A(5) - 10, 'iris'], [A(6) - 8, 'whip'], [at(6, 0.5), 'whip'], [A(9) - 10, 'iris'], [A(12) - 10, 'whip'], [A(18) - 8, 'iris'], [A(22) - 10, 'iris'],
  [A(25) - 10, 'whip'], [A(28) - 10, 'iris'], [A(31) - 10, 'zoom'], [A(36) - 10, 'iris'], [A(41) - 10, 'iris'], [A(46) - 10, 'iris'], [at(47, 0.74), 'whip'], [A(51) - 10, 'zoom'], [A(66) - 10, 'iris'], [at(66, 0.42), 'whip']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text at the very start or at the end; mid chips only) =====
export const OVERLAYS = [
  { a: at(3, 0.52), b: Bn(3) + 6, k: 'ticket' },
  { a: A(5) - 4, b: at(5, 0.3), k: 'chip', text: 'ANIM NA TAON ANG NAKARAAN', col: '#ffd88a', y: 300 },
  { a: at(7, 0.3), b: Bn(7) + 4, k: 'house' },
  { a: at(10, 0.15), b: at(10, 0.75), k: 'chip', text: '₱30,000 - REVIEW', col: '#ffb08a', y: 300 },
  { a: at(41, 0.48), b: Bn(41) + 6, k: 'ticket', stamp: 'REMATADO', st: 0.3 },
  { a: A(51) - 6, b: at(51, 0.4), k: 'chip', text: 'MAKALIPAS ANG 12 TAON', col: '#ffd88a', y: 300 },
  { a: A(59) + 2, b: Bn(59) + 4, k: 'ticket', hl: 0.22 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = !!S.night || S.light === 'night';
  const yard = S.set === 'yard';
  return { rain: 0, rainX: X.street, flood: false, coins: S.set === 'room' && (id.startsWith('b_') || id.startsWith('c_')), bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: true, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: false, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, kakanin: false, school: false, trikeY: null,
    motorY: null, motorBow: false, mud: false, pickY: null, kusina: false, sablayRoom: false, kimTab: false,
    night, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, carY: null,
    lampK: S.lampK ?? (yard ? 0.0 : night ? 1.25 : 0.7) }; };

// ===== actors =====
const SPK = { 1: 'andA', 7: 'andS', 8: 'ramW', 10: 'andS', 13: 'milT', 14: 'ramW', 15: 'milT', 16: 'ramW', 19: 'andS', 20: 'ramW', 21: 'andS', 23: 'ern', 24: 'ramL', 26: 'milT', 30: 'andS', 32: 'paoB', 33: 'ramP', 34: 'paoB',
  37: 'andA', 40: 'ramW', 43: 'milT', 44: 'ramW', 45: 'milT', 49: 'milW', 53: 'ysa', 55: 'andL', 56: 'andL', 57: 'ramB', 58: 'milB', 59: 'milB', 60: 'andL', 61: 'milB', 62: 'andL', 63: 'ramB', 64: 'ramB', 65: 'andL', 67: 'ysa', 68: 'ramH' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const done = () => { for (const o of L) if (o.c && talking(o.c, f)) o.talk = f; return L; };
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const clapA = (o, s = 0) => { const k = 0.5 + 0.5 * Math.sin(f * 0.9 + s); o.armL = [1.0, 0.25 - 0.2 * k, 1.2]; o.armR = [1.0, 0.25 - 0.2 * k, 1.2]; return o; };
  const bob = (o, s = 0, a = 0.03) => { o.y = (o.y || 0) + a * Math.max(0, Math.sin(f * 0.45 + s)); return o; };
  const tick = (n, len = 45) => Math.floor(f / len) % n;

  // ---------------- ROOM ----------------
  if (set === 'room') {
    // the breakup (hook + 36-40): Andrea in black blazer with her suitcase, Ramil by the bed
    if (id.startsWith('a_and1') || id.startsWith('a_ram1') || id === 'a_room2' || id.startsWith('i_')) {
      const leaving = id === 'a_room2' || id === 'i_door40';
      const fa = id === 'a_room2' ? A(2) + 10 : at(40, 0.88), fb = id === 'a_room2' ? at(2, 0.85) : Bn(40) + 60;
      const a = leaving ? walk('andA', fa, fb, [RA, DOOR, [1.45, 0, 2.6]].map(R_), { seed: 2, ex: 'neutral', armLw: 'relax', armRw: 'hold', armR: 'hold', stride: 0.9 })
        : stand('andA', R_(RA), face(RA, RR), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'hold' });
      prop('case1', 'andA', 'hand', 1, [0, -0.32, 0.02], { s: 0.9 });
      const r = stand('ramW', R_(RR), face(RR, RA), { seed: 1, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (!a.moving) look(a, RA, RR, 30); look(r, RR, leaving ? [a.x - X.room, 0, a.z] : RA, 40);
      if (id === 'a_and1') { a.ex = f > at(1, 0.55) ? 'stern' : 'neutral'; a.armL = f > at(1, 0.3) ? 'open' : 'relax'; }
      if (id === 'a_ram1') { r.ex = 'sad'; r.head = [r.head[0], -6, 0]; }
      if (id === 'a_room2') { r.ex = 'sad'; if (f > at(2, 0.7)) r.head = [r.head[0], -12, 0]; }
      if (id === 'i_pack36') { a.armR = 'hold'; a.ex = 'neutral'; look(a, RA, [1.5, 0, 0.7], 40); r.ex = 'shock'; }
      if (id === 'i_and37') { a.ex = f > at(37, 0.5) ? 'stern' : 'neutral'; a.armL = f > at(37, 0.3) ? 'open' : 'relax'; }
      if (id === 'i_ram38' || id === 'i_wide39') { r.ex = 'sad'; r.armL = id === 'i_ram38' && f > at(38, 0.4) ? 'chest' : 'relax'; a.ex = 'neutral'; }
      if (id === 'i_ram40') { r.ex = f > at(40, 0.4) ? 'moved' : 'sad'; r.armR = 'open'; }
      return done();
    }
    // 3 / 41: alone at the table with the ring box, then the ticket on the table
    if (id === 'a_ring3' || id === 'a_tix3' || id === 'j_alone41' || id === 'j_tix41' || id === 'c_ram11') {
      const r = sit('ramW', R_(STOOL), 0, SEAT, { seed: 1, ex: 'sad', armL: 'counter', armR: 'hold' }); r.head = [-16, 0, 0];
      if (id === 'c_ram11') { prop('ringbox', 'ramW', 'hand', 1, [0, 0.02, 0.06], {}); prop('toolbox', null, null, null, null, { at: R_([0.05, 0.84, -0.3]), follow: false }); if (f > at(11, 0.6)) r.ex = 'moved'; }
      else if (id === 'a_ring3') prop('ringbox', 'ramW', 'hand', 1, [0, 0.02, 0.06], {});
      else { r.armR = 'counter'; prop('ticket', null, null, null, null, { at: R_([0.32, 0.745, -0.3]), rx: -Math.PI / 2, follow: false }); }
      return done();
    }
    // 6 / 7 / 9 / 10: Andrea studying; the sketch; the review fee
    if (id === 'b_study6') { const a = sit('andS', R_(STOOL), 0, SEAT, { seed: 2, ex: 'neutral', armL: 'counter', armR: [1.1, 0.1, 0.7 + 0.06 * Math.sin(f * 0.6)] }); a.head = [-16, 0, 0]; prop('notebook', null, null, null, null, { at: R_([0.35, 0.745, -0.3]), follow: false }); return done(); }
    if (id.startsWith('b_') || id.startsWith('c_') || id.startsWith('e_')) {
      const ent = id === 'e_room18';
      const a = stand('andS', R_(RA), face(RA, RR), { seed: 2, ex: 'smile', armL: 'relax', armR: 'hold' });
      const r = ent ? walk('ramW', A(18) - 6, at(18, 0.6), [DOOR, RR].map(R_), { seed: 1, ex: 'smile', ry: face(RR, RA), armLw: 'relax', armRw: 'hold', armR: 'offer', stride: 0.9 })
        : stand('ramW', R_(RR), face(RR, RA), { seed: 1, ex: 'smile', armL: 'relax', armR: 'relax' });
      look(a, RA, RR, 30); if (!r.moving) look(r, RR, RA, 30);
      if (id === 'b_two7' || id === 'b_and7' || id === 'b_ram8') { a.armR = 'offer'; a.ex = 'laugh'; prop('paper', 'andS', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 }); r.ex = id === 'b_ram8' ? 'laugh' : 'smile'; if (id === 'b_ram8') r.armR = 'chest'; }
      if (id === 'c_room9') { a.ex = 'sad'; a.armR = 'hold'; prop('paper', 'andS', 'hand', 1, [0, 0.02, 0.06], { rx: 0.3 }); r.ex = 'neutral'; }
      if (id === 'c_and10') { a.ex = 'sad'; a.armL = f > at(10, 0.4) ? 'open' : 'chest'; a.armR = 'relax'; r.ex = 'sad'; }
      if (ent) { a.ex = 'neutral'; prop('money', 'ramW', 'hand', 1, [0, 0.02, 0.06], {}); }
      if (id === 'e_and19') { a.ex = 'shock'; a.armL = 'mouth'; a.armR = 'hold'; prop('money', 'andS', 'hand', 1, [0, 0.02, 0.06], {}); r.ex = 'smile'; }
      if (id === 'e_ram20') { r.ex = 'grin'; r.armR = f > at(20, 0.3) ? 'open' : 'relax'; a.ex = 'smile'; a.armR = 'hold'; prop('money', 'andS', 'hand', 1, [0, 0.02, 0.06], {}); }
      if (id === 'e_and21') { a.ex = f > at(21, 0.3) ? 'moved' : 'laugh'; a.armR = 'chest'; a.armL = 'chest'; bob(a, 0, 0.02); r.ex = 'smile'; }
      return done();
    }
    // 42-45: the knock; Mila brings the tools back
    if (id.startsWith('j_')) {
      const MI = [0.85, 0, 0.6];
      const m = id === 'j_knock42' ? walk('milT', at(42, 0.4), at(42, 0.8), [[1.45, 0, 2.4], DOOR, MI].map(R_), { seed: 3, ex: 'shy', ry: face(MI, RR), armLw: 'hold', armRw: 'hold', armL: 'hold', armR: 'hold', stride: 0.85 })
        : stand('milT', R_(MI), face(MI, RR), { seed: 3, ex: 'shy', armL: 'hold', armR: 'hold' });
      prop('toolbox', 'milT', 'hand', 1, [-0.1, -0.04, 0.16], { s: 0.9 });
      const r = stand('ramW', R_(RR), id === 'j_knock42' && f < at(42, 0.5) ? 0 : face(RR, MI), { seed: 1, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (!m.moving && f > at(42, 0.8)) look(m, MI, RR, 30); look(r, RR, MI, 30);
      if (id === 'j_knock42') r.ex = f > at(42, 0.75) ? 'shock' : 'sad';
      if (id === 'j_mil43') { m.ex = 'shy'; r.ex = 'shock'; }
      if (id === 'j_ram44') { r.ex = 'moved'; r.armL = 'chest'; }
      if (id === 'j_mil45') { m.ex = f > at(45, 0.4) ? 'warm' : 'shy'; }
      return done();
    }
    return done();
  }

  // ---------------- PAWNSHOP ----------------
  if (set === 'pawn') {
    const nightP = !!S.night;
    const m = sit('milT', P_(PM), 0, 0.66, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' });
    const rc = nightP ? 'ramL' : 'ramW';
    const r = id === 'd_pawn12' ? walk(rc, A(12) - 4, Bn(12), [[0.2, 0, 2.6], PR0].map(P_), { seed: 1, ex: 'sad', ry: 180, armLw: 'relax', armRw: 'hold', armR: 'hold', stride: 0.9 })
      : id === 'f_pawn25' ? walk(rc, A(25) - 4, at(25, 0.5), [[0.2, 0, 2.6], PR0].map(P_), { seed: 1, ex: 'neutral', ry: 180, armLw: 'relax', armRw: 'relax', stride: 0.85 })
      : stand(rc, P_(PR0), 180, { seed: 1, ex: 'neutral', armL: 'relax', armR: 'hold' });
    look(m, PM, PR0, 30); if (!r.moving) look(r, PR0, PM, 30);
    if (!nightP) { if (id === 'd_pawn12' || f < A(13) + 60) { prop('ringbox', rc, 'hand', 1, [0, 0.02, 0.06], {}); } else prop('ringbox', null, null, null, null, { at: P_([0.75, 1.05, -0.3]), follow: false });
      if (f > A(13) - 10) prop('toolbox', null, null, null, null, { at: P_([1.75, 1.14, -0.3]), follow: false }); }
    if (id === 'd_mil13') { m.ex = 'smile'; m.armR = f > at(13, 0.5) ? 'open' : 'counter'; }
    if (id === 'd_ram14') { r.ex = 'sad'; r.armR = 'open'; r.head = [r.head[0], -4, 0]; }
    if (id === 'd_mil15') { m.ex = 'sad'; m.armL = 'chest'; }
    if (id === 'd_ram16') { r.ex = f > at(16, 0.4) ? 'moved' : 'sad'; r.armR = 'chest'; }
    if (id === 'd_mil17') { m.ex = 'warm'; r.armR = 'hold'; prop('money', rc, 'hand', 1, [0, 0.02, 0.06], {}); }
    if (id === 'f_pawn25') { if (!r.moving) { r.armR = 'offer'; prop('bill', rc, 'hand', 1, [0, 0.02, 0.06], {}); } m.ex = 'smile'; }
    if (id === 'f_mil26') { m.ex = 'warm'; m.armR = 'offer'; prop('supot', 'milT', 'hand', 1, [0, 0.12, 0.05], { s: 0.8 }); }
    if (id === 'f_ram27') { r.ex = 'moved'; r.armR = 'hold'; prop('supot', rc, 'hand', 1, [0, 0.12, 0.05], { s: 0.8 }); }
    return done();
  }

  // ---------------- CONSTRUCTION SITE ----------------
  if (set === 'site') {
    const w1 = stand('c1', S_([2.9, 0, -1.4]), -150, { seed: 21, ex: 'neutral', armL: 'carry', armR: 'carry' }); prop('block', 'c1', 'hand', 1, [0.0, 0.08, 0.0], {});
    const w2 = stand('c2', S_([-2.9, 0, -1.6]), 150, { seed: 22, ex: 'smile', armL: 'relax', armR: 'point' });
    if (id.startsWith('b_')) {
      const r = stand('ramW', S_(SAW), 0, { seed: 1, ex: 'smile', armL: 'counter', armR: [1.2 + 0.5 * Math.max(0, Math.sin(f * 0.35)), 0.15, 1.0] });
      prop('hammer', 'ramW', 'hand', 1, [0, 0.0, 0.04], { rx: -1.2 }); r.head = [-12, 0, 0];
      if (id === 'b_ram5' && f > at(5, 0.75)) { r.armR = 'relax'; r.head = [0, 0, 0]; r.ex = 'grin'; rm_(L, 'hammer'); }
      return done();
    }
    const carrying = id === 'f_carry22';
    const r = carrying ? walk('ramL', A(22) - 8, Bn(22) + 6, [[-2.9, 0, 0.75], RL].map(S_), { seed: 1, ex: 'sad', ry: 90, armLw: 'carry', armRw: 'carry', armL: 'carry', armR: 'carry', stride: 0.7 })
      : stand('ramL', S_(RL), face(RL, ERN), { seed: 1, ex: 'sad', armL: 'carry', armR: 'carry' });
    prop('block', 'ramL', 'hand', 1, [-0.12, 0.12, 0.05], {});
    const e = stand('ern', S_(ERN), face(ERN, RL), { seed: 9, ex: 'stern', armL: 'hips', armR: 'relax' }); look(e, ERN, RL, 30); if (!r.moving) look(r, RL, ERN, 30);
    if (carrying) { r.lean = 0.12; r.ex = 'sad'; }
    if (id === 'f_ern23') { e.ex = f > at(23, 0.5) ? 'stern' : 'shock'; e.armR = f > at(23, 0.4) ? 'point' : 'open'; }
    if (id === 'f_ram24') { r.ex = 'smile'; e.ex = 'sad'; }
    return done();
  }

  // ---------------- BAKERY ----------------
  if (set === 'bakery') {
    const a = stand('andC', K_(KA), 0, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' });
    const c = stand('lola', K_([0.45, 0, 0.3]), 150, { seed: 31, ex: 'smile', armL: 'relax', armR: 'offer' });
    if (tick(2, 60)) { a.armR = 'offer'; prop('bill', 'andC', 'hand', 1, [0, 0.02, 0.06], {}); }
    look(a, KA, KC, 30); return done();
  }

  // ---------------- EXAM GATE ----------------
  if (set === 'gate') {
    const r = id === 'g_gate28' ? sit('ramP', G_(BEN), 0, 0.46, { seed: 1, ex: 'neutral', armL: 'counter', armR: 'counter' })
      : stand('ramP', G_([-3.0, 0, 0.9]), face([-3.0, 0, 0.9], [-1.6, 0, 0.3]), { seed: 1, ex: 'shock', armL: 'relax', armR: 'relax' });
    if (id === 'g_gate28') { r.head = headTo(BEN, 0, [0, 0, -1], f, 1, 40); if (f > at(28, 0.6)) r.head = [r.head[0], 8, 0]; }
    if (id === 'g_run29' || id === 'g_and30') {
      const AP = [-2.2, 0, 0.6];
      const a = walk('andS', A(29) - 4, at(29, 0.85), [[0.2, 0, -3.5], [0.2, 0, -0.6], AP].map(G_), { seed: 2, ex: 'laugh', ry: face(AP, [-3.0, 0, 0.9]), armLw: 'relax', armRw: 'wave', run: true, stride: 1.3, armL: 'wave', armR: 'wave' });
      if (!a.moving) { look(a, AP, [-3.0, 0, 0.9], 30); a.ex = 'laugh'; a.armL = 'relax'; a.armR = 'relax'; bob(a, 0, 0.05); r.ex = 'laugh'; if (id === 'g_run29') clapA(r); else { r.armL = 'chest'; r.armR = 'relax'; } }
      look(r, [-3.0, 0, 0.9], [a.x - X.gate, 0, a.z], 40);
    }
    return done();
  }

  // ---------------- RESTAURANT ----------------
  if (set === 'resto') {
    const p = stand('paoB', Q_(QP), -25, { seed: 4, ex: 'grin', armL: 'relax', armR: 'hold' }); prop('glass', 'paoB', 'hand', 1, [0, -0.02, 0.04], {});
    const a = stand('andA', Q_(QA), 20, { seed: 2, ex: 'smile', armL: 'relax', armR: 'hold' }); prop('glass2', 'andA', 'hand', 1, [0, -0.02, 0.04], {});
    const r = stand('ramP', Q_(QR), 0, { seed: 1, ex: 'smile', armL: 'relax', armR: 'relax' });
    const gf = stand('gF', Q_(QF), 35, { seed: 5, ex: 'smile', armL: 'relax', armR: 'hold' }); prop('glass3', 'gF', 'hand', 1, [0, -0.02, 0.04], {});
    const gm = stand('gM', Q_(QM), -35, { seed: 6, ex: 'smile', armL: 'cross', armR: 'cross' });
    look(p, QP, QR, 35); look(a, QA, QP, 35); look(r, QR, QP, 35); look(gf, QF, QR, 35); look(gm, QM, QR, 35);
    if (id === 'h_resto31') { const t = tick(3, 50); a.ex = 'laugh'; p.ex = t ? 'laugh' : 'grin'; gf.ex = 'laugh'; r.ex = 'smile'; look(a, QA, t === 1 ? QF : QP, 35); }
    if (id === 'h_pao32') { p.ex = 'grin'; p.armL = f > at(32, 0.3) ? 'point' : 'relax'; r.ex = 'neutral'; a.ex = 'shock'; }
    if (id === 'h_ram33') { r.ex = 'smile'; r.head = [r.head[0], -4, 0]; p.ex = 'grin'; }
    if (id === 'h_pao34' || id === 'h_laugh35') { p.ex = 'laugh'; p.armL = f % 40 < 20 ? 'mouth' : 'point'; gf.ex = 'laugh'; gf.armL = 'mouth'; gm.ex = 'laugh'; gm.armL = 'clap'; gm.armR = 'clap'; clapA(gm, 1); r.ex = 'sad'; a.ex = 'shy'; look(a, QA, [0, 0, 0.5], 40); a.head = [a.head[0], -12, 0]; bob(p, 0); bob(gf, 1); }
    if (id === 'h_and35') { a.ex = 'sad'; a.head = [a.head[0], -16, 0]; p.ex = 'laugh'; }
    if (id === 'h_ram35') { r.ex = 'sad'; r.head = [r.head[0], -6, 0]; look(r, QR, QA, 35); p.ex = 'laugh'; gf.ex = 'laugh'; }
    return done();
  }

  // ---------------- SMALL WORKSHOP ----------------
  if (set === 'shop') {
    const r = stand('ramW', B_(BR), 0, { seed: 1, ex: 'smile', armL: 'counter', armR: [1.0 + 0.4 * Math.max(0, Math.sin(f * 0.3)), 0.15, 1.0] }); r.head = [-14, 0, 0];
    prop('hammer', 'ramW', 'hand', 1, [0, 0.0, 0.04], { rx: -1.2 });
    const m = stand('milT', B_(BM), face(BM, BR), { seed: 3, ex: 'smile', armL: 'relax', armR: 'phone' }); prop('phone', 'milT', 'hand', 1, [0, 0.04, 0.02], { rx: -0.25, ry: 180 }); look(m, BM, BR, 30);
    if (id === 'k_ram46' && f > at(46, 0.75)) { r.head = [0, 8, 0]; r.ex = 'laugh'; look(r, BR, BM, 30); }
    if (id === 'k_more47') { const t = tick(2, 70); m.ex = t ? 'laugh' : 'smile'; m.armR = t ? 'wave' : 'phone'; if (t) L.splice(L.findIndex((o) => o.p === 'phone'), 1); r.ex = 'laugh'; }
    return done();
  }

  // ---------------- WEDDING ----------------
  if (set === 'recep') {
    const r = stand('ramG', V_(VR), 70, { seed: 1, ex: 'smile', armL: 'relax', armR: 'relax' });
    const m = stand('milW', V_(VM), -70, { seed: 3, ex: 'smile', armL: 'relax', armR: 'relax' });
    look(r, VR, VM, 30); look(m, VM, VR, 30);
    const G = [['c1', -1.6, -2.4], ['c2', -0.8, -2.2], ['lola', 0.8, -2.2], ['lolo', 1.6, -2.4], ['c3', -2.4, -2.6], ['nanayJ', 2.4, -2.6]];
    G.forEach(([c, x, z], i) => { const o = stand(c, V_([x, 0, z]), 180, { seed: 40 + i, ex: 'laugh', armL: 'clap', armR: 'clap' }); clapA(o, i); });
    if (id === 'l_ring48' || id === 'l_mil49') { m.armR = 'offer'; prop(f > at(49, 0.6) ? 'gring' : 'gring', 'milW', 'hand', 1, [0, 0.03, 0.05], {}); r.ex = 'shock'; }
    if (id === 'l_mil49') { m.ex = f > at(49, 0.3) ? 'moved' : 'smile'; r.ex = 'moved'; }
    if (id === 'l_ram50') { r.ex = f > at(50, 0.55) ? 'laugh' : 'cry'; r.armL = 'face'; if (f > at(50, 0.55)) r.armL = 'relax'; prop('gring', 'ramG', 'hand', 1, [0, 0.0, 0.03], {}); m.ex = 'moved'; }
    return done();
  }

  // ---------------- SHOWROOM ----------------
  if (set === 'show') {
    // 4 (flash-forward) and 58-65: the three at the table
    const tbl = id === 'a_show4' || id.startsWith('o_') || (id.startsWith('n_') && f > at(57, 0.6));
    const ysaHere = id === 'm_desk52' || id === 'm_ysa53';
    if (id === 'm_show51' || id === 'm_ram51') {
      const r = walk('ramB', A(51) - 6, at(51, 0.5), [[-2.2, 0, -1.9], [0.2, 0, -1.3]].map(W_), { seed: 1, ex: 'smile', ry: 160, armLw: 'relax', armRw: 'relax', armL: 'relax', armR: 'pocket', stride: 0.95 });
      if (!r.moving) { r.ry = -30; look(r, [0.2, 0, -1.3], [-2.6, 0, -1.6], 40); r.armL = 'open'; }
      if (id === 'm_ram51') { r.ex = 'proud'; r.ry = 15; r.head = breath(f, 1); }
      stand('c4', W_([2.6, 0, -0.4]), -110, { seed: 51, ex: 'smile', armL: 'hold', armR: 'hold' });
      return done();
    }
    if (ysaHere) {
      const m = stand('milB', W_(WMd), 30, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' });
      const YP = [-2.2, 0, 1.6];
      const y = id === 'm_desk52' ? walk('ysa', at(52, 0.6), Bn(52) + 6, [[0.5, 0, 3.0], YP].map(W_), { seed: 7, ex: 'laugh', ry: face(YP, WMd), armLw: 'relax', armRw: 'relax', run: true, stride: 1.0 })
        : stand('ysa', W_(YP), face(YP, [0.2, 0, -1.3]), { seed: 7, ex: 'laugh', armL: 'relax', armR: 'point' });
      if (!y.moving) look(m, WMd, YP, 40);
      if (id === 'm_ysa53') { y.ry = 20; y.armR = f > at(53, 0.4) ? 'point' : 'wave'; bob(y, 0, 0.03); }
      return done();
    }
    const seated = tbl;
    const r = seated ? sit('ramB', W_(WR), 0, SEAT, { seed: 1, ex: 'neutral', armL: 'counter', armR: 'counter' }) : stand('ramB', W_(WRs), 0, { seed: 1, ex: 'neutral', armL: 'relax', armR: 'relax' });
    const enter = id === 'n_enter54';
    const a = seated ? sit('andL', W_(WA), 180, SEAT, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' })
      : enter ? walk('andL', A(54) - 4, at(54, 0.62), [[-0.5, 0, 3.6], WAs].map(W_), { seed: 2, ex: 'neutral', ry: 180, armLw: 'relax', armRw: 'hold', armR: 'hold', stride: 0.85 })
      : stand('andL', W_(WAs), 180, { seed: 2, ex: 'neutral', armL: 'relax', armR: 'hold' });
    if (!seated) prop('tube', 'andL', 'hand', 1, [0, -0.02, 0.05], {});
    const rp = seated ? WR : WRs, ap = seated ? WA : WAs;
    look(r, rp, ap, 30); if (!a.moving) look(a, ap, rp, 30);
    const mHere = id === 'a_show4' || id.startsWith('o_') || id === 'p_leave66';
    const m = mHere ? (id === 'o_table58' ? walk('milB', A(58) - 6, at(58, 0.4), [[-1.8, 0, 1.0], [0.4, 0, -1.3], WM].map(W_), { seed: 3, ex: 'neutral', ry: face(WM, WA), armLw: 'relax', armRw: 'hold', armR: 'hold', stride: 0.85 })
      : stand('milB', W_(WM), face(WM, WA), { seed: 3, ex: 'neutral', armL: 'relax', armR: 'hold' })) : null;
    if (m && !m.moving) look(m, WM, WA, 30);
    if (id === 'a_show4' || id.startsWith('o_')) prop('ticket', 'milB', 'hand', 1, [0, 0.03, 0.06], { rx: 0.2 });
    if (id === 'a_show4') { a.ex = 'cry'; a.armL = 'face'; m.armR = 'offer'; r.ex = 'sad'; }
    if (id === 'n_ram54') { r.ex = 'shock'; }
    if (id === 'n_and55') { a.ex = 'shock'; a.armL = 'mouth'; }
    if (id === 'n_and56') { a.ex = 'sad'; a.armL = f % 90 < 45 ? 'open' : 'chest'; }
    if (id === 'n_ram57') { r.ex = 'neutral'; r.armR = f > at(57, 0.3) ? 'open' : 'relax'; }
    if (id === 'o_mil58') { m.ex = 'neutral'; m.armR = 'offer'; a.ex = 'shock'; }
    if (id === 'o_tix59') { m.armR = 'offer'; a.ex = 'shock'; r.ex = 'sad'; r.head = [r.head[0], -10, 0]; }
    if (id === 'o_and60') { a.ex = 'cry'; a.armL = 'mouth'; a.armR = 'hold'; prop('ticket', 'andL', 'hand', 1, [0, 0.03, 0.06], { rx: 0.2 }); rmP(L, 'milB'); m.armR = 'relax'; }
    if (id === 'o_mil61') { m.ex = f > at(61, 0.5) ? 'stern' : 'neutral'; m.armR = 'open'; rmP(L, 'milB'); }
    if (id === 'o_and62') { a.ex = 'cry'; a.armL = 'face'; look(a, WA, WR, 30); rmP(L, 'milB'); }
    if (id === 'o_ram63') { r.ex = f > at(63, 0.5) ? 'warm' : 'neutral'; r.armR = 'open'; rmP(L, 'milB'); }
    if (id === 'o_ram64') { r.ex = 'smile'; r.armR = f > at(64, 0.4) ? 'shake' : 'open'; rmP(L, 'milB'); }
    if (id === 'o_and65') { a.ex = 'moved'; a.armR = 'chest'; rmP(L, 'milB'); }
    if (id === 'p_leave66') { L.length = 0; const aw = walk('andL', A(66) - 8, at(66, 0.42), [[-0.5, 0, 1.3], [-0.5, 0, 4.4]].map(W_), { seed: 2, ex: 'sad', armLw: 'relax', armRw: 'hold', stride: 0.85 }); prop('tube', 'andL', 'hand', 1, [0, -0.02, 0.05], {});
      const rr = stand('ramB', W_([0.3, 0, -1.2]), 180, { seed: 1, ex: 'neutral' }); }
    return done();
  }

  // ---------------- HOME (yard) ----------------
  if (set === 'yard') {
    const r = stand('ramH', Y_(YR), face(YR, YY), { seed: 1, ex: 'warm', armL: 'relax', armR: 'relax' });
    const m = stand('milB', Y_(YM), face(YM, YY), { seed: 3, ex: 'warm', armL: 'relax', armR: 'relax' });
    const y = id === 'p_home66' ? walk('ysa', at(66, 0.6), Bn(66), [[1.8, 0, 3.4], YY].map(Y_), { seed: 7, ex: 'laugh', ry: face(YY, YR), armLw: 'relax', armRw: 'relax', run: true, stride: 1.0 })
      : stand('ysa', Y_(YY), face(YY, YR), { seed: 7, ex: 'smile', armL: 'relax', armR: 'relax' });
    if (!y.moving) look(y, YY, YR, 35); look(r, YR, YY, 35); look(m, YM, YY, 35);
    if (id === 'p_ysa67') { y.ex = 'smile'; y.armR = 'chest'; }
    if (id === 'p_ram68') { r.ex = 'warm'; r.armR = f > at(68, 0.3) ? 'chest' : 'open'; m.ex = 'moved'; }
    if (id === 'p_fam69' || id === 'p_end70') { r.x = Y_([-0.38,0,0])[0]; m.x = Y_([0.38,0,0])[0]; y.z = 1.35; y.x = Y_([0,0,0])[0]; r.ry = 0; m.ry = 0; y.ry = 0; r.armR = 'hug'; m.armL = 'hug'; r.ex = 'warm'; m.ex = 'warm'; y.ex = 'laugh'; look(r, YR, YM, 30); look(m, YM, YR, 30); }
    return done();
  }
  return done();
};
const rm_ = (L, p) => { const i = L.findIndex((o) => o.p === p); if (i >= 0) L.splice(i, 1); };
const rmP = (L, on) => { const i = L.findIndex((o) => o.p === 'ticket' && o.on === on); if (i >= 0) L.splice(i, 1); };
