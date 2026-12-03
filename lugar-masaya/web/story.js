// LUGAR: "Lahat Masaya" — Dito sa lugar namin, lahat masaya. Dams investigates; every sad neighbour goes into Kimay's house and comes out
// happy. Twist: Kimay carries everyone's sadness, and nobody listens to her — so Dams sits with her. TOTAL 2376.
import { THREE, scene, ss, easeOut, easeIn, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, soft } from './blocky.js';
import { ground, road, street, store, tree, lamp, house, room, table, jeep, sign, rb } from './props.js';
import { pill, shout, burst, puff, dizzy, moneyRain, confetti, glowCard, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2376;
export const FLASHES = [[134, 138], [727, 733], [1452, 1458], [2184, 2190]];
export const MUSIC_STOP = 1832;
const KX = 40, IX = 120, BX = 160;      // Kimay's street, Kimay's sala (interior), the brownout room
const DZ = -5.85;                        // Kimay's front door

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, at: o.at || [0, 1, -1], span: o.span || 14, cam, kicks: o.kicks, dof: o.dof || N0 });
const mc = (x, z, a, b, o = {}) => [k(a, [x + (o.dx ?? 0.4), o.y ?? 1.75, z + (o.d ?? 5.0)], [x, o.ly ?? 1.45, z], 42), k(b, [x + (o.dx2 ?? 0.15), o.y ?? 1.75, z + (o.d ?? 5.0) - (o.push ?? 0.7)], [x, o.ly ?? 1.5, z], 42)];
// the hiding spot across from Kimay's door: camera over Dams's shoulder toward the door
const spy = (a, b) => [k(a, [KX - 1.1, 2.3, 7.6], [KX - 1.2, 1.2, -2.6], 44), k(b, [KX - 1.1, 2.2, 7.0], [KX - 1.2, 1.2, -2.6], 44)];
export const SHOTS = [
  S('open', 0, 87, 'lugar', [k(0, [0.8, 3.4, 11], [0, 1.4, -2], 46), k(87, [0.4, 2.2, 6.6], [0, 1.4, -2], 44)]),
  S('ulan', 88, 135, 'lugar', mc(-3, -1, 88, 135, { d: 5.6 }), { at: [-3, 1, -1] }),
  S('brown', 136, 194, 'lugarNight', [k(136, [BX + 0.3, 1.8, 3.6], [BX, 1.3, -1.2], 42), k(194, [BX + 0.2, 1.75, 3.0], [BX, 1.3, -1.2], 42)], { at: [BX, 1, -1], dof: D([BX, 1.3, -1.2]) }),
  S('utang', 195, 249, 'lugar', mc(4, -1, 195, 249, { d: 5.2 }), { at: [4, 1, -1], dof: D([4, 1.4, -1]) }),
  S('don', 250, 361, 'lugar', mc(-1, -1, 250, 361, { d: 4.8 }), { dof: D([-1, 1.4, -1]) }),
  S('jhano', 362, 453, 'lugar', mc(9, -2.4, 362, 453, { d: 4.6, ly: 1.3 }), { at: [9, 1, -2], dof: D([9, 1.2, -2.4]) }),
  S('jeep', 454, 578, 'lugar', [k(454, [-13.6, 2.1, 7.6], [-16.4, 1.2, 0.6], 44), k(578, [-17.9, 2.1, 7.6], [-20.7, 1.2, 0.6], 44)], { at: [-20, 1, 1], kicks: [[460, 0.03]] }),
  S('ako', 579, 730, 'lugar', mc(0, -1, 579, 730, { d: 4.4, ly: 1.55 }), { dof: D([0, 1.55, -1]) }),
  S('ninya', 731, 948, 'lugarNight', spy(731, 948), { at: [KX - 2, 1, -3], span: 16 }),
  S('dennis', 949, 1150, 'lugarNight', spy(949, 1150), { at: [KX - 2, 1, -3], span: 16 }),
  S('couple', 1151, 1359, 'lugarNight', spy(1151, 1359), { at: [KX - 2, 1, -3], span: 16 }),
  S('silip', 1360, 1453, 'lugarNight', [k(1360, [KX - 2.4, 1.9, 0.6], [KX - 1.4, 1.4, DZ + 0.4], 42), k(1453, [KX - 2.2, 1.8, -0.6], [KX - 1.3, 1.5, DZ + 0.4], 42)], { at: [KX - 1, 1, DZ + 1] }),
  S('kimay', 1454, 1697, 'lugarNight', [k(1454, [IX + 0.2, 2.2, 4.2], [IX, 1.1, -1.4], 42), k(1638, [IX + 0.1, 2.1, 3.6], [IX, 1.1, -1.4], 42), k(1697, [IX - 0.4, 2.0, 3.0], [IX - 0.6, 1.25, -1.4], 40)], { at: [IX, 1, -1], dof: D([IX, 1.2, -1.4]) }),
  S('pila', 1698, 1831, 'lugarNight', [k(1698, [KX + 3.2, 2.0, 3.8], [KX - 0.2, 1.2, -4.0], 44), k(1831, [KX + 2.6, 2.0, 3.0], [KX - 0.2, 1.2, -4.0], 44)], { at: [KX, 1, -3], span: 16 }),
  S('alone', 1832, 2056, 'lugarNight', [k(1832, [IX + 0.4, 2.2, 4.0], [IX - 0.4, 1.1, -1.4], 42), k(2056, [IX - 0.3, 2.0, 3.0], [IX - 0.7, 1.2, -1.4], 40)], { at: [IX, 1, -1], dof: D([IX - 0.8, 1.2, -1.4]) }),
  S('upo', 2057, 2187, 'lugarNight', [k(2057, [IX + 0.1, 2.2, 3.8], [IX - 0.5, 1.1, -1.4], 42), k(2187, [IX - 0.2, 2.0, 3.1], [IX - 0.5, 1.2, -1.4], 42)], { at: [IX, 1, -1], dof: D([IX - 0.5, 1.2, -1.4]) }),
  S('outro', 2188, TOTAL - 1, 'lugar', [k(2188, [0.4, 2.3, 7.6], [0, 1.4, -1.6], 44), k(2280, [0.2, 1.9, 4.8], [0, 1.5, -1.2], 42), k(TOTAL, [0.1, 1.85, 4.3], [0, 1.55, -1.2], 42)]),
  S('thumb', 9000, 9000, 'lugarNight', [k(9000, [IX + 0.05, 1.7, 3.9], [IX, 1.35, -0.6], 42)], { at: [IX, 1, -1] }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- props / fx ----------------
const mk = (fn) => { const g = new THREE.Group(); scene.add(g); fn(g); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; };
const cupM = (g) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 16), soft('#f4f1ea')); c.position.y = 0.06; g.add(c); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.005, 16), soft('#6a3a1a')); t.position.y = 0.12; g.add(t); };
const candle = (g) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 12), soft('#f4f1ea')); c.position.y = 0.11; g.add(c); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffb84a' })); fl.position.y = 0.25; fl.scale.y = 1.6; g.add(fl); };
const iceBox = (g) => { rb(0.62, 0.42, 0.42, '#f4f8ff', { y: 0.21, parent: g, r: 0.05 }); rb(0.66, 0.08, 0.46, '#3f7ad9', { y: 0.45, parent: g, r: 0.03 }); rb(0.3, 0.12, 0.02, '#e88aa8', { y: 0.24, z: 0.215, parent: g, r: 0.02 }); };
const notebook = (g) => { rb(0.34, 0.44, 0.04, '#c2453c', { parent: g, r: 0.02 }); rb(0.3, 0.4, 0.01, '#f4f1ea', { z: 0.022, parent: g, r: 0.005 }); for (let i = 0; i < 6; i++) rb(0.24, 0.012, 0.004, '#7a9ad0', { y: 0.13 - i * 0.05, z: 0.028, parent: g, r: 0.002 }); };
const drawRain = (g, t) => { const s = g.canvas.width; g.strokeStyle = 'rgba(200,225,255,0.8)'; g.lineWidth = s / 260; g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = ((i * 97.3) % 1.1) * s - 0.05 * s, y = (((i * 61.7) % 1) + t * 1.6) % 1.1 * s - 0.05 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x - s * 0.012, y + s * 0.05); g.stroke(); } };
const rain = (f, pos, h) => fx('rain', pos, h, 'rn' + (f % 8), (g) => drawRain(g, (f % 8) / 8), { order: 9, res: [512, 512] });
const drawHeart = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#ff5a8a'; g.strokeStyle = '#1e1a24'; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 440); g.bezierCurveTo(60, 300, 80, 90, 256, 170); g.bezierCurveTo(432, 90, 452, 300, 256, 440); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const heart = (id, f, a, pos, h = 0.3, n = 50) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.06 * Math.sin(t * 9), pos[1] + 0.6 * t, pos[2]], h * back(Math.min(1, t * 5)), 'ht', drawHeart, { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };
const drawNote = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 256, s / 256); g.fillStyle = '#1e1a24'; g.beginPath(); g.ellipse(90, 190, 40, 30, -0.4, 0, 7); g.fill(); g.fillRect(118, 50, 14, 140); g.beginPath(); g.moveTo(118, 50); g.lineTo(200, 80); g.lineTo(200, 110); g.lineTo(132, 84); g.fill(); g.restore(); };
const note = (id, f, a, pos, n = 40) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.15 * Math.sin(t * 6), pos[1] + 0.7 * t, pos[2]], 0.22, 'nt', drawNote, { order: 8, opacity: 1 - ss(win(t, 0.7, 1)), res: [256, 256] }); };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground(); road({ len: 320, alongX: true, z: 2.2 }); street({ z: -9, x0: -60, x1: 70, gap: [KX - 3.2, KX + 3.2], seed: 3 }); street({ z: 13, face: -1, x0: -60, x1: 70, seed: 7 });
  for (const x of [-8, 6, 16, -26]) tree({ x, z: -5.6 }); lamp({ x: -5, z: -5.2 }); lamp({ x: 14, z: -5.2 });
  store({ x: 9, z: -4.8, name: 'SARI-SARI STORE' });
  H.jeep = jeep({ x: -20, z: 1.2, ry: Math.PI / 2, col: '#e2453c' });
  // Kimay's house (warm window light) + the hiding tree + a lamp
  house({ x: KX, z: -8.4, w: 5.2, h: 4.4, d: 5, col: '#f0d36a', seed: 2 }); sign('BAHAY NI KIMAY', 2.2, 0.42, { bg: '#7a5ac9', fg: '#ffffff', border: '#ffffff' }, { x: KX, y: 2.45, z: -5.86 });
  H.door = rb(1.0, 1.9, 0.12, '#6a4428', { x: KX, y: 0.95, z: DZ - 0.04, r: 0.03 });
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshBasicMaterial({ color: '#ffd98a' })); w.position.set(KX + sx * 1.25, 1.6, -5.87); scene.add(w); }
  tree({ x: KX - 3.7, z: -2.6, s: 0.85 }); lamp({ x: KX + 3.4, z: -4.8 });
  // Kimay's sala (interior): warm walls, table, two chairs, cups
  room({ x: IX, wall: '#c98a5a', floor: '#8a5a3a' }); table({ x: IX, z: -1.4, w: 1.2, d: 0.8, col: '#e9d2a0' });
  for (const sx of [-1, 1]) rb(0.5, 0.45, 0.5, '#7a4a2a', { x: IX + sx * 0.95, y: 0.22, z: -1.4, r: 0.04 });
  H.cups = mk((g) => { for (const x of [-0.3, 0.3]) { const c = new THREE.Group(); c.position.x = x; g.add(c); cupM(c); } }); H.cups.position.set(IX, 0.82, -1.3);
  rb(1.4, 0.9, 0.06, '#203050', { x: IX + 2.2, y: 2.0, z: -3.38, r: 0.02 }); rb(0.9, 1.6, 0.3, '#6a4428', { x: IX - 2.6, y: 0.8, z: -3.2, r: 0.03 });
  // brownout room: dark, a table with candles
  room({ x: BX, wall: '#2a2a3a', floor: '#3a3030' }); table({ x: BX, z: -1.6, w: 1.6, d: 0.8, col: '#a8906a' });
  H.candles = mk((g) => { for (const x of [-0.5, 0, 0.5]) { const c = new THREE.Group(); c.position.x = x; g.add(c); candle(c); } }); H.candles.position.set(BX, 0.82, -1.6);
  // carried props
  H.ice = mk(iceBox); H.puddle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.01, 24), new THREE.MeshStandardMaterial({ color: '#f4c8dc', roughness: 0.1 })); scene.add(H.puddle);
  H.book = mk(notebook);
  // rigs (Roger and Dennis Caps always in the cast)
  const C = CAST;
  R.dams = makeBlocky(C.dams); R.don = makeBlocky(C.donFrancis); R.kimay = makeBlocky(C.kimay); R.jhano = makeBlocky(C.mangJhano); R.ninya = makeBlocky(C.alingNinya);
  R.biboy = makeBlocky(C.biboy); R.jenny = makeBlocky(C.jenny); R.justine = makeBlocky(C.justine); R.roger = makeBlocky(C.roger); R.dennis = makeBlocky(C.dennis);
  return { H, R };
};

// ---------------- per frame ----------------
export const frameAt = (f, H, R) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const r in R) R[r].root.visible = false;
  H.ice.visible = false; H.puddle.visible = false; H.book.visible = false; H.door.position.x = KX;
  const P = (rig, o) => pose(R[rig], f, o);
  // walk a rig into Kimay's door (sad) and out again (happy). in = [a, b], out = [c, d]
  const visit = (rig, a, b, c, d, eIn, eOut, o = {}) => {
    const dx = o.dx || 0;
    if (f < b) { const t = ss(win(f, a, b)); P(rig, { pos: [KX + 2.4 + dx - 2.4 * t, 0, lerp(0.8, DZ + 0.5, t)], yaw: lerp(-130, 180, t), pose: 'walk', t: f / 28, expr: eIn, lean: o.leanIn ?? 8 }); }
    else if (f >= c) { const t = ss(win(f, c, d)); P(rig, { pos: [KX + dx + 0.8 * t, 0, lerp(DZ + 0.5, -1.6, t)], yaw: lerp(0, 10, t), pose: t < 0.98 ? 'walk' : (o.endPose || 'cheer'), t: f / 22, expr: eOut }); }
    if (f >= b - 6 && f < b + 6 || f >= c - 6 && f < c + 6) H.door.position.x = KX + 0.9;
  };
  // Dams hiding behind the tree, peeking
  const hide = (expr = 'worried') => P('dams', { pos: [KX - 3.2, 0, -1.7], yaw: 40, pose: 'idle', expr, lean: 10, look: [10, 0] });
  switch (S.id) {
    case 'open': {
      const row = [['don', -3.4, 'wave', 'laugh'], ['kimay', -2.2, 'cheer', 'happy'], ['ninya', -1.0, 'wave', 'grin'], ['roger', 0.2, 'cheer', 'laugh'], ['dennis', 1.4, 'wave', 'grin'], ['jenny', 2.6, 'cheer', 'happy'], ['justine', 3.4, 'wave', 'laugh']];
      for (const [n, x, po, ex] of row) P(n, { pos: [x, 0, -2.4 - (Math.abs(x) % 2) * 0.4], yaw: 0, pose: po, expr: ex });
      P('dams', { pos: [0.6, 0, -0.6], pose: 'wave', expr: 'grin' });
      add(pill('m', f, 40, 87, [0, 3.2, -2.4], 'LAHAT MASAYA!', 'yellow', 0.42));
      break; }
    case 'ulan': { // dancing in the rain
      P('biboy', { pos: [-3.6, 0, -1], pose: 'dance', t: f / 12, expr: 'laugh' }); P('jenny', { pos: [-2.4, 0, -1.2], yaw: -20, pose: 'cheer', expr: 'laugh' });
      add(rain(f, [-3, 1.6, 1.0], 4.6)); add(pill('u', f, 92, 135, [-3, 2.55, -1], 'UMUULAN? MASAYA!', 'blue', 0.34));
      break; }
    case 'brown': { // brownout: candles and singing
      const sing = [['ninya', -0.7], ['kimay', 0], ['roger', 0.7]];
      for (const [n, x] of sing) P(n, { pos: [BX + x, 0, -2.4], yaw: 0, pose: f % 30 < 15 ? 'cheer' : 'idle', expr: 'laugh' });
      add(glowCard('cg', [BX, 1.05, -1.5], 1.2, 0.55, '255,190,110', 2));
      for (const a of [140, 152, 164, 176]) add(note('n' + a, f, a, [BX + ((a / 12) % 3 - 1) * 0.6, 2.2, -2.2]));
      add(pill('b', f, 140, 194, [BX, 2.75, -2.4], 'BROWNOUT? KANTAHAN!', 'purple', 0.3));
      break; }
    case 'utang': { // Roger reads the utang list, both laugh
      P('roger', { pos: [3.5, 0, -1], yaw: 25, pose: 'hold', expr: 'laugh' }); P('biboy', { pos: [4.6, 0, -1.2], yaw: -30, pose: 'cheer', expr: 'laugh' });
      H.book.visible = true; H.book.position.set(3.55, 1.12, -0.62); H.book.rotation.set(-0.2, 0.4, 0);
      add(pill('u', f, 200, 249, [4, 2.55, -1], 'MAY UTANG? TAWA LANG!', 'yellow', 0.3));
      break; }
    case 'don': { // Don Francis loses money… and laughs
      P('don', { pos: [-1, 0, -1], pose: f < 335 ? 'shrug' : 'cheer', expr: f < 300 ? 'shock' : 'laugh' });
      add(moneyRain('mr', f, 262, 335, [-1, 0.9, -0.7], 2.6));
      add(pill('d', f, 262, 361, [-1, 2.55, -1], 'DON FRANCIS', 'white')); add(pill('l', f, 300, 334, [-1, 0.35, -0.6], '-₱5,000', 'red', 0.34)); add(pill('t', f, 335, 361, [-1, 0.35, -0.6], 'TUMAWA PA!', 'green', 0.34));
      break; }
    case 'jhano': { // the ice cream melts… Jhano laughs
      const melt = ss(win(f, 380, 430));
      P('jhano', { pos: [9, 0, -2.6], pose: f < 430 ? 'facepalm' : 'cheer', expr: f < 430 ? 'shock' : 'laugh' });
      H.ice.visible = true; H.ice.position.set(9.7, 0, -2.1); H.ice.scale.set(1, 1 - 0.25 * melt, 1);
      H.puddle.visible = melt > 0.02; H.puddle.position.set(9.7, 0.01, -1.7); H.puddle.scale.setScalar(0.2 + 1.3 * melt);
      add(pill('j', f, 366, 453, [9, 2.55, -2.6], 'MANG JHANO', 'white')); add(pill('n', f, 400, 453, [9.7, 0.9, -1.8], 'NATUNAW!', 'blue', 0.3));
      break; }
    case 'jeep': { // Roger's jeep breaks down; they push it, singing
      const x = -20 - 0.035 * (f - 454);
      H.jeep.position.x = x; H.jeep.position.z = 1.2;
      for (const [i, n] of ['roger', 'dennis', 'dams', 'justine'].entries()) P(n, { pos: [x + 3.2 + i * 0.75, 0, 0.2 + (i % 2) * 0.9], yaw: -90, pose: 'hold', expr: i % 2 ? 'laugh' : 'grin', lean: 22 });
      for (const a of [470, 490, 510, 530, 550]) add(note('n' + a, f, a, [x + 3.6 + (a % 3) * 0.6, 2.2, 0.6]));
      add(puff('p', f, 456, [x - 2.2, 1.0, 1.2], 1.2, 22)); add(pill('r', f, 458, 578, [x + 3.2, 2.5, 0.2], 'ROGER', 'white', 0.3)); add(pill('k', f, 520, 578, [x + 4.2, 3.0, 0.6], 'KANTAHAN HABANG TULAK!', 'yellow', 0.3));
      break; }
    case 'ako': { // Dams doesn't believe it
      P('dams', { pos: [0, 0, -1], pose: f < 683 ? (f < 650 ? 'shrug' : 'idle') : 'think', expr: f < 683 ? 'smug' : 'angry' });
      add(pill('h', f, 606, 682, [0, 2.55, -1], 'HINDI AKO NANINIWALA', 'red', 0.3)); add(pill('i', f, 690, 730, [0, 2.55, -1], 'IMBESTIGASYON!', 'purple', 0.34));
      break; }
    case 'ninya': { hide(f < 887 ? 'worried' : 'shock'); visit('ninya', 735, 845, 887, 935, 'sad', 'happy');
      add(pill('m', f, 859, 886, [KX - 0.2, 2.5, DZ + 0.5], 'MALUNGKOT', 'blue', 0.3)); add(pill('h', f, 917, 948, [KX + 0.8, 2.5, -1.6], 'NAKANGITI NA!', 'green', 0.3)); break; }
    case 'dennis': { hide(f < 1093 ? 'worried' : 'shock'); visit('dennis', 953, 1030, 1093, 1140, 'angry', 'laugh');
      add(pill('d', f, 955, 1011, [KX + 1.4, 2.5, -0.8], 'DENNIS CAPS', 'white', 0.3)); add(pill('s', f, 1036, 1092, [KX - 0.2, 2.5, DZ + 0.5], 'NAKASIMANGOT', 'red', 0.3)); add(pill('t', f, 1118, 1150, [KX + 0.8, 2.5, -1.6], 'TUMATAWA NA!', 'green', 0.3)); break; }
    case 'couple': { hide(f < 1294 ? 'worried' : 'wow'); visit('jenny', 1160, 1258, 1294, 1345, 'angry', 'love', { dx: -0.4, endPose: 'idle' }); visit('justine', 1166, 1262, 1294, 1345, 'angry', 'love', { dx: 0.45, endPose: 'idle' });
      add(pill('n', f, 1170, 1240, [KX + 1.4, 2.5, -0.8], 'JENNY ❤ JUSTINE'.replace('❤', '+'), 'white', 0.3)); add(pill('a', f, 1266, 1293, [KX - 0.2, 2.5, DZ + 0.5], 'MAGKAAWAY', 'red', 0.3)); add(pill('h', f, 1318, 1359, [KX + 0.6, 2.5, -1.6], 'HOLDING HANDS NA!', 'green', 0.3));
      for (const a of [1310, 1322, 1334, 1346]) add(heart('h' + a, f, a, [KX + 0.5 * ss(win(f, 1294, 1345)), 2.0, -1.4])); break; }
    case 'silip': { // Dams sneaks to the window
      const t = ss(win(f, 1360, 1420));
      P('dams', { pos: [lerp(KX - 3.0, KX - 1.25, t), 0, lerp(-2.4, DZ + 0.45, t)], yaw: t < 0.98 ? 160 : 205, pose: t < 0.98 ? 'walk' : 'idle', t: f / 30, expr: 'worried', lean: 14 });
      add(glowCard('wg', [KX - 1.25, 1.6, DZ + 0.1], 1.8, 0.4 + 0.3 * win(f, 1413, 1450), '255,220,140', 2));
      break; }
    case 'kimay': { // Kimay listens; free coffee, free hug
      const hug = f >= 1608 && f < 1638;
      P('kimay', { pos: [IX - 0.85, hug ? 0 : 0.12, -1.4], yaw: hug ? 60 : 40, pose: hug ? 'hold' : 'sit', expr: f < 1639 ? 'smile' : 'happy' });
      P('ninya', { pos: [IX + (hug ? -0.2 : 0.85), hug ? 0 : 0.12, -1.4], yaw: hug ? -60 : -40, pose: hug ? 'hold' : 'sit', expr: f < 1579 ? 'cry' : 'happy' });
      add(pill('k', f, 1458, 1578, [IX - 0.85, 2.3, -1.4], 'KIMAY', 'white', 0.32));
      add(pill('c', f, 1580, 1607, [IX, 1.4, -1.1], 'LIBRENG KAPE', 'yellow', 0.28)); add(pill('y', f, 1609, 1638, [IX, 2.3, -1.4], 'LIBRENG YAKAP', 'purple', 0.28));
      if (hug) add(heart('hh', f, 1612, [IX - 0.5, 2.1, -1.2], 0.3));
      add(pill('s', f, 1642, 1697, [IX - 0.85, 2.15, -1.4], 'IKWENTO MO KAY KIMAY', 'white', 0.24));
      break; }
    case 'pila': { // a whole queue of sad neighbours outside her door
      const q = ['don', 'roger', 'jhano', 'biboy', 'dennis'];
      q.forEach((n, i) => P(n, { pos: [KX - 0.2 + i * 0.85, 0, DZ + 0.8 + i * 0.55], yaw: 200, pose: 'idle', expr: 'sad', lean: 8 }));
      P('dams', { pos: [KX - 2.6, 0, -1.2], yaw: 40, pose: 'idle', expr: f < 1745 ? 'wow' : 'worried' });
      add(pill('p', f, 1702, 1831, [KX + 1.6, 2.9, -4.0], 'PILA NG PROBLEMA', 'red', 0.32));
      break; }
    case 'alone': { // the last visitor leaves; Kimay alone, tired
      if (f < 1890) { const t = ss(win(f, 1840, 1888)); P('roger', { pos: [IX + 0.8 + 1.6 * t, 0, -1.2 + 0.8 * t], yaw: lerp(-40, 60, t), pose: 'walk', t: f / 26, expr: 'happy' }); }
      P('kimay', { pos: [IX - 0.85, 0.12, -1.4], yaw: 35, pose: 'sit', expr: f < 1895 ? 'smile' : f < 1965 ? 'sad' : 'sleepy', lean: f < 1895 ? 0 : 14 });
      add(pill('w', f, 2005, 2056, [IX - 0.85, 2.15, -1.4], 'WALANG NAKIKINIG…', 'blue', 0.26));
      break; }
    case 'upo': { // Dams sits beside her: "ikaw naman ang magkwento"
      const sit = f >= 2090;
      P('kimay', { pos: [IX - 0.85, 0.12, -1.4], yaw: 35, pose: 'sit', expr: f < 2140 ? 'sad' : f < 2165 ? 'wow' : 'kwento', lean: f < 2140 ? 10 : 0 });
      P('dams', { pos: [sit ? IX - 0.05 : lerp(IX + 1.6, IX - 0.05, ss(win(f, 2057, 2088))), sit ? 0.12 : 0, sit ? -1.15 : -0.4], yaw: sit ? -35 : -110, pose: sit ? 'sit' : 'walk', t: f / 26, expr: f < 2128 ? 'smile' : 'talk' });
      add(pill('i', f, 2130, 2187, [IX - 0.4, 2.25, -1.3], 'IKAW NAMAN ANG MAGKWENTO', 'yellow', 0.24));
      for (const a of [2160, 2172]) add(heart('h' + a, f, a, [IX - 0.45, 1.9, -1.2], 0.26));
      break; }
    case 'outro': { // everybody happy — Kimay too
      const row = [['don', -3.2], ['ninya', -2.4], ['roger', -1.6], ['kimay', -0.75], ['dennis', 0.75], ['jenny', 1.6], ['justine', 2.4], ['jhano', 3.2]];
      for (const [n, x] of row) P(n, { pos: [x, 0, -2.6 - (Math.abs(x) > 2 ? 0.4 : 0)], yaw: 0, pose: n === 'kimay' ? 'cheer' : (f + x * 10) % 40 < 20 ? 'cheer' : 'wave', expr: 'laugh' });
      P('dams', { pos: [0, 0, -1.2], pose: f < 2286 ? 'cheer' : 'point', expr: 'grin', armR: f < 2286 ? undefined : [-80, 0, 5] });
      add(pill('k', f, 2256, 2285, [-0.75, 2.6, -2.6], 'PATI SI KIMAY!', 'green', 0.3)); add(confetti('cf', f, 2195, TOTAL, [0, 2.2, -1.6], 4));
      add(shout('q', f, 2288, TOTAL, [0, 2.75, -1.2], "ANONG MERON SA LUGAR N'YO?", '#ffffff', 0.34));
      break; }
    case 'thumb': {
      P('kimay', { pos: [IX - 0.35, 0, -0.6], yaw: 35, pose: 'hold', expr: 'happy', blink: false });
      P('ninya', { pos: [IX + 0.35, 0, -0.6], yaw: -35, pose: 'hold', expr: 'cry', blink: false });
      break; }
  }
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.6 };
};
