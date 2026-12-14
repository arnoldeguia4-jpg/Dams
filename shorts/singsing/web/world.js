// "Ang Sablay ni Nica" (engine shared with earlier episodes): 3D sets far apart on x (family house, room, office, resto, graduation hall, wedding reception, bakery). Fronts face +z.
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';

const ctex = (w, h, draw, rep = null) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; };
const noise = (g, w, h, n, cols, sz = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(Math.random() * w, Math.random() * h, sz, sz); } };
const fitText = (g, t, x, y, maxW, px, font = 'LG') => { let s = px; g.font = `${s}px ${font}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `${s}px ${font}`; } g.fillText(t, x, y); };

const T = {
  asphalt: () => ctex(512, 512, (g, w, h) => { g.fillStyle = '#3a3c44'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, ['#30323a', '#46484f', '#2a2c33', '#4d4f58']); g.fillStyle = 'rgba(20,22,30,0.5)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 40 + Math.random() * 60, 15 + Math.random() * 20, 0, 0, 7); g.fill(); } }, true),
  tiles: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a69e8f'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } noise(g, w, h, 800, ['#b8b0a0', '#d6d0c2']); }, true),
  checker: () => ctex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e8e2d2' : '#7a2a2a'; g.fillRect(x * 32, y * 32, 32, 32); } }, true),
  wall: (c = '#e0c890') => ctex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); noise(g, w, h, 1500, ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.08)'], 4); g.fillStyle = 'rgba(80,60,40,0.15)'; for (let i = 0; i < 5; i++) g.fillRect(Math.random() * w, h * 0.7 + Math.random() * h * 0.3, 2 + Math.random() * 3, 40); }, true),
  wood: () => ctex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) { g.fillStyle = ['#8a5a32', '#7a4e2a', '#946238'][(y / 32) % 3]; g.fillRect(0, y, w, 32); g.fillStyle = '#5a3a1e'; g.fillRect(0, y, w, 2); g.strokeStyle = 'rgba(60,35,15,0.35)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, y + 8 + k * 8); g.bezierCurveTo(w * 0.3, y + 4 + k * 8, w * 0.6, y + 14 + k * 8, w, y + 8 + k * 8); g.stroke(); } } }, true),
  tin: (c = '#8a9aa4') => ctex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, c); gr.addColorStop(0.5, '#cfd8dc'); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } g.fillStyle = 'rgba(150,80,40,0.35)'; for (let i = 0; i < 12; i++) g.fillRect(Math.random() * w, Math.random() * h, 10 + Math.random() * 30, 4 + Math.random() * 20); }, true),
  shutter: () => ctex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 12) { g.fillStyle = y % 24 ? '#7d8a92' : '#99a6ae'; g.fillRect(0, y, w, 12); } g.fillStyle = 'rgba(160,70,30,0.3)'; for (let i = 0; i < 10; i++) g.fillRect(Math.random() * w, Math.random() * h, 20, 6); }),
  awning: () => ctex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f2ead8' : '#d23a3a'; g.fillRect(x, 0, 32, h); } for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f2ead8' : '#d23a3a'; g.beginPath(); g.arc(x + 16, h - 8, 16, 0, Math.PI); g.fill(); } }, true),
  leaf: () => ctex(256, 256, (g, w, h) => { g.fillStyle = '#86c45a'; g.fillRect(0, 0, w, h); noise(g, w, h, 900, ['rgba(60,120,40,0.18)', 'rgba(220,240,160,0.18)'], 6); g.fillStyle = 'rgba(150,110,50,0.25)'; for (let i = 0; i < 5; i++) g.fillRect(Math.random() * w, Math.random() * h, 14, 5); }, true),
};

const sign = (txt, sub, w, h, bg, fg) => ctex(1024, Math.round(1024 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(14, 14, W - 28, H - 28); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (sub) { fitText(g, sub, W / 2, H * 0.3, W * 0.8, H * 0.22); fitText(g, txt, W / 2, H * 0.66, W * 0.86, H * 0.42); } else fitText(g, txt, W / 2, H * 0.55, W * 0.86, H * 0.6); });

// --------------- props (exported so story can attach them to hands) ---------------
export const mkPacket = (parent, s = 1) => { const p = new THREE.Group(); parent.add(p); p.scale.setScalar(s);
  const leaf = toon('#ffffff', T.leaf()); const geo = new THREE.SphereGeometry(0.1, 28, 16);
  { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setY(i, Math.max(-0.075, Math.min(0.06, y))); } geo.computeVertexNormals(); }
  const b = new THREE.Mesh(geo, leaf); b.scale.set(1.15, 0.62, 0.78); b.position.y = 0.046; b.castShadow = true; p.add(b);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 8, 0, Math.PI * 2, 0, 0.5), leaf); fl.scale.set(1.05, 0.5, 0.55); fl.position.set(0.01, 0.068, 0); fl.rotation.z = 0.06; p.add(fl);
  const red = toon('#e0242c', null, { emissive: new THREE.Color('#4a0006') });
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.0035, 6, 40), red); t1.scale.set(0.6 * 1.03, 0.62 * 1.06, 1); t1.rotation.y = Math.PI / 2; t1.position.y = 0.046; t1.scale.set(0.8, 0.66, 1); p.add(t1);
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.0035, 6, 40), red); t2.scale.set(1.17, 0.66, 1); t2.position.y = 0.046; p.add(t2);
  for (const r of [-1, 1]) { const bw = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0035, 6, 12), red); bw.position.set(r * 0.014, 0.094, 0); bw.rotation.set(Math.PI / 2 - 0.3, r * 0.6, 0); p.add(bw); }
  return p; };
export const mkEnvelope = (parent) => { const p = new THREE.Group(); parent.add(p); const e = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.006, 0.12), toon('#f0e6c8')); e.castShadow = true; p.add(e);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.007, 0.05), toon('#e2d4ac')); fl.position.set(0, 0.002, -0.035); p.add(fl);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), toon('#b0242c')); seal.position.set(0, 0.005, -0.01); p.add(seal); return p; };
export const mkPlate = (parent) => { const p = new THREE.Group(); parent.add(p); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.02, 24), toon('#f4f4f0')); p.add(pl);
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), toon('#fbfbf4')); rice.scale.set(1, 0.6, 1); rice.position.set(-0.03, 0.02, 0); p.add(rice);
  const ad = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), toon('#6a3a1e')); ad.scale.set(1.2, 0.6, 1); ad.position.set(0.045, 0.018, 0.01); p.add(ad); return p; };
export const mkPot = (parent, r = 0.18, col = '#b8bec4', food = '#6a3a1e', lid = false) => { const p = new THREE.Group(); parent.add(p); const m = toon(col);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, r * 0.9, 24, 1, true), m); b.position.y = r * 0.45; b.material.side = THREE.DoubleSide; p.add(b);
  const bt = new THREE.Mesh(new THREE.CircleGeometry(r * 0.92, 24), m); bt.rotation.x = -Math.PI / 2; bt.position.y = 0.005; p.add(bt);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.01, 6, 28), m); rim.rotation.x = Math.PI / 2; rim.position.y = r * 0.9; p.add(rim);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12, Math.PI), toon('#2a2a2a')); h.position.set(s * r * 1.02, r * 0.75, 0); h.rotation.set(0, Math.PI / 2, s > 0 ? -Math.PI / 2 : Math.PI / 2); p.add(h); }
  if (food) { const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 24), toon(food)); f.rotation.x = -Math.PI / 2; f.position.y = r * 0.72; p.add(f);
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 8, 6), toon(food === '#fbfbf4' ? '#ffffff' : '#4a2410')); c.position.set(Math.cos(i * 1.3) * r * 0.5, r * 0.74, Math.sin(i * 1.3) * r * 0.5); c.scale.y = 0.6; p.add(c); } }
  if (lid) { const l = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 24, 8, 0, Math.PI * 2, 0, Math.PI * 0.32), m); l.position.y = r * 0.6; p.add(l); const k = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), toon('#2a2a2a')); k.position.y = r * 1.1; p.add(k); }
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return p; };

export const mkSack = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#b8925a');
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), m); b.scale.set(1.25, 0.75, 0.8); b.castShadow = true; p.add(b);
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 10), m); t.position.set(-0.27, 0.02, 0); t.rotation.z = Math.PI / 2; p.add(t);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), toon('#6a4a2a')); r.position.set(-0.22, 0.02, 0); r.rotation.y = Math.PI / 2; p.add(r); return p; };
export const mkOpenPk = (parent) => { const p = new THREE.Group(); parent.add(p);
  const lf = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 6), toon('#ffffff', T.leaf())); lf.scale.set(1.2, 1, 0.8); p.add(lf);
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10), toon('#fbfbf4')); rice.scale.set(1.1, 0.6, 1); rice.position.set(-0.05, 0.03, 0); p.add(rice);
  for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), toon('#6a3412')); a.scale.set(1.3, 0.7, 1); a.position.set(0.07 + 0.03 * Math.cos(i * 1.7), 0.025, 0.04 * Math.sin(i * 1.7)); p.add(a); }
  const egg = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), toon('#c88a3a')); egg.scale.set(1, 0.8, 1.3); egg.position.set(0.12, 0.03, -0.04); p.add(egg);
  const red = toon('#e0242c', null, { emissive: new THREE.Color('#4a0006') }); const s = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.003, 6, 20, Math.PI * 1.4), red); s.rotation.x = Math.PI / 2; s.position.set(-0.15, 0.008, 0.1); p.add(s);
  return p; };

export const X = { room: 0, street: 40, hosp: 80, work: 120, house: 160, hall: 200, roof: 240, resto: 280, office: 320, mall: 360, recep: 400, bakery: 440, school: 480, gate: 520, prin: 560, cls: 600, mkt: 640, yard: 680, dubai: 720, sala: 760, studio: 800, store: 840, muni: 880, site: 920, pawn: 960, shop: 1000, show: 1040 };
export const mkNotebook = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.22), toon('#2a5a8a')); b.castShadow = true; p.add(b);
  const pg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.014, 0.21), toon('#f6f2e4')); pg.position.y = -0.002; p.add(pg); const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.013, 0.22), toon('#c8a030')); st.position.set(-0.065, 0.001, 0); p.add(st); p.visible = false; return p; };
export const mkList = (parent) => { const p = new THREE.Group(); parent.add(p); const c = document.createElement('canvas'); c.width = 128; c.height = 384; const g = c.getContext('2d'); g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 128, 384); g.fillStyle = '#5a5a6a'; for (let y = 20; y < 370; y += 22) { g.fillRect(10, y, 60 + (y * 7) % 40, 5); g.fillRect(96, y, 22, 5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.48), new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide })); m.position.y = -0.2; p.add(m); p.visible = false; return p; };
export const mkCard = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.054, 0.003), toon('#2a7ad0')); p.add(b); const st = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 0.004), toon('#e8c84a')); st.position.set(-0.025, 0.005, 0); p.add(st); p.visible = false; return p; };
export const mkMic = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.18, 10), toon('#2a2a30')); p.add(h); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), toon('#8a8a94')); hd.position.y = 0.1; p.add(hd); p.visible = false; return p; };
export const mkBread = (parent) => { const p = new THREE.Group(); parent.add(p); const tr = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.28), toon('#b8bec4')); p.add(tr); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), toon('#c8884a')); b.scale.set(1.2, 0.75, 1); b.position.set(-0.15 + (i % 4) * 0.1, 0.03, -0.09 + Math.floor(i / 4) * 0.09); p.add(b); } p.visible = false; return p; };
export const mkCup = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.12, 14), toon('#f6f0e4')); c.position.y = 0.06; c.castShadow = true; p.add(c);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.0435, 0.04, 0.04, 14), toon('#8a5a32')); s.position.y = 0.06; p.add(s); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 14), toon('#ffffff')); l.position.y = 0.125; p.add(l); return p; };
export const mkRing = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.06), toon('#a01e3a')); p.add(b);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.06), toon('#a01e3a')); lid.position.set(0, 0.045, -0.03); lid.rotation.x = -1.3; p.add(lid);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 8, 20), toon('#f2d24a', null, { emissive: new THREE.Color('#6a5000') })); r.position.y = 0.035; p.add(r);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.008), unlit('#e8f8ff')); gem.position.y = 0.052; p.add(gem); return p; };
export const mkPhoneMsg = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), toon('#1a1c22')); b.castShadow = true; p.add(b);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.135), new THREE.MeshBasicMaterial({ map: ctex(264, 540, (g, W, H) => { g.fillStyle = '#f2f2f6'; g.fillRect(0, 0, W, H); g.fillStyle = '#e0408a'; g.fillRect(0, 0, W, 70);
    g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('Bea ♥', W / 2, 48);
    g.fillStyle = '#e4e4ec'; g.beginPath(); g.roundRect(14, 110, W - 40, 150, 22); g.fill(); g.fillStyle = '#222'; g.textAlign = 'left'; g.font = '28px sans-serif';
    ['Babe, salamat', 'kagabi. 😘', 'Sana maulit.'].forEach((t, i) => g.fillText(t, 30, 156 + i * 40)); }) }));
  sc.position.z = 0.007; sc.userData.noND = true; p.add(sc); return p; };
export const mkUmbrella = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.28, 12, 1, true), toon('#c8283a', null, { side: THREE.DoubleSide })); c.position.y = 0.72; c.castShadow = true; p.add(c);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 6), toon('#2a2a2a')); s.position.y = 0.4; p.add(s); return p; };
export const mkFrame = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.02), toon('#8a5a32')); p.add(b);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.21), toon('#ffffff', ctex(128, 168, (g, w, h) => { g.fillStyle = '#bfe0f0'; g.fillRect(0, 0, w, h); for (const [x, c, hc] of [[44, '#f2d24a', '#3a221a'], [86, '#2f6f8a', '#1d1a1e']]) { g.fillStyle = '#d8a67c'; g.beginPath(); g.arc(x, 62, 16, 0, 7); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(x, 54, 16, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - 18, 80, 36, 90); } g.fillStyle = '#e8384a'; g.beginPath(); g.arc(64, 40, 8, 0, 7); g.fill(); })));
  pic.position.z = 0.011; p.add(pic); return p; };

export const mkBaon = (parent) => { const p = new THREE.Group(); parent.add(p); const bl = toon('#3a7ad0'), lid = toon('#e8eef4');
  for (const y of [0.045, 0.13]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 20), bl); c.position.y = y; c.castShadow = true; p.add(c); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.012, 20), lid); r.position.y = y + 0.042; p.add(r); }
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 16, Math.PI), toon('#c8ccd2')); h.position.y = 0.18; p.add(h);
  const n = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.002, 0.05), toon('#f8e27a')); n.position.set(0.0, 0.183, 0.03); n.rotation.y = 0.3; p.add(n); p.visible = false; return p; };
export const mkMop = (parent) => { const p = new THREE.Group(); parent.add(p); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1.35, 8), toon('#c8a060')); st.position.y = 0.0; p.add(st);
  const hd = new THREE.Group(); hd.position.y = -0.7; p.add(hd); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.22, 5), toon('#e8e2d2')); s.position.set(Math.cos(a) * 0.05, -0.08, Math.sin(a) * 0.05); s.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); hd.add(s); }
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); p.visible = false; return p; };
export const mkBucket = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#2a6ab8'); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.3, 18, 1, true), m); b.material.side = THREE.DoubleSide; b.position.y = 0.15; b.castShadow = true; p.add(b);
  const w = new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), toon('#8ab8d0')); w.rotation.x = -Math.PI / 2; w.position.y = 0.22; p.add(w);
  const sg = new THREE.Group(); sg.position.set(0.45, 0, 0.1); p.add(sg); for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.01), toon('#f2c230')); pl.position.set(0, 0.29, s * 0.09); pl.rotation.x = s * 0.3; pl.castShadow = true; sg.add(pl); }
  p.visible = false; return p; };
export const mkJuice = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.04), toon('#f28a2a')); p.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.04, 0.042), toon('#4aa84a')); l.position.y = 0.01; p.add(l); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 6), toon('#ffffff')); st.position.set(0.015, 0.08, 0); p.add(st); p.visible = false; return p; };
export const mkNote = (parent) => { const p = new THREE.Group(); parent.add(p); const n = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 0.002), toon('#f8e27a')); p.add(n); const c = document.createElement('canvas'); c.width = 96; c.height = 80; const g = c.getContext('2d'); g.fillStyle = '#f8e27a'; g.fillRect(0, 0, 96, 80); g.strokeStyle = '#5a4a8a'; g.lineWidth = 3; for (let y = 22; y < 70; y += 14) { g.beginPath(); g.moveTo(10, y); for (let x = 10; x < 86; x += 6) g.lineTo(x, y + 3 * Math.sin(x * 0.6 + y)); g.stroke(); } g.fillStyle = '#e0405a'; g.font = '20px sans-serif'; g.fillText('♥', 70, 72);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.073), new THREE.MeshToonMaterial({ map: t })); f.position.z = 0.0015; p.add(f); p.visible = false; return p; };
export const mkBox = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#c8985a'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.26), m); b.position.y = 0.1; b.castShadow = true; p.add(b);
  for (const s of [-1, 1]) { const fl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.12), m); fl.position.set(0, 0.2, s * 0.17); fl.rotation.x = s * 0.9; p.add(fl); }
  for (let i = 0; i < 26; i++) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.002, 0.05), toon(['#f8e27a', '#f2b8c6', '#bfe4f2', '#f8e27a'][i % 4])); n.position.set(-0.13 + (i % 6) * 0.052, 0.2 + Math.floor(i / 6) * 0.006, -0.09 + ((i * 7) % 5) * 0.045); n.rotation.set(0.1 * Math.sin(i), i * 0.7, 0.1 * Math.cos(i)); p.add(n); }
  p.visible = false; return p; };
export const mkSupot = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.12), new THREE.MeshPhongMaterial({ color: '#f4f2ea', transparent: true, opacity: 0.82 })); b.position.y = -0.13; p.add(b);
  for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), toon('#b8844a')); t.scale.set(2.2, 0.5, 1); t.position.set(-0.04 + 0.04 * (k % 2), -0.2 + k * 0.045, 0); p.add(t); }
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 14, Math.PI), new THREE.MeshPhongMaterial({ color: '#f4f2ea' })); h.position.set(s * 0.06, 0.0, 0); p.add(h); } p.visible = false; return p; };
export const mkBandage = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#f6f6f2'); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.16, 12), m); a.rotation.x = Math.PI / 2; p.add(a); p.visible = false; return p; };
export const mkPhone = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), toon('#1a1c22')); b.castShadow = true; p.add(b);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.13), unlit('#8fd0ff')); sc.position.z = 0.007; sc.userData.noND = true; p.add(sc); return p; };
export const mkMedal = (parent) => { const p = new THREE.Group(); parent.add(p); const rib = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 30, Math.PI), toon('#2a4ab0')); rib.rotation.z = Math.PI; rib.scale.set(0.9, 1.35, 1); rib.position.y = 0.17; p.add(rib);
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 24), toon('#f2c230', null, { emissive: new THREE.Color('#5a4000') })); d.rotation.x = Math.PI / 2; p.add(d); return p; };
export const mkDiploma = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 12), toon('#f4efe2')); c.rotation.z = Math.PI / 2; p.add(c);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.006, 6, 14), toon('#c0242c')); r.rotation.y = Math.PI / 2; p.add(r); return p; };
export const mkHelmet = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), toon('#c33a2c')); h.castShadow = true; p.add(h);
  const v = new THREE.Mesh(new THREE.SphereGeometry(0.152, 20, 8, -0.9, 1.8, Math.PI * 0.3, Math.PI * 0.2), toon('#2a3440')); p.add(v); return p; };
export const mkBand = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 14), toon('#f6f6f2')); p.add(b); return p; };
export const mkMotor = (parent) => { const p = new THREE.Group(); parent.add(p); const red = toon('#c33a2c'), blk = toon('#1a1a1e');
  for (const z of [-0.62, 0.62]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.075, 10, 24), blk); w.rotation.y = Math.PI / 2; w.position.set(0, 0.32, z); p.add(w); }
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.9), red); body.position.set(0, 0.55, 0); p.add(body);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.6), blk); seat.position.set(0, 0.74, -0.2); p.add(seat);
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), toon('#888')); fork.position.set(0, 0.62, 0.55); fork.rotation.x = 0.35; p.add(fork);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), blk); bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.95, 0.42); p.add(bar);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), unlit('#fff6d0')); lamp.position.set(0, 0.85, 0.62); p.add(lamp);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.4), toon('#f2c230')); box.position.set(0, 1.0, -0.5); p.add(box);
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.16), unlit('#c33a2c')); bl.position.set(0.212, 1.0, -0.5); bl.rotation.y = Math.PI / 2; bl.userData.noND = true; p.add(bl);
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return p; };
const bulb = (parent, x, y, z, H, base = 2.6, col = '#ffc27a', dist = 9) => { const g = group({ parent, x, y, z }); cyl(0.004, 0.004, 0.5, toon('#1a1a1a'), { parent: g, y: 0.25, cast: false });
  const b = sph(0.06, unlit('#fff2c4'), { parent: g, cast: false }); b.userData.noND = true;
  const L = new THREE.PointLight(col, 0, dist, 1.3); L.position.set(x, y - 0.1, z); parent.add(L); L.userData.base = base; H.lights.push(L); H.bulbs.push(b); return L; };
const room = (parent, x, w, d, h, wallT, floorT, rep = [4, 4]) => { const g = group({ parent, x });
  const ft = floorT; ft.repeat.set(...rep); plane(w, d, toon('#ffffff', ft), { parent: g, rx: -Math.PI / 2, y: 0.002 });
  tbox(w, h, 0.15, toon('#ffffff', wallT), { parent: g, y: h / 2, z: -d / 2, tm: 2 });
  for (const s of [-1, 1]) tbox(0.15, h, d, toon('#ffffff', wallT), { parent: g, x: s * w / 2, y: h / 2, tm: 2 });
  tbox(w + 0.3, 0.15, d, toon('#d8d0c0'), { parent: g, y: h, cast: false });
  return g; };
const winCity = () => ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1230'); gr.addColorStop(1, '#2a2450'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { const bx = i * 40 - 10, bh = 150 + Math.random() * 250; g.fillStyle = '#141a30'; g.fillRect(bx, h - bh, 38, bh); for (let y = h - bh + 10; y < h; y += 18) for (let x = bx + 5; x < bx + 34; x += 10) if (Math.random() < 0.35) { g.fillStyle = '#ffd88a'; g.fillRect(x, y, 5, 8); } } });
const winNightP = () => ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1030'); gr.addColorStop(1, '#22305a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f6f0d0'; g.beginPath(); g.arc(120, 110, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h * 0.6, 2, 2);
  g.fillStyle = '#0c1424'; g.fillRect(0, h * 0.75, w, h); g.strokeStyle = '#0c1424'; g.lineWidth = 10; g.beginPath(); g.moveTo(400, h); g.quadraticCurveTo(380, h * 0.5, 410, h * 0.3); g.stroke(); for (let k = 0; k < 6; k++) { g.save(); g.translate(410, h * 0.3); g.rotate(k * 1.05); g.fillStyle = '#0c1424'; g.beginPath(); g.ellipse(50, 0, 55, 12, 0, 0, 7); g.fill(); g.restore(); } });
const winDay = () => ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7ec0f0'); gr.addColorStop(1, '#cfe8f6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5aa04a'; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = '#3f7a34'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(60 + i * 130, h * 0.72, 70, 40, 0, Math.PI, 0); g.fill(); }
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 10; g.beginPath(); g.moveTo(400, h); g.quadraticCurveTo(380, h * 0.5, 410, h * 0.3); g.stroke(); g.fillStyle = '#2f7a3a'; for (let k = 0; k < 6; k++) { g.save(); g.translate(410, h * 0.3); g.rotate(k * 1.05); g.beginPath(); g.ellipse(50, 0, 55, 12, 0, 0, 7); g.fill(); g.restore(); } });
const windowAt = (parent, x, y, z, w, h, tex, ry = 0) => { const g = group({ parent, x, y, z, ry }); const p = plane(w, h, new THREE.MeshBasicMaterial({ map: tex, fog: false }), { parent: g }); p.userData.noND = true;
  const fm = toon('#e8e2d2'); tbox(w + 0.12, 0.06, 0.08, fm, { parent: g, y: h / 2 }); tbox(w + 0.12, 0.06, 0.08, fm, { parent: g, y: -h / 2 }); tbox(0.06, h, 0.08, fm, { parent: g, x: -w / 2 }); tbox(0.06, h, 0.08, fm, { parent: g, x: w / 2 }); tbox(0.04, h, 0.06, fm, { parent: g }); return g; };
const photo = (parent, x, y, z, draw, w = 0.32, h = 0.4) => { const g = group({ parent, x, y, z }); tbox(w + 0.05, h + 0.05, 0.03, toon('#6a4a2a'), { parent: g }); plane(w, h, toon('#ffffff', ctex(160, 200, draw)), { parent: g, z: 0.018 }); return g; };
const family = (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); const P = [[40, 70, '#3a5a8a', 30], [80, 75, '#4f8a6a', 26], [115, 110, '#c33a2c', 20], [140, 125, '#f0f0f0', 16]];
  for (const [x, y, c, r] of P) { g.fillStyle = '#c98a5e'; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.fill(); g.fillStyle = '#1d1a1e'; g.beginPath(); g.arc(x, y - r * 0.2, r * 0.55, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - r * 0.6, y + r * 0.55, r * 1.2, 200); } };


// ---- "Ang Sukli ni Rico" props ----
export const mkBilao = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.05, 24), toon('#c8a060')); b.castShadow = true; p.add(b);
  const lf = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.01, 24), toon('#4a9a3a')); lf.position.y = 0.03; p.add(lf);
  const cols = ['#7a3a8a', '#f2e6c8', '#c8803a', '#f2d24a', '#5a2a1a']; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.05 + (i % 3) * 0.06; const k = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.05), toon(cols[i % 5])); k.position.set(r * Math.cos(a), 0.05, r * Math.sin(a)); k.rotation.y = a; p.add(k); }
  p.visible = false; return p; };
export const mkCat = (parent, col = '#e0903a', k = 1) => { const p = new THREE.Group(); parent.add(p); p.scale.setScalar(k); const m = toon(col), dk = toon('#1a1414'), wh = toon('#f6f0e4');
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), m); body.scale.set(0.85, 0.8, 1.5); body.position.set(0, 0.16, 0); body.castShadow = true; p.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.26, 0.17); p.add(head); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), m); hd.castShadow = true; head.add(hd);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 4), m); e.position.set(s * 0.045, 0.08, 0); e.rotation.z = -s * 0.25; head.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), dk); ey.position.set(s * 0.032, 0.015, 0.075); head.add(ey); }
  const mz = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), wh); mz.scale.set(1.2, 0.8, 0.7); mz.position.set(0, -0.025, 0.065); head.add(mz); const ns = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), toon('#e07a8a')); ns.position.set(0, -0.005, 0.088); head.add(ns);
  for (const [x, z] of [[-0.05, 0.1], [0.05, 0.1], [-0.05, -0.1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.12, 8), m); l.position.set(x, 0.06, z); p.add(l); }
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -0.15); p.add(tail); const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.22, 8), m); tl.position.set(0, 0.06, -0.09); tl.rotation.x = -1.1; tail.add(tl);
  for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 4, 16, Math.PI * 0.6), toon('#b86a28')); st.rotation.set(0, Math.PI / 2, 1.2); st.position.set(0, 0.2, -0.06 + i * 0.07); p.add(st); }
  p.userData = { head, tail }; p.visible = false; return p; };
export const mkKittens = (parent) => { const p = new THREE.Group(); parent.add(p); ['#e0903a', '#f6f0e4', '#4a4448', '#c8a070'].forEach((c, i) => { const k = mkCat(p, c, 0.45); k.visible = true; k.position.set(-0.27 + i * 0.18, 0, (i % 2) * 0.08); k.rotation.y = (i - 1.5) * 0.4; }); p.visible = false; return p; };
export const mkGarland = (parent, n = 5) => { const p = new THREE.Group(); parent.add(p); const w = toon('#fbfaf2'), gr = toon('#4a9a3a');
  for (let j = 0; j < n; j++) { for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), w); b.position.set(0.05 * Math.sin(a) + (j - (n - 1) / 2) * 0.03, -0.12 - 0.11 * Math.cos(a), j * 0.012); p.add(b); }
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), gr); t.position.set((j - (n - 1) / 2) * 0.03, -0.25, j * 0.012); p.add(t); }
  p.visible = false; return p; };
export const mkCan = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 16, 1, true), toon('#b8bec4', null, { side: THREE.DoubleSide })); c.position.y = 0.035; p.add(c); const wv = new THREE.Mesh(new THREE.CircleGeometry(0.058, 16), toon('#8a9ab0')); wv.rotation.x = -Math.PI / 2; wv.position.y = 0.05; p.add(wv); const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.035, 16, 1, true), toon('#c83a2c')); lb.position.y = 0.035; p.add(lb);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), toon('#b8bec4')); c2.position.set(0.16, 0.02, 0.02); p.add(c2); for (let i = 0; i < 3; i++) { const fsh = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), toon('#9aa4ac')); fsh.scale.set(2, 0.6, 1); fsh.position.set(0.16 + (i - 1) * 0.025, 0.045, 0.02); p.add(fsh); }
  p.visible = false; return p; };
export const mkHammer = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.3, 8), toon('#a8743a')); h.position.y = 0.0; p.add(h); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.035), toon('#5a5e66')); hd.position.y = 0.15; p.add(hd); p.visible = false; return p; };
export const mkWallet = (parent) => { const p = new THREE.Group(); parent.add(p); const w = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.015), toon('#5a3a22')); p.add(w); const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.004), toon('#e8884a')); b.position.set(0.01, 0.045, 0.004); p.add(b); p.visible = false; return p; };
export const mkBill = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.003), toon('#e8884a')); p.add(b); p.visible = false; return p; };
export const mkThermos = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 16), toon('#c83a3a')); b.position.y = 0.13; b.castShadow = true; p.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.06, 16), toon('#f2f2ee')); l.position.y = 0.28; p.add(l); const st = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.03, 0.005), toon('#f2f2ee')); st.position.set(0, 0.12, 0.054); p.add(st); p.visible = false; return p; };
export const mkBrush = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), toon('#c8a060')); p.add(h); const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), toon('#2a6ab0')); b.position.y = 0.12; p.add(b); p.visible = false; return p; };
export const mkPaper = (parent) => { const p = new THREE.Group(); parent.add(p); const c = document.createElement('canvas'); c.width = 128; c.height = 170; const g = c.getContext('2d'); g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 128, 170); g.strokeStyle = '#9ab8e0'; g.lineWidth = 2; for (let y = 24; y < 165; y += 12) { g.beginPath(); g.moveTo(6, y); g.lineTo(122, y); g.stroke(); } g.strokeStyle = '#2a3a8a'; g.lineWidth = 2.5; for (let y = 22; y < 160; y += 12) { g.beginPath(); g.moveTo(10, y); for (let x = 10; x < 112 - (y % 5) * 6; x += 5) g.lineTo(x, y - 2 * Math.abs(Math.sin(x * 0.7 + y))); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.28, 0.003), [toon('#fbf8f0'), toon('#fbf8f0'), toon('#fbf8f0'), toon('#fbf8f0'), toon('#ffffff', t), toon('#fbf8f0')]); p.add(m); p.visible = false; return p; };
export const mkTrike = (parent) => { const p = new THREE.Group(); parent.add(p); const mo = mkMotor(p); mo.children.forEach((c) => { if (c.material && c.material.color && c.material.color.getHexString() === 'c33a2c') c.material = toon('#2a5aa8'); }); mo.children.filter((c) => c.geometry && c.geometry.parameters && c.geometry.parameters.width === 0.42).forEach((c) => (c.visible = false)); mo.children.filter((c) => c.geometry && c.geometry.parameters && c.geometry.parameters.width === 0.3 && c.geometry.parameters.height === 0.16).forEach((c) => (c.visible = false));
  const sc = new THREE.Group(); sc.position.set(0.75, 0, -0.05); p.add(sc); const bl = toon('#2a5aa8'), yl = toon('#f2c230'), dk = toon('#1a1a1e');
  const w = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 24), dk); w.rotation.y = Math.PI / 2; w.position.set(0.42, 0.3, -0.1); sc.add(w);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 1.4), bl); fl.position.set(0, 0.36, 0); sc.add(fl);
  const sd = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 1.4), bl); sd.position.set(0.47, 0.66, 0); sc.add(sd); const fr = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.06), bl); fr.position.set(0, 0.66, 0.7); sc.add(fr);
  const str = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.06, 1.42), yl); str.position.set(0, 0.86, 0); sc.add(str);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.45), toon('#8a2a2a')); seat.position.set(0, 0.48, -0.35); sc.add(seat); const bk = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.08), toon('#8a2a2a')); bk.position.set(0, 0.75, -0.62); sc.add(bk);
  for (const [x, z] of [[-0.45, 0.68], [0.45, 0.68], [-0.45, -0.68], [0.45, -0.68]]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8), toon('#c8ccd0')); pl.position.set(x, 1.3, z); sc.add(pl); }
  const rf = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.06, 1.55), bl); rf.position.set(0, 1.77, 0); sc.add(rf); const rs = new THREE.Mesh(new THREE.BoxGeometry(1.07, 0.1, 1.57), yl); rs.position.set(0, 1.72, 0); sc.add(rs);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), unlit('#fff6d0')); hl.position.set(0, 1.62, 0.8); sc.add(hl);
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return p; };

// ---- "Ang Lata ni Tatay" props ----
export const mkCart = (parent, body = '#e04a3a', label = null) => { const p = new THREE.Group(); parent.add(p);
  const bm = toon(body), wd = toon('#8a5a32'), mt = toon('#c8ccd0'), bk = toon('#1a1a1e');
  const bx = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.62), bm); bx.position.y = 0.62; bx.castShadow = true; p.add(bx);
  for (const [y, c] of [[0.42, '#f2d24a'], [0.84, '#4aa84a']]) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.07, 0.64), toon(c)); st.position.y = y; p.add(st); }
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 0.68), wd); top.position.y = 0.955; p.add(top);
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 18), mt); c.position.set(-0.36 + k * 0.36, 1.03, 0); p.add(c); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mt); kn.position.set(-0.36 + k * 0.36, 1.11, 0); p.add(kn); }
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 8, 24), bk); w.position.set(0.2, 0.26, s * 0.36); p.add(w); const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 10), mt); hb.rotation.x = Math.PI / 2; hb.position.set(0.2, 0.26, s * 0.36); p.add(hb); }
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 8), mt); leg.position.set(-0.45, 0.16, 0); p.add(leg);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 8), wd); h.rotation.z = Math.PI / 2 - 0.25; h.position.set(-0.8, 0.86, s * 0.26); p.add(h); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8), wd); bar.rotation.x = Math.PI / 2; bar.position.set(-1.06, 0.93, 0); p.add(bar);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 8), mt); pole.position.set(0.45, 1.5, 0.25); p.add(pole);
  const um = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.26, 8, 1, true), toon('#ffffff', ctex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#f2d24a', '#e04a3a', '#3a8ad0', '#4aa84a'][i % 4]; g.fillRect(i * 32, 0, 32, h); } }), { side: THREE.DoubleSide })); um.position.set(0.45, 2.1, 0.25); um.castShadow = true; p.add(um);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.06, 10), toon('#e8c040')); bell.position.set(-1.0, 1.0, 0.25); p.add(bell);
  if (label) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.3), new THREE.MeshBasicMaterial({ map: sign(label[0], label[1], 1.02, 0.3, '#f6f2ea', '#1f4a9a') })); sg.position.set(0, 0.63, 0.315); p.add(sg); p.userData.sign = sg;
    const rb = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 16), toon('#e0304a')); rb.position.set(0, 1.12, 0.34); p.add(rb); p.userData.bow = rb; }
  else { const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.22), new THREE.MeshBasicMaterial({ map: sign('SORBETES', null, 0.8, 0.22, '#f6f2ea', '#c33a2c') })); sg.position.set(0, 0.63, 0.315); p.add(sg); p.userData.sign = sg; }
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return p; };
export const mkTin = (parent, open = false) => { const p = new THREE.Group(); parent.add(p);
  const tx = ctex(256, 64, (g, w, h) => { g.fillStyle = '#3a6ab0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d24a'; g.fillRect(0, 6, w, 6); g.fillRect(0, h - 12, w, 6); g.fillStyle = '#f6f2ea'; g.font = 'bold 20px Arial'; g.fillText('BISKWIT', 60, 40); g.fillStyle = 'rgba(120,60,20,0.55)'; for (let i = 0; i < 60; i++) g.fillRect((i * 37) % w, (i * 23) % h, 6 + (i % 4) * 3, 4); });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.14, 28, 1, true), toon('#ffffff', tx, { side: THREE.DoubleSide })); b.position.y = 0.07; p.add(b);
  const bt = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), toon('#3a5a90')); bt.rotation.x = -Math.PI / 2; bt.position.y = 0.002; p.add(bt);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 28), toon('#8a6a4a')); lid.position.y = 0.15; p.add(lid); p.userData.lid = lid;
  if (open) { lid.position.set(0.22, 0.015, 0.05); for (let k = 0; k < 6; k++) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.1), toon(k % 2 ? '#f0e6c8' : '#e8dcb8')); e.position.set(0, 0.11 - k * 0.012, -0.02 + (k % 3) * 0.02); e.rotation.set(-0.15 + k * 0.05, k * 0.4, 0); p.add(e); } }
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); p.visible = false; return p; };
const envTex = (txt) => ctex(240, 120, (g, w, h) => { g.fillStyle = '#efe2bc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8b480'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke(); g.fillStyle = '#2a2a6a'; g.font = 'italic bold 24px Georgia'; g.textAlign = 'center'; g.fillText(txt, w / 2, h * 0.86); });
export const mkEnvFan = (parent) => { const p = new THREE.Group(); parent.add(p); for (let k = 0; k < 18; k++) { const c = k % 6, r = Math.floor(k / 6); const e = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.004, 0.085), [0, 1, 2, 3].map(() => toon('#efe2bc')).concat([toon('#ffffff', envTex('Edad ' + (k + 1))), toon('#efe2bc')]));
    e.material[2] = toon('#ffffff', envTex('Edad ' + (k + 1))); e.position.set(-0.47 + c * 0.188, 0.002 + k * 0.0004, -0.11 + r * 0.1); e.rotation.y = 0.06 * Math.sin(k * 2.1); p.add(e); } p.visible = false; return p; };
export const mkMoney = (parent) => { const p = new THREE.Group(); parent.add(p); const cols = ['#e8884a', '#d24a5a', '#8a5ac8', '#4a9a6a'];
  for (let k = 0; k < 16; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.003, 0.065), toon(cols[k % 4])); b.position.set(-0.35 + (k % 8) * 0.1, 0.004 + k * 0.0015, -0.05 + Math.floor(k / 8) * 0.09); b.rotation.y = 0.5 * Math.sin(k * 1.7); p.add(b); }
  for (let k = 0; k < 24; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 12), toon(k % 3 ? '#c9b26a' : '#b8b8c0')); c.position.set(-0.3 + ((k * 37) % 60) / 100, 0.004 + (k % 3) * 0.004, 0.06 + ((k * 13) % 10) / 100); p.add(c); } p.visible = false; return p; };
export const mkLetter = (parent) => { const p = new THREE.Group(); parent.add(p); const c = document.createElement('canvas'); c.width = 256; c.height = 340; const g = c.getContext('2d'); g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#2a3a8a'; g.font = 'italic bold 30px Georgia'; g.fillText('Anak,', 20, 46); g.strokeStyle = '#2a3a8a'; g.lineWidth = 3; for (let y = 80; y < 320; y += 24) { g.beginPath(); g.moveTo(20, y); for (let x = 20; x < 230 - (y % 7) * 8; x += 6) g.lineTo(x, y - 3 * Math.abs(Math.sin(x * 0.5 + y))); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.225), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.add(m); p.visible = false; return p; };
export const mkPhotoP = (parent) => { const p = new THREE.Group(); parent.add(p); const t = ctex(200, 160, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8b890'; g.fillRect(10, 10, w - 20, h - 40); g.fillStyle = '#e88a2a'; g.fillRect(40, 70, 36, 50); g.fillStyle = '#a86c44'; g.beginPath(); g.arc(58, 55, 16, 0, 7); g.fill(); g.fillStyle = '#1a1414'; g.beginPath(); g.arc(58, 48, 16, Math.PI, 0); g.fill(); g.fillStyle = '#2a5aa8'; g.fillRect(95, 70, 80, 40); g.fillStyle = '#1a1a1e'; g.beginPath(); g.arc(110, 114, 10, 0, 7); g.arc(160, 114, 10, 0, 7); g.fill(); g.fillStyle = '#5a4a3a'; g.font = 'italic 14px Georgia'; g.fillText('Ako at ang traysikel, 2008', 16, h - 12); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.128), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.add(m); p.visible = false; return p; };
export const mkReceipt = (parent) => { const p = new THREE.Group(); parent.add(p); const t = ctex(160, 240, (g, w, h) => { g.fillStyle = '#f2f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c33a2c'; g.font = 'bold 16px Arial'; g.textAlign = 'center'; g.fillText('OSPITAL', w / 2, 24); g.fillStyle = '#3a3a3a'; for (let y = 44; y < 190; y += 14) g.fillRect(14, y, 60 + (y * 7) % 60, 4); g.fillStyle = '#1a1a1a'; g.font = 'bold 18px Arial'; g.fillText('P 100,000', w / 2, 220); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.165), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.add(m); p.visible = false; return p; };
export const mkBag = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#5a3a8a'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.14), m); b.castShadow = true; p.add(b); const pk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.05), toon('#e0566e')); pk.position.set(0, -0.08, 0.08); p.add(pk); p.visible = false; return p; };
export const mkGift = (parent) => { const p = new THREE.Group(); parent.add(p); const t = ctex(128, 128, (g, w, h) => { g.fillStyle = '#ecebe2'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a5a5a'; for (let y = 6; y < h; y += 9) for (let x = 4; x < w; x += 30) g.fillRect(x, y, 20 + (x * y) % 6, 3); g.font = 'bold 16px serif'; g.fillStyle = '#2a2a2a'; g.fillText('BALITA', 30, 22); });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.26), toon('#ffffff', t)); b.castShadow = true; p.add(b); const tw = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.052, 0.02), toon('#c8a060')); p.add(tw); p.visible = false; return p; };
export const mkGiftNice = (parent, col = '#e04a6a') => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), toon(col)); b.position.y = 0.08; b.castShadow = true; p.add(b); for (const r of [0, Math.PI / 2]) { const rb = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.165, 0.03), toon('#f2d24a')); rb.position.y = 0.08; rb.rotation.y = r; p.add(rb); } const bw = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12), toon('#f2d24a')); bw.position.y = 0.17; p.add(bw); return p; };
export const mkBaby = (parent) => { const p = new THREE.Group(); parent.add(p); const bl = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.18, 6, 12), toon('#f2c8d8')); bl.rotation.z = Math.PI / 2; p.add(bl); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), toon('#e0b090')); hd.position.set(0.16, 0.03, 0.01); p.add(hd); const cp = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), toon('#f6f2ea')); cp.position.set(0.17, 0.04, 0.0); cp.rotation.z = -0.8; p.add(cp); p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); p.visible = false; return p; };
export const mkHBell = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.07, 12, 1, true), toon('#e8c040', null, { side: THREE.DoubleSide })); b.rotation.x = Math.PI; p.add(b); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), toon('#5a3a1e')); h.position.y = 0.06; p.add(h); p.visible = false; return p; };
export const mkBowl = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), toon('#f4f4f0', null, { side: THREE.DoubleSide })); b.position.y = 0.065; p.add(b); const so = new THREE.Mesh(new THREE.CircleGeometry(0.062, 16), toon('#e8c890')); so.rotation.x = -Math.PI / 2; so.position.y = 0.05; p.add(so); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 0.008), toon('#c8584a')); m.position.set(-0.03 + k * 0.015, 0.053, 0.01 * Math.sin(k * 2)); m.rotation.y = k; p.add(m); } return p; };

// ---- "Isang View" props ----
const jeepSide = (title) => ctex(1024, 256, (g, w, h) => { g.fillStyle = '#e8ecf2'; g.fillRect(0, 0, w, h); const st = ['#d23a3a', '#f2c230', '#2a7ad0', '#3aa04a']; for (let k = 0; k < 4; k++) { g.fillStyle = st[k]; g.fillRect(0, 150 + k * 22, w, 14); }
  g.fillStyle = '#1d1420'; g.font = 'bold 92px LG'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.strokeText(title, w / 2, 78); g.fillStyle = '#d23a3a'; g.fillText(title, w / 2, 78); });
export const mkJeep = (parent) => { const jp = new THREE.Group(); parent.add(jp);
  const jb = toon('#dfe3ea'), jr = toon('#d23a3a'), jy = toon('#f2c230'), dk = toon('#2a3440'), chrome = toon('#c8ccd2');
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; jp.add(b); return b; };
  box(1.8, 1.15, 3.6, jb, 0, 1.25, -0.5); box(1.92, 0.08, 3.9, toon('#f4f4f2'), 0, 1.87, -0.5);              // body + roof
  box(1.82, 0.16, 3.62, jr, 0, 0.78, -0.5); box(1.82, 0.08, 3.62, jy, 0, 1.52, -0.5);
  box(1.7, 0.75, 1.3, jb, 0, 0.95, 1.95); box(1.72, 0.06, 1.32, jr, 0, 1.33, 1.95);                        // hood
  box(1.6, 0.06, 0.6, chrome, 0, 0.62, 2.62); for (let k = 0; k < 6; k++) box(0.05, 0.5, 0.03, chrome, -0.5 + k * 0.2, 0.95, 2.61);   // grille
  box(1.5, 0.5, 0.05, toon('#3a4a5a'), 0, 1.6, 1.3);                                                         // windshield
  const horse = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 8), chrome); horse.position.set(0, 1.42, 2.4); horse.rotation.x = Math.PI / 2; jp.add(horse);
  for (const [x, z] of [[-0.9, 1.75], [0.9, 1.75], [-0.9, -1.55], [0.9, -1.55]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 20), toon('#1e1e22')); t.position.set(x, 0.36, z); t.rotation.z = Math.PI / 2; jp.add(t); const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.27, 12), chrome); hb.position.copy(t.position); hb.rotation.z = Math.PI / 2; jp.add(hb); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) box(0.04, 0.38, 0.62, dk, s * 0.91, 1.3, -1.9 + k * 0.85);   // side windows
  box(1.4, 1.0, 0.04, dk, 0, 1.15, -2.31); box(0.6, 0.15, 0.4, chrome, 0, 0.4, -2.45);                         // open back + step
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), unlit('#fff6d8')); l.position.set(s * 0.6, 1.05, 2.62); jp.add(l); }
  const signs = []; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.62), new THREE.MeshBasicMaterial({ map: jeepSide('PAPA JUN'), transparent: true })); m.position.set(s * 0.915, 1.05, -0.5); m.rotation.y = s * Math.PI / 2; jp.add(m); signs.push(m); }
  const rt = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.22), new THREE.MeshBasicMaterial({ map: sign('SAN ROQUE - BAYAN', null, 1.5, 0.22, '#1d1420', '#f2c230') })); rt.position.set(0, 1.96, 1.24); jp.add(rt); signs.push(rt);
  const lamp = new THREE.PointLight('#ffe8b0', 0, 6, 1.4); lamp.position.set(0, 1.6, 0.6); jp.add(lamp);
  jp.userData = { signs, lamp }; return jp; };
export const mkCake = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 24), toon('#f6e0e8')); b.position.y = 0.05; b.castShadow = true; p.add(b);
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 6, 24), toon('#e04a7a')); t.rotation.x = Math.PI / 2; t.position.y = 0.1; p.add(t);
  for (let k = 0; k < 5; k++) { const a = k * 1.256; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), toon(['#3a8ad0', '#f2d24a', '#4aa84a'][k % 3])); c.position.set(0.07 * Math.cos(a), 0.13, 0.07 * Math.sin(a)); p.add(c); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), unlit('#ffb030')); fl.position.set(0.07 * Math.cos(a), 0.17, 0.07 * Math.sin(a)); p.add(fl); }
  p.visible = false; return p; };
export const mkPhoneStand = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#2a2a30');
  const leg = (r) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.05, 6), m); l.position.set(0.12 * Math.sin(r), 0.5, 0.12 * Math.cos(r)); l.rotation.set(0.12 * Math.cos(r), 0, -0.12 * Math.sin(r)); p.add(l); };
  [0, 2.1, 4.2].forEach(leg); const ph = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), toon('#1a1c22')); ph.position.y = 1.1; p.add(ph); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.135), unlit('#e0405a')); sc.position.set(0, 1.1, -0.0065); sc.rotation.y = Math.PI; p.add(sc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 24), unlit('#fff4dc')); ring.position.y = 1.1; ring.position.z = 0.01; p.add(ring); p.visible = false; return p; };

// ---- "Ang mga Bisitang Hindi Umalis" props ----
export const mkKey = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#c8a040', null, { emissive: new THREE.Color('#2a1a00') });
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 8, 18), m); p.add(r); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.07, 0.006), m); sh.position.y = -0.055; p.add(sh);
  for (const y of [-0.075, -0.088]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.007, 0.006), m); t.position.set(0.01, y, 0); p.add(t); }
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 0.003), toon('#e8dcc0')); tag.position.set(-0.03, 0.03, 0); tag.rotation.z = 0.4; p.add(tag); p.visible = false; return p; };
export const mkPlank = (parent) => { const p = new THREE.Group(); parent.add(p); const w = toon('#b8834a');
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.025), w); a.castShadow = true; p.add(a); const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.022), w); b.position.y = 0.12; p.add(b);
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.045, 0.022), toon('#a8743e')); c.position.set(-0.02, 0.0, 0); p.add(c);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 4), w); sp.position.set(0.0, -0.24, 0); sp.rotation.z = Math.PI; p.add(sp); p.visible = false; return p; };
export const mkFolder = (parent) => { const p = new THREE.Group(); parent.add(p); const f = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.012), toon('#2a4a8a')); f.castShadow = true; p.add(f);
  const pg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.004), toon('#fbf8ee')); pg.position.z = 0.008; p.add(pg); const st = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.002), toon('#3a3a4a')); st.position.set(0, 0.1, 0.011); p.add(st); p.visible = false; return p; };
export const mkSuitcase = (parent, col = '#c8287a') => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 0.22), toon(col)); b.position.y = -0.42; b.castShadow = true; p.add(b);
  for (const y of [-0.3, -0.54]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.03, 0.23), toon('#2a2a30')); r.position.y = y; p.add(r); }
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), toon('#3a3a40')); h.position.y = -0.0; p.add(h); for (const x of [-0.15, 0.15]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 10), toon('#1a1a1e')); w.rotation.z = Math.PI / 2; w.position.set(x, -0.74, 0.08); p.add(w); } p.visible = false; return p; };
const loloChair = (parent, broken = false) => { const g = group({ parent }); const w = toon('#b8834a'), dk = toon('#8a5a2e');
  if (!broken) { tbox(0.36, 0.04, 0.34, w, { parent: g, y: 0.3 }); for (const [a, b] of [[-0.15, -0.14], [0.15, -0.14], [-0.15, 0.14], [0.15, 0.14]]) tbox(0.04, 0.3, 0.04, dk, { parent: g, x: a, y: 0.15, z: b });
    for (const a of [-0.15, 0.15]) tbox(0.04, 0.38, 0.04, dk, { parent: g, x: a, y: 0.5, z: -0.15 }); tbox(0.34, 0.06, 0.03, w, { parent: g, y: 0.66, z: -0.15 }); tbox(0.34, 0.05, 0.03, w, { parent: g, y: 0.5, z: -0.15 });
    const st = ctex(128, 64, (c, W, Hh) => { c.fillStyle = '#b8834a'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#7a4a1e'; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 10 : 24, a = k * Math.PI / 5; c.lineTo(W / 2 + r * Math.sin(a), Hh / 2 - r * Math.cos(a)); } c.fill(); });
    plane(0.12, 0.06, toon('#ffffff', st), { parent: g, y: 0.66, z: -0.133 }); }
  else { [[0, 0.02, 0.1, 0.3, 0.36, 0.04, 0.34], [0.32, 0.02, -0.1, 1.2, 0.04, 0.04, 0.3], [-0.3, 0.02, 0.05, -0.6, 0.04, 0.04, 0.3], [0.1, 0.02, -0.32, 0.1, 0.34, 0.06, 0.03], [-0.2, 0.02, -0.25, 2.0, 0.04, 0.04, 0.38], [0.25, 0.02, 0.28, -1.0, 0.04, 0.04, 0.3]].forEach(([x, y, z, ry, a, b, c2]) => tbox(a, b, c2, w, { parent: g, x, y: y + b / 2, z, ry })); }
  return g; };

// ---- Bisita Ep2 props ----
export const mkTatayBox = (parent, open = false) => { const p = new THREE.Group(); parent.add(p); const w = toon('#9a6234'), dk = toon('#6a3e1c');
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.34), w); b.position.y = 0.1; b.castShadow = true; p.add(b);
  for (const x of [-0.22, 0.22]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.205, 0.345), dk); s.position.set(x, 0.1, 0); p.add(s); }
  const lidT = ctex(256, 176, (g, W, Hh) => { g.fillStyle = '#9a6234'; g.fillRect(0, 0, W, Hh); g.strokeStyle = 'rgba(60,30,10,0.35)'; g.lineWidth = 2; for (let y = 8; y < Hh; y += 14) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y - 5, W * 0.6, y + 6, W, y); g.stroke(); }
    g.fillStyle = '#4a2a10'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 74px Georgia'; g.fillText('JOY', W / 2, Hh / 2 + 4);
    g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 16, a = k * Math.PI / 5; g.lineTo(W - 34 + r * Math.sin(a), 30 - r * Math.cos(a)); } g.fill(); g.strokeStyle = '#4a2a10'; g.lineWidth = 5; g.strokeRect(10, 10, W - 20, Hh - 20); });
  const lid = new THREE.Group(); lid.position.set(0, 0.2, -0.17); p.add(lid); const lm = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.03, 0.36), [w, w, toon('#ffffff', lidT), w, w, w]); lm.position.set(0, 0.015, 0.18); lm.castShadow = true; lid.add(lm);
  const lk = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.01), toon('#c8a040')); lk.position.set(0, 0.17, 0.172); p.add(lk);
  if (open) { lid.rotation.x = -1.9; const fill = new THREE.Group(); fill.position.y = 0.2; p.add(fill);
    const ti = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.26), toon('#f2ead0')); ti.position.set(-0.12, 0.0, 0.0); ti.rotation.y = 0.15; fill.add(ti); const tb = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.013, 0.22), toon('#3a8a5a')); tb.position.set(-0.12, 0.001, 0.0); tb.rotation.y = 0.15; tb.scale.set(1, 1, 1); fill.add(tb); const tb2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.014, 0.2), toon('#f2ead0')); tb2.position.set(-0.12, 0.002, 0); tb2.rotation.y = 0.15; fill.add(tb2);
    const fo = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.27), toon('#c8985a')); fo.position.set(0.11, -0.005, 0.0); fill.add(fo);
    const en = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.1), toon('#fbf6e6')); en.position.set(0.1, 0.022, 0.05); en.rotation.y = -0.3; fill.add(en); const sl = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.013, 0.03), toon('#b02a2a')); sl.position.set(0.1, 0.03, 0.05); fill.add(sl); }
  p.userData.lid = lid; return p; };
export const mkCar = (parent, col = '#16181e') => { const p = new THREE.Group(); parent.add(p); const bm = toon(col), gl = toon('#3a4a5a'), ch = toon('#c8ccd0'), tire = toon('#111114');
  const b = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.62, 1.75), bm); b.position.y = 0.58; b.castShadow = true; p.add(b);
  const c = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 1.6), bm); c.position.set(-0.15, 1.15, 0); p.add(c);
  for (const s of [-1, 1]) { const wg = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.02), gl); wg.position.set(-0.15, 1.16, s * 0.81); p.add(wg); }
  for (const x of [1.0, -1.3]) { const ws = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 1.45), gl); ws.position.set(x, 1.16, 0); ws.rotation.z = x > 0 ? 0.5 : -0.45; p.add(ws); }
  for (const x of [-1.35, 1.35]) for (const z of [-0.82, 0.82]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18), tire); t.rotation.x = Math.PI / 2; t.position.set(x, 0.34, z); p.add(t); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.25, 12), ch); r.rotation.x = Math.PI / 2; r.position.set(x, 0.34, z); p.add(r); }
  for (const z of [-0.6, 0.6]) { const hl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.3), unlit('#fff6d8')); hl.position.set(2.1, 0.7, z); p.add(hl); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.3), unlit('#d02020')); tl.position.set(-2.1, 0.72, z); p.add(tl); }
  const gr = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.9), ch); gr.position.set(2.11, 0.55, 0); p.add(gr); p.visible = false; return p; };
export const build = () => {
  const H = { texts: [], lights: [], bulbs: [], props: {} };
  const root = group();
  // ================= ROOM (Manila, night) =================
  { const R = room(root, X.room, 3.4, 3.2, 2.6, T.wall('#b9b39a'), T.tiles(), [4, 4]);
    windowAt(R, 0.7, 1.55, -1.52, 0.9, 0.8, winCity());
    tbox(0.95, 0.1, 1.95, toon('#4a6aa0'), { parent: R, x: -1.15, y: 0.05, z: -0.4 }); tbox(0.4, 0.1, 0.25, toon('#e8e2d2'), { parent: R, x: -1.15, y: 0.14, z: -1.2 });
    const tb = group({ parent: R, x: 0.35, z: -0.35 }); tbox(0.8, 0.04, 0.5, toon('#ffffff', T.wood()), { parent: tb, y: 0.72 }); for (const [a, b] of [[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]]) cyl(0.02, 0.02, 0.7, toon('#3a3a3a'), { parent: tb, x: a, z: b, y: 0.36 });
    H.coins = group({ parent: tb, y: 0.74 }); for (let i = 0; i < 9; i++) cyl(0.022, 0.022, 0.006, toon(i % 3 ? '#c9b26a' : '#b8b8c0'), { parent: H.coins, x: -0.18 + (i % 3) * 0.06, z: 0.05 + Math.floor(i / 3) * 0.06 - 0.06, y: 0.003 + (i % 2) * 0.006 });
    const bill = plane(0.14, 0.07, toon('#6aa86a'), { parent: tb, rx: -Math.PI / 2, x: 0.05, y: 0.745, z: 0.05 });
    H.pandesal = sph(0.04, toon('#c8884a'), { parent: tb, x: 0.22, y: 0.765, z: -0.05 }); H.pandesal.scale.set(1.2, 0.75, 1);
    const gl = cyl(0.03, 0.026, 0.1, new THREE.MeshPhongMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.45 }), { parent: tb, x: 0.3, y: 0.79, z: 0.1 }); gl.userData.noND = true;
    const stool = group({ parent: R, x: 0.35, z: -0.85 }); cyl(0.17, 0.17, 0.04, toon('#2a6fb0'), { parent: stool, y: 0.44 }); for (let k = 0; k < 4; k++) cyl(0.015, 0.02, 0.44, toon('#2a6fb0'), { parent: stool, x: 0.11 * Math.cos(k * 1.57 + 0.78), z: 0.11 * Math.sin(k * 1.57 + 0.78), y: 0.22 });
    photo(R, -0.5, 1.75, -1.52, family); const cal = plane(0.35, 0.5, toon('#ffffff', ctex(140, 200, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c33a2c'; g.fillRect(0, 0, w, 44); g.fillStyle = '#444'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillRect(8 + c * 18, 56 + r * 26, 12, 16); })), { parent: R, x: 1.55, y: 1.6, z: -0.6, ry: -Math.PI / 2 });
    H.helmetRoom = mkHelmet(R); H.helmetRoom.position.set(1.2, 0.1, 0.2); H.helmetRoom.visible = false;
    const dr = group({ parent: R, x: 1.62, z: 0.7 }); tbox(0.06, 2.05, 0.9, toon('#8a5a3a'), { parent: dr, y: 1.03 }); sph(0.03, toon('#e8c84a'), { parent: dr, x: -0.05, y: 1.0, z: -0.35 });
    H.cupDoor = mkCup(R); H.cupDoor.position.set(1.45, 0, 0.75);
    H.garRoom = mkGarland(R, 4); H.garRoom.position.set(-1.15, 2.0, -1.47);
    H.sablayRoom = group({ parent: R, x: -0.6, y: 1.45, z: -1.5 }); { const st = ctex(64, 400, (g, w, h) => { g.fillStyle = '#1f7a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c230'; g.lineWidth = 4; for (const x of [6, w - 6]) { g.beginPath(); for (let y = 0; y <= h; y += 14) g.lineTo(x + ((y / 14) % 2 ? 4 : -4), y); g.stroke(); } g.fillStyle = '#f2c230'; for (let y = 30; y < h; y += 50) { g.beginPath(); g.moveTo(w / 2, y - 9); g.lineTo(w / 2 + 9, y); g.lineTo(w / 2, y + 9); g.lineTo(w / 2 - 9, y); g.fill(); } g.fillStyle = 'rgba(90,60,30,0.75)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(14 + (k * 23) % 40, 140 + (k * 37) % 200, 10 + k % 3 * 4, 7, k, 0, 7); g.fill(); } });
      for (const sx of [-1, 1]) { const m = plane(0.13, 0.8, toon('#ffffff', st), { parent: H.sablayRoom, x: sx * 0.12, z: 0.01, rz: sx * 0.18 }); m.material.side = THREE.DoubleSide; } cyl(0.02, 0.02, 0.05, toon('#8a8a90'), { parent: H.sablayRoom, y: 0.42, rx: Math.PI / 2 }); }
    H.letterRoom = mkEnvelope(R); H.letterRoom.position.set(0.25, 0.745, -0.3); H.letterRoom.visible = false;
    bulb(R, 0.3, 2.35, -0.2, H, 1.6, '#ffd59a', 6);
  }
  // ================= STREET (rain, night) =================
  { const S = group({ parent: root, x: X.street });
    const asp = T.asphalt(); asp.repeat.set(8, 8); plane(60, 30, toon('#ffffff', asp), { parent: S, rx: -Math.PI / 2, z: 2 });
    H.wet = plane(60, 10, new THREE.MeshPhongMaterial({ color: '#1a2030', transparent: true, opacity: 0.45, shininess: 100 }), { parent: S, rx: -Math.PI / 2, y: 0.003, z: 2 }); H.wet.userData.noND = true;
    const tl = T.tiles(); tl.repeat.set(30, 2); tbox(60, 0.15, 2.4, toon('#ffffff', tl), { parent: S, y: 0.075, z: -2.6 });
    for (let x = -24; x < 24; x += 3) plane(1.6, 0.12, toon('#e8e4d6'), { parent: S, rx: -Math.PI / 2, x, y: 0.005, z: 2 });
    const cols = ['#a8c4b8', '#d9a8a0', '#c4b4d8', '#e8d8a8', '#9ab0c8'];
    for (let i = 0; i < 7; i++) { const bx = -15 + i * 5, h = 4.5 + (i % 3) * 1.2; const b = group({ parent: S, x: bx }); tbox(4.9, h, 3, toon('#ffffff', T.wall(cols[i % 5])), { parent: b, y: h / 2, z: -5.3, tm: 2 });
      for (let k = 0; k < 2; k++) tbox(0.9, 0.8, 0.05, unlit(Math.random() < 0.6 ? '#ffd88a' : '#2a3048'), { parent: b, x: -1.1 + k * 2.2, y: h - 1.1, z: -3.77, cast: false });
      if (i !== 3) tbox(3.6, 2.2, 0.05, toon('#ffffff', T.shutter()), { parent: b, y: 1.25, z: -3.77, tm: 2.2 }); }
    // the customer's door (house at x=0)
    tbox(1.0, 2.1, 0.06, toon('#7a4a2a'), { parent: S, x: 0.3, y: 1.2, z: -3.76 }); sph(0.03, toon('#e8c84a'), { parent: S, x: 0.68, y: 1.2, z: -3.72 });
    const pl = bulb(S, 0.3, 2.6, -3.3, H, 2.2, '#ffd59a', 7);
    for (const x of [-8, 8]) { cyl(0.07, 0.09, 6, toon('#4a5058'), { parent: S, x, y: 3, z: -1.5 }); tbox(1.0, 0.06, 0.06, toon('#4a5058'), { parent: S, x: x + 0.5, y: 6, z: -1.5 }); const L = bulb(S, x + 0.9, 5.9, -1.5, H, 6, '#ffe8b8', 14); }
    for (const z of [6.5]) for (let x = -15; x < 16; x += 5) { const b = group({ parent: S, x, z, ry: Math.PI }); const h = 5 + (x % 3); tbox(4.9, h, 2, toon('#ffffff', T.wall(cols[(x + 15) / 5 % 5])), { parent: b, y: h / 2, tm: 2 }); tbox(0.9, 0.8, 0.05, unlit('#ffd88a'), { parent: b, x: 0.8, y: h - 1.2, z: 1.03, cast: false }); }
    { const sh = group({ parent: S, x: 4.5, z: -2.7 }); for (const x of [-1.2, 1.2]) for (const z of [-0.7, 0.7]) cyl(0.04, 0.04, 2.4, toon('#5a6a74'), { parent: sh, x, z, y: 0.15 + 1.2 });
      tbox(2.8, 0.06, 1.8, toon('#ffffff', T.tin('#2a6fb0')), { parent: sh, y: 2.6, rx: -0.08 }); tbox(2.4, 1.6, 0.04, new THREE.MeshPhongMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.35 }), { parent: sh, y: 1.2, z: -0.72 });
      H.bench = [group({ parent: sh, z: -0.45 }), group({ parent: sh, z: -0.45 }), group({ parent: sh, z: -0.45 })];
      { const b = H.bench[0], wd = toon('#7a5a3a'), wd2 = toon('#6a4a2e'); tbox(0.9, 0.05, 0.4, wd, { parent: b, x: -0.55, y: 0.6 }); tbox(0.7, 0.05, 0.38, wd2, { parent: b, x: 0.55, y: 0.24, z: 0.12, rz: 0.55, rx: 0.1 }); tbox(0.05, 0.45, 0.35, toon('#4a4a4a'), { parent: b, x: -0.9, y: 0.37 }); tbox(0.05, 0.2, 0.35, toon('#4a4a4a'), { parent: b, x: 0.9, y: 0.25, rz: 0.4 }); tbox(0.05, 0.45, 0.35, toon('#4a4a4a'), { parent: b, x: 0.0, y: 0.37 }); }
      { const b = H.bench[1]; for (let k = 0; k < 4; k++) tbox(2.0, 0.035, 0.09, toon(['#8a5a32', '#a8743a', '#7a4e2a', '#946238'][k]), { parent: b, y: 0.6, z: -0.15 + k * 0.1 }); for (const x of [-0.9, 0.0, 0.9]) tbox(0.06, 0.45, 0.35, toon('#6a4a2e'), { parent: b, x, y: 0.37 }); }
      { const b = H.bench[2], bl = toon('#2a7ad0'); for (let k = 0; k < 4; k++) tbox(2.0, 0.04, 0.09, bl, { parent: b, y: 0.61, z: -0.15 + k * 0.1 }); for (const x of [-0.9, 0.0, 0.9]) tbox(0.06, 0.46, 0.35, toon('#1f5aa0'), { parent: b, x, y: 0.37 }); tbox(2.0, 0.34, 0.04, bl, { parent: b, y: 0.95, z: -0.2 }); for (const x of [-0.9, 0.9]) tbox(0.05, 0.45, 0.05, toon('#1f5aa0'), { parent: b, x, y: 0.8, z: -0.2 });
        const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.26), new THREE.MeshBasicMaterial({ map: sign('UPUAN NI RICO', null, 1.6, 0.26, '#2a7ad0', '#ffffff') })); sg.position.set(0, 0.95, -0.175); b.add(sg); H.texts.push(sg);
        for (let k = 0; k < 7; k++) sph(0.03, toon(['#f2d24a', '#e04a6a', '#ffffff'][k % 3]), { parent: b, x: -0.75 + k * 0.25, y: 1.15, z: -0.2 }); }
      tbox(2.8, 0.3, 0.06, toon('#f2f2ee'), { parent: sh, y: 2.42, z: 0.9 });
      const bs = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.24), new THREE.MeshBasicMaterial({ map: sign('BRGY. SAN ROQUE', 'WAITING SHED', 2.4, 0.24, '#f2f2ee', '#1f5a3a') })); bs.position.set(0, 2.42, 0.935); sh.add(bs); H.texts.push(bs); }
    H.motor = mkMotor(S); H.motor.position.set(-1.5, 0, -0.6); H.motor.rotation.y = Math.PI / 2;
    // --- San Roque dressing: Bebang's sari-sari store (x -5), Junjun's corner (x -7.4), flood, trike
    { const st = group({ parent: S, x: -5 }); const sh2 = ctex(512, 300, (g, w, h) => { g.fillStyle = '#3a2a22'; g.fillRect(0, 0, w, h); for (let r = 0; r < 3; r++) { g.fillStyle = '#8a5a32'; g.fillRect(0, 70 + r * 85, w, 8); for (let c = 0; c < 16; c++) { g.fillStyle = ['#e04a3a', '#f2d24a', '#3a8ad0', '#4aa84a', '#f2f2ee', '#e88a2a'][(c + r * 3) % 6]; g.fillRect(8 + c * 31, 20 + r * 85, 24, 50); } } for (let k = 0; k < 10; k++) { g.fillStyle = ['#f2d24a', '#e04a6a', '#4ac0d0'][k % 3]; g.fillRect(20 + k * 48, 0, 14, 30); } });
      const wf = plane(3.2, 1.8, toon('#ffffff', sh2), { parent: st, y: 1.25, z: -3.73 }); tbox(3.3, 0.9, 0.4, toon('#ffffff', T.wall('#5aa06a')), { parent: st, y: 0.6, z: -3.55 }); tbox(3.4, 0.05, 0.45, toon('#8a5a32'), { parent: st, y: 1.07, z: -3.55 });
      for (let k = 0; k < 4; k++) { const j = cyl(0.09, 0.09, 0.24, new THREE.MeshPhongMaterial({ color: '#d8eef4', transparent: true, opacity: 0.6 }), { parent: st, x: -1.1 + k * 0.7, y: 1.22, z: -3.5 }); j.userData.noND = true; sph(0.06, toon(['#e04a3a', '#f2d24a', '#e88a2a', '#4aa84a'][k]), { parent: st, x: -1.1 + k * 0.7, y: 1.2, z: -3.5 }); }
      const aw = tbox(3.6, 0.04, 1.0, toon('#ffffff', T.awning()), { parent: st, y: 2.45, z: -3.3, rx: 0.25 });
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.5), new THREE.MeshBasicMaterial({ map: sign('NENA SARI-SARI', 'TINDAHAN NI', 3.0, 0.5, '#f2d24a', '#9a1a5a') })); sg.position.set(0, 3.05, -3.74); st.add(sg); H.texts.push(sg); }
    { const cr = group({ parent: S, x: -7.4, y: 0.15, z: -2.35 }); tbox(0.4, 0.3, 0.32, toon('#8a6a3a'), { parent: cr, y: 0.15 }); for (const y of [0.08, 0.22]) tbox(0.41, 0.03, 0.33, toon('#6a4a2a'), { parent: cr, y });
      const ps = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ map: sign('P. BURGOS ST.', null, 0.9, 0.22, '#1f6a3a', '#ffffff') })); ps.position.set(-0.6, 2.6, 0.84); cr.add(ps); H.texts.push(ps); cyl(0.03, 0.03, 2.6, toon('#5a6a74'), { parent: cr, x: -0.6, y: 1.25, z: 0.8 }); }
    for (const [x, z] of [[-11, -2.8], [1.8, -3.2], [9, -2.9]]) { const pt = group({ parent: S, x, y: 0.15, z }); cyl(0.2, 0.15, 0.35, toon('#b8603a'), { parent: pt, y: 0.17 }); for (let k = 0; k < 5; k++) sph(0.16, toon(k % 2 ? '#3f8a3a' : '#5aa04a'), { parent: pt, x: 0.12 * Math.cos(k * 1.3), y: 0.45 + 0.08 * (k % 2), z: 0.12 * Math.sin(k * 1.3) }); }
    H.flood = plane(60, 7.2, new THREE.MeshPhongMaterial({ color: '#4a5866', transparent: true, opacity: 0.72, shininess: 90 }), { parent: S, rx: -Math.PI / 2, y: 0.11, z: 2.1 }); H.flood.userData.noND = true;
    H.trike = mkTrike(S); H.trikeL = new THREE.PointLight('#fff2c8', 0, 9, 1.2); H.trike.add(H.trikeL); H.trikeL.position.set(0.75, 1.5, 1.6);
    H.cat = mkCat(S); H.cat.visible = true; H.kits = mkKittens(S);
    H.cart = mkCart(S, '#e04a3a'); H.cart.visible = false; H.cart2 = mkCart(S, '#2a7ad0', ['TATAY BERTO', 'SORBETES NI']); H.cart2.visible = false; H.texts.push(H.cart.userData.sign, H.cart2.userData.sign);
    H.jeep = mkJeep(S); H.jeep.visible = false; H.texts.push(...H.jeep.userData.signs);
    // rain
    const N = 2600, rg = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), seeds = [];
    for (let i = 0; i < N; i++) seeds.push([(Math.random() - 0.5) * 24, Math.random() * 9, -3.5 + Math.random() * 12]);
    rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#e4ecff', transparent: true, opacity: 0.8, fog: false })); rain.userData.noND = true; rain.frustumCulled = false; root.add(rain);
    H.rainAt = (f, on, cx = 0) => { rain.visible = on > 0; if (!on) return; rain.material.opacity = 0.8 * on; for (let i = 0; i < N; i++) { const [x, y0, z] = seeds[i]; const y = ((y0 - f * 0.42) % 9 + 9) % 9; pos.set([cx + x - 0.03, y, z, cx + x, y + 0.45, z], i * 6); } rg.attributes.position.needsUpdate = true; };
  }
  // ================= HOSPITAL =================
  { const R = room(root, X.hosp, 4, 3.6, 2.8, T.wall('#cfe0d4'), T.tiles(), [5, 5]);
    windowAt(R, 1.0, 1.6, -1.72, 1.1, 0.9, winDay());
    const bed = group({ parent: R, x: -0.4, z: -0.3 }); H.bed = bed; tbox(0.95, 0.5, 2.0, toon('#d8dce0'), { parent: bed, y: 0.25 }); tbox(0.9, 0.12, 1.95, toon('#f6f6f6'), { parent: bed, y: 0.56 });
    tbox(0.6, 0.14, 0.3, toon('#ffffff'), { parent: bed, y: 0.7, z: -0.8, rx: 0.5 }); tbox(0.92, 0.06, 1.1, toon('#7ab0d8'), { parent: bed, y: 0.66, z: 0.4 });
    tbox(1.0, 0.7, 0.05, toon('#9aa4ac'), { parent: bed, y: 0.6, z: -1.0 }); tbox(1.0, 0.45, 0.05, toon('#9aa4ac'), { parent: bed, y: 0.5, z: 1.0 });
    const iv = group({ parent: R, x: 0.4, z: -1.0 }); cyl(0.015, 0.015, 1.9, toon('#c0c6ca'), { parent: iv, y: 0.95 }); cyl(0.2, 0.2, 0.03, toon('#c0c6ca'), { parent: iv, y: 0.02 });
    const bag = tbox(0.12, 0.2, 0.04, new THREE.MeshPhongMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.7 }), { parent: iv, y: 1.75, x: 0.08 }); bag.userData.noND = true;
    const cur = plane(1.6, 2.2, toon('#9ac8c0', null, { side: THREE.DoubleSide }), { parent: R, x: -1.45, y: 1.2, z: 0.2, ry: Math.PI / 2 });
    tbox(0.5, 0.6, 0.45, toon('#e8e2d2'), { parent: R, x: 0.55, y: 0.3, z: 0.2 });
    bulb(R, 0, 2.6, 0, H, 3.0, '#f0f6ff', 8);
  }
  // ================= WORK (kitchen sink + storeroom) =================
  { const R = room(root, X.work, 4.2, 3.4, 2.8, T.wall('#d8d4c8'), T.checker(), [5, 4]);
    const sk = group({ parent: R, x: -1.0, z: -1.25 }); tbox(1.6, 0.9, 0.6, toon('#9aa4ac'), { parent: sk, y: 0.45 }); tbox(0.7, 0.05, 0.45, toon('#5a6a74'), { parent: sk, y: 0.91 });
    for (let i = 0; i < 6; i++) cyl(0.11, 0.08, 0.015, toon('#f4f4f0'), { parent: sk, x: 0.5, y: 0.93 + i * 0.02, z: 0 });
    cyl(0.015, 0.015, 0.35, toon('#c0c6ca'), { parent: sk, x: -0.1, y: 1.1, z: -0.2 });
    for (let i = 0; i < 8; i++) { const sx = 0.6 + (i % 4) * 0.42, sy = 0.2 + Math.floor(i / 4) * 0.36; const sc = mkSack(R); sc.position.set(sx, sy, -1.2); sc.rotation.y = (i % 2) * 0.3; }
    bulb(R, 0, 2.6, -0.5, H, 2.4, '#ffe0b0', 7);
  }
  // ================= PROVINCE HOUSE (day) =================
  { const bam = ctex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#c8a868' : '#b8945a'; g.fillRect(x, 0, 16, h); g.fillStyle = '#9a7a44'; for (let y = 20; y < h; y += 64) g.fillRect(x, y + (x % 32), 16, 4); } }, true);
    const R = room(root, X.house, 4.4, 3.4, 2.8, bam, T.wood(), [4, 4]);
    H.winHN = windowAt(R, -1.0, 1.55, -1.62, 1.1, 0.85, winNightP()); H.winHD = windowAt(R, -1.0, 1.55, -1.615, 1.1, 0.85, winDay());
    photo(R, 1.0, 1.75, -1.62, (g, w, h) => { g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8784a'; g.beginPath(); g.arc(80, 80, 36, 0, 7); g.fill(); g.fillStyle = '#1d1a1e'; g.beginPath(); g.arc(80, 66, 38, Math.PI, 0); g.fill(); g.fillStyle = '#e8e2d0'; g.fillRect(36, 120, 88, 80); g.fillStyle = '#1d1a1e'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); });
    tbox(0.8, 0.05, 0.25, toon('#ffffff', T.wood()), { parent: R, x: 1.0, y: 1.35, z: -1.5 }); cyl(0.02, 0.02, 0.15, toon('#f2efe0'), { parent: R, x: 0.8, y: 1.45, z: -1.5 }); sph(0.015, unlit('#ffb040'), { parent: R, x: 0.8, y: 1.54, z: -1.5 });
    const tb = group({ parent: R, x: 0.6, z: -0.3 }); tbox(1.1, 0.05, 0.6, toon('#ffffff', T.wood()), { parent: tb, y: 0.72 }); for (const [a, b] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) cyl(0.025, 0.025, 0.7, toon('#5a3a1e'), { parent: tb, x: a, z: b, y: 0.36 });
    for (let i = 0; i < 3; i++) tbox(0.22, 0.04, 0.3, toon(['#c33a2c', '#2a6fb0', '#e8b830'][i]), { parent: tb, x: -0.3, y: 0.76 + i * 0.04, z: -0.05, ry: i * 0.2 });
    tbox(0.3, 0.005, 0.22, toon('#f6f6f2'), { parent: tb, x: 0.1, y: 0.75, z: 0.05 });
    const bench = group({ parent: R, x: -1.0, z: 0.1 }); tbox(1.3, 0.06, 0.4, toon('#ffffff', T.wood()), { parent: bench, y: 0.44 }); for (const sx of [-0.55, 0.55]) tbox(0.06, 0.44, 0.36, toon('#5a3a1e'), { parent: bench, x: sx, y: 0.22 });
    const chair = group({ parent: R, x: 1.45, z: -0.9 }); tbox(0.42, 0.04, 0.42, toon('#8a5a32'), { parent: chair, y: 0.44 }); tbox(0.42, 0.5, 0.04, toon('#8a5a32'), { parent: chair, y: 0.7, z: 0.2 }); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(0.02, 0.02, 0.44, toon('#5a3a1e'), { parent: chair, x: a, z: b, y: 0.22 });
    bulb(R, 0, 2.6, 0, H, 2.2, '#ffd59a', 7);
    // --- Lia & Tatay Berto's house dressing: front door (right wall), bedroom curtain + shelf (left wall), parol, lights, sopas
    const fd = group({ parent: R, x: 2.12, z: 0.75 }); tbox(0.06, 2.0, 0.9, toon('#ffffff', T.wood()), { parent: fd, y: 1.0 }); sph(0.03, toon('#e8c84a'), { parent: fd, x: -0.05, y: 1.0, z: -0.35 }); tbox(0.08, 0.08, 1.0, toon('#5a3a1e'), { parent: fd, y: 2.04 });
    const cu = ctex(128, 256, (g, w, h) => { g.fillStyle = '#d8b04a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#c8503a' : '#f6f0d8'; g.beginPath(); g.arc((i * 37) % w, (i * 53) % h, 6, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 4, h); });
    tbox(0.04, 2.0, 0.9, toon('#1a1414'), { parent: R, x: -2.14, y: 1.0, z: -0.85 }); plane(0.9, 1.9, toon('#ffffff', cu, { side: THREE.DoubleSide }), { parent: R, x: -2.1, y: 1.03, z: -0.85, ry: Math.PI / 2 }); cyl(0.015, 0.015, 1.0, toon('#5a3a1e'), { parent: R, x: -2.1, y: 2.0, z: -0.85, rx: Math.PI / 2 });
    const shf = group({ parent: R, x: -2.0, z: 0.05 }); tbox(0.25, 0.04, 0.5, toon('#ffffff', T.wood()), { parent: shf, y: 1.1 }); for (const z of [-0.2, 0.2]) tbox(0.04, 0.2, 0.04, toon('#5a3a1e'), { parent: shf, x: 0.08, y: 1.0, z });
    for (const sx of [-0.1, 1.3]) { const st = group({ parent: R, x: sx, z: -0.3 }); cyl(0.17, 0.17, 0.04, toon('#c83a2c'), { parent: st, y: 0.43 }); for (let k = 0; k < 4; k++) cyl(0.015, 0.02, 0.43, toon('#8a5a32'), { parent: st, x: 0.11 * Math.cos(k * 1.57 + 0.78), z: 0.11 * Math.sin(k * 1.57 + 0.78), y: 0.215 }); }
    H.tinShelf = mkTin(R); H.tinShelf.position.set(-2.0, 1.12, 0.05); H.tinShelf.visible = false;
    // framed family photo + calendar on the back wall
    { const fr = mkFrame(R); fr.visible = true; fr.position.set(-1.0, 1.75, -1.62); }
    // aparador
    const ap = group({ parent: R, x: 1.95, z: -1.32 }); tbox(0.42, 1.8, 0.55, toon('#ffffff', T.wood()), { parent: ap, y: 0.9 }); tbox(0.02, 1.6, 0.5, toon('#5a3a1e'), { parent: ap, x: -0.22, y: 0.95 }); sph(0.02, toon('#e8c84a'), { parent: ap, x: -0.23, y: 0.95, z: 0.08 });
    // dinner table things
    H.sopas = mkPot(tb, 0.14, '#c8ccd0', '#e8c890'); H.sopas.position.set(0.05, 0.745, -0.05); H.bowls = [mkBowl(tb), mkBowl(tb)]; H.bowls[0].position.set(-0.35, 0.745, 0.12); H.bowls[1].position.set(0.38, 0.745, 0.12);
    H.envs = mkEnvFan(tb); H.envs.position.set(0, 0.748, 0.02); H.money = mkMoney(tb); H.money.position.set(0.05, 0.748, 0.12);
    H.coinsH = group({ parent: tb, y: 0.748, x: -0.25, z: 0.1 }); for (let i = 0; i < 14; i++) cyl(0.014, 0.014, 0.004, toon(i % 3 ? '#c9b26a' : '#b8b8c0'), { parent: H.coinsH, x: -0.08 + (i % 5) * 0.04, z: -0.05 + Math.floor(i / 5) * 0.04, y: 0.002 + (i % 2) * 0.004, cast: false });
    H.tinTable = mkTin(tb, true); H.tinTable.position.set(-0.32, 0.745, -0.12);
    H.cake = mkCake(tb); H.cake.position.set(0.0, 0.745, 0.0); H.phoneStand = mkPhoneStand(R); H.phoneStand.position.set(0.9, 0, 1.2);
    const yard = ctex(256, 256, (g, w, h) => { g.fillStyle = '#8a7a52'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = ['#7a6a44', '#9a8a5e', '#6a8a44'][i % 3]; g.fillRect((i * 97) % w, (i * 57) % h, 4, 3); } }, true); yard.repeat.set(4, 4);
    plane(14, 10, toon('#ffffff', yard), { parent: R, rx: -Math.PI / 2, y: -0.01, z: 6.7 });
  }
  // ================= GRADUATION HALL =================
  { const G = group({ parent: root, x: X.hall });
    const fl = T.wood(); fl.repeat.set(10, 12); plane(16, 20, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 0 });
    tbox(16, 7, 0.3, toon('#ffffff', T.wall('#8a2a3a')), { parent: G, y: 3.5, z: -8.5, tm: 3 });
    for (const s of [-1, 1]) tbox(0.3, 7, 20, toon('#ffffff', T.wall('#e8dcc8')), { parent: G, x: s * 8, y: 3.5, tm: 3 });
    tbox(16, 7, 0.3, toon('#ffffff', T.wall('#e8dcc8')), { parent: G, y: 3.5, z: 9.5, tm: 3 });
    tbox(10, 1.0, 3.2, toon('#ffffff', T.wood()), { parent: G, y: 0.5, z: -6.6, tm: 1.5 }); tbox(10.1, 0.1, 3.3, toon('#6a2a2a'), { parent: G, y: 1.02, z: -6.6 });
    for (let k = 0; k < 4; k++) tbox(2.0, (k + 1) * 0.25, 0.36, toon('#7a5030'), { parent: G, x: 4.0, y: (k + 1) * 0.125, z: -3.9 - k * 0.35 });
    const pod = group({ parent: G, x: 0, z: -5.6 }); H.podium = pod; tbox(0.8, 1.15, 0.5, toon('#5a3a1e'), { parent: pod, y: 1.0 + 0.575 }); cyl(0.008, 0.008, 0.35, toon('#2a2a2a'), { parent: pod, y: 2.3, z: 0.15, rx: 0.4 }); sph(0.035, toon('#2a2a2a'), { parent: pod, y: 2.46, z: 0.23 });
    for (const x of [-4.4, -3.4, 3.4]) { const fp = group({ parent: G, x, z: -5.4 }); cyl(0.2, 0.16, 0.4, toon('#c8b088'), { parent: fp, y: 1.2 }); for (let k = 0; k < 7; k++) sph(0.12, toon(k % 2 ? '#f2f2f2' : '#3f8a3a'), { parent: fp, x: 0.15 * Math.cos(k), y: 1.5 + 0.1 * (k % 3), z: 0.15 * Math.sin(k) }); }
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 1.3), new THREE.MeshBasicMaterial({ map: sign('MALIGAYANG PAGTATAPOS!', null, 7.0, 1.3, '#f4e8c8', '#8a2a3a'), fog: false }));
    ban.position.set(0, 4.3, -8.3); G.add(ban); H.texts.push(ban);
    for (const s of [-1, 1]) { const cur = tbox(1.5, 6.5, 0.1, toon('#a8283a'), { parent: G, x: s * 4.6, y: 3.25, z: -8.2 }); }
    { const cu = ctex(128, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#7a1a2a'); gr.addColorStop(0.5, '#b8303f'); gr.addColorStop(1, '#7a1a2a'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } }); for (const x of [5.2, 7.0]) tbox(1.5, 4.2, 0.12, toon('#ffffff', cu), { parent: G, x, y: 2.1, z: 9.15 }); tbox(3.6, 0.3, 0.2, toon('#5a1a22'), { parent: G, x: 6.1, y: 4.3, z: 9.15 }); }
    // chairs (rows) — crowd is placed by the story
    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) { if (c === 4 || c === 5) continue; const x = -4.5 + c * 1.0, z = -2.6 + r * 1.1; const ch = group({ parent: G, x, z });
      tbox(0.46, 0.04, 0.44, toon('#3a3a44'), { parent: ch, y: 0.46 }); tbox(0.46, 0.46, 0.04, toon('#3a3a44'), { parent: ch, y: 0.7, z: 0.22 }); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) cyl(0.015, 0.015, 0.46, toon('#2a2a2a'), { parent: ch, x: a, z: b, y: 0.23, cast: false }); }
    for (const x of [-5, 0, 5]) bulb(G, x, 5.5, -2, H, 5, '#ffe6c0', 16);
    for (const x of [-2.5, 2.5]) bulb(G, x, 5.5, -6.2, H, 6, '#fff0d0', 12);
  }
  // ================= ROOFTOP (city, storm -> dawn) =================
  { const G = group({ parent: root, x: X.roof });
    plane(14, 12, toon('#ffffff', T.wall('#8e8c88')), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 0 });
    tbox(14, 0.9, 0.22, toon('#ffffff', T.wall('#a8a49c')), { parent: G, y: 0.45, z: -3.4, tm: 2 });
    for (const s of [-1, 1]) tbox(0.22, 0.9, 7, toon('#ffffff', T.wall('#a8a49c')), { parent: G, x: s * 6.9, y: 0.45, z: 0.1, tm: 2 });
    tbox(14, 6, 0.3, toon('#ffffff', T.wall('#c8c0b0')), { parent: G, y: -3.0, z: -3.6, tm: 3 });
    // stair hut
    const hut = group({ parent: G, x: -3.2, z: 2.2 }); tbox(2.2, 2.4, 1.8, toon('#ffffff', T.wall('#b8b0a0')), { parent: hut, y: 1.2 }); tbox(0.9, 2.0, 0.05, toon('#5a6a74'), { parent: hut, y: 1.0, z: -0.93 }); tbox(2.5, 0.12, 2.1, toon('#ffffff', T.tin('#7a8a94')), { parent: hut, y: 2.45 });
    // water tank
    const tk = group({ parent: G, x: 3.2, z: 1.6 }); for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) cyl(0.04, 0.04, 1.2, toon('#4a4a4a'), { parent: tk, x: a, z: b, y: 0.6 }); cyl(0.75, 0.75, 1.3, toon('#2a6fb0'), { parent: tk, y: 1.85 }); cyl(0.78, 0.78, 0.08, toon('#1f5a90'), { parent: tk, y: 2.52 });
    // clothesline
    for (const x of [-1.4, 1.6]) cyl(0.025, 0.025, 1.9, toon('#6a6a6a'), { parent: G, x, y: 0.95, z: 0.9 });
    cyl(0.006, 0.006, 3.0, toon('#e8e8e8'), { parent: G, x: 0.1, y: 1.85, z: 0.9, rz: Math.PI / 2 });
    H.cloth = []; for (const [x, c] of [[-0.9, '#e8384a'], [-0.3, '#f2f2f2'], [0.4, '#3a7ad0'], [1.0, '#f2c230']]) { const g2 = group({ parent: G, x, y: 1.85, z: 0.9 }); const m = plane(0.42, 0.55, toon(c, null, { side: THREE.DoubleSide }), { parent: g2, y: -0.28 }); H.cloth.push(g2); }
    // neighbour roofs with yero, below
    for (const [x, z, y, w2, d2, c] of [[-9, -2, -0.6, 4, 6, '#9aa4ac'], [9, -1, -0.9, 4, 7, '#8a6a5a'], [-5, -7.5, -2.0, 6, 5, '#7a8a94'], [4, -8.5, -1.4, 6, 5, '#a07a5a']]) {
      tbox(w2, 0.08, d2, toon('#ffffff', T.tin(c)), { parent: G, x, y, z, rx: 0.12 }); tbox(w2 - 0.2, 8, d2 - 0.2, toon('#ffffff', T.wall('#c8b8a0')), { parent: G, x, y: y - 4.05, z }); }
    // skyline
    const cols = ['#6a7488', '#7a6a78', '#5a6a7a', '#807868', '#6a7a70'];
    for (let i = 0; i < 26; i++) { const x = -40 + i * 3.2 + ((i * 37) % 7) * 0.2, z = -18 - ((i * 53) % 4) * 6, h = 2 + ((i * 29) % 9) * 1.2; const b = group({ parent: G, x, z });
      tbox(2.8, h + 10, 2.8, toon(cols[i % 5]), { parent: b, y: (h - 10) / 2, cast: false });
      for (let k = 0; k < 6; k++) { const wy = -2 + k * 1.6; if (wy > h - 1) break; tbox(0.5, 0.5, 0.05, unlit((i * 7 + k) % 3 ? '#ffd88a' : '#3a4058'), { parent: b, x: -0.7 + (k % 2) * 1.4, y: wy, z: 1.42, cast: false }); } }
    // flying yero sheets
    H.yero = []; for (let i = 0; i < 4; i++) { const s = tbox(1.4, 0.02, 0.7, toon('#ffffff', T.tin(['#9aa4ac', '#8a9aa4', '#a07a5a', '#7a8a94'][i])), { parent: G }); s.visible = false; H.yero.push(s); }
    // rainbow + sun disc at dawn
    const rb = group({ parent: G, x: 4, y: 4, z: -75 }); H.rainbow = []; ['#e8384a', '#f28a2a', '#f2d24a', '#5ac85a', '#3a8ad0', '#5a4ab0', '#9a4ac0'].forEach((c, k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(40 - k * 1.1, 0.55, 6, 64, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, fog: false })); m.userData.noND = true; rb.add(m); H.rainbow.push(m); });
    H.sun = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 12), new THREE.MeshBasicMaterial({ color: '#fff0c0', fog: false })); H.sun.userData.noND = true; H.sun.position.set(-16, 13, -95); G.add(H.sun);
    bulb(G, -3.2, 2.2, 1.2, H, 1.4, '#ffe0b0', 6);
  }
  // ================= RESTAURANT (night, warm) =================
  { const R = room(root, X.resto, 5, 4.4, 3, T.wall('#8a3a3a'), T.wood(), [5, 5]);
    windowAt(R, -1.0, 1.6, -2.12, 1.4, 1.0, winCity());
    const tb = group({ parent: R, x: 0, z: -0.4 }); cyl(0.5, 0.5, 0.04, toon('#f6f0e4'), { parent: tb, y: 0.74 }); cyl(0.05, 0.08, 0.72, toon('#3a2a22'), { parent: tb, y: 0.36 });
    cyl(0.025, 0.025, 0.1, toon('#f6f0d8'), { parent: tb, y: 0.81 }); H.candle = sph(0.018, unlit('#ffb040'), { parent: tb, y: 0.875 });
    const ck = group({ parent: tb, x: 0.18, z: 0.05, y: 0.76 }); cyl(0.09, 0.09, 0.08, toon('#f2e0c8'), { parent: ck, y: 0.04 }); cyl(0.092, 0.092, 0.02, toon('#e88aa0'), { parent: ck, y: 0.085 }); sph(0.015, toon('#c0283a'), { parent: ck, y: 0.1 });
    cyl(0.02, 0.03, 0.14, new THREE.MeshPhongMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.5 }), { parent: tb, x: -0.2, y: 0.83, z: 0.05 }); sph(0.03, toon('#c0283a'), { parent: tb, x: -0.2, y: 0.93, z: 0.05 });
    for (const z of [-0.6, 0.6]) { const pl = cyl(0.11, 0.11, 0.01, toon('#ffffff'), { parent: tb, y: 0.765, z: z * 0.55 }); }
    const chair = (x, z, ry) => { const c = group({ parent: R, x, z, ry }); tbox(0.44, 0.04, 0.42, toon('#5a2a1a'), { parent: c, y: 0.46 }); tbox(0.44, 0.55, 0.04, toon('#5a2a1a'), { parent: c, y: 0.74, z: -0.2 }); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) cyl(0.015, 0.015, 0.46, toon('#2a1a12'), { parent: c, x: a, z: b, y: 0.23 }); };
    chair(0, -0.95, 0); chair(0, 0.15, Math.PI);
    for (const [x, z] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 0.9], [1.7, 0.9]]) { const t2 = group({ parent: R, x, z }); cyl(0.4, 0.4, 0.04, toon('#f6f0e4'), { parent: t2, y: 0.74 }); cyl(0.05, 0.08, 0.72, toon('#3a2a22'), { parent: t2, y: 0.36 }); chair(x, z - 0.55, 0); chair(x, z + 0.55, Math.PI); }
    for (const x of [-1.6, 0, 1.6]) bulb(R, x, 2.6, -0.4, H, 1.6, '#ffc890', 6);
  }
  // ================= OFFICE (day) =================
  { const R = room(root, X.office, 6, 5, 2.9, T.wall('#dfe4e8'), T.tiles(), [6, 6]);
    windowAt(R, -1.2, 1.6, -2.42, 1.6, 1.1, winDay()); windowAt(R, 1.2, 1.6, -2.42, 1.6, 1.1, winDay());
    const desk = (x, z) => { const d = group({ parent: R, x, z }); tbox(1.2, 0.04, 0.6, toon('#e8e2d6'), { parent: d, y: 0.74 }); for (const sx of [-0.56, 0.56]) tbox(0.04, 0.72, 0.56, toon('#7a8088'), { parent: d, x: sx, y: 0.36 });
      const m = group({ parent: d, x: 0.35, z: 0.12, y: 0.76 }); tbox(0.5, 0.32, 0.03, toon('#1a1c22'), { parent: m, y: 0.26 }); const s = plane(0.46, 0.28, unlit('#8fc0e8'), { parent: m, y: 0.26, z: -0.017, ry: Math.PI }); s.userData.noND = true; cyl(0.015, 0.015, 0.1, toon('#3a3a3a'), { parent: m, y: 0.05 });
      tbox(0.36, 0.015, 0.12, toon('#2a2a30'), { parent: d, x: -0.05, y: 0.77, z: -0.08 }); const c = group({ parent: R, x, z: z - 0.55 }); tbox(0.46, 0.06, 0.44, toon('#2a3a5a'), { parent: c, y: 0.46 }); tbox(0.46, 0.5, 0.06, toon('#2a3a5a'), { parent: c, y: 0.78, z: -0.24 }); cyl(0.03, 0.03, 0.42, toon('#5a5a5a'), { parent: c, y: 0.22 }); };
    desk(0, 0.0); desk(-1.8, -0.9); desk(1.8, -0.9); desk(-1.8, 1.2); desk(1.8, 1.2);
    for (const x of [-2.6, 2.6]) { const pt = group({ parent: R, x, z: -2.0 }); cyl(0.18, 0.14, 0.35, toon('#c8b088'), { parent: pt, y: 0.18 }); for (let k = 0; k < 6; k++) sph(0.16, toon('#4f8a4a'), { parent: pt, x: 0.12 * Math.cos(k), y: 0.5 + k * 0.08, z: 0.12 * Math.sin(k) }); }
    H.deskCup = mkCup(R); H.deskCup.position.set(-0.4, 0.76, 0.1);
    for (const x of [-1.5, 1.5]) bulb(R, x, 2.7, 0, H, 2.0, '#f6f8ff', 7);
  }
  // ================= MALL =================
  { const G = group({ parent: root, x: X.mall });
    const ft = ctex(256, 256, (g, w, h) => { g.fillStyle = '#e8e4dc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8c0b4'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, true); ft.repeat.set(12, 10);
    plane(24, 20, new THREE.MeshPhongMaterial({ map: ft, shininess: 80 }), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 0 });
    tbox(24, 6, 0.3, toon('#ffffff', T.wall('#f0ece4')), { parent: G, y: 3, z: -5.2, tm: 3 }); tbox(24, 6, 0.3, toon('#ffffff', T.wall('#f0ece4')), { parent: G, y: 3, z: 7, tm: 3 });
    const stores = [[-6, '#2a6fb0', 'SHOES'], [-2, '#c0283a', 'CAFÉ'], [2, '#e8b830', 'BOOKS'], [6, '#4f8a6a', 'FASHION']];
    for (const [x, c, t] of stores) { const s = group({ parent: G, x, z: -5.0 }); tbox(3.4, 2.4, 0.05, new THREE.MeshPhongMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.55, shininess: 100 }), { parent: s, y: 1.3, z: 0.05 });
      tbox(3.6, 0.15, 0.2, toon(c), { parent: s, y: 2.6, z: 0.1 }); const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.55), new THREE.MeshBasicMaterial({ map: sign(t, null, 2.4, 0.55, '#ffffff', c) })); sg.position.set(0, 3.1, 0.12); s.add(sg); H.texts.push(sg);
      for (let k = 0; k < 3; k++) tbox(0.5, 1.0, 0.4, toon(['#f2d24a', '#e88aa0', '#8fc0e8'][k]), { parent: s, x: -1 + k, y: 0.5, z: -0.4 }); }
    for (const x of [-8, -4, 0, 4, 8]) { const pt = group({ parent: G, x, z: -3.2 }); cyl(0.3, 0.25, 0.5, toon('#e8e2d6'), { parent: pt, y: 0.25 }); for (let k = 0; k < 7; k++) sph(0.22, toon('#4f8a4a'), { parent: pt, x: 0.15 * Math.cos(k), y: 0.7 + k * 0.1, z: 0.15 * Math.sin(k) }); }
    for (const x of [-6, 0, 6]) for (const z of [-2, 2]) bulb(G, x, 5.5, z, H, 4, '#fff6e8', 14);
  }
  // update
  // ================= WEDDING RECEPTION (night, warm) =================
  { const G = group({ parent: root, x: X.recep });
    const fl = T.wood(); fl.repeat.set(10, 10); plane(16, 16, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 0 });
    tbox(16, 6, 0.3, toon('#ffffff', T.wall('#f2e8dc')), { parent: G, y: 3, z: -6.5, tm: 3 }); for (const s of [-1, 1]) tbox(0.3, 6, 16, toon('#ffffff', T.wall('#efe4d6')), { parent: G, x: s * 8, y: 3, tm: 3 });
    for (let i = 0; i < 9; i++) { const d = tbox(1.4, 5.6, 0.05, toon(i % 2 ? '#f8f4ee' : '#efe2d0'), { parent: G, x: -7 + i * 1.75, y: 3, z: -6.3 }); d.castShadow = false; }
    // stage + presidential table + flower arch
    tbox(6, 0.3, 2.4, toon('#e8dcc8'), { parent: G, y: 0.15, z: -4.9 });
    const pt = group({ parent: G, z: -4.6, y: 0.3 }); tbox(2.6, 0.05, 0.7, toon('#fbfaf6'), { parent: pt, y: 0.74 }); tbox(2.62, 0.68, 0.72, toon('#f4efe6'), { parent: pt, y: 0.38 });
    for (const x of [-0.45, 0.45]) { const c = group({ parent: G, x, y: 0.3, z: -5.2 }); tbox(0.48, 0.05, 0.46, toon('#e8d8b0'), { parent: c, y: 0.46 }); tbox(0.48, 0.8, 0.05, toon('#e8d8b0'), { parent: c, y: 0.85, z: -0.22 }); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) cyl(0.015, 0.015, 0.46, toon('#c8b080'), { parent: c, x: a, z: b, y: 0.23, cast: false }); }
    const arch = group({ parent: G, z: -5.7, y: 0.3 }); for (let k = 0; k <= 24; k++) { const a = Math.PI * k / 24; sph(0.18 + 0.04 * (k % 3), toon(['#f6f2f0', '#f2b8c6', '#ffffff', '#e8e0a8'][k % 4]), { parent: arch, x: Math.cos(a) * 1.6, y: Math.sin(a) * 2.4, cast: false }); }
    for (let k = 0; k < 10; k++) sph(0.12, toon(k % 2 ? '#f2b8c6' : '#ffffff'), { parent: pt, x: -0.5 + k * 0.11, y: 0.82, z: 0.2, cast: false });
    const cake = group({ parent: G, x: 2.2, z: -4.2, y: 0.3 }); cyl(0.3, 0.3, 0.7, toon('#f4efe6'), { parent: cake, y: 0.35 }); for (const [r, y] of [[0.26, 0.82], [0.2, 1.06], [0.14, 1.26]]) { cyl(r, r, 0.22, toon('#fbf8f2'), { parent: cake, y }); cyl(r + 0.01, r + 0.01, 0.03, toon('#f2b8c6'), { parent: cake, y: y - 0.1 }); }
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.75), new THREE.MeshBasicMaterial({ map: sign('RAMIL & MILA', 'JUST MARRIED', 3.6, 0.75, '#fbf6ec', '#b0402a'), fog: false })); ban.position.set(0, 4.0, -6.3); G.add(ban); H.texts.push(ban);
    // guest round tables with chairs (guests placed by the story)
    H.recTables = [[-3.2, -1.6], [0, -1.4], [3.2, -1.6], [-3.4, 1.4], [0, 1.8], [3.4, 1.4]];
    for (const [x, z] of H.recTables) { const t = group({ parent: G, x, z }); cyl(0.62, 0.62, 0.04, toon('#fbfaf6'), { parent: t, y: 0.74 }); cyl(0.64, 0.66, 0.66, toon('#f4efe6'), { parent: t, y: 0.4, seg: 28 });
      sph(0.14, toon('#f2b8c6'), { parent: t, y: 0.86, cast: false }); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; cyl(0.06, 0.05, 0.02, toon('#ffffff'), { parent: t, x: Math.cos(a) * 0.42, y: 0.77, z: Math.sin(a) * 0.42 }); } }
    // chairs round every table (the sitter faces the table centre; backrest on the outside)
    for (const [x, z] of H.recTables) for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; const c = group({ parent: G, x: x + 0.98 * Math.sin(a), z: z + 0.98 * Math.cos(a), ry: a + Math.PI });
      tbox(0.44, 0.05, 0.42, toon('#e8d8b0'), { parent: c, y: 0.46 }); tbox(0.44, 0.62, 0.05, toon('#f2e6c8'), { parent: c, y: 0.8, z: -0.21 }); tbox(0.46, 0.08, 0.06, toon('#c8a060'), { parent: c, y: 1.1, z: -0.21 });
      for (const [a2, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(0.015, 0.015, 0.46, toon('#c8a060'), { parent: c, x: a2, z: b, y: 0.23 }); }
    // string lights
    for (let r = 0; r < 4; r++) for (let k = 0; k < 30; k++) { const x = -7.5 + k * 0.52, z = -5 + r * 3, y = 4.6 - 0.4 * Math.sin(Math.PI * k / 29); const b = sph(0.05, unlit('#ffe6a0'), { parent: G, x, y, z, cast: false }); b.userData.noND = true; }
    for (const x of [-4, 0, 4]) bulb(G, x, 5.2, -1, H, 4, '#ffe0b0', 14);
    bulb(G, 0, 4.4, -4.2, H, 5, '#fff0d0', 8);
  }
  // ================= BAKERY (day) =================
  { const R = room(root, X.bakery, 6, 4, 3, ctex(256, 256, (g, w, h) => { g.fillStyle = '#f6e6c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#efd8b0'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, h); }, true), T.tiles(), [6, 4]);
    const ct = group({ parent: R, z: -0.6 }); tbox(3.2, 0.9, 0.6, toon('#b0784a'), { parent: ct, y: 0.45 }); const gl = tbox(3.2, 0.45, 0.58, new THREE.MeshPhongMaterial({ color: '#dff2f8', transparent: true, opacity: 0.35, shininess: 90 }), { parent: ct, y: 1.13 }); gl.userData.noND = true; gl.castShadow = false;
    for (let i = 0; i < 4; i++) { const tr = mkBread(ct); tr.visible = true; tr.position.set(-1.2 + i * 0.8, 0.95, 0); }
    for (const y of [1.0, 1.5, 2.0]) { tbox(4.2, 0.04, 0.4, toon('#8a5a32'), { parent: R, y, z: -1.75 }); for (let i = 0; i < 5; i++) { const tr = mkBread(R); tr.visible = true; tr.position.set(-1.7 + i * 0.85, y + 0.03, -1.75); tr.scale.setScalar(0.8); } }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.6), new THREE.MeshBasicMaterial({ map: sign('PANADERYA', null, 3.0, 0.6, '#c84a2a', '#fff4dc') })); sg.position.set(0, 2.55, -1.95); R.add(sg); H.texts.push(sg);
    const ov = group({ parent: R, x: 2.4, z: -1.4 }); tbox(1.0, 1.6, 0.8, toon('#8a8e96'), { parent: ov, y: 0.8 }); tbox(0.6, 0.4, 0.05, toon('#2a2a30'), { parent: ov, y: 1.0, z: 0.41 }); const gw = plane(0.5, 0.3, unlit('#ff9a40'), { parent: ov, y: 1.0, z: 0.44 }); gw.userData.noND = true;
    bulb(R, -1, 2.8, 0, H, 2.4, '#fff0d0', 8); bulb(R, 1.2, 2.8, 0, H, 2.4, '#fff0d0', 8);
  }

  // ================= SCHOOL CORRIDOR (day / night) =================
  { const G = group({ parent: root, x: X.school });
    const ft = ctex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#e8e4d6' : '#cfe0cc'; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = '#b8b4a6'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, true); ft.repeat.set(3, 12);
    plane(4.4, 18, new THREE.MeshPhongMaterial({ map: ft, shininess: 70 }), { parent: G, rx: -Math.PI / 2, y: 0.002, z: -2 });
    const wt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h); g.fillStyle = '#4f8a6a'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = '#3a6a52'; g.fillRect(0, h * 0.6, w, 8); noise(g, w, h, 800, ['rgba(0,0,0,0.04)', 'rgba(255,255,255,0.06)'], 4); }, true); wt.repeat.set(6, 1);
    for (const s of [-1, 1]) tbox(0.15, 3.0, 18, toon('#ffffff', wt), { parent: G, x: s * 2.2, y: 1.5, z: -2 });
    tbox(4.4, 3.0, 0.15, toon('#ffffff', T.wall('#f2ead6')), { parent: G, y: 1.5, z: -11 });
    tbox(4.6, 0.12, 18, toon('#e8e4dc'), { parent: G, y: 3.0, z: -2, cast: false });
    tbox(4.4, 3.0, 0.15, toon('#ffffff', T.wall('#f2ead6')), { parent: G, y: 1.5, z: 7.0 }); for (const s2 of [-1, 1]) tbox(0.7, 2.1, 0.05, toon('#8a5a32'), { parent: G, x: s2 * 0.36, y: 1.05, z: 6.9 });
    // left wall: classroom doors + lockers
    for (const z of [-8, -3.2, 1.6]) { tbox(0.06, 2.1, 0.95, toon('#8a5a32'), { parent: G, x: -2.1, y: 1.05, z }); tbox(0.07, 2.2, 1.05, toon('#e8e2d2'), { parent: G, x: -2.12, y: 1.08, z }); tbox(0.04, 0.05, 0.08, toon('#c8a040'), { parent: G, x: -2.05, y: 1.0, z: z + 0.35 });
      windowAt(G, -2.1, 1.75, z + 1.25, 0.9, 0.7, winDay(), Math.PI / 2); }
    for (const z0 of [-6.2, -1.4, 3.4]) for (let k = 0; k < 4; k++) { const z = z0 + k * 0.42; tbox(0.42, 1.8, 0.4, toon(['#3a6ab8', '#2f5ea8'][k % 2]), { parent: G, x: -1.92, y: 0.9, z }); for (let j = 0; j < 3; j++) tbox(0.01, 0.02, 0.22, toon('#1f3f7a'), { parent: G, x: -1.705, y: 1.5 + j * 0.05, z }); }
    // right wall: windows to the courtyard + bulletin board
    for (const z of [-8.5, -5.2, -1.9, 1.4, 4.4]) windowAt(G, 2.1, 1.75, z, 1.4, 1.0, winDay(), -Math.PI / 2);
    { const b = group({ parent: G, x: 2.1, y: 1.6, z: 2.95, ry: -Math.PI / 2 }); tbox(1.0, 0.7, 0.04, toon('#b8864a'), { parent: b }); for (let i = 0; i < 6; i++) plane(0.2, 0.24, toon(['#ffffff', '#f8e27a', '#bfe4f2'][i % 3]), { parent: b, x: -0.32 + (i % 3) * 0.32, y: i < 3 ? 0.14 : -0.16, z: 0.025, rz: (i - 2.5) * 0.04 }); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.55), new THREE.MeshBasicMaterial({ map: sign('SAN ISIDRO HIGH SCHOOL', null, 3.2, 0.55, '#1f3f7a', '#f2d24a') })); sg.position.set(0, 2.45, -10.9); G.add(sg); H.texts.push(sg);
    for (let z = -9; z <= 5; z += 2.8) { const fl = tbox(0.25, 0.05, 1.4, unlit('#f6fbff'), { parent: G, y: 2.92, z, cast: false }); fl.userData.noND = true; bulb(G, 0, 2.8, z, H, 1.6, '#f2f6ff', 6); }
    H.spill = group({ parent: G, x: 0.1, z: -1.8 }); const sp = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), new THREE.MeshPhongMaterial({ color: '#f29a2a', transparent: true, opacity: 0.85, shininess: 120 })); sp.rotation.x = -Math.PI / 2; sp.position.y = 0.006; sp.scale.set(1.3, 0.8, 1); sp.userData.noND = true; H.spill.add(sp); H.spill.visible = false;
  }
  // ================= SCHOOL GATE + GUARD HOUSE =================
  { const G = group({ parent: root, x: X.gate });
    const cg = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8b4aa'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, ['#a8a49a', '#c8c4ba']); g.strokeStyle = '#9a968c'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, true); cg.repeat.set(10, 8);
    plane(30, 24, toon('#ffffff', cg), { parent: G, rx: -Math.PI / 2, y: 0.002, z: -2 });
    const as = T.asphalt(); as.repeat.set(8, 1); plane(30, 4, toon('#ffffff', as), { parent: G, rx: -Math.PI / 2, y: 0.004, z: 5.5 });
    // fence + pillars + arch sign
    for (const s of [-1, 1]) { tbox(0.7, 3.0, 0.7, toon('#ffffff', T.wall('#e8e0cc')), { parent: G, x: s * 2.4, y: 1.5, z: -1 }); tbox(0.8, 0.12, 0.8, toon('#1f3f7a'), { parent: G, x: s * 2.4, y: 3.05, z: -1 });
      tbox(6, 0.7, 0.3, toon('#ffffff', T.wall('#e8e0cc')), { parent: G, x: s * 5.75, y: 0.35, z: -1 });
      for (let k = 0; k < 24; k++) cyl(0.02, 0.02, 1.3, toon('#2a3a5a'), { parent: G, x: s * (2.95 + k * 0.25), y: 1.35, z: -1, cast: false }); tbox(6, 0.05, 0.05, toon('#2a3a5a'), { parent: G, x: s * 5.75, y: 1.95, z: -1 });
      for (let k = 0; k < 9; k++) cyl(0.018, 0.018, 1.9, toon('#3a4a6a'), { parent: G, x: s * (3.0 + k * 0.22), y: 0.95, z: -1.35, cast: false }); }
    tbox(5.5, 0.5, 0.3, toon('#1f3f7a'), { parent: G, y: 3.45, z: -1 });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.44), new THREE.MeshBasicMaterial({ map: sign('BOARD EXAM TESTING CENTER', null, 4.6, 0.44, '#1f3f7a', '#f2d24a') })); sg.position.set(0, 3.45, -0.78); G.add(sg); H.texts.push(sg);
    // school building behind
    const fac = ctex(512, 256, (g, w, h) => { g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8b89a'; g.fillRect(0, h * 0.48, w, 8); for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) { g.fillStyle = '#7ab0d0'; g.fillRect(14 + c * 56, 22 + r * 128, 40, 64); g.fillStyle = '#ffffff'; g.fillRect(32 + c * 56, 22 + r * 128, 4, 64); } g.fillStyle = '#4f8a6a'; g.fillRect(0, h - 14, w, 14); });
    tbox(16, 6, 1.0, [toon('#e8e0cc'), toon('#e8e0cc'), toon('#c8584a'), toon('#e8e0cc'), toon('#ffffff', fac), toon('#e8e0cc')], { parent: G, y: 3, z: -8.5 });
    for (const [x, z] of [[-6.5, -4], [6.8, -4.5], [-9, 1.5], [9.5, 1.0]]) { const t = group({ parent: G, x, z }); cyl(0.14, 0.18, 2.4, toon('#6a4a2a'), { parent: t, y: 1.2 }); for (let k = 0; k < 7; k++) sph(0.75 + 0.15 * (k % 3), toon(k % 2 ? '#3f8a3a' : '#4f9a44'), { parent: t, x: 0.7 * Math.cos(k * 0.9), y: 2.7 + 0.3 * (k % 3), z: 0.6 * Math.sin(k * 0.9) }); }
    // guard house
    const gh = group({ parent: G, x: 3.8, z: 0.5 }); tbox(1.6, 2.4, 1.4, toon('#ffffff', T.wall('#dfe6ea')), { parent: gh, y: 1.2 }); tbox(1.9, 0.12, 1.7, toon('#1f3f7a'), { parent: gh, y: 2.46 });
    const gw = plane(1.0, 0.7, unlit('#2a3444'), { parent: gh, y: 1.45, z: 0.705 }); gw.userData.noND = true; tbox(1.2, 0.06, 0.35, toon('#8a5a32'), { parent: gh, y: 1.05, z: 0.85 });
    const gs = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.24), new THREE.MeshBasicMaterial({ map: sign('GUARD', null, 1.0, 0.24, '#f2d24a', '#1f3f7a') })); gs.position.set(0, 2.05, 0.71); gh.add(gs); H.texts.push(gs);
    H.baonGate = mkBaon(gh); H.baonGate.position.set(-0.3, 1.08, 0.85);
    // bench + lamp + trash bin
    const bn = group({ parent: G, x: -3.6, z: 0.4 }); tbox(1.4, 0.06, 0.42, toon('#ffffff', T.wood()), { parent: bn, y: 0.44 }); for (const sx of [-0.6, 0.6]) tbox(0.06, 0.44, 0.38, toon('#3a3a3a'), { parent: bn, x: sx, y: 0.22 });
    const lp = group({ parent: G, x: -5.4, z: 1.3 }); cyl(0.05, 0.06, 3.4, toon('#2a2a30'), { parent: lp, y: 1.7 }); bulb(lp, 0.3, 3.4, 0, H, 3.2, '#ffd9a0', 9);
    const tb = group({ parent: G, x: 2.75, z: 2.75 }); cyl(0.2, 0.17, 0.6, toon('#2a7a4a'), { parent: tb, y: 0.3 }); cyl(0.21, 0.21, 0.04, toon('#1f5a38'), { parent: tb, y: 0.61 });
  }
  // ================= PRINCIPAL'S OFFICE (night) =================
  { const R = room(root, X.prin, 4.8, 4.0, 2.8, T.wall('#d6e2cf'), T.wood(), [5, 4]);
    windowAt(R, 1.1, 1.6, -1.92, 1.2, 0.9, winNightP());
    const dk = group({ parent: R, x: -0.2, z: -0.75 }); tbox(1.6, 0.06, 0.75, toon('#6a4428'), { parent: dk, y: 0.76 }); tbox(1.56, 0.72, 0.05, toon('#5a3a22'), { parent: dk, y: 0.38, z: 0.33 }); for (const sx of [-0.76, 0.76]) tbox(0.05, 0.72, 0.7, toon('#5a3a22'), { parent: dk, x: sx, y: 0.38 });
    const np = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.09), new THREE.MeshBasicMaterial({ map: sign('PRINCIPAL', null, 0.42, 0.09, '#2a2a2a', '#f2d24a') })); np.position.set(0.3, 0.84, 0.28); np.rotation.x = -0.4; dk.add(np); H.texts.push(np);
    for (let i = 0; i < 3; i++) tbox(0.3, 0.03, 0.22, toon(['#f6f6f2', '#e8e2d2', '#f6f6f2'][i]), { parent: dk, x: -0.45, y: 0.8 + i * 0.03, z: 0.0, ry: i * 0.15 });
    const lm = group({ parent: dk, x: 0.6, y: 0.79, z: -0.15 }); cyl(0.06, 0.07, 0.03, toon('#2a5a3a'), { parent: lm }); cyl(0.01, 0.01, 0.35, toon('#2a5a3a'), { parent: lm, y: 0.17 }); const sh = cyl(0.1, 0.06, 0.1, toon('#2a7a4a'), { parent: lm, y: 0.36 }); bulb(R, 0.4, 1.0, -0.9, H, 1.4, '#ffdca0', 4);
    const ch = group({ parent: R, x: -0.2, z: -1.4 }); tbox(0.5, 0.07, 0.48, toon('#2a2a30'), { parent: ch, y: 0.48 }); tbox(0.5, 0.7, 0.07, toon('#2a2a30'), { parent: ch, y: 0.88, z: -0.24 }); cyl(0.03, 0.03, 0.45, toon('#5a5a5a'), { parent: ch, y: 0.22 });
    const bs = group({ parent: R, x: -1.75, z: -1.75 }); tbox(1.1, 2.2, 0.35, toon('#7a5030'), { parent: bs, y: 1.1 }); for (let r = 0; r < 4; r++) { tbox(1.0, 0.03, 0.3, toon('#5a3a22'), { parent: bs, y: 0.35 + r * 0.5, z: 0.03 }); for (let k = 0; k < 8; k++) tbox(0.08, 0.3 + 0.06 * (k % 3), 0.24, toon(['#c0283a', '#2a6fb0', '#e8b830', '#4f8a6a', '#8a2a7a'][(k + r) % 5]), { parent: bs, x: -0.42 + k * 0.11, y: 0.37 + r * 0.5 + 0.16, z: 0.05 }); }
    const fg = group({ parent: R, x: 2.0, z: -1.55 }); cyl(0.015, 0.015, 2.1, toon('#c8a040'), { parent: fg, y: 1.05 }); cyl(0.12, 0.14, 0.05, toon('#3a3a3a'), { parent: fg, y: 0.03 });
    const flag = plane(0.75, 0.42, toon('#ffffff', ctex(300, 168, (g, w, h) => { g.fillStyle = '#1f3fa8'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#d0242c'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.42, h / 2); g.lineTo(0, h); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.14, h / 2, 14, 0, 7); g.fill(); for (const [x, y] of [[12, 14], [12, h - 14], [w * 0.36, h / 2]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }), { side: THREE.DoubleSide }), { parent: fg, x: -0.39, y: 1.8, rz: 0.06 });
    // door ajar (front right)
    const dr = group({ parent: R, x: 2.3, z: 1.2 }); tbox(0.08, 2.2, 0.1, toon('#e8e2d2'), { parent: dr, y: 1.1, z: 0.5 }); const leaf = group({ parent: dr, z: -0.45, ry: -1.05 }); tbox(0.9, 2.05, 0.05, toon('#8a5a32'), { parent: leaf, x: -0.45, y: 1.03 });
    bulb(R, -0.4, 2.65, 0.2, H, 1.6, '#f6f0e0', 7);
  }

  // ================= CLASSROOM (day) =================
  { const R = room(root, X.cls, 6.4, 5.6, 3.0, T.wall('#f2ead0'), T.tiles(), [6, 6]);
    tbox(6.4, 1.0, 0.02, toon('#a8c8a0'), { parent: R, y: 0.5, z: -2.71, cast: false });
    const bb = ctex(1024, 400, (g, w, h) => { g.fillStyle = '#2f5a42'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 60, 3); g.fillStyle = '#f6f6ee'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'CE 3 - CALCULUS', w / 2, h * 0.32, w * 0.8, 110); g.font = '44px LG'; fitText(g, 'Quiz sa Lunes: Integration', w / 2, h * 0.72, w * 0.78, 48); });
    tbox(3.6, 1.5, 0.06, toon('#7a5a3a'), { parent: R, y: 1.65, z: -2.7 }); const bm = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.33), new THREE.MeshBasicMaterial({ map: bb })); bm.position.set(0, 1.65, -2.66); R.add(bm); H.texts.push(bm);
    const fl = ctex(512, 128, (g, w, h) => { for (let i = 0; i < 26; i++) { g.fillStyle = ['#e04a3a', '#f2d24a', '#3a8ad0', '#4aa84a'][i % 4]; g.beginPath(); g.moveTo(i * 20, 0); g.lineTo(i * 20 + 18, 0); g.lineTo(i * 20 + 9, 40); g.fill(); } });
    plane(6.2, 0.3, toon('#ffffff', fl), { parent: R, y: 2.75, z: -2.66, cast: false });
    for (const z of [-1.4, 0.6]) windowAt(R, -3.12, 1.7, z, 1.3, 1.1, winDay(), Math.PI / 2);
    const fl2 = ctex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c83a2c'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#1f3fa0'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.45, h / 2); g.lineTo(0, h); g.fill(); g.fillStyle = '#f2d24a'; g.beginPath(); g.arc(w * 0.14, h / 2, 16, 0, 7); g.fill(); });
    plane(0.6, 0.4, toon('#ffffff', fl2), { parent: R, x: 2.4, y: 2.0, z: -2.66 });
    const td = group({ parent: R, x: 2.2, z: -1.4 }); tbox(1.2, 0.06, 0.6, toon('#ffffff', T.wood()), { parent: td, y: 0.76 }); tbox(1.1, 0.7, 0.04, toon('#7a4e2a'), { parent: td, y: 0.38, z: 0.27 }); for (let k = 0; k < 3; k++) tbox(0.22, 0.05, 0.3, toon(['#3a8ad0', '#e04a3a', '#4aa84a'][k]), { parent: td, x: -0.35, y: 0.82 + k * 0.05 });
    H.desks = []; for (const z of [0.1, 1.15, 2.2]) for (const x of [-2.1, -0.7, 0.7, 2.1]) { const d = group({ parent: R, x, z }); H.desks.push([x, z]);
      tbox(0.5, 0.04, 0.4, toon('#a8743a'), { parent: d, y: 0.36 }); for (const [a, b] of [[-0.2, -0.16], [0.2, -0.16], [-0.2, 0.16], [0.2, 0.16]]) cyl(0.015, 0.015, 0.36, toon('#3a4a5a'), { parent: d, x: a, z: b, y: 0.18 });
      tbox(0.46, 0.34, 0.04, toon('#a8743a'), { parent: d, y: 0.58, z: 0.2 }); tbox(0.4, 0.03, 0.3, toon('#c8945a'), { parent: d, x: 0.12, y: 0.6, z: -0.28 }); cyl(0.015, 0.015, 0.25, toon('#3a4a5a'), { parent: d, x: 0.25, y: 0.5, z: -0.2, cast: false }); }
    bulb(R, -1.2, 2.85, -0.3, H, 1.4, '#f6f2e6', 7);
    bulb(R, 1.2, 2.85, 1.0, H, 1.4, '#f6f2e6', 7);
  }

  // ================= PALENGKE (wet market: Nanay Cora's fish stall + Mang Ben's vegetables) =================
  { const M = group({ parent: root, x: X.mkt });
    const cc = ctex(256, 256, (g, w, h) => { g.fillStyle = '#9a9890'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = ['#8a8880', '#a8a69e', '#7e7c76'][i % 3]; g.fillRect((i * 97) % w, (i * 61) % h, 5, 4); } g.strokeStyle = '#7a7870'; g.lineWidth = 3; for (let x = 0; x < w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, true);
    cc.repeat.set(6, 4); plane(16, 10, toon('#ffffff', cc), { parent: M, rx: -Math.PI / 2, y: 0.002, z: 0.5 });
    H.mktWet = plane(16, 6, new THREE.MeshPhongMaterial({ color: '#3a4450', transparent: true, opacity: 0.18, shininess: 90 }), { parent: M, rx: -Math.PI / 2, y: 0.004, z: 0.6 }); H.mktWet.userData.noND = true;
    tbox(16, 4.2, 0.2, toon('#ffffff', T.wall('#c8c0a8')), { parent: M, y: 2.1, z: -3.4, tm: 3 });
    for (const sx of [-1, 1]) tbox(0.2, 4.2, 8, toon('#ffffff', T.wall('#c8c0a8')), { parent: M, x: sx * 8, y: 2.1, z: 0.6, tm: 3 });
    const tin = T.tin('#7a8a94'); tin.repeat.set(8, 2); tbox(16, 0.05, 8, toon('#ffffff', tin), { parent: M, y: 4.2, z: 0.6, cast: false });
    for (const x of [-6, -3, 0, 3, 6]) { cyl(0.06, 0.06, 4.2, toon('#4a6a74'), { parent: M, x, y: 2.1, z: -2.3 }); tbox(0.08, 0.1, 8, toon('#4a6a74'), { parent: M, x, y: 4.1, z: 0.6, cast: false }); }
    // Nanay Cora's fish stall (counter top y 0.86, centred x 0, z -1.25)
    const fs = group({ parent: M, x: 0, z: -1.25 }); const tl = ctex(256, 128, (g, w, h) => { g.fillStyle = '#e8f0f0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8c0c4'; g.lineWidth = 3; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    tbox(2.0, 0.82, 0.8, toon('#ffffff', tl), { parent: fs, y: 0.41 }); tbox(2.08, 0.06, 0.88, toon('#2a8aa0'), { parent: fs, y: 0.85 });
    H.fish = group({ parent: fs, y: 0.88 });
    for (const [tx, col] of [[-0.6, '#8ab0c8'], [0.0, '#c86a5a'], [0.6, '#a8b4bc']]) { const tr = group({ parent: H.fish, x: tx }); tbox(0.52, 0.05, 0.5, toon('#e8e8e4'), { parent: tr, y: 0.02 });
      for (let k = 0; k < 7; k++) { const f = sph(0.035, toon(col), { parent: tr, x: -0.18 + (k % 4) * 0.12, y: 0.07, z: -0.14 + Math.floor(k / 4) * 0.2 + (k % 2) * 0.03, cast: false }); f.scale.set(3.2, 0.9, 1.1); f.rotation.y = 0.2 * (k % 3 - 1);
        const tail = cone(0.03, 0.06, toon(col), { seg: 4, parent: tr, x: -0.18 + (k % 4) * 0.12 + 0.12, y: 0.07, z: -0.14 + Math.floor(k / 4) * 0.2 + (k % 2) * 0.03, cast: false }); tail.rotation.z = Math.PI / 2; } }
    const sc = group({ parent: fs, x: 0.55, y: 0.88, z: -0.28 }); tbox(0.22, 0.12, 0.2, toon('#d83a3a'), { parent: sc, y: 0.06 }); cyl(0.1, 0.1, 0.02, toon('#d8d8d8'), { parent: sc, y: 0.14 }); cyl(0.06, 0.06, 0.01, unlit('#f6f2e4'), { parent: sc, y: 0.07, z: 0.101, rx: Math.PI / 2, cast: false });
    H.nbStall = mkNotebook(fs); H.nbStall.position.set(-0.88, 0.89, 0.18); H.nbStall.rotation.y = 0.3;
    const fsg = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.4), new THREE.MeshBasicMaterial({ map: sign('ISDA NI ALING CORA', null, 1.8, 0.4, '#f6f2e4', '#1f5a8a') })); fsg.position.set(0, 2.55, -0.05); fs.add(fsg); H.texts.push(fsg);
    for (const sx of [-0.98, 0.98]) cyl(0.03, 0.03, 2.7, toon('#5a6a74'), { parent: fs, x: sx, y: 1.35, z: -0.35 });
    tbox(2.2, 0.04, 1.2, toon('#ffffff', T.awning()), { parent: fs, y: 2.8, z: 0.0, rx: 0.15, cast: false });
    bulb(fs, 0, 2.3, 0.2, H, 2.0, '#ffe2a8', 6);
    // Mang Ben's vegetable stall (right)
    const vs = group({ parent: M, x: 2.6, z: -1.25 }); tbox(1.8, 0.78, 0.8, toon('#ffffff', T.wood()), { parent: vs, y: 0.39 });
    for (let i = 0; i < 4; i++) { const b = mkBilao(vs); b.position.set(-0.6 + i * 0.4, 0.8, 0.05 * (i % 2)); b.visible = true; b.scale.setScalar(0.75); }
    const veg = [['#c8302a', 0.05], ['#6a2a7a', 0.04], ['#4a9a3a', 0.08], ['#e8a030', 0.045]]; for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) sph(veg[i][1], toon(veg[i][0]), { parent: vs, x: -0.6 + i * 0.4 + 0.08 * Math.cos(k * 1.1), y: 0.86 + 0.03 * (k % 3), z: 0.08 * Math.sin(k * 1.1), cast: false });
    const vsg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: sign('GULAY NI MANG BEN', null, 1.6, 0.4, '#f2d24a', '#2a6a2a') })); vsg.position.set(0, 2.45, -0.05); vs.add(vsg); H.texts.push(vsg);
    for (const sx of [-0.88, 0.88]) cyl(0.03, 0.03, 2.6, toon('#5a6a74'), { parent: vs, x: sx, y: 1.3, z: -0.35 });
    tbox(2.0, 0.04, 1.2, toon('#ffffff', T.tin('#3a8a4a')), { parent: vs, y: 2.7, z: 0.0, rx: 0.15, cast: false });
    bulb(vs, 0, 2.2, 0.2, H, 1.6, '#ffe2a8', 5);
    // other stalls (left: meat / dried fish, far right: fruit), all set back
    const ds = group({ parent: M, x: -2.7, z: -1.3 }); tbox(1.9, 0.8, 0.8, toon('#ffffff', T.wood()), { parent: ds, y: 0.4 });
    for (let k = 0; k < 10; k++) { const t = sph(0.04, toon(k % 2 ? '#c8a070' : '#b88a58'), { parent: ds, x: -0.75 + (k % 5) * 0.35, y: 0.84, z: -0.15 + Math.floor(k / 5) * 0.25, cast: false }); t.scale.set(2.6, 0.5, 1); }
    tbox(2.1, 0.04, 1.2, toon('#ffffff', T.tin('#b8503a')), { parent: ds, y: 2.7, rx: 0.15, cast: false }); for (const sx of [-0.95, 0.95]) cyl(0.03, 0.03, 2.6, toon('#5a6a74'), { parent: ds, x: sx, y: 1.3, z: -0.35 });
    const dsg = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.36), new THREE.MeshBasicMaterial({ map: sign('TUYO AT DAING', null, 1.7, 0.36, '#f6e6c8', '#8a3a2a') })); dsg.position.set(0, 2.45, -0.05); ds.add(dsg); H.texts.push(dsg);
    const fr = group({ parent: M, x: 5.2, z: -1.3 }); tbox(1.9, 0.8, 0.8, toon('#ffffff', T.wood()), { parent: fr, y: 0.4 }); for (let k = 0; k < 16; k++) sph(0.06, toon(['#f2c230', '#e8742a', '#7ac04a', '#d83a3a'][k % 4]), { parent: fr, x: -0.75 + (k % 8) * 0.21, y: 0.86, z: -0.12 + Math.floor(k / 8) * 0.24, cast: false });
    tbox(2.1, 0.04, 1.2, toon('#ffffff', T.tin('#2a6ab0')), { parent: fr, y: 2.7, rx: 0.15, cast: false });
    // stall covers for night (tarps), plastic stools, crates
    H.tarps = [vs, ds, fr].map((p, i) => { const t = tbox(2.0, 0.5, 0.82, toon(['#3a7a3a', '#a84a3a', '#2a6ab0'][i]), { parent: p, y: 1.12 }); t.visible = false; return t; });
    for (const [x, z, c] of [[-1.15, -0.45, '#d83a3a'], [1.45, -0.4, '#2a6ab0']]) { const st = group({ parent: M, x, z }); cyl(0.16, 0.14, 0.04, toon(c), { parent: st, y: 0.42 }); for (let k = 0; k < 4; k++) cyl(0.014, 0.02, 0.42, toon(c), { parent: st, x: 0.1 * Math.cos(k * 1.57 + 0.78), z: 0.1 * Math.sin(k * 1.57 + 0.78), y: 0.21 }); }
    for (const [x, z] of [[-4.2, -0.6], [4.0, -0.5]]) { const cr = group({ parent: M, x, z }); tbox(0.5, 0.3, 0.36, toon('#2a8a5a'), { parent: cr, y: 0.15 }); tbox(0.5, 0.3, 0.36, toon('#e8b830'), { parent: cr, y: 0.45, ry: 0.2 }); }
    // opposite row of stalls (behind camera), so wide shots never see the void
    tbox(16, 4.2, 0.2, toon('#ffffff', T.wall('#c8c0a8')), { parent: M, y: 2.1, z: 4.6, tm: 3 });
    for (const x of [-5, -2, 1, 4]) { const ob = group({ parent: M, x, z: 3.9 }); tbox(2.2, 0.8, 0.8, toon('#ffffff', T.wood()), { parent: ob, y: 0.4 }); tbox(2.3, 0.04, 1.1, toon('#ffffff', T.awning()), { parent: ob, y: 2.6, rx: -0.15, cast: false }); }
  }
  // ===== SIGE extras: medal on the house wall, sick-bed pillow + blanket on the bench =====
  { const G = group({ parent: root, x: X.house });
    H.medalWall = mkMedal(G); H.medalWall.position.set(-0.25, 1.55, -1.6); H.medalWall.visible = false;
    // Nanay's bed along the left wall (frame x -2.12..-1.5, z -1.6..-0.05, mattress top y 0.5), blanket + pillow
    H.sick = group({ parent: G, x: -1.81, z: -0.83 }); tbox(0.64, 0.36, 1.58, toon('#ffffff', T.wood()), { parent: H.sick, y: 0.18 }); tbox(0.6, 0.12, 1.52, toon('#f2ead8'), { parent: H.sick, y: 0.42 });
    tbox(0.68, 0.7, 0.06, toon('#ffffff', T.wood()), { parent: H.sick, y: 0.35, z: -0.8 });
    tbox(0.44, 0.12, 0.3, toon('#f6eee0'), { parent: H.sick, y: 0.54, z: -0.6 });
    H.blanket = tbox(0.66, 0.14, 0.72, toon('#ffffff', ctex(128, 128, (g, w, h) => { g.fillStyle = '#5a8ac8'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6e6a8'; for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) if ((x + y) % 32 === 0) g.fillRect(x, y, 16, 16); })), { parent: H.sick, y: 0.6, z: 0.38 }); H.sick.visible = false;
  }
  // ================= "ANG BAHAY NI ATE": the new two-storey house + blessing party (yard), back of the house, Dubai bedspace =================
  { const Y = group({ parent: root, x: X.yard }); H.yardG = Y;
    const conc = ctex(256, 256, (g, w, h) => { g.fillStyle = '#c8c4bc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#aaa59c'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } noise(g, w, h, 900, ['#bcb8b0', '#d4d0c8']); }, true); conc.repeat.set(14, 10);
    plane(40, 30, toon('#ffffff', conc), { parent: Y, rx: -Math.PI / 2, y: 0.002, z: 3 });
    const grass = T.leaf(); grass.repeat.set(4, 6); for (const sx of [-1, 1]) plane(4, 9, toon('#ffffff', grass), { parent: Y, rx: -Math.PI / 2, x: sx * 6.6, y: 0.004, z: 1.5 });
    // house body: front face at z = -2.0
    const paint = T.wall('#f2dcae'), trim = toon('#fbfaf2'), glass = toon('#3a5a7a'), dk = toon('#2a2a30');
    tbox(7.2, 5.6, 4, toon('#ffffff', paint), { parent: Y, y: 2.8, z: -4.0, tm: 2 });
    tbox(7.4, 0.18, 0.12, trim, { parent: Y, y: 2.9, z: -1.96 }); tbox(7.6, 0.3, 4.4, toon('#4a5a7a'), { parent: Y, y: 5.72, z: -4.0 });
    // front door (glass sliding) + windows with grills
    tbox(1.7, 2.25, 0.06, glass, { parent: Y, y: 1.13, z: -1.97 }); tbox(1.86, 0.12, 0.1, trim, { parent: Y, y: 2.3, z: -1.95 }); for (const sx of [-0.88, 0, 0.88]) tbox(0.08, 2.25, 0.09, trim, { parent: Y, x: sx, y: 1.13, z: -1.95 });
    const winG = (x, y, w, h) => { tbox(w, h, 0.05, glass, { parent: Y, x, y, z: -1.97 }); tbox(w + 0.14, 0.1, 0.12, trim, { parent: Y, x, y: y - h / 2 - 0.04, z: -1.93 }); tbox(w + 0.14, 0.08, 0.1, trim, { parent: Y, x, y: y + h / 2 + 0.03, z: -1.94 });
      for (let k = 1; k < 5; k++) cyl(0.012, 0.012, h, dk, { parent: Y, x: x - w / 2 + k * w / 5, y, z: -1.92 }); };
    winG(-2.45, 1.45, 1.3, 1.1); winG(2.45, 1.45, 1.3, 1.1); winG(-2.45, 4.2, 1.2, 1.1); winG(2.45, 4.2, 1.2, 1.1); winG(0, 4.25, 1.4, 1.4);
    // balcony
    tbox(3.6, 0.12, 0.8, trim, { parent: Y, y: 2.98, z: -1.6 }); tbox(3.6, 0.06, 0.06, toon('#3a3a40'), { parent: Y, y: 3.9, z: -1.22 });
    for (let k = 0; k <= 18; k++) cyl(0.014, 0.014, 0.9, toon('#3a3a40'), { parent: Y, x: -1.8 + k * 0.2, y: 3.45, z: -1.22 });
    // porch step + potted plants + house number
    tbox(2.4, 0.08, 0.5, toon('#d8d2c6'), { parent: Y, y: 0.04, z: -1.7 });
    const pot = (x, z, s = 1) => { const p = group({ parent: Y, x, z }); cyl(0.16 * s, 0.12 * s, 0.3 * s, toon('#b8603a'), { parent: p, y: 0.15 * s }); for (let k = 0; k < 5; k++) { const l = sph(0.14 * s, toon('#3f8a3a'), { parent: p, x: 0.08 * s * Math.cos(k * 1.3), y: 0.38 * s + 0.05 * (k % 2), z: 0.08 * s * Math.sin(k * 1.3) }); l.scale.set(1, 0.7, 1); } return p; };
    pot(-1.25, -1.6); pot(1.25, -1.6);
    const tree = (x, z, par = Y) => { cyl(0.12, 0.16, 2.4, toon('#6a4a2a'), { parent: par, x, y: 1.2, z }); for (let k = 0; k < 4; k++) sph(0.7, toon('#3f8a3a'), { parent: par, x: x + 0.5 * Math.cos(k * 1.6), y: 2.6 + 0.3 * (k % 2), z: z + 0.4 * Math.sin(k * 1.6) }); };
    // BANNER over the door (swaps to the family banner at the end) + school sign on the balcony
    H.banner1 = plane(3.3, 0.5, new THREE.MeshBasicMaterial({ map: sign("WELCOME TO KEVIN'S NEW HOUSE!", null, 3.3, 0.5, '#e8326a', '#fff6d8') }), { parent: Y, y: 2.6, z: -1.88 });
    H.banner2 = plane(3.3, 0.5, new THREE.MeshBasicMaterial({ map: sign('BAHAY NG PAMILYA SANTOS', 'SALAMAT, ATE!', 3.3, 0.5, '#2a7a5a', '#fff6d8') }), { parent: Y, y: 2.6, z: -1.875 });
    H.school = plane(3.2, 0.62, new THREE.MeshBasicMaterial({ map: sign("LIZA'S CAREGIVING SCHOOL", 'TRAINING CENTER', 3.2, 0.62, '#fbfaf2', '#5a3a8a') }), { parent: Y, y: 3.42, z: -1.14 });
    H.texts.push(H.banner1, H.banner2, H.school);
    // balloons
    H.balloons = group({ parent: Y }); const bc = ['#e8326a', '#f2c230', '#3ab0e8', '#fbfaf2', '#8a5ac8'];
    for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) { const b = sph(0.13, toon(bc[(k + (sx > 0 ? 2 : 0)) % 5]), { parent: H.balloons, x: sx * (2.05 + 0.13 * Math.cos(k * 2.1)), y: 2.45 + 0.18 * (k % 3) + 0.06 * Math.sin(k), z: -1.78 + 0.08 * Math.sin(k * 1.7) }); b.scale.set(1, 1.18, 1); }
    // party tent + buffet on the left
    H.party = group({ parent: Y });
    { const tp = group({ parent: H.party, x: -3.5, z: 0.7 }); const st = ctex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#fbfaf2' : '#2a6ab0'; g.fillRect(x, 0, 32, h); } }, true); st.repeat.set(3, 1);
      tbox(2.6, 0.05, 2.2, toon('#ffffff', st), { parent: tp, y: 2.45, cast: false }); for (const [a, b] of [[-1.25, -1.05], [1.25, -1.05], [-1.25, 1.05], [1.25, 1.05]]) cyl(0.03, 0.03, 2.45, toon('#d8d8d8'), { parent: tp, x: a, z: b, y: 1.22 });
      for (let x = -1.2; x <= 1.21; x += 0.3) cone(0.08, 0.16, toon(x % 0.6 ? '#2a6ab0' : '#fbfaf2'), { parent: tp, x, y: 2.35, z: 1.1, rx: Math.PI });
      tbox(2.0, 0.05, 0.75, toon('#fbfaf2'), { parent: tp, y: 0.75 }); tbox(2.04, 0.5, 0.79, toon('#f2e8d8'), { parent: tp, y: 0.5, cast: false });
      const pots = [mkPot(tp, 0.15, '#c8ccd0', '#c8803a', false), mkPot(tp, 0.15, '#c8ccd0', '#e8c890', false), mkPot(tp, 0.13, '#c8ccd0', '#5a2a1a', false)]; pots.forEach((p, i) => p.position.set(-0.7 + i * 0.45, 0.775, 0));
      const lech = group({ parent: tp, x: 0.65, y: 0.8 }); tbox(0.62, 0.03, 0.34, toon('#7a5a3a'), { parent: lech }); const bd = sph(0.13, toon('#b8602a'), { parent: lech, y: 0.1 }); bd.scale.set(2.0, 0.8, 0.9); const hd = sph(0.08, toon('#a8521e'), { parent: lech, x: 0.27, y: 0.1 }); hd.scale.set(1.2, 0.9, 0.9); sph(0.035, toon('#d83a2a'), { parent: lech, x: 0.36, y: 0.1 }); }
    // guest tables + monobloc chairs on the right
    const mono = (p, x, z, ry) => { const c = group({ parent: p, x, z, ry }); tbox(0.42, 0.04, 0.42, toon('#f6f6f2'), { parent: c, y: 0.45 }); tbox(0.42, 0.45, 0.04, toon('#f6f6f2'), { parent: c, y: 0.7, z: -0.2 }); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(0.02, 0.025, 0.45, toon('#e8e8e2'), { parent: c, x: a, z: b, y: 0.225 }); return c; };
    for (const [tx, tz] of [[3.3, 0.6], [3.4, 2.6]]) { const t = group({ parent: H.party, x: tx, z: tz }); cyl(0.55, 0.55, 0.04, toon('#fbfaf2'), { parent: t, y: 0.74 }); cyl(0.57, 0.57, 0.45, toon('#e8326a'), { parent: t, y: 0.52, open: true, cast: false }); cyl(0.05, 0.08, 0.72, toon('#ccc'), { parent: t, y: 0.36 });
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; mono(t, 0.85 * Math.sin(a), 0.85 * Math.cos(a), a + Math.PI); } }
    H.micStand = group({ parent: H.party, x: 0.55, z: -0.5 }); cyl(0.012, 0.012, 1.45, toon('#2a2a30'), { parent: H.micStand, y: 0.72 }); cyl(0.14, 0.14, 0.02, toon('#2a2a30'), { parent: H.micStand, y: 0.01 });
    { const spk = group({ parent: H.party, x: 1.6, z: -1.4 }); tbox(0.4, 0.7, 0.35, toon('#1e1e22'), { parent: spk, y: 0.35 }); cyl(0.12, 0.12, 0.02, toon('#4a4a50'), { parent: spk, y: 0.42, z: 0.18, rx: Math.PI / 2 }); }
    // kakanin table (karma + ending) in front of the left window
    H.kakanin = group({ parent: Y, x: -2.45, z: -1.0 }); tbox(1.4, 0.05, 0.7, toon('#ffffff', T.wood()), { parent: H.kakanin, y: 0.75 }); for (const [a, b] of [[-0.62, -0.3], [0.62, -0.3], [-0.62, 0.3], [0.62, 0.3]]) cyl(0.025, 0.025, 0.74, toon('#5a3a1e'), { parent: H.kakanin, x: a, z: b, y: 0.37 });
    for (const x of [-0.35, 0.35]) { const bl = mkBilao(H.kakanin); bl.visible = true; bl.position.set(x, 0.79, 0); }
    H.kakSign = plane(1.2, 0.3, new THREE.MeshBasicMaterial({ map: sign('KAKANIN NI DELIA', null, 1.2, 0.3, '#f2c230', '#5a2a1a') }), { parent: H.kakanin, y: 0.55, z: 0.36 }); H.texts.push(H.kakSign);
    // trainee chairs + whiteboard (ending: the school)
    H.schoolSet = group({ parent: Y }); { const wb = group({ parent: H.schoolSet, x: 2.45, z: -1.75 }); tbox(1.3, 0.85, 0.04, toon('#fbfbf8'), { parent: wb, y: 1.45 }); tbox(1.36, 0.9, 0.03, toon('#8a8a90'), { parent: wb, y: 1.45, z: -0.01 });
      for (const [a, b] of [[-0.6, 0], [0.6, 0]]) cyl(0.02, 0.02, 1.9, toon('#8a8a90'), { parent: wb, x: a, y: 0.95, z: 0.03 });
      H.wbText = plane(1.2, 0.75, new THREE.MeshBasicMaterial({ map: sign('VITAL SIGNS', 'ARALIN 1', 1.2, 0.75, '#fbfbf8', '#2a5a9a'), transparent: true }), { parent: wb, y: 1.45, z: 0.025 }); H.texts.push(H.wbText);
      for (let k = 0; k < 3; k++) mono(H.schoolSet, 1.7 + k * 0.75, 0.4, Math.PI); }
    // the gate side (reverse shots look +z): fence, gate posts, neighbour houses, the tricycle
    { const fz = 5.6, fc = toon('#e8e2d4'); for (const [x0, x1] of [[-9, -0.4], [2.0, 9]]) tbox(x1 - x0, 1.2, 0.2, fc, { parent: Y, x: (x0 + x1) / 2, y: 0.6, z: fz });
      for (const x of [-0.4, 2.0]) tbox(0.3, 1.8, 0.3, toon('#c8c0b0'), { parent: Y, x, y: 0.9, z: fz });
      const nc = ['#e8c8a0', '#c8d8e8', '#f2d8d8', '#d8e8c0']; for (let i = 0; i < 5; i++) { const hx = -8 + i * 4.2; tbox(3.6, 3.2 + (i % 2), 3, toon('#ffffff', T.wall(nc[i % 4])), { parent: Y, x: hx, y: 1.6 + (i % 2) * 0.5, z: 9.5, tm: 2 }); tbox(3.9, 0.2, 3.3, toon('#7a4a3a'), { parent: Y, x: hx, y: 3.3 + (i % 2), z: 9.5 }); tbox(0.9, 0.8, 0.05, toon('#3a5a7a'), { parent: Y, x: hx - 0.8, y: 1.6, z: 7.98 }); }
      tree(-6.0, 6.8); tree(6.2, 7.0); tree(-6.8, -1.0); tree(6.6, -0.6);
      H.trikeY = mkTrike(Y); H.trikeY.visible = false; H.motorY = mkMotor(Y); H.motorY.visible = false; }
    // ---- BACK OF THE HOUSE (local x = 14): plain back wall, water drum, clothesline, bench ----
    { const B = group({ parent: Y, x: 14 }); tbox(6, 3.2, 0.2, toon('#ffffff', T.wall('#9ccab8')), { parent: B, y: 1.6, z: -2.0, tm: 2 }); tbox(6.2, 0.12, 0.6, toon('#b8443a'), { parent: B, y: 3.25, z: -1.8 });
      tbox(0.9, 2.0, 0.06, toon('#ffffff', T.wood()), { parent: B, x: 1.4, y: 1.0, z: -1.88 }); sph(0.03, toon('#e8c84a'), { parent: B, x: 1.05, y: 1.0, z: -1.83 });
      const drum = cyl(0.3, 0.3, 0.85, toon('#2a6ab8'), { parent: B, x: -2.0, y: 0.43, z: -1.5 }); cyl(0.31, 0.31, 0.04, toon('#1e4a8a'), { parent: B, x: -2.0, y: 0.86, z: -1.5 });
      for (const x of [-2.7, -0.9]) cyl(0.03, 0.03, 2.0, toon('#8a8a8a'), { parent: B, x, y: 1.0, z: -0.2 }); cyl(0.006, 0.006, 1.8, toon('#3a3a3a'), { parent: B, x: -1.8, y: 1.95, z: -0.2, rz: Math.PI / 2 });
      const cc = ['#e8584a', '#f2f2ee', '#3a8ad0', '#f2c230', '#8a5ac8']; for (let k = 0; k < 3; k++) plane(0.4, 0.5 + (k % 2) * 0.15, toon(cc[k % 5], null, { side: THREE.DoubleSide }), { parent: B, x: -2.4 + k * 0.55, y: 1.65 - (k % 2) * 0.07, z: -0.2 });
      [[-1.0, -1.65, 1], [0.0, -1.7, 0.8], [-2.7, -1.0, 1.1]].forEach(([x, z, k]) => { const pp = pot(x, z, k); B.add(pp); });
      const bn = group({ parent: B, x: 0.4, z: -1.35 }); tbox(1.3, 0.06, 0.4, toon('#ffffff', T.wood()), { parent: bn, y: 0.44 }); for (const sx of [-0.55, 0.55]) tbox(0.06, 0.44, 0.36, toon('#5a3a1e'), { parent: bn, x: sx, y: 0.22 });
      tree(-3.6, 1.8, B); tree(3.8, 2.2, B); for (const sx of [-1, 1]) tbox(0.2, 1.4, 5, toon('#e8e2d4'), { parent: B, x: sx * 3.1, y: 0.7, z: 0.5 });
      tbox(8, 2.4, 0.2, toon('#e8e2d4'), { parent: B, y: 1.2, z: 3.4 }); }
  }
  { const R = room(root, X.dubai, 3.4, 3.2, 2.6, T.wall('#e4d8c4'), T.tiles(), [4, 4]); H.dubaiR = R;
    windowAt(R, 0.55, 1.5, -1.52, 1.1, 0.9, ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141a3a'); gr.addColorStop(0.7, '#3a2a5a'); gr.addColorStop(1, '#c86a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { const bx = i * 38 - 8, bh = 120 + ((i * 53) % 160); g.fillStyle = '#10142a'; g.fillRect(bx, h - bh, 34, bh); for (let y = h - bh + 10; y < h; y += 16) for (let x = bx + 4; x < bx + 30; x += 9) if ((x * 7 + y * 3) % 5 < 2) { g.fillStyle = '#ffd88a'; g.fillRect(x, y, 4, 7); } }
      g.fillStyle = '#0c1024'; g.beginPath(); g.moveTo(250, 20); g.lineTo(270, 160); g.lineTo(290, h); g.lineTo(210, h); g.lineTo(230, 160); g.closePath(); g.fill(); g.fillStyle = '#ffe8a0'; for (let y = 120; y < h; y += 22) g.fillRect(244, y, 12, 4);
      g.fillStyle = '#f6f0d0'; g.beginPath(); g.arc(420, 70, 22, 0, 7); g.fill(); g.fillStyle = '#141a3a'; g.beginPath(); g.arc(430, 64, 20, 0, 7); g.fill(); }));
    // double-deck bed (left wall): lower bunk mattress top 0.46, upper 1.5
    const bk = group({ parent: R, x: -1.15, z: -0.55 }); const mt = toon('#5a6a7a');
    for (const [a, b] of [[-0.45, -0.95], [0.45, -0.95], [-0.45, 0.95], [0.45, 0.95]]) cyl(0.025, 0.025, 2.2, mt, { parent: bk, x: a, z: b, y: 1.1 });
    for (const y of [0.34, 1.66]) { tbox(0.95, 0.05, 1.95, mt, { parent: bk, y }); tbox(0.9, 0.1, 1.9, toon('#e8e0f0'), { parent: bk, y: y + 0.07 }); tbox(0.4, 0.08, 0.25, toon('#fbfbf6'), { parent: bk, y: y + 0.16, z: -0.75 }); }
    tbox(0.9, 0.12, 0.8, toon('#8a76b8'), { parent: bk, y: 1.78, z: 0.4 });
    const tb = group({ parent: R, x: 0.9, z: -0.7 }); tbox(0.7, 0.04, 0.45, toon('#ffffff', T.wood()), { parent: tb, y: 0.7 }); for (const [a, b] of [[-0.3, -0.18], [0.3, -0.18], [-0.3, 0.18], [0.3, 0.18]]) cyl(0.02, 0.02, 0.7, toon('#3a3a3a'), { parent: tb, x: a, z: b, y: 0.35 });
    const cup = group({ parent: tb, x: -0.15, y: 0.72 }); cyl(0.05, 0.04, 0.1, toon('#f2f2ee'), { parent: cup, y: 0.05 }); cyl(0.052, 0.052, 0.02, toon('#d83a2a'), { parent: cup, y: 0.08 }); cyl(0.053, 0.053, 0.005, toon('#c8a840'), { parent: cup, y: 0.1 });
    photo(tb, 0.15, 0.85, -0.1, (g, w, h) => { g.fillStyle = '#f2e8d8'; g.fillRect(0, 0, w, h); for (const [x, c] of [[45, '#b88058'], [80, '#c8906a'], [115, '#c48a5e']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 90, 18, 0, 7); g.fill(); g.fillStyle = '#1e1614'; g.beginPath(); g.arc(x, 82, 19, Math.PI, 0); g.fill(); g.fillStyle = ['#2a4ab0', '#3a8a9a', '#e8c020'][(x - 45) / 35]; g.fillRect(x - 18, 112, 36, 60); } }, 0.16, 0.2);
    const sc = group({ parent: R, x: 0.2, z: 0.9 }); tbox(0.45, 0.65, 0.25, toon('#3a7ab0'), { parent: sc, y: 0.36, ry: 0.4 });
    photo(R, -0.4, 1.75, -1.52, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c33a2c'; g.fillRect(0, 0, w, 44); g.fillStyle = '#444'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillRect(8 + c * 18, 56 + r * 26, 12, 16); g.strokeStyle = '#c33a2c'; g.lineWidth = 3; for (let k = 0; k < 20; k++) { const c = k % 7, r = Math.floor(k / 7); g.beginPath(); g.moveTo(8 + c * 18, 56 + r * 26); g.lineTo(20 + c * 18, 72 + r * 26); g.stroke(); } }, 0.3, 0.4);
    bulb(R, 0.2, 2.35, -0.1, H, 1.5, '#ffe2b0', 6);
  }

  // ================= "ANG MGA BISITANG HINDI UMALIS": Joy's sala (stairs + box under them) and Tatay's old workshop (Cheska's studio) =================
  { const R = room(root, X.sala, 6.4, 5.0, 2.9, T.wall('#efe0b8'), T.wood(), [6, 5]); H.salaR = R;
    tbox(6.4, 0.12, 0.04, toon('#8a5a32'), { parent: R, y: 0.06, z: -2.42 });
    // windows on the back wall (day / night)
    H.salaWD = windowAt(R, 0.35, 1.65, -2.42, 0.95, 0.85, winDay()); H.salaWN = windowAt(R, 0.35, 1.65, -2.41, 0.95, 0.85, winNightP());
    // bedroom door (back left) + a second door
    for (const [x, c] of [[-2.55, '#8a5a32']]) { const d = group({ parent: R, x, z: -2.4 }); tbox(0.95, 2.1, 0.06, toon('#ffffff', T.wood()), { parent: d, y: 1.05 }); tbox(1.05, 0.08, 0.08, toon(c), { parent: d, y: 2.12 }); sph(0.035, toon('#e8c84a'), { parent: d, x: 0.36, y: 1.0, z: 0.05 }); }
    // the teal sofa (seat top 0.45, z -1.3) + coffee table + rug
    { const so = group({ parent: R, x: -0.95, z: -1.55 }); const tl = toon('#2a8a8a'), td = toon('#1f6a6a');
      tbox(2.1, 0.3, 0.75, td, { parent: so, y: 0.2 }); for (const x of [-0.5, 0.5]) tbox(0.98, 0.12, 0.66, tl, { parent: so, x, y: 0.41, z: 0.05 }); tbox(2.1, 0.62, 0.2, tl, { parent: so, y: 0.62, z: -0.3 }); for (const x of [-1.0, 1.0]) tbox(0.16, 0.55, 0.75, td, { parent: so, x, y: 0.42 });
      for (const [x, c] of [[-0.75, '#f2c230'], [0.78, '#e8584a']]) { const pl = tbox(0.32, 0.3, 0.1, toon(c), { parent: so, x, y: 0.62, z: -0.14 }); pl.rotation.x = -0.2; } }
    { const rug = ctex(256, 160, (g, w, h) => { g.fillStyle = '#c84a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2d08a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#f2d08a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(40 + k * 44, h / 2); g.lineTo(62 + k * 44, h / 2 - 22); g.lineTo(84 + k * 44, h / 2); g.lineTo(62 + k * 44, h / 2 + 22); g.fill(); } });
      plane(2.2, 1.4, toon('#ffffff', rug), { parent: R, rx: -Math.PI / 2, x: -0.95, y: 0.006, z: -0.45 });
      const ct = group({ parent: R, x: -0.95, z: -0.5 }); tbox(1.0, 0.05, 0.55, toon('#ffffff', T.wood()), { parent: ct, y: 0.4 }); for (const [a, b] of [[-0.44, -0.22], [0.44, -0.22], [-0.44, 0.22], [0.44, 0.22]]) tbox(0.05, 0.4, 0.05, toon('#6a4428'), { parent: ct, x: a, y: 0.2, z: b });
      H.salaPapers = group({ parent: ct, y: 0.43 }); for (let k = 0; k < 3; k++) tbox(0.2, 0.004, 0.28, toon(k % 2 ? '#fbf8ee' : '#f2ead4'), { parent: H.salaPapers, x: -0.25 + k * 0.08, z: 0.02 * k, ry: k * 0.2 });
      const mug = cyl(0.04, 0.035, 0.09, toon('#f2f2ee'), { parent: ct, x: 0.3, y: 0.47 }); }
    // Tatay Ernesto's portrait above the sofa
    photo(R, -0.95, 1.9, -2.4, (g, w, h) => { g.fillStyle = '#d8cfb8'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a6a60'; g.fillRect(30, 130, 100, 80); g.fillStyle = '#a8724a'; g.beginPath(); g.arc(80, 88, 34, 0, 7); g.fill(); g.fillStyle = '#e4e0da'; g.beginPath(); g.arc(80, 74, 35, Math.PI, 0); g.fill();
      g.fillStyle = '#3a2a22'; g.fillRect(64, 102, 32, 6); for (const x of [68, 92]) { g.beginPath(); g.arc(x, 88, 3.5, 0, 7); g.fill(); } g.strokeStyle = '#3a2a22'; g.lineWidth = 3; g.beginPath(); g.arc(80, 108, 9, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = '#e8c040'; g.save(); g.translate(112, 120); g.rotate(0.6); g.fillRect(-4, -26, 8, 52); g.restore(); }, 0.46, 0.58);
    { const rb = group({ parent: R, x: -0.95, y: 2.25, z: -2.36 }); for (const s2 of [-1, 1]) tbox(0.2, 0.04, 0.01, toon('#1a1a1e'), { parent: rb, x: s2 * 0.08, rz: s2 * 0.5 }); }
    photo(R, -2.0, 1.75, -2.4, family, 0.26, 0.32); photo(R, 0.1, 2.35, -2.4, (g, w, h) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a8a8a'; g.beginPath(); g.arc(80, 100, 50, 0, 7); g.fill(); g.fillStyle = '#fbf8f0'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('RN', 80, 114); }, 0.2, 0.24);
    // router on a small cabinet (blinking lights)
    { const cb = group({ parent: R, x: 0.4, z: -2.15 }); tbox(0.62, 0.7, 0.38, toon('#ffffff', T.wood()), { parent: cb, y: 0.35 }); tbox(0.3, 0.05, 0.2, toon('#f2f2ee'), { parent: cb, y: 0.73 }); for (const x of [-0.11, 0.11]) cyl(0.006, 0.006, 0.18, toon('#2a2a30'), { parent: cb, x, y: 0.84, z: -0.06 });
      H.routerL = []; for (let k = 0; k < 4; k++) { const l = sph(0.009, unlit(k === 3 ? '#3ae86a' : '#3ad8e8'), { parent: cb, x: -0.1 + k * 0.065, y: 0.745, z: 0.102, cast: false }); l.userData.noND = true; H.routerL.push(l); }
      const pl = group({ parent: cb, x: -0.2, y: 0.7 }); cyl(0.07, 0.05, 0.14, toon('#e8e2d2'), { parent: pl, y: 0.07 }); for (let k = 0; k < 5; k++) { const l = sph(0.07, toon('#3f8a3a'), { parent: pl, x: 0.05 * Math.cos(k * 1.3), y: 0.2 + 0.03 * (k % 2), z: 0.05 * Math.sin(k * 1.3) }); l.scale.set(1, 0.7, 1); } }
    // staircase along the back right, the little cabinet door under it (Ep2's box)
    { const st = group({ parent: R, x: 1.0, z: -2.0 }); const sm = toon('#ffffff', T.wood()), rm = toon('#7a4a24');
      for (let i = 0; i < 9; i++) tbox(0.24, (i + 1) * 0.29, 0.85, sm, { parent: st, x: i * 0.24 + 0.12, y: (i + 1) * 0.145 });
      for (let i = 0; i < 9; i++) tbox(0.25, 0.03, 0.87, toon('#6a4428'), { parent: st, x: i * 0.24 + 0.12, y: (i + 1) * 0.29 + 0.012 });
      for (let i = 0; i < 9; i += 2) cyl(0.018, 0.018, 0.85, rm, { parent: st, x: i * 0.24 + 0.12, y: (i + 1) * 0.29 + 0.44, z: 0.4 });
      const rl = tbox(2.25, 0.05, 0.06, rm, { parent: st, x: 1.08, y: 1.15 + 0.29 * 4.5 * 0.86 - 0.42, z: 0.4 }); rl.rotation.z = Math.atan2(0.29, 0.24) * 0.98;
      H.stairDoor = group({ parent: st, x: 1.62, y: 0.0, z: 0.43 }); tbox(0.62, 0.78, 0.03, toon('#8a5a2e'), { parent: H.stairDoor, y: 0.5 }); tbox(0.52, 0.66, 0.01, toon('#9a6a3a'), { parent: H.stairDoor, y: 0.5, z: 0.018 });
      sph(0.022, toon('#d8b040'), { parent: H.stairDoor, x: 0.22, y: 0.5, z: 0.03 }); tbox(0.012, 0.03, 0.01, toon('#1a1a1a'), { parent: H.stairDoor, x: 0.22, y: 0.45, z: 0.03 }); }
    // fridge + counter (left wall)
    { const fr = group({ parent: R, x: -2.82, z: -1.0 }); tbox(0.68, 1.75, 0.66, toon('#e8eef2'), { parent: fr, y: 0.875 }); tbox(0.02, 0.5, 0.04, toon('#9aa4ac'), { parent: fr, x: 0.35, y: 1.25, z: 0.2 }); tbox(0.69, 0.02, 0.67, toon('#c0c8cc'), { parent: fr, y: 1.15 });
      for (const [x, y, c] of [[0.35, 1.5, '#e8584a'], [0.35, 1.38, '#f2c230'], [0.35, 1.6, '#3ab0e8']]) tbox(0.01, 0.07, 0.07, toon(c), { parent: fr, x, y, z: -0.1 });
      const cn = group({ parent: R, x: -2.85, z: 0.35 }); tbox(0.62, 0.9, 1.4, toon('#ffffff', T.wood()), { parent: cn, y: 0.45 }); tbox(0.66, 0.05, 1.44, toon('#e8e2d2'), { parent: cn, y: 0.92 });
      mkPot(cn, 0.14, '#c8ccd0', null, true).position.set(0, 0.95, -0.3); const rc = group({ parent: cn, y: 0.95, z: 0.35 }); tbox(0.25, 0.22, 0.3, toon('#f2f2ee'), { parent: rc, y: 0.11 }); }
    // front door (right wall, z 0.6) on a hinge: w.salaDoor 0 closed .. 1 open
    { tbox(0.12, 0.1, 1.1, toon('#6a4428'), { parent: R, x: 3.15, y: 2.15, z: 0.6 }); H.salaDoorP = group({ parent: R, x: 3.14, z: 0.1 }); tbox(0.06, 2.08, 0.98, toon('#ffffff', T.wood()), { parent: H.salaDoorP, y: 1.04, z: 0.49 }); sph(0.035, toon('#e8c84a'), { parent: H.salaDoorP, x: -0.05, y: 1.0, z: 0.85 });
      plane(0.9, 2.0, unlit('#cfe4f2'), { parent: R, x: 3.22, y: 1.0, z: 0.6, ry: -Math.PI / 2 }); }
    // Lolo's wooden kid chair
    H.loloChair = loloChair(R); H.loloChair.position.set(0.85, 0, -0.75); H.loloChair.rotation.y = -0.35;
    // suitcases (night of the knock / first night)
    H.cases = group({ parent: R, x: 2.2, z: -0.8 }); [['#c8287a', 0], ['#3a8ad0', 0.48], ['#f2c230', 0.96]].forEach(([c, x]) => { const sc = mkSuitcase(H.cases, c); sc.visible = true; sc.position.set(x - 0.48, 0.8, 0); });
    bulb(R, -0.95, 2.75, -0.4, H, 1.4, '#ffe2b0', 7); bulb(R, 1.6, 2.75, -0.6, H, 1.1, '#ffe2b0', 6);
  }
  { const R = room(root, X.studio, 4.6, 3.8, 2.7, T.wood(), T.wood(), [5, 4]); H.studioR = R;
    // pegboard with empty tool outlines (the tools are gone)
    { const pb = ctex(512, 256, (g, w, h) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a6a44'; for (let y = 10; y < h; y += 20) for (let x = 10; x < w; x += 20) g.fillRect(x, y, 4, 4);
        g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.setLineDash([10, 6]); g.strokeRect(40, 40, 28, 150); g.strokeRect(30, 40, 50, 30); g.strokeRect(120, 60, 120, 40); g.beginPath(); g.moveTo(130, 100); g.lineTo(240, 100); g.lineTo(240, 170); g.closePath(); g.stroke(); g.strokeRect(290, 40, 20, 160); g.strokeRect(350, 50, 120, 24); g.strokeRect(360, 120, 26, 100); g.strokeRect(420, 120, 26, 100); g.setLineDash([]); });
      plane(1.5, 0.75, toon('#ffffff', pb), { parent: R, x: -1.2, y: 1.6, z: -1.82 }); }
    // pink LED strip + neon sign + fairy lights
    tbox(4.4, 0.04, 0.03, unlit('#ff5ab0'), { parent: R, y: 2.55, z: -1.8, cast: false }); for (const sx of [-1, 1]) tbox(0.03, 2.4, 0.03, unlit('#ff5ab0'), { parent: R, x: sx * 2.2, y: 1.35, z: -1.8, cast: false });
    H.neon = plane(1.6, 0.42, new THREE.MeshBasicMaterial({ map: ctex(1024, 270, (g, W, Hh) => { g.fillStyle = '#1a1020'; g.fillRect(0, 0, W, Hh); g.shadowColor = '#ff5ab0'; g.shadowBlur = 30; g.fillStyle = '#ffb8e0'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'CHESK STUDIO', W / 2, Hh / 2, W * 0.86, Hh * 0.62); }) }), { parent: R, x: 0.55, y: 2.05, z: -1.8 }); H.texts.push(H.neon);
    for (let k = 0; k < 16; k++) { const l = sph(0.025, unlit(['#fff2a0', '#ffb8e0', '#a8e8ff'][k % 3]), { parent: R, x: -0.4 + k * 0.13, y: 1.62 + 0.06 * Math.sin(k * 0.8), z: -1.78, cast: false }); l.userData.noND = true; }
    // old workbench in the corner (Tatay's), a half-covered wooden sign
    { const wb = group({ parent: R, x: 1.55, z: -1.45 }); tbox(1.1, 0.06, 0.6, toon('#ffffff', T.wood()), { parent: wb, y: 0.85 }); for (const [a, b] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) tbox(0.07, 0.85, 0.07, toon('#5a3a1e'), { parent: wb, x: a, y: 0.42, z: b });
      tbox(0.9, 0.04, 0.5, toon('#e8dcf0'), { parent: wb, y: 0.9 }); for (let k = 0; k < 4; k++) tbox(0.16, 0.22, 0.04, toon(['#ff7ab8', '#b89ae8', '#f2c230', '#fbf8f4'][k]), { parent: wb, x: -0.35 + k * 0.22, y: 1.03, z: -0.1 });
      H.oldSign = plane(0.9, 0.24, new THREE.MeshBasicMaterial({ map: sign('KARPINTERIA NI ERNESTO', null, 0.9, 0.24, '#8a5a2e', '#f2e0b8') }), { parent: R, x: 1.55, y: 1.45, z: -1.82 }); H.texts.push(H.oldSign); }
    // ring light + phone tripod (off to the side of the shooting spot) + desk with laptop
    { const rl = group({ parent: R, x: 0.95, z: 0.35, ry: -0.5 }); cyl(0.012, 0.012, 1.45, toon('#2a2a30'), { parent: rl, y: 0.72 }); for (let k = 0; k < 3; k++) { const lg = cyl(0.008, 0.008, 0.4, toon('#2a2a30'), { parent: rl, x: 0.12 * Math.cos(k * 2.1), y: 0.15, z: 0.12 * Math.sin(k * 2.1) }); lg.rotation.set(0.5 * Math.sin(k * 2.1), 0, -0.5 * Math.cos(k * 2.1)); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 10, 40), unlit('#fffaf0')); ring.position.y = 1.55; rl.add(ring); ring.userData.noND = true;
      const ph = tbox(0.07, 0.14, 0.01, toon('#1a1c22'), { parent: rl, y: 1.55, z: 0.01 }); }
    { const dk = group({ parent: R, x: -1.25, z: -0.95 }); tbox(1.1, 0.05, 0.55, toon('#f6f2fa'), { parent: dk, y: 0.74 }); for (const [a, b] of [[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]]) cyl(0.02, 0.02, 0.74, toon('#c8c0d0'), { parent: dk, x: a, z: b, y: 0.37 });
      const lp = group({ parent: dk, y: 0.77, z: 0.05 }); tbox(0.36, 0.015, 0.25, toon('#d8d8e0'), { parent: lp }); const scr = group({ parent: lp, z: -0.12, y: 0.0 }); scr.rotation.x = -0.25; tbox(0.36, 0.24, 0.012, toon('#d8d8e0'), { parent: scr, y: 0.12 });
      const scrT = ctex(256, 170, (g, w, h) => { g.fillStyle = '#1a1424'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5ab0'; g.fillRect(10, 10, w - 20, 100); g.fillStyle = '#3ad8e8'; for (let k = 0; k < 8; k++) g.fillRect(10 + k * 30, 125, 24, 30); });
      plane(0.33, 0.21, unlit('#ffffff', scrT), { parent: scr, y: 0.12, z: -0.008, ry: Math.PI });
      sph(0.03, toon('#ff7ab8'), { parent: scr, y: 0.14, z: 0.008 });
      const ch = group({ parent: R, x: -1.25, z: -1.42 }); tbox(0.44, 0.05, 0.42, toon('#ff9ac8'), { parent: ch, y: 0.45 }); tbox(0.44, 0.5, 0.06, toon('#ff9ac8'), { parent: ch, y: 0.72, z: -0.22 }); cyl(0.03, 0.03, 0.42, toon('#c8c0d0'), { parent: ch, y: 0.22 }); cyl(0.2, 0.2, 0.03, toon('#c8c0d0'), { parent: ch, y: 0.02 }); }
    // fluffy rug + beanbag
    { const rg = cyl(0.8, 0.8, 0.02, toon('#fbe8f4'), { parent: R, y: 0.01, z: 0.1, seg: 32 }); rg.castShadow = false; const bb = sph(0.32, toon('#b89ae8'), { parent: R, x: -1.7, y: 0.22, z: 0.75 }); bb.scale.set(1, 0.7, 1); }
    // the broken chair (after the smash)
    H.chairBroken = loloChair(R, true); H.chairBroken.position.set(0.15, 0, 0.75); H.chairBroken.visible = false;
    H.chairStudio = loloChair(R); H.chairStudio.position.set(0.0, 0, -0.55); H.chairStudio.visible = false;
    bulb(R, 0, 2.55, 0, H, 1.5, '#ffe8f4', 7);
  }
  // back of the house: sacks of Tatay's tools
  { H.sacks = group({ parent: root, x: X.yard + 14 }); [[1.9, -1.2, 0], [2.4, -0.9, 0.6], [2.1, -0.55, -0.3]].forEach(([x, z, r]) => { const sk = mkSack(H.sacks); sk.position.set(x, 0.15, z); sk.rotation.y = r; });
    const hm = mkHammer(H.sacks); hm.visible = true; hm.position.set(2.0, 0.42, -1.15); hm.rotation.z = 0.5; const saw = tbox(0.04, 0.4, 0.12, toon('#9aa4ac'), { parent: H.sacks, x: 2.45, y: 0.5, z: -0.95, rz: -0.3 }); tbox(0.06, 0.12, 0.05, toon('#a8743a'), { parent: H.sacks, x: 2.38, y: 0.72, z: -0.95 });
    const lvl = tbox(0.5, 0.05, 0.05, toon('#f2c230'), { parent: H.sacks, x: 1.6, y: 0.03, z: -0.6, ry: 0.4 }); }
  // porch light for the night knock
  bulb(root, X.yard, 2.55, -1.6, H, 1.6, '#ffd8a0', 7);

  // ================= Bisita Ep2: sala additions, the store, the munisipyo, the car =================
  { const R = H.salaR; const st = H.stairDoor.parent;
    H.boxIn = mkTatayBox(st, false); H.boxIn.position.set(1.62, 0.12, 0.27); H.boxIn.rotation.y = 0.1;
    { const bk = tbox(0.6, 0.76, 0.02, toon('#2a1a10'), { parent: st, x: 1.62, y: 0.5, z: 0.428 }); bk.visible = true; H.stairHole = bk; }
    H.boxTable = mkTatayBox(R, true); H.boxTable.position.set(-0.95, 0.425, -0.52);
    H.boxClosedT = mkTatayBox(R, false); H.boxClosedT.position.set(-0.95, 0.425, -0.52);
    // dining table + chairs (front left of the sala)
    const dt = group({ parent: R, x: -1.75, z: 1.0 }); H.dining = dt; tbox(1.5, 0.05, 0.8, toon('#ffffff', T.wood()), { parent: dt, y: 0.74 });
    for (const [a, b] of [[-0.68, -0.33], [0.68, -0.33], [-0.68, 0.33], [0.68, 0.33]]) tbox(0.06, 0.72, 0.06, toon('#5a3a1e'), { parent: dt, x: a, y: 0.36, z: b });
    { const run = ctex(256, 64, (g, w, h) => { g.fillStyle = '#e8f0e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a8a6a'; for (let x = 0; x < w; x += 24) g.fillRect(x, 0, 12, h); }); plane(1.3, 0.3, toon('#ffffff', run), { parent: dt, rx: -Math.PI / 2, y: 0.768 }); }
    const dchair = (x, z, ry) => { const c = group({ parent: R, x: -1.75 + x, z: 1.0 + z, ry }); const m = toon('#8a5a2e'); tbox(0.42, 0.04, 0.42, m, { parent: c, y: 0.45 }); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) tbox(0.04, 0.45, 0.04, m, { parent: c, x: a, y: 0.225, z: b }); tbox(0.42, 0.42, 0.04, m, { parent: c, y: 0.72, z: -0.19 }); return c; };
    H.dchairs = [dchair(-0.4, -0.62, 0), dchair(0.4, -0.62, 0), dchair(-0.98, 0.0, Math.PI / 2), dchair(0.98, 0.0, -Math.PI / 2)];
    H.breakfast = group({ parent: dt, y: 0.77 }); for (const [x, z] of [[-0.05, -0.2], [0.4, -0.18], [0.55, 0.15]]) { const pl = mkPlate(H.breakfast); pl.visible = true; pl.position.set(x, 0, z); const cp = mkCup(H.breakfast); cp.visible = true; cp.position.set(x + 0.17, 0, z - 0.02); }
    { const br = mkBread(H.breakfast); br.visible = true; br.position.set(0.12, 0, 0.14); br.scale.setScalar(0.7); }
    H.sigPaper = group({ parent: dt, x: -0.42, y: 0.772, z: -0.05 }); { const t = ctex(256, 340, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8c0e0'; g.lineWidth = 2; for (let y = 30; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = '#1a2a6a'; g.lineWidth = 3;
        for (let r = 0; r < 6; r++) { const y0 = 40 + r * 50; g.beginPath(); g.moveTo(30, y0 + 10); for (let k = 0; k <= 40; k++) { const x = 30 + k * 4.6; g.lineTo(x, y0 + 10 - 12 * Math.sin(k * 0.55) * (k < 30 ? 1 : 0.4)); } g.stroke(); } });
      plane(0.24, 0.32, toon('#ffffff', t), { parent: H.sigPaper, rx: -Math.PI / 2, ry: 0.2 }); const pen = cyl(0.006, 0.006, 0.14, toon('#1a2a6a'), { parent: H.sigPaper, x: 0.1, y: 0.008, z: 0.05 }); pen.rotation.set(Math.PI / 2, 0, 0.6); }
    H.dinner = group({ parent: dt, y: 0.77 }); { const rp = mkPot(H.dinner, 0.14, '#c8ccd0', '#f6f2e8', false); rp.position.set(-0.15, 0, 0.05); const vp = mkPot(H.dinner, 0.12, '#b8bec4', '#8a4a1e', false); vp.position.set(0.25, 0, 0.08);
      for (const [x, z] of [[-0.4, -0.2], [0.4, -0.2], [-0.62, 0.12], [0.62, 0.12]]) { const pl = mkPlate(H.dinner); pl.visible = true; pl.position.set(x, 0, z); } }
    bulb(R, -1.75, 2.75, 1.0, H, 1.2, '#ffe2b0', 6);
    // Migo's toy box with the hidden action cam (red REC light)
    H.toyBox = group({ parent: R, x: -2.85, z: 1.85, ry: 2.53 }); { const tb = H.toyBox; tbox(0.56, 0.36, 0.38, toon('#e8463a'), { parent: tb, y: 0.18 }); tbox(0.58, 0.05, 0.4, toon('#f2c230'), { parent: tb, y: 0.37 });
      for (const x of [-0.2, 0.2]) tbox(0.08, 0.08, 0.01, toon('#3a8ad0'), { parent: tb, x, y: 0.2, z: 0.192 }); const ball = sph(0.09, toon('#3ab06a'), { parent: tb, x: -0.14, y: 0.42, z: 0.02 }); const bear = sph(0.08, toon('#c8905a'), { parent: tb, x: 0.15, y: 0.44, z: -0.04 }); for (const s2 of [-1, 1]) sph(0.03, toon('#c8905a'), { parent: tb, x: 0.15 + s2 * 0.06, y: 0.51, z: -0.04 });
      const cam = group({ parent: tb, x: 0.03, y: 0.24, z: 0.19 }); tbox(0.09, 0.065, 0.03, toon('#1a1a1e'), { parent: cam }); cyl(0.022, 0.022, 0.02, toon('#4a5a6a'), { parent: cam, z: 0.02, rx: Math.PI / 2 }); H.recL = sph(0.009, unlit('#ff2020'), { parent: cam, x: 0.032, y: 0.022, z: 0.016, cast: false }); H.recL.userData.noND = true; H.toyCam = cam; }
    H.camHand = group({ parent: R }); }
  // the rice & load store (Aling Nena) — street side, front faces +z
  { const G = group({ parent: root, x: X.store }); const conc = T.asphalt(); conc.repeat.set(6, 4); plane(30, 16, toon('#ffffff', conc), { parent: G, rx: -Math.PI / 2, z: 3 });
    const sw = T.tiles(); sw.repeat.set(12, 1); tbox(30, 0.12, 2.2, toon('#ffffff', sw), { parent: G, y: 0.06, z: -0.3 });
    const wall = toon('#ffffff', T.wall('#f2c890')); tbox(9, 3.6, 0.3, wall, { parent: G, y: 1.8, z: -3.2, tm: 2 }); for (const x of [-1.75, 1.75]) tbox(0.3, 3.0, 2.0, wall, { parent: G, x, y: 1.5, z: -2.2 });
    for (const x of [-3.4, 3.4]) { tbox(2.4, 2.6, 0.3, wall, { parent: G, x, y: 1.3, z: -1.25 }); tbox(1.0, 0.9, 0.05, toon('#3a5a7a'), { parent: G, x, y: 1.6, z: -1.08 }); }
    const aw = T.awning(); aw.repeat.set(3, 1); tbox(3.8, 0.05, 1.2, toon('#ffffff', aw), { parent: G, y: 2.65, z: -0.85, rx: 0.18 });
    H.storeSign = plane(3.4, 0.55, new THREE.MeshBasicMaterial({ map: sign('KARINDERYA SA KANTO', null, 3.4, 0.55, '#c8402a', '#fff6d8') }), { parent: G, y: 3.1, z: -1.08 }); H.texts.push(H.storeSign);
    H.loadSign = plane(0.75, 0.42, new THREE.MeshBasicMaterial({ map: sign('ISAW ₱10', 'MAY KAPE:', 0.75, 0.42, '#fbfaf2', '#c82a2a') }), { parent: G, x: 2.25, y: 1.9, z: -1.08 }); H.texts.push(H.loadSign);
    tbox(3.2, 1.0, 0.45, toon('#c8402a'), { parent: G, y: 0.5, z: -1.55 }); H.karPots = group({ parent: G, y: 1.045, z: -1.55 }); [[-1.1, '#6a3a1e'], [-0.55, '#e8c890'], [0.0, '#3a7a2a'], [0.55, '#c8582a']].forEach(([x, c]) => { const pt = mkPot(H.karPots, 0.16, '#c8ccd0', c, false); pt.position.set(x, 0, 0); }); tbox(3.3, 0.05, 0.55, toon('#e8dcc0'), { parent: G, y: 1.02, z: -1.55 });
    for (let r = 0; r < 3; r++) { tbox(3.1, 0.04, 0.35, toon('#8a5a32'), { parent: G, y: 1.35 + r * 0.45, z: -2.95 }); for (let k = 0; k < 12; k++) tbox(0.16, 0.24, 0.16, toon(['#e8463a', '#f2c230', '#3a8ad0', '#fbfaf2', '#3ab06a', '#c86ad0'][(k + r) % 6]), { parent: G, x: -1.4 + k * 0.255, y: 1.5 + r * 0.45, z: -2.92 }); }
    for (const [x, z, r] of [[-1.25, -0.7, 0.2], [-0.8, -0.65, -0.3], [1.2, -0.7, 0.1]]) { const sk = mkSack(G); sk.visible = true; sk.position.set(x, 0.15, z); sk.rotation.y = r; }
    H.riceSign = plane(0.5, 0.32, new THREE.MeshBasicMaterial({ map: sign('ULAM', '₱35 LANG', 0.5, 0.32, '#fbfaf2', '#2a2a30') }), { parent: G, x: -1.0, y: 0.75, z: -0.42, rx: -0.2 }); H.texts.push(H.riceSign);
    { const pr = group({ parent: G, x: 1.05, y: 1.05, z: -1.6 }); tbox(0.4, 0.22, 0.3, toon('#e8e8e2'), { parent: pr, y: 0.11 }); tbox(0.3, 0.02, 0.2, toon('#fbfaf6'), { parent: pr, y: 0.23, z: 0.08, rx: -0.3 }); }
    bulb(G, 0, 2.5, -1.9, H, 1.6, '#fff2d0', 6);
    H.kusinaSign = plane(3.4, 0.55, new THREE.MeshBasicMaterial({ map: sign('KUSINA NI BINING', 'BRANCH #30', 3.4, 0.55, '#1f6a4a', '#fff6d8') }), { parent: G, y: 3.1, z: -1.07 }); H.texts.push(H.kusinaSign);
    for (let i = 0; i < 4; i++) { const hx = -8 + i * 5.3; if (Math.abs(hx) < 4) continue; tbox(4.4, 3.4, 3, toon('#ffffff', T.wall(['#c8d8e8', '#e8c8a0', '#d8e8c0', '#f2d8d8'][i])), { parent: G, x: hx, y: 1.7, z: -3.5, tm: 2 }); } }
  // the munisipyo records office
  { const R = room(root, X.muni, 6, 5, 3, T.wall('#e6ecdc'), T.tiles(), [6, 6]); H.muniR = R;
    tbox(6, 1.0, 0.05, toon('#9ab08a'), { parent: R, y: 0.5, z: -2.42 });
    H.muniSign = plane(2.8, 0.6, new THREE.MeshBasicMaterial({ map: sign('KOOPERATIBA NG SAN ISIDRO', 'LOANS AT MEMBERSHIP', 2.8, 0.6, '#2a7a4a', '#fff6d8') }), { parent: R, y: 2.35, z: -2.41 }); H.texts.push(H.muniSign);
    windowAt(R, -2.0, 1.6, -2.42, 1.1, 0.9, winDay()); windowAt(R, 2.0, 1.6, -2.42, 1.1, 0.9, winDay());
    tbox(3.4, 1.05, 0.5, toon('#c8a878'), { parent: R, y: 0.525, z: -0.55 }); tbox(3.5, 0.05, 0.6, toon('#f2ead8'), { parent: R, y: 1.07, z: -0.55 });
    { const m = group({ parent: R, x: 0.75, y: 1.1, z: -0.7, ry: 0.9 }); tbox(0.5, 0.32, 0.03, toon('#1a1c22'), { parent: m, y: 0.26 }); const s2 = plane(0.46, 0.28, unlit('#bfe0f6'), { parent: m, y: 0.26, z: 0.017 }); s2.userData.noND = true; cyl(0.015, 0.015, 0.1, toon('#3a3a3a'), { parent: m, y: 0.05 }); }
    { const lg = group({ parent: R, x: -0.6, y: 1.1, z: -0.5 }); tbox(0.3, 0.05, 0.4, toon('#7a2a2a'), { parent: lg, y: 0.025 }); tbox(0.28, 0.01, 0.38, toon('#fbf8ee'), { parent: lg, y: 0.055 }); }
    for (let k = 0; k < 4; k++) { const fc = group({ parent: R, x: -2.6 + k * 0.55, z: -2.1 }); tbox(0.5, 1.3, 0.5, toon('#8a9aa4'), { parent: fc, y: 0.65 }); for (let d = 0; d < 3; d++) tbox(0.3, 0.03, 0.02, toon('#d8dde0'), { parent: fc, y: 0.3 + d * 0.4, z: 0.26 }); }
    { const ck = group({ parent: R, x: 1.4, y: 2.3, z: -2.4 }); cyl(0.18, 0.18, 0.03, toon('#fbfaf6'), { parent: ck, rx: Math.PI / 2 }); tbox(0.01, 0.12, 0.01, toon('#1a1a1a'), { parent: ck, y: 0.05, z: 0.02 }); tbox(0.08, 0.01, 0.01, toon('#1a1a1a'), { parent: ck, x: 0.03, z: 0.02 }); }
    for (const x of [-2.6, 2.6]) { const pt = group({ parent: R, x, z: 1.6 }); cyl(0.18, 0.14, 0.35, toon('#c8b088'), { parent: pt, y: 0.18 }); for (let k = 0; k < 6; k++) sph(0.16, toon('#4f8a4a'), { parent: pt, x: 0.12 * Math.cos(k), y: 0.5 + k * 0.08, z: 0.12 * Math.sin(k) }); }
    for (const x of [-1.2, 1.2]) bulb(R, x, 2.85, 0, H, 2.0, '#f6f8ff', 7); }
  // the buyer's black car (yard, outside the gate)
  H.carY = mkCar(H.yardG); H.carY.visible = false;
  H.pickY = mkCar(H.yardG, '#c8302a'); H.pickY.visible = false;
  { const red = toon('#e0242c', null, { emissive: new THREE.Color('#4a0006') }); H.motorBow = group({ parent: H.motorY, y: 1.0, z: -0.1 }); for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 20), red); l.position.set(sx * 0.14, 0.02, 0); l.rotation.set(0, Math.PI / 2, sx * 0.5); H.motorBow.add(l); } const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), red); H.motorBow.add(k); for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.32), red); t.position.set(sx * 0.07, -0.12, 0.08); t.rotation.set(0.5, 0, sx * 0.4); H.motorBow.add(t); } const band = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.05, 0.05), red); band.position.y = -0.4; H.motorBow.add(band);
    H.motorY.children.filter((o) => Math.abs(o.position.y - 1.0) < 1e-6 && Math.abs(o.position.z + 0.5) < 1e-6).forEach((o) => { o.visible = false; o.scale.setScalar(0.001); });
    H.mud = group({ parent: H.motorY }); for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.03 * (k % 3), 8, 6), toon('#5a3a1e')); m.scale.set(1, 0.4, 1); m.position.set((k % 2 ? 0.145 : -0.145), 0.35 + (k * 0.07) % 0.35, -0.5 + (k * 0.13) % 1.0); m.rotation.z = Math.PI / 2; H.mud.add(m); } }

  // ---- "Puro Lalaki ang Barkada": study table + benches in front of the karinderya, isaw grill ----
  { const G = group({ parent: root, x: X.store }); H.kimTab = group({ parent: G, z: 1.25 }); const T0 = H.kimTab;
    tbox(1.6, 0.05, 0.8, toon('#ffffff', T.wood()), { parent: T0, y: 0.74 }); for (const [a, b] of [[-0.72, -0.33], [0.72, -0.33], [-0.72, 0.33], [0.72, 0.33]]) tbox(0.06, 0.72, 0.06, toon('#5a3a22'), { parent: T0, x: a, y: 0.36, z: b });
    for (const z of [-0.72, 0.72]) { tbox(1.6, 0.05, 0.32, toon('#2a7ad0'), { parent: T0, y: 0.45, z }); for (const x of [-0.65, 0.65]) tbox(0.06, 0.43, 0.26, toon('#1f5aa0'), { parent: T0, x, y: 0.22, z }); }
    for (const [x, z, c] of [[-0.45, -0.12, '#fbfbf8'], [0.4, 0.1, '#f2c230'], [0.05, -0.18, '#e8e4da']]) tbox(0.3, 0.012, 0.22, toon(c), { parent: T0, x, y: 0.775, z, ry: x });
    for (const [x, z] of [[-0.2, 0.2], [0.55, -0.15]]) { cyl(0.04, 0.035, 0.09, toon('#f6f2ea'), { parent: T0, x, y: 0.81, z }); cyl(0.041, 0.041, 0.012, toon('#5a3a1e'), { parent: T0, x, y: 0.85, z }); }
    H.grill = group({ parent: G, x: 2.6, z: 0.2 }); tbox(0.9, 0.08, 0.35, toon('#3a3a40'), { parent: H.grill, y: 0.85 }); for (const x of [-0.4, 0.4]) tbox(0.05, 0.82, 0.05, toon('#2a2a30'), { parent: H.grill, x, y: 0.41 });
    for (let k = 0; k < 7; k++) { tbox(0.02, 0.01, 0.4, toon('#8a6a4a'), { parent: H.grill, x: -0.33 + k * 0.11, y: 0.92 }); tbox(0.05, 0.03, 0.18, toon('#a8402a'), { parent: H.grill, x: -0.33 + k * 0.11, y: 0.94 }); }
    T0.visible = false; }

  // ================= "ANG SINGSING NG TATAY" sets =================
  const hbTex = ctex(256, 128, (g, w, h) => { g.fillStyle = '#9a9a96'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 32; x < w + 64; x += 64) { g.fillStyle = '#a8a8a2'; g.fillRect(x - 64 + 2, y + 2, 60, 28); g.fillStyle = '#6a6a66'; g.fillRect(x - 64 + 12, y + 9, 14, 14); g.fillRect(x - 64 + 36, y + 9, 14, 14); } }, true);
  const block = (parent, x, y, z, ry = 0) => { const b = group({ parent, x, y, z, ry }); tbox(0.4, 0.2, 0.15, toon('#a8a8a2'), { parent: b, y: 0.1 }); for (const sx of [-0.09, 0.09]) tbox(0.1, 0.005, 0.08, toon('#5a5a56'), { parent: b, x: sx, y: 0.2 }); return b; };
  // CONSTRUCTION SITE (day): half-built hollow-block house, columns, scaffolding, block stacks, cement bags
  { const G = group({ parent: root, x: X.site });
    const dirt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8a07a'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#a88e68', '#c8b08a', '#9a8460']); }, true); dirt.repeat.set(8, 8);
    plane(30, 24, toon('#ffffff', dirt), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 0 });
    const slab = tbox(7, 0.12, 4.5, toon('#c8c4bc'), { parent: G, y: 0.06, z: -3.6 });
    hbTex.repeat.set(4, 4); tbox(7, 2.2, 0.15, toon('#ffffff', hbTex), { parent: G, y: 1.22, z: -5.8 }); const hb2 = hbTex.clone(); hb2.needsUpdate = true; hb2.repeat.set(2.5, 3);
    for (const sx of [-1, 1]) tbox(0.15, 1.6, 4.4, toon('#ffffff', hb2), { parent: G, x: sx * 3.5, y: 0.92, z: -3.6 });
    for (const [x, z] of [[-3.5, -5.8], [3.5, -5.8], [-3.5, -1.4], [3.5, -1.4], [0, -5.8]]) { tbox(0.3, 3.4, 0.3, toon('#c8c4bc'), { parent: G, x, y: 1.7, z }); for (const [a, b] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) cyl(0.012, 0.012, 0.5, toon('#7a4a2a'), { parent: G, x: x + a, y: 3.65, z: z + b, cast: false }); }
    tbox(7.3, 0.3, 0.32, toon('#c8c4bc'), { parent: G, y: 3.25, z: -5.8 });
    // bamboo scaffolding
    for (const x of [-2.2, -0.8, 0.6]) for (const z of [-5.3]) cyl(0.04, 0.04, 3.6, toon('#c8a060'), { parent: G, x, y: 1.8, z }); for (const y of [1.2, 2.4]) cyl(0.035, 0.035, 3.0, toon('#b89050'), { parent: G, x: -0.8, y, z: -5.3, rz: Math.PI / 2 });
    tbox(2.8, 0.04, 0.3, toon('#a8743a'), { parent: G, x: -0.8, y: 2.42, z: -5.2 });
    // hollow block stacks + cement bags + sand pile + wheelbarrow + sawhorse
    for (const [x0, z0] of [[-2.4, -0.2], [2.6, 0.4]]) for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) block(G, x0 + c * 0.42 - 0.42, r * 0.2, z0 + (r % 2) * 0.02, 0);
    for (let k = 0; k < 6; k++) { const b = tbox(0.5, 0.14, 0.34, toon('#d8ccb0'), { parent: G, x: 3.6 + (k % 2) * 0.52, y: 0.07 + Math.floor(k / 2) * 0.14, z: -1.0 }); }
    const sand = sph(0.9, toon('#d8c08a'), { parent: G, x: -4.2, y: -0.3, z: -0.6 }); sand.scale.set(1.2, 0.6, 1);
    const wb = group({ parent: G, x: 1.2, z: 1.6, ry: -0.6 }); tbox(0.6, 0.22, 0.42, toon('#2a7a4a'), { parent: wb, y: 0.45 }); cyl(0.12, 0.12, 0.05, toon('#1a1a1e'), { parent: wb, x: 0.4, y: 0.12, rx: Math.PI / 2, ry: Math.PI / 2 }); for (const sz of [-0.15, 0.15]) cyl(0.015, 0.015, 0.8, toon('#5a5a60'), { parent: wb, x: -0.35, y: 0.42, z: sz, rz: 1.2 });
    const sh = group({ parent: G, x: -1.0, z: 1.2 }); tbox(1.3, 0.08, 0.12, toon('#c8a060'), { parent: sh, y: 0.62 }); for (const sx of [-0.55, 0.55]) for (const sz of [-0.12, 0.12]) tbox(0.05, 0.65, 0.05, toon('#a8803a'), { parent: sh, x: sx, y: 0.31, z: sz });
    tbox(1.6, 0.03, 0.22, toon('#d8b070'), { parent: sh, y: 0.68, ry: 0.1 });
    for (const [x, z] of [[-8, -7], [8, -6], [-9, 3], [9, 4]]) { const t = group({ parent: G, x, z }); cyl(0.14, 0.18, 2.4, toon('#6a4a2a'), { parent: t, y: 1.2 }); for (let k = 0; k < 6; k++) sph(0.7, toon('#4f8a4a'), { parent: t, x: Math.cos(k) * 0.5, y: 2.6 + (k % 2) * 0.3, z: Math.sin(k) * 0.5 }); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), new THREE.MeshBasicMaterial({ map: sign('SAFETY FIRST', null, 1.8, 0.5, '#f2c230', '#1a1a1e') })); sg.position.set(-2.6, 1.6, -5.71); G.add(sg); H.texts.push(sg);
  }
  // PAWNSHOP (sanglaan): customer side z > 0, teller behind a grilled glass counter at z -0.4
  { const R = room(root, X.pawn, 5, 4.6, 2.8, T.wall('#e6efe6'), T.tiles(), [5, 5]); H.pawnR = R;
    const ctr = group({ parent: R, z: -0.45 }); tbox(4.9, 1.0, 0.5, toon('#2a6a5a'), { parent: ctr, y: 0.5 }); tbox(4.95, 0.05, 0.56, toon('#e8e2d2'), { parent: ctr, y: 1.02 });
    tbox(4.9, 0.08, 0.08, toon('#c8b070'), { parent: ctr, y: 0.9, z: 0.26 });
    // grille above the counter with two teller windows (openings at x -0.9 and 0.9)
    for (let k = 0; k <= 48; k++) { const x = -2.45 + k * 0.1; if (Math.abs(x + 0.9) < 0.38 || Math.abs(x - 0.9) < 0.38) continue; cyl(0.008, 0.008, 1.1, toon('#c8b070'), { parent: ctr, x, y: 1.6, z: 0.0, cast: false }); }
    for (const y of [1.05, 2.15]) tbox(4.9, 0.05, 0.05, toon('#c8b070'), { parent: ctr, y, z: 0 }); 
    // behind: safe, shelf with boxes, sign
    const sf = group({ parent: R, x: 1.7, z: -1.9 }); tbox(0.7, 1.1, 0.6, toon('#3a3a44'), { parent: sf, y: 0.55 }); cyl(0.1, 0.1, 0.04, toon('#c8b070'), { parent: sf, y: 0.65, z: 0.31, rx: Math.PI / 2 });
    const sh = group({ parent: R, x: -1.4, z: -2.1 }); tbox(1.6, 1.6, 0.3, toon('#8a5a32'), { parent: sh, y: 0.8 }); for (const y of [0.5, 0.95, 1.4]) for (let k = 0; k < 5; k++) tbox(0.16, 0.12, 0.14, toon(['#a01e3a', '#2a4a8a', '#e8c050'][k % 3]), { parent: sh, x: -0.6 + k * 0.3, y, z: 0.1 });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.5), new THREE.MeshBasicMaterial({ map: sign('SANGLAAN', 'PAWNSHOP', 2.2, 0.5, '#2a6a5a', '#f2d870') })); sg.position.set(0, 2.3, -2.22); R.add(sg); H.texts.push(sg);
    const ps = plane(0.5, 0.65, toon('#ffffff', ctex(160, 210, (g, w, h) => { g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a6a5a'; g.fillRect(0, 0, w, 40); g.fillStyle = '#5a5a5a'; for (let y = 60; y < 200; y += 18) g.fillRect(14, y, 60 + (y * 7) % 60, 6); })), { parent: R, x: 2.46, y: 1.6, z: 0.6, ry: -Math.PI / 2 });
    // customer bench + plant
    const bn = group({ parent: R, x: -1.7, z: 1.5 }); tbox(1.2, 0.05, 0.4, toon('#ffffff', T.wood()), { parent: bn, y: 0.45 }); for (const sx of [-0.5, 0.5]) tbox(0.05, 0.45, 0.36, toon('#3a3a3a'), { parent: bn, x: sx, y: 0.22 });
    const pt = group({ parent: R, x: 2.0, z: 1.7 }); cyl(0.16, 0.12, 0.32, toon('#c8b088'), { parent: pt, y: 0.16 }); for (let k = 0; k < 5; k++) sph(0.14, toon('#4f8a4a'), { parent: pt, x: 0.1 * Math.cos(k), y: 0.45 + k * 0.06, z: 0.1 * Math.sin(k) });
    const stl = group({ parent: R, x: 0.9, z: -0.98 }); cyl(0.18, 0.18, 0.05, toon('#2a2a30'), { parent: stl, y: 0.64 }); cyl(0.03, 0.03, 0.62, toon('#8a8a90'), { parent: stl, y: 0.31 }); cyl(0.2, 0.2, 0.03, toon('#5a5a60'), { parent: stl, y: 0.02 });
    for (const x of [-1.2, 1.2]) bulb(R, x, 2.6, 0.4, H, 1.7, '#f6f8ff', 6);
  }
  // RAMIL'S SMALL WORKSHOP (behind the pawnshop): tarp roof, workbench, half-made chairs, plank stack
  { const G = group({ parent: root, x: X.shop });
    const cg = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, ['#a8a090', '#c8c0b0', '#d8c8a0']); }, true); cg.repeat.set(6, 6);
    plane(16, 12, toon('#ffffff', cg), { parent: G, rx: -Math.PI / 2, y: 0.002 });
    tbox(8, 2.8, 0.15, toon('#ffffff', T.wall('#d8ccb0')), { parent: G, y: 1.4, z: -2.6 });
    const tarp = tbox(6, 0.04, 4, toon('#2a6ab8'), { parent: G, y: 2.5, z: -0.8, rx: 0.08 }); for (const x of [-2.9, 2.9]) cyl(0.04, 0.04, 2.5, toon('#8a6a4a'), { parent: G, x, y: 1.25, z: 1.1 });
    const wbn = group({ parent: G, x: 0, z: -1.7 }); tbox(2.2, 0.08, 0.7, toon('#ffffff', T.wood()), { parent: wbn, y: 0.86 }); for (const [a, b] of [[-1, -0.3], [1, -0.3], [-1, 0.3], [1, 0.3]]) tbox(0.08, 0.86, 0.08, toon('#5a3a22'), { parent: wbn, x: a, y: 0.43, z: b });
    const saw = tbox(0.5, 0.02, 0.14, toon('#b8c0c8'), { parent: wbn, x: 0.5, y: 0.91, ry: 0.3 }); tbox(0.12, 0.05, 0.05, toon('#c83a2a'), { parent: wbn, x: 0.22, y: 0.92, z: -0.08, ry: 0.3 });
    const pg = ctex(512, 256, (g, w, h) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a6a44'; for (let y = 10; y < h; y += 20) for (let x = 10; x < w; x += 20) g.fillRect(x, y, 4, 4); g.fillStyle = '#5a5e66'; g.fillRect(40, 40, 18, 150); g.fillRect(28, 40, 42, 24); g.fillStyle = '#b8c0c8'; g.fillRect(120, 60, 130, 34); g.fillStyle = '#f2c230'; g.fillRect(290, 50, 90, 26); g.fillStyle = '#c83a2a'; g.fillRect(420, 40, 20, 120); });
    plane(1.8, 0.9, toon('#ffffff', pg), { parent: G, y: 1.55, z: -2.51 });
    const chair = (x, z, ry, done = true) => { const c = group({ parent: G, x, z, ry }); const m = toon(done ? '#a8743a' : '#d8b880'); tbox(0.44, 0.05, 0.42, m, { parent: c, y: 0.46 }); tbox(0.44, 0.5, 0.05, m, { parent: c, y: 0.72, z: -0.2 }); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) tbox(0.04, 0.46, 0.04, m, { parent: c, x: a, y: 0.23, z: b }); return c; };
    chair(-2.0, -1.2, 0.4); chair(-2.0, 0.3, 0.9, false); chair(2.2, -1.0, -0.5); const tb = group({ parent: G, x: 2.3, z: 0.6 }); tbox(0.9, 0.05, 0.6, toon('#a8743a'), { parent: tb, y: 0.72 }); for (const [a, b] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) tbox(0.05, 0.72, 0.05, toon('#8a5a2a'), { parent: tb, x: a, y: 0.36, z: b });
    for (let k = 0; k < 8; k++) tbox(1.8, 0.05, 0.16, toon(['#d8b880', '#c8a060', '#b88a4a'][k % 3]), { parent: G, x: -3.3, y: 0.03 + k * 0.05, z: -1.6 + (k % 2) * 0.05, ry: Math.PI / 2 });
    for (let k = 0; k < 20; k++) { const d = sph(0.06, toon('#e8d0a0'), { parent: G, x: -0.8 + (k * 0.37) % 1.6, y: -0.03, z: -1.2 + (k * 0.23) % 0.8, cast: false }); d.scale.set(1.5, 0.3, 1); }
    bulb(G, 0, 2.35, -1.0, H, 1.6, '#ffe0b0', 7);
  }
  // RAMIL'S WOODWORKS showroom + office (12 years later)
  { const R = room(root, X.show, 8, 6, 3.2, T.wall('#efe4d0'), T.wood(), [7, 6]); H.showR = R;
    // front wall seen only from inside (normal -z) with the entrance door at x -0.5; daylight street plane outside the door
    { const fw = (w, h, x, y) => { const t = T.wall('#efe4d0'); const m = plane(w, h, toon('#ffffff', t), { parent: R, x, y, z: 2.98, ry: Math.PI }); m.castShadow = false; };
      fw(2.95, 3.2, -2.525, 1.6); fw(3.95, 3.2, 2.025, 1.6); fw(1.1, 1.0, -0.5, 2.7);
      for (const sx of [-1.07, 0.07]) tbox(0.06, 2.2, 0.1, toon('#6a3a1a'), { parent: R, x: sx, y: 1.1, z: 2.95 }); tbox(1.2, 0.08, 0.1, toon('#6a3a1a'), { parent: R, x: -0.5, y: 2.22, z: 2.95 });
      plane(3.2, 3.2, unlit('#cfe2c4'), { parent: R, x: -0.5, y: 1.6, z: 4.2, ry: Math.PI });
      plane(1.2, 1.6, unlit('#9ac8e8'), { parent: R, x: 2.2, y: 1.7, z: 2.97, ry: Math.PI }); }
    for (const x of [-2.6, 2.6]) windowAt(R, x, 1.7, -2.92, 1.8, 1.3, winDay());
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.6), new THREE.MeshBasicMaterial({ map: sign("RAMIL'S WOODWORKS", null, 2.8, 0.6, '#3a2418', '#e8c070') })); sg.position.set(0, 2.45, -2.9); R.add(sg); H.texts.push(sg); H.showSign = sg;
    // display furniture: dining set left, rocking chair + cabinet right
    const dset = group({ parent: R, x: -2.6, z: -1.6 }); tbox(1.4, 0.06, 0.8, toon('#8a4a22'), { parent: dset, y: 0.75 }); for (const [a, b] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) tbox(0.06, 0.74, 0.06, toon('#6a3a1a'), { parent: dset, x: a, y: 0.37, z: b });
    for (const [x, z, ry] of [[-0.4, -0.65, 0], [0.4, -0.65, 0], [-0.4, 0.65, Math.PI], [0.4, 0.65, Math.PI]]) { const c = group({ parent: dset, x, z, ry }); tbox(0.4, 0.05, 0.4, toon('#8a4a22'), { parent: c, y: 0.46 }); tbox(0.4, 0.55, 0.05, toon('#8a4a22'), { parent: c, y: 0.74, z: -0.18 }); for (const [a, b] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) tbox(0.04, 0.46, 0.04, toon('#6a3a1a'), { parent: c, x: a, y: 0.23, z: b }); }
    const cab = group({ parent: R, x: 3.2, z: -2.5 }); tbox(1.2, 1.8, 0.45, toon('#a8643a'), { parent: cab, y: 0.9 }); for (const sx of [-0.3, 0.3]) { tbox(0.56, 1.6, 0.02, toon('#b8743a'), { parent: cab, x: sx, y: 0.95, z: 0.23 }); sph(0.025, toon('#e8c050'), { parent: cab, x: sx * 0.2, y: 0.95, z: 0.26 }); }
    const rk = group({ parent: R, x: 2.9, z: -0.9, ry: -0.6 }); tbox(0.5, 0.05, 0.45, toon('#7a4a2a'), { parent: rk, y: 0.42 }); tbox(0.5, 0.7, 0.05, toon('#7a4a2a'), { parent: rk, y: 0.8, z: -0.22, rx: -0.15 }); for (const sx of [-0.24, 0.24]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.02, 6, 20, 1.6), toon('#5a3418')); r.position.set(sx, 0.5, 0); r.rotation.set(0, Math.PI / 2, -2.4); rk.add(r); }
    // meeting table centre (sitters at z -0.55 facing +z and z 0.55 facing -z); Mila's cashier desk left front
    const mt = group({ parent: R, x: 0, z: 0 }); tbox(1.6, 0.07, 0.9, toon('#6a3a1a'), { parent: mt, y: 0.75 }); for (const [a, b] of [[-0.7, -0.36], [0.7, -0.36], [-0.7, 0.36], [0.7, 0.36]]) tbox(0.07, 0.74, 0.07, toon('#4a2810'), { parent: mt, x: a, y: 0.37, z: b });
    H.showChairs = []; for (const [x, z, ry] of [[0, -0.75, 0], [-0.5, 0.75, Math.PI], [0.5, 0.75, Math.PI]]) { const c = group({ parent: R, x, z, ry }); tbox(0.46, 0.06, 0.44, toon('#8a4a22'), { parent: c, y: 0.46 }); tbox(0.46, 0.62, 0.06, toon('#8a4a22'), { parent: c, y: 0.8, z: -0.2 }); for (const [a, b] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) tbox(0.045, 0.46, 0.045, toon('#6a3a1a'), { parent: c, x: a, y: 0.23, z: b }); H.showChairs.push(c); }
    const pl = plane(0.7, 0.5, toon('#ffffff', ctex(256, 180, (g, w, h) => { g.fillStyle = '#e8eef8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a4a8a'; g.lineWidth = 3; g.strokeRect(20, 20, w - 40, h - 40); g.strokeRect(60, 50, 80, 60); g.strokeRect(150, 50, 60, 90); g.beginPath(); g.moveTo(20, 110); g.lineTo(140, 110); g.stroke(); })), { parent: mt, y: 0.79, rx: -Math.PI / 2, ry: 0.2 }); H.plans = pl;
    const cd = group({ parent: R, x: -2.9, z: 1.2, ry: 0.5 }); tbox(1.3, 0.95, 0.55, toon('#8a4a22'), { parent: cd, y: 0.48 }); tbox(1.35, 0.05, 0.6, toon('#d8b880'), { parent: cd, y: 0.97 }); tbox(0.3, 0.2, 0.25, toon('#2a2a30'), { parent: cd, x: 0.3, y: 1.1 });
    for (const [x, z] of [[-3.6, -2.4], [3.6, 1.6]]) { const pt = group({ parent: R, x, z }); cyl(0.2, 0.15, 0.4, toon('#c8b088'), { parent: pt, y: 0.2 }); for (let k = 0; k < 7; k++) sph(0.18, toon('#4f8a4a'), { parent: pt, x: 0.13 * Math.cos(k), y: 0.55 + k * 0.08, z: 0.13 * Math.sin(k) }); }
    for (const x of [-2, 0, 2]) bulb(R, x, 3.0, 0, H, 1.9, '#fff0d8', 8);
  }
  H.update = (w) => {
    H.rainAt(w.f || 0, w.rain || 0, w.rainX ?? X.street);
    if (H.winHD) { H.winHD.visible = !!w.houseDay; H.winHN.visible = !w.houseDay; }
    const wind = w.wind || 0; H.cloth.forEach((c, i) => { c.rotation.x = -wind * (0.9 + 0.3 * Math.sin((w.f || 0) * 0.5 + i * 1.7)); c.rotation.z = wind * 0.2 * Math.sin((w.f || 0) * 0.37 + i); });
    H.yero.forEach((s, i) => { const y = w.yero && w.yero[i]; s.visible = !!y; if (y) { s.position.set(y[0], y[1], y[2]); s.rotation.set(y[3], y[4], y[5]); } });
    H.rainbow.forEach((m) => { m.material.opacity = 0.55 * (w.rainbow || 0); }); H.sun.visible = (w.rainbow || 0) > 0;
    H.wet.material.opacity = w.rain ? 0.45 : 0.25;
    H.letterRoom.visible = !!w.letter; H.cupDoor.visible = !!w.cupDoor; H.deskCup.visible = !!w.deskCup; H.spill.visible = !!w.spill; H.baonGate.visible = !!w.baonGate; H.coins.visible = !!w.coins; H.pandesal.visible = !!w.bread; H.garRoom.visible = !!w.garland; H.flood.visible = !!w.flood; H.bench.forEach((b, i) => (b.visible = i === (w.bench ?? 0)));
    if (w.trike) { const t = w.trike; H.trike.visible = true; H.trike.position.set(t[0], 0, t[1]); H.trike.rotation.y = (t[2] || 0) * Math.PI / 180; H.trikeL.intensity = t[3] || 0; } else { H.trike.visible = false; H.trikeL.intensity = 0; }
    if (w.cat) { const c = w.cat; H.cat.visible = true; H.cat.position.set(c[0], c[1], c[2]); H.cat.rotation.y = c[3] * Math.PI / 180; H.cat.userData.tail.rotation.z = 0.5 * Math.sin((w.f || 0) * 0.12); H.cat.userData.head.rotation.set(c[4] || 0, c[5] || 0, 0); } else H.cat.visible = false;
    if (H.cart) { for (const [o, v] of [[H.cart, w.cart], [H.cart2, w.cart2]]) { o.visible = !!v; if (v) { o.position.set(v[0], 0, v[1]); o.rotation.y = (v[2] || 0) * Math.PI / 180; if (o.userData.bow) o.userData.bow.visible = !!v[3]; } } }
    if (H.envs) { H.envs.visible = !!w.envs; H.money.visible = !!w.money; H.coinsH.visible = !!w.coinsH; H.tinShelf.visible = !!w.tinShelf; H.tinTable.visible = !!w.tinTable; H.sopas.visible = !!w.sopas; H.bowls.forEach((b) => (b.visible = !!w.sopas)); }
    if (H.jeep) { const j = w.jeep; H.jeep.visible = !!j; if (j) { H.jeep.position.set(j[0], 0, j[1]); H.jeep.rotation.y = (j[2] || 0) * Math.PI / 180; H.jeep.userData.lamp.intensity = j[3] || 0; } }
    if (H.cake) { H.cake.visible = !!w.cake; H.phoneStand.visible = !!w.phoneStand; if (w.phoneStand) H.phoneStand.position.set(...w.phoneStand); }
    if (H.medalWall) { H.medalWall.visible = !!w.medalWall; H.sick.visible = !!w.sick; }
    if (H.fish) { H.fish.visible = w.fish !== false; H.tarps.forEach((t) => (t.visible = !!w.tarps)); H.nbStall.visible = !!w.nbStall; }
    if (H.yardG) { H.banner1.userData.gate = !w.banner2 && !w.noBanner; H.banner2.userData.gate = !!w.banner2; H.school.userData.gate = !!w.school; H.balloons.visible = w.party !== false && !w.banner2; H.party.visible = w.party !== false; H.kakanin.visible = !!w.kakanin; H.schoolSet.visible = !!w.school;
      const t = w.trikeY; H.trikeY.visible = !!t; if (t) { H.trikeY.position.set(t[0], 0, t[1]); H.trikeY.rotation.y = (t[2] || 0) * Math.PI / 180; }
      const m = w.motorY; H.motorY.visible = !!m; if (m) { H.motorY.position.set(m[0], 0, m[1]); H.motorY.rotation.y = (m[2] || 0) * Math.PI / 180; } }

    if (H.salaR) { const n = !!w.night; H.salaWD.visible = !n; H.salaWN.visible = n; H.salaDoorP.rotation.y = -(w.salaDoor || 0) * 1.35; H.cases.visible = !!w.cases; H.loloChair.visible = w.chairSala !== false; H.salaPapers.visible = !!w.papers;
      H.routerL.forEach((l, k) => { l.visible = ((Math.floor((w.f || 0) / (5 + k * 2)) + k) % 3) !== 0; });
      H.chairBroken.visible = !!w.broken; H.chairStudio.visible = !!w.chairStudio; H.sacks.visible = !!w.sacks; }
    if (w.kits) { H.kits.visible = true; H.kits.position.set(...w.kits); } else H.kits.visible = false;
    if (w.motor) { const m = w.motor; H.motor.position.set(m[0], m[1] || 0, m[2]); H.motor.rotation.set(m[4] || 0, (m[3] || 0) * Math.PI / 180, m[5] || 0, 'YXZ'); }

    if (H.boxIn) { const o = w.stairOpen || 0, a = o * 1.7; H.stairDoor.rotation.y = -a; H.stairDoor.position.x = 1.62 - 0.31 + 0.31 * Math.cos(a); H.stairDoor.position.z = 0.43 + 0.31 * Math.sin(a);
      H.boxIn.visible = w.boxIn !== false && o > 0.05; H.stairHole.visible = o > 0.01; H.boxTable.visible = w.boxT === 'open'; H.boxClosedT.visible = w.boxT === 'closed';
      H.dining.visible = !!w.dining; H.dchairs.forEach((c, i) => (c.visible = !!w.dining && i !== 2)); H.breakfast.visible = w.dining === 'bf'; H.sigPaper.visible = w.dining === 'bf'; H.dinner.visible = w.dining === 'dn';
      H.toyBox.visible = !!w.toyBox; H.recL.visible = !!w.rec && Math.floor((w.f || 0) / 15) % 2 === 0; }
    if (H.pickY) { const c = w.pickY; H.pickY.visible = !!c; if (c) { H.pickY.position.set(c[0], 0, c[1]); H.pickY.rotation.y = (c[2] || 0) * Math.PI / 180; } H.motorBow.visible = !!w.motorBow; H.mud.visible = !!w.mud; }
    if (H.storeSign) { H.storeSign.userData.gate = !w.kusina; H.kusinaSign.userData.gate = !!w.kusina; }
    if (H.sablayRoom) H.sablayRoom.visible = !!w.sablayRoom;
    if (H.kimTab) H.kimTab.visible = !!w.kimTab;
    if (H.carY) { const c = w.carY; H.carY.visible = !!c; if (c) { H.carY.position.set(c[0], 0, c[1]); H.carY.rotation.y = (c[2] || 0) * Math.PI / 180; } }
  };
  return H;
};
