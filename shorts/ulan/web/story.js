// "Ang Tatlong Magkakaibigan sa Sitio Condring": shots, cameras, actors and overlays keyed to timing.js (30 fps). SARAH JEAN narrates.
// Sets: kwarto (his room), kwarto2 (her room), jhouse (her porch + gate), apt (his mother's kitchen), bahay (her family's table), court (bleachers at dusk), resto (the first-date place).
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
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 3.25), r = yaw / D, u = o.up1 != null ? lerp(o.up ?? 0.04, o.up1, t) : (o.up ?? 0.04); return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.12, 0], off: [Math.sin(r) * d, u, Math.cos(r) * d], fov: o.fov || 32, roll: o.roll }; };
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
// hall: stage front edge z -5.0 (top 1.07), podium at z -5.6, the speaker behind it at z -6.15; chairs face -z from z -2.6 (aisle x -0.5..0.5)
const HS = [-1.25, -3.55], HN = [-0.2, -2.95], HA = [-0.15, -4.15], POD = [0, -6.15], STG = 1.07;
// bundok: the river (water top 0.4) at z -29, Sitio Condring clearing beyond the arch (z -49)
const RK = [[5.6, -28.4], [6.5, -28.7], [7.4, -28.3]];
const SQ = [0.4, -56.6], SN = [1.35, -56.2], SA = [1.2, -57.3];
// gate (college): the bench at (-3.6, 0.4); the street at z 5.5
const GS = [-1.6, 1.4], GL = [-0.8, 2.0], GN = [-0.3, 1.05], GA = [-1.05, 0.55];
// school corridor: lockers on the left wall (x -1.92)
const CL = [-1.35, -2.2], CN = [-0.65, -1.85], CS = [0.95, 1.6];
// plaza: kiosk at z -5.2 (base radius 2.4)
const PL = [-0.35, -1.7], PN = [0.25, -1.7], PA = [1.15, -1.25], PS = [0.1, 0.55];
// party: house front z -4, banner over x -1.0
const YN = [-1.0, -2.55], YA = [-0.1, -2.35], YL = [-1.9, -2.3], YS = [0.6, 1.0];
// karinderya: the counter front z -1.05, cook at z -1.95; Hunter's table at (1.25, 0.65), benches at z 0.2 and 1.1 (seat 0.47)
const KC = [0.25, -1.95], KH0 = [0.3, 4.2], KHC = [0.25, -0.62], KT = [1.25, 0.65], KHS = [1.45, 1.1], KSS = [1.0, 0.2], KSV = [0.35, 0.55], BS = 0.47;
// boarding house: bed front edge z -0.52, top 0.48
const RB = [-0.55, -0.42], RBS = 0.48;
// gate after the ceremony (day)
const AS = [-2.7, 0.2], AH = [-3.35, 0.0], AN = [0.75, 0.4], AA = [1.45, -0.1];
// church: couple at z -4.15, the priest on the altar platform (top 0.3) at z -5.45
const WS = [-0.36, -4.15], WH = [0.36, -4.15], WP = [0, -5.45];
// resto (ending): the family stands in front of the middle table
const ES = [-0.35, 0.85], EH = [0.45, 0.9], EK1 = [1.0, 1.35], EK2 = [-1.0, 1.4];

// ===== shots =====
const DY = 'day', NT = 'night', DU = 'dusk', HL = 'hall', HM = 'home', FL = 'flash', PY = 'party', RE = 'resto';
const SIT = { at: [X.bundok, 0, -57], span: 14 }, RIV = { at: [X.bundok + 6, 0, -28], span: 12 };
const ON = (o) => ({ ...o });
// HOOK (graduation day, the front of the hall)
TKS('h1', 0, 'hall', HL, 'sjG', 90, 0.6, 0.5, { fov: 33, dy: -0.1 });
TKC('h1b', at(1, 0.62), 'hall', HL, 'niG', face(HN, HS), -1, 0.62, 0.56, { deg: 26 });
TKC('h2', A(2) - 6, 'hall', HL, 'niG', face(HN, HS), 1, 0.56, 0.5, { deg: 28 });
SH2('h3', A(3) - 6, Bn(3) + 12, 'hall', HL, [0.9, 1.25, 1.2], [0, 1.4, 8.5], 44, [0.8, 1.3, 0.6], [0, 1.5, 6.5], 40);
// SITIO CONDRING (flashback: the river, then the sitio)
SH2('s4', A(4) - 10, at(4, 0.55), 'bundok', FL, [6.5, 1.25, -23.4], [6.5, 0.7, -28.5], 46, [6.5, 1.15, -24.4], [6.5, 0.75, -28.5], 42, RIV);
SH2('s4b', at(4, 0.55), Bn(4) + 6, 'bundok', FL, [9.5, 1.1, -25.5], [6.5, 0.75, -28.5], 44, [9.2, 1.05, -25.9], [6.5, 0.8, -28.5], 40, RIV);
TKS('s5', A(5) - 4, 'bundok', FL, 'anK', 0, 0.5, 0.45, { ...RIV, dy: -0.08, fov: 34 });
TKS('s6', A(6) - 4, 'bundok', FL, 'niK', 0, 0.48, 0.44, { ...RIV, dy: -0.08, fov: 34 });
SH2('s7', A(7) - 8, at(7, 0.5), 'bundok', DY, [0.9, 1.5, -52.6], [0.9, 1.0, -56.8], 46, [0.9, 1.45, -53.3], [0.9, 1.05, -56.8], 42, SIT);
TKC('s7b', at(7, 0.5), 'bundok', DY, 'niC', face(SN, SQ), -1, 0.6, 0.54, { ...SIT, deg: 30 });
TKC('s8', A(8) - 4, 'bundok', DY, 'niC', face(SN, SQ), 1, 0.56, 0.5, { ...SIT, deg: 30 });
TKC('s9', A(9) - 4, 'bundok', DY, 'sjC', face(SQ, SN), -1, 0.58, 0.52, { ...SIT, deg: 30, dy: 0.1 });
// SI LIAM (the college gate)
SH2('l10', A(10) - 8, at(10, 0.55), 'gate', DU, [-1.2, 1.5, 5.0], [-1.2, 1.1, 1.2], 46, [-1.2, 1.45, 4.3], [-1.2, 1.15, 1.4], 42);
TKC('l10b', at(10, 0.55), 'gate', DU, 'sjC', face(GS, GL), -1, 0.56, 0.5, { deg: 30, dy: 0.1 });
TKC('l11', A(11) - 4, 'gate', DU, 'liC', face(GL, GS), 1, 0.58, 0.52, { deg: 30 });
SH2('l12', A(12) - 8, Bn(12) + 4, 'gate', DY, [-0.4, 1.55, 6.3], [-0.4, 1.15, 1.55], 50, [-0.4, 1.5, 5.9], [-0.4, 1.18, 1.55], 48);
TKC('l13', A(13) - 6, 'school', DY, 'niC', face(CN, CL), -1, 0.52, 0.48, { deg: 36 });
TKC('l13b', at(13, 0.55), 'school', DY, 'liC', face(CL, CN), -1, 0.56, 0.5, { deg: 32 });
TKC('l14', A(14) - 6, 'school', DY, 'sjC', 180, 1, 0.58, 0.52, { deg: 24, dy: 0.12 });
// ANG PAGTATAKSIL (the plaza at night)
SH2('p15', A(15) - 8, at(15, 0.6), 'plaza', NT, [0.1, 1.5, 4.6], [0.1, 1.2, -1.0], 46, [0.1, 1.45, 3.4], [0.0, 1.2, -1.4], 40, { night: true });
TKS('p15b', at(15, 0.6), 'plaza', NT, 'liC', 0, 0.6, 0.62, { fov: 46, dy: -0.4, night: true });
TKS('p16', A(16) - 4, 'plaza', NT, 'sjP', 180, 0.52, 0.46, { fov: 33, night: true, kicks: [[A(16) + 2, 0.012]] });
TKC('p17', A(17) - 4, 'plaza', NT, 'liC', face(PL, PS), -1, 0.56, 0.5, { deg: 28, night: true });
TKC('p18', A(18) - 4, 'plaza', NT, 'niC', face(PN, PS), 1, 0.56, 0.5, { deg: 28, night: true });
TKC('p19', A(19) - 4, 'plaza', NT, 'sjP', face(PS, PA), -1, 0.56, 0.5, { deg: 32, night: true });
TKC('p20', A(20) - 4, 'plaza', NT, 'anC', face(PA, PS), 1, 0.56, 0.5, { deg: 30, night: true });
TKS('p21', A(21) - 6, 'plaza', NT, 'sjP', 180, 0.56, 0.48, { fov: 33, dy: -0.1, night: true });
// HINDI PA DOON NATAPOS (Nice's party; the corridor; leaving the sitio)
SH2('d22', A(22) - 8, at(22, 0.6), 'party', PY, [-0.6, 1.5, 2.4], [-0.9, 1.3, -2.6], 46, [-0.7, 1.45, 1.5], [-0.95, 1.3, -2.6], 40, { night: true });
TKC('d22b', at(22, 0.6), 'party', PY, 'sjP', face(YS, YN), 1, 0.56, 0.5, { deg: 30, night: true, dy: 0.1 });
TKC('d23', A(23) - 4, 'party', PY, 'niY', face(YN, YS), -1, 0.58, 0.52, { deg: 30, night: true });
SH2('d24', A(24) - 8, at(24, 0.55), 'school', DY, [0.3, 1.55, 5.2], [0.1, 1.1, -1.2], 46, [0.35, 1.5, 4.4], [0.2, 1.15, -0.4], 42);
TKC('d24b', at(24, 0.55), 'school', DY, 'sjC', 0, -1, 0.56, 0.5, { deg: 26, dy: 0.1 });
TKC('d25', A(25) - 4, 'school', DY, 'anC', face(CL, CN), 1, 0.56, 0.5, { deg: 30 });
SH2('d26', A(26) - 8, Bn(26) + 8, 'bundok', DU, [0.3, 1.6, -45.0], [0, 1.1, -52], 44, [0.2, 1.5, -44.2], [0, 1.15, -50.5], 40, { at: [X.bundok, 0, -50], span: 14 });
// SI HUNTER (the boarding house, the karinderya)
SH2('k27', A(27) - 8, at(27, 0.5), 'rent', HM, [0.9, 1.45, 1.4], [-0.5, 0.85, -0.5], 50, [0.75, 1.4, 1.15], [-0.5, 0.85, -0.5], 46, { night: true, lampK: 0.8 });
SH2('k27b', at(27, 0.5), Bn(27) + 4, 'karin', DY, [-1.6, 1.6, 2.9], [0.3, 1.2, -1.6], 48, [-1.4, 1.55, 2.4], [0.3, 1.25, -1.7], 44);
SH2('k28', A(28) - 6, at(28, 0.55), 'karin', DY, [-2.0, 1.5, -0.55], [0.3, 1.2, 4.0], 50, [-1.8, 1.45, -0.35], [0.25, 1.2, 0.2], 46);
TKC('k28b', at(28, 0.55), 'karin', DY, 'huT', 180, -1, 0.6, 0.54, { deg: 28 });
TKC('k29', A(29) - 4, 'karin', DY, 'huT', 180, 1, 0.56, 0.5, { deg: 30 });
TKC('k30', A(30) - 4, 'karin', DY, 'sjW', 0, -1, 0.56, 0.5, { deg: 26 });
TKC('k31', A(31) - 4, 'karin', DY, 'huT', 180, 1, 0.54, 0.48, { deg: 30 });
SH2('k32', A(32) - 8, at(32, 0.55), 'karin', NT, [1.25, 1.5, -1.0], [1.26, 1.0, 1.0], 52, [1.25, 1.47, -0.85], [1.26, 1.02, 1.0], 48, { night: true, lampK: 1.2 });
TKC('k32b', at(32, 0.55), 'karin', NT, 'sjH', 180, -1, 0.56, 0.5, { deg: 34, night: true, lampK: 1.2 });
TKC('k33', A(33) - 4, 'karin', NT, 'huT', 180, 1, 0.58, 0.52, { deg: 34, night: true, lampK: 1.2 });
TKC('k33b', at(33, 0.6), 'karin', NT, 'sjH', 180, -1, 0.54, 0.48, { deg: 34, night: true, lampK: 1.2 });
TKC('k34', A(34) - 4, 'karin', NT, 'sjH', 180, -1, 0.56, 0.5, { deg: 30, night: true, lampK: 1.2 });
TKC('k35', A(35) - 6, 'rent', HM, 'sjH', 0, -1, 0.58, 0.52, { deg: 26, night: true, lampK: 0.8, dy: 0.12 });
// GRADUATION
SH2('g36', A(36) - 8, at(36, 0.6), 'hall', HL, [-1.2, 1.5, -5.9], [-1.0, 1.3, 2.0], 50, [-1.2, 1.45, -5.6], [-1.2, 1.3, -1.5], 44);
TKC('g37', A(37) - 4, 'hall', HL, 'niG', face(HN, HS), 1, 0.56, 0.5, { deg: 28 });
TKC('g38', A(38) - 2, 'hall', HL, 'anG', face(HA, HS), -1, 0.56, 0.5, { deg: 28 });
TKS('g39', A(39) - 4, 'hall', HL, 'sjG', 90, 0.56, 0.5, { fov: 33, dy: 0.1 });
SH2('g40', A(40) - 8, at(40, 0.55), 'hall', HL, [1.6, 2.3, -1.6], [0, 2.3, -6.2], 46, [1.3, 2.35, -2.4], [0, 2.4, -6.2], 40);
SH2('g40b', at(40, 0.55), Bn(40) + 4, 'hall', HL, [2.4, 1.95, -3.2], [-0.3, 2.2, -6.3], 48, [2.1, 1.95, -3.4], [0.0, 2.25, -6.3], 42);
TKS('g41', A(41) - 4, 'hall', HL, 'sjG', 180, 0.56, 0.48, { fov: 33, dy: -0.06, up: 0.0 });
TKS('g41b', at(41, 0.5), 'hall', HL, 'huS', 0, 0.62, 0.56, { fov: 33, up: -0.1 });
TKS('g42', A(42) - 4, 'hall', HL, 'huS', 0, 0.6, 0.54, { fov: 33, up: -0.12 });
TKS('g42b', at(42, 0.32), 'hall', HL, 'sjG', 180, 0.54, 0.48, { fov: 33, up: 0.0 });
TKS('g42c', at(42, 0.52), 'hall', HL, 'huS', 15, 0.56, 0.5, { fov: 33, up: -0.12 });
TKS('g42d', at(42, 0.78), 'hall', HL, 'sjG', 180, 0.5, 0.44, { fov: 33, up: 0.0 });
TKS('g43', A(43) - 4, 'hall', HL, 'niG', 180, 0.54, 0.5, { fov: 33, up: 0.0 });
// KARMA (outside the college gate)
SH2('a44', A(44) - 8, at(44, 0.6), 'gate', DY, [0.0, 1.55, -0.6], [-1.2, 1.2, 3.0], 46, [-0.1, 1.5, -0.45], [-0.6, 1.2, 1.7], 42, { kal: { college: true } });
TKC('a44b', at(44, 0.6), 'gate', DY, 'sjG', 90, -1, 0.58, 0.52, { deg: 30, kal: { college: true } });
TKC('a45', A(45) - 4, 'gate', DY, 'liG', face([-0.3, 1.4], AN), 1, 0.56, 0.5, { deg: 32, kal: { college: true } });
TKC('a46', A(46) - 4, 'gate', DY, 'anG', face(AA, AN), 1, 0.56, 0.5, { deg: 32, kal: { college: true } });
TKC('a47', A(47) - 4, 'gate', DY, 'niG', face(AN, AA), 1, 0.56, 0.5, { deg: 40, kal: { college: true } });
TKC('a48', A(48) - 6, 'gate', DY, 'sjG', 90, 1, 0.58, 0.52, { deg: 30, kal: { college: true } });
SH2('a48b', at(48, 0.62), Bn(48) + 4, 'gate', DY, [2.95, 1.55, 2.6], [1.1, 1.15, 0.15], 50, [2.75, 1.5, 2.35], [1.1, 1.18, 0.15], 46, { kal: { college: true } });
TKC('a49', A(49) - 4, 'gate', DY, 'sjG', 90, -1, 0.56, 0.5, { deg: 26, kal: { college: true } });
// ENDING (the chapel, the restaurant)
SH2('w50', A(50) - 10, at(50, 0.55), 'church', HL, [0, 1.6, 2.2], [0, 1.3, -4.6], 46, [0, 1.55, 0.6], [0, 1.35, -4.6], 40);
TKC('w50b', at(50, 0.55), 'church', HL, 'sjBr', 90, -1, 0.56, 0.5, { deg: 32 });
TKC('w51', A(51) - 4, 'church', HL, 'huB', -90, 1, 0.56, 0.5, { deg: 32 });
TKC('w51b', at(51, 0.6), 'church', HL, 'sjBr', 90, -1, 0.54, 0.48, { deg: 32 });
SH2('e52', A(52) - 8, at(52, 0.55), 'resto', RE, [0.05, 1.45, 3.9], [0.05, 1.15, 0.6], 56, [0.05, 1.42, 3.5], [0.05, 1.18, 0.6], 52, { night: true });
TKC('e52b', at(52, 0.55), 'resto', RE, 'kd2', 0, 1, 0.5, 0.46, { deg: 20, night: true, dy: -0.06 });
TKS('e53', A(53) - 6, 'resto', RE, 'sjE', 0, 0.56, 0.5, { fov: 33, night: true });
SH2('e53b', at(53, 0.62), TT, 'resto', RE, [0.05, 1.42, 3.4], [0.05, 1.2, 0.6], 50, [0.05, 1.5, 4.2], [0.05, 1.15, 0.6], 56, { night: true });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(7) - 8, 'zoom'], [A(10) - 8, 'whip'], [A(13) - 6, 'whip'], [A(15) - 8, 'iris'], [A(22) - 8, 'whip'], [A(24) - 8, 'whip'], [A(26) - 8, 'zoom'], [A(27) - 8, 'iris'],
  [A(32) - 8, 'zoom'], [A(35) - 6, 'whip'], [A(36) - 8, 'iris'], [A(44) - 8, 'whip'], [A(50) - 10, 'iris'], [A(52) - 8, 'zoom']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 20 ? (f - (TT - 20)) / 20 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: A(4) + 8, b: at(4, 0.45), k: 'chip', text: 'SITIO CONDRING', col: '#ffd88a', y: 300 },
  { a: A(5), b: Bn(5) + 4, k: 'name', name: 'ANGELICA', sub: 'kababata', col: '#e85a8a', y: 1640 },
  { a: A(6) - 2, b: Bn(6) + 10, k: 'name', name: 'NICE', sub: 'kababata', col: '#d8283a', y: 1640 },
  { a: A(9), b: Bn(9) + 4, k: 'name', name: 'SARAH JEAN', sub: '"Sargen" • ako', col: '#5aa0d8', y: 1640 },
  { a: A(10) + 6, b: at(10, 0.5), k: 'chip', text: 'KOLEHIYO', col: '#ffd88a', y: 300 },
  { a: A(11), b: Bn(11) + 4, k: 'name', name: 'LIAM', sub: 'unang pag-ibig', col: '#4a6a9a', y: 1640 },
  { a: at(14, 0.3), b: Bn(14) + 6, k: 'chatDel', y: 360 },
  { a: A(28) + 30, b: at(28, 0.55) + 20, k: 'name', name: 'HUNTER', sub: 'suki sa karinderya', col: '#8a8e94', y: 1640 },
  { a: at(35, 0.42), b: Bn(35) + 6, k: 'schol' },
  { a: A(36) - 2, b: at(36, 0.6), k: 'chip', text: 'ARAW NG GRADUATION', col: '#ffd88a', y: 300 },
  { a: at(41, 0.5), b: Bn(41), k: 'name', name: 'HUNTER VILLAREAL', sub: 'Chairman, Villareal Foundation', col: '#1f3a6a', y: 1640 },
  { a: A(50) - 2, b: at(50, 0.45), k: 'chip', text: 'PAGKALIPAS NG ILANG TAON', col: '#ffd88a', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id);
  const kal = { ...(S.kal || {}) }; if (set === 'bundok' && (is('s4', 's4b', 's5', 's6'))) kal.splash = [6.5, 0.42, -28.5, 0.9];
  return { rain: 0, rainX: X.street, rainZ: 0, kwDay: false,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal, sg: { stall: false, banP: true }, ks: { xmas: false, sgabi: false, flutes: false, door: 0 },
    pw: { tree: false, pot: true }, pk: { parol: false, xl: false }, lp: null,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue only; her narration has no mouth. Line 40 is the emcee (Liam's voice track).
const SPK = { 1: 'sj', 2: 'nice', 5: 'ang', 6: 'nice', 8: 'nice', 11: 'liam', 13: 'nice', 16: 'sj', 17: 'liam', 18: 'nice', 20: 'ang', 23: 'nice', 25: 'ang', 29: 'hunter', 30: 'sj', 31: 'hunter', 33: 'hunter',
  37: 'nice', 38: 'ang', 40: 'emc', 42: 'hunter', 43: 'nice', 45: 'liam', 46: 'ang', 47: 'nice', 49: 'sj', 51: 'hunter', 53: 'sj' };
const base = (c) => (c.startsWith('sj') ? 'sj' : c.startsWith('ni') ? 'nice' : c.startsWith('an') ? 'ang' : c.startsWith('li') ? 'liam' : c.startsWith('hu') ? 'hunter' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PH = [0, 0.02, 0.05];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), noClip: o.noClip }); };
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
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];

  // ---------------- GRADUATION HALL ----------------
  if (set === 'hall') { const H3 = at_(X.hall);
    // the seated graduates (rows face -z) and the trio in front of the stage
    const crowd = () => { [['gM', -3.5, 0], ['gF', -2.5, 0], ['gM2', 2.5, 0], ['gF2', 3.5, 0], ['gF3', -3.5, 1], ['gM3', 1.5, 1]].forEach(([c, x, r], i) => {
      const o = sit(c, H3([x, -2.6 + r * 1.1]), 180, 0.48, { seed: 10 + i, ex: 'neutral', armL: 'counter', armR: 'counter' }); if (f > A(40)) { o.ex = 'shock'; o.head = [0, -12, 0]; if (f > A(41) + 20) { o.armL = 'clap'; o.armR = 'clap'; o.ex = 'laugh'; } } }); };
    if (is('h3')) { walk('huS', A(3) - 6, Bn(3) + 12, [H3([0, 8.4], 0), H3([0, 5.4], 0)], { seed: 4, ex: 'warm', armLw: 'swing', armRw: 'swing', stride: 0.95 }); return done(); }
    if (is('g36')) { crowd(); walk('sjG', A(36) - 8, at(36, 0.9), [H3([0, 4.5]), H3([0, -1.8]), H3(HS)], { seed: 2, ex: 'neutral', armLw: 'swing', armRw: 'swing', stride: 0.9, ry: 90 });
      stand('niG', H3(HN), face(HN, HS), { seed: 3, ex: 'grin', armL: 'hips', armR: 'relax' }); stand('anG', H3(HA), face(HA, HS), { seed: 5, ex: 'grin', armL: 'cross', armR: 'cross' }); return done(); }
    crowd();
    const sj = stand('sjG', H3(HS), 90, { seed: 2, ex: 'sad', armL: 'relax', armR: 'hold' }); prop('dipl', 'sjG', 'hand', 1, [0, -0.02, 0.04], { s: 1.0 });
    const ni = stand('niG', H3(HN), face(HN, HS), { seed: 3, ex: 'grin', armL: 'hips', armR: 'point' }); const an = stand('anG', H3(HA), face(HA, HS), { seed: 5, ex: 'grin', armL: 'cross', armR: 'cross' });
    look(sj, HS, [0.3, -3.55], 40); look(ni, HN, HS, 30); look(an, HA, HS, 30);
    if (pre('h')) { sj.ex = is('h1') ? 'angry' : 'sad'; if (is('h1') && f > at(1, 0.6)) sj.ex = 'cry'; if (is('h2')) { ni.ex = 'laugh'; ni.armR = 'point'; } }
    if (is('g37')) { ni.ex = 'laugh'; ni.armR = 'open'; }
    if (is('g38')) { an.ex = 'laugh'; an.armR = 'mouth'; an.armL = 'hips'; }
    if (is('g39')) { sj.ex = 'stern'; sj.head = [0, -4, 0]; }
    // the emcee at the podium (line 40), then Hunter walks in from the right of the stage and takes the podium
    const onStage = f >= A(40) - 8;
    if (onStage) { const emX = f > at(41, 0.15) ? [-2.2, -6.4] : POD; const em = stand('emc', H3(emX, STG), f > at(41, 0.15) ? 30 : 0, { seed: 7, ex: 'laugh', armR: f > at(41, 0.15) ? 'clap' : 'hold', armL: f > at(41, 0.15) ? 'clap' : 'open' }); if (f <= at(41, 0.15)) prop('mic', 'emc', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 });
      const hu = f > at(40, 0.7) ? walk('huS', at(40, 0.85), at(41, 0.45), [H3([4.6, -6.5], STG), H3([1.2, -6.4], STG), H3(POD, STG)], { seed: 4, ex: 'warm', armLw: 'swing', armRw: 'swing', ry: 0, stride: 0.95 }) : null;
      if (hu && f > at(41, 0.45)) { hu.armR = 'open'; hu.armL = 'counter'; }
      if (hu && pre('g42')) { hu.ex = f > at(42, 0.78) ? 'moved' : 'warm'; hu.armR = f > at(42, 0.8) ? 'point' : 'open'; if (f > at(42, 0.8)) hu.head = [-12, 6, 0]; }
      if (f >= A(40) - 8) { sj.ry = 180; ni.ry = 180; an.ry = 180; sj.head = [0, -14, 0]; ni.head = [0, -14, 0]; an.head = [0, -14, 0]; L.splice(L.findIndex((o) => o.p === 'dipl'), 1); sj.armR = 'relax'; }
      if (f > A(41)) { sj.ex = 'shock'; ni.ex = 'shock'; an.ex = 'shock'; }
      if (f > at(41, 0.3)) { sj.armL = 'mouth'; }
      if (pre('g42')) { sj.ex = f > at(42, 0.5) ? 'moved' : 'shock'; sj.armL = f > at(42, 0.5) ? 'chest' : 'mouth'; sj.armR = f > at(42, 0.5) ? 'chest' : 'relax'; ni.ex = 'shock'; an.ex = 'shock'; an.armL = 'mouth'; }
      if (is('g43')) { ni.ex = 'shock'; ni.armL = 'mouth'; ni.armR = 'relax'; sj.ex = 'moved'; } }
    return done(); }

  // ---------------- SITIO CONDRING (bundok) ----------------
  if (set === 'bundok') { const B3 = at_(X.bundok);
    if (pre('s4') || is('s5', 's6')) {
      const kids = [['sjK', 2], ['niK', 3], ['anK', 5]].map(([c, s], i) => { const p = RK[i]; const o = stand(c, B3(p), (i - 1) * -12, { seed: s, ex: 'laugh', armL: 'wave', armR: 'open', noClip: true }); o.y = 0.06 * Math.abs(Math.sin(f * 0.22 + i)); return o; });
      if (is('s5')) { kids[2].ex = 'laugh'; kids[2].armR = 'point'; kids[2].armL = 'chest'; }
      if (is('s6')) { kids[1].ex = 'laugh'; kids[1].armR = 'wave'; kids[1].armL = 'hips'; }
      return done(); }
    if (pre('s7') || is('s8', 's9')) {
      const sj = stand('sjC', B3(SQ), face(SQ, SN), { seed: 2, ex: 'warm', armR: 'hold', armL: 'relax' }); const ni = stand('niC', B3(SN), face(SN, SQ), { seed: 3, ex: 'grin', armL: 'hips', armR: 'point' });
      const an = stand('anC', B3(SA), face(SA, SQ), { seed: 5, ex: 'grin', armL: 'cross', armR: 'cross' }); look(sj, SQ, SN, 30); look(ni, SN, SQ, 30); look(an, SA, SN, 30);
      const has = f < at(8, 0.45); prop('bagN', has ? 'sjC' : 'niC', 'hand', has ? 1 : -1, [0, -0.06, 0.02], { s: 0.8 });
      if (!has) { ni.armL = 'hold'; ni.armR = 'chest'; ni.ex = 'laugh'; sj.armR = 'open'; sj.ex = 'shock'; }
      if (is('s8') && has) { ni.armR = 'reach'; ni.ex = 'shy'; }
      if (is('s9')) { sj.ex = 'sad'; sj.armR = 'relax'; sj.head = [0, 12, 0]; }
      return done(); }
    if (is('d26')) { walk('sjC', A(26) - 8, Bn(26) + 8, [B3([0, -57.5]), B3([0, -48.5])], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'hold', stride: 0.8 }); prop('duffel', 'sjC', 'hand', 1, [0, -0.1, 0.0], { s: 0.9 }); return done(); }
    return done(); }

  // ---------------- COLLEGE GATE ----------------
  if (set === 'gate') { const G3 = at_(X.gate);
    if (pre('l1')) {
      const sj = stand('sjC', G3(GS), face(GS, GL), { seed: 2, ex: 'shy', armR: 'hold', armL: 'hold' }); prop('books', 'sjC', 'hand', 1, [0, -0.02, 0.06], { s: 1.4 });
      const li = is('l10') ? walk('liC', A(10) - 8, at(10, 0.5), [G3([1.6, 3.6]), G3(GL)], { seed: 4, ex: 'grin', armLw: 'swing', armRw: 'swing', ry: face(GL, GS), stride: 0.9 }) : stand('liC', G3(GL), face(GL, GS), { seed: 4, ex: 'grin', armR: 'offer', armL: 'pocket' });
      if (!li.moving) look(li, GL, GS, 30); look(sj, GS, GL, 30);
      if (is('l12')) { const QS = [-1.35, 1.6], QL = [-0.75, 1.75], QN = [0.0, 1.35], QA = [0.62, 1.6]; const pl = (o, p, ry) => { o.x = X.gate + p[0]; o.z = p[1]; o.ry = ry; };
        pl(sj, QS, face(QS, [0.3, 3.0])); pl(li, QL, face(QL, [0.3, 3.0])); sj.ex = 'laugh'; sj.armL = 'open'; li.ex = 'grin'; li.armR = 'wave'; li.mode = 'stand'; li.armL = 'pocket'; li.head = breath(f, 4);
        const ni = stand('niC', G3(QN), face(QN, [-1.2, 3.0]), { seed: 3, ex: 'shy', armL: 'chest', armR: 'wave' }); const an = stand('anC', G3(QA), face(QA, [-0.6, 4.0]), { seed: 5, ex: 'grin', armL: 'relax', armR: 'wave' }); look(ni, QN, QL, 40); look(an, QA, QL, 40); look(sj, QS, QN, 40); look(li, QL, QN, 40); }
      if (is('l11')) { sj.ex = 'shy'; }
      return done(); }
    // after the ceremony: Liam walks in hand in hand with another girl; Nice and Angelica turn on each other; Sarah Jean watches beside Hunter
    const sj = stand('sjG', G3(AS), 90, { seed: 2, ex: 'neutral', armL: 'relax', armR: 'hold' }); prop('dipl', 'sjG', 'hand', 1, [0, -0.02, 0.04], { s: 1.0 });
    const hu = stand('huS', G3(AH), 80, { seed: 4, ex: 'warm', armL: 'pocket', armR: 'relax' });
    const ni = stand('niG', G3(AN), face(AN, [-0.3, 1.4]), { seed: 3, ex: 'shock', armL: 'relax', armR: 'relax' }); const an = stand('anG', G3(AA), face(AA, AN), { seed: 5, ex: 'sad', armL: 'cross', armR: 'cross' });
    const li = walk('liG', A(44) - 8, at(44, 0.8), [G3([-1.6, 3.4]), G3([-0.3, 1.4])], { seed: 4, ex: 'grin', armLw: 'swing', armRw: 'reach', armR: 'reach', ry: face([-0.3, 1.4], AN), stride: 0.85 });
    const gw = walk('nwG', A(44) - 8, at(44, 0.8), [G3([-2.15, 3.15]), G3([-0.85, 1.75])], { seed: 8, ex: 'grin', armLw: 'reach', armRw: 'swing', armL: 'reach', ry: face([-0.85, 1.75], AN), stride: 0.85 });
    look(sj, AS, AN, 40); look(hu, AH, AS, 40); look(ni, AN, [-0.3, 1.4], 30); look(an, AA, AN, 30); if (!li.moving) look(li, [-0.3, 1.4], AN, 30); if (!gw.moving) look(gw, [-0.85, 1.75], [-0.3, 1.4], 40);
    if (is('a45')) { li.ex = 'sad'; li.armL = 'open'; ni.ex = 'cry'; }
    if (f > A(46) - 6) { ni.ry = face(AN, AA); an.ry = face(AA, AN); look(ni, AN, AA, 30); look(an, AA, AN, 30); }
    if (is('a46')) { an.ex = 'angry'; an.armR = 'point'; an.armL = 'hips'; ni.ex = 'cry'; }
    if (is('a47')) { ni.ex = 'angry'; ni.armR = 'point'; ni.armL = 'open'; an.ex = 'angry'; }
    if (pre('a48')) { sj.ex = 'sad'; ni.ex = 'cry'; an.ex = 'cry'; an.armL = 'face'; if (is('a48b')) { ni.ry = face(AN, [2.6, 2.25]) - 12; an.ry = face(AA, [2.6, 2.25]) + 12; ni.head = breath(f, 3); an.head = breath(f, 5); } }
    if (is('a49')) { sj.ex = 'warm'; sj.armR = 'chest'; L.splice(L.findIndex((o) => o.p === 'dipl'), 1); ni.ex = 'cry'; an.ex = 'sad'; look(ni, AN, AS, 40); look(an, AA, AS, 40); }
    return done(); }

  // ---------------- SCHOOL CORRIDOR ----------------
  if (set === 'school') { const C3 = at_(X.school);
    if (pre('l13') || is('l14')) {
      const li = stand('liC', C3(CL), face(CL, CN), { seed: 4, ex: 'grin', armL: 'pocket', armR: 'relax' }); const ni = stand('niC', C3(CN), face(CN, CL), { seed: 3, ex: 'shy', armL: 'chest', armR: 'reach' }); look(li, CL, CN, 30); look(ni, CN, CL, 30);
      if (is('l13b')) { li.ex = 'laugh'; li.armR = 'chest'; }
      if (is('l14')) { const sj = stand('sjC', C3(CS), 180, { seed: 2, ex: 'sad', armR: 'hold', armL: 'hold' }); prop('books', 'sjC', 'hand', 1, [0, -0.02, 0.06], { s: 1.4 }); look(sj, CS, CN, 40); }
      return done(); }
    // rumors: Angelica whispers to Nice and a classmate; Sarah Jean walks past with her books
    const an = stand('anC', C3(CL), face(CL, CN), { seed: 5, ex: 'grin', armL: 'mouth', armR: 'relax' }); const ni = stand('niC', C3(CN), face(CN, CL), { seed: 3, ex: 'laugh', armL: 'mouth', armR: 'relax' });
    const gf = stand('gF2', C3([-0.95, -2.8]), face([-0.95, -2.8], CL), { seed: 9, ex: 'shock', armL: 'mouth', armR: 'relax' }); look(an, CL, CN, 30); look(ni, CN, CL, 30);
    if (is('d24', 'd24b')) { const sj = walk('sjC', A(24) - 8, at(24, 0.7), [C3([0.7, -3.6]), C3([0.7, 1.0])], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: 0, stride: 0.85 }); prop('books', 'sjC', 'hand', 1, [0, -0.02, 0.06], { s: 1.4 }); if (!sj.moving) { sj.ry = 0; sj.head = headTo([0.7, 1.0], 0, CN, f, 2, 40); } an.head = headTo(CL, an.ry, [sj.x - X.school, sj.z], f, 5, 40); ni.head = headTo(CN, ni.ry, [sj.x - X.school, sj.z], f, 3, 40); }
    if (is('d25')) { an.ex = 'laugh'; an.armL = 'mouth'; an.armR = 'point'; }
    return done(); }

  // ---------------- THE PLAZA (night) ----------------
  if (set === 'plaza') { const P3x = at_(X.plaza);
    const li = stand('liC', P3x(PL), 0, { seed: 4, ex: 'grin', armL: 'relax', armR: 'reach' }); const ni = stand('niC', P3x(PN), 0, { seed: 3, ex: 'laugh', armL: 'reach', armR: 'relax' }); const an = stand('anC', P3x(PA), face(PA, PS), { seed: 5, ex: 'grin', armL: 'cross', armR: 'cross' });
    const sj = is('p15', 'p15b') ? walk('sjP', A(15) - 8, at(15, 0.95), [P3x([0.4, 5.2]), P3x(PS)], { seed: 2, ex: 'neutral', armLw: 'swing', armRw: 'swing', ry: 180, stride: 0.85 }) : stand('sjP', P3x(PS), 180, { seed: 2, ex: 'shock', armL: 'mouth', armR: 'relax' });
    if (is('p15', 'p15b')) { li.head = headTo(PL, 0, PN, f, 4, 50); ni.head = headTo(PN, 0, PL, f, 3, 50); if (f > at(15, 0.85)) { sj.ex = 'shock'; } }
    else { look(li, PL, PS, 30); look(ni, PN, PS, 30); look(an, PA, PS, 30); }
    if (is('p16')) { sj.ex = 'shock'; sj.armL = 'mouth'; li.ex = 'shock'; ni.ex = 'shock'; }
    if (is('p17')) { li.ex = 'sad'; li.armL = 'open'; sj.ex = 'cry'; }
    if (is('p18')) { ni.ex = 'angry'; ni.armR = 'point'; sj.ex = 'cry'; }
    if (is('p19')) { sj.ex = 'cry'; sj.armL = 'relax'; sj.armR = 'chest'; sj.ry = face(PS, PA); look(sj, PS, PA, 30); }
    if (is('p20')) { an.ex = 'stern'; an.armL = 'hips'; an.armR = 'open'; }
    if (is('p21')) { sj.ex = 'cry'; sj.armL = 'face'; sj.armR = 'chest'; sj.head = [0, 16, 0]; ni.ex = 'grin'; }
    return done(); }

  // ---------------- NICE'S PARTY ----------------
  if (set === 'party') { const Y3 = at_(X.party);
    const ni = stand('niY', Y3(YN), face(YN, YS), { seed: 3, ex: 'laugh', armL: 'hips', armR: 'open' }); const an = stand('anC', Y3(YA), face(YA, YN), { seed: 5, ex: 'laugh', armL: 'clap', armR: 'clap' }); const li = stand('liC', Y3(YL), face(YL, YN), { seed: 4, ex: 'grin', armL: 'pocket', armR: 'relax' });
    const sj = stand('sjP', Y3(YS), face(YS, YN), { seed: 2, ex: 'sad', armL: 'relax', armR: 'chest' }); look(sj, YS, YN, 30); look(an, YA, YN, 40); look(li, YL, YN, 40); look(ni, YN, YS, 30);
    ni.ry += 14 * Math.sin(f * 0.06); if (is('d23')) { ni.armR = 'point'; ni.armL = 'hips'; ni.ex = 'laugh'; } if (is('d22b')) { sj.ex = 'cry'; }
    return done(); }

  // ---------------- THE BOARDING HOUSE ----------------
  if (set === 'rent') { const R3 = at_(X.rent);
    if (is('k27')) { const sj = sit('sjH', R3(RB), 0, RBS, { seed: 2, ex: 'sad', armL: 'counter', armR: 'hold' }); add({ p: 'duffel', at: R3([0.25, -0.75], 0.0), ry: 20, s: 0.9 }); prop('books', 'sjH', 'hand', 1, [0, -0.02, 0.06], { s: 1.4 }); sj.head = [0, 14, 0]; return done(); }
    const sj = sit('sjH', R3(RB), 0, RBS, { seed: 2, ex: 'shock', armL: 'hold', armR: 'hold' }); prop('env', 'sjH', 'hand', 1, [0, 0.0, 0.06], { s: 1.2, rx: -0.6 }); sj.head = [0, 18, 0];
    if (f > at(35, 0.5)) { sj.ex = 'moved'; sj.armL = 'mouth'; } return done(); }

  // ---------------- THE KARINDERYA ----------------
  if (set === 'karin') { const K3 = at_(X.karin);
    if (pre('k32') || pre('k33') || is('k34')) { // evening review at Hunter's table
      const S2 = [0.94, 1.1], H2 = [1.56, 1.1]; const sj = sit('sjH', K3(S2), 180, BS, { seed: 2, ex: 'warm', armL: 'counter', armR: 'counter' }); const hu = sit('huT', K3(H2), 180, BS, { seed: 4, ex: 'warm', armL: 'counter', armR: 'point' }); look(sj, S2, H2, 40); look(hu, H2, S2, 40);
      if (pre('k33')) { hu.ex = 'stern'; hu.armR = 'chest'; if (is('k33b')) { sj.ex = 'moved'; } }
      if (is('k34')) { sj.ex = 'moved'; sj.armR = 'chest'; hu.ex = 'warm'; hu.armR = 'reach'; }
      if (is('k32')) { sj.ex = 'laugh'; hu.ex = 'laugh'; }
      if (is('k32b', 'k33b', 'k34')) { hu.armR = 'counter'; }
      return done(); }
    const sj = stand('sjW', K3(KC), 0, { seed: 2, ex: 'warm', armL: 'counter', armR: 'counter' });
    if (is('k27b')) { sj.armR = 'hold'; sj.armL = 'hold'; prop('plate', 'sjW', 'hand', 1, [0, 0.0, 0.08], { s: 1.0 }); return done(); }
    const hu = walk('huT', A(28) - 6, at(28, 0.5), [K3(KH0), K3([0.3, 1.8]), K3(KHC)], { seed: 4, ex: 'grin', armLw: 'swing', armRw: 'swing', ry: 180, stride: 0.85 });
    if (!hu.moving) { look(hu, KHC, KC, 30); look(sj, KC, KHC, 30); }
    if (is('k29')) { hu.ex = f > at(29, 0.55) ? 'shy' : 'grin'; hu.armR = f > at(29, 0.55) ? 'chest' : 'point'; sj.ex = 'neutral'; }
    if (is('k30')) { sj.ex = 'laugh'; sj.armR = 'point'; hu.ex = 'laugh'; }
    if (is('k31')) { hu.ex = 'laugh'; hu.armR = 'wave'; sj.ex = 'shy'; }
    return done(); }

  // ---------------- THE CHAPEL ----------------
  if (set === 'church') { const W3 = at_(X.church);
    const sj = stand('sjBr', W3(WS), 90, { seed: 2, ex: 'moved', armL: 'hold', armR: 'hold' }); const hu = stand('huB', W3(WH), -90, { seed: 4, ex: 'warm', armL: 'relax', armR: 'relax' });
    prop('bouquet', 'sjBr', 'hand', 1, [0, -0.04, 0.06], { s: 1.0 });
    const pr = stand('pari', W3(WP, 0.3), 0, { seed: 6, ex: 'warm', armL: 'hold', armR: 'open' });
    [['gw1', -1.5], ['gw2', -2.3], ['gw4', 1.5], ['gw6', 2.3]].forEach(([c, x], i) => { const g = sit(c, W3([x, -3.2]), 180, 0.48, { seed: 11 + i, ex: 'warm', armL: 'counter', armR: 'counter' }); if (i === 1 || i === 3) g.ex = 'moved'; });
    if (sj.ry === 90) { look(sj, WS, WH, 30); look(hu, WH, WS, 30); }
    if (pre('w51')) { hu.ex = 'moved'; hu.armR = 'reach'; sj.ex = 'moved'; }
    return done(); }

  // ---------------- THE RESTAURANT (the ending) ----------------
  if (set === 'resto') { const R3 = at_(X.resto);
    const sj = stand('sjE', R3(ES), 6, { seed: 2, ex: 'warm', armL: 'relax', armR: 'wave' }); const hu = stand('huE', R3(EH), -6, { seed: 4, ex: 'laugh', armL: 'relax', armR: 'wave' });
    const k1 = stand('kd1', R3(EK1), -10, { seed: 12, ex: 'laugh', armL: 'wave', armR: 'hips' }); const k2 = stand('kd2', R3(EK2), 10, { seed: 13, ex: 'laugh', armL: 'hips', armR: 'wave' });
    k1.y = 0.05 * Math.abs(Math.sin(f * 0.25)); k2.y = 0.05 * Math.abs(Math.sin(f * 0.25 + 1.3));
    if (is('e53')) { sj.armR = 'chest'; sj.ex = 'warm'; sj.head = [0, 0, 0]; }
    if (is('e53b')) { sj.armR = 'wave'; hu.armR = 'wave'; }
    return done(); }
  return done();
};
