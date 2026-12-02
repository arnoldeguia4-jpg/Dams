// TINDAHAN: "Chismosa Squad" — three tinderas who only gossip, Paul's nguso is the lookout for the amo Julie Ann.
// Twist: Julie Ann is the biggest chismosa; now four gossip and Paul sells everything. TOTAL 2647.
import { THREE, scene, ss, easeOut, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, hold, soft } from './blocky.js';
import { ground, road, street, store, grill, lamp, tree, rb, sign } from './props.js';
import { pill, shout, burst, puff, dizzy, confetti, glowCard, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2647;
export const FLASHES = [[1314, 1320], [1914, 1920], [2116, 2122]];
export const MUSIC_STOP = 2120;
const SZ = -5.0;                  // store (counter front face at z -4.15)
const TZ = -3.2;                  // where the tinderas huddle
const TX = { messy: -1.05, jenny: 0, tintin: 1.05 };
const T4 = { messy: -1.5, julie: -0.45, jenny: 0.6, tintin: 1.6 };  // the huddle once Julie Ann joins (she sits)
const GX = 3.5, GZ = -3.0;        // Paul's grill (Paul stands behind it at GZ - 0.75)
const KX = -11;                   // the kanto Julie Ann comes from

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, cam, o = {}) => ({ id, a, b, light: o.light || 'lugar', at: o.at || [0, 1, -3.5], span: o.span || 14, cam, kicks: o.kicks, dof: o.dof || N0 });
const mcu = (x, z, a, b, o = {}) => [k(a, [x + (o.dx ?? 0.4), o.y ?? 1.75, z + (o.d ?? 4.4)], [x, o.ly ?? 1.55, z], 40), k(b, [x + (o.dx2 ?? 0.15), o.y ?? 1.75, z + (o.d ?? 4.4) - (o.push ?? 0.7)], [x, o.ly ?? 1.6, z], 40)];
const huddle = (a, b, o = {}) => [k(a, [o.x ?? 0.2, o.y ?? 1.9, TZ + (o.d ?? 6.6)], [0, o.ly ?? 1.35, TZ], 42), k(b, [o.x2 ?? 0.1, o.y ?? 1.9, TZ + (o.d ?? 6.6) - (o.push ?? 0.8)], [0, o.ly ?? 1.4, TZ], 42)];
export const SHOTS = [
  S('open', 0, 161, [k(0, [1.2, 3.4, 12], [0.8, 1.6, -4], 46), k(161, [0.6, 2.2, 6.0], [0.5, 1.4, -4], 44)]),
  S('messy', 162, 330, mcu(TX.messy, TZ, 162, 330), { dof: D([TX.messy, 1.6, TZ]) }),
  S('jenny', 331, 449, mcu(TX.jenny, TZ, 331, 449), { dof: D([TX.jenny, 1.6, TZ]) }),
  S('tintin', 450, 587, mcu(TX.tintin, TZ, 450, 587, { dx: -0.3, dx2: -0.1 }), { dof: D([TX.tintin, 1.6, TZ]) }),
  S('chismis', 588, 829, huddle(588, 829, { d: 5.6, push: 1.2 }), { dof: D([0, 1.5, TZ]) }),
  S('pabili', 830, 996, [k(830, [-1.6, 1.9, 3.4], [0.4, 1.35, TZ], 42), k(996, [-1.4, 1.9, 2.8], [0.4, 1.4, TZ], 42)], { kicks: [[904, 0.04]] }),
  S('paul', 997, 1236, mcu(GX, GZ - 0.75, 997, 1236, { d: 4.6, dx: -0.4, dx2: -0.15 }), { at: [GX, 1, GZ], dof: D([GX, 1.6, GZ - 0.75]) }),
  S('amo', 1237, 1317, [k(1237, [KX + 4.0, 1.8, 6.4], [KX + 1.5, 1.3, 0.4], 44), k(1317, [KX + 5.6, 1.8, 6.0], [KX + 4.2, 1.3, 0.4], 44)], { at: [KX + 3, 1, 0] }),
  S('tahimik', 1318, 1361, huddle(1318, 1361, { d: 5.4, push: 0.3 }), { kicks: [[1319, 0.03]], dof: D([0, 1.5, TZ]) }),
  S('anghel', 1362, 1481, huddle(1362, 1481, { d: 6.2, push: 0.8, x: 1.0, x2: 0.7 }), { dof: D([0, 1.5, TZ]) }),
  S('paano', 1482, 1571, huddle(1482, 1571, { d: 5.0, push: 0.6 }), { dof: D([0, 1.5, TZ]) }),
  S('nguso', 1572, 1713, [k(1572, [GX - 2.4, 1.8, GZ + 2.6], [GX, 1.6, GZ - 0.75], 40), k(1713, [GX - 2.0, 1.8, GZ + 2.1], [GX, 1.65, GZ - 0.75], 40)], { at: [GX, 1, GZ], dof: D([GX, 1.7, GZ - 0.75]) }),
  S('taka', 1714, 1750, mcu(KX + 2, 0.4, 1714, 1750, { d: 4.2, push: 0.4 }), { at: [KX + 2, 1, 0] }),
  S('likod', 1751, 1812, [k(1751, [-5.8, 2.0, 1.2], [-2.6, 1.3, -3.8], 44), k(1812, [-5.2, 2.0, 0.8], [-2.2, 1.3, -3.8], 44)]),
  S('disguise', 1813, 1856, [k(1813, [-1.2, 1.8, 4.8], [-0.9, 1.35, -2.2], 42), k(1856, [-1.1, 1.8, 4.4], [-0.8, 1.35, -2.2], 42)]),
  S('cctv', 1857, 1916, [k(1857, [-0.6, 2.0, 2.8], [-2.3, 2.0, -3.6], 42), k(1916, [-0.8, 2.0, 2.4], [-2.3, 2.1, -3.6], 42)]),
  S('rec', 1917, 1999, [k(1917, [1.6, 4.8, 1.8], [1.4, 0.9, -3.4], 56), k(1999, [1.8, 4.6, 1.6], [GX, 1.4, GZ - 0.75], 30, { ease: ss })]),
  S('sugod', 2000, 2119, [k(2000, [-3.0, 1.8, 4.2], [-2.0, 1.4, -2.0], 46), k(2119, [-1.4, 1.9, 5.4], [-0.6, 1.4, -3.0], 46)], { kicks: [[2010, 0.03], [2074, 0.04]] }),
  S('upo', 2120, 2257, huddle(2120, 2257, { d: 8.2, push: 0.9, x: 0.05, x2: 0.05, y: 2.0 }), { dof: D([0, 1.4, TZ]) }),
  S('reveal', 2258, 2377, huddle(2258, 2377, { d: 7.6, push: 0.9, y: 2.0, x: 0.05, x2: 0.05 }), { kicks: [[2260, 0.03]], dof: D([0, 1.4, TZ]) }),
  S('ngayon', 2378, 2510, [k(2378, [1.6, 2.6, 7.2], [1.4, 1.3, -3.4], 44), k(2510, [2.4, 2.2, 5.6], [2.6, 1.3, -3.4], 44)]),
  S('ubos', 2511, 2556, mcu(GX, GZ - 0.75, 2511, 2556, { d: 4.2, push: 0.4, dx: -0.3 }), { at: [GX, 1, GZ] }),
  S('outro', 2557, TOTAL - 1, [k(2557, [1.0, 2.0, 6.2], [1.0, 1.45, -3.4], 44), k(TOTAL, [1.0, 2.0, 5.5], [1.0, 1.5, -3.4], 44)]),
  S('thumb', 9000, 9000, [k(9000, [0.05, 1.9, 4.6], [0.05, 1.35, TZ], 44)]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- props ----------------
const pamaypay = () => { const g = new THREE.Group(); rb(0.32, 0.36, 0.02, '#d9b97a', { y: -0.28, parent: g, r: 0.03 }); rb(0.04, 0.18, 0.03, '#8a5a34', { y: -0.06, parent: g, r: 0.01 });
  for (let i = 0; i < 4; i++) rb(0.3, 0.012, 0.025, '#b8944f', { y: -0.16 - i * 0.08, parent: g, r: 0.004 }); return g; };
const cctvCam = () => { const g = new THREE.Group(); scene.add(g); rb(0.34, 0.18, 0.2, '#f4f1ea', { parent: g, r: 0.04 }); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 14), soft('#22222a')); l.rotation.x = Math.PI / 2; l.position.z = 0.12; g.add(l);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3030' })); led.position.set(0.12, 0.06, 0.1); g.add(led); return g; };
const goods = (g) => { for (let i = 0; i < 5; i++) rb(0.18, 0.24, 0.12, ['#e2453c', '#3fa060', '#f2c440', '#2f6fd6', '#e88aa8'][i], { x: -0.5 + i * 0.25, y: 0.12, parent: g, r: 0.02 }); };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground(); road({ len: 260, alongX: true, z: 2.6 }); street({ z: -10.5, x0: -60, x1: 60, gap: [-3.5, 3.5], seed: 4 }); street({ z: 13.5, face: -1, seed: 9 });
  store({ x: 0, z: SZ, name: 'TINDAHAN NI JULIE ANN', signBg: '#c2453c' });
  H.grill = grill({ x: GX, z: GZ }); H.skewers = []; H.grill.children.forEach((c) => { if (c.geometry && c.position.y > 1.04) H.skewers.push(c); });
  for (const x of [-7, 7.5]) tree({ x, z: -6.2 }); lamp({ x: -5, z: -5 }); lamp({ x: KX + 0.5, z: -1.6 });
  sign('KANTO', 1.0, 0.3, { bg: '#2f8a4a', fg: '#ffffff', border: '#ffffff' }, { x: KX + 0.5, y: 2.6, z: -1.5 });
  H.goods = new THREE.Group(); scene.add(H.goods); goods(H.goods); H.goods.position.set(0, 1.12, SZ + 0.4);
  H.cctv = cctvCam(); H.cctv.position.set(-2.1, 2.75, SZ + 1.2); H.cctv.rotation.y = 0.6;
  H.stool = rb(0.42, 0.5, 0.42, '#e2453c', { x: -0.45, y: 0.25, z: TZ - 0.3, r: 0.05 });
  // rigs
  R.messy = makeBlocky(CAST.messy); R.jenny = makeBlocky(CAST.jennyRose); R.tintin = makeBlocky(CAST.tintin); R.julie = makeBlocky(CAST.julieAnn); R.paul = makeBlocky(CAST.paul);
  R.julieD = makeBlocky({ ...CAST.julieAnn, hair: 'cap', capColor: '#22222a', shades: true, glasses: false, moustache: '#2a201a', sash: undefined, shirt: '#5a5a62', skirt: undefined, pants: '#2a2a34' });
  R.cust = makeBlocky({ name: 'Customer', skin: '#b07a52', shirt: '#2f8ad0', pants: '#2b3b7a', hair: 'cap', capColor: '#f2c440', kid: true, seed: 41 });
  R.cust2 = makeBlocky({ name: 'Customer 2', skin: '#c48a5e', shirt: '#8fd19a', pants: '#3a3a44', hair: 'curly', seed: 42 });
  R.cust3 = makeBlocky({ name: 'Customer 3', skin: '#d29c6e', shirt: '#f08a2c', pants: '#2a2a34', hair: 'bun', seed: 43 });
  H.fan = hold(R.paul, pamaypay(), 'R'); H.fan.position.set(0, -0.04, 0.05);
  H.box = new THREE.Group(); scene.add(H.box); rb(0.34, 0.18, 0.2, '#f4f1ea', { parent: H.box, r: 0.04 });
  return { H, R };
};

// ---------------- per frame ----------------
export const frameAt = (f, H, R) => {
  const Sh = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const r in R) R[r].root.visible = false;
  const P = (rig, o) => pose(R[rig], f, o);
  const id = Sh.id;
  H.cctv.visible = f >= 1890; H.box.visible = false; H.stool.visible = f >= 2160 || id === 'thumb';
  const sold = id === 'ubos' || id === 'outro' || (id === 'ngayon' && f > 2490);
  H.skewers.forEach((m, i) => { m.visible = !sold || i % 9 === 0; });
  // the three tinderas: gossip (default), quiet (amo nearby) or angels
  const tind = (mode = 'gossip', skip = [], four = false) => { const XX = four ? T4 : TX;
    const yaw = { messy: 35, jenny: 0, tintin: -35 }, R2 = { messy: 'messy', jenny: 'jenny', tintin: 'tintin' };
    for (const n of ['messy', 'jenny', 'tintin']) { if (skip.includes(n)) continue; const ph = Math.floor((f + n.length * 13) / 26) % 4;
      if (mode === 'gossip') P(R2[n], { pos: [XX[n], 0, TZ], yaw: yaw[n], pose: ph === 1 ? 'think' : ph === 3 ? 'point' : 'idle', expr: ['kwento', 'laugh', 'talk', 'wow'][ph], lean: 8 });
      else if (mode === 'quiet') P(R2[n], { pos: [TX[n], 0, TZ], yaw: 0, pose: 'idle', expr: 'neutral', lean: -3 });
      else P(R2[n], { pos: [TX[n], 0, TZ], yaw: 0, pose: 'hold', expr: 'happy' }); } };
  // Paul fanning the grill; nguso = degrees his head turns toward the kanto
  const paul = (o = {}) => { P('paul', { pos: [GX, 0, GZ - 0.75], yaw: o.yaw ?? -10, pose: o.pose || 'idle', expr: o.expr || 'neutral', look: o.look, armR: o.pose ? undefined : [-60 + 25 * Math.sin(f * 0.5), 0, 30 + 10 * Math.sin(f * 0.5)] });
    if (!o.noSmoke) for (let a = (Math.floor(f / 14) - 2) * 14; a <= f; a += 14) add(puff('sm' + (a % 56), f, a, [GX + 0.1 * Math.sin(a), 1.35 + 0.02 * (f - a), GZ], 0.45, 20)); };
  switch (id) {
    case 'open': {
      tind('gossip'); paul();
      P('cust', { pos: [1.9, 0, -2.2], yaw: -40, pose: f > 100 ? 'shrug' : 'idle', expr: f > 100 ? 'worried' : 'smile' });
      add(pill('w', f, 100, 161, [0.3, 3.1, TZ], 'WALANG NAGTITINDA!', 'red', 0.4));
      break; }
    case 'messy': {
      tind('gossip', ['messy']); P('messy', { pos: [TX.messy, 0, TZ], yaw: 10, pose: f >= 246 ? 'cheer' : 'idle', expr: f >= 246 ? 'laugh' : f >= 210 ? 'smile' : 'happy' });
      add(pill('n', f, 166, 330, [TX.messy, 2.55, TZ], 'MESSY', 'white')); add(pill('a', f, 190, 245, [TX.messy, 0.5, TZ + 0.4], 'MAPUTI • CHINITA', 'purple', 0.28));
      add(pill('b', f, 262, 330, [TX.messy, 0.5, TZ + 0.4], 'NAWALA ANG MATA!', 'yellow', 0.28));
      break; }
    case 'jenny': {
      tind('gossip', ['jenny']); P('jenny', { pos: [TX.jenny, 0, TZ], yaw: 0, pose: 'idle', expr: f >= 393 ? 'grin' : 'smile' });
      add(pill('n', f, 335, 449, [TX.jenny, 2.55, TZ], 'JENNY ROSE', 'white')); add(pill('a', f, 361, 392, [TX.jenny, 0.5, TZ + 0.4], 'MAY BRACES', 'blue', 0.28));
      for (const a of [400, 412, 424]) add(burst('k' + a, f, a, [TX.jenny + 0.1 * Math.sin(a), 1.55, TZ + 0.4], 0.35, '#ffffff', 10));
      add(pill('b', f, 422, 449, [TX.jenny, 0.5, TZ + 0.4], 'KUMIKISLAP!', 'yellow', 0.28));
      break; }
    case 'tintin': {
      tind('gossip', ['tintin']); P('tintin', { pos: [TX.tintin, 0, TZ], yaw: -10, pose: f >= 503 ? 'point' : 'idle', expr: f >= 503 ? 'kwento' : 'grin' });
      add(pill('n', f, 454, 587, [TX.tintin, 2.55, TZ], 'TINTIN', 'white')); add(pill('a', f, 477, 502, [TX.tintin, 0.5, TZ + 0.4], 'MAY BUNGI', 'purple', 0.28));
      for (const a of [540, 552, 564]) add(puff('h' + a, f, a, [TX.tintin - 0.25, 1.58, TZ + 0.45], 0.3, 14));
      add(pill('b', f, 545, 587, [TX.tintin, 0.5, TZ + 0.4], 'MAY KASAMANG HANGIN!', 'yellow', 0.26));
      break; }
    case 'chismis': {
      tind('gossip'); paul();
      add(pill('c1', f, 670, 724, [0, 2.7, TZ], 'BAGONG JOWA?!', 'purple', 0.34));
      add(pill('c2', f, 725, 769, [0, 2.7, TZ], 'MAY UTANG?!', 'red', 0.34));
      add(pill('c3', f, 770, 829, [0, 2.7, TZ], 'NAG-TEXT SA EX!', 'yellow', 0.34));
      break; }
    case 'pabili': {
      tind('gossip'); const loud = f >= 904;
      P('cust', { pos: [1.7, 0, -2.4], yaw: -70, pose: f < 864 ? 'wave' : loud && f < 940 ? 'cheer' : f >= 943 ? 'shrug' : 'idle', expr: f >= 943 ? 'sad' : loud ? 'angry' : 'smile', jump: 0 });
      add(pill('p1', f, 832, 863, [1.7, 2.0, -2.4], 'PABILI PO!', 'white', 0.3));
      add(pill('p2', f, 906, 942, [1.7, 2.1, -2.4], 'PABILI PO!!!', 'red', 0.4));
      add(pill('d', f, 945, 996, [1.7, 2.0, -2.4], 'WALA PA RIN…', 'white', 0.28));
      break; }
    case 'paul': {
      paul(); tind('gossip');
      add(pill('n', f, 1000, 1236, [GX, 2.55, GZ - 0.75], 'PAUL', 'white'));
      add(pill('a', f, 1050, 1097, [GX, 0.55, GZ], 'TAGA-PAYPAY NG BARBEQUE', 'yellow', 0.24));
      add(pill('b', f, 1100, 1164, [GX, 0.55, GZ], 'CHINITO • LABAS ANG NGUSO', 'purple', 0.24));
      add(pill('c', f, 1168, 1236, [GX, 0.55, GZ], 'HINDI NAGSASALITA', 'white', 0.24));
      break; }
    case 'amo': {
      const x = lerp(KX, KX + 4.6, ss(win(f, 1237, 1317)));
      P('julie', { pos: [x, 0, 0.4], yaw: 90, pose: 'walk', t: f / 26, expr: 'smug' });
      add(pill('n', f, 1290, 1317, [x, 2.55, 0.4], 'JULIE ANN (AMO)', 'red', 0.3));
      break; }
    case 'tahimik': {
      tind('quiet'); paul({ expr: 'neutral' });
      add(pill('t', f, 1322, 1361, [0, 2.7, TZ], 'TAHIMIK…', 'white', 0.36));
      break; }
    case 'anghel': {
      tind('angel'); paul();
      P('cust', { pos: [2.0, 0, -2.0], yaw: -60, pose: 'cheer', expr: 'love' });
      add(glowCard('g', [0, 1.9, TZ - 0.6], 4.0, 0.55, '255,240,190', 2));
      add(pill('a', f, 1443, 1481, [0, 2.75, TZ], 'PARANG MGA ANGHEL', 'yellow', 0.34));
      break; }
    case 'paano': {
      tind('quiet'); P('messy', { pos: [TX.messy, 0, TZ], yaw: 20, pose: 'think', expr: 'smug' });
      add(pill('q', f, 1490, 1571, [0, 2.7, TZ], 'PAANO NILA NALALAMAN?', 'blue', 0.3));
      break; }
    case 'nguso': {
      const turn = ss(win(f, 1600, 1616)) * (f < 1690 ? 1 : 1 - ss(win(f, 1690, 1705)));
      paul({ yaw: lerp(-10, -65, turn), look: [-25 * turn, 0], expr: 'neutral', noSmoke: turn > 0.5, pose: turn > 0.3 ? 'idle' : undefined });
      add(pill('n', f, 1576, 1599, [GX, 2.55, GZ - 0.75], 'ANG NGUSO NI PAUL', 'yellow', 0.26));
      add(pill('a', f, 1618, 1713, [GX - 0.3, 2.6, GZ - 0.75], '← ANDYAN NA SI BOSS!', 'red', 0.28));
      if (turn > 0.5) add(burst('b', f, 1616, [GX - 0.35, 1.55, GZ - 0.3], 0.4, '#fff3b0', 10));
      break; }
    case 'taka': {
      P('julie', { pos: [KX + 2, 0, 0.4], yaw: 15, pose: 'think', expr: 'worried' });
      add(pill('q', f, 1718, 1750, [KX + 2, 2.55, 0.4], 'NAGTATAKA…', 'white', 0.3));
      break; }
    case 'likod': {
      tind(f >= 1790 ? 'quiet' : 'gossip'); paul({ yaw: f >= 1782 ? -65 : -10, look: f >= 1782 ? [-25, 0] : undefined });
      const x = lerp(-4.2, -2.7, ss(win(f, 1751, 1795)));
      P('julie', { pos: [x, 0, -4.0], yaw: 70, pose: 'walk', t: f / 34, expr: 'smug', lean: 18 });
      add(pill('t', f, 1792, 1812, [0, 2.7, TZ], 'TAHIMIK.', 'white', 0.34));
      break; }
    case 'disguise': {
      tind('quiet'); paul({ yaw: -65, look: [-25, 0] });
      P('julieD', { pos: [lerp(-2.6, -1.7, ss(win(f, 1813, 1845))), 0, -1.6], yaw: 70, pose: 'walk', t: f / 26, expr: 'smug' });
      add(pill('d', f, 1815, 1856, [-2.6, 2.5, -1.4], 'DISGUISE', 'purple', 0.3));
      add(pill('t', f, 1838, 1856, [0.4, 2.7, TZ], 'TAHIMIK PA RIN.', 'white', 0.3));
      break; }
    case 'cctv': {
      P('julie', { pos: [-2.4, 0, -3.4], yaw: -150, pose: 'cheer', expr: 'smug' });
      if (f < 1890) { H.box.visible = true; H.box.position.set(-2.2, 2.55 + 0.2 * ss(win(f, 1860, 1888)), -3.7); }
      add(pill('c', f, 1880, 1916, [-2.2, 3.15, -3.6], 'CCTV', 'red', 0.3));
      break; }
    case 'rec': {
      tind('quiet'); const turn = ss(win(f, 1925, 1940)); paul({ yaw: lerp(-10, -65, turn), look: [-25 * turn, 0] });
      add(pill('r', f, 1917, 1999, [0.0, 2.4, TZ], '● REC', 'red', 0.3));
      add(pill('n', f, 1962, 1999, [GX - 0.3, 2.5, GZ - 0.75], 'ANG NGUSO NI PAUL!', 'yellow', 0.26));
      break; }
    case 'sugod': {
      const x = lerp(-4.6, -2.3, ss(win(f, 2000, 2066)));
      tind(f >= 2072 ? 'quiet' : 'gossip'); paul({ yaw: f >= 2072 ? -65 : -10, look: f >= 2072 ? [-25, 0] : undefined });
      P('julie', { pos: [x, 0, -2.4], yaw: f < 2066 ? 80 : 60, pose: f < 2066 ? 'run' : 'idle', t: f / 14, expr: 'angry' });
      add(pill('s', f, 2004, 2066, [x, 2.55, -1.8], 'SUMUGOD!', 'red', 0.32));
      break; }
    case 'upo': {
      const sit = f >= 2160, joined = f >= 2215;
      if (!joined) for (const n of ['messy', 'jenny', 'tintin']) P(n, { pos: [T4[n], 0, TZ], yaw: n === 'messy' ? 30 : n === 'tintin' ? -30 : -10, pose: 'idle', expr: f < 2190 ? 'worried' : 'shock' });
      else tind('gossip', [], true);
      P('julie', { pos: [sit ? T4.julie : -0.3, sit ? 0.15 : 0, sit ? TZ - 0.3 : -2.0], yaw: sit ? 70 : 170, pose: sit ? 'sit' : 'idle', expr: joined ? 'kwento' : 'neutral' });
      add(pill('o', f, 2216, 2257, [T4.julie, 2.3, TZ], "O, ANO'NG CHISMIS?", 'yellow', 0.34));
      break; }
    case 'reveal': {
      tind('gossip', ['jenny'], true); P('julie', { pos: [T4.julie, 0.15, TZ - 0.3], yaw: 70, pose: 'sit', expr: f % 40 < 20 ? 'laugh' : 'kwento' });
      P('jenny', { pos: [T4.jenny, 0, TZ], yaw: -20, pose: 'cheer', expr: 'laugh' });
      add(pill('c', f, 2296, 2377, [T4.julie, 2.4, TZ], 'PINAKAMALAKING CHISMOSA!', 'purple', 0.3));
      add(confetti('cf', f, 2300, 2377, [0, 2.0, TZ + 0.5], 3));
      break; }
    case 'ngayon': {
      tind('gossip', [], true); P('julie', { pos: [T4.julie, 0.15, TZ - 0.3], yaw: 70, pose: 'sit', expr: 'laugh' });
      paul({ pose: f >= 2459 ? 'hold' : undefined, expr: f >= 2459 ? 'smile' : 'neutral' });
      for (const [i, n] of ['cust', 'cust2', 'cust3'].entries()) P(n, { pos: [GX + 0.2 + i * 0.25, 0, GZ + 0.9 + i * 0.7], yaw: 180 + 10, pose: 'idle', expr: 'happy' });
      add(pill('a', f, 2400, 2458, [0, 2.6, TZ], '4 NA ANG CHISMOSA', 'purple', 0.55));
      add(pill('p', f, 2462, 2510, [GX, 2.55, GZ - 0.75], 'SI PAUL NA LANG', 'yellow', 0.5));
      break; }
    case 'ubos': {
      paul({ pose: 'cheer', expr: 'happy', noSmoke: true });
      add(pill('u', f, 2514, 2556, [GX, 0.6, GZ], 'UBOS ANG BARBEQUE!', 'green', 0.3)); add(confetti('cf', f, 2514, 2556, [GX, 2.0, GZ], 3));
      break; }
    case 'outro': {
      for (const n of ['messy', 'jenny', 'tintin']) P(n, { pos: [T4[n], 0, TZ], yaw: 0, pose: 'wave', expr: 'grin' });
      P('julie', { pos: [T4.julie, 0, TZ - 0.3], yaw: 0, pose: 'wave', expr: 'happy' }); paul({ pose: 'wave', expr: 'smile', noSmoke: true });
      add(shout('q', f, 2560, TOTAL, [1.0, 3.0, TZ], "ANONG MERON SA TINDAHAN N'YO?", '#ffffff', 0.6));
      break; }
    case 'thumb': {
      for (const n of ['messy', 'jenny', 'tintin']) P(n, { pos: [T4[n], 0, TZ], yaw: n === 'messy' ? 30 : n === 'tintin' ? -30 : -10, pose: n === 'jenny' ? 'idle' : 'think', expr: n === 'jenny' ? 'grin' : 'kwento', lean: 8, blink: false });
      P('julie', { pos: [T4.julie, 0.15, TZ - 0.3], yaw: 70, pose: 'sit', expr: 'laugh', blink: false });
      break; }
  }
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.6 };
};
