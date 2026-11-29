// "Why Is the Eiffel Tower Still Standing?" sets: Champ de Mars (origin), 1889 fair (x 150), permit office (x -150),
// tower-top lab (x 300), radio room (x 450).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group, ndCardMat } from './engine.js';
import * as P from './paint.js';
import { drawPermit, drawGauge } from './cast.js';

const M = { wood: toon('#8a5a34'), dark: toon('#2a2a30'), iron: toon('#8a5a3a'), green: toon('#3f6a3a'), stone: toon('#e6dcc4'), slate: toon('#5d6470'), brass: toon('#c9a040') };
const dyn = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = P.ctex(c, false); let key = null;
  return { tex: t, set: (k, ...a) => { if (k === key) return; key = k; const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, ...a); t.needsUpdate = true; } }; };

// iron lattice texture (alpha cut-outs)
const lattice = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(6, 6, 116, 116);
  g.lineWidth = 7; g.beginPath(); g.moveTo(6, 6); g.lineTo(122, 122); g.moveTo(122, 6); g.lineTo(6, 122); g.stroke(); const t = P.ctex(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const latMat = toon('#9a6a46', lattice, { alphaTest: 0.5, side: THREE.DoubleSide });
const latND = ndCardMat(lattice);
const scaleUV = (m, su, sv) => { const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); uv.needsUpdate = true; };
const frustum = (rb, rt, h, y, parent, su, sv) => { const m = cyl(rt, rb, h, latMat, { y: y + h / 2, parent, seg: 4, open: true, ry: Math.PI / 4 }); scaleUV(m, su, sv); m.userData.nd = latND;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: lattice, alphaTest: 0.5 }); return m; };

// the tower (~35 m): returns { g, parts[] } parts in build order (legs, deck1, middle, deck2, top)
export const makeEiffel = (x, z, parent) => {
  const g = group({ x, z, parent }), parts = [];
  const legs = group({ parent: g }); frustum(10.5, 4.6, 10, 0, legs, 16, 8);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.28, 6, 16, Math.PI), M.iron); arch.position.set(Math.cos(a) * 5.6, 3.6, Math.sin(a) * 5.6); arch.rotation.y = -a + Math.PI / 2; arch.castShadow = true; legs.add(arch); }
  parts.push(legs);
  const d1 = group({ parent: g }); tbox(10.6, 0.9, 10.6, M.iron, { y: 10.3, parent: d1 }); tbox(11.0, 0.25, 11.0, M.brass, { y: 10.85, parent: d1 }); parts.push(d1);
  const mid = group({ parent: g }); frustum(4.6, 2.6, 10, 10.9, mid, 8, 8); parts.push(mid);
  const d2 = group({ parent: g }); tbox(5.8, 0.7, 5.8, M.iron, { y: 21.2, parent: d2 }); parts.push(d2);
  const top = group({ parent: g }); frustum(2.5, 0.7, 12, 21.5, top, 4, 10); tbox(1.8, 1.4, 1.8, M.iron, { y: 34, parent: top }); cone(0.9, 1.2, M.iron, { y: 35.3, parent: top, seg: 4 }); cyl(0.07, 0.07, 3.5, M.dark, { y: 37.5, parent: top, seg: 6 }); parts.push(top);
  return { g, parts };
};

const house = (x, z, w, col, parent) => { const g = group({ x, z, parent }); tbox(w, 7, 5, toon(col), { y: 3.5, parent: g }); tbox(w + 0.2, 2.2, 4.4, M.slate, { y: 8.0, parent: g });
  for (let i = 0; i < Math.floor(w / 2); i++) for (let j = 0; j < 3; j++) tbox(0.9, 1.3, 0.1, toon('#3a4a5a'), { x: -w / 2 + 1.2 + i * 2, y: 1.6 + j * 2.1, z: 2.52, parent: g }); return g; };

export const build = () => {
  const H = {};
  for (let i = 0; i < 7; i++) { const c = plane(46, 20, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -150 + i * 60, y: 70 + (i % 3) * 12, z: -240 }); c.userData.noND = true; }
  // ---------------- Champ de Mars (origin) ----------------
  tbox(260, 0.1, 200, toon('#ffffff', P.grass('#7aa84a', 7)), { y: -0.05, tm: 8 });
  tbox(6, 0.03, 80, toon('#d9c9a0'), { y: 0.01, z: 30 });
  H.tower = makeEiffel(0, 0);
  const cols = ['#efe0c0', '#e6d3b0', '#f2e6cc', '#e9dcc0'];
  for (let i = 0; i < 9; i++) { house(-60 + i * 15, -40 - (i % 2) * 6, 10 + (i % 3) * 2, cols[i % 4]); }
  for (let i = 0; i < 10; i++) { const t = group({ x: (i % 2 ? 1 : -1) * 16, z: 14 + Math.floor(i / 2) * 6 }); sph(1.4, M.green, { y: 3, parent: t, seg: 10 }); cyl(0.15, 0.2, 2, M.wood, { y: 1, parent: t, seg: 6 }); }
  // wrecking crane (only in the 'torn' shot)
  H.crane = group({ x: 16, z: 6 }); tbox(1.2, 18, 1.2, toon('#d9a030'), { y: 9, parent: H.crane }); tbox(12, 0.9, 0.9, toon('#d9a030'), { x: -5, y: 18, parent: H.crane });
  tbox(3, 2, 3, M.dark, { y: 1, parent: H.crane });
  H.ball = group({ x: -10, y: 18, parent: H.crane }); tbox(0.06, 7, 0.06, M.dark, { y: -3.5, parent: H.ball }); sph(1.3, M.dark, { y: -7.6, parent: H.ball, seg: 16 });
  // radio rings around the top
  H.rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 6, 48), unlit('#ffe066', null, { transparent: true })); r.rotation.x = Math.PI / 2; r.position.set(0, 37, 0); r.userData.noND = true; scene.add(r); H.rings.push(r); }
  // ---------------- 1889 fair (x 150) ----------------
  const F = group({ x: 150 });
  tbox(120, 0.1, 80, toon('#ffffff', P.dirt('#c9b080', 63)), { y: -0.04, parent: F, tm: 4 });
  H.fair = makeEiffel(150, 0);
  for (let k = 0; k < 2; k++) { const z = 7 + k * 3; for (let i = 0; i < 26; i++) { const c = cone(0.22, 0.45, toon(['#c0353a', '#f4f0e4', '#2b4c9a'][i % 3]), { x: -9 + i * 0.7, y: 4.4 - 0.4 * Math.sin(i / 25 * Math.PI), z, parent: F, seg: 3 }); c.rotation.x = Math.PI; }
    for (const s of [-1, 1]) tbox(0.14, 5, 0.14, M.wood, { x: s * 9.3, y: 2.5, z, parent: F }); }
  for (let i = 0; i < 4; i++) { const t = group({ x: -16 + i * 10.5, z: -16, parent: F }); tbox(6, 3, 4, toon(['#e8c86a', '#c9d8e8', '#e8b0a0', '#c8e0b0'][i]), { y: 1.5, parent: t }); const r = cone(4.4, 2.2, toon('#c0353a'), { y: 4.1, parent: t, seg: 4 }); r.rotation.y = Math.PI / 4; }
  H.gauge = dyn(400, 1600, (g, v) => drawGauge(g, v));
  plane(1.0, 4.0, unlit('#ffffff', H.gauge.tex), { x: 150 + 2.6, y: 2.6, z: 11.6 }); tbox(1.1, 4.1, 0.08, M.dark, { x: 150 + 2.6, y: 2.6, z: 11.55 });
  // ---------------- permit office (x -150) ----------------
  const O = group({ x: -150 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#7a5a3a', 41, 6)), { y: 0.06, parent: O, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#d8cdb0', 42)), { y: 2.5, z: -3, parent: O });
  tbox(2.8, 0.1, 1.1, M.wood, { x: 1.9, y: 0.92, z: -1.8, parent: O }); tbox(2.7, 0.86, 1.0, toon('#5a3a22'), { x: 1.9, y: 0.45, z: -1.8, parent: O });
  H.permit = dyn(900, 1100, (g, k) => drawPermit(g, k));
  tbox(1.66, 2.02, 0.06, toon('#5a3a22'), { x: -150 + 0.2, y: 2.55, z: -2.9 }); plane(1.5, 1.833, unlit('#ffffff', H.permit.tex), { x: -150 + 0.2, y: 2.55, z: -2.86 });
  // ---------------- tower-top lab (x 300) ----------------
  const T = group({ x: 300 });
  tbox(14, 0.3, 10, toon('#ffffff', P.metal('#8a6a4a', 8)), { y: -0.15, parent: T, tm: 2 });
  for (let i = 0; i < 15; i++) tbox(0.06, 1.1, 0.06, M.iron, { x: -7 + i, y: 0.55, z: -3.2, parent: T }); tbox(14, 0.08, 0.08, M.iron, { y: 1.1, z: -3.2, parent: T });
  tbox(14, 0.2, 0.2, toon('#ffffff', P.metal('#7a5a3a', 9)), { y: -1.0, z: -3.0, parent: T });
  H.vane = group({ x: 300 - 2.2, y: 0, z: -1.6 }); cyl(0.05, 0.05, 2.6, M.dark, { y: 1.3, parent: H.vane, seg: 6 }); H.arrow = group({ y: 2.5, parent: H.vane }); tbox(1.2, 0.08, 0.06, M.dark, { parent: H.arrow }); cone(0.18, 0.4, toon('#c0353a'), { x: 0.7, parent: H.arrow, seg: 4, rz: -Math.PI / 2 }); tbox(0.3, 0.3, 0.04, toon('#c0353a'), { x: -0.6, parent: H.arrow });
  H.anemo = group({ x: 300 + 2.4, y: 0, z: -1.6 }); cyl(0.05, 0.05, 2.2, M.dark, { y: 1.1, parent: H.anemo, seg: 6 }); H.cups = group({ y: 2.2, parent: H.anemo }); for (let i = 0; i < 3; i++) { const a = i * 2.094; tbox(0.7, 0.04, 0.04, M.dark, { x: Math.cos(a) * 0.35, z: Math.sin(a) * 0.35, ry: -a, parent: H.cups }); sph(0.14, toon('#c9a040'), { x: Math.cos(a) * 0.7, z: Math.sin(a) * 0.7, parent: H.cups, seg: 8 }); }
  cyl(0.06, 0.06, 6, M.dark, { x: 300, y: 3, z: -2.4, seg: 6 }); for (const s of [-1, 1]) { const w = cyl(0.015, 0.015, 3.4, M.dark, { x: 300 + s * 1.2, y: 4.4, z: -2.4, seg: 4 }); w.rotation.z = s * 0.38; }
  // ---------------- radio room (x 450) ----------------
  const R = group({ x: 450 });
  tbox(14, 0.1, 10, toon('#ffffff', P.planks('#6a4a32', 51, 6)), { y: 0.06, parent: R, tm: 1.4 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#c9c0a8', 52)), { y: 2.5, z: -3, parent: R });
  tbox(3.0, 0.1, 1.1, M.wood, { y: 0.92, z: -1.8, parent: R }); tbox(2.9, 0.86, 1.0, toon('#5a3a22'), { y: 0.45, z: -1.8, parent: R });
  const rad = group({ x: 0.7, y: 0.97, z: -2.0, parent: R }); tbox(1.2, 0.8, 0.6, toon('#3a3a30'), { y: 0.4, parent: rad }); for (let i = 0; i < 3; i++) cyl(0.11, 0.11, 0.06, M.brass, { x: -0.35 + i * 0.35, y: 0.5, z: 0.31, rx: Math.PI / 2, parent: rad, seg: 12 }); tbox(0.9, 0.18, 0.04, toon('#e8d9a0'), { y: 0.2, z: 0.31, parent: rad });
  H.lamp = sph(0.08, unlit('#ff5040'), { x: 450 + 0.7 + 0.45, y: 0.97 + 0.7, z: -1.68, seg: 8 });
  const map = plane(2.0, 1.3, toon('#d9cba0'), { x: 450 - 1.4, y: 2.9, z: -2.88 });
  return H;
};
