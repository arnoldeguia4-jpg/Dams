// LUGAR: "Ambag sa Inuman" — Dito sa lugar namin, pag may inuman, lahat may ambag. Dams brings only his presence.
// Twist: without him nobody laughs; Dennis Caps's list ends with "DAMS: PRESENSYA — PINAKAMAHAL NA AMBAG". TOTAL 2489.
import { THREE, scene, ss, easeOut, easeIn, back, win, clamp, lerp } from './engine.js';
import { makeBlocky, pose, soft } from './blocky.js';
import { ground, road, street, store, tree, lamp, house, room, bed, table, sign, rb } from './props.js';
import { pill, shout, burst, puff, dizzy, confetti, glowCard, fx } from './cast.js';
import { CAST } from './castSpecs.js';

export const TOTAL = 2489;
export const FLASHES = [[1553, 1559], [1975, 1981], [2286, 2292]];
export const MUSIC_STOP = 1771;
const IX = 120, DX = -34, RX = 30;   // Dams's room (interior), Dams's front door, the road where the ice melts
const T = [0, 0, -2.8];               // the inuman table

// ---------------- shots ----------------
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
// intro shot of one person standing in front of the table at x
const intro = (id, a, b, x, o = {}) => ({ id, a, b, light: o.light || 'lugarDusk', at: [x, 1, -1], span: 12, kicks: o.kicks,
  cam: [k(a, [x + (o.dx ?? 0.5), o.y ?? 1.7, -1 + (o.d ?? 5.4)], [x, o.ly ?? 1.45, -1], 42), k(b, [x + (o.dx2 ?? 0.2), o.y ?? 1.7, -1 + (o.d ?? 5.4) - (o.push ?? 0.7)], [x, o.ly ?? 1.5, -1], 42)], dof: D([x, 1.4, -1]) });
export const SHOTS = [
  { id: 'open', a: 0, b: 176, light: 'lugarDusk', at: [0, 1, -2.5], span: 16, cam: [k(0, [0.6, 3.6, 9.5], [0, 1.2, -2.8], 44), k(118, [0.4, 2.2, 5.2], [0, 1.3, -2.8], 42), k(176, [0.3, 2.1, 4.7], [0, 1.3, -2.8], 42)], dof: N0 },
  intro('don', 177, 255, -1.0),
  intro('jhano', 256, 329, 1.0, { dx: -0.4, dx2: -0.1 }),
  intro('kim', 330, 409, 0.0),
  intro('steban', 410, 489, -1.6, { dx: 0.6 }),
  { id: 'torres', a: 490, b: 551, light: 'lugarDusk', at: [-3.6, 1, -3], span: 12, cam: [k(490, [-1.6, 1.8, 2.2], [-3.3, 1.35, -3.2], 42), k(551, [-1.9, 1.8, 1.6], [-3.3, 1.4, -3.2], 42)], dof: D([-3.2, 1.4, -2.8]) },
  intro('ninya', 552, 627, 0.35, { dx: 0.7, dx2: 0.5, d: 5.8 }),
  { id: 'kids', a: 628, b: 715, light: 'lugarDusk', at: [6, 1, -2], span: 18, cam: [k(628, [5.2, 1.4, 2.4], [7.2, 1.0, -2.2], 42), k(715, [5.6, 1.4, 2.1], [6.6, 1.0, -2.2], 42)], dof: N0 },
  { id: 'wangbu', a: 716, b: 793, light: 'lugarDusk', at: [0.8, 1, -1], span: 10, cam: [k(716, [1.4, 1.1, 2.4], [0.8, 0.65, -1.0], 40), k(793, [1.2, 1.05, 1.9], [0.8, 0.65, -1.0], 40)], dof: D([0.8, 0.6, -1]) },
  intro('dennis', 794, 960, 2.0, { d: 4.8, push: 0.9, dx: -0.4, dx2: -0.1, ly: 1.55 }),
  intro('ako', 961, 1123, 0.0, { d: 4.8, push: 0.9, ly: 1.5 }),
  { id: 'tagay', a: 1124, b: 1248, light: 'lugarDusk', at: [0, 1, -1], span: 12, kicks: [[1126, 0.03], [1170, 0.03]], cam: [k(1124, [0.4, 1.7, 4.6], [0.4, 1.45, -1], 42), k(1248, [0.4, 1.7, 3.9], [0.4, 1.5, -1], 42)], dof: D([0.4, 1.4, -1]) },
  intro('try', 1249, 1285, 0.0, { d: 4.4, push: 0.4, ly: 1.5 }),
  { id: 'ice', a: 1286, b: 1370, light: 'lugarDusk', at: [RX, 1, 1], span: 14, cam: [k(1286, [RX - 0.6, 1.7, 6.6], [RX - 1.4, 1.2, 1], 42), k(1370, [RX + 0.6, 1.6, 5.4], [RX + 0.4, 1.1, 1], 42)], dof: D([RX, 1, 1]) },
  { id: 'sing', a: 1371, b: 1460, light: 'lugarDusk', at: [-3.6, 1, -3], span: 12, kicks: [[1428, 0.04]], cam: [k(1371, [-1.4, 1.8, 2.4], [-3.2, 1.4, -3.0], 42), k(1460, [-1.7, 1.8, 1.8], [-3.2, 1.45, -3.0], 42)], dof: D([-3.2, 1.4, -2.6]) },
  { id: 'cook', a: 1461, b: 1555, light: 'lugarDusk', at: [0, 1, -1], span: 12, kicks: [[1512, 0.04]], cam: [k(1461, [0.5, 1.7, 3.9], [0.3, 1.25, -1], 42), k(1555, [0.4, 1.65, 3.3], [0.3, 1.2, -1], 42)], dof: D([0.3, 1.1, -1]) },
  { id: 'home', a: 1556, b: 1771, light: 'lugarNight', at: [IX, 1, 0], span: 10, cam: [k(1556, [IX + 0.6, 1.7, 4.2], [IX, 1.0, -0.6], 42), k(1690, [IX + 0.3, 1.5, 3.0], [IX, 1.0, -0.6], 42), k(1771, [IX + 0.2, 1.45, 2.4], [IX, 1.05, -0.6], 42, { roll: 2 })], dof: D([IX, 1, -0.6]) },
  { id: 'silent', a: 1772, b: 1853, light: 'lugarNight', at: [0, 1, -2.5], span: 16, cam: [k(1772, [0.4, 2.4, 6.2], [0, 1.2, -2.8], 44), k(1853, [0.3, 2.1, 5.0], [0, 1.25, -2.8], 42)], dof: N0 },
  { id: 'vkoff', a: 1854, b: 1903, light: 'lugarNight', at: [-3.6, 1, -3], span: 10, cam: [k(1854, [-3.2, 1.3, -1.2], [-3.6, 1.05, -3.8], 40), k(1903, [-3.3, 1.25, -1.6], [-3.6, 1.05, -3.8], 40)], dof: D([-3.6, 1.05, -3.6]) },
  { id: 'beer', a: 1904, b: 1978, light: 'lugarNight', at: [0, 1, -2.8], span: 12, cam: [k(1904, [0.9, 1.5, 0.4], [0, 0.95, -2.8], 40), k(1978, [0.7, 1.45, -0.1], [0, 0.95, -2.8], 40)], dof: D([0, 1.0, -2.8]) },
  { id: 'knock', a: 1979, b: 2099, light: 'lugarNight', at: [DX, 1, -5], span: 12, kicks: [[1990, 0.03], [1998, 0.03], [2006, 0.03]], cam: [k(1979, [DX + 1.4, 1.7, -0.2], [DX + 0.4, 1.4, -5.0], 42), k(2099, [DX + 1.1, 1.7, -0.9], [DX + 0.4, 1.45, -5.0], 42)], dof: D([DX, 1.4, -5]) },
  { id: 'open-list', a: 2100, b: 2145, light: 'lugarNight', at: [DX, 1, -5], span: 12, cam: [k(2100, [DX + 0.7, 1.7, -0.9], [DX + 0.5, 1.4, -5.2], 42), k(2145, [DX + 0.6, 1.6, -1.7], [DX + 0.5, 1.3, -5.2], 42)], dof: D([DX + 0.5, 1.3, -5]) },
  { id: 'page', a: 2146, b: 2289, light: 'lugarNight', at: [DX, 1, -5], span: 12, cam: [k(2146, [DX + 0.5, 1.3, -1.0], [DX + 0.5, 1.3, -4.6], 40), k(2289, [DX + 0.5, 1.3, -1.25], [DX + 0.5, 1.3, -4.6], 40)], dof: N0 },
  { id: 'sundo', a: 2290, b: 2400, light: 'lugarDusk', at: [0, 1, -1], span: 16, kicks: [[2340, 0.02]], cam: [k(2290, [0.5, 1.9, 5.4], [0, 1.3, -1.5], 44), k(2400, [0.3, 1.8, 4.4], [0, 1.35, -1.5], 44)], dof: N0 },
  { id: 'outro', a: 2401, b: TOTAL - 1, light: 'lugarDusk', at: [0, 1, -1], span: 12, cam: [k(2401, [0.2, 1.75, 4.0], [0, 1.5, -1], 42), k(TOTAL, [0.15, 1.75, 3.4], [0, 1.55, -1], 42)], dof: D([0, 1.5, -1]) },
  { id: 'thumb', a: 9000, b: 9000, light: 'lugarDusk', at: [0, 1, -1], span: 12, cam: [k(9000, [0.25, 1.8, 3.6], [0.1, 1.45, -1.8], 42)], dof: D([0, 1.5, -1]) },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- props ----------------
const mk = (fn) => { const g = new THREE.Group(); scene.add(g); fn(g); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; };
const bottle = (parent) => { const g = new THREE.Group(); parent.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.24, 14), soft('#5a3a12')); b.position.y = 0.12; g.add(b);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.05, 0.12, 12), soft('#5a3a12')); n.position.y = 0.3; g.add(n);
  rb(0.11, 0.08, 0.02, '#f4e6c0', { y: 0.13, z: 0.062, parent: g, r: 0.01 }); return g; };
const beerCase = (g, y = 0) => { rb(0.6, 0.3, 0.42, '#c9a040', { y: y + 0.15, parent: g, r: 0.03 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const b = bottle(g); b.position.set(-0.18 + i * 0.18, y + 0.18, -0.09 + j * 0.18); b.scale.setScalar(0.8); } };
const iceCreamBox = (g) => { rb(0.62, 0.42, 0.42, '#f4f8ff', { y: 0.21, parent: g, r: 0.05 }); rb(0.66, 0.08, 0.46, '#3f7ad9', { y: 0.45, parent: g, r: 0.03 }); rb(0.3, 0.12, 0.02, '#e88aa8', { y: 0.24, z: 0.215, parent: g, r: 0.02 }); };
const pot = (g) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.26, 20), soft('#9aa0aa')); c.position.y = 0.13; g.add(c);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 20), soft('#a8542a')); s.position.y = 0.25; g.add(s); for (const sx of [-1, 1]) rb(0.1, 0.04, 0.06, '#2a2a30', { x: sx * 0.3, y: 0.2, parent: g, r: 0.015 });
  for (let i = 0; i < 8; i++) rb(0.05, 0.03, 0.05, i % 2 ? '#e2b23a' : '#7a3a1a', { x: Math.cos(i) * 0.12, y: 0.27, z: Math.sin(i * 1.7) * 0.12, parent: g, r: 0.01 }); };
const iceBag = (g) => { for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.16), new THREE.MeshStandardMaterial({ color: '#e8f6ff', roughness: 0.15, transparent: true, opacity: 0.85 })); m.position.set(-0.22 + i * 0.22, 0.13, 0); g.add(m); } };
const bowl = (g, col = '#e2a84a') => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.12, 18), soft('#e9e2d4')); b.position.y = 0.06; g.add(b); for (let i = 0; i < 9; i++) rb(0.08, 0.04, 0.06, col, { x: Math.cos(i * 2.1) * 0.1, y: 0.13, z: Math.sin(i * 2.1) * 0.1, parent: g, r: 0.015 }); };
const notebook = (g) => { rb(0.34, 0.44, 0.04, '#c2453c', { parent: g, r: 0.02 }); rb(0.3, 0.4, 0.01, '#f4f1ea', { z: 0.022, parent: g, r: 0.005 }); for (let i = 0; i < 6; i++) rb(0.24, 0.012, 0.004, '#7a9ad0', { y: 0.13 - i * 0.05, z: 0.028, parent: g, r: 0.002 }); };
const mic = (g) => { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.2, 10), soft('#22222a')); g.add(h); const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), soft('#9aa0aa')); s.position.y = 0.12; g.add(s); };
const plate = (g) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.03, 20), soft('#f4f1ea')); p.position.y = 0.015; g.add(p); g.userData.food = []; for (let i = 0; i < 7; i++) g.userData.food.push(rb(0.07, 0.05, 0.07, i % 2 ? '#8a4a1e' : '#b5652f', { x: Math.cos(i * 1.9) * 0.09, y: 0.06, z: Math.sin(i * 1.9) * 0.09, parent: g, r: 0.015 })); };
const bone = (g) => { rb(0.22, 0.05, 0.05, '#f4f1ea', { parent: g, r: 0.02 }); for (const s of [-1, 1]) for (const t of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), soft('#f4f1ea')); b.position.set(s * 0.12, 0, t * 0.025); g.add(b); } };
const dog = () => { const g = new THREE.Group(); scene.add(g); const c = '#c98a4a';
  rb(0.42, 0.36, 0.8, c, { y: 0.45, parent: g, r: 0.1 }); const head = new THREE.Group(); head.position.set(0, 0.78, 0.42); g.add(head); rb(0.38, 0.36, 0.38, c, { parent: head, r: 0.1 }); rb(0.2, 0.16, 0.2, '#e9c49a', { y: -0.06, z: 0.22, parent: head, r: 0.06 });
  rb(0.08, 0.06, 0.04, '#241a16', { y: 0.0, z: 0.33, parent: head, r: 0.02 }); for (const s of [-1, 1]) { rb(0.06, 0.08, 0.02, '#241a16', { x: s * 0.09, y: 0.07, z: 0.2, parent: head, r: 0.02 }); rb(0.1, 0.2, 0.08, '#8a5a2a', { x: s * 0.17, y: 0.18, z: -0.04, parent: head, r: 0.04 }); }
  const mouth = rb(0.14, 0.05, 0.03, '#7a1e28', { y: -0.13, z: 0.32, parent: head, r: 0.02 });
  const legs = []; for (const [x, z] of [[-0.14, 0.28], [0.14, 0.28], [-0.14, -0.28], [0.14, -0.28]]) legs.push(rb(0.12, 0.3, 0.12, c, { x, y: 0.15, z, parent: g, r: 0.04 }));
  const tail = rb(0.08, 0.08, 0.3, c, { y: 0.62, z: -0.48, parent: g, r: 0.03 }); tail.rotation.x = 0.6;
  return { g, head, mouth, tail, legs }; };
const screenTex = (txt, bg, fg) => { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 320);
  if (txt) { g.fillStyle = fg; g.font = '900 150px "Nunito Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 170); g.font = '900 50px "Nunito Black", sans-serif'; g.fillText(txt === '12' ? 'SCORE' : '♪ ♫', 256, 52); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t }); };
// the list page, drawn on a card (1024 x 1400); hl 0..1 lights up the last line
const LIST = [['DON FRANCIS', '2 CASE NG BEER'], ['MANG JHANO', 'ICE CREAM'], ['KIMBERLY', 'SISIG'], ['KUYA STEBAN', '3 SUPOT NG YELO'], ['MANG TORRES', 'VIDEOKE'], ['NINYA', 'CHICHARON + CHISMIS'], ['BIBOY & JENNY', 'TAGA-BILI'], ['WANGBU', 'TAGA-UBOS NG BUTO']];
const drawPage = (g, hl = 0, show = 1) => { const W = g.canvas.width, H = g.canvas.height; g.save(); g.scale(W / 1024, H / 1400);
  g.fillStyle = '#c2453c'; g.beginPath(); g.roundRect(10, 10, 1004, 1380, 40); g.fill();
  g.fillStyle = '#fbf7ec'; g.beginPath(); g.roundRect(50, 40, 924, 1320, 24); g.fill();
  g.strokeStyle = '#9ab8e8'; g.lineWidth = 4; for (let y = 250; y < 1340; y += 100) { g.beginPath(); g.moveTo(70, y); g.lineTo(954, y); g.stroke(); }
  g.strokeStyle = '#e8a0a0'; g.beginPath(); g.moveTo(140, 50); g.lineTo(140, 1350); g.stroke();
  g.fillStyle = '#1e1a24'; g.font = '900 74px "Nunito Black", sans-serif'; g.textAlign = 'center'; g.fillText('LISTAHAN NG AMBAG', 540, 150);
  g.textAlign = 'left'; g.font = '900 46px "Nunito Black", sans-serif';
  LIST.forEach(([n, a], i) => { g.fillStyle = '#2a3a6a'; g.fillText(n + ' – ' + a, 160, 235 + i * 100); g.fillStyle = '#36b85a'; g.fillText('✓', 80, 235 + i * 100); });
  if (show > 0) { const y = 235 + 8 * 100 + 40;
    if (hl > 0) { g.fillStyle = `rgba(255,214,64,${0.85 * hl})`; g.beginPath(); g.roundRect(70, y - 80, 884, 170, 24); g.fill(); }
    g.globalAlpha = show; g.fillStyle = '#c2453c'; g.font = '900 60px "Nunito Black", sans-serif'; g.fillText('DAMS – PRESENSYA', 160, y);
    g.font = '900 46px "Nunito Black", sans-serif'; g.fillText('★ PINAKAMAHAL NA AMBAG! ★', 160, y + 66); g.globalAlpha = 1; }
  g.restore(); };

// ---------------- setup ----------------
export const setup = () => {
  const H = {}, R = {};
  ground(); road({ len: 260, alongX: true, z: 2.2 }); street({ z: -9, x0: -60, x1: 60, seed: 3 }); street({ z: 13, face: -1, seed: 7 });
  for (const x of [-8, 8, 16, -16]) tree({ x, z: -5.6 }); for (const x of [-12, 12]) lamp({ x, z: -5.2 });
  store({ x: 9, z: -4.6, name: 'SARI-SARI STORE' });
  // the inuman: a long table, monobloc-ish stools, string lights between two poles
  table({ x: T[0], z: T[2], w: 2.6, d: 1.2, col: '#d9cfc0' });
  for (const sx of [-4.2, 4.2]) rb(0.08, 3.0, 0.08, '#4a4a52', { x: sx, y: 1.5, z: -4.4 });
  H.bulbs = []; for (let i = 0; i < 15; i++) { const x = -4.2 + i * 0.6, y = 2.9 - 0.35 * Math.sin(Math.PI * i / 14); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: ['#ffd84a', '#ff8a7a', '#8ad0ff', '#9af09a'][i % 4] })); b.position.set(x, y, -4.4); scene.add(b); H.bulbs.push(b); }
  // table items (start hidden, appear as each ambag arrives)
  H.tCases = mk((g) => { beerCase(g); const c2 = new THREE.Group(); c2.position.y = 0.3; g.add(c2); beerCase(c2); }); H.tCases.position.set(T[0] - 0.9, 0.82, T[2] - 0.2);
  H.tIce = mk(iceCreamBox); H.tIce.position.set(T[0] + 0.95, 0.82, T[2] - 0.25); H.tIce.scale.setScalar(0.8);
  H.tPot = mk(pot); H.tPot.position.set(T[0] - 0.1, 0.82, T[2] + 0.1);
  H.tBag = mk(iceBag); H.tBag.position.set(T[0] + 0.45, 0.82, T[2] + 0.3); H.tBag.scale.setScalar(0.8);
  H.tBowl = mk((g) => bowl(g)); H.tBowl.position.set(T[0] + 0.5, 0.82, T[2] - 0.1);
  H.tBottles = mk((g) => { for (const [x, z] of [[-0.55, 0.3], [-0.35, 0.4], [0.15, 0.42], [0.95, 0.25]]) { const b = bottle(g); b.position.set(x, 0, z); } }); H.tBottles.position.set(T[0], 0.82, T[2]);
  // videoke
  const V = new THREE.Group(); V.position.set(-3.6, 0, -3.8); scene.add(V); rb(0.9, 1.3, 0.6, '#2a2a34', { y: 0.65, parent: V, r: 0.05 });
  H.scrOn = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.44), screenTex('♪', '#2f6fd6', '#ffffff')); H.scrOn.position.set(0, 1.05, 0.305); V.add(H.scrOn);
  H.scr12 = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.44), screenTex('12', '#e23b3b', '#ffffff')); H.scr12.position.set(0, 1.05, 0.306); V.add(H.scr12);
  H.scrOff = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.44), screenTex('', '#15161c', '#000')); H.scrOff.position.set(0, 1.05, 0.307); V.add(H.scrOff);
  for (const s of [-1, 1]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), soft('#4a4a52')); sp.rotation.x = Math.PI / 2; sp.position.set(s * 0.22, 0.45, 0.31); V.add(sp); }
  sign('VIDEOKE', 0.8, 0.22, { bg: '#e2453c', fg: '#ffffff', border: '#ffffff' }, { y: 1.45, z: 0.31, parent: V });
  // carried items (moved per frame)
  H.cCases = mk((g) => { beerCase(g); const c2 = new THREE.Group(); c2.position.y = 0.3; g.add(c2); beerCase(c2); });
  H.cIce = mk(iceCreamBox); H.cPot = mk(pot); H.cBag = mk(iceBag); H.cBowl = mk((g) => bowl(g)); H.cBook = mk(notebook); H.cMic = mk(mic); H.cPlate = mk(plate); H.cBone = mk(bone);
  H.cMelt = mk(iceBag); H.puddle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.01, 24), new THREE.MeshStandardMaterial({ color: '#a8d8f0', roughness: 0.05, transparent: true, opacity: 0.8 })); scene.add(H.puddle);
  H.cBags = mk((g) => { rb(0.36, 0.3, 0.2, '#f4f1ea', { y: 0.15, parent: g, r: 0.04 }); });
  // Dams's house + his room
  house({ x: DX, z: -8.5, w: 5, h: 4.6, d: 5, col: '#f2b56a', seed: 2 }); sign('BAHAY NI DAMS', 2.0, 0.42, { bg: '#2f6fd6', fg: '#ffffff', border: '#ffffff' }, { x: DX, y: 2.4, z: -5.92 }); lamp({ x: DX + 3, z: -5 });
  H.door = rb(1.0, 1.9, 0.12, '#6a4428', { x: DX, y: 0.95, z: -5.9, r: 0.03 });
  room({ x: IX, wall: '#3a4a7a' }); bed({ x: IX - 0.2, z: -1.4 }); rb(1.2, 0.9, 0.06, '#9ad0ff', { x: IX + 2.2, y: 2.0, z: -3.38, r: 0.02 });
  // rigs
  const C = CAST;
  R.dams = makeBlocky(C.dams); R.don = makeBlocky(C.donFrancis); R.kim = makeBlocky({ ...C.nanayKimberly, name: 'Kimberly' }); R.jhano = makeBlocky(C.mangJhano);
  R.ninya = makeBlocky(C.alingNinya); R.biboy = makeBlocky(C.biboy); R.torres = makeBlocky(C.mangTorres); R.jenny = makeBlocky(C.jenny); R.steban = makeBlocky(C.kuyaSteban);
  R.dennis = makeBlocky({ name: 'Dennis Caps', skin: '#d39a6e', shirt: '#1e2028', sleeves: '#1e2028', vneck: true, pants: '#2a2c38', hair: 'messy', hairColor: '#2a1c16', bungi: true, thinStache: true, shades: true, seed: 21 });
  H.dog = dog(); H.page = null;
  return { H, R };
};

// ---------------- per frame ----------------
// table spots for the crowd (x, z, yaw)
const SPOT = { don: [-1.1, -3.7, 0], kim: [0, -3.8, 0], jhano: [1.1, -3.7, 0], steban: [-1.95, -2.7, 50], torres: [1.95, -2.7, -50], ninya: [-2.6, -1.9, 60], dennis: [2.6, -1.9, -60], biboy: [-3.3, -1.2, 70], jenny: [3.3, -1.2, -70] };
export const frameAt = (f, H, R) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  for (const r in R) R[r].root.visible = false;
  for (const k2 of ['cCases', 'cIce', 'cPot', 'cBag', 'cBowl', 'cBook', 'cMic', 'cPlate', 'cBone', 'cMelt', 'cBags', 'puddle']) H[k2].visible = false;
  H.dog.g.visible = false;
  const dogAt = (pos, yaw, o = {}) => { H.dog.g.visible = true; H.dog.g.position.set(...pos); H.dog.g.rotation.y = yaw; H.dog.tail.rotation.y = 0.6 * Math.sin(f * 0.8) * (o.sad ? 0.15 : 1); H.dog.head.rotation.x = o.sad ? 0.35 : 0;
    H.dog.mouth.scale.y = o.laugh ? 2.5 + Math.sin(f * 0.9) : o.chew ? 1.5 + Math.sin(f * 1.4) : 1; H.dog.legs.forEach((l, i) => { l.rotation.x = o.walk ? 0.5 * Math.sin(f * 0.6 + i * Math.PI) : 0; }); };
  const P = (rig, o) => pose(R[rig], f, o);
  const put = (h, pos, ry = 0, s = 1) => { H[h].visible = true; H[h].position.set(...pos); H[h].rotation.set(0, ry, 0); H[h].scale.setScalar(s); };
  // which ambag sits on the table by now (only in the inuman scenes)
  const party = !['home', 'knock', 'open-list', 'page', 'ice', 'kids'].includes(S.id);
  const on = (a) => party && (f >= a || f >= 2290 || ['silent', 'vkoff', 'beer', 'outro', 'thumb'].includes(S.id) || S.id === 'open');
  H.tCases.visible = on(240); H.tIce.visible = on(318); H.tPot.visible = on(398); H.tBag.visible = on(478); H.tBowl.visible = on(615); H.tBottles.visible = party;
  H.scrOn.visible = !(S.id === 'silent' || S.id === 'vkoff') && !(S.id === 'sing' && f >= 1424); H.scr12.visible = S.id === 'sing' && f >= 1424; H.scrOff.visible = S.id === 'silent' || S.id === 'vkoff';
  const sad = ['silent', 'vkoff', 'beer'].includes(S.id), happy = S.id === 'sundo' || S.id === 'outro';
  // the crowd at the table; `skip` = rigs posed by the shot itself
  const crowd = (skip = [], o = {}) => { for (const [n, [x, z, yaw]] of Object.entries(SPOT)) { if (skip.includes(n)) continue;
    const ex = o.expr || (sad ? 'sad' : happy ? (n === 'dennis' ? 'grin' : 'laugh') : ['happy', 'laugh', 'grin', 'smile'][(n.length + Math.floor(f / 40)) % 4]);
    P(n, { pos: [x, 0, z], yaw, pose: o.pose || (sad ? 'idle' : happy ? 'cheer' : (n.length + Math.floor(f / 60)) % 3 === 0 ? 'cheer' : 'idle'), expr: ex, lean: sad ? 10 : 0 }); } };
  switch (S.id) {
    case 'open': { // the inuman, everyone raising their ambag; then the rule
      crowd(['dennis'], { pose: f >= 80 ? 'cheer' : undefined });
      P('dennis', { pos: [2.6, 0, -1.9], yaw: -60, pose: f >= 120 ? 'point' : 'idle', expr: f >= 120 ? 'smug' : 'smile' });
      dogAt([0.8, 0, -1.0], 0.3, { laugh: f > 80 });
      P('dams', { pos: [3.4, 0, 0.2], yaw: -20, pose: f < 160 ? 'wave' : 'idle', expr: 'grin' });
      add(pill('p0', f, 82, 118, [0, 3.2, -2.8], 'LAHAT MAY AMBAG!', 'yellow', 0.42));
      add(pill('p1', f, 122, 176, [0, 3.2, -2.8], 'BAWAL ANG WALANG DALA!', 'red', 0.42));
      break; }
    case 'don': { // Don Francis carries two cases of beer
      crowd(['don']); const t = ss(win(f, 177, 236));
      P('don', { pos: [-1.0, 0, lerp(-0.2, -1.0, t)], pose: 'hold', expr: f < 236 ? 'smug' : 'laugh' });
      if (f < 240) put('cCases', [-1.0, 0.78, lerp(-0.2, -1.0, t) + 0.35], 0, 0.85);
      add(pill('n', f, 185, 255, [-1.0, 2.55, -1.0], 'DON FRANCIS', 'white')); add(pill('a', f, 214, 255, [-1.0, 0.25, -0.6], '2 CASE NG BEER!', 'yellow', 0.36));
      add(burst('b', f, 238, [-0.9, 1.2, -2.7], 0.7));
      break; }
    case 'jhano': { // Mang Jhano and his box of ice cream
      crowd(['jhano']); P('jhano', { pos: [1.0, 0, -1.0], pose: f < 300 ? 'hold' : 'cheer', expr: 'laugh' });
      if (f < 300) put('cIce', [1.0, 0.8, -0.62], 0, 0.85);
      add(pill('n', f, 260, 329, [1.0, 2.55, -1.0], 'MANG JHANO', 'white')); add(pill('a', f, 288, 329, [1.0, 0.25, -0.6], 'ICE CREAM!', 'blue', 0.36));
      add(burst('b', f, 300, [1.0, 1.3, -0.6], 0.8, '#ffe6f0'));
      break; }
    case 'kim': { // Kimberly and a pot of sisig, steaming
      crowd(['kim']); P('kim', { pos: [0, 0, -1.0], pose: 'hold', expr: f < 370 ? 'smile' : 'happy' });
      put('cPot', [0, 0.82, -0.62], 0, 0.95);
      add(pill('n', f, 334, 409, [0, 2.55, -1.0], 'KIMBERLY', 'white')); add(pill('a', f, 372, 409, [0, 0.25, -0.6], 'SISIG!', 'yellow', 0.36));
      for (const a of [345, 362, 379, 396]) add(puff('s' + a, f, a, [lerp(-0.1, 0.1, (a % 3) / 2), 1.3, -0.55], 0.35, 22));
      break; }
    case 'steban': { // Kuya Steban with three bags of ice
      crowd(['steban']); P('steban', { pos: [-1.6, 0, -1.0], pose: 'hold', expr: 'grin' });
      put('cBag', [-1.6, 0.82, -0.62], 0, 1.0);
      add(pill('n', f, 414, 489, [-1.6, 2.55, -1.0], 'KUYA STEBAN', 'white')); add(pill('a', f, 446, 489, [-1.6, 0.25, -0.6], '3 SUPOT NG YELO!', 'blue', 0.34));
      break; }
    case 'torres': { // Mang Torres sings into the mic next to the videoke
      crowd(['torres', 'ninya', 'biboy', 'steban']); P('torres', { pos: [-3.0, 0, -2.8], yaw: 25, pose: 'point', expr: f % 30 < 15 ? 'laugh' : 'grin', armR: [-120, 0, 15] });
      put('cMic', [-2.8, 1.65, -2.45], 0, 1.2);
      add(pill('n', f, 494, 551, [-3.0, 2.55, -2.8], 'MANG TORRES', 'white')); add(pill('a', f, 515, 551, [-3.6, 1.9, -3.5], 'VIDEOKE!', 'purple', 0.34));
      break; }
    case 'ninya': { // Ninya: chicharon… and chismis (whispers to Kimberly)
      crowd(['ninya', 'kim']); const ch = f >= 600;
      P('ninya', { pos: [0.0, 0, -1.0], yaw: ch ? 30 : 0, pose: ch ? 'think' : 'hold', expr: ch ? 'smug' : 'happy' });
      P('kim', { pos: [0.75, 0, -1.2], yaw: -30, pose: 'idle', expr: ch ? 'wow' : 'smile' });
      if (!ch) put('cBowl', [0.0, 0.82, -0.62], 0, 1.1); else put('cBowl', [-0.35, 0.82, -0.9], 0, 1.0);
      add(pill('n', f, 556, 627, [0.0, 2.55, -1.0], 'NINYA', 'white')); add(pill('a', f, 578, 627, [-0.2, 0.3, -0.6], 'CHICHARON', 'yellow', 0.32)); add(pill('c', f, 602, 627, [0.5, 0.75, -0.6], '+ CHISMIS!', 'purple', 0.32));
      break; }
    case 'kids': { // Biboy and Jenny run to the store and back with bags
      const t = (f - 628) / 87, x = t < 0.5 ? lerp(4.6, 8.5, ss(t * 2)) : lerp(8.5, 4.8, ss(t * 2 - 1)), yaw = t < 0.5 ? 90 : -90;
      P('biboy', { pos: [x, 0, -2.2], yaw, pose: 'run', t: f / 14, expr: 'laugh' }); P('jenny', { pos: [x - 0.7 * (t < 0.5 ? 1 : -1), 0, -1.6], yaw, pose: 'run', t: f / 14 + 0.5, expr: 'grin' });
      if (t >= 0.5) put('cBags', [x - 0.2, 0.55, -1.95], 0, 0.8);
      add(pill('n1', f, 632, 715, [x, 1.95, -2.2], 'BIBOY', 'white', 0.26)); add(pill('n2', f, 636, 715, [x - 0.7 * (t < 0.5 ? 1 : -1), 1.95, -1.6], 'JENNY', 'white', 0.26));
      add(pill('a', f, 670, 715, [6.6, 2.9, -2.4], 'TAGA-BILI!', 'green', 0.36));
      break; }
    case 'wangbu': { // Wangbu with a bone
      crowd([]); dogAt([0.8, 0, -1.0], 0.35, { laugh: f < 748, chew: f >= 748 });
      put('cBone', [0.86, 0.68, -0.48], 0.4, 1.4);
      add(pill('n', f, 720, 750, [0.8, 1.35, -1.0], 'WANGBU', 'white', 0.22)); add(pill('a', f, 752, 793, [0.8, 1.35, -1.0], 'TAGA-UBOS NG BUTO!', 'yellow', 0.2));
      break; }
    case 'dennis': { // Dennis Caps: shades at night, holding the list
      crowd(['dennis']); P('dennis', { pos: [2.0, 0, -1.0], yaw: -10, pose: 'hold', expr: f < 884 ? 'smug' : 'talk' });
      put('cBook', [2.0, 1.12, -0.6], -0.1, 1.0); H.cBook.rotation.x = -0.25;
      add(pill('n', f, 800, 960, [2.0, 2.55, -1.0], 'DENNIS CAPS', 'white')); add(pill('s', f, 840, 960, [2.55, 2.2, -1.0], 'NAKA-SHADES KAHIT GABI', 'purple', 0.24));
      add(pill('l', f, 886, 960, [2.0, 0.45, -0.6], 'LISTAHAN NG AMBAG', 'red', 0.26));
      break; }
    case 'ako': { // Dams: no ambag, only his presence
      crowd([]); const shrug = f >= 989 && f < 1048;
      P('dams', { pos: [0, 0, -1.0], pose: f < 989 ? 'point' : shrug ? 'shrug' : f < 1091 ? 'idle' : 'cheer', expr: f < 989 ? 'wow' : shrug ? 'sad' : f < 1091 ? 'worried' : 'grin', armR: f < 989 ? [-60, 0, -60] : undefined });
      add(pill('n', f, 963, 1123, [0, 2.55, -1.0], 'DAMS (AKO)', 'white'));
      add(pill('w', f, 992, 1046, [0, 0.35, -0.6], 'WALANG AMBAG', 'red', 0.36));
      add(pill('p', f, 1092, 1123, [0, 0.35, -0.6], 'AMBAG: PRESENSYA', 'yellow', 0.36));
      add(burst('b', f, 1092, [0, 1.75, -1.1], 0.9));
      break; }
    case 'tagay': { // Dennis blocks Dams: walang ambag, walang tagay
      crowd(['dennis']); P('dams', { pos: [-0.2, 0, -1.0], yaw: 25, pose: f < 1170 ? 'idle' : 'shrug', expr: f < 1170 ? 'worried' : 'sad' });
      P('dennis', { pos: [1.0, 0, -1.1], yaw: -35, pose: 'point', expr: f < 1170 ? 'talk' : 'smug', armR: [-85, 0, 10 + 14 * Math.sin(f * 0.5)] });
      add(pill('t', f, 1140, 1248, [0.4, 2.65, -1.0], 'WALANG AMBAG, WALANG TAGAY!', 'red', 0.3));
      break; }
    case 'try': { // "Kaya sinubukan ko."
      crowd([]); P('dams', { pos: [0, 0, -1.0], pose: 'cheer', expr: 'angry' });
      add(pill('k', f, 1255, 1285, [0, 2.55, -1.0], 'SUBUKAN!', 'green'));
      break; }
    case 'ice': { // the ice melts on the way
      const t = win(f, 1286, 1350), melt = ss(win(f, 1300, 1345)), x = lerp(RX - 2.2, RX + 0.4, ss(win(f, 1286, 1335)));
      P('dams', { pos: [x, 0, 1.0], yaw: f < 1335 ? 90 : 0, pose: f < 1335 ? 'walk' : 'facepalm', t: f / 22, expr: melt < 0.6 ? 'happy' : 'shock' });
      if (melt < 0.98) { put('cMelt', [x + (f < 1335 ? 0.4 : 0), 0.9, 1.25], 0, 1); H.cMelt.scale.set(1, Math.max(0.02, 1 - melt), 1); }
      if (f >= 1318) { H.puddle.visible = true; H.puddle.position.set(x + 0.35, 0.065, 1.3); H.puddle.scale.setScalar(0.2 + 1.2 * ss(win(f, 1318, 1360))); }
      for (const a of [1305, 1316, 1327, 1338]) add(puff('d' + a, f, a, [x + 0.4, 0.8, 1.3], 0.25, 14));
      add(pill('a', f, 1338, 1370, [RX + 0.4, 2.55, 1.0], 'NATUNAW!', 'blue'));
      break; }
    case 'sing': { // Dams sings: score 12, everybody covers their ears
      crowd(['dams', 'torres', 'ninya', 'biboy', 'steban'], { pose: f >= 1428 ? 'facepalm' : 'idle', expr: f >= 1428 ? 'dizzy' : 'worried' });
      P('dams', { pos: [-3.0, 0, -2.6], yaw: 25, pose: 'point', expr: f % 24 < 12 ? 'laugh' : 'grin', armR: [-120, 0, 15] });
      put('cMic', [-2.8, 1.65, -2.25], 0, 1.2);
      add(pill('s', f, 1428, 1460, [-3.6, 2.1, -3.5], 'SCORE: 12', 'red', 0.34));
      add(dizzy('dz', f, 1430, 1460, [-1.95, 2.5, -2.7], 0.5));
      break; }
    case 'cook': { // proud pulutan… Wangbu eats it all
      crowd(['dams']); const eat = f >= 1508;
      P('dams', { pos: [0.0, 0, -1.0], pose: 'hold', expr: !eat ? 'happy' : f < 1530 ? 'shock' : 'cry' });
      put('cPlate', [0.0, 0.82, -0.62], 0, 1.1); H.cPlate.userData.food.forEach((m, i) => { m.visible = f < 1510 + i * 4; });
      const j = eat ? Math.sin(Math.PI * Math.min(1, (f - 1508) / 12)) : 0;
      dogAt([0.55, 0.55 * j, -0.45], -0.7, { chew: eat && f >= 1518, laugh: f >= 1540 });
      add(pill('p', f, 1470, 1506, [0, 2.55, -1.0], 'PULUTAN NI DAMS', 'yellow', 0.3));
      add(pill('w', f, 1525, 1555, [0.4, 2.55, -1.0], 'INUBOS NI WANGBU!', 'red', 0.3));
      add(burst('b', f, 1510, [0.3, 1.0, -0.4], 0.6));
      break; }
    case 'home': { // alone at home, at night
      const sitT = f >= 1631;
      P('dams', { pos: [IX - 0.2, sitT ? 0.12 : 0, sitT ? -1.0 : -0.4], yaw: sitT ? 10 : -20, pose: sitT ? 'sit' : 'idle', expr: f < 1699 ? 'sad' : 'cry', lean: sitT ? 8 : 0 });
      add(pill('b', f, 1704, 1771, [IX - 0.2, 2.2, -1.0], 'BAKIT AKO?', 'blue', 0.3));
      add(glowCard('w', [IX + 2.2, 2.0, -3.3], 1.6, 0.5, '160,200,255', 2));
      break; }
    case 'silent': { // the inuman without Dams: nobody laughs
      crowd([]); dogAt([0.8, 0, -1.0], 0.3, { sad: true });
      add(pill('w', f, 1814, 1853, [0, 3.1, -2.8], 'WALANG TUMATAWA…', 'white', 0.38));
      break; }
    case 'vkoff': { // the videoke is silent
      crowd([]); add(pill('t', f, 1860, 1903, [-3.6, 1.75, -3.4], 'TAHIMIK…', 'white', 0.24));
      break; }
    case 'beer': { // the beer is still full
      crowd([]); add(pill('p', f, 1912, 1978, [0, 1.55, -2.6], 'PUNO PA ANG BEER', 'yellow', 0.24));
      break; }
    case 'knock': { // Dennis knocks; Dams opens the door
      const open = ss(win(f, 2014, 2026)); H.door.position.x = DX + 0.9 * open;
      P('dennis', { pos: [DX + 0.9, 0, -4.6], yaw: -30, pose: f < 2010 ? 'point' : 'wave', expr: f < 2025 ? 'neutral' : 'grin', armR: f < 2010 ? [-90, 0, -20 + 25 * Math.abs(Math.sin(f * 0.6))] : undefined });
      if (open > 0.3) P('dams', { pos: [DX - 0.1, 0, -5.4], yaw: 15, pose: 'idle', expr: f < 2050 ? 'sad' : 'wow' });
      for (const a of [1990, 1998, 2006]) add(burst('k' + a, f, a, [DX + 0.3, 1.5, -5.7], 0.4, '#ffffff', 8));
      add(pill('t', f, 2027, 2099, [DX + 0.9, 2.55, -4.6], 'WALANG SAYA PAG WALA KA', 'yellow', 0.24));
      break; }
    case 'open-list': { // Dennis opens the notebook
      P('dennis', { pos: [DX + 0.5, 0, -5.2], yaw: 0, pose: 'hold', expr: 'smile' });
      put('cBook', [DX + 0.5, 1.12, -4.82], 0, 1.0); H.cBook.rotation.x = -0.25;
      break; }
    case 'page': { // the page: the last line lights up
      const show = ss(win(f, 2190, 2206)), hl = ss(win(f, 2240, 2258));
      add(fx('pg', [DX + 0.5, 1.3, -4.6], 1.7, 'pg' + Math.round(show * 10) + Math.round(hl * 10), (g) => drawPage(g, hl, show), { res: [1024, 1400], order: 4, soft: false }));
      if (hl > 0.5) add(glowCard('pgg', [DX + 0.5, 0.85, -4.65], 1.2, 0.35 * hl, '255,214,64', 3));
      add(burst('pb', f, 2244, [DX + 0.5, 0.85, -4.5], 0.9, '#fff3b0'));
      break; }
    case 'sundo': { // now they fetch him: everyone cheers, Dams walks in like a VIP
      crowd(['dennis', 'steban']); const t = ss(win(f, 2290, 2370));
      P('dams', { pos: [lerp(2.8, 0.0, t), 0, lerp(0.8, -1.2, t)], yaw: lerp(-60, 0, t), pose: t < 1 ? 'walk' : 'cheer', t: f / 24, expr: 'laugh' });
      P('dennis', { pos: [lerp(3.6, 0.9, t), 0, lerp(0.6, -1.5, t)], yaw: lerp(-60, -20, t), pose: t < 1 ? 'walk' : 'point', t: f / 24 + 0.5, expr: 'grin' });
      P('steban', { pos: [lerp(2.0, -0.9, t), 0, lerp(1.0, -1.5, t)], yaw: lerp(-60, 20, t), pose: t < 1 ? 'walk' : 'cheer', t: f / 24 + 0.25, expr: 'laugh' });
      dogAt([1.5, 0, -0.6], 0.3, { laugh: true });
      add(pill('v', f, 2352, 2400, [0.0, 2.6, -1.2], 'VIP: PRESENSYA!', 'yellow', 0.34));
      add(confetti('cf', f, 2340, 2400, [0, 2.0, -1.0], 4));
      break; }
    case 'outro': { // "Anong meron sa lugar n'yo?"
      crowd([], { expr: 'laugh' }); P('dams', { pos: [0, 0, -1.0], pose: f < 2440 ? 'point' : 'wave', expr: 'grin', armR: f < 2440 ? [-80, 0, 5] : undefined });
      add(shout('q', f, 2404, TOTAL, [0, 2.6, -1.0], "ANONG MERON SA LUGAR N'YO?", '#ffffff', 0.3));
      break; }
    case 'thumb': {
      crowd([], { pose: 'cheer', expr: 'laugh' }); P('dams', { pos: [0, 0, -1.4], pose: 'shrug', expr: 'grin', blink: false });
      dogAt([0.9, 0, -0.8], 0.4, { laugh: true });
      break; }
  }
  for (const b of H.bulbs) b.visible = true;
  return A;
};

export const lookAt = (f) => {
  let flash = 0;
  for (const [a, b] of FLASHES) if (f >= a && f <= b) { const m = (a + b) / 2; flash = Math.max(flash, 1 - Math.abs(f - m) / ((b - a) / 2 + 0.5)); }
  return { flash: clamp(flash) * 0.7 };
};
