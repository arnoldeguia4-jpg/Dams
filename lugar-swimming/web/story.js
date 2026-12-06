// LUGAR: "Swimming sa Birthday ni Roger" — big swimming plans for Roger's birthday never happen; everyone just meets at Roger's house, each
// bringing something (chismis, ice cream, kapogian, a salbabida with no water, alak, pulutan). Twist: Roger's wish already came true —
// "Kompleto tayo." TOTAL 2342.
import { THREE, scene, ss, easeOut, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, soft } from './blocky.js';
import { ground, road, street, tree, lamp, house, room, table, sign, rb } from './props.js';
import { pill, shout, burst, puff, confetti, glowCard, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2342;
export const FLASHES = [[526, 532], [814, 820], [1602, 1608]];
export const MUSIC_STOP = 1482;
const IX = 120;                 // Roger's sala (interior)
const RX = 30;                  // Roger's house on the street
const Z = -1.2;                 // acting line inside the sala

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, at: o.at || [0, 1, -1], span: o.span || 14, cam, kicks: o.kicks, dof: o.dof || N0 });
const mc = (x, z, a, b, o = {}) => [k(a, [x + (o.dx ?? 0.4), o.y ?? 1.75, z + (o.d ?? 4.8)], [x, o.ly ?? 1.45, z], 42), k(b, [x + (o.dx2 ?? 0.15), o.y ?? 1.75, z + (o.d ?? 4.8) - (o.push ?? 0.7)], [x, o.ly ?? 1.5, z], 42)];
const sala = (a, b, o = {}) => [k(a, [IX + (o.x ?? 0.3), o.y ?? 2.2, Z + (o.d ?? 6.4)], [IX + (o.lx ?? 0), 1.3, Z], 44), k(b, [IX + (o.x2 ?? 0.1), o.y ?? 2.1, Z + (o.d ?? 6.4) - (o.push ?? 0.8)], [IX + (o.lx ?? 0), 1.35, Z], 44)];
export const SHOTS = [
  S('open', 0, 111, 'lugar', [k(0, [0.8, 3.4, 11], [0, 1.4, -2], 46), k(111, [0.4, 2.2, 6.6], [0, 1.4, -2], 44)]),
  S('plan', 112, 324, 'lugar', mc(0, -1, 112, 324, { d: 5.6, push: 0.8 }), { dof: D([0, 1.4, -1]) }),
  S('kompleto', 325, 361, 'lugar', mc(0, -1, 325, 361, { d: 4.2, push: 0.3, ly: 1.55 }), { dof: D([0, 1.55, -1]) }),
  S('plans', 362, 527, 'lugar', mc(0, -1, 362, 527, { d: 6.4, push: 0.6, y: 2.0 })),
  S('bday', 528, 815, 'lugarDusk', mc(0, -1, 528, 815, { d: 6.4, push: 0.6, y: 2.0 }), { kicks: [[590, 0.03]] }),
  S('bahay', 816, 900, 'lugarDusk', [k(816, [RX + 1.6, 2.4, 8.6], [RX, 1.8, -4], 44), k(900, [RX + 0.6, 2.6, 5.6], [RX, 2.6, -5.6], 44)], { at: [RX, 1, -3] }),
  S('dala', 901, 951, 'lugarNight', sala(901, 951, { d: 7.2 }), { at: [IX, 1, Z] }),
  S('ninya', 952, 1033, 'lugarNight', mc(IX - 1.6, Z, 952, 1033), { at: [IX, 1, Z], dof: D([IX - 1.6, 1.4, Z]) }),
  S('jhano', 1034, 1086, 'lugarNight', mc(IX + 1.6, Z, 1034, 1086, { dx: -0.4, dx2: -0.1 }), { at: [IX, 1, Z], dof: D([IX + 1.6, 1.3, Z]) }),
  S('dennis', 1087, 1161, 'lugarNight', mc(IX - 0.6, Z, 1087, 1161, { d: 4.4 }), { at: [IX, 1, Z], dof: D([IX - 0.6, 1.5, Z]) }),
  S('mae', 1162, 1311, 'lugarNight', mc(IX + 0.5, Z, 1162, 1311, { d: 5.6, push: 0.8 }), { at: [IX, 1, Z], dof: D([IX + 0.5, 1.3, Z]) }),
  S('alak', 1312, 1361, 'lugarNight', mc(IX - 1.0, Z, 1312, 1361, { d: 4.4 }), { at: [IX, 1, Z], dof: D([IX - 1.0, 1.4, Z]) }),
  S('roger', 1362, 1481, 'lugarNight', mc(IX + 0.2, Z, 1362, 1481, { d: 4.6 }), { at: [IX, 1, Z], dof: D([IX + 0.2, 1.4, Z]) }),
  S('sayang', 1482, 1603, 'lugarNight', mc(IX - 2.4, Z + 0.6, 1482, 1603, { d: 4.2, push: 0.5 }), { at: [IX, 1, Z], dof: D([IX - 2.4, 1.5, Z + 0.6]) }),
  S('paligid', 1604, 1791, 'lugarNight', sala(1604, 1791, { d: 8.0, push: 1.2, y: 2.4 }), { at: [IX, 1, Z] }),
  S('kandila', 1792, 1911, 'lugarNight', [k(1792, [IX + 0.3, 1.8, Z + 4.4], [IX, 1.2, Z], 42), k(1911, [IX + 0.2, 1.7, Z + 3.6], [IX, 1.2, Z], 42)], { at: [IX, 1, Z], dof: D([IX, 1.2, Z]) }),
  S('wish', 1912, 2010, 'lugarNight', mc(IX, Z - 0.4, 1912, 2010, { d: 3.6, push: 0.4, ly: 1.6 }), { at: [IX, 1, Z], dof: D([IX, 1.6, Z - 0.4]) }),
  S('tropa', 2011, 2252, 'lugarNight', sala(2011, 2252, { d: 7.4, push: 1.0, y: 2.2 }), { at: [IX, 1, Z] }),
  S('outro', 2253, TOTAL - 1, 'lugarNight', [k(2253, [IX + 0.2, 1.75, Z + 4.4], [IX, 1.5, Z + 0.4], 42), k(TOTAL, [IX + 0.15, 1.75, Z + 3.8], [IX, 1.55, Z + 0.4], 42)], { at: [IX, 1, Z] }),
  S('thumb', 9000, 9000, 'lugarNight', [k(9000, [IX + 0.2, 1.9, Z + 5.2], [IX, 1.4, Z], 44)], { at: [IX, 1, Z] }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- props / fx ----------------
const mk = (fn) => { const g = new THREE.Group(); scene.add(g); fn(g); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; };
const bottle = (g) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.24, 14), soft('#3a6a2a')); b.position.y = 0.12; g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.05, 0.12, 12), soft('#3a6a2a')); n.position.y = 0.3; g.add(n); rb(0.11, 0.08, 0.02, '#f4e6c0', { y: 0.13, z: 0.062, parent: g, r: 0.01 }); };
const iceBox = (g) => { rb(0.62, 0.42, 0.42, '#f4f8ff', { y: 0.21, parent: g, r: 0.05 }); rb(0.66, 0.08, 0.46, '#3f7ad9', { y: 0.45, parent: g, r: 0.03 }); rb(0.3, 0.12, 0.02, '#e88aa8', { y: 0.24, z: 0.215, parent: g, r: 0.02 }); };
const plate = (g) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.03, 20), soft('#f4f1ea')); p.position.y = 0.015; g.add(p); for (let i = 0; i < 9; i++) rb(0.07, 0.05, 0.07, i % 2 ? '#8a4a1e' : '#b5652f', { x: Math.cos(i * 1.9) * 0.12, y: 0.06, z: Math.sin(i * 1.9) * 0.12, parent: g, r: 0.015 }); };
const ring = (g) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.16, 14, 28), soft('#ff8a3a')); t.rotation.x = Math.PI / 2; g.add(t); for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.165, 6, 8, Math.PI / 5), soft('#f4f1ea')); s.rotation.set(Math.PI / 2, 0, i * Math.PI / 2); g.add(s); } };
const cake = (g) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 24), soft('#f4c8dc')); c.position.y = 0.11; g.add(c); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.04, 24), soft('#ffffff')); t.position.y = 0.23; g.add(t);
  g.userData.flames = []; for (let i = 0; i < 5; i++) { const a = i * 1.26, x = Math.cos(a) * 0.17, z = Math.sin(a) * 0.17; rb(0.025, 0.12, 0.025, ['#3f7ad9', '#e2453c', '#f2c440', '#3fa060', '#7a5ac9'][i], { x, y: 0.31, z, parent: g, r: 0.005 }); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffb84a' })); fl.position.set(x, 0.4, z); fl.scale.y = 1.6; g.add(fl); g.userData.flames.push(fl); } };
// a big phone with a group chat (512 x 900); items = chat lines, x = crossed out
const drawChat = (g, items, crossed = 0) => { const W = g.canvas.width, H = g.canvas.height; g.save(); g.scale(W / 512, H / 900);
  g.fillStyle = '#1e1a24'; g.beginPath(); g.roundRect(20, 10, 472, 880, 60); g.fill(); g.fillStyle = '#eef3fb'; g.beginPath(); g.roundRect(44, 70, 424, 780, 30); g.fill();
  g.fillStyle = '#3f7ad9'; g.beginPath(); g.roundRect(44, 70, 424, 90, [30, 30, 0, 0]); g.fill(); g.fillStyle = '#ffffff'; g.font = '900 40px "Nunito Black", sans-serif'; g.textAlign = 'center'; g.fillText('TROPA GC 🎂'.replace(' 🎂', ''), 256, 130);
  g.textAlign = 'left'; g.font = '900 34px "Nunito Black", sans-serif';
  items.forEach(([who, txt, me], i) => { const y = 200 + i * 120, x = me ? 168 : 70, w = 280; g.fillStyle = me ? '#3fa060' : '#ffffff'; g.strokeStyle = '#c8d0dc'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, w, 90, 24); g.fill(); g.stroke();
    g.fillStyle = me ? '#ffffff' : '#7a8090'; g.font = '900 22px "Nunito Black", sans-serif'; g.fillText(who, x + 18, y + 30); g.fillStyle = me ? '#ffffff' : '#1e1a24'; g.font = '900 32px "Nunito Black", sans-serif'; g.fillText(txt, x + 18, y + 70);
    if (crossed > i) { g.strokeStyle = '#e23b3b'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 10, y + 10); g.lineTo(x + w - 10, y + 80); g.moveTo(x + w - 10, y + 10); g.lineTo(x + 10, y + 80); g.stroke(); } });
  g.restore(); };
const chat = (f, pos, h, items, crossed = 0) => fx('chat', pos, h, 'ch' + items.length + 'x' + crossed, (g) => drawChat(g, items, crossed), { res: [512, 900], order: 7, soft: false });
const drawHeart = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#ff5a8a'; g.strokeStyle = '#1e1a24'; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 440); g.bezierCurveTo(60, 300, 80, 90, 256, 170); g.bezierCurveTo(432, 90, 452, 300, 256, 440); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const heart = (id, f, a, pos, h = 0.3, n = 50) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.06 * Math.sin(t * 9), pos[1] + 0.6 * t, pos[2]], h * back(Math.min(1, t * 5)), 'ht', drawHeart, { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };
const drawNote = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 256, s / 256); g.fillStyle = '#1e1a24'; g.beginPath(); g.ellipse(90, 190, 40, 30, -0.4, 0, 7); g.fill(); g.fillRect(118, 50, 14, 140); g.beginPath(); g.moveTo(118, 50); g.lineTo(200, 80); g.lineTo(200, 110); g.lineTo(132, 84); g.fill(); g.restore(); };
const note = (id, f, a, pos, n = 40) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.15 * Math.sin(t * 6), pos[1] + 0.7 * t, pos[2]], 0.22, 'nt', drawNote, { order: 8, opacity: 1 - ss(win(t, 0.7, 1)), res: [256, 256] }); };
const PLANS = [['ROGER', 'Kompleto ba tayo?', 0], ['JENNY', 'BEACH! 🏖'.replace(' 🏖', ''), 0], ['JEMIL', 'RESORT!', 0], ['DENNIS', 'BANGKA!', 1], ['MAE', 'ISLAND HOPPING!', 0]];

// the birthday tarpaulin: Roger's (blocky) face + "HAPPY BIRTHDAY ROGER!"
const tarpTex = () => { const c = document.createElement('canvas'); c.width = 1536; c.height = 768; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 1536, 768); gr.addColorStop(0, '#ffd84a'); gr.addColorStop(1, '#ff8ab8'); g.fillStyle = gr; g.fillRect(0, 0, 1536, 768);
  for (let i = 0; i < 90; i++) { g.fillStyle = ['#e2453c', '#3f7ad9', '#3fa060', '#7a4ad0', '#ffffff'][i % 5]; g.save(); g.translate((i * 173) % 1536, (i * 97) % 768); g.rotate(i); g.fillRect(-10, -4, 20, 8); g.restore(); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 18; g.strokeRect(14, 14, 1508, 740);
  // Roger's face (same look as his blocky rig)
  const fx = 70, fy = 150, s = 480; g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(fx - 20, fy - 20, s + 40, s + 40, 50); g.fill();
  g.fillStyle = '#c48a5e'; g.beginPath(); g.roundRect(fx, fy, s, s, 60); g.fill();
  g.fillStyle = '#1e1612'; g.beginPath(); g.roundRect(fx - 6, fy - 40, s + 12, 150, 40); g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.roundRect(fx + i * 96, fy - 80, 90, 80, 22); g.fill(); }
  const ink = '#2a1d1a'; g.strokeStyle = ink; g.lineCap = 'round';
  g.lineWidth = 18; for (const x of [fx + 150, fx + 330]) { g.beginPath(); g.arc(x, fy + 250, 34, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  g.fillStyle = 'rgba(240,110,110,0.5)'; for (const x of [fx + 100, fx + 380]) { g.beginPath(); g.ellipse(x, fy + 320, 40, 24, 0, 0, 7); g.fill(); }
  g.fillStyle = '#5a1e28'; g.beginPath(); g.moveTo(fx + 175, fy + 335); g.quadraticCurveTo(fx + 240, fy + 450, fx + 305, fy + 335); g.closePath(); g.fill(); g.lineWidth = 12; g.stroke();
  g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(fx + 240, fy + 455, 13, 0, 7); g.fill();
  // party hat
  g.fillStyle = '#3f7ad9'; g.beginPath(); g.moveTo(fx + 300, fy - 60); g.lineTo(fx + 420, fy - 60); g.lineTo(fx + 380, fy - 190); g.closePath(); g.fill(); g.fillStyle = '#f2c440'; g.beginPath(); g.arc(fx + 380, fy - 195, 18, 0, 7); g.fill();
  // text
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const txt = (t, x, y, size, fill) => { g.font = `900 ${size}px "Nunito Black", sans-serif`; g.lineWidth = size * 0.16; g.strokeStyle = '#1e1a24'; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); };
  txt('HAPPY', 1060, 200, 150, '#ffffff'); txt('BIRTHDAY', 1060, 360, 150, '#ffffff'); txt('ROGER!', 1060, 560, 190, '#e2453c');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tarp = (w, h, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tarpTex(), roughness: 0.8 })); m.position.set(...pos); scene.add(m);
  for (const sx of [-1, 1]) rb(0.03, 0.4, 0.03, '#6a4428', { x: pos[0] + sx * w / 2, y: pos[1] + h / 2 + 0.15, z: pos[2] - 0.01 }); return m; };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground(); road({ len: 260, alongX: true, z: 2.2 }); street({ z: -9, x0: -40, x1: 60, gap: [RX - 3.4, RX + 3.4], seed: 5 }); street({ z: 13, face: -1, seed: 9 });
  for (const x of [-8, 8, 16]) tree({ x, z: -5.6 }); lamp({ x: -5, z: -5.2 });
  // Roger's house + a birthday banner
  house({ x: RX, z: -8.4, w: 5.4, h: 4.6, d: 5, col: '#8ac4e9', seed: 3 }); tarp(3.6, 1.8, [RX, 3.0, -5.84]); lamp({ x: RX + 3.4, z: -4.8 });
  // the sala: warm walls, table with food, balloons, a banner
  room({ x: IX, w: 9, d: 7, wall: '#e9b07a', floor: '#8a5a3a' }); table({ x: IX, z: Z - 0.9, w: 2.2, d: 0.9, col: '#f4f1ea' });
  tarp(3.0, 1.5, [IX, 2.62, -3.37]);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), soft(['#e2453c', '#f2c440', '#3f7ad9', '#3fa060', '#e88aa8', '#7a4ad0'][i])); b.scale.y = 1.2; b.position.set(IX - 4.0 + (i % 2) * 0.4 + (i > 2 ? 7.6 : 0), 2.4 + (i % 3) * 0.3, -3.1); scene.add(b); }
  H.food = mk((g) => { const p = new THREE.Group(); p.position.x = -0.5; g.add(p); plate(p); for (const x of [0.3, 0.45, 0.6]) { const b = new THREE.Group(); b.position.set(x, 0, 0.15); g.add(b); bottle(b); } }); H.food.position.set(IX, 0.82, Z - 0.9);
  H.cake = mk(cake); H.cake.position.set(IX, 0.82, Z - 0.75);
  // carried props
  H.ice = mk(iceBox); H.ring = mk(ring); H.bottle = mk(bottle); H.plate = mk(plate);
  // rigs
  const C = CAST;
  for (const n of ['dams', 'roger', 'dennis', 'ninya', 'jhano', 'mae', 'jemil', 'jenny', 'justine', 'kimay']) R[n] = makeBlocky(C[n === 'ninya' ? 'alingNinya' : n === 'jhano' ? 'mangJhano' : n]);
  return { H, R };
};

// ---------------- per frame ----------------
// party spots in the sala (x offset, z, yaw)
const SPOT = { ninya: [-1.6, Z, 30], jhano: [1.6, Z, -30], dennis: [-0.6, Z + 0.3, 10], mae: [0.25, Z + 0.3, 0], jemil: [0.95, Z + 0.3, -10], dams: [-2.4, Z + 0.6, 40], roger: [0.2, Z - 0.4, 0], jenny: [-2.9, Z - 0.6, 40], justine: [2.8, Z - 0.6, -40] };
export const frameAt = (f, H, R) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const r in R) R[r].root.visible = false;
  for (const k2 of ['ice', 'ring', 'bottle', 'plate']) H[k2].visible = false;
  const inside = S.id !== 'open' && S.id !== 'plan' && S.id !== 'kompleto' && S.id !== 'plans' && S.id !== 'bday' && S.id !== 'bahay';
  H.food.visible = inside && f >= 1362; H.cake.visible = inside && f >= 1792; H.cake.userData.flames.forEach((m) => { m.visible = f < 1866; });
  const P = (rig, o) => pose(R[rig], f, o);
  const put = (h, pos, ry = 0, s = 1) => { H[h].visible = true; H[h].position.set(...pos); H[h].rotation.set(0, ry, 0); H[h].scale.setScalar(s); };
  // everyone at the party (skip = posed by the shot)
  const party = (skip = [], o = {}) => { for (const [n, [x, z, yaw]] of Object.entries(SPOT)) { if (skip.includes(n)) continue; const ph = Math.floor((f + n.length * 11) / 30) % 3;
    P(n, { pos: [IX + x, 0, z], yaw, pose: o.pose || (n === 'jemil' && f > 1600 ? 'dance' : ph === 0 ? 'cheer' : 'idle'), t: f / 12, expr: o.expr || ['laugh', 'grin', 'happy'][ph] }); } };
  // the friends outside, looking at their phones (planning)
  const planners = (expr = 'grin', po = 'idle') => { const row = [['jenny', -2.4], ['justine', -1.6], ['dennis', -0.8], ['mae', 0.9], ['jemil', 1.7], ['ninya', 2.5]]; for (const [n, x] of row) P(n, { pos: [x, 0, -2.4], yaw: 0, pose: po, expr }); };
  switch (S.id) {
    case 'open': {
      planners('happy', 'wave'); P('roger', { pos: [0, 0, -2.0], pose: 'cheer', expr: 'laugh' }); P('dams', { pos: [0.6, 0, -0.6], pose: 'wave', expr: 'grin' });
      add(pill('b', f, 44, 111, [0, 3.2, -2.4], 'BIRTHDAY = SWIMMING!', 'blue', 0.42));
      break; }
    case 'plan': {
      planners('grin', 'hold'); P('roger', { pos: [0, 0, -1], pose: 'hold', expr: 'happy' });
      add(pill('r', f, 118, 324, [0, 2.55, -1], 'BIRTHDAY NI ROGER!', 'yellow', 0.34));
      add(chat(f, [0.75, 1.2, -0.6], 1.0, PLANS.slice(0, 1)));
      break; }
    case 'kompleto': {
      P('roger', { pos: [0, 0, -1], pose: 'point', expr: 'wow', armR: [-70, 0, -10] });
      add(pill('k', f, 327, 361, [0, 2.55, -1], 'KOMPLETO BA TAYO?', 'white', 0.32));
      break; }
    case 'plans': { // plan bubbles pop into the chat
      planners('laugh', 'cheer'); P('roger', { pos: [0, 0, -1.6], pose: 'cheer', expr: 'laugh' });
      const n = f < 396 ? 2 : f < 418 ? 3 : f < 440 ? 4 : 5;
      add(chat(f, [0, 1.7, -0.6], 2.2, PLANS.slice(0, n)));
      add(pill('d', f, 476, 527, [0, 3.2, -2.4], 'ANG DAMING PLANO!', 'yellow', 0.4));
      break; }
    case 'bday': { // the day comes… every plan gets crossed out
      planners('sad', 'idle'); P('roger', { pos: [0, 0, -1.6], pose: 'idle', expr: 'worried' });
      const x = f < 600 ? 0 : f < 640 ? 2 : f < 700 ? 3 : f < 760 ? 4 : 5;
      add(chat(f, [0, 1.7, -0.6], 2.2, PLANS, x));
      add(pill('w', f, 695, 815, [0, 3.2, -2.4], 'WALANG NATULOY!', 'red', 0.42));
      break; }
    case 'bahay': { // everybody walks to Roger's house
      const t = ss(win(f, 816, 900));
      ['ninya', 'jhano', 'dennis', 'mae', 'jemil', 'dams'].forEach((n, i) => P(n, { pos: [RX - 4 + i * 0.7 + 3 * t, 0, 0.4 - 2.4 * t + (i % 2) * 0.5], yaw: 150, pose: 'walk', t: f / 26 + i * 0.2, expr: 'happy' }));
      P('roger', { pos: [RX, 0, -5.2], yaw: 0, pose: 'wave', expr: 'grin' });
      add(pill('b', f, 854, 900, [RX, 4.3, -4.4], 'SA BAHAY NINA ROGER', 'purple', 0.34));
      break; }
    case 'dala': { party([]); add(pill('d', f, 903, 951, [IX, 3.0, Z], 'LAHAT MAY DALA!', 'yellow', 0.42)); break; }
    case 'ninya': { party(['ninya']); P('ninya', { pos: [IX - 1.6, 0, Z], yaw: 15, pose: 'think', expr: f % 30 < 15 ? 'kwento' : 'talk' });
      add(pill('n', f, 955, 1033, [IX - 1.6, 2.55, Z], 'ALING NINYA', 'white')); add(pill('c', f, 990, 1033, [IX - 1.6, 0.45, Z + 0.4], 'DALA: CHISMIS', 'purple', 0.3)); break; }
    case 'jhano': { party(['jhano']); P('jhano', { pos: [IX + 1.6, 0, Z], yaw: -15, pose: 'hold', expr: 'laugh' }); put('ice', [IX + 1.6, 0.8, Z + 0.38], 0, 0.85);
      add(pill('n', f, 1036, 1086, [IX + 1.6, 2.55, Z], 'MANG JHANO', 'white')); add(pill('c', f, 1050, 1086, [IX + 1.6, 0.35, Z + 0.5], 'DALA: ICE CREAM', 'blue', 0.3)); break; }
    case 'dennis': { party(['dennis']); P('dennis', { pos: [IX - 0.6, 0, Z + 0.3], yaw: 10, pose: f % 40 < 20 ? 'point' : 'cheer', expr: 'grin' });
      for (const a of [1100, 1118, 1136]) add(burst('k' + a, f, a, [IX - 0.35 + (a % 3) * 0.2, 1.95, Z + 0.6], 0.4, '#ffffff', 10));
      add(pill('n', f, 1090, 1161, [IX - 0.6, 2.55, Z + 0.3], 'DENNIS CAPS', 'white')); add(pill('c', f, 1110, 1161, [IX - 0.6, 0.45, Z + 0.7], 'DALA: KAPOGIAN LANG', 'yellow', 0.28)); break; }
    case 'mae': { party(['mae', 'jemil']); P('mae', { pos: [IX + 0.1, 0, Z + 0.3], yaw: 15, pose: 'hold', expr: 'happy' }); P('jemil', { pos: [IX + 0.9, 0, Z + 0.3], yaw: -15, pose: 'hold', expr: 'grin' });
      put('ring', [IX + 0.5, 0.95, Z + 0.75], 0, 1.0);
      add(pill('m', f, 1164, 1311, [IX + 0.1, 2.4, Z + 0.3], 'MAE', 'white', 0.28)); add(pill('j', f, 1172, 1311, [IX + 0.9, 2.6, Z + 0.3], 'PARE JEMIL', 'white', 0.28));
      add(pill('s', f, 1240, 1270, [IX + 0.5, 0.4, Z + 0.9], 'SALBABIDA', 'blue', 0.28)); add(pill('w', f, 1272, 1311, [IX + 0.5, 0.4, Z + 0.9], 'KAHIT WALANG TUBIG!', 'red', 0.28));
      add(heart('h1', f, 1200, [IX + 0.5, 2.2, Z + 0.4], 0.26)); add(heart('h2', f, 1220, [IX + 0.4, 2.3, Z + 0.4], 0.22)); break; }
    case 'alak': { party(['dams']); P('dams', { pos: [IX - 1.0, 0, Z + 0.4], yaw: 10, pose: 'hold', expr: 'grin' }); put('bottle', [IX - 0.98, 0.8, Z + 0.8], 0, 1.6);
      add(pill('c', f, 1316, 1361, [IX - 1.0, 2.55, Z + 0.4], 'AKO: ALAK', 'green', 0.32)); break; }
    case 'roger': { party(['roger']); P('roger', { pos: [IX + 0.2, 0, Z + 0.4], yaw: 0, pose: 'hold', expr: 'laugh' }); put('plate', [IX + 0.2, 0.85, Z + 0.8], 0, 1.3);
      add(pill('c', f, 1365, 1481, [IX + 0.2, 2.55, Z + 0.4], 'ROGER: PULUTAN', 'yellow', 0.32)); add(pill('b', f, 1420, 1481, [IX + 0.2, 0.35, Z + 0.9], 'BIRTHDAY BOY!', 'purple', 0.28)); break; }
    case 'sayang': { party(['dams'], { expr: 'happy' }); P('dams', { pos: [IX - 2.4, 0, Z + 0.6], yaw: 20, pose: 'idle', expr: 'sad', lean: 8 });
      add(pill('s', f, 1490, 1603, [IX - 2.4, 2.55, Z + 0.6], 'SAYANG…', 'blue', 0.32)); break; }
    case 'paligid': { party([]); for (const a of [1612, 1630, 1648, 1666, 1684, 1702, 1720, 1738, 1756]) add(note('n' + a, f, a, [IX + ((a / 18) % 5 - 2) * 0.9, 2.3, Z])); add(confetti('cf', f, 1676, 1791, [IX, 2.4, Z + 0.5], 5));
      add(pill('k', f, 1676, 1791, [IX, 3.1, Z], 'KANTAHAN • TAWANAN', 'yellow', 0.36)); break; }
    case 'kandila': { party(['roger', 'mae', 'jemil', 'dennis'], { expr: 'happy' }); P('roger', { pos: [IX, 0, Z - 1.7], yaw: 0, pose: 'idle', expr: f < 1830 ? 'happy' : 'smile', lean: 14 });
      if (f >= 1866 && f < 1890) add(puff('pf', f, 1866, [IX, 1.35, Z - 0.6], 0.5, 22));
      add(pill('w', f, 1884, 1911, [IX - 1.2, 2.6, Z], "ANO'NG WISH MO?", 'white', 0.3)); break; }
    case 'wish': { P('roger', { pos: [IX, 0, Z - 0.4], yaw: 0, pose: f < 1960 ? 'idle' : 'cheer', expr: f < 1944 ? 'smile' : 'laugh' });
      add(pill('k', f, 1972, 2010, [IX, 2.6, Z - 0.4], 'KOMPLETO TAYO!', 'green', 0.36)); break; }
    case 'tropa': { // a big group hug
      const hug = ['ninya', 'dennis', 'mae', 'jemil', 'roger', 'jhano', 'dams', 'jenny', 'justine'];
      hug.forEach((n, i) => P(n, { pos: [IX - 2.6 + i * 0.65, 0, Z + 0.2 - Math.abs(i - 4) * 0.08], yaw: (4 - i) * 6, pose: 'hold', expr: i % 2 ? 'laugh' : 'happy' }));
      for (const a of [2030, 2060, 2090, 2130, 2170]) add(heart('h' + a, f, a, [IX + ((a / 30) % 5 - 2) * 0.8, 2.3, Z + 0.4], 0.3));
      add(confetti('cf', f, 2020, 2252, [IX, 2.4, Z + 0.6], 5)); add(pill('t', f, 2205, 2252, [IX, 3.0, Z], 'BASTA KOMPLETO ANG TROPA', 'yellow', 0.34));
      break; }
    case 'outro': { party(['dams', 'mae', 'dennis'], { pose: 'cheer', expr: 'laugh' }); P('dams', { pos: [IX, 0, Z + 0.4], yaw: 0, pose: f < 2280 ? 'cheer' : 'point', expr: 'grin', armR: f < 2280 ? undefined : [-80, 0, 5] });
      add(shout('q', f, 2256, TOTAL, [IX, 2.75, Z + 0.4], "ANONG MERON SA LUGAR N'YO?", '#ffffff', 0.34)); break; }
    case 'thumb': { party([], { pose: 'cheer', expr: 'laugh' }); put('ring', [IX + 0.6, 0.95, Z + 0.75], 0, 1.0); break; }
  }
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.6 };
};
