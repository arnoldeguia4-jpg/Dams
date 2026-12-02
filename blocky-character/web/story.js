// Character sheet: a blocky (LUGAR-style) version of the user's photo. Messy fringe hair, tan skin, cheek mole by the nose, thin moustache,
// black V-neck tee, night street with a roll-up metal shutter behind. Frames 0..5 are separate sheet shots.
import { THREE, scene, ss, win, clamp, lerp, tbox, cyl, sph, group } from './engine.js';
import { makeBlocky, pose, soft } from './blocky.js';

export const TOTAL = 6;
export const FLASHES = [];
const k = (f, pos, look, fov = 40) => ({ f, pos, look, fov });
const N0 = () => ({ c: 0 });
const Z = -1.2;
const cams = [
  [[0.05, 1.75, Z + 2.2], [0, 1.62, Z], 38],     // 0 MCU, talking like the photo
  [[0.1, 1.2, Z + 4.4], [0, 1.0, Z], 44],        // 1 full body
  [[1.9, 1.35, Z + 3.4], [0, 1.05, Z], 44],      // 2 three-quarter, waving
  [[3.6, 1.2, Z + 0.1], [0, 1.05, Z], 40],       // 3 side
  [[0.05, 1.75, Z + 2.1], [0, 1.62, Z], 38],     // 4 MCU, laughing
  [[0.05, 1.75, Z + 2.1], [0, 1.62, Z], 38],     // 5 MCU, shocked
];
export const SHOTS = cams.map(([p, l, fov], i) => ({ id: 's' + i, a: i, b: i, light: 'lugarNight', at: [0, 1, Z], span: 6, cam: [k(i, p, l, fov), k(i + 1, p, l, fov)], dof: N0 }));
export const shotAt = (f) => SHOTS[clamp(Math.round(f), 0, SHOTS.length - 1)];

const shutterTex = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  for (let y = 0; y < 256; y++) { const v = 150 + 45 * Math.sin(y / 256 * Math.PI * 2 * 24); g.fillStyle = `rgb(${v},${v + 2},${v + 6})`; g.fillRect(0, y, 64, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); return t; };
const sackTex = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); const cols = ['#3fa060', '#f4f1ea', '#e2c440', '#f4f1ea', '#c2453c', '#f4f1ea'];
  for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 6]; g.fillRect(i * 16, 0, 16, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export const setup = () => {
  const H = {}, R = {};
  tbox(30, 0.1, 30, soft('#5a5a60'), { y: -0.05 });
  const sh = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 0.1), new THREE.MeshStandardMaterial({ map: shutterTex(), roughness: 0.5, metalness: 0.4 })); sh.position.set(0, 2, -3.2); sh.receiveShadow = true; scene.add(sh);
  tbox(8.4, 0.3, 0.4, soft('#3a3a40'), { y: 4.1, z: -3.1 });
  const sack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 0.5), new THREE.MeshStandardMaterial({ map: sackTex(), roughness: 0.8 })); sack.position.set(-2.2, 0.5, -2.8); scene.add(sack);
  // a little plastic table + warm string-light glow at the right
  tbox(1.2, 0.06, 0.8, soft('#e8e6e0'), { x: 2.6, y: 0.75, z: -2.2 }); for (const [x, z] of [[2.1, -2.5], [3.1, -2.5], [2.1, -1.9], [3.1, -1.9]]) tbox(0.05, 0.75, 0.05, soft('#e8e6e0'), { x, y: 0.37, z });
  const lamp = new THREE.PointLight(0xffd9a0, 6, 12); lamp.position.set(2.5, 3, 0.5); scene.add(lamp);
  R.guy = makeBlocky({ name: 'Dennis Caps', skin: '#d39a6e', shirt: '#1e2028', sleeves: '#1e2028', vneck: true, pants: '#2a2c38', hair: 'messy', hairColor: '#2a1c16', bungi: true, thinStache: true, shades: true, seed: 21 });
  return { H, R };
};

export const frameAt = (f, H, R) => {
  const i = clamp(Math.round(f), 0, 5), D = Math.PI / 180;
  const P = [
    { pose: 'idle', expr: 'talk', armR: [-75, 0, -20], armL: [-60, 0, 25], look: [0, 4] },
    { pose: 'idle', expr: 'grin' },
    { pose: 'wave', expr: 'grin', yaw: 20 },
    { pose: 'idle', expr: 'smile', yaw: 0 },
    { pose: 'idle', expr: 'laugh', armR: [-60, 0, -30], armL: [-60, 0, 30] },
    { pose: 'idle', expr: 'shock', armR: [-120, 0, -20], armL: [-120, 0, 20] },
  ][i];
  pose(R.guy, 30, { pos: [0, 0, Z], yaw: P.yaw || 0, pose: P.pose, t: 0.3, expr: P.expr, armL: P.armL, armR: P.armR, look: P.look, blink: false });
  return [];
};
export const lookAt = () => ({ flash: 0 });
