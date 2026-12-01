// LUGAR "Zumba sa Silong": recreation of the user's dance clip with the LUGAR cast. Ninya (beige top, denim shorts) and Roger (striped tee, mole)
// dance zumba under a tin roof, filmed by a phone propped low; Mang Jhano walks past behind them twice. No narration (music only). TOTAL 1440.
import { THREE, scene, ss, easeOut, back, win, clamp, lerp, tbox, cyl, sph, group } from './engine.js';
import { makeBlocky, pose, soft } from './blocky.js';
import { fx } from './cast.js';

export const TOTAL = 1440;
export const BPM = 125, BF = 30 * 60 / BPM;                 // frames per beat (14.4)
export const FLASHES = [];
const D = Math.PI / 180;

// ---------------- shots ----------------
const k = (f, pos, look, fov = 60, o = {}) => ({ f, pos, look, fov, ...o });
const N0 = () => ({ c: 0 });
const PH = [-0.05, 0.8, 3.2], PL = [-0.1, 1.45, -0.6];         // the propped phone and where it points
export const SHOTS = [
  { id: 'dance', a: 0, b: 1289, light: 'lugar', at: [0, 1, -1], span: 8, cam: [k(0, PH, PL, 62), k(1289, PH, PL, 62)], dof: N0 },
  { id: 'grab', a: 1290, b: 1349, light: 'lugar', at: [0, 1, -1], span: 8, cam: [k(1290, PH, PL, 62), k(1312, [0.1, 1.3, 1.6], [0.6, 3.2, -0.4], 70, { ease: ss }), k(1330, [-0.3, 1.5, 1.2], [-1.2, 3.0, 0.5], 72, { ease: ss }), k(1349, [0, 1.2, 1.5], [0, 1.6, -0.2], 58, { ease: ss })], dof: N0 },
  { id: 'ninya', a: 1350, b: TOTAL - 1, light: 'lugar', at: [0, 1, -1], span: 8, cam: [k(1350, [0, 1.2, 1.5], [0, 1.6, -0.2], 58), k(TOTAL, [0, 1.15, 1.3], [0, 1.6, -0.2], 58)], dof: N0 },
  { id: 'thumb', a: 9000, b: 9000, light: 'lugar', at: [0, 1, -1], span: 8, cam: [k(9000, [0.1, 0.85, 3.5], [0.15, 1.45, -0.8], 58)], dof: N0 },
];
// phone-in-hand wobble on the propped camera
for (const S of SHOTS) S.cam = S.cam.map((c) => c);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 1];

// ---------------- set ----------------
const tinTex = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  for (let x = 0; x < 256; x++) { const v = 150 + 60 * Math.sin(x / 256 * Math.PI * 2 * 16); g.fillStyle = `rgb(${v},${v + 4},${v + 8})`; g.fillRect(x, 0, 1, 64); }
  g.fillStyle = 'rgba(120,90,60,0.18)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 256, Math.random() * 64, 6, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 6); return t; };
const plankTex = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const cols = ['#c8b493', '#bba783', '#d4c3a3', '#b09c7a', '#cdbb99'];
  for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 5]; g.fillRect(i * 32, 0, 32, 256); g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(i * 32, 0, 2, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1); return t; };

export const setup = () => {
  const H = {}, R = {};
  const M = (c) => soft(c);
  // floor + yard light behind
  tbox(40, 0.1, 40, M('#a49f96'), { y: -0.05 });
  // back wall: wooden planks on the left, painted white boards on the right
  const wall = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.2, 0.12), new THREE.MeshStandardMaterial({ map: plankTex(), roughness: 0.85 })); wall.position.set(-1.6, 1.6, -3.3); wall.receiveShadow = true; scene.add(wall);
  tbox(4.2, 3.2, 0.12, M('#e4e2dc'), { x: 3.2, y: 1.6, z: -3.3 });
  tbox(0.12, 3.2, 5.0, M('#e4e2dc'), { x: 3.6, y: 1.6, z: -0.8 });          // right side wall
  // wooden posts
  for (const [x, z] of [[-3.4, -3.1], [1.1, -3.1], [-3.4, 0.9]]) tbox(0.16, 3.2, 0.16, M('#7a5a3a'), { x, y: 1.6, z });
  // tin roof seen from below, with rafters and purlins (sloping down toward the camera)
  const roof = group({ y: 2.95, z: -0.4 }); roof.rotation.x = -0.18; H.roof = roof;
  const tin = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), new THREE.MeshStandardMaterial({ map: tinTex(), roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide })); tin.rotation.x = Math.PI / 2; tin.position.y = 0.12; roof.add(tin);
  for (let i = -4; i <= 4; i++) { const r = tbox(0.1, 0.12, 9, M('#6a4a2a'), { x: i * 1.15, parent: roof }); r.castShadow = false; }
  for (let j = -3; j <= 3; j++) { const p = tbox(10, 0.08, 0.08, M('#7a5a3a'), { z: j * 1.3, y: -0.06, parent: roof }); p.castShadow = false; }
  roof.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  // clothesline with colourful clothes (back left)
  cyl(0.008, 0.008, 3.0, M('#3a3a3a'), { x: -1.8, y: 2.35, z: -2.9, rz: Math.PI / 2, seg: 4 });
  const cl = ['#e2453c', '#f2c440', '#3fa0d8', '#7a4ad0', '#36b85a', '#e88aa8', '#2b4c9a'];
  for (let i = 0; i < 7; i++) tbox(0.34, 0.55 + (i % 3) * 0.12, 0.03, M(cl[i]), { x: -3.1 + i * 0.4, y: 2.05 - (i % 3) * 0.06, z: -2.9 });
  // blue water gallons (right back) + a little table with jars (left back)
  for (const [x, z] of [[1.8, -2.8], [2.25, -2.75], [2.0, -2.35]]) { cyl(0.2, 0.2, 0.5, M('#3f7ad9'), { x, y: 0.25, z, seg: 14 }); cyl(0.06, 0.06, 0.08, M('#2b4c9a'), { x, y: 0.54, z, seg: 8 }); }
  tbox(1.2, 0.06, 0.6, M('#b8794f'), { x: -2.4, y: 0.8, z: -2.7 }); for (const [x, z] of [[-2.9, -2.9], [-1.9, -2.9], [-2.9, -2.5], [-1.9, -2.5]]) tbox(0.06, 0.8, 0.06, M('#6a4428'), { x, y: 0.4, z });
  cyl(0.12, 0.12, 0.3, M('#4fa86a'), { x: -2.6, y: 0.98, z: -2.7, seg: 12 }); cyl(0.1, 0.1, 0.2, M('#e2d040'), { x: -2.2, y: 0.93, z: -2.65, seg: 12 });
  // a hanging bag on the wall (like in the clip)
  tbox(0.3, 0.42, 0.1, M('#5aa0d8'), { x: 2.6, y: 1.6, z: -3.2 });
  // cast (looks copied from the clip)
  R.ninya = makeBlocky({ name: 'Ninya', skin: '#c99a72', shirt: '#e6d2a4', sleeves: '#e6d2a4', pants: '#5f86b8', shorts: 0.34, hair: 'long', hairColor: '#3a2a20', seed: 5 });
  R.roger = makeBlocky({ name: 'Roger', skin: '#b8794f', stripes: ['#dcdcd8', '#6a6a70', 6], pants: '#1e2440', shorts: 0.62, hair: 'blocky', hairColor: '#1a1414', mole: true, seed: 14 });
  R.jhano = makeBlocky({ name: 'Mang Jhano', skin: '#a8704a', shirt: '#e8e6e0', sleeves: '#e8e6e0', pants: '#4f8a4a', shorts: 0.6, hair: 'blocky', hairColor: '#2a2420', moustache: '#2a201a', belly: 1.2, seed: 2 });
  return { H, R };
};

// ---------------- dance moves ----------------
const rot = (o, x = 0, y = 0, z = 0) => o.rotation.set(x * D, y * D, z * D);
/** apply a zumba move on top of the idle pose. beat-locked; ph shifts the phase per dancer */
const dance = (rig, f, move, o = {}) => {
  const b = f / BF + (o.ph || 0), s = Math.sin(Math.PI * b), a = Math.abs(s), e = o.energy ?? 1;
  const { arms, legs, hips, body } = rig;
  // feet + hips on every move: step-touch with a bounce, body twist
  rot(legs.L, 14 * Math.max(0, s) * e); rot(legs.R, 14 * Math.max(0, -s) * e);
  hips.position.y = rig.legH + 0.035 * a * e; rot(body, 2, 10 * s * e, 6 * s * e);
  const A = (L, R) => { rot(arms.L.sh, ...L); rot(arms.R.sh, ...R); };
  switch (move) {
    case 'sway': A([-25 - 25 * s, 0, -25 + 10 * s], [-25 + 25 * s, 0, 25 + 10 * s]); break;
    case 'swing': A([55 * s, 0, -14], [-55 * s, 0, 14]); break;
    case 'cross': A([-80, 0, 38 + 6 * s], [-80, 0, -38 - 6 * s]); break;
    case 'clap': A([-70, 0, 12 + 18 * a], [-70, 0, -12 - 18 * a]); break;
    case 'punch': A([-20, 0, -35], [-10, 0, 150 + 18 * s]); break;
    case 'punchL': A([-10, 0, -150 - 18 * s], [-20, 0, 35]); break;
    case 'both': A([0, 0, -150 - 14 * s], [0, 0, 150 + 14 * s]); break;
    case 'point': A([-25, 0, -18], [-78 + 18 * s, 0, 22]); break;
    case 'pointSide': A([-45, 0, -20], [-10, 0, 85 + 12 * s]); break;
    case 'shh': A([-15, 0, -12], [-148, 0, -30]); rot(body, 2, 0, 0); break;
    case 'hair': A([-15, 0, -42], [-35, 0, 160 + 8 * s]); break;
    case 'roll': A([-90 + 20 * Math.sin(Math.PI * b * 2), 0, 30], [-90 - 20 * Math.sin(Math.PI * b * 2), 0, -30]); break;
    case 'walk': { const t = f / 18; rot(legs.L, 28 * Math.sin(t * Math.PI)); rot(legs.R, -28 * Math.sin(t * Math.PI)); hips.position.y = rig.legH + 0.02 * Math.abs(Math.sin(t * Math.PI)); rot(body);
      A([-26 * Math.sin(t * Math.PI), 0, -5], [26 * Math.sin(t * Math.PI), 0, 5]); break; }
  }
};
// move schedule (frames), same beats as the clip
const ROGER = [[0, 'sway'], [150, 'swing'], [300, 'sway'], [330, 'cross'], [390, 'clap'], [510, 'swing'], [600, 'both'], [660, 'punch'], [690, 'point'], [780, 'pointSide'], [870, 'sway'],
  [960, 'roll'], [1050, 'swing'], [1080, 'shh'], [1110, 'point'], [1170, 'pointSide'], [1200, 'sway']];
const NINYA = [[0, 'hair'], [90, 'sway'], [300, 'swing'], [420, 'clap'], [510, 'sway'], [600, 'punchL'], [690, 'sway'], [780, 'both'], [840, 'swing'], [960, 'sway'], [1050, 'clap'], [1110, 'hair'], [1170, 'sway'], [1350, 'hair']];
const moveAt = (L, f) => { let m = L[0][1]; for (const [a, mv] of L) if (f >= a) m = mv; return m; };
const RFACE = [[0, 'smug'], [240, 'smile'], [420, 'grin'], [600, 'smug'], [720, 'laugh'], [900, 'grin'], [1080, 'smug'], [1110, 'grin'], [1200, 'laugh']];
const NFACE = [[0, 'happy'], [120, 'grin'], [500, 'laugh'], [700, 'happy'], [900, 'laugh'], [1100, 'grin'], [1350, 'happy']];

// ---------------- per frame ----------------
const FRONT = [0.1, 0, -0.25], BACKL = [-0.8, 0, -1.1], BACKR = [0.85, 0, -1.0];
export const frameAt = (f, H, R) => {
  const S = shotAt(f), cards = [];
  const ff = S.id === 'thumb' ? 605 : f;
  // Ninya in front at the start, Roger steps in at 3 s and she drifts back-left
  const sw = ss(win(ff, 90, 150));
  const back2 = S.id === 'ninya' ? 0 : sw;
  const nPos = [lerp(FRONT[0], BACKL[0], back2), 0, lerp(FRONT[2], BACKL[2], back2)];
  const rPos = [lerp(BACKR[0], FRONT[0] + 0.05, sw), 0, lerp(BACKR[2], FRONT[2], sw)];
  pose(R.ninya, ff, { pos: nPos, yaw: lerp(0, 14, back2), pose: 'idle', expr: moveAt(NFACE, ff), look: [0, 5] });
  dance(R.ninya, ff, moveAt(NINYA, ff), { ph: 0.15 });
  pose(R.roger, ff, { pos: rPos, yaw: lerp(-14, 0, sw), pose: 'idle', expr: S.id === 'thumb' ? 'grin' : moveAt(RFACE, ff), look: [0, 6] });
  dance(R.roger, ff, moveAt(ROGER, ff), { energy: ff < 150 ? 0.6 : 1 });
  if (S.id === 'ninya') R.roger.root.visible = false;
  // Mang Jhano walks past behind them twice (right side ~23 s, across the middle ~32 s)
  R.jhano.root.visible = false;
  for (const [a, b, x0, x1, z] of [[670, 770, 2.2, 0.3, -2.0], [950, 1040, -2.6, 2.6, -2.3]]) if (f >= a && f <= b && S.id === 'dance') {
    const t = (f - a) / (b - a); pose(R.jhano, f, { pos: [lerp(x0, x1, t), 0, z], yaw: x1 > x0 ? 90 : -90, pose: 'idle', expr: 'smile', look: [x1 > x0 ? -25 : 25, 0] }); dance(R.jhano, f, 'walk'); R.jhano.root.visible = true;
  }
  if (S.id === 'thumb') { pose(R.jhano, 9000, { pos: [1.45, 0, -2.0], yaw: -40, pose: 'idle', expr: 'shock', look: [10, 0] }); dance(R.jhano, 30, 'walk'); R.jhano.root.visible = true; }
  return cards;
};

export const lookAt = (f) => ({ flash: 0 });
