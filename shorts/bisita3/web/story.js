// "Ang mga Bisitang Hindi Umalis" Ep2 "Ang Kahon sa Ilalim ng Hagdan": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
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
const S_ = (p) => [X.sala + p[0], p[1], p[2]];         // Joy's sala (back wall z -2.5, front door on the right wall x 3.15, z 0.6)
const ST = (p) => [X.studio + p[0], p[1], p[2]];       // Tatay's workshop -> Cheska's studio
const Y = (p) => [X.yard + p[0], p[1], p[2]];          // the house front (z -2.0) and the gate (z 5.6)
const N = (p) => [X.store + p[0], p[1], p[2]];         // Aling Nena's rice & load store (counter z -1.55, front faces +z)
const M = (p) => [X.muni + p[0], p[1], p[2]];          // munisipyo records office (counter z -0.55)

// ----- places (sala) -----
const SOFA_L = [-1.45, 0, -1.45], SOFA_R = [-0.45, 0, -1.45], SEAT = 0.47;
const JS = [1.75, 0, -0.85], CS = [1.0, 0, -0.1];                              // night: Joy by the little door, Mang Caloy
const BCH = [-2.15, 0, 0.38], DCH = [-1.35, 0, 0.38], JCH = [-0.77, 0, 1.0];  // dining chairs: Berta, Dennis, Joy (side)
const CHE_B = [-2.5, 0, 1.9];                                                // Cheska's live spot (breakfast)
const JM2 = [1.7, 0, 0.35], MG = [1.0, 0, 0.15], MGH = [1.3, 0, 0.23];        // Joy home, Migo, the hug
const CL41 = [0.5, 0, -0.6];
const JKI = [-2.2, 0, -0.15];                                                  // Joy at the kitchen counter (Saturday)
// store / munisipyo
const NENA = [-0.45, 0, -2.15], JST = [0.65, 0, -0.8], CST = [1.1, 0, -0.15];
const CLK = [0, 0, -1.05], JMU = [-0.55, 0, 0.2], CMU = [0.75, 0, 0.55];
// yard
const AGE = [0.6, 0, 0.2], BDOOR = [0.0, 0, -1.3];
const LIVECAM = [C(0, S_([-2.05, 1.6, 4.9]), S_([-2.05, 1.15, 0.38]), 54)];

// ===== shots =====
// 1 hook: midnight, Joy with the old key by the little door under the stairs; then the door itself
SH('a_key1', 0, 'sala', 'home', [C(0, S_([1.15, 1.35, 1.5]), S_([1.95, 1.7, -1.3]), 44), C(at(1, 0.45), S_([1.3, 1.32, 1.0]), S_([1.95, 1.66, -1.3]), 42)], { night: true });
SH('a_door1', at(1, 0.46), 'sala', 'home', [C(at(1, 0.46), S_([2.3, 0.9, 0.4]), S_([2.62, 0.5, -1.57]), 40), C(Bn(1) + 10, S_([2.45, 0.8, -0.3]), S_([2.62, 0.48, -1.57]), 38)], { night: true, fx: { vig: 0.5 } });
// 2 recap: the in-laws took over; the smashed chair; the forged deed
SH('b_sofa2', A(2) - 10, 'sala', 'day', [C(A(2) - 10, S_([-0.7, 1.5, 2.6]), S_([-0.95, 1.0, -1.45]), 46), C(at(2, 0.3), S_([-0.8, 1.42, 2.0]), S_([-0.95, 1.0, -1.45]), 44)]);
SH('b_chair2', at(2, 0.31), 'studio', 'home', [C(at(2, 0.31), ST([0.5, 1.05, 2.2]), ST([0.15, 0.35, 0.75]), 40), C(at(2, 0.54), ST([0.4, 0.95, 1.8]), ST([0.15, 0.35, 0.75]), 38)], { lampK: 1.2, fx: { sat: 0.85, vig: 0.45 } });
SH('b_deed2', at(2, 0.55), 'sala', 'day', [C(at(2, 0.55), S_([-0.95, 1.4, 1.6]), S_([-0.95, 0.8, -1.0]), 42)]);
// 3-5 midnight: Joy and Mang Caloy at the little door
SH('c_night3', A(3) - 10, 'sala', 'home', [C(A(3) - 10, S_([2.9, 1.75, 2.3]), S_([0.0, 1.0, -0.6]), 46), C(Bn(3), S_([2.9, 1.7, 2.0]), S_([1.2, 1.05, -0.6]), 46)], { night: true });
TKS('c_joy4', A(4) - 4, 'sala', 'home', 'joyN', 0, 1.0, 0.92, { dy: -0.05, fov: 33, night: true });
TKS('c_caloy5', A(5) - 4, 'sala', 'home', 'caloy2', 90, 1.05, 0.95, { dy: -0.05, fov: 33, night: true });
TKS('c_two5', at(5, 0.56), 'sala', 'home', 'caloy2', 115, 0.95, 0.85, { dy: -0.05, fov: 33, night: true });
// 6 the door opens; the carved box on the coffee table
SH('c_open6', A(6) - 6, 'sala', 'home', [C(A(6) - 6, S_([3.05, 0.95, -0.4]), S_([2.62, 0.4, -1.85]), 44), C(at(6, 0.44), S_([3.0, 0.82, -0.7]), S_([2.62, 0.35, -1.85]), 40)], { night: true, fx: { vig: 0.5 } });
SH('c_box6', at(6, 0.46), 'sala', 'home', [C(at(6, 0.46), S_([-0.95, 1.1, 0.3]), S_([-0.95, 0.45, -0.52]), 40), C(Bn(6) + 8, S_([-0.95, 0.98, 0.0]), S_([-0.95, 0.45, -0.52]), 36)], { night: true, fx: { vig: 0.45 } });
// 7-12 what Tatay left: the title, the receipts, the letter
SH('d_open7', A(7) - 4, 'sala', 'home', [C(A(7) - 4, S_([-0.95, 1.4, 1.6]), S_([-0.95, 0.78, -0.9]), 50), C(Bn(7), S_([-0.95, 1.38, 1.3]), S_([-0.95, 0.78, -0.9]), 48)], { night: true });
TKS('d_joy8', A(8) - 3, 'sala', 'home', 'joyN', 20, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
SH('d_rcpt9', A(9) - 4, 'sala', 'home', [C(A(9) - 4, S_([-0.95, 1.1, 0.3]), S_([-0.95, 0.45, -0.52]), 40)], { night: true });
TKS('d_joy10', A(10) - 4, 'sala', 'home', 'joyN', 20, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
SH('d_letter11', A(11) - 4, 'sala', 'home', [C(A(11) - 4, S_([-0.95, 1.1, 0.3]), S_([-0.95, 0.45, -0.52]), 40)], { night: true });
TKS('d_cry11', at(11, 0.86), 'sala', 'home', 'joyN', 15, 0.92, 0.84, { dy: -0.05, fov: 32, night: true, fx: { warm: 0.3 } });
TKS('d_caloy12', A(12) - 4, 'sala', 'home', 'caloy2', -20, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
// 13-16 the breakfast livestream (the planted clue: Berta "practising penmanship")
SH('e_bf13', A(13) - 8, 'sala', 'day', [C(A(13) - 8, S_([-1.2, 1.75, 4.6]), S_([-1.75, 1.0, 0.6]), 48), C(Bn(13), S_([-1.5, 1.7, 4.2]), S_([-1.8, 1.0, 0.6]), 46)]);
SH('e_live14', A(14) - 4, 'sala', 'day', [C(A(14) - 4, S_([-2.05, 1.6, 4.9]), S_([-2.05, 1.15, 0.38]), 54), C(Bn(14), S_([-2.05, 1.58, 4.7]), S_([-2.05, 1.15, 0.38]), 53)]);
TKS('e_berta15', A(15) - 3, 'sala', 'day', 'berta2', 20, 1.0, 0.9, { dy: -0.05, fov: 33 });
SH('e_paper16', A(16) - 4, 'sala', 'day', [C(A(16) - 4, S_([-2.0, 1.3, 1.6]), S_([-2.17, 0.78, 0.95]), 36), C(Bn(16) + 10, S_([-2.05, 1.18, 1.35]), S_([-2.17, 0.78, 0.95]), 32)], { fx: { vig: 0.5 } });
// 17-21 the "notary" is a rice & load store
SH('f_walk17', A(17) - 8, 'store', 'day', [C(A(17) - 8, N([-2.2, 1.6, 4.8]), N([4.5, 1.2, 0.5]), 44), C(Bn(17), N([-0.8, 1.65, 4.6]), N([1.0, 1.25, -0.6]), 44)], { lampK: 0.6 });
SH('f_sign18', A(18) - 4, 'store', 'day', [C(A(18) - 4, N([0.0, 1.9, 6.6]), N([0.0, 1.95, -1.1]), 48), C(Bn(18) + 6, N([0.0, 1.88, 6.3]), N([0.0, 1.92, -1.1]), 48)], { lampK: 0.6 });
TKS('f_nena19', A(19) - 3, 'store', 'day', 'nena', 15, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 0.6 });
TKS('f_joy20', A(20) - 3, 'store', 'day', 'joyT', -115, 0.98, 0.88, { dy: -0.05, fov: 33, lampK: 0.6, kicks: [[A(20) + 3, 0.015]] });
TKS('f_nena21', A(21) - 3, 'store', 'day', 'nena', 15, 0.95, 0.88, { dy: -0.05, fov: 33, lampK: 0.6 });
// 22-25 the munisipyo: no such notary
TKS('g_muni22', A(22) - 8, 'muni', 'hosp', 'clerk', -5, 1.2, 1.0, { dy: -0.05, fov: 34, lampK: 1.0 });
TKS('g_clerk23', A(23) - 3, 'muni', 'hosp', 'clerk', 10, 1.0, 0.92, { dy: -0.05, fov: 33, lampK: 1.0 });
SH('g_list23', at(23, 0.22), 'muni', 'hosp', [C(at(23, 0.22), M([0.6, 1.45, 0.2]), M([0.75, 1.25, -0.75]), 36)], { lampK: 1.0 });
TKS('g_clerk23b', at(23, 0.7), 'muni', 'hosp', 'clerk', -15, 0.95, 0.88, { dy: -0.05, fov: 33, lampK: 1.0 });
TKS('g_caloy24', A(24) - 3, 'muni', 'hosp', 'caloy2', -60, 1.0, 0.9, { dy: -0.05, fov: 33, lampK: 1.0 });
TKS('g_joy25', A(25) - 3, 'muni', 'hosp', 'joyT', 30, 1.0, 0.86, { dy: -0.05, fov: 33, lampK: 1.0 });
// 26-31 home: Migo and Lolo's action cam; the hug
SH('h_home26', A(26) - 8, 'sala', 'day', [C(A(26) - 8, S_([-0.6, 1.55, 3.4]), S_([1.6, 1.05, 0.2]), 44), C(Bn(26), S_([0.1, 1.45, 2.6]), S_([1.35, 0.95, 0.2]), 42)]);
TKS('h_migo27', A(27) - 4, 'sala', 'day', 'migo2', 30, 1.0, 0.9, { dy: -0.04, fov: 34 });
TKS('h_joy28', A(28) - 3, 'sala', 'day', 'joyT', -70, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('h_migo29', A(29) - 3, 'sala', 'day', 'migo2', 30, 0.95, 0.88, { dy: -0.04, fov: 34 });
TKS('h_migo30', A(30) - 3, 'sala', 'day', 'migo2', 20, 0.9, 0.8, { dy: -0.04, fov: 33 });
SH('h_hug31', A(31) - 6, 'sala', 'day', [C(A(31) - 6, S_([0.05, 1.4, 1.35]), S_([1.5, 1.15, 0.3]), 40), C(at(31, 0.6), S_([0.35, 1.38, 1.15]), S_([1.5, 1.18, 0.3]), 36)], { fx: { warm: 0.35 } });
TKS('h_smile31', at(31, 0.62), 'sala', 'day', 'migo2', 15, 0.95, 0.85, { dy: -0.04, fov: 33, fx: { warm: 0.35 } });
// 32-37 dinner: the plan, and the little red light
SH('i_dinner32', A(32) - 8, 'sala', 'home', [C(A(32) - 8, S_([-1.15, 1.7, 4.3]), S_([-1.35, 0.95, 0.7]), 48), C(Bn(32), S_([-1.2, 1.65, 3.9]), S_([-1.35, 0.95, 0.7]), 46)], { night: true });
TKS('i_berta33', A(33) - 3, 'sala', 'home', 'berta2', 35, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('i_joy34', A(34) - 3, 'sala', 'home', 'joyT', -60, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('i_den35', A(35) - 3, 'sala', 'home', 'dennis2', -15, 1.0, 0.9, { dy: -0.05, fov: 33, night: true });
TKS('i_berta36', A(36) - 3, 'sala', 'home', 'berta2', 20, 0.98, 0.84, { dy: -0.05, fov: 33, night: true, fx: { vig: 0.5 } });
SH('i_toy37', A(37) - 6, 'sala', 'home', [C(A(37) - 6, S_([-1.6, 1.05, 1.45]), S_([-2.8, 0.3, 1.75]), 44), C(at(37, 0.46), S_([-1.95, 0.85, 1.5]), S_([-2.78, 0.28, 1.72]), 36)], { night: true, fx: { vig: 0.55 } });
SH('i_pov37', at(37, 0.48), 'sala', 'home', [C(at(37, 0.48), S_([-2.78, 0.85, 1.75]), S_([-1.75, 1.15, 0.38]), 60)], { night: true, fx: { sat: 0.8, vig: 0.5 } });
// 38-41 midnight: the replay
SH('j_phone38', A(38) - 8, 'sala', 'home', [C(A(38) - 8, S_([-0.3, 1.35, 1.2]), S_([-0.45, 1.05, -1.45]), 42), C(at(38, 0.42), S_([-0.35, 1.3, 0.7]), S_([-0.45, 1.08, -1.45]), 38)], { night: true, lampK: 0.6 });
SH('j_replay38', at(38, 0.43), 'sala', 'day', [C(at(38, 0.43), S_([-2.05, 1.6, 4.9]), S_([-2.05, 1.15, 0.38]), 54), C(Bn(38) + 6, S_([-2.1, 1.45, 3.2]), S_([-2.15, 0.95, 0.6]), 40)]);
TKS('j_joy39', A(39) - 3, 'sala', 'home', 'joyN', 10, 0.95, 0.86, { dy: -0.05, fov: 33, night: true, lampK: 0.6, kicks: [[A(39) + 3, 0.02]] });
SH('j_sig39', at(39, 0.3), 'sala', 'day', [C(at(39, 0.3), S_([-2.0, 1.3, 1.6]), S_([-2.17, 0.78, 0.95]), 34)]);
TKS('j_joy39b', at(39, 0.86), 'sala', 'home', 'joyN', 10, 0.9, 0.84, { dy: -0.05, fov: 32, night: true, lampK: 0.6 });
SH('j_replay40', A(40) - 4, 'sala', 'day', [C(A(40) - 4, S_([-2.05, 1.6, 4.9]), S_([-2.05, 1.15, 0.38]), 54), C(Bn(40), S_([-2.05, 1.58, 4.5]), S_([-2.05, 1.15, 0.38]), 52)]);
TKS('j_caloy41', A(41) - 4, 'sala', 'home', 'caloy2', -80, 1.0, 0.9, { dy: -0.05, fov: 33, night: true, lampK: 0.6 });
// 42-46 Saturday: the black car, the agent, Berta; Joy smiles in the kitchen
SH('k_car42', A(42) - 8, 'yard', 'day', [C(A(42) - 8, Y([4.2, 1.4, 6.4]), Y([-2.5, 0.9, 7.6]), 46), C(Bn(42), Y([4.0, 1.45, 6.2]), Y([0.0, 0.9, 7.5]), 46)]);
TKS('k_ag43', A(43) - 4, 'yard', 'day', 'agent2', 170, 1.05, 0.95, { dy: -0.05, fov: 34 });
TKS('k_ber44', A(44) - 3, 'yard', 'day', 'berta2', -10, 1.0, 0.9, { dy: -0.05, fov: 33 });
SH('k_joy45', A(45) - 6, 'sala', 'day', [C(A(45) - 6, S_([-0.9, 1.5, 1.4]), S_([-2.25, 1.2, -0.2]), 42), C(at(45, 0.6), S_([-1.35, 1.45, 0.85]), S_([-2.22, 1.3, -0.15]), 36)]);
TKS('k_smile45', at(45, 0.62), 'sala', 'day', 'joyK', -30, 0.95, 0.85, { dy: -0.05, fov: 32, fx: { warm: 0.25 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(2) - 10, 'iris'], [A(3) - 10, 'iris'], [A(13) - 8, 'zoom'], [A(17) - 8, 'whip'], [A(22) - 8, 'whip'], [A(26) - 8, 'zoom'], [A(32) - 8, 'iris'], [A(38) - 8, 'iris'], [A(42) - 8, 'zoom'], [A(45) - 6, 'whip']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays =====
const RCPT = [['KAHOY', 'Narra at Yakal', '1996'], ['PAKO', '5 kilo', '1996'], ['YERO', '24 piraso', '1997'], ['SEMENTO', '40 sako', '1996'], ['BINTANA', 'Capiz', '1997'], ['HAGDAN', 'Narra', '1998']];
const LETTER = ["Anak, kung binabasa mo 'to,", 'may nagtatangkang kumuha', 'ng bahay natin.', 'Huwag kang matakot.', 'Bawat pako rito, may resibo.', 'Bawat pader, may pangalan mo.'];
export const OVERLAYS = [
  { a: 0, b: at(1, 0.56), k: 'hook', lines: ['BINEBENTA NA NILA', 'ANG BAHAY...', 'PERO MAY ITINAGO', 'SI TATAY.'] },
  { a: at(1, 0.6), b: Bn(1) + 8, k: 'end', text: 'ANG MGA BISITANG HINDI UMALIS', sub: 'Episode 2: Ang Kahon sa Ilalim ng Hagdan', y: 300, fadeOut: true },
  { a: A(2) - 4, b: at(2, 0.24), k: 'chip', text: 'NOONG NAKARAAN...', col: '#ffd88a', y: 300 },
  { a: at(2, 0.56), b: Bn(2) + 8, k: 'deed', tag: 'PEKENG PIRMA!' },
  { a: A(3) - 6, b: at(3, 0.6), k: 'chip', text: 'HATINGGABI', col: '#a8c8ff', y: 300 },
  { a: at(7, 0.2), b: Bn(7) + 4, k: 'title', owner: 'JOY R. MENDOZA' },
  { a: A(9) - 2, b: Bn(9) + 6, k: 'receipts', items: RCPT },
  { a: A(11) - 2, b: at(11, 0.86), k: 'letter', lines: LETTER },
  { a: A(13) - 6, b: at(13, 0.6), k: 'chip', text: 'KINAUMAGAHAN', col: '#ffd88a', y: 300 },
  { a: A(14) - 2, b: Bn(14) + 4, k: 'live', v0: 2310, v1: 2875, user: 'chesk.vibes', cm: [['@kuya_jun', 'Good morning Chesk!'], ['@lablab.22', 'Ang sipag mag-sulat ni Tita!']], cmAt: [0.2, 0.55] },
  { a: at(17, 0.45), b: Bn(17) + 4, k: 'chip', text: 'NOTARYO: ATTY. R. VILLAFUERTE', col: '#a8c8ff', y: 300 },
  { a: A(19), b: at(19, 0.42), k: 'name', name: 'ALING NENA', sub: 'tindera ng bigas at load', col: '#e8a060', y: 1660 },
  { a: A(22) - 6, b: at(22, 0.65), k: 'chip', text: 'MUNISIPYO', col: '#a8e0ff', y: 300 },
  { a: at(23, 0.22), b: at(23, 0.7), k: 'list' },
  { a: at(26, 0.55), b: Bn(26) + 4, k: 'chip', text: 'ACTION CAM: REGALO NI LOLO', col: '#7ae07a', y: 300 },
  { a: A(32) - 6, b: at(32, 0.7), k: 'chip', text: 'HAPUNAN', col: '#ffd88a', y: 300 },
  { a: at(37, 0.5), b: Bn(37) + 12, k: 'rec', t0: 1234 },
  { a: A(38) - 6, b: at(38, 0.4), k: 'chip', text: 'HATINGGABI', col: '#a8c8ff', y: 300 },
  { a: at(38, 0.44), b: Bn(38) + 6, k: 'replay', views: '52,184' },
  { a: at(39, 0.31), b: at(39, 0.86), k: 'sig', tag: "PIRMA KO 'YAN!" },
  { a: A(40) - 2, b: Bn(40) + 4, k: 'replay', views: '52,184' },
  { a: A(42) - 6, b: at(42, 0.62), k: 'chip', text: 'SABADO, 10:00 NG UMAGA', col: '#ffd88a', y: 300 },
  { a: at(43, 0.62), b: Bn(43) + 6, k: 'chip', text: '₱1,000,000 CASH', col: '#7ae07a', y: 300 },
  { a: A(46) - 10, b: TOTAL, k: 'next', ep: 'EPISODE 3', title: 'ANG PIRMA', sub: 'Sino ang mahuhuli sa sarili niyang bibig?' },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = S.night || S.light === 'night';
  const bf = ['e_bf13', 'e_live14', 'e_berta15', 'e_paper16', 'j_replay38', 'j_sig39', 'j_replay40'].includes(id);
  const dn = id.startsWith('i_');
  const drive = ss(win(f, A(42) - 8, at(42, 0.72)));
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: !night, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: false, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, kakanin: false, school: false, trikeY: null, motorY: null,
    night, salaDoor: id === 'h_home26' ? clamp((f - (A(26) - 8)) / 10) * (1 - ss(win(f, at(26, 0.36), at(26, 0.5)))) : 0,
    cases: false, chairSala: false, papers: false, broken: S.set === 'studio', chairStudio: false, sacks: false,
    stairOpen: id === 'c_open6' ? ss(win(f, A(6), at(6, 0.32))) : (f > A(6) && f < A(13) - 8 ? 1 : 0),
    boxIn: f < at(6, 0.46), boxT: f >= at(6, 0.46) && f < A(7) - 4 ? 'closed' : (f >= A(7) - 4 && f < A(13) - 8 ? 'open' : null),
    dining: bf ? 'bf' : dn ? 'dn' : (id.startsWith('k_joy') || id === 'k_smile45') ? 'empty' : null,
    toyBox: f >= A(32) - 8 && !bf, rec: f >= A(32) - 8,
    carY: S.set === 'yard' && f >= A(42) - 8 ? [lerp(-14, -0.2, drive), 7.6, 0] : null,
    lampK: S.lampK ?? (S.set === 'studio' ? 1.2 : S.set === 'yard' ? 0.0 : night ? 1.25 : 0.7) }; };

// ===== actors =====
const SPK = { 4: 'joyN', 5: 'caloy2', 8: 'joyN', 11: 'joyN', 12: 'caloy2', 14: 'cheska2', 15: 'berta2', 19: 'nena', 20: 'joyT', 21: 'nena', 23: 'clerk', 24: 'caloy2', 25: 'joyT',
  27: 'migo2', 28: 'joyT', 29: 'migo2', 30: 'migo2', 33: 'berta2', 34: 'joyT', 35: 'dennis2', 36: 'berta2', 39: 'joyN', 41: 'caloy2', 43: 'agent2', 44: 'berta2' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PHONE = [0.95, 0.12, 1.65];
const HUGJ = [0.75, 0.3, 0.9, 0.9];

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

  // ---------------- SALA ----------------
  if (set === 'sala') {
    if (id === 'a_key1' || id === 'a_door1') {
      const jy = stand('joyN', S_(JS), 20, { seed: 1, ex: 'neutral', armL: 'relax', armR: [0.9, 0.15, 0.9] }); jy.head = [-4, -10, 0];
      prop('key', 'joyN', 'hand', 1, [0, 0.035, 0.05], { rx: 1.2 });
      if (f > at(1, 0.25)) { jy.ex = 'stern'; jy.head = [-14, -4, 0]; }
      return done();
    }
    if (id === 'b_sofa2' || id === 'b_deed2') {
      const be = sit('berta2', S_(SOFA_L), 10, SEAT, { seed: 2, ex: 'laugh', armL: 'counter', armR: PHONE }); phone('berta2', 1, 'phone2');
      const ch = sit('cheska2', S_(SOFA_R), -10, SEAT, { seed: 5, ex: 'grin', armL: 'counter', armR: 'phone' }); phone('cheska2'); ch.head = [0, -8, 0];
      if (id === 'b_deed2') L.length = 0;
      return done();
    }
    if (id.startsWith('c_') && id !== 'c_box6') {   // midnight at the little door
      const jy = id === 'c_night3' ? walk('joyN', A(3) - 6, Bn(3) - 8, [[-1.9, 0, -0.3], [0.6, 0, 0.25], JS].map(S_), { seed: 1, ex: 'neutral', ry: face(JS, CS), armLw: 'relax', armRw: [0.6, 0.15, 0.8], armR: [0.9, 0.15, 0.9] }) : stand('joyN', S_(JS), face(JS, CS), { seed: 1, ex: 'neutral', armL: 'relax', armR: [0.9, 0.15, 0.9] });
      prop('key', 'joyN', 'hand', 1, [0, 0.035, 0.05], { rx: 1.2 });
      const ca = stand('caloy2', S_(CS), face(CS, JS), { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (id === 'c_night3') { if (f < A(3) - 6) { const p0 = S_([-1.9, 0, -0.3]); jy.x = p0[0]; jy.z = p0[2]; jy.ry = 90; } ca.ry = 100; look(ca, CS, [jy.x - X.sala, 0, jy.z], 40); }
      if (!jy.moving) look(jy, JS, CS, 30);
      if (id === 'c_joy4') { jy.ex = 'shock'; jy.armL = 'chest'; }
      if (id === 'c_caloy5' || id === 'c_two5') { ca.ex = f > at(5, 0.35) ? 'warm' : 'sad'; ca.armR = f > at(5, 0.4) && f < at(5, 0.85) ? 'point' : 'chest'; jy.ex = 'sad'; if (id === 'c_two5') ca.armR = 'open'; }
      if (id === 'c_open6') { jy.ry = face(JS, [2.62, 0, -1.57]); jy.ex = 'shock'; jy.armR = 'reach'; look(jy, JS, [2.62, 0, -1.57], 20); ca.ry = face(CS, [2.62, 0, -1.57]); ca.ex = 'warm'; rm((o) => o.p === 'key'); }
      return done();
    }
    if (id === 'c_box6' || id.startsWith('d_')) {   // on the sofa, the box on the coffee table
      const jy = sit('joyN', S_(SOFA_R), -8, SEAT, { seed: 1, ex: 'shock', armL: 'counter', armR: 'counter', lean: 0.1 }); jy.head = [-14, -8, 0];
      const ca = sit('caloy2', S_(SOFA_L), 12, SEAT, { seed: 4, ex: 'warm', armL: 'counter', armR: 'counter' }); look(ca, SOFA_L, SOFA_R, 30);
      if (id === 'd_open7') { jy.ex = f > at(7, 0.1) ? 'moved' : 'shock'; jy.armR = 'reach'; }
      if (id === 'd_joy8') { jy.ex = 'moved'; jy.armR = 'hold'; jy.armL = 'hold'; jy.head = [-10, 0, 0]; prop('paper', 'joyN', 'hand', 1, [-0.04, 0.02, 0.08], { rx: -1.1 }); }
      if (id === 'd_rcpt9') { jy.armR = 'reach'; }
      if (id === 'd_joy10') { jy.ex = 'shock'; jy.armR = 'hold'; jy.armL = 'relax'; jy.head = [-8, 0, 0]; prop('letter', 'joyN', 'hand', 1, [-0.03, 0.03, 0.06], { rx: -1.0 }); }
      if (id === 'd_letter11' || id === 'd_cry11') { jy.ex = 'cry'; jy.armR = 'hold'; jy.armL = 'hold'; jy.head = [-12, 0, 0]; prop('letter', 'joyN', 'hand', 1, [-0.03, 0.03, 0.06], { rx: -1.0 }); }
      if (id === 'd_cry11') { jy.head = [-6 + 2 * Math.sin(f * 0.05), 0, 0]; jy.ex = f > at(11, 0.95) ? 'moved' : 'cry'; }
      if (id === 'd_caloy12') { ca.ex = f > at(12, 0.6) ? 'warm' : 'sad'; ca.armR = f > at(12, 0.6) ? 'chest' : 'counter'; ca.armL = f > at(12, 0.6) ? 'reach' : 'counter'; jy.ex = 'moved'; look(jy, SOFA_R, SOFA_L, 30); }
      return done();
    }
    if (id.startsWith('e_') || id === 'j_replay38' || id === 'j_sig39' || id === 'j_replay40') {   // breakfast livestream (and its replay)
      const be = sit('berta2', S_(BCH), 0, SEAT, { seed: 2, ex: 'neutral', armL: 'counter', armR: [1.25, 0.05, 0.55 + 0.06 * Math.sin(f * 0.7)], lean: 0.12 }); be.head = [-16, 0, 0];
      const dn = sit('dennis2', S_(DCH), -5, SEAT, { seed: 2, ex: 'neutral', armL: 'counter', armR: PHONE }); phone('dennis2', 1, 'phone2'); dn.head = [-12, 6, 0];
      const ch = stand('cheska2', S_(CHE_B), face(CHE_B, [-2.05, 0, 4.9]), { seed: 5, ex: 'grin', armL: 'wave', armR: 'phone' }); phone('cheska2');
      ch.armL = f % 70 < 35 ? 'wave' : 'open'; if (f > at(14, 0.55) && f < Bn(14)) { ch.ex = 'laugh'; ch.armL = 'point'; }
      if (id === 'e_berta15') { be.ex = 'stern'; be.head = [0, 0, 0]; look(be, BCH, CHE_B, 40); be.armR = 'counter'; be.armL = f > at(15, 0.3) ? 'point' : 'counter'; ch.ex = 'grin'; }
      if (id === 'e_paper16') { be.head = [-18, 0, 0]; }
      return done();
    }
    if (id.startsWith('h_')) {   // home: Migo and the action cam
      const jy = id === 'h_home26' ? walk('joyT', A(26) - 4, at(26, 0.36), [[3.0, 0, 0.6], JM2].map(S_), { seed: 1, ex: 'smile', ry: face(JM2, MG), armLw: 'relax', armRw: 'relax' }) : stand('joyT', S_(JM2), face(JM2, MG), { seed: 1, ex: 'warm', armL: 'relax', armR: 'relax' });
      if (id === 'h_home26' && f < A(26) - 4) { const p0 = S_([3.0, 0, 0.6]); jy.x = p0[0]; jy.z = p0[2]; jy.ry = -90; }
      prop('bag', 'joyT', 'hand', -1, [0, -0.12, 0.0], {});
      const mg = id === 'h_home26' ? walk('migo2', at(26, 0.3), at(26, 0.55), [[-0.4, 0, -0.7], MG].map(S_), { seed: 3, ex: 'smile', ry: face(MG, JM2), armLw: 'relax', armRw: [0.8, 0.1, 0.9], armR: 'offer', run: true, stride: 0.8 }) : stand('migo2', S_(MG), face(MG, JM2), { seed: 3, ex: 'neutral', armL: 'relax', armR: 'offer' });
      if (id === 'h_home26' && f < at(26, 0.3)) { const p0 = S_([-0.4, 0, -0.7]); mg.x = p0[0]; mg.z = p0[2]; }
      prop('cam', 'migo2', 'hand', 1, [0, 0.03, 0.05], {});
      if (!mg.moving) look(mg, MG, JM2, 35); if (!jy.moving) look(jy, JM2, MG, 35);
      if (id === 'h_migo27') { mg.ex = 'stern'; mg.armR = 'offer'; mg.armL = f > at(27, 0.55) ? 'point' : 'relax'; jy.ex = 'shock'; }
      if (id === 'h_joy28') { jy.ex = 'warm'; jy.lean = 0.12; jy.armR = 'reach'; jy.head = [jy.head[0], -14, 0]; }
      if (id === 'h_migo29') { mg.ex = 'proud'; mg.armR = 'offer'; mg.armL = 'chest'; nod(mg, 0.6); }
      if (id === 'h_migo30') { mg.ex = 'sad'; mg.armR = 'offer'; mg.armL = 'relax'; mg.head = [mg.head[0], -12, 0]; }
      if (id === 'h_hug31' || id === 'h_smile31') {
        L.length = 0;
        const j2 = stand('joyT', S_(JM2), face(JM2, MGH), { seed: 1, ex: 'moved', armL: HUGJ, armR: HUGJ, lean: 0.18 }); j2.head = [0, -16, 0];
        const m2 = stand('migo2', S_(MGH), face(MGH, JM2), { seed: 3, ex: 'cry', armL: 'hug', armR: 'hug', lean: 0.06 }); m2.head = [55, 10, 8];
        if (id === 'h_smile31') { m2.ex = 'smile'; m2.ry = face(MGH, JM2) - 45; m2.armL = 'relax'; m2.armR = 'relax'; m2.lean = 0; j2.armL = 'relax'; j2.armR = 'relax'; j2.ex = 'warm'; look(m2, MGH, [1.4, 0, 2.0], 30); }
      }
      return done();
    }
    if (id.startsWith('i_')) {   // dinner
      const be = sit('berta2', S_(BCH), 15, SEAT, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' });
      const dn = sit('dennis2', S_(DCH), -5, SEAT, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' });
      const jy = sit('joyT', S_(JCH), -90, SEAT, { seed: 1, ex: 'neutral', armL: 'counter', armR: 'counter' });
      look(be, BCH, JCH, 40); look(dn, DCH, JCH, 30); look(jy, JCH, BCH, 10);
      if (id === 'i_berta33') { be.ex = f > at(33, 0.5) ? 'grin' : 'smile'; be.armR = f > at(33, 0.4) ? 'point' : 'open'; }
      if (id === 'i_joy34') { jy.ex = 'smile'; jy.armR = 'chest'; nod(jy, 0.5); }
      if (id === 'i_den35' || id === 'i_berta36' || id === 'i_toy37' || id === 'i_pov37') {   // Joy has gone to the kitchen
        rm((o) => o.c === 'joyT');
        dn.ry = -20; look(dn, DCH, BCH, 40); dn.ex = 'sad'; dn.lean = 0.12; be.ry = 20; look(be, BCH, DCH, 40); be.ex = 'stern';
        if (id === 'i_berta36' || id === 'i_pov37') { be.lean = 0.15; be.armR = f > at(36, 0.6) ? 'count' : 'counter'; be.ex = f > at(36, 0.55) ? 'grin' : 'stern'; }
      }
      if (id === 'i_toy37') L.length = 0;
      return done();
    }
    if (id === 'j_phone38' || id === 'j_joy39' || id === 'j_joy39b' || id === 'j_caloy41') {
      const jy = sit('joyN', S_(SOFA_R), 0, SEAT, { seed: 1, ex: 'neutral', armL: 'counter', armR: PHONE, lean: 0.08 }); phone('joyN'); jy.head = [-14, 0, 0];
      if (id === 'j_joy39') { jy.ex = 'shock'; jy.armL = 'mouth'; jy.head = [-6, 0, 0]; }
      if (id === 'j_joy39b') { jy.ex = 'stern'; jy.head = [-2, 0, 0]; }
      if (id === 'j_caloy41') {
        const ca = walk('caloy2', A(41) - 4, at(41, 0.25), [[1.6, 0, 0.4], CL41].map(S_), { seed: 4, ex: 'stern', ry: face(CL41, SOFA_R), armLw: 'relax', armRw: 'relax' });
        if (!ca.moving) { look(ca, CL41, SOFA_R, 30); ca.armR = f > at(41, 0.5) ? 'point' : 'chest'; }
        jy.ex = 'moved'; look(jy, SOFA_R, CL41, 35); jy.armR = 'counter'; rm((o) => o.p === 'phone');
      }
      return done();
    }
    if (id === 'k_joy45' || id === 'k_smile45') {
      const jy = stand('joyK', S_(JKI), 25, { seed: 1, ex: 'neutral', armL: 'wipe', armR: 'wipe' }); jy.head = [-10, 0, 0];
      if (f > at(45, 0.55)) { jy.ex = 'smile'; jy.head = [0, 14, 0]; jy.armL = 'relax'; jy.armR = 'relax'; }
      if (f > A(46) - 10) { jy.ex = 'proud'; }
      return done();
    }
    return done();
  }

  // ---------------- STUDIO (recap: the smashed chair) ----------------
  if (set === 'studio') return done();

  // ---------------- STORE ----------------
  if (set === 'store') {
    const nn = stand('nena', N(NENA), 15, { seed: 7, ex: 'smile', armL: 'counter', armR: 'counter' }); look(nn, NENA, JST, 25);
    const jy = id === 'f_walk17' ? walk('joyT', A(17) - 8, Bn(17) - 6, [[6.2, 0, 0.7], [2.0, 0, 0.3], JST].map(N), { seed: 1, ex: 'neutral', ry: face(JST, NENA), armLw: 'relax', armRw: 'relax' }) : stand('joyT', N(JST), face(JST, NENA), { seed: 1, ex: 'neutral', armL: 'relax', armR: 'relax' });
    const ca = id === 'f_walk17' ? walk('caloy2', A(17) - 2, Bn(17) - 2, [[7.0, 0, 1.2], [2.6, 0, 0.8], CST].map(N), { seed: 4, ex: 'neutral', ry: face(CST, NENA), armLw: 'relax', armRw: 'relax' }) : stand('caloy2', N(CST), face(CST, NENA), { seed: 4, ex: 'neutral', armL: 'relax', armR: 'relax' });
    prop('folder', 'joyT', 'hand', -1, [0, -0.06, 0.05], { rx: 0.2 });
    if (!jy.moving) look(jy, JST, NENA, 25); if (!ca.moving) look(ca, CST, NENA, 25);
    if (id === 'f_nena19') { nn.ex = f > at(19, 0.5) ? 'neutral' : 'smile'; nn.armR = f > at(19, 0.5) ? 'point' : 'open'; nn.armL = 'counter'; }
    if (id === 'f_joy20') { jy.ex = 'shock'; jy.armR = 'mouth'; }
    if (id === 'f_nena21') { nn.ex = 'grin'; nod(nn, 1); nn.armR = f > at(21, 0.55) ? 'point' : 'open'; jy.ex = 'shock'; }
    return done();
  }

  // ---------------- MUNISIPYO ----------------
  if (set === 'muni') {
    const ck = stand('clerk', M(CLK), 0, { seed: 8, ex: 'neutral', armL: 'counter', armR: 'counter' }); look(ck, CLK, JMU, 30);
    const jy = stand('joyT', M(JMU), face(JMU, CLK), { seed: 1, ex: 'neutral', armL: 'relax', armR: 'relax' }); look(jy, JMU, CLK, 25);
    const ca = stand('caloy2', M(CMU), face(CMU, CLK), { seed: 4, ex: 'neutral', armL: 'relax', armR: 'relax' }); look(ca, CMU, CLK, 25);
    prop('folder', 'joyT', 'hand', -1, [0, -0.06, 0.05], { rx: 0.2 });
    if (id === 'g_muni22' || id === 'g_list23') { ck.ry = 35; ck.head = [10, -6, 0]; ck.armR = 'reach'; }
    if (id === 'g_clerk23') { ck.ex = 'neutral'; ck.armR = 'open'; }
    if (id === 'g_clerk23b') { ck.ex = 'smile'; ck.armR = 'offer'; jy.ex = 'shock'; }
    if (id === 'g_caloy24') { ca.ry = face(CMU, JMU); look(ca, CMU, JMU, 30); ca.ex = 'stern'; ca.armR = f > at(24, 0.4) ? 'point' : 'open'; jy.ry = face(JMU, CMU); }
    if (id === 'g_joy25') { jy.ry = face(JMU, CMU); look(jy, JMU, CMU, 30); jy.ex = f > at(25, 0.6) ? 'proud' : 'stern'; jy.armR = f > at(25, 0.35) && f < at(25, 0.75) ? 'count' : 'relax'; ca.ry = face(CMU, JMU); look(ca, CMU, JMU, 30); ca.ex = 'shock'; }
    return done();
  }

  // ---------------- YARD (Saturday) ----------------
  if (set === 'yard') {
    const be = stand('berta2', Y(BDOOR), face(BDOOR, AGE), { seed: 2, ex: 'grin', armL: 'relax', armR: 'relax' });
    if (id === 'k_car42') { be.ex = 'grin'; be.armR = f > at(42, 0.7) ? 'wave' : 'relax'; look(be, BDOOR, [-1.6, 0, 7.6], 40); return done(); }
    const ag = walk('agent2', A(43) - 6, at(43, 0.55), [[0.85, 0, 5.2], AGE].map(Y), { seed: 6, ex: 'smile', ry: face(AGE, BDOOR), armLw: 'relax', armRw: 'relax', armL: 'relax', armR: 'relax' });
    prop('folder', 'agent2', 'hand', -1, [0, -0.06, 0.05], { rx: 0.2 });
    if (id === 'k_ag43' && !ag.moving) { ag.armR = 'open'; ag.ex = 'grin'; look(ag, AGE, BDOOR, 30); }
    if (id === 'k_ber44') { ag.armR = 'relax'; be.ex = 'laugh'; be.armR = 'wave'; be.armL = f > at(44, 0.5) ? 'open' : 'relax'; look(be, BDOOR, AGE, 30); }
    else look(be, BDOOR, [ag.x - X.yard, 0, ag.z], 40);
    return done();
  }
  return done();
};
