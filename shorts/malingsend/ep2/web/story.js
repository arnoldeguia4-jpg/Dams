// "Maling Send" EP 1: shots, cameras, actors and overlays keyed to timing.js (30 fps). DANIEL narrates.
// Sets: kwarto (Daniel's room at night), talyer (D MOTORS), sala (the couple's living room), cafe (Café Alon).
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
// kwarto: Daniel on the bed edge (bed top 0.46, faces +z)
const DB = [-0.45, -0.68];
// talyer: Daniel by the motorbike, Pareng Jun at the front; at night Daniel on the crate (seat 0.4) and Lia before him
const DM = [0.85, -0.45], JU = [0.35, 0.95], DC = [-2.15, -0.35], LI = [-1.3, 0.05];
// sala: the teal sofa (seat 0.45, faces +z): Bea on the left seat, Daniel on the right
const BS = [-1.42, -1.32], DS = [-0.48, -1.32];
// cafe: Bea and Marco at table 1 (chairs face each other along x), Daniel and Lia at the back table
const BC = [1.7, -1.0], MC = [2.9, -1.0], DCf = [-1.0, -2.6], LCf = [0.2, -2.6];

// ===== shots =====
const DY = 'day', NI = 'night', HM = 'home';
const N = { night: true };
const fJD = face(JU, DM), fDJ = face(DM, JU), fLD = face(LI, DC), fDL = face(DC, LI);
// HOOK: Daniel awake on his bed at night, the phone in his hand
SH2('h1a', 0, at(1, 0.5), 'kwarto', NI, [1.2, 1.3, 1.5], [-0.45, 0.8, -0.7], 46, [0.95, 1.25, 1.2], [-0.45, 0.8, -0.7], 40, { ...N, lampK: 0.7 });
TKC('h1b', at(1, 0.5), 'kwarto', NI, 'msDanH', 0, 1, 0.46, 0.4, { ...N, deg: 26, lampK: 0.7, dy: -0.1 });
// ANG BUHAY NI DANIEL: D MOTORS by day
SH2('t2a', A(2) - 10, at(2, 0.45), 'talyer', DY, [0.4, 1.7, 7.6], [0.4, 1.7, 0.0], 44, [0.4, 1.6, 6.2], [0.4, 1.5, 0.0], 44);
TKC('t2b', at(2, 0.45), 'talyer', DY, 'msDan', 20, -1, 0.5, 0.44, { deg: 30 });
TKC('t3', A(3) - 4, 'talyer', DY, 'msJun', fJD, 1, 0.5, 0.44, { deg: 30 });
TKC('t4', A(4) - 4, 'talyer', DY, 'msDan', fDJ, -1, 0.48, 0.42, { deg: 30 });
// Bea at the sala
SH2('s5a', A(5) - 10, at(5, 0.55), 'sala', HM, [0.9, 1.45, 1.6], [-0.95, 0.85, -1.3], 46, [0.7, 1.4, 1.3], [-0.95, 0.85, -1.3], 42);
TKC('s5b', at(5, 0.55), 'sala', HM, 'msBea', 30, 1, 0.48, 0.42, { deg: 34 });
TKC('s6', A(6) - 4, 'sala', HM, 'msBea', 30, 1, 0.46, 0.42, { deg: 36 });
TKC('s7', A(7) - 4, 'sala', HM, 'msDan', -30, -1, 0.46, 0.42, { deg: 36 });
TKC('s8', A(8) - 4, 'sala', HM, 'msBea', 30, 1, 0.44, 0.4, { deg: 36 });
SH2('s9', A(9) - 4, Bn(9) + 8, 'sala', HM, [-0.95, 1.2, 1.0], [-0.95, 0.85, -1.3], 44, [-0.95, 1.15, 0.7], [-0.95, 0.85, -1.3], 40);
// ANG MALING SEND: midnight in his room
SH2('k10', A(10) - 14, Bn(10) + 4, 'kwarto', NI, [1.2, 1.3, 1.5], [-0.45, 0.8, -0.7], 44, [1.0, 1.25, 1.25], [-0.45, 0.8, -0.7], 40, { ...N, lampK: 0.7 });
TKC('k11', A(11) - 4, 'kwarto', NI, 'msDanH', 0, -1, 0.46, 0.4, { ...N, deg: 24, lampK: 0.7, dy: -0.1 });
TKC('k12', A(12) - 4, 'kwarto', NI, 'msDanH', 0, 1, 0.42, 0.36, { ...N, deg: 22, lampK: 0.7, dy: -0.1 });
TKC('k13', A(13) - 4, 'kwarto', NI, 'msDanH', 0, -1, 0.46, 0.42, { ...N, deg: 26, lampK: 0.7, dy: -0.1 });
// ANG GABING WALANG TULOG: the talyer at night, then Lia comes in at dawn
SH2('n14a', A(14) - 14, at(14, 0.5), 'talyer', NI, [0.8, 1.4, 2.3], [-1.6, 0.8, -0.6], 46, [0.5, 1.35, 1.9], [-1.8, 0.75, -0.5], 42, N);
TKC('n14b', at(14, 0.5), 'talyer', NI, 'msDan', 90, 1, 0.48, 0.42, { ...N, deg: 34, dy: -0.06 });
SH2('n15', A(15) - 30, A(15) + 24, 'talyer', NI, [-0.3, 1.55, -1.75], [-0.8, 1.05, 1.6], 52, [-0.35, 1.52, -1.7], [-1.1, 1.05, 0.6], 48, N);
TKC('n15b', A(15) + 25, 'talyer', NI, 'msLia', fLD, -1, 0.48, 0.42, { ...N, deg: 32 });
TKC('n16', A(16) - 4, 'talyer', NI, 'msDan', fDL, 1, 0.46, 0.4, { ...N, deg: 34, dy: -0.04 });
TKC('n17', A(17) - 4, 'talyer', NI, 'msLia', fLD, -1, 0.46, 0.42, { ...N, deg: 32 });
SH2('n18', A(18) - 4, Bn(18) + 4, 'talyer', NI, [-1.75, 1.3, 1.7], [-1.75, 0.9, -0.15], 44, [-1.75, 1.28, 1.45], [-1.75, 0.9, -0.15], 40, N);
TKC('n19', A(19) - 4, 'talyer', NI, 'msLia', fLD, -1, 0.48, 0.42, { ...N, deg: 32 });
TKC('n20', A(20) - 4, 'talyer', NI, 'msDan', fDL, 1, 0.44, 0.4, { ...N, deg: 34, dy: -0.04 });
TKC('n21', A(21) - 4, 'talyer', NI, 'msLia', fLD, -1, 0.46, 0.42, { ...N, deg: 32 });
// ANG CAFÉ
SH2('c22a', A(22) - 14, at(22, 0.5), 'cafe', DY, [1.2, 1.7, 7.8], [1.0, 1.4, -1.0], 46, [1.3, 1.6, 6.2], [1.6, 1.1, -1.0], 44);
SH2('c22b', at(22, 0.5), Bn(22) + 4, 'cafe', DY, [-1.6, 1.25, -2.0], [2.3, 0.9, -1.0], 44, [-1.5, 1.22, -2.2], [2.3, 0.9, -1.0], 38);
TKC('c23', A(23) - 4, 'cafe', DY, 'msMar', -90, 1, 0.48, 0.42, { deg: 32 });
TKC('c24', A(24) - 4, 'cafe', DY, 'msBeaC', 90, -1, 0.48, 0.42, { deg: 32 });
TKC('c25', A(25) - 4, 'cafe', DY, 'msMar', -90, 1, 0.46, 0.42, { deg: 32 });
TKC('c26', A(26) - 4, 'cafe', DY, 'msBeaC', 90, -1, 0.46, 0.42, { deg: 32 });
TKC('c27', A(27) - 4, 'cafe', DY, 'msDan', 90, -1, 0.48, 0.42, { deg: 30 });
// ANG PAPEL: back at the sala
SH2('p28a', A(28) - 14, at(28, 0.4), 'sala', HM, [0.9, 1.45, 1.6], [-0.95, 0.85, -1.3], 46, [0.7, 1.4, 1.3], [-0.95, 0.85, -1.3], 42);
TKC('p28b', at(28, 0.4), 'sala', HM, 'msBea', 30, 1, 0.46, 0.42, { deg: 36 });
SH2('p29', A(29) - 4, Bn(29) + 6, 'sala', HM, [-0.95, 1.2, 1.0], [-0.95, 0.85, -1.3], 44, [-0.95, 1.15, 0.7], [-0.95, 0.85, -1.3], 40);
TKC('p30', A(30) - 4, 'sala', HM, 'msDan', -30, -1, 0.46, 0.42, { deg: 36 });
TKC('p31', A(31) - 4, 'sala', HM, 'msBea', 30, 1, 0.44, 0.4, { deg: 36 });
TKC('p32a', A(32) - 4, 'sala', HM, 'msDan', -30, -1, 0.44, 0.38, { deg: 32 });
SH2('p32b', at(32, 0.55), TT, 'sala', HM, [0.7, 1.35, 1.3], [-0.95, 0.85, -1.3], 40, [1.2, 1.6, 2.2], [-0.95, 0.85, -1.3], 50);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(2) - 12, 'iris'], [A(5) - 12, 'whip'], [A(10) - 16, 'iris'], [A(14) - 16, 'iris'], [A(22) - 16, 'iris'], [at(22, 0.5) - 4, 'whip'], [A(28) - 16, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: at(2, 0.48), b: Bn(2) + 2, k: 'name', name: 'DANIEL', sub: 'mekaniko • may-ari ng D Motors', col: '#2a5aa8', y: 1640 },
  { a: A(3), b: Bn(3), k: 'name', name: 'PARENG JUN', sub: 'suki ng talyer', col: '#c88020', y: 1640 },
  { a: at(5, 0.6), b: Bn(5) + 4, k: 'name', name: 'BEA', sub: 'ang fiancée', col: '#e86a9a', y: 1640 },
  { a: A(9) - 2, b: Bn(9) + 6, k: 'msBudget' },
  { a: A(11) - 2, b: Bn(11) + 8, k: 'msLock', phase: 0, play: true, time: '12:04' },
  { a: A(13), b: at(13, 0.5), k: 'msLock', phase: 1, time: '12:05' },
  { a: at(13, 0.5) + 1, b: Bn(13) + 6, k: 'msLock', phase: 2, time: '12:05' },
  { a: A(14) - 6, b: at(14, 0.3), k: 'chip', text: 'ALAS-KWATRO NG MADALING-ARAW', col: '#ffd88a', y: 300 },
  { a: at(15, 0.5), b: Bn(15) + 4, k: 'name', name: 'LIA', sub: 'abogada • matalik na kaibigan', col: '#2a6a52', y: 1640 },
  { a: A(22) - 6, b: at(22, 0.35), k: 'chip', text: 'KINABUKASAN', col: '#ffd88a', y: 300 },
  { a: A(23), b: Bn(23), k: 'name', name: 'MARCO', sub: '"pinsan" daw ni Bea', col: '#7a1e32', y: 1640 },
  { a: A(27), b: Bn(27) + 6, k: 'rec' },
  { a: at(29, 0.12), b: Bn(29) + 6, k: 'msDoc' },
  { a: at(32, 0.6), b: Bn(32) + 4, k: 'msNext', text: 'ABANGAN', title: 'EP 2: ANG PLANO', sub: 'Sa araw ng kasal, may regalo si Daniel…' },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night;
  const pw = { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, ub = { flood: false }, mv = { pillow: true, bake: true, t1cups: true, t1ens: set === 'cafe' };
  const mr = { home: true, karin: true, arch: false, rope: false, tarp: false, aptNoX: true };
  const pk = { parol: false, xl: false, noTree: true, door: 0, gate: 0, plates: false };
  const ps = { line: false, bench: false };
  const bg = { smoke: false, grill: true, open: true, jar: true, plate: false, oath: false, gard: false, resto: false, kitJar: false };
  return { rain: 0, rainX: X.street, rainZ: 2, kwDay: false, wind: 0, kw: {},
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0], anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false } , kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: {},
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };


// ===== actors =====
// lip-sync: dialogue only; Daniel's narration has no mouth. 11 is the voice message (no mouth on screen).
const SPK = { 3: 'jun', 4: 'dan', 6: 'bea', 7: 'dan', 8: 'bea', 12: 'dan', 15: 'lia', 16: 'dan', 17: 'lia', 19: 'lia', 20: 'dan', 21: 'lia', 23: 'mar', 24: 'bea', 25: 'mar', 26: 'bea', 28: 'bea', 30: 'dan', 31: 'bea' };
const base = (c) => (c.startsWith('msDan') ? 'dan' : c.startsWith('msBea') ? 'bea' : c === 'msLia' ? 'lia' : c === 'msMar' ? 'mar' : c === 'msJun' ? 'jun' : c);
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
    for (const o of L) if (o.c && !o.mute && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];

  // ---------------- DANIEL'S ROOM (night) ----------------
  if (set === 'kwarto') { const R = at_(X.kwarto);
    const d = sit('msDanH', R(DB), 0, 0.46, { seed: 2, ex: 'sad', armL: 'counter', armR: 'hold' }); prop('phone', 'msDanH', 'hand', 1, [0, 0.0, 0.05], { s: 1.0, glow: true }); d.head = [0, -18, 0];
    if (pre('h1')) d.ex = f > at(1, 0.6) ? 'stern' : 'sad';
    if (is('k10')) { d.ex = f < A(10) + 40 ? 'sleep' : 'neutral'; d.head = f < A(10) + 40 ? [0, -26, 6] : [0, -18, 0]; }
    if (is('k11')) { d.ex = f > at(11, 0.5) ? 'shock' : 'neutral'; d.armL = 'hold'; }
    if (is('k12')) { d.ex = 'shock'; d.armL = 'chest'; d.head = [0, -8, 4]; }
    if (is('k13')) { d.ex = f > at(13, 0.55) ? 'stern' : 'cry'; d.armL = 'hold'; }
    return done(); }

  // ---------------- D MOTORS ----------------
  if (set === 'talyer') { const T = at_(X.talyer);
    if (pre('t')) { const d = stand('msDan', T(DM), 20, { seed: 2, ex: 'smile', armL: 'relax', armR: 'hold' }); prop('hammer', 'msDan', 'hand', 1, [0, -0.02, 0.04], { s: 0.9 });
      if (is('t2a')) { d.armR = f % 50 < 25 ? 'reach' : 'hold'; d.ry = 70; d.head = [0, -14, 0]; }
      if (!is('t2a')) { const j = stand('msJun', T(JU), fJD, { seed: 7, ex: 'laugh', armL: 'relax', armR: 'wave' }); look(j, JU, DM, 36); d.ry = fDJ; look(d, DM, JU, 36);
        if (is('t3')) { j.armR = f % 40 < 20 ? 'wave' : 'open'; j.armL = 'point'; d.ex = 'grin'; }
        if (is('t4')) { d.ex = 'laugh'; d.armL = 'open'; j.ex = 'laugh'; j.armL = 'hips'; } }
      return done(); }
    // night: Daniel on the crate facing the bike; Lia comes in from the street
    const d = sit('msDan', T(DC), 90, 0.4, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter' }); d.head = [0, -14, 0];
    if (pre('n14')) { d.ex = f > at(14, 0.6) ? 'angry' : 'sad'; if (f > at(14, 0.6)) { d.armL = 'chest'; d.armR = 'open'; } return done(); }
    let l;
    if (is('n15', 'n15b')) { l = walk('msLia', A(15) - 30, A(15) + 20, [T([-0.6, 2.2]), T([-0.9, 1.0]), T(LI)], { seed: 5, ex: 'shock', armLw: 'swing', armRw: 'swing', ry: fLD, stride: 0.9 }); d.ex = 'sad'; look(d, DC, [l.x - X.talyer, l.z], 40); return done(); }
    l = stand('msLia', T(LI), fLD, { seed: 5, ex: 'shock', armL: 'relax', armR: 'relax' }); look(l, LI, DC, 36); look(d, DC, LI, 36);
    if (is('n16')) { d.ex = 'cry'; d.armR = 'hold'; prop('phone', 'msDan', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); }
    if (is('n17')) { l.ex = 'shock'; l.armL = 'chest'; }
    if (is('n18')) { d.ex = 'cry'; d.armR = 'offer'; prop('phone', 'msDan', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); l.ex = f > at(18, 0.5) ? 'angry' : 'shock'; l.armL = 'chest'; l.head = [0, -16, 0]; }
    if (is('n19')) { l.ex = 'stern'; l.armR = f % 50 < 25 ? 'open' : 'point'; l.armL = 'hips'; d.ex = 'sad'; }
    if (is('n20')) { d.ex = 'cry'; d.armL = 'chest'; d.armR = 'reach'; }
    if (is('n21')) { l.ex = 'warm'; l.armR = 'reach'; l.armL = 'chest'; d.ex = 'moved'; }
    return done(); }

  // ---------------- THE SALA ----------------
  if (set === 'sala') { const R = at_(X.sala);
    const b = sit('msBea', R(BS), 30, 0.45, { seed: 4, ex: 'smile', armL: 'counter', armR: 'counter' }); const d = sit('msDan', R(DS), -30, 0.45, { seed: 2, ex: 'warm', armL: 'counter', armR: 'counter' }); look(b, BS, DS, 40); look(d, DS, BS, 40);
    if (pre('s5')) { d.ex = 'warm'; b.ex = 'laugh'; b.armR = 'hold'; prop('phone', 'msBea', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); }
    if (is('s6')) { b.ex = 'grin'; b.armR = 'offer'; prop('phone', 'msBea', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); b.armL = f % 40 < 20 ? 'chest' : 'open'; }
    if (is('s7')) { d.ex = 'smile'; d.armL = 'open'; b.armR = 'hold'; prop('phone', 'msBea', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); }
    if (is('s8', 's9')) { b.ex = 'laugh'; b.armL = 'wrap'; b.armR = 'chest'; b.head = [0, 24, 6]; d.ex = 'warm'; }
    if (pre('p28')) { b.ex = 'smile'; b.armR = 'offer'; prop('paper', 'msBea', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); }
    if (is('p29')) { d.armR = 'hold'; d.armL = 'hold'; prop('paper', 'msDan', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); d.ex = 'stern'; d.head = [0, -20, 0]; b.ex = 'smile'; }
    if (is('p30')) { d.ex = 'smile'; d.armR = 'hold'; prop('paper', 'msDan', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); d.armL = 'open'; }
    if (is('p31')) { b.ex = 'laugh'; b.armL = 'chest'; b.armR = 'chest'; d.armR = 'hold'; prop('paper', 'msDan', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); }
    if (pre('p32')) { b.ex = 'laugh'; b.armL = 'wrap'; b.head = [0, 24, 6]; d.ex = f > at(32, 0.3) ? 'stern' : 'smile'; d.armR = 'hold'; prop('paper', 'msDan', 'hand', 1, [0, 0.0, 0.06], { s: 1.0 }); }
    return done(); }

  // ---------------- CAFÉ ALON ----------------
  if (set === 'cafe') { const C3 = at_(X.cafe);
    const b = sit('msBeaC', C3(BC), 90, 0.46, { seed: 4, ex: 'laugh', armL: 'counter', armR: 'reach' }); const m = sit('msMar', C3(MC), -90, 0.46, { seed: 6, ex: 'grin', armL: 'counter', armR: 'reach' }); look(b, BC, MC, 30); look(m, MC, BC, 30);
    const d = sit('msDan', C3(DCf), 90, 0.46, { seed: 2, ex: 'stern', armL: 'counter', armR: 'hold' }); prop('cupK', 'msDan', 'hand', -1, [0, -0.02, 0.05], { s: 1.0 }); d.armL = 'hold'; prop('phone', 'msDan', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 });
    const l = sit('msLia', C3(LCf), -90, 0.46, { seed: 5, ex: 'stern', armL: 'counter', armR: 'counter' }); l.head = [0, 0, 0];
    if (is('c23')) { m.ex = 'grin'; m.armL = 'open'; }
    if (is('c24')) { b.ex = 'laugh'; b.armL = f % 40 < 20 ? 'open' : 'chest'; }
    if (is('c25')) { m.ex = 'laugh'; m.armL = 'point'; }
    if (is('c26')) { b.ex = 'grin'; b.armL = 'chest'; }
    if (is('c27')) { d.ex = 'stern'; d.head = [0, 0, 0]; }
    return done(); }
  return done();
};
