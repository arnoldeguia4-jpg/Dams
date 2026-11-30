// "Why Are Stop Signs Red?" sets: modern-ish intersection (origin), Detroit 1915 street (x 150), highway office (x -150),
// paint lab (x 300), signals yard (x 450).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group, ndCardMat } from './engine.js';
import * as P from './paint.js';
import { drawStop, drawShapes, drawFadeGauge } from './cast.js';

const M = { wood: toon('#8a5a34'), dark: toon('#2a2a30'), iron: toon('#4a4a52'), road: toon('#3a3a40'), walk: toon('#b8b0a0'), green: toon('#3f6a3a'), brick: toon('#ffffff', P.brick('#9a5a44', 4)) };
const dyn = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = P.ctex(c, false); let key = null;
  return { tex: t, set: (k, ...a) => { if (k === key) return; key = k; const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, ...a); t.needsUpdate = true; } }; };
const signPost = (x, z, S, parent, h = 2.1, size = 0.9) => { const g = group({ x, z, parent }); cyl(0.04, 0.04, h, M.iron, { y: h / 2, parent: g, seg: 6 });
  const m = plane(size, size, toon('#ffffff', S.tex, { alphaTest: 0.5, side: THREE.DoubleSide }), { y: h + size * 0.35, z: 0.05, parent: g }); m.castShadow = true; m.userData.nd = ndCardMat(S.tex); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: S.tex, alphaTest: 0.5 }); return g; };
export const makeCar = (col, parent) => { const C = group({ parent }); tbox(2.6, 0.6, 1.3, toon(col), { y: 0.75, parent: C }); tbox(1.2, 0.9, 1.2, toon(col), { x: -0.4, y: 1.45, parent: C }); tbox(1.3, 0.08, 1.3, M.dark, { x: -0.4, y: 1.94, parent: C });
  tbox(0.06, 0.55, 1.0, toon('#bcd8ef'), { x: 0.22, y: 1.45, parent: C }); for (const x of [-0.85, 0.85]) for (const z of [-0.66, 0.66]) cyl(0.34, 0.34, 0.16, M.dark, { x, y: 0.34, z, rx: Math.PI / 2, parent: C, seg: 14 });
  for (const z of [-0.45, 0.45]) sph(0.12, unlit('#ffe9a0'), { x: 1.32, y: 0.92, z, parent: C, seg: 8 }); return C; };
const bld = (x, z, w, h, col, parent) => { const g = group({ x, z, parent }); tbox(w, h, 4, toon(col), { y: h / 2, parent: g }); tbox(w + 0.3, 0.4, 4.3, M.dark, { y: h + 0.2, parent: g });
  for (let i = 0; i < Math.floor(w / 1.6); i++) for (let j = 0; j < Math.floor(h / 2.4); j++) tbox(0.8, 1.2, 0.08, toon('#3a4a5a'), { x: -w / 2 + 1 + i * 1.6, y: 1.6 + j * 2.4, z: 2.02, parent: g }); return g; };

export const build = () => {
  const H = {};
  for (let i = 0; i < 7; i++) { const c = plane(46, 20, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -150 + i * 100, y: 60 + (i % 3) * 12, z: -240 }); c.userData.noND = true; }
  // ---------------- intersection (origin) ----------------
  tbox(300, 0.1, 200, toon('#ffffff', P.grass('#7a9a4a', 7)), { y: -0.06, tm: 8 });
  tbox(80, 0.04, 5, M.road, { y: 0.0, z: 0 }); tbox(5, 0.04, 80, M.road, { y: 0.0, x: 0 });
  for (let i = -8; i <= 8; i++) if (Math.abs(i) > 1) { tbox(1.2, 0.05, 0.15, toon('#e8e2d2'), { x: i * 2.4, y: 0.01, z: 0 }); tbox(0.15, 0.05, 1.2, toon('#e8e2d2'), { x: 0, y: 0.01, z: i * 2.4 }); }
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) tbox(16, 0.15, 16, M.walk, { x: sx * 10.5, y: 0.04, z: sz * 10.5 });
  const cols = ['#e8c86a', '#c9d8e8', '#e8b0a0', '#c8e0b0', '#e9dcc0'];
  for (let i = 0; i < 4; i++) { bld(-18 + i * 5.5 - (i > 1 ? -11 : 0), -9, 4.6, 5 + (i % 2) * 2.5, cols[i]); }
  H.sign = dyn(512, 512, (g, s) => drawStop(g, s));
  H.post = signPost(2.9, 2.9, H.sign);
  H.carA = makeCar('#2b4c9a'); H.carA.position.set(-30, 0, 1.2); H.carB = makeCar('#c0353a'); H.carB.position.set(1.2, 0, -30); H.carB.rotation.y = -Math.PI / 2;
  // ---------------- Detroit 1915 (x 150) ----------------
  const D = group({ x: 150 });
  tbox(80, 0.04, 5, M.road, { y: 0.0, parent: D }); tbox(80, 0.15, 3, toon('#a89a88'), { y: 0.04, z: 3.8, parent: D }); tbox(80, 0.15, 3, toon('#a89a88'), { y: 0.04, z: -3.8, parent: D });
  for (let i = 0; i < 6; i++) bld(-15 + i * 6, -7.5, 5.4, 6 + (i % 3) * 2, ['#9a5a44', '#a86a4a', '#8a4a3a'][i % 3], D);
  H.sq = dyn(512, 512, (g) => drawStop(g, { shape: 'sq', era: 'white' })); H.sq.set(1);
  signPost(152.6, 2.9, H.sq, null, 2.0, 0.75);
  H.carD = makeCar('#24222a', D); H.carD.position.set(-20, 0, 1.0);
  for (let i = 0; i < 5; i++) { const l = group({ x: -12 + i * 6, z: 2.6, parent: D }); cyl(0.05, 0.06, 3.4, M.iron, { y: 1.7, parent: l, seg: 6 }); sph(0.2, unlit('#ffe9a0'), { y: 3.5, parent: l, seg: 8 }); }
  // ---------------- office (x -150) ----------------
  const O = group({ x: -150 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#7a5a3a', 41, 6)), { y: 0.06, parent: O, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#d8cdb0', 42)), { y: 2.5, z: -3, parent: O });
  H.shapes = dyn(1000, 1250, (g, s) => drawShapes(g, s));
  tbox(1.7, 2.1, 0.06, M.wood, { x: -150, y: 2.6, z: -2.9 }); plane(1.6, 2.0, unlit('#ffffff', H.shapes.tex), { x: -150, y: 2.6, z: -2.84 });
  tbox(3, 0.1, 1.1, M.wood, { y: 0.92, z: -1.4, parent: O }); tbox(2.9, 0.86, 1.0, toon('#5a3a22'), { y: 0.45, z: -1.4, parent: O });
  // ---------------- paint lab (x 300) ----------------
  const L = group({ x: 300 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#6a4a32', 51, 6)), { y: 0.06, parent: L, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#c9c0a8', 52)), { y: 2.5, z: -3, parent: L });
  tbox(3, 0.1, 1.1, M.wood, { y: 0.92, z: -1.6, parent: L }); tbox(2.9, 0.86, 1.0, toon('#5a3a22'), { y: 0.45, z: -1.6, parent: L });
  H.cans = []; for (let i = 0; i < 3; i++) { const c = group({ x: -0.8 + i * 0.8, y: 0.97, z: -1.6, parent: L }); cyl(0.22, 0.22, 0.4, toon('#c9c0b0'), { y: 0.2, parent: c, seg: 14 }); H.cans.push(cyl(0.2, 0.2, 0.02, toon(['#c8282a', '#f2c21c', '#c8282a'][i]), { y: 0.41, parent: c, seg: 14 })); }
  H.samples = []; for (let i = 0; i < 3; i++) { const S = dyn(256, 256, (g, f) => drawStop(g, { shape: 'oct', era: 'red', fade: f })); S.set(i, i / 2); signPost(300 - 0.9 + i * 0.9, -2.6, S, null, 1.9, 0.72); H.samples.push(S); }
  H.gauge = dyn(400, 1000, (g, t) => drawFadeGauge(g, t)); plane(0.48, 1.2, unlit('#ffffff', H.gauge.tex), { x: 300 + 1.75, y: 2.0, z: -2.86 });
  // ---------------- signals yard (x 450) ----------------
  const Y = group({ x: 450 });
  tbox(200, 0.1, 100, toon('#ffffff', P.grass('#8aa84a', 9)), { y: -0.04, parent: Y, tm: 8 });
  for (const z of [-0.8, 0.8]) tbox(60, 0.08, 0.1, M.iron, { y: 0.1, z, parent: Y }); for (let x = -30; x < 30; x += 1.2) tbox(0.3, 0.06, 2.2, M.wood, { x, y: 0.04, parent: Y });
  const xing = group({ x: -0.9, z: 2.0, parent: Y }); cyl(0.07, 0.07, 3.4, M.iron, { y: 1.7, parent: xing, seg: 6 }); tbox(1.5, 0.12, 0.08, M.dark, { y: 2.6, parent: xing });
  H.rl = [sph(0.22, unlit('#ff2a1a'), { x: -0.55, y: 2.6, z: 0.08, parent: xing, seg: 10 }), sph(0.22, unlit('#ff2a1a'), { x: 0.55, y: 2.6, z: 0.08, parent: xing, seg: 10 })];
  const xb = group({ y: 3.1, parent: xing }); tbox(1.3, 0.18, 0.04, toon('#f4f0e4'), { parent: xb, rz: 0.6 }); tbox(1.3, 0.18, 0.04, toon('#f4f0e4'), { parent: xb, rz: -0.6 });
  const tl = group({ x: 0.9, z: 2.0, parent: Y }); cyl(0.07, 0.07, 2.6, M.iron, { y: 1.3, parent: tl, seg: 6 }); tbox(0.5, 1.3, 0.4, toon('#2a5a2a'), { y: 3.1, parent: tl });
  H.tlRed = sph(0.15, unlit('#ff2a1a'), { y: 3.5, z: 0.21, parent: tl, seg: 10 }); sph(0.15, toon('#5a5020'), { y: 3.1, z: 0.21, parent: tl, seg: 10 }); sph(0.15, toon('#205a20'), { y: 2.7, z: 0.21, parent: tl, seg: 10 });
  return H;
};
