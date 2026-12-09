// "Isang Supot ng Binhi" sets: the village on bare red earth (x 0) and the farm with paddies and the rice mill (x 80).
// Every text mesh goes in H.texts.
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';
import { drawSign } from './castb.js';

export const VIL = 0, FARM = 80;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const R = (s) => { let x = s >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
const pic = (w, h, fn) => { const [c, g] = cv(w, h); fn(g, w, h); return P.ctex(c, false); };
const card = (tex, w, h, o) => { const m = plane(w, h, unlit('#ffffff', tex, { transparent: true }), o); m.userData.noND = true; return m; };
const pl = (col, int, dist, x, y, z) => { const l = new THREE.PointLight(col, int, dist, 1.3); l.position.set(x, y, z); scene.add(l); return l; };

// ---------------- painters ----------------
const redEarth = (seed = 1) => { const [c, g] = cv(512, 512), r = R(seed); g.fillStyle = '#b8613a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(150,70,40,0.5)' : 'rgba(210,130,80,0.45)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 18, 3 + r() * 9, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, s = 3 + r() * 7; g.fillStyle = '#d8b8a0'; g.strokeStyle = '#4a2a1a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, s * 1.4, s, r() * 3, 0, 7); g.fill(); g.stroke(); }
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = '#6a9a3a'; g.lineWidth = 2.5; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * 5, y - 10); g.stroke(); } }
  return P.ctex(c); };
const paddy = (stage, seed = 1) => { const [c, g] = cv(512, 512), r = R(seed);
  const base = ['#7a5a3a', '#6aa6a8', '#78b44a', '#d9b04a'][stage]; g.fillStyle = stage === 0 ? '#6a4a2e' : stage === 1 ? '#6aa6a8' : stage === 2 ? '#5e9a3e' : '#c89a38'; g.fillRect(0, 0, 512, 512);
  if (stage === 0) { for (let i = 0; i < 50; i++) { g.fillStyle = 'rgba(160,210,230,0.35)'; g.fillRect(r() * 480, r() * 512, 40 + r() * 60, 4); } return P.ctex(c); }
  const n = stage === 1 ? 900 : 2600; for (let i = 0; i < n; i++) { const x = r() * 512, y = r() * 512, h = stage === 1 ? 8 : 16;
    g.strokeStyle = stage === 3 ? (r() > 0.5 ? '#c99a30' : '#f2d060') : (r() > 0.5 ? '#4f8a36' : '#a6d466'); g.lineWidth = stage === 1 ? 2 : 3; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + (r() - 0.5) * 6, y); g.stroke(); }
  if (stage === 3) for (let i = 0; i < 300; i++) { g.fillStyle = '#f6dc70'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4, 2.5, 0.6, 0, 7); g.fill(); }
  return P.ctex(c); };
const hills = (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6e6d0'); gr.addColorStop(1, '#f4ddc4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); };

// ---------------- models ----------------
const nipa = (x, z, ry = 0, parent, s = 1) => { const H = group({ x, z, ry, parent }); H.scale.setScalar(s);
  for (const [dx, dz] of [[-1.4, -1], [1.4, -1], [-1.4, 1], [1.4, 1]]) cyl(0.1, 0.1, 1.0, toon('#8a6a42'), { x: dx, y: 0.5, z: dz, parent: H, seg: 6 });
  tbox(3.2, 0.12, 2.4, toon('#8a6a42'), { y: 1.02, parent: H });
  tbox(3.2, 1.5, 2.4, toon('#ffffff', P.planks('#a87a48', 21, 7)), { y: 1.8, parent: H, tm: 1.2 }); tbox(0.7, 1.0, 0.05, toon('#3a2a1a'), { x: -0.6, y: 1.65, z: 1.22, parent: H });
  tbox(0.8, 0.6, 0.05, toon('#3a2a1a'), { x: 0.8, y: 1.9, z: 1.22, parent: H });
  const rf = cone(2.7, 1.9, toon('#ffffff', P.wheat('#9a7a42', 22)), { y: 3.45, parent: H, seg: 4 }); rf.rotation.y = Math.PI / 4; rf.scale.set(1.2, 1, 0.95);
  for (let i = 0; i < 4; i++) tbox(0.3, 0.05, 0.12, toon('#6a4a2a'), { x: -0.6, y: 0.2 + i * 0.25, z: 1.6, parent: H }); return H; };
const palm = (x, z, parent, h = 5, lean = 0.1) => { const t = group({ x, z, parent }); const tr = cyl(0.13, 0.2, h, toon('#8a6a42'), { y: h / 2, parent: t, seg: 6 }); tr.rotation.z = lean;
  for (let k = 0; k < 7; k++) { const l = cone(0.22, 2.6, toon(k % 2 ? '#4f8a3a' : '#3f7a32'), { y: h - 0.2, parent: t, seg: 4 }); l.rotation.z = Math.PI / 2 + 0.5; l.rotation.y = k * Math.PI * 2 / 7; l.position.x = Math.cos(k * Math.PI * 2 / 7) * 1.0 - lean * h; l.position.z = Math.sin(k * Math.PI * 2 / 7) * 1.0; } return t; };
const mountains = (parent, cx, cz, n = 7, spread = 60, h = 30, seed = 1) => { const r = R(seed); for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * spread / n * 2 + (r() - 0.5) * 10; const hh = h * (0.6 + r() * 0.5);
  const m = sph(hh * 0.8, toon(['#8aa878', '#9ab888', '#7a9a6a'][i % 3]), { x, y: -hh * 0.35, z: cz - r() * 20, parent, seg: 18, cast: false }); m.scale.set(1.8, 0.75, 1); } };
const stove = (parent, x, z) => { const G = group({ x, z, parent }); cyl(0.32, 0.38, 0.42, toon('#b8643a'), { y: 0.21, parent: G }); cyl(0.3, 0.26, 0.3, toon('#9aa3a8'), { y: 0.57, parent: G }); return G; };
const sacks = (parent, x, z, n = 5) => { const G = group({ x, z, parent }); for (let i = 0; i < n; i++) { const s = sph(0.32, toon('#ece2c4'), { x: (i % 3) * 0.55 - 0.55, y: 0.28 + Math.floor(i / 3) * 0.48, z: (i % 2) * 0.1, parent: G }); s.scale.set(1, 1.15, 0.8); } return G; };
const fence = (parent, x0, x1, z) => { for (let x = x0; x <= x1; x += 1.2) cyl(0.05, 0.05, 0.8, toon('#8a6a42'), { x, y: 0.4, z, parent, seg: 5 }); tbox(x1 - x0, 0.06, 0.06, toon('#8a6a42'), { x: (x0 + x1) / 2, y: 0.6, z, parent }); };

export const build = () => {
  const H = { texts: [], lights: [] }; const TX = H.texts;
  const L = (k, col, dist, x, y, z) => { H[k] = pl(col, 0, dist, x, y, z); H.lights.push(H[k]); };

  // ================= village (x 0): red earth, nipa huts, hills =================
  const V = group({ x: VIL });
  tbox(80, 0.1, 80, toon('#ffffff', redEarth(3)), { y: -0.05, z: -10, parent: V, tm: 3 });
  nipa(-6.5, -7, 0.15, V, 1.1); nipa(1.5, -9, -0.05, V, 1.2); nipa(8.5, -6.5, -0.2, V, 1.0); nipa(-13, -10, 0.3, V, 1.1);
  for (const [x, z, h, l] of [[-9.5, -9, 6, 0.12], [5, -11, 7, -0.1], [12, -9, 5.5, 0.08], [-3, -13, 6.5, -0.06], [16, -14, 6, 0.1]]) palm(x, z, V, h, l);
  mountains(V, 0, -55, 8, 70, 24, 4);
  stove(V, 3.6, -2.4); H.vilSacks = sacks(V, -4.2, -2.6, 6); H.vilSacks.visible = false;
  L('vilLight', '#fff4e0', 30, VIL, 6, 6);

  // ================= farm (x 80): a grid of paddies, the rice mill =================
  const F = group({ x: FARM });
  tbox(120, 0.1, 120, toon('#ffffff', redEarth(5)), { y: -0.06, z: -30, parent: F, tm: 3 });
  const stages = [0, 1, 2, 3].map((s) => toon('#ffffff', paddy(s, 11 + s)));
  H.plots = []; let k = 0;
  // plot 0 = the first one (in front), then 1 more, then the rest spread back and to the sides
  const spots = [[0, -3], [4.4, -3], [-4.4, -3], [0, -7.4], [4.4, -7.4], [-4.4, -7.4], [8.8, -3], [-8.8, -3], [8.8, -7.4], [-8.8, -7.4], [0, -11.8], [4.4, -11.8], [-4.4, -11.8], [8.8, -11.8], [-8.8, -11.8], [13.2, -3], [-13.2, -7.4], [13.2, -7.4], [-13.2, -3], [13.2, -11.8]];
  for (const [x, z] of spots) { const g = group({ x, z, parent: F }); tbox(4.2, 0.12, 4.2, toon('#8a5a34'), { y: 0.02, parent: g }); const top = tbox(3.8, 0.04, 3.8, stages[0], { y: 0.1, parent: g, cast: false, tm: 1.9 }); g.userData.top = top; H.plots.push(g); k++; }
  H.stages = stages;
  for (const [x, z, h, l] of [[-18, -6, 6, 0.1], [17, -16, 7, -0.08], [-16, -18, 6, 0.06], [20, -4, 5.5, -0.1]]) palm(x, z, F, h, l);
  nipa(-11, -17, 0.2, F, 1.0);
  mountains(F, 0, -70, 9, 90, 26, 6);
  // the rice mill (kiskisan), left of the field
  const M = group({ x: -12.0, z: 1.5, ry: 0.35, parent: F }); H.mill = M;
  tbox(4.4, 2.8, 3.2, toon('#ffffff', P.planks('#c99a5a', 31, 6)), { y: 1.4, parent: M, tm: 1.2 });
  const roof = tbox(5.0, 0.12, 3.8, toon('#ffffff', P.corrugated('#a9b2b6', 34)), { y: 3.0, parent: M }); roof.rotation.x = 0.12;
  tbox(1.4, 1.8, 0.06, toon('#3a2a1a'), { x: -1.0, y: 0.9, z: 1.61, parent: M });
  cyl(0.5, 0.7, 1.6, toon('#9aa3a8'), { x: 2.6, y: 0.8, z: 0.2, parent: M }); cone(0.6, 0.7, toon('#9aa3a8'), { x: 2.6, y: 1.95, z: 0.2, parent: M }); cyl(0.08, 0.08, 1.4, toon('#6a6e72'), { x: 2.6, y: 3.0, z: 0.2, parent: M });
  sacks(M, 0.9, 2.2, 5);
  H.millSign = card(pic(1000, 300, (g) => drawSign(g, 'KISKISAN', 'ni DAMS', '#2a5fb0', '#ffffff', 'star')), 2.7, 0.81, { x: 0.4, y: 2.35, z: 1.63, parent: M }); TX.push(H.millSign);
  fence(F, -15, 15, 0.6);
  L('farmLight', '#fff4e0', 40, FARM, 7, 6);

  /** per-frame world state from story.worldAt: {plots: n visible, stage: 0..3, mill: bool, sacks: bool} */
  H.update = (w) => {
    H.plots.forEach((p, i) => { p.visible = i < (w.plots ?? 1); p.userData.top.material = H.stages[Math.min(3, Math.max(0, i === 0 ? w.stage ?? 0 : (w.stage2 ?? w.stage ?? 0)))]; });
    H.mill.visible = !!w.mill; H.millSign.visible = H.millSign.visible && !!w.mill; H.vilSacks.visible = !!w.vilSacks;
  };
  return H;
};
