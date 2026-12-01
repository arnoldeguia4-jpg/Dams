// "What If You Fell Through the Earth?" sets: plaza with the hole (origin), Earth cutaway (x 600), inside the tunnel (x -600),
// the other side of the world (x 1200), orbit (x 1800).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

export const CX = 600, TX = -600, OS = 1200, SP = 1800, R = 6;
const noND = (m) => { m.userData.noND = true; m.castShadow = false; return m; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const starTex = () => { const [c, g] = cv(2048, 1024), r = P.rng(77);
  for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.5 + r() * 0.5; g.fillStyle = r() < 0.15 ? '#ffe2b0' : r() < 0.3 ? '#bcd8ff' : '#ffffff'; g.beginPath(); g.arc(r() * 2048, r() * 1024, r() < 0.08 ? 2.6 : r() < 0.4 ? 1.6 : 1.0, 0, 7); g.fill(); }
  g.globalAlpha = 1; return P.ctex(c, false); };
const earthTex = (nl = 26) => { const [c, g] = cv(1024, 512), r = P.rng(11); g.fillStyle = '#2f7fd0'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < nl; i++) { g.fillStyle = r() < 0.5 ? '#4fae4a' : '#6fbf55'; g.beginPath(); g.ellipse(r() * 1024, 120 + r() * 280, 20 + r() * 60, 15 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 30 + r() * 80, 6 + r() * 10, 0, 0, 7); g.fill(); }
  g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, 1024, 40); g.fillRect(0, 472, 1024, 40); return P.ctex(c); };
const ringsTex = () => { const [c, g] = cv(256, 512), r = P.rng(4); g.fillStyle = '#6a4a36'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? '#7a5640' : '#57392a'; g.beginPath(); g.ellipse(r() * 256, r() * 512, 20 + r() * 40, 8 + r() * 20, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 4; i++) { g.fillStyle = '#ffb060'; g.fillRect(0, i * 128 + 60, 256, 6); } return P.ctex(c); };

export const build = () => {
  const H = {};
  H.stars = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }));
  H.stars.renderOrder = -9; noND(H.stars); scene.add(H.stars);
  H.clouds = []; for (let i = 0; i < 6; i++) { const c = plane(46, 20, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -150 + i * 60, y: 55 + (i % 3) * 10, z: -250 }); noND(c); H.clouds.push(c); }

  // ---------------- plaza with the hole (origin) ----------------
  const cob = () => toon('#ffffff', P.cobble('#a89c88', 6));
  const g = 1.1; // half gap
  tbox(80, 0.2, 80 - 0, cob(), { x: 0, y: -0.1, z: -40 - g, tm: 2 }); tbox(80, 0.2, 40, cob(), { x: 0, y: -0.1, z: 20 + g, tm: 2 });
  tbox(40, 0.2, 2 * g, cob(), { x: -20 - g, y: -0.1, tm: 2 }); tbox(40, 0.2, 2 * g, cob(), { x: 20 + g, y: -0.1, tm: 2 });
  const curbY = toon('#f2c440'), curbK = toon('#2a2a30');
  for (const [x, z, w, d] of [[0, -g - 0.1, 2 * g + 0.4, 0.2], [0, g + 0.1, 2 * g + 0.4, 0.2], [-g - 0.1, 0, 0.2, 2 * g], [g + 0.1, 0, 0.2, 2 * g]]) tbox(w, 0.18, d, curbY, { x, y: 0.09, z });
  for (let i = 0; i < 4; i++) tbox(0.2, 0.19, 0.2, curbK, { x: -0.9 + i * 0.6, y: 0.095, z: g + 0.1 });
  const shaft = toon('#ffffff', P.plaster('#5a4a42', 41));
  for (const [x, z, w, d] of [[0, -g - 0.1, 2 * g, 0.2], [0, g + 0.1, 2 * g, 0.2], [-g - 0.1, 0, 0.2, 2 * g], [g + 0.1, 0, 0.2, 2 * g]]) tbox(w, 40, d, shaft, { x, y: -20.2, z, tm: 2 });
  for (let k = 1; k < 12; k++) for (const [x, z, w, d] of [[0, -g, 2 * g, 0.05], [0, g, 2 * g, 0.05], [-g, 0, 0.05, 2 * g], [g, 0, 0.05, 2 * g]]) tbox(w, 0.12, d, toon('#ffb060'), { x, y: -k * 3, z, cast: false });
  tbox(2 * g, 0.1, 2 * g, unlit('#000000'), { y: -40 });
  H.lid = cyl(1.05, 1.05, 0.08, toon('#6a6a72'), { y: 0.04, seg: 24 });
  // buildings around the square
  const B = (x, z, w, h, d, col, tex) => { tbox(w, h, d, toon('#ffffff', tex), { x, y: h / 2, z, tm: 3 }); tbox(w + 0.3, 0.3, d + 0.3, toon(col), { x, y: h + 0.15, z });
    for (let i = 0; i < Math.floor(w / 1.6); i++) for (let k = 0; k < Math.floor(h / 2.4); k++) tbox(0.7, 1.0, 0.06, toon(k === 0 && i % 3 === 1 ? '#5a3a22' : '#2b4c6a'), { x: x - w / 2 + 0.9 + i * 1.6, y: 1.4 + k * 2.4, z: z + d / 2 + 0.03 }); };
  B(-9, -12, 8, 9, 5, '#7a2a2a', P.brick('#b0583c', 4)); B(0, -14, 8, 12, 5, '#2b3b5a', P.plaster('#e9d8b8', 5)); B(9, -12, 8, 8, 5, '#3a5a3a', P.weatherboard('#d8e4ee', 6));
  B(-14, -3, 5, 7, 8, '#7a4a2a', P.plaster('#d9b98a', 7)); B(14, -3, 5, 10, 8, '#4a3a5a', P.brick('#9a6a5a', 8));
  for (const x of [-4, 4]) { cyl(0.07, 0.07, 3.2, toon('#2a2a30'), { x, y: 1.6, z: -4, seg: 8 }); sph(0.25, unlit('#fff0b0'), { x, y: 3.3, z: -4, cast: false }); }
  for (const [x, z] of [[-6, 2], [6, 3]]) { cyl(0.15, 0.2, 1.6, toon('#7a5a3a'), { x, y: 0.8, z, seg: 8 }); sph(1.0, toon('#4f8a3a'), { x, y: 2.2, z, seg: 12 }); }

  // ---------------- Earth cutaway (x 600) ----------------
  const E = group({ x: CX });
  const back = plane(80, 80, unlit('#0a0d1c'), { z: -3, parent: E }); noND(back);
  const disc = (r, col, z) => { const m = cyl(r, r, 0.12, toon(col), { z, rx: Math.PI / 2, parent: E, seg: 64 }); return m; };
  H.atmo = cyl(R + 0.35, R + 0.35, 0.05, unlit('#4a8ad0', null, { transparent: true, opacity: 0.35 }), { z: -0.1, rx: Math.PI / 2, parent: E, seg: 64 }); noND(H.atmo);
  disc(R, '#3f8a4a', 0); disc(R - 0.25, '#8a6a4a', 0.02); disc(R - 0.5, '#d9622a', 0.04); disc(3.3, '#f29a2a', 0.06); disc(1.25, '#ffe08a', 0.08);
  H.tunnel = tbox(0.28, 2 * R + 0.2, 0.06, unlit('#141018'), { z: 0.13, parent: E, cast: false });
  H.chords = []; for (const [rz, d] of [[0.9, 1.6], [-0.6, -2.6], [2.0, 3.4]]) { const L = 2 * Math.sqrt(R * R - d * d), c = group({ parent: E }); c.rotation.z = rz;
    tbox(0.22, L, 0.06, unlit('#141018'), { x: d, z: 0.14, parent: c, cast: false }); c.visible = false; H.chords.push({ c, rz, d, L }); }
  // tiny towns at the two ends
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) tbox(0.25, 0.3 + (i % 3) * 0.15, 0.2, toon(['#e2453c', '#f2c440', '#4a86c8'][i % 3]), { x: -0.9 + i * 0.45, y: s * (R + 0.15 + (i % 3) * 0.07), z: 0.1, parent: E, cast: false });

  // ---------------- inside the tunnel (x -600) ----------------
  const T = group({ x: TX });
  const tex = ringsTex(); tex.repeat.set(4, 6); H.tubeTex = tex;
  const tube = cyl(2.4, 2.4, 60, toon('#ffffff', tex, { side: THREE.BackSide }), { parent: T, open: true, seg: 24, cast: false });
  H.tLight = new THREE.PointLight('#ffb070', 2.0, 12, 1.2); H.tLight.position.set(TX, 0, 1.2); scene.add(H.tLight);

  // ---------------- the other side (x 1200) ----------------
  const O = group({ x: OS });
  tbox(80, 0.2, 80, toon('#ffffff', P.grass('#7ab04a', 9)), { y: -0.1, z: -40 - g, parent: O, tm: 4 }); tbox(80, 0.2, 40, toon('#ffffff', P.grass('#7ab04a', 9)), { y: -0.1, z: 20 + g, parent: O, tm: 4 });
  tbox(40, 0.2, 2 * g, toon('#ffffff', P.grass('#7ab04a', 9)), { x: -20 - g, y: -0.1, parent: O, tm: 4 }); tbox(40, 0.2, 2 * g, toon('#ffffff', P.grass('#7ab04a', 9)), { x: 20 + g, y: -0.1, parent: O, tm: 4 });
  for (const [x, z, w, d] of [[0, -g - 0.1, 2 * g + 0.4, 0.2], [0, g + 0.1, 2 * g + 0.4, 0.2], [-g - 0.1, 0, 0.2, 2 * g], [g + 0.1, 0, 0.2, 2 * g]]) tbox(w, 0.18, d, toon('#c9a46a'), { x, y: 0.09, z, parent: O });
  for (const [x, z, w, d] of [[0, -g - 0.1, 2 * g, 0.2], [0, g + 0.1, 2 * g, 0.2], [-g - 0.1, 0, 0.2, 2 * g], [g + 0.1, 0, 0.2, 2 * g]]) tbox(w, 20, d, shaft, { x, y: -10.2, z, parent: O });
  for (let i = 0; i < 9; i++) { cyl(0.06, 0.06, 1.0, toon('#8a6a42'), { x: -8 + i * 2, y: 0.5, z: -5, parent: O, seg: 6 }); } tbox(16, 0.08, 0.08, toon('#8a6a42'), { y: 0.8, z: -5, parent: O });
  const mill = group({ x: 6, z: -12, parent: O }); cyl(1.0, 1.4, 6, toon('#f2efe6'), { y: 3, parent: mill, seg: 10 }); cone(1.3, 1.6, toon('#c0353a'), { y: 6.8, parent: mill, seg: 10 });
  H.blades = group({ y: 5.6, z: 1.3, parent: mill }); for (let k = 0; k < 4; k++) { const b = tbox(0.4, 3.2, 0.06, toon('#d9c9a0'), { y: 1.6, parent: group({ parent: H.blades }) }); b.parent.rotation.z = k * Math.PI / 2; }
  for (let i = 0; i < 6; i++) { const m = cone(14, 9, toon('#5a8a5a'), { x: -40 + i * 16, y: 3, z: -45, parent: O, seg: 6 }); m.scale.set(1.3, 1, 1); }
  for (let i = 0; i < 4; i++) { const s = group({ x: -4 + i * 1.3, z: -3 + (i % 2) * 0.8, parent: O }); sph(0.35, toon('#f4f2ea'), { y: 0.45, parent: s, seg: 10 }).scale.set(1.3, 0.9, 1); sph(0.14, toon('#2a2a30'), { x: 0.42, y: 0.55, parent: s, seg: 8 }); }

  // ---------------- orbit (x 1800) ----------------
  const S = group({ x: SP });
  H.earth = sph(4, toon('#ffffff', earthTex(14)), { y: -5.2, parent: S, seg: 48 });
  H.glowLimb = cyl(8.35, 8.35, 0.05, unlit('#7ab8ff', null, { transparent: true, opacity: 0.35 }), { y: -9, z: -2, rx: Math.PI / 2, parent: S, seg: 64 }); noND(H.glowLimb); H.glowLimb.visible = false;
  return H;
};
