// "Saan Nagsimula ang Balut?": 3D sets far apart on x. Fronts face +z.
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';

const ctex = (w, h, draw, rep = null) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; };
const noise = (g, w, h, n, cols, sz = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(Math.random() * w, Math.random() * h, sz, sz); } };
const fitText = (g, t, x, y, maxW, px, font = 'LG') => { let s = px; g.font = `${s}px ${font}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `${s}px ${font}`; } g.fillText(t, x, y); };
let seedR = 7; const rnd = () => { seedR = (seedR * 16807) % 2147483647; return seedR / 2147483647; };

const T = {
  asphalt: () => ctex(512, 512, (g, w, h) => { g.fillStyle = '#3a3c44'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, ['#30323a', '#46484f', '#2a2c33', '#4d4f58']); }, true),
  conc: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#9a968c'; g.fillRect(0, 0, w, h); noise(g, w, h, 2000, ['#8a867c', '#aaa69c']); g.strokeStyle = '#7a766c'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, true),
  wall: (c = '#e0c890') => ctex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); noise(g, w, h, 1500, ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.08)'], 4); }, true),
  wood: () => ctex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) { g.fillStyle = ['#8a5a32', '#7a4e2a', '#946238'][(y / 32) % 3]; g.fillRect(0, y, w, 32); g.fillStyle = '#5a3a1e'; g.fillRect(0, y, w, 2); g.strokeStyle = 'rgba(60,35,15,0.35)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, y + 8 + k * 8); g.bezierCurveTo(w * 0.3, y + 4 + k * 8, w * 0.6, y + 14 + k * 8, w, y + 8 + k * 8); g.stroke(); } } }, true),
  bamboo: () => ctex(128, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#c8a860' : '#b89850'; g.fillRect(x, 0, 16, h); g.fillStyle = '#8a7038'; g.fillRect(x, 0, 2, h); for (let y = (x * 7) % 60; y < h; y += 60) g.fillRect(x, y, 16, 3); } }, true),
  nipa: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#a88a52'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 14) for (let x = -10; x < w; x += 8) { g.strokeStyle = ['#8a6e3a', '#c2a468', '#9a7c44'][(x + y) % 3]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 18); g.stroke(); } }, true),
  grass: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#6aa84a'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#5a9a3e', '#7ab85a', '#4a8a34', '#8ac46a'], 4); }, true),
  sand: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#c8b080'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#b8a070', '#d8c090', '#a89060'], 3); }, true),
  husk: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#c9a052'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.save(); g.translate(Math.random() * w, Math.random() * h); g.rotate(Math.random() * 7); g.fillStyle = ['#e0b862', '#a8803a', '#d8a84a', '#8a6a2e'][i % 4]; g.beginPath(); g.ellipse(0, 0, 6, 2.2, 0, 0, 7); g.fill(); g.restore(); } }, true),
  water: (c1 = '#3a7aa8', c2 = '#5a9ac4') => ctex(512, 512, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.strokeStyle = c2; g.lineWidth = 3; for (let i = 0; i < 160; i++) { const x = Math.random() * w, y = Math.random() * h, l = 10 + Math.random() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke(); } }, true),
  roofTile: () => ctex(256, 128, (g, w, h) => { g.fillStyle = '#5a2a22'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = '#7a3a2a'; g.fillRect(x, 0, 10, h); } for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y, w, 3); } }, true),
  tin: (c = '#8a9aa4') => ctex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, c); gr.addColorStop(0.5, '#cfd8dc'); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } g.fillStyle = 'rgba(150,80,40,0.35)'; for (let i = 0; i < 12; i++) g.fillRect(Math.random() * w, Math.random() * h, 10 + Math.random() * 20, 5); }, true),
  cloth: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c84a3a'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h); g.globalAlpha = 0.6; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 10); g.globalAlpha = 1; }, true),
  weave: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8904a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16 + y / 16) % 2 ? '#9a7434' : '#d2aa62'; g.fillRect(x + 1, y + 1, 14, 14); } }, true),
  window: (lit) => ctex(128, 128, (g, w, h) => { g.fillStyle = lit ? '#ffd88a' : '#2a3450'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a3020'; g.fillRect(0, 60, w, 8); g.fillRect(60, 0, 8, h); g.lineWidth = 10; g.strokeStyle = '#4a3020'; g.strokeRect(0, 0, w, h); if (lit) { g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(10, 10, 40, 40); } }),
};

const sign = (txt, sub, w, h, bg, fg) => ctex(1024, Math.round(1024 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(14, 14, W - 28, H - 28); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (sub) { fitText(g, sub, W / 2, H * 0.3, W * 0.8, H * 0.22); fitText(g, txt, W / 2, H * 0.66, W * 0.86, H * 0.42); } else fitText(g, txt, W / 2, H * 0.55, W * 0.86, H * 0.6); });
const signMesh = (H, parent, txt, sub, w, h, bg, fg, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sign(txt, sub, w, h, bg, fg) })); m.position.set(...p); parent.add(m); H.texts.push(m); return m; };

export const X = { street: 0, lake: 60, pateros: 120, balutan: 180, table: 240, china: 300 };

// --------------- props ---------------
const eggGeo = (() => { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, a = t * Math.PI; const r = Math.sin(a) * (1 - 0.18 * Math.cos(a)) * 0.5; pts.push(new THREE.Vector2(Math.max(0.0001, r), -Math.cos(a) * 0.68)); } return new THREE.LatheGeometry(pts, 20); })();
export const egg = (parent, s = 0.06, col = '#f2ece0', p = [0, 0, 0], r = [0, 0, 0]) => { const m = new THREE.Mesh(eggGeo, toon(col)); m.scale.setScalar(s); m.position.set(...p); m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
export const mkEgg = (parent) => { const p = new THREE.Group(); parent.add(p); egg(p, 0.065, '#f4eee2', [0, 0.045, 0]); p.visible = false; return p; };
export const mkEggOpen = (parent) => { const p = new THREE.Group(); parent.add(p); const e = egg(p, 0.065, '#f4eee2', [0, 0.045, 0]);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 16), toon('#e8c060')); top.position.set(0, 0.088, 0); p.add(top); p.visible = false; return p; };
export const mkSalt = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 12, 1, true), toon('#f4efe0', null, { side: THREE.DoubleSide })); c.rotation.x = Math.PI; c.position.y = 0.05; p.add(c);
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), toon('#ffffff')); s.scale.y = 0.4; s.position.y = 0.09; p.add(s); p.visible = false; return p; };
export const mkBowl = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.045, 0.045, 20), toon('#f4f4f0')); b.position.y = 0.022; p.add(b);
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.004, 20), toon('#c8a870')); v.position.y = 0.04; p.add(v);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.025, 4, 8), toon(i % 2 ? '#d0242a' : '#3a9a3a')); c.rotation.set(Math.PI / 2, 0, i * 0.8); c.position.set(Math.cos(i * 1.6) * 0.03, 0.044, Math.sin(i * 1.6) * 0.03); p.add(c); } p.visible = false; return p; };
/** vendor basket (bakol): woven, cloth-covered, eggs peeking */
export const basket = (parent, s = 1) => { const p = new THREE.Group(); parent.add(p); p.scale.setScalar(s); const wv = toon('#ffffff', T.weave());
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.26, 20, 1, true), new THREE.MeshToonMaterial({ map: wv.map, side: THREE.DoubleSide, gradientMap: wv.gradientMap })); b.position.y = 0.13; b.castShadow = true; p.add(b);
  const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 20), wv); bt.position.y = 0.01; p.add(bt);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.32), toon('#ffffff', T.cloth())); cl.position.y = 0.06; cl.scale.y = 1.2; p.add(cl);
  for (let i = 0; i < 4; i++) egg(p, 0.07, '#f4eee2', [-0.06 + i * 0.045, 0.27, 0.12 - (i % 2) * 0.05], [0.5, 0, 0.3 - i * 0.2]);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 6, 24, Math.PI), toon('#8a6a32')); hd.position.y = 0.26; p.add(hd);
  return p; };
export const mkBasket = (parent) => { const p = basket(parent, 0.85); p.visible = false; return p; };
/** gasera / kerosene lamp with a warm flame and point light */
export const mkLamp = (parent) => { const p = new THREE.Group(); parent.add(p); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.09, 14), toon('#7a8a54')); t.position.y = 0.045; p.add(t);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.03, 8), toon('#3a3a3a')); n.position.y = 0.1; p.add(n);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), unlit('#ffcc55')); fl.scale.y = 1.8; fl.position.y = 0.135; fl.userData.noND = true; p.add(fl);
  const L = new THREE.PointLight('#ffb050', 0.8, 3, 1.8); L.position.y = 0.16; p.add(L); p.userData.light = L; p.visible = false; return p; };

// --------------- duck (itik) ---------------
const DUCKM = { body: toon('#7a5a3a'), dark: toon('#3a2a1e'), bill: toon('#e0a030'), head: toon('#4a5a34'), white: toon('#efe8da') };
const duck = (parent, s = 1, kind = 0) => { const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  const bm = kind === 2 ? DUCKM.white : DUCKM.body;
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), bm); b.scale.set(0.85, 0.75, 1.3); b.position.y = 0.2; b.castShadow = true; g.add(b);
  const tl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 8), bm); tl.rotation.x = -2.2; tl.position.set(0, 0.26, -0.2); g.add(tl);
  const nk = new THREE.Group(); nk.position.set(0, 0.28, 0.16); g.add(nk);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), kind === 1 ? DUCKM.head : bm); hd.position.set(0, 0.1, 0.02); nk.add(hd);
  const nc = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.12, 10), kind === 1 ? DUCKM.head : bm); nc.position.y = 0.03; nk.add(nc);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.09), DUCKM.bill); bl.position.set(0, 0.085, 0.1); nk.add(bl);
  for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), DUCKM.dark); e.position.set(sd * 0.055, 0.12, 0.06); nk.add(e); }
  const wings = []; for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), kind === 2 ? DUCKM.white : DUCKM.dark); w.scale.set(0.3, 0.55, 1.05); w.position.set(sd * 0.12, 0.22, -0.02); g.add(w); wings.push(w); }
  const legs = []; for (const sd of [-1, 1]) { const l = new THREE.Group(); l.position.set(sd * 0.05, 0.12, 0); g.add(l); const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 6), DUCKM.bill); lg.position.y = -0.05; l.add(lg); const ft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 0.06), DUCKM.bill); ft.position.set(0, -0.1, 0.02); l.add(ft); legs.push(l); }
  return { g, nk, wings, legs, b }; };
/** flock: n ducks around centre c, each with a swim/walk behaviour driven by update(f) */
const flock = (H, parent, n, c, rx, rz, mode, sc = 1) => { const F = []; for (let i = 0; i < n; i++) { const d = duck(parent, sc * (0.9 + rnd() * 0.25), i % 5 === 0 ? 1 : i % 7 === 3 ? 2 : 0); d.c = [c[0] + (rnd() * 2 - 1) * rx, c[1], c[2] + (rnd() * 2 - 1) * rz]; d.ph = rnd() * 100; d.spd = 0.4 + rnd() * 0.6; d.mode = mode; d.dir = rnd() * 6.28; F.push(d); } H.flocks.push(F); return F; };
const animFlock = (F, f, w) => { for (const d of F) { const t = f / 30 * d.spd + d.ph; let x = d.c[0], z = d.c[2], ry = d.dir;
  if (d.mode === 'swim') { x += Math.sin(t * 0.35) * 0.5; z += Math.cos(t * 0.27) * 0.35; ry = Math.atan2(Math.cos(t * 0.35) * 0.175, -Math.sin(t * 0.27) * 0.0945); d.g.position.set(x, d.c[1] + Math.sin(t * 2) * 0.01 - 0.1, z); d.legs.forEach((l) => (l.visible = false)); d.nk.rotation.x = Math.sin(t * 1.3) > 0.85 ? 1.2 : 0.1 * Math.sin(t * 2); }
  else { const away = w.duckAway ?? 0; x += Math.sin(t * 0.3) * 0.25 + away * 7 * (0.7 + 0.3 * Math.sin(d.ph)); z += Math.cos(t * 0.22) * 0.2; ry = away > 0.02 ? Math.PI / 2 : d.dir + Math.sin(t * 0.5) * 0.8;
    d.g.position.set(x, d.c[1] + Math.abs(Math.sin(t * 5)) * 0.015, z); d.g.rotation.z = Math.sin(t * 5) * 0.08; d.legs.forEach((l, k) => (l.rotation.x = Math.sin(t * 5 + k * Math.PI) * 0.5)); d.nk.rotation.x = Math.sin(t * 0.9 + d.ph) > 0.7 ? 1.0 : 0.15 * Math.sin(t * 3); }
  d.g.rotation.y = ry; d.wings.forEach((wg, k) => (wg.rotation.z = (k ? -1 : 1) * Math.max(0, Math.sin(t * 0.7 + d.ph) - 0.93) * 8)); } };

// --------------- shared builders ---------------
const nipaHut = (parent, x, z, ry = 0, s = 1) => { const G = group({ parent, x, z, ry, s }); const bm = toon('#ffffff', T.bamboo()), nm = toon('#ffffff', T.nipa());
  for (const [a, b] of [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]]) cyl(0.07, 0.07, 1.2, toon('#6a4a2a'), { parent: G, x: a, y: 0.6, z: b });
  tbox(2.8, 0.1, 2.2, toon('#8a6a3a'), { parent: G, y: 1.2 }); tbox(2.6, 1.4, 2.0, bm, { parent: G, y: 1.95, tm: 1.5 });
  const rf = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.6, 4), nm); rf.rotation.y = Math.PI / 4; rf.position.y = 3.4; rf.scale.set(1.15, 1, 0.95); rf.castShadow = true; G.add(rf);
  tbox(0.6, 0.9, 0.05, toon('#4a3018'), { parent: G, y: 1.8, z: 1.01 }); tbox(0.5, 0.45, 0.05, toon('#2a1a10'), { parent: G, x: 0.8, y: 2.0, z: 1.01 });
  for (let i = 0; i < 5; i++) tbox(0.5, 0.06, 0.18, toon('#7a5a30'), { parent: G, y: 0.25 + i * 0.22, z: 1.3 + i * 0.12 - 0.5, x: -0.6 }); return G; };
const palm = (parent, x, z, h = 5, s = 1) => { const G = group({ parent, x, z, s }); const tr = toon('#8a6a42');
  for (let i = 0; i < 6; i++) cyl(0.13 - i * 0.01, 0.14 - i * 0.01, h / 6 + 0.02, tr, { parent: G, x: Math.sin(i * 0.4) * 0.15 * i / 6, y: h / 6 * (i + 0.5) });
  const lf = toon('#3a8a3a', null, { side: THREE.DoubleSide }); for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.4), lf); l.position.set(0, h, 0); l.rotation.set(-1.0, k * 0.9, 0, 'YXZ'); l.translateY(1.0); G.add(l); }
  for (let k = 0; k < 3; k++) sph(0.13, toon('#5a4a22'), { parent: G, x: Math.cos(k * 2) * 0.18, y: h - 0.15, z: Math.sin(k * 2) * 0.18 }); return G; };
const tree = (parent, x, z, s = 1, c = '#4a9a44') => { const G = group({ parent, x, z, s }); cyl(0.15, 0.2, 2, toon('#6a4a2a'), { parent: G, y: 1 }); for (let i = 0; i < 4; i++) sph(0.9 - i * 0.1, toon(c), { parent: G, x: Math.cos(i * 1.7) * 0.5, y: 2.4 + i * 0.35, z: Math.sin(i * 1.7) * 0.4 }); return G; };
const mountains = (parent, x0, z, n, col = '#6a8aa0') => { for (let i = 0; i < n; i++) cone(14 + (i % 3) * 5, 10 + (i % 4) * 4, toon(col), { parent, x: x0 + (i - n / 2) * 18, y: 4, z: z - (i % 2) * 8, seg: 6, cast: false }); };
const fence = (parent, x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.35), bm = toon('#b8984e'); for (let i = 0; i <= n; i++) cyl(0.03, 0.03, 0.7, bm, { parent, x: x0 + (x1 - x0) * i / n, y: 0.35, z: z0 + (z1 - z0) * i / n });
  const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0); for (const y of [0.25, 0.55]) { const r = cyl(0.02, 0.02, L, bm, { parent, x: (x0 + x1) / 2, y, z: (z0 + z1) / 2 }); r.rotation.set(Math.PI / 2, 0, 0); r.rotation.y = ry; r.rotation.order = 'YXZ'; } };
const house = (parent, x, z, w, h, col, lit, roof = '#7a3a2a') => { const G = group({ parent, x, z }); tbox(w, h, 3, toon('#ffffff', T.wall(col)), { parent: G, y: h / 2, z: -1.5 });
  const r = tbox(w + 0.4, 0.15, 3.6, toon('#ffffff', T.tin(roof === 'tin' ? '#8a9aa4' : '#8a4a3a')), { parent: G, y: h + 0.3, z: -1.4 }); r.rotation.x = -0.18;
  for (let i = 0; i < Math.floor(w / 1.6); i++) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: T.window(lit && (i + Math.round(x)) % 3 !== 1) })); wm.position.set(-w / 2 + 0.9 + i * 1.6, h * 0.6, 0.01); G.add(wm); }
  tbox(0.8, 1.6, 0.06, toon('#5a3a22'), { parent: G, x: w / 2 - 0.7, y: 0.8, z: 0.02 }); return G; };
const lampPost = (H, parent, x, z, col = '#ffd890') => { const G = group({ parent, x, z }); cyl(0.05, 0.07, 4.2, toon('#3a3e44'), { parent: G, y: 2.1 }); tbox(0.9, 0.06, 0.08, toon('#3a3e44'), { parent: G, x: 0.4, y: 4.15 });
  const b = sph(0.13, unlit(col), { parent: G, x: 0.8, y: 4.0, cast: false }); b.userData.noND = true; const L = new THREE.PointLight(col, 0, 12, 1.2); L.position.set(x + 0.8, 3.9, z); parent.add(L); L.userData.base = 9; H.lights.push(L); return G; };

export const build = () => {
  const H = { texts: [], lights: [], bulbs: [], props: {}, flocks: [], waters: [], glows: [] };
  // ================= STREET (night) =================
  { const S = group({ x: X.street }); H.street = S;
    tbox(60, 0.1, 9, toon('#ffffff', T.asphalt()), { parent: S, y: -0.05, z: 1, tm: 4 });
    tbox(60, 0.15, 2.2, toon('#ffffff', T.conc()), { parent: S, y: 0.075, z: -3.6, tm: 1.2 });
    tbox(60, 0.15, 2.0, toon('#ffffff', T.conc()), { parent: S, y: 0.075, z: 6.5, tm: 1.2 });
    const cols = ['#d8c08a', '#a8c0c8', '#e0a890', '#c8d8a0', '#e8d8b0', '#b0a8c8', '#d8b0a0'];
    for (let i = 0; i < 9; i++) house(S, -16 + i * 4.2, -4.7, 3.8, 3.0 + (i % 3) * 0.6, cols[i % 7], true, i % 2 ? 'tin' : 'red');
    // sari-sari store
    const st = group({ parent: S, x: 2.6, z: -4.6 }); tbox(2.6, 0.08, 0.9, toon('#7a5a32'), { parent: st, y: 1.0, z: 0.45 });
    for (let i = 0; i < 8; i++) tbox(0.14, 0.2, 0.14, toon(['#e04a3a', '#f2c230', '#3a8ad0', '#4ab04a'][i % 4]), { parent: st, x: -1.1 + i * 0.3, y: 1.14, z: 0.45 });
    signMesh(H, st, 'TINDAHAN NI ALING NENA', null, 2.6, 0.42, '#f2c230', '#8a2a1a', [0, 2.55, 0.06]);
    for (let i = 0; i < 4; i++) lampPost(H, S, -12 + i * 8, -2.6);
    const moon = sph(2.2, unlit('#fff4d0'), { parent: S, x: 10, y: 28, z: -70, cast: false }); moon.userData.noND = true;
    for (let i = 0; i < 60; i++) { const s = sph(0.12, unlit('#ffffff'), { parent: S, x: (rnd() - 0.5) * 140, y: 22 + rnd() * 40, z: -80, cast: false }); s.userData.noND = true; }
    for (let i = 0; i < 4; i++) tree(S, -22 + i * 15, -7.5, 1.1, '#2a5a3a');
  }
  // ================= LAKE (Laguna de Bay, 1700s) =================
  { const S = group({ x: X.lake }); H.lake = S;
    tbox(60, 0.2, 14, toon('#ffffff', T.grass()), { parent: S, y: -0.1, z: -7, tm: 3 });
    tbox(60, 0.2, 2.5, toon('#ffffff', T.sand()), { parent: S, y: -0.08, z: 1.2, tm: 2 });
    const wt = T.water(); const wm = toon('#ffffff', wt); const wp = plane(120, 80, wm, { parent: S, y: -0.12, z: 42 }); wp.rotation.x = -Math.PI / 2; wt.repeat.set(30, 20); H.waters.push(wt);
    nipaHut(S, -4.5, -3.5, 0.2); nipaHut(S, 5.5, -5, -0.3, 0.9); nipaHut(S, 13, -4, 0, 1);
    for (const [x, z, h] of [[-9, -2, 5.5], [-1, -6, 6], [9, -2.5, 5], [16, -6, 6.5], [-14, -5, 6]]) palm(S, x, z, h);
    mountains(S, 0, -60, 9, '#7a9ab0');
    // bamboo duck pen at the water edge
    fence(S, -2.5, 2.2, 3.5, 2.2); fence(S, -2.5, 2.2, -2.5, 6); fence(S, 3.5, 2.2, 3.5, 6); fence(S, -2.5, 6, 3.5, 6);
    flock(H, S, 18, [0.5, 0, 4.1], 2.6, 1.6, 'swim'); flock(H, S, 14, [8, 0, 6], 4, 2.5, 'swim'); flock(H, S, 8, [-6, 0.1, -0.2], 1.6, 0.7, 'walk');
    // trader's boat (sampan with a sail)
    const bt = group({ parent: S, x: -9, z: 6, ry: 0.5 }); H.boat = bt; const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.35, 4.6, 12, 1, false, 0, Math.PI), toon('#6a4022', null, { side: THREE.DoubleSide })); hull.rotation.set(0, 0, Math.PI / 2); hull.rotation.order = 'ZYX'; hull.rotateX(Math.PI); hull.position.y = 0.25; hull.scale.set(1, 1, 0.8); bt.add(hull);
    cyl(0.05, 0.05, 3.4, toon('#5a3a1e'), { parent: bt, y: 1.9 }); const sl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), toon('#d8b878', null, { side: THREE.DoubleSide })); sl.position.set(0, 2.2, -0.3); bt.add(sl);
    for (let i = 0; i < 6; i++) tbox(0.06, 2.4, 0.03, toon('#8a6a3a'), { parent: bt, x: -0.9 + i * 0.36, y: 2.2, z: -0.28 });
    const bk = basket(bt, 1.0); bk.position.set(0.8, 0.3, 0);
    // snails (kuhol) on the bank
    for (let i = 0; i < 24; i++) { const s = sph(0.05, toon(['#5a4a3a', '#7a6248'][i % 2]), { parent: S, x: -3 + rnd() * 9, y: 0.03, z: 1.0 + rnd() * 1.1 }); s.scale.set(1, 0.7, 1.2); }
  }
  // ================= PATEROS (1950s duck town by the river; city later) =================
  { const S = group({ x: X.pateros }); H.pateros = S;
    tbox(60, 0.2, 12, toon('#ffffff', T.grass()), { parent: S, y: -0.1, z: -5, tm: 3 });
    const wt = T.water('#4a8aa8', '#7ab0c8'); const wm = toon('#ffffff', wt); const wp = plane(80, 30, wm, { parent: S, y: -0.12, z: 16 }); wp.rotation.x = -Math.PI / 2; wt.repeat.set(20, 8); H.waters.push(wt); H.patWater = wm;
    const dirty = toon('#ffffff', T.water('#5a5a3e', '#7a7656')); H.dirty = dirty; H.patWaterMesh = wp; H.cleanW = wm;
    for (let i = 0; i < 8; i++) house(S, -18 + i * 5, -6.5, 4, 2.8 + (i % 2) * 0.5, ['#e0c890', '#c8d8a0', '#d8b0a0', '#a8c0c8'][i % 4], false);
    // arch sign
    const ar = group({ parent: S, x: 0, z: -2.5 }); for (const s of [-1, 1]) tbox(0.3, 3.6, 0.3, toon('#e8e0cc'), { parent: ar, x: s * 2.4, y: 1.8 }); tbox(5.4, 0.9, 0.3, toon('#c8402a'), { parent: ar, y: 3.9 });
    signMesh(H, ar, 'PATEROS', 'MALIGAYANG PAGDATING SA', 4.8, 0.78, '#fff4dc', '#9a2a1a', [0, 3.9, 0.16]);
    // duck pens (kural) along the river bank
    for (const [x0, x1] of [[-14, -6], [-4, 4], [6, 14]]) { fence(S, x0, 1.0, x1, 1.0); fence(S, x0, 1.0, x0, 5.5); fence(S, x1, 1.0, x1, 5.5); }
    H.patFlock = [...flock(H, S, 26, [-10, 0, 3.3], 3.4, 1.8, 'swim'), ...flock(H, S, 26, [0, 0, 3.3], 3.4, 1.8, 'swim'), ...flock(H, S, 26, [10, 0, 3.3], 3.4, 1.8, 'swim')];
    H.walkers = flock(H, S, 16, [-2, 0.1, -0.4], 5, 0.9, 'walk');
    for (const x of [-20, -8, 8, 20]) tree(S, x, -9, 1.2);
    // city (shown later): grey towers + factory
    const city = group({ parent: S, z: -14 }); H.city = city; for (let i = 0; i < 12; i++) { const h = 8 + (i * 37) % 14; const b = tbox(4, h, 4, toon(['#8a8e96', '#7a7e86', '#9aa0a8'][i % 3]), { parent: city, x: -26 + i * 4.8, y: h / 2, z: -(i % 2) * 5 });
      for (let k = 0; k < Math.floor(h / 1.6); k++) { const wq = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), unlit('#3a4a5a')); wq.position.set(-26 + i * 4.8, 1 + k * 1.6, 2.02 - (i % 2) * 5); city.add(wq); } }
    city.visible = false;
    const trash = group({ parent: S }); H.trash = trash; for (let i = 0; i < 30; i++) { const t = tbox(0.25 + rnd() * 0.2, 0.05, 0.18, toon(['#e8e8e8', '#4a7ac0', '#d84a3a', '#5a5a5a'][i % 4]), { parent: trash, x: -14 + rnd() * 28, y: -0.09, z: 7 + rnd() * 10 }); t.rotation.y = rnd() * 3; } trash.visible = false;
  }
  // ================= BALUTAN (incubation house) =================
  { const S = group({ x: X.balutan }); H.balutan = S; const wd = toon('#ffffff', T.wood());
    tbox(14, 0.1, 12, toon('#7a6a52'), { parent: S, y: -0.05 }); tbox(14, 4, 0.2, wd, { parent: S, y: 2, z: -4, tm: 1.5 }); tbox(0.2, 4, 12, wd, { parent: S, x: -6, y: 2, tm: 1.5 }); tbox(0.2, 4, 12, wd, { parent: S, x: 6, y: 2, tm: 1.5 });
    tbox(14, 0.2, 12, toon('#4a3a2a'), { parent: S, y: 4.1 });
    for (let i = 0; i < 5; i++) tbox(0.15, 0.2, 12, toon('#5a4028'), { parent: S, x: -5 + i * 2.5, y: 3.9 });
    const hk = toon('#ffffff', T.husk());
    // rows of tikbo (husk-filled bins) with eggs nested in the husk
    const bins = [[-3.6, -2.6], [-1.2, -2.6], [1.2, -2.6], [3.6, -2.6], [-3.6, -0.6], [3.6, -0.6]];
    bins.forEach(([x, z], i) => { const B = group({ parent: S, x, z }); const wv = toon('#ffffff', T.weave());
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.9, 22, 1, true), new THREE.MeshToonMaterial({ map: wv.map, side: THREE.DoubleSide, gradientMap: wv.gradientMap })); c.position.y = 0.45; c.castShadow = true; B.add(c);
      const hs = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.04, 22), hk); hs.position.y = 0.86; B.add(hs);
      for (let k = 0; k < 9; k++) { const a = k * 0.7, r = 0.1 + (k % 3) * 0.13; egg(B, 0.1, '#f2ece0', [Math.cos(a) * r, 0.87, Math.sin(a) * r], [Math.PI / 2 * 0.9, a, 0]); }
      if (i % 2) { const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.03, 22, 1, false, 0, Math.PI * 1.2), toon('#ffffff', T.cloth())); cl.position.y = 0.9; B.add(cl); } });
    // husk pile + sacks
    const pile = sph(1.0, hk, { parent: S, x: -4.6, y: 0, z: 2.0 }); pile.scale.set(1.3, 0.55, 1);
    for (let i = 0; i < 3; i++) { const s = sph(0.4, toon('#c8a870'), { parent: S, x: 4.8, y: 0.38, z: 1.5 + i * 0.85 }); s.scale.set(1, 1.1, 0.75); }
    // candling table: box with a lit hole
    const ct = group({ parent: S, x: 0, z: 0.9 }); H.candle = ct; tbox(1.6, 0.08, 0.8, wd, { parent: ct, y: 0.9 }); for (const [a, b] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]]) tbox(0.08, 0.9, 0.08, wd, { parent: ct, x: a, y: 0.45, z: b });
    tbox(0.4, 0.4, 0.4, toon('#2a2a2a'), { parent: ct, y: 1.14 }); const hole = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), unlit('#fff2c0')); hole.position.set(0, 1.34, 0); hole.rotation.x = -Math.PI / 2; hole.userData.noND = true; ct.add(hole);
    const bulb = new THREE.PointLight('#ffe0a0', 0, 3, 1.2); bulb.position.set(X.balutan, 1.45, 0.9); scene.add(bulb); bulb.userData.base = 3; H.lights.push(bulb); H.candleL = bulb;
    for (let i = 0; i < 3; i++) { const tr = group({ parent: ct, x: -0.6 + i * 0.25, y: 0.95, z: 0.2 }); for (let k = 0; k < 4; k++) egg(tr, 0.08, '#f2ece0', [(k % 2) * 0.07, 0.04, Math.floor(k / 2) * 0.07], [Math.PI / 2, 0, 0]); }
    // hanging bulb
    cyl(0.005, 0.005, 1.2, toon('#222'), { parent: S, y: 3.4, z: 0 }); const hb = sph(0.08, unlit('#ffe6a8'), { parent: S, y: 2.75, z: 0, cast: false }); hb.userData.noND = true;
    const L2 = new THREE.PointLight('#ffcf8a', 0, 10, 1.1); L2.position.set(X.balutan, 2.6, 0); scene.add(L2); L2.userData.base = 6; H.lights.push(L2);
  }
  // ================= TABLE (night kitchen / tindahan table) =================
  { const S = group({ x: X.table }); H.table = S; const wd = toon('#ffffff', T.wood());
    tbox(12, 0.1, 10, toon('#ffffff', T.conc()), { parent: S, y: -0.05, tm: 1 }); tbox(12, 3.6, 0.2, toon('#ffffff', T.wall('#c8a878')), { parent: S, y: 1.8, z: -2.5, tm: 2 });
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshBasicMaterial({ map: T.window(false) })); wm.position.set(-2.2, 2.0, -2.38); S.add(wm);
    tbox(2.0, 0.08, 0.9, wd, { parent: S, y: 0.76 }); for (const [a, b] of [[-0.9, -0.35], [0.9, -0.35], [-0.9, 0.35], [0.9, 0.35]]) tbox(0.08, 0.76, 0.08, wd, { parent: S, x: a, y: 0.38, z: b });
    for (const z of [-0.8, 0.8]) { tbox(1.9, 0.06, 0.32, wd, { parent: S, y: 0.46, z }); for (const a of [-0.8, 0.8]) tbox(0.06, 0.46, 0.06, wd, { parent: S, x: a, y: 0.23, z }); }
    const bk = basket(S, 0.7); bk.position.set(0.0, 0.8, -0.2);
    const sl = group({ parent: S, x: 0.55, y: 0.8, z: 0.05 }); const sc = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 12, 1, true), toon('#f4efe0', null, { side: THREE.DoubleSide })); sc.rotation.x = Math.PI; sc.position.y = 0.05; sl.add(sc);
    const bw = group({ parent: S, x: 0.3, y: 0.8, z: 0.2 }); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.045, 0.045, 20), toon('#f4f4f0')); b2.position.y = 0.022; bw.add(b2); const v2 = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.004, 20), toon('#c8a870')); v2.position.y = 0.04; bw.add(v2);
    for (let i = 0; i < 3; i++) egg(S, 0.065, '#f4eee2', [0.85 - i * 0.1, 0.84, -0.2], [0, 0, 0]);
    const hb = sph(0.09, unlit('#ffe6a8'), { parent: S, y: 2.4, z: 0, cast: false }); hb.userData.noND = true; cyl(0.005, 0.005, 1.2, toon('#222'), { parent: S, y: 3.0 });
    const L = new THREE.PointLight('#ffd49a', 0, 8, 1.1); L.position.set(X.table, 2.3, 0.2); scene.add(L); L.userData.base = 5; H.lights.push(L);
    signMesh(H, S, 'BALUT • PENOY', null, 1.6, 0.4, '#f2c230', '#6a2a12', [1.8, 2.4, -2.38]);
    const kl = group({ parent: S, x: -3.2, z: -1.2 }); tbox(1.2, 0.8, 0.7, wd, { parent: kl, y: 0.4 }); tbox(0.6, 0.12, 0.5, toon('#3a3a3a'), { parent: kl, y: 0.86 });
    const fl = sph(0.12, unlit('#ff8a30'), { parent: kl, y: 0.94, cast: false }); fl.scale.y = 0.5; fl.userData.noND = true;
    cyl(0.26, 0.22, 0.34, toon('#b8bec4'), { parent: kl, y: 1.1 }); const wtr = cyl(0.25, 0.25, 0.02, toon('#d8e0e0'), { parent: kl, y: 1.26 });
    for (let i = 0; i < 6; i++) egg(kl, 0.07, '#f2ece0', [Math.cos(i) * 0.13, 1.25, Math.sin(i) * 0.13], [Math.PI / 2, i, 0]);
    H.steam = []; for (let i = 0; i < 8; i++) { const st = sph(0.08, toon('#f4f4f4', null, { transparent: true, opacity: 0.55 }), { parent: kl, y: 1.4, cast: false }); st.userData.noND = true; st.userData.ph = i / 8; H.steam.push(st); }
    const L3 = new THREE.PointLight('#ff9a40', 1.2, 3, 1.4); L3.position.set(X.table - 3.2, 1.0, -0.8); scene.add(L3); L3.userData.base = 1.2; H.lights.push(L3);
  }
  // ================= CHINA (old market) =================
  { const S = group({ x: X.china }); H.china = S;
    tbox(40, 0.2, 14, toon('#ffffff', T.conc()), { parent: S, y: -0.1, z: -2, tm: 1.2 });
    for (const [x, w] of [[-6, 5], [0, 5.5], [6.5, 5]]) { const G = group({ parent: S, x, z: -4.5 }); tbox(w, 3, 2.6, toon('#ffffff', T.wall('#d8c8a8')), { parent: G, y: 1.5 });
      for (let i = 0; i < 6; i++) cyl(0.09, 0.09, 3, toon('#a8282a'), { parent: G, x: -w / 2 + 0.3 + i * (w - 0.6) / 5, y: 1.5, z: 1.35 });
      const rf = tbox(w + 1.4, 0.35, 3.8, toon('#ffffff', T.roofTile()), { parent: G, y: 3.25 }); const r2 = tbox(w + 0.6, 0.6, 2.8, toon('#ffffff', T.roofTile()), { parent: G, y: 3.7 });
      for (const s of [-1, 1]) for (const zz of [-1.8, 1.8]) { const c = cone(0.12, 0.6, toon('#5a2a22'), { parent: G, x: s * (w / 2 + 0.7), y: 3.5, z: zz }); c.rotation.z = -s * 0.9; }
      for (let i = 0; i < 3; i++) { const lt = sph(0.22, unlit('#ff4a3a'), { parent: G, x: -w / 2 + 0.8 + i * (w - 1.6) / 2, y: 2.6, z: 1.5, cast: false }); lt.scale.y = 1.2; lt.userData.noND = true; const L = new THREE.PointLight('#ff6a4a', 0, 4, 1.4); L.position.set(S.position.x + x - w / 2 + 0.8 + i * (w - 1.6) / 2, 2.6, -2.9); scene.add(L); L.userData.base = 1.2; H.lights.push(L); } }
    const stall = group({ parent: S, x: 0.8, z: -1.2 }); tbox(2.4, 0.08, 1.0, toon('#7a4a2a'), { parent: stall, y: 0.85 }); for (const a of [-1.1, 1.1]) tbox(0.08, 0.85, 0.9, toon('#6a3a22'), { parent: stall, x: a, y: 0.42 });
    for (let i = 0; i < 3; i++) { const b = basket(stall, 0.75); b.position.set(-0.75 + i * 0.75, 0.88, 0); }
    mountains(S, 0, -50, 7, '#8aa0a8'); for (const x of [-12, 11]) tree(S, x, -6, 1.2, '#5a8a4a');
  }
  H.update = (w) => {
    const f = w.f; for (const F of H.flocks) animFlock(F, f, w);
    for (const t of H.waters) { t.offset.x = f * 0.0006; t.offset.y = Math.sin(f * 0.02) * 0.01; }
    H.city.visible = !!w.city; H.trash.visible = !!w.city; H.patWaterMesh.material = w.city ? H.dirty : H.cleanW;
    if (H.boat) { const k = w.boatIn ?? 1; H.boat.position.set(-9 - 14 * (1 - k), Math.sin(f * 0.05) * 0.04, 6 + 6 * (1 - k)); H.boat.rotation.z = Math.sin(f * 0.04) * 0.03; }
    H.candleL.userData.base = w.candle ? 1.3 : 0.4;
    for (const st of H.steam) { const t = (f / 60 + st.userData.ph) % 1; st.position.set(Math.sin(t * 9 + st.userData.ph * 20) * 0.1, 1.35 + t * 0.9, Math.cos(t * 7) * 0.06); st.scale.setScalar(0.35 + t * 1.0); st.material.opacity = 0.4 * (1 - t); }
    if (w.cleanCity) H.patWaterMesh.material = H.cleanW;
  };
  return H;
};
