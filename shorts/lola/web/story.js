// "Lima Kami Dati sa Hapag": shots, cameras, actors and overlays keyed to timing.js (30 fps). Tonton narrates.
// Sets: bahay (the family house in Malabon: dining room, porch, gate, street; the wake), airport, hosp (Tatay's room), condo (Grace in Cebu).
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
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 2.35), r = yaw / D; return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.12, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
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

// ===== places (local, [x, z]) =====
// house: seats at the dining table (far side faces +z, near side faces -z, Tatay's head chair faces +x); T2 = the borrowed table
const HEAD = [-1.95, -2.7], F1 = [-1.15, -3.45], F2 = [-0.35, -3.45], N1 = [-1.15, -1.95], N2 = [-0.35, -1.95];
const G1 = [1.0, -3.45], G2 = [1.6, -3.45], G3 = [2.2, -3.45], M1 = [1.0, -1.95], M2 = [1.6, -1.95], M3 = [2.2, -1.95];
const LAD = [1.9, 0.95], LADY = 0.75;               // standing on the ladder's second rung, facing the house (-z) or the street
const AP_ = [2.4, -3.3];                             // in front of the aparador (faces +x)
const RAD = [2.0, -3.95];                            // by the cassette radio (faces -z to use it)
// wake: the three by the casket
const WG = [-0.9, -2.55], WN = [0.1, -2.55], WM = [-0.4, -3.35], WT = [0.95, -3.25];
// porch (homecoming): Nanay, Tonton, Grace kneeling, Nonoy, the hug under the parol
const PN = [0.35, 1.45], PT = [-0.75, 1.25], PG = [0.35, 2.05], PNo = [0.05, 2.45];
const HG = [1.05, 1.3], HN = [0.35, 1.3];
// hospital (X.hosp): Tatay sits up in bed; Tonton on the stool beside it; Nanay at the foot
const TB = [-0.4, -0.65], TS = [0.62, -0.5], NF = [0.55, 0.95];
// condo (Grace in Cebu): the sofa
const GS = [-1.2, -1.2];
// airport
const AF = [[-0.9, 0.4], [-1.6, 0.6], [-1.25, 1.1]], AN = [0.15, 0.4];

// ===== shots =====
const HM = 'home', NT = 'night', FL = 'flash', DY = 'day', HSP = 'hosp', WK = 'gloom', DU = 'dusk', PY = 'party';
// HOOK: Noche Buena now. Two at a table set for five.
SH2('h1a', 0, at(1, 0.42), 'bahay', HM, [0.7, 1.75, -0.2], [-0.7, 0.95, -3.0], 54, [0.25, 1.55, -1.0], [-0.75, 1.0, -3.1], 46, { night: true });
TKC('h1b', at(1, 0.42), 'bahay', HM, 'tonH', 0, 1, 0.62, 0.5, { deg: 26, night: true });
TKC('h2', A(2) - 4, 'bahay', HM, 'nanX', 0, -1, 0.66, 0.58, { deg: 28, night: true });
SH2('h3a', A(3) - 4, at(3, 0.5), 'bahay', HM, [-0.6, 2.1, -0.6], [-0.75, 0.92, -2.85], 52, [-0.6, 2.0, -0.8], [-0.75, 0.92, -2.85], 48, { night: true });
SH2('h3b', at(3, 0.5), Bn(3) + 8, 'bahay', HM, [0.5, 1.25, -1.55], [-1.95, 0.85, -2.7], 44, [0.3, 1.22, -1.6], [-1.95, 0.85, -2.7], 40, { night: true });
// NOONG BUO PA KAMI: the parol (flashback, warm day)
SH2('f4a', A(4) - 8, at(4, 0.5), 'bahay', FL, [2.4, 1.6, 7.6], [1.4, 1.5, 0.8], 46, [2.1, 1.6, 5.6], [1.5, 1.5, 0.9], 44);
SH2('f4b', at(4, 0.5), Bn(4), 'bahay', FL, [0.6, 1.25, 0.35], [1.9, 1.7, 1.1], 58, [0.7, 1.3, 0.3], [1.9, 1.75, 1.1], 54);
TKC('f5', A(5) - 4, 'bahay', FL, 'taY', -20, -1, 0.62, 0.54, { deg: 28, dy: -0.1 });
TKC('f6', A(6) - 4, 'bahay', FL, 'grK', 70, -1, 0.52, 0.46, { deg: 34, dy: -0.06 });
TKC('f7', A(7) - 4, 'bahay', FL, 'noK', -40, 1, 0.52, 0.46, { deg: 34, dy: -0.06 });
TKC('f8', A(8) - 4, 'bahay', FL, 'tonK', 18, 1, 0.56, 0.5, { deg: 30, dy: -0.06 });
TKC('f9', A(9) - 4, 'bahay', FL, 'nanY', 70, 1, 0.66, 0.58, { deg: 30 });
SH2('f10', A(10) - 6, Bn(10), 'bahay', FL, [1.0, 1.9, -0.6], [-1.2, 1.0, -2.9], 54, [0.8, 1.8, -0.8], [-1.2, 1.0, -2.9], 50, { night: true });
// ISA-ISANG UMALIS
SH2('d11', A(11) - 10, Bn(11), 'bahay', DY, [-0.4, 1.72, -3.3], [-0.4, 1.74, -4.9], 44, [-0.4, 1.74, -4.15], [-0.4, 1.74, -4.9], 36);
SH2('d12', A(12) - 4, Bn(12), 'bahay', DY, [0.6, 1.7, 9.0], [0.4, 1.2, 2.2], 48, [0.6, 1.65, 8.2], [0.8, 1.2, 3.2], 46);
TKC('c13', A(13) - 4, 'condo', DY, 'grC', 0, 1, 0.68, 0.6, { deg: 26 });
TKC('h13', at(13, 0.62), 'bahay', DY, 'nanD', 0, -1, 0.66, 0.6, { deg: 28 });
SH2('d14', A(14) - 6, Bn(14), 'bahay', HM, [-2.4, 1.6, -0.9], [-0.4, 1.0, -2.2], 52, [-2.3, 1.55, -1.0], [-0.6, 1.0, -2.2], 48, { night: true });
SH2('a15', A(15) - 6, Bn(15), 'airport', DY, [0.2, 1.6, 5.2], [-0.4, 1.4, -1.5], 52, [0.0, 1.6, 4.2], [-0.4, 1.35, -0.8], 48);
TKC('a16', A(16) - 4, 'airport', DY, 'noA', face(AN, AF[0]), 1, 0.66, 0.58, { deg: 32 });
SH2('d17', A(17) - 6, Bn(17), 'bahay', HM, [0.3, 1.6, -0.5], [-1.2, 0.95, -2.9], 50, [0.1, 1.5, -1.0], [-1.2, 0.95, -2.9], 46, { night: true });
// ANG PASKONG WALANG TATAY (hospital)
SH2('p18', A(18) - 10, Bn(18), 'hosp', HSP, [1.5, 1.7, 1.6], [-0.3, 0.9, -0.6], 50, [1.3, 1.6, 1.3], [-0.3, 0.95, -0.6], 46);
TKC('p19', A(19) - 4, 'hosp', HSP, 'taP', 0, 1, 0.64, 0.56, { deg: 34, dy: -0.08 });
TKC('p20', A(20) - 4, 'hosp', HSP, 'tonB', -90, 1, 0.64, 0.56, { deg: 32 });
SH2('p21', A(21) - 4, Bn(21) + 12, 'hosp', WK, [0.75, 1.45, 2.4], [0.75, 1.2, 0.75], 48, [0.75, 1.45, 2.2], [0.75, 1.22, 0.75], 46);
// ANG AWAY SA LAMAY (the wake at home)
SH2('w22', A(22) - 10, Bn(22), 'bahay', WK, [-0.4, 1.75, -0.35], [-0.4, 1.0, -4.0], 54, [-0.4, 1.7, -0.9], [-0.4, 1.05, -4.0], 48, { night: true, lampK: 0.7 });
TKC('w23', A(23) - 4, 'bahay', WK, 'grB', 90, -1, 0.68, 0.6, { deg: 34, night: true, lampK: 0.7 });
TKC('w24', A(24) - 4, 'bahay', WK, 'noB', -90, 1, 0.68, 0.6, { deg: 34, night: true, lampK: 0.7 });
TKC('w25', A(25) - 4, 'bahay', WK, 'grB', 90, -1, 0.6, 0.54, { deg: 30, night: true, lampK: 0.7 });
TKS('w26', A(26) - 4, 'bahay', WK, 'nanB', 0, 0.72, 0.62, { fov: 34, night: true, lampK: 0.7 });
SH2('w27', A(27) - 6, Bn(27), 'bahay', WK, [1.2, 1.7, -0.5], [-0.4, 1.0, -2.6], 54, [1.0, 1.65, -0.7], [-0.4, 1.0, -2.6], 50, { night: true, lampK: 0.7 });
// NGAYONG DISYEMBRE: Nanay hangs the parol alone
SH2('n28a', A(28) - 10, at(28, 0.55), 'bahay', DU, [3.6, 1.5, 6.4], [1.9, 1.9, 0.9], 42, [3.2, 1.5, 5.6], [1.9, 1.95, 0.9], 38, { night: true });
SH2('n28b', at(28, 0.55), Bn(28), 'bahay', DU, [0.55, 1.55, 0.3], [1.9, 1.75, 1.0], 60, [0.6, 1.55, 0.3], [1.9, 1.8, 1.0], 56, { night: true });
TKS('n29', A(29) - 4, 'bahay', DU, 'nanD', 200, 0.34, 0.3, { fov: 40, dy: -0.1, night: true });
TKC('n30', A(30) - 4, 'bahay', DU, 'tonD', 77, -1, 0.66, 0.58, { deg: 30, night: true });
// ANG PLANO NI TONTON
SH2('k31a', A(31) - 10, at(31, 0.5), 'bahay', HM, [2.3, 1.6, -1.25], [2.85, 1.25, -3.3], 52, [2.25, 1.58, -1.45], [2.85, 1.25, -3.3], 48, { night: true });
SH2('k31b', at(31, 0.5), Bn(31), 'bahay', HM, [-0.35, 1.5, -1.45], [-0.5, 0.9, -3.1], 46, [-0.38, 1.45, -1.75], [-0.5, 0.88, -3.1], 42, { night: true });
SH2('k32a', A(32) - 6, at(32, 0.25), 'bahay', HM, [1.6, 1.12, -3.55], [1.8, 0.86, -4.62], 42, [1.65, 1.08, -3.75], [1.8, 0.86, -4.62], 38, { night: true });
TKC('k32b', at(32, 0.25), 'bahay', FL, 'taY', 90, 1, 0.66, 0.58, { deg: 30, night: true });
TKC('k32c', at(32, 0.8), 'bahay', HM, 'tonD', 0, 1, 0.7, 0.6, { deg: 28, night: true });
TKC('k33', A(33) - 4, 'bahay', HM, 'tonD', 0, -1, 0.56, 0.5, { deg: 26, night: true });
TKC('k34', A(34) - 4, 'bahay', HM, 'tonD', 0, 1, 0.7, 0.62, { deg: 28, night: true });
// ANG SAGOT
SH2('k35', A(35) - 6, Bn(35), 'bahay', DU, [-1.3, 1.35, 2.7], [-2.0, 1.0, 0.6], 44, [-1.45, 1.3, 2.4], [-2.0, 1.0, 0.6], 40, { night: true });
TKC('c36', A(36) - 4, 'condo', NT, 'grN', 0, 1, 0.66, 0.58, { deg: 26, night: true, lampK: 0.7 });
TKC('c37', A(37) - 2, 'condo', NT, 'grN', 0, -1, 0.6, 0.52, { deg: 24, night: true, lampK: 0.7 });
TKC('k38', A(38) - 4, 'bahay', DU, 'tonD', 0, 1, 0.66, 0.58, { deg: 28, night: true });
TKC('c39', A(39) - 4, 'condo', NT, 'grN', 0, 1, 0.52, 0.46, { deg: 22, night: true, lampK: 0.7 });
TKC('k40', A(40) - 4, 'bahay', DU, 'tonD', 0, -1, 0.68, 0.6, { deg: 30, night: true });
// DISYEMBRE 24 — NOCHE BUENA
SH2('k41', A(41) - 10, Bn(41), 'bahay', HM, [0.6, 1.8, -0.3], [-0.7, 0.95, -3.0], 50, [0.4, 1.65, -0.8], [-0.75, 0.95, -3.0], 46, { night: true });
TKC('k42', A(42) - 4, 'bahay', HM, 'nanX', 0, -1, 0.64, 0.58, { deg: 28, night: true });
TKC('k43', A(43) - 4, 'bahay', HM, 'tonH', 0, 1, 0.64, 0.56, { deg: 28, night: true });
SH2('k44', A(44) - 8, Bn(44), 'bahay', NT, [0.35, 1.5, 1.5], [0.0, 1.45, 3.9], 42, [0.3, 1.5, 1.8], [0.0, 1.45, 3.9], 38, { night: true });
TKC('k45', A(45) - 4, 'bahay', HM, 'nanX', 0, -1, 0.66, 0.58, { deg: 32, night: true });
// ANG PAGBALIK
SH2('g46a', A(46) - 12, at(46, 0.45), 'bahay', NT, [1.3, 1.6, 0.8], [0.1, 1.3, 3.4], 48, [1.25, 1.58, 0.95], [0.2, 1.3, 2.8], 46, { night: true });
TKC('g46b', at(46, 0.45), 'bahay', NT, 'grX', 180, 1, 0.66, 0.58, { deg: 30, night: true });
TKC('g47', A(47) - 4, 'bahay', NT, 'nanX', 0, -1, 0.62, 0.56, { deg: 30, night: true });
SH2('g48a', A(48) - 4, at(48, 0.45), 'bahay', NT, [2.6, 1.3, 1.8], [0.35, 1.0, 1.75], 44, [2.4, 1.28, 1.8], [0.35, 1.0, 1.75], 40, { night: true });
TKC('g48b', at(48, 0.45), 'bahay', NT, 'grX', 180, -1, 0.6, 0.54, { deg: 60, dy: -0.06, night: true });
SH2('g49', A(49) - 6, Bn(49), 'bahay', NT, [0.9, 2.0, 1.0], [-2.0, 1.1, 5.4], 50, [0.9, 1.95, 1.2], [1.4, 1.1, 5.4], 48, { night: true });
SH2('n50a', A(50) - 4, at(50, 0.55), 'bahay', NT, [-0.5, 1.6, 1.1], [0.5, 1.3, 3.8], 50, [-0.45, 1.58, 1.0], [0.15, 1.35, 2.9], 46, { night: true });
TKC('n50b', at(50, 0.55), 'bahay', NT, 'noX', 180, -1, 0.66, 0.58, { deg: 30, night: true });
TKC('g51', A(51) - 4, 'bahay', NT, 'nanX', 0, 1, 0.64, 0.58, { deg: 30, night: true });
TKC('n52a', A(52) - 4, 'bahay', NT, 'noX', face(PNo, PT), 1, 0.66, 0.58, { deg: 30, night: true });
// ANG PATAWAD (under the parol)
TKC('p53', A(53) - 6, 'bahay', NT, 'noX', 90, 1, 0.66, 0.58, { deg: 32, night: true });
TKC('p54a', A(54) - 4, 'bahay', NT, 'grX', -90, -1, 0.66, 0.6, { deg: 32, night: true });
SH2('p54b', at(54, 0.5), Bn(54), 'bahay', NT, [0.7, 1.55, 2.9], [0.7, 1.35, 1.3], 44, [0.7, 1.52, 2.6], [0.7, 1.35, 1.3], 40, { night: true });
SH2('p55', A(55) - 4, Bn(55), 'bahay', NT, [1.2, 1.35, 2.3], [0.7, 1.55, 1.1], 50, [1.15, 1.4, 2.15], [0.7, 1.65, 1.1], 46, { night: true });
TKC('p56', A(56) - 4, 'bahay', NT, 'grX', -90, -1, 0.66, 0.6, { deg: 30, night: true });
TKC('p57', A(57) - 4, 'bahay', NT, 'noX', 90, 1, 0.66, 0.6, { deg: 30, night: true });
// ANG BUONG HAPAG
SH2('t58', A(58) - 10, Bn(58), 'bahay', PY, [0.5, 2.5, 0.0], [0.3, 0.8, -2.8], 58, [0.4, 2.2, -0.4], [0.3, 0.85, -2.8], 54, { night: true });
TKC('t59', A(59) - 4, 'bahay', PY, 'nanX', 0, 1, 0.64, 0.58, { deg: 28, night: true });
SH2('t60', A(60) - 4, Bn(60), 'bahay', PY, [-2.9, 2.0, -0.9], [0.5, 0.9, -2.8], 56, [-2.8, 1.9, -1.1], [0.5, 0.95, -2.8], 52, { night: true });
SH2('t61a', A(61) - 4, at(61, 0.4), 'bahay', PY, [1.55, 1.15, -3.85], [1.8, 0.86, -4.62], 44, [1.6, 1.12, -3.95], [1.8, 0.86, -4.62], 40, { night: true });
SH2('t61b', at(61, 0.4), Bn(61), 'bahay', PY, [2.4, 1.8, -0.9], [1.5, 0.9, -3.3], 48, [2.3, 1.75, -1.05], [1.5, 0.9, -3.3], 44, { night: true });
SH2('t62', A(62) - 4, Bn(62), 'bahay', PY, [-1.25, 1.12, -2.55], [-2.02, 0.86, -2.7], 46, [-1.35, 1.1, -2.6], [-2.02, 0.86, -2.7], 40, { night: true });
TKC('t63', A(63) - 4, 'bahay', PY, 'nanX', 0, -1, 0.6, 0.54, { deg: 26, night: true });
// ENDING
SH2('e64', A(64) - 6, Bn(64), 'bahay', PY, [2.9, 1.6, -0.4], [-0.2, 0.95, -2.8], 56, [2.9, 2.4, -0.2], [-0.2, 0.9, -2.8], 58, { night: true });
SH2('e65', A(65) - 6, TT, 'bahay', NT, [1.6, 1.9, 2.6], [1.9, 2.0, 0.45], 42, [0.6, 2.7, 10.0], [0.4, 1.5, 0.0], 54, { night: true });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 8, 'iris'], [A(11) - 10, 'zoom'], [A(15) - 6, 'whip'], [A(18) - 10, 'iris'], [A(22) - 10, 'zoom'], [A(28) - 10, 'iris'], [A(31) - 10, 'whip'], [at(32, 0.25), 'zoom'], [at(32, 0.8), 'zoom'],
  [A(35) - 6, 'whip'], [A(41) - 10, 'iris'], [A(44) - 8, 'whip'], [A(49) - 6, 'whip'], [A(53) - 6, 'iris'], [A(58) - 10, 'zoom'], [A(64) - 6, 'whip']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 20 ? (f - (TT - 20)) / 20 : 0 });

// ===== overlays (no text in the first or last seconds; cards only in empty bands, never over a face) =====
export const OVERLAYS = [
  { a: A(4) + 10, b: at(4, 0.3), k: 'chip', text: 'NOONG BUO PA KAMI', col: '#ffd88a', y: 300 },
  { a: at(4, 0.55), b: Bn(4), k: 'name', name: 'TONTON', sub: 'ang bunso • 7 taon noon', col: '#c8302a', y: 1660 },
  { a: A(5) + 6, b: Bn(5), k: 'name', name: 'TATAY ROMY', sub: '', col: '#c8202a', y: 1660 },
  { a: A(6) + 4, b: Bn(6) + 4, k: 'name', name: 'ATE GRACE', sub: 'ang panganay', col: '#f2c84a', y: 1660 },
  { a: A(7) + 4, b: Bn(7) + 4, k: 'name', name: 'KUYA NONOY', sub: 'ang gitna', col: '#2a6ab0', y: 1660 },
  { a: A(9) + 4, b: Bn(9), k: 'name', name: 'NANAY CELIA', sub: '', col: '#f29ab0', y: 1660 },
  { a: A(13), b: at(13, 0.6) - 2, k: 'pcall', name: 'Nanay ❤', bg: '#cfe4f2', top: '#2a8a8a', t0: 8, y: 1640 },
  { a: A(18) - 2, b: at(18, 0.7), k: 'chip', text: 'DALAWANG TAON NA ANG NAKALIPAS', col: '#ffd88a', y: 300 },
  { a: A(28) - 4, b: at(28, 0.45), k: 'chip', text: 'NGAYONG DISYEMBRE', col: '#ffd88a', y: 300 },
  { a: at(34, 0.25), b: Bn(34) + 6, k: 'psend', y: 280 },
  { a: A(36) - 2, b: Bn(37) + 4, k: 'pcall', name: 'Ate Grace', bg: '#f2d8a0', top: '#b8a8e0', t0: 3, y: 1640 },
  { a: at(40, 0.1), b: Bn(40) + 6, k: 'pseen', y: 330 },
  { a: A(41) - 4, b: at(41, 0.55), k: 'chip', text: 'DISYEMBRE 24 • NOCHE BUENA', col: '#ffd88a', y: 300 },
];

// ===== world state =====
const inR = (f, a, b) => f >= a && f <= b;
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night || S.light === HM || S.light === NT;
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p); const pk = { parol: true };
  if (set === 'bahay') {
    const now = f >= A(41) || f < A(4);                                     // Noche Buena (hook + the end)
    pk.plates = f < A(4) || inR(f, A(10) - 6, Bn(10)) || inR(f, A(14) - 6, Bn(14)) || inR(f, A(17) - 6, Bn(17)) || inR(f, A(41) - 10, Bn(45)) || f >= A(58) - 10;
    pk.food = f < A(4) || is('f10', 'k32b', 'd17') || f >= A(41) - 10; pk.feast = pk.food && !is('d17'); pk.lechon = f >= A(58) - 10; pk.t2 = f >= A(58) - 10; pk.tPhoto = f >= A(58) - 10;
    pk.wake = pre('w'); pk.ladder = pre('f4') || is('f5', 'f6', 'f7', 'f8') || pre('n28') || is('n29', 'n30');
    pk.parolY = pre('f4') || is('f5', 'f6', 'f7', 'f8') ? lerp(1.55, 2.25, ss(win(f, A(5) - 10, A(8) + 40))) : 2.25; pk.parolR = pre('f') || is('k32b') ? 0 : 0.14;
    pk.parol = !(pk.wake) && !is('d11'); pk.xl = !pk.wake;
    pk.ap = is('k31a') ? ss(win(f, A(31) + 10, A(31) + 40)) : 0; pk.boxOut = is('k31a') ? f > at(31, 0.32) : (f >= at(31, 0.32) && f < A(41) - 10);
    pk.boxT = is('k31b', 'k32b', 'k32c', 'k33', 'k34');
    pk.radioOn = is('k32a', 'k32c', 'k33', 't61a', 't61b', 't62', 't63');
    pk.door = pre('g') || pre('n5') || pre('p5') || is('k44', 'e65', 'w27', 'd12', 'n30') ? 1 : 0;
    pk.gate = is('d12') ? ss(win(f, A(12), A(12) + 20)) : is('g46a') ? ss(win(f, A(46) - 12, A(46) + 10)) : (pre('g4') || is('g49', 'n50a', 'n50b', 'g51', 'n52a', 'n52b')) ? 1 : 0;
    pk.van = is('d12') ? [3.6, 5.4] : (pre('g4') || is('g49', 'n50a', 'n50b', 'g51', 'n52a', 'n52b', 'p55', 'e65')) ? [-3.2, 5.4] : null;
    const tx = (f2) => [lerp(-14, 1.6, ss(win(f2, A(49) - 6, at(49, 0.85)))), 5.6];
    pk.taxi = is('g49') ? tx(f) : (is('n50a', 'n50b', 'g51', 'n52a', 'n52b', 'p55', 'e65')) ? [1.6, 5.6] : null; pk.taxiDoor = is('n50a', 'n50b', 'g51', 'n52a') ? 1 : 0;
  }
  return { rain: 0, rainX: X.street, rainZ: 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: false, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false }, ks: { xmas: false, sgabi: false, flutes: false },
    pw: { taxi: null }, pk,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue lines only (Tonton's narration has no mouth). 32 and 62 are Tatay's cassette: 32 is seen in the flashback (the recording being made).
const SPK = { 2: 'nanay', 5: 'tatay', 6: 'grace', 7: 'nonoy', 9: 'nanay', 10: 'tatay', 13: 'grace', 16: 'nonoy', 19: 'tatay', 20: 'tonton', 23: 'grace', 24: 'nonoy', 25: 'grace', 26: 'nanay',
  29: 'nanay', 32: 'tatay', 33: 'tonton', 36: 'grace', 37: 'grace', 38: 'tonton', 39: 'grace', 42: 'nanay', 44: 'kap', 45: 'nanay', 46: 'grace', 47: 'nanay', 48: 'grace', 50: 'nonoy', 51: 'nanay',
  52: 'nonoy', 53: 'nonoy', 54: 'grace', 56: 'grace', 57: 'nonoy', 59: 'nanay', 63: 'nanay' };
const BASE = { tonH: 'tonton', tonD: 'tonton', tonB: 'tonton', nanX: 'nanay', nanD: 'nanay', nanB: 'nanay', nanY: 'nanay', grK: 'grace', grC: 'grace', grB: 'grace', grN: 'grace', grX: 'grace',
  noK: 'nonoy', noA: 'nonoy', noB: 'nonoy', noX: 'nonoy', taY: 'tatay', taP: 'tatay', kap: 'kap' };
const talking = (c, f) => { const b = BASE[c] || c; for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PH = [0, 0.02, 0.05];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), keep: o.keep }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const blend = (a, b) => ss(win(f, a, b));
  const B3 = (p, y = 0) => [X.bahay + p[0], y, p[1]], AP3 = (p, y = 0) => [X.airport + p[0], y, p[1]], H3 = (p, y = 0) => [X.hosp + p[0], y, p[1]], C3 = (p, y = 0) => [X.condo + p[0], y, p[1]];
  const SH_ = 0.48;
  const seat = (c, p, ry, o = {}) => sit(c, B3(p), ry, SH_, o);

  // ---------------- THE HOUSE ----------------
  if (set === 'bahay') {
    // Noche Buena, the two of them (hook, 41-45)
    if (f < A(4) || is('k41', 'k42', 'k43', 'k45')) {
      const n = seat('nanX', F1, 0, { seed: 3, ex: 'sad', armR: 'holdHi', armL: 'counter' }); prop('phone', 'nanX', 'hand', 1, PH, { s: 1.1 });
      const t = seat('tonH', F2, 0, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' });
      if (is('h1a', 'h1b')) { t.ex = 'cry'; t.armR = 'chest'; t.head = [0, -6, 0]; if (is('h1b')) { t.armL = 'open'; t.ex = f > at(1, 0.7) ? 'cry' : 'angry'; } }
      if (is('h2')) { n.ex = 'warm'; n.armR = 'holdHi'; n.head = [-14, 8, 0]; look(t, F2, F1, 30); }
      if (is('h3a', 'h3b', 'k41')) { n.head = [0, 16, 0]; t.head = [0, 12, 0]; }
      if (is('k42')) { n.ex = 'warm'; n.armR = 'counter'; n.armL = 'open'; look(n, F1, F2, 34); L.splice(L.indexOf(L.find((o) => o.p === 'phone')), 1); }
      if (is('k43')) { t.ex = 'cry'; t.head = [0, 14, 0]; }
      if (is('k45')) { n.ex = 'shock'; n.head = [0, -4, 0]; t.ex = 'shock'; t.head = [0, -4, 0]; n.ry = 12; t.ry = 18; }
      return done(); }
    // flashback: the parol (porch, day). Tatay on the ladder; Grace holds it; Nonoy has the lights; Tonton the tape
    if (pre('f4') || is('f5', 'f6', 'f7', 'f8')) {
      const turn = is('f5') || (is('f4b') && f > at(4, 0.8));
      const t = stand('taY', B3(LAD, LADY), turn ? -20 : 180, { seed: 5, ex: 'laugh', armL: 'reach', armR: 'reach', head: [0, -14, 0] });
      if (turn) { t.armR = 'open'; t.armL = 'hips'; t.head = [0, 6, 0]; } if (is('f6', 'f7', 'f8')) { t.ry = 180; t.armL = 'reach'; t.armR = 'reach'; t.ex = 'smile'; }
      t.noClip = true;
      const g = stand('grK', B3([1.35, 1.2]), face([1.35, 1.2], LAD), { seed: 6, ex: 'laugh', armL: 'reach', armR: 'reach', head: [0, -18, 0] }); if (is('f6')) { g.ry = 70; g.armR = 'chest'; g.armL = 'reach'; g.head = [0, -12, 0]; }
      const nn = stand('noK', B3([2.65, 1.35]), face([2.65, 1.35], LAD), { seed: 7, ex: 'grin', armL: 'holdHi', armR: 'holdHi', head: [0, -12, 0] }); if (is('f7')) { nn.armR = 'point'; nn.armL = 'holdHi'; nn.ex = 'laugh'; nn.ry = -40; }
      const tk = stand('tonK', B3([2.45, 0.75]), face([2.45, 0.75], [2.65, 1.35]), { seed: 8, ex: 'smile', armR: 'offer', armL: 'relax', head: [0, -16, 0] }); prop('tape', 'tonK', 'hand', 1, [0, 0, 0.04], { s: 1.2 });
      if (is('f8')) { tk.ex = 'laugh'; nn.armL = 'reach'; }
      const nm = stand('nanY', B3([-0.6, 0.6]), 30, { seed: 9, ex: 'laugh', armL: 'hips', armR: 'wave' }); if (is('f4b', 'f5', 'f6', 'f7')) L.splice(L.indexOf(nm), 1);
      return done(); }
    if (is('f9')) { const n = stand('nanY', B3([-2.5, -1.2]), lerp(-90, 70, blend(A(9) - 4, A(9) + 14)), { seed: 9, ex: 'laugh', armL: 'mouth', armR: 'hold' }); prop('cupK', 'nanY', 'hand', 1, [0, 0, 0.04], { s: 1 }); return done(); }
    // flashback dinner: Tatay stands at the head with his glass (10); the recording is made the same night (32)
    if (is('f10', 'k32b')) {
      const t = stand('taY', B3([-2.42, -2.7]), 90, { seed: 5, ex: 'laugh', armR: 'holdHi', armL: 'relax' }); prop('flute', 'taY', 'hand', 1, [0, 0, 0.03], { s: 1.2 });
      if (is('k32b')) { t.armR = 'holdHi'; t.armL = 'open'; t.ex = 'smile'; L.splice(L.indexOf(L.find((o) => o.p === 'flute')), 1); prop('tapeR', 'taY', 'hand', 1, [0, 0, 0.04], { s: 1 }); }
      const n = seat('nanY', F1, 0, { seed: 9, ex: 'laugh', armL: 'counter', armR: 'chest' }); look(n, F1, [-2.4, -2.7], 40);
      const g = seat('grK', F2, 0, { seed: 6, ex: 'laugh', armR: 'clap', armL: 'clap' }); look(g, F2, [-2.4, -2.7], 40);
      const nn = seat('noK', N1, 180, { seed: 7, ex: 'laugh', armR: 'wave' }); const tk = seat('tonK', N2, 180, { seed: 8, ex: 'laugh', armR: 'clap', armL: 'clap' });
      return done(); }
    // the empty nest: Nanay sets five plates (14); three at the table, two plates for no one (17)
    if (is('d14')) { const n = walk('nanD', A(14) - 6, Bn(14) - 10, [B3([0.4, -1.5]), B3([-0.35, -1.45]), B3([-1.15, -1.45])], { seed: 3, ex: 'sad', armLw: 'hold', armRw: 'hold', armL: 'reach', armR: 'reach', stride: 0.7, ry: 180 }); return done(); }
    if (is('d17')) { seat('taA', HEAD, 90, { seed: 5, ex: 'sad', armR: 'counter' }); seat('nanD', F1, 0, { seed: 3, ex: 'sad' }); const t = seat('tonD', F2, 0, { seed: 2, ex: 'sad' }); look(t, F2, N1, 30); return done(); }
    if (is('h13')) { const n = seat('nanD', F1, 0, { seed: 3, ex: 'sad', armR: 'holdHi' }); prop('phone', 'nanD', 'hand', 1, PH, { s: 1.1 }); n.head = [-10, 10, 0]; return done(); }
    // Grace leaves for Cebu (day, the gate)
    if (is('d12')) {
      const n = stand('nanD', B3([-0.8, 1.6]), 20, { seed: 3, ex: 'sad', armR: 'wave', armL: 'chest' }); const t = stand('taA', B3([-1.6, 1.5]), 15, { seed: 5, ex: 'smile', armR: 'wave', armL: 'relax' });
      const tk = stand('tonD', B3([0.9, 1.4]), -15, { seed: 2, ex: 'sad', armL: 'pocket', armR: 'relax' });
      const g = walk('grC', A(12) + 6, Bn(12) - 10, [B3([0.0, 1.5]), B3([0.0, 3.4]), B3([0.05, 4.5]), B3([1.4, 4.65])], { seed: 4, ex: 'sad', armLw: 'swing', armRw: 'wave', armR: 'wave', ry: 200 });
      const m = walk('mark', A(12) - 4, Bn(12) - 40, [B3([0.3, 2.4]), B3([0.2, 3.4]), B3([0.25, 4.5]), B3([2.1, 4.65])], { seed: 10, ex: 'smile', armLw: 'swing', armRw: 'hold', armR: 'hold' }); prop('case1', 'mark', 'hand', 1, [0, 0.02, 0], { s: 0.9 });
      look(n, [-0.8, 1.6], [0.4, 3.8], 40); look(t, [-1.6, 1.5], [0.4, 3.8], 40); look(tk, [0.9, 1.4], [0.4, 3.8], 40);
      return done(); }
    // the wake
    if (pre('w')) {
      sit('mr1', B3([-2.6, -2.35]), 20, SH_, { seed: 21, ex: 'sad' }); sit('mr2', B3([-2.05, -1.45]), 15, SH_, { seed: 22, ex: 'sad' }); sit('og5', B3([1.8, -2.35]), -20, SH_, { seed: 23, ex: 'sad' });
      const out = is('w27'); const g = out ? walk('grB', A(27) + 10, A(27) + 120, [B3(WG), B3([-0.5, -1.2]), B3([0, -0.3]), B3([0, 1.4])], { seed: 4, ex: 'cry', armLw: 'face', armRw: 'swing' }) : stand('grB', B3(WG), 90, { seed: 4, ex: 'angry', armR: 'point', armL: 'relax' });
      const n = stand('noB', B3(WN), out ? 160 : -90, { seed: 7, ex: 'angry', armL: 'hips', armR: 'open' });
      const m = stand('nanB', B3(WM), 0, { seed: 3, ex: 'cry', armL: 'chest', armR: 'relax' }); const t = stand('tonB', B3(WT), face(WT, WM), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
      if (is('w22')) { g.ry = 180; g.ex = 'cry'; g.armR = 'chest'; n.ry = 180; n.ex = 'sad'; n.armR = 'relax'; m.ry = 20; }
      if (is('w23')) { g.ex = 'cry'; g.armR = 'point'; n.ex = 'shock'; } if (is('w24')) { n.ex = 'angry'; n.armR = 'open'; n.armL = 'hips'; g.ex = 'cry'; g.armR = 'relax'; }
      if (is('w25')) { g.ex = 'stern'; g.armR = 'relax'; g.armL = 'relax'; } if (is('w26')) { m.ex = 'angry'; m.armR = 'open'; m.armL = 'open'; g.ex = 'shock'; n.ex = 'shock'; g.armR = 'relax'; n.armR = 'relax'; }
      if (is('w27')) { m.ex = 'cry'; m.armL = 'face'; n.ex = 'sad'; t.ex = 'cry'; if (f > A(27) + 150) L.splice(L.indexOf(n), 1); }
      if (out && f > A(27) + 118) L.splice(L.indexOf(g), 1);
      return done(); }
    // Nanay alone with the parol (dusk); Tonton watches from the doorway
    if (pre('n28') || is('n29', 'n30')) {
      const n = stand('nanD', B3(LAD, LADY), 180, { seed: 3, ex: 'sad', armL: 'reach', armR: 'reach', head: [0, -16, 0] }); n.noClip = true;
      if (is('n28b')) { n.armL = 'holdHi'; n.armR = 'holdHi'; } if (is('n29')) { n.ex = 'warm'; n.armR = 'reach'; n.armL = 'relax'; n.head = [0, -8, 0]; } if (is('n30')) { n.ex = 'cry'; n.armL = 'face'; n.armR = 'reach'; }
      if (is('n30')) { const t = stand('tonD', B3([0.1, 0.55]), face([0.1, 0.55], LAD), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax', head: [0, -10, 0] }); }
      return done(); }
    // the plan: the box from the aparador, the box on the table, the cassette, sending the voice
    if (is('k31a')) { const t = stand('tonD', B3(AP_), 90, { seed: 2, ex: 'sad', armL: 'reach', armR: 'reach' }); if (f > at(31, 0.32)) { t.armL = 'carry'; t.armR = 'carry'; t.ry = lerp(90, 160, blend(at(31, 0.32), at(31, 0.48))); prop('box', 'tonD', 'hand', 1, [-0.12, -0.12, 0.12], { s: 1.0 }); } return done(); }
    if (is('k31b', 'k34')) { const t = seat('tonD', F2, 0, { seed: 2, ex: 'sad', armR: 'reach', armL: 'counter' }); t.head = [-12, 14, 0];
      if (is('k34')) { t.armR = 'holdHi'; t.ex = 'stern'; t.head = [-6, 10, 0]; prop('phone', 'tonD', 'hand', 1, PH, { s: 1.1 }); } return done(); }
    if (is('k32a')) { const t = stand('tonD', B3([2.45, -3.95]), -150, { seed: 2, ex: 'sad', armR: 'reach', armL: 'relax' }); t.keep = true; return done(); }
    if (is('k32c', 'k33')) { const t = stand('tonD', B3([2.0, -3.9]), 0, { seed: 2, ex: 'cry', armL: 'face', armR: 'chest', head: [0, 8, 0] }); if (is('k33')) { t.armL = 'face'; t.armR = 'face'; t.head = [0, 18, 0]; } return done(); }
    // waiting for an answer (the porch bench, dusk)
    if (is('k35', 'k38', 'k40')) { const t = sit('tonD', B3([-2.0, 0.62]), 0, 0.47, { seed: 2, ex: 'sad', armR: 'holdHi', armL: 'counter' }); prop('phone', 'tonD', 'hand', 1, PH, { s: 1.1 }); t.head = [-8, 12, 0];
      if (is('k38')) { t.ex = 'warm'; t.head = [-14, 6, 0]; } if (is('k40')) { t.ex = 'sad'; t.head = [-4, 18, 0]; } return done(); }
    // the neighbour at the gate
    if (is('k44')) { const k = stand('kap', B3([0.0, 3.95]), 180, { seed: 31, ex: 'grin', armR: 'mouth', armL: 'wave' }); return done(); }
    // THE HOMECOMING (porch + gate, night)
    if (pre('g') || pre('n5') || pre('p5')) {
      const n = stand('nanX', B3(PN), 0, { seed: 3, ex: 'shock', armL: 'mouth', armR: 'chest' }); const t = stand('tonH', B3(PT), face(PT, [0.2, 3.0]), { seed: 2, ex: 'shock', armL: 'relax', armR: 'relax' });
      // Grace's family
      const gIn = is('g46a') ? walk('grX', A(46) - 6, at(46, 0.42), [B3([0.0, 4.6]), B3([0.1, 3.4]), B3(PG)], { seed: 4, ex: 'cry', armLw: 'swing', armRw: 'swing', run: true, stride: 1.15, ry: 180 }) : null;
      const g = gIn || stand('grX', B3(pre('p5') ? HG : PG), pre('p5') ? -90 : 180, { seed: 4, ex: 'cry', armL: 'reach', armR: 'reach' });
      if (pre('g4') || is('g51')) { if (is('g47')) { g.armL = 'wrap'; g.armR = 'wrap'; n.armL = 'wrap'; n.armR = 'wrap'; g.x = B3([0.35, 1.88])[0]; g.z = 1.88; g.hugs = 'nanX'; n.hugs = 'grX'; n.ex = 'cry'; g.ex = 'cry'; }
        if (is('g48a', 'g48b')) { g.mode = 'kneel'; g.kneel = is('g48a') ? blend(A(48), A(48) + 30) : 1; g.ex = 'cry'; g.armL = 'reach'; g.armR = 'reach'; g.head = [0, -14, 0]; n.ex = 'cry'; n.armL = 'reach'; n.armR = 'reach'; n.head = [0, 16, 0]; if (is('g48b')) { n.armL = 'chest'; n.armR = 'chest'; } } }
      if (is('g46b')) { g.ex = 'cry'; g.armR = 'open'; g.armL = 'chest'; }
      const fam = (pre('g') || pre('n5') || pre('p5'));
      if (fam) { const mk = is('g46a') ? walk('mark', A(46), at(46, 0.45) + 20, [B3([-0.2, 5.0]), B3([-0.2, 3.4]), B3([-0.6, 2.75])], { seed: 10, ex: 'smile', armLw: 'hold', armRw: 'hold', armL: 'hold', armR: 'hold', stride: 0.9, ry: 160 }) : stand('mark', B3([-0.6, 2.75]), pre('p5') ? 120 : 160, { seed: 10, ex: 'moved', armL: 'hold', armR: 'hold' });
        prop('bibingka', 'mark', 'hand', 1, [-0.12, -0.02, 0.1], { s: 1.2 }); mk.armL = mk.armR = 'carry';
        const kids = [['gab', [-1.25, 2.6], 30, [-0.9, 5.6]], ['liaP', [-1.0, 3.05], 60, [0.6, 5.7]]]; kids.forEach(([c, p, d, s0], i) => { if (is('g46a')) walk(c, A(46) + d, at(46, 0.5) + 20 + d, [B3(s0), B3([-0.1, 3.6]), B3([-0.4, 3.25]), B3([-1.0, 3.05]), B3(p)], { seed: 40 + i, ex: 'smile', armLw: 'swing', armRw: 'swing', stride: 0.7, ry: 170 }); else stand(c, B3(p), 165, { seed: 40 + i, ex: 'smile', armL: 'relax', armR: 'wave' }); }); }
      // Nonoy's family (taxi)
      if (is('n50a', 'n50b', 'g51', 'n52a', 'n52b') || pre('p5')) {
        const no = is('n50a') ? walk('noX', A(50) - 4, at(50, 0.55), [B3([1.6, 4.75]), B3([0.6, 4.2]), B3([0.25, 3.45]), B3(PNo)], { seed: 7, ex: 'cry', armLw: 'swing', armRw: 'swing', run: true, stride: 1.2, ry: 180 })
          : stand('noX', B3(pre('p5') ? HN : PNo), pre('p5') ? 90 : 180, { seed: 7, ex: 'cry', armL: 'open', armR: 'open' });
        if (is('n52a')) { no.ry = face(PNo, PT); no.ex = 'moved'; no.armR = 'chest'; no.armL = 'relax'; } if (is('n52b')) { no.ry = face(PNo, PG); no.ex = 'sad'; no.armL = 'relax'; no.armR = 'relax'; g.ry = face(PG, PNo); g.ex = 'sad'; g.armL = 'relax'; g.armR = 'relax'; }
        const fm = [['rnP', [1.15, 2.95], 8, 'suit'], ['beaP', [1.55, 2.55], 9], ['migo', [1.75, 2.95], 11]];
        fm.forEach(([c, p, s2, pr]) => { const dl = s2 === 8 ? 0 : s2 === 9 ? 18 : 36, s0 = s2 === 8 ? [2.1, 4.8] : s2 === 9 ? [2.5, 4.8] : [2.9, 4.85]; const o = is('n50a') ? walk(c, A(50) + 20 + dl, at(50, 0.9) + dl, [B3(s0), B3([0.35, 4.4]), B3([0.25, 3.4]), B3([0.7, 3.0]), B3(p)], { seed: s2, ex: 'smile', armLw: 'swing', armRw: pr ? 'hold' : 'swing', stride: 0.8, ry: 200 }) : stand(c, B3(p), 200, { seed: s2, ex: 'smile', armL: 'relax', armR: pr ? 'hold' : 'wave' }); if (pr) prop(pr, c, 'hand', 1, [0, 0.02, 0], { s: 0.85 }); });
        if (is('g51')) { n.ex = 'laugh'; n.armL = 'open'; n.armR = 'open'; n.head = [0, -4, 0]; }
        if (is('n50a', 'n50b')) { n.ex = 'shock'; n.armL = 'mouth'; } }
      if (pre('p5')) { g.ex = 'sad'; n.x = B3([-0.15, 1.75])[0]; n.z = 1.75; n.ry = face([-0.15, 1.75], [0.7, 1.3]); t.ry = face(PT, HN);
        const hug = (is('p54a') && f > at(54, 0.55)) || is('p54b', 'p55', 'p56'); const no = L.find((o) => o.c === 'noX');
        if (is('p53')) { no.ex = 'sad'; no.armR = 'chest'; no.armL = 'relax'; no.head = [0, 10, 0]; g.ex = 'moved'; g.armL = 'relax'; g.armR = 'relax'; }
        if (is('p54a') && !hug) { g.ex = 'cry'; g.armR = 'reach'; g.armL = 'reach'; }
        if (hug) { g.x = B3([0.9, 1.3])[0]; no.x = B3([0.48, 1.3])[0]; g.armL = g.armR = 'wrap'; no.armL = no.armR = 'wrap'; g.hugs = 'noX'; no.hugs = 'grX'; g.ex = is('p56') ? 'laugh' : 'cry'; no.ex = 'cry'; n.ex = 'moved'; n.armL = 'chest'; n.armR = 'chest'; t.ex = 'moved'; }
        if (is('p56')) { g.armR = 'open'; g.armL = 'wrap'; } if (is('p57')) { no.ex = 'laugh'; no.armR = 'point'; no.armL = 'relax'; no.head = [0, -16, 0]; g.ex = 'laugh'; n.ex = 'laugh'; t.ex = 'laugh'; } }
      if (is('g49')) { look(n, PN, [1.6, 5.6], 40); look(t, PT, [1.6, 5.6], 40); look(g, PG, [1.6, 5.6], 40); n.ex = 'shock'; }
      return done(); }
    // the full table
    if (pre('t') || is('e64')) {
      const lafs = is('t60') || is('t61b'); const ex = (e) => (lafs ? 'laugh' : e);
      const n = seat('nanX', F1, 0, { seed: 3, ex: ex('warm') }); const g = seat('grX', F2, 0, { seed: 4, ex: ex('smile') }); const t = seat('tonH', N1, 180, { seed: 2, ex: ex('smile') }); const no = seat('noX', N2, 180, { seed: 7, ex: ex('smile') });
      const ppl = [['mark', G1, 0, 10], ['liaP', G2, 0, 41], ['gab', G3, 0, 40], ['rnP', M1, 180, 8], ['beaP', M2, 180, 9], ['migo', M3, 180, 11]].map(([c, p, r, s2]) => seat(c, p, r, { seed: s2, ex: ex('smile') }));
      if (is('t59')) { n.ex = 'laugh'; n.armR = 'point'; n.armL = 'counter'; } if (is('t60')) { for (const o of [g, t, no, ...ppl]) { o.armR = 'wave'; } }
      if (is('t61b')) { ppl[1].armR = 'clap'; ppl[1].armL = 'clap'; ppl[2].armR = 'wave'; ppl[0].armR = 'chest'; }
      if (is('t63')) { n.ex = 'moved'; n.head = [-6, -6, 0]; n.armR = 'chest'; }
      for (const o of [g, ppl[0], ppl[1], ppl[2]]) if (!is('t59', 't63')) o.head = [Math.sin(f * 0.03 + o.seed) * 14, 4, 0];
      return done(); }
    // the ending: Nanay and Tonton at the door, waving
    if (is('e65')) { stand('nanX', B3([-0.25, 1.2]), 0, { seed: 3, ex: 'laugh', armR: 'wave' }); stand('tonH', B3([0.35, 1.25]), 0, { seed: 2, ex: 'laugh', armR: 'wave', armL: 'relax' });
      stand('gab', B3([1.2, 1.6]), 20, { seed: 40, ex: 'laugh', armR: 'wave', armL: 'wave' }); stand('beaP', B3([1.8, 1.8]), -20, { seed: 9, ex: 'laugh', armR: 'wave' }); return done(); }
    return done(); }

  // ---------------- AIRPORT ----------------
  if (set === 'airport') {
    const t = stand('taA', AP3(AF[0]), face(AF[0], AN), { seed: 5, ex: 'sad', armL: 'relax', armR: 'relax' }); const n = stand('nanD', AP3(AF[1]), face(AF[1], AN), { seed: 3, ex: 'cry', armL: 'face', armR: 'relax' });
    const tk = stand('tonD', AP3(AF[2]), face(AF[2], AN), { seed: 2, ex: 'sad', armL: 'pocket', armR: 'relax' });
    const no = stand('noA', AP3(AN), face(AN, AF[2]), { seed: 7, ex: 'sad', armR: 'hold', armL: 'relax' }); prop('case3', 'noA', 'hand', 1, [0, 0.02, 0], { s: 0.9 });
    if (is('a16')) { no.ex = 'moved'; no.armL = 'open'; }
    stand('og1', AP3([3.2, -2.6]), 180, { seed: 51, ex: 'neutral', armR: 'hold' }); stand('og2', AP3([4.4, -2.5]), 180, { seed: 52, ex: 'neutral' }); stand('og4', AP3([-3.6, -1.0]), 30, { seed: 53, ex: 'smile' });
    return done(); }

  // ---------------- HOSPITAL ----------------
  if (set === 'hosp') {
    const empty = is('p21');
    if (!empty) { const t = sit('taP', H3(TB), 0, 0.64, { seed: 5, ex: 'sad', armL: 'relax', armR: 'reach', straight: true, lean: -0.3, head: [14, 6, 0] }); if (is('p19')) { t.ex = 'warm'; t.head = [24, 4, 0]; } if (is('p20')) t.armR = 'relax'; }
    const tk = sit('tonB', H3(TS), -90, 0.48, { seed: 2, ex: 'sad', armR: 'reach', armL: 'counter' }); if (is('p20')) { tk.ex = 'cry'; tk.armR = 'chest'; }
    const n = stand('nanD', H3(NF), face(NF, TB), { seed: 3, ex: 'cry', armL: 'face', armR: 'chest' });
    if (empty) { L.splice(L.indexOf(tk), 1); L.splice(L.indexOf(n), 1); const n2 = stand('nanD', H3([0.95, 0.75]), -90, { seed: 3, ex: 'cry', armL: 'wrap', armR: 'wrap' }); const t2 = stand('tonB', H3([0.55, 0.75]), 90, { seed: 2, ex: 'cry', armL: 'wrap', armR: 'wrap' }); n2.hugs = 'tonB'; t2.hugs = 'nanD'; }
    return done(); }

  // ---------------- CONDO (Grace in Cebu) ----------------
  if (set === 'condo') {
    if (is('c13')) { const g = stand('grC', C3([0.2, -0.8]), 0, { seed: 4, ex: 'stern', armR: 'holdHi', armL: 'hips' }); prop('phone', 'grC', 'hand', 1, PH, { s: 1.1 }); g.head = [-10, 8, 0]; return done(); }
    const g = sit('grN', C3(GS), 0, 0.43, { seed: 4, ex: 'cry', armR: 'holdHi', armL: 'counter' }); prop('phone', 'grN', 'hand', 1, PH, { s: 1.1 }); g.head = [-10, 8, 0];
    if (is('c37')) { g.armL = 'face'; } if (is('c39')) { g.ex = 'shock'; g.armL = 'mouth'; }
    return done(); }
  return done();
};
