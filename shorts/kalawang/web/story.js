// "Hindi Ko Siya Anak" Ep2 "Ang Ama na Hindi Umalis": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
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
const L_ = at3(X.lorna), TY = at3(X.talyer), HL = at3(X.hall), MU = at3(X.muni), MA = at3(X.mall), CO = at3(X.condo), BR = at3(X.brgy);

// ----- places (local to each set) -----
// talyer: the crate, the bench by the front, the house door, the front, the white car on the street
const CRATE = [-2.15, 0, -0.32], BENCH = [-1.95, 0, 1.75], N2 = [-0.5, 0, 2.3], AY2 = [-1.35, 0, 2.5], DOORT = [2.8, 0, 0.35], WORK = [1.08, 0, -0.95];
const RF = [0.05, 0, 0.8], DF = [0.6, 0, 2.15], RH0 = [0.4, 0, 1.5], AYH = [0.3, 0, 3.1], CELH = [-0.5, 0, 3.4], DXH = [1.3, 0, 3.3];
// munisipyo: the free lawyer behind the counter; later the court lobby
const ABM = [0.2, 0, -1.15], RCM = [0.1, 0, 0.15], RL = [0.0, 0, 0.55], AYL = [0.05, 0, 1.15], NL = [1.0, 0, 1.75], DXL = [-1.15, 0, 1.15];
// mall + condo + Rico's house
const DXM = [-0.4, 0, -1.6], AYM = [0.35, 0, -1.5], AYC = [-1.45, 0, -1.25], DXC2 = [-0.88, 0, -1.25], DXP = [-0.2, 0, -0.45], SOFA = [1.55, 0, -2.12];
// court (barangay hall dressed as Family Court)
const HUK = [0, 0, -2.17], CL = [-0.78, 0, -0.55], LW = [-0.78, 0, 0.2], DXS0 = [-0.78, 0, 0.95], RC = [0.78, 0, -0.55], ABC = [0.78, 0, 0.2], SWP = [-1.55, 0, -1.15], NB = [2.85, 0, 0.6];
const CLS = [-1.3, 0, -0.55], DXS = [-1.3, 0, 0.95];
// Father's Day: Ayla beside the podium, Rico in the front row
const AYP = [-0.9, 1.02, -5.5], AYE = [-0.9, 1.02, -5.18], RSEAT = [-1.5, 0, -2.63], NSEAT = [-2.5, 0, -2.63], RSTAGE = [-0.9, 0, -4.55];
// stage climb: front steps at x -2.05 (4 steps, 0.255 m each); the hug on stage: Rico kneels facing +x, Ayla turns to him
const RHUG = [-1.42, 1.02, -5.47], AHUG = [-1.1, 1.02, -5.33];
const CLIMB = [[-1.5, 0, -3.05], [-1.65, 0, -3.22], [-2.05, 0, -3.45], [-2.05, 0, -3.6], [-2.05, 0.255, -3.8], [-2.05, 0.255, -3.92], [-2.05, 0.51, -4.12], [-2.05, 0.51, -4.24], [-2.05, 0.765, -4.44], [-2.05, 0.765, -4.56], [-2.05, 1.02, -4.76], [-2.0, 1.02, -5.3], RHUG];
// the reunion hug in the court lobby: Rico kneels at RL facing +z, Ayla in his arms (a little to his right)
const AYHUG = [-0.12, 0, 0.84];
// Dexter's car (talyer): front door centre on the street side
const CARF_IN = [0.95, 0, 4.55], CARF_OUT = [0.95, 0, 3.72];
const night = { night: true, lampK: 1.15 };

// ===== shots =====
// HOOK (no text): Ayla pulled toward the white car, reaching back for Papa
SH('a_car1', 0, 'talyer', 'day', [C(0, TY([0.3, 1.5, 0.2]), TY([0.1, 1.0, 3.6]), 44), C(Bn(1), TY([0.35, 1.4, 0.8]), TY([0.15, 1.0, 3.5]), 40)], { fx: { sat: 0.85, vig: 0.5 } });
TKS('a_ayla2', A(2) - 6, 'talyer', 'day', 'aylaH', 200, 0.72, 0.6, { fov: 32, fx: { sat: 0.85, vig: 0.5 }, kicks: [[A(2) + 6, 0.015]] });
TKS('a_rico3', A(3) - 6, 'talyer', 'day', 'ricoW', 20, 0.8, 0.66, { fov: 34, fx: { sat: 0.8, vig: 0.55 } });
// THE NIGHT HE ALMOST GIVES UP
SH('b_recap4', A(4) - 10, 'talyer', 'night', [C(A(4) - 10, TY([-0.6, 1.3, 1.6]), TY([-2.1, 0.8, -0.35]), 44), C(Bn(4), TY([-1.3, 1.15, 0.75]), TY([-2.15, 0.85, -0.35]), 38)], { ...night, fx: { vig: 0.55 } });
SH('b_letter5', A(5) - 6, 'talyer', 'day', [C(A(5) - 6, TY([0.0, 1.6, 1.0]), TY([1.05, 1.2, -0.9]), 42), C(Bn(5), TY([0.4, 1.6, 0.5]), TY([1.05, 1.25, -0.9]), 36)], { fx: { sat: 0.9 } });
SH('b_muni6', A(6) - 8, 'muni', 'day', [C(A(6) - 8, MU([1.6, 1.6, 2.2]), MU([0.1, 1.2, -0.6]), 46), C(Bn(6), MU([1.2, 1.55, 1.6]), MU([0.1, 1.2, -0.6]), 42)]);
TKC('b_abog7', A(7) - 4, 'muni', 'day', 'abogada', 0, 1, 0.85, 0.72, { deg: 22 });
SH('b_bottle8', A(8) - 10, 'talyer', 'night', [C(A(8) - 10, TY([-1.5, 1.4, 4.6]), TY([-1.85, 0.9, 1.7]), 44), C(Bn(8), TY([-1.75, 1.25, 3.6]), TY([-1.9, 0.9, 1.75]), 38)], { ...night, fx: { vig: 0.55 } });
TKC('b_rico9', A(9) - 4, 'talyer', 'night', 'ricoW', 20, 1, 0.7, 0.6, { deg: 15, ...night });
TKC('b_nanay10', A(10) - 4, 'talyer', 'night', 'nanayC', face(N2, BENCH), 1, 0.8, 0.68, { deg: 35, ...night });
SH('b_door11', A(11) - 6, 'talyer', 'night', [C(A(11) - 6, TY([-1.2, 1.4, 3.6]), TY([2.4, 0.95, 0.4]), 44), C(Bn(11), TY([-0.4, 1.3, 2.6]), TY([2.6, 0.9, 0.4]), 38)], { ...night });
TKS('b_ayla12', A(12) - 4, 'talyer', 'night', 'aylaH', -75, 0.62, 0.55, { ...night, fov: 32, fx: { vig: 0.5 } });
SH('b_drop13', A(13) - 8, 'talyer', 'night', [C(A(13) - 8, TY([-1.15, 1.1, 3.5]), TY([-1.9, 0.8, 1.8]), 46), C(Bn(13), TY([-1.2, 1.2, 3.6]), TY([-1.9, 0.9, 1.8]), 46)], { ...night, fx: { vig: 0.55 } });
TKC('b_rico14', A(14) - 4, 'talyer', 'night', 'ricoW', face(BENCH, AY2), -1, 0.72, 0.6, { deg: 30, ...night, fx: { warm: 0.12 } });
TKC('b_ayla15', A(15) - 6, 'talyer', 'night', 'aylaH', face(AY2, BENCH), 1, 0.62, 0.55, { deg: 30, ...night, fx: { warm: 0.15 } });
SH('b_pinky16', A(16) - 4, 'talyer', 'night', [C(A(16) - 4, TY([-1.25, 1.2, 3.9]), TY([-1.6, 0.9, 2.05]), 38), C(Bn(16) + 10, TY([-1.3, 1.15, 3.5]), TY([-1.6, 0.92, 2.05]), 34)], { ...night, fx: { warm: 0.2 } });
// THE SATURDAYS
SH('c_sat17', A(17) - 10, 'talyer', 'day', [C(A(17) - 10, TY([2.6, 1.5, 3.8]), TY([0.6, 1.05, 2.0]), 46), C(Bn(17), TY([2.5, 1.45, 3.7]), TY([0.6, 1.05, 2.1]), 42)]);
SH('c_away18', A(18) - 6, 'talyer', 'day', [C(A(18) - 6, TY([1.9, 1.45, 3.4]), TY([0.3, 1.25, 1.4]), 42), C(Bn(18), TY([1.7, 1.45, 3.3]), TY([0.35, 1.3, 1.5]), 38)], { fx: { sat: 0.85 } });
SH('c_mall19', A(19) - 8, 'mall', 'mkt', [C(A(19) - 8, MA([0.0, 1.5, 1.2]), MA([0.0, 1.0, -1.6]), 46), C(Bn(19), MA([0.0, 1.4, 0.5]), MA([0.0, 1.0, -1.6]), 42)]);
TKC('c_dex20', A(20) - 4, 'mall', 'mkt', 'dexter', face(DXM, AYM), -1, 0.78, 0.68, { deg: 35 });
TKC('c_ayla21', A(21) - 4, 'mall', 'mkt', 'aylaH', face(AYM, DXM) + 70, 1, 0.6, 0.52, { deg: 0 });
SH('c_wait22', A(22) - 6, 'talyer', 'day', [C(A(22) - 6, TY([-1.2, 1.35, 3.8]), TY([-1.95, 0.95, 1.75]), 42), C(Bn(22), TY([-1.5, 1.3, 3.2]), TY([-1.95, 0.95, 1.75]), 36)], { fx: { warm: 0.15, sat: 0.85 } });
// THE FEVER
TKC('d_condo23', A(23) - 10, 'condo', 'home', 'aylaH', 0, -1, 0.85, 0.72, { deg: 20, ...night, fx: { vig: 0.5 } });
TKC('d_dex24', A(24) - 4, 'condo', 'home', 'dexter', face(DXP, AYC) + 40, -1, 0.75, 0.65, { deg: 15, ...night });
TKS('d_rico25', A(25) - 6, 'lorna', 'home', 'ricoW', 15, 0.78, 0.66, { ...night, fov: 34, fx: { warm: 0.12 } });
SH('d_sing26', A(26) - 6, 'condo', 'home', [C(A(26) - 6, CO([-0.6, 1.2, 0.9]), CO([-1.15, 0.8, -1.25]), 40), C(Bn(26), CO([-0.8, 1.1, 0.5]), CO([-1.2, 0.82, -1.25]), 34)], { ...night, fx: { warm: 0.2, vig: 0.5 } });
TKC('d_dex27', A(27) - 4, 'condo', 'home', 'dexter', face(DXP, AYC) + 40, -1, 0.7, 0.62, { deg: 20, ...night });
TKS('d_rico28', A(28) - 4, 'lorna', 'home', 'ricoW', 15, 0.7, 0.62, { ...night, fov: 32, fx: { warm: 0.15 } });
// DEXTER'S CONFESSION
SH('e_visit29', A(29) - 10, 'talyer', 'day', [C(A(29) - 10, TY([1.75, 1.55, -0.8]), TY([0.85, 1.1, 2.8]), 46), C(Bn(29), TY([1.45, 1.5, -0.2]), TY([0.75, 1.2, 2.3]), 40)]);
TKC('e_dex30', A(30) - 4, 'talyer', 'day', 'dexter', face(DF, RF), -1, 0.8, 0.7, { deg: 28 });
TKC('e_dex31', A(31) - 4, 'talyer', 'day', 'dexter', face(DF, RF), 1, 0.74, 0.64, { deg: 20 });
TKC('e_rico32', A(32) - 4, 'talyer', 'day', 'ricoW', face(RF, DF), -1, 0.7, 0.62, { deg: 25, kicks: [[A(32) + 6, 0.015]] });
TKC('e_dex33', A(33) - 4, 'talyer', 'day', 'dexter', face(DF, RF), -1, 0.7, 0.6, { deg: 22 });
// THE HEARING
SH('f_court34', A(34) - 10, 'brgy', 'day', [C(A(34) - 10, BR([0.0, 2.1, 2.4]), BR([0.0, 1.2, -1.6]), 50), C(at(34, 0.55), BR([0.0, 1.9, 1.9]), BR([0.0, 1.2, -1.6]), 46), C(Bn(34), BR([1.4, 1.35, 0.6]), BR([0.78, 1.15, -0.55]), 40)]);
SH('f_cel35', A(35) - 4, 'brgy', 'day', [C(A(35) - 4, BR([0.4, 1.35, -1.3]), BR([-0.78, 1.0, -0.2]), 44), C(Bn(35), BR([0.3, 1.3, -1.1]), BR([-0.78, 1.05, -0.2]), 40)]);
TKC('f_cel36', A(36) - 4, 'brgy', 'day', 'celineX', 90, -1, 0.78, 0.66, { deg: 40, dy: -0.08 });
TKS('f_huk37', A(37) - 4, 'brgy', 'day', 'hukom', 0, 0.9, 0.78, { fov: 34 });
TKC('f_sw38', A(38) - 4, 'brgy', 'day', 'socialW', 60, 1, 0.8, 0.7, { deg: 20 });
SH('f_draw39', A(39) - 4, 'brgy', 'day', [C(A(39) - 4, BR([-0.6, 1.5, 0.3]), BR([-1.55, 1.3, -1.15]), 40), C(at(39, 0.2), BR([-0.75, 1.5, 0.0]), BR([-1.55, 1.35, -1.15]), 36)]);
TKC('f_cry41', A(41) - 6, 'brgy', 'day', 'ricoC', -90, 1, 0.66, 0.56, { deg: 35, dy: -0.06, fx: { warm: 0.1 } });
TKC('f_cel42', A(42) - 4, 'brgy', 'day', 'celineX', 90, 1, 0.75, 0.64, { deg: 30, kicks: [[A(42) + 6, 0.012]] });
TKC('f_dex43', A(43) - 4, 'brgy', 'day', 'dexter', 45, 1, 0.85, 0.75, { deg: 15 });
TKC('f_dex44', A(44) - 4, 'brgy', 'day', 'dexter', 45, -1, 0.75, 0.64, { deg: 10 });
SH('f_room45', at(44, 0.75), 'brgy', 'day', [C(at(44, 0.75), BR([1.8, 1.6, 2.0]), BR([-0.6, 1.2, 0.2]), 46), C(Bn(44) + 10, BR([1.6, 1.55, 1.7]), BR([-0.6, 1.2, 0.2]), 44)]);
TKC('f_dex45', A(45) - 4, 'brgy', 'day', 'dexter', 45, 1, 0.7, 0.62, { deg: 15 });
TKC('f_cel46', A(46) - 2, 'brgy', 'day', 'celineX', 70, -1, 0.7, 0.6, { deg: 30, kicks: [[A(46) + 2, 0.02]] });
TKC('f_dex47', A(47) - 4, 'brgy', 'day', 'dexter', 45, 1, 0.68, 0.6, { deg: 12 });
SH('f_quiet48', A(48) - 6, 'brgy', 'day', [C(A(48) - 6, BR([0.0, 2.2, 2.4]), BR([-0.3, 1.1, -0.6]), 48), C(Bn(48), BR([-0.1, 2.0, 1.9]), BR([-0.5, 1.1, -0.6]), 44)], { fx: { sat: 0.85 } });
TKS('f_huk49', A(49) - 4, 'brgy', 'day', 'hukom', -8, 0.85, 0.7, { fov: 34 });
SH('f_rico49', at(49, 0.6), 'brgy', 'day', [C(at(49, 0.6), BR([-0.3, 1.35, -0.9]), BR([0.78, 1.2, -0.45]), 40), C(Bn(49) + 4, BR([-0.2, 1.35, -0.75]), BR([0.78, 1.22, -0.45]), 34)], { fx: { warm: 0.12 } });
SH('f_out50', A(50) - 6, 'brgy', 'day', [C(A(50) - 6, BR([1.0, 1.6, 2.6]), BR([-0.9, 1.1, 0.6]), 46), C(Bn(50), BR([1.0, 1.55, 2.7]), BR([-0.5, 1.1, 2.0]), 46)], { fx: { sat: 0.75, vig: 0.5 } });
// THE HALLWAY
SH('g_run51', A(51) - 10, 'muni', 'day', [C(A(51) - 10, MU([0.9, 1.45, 4.2]), MU([0.0, 1.05, 1.0]), 46), C(Bn(51), MU([0.8, 1.4, 3.9]), MU([0.0, 1.05, 0.9]), 42)], { fx: { warm: 0.15 } });
SH('g_ayla52', A(52) - 4, 'muni', 'day', [C(A(52) - 4, MU([-1.05, 1.35, -0.2]), MU([-0.2, 1.05, 0.82]), 40), C(Bn(52), MU([-0.98, 1.33, -0.1]), MU([-0.2, 1.06, 0.82]), 36)], { fx: { warm: 0.2 } });
SH('g_rico53', A(53) - 4, 'muni', 'day', [C(A(53) - 4, MU([0.5, 1.32, 1.75]), MU([0.0, 1.15, 0.6]), 38), C(Bn(53), MU([0.45, 1.3, 1.62]), MU([0.0, 1.16, 0.6]), 34)], { fx: { warm: 0.2 } });
SH('g_spin54', A(54) - 6, 'muni', 'day', [C(A(54) - 6, MU([0.4, 1.5, 3.4]), MU([0.0, 1.45, 0.4]), 46), C(Bn(54), MU([0.3, 1.55, 3.0]), MU([0.0, 1.5, 0.4]), 42)], { fx: { warm: 0.22 } });
TKC('g_dex55', A(55) - 4, 'muni', 'day', 'dexter', face(DXL, RL), 1, 0.78, 0.68, { deg: 25 });
TKC('g_rico56', A(56) - 4, 'muni', 'day', 'ricoC', face(RL, DXL) * 0.5, -1, 0.72, 0.62, { deg: 30, fx: { warm: 0.12 } });
SH('g_deal57', A(57) - 6, 'muni', 'day', [C(A(57) - 6, MU([0.0, 1.5, 2.6]), MU([-0.45, 1.2, 0.85]), 40), C(Bn(58), MU([0.1, 1.6, 3.4]), MU([-0.3, 1.15, 0.85]), 46)], { fx: { warm: 0.2 } });
// FATHER'S DAY
SH('h_hall59', A(59) - 10, 'hall', 'hall', [C(A(59) - 10, HL([0.0, 2.4, 1.2]), HL([0.0, 2.2, -8.0]), 46), C(Bn(59), HL([0.0, 1.9, -1.0]), HL([-0.6, 1.8, -5.5]), 40)]);
TKS('h_ayla60', A(60) - 4, 'hall', 'hall', 'aylaU', 10, 0.85, 0.72, { fov: 34 });
TKS('h_rico60', at(60, 0.72), 'hall', 'hall', 'ricoW', 190, 0.8, 0.7, { fov: 34 });
TKS('h_ayla61', A(61) - 4, 'hall', 'hall', 'aylaU', -8, 0.72, 0.6, { fov: 32, fx: { warm: 0.15 } });
TKS('h_rico61', at(61, 0.78), 'hall', 'hall', 'ricoW', 175, 0.7, 0.6, { fov: 32, fx: { warm: 0.18 } });
SH('h_up62', A(62) - 6, 'hall', 'hall', [C(A(62) - 6, HL([1.2, 1.7, -1.6]), HL([-1.7, 1.2, -3.6]), 46), C(at(62, 0.55), HL([0.8, 2.0, -2.4]), HL([-1.9, 1.9, -4.6]), 44), C(Bn(62), HL([0.2, 2.2, -3.4]), HL([-1.3, 2.0, -5.3]), 40)], { fx: { warm: 0.2 } });
SH('h_hug63', A(63) - 6, 'hall', 'hall', [C(A(63) - 6, HL([-2.45, 2.4, -4.3]), HL([-1.2, 2.05, -5.25]), 42), C(Bn(63), HL([-2.35, 2.38, -4.45]), HL([-1.2, 2.07, -5.25]), 38)], { fx: { warm: 0.25 } });
SH('h_end64', A(64) - 8, 'hall', 'hall', [C(A(64) - 8, HL([2.2, 2.0, -1.6]), HL([-0.9, 1.6, -5.0]), 46), C(A(65), HL([0.0, 2.4, 0.5]), HL([-0.5, 2.0, -6.0]), 48), C(TOTAL, HL([0.0, 4.0, 4.0]), HL([0.0, 2.6, -7.0]), 50)], { fx: { warm: 0.28, vig: 0.5 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(6) - 8, 'iris'], [A(8) - 10, 'iris'], [A(17) - 10, 'iris'], [A(19) - 8, 'iris'], [A(23) - 10, 'iris'], [A(29) - 10, 'iris'], [A(34) - 10, 'iris'], [A(51) - 10, 'iris'], [A(59) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text in the first or last seconds) =====
const DA = A(39) - 2, DB = Bn(40) + 10;
export const OVERLAYS = [
  { a: at(5, 0.25), b: Bn(5) + 6, k: 'pet' },
  { a: at(7, 0.04), b: at(7, 0.4), k: 'name', name: 'ATTY. SANTOS', sub: 'libreng abogado', col: '#9ad8f0', y: 1660 },
  { a: A(17) - 4, b: at(17, 0.5), k: 'chip', text: 'TUWING SABADO, UTOS NG KORTE', col: '#ffd88a', y: 300 },
  { a: A(23) - 4, b: at(23, 0.45), k: 'chip', text: 'IKATLONG SABADO • 12:00 AM', col: '#ffd88a', y: 300 },
  { a: A(34) - 4, b: at(34, 0.4), k: 'chip', text: 'ARAW NG HEARING', col: '#ffd88a', y: 300 },
  { a: at(37, 0.05), b: at(37, 0.6), k: 'name', name: 'HUKOM DELA CRUZ', sub: 'Family Court', col: '#f2c230', y: 1660 },
  { a: at(38, 0.05), b: at(38, 0.5), k: 'name', name: 'MS. LIM', sub: 'social worker', col: '#9ad8f0', y: 1660 },
  { a: DA, b: DB, k: 'drawing', wordsAt: (A(40) - DA) / (DB - DA), lines: ['"Ang Papa ko.', 'Hindi niya ako ginawa.', 'Pero inaayos niya ako', 'tuwing nasisira ako."'] },
];
// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const nt = S.night || S.light === 'night';
  const alas = { handUp: false, plugged: true, blanket: false, tarp: false, lechon: false, champ: false, tapeBox: false, tapes: false, player: false, ring: false, payUp: false, rec: false, mday: false, noFront: !!S.noFront };
  const go = (f0, f1, x0, x1) => lerp(x0, x1, ss(win(f, f0, f1)));
  const anak = {
    car: ['a_car1', 'a_ayla2', 'a_rico3'].includes(id) ? [0.6, 5.0, 0] : id === 'c_sat17' ? [0.6, 5.0, 0] : id === 'c_away18' ? [go(at(18, 0.15), Bn(18), 0.6, 14), 5.0, 0]
      : (S.set === 'talyer' && id.startsWith('e_')) ? [0.6, 5.0, 0] : null,
    carDoor: id === 'e_visit29' ? [Math.min(ss(win(f, at(29, 0.25) - 10, at(29, 0.25) + 4)), 1 - ss(win(f, at(29, 0.25) + 34, at(29, 0.25) + 48))), 0] : [0, 0],
    door: id === 'b_door11' ? ss(win(f, A(11) - 6, A(11) + 4)) : ['b_ayla12', 'b_drop13'].includes(id) ? 1 : 0,
    court: S.set === 'brgy', fday: S.set === 'hall' };
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: false, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas, anak,
    lampK: S.lampK ?? (nt ? 1.15 : 0.75) }; };

// ===== actors =====
const SPK = { 2: 'aylaH', 7: 'abogada', 9: 'ricoW', 10: 'nanayC', 12: 'aylaH', 14: 'ricoW', 15: 'aylaH', 16: 'ricoW', 20: 'dexter', 21: 'aylaH', 24: 'dexter', 25: 'ricoW', 27: 'dexter', 28: 'ricoW', 30: 'dexter', 31: 'dexter', 32: 'ricoW', 33: 'dexter',
  36: 'celineX', 37: 'hukom', 38: 'socialW', 40: 'socialW', 42: 'celineX', 43: 'dexter', 44: 'dexter', 45: 'dexter', 46: 'celineX', 47: 'dexter', 49: 'hukom', 52: 'aylaH', 53: 'ricoC', 55: 'dexter', 56: 'ricoC', 57: 'dexter', 60: 'aylaU', 61: 'aylaU' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const EAR = [1.32, 0.58, 2.62]; const ear = (c, key = 'cell', side = 1) => { const o = L.find((a) => a.c === c); if (o) { if (side < 0) o.armL = EAR; else o.armR = EAR; } return prop(key, c, 'hand', side, [0, 0.05, 0.02], { rx: 0.1 }); };
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const nod = (o, k = 1) => { o.head = [o.head[0], o.head[1] + 7 * k * Math.sin(f * 0.35), o.head[2]]; return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f;
    const inside = new Set(L.filter((o) => o.c && o.noClip && !o.hugs).map((o) => o.c)); for (let i = L.length - 1; i >= 0; i--) if (L[i].p && inside.has(L[i].on)) L.splice(i, 1); return L; };
  const ph = (a, b) => f >= a && f <= b;
  const is = (...k) => k.includes(id);
  // a child sitting on an adult's shoulders (legs forward over the shoulders, adult's hands on her shins)
  const shoulders = (k, ad, o = {}) => { const t = ad.ry / D, bx = -0.2; return add({ c: k, x: ad.x + Math.sin(t) * bx, y: (ad.y || 0) + 0.93, z: ad.z + Math.cos(t) * bx, ry: ad.ry, mode: 'carried', legs: 'shoulder', seed: 6, ex: 'laugh', armL: 'open', armR: 'wave', head: breath(f, 6), hugs: ad.c, noClip: true, ...o }); };
  // a close hug: both bodies touching, arms round each other
  const hug = (a, b) => { a.hugs = b.c; b.hugs = a.c; return a; };
  // a kneeling adult (facing ry) with a child in his arms: chests touching, her head on his shoulder on the camera side (side +1 = his right)
  const hugPair = (r, a, side, k = 1, d = 0.27, off = 0.2) => { const t = r.ry / D, fx = Math.sin(t), fz = Math.cos(t), rx = -fz * side, rz = fx * side; // his right = (-cos, sin) for side +1
    a.x = r.x + fx * d + (-fz) * off * side; a.z = r.z + fz * d + fx * off * side; a.y = r.y || 0;
    a.ry = r.ry + 180; a.mode = 'stand'; r.kneelSide = side; hug(r, a); r.armL = 'wrap'; r.armR = 'wrap'; a.armL = 'wrapLo'; a.armR = 'wrapLo'; a.lean = 0.1; return a; };
  // getting out of a car: in the seat (hidden by the body), ducking out of the open door, standing up
  const carOut = (c, f0, inP, outP, ry, o = {}) => { if (f < f0) return { c, x: inP[0], z: inP[2], ry };  // still inside the closed car: not drawn
    const t = ss(win(f, f0, f0 + 22)), u = ss(win(f, f0 + 12, f0 + 30)); return add({ c, x: lerp(inP[0], outP[0], t), y: 0, z: lerp(inP[2], outP[2], t), ry, mode: 'kneel', kneel: 0.75 * (1 - u), bow: 0.55 * (1 - u), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', armL: 'relax', armR: f < f0 + 20 ? 'reach' : 'relax', head: [0, -10 * (1 - u), 0], noClip: t < 0.9, ...o }); };

  // ---------------- talyer ----------------
  if (set === 'talyer') {
    if (is('a_car1', 'a_ayla2', 'a_rico3')) { const c = stand('celineW', TY(CELH), face(CELH, [0.6, 0, 5.0]), { seed: 4, ex: 'stern', armR: 'hold', armL: 'reach' }); prop('gbag', 'celineW', 'hand', 1, [0, 0, 0.02]);
      const a = stand('aylaH', TY(AYH), face(AYH, RH0), { seed: 6, ex: 'cry', armL: 'reach', armR: 'reach', lean: 0.1 }); prop('jeep', 'aylaH', 'hand', -1, [0.05, 0.02, 0.06]);
      const r = stand('ricoW', TY(RH0), face(RH0, AYH), { seed: 3, ex: 'cry', armR: 'reach', armL: 'relax', lean: 0.1 }); const d = stand('dexter', TY(DXH), face(DXH, AYH), { seed: 5, ex: 'sad', armL: 'pocket', armR: 'relax' }); }
    if (is('b_recap4')) { const r = sit('ricoW', TY(CRATE), 30, 0.42, { seed: 3, ex: 'sad', armL: 'hold', armR: 'hold', lean: 0.18 }); r.head = [0, -22, 0]; prop('dna', 'ricoW', 'hand', 1, [-0.08, 0.04, 0.08], { rx: -1.0 }); }
    if (is('b_letter5')) { const r = stand('ricoW', TY(WORK), 20, { seed: 3, ex: f > at(5, 0.4) ? 'shock' : 'sad', armL: 'holdHi', armR: 'holdHi' }); r.head = [0, -14, 0]; prop('paper', 'ricoW', 'hand', 1, [-0.08, 0.05, 0.06], { rx: -1.0 }); }
    // the bench at night: Rico + bottle, Nanay, Ayla at the house door
    if (is('b_bottle8', 'b_rico9', 'b_nanay10', 'b_door11', 'b_ayla12', 'b_drop13', 'b_rico14', 'b_ayla15', 'b_pinky16')) {
      const r = sit('ricoW', TY(BENCH), 0, 0.47, { seed: 3, ex: 'sad', armL: 'hold', armR: 'hold', lean: 0.15 }); r.head = [0, -18, 0];
      const bottle = f < at(13, 0.3); if (bottle) prop('bottle', 'ricoW', 'hand', 1, [0, -0.02, 0.04]);
      if (!is('b_bottle8')) { const n = stand('nanayC', TY(N2), face(N2, BENCH), { seed: 2, ex: 'sad', armL: 'chest', armR: 'relax' }); look(n, N2, BENCH, 35);
        if (is('b_nanay10')) { n.ex = 'stern'; n.armR = f % 80 < 45 ? 'point' : 'open'; } if (is('b_rico9')) look(r, BENCH, N2, 30); if (is('b_nanay10')) look(r, BENCH, N2, 30); }
      if (is('b_rico9')) { r.ex = 'sad'; r.armL = 'open'; }
      if (is('b_door11', 'b_ayla12', 'b_drop13')) { const a = is('b_door11') ? walk('aylaH', A(11), at(11, 0.75), [TY([3.85, 0, 0.35]), TY(DOORT)], { seed: 6, ex: 'sad', armLw: 'hold', armRw: 'swing', stride: 0.7, ry: -90, armL: 'hold', armR: 'relax' })
          : is('b_drop13') ? walk('aylaH', at(13, 0.35), A(14) - 6, [TY(DOORT), TY([0.2, 0, 1.3]), TY([-1.0, 0, 1.45]), TY(AY2)], { seed: 6, ex: 'cry', armLw: 'hold', armRw: 'swing', run: true, stride: 0.95, ry: face(AY2, BENCH), armL: 'hold', armR: 'relax' }) : stand('aylaH', TY(DOORT), -90, { seed: 6, ex: 'cry', armL: 'hold', armR: 'relax' });
        if (is('b_door11') && f < A(11) + 2) a.noClip = true; prop('jeep', 'aylaH', 'hand', -1, [0.05, 0.02, 0.06]);
        if (!a.mode || a.mode === 'stand') look(a, [a.x - X.talyer, 0, a.z], BENCH, 30); if (!is('b_door11') || f > at(11, 0.5)) { r.ry = 60; look(r, BENCH, DOORT, 40); r.ex = 'shock'; } }
      if (is('b_drop13')) { r.ex = 'cry'; r.armR = f < at(13, 0.3) ? 'hold' : 'relax'; }
      if (is('b_rico14', 'b_ayla15', 'b_pinky16')) { const a = stand('aylaH', TY(AY2), face(AY2, BENCH), { seed: 6, ex: 'cry', armL: 'hold', armR: 'relax' }); prop('jeep', 'aylaH', 'hand', -1, [0.05, 0.02, 0.06]);
        r.ry = face(BENCH, AY2) * 0.6; look(r, BENCH, AY2, 30); r.ex = 'cry'; r.armR = 'reach'; r.armL = 'offer'; look(a, AY2, BENCH, 20);
        if (is('b_ayla15')) { a.ex = 'sad'; a.armR = 'reach'; } if (is('b_pinky16')) { r.ex = f % 90 < 55 ? 'moved' : 'grin'; a.ex = 'grin'; a.armR = 'reach'; r.armR = 'reach'; } } }
    if (is('c_sat17', 'c_away18')) { const r = stand('ricoW', TY(RH0), 15, { seed: 3, ex: 'sad', armL: 'relax', armR: is('c_away18') && f > at(18, 0.2) ? 'wave' : 'relax' });
      if (is('c_sat17')) { const d = stand('dexter', TY(DXH), face(DXH, [0.4, 0, 2.4]), { seed: 5, ex: 'smile', armL: 'pocket', armR: 'wave' });
        const a = walk('aylaH', A(17) + 10, at(17, 0.85), [TY([1.05, 0, 1.2]), TY([0.85, 0, 2.6])], { seed: 6, ex: 'sad', armLw: 'hold', armRw: 'swing', ry: face([0.85, 0, 2.6], DXH), armL: 'hold' }); prop('jeep', 'aylaH', 'hand', -1, [0.05, 0.02, 0.06]);
        if (f > at(17, 0.85)) look(a, [0.85, 0, 2.6], RH0, 60); } }
    if (is('c_wait22')) { const r = sit('ricoW', TY(BENCH), 0, 0.47, { seed: 3, ex: 'sad', armL: 'hold', armR: 'hold', lean: 0.1 }); r.head = [-10, -8, 0]; }
    if (id.startsWith('e_')) { const arrive = is('e_visit29');
      const d0 = at(29, 0.25), d1 = d0 + 30;
      const d = !arrive ? stand('dexter', TY(DF), face(DF, RF), { seed: 5, ex: 'sad', armL: 'relax', armR: 'relax' })
        : f < d1 ? carOut('dexter', d0, TY(CARF_IN), TY(CARF_OUT), 180, { seed: 5, ex: 'sad' }) : walk('dexter', d1 + 8, Bn(29), [TY(CARF_OUT), TY([0.85, 0, 3.0]), TY(DF)], { seed: 5, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: face(DF, RF) });
      const r = stand('ricoW', TY(RF), face(RF, DF), { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' }); if (arrive) { r.ry = 170; r.armR = 'wipe'; } else look(r, RF, DF, 30);
      if (is('e_dex30')) { d.armR = 'open'; } if (is('e_dex31')) { d.ex = 'sad'; d.armL = 'chest'; d.armR = 'open'; d.head = [0, -8, 0]; }
      if (is('e_rico32')) { r.ex = 'stern'; r.armL = 'open'; r.armR = 'open'; } if (is('e_dex33')) { d.ex = 'moved'; d.armL = 'chest'; } }
    return done();
  }
  // ---------------- munisipyo: the free lawyer, then the court lobby ----------------
  if (set === 'muni') {
    if (is('b_muni6', 'b_abog7')) { const ab = stand('abogada', MU(ABM), 0, { seed: 8, ex: 'warm', armL: 'counter', armR: f % 80 < 45 ? 'open' : 'counter' }); const r = stand('ricoW', MU(RCM), 180, { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }); prop('paper', 'ricoW', 'hand', 1, [0, 0.03, 0.05], { rx: -1.0 }); r.armR = 'hold'; look(ab, ABM, RCM, 20); }
    if (id.startsWith('g_')) {
      const ride = is('g_spin54', 'g_dex55', 'g_rico56', 'g_deal57');
      const n = is('g_run51') ? walk('nanayC', A(51) + 10, Bn(51), [MU([1.4, 0, 2.8]), MU(NL)], { seed: 2, ex: 'moved', armLw: 'swing', armRw: 'swing', ry: face(NL, RL) }) : stand('nanayC', MU(NL), face(NL, RL), { seed: 2, ex: 'moved', armL: 'chest', armR: 'relax' });
      if (!ride) {
        // Rico goes down on one knee as she comes running, arms open; she runs straight into him
        const kn = is('g_run51') ? ss(win(f, at(51, 0.45), at(51, 0.75))) : 1;
        const r = add({ c: 'ricoC', x: MU(RL)[0], y: 0, z: RL[2], ry: 0, mode: 'kneel', kneel: kn, seed: 3, ex: 'cry', armL: kn < 0.9 ? 'offer' : 'wrap', armR: kn < 0.9 ? 'offer' : 'wrap', lean: 0.1, head: breath(f, 3) });
        const arrived = !is('g_run51') || f > at(51, 0.88); r.kneelSide = 1;
        const a = !arrived ? walk('aylaH', A(51) + 6, at(51, 0.88), [MU([0.3, 0, 2.6]), MU([0.0, 0, 1.6]), MU([-0.2, 0, 0.82])], { seed: 6, ex: 'laugh', armLw: 'swing', armRw: 'swing', run: true, stride: 1.2 })
          : stand('aylaH', MU(AYHUG), 180, { seed: 6, ex: 'cry' });
        if (arrived) { hugPair(r, a, 1); r.head = [-12, 2, 0]; a.head = [-14, 4, 0]; } else if (f > at(51, 0.7)) hug(a, r);  // running into his open arms
        if (is('g_ayla52')) a.ex = 'cry'; if (is('g_rico53')) { r.ex = f % 80 < 50 ? 'moved' : 'laugh'; }
      } else {
        // on his shoulders, slowly turning round in the hallway (the borrowed polo rips at the armpit)
        const r = stand('ricoC', MU(RL), 0, { seed: 3, ex: 'laugh', armL: 'holdHi', armR: 'holdHi' });
        if (is('g_spin54')) { r.ry = 25 * Math.sin((f - A(54)) * 0.035); r.mode = 'walk'; r.phase = (f - A(54)) * 0.012; r.armL = 'holdHi'; r.armR = 'holdHi'; }
        const a = shoulders('aylaH', r, { ex: 'laugh' });
        if (is('g_dex55', 'g_rico56', 'g_deal57')) { const d = stand('dexter', MU(DXL), face(DXL, RL), { seed: 5, ex: 'smile', armL: 'pocket', armR: 'relax' }); look(d, DXL, RL, 25); r.ry = face(RL, DXL) * 0.5; r.ex = 'smile'; look(r, RL, DXL, 40); a.ry = r.ry; a.ex = 'smile'; a.armR = 'relax'; a.armL = 'relax'; look(a, RL, DXL, 40);
          if (is('g_dex55')) { d.ex = 'warm'; d.armL = 'chest'; } if (is('g_rico56')) { r.ex = 'grin'; } if (is('g_deal57')) { d.ex = 'laugh'; d.armR = f < Bn(57) + 30 ? 'offer' : 'relax'; r.ex = 'laugh'; a.ex = 'laugh'; a.armR = 'wave'; } }
      }
    }
    return done();
  }
  // ---------------- mall ----------------
  if (set === 'mall') { const d = stand('dexter', MA(DXM), face(DXM, AYM), { seed: 5, ex: 'smile', armL: 'hold', armR: 'open' }); prop('sbag', 'dexter', 'hand', -1, [0, 0, 0]); prop('sbag2', 'dexter', 'hand', 1, [0, 0, 0]);
    const a = stand('aylaH', MA(AYM), face(AYM, DXM) + 20, { seed: 6, ex: 'sad', armL: 'hold', armR: 'hold' }); prop('cone', 'aylaH', 'hand', 1, [0, 0.02, 0.03]); prop('doll', 'aylaH', 'hand', -1, [0, 0.02, 0.04]);
    look(d, DXM, AYM, 25); a.head = [0, -12, 0]; if (is('c_dex20')) { d.ex = 'grin'; d.armR = 'offer'; } if (is('c_ayla21')) { a.ex = 'sad'; a.ry = face(AYM, DXM) + 70; a.head = [0, -15, 0]; }
    return done(); }
  // ---------------- condo: the fever ----------------
  if (set === 'condo') { const a = sit('aylaH', CO(AYC), 0, 0.43, { seed: 6, ex: 'cry', armL: 'hold', armR: 'hold', lean: -0.05 }); prop('bimpo', 'aylaH', 'head', 1, [0, 0.12, 0.1], { rx: -0.3 });
    if (is('d_sing26')) { a.ex = f > at(26, 0.6) ? 'sleep' : 'drowsy'; a.armR = 'offer'; const d = sit('dexter', CO(DXC2), -20, 0.43, { seed: 5, ex: 'warm', armL: 'reach', armR: 'phone' }); ear('dexter', 'cell', 1); look(d, DXC2, AYC, 30); d.talk = f; }
    else { const d = stand('dexter', CO(DXP), face(DXP, AYC) + 40, { seed: 5, ex: 'shock', armL: 'open', armR: 'phone' }); ear('dexter', 'cell', 1); if (is('d_dex27')) { d.ex = 'sad'; d.armL = 'chest'; } }
    return done(); }
  // ---------------- Rico at home, on the phone ----------------
  if (set === 'lorna') { const r = sit('ricoW', L_(SOFA), 0, 0.46, { seed: 3, ex: is('d_rico28') ? 'warm' : 'neutral', armL: 'hold', armR: 'phone', lean: 0.08 }); ear('ricoW', 'cell', 1); return done(); }
  // ---------------- Family Court ----------------
  if (set === 'brgy') {
    const h = sit('hukom', BR(HUK), 0, 0.48, { seed: 9, ex: 'neutral', armL: 'counter', armR: 'counter' });
    const standC = f >= A(42) - 4 && f < at(42, 1) + 10 || is('f_cel46'), standD = f >= A(43) - 4 && f < A(48) - 6;
    const c = is('f_out50') ? walk('celineX', A(50) - 6, Bn(50), [BR(CLS), BR([-1.6, 0, 1.6]), BR([-0.5, 0, 2.5])], { seed: 4, ex: 'sad', armLw: 'swing', armRw: 'hold', armR: 'hold' })
      : standC ? stand('celineX', BR(CLS), 90, { seed: 4, ex: 'stern', armL: 'point', armR: 'hold' }) : sit('celineX', BR(CL), 90, 0.48, { seed: 4, ex: 'neutral', armL: 'counter', armR: 'counter' });
    prop('gbag', 'celineX', 'hand', 1, [0, 0, 0.02]);
    if (!is('f_out50')) sit('lawyer', BR(LW), 90, 0.48, { seed: 7, ex: 'neutral' });
    const d = standD ? stand('dexter', BR(DXS), 45, { seed: 5, ex: 'sad', armL: 'chest', armR: 'open' }) : sit('dexter', BR(DXS0), 90, 0.48, { seed: 5, ex: 'sad' });
    const r = sit('ricoC', BR(RC), -90, 0.48, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' }); const ab = sit('abogada', BR(ABC), -90, 0.48, { seed: 8, ex: 'neutral' });
    const n = sit('nanayC', BR(NB), -90, 0.47, { seed: 2, ex: 'sad', armL: 'hold', armR: 'hold' }); look(n, NB, RC, 40);
    const sw = (f >= A(38) - 4 && f < A(41) - 6) ? stand('socialW', BR(SWP), 60, { seed: 8, ex: 'warm', armL: 'hold', armR: 'hold' }) : null; if (sw) prop('drawing', 'socialW', 'hand', 1, [-0.1, 0.0, 0.08]);
    look(h, HUK, is('f_sw38', 'f_draw39') ? SWP : standD ? DXS : CL, 30);
    if (is('f_cel36')) { c.ex = f % 100 < 60 ? 'cry' : 'sad'; c.armL = 'chest'; c.armR = 'open'; }
    if (is('f_huk37', 'f_huk49')) { h.armR = 'open'; h.ex = is('f_huk49') ? 'stern' : 'neutral'; }
    if (is('f_cry41')) { r.ex = 'cry'; r.armL = 'face'; r.armR = 'face'; r.head = [0, -14, 0]; }
    if (is('f_cel42')) { c.ex = 'stern'; }
    if (standD) { look(d, DXS, HUK, 40); r.ex = 'shock'; look(r, RC, DXS, 40); look(c, standC ? CLS : CL, DXS, 40); if (is('f_dex44', 'f_dex45')) { d.armR = f % 90 < 50 ? 'open' : 'relax'; d.ex = is('f_dex44') && f > at(44, 0.6) ? 'moved' : 'sad'; } if (is('f_dex47')) { d.ex = 'proud'; d.armR = 'relax'; } }
    if (is('f_cel46')) { c.ex = 'shock'; c.armL = 'open'; c.armR = 'reach'; look(c, CLS, DXS, 40); }
    if (is('f_quiet48')) { c.ex = 'shock'; }
    if (is('f_rico49')) { r.ex = f > at(49, 0.85) ? 'moved' : 'shock'; ab.ex = 'grin'; look(ab, ABC, RC, 40); }
    if (is('f_out50')) { r.ex = 'moved'; }
    return done();
  }
  // ---------------- school hall: Father's Day ----------------
  if (set === 'hall') {
    const ending = f >= A(62) - 6;
    const a = stand('aylaU', HL(ending ? AYE : AYP), 0, { seed: 6, ex: is('h_ayla60') && f < at(60, 0.4) ? 'shy' : 'smile', armL: 'hold', armR: 'relax' }); if (!ending) prop('mic', 'aylaU', 'hand', -1, [0, 0.05, 0.03], { rx: -0.3 });
    if (is('h_ayla61', 'h_rico61')) { a.ex = f % 100 < 60 ? 'moved' : 'smile'; }
    const climbEnd = at(62, 0.86), up = is('h_up62');
    const r = up && f < climbEnd ? walk('ricoW', A(62) - 4, climbEnd, CLIMB.map(HL), { seed: 3, ex: 'moved', armLw: 'swing', armRw: 'swing', stride: 0.62 })
      : ending ? add({ c: 'ricoW', x: HL(RHUG)[0], y: RHUG[1], z: RHUG[2], ry: 90, mode: 'kneel', kneel: up ? ss(win(f, climbEnd, Bn(62) + 8)) : 1, seed: 3, ex: 'moved', armL: 'offer', armR: 'offer', lean: 0.1, head: breath(f, 3) })
      : sit('ricoW', HL(RSEAT), 180, 0.48, { seed: 3, ex: 'moved', armL: 'clap', armR: 'counter' });
    if (!ending) look(r, RSEAT, AYP, 30); if (is('h_rico61')) { r.ex = 'cry'; r.armL = 'face'; r.armR = 'face'; }
    if (ending) { // Ayla turns from the podium and comes to him as he reaches her
      const t = up ? ss(win(f, at(62, 0.6), Bn(62) + 10)) : 1, tg = { x: HL(RHUG)[0], y: RHUG[1], z: RHUG[2], ry: 90 }, ta = {}; hugPair(tg, ta, 1);
      a.x = lerp(HL(AYE)[0], ta.x, t); a.z = lerp(AYE[2], ta.z, t); a.ry = lerp(0, -90, ss(win(f, at(62, 0.4), at(62, 0.7)))); if (t > 0.05 && t < 0.95) { a.mode = 'walk'; a.phase = t * 0.5; }
      const close = !up || f > Bn(62) + 6; r.kneelSide = 1;
      if (close) { hugPair(r, a, 1); a.ex = 'cry'; r.ex = 'cry'; r.head = [-12, 4, 0]; a.head = [-14, 6, 0]; }
      else { a.armL = 'reach'; a.armR = 'reach'; a.ex = 'moved'; r.ex = 'moved'; if (t > 0.6) hug(a, r); }
      if (is('h_end64')) { a.ex = f > A(65) ? 'laugh' : 'moved'; r.ex = f > A(65) ? 'laugh' : 'moved'; } }
    sit('nanayC', HL(NSEAT), 180, 0.48, { seed: 2, ex: ending ? 'moved' : 'smile', armL: ending ? 'clap' : 'hold', armR: ending ? 'clap' : 'hold' });
    for (const [k, x, z] of [['momA', 1.5, -2.6], ['dadB', 2.5, -2.6], ['momB', -3.5, -2.6], ['dadA', 1.5, -1.5], ['dexter', 3.5, -1.5]]) sit(k, HL([x, 0, z - 0.03]), 180, 0.48, { seed: x * 3 + 7, ex: 'smile', armL: ending ? 'clap' : 'counter', armR: ending ? 'clap' : 'counter' });
    return done();
  }
  return done();
};
