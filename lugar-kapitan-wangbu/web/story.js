// LUGAR: "Ang Aso ang Kapitan" — Wangbu the dog is Kapitan. Twist: every night he sleeps at the door of whoever is lonely; at the re-election every ballot says WANGBU, even Mang Jhano's.
// Cast: Dams, Wangbu, Don Francis, Mang Jhano, Mang Torres, Jenny, Aling Ninya, Kuya Steban, Biboy. Frames from silence-aligned phrases (TOTAL 2436).
import { THREE, scene, ss, easeOut, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, hold, soft } from './blocky.js';
import { ground, road, street, house, tree, lamp, table, rb, sign } from './props.js';
import { pill, shout, burst, puff, confetti, glowCard, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2436;
export const FLASHES = [[1015, 1023], [1987, 1995]];
export const MUSIC_STOP = 1736;
const Z = -4.4, HALL = 0, H1 = 24, H2 = 32, H3 = 40;   // hall, three houses (door x)

// ---------------- shots ----------------
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const LD = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const med = (id, a, b, x, o = {}) => { const y = o.y ?? 1.35, d0 = o.d ?? 5.0, z = o.z ?? Z, dx = o.dx ?? 0.3;
  return { id, a, b, light: o.light || 'lugar', at: [x, 1, z], span: 12, kicks: o.kicks, cam: [k(a, [x + dx, y + 0.6, z + d0], [x + (o.lx || 0), y, z], o.fov || 44), k(b, [x + dx * 0.8, y + 0.55, z + d0 - (o.push ?? 0.6)], [x + (o.lx || 0), y, z], o.fov || 44)], dof: LD([x, y, z]) }; };
const door = (id, a, b, x, o = {}) => ({ id, a, b, light: 'lugarNight', at: [x, 1, -5], span: 12, kicks: o.kicks, cam: [k(a, [x + 1.2, 1.6, -1.2], [x + 0.2, 0.9, -5.6], 44), k(b, [x + 1.0, 1.5, -1.8], [x + 0.2, 0.9, -5.6], 44)], dof: LD([x, 0.8, -5.6]) });
export const SHOTS = [
  { id: 'open', a: 0, b: 127, light: 'lugar', at: [0, 1, -4], span: 24, cam: [k(0, [6, 5.5, 10], [0, 1.2, -5], 50), k(127, [0.6, 2.0, 0.6], [0.1, 1.1, -5], 44)], dof: N0 },
  med('won', 128, 248, HALL, { y: 1.1, lx: 0.1 }),
  med('rule1', 249, 334, HALL, { y: 1.0, d: 4.2, lx: 0.4, kicks: [[286, 0.03]] }),
  med('rule2', 335, 428, HALL, { y: 1.2, d: 5.0 }),
  med('rule3', 429, 550, HALL, { y: 1.1, d: 4.6, kicks: [[500, 0.03]] }),
  med('don', 551, 717, HALL, { y: 1.35, lx: 0.4 }),
  med('aw', 718, 789, HALL, { y: 1.05, d: 3.0, push: 0.4, kicks: [[722, 0.05]] }),
  med('jhano', 790, 1018, -6, { y: 1.6, d: 6.2, lx: 0.45, dx: 0.4 }),
  { id: 'night', a: 1019, b: 1193, light: 'lugarNight', at: [10, 1, Z], span: 16, cam: [k(1019, [10.6, 2.0, Z + 5.2], [10.4, 1.2, Z], 46), k(1193, [10.5, 1.9, Z + 4.4], [10.4, 1.2, Z], 46)], kicks: [[1144, 0.03]], dof: N0 },
  { id: 'follow', a: 1194, b: 1270, light: 'lugarNight', at: [16, 1, Z], span: 20, cam: [k(1194, [14, 1.8, Z + 3.6], [15.5, 1.0, Z], 48), k(1270, [19.5, 1.8, Z + 3.6], [21, 1.0, Z], 48)], dof: N0 },
  door('torres', 1271, 1487, H1, { kicks: [[1390, 0.02]] }),
  door('jenny', 1488, 1594, H2),
  door('ninya', 1595, 1735, H3),
  { id: 'realize', a: 1736, b: 1990, light: 'lugarNight', at: [H3, 1, -5], span: 12, cam: [k(1736, [H3 + 0.4, 1.9, -1.2], [H3 + 0.1, 1.6, -4.6], 40), k(1891, [H3 + 0.4, 1.85, -1.6], [H3 + 0.1, 1.6, -4.6], 40), k(1892, [H3 + 0.6, 1.0, -3.2], [H3 + 0.2, 0.55, -5.6], 40), k(1990, [H3 + 0.6, 0.95, -3.5], [H3 + 0.2, 0.55, -5.6], 38)], dof: LD([H3 + 0.2, 0.6, -5.6], 4) },
  med('election', 1991, 2111, HALL, { y: 1.4, d: 5.6, lx: 0.4 }),
  med('count', 2112, 2277, HALL, { y: 1.15, d: 3.6, kicks: [[2243, 0.05]] }),
  med('button', 2278, 2342, HALL, { y: 1.45, d: 3.8, lx: -0.6, kicks: [[2300, 0.03]] }),
  { id: 'closer', a: 2343, b: TOTAL - 1, light: 'lugar', at: [0, 1, -3.4], span: 12, cam: [k(2343, [0.2, 1.85, 0.4], [0, 1.45, -3.4], 42), k(TOTAL, [0.2, 1.85, 0.0], [0, 1.5, -3.4], 42)], dof: LD([0, 1.5, -3.4], 4) },
  { id: 'thumb', a: 9000, b: 9000, light: 'lugar', at: [HALL, 1, Z], span: 12, cam: [k(9000, [0.4, 1.45, Z + 3.0], [0.25, 1.15, Z - 0.6], 42)], dof: N0 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 1];

// ---------------- props ----------------
const dog = () => { const g = new THREE.Group(); scene.add(g); const c = '#c98a4a';
  rb(0.42, 0.36, 0.8, c, { y: 0.45, parent: g, r: 0.1 }); const head = new THREE.Group(); head.position.set(0, 0.78, 0.42); g.add(head); rb(0.38, 0.36, 0.38, c, { parent: head, r: 0.1 }); rb(0.2, 0.16, 0.2, '#e9c49a', { y: -0.06, z: 0.22, parent: head, r: 0.06 });
  rb(0.08, 0.06, 0.04, '#241a16', { y: 0.0, z: 0.33, parent: head, r: 0.02 }); for (const s of [-1, 1]) { rb(0.06, 0.08, 0.02, '#241a16', { x: s * 0.09, y: 0.07, z: 0.2, parent: head, r: 0.02 }); rb(0.1, 0.2, 0.08, '#8a5a2a', { x: s * 0.17, y: 0.18, z: -0.04, parent: head, r: 0.04 }); }
  const mouth = rb(0.14, 0.05, 0.03, '#7a1e28', { y: -0.13, z: 0.32, parent: head, r: 0.02 });
  const legs = []; for (const [x, z] of [[-0.14, 0.28], [0.14, 0.28], [-0.14, -0.28], [0.14, -0.28]]) legs.push(rb(0.12, 0.3, 0.12, c, { x, y: 0.15, z, parent: g, r: 0.04 }));
  const tail = rb(0.08, 0.08, 0.3, c, { y: 0.62, z: -0.48, parent: g, r: 0.03 }); tail.rotation.x = 0.6;
  const sash = rb(0.46, 0.08, 0.2, '#e2453c', { y: 0.55, z: 0.05, parent: g, r: 0.02 }); sash.rotation.z = 0.5;
  return { g, head, mouth, tail, legs, sash }; };
const cat = () => { const g = new THREE.Group(); scene.add(g); const c = '#8a8a96'; rb(0.22, 0.2, 0.42, c, { y: 0.22, parent: g, r: 0.06 }); rb(0.22, 0.2, 0.2, c, { y: 0.36, z: 0.24, parent: g, r: 0.06 });
  for (const s of [-1, 1]) rb(0.06, 0.08, 0.04, c, { x: s * 0.07, y: 0.5, z: 0.24, parent: g, r: 0.01 }); const t = rb(0.04, 0.04, 0.3, c, { y: 0.36, z: -0.3, parent: g, r: 0.01 }); t.rotation.x = -0.8; return g; };
const boneDraw = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 1024, s / 1024); g.fillStyle = '#f4f1ea'; g.strokeStyle = '#1e1a24'; g.lineWidth = 6; const r = (i) => Math.abs(Math.sin(i * 12.99) * 43758.5) % 1;
  for (let i = 0; i < 26; i++) { g.save(); g.translate(r(i) * 1024, r(i + 50) * 1024); g.rotate(r(i + 9) * 6.28); g.beginPath(); g.rect(-34, -8, 68, 16); g.fill(); g.stroke(); for (const sx of [-34, 34]) for (const sy of [-9, 9]) { g.beginPath(); g.arc(sx, sy, 11, 0, 7); g.fill(); g.stroke(); } g.restore(); }
  g.restore(); };
const ballot = (g, name = 'WANGBU') => { const w = g.canvas.width, h = g.canvas.height; g.fillStyle = '#f7f3ea'; g.strokeStyle = '#1e1a24'; g.lineWidth = 14; g.fillRect(10, 10, w - 20, h - 20); g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#7a7a84'; g.font = '900 70px "Nunito Black", sans-serif'; g.textAlign = 'center'; g.fillText('BALOTA', w / 2, 100); g.fillStyle = '#2f6fd6'; g.font = '900 130px "Nunito Black", sans-serif'; g.fillText(name, w / 2, h * 0.62, w - 60); };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground('#8fbf5a'); road({ alongX: true, len: 300 });
  street({ x0: -40, x1: -10, z: -9, seed: 3 }); street({ x0: 6, x1: 18, z: -9, seed: 5 }); street({ x0: 46, x1: 70, z: -9, seed: 9 }); street({ x0: -40, x1: 70, z: 9, face: -1, seed: 7 });
  for (const x of [-14, 4, 20, 36, 44]) tree({ x, z: -6.6 }); for (const x of [-26, -6, 18, 30]) tree({ x, z: 5.6 });
  for (const x of [12, 28, 36]) lamp({ x, z: -4.0 });
  // barangay hall: back wall, signs, table, podium
  rb(4.4, 2.8, 0.2, '#f4e6c0', { x: HALL, y: 1.4, z: Z - 2.2 }); sign('BARANGAY HALL', 3.6, 0.5, { bg: '#2f6fd6', fg: '#ffffff', border: '#ffffff' }, { x: HALL, y: 2.4, z: Z - 2.08 });
  sign('KAPITAN WANGBU', 3.0, 0.4, { bg: '#e2453c', fg: '#ffffff', border: '#ffffff' }, { x: HALL, y: 1.8, z: Z - 2.08 });
  table({ x: HALL, z: Z - 0.6, w: 1.8, d: 0.8, col: '#8a5a34' });
  H.box = new THREE.Group(); H.box.position.set(HALL - 0.55, 0.82, Z - 0.55); scene.add(H.box); rb(0.5, 0.45, 0.4, '#f2c440', { y: 0.22, parent: H.box, r: 0.03 }); rb(0.3, 0.02, 0.06, '#1e1a24', { y: 0.46, parent: H.box });
  sign('BOTO', 0.4, 0.14, { bg: '#2f6fd6', fg: '#ffffff', border: '#2f6fd6' }, { y: 0.22, z: 0.21, parent: H.box });
  // Mang Jhano's protest sign
  H.protest = new THREE.Group(); H.protest.position.set(-6 + 0.75, 0, Z - 0.2); scene.add(H.protest); rb(0.08, 2.2, 0.08, '#6a4428', { y: 1.1, parent: H.protest });
  sign('TAO NAMAN SA SUSUNOD!', 1.5, 0.6, { bg: '#f7f3ea', fg: '#c2453c', border: '#1e1a24' }, { y: 2.0, z: 0.05, parent: H.protest });
  // three houses with doors (front at z -6.0)
  for (const [x, col, s] of [[H1, '#c9d8f0', 2], [H2, '#f2c4c8', 4], [H3, '#d8f0c4', 6]]) house({ x, z: -8.5, w: 4.6, h: 4.2, d: 5, col, seed: s });
  // rigs
  R.dams = makeBlocky(CAST.dams); R.jhano = makeBlocky(CAST.mangJhano); R.don = makeBlocky(CAST.donFrancis); R.jenny = makeBlocky(CAST.jenny);
  R.ninya = makeBlocky(CAST.alingNinya); R.torres = makeBlocky(CAST.mangTorres); R.steban = makeBlocky(CAST.kuyaSteban); R.biboy = makeBlocky(CAST.biboy);
  H.dog = dog(); H.cat = cat();
  return { H, R };
};

// ---------------- per frame ----------------
const P = (rig, f, o) => pose(rig, f, o);
const heart = (id, f, a, b, pos, h = 0.26) => shout(id, f, a, b, [pos[0], pos[1] + 0.15 * ((f - a) % 30) / 30, pos[2]], '♥', '#ff5a8a', h);
export const frameAt = (f, H, R) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const key in R) R[key].root.visible = false;
  H.dog.g.visible = false; H.cat.visible = false; H.dog.sash.visible = true; H.box.visible = ['election', 'count', 'button', 'thumb'].includes(S.id);
  const dogAt = (pos, yaw, o = {}) => { H.dog.g.visible = true; H.dog.g.position.set(...pos); H.dog.g.rotation.set(o.lie ? 0 : 0, yaw, 0); H.dog.tail.rotation.y = 0.6 * Math.sin(f * 0.8) * (o.lie ? 0.3 : 1);
    H.dog.head.rotation.x = o.lie ? 0.35 : o.bark ? -0.3 : 0; H.dog.mouth.scale.y = o.bark ? 2.8 : o.laugh ? 2.2 : 1;
    H.dog.legs.forEach((l, i) => { l.rotation.x = o.walk ? 0.5 * Math.sin(f * 0.6 + i * Math.PI) : o.lie ? (i < 2 ? -1.4 : 1.4) : 0; l.position.y = o.lie ? 0.08 : 0.15; });
    H.dog.g.position.y = pos[1] - (o.lie ? 0.16 : 0); };
  const onTable = [HALL + 0.2, 0.82, Z - 0.6];
  switch (S.id) {
    case 'open': {
      dogAt(onTable, 0, {}); P(R.dams, f, { pos: [0.9, 0, Z + 0.9], yaw: -20, pose: f > 90 ? 'wave' : 'idle', expr: 'grin' });
      P(R.biboy, f, { pos: [-1.0, 0, Z + 0.7], yaw: 20, pose: 'cheer', expr: 'laugh' });
      add(pill('pk', f, 50, 127, [HALL + 0.2, 2.3, Z - 0.6], 'KAPITAN!', 'yellow'));
      break; }
    case 'won': {
      dogAt(onTable, 0, { laugh: f > 180 });
      add(pill('pw', f, 90, 175, [HALL + 0.2, 2.1, Z - 0.6], 'WANGBU', 'white')); add(pill('wk', f, 181, 248, [HALL + 0.2, 2.1, Z - 0.6], 'WALANG KALABAN!', 'green', 0.28));
      add(confetti('cf', f, 181, 248, [HALL, 2.0, Z], 4));
      break; }
    case 'rule1': {
      dogAt(onTable, 0, { bark: f >= 286 && f < 300 });
      if (f >= 286) { H.cat.visible = true; const t = ss(win(f, 286, 334)); H.cat.position.set(lerp(HALL + 0.4, HALL + 3.5, t), 0, Z + 0.6); H.cat.rotation.y = Math.PI / 2; }
      add(pill('r1', f, 252, 334, [HALL + 0.2, 2.0, Z - 0.6], 'UTOS #1: BAWAL ANG PUSA', 'red', 0.26));
      break; }
    case 'rule2': {
      dogAt(onTable, 0, { laugh: true });
      P(R.biboy, f, { pos: [-0.9, 0, Z + 0.6], yaw: 20, pose: 'cheer', expr: 'laugh' });
      if (f >= 360) add(fx('bones', [HALL, 2.0 - ((f - 360) * 0.02) % 1.0, Z + 0.3], 3.2, 'bn' + Math.floor((f - 360) / 3), boneDraw, { res: [1024, 1024], order: 6 }));
      add(pill('r2', f, 338, 428, [HALL + 0.2, 2.2, Z - 0.6], 'UTOS #2: LIBRENG BUTO', 'yellow', 0.26));
      break; }
    case 'rule3': {
      dogAt(onTable, 0, {});
      P(R.biboy, f, { pos: [0.8, 0, Z + 0.5], yaw: -20, pose: f >= 499 ? 'facepalm' : 'idle', expr: f >= 499 ? 'cry' : 'worried' });
      add(pill('r3', f, 432, 498, [HALL + 0.2, 2.1, Z - 0.6], 'UTOS #3: BAWAL PAPUTOK', 'red', 0.26)); add(pill('bt', f, 500, 550, [HALL + 0.2, 2.1, Z - 0.6], 'PATI BAGONG TAON!', 'purple', 0.28));
      break; }
    case 'don': {
      dogAt(onTable, 0, {});
      P(R.don, f, { pos: [1.0, 0, Z + 0.2], yaw: -30, pose: f >= 613 ? 'point' : 'idle', armR: f >= 613 ? [-100, 30, 0] : undefined, expr: 'angry' });
      add(pill('pd', f, 553, 612, [1.0, 2.7, Z + 0.2], 'DON FRANCIS', 'white')); add(pill('sm', f, 615, 717, [1.0, 2.7, Z + 0.2], 'PAANO NA?!', 'red'));
      break; }
    case 'aw': {
      dogAt(onTable, 0, { bark: f >= 718 && f < 760 });
      add(shout('aw', f, 720, 762, [HALL + 0.3, 1.75, Z - 0.5], 'AW!', '#ffffff', 0.42)); add(pill('ap', f, 765, 789, [HALL + 0.2, 1.75, Z - 0.6], 'APPROVED ✓', 'green', 0.24));
      break; }
    case 'jhano': {
      P(R.jhano, f, { pos: [-6, 0, Z], yaw: 15, pose: f >= 906 ? 'point' : 'idle', armR: f >= 906 ? [-150, 0, -40] : undefined, expr: 'angry' });
      add(pill('pj', f, 792, 905, [-6, 2.65, Z], 'MANG JHANO', 'white')); add(pill('pp', f, 832, 905, [-6, 3.0, Z], 'PAPALITAN!', 'red', 0.28));
      break; }
    case 'night': {
      const go = f >= 1142, x = go ? lerp(10.8, 14, ss(win(f, 1142, 1193))) : 10.8;
      P(R.dams, f, { pos: [9.6, 0, Z + 0.4], yaw: 30, pose: f >= 1058 ? 'think' : 'idle', expr: f >= 1142 ? 'wow' : 'worried' });
      dogAt([x, 0, Z - 0.2], go ? Math.PI / 2 : 0, { walk: go });
      add(pill('hu', f, 1144, 1193, [11, 2.3, Z], 'HINDI UMUUWI?', 'purple', 0.26));
      break; }
    case 'follow': {
      const t = (f - 1194) / 76; dogAt([lerp(16, 22, t), 0, Z - 0.3], Math.PI / 2, { walk: true });
      P(R.dams, f, { pos: [lerp(13.6, 19.6, t), 0, Z + 0.3], yaw: 80, pose: 'walk', t: f / 30, expr: 'worried', lean: 10 });
      add(pill('sn', f, 1228, 1270, [lerp(13.6, 19.6, t), 2.4, Z + 0.3], 'SINUNDAN KO!', 'yellow', 0.26));
      break; }
    case 'torres': case 'jenny': case 'ninya': {
      const x = { torres: H1, jenny: H2, ninya: H3 }[S.id], who = { torres: R.torres, jenny: R.jenny, ninya: R.ninya }[S.id];
      const arrive = ss(win(f, S.a, S.a + 30));
      dogAt([x + lerp(3, 0.3, arrive), 0, -5.5], arrive < 1 ? -Math.PI / 2 : 0, { walk: arrive < 1, lie: arrive >= 1 });
      const smile = f >= S.a + 70;
      P(who, f, { pos: [x - 0.7, 0, -5.8], yaw: 20, pose: S.id === 'ninya' ? 'pray' : smile ? 'idle' : 'idle', expr: smile ? 'smile' : S.id === 'jenny' ? 'worried' : 'sad' });
      const nm = { torres: 'MANG TORRES', jenny: 'JENNY', ninya: 'ALING NINYA' }[S.id], st = { torres: 'NAG-IISA', jenny: 'TAKOT SA DILIM', ninya: 'PUYAT SA PAG-AALALA' }[S.id];
      add(pill('n' + S.id, f, S.a + 4, S.a + 60, [x - 0.7, S.id === 'jenny' ? 1.9 : 2.5, -5.8], nm, 'white', 0.24)); add(pill('s' + S.id, f, S.a + 62, S.b, [x - 0.7, S.id === 'jenny' ? 1.9 : 2.5, -5.8], st, 'purple', 0.24));
      if (smile) add(heart('h' + S.id, f, S.a + 80, S.b, [x + 0.3, 1.0, -5.4]));
      if (arrive >= 1) add(shout('zz' + S.id, f, S.a + 40, S.b, [x + 0.6, 1.0, -5.4], 'Zzz', '#ffffff', 0.22));
      break; }
    case 'realize': {
      const cu = f >= 1892;
      if (!cu) P(R.dams, f, { pos: [H3 + 0.1, 0, -4.6], pose: f >= 1782 ? 'pray' : 'idle', expr: f >= 1782 ? 'cry' : 'wow' });
      dogAt([H3 + 0.3, 0, -5.5], 0, { lie: true });
      if (cu) { add(heart('hr', f, 1892, 1990, [H3 + 0.2, 1.0, -5.3], 0.2)); add(pill('bb', f, 1896, 1990, [H3 + 0.2, 1.25, -5.4], 'BANTAY NG LAHAT', 'yellow', 0.16)); }
      add(pill('dn', f, 1740, 1891, [H3 + 0.1, 2.6, -4.6], 'DOON KO NALAMAN…', 'white', 0.24));
      break; }
    case 'election': {
      dogAt(onTable, 0, {});
      P(R.jhano, f, { pos: [-1.0, 0, Z + 0.3], yaw: 20, pose: f >= 2059 ? 'cheer' : 'idle', expr: 'smug' });
      P(R.steban, f, { pos: [0.9, 0, Z - 1.1], yaw: -10, pose: 'idle', expr: 'smile' });
      add(pill('ee', f, 1993, 2058, [0, 2.7, Z], 'ELEKSYON ULIT!', 'yellow')); add(pill('jt', f, 2061, 2111, [-1.0, 2.6, Z + 0.3], 'TUMAKBO SI JHANO', 'red', 0.26));
      break; }
    case 'count': {
      P(R.steban, f, { pos: [0.4, 0, Z - 1.2], pose: 'hold', expr: f >= 2242 ? 'wow' : 'neutral' });
      const n = Math.min(12, Math.floor((f - 2150) / 7));
      for (let i = 0; i < Math.max(0, n); i++) add(fx('bl' + i, [HALL - 0.3 + (i % 4) * 0.28, 0.95 + Math.floor(i / 4) * 0.05, Z - 0.35 + Math.floor(i / 4) * 0.05], 0.22, 'bal', (g) => ballot(g), { res: [512, 360], order: 6, unlit: false }));
      add(pill('w100', f, 2244, 2277, [HALL + 0.2, 2.3, Z - 0.6], 'WANGBU ×100', 'green'));
      break; }
    case 'button': {
      P(R.jhano, f, { pos: [-0.6, 0, Z + 0.1], yaw: 10, pose: 'hold', expr: f >= 2300 ? 'love' : 'shock' });
      add(fx('jb', [-0.6, 1.25, Z + 0.45], 0.35, 'balJ', (g) => ballot(g), { res: [512, 360], order: 7, unlit: false }));
      add(pill('jj', f, 2282, 2342, [-0.6, 2.75, Z + 0.1], 'PATI SI JHANO!', 'purple', 0.28));
      if (f >= 2300) add(heart('hj', f, 2300, 2342, [-0.3, 2.2, Z + 0.2]));
      break; }
    case 'closer': {
      P(R.dams, f, { pos: [-0.3, 0, -3.4], pose: f > 2360 ? 'wave' : 'point', armR: f > 2360 ? undefined : [-90, 0, 0], expr: 'grin' });
      dogAt([0.6, 0, -3.1], -0.3, { laugh: true });
      add(shout('cl', f, 2345, TOTAL, [0, 2.6, -3.4], "ANONG MERON SA LUGAR N'YO?", '#ffffff', 0.42));
      break; }
    case 'thumb': {
      dogAt(onTable, 0, { bark: true });
      P(R.dams, 9000, { pos: [0.95, 0, Z + 0.2], yaw: -25, pose: 'point', armR: [-100, 40, 0], expr: 'shock', blink: false });
      add(confetti('tcf', 9030, 9000, 9100, [HALL, 2.0, Z], 4));
      break; }
  }
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.85 };
};
