// "Alas-Nuwebe": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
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
const L_ = at3(X.lorna), K_ = at3(X.kwarto), G_ = at3(X.condo), HK = at3(X.hk), N = at3(X.store), HL = at3(X.hall), ST = at3(X.street), HO = at3(X.hosp), Y = at3(X.yard);

// ----- places (local to each set) -----
// Lorna's house: armchair (faces +z), phone table on her right, sofa back right, dining table front right
const NCH = [-1.45, 0, -1.98], LIA_N = [-0.72, 0, -1.48], PAO_N = [-0.5, 0, -1.86], BEN_T = [-0.82, 0, -1.42], SOFA = [1.55, 0, -2.12], SOFA2 = [1.4, 0, -2.12];
const DL = [0.72, 0, 0.9], DR = [2.68, 0, 0.9], DB = [1.7, 0, 0.22];
// store: payphone on the left facade, bench on the right (the sidewalk is 0.12 m high)
const PAY = [-2.25, 0.12, -0.6], GRK = [-1.5, 0.12, -0.05], PKK = [-0.85, 0.12, 0.15], BENCH = [2.9, 0.12, -0.6];
// HK flat
const MAD = [1.0, 0, -1.15], LHK = [0.3, 0, -0.55], DESK = [-1.4, 0, -1.36];
// Paolo's room
const BED = [-0.55, 0, -0.58], LIA_K = [0.3, 0, -0.22];
// hospital
const DOK = [-0.6, 0, 1.15], PAO_H = [0.45, 0, 1.45], BEN_H = [1.15, 0, 1.15];

// ===== shots =====
// HOOK (no text): the house at night, Nanay by the old phone, she lifts it
SH('a_win1', 0, 'lorna', 'home', [C(0, L_([0.3, 1.55, 2.4]), L_([-1.3, 1.05, -2.1]), 46), C(at(1, 0.52), L_([-0.55, 1.3, 0.3]), L_([-1.5, 1.0, -2.1]), 40)], { night: true, fx: { warm: 0.2, vig: 0.5 } });
TKS('a_lift1', at(1, 0.52), 'lorna', 'home', 'lornaN', 20, 1.0, 0.78, { night: true, fov: 34, fx: { warm: 0.2, vig: 0.5 } });
TKS('a_hello2', A(2) - 6, 'lorna', 'home', 'lornaN', -18, 0.72, 0.6, { night: true, fov: 32, fx: { warm: 0.22, vig: 0.5 } });
TKC('a_paolo3', A(3) - 6, 'lorna', 'home', 'paoloT', face(PAO_N, NCH), 1, 0.9, 0.75, { deg: 52, night: true, fx: { warm: 0.15, vig: 0.5 } });
// ACT 1: Hong Kong, the Sunday call at the store, Tatay raising them, Mother's Day, "Boses ka lang"
SH('b_hk4', A(4) - 10, 'hk', 'home', [C(A(4) - 10, HK([1.5, 1.45, 2.1]), HK([0.62, 1.05, -0.85]), 44), C(Bn(4), HK([1.3, 1.35, 1.3]), HK([0.62, 1.05, -0.85]), 40)], { night: true, fx: { warm: 0.1, sat: 0.9 } });
SH('b_store5', A(5) - 8, 'store', 'night', [C(A(5) - 8, N([-0.9, 1.5, 3.5]), N([-1.5, 1.2, -0.25]), 46), C(Bn(5), N([-1.05, 1.45, 3.0]), N([-1.5, 1.2, -0.25]), 44)], { night: true, fx: { sat: 0.9 } });
SH('b_trike6', A(6) - 6, 'street', 'day', [C(A(6) - 6, ST([0.9, 1.5, 4.2]), ST([0.6, 1.0, -0.4]), 44), C(at(6, 0.45), ST([0.7, 1.4, 3.4]), ST([0.4, 1.05, -0.4]), 42)], { fx: { sat: 0.95 } });
SH('b_braid6', at(6, 0.47), 'lorna', 'home', [C(at(6, 0.47), L_([0.9, 1.3, 2.3]), L_([1.7, 0.95, -0.1]), 40), C(Bn(6) + 6, L_([1.2, 1.25, 1.85]), L_([1.7, 0.95, -0.1]), 36)], { night: true, fx: { warm: 0.2 } });
SH('c_hallW', A(7) - 8, 'hall', 'hall', [C(A(7) - 8, HL([0, 1.6, -0.6]), HL([0, 2.2, -8.3]), 46), C(at(7, 0.32), HL([0, 1.45, -1.3]), HL([0, 1.7, -6.0]), 44)]);
TKS('c_hall7', at(7, 0.34), 'hall', 'hall', 'paoloK', 12, 1.0, 0.8, { fov: 36 });
SH('c_call8', A(8) - 8, 'store', 'night', [C(A(8) - 8, N([-2.3, 1.4, 3.0]), N([-1.75, 1.05, -0.4]), 44), C(Bn(8) + 4, N([-2.2, 1.3, 2.5]), N([-1.75, 1.05, -0.4]), 40)], { night: true, fx: { sat: 0.9 } });
TKC('c_kid9', A(9) - 4, 'store', 'night', 'paoloK', 30, 1, 0.7, 0.55, { deg: 5, night: true, fx: { sat: 0.9, vig: 0.5 }, kicks: [[at(9, 0.1), 0.02]] });
SH('c_hang10', at(9, 1) + 6, 'store', 'night', [C(at(9, 1) + 6, N([0.2, 1.5, 3.4]), N([-0.6, 1.0, -0.4]), 46), C(Bn(10), N([1.2, 1.4, 3.0]), N([1.8, 0.9, -0.5]), 44)], { night: true, fx: { sat: 0.9 } });
TKC('c_grace11', A(11) - 4, 'store', 'night', 'graceK', 30, -1, 0.75, 0.62, { deg: 10, night: true, fx: { sat: 0.9 } });
TKS('c_awake12', A(12) - 6, 'store', 'night', 'paoloK', -25, 1.0, 0.8, { night: true, fov: 36, fx: { sat: 0.85, vig: 0.5 } });
// ACT 2: homecoming, champorado, the phone; forgetting, the payphone, the doctor
SH('d_home13', A(13) - 10, 'lorna', 'home', [C(A(13) - 10, L_([2.05, 1.7, 3.9]), L_([2.05, 1.55, -2.7]), 54), C(at(13, 0.42), L_([2.0, 1.65, 3.4]), L_([2.0, 1.5, -2.7]), 52)], { noFront: true, fx: { warm: 0.2 } });
SH('d_enter13', at(13, 0.42), 'lorna', 'home', [C(at(13, 0.42), L_([0.6, 1.5, -1.55]), L_([0.15, 1.2, 1.6]), 44), C(Bn(13) + 8, L_([0.5, 1.45, -1.2]), L_([0.1, 1.2, 1.4]), 40)], { fx: { warm: 0.2 } });
SH('d_meal14', A(14) - 6, 'lorna', 'home', [C(A(14) - 6, L_([0.15, 1.75, 2.45]), L_([2.25, 0.95, 0.45]), 44), C(Bn(14), L_([0.3, 1.65, 2.25]), L_([2.25, 0.95, 0.5]), 40)], { fx: { warm: 0.2 } });
TKC('d_nanay15', A(15) - 4, 'lorna', 'home', 'lornaR', -90, 1, 0.75, 0.62, { deg: 28, fx: { warm: 0.22 } });
TKC('d_paolo16', A(16) - 4, 'lorna', 'home', 'paoloG', 90, -1, 0.75, 0.62, { deg: 28, fx: { warm: 0.1 } });
SH('d_phone17', A(17) - 6, 'lorna', 'home', [C(A(17) - 6, L_([0.95, 1.45, 1.3]), L_([-0.9, 1.0, -1.6]), 44), C(Bn(17), L_([0.2, 1.3, 0.5]), L_([-1.3, 1.0, -1.9]), 40)], { night: true, fx: { warm: 0.15, vig: 0.5 } });
SH('e_keys18', A(18) - 10, 'lorna', 'home', [C(A(18) - 10, L_([0.8, 1.5, 1.9]), L_([-0.3, 1.2, -1.0]), 42), C(Bn(18), L_([0.4, 1.45, 1.1]), L_([-0.3, 1.25, -1.0]), 38)], { fx: { warm: 0.1, sat: 0.9 } });
TKS('e_search19', A(19) - 6, 'street', 'night', 'paoloT', -80, 1.35, 1.1, { night: true, fov: 40, dy: -0.25, up: 0.15, fx: { vig: 0.5 } });
SH('e_found20', A(20) - 6, 'store', 'night', [C(A(20) - 6, N([-0.4, 1.55, 3.2]), N([-1.4, 1.2, -0.4]), 46), C(at(20, 0.62), N([-1.55, 1.45, 1.7]), N([-2.2, 1.35, -0.6]), 36)], { night: true, fx: { sat: 0.9, vig: 0.45 } });
TKC('e_doc21', A(21) - 6, 'hosp', 'hosp', 'doktora', 60, -1, 0.95, 0.8, { deg: 32 });
SH('e_night22', A(22) - 8, 'lorna', 'home', [C(A(22) - 8, L_([0.4, 1.4, 1.6]), L_([-1.4, 1.05, -2.0]), 44), C(Bn(22), L_([-0.3, 1.3, 0.6]), L_([-1.45, 1.05, -2.0]), 40)], { night: true, fx: { warm: 0.15, vig: 0.5 } });
TKC('e_lia23', A(23) - 4, 'lorna', 'home', 'liaN', -45, 1, 0.7, 0.6, { deg: 15, night: true, fx: { warm: 0.2 } });
TKS('e_lola24', A(24) - 4, 'lorna', 'home', 'lornaN', 28, 0.75, 0.62, { night: true, fov: 32, fx: { warm: 0.2 } });
SH('e_tuck25', A(25) - 8, 'lorna', 'home', [C(A(25) - 8, L_([-2.6, 1.45, -0.25]), L_([-1.05, 1.1, -1.65]), 48), C(at(25, 0.52), L_([-2.5, 1.4, -0.45]), L_([-1.1, 1.05, -1.7]), 44)], { night: true, fx: { warm: 0.2, vig: 0.5 } });
SH('e_sofa25', at(25, 0.55), 'lorna', 'home', [C(at(25, 0.55), L_([0.0, 1.55, 3.7]), L_([0.0, 0.95, -2.0]), 58), C(Bn(25) + 8, L_([0.0, 1.5, 3.3]), L_([0.0, 0.95, -2.0]), 56)], { noFront: true, night: true, fx: { warm: 0.2, vig: 0.5 } });
// ACT 3: "Nandito ako!" / "Maliit pa si Paolo", the yard, the shoebox
TKC('f_shout26', A(26) - 4, 'lorna', 'home', 'paoloT', face(PAO_N, NCH), 1, 0.85, 0.7, { deg: 45, night: true, fx: { vig: 0.5 }, kicks: [[at(26, 0.4), 0.025]] });
TKS('f_nanay27', A(27) - 4, 'lorna', 'home', 'lornaN', 32, 0.7, 0.58, { night: true, fov: 32, fx: { warm: 0.1, vig: 0.55 } });
SH('f_out28', A(28) - 6, 'yard', 'night', [C(A(28) - 6, Y([0.9, 1.5, 5.0]), Y([0.2, 1.3, -1.0]), 46), C(Bn(28), Y([0.8, 1.45, 4.6]), Y([0.3, 1.2, 0.6]), 42)], { night: true, lampK: 1.0, fx: { vig: 0.5 } });
TKC('f_tatay29', A(29) - 4, 'yard', 'night', 'benN', face([-0.3, 0, 0.95], [0.5, 0, 1.6]), -1, 0.75, 0.65, { deg: 30, night: true, lampK: 1.0, fx: { vig: 0.5 } });
// THE TAPES
SH('g_box30', A(30) - 8, 'lorna', 'home', [C(A(30) - 8, L_([1.7, 1.5, 1.75]), L_([1.7, 0.9, 0.5]), 40), C(Bn(30) + 4, L_([1.7, 1.4, 1.5]), L_([1.7, 0.95, 0.4]), 36)], { night: true, fx: { warm: 0.2, vig: 0.5 } });
TKS('g_rec31', A(31) - 6, 'hk', 'home', 'lornaHK', -12, 1.05, 0.9, { night: true, fov: 36, fx: { warm: 0.1, sat: 0.9 } });
TKS('g_tape32', A(32) - 6, 'hk', 'home', 'lornaHK', 14, 0.72, 0.6, { night: true, fov: 32, fx: { warm: 0.12, sat: 0.9 } });
TKS('g_listen32', at(32, 0.52), 'lorna', 'home', 'paoloT', -18, 0.78, 0.62, { night: true, fov: 32, fx: { warm: 0.18, vig: 0.5 } });
SH('g_last33', A(33) - 8, 'lorna', 'home', [C(A(33) - 8, L_([1.75, 1.4, 1.5]), L_([1.7, 1.05, 0.3]), 38), C(Bn(33) + 10, L_([1.72, 1.35, 1.25]), L_([1.7, 1.08, 0.25]), 34)], { night: true, fx: { warm: 0.2, vig: 0.55 } });
TKS('g_cry34', A(34) - 6, 'lorna', 'home', 'paoloT', 15, 0.7, 0.58, { night: true, fov: 32, fx: { warm: 0.15, vig: 0.55 } });
// THE ANSWER
SH('h_plug35', A(35) - 8, 'lorna', 'home', [C(A(35) - 8, L_([-0.6, 1.4, 0.5]), L_([-2.3, 1.0, -1.85]), 42), C(at(35, 0.48), L_([-0.9, 1.35, -0.2]), L_([-2.3, 1.0, -1.9]), 38)], { fx: { warm: 0.15 } });
TKS('h_call35', at(35, 0.5), 'lorna', 'home', 'paoloT', 20, 0.85, 0.75, { fov: 34, fx: { warm: 0.15 } });
TKS('h_grace36', A(36) - 4, 'condo', 'home', 'graceN', -15, 0.72, 0.62, { night: true, fov: 32, fx: { warm: 0.1 } });
SH('h_room37', A(37) - 8, 'kwarto', 'home', [C(A(37) - 8, K_([0.5, 1.35, 1.4]), K_([-0.5, 0.95, -0.6]), 44), C(Bn(37), K_([0.0, 1.15, 0.6]), K_([-0.55, 1.0, -0.6]), 38)], { night: true, fx: { warm: 0.1, vig: 0.5 } });
SH('h_ring38', A(38) - 4, 'lorna', 'home', [C(A(38) - 4, L_([-1.6, 1.2, -0.9]), L_([-2.2, 0.85, -2.2]), 36), C(Bn(38), L_([-1.5, 1.15, -1.1]), L_([-2.1, 0.88, -2.2]), 32)], { night: true, fx: { warm: 0.2, vig: 0.5 }, kicks: [[A(38) + 2, 0.012], [A(38) + 30, 0.012]] });
TKS('h_hello39', A(39) - 2, 'lorna', 'home', 'lornaN', 22, 0.72, 0.6, { night: true, fov: 32, fx: { warm: 0.25 } });
TKS('h_paolo40', A(40) - 4, 'kwarto', 'home', 'paoloT', -15, 0.72, 0.6, { night: true, fov: 32, fx: { warm: 0.15, vig: 0.45 } });
TKS('h_listen40', at(40, 0.55), 'lorna', 'home', 'lornaN', -22, 0.68, 0.58, { night: true, fov: 32, fx: { warm: 0.28 } });
TKS('h_nanay41', A(41) - 4, 'lorna', 'home', 'lornaN', 25, 0.62, 0.55, { night: true, fov: 32, fx: { warm: 0.3 } });
TKC('h_lia42', A(42) - 4, 'kwarto', 'home', 'liaN', -30, 1, 0.75, 0.65, { deg: 10, night: true, fx: { warm: 0.2 } });
TKS('h_apo43', A(43) - 4, 'lorna', 'home', 'lornaN', -20, 0.66, 0.56, { night: true, fov: 32, fx: { warm: 0.3 } });
// ENDING: every nine o'clock someone answers
SH('i_bukas44', A(44) - 8, 'lorna', 'home', [C(A(44) - 8, L_([0.5, 1.45, 1.0]), L_([1.15, 1.05, -1.8]), 46), C(Bn(44), L_([0.75, 1.35, 0.4]), L_([1.2, 1.05, -1.8]), 42)], { fx: { warm: 0.15 } });
TKS('i_grace45', A(45) - 8, 'condo', 'home', 'graceN', 18, 0.85, 0.75, { night: true, fov: 34 });
TKS('i_lia45', at(45, 0.36), 'kwarto', 'home', 'liaN', -10, 0.8, 0.7, { night: true, fov: 34, fx: { warm: 0.15 } });
TKS('i_tatay45', at(45, 0.68), 'yard', 'night', 'benN', 20, 0.85, 0.75, { night: true, lampK: 1.0, fov: 34 });
SH('i_offer46', A(46) - 6, 'kwarto', 'home', [C(A(46) - 6, K_([0.4, 1.3, 1.3]), K_([-0.5, 0.95, -0.6]), 42), C(Bn(46), K_([0.05, 1.15, 0.55]), K_([-0.55, 1.0, -0.6]), 36)], { night: true, fx: { warm: 0.1 } });
SH('j_family47', A(47) - 10, 'lorna', 'home', [C(A(47) - 10, L_([0.05, 1.6, 3.6]), L_([0.05, 1.0, -1.8]), 58), C(Bn(47), L_([-0.2, 1.45, 2.6]), L_([-0.1, 1.0, -1.8]), 54)], { noFront: true, night: true, fx: { warm: 0.3 } });
SH('j_end48', A(48) - 10, 'yard', 'night', [C(A(48) - 10, Y([0.4, 1.6, 4.2]), Y([0.2, 1.6, -2.0]), 50), C(TOTAL, Y([0.2, 4.6, 10.5]), Y([0.0, 2.6, -2.0]), 50)], { night: true, lampK: 1.2, fx: { warm: 0.3, vig: 0.5 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(13) - 10, 'iris'], [A(18) - 10, 'iris'], [A(26) - 4, 'whip'], [A(28) - 6, 'whip'], [A(30) - 8, 'iris'], [A(35) - 8, 'iris'], [A(44) - 8, 'iris'], [A(47) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text in the first or last seconds) =====
export const OVERLAYS = [
  { a: A(4) - 4, b: at(4, 0.4), k: 'chip', text: 'HONG KONG, 19 TAON', col: '#ffd88a', y: 300 },
  { a: A(5), b: at(5, 0.45), k: 'chip', text: 'LINGGO, 9:00 PM', col: '#ffd88a', y: 300 },
  { a: A(13) - 4, b: at(13, 0.5), k: 'chip', text: 'PAGKALIPAS NG 14 NA TAON', col: '#ffd88a', y: 300 },
  { a: at(21, 0.05), b: at(21, 0.6), k: 'name', name: 'DRA. VILLANUEVA', sub: 'neurologist', col: '#9ad8f0', y: 1660 },
  { a: A(22) - 4, b: Bn(22) + 4, k: 'chip', text: 'GABI-GABI, ALAS-NUWEBE', col: '#ffd88a', y: 300 },
  { a: at(30, 0.42), b: Bn(30) + 4, k: 'tape', nums: [1, 2, 3, 4, 5, 6, 7], tag: 'DAAN-DAANG TAPE' },
  { a: at(33, 0.12), b: Bn(33) + 10, k: 'tape', num: 988, tag: '"PAG-UWI KO, SASAGUTIN NA NIYA AKO."' },
  { a: A(37) - 4, b: at(37, 0.5), k: 'chip', text: '9:00 PM', col: '#ffd88a', y: 300 },
  { a: A(46), b: at(46, 0.45), k: 'chip', text: 'ALOK: MAGTURO SA ABROAD', col: '#9ad8f0', y: 300 },
  { a: at(46, 0.5), b: Bn(46), k: 'chip', text: 'TINANGGIHAN', col: '#ff9a8a', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = S.night || S.light === 'night';
  const hand = ['a_lift1', 'a_hello2', 'a_paolo3', 'e_night22', 'e_lia23', 'e_lola24', 'e_tuck25', 'e_sofa25', 'f_shout26', 'f_nanay27', 'h_listen40', 'h_nanay41', 'h_apo43', 'j_family47'].includes(id)
    || (id === 'a_win1' && f >= at(1, 0.6)) || (id === 'h_hello39' && f >= A(39)) || (id === 'e_night22');
  const alas = {
    handUp: hand && !(id === 'f_shout26' && f >= at(26, 0.45)) && id !== 'f_nanay27' || (id === 'f_nanay27' && false),
    plugged: f >= at(35, 0.25), blanket: S.set === 'lorna' && ((f >= at(25, 0.3) && f < A(28) - 6) || (f >= A(38) - 4 && f < A(44) - 8) || id === 'j_family47'),
    tarp: f >= A(13) - 10 && f < A(18) - 10, lechon: id === 'd_home13' || id === 'd_enter13', champ: ['d_meal14', 'd_nanay15', 'd_paolo16'].includes(id),
    tapeBox: f >= A(30) - 8 && f < A(35) - 8, tapes: f >= at(30, 0.4) && f < A(35) - 8, player: f >= A(32) - 6 && f < A(35) - 8,
    ring: id === 'h_ring38', payUp: ['b_store5', 'c_call8', 'c_kid9', 'c_grace11', 'c_awake12', 'e_found20'].includes(id) || (id === 'c_hang10' && f < at(10, 0.12)),
    rec: id === 'g_rec31' || id === 'g_tape32', mday: S.set === 'hall', noFront: !!S.noFront,
  };
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: id === 'b_trike6' ? [1.7, -0.6, 90, 0] : null,
    houseDay: !night, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: false, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas,
    lampK: S.lampK ?? (S.set === 'yard' ? (night ? 1.0 : 0.0) : night ? 1.2 : 0.75) }; };

// ===== actors =====
const SPK = { 2: 'lornaN', 9: 'paoloK', 11: 'graceK', 15: 'lornaR', 16: 'paoloG', 21: 'doktora', 23: 'liaN', 24: 'lornaN', 26: 'paoloT', 27: 'lornaN', 29: 'benN',
  32: 'lornaHK', 36: 'graceN', 39: 'lornaN', 40: 'paoloT', 41: 'lornaN', 42: 'liaN', 43: 'lornaN' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const EAR = [1.32, 0.58, 2.62]; const ear = (c, key = 'handset', side = -1) => { const o = L.find((a) => a.c === c); if (o) { if (side < 0) o.armL = EAR; else o.armR = EAR; } return prop(key, c, 'hand', side, [0, 0.05, 0.02], { rx: 0.1 }); };
  const cellAt = (c, key = 'cell') => prop(key, c, 'hand', 1, [0, 0.04, 0.02], { rx: -0.25, ry: 180 });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const nod = (o, k = 1) => { o.head = [o.head[0], o.head[1] + 7 * k * Math.sin(f * 0.35), o.head[2]]; return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f; return L; };
  const w = worldAt(f).alas;

  // ---------------- Lorna's house ----------------
  if (set === 'lorna') {
    const old = f >= A(18) - 10, youngHome = f >= A(13) - 10 && f < A(18) - 10;
    // Nanay in the armchair (night scenes) — with the handset when it is up
    const nanayChair = ['a_win1', 'a_lift1', 'a_hello2', 'a_paolo3', 'd_phone17', 'e_night22', 'e_lia23', 'e_lola24', 'e_tuck25', 'e_sofa25', 'f_shout26', 'f_nanay27', 'h_ring38', 'h_hello39', 'h_listen40', 'h_nanay41', 'h_apo43', 'j_family47'].includes(id);
    if (nanayChair) { const key = youngHome ? 'lornaR' : 'lornaN';
      const n = sit(key, L_(NCH), 0, 0.47, { seed: 2, ex: 'warm', armL: 'hold', armR: w.handUp ? 'phone' : 'counter', lean: 0.05 });
      if (w.handUp) ear(key); else if (!['d_phone17'].includes(id)) n.armR = 'hold';
      if (id === 'a_win1') { n.ex = 'warm'; n.head = [-25 + 8 * Math.sin(f * 0.02), 2, 0]; if (!w.handUp && f > at(1, 0.4)) n.armR = 'reach'; }
      if (id === 'a_lift1') { n.ex = 'smile'; n.head = [-10, -4, 0]; }
      if (id === 'a_hello2') { n.ex = f > at(2, 0.4) ? 'smile' : 'warm'; n.head = [-8, 4 + 3 * Math.sin(f * 0.05), 0]; }
      if (id === 'a_paolo3') { n.ex = 'warm'; }
      if (id === 'd_phone17') { n.ex = 'sad'; n.armR = 'hold'; n.head = [-35, -6, 0]; }
      if (id === 'e_lola24') { n.ex = 'smile'; n.head = [22, 2, 0]; }
      if (id === 'e_lia23') { n.ex = 'smile'; look(n, NCH, LIA_N, 30); }
      if (id === 'f_shout26') { n.ex = f > at(26, 0.45) ? 'shock' : 'warm'; look(n, NCH, PAO_N, 40); if (f > at(26, 0.45)) { n.armR = 'chest'; } }
      if (id === 'f_nanay27') { n.ex = f > at(27, 0.5) ? 'sad' : 'warm'; look(n, NCH, PAO_N, 40); n.armR = 'chest'; nod(n, 0.3); }
      if (id === 'h_ring38') { n.ex = f > at(38, 0.4) ? 'shock' : 'neutral'; n.head = [-38, -4, 0]; n.armR = f > at(38, 0.7) ? 'reach' : 'hold'; }
      if (id === 'h_hello39') { n.ex = f > at(39, 0.35) ? 'grin' : 'shock'; }
      if (id === 'h_listen40') { n.ex = f > at(40, 0.85) ? 'moved' : 'warm'; nod(n, 0.25); }
      if (id === 'h_nanay41') { n.ex = f % 60 < 34 ? 'moved' : 'laugh'; n.armL = 'chest'; }
      if (id === 'h_apo43') { n.ex = 'grin'; n.armL = 'mouth'; }
      if (id === 'j_family47') { n.ex = 'laugh'; }
    }
    if (id === 'a_paolo3') { const p = stand('paoloT', L_(PAO_N), face(PAO_N, NCH), { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }); p.head = [p.head[0], -6, 0]; }
    if (id === 'b_braid6') { const g = sit('graceK', L_(DB), 0, 0.47, { seed: 4, ex: 'smile', armL: 'hold', armR: 'hold' }); const b = stand('benY', L_([1.7, 0, -0.5]), 0, { seed: 5, ex: 'warm', armL: 'holdHi', armR: 'holdHi', bow: 0.12 }); b.head = [6 * Math.sin(f * 0.08), -18, 0]; }
    if (id === 'd_home13' || id === 'd_enter13') { const DOOR = [0.2, 0, 2.6], BH = [2.0, 0, -0.45], GH = [1.3, 0, -0.7], PH = [2.7, 0, -0.75];
      const n = id === 'd_enter13' ? walk('lornaR', at(13, 0.42), Bn(13) - 10, [L_([0.2, 0, 2.5]), L_([0.1, 0, 1.25])], { seed: 2, ex: 'grin', armLw: 'swing', armRw: 'swing', ry: 180, armL: 'open', armR: 'open' }) : null;
      const tgt = n ? [n.x - X.lorna, 0, n.z] : DOOR;
      const b = stand('benN', L_(BH), face(BH, DOOR), { seed: 5, ex: 'warm', armR: n ? 'open' : 'relax' }); look(b, BH, tgt, 40);
      const g = stand('graceN', L_(GH), face(GH, DOOR), { seed: 4, ex: 'grin', armL: n ? 'clap' : 'relax', armR: n ? 'clap' : 'relax' });
      const p = stand('paoloG', L_(PH), face(PH, DOOR), { seed: 3, ex: 'neutral', armL: 'pocket', armR: 'pocket' }); look(p, PH, tgt, 30); }
    if (['d_meal14', 'd_nanay15', 'd_paolo16'].includes(id)) {
      const n = sit('lornaR', L_(DR), -90, 0.47, { seed: 2, ex: 'grin', armL: 'counter', armR: 'counter' }); look(n, DR, DL, 30);
      const p = sit('paoloG', L_(DL), 90, 0.47, { seed: 3, ex: 'neutral', armL: 'counter', armR: 'counter' }); look(p, DL, DR, 30);
      const b = sit('benN', L_(DB), 0, 0.47, { seed: 5, ex: 'smile' }); look(b, DB, f < A(16) ? DR : DL, 40);
      if (id === 'd_nanay15') { n.armR = 'offer'; n.ex = 'grin'; }
      if (id === 'd_paolo16') { p.ex = 'neutral'; p.head = [p.head[0], -8, 0]; n.ex = f > at(16, 0.6) ? 'sad' : 'smile'; }
      if (id === 'd_meal14' && f > at(14, 0.6)) { n.armR = 'offer'; } }
    if (id === 'd_phone17') { const p = stand('paoloG', L_([0.55, 0, -0.55]), face([0.55, 0, -0.55], NCH), { seed: 3, ex: 'sad', armL: 'pocket', armR: 'pocket' }); }
    if (id === 'e_keys18') { const n = stand('lornaN', L_([-0.3, 0, -1.0]), 20 + 30 * Math.sin(f * 0.02), { seed: 2, ex: f % 120 < 60 ? 'sad' : 'shock', armR: f % 90 < 50 ? 'face' : 'open', armL: 'open' }); n.head = [25 * Math.sin(f * 0.04), -8, 0]; }
    if (id === 'e_lia23' || id === 'e_lola24') { const li = stand('liaN', L_(LIA_N), -45, { seed: 6, ex: id === 'e_lia23' ? 'neutral' : 'smile', armL: 'hold', armR: 'relax' }); prop('bunny', 'liaN', 'hand', -1, [0, 0.02, 0.05]); look(li, LIA_N, NCH, 22); }
    if (id === 'e_night22') { /* Nanay alone */ }
    if (id === 'e_tuck25') { const b = stand('benN', L_(BEN_T), face(BEN_T, NCH), { seed: 5, ex: 'warm', armL: f < at(25, 0.4) ? 'reach' : 'relax', armR: f < at(25, 0.4) ? 'reach' : 'relax', bow: f < at(25, 0.4) ? 0.25 : 0 }); look(b, BEN_T, NCH, 40); }
    if (id === 'e_sofa25') { const b = sit('benN', L_(SOFA2), 0, 0.46, { seed: 5, ex: 'sad', armL: 'hold', armR: 'hold' }); look(b, SOFA2, NCH, 50); }
    if (id === 'f_shout26' || id === 'f_nanay27') { const p = stand('paoloT', L_(PAO_N), face(PAO_N, NCH), { seed: 3, ex: id === 'f_shout26' ? 'stern' : 'cry', armR: id === 'f_shout26' ? (f < at(26, 0.45) ? 'point' : 'hold') : 'relax', armL: id === 'f_shout26' ? 'chest' : 'relax' });
      if (id === 'f_shout26' && f >= at(26, 0.45)) prop('handset', 'paoloT', 'hand', 1, [0, 0.02, 0.05], { rx: 1.2 }); if (id === 'f_nanay27') p.head = [p.head[0], -4, 0]; }
    // tapes at the dining table: Paolo on the back chair, box in front of him
    if (['g_box30', 'g_listen32', 'g_last33', 'g_cry34'].includes(id)) { const p = sit('paoloT', L_(DB), 0, 0.47, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' }); p.head = [p.head[0], -14, 0];
      if (id === 'g_box30') { p.ex = f > at(30, 0.3) ? 'shock' : 'sad'; }
      if (id === 'g_listen32') { p.ex = f > at(32, 0.75) ? 'moved' : 'sad'; p.head = [4, -10, 0]; }
      if (id === 'g_last33') { p.armR = 'holdHi'; p.ex = 'moved'; prop('tape', 'paoloT', 'hand', 1, [0, 0.03, 0.04], { ry: 180 }); p.head = [0, -6, 0]; }
      if (id === 'g_cry34') { p.ex = 'cry'; p.armL = 'face'; p.armR = 'face'; p.head = [0, -16, 0]; } }
    if (id === 'h_plug35') { const b = stand('benN', L_([-2.35, 0, -1.55]), 30, { seed: 5, ex: f > at(35, 0.25) ? 'smile' : 'warm', armR: 'hold', armL: f < at(35, 0.3) ? 'hold' : 'relax', bow: f < at(35, 0.3) ? 0.3 : 0 }); b.head = [0, f < at(35, 0.3) ? -20 : 0, 0]; }
    if (id === 'h_call35') { const p = stand('paoloT', L_([0.4, 0, -0.2]), 20, { seed: 3, ex: 'smile', armR: 'hold' }); cellAt('paoloT'); p.head = [0, -10, 0]; }
    if (id === 'i_bukas44') { const n = sit('lornaN', L_(SOFA), 0, 0.46, { seed: 2, ex: 'smile', armL: 'hold', armR: 'hold' }); const P2 = [0.85, 0, -1.2]; const p = stand('paoloT', L_(P2), face(P2, SOFA), { seed: 3, ex: 'warm', armR: 'offer', armL: 'relax' }); look(n, SOFA, P2, 40); look(p, P2, SOFA, 30); }
    if (id === 'j_family47') { const li = stand('liaN', L_(LIA_N), -40, { seed: 6, ex: 'laugh', armL: 'hold', armR: 'wave' }); prop('bunny', 'liaN', 'hand', -1, [0, 0.02, 0.05]); look(li, LIA_N, NCH, 55);
      const b = sit('benN', L_(SOFA2), 0, 0.46, { seed: 5, ex: 'smile', armL: 'hold', armR: 'hold' }); look(b, SOFA2, NCH, 50); }
    return done();
  }
  // ---------------- Hong Kong flat ----------------
  if (set === 'hk') {
    if (id === 'b_hk4') { const m = sit('amah', HK(MAD), 0, 0.45, { seed: 7, ex: 'neutral', armL: 'counter', armR: 'counter' }); const l = stand('lornaHK', HK(LHK), 75, { seed: 2, ex: 'warm', armR: 'offer', armL: 'relax', bow: 0.08 }); look(l, LHK, MAD, 8); look(m, MAD, LHK, 30); }
    else { const l = sit('lornaHK', HK(DESK), 0, 0.47, { seed: 2, ex: id === 'g_tape32' ? (f > at(32, 0.6) ? 'moved' : 'smile') : 'warm', armL: 'counter', armR: id === 'g_tape32' ? 'counter' : 'reach' }); l.head = [0, id === 'g_rec31' ? -14 : -4, 0]; }
    return done();
  }
  // ---------------- store (payphone) ----------------
  if (set === 'store') {
    if (id === 'b_store5') { const b = stand('benY', N(PAY), 25, { seed: 5, ex: 'smile', armR: 'phone' }); ear('benY', 'handsetB');
      const g = stand('graceK', N(GRK), face(GRK, PAY) + 20, { seed: 4, ex: 'grin', armL: 'hold', armR: 'clap' }); look(g, GRK, PAY, 30); const k = stand('paoloK', N(PKK), face(PKK, PAY) + 25, { seed: 3, ex: 'sad', armL: 'pocket', armR: 'pocket' }); }
    if (id === 'c_call8' || id === 'c_kid9') { const BB = [-1.3, 0.12, -0.2]; const b = stand('benY', N(BB), face(BB, PAY), { seed: 5, ex: id === 'c_kid9' ? 'sad' : 'warm', armR: 'relax' });
      const k = stand('paoloK', N(PAY), 25, { seed: 3, ex: id === 'c_kid9' ? (f > at(9, 0.15) ? 'cry' : 'stern') : 'sad', armR: id === 'c_kid9' || f > at(8, 0.6) ? 'phone' : 'relax', armL: id === 'c_kid9' ? 'point' : 'relax', lean: id === 'c_kid9' ? 0.1 : 0 });
      if (k.armR === 'phone') ear('paoloK', 'handsetB'); if (id === 'c_call8' && f <= at(8, 0.6)) { b.armR = 'hold'; prop('handsetB', 'benY', 'hand', 1, [0, 0.02, 0.05], { rx: 1.2 }); } }
    if (id === 'c_hang10') { const b = stand('benY', N([-1.55, 0.12, 0.2]), -60, { seed: 5, ex: 'sad' }); const pts = [N([-2.2, 0.12, -0.5]), N([-1.0, 0.12, -0.6]), N([1.0, 0.12, -0.25]), N([2.9, 0.12, -0.3])];
      const k = path(f, at(10, 0.15), at(10, 0.75), pts, 0.8); if (f < at(10, 0.78)) add({ c: 'paoloK', ...k, mode: k.moving ? 'walk' : 'stand', ry: k.moving ? k.ry : 25, seed: 3, ex: 'cry', armL: 'face', armR: k.moving ? 'swing' : 'phone', head: [0, -10, 0] });
      else sit('paoloK', N(BENCH), 0, 0.45, { seed: 3, ex: 'cry', armL: 'hold', armR: 'hold', head: [0, -18, 0] }); if (f < at(10, 0.12)) ear('paoloK', 'handsetB');
      look(b, [-1.55, 0, 0.2], [k.x - X.store, 0, k.z], 50); }
    if (id === 'c_grace11' || id === 'c_awake12') { const g = stand('graceK', N(PAY), 25, { seed: 4, ex: 'sad', armR: 'phone', armL: 'hold' }); ear('graceK', 'handsetB'); if (id === 'c_grace11') look(g, PAY, BENCH, 25);
      const b = stand('benY', N([-1.5, 0.12, 0.15]), -30, { seed: 5, ex: 'sad' }); look(b, [-1.5, 0, 0.15], PAY, 40);
      const k = sit('paoloK', N(BENCH), 0, 0.45, { seed: 3, ex: 'sad', armL: 'hold', armR: 'hold' }); k.head = [-25, -6, 0]; }
    if (id === 'e_found20') { const n = stand('lornaN', N(PAY), 25, { seed: 2, ex: 'warm', armR: 'count', armL: 'hold' }); n.head = [-30, 6, 0];
      const P2 = [1.4, 0.12, 0.25], B2 = [2.1, 0.12, 0.45];
      const p = walk('paoloT', A(20) - 6, at(20, 0.45), [N([3.6, 0.12, 0.3]), N([-0.9, 0.12, 0.2])], { seed: 3, ex: 'shock', ry: face([-0.9, 0, 0.2], PAY), armLw: 'swing', armRw: 'swing', armL: 'chest', armR: 'relax', run: true, stride: 1.5 });
      const b = walk('benN', A(20) - 6, at(20, 0.55), [N([4.4, 0.12, 0.8]), N([-0.3, 0.12, 0.75])], { seed: 5, ex: 'sad', ry: face([-0.3, 0, 0.75], PAY), armLw: 'swing', armRw: 'swing', run: true, stride: 1.5 });
      if (f > at(20, 0.62)) { p.ex = 'sad'; b.ex = 'moved'; } }
    return done();
  }
  // ---------------- street ----------------
  if (set === 'street') {
    if (id === 'b_trike6') { const b = stand('benY', ST([-0.25, 0, -0.35]), 55, { seed: 5, ex: 'smile', armR: f % 80 < 45 ? 'wipe' : 'relax', armL: 'hips' }); }
    if (id === 'e_search19') { const p = walk('paoloT', A(19) - 40, Bn(19) + 60, [ST([5, 0, -0.7]), ST([-4, 0, -0.7])], { seed: 3, ex: 'shock', armLw: 'swing', armRw: 'point', stride: 1.15 });
      const b = walk('benN', A(19) - 40, Bn(19) + 60, [ST([5.6, 0, 0.1]), ST([-3.4, 0, 0.1])], { seed: 5, ex: 'sad', armLw: 'swing', armRw: 'swing', stride: 1.1 });
      p.head = [30 * Math.sin(f * 0.03), 4, 0]; b.head = [-30 * Math.sin(f * 0.025), 4, 0]; }
    return done();
  }
  // ---------------- school hall: Mother's Day ----------------
  if (set === 'hall') { const B2 = [-0.35, 0, -3.9], K2 = [0.35, 0, -3.85];
    const b = stand('benR', HL(B2), 15, { seed: 5, ex: 'smile', armR: 'chest', armL: 'relax' }); const k = stand('paoloK', HL(K2), -15, { seed: 3, ex: 'sad', armL: 'pocket', armR: 'pocket' }); k.head = [-15, -10, 0]; look(b, B2, K2, 30);
    return done(); }
  // ---------------- hospital ----------------
  if (set === 'hosp') { const d = stand('doktora', HO(DOK), 60, { seed: 8, ex: 'warm', armR: f % 70 < 40 ? 'open' : 'relax', armL: 'hold' }); look(d, DOK, PAO_H, 30);
    const p = stand('paoloT', HO(PAO_H), face(PAO_H, DOK), { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }); const b = stand('benN', HO(BEN_H), face(BEN_H, DOK), { seed: 5, ex: 'sad', armL: 'chest' });
    return done(); }
  // ---------------- yard (night) ----------------
  if (set === 'yard') {
    if (id === 'f_out28') { const p = walk('paoloT', A(28) - 6, at(28, 0.5), [Y([0.0, 0, -1.6]), Y([0.5, 0, 1.6])], { seed: 3, ex: 'cry', ry: 10, armLw: 'swing', armRw: 'swing', armL: 'face', armR: 'relax' });
      const b = walk('benN', at(28, 0.4), Bn(28) + 4, [Y([-0.2, 0, -1.6]), Y([-0.3, 0, 0.95])], { seed: 5, ex: 'sad', ry: 40, armLw: 'carry', armRw: 'carry', armL: 'carry', armR: 'carry' }); if (f >= at(28, 0.4)) prop('shoebox', 'benN', 'hand', 1, [-0.1, 0.06, 0.08]); }
    if (id === 'f_tatay29') { const P2 = [0.5, 0, 1.6], B2 = [-0.3, 0, 0.95]; const p = stand('paoloT', Y(P2), face(P2, B2), { seed: 3, ex: 'cry', armL: 'relax', armR: f > at(29, 0.7) ? 'reach' : 'relax' });
      const b = stand('benN', Y(B2), face(B2, P2), { seed: 5, ex: 'sad', armL: 'offer', armR: 'offer' }); prop('shoebox', 'benN', 'hand', 1, [-0.12, 0.04, 0.1]); look(b, B2, P2, 30); }
    if (id === 'i_tatay45') { const b = stand('benN', Y([0.4, 0, 0.6]), 0, { seed: 5, ex: f % 90 < 60 ? 'grin' : 'laugh', armR: 'phone', armL: 'hips' }); ear('benN', 'cell'); }
    if (id === 'j_end48') { /* empty yard, warm window */ }
    return done();
  }
  // ---------------- Paolo's room ----------------
  if (set === 'kwarto') {
    if (['h_room37', 'h_paolo40', 'h_lia42', 'i_offer46'].includes(id)) { const p = sit('paoloT', K_(BED), 0, 0.44, { seed: 3, ex: 'sad', armL: 'hold', armR: 'hold' });
      if (id === 'h_room37') { const up = f > at(37, 0.75); p.armR = up ? 'phone' : 'hold'; p.ex = 'sad'; if (up) ear('paoloT', 'cell'); else cellAt('paoloT'); p.head = up ? [0, -4, 0] : [0, -18, 0]; }
      if (id === 'h_paolo40') { p.armR = 'phone'; p.ex = f > at(40, 0.3) ? 'moved' : 'cry'; ear('paoloT', 'cell'); }
      if (id === 'h_lia42') { p.armR = 'offer'; p.ex = 'moved'; cellAt('paoloT'); look(p, BED, LIA_K, 40); const li = stand('liaN', K_(LIA_K), -30, { seed: 6, ex: 'grin', armL: 'hold', armR: 'relax', lean: 0.1 }); look(li, LIA_K, BED, 18); prop('bunny', 'liaN', 'hand', -1, [0, 0.02, 0.05]); }
      if (id === 'i_offer46') { p.ex = f > at(46, 0.5) ? 'smile' : 'neutral'; p.armR = 'hold'; cellAt('paoloT'); p.head = [f > at(46, 0.5) ? 14 * Math.sin(f * 0.25) : 0, -16, 0]; } }
    if (id === 'i_lia45') { const li = sit('liaN', K_([-0.75, 0, -0.58]), 0, 0.44, { seed: 6, ex: 'laugh', armL: 'hold', armR: 'phone' }); ear('liaN', 'phone'); prop('bunny', 'liaN', 'hand', -1, [0, 0.02, 0.05]); }
    return done();
  }
  // ---------------- Grace's condo ----------------
  if (set === 'condo') { const g = stand('graceN', G_([0.3, 0, -0.4]), 0, { seed: 4, ex: id === 'h_grace36' ? 'warm' : 'grin', armL: 'hold', armR: id === 'h_grace36' ? 'hold' : 'phone' });
    if (id === 'h_grace36') { cellAt('graceN', 'phone2'); g.head = [0, -6, 0]; } else ear('graceN', 'phone2');
    return done(); }
  return done();
};
