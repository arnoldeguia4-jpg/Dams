// "Masaya Na Siya sa Iba": shots, cameras, actors and overlays keyed to timing.js (30 fps). LIANNE narrates.
// Sets: cafe (Café Alon + the parking), apt (Lianne's home: the fights, the sofa, the oven), roof (the airplanes), bakery (Li's Bakeshop).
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
// cafe: the window table (P seat faces +x, C seat faces -x, 0.46); the entrance spots inside; the bench at the parking edge (faces +x, 0.46); the parking talk spots
const CE = [1.7, -1.0], P2 = [2.9, -1.0], TBL = [2.3, -1.0], LI = [-1.2, -1.45], BI = [-1.5, -2.2], QP = [-0.8, -3.75], SEAT = 0.46;   // Celine faces +x, Paolo faces -x (toward the door)
const BL = [-5.55, 3.0], BB = [-5.55, 3.75], LP = [-2.0, 3.6], PP = [-3.1, 3.3], BP = [1.0, 3.4], DOOR = [-2.1, -0.2];   // Lianne's car at x -0.5 (z 2.3..6.5), Paolo's at x 4.7
// apt: the dining table (-1.25, -2.3) is the baking table (she stands behind it, facing +z); the sofa (seat 0.45, faces +z); the fight spots; the door x -0.5..0.5 at z 0
const TS = [-1.25, -3.05], PK = [-0.35, -3.0], SOF = [1.35, -3.5], SS = 0.45, PF = [-0.35, -1.7], LF = [0.85, -2.35], CHR = [-0.55, -2.3], BS = [0.3, -2.4], BK = [-0.2, -1.6];
// roof: the parapet at z -3.4; they stand at z -2.85 facing -z (the city)
const RL = [-0.05, -2.85], RP = [0.65, -2.85];
// bakery: behind the glass counter (faces +z) and the customer in front (faces -z)
const LB = [0.35, -1.2], CU = [0.25, 0.3];

// ===== shots =====
const DY = 'day', NT = 'night', HM = 'home', FL = 'flash', MK = 'mkt';
const N = { night: true };
// HOOK: the café, now. She sees him holding someone else's hand at their old table.
TKC('h1', 0, 'cafe', DY, 'lnC', face(LI, TBL), 1, 0.6, 0.52, { deg: 28 });
SH2('h2a', A(2) - 4, at(2, 0.5), 'cafe', DY, [0.2, 1.45, -1.95], [2.4, 0.95, -0.95], 46, [0.5, 1.42, -1.85], [2.4, 0.95, -0.95], 38);
TKC('h2b', at(2, 0.5), 'cafe', DY, 'lnC', face(LI, TBL), 1, 0.52, 0.46, { deg: 24 });
TKC('h3', A(3) - 4, 'cafe', DY, 'beC', face(BI, LI), 1, 0.56, 0.5, { deg: 50 });
// NOONG KAMI PA (flashback): the ensaymada queue, the same table, the first cakes at home
SH2('f4a', A(4) - 8, at(4, 0.5), 'cafe', FL, [-0.9, 1.55, -5.25], [-0.8, 1.2, -3.0], 52, [-0.7, 1.5, -5.2], [-0.4, 1.15, -2.8], 48);
SH2('f4b', at(4, 0.5), Bn(4) + 4, 'cafe', FL, [2.3, 1.5, -4.1], [2.3, 1.0, -1.0], 46, [2.3, 1.48, -3.9], [2.3, 1.0, -1.0], 42);
TKC('f5', A(5) - 4, 'cafe', FL, 'paF', -90, -1, 0.56, 0.5, { deg: 32 });
SH2('f6a', A(6) - 6, at(6, 0.5), 'apt', FL, [-0.8, 1.45, -0.7], [-1.0, 1.05, -2.9], 50, [-0.85, 1.42, -0.95], [-1.0, 1.05, -2.9], 46, { lampK: 0.8 });
TKC('f6b', at(6, 0.5), 'apt', FL, 'paF', face(PK, TS), 1, 0.56, 0.5, { deg: 30, lampK: 0.8 });
// the bad year: he works late, she doubts, the fight, he leaves
SH2('f7', A(7) - 8, Bn(7) + 4, 'apt', HM, [0.9, 1.5, -1.2], [-1.9, 1.0, -2.6], 48, [0.8, 1.48, -1.35], [-1.9, 1.0, -2.6], 44, { ...N, lampK: 0.7 });
TKC('f8', A(8) - 4, 'apt', HM, 'paW', face(PF, LF), 1, 0.56, 0.5, { ...N, deg: 30, lampK: 0.7 });
TKC('f9', A(9) - 4, 'apt', HM, 'lnN', face(LF, PF), -1, 0.54, 0.48, { ...N, deg: 28, lampK: 0.7 });
SH2('f10', A(10) - 4, Bn(10) + 6, 'apt', HM, [-1.2, 1.5, -0.4], [0.6, 1.05, -1.6], 50, [-1.1, 1.48, -0.5], [0.7, 1.05, -1.8], 46, { ...N, lampK: 0.7 });
// ANG PAGBANGON
SH2('p11', A(11) - 10, Bn(11) + 4, 'apt', HM, [1.35, 1.3, -1.2], [1.35, 1.0, -3.5], 50, [1.35, 1.25, -1.45], [1.35, 0.95, -3.5], 46, { ...N, lampK: 0.45 });
SH2('p12a', A(12) - 6, A(12) + 8, 'apt', DY, [2.6, 1.5, -0.5], [0.83, 1.0, -2.95], 58, [2.5, 1.48, -0.6], [0.83, 1.0, -2.95], 54);
TKC('p12b', A(12) + 8, 'apt', DY, 'beH', face(BS, SOF), -1, 0.56, 0.5, { deg: 30 });
SH2('p13', A(13) - 6, Bn(13) + 4, 'cafe', DY, [4.6, 1.35, 0.75], [-3.0, 1.1, 0.75], 44, [3.8, 1.35, 0.8], [0.2, 1.1, 0.75], 44);
TKC('p14', A(14) - 6, 'apt', DY, 'lnC', 0, 1, 0.58, 0.52, { deg: 26 });
TKC('p15', A(15) - 4, 'apt', DY, 'lnC', 0, -1, 0.64, 0.56, { deg: 24, dy: 0.05 });
TKC('p16', A(16) - 4, 'apt', DY, 'lnC', 0, 1, 0.5, 0.44, { deg: 30 });
// ANG KAPEHAN (now)
TKS('k17a', A(17) - 10, 'cafe', DY, 'lnC', 160, 0.9, 0.75, { fov: 42, dy: -0.25 });
SH2('k17b', at(17, 0.55), Bn(17) + 4, 'cafe', DY, [0.3, 1.45, -0.6], [-1.4, 1.15, -1.7], 48, [0.2, 1.43, -0.7], [-1.4, 1.15, -1.7], 42);
TKC('k18', A(18) - 4, 'cafe', DY, 'beC', face(BI, LI), 1, 0.54, 0.48, { deg: 50 });
TKC('k19', A(19) - 4, 'cafe', DY, 'lnC', face(LI, TBL), 1, 0.52, 0.46, { deg: 26 });
TKC('k20', A(20) - 4, 'cafe', DY, 'ceC', 90, 1, 0.56, 0.5, { deg: 32 });
SH2('k21', A(21) - 4, Bn(21) + 2, 'cafe', DY, [2.3, 1.5, -4.1], [2.3, 1.0, -1.0], 46, [2.3, 1.48, -3.9], [2.3, 1.0, -1.0], 42);
TKC('k22', A(22) - 4, 'cafe', DY, 'paC', -90, -1, 0.52, 0.46, { deg: 32 });
TKC('k23', A(23) - 4, 'cafe', DY, 'lnC', face(LI, TBL), 1, 0.48, 0.42, { deg: 24 });
// the memories flooding back: the roof at night, the burnt cake, the last night
SH2('m24a', A(24) - 6, at(24, 0.42), 'roof', NT, [0.3, 1.6, -5.6], [0.3, 1.45, -2.85], 50, [0.3, 1.55, -5.3], [0.3, 1.5, -2.85], 46, { ...N });
TKC('m24b', at(24, 0.42), 'apt', FL, 'paF', face(PK, TS), 1, 0.56, 0.5, { deg: 30, lampK: 0.8 });
TKC('m24c', at(24, 0.74), 'apt', HM, 'lnN', face(LF, [0.2, 0.0]), 1, 0.52, 0.46, { ...N, deg: 26, lampK: 0.7 });
// ANG PAG-IYAK: out of the café, the bench at the parking edge
TKS('c25a', A(25) - 4, 'cafe', DY, 'lnC', -50, 0.85, 0.75, { fov: 40, dy: -0.25 });
SH2('c25b', at(25, 0.6), Bn(25) + 4, 'cafe', DY, [-3.6, 1.25, 3.0], [-5.6, 0.85, 3.0], 46, [-3.8, 1.22, 3.0], [-5.6, 0.85, 3.0], 40);
TKC('c26', A(26) - 4, 'cafe', DY, 'lnC', 90, 1, 0.5, 0.44, { deg: 26, dy: -0.1 });
TKC('c27', A(27) - 4, 'cafe', DY, 'beC', 90, -1, 0.52, 0.46, { deg: 24, dy: -0.1 });
TKC('c28', A(28) - 4, 'cafe', DY, 'lnC', 90, 1, 0.46, 0.4, { deg: 24, dy: -0.1 });
SH2('c29a', A(29) - 4, at(29, 0.45), 'cafe', DY, [-3.0, 1.25, 3.4], [-5.55, 0.9, 3.38], 52, [-3.15, 1.23, 3.4], [-5.55, 0.9, 3.38], 48);
TKC('c29b', at(29, 0.45), 'cafe', DY, 'beC', 90, -1, 0.5, 0.44, { deg: 24, dy: -0.1 });
// ANG PAGKIKITA: by the car
SH2('g30', A(30) - 6, Bn(30) + 8, 'cafe', DY, [-3.4, 1.6, 7.9], [-3.6, 1.0, 2.6], 50, [-3.2, 1.55, 7.4], [-2.8, 1.05, 2.6], 46);
TKC('g31', A(31) - 4, 'cafe', DY, 'paC', face(PP, LP), -1, 0.56, 0.5, { deg: 30 });
TKC('g32', A(32) - 4, 'cafe', DY, 'lnC', face(LP, PP), 1, 0.56, 0.5, { deg: 30 });
TKC('g33', A(33) - 4, 'cafe', DY, 'paC', face(PP, LP), -1, 0.52, 0.46, { deg: 30 });
TKC('g34', A(34) - 4, 'cafe', DY, 'lnC', face(LP, PP), 1, 0.52, 0.46, { deg: 28 });
SH2('g35', A(35) - 4, Bn(35) + 4, 'cafe', DY, [-2.55, 1.5, 0.6], [-2.55, 1.25, 3.45], 60, [-2.55, 1.48, 0.8], [-2.55, 1.25, 3.45], 56);
TKC('g36', A(36) - 4, 'cafe', DY, 'paC', face(PP, LP), -1, 0.5, 0.44, { deg: 28 });
TKC('g37', A(37) - 4, 'cafe', DY, 'lnC', face(LP, PP), 1, 0.5, 0.44, { deg: 26 });
TKC('g38', A(38) - 4, 'cafe', DY, 'lnC', face(LP, PP), 1, 0.48, 0.42, { deg: 22 });
TKC('g39', A(39) - 4, 'cafe', DY, 'paC', face(PP, LP), -1, 0.5, 0.44, { deg: 26 });
SH2('g40', A(40) - 4, Bn(40) + 8, 'cafe', DY, [-2.6, 1.55, 6.9], [-2.4, 1.1, 1.2], 46, [-2.5, 1.5, 6.4], [-2.3, 1.15, 1.6], 42);
// ANG GABI: the oven, the dough, the first bite; Bea at the door
SH2('n41', A(41) - 10, at(41, 0.6), 'apt', HM, [-1.7, 1.5, -0.35], [-2.6, 1.05, -1.7], 50, [-1.85, 1.45, -0.5], [-2.7, 1.1, -1.65], 44, { ...N });
SH2('n42', at(41, 0.6), Bn(42) + 4, 'apt', HM, [-1.25, 1.4, -0.75], [-1.25, 1.0, -2.8], 46, [-1.25, 1.35, -1.0], [-1.25, 1.0, -2.8], 42, { ...N });
TKC('n43', A(43) - 4, 'apt', HM, 'lnB', 0, 1, 0.52, 0.46, { ...N, deg: 22 });
TKC('n44', A(44) - 4, 'apt', HM, 'lnB', 0, -1, 0.48, 0.42, { ...N, deg: 20 });
SH2('n45a', A(45) - 6, at(45, 0.5), 'apt', HM, [1.6, 1.5, -0.5], [-0.6, 1.1, -2.2], 50, [1.4, 1.48, -0.7], [-0.6, 1.1, -2.3], 46, { ...N });
TKC('n45b', at(45, 0.5), 'apt', HM, 'beH', face(BK, TS), 1, 0.54, 0.48, { ...N, deg: 30 });
TKC('n46', A(46) - 4, 'apt', HM, 'lnB', face(TS, BK), 1, 0.56, 0.5, { ...N, deg: 35 });
// PAGKALIPAS NG ISANG TAON: Li's Bakeshop
SH2('y47a', A(47) - 10, at(47, 0.55), 'bakery', MK, [0.0, 1.6, 3.6], [0.0, 1.5, -1.0], 52, [0.0, 1.55, 3.0], [0.1, 1.35, -1.0], 48);
TKC('y47b', at(47, 0.55), 'bakery', MK, 'lnB', 0, 1, 0.6, 0.54, { deg: 26 });
TKC('y48', A(48) - 4, 'bakery', MK, 'cuC', 180, 1, 0.56, 0.5, { deg: 40 });
TKC('y49', A(49) - 6, 'bakery', MK, 'lnB', 0, -1, 0.62, 0.56, { deg: 24, dy: 0.05 });
TKC('y50', A(50) - 4, 'bakery', MK, 'lnB', 0, 1, 0.52, 0.46, { deg: 26 });
SH2('y51', A(51) - 6, Bn(51) + 4, 'bakery', MK, [1.6, 1.45, 1.6], [0.3, 1.15, -1.0], 48, [1.4, 1.42, 1.3], [0.3, 1.15, -1.0], 44);
TKS('y52', A(52) - 6, 'bakery', MK, 'lnB', 0, 0.56, 0.5, { fov: 33, dy: -0.12 });
SH2('y53', A(53) - 8, TT, 'bakery', MK, [0.0, 1.5, 2.2], [0.2, 1.3, -0.9], 46, [0.0, 1.62, 3.8], [0.1, 1.3, -0.9], 50);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(4) - 8, 'iris'], [A(6) - 6, 'whip'], [A(7) - 8, 'zoom'], [A(11) - 10, 'iris'], [A(13) - 6, 'whip'], [A(14) - 6, 'whip'], [A(17) - 10, 'iris'],
  [A(24) - 6, 'zoom'], [at(24, 0.42), 'whip'], [at(24, 0.74), 'whip'], [A(25) - 4, 'whip'], [A(30) - 6, 'iris'], [A(41) - 10, 'iris'], [A(47) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 20 ? (f - (TT - 20)) / 20 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: A(4) - 2, b: at(4, 0.45), k: 'chip', text: 'LIMANG TAON ANG NAKARAAN', col: '#ffd88a', y: 300 },
  { a: at(5, 0.35), b: Bn(5) + 4, k: 'name', name: 'PAOLO', sub: 'ex ko • limang taon', col: '#5a98c8', y: 1640 },
  { a: A(11) - 4, b: at(11, 0.5), k: 'chip', text: 'PAGKATAPOS NG HIWALAYAN', col: '#ffd88a', y: 300 },
  { a: at(12, 0.5), b: Bn(12) + 4, k: 'name', name: 'BEA', sub: 'bestfriend ko', col: '#f28a3a', y: 1640 },
  { a: A(14) + 2, b: Bn(14) + 6, k: 'lcall', name: 'Mama ❤️', t0: 1, bg: '#f2e6d8', skin: '#c8926a', hair: '#5a4a44', top: '#c8506a', y: 260 },
  { a: A(15) + 4, b: Bn(15) + 2, k: 'mvDel', y: 400 },
  { a: A(17) - 6, b: at(17, 0.45), k: 'chip', text: 'BALIK SA KASALUKUYAN', col: '#ffd88a', y: 300 },
  { a: at(20, 0.4), b: Bn(20) + 4, k: 'name', name: 'CELINE', sub: 'ang bago niya', col: '#3a6ac0', y: 1640 },
  { a: A(47) - 6, b: at(47, 0.4), k: 'chip', text: 'PAGKALIPAS NG ISANG TAON', col: '#ffd88a', y: 300 },
  { a: A(49) + 2, b: Bn(49) + 6, k: 'mvWed', y: 400 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false }, mv = { pillow: true };
  if (set === 'apt') {
    pw.door = is('f10') ? ss(win(f, A(10) + 6, A(10) + 40)) : is('n45a') ? ss(win(f, A(45) - 6, A(45) + 20)) * (1 - ss(win(f, at(45, 0.4), at(45, 0.6)))) : 0;
    mv.bowl = is('f6a', 'n42') || pre('m24b'); mv.tray = is('f6a', 'f6b', 'm24b', 'n43', 'n44') || pre('n45') || is('n46'); mv.laptop = is('f7', 'f8', 'f9');
    mv.ovenOn = pre('n4') && !is('n46') ? true : is('n46'); }
  if (set === 'cafe') { mv.t1ens = is('k20', 'k21', 'k22', 'k23', 'f4b', 'f5'); mv.t1cups = true; }
  return { rain: 0, rainX: X.street, rainZ: 0, kwDay: false,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false, banP: true }, ks: { xmas: false, sgabi: false, flutes: false, door: 0 },
    pw, pk: { parol: false, xl: false }, lp: null, ub, mv,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue only; her narration has no mouth. Line 14 is Mama on the phone (no one on screen); 48 is the customer.
const SPK = { 3: 'bea', 5: 'paolo', 8: 'paolo', 9: 'lianne', 12: 'bea', 18: 'bea', 20: 'celine', 22: 'paolo', 26: 'lianne', 27: 'bea', 28: 'lianne', 29: 'bea',
  31: 'paolo', 33: 'paolo', 34: 'lianne', 36: 'paolo', 38: 'lianne', 39: 'paolo', 45: 'bea', 46: 'lianne', 48: 'cust' };
const base = (c) => (c.startsWith('ln') ? 'lianne' : c.startsWith('pa') ? 'paolo' : c.startsWith('be') ? 'bea' : c.startsWith('ce') ? 'celine' : c.startsWith('cu') ? 'cust' : c);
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

  // ---------------- CAFÉ ALON + THE PARKING ----------------
  if (set === 'cafe') { const C3 = at_(X.cafe);
    const couple = (ex = 'laugh') => { // Paolo and Celine at the window table, holding hands
      const c = sit('ceC', C3(CE), 90, SEAT, { seed: 7, ex, armL: 'counter', armR: 'reach' }); const p = sit('paC', C3(P2), -90, SEAT, { seed: 4, ex, armL: 'counter', armR: 'reach' });
      look(c, CE, P2, 30); look(p, P2, CE, 30); return [p, c]; };
    if (pre('h') || pre('k')) {
      if (is('k17a')) { // the walk in from the parking
        walk('lnC', A(17) - 10, Bn(17) + 6, [C3([-1.5, 2.8]), C3([-1.85, 1.2]), C3([-1.85, -0.4]), C3(LI)], { seed: 2, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: face(LI, TBL), stride: 0.85 });
        walk('beC', A(17) - 4, Bn(17) + 12, [C3([-2.3, 3.0]), C3([-2.3, 1.2]), C3([-2.3, -0.4]), C3(BI)], { seed: 3, ex: 'grin', armLw: 'swing', armRw: 'swing', ry: face(BI, TBL), stride: 0.85 });
        couple(); return done(); }
      const l = stand('lnC', C3(LI), face(LI, TBL), { seed: 2, ex: 'shock', armL: 'relax', armR: 'chest' }); const b = stand('beC', C3(BI), face(BI, TBL), { seed: 3, ex: 'shock', armL: 'relax', armR: 'relax' });
      const [p, c] = couple(); look(l, LI, P2, 34); look(b, BI, LI, 40);
      if (is('h1')) { l.ex = f < at(1, 0.4) ? 'sad' : 'cry'; l.armR = 'chest'; }
      if (is('h2b')) { l.ex = 'cry'; l.armL = 'chest'; l.armR = 'chest'; }
      if (is('h3', 'k18')) { b.ry = face(BI, LI); look(b, BI, LI, 30); b.ex = 'sad'; b.armR = 'reach'; l.ex = is('k18') ? 'cry' : 'shock'; }
      if (is('k17b')) { l.ex = f < at(17, 0.75) ? 'smile' : 'shock'; b.ex = f < at(17, 0.75) ? 'grin' : 'shock'; look(b, BI, TBL, 30); }
      if (is('k19', 'k23')) { l.ex = is('k23') ? 'cry' : 'sad'; }
      if (is('k20')) { c.ex = 'grin'; c.armR = 'offer'; c.armL = 'counter'; p.ex = 'warm'; }
      if (is('k21')) { p.armR = 'mouth'; p.ex = 'grin'; c.ex = 'laugh'; c.armR = 'counter'; }
      if (is('k22')) { p.ex = 'grin'; p.armR = 'counter'; c.ex = 'laugh'; }
      return done(); }
    if (pre('f4') || is('f5')) { // flashback: the queue, then the same table
      if (is('f4a')) { stand('paF', C3(QP), 180, { seed: 4, ex: 'grin', armL: 'relax', armR: 'pocket' }); stand('cuC', C3([-1.5, -3.85]), 175, { seed: 9, ex: 'neutral' }); return done(); }
      const l = sit('lnF', C3(CE), 90, SEAT, { seed: 2, ex: 'shy', armL: 'counter', armR: 'counter' }); const p = sit('paF', C3(P2), -90, SEAT, { seed: 4, ex: 'grin', armL: 'counter', armR: 'reach' });
      look(l, CE, P2, 30); look(p, P2, CE, 30); if (is('f5')) { p.armR = 'point'; l.ex = 'laugh'; } return done(); }
    if (is('p13')) { // mornings: jogging past the café
      walk('lnJ', A(13) - 6, Bn(13) + 4, [C3([-8.0, 0.45]), C3([2.2, 0.45])], { seed: 2, ex: 'grin', armLw: 'swing', armRw: 'swing', run: true, stride: 1.3, lean: 0.08 });
      walk('beJ', A(13) - 6, Bn(13) + 4, [C3([-8.8, 1.0]), C3([1.3, 1.0])], { seed: 3, ex: 'laugh', armLw: 'swing', armRw: 'swing', run: true, stride: 1.3, lean: 0.08 }); return done(); }
    if (pre('c2')) { // the bench at the parking edge
      if (is('c25a')) { walk('lnC', A(25) - 4, at(25, 0.58), [C3(DOOR), C3([-2.5, 1.3]), C3([-4.5, 2.6]), C3([-5.1, 3.0])], { seed: 2, ex: 'cry', armLw: 'chest', armRw: 'swing', ry: 90, run: true, stride: 1.2, lean: 0.1 }); return done(); }
      const l = sit('lnC', C3(BL), 90, SEAT, { seed: 2, ex: 'cry', armL: 'face', armR: 'counter' });
      const bArr = at(25, 0.98);
      const b = is('c25b') && f < bArr ? walk('beC', at(25, 0.55), bArr, [C3([-2.6, 1.4]), C3([-4.5, 3.9]), C3([-5.0, 3.75])], { seed: 3, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: 90, stride: 1.0 })
        : sit('beC', C3(BB), 90, SEAT, { seed: 3, ex: 'sad', armL: 'counter', armR: 'reach' });
      if (b.mode === 'sit') look(b, BB, BL, 40); look(l, BL, [-3.5, 3.0], 30);
      if (is('c26', 'c28')) { l.ex = 'cry'; l.armL = 'chest'; l.armR = 'counter'; look(l, BL, BB, 40); }
      if (is('c27', 'c29a', 'c29b')) { b.ex = 'warm'; l.ex = 'cry'; l.armL = 'face'; }
      return done(); }
    if (pre('g')) { // by the car
      const lArr = at(30, 0.7); const turn = A(31) + 8;
      const l = is('g30') && f < lArr ? walk('lnC', A(30) - 6, lArr, [C3(BL), C3([-4.0, 3.3]), C3(LP)], { seed: 2, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: 90, stride: 0.9 })
        : stand('lnC', C3(LP), is('g30') ? 90 : face(LP, PP), { seed: 2, ex: 'neutral', armL: 'relax', armR: 'relax' });
      if (is('g30')) walk('beC', A(30) - 6, at(30, 0.95), [C3(BB), C3([-3.4, 2.0]), C3([0.9, 2.0]), C3(BP)], { seed: 3, ex: 'sad', armLw: 'swing', armRw: 'swing', ry: -90, stride: 0.95 });
      else { const b = stand('beC', C3(BP), face(BP, LP), { seed: 3, ex: 'sad', armL: 'relax', armR: 'chest' }); look(b, BP, LP, 30); }
      const p = is('g30') ? walk('paC', at(30, 0.4), Bn(30) + 6, [C3(DOOR), C3([-2.6, 1.5]), C3(PP)], { seed: 4, ex: 'neutral', armLw: 'swing', armRw: 'swing', ry: face(PP, LP), stride: 0.9 })
        : is('g40') ? walk('paC', at(40, 0.15), Bn(40) + 8, [C3(PP), C3([-2.7, 1.5]), C3(DOOR), C3([-2.1, -1.2])], { seed: 4, ex: 'warm', armLw: 'swing', armRw: 'relax', stride: 0.9 })
        : stand('paC', C3(PP), face(PP, LP), { seed: 4, ex: 'sad', armL: 'relax', armR: 'hold' });
      prop('key', 'paC', 'hand', 1, [0, -0.02, 0.03], { s: 1.0 });
      if (!is('g30', 'g40')) { look(p, PP, LP, 30); look(l, LP, PP, 30); }
      if (is('g31', 'g32')) { p.ex = 'shock'; l.ex = 'shock'; }
      if (is('g33')) { p.ex = 'sad'; p.armL = 'open'; }
      if (is('g34')) { l.ex = 'smile'; l.armR = 'relax'; }
      if (is('g35')) { l.ex = 'sad'; p.ex = 'sad'; }
      if (is('g36')) { p.ex = 'moved'; p.armL = 'chest'; l.ex = 'moved'; }
      if (is('g37')) { l.ex = 'moved'; }
      if (is('g38')) { l.ex = 'warm'; l.armR = 'reach'; }
      if (is('g39')) { p.ex = 'warm'; l.ex = 'warm'; }
      if (is('g40')) { l.ry = 0; l.ex = f > at(40, 0.6) ? 'warm' : 'moved'; l.head = breath(f, 2); }
      return done(); }
    return done(); }

  // ---------------- LIANNE'S HOME (apt) ----------------
  if (set === 'apt') { const A3 = at_(X.apt);
    if (is('f6a', 'f6b') || is('m24b')) { // the first cakes: she bakes, he tastes
      const l = stand('lnF', A3(TS), 0, { seed: 2, ex: 'laugh', armL: 'counter', armR: 'counter' }); const p = stand('paF', A3(PK), face(PK, TS), { seed: 4, ex: 'grin', armL: 'relax', armR: 'mouth' });
      look(l, TS, PK, 40); look(p, PK, TS, 30); if (is('f6b', 'm24b')) { p.armR = f % 90 < 45 ? 'mouth' : 'point'; l.ex = 'laugh'; } return done(); }
    if (is('f7', 'f8', 'f9', 'f10')) { // the bad year: he works late at the table, the fight, the door
      const l = stand('lnN', A3(LF), face(LF, PF), { seed: 2, ex: 'stern', armL: 'cross', armR: 'cross' });
      if (is('f7')) { const p = sit('paW', A3([-1.95, -2.3]), 90, 0.47, { seed: 4, ex: 'drowsy', armL: 'counter', armR: 'counter' }); p.head = [0, 6, 0]; const LW = [-2.5, -3.2]; l.x = X.apt + LW[0]; l.z = LW[1]; l.ry = face(LW, [-1.4, -2.0]); look(l, LW, [-1.95, -2.3], 40); return done(); }
      const p = is('f10') ? walk('paW', A(10) + 2, Bn(10) + 6, [A3(PF), A3([0.0, -0.5]), A3([0.0, 0.9]), A3([1.6, 1.1])], { seed: 4, ex: 'sad', armLw: 'swing', armRw: 'relax', stride: 0.9 })
        : stand('paW', A3(PF), face(PF, LF), { seed: 4, ex: 'sad', armL: 'relax', armR: 'open' });
      if (!is('f10')) { look(p, PF, LF, 30); look(l, LF, PF, 30); }
      if (is('f9')) { l.ex = 'angry'; l.armL = 'relax'; l.armR = 'point'; p.ex = 'shock'; }
      if (is('f10')) { l.ex = 'cry'; l.armL = 'chest'; l.armR = 'chest'; look(l, LF, [0.0, 0.0], 40); }
      return done(); }
    if (is('m24c')) { const l = stand('lnN', A3(LF), face(LF, [0.2, 0.0]), { seed: 2, ex: 'cry', armL: 'chest', armR: 'face' }); return done(); }
    if (pre('p1')) { // the sofa: the dark months, Bea, then Mama's call, the photos
      if (is('p11')) { const l = sit('lnN', A3(SOF), 0, SS, { seed: 2, ex: 'sad', armL: 'hold', armR: 'hold' }); l.head = [0, 18, 0]; return done(); }
      if (pre('p12')) { const l = sit('lnN', A3(SOF), 0, SS, { seed: 2, ex: 'sad', armL: 'hold', armR: 'hold' }); const b = stand('beH', A3(BS), face(BS, SOF), { seed: 3, ex: 'stern', armL: 'relax', armR: 'reach' });
        look(l, SOF, BS, 30); look(b, BS, SOF, 30); if (is('p12b')) { b.ex = 'warm'; b.armL = 'reach'; } return done(); }
      const l = sit('lnC', A3(SOF), 0, SS, { seed: 2, ex: 'warm', armL: 'counter', armR: 'phone' }); prop('phT', 'lnC', 'hand', 1, PH, { s: 1.0 });
      if (is('p14')) { l.ex = 'moved'; }
      if (is('p15')) { l.armR = 'holdHi'; l.ex = 'neutral'; l.head = [0, 16, 0]; }
      if (is('p16')) { l.armR = 'counter'; L.pop(); l.ex = 'smile'; }
      return done(); }
    if (pre('n4')) { // the night: the oven, the dough, the first bite; Bea at the door
      if (is('n41')) { const l = stand('lnB', A3([-2.45, -1.6]), -25, { seed: 2, ex: 'sad', armL: 'relax', armR: 'reach' }); if (f > at(41, 0.5)) l.ex = 'moved'; return done(); }
      const l = stand('lnB', A3(TS), 0, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' });
      if (is('n42')) { l.ex = 'warm'; l.armL = f % 40 < 20 ? 'counter' : 'reach'; }
      if (is('n43')) { l.armR = 'mouth'; l.ex = 'drowsy'; }
      if (is('n44')) { l.armR = 'chest'; l.ex = f > at(44, 0.3) ? 'laugh' : 'cry'; }
      if (pre('n45') || is('n46')) { const bArr = at(45, 0.45);
        const b = is('n45a') && f < bArr ? walk('beH', A(45) - 6, bArr, [A3([0.0, 0.9]), A3([0.0, -0.6]), A3(BK)], { seed: 3, ex: 'grin', armLw: 'swing', armRw: 'swing', ry: face(BK, TS), stride: 0.85 })
          : stand('beH', A3(BK), face(BK, TS), { seed: 3, ex: 'grin', armL: 'relax', armR: 'point' });
        look(l, TS, BK, 40); l.ex = 'laugh'; if (b.mode !== 'walk') look(b, BK, TS, 30);
        if (is('n46')) { l.armR = 'offer'; l.ex = 'moved'; b.ex = 'laugh'; b.armR = 'reach'; } }
      return done(); }
    return done(); }

  // ---------------- THE ROOF (the airplanes) ----------------
  if (set === 'roof') { const R3 = at_(X.roof);
    const l = stand('lnF', R3(RL), 180, { seed: 2, ex: 'laugh', armL: 'relax', armR: 'point' }); const p = stand('paF', R3(RP), 180, { seed: 4, ex: 'grin', armL: 'relax', armR: 'relax' });
    l.head = [8, -14, 0]; look(p, RP, RL, 40); if (f > at(24, 0.25)) { l.armR = 'relax'; look(l, RL, RP, 40); } return done(); }

  // ---------------- LI'S BAKESHOP ----------------
  if (set === 'bakery') { const K3 = at_(X.bakery);
    const l = stand('lnB', K3(LB), 0, { seed: 2, ex: 'warm', armL: 'counter', armR: 'counter' });
    if (pre('y47')) { l.ex = 'grin'; }
    if (is('y48')) { const c = stand('cuC', K3(CU), 180, { seed: 9, ex: 'grin', armL: 'relax', armR: 'point' }); look(c, CU, LB, 30); look(l, LB, CU, 30); l.ex = 'grin'; }
    if (is('y49')) { l.armR = 'holdHi'; prop('phT', 'lnB', 'hand', 1, PH, { s: 1.0 }); l.ex = 'neutral'; l.head = [0, 14, 0]; if (f > at(49, 0.6)) l.ex = 'warm'; }
    if (is('y50', 'y52')) { l.ex = 'warm'; }
    if (is('y51')) { const c = walk('cuC', A(51) - 6, Bn(51) + 4, [K3(CU), K3([1.4, 1.2]), K3([2.2, 2.6])], { seed: 9, ex: 'grin', armLw: 'swing', armRw: 'hold', stride: 0.85 }); l.armR = 'wave'; l.ex = 'grin'; }
    if (is('y53')) { l.ex = f > at(53, 0.5) ? 'laugh' : 'grin'; l.armR = f > at(53, 0.55) ? 'mouth' : 'counter'; }
    return done(); }
  return done();
};
