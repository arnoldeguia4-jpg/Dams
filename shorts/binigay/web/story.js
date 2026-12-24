// "Binigay Ko ang Lahat": shots, cameras, actors and overlays keyed to timing.js (30 fps). LEO narrates.
// Sets: ihaw (Tatay's barbecue stall at the kanto), hall (the oath-taking), gardenR (behind the hall), bahay (Leo's house), hotelK (the hotel kitchen), open (the restaurant "Ihaw ni Tatay").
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
// ihaw: Leo behind the grill, the buyer spots, Nanay behind the side table, the stools (seat 0.45) by the low table
const LG = [-0.35, -1.5], BY = [0.25, -0.15], BY2 = [1.0, -0.2], NC = [1.35, -1.6], ST1 = [-2.0, -0.3], ST2 = [-2.6, -1.0], MOT = [-4.0, -2.2];
// hall: Leo's seat (row 0), the inductees on the stage (y 1.07, z -6.9)
const HL = [1.5, -2.6], STG = 1.07;
// gardenR: the couple on the path, Leo at the doors, then Leo closer
const GB = [0.55, 2.45], GM = [0.55, 2.05], GL0 = [0.0, -3.0], GL = [0.15, 0.85], GB2 = [-0.35, 2.35], GM2 = [1.05, 2.0];
// bahay: T1 head chair / far chair, the papag edge
const KH = [-1.95, -2.7], NF = [-1.15, -3.45], PG1 = [1.65, -0.95], PG2 = [1.65, -1.6];
// hotelK: Chef and Leo face to face in front of the prep table
const CHF = [-0.75, 0.55], CLE = [0.75, 0.55];
// open (the restaurant): Leo at the front grill, Nanay on the sidewalk, the interior table chair, the motor
const LR = [-2.7, -2.92], NR = [-1.65, -1.75], LIN = [1.4, -3.78], MOTR = [-5.4, -1.45];

// ===== shots =====
const DY = 'day', NI = 'night', HM = 'home', DK = 'dusk';
const N = { night: true }, FB = { fx: { warm: 0.42, vig: 0.55, bloom: 0.34 } };
// HOOK: the oath-taking, the ring in his pocket, what he saw behind the hall
TKC('h1', 0, 'hall', HM, 'leoP', 180, 1, 0.5, 0.42, { deg: 28 });
SH2('h2', A(2) - 6, Bn(2) + 4, 'hall', HM, [0.0, 1.75, -0.6], [-0.6, 1.95, -6.8], 50, [0.05, 1.8, -1.2], [-0.6, 1.95, -6.8], 42);
SH2('h3a', A(3) - 6, at(3, 0.55), 'gardenR', DK, [1.9, 1.6, 5.6], [0.3, 1.2, -0.2], 46, [1.75, 1.58, 5.2], [0.3, 1.2, -0.2], 42);
TKC('h3b', at(3, 0.55), 'gardenR', DK, 'leoP', 0, -1, 0.48, 0.42, { deg: 26 });
TKC('h4', A(4) - 6, 'gardenR', DK, 'leoP', 0, 1, 0.5, 0.44, { deg: 30, dy: -0.22 });
// ANG IHAWAN NI TATAY
SH2('i5', A(5) - 10, at(5, 0.6), 'ihaw', DK, [-1.0, 1.65, 3.9], [-0.2, 1.2, -1.0], 46, [-0.9, 1.6, 3.3], [-0.25, 1.2, -1.0], 42);
TKC('i5b', at(5, 0.6), 'ihaw', DK, 'leo', 0, -1, 0.5, 0.44, { deg: 32 });
SH2('i6a', A(6) - 4, at(6, 0.4), 'ihaw', DK, [-2.4, 1.3, 0.4], [-4.0, 0.75, -2.2], 46, [-2.6, 1.25, 0.2], [-4.0, 0.75, -2.2], 40);
TKC('i6b', at(6, 0.4), 'ihaw', DK, 'leo', 0, -1, 0.46, 0.4, { deg: 30 });
TKC('i7', A(7) - 4, 'ihaw', DK, 'coraA', face(NC, LG), 1, 0.5, 0.45, { deg: 30 });
SH2('i8a', A(8) - 4, at(8, 0.45), 'ihaw', DK, [1.6, 1.55, 3.4], [0.4, 1.15, -0.6], 46, [1.3, 1.5, 3.0], [0.3, 1.15, -0.6], 42);
TKC('i8b', at(8, 0.45), 'ihaw', DK, 'bia', 180, 1, 0.5, 0.44, { deg: 30 });
// ANG PAG-IBIG NA WALANG TIRA
TKC('l9a', A(9) - 4, 'ihaw', DK, 'bia', 180, -1, 0.48, 0.44, { deg: 32 });
TKC('l9b', at(9, 0.62), 'ihaw', DK, 'leo', 0, -1, 0.46, 0.42, { deg: 34 });
SH2('l10', A(10) - 8, Bn(10) + 4, 'ihaw', NI, [-4.4, 1.5, 4.6], [0.4, 1.25, 3.1], 40, [-4.2, 1.48, 4.5], [-1.6, 1.25, 3.1], 44, { ...N, ...FB });
TKC('l11a', A(11) - 6, 'ihaw', DK, 'leo', 0, 1, 0.5, 0.44, { deg: 30 });
SH2('l11b', at(11, 0.45), Bn(11) + 4, 'ihaw', DK, [0.4, 1.6, 2.4], [-0.3, 1.3, -1.4], 40);
TKC('l12', A(12) - 4, 'hotelK', HM, 'chef', 90, 1, 0.52, 0.46, { deg: 36 });
TKC('l13', A(13) - 4, 'ihaw', NI, 'bia', 180, -1, 0.48, 0.42, { ...N, deg: 32 });
TKC('l14', A(14) - 4, 'ihaw', NI, 'leo', 0, -1, 0.46, 0.42, { ...N, deg: 34 });
TKC('l15', A(15) - 4, 'bahay', HM, 'cora', face([0.05, -0.6], [-0.95, -1.05]), -1, 0.5, 0.46, { ...N, deg: 30, lampK: 0.85 });
TKC('l16', A(16) - 4, 'bahay', HM, 'leoN', face([-0.95, -1.05], [0.05, -0.6]), 1, 0.46, 0.42, { ...N, deg: 30, lampK: 0.85 });
SH2('l17a', A(17) - 6, at(17, 0.5), 'ihaw', NI, [2.5, 1.55, -0.55], [-0.05, 1.3, -0.85], 42, [2.3, 1.52, -0.6], [-0.05, 1.3, -0.85], 38, N);
SH2('l17b', at(17, 0.5), Bn(17) + 6, 'ihaw', NI, [-0.6, 1.55, 2.1], [-0.74, 1.3, -0.34], 38, [-0.65, 1.52, 1.8], [-0.74, 1.3, -0.34], 32, N);
// LAHAT, IBINIGAY
SH2('a18a', A(18) - 10, at(18, 0.5), 'ihaw', NI, [0.9, 1.7, 3.6], [-0.3, 1.1, -1.2], 44, [0.7, 1.65, 3.1], [-0.3, 1.1, -1.2], 40, N);
TKC('a18b', at(18, 0.5), 'ihaw', NI, 'leo', 0, -1, 0.46, 0.4, { ...N, deg: 32 });
SH2('a19', A(19) - 4, Bn(19) + 4, 'ihaw', DK, [0.6, 1.45, 3.4], [-0.05, 0.9, -0.8], 46, [0.5, 1.42, 3.0], [-0.05, 0.9, -0.8], 42);
TKC('a20', A(20) - 4, 'ihaw', DK, 'biaC', 180, -1, 0.48, 0.44, { deg: 32 });
TKC('a21', A(21) - 4, 'ihaw', DK, 'leo', 0, -1, 0.46, 0.42, { deg: 32 });
SH2('a22a', A(22) - 4, at(22, 0.55), 'ihaw', DY, [-3.7, 1.5, 1.9], [-3.75, 1.05, -1.3], 46, [-3.7, 1.48, 1.5], [-3.75, 1.05, -1.3], 42);
SH2('a22b', at(22, 0.55), Bn(22) + 4, 'ihaw', DY, [-5.3, 1.5, 1.0], [-3.0, 1.25, -1.1], 42, [-5.1, 1.48, 0.8], [-3.0, 1.25, -1.1], 38);
TKC('a23', A(23) - 4, 'ihaw', DY, 'cora', face([-2.2, -1.0], [-3.0, -0.9]), 1, 0.5, 0.46, { deg: 30 });
TKC('a24', A(24) - 4, 'ihaw', DY, 'leoN', face([-3.0, -0.9], [-2.2, -1.0]), 1, 0.46, 0.42, { deg: 30 });
SH2('a25', A(25) - 4, Bn(25) + 4, 'ihaw', NI, [-1.75, 1.3, -2.25], [-2.0, 1.2, -0.3], 44, [-1.8, 1.28, -2.1], [-2.0, 1.2, -0.3], 40, N);
TKC('a26', A(26) - 4, 'ihaw', DK, 'mar', 180, 1, 0.5, 0.44, { deg: 32 });
TKC('a27a', A(27) - 4, 'ihaw', DK, 'leo', 0, -1, 0.46, 0.42, { deg: 32 });
SH2('a27b', at(27, 0.45), Bn(27) + 8, 'ihaw', DK, [1.6, 1.55, 3.6], [-0.6, 1.15, 0.6], 46, [1.4, 1.52, 3.3], [-2.6, 1.15, 1.0], 46);
// ANG MGA SENYALES
SH2('s28', A(28) - 10, Bn(28) + 4, 'ihaw', NI, [-1.45, 1.45, -2.4], [-1.3, 1.1, -0.4], 48, [-1.5, 1.42, -2.25], [-1.3, 1.1, -0.4], 44, N);
TKC('s29', A(29) - 4, 'ihaw', NI, 'biaC', 180, 1, 0.48, 0.44, { ...N, deg: 32 });
SH2('s30', A(30) - 4, Bn(30) + 4, 'ihaw', NI, [-1.75, 1.35, 0.05], [-2.0, 0.6, -0.95], 44, [-1.8, 1.25, -0.05], [-2.0, 0.6, -0.95], 38, N);
TKC('s31', A(31) - 4, 'ihaw', NI, 'biaC', 180, -1, 0.48, 0.44, { ...N, deg: 32 });
TKC('s32', A(32) - 4, 'ihaw', NI, 'leo', 0, -1, 0.48, 0.42, { ...N, deg: 32 });
// ANG ARAW NG OATH-TAKING
TKC('o33', A(33) - 10, 'ihaw', DK, 'leo', 0, 1, 0.48, 0.42, { deg: 30, dy: 0.12 });
TKC('o34', A(34) - 4, 'ihaw', DY, 'leoP', 0, -1, 0.5, 0.42, { deg: 30, dy: -0.2 });
SH2('o35a', A(35) - 8, at(35, 0.55), 'gardenR', DK, [1.9, 1.6, 5.6], [0.3, 1.2, -0.2], 44, [1.6, 1.55, 4.8], [0.45, 1.3, 1.2], 36);
TKC('o35b', at(35, 0.55), 'gardenR', DK, 'leoP', 0, 1, 0.46, 0.42, { deg: 28 });
TKC('o36', A(36) - 4, 'gardenR', DK, 'marP', face(GM2, GL), 1, 0.48, 0.44, { deg: 30 });
TKC('o37', A(37) - 4, 'gardenR', DK, 'biaW', face(GB2, GL), -1, 0.48, 0.44, { deg: 30 });
TKC('o38', A(38) - 4, 'gardenR', DK, 'leoP', face(GL, GB2), -1, 0.46, 0.4, { deg: 30 });
TKC('o39', A(39) - 4, 'gardenR', DK, 'biaW', face(GB2, GL), -1, 0.46, 0.4, { deg: 30 });
TKC('o40', A(40) - 10, 'bahay', HM, 'leoP', 0, 1, 0.5, 0.42, { ...N, deg: 30, lampK: 0.7, dy: 0.12 });
// WALANG NATIRA
SH2('w41a', A(41) - 10, at(41, 0.4), 'ihaw', NI, [1.0, 1.6, 4.4], [-0.2, 1.1, -1.2], 46, [0.9, 1.55, 3.9], [-0.2, 1.1, -1.2], 42, N);
SH2('w41b', at(41, 0.4), Bn(41) + 4, 'bahay', HM, [0.1, 1.4, -0.75], [1.6, 0.85, -0.95], 48, [0.25, 1.36, -0.8], [1.6, 0.85, -0.95], 42, { ...N, lampK: 0.6 });
SH2('w42', A(42) - 4, Bn(42) + 4, 'bahay', HM, [0.0, 1.3, -1.25], [1.65, 0.85, -1.28], 46, [0.1, 1.28, -1.25], [1.65, 0.85, -1.28], 40, { ...N, lampK: 0.75 });
TKC('w43', A(43) - 4, 'bahay', HM, 'cora', -90, 1, 0.48, 0.44, { ...N, deg: 30, lampK: 0.75, dy: -0.1 });
TKC('w44', A(44) - 4, 'bahay', HM, 'leoS', -90, -1, 0.46, 0.4, { ...N, deg: 30, lampK: 0.75, dy: -0.1 });
TKC('w45a', A(45) - 4, 'bahay', HM, 'cora', -90, 1, 0.5, 0.46, { ...N, deg: 30, lampK: 0.75, dy: -0.15 });
SH2('w45b', at(45, 0.55), Bn(45) + 6, 'bahay', HM, [0.15, 1.2, -1.3], [1.65, 0.75, -1.25], 40, [0.3, 1.18, -1.3], [1.65, 0.75, -1.25], 34, { ...N, lampK: 0.8 });
// ANG PAGBANGON
SH2('r46', A(46) - 10, Bn(46) + 4, 'ihaw', DK, [-1.0, 1.65, 3.6], [-0.2, 1.2, -1.0], 44, [-0.9, 1.6, 3.0], [-0.25, 1.2, -1.0], 38);
TKC('r47', A(47) - 4, 'ihaw', DK, 'leo', 0, 1, 0.5, 0.44, { deg: 30, dy: 0.12 });
SH2('r48', A(48) - 4, Bn(48) + 4, 'hotelK', HM, [0.3, 1.6, 3.3], [0.3, 1.2, 0.6], 46, [0.3, 1.58, 3.0], [0.3, 1.2, 0.6], 42);
TKC('r49', A(49) - 4, 'hotelK', HM, 'chef', 90, 1, 0.5, 0.45, { deg: 36 });
TKC('r50', A(50) - 4, 'hotelK', HM, 'leoP', -90, -1, 0.46, 0.42, { deg: 36 });
// ANG BALIK
SH2('b51a', A(51) - 10, at(51, 0.5), 'open', DY, [1.4, 1.9, 8.4], [0.0, 2.55, -3.0], 50, [1.2, 1.85, 7.6], [0.0, 2.45, -3.0], 48);
TKC('b51b', at(51, 0.5), 'open', DY, 'leoC', 0, 1, 0.5, 0.44, { deg: 30 });
SH2('b52', A(52) - 4, Bn(52) + 4, 'open', DY, [-3.6, 1.3, 1.6], [-5.4, 0.85, -1.45], 44, [-3.9, 1.28, 1.3], [-5.4, 0.9, -1.45], 38);
SH2('b53', A(53) - 8, Bn(53) + 4, 'open', NI, [2.6, 1.5, -6.4], [1.4, 0.95, -4.0], 44, [2.4, 1.45, -6.1], [1.4, 0.95, -4.0], 40, N);
TKC('b54', A(54) - 4, 'open', NI, 'leoCn', 180, 1, 0.5, 0.46, { ...N, deg: 30, dy: 0.12 });
TKC('b55', A(55) - 4, 'open', NI, 'leoCn', 180, -1, 0.46, 0.42, { ...N, deg: 30 });
TKC('b56', A(56) - 4, 'open', NI, 'leoCn', 180, 1, 0.48, 0.44, { ...N, deg: 30, dy: 0.12 });
// ARAL
TKC('e57', A(57) - 10, 'open', DK, 'coraO', face(NR, LR), 1, 0.5, 0.46, { deg: 30 });
TKC('e58b', A(58) - 4, 'open', NI, 'leoCn', 180, -1, 0.64, 0.56, { ...N, deg: 30, dy: -0.3 });
SH2('e59', A(59) - 6, Bn(59) + 4, 'open', NI, [-2.6, 1.55, 3.6], [-3.9, 1.2, -1.6], 42, [-2.9, 1.52, 3.0], [-3.9, 1.2, -1.6], 36, N);
SH2('e60', A(60) - 4, TT, 'open', NI, [-2.9, 1.52, 3.0], [-3.9, 1.2, -1.6], 36, [-1.0, 2.4, 9.6], [-1.6, 2.4, -2.4], 50, N);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(5) - 12, 'iris'], [A(10) - 10, 'zoom'], [A(12) - 6, 'whip'], [A(13) - 6, 'whip'], [A(15) - 6, 'whip'], [A(17) - 8, 'whip'], [A(18) - 12, 'iris'], [A(22) - 6, 'whip'],
  [A(25) - 6, 'whip'], [A(28) - 12, 'iris'], [A(33) - 12, 'iris'], [A(35) - 10, 'zoom'], [A(40) - 12, 'iris'], [A(41) - 12, 'iris'], [at(41, 0.4) - 6, 'whip'], [A(46) - 12, 'iris'], [A(48) - 6, 'whip'],
  [A(51) - 12, 'iris'], [A(53) - 10, 'iris'], [A(57) - 12, 'iris'], [A(58) - 6, 'whip']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 24 ? (f - (TT - 24)) / 24 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: at(5, 0.35), b: Bn(5), k: 'name', name: 'LEO', sub: 'tindero ng barbecue sa kanto', col: '#3a6a8a', y: 1640 },
  { a: at(7, 0.15), b: Bn(7) + 4, k: 'name', name: 'NANAY CORA', sub: 'ang nanay ko', col: '#9a7ac0', y: 1640 },
  { a: at(8, 0.55), b: Bn(8) + 2, k: 'name', name: 'BIANCA', sub: 'Education student', col: '#e8507a', y: 1640 },
  { a: at(11, 0.45), b: Bn(11) + 4, k: 'bgLetter', lines: ['Ikinagagalak naming ipaalam', 'na ikaw ay tanggap sa aming', 'culinary scholarship at', 'kitchen trainee program.', 'Tagal: dalawang taon.', 'Simula: sa Lunes.'] },
  { a: at(12, 0.1), b: at(12, 0.7), k: 'name', name: 'CHEF REYES', sub: 'head chef ng hotel', col: '#24345c', y: 1640 },
  { a: A(18) - 6, b: at(18, 0.45), k: 'chip', text: 'ARAW-ARAW, 3PM HANGGANG HATINGGABI', col: '#ffd88a', y: 300 },
  { a: A(19) + 2, b: Bn(19) + 2, k: 'bgList', items: ['Matrikula ni Bianca', 'LET review', 'Gamot ng nanay niya'], y: 330 },
  { a: at(25, 0.18), b: Bn(25), k: 'bgBank', name: 'BAHAY NATIN', who: 'Leo & Bianca', v0: 0, v1: 186500, note: 'Lahat ng hulog: Leo', y: 330 },
  { a: at(26, 0.1), b: at(26, 0.45), k: 'name', name: 'MARVIN', sub: 'matalik kong kaibigan', col: '#8a2a3a', y: 1640 },
  { a: at(30, 0.4), b: Bn(30) + 2, k: 'call', name: 'M', y: 250 },
  { a: A(33) + 2, b: Bn(33), k: 'bgPass', name: 'BIANCA', y: 320 },
  { a: A(34) - 2, b: at(34, 0.4), k: 'chip', text: 'KINABUKASAN', col: '#ffd88a', y: 300 },
  { a: at(40, 0.3), b: Bn(40) + 6, k: 'bgBank', name: 'BAHAY NATIN', who: 'Leo & Bianca', v0: 186500, v1: 0, zero: true, note: 'Withdrawal ₱186,500 • kahapon', y: 330, col: '#8a2a2a' },
  { a: A(41) - 6, b: at(41, 0.36), k: 'chip', text: 'TATLONG LINGGONG SARADO', col: '#ffd88a', y: 300 },
  { a: at(47, 0.15), b: Bn(47) + 4, k: 'bgBank', name: 'PARA KAY LEO', who: 'Leo lang', v0: 0, v1: 5200, note: 'Unang hulog • para sa pangarap', y: 330, col: '#2a5aa0' },
  { a: A(51) - 6, b: at(51, 0.45), k: 'chip', text: 'LUMIPAS ANG ANIM NA TAON', col: '#ffd88a', y: 300 },
  { a: A(54) - 2, b: Bn(54) + 4, k: 'bgVm', dur: 11, time: '11:42 PM', y: 300 },
  { a: A(56) - 2, b: Bn(56) + 4, k: 'bgVm', out: true, dur: 11, time: '11:58 PM', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false }, mv = { pillow: true, bake: true };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const pk = { parol: false, xl: false, door: 0, gate: 0, plates: false };
  const ps = { line: false, bench: false };
  const bg = { smoke: !S.track, grill: true, open: true, jar: true, plate: false, oath: set === 'hall', gard: set === 'gardenR', resto: set === 'open', kitJar: false };
  let motor = [X.ihaw + MOT[0] - X.street, 0, MOT[1], 90], rain = 0;
  if (set === 'ihaw') {
    if (pre('a22') && f > at(22, 0.55) + 30 || pre('a23') || pre('a24') || pre('a25') || pre('a26') || pre('a27') || pre('s') || pre('o') || pre('w') || pre('r')) motor = [900, 0, 0, 0];
    if (is('w41a')) { bg.grill = false; bg.open = false; bg.jar = false; }
    if (is('l10')) rain = 1;
    if (is('s28', 's30')) bg.plate = true;
  }
  if (set === 'open') { mr.rope = true; motor = [X.open + MOTR[0] - X.street, 0, MOTR[1], 90]; }
  if (set === 'hotelK' && (is('r48', 'r49', 'r50'))) bg.kitJar = true;
  return { rain, rainX: X.ihaw, rainZ: 2, kwDay: false, wind: 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: {},
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue only; Leo's narration has no mouth. 54 is Bianca's voice message (not on screen); 56 Leo records his reply on screen.
const SPK = { 7: 'cora', 9: 'bia', 12: 'chef', 13: 'bia', 15: 'cora', 16: 'leo', 20: 'bia', 21: 'leo', 23: 'cora', 24: 'leo', 26: 'mar', 29: 'bia', 31: 'bia', 36: 'mar', 37: 'bia', 38: 'leo', 39: 'bia',
  42: 'cora', 43: 'cora', 44: 'leo', 45: 'cora', 49: 'chef', 50: 'leo', 56: 'leo', 57: 'cora' };
const base = (c) => (c.startsWith('leo') ? 'leo' : c.startsWith('bia') ? 'bia' : c.startsWith('mar') ? 'mar' : c.startsWith('cora') ? 'cora' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const lie = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, rx: -90, seed: o.seed ?? 1, ex: 'sleep', armL: 'relax', armR: 'relax', head: [0, 0, 0], noClip: true, ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), noClip: o.noClip, mute: o.mute, hugs: o.hugs }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    const flash = !!S.fx;
    for (const o of L) if (o.c && !o.mute && !flash && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];
  const fan = (c, o) => { o.armR = (f % 24) < 12 ? 'wave' : 'offer'; prop('fanP', c, 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }); };

  // ---------------- THE IHAWAN ----------------
  if (set === 'ihaw') { const I = at_(X.ihaw);
    const leoAt = (c = 'leo', o = {}) => { const l = stand(c, I(LG), 0, { seed: 2, ex: 'warm', armL: 'counter', armR: 'counter', ...o }); return l; };
    if (is('i5', 'i5b')) { const l = leoAt('leo', { ex: 'smile' }); fan('leo', l); if (is('i5')) { const b1 = stand('m1', I(BY), 180, { seed: 6, ex: 'smile', armR: 'pocket' }); const b2 = stand('g2', I(BY2), 200, { seed: 7, ex: 'warm' }); look(b1, BY, LG); look(b2, BY2, LG); sit('m2', I(ST1), 180, 0.45, { seed: 8, ex: 'grin', armR: 'mouth' }); prop('stick', 'm2', 'hand', 1, [0, 0.02, 0.03], { s: 1.0 }); }
      else l.head = [0, -10, 0]; return done(); }
    if (pre('i6')) { if (is('i6b')) { const l = leoAt('leo', { ex: 'sad' }); fan('leo', l); l.head = [0, -12, 0]; if (f > at(6, 0.7)) { l.ex = 'proud'; l.head = [0, 8, 0]; } }
      else { const l = leoAt('leo', { ex: 'sad' }); fan('leo', l); } return done(); }
    if (is('i7')) { const l = leoAt('leo', { ex: 'smile' }); fan('leo', l); const n = stand('coraA', I(NC), face(NC, LG), { seed: 5, ex: 'proud', armL: 'chest', armR: 'open' }); look(n, NC, LG, 30); look(l, LG, NC, 40); return done(); }
    if (pre('i8')) { const l = leoAt('leo', { ex: 'grin' }); fan('leo', l); look(l, LG, BY, 40);
      if (is('i8a')) { walk('bia', A(8) - 4, at(8, 0.42), [I([4.6, 0.9]), I([2.0, 0.5]), I(BY)], { seed: 3, ex: 'smile', armLw: 'swing', armRw: 'hold', ry: 180, armR: 'hold', stride: 0.95 }); prop('books', 'bia', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 }); }
      else { const b = stand('bia', I(BY), 180, { seed: 3, ex: 'smile', armL: 'relax', armR: 'hold' }); prop('books', 'bia', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 }); look(b, BY, LG); } return done(); }
    if (pre('l9')) { const l = leoAt('leo', { ex: 'grin' }); const b = stand('bia', I(BY), 180, { seed: 3, ex: 'laugh', armL: 'relax', armR: 'hold' }); prop('books', 'bia', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 }); look(b, BY, LG); look(l, LG, BY, 40);
      if (f < at(9, 0.4)) { b.armL = 'point'; } else { b.ex = 'shy'; l.armR = 'offer'; prop('stick', 'leo', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }); } if (is('l9b')) { l.ex = 'shy'; } return done(); }
    if (is('l10')) { const t0 = A(10) - 8, t1 = Bn(10) + 4; const pts = (dx) => [I([1.6 + dx, 3.1]), I([-0.4 + dx, 3.0]), I([-2.6 + dx, 3.1])];
      const l = walk('leoN', t0, t1, pts(0), { seed: 2, ex: 'laugh', armLw: 'swing', armRw: 'holdHi', stride: 0.8, noClip: true, hugs: 'biaC' }); l.z += 0.0;
      const b = walk('biaC', t0, t1, pts(0).map((p) => [p[0], p[1], p[2] + 0.46]), { seed: 3, ex: 'laugh', armLw: 'hug', armRw: 'swing', stride: 0.8, noClip: true, hugs: 'leoN' });
      prop('umbY', 'leoN', 'hand', 1, [0, 0.1, 0.1], { s: 1.0 }); return done(); }
    if (pre('l11')) { const l = leoAt('leo', { ex: 'shock', armL: 'hold', armR: 'hold' }); prop('letter', 'leo', 'hand', 1, [0, 0, 0.08], { s: 1.0 }); l.head = [0, -14, 0]; if (f > at(11, 0.3)) { l.ex = 'grin'; } return done(); }
    if (is('l13', 'l14') || pre('l17')) { const l = leoAt('leo', { ex: 'sad' }); const b = stand('bia', I(BY), 180, { seed: 3, ex: 'cry', armL: 'chest', armR: 'chest' }); look(b, BY, LG); look(l, LG, BY, 40);
      if (is('l13') && f > at(13, 0.5)) { b.armR = 'open'; }
      if (is('l14')) { l.ex = 'sad'; prop('letter', 'leo', 'hand', 1, [0, 0, 0.08], { s: 1.0 }); l.armR = 'hold'; }
      if (is('l17a')) { l.ex = 'stern'; l.armL = 'hold'; l.armR = 'hold'; prop('letter', 'leo', 'hand', 1, [0, 0, 0.08], { s: 1.0 }); if (f > at(17, 0.28)) { L.pop(); add({ p: 'paper', at: [X.ihaw - 0.1, 0.84, -0.55], ry: 30, s: 0.9 }); add({ p: 'paper2', at: [X.ihaw + 0.15, 0.84, -0.6], ry: -40, s: 0.9 }); l.armL = 'relax'; l.armR = 'relax'; b.ex = 'shock'; } }
      if (is('l17b')) { // around the grill: they meet at the stall's left end and hug
        l.x = X.ihaw - 0.95; l.z = -0.35; l.ry = 90; b.x = X.ihaw - 0.52; b.z = -0.33; b.ry = -90; l.armL = 'wrapLo'; l.armR = 'wrapLo'; b.armL = 'wrap'; b.armR = 'wrap'; l.hugs = 'bia'; b.hugs = 'leo'; b.ex = 'cry'; l.ex = 'warm'; l.head = [0, 14, 0]; b.head = [0, -12, 0]; }
      return done(); }
    if (pre('a18')) { const l = leoAt('leo', { ex: 'neutral' }); fan('leo', l); if (is('a18b')) { l.ex = 'drowsy'; if (f % 90 > 60) { l.armL = 'face'; } }
      if (is('a18a')) { stand('m3', I(BY), 180, { seed: 6, ex: 'warm', armR: 'pocket' }); } return done(); }
    if (is('a19', 'a20', 'a21')) { const l = leoAt('leo', { ex: 'warm' }); const b = stand('biaC', I(BY), 180, { seed: 3, ex: 'shy', armL: 'relax', armR: 'relax' }); look(b, BY, LG); look(l, LG, BY, 40);
      if (is('a19')) { l.armR = 'offer'; prop('cash', 'leo', 'hand', 1, [0, 0, 0.06], { s: 1.0 }); b.armR = 'reach'; b.ex = 'smile'; }
      if (is('a20')) { b.ex = 'shy'; b.armL = 'chest'; b.armR = f % 70 < 35 ? 'open' : 'chest'; }
      if (is('a21')) { l.ex = 'smile'; l.armR = 'chest'; b.ex = 'smile'; } return done(); }
    if (pre('a22')) { const l = stand('leoN', I([-2.9, -1.05]), face([-2.9, -1.05], [-4.6, -0.7]), { seed: 2, ex: 'sad', armL: 'relax', armR: 'offer' }); const by = stand('m1', I([-4.6, -0.7]), face([-4.6, -0.7], [-2.9, -1.05]), { seed: 6, ex: 'smile', armL: 'relax', armR: 'reach' });
      if (f < at(22, 0.55) + 30) { prop('key', 'leoN', 'hand', 1, [0, 0, 0.04], { s: 1.0 }); }
      else { const t0 = at(22, 0.55) + 30; walk('m1', t0, t0 + 1, [I([-4.6, -0.7]), I([-4.7, -0.7])], { seed: 6 }); L.splice(L.indexOf(by), 1); l.armR = 'relax'; l.head = [0, -10, 0]; }
      if (is('a22b')) { look(l, [-2.9, -1.05], [-6.5, -1.0], 50); } return done(); }
    if (is('a23', 'a24')) { const n = stand('cora', I([-2.2, -1.0]), face([-2.2, -1.0], [-3.0, -0.9]), { seed: 5, ex: 'sad', armL: 'chest', armR: 'reach' }); const l = stand('leoN', I([-3.0, -0.9]), face([-3.0, -0.9], [-2.2, -1.0]), { seed: 2, ex: 'sad', armL: 'relax', armR: 'relax' });
      look(n, [-2.2, -1.0], [-3.0, -0.9]); look(l, [-3.0, -0.9], [-2.2, -1.0]); if (is('a24')) { l.ex = 'warm'; l.armR = 'open'; n.ex = 'sad'; n.armR = 'chest'; } return done(); }
    if (is('a25')) { const l = sit('leoN', I(ST1), 180, 0.45, { seed: 2, ex: 'smile', armL: 'counter', armR: 'phone' }); prop('phone', 'leoN', 'hand', 1, [0, 0.02, 0.05], { s: 1.0 }); l.head = [0, -16, 0]; return done(); }
    if (is('a26') || pre('a27')) { const l = leoAt('leo', { ex: 'warm' }); const b = stand('biaC', I(BY), 180, { seed: 3, ex: 'smile', armL: 'relax', armR: 'relax' }); const m = stand('mar', I(BY2), face(BY2, LG), { seed: 4, ex: 'grin', armL: 'pocket', armR: 'open' });
      look(m, BY2, LG); look(b, BY, LG); look(l, LG, BY2, 40);
      if (is('a26') && f > at(26, 0.55)) { m.armR = 'point'; look(m, BY2, BY); }
      if (is('a27a')) { l.armR = 'offer'; prop('stick', 'leo', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }); l.ex = 'grin'; m.armR = 'reach'; }
      if (is('a27b')) { L.splice(L.indexOf(b), 1); L.splice(L.indexOf(m), 1); const t0 = at(27, 0.45);
        walk('biaC', t0, Bn(27) + 30, [I(BY), I([-0.6, 0.6]), I([-3.6, 1.0])], { seed: 3, ex: 'smile', armLw: 'swing', armRw: 'swing', stride: 0.9 });
        walk('mar', t0, Bn(27) + 30, [I(BY2), I([0.3, 0.95]), I([-3.0, 1.55])], { seed: 4, ex: 'grin', armLw: 'swing', armRw: 'hold', stride: 0.95 }); prop('stick', 'mar', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }); l.ex = 'smile'; look(l, LG, [-1.5, 1.0], 50); }
      return done(); }
    if (is('s28')) { const l = leoAt('leo', { ex: 'sad' }); fan('leo', l); const b = sit('biaC', I(ST1), 180, 0.45, { seed: 3, ex: 'neutral', armL: 'counter', armR: 'phone' }); prop('phone', 'biaC', 'hand', 1, [0, 0.02, 0.05], { s: 1.0 }); b.head = [0, -18, 0]; look(l, LG, ST1, 50); return done(); }
    if (is('s29', 's31')) { const l = leoAt('leo', { ex: 'sad' }); const b = stand('biaC', I(BY), 180, { seed: 3, ex: 'angry', armL: 'hips', armR: is('s31') ? 'point' : 'hips' }); look(b, BY, LG); look(l, LG, BY, 40); return done(); }
    if (is('s30')) { add({ p: 'phone', at: [X.ihaw - 2.05, 0.625, -0.9], ry: 0, rx: -Math.PI / 2, s: 1.2 }); return done(); }
    if (is('s32')) { const l = leoAt('leo', { ex: 'sad', armL: 'chest', armR: 'open' }); const b = stand('biaC', I(BY), 180, { seed: 3, ex: 'stern', armL: 'cross', armR: 'cross' }); look(l, LG, BY, 40); b.head = [0, 30, 0]; return done(); }
    if (is('o33')) { const l = leoAt('leo', { ex: 'cry', armL: 'chest', armR: 'phone' }); prop('phone', 'leo', 'hand', 1, [0, 0.02, 0.05], { s: 1.0 }); l.head = [0, -12, 0]; if (f > at(33, 0.5)) l.ex = 'laugh'; return done(); }
    if (is('o34')) { const l = leoAt('leoP', { ex: 'smile', armL: 'hold', armR: 'hold' }); prop('ringB', 'leoP', 'hand', 1, [0, 0.0, 0.08], { s: 1.0 }); l.head = [0, -18, 0]; return done(); }
    if (is('w41a')) return done();
    if (is('r46')) { const l = leoAt('leo', { ex: 'smile' }); fan('leo', l); const b1 = stand('g3', I(BY2), 180, { seed: 6, ex: 'smile' }); look(b1, BY2, LG); if (f > at(46, 0.5)) { l.armL = 'offer'; prop('can', 'leo', 'hand', -1, [0, 0, 0.05], { s: 1.0 }); } return done(); }
    if (is('r47')) { const l = leoAt('leo', { ex: 'proud', armL: 'counter', armR: 'phone' }); prop('phone', 'leo', 'hand', 1, [0, 0.02, 0.05], { s: 1.0 }); l.head = [0, -12, 0]; return done(); }
    return done(); }

  // ---------------- THE OATH-TAKING HALL ----------------
  if (set === 'hall') { const Hh = at_(X.hall);
    const l = sit('leoP', Hh(HL), 180, 0.46, { seed: 2, ex: 'proud', armL: 'counter', armR: 'counter' }); prop('ringB', 'leoP', 'hand', 1, [0, 0.02, 0.08], { s: 1.0 }); l.armR = 'offer';
    if (is('h1')) { l.head = [0, -16, 0]; l.ex = 'warm'; }
    const guests = [['g1', -1.5, -2.6], ['g2', -2.5, -2.6], ['g3', 3.5, -2.6], ['g4', -3.5, -1.5], ['m1', -1.5, -1.5], ['m2', 1.5, -1.5], ['m3', 2.5, -1.5], ['bgg1', -2.5, -0.4], ['bgg2', 2.5, -0.4]];
    guests.forEach(([c, x, z], i) => sit(c, Hh([x, z]), 180, 0.46, { seed: 10 + i, ex: i % 2 ? 'smile' : 'warm', armL: 'counter', armR: i % 3 === 0 && f % 50 < 25 ? 'clap' : 'counter' }));
    [['bgw1', -3.0], ['bgw2', -2.0], ['biaW', -1.0], ['bgw3', 1.0], ['bgw4', 2.0]].forEach(([c, x], i) => stand(c, Hh([x, -6.9], STG), 0, { seed: 20 + i, ex: c === 'biaW' ? 'proud' : 'smile', armL: 'relax', armR: 'wave' }));
    return done(); }

  // ---------------- BEHIND THE HALL ----------------
  if (set === 'gardenR') { const G = at_(X.gardenR);
    if (is('h3a', 'h3b', 'o35a', 'o35b')) { const b = stand('biaW', G(GB), 180, { seed: 3, ex: 'warm', armL: 'wrap', armR: 'wrap', hugs: 'marP' }); const m = stand('marP', G(GM), 0, { seed: 4, ex: 'warm', armL: 'wrapLo', armR: 'wrapLo', hugs: 'biaW' });
      b.head = [0, 10, 0]; m.head = [0, -12, 0]; if (is('o35a', 'o35b')) { m.armL = 'reach'; m.armR = 'reach'; b.armL = 'relax'; b.armR = 'chest'; b.ex = 'smile'; m.head = [0, 0, 0]; b.head = [0, 0, 0]; }
      const lp = is('h3a', 'o35a') ? GL0 : [0.05, -1.6]; const l = stand('leoP', G(lp), 0, { seed: 2, ex: 'shock', armL: 'relax', armR: 'hold' }); prop('ringB', 'leoP', 'hand', 1, [0, 0.02, 0.08], { s: 1.0 }); look(l, lp, GB, 30);
      if (is('h3a') && f < at(3, 0.25)) { l.ex = 'smile'; } return done(); }
    if (is('h4')) { const l = stand('leoP', G([0.05, -1.6]), 0, { seed: 2, ex: 'cry', armL: 'hold', armR: 'hold' }); prop('ringB', 'leoP', 'hand', 1, [0, 0.0, 0.08], { s: 1.0 }); l.head = [0, -18, 0]; return done(); }
    // the confrontation
    const l = stand('leoP', G(GL), face(GL, GB2), { seed: 2, ex: 'shock', armL: 'relax', armR: 'relax' }); const b = stand('biaW', G(GB2), face(GB2, GL), { seed: 3, ex: 'stern', armL: 'cross', armR: 'cross' }); const m = stand('marP', G(GM2), face(GM2, GL), { seed: 4, ex: 'shock', armL: 'open', armR: 'open' });
    look(l, GL, GB2); look(b, GB2, GL); look(m, GM2, GL);
    if (is('o36')) { m.armR = f % 40 < 20 ? 'open' : 'chest'; }
    if (is('o37')) { look(b, GB2, GM2); if (f > at(37, 0.3)) look(b, GB2, GL); b.armL = 'relax'; b.armR = 'reach'; m.ex = 'sad'; }
    if (is('o38')) { l.ex = 'cry'; l.armL = 'chest'; l.armR = 'open'; }
    if (is('o39')) { b.ex = 'stern'; l.ex = 'cry'; m.ex = 'sad'; m.head = [0, -12, 0]; }
    return done(); }

  // ---------------- THE HOUSE ----------------
  if (set === 'bahay') { const B3 = at_(X.bahay);
    if (is('l15', 'l16')) { const NP = [0.05, -0.6], LP = [-0.95, -1.05]; const n = stand('cora', B3(NP), face(NP, LP), { seed: 5, ex: 'sad', armL: 'chest', armR: 'reach' }); const l = stand('leoN', B3(LP), face(LP, NP), { seed: 2, ex: 'stern', armL: 'relax', armR: 'relax' }); look(n, NP, LP); look(l, LP, NP);
      prop('letter', 'leoN', 'hand', -1, [0, 0, 0.06], { s: 1.0 }); if (is('l16')) { l.armR = 'chest'; n.ex = 'sad'; } return done(); }
    if (is('o40')) { const l = sit('leoP', B3(NF), 0, 0.46, { seed: 2, ex: 'shock', armL: 'counter', armR: 'phone' }); prop('phone', 'leoP', 'hand', 1, [0, 0.02, 0.05], { s: 1.0 }); l.head = [0, -14, 0]; if (f > at(40, 0.55)) l.ex = 'cry'; return done(); }
    if (is('w41b')) { const l = sit('leoS', B3(PG1), -90, 0.43, { seed: 2, ex: 'cry', armL: 'face', armR: 'face' }); l.head = [0, -24, 0]; return done(); }
    if (is('w42', 'w43', 'w44') || pre('w45')) { const l = sit('leoS', B3(PG1), -90, 0.43, { seed: 2, ex: 'cry', armL: 'counter', armR: 'counter' }); const n = sit('cora', B3(PG2), -90, 0.43, { seed: 5, ex: 'sad', armL: 'counter', armR: 'reach' }); l.head = [0, -14, 0]; look(n, PG2, PG1, 50);
      if (is('w43')) { n.ex = 'warm'; n.armL = 'chest'; }
      if (is('w44')) { look(l, PG1, PG2, 50); l.armL = 'chest'; }
      if (pre('w45')) { n.ex = 'smile'; n.armR = 'offer'; n.armL = 'offer'; if (is('w45a') || f < at(45, 0.7)) prop('jarP', 'cora', 'hand', 1, [-0.05, -0.08, 0.06], { s: 1.0 }); else { prop('jarP', 'leoS', 'hand', 1, [-0.05, -0.08, 0.06], { s: 1.0 }); l.armL = 'hold'; l.armR = 'hold'; n.armL = 'counter'; n.armR = 'reach'; l.ex = 'moved'; } look(l, PG1, PG2, 50); }
      return done(); }
    return done(); }

  // ---------------- THE HOTEL KITCHEN ----------------
  if (set === 'hotelK') { const K = at_(X.hotelK);
    const c = stand('chef', K(CHF), 90, { seed: 9, ex: 'stern', armL: 'hips', armR: 'open' }); const l = stand('leoP', K(CLE), -90, { seed: 2, ex: 'proud', armL: 'relax', armR: 'relax' }); look(c, CHF, CLE); look(l, CLE, CHF);
    if (is('l12')) { c.ex = 'smile'; c.armR = 'point'; l.ex = 'grin'; }
    if (is('r48')) { l.x = X.hotelK + 1.35; l.z = 1.2; l.ry = face([1.35, 1.2], CHF); l.armL = 'hold'; l.armR = 'hold'; prop('jarP', 'leoP', 'hand', 1, [-0.05, -0.08, 0.06], { s: 1.0 }); c.ex = 'neutral'; c.armL = 'hips'; c.armR = 'hips'; look(c, CHF, [1.35, 1.2]); }
    if (is('r49')) { c.ex = 'laugh'; c.armR = f < at(49, 0.5) ? 'point' : 'reach'; }
    if (is('r50')) { l.ex = 'proud'; l.armR = 'chest'; c.ex = 'smile'; }
    return done(); }

  // ---------------- THE RESTAURANT ----------------
  if (set === 'open') { const O = at_(X.open);
    if (is('b51a', 'b51b', 'b52', 'e57')) { const l = stand(is('b52') ? 'leoC' : 'leoC', O(LR), 0, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' }); fan('leoC', l);
      const q = ['m1', 'bgg2', 'g1', 'm3', 'g2', 'bgg1', 'g4']; q.forEach((c, i) => stand(c, O([1.6 + i * 0.7, -1.25]), -90, { seed: 30 + i, ex: i % 2 ? 'smile' : 'warm', armL: 'relax', armR: i % 3 === 1 ? 'phone' : 'relax' }));
      if (is('e57')) { L.splice(1, 99); const n = stand('coraO', O(NR), face(NR, LR), { seed: 5, ex: 'proud', armL: 'chest', armR: 'open' }); look(n, NR, LR); look(l, LR, NR, 40); }
      return done(); }
    if (is('b53', 'b54', 'b55', 'b56', 'e58b')) { const l = sit('leoCn', O(LIN), 180, 0.45, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'phone' }); prop('phone', 'leoCn', 'hand', 1, [0, 0.02, 0.05], { s: 1.0 }); l.head = [0, -14, 0];
      if (is('b54')) { l.ex = 'sad'; } if (is('b55')) { l.ex = 'warm'; } if (is('b56')) { l.ex = 'warm'; l.armR = 'mouth'; }
      if (is('e58b')) { L.pop(); l.armR = 'offer'; l.armL = 'counter'; l.ex = 'smile'; prop('ringB', 'leoCn', 'hand', 1, [0, 0.02, 0.08], { s: 1.0 }); }
      return done(); }
    if (is('e59', 'e60')) { const l = stand('leoCn', O([-4.0, -0.9]), face([-4.0, -0.9], [-2.6, 3.6]), { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' }); if (is('e60')) l.ex = 'warm'; return done(); }
    return done(); }
  return done();
};
