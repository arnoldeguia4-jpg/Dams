// "Sabay Tayong Uuwi": shots, cameras, actors and overlays keyed to timing.js (30 fps). Part 1: MIGUEL narrates; Part 2: ANA answers.
// Sets: pant (the fishing pier, the sea, the road), house (Miguel's house), hosp (the hospital room in Manila), cls (Ana's classroom).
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
const SH2 = (id, a, b, set, light, p0, l0, v0, p1, l1, v1, o = {}) => { const T = at3(X[set]); SH(id, a, set, light, [C(a, T(p0), T(l0), v0), C(b, T(p1 || p0), T(l1 || l0), v1 || v0)], o); };

// ===== places (local [x, z] in each set) =====
// pant: the bench at the end of the pier (seat 0.45, faces -z); the base of the pier; the puto stall; the road (z 9)
const BS = 0.45, BM = [-0.4, -8.9], BA = [0.4, -8.9], BC = [0.0, -8.9], BAo = [0.25, -8.9];
const PA = [0, 1.35], PM = [0, 0.4];           // the farewell: Ana (faces -z), Miguel (faces +z)
const SA = [2.7, 3.8], SC = [2.7, 4.85];      // behind the stall (faces +z), the customer (faces -z)
const FALL = [-0.3, 4.85];                     // where Miguel slips
const HA = [0, 1.02], HMg = [0, 0.6];          // the dawn hug
const NM = [-0.45, 1.9], NN = [0.45, 1.9];     // Miguel and Nora at the base of the pier
const XA = [0.0, -8.15], XM = [0.9, -8.15], MX = [0.95, -8.2];  // 2026: both standing behind the bench; Miguel arriving
const YA = [0.6, -0.55], YM = [0.6, -1.45];    // beside the SABAY
const CAR = [2.6, 9.0], RC = [2.65, 7.85], AC = [1.75, 7.72];
const NW = [0.9, -1.2], KW = [0.5, -1.0];      // Nora and her son wave from the pier
// house: Miguel's stool (faces +x), Nora's stool (faces -x), Nora standing at the door side, Ana listening at the open front
const HM = [-0.1, -0.3], HN = [1.3, -0.3], NS = [1.75, 0.5], AH = [1.2, 1.95];
// hosp: the bed (sitting up, straight legs, seat 0.62); beside the bed; 2026 Miguel and Rafael in front of the bed
const BEDP = [-0.4, -0.72], RH = [1.12, -0.3], MO = [0.95, 1.15], RO = [-0.2, 1.15];
// the boat: offsets of the SABAY (from its berth at pant (2.95, 0)) and its seats (local z ±0.6, floor y -0.305, seat 0.375)
const BOAT = (f) => { if (f < A(75) - 18) return [0, 0, 0]; const k = ss(win(f, A(75) - 6, Bn(75))); if (f <= Bn(79) + 6) return [4 * k, -11 * k, -20 * k];
  const k2 = win(f, Bn(79) + 6, TT); return [4 + 2 * k2, -11 - 6 * k2, -20]; };
const inBoat = (f, lx, lz) => { const [ox, oz, ry] = BOAT(f), r = ry / D; return [X.pant + 2.95 + ox + lx * Math.cos(r) + lz * Math.sin(r), -0.305, oz - lx * Math.sin(r) + lz * Math.cos(r)]; };
const fA = (a, b) => face(a, b);
const fAH = face(AH, [0.6, -0.3]), fRH = face(RH, BEDP), fNS = face(NS, HM), fMX = face(MX, BAo), fNW = face(NW, [6.95, -11]);
const DY = 'day', NT = 'night', HO = 'home', DU = 'dusk', DW = 'dawn', ST = 'storm', HP = 'hosp';

// ===== shots =====
// PART 1. HOOK: 2026, Miguel at the base of the pier at sunset, the kabibe in his hand; a woman at the far end
TKS('p1', 0, 'pant', DU, 'sbMigO', 180, 0.6, 0.46, { fov: 33, dy: -0.14 });
SH2('p2', A(2) - 4, at(2, 0.55), 'pant', DU, [3.2, 1.2, -7.2], [-0.3, 0.8, -8.4], 46, [3.0, 1.15, -7.5], [-0.3, 0.8, -8.5], 42);
TKC('p2b', at(2, 0.55), 'pant', DU, 'sbMigO', 180, 1, 0.5, 0.42, { deg: 24 });
// ANG UNANG KITA (2006, morning)
SH2('a3', A(3) - 18, Bn(3) + 4, 'pant', DY, [4.6, 1.9, 8.8], [0.5, 1.0, 2.6], 52, [4.2, 1.8, 8.3], [0.5, 1.0, 2.8], 48);
SH2('a4', A(4) - 4, Bn(4) + 4, 'pant', DY, [1.6, 1.45, 7.9], [-0.3, 0.8, 4.4], 46, [1.4, 1.3, 7.4], [-0.3, 0.65, 4.8], 44);
TKC('a5', A(5) - 4, 'pant', DY, 'sbAnaY', 0, -1, 0.5, 0.44, { deg: 34 });
SH2('a6', A(6) - 4, at(6, 0.55), 'pant', DY, [1.2, 1.5, 8.5], [1.1, 1.1, 5.1], 44, [1.15, 1.45, 8.1], [1.0, 1.15, 5.1], 40);
SH2('a6b', at(6, 0.55), Bn(6) + 4, 'pant', DY, [6.1, 1.55, 4.4], [2.7, 1.2, 4.33], 44, [5.9, 1.5, 4.4], [2.7, 1.2, 4.33], 41);
// ANG PANGAKO (sunset, the bench at the end of the pier)
SH2('b7', A(7) - 18, Bn(7) + 4, 'pant', DU, [-1.7, 1.05, -11.4], [0, 0.85, -8.9], 46, [-1.35, 1.0, -11.0], [0, 0.85, -8.9], 40);
TKC('b8', A(8) - 4, 'pant', DU, 'sbAnaY', 180, 1, 0.5, 0.44, { deg: 34 });
TKC('b9', A(9) - 4, 'pant', DU, 'sbMigY', 180, -1, 0.5, 0.44, { deg: 34 });
TKC('b10', A(10) - 4, 'pant', DU, 'sbAnaY', 180, 1, 0.48, 0.42, { deg: 30 });
SH2('b10b', at(10, 0.6), Bn(10) + 4, 'pant', DU, [0, 1.05, -12.5], [0, 0.85, -8.9], 40, [0, 1.02, -12.2], [0, 0.85, -8.9], 38);
// ANG BAGYO (night storm at sea, then dawn at the pier)
SH2('c11', A(11) - 18, Bn(11) + 4, 'pant', ST, [-10.6, 0.35, -21.6], [-12.6, -0.2, -24.6], 46, [-10.9, 0.3, -22.1], [-12.6, -0.2, -24.6], 42, { night: true });
SH2('c12', A(12) - 4, Bn(12) + 4, 'pant', DW, [1.7, 1.5, 3.7], [0, 1.0, -1.6], 48, [1.5, 1.45, 3.4], [0, 1.05, -0.6], 44);
TKC('c13', A(13) - 4, 'pant', DW, 'sbAnaY', 180, -1, 0.52, 0.46, { deg: 36 });
SH2('c14', A(14) - 4, Bn(14) + 4, 'pant', DW, [2.7, 1.45, 0.4], [0, 1.15, 0.8], 44, [2.45, 1.4, 0.6], [0, 1.15, 0.8], 40);
// ANG PLANO (Miguel's house at night, the savings tin)
SH2('h15', A(15) - 18, Bn(15) + 4, 'house', HO, [1.1, 1.5, 2.5], [0.2, 0.9, -0.4], 50, [0.9, 1.45, 2.15], [0.2, 0.9, -0.4], 46, { night: true });
TKC('h16', A(16) - 4, 'house', HO, 'sbNoraY', -90, 1, 0.5, 0.44, { deg: 30, night: true });
TKC('h17', A(17) - 4, 'house', HO, 'sbMigH', 90, -1, 0.5, 0.44, { deg: 34, night: true });
// ANG PAGBABAGO (Ana thin and quiet; the white car; Nora worried)
SH2('d18', A(18) - 18, Bn(18) + 4, 'pant', DY, [3.6, 1.5, 10.7], [-1.5, 1.05, 8.4], 46, [3.4, 1.45, 10.4], [0.5, 1.05, 8.4], 44);
SH2('d19', A(19) - 4, Bn(19) + 4, 'pant', DY, [1.5, 1.55, 4.3], [1.6, 1.2, 7.9], 44, [1.6, 1.5, 4.6], [1.8, 1.2, 7.9], 40);
TKC('d20', A(20) - 4, 'pant', DY, 'sbNoraY', -90, 1, 0.5, 0.44, { deg: 42 });
TKC('d21', A(21) - 4, 'pant', DY, 'sbMigY', 90, -1, 0.5, 0.44, { deg: 42 });
// ANG PAALAM (sunset, the base of the pier, the white car waiting on the road)
SH2('e22', A(22) - 18, Bn(22) + 4, 'pant', DU, [2.5, 1.5, -1.9], [0, 1.1, 0.9], 48, [2.25, 1.45, -1.5], [0, 1.1, 0.9], 44);
TKC('e23', A(23) - 4, 'pant', DU, 'sbAnaS', 180, -1, 0.5, 0.44, { deg: 36 });
TKC('e24', A(24) - 4, 'pant', DU, 'sbMigY', 0, 1, 0.5, 0.44, { deg: 36 });
TKC('e25', A(25) - 4, 'pant', DU, 'sbAnaS', 180, -1, 0.48, 0.42, { deg: 32 });
TKC('e26', A(26) - 4, 'pant', DU, 'sbMigY', 0, 1, 0.48, 0.42, { deg: 32 });
TKC('e27', A(27) - 4, 'pant', DU, 'sbAnaS', 180, -1, 0.42, 0.36, { deg: 28 });
SH2('e28', A(28) - 4, at(28, 0.6), 'pant', DU, [2.0, 1.55, 1.8], [0, 1.1, 0.4], 46, [1.85, 1.5, 1.6], [0, 1.15, 0.4], 42);
SH2('e28b', at(28, 0.6), Bn(28) + 4, 'pant', DU, [-3.4, 1.55, 6.4], [0.3, 1.0, 1.6], 44, [-3.2, 1.5, 6.0], [0.2, 1.05, 1.0], 40);
// ANG GALIT (drunk at home; the business; Nora; twenty years with the kabibe)
SH2('g29', A(29) - 18, Bn(29) + 4, 'house', HO, [1.3, 1.4, 1.95], [0.1, 0.9, -0.3], 46, [1.1, 1.35, 1.6], [0.1, 0.9, -0.3], 42, { night: true });
SH2('g30', A(30) - 4, Bn(30) + 4, 'pant', DY, [3.8, 1.8, 7.5], [0, 0.9, 0.5], 50, [3.4, 1.7, 7.0], [0, 0.9, -1.0], 48);
TKC('g31', A(31) - 4, 'pant', DY, 'sbNoraO', -90, 1, 0.5, 0.44, { deg: 42 });
TKS('g32', A(32) - 4, 'pant', DU, 'sbMigO', 180, 0.56, 0.46, { fov: 33, dy: -0.16 });
// ANG ORAS NG KATOTOHANAN (2026, the hospital in Manila)
SH2('o33', A(33) - 18, Bn(33) + 4, 'hosp', HP, [0.3, 1.55, 5.3], [0.3, 1.2, 1.1], 50, [0.3, 1.5, 5.0], [0.35, 1.2, 1.1], 48);
TKC('o34', A(34) - 4, 'hosp', HP, 'sbMigO', -90, 1, 0.5, 0.44, { deg: 38 });
TKC('o35', A(35) - 4, 'hosp', HP, 'sbRafO', 90, -1, 0.5, 0.44, { deg: 38 });
TKC('o36', A(36) - 4, 'hosp', HP, 'sbMigO', -90, 1, 0.48, 0.42, { deg: 38 });
TKC('o37', A(37) - 4, 'hosp', HP, 'sbRafO', 90, -1, 0.48, 0.42, { deg: 36 });
TKC('o38', A(38) - 4, 'hosp', HP, 'sbRafO', 90, -1, 0.46, 0.4, { deg: 34 });
TKC('o38b', at(38, 0.72), 'hosp', HP, 'sbMigO', -90, 1, 0.44, 0.38, { deg: 30 });
// PART 2. ANG RESETA (2006, the hospital: the results)
SH2('r39', A(39) - 50, Bn(39) + 4, 'hosp', HP, [0.0, 1.5, 2.7], [0.3, 1.05, -0.5], 54, [0.0, 1.48, 2.45], [0.3, 1.05, -0.5], 50);
TKS('r40', A(40) - 4, 'hosp', HP, 'sbAnaS', 0, 0.5, 0.42, { fov: 33, dy: -0.14 });
TKC('r41', A(41) - 4, 'hosp', HP, 'sbRafY', fRH, 1, 0.5, 0.44, { deg: 30 });
TKC('r42', A(42) - 4, 'hosp', HP, 'sbAnaS', 0, 1, 0.48, 0.42, { deg: 30 });
// ANG LATA (Ana outside Miguel's house at night, listening)
SH2('l43', A(43) - 18, Bn(43) + 4, 'house', HO, [2.0, 1.5, 0.25], [1.2, 1.25, 1.95], 44, [1.95, 1.48, 0.4], [1.2, 1.25, 1.95], 40, { night: true });
TKC('l44', A(44) - 4, 'house', HO, 'sbMigH', 90, -1, 0.5, 0.44, { deg: 32, night: true });
TKS('l45', A(45) - 4, 'house', HO, 'sbAnaS', fAH, 0.5, 0.42, { fov: 33, dy: -0.12, night: true });
// ANG PAALAM, MULA SA KABILANG PANIG (sunset, the same place, Ana's side)
TKS('m46', A(46) - 18, 'pant', DU, 'sbAnaS', 180, 0.6, 0.5, { fov: 33, dy: -0.14 });
SH2('m47', A(47) - 4, Bn(47) + 4, 'pant', DU, [0.6, 1.6, -1.2], [0, 1.35, 1.35], 36, [0.55, 1.58, -1.0], [0, 1.38, 1.35], 32);
TKC('m48', A(48) - 4, 'pant', DU, 'sbAnaS', 180, -1, 0.42, 0.36, { deg: 28 });
SH2('m49', A(49) - 4, Bn(49) + 4, 'pant', DU, [1.4, 1.5, 6.6], [0.6, 1.2, 3.0], 46, [1.35, 1.5, 6.4], [1.2, 1.2, 4.6], 44);
SH2('m50', A(50) - 4, Bn(50) + 4, 'pant', DU, [-0.5, 1.55, 6.1], [2.1, 1.25, 7.8], 44, [-0.3, 1.5, 6.3], [2.1, 1.25, 7.8], 40);
// ANG OPERASYON
SH2('s51', A(51) - 18, Bn(51) + 4, 'hosp', HP, [0.05, 1.5, 2.7], [0.3, 1.0, -0.5], 54, [0.05, 1.48, 2.45], [0.3, 1.0, -0.5], 50);
TKS('s52', A(52) - 4, 'hosp', HP, 'sbAnaH', 0, 0.5, 0.44, { fov: 33, dy: -0.14 });
TKC('s53', A(53) - 4, 'hosp', HP, 'sbRafY', fRH, 1, 0.5, 0.44, { deg: 30 });
TKS('s53b', at(53, 0.6), 'hosp', HP, 'sbAnaH', 0, 0.48, 0.42, { fov: 33, dy: -0.14 });
SH2('s54', A(54) - 4, Bn(54) + 4, 'cls', DY, [1.5, 1.5, 1.7], [0, 1.15, -1.4], 48, [1.3, 1.45, 1.3], [0, 1.2, -1.4], 44);
// ANG HULING PAGDALAW (five years later: Ana sees Miguel with Nora and her son)
SH2('v55', A(55) - 18, Bn(55) + 4, 'pant', DY, [2.7, 1.5, 10.5], [-2.2, 1.1, 8.4], 46, [2.5, 1.45, 10.3], [-1.2, 1.1, 8.3], 44);
SH2('v56', A(56) - 4, at(56, 0.6), 'pant', DY, [-1.3, 1.6, 7.4], [-0.1, 1.0, 2.2], 34, [-1.25, 1.58, 7.1], [-0.1, 1.0, 2.2], 30);
TKS('v56b', at(56, 0.6), 'pant', DY, 'sbAnaO', 180, 0.5, 0.44, { fov: 33, dy: -0.12 });
SH2('v57', A(57) - 4, Bn(57) + 4, 'pant', DY, [-9.2, 1.5, 10.6], [-2.6, 1.1, 8.2], 44, [-9.0, 1.48, 10.4], [-4.6, 1.1, 8.3], 42);
TKS('v58', A(58) - 4, 'pant', DU, 'sbAnaO', 180, 0.58, 0.48, { fov: 33, dy: -0.16 });
// ANG PANTALAN (2026, December, five in the afternoon)
SH2('x59', A(59) - 18, Bn(59) + 4, 'pant', DU, [2.2, 1.3, -11.3], [0.35, 0.95, -8.5], 54, [2.05, 1.28, -11.1], [0.4, 0.95, -8.6], 50);
TKC('x60', A(60) - 4, 'pant', DU, 'sbMigO', fMX, 1, 0.5, 0.44, { deg: 26 });
TKC('x61', A(61) - 4, 'pant', DU, 'sbAnaO', 90, 1, 0.5, 0.44, { deg: 42 });
TKC('x62', A(62) - 4, 'pant', DU, 'sbMigO', -90, -1, 0.5, 0.44, { deg: 42 });
TKC('x63', A(63) - 4, 'pant', DU, 'sbAnaO', 90, 1, 0.46, 0.4, { deg: 38 });
TKC('x64', A(64) - 4, 'pant', DU, 'sbMigO', -90, -1, 0.48, 0.42, { deg: 40 });
TKC('x65', A(65) - 4, 'pant', DU, 'sbAnaO', 90, 1, 0.48, 0.42, { deg: 40 });
TKC('x66', A(66) - 4, 'pant', DU, 'sbMigO', -90, -1, 0.44, 0.38, { deg: 36 });
// ANG KABIBE
SH2('k67', A(67) - 18, Bn(67) + 4, 'pant', DU, [0.45, 1.45, -4.6], [0.45, 1.2, -8.15], 40, [0.45, 1.45, -4.9], [0.45, 1.22, -8.15], 38);
TKC('k68', A(68) - 4, 'pant', DU, 'sbMigO', -90, -1, 0.48, 0.42, { deg: 40 });
SH2('k69', A(69) - 4, Bn(69) + 4, 'pant', DU, [0.45, 1.5, -4.8], [0.45, 1.35, -8.15], 36, [0.45, 1.5, -5.0], [0.45, 1.38, -8.15], 34);
TKC('k70', A(70) - 4, 'pant', DU, 'sbMigO', -90, -1, 0.48, 0.42, { deg: 40 });
// ANG BANGKA: the SABAY at its berth
SH2('y71', A(71) - 18, at(71, 0.55), 'pant', DU, [-0.5, 1.6, 0.0], [2.58, -0.12, 0.0], 48, [-0.4, 1.5, 0.0], [2.58, -0.12, 0.0], 44);
SH2('y71b', at(71, 0.55), Bn(71) + 4, 'pant', DU, [3.6, 1.35, -1.0], [0.6, 1.25, -1.0], 44, [3.5, 1.33, -1.0], [0.6, 1.28, -1.0], 41);
TKC('y72', A(72) - 4, 'pant', DU, 'sbMigO', 30, -1, 0.5, 0.44, { deg: 26 });
TKC('y73', A(73) - 4, 'pant', DU, 'sbAnaO', 150, 1, 0.48, 0.42, { deg: 26 });
TKC('y74', A(74) - 4, 'pant', DU, 'sbMigO', 30, -1, 0.48, 0.42, { deg: 26 });
// WAKAS: out to sea in the SABAY; Nora and her son wave from the pier
SH2('w75', A(75) - 18, Bn(75) + 4, 'pant', DU, [0.5, 2.0, 2.6], [4.5, 0.0, -7.5], 46, [0.6, 2.1, 2.2], [6.5, 0.0, -10.5], 42);
SH2('w76', A(76) - 4, Bn(76) + 4, 'pant', DU, [10.9, 1.1, -9.6], [6.95, 0.35, -11.0], 42, [10.7, 1.05, -9.65], [6.95, 0.38, -11.0], 40);
TKC('w77', A(77) - 4, 'pant', DU, 'sbNoraO', fNW, -1, 0.5, 0.44, { deg: 30 });
TKC('w78', A(78) - 4, 'pant', DU, 'sbMigO', 160, 1, 0.48, 0.42, { deg: 30 });
TKC('w79', A(79) - 4, 'pant', DU, 'sbAnaO', -20, -1, 0.48, 0.42, { deg: 30 });
SH2('w80', Bn(79) + 6, TT, 'pant', DU, [6.0, 2.2, -1.5], [7.8, 0.4, -18.0], 48, [5.8, 2.7, -0.5], [8.2, 0.6, -20.0], 50);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
SHOTS.forEach((s) => { if (!s.track && s.cam.length === 2) s.cam[1].f = Math.max(s.cam[1].f, s.b); });

const IR = [3, 7, 11, 15, 18, 22, 29, 33, 43, 46, 51, 55, 59, 67, 71, 75];
export const TRANSITIONS = [...IR.map((n) => [A(n) - 18, 'iris']), [A(39) - 50, 'iris']].sort((a, b) => a[0] - b[0]);
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (one at a time) =====
export const OVERLAYS = [
  { a: 8, b: at(1, 0.95), k: 'chip', text: 'PART 1: ANG KWENTO NI MIGUEL', col: '#ffd88a', y: 200 },
  { a: A(3) - 8, b: at(3, 0.3), k: 'chip', text: '2006', col: '#ffd88a', y: 200 },
  { a: at(3, 0.33), b: at(3, 0.64), k: 'name', name: 'MIGUEL', sub: 'bagong mangingisda', col: '#2a6a9a', y: 1640 },
  { a: at(3, 0.67), b: Bn(3) + 4, k: 'name', name: 'ANA', sub: 'tindera ng puto', col: '#d8604e', y: 1640 },
  { a: A(16) + 4, b: Bn(16), k: 'name', name: 'NORA', sub: 'bunsong kapatid ni Miguel', col: '#2a9a7a', y: 1640 },
  { a: at(19, 0.45), b: Bn(19), k: 'name', name: 'DR. RAFAEL', sub: 'doktor mula sa Maynila', col: '#3a4a6a', y: 1640 },
  { a: A(30) + 4, b: at(30, 0.55), k: 'chip', text: 'MAKALIPAS ANG SAMPUNG TAON', col: '#ffd88a', y: 200 },
  { a: A(33) - 4, b: at(33, 0.6), k: 'chip', text: '2026', col: '#ffd88a', y: 200 },
  { a: A(39) - 38, b: at(39, 0.55), k: 'chip', text: 'PART 2: ANG SAGOT NI ANA', col: '#ffb8c8', y: 200 },
  { a: at(39, 0.6), b: Bn(39) + 4, k: 'chip', text: '2006', col: '#ffd88a', y: 200 },
  { a: A(55) + 4, b: at(55, 0.85), k: 'chip', text: 'MAKALIPAS ANG LIMANG TAON', col: '#ffd88a', y: 200 },
  { a: A(59) - 4, b: at(59, 0.85), k: 'chip', text: 'DISYEMBRE 2026, ALAS-SINGKO', col: '#ffd88a', y: 200 },
  { a: at(79, 0.6), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];
// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const pk = { parol: false, xl: false, noTree: true, door: 1, gate: 0, plates: false, food: false, feast: false };
  const ps = { line: false, bench: false };
  const bg = { smoke: false, grill: true, open: true, jar: true, plate: false, oath: false, gard: false, resto: false, kitJar: false };
  const mv = { pillow: true, bake: true, t1cups: false, t1ens: false };
  // the pier: sun at dusk, the SABAY from line 71, the flipped boat in the storm, the white car, the spilled basin
  const sb = { sun: S.light === DU, sabay: f >= A(71) - 18, flip: is('c11') ? [-14, -26] : null, spill: is('a4') && f > at(4, 0.42) || is('a5', 'a6'), car: null, stall: !pre('x') && !pre('k') && !pre('y') && !pre('w') };
  if (sb.sabay) { const b = BOAT(f); sb.sabayMove = b; }
  if (is('d19')) sb.car = [CAR[0], CAR[1], 0];
  if (is('e22', 'e23', 'e24', 'e25', 'e26', 'e27', 'm46', 'm47', 'm48', 'm49', 'm50')) sb.car = [CAR[0], CAR[1], 0];
  if (is('e28', 'e28b')) { const k = ss(win(f, at(28, 0.55), Bn(28) + 30)); sb.car = [CAR[0] + 22 * k, CAR[1], 0]; }
  const rain = is('c11') ? 1 : is('c12', 'c13', 'c14') ? 0.25 : 0;
  return { rain, rainX: is('c11') ? X.pant - 12 : X.pant, rainZ: is('c11') ? -23.5 : 0.8, kwDay: false, wind: is('c11') ? 0.8 : 0, kw: {}, sb, f,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: is('h15', 'h16', 'h17'), coinsH: is('h15', 'h16', 'h17', 'l44'), tinShelf: false, tinTable: is('h15', 'h16', 'h17', 'l43', 'l44', 'l45'), fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: 0 },
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : S.light === DU ? 0.9 : 0.5) }; };

// ===== actors =====
// lip-sync: dialogue only (narration has no mouth)
const SPK = { 9: 'miguel', 17: 'miguel', 21: 'miguel', 24: 'miguel', 26: 'miguel', 34: 'miguel', 36: 'miguel', 44: 'miguel', 60: 'miguel', 62: 'miguel', 64: 'miguel', 66: 'miguel', 68: 'miguel', 70: 'miguel', 72: 'miguel', 74: 'miguel', 78: 'miguel',
  5: 'ana', 8: 'ana', 10: 'ana', 13: 'ana', 23: 'ana', 25: 'ana', 27: 'ana', 42: 'ana', 52: 'ana', 61: 'ana', 63: 'ana', 65: 'ana', 67: 'ana', 73: 'ana', 79: 'ana',
  35: 'rafael', 37: 'rafael', 38: 'rafael', 41: 'rafael', 50: 'rafael', 53: 'rafael', 16: 'nora', 20: 'nora', 31: 'nora', 77: 'nora' };
const base = (c) => (c.startsWith('sbMig') ? 'miguel' : c.startsWith('sbAna') ? 'ana' : c.startsWith('sbRaf') ? 'rafael' : c.startsWith('sbNora') ? 'nora' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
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
  const shellIn = (c, side = 1) => prop('shell', c, 'hand', side, [0, 0.0, 0.05], { s: 1.2 });
  const tremble = (o, k = 1) => { o.head = [o.head[0] + 1.5 * k * Math.sin(f * 0.9), o.head[1] + 1.2 * k * Math.sin(f * 1.3), o.head[2]]; return o; };

  // ======================= THE PIER =======================
  if (set === 'pant') { const P = at_(X.pant);
    // HOOK (2026): Miguel at the base of the pier, the woman at the end
    if (is('p1', 'p2', 'p2b')) {
      const m = stand('sbMigO', P([0, 1.2]), 180, { seed: 2, ex: 'sad', armL: 'relax', armR: 'holdHi' }); shellIn('sbMigO'); m.head = [0, 10, 0];
      if (is('p2b')) { m.ex = 'sad'; m.armL = 'chest'; tremble(m, 0.6); }
      const a = sit('sbAnaO', P(BAo), 180, BS, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' }); a.head = [0, 6, 0];
      return done(); }
    // 2006 morning: fishermen, the stall, Miguel slips
    if (is('a3', 'a4', 'a5', 'a6', 'a6b')) {
      const fis = is('a3', 'a4');
      if (fis) { walk('sbF1', S.a - 10, S.b, [P([0.35, -7.0]), P([0.35, 2.4]), P([-1.6, 4.4])], { seed: 7, ex: 'neutral', armLw: 'carry', armRw: 'carry', stride: 0.9 }); prop('basinF2', 'sbF1', 'hand', 1, [0.0, 0.06, 0.12], { s: 1.0 });
        stand('sbF2', P([-2.7, 3.9]), 60, { seed: 8, ex: 'laugh', armL: 'hips', armR: f % 70 < 35 ? 'open' : 'point' }); }
      const a = is('a6') ? walk('sbAnaY', A(6) - 4, at(6, 0.4), [P(SA), P([3.45, 3.8]), P([3.4, 5.1]), P([1.45, 5.2])], { seed: 3, ex: 'laugh', armLw: 'swing', armRw: 'hold', armR: 'offer', ry: -90, stride: 0.8 })
        : stand('sbAnaY', P(SA), is('a6b') ? 0 : 0, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' });
      if (is('a3')) { const m = walk('sbMigY', A(3) - 10, Bn(3), [P([-0.2, -5.5]), P([-0.2, 2.2])], { seed: 2, ex: 'smile', armLw: 'carry', armRw: 'carry', stride: 0.9 }); prop('basinF', 'sbMigY', 'hand', 1, [0.0, 0.06, 0.12], { s: 1.0 }); look(a, SA, [-0.2, 2.2], 30); }
      if (is('a4')) { if (f < at(4, 0.42)) { walk('sbMigY', A(4) - 4, at(4, 0.42), [P([-0.2, 2.3]), P([-0.3, 4.6])], { seed: 2, ex: 'smile', armLw: 'carry', armRw: 'carry', stride: 0.9 }); prop('basinF', 'sbMigY', 'hand', 1, [0.0, 0.06, 0.12], { s: 1.0 }); }
        else { const m = sit('sbMigY', P(FALL), 30, 0.1, { seed: 2, ex: f < at(4, 0.7) ? 'shock' : 'laugh', armL: 'open', armR: 'open', straight: true }); m.head = [0, -6, 0]; }
        look(a, SA, FALL, 40); if (f > at(4, 0.45)) { a.ex = 'laugh'; a.armL = 'mouth'; } }
      if (is('a5')) { sit('sbMigY', P(FALL), 30, 0.1, { seed: 2, ex: 'shy', armL: 'open', armR: 'relax', straight: true }); a.ex = 'laugh'; a.armR = 'point'; a.armL = 'mouth'; look(a, SA, FALL, 40); }
      if (is('a6')) { const m = stand('sbMigY', P([0.6, 5.2]), 90, { seed: 2, ex: 'shy', armL: 'relax', armR: 'relax' });
        if (f > at(6, 0.4)) { a.ry = -90; a.armR = 'offer'; m.armR = 'reach'; m.ex = 'laugh'; prop('puto', f < at(6, 0.5) ? 'sbAnaY' : 'sbMigY', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 }); } }
      if (is('a6b')) { const m = stand('sbMigY', P(SC), 180, { seed: 2, ex: 'laugh', armL: 'relax', armR: f % 60 < 30 ? 'wave' : 'open' }); a.ex = 'laugh'; a.armR = 'offer'; prop('puto', 'sbAnaY', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 }); sway(a, 0.6); }
      return done(); }
    // the promise on the bench at sunset
    if (pre('b')) {
      const m = sit('sbMigY', P(BM), 180, BS, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' }), a = sit('sbAnaY', P(BA), 180, BS, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' });
      look(m, BM, BA, 40); look(a, BA, BM, 40);
      if (is('b7')) { m.ex = 'laugh'; a.ex = 'laugh'; prop('puto', 'sbAnaY', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 }); a.armR = 'offer'; if (f % 120 > 60) { a.head = [0, 10, 0]; } }
      if (is('b8')) { a.armR = 'offer'; a.ex = 'warm'; shellIn('sbAnaY'); m.ex = 'smile'; }
      if (is('b9')) { m.ex = 'laugh'; m.armR = 'holdHi'; shellIn('sbMigY'); a.ex = 'shy'; }
      if (is('b10', 'b10b')) { a.ex = 'warm'; a.armR = 'chest'; m.armR = 'holdHi'; shellIn('sbMigY'); m.ex = is('b10b') ? 'moved' : 'smile'; if (is('b10b')) { a.ex = 'smile'; a.head = [-14, 8, 0]; } }
      return done(); }
    // the storm at sea
    if (is('c11')) { const m = stand('sbMigY', P([-12.4, -24.4], -1.8), 40, { seed: 2, ex: 'shock', armL: 'reach', armR: f % 40 < 20 ? 'reach' : 'open' }); m.head = [8 * Math.sin(f * 0.2), 10 * Math.sin(f * 0.13), 0]; return done(); }
    // dawn: she waited all night
    if (is('c12', 'c13', 'c14')) {
      if (is('c12')) { const a = stand('sbAnaY', P([0, 1.6]), 180, { seed: 3, ex: 'sad', armL: 'chest', armR: 'chest' });
        const m = walk('sbMigY', A(12) - 4, at(12, 0.85), [P([0, -6.0]), P([0, 0.75])], { seed: 2, ex: 'sad', armLw: 'down', armRw: 'down', stride: 0.7, ry: 0 });
        if (f > at(12, 0.6)) { a.ex = 'cry'; a.armL = 'mouth'; } return done(); }
      const a = stand('sbAnaY', P(HA), 180, { seed: 3, ex: 'cry', armL: 'open', armR: 'open' }), m = stand('sbMigY', P(HMg), 0, { seed: 2, ex: 'moved', armL: 'relax', armR: 'relax' });
      if (is('c13') && f < at(13, 0.5)) { a.armL = 'chest'; a.armR = 'reach'; }
      else { hug(a, m); a.head = [0, 10, 0]; m.head = [0, 12, 0]; a.ex = is('c14') ? 'moved' : 'cry'; m.ex = 'cry'; }
      return done(); }
    // the change: Ana thin and quiet on the road; the car; Nora worried
    if (is('d18')) { walk('sbAnaS', A(18) - 18, Bn(18), [P([-5.5, 8.4]), P([1.8, 8.4])], { seed: 3, ex: 'sad', armLw: 'hold', armRw: 'swing', stride: 0.75, lin: true }); prop('bag', 'sbAnaS', 'hand', -1, [0, -0.05, 0.02], { s: 0.9 }); return done(); }
    if (is('d19')) { const r = stand('sbRafY', P(RC), -100, { seed: 6, ex: 'warm', armL: 'relax', armR: 'relax' }); const a = walk('sbAnaS', A(19) - 4, at(19, 0.55), [P([-3.2, 7.9]), P([1.55, 7.8])], { seed: 3, ex: 'sad', armLw: 'hold', armRw: 'swing', ry: 80, stride: 0.75 });
      prop('bag', 'sbAnaS', 'hand', -1, [0, -0.05, 0.02], { s: 0.9 }); if (f > at(19, 0.55)) { look(r, RC, [1.55, 7.8], 30); r.armR = 'offer'; } return done(); }
    if (is('d20', 'd21')) { const m = stand('sbMigY', P(NM), 90, { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' });
      const n = is('d20') && f < at(20, 0.2) ? walk('sbNoraY', A(20) - 20, at(20, 0.2), [P([1.6, 4.2]), P(NN)], { seed: 5, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: -90, run: true, stride: 1.2 }) : stand('sbNoraY', P(NN), -90, { seed: 5, ex: 'sad', armL: 'chest', armR: 'open' });
      look(m, NM, NN, 30); look(n, NN, NM, 30);
      if (is('d20')) { m.ex = 'shock'; n.armR = f % 60 < 30 ? 'point' : 'open'; }
      if (is('d21')) { m.ex = 'smile'; m.armR = 'open'; m.armL = 'hips'; n.ex = 'sad'; n.armL = 'chest'; n.armR = 'relax'; }
      return done(); }
    // the farewell (Part 1: e; Part 2 from Ana's side: m)
    if (pre('e') || pre('m')) {
      const r = stand('sbRafY', P(RC), 180, { seed: 6, ex: 'sad', armL: 'relax', armR: 'relax' });
      let a = null, m = null;
      const walking = is('e28', 'm49') || (is('e28b') && f < at(28, 0.55));
      if (walking) { const n = is('m49') ? 49 : 28; a = walk('sbAnaS', A(n) - 4, is('m49') ? Bn(49) - 4 : at(28, 0.55), [P(PA), P([0.6, 3.6]), P([1.7, 7.4]), P(AC)], { seed: 3, ex: is('m49') ? 'cry' : 'stern', armLw: 'swing', armRw: 'swing', stride: 0.8 }); }
      else if (!is('e28b', 'm50')) a = stand('sbAnaS', P(PA), 180, { seed: 3, ex: 'stern', armL: 'relax', armR: 'relax' });
      if (is('m50')) { a = stand('sbAnaS', P(AC), 80, { seed: 3, ex: 'cry', armL: 'face', armR: 'relax' }); r.x = X.pant + (f > at(50, 0.35) ? 2.15 : 2.5); r.z = 7.8; r.ry = -100; if (f > at(50, 0.35)) { hug(r, a); a.head = [0, 12, 0]; } }
      if (!is('m46')) m = is('e22') ? walk('sbMigY', A(22) - 18, at(22, 0.8), [P([0.1, -5.5]), P(PM)], { seed: 2, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: 0, stride: 0.85 })
        : stand('sbMigY', P(PM), 0, { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' });
      if (a && m && !walking && !is('m50')) { look(a, PA, PM, 30); look(m, PM, PA, 30); }
      if (is('e22')) { a.ex = 'stern'; if (f > at(22, 0.8)) m.ex = 'shock'; }
      if (is('e23')) { a.ex = 'stern'; a.armR = 'offer'; shellIn('sbAnaS'); m.ex = 'shock'; }
      if (is('e24')) { m.ex = 'shock'; m.armR = 'holdHi'; shellIn('sbMigY'); m.armL = 'open'; }
      if (is('e25')) { a.ex = 'stern'; a.armL = 'cross'; a.armR = 'cross'; shellIn('sbMigY'); m.armR = 'hold'; m.ex = 'shock'; }
      if (is('e26')) { m.ex = 'cry'; m.armR = 'holdHi'; m.armL = 'reach'; shellIn('sbMigY'); }
      if (is('e27')) { a.ex = 'sad'; a.head = [0, 8, 0]; shellIn('sbMigY'); m.armR = 'hold'; }
      if (is('e28', 'e28b')) { m.ex = 'cry'; m.armR = 'holdHi'; m.armL = 'face'; shellIn('sbMigY'); m.ry = is('e28b') ? 10 : 0; if (f > at(28, 0.55)) { const i = L.indexOf(a); if (i >= 0) L.splice(i, 1); const j = L.indexOf(r); if (j >= 0) L.splice(j, 1); } }
      if (is('m46')) { a.ex = 'sad'; a.armL = 'chest'; a.armR = 'chest'; tremble(a, 1); a.head = [0, 6, 0]; }
      if (is('m47')) { a.ex = f > at(47, 0.5) ? 'cry' : 'stern'; tremble(a, 0.7); m.ex = 'cry'; m.armL = 'reach'; m.armR = 'open'; }
      if (is('m48')) { a.ex = 'cry'; tremble(a, 0.8); shellIn('sbMigY'); m.armR = 'hold'; }
      if (is('m49')) { m.ex = 'cry'; m.armR = 'holdHi'; m.armL = 'face'; shellIn('sbMigY'); if (a.x > X.pant + 1.6 && a.z > 7.6) { const j = L.indexOf(a); if (f > Bn(49) - 8) L.splice(j, 1); } }
      if (is('m50')) { r.ex = 'sad'; look(r, [2.15, 7.8], AC, 30); }
      return done(); }
    // ten years later: the business; Nora grown up; the kabibe at sunset
    if (is('g30')) { stand('sbMigO', P([0.7, 2.5]), -20, { seed: 2, ex: 'stern', armL: 'hips', armR: f % 80 < 40 ? 'point' : 'relax' });
      walk('sbF1', A(30) - 10, Bn(30), [P([0.3, -7.5]), P([0.3, 2.0]), P([-1.8, 4.4])], { seed: 7, ex: 'neutral', armLw: 'carry', armRw: 'carry', stride: 0.9 }); prop('basinF', 'sbF1', 'hand', 1, [0.0, 0.06, 0.12], { s: 1.0 });
      walk('sbF2', A(30) + 20, Bn(30), [P([-0.35, -7.0]), P([-0.35, 1.6]), P([-2.4, 4.6])], { seed: 8, ex: 'neutral', armLw: 'carry', armRw: 'carry', stride: 0.9 }); prop('basinF2', 'sbF2', 'hand', 1, [0.0, 0.06, 0.12], { s: 1.0 });
      return done(); }
    if (is('g31')) { const m = stand('sbMigO', P(NM), 90, { seed: 2, ex: 'neutral' }), n = stand('sbNoraO', P(NN), -90, { seed: 5, ex: 'warm', armL: 'chest', armR: f % 70 < 35 ? 'open' : 'reach' }); look(m, NM, NN, 30); look(n, NN, NM, 30); m.head[1] = 10; return done(); }
    if (is('g32')) { const m = sit('sbMigO', P(BC), 180, BS, { seed: 2, ex: 'sad', armL: 'counter', armR: 'holdHi' }); shellIn('sbMigO'); m.head = [0, 16, 0]; return done(); }
    // five years later: Ana on the road; Miguel with Nora and her son
    if (is('v55')) { walk('sbAnaO', A(55) - 18, Bn(55), [P([-6.5, 8.4]), P([-1.0, 8.1])], { seed: 3, ex: 'smile', armLw: 'swing', armRw: 'swing', stride: 0.8, lin: true }); return done(); }
    if (is('v56', 'v56b', 'v57')) {
      const m = stand('sbMigY', P([-0.55, 2.0]), 60, { seed: 2, ex: 'laugh', armL: 'relax', armR: f % 60 < 30 ? 'wave' : 'open' }), n = stand('sbNoraO', P([0.4, 2.1]), -60, { seed: 5, ex: 'laugh', armL: 'hold', armR: 'open' });
      const k = stand('sbKid', P([0.1, 2.55]), 180, { seed: 9, ex: 'laugh', armL: 'relax', armR: 'hold' }); k.head = [0, -16, 0]; look(m, [-0.55, 2.0], [0.4, 2.1], 30); look(n, [0.4, 2.1], [-0.55, 2.0], 30);
      if (is('v57')) { L.length = 0; walk('sbAnaO', A(57) - 4, Bn(57), [P([-1.0, 8.1]), P([-7.5, 8.4])], { seed: 3, ex: 'sad', armLw: 'swing', armRw: 'chest', stride: 0.75, lin: true }); return done(); }
      const a = stand('sbAnaO', P([-1.0, 8.1]), 175, { seed: 3, ex: is('v56b') ? 'cry' : 'sad', armL: 'chest', armR: 'relax' }); if (is('v56b')) a.armL = 'mouth';
      return done(); }
    if (is('v58')) { const a = sit('sbAnaO', P(BC), 180, BS, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' }); a.head = [0, 6, 0]; sway(a, 0.4); return done(); }
    // 2026: the end of the pier
    if (pre('x') || pre('k')) {
      if (is('x59', 'x60')) { const a = sit('sbAnaO', P(BAo), 180, BS, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' });
        const m = is('x59') ? walk('sbMigO', A(59) - 18, at(59, 0.95), [P([0.5, -2.2]), P(MX)], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: fMX, stride: 0.8 }) : stand('sbMigO', P(MX), fMX, { seed: 2, ex: 'moved', armL: 'relax', armR: 'relax' });
        if (is('x59') && f > at(59, 0.7)) { a.ex = 'shock'; a.head = [0, -4, 0]; }
        if (is('x60')) { a.ex = 'shock'; a.head = [0, 0, 0]; look(a, BAo, MX, 60); m.ex = 'moved'; }
        return done(); }
      const a = stand('sbAnaO', P(XA), 90, { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }), m = stand('sbMigO', P(XM), -90, { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
      look(a, XA, XM, 30); look(m, XM, XA, 30);
      if (is('x61')) { a.ex = 'sad'; a.armL = 'chest'; a.armR = 'open'; tremble(a, 0.6); }
      if (is('x62')) { m.ex = f < at(62, 0.3) ? 'shock' : 'laugh'; m.armL = 'open'; m.armR = 'open'; a.ex = 'shock'; }
      if (is('x63')) { a.ex = 'shock'; a.armL = 'mouth'; }
      if (is('x64')) { m.ex = 'cry'; m.armL = 'chest'; m.armR = 'open'; a.ex = 'cry'; }
      if (is('x65')) { a.ex = 'cry'; a.armL = 'chest'; a.armR = 'reach'; }
      if (is('x66')) { m.ex = 'cry'; m.armR = 'reach'; m.armL = 'chest'; a.ex = 'cry'; }
      if (is('k67', 'k68')) { m.ex = 'moved'; m.armR = 'offer'; shellIn('sbMigO'); a.ex = 'shock'; a.armL = 'mouth'; if (is('k68')) { m.ex = 'cry'; a.ex = 'cry'; a.armL = 'chest'; } }
      if (is('k69')) { a.ex = 'moved'; a.armR = 'reach'; a.armL = 'chest'; m.ex = 'cry'; m.armR = 'holdHi'; shellIn('sbMigO'); }
      if (is('k70')) { m.ex = 'shy'; m.armL = 'point'; a.ex = 'moved'; }
      return done(); }
    // the SABAY at its berth
    if (pre('y')) { const a = stand('sbAnaO', P(YA), is('y71') ? 90 : 150, { seed: 3, ex: 'moved', armL: 'mouth', armR: 'relax' }), m = stand('sbMigO', P(YM), is('y71') ? 90 : 30, { seed: 2, ex: 'smile', armL: 'relax', armR: 'point' });
      if (is('y71b')) { a.ex = 'cry'; a.armL = 'mouth'; m.ex = 'smile'; a.head = [0, 0, 0]; m.head = [0, 0, 0]; }
      if (is('y72')) { look(m, YM, YA, 30); look(a, YA, YM, 30); m.ex = 'warm'; m.armR = 'point'; a.ex = 'moved'; a.armL = 'chest'; }
      if (is('y73')) { look(m, YM, YA, 30); look(a, YA, YM, 30); a.ex = 'laugh'; a.armL = 'face'; m.ex = 'smile'; }
      if (is('y74')) { look(m, YM, YA, 30); look(a, YA, YM, 30); m.ex = 'laugh'; m.armR = 'open'; a.ex = 'laugh'; }
      return done(); }
    // out to sea in the SABAY
    if (pre('w')) { const [, , bry] = BOAT(f);
      const m = sit('sbMigO', inBoat(f, 0, 0.6), 180 + bry, 0.375, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' }), a = sit('sbAnaO', inBoat(f, 0, -0.6), bry, 0.375, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' });
      m.keep = a.keep = true;
      const n = stand('sbNoraO', P(NW), fNW, { seed: 5, ex: 'cry', armL: 'face', armR: f % 30 < 15 ? 'wave' : 'open' }), k = stand('sbKid', P(KW), fNW, { seed: 9, ex: 'laugh', armL: 'relax', armR: f % 24 < 12 ? 'wave' : 'open' });
      if (is('w77')) { n.ex = 'laugh'; n.armL = 'wave'; }
      if (is('w76', 'w78', 'w79', 'w80')) { m.ex = 'laugh'; a.ex = 'laugh'; if (is('w79')) a.ex = 'smile'; if (is('w78')) m.ex = 'warm'; }
      return done(); }
    return done(); }

  // ======================= MIGUEL'S HOUSE =======================
  if (set === 'house') { const Hh = at_(X.house);
    if (is('h15', 'h16', 'h17')) { const m = sit('sbMigH', Hh(HM), 90, 0.45, { seed: 2, ex: 'smile', armL: 'counter', armR: f % 50 < 25 ? 'count' : 'counter' }); m.head = [0, 18, 0];
      const n = sit('sbNoraY', Hh(HN), -90, 0.45, { seed: 5, ex: 'laugh', armL: 'counter', armR: 'point' });
      if (is('h16')) { n.armR = f % 50 < 25 ? 'point' : 'open'; look(m, HM, HN, 40); m.ex = 'shy'; }
      if (is('h17')) { look(m, HM, HN, 40); m.ex = 'laugh'; m.armR = 'open'; m.armL = 'chest'; n.ex = 'laugh'; n.armL = 'clap'; n.armR = 'clap'; }
      return done(); }
    if (is('g29')) { const m = sit('sbMigH', Hh(HM), 90, 0.45, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); m.head = [0, 28, 6 * Math.sin(f * 0.03)];
      add({ p: 'btl1', at: Hh([0.25, -0.15], 0.75), ry: 0, s: 1.0 }); add({ p: 'btl2', at: Hh([0.4, -0.45], 0.75), ry: 40, s: 1.0 }); return done(); }
    if (is('l43', 'l44', 'l45')) { const m = sit('sbMigH', Hh(HM), 90, 0.45, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }), n = sit('sbNoraY', Hh(HN), -90, 0.45, { seed: 5, ex: 'sad', armL: 'counter', armR: 'counter' });
      look(m, HM, HN, 40); look(n, HN, HM, 40);
      const a = stand('sbAnaS', Hh(AH), fAH, { seed: 3, ex: 'sad', armL: 'chest', armR: 'relax' });
      if (is('l44')) { m.ex = 'sad'; m.armR = 'chest'; m.armL = 'counter'; }
      if (is('l45')) { a.ex = 'cry'; a.armL = 'mouth'; }
      return done(); }
    return done(); }

  // ======================= THE HOSPITAL =======================
  if (set === 'hosp') { const Ho = at_(X.hosp);
    if (pre('o')) { const m = stand('sbMigO', Ho(MO), -90, { seed: 2, ex: 'stern', armL: 'relax', armR: 'relax' });
      const r = is('o33') ? walk('sbRafO', A(33) - 10, at(33, 0.8), [Ho([-1.25, 1.4]), Ho(RO)], { seed: 6, ex: 'neutral', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: 90, stride: 0.75 }) : stand('sbRafO', Ho(RO), 90, { seed: 6, ex: 'neutral', armL: 'relax', armR: 'hold' });
      prop('folder', 'sbRafO', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 });
      if (!is('o33')) { look(m, MO, RO, 30); look(r, RO, MO, 30); }
      if (is('o34')) { m.ex = 'stern'; m.armL = 'hips'; m.armR = 'open'; r.ex = 'shock'; }
      if (is('o35')) { r.ex = 'shock'; r.armL = 'open'; m.ex = 'shock'; }
      if (is('o36')) { m.ex = 'angry'; m.armR = 'point'; r.ex = 'sad'; }
      if (is('o37')) { r.ex = 'sad'; r.armL = 'chest'; m.ex = 'shock'; }
      if (is('o38', 'o38b')) { r.ex = 'warm'; r.armL = 'open'; m.ex = is('o38b') ? 'cry' : 'shock'; m.armL = is('o38b') ? 'mouth' : 'relax'; }
      return done(); }
    if (pre('r')) { const a = sit('sbAnaS', Ho(BEDP), 0, 0.62, { seed: 3, ex: 'sad', armL: 'holdHi', armR: 'holdHi', straight: true }); prop('paper', 'sbAnaS', 'hand', 1, [0, 0.02, 0.06], { s: 1.0 }); a.head = [0, 20, 0];
      const r = stand('sbRafY', Ho(RH), fRH, { seed: 6, ex: 'sad', armL: 'relax', armR: 'relax' }); look(r, RH, BEDP, 30);
      if (is('r41')) { r.ex = 'warm'; r.armR = 'open'; r.armL = 'chest'; look(a, BEDP, RH, 40); a.ex = 'sad'; }
      if (is('r42')) { a.ex = 'cry'; look(a, BEDP, RH, 40); a.armL = 'chest'; r.ex = 'sad'; }
      return done(); }
    if (pre('s')) { const asleep = is('s51') || (is('s53') && f < at(53, 0.3));
      const a = sit('sbAnaH', Ho(BEDP), 0, 0.62, { seed: 3, ex: asleep ? 'sleep' : 'sad', armL: 'hold', armR: 'hold', straight: true }); a.head = [-10, 0, 0];
      const r = stand('sbRafY', Ho(RH), fRH, { seed: 6, ex: 'sad', armL: 'relax', armR: 'relax' }); look(r, RH, BEDP, 30);
      if (is('s51')) a.ex = f < at(51, 0.5) ? 'sad' : 'sleep';
      if (is('s52')) { a.ex = 'sad'; look(a, BEDP, RH, 40); }
      if (is('s53', 's53b')) { r.ex = 'laugh'; r.armL = 'chest'; r.armR = 'open'; if (!asleep) { a.ex = 'moved'; look(a, BEDP, RH, 40); } }
      return done(); }
    return done(); }

  // ======================= ANA'S CLASSROOM =======================
  if (set === 'cls') { const R = at_(X.cls);
    const a = stand('sbAnaO', R([0.0, -1.5]), 10, { seed: 3, ex: 'laugh', armL: 'hold', armR: f % 70 < 35 ? 'point' : 'open' }); prop('books', 'sbAnaO', 'hand', -1, [0, 0.02, 0.06], { s: 1.4 }); a.armL = 'hold';
    const k = sit('sbKid', R([-0.7, 1.19]), 180, 0.38, { seed: 9, ex: 'laugh', armL: 'counter', armR: f % 90 < 45 ? 'wave' : 'counter' });
    return done(); }
  return done();
};
