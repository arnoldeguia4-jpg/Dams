// "Kwarenta": shots, cameras, actors and overlays keyed to timing.js (30 fps). JEN narrates.
// Sets: bahay (the house kitchen), lako (the palengke street: karinderya, bigasan, mango tree), cls (Grade 5 classroom), mkt (Tatay's own stall, the ending).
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
// bahay: Jen's chair (near side of T1, faces -z), Tatay standing at the table's near corner, the head chair, the standing pair (giving / hugs), the door, the bike in the yard
const JN = [-0.35, -1.95], TA = [0.42, -1.62], KH = [-1.95, -2.7], JS = [1.38, -1.9], TS = [2.12, -1.9], BIKE = [1.7, 1.5];
// lako: the post, the rice sacks, the shrimp tub, the mango bench (seat 0.44), Bebang's counter spot, the diners
const POST = [-7.2, -0.35], SACK = [-4.75, -2.3], TUB = [5.0, -1.9], BEN = [2.3, -1.55], BEN2 = [2.95, -1.55], BEB = [-1.6, -3.3], BEB2 = [1.5, -0.95];
// cls: Jen's desk seat (faces -z, seat 0.38)
const JD = [0.7, 1.32];
// mkt: Tatay behind his own counter
const TM = [-0.35, -2.0];

// ===== shots =====
const DY = 'day', NI = 'night', HM = 'home', DW = 'dawn', MK = 'mkt';
const N = { night: true }, FB = { fx: { warm: 0.42, vig: 0.55, bloom: 0.34 } };
const fTJ = face(TA, JN), fJT = face(JN, TA);
// HOOK: the kwarenta in Jen's hand
SH2('h1a', 0, at(1, 0.55), 'bahay', HM, [-1.5, 1.38, -4.05], [0.05, 0.95, -1.75], 44, [-1.25, 1.34, -3.75], [0.05, 0.95, -1.75], 38, { ...N, lampK: 0.8 });
TKC('h1b', at(1, 0.55), 'bahay', HM, 'jenS', 180, -1, 0.44, 0.38, { ...N, deg: 28, lampK: 0.8, dy: -0.1 });
// ANG KWARENTA
SH2('k2', A(2) - 8, Bn(2) + 4, 'bahay', DW, [-0.6, 1.5, 3.1], [2.5, 0.9, 1.3], 50, [-0.3, 1.45, 2.8], [2.5, 0.9, 1.3], 46);
SH2('k3a', A(3) - 6, at(3, 0.45), 'bahay', HM, [-1.5, 1.38, -4.05], [0.05, 0.95, -1.75], 42, [-1.35, 1.36, -3.85], [0.05, 0.95, -1.75], 40, { ...N, lampK: 0.8 });
TKC('k3b', at(3, 0.45), 'bahay', HM, 'rubK', fTJ, -1, 0.46, 0.42, { ...N, deg: 30, lampK: 0.8 });
TKC('k4', A(4) - 4, 'bahay', HM, 'jenS', 180, -1, 0.44, 0.4, { ...N, deg: 30, lampK: 0.8, dy: -0.1 });
TKC('k5', A(5) - 4, 'bahay', HM, 'rubK', fTJ, -1, 0.46, 0.42, { ...N, deg: 34, lampK: 0.8 });
SH2('k6a', A(6) - 4, at(6, 0.55), 'bahay', HM, [0.95, 1.5, -3.75], [0.0, 0.8, -2.45], 40, [0.75, 1.45, -3.55], [0.0, 0.8, -2.45], 36, { ...N, lampK: 0.8 });
TKC('k6b', at(6, 0.55), 'bahay', HM, 'jenS', 180, 1, 0.44, 0.4, { ...N, deg: 26, lampK: 0.8, dy: -0.1 });
TKC('k7', A(7) - 4, 'bahay', HM, 'jenS', 180, -1, 0.44, 0.4, { ...N, deg: 30, lampK: 0.8, dy: -0.1 });
TKC('k8', A(8) - 4, 'bahay', HM, 'rubK', fTJ, -1, 0.46, 0.42, { ...N, deg: 30, lampK: 0.8 });
SH2('k9', A(9) - 6, Bn(9) + 6, 'bahay', DW, [0.2, 1.45, 3.25], [0.4, 1.0, 0.6], 56, [0.25, 1.42, 3.15], [0.6, 1.0, 1.0], 56);
// MGA PALATANDAAN
SH2('p10a', A(10) - 12, at(10, 0.5), 'bahay', HM, [-1.6, 1.45, -4.15], [-0.4, 1.1, -0.9], 46, [-1.45, 1.42, -3.95], [-0.8, 1.05, -1.4], 44, N);
TKC('p10b', at(10, 0.5), 'bahay', HM, 'rubH', 90, 1, 0.48, 0.4, { ...N, deg: 30, dy: -0.12 });
TKC('p11', A(11) - 4, 'bahay', HM, 'jenH', 180, 1, 0.44, 0.4, { ...N, deg: 34, dy: -0.1, k: 3.6 });
TKC('p12', A(12) - 4, 'bahay', HM, 'rubH', 90, 1, 0.5, 0.44, { ...N, deg: 34, dy: -0.12 });
SH2('p13a', A(13) - 4, at(13, 0.5), 'bahay', HM, [-0.75, 1.3, -1.85], [-1.2, 0.8, -2.5], 38, [-0.85, 1.22, -2.0], [-1.2, 0.8, -2.5], 32, N);
TKC('p13b', at(13, 0.5), 'bahay', HM, 'jenH', 180, 1, 0.44, 0.38, { ...N, deg: 30, dy: -0.1 });
// ANG PAGSUNOD (lako, Saturday)
SH2('s14a', A(14) - 12, at(14, 0.34), 'lako', DY, [-8.7, 1.15, 2.2], [-7.1, 0.85, -0.4], 42, [-8.5, 1.12, 2.0], [-7.0, 0.85, -0.4], 38);
SH2('s14b', at(14, 0.34), at(14, 0.67), 'lako', DY, [-6.3, 1.05, 1.2], [-5.0, 0.75, -2.1], 44, [-6.1, 1.02, 1.0], [-4.9, 0.75, -2.1], 40);
SH2('s14c', at(14, 0.67), Bn(14) + 4, 'lako', DY, [4.1, 0.78, 0.6], [4.85, 0.6, -2.1], 46, [4.2, 0.76, 0.4], [4.9, 0.6, -2.1], 42);
TKC('s15', A(15) - 4, 'lako', DY, 'rub', 0, 1, 0.5, 0.44, { deg: 30 });
SH2('s16a', A(16) - 6, at(16, 0.38), 'lako', DY, [-0.2, 1.7, 4.4], [-1.2, 1.0, -1.9], 50, [-0.4, 1.65, 3.8], [-1.2, 1.0, -1.9], 46);
SH2('s16b', at(16, 0.38), at(16, 0.72), 'lako', DY, [1.2, 1.35, 1.9], [2.6, 0.95, -1.5], 44, [1.35, 1.3, 1.5], [2.5, 0.95, -1.55], 40);
TKC('s16c', at(16, 0.72), 'lako', DY, 'rub', 0, -1, 0.5, 0.44, { deg: 28, dy: -0.15 });
TKC('s17', A(17) - 4, 'lako', DY, 'bebK', face(BEB2, BEN), 1, 0.5, 0.46, { deg: 30 });
TKC('s18', A(18) - 4, 'lako', DY, 'rub', face(BEN, BEB2) * 0.5, 1, 0.48, 0.42, { deg: 26, dy: -0.12 });
TKC('s19', A(19) - 4, 'lako', DY, 'jenH', -90, -1, 0.46, 0.4, { deg: 34, dy: -0.06, k: 3.6 });
// ANG PAGBABALIK
SH2('b20', A(20) - 10, Bn(20) + 4, 'bahay', HM, [3.2, 1.32, -0.3], [1.85, 0.98, -1.9], 46, [3.1, 1.3, -0.45], [1.85, 0.98, -1.9], 42, { ...N, lampK: 0.8 });
SH2('b21a', A(21) - 4, Bn(21) + 4, 'bahay', HM, [3.1, 1.25, -0.45], [1.9, 0.95, -1.9], 42, [3.0, 1.22, -0.6], [1.9, 0.95, -1.9], 38, { ...N, lampK: 0.8 });
TKC('b22', A(22) - 4, 'bahay', HM, 'jenS', 90, -1, 0.44, 0.4, { ...N, deg: 34, lampK: 0.8, dy: -0.06, k: 3.6 });
SH2('b23a', A(23) - 10, at(23, 0.45), 'cls', DY, [-1.6, 1.55, 3.6], [0.5, 0.75, 0.6], 46, [-1.3, 1.5, 3.3], [0.6, 0.75, 0.7], 42);
SH2('b23b', at(23, 0.45), Bn(23) + 4, 'cls', DY, [1.35, 1.2, 0.55], [0.82, 0.63, 0.88], 40, [1.3, 1.15, 0.6], [0.82, 0.63, 0.88], 34);
TKC('b24', A(24) - 4, 'cls', DY, 'jenS', 180, 1, 0.46, 0.4, { deg: 30, dy: -0.12, k: 3.6 });
SH2('b25', A(25) - 10, Bn(25) + 4, 'lako', DY, [2.0, 1.2, 2.4], [2.6, 0.85, -1.55], 42, [2.1, 1.15, 1.9], [2.6, 0.85, -1.55], 38);
// NGAYON
SH2('n26a', A(26) - 10, at(26, 0.55), 'mkt', MK, [0.4, 1.7, 3.8], [0.0, 1.35, -1.5], 50, [0.35, 1.65, 3.2], [0.0, 1.3, -1.5], 46);
TKC('n26b', at(26, 0.55), 'mkt', MK, 'rubO', 0, 1, 0.5, 0.44, { deg: 30 });
SH2('n27a', A(27) - 8, at(27, 0.55), 'bahay', HM, [-1.5, 1.45, -4.05], [0.25, 0.95, -2.1], 44, [-1.3, 1.42, -3.8], [0.3, 0.9, -2.3], 40, { lampK: 0.7 });
SH2('n27b', at(27, 0.55), Bn(27) + 4, 'bahay', HM, [0.35, 1.25, -1.85], [0.35, 0.85, -2.55], 36, [0.35, 1.2, -1.95], [0.35, 0.85, -2.55], 32, { lampK: 0.7 });
SH2('n28', A(28) - 10, Bn(28) + 4, 'bahay', HM, [-1.6, 1.5, -4.1], [0.0, 1.2, -0.6], 46, [-1.45, 1.46, -3.9], [-0.2, 1.15, -1.2], 44, N);
TKC('n29', A(29) - 4, 'bahay', HM, 'jenN', 180, -1, 0.46, 0.4, { ...N, deg: 30, dy: -0.12 });
TKC('n30', A(30) - 4, 'bahay', HM, 'rubO', fTJ, -1, 0.48, 0.44, { ...N, deg: 30 });
SH2('n31', A(31) - 6, TT, 'bahay', HM, [2.75, 1.4, -0.9], [1.85, 1.2, -1.9], 40, [3.25, 1.7, -0.25], [1.7, 1.05, -2.0], 52, N);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(2) - 10, 'iris'], [A(3) - 8, 'whip'], [A(9) - 8, 'whip'], [A(10) - 14, 'iris'], [A(14) - 14, 'iris'], [at(14, 0.34) - 4, 'whip'], [at(14, 0.67) - 4, 'whip'],
  [A(16) - 8, 'whip'], [A(20) - 12, 'iris'], [A(23) - 12, 'iris'], [A(25) - 12, 'iris'], [A(26) - 12, 'zoom'], [A(27) - 10, 'iris'], [A(28) - 12, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: at(3, 0.5), b: Bn(3) + 2, k: 'name', name: 'TATAY RUBEN', sub: 'naglalako ng isda', col: '#2a6a8a', y: 1640 },
  { a: A(4) - 2, b: Bn(4) + 6, k: 'name', name: 'JEN', sub: 'Grade 5', col: '#2a4a9a', y: 1640 },
  { a: A(14) - 6, b: at(14, 0.3), k: 'chip', text: 'ISANG SABADO', col: '#ffd88a', y: 300 },
  { a: at(17, 0.1), b: at(17, 0.6), k: 'name', name: 'ALING BEBANG', sub: 'may-ari ng karinderya', col: '#d8287a', y: 1640 },
  { a: A(20) - 4, b: at(20, 0.5), k: 'chip', text: 'KINABUKASAN', col: '#ffd88a', y: 300 },
  { a: A(24) - 2, b: Bn(24) + 6, k: 'kwNote', lines: ['Anak,', 'sa palengke, ako ang', 'pinakamagaling magtago', 'ng isda sa yelo.', 'Ikaw pa?', 'Kumain ka nang mabuti.'], sign: 'Mahal ka ni Tatay.' },
  { a: A(26) - 6, b: at(26, 0.4), k: 'chip', text: 'LUMIPAS ANG LABINLIMANG TAON', col: '#ffd88a', y: 300 },
  { a: at(29, 0.35), b: Bn(29) + 8, k: 'kwNote', lines: ['', '', 'Baon mo, anak.'], sign: '— Tatay' },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false }, mv = { pillow: true, bake: true };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const pk = { parol: false, xl: false, noTree: true, door: 0, gate: 0, plates: false };
  const ps = { line: false, bench: false };
  const bg = { smoke: false, grill: true, open: true, jar: true, plate: false, oath: false, gard: false, resto: false, kitJar: false };
  const kw = { bike: null, tub: null, cup: false, pan: false, baunO: false, basket: false, lunchN: false, meals: 8, fan: false };
  const B = X.bahay, Lk = X.lako;
  if (set === 'bahay') {
    const morn = pre('h1') || /^k[3-8]/.test(id); if (morn) { kw.cup = !is('k5'); kw.pan = true; }
    kw.bike = [B + BIKE[0], BIKE[1], 0];
    if (is('k9')) { const p = bikePath(f); kw.bike = [B + p.bx, p.bz, p.bry]; kw.spin = p.s * 3; }
    if (pre('p1')) { kw.baunO = true; kw.bike = [B + BIKE[0], BIKE[1], 0]; if (is('p10a')) pk.door = Math.min(1, Math.max(0, 1 - Math.abs(f - (A(10) + 20)) / 50)); }
    if (pre('n27')) { kw.basket = true; kw.lunchN = is('n27b') && f > at(27, 0.62); kw.cup = true; }
    if (is('n28')) pk.door = Math.min(1, Math.max(0, 1 - Math.abs(f - (A(28) + 20)) / 50));
    if (pre('n') && !pre('n27')) kw.bike = null;
  }
  if (set === 'lako') {
    const tb = lakoBike(f, id); kw.bike = tb ? [Lk + tb[0], tb[1], tb[2]] : null; kw.spin = tb ? tb[3] : 0;
  }
  if (set === 'mkt') { kw.fan = true; }
  return { rain: 0, rainX: X.street, rainZ: 2, kwDay: false, wind: 0, kw,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: {},
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };

// Tatay pushes the bike: he walks on the bike's left (bike-local [-0.42, 0.22]); returns the bike pose from his path
const PUSH = [-0.42, 0.22];
const bikeFrom = (w) => { const r = w.ry / D, c = Math.cos(r), s = Math.sin(r); return { bx: w.x - (PUSH[0] * c + PUSH[1] * s), bz: w.z - (-PUSH[0] * s + PUSH[1] * c), bry: w.ry, s: w.s }; };
// line 9: out of the yard to the road, then away to the right
const P9 = [[BIKE[0] - 0.42, 0, BIKE[1] + 0.22], [BIKE[0] - 0.42, 0, 3.0]];
const bikePath = (f) => bikeFrom(path(f, A(9) + 10, Bn(9), P9, 1.0));
// lako: the walking stretches (Tatay's path in local coords, along the road edge z 0.9, heading +x)
const LW = { s14a: [A(14) - 12, at(14, 0.34), -5.8, -2.6], s14b: [at(14, 0.34), at(14, 0.67), -2.4, 0.6], s14c: [at(14, 0.67), Bn(14) + 4, 6.4, 8.0] };
const lakoWalk = (f, id) => { const w = LW[id]; if (!w) return null; return path(f, w[0], w[1], [[w[2], 0, 1.05], [w[3], 0, 1.05]], 1.0, true); };
const lakoBike = (f, id) => { const w = lakoWalk(f, id); if (w) { const b = bikeFrom(w); return [b.bx, b.bz, b.bry, b.s * 3]; }
  if (id === 's15') { const b = bikeFrom({ x: 8.0, z: 1.05, ry: 90, s: 0 }); return [b.bx, b.bz, 90, 0]; }
  if (/^s1[6-9]|^b25/.test(id)) return [4.0, 0.35, 90, 0]; return null; };

// ===== actors =====
// lip-sync: dialogue only; Jen's narration has no mouth. 24 is Tatay's note read in voice-over (Jen reads it at her desk).
const SPK = { 3: 'tat', 4: 'jen', 5: 'tat', 7: 'jen', 8: 'tat', 11: 'jen', 12: 'tat', 15: 'tat', 17: 'beb', 18: 'tat', 22: 'jen', 30: 'tat' };
const base = (c) => (c.startsWith('rub') ? 'tat' : c === 'jenN' ? 'jenN' : c.startsWith('jen') ? 'jen' : c.startsWith('beb') ? 'beb' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05, !!o.lin); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), noClip: o.noClip, hugs: o.hugs }); };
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
  const sway = (k = 1) => Math.sin(f * 0.21) * 0.006 * k;

  // ---------------- THE HOUSE ----------------
  if (set === 'bahay') { const H3 = at_(X.bahay);
    // the morning table: Jen on the near chair, Tatay standing at the corner (no cap indoors)
    if (pre('h1') || /^k[3-8]/.test(id)) { const j = sit('jenS', H3(JN), 180, 0.46, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' }); const t = stand('rubK', H3(TA), fTJ, { seed: 2, ex: 'warm', armL: 'relax', armR: 'relax' }); look(j, JN, TA, 40); look(t, TA, JN, 36);
      if (pre('h1')) { const t0 = at(1, 0.3); if (f < t0) { t.armR = 'offer'; prop('bills40', 'rubK', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); j.armR = 'reach'; } else { j.armR = 'hold'; j.armL = 'hold'; prop('bills40', 'jenS', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); j.head = [0, -16, 0]; j.ex = is('h1b') ? 'warm' : 'smile'; t.ex = 'smile'; } }
      if (pre('k3')) { if (f < at(3, 0.3)) { j.ex = 'sleep'; j.head = [0, -22, 6]; j.armL = 'counter'; j.armR = 'counter'; t.armL = 'reach'; } else { j.ex = 'drowsy'; t.armR = 'offer'; prop('bills40', 'rubK', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); t.ex = 'grin'; if (f > at(3, 0.75)) { t.armR = 'point'; L.pop(); j.armR = 'hold'; prop('bills40', 'jenS', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); } } }
      if (is('k4')) { j.ex = 'drowsy'; j.armR = 'hold'; prop('bills40', 'jenS', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); }
      if (is('k5')) { t.ex = 'laugh'; t.armR = 'hold'; t.armL = f % 60 < 30 ? 'open' : 'relax'; prop('cupK', 'rubK', 'hand', 1, [0, -0.02, 0.05], { s: 1.0 }); j.ex = 'neutral'; }
      if (pre('k6')) { j.ex = 'smile'; j.armR = 'mouth'; prop('pan1', 'jenS', 'hand', 1, [0, 0.02, 0.04], { s: 1.0 }); t.ex = 'warm'; t.head = [0, -14, 0]; }
      if (is('k7')) { j.ex = 'angry'; j.armL = 'open'; j.armR = f % 50 < 25 ? 'open' : 'point'; t.ex = 'smile'; }
      if (is('k8')) { t.ex = 'grin'; t.armR = 'point'; t.armL = 'hips'; j.ex = 'laugh'; }
      return done(); }
    // the yard at dawn: Tatay loads the banyera; later he pushes the bike out
    if (is('k2')) { const t = stand('rub', H3([BIKE[0] + 1.75, BIKE[1]]), -90, { seed: 2, ex: 'warm', armL: 'reach', armR: 'reach' }); t.head = [0, -16, 0]; return done(); }
    if (is('k9')) { const p = path(f, A(9) + 10, Bn(9), P9, 1.0); const t = add({ c: 'rub', x: X.bahay + p.x, y: 0, z: p.z, ry: p.ry, mode: p.moving ? 'walk' : 'stand', phase: p.phase, seed: 2, ex: 'smile', armL: 'counter', armR: 'counter', head: [0, 0, 0] });
      const j = stand('jenS', H3([-0.05, 0.45]), 25, { seed: 3, ex: 'laugh', armL: 'relax', armR: f % 30 < 15 ? 'wave' : 'offer' }); if (f > at(9, 0.55)) { j.ex = 'sad'; j.armR = 'relax'; } look(j, [-0.05, 0.45], [p.x, p.z], 50); return done(); }
    // night: Tatay comes home tired, sits at the head chair; Jen on her chair; the baunan on the table
    if (pre('p1')) { const j = sit('jenH', H3(JN), 180, 0.46, { seed: 3, ex: 'neutral', armL: 'counter', armR: 'counter' });
      if (is('p10a')) { const w = walk('rubH', A(10) - 4, at(10, 0.42), [H3([0.1, 0.6]), H3([0.05, -0.9]), H3([-1.35, -1.55])], { seed: 2, ex: 'drowsy', armLw: 'relax', armRw: 'relax', ry: -120, stride: 0.85 }); w.lean = 0.12; look(j, JN, [-0.9, -1.2], 50); return done(); }
      const t = sit('rubH', H3(KH), 90, 0.46, { seed: 2, ex: 'drowsy', armL: 'counter', armR: 'hold' }); look(j, JN, KH, 50); look(t, KH, JN, 40);
      if (is('p10b')) { prop('cupK', 'rubH', 'hand', 1, [sway(), -0.02 + sway(0.8), 0.05], { s: 1.0 }); t.ex = 'smile'; t.head = [0, -10, 0]; }
      if (is('p11')) { j.ex = 'sad'; j.armR = 'open'; t.armR = 'counter'; }
      if (is('p12')) { t.ex = 'laugh'; t.armL = 'hips'; t.armR = f % 40 < 20 ? 'hips' : 'open'; j.ex = 'smile'; }
      if (pre('p13')) { j.ex = 'shock'; j.armR = 'reach'; j.head = [0, -24, 0]; t.ex = 'sleep'; t.head = [0, -16, 8]; if (f > at(13, 0.75)) j.ex = 'stern'; }
      return done(); }
    // the next morning: the kwarenta again, the hug, the pocket
    if (is('b20') || pre('b21') || is('b22')) { const j = stand('jenS', H3(JS), 90, { seed: 3, ex: 'smile', armL: 'relax', armR: 'relax' }); const t = stand('rubK', H3(TS), -90, { seed: 2, ex: 'warm', armL: 'relax', armR: 'relax' });
      if (is('b20')) { t.armR = 'hold'; prop('bills40', 'rubK', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); j.armR = f > at(20, 0.55) ? 'reach' : 'relax'; j.head = [0, -6, 0]; t.head = [0, -18, 0]; }
      if (is('b21a')) { j.x += 0.37; t.x -= 0.08; j.armL = 'wrap'; j.armR = 'wrap'; t.armL = 'wrapLo'; t.armR = 'wrapLo'; j.hugs = 'rubK'; t.hugs = 'jenS'; j.ex = 'warm'; t.ex = 'laugh'; j.head = [0, 18, 0]; t.head = [0, -20, 0]; if (f > at(21, 0.55)) { j.armR = 'pocket'; j.ex = 'grin'; if (f < at(21, 0.85)) prop('bills40', 'jenS', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); } }
      if (is('b21b')) { j.x += 0.2; t.x -= 0.08; j.armL = 'wrap'; j.armR = 'pocket'; t.armL = 'wrapLo'; t.armR = 'wrapLo'; j.hugs = 'rubK'; t.hugs = 'jenS'; j.ex = 'grin'; t.ex = 'laugh';
        if (f < at(21, 0.85)) prop('bills40', 'jenS', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); }
      if (is('b22')) { L.splice(L.indexOf(t), 1); walk('rubK', A(22) - 30, Bn(22) + 40, [H3(TS), H3([0.8, -0.8]), H3([0.1, 0.2]), H3([0.1, 1.4])], { seed: 2, ex: 'smile', armLw: 'swing', armRw: 'swing', stride: 0.9 }); j.ex = 'grin'; j.armL = 'hips'; j.armR = 'chest'; j.head = [0, 10, 0]; }
      return done(); }
    // 15 years later: Jen the nurse packs his baon into his basket
    if (pre('n27')) { const j = stand('jenN', H3([0.35, -1.85]), 180, { seed: 3, ex: 'smile', armL: 'relax', armR: 'reach' }); j.head = [0, -20, 0];
      if (f < at(27, 0.62)) prop('lunchBag', 'jenN', 'hand', 1, [0, 0.0, 0.04], { s: 1.0 }); else { j.armR = 'relax'; j.ex = 'grin'; j.head = [0, 8, 0]; }
      if (is('n27a')) { j.head = [0, 30, 0]; j.ex = 'grin'; } return done(); }
    if (is('n28')) { const w = walk('jenN', A(28) - 6, Bn(28), [H3([0.1, 0.6]), H3([0.05, -0.9]), H3([-0.2, -1.45])], { seed: 3, ex: 'drowsy', armLw: 'hold', armRw: 'relax', ry: 180, armL: 'hold', stride: 0.8 }); prop('bag', 'jenN', 'hand', -1, [0, -0.05, 0.03], { s: 0.9 }); return done(); }
    if (is('n29')) { const j = sit('jenN', H3(JN), 180, 0.46, { seed: 3, ex: 'shock', armL: 'hold', armR: 'hold' }); prop('bills40', 'jenN', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); prop('noteK', 'jenN', 'hand', -1, [0, 0.0, 0.06], { s: 1.0 }); j.head = [0, -18, 0]; if (f > at(29, 0.3)) j.ex = 'moved'; if (f > at(29, 0.7)) j.ex = 'laugh'; return done(); }
    if (is('n30')) { const j = sit('jenN', H3(JN), 180, 0.46, { seed: 3, ex: 'moved', armL: 'hold', armR: 'hold' }); const t = stand('rubO', H3(TA), fTJ, { seed: 2, ex: 'warm', armL: 'relax', armR: 'chest' }); look(t, TA, JN, 36); look(j, JN, TA, 40); return done(); }
    if (is('n31')) { const j = stand('jenN', H3([1.65, -1.9]), 90, { seed: 3, ex: 'moved', armL: 'wrap', armR: 'wrap', hugs: 'rubO' }); const t = stand('rubO', H3([2.08, -1.9]), -90, { seed: 2, ex: 'warm', armL: 'wrapLo', armR: 'wrapLo', hugs: 'jenN' }); j.head = [0, 10, 0]; t.head = [0, -10, 0]; return done(); }
    return done(); }

  // ---------------- THE PALENGKE STREET ----------------
  if (set === 'lako') { const K = at_(X.lako);
    const diners = () => { sit('kv1', K([-1.9, -1.95]), 0, 0.44, { seed: 11, ex: 'smile', armL: 'counter', armR: f % 44 < 22 ? 'mouth' : 'counter' }); sit('kv2', K([-0.45, -1.95]), 0, 0.44, { seed: 12, ex: 'laugh', armL: 'counter', armR: 'counter' });
      sit('kv3', K([-1.2, -0.95]), 180, 0.44, { seed: 13, ex: 'smile', armL: 'counter', armR: f % 50 < 25 ? 'mouth' : 'counter' }); };
    const bebC = () => stand('bebK', K(BEB), 0, { seed: 5, ex: 'smile', armL: 'counter', armR: 'counter' });
    const w = lakoWalk(f, id); const tatW = () => add({ c: 'rub', x: X.lako + w.x, y: 0, z: w.z, ry: w.ry, mode: w.moving ? 'walk' : 'stand', phase: w.phase, seed: 2, ex: 'warm', armL: 'counter', armR: 'counter', head: [0, 0, 0] });
    if (is('s14a')) { tatW(); const j = stand('jenH', K([POST[0] - 0.12, POST[1] - 0.28]), 90, { seed: 3, ex: 'stern', armL: 'chest', armR: 'reach' }); j.head = [0, 0, 10]; look(j, POST, [w.x, w.z], 40); bebC(); return done(); }
    if (is('s14b')) { tatW(); const j = stand('jenH', K([SACK[0] - 0.75, SACK[1] + 0.1]), 90, { seed: 3, ex: 'shock', armL: 'reach', armR: 'reach' }); look(j, SACK, [w.x, w.z], 50); diners(); bebC(); return done(); }
    if (is('s14c')) { tatW(); const j = sit('jenH', K([TUB[0] - 0.15, TUB[1] - 0.5]), 90, 0.3, { seed: 3, ex: 'grin', armL: 'counter', armR: 'counter' }); look(j, TUB, [w.x, w.z], 50); return done(); }
    if (is('s15')) { const t = stand('rub', K([8.0, 1.05]), 0, { seed: 2, ex: 'grin', armL: 'relax', armR: 'mouth' }); t.armL = f % 60 < 30 ? 'wave' : 'relax'; t.head = [0, 6, 0]; stand('kv3', K([9.4, 1.6]), -110, { seed: 13, ex: 'smile' }); return done(); }
    if (is('s16a')) { diners(); const b = bebC(); b.armR = f % 40 < 20 ? 'offer' : 'counter'; sit('rub', K(BEN), 0, 0.44, { seed: 2, ex: 'drowsy', armL: 'counter', armR: 'counter' }); return done(); }
    if (is('s16b', 's16c')) { const t = sit('rub', K(BEN), 0, 0.44, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'hold' }); prop('water', 'rub', 'hand', 1, [0, -0.06, 0.04], { s: 1.0 });
      if (f % 120 < 50) { t.armR = 'mouth'; t.head = [0, 14, 0]; } else t.head = breath(f, 2); look(t, BEN, [-1.2, -1.9], 30); if (is('s16b')) diners(); return done(); }
    if (is('s17', 's18')) { const t = sit('rub', K(BEN), 20, 0.44, { seed: 2, ex: 'warm', armL: 'counter', armR: 'hold' }); prop('water', 'rub', 'hand', 1, [0, -0.06, 0.04], { s: 1.0 }); const b = stand('bebK', K(BEB2), face(BEB2, BEN), { seed: 5, ex: 'stern', armL: 'hips', armR: 'offer' }); prop('plate', 'bebK', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 });
      look(t, BEN, BEB2, 40); look(b, BEB2, BEN);
      if (is('s17') && f > at(17, 0.5)) { b.ex = 'sad'; b.armL = 'point'; }
      if (is('s18')) { t.ex = 'smile'; t.armL = 'chest'; b.ex = 'sad'; b.armL = 'chest'; } return done(); }
    if (is('s19')) { const j = sit('jenH', K([TUB[0] + 0.45, TUB[1] - 0.45]), -90, 0.3, { seed: 3, ex: 'cry', armL: 'counter', armR: 'mouth' }); j.head = [0, -6, 0]; if (f > at(19, 0.6)) j.armL = 'face'; return done(); }
    if (is('b25')) { const t = sit('rub', K(BEN), 10, 0.44, { seed: 2, ex: 'laugh', armL: 'counter', armR: 'mouth' }); const j = sit('jenH', K(BEN2), -10, 0.44, { seed: 3, ex: 'laugh', armL: 'hold', armR: 'offer' }); prop('baunO', 'jenH', 'hand', -1, [0, -0.04, 0.08], { s: 0.9 }); prop('pan1', 'rub', 'hand', 1, [0, 0.02, 0.04], { s: 0.8 });
      look(t, BEN, BEN2, 40); look(j, BEN2, BEN, 40); if (f > at(25, 0.5)) { j.ex = 'cry'; j.armR = 'face'; } if (f > at(25, 0.8)) j.ex = 'laugh'; return done(); }
    return done(); }

  // ---------------- THE CLASSROOM ----------------
  if (set === 'cls') { const R = at_(X.cls);
    const j = sit('jenS', R(JD), 180, 0.38, { seed: 3, ex: 'smile', armL: 'counter', armR: 'counter' });
    [['kB', -0.7, 1.32], ['kG', -2.1, 0.27], ['kB', 2.1, 2.37], ['kG', 2.1, 0.27]].forEach(([c, x, z], i) => { if (L.some((o) => o.c === c)) return; sit(c, R([x, z]), 180, 0.38, { seed: 20 + i, ex: i % 2 ? 'laugh' : 'smile', armL: 'counter', armR: f % (40 + i * 7) < 20 ? 'mouth' : 'counter' }); });
    if (pre('b23')) { j.head = [0, -26, 0]; add({ p: 'baunO', at: [X.cls + 0.82, 0.62, 0.86], ry: 0, s: 1.0 }); if (f > at(23, 0.6)) j.ex = 'shock'; }
    if (is('b24')) { j.ex = 'moved'; j.armL = 'hold'; j.armR = 'hold'; prop('noteK', 'jenS', 'hand', 1, [0, 0.0, 0.06], { s: 1.2 }); j.head = [0, -16, 0]; }
    return done(); }

  // ---------------- TATAY'S OWN STALL ----------------
  if (set === 'mkt') { const M = at_(X.mkt);
    const t = stand('rubO', M(TM), 0, { seed: 2, ex: 'proud', armL: 'counter', armR: f % 70 < 35 ? 'wave' : 'counter' });
    if (is('n26a')) { const b = stand('kv3', M([0.6, 0.15]), 200, { seed: 13, ex: 'smile', armL: 'relax', armR: 'reach' }); look(b, [0.6, 0.15], TM); look(t, TM, [0.6, 0.15], 40); }
    if (is('n26b')) t.ex = 'smile';
    return done(); }
  return done();
};
