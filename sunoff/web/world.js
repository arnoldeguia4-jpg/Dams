// "What If the Sun Switched Off?" sets: beach (origin), space (x 600), ocean cutaway (x -600).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

export const SX = 600, OX = -600;
const noND = (m) => { m.userData.noND = true; m.castShadow = false; return m; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

const starTex = () => { const [c, g] = cv(2048, 1024), r = P.rng(77); g.clearRect(0, 0, 2048, 1024);
  for (let i = 0; i < 1400; i++) { const s = r() < 0.08 ? 2.6 : r() < 0.4 ? 1.6 : 1.0; g.globalAlpha = 0.5 + r() * 0.5; g.fillStyle = r() < 0.15 ? '#ffe2b0' : r() < 0.3 ? '#bcd8ff' : '#ffffff'; g.beginPath(); g.arc(r() * 2048, r() * 1024, s, 0, 7); g.fill(); }
  g.globalAlpha = 1; const t = P.ctex(c, false); return t; };
const earthTex = (snow = false) => { const [c, g] = cv(1024, 512), r = P.rng(snow ? 12 : 11);
  g.fillStyle = snow ? '#e8f2ff' : '#2f7fd0'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) { g.fillStyle = snow ? (r() < 0.5 ? '#cfe0f5' : '#f6faff') : (r() < 0.5 ? '#4fae4a' : '#6fbf55'); g.beginPath(); g.ellipse(r() * 1024, 120 + r() * 280, 40 + r() * 110, 25 + r() * 70, r() * 3, 0, 7); g.fill(); }
  if (!snow) for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 30 + r() * 80, 6 + r() * 10, 0, 0, 7); g.fill(); }
  g.fillStyle = snow ? '#ffffff' : '#f4f8ff'; g.fillRect(0, 0, 1024, 46); g.fillRect(0, 466, 1024, 46);
  return P.ctex(c); };
const waterTex = () => { const [c, g] = cv(64, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3f9ad6'); gr.addColorStop(0.45, '#155a8a'); gr.addColorStop(1, '#040c18'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); return P.ctex(c, false); };

export const build = () => {
  const H = {};
  // stars (follow the camera, shown only in dark / space shots)
  H.stars = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }));
  H.stars.renderOrder = -9; noND(H.stars); scene.add(H.stars);
  for (let i = 0; i < 6; i++) { const c = plane(46, 20, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -150 + i * 60, y: 55 + (i % 3) * 10, z: -250 }); noND(c); (H.clouds ||= []).push(c); }

  // ---------------- beach (origin) ----------------
  H.sand = tbox(200, 0.1, 60, toon('#ffffff', P.plaster('#ecd59c', 51)), { y: -0.05, z: 10, tm: 3 });
  H.snowCover = tbox(200, 0.12, 60, toon('#ffffff', P.plaster('#f2f6ff', 52)), { y: -0.02, z: 10, tm: 3 }); H.snowCover.visible = false;
  H.sea = tbox(600, 0.1, 400, toon('#3a8ac8'), { y: -0.14, z: -220 });
  H.ice = tbox(600, 0.1, 400, toon('#ffffff', P.plaster('#d8ecff', 53)), { y: -0.1, z: -220, tm: 4 }); H.ice.visible = false;
  H.foam = []; for (let i = 0; i < 3; i++) H.foam.push(tbox(200, 0.04, 0.35, toon('#f4fbff'), { y: -0.07, z: -20.5 - i * 3.5 }));
  // towel, umbrella, ball, sandcastle
  tbox(1.1, 0.03, 2.0, toon('#e2453c'), { x: 1.1, y: 0.015, z: 0.6 }); for (let i = 0; i < 3; i++) tbox(1.1, 0.035, 0.18, toon('#f4f0e4'), { x: 1.1, y: 0.016, z: -0.1 + i * 0.6 });
  const umb = group({ x: -1.6, z: -0.8 }); cyl(0.05, 0.05, 2.6, toon('#f4f0e4'), { y: 1.3, parent: umb, seg: 8 });
  const can = cone(1.5, 0.6, toon('#e2453c'), { y: 2.75, parent: umb, seg: 10 });
  H.icicles = group({ parent: umb }); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cone(0.07, 0.42, toon('#cfe9ff'), { x: Math.cos(a) * 1.4, y: 2.25, z: Math.sin(a) * 1.4, rx: Math.PI, parent: H.icicles, seg: 6 }); }
  H.icicles.visible = false; H.umbSnow = sph(1.05, toon('#f4f8ff'), { y: 2.95, parent: umb, seg: 12 }); H.umbSnow.scale.set(1.25, 0.32, 1.25); H.umbSnow.visible = false;
  H.ball = sph(0.28, toon('#f2c440'), { x: 2.3, y: 0.28, z: 1.6 }); tbox(0.57, 0.05, 0.05, toon('#e2453c'), { x: 2.3, y: 0.28, z: 1.6, ry: 0.6 });
  const castle = group({ x: -2.6, z: 1.0 }); tbox(0.8, 0.4, 0.8, toon('#d9b97a'), { y: 0.2, parent: castle }); for (const [dx, dz] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) { cyl(0.15, 0.17, 0.6, toon('#d9b97a'), { x: dx, y: 0.3, z: dz, parent: castle, seg: 10 }); cone(0.17, 0.2, toon('#d9b97a'), { x: dx, y: 0.7, z: dz, parent: castle, seg: 10 }); }
  // palms
  H.palmLeaves = []; H.palmSnow = [];
  for (const [x, z, s] of [[-5.5, -3.5, 1], [5.2, -5.5, 1.15], [-9, -8, 1.2], [9.5, -2.5, 0.95]]) {
    const t = group({ x, z }); for (let k = 0; k < 6; k++) { const seg = cyl(0.16 * s - k * 0.012, 0.18 * s - k * 0.012, 0.9 * s, toon('#9a7048'), { x: k * 0.06, y: 0.45 * s + k * 0.86 * s, parent: t, seg: 8 }); seg.rotation.z = -0.05; }
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, l = cone(0.32 * s, 2.6 * s, toon('#3f9a48'), { y: 5.3 * s, parent: t, seg: 5 }); l.rotation.z = Math.PI / 2 + 0.45; l.rotation.y = a; l.position.x = 0.36 + Math.cos(a) * 1.0 * s; l.position.z = Math.sin(a) * 1.0 * s; l.position.y = 5.0 * s; H.palmLeaves.push(l); }
    const sn = sph(0.9 * s, toon('#f4f8ff'), { x: 0.36, y: 5.45 * s, parent: t, seg: 12 }); sn.scale.set(1.3, 0.35, 1.3); sn.visible = false; H.palmSnow.push(sn);
  }
  H.leafMat = H.palmLeaves[0].material; H.leafFrozen = toon('#7aa8b0');
  // snow drifts
  H.drifts = group(); const dr = P.rng(5); for (let i = 0; i < 18; i++) { const d = sph(0.5 + dr() * 0.8, toon('#f4f8ff'), { x: (dr() - 0.5) * 18, y: 0, z: -6 + dr() * 10, parent: H.drifts, seg: 12 }); d.scale.set(1.6, 0.45, 1.2); }
  H.drifts.visible = false;
  // sky bodies (far, no fog, no ink)
  H.sunBody = sph(14, unlit('#ffe066', null, { fog: false }), { x: -55, y: 70, z: -260, cast: false });
  H.moon = sph(8, unlit('#f6f0d8', null, { fog: false }), { x: 30, y: 62, z: -240, cast: false });
  H.moonLit = H.moon.material; H.moonDark = unlit('#3a3d4c', null, { fog: false });
  H.jupiter = sph(2.4, unlit('#ffd9a0', null, { fog: false }), { x: -30, y: 46, z: -240, cast: false }); H.jupiter.visible = false;

  // ---------------- space (x 600) ----------------
  const S = group({ x: SX });
  H.sunSpace = sph(3, unlit('#ffd23a', null, { fog: false }), { parent: S, cast: false });
  H.ring = new THREE.Mesh(new THREE.TorusGeometry(16, 0.04, 6, 160), unlit('#8a9ac0', null, { fog: false })); H.ring.rotation.x = Math.PI / 2; noND(H.ring); S.add(H.ring);
  H.wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 160), unlit('#fff0a0', null, { fog: false, transparent: true })); H.wave.rotation.x = Math.PI / 2; noND(H.wave); S.add(H.wave);
  H.gwave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 160), unlit('#9fd4ff', null, { fog: false, transparent: true })); H.gwave.rotation.x = Math.PI / 2; noND(H.gwave); S.add(H.gwave);
  H.earthMat = toon('#ffffff', earthTex(false)); H.snowMat = toon('#ffffff', earthTex(true));
  H.earth = sph(1.2, H.earthMat, { parent: S, seg: 32 }); H.earth.rotation.z = 0.41;
  H.smoon = sph(0.33, toon('#d8d4c8'), { parent: S, seg: 20 });
  H.S = S;

  // ---------------- ocean cutaway (x -600) ----------------
  const O = group({ x: OX });
  const back = plane(60, 30, unlit('#ffffff', waterTex(), { fog: false }), { y: -15, z: -6, parent: O }); noND(back);
  tbox(40, 1.2, 9, toon('#ffffff', P.plaster('#dff0ff', 61)), { y: -0.6, z: -1.5, parent: O, tm: 2 });
  tbox(40, 0.25, 9, toon('#ffffff', P.plaster('#f6faff', 62)), { y: 0.12, z: -1.5, parent: O, tm: 2 });
  for (let i = 0; i < 8; i++) cone(0.25 + (i % 3) * 0.1, 0.9 + (i % 2) * 0.6, toon('#cfe6ff'), { x: -9 + i * 2.6, y: -1.6, z: 1.8, rx: Math.PI, parent: O, seg: 6 });
  tbox(40, 2, 9, toon('#ffffff', P.plaster('#4a3a48', 63)), { y: -15, z: -1.5, parent: O, tm: 2 });
  const rk = P.rng(9); for (let i = 0; i < 12; i++) { const r = sph(0.6 + rk() * 1.2, toon('#3a2e3c'), { x: -14 + i * 2.6, y: -14, z: -3 + rk() * 3, parent: O, seg: 8 }); r.scale.set(1.4, 0.7, 1); }
  H.vents = [];
  for (const [vx, vz, hh] of [[-1.6, -1.0, 3.2], [2.2, -2.0, 4.2], [-4.6, -2.6, 2.4]]) {
    const v = group({ x: vx, y: -14, z: vz, parent: O });
    for (let k = 0; k < 4; k++) cyl(0.55 - k * 0.1, 0.75 - k * 0.1, hh / 4, toon(k % 2 ? '#2a2228' : '#3a3036'), { y: hh / 8 + k * hh / 4, parent: v, seg: 9 });
    const glow = sph(0.32, unlit('#ff8a3a', null, { fog: false }), { y: hh + 0.05, parent: v, cast: false }); H.vents.push({ v, top: [OX + vx, -14 + hh + 0.3, vz], glow });
  }
  H.worms = group({ parent: O }); const wr = P.rng(21);
  for (let i = 0; i < 26; i++) { const x = -3 + wr() * 7, z = -0.4 + wr() * 1.6, h = 0.5 + wr() * 0.8; cyl(0.05, 0.06, h, toon('#f2efe6'), { x, y: -14 + h / 2, z, parent: H.worms, seg: 6 }); sph(0.09, toon('#e2453c'), { x, y: -14 + h + 0.04, z, parent: H.worms, seg: 8 }); }
  H.bubbles = []; for (let i = 0; i < 18; i++) H.bubbles.push(sph(0.06 + (i % 3) * 0.03, unlit('#cfe9ff', null, { fog: false, transparent: true, opacity: 0.8 }), { parent: O, cast: false }));
  H.vLight = new THREE.PointLight('#ff9a50', 0, 14, 1.5); H.vLight.position.set(OX + 0.3, -10.5, 1); scene.add(H.vLight);
  return H;
};
