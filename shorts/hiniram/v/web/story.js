// "Hiniram Ko Lang": shots, cameras, actors and overlays keyed to timing.js (30 fps). LITO narrates; BEN, CORA, the kids and the extras talk.
// Sets: kbus (the night terminal), kkalye (the barrio road), talyer, muni (the agency exam room), hosp (health center + hospital), house (Cora's house), klaba (Ben's backyard).
// Close-up cameras sit on the face side of whoever talks; nothing stands between the camera and the speaker.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const D = 180 / Math.PI;
const P3 = (p) => (p.length === 2 ? [p[0], 0, p[1]] : p);
const face = (a, b) => { const from = P3(a), to = P3(b); return Math.atan2(to[0] - from[0], to[2] - from[2]) * D; };
const wrap = (a) => ((a + 540) % 360) - 180;
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const headTo = (pos, ry, to, f, s, lim = 32) => { const b = breath(f, s); return [clamp(wrap(face(pos, to) - ry), -lim, lim) + b[0], b[1], b[2]]; };
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, at: [X[set], 0, 0], span: 12, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], at: [X[set], 0, 0], span: 12, ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 3.8), r = yaw / D, u = o.up1 != null ? lerp(o.up ?? 0.04, o.up1, t) : (o.up ?? 0.04); return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.12, 0], off: [Math.sin(r) * d, u, Math.cos(r) * d], fov: o.fov || 32, roll: o.roll }; };
  SHOTS_.push(sh); };
const TKC = (id, a, set, light, c, ry, side, d0, d1, o = {}) => TKS(id, a, set, light, c, ry + side * (o.deg ?? 30), d0, d1, { dy: -0.12, fov: 33, ...o });
const path = (f, fa, fb, pts, strideM = 1.1, lin = false) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t0 = win(f, fa, fb), t = lin ? t0 : ss(t0), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, s, moving: f > fa && f < fb };
};
const at3 = (x0) => (p) => [x0 + p[0], p[1], p[2]];
const TW = (id, a, set, light, c1, c2, s2, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 40)], at: [X[set], 0, 0], span: 12, ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)); return { c: c1, c2, s2, part: 'head', lo: [0, o.dy ?? -0.15, 0], off: [0, 0, 0], dist: lerp(d0, d1, t), up: o.up ?? 0.05, skew: o.skew || 0, mix: o.mix ?? 0.5, fov: o.fov || 40 }; };
  SHOTS_.push(sh); };
const SH2 = (id, a, b, set, light, p0, l0, v0, p1, l1, v1, o = {}) => { const T = at3(X[set]); SH(id, a, set, light, [C(a, T(p0), T(l0), v0), C(b, T(p1 || p0), T(l1 || l0), v1 || v0)], o); };

// ===== places (local [x, z] in each set) =====
// kbus: platform x < 0.5, the bus x 0.6..3.0 (floor 1.0, window seat top 1.47); Ben's window seat PB, Lito under the window LB
const LH = [-0.75, 0.75], BH = [0.05, -0.35], CASE0 = [0.3, -0.62], WT = [-0.25, 0.05], PB = [0.98, -0.05], LB = [0.24, 0.42], BDOOR = [0.25, -4.6];
// kkalye (the road x -2.2..2.2): the kids by the trike, the notice board (2.35, -5.2) facing the road
const KL = [-0.55, 1.2], KBn = [0.25, 1.0], NB = [1.55, -5.2], AGn = [1.05, -3.95];
// talyer: the motorcycle at (1.7, -1.25); the bench (-1.6, 1.75) seat 0.44; the crate (-2.15, -0.35) top 0.4; open front +z
const TBE = [-1.45, 0.45], LP2 = [-0.45, 0.25], TL = [1.05, -0.95], TB = [2.3, -0.5], TC = [0.35, 0.55], TSTU = [[-2.0, 1.75], [-1.45, 1.75], [-0.9, 1.75]];
// muni: the counter z -0.55 (top 1.07), the agent behind it
const MAG = [0, -1.05], ML = [-0.45, 0.25], MB = [0.45, 0.3], MX = [[-1.7, 1.2], [1.6, 1.15], [-0.95, 1.65], [0.9, 1.7]];
// hosp: the bed (-0.4, -0.72) seat 0.62, the doctor by the bed, the chair side
const BEDP = [-0.4, -0.72], DOC = [0.75, -0.25], HB = [1.25, 0.7], HL2 = [0.35, 1.35], HC = [0.34, -0.42];
// house: table x 0.05..1.15, z -0.6..0 (top 0.745); stools SB (-0.1,-0.3) SR (1.3,-0.3) seat 0.45; bench (-1.0, 0.1) seat 0.47
const SB = [-0.1, -0.3], SR = [1.3, -0.3], BEN_ = [-1.0, 0.12], CH = [0.15, 0.72], BOX = [0.45, -0.3];
// klaba (Ben's backyard): his low stool (-0.3,-0.5) seat 0.3, the bicycle upside down in front of him, the gate gap (x 6, z 2.2..3.2)
const BS = [-0.3, -0.5], BIKE = [-0.3, 0.45, 0], LY = [0.75, 0.45], GATE = [6.6, 2.7], BINg = [4.9, 1.85];

const DY = 'day', NT = 'night', HO = 'home', DU = 'dusk', ST = 'storm', HP = 'hosp';
// the throw: Lito tears the half watch off his wrist and throws it on the wet platform
const THR = { lift: Bn(3) - 34, fly: Bn(3) - 14, hit: Bn(3) - 2 };
// Ben walks to the bus door after line 3 and takes the window seat for line 4; the bus pulls out during line 5
const BWALK = [Bn(3) + 4, A(4) - 6];
const busZ = (f) => { const a = at(5, 0.22); if (f < a || f > Bn(5) + 40) return f > Bn(5) + 40 ? -40 : 0; return -12 * ss(win(f, a, at(5, 0.7))) ** 1.6; };

// ===== shots =====
// HOOK: the night terminal in the rain
TW('h1', 0, 'kbus', ST, 'hrLitoN', 'hrBenT', 1, 3.2, 2.9, { night: true, fov: 54, mix: 0.4, skew: 12, kicks: [[24, 0.7]] });
TKC('h1b', at(1, 0.4), 'kbus', ST, 'hrLitoN', face(LH, BH), 1, 0.46, 0.4, { deg: 32, night: true, kicks: [[at(1, 0.6), 0.6]] });
TKC('h2', A(2) - 6, 'kbus', ST, 'hrBenT', face(BH, LH), 1, 0.46, 0.4, { deg: 32, night: true });
TKC('h3', A(3) - 6, 'kbus', ST, 'hrLitoN', face(LH, BH), -1, 0.42, 0.36, { deg: 30, night: true, kicks: [[A(3) + 8, 0.8]] });
TW('h3b', THR.lift - 6, 'kbus', ST, 'hrLitoN', 'hrBenT', 1, 3.8, 3.4, { night: true, fov: 46, dy: -0.5, up: -0.1, mix: 0.4, kicks: [[THR.hit, 1.2]] });
SH2('h3c', Bn(3) + 10, A(4) - 6, 'kbus', ST, [-1.4, 1.65, 3.2], [0.1, 1.3, -2.4], 44, [-1.5, 1.6, 2.8], [0.2, 1.3, -3.6], 42, { night: true });
TKS('h4', A(4) - 6, 'kbus', ST, 'hrBenT', -100, 0.5, 0.42, { night: true, dy: -0.1, up: -0.12 });
SH2('h4b', at(4, 0.75), at(5, 0.22), 'kbus', ST, [-0.9, 2.3, -1.6], [0.9, 1.6, 0.0], 40, [-1.0, 2.2, -1.4], [0.9, 1.7, -0.1], 38, { night: true });
SH2('h5', at(5, 0.22), at(5, 0.62), 'kbus', ST, [-2.6, 1.8, 3.4], [0.6, 1.5, -2.0], 46, [-2.6, 1.75, 3.0], [0.6, 1.5, -6.0], 46, { night: true });
SH2('h5b', at(5, 0.62), Bn(5) + 8, 'kbus', ST, [-0.6, 0.5, 1.1], [-0.25, 0.05, 0.05], 36, [-0.55, 0.42, 0.85], [-0.25, 0.04, 0.05], 32, { night: true });
// SABAY TAYO, PARE (2004): two boys on the barrio road at dusk
SH2('k6', A(6) - 18, at(6, 0.55), 'kkalye', DU, [0.2, 1.4, 6.8], [0.0, 0.8, 0.0], 44, [0.15, 1.3, 5.8], [0.0, 0.75, 1.0], 42);
SH2('k6b', at(6, 0.55), Bn(6) + 4, 'kkalye', DU, [1.6, 1.0, 3.6], [-0.1, 0.7, 1.0], 40, [1.45, 0.95, 3.2], [-0.1, 0.7, 1.0], 36);
SH2('k7', A(7) - 4, Bn(7) + 4, 'kkalye', DU, [0.9, 1.35, 3.6], [-0.15, 0.5, 1.0], 42, [0.8, 1.3, 3.3], [-0.15, 0.5, 1.0], 38);
TKC('k8', A(8) - 4, 'kkalye', DU, 'hrBenK', face(KBn, KL), 1, 0.42, 0.36, { deg: 30 });
TKC('k9', A(9) - 4, 'kkalye', DU, 'hrLitoK', face(KL, KBn), -1, 0.42, 0.36, { deg: 30 });
SH2('k10', A(10) - 4, at(10, 0.5), 'kkalye', DU, [-0.15, 1.15, 4.3], [-0.15, 0.82, 1.1], 40, [-0.15, 1.1, 4.0], [-0.15, 0.82, 1.1], 36);
SH2('k10b', at(10, 0.5), Bn(10) + 4, 'kkalye', DU, [-0.12, 0.95, 2.6], [-0.15, 0.7, 1.1], 30, [-0.12, 0.92, 2.45], [-0.15, 0.7, 1.1], 26);
TKC('k11', A(11) - 4, 'kkalye', DU, 'hrBenK', face(KBn, KL), 1, 0.4, 0.34, { deg: 28 });
// THE DREAM: the talyer, Cora's suman, the agency flyer
SH2('t12', A(12) - 18, at(12, 0.55), 'talyer', DY, [0.4, 1.9, 5.6], [0.6, 1.0, -1.0], 46, [0.4, 1.8, 4.8], [0.8, 0.9, -1.0], 44);
TKS('t12b', at(12, 0.55), 'talyer', DY, 'hrLito', 65, 0.44, 0.4, { dy: -0.1 });
SH2('t13', A(13) - 6, at(13, 0.5), 'talyer', DY, [-0.7, 1.5, -1.4], [0.45, 1.1, 1.4], 44, [-0.6, 1.45, -1.2], [0.4, 1.1, 0.9], 40);
TKC('t13b', at(13, 0.5), 'talyer', DY, 'hrCora', face(TC, TL), 1, 0.48, 0.42, { deg: 30 });
TKC('t14', A(14) - 4, 'talyer', DY, 'hrBen', face(TB, TC), 1, 0.46, 0.4, { deg: 30 });
TKC('t15', A(15) - 4, 'talyer', DY, 'hrCora', face(TC, TB), -1, 0.46, 0.4, { deg: 30 });
SH2('t16', A(16) - 6, at(16, 0.5), 'talyer', DY, [2.3, 1.5, 1.6], [1.55, 1.1, -0.75], 44, [2.2, 1.45, 1.35], [1.55, 1.1, -0.75], 40);
TKC('t16b', at(16, 0.5), 'talyer', DY, 'hrLito', face(TL, TB), -1, 0.46, 0.4, { deg: 30 });
// THE EXAM: the agency at the municipal hall
SH2('m17', A(17) - 18, at(17, 0.5), 'muni', DY, [0.6, 1.75, 3.3], [0.0, 1.2, -0.8], 46, [0.5, 1.7, 2.9], [0.0, 1.2, -0.8], 42);
TKC('m17b', at(17, 0.5), 'muni', DY, 'hrAgent', 0, 1, 0.48, 0.42, { deg: 26 });
TKC('m18', A(18) - 4, 'muni', DY, 'hrLito', face(ML, MAG), 1, 0.46, 0.4, { deg: 30, up: 0.1 });
TKC('m19', A(19) - 4, 'muni', DY, 'hrBen', face(MB, ML), 1, 0.46, 0.4, { deg: 30 });
SH2('m20', A(20) - 4, Bn(20) + 4, 'muni', DY, [0.0, 1.6, 2.6], [0.0, 1.35, 0.28], 40, [0.0, 1.55, 2.3], [0.0, 1.35, 0.28], 36);
TKC('m21', A(21) - 4, 'muni', DY, 'hrAgent', 0, -1, 0.48, 0.42, { deg: 26 });
// THE MEDICAL: the health center
SH2('d22', A(22) - 18, at(22, 0.4), 'hosp', DY, [1.5, 1.6, 2.2], [-0.2, 1.0, -0.5], 44, [1.35, 1.55, 1.9], [-0.2, 1.0, -0.5], 40);
TKC('d22b', at(22, 0.4), 'hosp', DY, 'hrDoc', face(DOC, BEDP), 1, 0.48, 0.42, { deg: 30 });
SH2('d23', A(23) - 4, Bn(23) + 4, 'hosp', DY, [-0.4, 1.55, 3.4], [0.9, 1.1, -0.1], 42, [-0.3, 1.5, 3.1], [0.9, 1.1, -0.1], 38);
SH2('d24', A(24) - 4, at(24, 0.5), 'hosp', DY, [1.55, 1.5, -1.3], [1.0, 1.2, 0.3], 40, [1.5, 1.45, -1.15], [1.0, 1.2, 0.3], 36);
TKC('d24b', at(24, 0.5), 'hosp', DY, 'hrBen', face(HB, HL2), 1, 0.46, 0.4, { deg: 34 });
TKC('d25', A(25) - 4, 'hosp', DY, 'hrLito', face(HL2, HB), -1, 0.46, 0.4, { deg: 30 });
TKC('d26', A(26) - 4, 'hosp', DY, 'hrBen', face(HB, HL2), 1, 0.44, 0.38, { deg: 30 });
// THE BETRAYAL: the final list on the notice board
SH2('b27', A(27) - 18, at(27, 0.6), 'kkalye', DY, [-0.6, 1.6, 0.2], [1.6, 1.3, -5.2], 46, [-0.4, 1.6, -1.0], [1.7, 1.35, -5.2], 42);
SH2('b27b', at(27, 0.6), A(28) - 2, 'kkalye', DY, [0.3, 1.6, -4.2], [2.3, 1.5, -5.3], 40, [0.5, 1.6, -4.4], [2.3, 1.5, -5.3], 36);
TKC('b28', A(28) - 2, 'kkalye', DY, 'hrLito', 90, -1, 0.44, 0.38, { deg: 40, kicks: [[at(28, 0.6), 0.6]] });
TKC('b29', A(29) - 4, 'kkalye', DY, 'hrAgent', face(AGn, NB), 1, 0.46, 0.4, { deg: 30 });
TKC('b30', A(30) - 4, 'kkalye', DY, 'hrLito', face(NB, AGn), -1, 0.42, 0.36, { deg: 30, kicks: [[A(30) + 6, 0.7]] });
TKS('b31', A(31) - 6, 'muni', DY, 'hrBen', 205, 0.44, 0.4, { dy: -0.1 });
TW('b32', A(32) - 10, 'kbus', ST, 'hrLitoN', 'hrBenT', 1, 3.8, 3.4, { night: true, fov: 46, dy: -0.5, up: -0.1, mix: 0.4 });
// THE YEARS WITHOUT HIM: the letters, the faint, the hospital, the "foundation"
SH2('y33', A(33) - 18, at(33, 0.55), 'house', HO, [0.6, 1.6, 3.4], [0.4, 0.9, -0.3], 46, [0.6, 1.5, 3.0], [0.4, 0.85, -0.3], 42, { night: true });
SH2('y33b', at(33, 0.55), Bn(33) + 4, 'house', HO, [0.85, 1.15, 0.8], [0.4, 0.8, -0.3], 36, [0.8, 1.1, 0.7], [0.4, 0.8, -0.3], 32, { night: true });
TKC('y34', A(34) - 4, 'house', HO, 'hrCora', face(CH, SB), 1, 0.48, 0.42, { deg: 30, night: true });
TKC('y35', A(35) - 4, 'house', HO, 'hrLito', 90, 1, 0.46, 0.4, { deg: 32, night: true });
SH2('y36', A(36) - 18, at(36, 0.55), 'talyer', DY, [-0.3, 1.5, 2.9], [1.2, 0.8, -0.8], 44, [-0.2, 1.4, 2.5], [1.2, 0.6, -0.8], 40, { kicks: [[at(36, 0.32), 1.0]] });
SH2('y36b', at(36, 0.55), Bn(36) + 4, 'hosp', HP, [1.1, 1.5, 1.0], [-0.4, 0.95, -0.8], 40, [1.0, 1.45, 0.85], [-0.4, 0.95, -0.8], 36);
TKC('y37', A(37) - 4, 'hosp', HP, 'hrDoc', face(DOC, BEDP), 1, 0.48, 0.42, { deg: 30 });
TKS('y38', A(38) - 4, 'hosp', HP, 'hrLitoH', 40, 0.46, 0.4, { dy: -0.1 });
TKC('y39', A(39) - 4, 'hosp', HP, 'hrCoraH', face(HC, BEDP), 1, 0.46, 0.4, { deg: 34 });
SH2('y40', A(40) - 4, Bn(40) + 4, 'hosp', HP, [0.9, 1.5, 1.6], [-0.2, 0.95, -0.6], 42, [0.8, 1.45, 1.35], [-0.2, 0.95, -0.6], 38);
// TEN YEARS LATER: Lito's own talyer
SH2('n41', A(41) - 18, at(41, 0.5), 'talyer', DY, [0.2, 2.1, 6.2], [0.4, 1.4, -1.0], 48, [0.2, 2.0, 5.4], [0.4, 1.4, -1.0], 46);
TKS('n41b', at(41, 0.5), 'talyer', DY, 'hrLitoB', 15, 0.5, 0.44, { dy: -0.1 });
SH2('n42', A(42) - 6, Bn(42) + 4, 'talyer', NT, [-0.2, 1.3, 3.6], [-1.6, 0.9, 1.5], 42, [-0.4, 1.25, 3.3], [-1.6, 0.9, 1.6], 38, { night: true });
SH2('n43', A(43) - 6, at(43, 0.45), 'talyer', DY, [-0.9, 1.55, -0.9], [-0.1, 1.15, 1.6], 44, [-0.8, 1.5, -0.7], [-0.1, 1.15, 1.2], 40);
TKC('n43b', at(43, 0.45), 'talyer', DY, 'hrBining', face([-0.2, 1.1], [0.6, 0.2]), 1, 0.48, 0.42, { deg: 30 });
TKC('n44', A(44) - 4, 'talyer', DY, 'hrLitoB', face([0.6, 0.2], [-0.2, 1.1]), -1, 0.44, 0.38, { deg: 30 });
// THE BOX: Cora's secret
SH2('x45', A(45) - 18, at(45, 0.5), 'house', HO, [0.5, 1.55, 3.3], [-0.3, 0.85, -0.1], 46, [0.45, 1.5, 2.9], [-0.3, 0.85, -0.1], 42, { night: true });
TKC('x45b', at(45, 0.5), 'house', HO, 'hrCoraO', 90, 1, 0.46, 0.4, { deg: 30, night: true });
TKC('x46', A(46) - 4, 'house', HO, 'hrLitoB', -90, -1, 0.44, 0.38, { deg: 30, night: true });
TKC('x47', A(47) - 4, 'house', HO, 'hrCoraO', 90, 1, 0.44, 0.38, { deg: 30, night: true });
SH2('x48', A(48) - 4, at(48, 0.3), 'house', HO, [0.0, 1.35, 1.0], [0.4, 0.78, -0.3], 36, [0.05, 1.3, 0.9], [0.4, 0.78, -0.3], 32, { night: true });
TKC('x48b', at(48, 0.3), 'house', HO, 'hrCoraO', 90, 1, 0.46, 0.4, { deg: 30, night: true });
TKC('x49', A(49) - 6, 'house', HO, 'hrLitoB', -90, -1, 0.4, 0.34, { deg: 30, night: true, kicks: [[A(49), 0.5]] });
// THE LETTER: Ben's voice; what really happened
SH2('l50', A(50) - 10, at(50, 0.4), 'house', HO, [0.55, 1.2, 0.95], [-0.1, 0.85, -0.3], 36, [0.5, 1.15, 0.85], [-0.1, 0.85, -0.3], 32, { night: true });
SH2('l51', A(51) - 6, at(51, 0.5), 'hosp', DY, [-0.4, 1.55, 3.4], [0.9, 1.1, -0.1], 42, [-0.35, 1.5, 3.1], [0.9, 1.1, -0.1], 38, { mem: true });
TKC('l51b', at(51, 0.5), 'hosp', DY, 'hrBen', face(HB, DOC), 1, 0.46, 0.4, { deg: 30, mem: true });
SH2('l52', A(52) - 4, Bn(52) + 4, 'talyer', DY, [1.2, 1.5, 1.3], [2.0, 1.1, -0.6], 42, [1.25, 1.45, 1.1], [2.0, 1.1, -0.6], 38, { mem: true });
TKS('l53', A(53) - 4, 'muni', DY, 'hrBen', 205, 0.44, 0.4, { dy: -0.1, mem: true });
TKS('l54', A(54) - 6, 'kbus', ST, 'hrBenT', -100, 0.48, 0.4, { night: true, dy: -0.1, up: -0.12, mem: true });
TKS('l55', A(55) - 8, 'house', HO, 'hrLitoB', 90, 0.46, 0.38, { night: true, dy: -0.1 });
// THE RUN: dawn, the barrio road, Ben's backyard
SH2('r56', A(56) - 18, at(56, 0.6), 'kkalye', DU, [0.7, 1.55, 6.8], [0.2, 1.1, -3.0], 46, [0.7, 1.5, 6.4], [0.2, 1.1, 1.0], 44);
TKS('r56b', at(56, 0.6), 'klaba', DU, 'hrLitoB', -70, 0.7, 0.55, { dy: -0.1, fov: 36 });
TKC('r57', A(57) - 4, 'klaba', DU, 'hrBining', face(BINg, [5.9, 1.9]), 1, 0.48, 0.42, { deg: 30 });
SH2('r57b', at(57, 0.7), A(58) - 2, 'klaba', DU, [2.4, 1.5, 3.4], [-0.3, 0.75, -0.3], 44, [2.1, 1.45, 3.0], [-0.3, 0.75, -0.3], 40);
TKC('r58', A(58) - 2, 'klaba', DU, 'hrBenH', face(BS, LY), 1, 0.44, 0.38, { deg: 30 });
TKC('r59', A(59) - 4, 'klaba', DU, 'hrLitoB', face(LY, BS), -1, 0.44, 0.38, { deg: 30, kicks: [[A(59) + 4, 0.6]] });
TKC('r60', A(60) - 4, 'klaba', DU, 'hrBenH', face(BS, LY), 1, 0.46, 0.4, { deg: 30 });
TKC('r61', A(61) - 4, 'klaba', DU, 'hrLitoB', face([0.4, -0.12], BS), -1, 0.42, 0.36, { deg: 32 });
TKC('r62', A(62) - 4, 'klaba', DU, 'hrBenH', face(BS, [0.4, -0.12]), 1, 0.44, 0.38, { deg: 30 });
TW('r63', A(63) - 6, 'klaba', DU, 'hrBenH', 'hrLitoB', 1, 1.7, 1.5, { fov: 36, dy: -0.3, up: -0.05 });
TW('r63b', at(63, 0.55), 'klaba', DU, 'hrBenH', 'hrLitoB', 1, 1.5, 1.35, { fov: 34, dy: -0.32, up: -0.08 });
TKC('r64', A(64) - 4, 'klaba', DU, 'hrBenH', face(BS, [0.4, -0.12]), 1, 0.46, 0.4, { deg: 30 });
TW('r64b', at(64, 0.6), 'klaba', DU, 'hrBenH', 'hrLitoB', 1, 2.3, 2.0, { fov: 40, dy: -0.2 });
// ONE YEAR LATER: the free school of mechanics
SH2('e65', A(65) - 18, at(65, 0.55), 'talyer', DY, [0.2, 2.1, 6.2], [0.4, 1.4, -1.0], 48, [0.2, 2.0, 5.4], [0.4, 1.4, -1.0], 46);
SH2('e65b', at(65, 0.55), Bn(65) + 4, 'talyer', DY, [-0.15, 1.5, -0.5], [-1.45, 0.85, 1.75], 46, [-0.2, 1.45, -0.35], [-1.45, 0.85, 1.75], 42);
SH2('e66', A(66) - 4, at(66, 0.5), 'talyer', DY, [-0.9, 1.6, 3.1], [-1.45, 1.2, 0.45], 42, [-0.95, 1.55, 2.8], [-1.45, 1.2, 0.45], 38);
TKC('e66b', at(66, 0.5), 'talyer', DY, 'hrBenE', 0, 1, 0.48, 0.42, { deg: 30 });
TKC('e67', A(67) - 4, 'talyer', DY, 'hrBenE', 0, -1, 0.46, 0.4, { deg: 30 });
TKC('e68', A(68) - 6, 'talyer', DY, 'hrCoraE', face([0.25, 1.2], [-1.45, 1.75]), 1, 0.6, 0.5, { deg: 30 });
TW('e69', A(69) - 6, 'talyer', DY, 'hrLitoB', 'hrBenE', 1, 3.3, 2.9, { fov: 42, dy: -0.25 });
TKC('e69b', at(69, 0.55), 'talyer', DY, 'hrLitoB', face(LP2, TBE), -1, 0.46, 0.4, { deg: 32 });
TKC('e70', A(70) - 4, 'talyer', DY, 'hrBenE', face(TBE, LP2), 1, 0.46, 0.4, { deg: 30 });
TKC('e71', A(71) - 4, 'talyer', DY, 'hrLitoB', face(LP2, TBE), -1, 0.44, 0.38, { deg: 30 });
TKS('e72', A(72) - 8, 'talyer', DY, 'hrLitoB', 0, 0.44, 0.36, { dy: -0.12, up: 0.0 });

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
SHOTS.forEach((s) => { if (!s.track && s.cam.length === 2) s.cam[1].f = Math.max(s.cam[1].f, s.b); });

const IR = [6, 12, 17, 22, 27, 33, 41, 45, 56, 65];
export const TRANSITIONS = [...IR.map((n) => [A(n) - 18, 'iris']), [at(36, 0.55), 'iris'], [A(51) - 6, 'iris'], [A(55) - 8, 'iris']].sort((a, b) => a[0] - b[0]);
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (one at a time) =====
export const OVERLAYS = [
  { a: at(5, 0.62) + 6, b: Bn(5) + 6, k: 'kkYear', text: 'HINIRAM KO LANG', sub: 'isang kwento ng Dams Studio', px: 104, y: 330 },
  { a: A(6) - 8, b: at(6, 0.4), k: 'kkYear', text: '2004', y: 230 },
  { a: at(6, 0.55) + 4, b: Bn(6), k: 'name', name: 'LITO', sub: 'ang batang laging may turnilyo', col: '#2f4e7a', y: 1640 },
  { a: A(8) + 4, b: at(8, 0.5), k: 'name', name: 'BEN', sub: 'ang matalik niyang kaibigan', col: '#d8642a', y: 1640 },
  { a: A(12) - 4, b: at(12, 0.5), k: 'chip', text: 'MAKALIPAS ANG 14 NA TAON', col: '#ffd88a', y: 200 },
  { a: at(13, 0.55), b: Bn(13) + 2, k: 'name', name: 'CORA', sub: 'nanay ni Lito, nagtitinda ng suman', col: '#4a8a5a', y: 1640 },
  { a: A(28) - 2, b: Bn(28) + 10, k: 'hrList', title: 'PINAL NA LISTAHAN', sub: 'Mekaniko papuntang Japan', rows: [['Bilang', 'Pangalan', 'Katayuan'], ['1.', 'Benjamin Cruz', 'PUMASA', 'rgba(242,194,48,0.35)']], stamp: 'PINAL' },
  { a: A(41) - 6, b: at(41, 0.45), k: 'chip', text: 'SAMPUNG TAON MAKALIPAS', col: '#ffd88a', y: 200 },
  { a: at(48, 0.32), b: Bn(48) + 6, k: 'hrList', title: 'PADALA MULA JAPAN', sub: 'Para kay: Cora Santiago', band: '#7a1e2e', rowH: 92, rows: [['Hunyo', 'Kay Cora', 'P25,000'], ['Hulyo', 'Kay Cora', 'P25,000'], ['Agosto', 'Kay Cora', 'P25,000'], ['Setyembre', 'Kay Cora', 'P25,000'], ['...', 'buwan-buwan', '10 taon'], ['Nagpadala', 'Benjamin Cruz', '', 'rgba(242,194,48,0.35)']] },
  { a: A(50) - 4, b: at(50, 0.98), k: 'kwNote', lines: ['Pare,', 'Alam kong galit ka.', 'Okay lang.', 'Mas gusto kong galit ka', 'sa akin kaysa malaman', 'mo ito nang ganito.'], sign: '— Ben', bills: false },
  { a: A(65) - 6, b: at(65, 0.4), k: 'chip', text: 'ISANG TAON MAKALIPAS', col: '#ffd88a', y: 200 },
  { a: at(72, 0.88), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const pk = { parol: false, xl: false, noTree: true, door: 1, gate: 0, plates: false, food: false, feast: false };
  const ps = { line: false, bench: false };
  const bg = { smoke: false, grill: true, open: true, jar: true, plate: false, oath: false, gard: false, resto: false, kitJar: false };
  const mv = { pillow: true, bake: true, t1cups: false, t1ens: false };
  const sb = { sun: false, sabay: false, flip: null, spill: false, car: null, stall: false };
  const hookBus = set === 'kbus';
  const busOn = pre('h') ? [0, busZ(f)] : (is('b32') ? [0, 0] : [0, 0]);
  const kk = { bubbles: false, labaNight: false, flood: false, bus: busOn, radiosOn: false, bits: false, pandesal: false, candleLit: false, pansit: false, adobo: false, noteT: false, puddle: false,
    noChair: set === 'house', flat: false, noRinse: set === 'klaba', basket: false, officeNight: false };
  const hr = { talyer: pre('n') || is('y36', 'l52') ? 'lito' : pre('e') ? 'sabay' : 'old', board: set === 'kkalye' && (pre('b') || pre('r')), bike: set === 'klaba' ? (f >= A(61) - 4 ? [-1.15, 0.3, 20] : BIKE) : null, spin: is('r58', 'r57b', 'r60') ? 0.12 : 0.03 };
  if (is('l52')) hr.talyer = 'old';
  let rain = 0, rainX = X[set] || 0, rainZ = 5.3;
  if (hookBus) { rain = 1; rainX = X.kbus - 11.4; rainZ = -2; }
  return { rain, rainX, rainZ, kwDay: false, wind: rain ? 0.4 : 0.1, kw: {}, sb, f, kk, hr,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: 0 },
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : S.light === DU ? 0.9 : 0.5) }; };

// ===== actors =====
// lip-sync: dialogue only (narration and Ben's letter have no mouth)
const SPK = { 1: 'lito', 3: 'lito', 25: 'lito', 28: 'lito', 30: 'lito', 35: 'lito', 44: 'lito', 46: 'lito', 49: 'lito', 59: 'lito', 61: 'lito', 71: 'lito', 72: 'lito',
  2: 'ben', 4: 'ben', 14: 'ben', 19: 'ben', 26: 'ben', 58: 'ben', 60: 'ben', 62: 'ben', 64: 'ben', 67: 'ben', 70: 'ben',
  13: 'cora', 15: 'cora', 34: 'cora', 39: 'cora', 45: 'cora', 47: 'cora', 48: 'cora', 68: 'cora',
  8: 'hrBenK', 9: 'hrLitoK', 11: 'hrBenK', 17: 'hrAgent', 21: 'hrAgent', 29: 'hrAgent', 22: 'hrDoc', 37: 'hrDoc', 43: 'hrBining', 57: 'hrBining' };
const base = (c) => (c.endsWith('K') ? c : c.startsWith('hrLito') ? 'lito' : c.startsWith('hrBen') ? 'ben' : c.startsWith('hrCora') ? 'cora' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'lap', armR: 'lap', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05, !!o.lin); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const hug = (a, b) => { a.armL = a.armR = 'wrap'; b.armL = b.armR = 'wrapLo'; a.hugs = b.c; b.hugs = a.c; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && !o.mute && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];
  const sway = (o, k = 1) => { o.head = [o.head[0], o.head[1] + 3 * k * Math.sin(f * 0.11), o.head[2]]; return o; };
  const tremble = (o, k = 1) => { o.head = [o.head[0] + 1.5 * k * Math.sin(f * 0.9), o.head[1] + 1.2 * k * Math.sin(f * 1.3), o.head[2]]; return o; };
  const work = (o, k = 1) => { const w = f * 0.2 + (o.seed || 0); o.armR = [0.95 + 0.15 * k * Math.sin(w), 0.1, 0.55 + 0.35 * k * Math.sin(w + 1.1)]; o.armL = [0.8 + 0.1 * k * Math.sin(w * 0.7 + 2), 0.12, 0.5 + 0.2 * Math.sin(w * 0.6)]; return o; };

  // ======================= THE TERMINAL =======================
  if (set === 'kbus') { const Bu = at_(X.kbus), dz = busZ(f);
    // Ben's letter (line 54): Ben alone at the bus window at night, the bus still at the platform
    if (is('l54')) { const b = sit('hrBenT', [X.kbus + PB[0], 0, PB[1]], 180, 1.47, { seed: 4, ex: 'cry', armL: 'lap', armR: 'lap', noClip: true, keep: true }); b.head = [0, -30, 0]; tremble(b, 0.5); return done(); }
    const thrown = f >= THR.hit || is('h5b', 'b32') && f > A(32) + 20;
    // Lito: on the platform; tears the half watch off and throws it
    const lp = (is('h4', 'h4b', 'h5', 'h5b') || f >= A(4) - 6) && !is('b32') ? LB : LH;
    const l = stand('hrLitoN', Bu(lp), face(lp, lp === LB ? PB : BH), { seed: 2, ex: 'angry', armL: 'down', armR: 'down' });
    if (lp === LH) look(l, LH, BH, 30); else { l.head = [0, -22, 0]; l.ex = 'angry'; }
    const flyT = (ff) => { const k = win(ff, THR.fly, THR.hit); return Bu([lerp(LH[0] + 0.2, WT[0], k), lerp(LH[1] - 0.15, WT[1], k)], lerp(1.25, 0.02, k * k) + 0.35 * Math.sin(k * Math.PI)); };
    if (pre('h') || is('b32')) {
      const ff = is('b32') ? lerp(THR.lift, THR.hit + 20, win(f, A(32) - 10, Bn(32))) : f;
      if (ff < THR.lift) prop('watchL', 'hrLitoN', 'hand', -1, [0, 0.0, 0.05], { s: 1.6, rx: 1.2 });
      else if (ff < THR.fly) { l.armL = [1.0, 0.1, 1.5]; l.armR = [1.1, 0.1, 1.4]; prop('watchL', 'hrLitoN', 'hand', 1, [0, 0.02, 0.05], { s: 1.6 }); l.ex = 'angry'; }
      else if (ff < THR.hit) { l.armR = [1.5, 0.15, 0.2]; l.lean = 0.2; add({ p: 'watchL', at: flyT(ff), rx: 8 * ff, s: 1.6 }); }
      else { l.armR = 'down'; l.armL = 'down'; add({ p: 'watchL', at: Bu(WT, 0.01), rx: -Math.PI / 2, ry: 40, s: 1.6 }); l.head = [l.head[0], 14, 0]; }
    }
    if (is('b32')) { l.ex = 'angry'; tremble(l, 0.5); const b = stand('hrBenT', Bu(BH), face(BH, LH), { seed: 4, ex: 'sad', armL: 'relax', armR: 'hold' }); prop('caseB', 'hrBenT', 'hand', 1, [0, -0.02, 0.0], { s: 1.0 }); look(b, BH, LH, 30); return done(); }
    // Ben: with his suitcase; walks to the bus door after line 3, then sits by the window
    if (f < BWALK[0]) { const b = stand('hrBenT', Bu(BH), face(BH, LH), { seed: 4, ex: 'sad', armL: 'relax', armR: 'hold' }); prop('caseB', 'hrBenT', 'hand', 1, [0, -0.02, 0.0], { s: 1.0 }); look(b, BH, LH, 30);
      if (is('h1', 'h1b')) b.ex = 'shock'; if (is('h2')) { b.ex = 'sad'; b.armL = 'open'; } if (is('h3', 'h3b')) { b.ex = 'sad'; b.head[1] += 10; } }
    else if (f < BWALK[1]) { walk('hrBenT', BWALK[0], BWALK[1] - 4, [Bu(BH), Bu([0.2, -2.0]), Bu(BDOOR)], { seed: 4, ex: 'sad', armLw: undefined, armRw: 'hold', stride: 0.8 }); prop('caseB', 'hrBenT', 'hand', 1, [0, -0.02, 0.0], { s: 1.0 }); }
    else if (dz > -6) { const b = sit('hrBenT', [X.kbus + PB[0], 0, PB[1] + dz], 180, 1.47, { seed: 4, ex: 'sad', armL: 'lap', armR: 'lap', noClip: true, keep: true }); b.head = [-8, -40, 0]; if (is('h4')) { b.ex = 'cry'; tremble(b, 0.4); } }
    if (pre('h5')) { l.ex = f < at(5, 0.5) ? 'angry' : 'sad'; l.head = [0, -10, 0]; l.ry = face(LB, [0.6, -6]); if (is('h5b')) l.ex = 'sad'; }
    return done(); }

  // ======================= THE BARRIO ROAD =======================
  if (set === 'kkalye') { const K = at_(X.kkalye);
    if (pre('k')) { // 2004: the boys, the old wheel, the watch
      const rolling = is('k6') && f < at(6, 0.5);
      let lk, bk;
      if (rolling) { lk = walk('hrLitoK', A(6) - 30, at(6, 0.5), [K([-0.55, -3.0]), K(KL)], { seed: 6, ex: 'laugh', armLw: undefined, armRw: [1.0, 0.1, 0.4], run: true, stride: 0.75, ry: face(KL, KBn) });
        bk = walk('hrBenK', A(6) - 30, at(6, 0.5), [K([0.25, -3.2]), K(KBn)], { seed: 7, ex: 'laugh', armLw: undefined, armRw: undefined, run: true, stride: 0.75, ry: face(KBn, KL) });
        const w = path(f, A(6) - 30, at(6, 0.5), [K([-0.25, -2.7]), K([-0.2, 1.5])], 0.75); add({ p: 'wheelK', at: [w.x, 0.28, w.z], ry: 90, rx: w.s / 0.26, s: 1.0 }); }
      else { lk = stand('hrLitoK', K(KL), face(KL, KBn), { seed: 6, ex: 'smile' }); bk = stand('hrBenK', K(KBn), face(KBn, KL), { seed: 7, ex: 'smile' }); look(lk, KL, KBn, 30); look(bk, KBn, KL, 30);
        add({ p: 'wheelK', at: K([-0.15, 0.6], 0.28), ry: 90 + 6 * Math.sin(f * 0.05), s: 1.0 }); }
      if (is('k6b')) { lk.ex = 'laugh'; lk.armR = 'hold'; prop('wrenchL', 'hrLitoK', 'hand', 1, [0, 0.03, 0.03], { s: 0.9 }); bk.armR = f % 60 < 30 ? 'point' : 'relax'; bk.ex = 'laugh'; }
      if (is('k7')) { lk.mode = 'kneel'; lk.kneel = 1; lk.lean = 0.25; work(lk); prop('wrenchL', 'hrLitoK', 'hand', 1, [0, 0.03, 0.03], { s: 0.9 }); bk.mode = 'kneel'; bk.kneel = 1; bk.lean = 0.3; bk.armL = 'reach'; bk.armR = [0.95 + 0.2 * Math.sin(f * 0.25), 0.1, 0.4]; lk.head = [0, 28, 0]; bk.head = [0, 28, 0]; lk.ex = 'smile'; bk.ex = 'laugh'; }
      if (is('k8')) { bk.ex = 'laugh'; bk.armR = f < at(8, 0.4) ? 'point' : 'open'; lk.ex = 'smile'; }
      if (is('k9')) { lk.ex = 'laugh'; lk.armR = 'open'; bk.ex = 'laugh'; }
      if (is('k10', 'k10b')) { // the strap split: one half to each
        const give = f > at(10, 0.5); bk.armR = give ? 'offer' : 'hold'; bk.armL = give ? 'relax' : 'hold'; lk.armR = give ? 'offer' : 'relax'; bk.head = [0, 22, 0]; lk.head = [0, 20, 0]; bk.ex = 'smile'; lk.ex = 'shock';
        prop('watchB', 'hrBenK', 'hand', 1, [0, 0.02, 0.05], { s: 1.5 }); prop(give ? 'watchL' : 'watchL2', give ? 'hrLitoK' : 'hrBenK', 'hand', give ? 1 : -1, [0, 0.02, 0.05], { s: 1.5 }); if (give) lk.ex = 'laugh'; }
      if (is('k11')) { bk.armR = 'hold'; lk.armR = 'hold'; prop('watchB', 'hrBenK', 'hand', 1, [0, 0.02, 0.05], { s: 1.5 }); prop('watchL', 'hrLitoK', 'hand', 1, [0, 0.02, 0.05], { s: 1.5 }); bk.ex = f < at(11, 0.5) ? 'smile' : 'laugh'; lk.ex = 'laugh'; }
      return done(); }
    if (pre('b')) { // the notice board: Lito runs to it; the agent
      const run = is('b27') ? walk('hrLito', A(27) - 30, at(27, 0.7), [K([-0.4, 2.0]), K([0.8, -3.0]), K(NB)], { seed: 2, ex: 'smile', armLw: undefined, armRw: undefined, run: true, stride: 1.1, ry: 90 }) : stand('hrLito', K(NB), 90, { seed: 2, ex: 'shock' });
      if (!run.moving) { run.head = [0, -6, 0]; }
      if (is('b28')) { run.ex = f < at(28, 0.5) ? 'shock' : 'angry'; tremble(run, 0.5); }
      if (is('b29', 'b30')) { const a = stand('hrAgent', K(AGn), face(AGn, NB), { seed: 8, ex: 'stern', armL: 'hold', armR: 'relax' }); prop('folder', 'hrAgent', 'hand', -1, [0, 0.02, 0.06], { s: 1.0 }); look(a, AGn, NB, 30); run.ry = face(NB, AGn); look(run, NB, AGn, 30);
        if (is('b29')) { run.ex = 'shock'; a.armR = f % 70 < 35 ? 'open' : 'relax'; } else { run.ex = 'angry'; run.armR = 'open'; run.armL = 'open'; tremble(run, 0.4); a.ex = 'neutral'; } }
      return done(); }
    if (is('r56')) { walk('hrLitoB', A(56) - 30, Bn(56), [K([0.2, -8.5]), K([0.2, 4.5])], { seed: 2, ex: 'cry', armLw: undefined, armRw: undefined, run: true, stride: 1.25, lean: 0.12 }); return done(); }
    return done(); }

  // ======================= THE TALYER =======================
  if (set === 'talyer') { const T = at_(X.talyer);
    if (pre('t') || is('l52')) { // 2018: the two young mechanics at the motorcycle
      const l = stand('hrLito', T(TL), face(TL, [1.7, -1.25]), { seed: 2, ex: 'smile', mode: 'kneel', kneel: 1, lean: 0.2 }); work(l); prop('wrenchL', 'hrLito', 'hand', 1, [0, 0.03, 0.03], { s: 1.0 }); l.head = [0, 18, 0];
      const b = stand('hrBen', T(TB), face(TB, [1.7, -1.25]), { seed: 4, ex: 'smile' }); b.armR = [1.0 + 0.15 * Math.sin(f * 0.22), 0.1, 0.5]; b.armL = 'relax'; prop('wrenchB', 'hrBen', 'hand', 1, [0, 0.03, 0.03], { s: 1.0 }); b.head = [0, 16, 0];
      if (is('l52')) { // the memory under the letter: Ben watches Lito work, says nothing
        b.armR = 'relax'; b.ex = 'sad'; b.ry = face(TB, TL) + 25; look(b, TB, TL, 40); b.head[1] = 10; L.splice(L.findIndex((o) => o.p === 'wrenchB'), 1); return done(); }
      if (is('t13', 't13b', 't14', 't15') || (is('t12b') && false)) {
        const c = is('t13') && f < at(13, 0.45) ? walk('hrCora', A(13) - 40, at(13, 0.45), [T([0.6, 3.8]), T(TC)], { seed: 3, ex: 'smile', armLw: 'hold', armRw: 'hold', stride: 0.7, ry: face(TC, TL) }) : stand('hrCora', T(TC), face(TC, TL), { seed: 3, ex: 'smile', armL: 'hold', armR: 'hold' });
        prop('sumanB', 'hrCora', 'hand', 1, [-0.1, 0.02, 0.1], { s: 0.8 });
        if (!c.moving) look(c, TC, is('t15') ? TB : TL, 40);
        if (is('t13b')) { c.ex = 'laugh'; l.ex = 'laugh'; l.head = [0, -10, 0]; }
        if (is('t14')) { b.ry = face(TB, TC); b.armR = 'open'; b.armL = 'chest'; b.ex = 'laugh'; look(b, TB, TC, 40); l.mode = 'stand'; l.lean = 0; l.armR = 'relax'; l.armL = 'relax'; l.ex = 'smile'; look(l, TL, TC, 30); }
        if (is('t15')) { b.ry = face(TB, TC); c.ex = 'laugh'; b.ex = 'smile'; look(b, TB, TC, 40); l.mode = 'stand'; l.lean = 0; l.armR = 'relax'; l.armL = 'relax'; l.ex = 'smile'; look(l, TL, TC, 30); } }
      if (is('t16', 't16b')) { b.ry = face(TB, TL); l.ry = face(TL, TB); l.mode = 'stand'; l.lean = 0; l.ex = 'shock'; look(l, TL, TB, 30); b.armR = 'offer'; b.ex = 'laugh'; look(b, TB, TL, 40); L.splice(L.findIndex((o) => o.p === 'wrenchB'), 1); prop('letterP', 'hrBen', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 0.9 });
        if (is('t16b')) { l.armR = 'read2'; l.armL = 'read2'; l.ex = f < at(16, 0.8) ? 'shock' : 'laugh'; } }
      return done(); }
    if (is('y36')) { // Lito alone at the motorcycle; the faint
      const fall = ss(win(f, at(36, 0.3), at(36, 0.45)));
      const l = stand('hrLito', T(TL), face(TL, [1.7, -1.25]), { seed: 2, ex: 'neutral', mode: 'kneel', kneel: 1, lean: 0.2 + 0.7 * fall }); work(l, 1 - fall); l.head = [0, 18 + 30 * fall, 18 * fall];
      if (fall > 0.2) { l.ex = 'drowsy'; l.armL = 'chest'; } if (fall > 0.9) { l.ex = 'sleep'; l.armR = 'down'; }
      add({ p: 'wrenchL', at: T([lerp(1.15, 0.85, fall), lerp(-0.8, -0.55, fall)], 0.02), rx: -Math.PI / 2, ry: 30, s: 1.0 }); return done(); }
    if (pre('n')) { // ten years later: Lito's own talyer
      if (is('n42')) { const l = sit('hrLitoB', T([-1.6, 1.75]), 0, 0.44, { seed: 2, ex: 'sad', armL: 'lap', armR: 'lap' }); l.head = [-18 + 6 * Math.sin(f * 0.02), -6, 0]; return done(); }
      const w1 = stand('kkCr1', T([1.15, -0.85]), face([1.15, -0.85], [1.7, -1.25]), { seed: 9, ex: 'neutral', mode: 'kneel', kneel: 1, lean: 0.25 }); work(w1); w1.head = [0, 24, 0];
      const w2 = stand('kkCl3', T([-1.3, -1.6]), 180, { seed: 7, ex: 'neutral' }); w2.armR = [1.0 + 0.1 * Math.sin(f * 0.2), 0.1, 0.6]; w2.armL = [0.9, 0.12, 0.5]; w2.head = [0, 20, 0];
      const lp = [0.6, 0.2];
      const l = is('n41') && f < at(41, 0.45) ? walk('hrLitoB', A(41) - 30, at(41, 0.45), [T([0.4, 3.4]), T(lp)], { seed: 2, ex: 'neutral', armLw: undefined, armRw: 'hold', stride: 0.8, ry: 0 }) : stand('hrLitoB', T(lp), 15, { seed: 2, ex: 'neutral', armL: 'hold', armR: 'relax' });
      prop('folder', 'hrLitoB', 'hand', -1, [0, 0.02, 0.06], { s: 1.0 });
      if (is('n41b')) { l.ex = 'neutral'; l.head = [l.head[0], 4, 0]; }
      if (is('n43', 'n43b', 'n44')) { const bp = [-0.2, 1.1]; const b = is('n43') && f < at(43, 0.3) ? walk('hrBining', A(43) - 40, at(43, 0.3), [T([-1.0, 3.6]), T(bp)], { seed: 5, ex: 'smile', armLw: undefined, armRw: undefined, stride: 0.7, ry: face(bp, lp) }) : stand('hrBining', T(bp), face(bp, lp), { seed: 5, ex: 'smile', armL: 'chest', armR: 'relax' });
        if (!b.moving) look(b, bp, lp, 30); l.ry = face(lp, bp); look(l, lp, bp, 30);
        if (is('n43b')) { b.armR = f % 60 < 30 ? 'open' : 'mouth'; b.ex = 'shock'; l.ex = 'stern'; }
        if (is('n44')) { l.ex = 'stern'; l.head[1] = 12; b.ex = 'sad'; } }
      return done(); }
    if (pre('e')) { // one year later: the free school; Ben teaches by the bench, Lito works, then joins him
      const studs = [['hrStud1', TSTU[0]], ['kkKid', TSTU[1]], ['hrStud2', TSTU[2]]];
      for (const [c, p] of studs) { const o = sit(c, T(p), 180, 0.44, { seed: c.length + p[0] * 3, ex: 'smile', armL: 'lap', armR: 'lap' }); look(o, p, TBE, 40); if ((f + p[0] * 50) % 140 < 40) o.ex = 'laugh'; }
      const s3 = stand('hrStud3', T([-2.35, 0.55]), face([-2.35, 0.55], TBE), { seed: 11, ex: 'smile', armL: 'hold', armR: 'relax' }); look(s3, [-2.35, 0.55], TBE, 30); prop('nbA', 'hrStud3', 'hand', -1, [0, 0.02, 0.05], { s: 1.0 });
      const b = stand('hrBenE', T(TBE), 0, { seed: 4, ex: 'smile', armL: 'relax', armR: 'point' }); b.head = breath(f, 4);
      if ((f % 120) < 60) b.armR = 'open'; prop('wrenchB', 'hrBenE', 'hand', 1, [0, 0.03, 0.03], { s: 1.0 });
      const late = f >= A(68) - 40;
      const l = !late ? stand('hrLitoB', T(TL), face(TL, [1.7, -1.25]), { seed: 2, ex: 'smile', mode: 'kneel', kneel: 1, lean: 0.2 })
        : f < A(69) - 10 ? walk('hrLitoB', A(68) - 40, A(69) - 10, [T([1.05, -0.6]), T([0.3, 0.3]), T(LP2)], { seed: 2, ex: 'smile', stride: 0.75, ry: face(LP2, TBE) }) : stand('hrLitoB', T(LP2), face(LP2, TBE), { seed: 2, ex: 'smile' });
      if (!late) { work(l); l.head = [0, 18, 0]; prop('wrenchL', 'hrLitoB', 'hand', 1, [0, 0.03, 0.03], { s: 1.0 }); } else if (!l.moving) look(l, LP2, TBE, 30);
      if (is('e66', 'e66b', 'e67')) { b.ex = 'laugh'; }
      if (is('e68', 'e67') && f > A(68) - 90) { const cp = [0.25, 1.2]; const c = f < A(68) - 8 ? walk('hrCoraE', A(68) - 90, A(68) - 8, [T([0.4, 3.6]), T(cp)], { seed: 3, ex: 'laugh', armLw: 'hold', armRw: 'hold', stride: 0.65, ry: face(cp, TSTU[1]) }) : stand('hrCoraE', T(cp), face(cp, TSTU[1]), { seed: 3, ex: 'laugh', armL: 'hold', armR: 'hold' });
        prop('sumanE', 'hrCoraE', 'hand', 1, [-0.1, 0.02, 0.1], { s: 0.8 }); for (const o of L) if (o.c && o.c.startsWith('hrStud')) o.ex = 'laugh'; b.ex = 'laugh'; }
      if (f >= A(69) - 10) { b.ry = face(TBE, LP2); look(b, TBE, LP2, 30); b.armR = 'relax'; L.splice(L.findIndex((o) => o.p === 'wrenchB'), 1); }
      if (is('e69', 'e69b')) { l.armR = 'offer'; prop('sbag', 'hrLitoB', 'hand', 1, [0, 0.0, 0.06], { s: 0.9 }); l.ex = 'warm'; b.ex = 'smile'; }
      if (is('e70', 'e71', 'e72')) { b.ex = 'laugh'; l.ex = 'smile'; prop('watchB', 'hrBenE', 'hand', 1, [0, 0.02, 0.05], { s: 1.5 }); prop('watchL', 'hrLitoB', 'hand', 1, [0, 0.02, 0.05], { s: 1.5 }); b.armR = 'offer'; l.armR = 'offer';
        if (is('e72')) { l.ry = 0; l.head = [0, 0, 0]; l.gaze = [0, 0]; l.ex = 'warm'; l.armR = 'relax'; } }
      return done(); }
    return done(); }

  // ======================= THE EXAM ROOM =======================
  if (set === 'muni') { const M = at_(X.muni);
    const a = stand('hrAgent', M(MAG), 0, { seed: 8, ex: 'neutral', armL: 'read2', armR: 'read2' }); prop('letterP', 'hrAgent', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 0.9 }); a.head = [0, 14, 0];
    if (is('b31', 'l53')) { // Ben at the counter with the withdrawal letter (the memory)
      const b = stand('hrBen', M([0.1, 0.0]), 180, { seed: 4, ex: 'sad', armL: 'relax', armR: 'offer' }); look(b, [0.1, 0.0], MAG, 30); a.armL = 'counter'; a.armR = f % 80 < 40 ? 'reach' : 'counter'; a.ex = 'neutral'; look(a, MAG, [0.1, 0.0], 30);
      L.splice(L.findIndex((o) => o.p === 'letterP'), 1); prop('letterB', 'hrBen', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 0.9 }); if (is('l53')) { b.ex = 'cry'; b.head[1] += 10; } return done(); }
    const l = stand('hrLito', M(ML), face(ML, MAG), { seed: 2, ex: 'neutral' }), b = stand('hrBen', M(MB), face(MB, MAG), { seed: 4, ex: 'neutral' }); look(l, ML, MAG, 30); look(b, MB, MAG, 30);
    MX.forEach((p, i) => { const o = stand(['kkCl2', 'kkCr1', 'kkCr3', 'kkTatay'][i], M(p), face(p, MAG), { seed: 12 + i, ex: 'neutral', armL: i % 2 ? 'pocket' : 'relax' }); look(o, p, MAG, 30); if (f > A(17) + 50 && !is('m17')) { o.ex = i % 2 ? 'sad' : 'smile'; look(o, p, ML, 30); } });
    if (is('m17b')) { a.ex = f > at(17, 0.6) ? 'smile' : 'neutral'; }
    if (is('m18')) { l.ex = 'laugh'; l.armL = 'chest'; }
    if (is('m19')) { b.ex = 'laugh'; b.armR = 'chest'; b.ry = face(MB, ML); look(b, MB, ML, 40); l.ex = 'laugh'; look(l, ML, MB, 30); }
    if (is('m20')) { b.x = X.muni + 0.2; l.x = X.muni - 0.2; b.z = l.z = 0.28; b.ry = -90; l.ry = 90; hug(b, l); b.ex = 'laugh'; l.ex = 'laugh'; b.head = [0, 6, 0]; l.head = [0, 6, 0]; }
    if (is('m21')) { a.ex = 'smile'; a.armR = f % 70 < 35 ? 'open' : 'read2'; l.ex = 'smile'; b.ex = 'smile'; }
    return done(); }

  // ======================= THE HEALTH CENTER / THE HOSPITAL =======================
  if (set === 'hosp') { const Ho = at_(X.hosp);
    if (pre('d') || is('l51', 'l51b')) {
      const mem = is('l51', 'l51b');
      const d = stand('hrDoc', Ho(DOC), face(DOC, mem || is('d23', 'd24', 'd24b') ? HB : BEDP), { seed: 5, ex: 'neutral', armL: 'hold', armR: 'relax' }); prop('folder', 'hrDoc', 'hand', -1, [0, 0.02, 0.06], { s: 1.0 });
      if (is('d22', 'd22b')) { const l = sit('hrLito', Ho([BEDP[0] + 0.4, BEDP[1] + 0.25]), 0, 0.62, { seed: 2, ex: 'smile', armL: 'lap', armR: 'lap' }); look(l, [BEDP[0] + 0.4, BEDP[1] + 0.25], DOC, 40);
        const b = stand('hrBen', Ho(HB), face(HB, DOC), { seed: 4, ex: 'neutral' }); look(b, HB, DOC, 30); look(d, DOC, BEDP, 40); if (is('d22b')) { d.armR = 'open'; d.ex = 'stern'; l.ex = 'neutral'; } return done(); }
      if (is('d23') && f < at(23, 0.35)) walk('hrLito', A(23) - 10, at(23, 0.35), [Ho([0.35, -0.2]), Ho([0.45, 1.0]), Ho([0.6, 3.0])], { seed: 2, ex: 'neutral', armLw: undefined, armRw: undefined, stride: 0.8 });
      if (is('d23', 'd24', 'l51', 'l51b')) { const b = stand('hrBen', Ho([1.1, 0.35]), face([1.1, 0.35], DOC), { seed: 4, ex: 'shock' }); look(b, [1.1, 0.35], DOC, 30); d.ry = face(DOC, [1.1, 0.35]); look(d, DOC, [1.1, 0.35], 30); d.armR = f % 90 < 45 ? 'open' : 'relax'; d.ex = 'sad';
        if (f > at(23, 0.6) || is('d24', 'l51', 'l51b')) { b.ex = 'cry'; b.armL = 'mouth'; tremble(b, 0.4); } if (is('l51b')) { b.armL = 'chest'; } return done(); }
      // lines 24-26: Ben comes out to Lito by the door
      const b = is('d24b') && f < at(24, 0.85) ? walk('hrBen', at(24, 0.5) - 10, at(24, 0.85), [Ho([1.1, 0.35]), Ho(HB)], { seed: 4, ex: 'sad', armLw: undefined, armRw: undefined, stride: 0.7, ry: face(HB, HL2) }) : stand('hrBen', Ho(HB), face(HB, HL2), { seed: 4, ex: 'sad' });
      const l = stand('hrLito', Ho(HL2), face(HL2, HB), { seed: 2, ex: 'smile' }); look(l, HL2, HB, 30); if (!b.moving) look(b, HB, HL2, 30);
      if (is('d24b')) { b.armL = f > at(24, 0.7) ? 'wipe' : 'relax'; }
      if (is('d25')) { l.ex = 'shock'; b.ex = 'sad'; }
      if (is('d26')) { b.ex = f < at(26, 0.35) ? 'laugh' : 'smile'; b.armR = f < at(26, 0.35) ? 'wipe' : 'relax'; if (f > at(26, 0.6)) b.armR = 'open'; l.ex = 'laugh'; }
      return done(); }
    // the hospital: Lito in the bed, the doctor, Cora
    const r = sit('hrLitoH', Ho(BEDP), 0, 0.62, { seed: 2, ex: 'sad', armL: 'lap', armR: 'lap', straight: true }); r.head = [-8, 4, 0];
    if (is('y36b')) { r.ex = 'sleep'; r.head = [-14, 10, 6]; return done(); }
    const c = stand('hrCoraH', Ho(HC), -90, { seed: 3, ex: 'sad', armL: 'relax', armR: 'reach' }); look(c, HC, BEDP, 40);
    const d = stand('hrDoc', Ho([1.05, 0.6]), face([1.05, 0.6], BEDP), { seed: 5, ex: 'sad', armL: 'hold', armR: 'relax' }); prop('folder', 'hrDoc', 'hand', -1, [0, 0.02, 0.06], { s: 1.0 }); look(d, [1.05, 0.6], BEDP, 30);
    if (is('y37')) { d.ex = 'stern'; d.armR = 'open'; r.ex = 'shock'; c.armR = 'mouth'; c.ex = 'shock'; }
    if (is('y38')) { r.ex = 'cry'; r.head = [0, 18, 0]; tremble(r, 0.4); c.ex = 'sad'; }
    if (is('y39')) { L.splice(L.indexOf(d), 1); L.splice(L.findIndex((o) => o.p === 'folder'), 1); c.ex = f < at(39, 0.5) ? 'smile' : 'sad'; c.armR = 'reach'; c.head[1] -= 4; r.ex = 'sad'; look(r, BEDP, HC, 40); }
    if (is('y40')) { L.splice(L.indexOf(d), 1); L.splice(L.findIndex((o) => o.p === 'folder'), 1); r.ex = f < at(40, 0.5) ? 'smile' : 'warm'; look(r, BEDP, HC, 40); c.ex = 'smile'; c.armL = 'chest'; }
    return done(); }

  // ======================= CORA'S HOUSE =======================
  if (set === 'house') { const Hh = at_(X.house);
    if (pre('y')) { // the letters: Lito at the table, the box, Cora
      const l = sit('hrLito', Hh(SB), 90, 0.45, { seed: 2, ex: 'stern', armL: 'counter', armR: 'counter' }); add({ p: 'shoeL', at: Hh(BOX, 0.745), ry: 10, s: 1.0 });
      const toss = (f % 150) / 150; if (is('y33', 'y33b') && toss < 0.35) { l.armR = 'offer'; prop('envL', 'hrLito', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 }); }
      l.head = [0, 14, 0];
      const c = stand('hrCora', Hh(CH), face(CH, SB), { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }); look(c, CH, SB, 30);
      if (is('y33')) L.splice(L.indexOf(c), 1);
      if (is('y34')) { c.armR = 'offer'; prop('envL2', 'hrCora', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 }); c.ex = 'sad'; }
      if (is('y35')) { l.ex = 'angry'; look(l, SB, CH, 30); c.ex = 'sad'; }
      return done(); }
    // ten years later: old Cora, the box of letters and slips; then Lito alone reading
    const c = sit('hrCoraO', Hh(BEN_), 90, 0.47, { seed: 3, ex: 'sad', armL: 'lap', armR: 'lap' }); look(c, BEN_, SB, 40);
    const l = sit('hrLitoB', Hh(SB), -90, 0.45, { seed: 2, ex: 'neutral', armL: 'lap', armR: 'lap' }); look(l, SB, BEN_, 40);
    if (pre('x')) { add({ p: 'shoeL', at: is('x45', 'x45b') ? Hh([-0.55, 0.12], 0.47) : Hh(BOX, 0.745), ry: 10, s: 1.0 });
      if (is('x45b')) { c.armR = 'reach'; c.ex = 'sad'; tremble(c, 0.4); }
      if (is('x46')) { l.ex = 'shock'; }
      if (is('x47')) { c.ex = 'cry'; c.armL = 'chest'; tremble(c, 0.5); }
      if (is('x48')) { l.ry = 90; l.armL = 'read2'; l.armR = 'read2'; prop('rcpt', 'hrLitoB', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 1.2 }); l.head = [0, 22, 0]; l.ex = 'shock'; }
      if (is('x48b')) { c.ex = 'cry'; c.armL = 'chest'; c.armR = 'relax'; tremble(c, 0.5); }
      if (is('x49')) { l.ex = 'shock'; l.armL = 'mouth'; tremble(l, 0.6); }
      return done(); }
    // the letter (50) and the tears (55): Lito alone at the table, Cora asleep on the bench
    l.ry = 90; l.armL = 'read2'; l.armR = 'read2'; prop('letterB', 'hrLitoB', 'hand', 1, [0, 0.03, 0.08], { rx: -1.1, s: 1.0 }); l.head = [0, 24, 0]; l.ex = 'sad'; add({ p: 'shoeL', at: Hh(BOX, 0.745), ry: 10, s: 1.0 });
    c.ex = 'sleep'; c.head = [0, 18, 10];
    if (is('l55')) { l.ex = 'cry'; tremble(l, 0.6); if (f > at(55, 0.5)) { l.armL = 'mouth'; } }
    return done(); }

  // ======================= BEN'S BACKYARD =======================
  if (set === 'klaba') { const B = at_(X.klaba);
    const b = sit('hrBenH', B(BS), 0, 0.3, { seed: 4, ex: 'neutral', armL: 'lap', armR: 'lap' }); b.head = [0, 22, 0];
    const spin = (f % 90) < 60; b.armR = spin ? [1.05 + 0.15 * Math.sin(f * 0.2), 0.1, 0.9 + 0.3 * Math.sin(f * 0.2)] : 'reach'; b.lean = 0.2;
    if (is('r56b', 'r57')) { const g = stand('hrBining', B(BINg), face(BINg, [5.9, 1.9]), { seed: 5, ex: 'sad', armL: 'chest', armR: 'relax' }); look(g, BINg, [5.9, 1.9], 30);
      const l = is('r56b') ? walk('hrLitoB', at(56, 0.6) - 10, Bn(56) - 4, [B([8.5, 3.0]), B([5.9, 1.9])], { seed: 2, ex: 'cry', armLw: undefined, armRw: undefined, run: true, stride: 1.1, ry: face([5.9, 1.9], BINg) }) : stand('hrLitoB', B([5.9, 1.9]), face([5.9, 1.9], BINg), { seed: 2, ex: 'sad' });
      if (!l.moving) look(l, [5.9, 1.9], BINg, 30); if (is('r57')) { g.armR = f % 80 < 40 ? 'point' : 'relax'; l.ex = 'shock'; } return done(); }
    // Lito comes in from the gate; the talk; he kneels; the watch halves; the hug
    const lIn = is('r57b') && f < A(58) - 4;
    const l = lIn ? walk('hrLitoB', at(57, 0.7), A(58) - 6, [B([5.9, 1.9]), B([2.4, 1.4]), B(LY)], { seed: 2, ex: 'cry', armLw: undefined, armRw: undefined, stride: 0.8, ry: face(LY, BS) }) : stand('hrLitoB', B(f >= A(61) - 4 ? [0.4, -0.12] : LY), face(f >= A(61) - 4 ? [0.4, -0.12] : LY, BS), { seed: 2, ex: 'cry' });
    if (!l.moving) look(l, f >= A(61) - 4 ? [0.4, -0.12] : LY, BS, 40);
    if (is('r58')) { b.ex = 'shock'; b.armR = 'relax'; look(b, BS, LY, 40); b.lean = 0; }
    if (is('r59')) { l.ex = 'cry'; l.armL = 'open'; l.armR = 'open'; tremble(l, 0.5); b.ex = 'sad'; b.armR = 'relax'; look(b, BS, LY, 40); b.lean = 0; }
    if (is('r60')) { b.ex = f < at(60, 0.5) ? 'sad' : 'smile'; b.armR = 'relax'; look(b, BS, LY, 40); b.lean = 0; l.ex = 'cry'; }
    if (is('r61', 'r62', 'r63', 'r63b', 'r64', 'r64b')) { l.mode = 'kneel'; l.kneel = ss(win(f, A(61) - 4, A(61) + 14)); l.lean = 0.1; b.armR = 'relax'; b.lean = 0.05; b.head = headTo(BS, 0, [0.4, -0.12], f, 4, 40); b.head[1] = 12; }
    if (is('r61')) { l.ex = 'cry'; tremble(l, 0.6); l.armL = 'relax'; l.armR = 'relax'; b.ex = 'sad'; }
    if (is('r62')) { b.ex = 'warm'; b.armR = 'reach'; l.ex = 'cry'; }
    if (is('r63', 'r63b', 'r64', 'r64b')) { // the two halves held together
      const join = f > at(63, 0.55); b.armR = 'offer'; l.armR = 'offer'; prop('watchB', 'hrBenH', 'hand', 1, [0, 0.02, 0.05], { s: 1.5 }); prop('watchL', 'hrLitoB', 'hand', 1, [0, 0.02, 0.05], { s: 1.5 });
      b.ex = join ? 'smile' : 'moved'; l.ex = join ? 'moved' : 'cry'; }
    if (is('r64')) { b.ex = 'laugh'; l.ex = 'moved'; }
    if (is('r64b') && f > Bn(64)) { b.armR = 'relax'; l.armR = 'wrap'; l.armL = 'wrap'; l.hugs = 'hrBenH'; b.ex = 'cry'; l.ex = 'cry'; L.splice(L.findIndex((o) => o.p === 'watchB'), 1); L.splice(L.findIndex((o) => o.p === 'watchL'), 1); }
    return done(); }
  return done();
};
