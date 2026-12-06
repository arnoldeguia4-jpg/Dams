// LUGAR: "Roger Esmiringer" — a barangay superhero who flies to outer space, and every time he lands he lends Mang Jhano ₱1,000.
// Climax: a meteor; Roger is "low batt" because his power is Jhano's ice cream; Jhano finally pays — a whole cart of ice cream; the meteor
// becomes an ice-candy rain. Button: Jhano asks for another ₱1,000 and Roger flies off for good — every shooting star is Roger escaping. TOTAL 2412.
import { THREE, scene, ss, easeOut, easeIn, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, soft } from './blocky.js';
import { ground, road, street, store, tree, lamp, rb, sign } from './props.js';
import { pill, shout, burst, puff, dizzy, moneyRain, confetti, glowCard, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2412;
export const FLASHES = [[198, 204], [268, 274], [920, 926], [1760, 1764], [2168, 2174]];
export const MUSIC_STOP = 1154;
const SX = 400;                 // outer space set
const CX = 3.0, CZ = -2.6;      // Jhano's ice cream cart on the street

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, at: o.at || [0, 1, -1], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const mc = (x, z, a, b, o = {}) => [k(a, [x + (o.dx ?? 0.4), o.y ?? 1.75, z + (o.d ?? 4.8)], [x, o.ly ?? 1.45, z], 42), k(b, [x + (o.dx2 ?? 0.15), o.y ?? 1.75, z + (o.d ?? 4.8) - (o.push ?? 0.7)], [x, o.ly ?? 1.5, z], 42)];
export const SHOTS = [
  S('open', 0, 100, 'lugar', [k(0, [0.8, 2.4, 10], [0, 2.0, -2], 46), k(100, [0.4, 1.6, 7.6], [0, 5.0, -2], 50)]),
  S('name', 101, 199, 'lugar', [k(101, [0.3, 3.4, 3.6], [0, 3.4, -1], 42), k(199, [0.2, 3.6, 3.0], [0, 3.6, -1], 42)], { dof: D([0, 3.4, -1]) }),
  S('space', 200, 270, 'lugarNight', [k(200, [SX + 0.6, 1.8, 6], [SX, 2.0, -2], 46), k(270, [SX + 0.2, 1.6, 4.6], [SX, 2.4, -2], 46)], { at: [SX, 1, 0] }),
  S('power', 271, 392, 'lugar', [k(271, [CX - 1.0, 2.2, CZ + 7.0], [CX - 0.8, 2.6, CZ], 46), k(392, [CX - 0.8, 1.8, CZ + 5.6], [CX - 0.8, 1.4, CZ], 44)], { at: [CX, 1, CZ] }),
  S('utang', 393, 565, 'lugar', mc(CX - 0.6, CZ + 0.6, 393, 565, { d: 5.0 }), { at: [CX, 1, CZ], dof: D([CX - 0.6, 1.4, CZ]) }),
  S('counter', 566, 674, 'lugar', mc(CX, CZ + 0.6, 566, 674, { d: 4.6, push: 0.5, dx: -0.2 }), { at: [CX, 1, CZ] }),
  S('dennis', 675, 783, 'lugar', mc(-1.5, -1, 675, 783, { d: 4.4 }), { dof: D([-1.5, 1.4, -1]) }),
  S('icecream', 784, 921, 'lugar', mc(CX - 0.6, CZ + 0.6, 784, 921, { d: 4.6 }), { at: [CX, 1, CZ], dof: D([CX - 0.6, 1.4, CZ]) }),
  S('meteor', 922, 1068, 'lugarNight', [k(922, [0.4, 1.6, 8], [0, 3.5, -10], 48), k(1068, [0.3, 1.5, 6.6], [0, 3.0, -10], 48)], { kicks: [[1030, 0.03]] }),
  S('fall', 1069, 1153, 'lugarNight', [k(1069, [0.6, 2.4, 6.0], [0, 3.4, -1], 46), k(1153, [0.4, 1.4, 4.6], [0, 0.8, -1], 44)], { kicks: [[1130, 0.07]] }),
  S('lowbatt', 1154, 1276, 'lugarNight', [k(1154, [0.6, 1.6, 3.6], [0, 1.0, -1], 42), k(1276, [0.4, 1.5, 3.0], [0, 1.0, -1], 42)], { dof: D([0, 0.5, -1]) }),
  S('ubos', 1277, 1337, 'lugarNight', mc(CX, CZ + 0.6, 1277, 1337, { d: 4.4, dx: -0.3 }), { at: [CX, 1, CZ] }),
  S('sigaw', 1338, 1438, 'lugarNight', [k(1338, [1.0, 2.0, 5.8], [1.0, 1.3, -1.6], 46), k(1438, [1.0, 2.0, 5.0], [1.0, 1.3, -1.6], 46)], { kicks: [[1340, 0.04], [1395, 0.04]] }),
  S('bayad', 1439, 1622, 'lugarNight', [k(1439, [1.0, 2.0, 5.6], [1.2, 1.1, -1.4], 44), k(1622, [0.8, 1.9, 4.8], [1.0, 1.1, -1.4], 44)]),
  S('kain', 1623, 1706, 'lugarNight', mc(0, -1, 1623, 1706, { d: 4.0, push: 0.5 }), { kicks: [[1680, 0.05]], dof: D([0, 1.4, -1]) }),
  S('suntok', 1707, 1822, 'lugarNight', [k(1707, [0.4, 1.4, 6.0], [0, 4.0, -6], 48), k(1822, [0.3, 1.4, 6.0], [0, 9.0, -10], 52, { ease: ss })], { kicks: [[1760, 0.1], [1768, 0.06]] }),
  S('ulan', 1823, 1925, 'lugarNight', [k(1823, [0.4, 2.6, 8.0], [0, 2.0, -2], 46), k(1925, [0.3, 2.2, 6.6], [0, 1.8, -2], 46)]),
  S('pautang', 1926, 2089, 'lugarNight', [k(1926, [CX - 0.2, 1.8, CZ + 5.2], [CX - 0.6, 1.5, CZ], 44), k(2089, [CX - 0.4, 1.75, CZ + 4.2], [CX - 0.6, 1.5, CZ], 44)], { at: [CX, 1, CZ] }),
  S('alis', 2090, 2169, 'lugarNight', [k(2090, [CX - 0.4, 1.6, CZ + 5.0], [CX - 0.6, 2.4, CZ], 46), k(2169, [CX - 0.4, 1.4, CZ + 5.0], [CX - 0.6, 6.5, CZ - 4], 50, { ease: ss })], { at: [CX, 1, CZ] }),
  S('star', 2170, 2320, 'lugarNight', [k(2170, [0.4, 1.4, 6.0], [0, 5, -12], 50), k(2320, [0.3, 1.3, 5.2], [0, 5.5, -12], 50)]),
  S('outro', 2321, TOTAL - 1, 'lugarNight', [k(2321, [0.2, 1.75, 3.8], [0, 1.5, -1], 42), k(TOTAL, [0.15, 1.75, 3.2], [0, 1.55, -1], 42)]),
  S('thumb', 9000, 9000, 'lugarNight', [k(9000, [0.3, 2.4, 5.4], [0, 2.8, -1.5], 46)]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- props / fx ----------------
const mk = (fn) => { const g = new THREE.Group(); scene.add(g); fn(g); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; };
const cart = (g) => { rb(1.3, 0.8, 0.7, '#f4f8ff', { y: 0.75, parent: g, r: 0.06 }); rb(1.36, 0.1, 0.76, '#3f7ad9', { y: 1.18, parent: g, r: 0.03 }); rb(0.6, 0.2, 0.02, '#e88aa8', { y: 0.8, z: 0.36, parent: g, r: 0.03 });
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 18), soft('#2a2a30')); w.rotation.x = Math.PI / 2; w.position.set(sx * 0.45, 0.22, 0.38); g.add(w); }
  rb(0.05, 1.6, 0.05, '#8a8a94', { x: 0.6, y: 1.9, parent: g }); const um = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.35, 8), soft('#e2453c')); um.position.set(0.6, 2.75, 0); g.add(um);
  g.userData.stock = []; for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), soft(['#f4c8dc', '#fff2c0', '#c8a070'][i % 3])); c.position.set(-0.45 + (i % 3) * 0.3, 1.3, -0.15 + Math.floor(i / 3) * 0.25); g.add(c); g.userData.stock.push(c); } };
const cone = (g) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 10), soft('#d9a05a')); c.rotation.x = Math.PI; c.position.y = -0.1; g.add(c); const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), soft('#f4c8dc')); s.position.y = 0.02; g.add(s); };
const bill = (g) => { rb(0.34, 0.16, 0.01, '#4fb05a', { parent: g, r: 0.005 }); };
const notebook = (g) => { rb(0.34, 0.44, 0.04, '#c2453c', { parent: g, r: 0.02 }); rb(0.3, 0.4, 0.01, '#f4f1ea', { z: 0.022, parent: g, r: 0.005 }); for (let i = 0; i < 7; i++) rb(0.24, 0.012, 0.004, '#3a3a44', { y: 0.15 - i * 0.045, z: 0.028, parent: g, r: 0.002 }); };
const drawMeteor = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  const gr = g.createLinearGradient(420, 90, 200, 300); gr.addColorStop(0, 'rgba(255,200,80,0)'); gr.addColorStop(1, 'rgba(255,140,40,0.9)'); g.fillStyle = gr; g.beginPath(); g.moveTo(470, 40); g.lineTo(190, 250); g.lineTo(260, 330); g.closePath(); g.fill();
  g.fillStyle = '#ffb030'; g.beginPath(); g.arc(210, 300, 120 + 8 * Math.sin(t * 20), 0, 7); g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1;
  g.fillStyle = '#6a5a50'; g.strokeStyle = '#1e1a24'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 92 + (i % 3) * 10; g.lineTo(210 + Math.cos(a) * r, 300 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#4a3e38'; for (const [x, y, r] of [[180, 280, 20], [240, 330, 14], [230, 260, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); };
const meteor = (f, pos, h) => fx('met', pos, h, 'mt' + (f % 4), (g) => drawMeteor(g, f * 0.05), { order: 4 });
const drawIceRain = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 1024, s / 1024);
  for (let i = 0; i < 70; i++) { const x = (i * 137.3) % 1024, y = ((i * 71.7) % 1024 + t * 900) % 1150 - 80, r = (i * 0.7) % 6.3 + t * 2;
    g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = ['#ff8ab8', '#8ad0ff', '#ffe066', '#9af09a', '#c8a0ff'][i % 5]; g.strokeStyle = '#1e1a24'; g.lineWidth = 4; g.beginPath(); g.roundRect(-14, -30, 28, 46, 10); g.fill(); g.stroke(); g.fillStyle = '#e9d2a0'; g.fillRect(-4, 16, 8, 22); g.strokeRect(-4, 16, 8, 22); g.restore(); }
  g.restore(); };
const iceRain = (f, a, pos, h) => (f < a ? null : fx('ir', pos, h, 'ir' + Math.floor((f - a) / 2), (g) => drawIceRain(g, (f - a) / 60), { res: [1024, 1024], order: 6 }));
const drawStreak = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); const gr = g.createLinearGradient(40, 470, 440, 70); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,250,200,1)'); g.strokeStyle = gr; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 470); g.lineTo(440, 70); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(440, 70, 18, 0, 7); g.fill(); g.restore(); };
const drawStars = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 1024, s / 1024); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,240,${0.4 + (i % 5) * 0.12})`; g.beginPath(); g.arc((i * 151.3) % 1024, (i * 97.1) % 1024, 1.5 + (i % 4), 0, 7); g.fill(); } g.restore(); };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground(); road({ len: 260, alongX: true, z: 2.2 }); street({ z: -9, x0: -40, x1: 40, seed: 6 }); street({ z: 13, face: -1, seed: 4 });
  for (const x of [-8, 8, -16, 16]) tree({ x, z: -5.6 }); lamp({ x: -5, z: -5.2 }); lamp({ x: 7, z: -5.2 });
  H.cart = mk(cart); H.cart.position.set(CX, 0, CZ);
  // outer space: a black box with stars, a ringed planet and the Earth below
  const SP = new THREE.Group(); SP.position.set(SX, 0, 0); scene.add(SP);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: '#080a1e', side: THREE.BackSide, fog: false })); sky.position.y = 2; SP.add(sky);
  const pl = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), new THREE.MeshBasicMaterial({ color: '#e0a060', fog: false })); pl.position.set(-6, 6, -18); SP.add(pl);
  const rg = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.25, 6, 40), new THREE.MeshBasicMaterial({ color: '#f4d8a0', fog: false })); rg.position.copy(pl.position); rg.rotation.x = 1.2; SP.add(rg);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 20), new THREE.MeshBasicMaterial({ color: '#3f8fd9', fog: false })); earth.position.set(4, -8, -14); SP.add(earth);
  const land = new THREE.Mesh(new THREE.SphereGeometry(9.05, 16, 10, 0, 1.6, 0.6, 1.2), new THREE.MeshBasicMaterial({ color: '#4fb05a', fog: false })); land.position.copy(earth.position); SP.add(land);
  H.bill = mk(bill); H.cone = mk(cone); H.book = mk(notebook);
  // rigs: Roger Esmiringer gets a blue mask and a red cape
  R.roger = makeBlocky({ ...CAST.roger, hat: 'headband', bandColor: '#2f6fd6' });
  const capeM = soft('#e2453c'); const cape = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.15, 0.04), capeM); cape.position.set(0, 0.18, -0.24); cape.rotation.x = 0.12; R.roger.body.add(cape); H.cape = cape;
  const em = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), soft('#f2c440')); em.position.set(0, 0.45, 0.205); R.roger.body.add(em);
  for (const n of ['dams', 'dennis', 'ninya', 'jhano', 'mae', 'jemil', 'kimay']) R[n] = makeBlocky(CAST[n === 'ninya' ? 'alingNinya' : n === 'jhano' ? 'mangJhano' : n]);
  return { H, R };
};

// ---------------- per frame ----------------
const FLY = [-20, 0, 170];   // superhero arm, straight up
export const frameAt = (f, H, R) => {
  const Sh = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const r in R) R[r].root.visible = false;
  H.bill.visible = false; H.cone.visible = false; H.book.visible = false;
  H.cape.rotation.x = 0.12 + 0.15 * Math.sin(f * 0.4);
  const empty = f >= 1277 && f < 1926; H.cart.userData.stock.forEach((m) => { m.visible = !empty; }); H.cart.visible = Sh.id !== 'space' && Sh.id !== 'star';
  const P = (rig, o) => pose(R[rig], f, o);
  const put = (h, pos, rx = 0, ry = 0, s = 1) => { H[h].visible = true; H[h].position.set(...pos); H[h].rotation.set(rx, ry, 0); H[h].scale.setScalar(s); };
  const fly = (x, y, z, o = {}) => P('roger', { pos: [x, y, z], yaw: o.yaw || 0, pose: 'idle', expr: o.expr || 'grin', armR: FLY, armL: o.armL || [0, 0, -20], lean: o.lean || 0 });
  const crowd = (o = {}) => { const row = [['ninya', -2.2], ['mae', -1.4], ['jemil', -0.6], ['dennis', 0.6], ['kimay', 1.4], ['dams', 2.2]]; for (const [n, x] of row) P(n, { pos: [x, 0, -2.4], yaw: 0, pose: o.pose || 'idle', t: f / 14, expr: o.expr || 'happy' }); };
  switch (Sh.id) {
    case 'open': { crowd({ pose: 'cheer', expr: 'wow' }); fly(0, lerp(0, 5.5, easeIn(win(f, 30, 100))), -1.2);
      add(pill('s', f, 20, 100, [0, 3.2, -2.4], 'MAY SUPERHERO!', 'yellow', 0.42)); break; }
    case 'name': { fly(0, 2.6 + 0.08 * Math.sin(f * 0.15), -1, { expr: 'grin' }); add(pill('n', f, 140, 199, [0, 5.0, -1], 'ROGER ESMIRINGER', 'red', 0.34)); break; }
    case 'space': { fx && add(fx('stars', [SX, 2, -20], 40, 'st', drawStars, { res: [1024, 1024], order: 0 })); fly(SX, 1.4 + 0.1 * Math.sin(f * 0.1), -1, { lean: 20, expr: 'laugh' });
      add(pill('k', f, 205, 270, [SX, 3.6, -1], 'KALAWAKAN!', 'purple', 0.36)); break; }
    case 'power': { const y = lerp(6, 0, ss(win(f, 300, 380))); if (y > 0.02) fly(CX - 1.4, y, CZ + 0.6); else P('roger', { pos: [CX - 1.4, 0, CZ + 0.6], yaw: 30, pose: 'idle', expr: 'grin' });
      P('jhano', { pos: [CX + 0.1, 0, CZ + 0.7], yaw: -30, pose: f < 380 ? 'idle' : 'wave', expr: 'happy' });
      add(pill('q', f, 275, 340, [CX - 0.8, 3.4, CZ], 'TUNAY NA KAPANGYARIHAN?', 'white', 0.3)); break; }
    case 'utang': { P('roger', { pos: [CX - 1.2, 0, CZ + 0.6], yaw: 30, pose: 'point', expr: 'grin', armR: [-80, 0, -10] }); P('jhano', { pos: [CX - 0.1, 0, CZ + 0.7], yaw: -30, pose: 'hold', expr: 'laugh' });
      if (f >= 420) put('bill', [CX - 0.65, 1.25, CZ + 1.1], 0, 0.3);
      add(pill('j', f, 400, 470, [CX - 0.1, 2.55, CZ + 0.7], 'MANG JHANO', 'white')); add(pill('p', f, 430, 565, [CX - 0.65, 0.5, CZ + 1.2], 'PAUTANG: ₱1,000', 'green', 0.3));
      add(pill('b', f, 478, 565, [CX - 0.1, 2.55, CZ + 0.7], 'BABAYARAN KITA PAGBALIK MO!', 'yellow', 0.24)); break; }
    case 'counter': { P('jhano', { pos: [CX - 0.2, 0, CZ + 0.7], yaw: 0, pose: 'cheer', expr: 'laugh' }); add(moneyRain('mr', f, 566, 674, [CX - 0.2, 1.9, CZ + 1.0], 2.6));
      const v = f < 593 ? '₱1,000' : f < 627 ? '₱10,000' : '₱100,000'; add(pill('c' + v, f, f < 593 ? 566 : f < 627 ? 593 : 627, 674, [CX - 0.2, 2.6, CZ + 0.7], 'UTANG: ' + v, 'red', 0.36)); break; }
    case 'dennis': { P('dennis', { pos: [-1.5, 0, -1], yaw: 10, pose: 'hold', expr: f < 740 ? 'talk' : 'shock' }); put('book', [-1.45, 1.12, -0.6], -0.25, 0.1, 1.0);
      add(pill('n', f, 678, 783, [-1.5, 2.55, -1], 'DENNIS CAPS', 'white')); add(pill('u', f, 740, 783, [-1.5, 0.45, -0.6], 'UBOS NA ANG NOTEBOOK!', 'red', 0.28)); break; }
    case 'icecream': { P('roger', { pos: [CX - 1.2, 0, CZ + 0.6], yaw: 30, pose: 'point', expr: f % 30 < 15 ? 'laugh' : 'love', armR: [-120, 0, -20] }); put('cone', [CX - 1.05, 1.75, CZ + 0.95], 0, 0, 1.6);
      P('jhano', { pos: [CX - 0.1, 0, CZ + 0.7], yaw: -30, pose: 'idle', expr: 'smile' }); add(pill('l', f, 900, 921, [CX - 1.2, 2.6, CZ + 0.6], 'LIBRE', 'green', 0.32)); break; }
    case 'meteor': { const t = ss(win(f, 922, 1068)); add(meteor(f, [lerp(3, 1.2, t), lerp(8.5, 6.5, t), -10], 3.5 + 2.5 * t));
      const row = [['ninya', -2.5], ['mae', -1.3], ['jemil', -0.3], ['dennis', 0.8], ['kimay', 1.8], ['dams', 2.8]]; for (const [n, x] of row) P(n, { pos: [x + (f >= 1028 ? (f - 1028) * 0.05 * (x < 0 ? -1 : 1) : 0), 0, -2.4], yaw: f >= 1028 ? (x < 0 ? -90 : 90) : 0, pose: f >= 1028 ? 'run' : 'idle', t: f / 12, expr: f >= 1000 ? 'shock' : 'worried' });
      add(pill('m', f, 960, 1068, [0, 4.0, -2.4], 'BULALAKAW!', 'red', 0.42)); break; }
    case 'fall': { const up = f < 1110, y = up ? lerp(0, 4.5, ss(win(f, 1069, 1105))) : Math.max(0, 4.5 - 9.8 * ((f - 1110) / 30) ** 2);
      if (y > 0.05) fly(0, y, -1, { expr: up ? 'angry' : 'shock' }); else P('roger', { pos: [0, 0, -1], yaw: 0, pose: 'fall', t: 1, expr: 'dizzy' });
      if (!up && y <= 0.05) add(dizzy('dz', f, 1130, 1153, [0, 0.9, -0.6], 0.6)); add(puff('pf', f, 1130, [0, 0.4, -0.6], 1.2, 18)); break; }
    case 'lowbatt': { P('roger', { pos: [0, 0.05, -1], yaw: 0, pose: 'sit', expr: f < 1225 ? 'dizzy' : 'sad' }); add(dizzy('dz', f, 1154, 1220, [0, 1.75, -0.9], 0.5));
      add(pill('lb', f, 1156, 1276, [0, 2.3, -1], 'LOW BATT', 'red', 0.34)); add(pill('ic', f, 1228, 1276, [0, 0.35, -0.4], 'ICE CREAM PALA ANG LAKAS!', 'yellow', 0.2)); break; }
    case 'ubos': { P('jhano', { pos: [CX - 0.2, 0, CZ + 0.7], yaw: 0, pose: 'shrug', expr: 'worried' }); add(pill('u', f, 1290, 1337, [CX - 0.2, 2.55, CZ + 0.7], 'UBOS NA ANG PANINDA!', 'red', 0.3)); break; }
    case 'sigaw': { const row = [['ninya', -0.6, -1.2], ['mae', 0.0, -0.7], ['jemil', 0.4, -1.6], ['dennis', -0.2, -2.1], ['kimay', -1.0, -1.9]]; for (const [n, x, z] of row) P(n, { pos: [x, 0, z], yaw: 70, pose: 'point', expr: 'angry' });
      P('jhano', { pos: [CX - 0.4, 0, CZ + 0.9], yaw: -70, pose: 'idle', expr: 'worried' }); add(pill('b', f, 1393, 1438, [0.6, 2.7, -1.4], 'BAYARAN MO NA SIYA!', 'red', 0.34)); add(shout('j', f, 1340, 1392, [0.6, 2.9, -1.4], 'JHANO!', '#ffe066', 0.5)); break; }
    case 'bayad': { const t = ss(win(f, 1560, 1615)); H.cart.position.set(lerp(CX, 1.2, t), 0, lerp(CZ, -1.2, t));
      P('jhano', { pos: [lerp(CX + 0.9, 2.1, t), 0, lerp(CZ, -1.2, t)], yaw: -90, pose: 'hold', expr: f < 1534 ? 'sad' : 'grin', lean: 10 });
      P('roger', { pos: [0, 0, -1.2], yaw: 40, pose: 'idle', expr: f < 1590 ? 'sad' : 'wow' });
      add(pill('h', f, 1536, 1561, [1.2, 2.7, -1.4], 'HINDI PERA…', 'white', 0.3)); add(pill('k', f, 1564, 1622, [1.2, 2.7, -1.4], 'ISANG KARITON NG ICE CREAM!', 'yellow', 0.28)); break; }
    case 'kain': { H.cart.position.set(1.2, 0, -1.2); P('roger', { pos: [0, 0, -1], yaw: 25, pose: 'hold', expr: f < 1674 ? 'love' : 'laugh' }); H.cart.userData.stock.forEach((m) => { m.visible = f < 1650; });
      add(glowCard('pw', [0, 1.4, -1.4], 3.0, 0.6 * win(f, 1670, 1700), '255,230,120', 2)); add(burst('pb', f, 1676, [0, 1.6, -0.8], 1.6, '#fff3b0', 16)); add(pill('s', f, 1676, 1706, [0, 2.6, -1], 'ISANG SUBO!', 'green', 0.34)); break; }
    case 'suntok': { const t = ss(win(f, 1707, 1755)); fly(0, lerp(1, 7.5, t), lerp(-1, -6, t), { expr: 'angry', armL: f >= 1755 ? [-90, 0, 10] : [0, 0, -20] });
      if (f < 1762) add(meteor(f, [0.5, 9, -9], 5)); add(burst('ex', f, 1760, [0.3, 8.8, -8.8], 4, '#ffb070', 18)); add(burst('ex2', f, 1764, [0.3, 8.8, -8.8], 3, '#ffe066', 14));
      add(pill('p', f, 1740, 1822, [0, 5.2, -5], 'SUNTOK!', 'red', 0.5)); break; }
    case 'ulan': { crowd({ pose: 'cheer', expr: 'laugh' }); add(iceRain(f, 1823, [0, 2.4, -1.2], 6)); add(confetti('cf', f, 1876, 1925, [0, 2.4, -1.2], 5));
      add(pill('l', f, 1878, 1925, [0, 3.6, -2.4], 'LIGTAS ANG LUGAR NAMIN!', 'green', 0.36)); break; }
    case 'pautang': { const land = lerp(4, 0, ss(win(f, 1926, 1960))); if (land > 0.02) fly(CX - 1.2, land, CZ + 0.6); else P('roger', { pos: [CX - 1.2, 0, CZ + 0.6], yaw: 30, pose: 'idle', expr: f < 2032 ? 'grin' : 'shock' });
      P('jhano', { pos: [CX - 0.1, 0, CZ + 0.7], yaw: -30, pose: f < 2032 ? 'wave' : 'hold', expr: f < 2032 ? 'happy' : 'grin' });
      add(pill('p', f, 2034, 2089, [CX - 0.1, 2.55, CZ + 0.7], 'PAUTANG ULIT, ISANG LIBO…', 'yellow', 0.26)); break; }
    case 'alis': { fly(CX - 1.2, lerp(0, 14, easeIn(win(f, 2092, 2150))), lerp(CZ + 0.6, CZ - 4, win(f, 2092, 2150)), { expr: 'shock' });
      P('jhano', { pos: [CX - 0.1, 0, CZ + 0.7], yaw: -30, pose: 'shrug', expr: 'worried' }); add(pill('h', f, 2138, 2169, [CX - 0.4, 3.6, CZ], 'HINDI NA BUMALIK', 'red', 0.3)); break; }
    case 'star': { add(fx('stars', [0, 8, -30], 40, 'st', drawStars, { res: [1024, 1024], order: 0 }));
      const t = win(f, 2180, 2260); if (t > 0 && t < 1) add(fx('streak', [lerp(-2.5, 2.5, t), lerp(5.2, 7.2, t), -5], 2.6, 'sk', drawStreak, { order: 3 }));
      crowd({ pose: 'point', expr: 'laugh' }); add(pill('s', f, 2236, 2320, [0, 3.4, -2.4], "SI ROGER 'YAN!", 'yellow', 0.4)); add(pill('t', f, 2276, 2320, [0, 2.8, -2.4], 'TUMATAKAS KAY JHANO', 'red', 0.3)); break; }
    case 'outro': { P('dams', { pos: [0, 0, -1], yaw: 0, pose: f < 2340 ? 'cheer' : 'point', expr: 'grin', armR: f < 2340 ? undefined : [-80, 0, 5] });
      add(shout('q', f, 2324, TOTAL, [0, 2.6, -1], "ANONG MERON SA LUGAR N'YO?", '#ffffff', 0.34)); break; }
    case 'thumb': { fly(0, 2.2, -1.5, { expr: 'angry', armL: [-90, 0, 10] }); add(meteor(9000, [0.9, 4.6, -3.5], 2.4)); P('jhano', { pos: [CX - 1.4, 0, CZ + 1.2], yaw: -30, pose: 'hold', expr: 'grin' });
      add(pill('p', 9000, 8990, 9010, [CX - 1.4, 2.5, CZ + 1.2], '₱1,000', 'green', 0.4)); break; }
  }
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.5 };
};
