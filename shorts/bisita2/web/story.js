// "Ang mga Bisitang Hindi Umalis" Ep1 "Dalawang Linggo Lang Daw": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
// Lines 12 and 29 are not in the cut (assemble.py SKIP). Narrator: Kuya Pedro Penduko. Character lines lip-flap (SPK).
// Faces stay clear: big cards are full-screen inserts, chips in the top band, name tags in the bottom band; conversations are staged
// along x so the close-up cameras sit on the open +z side and never look through another character.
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
const S_ = (p) => [X.sala + p[0], p[1], p[2]];         // Joy's sala (back wall z -2.5, front door on the right wall x 3.15, z 0.6)
const ST = (p) => [X.studio + p[0], p[1], p[2]];       // Tatay's workshop -> Cheska's studio
const Y = (p) => [X.yard + p[0], p[1], p[2]];          // the house front (z -2.0) and the gate (z 5.6)
const K = (p) => [X.yard + 14 + p[0], p[1], p[2]];     // back of the house
const Rm = (p) => [X.room + p[0], p[1], p[2]];         // Migo's small room (where Joy and Dennis now sleep)
const P = (p) => [X.hosp + p[0], p[1], p[2]];          // hospital ward

// ----- places -----
const SOFA_L = [-1.45, 0, -1.45], SOFA_R = [-0.45, 0, -1.45], SEAT = 0.47;     // sofa seats (top 0.47)
const CHAIR = [0.85, 0, -0.75];                                               // Lolo's kid chair (seat 0.32)
const JOY_M = [1.4, 0, -1.05], MIGO_ST = [0.45, 0, -0.5];                      // family moment
const JOY_N = [-0.35, 0, 0.6], DEN_N = [-0.95, 0, 0.15], BER_N = [1.0, 0, 0.55], CAL_N = [2.1, 0, 0.0], CHE_N = [1.9, 0, 1.25];  // the arrival (night)
const BER_D = [-2.15, 0, -1.55];                                              // Berta at the master-bedroom door
const JOY_IN = [1.0, 0, 0.5];                                                  // Joy home from duty, by the door
const AG = [0.35, 0, -0.55], JOY_P = [2.6, 0, 0.8], CAL_P = [3.0, 0, 1.45];    // the agent, Joy peeking, Mang Caloy behind her
const CHE_ST = [0, 0, -0.55], RING = [0.95, 0, 0.35], DESK = [-1.25, 0, -1.42], CHE_UP = [-0.9, 0, -0.55], JOY_ST = [0.55, 0, 0.35], BER_ST = [1.6, 0, 0.6];
const STEP = [0.35, 0, -1.25];                                                // porch step (yard), seat 0.1
const DEN_R = [0.35, 0, -0.85], JOY_R = [-0.45, 0, -0.75];                     // small room: Dennis on the stool, Joy beside him
const CAL_33 = [-2.1, 0, -1.7];

// ===== shots =====
// 1 hook: night, three visitors with suitcases at the door; then the Wi-Fi name and the forged deed (full-screen inserts)
SH('a_hook1', 0, 'yard', 'night', [C(0, Y([0.9, 1.75, 5.2]), Y([0.1, 1.25, -1.6]), 44), C(at(1, 0.4), Y([0.75, 1.7, 4.2]), Y([0.1, 1.25, -1.6]), 42)], { lampK: 1.4 });
// 2 Joy the night-shift nurse; the house; Tatay Ernesto's portrait
SH('b_nurse2', A(2) - 10, 'hosp', 'hosp', [C(A(2) - 10, P([0.95, 1.55, 1.9]), P([-0.75, 1.0, -0.35]), 44), C(at(2, 0.44), P([0.7, 1.5, 1.5]), P([-0.75, 1.0, -0.35]), 42)], { lampK: 0.8 });
SH('b_house2', at(2, 0.46), 'yard', 'day', [C(at(2, 0.46), Y([0.6, 1.4, 8.6]), Y([0.0, 2.6, -2.0]), 46), C(at(2, 0.7), Y([0.5, 1.5, 7.2]), Y([0.0, 2.7, -2.0]), 44)]);
SH('b_photo2', at(2, 0.71), 'sala', 'day', [C(at(2, 0.71), S_([-0.95, 1.8, -0.2]), S_([-0.95, 1.85, -2.4]), 40), C(Bn(2) + 6, S_([-0.95, 1.85, -0.8]), S_([-0.95, 1.88, -2.4]), 38)]);
// 3-5 the family; Migo in Lolo's chair
SH('c_fam3', A(3) - 6, 'sala', 'day', [C(A(3) - 6, S_([0.5, 1.55, 4.4]), S_([0.45, 0.95, -1.0]), 48), C(Bn(3), S_([0.5, 1.5, 4.0]), S_([0.45, 0.95, -1.0]), 46)]);
TKS('c_migo4', A(4) - 4, 'sala', 'day', 'migo', -15, 1.05, 0.92, { dy: -0.05, fov: 34 });
TKS('c_joy5', A(5) - 4, 'sala', 'day', 'joyH', -30, 1.05, 0.92, { dy: -0.05, fov: 33 });
// 6 the knock (yard, night), they come in (sala, night): Berta, Mang Caloy, Cheska
SH('d_knock6', A(6) - 12, 'yard', 'night', [C(A(6) - 12, Y([0.9, 1.75, 4.4]), Y([0.1, 1.25, -1.6]), 44), C(at(6, 0.2), Y([0.75, 1.7, 3.6]), Y([0.1, 1.3, -1.6]), 42)], { lampK: 1.4 });
SH('d_enter6', at(6, 0.21), 'sala', 'home', [C(at(6, 0.21), S_([1.4, 1.6, 4.4]), S_([2.6, 1.15, 0.5]), 46), C(at(6, 0.38), S_([1.0, 1.58, 4.0]), S_([1.1, 1.15, 0.5]), 44)], { night: true });
TKS('d_caloy6', at(6, 0.42), 'sala', 'home', 'caloy', -36, 1.05, 0.94, { dy: -0.05, fov: 34, night: true });
TKS('d_cheska6', at(6, 0.63), 'sala', 'home', 'cheska', -40, 1.1, 0.95, { dy: -0.04, fov: 34, night: true });
// 7-9 "two weeks lang"
TKS('d_berta7', A(7) - 4, 'sala', 'home', 'berta', -50, 1.05, 0.92, { dy: -0.05, fov: 33, night: true });
TKS('d_den8', A(8) - 3, 'sala', 'home', 'dennis', 15, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('d_joy9', A(9) - 3, 'sala', 'home', 'joyH', 50, 0.98, 0.9, { dy: -0.05, fov: 33, night: true });
// 10-11 Berta takes the master bedroom
SH('e_room10', A(10) - 6, 'sala', 'home', [C(A(10) - 6, S_([-0.6, 1.6, 3.6]), S_([-1.3, 1.1, -1.0]), 46), C(Bn(10), S_([-0.9, 1.6, 3.2]), S_([-1.8, 1.1, -1.4]), 44)], { night: true });
TKS('e_berta11', A(11) - 4, 'sala', 'home', 'berta', 10, 1.05, 0.92, { dy: -0.05, fov: 33, night: true });
// 13 the weeks become a year
SH('f_year13', A(13) - 6, 'sala', 'day', [C(A(13) - 6, S_([-0.7, 1.5, 3.4]), S_([-0.95, 0.95, -1.4]), 44), C(Bn(13), S_([-0.8, 1.42, 2.4]), S_([-0.95, 0.95, -1.4]), 42)]);
// 14-15 the workshop is now Cheska's studio; Tatay's tools in sacks out back
SH('g_studio14', A(14) - 6, 'studio', 'home', [C(A(14) - 6, ST([0.3, 1.6, 3.4]), ST([0.1, 1.3, -1.2]), 46), C(at(14, 0.55), ST([0.2, 1.55, 2.8]), ST([0.1, 1.3, -1.2]), 44)], { lampK: 1.2 });
SH('g_sacks14', at(14, 0.56), 'back', 'day', [C(at(14, 0.56), K([0.4, 1.35, 1.9]), K([2.1, 0.45, -0.9]), 42), C(Bn(14) + 6, K([0.9, 1.15, 1.2]), K([2.1, 0.4, -0.9]), 40)], { fx: { sat: 0.85, vig: 0.45 } });
TKS('g_live15', A(15) - 4, 'studio', 'home', 'cheska', 18, 1.0, 0.9, { dy: -0.04, fov: 34, lampK: 1.2 });
// 16 the bills (insert) -> Joy alone with them
SH('h_bills16', A(16) - 4, 'sala', 'day', [C(A(16) - 4, S_([0.2, 1.45, 1.6]), S_([-0.45, 0.85, -1.3]), 40), C(Bn(16) + 6, S_([0.05, 1.35, 1.2]), S_([-0.45, 0.85, -1.3]), 38)]);
// 17-21 the Wi-Fi
SH('i_morning17', A(17) - 8, 'sala', 'day', [C(A(17) - 8, S_([-0.6, 1.6, 3.6]), S_([1.8, 1.1, 0.4]), 44), C(at(17, 0.6), S_([-0.4, 1.58, 3.2]), S_([1.2, 1.2, 0.4]), 42)]);
TKS('i_joy18', A(18) - 4, 'sala', 'day', 'joyS', -95, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('i_berta19', A(19) - 3, 'sala', 'day', 'berta', 30, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('i_joy20', A(20) - 3, 'sala', 'day', 'joyS', -95, 0.95, 0.86, { dy: -0.05, fov: 32 });
TKS('i_berta21', A(21) - 3, 'sala', 'day', 'berta', 25, 1.0, 0.9, { dy: -0.05, fov: 33 });
// 22-24 the birthday: Joy comes home with a cake; Migo crying on the step with a piece of the chair
SH('j_home22', A(22) - 8, 'yard', 'day', [C(A(22) - 8, Y([0.7, 1.55, 0.6]), Y([0.8, 1.25, 5.0]), 44), C(Bn(22), Y([0.7, 1.5, 0.3]), Y([0.8, 1.2, 3.0]), 42)]);
SH('j_migo23', A(23) - 4, 'yard', 'day', [C(A(23) - 4, Y([-0.6, 1.55, 4.0]), Y([0.6, 0.8, -1.2]), 42), C(Bn(23), Y([-0.5, 1.45, 3.0]), Y([0.65, 0.8, -1.2]), 40)]);
TKS('j_migo24', A(24) - 4, 'yard', 'day', 'migoP', -8, 1.0, 0.9, { dy: -0.04, fov: 34, kicks: [[at(24, 0.45), 0.012]] });
// 25-28 the smashed chair, the post, the fight
SH('k_edit25', A(25) - 6, 'studio', 'home', [C(A(25) - 6, ST([0.4, 1.35, 2.5]), ST([-0.5, 0.55, -0.5]), 44), C(at(25, 0.36), ST([0.3, 1.3, 2.0]), ST([-0.6, 0.6, -0.6]), 42)], { lampK: 1.2 });
TKS('k_joy26', A(26) - 3, 'studio', 'home', 'joyS', -85, 0.98, 0.88, { dy: -0.05, fov: 33, lampK: 1.2, kicks: [[A(26) + 2, 0.02]] });
TKS('k_che27', A(27) - 3, 'studio', 'home', 'cheska', 18, 1.0, 0.9, { dy: -0.04, fov: 33, lampK: 1.2 });
TKS('k_ber28', A(28) - 3, 'studio', 'home', 'berta', -58, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 1.2 });
// 30-33 that night: the talk; Mang Caloy heard it
SH('l_room30', A(30) - 8, 'room', 'home', [C(A(30) - 8, Rm([0.0, 1.5, 2.5]), Rm([-0.05, 1.0, -0.7]), 46), C(Bn(30) + 4, Rm([0.0, 1.45, 2.2]), Rm([-0.05, 1.0, -0.7]), 44)], { lampK: 1.0 });
TKS('l_joy31', A(31) - 4, 'room', 'home', 'joyH', 50, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 1.0 });
TKS('l_den32', A(32) - 3, 'room', 'home', 'dennis', -12, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 1.0 });
TKS('l_caloy33', A(33) - 6, 'sala', 'home', 'caloy', 18, 1.15, 0.95, { dy: -0.05, fov: 34, night: true });
// 34-42 a week later, 2 PM: the agent, the Deed of Sale
SH('m_gate34', A(34) - 8, 'yard', 'day', [C(A(34) - 8, Y([1.1, 1.6, 6.8]), Y([0.4, 1.2, -1.6]), 44), C(Bn(34), Y([1.0, 1.55, 5.2]), Y([0.3, 1.2, -1.6]), 42)]);
SH('m_sala35', A(35) - 6, 'sala', 'day', [C(A(35) - 6, S_([-0.5, 1.55, 3.9]), S_([-0.45, 1.0, -1.0]), 46), C(at(35, 0.6), S_([-0.5, 1.5, 3.4]), S_([-0.45, 1.0, -1.0]), 44)]);
TKS('m_peek35', at(35, 0.61), 'sala', 'day', 'joyS', -55, 1.05, 0.95, { dy: -0.05, fov: 33 });
TKS('m_ag36', A(36) - 3, 'sala', 'day', 'agent', -75, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('m_ber37', A(37) - 3, 'sala', 'day', 'berta', 40, 1.0, 0.88, { dy: -0.05, fov: 33 });
TKS('m_joy38', A(38) - 3, 'sala', 'day', 'joyS', -55, 0.95, 0.84, { dy: -0.05, fov: 32, kicks: [[A(38) + 4, 0.02]] });
TKS('m_den39', A(39) - 3, 'sala', 'day', 'dennis', -42, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('m_ber40', A(40) - 3, 'sala', 'day', 'berta', 30, 0.95, 0.8, { dy: -0.06, fov: 32, fx: { vig: 0.5 } });
SH('m_deed41', A(41) - 4, 'sala', 'day', [C(A(41) - 4, S_([1.2, 1.5, 1.6]), S_([0.35, 1.1, -0.55]), 40), C(Bn(41), S_([1.1, 1.45, 1.4]), S_([0.35, 1.1, -0.55]), 38)]);
TKS('m_joy42', A(42) - 4, 'sala', 'day', 'joyS', -150, 0.9, 0.82, { dy: -0.05, fov: 32 });
// 43-45 Mang Caloy and the old key; the little door under the stairs
SH('n_key43', A(43) - 6, 'sala', 'day', [C(A(43) - 6, S_([0.0, 1.65, 3.6]), S_([2.75, 1.25, 1.1]), 46), C(at(43, 0.55), S_([0.3, 1.6, 3.3]), S_([2.75, 1.25, 1.1]), 44)]);
TKS('n_hand43', at(43, 0.56), 'sala', 'day', 'joyS', -15, 1.05, 0.95, { dy: -0.1, fov: 36 });
TKS('n_caloy44', A(44) - 4, 'sala', 'day', 'caloy', -80, 1.0, 0.9, { dy: -0.05, fov: 33 });
SH('n_stair45', A(45) - 6, 'sala', 'day', [C(A(45) - 6, S_([1.0, 1.3, 1.6]), S_([2.62, 0.55, -1.57]), 42), C(at(45, 0.75), S_([2.25, 0.9, -0.3]), S_([2.62, 0.5, -1.57]), 40), C(TOTAL, S_([2.4, 0.8, -0.55]), S_([2.62, 0.5, -1.57]), 40)], { fx: { vig: 0.5, sat: 0.92 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(2) - 10, 'iris'], [A(6) - 12, 'zoom'], [A(13) - 6, 'whip'], [A(14) - 6, 'whip'], [A(17) - 8, 'zoom'], [A(22) - 8, 'iris'], [A(30) - 8, 'whip'], [A(34) - 8, 'zoom']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays =====
const BILLS = [['KURYENTE', 'P 4,850', '#e8a020'], ['TUBIG', 'P 1,240', '#3a8ad0'], ['INTERNET', 'P 1,699', '#8a5ac8'], ['PAGKAIN', 'P 12,000', '#3aa05a'], ['RING LIGHT', 'P 2,499', '#ff5ab0'], ['GASUL', 'P 1,150', '#e8584a']];
export const OVERLAYS = [
  { a: 4, b: at(1, 0.28), k: 'end', text: 'ANG MGA BISITANG HINDI UMALIS', sub: 'Episode 1: Dalawang Linggo Lang Daw', y: 300, fadeOut: true },
  { a: at(1, 0.3), b: at(1, 0.62), k: 'wifi', ssid: "BERTA'S HOUSE" },
  { a: at(1, 0.64), b: Bn(1) + 10, k: 'deed' },
  { a: A(2) - 4, b: at(2, 0.28), k: 'chip', text: 'BATANGAS', col: '#7ad8ff', y: 300 },
  { a: at(2, 0.1), b: at(2, 0.42), k: 'name', name: 'JOY', sub: 'nurse, night shift', col: '#5a8aff', y: 1660 },
  { a: at(2, 0.74), b: Bn(2) + 4, k: 'name', name: 'TATAY ERNESTO', sub: 'karpintero, yumao na', col: '#e8b060', y: 1660 },
  { a: A(3) + 2, b: at(3, 0.5), k: 'name', name: 'DENNIS', sub: 'ang asawa ni Joy', col: '#7ab0ff', y: 1660 },
  { a: at(3, 0.52), b: Bn(3) + 6, k: 'name', name: 'MIGO', sub: 'pitong taong gulang', col: '#7ae07a', y: 1660 },
  { a: A(6) - 10, b: at(6, 0.18), k: 'chip', text: 'ISANG GABI...', col: '#ffd88a', y: 300 },
  { a: at(6, 0.26), b: at(6, 0.41), k: 'name', name: 'ALING BERTA', sub: 'ang nanay ni Dennis', col: '#ff5aa8', y: 1660 },
  { a: at(6, 0.44), b: at(6, 0.62), k: 'name', name: 'MANG CALOY', sub: 'kaibigan ni Tatay Ernesto', col: '#e8b060', y: 1660 },
  { a: at(6, 0.66), b: Bn(6) + 4, k: 'name', name: 'CHESKA', sub: '27, bunso, walang trabaho', col: '#c8a8ff', y: 1660 },
  { a: at(13, 0.08), b: at(13, 0.3), k: 'chip', text: '2 LINGGO', col: '#f2c230', y: 300 },
  { a: at(13, 0.32), b: at(13, 0.52), k: 'chip', text: '1 BUWAN', col: '#f2a030', y: 300 },
  { a: at(13, 0.54), b: at(13, 0.74), k: 'chip', text: '6 NA BUWAN', col: '#f27a30', y: 300 },
  { a: at(13, 0.76), b: Bn(13) + 8, k: 'chip', text: 'ISANG TAON', col: '#ff5a5a', y: 300 },
  { a: A(15) - 2, b: Bn(15) + 4, k: 'live', v0: 1180, v1: 1460, user: 'chesk.vibes', cm: [['@marites_88', 'Ang ganda ng studio mo, Chesk!'], ['@kuya_jun', 'Kanino yung mga lumang gamit?']], cmAt: [0.25, 0.6] },
  { a: at(16, 0.04), b: at(16, 0.72), k: 'bills', items: BILLS, total: 'SI JOY LANG' },
  { a: at(17, 0.62), b: Bn(17) + 6, k: 'wifi', ssid: "BERTA'S HOUSE", old: 'JOY_FAMILY', wrong: 0.62 },
  { a: A(22) - 6, b: at(22, 0.85), k: 'chip', text: 'IKA-7 KAARAWAN NI MIGO', col: '#7ae07a', y: 300 },
  { a: at(25, 0.36), b: Bn(25) + 6, k: 'post', cap: 'Smashing old junk for good vibes!' },
  { a: A(30) - 6, b: at(30, 0.9), k: 'chip', text: 'KINAGABIHAN', col: '#ffd88a', y: 300 },
  { a: A(34) - 6, b: at(34, 0.45), k: 'chip', text: 'MAKALIPAS ANG ISANG LINGGO', col: '#f2c230', y: 300 },
  { a: at(34, 0.48), b: Bn(34) + 4, k: 'chip', text: 'ALAS-DOS NG HAPON', col: '#ffd88a', y: 300 },
  { a: A(41) - 2, b: Bn(41) + 8, k: 'deed', tag: 'HINDI KANYA!' },
  { a: at(45, 0.74), b: TOTAL, k: 'next', ep: 'EPISODE 2', title: 'ANG KAHON SA ILALIM NG HAGDAN', sub: 'Ano ang iniwan ni Tatay Ernesto?' },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = S.night || S.light === 'night';
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: !night, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: false, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, kakanin: false, school: false, trikeY: null, motorY: null,
    night, salaDoor: id === 'd_enter6' ? 1 - ss(win(f, at(6, 0.38), at(6, 0.45))) * 0.0 : (id === 'i_morning17' ? clamp((f - (A(17) - 8)) / 12) * (1 - ss(win(f, at(17, 0.3), at(17, 0.45)))) : 0),
    cases: id === 'e_room10' || id === 'e_berta11' || id.startsWith('d_caloy') || id.startsWith('d_cheska') || id === 'd_berta7' || id === 'd_den8' || id === 'd_joy9',
    chairSala: f < A(22) - 8, papers: id === 'h_bills16' || f >= A(35) - 6, broken: S.set === 'studio' && f >= A(25) - 6, chairStudio: false, sacks: S.set === 'back',
    lampK: S.lampK ?? (S.set === 'hosp' ? 0.8 : S.set === 'studio' ? 1.2 : S.set === 'yard' ? (night ? 1.4 : 0.0) : night ? 1.25 : 0.7) }; };

// ===== actors =====
const SPK = { 4: 'migo', 5: 'joyH', 7: 'berta', 8: 'dennis', 9: 'joyH', 11: 'berta', 15: 'cheska', 18: 'joyS', 19: 'berta', 20: 'joyS', 21: 'berta', 24: 'migoP', 26: 'joyS', 27: 'cheska', 28: 'berta',
  31: 'joyH', 32: 'dennis', 36: 'agent', 37: 'berta', 39: 'dennis', 40: 'berta', 42: 'joyS', 44: 'caloy' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PHONE = [0.95, 0.12, 1.65];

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
  const shake = (o, k = 1) => { o.head = [o.head[0] + 14 * k * Math.sin(f * 0.32), o.head[1], o.head[2]]; return o; };

  // ---------------- YARD ----------------
  if (set === 'yard') {
    if (id === 'a_hook1' || id === 'd_knock6') {   // the three of them at the door, with suitcases (seen from the yard)
      const be = stand('berta', Y([0.0, 0, -1.05]), 180, { seed: 2, armL: 'relax', armR: [1.35, 0.05, 0.75 + 0.25 * Math.max(0, Math.sin(f * 0.5))] });
      const ca = stand('caloy', Y([0.75, 0, -0.55]), 195, { seed: 4, armL: 'relax', armR: [-0.15, 0.12, 0.15] }); prop('case2', 'caloy', 'hand', 1, [0, 0.0, -0.02], {});
      const ch = stand('cheska', Y([-0.7, 0, -0.5]), 168, { seed: 5, armL: [-0.15, 0.12, 0.15], armR: 'phone' }); prop('case3', 'cheska', 'hand', -1, [0, 0.0, -0.02], {}); phone('cheska');
      prop('case1', 'berta', 'hand', -1, [0, 0.0, -0.02], {}); be.armL = [-0.15, 0.12, 0.15];
      return done();
    }
    if (id === 'b_house2') return done();
    if (id === 'j_home22') {   // Joy comes home with a cake box, smiling
      const jy = walk('joyS', A(22) - 8, Bn(22), [[0.8, 0, 5.4], [0.75, 0, 2.6]].map(Y), { seed: 1, ex: 'smile', armLw: 'carry', armRw: 'carry', armL: 'carry', armR: 'carry', stride: 0.95 });
      prop('box', 'joyS', 'hand', 1, [-0.17, -0.02, 0.1], {});
      return done();
    }
    if (id === 'j_migo23' || id === 'j_migo24') {
      const mg = sit('migoP', Y(STEP), 15, 0.1, { seed: 3, ex: 'cry', armL: 'hug', armR: 'hug', lean: 0.12 }); mg.head = [0, 14, 0];
      prop('plank', 'migoP', 'hand', 1, [-0.07, 0.03, 0.06], { rx: 0.2, rz: 0.15 });
      const jp = id === 'j_migo23' ? walk('joyS', at(23, 0.25), at(23, 0.85), [[2.4, 0, 2.2], [1.05, 0, -0.55]].map(Y), { seed: 1, ex: 'shock', ry: face([1.05, 0, -0.55], STEP), armL: 'relax', armR: 'relax' }) : stand('joyS', Y([1.05, 0, -0.55]), face([1.05, 0, -0.55], STEP), { seed: 1, ex: 'sad', armL: 'relax', armR: 'chest' });
      if (id === 'j_migo23' && f < at(23, 0.25)) { jp.x = Y([2.4])[0]; jp.z = 2.2; jp.ry = 190; }
      if (id === 'j_migo24') { look(mg, STEP, [1.05, 0, -0.55], 30); mg.head[1] -= 6; }
      if (!jp.moving && id === 'j_migo23') look(jp, [1.05, 0, -0.55], STEP, 30);
      add({ p: 'box', at: Y([1.35, 0, -0.35]), ry: 20 });
      return done();
    }
    if (id === 'm_gate34') {   // home early: she walks in quietly
      walk('joyS', A(34) - 8, Bn(34) - 4, [[0.8, 0, 4.6], [0.45, 0, 1.2], [0.2, 0, -1.3]].map(Y), { seed: 1, ex: 'neutral', armLw: 'relax', armRw: 'relax', ry: 180, stride: 0.95 });
      prop('bag', 'joyS', 'hand', -1, [0, -0.12, 0.0], {});
      return done();
    }
    return done();
  }

  // ---------------- BACK OF THE HOUSE ----------------
  if (set === 'back') return done();

  // ---------------- HOSPITAL ----------------
  if (set === 'hosp') {
    add({ c: 'patient', x: P([-0.4])[0], y: 0.64, z: 0.62, ry: 0, rx: -90, seed: 9, ex: 'neutral', armL: 'down', armR: 'down', head: [0, 0, 0] });
    const jy = stand('joyS', P([-1.12, 0, -0.25]), 90, { seed: 1, ex: 'warm', armL: 'hold', armR: [1.25, 0.1, 0.6 + 0.08 * Math.sin(f * 0.08)], lean: 0.12 }); jy.head = [-6, 16, 0];
    if (f > at(2, 0.25)) { jy.armR = 'hold'; jy.armL = [1.0, 0.15, 1.1]; jy.ex = 'smile'; }
    return done();
  }

  // ---------------- SMALL ROOM (night talk) ----------------
  if (set === 'room') {
    const dn = sit('dennis', Rm(DEN_R), -45, 0.46, { seed: 2, ex: 'neutral', armL: 'counter', armR: PHONE }); phone('dennis');
    const jy = stand('joyH', Rm(JOY_R), 90, { seed: 1, ex: 'sad', armL: 'relax', armR: 'relax' }); look(jy, JOY_R, DEN_R, 22);
    look(dn, DEN_R, JOY_R, 40); dn.head[1] += 4;
    if (id === 'l_room30') { dn.head = [0, 18, 0]; if (f > at(30, 0.5)) look(dn, DEN_R, JOY_R, 40); }
    if (id === 'l_joy31') { jy.ex = f > at(31, 0.7) ? 'stern' : 'sad'; jy.armR = f > at(31, 0.35) && f < at(31, 0.7) ? 'open' : 'chest'; jy.armL = 'relax'; }
    if (id === 'l_den32') { dn.ex = 'stern'; dn.armR = 'relax'; dn.armL = f > at(32, 0.4) ? 'open' : 'counter'; rm((o) => o.p === 'phone'); add({ p: 'phone', at: Rm([0.3, 0.745, -0.35]), rx: -Math.PI / 2 }); }
    return done();
  }

  // ---------------- STUDIO ----------------
  if (set === 'studio') {
    if (id === 'g_studio14' || id === 'g_live15') {
      const ch = stand('cheska', ST(CHE_ST), face(CHE_ST, RING), { seed: 5, ex: 'grin', armL: 'hips', armR: 'wave' });
      if (id === 'g_studio14') { ch.ex = 'smile'; ch.armR = f % 90 < 45 ? 'point' : 'open'; look(ch, CHE_ST, [-1.2, 0, -1.9], 40); }
      if (id === 'g_live15') { ch.armR = f > at(15, 0.55) ? 'point' : 'wave'; if (f > at(15, 0.55)) { ch.ex = 'laugh'; } }
      return done();
    }
    if (id === 'k_edit25') { const ch = sit('cheska', ST(DESK), 0, 0.47, { seed: 5, ex: 'grin', armL: 'counter', armR: 'counter', lean: 0.08 }); ch.head = [-10, 0, 0]; return done(); }
    // 26-28: Joy holds the plank; Cheska has stood up; Berta at the side
    const jy = stand('joyS', ST(JOY_ST), face(JOY_ST, CHE_UP), { seed: 1, ex: 'cry', armL: 'hold', armR: 'hold' }); prop('plank', 'joyS', 'hand', 1, [-0.08, 0.04, 0.06], { rx: 0.3 });
    const ch = stand('cheska', ST(CHE_UP), face(CHE_UP, JOY_ST), { seed: 5, ex: 'grin', armL: 'hips', armR: 'relax' });
    const be = stand('berta', ST(BER_ST), face(BER_ST, JOY_ST), { seed: 2, ex: 'laugh', armL: 'cross', armR: 'cross' });
    if (id === 'k_joy26') { jy.ex = 'cry'; jy.armL = 'hold'; jy.armR = f > at(26, 0.4) ? 'point' : 'hold'; }
    if (id === 'k_che27') { ch.ex = 'grin'; ch.armR = f > at(27, 0.5) ? 'point' : 'open'; ch.armL = 'hips'; }
    if (id === 'k_ber28') { be.ex = 'laugh'; be.armR = f > at(28, 0.45) ? 'point' : 'mouth'; be.armL = 'hips'; look(be, BER_ST, JOY_ST, 30); }
    return done();
  }

  // ---------------- SALA ----------------
  if (set === 'sala') {
    if (id === 'b_photo2') return done();
    if (id === 'c_fam3' || id === 'c_migo4' || id === 'c_joy5') {
      const dn = sit('dennis', S_(SOFA_R), 10, SEAT, { seed: 2, ex: 'neutral', armL: 'counter', armR: PHONE }); phone('dennis'); dn.head = [0, 16, 0];
      const jy = stand('joyH', S_(JOY_M), -20, { seed: 1, ex: 'smile', armL: 'relax', armR: 'relax' }); look(jy, JOY_M, CHAIR, 35);
      if (id === 'c_fam3') { const mg = stand('migo', S_(MIGO_ST), 30, { seed: 3, ex: 'laugh', armL: 'relax', armR: 'point' }); look(mg, MIGO_ST, CHAIR, 40); }
      else { const mg = sit('migo', S_(CHAIR), -20, 0.32, { seed: 3, ex: 'laugh', armL: 'open', armR: 'open' }); if (id === 'c_migo4') { look(mg, CHAIR, JOY_M, 28); mg.armR = f > at(4, 0.5) ? 'wave' : 'open'; } else { mg.ex = 'smile'; look(mg, CHAIR, JOY_M, 30); }
        if (id === 'c_joy5') { jy.ex = 'warm'; jy.armL = 'chest'; } }
      return done();
    }
    if (id === 'd_enter6' || id === 'd_caloy6' || id === 'd_cheska6' || id === 'd_berta7' || id === 'd_den8' || id === 'd_joy9') {
      const jy = stand('joyH', S_(JOY_N), 90, { seed: 1, ex: 'shock', armL: 'relax', armR: 'relax' });
      const dn = stand('dennis', S_(DEN_N), face(DEN_N, BER_N), { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' });
      const be = id === 'd_enter6' ? walk('berta', at(6, 0.24), at(6, 0.38), [[3.0, 0, 0.6], BER_N].map(S_), { seed: 2, ex: 'grin', ry: -90, armLw: [-0.2, 0.14, 0.15], armRw: 'relax', armL: [-0.2, 0.14, 0.15], armR: 'wave' }) : stand('berta', S_(BER_N), -90, { seed: 2, ex: 'grin', armL: 'relax', armR: 'relax' });
      if (id === 'd_enter6') { if (f < at(6, 0.24)) { be.x = S_([3.0])[0]; be.z = 0.6; be.ry = -90; } prop('case1', 'berta', 'hand', -1, [0, 0.0, -0.02], {}); }
      const ca = stand('caloy', S_(CAL_N), face(CAL_N, JOY_N), { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' });
      const ch = stand('cheska', S_(CHE_N), -70, { seed: 5, ex: 'grin', armL: 'relax', armR: 'phone' }); phone('cheska');
      if (id === 'd_enter6' && f < at(6, 0.33)) { L.splice(L.indexOf(ca), 1); L.splice(L.indexOf(ch), 1); rm((o) => o.p === 'phone'); }
      if (id === 'd_caloy6') { ca.ex = 'sad'; look(ca, CAL_N, JOY_N, 30); ca.armL = 'relax'; ca.armR = 'chest'; }
      if (id === 'd_cheska6') { ch.ex = 'laugh'; ch.head = [0, 10, 0]; ch.armL = 'hips'; }
      if (id === 'd_berta7') { be.ex = f > at(7, 0.5) ? 'grin' : 'smile'; be.armL = 'chest'; be.armR = f > at(7, 0.5) ? 'count' : 'open'; look(be, BER_N, JOY_N, 20); jy.ex = 'neutral'; }
      if (id === 'd_den8') { look(dn, DEN_N, JOY_N, 40); dn.ex = 'smile'; dn.armL = 'open'; dn.armR = 'open'; dn.ry = face(DEN_N, JOY_N); }
      if (id === 'd_joy9') { jy.ex = 'smile'; jy.armL = 'relax'; jy.armR = 'chest'; look(jy, JOY_N, BER_N, 20); be.ex = 'laugh'; }
      if (id !== 'd_enter6') { look(jy, JOY_N, id === 'd_den8' ? DEN_N : BER_N, 30); }
      return done();
    }
    if (id === 'e_room10' || id === 'e_berta11') {
      const jy = stand('joyH', S_([0.15, 0, 0.45]), -120, { seed: 1, ex: 'shock', armL: 'relax', armR: 'relax' });
      const dn = stand('dennis', S_([0.85, 0, 0.1]), -110, { seed: 2, ex: 'neutral', armL: 'pocket', armR: 'pocket' });
      const be = id === 'e_room10' ? walk('berta', A(10) - 6, Bn(10) - 6, [[0.7, 0, -0.3], [-1.85, 0, 0.15], BER_D].map(S_), { seed: 2, ex: 'grin', ry: face(BER_D, [0.15, 0, 0.45]), armLw: [-0.2, 0.14, 0.15], armRw: 'relax', armL: [-0.2, 0.14, 0.15], armR: 'hips' }) : stand('berta', S_(BER_D), face(BER_D, [0.15, 0, 0.45]), { seed: 2, ex: 'neutral', armL: [-0.2, 0.14, 0.15], armR: 'hips' });
      prop('case1', 'berta', 'hand', -1, [0, 0.0, -0.02], {});
      if (id === 'e_berta11') { be.ex = f > at(11, 0.5) ? 'grin' : 'neutral'; be.armR = f > at(11, 0.3) && f < at(11, 0.6) ? 'hips' : 'point'; look(be, BER_D, [0.15, 0, 0.45], 20); }
      if (!be.moving) look(jy, [0.15, 0, 0.45], BER_D, 40);
      return done();
    }
    if (id === 'f_year13') {   // a year: Berta on the sofa with the remote, Cheska shooting selfies
      const be = sit('berta', S_(SOFA_L), 10, SEAT, { seed: 2, ex: 'laugh', armL: 'counter', armR: PHONE }); phone('berta');
      const ch = sit('cheska', S_(SOFA_R), -10, SEAT, { seed: 5, ex: 'grin', armL: 'counter', armR: 'phone' }); phone('cheska', 1, 'phone2'); ch.head = [0, -8, 0];
      return done();
    }
    if (id === 'h_bills16') {
      const jy = sit('joyS', S_(SOFA_R), 0, SEAT, { seed: 1, ex: 'sad', armL: 'counter', armR: 'face', lean: 0.15 }); jy.head = [10, 0, 0];
      return done();
    }
    if (id === 'i_morning17' || id === 'i_joy18' || id === 'i_berta19' || id === 'i_joy20' || id === 'i_berta21') {
      const be = sit('berta', S_(SOFA_L), 15, SEAT, { seed: 2, ex: 'neutral', armL: 'counter', armR: PHONE }); phone('berta', 1, 'phone2');
      const jy = id === 'i_morning17' ? walk('joyS', A(17) - 4, at(17, 0.45), [[3.0, 0, 0.6], JOY_IN].map(S_), { seed: 1, ex: 'neutral', ry: face(JOY_IN, SOFA_L), armLw: 'relax', armRw: 'relax', armR: PHONE }) : stand('joyS', S_(JOY_IN), face(JOY_IN, SOFA_L), { seed: 1, ex: 'neutral', armL: 'relax', armR: PHONE });
      if (id === 'i_morning17' && f < A(17) - 4) { jy.x = S_([3.0])[0]; jy.z = 0.6; jy.ry = -90; }
      prop('bag', 'joyS', 'hand', -1, [0, -0.12, 0.0], {});
      if (!jy.moving) { phone('joyS'); jy.head = [-6, 12, 0]; jy.ex = id === 'i_morning17' ? 'shock' : jy.ex; }
      look(be, SOFA_L, [0.6, 0, -1.0], 40);
      if (id === 'i_joy18') { jy.ex = 'shock'; jy.armR = 'relax'; jy.armL = 'relax'; look(jy, JOY_IN, SOFA_L, 30); rm((o) => o.p === 'phone'); jy.armR = f > at(18, 0.5) ? 'open' : PHONE; if (f <= at(18, 0.5)) phone('joyS'); }
      if (id === 'i_berta19') { be.ex = 'stern'; look(be, SOFA_L, JOY_IN, 40); be.armR = 'counter'; be.armL = f > at(19, 0.5) ? 'point' : 'counter'; rm((o) => o.p === 'phone2'); }
      if (id === 'i_joy20') { jy.ex = 'sad'; jy.armR = 'chest'; jy.armL = 'relax'; look(jy, JOY_IN, SOFA_L, 30); rm((o) => o.p === 'phone'); }
      if (id === 'i_berta21') { be.ex = f > at(21, 0.5) ? 'grin' : 'stern'; look(be, SOFA_L, JOY_IN, 40); be.armL = 'wave'; be.armR = 'counter'; rm((o) => o.p === 'phone2'); }
      return done();
    }
    if (id === 'l_caloy33') {
      const ca = stand('caloy', S_(CAL_33), 18, { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' }); ca.head = [0, 18, 0];
      if (f > at(33, 0.55)) { ca.head = [0, 8, 0]; shake(ca); }
      return done();
    }
    if (id.startsWith('m_') || id.startsWith('n_')) {
      const be = sit('berta', S_(SOFA_L), 15, SEAT, { seed: 2, ex: 'grin', armL: 'counter', armR: 'counter' }); look(be, SOFA_L, AG, 35);
      const dn = sit('dennis', S_(SOFA_R), -10, SEAT, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' }); look(dn, SOFA_R, AG, 35);
      const ag = stand('agent', S_(AG), face(AG, [-0.95, 0, -1.45]), { seed: 6, ex: 'smile', armL: 'hold', armR: 'hold' }); prop('folder', 'agent', 'hand', 1, [-0.1, 0.06, 0.08], { rx: -0.9 });
      const peek = id !== 'm_sala35' && !id.startsWith('n_');
      const jy = stand('joyS', S_(JOY_P), -110, { seed: 1, ex: 'shock', armL: 'relax', armR: 'chest' }); look(jy, JOY_P, SOFA_L, 30);
      prop('bag', 'joyS', 'hand', -1, [0, -0.12, 0.0], {});
      if (id === 'm_sala35') { L.splice(L.indexOf(jy), 1); rm((o) => o.p === 'bag'); ag.armR = f % 80 < 40 ? 'open' : 'hold'; }
      if (id === 'm_ag36') { ag.ex = 'smile'; ag.armL = 'hold'; ag.armR = f > at(36, 0.5) ? 'count' : 'open'; }
      if (id === 'm_ber37' || id === 'm_ber40' || id === 'm_deed41') { be.armR = 'offer'; prop('paper', 'berta', 'hand', 1, [-0.04, 0.02, 0.08], { rx: -1.1 }); }
      if (id === 'm_ber37') { be.ex = 'laugh'; be.lean = 0.1; }
      if (id === 'm_joy38' || id === 'm_joy42') { jy.ex = id === 'm_joy42' ? 'cry' : 'shock'; jy.armR = 'mouth'; }
      if (id === 'm_den39') { dn.ex = 'sad'; look(dn, SOFA_R, SOFA_L, 40); dn.armL = 'open'; dn.armR = 'counter'; }
      if (id === 'm_ber40') { be.ex = 'stern'; be.lean = 0.16; look(be, SOFA_L, SOFA_R, 40); }
      if (id.startsWith('n_')) {   // Mang Caloy came in behind her; she turns
        jy.ry = face(JOY_P, CAL_P); jy.ex = 'cry'; jy.armR = 'relax'; look(jy, JOY_P, CAL_P, 20);
        const ca = stand('caloy', S_(CAL_P), face(CAL_P, JOY_P), { seed: 4, ex: 'warm', armL: 'relax', armR: 'reach' }); look(ca, CAL_P, JOY_P, 20);
        if (id === 'n_key43') { if (f > at(43, 0.35)) { ca.armR = 'offer'; prop('key', 'caloy', 'hand', 1, [0, 0.03, 0.06], { rx: 0.2 }); } jy.ex = f > at(43, 0.35) ? 'shock' : 'cry'; }
        if (id === 'n_hand43' || id === 'n_caloy44') { jy.armR = 'offer'; jy.armL = 'relax'; rm((o) => o.p === 'bag'); prop('key', 'joyS', 'hand', 1, [0, 0.035, 0.05], { rx: 1.2 }); ca.armR = 'relax'; ca.armL = 'relax'; ca.ex = 'warm'; jy.ex = 'moved'; }
        if (id === 'n_caloy44') { ca.armR = f > at(44, 0.55) ? 'point' : 'chest'; }
        if (id === 'n_hand43') { jy.armR = [0.9, 0.15, 0.9]; }
      }
      if (id === 'n_stair45') { L.length = 0; }
      return done();
    }
    return done();
  }
  return done();
};
