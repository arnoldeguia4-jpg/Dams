// LUGAR: "Kabaligtaran ang Hiling" — Dito sa lugar namin, may balon ng hiling… natutupad, pero kabaligtaran. Twist: Dams wished to be alone; all his friends came.
// Cast: Dams, Mang Jhano, Jenny, Roger, Kimberly, Don Francis, Ninya, Justin, Wangbu (+ neighbours in Don's line). Frames from silence-aligned phrases (TOTAL 2679).
import { THREE, scene, ss, easeOut, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, hold, soft } from './blocky.js';
import { ground, road, street, house, tree, lamp, rb, sign, phone } from './props.js';
import { pill, shout, burst, puff, confetti, glowCard, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2679;
export const FLASHES = [[1344, 1352], [1674, 1682], [2348, 2354]];
export const MUSIC_STOP = 1348;
const Z = -4.4, W = [0, 0, -5.6], JH = 12, DH = 24, HX = -14;   // well, Jenny's house, Don's house, Dams's house (x)

// ---------------- shots ----------------
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const LD = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const atWell = (id, a, b, o = {}) => ({ id, a, b, light: o.light || 'lugar', at: [0, 1, -5], span: 12, kicks: o.kicks,
  cam: [k(a, [0.7, 2.3, Z + 6.0], [0.5, 1.4, Z - 0.3], 44), k(b, [0.65, 2.25, Z + 5.4], [0.5, 1.4, Z - 0.3], 44)], dof: LD([0.6, 1.4, Z]) });
export const SHOTS = [
  { id: 'open', a: 0, b: 242, light: 'lugar', at: [0, 1, -5], span: 24, cam: [k(0, [5, 5.5, 10], [0, 1.2, -5.5], 50), k(242, [1.0, 2.4, 0.6], [0.2, 1.3, -5.5], 44)], dof: N0 },
  atWell('jhano', 243, 402, { kicks: [[342, 0.04]] }),
  atWell('jennyWish', 403, 485),
  { id: 'videoke', a: 486, b: 643, light: 'lugar', at: [JH, 1, Z], span: 12, cam: [k(486, [JH + 0.7, 2.2, Z + 5.4], [JH + 0.7, 1.3, Z], 46), k(643, [JH + 0.7, 2.1, Z + 4.8], [JH + 0.7, 1.3, Z], 46)], kicks: [[520, 0.03], [586, 0.03]], dof: LD([JH + 0.5, 1.3, Z]) },
  atWell('roger', 644, 844, { kicks: [[788, 0.03]] }),
  atWell('kim', 845, 1013, { kicks: [[947, 0.04]] }),
  atWell('donWish', 1014, 1123),
  { id: 'line', a: 1124, b: 1211, light: 'lugar', at: [DH, 1, Z], span: 16, cam: [k(1124, [DH + 4.5, 2.4, Z + 4.2], [DH + 1.2, 1.3, Z - 0.6], 48), k(1211, [DH + 4.0, 2.3, Z + 3.6], [DH + 1.2, 1.3, Z - 0.6], 48)], dof: N0 },
  { id: 'dams', a: 1212, b: 1347, light: 'lugar', at: [0, 1, Z], span: 10, cam: [k(1212, [0.35, 1.95, Z + 4.2], [0, 1.6, Z], 40), k(1347, [0.3, 1.9, Z + 3.8], [0, 1.6, Z], 40)], kicks: [[1314, 0.03]], dof: LD([0, 1.6, Z]) },
  { id: 'night', a: 1348, b: 1677, light: 'lugarNight', at: [0, 1, -5], span: 12, cam: [k(1348, [2.2, 2.6, Z + 5.0], [0.3, 1.0, Z - 0.6], 46), k(1554, [1.2, 1.9, Z + 3.6], [0.3, 1.0, Z - 0.6], 44), k(1555, [0.7, 1.7, Z + 3.6], [0.4, 1.1, Z - 0.6], 44), k(1677, [0.7, 1.7, Z + 3.3], [0.4, 1.1, Z - 0.6], 44)], kicks: [[1556, 0.05], [1605, 0.04]], dof: LD([0.3, 1.0, Z - 0.4]) },
  { id: 'knock', a: 1678, b: 2017, light: 'lugar', at: [HX, 1, Z], span: 16, cam: [k(1678, [HX + 0.6, 2.2, Z + 3.6], [HX + 0.4, 1.4, Z - 1.0], 44), k(1742, [HX + 0.4, 2.5, Z + 5.4], [HX + 0.3, 1.3, Z - 0.6], 50, { ease: ss }), k(2017, [HX + 0.3, 2.8, Z + 7.0], [HX + 0.3, 1.3, Z - 0.6], 52)], kicks: [[1712, 0.03], [1720, 0.03]], dof: N0 },
  { id: 'all', a: 2018, b: 2155, light: 'lugar', at: [HX, 1, Z], span: 16, cam: [k(2018, [HX + 0.3, 2.7, Z + 7.0], [HX + 0.3, 1.3, Z - 0.2], 52), k(2155, [HX + 0.3, 2.6, Z + 6.4], [HX + 0.3, 1.3, Z - 0.2], 52)], dof: N0 },
  { id: 'realize', a: 2156, b: 2351, light: 'lugar', at: [HX, 1, Z], span: 12, cam: [k(2156, [HX + 0.3, 2.2, Z + 5.4], [HX + 0.2, 1.5, Z - 0.2], 44), k(2351, [HX + 0.25, 2.1, Z + 4.4], [HX + 0.15, 1.55, Z - 0.3], 44)], dof: LD([HX + 0.9, 1.6, Z]) },
  { id: 'newWish', a: 2352, b: 2588, light: 'lugar', at: [0, 1, -5], span: 14, cam: [k(2352, [0.8, 2.1, Z + 4.2], [0.6, 1.4, Z], 44), k(2495, [0.8, 2.05, Z + 3.8], [0.6, 1.4, Z], 44), k(2496, [0.6, 2.4, Z + 5.4], [0.4, 1.3, Z - 0.3], 48), k(2588, [0.6, 2.35, Z + 5.0], [0.4, 1.3, Z - 0.3], 48)], dof: N0 },
  { id: 'closer', a: 2589, b: TOTAL - 1, light: 'lugar', at: [0, 1, -3.4], span: 12, cam: [k(2589, [0.2, 1.85, 0.4], [0, 1.55, -3.4], 42), k(TOTAL, [0.2, 1.85, 0.0], [0, 1.6, -3.4], 42)], dof: LD([0, 1.6, -3.4], 4) },
  { id: 'thumb', a: 9000, b: 9000, light: 'lugarDusk', at: [0, 1, -5], span: 12, cam: [k(9000, [0.4, 2.0, Z + 4.2], [0.3, 1.45, Z - 0.4], 44)], dof: N0 },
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
const well = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.9, 24, 1, true), soft('#9a9488')); ring.position.y = 0.45; ring.material.side = THREE.DoubleSide; ring.castShadow = true; g.add(ring);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.09, 8, 28), soft('#b8b2a4')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.92; g.add(rim);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), new THREE.MeshBasicMaterial({ color: '#4f9fd0' })); water.rotation.x = -Math.PI / 2; water.position.y = 0.6; g.add(water);
  for (const s of [-1, 1]) rb(0.12, 2.0, 0.12, '#8a5a34', { x: s * 0.85, y: 1.0, parent: g }); const roof = rb(2.1, 0.12, 1.2, '#c2453c', { y: 2.05, parent: g, r: 0.04 }); roof.rotation.z = 0;
  rb(1.8, 0.06, 0.06, '#6a4428', { y: 1.65, parent: g });
  sign('BALON NG HILING', 1.6, 0.36, { bg: '#2f6fd6', fg: '#ffffff', border: '#ffffff' }, { y: 2.35, z: 0.0, parent: g });
  return { g, water }; };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground('#8fbf5a'); road({ alongX: true, len: 300 });
  street({ x0: -40, x1: -18, z: -9, seed: 3 }); street({ x0: 4, x1: 20, z: -9, seed: 5 }); street({ x0: 30, x1: 60, z: -9, seed: 9 }); street({ x0: -40, x1: 60, z: 9, face: -1, seed: 7 });
  for (const x of [-6, 6, -22, 34]) tree({ x, z: -6.6 }); for (const x of [-26, -6, 18, 30]) tree({ x, z: 5.6 });
  lamp({ x: -2.2, z: -4.8 }); lamp({ x: 16, z: 4.9 });
  H.well = well(W[0], W[2]);
  // Dams's house (door at HX) and Don's house
  house({ x: HX, z: -8.5, w: 5, h: 4.4, d: 5, col: '#f2c4a0', seed: 2 });
  house({ x: DH, z: -8.5, w: 6, h: 6.5, d: 5, col: '#f4e6c0', seed: 4 }); sign('BAHAY NI DON FRANCIS', 2.8, 0.5, { bg: '#7a1f2a', fg: '#f2c440', border: '#f2c440' }, { x: DH, y: 2.6, z: -5.95 });
  // videoke machine beside Jenny's house
  const V = new THREE.Group(); V.position.set(JH + 1.3, 0, Z - 0.6); scene.add(V); rb(0.9, 1.3, 0.6, '#2a2a34', { y: 0.65, parent: V, r: 0.05 }); rb(0.7, 0.45, 0.04, '#6fd0ff', { y: 1.05, z: 0.31, parent: V, r: 0.02 });
  for (const s of [-1, 1]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), soft('#4a4a52')); sp.rotation.x = Math.PI / 2; sp.position.set(s * 0.22, 0.45, 0.31); V.add(sp); }
  sign('VIDEOKE', 0.8, 0.22, { bg: '#e2453c', fg: '#ffffff', border: '#ffffff' }, { y: 1.45, z: 0.31, parent: V });
  // rigs
  R.dams = makeBlocky(CAST.dams); R.jhano = makeBlocky(CAST.mangJhano); R.don = makeBlocky(CAST.donFrancis); R.jenny = makeBlocky(CAST.jenny);
  R.ninya = makeBlocky({ ...CAST.alingNinya, name: 'Ninya' }); R.torres = makeBlocky(CAST.mangTorres); R.steban = makeBlocky(CAST.kuyaSteban); R.biboy = makeBlocky(CAST.biboy);
  R.justin = makeBlocky({ name: 'Justin', skin: '#c48a5e', shirt: '#3f8a5a', pants: '#3a3a44', hair: 'cap', capColor: '#f2c440', seed: 12 });
  R.kim = makeBlocky({ name: 'Kimberly', skin: '#b8794f', shirt: '#7a5ac9', pants: '#3a2a5a', skirt: '#3a2a5a', hair: 'long', hairColor: '#2a1a14', seed: 13 });
  R.roger = makeBlocky({ name: 'Roger', skin: '#c48a5e', shirt: '#e2453c', pants: '#2a2a34', hair: 'blocky', hairColor: '#1a1414', mole: true, seed: 14 });
  R.lady = makeBlocky({ name: 'Ale', skin: '#d29c6e', shirt: '#3fb0c0', pants: '#3f5a8a', skirt: '#3f5a8a', hair: 'bun', hairColor: '#3a2216', seed: 15 });
  H.dog = dog();
  H.kPhone = phone('#7a4ad0'); hold(R.kim, H.kPhone); H.kPhone.position.set(0, -0.1, 0.08); H.kPhone.rotation.x = -1.2;
  H.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 16), soft('#f2c440')); scene.add(H.coin);
  return { H, R };
};

// ---------------- per frame ----------------
const P = (rig, f, o) => pose(rig, f, o);
const heart = (id, f, a, b, pos, h = 0.28) => shout(id, f, a, b, [pos[0], pos[1] + 0.15 * ((f - a) % 30) / 30, pos[2]], '♥', '#ff5a8a', h);
const wishAt = (rig, f, a, o = {}) => { const tossing = f >= a && f < a + 22; P(rig, f, { pos: [0.95, 0, Z + 0.1], yaw: -25, pose: tossing ? 'point' : 'pray', armR: tossing ? [-120 + 60 * win(f, a, a + 10), 0, -20] : undefined, expr: o.expr || 'happy', ...o.p }); };
export const frameAt = (f, H, R) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const key in R) { R[key].root.visible = false; }
  R.jhano.root.scale.set(R.jhano.S, R.jhano.S, R.jhano.S);
  H.dog.g.visible = false; H.kPhone.visible = false; H.coin.visible = false;
  H.well.water.material.color.set('#4f9fd0');
  const dogAt = (pos, yaw, o = {}) => { H.dog.g.visible = true; H.dog.g.position.set(...pos); H.dog.g.rotation.y = yaw; H.dog.tail.rotation.y = 0.6 * Math.sin(f * 0.8);
    H.dog.mouth.scale.y = o.laugh ? 2.5 : 1; H.dog.legs.forEach((l, i) => { l.rotation.x = o.walk ? 0.5 * Math.sin(f * 0.6 + i * Math.PI) : 0; }); };
  const coin = (a) => { if (f >= a && f < a + 18) { const t = (f - a) / 18; H.coin.visible = true; H.coin.position.set(lerp(0.75, 0.05, t), 1.6 + 0.6 * t - 1.6 * t * t, lerp(Z + 0.1, W[2] + 0.2, t)); H.coin.rotation.x = f * 0.6; } };
  const ring = (id, at) => burst(id, f, at, [0, 0.95, W[2] + 0.3], 0.9, '#9fe0ff');
  switch (S.id) {
    case 'open': {
      P(R.jhano, f, { pos: [-2.6, 0, Z + 0.4], yaw: 30, pose: 'idle', expr: 'smile' }); P(R.jenny, f, { pos: [2.4, 0, Z + 0.6], yaw: -30, pose: 'pray', expr: 'happy' });
      P(R.kim, f, { pos: [3.4, 0, Z - 0.4], yaw: -35, pose: 'hold', expr: 'smug' }); H.kPhone.visible = true;
      P(R.roger, f, { pos: [-1.6, 0, Z - 1.4], yaw: 25, pose: 'point', armR: [-95, 0, 0], expr: 'smug' });
      P(R.dams, f, { pos: [0.2, 0, Z + 1.2], pose: f > 110 ? 'wave' : 'idle', expr: 'grin' });
      add(pill('pn', f, 136, 174, [0.2, 2.7, Z + 1.2], 'NATUTUPAD ✓', 'green')); add(pill('pk', f, 176, 242, [0.2, 2.7, Z + 1.2], 'PERO KABALIGTARAN!', 'red', 0.3));
      break; }
    case 'jhano': {
      const fat = f >= 341;
      wishAt(R.jhano, f, 274, { expr: fat ? 'shock' : 'happy' }); coin(274); add(ring('r1', 290));
      if (fat) { const s = R.jhano.S * (1 + 0.35 * back(win(f, 341, 352))); R.jhano.root.scale.set(s, R.jhano.S, s); }
      add(pill('pj', f, 244, 318, [0.95, 2.65, Z + 0.1], 'MANG JHANO', 'white'));
      add(pill('pj2', f, 274, 340, [0.95, 2.65, Z + 0.1], 'HILING: PUMAYAT', 'blue', 0.28));
      add(pill('pj3', f, 343, 402, [0.95, 2.65, Z + 0.1], '+10 KILO!', 'red')); add(burst('jb', f, 341, [0.95, 1.2, Z + 0.4], 1.0, '#ffe066'));
      break; }
    case 'jennyWish': {
      wishAt(R.jenny, f, 432, { expr: 'happy' }); coin(432); add(ring('r2', 448));
      add(pill('pje', f, 404, 431, [0.95, 2.05, Z + 0.1], 'JENNY', 'white'));
      add(pill('pje2', f, 432, 485, [0.95, 2.05, Z + 0.1], 'HILING: KATAHIMIKAN', 'blue', 0.26));
      break; }
    case 'videoke': {
      P(R.jenny, f, { pos: [JH, 0, Z], yaw: 20, pose: f > 560 ? 'facepalm' : 'idle', expr: 'angry', lean: 4 * Math.sin(f * 0.9) });
      P(R.torres, f, { pos: [JH + 1.6, 0, Z + 0.5], yaw: -20, pose: 'dance', t: f / 18, expr: 'laugh' });
      add(shout('nt', f, 500, 643, [JH + 1.3, 2.0 + 0.1 * Math.sin(f * 0.3), Z - 0.4], '♪ ♫ ♪', '#ffe066', 0.34));
      add(pill('kb', f, 488, 583, [JH, 2.05, Z], 'KINABUKASAN…', 'white', 0.26)); add(pill('24', f, 586, 643, [JH, 2.05, Z], '24 ORAS!', 'red'));
      break; }
    case 'roger': {
      const flip = f >= 787;
      wishAt(R.roger, f, 680, { expr: flip ? 'love' : 'smug', p: flip ? { pose: 'pray', lean: 6 * Math.sin(f * 0.3) } : {} }); coin(680); add(ring('r3', 696));
      P(R.lady, f, { pos: [-0.5, 0, Z - 0.3], yaw: 25, pose: flip ? 'idle' : 'idle', expr: flip ? 'smug' : 'neutral' });
      add(pill('pr', f, 645, 700, [0.95, 2.65, Z + 0.1], 'ROGER', 'white'));
      add(pill('pr2', f, 701, 786, [0.95, 2.65, Z + 0.1], 'HILING: KILIGIN ANG LAHAT', 'blue', 0.26));
      if (flip) { add(heart('h1', f, 789, 844, [1.0, 2.35, Z + 0.1])); add(heart('h2', f, 798, 844, [0.6, 2.45, Z + 0.1])); add(pill('pr3', f, 789, 844, [0.6, 2.85, Z], 'SIYA ANG KINILIG!', 'purple', 0.28)); }
      break; }
    case 'kim': {
      const lost = f >= 946;
      P(R.kim, f, { pos: [0.95, 0, Z + 0.1], yaw: -25, pose: lost ? 'hold' : f >= 876 && f < 900 ? 'pray' : 'hold', expr: lost ? 'cry' : 'smug' }); H.kPhone.visible = true;
      H.kPhone.userData.screen.material.color.set(lost ? '#e23b3b' : '#7a4ad0'); if (f >= 880 && f < 900) coin(880); add(ring('r4', 896));
      add(pill('pk', f, 846, 900, [0.95, 2.65, Z + 0.1], 'KIMBERLY', 'white'));
      add(pill('pk2', f, 901, 945, [0.95, 2.65, Z + 0.1], 'HILING: MANALO PA', 'blue', 0.28));
      add(pill('pk3', f, 948, 1013, [0.95, 2.65, Z + 0.1], 'UNANG TALO!', 'red')); add(burst('kb2', f, 946, [1.1, 1.3, Z + 0.5], 0.7, '#ff8a7a'));
      break; }
    case 'donWish': {
      wishAt(R.don, f, 1051, { expr: 'smug' }); coin(1051); add(ring('r5', 1067));
      add(pill('pd', f, 1015, 1050, [0.95, 2.7, Z + 0.1], 'DON FRANCIS', 'white'));
      add(pill('pd2', f, 1051, 1123, [0.95, 2.7, Z + 0.1], 'HILING: WALANG MANGUNGUTANG', 'blue', 0.24));
      break; }
    case 'line': {
      P(R.don, f, { pos: [DH, 0, Z - 1.0], yaw: 15, pose: 'facepalm', expr: 'shock' });
      const q = [R.torres, R.steban, R.lady, R.biboy, R.ninya];
      q.forEach((r, i) => P(r, f, { pos: [DH + 1.1 + i * 0.95, 0, Z - 0.7 + i * 0.35], yaw: -70, pose: 'hold', expr: 'grin', t: 0 }));
      add(pill('ut', f, 1126, 1211, [DH + 2.4, 3.3, Z - 0.2], 'PILA NG UTANG!', 'red'));
      break; }
    case 'dams': {
      const scared = f >= 1313;
      P(R.dams, f, { pos: [0, 0, Z], pose: scared ? 'shrug' : f < 1238 ? 'point' : 'idle', armR: f < 1238 ? [-60, 40, 30] : undefined, expr: scared ? 'worried' : 'smile' });
      add(pill('pdm', f, 1239, 1267, [0, 2.6, Z], 'DAMS', 'white')); add(pill('pdm2', f, 1268, 1312, [0, 2.6, Z], 'HINDI HUMIHILING', 'yellow', 0.28)); add(pill('pdm3', f, 1315, 1347, [0, 2.6, Z], 'TAKOT!', 'red'));
      break; }
    case 'night': {
      const wished = f >= 1560;
      P(R.dams, f, { pos: [0.9, 0, Z + 0.1], yaw: -30, pose: 'sit', expr: wished ? (f >= 1604 ? 'shock' : 'cry') : 'sad', look: [0, -10], lean: 6 });
      if (wished) { H.well.water.material.color.set('#bff4ff'); add(glowCard('wg', [0, 1.4, W[2] + 0.2], 2.6 + 0.3 * Math.sin(f * 0.3), 0.75, '170,230,255', 3)); }
      add(burst('wb', f, 1560, [0, 1.2, W[2] + 0.3], 1.6, '#bff4ff', 18));
      add(pill('hn', f, 1606, 1677, [0.9, 2.15, Z + 0.1], 'HULI NA!', 'red'));
      break; }
    case 'knock': {
      P(R.dams, f, { pos: [HX + 0.1, 0, lerp(Z - 1.4, Z - 0.2, ss(win(f, 1735, 1750)))], pose: f >= 1743 ? 'cheer' : 'idle', expr: f >= 1743 ? 'wow' : 'sleepy' });
      add(shout('kk', f, 1711, 1742, [HX + 0.7, 2.3, Z - 1.2], 'TOK! TOK!', '#ffffff', 0.32));
      const arr = [['jhano', 1743, -0.95, -0.9], ['jenny', 1778, -0.65, 0.35], ['roger', 1818, 0.95, -0.9], ['kim', 1847, 1.05, 0.25], ['don', 1879, -1.6, -0.3], ['ninya', 1917, 1.65, -0.35], ['justin', 1946, 0.25, -1.25]];
      for (const [kk, at, dx, dz] of arr) if (f >= at) { const t = ss(win(f, at, at + 14)); P(R[kk], f, { pos: [HX + 0.1 + dx + lerp(Math.sign(dx || 1) * 3, 0, t), 0, Z + dz], yaw: t < 1 ? -Math.sign(dx || 1) * 90 : -dx * 10, pose: t < 1 ? 'walk' : 'wave', t: f / 26, expr: 'grin' }); if (kk === 'kim') H.kPhone.visible = false;
        add(pill('n' + kk, f, at + 2, at + 30, [HX + 0.1 + dx, kk === 'jenny' ? 1.95 : 2.55, Z + dz], R[kk].spec.name.toUpperCase(), 'white', 0.24)); }
      if (f >= 1980) { const t = ss(win(f, 1980, 1998)); dogAt([HX + 0.9, 0, Z + 1.9 + lerp(2, 0, t)], 0, { walk: t < 1, laugh: t >= 1 }); add(pill('nw', f, 1982, 2017, [HX + 0.9, 1.45, Z + 1.9], 'WANGBU', 'yellow', 0.24)); }
      break; }
    case 'all': case 'realize': {
      const ring2 = [['jhano', -0.95, -0.9], ['jenny', -0.65, 0.35], ['roger', 0.95, -0.9], ['kim', 1.05, 0.25], ['don', -1.6, -0.3], ['ninya', 1.65, -0.35], ['justin', 0.25, -1.25]];
      const cheer = S.id === 'all';
      for (const [kk, dx, dz] of ring2) P(R[kk], f, { pos: [HX + 0.1 + dx, 0, Z + dz], yaw: -dx * 10, pose: cheer ? 'cheer' : 'idle', expr: cheer ? 'laugh' : 'happy' });
      P(R.dams, f, { pos: [HX + 0.1, 0, Z - 0.2], pose: cheer ? 'cheer' : 'idle', expr: S.id === 'realize' && f >= 2238 ? 'happy' : 'grin' });
      dogAt([HX + 0.9, 0, Z + 1.9], -0.3, { laugh: true });
      if (cheer) { add(confetti('cf', f, 2062, 2155, [HX + 0.3, 2.2, Z + 0.4], 5)); add(pill('lk', f, 2020, 2095, [HX + 0.1, 2.75, Z - 0.5], 'LAHAT NG KAIBIGAN KO!', 'yellow', 0.3)); add(pill('hu', f, 2097, 2155, [HX + 0.1, 2.75, Z - 0.5], 'HINDI NA UMALIS!', 'green', 0.3)); }
      else add(pill('kl', f, 2296, 2351, [HX + 0.1, 2.7, Z - 0.5], 'ANG TALAGANG KAILANGAN', 'yellow', 0.26));
      break; }
    case 'newWish': {
      const hug = f >= 2496;
      P(R.dams, f, { pos: [0.95, 0, Z + 0.1], yaw: hug ? 0 : -25, pose: hug ? 'cheer' : f >= 2428 && f < 2450 ? 'point' : 'pray', armR: !hug && f >= 2428 && f < 2450 ? [-120 + 60 * win(f, 2428, 2438), 0, -20] : undefined, expr: hug ? 'laugh' : f >= 2428 ? 'smug' : 'happy' });
      coin(2428); add(ring('r6', 2444));
      add(pill('sw', f, 2430, 2495, [0.95, 2.65, Z + 0.1], "HILING: \"SANA IWAN N'YO NA AKO\"", 'purple', 0.24));
      if (hug) { const ring3 = [['jhano', -0.4, -0.3], ['jenny', 0.2, 0.6], ['roger', 1.8, -0.2], ['kim', 2.4, 0.4], ['don', -1.2, 0.4], ['ninya', 1.5, -0.8], ['justin', 0.5, -0.9]];
        for (const [kk, dx, dz] of ring3) { const t = ss(win(f, 2496, 2512)); P(R[kk], f, { pos: [dx, 0, Z + dz + lerp(1.5, 0, t)], yaw: (0.95 - dx) * 15, pose: 'cheer', expr: 'laugh' }); }
        dogAt([1.4, 0, Z + 1.0], -0.3, { laugh: true }); add(pill('fv', f, 2500, 2588, [0.95, 2.75, Z + 0.1], 'FOREVER NA!', 'green')); add(confetti('cf2', f, 2500, 2588, [0.6, 2.2, Z + 0.6], 5)); }
      break; }
    case 'closer': {
      P(R.dams, f, { pos: [0, 0, -3.4], pose: f > 2600 ? 'wave' : 'point', armR: f > 2600 ? undefined : [-90, 0, 0], expr: 'grin' });
      dogAt([0.85, 0, -3.1], -0.3, { laugh: true });
      add(shout('cl', f, 2590, TOTAL, [0, 2.6, -3.4], "ANONG MERON SA LUGAR N'YO?", '#ffffff', 0.42));
      break; }
    case 'thumb': {
      const F = 9000; H.well.water.material.color.set('#bff4ff'); add(glowCard('tg', [0, 1.4, W[2] + 0.2], 3.0, 0.8, '170,230,255', 3));
      P(R.dams, F, { pos: [0.6, 0, Z + 0.2], yaw: -15, pose: 'shrug', expr: 'shock', blink: false });
      const ring4 = [['jhano', -1.0, -0.7, 'grin'], ['roger', 1.7, -0.6, 'smug'], ['kim', -0.3, -1.0, 'happy'], ['jenny', 1.2, 0.3, 'laugh']];
      for (const [kk, dx, dz, ex] of ring4) P(R[kk], F, { pos: [dx, 0, Z + dz], yaw: -dx * 10, pose: 'cheer', expr: ex, blink: false });
      break; }
  }
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.85 };
};
