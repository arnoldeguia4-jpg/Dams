// "Rice Terraces: 2,000 Taon Nga Ba?" sets. Terraces bowl (x 0), growing terraces (x 120), classroom (x -120),
// dig site (x 220), lowland + bay (x -240), museum (x 330).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import * as P from './paint.js';

export const TR = 0, CN = 120, CL = -120, DG = 220, LW = -240, MU = 330;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const R = (s) => { let x = s >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };

// ---------------- painters ----------------
const paddyTex = (seed = 1, base = '#78b44a') => {
  const [c, g] = cv(512, 512), r = R(seed);
  g.fillStyle = '#6aa6a8'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) { g.fillStyle = r() > 0.15 ? base : '#8cc8c4'; g.fillRect(0, y, 512, 11); }
  for (let i = 0; i < 1400; i++) { const x = r() * 512, y = Math.floor(r() * 32) * 16 + 2; g.strokeStyle = r() > 0.5 ? '#4f8a36' : '#a6d466'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y + 9); g.lineTo(x + (r() - 0.5) * 5, y); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(230,250,255,0.5)'; g.fillRect(r() * 512, Math.floor(r() * 32) * 16 + 12, 20 + r() * 40, 2); }
  return P.ctex(c);
};
const stoneWall = (seed = 2, base = [138, 126, 108]) => {
  const [c, g] = cv(512, 256), r = R(seed);
  g.fillStyle = '#4a4036'; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 32) { let x = -r() * 40; while (x < 512) { const w = 34 + r() * 40, k = 0.8 + r() * 0.35; g.fillStyle = `rgb(${base.map((v) => Math.round(v * k)).join(',')})`; g.beginPath(); g.roundRect(x + 3, y + 3, w - 5, 27, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 8, y + 6, w * 0.5, 4); x += w; } }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(70,120,50,0.55)'; g.beginPath(); g.ellipse(r() * 512, r() * 40, 8 + r() * 14, 4 + r() * 6, 0, 0, 7); g.fill(); }
  return P.ctex(c);
};
const slopeTex = (seed = 3) => {
  const [c, g] = cv(512, 512), r = R(seed);
  g.fillStyle = '#5c8a3c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? '#4a7432' : '#79a04a'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 26, 6 + r() * 14, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 70; i++) { g.fillStyle = '#8a6a44'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 8, 3 + r() * 4, 0, 0, 7); g.fill(); }
  return P.ctex(c);
};
const soilLayers = () => {
  const [c, g] = cv(512, 512), r = R(9);
  const bands = [['#5a8a3a', 22], ['#4a3a2a', 90], ['#7a5a3a', 110], ['#9a7a52', 120], ['#6a6a62', 170]];
  let y = 0; for (const [col, h] of bands) { g.fillStyle = col; g.fillRect(0, y, 512, h); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(r() * 512, y + r() * h, 3 + r() * 9, 2 + r() * 4, 0, 0, 7); g.fill(); } y += h; }
  for (let i = 0; i < 26; i++) { g.fillStyle = '#141014'; g.beginPath(); g.ellipse(r() * 512, 130 + r() * 160, 5 + r() * 7, 3 + r() * 4, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 18; i++) { g.fillStyle = '#e8d48a'; g.beginPath(); g.ellipse(r() * 512, 150 + r() * 140, 4, 2.2, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(20,10,0,0.5)'; g.lineWidth = 3; for (const yy of [22, 112, 222, 342]) { g.beginPath(); for (let x = 0; x <= 512; x += 32) g.lineTo(x, yy + Math.sin(x * 0.05) * 4); g.stroke(); }
  return P.ctex(c);
};
/** a canvas texture you can redraw: returns {tex, draw(fn)} */
const live = (w, h) => { const [c, g] = cv(w, h); const tex = P.ctex(c, false); return { tex, g, c, draw: (fn) => { g.clearRect(0, 0, w, h); fn(g, w, h); tex.needsUpdate = true; } }; };
const hand = (g, txt, x, y, size, col = '#1c2a5a', n = 1e9, font = 'Georgia, serif') => { g.save(); g.fillStyle = col; g.font = `italic 900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (n >= txt.length) g.fillText(txt, x, y); else { const full = g.measureText(txt).width; g.beginPath(); g.rect(x - full / 2, y - size, full * n / txt.length, size * 2); g.clip(); g.fillText(txt, x, y); } g.restore(); };

// ---------------- terraces bowl ----------------
const DS = THREE.DoubleSide;
export const MTNS = [];
const PAD = [1, 2, 3].map((s) => paddyTex(s)), WALL = [4, 5].map((s) => stoneWall(s)), SLOPE = slopeTex(3);
const texRep = (t, rx, ry) => { const k = t.clone(); k.wrapS = k.wrapT = THREE.RepeatWrapping; k.repeat.set(rx, ry); k.needsUpdate = true; return k; };
/** amphitheatre of terraces opening toward +z. Returns per-level parts for growth animation. */
const bowl = ({ x = 0, y = 0, z = 0, ry = 0, levels = 12, r0 = 6, dr = 2.2, dy = 1.1, a0 = -0.35, a1 = Math.PI + 0.35, parent, grow = false, top = 22, s = 1, seg = 64, trees = true }) => {
  const G = group({ x, y, z, ry, parent }); if (s !== 1) G.scale.setScalar(s);
  const L = [], arc = a1 - a0;
  for (let k = 0; k < levels; k++) {
    const rk = r0 + k * dr, rn = rk + dr, yk = k * dy;
    const pm = toon('#ffffff', texRep(PAD[k % 3], rn / 3, rn / 3), { side: DS });
    const pad = new THREE.Mesh(new THREE.RingGeometry(rk - 0.02, rn + 0.02, seg, 1, a0, arc), pm); pad.rotation.x = -Math.PI / 2; pad.position.y = yk; pad.receiveShadow = true; G.add(pad);
    const wm = toon('#ffffff', texRep(WALL[k % 2], rn * arc / 1.6, dy / 0.9), { side: DS });
    // cylinder: x = r sin t, z = r cos t ; ring after rotation: x = r cos phi, z = -r sin phi  => t = phi + pi/2
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(rn, rn, dy, seg, 1, true, a0 + Math.PI / 2, arc), wm); wall.position.y = yk + dy / 2; wall.castShadow = wall.receiveShadow = true; G.add(wall);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(rn, Math.min(0.09, dr * 0.04), 5, seg, arc), toon('#6a8a44')); lip.rotation.x = -Math.PI / 2; lip.rotation.z = a0; lip.position.y = yk + dy + 0.02; G.add(lip);
    let slope = null;
    if (grow) { slope = new THREE.Mesh(new THREE.CylinderGeometry(rn, rk, dy, seg, 1, true, a0 + Math.PI / 2, arc), toon('#ffffff', texRep(SLOPE, rn * arc / 6, 1), { side: DS })); slope.position.y = yk + dy / 2; slope.receiveShadow = true; G.add(slope); }
    L.push({ pad, wall, lip, slope, yk, dy });
  }
  // mountain above the top terrace + wings
  const rL = r0 + levels * dr, yL = levels * dy;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rL + top * 1.6, rL, top, seg, 1, true, a0 + Math.PI / 2 + 0.3, arc - 0.6), toon('#ffffff', texRep(SLOPE, 8, 2), { side: DS })); m.position.y = yL + top / 2 - 0.02; m.receiveShadow = true; G.add(m);
  for (const sgn of [-1, 1]) { const phi = sgn < 0 ? a0 - 0.05 : a1 + 0.05, rm = (r0 + rL) / 2 + 2; const h = sph(rL * 0.55, toon('#ffffff', texRep(SLOPE, 3, 3)), { x: rm * Math.cos(phi), y: -rL * 0.06, z: -rm * Math.sin(phi), parent: G }); h.scale.set(1, 0.42 + levels * dy / rL * 0.5, 1); }
  // pines on the mountain rim
  const r = R(levels * 7 + Math.round(r0 * 10));
  if (trees) for (let i = 0; i < 26; i++) { const phi = a0 + 0.1 + r() * (arc - 0.2), rr = rL + 2 + r() * top * 1.2, yy = yL + (rr - rL) / 1.6 - 0.5; const t = group({ x: rr * Math.cos(phi), y: yy, z: -rr * Math.sin(phi), parent: G }); cyl(0.12, 0.16, 1.4, toon('#6a4a2e'), { y: 0.7, parent: t, seg: 5 }); const sc = 0.8 + r() * 0.8; for (let k = 0; k < 3; k++) cone((1.4 - k * 0.35) * sc, 1.6 * sc, toon(r() > 0.5 ? '#2f6a3a' : '#3a7a42'), { y: (1.4 + k * 0.9) * sc, parent: t, seg: 7 }); }
  MTNS.push(m); for (const c of G.children) if (c.isMesh && c.geometry.type === 'SphereGeometry') MTNS.push(c);
  return { G, L, dy, r0, dr, levels, mtn: m };
};
/** growth 0..levels (fractional): built steps rise, bare slope above */
const setGrow = (B, gv) => B.L.forEach((l, k) => {
  const f = Math.max(0, Math.min(1, gv - k));
  l.wall.visible = f > 0.02; l.wall.scale.y = Math.max(0.02, f); l.wall.position.y = l.yk + l.dy * f / 2;
  l.pad.visible = f > 0.25; l.lip.visible = f > 0.98; if (l.slope) l.slope.visible = f < 0.25;
});

// ---------------- props ----------------
const hut = (x, z, ry = 0, parent, s = 1) => { const H = group({ x, z, ry, parent }); H.scale.setScalar(s);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(0.12, 0.12, 1.6, toon('#6a4a2e'), { x: dx, y: 0.8, z: dz, parent: H, seg: 6 });
  tbox(2.4, 1.3, 2.4, toon('#ffffff', P.planks('#8a5a34', 12, 6)), { y: 2.25, parent: H, tm: 1.2 });
  const rf = cone(2.6, 2.6, toon('#c9a850'), { y: 4.1, parent: H, seg: 4 }); rf.rotation.y = Math.PI / 4; return H; };
const nipa = (x, z, ry = 0, parent) => { const H = group({ x, z, ry, parent });
  for (const [dx, dz] of [[-1.4, -1], [1.4, -1], [-1.4, 1], [1.4, 1]]) cyl(0.1, 0.1, 1.0, toon('#8a6a42'), { x: dx, y: 0.5, z: dz, parent: H, seg: 6 });
  tbox(3.2, 1.5, 2.4, toon('#d9b878'), { y: 1.75, parent: H }); tbox(0.7, 1.0, 0.05, toon('#3a2a1a'), { y: 1.6, z: 1.22, parent: H });
  const rf = cone(2.7, 1.8, toon('#b8944a'), { y: 3.4, parent: H, seg: 4 }); rf.rotation.y = Math.PI / 4; rf.scale.set(1.15, 1, 0.9); return H; };
const palm = (x, z, parent, h = 5, lean = 0.1) => { const t = group({ x, z, parent }); const tr = cyl(0.13, 0.2, h, toon('#8a6a42'), { y: h / 2, parent: t, seg: 6 }); tr.rotation.z = lean;
  for (let k = 0; k < 7; k++) { const l = cone(0.22, 2.6, toon(k % 2 ? '#4f8a3a' : '#3f7a32'), { y: h - 0.2, parent: t, seg: 4 }); l.rotation.z = Math.PI / 2 + 0.5; l.rotation.y = k * Math.PI * 2 / 7; l.position.x = Math.cos(k * Math.PI * 2 / 7) * 1.0 - lean * h; l.position.z = Math.sin(k * Math.PI * 2 / 7) * 1.0; } return t; };
const pine = (x, z, parent, s = 1, y = 0) => { const t = group({ x, y, z, parent }); cyl(0.12, 0.16, 1.4 * s, toon('#6a4a2e'), { y: 0.7 * s, parent: t, seg: 5 }); for (let k = 0; k < 3; k++) cone((1.4 - k * 0.35) * s, 1.6 * s, toon('#2f6a3a'), { y: (1.4 + k * 0.9) * s, parent: t, seg: 7 }); return t; };
const mountains = (parent, cx, cz, n = 7, spread = 60, h = 40, seed = 1) => { const r = R(seed); for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * spread / n * 2 + (r() - 0.5) * 10; const hh = h * (0.7 + r() * 0.6); const m = cone(hh * 0.9, hh, toon(['#4f7a5a', '#5a8a62', '#456e52'][i % 3]), { x, y: hh / 2 - 2, z: cz - r() * 30, parent, seg: 9 }); m.scale.set(1.5, 1, 1.2); } };

export const build = () => {
  const H = {};
  for (let i = 0; i < 9; i++) { const c = plane(52, 22, unlit('#ffffff', P.cloudTex(i + 3), { transparent: true, fog: false, depthWrite: false }), { x: -320 + i * 85, y: 70 + (i % 3) * 14, z: -300 }); c.userData.noND = true; }
  const gm = toon('#ffffff', P.grass('#6f9a45', 7));
  tbox(918.4, 0.1, 400, gm, { x: -240.8, y: -0.07, z: -60, tm: 8 }); tbox(478.4, 0.1, 400, gm, { x: 461.8, y: -0.07, z: -60, tm: 8 });
  tbox(3.2, 0.1, 258.9, gm, { x: DG, y: -0.07, z: -130.55, tm: 8 }); tbox(3.2, 0.1, 138.9, gm, { x: DG, y: -0.07, z: 70.55, tm: 8 });

  // ================= terraces (x 0) =================
  const T = group({ x: TR });
  H.bowl = bowl({ parent: T, levels: 14, r0: 6, dr: 2.2, dy: 1.1, top: 26 });
  bowl({ parent: T, x: -46, z: -14, ry: 0.7, levels: 10, r0: 5, dr: 2.4, dy: 1.2, top: 20 });
  bowl({ parent: T, x: 48, z: -10, ry: -0.75, levels: 11, r0: 5, dr: 2.3, dy: 1.15, top: 22 });
  mountains(T, 0, -110, 9, 140, 60, 2); mountains(T, 0, 170, 9, 160, 50, 3);
  tbox(4, 0.06, 40, toon('#ffffff', P.dirt('#a8885a', 32)), { x: 2, y: -0.02, z: 20, ry: 0.15, tm: 3 });   // path
  tbox(1.6, 0.04, 30, toon('#5a9ab8'), { x: -3.5, y: -0.03, z: 10, ry: -0.3 });                       // stream
  hut(-8.5, 7.5, 0.3, T, 0.9); hut(9.5, 9.5, -0.4, T, 0.85); hut(-12, 13, 0.5, T, 0.8);
  for (const [x, z] of [[-9, 11], [10.5, 12], [5.8, 5.8], [-5.2, 4.8]]) palm(x, z, T, 4.5 + (x % 2), 0.08 * Math.sign(x));
  // stone marker: slab + front face (live canvas)
  H.marker = group({ x: 0.9, z: 9.6, parent: T });
  tbox(1.3, 0.25, 0.5, toon('#7a7468'), { y: 0.12, parent: H.marker });
  tbox(1.1, 1.25, 0.28, toon('#ffffff', stoneWall(11, [150, 142, 128])), { y: 0.86, parent: H.marker, tm: 1 });
  H.mk = live(512, 600); const mf = plane(1.0, 1.15, unlit('#ffffff', H.mk.tex, { transparent: true }), { y: 0.86, z: 0.145, parent: H.marker }); mf.userData.noND = true;
  const ck = live(512, 256); ck.draw((g, w, h) => { g.fillStyle = '#968e80'; g.beginPath(); g.moveTo(10, 30); g.lineTo(500, 10); g.lineTo(490, 200); g.lineTo(300, 240); g.lineTo(20, 220); g.closePath(); g.fill(); g.strokeStyle = '#1a1410'; g.lineWidth = 10; g.stroke();
    g.font = '900 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(30,20,10,0.55)'; g.fillText('2,000', w / 2 + 5, 136); g.fillStyle = '#f4ead2'; g.fillText('2,000', w / 2, 130); });
  H.chunk = plane(0.98, 0.49, unlit('#ffffff', ck.tex, { transparent: true, side: THREE.DoubleSide }), { y: 1.08, z: 0.16, parent: H.marker }); H.chunk.userData.noND = true;
  H.chunk.visible = false;
  H.setMarker = (state) => H.mk.draw((g, w, h) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const carve = (t, y, s = 150, col = '#f4ead2') => { g.font = `900 ${s}px Georgia, serif`; g.fillStyle = 'rgba(30,20,10,0.55)'; g.fillText(t, w / 2 + 5, y + 6); g.fillStyle = col; g.fillText(t, w / 2, y); };
    if (state === 0 || state === 1) { carve('2,000', 210); carve('TAON', 400, 120); }
    if (state === 1) { g.strokeStyle = '#1a1410'; g.lineWidth = 9; g.beginPath(); g.moveTo(30, 110); g.lineTo(170, 200); g.lineTo(140, 290); g.lineTo(300, 250); g.lineTo(480, 320); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(300, 250); g.lineTo(340, 120); g.stroke(); }
    if (state === 2) { g.fillStyle = 'rgba(40,30,20,0.55)'; g.fillRect(20, 110, 472, 200); carve('~400', 210, 160, '#ffe27a'); carve('TAON', 400, 120); }
  });
  H.setMarker(0);
  // 1900s camp in the valley front
  const camp = group({ x: 3.2, z: 17.5, parent: T });
  for (const s of [-1, 1]) { const w = tbox(2.0, 0.05, 2.4, toon('#e8dcb8'), { x: s * 0.62, y: 0.85, parent: camp, rz: s * 0.95 }); w.castShadow = true; }
  tbox(0.06, 0.06, 2.4, toon('#6a4a2e'), { y: 1.62, parent: camp });
  H.table = group({ x: -1.7, z: 16.0, parent: T }); tbox(1.1, 0.06, 0.7, toon('#8a5a34'), { y: 0.82, parent: H.table }); for (const [dx, dz] of [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]]) tbox(0.05, 0.8, 0.05, toon('#6a4a2e'), { x: dx, y: 0.4, z: dz, parent: H.table });
  tbox(0.36, 0.03, 0.26, toon('#f4ecd2'), { x: -0.1, y: 0.87, parent: H.table, ry: 0.2 });
  // unused measuring tape + shovel on the ground (the "they never measured / never dug" props)
  H.tape = group({ x: 0.5, z: 18.4, parent: T }); cyl(0.2, 0.2, 0.09, toon('#e8c040'), { y: 0.05, parent: H.tape, rx: 0 }); tbox(0.9, 0.012, 0.05, toon('#f2e8a0'), { x: 0.6, y: 0.01, parent: H.tape });
  H.shovel = group({ x: 1.6, z: 18.6, parent: T, ry: 1.25 }); tbox(1.2, 0.05, 0.05, toon('#8a5a34'), { y: 0.04, parent: H.shovel }); tbox(0.32, 0.03, 0.26, toon('#8d949c'), { x: 0.72, y: 0.03, parent: H.shovel });
  // sun disk for the ending
  H.sunDisk = sph(42, unlit("#fff0b8", null, { fog: false }), { x: 0, y: 380, z: -480, parent: T }); H.sunDisk.userData.noND = true; H.sunDisk.visible = false;
  // mist
  H.mist = []; for (let i = 0; i < 0; i++) { const m = plane(30, 8, unlit('#ffffff', P.cloudTex(20 + i), { transparent: true, opacity: 0.32, depthWrite: false }), { x: -36 + i * 24, y: 16 + (i % 2) * 4, z: -30 - (i % 2) * 8, parent: T }); m.userData.noND = true; H.mist.push(m); }

  // ================= growing terraces (x 120) =================
  const C = group({ x: CN });
  H.grow = bowl({ parent: C, levels: 9, r0: 5, dr: 2.0, dy: 1.0, top: 22, grow: true });
  mountains(C, 0, -100, 7, 120, 55, 5);
  H.stones = []; for (let i = 0; i < 14; i++) { const s = tbox(0.32 + (i % 3) * 0.08, 0.24, 0.28, toon(['#8a7e6c', '#9a8e7a', '#7a705e'][i % 3]), { x: -1.8 + (i % 7) * 0.5, y: 0.12, z: 9 + Math.floor(i / 7) * 0.4, parent: C, ry: i }); H.stones.push(s); }
  for (const [x, z] of [[-8, 12], [8, 13], [-11, 18], [10, 19]]) pine(x, z, C, 1.2);

  // ================= classroom (x -120) =================
  const K = group({ x: CL });
  tbox(14, 0.1, 12, toon('#ffffff', P.planks('#9a6a3e', 41, 7)), { y: 0.05, parent: K, tm: 1.6 });
  tbox(14, 5, 0.2, toon('#ffffff', P.plaster('#e8dcb0', 42)), { y: 2.5, z: -3, parent: K });
  for (const s of [-1, 1]) tbox(0.2, 5, 12, toon('#ffffff', P.plaster('#dccf9e', 43)), { x: s * 5, y: 2.5, z: 2, parent: K });
  tbox(2.5, 1.5, 0.08, toon('#6a4a2e'), { x: 0.4, y: 2.05, z: -2.86, parent: K });
  H.board = live(1024, 600); const bp = plane(2.36, 1.38, unlit('#ffffff', H.board.tex), { x: 0.4, y: 2.05, z: -2.81, parent: K }); bp.userData.noND = true;
  H.poster = live(512, 640); H.posterMesh = plane(0.82, 1.02, unlit('#ffffff', H.poster.tex, { transparent: true }), { x: -1.45, y: 2.45, z: -2.86, parent: K }); H.posterMesh.userData.noND = true;
  H.cal = live(512, 400); const cm = plane(0.72, 0.56, unlit('#ffffff', H.cal.tex), { x: -1.45, y: 1.38, z: -2.86, parent: K }); cm.userData.noND = true;
  tbox(1.5, 0.08, 0.8, toon('#7a4a2a'), { x: -1.8, y: 0.86, z: -1.6, parent: K }); tbox(1.4, 0.82, 0.7, toon('#5a3a22'), { x: -1.8, y: 0.43, z: -1.6, parent: K });
  H.desks = []; for (let i = 0; i < 4; i++) { const d = group({ x: -1.5 + (i % 2) * 2.0 + Math.floor(i / 2) * 0.3, z: 0.9 + Math.floor(i / 2) * 1.5, parent: K }); tbox(0.9, 0.06, 0.55, toon('#a8743f'), { y: 0.72, parent: d }); tbox(0.86, 0.68, 0.06, toon('#8a5a34'), { y: 0.36, z: 0.25, parent: d }); H.desks.push(d); }
  tbox(0.08, 1.6, 1.6, toon('#cfe6ff'), { x: -4.88, y: 2.6, z: 0.5, parent: K }); // window glow
  H.classLight = new THREE.PointLight('#ffe6b8', 0, 12, 1.4); H.classLight.position.set(CL, 3.8, 1.5); scene.add(H.classLight);
  H.drawBoard = (n, star = 0) => H.board.draw((g, w, h) => {
    g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % w, (i * 53) % h, 120, 6);
    hand(g, 'Banaue Rice Terraces', w / 2, 120, 70, '#f4f4ee', n * 4);
    hand(g, '2,000 TAON', w / 2, 330, 190, '#ffe27a', Math.max(0, (n - 0.4) * 1.67) * 10);
    if (star > 0) { const s = star; g.save(); g.translate(880, 470); g.scale(s, s); g.fillStyle = '#ffd23a'; g.strokeStyle = '#141018'; g.lineWidth = 8; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 40 : 95; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
  });
  H.drawPoster = () => H.poster.draw((g, w, h) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2030'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#79b44a' : '#5f9a3a'; g.beginPath(); g.ellipse(w / 2, 420 - k * 34, 220 - k * 18, 60, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#4a3a2a'; g.lineWidth = 4; g.stroke(); }
    g.fillStyle = '#87c4e8'; g.fillRect(14, 14, w - 28, 120); g.fillStyle = '#c0353a'; g.font = '900 100px Georgia, serif'; g.textAlign = 'center'; g.fillText('2,000', w / 2, 530); g.font = '900 64px Georgia, serif'; g.fillText('TAON', w / 2, 600); });
  H.drawCal = (yr) => H.cal.draw((g, w, h) => { g.fillStyle = '#f8f4ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0353a'; g.fillRect(0, 0, w, 90); g.strokeStyle = '#2a2030'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#ffffff'; g.font = '900 60px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAON', w / 2, 48); g.fillStyle = '#2a2030'; g.font = '900 210px Georgia, serif'; g.fillText(String(yr), w / 2, 250); });
  H.drawPoster(); H.drawCal(1912); H.drawBoard(0);

  // ================= dig site (x 220) =================
  const D = group({ x: DG });
  bowl({ parent: D, z: -10, levels: 9, r0: 5, dr: 2.2, dy: 1.1, top: 20 });
  mountains(D, 0, -100, 7, 120, 50, 9);
  const mud = toon('#ffffff', P.dirt('#8a6a44', 32)), layT = soilLayers(), lay = toon('#ffffff', layT);
  tbox(30, 0.4, 10, mud, { y: -0.2, z: -6.1, parent: D, tm: 3 }); tbox(30, 0.4, 14, mud, { y: -0.2, z: 8.1, parent: D, tm: 3 });
  tbox(13.4, 0.4, 2.2, mud, { x: -8.3, y: -0.2, parent: D, tm: 3 }); tbox(13.4, 0.4, 2.2, mud, { x: 8.3, y: -0.2, parent: D, tm: 3 });
  tbox(3.2, 1.4, 0.1, lay, { y: -0.7, z: -1.12, parent: D, tm: 1.4 }); tbox(0.1, 1.4, 2.2, lay, { x: -1.62, y: -0.7, parent: D, tm: 1.4 }); tbox(0.1, 1.4, 2.2, lay, { x: 1.62, y: -0.7, parent: D, tm: 1.4 }); tbox(3.2, 1.4, 0.1, lay, { y: -0.7, z: 1.12, parent: D, tm: 1.4 });
  tbox(3.2, 0.1, 2.2, toon('#6a5a46'), { y: -1.42, parent: D });
  for (const [x, z] of [[-1.6, -1.1], [1.6, -1.1], [-1.6, 1.1], [1.6, 1.1]]) cyl(0.03, 0.03, 0.5, toon('#c9a46a'), { x, y: 0.25, z, parent: D, seg: 5 });
  for (const z of [-1.1, 1.1]) tbox(3.2, 0.015, 0.015, toon('#e8e0c8'), { y: 0.42, z, parent: D, cast: false });
  for (const x of [-1.6, 1.6]) tbox(0.015, 0.015, 2.2, toon('#e8e0c8'), { x, y: 0.42, parent: D, cast: false });
  const bk = group({ x: 2.4, z: -1.8, parent: D }); cyl(0.26, 0.2, 0.42, toon('#3a6fb0'), { y: 0.21, parent: bk });
  const sv = group({ x: -2.5, z: -1.6, parent: D }); cyl(0.42, 0.42, 0.12, toon('#8a5a34'), { y: 0.5, parent: sv, open: true }); for (const s of [-1, 1]) tbox(0.05, 0.5, 0.05, toon('#6a4a2e'), { x: s * 0.36, y: 0.25, parent: sv });
  H.digPuff = 0;

  // ================= lowland + bay (x -240) =================
  const Lw = group({ x: LW });
  tbox(60, 0.04, 70, toon('#5a9ab8'), { x: -40, y: -0.04, z: -60, parent: Lw });   // bay
  tbox(30, 0.06, 3, toon('#e8d8a8'), { x: -15, y: -0.02, z: -24.5, parent: Lw, ry: 0.05 }); // beach
  H.ship = group({ x: -22, z: -40, parent: Lw, ry: 0.3 });
  tbox(9, 1.6, 2.6, toon('#6a3a22'), { y: 0.8, parent: H.ship }); tbox(2.4, 1.4, 2.4, toon('#5a3020'), { x: -3.6, y: 2.2, parent: H.ship }); tbox(1.6, 0.9, 2.2, toon('#5a3020'), { x: 3.8, y: 1.9, parent: H.ship });
  for (const [mx, mh] of [[-1.6, 8], [1.2, 9], [3.6, 6]]) { cyl(0.12, 0.14, mh, toon('#4a2a18'), { x: mx, y: mh / 2 + 1.4, parent: H.ship, seg: 6 }); for (const k of [0.45, 0.75]) tbox(0.06, mh * 0.28, 3.2 - k * 1.2, toon('#efe6cf'), { x: mx + 0.1, y: 1.4 + mh * k, parent: H.ship }); }
  nipa(2, 2, 0.2, Lw); nipa(12, -3, -0.3, Lw); nipa(-12, 3, 0.5, Lw); nipa(9, -6, 0.1, Lw);
  for (const [x, z] of [[-3, 6], [5, 8], [-9, -9], [13, 3], [-16, -12], [7, -12], [-1, -14]]) palm(x, z, Lw, 4.5 + Math.abs(x % 2), 0.1);
  mountains(Lw, 85, -95, 5, 50, 40, 12); mountains(Lw, 20, -130, 7, 160, 60, 13);
  tbox(3, 0.05, 60, toon('#ffffff', P.dirt('#b89a6a', 33)), { x: 12, y: -0.01, z: -6, ry: -0.9, parent: Lw, tm: 3 });

  // ================= museum (x 330) =================
  const Mu = group({ x: MU });
  tbox(14, 0.1, 12, toon('#ffffff', P.tiles('#d8cdb8', '#8a8070', 51, 6)), { y: 0.05, parent: Mu, tm: 2.4 });
  tbox(14, 6, 0.2, toon('#ffffff', P.plaster('#6a3a3a', 52)), { y: 3, z: -3, parent: Mu });
  for (const s of [-1, 1]) tbox(0.2, 6, 12, toon('#ffffff', P.plaster('#5a3434', 53)), { x: s * 5, y: 3, z: 2, parent: Mu });
  const sign = plane(1.5, 0.5, unlit('#ffffff', P.label('MUSEO', { w: 768, h: 256, bg: '#2a2030', fg: '#e8c86a', font: '900 170px Georgia, serif', border: '#e8c86a', lw: 12 })), { y: 4.1, z: -2.88, parent: Mu }); sign.userData.noND = true;
  for (const x of [-2.4, 2.4]) { tbox(1.0, 1.3, 0.06, toon('#c9a040'), { x, y: 2.7, z: -2.88, parent: Mu }); tbox(0.86, 1.16, 0.07, toon('#ffffff', P.label(x < 0 ? 'Ifugao' : 'Cordillera', { w: 384, h: 512, bg: '#e8dcc0', fg: '#4a3a2a', font: 'italic 900 64px Georgia, serif' })), { x, y: 2.7, z: -2.86, parent: Mu }); }
  tbox(1.4, 1.0, 1.0, toon('#e8e2d4'), { y: 0.5, z: -0.6, parent: Mu }); tbox(1.5, 0.08, 1.1, toon('#c9a040'), { y: 1.02, z: -0.6, parent: Mu });
  bowl({ parent: Mu, y: 1.06, z: -0.75, levels: 8, r0: 0.12, dr: 0.06, dy: 0.035, top: 0.25, seg: 40, trees: false });
  H.museLight = new THREE.PointLight('#ffe6c0', 0, 10, 1.3); H.museLight.position.set(MU, 3.6, 1.0); scene.add(H.museLight);
  return H;
};
export { setGrow };
