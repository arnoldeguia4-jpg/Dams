// Sets: the Thames with Parliament on its bank (x 0), the debating chamber (x CX), Bazalgette's sewer tunnel (x TX).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

export const CX = 120, TX = 240, RIVER_Z = -14;
const signTex = (lines, { w = 1024, h = 512, bg = '#e9d6a8', fg = '#3a2216', font = 'bold 150px Georgia, serif', small = 'bold 92px Georgia, serif' } = {}) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,80,40,0.35)'; g.lineWidth = 4; for (let y = 30; y < h; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 6); g.stroke(); }
  g.strokeStyle = '#3a2216'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = i ? small : font; g.fillText(t, w / 2, h * (lines.length === 1 ? 0.52 : 0.36 + 0.34 * i), w - 90); });
  return P.ctex(c, false); };


const waterTex = (col) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = P.rng(3);
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 18, y); g.stroke(); }
  const t = P.ctex(c); t.repeat.set(30, 6); return t; };

export const build = () => {
  const H = {};
  const M = { stone: toon('#b8ab90'), stoneD: toon('#8a7e68'), roof: toon('#5a6a7a'), brick: toon('#9a5a3a'), brickD: toon('#7a4430'), wood: toon('#8a5a34'), green: toon('#3f6a4a'),
    cobble: toon('#ffffff', P.planks('#8a8478', 2, 10)), gold: toon('#e2b23a'), clock: toon('#f4f1ea'), curtain: toon('#8a2a3a'), glass: unlit('#bcd4e0') };
  // ===== river + banks (x 0) =====
  tbox(400, 0.2, 34, M.cobble, { y: -0.1, z: 13 });                                   // near bank / street
  tbox(400, 1.2, 0.6, M.stoneD, { y: -0.4, z: -4.2 });                               // near embankment wall
  H.water = plane(400, 22, unlit('#ffffff', waterTex('#5a7a3a')), { y: -0.6, z: RIVER_Z, rx: -Math.PI / 2 });
  H.clean = plane(400, 22, unlit('#ffffff', waterTex('#4f8fc4')), { y: -0.59, z: RIVER_Z, rx: -Math.PI / 2 }); H.clean.visible = false;
  tbox(400, 0.2, 62, M.cobble, { y: -0.1, z: -55 });                                 // far bank
  // Parliament on the far bank: long gothic block, towers, clock tower
  const PZ = -42; const Pg = group({ z: PZ });
  tbox(60, 9, 8, M.stone, { y: 4.5, parent: Pg }); for (let i = 0; i < 20; i++) { tbox(0.8, 3.2, 0.1, M.glass, { x: -28 + i * 3, y: 3.2, z: 4.05, parent: Pg }); tbox(0.8, 2.2, 0.1, M.glass, { x: -28 + i * 3, y: 7.2, z: 4.05, parent: Pg }); }
  for (let i = 0; i < 16; i++) cone(0.5, 2.2, M.stoneD, { x: -30 + i * 4, y: 10.1, z: 3.4, parent: Pg, seg: 4 });
  const tower = (x, h, w) => { tbox(w, h, w, M.stone, { x, y: h / 2, z: 0, parent: Pg }); cone(w * 0.75, w * 1.4, M.roof, { x, y: h + w * 0.7, z: 0, parent: Pg, seg: 4 }); };
  tower(-26, 22, 7); tower(4, 16, 5);
  // the clock tower
  tbox(4.4, 26, 4.4, M.stone, { x: 28, y: 13, z: 2, parent: Pg }); const cl = cyl(1.6, 1.6, 0.2, M.clock, { x: 28, y: 22, z: 4.3, parent: Pg, seg: 24 }); cl.rotation.x = Math.PI / 2;
  cone(3.2, 6, M.roof, { x: 28, y: 29, z: 2, parent: Pg, seg: 4 }); tbox(4.6, 1.2, 4.6, M.gold, { x: 28, y: 25.5, z: 2, parent: Pg });
  // houses on the near side (behind the camera they rarely show), lamp posts on the street
  for (let i = 0; i < 0; i++) { const lp = group({ x: -21 + i * 6, z: -3.4 }); cyl(0.07, 0.09, 3.2, toon('#2a2a30'), { y: 1.6, parent: lp, seg: 8 }); sph(0.25, toon('#f4e6b0'), { y: 3.3, parent: lp, seg: 10 }); }
  for (let i = 0; i < 10; i++) { tbox(5.5, 7 + (i % 3) * 1.5, 5, i % 2 ? M.brick : M.brickD, { x: -27 + i * 6, y: 3.6, z: 16 }); }
  // newspaper board
  H.paper = plane(2.4, 1.6, unlit('#ffffff', signTex(['THE GREAT STINK', 'LONDON • 1858'], { bg: '#f4ecd8', fg: '#2a1a14' })), { x: 3.2, y: 1.8, z: 2.6, ry: -0.35 });
  tbox(0.1, 1.8, 0.1, M.wood, { x: 3.2, y: 0.9, z: 2.5 });
  // ===== debating chamber (x CX) =====
  const C = group({ x: CX });
  tbox(18, 0.2, 14, toon('#6a4a2a'), { y: -0.1, parent: C }); tbox(18, 7, 0.3, toon('#c9b48a'), { y: 3.5, z: -5, parent: C });
  for (const sd of [-1, 1]) for (let r = 0; r < 3; r++) tbox(5.5, 0.5 + r * 0.45, 0.9, M.green, { x: sd * 4.6, y: 0.25 + r * 0.22, z: -1.5 - r * 0.95, parent: C });
  H.curtains = []; for (const x of [-4.5, 0, 4.5]) { tbox(2.2, 3.4, 0.1, M.glass, { x, y: 4.0, z: -4.8, parent: C }); for (const sd of [-1, 1]) { const ct = tbox(1.2, 3.8, 0.12, M.curtain, { x: x + sd * 1.25, y: 4.0, z: -4.7, parent: C }); H.curtains.push(ct); } }
  tbox(3.0, 1.0, 1.0, M.wood, { y: 0.5, z: -3.8, parent: C });
  // ===== sewer tunnel (x TX) =====
  const T = group({ x: TX }); const tube = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 80, 24, 1, true, Math.PI * 0.5, Math.PI), toon('#9a5a3a')); tube.material.side = THREE.BackSide; tube.rotation.x = Math.PI / 2; tube.rotation.z = Math.PI; tube.position.set(0, 0.4, -30); T.add(tube); tube.receiveShadow = true;
  tbox(6, 0.2, 80, toon('#6a5a4a'), { y: 0.3, z: -30, parent: T }); plane(1.6, 80, unlit('#5a7a8a'), { y: 0.42, z: -30, rx: -Math.PI / 2, parent: T });
  for (let i = 0; i < 12; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.12, 6, 24, Math.PI), toon('#7a4430')); ring.position.set(0, 0.4, -i * 6); T.add(ring); }
  H.lamp = new THREE.PointLight('#ffd890', 2.0, 12, 1.5); H.lamp.position.set(TX, 2.4, -2); scene.add(H.lamp);
  return H;
};
