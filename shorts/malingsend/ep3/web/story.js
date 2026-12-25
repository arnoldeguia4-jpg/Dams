// "Maling Send" EP 3: shots, cameras, actors and overlays keyed to timing.js (30 fps). DANIEL narrates.
// Sets: church (the exposé + the feast), talyer (the second D Motors, 3 months later).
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
// church: as in EP 2; Lia stands up into the aisle at line 5; Cora walks down the aisle at 12-13
const DW = [-0.45, -4.2], BW = [0.45, -4.2], MW = [-1.3, -4.05], PR_ = [0, -5.35], LW = [-1.6, -3.22], LS = [-0.85, -3.55], CW = [1.0, 5.7], CA = [0.15, -2.75];
const GUESTS = [['gst1', 1.6, -3.2], ['gst2', 2.5, -3.2], ['gst3', -3.2, -2.2], ['gst4', 1.9, -2.2], ['gst5', 3.0, -2.2], ['gst6', -1.9, -1.2], ['gst7', 2.3, -1.2], ['gst8', -2.4, 0.8], ['gsB1', 1.7, 0.8], ['gsB2', 2.9, 0.8], ['gsB3', -1.8, 1.8], ['gsB4', -3.0, 1.8], ['gsB5', 2.2, 1.8], ['gsB6', -2.4, 2.8], ['gsB7', 1.6, 2.8], ['gsB8', 3.0, 3.8], ['gsB9', -1.7, 3.8]];
// talyer (3 months later): Daniel by the bike, Lia brings the coffee
const DM = [0.85, -0.45], LI = [-0.05, 0.45];

// ===== shots =====
const DY = 'day', HL = 'hall';
const fDB = face(DW, BW), fBD = face(BW, DW), fLM = face(LS, MW), fMC = face(MW, CA), fCM = face(CA, MW), fDL = face(DM, LI), fLD = face(LI, DM);
// HOOK + ANG TUTOL
TKC('h1a', 0, 'church', HL, 'msDanW', 180, 1, 0.46, 0.38, { deg: 24 });
TKC('h1b', at(1, 0.55), 'church', HL, 'msBeaW', fBD, 1, 0.5, 0.42, { deg: 24 });
TKC('c2', A(2) - 4, 'church', HL, 'msBeaW', fBD, 1, 0.46, 0.4, { deg: 26 });
TKC('c3', A(3) - 4, 'church', HL, 'msDanW', fDB, -1, 0.46, 0.4, { deg: 28 });
TKC('c4', A(4) - 4, 'church', HL, 'pari', 0, -1, 0.5, 0.44, { deg: 28 });
TKC('c5', A(5) - 4, 'church', HL, 'msDanW', 180, 1, 0.46, 0.4, { deg: 26 });
// ANG VOICE MESSAGE
TKC('c6', A(6) - 6, 'church', HL, 'msDanW', 0, 1, 0.48, 0.42, { deg: 20 });
SH2('c7', A(7) - 4, Bn(7) + 4, 'church', HL, [0, 2.4, -3.4], [0, 1.2, 3.0], 46, [0, 2.3, -3.2], [0, 1.2, 2.0], 44);
TKC('c8', A(8) - 4, 'church', HL, 'msMarW', 170, -1, 0.48, 0.42, { deg: 18 });
TKC('c9', A(9) - 4, 'church', HL, 'msMarW', 150, -1, 0.44, 0.4, { deg: 16 });
TKC('c10', A(10) - 4, 'church', HL, 'msLiaD', fLM, -1, 0.46, 0.42, { deg: 24 });
SH2('c11', A(11) - 4, Bn(11) + 4, 'church', HL, [0, 2.4, -3.4], [0, 1.2, 3.0], 46, [0, 2.3, -3.2], [0, 1.2, 2.0], 44);
// SI ALING CORA
SH2('c12', A(12) - 6, Bn(12) + 4, 'church', HL, [0.55, 1.65, 3.0], [1.0, 1.45, 5.7], 36, [0.55, 1.62, 3.2], [1.0, 1.45, 5.7], 32);
SH2('c13', A(13) - 4, Bn(13) + 4, 'church', HL, [-0.2, 2.0, -3.6], [0.4, 1.2, 3.0], 46, [-0.2, 1.9, -3.5], [0.2, 1.2, -1.5], 44);
TKC('c14', A(14) - 4, 'church', HL, 'coraP', fCM, 1, 0.46, 0.4, { deg: 26 });
TKC('c15', A(15) - 4, 'church', HL, 'msMarW', fMC, -1, 0.44, 0.38, { deg: 24 });
TKC('c16', A(16) - 4, 'church', HL, 'coraP', fCM, 1, 0.42, 0.36, { deg: 22 });
// ANG PAPEL
TKC('c17', A(17) - 4, 'church', HL, 'msBeaW', fBD, 1, 0.44, 0.38, { deg: 22 });
TKC('c18', A(18) - 4, 'church', HL, 'msDanW', fDB, -1, 0.46, 0.4, { deg: 28 });
TKC('c19', A(19) - 4, 'church', HL, 'msLiaD', face(LS, BW), 1, 0.46, 0.42, { deg: 20 });
TKC('c20', A(20) - 4, 'church', HL, 'msBeaW', fBD, 1, 0.4, 0.34, { deg: 18 });
TKC('c21', A(21) - 4, 'church', HL, 'msDanW', fDB, -1, 0.44, 0.36, { deg: 24 });
// ANG SALU-SALO
SH2('c22', A(22) - 6, Bn(22) + 4, 'church', HL, [0, 2.4, -3.7], [0, 1.2, 4.0], 46, [0, 2.6, -3.9], [0, 1.2, 5.0], 48);
TKC('c23', A(23) - 4, 'church', HL, 'msDanW', 0, 1, 0.5, 0.44, { deg: 26 });
SH2('c24', A(24) - 4, Bn(24) + 6, 'church', HL, [0.3, 1.7, -1.6], [-0.4, 1.3, -4.4], 48, [0.4, 1.9, -0.8], [-0.3, 1.25, -4.4], 52);
// TATLONG BUWAN ANG LUMIPAS: the second D Motors
SH2('t25a', A(25) - 14, at(25, 0.5), 'talyer', DY, [0.4, 1.7, 7.6], [0.4, 1.7, 0.0], 44, [0.4, 1.6, 6.2], [0.4, 1.5, 0.0], 44);
SH2('t25b', at(25, 0.5), Bn(25) + 4, 'talyer', DY, [-1.3, 1.6, -1.5], [0.2, 1.1, 2.2], 48, [-1.2, 1.55, -1.3], [0.1, 1.1, 1.2], 44);
TKC('t26', A(26) - 4, 'talyer', DY, 'msLia', fLD, -1, 0.46, 0.42, { deg: 30 });
TKC('t27', A(27) - 4, 'talyer', DY, 'msDan', fDL, 1, 0.46, 0.42, { deg: 30 });
SH2('t28', A(28) - 4, Bn(28) + 4, 'talyer', DY, [0.4, 1.55, 2.7], [0.4, 1.25, 0.0], 44, [0.4, 1.5, 2.3], [0.4, 1.25, 0.0], 40);
SH2('t29', A(29) - 4, TT, 'talyer', DY, [0.4, 1.6, 5.0], [0.4, 1.4, 0.0], 44, [0.4, 1.8, 7.8], [0.4, 1.7, 0.0], 46);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });

export const TRANSITIONS = [[A(25) - 16, 'iris']];
export const lookAt = (f) => ({ flash: f >= A(12) && f < A(12) + 5 ? 1 - (f - A(12)) / 5 : 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays =====
export const OVERLAYS = [
  { a: A(2) + 4, b: at(2, 0.6), k: 'chip', text: 'EP 3: ANG REGALO', col: '#ffd88a', y: 300 },
  { a: A(7) - 2, b: Bn(7) + 4, k: 'msLock', phase: 0, play: true, time: '12:04', day: 'Ebidensya #1' },
  { a: A(11) - 2, b: Bn(11) + 4, k: 'msVid' },
  { a: at(13, 0.4), b: Bn(13), k: 'name', name: 'ALING CORA', sub: 'ang tunay na asawa ni Marco', col: '#c8186a', y: 1640 },
  { a: at(19, 0.15), b: Bn(19) + 6, k: 'msDoc2' },
  { a: A(25) + 4, b: at(25, 0.45), k: 'chip', text: 'TATLONG BUWAN ANG LUMIPAS', col: '#ffd88a', y: 300 },
  { a: at(29, 0.35), b: Bn(29) + 4, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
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
const SPK = { 2: 'bea', 3: 'dan', 4: 'pari', 5: 'dan', 9: 'mar', 10: 'lia', 12: 'cora', 14: 'cora', 15: 'mar', 16: 'cora', 17: 'bea', 18: 'dan', 19: 'lia', 20: 'bea', 23: 'dan', 26: 'lia', 27: 'dan' };
const base = (c) => (c.startsWith('msDan') ? 'dan' : c.startsWith('msBea') ? 'bea' : c.startsWith('msLia') ? 'lia' : c.startsWith('msMar') ? 'mar' : c === 'coraP' ? 'cora' : c);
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

  // ---------------- THE CHURCH ----------------
  if (set === 'church') { const C3 = at_(X.church);
    const p = stand('pari', C3(PR_, 0.3), 0, { seed: 9, ex: 'neutral', armL: 'hold', armR: 'hold' }); prop('books', 'pari', 'hand', -1, [0, 0, 0.06], { s: 1.2 });
    const n = (id_) => { const k = SHOTS.findIndex((s) => s.id === id_); return SHOTS.findIndex((s) => s.id === id) >= k; };
    const shock = !n('c23');
    for (const [c, x, z] of GUESTS) { const g = sit(c, C3([x, z - 0.02]), 180, 0.45, { seed: x * 7 + z, ex: shock ? 'shock' : 'laugh' }); if (!shock) { g.armL = 'open'; g.armR = f % 24 < 12 ? 'open' : 'chest'; } else if (n('c7')) g.ex = 'angry'; }
    let d = stand('msDanW', C3(DW), 175, { seed: 2, ex: 'stern' });
    // Lia: in the pew until line 5, then standing in the aisle
    let l = n('c6') ? stand('msLiaD', C3(LS), fLM, { seed: 5, ex: 'stern', armL: 'relax', armR: 'hold' }) : sit('msLiaD', C3(LW), 180, 0.45, { seed: 5, ex: 'stern' });
    if (n('c6')) prop('phone', 'msLiaD', 'hand', 1, [0, 0, 0.05], { s: 1.0 });
    // Bea and Marco leave at 22
    let b, m;
    if (is('c22')) { b = walk('msBeaW', A(22) - 6, Bn(22), [C3(BW), C3([0.3, -2.0]), C3([0.25, 6.6])], { seed: 4, ex: 'cry', armLw: 'chest', armRw: 'swing', stride: 0.8 });
      m = walk('msMarW', A(22) + 10, Bn(22) + 4, [C3(MW), C3([-0.3, -3.5]), C3([-0.3, 6.6])], { seed: 6, ex: 'sad', armLw: 'swing', armRw: 'swing', stride: 0.95 }); }
    else if (!n('c22')) { b = stand('msBeaW', C3(BW), fBD, { seed: 4, ex: 'shock', armL: 'hold', armR: 'hold' }); prop('bouquet', 'msBeaW', 'hand', 1, [0, -0.02, 0.08], { s: 1.0 }); m = stand('msMarW', C3(MW), 170, { seed: 6, ex: 'shock' }); look(b, BW, DW, 30); }
    // Cora: at the back from 12, down the aisle at 13, then before Marco
    let c = null;
    if (is('c12')) c = stand('coraP', C3(CW), 180, { seed: 8, ex: 'angry', armL: 'hips', armR: 'point' });
    else if (is('c13')) c = walk('coraP', A(13) - 4, Bn(13) - 10, [C3(CW), C3([0.2, 3.0]), C3(CA)], { seed: 8, ex: 'angry', armLw: 'swing', armRw: 'swing', ry: fCM, stride: 0.85 });
    else if (n('c14') && !n('c22')) c = stand('coraP', C3(CA), fCM, { seed: 8, ex: 'angry', armL: 'hips', armR: 'relax' });
    else if (n('c22')) c = stand('coraP', C3([0.95, -3.7]), 200, { seed: 8, ex: 'stern', armL: 'hips' });
    if (pre('h1')) { d.ex = 'stern'; d.ry = 180; b.ex = 'shock'; b.armL = 'chest'; }
    if (is('c2')) { b.ex = 'grin'; b.armL = 'open'; d.ry = fDB; }
    if (is('c3')) { d.ry = fDB; d.ex = 'stern'; d.armL = 'open'; b.ex = 'shock'; }
    if (is('c4')) { p.ex = 'shock'; p.armR = 'open'; }
    if (is('c5')) { d.ry = 180; d.armR = 'point'; d.ex = 'stern'; }
    if (is('c6', 'c7', 'c11')) { d.ry = 0; d.armR = 'point'; d.ex = 'stern'; b.ex = 'shock'; m.ex = 'shock'; }
    if (is('c8')) { m.ex = 'shock'; b.ex = 'cry'; b.head = [0, -20, 0]; }
    if (is('c9')) { m.ex = 'angry'; m.ry = 150; m.armR = 'point'; m.armL = 'open'; }
    if (is('c10')) { l.ex = 'stern'; l.armL = 'point'; look(l, LS, MW, 30); m.ex = 'shock'; }
    if (c && n('c13') && !n('c22')) { m.ry = fMC; look(m, MW, CA, 30); }
    if (is('c14')) { c.armR = f % 50 < 25 ? 'point' : 'chest'; c.ex = 'cry'; }
    if (is('c15')) { m.ex = 'sad'; m.armL = 'open'; m.armR = 'open'; }
    if (is('c16')) { c.ex = 'angry'; c.armR = 'point'; }
    if (n('c17') && !n('c22')) { d.ry = fDB; look(d, DW, BW, 24); b.ry = fBD; }
    if (is('c17')) { b.ex = 'cry'; b.armL = 'chest'; b.armR = 'reach'; }
    if (is('c18')) { d.ex = 'sad'; d.armL = 'open'; b.ex = 'cry'; }
    if (is('c19')) { l.ry = face(LS, BW); l.ex = 'stern'; l.armR = 'offer'; }
    if (is('c20')) { b.ex = 'shock'; b.armL = 'chest'; b.armR = 'chest'; }
    if (is('c21')) { d.ex = 'stern'; }
    if (n('c22')) { d.ry = 0; d.ex = is('c22') ? 'stern' : 'laugh'; }
    if (is('c23')) { d.armL = 'wave'; d.armR = f % 40 < 20 ? 'open' : 'point'; }
    if (is('c24')) { d.armL = 'wave'; d.armR = 'wave'; l.ex = 'laugh'; l.ry = 160; }
    return done(); }

  // ---------------- THE SECOND D MOTORS ----------------
  if (set === 'talyer') { const T = at_(X.talyer);
    const d = stand('msDan', T(DM), fDL, { seed: 2, ex: 'smile', armL: 'relax', armR: 'hold' }); prop('hammer', 'msDan', 'hand', 1, [0, -0.02, 0.04], { s: 0.9 });
    let l;
    if (pre('t25')) { l = walk('msLia', at(25, 0.3), at(25, 0.95), [T([-0.5, 3.2]), T([-0.3, 1.6]), T(LI)], { seed: 5, ex: 'smile', armLw: 'swing', armRw: 'hold', armR: 'hold', ry: fLD, stride: 0.9 }); d.ry = f < at(25, 0.6) ? 60 : fDL; d.armR = f < at(25, 0.6) && f % 50 < 25 ? 'reach' : 'hold'; }
    else { l = stand('msLia', T(LI), fLD, { seed: 5, ex: 'smile', armL: 'relax', armR: 'offer' }); look(l, LI, DM, 34); look(d, DM, LI, 34); }
    if (!is('t28', 't29')) prop('cupK', 'msLia', 'hand', 1, [0, -0.02, 0.05], { s: 1.0 });
    else { d.armL = 'hold'; prop('cupK', 'msDan', 'hand', -1, [0, -0.02, 0.05], { s: 1.0 }); l.armR = 'relax'; }
    if (is('t26')) { l.ex = 'laugh'; l.armR = 'offer'; l.armL = 'chest'; }
    if (is('t27')) { d.ex = 'laugh'; d.armL = 'chest'; }
    if (is('t28', 't29')) { d.ex = 'warm'; l.ex = 'warm'; }
    return done(); }
  return done();
};
