// LUGAR: "Bawal Malungkot… May Multa" — every frown costs ₱5 in Kapitan Steban's jar. Twist: the jar held exactly Dams's ₱5,000 debt; his friends fined him on purpose to pay it.
// Cast: Dams, Kapitan Steban, Mang Jhano, Jenny, Don Francis, Ninya, Wangbu. Frames from silence-aligned phrases (TOTAL 2827).
import { THREE, scene, ss, easeOut, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, hold, soft } from './blocky.js';
import { ground, road, street, store, tree, lamp, table, rb, sign } from './props.js';
import { pill, shout, burst, puff, confetti, glowCard, moneyRain, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2827;
export const FLASHES = [[1697, 1705], [1932, 1940]];
export const MUSIC_STOP = 2021;
const Z = -4.4, HALL = 0, CART = -10, NX = 16, BX = 19.2, HIDE = -18, NIGHT = 32;

// ---------------- shots ----------------
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const LD = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const med = (id, a, b, x, o = {}) => { const y = o.y ?? 1.45, d0 = o.d ?? 5.0, dx = o.dx ?? 0.3, z = o.z ?? Z;
  return { id, a, b, light: o.light || 'lugar', at: [x, 1, z], span: 12, kicks: o.kicks, cam: [k(a, [x + dx, y + 0.6, z + d0], [x + (o.lx || 0), y, z], o.fov || 44), k(b, [x + dx * 0.8, y + 0.55, z + d0 - (o.push ?? 0.6)], [x + (o.lx || 0), y, z], o.fov || 44)], dof: LD([x, y, z]) }; };
export const SHOTS = [
  { id: 'open', a: 0, b: 129, light: 'lugar', at: [0, 1, -4], span: 24, cam: [k(0, [6, 5.5, 10], [0, 1.2, -5], 50), k(129, [0.8, 2.3, 1.2], [0.2, 1.3, -5], 44)], dof: N0 },
  med('rule', 130, 284, HALL, { lx: 0.2, kicks: [[168, 0.02]] }),
  med('jhano', 285, 450, CART, { lx: 0.3, kicks: [[372, 0.03]] }),
  med('jenny', 451, 635, 8, { y: 1.0, d: 4.2, lx: 0.2 }),
  med('don', 636, 859, NX, { lx: 0.5, z: Z - 0.6, kicks: [[737, 0.04]] }),
  { id: 'dams', a: 860, b: 1069, light: 'lugar', at: [0, 1, Z], span: 10, cam: [k(860, [0.35, 1.95, Z + 4.2], [0, 1.6, Z], 40), k(1069, [0.3, 1.9, Z + 3.7], [0, 1.6, Z], 40)], kicks: [[976, 0.03]], dof: LD([0, 1.6, Z]) },
  { id: 'lista', a: 1070, b: 1226, light: 'lugar', at: [NX, 1, Z], span: 12, cam: [k(1070, [NX + 0.8, 2.2, Z + 4.6], [NX + 1.2, 1.6, Z - 1.2], 46), k(1137, [NX + 1.4, 2.0, Z + 3.4], [NX + 1.8, 1.6, Z - 1.1], 44, { ease: ss }), k(1226, [BX, 1.8, Z + 2.9], [BX, 1.65, Z - 1.1], 40)], kicks: [[1139, 0.03]], dof: LD([BX, 1.6, Z - 1.1]) },
  med('smile', 1227, 1391, 0.5, { lx: 0.2, kicks: [[1305, 0.03]] }),
  med('hide', 1392, 1526, HIDE, { lx: 0.4, y: 1.1, kicks: [[1446, 0.04]] }),
  med('mask', 1527, 1700, HALL, { lx: 0.4, kicks: [[1614, 0.04]] }),
  { id: 'night', a: 1701, b: 1935, light: 'lugarNight', at: [NIGHT, 1, Z], span: 12, cam: [k(1701, [NIGHT + 2.6, 2.6, Z + 5.2], [NIGHT, 1.0, Z], 46), k(1935, [NIGHT + 0.9, 2.2, Z + 3.6], [NIGHT, 1.1, Z], 42)], dof: LD([NIGHT, 1.1, Z]) },
  { id: 'jar', a: 1936, b: 2160, light: 'lugar', at: [HALL, 1, Z], span: 12, cam: [k(1936, [0.6, 2.3, Z + 5.2], [0.4, 1.3, Z], 46), k(2020, [0.6, 2.2, Z + 4.6], [0.4, 1.3, Z], 46), k(2021, [0.25, 1.75, Z + 3.4], [0.15, 1.3, Z - 0.6], 42), k(2160, [0.25, 1.7, Z + 3.0], [0.15, 1.3, Z - 0.6], 42)], kicks: [[2070, 0.05], [2124, 0.04]], dof: LD([0.15, 1.15, Z - 0.6]) },
  { id: 'erase', a: 2161, b: 2325, light: 'lugar', at: [BX, 1, Z], span: 14, cam: [k(2161, [BX - 0.45, 2.3, Z + 5.6], [BX - 0.5, 1.4, Z - 0.8], 48), k(2325, [BX - 0.45, 2.2, Z + 5.0], [BX - 0.45, 1.45, Z - 0.9], 48)], kicks: [[2282, 0.03]], dof: N0 },
  { id: 'realize', a: 2326, b: 2579, light: 'lugar', at: [BX, 1, Z], span: 14, cam: [k(2326, [BX - 0.9, 1.95, Z + 3.4], [BX - 1.0, 1.6, Z], 42), k(2469, [BX - 0.9, 1.9, Z + 2.9], [BX - 1.0, 1.6, Z], 42), k(2470, [BX - 0.9, 2.5, Z + 6.0], [BX - 0.9, 1.4, Z - 0.3], 50), k(2579, [BX - 0.9, 2.4, Z + 5.4], [BX - 0.9, 1.4, Z - 0.3], 50)], dof: N0 },
  med('button', 2580, 2737, HALL, { lx: 0.25, kicks: [[2674, 0.03]] }),
  { id: 'closer', a: 2738, b: TOTAL - 1, light: 'lugar', at: [0, 1, -3.4], span: 12, cam: [k(2738, [0.2, 1.85, 0.4], [0, 1.55, -3.4], 42), k(TOTAL, [0.2, 1.85, 0.0], [0, 1.6, -3.4], 42)], dof: LD([0, 1.6, -3.4], 4) },
  { id: 'thumb', a: 9000, b: 9000, light: 'lugar', at: [HALL, 1, Z], span: 12, cam: [k(9000, [0.3, 1.85, Z + 4.4], [0.25, 1.4, Z - 0.4], 44)], dof: N0 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 1];

// ---------------- props ----------------
const dog = () => { const g = new THREE.Group(); scene.add(g); const c = '#c98a4a';
  rb(0.42, 0.36, 0.8, c, { y: 0.45, parent: g, r: 0.1 }); const head = new THREE.Group(); head.position.set(0, 0.78, 0.42); g.add(head); rb(0.38, 0.36, 0.38, c, { parent: head, r: 0.1 }); rb(0.2, 0.16, 0.2, '#e9c49a', { y: -0.06, z: 0.22, parent: head, r: 0.06 });
  rb(0.08, 0.06, 0.04, '#241a16', { y: 0.0, z: 0.33, parent: head, r: 0.02 }); for (const s of [-1, 1]) { rb(0.06, 0.08, 0.02, '#241a16', { x: s * 0.09, y: 0.07, z: 0.2, parent: head, r: 0.02 }); rb(0.1, 0.2, 0.08, '#8a5a2a', { x: s * 0.17, y: 0.18, z: -0.04, parent: head, r: 0.04 }); }
  const mouth = rb(0.14, 0.05, 0.03, '#7a1e28', { y: -0.13, z: 0.32, parent: head, r: 0.02 });
  const legs = []; for (const [x, z] of [[-0.14, 0.28], [0.14, 0.28], [-0.14, -0.28], [0.14, -0.28]]) legs.push(rb(0.12, 0.3, 0.12, c, { x, y: 0.15, z, parent: g, r: 0.04 }));
  const tail = rb(0.08, 0.08, 0.3, c, { y: 0.62, z: -0.48, parent: g, r: 0.03 }); tail.rotation.x = 0.6;
  return { g, head, mouth, tail, legs }; };
// the fine jar: glass + coins that fill up
const jar = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.35, roughness: 0.1, side: THREE.DoubleSide })); glass.position.y = 0.25; g.add(glass);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 20), soft('#c2453c')); lid.position.y = 0.53; g.add(lid);
  rb(0.3, 0.12, 0.02, '#ffffff', { y: 0.25, z: 0.2, parent: g, r: 0.01 });
  const coins = []; for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 12), soft(i % 4 ? '#f2c440' : '#d9d9d9')); const a = i * 2.4, r = 0.06 + (i % 3) * 0.04; c.position.set(Math.cos(a) * r, 0.02 + Math.floor(i / 5) * 0.055, Math.sin(a) * r); c.rotation.set(0.3 * Math.sin(i), 0, 0.3 * Math.cos(i)); g.add(c); coins.push(c); }
  return { g, lid, coins }; };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground('#8fbf5a'); road({ alongX: true, len: 300 });
  street({ x0: -40, x1: -4, z: -9, seed: 3 }); street({ x0: 4, x1: 12, z: -9, seed: 5 }); street({ x0: 24, x1: 60, z: -9, seed: 9 }); street({ x0: -40, x1: 60, z: 9, face: -1, seed: 7 });
  for (const x of [-6, 22, 36]) tree({ x, z: -6.6 }); for (const x of [-26, -6, 18, 30]) tree({ x, z: 5.6 });
  lamp({ x: NIGHT - 1.6, z: Z - 0.6 });
  // barangay hall: table + sign + jar
  table({ x: HALL, z: Z - 0.6, w: 1.6, d: 0.8, col: '#8a5a34' });
  rb(3.2, 2.6, 0.2, '#f4e6c0', { x: HALL, y: 1.3, z: Z - 2.2 }); sign('BARANGAY HALL', 2.8, 0.5, { bg: '#2f6fd6', fg: '#ffffff', border: '#ffffff' }, { x: HALL, y: 2.3, z: Z - 2.08 });
  sign('BAWAL MALUNGKOT • ₱5 BAWAT SIMANGOT', 2.8, 0.36, { bg: '#e2453c', fg: '#ffffff', border: '#ffffff' }, { x: HALL, y: 1.75, z: Z - 2.08 });
  H.jar = jar(HALL + 0.2, 0.82, Z - 0.6);
  // fishball cart
  const C = new THREE.Group(); C.position.set(CART + 0.9, 0, Z - 0.2); scene.add(C); rb(1.2, 0.8, 0.7, '#e2453c', { y: 0.7, parent: C, r: 0.04 }); rb(0.9, 0.12, 0.5, '#4a4a52', { y: 1.15, parent: C, r: 0.03 });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16), soft('#2a2a34')); w.rotation.x = Math.PI / 2; w.position.set(s * 0.4, 0.22, 0.38); C.add(w); }
  sign('FISHBALL', 1.0, 0.24, { bg: '#f7c51e', fg: '#1e1a24', border: '#1e1a24' }, { y: 0.85, z: 0.36, parent: C });
  // Ninya's store + the debt board
  store({ x: NX, z: Z - 1.6, name: 'TINDAHAN NI NINYA', signBg: '#3fa060' });
  rb(1.5, 1.2, 0.08, '#2f4a3a', { x: BX, y: 1.6, z: Z - 1.15, r: 0.03 }); for (const s of [-1, 1]) rb(0.08, 1.6, 0.08, '#6a4428', { x: BX + s * 0.7, y: 0.8, z: Z - 1.2 });
  H.debt = sign('LISTA: DAMS ₱5,000', 1.35, 0.5, { bg: '#2f4a3a', fg: '#ffffff', border: '#2f4a3a' }, { x: BX, y: 1.7, z: Z - 1.1 });
  H.paid = sign('BAYAD NA ✓', 1.35, 0.5, { bg: '#2f4a3a', fg: '#7ae07a', border: '#2f4a3a' }, { x: BX, y: 1.7, z: Z - 1.09 });
  // hiding barrel + night bench
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.1, 18), soft('#3f6fb5')); barrel.position.set(HIDE + 0.2, 0.55, Z + 0.4); barrel.castShadow = true; scene.add(barrel);
  rb(1.8, 0.1, 0.5, '#8a5a34', { x: NIGHT, y: 0.5, z: Z - 0.1, r: 0.03 }); for (const s of [-1, 1]) rb(0.1, 0.5, 0.45, '#6a4428', { x: NIGHT + s * 0.8, y: 0.25, z: Z - 0.1, r: 0.02 }); rb(1.8, 0.5, 0.08, '#8a5a34', { x: NIGHT, y: 0.85, z: Z - 0.34, r: 0.03 });
  // rigs
  R.dams = makeBlocky(CAST.dams); R.jhano = makeBlocky(CAST.mangJhano); R.don = makeBlocky(CAST.donFrancis); R.jenny = makeBlocky(CAST.jenny);
  R.ninya = makeBlocky({ ...CAST.alingNinya, name: 'Ninya' }); R.steban = makeBlocky({ ...CAST.kuyaSteban, sash: '#2f6fd6', name: 'Kapitan Steban' });
  H.dog = dog();
  H.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 14), soft('#f2c440')); scene.add(H.coin);
  return { H, R };
};

// ---------------- per frame ----------------
const P = (rig, f, o) => pose(rig, f, o);
const mask = (f, pos) => fx('mask', pos, 0.5, 'mask', (g) => { const s = g.canvas.width; g.fillStyle = '#f4f1ea'; g.strokeStyle = '#1e1a24'; g.lineWidth = 16; g.beginPath(); g.arc(s / 2, s / 2, s * 0.42, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1e1a24'; for (const x of [0.36, 0.64]) { g.beginPath(); g.ellipse(s * x, s * 0.4, s * 0.05, s * 0.08, 0, 0, 7); g.fill(); } g.lineWidth = 22; g.beginPath(); g.arc(s / 2, s * 0.52, s * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }, { order: 6 });
export const frameAt = (f, H, R) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const key in R) R[key].root.visible = false;
  H.dog.g.visible = false; H.coin.visible = false;
  const fill = f < 2021 ? clamp(f / 2000) : 1; H.jar.coins.forEach((c, i) => { c.visible = i < Math.round(8 + 32 * fill); });
  H.jar.lid.visible = !(S.id === 'jar' && f >= 2021);
  H.debt.visible = !(f >= 2275 && f < 9000); H.paid.visible = !H.debt.visible;
  const dogAt = (pos, yaw, o = {}) => { H.dog.g.visible = true; H.dog.g.position.set(...pos); H.dog.g.rotation.y = yaw; H.dog.tail.rotation.y = 0.6 * Math.sin(f * 0.8);
    H.dog.head.rotation.x = o.sniff ? 0.4 : 0; H.dog.mouth.scale.y = o.laugh ? 2.5 : 1; H.dog.legs.forEach((l, i) => { l.rotation.x = o.walk ? 0.5 * Math.sin(f * 0.6 + i * Math.PI) : 0; }); };
  const kap = (o = {}) => P(R.steban, f, { pos: [HALL - 0.35, 0, Z - 1.25], pose: 'idle', expr: 'smile', ...o });
  const toss = (a, from) => { if (f >= a && f < a + 16) { const t = (f - a) / 16; H.coin.visible = true; H.coin.position.set(lerp(from[0], H.jar.g.position.x, t), lerp(from[1], 1.45, t) + 0.5 * Math.sin(Math.PI * t), lerp(from[2], H.jar.g.position.z, t)); H.coin.rotation.x = f * 0.6; } };
  switch (S.id) {
    case 'open': {
      kap({ pose: f > 90 ? 'point' : 'idle', armR: f > 90 ? [-120, 0, -20] : undefined, expr: 'smug' });
      P(R.jhano, f, { pos: [-2.2, 0, Z + 0.8], yaw: 30, pose: 'idle', expr: 'grin' }); P(R.jenny, f, { pos: [2.0, 0, Z + 0.9], yaw: -30, pose: 'cheer', expr: 'laugh' });
      P(R.dams, f, { pos: [0.6, 0, Z + 1.3], pose: f > 60 ? 'wave' : 'idle', expr: 'grin' });
      add(pill('bm', f, 50, 93, [0.6, 2.7, Z + 1.3], 'BAWAL MALUNGKOT!', 'red')); add(pill('mm', f, 95, 129, [0.6, 2.7, Z + 1.3], 'MAY MULTA!', 'yellow'));
      break; }
    case 'rule': {
      kap({ pose: f >= 166 && f < 208 ? 'point' : 'hold', armR: f >= 166 && f < 208 ? [-110, 0, -10] : undefined, expr: 'smug' });
      add(pill('p5', f, 167, 207, [HALL + 0.2, 2.0, Z - 0.6], '₱5 BAWAT SIMANGOT', 'yellow', 0.26));
      add(pill('kp', f, 209, 284, [HALL - 0.35, 2.7, Z - 1.25], 'KAPITAN STEBAN', 'white', 0.28));
      break; }
    case 'jhano': {
      const burnt = f >= 320, sad = f >= 371;
      P(R.jhano, f, { pos: [CART, 0, Z], yaw: 20, pose: sad ? 'facepalm' : 'hold', expr: sad ? 'sad' : burnt ? 'shock' : 'smile' });
      if (burnt) add(puff('sm', f, 322 + (Math.floor((f - 322) / 16) * 16), [CART + 0.9, 1.5, Z - 0.1], 0.6, 16));
      add(pill('pj', f, 286, 319, [CART, 2.65, Z], 'MANG JHANO', 'white')); add(pill('sg', f, 322, 370, [CART + 0.9, 1.9, Z - 0.1], 'SUNOG!', 'red', 0.26));
      add(pill('m5', f, 411, 450, [CART, 2.65, Z], '₱5 MULTA', 'yellow')); add(burst('cb', f, 410, [CART + 0.3, 1.7, Z + 0.2], 0.6, '#ffe066'));
      break; }
    case 'jenny': {
      const cry = f >= 525;
      P(R.jenny, f, { pos: [8, 0, Z], pose: 'sit', expr: cry ? 'cry' : f >= 479 ? 'sad' : 'happy' });
      add(fx('js', [8.5, 0.05, Z + 0.4], 0.3, 'js', (g) => { g.fillStyle = '#e2453c'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 70, 260 + 40 * Math.sin(i), 26, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.beginPath(); g.arc(256, 160, 40, 0, 7); g.fill(); }, { order: 4 }));
      add(pill('pje', f, 452, 524, [8, 1.75, Z], 'JENNY', 'white')); add(pill('p10', f, 526, 635, [8, 1.75, Z], '₱10 — DOBLE!', 'red'));
      break; }
    case 'don': {
      const shock = f >= 679, sad = f >= 802;
      P(R.don, f, { pos: [NX - 0.2, 0, Z - 0.5], yaw: 10, pose: sad ? 'facepalm' : shock ? 'shrug' : 'hold', expr: sad ? 'cry' : shock ? 'shock' : 'smug' });
      P(R.ninya, f, { pos: [NX + 1.0, 0, Z - 1.9], yaw: -20, pose: 'shrug', expr: 'smile' });
      add(pill('pd', f, 637, 678, [NX - 0.2, 2.7, Z - 0.5], 'DON FRANCIS', 'white')); add(pill('k1', f, 680, 735, [NX - 0.2, 2.7, Z - 0.5], 'KULANG ₱1', 'red', 0.28));
      add(pill('m3', f, 737, 859, [NX - 0.2, 2.7, Z - 0.5], 'MULTA: ₱300!', 'yellow')); add(burst('db', f, 737, [NX, 1.7, Z - 0.3], 0.7, '#ffe066'));
      break; }
    case 'dams': {
      const lots = f >= 916;
      P(R.dams, f, { pos: [0, 0, Z], pose: f < 886 ? 'point' : lots ? 'shrug' : 'wave', armR: f < 886 ? [-60, 40, 30] : undefined, expr: lots ? 'worried' : 'grin' });
      add(pill('pdm', f, 887, 915, [0, 2.6, Z], 'DAMS', 'white')); add(pill('lm', f, 917, 974, [0, 2.6, Z], 'LAGING MAY MULTA', 'red', 0.28)); add(pill('pb', f, 976, 1069, [0, 2.6, Z], 'PROBLEMA × 100', 'purple', 0.28));
      break; }
    case 'lista': {
      P(R.ninya, f, { pos: [NX + 0.4, 0, Z - 1.9], yaw: 15, pose: f >= 1175 ? 'point' : 'idle', armR: f >= 1175 ? [-100, -50, 0] : undefined, expr: 'smug' });
      add(pill('pn', f, 1072, 1136, [NX + 0.4, 2.7, Z - 1.9], 'NINYA', 'white'));
      add(burst('lb', f, 1139, [BX, 1.7, Z - 1.0], 1.0, '#ffe066'));
      break; }
    case 'smile': {
      const scared = f >= 1304;
      P(R.dams, f, { pos: [0.3, 0, Z], pose: 'idle', expr: 'grin', lean: 3 * Math.sin(f * 1.2) });
      P(R.jenny, f, { pos: [1.3, 0, Z + 0.3], yaw: -30, pose: scared ? 'facepalm' : 'idle', expr: scared ? 'shock' : 'neutral' });
      add(pill('s1', f, 1229, 1303, [0.3, 2.6, Z], 'SUBOK #1: NGUMITI', 'blue', 0.26)); add(pill('nt', f, 1305, 1354, [0.8, 2.6, Z], 'NAKAKATAKOT!', 'purple', 0.28)); add(pill('mu', f, 1356, 1391, [0.3, 2.6, Z], 'MULTA!', 'red'));
      break; }
    case 'hide': {
      const found = f >= 1445;
      P(R.dams, f, { pos: [HIDE + 0.2, 0, Z - 0.3], pose: found ? 'shrug' : 'think', expr: found ? 'shock' : 'worried', look: [0, 10] });
      dogAt([lerp(HIDE + 2.5, HIDE + 0.9, ss(win(f, 1400, 1445))), 0, Z + 0.9], found ? -0.6 : -Math.PI / 2, { walk: !found, sniff: !found, laugh: found });
      add(pill('s2', f, 1394, 1444, [HIDE + 0.3, 2.4, Z], 'SUBOK #2: MAGTAGO', 'blue', 0.26)); add(pill('nh', f, 1447, 1492, [HIDE + 0.9, 1.6, Z + 0.9], 'NAHANAP!', 'yellow', 0.24)); add(pill('mu2', f, 1494, 1526, [HIDE + 0.3, 2.4, Z], 'MULTA!', 'red'));
      break; }
    case 'mask': {
      const dbl = f >= 1613;
      P(R.dams, f, { pos: [0.6, 0, Z + 0.2], yaw: -15, pose: dbl ? 'shrug' : 'idle', expr: 'sad' });
      if (!dbl) add(mask(f, [0.62, 1.78, Z + 0.55]));
      kap({ pose: dbl ? 'point' : 'idle', armR: dbl ? [-95, 0, 0] : undefined, expr: dbl ? 'angry' : 'neutral' });
      add(pill('s3', f, 1529, 1612, [0.6, 2.7, Z + 0.2], 'SUBOK #3: MASKARA', 'blue', 0.26)); add(pill('dm', f, 1615, 1653, [0.6, 2.7, Z + 0.2], 'DOBLE MULTA!', 'red')); add(pill('pd2', f, 1655, 1700, [HALL - 0.35, 2.7, Z - 1.25], 'PANDARAYA!', 'purple', 0.28));
      break; }
    case 'night': {
      P(R.dams, f, { pos: [NIGHT, 0, Z - 0.05], pose: 'sit', expr: f >= 1822 ? 'cry' : 'sad', look: [0, -10], lean: 6 });
      add(pill('p0', f, 1733, 1879, [NIGHT, 2.05, Z], 'PERA: ₱0', 'red', 0.26)); add(pill('wp', f, 1881, 1935, [NIGHT, 2.05, Z], 'WALANG PAMBAYAD…', 'white', 0.24));
      break; }
    case 'jar': {
      const open = f >= 2021;
      kap({ pose: open ? 'hold' : 'wave', expr: open ? 'grin' : 'smile' });
      P(R.dams, f, { pos: [0.75, 0, Z + 0.1], yaw: -25, pose: f >= 2069 ? 'cheer' : 'idle', expr: f >= 2069 ? 'wow' : 'worried' });
      if (open) { add(burst('jb', f, 2021, [HALL + 0.2, 1.2, Z - 0.5], 0.9, '#ffe066')); add(moneyRain('mr', f, 2069, 2160, [HALL + 0.2, 1.4, Z - 0.3], 2.4)); }
      add(pill('p5k', f, 2071, 2122, [HALL + 0.2, 1.75, Z - 0.6], '₱5,000', 'yellow')); add(pill('ek', f, 2124, 2160, [HALL + 0.2, 1.75, Z - 0.6], 'EKSAKTO!', 'green'));
      break; }
    case 'erase': {
      const wipe = f >= 2241 && f < 2275;
      P(R.ninya, f, { pos: [BX - 0.85, 0, Z - 0.7], yaw: 20, pose: wipe ? 'wave' : 'idle', expr: 'happy' });
      P(R.dams, f, { pos: [BX - 1.55, 0, Z - 0.3], yaw: 25, pose: f >= 2282 ? 'cheer' : 'idle', expr: f >= 2282 ? 'wow' : 'smile' });
      add(puff('ep', f, 2262, [BX, 1.7, Z - 0.95], 0.9, 16)); add(burst('pb', f, 2276, [BX, 1.7, Z - 0.95], 1.0, '#7ae07a'));
      break; }
    case 'realize': {
      const crowd = f >= 2470;
      P(R.dams, f, { pos: [BX - 1.0, 0, Z], pose: crowd ? 'cheer' : 'idle', expr: crowd ? 'laugh' : f >= 2410 ? 'cry' : 'wow' });
      if (crowd) { const ring = [[R.jhano, -1.0, -0.6], [R.jenny, -0.55, 0.5], [R.don, 0.95, -0.6], [R.ninya, 0.6, 0.45], [R.steban, -1.6, -0.2]];
        ring.forEach(([r, dx, dz]) => P(r, f, { pos: [BX - 1.0 + dx, 0, Z + dz], yaw: -dx * 12, pose: 'cheer', expr: 'laugh' })); dogAt([BX - 0.3, 0, Z + 1.0], -0.3, { laugh: true });
        add(confetti('cf', f, 2512, 2579, [BX - 1.0, 2.2, Z + 0.4], 4.5)); }
      add(pill('pp', f, 2412, 2469, [BX - 1.0, 2.6, Z], 'PAMBAYAD PALA!', 'yellow')); add(pill('sd', f, 2514, 2579, [BX - 1.0, 2.75, Z], 'SINADYA NILA!', 'green'));
      break; }
    case 'button': {
      P(R.dams, f, { pos: [0.6, 0, Z + 0.1], yaw: -20, pose: f >= 2607 && f < 2640 ? 'point' : 'idle', armR: f >= 2607 && f < 2640 ? [-120 + 60 * win(f, 2607, 2620), 0, -20] : undefined, expr: f >= 2672 ? 'smug' : 'angry' });
      toss(2610, [0.75, 1.55, Z + 0.1]);
      kap({ expr: 'laugh', pose: 'cheer' });
      add(pill('sn', f, 2609, 2671, [0.6, 2.65, Z + 0.1], 'SINASADYA NA!', 'purple', 0.28)); add(pill('pa', f, 2674, 2737, [0.6, 2.65, Z + 0.1], 'PANG-ADVANCE!', 'yellow'));
      break; }
    case 'closer': {
      P(R.dams, f, { pos: [0, 0, -3.4], pose: f > 2750 ? 'wave' : 'point', armR: f > 2750 ? undefined : [-90, 0, 0], expr: 'grin' });
      dogAt([0.85, 0, -3.1], -0.3, { laugh: true });
      add(shout('cl', f, 2739, TOTAL, [0, 2.6, -3.4], "ANONG MERON SA LUGAR N'YO?", '#ffffff', 0.42));
      break; }
    case 'thumb': {
      const F = 9000; H.jar.coins.forEach((c) => { c.visible = true; }); H.jar.lid.visible = false;
      P(R.dams, F, { pos: [0.75, 0, Z], yaw: -20, pose: 'shrug', expr: 'cry', blink: false });
      P(R.steban, F, { pos: [HALL - 0.45, 0, Z - 1.25], pose: 'point', armR: [-100, 0, 10], expr: 'smug', blink: false });
      add(moneyRain('tmr', 9030, 9000, 9100, [HALL + 0.2, 1.5, Z - 0.2], 2.6));
      break; }
  }
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.85 };
};
