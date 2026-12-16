// "Ang mga Bisitang Hindi Umalis" Ep4 "Ang Bahay ni Tatay": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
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

const B_ = (p) => [X.brgy + p[0], p[1], p[2]];         // barangay hall (back wall z -2.75, head table z -1.65, long table along z at x 0)
const R_ = (p) => [X.rent + p[0], p[1], p[2]];         // rented room (bed along the back wall, front edge z -0.52, top y 0.48)
const K_ = (p) => [X.site + p[0], p[1], p[2]];         // construction site (block wall z -2.6)
const W_ = (p) => [X.shop + p[0], p[1], p[2]];         // Tatay's workshop restored (bench at z -0.55, top 0.86)
const MK = (p) => [X.mkt + p[0], p[1], p[2]];          // palengke (Cheska's stall at x -5.4, z -1.3)
// TKS with the camera always on the face side: yaw = the character's facing + side * deg
const TKC = (id, a, set, light, c, ry, side, d0, d1, o = {}) => TKS(id, a, set, light, c, ry + side * (o.deg ?? 35), d0, d1, { dy: -0.05, fov: 33, ...o });

// ----- places -----
// barangay hall: left side (Berta's) faces +x, right side (Joy's) faces -x, Kapitan at the head table faces +z
const KAP = [0, 0, -2.2], BER = [-0.78, 0, -0.55], CHE = [-0.78, 0, 0.2], LAZ = [-1.38, 0, 0.95], BST = [-1.28, 0, -0.55];
const JOY = [0.78, 0, -0.55], CAL = [0.78, 0, 0.2], REY = [0.78, 0, 0.95], DEN = [0.78, 0, 1.65];
const RYB = { L: 90, R: -90, lz: face([-1.38, 0, 0.95], [0.3, 0, -0.6]) };
// rented room
const RBE = [-0.95, 0, -0.6], RCH = [-0.15, 0, -0.6];
// workshop
const WCA = [-0.75, 0, -0.55], WDE = [0.75, 0, -0.55];
// yard (birthday): the chair at (0.8, 1.3) facing +z, the family in front of it, the gate at z 5.6
const YCH = [0.8, 0, 1.3], YJO = [-0.25, 0, 2.15], YMI = [0.75, 0, 2.45], YDE = [1.65, 0, 1.45], YCA = [2.05, 0, 2.35];
const GBE = [0.35, 0, 6.05], GCH = [1.3, 0, 6.1], GJO = [0.8, 0, 4.95], GMI = [1.35, 0, 5.15];
const SITE_P = [[-2.8, 0, 1.0], [-0.6, 0, 0.6], [0.9, 0, 0.45]];
const SAL_J = [-1.55, 0, 0.9], SAL_D = [-0.7, 0, 0.75];

// ===== shots =====
// 1 hook: the house, Berta walks into the barangay hall with her folder, the receipts hit the table (no text yet)
SH('a_house1', 0, 'yard', 'gloom', [C(0, Y([0.6, 1.4, 7.4]), Y([0.4, 2.6, -2.0]), 50), C(at(1, 0.34), Y([0.5, 1.6, 5.2]), Y([0.4, 2.7, -2.0]), 46)], { fx: { sat: 0.8, vig: 0.5 } });
TKS('a_walk1', at(1, 0.36), 'brgy', 'day', 'berta4', 200, 2.3, 1.5, { k: 1, dy: -0.12, up: 0.1, fov: 40, fx: { sat: 0.8, vig: 0.45 } });
SH('a_slap1', at(1, 0.67), 'brgy', 'day', [C(at(1, 0.67), B_([0.25, 1.35, 0.4]), B_([-0.25, 0.82, -0.38]), 40), C(Bn(1) + 10, B_([0.12, 1.15, 0.12]), B_([-0.22, 0.8, -0.38]), 34)], { fx: { sat: 0.8, vig: 0.5 }, kicks: [[at(1, 0.74), 0.03]] });
// 2 recap (Ep3 footage, desaturated): the live confession, Dennis takes Joy's hand, the night call
TKS('b_conf2', A(2) - 8, 'sala', 'day', 'berta3', 40, 1.0, 0.88, { dy: -0.05, fov: 34, fx: { sat: 0.65, vig: 0.5 } });
SH('b_hand2', at(2, 0.42), 'sala', 'day', [C(at(2, 0.42), S_([-0.2, 1.55, 3.6]), S_([-1.45, 1.1, 1.05]), 42), C(at(2, 0.7), S_([-0.45, 1.45, 3.1]), S_([-1.45, 1.1, 1.05]), 38)], { fx: { sat: 0.65, vig: 0.5 } });
TKS('b_call2', at(2, 0.71), 'yard', 'night', 'berta3', 20, 1.0, 0.84, { dy: -0.05, fov: 33, night: true, lampK: 1.0, fx: { sat: 0.65, vig: 0.6 } });
// 3-10 the hearing
SH('c_hall3', A(3) - 12, 'brgy', 'day', [C(A(3) - 12, B_([2.5, 2.5, 2.35]), B_([-0.4, 0.85, -0.8]), 56), C(Bn(3) + 4, B_([2.3, 2.3, 2.1]), B_([-0.45, 0.9, -0.85]), 52)]);
TKC('c_kap4', A(4) - 3, 'brgy', 'day', 'kap4', 0, -0.5, 1.0, 0.9, { deg: 20 });
TKC('c_ber5', A(5) - 3, 'brgy', 'day', 'berta4', 125, -1, 1.0, 0.88, { deg: 15, kicks: [[at(5, 0.15), 0.015], [at(5, 0.8), 0.02]] });
SH('c_wide5', at(5, 0.72), 'brgy', 'day', [C(at(5, 0.72), B_([2.0, 1.6, 1.8]), B_([-0.6, 1.1, -0.5]), 44), C(Bn(5) + 4, B_([1.8, 1.55, 1.5]), B_([-0.6, 1.1, -0.5]), 42)]);
SH('c_pile6', A(6) - 4, 'brgy', 'day', [C(A(6) - 4, B_([0.3, 1.4, 0.45]), B_([-0.3, 0.85, -0.4]), 40), C(at(6, 0.45), B_([0.25, 1.35, 0.3]), B_([-0.3, 0.85, -0.4]), 36)]);
SH('c_laz6', at(6, 0.48), 'brgy', 'day', [C(at(6, 0.48), B_([0.3, 2.05, -1.1]), B_([-1.3, 1.4, 0.9]), 44), C(Bn(6) + 4, B_([0.05, 1.95, -0.8]), B_([-1.35, 1.45, 0.95]), 38)]);
TKC('c_laz7', A(7) - 3, 'brgy', 'day', 'lazaro', RYB.lz, 1, 1.0, 0.9);
TKC('c_che8', A(8) - 3, 'brgy', 'day', 'cheska4', 90, 1, 0.95, 0.86);
TKC('c_joy9', A(9) - 3, 'brgy', 'day', 'joy4', -90, -1, 1.0, 0.88, { deg: 22 });
TKC('c_laz10', A(10) - 3, 'brgy', 'day', 'lazaro', RYB.lz, 1, 0.95, 0.82, { kicks: [[at(10, 0.1), 0.01]] });
// 11-14 Tatay's box, the receipts, the permit
SH('d_box11', A(11) - 4, 'brgy', 'day', [C(A(11) - 4, B_([-0.6, 1.5, 1.9]), B_([0.6, 1.0, -0.1]), 44), C(Bn(11) + 4, B_([-0.45, 1.4, 1.45]), B_([0.45, 0.95, -0.05]), 40)]);
TKC('d_cal12', A(12) - 3, 'brgy', 'day', 'caloy4', -90, -1, 1.0, 0.9);
TKC('d_rey13', A(13) - 3, 'brgy', 'day', 'reyes4', -90, -1, 1.0, 0.9);
SH('d_cmp14', A(14) - 4, 'brgy', 'day', [C(A(14) - 4, B_([0.0, 1.5, -0.4]), B_([0, 1.05, -2.1]), 40), C(at(14, 0.3), B_([0.0, 1.4, -0.75]), B_([0, 1.05, -2.1]), 36)]);
// 15-21 the contractor cracks, the agreement
TKC('e_kap15', A(15) - 3, 'brgy', 'day', 'kap4', 0, 0.6, 0.95, 0.85, { deg: 20 });
TKC('e_laz16', A(16) - 3, 'brgy', 'day', 'lazaro', RYB.lz, 1, 0.95, 0.78, { kicks: [[at(16, 0.35), 0.02]] });
TKC('e_ber17', A(17) - 10, 'brgy', 'day', 'berta4', face(BST, LAZ), 1, 0.95, 0.85, { deg: 25, kicks: [[A(17) + 2, 0.03]] });
SH('e_room18', A(18) - 4, 'brgy', 'day', [C(A(18) - 4, B_([2.4, 2.5, 2.3]), B_([-0.8, 1.0, -0.5]), 50), C(Bn(18) + 6, B_([2.2, 2.4, 2.1]), B_([-0.85, 1.05, -0.5]), 46)], { fx: { vig: 0.5 } });
TKC('e_kap19', A(19) - 3, 'brgy', 'day', 'kap4', 0, -0.5, 1.0, 0.9, { deg: 20 });
TKC('e_joy20', A(20) - 3, 'brgy', 'day', 'joy4', -90, -1, 1.0, 0.86, { deg: 22, fx: { warm: 0.15 } });
TKC('e_ber21', A(21) - 3, 'brgy', 'day', 'berta4', 90, -1, 0.95, 0.8, { deg: 40, fx: { vig: 0.5 } });
// 22-25 karma: the rented room
SH('f_rent22', A(22) - 8, 'rent', 'gloom', [C(A(22) - 8, R_([-0.2, 1.6, 1.55]), R_([-0.45, 0.9, -0.8]), 54), C(Bn(23) + 4, R_([-0.3, 1.5, 1.2]), R_([-0.5, 0.9, -0.8]), 50)], { fx: { sat: 0.92, vig: 0.45 } });
TKC('f_che24', A(24) - 3, 'rent', 'gloom', 'cheskaK', 0, 1, 0.95, 0.84, { fx: { vig: 0.45 } });
TKC('f_ber25', A(25) - 3, 'rent', 'gloom', 'bertaD', 0, 1, 1.0, 0.9, { fx: { vig: 0.45 } });
// 26 Cheska sells kakanin; 27 Dennis at the site; 28-29 the first salary
SH('g_mkt26', A(26) - 8, 'mkt', 'mkt', [C(A(26) - 8, MK([-3.4, 1.55, 1.2]), MK([-5.2, 1.15, -0.2]), 46), C(Bn(26) + 4, MK([-3.8, 1.5, 0.75]), MK([-5.25, 1.15, -0.25]), 40)]);
SH('g_site27', A(27) - 6, 'site', 'day', [C(A(27) - 6, K_([2.4, 1.5, 3.4]), K_([-0.8, 1.0, 0.4]), 46), C(at(27, 0.55), K_([2.0, 1.45, 2.6]), K_([0.4, 1.0, 0.4]), 42)]);
TKC('g_den27', at(27, 0.56), 'site', 'day', 'dennisW', 20, 1, 1.0, 0.86, { fx: { warm: 0.15 } });
TKC('g_den28', A(28) - 6, 'sala', 'home', 'dennisW', face(SAL_D, SAL_J), 1, 1.0, 0.9, { night: true });
TKC('g_joy29', A(29) - 3, 'sala', 'home', 'joy4', face(SAL_J, SAL_D), -1, 0.95, 0.85, { night: true, fx: { warm: 0.25 } });
// 30-33 the workshop
SH('h_shop30', A(30) - 8, 'shop', 'day', [C(A(30) - 8, W_([1.5, 1.6, 2.2]), W_([-0.6, 1.2, -1.0]), 48), C(at(30, 0.45), W_([-1.95, 1.6, 0.7]), W_([-1.55, 1.4, -1.5]), 46), C(Bn(30) + 4, W_([-1.9, 1.55, 0.4]), W_([-1.5, 1.45, -1.6]), 42)], { fx: { warm: 0.2 } });
TKC('h_cal31', A(31) - 3, 'shop', 'day', 'caloyW', 90, 1, 1.0, 0.9, { fx: { warm: 0.2 } });
SH('h_hands31', at(31, 0.55), 'shop', 'day', [C(at(31, 0.55), W_([0.45, 1.45, 0.75]), W_([0.05, 1.05, -0.6]), 44), C(Bn(31) + 4, W_([0.4, 1.35, 0.55]), W_([0.05, 1.05, -0.6]), 40)], { fx: { warm: 0.25 } });
TKC('h_den32', A(32) - 3, 'shop', 'day', 'dennis4', -90, -1, 0.95, 0.85, { fx: { warm: 0.2 } });
TKC('h_cal33', A(33) - 3, 'shop', 'day', 'caloyW', 90, 1, 1.0, 0.88, { fx: { warm: 0.25 } });
// 34-38 the birthday, the chair
SH('i_bday34', A(34) - 10, 'yard', 'day', [C(A(34) - 10, Y([0.6, 3.2, 7.4]), Y([0.2, 1.4, -0.6]), 50), C(Bn(34) + 4, Y([0.5, 1.9, 4.9]), Y([0.3, 1.2, -0.2]), 50)], { fx: { warm: 0.15 } });
SH('i_mig35', A(35) - 3, 'yard', 'day', [C(A(35) - 3, Y([0.6, 1.2, 3.6]), Y([0.3, 0.9, 0.2]), 44), C(Bn(35) + 4, Y([0.7, 1.1, 3.4]), Y([0.65, 0.95, 1.9]), 40)], { fx: { warm: 0.15 } });
SH('i_cloth36', A(36) - 4, 'yard', 'day', [C(A(36) - 4, Y([0.9, 1.7, -1.3]), Y([1.0, 0.85, 1.9]), 54), C(Bn(36) + 4, Y([0.9, 1.6, -1.0]), Y([1.0, 0.8, 1.9]), 50)], { fx: { warm: 0.2 } });
SH('i_mig37', A(37) - 3, 'yard', 'day', [C(A(37) - 3, Y([1.0, 0.8, 0.55]), Y([0.75, 0.85, 2.45]), 44), C(Bn(37) + 30, Y([0.95, 0.82, 0.8]), Y([0.75, 0.88, 2.45]), 38)], { fx: { warm: 0.25 }, kicks: [[A(37) + 2, 0.015]] });
TKC('i_den38', A(38) - 3, 'yard', 'day', 'dennis4', face(YDE, YMI), 1, 1.0, 0.88, { fx: { warm: 0.25 } });
// 39-44 the gate
SH('j_gate39', A(39) - 6, 'yard', 'day', [C(A(39) - 6, Y([0.8, 1.55, 2.0]), Y([0.82, 1.2, 6.0]), 46), C(Bn(39) + 4, Y([0.82, 1.5, 3.0]), Y([0.82, 1.25, 6.05]), 42)]);
TKC('j_ber40', A(40) - 3, 'yard', 'day', 'bertaD', 180, -1, 1.0, 0.86, { deg: 18, fx: { warm: 0.15 } });
TKC('j_joy41', A(41) - 3, 'yard', 'day', 'joy4', 0, 0, 0.85, 0.8, { fx: { warm: 0.2 } });
TKC('j_ber42', A(42) - 3, 'yard', 'day', 'bertaD', 180, -1, 0.95, 0.84, { deg: 18, fx: { warm: 0.25 } });
TKC('j_che43', A(43) - 3, 'yard', 'day', 'cheskaK', 180, 1, 1.0, 0.88, { deg: 18, fx: { warm: 0.2 } });
TKC('j_mig44', A(44) - 3, 'yard', 'day', 'migo4', face(GMI, GCH), -1, 0.9, 0.82, { dy: -0.04, fx: { warm: 0.25 } });
SH('j_all44', at(44, 0.75), 'yard', 'day', [C(at(44, 0.75), Y([2.6, 1.6, 2.9]), Y([0.8, 1.1, 5.4]), 48), C(A(45) - 10, Y([2.4, 1.55, 3.3]), Y([0.8, 1.1, 5.5]), 44)], { fx: { warm: 0.25 } });
// 45-46 that night: the WiFi, Tatay's photo
SH('k_wifi45', A(45) - 10, 'sala', 'home', [C(A(45) - 10, S_([-1.2, 1.5, 2.2]), S_([-1.0, 1.1, -0.6]), 42), C(Bn(45) + 4, S_([-1.1, 1.4, 1.6]), S_([-1.0, 1.05, -0.9]), 38)], { night: true, fx: { warm: 0.2 } });
SH('k_photo46', A(46) - 6, 'sala', 'home', [C(A(46) - 6, S_([-0.85, 1.05, 0.1]), S_([-0.95, 1.2, -1.6]), 40), C(Bn(46) + 30, S_([-0.88, 1.08, -0.2]), S_([-0.95, 1.25, -1.6]), 36)], { night: true, fx: { warm: 0.3, vig: 0.45 } });
// 47-48 the yard at dusk: Migo on Lolo's chair, everyone around him; crane up to the house
SH('l_dusk47', A(47) - 10, 'yard', 'mktE', [C(A(47) - 10, Y([0.8, 1.45, 5.4]), Y([0.8, 0.95, 1.1]), 56), C(Bn(47), Y([0.8, 1.9, 5.9]), Y([0.8, 1.1, 0.8]), 54)], { lampK: 1.0, fx: { warm: 0.3 } });
SH('l_end48', A(48) - 10, 'yard', 'mktE', [C(A(48) - 10, Y([0.8, 1.9, 5.9]), Y([0.8, 1.1, 0.8]), 54), C(TOTAL, Y([0.6, 4.4, 9.6]), Y([0.4, 2.4, -2.0]), 50)], { lampK: 1.0, fx: { warm: 0.3, vig: 0.45 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(2) - 8, 'iris'], [A(3) - 12, 'iris'], [A(22) - 8, 'whip'], [A(26) - 8, 'whip'], [A(27) - 6, 'whip'], [A(28) - 6, 'whip'], [A(30) - 8, 'iris'], [A(34) - 10, 'zoom'], [A(39) - 6, 'whip'], [A(45) - 10, 'iris'], [A(47) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text in the first or last seconds) =====
export const OVERLAYS = [
  { a: A(2) - 4, b: at(2, 0.2), k: 'chip', text: 'NOONG NAKARAAN...', col: '#ffd88a', y: 300 },
  { a: A(2) - 2, b: at(2, 0.4), k: 'live', v0: 48120, v1: 50312, user: 'chesk.vibes', cm: [['@ryan.ph', 'UMAMIN SI LOLA!']], cmAt: [0.4] },
  { a: A(3) - 8, b: at(3, 0.85), k: 'chip', text: 'LUNES, BARANGAY HALL', col: '#ffd88a', y: 300 },
  { a: A(7), b: at(7, 0.6), k: 'name', name: 'ENGR. LAZARO', sub: 'kontratista daw', col: '#f2a040', y: 1660 },
  { a: at(12, 0.42), b: Bn(12) + 8, k: 'receipts', items: [['KAHOY', 'narra, 40 piraso', '2019'], ['SEMENTO', '60 sako', '2019'], ['PAKO', '5 kilo, bisagra', '2019'], ['YERO', '30 piraso', '2019'], ['BAKAL', '80 piraso', '2019'], ['PINTURA', '6 galon', '2019']], total: 'SULAT-KAMAY NI ERNESTO' },
  { a: at(13, 0.3), b: Bn(13) + 8, k: 'permit', tag: '6 NA TAON BAGO SILA DUMATING' },
  { a: at(14, 0.22), b: Bn(14) + 6, k: 'rcpt2', tag: 'WALA PA ANG TINDAHAN NOON!' },
  { a: A(18) - 2, b: Bn(18) + 4, k: 'chip', text: 'IKALAWANG PEKENG PAPEL', col: '#ff8a8a', y: 300 },
  { a: at(21, 0.5), b: A(22) - 9, k: 'pact', tag: 'SA SARILI NIYANG PANGALAN' },
  { a: A(22) - 4, b: Bn(22) + 6, k: 'chip', text: 'ANG KARMA', col: '#ffd88a', y: 300 },
  { a: at(24, 0.38), b: at(24, 0.86), k: 'ban' },
  { a: A(26) - 4, b: at(26, 0.5), k: 'chip', text: 'KINABUKASAN', col: '#ffd88a', y: 300 },
  { a: A(30) - 4, b: at(30, 0.5), k: 'chip', text: 'TUWING LINGGO', col: '#ffd88a', y: 300 },
  { a: A(34) - 4, b: at(34, 0.6), k: 'chip', text: 'IKA-8 KAARAWAN NI MIGO', col: '#ffd88a', y: 300 },
  { a: at(45, 0.25), b: Bn(45) + 8, k: 'wifi2' },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = S.night || S.light === 'night';
  const bday = S.set === 'yard' && f >= A(34) - 10;
  const pull = ss(win(f, at(36, 0.45), at(36, 0.9)));
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: !night, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: bday, banner2: false, noBanner: true, banner3: bday, bday, kakanin: false, school: false, trikeY: null, motorY: null,
    chairY: bday && f >= at(36, 0.45), clothT: f < at(36, 0.45) ? 0 : pull < 1 ? pull : 1,
    night, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: true, rec: false, tvOn: false, nbFloor: false,
    deedCT: false, sigCT: false, carY: null,
    rcptB: S.set === 'brgy' && (f >= at(1, 0.74) || id !== 'a_slap1' && id !== 'a_walk1'), boxB: S.set === 'brgy' && f >= at(11, 0.7) && id !== 'e_ber21' && id !== 'd_cal12', rcptT: S.set === 'brgy' && f >= at(12, 0.3),
    wb: S.set === 'site' ? (() => { const w = id === 'g_site27' ? path(f, A(27) - 6, at(27, 0.52), SITE_P, 0.8) : { x: SITE_P[2][0], z: SITE_P[2][2], ry: 70 }; const r = w.ry / D; return [w.x + 0.85 * Math.sin(r), w.z + 0.85 * Math.cos(r), w.ry]; })() : null,
    lampK: S.lampK ?? (S.set === 'yard' ? (night ? 1.0 : 0.0) : night ? 1.25 : 0.7) }; };

// ===== actors =====
const SPK = { 4: 'kap4', 5: 'berta4', 7: 'lazaro', 8: 'cheska4', 9: 'joy4', 10: 'lazaro', 12: 'caloy4', 13: 'reyes4', 15: 'kap4', 16: 'lazaro', 17: 'berta4', 19: 'kap4', 20: 'joy4', 21: 'berta4',
  24: 'cheskaK', 25: 'bertaD', 28: 'dennisW', 29: 'joy4', 31: 'caloyW', 32: 'dennis4', 33: 'caloyW', 35: 'migo4', 37: 'migo4', 38: 'dennis4', 40: 'bertaD', 41: 'joy4', 42: 'bertaD', 43: 'cheskaK', 44: 'migo4', 46: 'joy4' };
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
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const rm = (pred) => { const i = L.findIndex(pred); if (i >= 0) L.splice(i, 1); };
  const nod = (o, k = 1) => { o.head = [o.head[0], o.head[1] + 7 * k * Math.sin(f * 0.35), o.head[2]]; return o; };
  // close-ups: drop anyone standing between the camera and the subject (or right at the lens), with their props
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f; return L; };

  // ---------------- RECAP (Ep3 outfits) ----------------
  if (id === 'b_conf2') { const be = stand('berta3', S_([-0.35, 0, 0.2]), 70, { seed: 2, ex: 'stern', lean: 0.14, armR: 'point', armL: f % 50 < 25 ? 'open' : 'chest' }); be.talk = f; return done(); }
  if (id === 'b_hand2') { const D2 = [-1.15, 0, 0.9], J2 = [-1.75, 0, 1.2];
    const dn = stand('dennis3', S_(D2), face(D2, J2) + 50, { seed: 3, ex: 'warm', armR: 'reach' }); const jy = stand('joy3', S_(J2), face(J2, D2) - 50, { seed: 1, ex: 'moved', armL: 'reach' }); look(jy, J2, D2, 40); look(dn, D2, J2, 40); return done(); }
  if (id === 'b_call2') { const be = stand('berta3', Y([-2.6, 0, -0.9]), 30, { seed: 2, ex: f > at(2, 0.85) ? 'grin' : 'stern', armR: PHONE }); be.head = [-4, -6, 0]; phone('berta3', 1, 'phone2'); return done(); }

  // ---------------- BARANGAY HALL ----------------
  if (set === 'brgy') {
    const hook = id === 'a_walk1' || id === 'a_slap1';
    const kp = sit('kap4', B_(KAP), 0, 0.48, { seed: 9, ex: 'stern', armL: 'counter', armR: 'counter' });
    // Berta: walks in (hook), sits, stands up for her big lines
    let be;
    if (id === 'a_walk1') be = walk('berta4', at(1, 0.36), at(1, 0.66), [[-0.4, 0, 2.6], [-1.15, 0, 1.2], BST].map(B_), { seed: 2, ex: 'grin', ry: 90, armLw: 'relax', armRw: 'hold', armR: 'hold', stride: 0.95 });
    else if (id === 'a_slap1') be = stand('berta4', B_(BST), 75, { seed: 2, ex: 'grin', armR: f < at(1, 0.74) ? 'holdHi' : 'reach', lean: 0.12 });
    else if (id === 'c_ber5' || id === 'c_wide5' || id === 'e_ber17' || id === 'e_room18' || (id === 'c_pile6' && f < at(6, 0.4))) be = stand('berta4', B_(BST), id === 'c_ber5' ? 125 : id === 'e_ber17' ? face(BST, LAZ) : 100, { seed: 2, ex: 'grin', armR: 'open', armL: 'chest', lean: 0.1 });
    else be = sit('berta4', B_(BER), 90, 0.48, { seed: 2, ex: 'grin' });
    if (id === 'a_walk1') prop('folder', 'berta4', 'hand', 1, [0, -0.06, 0.05], { rx: 0.2 });
    const ch = sit('cheska4', B_(CHE), 90, 0.48, { seed: 5, ex: 'grin', armL: 'counter', armR: 'counter' });
    const lz = stand('lazaro', B_(LAZ), RYB.lz, { seed: 6, ex: 'smile', armL: 'relax', armR: 'hold' });
    if (f < A(9)) prop('plans', 'lazaro', 'hand', 1, [0, 0.0, 0.06], { ry: 90 });
    const jy = sit('joy4', B_(JOY), -90, 0.48, { seed: 1, ex: 'neutral' });
    const ca = sit('caloy4', B_(CAL), -90, 0.48, { seed: 4, ex: 'stern' });
    const ry = sit('reyes4', B_(REY), -90, 0.48, { seed: 8, ex: 'neutral' });
    const dn = sit('dennis4', B_(DEN), -90, 0.48, { seed: 3, ex: 'neutral' });
    if (hook) { for (const c of ['cheska4', 'lazaro', 'joy4', 'caloy4', 'reyes4', 'dennis4', 'kap4']) rm((o) => o.c === c); rm((o) => o.p === 'plans'); }
    // eye-lines: who everybody watches
    const SPOT = { berta4: BER, lazaro: LAZ, joy4: JOY, caloy4: CAL, reyes4: REY, kap4: KAP, cheska4: CHE };
    const spk = SPK[Object.keys(SPK).find((k) => f >= A(+k) - 4 && f <= Bn(+k) + 20 && +k <= 21)] || 'kap4';
    const fo = spk === 'berta4' && !be.mode ? BST : SPOT[spk] || KAP;
    const seen = [[kp, KAP], [ch, CHE], [lz, LAZ], [jy, JOY], [ca, CAL], [ry, REY], [dn, DEN]];
    for (const [o, p] of seen) if (o.c !== spk) look(o, p, fo, 45);
    if (!be.moving && spk !== 'berta4') look(be, be.mode === 'sit' ? BER : BST, fo, 45);
    // the mood moves through the hearing
    if (f >= A(11)) { ch.ex = 'neutral'; lz.ex = 'neutral'; }
    if (f >= A(13)) { be.ex = 'shock'; ch.ex = 'shock'; lz.ex = 'sad'; }
    if (f >= A(16)) { be.ex = 'stern'; ch.ex = 'shock'; }
    if (f >= A(19)) { be.ex = 'sad'; ch.ex = 'sad'; lz.ex = 'sad'; jy.ex = 'stern'; dn.ex = 'stern'; }
    // per-line acting
    if (id === 'a_slap1' && f > at(1, 0.74)) be.armR = 'counter';
    if (id === 'c_hall3') { be.ex = 'grin'; ch.ex = 'grin'; ch.armR = 'phone'; }
    if (id === 'c_kap4') { kp.armR = f > at(4, 0.5) ? 'open' : 'counter'; look(kp, KAP, BER, 40); }
    if (id === 'c_ber5' || id === 'c_wide5') { be.ex = f > at(5, 0.5) ? 'laugh' : 'stern'; be.armR = f > at(5, 0.4) ? 'point' : 'open'; be.armL = f % 60 < 30 ? 'chest' : 'open'; look(be, BST, KAP, 45); jy.ex = 'stern'; dn.ex = 'shock'; ca.ex = 'stern'; }
    if (id === 'c_pile6' || id === 'c_laz6') { be.armR = 'counter'; if (id === 'c_laz6') { lz.ex = 'grin'; lz.armL = [0.9, 0.1, 1.4]; } }
    if (id === 'c_laz7') { lz.ex = 'grin'; lz.armL = f > at(7, 0.4) ? 'open' : 'relax'; lz.armR = 'hold'; look(lz, LAZ, KAP, 40); nod(lz, 0.3); }
    if (id === 'c_che8') { ch.ex = 'grin'; ch.armR = 'point'; ch.lean = 0.08; look(ch, CHE, JOY, 45); }
    if (id === 'c_joy9') { jy.ex = 'neutral'; jy.armR = f > at(9, 0.4) ? 'open' : 'counter'; look(jy, JOY, LAZ, 45); }
    if (id === 'c_laz10') { lz.ex = 'shock'; lz.armR = 'face'; lz.armL = 'relax'; lz.head = [lz.head[0] - 8, lz.head[1] + 4, lz.head[2]]; rm((o) => o.p === 'plans'); }
    if (id === 'd_box11') { jy.ex = 'neutral'; look(jy, JOY, CAL, 45); ca.armL = 'offer'; ca.armR = 'offer'; const t = ss(win(f, at(11, 0.3), at(11, 0.7)));
      if (f < at(11, 0.7)) add({ p: 'tbox', at: [X.brgy + lerp(0.58, 0.2, t), lerp(0.62, 0.8, t) + 0.12 * Math.sin(Math.PI * t), lerp(0.2, 0.25, t)], ry: -90 }); }
    if (id === 'd_cal12') { ca.ex = 'stern'; ca.armR = f > at(12, 0.3) ? 'offer' : 'counter'; look(ca, CAL, KAP, 40); }
    if (id === 'd_rey13') { ry.ex = 'stern'; ry.armR = 'hold'; prop('paper', 'reyes4', 'hand', 1, [-0.04, 0.02, 0.08], { rx: -0.9 }); look(ry, REY, f > at(13, 0.7) ? BER : KAP, 45); }
    if (id === 'd_cmp14') { kp.armL = 'hold'; kp.armR = 'hold'; kp.ex = 'stern'; kp.head = [0, -14, 0]; prop('receipt', 'kap4', 'hand', 1, [0, 0.02, 0.06], { rx: -1.1 }); prop('paper', 'kap4', 'hand', -1, [0, 0.02, 0.06], { rx: -1.1 }); }
    if (id === 'e_kap15') { kp.ex = 'stern'; kp.armR = 'point'; kp.lean = 0.1; look(kp, KAP, LAZ, 40); }
    if (id === 'e_laz16') { lz.ex = f > at(16, 0.35) ? 'cry' : 'shock'; lz.armR = f > at(16, 0.35) ? 'point' : 'face'; lz.armL = f > at(16, 0.75) ? 'chest' : 'shake'; lz.lean = 0.1; look(lz, LAZ, f > at(16, 0.35) && f < at(16, 0.7) ? BST : KAP, 45); }
    if (id === 'e_ber17') { be.ex = 'stern'; be.armR = 'point'; be.armL = 'shake'; be.lean = 0.16; look(be, BST, LAZ, 50); }
    if (id === 'e_room18') { for (const o of [kp, jy, ca, ry, dn, lz, ch]) look(o, SPOT[o.c] || DEN, BER, 45); be.ex = 'shock'; be.armL = 'chest'; }
    if (id === 'e_kap19') { kp.ex = 'stern'; kp.armR = f > at(19, 0.5) ? 'open' : 'counter'; look(kp, KAP, BER, 40); }
    if (id === 'e_joy20') { jy.ex = 'stern'; jy.armR = f > at(20, 0.5) ? 'chest' : 'open'; jy.armL = 'counter'; look(jy, JOY, BER, 45); if (f > at(20, 0.8)) jy.ex = 'warm'; }
    if (id === 'e_ber21') { be.ex = f > at(21, 0.55) ? 'cry' : 'sad'; be.armR = 'counter'; be.armL = 'counter'; be.head = [be.head[0], 12, be.head[2]]; }
    return done();
  }

  // ---------------- RENTED ROOM ----------------
  if (set === 'rent') {
    const be = sit('bertaD', R_(RBE), 15, 0.48, { seed: 2, ex: 'sad', armL: 'relax', armR: f % 70 < 35 ? 'wave' : 'relax' });
    const ch = sit('cheskaK', R_(RCH), -15, 0.48, { seed: 5, ex: 'sad', armL: 'relax', armR: 'phone' }); phone('cheskaK');
    look(be, RBE, RCH, 35); ch.head = [ch.head[0], 14, ch.head[2]];
    if (id === 'f_che24') { ch.ex = 'cry'; ch.armL = f > at(24, 0.5) ? 'mouth' : 'shake'; ch.head = [ch.head[0], 4, ch.head[2]]; look(ch, RCH, RBE, 40); be.ex = 'sad'; be.armR = 'relax'; }
    if (id === 'f_ber25') { be.ex = 'stern'; be.armR = f > at(25, 0.5) ? 'open' : 'relax'; be.armL = 'relax'; look(be, RBE, RCH, 40); ch.ex = 'cry'; }
    return done();
  }

  // ---------------- PALENGKE ----------------
  if (set === 'mkt') {
    const SP = [-5.4, 0, -0.42], CU = [-4.7, 0, 0.55];
    const ch = stand('cheskaK', MK(SP), 25, { seed: 5, ex: 'shy', armL: 'relax', armR: 'offer' });
    const cu = walk('kumA', A(26) - 8, at(26, 0.4), [[-5.6, 0, 1.9], CU].map(MK), { seed: 7, ex: 'smile', ry: face(CU, SP), armLw: 'relax', armRw: 'relax' });
    if (!cu.moving) { look(cu, CU, SP, 30); look(ch, SP, CU, 40); ch.armR = f > at(26, 0.55) ? 'offer' : 'hold'; prop('bilao', 'cheskaK', 'hand', 1, [-0.12, 0.02, 0.12], { s: 0.55 }); if (f > at(26, 0.7)) { ch.ex = 'smile'; ch.armL = 'wave'; } }
    return done();
  }

  // ---------------- CONSTRUCTION SITE ----------------
  if (set === 'site') {
    if (id === 'g_site27') { const dn = walk('dennisW', A(27) - 6, at(27, 0.52), SITE_P.map(K_), { seed: 3, ex: 'stern', armLw: 'offer', armRw: 'offer', armL: 'offer', armR: 'offer', stride: 0.8 }); dn.lean = 0.18; return done(); }
    const dn = stand('dennisW', K_(SITE_P[2]), 20, { seed: 3, ex: 'warm', armR: f % 90 < 45 ? 'wipe' : 'relax', armL: 'hips' });
    if (f > at(27, 0.8)) { dn.ex = 'proud'; dn.armR = 'relax'; } return done();
  }

  // ---------------- SALA ----------------
  if (set === 'sala') {
    if (id === 'k_wifi45') { const jy = sit('joy4', S_([-0.95, 0, -1.25]), 0, 0.45, { seed: 1, ex: 'smile', armL: 'relax', armR: 'phone' }); phone('joy4'); jy.head = [jy.head[0], 16, jy.head[2]]; return done(); }
    if (id === 'k_photo46') { const jy = sit('joy4', S_([-0.95, 0, -1.25]), 0, 0.45, { seed: 1, ex: 'moved', armL: 'hold', armR: 'hold' }); prop('frame', 'joy4', 'hand', 1, [-0.1, 0.08, 0.07], { rx: -0.35 }); jy.head = [jy.head[0], 18 - 10 * ss(win(f, at(46, 0.6), Bn(46))), jy.head[2]]; return done(); }
    const dn = stand('dennisW', S_(SAL_D), face(SAL_D, SAL_J), { seed: 3, ex: 'proud', armR: 'offer', armL: 'relax' });
    const jy = stand('joy4', S_(SAL_J), face(SAL_J, SAL_D), { seed: 1, ex: 'smile', armL: 'relax', armR: 'relax' });
    look(dn, SAL_D, SAL_J, 30); look(jy, SAL_J, SAL_D, 30);
    if (f < at(29, 0.2)) prop('env', 'dennisW', 'hand', 1, [0, 0.0, 0.06], { rx: 0.2 }); else { prop('env', 'joy4', 'hand', -1, [0, 0.0, 0.06], { rx: 0.2 }); dn.armR = 'relax'; jy.armL = 'chest'; }
    if (id === 'g_joy29') { jy.ex = 'moved'; jy.armR = 'relax'; }
    return done();
  }

  // ---------------- WORKSHOP ----------------
  if (set === 'shop') {
    const ca = stand('caloyW', W_(WCA), 90, { seed: 4, ex: 'warm', armL: 'counter', armR: 'counter' });
    let dn;
    if (id === 'h_shop30') { const PB = [-1.65, 0, -1.4]; dn = walk('dennis4', A(30) - 6, at(30, 0.45), [[0.6, 0, 0.7], [-0.6, 0, 0.0], PB].map(W_), { seed: 3, ex: 'neutral', ry: 180, armLw: 'relax', armRw: 'hold', armR: 'relax', stride: 0.9 });
      if (!dn.moving) { dn.armR = f < at(30, 0.7) ? 'holdHi' : 'relax'; dn.ry = f < at(30, 0.7) ? 170 : 120; } if (f < at(30, 0.7)) prop('hammer', 'dennis4', 'hand', 1, [0, 0.0, 0.05], { rx: 0.3 }); }
    else dn = stand('dennis4', W_(WDE), -90, { seed: 3, ex: 'neutral', armL: 'counter', armR: [0.85 + 0.1 * Math.sin(f * 0.45), 0.1, 0.9 + 0.08 * Math.sin(f * 0.45)] });
    if (id !== 'h_shop30') prop('sandp', 'dennis4', 'hand', 1, [0, -0.02, 0.05], {});
    look(ca, WCA, id === 'h_shop30' ? [0, 0, -0.6] : WDE, 40); if (id !== 'h_shop30') look(dn, WDE, f >= A(32) - 3 && f < A(33) - 3 ? WCA : [0.05, 0, -0.6], 40);
    if (id === 'h_cal31') { ca.armR = f > at(31, 0.4) ? 'open' : 'point'; ca.ex = 'warm'; nod(ca, 0.3); }
    if (id === 'h_hands31') { ca.armR = 'point'; }
    if (id === 'h_den32') { dn.ex = 'sad'; dn.armR = 'relax'; dn.head = [dn.head[0], 10, dn.head[2]]; rm((o) => o.p === 'sandp'); }
    if (id === 'h_cal33') { ca.ex = f > at(33, 0.55) ? 'warm' : 'stern'; ca.armR = f > at(33, 0.4) ? 'open' : 'point'; dn.ex = 'moved'; }
    return done();
  }

  // ---------------- YARD ----------------
  if (set === 'yard') {
    if (id === 'a_house1') return done();
    // the gate guests
    const atGate = f >= A(39) - 6, inside = f >= at(44, 0.75);
    let jy, mg, dn, ca, be = null, ch = null;
    if (id === 'i_bday34') { jy = stand('joy4', Y([-1.1, 0, -0.1]), 150, { seed: 1, ex: 'smile', armL: 'relax', armR: 'wave' }); dn = stand('dennis4', Y(YDE), -120, { seed: 3, ex: 'smile' }); ca = stand('caloy4', Y(YCA), -140, { seed: 4, ex: 'warm' });
      mg = null; look(jy, [-1.1, 0, -0.1], YCH, 40); }
    else if (id === 'i_mig35') { mg = walk('migo4', A(35) - 3, at(35, 0.8), [[0.0, 0, -1.7], [0.3, 0, 0.4], YMI].map(Y), { seed: 3, ex: 'laugh', ry: 0, armLw: 'wave', armRw: 'relax', run: true, stride: 0.8, armL: 'wave' });
      jy = stand('joy4', Y(YJO), 150, { seed: 1, ex: 'laugh' }); dn = stand('dennis4', Y(YDE), -120, { seed: 3, ex: 'laugh' }); ca = stand('caloy4', Y(YCA), -140, { seed: 4, ex: 'warm' }); }
    else if (!atGate) { mg = stand('migo4', Y(YMI), 180, { seed: 3, ex: 'smile' }); jy = stand('joy4', Y(YJO), 150, { seed: 1, ex: 'smile' }); dn = stand('dennis4', Y(YDE), -120, { seed: 3, ex: 'smile' }); ca = stand('caloy4', Y(YCA), -140, { seed: 4, ex: 'warm' }); }
    else if (id === 'j_gate39') { jy = walk('joy4', at(39, 0.45), Bn(39) + 4, [YJO, [0.4, 0, 3.6], GJO].map(Y), { seed: 1, ex: 'neutral', ry: 0, armLw: 'relax', armRw: 'relax', stride: 0.9 }); mg = stand('migo4', Y(YMI), 0, { seed: 3, ex: 'neutral' }); dn = stand('dennis4', Y(YDE), 10, { seed: 3, ex: 'stern' }); ca = stand('caloy4', Y(YCA), -10, { seed: 4, ex: 'stern' }); }
    else { jy = stand('joy4', Y(GJO), 0, { seed: 1, ex: 'neutral' }); mg = stand('migo4', Y(f >= A(43) - 3 ? GMI : YMI), f >= A(43) - 3 ? face(GMI, GCH) : 0, { seed: 3, ex: 'neutral' }); dn = stand('dennis4', Y(YDE), 10, { seed: 3, ex: 'neutral' }); ca = stand('caloy4', Y(YCA), -10, { seed: 4, ex: 'neutral' }); }
    if (atGate) { be = stand('bertaD', Y(GBE), 180, { seed: 2, ex: 'sad', armL: 'hold', armR: 'hold' }); ch = stand('cheskaK', Y(GCH), 180, { seed: 5, ex: 'shy', armL: 'hold', armR: 'hold' });
      prop('gift', 'bertaD', 'hand', 1, [-0.1, -0.02, 0.1], { s: 0.8 }); if (f < at(43, 0.5)) prop('bilao', 'cheskaK', 'hand', 1, [-0.12, 0.02, 0.1], { s: 0.55 }); }
    // the dusk ending: Migo on Lolo's chair, everybody around
    if (id === 'l_dusk47' || id === 'l_end48') { L.length = 0;
      mg = sit('migo4', Y([0.8, 0, 1.32]), 0, 0.32, { seed: 3, ex: 'laugh', armL: 'counter', armR: 'wave' }); prop('bilao', null, null, null, null, { at: Y([-1.25, 0.8, -0.55]), s: 0.6 });
      const PJ = [0.25, 0, 1.95], PD = [1.5, 0, 1.95], PC = [2.2, 0, 0.6], PB = [-0.45, 0, 0.95], PS = [1.0, 0, 0.15];
      jy = stand('joy4', Y(PJ), face(PJ, YCH), { seed: 1, ex: 'warm' }); dn = stand('dennis4', Y(PD), face(PD, YCH), { seed: 3, ex: 'warm' }); ca = stand('caloy4', Y(PC), face(PC, YCH), { seed: 4, ex: 'warm' });
      be = stand('bertaD', Y(PB), face(PB, YCH), { seed: 2, ex: 'moved' }); ch = stand('cheskaK', Y(PS), face(PS, YCH) + 30, { seed: 5, ex: 'smile' });
      for (const [o, p] of [[jy, PJ], [dn, PD], [ca, PC], [be, PB], [ch, PS]]) look(o, p, [0.8, 0, 2.6], 40);
      return done(); }
    // eye-lines
    const gfocus = f >= A(43) - 3 ? GCH : GBE;
    if (atGate && id !== 'j_gate39') { look(jy, GJO, gfocus, 40); look(mg, f >= A(43) - 3 ? GMI : YMI, gfocus, 40); look(be, GBE, GJO, 40); look(ch, GCH, f >= A(43) - 3 ? GMI : GJO, 40); }
    else if (!atGate && mg && !mg.moving) { for (const [o, p] of [[jy, YJO], [dn, YDE], [ca, YCA]]) look(o, p, f >= A(38) - 3 ? YMI : YCH, 40); look(mg, YMI, f >= A(38) - 3 && f < A(39) - 6 ? YDE : YCH, 40); }
    if (atGate && id === 'j_gate39') { look(dn, YDE, GBE, 40); look(ca, YCA, GBE, 40); look(mg, YMI, GBE, 40); }
    // per-line acting
    if (id === 'i_mig35' && !mg.moving) { mg.ex = 'laugh'; mg.armL = 'wave'; mg.armR = 'wave'; }
    if (id === 'i_cloth36') { dn.armR = f < at(36, 0.45) ? 'reach' : f < at(36, 0.9) ? 'holdHi' : 'relax'; dn.ex = 'grin'; dn.ry = -100; mg.ex = 'shock'; jy.ex = 'smile'; }
    if (id === 'i_mig37') { mg.ex = f > at(37, 0.3) ? 'laugh' : 'shock'; mg.armL = 'mouth'; mg.armR = f > at(37, 0.5) ? 'wave' : 'mouth'; mg.head = [mg.head[0], 12, 0]; }
    if (id === 'i_den38') { dn.ry = face(YDE, YMI); look(dn, YDE, YMI, 40); dn.ex = 'warm'; dn.armR = f > at(38, 0.5) ? 'open' : 'relax'; mg.ex = 'laugh'; }
    if (id === 'j_gate39') { be.ex = 'sad'; ch.ex = 'shy'; }
    if (id === 'j_ber40') { be.ex = f > at(40, 0.6) ? 'cry' : 'sad'; be.armR = f > at(40, 0.55) ? 'chest' : 'hold'; if (f > at(40, 0.55)) rm((o) => o.p === 'gift'); }
    if (f >= A(41) - 3) { be.armR = 'hold'; }
    if (id === 'j_joy41') { jy.ex = 'warm'; jy.armR = f > at(41, 0.3) ? 'open' : 'relax'; }
    if (id === 'j_ber42') { be.ex = 'moved'; nod(be, 0.4); }
    if (id === 'j_che43') { ch.ex = 'shy'; ch.armR = 'offer'; ch.armL = 'offer'; mg.ex = 'smile'; }
    if (f >= at(43, 0.5)) { ch.armL = 'relax'; ch.armR = 'relax'; mg.armR = 'hold'; mg.armL = 'hold'; prop('bilao', 'migo4', 'hand', 1, [-0.12, 0.02, 0.1], { s: 0.55 }); }
    if (id === 'j_mig44') { mg.ex = 'laugh'; }
    if (id === 'j_all44') { be.ex = 'smile'; ch.ex = 'smile'; jy.ex = 'warm'; mg.ex = 'laugh'; dn.ex = 'smile'; ca.ex = 'warm'; }
    return done();
  }
  return done();
};
