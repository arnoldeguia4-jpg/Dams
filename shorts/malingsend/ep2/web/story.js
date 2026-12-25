// "Maling Send" EP 2: shots, cameras, actors and overlays keyed to timing.js (30 fps). DANIEL narrates.
// Sets: talyer (D MOTORS, day), sala (day and night), church (the wedding).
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
// talyer: Daniel by the motorbike, Lia comes in from the street with the folder
const DM = [0.85, -0.45], LI = [-0.15, 0.55];
// sala: the teal sofa (seat 0.45, faces +z); at night Daniel stands right of the coffee table
const BS = [-1.42, -1.32], DS = [-0.48, -1.32], DN = [0.2, -0.75];
// church: Daniel and Bea before the altar step, Marco (best man) beside Daniel, the priest on the platform, Lia in the front pew, Cora at the back
const DW = [-0.45, -4.2], BW = [0.45, -4.2], MW = [-1.3, -4.05], PR_ = [0, -5.35], LW = [-1.6, -3.22], CW = [1.0, 5.7];
const GUESTS = [['gst1', 1.6, -3.2], ['gst2', 2.5, -3.2], ['gst3', -3.2, -2.2], ['gst4', 1.9, -2.2], ['gst5', 3.0, -2.2], ['gst6', -1.9, -1.2], ['gst7', 2.3, -1.2], ['gst8', -2.4, 0.8], ['gsB1', 1.7, 0.8], ['gsB2', 2.9, 0.8], ['gsB3', -1.8, 1.8], ['gsB4', -3.0, 1.8], ['gsB5', 2.2, 1.8], ['gsB6', -2.4, 2.8], ['gsB7', 1.6, 2.8], ['gsB8', 3.0, 3.8], ['gsB9', -1.7, 3.8]];

// ===== shots =====
const DY = 'day', NI = 'night', HM = 'home', HL = 'hall';
const N = { night: true };
const fLD = face(LI, DM), fDL = face(DM, LI), fBD = face(BS, DN), fDB = face(DN, BS);
// HOOK: Daniel alone in the talyer at night, the folder on the bench
SH2('h1a', 0, at(1, 0.5), 'talyer', NI, [0.6, 1.45, 2.3], [-1.6, 0.85, -0.5], 46, [0.4, 1.4, 1.9], [-1.8, 0.8, -0.4], 42, N);
TKC('h1b', at(1, 0.5), 'talyer', NI, 'msDan', 90, 1, 0.48, 0.4, { ...N, deg: 34, dy: -0.06 });
// ANG MGA PAPELES (day)
SH2('t2', A(2) - 12, Bn(2) + 4, 'talyer', DY, [-1.3, 1.6, -1.5], [0.2, 1.1, 2.2], 48, [-1.2, 1.55, -1.3], [0.1, 1.1, 1.2], 44);
TKC('t3', A(3) - 4, 'talyer', DY, 'msLia', fLD, -1, 0.48, 0.42, { deg: 32 });
TKC('t4', A(4) - 2, 'talyer', DY, 'msLia', fLD, -1, 0.42, 0.38, { deg: 28 });
TKC('t5', A(5) - 4, 'talyer', DY, 'msDan', fDL, 1, 0.46, 0.42, { deg: 32 });
TKC('t6', A(6) - 4, 'talyer', DY, 'msLia', fLD, -1, 0.46, 0.42, { deg: 32 });
TKC('t7', A(7) - 4, 'talyer', DY, 'msDan', fDL, 1, 0.44, 0.4, { deg: 32 });
TKC('t8', A(8) - 4, 'talyer', DY, 'msLia', fLD, -1, 0.44, 0.4, { deg: 30 });
SH2('t9', A(9) - 4, Bn(9) + 8, 'talyer', DY, [1.8, 1.45, 1.5], [0.35, 1.2, 0.05], 44, [1.6, 1.42, 1.3], [0.35, 1.2, 0.05], 40);
// ANG LIHIM NI MARCO
TKC('t10', A(10) - 4, 'talyer', DY, 'msLia', fLD, -1, 0.48, 0.42, { deg: 30 });
TKC('t11', A(11) - 4, 'talyer', DY, 'msLia', fLD, -1, 0.42, 0.36, { deg: 26 });
TKC('t12', A(12) - 4, 'talyer', DY, 'msDan', fDL, 1, 0.44, 0.38, { deg: 30 });
TKC('t13', A(13) - 4, 'talyer', DY, 'msLia', fLD, -1, 0.46, 0.42, { deg: 32 });
TKC('t14', A(14) - 4, 'talyer', DY, 'msDan', fDL, 1, 0.42, 0.34, { deg: 20 });
// ANG BEST MAN (sala, day)
SH2('s15a', A(15) - 12, at(15, 0.35), 'sala', HM, [0.9, 1.45, 1.6], [-0.95, 0.85, -1.3], 46, [0.7, 1.4, 1.3], [-0.95, 0.85, -1.3], 42);
TKC('s15b', at(15, 0.35), 'sala', HM, 'msBeaC', 30, 1, 0.48, 0.42, { deg: 36 });
TKC('s16', A(16) - 4, 'sala', HM, 'msDanH', -30, -1, 0.46, 0.42, { deg: 36 });
TKC('s17', A(17) - 4, 'sala', HM, 'msBeaC', 30, 1, 0.44, 0.4, { deg: 36 });
TKC('s18', A(18) - 4, 'sala', HM, 'msDanH', -30, -1, 0.42, 0.34, { deg: 24 });
// MUNTIK NANG MABISTO (sala, night)
SH2('n19', A(19) - 14, Bn(19) + 4, 'sala', NI, [1.5, 1.5, 1.7], [-1.4, 1.0, -1.2], 54, [1.3, 1.45, 1.4], [-0.6, 0.95, -1.0], 46, N);
TKC('n20', A(20) - 4, 'sala', NI, 'msBeaC', fBD, 1, 0.46, 0.42, { ...N, deg: 34 });
TKC('n21', A(21) - 4, 'sala', NI, 'msDanH', fDB, -1, 0.4, 0.32, { ...N, deg: 22 });
TKC('n22', A(22) - 4, 'sala', NI, 'msDanH', fDB, -1, 0.46, 0.42, { ...N, deg: 32 });
TKC('n23', A(23) - 4, 'sala', NI, 'msBeaC', fBD, 1, 0.46, 0.42, { ...N, deg: 34 });
SH2('n24', A(24) - 4, Bn(24) + 8, 'sala', NI, [-0.95, 1.2, 1.0], [-0.95, 0.85, -1.3], 44, [-0.95, 1.15, 0.7], [-0.95, 0.85, -1.3], 40, N);
// ANG KASAL
SH2('c25a', A(25) - 14, at(25, 0.5), 'church', HL, [0, 2.4, -3.7], [0, 1.2, 5.0], 46, [0, 2.0, -3.3], [0, 1.15, 1.5], 42);
TKC('c25b', at(25, 0.5), 'church', HL, 'msDanW', 0, 1, 0.5, 0.44, { deg: 30 });
TKC('c26a', A(26) - 4, 'church', HL, 'msLiaD', 180, -1, 0.46, 0.42, { deg: 30 });
SH2('c26b', at(26, 0.55), Bn(26) + 6, 'church', HL, [0.55, 1.65, 3.2], [1.0, 1.45, 5.7], 36, [0.55, 1.62, 3.5], [1.0, 1.45, 5.7], 32);
TKC('c27', A(27) - 4, 'church', HL, 'pari', 0, -1, 0.5, 0.44, { deg: 28 });
TKC('c28', A(28) - 4, 'church', HL, 'msBeaW', 180, 1, 0.48, 0.42, { deg: 12 });
TKC('c29', A(29) - 6, 'church', HL, 'msDanW', 180, 1, 0.44, 0.34, { deg: 26 });
TKC('c30', A(30) - 4, 'church', HL, 'msBeaW', 180, 1, 0.42, 0.36, { deg: 10 });
SH2('c31', A(31) - 4, TT, 'church', HL, [0, 2.6, -5.9], [0, 1.0, 0.5], 48, [0, 3.0, -6.6], [0, 1.0, 1.5], 54);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(2) - 14, 'iris'], [A(15) - 14, 'iris'], [A(19) - 16, 'iris'], [A(25) - 16, 'iris']];
export const lookAt = (f) => ({ flash: f >= A(29) && f < A(29) + 6 ? 1 - (f - A(29)) / 6 : 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (no text in the first or last seconds; one card at a time, never over a face) =====
export const OVERLAYS = [
  { a: A(1) + 40, b: at(1, 0.7), k: 'chip', text: 'EP 2: ANG PLANO', col: '#ffd88a', y: 300 },
  { a: at(3, 0.25), b: Bn(4) + 4, k: 'msPermit' },
  { a: at(9, 0.15), b: Bn(9) + 6, k: 'msBank', dim: true, y: 960 },
  { a: A(11) + 4, b: Bn(11), k: 'chip', text: 'MAY ASAWA SI MARCO', col: '#ff9a9a', y: 300 },
  { a: A(15) + 6, b: at(15, 0.33), k: 'chip', text: 'ISANG ARAW BAGO ANG KASAL', col: '#ffd88a', y: 300 },
  { a: at(20, 0.1), b: Bn(20) + 6, k: 'msChats', dim: true, y: 960 },
  { a: A(25) + 4, b: at(25, 0.3), k: 'chip', text: 'ARAW NG KASAL', col: '#ffd88a', y: 300 },
  { a: at(26, 0.6), b: Bn(26) + 4, k: 'name', name: 'ALING CORA', sub: 'ang tunay na asawa ni Marco', col: '#c8186a', y: 1640 },
  { a: at(31, 0.35), b: Bn(31) + 4, k: 'msNext', text: 'ABANGAN', title: 'EP 3: ANG REGALO', sub: 'Ang huling bahagi' },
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
    night: nt, salaDoor: id === 'n19' ? 1 : 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false } , kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: {},
    pw, pk, lp: null, ub, mv, mr, ps, bg,
    lampK: S.lampK ?? (nt ? 1.1 : 0.75) }; };


// ===== actors =====
const SPK = { 3: 'lia', 4: 'lia', 5: 'dan', 6: 'lia', 7: 'dan', 8: 'lia', 10: 'lia', 11: 'lia', 12: 'dan', 13: 'lia', 15: 'bea', 16: 'dan', 17: 'bea', 20: 'bea', 22: 'dan', 23: 'bea', 26: 'lia', 27: 'pari', 29: 'dan', 30: 'bea' };
const base = (c) => (c.startsWith('msDan') ? 'dan' : c.startsWith('msBea') ? 'bea' : c.startsWith('msLia') ? 'lia' : c.startsWith('msMar') ? 'mar' : c);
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

  // ---------------- D MOTORS ----------------
  if (set === 'talyer') { const T = at_(X.talyer);
    if (pre('h1')) { const d = sit('msDan', T([-2.15, -0.35]), 90, 0.4, { seed: 2, ex: 'stern', armL: 'counter', armR: 'counter' }); d.head = [0, -12, 0]; return done(); }
    const d = stand('msDan', T(DM), fDL, { seed: 2, ex: 'neutral', armL: 'relax', armR: 'hold' }); prop('hammer', 'msDan', 'hand', 1, [0, -0.02, 0.04], { s: 0.9 });
    let l;
    if (is('t2')) { l = walk('msLia', A(2) - 12, at(2, 0.75), [T([-0.5, 3.2]), T([-0.3, 1.6]), T(LI)], { seed: 5, ex: 'stern', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: fLD, stride: 0.9 }); d.ry = f < at(2, 0.5) ? 60 : fDL; d.armR = f < at(2, 0.5) && f % 50 < 25 ? 'reach' : 'hold'; look(d, DM, [l.x - X.talyer, l.z], 40); }
    else { l = stand('msLia', T(LI), fLD, { seed: 5, ex: 'stern', armL: 'relax', armR: 'hold' }); look(l, LI, DM, 34); look(d, DM, LI, 34); }
    prop('folder', 'msLia', 'hand', 1, [0, -0.02, 0.06], { s: 1.0 });
    if (is('t3')) { l.armL = f % 50 < 25 ? 'open' : 'point'; }
    if (is('t4')) { l.ex = 'stern'; l.armL = 'point'; d.ex = 'shock'; }
    if (is('t5')) { d.ex = 'shock'; d.armL = 'chest'; }
    if (is('t6')) { l.ex = 'neutral'; l.armL = 'open'; }
    if (is('t7')) { d.ex = 'sad'; d.head = [0, -12, 0]; }
    if (is('t8')) { l.ex = 'angry'; l.armL = 'point'; }
    if (is('t9')) { d.armR = 'hold'; d.armL = 'hold'; L.splice(L.findIndex((o) => o.p === 'hammer'), 1); prop('phone', 'msDan', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 }); d.ex = 'stern'; d.head = [0, -18, 0]; l.ex = 'smile'; }
    if (is('t10')) { l.ex = 'stern'; l.armL = 'chest'; }
    if (is('t11')) { l.ex = 'sad'; l.armL = 'open'; d.ex = 'shock'; }
    if (is('t12')) { d.ex = 'shock'; d.armL = 'open'; }
    if (is('t13')) { l.ex = 'stern'; l.armL = f % 60 < 30 ? 'open' : 'chest'; }
    if (is('t14')) { d.ex = 'stern'; d.armL = 'hips'; }
    return done(); }

  // ---------------- THE SALA ----------------
  if (set === 'sala') { const R = at_(X.sala);
    if (pre('s') || is('n24')) { const b = sit('msBeaC', R(BS), 30, 0.45, { seed: 4, ex: 'smile', armL: 'counter', armR: 'counter' }); const d = sit('msDanH', R(DS), -30, 0.45, { seed: 2, ex: 'warm', armL: 'counter', armR: 'counter' }); look(b, BS, DS, 40); look(d, DS, BS, 40);
      if (pre('s15')) { b.ex = 'grin'; b.armR = 'chest'; b.armL = f % 50 < 25 ? 'open' : 'chest'; }
      if (is('s16')) { d.ex = 'smile'; d.armL = 'open'; }
      if (is('s17')) { b.ex = 'laugh'; b.armL = 'wrap'; b.armR = 'chest'; b.head = [0, 24, 6]; }
      if (is('s18')) { d.ex = 'stern'; d.head = [0, -6, 0]; b.ex = 'laugh'; b.armL = 'wrap'; b.head = [0, 24, 6]; }
      if (is('n24')) { b.ex = 'smile'; b.armL = 'wrap'; b.armR = 'chest'; b.head = [0, 24, 6]; d.ex = 'stern'; }
      return done(); }
    const b = sit('msBeaC', R(BS), fBD, 0.45, { seed: 4, ex: 'stern', armL: 'hold', armR: 'hold' }); prop('phone', 'msBeaC', 'hand', 1, [0, 0.0, 0.05], { s: 1.0 });
    let d;
    if (is('n19')) { d = walk('msDanH', A(19) + 20, at(19, 0.75), [R([-2.55, -1.95]), R([-2.2, -0.55]), R([-0.6, 0.05]), R(DN)], { seed: 2, ex: 'neutral', armLw: 'swing', armRw: 'swing', ry: fDB, stride: 0.95 });
      b.head = [0, -20, 0]; if (f > at(19, 0.8)) { d.ex = 'shock'; look(b, BS, DN, 40); } }
    else { d = stand('msDanH', R(DN), fDB, { seed: 2, ex: 'neutral' }); look(d, DN, BS, 34); look(b, BS, DN, 36); }
    if (is('n20')) { b.ex = 'stern'; b.armR = 'offer'; }
    if (is('n21')) { d.ex = 'shock'; d.armL = 'chest'; }
    if (is('n22')) { d.ex = 'grin'; d.armL = 'open'; d.armR = f % 50 < 25 ? 'point' : 'open'; }
    if (is('n23')) { b.ex = 'laugh'; b.armL = 'chest'; }
    return done(); }

  // ---------------- THE CHURCH ----------------
  if (set === 'church') { const C3 = at_(X.church);
    const p = stand('pari', C3(PR_, 0.3), 0, { seed: 9, ex: 'warm', armL: 'hold', armR: 'hold' }); prop('books', 'pari', 'hand', -1, [0, 0, 0.06], { s: 1.2 });
    const d = stand('msDanW', C3(DW), 180, { seed: 2, ex: 'warm' }), m = stand('msMarW', C3(MW), 170, { seed: 6, ex: 'grin', armL: 'relax', armR: 'relax' });
    const l = sit('msLiaD', C3(LW), 180, 0.45, { seed: 5, ex: 'stern' });
    for (const [c, x, z] of GUESTS) { const g = sit(c, C3([x, z - 0.02]), 180, 0.45, { seed: x * 7 + z, ex: 'smile' }); if (f > A(29)) g.ex = 'shock'; }
    let b;
    if (pre('c25')) { b = walk('msBeaW', A(25) - 14, at(25, 0.85), [C3([0.0, 6.0]), C3([0.1, -1.5]), C3(BW)], { seed: 4, ex: 'smile', armLw: 'hold', armRw: 'hold', armL: 'hold', armR: 'hold', ry: 180, stride: 0.75 }); d.ry = face(DW, [b.x - X.church, b.z]); d.ex = 'warm'; m.ry = d.ry; }
    else b = stand('msBeaW', C3(BW), 190, { seed: 4, ex: 'smile', armL: 'hold', armR: 'hold' });
    prop('bouquet', 'msBeaW', 'hand', 1, [0, -0.02, 0.08], { s: 1.0 });
    if (!pre('c25')) { d.ry = 175; look(d, DW, BW, 24); look(b, BW, DW, 24); }
    if (is('c26a')) { l.ex = 'stern'; l.head = [0, 18, 4]; l.armR = 'chest'; }
    if (f >= at(26, 0.5)) stand('coraP', C3(CW), 180, { seed: 8, ex: 'angry', armL: 'hips', armR: 'chest' });
    if (is('c27')) { p.ex = 'neutral'; p.armR = 'open'; }
    if (is('c28')) { b.ex = 'smile'; look(b, BW, DW, 30); }
    if (is('c29')) { d.ex = 'stern'; d.ry = 180; d.head = [0, 0, 0]; d.armR = 'chest'; }
    if (is('c30', 'c31')) { b.ex = 'shock'; b.armL = 'chest'; look(b, BW, DW, 34); d.ex = 'stern'; m.ex = 'shock'; p.ex = 'shock'; }
    return done(); }
  return done();
};
