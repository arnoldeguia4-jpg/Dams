// LUGAR: "Paghulat, Boseng!" — a lost stranger at Aling Ninya's karenderya shouts "Walang kanin, boseng!"; Ninya shouts back "Paghulat,
// boseng!". The slow palayok rice (with tutong) tastes like his mother's — they make up, he becomes "Boseng" and eats there every day. TOTAL 2381.
import { THREE, scene, ss, easeOut, easeIn, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, soft, hold } from './blocky.js';
import { ground, road, street, store, tree, lamp, table, sign, rb } from './props.js';
import { pill, shout, burst, puff, dizzy, confetti, glowCard, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2381;
export const FLASHES = [[772, 776], [1203, 1207], [1354, 1360]];
export const MUSIC_STOP = 714;
const KZ = -4.2;                 // karenderya counter (store) z
const TZ = -1.4;                 // dining table z
const PX = -1.6, PZ = -2.9;      // Ninya's palayok on its stove (front-left of the counter)

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, at: o.at || [0, 1, -2], span: o.span || 14, cam, kicks: o.kicks, dof: o.dof || N0 });
const mc = (x, z, a, b, o = {}) => [k(a, [x + (o.dx ?? 0.4), o.y ?? 1.75, z + (o.d ?? 4.4)], [x, o.ly ?? 1.45, z], 42), k(b, [x + (o.dx2 ?? 0.15), o.y ?? 1.75, z + (o.d ?? 4.4) - (o.push ?? 0.6)], [x, o.ly ?? 1.5, z], 42)];
const wide = (a, b, o = {}) => [k(a, [o.x ?? 0.3, o.y ?? 2.4, (o.d ?? 6.4)], [0, 1.3, -2], 44), k(b, [o.x2 ?? 0.1, o.y ?? 2.3, (o.d ?? 6.4) - (o.push ?? 0.8)], [0, 1.3, -2], 44)];
const BX = 1.2;                  // Boseng's seat at the table
export const SHOTS = [
  S('open', 0, 111, 'lugar', [k(0, [1.0, 3.6, 11], [0, 1.6, -3], 46), k(111, [0.4, 2.4, 6.6], [0, 1.4, -2.5], 44)]),
  S('paalala', 112, 223, 'lugar', [k(112, [0.4, 2.2, 2.6], [0, 2.7, KZ + 0.9], 40), k(223, [0.2, 2.2, 2.0], [0, 2.7, KZ + 0.9], 40)]),
  S('palayok', 224, 299, 'lugar', mc(PX + 0.3, PZ, 224, 299, { d: 4.6, ly: 1.35, y: 1.8 }), { dof: D([PX, 1.1, PZ]) }),
  S('dating', 300, 427, 'lugar', [k(300, [6.5, 1.8, 4.2], [3.5, 1.3, 0.6], 44), k(427, [3.6, 1.8, 3.8], [1.8, 1.3, -0.4], 44)]),
  S('order', 428, 526, 'lugar', mc(BX, TZ, 428, 526, { d: 4.0, ly: 1.3 }), { dof: D([BX, 1.2, TZ]) }),
  S('wait', 527, 713, 'lugar', [k(527, [-0.2, 2.0, 4.6], [-0.2, 1.2, -1.8], 44), k(713, [-0.1, 1.9, 3.8], [-0.1, 1.2, -1.8], 44)], { kicks: [[671, 0.02]] }),
  S('sigaw', 714, 840, 'lugar', mc(BX, TZ, 714, 840, { d: 3.6, push: 0.5, ly: 1.55, y: 1.6 }), { kicks: [[770, 0.08], [780, 0.05]], dof: D([BX, 1.5, TZ]) }),
  S('tahimik', 841, 997, 'lugar', wide(841, 997, { d: 4.8, push: 0.5 }), { dof: N0 }),
  S('dennis', 998, 1056, 'lugar', mc(-0.9, TZ - 0.6, 998, 1056, { d: 3.6, ly: 1.3 }), { dof: D([-0.9, 1.3, TZ - 0.6]) }),
  S('ninya', 1057, 1189, 'lugar', mc(PX + 0.6, PZ + 0.4, 1057, 1189, { d: 4.0, push: 0.6 }), { dof: D([PX + 0.6, 1.4, PZ + 0.4]) }),
  S('paghulat', 1190, 1243, 'lugar', mc(PX + 0.6, PZ + 0.4, 1190, 1243, { d: 3.4, push: 0.4, y: 1.6, ly: 1.55 }), { kicks: [[1203, 0.08], [1212, 0.05]], dof: D([PX + 0.6, 1.5, PZ + 0.4]) }),
  S('titigan', 1244, 1330, 'lugar', [k(1244, [-0.1, 1.7, 3.6], [-0.1, 1.5, -1.6], 44), k(1330, [-0.1, 1.65, 3.0], [-0.1, 1.5, -1.6], 44)], { kicks: [[1290, 0.03], [1305, 0.03]] }),
  S('ding', 1331, 1434, 'lugar', mc(PX + 0.3, PZ, 1331, 1434, { d: 4.6, ly: 1.35, y: 1.8 }), { dof: D([PX, 1.1, PZ]) }),
  S('bigay', 1435, 1579, 'lugar', mc(BX - 0.4, TZ, 1435, 1579, { d: 4.2, ly: 1.25 }), { dof: D([BX - 0.4, 1.2, TZ]) }),
  S('subo', 1580, 1759, 'lugar', mc(BX, TZ, 1580, 1759, { d: 3.4, push: 0.6, ly: 1.35 }), { dof: D([BX, 1.3, TZ]) }),
  S('yakap', 1760, 1837, 'lugar', mc(BX - 0.4, TZ + 0.6, 1760, 1837, { d: 4.2 }), { dof: D([BX - 0.4, 1.4, TZ + 0.6]) }),
  S('name', 1838, 1999, 'lugar', mc(BX, TZ + 0.6, 1838, 1999, { d: 3.6, push: 0.5, ly: 1.55 }), { dof: D([BX, 1.5, TZ + 0.6]) }),
  S('araw', 2000, 2142, 'lugarDusk', wide(2000, 2142, { d: 6.0, push: 0.8, y: 2.2 })),
  S('late', 2143, 2289, 'lugarDusk', wide(2143, 2289, { d: 6.4, push: 1.0, y: 2.2 }), { kicks: [[2242, 0.05]] }),
  S('outro', 2290, TOTAL - 1, 'lugarDusk', [k(2290, [0.2, 1.8, 4.6], [0, 1.4, -0.4], 42), k(TOTAL, [0.15, 1.8, 4.0], [0, 1.45, -0.4], 42)]),
  S('thumb', 9000, 9000, 'lugar', [k(9000, [-0.1, 1.7, 3.3], [-0.1, 1.45, -1.6], 44)]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- props / fx ----------------
const mk = (fn) => { const g = new THREE.Group(); scene.add(g); fn(g); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; };
const stove = (g) => { rb(0.7, 0.6, 0.6, '#9a8a7a', { y: 0.3, parent: g, r: 0.04 }); const fire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.25, 8), new THREE.MeshBasicMaterial({ color: '#ff8a2a' })); fire.position.y = 0.68; g.add(fire);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), soft('#8a4a2a')); pot.rotation.x = Math.PI; pot.position.y = 0.95; g.add(pot); g.userData.pot = pot;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.05, 18), soft('#6a3a20')); lid.position.y = 1.02; g.add(lid); g.userData.lid = lid; };
const plate = (g, tutong = false) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.03, 20), soft('#f4f1ea')); p.position.y = 0.015; g.add(p); const r = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), soft('#fbf8f0')); r.position.set(-0.05, 0.03, 0); g.add(r);
  if (tutong) rb(0.12, 0.03, 0.08, '#c9902a', { x: 0.1, y: 0.05, z: 0.02, parent: g, r: 0.01 }); rb(0.08, 0.04, 0.08, '#8a3a1e', { x: 0.1, y: 0.04, z: -0.08, parent: g, r: 0.01 }); };
const ladle = (g) => { rb(0.04, 0.45, 0.03, '#8a5a34', { y: 0.2, parent: g, r: 0.01 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), soft('#b0b0b8')); b.rotation.x = Math.PI; b.position.y = -0.04; g.add(b); };
const spoon = (g) => { rb(0.025, 0.2, 0.01, '#c0c4cc', { parent: g, r: 0.005 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), soft('#c0c4cc')); b.scale.set(1, 1.3, 0.4); b.position.y = 0.12; g.add(b); };
const drawBolt = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#ffe066'; g.strokeStyle = '#1e1a24'; g.lineWidth = 12; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(60, 230); g.lineTo(200, 200); g.lineTo(180, 260); g.lineTo(330, 220); g.lineTo(310, 280); g.lineTo(452, 250); g.lineTo(300, 320); g.lineTo(320, 270); g.lineTo(170, 310); g.lineTo(190, 250); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const drawHeart = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#ff5a8a'; g.strokeStyle = '#1e1a24'; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 440); g.bezierCurveTo(60, 300, 80, 90, 256, 170); g.bezierCurveTo(432, 90, 452, 300, 256, 440); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const heart = (id, f, a, pos, h = 0.3, n = 50) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.06 * Math.sin(t * 9), pos[1] + 0.6 * t, pos[2]], h * back(Math.min(1, t * 5)), 'ht', drawHeart, { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground(); road({ len: 260, alongX: true, z: 2.6 }); street({ z: -10.5, x0: -40, x1: 40, gap: [-3.4, 3.4], seed: 8 }); street({ z: 14, face: -1, seed: 3 });
  for (const x of [-7, 7.5]) tree({ x, z: -6.2 }); lamp({ x: -5, z: -5.4 });
  store({ x: 0, z: KZ - 0.6, name: 'KARENDERYA NI NINYA', signBg: '#e2853c' });
  sign('BAWAL MADALIIN ANG KANIN', 2.6, 0.42, { bg: '#ffffff', fg: '#c2453c', border: '#c2453c' }, { x: 0, y: 2.45, z: KZ + 0.86 });
  table({ x: 0.2, z: TZ, w: 3.2, d: 0.9, col: '#c9a46a' });
  for (const sz of [-1, 1]) rb(3.0, 0.08, 0.3, '#8a5a34', { x: 0.2, y: 0.45, z: TZ + sz * 0.75, r: 0.02 });
  H.stove = mk(stove); H.stove.position.set(PX, 0, PZ);
  H.plates = mk((g) => { for (const x of [-1.0, -0.2]) { const p = new THREE.Group(); p.position.x = x; g.add(p); plate(p); } }); H.plates.position.set(0.2, 0.82, TZ - 0.1);
  H.bplate = mk((g) => plate(g, true)); H.ladle = mk(ladle); H.spoon = mk(spoon);
  // rigs: the stranger (Boseng) is new — salakot, a bag, a moustache
  R.boseng = makeBlocky({ name: 'Boseng', skin: '#a8704a', shirt: '#7a8a4a', pants: '#4a3a2a', hair: 'blocky', hairColor: '#2a1d16', hat: 'salakot', moustache: '#2a201a', item: 'bag', bagColor: '#8a5a34', seed: 51 });
  for (const n of ['ninya', 'roger', 'dennis', 'mae', 'jemil', 'dams', 'kimay']) R[n] = makeBlocky(CAST[n === 'ninya' ? 'alingNinya' : n]);
  R.dennisNo = makeBlocky({ ...CAST.dennis, shades: false });
  return { H, R };
};

// ---------------- per frame ----------------
// diners at the table (x, z, yaw): back row faces the camera, front row is left empty so faces read
const SEAT = { roger: [-1.0, TZ - 0.75, 0], dennis: [-0.2, TZ - 0.75, 0], mae: [0.6, TZ - 0.75, 0], jemil: [1.4, TZ - 0.75, 0], kimay: [-1.8, TZ - 0.75, 0] };
export const frameAt = (f, H, R) => {
  const Sh = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const r in R) R[r].root.visible = false;
  H.bplate.visible = false; H.ladle.visible = false; H.spoon.visible = false;
  H.stove.userData.lid.position.y = 1.02 + (Sh.id === 'ding' && f > 1356 && f < 1400 ? 0.05 * Math.abs(Math.sin(f * 0.8)) : 0);
  const P = (rig, o) => pose(R[rig], f, o);
  const diners = (skip = [], o = {}) => { for (const [n, [x, z, yaw]] of Object.entries(SEAT)) { if (skip.includes(n)) continue; const rig = n === 'dennis' && f >= 1030 && f < 2000 ? 'dennisNo' : n;
    P(rig, { pos: [x, 0.08, z], yaw, pose: o.pose || 'sit', expr: o.expr || (f % 60 < 30 ? 'happy' : 'grin'), lean: o.lean || 0 }); } };
  const steam = () => { for (let a = (Math.floor(f / 16) - 2) * 16; a <= f; a += 16) add(puff('st' + (a % 64), f, a, [PX + 0.05 * Math.sin(a), 1.15 + 0.02 * (f - a), PZ], 0.4, 22)); };
  const ninyaAt = (o = {}) => P('ninya', { pos: o.pos || [PX + 0.6, 0, PZ + 0.4], yaw: o.yaw ?? -20, pose: o.pose || 'idle', expr: o.expr || 'smile', armR: o.armR });
  switch (Sh.id) {
    case 'open': { diners([]); ninyaAt({ expr: 'happy', pose: 'wave' }); P('dams', { pos: [2.6, 0, 0.2], yaw: -20, pose: 'wave', expr: 'grin' }); steam();
      add(pill('n', f, 60, 111, [PX + 0.6, 2.55, PZ + 0.4], 'ALING NINYA', 'white', 0.3)); break; }
    case 'paalala': { add(pill('b', f, 160, 223, [0, 1.9, KZ + 0.9], 'BAWAL MADALIIN!', 'red', 0.24)); break; }
    case 'palayok': { ninyaAt({ pose: 'hold', expr: 'smile' }); steam(); add(pill('p', f, 240, 299, [PX, 1.7, PZ], 'PALAYOK', 'yellow', 0.26)); break; }
    case 'dating': { const t = ss(win(f, 300, 420)); diners([], { expr: 'smile' });
      P('boseng', { pos: [lerp(5.2, BX + 0.4, t), 0, lerp(1.2, -0.4, t)], yaw: lerp(-55, -20, t), pose: 'walk', t: f / 30, expr: f < 382 ? 'worried' : 'sad', lean: 6 });
      add(pill('s', f, 340, 427, [lerp(5.2, BX + 0.4, t), 2.6, lerp(1.2, -0.4, t)], 'ESTRANGHERO', 'white', 0.28)); add(pill('g', f, 384, 427, [lerp(5.2, BX + 0.4, t), 0.4, lerp(1.2, -0.4, t) + 0.3], 'GUTOM NA GUTOM', 'yellow', 0.24)); break; }
    case 'order': { diners(['jemil'], { expr: 'smile' }); P('boseng', { pos: [BX, 0.08, TZ - 0.75], yaw: 0, pose: f < 478 ? 'sit' : 'point', expr: f < 478 ? 'neutral' : 'grin', armR: f < 478 ? undefined : [-150, 0, 10] });
      add(pill('o', f, 480, 526, [BX, 2.4, TZ - 0.75], 'ISANG ULAM AT KANIN!', 'white', 0.28)); break; }
    case 'wait': { diners(['jemil']); P('boseng', { pos: [BX, 0.08, TZ - 0.75], yaw: 0, pose: 'think', expr: f < 633 ? 'neutral' : f < 671 ? 'worried' : 'angry' }); ninyaAt({ pose: 'hold', expr: 'smile' }); steam();
      const lbl = f < 633 ? '1 MINUTO…' : f < 671 ? '2 MINUTO…' : '5 MINUTO!'; add(pill('c' + lbl, f, f < 633 ? 598 : f < 671 ? 633 : 671, 713, [BX, 2.4, TZ - 0.75], lbl, f >= 671 ? 'red' : 'white', 0.3)); break; }
    case 'sigaw': { diners(['jemil', 'mae'], { expr: f > 770 ? 'shock' : 'smile' }); P('boseng', { pos: [BX, 0, TZ - 0.75], yaw: 0, pose: f < 760 ? 'idle' : 'point', expr: 'angry', armR: f < 760 ? undefined : [-90, 0, 40], lean: f > 760 ? -6 : 0 });
      add(shout('h', f, 762, 840, [BX, 2.75, TZ - 0.75], 'HOOOY! WALANG KANIN, BOSEEENG!', '#ffe066', 0.42)); add(burst('b', f, 772, [BX, 1.9, TZ - 0.4], 0.9, '#ffffff', 12)); break; }
    case 'tahimik': { diners(['roger'], { expr: 'shock' }); P('boseng', { pos: [BX, 0, TZ - 0.75], yaw: 0, pose: 'idle', expr: 'angry' }); ninyaAt({ expr: 'shock' });
      P('roger', { pos: [SEAT.roger[0], 0.08, SEAT.roger[1]], yaw: 0, pose: 'sit', expr: f < 905 ? 'shock' : 'dizzy' });
      if (f >= 905 && f < 940) { const t = win(f, 905, 935); H.spoon.visible = true; H.spoon.position.set(-1.0, lerp(1.2, 0.83, easeIn(t)), TZ - 0.4); H.spoon.rotation.z = t * 6; }
      add(pill('t', f, 845, 904, [0, 3.0, -2], 'TAHIMIK…', 'white', 0.36)); add(pill('k', f, 920, 997, [-1.0, 2.2, TZ - 0.75], 'NAHULOG ANG KUTSARA!', 'red', 0.22)); break; }
    case 'dennis': { diners(['dennis', 'jemil'], { expr: 'shock' }); const off = f >= 1030;
      P(off ? 'dennisNo' : 'dennis', { pos: [SEAT.dennis[0], 0.08, SEAT.dennis[1]], yaw: 0, pose: off ? 'sit' : 'think', expr: off ? 'wow' : 'neutral' });
      add(pill('d', f, 1000, 1056, [SEAT.dennis[0], 2.2, SEAT.dennis[1]], 'TINANGGAL ANG SHADES!', 'purple', 0.22)); break; }
    case 'ninya': { const grab = f >= 1127; ninyaAt({ pose: grab ? 'point' : 'idle', expr: 'angry', armR: grab ? [-150, 0, 10] : undefined });
      if (grab) { H.ladle.visible = true; H.ladle.position.set(PX + 0.85, 2.15, PZ + 0.5); }
      add(pill('h', f, 1060, 1126, [PX + 0.6, 2.55, PZ + 0.4], 'HINDI NAGPATALO!', 'red', 0.28)); break; }
    case 'paghulat': { ninyaAt({ pose: 'point', expr: 'angry', armR: [-150, 0, 10] }); H.ladle.visible = true; H.ladle.position.set(PX + 0.85, 2.15, PZ + 0.5);
      add(shout('p', f, 1192, 1243, [PX + 0.6, 2.75, PZ + 0.4], 'PAGHULAT, BOSEEENG!', '#ff8a7a', 0.42)); add(burst('b', f, 1205, [PX + 0.6, 1.9, PZ + 0.7], 0.9, '#ffffff', 12)); break; }
    case 'titigan': { P('boseng', { pos: [0.55, 0, -1.6], yaw: -80, pose: 'idle', expr: 'angry', lean: -4 }); ninyaAt({ pos: [-0.75, 0, -1.6], yaw: 80, expr: 'angry' });
      add(fx('bolt', [-0.1, 1.75, -1.4], 0.5 + 0.05 * Math.sin(f * 0.8), 'bolt' + (f % 4 < 2 ? 1 : 0), drawBolt, { order: 8 }));
      add(pill('g', f, 1290, 1330, [-0.1, 2.6, -1.6], 'GALIT NA GALIT!', 'red', 0.3)); break; }
    case 'ding': { ninyaAt({ pose: 'hold', expr: f < 1356 ? 'angry' : 'wow' }); steam(); add(burst('d', f, 1356, [PX, 1.3, PZ + 0.2], 0.7, '#fff3b0', 12));
      add(shout('ding', f, 1356, 1400, [PX, 1.9, PZ], 'DING!', '#ffffff', 0.4)); add(pill('l', f, 1400, 1434, [PX, 1.9, PZ], 'LUTO NA!', 'green', 0.3)); break; }
    case 'bigay': { diners(['jemil'], { expr: 'smile' }); P('boseng', { pos: [BX, 0.08, TZ - 0.75], yaw: 0, pose: 'sit', expr: 'neutral' }); ninyaAt({ pos: [BX - 0.9, 0, TZ - 0.2], yaw: 60, pose: 'hold', expr: 'smile' });
      H.bplate.visible = true; H.bplate.position.set(lerp(BX - 0.6, BX, ss(win(f, 1440, 1480))), 0.83, TZ - 0.25);
      add(pill('t', f, 1496, 1579, [BX, 0.4, TZ + 0.2], 'MAY TUTONG PA!', 'yellow', 0.26)); break; }
    case 'subo': { P('boseng', { pos: [BX, 0.08, TZ - 0.75], yaw: 0, pose: f < 1600 ? 'hold' : 'sit', expr: f < 1580 ? 'happy' : f < 1632 ? 'neutral' : 'cry' }); H.bplate.visible = true; H.bplate.position.set(BX, 0.83, TZ - 0.25);
      add(pill('n', f, 1680, 1759, [BX, 2.3, TZ - 0.75], 'PARANG LUTO NI NANAY…', 'blue', 0.24)); break; }
    case 'yakap': { P('boseng', { pos: [BX - 0.05, 0, TZ - 0.2], yaw: -60, pose: 'hold', expr: 'cry' }); ninyaAt({ pos: [BX - 0.75, 0, TZ - 0.2], yaw: 60, pose: 'hold', expr: 'happy' });
      for (const a of [1764, 1780, 1796]) add(heart('h' + a, f, a, [BX - 0.4, 2.2, TZ], 0.28)); add(pill('b', f, 1810, 1837, [BX - 0.4, 2.6, TZ - 0.2], 'BATI NA!', 'green', 0.32)); break; }
    case 'name': { P('boseng', { pos: [BX, 0, TZ + 0.6], yaw: 0, pose: f < 1971 ? 'shrug' : 'cheer', expr: f < 1971 ? 'neutral' : 'laugh' });
      add(pill('q', f, 1840, 1960, [BX, 2.55, TZ + 0.6], 'ANO PANGALAN MO?', 'white', 0.28)); add(pill('n', f, 1971, 1999, [BX, 2.55, TZ + 0.6], 'BOSENG!', 'yellow', 0.42)); add(confetti('cf', f, 1971, 1999, [BX, 2.2, TZ + 0.6], 3)); break; }
    case 'araw': { diners([], { expr: 'laugh' }); P('boseng', { pos: [BX + 0.8, 0.08, TZ - 0.75], yaw: 0, pose: 'sit', expr: 'laugh' }); ninyaAt({ pos: [PX + 0.4, 0, PZ + 0.4], pose: 'hold', expr: 'happy' }); steam();
      add(pill('a', f, 2010, 2142, [0.6, 2.9, -2], 'ARAW-ARAW NA SI BOSENG', 'yellow', 0.32)); break; }
    case 'late': { diners([], { pose: 'point', expr: 'laugh' }); P('boseng', { pos: [BX + 0.8, 0, TZ - 0.75], yaw: 0, pose: f < 2240 ? 'idle' : 'facepalm', expr: 'laugh' }); ninyaAt({ pos: [PX + 0.4, 0, PZ + 0.4], pose: 'hold', expr: 'laugh' }); steam();
      add(pill('l', f, 2145, 2239, [0.6, 2.9, -2], 'LATE ANG KANIN…', 'white', 0.32)); add(shout('p', f, 2241, 2289, [0.4, 3.0, -2], 'PAGHULAT, BOSENG!', '#ffe066', 0.42)); break; }
    case 'outro': { diners([], { expr: 'laugh' }); P('dams', { pos: [0, 0, -0.4], yaw: 0, pose: f < 2296 ? 'cheer' : 'point', expr: 'grin', armR: f < 2296 ? undefined : [-80, 0, 5] });
      add(shout('q', f, 2292, TOTAL, [0, 2.6, -0.4], "ANONG MERON SA LUGAR N'YO?", '#ffffff', 0.34)); break; }
    case 'thumb': { P('boseng', { pos: [0.5, 0, -1.6], yaw: -70, pose: 'point', expr: 'angry', armR: [-90, 0, 40], blink: false }); ninyaAt({ pos: [-0.7, 0, -1.6], yaw: 70, pose: 'point', expr: 'angry', armR: [-150, 0, 10] });
      add(fx('bolt', [-0.1, 1.75, -1.4], 0.55, 'bolt', drawBolt, { order: 8 })); break; }
  }
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.4 };
};
