// "Ang Sukli ni Rico": 3D sets far apart on x (family house, room, office, resto, graduation hall, wedding reception, bakery). Fronts face +z.
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';
import { buildLu, luUpdate } from './luto_world.js';
import { buildHm, hmUpdate } from './himig_world.js';
import { buildAp, buildAp2, apUpdate } from './ampon_world.js';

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


// ===== "Alas-Nuwebe" props =====
export const mkHandset = (parent, col = '#e8dcc0') => { const p = new THREE.Group(); parent.add(p); const m = toon(col);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.2, 0.04), m); b.castShadow = true; p.add(b);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.035, 14), m); e.position.set(0, s * 0.1, 0.022); e.rotation.x = Math.PI / 2; p.add(e); } p.visible = false; return p; };
export const mkBunny = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#f6eef0'), pk = toon('#f2a0c0');
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), m); b.scale.set(1, 1.15, 0.9); p.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), m); h.position.y = 0.09; p.add(h);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), m); e.scale.set(1, 3.4, 0.8); e.position.set(s * 0.02, 0.16, 0); e.rotation.z = -s * 0.15; p.add(e); const i = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), pk); i.scale.set(1, 3.4, 0.5); i.position.set(s * 0.02, 0.16, 0.011); i.rotation.z = -s * 0.15; p.add(i);
    const ey = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), toon('#1a1a1e')); ey.position.set(s * 0.016, 0.098, 0.04); p.add(ey); }
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), pk); n.position.set(0, 0.085, 0.045); p.add(n); p.visible = false; return p; };
export const mkShoebox = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.2), toon('#b8865a')); b.castShadow = true; p.add(b);
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, 0.21), toon('#8a5a32')); l.position.y = 0.07; p.add(l); const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.212), toon('#f2e6c8')); s.position.y = 0.07; p.add(s); p.visible = false; return p; };
export const mkTape = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.064, 0.012), toon('#2a2a30')); p.add(b);
  const l = new THREE.Mesh(new THREE.PlaneGeometry(0.086, 0.034), toon('#f6eed6')); l.position.set(0, 0.008, 0.0065); p.add(l); const r = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.004, 0.001), toon('#d84a3a')); r.position.set(0, 0.022, 0.007); p.add(r); p.visible = false; return p; };
const tapeMesh = (parent, x, y, z, ry = 0, rx = -Math.PI / 2, c = '#2a2a30') => { const t = group({ parent, x, y, z, ry }); const b = tbox(0.1, 0.012, 0.064, toon(c), { parent: t });
  plane(0.086, 0.034, toon('#f6eed6'), { parent: t, y: 0.0065, z: -0.008, rx }); tbox(0.086, 0.001, 0.004, toon('#d84a3a'), { parent: t, y: 0.0068, z: -0.022 }); return t; };

// ===== "Para sa'yo, Verlyn" props =====
// laptop (opens toward +z: the screen faces the sitter behind it); the screen shows the paused video
export const mkLaptop = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#b8bec8'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.018, 0.24), m); b.castShadow = true; p.add(b);
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.002, 0.12), toon('#2a2a30')); kb.position.set(0, 0.01, 0.03); p.add(kb);
  const lid = new THREE.Group(); lid.position.set(0, 0.009, -0.12); lid.rotation.x = -1.85; p.add(lid); const lb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.24), m); lb.position.z = 0.12; lb.castShadow = true; lid.add(lb);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.2), new THREE.MeshBasicMaterial({ map: ctex(310, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a2a28'); gr.addColorStop(1, '#2a1418'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffc890'; g.beginPath(); g.arc(w * 0.5, h * 0.42, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo(w * 0.47, h * 0.3); g.lineTo(w * 0.56, h * 0.42); g.lineTo(w * 0.47, h * 0.54); g.fill();
    g.fillStyle = '#ff3a5c'; g.fillRect(12, h - 18, (w - 24) * 0.92, 5); g.fillStyle = '#ffffff'; g.font = 'bold 18px Arial'; g.fillText("Para sa'yo, Verlyn", 12, h - 28); }) }));
  sc.position.set(0, -0.007, 0.12); sc.rotation.x = Math.PI / 2; lid.add(sc); p.userData.lid = lid; p.visible = false; return p; };
// milk tea cup with a straw and pearls
export const mkMilkTea = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.16, 16), new THREE.MeshPhongMaterial({ color: '#e8c8a0', transparent: true, opacity: 0.92 })); c.position.y = 0.08; c.castShadow = true; p.add(c);
  const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.035, 0.03, 16), toon('#3a2218')); pr.position.y = 0.02; p.add(pr); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.01, 16), toon('#f2f2ee')); l.position.y = 0.165; p.add(l);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8), toon('#f25a8a')); st.position.set(0.012, 0.21, 0); st.rotation.z = -0.15; p.add(st); p.visible = false; return p; };
export const X = { reg: 2480, room: 0, street: 40, hosp: 80, work: 120, house: 160, hall: 200, roof: 240, resto: 280, office: 320, mall: 360, recep: 400, bakery: 440, school: 480, gate: 520, prin: 560, cls: 600, mkt: 640, yard: 680, dubai: 720, sala: 760, studio: 800, store: 840, muni: 880, shop: 920, brgy: 960, rent: 1000, site: 1040, lorna: 1080, kwarto: 1120, condo: 1160, hk: 1200, talyer: 1240, bundok: 1500, kanto: 1700, pawnI: 1760, garden: 1800, kwarto2: 1840, party: 1880, flash: 1920, church: 1960, port: 2000, cabin: 2040, court: 2080, jhouse: 2120, beach: 2160, gardenR: 2200, apt: 2240, park: 2280, nst: 2320, bahay: 2400, airport: 2440, plaza: 2520, karin: 2560, gym: 2600, bagyo: 2680, cafe: 2760, open: 2900, ihaw: 3000, hotelK: 3060, lako: 3200, pant: 3500, klaba: 3600, kpista: 3660, kkalye: 3720, kopis: 3780, kbus: 3840, kradyo: 3900 };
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
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.13), new THREE.MeshBasicMaterial({ color: '#08090c' })); sc.position.z = 0.007; sc.userData.noND = true; p.add(sc);
  // the back of the phone (what the viewer sees when the screen faces the holder): a camera bump and a logo dot
  const cm = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.03, 0.004), toon('#2a2c34')); cm.position.set(-0.018, 0.05, -0.008); p.add(cm);
  const lg = new THREE.Mesh(new THREE.CircleGeometry(0.008, 16), toon('#5a5c66')); lg.position.set(0, 0, -0.0065); lg.rotation.y = Math.PI; p.add(lg);
  p.userData.screen = sc; return p; };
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

// ---- "Kaya Ko Pa, 'Nak" props ----
// a small portable radio-cassette: body, speaker grille, dial, cassette door, handle, antenna; userData.lit = the small red light
export const mkRadioS = (parent, col = '#c8302a', o = {}) => { const p = new THREE.Group(); parent.add(p); const s = o.s ?? 1; p.scale.setScalar(s);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.1), toon(col)); body.position.y = 0.1; p.add(body);
  for (const sx of [-0.1, 0.1]) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.012, 20), toon('#2a2a30')); gr.rotation.x = Math.PI / 2; gr.position.set(sx, 0.1, 0.052); p.add(gr); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 12), toon('#6a6a72')); c.rotation.x = Math.PI / 2; c.position.set(sx, 0.1, 0.056); p.add(c); }
  const dr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.012), toon('#1a1a1e')); dr.position.set(0, 0.07, 0.054); p.add(dr); const dl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.012), toon('#e8e2c8')); dl.position.set(0, 0.155, 0.054); p.add(dl);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16, Math.PI), toon('#2a2a30')); hd.position.y = 0.2; p.add(hd);
  const an = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.32, 6), toon('#c8ccd2')); an.position.set(0.14, 0.34, 0); an.rotation.z = -0.35; p.add(an);
  const lit = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3a2a' })); lit.position.set(0.13, 0.17, 0.052); p.add(lit); p.userData.lit = lit;
  if (o.tape) for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.104), toon('#d8c8a0')); t.position.set(-0.13 + k * 0.085, 0.03 + (k % 2) * 0.13, 0); t.rotation.z = 0.4 * (k % 2 ? 1 : -1); p.add(t); }
  return p; };
// a pandesal on a little plate with a thin birthday candle; returns the flame (so it can flicker / be hidden)
export const mkPandesalC = (parent, lit = true) => { const p = new THREE.Group(); parent.add(p); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.012, 20), toon('#f4f4f0')); pl.position.y = 0.006; p.add(pl);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), toon('#c8884a')); b.scale.set(1.3, 0.72, 1); b.position.y = 0.04; p.add(b);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.07, 6), toon('#5ab4f0')); c.position.y = 0.1; p.add(c);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd060' })); fl.scale.set(1, 1.8, 1); fl.position.y = 0.145; p.add(fl); fl.visible = lit; fl.userData.noND = true; return fl; };
// a bowl of champorado (dark chocolate rice) with a swirl of milk
export const mkChamp = (parent) => { const p = mkBowl(parent); p.traverse((m) => { if (m.isMesh && m.geometry.type === 'CircleGeometry') m.material = toon('#4a2a1a'); });
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 4, 16), toon('#f2ead6')); sw.rotation.x = Math.PI / 2; sw.position.y = 0.052; p.add(sw); return p; };
// a cassette tape with a handwritten label
export const mkCassette = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.064, 0.014), toon('#1a1a1e')); p.add(b);
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.036, 0.002), toon('#fbf2d8')); l.position.set(0, 0.008, 0.008); p.add(l); for (const sx of [-0.022, 0.022]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 10), toon('#e8e2d2')); r.rotation.x = Math.PI / 2; r.position.set(sx, 0.004, 0.01); p.add(r); } p.visible = false; return p; };
// a small trophy
export const mkTrophy = (parent) => { const p = new THREE.Group(); parent.add(p); const g = toon('#e8b830'); const base = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.08), toon('#5a3a1e')); base.position.y = 0.02; p.add(base);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.08, 8), g); st.position.y = 0.08; p.add(st); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.02, 0.07, 14), g); cup.position.y = 0.155; p.add(cup);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 4, 10), g); h.position.set(s * 0.055, 0.16, 0); p.add(h); } p.visible = false; return p; };
// a bundle of clothes in a basin carried on the hip / head
export const mkLabaBasin = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.16, 20, 1, true), toon('#2a8ad0', null, { side: THREE.DoubleSide })); p.add(b);
  const bo = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.01, 20), toon('#2a8ad0')); bo.position.y = -0.08; p.add(bo);
  ['#e8486a', '#f2c84a', '#fbfbf8', '#3a8a5a', '#5ab4d8'].forEach((c, k) => { const cl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.16), toon(c)); cl.position.set(0.05 * Math.sin(k * 2), 0.0 + k * 0.035, 0.05 * Math.cos(k * 3)); cl.rotation.y = k * 0.7; p.add(cl); }); p.visible = false; return p; };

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
// "Hiniram Ko Lang": half of the grandfather's watch (dial + one strap half), a bicycle wheel, a wrench
export const mkWatchH = (parent, side = 1) => { const p = new THREE.Group(); parent.add(p); const gold = toon('#d8b040', null, { emissive: new THREE.Color('#2a1a00') });
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 8, 20), gold); p.add(r); const face = new THREE.Mesh(new THREE.CircleGeometry(0.021, 20), toon('#fbf8ee')); face.position.z = 0.002; p.add(face);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.016, 0.002), toon('#1a1a1a')); hd.position.set(0, 0.006, 0.004); p.add(hd); const hd2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.002, 0.002), toon('#1a1a1a')); hd2.position.set(0.005, 0, 0.004); p.add(hd2);
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.07, 0.004), toon('#6a3a1e')); st.position.y = -0.055 * side; p.add(st); p.traverse((m) => { if (m.isMesh) m.castShadow = true; }); p.visible = false; return p; };
export const mkWheelP = (parent) => { const p = new THREE.Group(); parent.add(p); const t = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 8, 26), toon('#1a1a1e')); p.add(t);
  for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.5, 0.008), toon('#c8ccd2')); s.rotation.z = k * Math.PI / 6; p.add(s); } p.traverse((m) => { if (m.isMesh) m.castShadow = true; }); p.visible = false; return p; };
export const mkWrench = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#b8bcc4'); const h = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.2, 0.01), m); p.add(h);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.008, 6, 12, Math.PI * 1.5), m); hd.position.y = 0.11; p.add(hd); p.traverse((q) => { if (q.isMesh) q.castShadow = true; }); p.visible = false; return p; };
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
// ===== "Kalawang" vehicles (front +z, ry like the characters) =====
const rustTex = () => ctex(512, 256, (g, w, h) => { g.fillStyle = '#56673a'; g.fillRect(0, 0, w, h); noise(g, w, h, 1800, ['#4a5a32', '#62743f', '#3e4c2a']);
  for (let i = 0; i < 28; i++) { const x = Math.random() * w, y = h * 0.3 + Math.random() * h * 0.7, r = 6 + Math.random() * 24; const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(150,68,24,0.95)'); gr.addColorStop(0.6, 'rgba(172,92,40,0.6)'); gr.addColorStop(1, 'rgba(120,60,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(120,55,20,0.5)'; for (let i = 0; i < 34; i++) g.fillRect(Math.random() * w, h * 0.45 + Math.random() * h * 0.55, 2, 8 + Math.random() * 22); }, true);
const mudBlobs = (p, pts, col = '#5a3e22') => { const m = toon(col), g = new THREE.Group(); p.add(g); for (const [x, y, z, r, sx, sy, sz] of pts) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); g.add(b); } g.visible = false; return g; };
const sideMud = (xs, z0, z1, y0, y1, n, seed = 1) => { const out = []; let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (const x of xs) for (let i = 0; i < n; i++) { const z = z0 + rnd() * (z1 - z0), y = y0 + rnd() ** 1.6 * (y1 - y0), r = 0.05 + rnd() * 0.09; out.push([x, y, z, r, 0.25, 1, 1.4]); } return out; };
const wheel = (p, x, y, z, r, wd, knob = true) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); const tr = new THREE.Mesh(new THREE.CylinderGeometry(r, r, wd, 22), toon('#18181a')); tr.rotation.z = Math.PI / 2; tr.castShadow = true; g.add(tr);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, wd + 0.02, 14), toon('#8a8e94')); hb.rotation.z = Math.PI / 2; g.add(hb); const nut = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, wd + 0.04, 8), toon('#3a3a40')); nut.rotation.z = Math.PI / 2; g.add(nut);
  if (knob) for (let k = 0; k < 14; k++) { const a = k * Math.PI * 2 / 14; const kb = new THREE.Mesh(new THREE.BoxGeometry(wd * 0.9, 0.05, 0.09), toon('#222226')); kb.position.set(0, Math.cos(a) * r, Math.sin(a) * r); kb.rotation.x = -a; g.add(kb); }
  else for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; const sp = new THREE.Mesh(new THREE.BoxGeometry(wd + 0.03, 0.04, r * 0.85), toon('#d8dce2')); sp.position.set(0, Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3); sp.rotation.x = -a; g.add(sp); }
  return g; };
export const mkOwner = (parent) => { const p = new THREE.Group(); parent.add(p); const body = toon('#ffffff', rustTex()), dk = toon('#2e3624'), seat = toon('#4a2e22'), steel = toon('#6e7278'), blk = toon('#1c1c1e');
  const B = (w, h, d, m, x, y, z, o = {}) => tbox(w, h, d, m, { parent: p, x, y, z, ...o });
  B(1.56, 0.08, 3.1, dk, 0, 0.5, -0.15); B(1.56, 0.52, 0.06, body, 0, 0.76, -1.68);
  for (const s of [-1, 1]) { B(0.06, 0.52, 1.4, body, s * 0.78, 0.76, -0.98); B(0.06, 0.16, 0.8, body, s * 0.78, 0.58, 0.12); B(0.32, 0.07, 1.15, body, s * 0.72, 0.93, 1.1); B(0.06, 0.44, 1.05, body, s * 0.6, 0.8, 1.12); B(0.36, 0.05, 0.5, toon('#3a3a3c'), s * 0.86, 0.48, 0.1); }
  B(1.56, 0.56, 0.12, body, 0, 0.79, 0.58); B(1.4, 0.06, 0.24, dk, 0, 1.04, 0.45); B(1.24, 0.5, 0.06, body, 0, 0.8, 1.66);
  for (let k = 0; k < 7; k++) B(0.05, 0.36, 0.02, blk, -0.36 + k * 0.12, 0.8, 1.695);
  for (const s of [-1, 1]) { const hl = cyl(0.1, 0.1, 0.06, unlit('#fff2c8'), { parent: p, x: s * 0.46, y: 0.9, z: 1.7, rx: Math.PI / 2 }); hl.castShadow = false; cyl(0.12, 0.12, 0.04, steel, { parent: p, x: s * 0.46, y: 0.9, z: 1.68, rx: Math.PI / 2 }); }
  // the hood (hinged at the back edge) and the military diesel under it
  const hood = group({ parent: p, y: 1.06, z: 0.62 }); tbox(1.24, 0.05, 1.08, body, { parent: hood, z: 0.54 }); tbox(0.5, 0.02, 0.3, toon('#3a4a28'), { parent: hood, z: 0.6, y: 0.03 });
  tbox(0.8, 0.36, 0.7, toon('#3a3e44'), { parent: p, y: 0.82, z: 1.1 }); tbox(0.64, 0.08, 0.52, toon('#c8302a'), { parent: p, y: 1.03, z: 1.1 }); cyl(0.12, 0.12, 0.12, toon('#b8bcc4'), { parent: p, x: 0.42, y: 0.96, z: 0.86, rx: Math.PI / 2 });
  cyl(0.15, 0.15, 0.1, toon('#2a2a30'), { parent: p, x: -0.36, y: 1.02, z: 0.84 }); for (let k = 0; k < 3; k++) cyl(0.025, 0.025, 0.5, toon('#9aa0a8'), { parent: p, x: 0.2 - k * 0.2, y: 0.98, z: 1.2, rx: Math.PI / 2 });
  // windshield folded down onto the hood (owner-type style): frame + glass
  const ws = group({ parent: p, y: 1.07, z: 0.6, rx: 1.42 }); for (const s of [-1, 1]) tbox(0.05, 0.52, 0.05, steel, { parent: ws, x: s * 0.72, y: 0.26 }); tbox(1.48, 0.05, 0.05, steel, { parent: ws, y: 0.52 });
  const wg = tbox(1.4, 0.46, 0.015, new THREE.MeshPhongMaterial({ color: '#9ab8c8', transparent: true, opacity: 0.35, shininess: 120 }), { parent: ws, y: 0.27 }); wg.userData.noND = true; wg.castShadow = false;
  // seats: driver (left, +x) and passenger, two side benches at the back
  for (const x of [0.36, -0.36]) { B(0.46, 0.1, 0.42, seat, x, 0.8, -0.08); B(0.46, 0.5, 0.08, seat, x, 1.08, -0.33); }
  for (const s of [-1, 1]) B(0.28, 0.08, 1.05, seat, s * 0.6, 0.78, -1.1);
  const sw = group({ parent: p, x: 0.36, y: 1.14, z: 0.3, rx: -0.55 }); const swr = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 26), blk); sw.add(swr); tbox(0.3, 0.02, 0.02, blk, { parent: sw }); cyl(0.02, 0.02, 0.3, blk, { parent: p, x: 0.36, y: 1.05, z: 0.42, rx: -0.9 });
  // spare tyre at the back, the winch bumper Lolo welded
  const sp = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 10, 22), toon('#18181a')); sp.position.set(0, 0.86, -1.8); p.add(sp); cyl(0.2, 0.2, 0.1, steel, { parent: p, y: 0.86, z: -1.79, rx: Math.PI / 2 });
  B(1.72, 0.2, 0.2, toon('#3a3a3e'), 0, 0.5, 1.82); cyl(0.11, 0.11, 0.52, toon('#c8302a'), { parent: p, y: 0.64, z: 1.86, rz: Math.PI / 2 }); cyl(0.115, 0.115, 0.3, toon('#5a5e64'), { parent: p, y: 0.64, z: 1.86, rz: Math.PI / 2 });
  for (const s of [-1, 1]) B(0.06, 0.26, 0.2, toon('#3a3a3e'), s * 0.3, 0.64, 1.86); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 14, Math.PI * 1.4), steel); hk.position.set(0, 0.56, 2.0); p.add(hk);
  const wheels = [[0.8, 1.1], [-0.8, 1.1], [0.8, -1.12], [-0.8, -1.12]].map(([x, z]) => wheel(p, x, 0.4, z, 0.4, 0.3, true));
  const cargo = new THREE.Group(); p.add(cargo); const sm = toon('#e8dcc0'), st = toon('#c83a2a'); for (let i = 0; i < 10; i++) { const x = i % 2 ? 0.2 : -0.2, z = -0.75 - Math.floor(i / 2) % 3 * 0.32, y = 0.64 + (i >= 6 ? 0.22 : 0); const sk = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.3), sm); sk.position.set(x, y, z - (i >= 6 ? 0.1 : 0)); sk.rotation.y = 0.1 * Math.sin(i * 3); cargo.add(sk); const b = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.05, 0.08), st); b.position.set(x, y + 0.02, z - (i >= 6 ? 0.1 : 0)); cargo.add(b); } cargo.visible = false;
  const mud = mudBlobs(p, [...sideMud([0.82, -0.82], -1.65, 1.6, 0.42, 0.95, 18, 3), ...sideMud([1.0, -1.0], -1.3, 1.3, 0.2, 0.75, 8, 7), ...sideMud([0.0], 1.7, 1.72, 0.55, 0.95, 6, 11).map((q) => [q[0] + (q[2] - 1.71) * 60, q[1], 1.71, q[3], 1, 1, 0.25])]);
  const lamp = new THREE.PointLight('#ffe8b0', 0, 14, 1.2); lamp.position.set(0, 1.0, 2.6); p.add(lamp);
  p.userData = { wheels, hood, ws, cargo, mud, lamp, hook: new THREE.Vector3(0, 0.6, 2.0) }; p.visible = false; return p; };
export const mkPickup = (parent) => { const p = new THREE.Group(); parent.add(p); const blk = new THREE.MeshPhongMaterial({ color: '#141418', shininess: 140, specular: '#8a8ea0' }), trim = toon('#c8ccd2'), dk = toon('#26262a');
  const glass = () => { const m = new THREE.MeshPhongMaterial({ color: '#40566a', transparent: true, opacity: 0.3, shininess: 140 }); return m; };
  const B = (w, h, d, m, x, y, z, o = {}) => tbox(w, h, d, m, { parent: p, x, y, z, ...o });
  B(1.86, 0.56, 4.7, blk, 0, 0.72, 0); B(1.8, 0.16, 1.32, blk, 0, 1.07, 1.64); B(1.72, 0.06, 1.24, blk, 0, 2.02, 0.34);
  for (const [x, z] of [[-0.83, -0.25], [0.83, -0.25], [-0.83, 0.94], [0.83, 0.94]]) B(0.07, 0.86, 0.07, blk, x, 1.6, z, { rx: z > 0 ? -0.3 : 0 });
  B(1.7, 1.02, 0.06, blk, 0, 1.51, -0.28); const rw = B(1.2, 0.42, 0.02, glass(), 0, 1.62, -0.245); rw.userData.noND = true;
  const wsg = B(1.62, 0.86, 0.02, glass(), 0, 1.55, 1.05, { rx: -0.3 }); wsg.userData.noND = true; wsg.castShadow = false;
  B(0.06, 0.34, 1.95, blk, 0.9, 1.17, -1.3); B(0.06, 0.34, 1.95, blk, -0.9, 1.17, -1.3); B(1.8, 0.34, 0.06, blk, 0, 1.17, -2.33); B(1.72, 0.04, 1.95, dk, 0, 1.02, -1.3);
  B(1.3, 0.3, 0.05, trim, 0, 0.94, 2.36); for (let k = 0; k < 5; k++) B(1.2, 0.03, 0.02, dk, 0, 0.84 + k * 0.05, 2.39); B(1.9, 0.14, 0.14, trim, 0, 0.5, 2.38); B(1.9, 0.14, 0.12, trim, 0, 0.5, -2.38);
  for (const s of [-1, 1]) { B(0.36, 0.12, 0.08, unlit('#fbf6e0'), s * 0.72, 0.98, 2.36); B(0.2, 0.16, 0.04, unlit('#c81e1e'), s * 0.78, 1.1, -2.35); for (const z of [1.55, -1.5]) B(0.08, 0.1, 1.0, dk, s * 0.95, 1.0, z); B(0.06, 0.06, 1.4, trim, s * 0.95, 0.5, 0.0); }
  for (let k = 0; k < 4; k++) B(0.16, 0.08, 0.08, unlit('#fff6d8'), -0.36 + k * 0.24, 2.08, 0.86);
  B(1.5, 0.1, 0.45, toon('#3a3a40'), 0, 0.86, 0.32); B(1.5, 0.6, 0.08, toon('#3a3a40'), 0, 1.18, 0.06); const sw = group({ parent: p, x: 0.42, y: 1.22, z: 0.74, rx: -0.55 }); sw.add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.02, 8, 26), dk));
  // front doors: hinged at the front edge; side glass rides with the door; a dark hole shows when open
  const doors = [1, -1].map((s) => { const d = group({ parent: p, x: s * 0.94, z: 0.98 }); tbox(0.04, 0.52, 1.18, blk, { parent: d, y: 0.74, z: -0.59 }); const g = tbox(0.02, 0.66, 1.0, glass(), { parent: d, y: 1.53, z: -0.6 }); g.userData.noND = true;
    tbox(0.03, 0.03, 0.14, trim, { parent: d, x: s * 0.02, y: 0.9, z: -0.95 }); const hole = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.95, 1.05), unlit('#141416')); hole.position.set(s * 0.925, 1.2, 0.4); p.add(hole); hole.visible = false; return { d, hole, s }; });
  const wheels = [[0.88, 1.55], [-0.88, 1.55], [0.88, -1.5], [-0.88, -1.5]].map(([x, z]) => wheel(p, x, 0.38, z, 0.38, 0.3, false));
  const stickers = [1, -1].map((s) => { const t = ctex(512, 220, (g, w, h) => { g.clearRect(0, 0, w, h); g.save(); g.transform(1, 0, -0.25, 1, 30, 0); g.font = 'bold 180px Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#c81e1e'; g.strokeText('4X4', w / 2, h / 2 + 8); g.fillStyle = '#fbfbf8'; g.fillText('4X4', w / 2, h / 2 + 8); g.restore(); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.31), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(s * 0.935, 0.84, -0.62); m.rotation.y = s * Math.PI / 2; p.add(m); return m; });
  const cargo = new THREE.Group(); p.add(cargo); const sm = toon('#e8dcc0'), st = toon('#2a6ab0'); for (let i = 0; i < 10; i++) { const x = -0.55 + (i % 3) * 0.55, z = -0.7 - Math.floor(i / 3) % 3 * 0.45, y = 1.15 + (i >= 9 ? 0.2 : 0); const sk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.36), sm); sk.position.set(x, y, z); sk.rotation.y = 0.12 * Math.sin(i * 5); cargo.add(sk); const b = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.05, 0.1), st); b.position.set(x, y + 0.02, z); cargo.add(b); } cargo.visible = false;
  const mud = mudBlobs(p, [...sideMud([0.95, -0.95], -2.3, 2.3, 0.42, 1.05, 30, 5).filter((q) => !(q[2] > -1.1 && q[2] < -0.1 && q[1] > 0.6)), ...sideMud([1.05, -1.05], -1.9, 1.9, 0.15, 0.7, 10, 9), ...Array.from({ length: 12 }, (_, i) => [-0.8 + (i % 6) * 0.32, 1.155, 1.25 + Math.floor(i / 6) * 0.55 + 0.1 * Math.sin(i * 7), 0.07 + 0.03 * (i % 3), 1.3, 0.25, 1])]);
  const lamp = new THREE.PointLight('#fff2d0', 0, 14, 1.2); lamp.position.set(0, 1.0, 3.0); p.add(lamp);
  p.userData = { wheels, doors, stickers, cargo, mud, lamp, hook: new THREE.Vector3(0, 0.5, 2.48) }; p.visible = false; return p; };
export const mkCane = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#7a7e86'); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 8), m); s.position.y = -0.45; p.add(s);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 14, Math.PI), m); h.position.set(0.05, 0, 0); p.add(h); for (let k = 0; k < 4; k++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 6, 12), toon('#5a5e66')); w.rotation.x = Math.PI / 2; w.position.y = -0.2 - k * 0.18; p.add(w); } return p; };
export const mkFishball = (parent) => { const p = new THREE.Group(); parent.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.26, 6), toon('#e8d8a8')); s.position.y = 0.05; p.add(s);
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), toon('#e0a050')); b.position.y = 0.1 + k * 0.045; p.add(b); } return p; };
export const mkUmbrellaY = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.26, 12, 1, true), toon('#f2c230', null, { side: THREE.DoubleSide })); c.position.y = 0.72; c.castShadow = true; p.add(c);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.85, 6), toon('#3a3a40')); s.position.y = 0.4; p.add(s); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12, Math.PI), toon('#3a2a1e')); hd.rotation.z = Math.PI; p.add(hd); return p; };
export const mkSackP = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.3), toon('#e8dcc0')); p.add(b); const st = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.05, 0.08), toon('#c83a2a')); st.position.y = 0.02; p.add(st); return p; };
// ===== "Hindi Ko Siya Anak" props =====
export const mkToyJeep = (parent) => { const p = new THREE.Group(); parent.add(p); const r = toon('#d8202a'), s = toon('#c8ccd0'), b = toon('#1a1a1e');
  const bd = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.08), r); bd.position.y = 0.04; p.add(bd); const tp = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.08), r); tp.position.set(-0.02, 0.08, 0); p.add(tp);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 0.07), s); hd.position.set(0.08, 0.05, 0); p.add(hd);
  for (const x of [-0.05, 0.05]) for (const z of [-0.04, 0.04]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 12), b); w.rotation.x = Math.PI / 2; w.position.set(x, 0.018, z); p.add(w); } return p; };
export const mkBottle = (parent) => { const p = new THREE.Group(); parent.add(p); const g = new THREE.MeshPhongMaterial({ color: '#4a2a10', transparent: true, opacity: 0.9, shininess: 90 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 14), g); b.position.y = 0.08; p.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.08, 12), g); n.position.y = 0.2; p.add(n);
  const l = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.06, 14), toon('#f2e6b0')); l.position.y = 0.08; p.add(l); return p; };
export const mkCone = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 12), toon('#d8a050')); c.rotation.x = Math.PI; c.position.y = 0.06; p.add(c);
  ['#f6eedc', '#8a4a2a', '#f2a0b8'].forEach((col, k) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), toon(col)); s.position.set(0, 0.13 + k * 0.045, 0); p.add(s); }); return p; };
export const mkDoll = (parent) => { const p = new THREE.Group(); parent.add(p); const d = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 12), toon('#f2a0c0')); d.position.y = 0.06; p.add(d);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), toon('#f2d0b0')); h.position.y = 0.15; p.add(h); const hr = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), toon('#f2c84a')); hr.position.y = 0.155; p.add(hr); return p; };
export const mkShopBag = (parent, col = '#e8508a') => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.1), toon(col)); b.position.y = -0.15; p.add(b);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 16, Math.PI), toon('#2a2a30')); h.position.y = -0.02; p.add(h); const w = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.102), toon('#fbfbf8')); w.position.y = -0.12; p.add(w); return p; };
const drawKid = (g, w, h) => { g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.lineWidth = 6;
  const fig = (x, y, s, col, head = '#f2c8a0') => { g.strokeStyle = col; g.fillStyle = head; g.beginPath(); g.arc(x, y, 18 * s, 0, 7); g.fill(); g.strokeStyle = '#3a2a20'; g.stroke(); g.strokeStyle = col; g.beginPath(); g.moveTo(x, y + 18 * s); g.lineTo(x, y + 80 * s); g.moveTo(x - 30 * s, y + 40 * s); g.lineTo(x + 30 * s, y + 40 * s); g.moveTo(x, y + 80 * s); g.lineTo(x - 20 * s, y + 120 * s); g.moveTo(x, y + 80 * s); g.lineTo(x + 20 * s, y + 120 * s); g.stroke(); };
  fig(w * 0.3, h * 0.35, 1.2, '#1f3f9a'); g.fillStyle = '#2a2a2a'; for (const dx of [-36, 36]) { g.beginPath(); g.arc(w * 0.3 + dx, h * 0.35 + 48, 9, 0, 7); g.fill(); }
  fig(w * 0.52, h * 0.52, 0.8, '#b89ad8'); g.strokeStyle = '#d8202a'; g.beginPath(); g.moveTo(w * 0.52 - 14, h * 0.52 - 6); g.lineTo(w * 0.52 - 22, h * 0.52 + 14); g.stroke();
  fig(w * 0.75, h * 0.38, 1.0, '#3a9a5a'); g.strokeStyle = '#8a8a90'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.75 + 30, h * 0.38 + 40); g.lineTo(w * 0.75 + 50, h * 0.38 - 10); g.stroke(); g.beginPath(); g.arc(w * 0.75 + 52, h * 0.38 - 16, 9, 0, 7); g.stroke();
  g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.88, h * 0.1, 22, 0, 7); g.fill(); g.fillStyle = '#d8304a'; for (const x of [w * 0.15, w * 0.63]) { g.beginPath(); g.arc(x - 8, h * 0.12, 9, 0, 7); g.arc(x + 8, h * 0.12, 9, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 17, h * 0.13); g.lineTo(x, h * 0.2); g.lineTo(x + 17, h * 0.13); g.fill(); } };
export const mkDrawing = (parent) => { const p = new THREE.Group(); parent.add(p); const c = document.createElement('canvas'); c.width = 300; c.height = 220; drawKid(c.getContext('2d'), 300, 220); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.25), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.add(m); return p; };
export const mkCardF = (parent) => { const p = new THREE.Group(); parent.add(p); const c = document.createElement('canvas'); c.width = 200; c.height = 260; const g = c.getContext('2d'); g.fillStyle = '#ffe8a0'; g.fillRect(0, 0, 200, 260); g.fillStyle = '#d8304a'; g.beginPath(); g.arc(80, 90, 30, 0, 7); g.arc(120, 90, 30, 0, 7); g.fill(); g.beginPath(); g.moveTo(52, 100); g.lineTo(100, 170); g.lineTo(148, 100); g.fill(); g.strokeStyle = '#2a6ab0'; g.lineWidth = 5; g.strokeRect(10, 10, 180, 240);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.21), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.add(m); return p; };
export const mkGoldBag = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.07), toon('#d8b040', null, { emissive: new THREE.Color('#2a2000') })); b.position.y = -0.12; p.add(b);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 16, Math.PI), toon('#b89030')); h.position.y = -0.045; p.add(h); return p; };
export const mkMilk = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.13, 14), new THREE.MeshPhongMaterial({ color: '#fbfbf6', transparent: true, opacity: 0.92 })); b.position.y = 0.065; p.add(b);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 14), toon('#7ab0e8')); c.position.y = 0.135; p.add(c); const n = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.035, 10), toon('#e8c890')); n.position.y = 0.16; p.add(n); return p; };
export const mkBimpo = (parent) => { const p = new THREE.Group(); parent.add(p); const t = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.08), toon('#f2f6fb')); p.add(t); return p; };
export const mkDnaEnv = (parent) => { const p = new THREE.Group(); parent.add(p); const e = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.006), toon('#f2ead2')); p.add(e); const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.007), toon('#2a6ab0')); s.position.set(-0.06, 0.05, 0); p.add(s);
  const pp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.004), toon('#fbfbf8')); pp.position.set(0.02, 0.1, -0.004); p.add(pp); return p; };
// ===== "Sinangla Ko ang Singsing" props =====
// Nanay's ring: thin gold band, a small pearl on top (held in fingers / on the finger)
export const mkRingS = (parent) => { const p = new THREE.Group(); parent.add(p); const r = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0035, 8, 20), toon('#e8c040')); p.add(r); const pr = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 10), toon('#fbf6ee')); pr.position.y = 0.017; p.add(pr); p.visible = false; return p; };
// the ring dropped on the party floor (bigger stone)
export const mkRingD = (parent) => { const p = new THREE.Group(); parent.add(p); const r = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 8, 20), toon('#e8e8f0')); r.rotation.x = Math.PI / 2; p.add(r); const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.012), new THREE.MeshPhongMaterial({ color: '#e8f6ff', shininess: 150, emissive: '#6a8aa0' })); st.position.set(0.02, 0.01, 0); p.add(st); return p; };
// the red ring box, open, a big sparkling stone
export const mkRingBox = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#c8182a'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.06), m); p.add(b);
  const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.03); p.add(lid); const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.06), m); l.position.set(0, 0.03, 0); l.rotation.x = 0; lid.add(l); lid.rotation.x = -1.7;
  const cu = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.006, 0.05), toon('#f6f0f0')); cu.position.y = 0.021; p.add(cu);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 8, 20), toon('#e8e8f0')); r.position.set(0, 0.034, 0); p.add(r); const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.011), new THREE.MeshPhongMaterial({ color: '#f2fbff', shininess: 160, emissive: '#8ab0d0' })); st.position.set(0, 0.05, 0); p.add(st); p.userData.stone = st; p.visible = false; return p; };
// the pink pawn ticket
export const mkTicket = (parent) => { const p = new THREE.Group(); parent.add(p); const c = document.createElement('canvas'); c.width = 100; c.height = 150; const g = c.getContext('2d'); g.fillStyle = '#f6b8cc'; g.fillRect(0, 0, 100, 150); g.fillStyle = '#a8285a'; g.fillRect(0, 0, 100, 24); g.fillStyle = '#5a2a3a'; for (let y = 36; y < 140; y += 16) g.fillRect(10, y, 40 + (y * 7) % 40, 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.002), [toon('#f6b8cc'), toon('#f6b8cc'), toon('#f6b8cc'), toon('#f6b8cc'), toon('#ffffff', t), toon('#f6b8cc')]); p.add(m); p.visible = false; return p; };
// plastic bag (supot) with fruit + kakanin
export const mkSupotS = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), toon('#f2e4f0')); b.scale.set(1, 1.05, 0.7); b.position.y = -0.13; p.add(b); const k = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 10), toon('#f2e4f0')); k.position.y = -0.02; p.add(k);
  for (const [x, z, c] of [[-0.04, 0.02, '#f2a030'], [0.04, 0.03, '#e8402a']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), toon(c)); f.position.set(x, -0.05, z + 0.05); p.add(f); }
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 12, Math.PI), toon('#fbfbf8')); h.position.set(s * 0.04, -0.02, 0); p.add(h); } p.visible = false; return p; };
// watering can (spout toward +z)
export const mkCanS = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#2a9a7a'); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 16), m); b.position.set(0, -0.14, 0); p.add(b);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.26, 8), m); sp.position.set(0, -0.12, 0.15); sp.rotation.x = 1.0; p.add(sp); const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.03, 10), toon('#c8c8c0')); rose.position.set(0, -0.03, 0.26); rose.rotation.x = 1.0; p.add(rose);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 14, Math.PI), m); h.rotation.y = Math.PI / 2; h.position.y = -0.03; p.add(h); p.visible = false; return p; };
// cash in a brown envelope
export const mkCash = (parent) => { const p = new THREE.Group(); parent.add(p); const e = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.02), toon('#c8a46a')); p.add(e); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 0.004), toon(k % 2 ? '#d8a040' : '#3a8a5a')); b.position.set(-0.01 + k * 0.01, 0.05 + k * 0.004, 0.006 - k * 0.004); p.add(b); } p.visible = false; return p; };
// the small green box (the ring returned)
export const mkGBox = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 0.07), toon('#1f5a4a')); p.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.02, 0.072), toon('#2a7a64')); l.position.y = 0.03; p.add(l); const bw = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.006, 0.012), toon('#e8c040')); bw.position.y = 0.041; p.add(bw); p.visible = false; return p; };

// ===== "Sa Akin Nagtagal" props =====
export const mkBouquet = (parent) => { const p = new THREE.Group(); parent.add(p); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.015, 0.2, 10), toon('#4a7a3a')); st.position.y = -0.08; p.add(st); const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.05, 10), toon('#f2e6c8')); rb.position.y = -0.05; p.add(rb);
  for (let k = 0; k < 11; k++) { const a = k * 0.9, r = k ? 0.05 + 0.015 * (k % 2) : 0; const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), toon(['#fbfbf8', '#f2b8c6', '#fbf2e0', '#e86a8a'][k % 4])); f.position.set(Math.cos(a) * r, 0.05 + (k ? 0 : 0.02), Math.sin(a) * r); p.add(f); }
  for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), toon('#3f7a3a')); l.position.set(Math.cos(k * 1.25) * 0.085, 0.02, Math.sin(k * 1.25) * 0.085); l.scale.set(1.4, 0.5, 1); p.add(l); } p.visible = false; return p; };
export const mkFlute = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.004, 0.09, 12), new THREE.MeshPhongMaterial({ color: '#f2d890', transparent: true, opacity: 0.8 })); b.position.y = 0.1; p.add(b);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.07, 6), toon('#e8e8e8')); s.position.y = 0.03; p.add(s); p.visible = false; return p; };
export const mkDuffel = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.48, 14), toon('#2a3a5a')); b.rotation.z = Math.PI / 2; b.position.y = -0.22; p.add(b);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 12, Math.PI), toon('#1a1a1e')); h.position.y = -0.1; p.add(h); p.visible = false; return p; };
export const mkBall = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 14), toon('#e8702a')); p.add(b); const l = new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.004, 4, 24), toon('#2a1a14')); p.add(l); const l2 = l.clone(); l2.rotation.y = Math.PI / 2; p.add(l2); p.visible = false; return p; };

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
    H.rainAt = (f, on, cx = 0, cz = 0) => { rain.visible = on > 0; if (!on) return; rain.material.opacity = 0.8 * on; for (let i = 0; i < N; i++) { const [x, y0, z] = seeds[i]; const y = ((y0 - f * 0.42) % 9 + 9) % 9; pos.set([cx + x - 0.03, y, cz + z, cx + x, y + 0.45, cz + z], i * 6); } rg.attributes.position.needsUpdate = true; };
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
    H.hospCur = cur; H.hospDrip = sph(0.012, new THREE.MeshPhongMaterial({ color: '#dff0ff', transparent: true, opacity: 0.85 }), { parent: iv, x: 0.08, y: 1.6, cast: false });
    { const mon = group({ parent: R, x: 0.95, y: 2.1, z: -1.74 }); tbox(0.5, 0.34, 0.06, toon('#3a4048'), { parent: mon }); tbox(0.44, 0.28, 0.01, unlit('#0a1a14'), { parent: mon, z: 0.032 });
      H.hospBeat = []; for (let k = 0; k < 22; k++) { const d = tbox(0.016, 0.016, 0.004, unlit('#4af08a'), { parent: mon, x: -0.2 + k * 0.019, z: 0.04, cast: false }); H.hospBeat.push(d); } }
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
    const chair = group({ parent: R, x: 0.75, z: 0.9, ry: 0.58 }); H.hChair = chair; tbox(0.42, 0.04, 0.42, toon('#8a5a32'), { parent: chair, y: 0.44 }); tbox(0.42, 0.5, 0.04, toon('#8a5a32'), { parent: chair, y: 0.7, z: 0.2 }); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(0.02, 0.02, 0.44, toon('#5a3a1e'), { parent: chair, x: a, z: b, y: 0.22 });
    bulb(R, 0, 2.6, 0, H, 2.2, '#ffd59a', 7);
    // --- Lia & Tatay Berto's house dressing: front door (right wall), bedroom curtain + shelf (left wall), parol, lights, sopas
    const fd = group({ parent: R, x: 2.12, z: 0.75 }); tbox(0.06, 2.0, 0.9, toon('#ffffff', T.wood()), { parent: fd, y: 1.0 }); sph(0.03, toon('#e8c84a'), { parent: fd, x: -0.05, y: 1.0, z: -0.35 }); tbox(0.08, 0.08, 1.0, toon('#5a3a1e'), { parent: fd, y: 2.04 });
    const cu = ctex(128, 256, (g, w, h) => { g.fillStyle = '#d8b04a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#c8503a' : '#f6f0d8'; g.beginPath(); g.arc((i * 37) % w, (i * 53) % h, 6, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 4, h); });
    tbox(0.04, 2.0, 0.9, toon('#1a1414'), { parent: R, x: -2.14, y: 1.0, z: -0.85 }); H.houseCur = plane(0.9, 1.9, toon('#ffffff', cu, { side: THREE.DoubleSide }), { parent: R, x: -2.1, y: 1.03, z: -0.85, ry: Math.PI / 2 }); cyl(0.015, 0.015, 1.0, toon('#5a3a1e'), { parent: R, x: -2.1, y: 2.0, z: -0.85, rx: Math.PI / 2 });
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
    for (let k = 0; k < 4; k++) { const top = (k + 1) * 0.255; tbox(1.1, top, 0.32, toon('#7a5030'), { parent: G, x: -2.05, y: top / 2, z: -5.0 + (3 - k + 0.5) * 0.32 }); tbox(1.12, 0.025, 0.33, toon('#6a2a2a'), { parent: G, x: -2.05, y: top + 0.012, z: -5.0 + (3 - k + 0.5) * 0.32 }); }
    const pod = group({ parent: G, x: 0, z: -5.6 }); H.podium = pod; tbox(0.8, 1.15, 0.5, toon('#5a3a1e'), { parent: pod, y: 1.0 + 0.575 }); cyl(0.008, 0.008, 0.35, toon('#2a2a2a'), { parent: pod, y: 2.3, z: 0.15, rx: 0.4 }); sph(0.035, toon('#2a2a2a'), { parent: pod, y: 2.46, z: 0.23 });
    for (const x of [-4.4, -3.4, 3.4]) { const fp = group({ parent: G, x, z: -5.4 }); cyl(0.2, 0.16, 0.4, toon('#c8b088'), { parent: fp, y: 1.2 }); for (let k = 0; k < 7; k++) sph(0.12, toon(k % 2 ? '#f2f2f2' : '#3f8a3a'), { parent: fp, x: 0.15 * Math.cos(k), y: 1.5 + 0.1 * (k % 3), z: 0.15 * Math.sin(k) }); }
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 1.3), new THREE.MeshBasicMaterial({ map: sign('MALIGAYANG PAGTATAPOS!', null, 7.0, 1.3, '#f4e8c8', '#8a2a3a'), fog: false }));
    ban.position.set(0, 4.3, -8.3); G.add(ban); H.texts.push(ban); H.gradBan = ban;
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
    const arch = group({ parent: G, z: -5.7, y: 0.3 }); H.recArch = arch; for (let k = 0; k <= 24; k++) { const a = Math.PI * k / 24; sph(0.18 + 0.04 * (k % 3), toon(['#f6f2f0', '#f2b8c6', '#ffffff', '#e8e0a8'][k % 4]), { parent: arch, x: Math.cos(a) * 1.6, y: Math.sin(a) * 2.4, cast: false }); }
    for (let k = 0; k < 10; k++) sph(0.12, toon(k % 2 ? '#f2b8c6' : '#ffffff'), { parent: pt, x: -0.5 + k * 0.11, y: 0.82, z: 0.2, cast: false });
    const cake = group({ parent: G, x: 2.2, z: -4.2, y: 0.3 }); H.recCake = cake; cyl(0.3, 0.3, 0.7, toon('#f4efe6'), { parent: cake, y: 0.35 }); for (const [r, y] of [[0.26, 0.82], [0.2, 1.06], [0.14, 1.26]]) { cyl(r, r, 0.22, toon('#fbf8f2'), { parent: cake, y }); cyl(r + 0.01, r + 0.01, 0.03, toon('#f2b8c6'), { parent: cake, y: y - 0.1 }); }
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.75), new THREE.MeshBasicMaterial({ map: sign('KATE & MIKE', null, 3.6, 0.75, '#fbf6ec', '#b0805a'), fog: false })); ban.position.set(0, 4.0, -6.3); G.add(ban); H.texts.push(ban); H.recBan = ban;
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
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.6), new THREE.MeshBasicMaterial({ map: sign('PANADERYA NI RINA', null, 3.0, 0.6, '#c84a2a', '#fff4dc') })); sg.position.set(0, 2.55, -1.95); R.add(sg); H.texts.push(sg); H.bkOld = sg; H.bakeR = R;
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
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.55), new THREE.MeshBasicMaterial({ map: sign('SAN ISIDRO COLLEGE', null, 3.2, 0.55, '#1f3f7a', '#f2d24a') })); sg.position.set(0, 2.45, -10.9); G.add(sg); H.texts.push(sg);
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
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.44), new THREE.MeshBasicMaterial({ map: sign('SAN ISIDRO HIGH SCHOOL', null, 4.6, 0.44, '#1f3f7a', '#f2d24a') })); sg.position.set(0, 3.45, -0.78); G.add(sg); H.texts.push(sg); H.gateOldSign = sg;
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
    const lp = group({ parent: G, x: -2.9, z: 1.3 }); cyl(0.05, 0.06, 3.4, toon('#2a2a30'), { parent: lp, y: 1.7 }); bulb(lp, 0.3, 3.4, 0, H, 3.2, '#ffd9a0', 9);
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
    const bb = ctex(1024, 400, (g, w, h) => { g.fillStyle = '#2f5a42'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 60, 3); g.fillStyle = '#f6f6ee'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'GRADE 12 - STEM', w / 2, h * 0.32, w * 0.8, 110); g.font = '44px LG'; fitText(g, 'Kaya natin \'to, Batch 2026!', w / 2, h * 0.72, w * 0.78, 48); });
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
    { const cf = group({ parent: R, x: 0, y: 2.95, z: 0.6 }); cyl(0.02, 0.02, 0.2, toon('#d8d8d0'), { parent: cf, y: -0.05 }); cyl(0.1, 0.1, 0.08, toon('#e8e8e0'), { parent: cf, y: -0.18 });
      H.clsFan = group({ parent: cf, y: -0.2 }); for (let k = 0; k < 3; k++) { const b = tbox(0.62, 0.012, 0.12, toon('#f2f2ea'), { parent: H.clsFan, x: 0.36 * Math.cos(k * 2.094), z: 0.36 * Math.sin(k * 2.094), cast: false }); b.rotation.y = -k * 2.094; } }
    bulb(R, -1.2, 2.85, -0.3, H, 1.4, '#f6f2e6', 7);
    bulb(R, 1.2, 2.85, 1.0, H, 1.4, '#f6f2e6', 7);
    // back wall (+z) with a door and a bulletin board, so the room is closed behind the students
    tbox(6.4, 3.0, 0.15, toon('#ffffff', T.wall('#f2ead0')), { parent: R, y: 1.5, z: 2.8, tm: 2 }); tbox(6.4, 1.0, 0.02, toon('#a8c8a0'), { parent: R, y: 0.5, z: 2.71, cast: false });
    tbox(0.95, 2.1, 0.06, toon('#7a4e2a'), { parent: R, x: 2.4, y: 1.05, z: 2.72 }); tbox(1.8, 1.0, 0.04, toon('#b8844a'), { parent: R, x: -1.2, y: 1.7, z: 2.72 });
    for (const [x, y, c] of [[-1.65, 1.85, '#f6f2e6'], [-1.2, 1.6, '#f2d24a'], [-0.75, 1.85, '#a8d0f0'], [-1.45, 1.45, '#f6b8c8']]) tbox(0.32, 0.26, 0.01, toon(c), { parent: R, x, y, z: 2.695, cast: false });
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
    const fsg = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.4), new THREE.MeshBasicMaterial({ map: sign('ISDA NI MANG RUBEN', null, 1.8, 0.4, '#f6f2e4', '#1f5a8a') })); fsg.position.set(0, 2.55, -0.05); fs.add(fsg); H.texts.push(fsg);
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
    // the couple photo above the sofa (Daniel in blue, Bea in pink)
    photo(R, -0.95, 1.9, -2.4, (g, w, h) => { g.fillStyle = '#f6e8ee'; g.fillRect(0, 0, w, h); for (const [x, c] of [[58, '#2a5aa8'], [102, '#e86a9a']]) { g.fillStyle = c; g.fillRect(x - 26, 130, 52, 90); g.fillStyle = '#c08a5e'; g.beginPath(); g.arc(x, 100, 26, 0, 7); g.fill(); g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(x, 92, 27, Math.PI, 0); g.fill(); } g.fillStyle = '#e8384a'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('♥', 80, 54); return;  g.fillStyle = '#d8cfb8'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a6a60'; g.fillRect(30, 130, 100, 80); g.fillStyle = '#a8724a'; g.beginPath(); g.arc(80, 88, 34, 0, 7); g.fill(); g.fillStyle = '#e4e0da'; g.beginPath(); g.arc(80, 74, 35, Math.PI, 0); g.fill();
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
    H.camHand = group({ parent: R });
    // Ep3: flat TV on the back wall above the router cabinet (Migo plugs the action cam in)
    { const tv = group({ parent: R, x: 0.4, y: 1.38, z: -2.4 }); tbox(0.96, 0.56, 0.04, toon('#17181c'), { parent: tv });
      H.tvOff = plane(0.9, 0.5, toon('#22252c'), { parent: tv, z: 0.022 });
      const img = ctex(512, 288, (g, w, h) => { g.fillStyle = '#2a2030'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe2b0'; g.beginPath(); g.arc(w * 0.5, 30, 14, 0, 7); g.fill(); g.fillStyle = '#8a5a2e'; g.fillRect(40, 190, w - 80, 20); g.fillRect(70, 210, 14, 78); g.fillRect(w - 84, 210, 14, 78);
        g.fillStyle = '#1f8a5a'; g.beginPath(); g.ellipse(170, 170, 52, 70, 0, 0, 7); g.fill(); g.fillStyle = '#c08a60'; g.beginPath(); g.arc(170, 86, 40, 0, 7); g.fill(); g.fillStyle = '#3a2a26'; g.beginPath(); g.arc(170, 74, 42, Math.PI, 0); g.fill();
        g.fillStyle = '#7a7f88'; g.beginPath(); g.ellipse(340, 175, 50, 66, 0, 0, 7); g.fill(); g.fillStyle = '#b8804e'; g.beginPath(); g.arc(340, 96, 38, 0, 7); g.fill(); g.fillStyle = '#16121a'; g.beginPath(); g.arc(340, 84, 40, Math.PI, 0); g.fill();
        g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(30, 28, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 24px Arial'; g.fillText('REC', 48, 37); g.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); });
      H.tvOn = plane(0.9, 0.5, unlit('#ffffff', img), { parent: tv, z: 0.024 }); H.tvOn.userData.noND = true; H.tvOn.visible = false;
      H.tvCable = cyl(0.008, 0.008, 0.9, toon('#1a1a1e'), { parent: R, x: 0.62, y: 1.0, z: -2.33 }); H.tvCable.visible = false; }
    // Ep3: the agent's little notebook under the coffee table
    H.nbFloor = group({ parent: R, x: -0.52, y: 0.012, z: -0.66, ry: 0.5 }); tbox(0.11, 0.02, 0.15, toon('#7a1e2a'), { parent: H.nbFloor }); tbox(0.1, 0.021, 0.14, toon('#f6f0e0'), { parent: H.nbFloor, x: 0.006 }); H.nbFloor.visible = false;
    // Ep3: the Deed of Sale + Joy's fresh signature on the coffee table
    H.deedCT = group({ parent: R, x: -0.95, y: 0.43, z: -0.5 }); { const dT = ctex(256, 340, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a30'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('DEED OF SALE', w / 2, 36); g.fillStyle = '#9a9a9a'; for (let y = 60; y < 260; y += 16) g.fillRect(24, y, w - 48 - (y % 3) * 20, 5);
        g.strokeStyle = '#1a2a6a'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 40; k++) g.lineTo(60 + k * 3.6, 300 - 12 * Math.sin(k * 0.55) + (k % 3) * 1.6); g.stroke(); g.strokeStyle = '#c8302a'; g.lineWidth = 3; g.beginPath(); g.arc(200, 296, 22, 0, 7); g.stroke(); });
      plane(0.22, 0.29, toon('#ffffff', dT), { parent: H.deedCT, rx: -Math.PI / 2, x: -0.18, ry: 0.1 }); }
    H.sigCT = group({ parent: R, x: -0.95, y: 0.432, z: -0.5 }); { const sT = ctex(256, 340, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a2a6a'; g.lineWidth = 4; g.beginPath(); for (let k = 0; k <= 40; k++) g.lineTo(60 + k * 3.6, 300 - 14 * Math.sin(k * 0.55)); g.stroke(); });
      plane(0.22, 0.29, toon('#ffffff', sT), { parent: H.sigCT, rx: -Math.PI / 2, x: 0.12, ry: -0.08 }); const pen = cyl(0.006, 0.006, 0.14, toon('#1a2a6a'), { parent: H.sigCT, x: 0.28, y: 0.008, z: 0.05 }); pen.rotation.set(Math.PI / 2, 0, 0.6); } H.sigCT.visible = false; H.deedCT.visible = false; }
  // the rice & load store (Aling Nena) — street side, front faces +z
  { const G = group({ parent: root, x: X.store }); const conc = T.asphalt(); conc.repeat.set(6, 4); plane(30, 16, toon('#ffffff', conc), { parent: G, rx: -Math.PI / 2, z: 3 });
    const sw = T.tiles(); sw.repeat.set(12, 1); tbox(30, 0.12, 2.2, toon('#ffffff', sw), { parent: G, y: 0.06, z: -0.3 });
    const wall = toon('#ffffff', T.wall('#f2c890')); tbox(9, 3.6, 0.3, wall, { parent: G, y: 1.8, z: -3.2, tm: 2 }); for (const x of [-1.75, 1.75]) tbox(0.3, 3.0, 2.0, wall, { parent: G, x, y: 1.5, z: -2.2 });
    for (const x of [-3.4, 3.4]) { tbox(2.4, 2.6, 0.3, wall, { parent: G, x, y: 1.3, z: -1.25 }); tbox(1.0, 0.9, 0.05, toon('#3a5a7a'), { parent: G, x, y: 1.6, z: -1.08 }); }
    const aw = T.awning(); aw.repeat.set(3, 1); tbox(3.8, 0.05, 1.2, toon('#ffffff', aw), { parent: G, y: 2.65, z: -0.85, rx: 0.18 });
    H.storeSign = plane(3.4, 0.55, new THREE.MeshBasicMaterial({ map: sign('TINDAHAN NI ALING SIONY', null, 3.4, 0.55, '#2a7a4a', '#fff6d8') }), { parent: G, y: 3.1, z: -1.08 }); H.texts.push(H.storeSign);
    H.loadSign = plane(0.75, 0.42, new THREE.MeshBasicMaterial({ map: sign('TELEPONO', '₱5', 0.75, 0.42, '#f2c230', '#c82a2a') }), { parent: G, x: 2.25, y: 1.9, z: -1.08 }); H.texts.push(H.loadSign);
    tbox(3.2, 1.0, 0.45, toon('#3a8a5a'), { parent: G, y: 0.5, z: -1.55 }); tbox(3.3, 0.05, 0.55, toon('#e8dcc0'), { parent: G, y: 1.02, z: -1.55 });
    for (let r = 0; r < 3; r++) { tbox(3.1, 0.04, 0.35, toon('#8a5a32'), { parent: G, y: 1.35 + r * 0.45, z: -2.95 }); for (let k = 0; k < 12; k++) tbox(0.16, 0.24, 0.16, toon(['#e8463a', '#f2c230', '#3a8ad0', '#fbfaf2', '#3ab06a', '#c86ad0'][(k + r) % 6]), { parent: G, x: -1.4 + k * 0.255, y: 1.5 + r * 0.45, z: -2.92 }); }
    for (const [x, z, r] of [[-1.25, -0.7, 0.2], [-0.8, -0.65, -0.3], [1.2, -0.7, 0.1]]) { const sk = mkSack(G); sk.visible = true; sk.position.set(x, 0.15, z); sk.rotation.y = r; }
    H.riceSign = plane(0.5, 0.32, new THREE.MeshBasicMaterial({ map: sign('BIGAS', '₱48/KILO', 0.5, 0.32, '#fbfaf2', '#2a2a30') }), { parent: G, x: -1.0, y: 0.75, z: -0.42, rx: -0.2 }); H.texts.push(H.riceSign);
    { const pr = group({ parent: G, x: 1.05, y: 1.05, z: -1.6 }); tbox(0.4, 0.22, 0.3, toon('#e8e8e2'), { parent: pr, y: 0.11 }); tbox(0.3, 0.02, 0.2, toon('#fbfaf6'), { parent: pr, y: 0.23, z: 0.08, rx: -0.3 }); }
    bulb(G, 0, 2.5, -1.9, H, 1.6, '#fff2d0', 6);
    for (let i = 0; i < 4; i++) { const hx = -8 + i * 5.3; if (Math.abs(hx) < 4) continue; tbox(4.4, 3.4, 3, toon('#ffffff', T.wall(['#c8d8e8', '#e8c8a0', '#d8e8c0', '#f2d8d8'][i])), { parent: G, x: hx, y: 1.7, z: -3.5, tm: 2 }); } }
  // the munisipyo records office
  { const R = room(root, X.muni, 6, 5, 3, T.wall('#e6ecdc'), T.tiles(), [6, 6]); H.muniR = R;
    tbox(6, 1.0, 0.05, toon('#9ab08a'), { parent: R, y: 0.5, z: -2.42 });
    H.muniSign = plane(2.8, 0.6, new THREE.MeshBasicMaterial({ map: sign('TANGGAPAN NG MUNISIPYO', 'RECORDS AT NOTARYO PUBLIKO', 2.8, 0.6, '#1f4a7a', '#fff6d8') }), { parent: R, y: 2.35, z: -2.41 }); H.texts.push(H.muniSign);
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
  // ================= Bisita Ep4: barangay hall, rented room, construction site, Tatay's workshop restored, birthday =================
  const chair4 = (parent, x, z, ry, col = '#2a6ab0') => { const c = group({ parent, x, z, ry }); const m = toon(col); tbox(0.44, 0.05, 0.42, m, { parent: c, y: 0.455 }); tbox(0.44, 0.48, 0.05, m, { parent: c, y: 0.72, z: -0.2 });
    for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) cyl(0.018, 0.018, 0.45, toon('#9aa0a8'), { parent: c, x: a, y: 0.225, z: b }); return c; };
  { const R = room(root, X.brgy, 7, 5.5, 3.2, T.wall('#dde8d6'), T.tiles(), [7, 6]); H.brgyR = R;
    tbox(7, 1.0, 0.05, toon('#7aa07a'), { parent: R, y: 0.5, z: -2.67 }); tbox(7, 0.06, 0.06, toon('#4a6a4a'), { parent: R, y: 1.02, z: -2.66 });
    H.brgySign = plane(3.0, 0.62, new THREE.MeshBasicMaterial({ map: sign('LUPONG TAGAPAMAYAPA', 'BARANGAY SAN ISIDRO', 3.0, 0.62, '#1f5a3a', '#fff6d8') }), { parent: R, y: 2.62, z: -2.66 }); H.texts.push(H.brgySign);
    windowAt(R, -2.55, 1.7, -2.66, 1.0, 0.95, winDay()); windowAt(R, 2.55, 1.7, -2.66, 1.0, 0.95, winDay());
    // the flag (no text) and a seal on the back wall
    { const fl = ctex(300, 150, (g, w, h) => { g.fillStyle = '#1f3a9a'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#c8202a'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.43, h / 2); g.lineTo(0, h); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.14, h / 2, 14, 0, 7); g.fill(); });
      plane(0.9, 0.45, toon('#ffffff', fl), { parent: R, x: -1.05, y: 1.8, z: -2.66 }); cyl(0.2, 0.2, 0.02, toon('#f2c230'), { parent: R, x: 1.05, y: 1.8, z: -2.66, rx: Math.PI / 2 }); cyl(0.15, 0.15, 0.025, toon('#1f5a3a'), { parent: R, x: 1.05, y: 1.8, z: -2.65, rx: Math.PI / 2 }); }
    // head table (Kapitan) + the long table (both sides face each other)
    const tcl = toon('#ffffff', ctex(128, 64, (g, w, h) => { g.fillStyle = '#2a5aa0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.fillRect(0, 4, w, 4); })); 
    { const ht = group({ parent: R, z: -1.65 }); tbox(2.2, 0.05, 0.75, toon('#ffffff', T.wood()), { parent: ht, y: 0.76 }); tbox(2.2, 0.6, 0.05, tcl, { parent: ht, y: 0.44, z: 0.36 });
      for (const a of [-1.0, 1.0]) tbox(0.06, 0.74, 0.6, toon('#5a3a1e'), { parent: ht, x: a, y: 0.37 });
      const np = group({ parent: ht, x: 0, y: 0.79, z: 0.22 }); tbox(0.5, 0.12, 0.05, toon('#1a1a1e'), { parent: np, y: 0.06, rx: -0.3 });
      H.kapPlate = plane(0.46, 0.09, new THREE.MeshBasicMaterial({ map: sign('KAPITAN', null, 0.46, 0.09, '#1a1a1e', '#f2c230') }), { parent: np, y: 0.065, z: 0.028, rx: -0.3 }); H.texts.push(H.kapPlate);
      const gv = group({ parent: ht, x: 0.6, y: 0.79, z: 0.1 }); cyl(0.05, 0.05, 0.02, toon('#5a3a1e'), { parent: gv, y: 0.01 }); }
    H.kapChair = chair4(R, 0, -2.2, 0, '#5a3a1e');
    { const lt = group({ parent: R, z: 0.25 }); tbox(0.85, 0.05, 2.8, toon('#ffffff', T.wood()), { parent: lt, y: 0.76 }); for (const [a, b] of [[-0.36, -1.3], [0.36, -1.3], [-0.36, 1.3], [0.36, 1.3]]) tbox(0.06, 0.74, 0.06, toon('#5a3a1e'), { parent: lt, x: a, y: 0.37, z: b });
      tbox(0.86, 0.02, 2.4, toon('#e8eef2'), { parent: lt, y: 0.79 }); }
    H.brgySeats = { L: [-0.55, 0.2, 0.95].map((z) => chair4(R, -0.78, z, Math.PI / 2)), R: [-0.55, 0.2, 0.95, 1.65].map((z) => chair4(R, 0.78, z, -Math.PI / 2)) };
    // papers on the table: Berta's receipt pile (left), Tatay's box (right), the permit
    H.rcptPile = group({ parent: R, x: -0.2, y: 0.8, z: -0.35 }); for (let k = 0; k < 9; k++) tbox(0.16, 0.006, 0.22, toon(k % 2 ? '#fbf8ee' : '#f6e6c0'), { parent: H.rcptPile, x: 0.02 * Math.sin(k * 2), y: k * 0.007, z: 0.02 * Math.cos(k * 3), ry: k * 0.25 });
    H.boxBrgy = mkTatayBox(R, true); H.boxBrgy.position.set(0.2, 0.8, 0.25); H.boxBrgy.rotation.y = -Math.PI / 2;
    H.rcptT = group({ parent: R, x: 0.18, y: 0.8, z: -0.35 }); for (let k = 0; k < 5; k++) tbox(0.15, 0.006, 0.2, toon('#efe2c0'), { parent: H.rcptT, y: k * 0.007, ry: -k * 0.2 });
    // benches along the walls (people from the barangay), water dispenser, wall clock, plants
    for (const sx of [-1, 1]) { const b = group({ parent: R, x: sx * 3.0, z: 0.3 }); tbox(0.4, 0.05, 2.4, toon('#ffffff', T.wood()), { parent: b, y: 0.45 }); for (const z of [-1.0, 1.0]) tbox(0.36, 0.45, 0.06, toon('#5a3a1e'), { parent: b, y: 0.225, z }); }
    { const d = group({ parent: R, x: 2.95, z: -2.2 }); tbox(0.35, 1.0, 0.35, toon('#f2f2ee'), { parent: d, y: 0.5 }); cyl(0.14, 0.14, 0.42, toon('#7ac0e8'), { parent: d, y: 1.22 }); }
    { const ck = group({ parent: R, x: 0, y: 2.05, z: -2.64 }); cyl(0.17, 0.17, 0.03, toon('#fbfaf6'), { parent: ck, rx: Math.PI / 2 }); tbox(0.012, 0.11, 0.01, toon('#1a1a1a'), { parent: ck, y: 0.04, z: 0.02 }); tbox(0.08, 0.012, 0.01, toon('#1a1a1a'), { parent: ck, x: 0.03, z: 0.02 }); }
    for (const x of [-3.1, 3.1]) { const pt = group({ parent: R, x, z: -2.2 }); cyl(0.16, 0.13, 0.32, toon('#c8b088'), { parent: pt, y: 0.16 }); for (let k = 0; k < 6; k++) sph(0.15, toon('#4f8a4a'), { parent: pt, x: 0.1 * Math.cos(k), y: 0.45 + k * 0.08, z: 0.1 * Math.sin(k) }); }
    // the front wall behind the camera (so reverse shots never see the void) with the door
    { const fw = toon('#ffffff', T.wall('#dde8d6')); tbox(2.6, 3.2, 0.15, fw, { parent: R, x: -2.2, y: 1.6, z: 2.75, tm: 2 }); tbox(2.6, 3.2, 0.15, fw, { parent: R, x: 2.2, y: 1.6, z: 2.75, tm: 2 }); tbox(1.8, 1.0, 0.15, fw, { parent: R, y: 2.7, z: 2.75 });
      plane(1.8, 2.2, unlit('#d8ecf6'), { parent: R, y: 1.1, z: 2.9, ry: Math.PI }); }
    for (const z of [-1.0, 1.2]) bulb(R, 0, 3.05, z, H, 1.9, '#f6f8ff', 7); }

  // the rented room by the palengke: one bed, one electric fan
  { const R = room(root, X.rent, 3.6, 3.2, 2.5, T.wall('#b8c4b0'), T.tiles(), [4, 4]); H.rentR = R;
    { const st = ctex(256, 256, (g, w, h) => { g.fillStyle = 'rgba(90,70,40,0.0)'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(120,90,50,0.35)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(40 + k * 40, 30 + (k % 3) * 70, 30, 60, 0.2, 0, 7); g.fill(); } }); plane(3.4, 1.6, toon('#ffffff', st, { transparent: true }), { parent: R, y: 1.6, z: -1.52 }); }
    // bed along the back wall (mattress top y 0.48), faded sheet, two pillows
    const bed = group({ parent: R, x: -0.55, z: -1.02 }); tbox(2.0, 0.3, 1.0, toon('#6a4a2a'), { parent: bed, y: 0.15 }); tbox(1.96, 0.16, 0.96, toon('#ffffff', ctex(128, 128, (g, w, h) => { g.fillStyle = '#c8b8d8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a898b8'; g.lineWidth = 4; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } })), { parent: bed, y: 0.38 });
    for (const x of [-0.75, -0.25]) tbox(0.4, 0.1, 0.28, toon('#f2eee4'), { parent: bed, x, y: 0.5, z: -0.3 });
    // electric fan (blades spin with w.f)
    { const fn = group({ parent: R, x: 0.85, z: -1.15, ry: -0.3 }); cyl(0.16, 0.18, 0.04, toon('#3a6ab0'), { parent: fn, y: 0.02 }); cyl(0.02, 0.02, 1.0, toon('#d8dde0'), { parent: fn, y: 0.52 });
      const hd = group({ parent: fn, y: 1.08 }); tbox(0.1, 0.12, 0.14, toon('#3a6ab0'), { parent: hd, z: -0.05 }); const cage = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.008, 6, 32), toon('#d8dde0')); cage.position.z = 0.06; hd.add(cage);
      H.fanBl = group({ parent: hd, z: 0.07 }); for (let k = 0; k < 3; k++) { const bl = tbox(0.08, 0.19, 0.01, toon('#7ab0e8'), { parent: H.fanBl, cast: false }); bl.position.set(0.1 * Math.sin(k * 2.094), 0.1 * Math.cos(k * 2.094), 0); bl.rotation.z = -k * 2.094; } sph(0.035, toon('#3a6ab0'), { parent: H.fanBl }); }
    // the three suitcases (from Ep1) stacked in the corner, clothes on a nail, a calendar, a small table with a rice cooker
    [['#c8287a', 0.0], ['#3a8ad0', 0.62], ['#f2c230', 1.24]].forEach(([c, y], i) => { const b = tbox(0.62, 0.22, 0.42, toon(c), { parent: R, x: -1.45, y: 0.11 + i * 0.23, z: 0.75, ry: i * 0.1 }); });
    for (let k = 0; k < 3; k++) plane(0.34, 0.6, toon(['#e8584a', '#f6f0e4', '#ff9ac8'][k], null, { side: THREE.DoubleSide }), { parent: R, x: 1.79, y: 1.55, z: -0.2 + k * 0.4, ry: -Math.PI / 2 });
    plane(0.3, 0.42, toon('#ffffff', ctex(120, 168, (g, w, h) => { g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, 40); g.fillStyle = '#7a7a80'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillRect(8 + c * 15, 52 + r * 22, 10, 12); })), { parent: R, x: 0.5, y: 1.65, z: -1.52 });
    { const tb = group({ parent: R, x: 1.25, z: 0.55 }); tbox(0.6, 0.04, 0.45, toon('#ffffff', T.wood()), { parent: tb, y: 0.7 }); for (const [a, b] of [[-0.26, -0.18], [0.26, -0.18], [-0.26, 0.18], [0.26, 0.18]]) cyl(0.015, 0.015, 0.7, toon('#9aa0a8'), { parent: tb, x: a, y: 0.35, z: b });
      cyl(0.11, 0.11, 0.17, toon('#f2f2ee'), { parent: tb, y: 0.8 }); cyl(0.1, 0.11, 0.03, toon('#c8302a'), { parent: tb, y: 0.9 }); }
    bulb(R, 0, 2.4, -0.2, H, 1.3, '#fff0c8', 6); }

  // construction site corner
  { const G = group({ parent: root, x: X.site }); const dirt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#a8865a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = ['#977650', '#b8966a', '#8a6a48'][i % 3]; g.fillRect((i * 97) % w, (i * 61) % h, 4, 3); } }, true);
    dirt.repeat.set(8, 6); plane(30, 20, toon('#ffffff', dirt), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 2 });
    const hb = ctex(256, 128, (g, w, h) => { g.fillStyle = '#9a9a94'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a7a74'; for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { g.fillRect(x, y, 62, 2); g.fillRect(x, y, 2, 32); g.fillStyle = '#6a6a64'; g.fillRect(x + 12, y + 8, 14, 16); g.fillRect(x + 36, y + 8, 14, 16); g.fillStyle = '#7a7a74'; } }, true);
    hb.repeat.set(4, 2); tbox(8, 1.7, 0.2, toon('#ffffff', hb), { parent: G, y: 0.85, z: -2.6 }); for (let k = 0; k < 9; k++) cyl(0.012, 0.012, 0.9, toon('#7a3a2a'), { parent: G, x: -3.8 + k * 0.95, y: 2.1, z: -2.6 });
    // columns + the second level slab under construction, bamboo scaffold
    for (const x of [-3.9, -1.3, 1.3, 3.9]) tbox(0.3, 3.4, 0.3, toon('#b8b8b0'), { parent: G, x, y: 1.7, z: -2.6 }); tbox(8.2, 0.2, 2.2, toon('#a8a8a0'), { parent: G, y: 3.45, z: -3.5 });
    for (const x of [-3.2, -1.9, -0.6, 0.7, 2.0, 3.3]) cyl(0.035, 0.035, 3.6, toon('#c8a060'), { parent: G, x, y: 1.8, z: -2.1 }); for (const y of [1.2, 2.4]) cyl(0.03, 0.03, 7, toon('#c8a060'), { parent: G, y, z: -2.08, rz: Math.PI / 2 });
    // sand pile, gravel, cement sacks, planks, hollow blocks
    { const sd = cone(1.1, 0.8, toon('#d8b878'), { parent: G, x: -2.6, y: 0.4, z: -0.9, seg: 20 }); sd.scale.z = 0.8; const gr = cone(0.8, 0.55, toon('#8a8680'), { parent: G, x: 3.0, y: 0.27, z: -1.2, seg: 16 }); }
    for (const [x, z, r] of [[1.4, -1.6, 0], [1.9, -1.55, 0.2], [1.65, -1.4, -0.1]]) { const sk = tbox(0.5, 0.18, 0.32, toon('#dcd6c8'), { parent: G, x, y: 0.09 + (z > -1.45 ? 0.18 : 0), z, ry: r }); }
    for (let k = 0; k < 5; k++) tbox(2.4, 0.05, 0.2, toon('#ffffff', T.wood()), { parent: G, x: -0.9, y: 0.03 + k * 0.055, z: -1.75, ry: 0.05 * k });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) tbox(0.4, 0.2, 0.2, toon('#ffffff', hb), { parent: G, x: 3.3 + k * 0.42 + r * 0.21, y: 0.1 + r * 0.2, z: 0.2 });
    H.wb = group({ parent: G }); H.wb.name = "kariton"; (H.movers ||= []).push(H.wb); { const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.32, 4, 1, true), toon('#2a7a4a', null, { side: THREE.DoubleSide })); tray.rotation.y = Math.PI / 4; tray.scale.set(1, 1, 1.4); tray.position.y = 0.55; H.wb.add(tray);
      const sand = cyl(0.34, 0.3, 0.05, toon('#d8b878'), { parent: H.wb, y: 0.64 }); sand.scale.z = 1.3; const wh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 20), toon('#1a1a1e')); wh.position.set(0, 0.2, 0.62); wh.rotation.y = Math.PI / 2; H.wb.add(wh);
      for (const s of [-1, 1]) { const hd = cyl(0.02, 0.02, 1.3, toon('#5a3a1e'), { parent: H.wb, x: s * 0.22, y: 0.5, z: -0.1, rx: Math.PI / 2 - 0.35 }); tbox(0.04, 0.4, 0.04, toon('#3a3a3e'), { parent: H.wb, x: s * 0.22, y: 0.2, z: -0.25 }); } }
    for (let i = 0; i < 4; i++) { const hx = -9 + i * 6; if (Math.abs(hx) < 4.5) continue; tbox(4.4, 4.4, 3, toon('#ffffff', T.wall(['#c8d8e8', '#e8c8a0', '#d8e8c0', '#f2d8d8'][i])), { parent: G, x: hx, y: 2.2, z: -4.5, tm: 2 }); }
    tbox(30, 2.2, 0.2, toon('#d8d0c0'), { parent: G, y: 1.1, z: 6.5 }); }

  // Tatay's workshop, restored: tools back on the pegboard, the chair on the bench
  { const R = room(root, X.shop, 4.8, 4.0, 2.8, T.wood(), T.wood(), [5, 4]); H.shopR = R;
    windowAt(R, 0.0, 1.7, -1.93, 1.0, 0.85, winDay());
    { const pb = ctex(512, 256, (g, w, h) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a6a44'; for (let y = 10; y < h; y += 20) for (let x = 10; x < w; x += 20) g.fillRect(x, y, 4, 4);
        g.fillStyle = '#9aa4ac'; g.fillRect(40, 40, 28, 130); g.fillStyle = '#a8743a'; g.fillRect(30, 40, 50, 26); g.fillStyle = '#9aa4ac'; g.beginPath(); g.moveTo(130, 100); g.lineTo(240, 100); g.lineTo(240, 170); g.closePath(); g.fill(); g.fillStyle = '#a8743a'; g.fillRect(120, 60, 120, 40);
        g.fillStyle = '#f2c230'; g.fillRect(280, 60, 160, 26); g.fillStyle = '#3a3a40'; for (let k = 0; k < 5; k++) { g.fillRect(300 + k * 34, 120, 8, 70); g.fillStyle = '#c8302a'; g.fillRect(298 + k * 34, 110, 12, 26); g.fillStyle = '#3a3a40'; } });
      plane(1.6, 0.8, toon('#ffffff', pb), { parent: R, x: -1.45, y: 1.65, z: -1.92 }); }
    H.shopSign = plane(1.4, 0.36, new THREE.MeshBasicMaterial({ map: sign('KARPINTERIA NI ERNESTO', null, 1.4, 0.36, '#8a5a2e', '#f2e0b8') }), { parent: R, x: 1.5, y: 2.2, z: -1.92 }); H.texts.push(H.shopSign);
    // shelves with jars and a saw on the right side of the back wall
    { const sh = group({ parent: R, x: 1.5, z: -1.8 }); for (const y of [1.25, 1.65]) tbox(1.3, 0.04, 0.25, toon('#6a4428'), { parent: sh, y }); for (let k = 0; k < 5; k++) cyl(0.06, 0.06, 0.16, toon(['#c8a060', '#9ac0c8', '#e8c040', '#c8a060', '#a8743a'][k]), { parent: sh, x: -0.5 + k * 0.25, y: 1.35 });
      const saw = group({ parent: sh, x: 0.1, y: 1.85, z: 0.02 }); tbox(0.55, 0.14, 0.01, toon('#b8c0c8'), { parent: saw }); tbox(0.12, 0.14, 0.03, toon('#a8743a'), { parent: saw, x: -0.32 }); }
    // the workbench in the middle (top y 0.86); Caloy stands at x -0.75, Dennis at x 0.75
    { const wb = group({ parent: R, x: 0, z: -0.55 }); tbox(1.0, 0.08, 0.7, toon('#ffffff', T.wood()), { parent: wb, y: 0.82 }); for (const [a, b] of [[-0.44, -0.3], [0.44, -0.3], [-0.44, 0.3], [0.44, 0.3]]) tbox(0.08, 0.8, 0.08, toon('#5a3a1e'), { parent: wb, x: a, y: 0.4, z: b }); tbox(0.9, 0.04, 0.6, toon('#7a4a24'), { parent: wb, y: 0.2 });
      const vise = group({ parent: wb, x: -0.5, y: 0.86, z: 0.3 }); tbox(0.14, 0.1, 0.1, toon('#2a4a8a'), { parent: vise, y: 0.05 }); cyl(0.01, 0.01, 0.2, toon('#9aa4ac'), { parent: vise, y: 0.06, z: 0.1, rx: Math.PI / 2 });
      for (let k = 0; k < 18; k++) { const sd = sph(0.02, toon('#e8cc98'), { parent: wb, x: -0.4 + (k * 0.047) % 0.8, y: 0.86, z: -0.25 + ((k * 0.13) % 0.5), cast: false }); sd.scale.set(1.6, 0.3, 1.2); } }
    H.chairFix = loloChair(R); H.chairFix.position.set(0.05, 0.86, -0.6); H.chairFix.rotation.y = 0.35;
    // sawhorses + planks leaning on the left wall, sawdust on the floor
    for (let k = 0; k < 4; k++) { const pl = tbox(0.18, 2.0, 0.04, toon('#ffffff', T.wood()), { parent: R, x: -2.25, y: 1.0, z: -1.2 + k * 0.24 }); pl.rotation.z = -0.15; }
    { const sh = group({ parent: R, x: 1.6, z: 0.5, ry: 0.3 }); tbox(1.0, 0.08, 0.1, toon('#b8834a'), { parent: sh, y: 0.65 }); for (const s of [-0.4, 0.4]) for (const d of [-1, 1]) { const l = tbox(0.05, 0.7, 0.05, toon('#8a5a2e'), { parent: sh, x: s, y: 0.33, z: d * 0.12 }); l.rotation.x = d * 0.2; } }
    { const sd = cyl(0.5, 0.5, 0.01, toon('#e2c896'), { parent: R, x: 0.3, y: 0.004, z: -0.2, seg: 20 }); sd.castShadow = false; sd.scale.z = 0.6; }
    bulb(R, 0, 2.65, -0.3, H, 1.6, '#ffe2b0', 7); }

  // birthday: the banner, the cake, the covered chair in the yard; Cheska's kakanin stall at the palengke
  { const Yg = H.yardG;
    H.banner3 = plane(3.3, 0.5, new THREE.MeshBasicMaterial({ map: sign('HAPPY 8TH BIRTHDAY, MIGO!', null, 3.3, 0.5, '#2a6ab0', '#fff6d8') }), { parent: Yg, y: 2.6, z: -1.87 }); H.texts.push(H.banner3);
    H.cakeT = group({ parent: Yg, x: -1.5, z: -0.6 }); tbox(0.9, 0.05, 0.6, toon('#fbfaf2'), { parent: H.cakeT, y: 0.75 }); tbox(0.92, 0.45, 0.62, toon('#3ab0e8'), { parent: H.cakeT, y: 0.5, cast: false }); for (const [a, b] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) cyl(0.015, 0.015, 0.75, toon('#9aa0a8'), { parent: H.cakeT, x: a, y: 0.375, z: b });
    { const ck = mkCake(H.cakeT); ck.visible = true; ck.position.set(0, 0.775, 0); for (let k = 0; k < 8; k++) { cyl(0.006, 0.006, 0.06, toon(['#e8326a', '#f2c230', '#3ab0e8'][k % 3]), { parent: H.cakeT, x: 0.08 * Math.cos(k * 0.785), y: 0.92, z: 0.08 * Math.sin(k * 0.785) }); } }
    H.chairY = loloChair(Yg); H.chairY.position.set(0.8, 0, 1.3); H.chairY.rotation.y = 0;
    { const bow = group({ parent: H.chairY, y: 0.7, z: -0.13 }); const rb = toon('#e8326a'); for (const s of [-1, 1]) { const l = sph(0.05, rb, { parent: bow, x: s * 0.05 }); l.scale.set(1.2, 0.7, 0.5); } sph(0.022, rb, { parent: bow }); }
    H.clothC = group({ parent: Yg, x: 0.8, z: 1.3 }); { const cm = toon('#e8dcc4'); const c1 = cyl(0.26, 0.34, 0.74, cm, { parent: H.clothC, y: 0.37, seg: 14 }); sph(0.26, cm, { parent: H.clothC, y: 0.74, seg: 14 }).scale.set(1, 0.35, 1);
      for (let k = 0; k < 7; k++) { const fo = tbox(0.04, 0.7, 0.03, toon('#d4c6aa'), { parent: H.clothC, x: 0.3 * Math.sin(k * 0.9), y: 0.36, z: 0.3 * Math.cos(k * 0.9), ry: k * 0.9 }); fo.rotation.x = 0.12; } }
    const stall = group({ parent: H.mktG || root, x: X.mkt - 5.4, z: -1.3 }); tbox(1.6, 0.78, 0.75, toon('#ffffff', T.wood()), { parent: stall, y: 0.39 }); tbox(1.66, 0.04, 0.8, toon('#f6e6ee'), { parent: stall, y: 0.8 });
    for (let i = 0; i < 3; i++) { const b = mkBilao(stall); b.visible = true; b.position.set(-0.5 + i * 0.5, 0.84, 0.02 * (i % 2)); b.scale.setScalar(0.8); }
    for (const sx of [-0.78, 0.78]) cyl(0.03, 0.03, 2.5, toon('#5a6a74'), { parent: stall, x: sx, y: 1.25, z: -0.3 });
    tbox(1.8, 0.04, 1.1, toon('#ffffff', T.tin('#e8508a')), { parent: stall, y: 2.55, rx: 0.15, cast: false });
    H.chesSign = plane(1.4, 0.36, new THREE.MeshBasicMaterial({ map: sign('KAKANIN NI CHES', null, 1.4, 0.36, '#ffe0ee', '#b8245a') }), { parent: stall, y: 2.25, z: -0.05 }); H.texts.push(H.chesSign);
    bulb(stall, 0, 2.15, 0.25, H, 1.6, '#ffe2a8', 5); }

  // ================= "ALAS-NUWEBE" =================
  // Nanay Lorna's house: phone corner (back left), sofa (back right), dining table (front right), kitchen counter (left wall). Walking lane x -0.9..0.6 stays clear.
  const seatC = (parent, x, z, ry, col = '#7a4a2a') => { const c = group({ parent, x, z, ry }); const m = toon(col); tbox(0.44, 0.05, 0.42, m, { parent: c, y: 0.455 }); tbox(0.44, 0.5, 0.05, m, { parent: c, y: 0.73, z: -0.2 });
    for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) tbox(0.04, 0.45, 0.04, m, { parent: c, x: a, y: 0.225, z: b }); return c; };
  { const R = room(root, X.lorna, 7, 5.6, 2.8, T.wall('#ecd6ac'), T.wood(), [6, 5]); H.lornaR = R;
    tbox(7, 0.9, 0.04, toon('#c89a6a'), { parent: R, y: 0.45, z: -2.7 }); tbox(7, 0.05, 0.06, toon('#8a5a32'), { parent: R, y: 0.92, z: -2.69 });
    // night window (back wall), wall clock at nine, family photos
    H.lornaWin = windowAt(R, -0.1, 1.6, -2.71, 1.2, 1.0, winNightP()); H.lornaWinD = windowAt(R, -0.1, 1.6, -2.705, 1.2, 1.0, winDay());
    { const ck = group({ parent: R, x: -1.45, y: 2.08, z: -2.69 }); cyl(0.19, 0.19, 0.04, toon('#6a3a1e'), { parent: ck, rx: Math.PI / 2 }); cyl(0.165, 0.165, 0.045, toon('#fbf6e8'), { parent: ck, rx: Math.PI / 2 });
      for (let k = 0; k < 12; k++) tbox(0.012, 0.03, 0.005, toon('#3a2a22'), { parent: ck, x: 0.14 * Math.sin(k * 0.5236), y: 0.14 * Math.cos(k * 0.5236), z: 0.025, rz: -k * 0.5236 });
      tbox(0.13, 0.016, 0.006, toon('#1a1a1a'), { parent: ck, x: -0.06, z: 0.03 }); tbox(0.012, 0.15, 0.006, toon('#1a1a1a'), { parent: ck, y: 0.07, z: 0.032 }); sph(0.012, toon('#c8302a'), { parent: ck, z: 0.035 }); }
    photo(R, -2.6, 1.75, -2.7, family); photo(R, 0.95, 1.85, -2.7, family, 0.26, 0.32);
    // phone corner: little table, lamp, cream rotary phone (the cord goes to a wall jack; unplugged = the plug on the floor)
    { const tb = group({ parent: R, x: -2.35, z: -2.25 }); tbox(0.55, 0.04, 0.45, toon('#ffffff', T.wood()), { parent: tb, y: 0.72 }); for (const [a, b] of [[-0.23, -0.18], [0.23, -0.18], [-0.23, 0.18], [0.23, 0.18]]) tbox(0.04, 0.7, 0.04, toon('#5a3a1e'), { parent: tb, x: a, y: 0.35, z: b });
      tbox(0.5, 0.03, 0.4, toon('#f2ead8'), { parent: tb, y: 0.3 });
      const lp = group({ parent: tb, x: -0.17, y: 0.74, z: -0.1 }); cyl(0.05, 0.06, 0.03, toon('#c8a060'), { parent: lp, y: 0.015 }); cyl(0.012, 0.012, 0.28, toon('#c8a060'), { parent: lp, y: 0.16 }); const sh = cyl(0.07, 0.11, 0.14, toon('#f6e2b8', null, { emissive: new THREE.Color('#6a4a20') }), { parent: lp, y: 0.33 }); sh.userData.noND = true;
      H.landline = group({ parent: tb, x: 0.07, y: 0.74, z: 0.03 }); const ph = toon('#e8dcc0'); tbox(0.2, 0.07, 0.17, ph, { parent: H.landline, y: 0.035 }); tbox(0.18, 0.03, 0.12, ph, { parent: H.landline, y: 0.08, z: 0.01, rx: -0.2 });
      cyl(0.05, 0.05, 0.012, toon('#fbf6ea'), { parent: H.landline, y: 0.08, z: 0.06, rx: -0.25 }); for (let k = 0; k < 10; k++) sph(0.006, toon('#3a3a3a'), { parent: H.landline, x: 0.035 * Math.cos(k * 0.6), y: 0.085, z: 0.06 + 0.035 * Math.sin(k * 0.6) });
      H.handsetT = group({ parent: H.landline, y: 0.11, z: -0.02 }); tbox(0.2, 0.04, 0.045, ph, { parent: H.handsetT }); for (const s of [-1, 1]) cyl(0.03, 0.03, 0.03, ph, { parent: H.handsetT, x: s * 0.095, y: -0.01 });
      for (let k = 0; k < 8; k++) sph(0.008, ph, { parent: tb, x: 0.17 + 0.015 * Math.sin(k * 1.6), y: 0.69 - k * 0.025, z: -0.15 + 0.015 * Math.cos(k * 1.6) });
      H.plugIn = group({ parent: tb }); cyl(0.004, 0.004, 0.5, toon('#e8dcc0'), { parent: H.plugIn, x: 0.24, y: 0.42, z: -0.2 }); tbox(0.06, 0.08, 0.02, toon('#fbfaf6'), { parent: H.plugIn, x: 0.24, y: 0.4, z: -0.44 });
      H.plugOut = group({ parent: tb }); tbox(0.06, 0.08, 0.02, toon('#fbfaf6'), { parent: H.plugOut, x: 0.24, y: 0.4, z: -0.44 }); tbox(0.03, 0.02, 0.05, toon('#e8dcc0'), { parent: H.plugOut, x: 0.3, y: 0.012, z: 0.25 }); cyl(0.004, 0.004, 0.66, toon('#e8dcc0'), { parent: H.plugOut, x: 0.26, y: 0.33, z: 0.24, rx: 0.15 }); }
    // Nanay's armchair (faces +z), the blanket Tatay tucks around her
    { const ac = group({ parent: R, x: -1.45, z: -2.05 }); H.armchair = ac; const m = toon('#8a4a5a'), wd = toon('#5a3a1e'); tbox(0.62, 0.12, 0.55, m, { parent: ac, y: 0.4 }); tbox(0.62, 0.62, 0.12, m, { parent: ac, y: 0.72, z: -0.24 });
      for (const sx of [-1, 1]) { tbox(0.08, 0.22, 0.55, m, { parent: ac, x: sx * 0.35, y: 0.55 }); } for (const [a, b] of [[-0.27, -0.22], [0.27, -0.22], [-0.27, 0.22], [0.27, 0.22]]) tbox(0.05, 0.34, 0.05, wd, { parent: ac, x: a, y: 0.17, z: b });
      tbox(0.5, 0.04, 0.4, toon('#f2d8e0'), { parent: ac, y: 0.48, z: 0.02 }); }
    H.blanket = group({ parent: R, x: -1.45, y: 0.66, z: -1.86 }); { const bl = toon('#ffffff', ctex(128, 128, (g, w, h) => { g.fillStyle = '#4a7ab0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2e6c8'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h); for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 10); }));
      const b1 = tbox(0.62, 0.05, 0.36, bl, { parent: H.blanket }); const b2 = tbox(0.62, 0.36, 0.05, bl, { parent: H.blanket, y: -0.18, z: 0.2 }); }
    // sofa (back right), tarpaulin above it
    { const sf = group({ parent: R, x: 2.0, z: -2.3 }); const m = toon('#4a7a6a'); tbox(1.9, 0.14, 0.78, m, { parent: sf, y: 0.36 }); tbox(1.9, 0.55, 0.16, m, { parent: sf, y: 0.68, z: -0.31 });
      for (const sx of [-1, 1]) tbox(0.14, 0.3, 0.78, m, { parent: sf, x: sx * 0.95, y: 0.52 }); for (const sx of [-0.45, 0.45]) tbox(0.86, 0.06, 0.62, toon('#5a8a7a'), { parent: sf, x: sx, y: 0.45, z: 0.06 });
      for (const [a, b] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]]) tbox(0.06, 0.29, 0.06, toon('#3a2a1e'), { parent: sf, x: a, y: 0.145, z: b }); sph(0.12, toon('#f2c84a'), { parent: sf, x: -0.7, y: 0.6, z: -0.15 }).scale.set(1, 0.9, 0.5); }
    H.tarp = plane(2.4, 0.55, new THREE.MeshBasicMaterial({ map: sign('WELCOME HOME, NANAY LORNA!', null, 2.4, 0.55, '#c8302a', '#fff6d8') }), { parent: R, x: 2.05, y: 2.1, z: -2.7 }); H.texts.push(H.tarp);
    // dining table (front right) with three chairs
    { const dt = group({ parent: R, x: 1.7, z: 0.9 }); tbox(1.3, 0.05, 0.8, toon('#ffffff', T.wood()), { parent: dt, y: 0.75 }); for (const [a, b] of [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]]) tbox(0.06, 0.73, 0.06, toon('#5a3a1e'), { parent: dt, x: a, y: 0.365, z: b });
      tbox(1.32, 0.012, 0.6, toon('#ffffff', ctex(128, 64, (g, w, h) => { g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d84a5a'; g.lineWidth = 3; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } })), { parent: dt, y: 0.78 });
      H.lechon = group({ parent: dt, y: 0.79 }); cyl(0.3, 0.26, 0.03, toon('#f6f6f2'), { parent: H.lechon, y: 0.015 }); { const pg = sph(0.13, toon('#a8521e'), { parent: H.lechon, y: 0.12 }); pg.scale.set(2.0, 0.85, 1.0); sph(0.07, toon('#9a4a1a'), { parent: H.lechon, x: 0.26, y: 0.13 }); sph(0.025, toon('#c8302a'), { parent: H.lechon, x: 0.33, y: 0.12 });
        for (let k = 0; k < 6; k++) sph(0.03, toon('#4a9a3a'), { parent: H.lechon, x: -0.25 + k * 0.1, y: 0.04, z: 0.2 * (k % 2 ? 1 : -1) }); }
      H.champ = group({ parent: dt }); for (const x of [-0.42, 0.42]) { const bw = group({ parent: H.champ, x, y: 0.79 }); cyl(0.075, 0.05, 0.06, toon('#f6f6f2'), { parent: bw, y: 0.03 }); cyl(0.068, 0.068, 0.01, toon('#5a2a1a'), { parent: bw, y: 0.055 }); cyl(0.03, 0.03, 0.006, toon('#fbf6ea'), { parent: bw, x: 0.02, y: 0.062 }); }
      H.tapeBox = group({ parent: dt, x: -0.05, y: 0.79, z: 0.05 }); { tbox(0.36, 0.12, 0.22, toon('#b8865a'), { parent: H.tapeBox, y: 0.06 }); tbox(0.37, 0.025, 0.23, toon('#8a5a32'), { parent: H.tapeBox, x: 0.32, y: 0.012, ry: 0.3 });
        for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) tapeMesh(H.tapeBox, -0.13 + k * 0.065, 0.1, -0.06 + r * 0.06, 0, -Math.PI / 2, ['#2a2a30', '#3a2a3a', '#2a3a4a'][(r + k) % 3]).rotation.x = -1.2; }
      H.tapes = group({ parent: dt, y: 0.79 }); for (let k = 0; k < 9; k++) tapeMesh(H.tapes, -0.5 + (k % 5) * 0.12 + (k > 4 ? 0.06 : 0), 0.008 + (k > 4 ? 0.012 : 0), -0.25 + (k > 4 ? 0.1 : 0) + 0.02 * Math.sin(k), 0.2 * Math.sin(k * 3));
      H.player = group({ parent: dt, x: 0.4, y: 0.79, z: -0.1, ry: -0.3 }); { tbox(0.3, 0.1, 0.12, toon('#2a2a30'), { parent: H.player, y: 0.05 }); for (const s of [-1, 1]) cyl(0.04, 0.04, 0.01, toon('#6a6a74'), { parent: H.player, x: s * 0.1, y: 0.05, z: 0.061, rx: Math.PI / 2 }); tbox(0.1, 0.05, 0.01, toon('#a8b0c0'), { parent: H.player, y: 0.05, z: 0.062 });
        H.playerL = sph(0.008, unlit('#ff3a3a'), { parent: H.player, x: 0.12, y: 0.09, z: 0.062 }); tbox(0.02, 0.012, 0.03, toon('#c8c8d0'), { parent: H.player, x: -0.06, y: 0.106 }); } }
    H.dchairsL = [seatC(R, 0.65, 0.9, Math.PI / 2), seatC(R, 2.75, 0.9, -Math.PI / 2), seatC(R, 1.7, 0.15, 0)];
    // kitchen counter along the left wall (stove + pot)
    { const kc = group({ parent: R, x: -3.15, z: 0.9 }); tbox(0.55, 0.88, 1.8, toon('#d8c8a8'), { parent: kc, y: 0.44 }); tbox(0.6, 0.04, 1.84, toon('#9a9a94'), { parent: kc, y: 0.9 }); for (const z of [-0.45, 0.45]) tbox(0.02, 0.6, 0.7, toon('#b8a888'), { parent: kc, x: 0.28, y: 0.45, z });
      tbox(0.42, 0.08, 0.6, toon('#2a2a30'), { parent: kc, y: 0.96, z: -0.4 }); { const pt = mkPot(kc, 0.14, '#b8bec4', '#5a2a1a', true); pt.position.set(0, 1.0, -0.4); } for (let k = 0; k < 3; k++) cyl(0.035, 0.03, 0.12, toon(['#c8302a', '#f2c230', '#3a8a5a'][k]), { parent: kc, x: -0.1, y: 0.98, z: 0.3 + k * 0.12 });
      tbox(0.3, 0.6, 1.6, toon('#c8b088'), { parent: kc, x: -0.12, y: 1.95 }); }
    // door to the next room (right wall), front wall with the open front door
    { const dr = group({ parent: R, x: 3.42, z: -0.7 }); tbox(0.05, 2.05, 0.92, toon('#7a4a2a'), { parent: dr, y: 1.03 }); sph(0.03, toon('#e8c84a'), { parent: dr, x: -0.05, y: 1.0, z: 0.35 }); }
    { const fw = toon('#ffffff', T.wall('#ecd6ac')); H.lornaFront = group({ parent: R }); const FG = H.lornaFront; tbox(3.0, 2.8, 0.15, fw, { parent: FG, x: -2.0, y: 1.4, z: 2.8, tm: 2 }); tbox(2.6, 2.8, 0.15, fw, { parent: FG, x: 2.2, y: 1.4, z: 2.8, tm: 2 }); tbox(1.4, 0.7, 0.15, fw, { parent: FG, x: 0.2, y: 2.45, z: 2.8 });
      plane(1.4, 2.1, unlit('#141a30'), { parent: FG, x: 0.2, y: 1.05, z: 2.9, ry: Math.PI }); }
    for (const [x, z] of [[-1.4, -1.2], [1.6, 0.4]]) bulb(R, x, 2.7, z, H, 1.5, '#ffd49a', 7); }

  // Paolo's room ("ang kabilang kwarto"): bed along the back wall (front edge z -0.65, top 0.48), desk on the right wall
  { const R = room(root, X.kwarto, 3.8, 3.4, 2.5, T.wall('#b8c8d8'), T.wood(), [4, 4]); H.kwartoR = R;
    const bed = group({ parent: R, x: -0.7, z: -1.15 }); tbox(1.9, 0.3, 1.0, toon('#6a4a2a'), { parent: bed, y: 0.15 }); tbox(1.86, 0.16, 0.96, toon('#ffffff', ctex(128, 128, (g, w, h) => { g.fillStyle = '#8ab0d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8c8e8'; for (let y = 0; y < h; y += 24) g.fillRect(0, y, w, 8); })), { parent: bed, y: 0.38 });
    tbox(1.9, 0.6, 0.06, toon('#5a3a1e'), { parent: bed, y: 0.6, z: -0.5 }); for (const x of [-0.5, 0.2]) tbox(0.44, 0.1, 0.28, toon('#f2eee4'), { parent: bed, x, y: 0.5, z: -0.3 });
    { const dk = group({ parent: R, x: 1.5, z: -0.9 }); tbox(0.5, 0.04, 1.0, toon('#ffffff', T.wood()), { parent: dk, y: 0.74 }); for (const [a, b] of [[-0.22, -0.45], [0.22, -0.45], [-0.22, 0.45], [0.22, 0.45]]) tbox(0.04, 0.72, 0.04, toon('#3a2a1e'), { parent: dk, x: a, y: 0.36, z: b });
      for (let k = 0; k < 5; k++) tbox(0.2, 0.03, 0.28, toon(['#c8302a', '#2a6ab0', '#f2c230', '#3a8a5a', '#fbfaf2'][k]), { parent: dk, x: 0.05, y: 0.775 + k * 0.032, z: 0.3, ry: 0.1 * k });
      const lp = group({ parent: dk, x: 0.1, y: 0.76, z: -0.35 }); cyl(0.06, 0.07, 0.02, toon('#2a2a30'), { parent: lp }); cyl(0.01, 0.01, 0.35, toon('#2a2a30'), { parent: lp, y: 0.17 }); cyl(0.05, 0.09, 0.1, toon('#f2e6c8', null, { emissive: new THREE.Color('#5a4a20') }), { parent: lp, y: 0.36 }); }
    windowAt(R, 0.9, 1.55, -1.6, 0.8, 0.8, winNightP()); H.kwWinD = windowAt(R, 0.9, 1.55, -1.595, 0.8, 0.8, winDay()); H.kwWinD.visible = false;
    photo(R, -1.2, 1.7, -1.6, family, 0.3, 0.36);
    { const ds = seatC(R, 0.95, -0.9, -Math.PI / 2, '#2a3a5a'); }
    bulb(R, 0, 2.4, -0.2, H, 1.2, '#ffe0b0', 6); }

  // Grace's condo in Manila: city window, small sofa, lamp
  { const R = room(root, X.condo, 4.2, 3.6, 2.7, T.wall('#e4e6ea'), T.tiles(), [5, 4]); H.condoR = R;
    windowAt(R, 0, 1.55, -1.7, 2.6, 1.5, winCity());
    { const sf = group({ parent: R, x: -1.2, z: -1.3 }); const m = toon('#8a7a9a'); tbox(1.3, 0.14, 0.7, m, { parent: sf, y: 0.36 }); tbox(1.3, 0.5, 0.14, m, { parent: sf, y: 0.66, z: -0.28 }); for (const sx of [-1, 1]) tbox(0.12, 0.28, 0.7, m, { parent: sf, x: sx * 0.65, y: 0.5 }); }
    { const lp = group({ parent: R, x: 1.5, z: -1.4 }); cyl(0.12, 0.14, 0.03, toon('#2a2a30'), { parent: lp }); cyl(0.012, 0.012, 1.5, toon('#2a2a30'), { parent: lp, y: 0.75 }); cyl(0.12, 0.2, 0.26, toon('#fbf2dc', null, { emissive: new THREE.Color('#6a5a30') }), { parent: lp, y: 1.55 }); }
    { const pt = group({ parent: R, x: 1.7, z: 0.6 }); cyl(0.16, 0.13, 0.34, toon('#e8e2d2'), { parent: pt, y: 0.17 }); for (let k = 0; k < 7; k++) sph(0.15, toon('#3f8a4a'), { parent: pt, x: 0.1 * Math.cos(k), y: 0.5 + k * 0.08, z: 0.1 * Math.sin(k) }); }
    bulb(R, 0, 2.6, 0, H, 1.3, '#fff2d8', 7); }

  // Hong Kong flat (flashback): Madam's armchair, the side table, Lorna's little desk with the tape recorder
  { const R = room(root, X.hk, 4.6, 4.0, 2.7, T.wall('#e8e0d0'), T.tiles(), [5, 5]); H.hkR = R;
    windowAt(R, 0.2, 1.6, -1.9, 1.4, 1.1, winCity());
    { const ac = group({ parent: R, x: 1.0, z: -1.2 }); const m = toon('#6a2a2a'), wd = toon('#3a2214'); tbox(0.6, 0.1, 0.55, m, { parent: ac, y: 0.41 }); tbox(0.6, 0.6, 0.1, m, { parent: ac, y: 0.74, z: -0.24 }); for (const sx of [-1, 1]) tbox(0.07, 0.22, 0.55, wd, { parent: ac, x: sx * 0.34, y: 0.56 });
      for (const [a, b] of [[-0.26, -0.22], [0.26, -0.22], [-0.26, 0.22], [0.26, 0.22]]) tbox(0.05, 0.36, 0.05, wd, { parent: ac, x: a, y: 0.18, z: b }); }
    { const st = group({ parent: R, x: 1.75, z: -1.25 }); tbox(0.4, 0.04, 0.4, toon('#3a2214'), { parent: st, y: 0.6 }); tbox(0.05, 0.6, 0.05, toon('#3a2214'), { parent: st, y: 0.3 }); cyl(0.07, 0.05, 0.06, toon('#f6f6f2'), { parent: st, y: 0.65 }); cyl(0.04, 0.04, 0.08, toon('#2a7a5a'), { parent: st, x: 0.12, y: 0.66 }); }
    { const dk = group({ parent: R, x: -1.4, z: -0.85 }); tbox(0.8, 0.04, 0.45, toon('#ffffff', T.wood()), { parent: dk, y: 0.72 }); for (const [a, b] of [[-0.36, -0.19], [0.36, -0.19], [-0.36, 0.19], [0.36, 0.19]]) tbox(0.04, 0.7, 0.04, toon('#5a3a1e'), { parent: dk, x: a, y: 0.35, z: b });
      H.recorder = group({ parent: dk, x: 0.05, y: 0.74 }); tbox(0.24, 0.07, 0.14, toon('#3a3a44'), { parent: H.recorder, y: 0.035 }); tbox(0.1, 0.04, 0.01, toon('#a8b0c0'), { parent: H.recorder, y: 0.04, z: 0.071 }); H.recL = sph(0.008, unlit('#ff3a3a'), { parent: H.recorder, x: 0.09, y: 0.072, z: 0.06 });
      for (let k = 0; k < 3; k++) tapeMesh(dk, -0.26 + k * 0.05, 0.75 + k * 0.012, 0.05, 0.3 * k); const ph = photo(dk, 0.3, 0.9, -0.15, family, 0.14, 0.18); ph.rotation.x = -0.2; }
    seatC(R, -1.4, -1.4, 0, '#3a5a7a');
    { const cb = group({ parent: R, x: -2.0, z: 0.4 }); tbox(0.45, 1.6, 0.9, toon('#8a6a4a'), { parent: cb, y: 0.8 }); }
    bulb(R, 0, 2.6, -0.5, H, 1.4, '#fff0d0', 7); }

  // payphone on the front of Aling Siony's store
  { const G = group({ parent: root, x: X.store - 2.6, y: 0, z: -1.02 }); H.payphone = G; const rd = toon('#c8302a'), dk = toon('#2a2a30');
    tbox(0.34, 0.5, 0.14, rd, { parent: G, y: 1.45 }); tbox(0.24, 0.16, 0.012, toon('#d8dce0'), { parent: G, y: 1.48, z: 0.072 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) tbox(0.04, 0.025, 0.008, toon('#fbfaf2'), { parent: G, x: -0.05 + c * 0.05, y: 1.36 - r * 0.035 + 0.0, z: 0.078 });
    tbox(0.05, 0.012, 0.02, dk, { parent: G, x: 0.1, y: 1.64, z: 0.075 }); tbox(0.42, 0.04, 0.3, toon('#a8241e'), { parent: G, y: 1.75, z: 0.06 });
    H.payHand = group({ parent: G, x: -0.2, y: 1.45, z: 0.06 }); tbox(0.045, 0.22, 0.045, dk, { parent: H.payHand }); for (let k = 0; k < 6; k++) sph(0.007, dk, { parent: G, x: -0.2 + 0.01 * Math.sin(k * 1.7), y: 1.32 - k * 0.03, z: 0.07 });
    H.paySign = plane(0.5, 0.12, new THREE.MeshBasicMaterial({ map: sign('TELEPONO', null, 0.5, 0.12, '#fbfaf2', '#c8302a') }), { parent: G, y: 1.82, z: 0.05 }); H.texts.push(H.paySign);
    const bn = group({ parent: root, x: X.store + 2.9, z: -0.7 }); H.storeBench = bn; tbox(1.3, 0.05, 0.36, toon('#ffffff', T.wood()), { parent: bn, y: 0.45 + 0.12 }); for (const x of [-0.55, 0.55]) tbox(0.06, 0.45, 0.32, toon('#5a3a1e'), { parent: bn, x, y: 0.345 }); }
  // Mother's Day banner for the school hall
  { const mb = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.8), new THREE.MeshBasicMaterial({ map: sign("HAPPY MOTHER'S DAY!", 'SAN ROQUE ELEMENTARY SCHOOL', 3.0, 0.8, '#ffe8f0', '#c8285a'), fog: false })); mb.position.set(X.hall, 3.05, -8.28); root.add(mb); H.texts.push(mb); H.mdayBan = mb; }
  // ================= "HINDI KO SIYA ANAK" =================
  // Mang Ador's talyer: open front (z +2.5) onto the street, the house door on the right wall, workbench + pegboard on the back wall,
  // a motorcycle on its stand (right), tire stacks, Rico's low crate (left, for the floor scene), the bench by the front. The white car parks on the street (z ~5).
  { const G = group({ parent: root, x: X.talyer }); H.talyerG = G;
    const fl = ctex(256, 256, (g, w, h) => { g.fillStyle = '#8e8a82'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#7e7a72', '#9e9a92', '#6a665e']); g.fillStyle = 'rgba(20,20,20,0.35)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 22, 6 + Math.random() * 10, Math.random() * 3, 0, 7); g.fill(); } }, true); fl.repeat.set(4, 3);
    plane(7, 5, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.003 });
    const tin = T.tin('#7a8a94'); tin.repeat.set(3, 1); tbox(7, 3.0, 0.12, toon('#ffffff', tin), { parent: G, y: 1.5, z: -2.5, tm: 2 });
    { const tw = T.wall('#c8b89a'); tbox(0.15, 3.0, 5, toon('#ffffff', tw), { parent: G, x: -3.5, y: 1.5, tm: 2 }); }
    // right wall with a real doorway (z -0.11..0.81, 2.04 high) into a short warm hallway of the house
    { const tw = () => toon('#ffffff', T.wall('#d8c8a8')); tbox(0.15, 3.0, 2.39, tw(), { parent: G, x: 3.5, y: 1.5, z: -1.305, tm: 2 }); tbox(0.15, 3.0, 1.69, tw(), { parent: G, x: 3.5, y: 1.5, z: 1.655, tm: 2 }); tbox(0.15, 0.96, 0.92, tw(), { parent: G, x: 3.5, y: 2.52, z: 0.35, tm: 2 });
      const hw = group({ parent: G, x: 3.5, z: 0.35 }); const wm = toon('#e8c090'); for (const z of [-0.5, 0.5]) tbox(1.3, 2.4, 0.06, wm, { parent: hw, x: 0.7, y: 1.2, z }); tbox(1.3, 0.06, 1.06, toon('#d8b080'), { parent: hw, x: 0.7, y: 2.3 });
      plane(1.3, 1.0, toon('#a87a50'), { parent: hw, x: 0.7, y: 0.004, rx: -Math.PI / 2 }); H.talyerHall = plane(1.0, 2.3, unlit('#ffc070'), { parent: hw, x: 1.34, y: 1.15, ry: -Math.PI / 2 }); bulb(hw, 0.8, 2.15, 0, H, 1.6, '#ffd8a0', 5); }
    tbox(7.4, 0.12, 5.6, toon('#6a7a84'), { parent: G, y: 3.05, z: 0.2, cast: false });
    // fascia over the open front + the roll-up gate (rolled up), outside sign
    tbox(7.2, 0.5, 0.14, toon('#c8302a'), { parent: G, y: 2.8, z: 2.5 }); cyl(0.12, 0.12, 6.8, toon('#7d8a92'), { parent: G, y: 2.5, z: 2.42, rz: Math.PI / 2 });
    H.talyerOut = plane(3.6, 0.42, new THREE.MeshBasicMaterial({ map: sign('TALYER NI MANG ADOR', null, 3.6, 0.42, '#c8302a', '#fff6d8') }), { parent: G, y: 2.8, z: 2.58 }); H.texts.push(H.talyerOut);
    H.talyerSign = plane(2.4, 0.5, new THREE.MeshBasicMaterial({ map: sign('TALYER NI MANG ADOR', 'MOTOR • KOTSE • VULCANIZING', 2.4, 0.5, '#fff6d8', '#c8302a') }), { parent: G, x: 0.6, y: 2.45, z: -2.43 }); H.texts.push(H.talyerSign);
    // workbench + pegboard with tools (back wall, left of center)
    { const wb = group({ parent: G, x: -1.3, z: -2.12 }); tbox(2.0, 0.07, 0.62, toon('#ffffff', T.wood()), { parent: wb, y: 0.9 }); for (const [a, b] of [[-0.92, -0.25], [0.92, -0.25], [-0.92, 0.25], [0.92, 0.25]]) tbox(0.07, 0.88, 0.07, toon('#3a3a40'), { parent: wb, x: a, y: 0.44, z: b });
      tbox(1.9, 0.04, 0.55, toon('#5a5a60'), { parent: wb, y: 0.3 }); tbox(0.3, 0.16, 0.2, toon('#c8302a'), { parent: wb, x: -0.7, y: 1.01 }); tbox(0.24, 0.1, 0.14, toon('#2a6ab0'), { parent: wb, x: 0.55, y: 0.98, z: 0.05 });
      for (let k = 0; k < 4; k++) cyl(0.04, 0.04, 0.12, toon(['#3a8a5a', '#f2c230', '#c8302a', '#8a8a90'][k]), { parent: wb, x: -0.2 + k * 0.12, y: 0.99, z: -0.12 });
      tbox(1.8, 1.0, 0.03, toon('#c8a878'), { parent: wb, y: 1.75, z: -0.3 });
      for (let k = 0; k < 9; k++) { const x = -0.75 + k * 0.19; tbox(0.03, 0.26 + 0.08 * (k % 3), 0.02, toon(k % 2 ? '#8a8a90' : '#c8302a'), { parent: wb, x, y: 1.75, z: -0.27, rz: 0.1 * Math.sin(k) }); } for (let k = 0; k < 4; k++) cyl(0.06, 0.06, 0.02, toon('#5a5a60'), { parent: wb, x: -0.6 + k * 0.4, y: 2.1, z: -0.27, rx: Math.PI / 2 }); }
    // motorcycle on its stand (right side), oil drums, tire stacks, a calendar
    { const mo = mkMotor(G); mo.position.set(1.7, 0, -1.25); mo.rotation.y = 0; mo.visible = true; mo.children.slice(-2).forEach((c) => (c.visible = false)); H.talyerMotor = mo; }
    for (const [x, z] of [[2.95, -2.0], [2.95, -1.4]]) { const dr = group({ parent: G, x, z }); cyl(0.26, 0.26, 0.86, toon(x > 0 && z < -1.7 ? '#2a6ab0' : '#c8302a'), { parent: dr, y: 0.43 }); cyl(0.27, 0.27, 0.04, toon('#5a5a60'), { parent: dr, y: 0.3 }); cyl(0.27, 0.27, 0.04, toon('#5a5a60'), { parent: dr, y: 0.62 }); }
    const tire = (x, y, z, rx = Math.PI / 2) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.1, 10, 22), toon('#1a1a1e')); t.position.set(x, y, z); t.rotation.x = rx; G.add(t); t.castShadow = true; return t; };
    for (let k = 0; k < 4; k++) tire(-3.0, 0.1 + k * 0.2, -1.6); for (let k = 0; k < 3; k++) tire(3.0, 0.1 + k * 0.2, 1.75);
    tire(-3.32, 0.55, 0.3, 0).rotation.y = Math.PI / 2;
    { const cal = ctex(200, 260, (g, w, h) => { g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, 60); g.fillStyle = '#d8d8d0'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillRect(10 + c * 26, 80 + r * 34, 20, 26); }); plane(0.36, 0.46, toon('#ffffff', cal), { parent: G, x: -3.42, y: 1.7, z: -0.6, ry: Math.PI / 2 }); }
    // Rico's low crate (left, front of the tires) and the bench by the front (faces +z, toward the street)
    { const cr = group({ parent: G, x: -2.15, z: -0.35 }); H.crate = cr; const m = toon('#c8a050'); tbox(0.5, 0.4, 0.4, m, { parent: cr, y: 0.2 }); for (const y of [0.1, 0.3]) tbox(0.52, 0.04, 0.42, toon('#a88038'), { parent: cr, y }); }
    { const bn = group({ parent: G, x: -1.6, z: 1.75 }); H.talyerBench = bn; tbox(1.4, 0.06, 0.4, toon('#ffffff', T.wood()), { parent: bn, y: 0.44 }); for (const sx of [-0.6, 0.6]) tbox(0.06, 0.44, 0.36, toon('#3a3a3a'), { parent: bn, x: sx, y: 0.22 }); }
    // the house door (right wall, toward the front): frame + door leaf (opens inward to the house); warm light behind it
    { const dr = group({ parent: G, x: 3.42, z: 0.35 }); H.talyerDoorHole = { visible: true };
      for (const z of [-0.49, 0.49]) tbox(0.06, 2.08, 0.06, toon('#5a3a1e'), { parent: dr, x: -0.03, y: 1.04, z }); tbox(0.06, 0.07, 1.04, toon('#5a3a1e'), { parent: dr, x: -0.03, y: 2.08 });
      H.talyerDoor = group({ parent: dr, x: -0.058, z: -0.46 }); tbox(0.05, 2.04, 0.92, toon('#7a4a2a'), { parent: H.talyerDoor, y: 1.02, z: 0.46 });H.talyerDoor.children[0].userData.dyn = true; sph(0.03, toon('#e8c84a'), { parent: H.talyerDoor, x: -0.05, y: 1.0, z: 0.82 }); }
    // the street outside: asphalt, curb, the opposite houses (so reverse shots never see the void), a lamp post
    const as = T.asphalt(); as.repeat.set(6, 1.4); plane(24, 7, toon('#ffffff', as), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 6.0 });
    tbox(24, 0.12, 0.3, toon('#b8b4aa'), { parent: G, y: 0.06, z: 2.65 });
    for (const [x, c] of [[-6.5, '#e8c8a0'], [-2.2, '#c8d8b0'], [2.2, '#e8b8a8'], [6.5, '#b8c8e0']]) { const hb = group({ parent: G, x, z: 10.2 }); tbox(4.0, 3.4, 1.0, toon('#ffffff', T.wall(c)), { parent: hb, y: 1.7 }); tbox(4.3, 0.3, 1.3, toon('#7a4a3a'), { parent: hb, y: 3.5 });
      for (const wx of [-1.0, 1.0]) { const wn = plane(0.8, 0.7, unlit('#ffe6a8'), { parent: hb, x: wx, y: 1.8, z: -0.51, ry: Math.PI }); H.talyerWins = (H.talyerWins || []).concat(wn); } }
    for (const s of [-1, 1]) { tbox(0.15, 3.0, 1.2, toon('#ffffff', T.wall('#d8d0c0')), { parent: G, x: s * 3.5, y: 1.5, z: 3.2 }); }
    { const lp = group({ parent: G, x: 4.6, z: 3.1 }); cyl(0.05, 0.06, 3.6, toon('#2a2a30'), { parent: lp, y: 1.8 }); tbox(0.5, 0.06, 0.12, toon('#2a2a30'), { parent: lp, x: -0.25, y: 3.6 }); H.talyerLamp = bulb(G, 4.1, 3.5, 3.1, H, 3.0, '#ffd9a0', 10); }
    for (const x of [-1.6, 1.4]) bulb(G, x, 2.85, -0.5, H, 2.2, '#fff0d0', 8);
    // the white car (Dexter's), placed by the story
    H.carW = mkCar(G, '#f2f2f0'); H.carW.visible = false;
    H.carDoors = [0.85, -0.15].map((hx) => { const bm = toon('#f2f2f0'), gl = toon('#3a4a5a'); const hole = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.05, 0.01), unlit('#1c1e24')); hole.position.set(hx - 0.5, 0.86, -0.878); H.carW.add(hole); hole.visible = false;
      const d = group({ parent: H.carW, x: hx, z: -0.884 }); tbox(1.0, 0.6, 0.035, bm, { parent: d, x: -0.5, y: 0.59 }); tbox(0.94, 0.4, 0.02, gl, { parent: d, x: -0.5, y: 1.1, z: 0.04 }); tbox(1.0, 0.04, 0.04, bm, { parent: d, x: -0.5, y: 1.32, z: 0.04 }); tbox(0.04, 0.44, 0.04, bm, { parent: d, x: -0.98, y: 1.1, z: 0.04 });
      tbox(0.12, 0.025, 0.03, toon('#c8ccd0'), { parent: d, x: -0.85, y: 0.8, z: -0.03 }); return { d, hole }; }); }
  // Family Court look for the barangay hall: new back sign and the judge's name plate (toggled by w.court)
  { const R = H.brgyR;
    H.courtSign = plane(3.2, 0.66, new THREE.MeshBasicMaterial({ map: sign('FAMILY COURT', 'REGIONAL TRIAL COURT • SANGAY 12', 3.2, 0.66, '#3a2418', '#f2d890') }), { parent: R, y: 2.62, z: -2.645 }); H.texts.push(H.courtSign);
    H.hukPlate = plane(0.46, 0.09, new THREE.MeshBasicMaterial({ map: sign('HUKOM', null, 0.46, 0.09, '#1a1a1e', '#f2d890') }), { parent: R, x: 0, y: 0.79 + 0.065, z: -1.65 + 0.22 + 0.031, rx: -0.3 }); H.texts.push(H.hukPlate);
    H.gavel = group({ parent: R, x: 0.55, y: 0.81, z: -1.55 }); tbox(0.16, 0.05, 0.05, toon('#5a3418'), { parent: H.gavel, y: 0.04, ry: 0.4 }); cyl(0.01, 0.01, 0.2, toon('#6a4020'), { parent: H.gavel, x: 0.08, y: 0.04, z: 0.05, rz: Math.PI / 2, ry: 0.4 });
    H.courtPapers = group({ parent: R, y: 0.8 }); for (const [x, z] of [[-0.2, -0.6], [0.2, -0.5], [-0.2, 0.7], [0.22, 0.85]]) tbox(0.2, 0.01, 0.28, toon('#fbf8ee'), { parent: H.courtPapers, x, z, ry: 0.2 * Math.sin(x * 9) }); }
  // Father's Day banner for the school hall
  { const fb = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.8), new THREE.MeshBasicMaterial({ map: sign("HAPPY FATHER'S DAY!", 'SAN ROQUE ELEMENTARY SCHOOL', 3.0, 0.8, '#e8f2ff', '#1f4a8a'), fog: false })); fb.position.set(X.hall, 3.05, -8.27); root.add(fb); H.texts.push(fb); H.fdayBan = fb; }
  // ================= "KALAWANG": the mountain road (foot of the mountain at z +24 -> paved -> mud -> river -> dirt -> Sitio Kalinaw at the top, z -64) =================
  { const G = group({ parent: root, x: X.bundok }); H.bundokG = G;
    const grass = ctex(256, 256, (g, w, h) => { g.fillStyle = '#5f9a3e'; g.fillRect(0, 0, w, h); noise(g, w, h, 4000, ['#548a36', '#6aa84a', '#4a7a30', '#78b058'], 3); }, true); grass.repeat.set(30, 34);
    plane(140, 150, toon('#ffffff', grass), { parent: G, rx: -Math.PI / 2, y: -0.002, z: -20 });
    const conc = ctex(256, 512, (g, w, h) => { g.fillStyle = '#b4b0a6'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#a8a49a', '#c0bcb2', '#9a968c']); g.fillStyle = '#8a867c'; for (let y = 0; y < h; y += 128) g.fillRect(0, y, w, 3); g.fillRect(w / 2 - 1, 0, 3, h); g.fillStyle = 'rgba(60,50,40,0.25)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20, 8, 0, 0, 7); g.fill(); } }, true); conc.repeat.set(1, 6);
    plane(5, 32, toon('#ffffff', conc), { parent: G, rx: -Math.PI / 2, y: 0.004, z: 9 });
    const mudT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, w, h); noise(g, w, h, 6000, ['#5a3e22', '#7a5632', '#4a321c', '#84603a'], 4); g.strokeStyle = 'rgba(40,26,14,0.55)'; g.lineWidth = 18; for (const x of [w * 0.3, w * 0.7]) { g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + 10 * Math.sin(y * 0.03), y); g.stroke(); }
      g.fillStyle = 'rgba(150,130,110,0.35)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 40, 8 + Math.random() * 14, Math.random(), 0, 7); g.fill(); } }, true); mudT.repeat.set(1, 3);
    plane(6.5, 21, new THREE.MeshPhongMaterial({ color: '#ffffff', map: mudT, shininess: 45, specular: '#3a3026' }), { parent: G, rx: -Math.PI / 2, y: 0.005, z: -16 });
    for (const [x, z, r] of [[-0.9, -9, 0.9], [1.1, -13, 1.2], [-0.6, -18.5, 1.4], [0.9, -22, 1.0], [-1.4, -24.5, 0.8]]) { const pd = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshPhongMaterial({ color: '#6a6658', shininess: 120, transparent: true, opacity: 0.85 })); pd.rotation.x = -Math.PI / 2; pd.position.set(x, 0.008, z); pd.scale.set(1, 0.55, 1); pd.userData.noND = true; G.add(pd); }
    const dirt = ctex(256, 512, (g, w, h) => { g.fillStyle = '#9a7a52'; g.fillRect(0, 0, w, h); noise(g, w, h, 4000, ['#8a6a44', '#aa8a60', '#7a5c3a'], 3); g.fillStyle = 'rgba(60,40,20,0.3)'; for (const x of [w * 0.3, w * 0.7]) g.fillRect(x - 8, 0, 16, h); }, true); dirt.repeat.set(1, 4);
    plane(5, 20, toon('#ffffff', dirt), { parent: G, rx: -Math.PI / 2, y: 0.004, z: -42 });
    // the river (knee-deep): bed + moving water surface + rocks on both banks
    plane(46, 7, toon('#4a4434'), { parent: G, rx: -Math.PI / 2, y: 0.006, z: -29 });
    const wt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#6a8a90'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(230,240,245,0.55)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 5, x + 30, y); g.stroke(); } }, true); wt.repeat.set(8, 1.4);
    H.water = plane(46, 6.2, new THREE.MeshPhongMaterial({ color: '#ffffff', map: wt, transparent: true, opacity: 0.86, shininess: 110 }), { parent: G, rx: -Math.PI / 2, y: 0.4, z: -29 }); H.water.userData.noND = true; H.waterT = wt;
    const rockM = [toon('#7a7a74'), toon('#8a8478'), toon('#6a6a66')]; const rock = (x, z, r, par = G) => { const m = sph(r, rockM[Math.abs(Math.round(x * 7 + z)) % 3], { parent: par, x, y: r * 0.35, z, seg: 8 }); m.scale.set(1.2, 0.7, 1); return m; };
    for (let k = 0; k < 16; k++) { const s = k % 2 ? 1 : -1; rock(s * (3.2 + (k * 1.7) % 9), k < 8 ? -25.6 - (k % 3) * 0.3 : -32.4 + (k % 3) * 0.3, 0.3 + (k % 4) * 0.12); }
    // trees and coconut palms along the road, hills and the mountain behind
    const tree = (x, z, k = 1) => { const t = group({ parent: G, x, z, s: k }); cyl(0.14, 0.2, 2.6, toon('#6a4a2a'), { parent: t, y: 1.3 }); for (let i = 0; i < 6; i++) sph(0.85 + 0.15 * (i % 3), toon(i % 2 ? '#3f7a32' : '#4f8e3c'), { parent: t, x: 0.7 * Math.cos(i * 1.05), y: 2.9 + 0.35 * (i % 2), z: 0.6 * Math.sin(i * 1.05), seg: 10 }); };
    const palm = (x, z, k = 1) => { const t = group({ parent: G, x, z, s: k }); for (let i = 0; i < 6; i++) cyl(0.12 - i * 0.008, 0.13 - i * 0.008, 0.8, toon(i % 2 ? '#8a6a44' : '#7a5c3a'), { parent: t, x: 0.06 * i * i * 0.1, y: 0.4 + i * 0.78, rz: -0.03 * i });
      for (let i = 0; i < 7; i++) { const a = i * 0.9; const fr = tbox(2.2, 0.03, 0.42, toon(i % 2 ? '#4a8a34' : '#5a9a3e'), { parent: t, x: Math.cos(a) * 0.9 + 0.2, y: 4.85, z: Math.sin(a) * 0.9, ry: -a, rz: -0.5 }); fr.castShadow = true; } };
    for (let z = 22; z > -64; z -= 5.5) { if (z < -24 && z > -34) continue; const j = Math.abs(Math.round(z)) % 3; for (const s of [-1, 1]) { const x = s * (4.6 + j * 1.6 + (s > 0 ? 0.8 : 0)); if (z < -50 && Math.abs(x) < 9) continue; if (z > 12 && Math.abs(x) < 7) continue; (j === 1 ? palm : tree)(x, z + s * 1.3, 0.9 + 0.1 * j); } }
    for (let k = 0; k < 18; k++) { const s = k % 2 ? 1 : -1, z = 30 - k * 7, x = s * (22 + (k * 13) % 14); const h = 9 + (k * 7) % 8; cone(7 + (k % 3) * 2, h, toon(k % 3 ? '#4a7a3a' : '#3e6a32'), { parent: G, x, y: h / 2 - 0.3, z, seg: 9 }); }
    for (const [x, z, h, r] of [[0, -110, 34, 40], [-30, -100, 26, 30], [34, -96, 24, 28]]) cone(r, h, toon('#3a5a36'), { parent: G, x, y: h / 2 - 0.5, z, seg: 10 });
    // houses: a nipa hut kit (stilts, sawali walls, thatch), with windows that glow at night
    H.kalWins = [];
    const nipa = (x, z, ry, c = '#c8a870') => { const h = group({ parent: G, x, z, ry }); for (const [a, b] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) cyl(0.07, 0.07, 0.8, toon('#6a4a2a'), { parent: h, x: a, y: 0.4, z: b });
      const saw = ctex(256, 256, (g, w, hh) => { g.fillStyle = c; g.fillRect(0, 0, w, hh); g.strokeStyle = 'rgba(120,90,50,0.6)'; g.lineWidth = 3; for (let i = 0; i < w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 16, hh); g.moveTo(i + 16, 0); g.lineTo(i, hh); g.stroke(); } }, true); saw.repeat.set(2, 1);
      tbox(2.8, 1.9, 2.4, toon('#ffffff', saw), { parent: h, y: 1.75 }); tbox(2.9, 0.08, 2.5, toon('#7a5432'), { parent: h, y: 0.82 });
      const th = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.5, 4), toon('#a8885a')); th.position.y = 3.4; th.rotation.y = Math.PI / 4; th.scale.set(1.25, 1, 1.05); th.castShadow = true; h.add(th);
      for (const wx of [-0.7, 0.7]) { const wn = plane(0.6, 0.55, unlit('#ffd88a'), { parent: h, x: wx, y: 1.9, z: 1.215 }); H.kalWins.push(wn); plane(0.6, 0.55, toon('#3a2a1a'), { parent: h, x: wx, y: 1.9, z: 1.212 }); }
      tbox(0.7, 1.4, 0.04, toon('#7a5432'), { parent: h, x: 0, y: 1.5, z: 1.22 }); for (let k = 0; k < 4; k++) tbox(0.8, 0.05, 0.25, toon('#8a6a44'), { parent: h, y: 0.2 * k + 0.1, z: 1.4 + (3 - k) * 0.22 }); return h; };
    // foot of the mountain: the relief tent, rice sacks, the road sign, two houses, the start line
    { const tn = group({ parent: G, x: -6.2, z: 17.5 }); for (const [a, b] of [[-1.5, -1.1], [1.5, -1.1], [-1.5, 1.1], [1.5, 1.1]]) cyl(0.04, 0.04, 2.3, toon('#8a8e94'), { parent: tn, x: a, y: 1.15, z: b });
      tbox(3.3, 0.05, 2.6, toon('#2a6ab0'), { parent: tn, y: 2.35, rz: 0.04 }); tbox(1.8, 0.05, 0.7, toon('#ffffff', T.wood()), { parent: tn, y: 0.75, z: -0.5 }); for (const x of [-0.8, 0.8]) tbox(0.05, 0.75, 0.6, toon('#5a5a60'), { parent: tn, x, y: 0.37, z: -0.5 });
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.42), new THREE.MeshBasicMaterial({ map: sign('RELIEF OPERATIONS', 'BRGY. CONDRING', 2.8, 0.42, '#fbf8ee', '#1f4a8a') })); ban.position.set(0, 2.05, 1.13); tn.add(ban); H.texts.push(ban); H.reliefBan = ban;
      H.reliefSacks = group({ parent: tn, x: 0.2, z: 0.0 }); for (let i = 0; i < 9; i++) { const sk = mkSackP(H.reliefSacks); sk.position.set(-0.5 + (i % 3) * 0.42, 0.1 + Math.floor(i / 3) * 0.2, 0.3 - (i % 2) * 0.05); } }
    { const sp = group({ parent: G, x: 3.1, z: 12.5 }); cyl(0.04, 0.04, 2.2, toon('#8a8e94'), { parent: sp, y: 1.1 }); const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.5), new THREE.MeshBasicMaterial({ map: sign('SITIO CONDRING', '6 KM PAAKYAT', 1.3, 0.5, '#1f6a3a', '#ffffff') })); sg.position.set(0, 2.05, 0.07); sp.add(sg); H.texts.push(sg); H.kmSign = sg; }
    nipa(-8.5, 21, Math.PI / 2, '#d0b078'); nipa(8.8, 18.5, -Math.PI / 2, '#c8a46a'); nipa(7.5, -12, -Math.PI / 2, '#c0a070');
    tbox(5, 0.01, 0.25, toon('#fbfbf8'), { parent: G, y: 0.012, z: 14 });
    // the landslide after the typhoon (line 24 only): rocks and a fallen tree across the mud road
    H.slide = group({ parent: G, z: -10 }); for (let k = 0; k < 14; k++) rock(-2.6 + (k * 0.41) % 5.2, (k % 3) * 0.6 - 0.6, 0.35 + (k % 4) * 0.15, H.slide); cyl(0.25, 0.3, 7, toon('#5a3e24'), { parent: H.slide, y: 0.35, z: 0.8, rz: Math.PI / 2, ry: 0.25 }); for (let k = 0; k < 4; k++) sph(0.7, toon('#3f7a32'), { parent: H.slide, x: 3 + k * 0.4, y: 0.6, z: 0.8 + (k % 2) * 0.6, seg: 8 }); H.slide.visible = false;
    // Sitio Kalinaw at the top: the arch, a clearing, nipa houses, a sari-sari table, a basketball hoop
    { const ar = group({ parent: G, z: -49 }); for (const s of [-1, 1]) cyl(0.12, 0.12, 3.6, toon('#7a5432'), { parent: ar, x: s * 2.9, y: 1.8 }); tbox(6.2, 0.18, 0.2, toon('#7a5432'), { parent: ar, y: 3.5 });
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.56), new THREE.MeshBasicMaterial({ map: sign('SITIO CONDRING', 'MALIGAYANG PAGDATING SA', 3.4, 0.56, '#f2e6c0', '#7a3a1a') })); sg.position.set(0, 3.1, 0.12); ar.add(sg); H.texts.push(sg); H.sitioSign = sg; const sg2 = sg.clone(); sg2.material = new THREE.MeshBasicMaterial({ map: sign('SITIO CONDRING', 'INGAT SA PAGBABA', 3.4, 0.56, '#f2e6c0', '#7a3a1a') }); sg2.position.set(0, 3.1, -0.12); sg2.rotation.y = Math.PI; ar.add(sg2); H.texts.push(sg2); }
    plane(22, 16, toon('#ffffff', dirt), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -58 });
    nipa(-7.2, -55, Math.PI / 2); nipa(7.4, -54, -Math.PI / 2, '#d0b078'); nipa(-6.5, -62.5, Math.PI / 2 - 0.3, '#c0a070'); nipa(6.8, -62, -Math.PI / 2 + 0.3); nipa(0.5, -66.5, 0, '#c8a46a');
    { const hp = group({ parent: G, x: -3.6, z: -61 }); cyl(0.06, 0.06, 3.0, toon('#5a5e66'), { parent: hp, y: 1.5 }); tbox(1.0, 0.7, 0.04, toon('#fbfbf8'), { parent: hp, y: 3.0, z: 0.25 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 6, 18), toon('#e0602a')); rim.rotation.x = Math.PI / 2; rim.position.set(0, 2.8, 0.5); hp.add(rim); }
    for (const [x, z] of [[3.2, -60], [-2.6, -57]]) { const lp = group({ parent: G, x, z }); cyl(0.05, 0.06, 4.2, toon('#6a4a2a'), { parent: lp, y: 2.1 }); bulb(G, x, 4.0, z + 0.2, H, 3.0, '#ffd8a0', 12); }
    // moving bits: mud spray, river splash, the winch cable
    const sprayM = toon('#5a3e22'); H.spray = group({ parent: root }); for (let i = 0; i < 28; i++) sph(0.05 + (i % 3) * 0.025, sprayM, { parent: H.spray, seg: 6, cast: false }); H.spray.visible = false;
    const splM = new THREE.MeshPhongMaterial({ color: '#e8f2f6', transparent: true, opacity: 0.85 }); H.splash = group({ parent: root }); for (let i = 0; i < 30; i++) { const m = sph(0.05 + (i % 3) * 0.03, splM, { parent: H.splash, seg: 6, cast: false }); m.userData.noND = true; } H.splash.visible = false;
    H.cable = cyl(0.012, 0.012, 1, toon('#2a2a2e'), { parent: root, seg: 6 }); H.cable.visible = false;
  }
  // the welding shop (Mang Ador's talyer dressed as Lolo Ising's hinangan): new signs, sparks
  { const G = H.talyerG; H.hinOut = plane(3.6, 0.42, new THREE.MeshBasicMaterial({ map: sign('HINANGAN NI LOLO ISING', null, 3.6, 0.42, '#2a5a3a', '#fff6d8') }), { parent: G, y: 2.8, z: 2.59 }); H.texts.push(H.hinOut);
    H.hinSign = plane(2.4, 0.5, new THREE.MeshBasicMaterial({ map: sign('HINANGAN NI LOLO ISING', 'WELDING • GATE • RIHAS', 2.4, 0.5, '#fff6d8', '#2a5a3a') }), { parent: G, x: 0.6, y: 2.45, z: -2.42 }); H.texts.push(H.hinSign);
    H.sparks = group({ parent: root }); for (let i = 0; i < 18; i++) sph(0.012 + (i % 3) * 0.006, unlit(i % 3 ? '#ffe070' : '#fff8e0'), { parent: H.sparks, seg: 5, cast: false }); H.sparkL = new THREE.PointLight('#bfe0ff', 0, 5, 1.2); H.sparks.add(H.sparkL); H.sparks.visible = false; }
  // school: the college sign in front of the old one
  { H.colSign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.44), new THREE.MeshBasicMaterial({ map: sign('SAN ISIDRO COLLEGE', null, 4.6, 0.44, '#1f3f7a', '#f2d24a') })); H.colSign.position.set(X.gate, 3.45, -0.765); root.add(H.colSign); H.texts.push(H.colSign); }
  // ================= "SINANGLA KO ANG SINGSING" =================
  // KANTO (street, fronts face +z): back row of facades at z -3.2: barangay hall (x -9.5..-6), Sanglaan ni Aling Mercy (x -5.6..-1.0),
  // the small store (x -0.6..3.2: shutter = vacant, open = "Kakanin ni Carla"), the palengke entrance (x 4..12). Sidewalk z -3.1..-1.6, road z -1.6..5.
  // Carla's kakanin stall in front of the palengke (table centre x 7.6, z -1.15, top y 0.8). Opposite row of houses at z +6.4 for reverse shots.
  { const G = group({ parent: root, x: X.kanto }); H.kantoG = G;
    const asp = T.asphalt(); asp.repeat.set(8, 3); plane(30, 7, toon('#ffffff', asp), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 1.7 });
    const sw = ctex(256, 128, (g, w, h) => { g.fillStyle = '#c8c2b4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8a294'; g.lineWidth = 3; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } noise(g, w, h, 500, ['#bab4a6', '#d4cec0']); }, true); sw.repeat.set(12, 1);
    plane(30, 1.6, toon('#ffffff', sw), { parent: G, rx: -Math.PI / 2, y: 0.004, z: -2.4 }); tbox(30, 0.1, 0.12, toon('#b0a898'), { parent: G, y: 0.05, z: -1.6, cast: false });
    plane(30, 1.4, toon('#ffffff', sw), { parent: G, rx: -Math.PI / 2, y: 0.004, z: 5.6 }); tbox(30, 0.1, 0.12, toon('#b0a898'), { parent: G, y: 0.05, z: 4.9, cast: false });
    // barangay hall
    const bg = group({ parent: G, x: -7.75, z: -3.2 }); tbox(3.5, 3.4, 0.3, toon('#ffffff', T.wall('#f2f0e6')), { parent: bg, y: 1.7, tm: 2 }); tbox(3.6, 0.18, 0.5, toon('#2a5aa0'), { parent: bg, y: 3.0, z: 0.25 });
    plane(1.0, 2.1, toon('#2a2220'), { parent: bg, x: 0.6, y: 1.05, z: 0.153 }); H.brgyDoor = group({ parent: bg, x: 0.1, z: 0.16 }); tbox(1.0, 2.1, 0.06, toon('#7a5a3a'), { parent: H.brgyDoor, x: 0.5, y: 1.05 }); windowAt(bg, -0.9, 1.6, 0.16, 0.9, 0.8, winDay());
    H.brgyS = plane(3.0, 0.42, new THREE.MeshBasicMaterial({ map: sign('BARANGAY SAN ROQUE', null, 3.0, 0.42, '#fbfbf8', '#2a5aa0') }), { parent: bg, y: 2.55, z: 0.17 }); H.texts.push(H.brgyS);
    for (const x of [-1.5, 1.5]) cyl(0.04, 0.04, 2.6, toon('#2a5aa0'), { parent: bg, x, y: 1.3, z: 0.55 });
    // Sanglaan ni Aling Mercy: green facade, glass door, grilled window, gold trim
    const pw = group({ parent: G, x: -3.3, z: -3.2 }); tbox(4.6, 3.4, 0.3, toon('#ffffff', T.wall('#d8ead8')), { parent: pw, y: 1.7, tm: 2 }); tbox(4.7, 0.12, 0.34, toon('#c8a040'), { parent: pw, y: 2.92, z: 0.02 });
    tbox(4.7, 0.5, 0.2, toon('#2a6a5a'), { parent: pw, y: 0.25, z: 0.1 });
    const pd = group({ parent: pw, x: 1.2, z: 0.16 }); tbox(1.0, 2.15, 0.05, toon('#2a6a5a'), { parent: pd, y: 1.08 }); plane(0.8, 1.7, new THREE.MeshPhongMaterial({ color: '#bfe0e8', transparent: true, opacity: 0.7, shininess: 100 }), { parent: pd, y: 1.15, z: 0.03 });
    cyl(0.015, 0.015, 0.4, toon('#c8a040'), { parent: pd, x: -0.3, y: 1.05, z: 0.06 });
    const pwin = group({ parent: pw, x: -0.8, y: 1.55, z: 0.16 }); plane(1.8, 1.1, new THREE.MeshPhongMaterial({ color: '#cfe6ea', shininess: 90 }), { parent: pwin }); for (let k = 0; k <= 12; k++) cyl(0.01, 0.01, 1.1, toon('#c8a040'), { parent: pwin, x: -0.9 + k * 0.15, z: 0.02, cast: false });
    H.pawnS = plane(4.2, 0.5, new THREE.MeshBasicMaterial({ map: sign('SANGLAAN NI ALING MERCY', null, 4.2, 0.5, '#2a6a5a', '#f2d870') }), { parent: pw, y: 2.55, z: 0.17 }); H.texts.push(H.pawnS);
    // the small store beside the sanglaan
    const st = group({ parent: G, x: 1.3, z: -3.2 }); H.storeG = st; tbox(3.8, 3.4, 0.3, toon('#ffffff', T.wall('#f6e6c8')), { parent: st, y: 1.7, tm: 2 });
    H.storeShut = tbox(3.0, 2.3, 0.06, toon('#ffffff', T.shutter()), { parent: st, y: 1.15, z: 0.17 });
    H.storeOpen = group({ parent: st }); { const o = H.storeOpen; tbox(3.0, 2.3, 0.05, toon('#3a2a22'), { parent: o, y: 1.15, z: 0.16 });
      for (const y of [0.9, 1.45]) { tbox(2.8, 0.04, 0.3, toon('#ffffff', T.wood()), { parent: o, y, z: 0.3 }); for (let k = 0; k < 5; k++) { const b = mkBilao(o); b.visible = true; b.scale.setScalar(0.55); b.position.set(-1.1 + k * 0.55, y + 0.03, 0.3); } }
      const ct = group({ parent: o, z: 1.25 }); tbox(2.6, 0.86, 0.55, toon('#ffffff', T.wood()), { parent: ct, y: 0.43 }); tbox(2.7, 0.05, 0.62, toon('#f2ead8'), { parent: ct, y: 0.88 });
      for (let k = 0; k < 3; k++) { const b = mkBilao(ct); b.visible = true; b.scale.setScalar(0.7); b.position.set(-0.8 + k * 0.8, 0.91, 0); }
      for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { const c = ['#fbf8ee', '#8a4a1e', '#c86ab0'][k]; const p = cyl(0.035, 0.035, 0.03, toon(c), { parent: ct, x: -0.8 + k * 0.8 + 0.1 * Math.cos(i), y: 0.95, z: 0.1 * Math.sin(i), cast: false }); }
      tbox(3.4, 0.05, 1.3, toon('#ffffff', T.awning()), { parent: o, y: 2.55, z: 0.95, rx: 0.18, cast: false });
      H.storeS = plane(3.2, 0.55, new THREE.MeshBasicMaterial({ map: sign('KAKANIN NI CARLA', 'PUTO • KUTSINTA • SAPIN-SAPIN', 3.2, 0.55, '#f6ead0', '#8a2a5a') }), { parent: st, y: 2.95, z: 0.17 }); H.texts.push(H.storeS);
      H.storeC = plane(0.5, 0.5, new THREE.MeshBasicMaterial({ map: ctex(256, 256, (g, w, h) => { g.fillStyle = '#8a2a5a'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#f6ead0'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke(); g.fillStyle = '#f6ead0'; g.font = 'bold 150px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', 128, 136); }) , transparent: true }), { parent: o, x: -1.25, y: 1.95, z: 0.2 }); }
    // the palengke entrance
    const pk = group({ parent: G, x: 8.0, z: -3.2 }); tbox(8.0, 4.0, 0.3, toon('#ffffff', T.wall('#e8d8b0')), { parent: pk, y: 2.0, tm: 3 });
    { const tx = ctex(800, 520, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a5a4a'); gr.addColorStop(0.55, '#9a8468'); gr.addColorStop(1, '#7a6a58'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#5a4a3a'; for (let x = 0; x < w; x += 100) g.fillRect(x, 0, 6, 150);                                     // roof trusses
      for (let i = 0; i < 7; i++) { const x = 60 + i * 115; g.strokeStyle = '#3a2a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 120); g.stroke(); g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(x, 128, 11, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,160,0.25)'; g.beginPath(); g.arc(x, 135, 46, 0, 7); g.fill(); }
      const prod = [['#d83a2a', '#e8602a'], ['#4a9a3a', '#7ac04a'], ['#f2c230', '#e8a030'], ['#c86ab0', '#8a4a9a'], ['#e8e0d0', '#c8b8a0'], ['#d8402a', '#f2d24a']];
      for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const x = 20 + i * 132 + row * 40, y = row ? 330 : 250, ww = 110, s2 = row ? 1 : 0.8;
        g.fillStyle = ['#2a7a9a', '#c84a3a', '#3a8a4a', '#e8a030', '#6a4a9a', '#2a6ab0'][(i + row) % 6]; g.fillRect(x, y - 70 * s2, ww * s2, 14);            // awning
        g.fillStyle = '#8a6a4a'; g.fillRect(x, y, ww * s2, 60 * s2); g.fillStyle = '#6a4e36'; g.fillRect(x, y + 60 * s2, ww * s2, 8);                    // counter
        const [c1, c2] = prod[(i + row * 2) % 6]; for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? c1 : c2; g.beginPath(); g.arc(x + 10 + (k % 5) * 20 * s2, y - 4 - Math.floor(k / 5) * 12, 9 * s2, 0, 7); g.fill(); } }
      for (let i = 0; i < 9; i++) { const x = 40 + i * 88 + (i % 2) * 20, y = 470 + (i % 3) * 10, c = ['#3a5a8a', '#c8384a', '#e8b830', '#4a8a5a', '#8a5a9a'][i % 5];   // shoppers (simple silhouettes)
        g.fillStyle = c; g.fillRect(x - 13, y - 62, 26, 46); g.fillStyle = '#b8845a'; g.beginPath(); g.arc(x, y - 76, 13, 0, 7); g.fill(); g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(x, y - 80, 13, Math.PI, 0); g.fill(); g.fillStyle = '#3a3440'; g.fillRect(x - 11, y - 16, 9, 26); g.fillRect(x + 2, y - 16, 9, 26); }
    }); const ip = plane(4.0, 2.6, new THREE.MeshBasicMaterial({ map: tx }), { parent: pk, y: 1.3, z: 0.16 }); ip.userData.noND = true; ip.userData.keepTex = true; } for (const x of [-2.1, 2.1]) tbox(0.3, 2.8, 0.4, toon('#c8a870'), { parent: pk, x, y: 1.4, z: 0.2 });
    for (let k = 0; k < 4; k++) { const s = group({ parent: pk, x: -1.4 + k * 0.95, z: -0.1 }); tbox(0.7, 0.5, 0.05, toon(['#d83a3a', '#2a8a4a', '#2a6ab0', '#e8a030'][k]), { parent: s, y: 2.2, z: 0.2, cast: false }); }
    H.palS = plane(4.0, 0.56, new THREE.MeshBasicMaterial({ map: sign('PALENGKE NG SAN ROQUE', null, 4.0, 0.56, '#b8402a', '#fbf2d8') }), { parent: pk, y: 3.25, z: 0.17 }); H.texts.push(H.palS);
    // Carla's kakanin stall (table, bilao of puto / kutsinta / sapin-sapin, a big umbrella, a stool behind)
    H.stall = group({ parent: G, x: 7.6, z: -1.15 }); { const s = H.stall; tbox(1.5, 0.04, 0.66, toon('#f6f2e4'), { parent: s, y: 0.8 }); for (const [a, b] of [[-0.68, -0.28], [0.68, -0.28], [-0.68, 0.28], [0.68, 0.28]]) cyl(0.022, 0.022, 0.78, toon('#7a5a3a'), { parent: s, x: a, z: b, y: 0.39 });
      tbox(1.52, 0.3, 0.02, toon('#ffffff', T.awning()), { parent: s, y: 0.66, z: 0.34, cast: false });
      const kk = [['#fbf8ee', 0.035], ['#8a4a1e', 0.035], ['sapin', 0.05]]; for (let k = 0; k < 3; k++) { const b = mkBilao(s); b.visible = true; b.scale.setScalar(0.78); b.position.set(-0.48 + k * 0.48, 0.82, 0);
        for (let i = 0; i < 7; i++) { const x = -0.48 + k * 0.48 + (i ? 0.1 * Math.cos(i * 0.9) : 0), z = i ? 0.1 * Math.sin(i * 0.9) : 0;
          if (kk[k][0] === 'sapin') { const g2 = group({ parent: s, x, y: 0.85, z }); ['#f2ead8', '#c86ab0', '#f2c230'].forEach((c, j) => tbox(0.07, 0.016, 0.07, toon(c), { parent: g2, y: j * 0.016, cast: false })); }
          else cyl(kk[k][1], kk[k][1] * 0.9, 0.03, toon(kk[k][0]), { parent: s, x, y: 0.86, z, cast: false }); } }
      cyl(0.025, 0.025, 2.3, toon('#5a5a60'), { parent: s, x: 0.85, y: 1.15, z: -0.45 }); const um = cone(1.3, 0.45, toon('#ffffff', ctex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#fbf6e6' : '#8a3a8a'; g.fillRect(x, 0, 32, h); } })), { parent: s, seg: 16, x: 0.85, y: 2.42, z: -0.45, cast: false });
      const stl = group({ parent: s, x: 0.55, z: -0.62 }); cyl(0.16, 0.14, 0.04, toon('#2a6ab0'), { parent: stl, y: 0.44 }); for (let k = 0; k < 4; k++) cyl(0.014, 0.02, 0.44, toon('#2a6ab0'), { parent: stl, x: 0.1 * Math.cos(k * 1.57 + 0.78), z: 0.1 * Math.sin(k * 1.57 + 0.78), y: 0.22 });
      H.stallS = plane(1.2, 0.28, new THREE.MeshBasicMaterial({ map: sign('KAKANIN • ₱10', null, 1.2, 0.28, '#fbf6e6', '#8a3a8a') }), { parent: s, y: 0.66, z: 0.355 }); H.texts.push(H.stallS); }
    const mkMS = (x, z, cols, umC) => { const s = group({ parent: G, x, z }); tbox(1.4, 0.04, 0.62, toon('#e8dcc0'), { parent: s, y: 0.8 }); tbox(1.42, 0.34, 0.02, toon(umC), { parent: s, y: 0.64, z: 0.31, cast: false });
      for (const [a, b] of [[-0.64, -0.26], [0.64, -0.26], [-0.64, 0.26], [0.64, 0.26]]) cyl(0.022, 0.022, 0.78, toon('#7a5a3a'), { parent: s, x: a, z: b, y: 0.39 });
      for (let k = 0; k < 3; k++) { const bx = group({ parent: s, x: -0.44 + k * 0.44, y: 0.82 }); tbox(0.38, 0.1, 0.4, toon('#c8a060'), { parent: bx, y: 0.05 });
        for (let i = 0; i < 8; i++) sph(0.055, toon(cols[(k + i) % cols.length]), { parent: bx, x: -0.12 + (i % 4) * 0.08, y: 0.13 + (i > 3 ? 0.05 : 0), z: i > 3 ? 0.04 : -0.06, cast: false, seg: 8 }); }
      cyl(0.025, 0.025, 2.3, toon('#5a5a60'), { parent: s, x: -0.75, y: 1.15, z: -0.4 }); cone(1.2, 0.42, toon(umC), { parent: s, seg: 14, x: -0.75, y: 2.42, z: -0.4, cast: false }); return s; };
    H.mStalls = [mkMS(5.0, -1.2, ['#d83a2a', '#f2c230', '#e86a2a', '#7ac04a'], '#2a7a9a'), mkMS(10.5, -1.25, ['#4a9a3a', '#7ac04a', '#c86ab0', '#e8e0d0'], '#c84a3a')];
    // lamp posts, plants, a parked tricycle-free curb; the houses across the road
    for (const x of [-11, -1.0, 9.5]) { const lp = group({ parent: G, x, z: -1.75 }); cyl(0.05, 0.06, 4.2, toon('#4a5a64'), { parent: lp, y: 2.1 }); tbox(0.6, 0.06, 0.12, toon('#4a5a64'), { parent: lp, x: 0.3, y: 4.15 }); bulb(G, x + 0.55, 4.05, -1.75, H, 2.2, '#ffd8a0', 10); }
    for (const x of [-5.9, 3.6]) { const pt = group({ parent: G, x, z: -2.75 }); cyl(0.2, 0.15, 0.4, toon('#b8643a'), { parent: pt, y: 0.2 }); for (let k = 0; k < 6; k++) sph(0.16, toon('#4f8a4a'), { parent: pt, x: 0.1 * Math.cos(k), y: 0.55 + k * 0.06, z: 0.1 * Math.sin(k) }); }
    const hc = ['#e8c8a0', '#c8d8e8', '#f2d8d8', '#d8e8c8', '#f0e0b0']; for (let k = 0; k < 6; k++) { const h = group({ parent: G, x: -12.5 + k * 5, z: 6.6, ry: Math.PI }); tbox(4.6, 3.2, 0.3, toon('#ffffff', T.wall(hc[k % 5])), { parent: h, y: 1.6, tm: 2 }); tbox(0.9, 2.0, 0.06, toon('#6a4a2a'), { parent: h, x: 1.2, y: 1.0, z: 0.16 }); windowAt(h, -0.9, 1.6, 0.16, 1.0, 0.8, winDay()); tbox(4.8, 0.08, 0.8, toon('#ffffff', T.tin('#8a5a3a')), { parent: h, y: 3.1, z: 0.4, rx: -0.2, cast: false }); }
    { const nt = winNightP(); H.kWins = []; G.traverse((m) => { if (m.isMesh && m.material && m.material.isMeshBasicMaterial && m.material.map && m.userData.noND && !m.userData.keepTex && m.geometry.type === 'PlaneGeometry' && m.parent && m.parent.parent && m !== H.palS) H.kWins.push([m, m.material.map]); }); H.kWinN = nt; }
    H.broom = group({ parent: root }); cyl(0.015, 0.015, 1.2, toon('#c8a060'), { parent: H.broom, y: 0.6 }); const br = cone(0.12, 0.35, toon('#d8c080'), { parent: H.broom, seg: 10, y: 0.15 }); br.rotation.x = Math.PI; H.broom.visible = false;
    H.leaves = group({ parent: G }); for (let i = 0; i < 26; i++) { const l = sph(0.05, toon(i % 3 ? '#a8843a' : '#6a8a3a'), { parent: H.leaves, x: -4 + (i * 1.37) % 8, y: 0.012, z: 0.3 + (i * 0.61) % 2.6, cast: false, seg: 6 }); l.scale.set(1.4, 0.15, 0.8); } H.leaves.visible = false;
  }
  // SANGLAAN interior: customer side z > 0, Mercy behind a grilled counter at z -0.45 (windows open at x -0.9 and +0.9)
  { const R = room(root, X.pawnI, 5.2, 4.8, 2.9, T.wall('#e2eee2'), T.tiles(), [5, 5]); H.pawnR = R;
    const ctr = group({ parent: R, z: -0.45 }); tbox(5.1, 1.0, 0.5, toon('#2a6a5a'), { parent: ctr, y: 0.5 }); tbox(5.15, 0.05, 0.56, toon('#e8e2d2'), { parent: ctr, y: 1.02 }); tbox(5.1, 0.08, 0.08, toon('#c8a040'), { parent: ctr, y: 0.9, z: 0.26 });
    for (let k = 0; k <= 50; k++) { const x = -2.5 + k * 0.1; if (Math.abs(x + 0.9) < 0.42 || Math.abs(x - 0.9) < 0.42) continue; cyl(0.008, 0.008, 1.1, toon('#c8a040'), { parent: ctr, x, y: 1.6, z: 0.0, cast: false }); }
    for (const y of [1.05, 2.15]) tbox(5.1, 0.05, 0.05, toon('#c8a040'), { parent: ctr, y, z: 0 });
    // glass display case on the customer side (left wall) with rings and chains
    const dc = group({ parent: R, x: -2.2, z: 1.1 }); tbox(0.5, 0.9, 1.4, toon('#2a6a5a'), { parent: dc, y: 0.45 }); const gl = tbox(0.48, 0.3, 1.38, new THREE.MeshPhongMaterial({ color: '#dff0f4', transparent: true, opacity: 0.35, shininess: 120 }), { parent: dc, y: 1.05, cast: false }); gl.userData.noND = true;
    for (let k = 0; k < 8; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 14), toon(k % 3 ? '#e8c040' : '#e8e8f0')); r.position.set(0.05 * (k % 2), 0.93, -0.55 + k * 0.15); r.rotation.x = Math.PI / 2; dc.add(r); }
    // behind: safe, shelf with boxes, sign, wall clock, the jewellery scale on the counter
    const sf = group({ parent: R, x: 1.8, z: -2.0 }); tbox(0.7, 1.1, 0.6, toon('#3a3a44'), { parent: sf, y: 0.55 }); cyl(0.1, 0.1, 0.04, toon('#c8a040'), { parent: sf, y: 0.65, z: 0.31, rx: Math.PI / 2 });
    const sh = group({ parent: R, x: -1.4, z: -2.2 }); tbox(1.6, 1.6, 0.3, toon('#ffffff', T.wood()), { parent: sh, y: 0.8 }); for (const y of [0.5, 0.95, 1.4]) for (let k = 0; k < 5; k++) tbox(0.16, 0.12, 0.14, toon(['#a01e3a', '#2a4a8a', '#e8c050'][k % 3]), { parent: sh, x: -0.6 + k * 0.3, y, z: 0.1 });
    H.pawnIS = plane(2.8, 0.5, new THREE.MeshBasicMaterial({ map: sign('SANGLAAN NI ALING MERCY', 'ALAHAS • GADGET • RELO', 2.8, 0.5, '#2a6a5a', '#f2d870') }), { parent: R, x: 0.2, y: 2.4, z: -2.32 }); H.texts.push(H.pawnIS);
    const ck = group({ parent: R, x: 2.58, y: 2.0, z: -0.9, ry: -Math.PI / 2 }); cyl(0.2, 0.2, 0.04, toon('#fbfbf8'), { parent: ck, rx: Math.PI / 2 }); tbox(0.015, 0.14, 0.01, toon('#1a1a1e'), { parent: ck, y: 0.05, z: 0.03 }); tbox(0.1, 0.012, 0.01, toon('#1a1a1e'), { parent: ck, x: 0.04, z: 0.03 });
    const scl = group({ parent: ctr, x: 0.25, y: 1.05, z: -0.1 }); tbox(0.18, 0.05, 0.14, toon('#e8e8ec'), { parent: scl, y: 0.025 }); cyl(0.06, 0.06, 0.01, toon('#c8c8d0'), { parent: scl, y: 0.06 });
    H.pawnBox = group({ parent: ctr, x: -0.9, y: 1.05, z: 0.08 }); tbox(0.09, 0.06, 0.09, toon('#1f5a4a'), { parent: H.pawnBox, y: 0.03 }); tbox(0.092, 0.025, 0.092, toon('#2a7a64'), { parent: H.pawnBox, y: 0.072 }); H.pawnBox.visible = false;
    H.pawnTicket = plane(0.1, 0.15, toon('#ffffff', ctex(100, 150, (g, w, h) => { g.fillStyle = '#f6b8cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8285a'; g.fillRect(0, 0, w, 22); g.fillStyle = '#5a2a3a'; for (let y = 34; y < 140; y += 16) g.fillRect(10, y, 40 + (y * 7) % 40, 5); })), { parent: ctr, x: -0.72, y: 1.056, z: 0.12, rx: -Math.PI / 2 }); H.pawnTicket.visible = false;
    H.pawnTicket2 = plane(0.1, 0.15, toon('#ffffff', ctex(100, 150, (g, w, h) => { g.fillStyle = '#f6b8cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8285a'; g.fillRect(0, 0, w, 22); g.fillStyle = '#5a2a3a'; for (let y = 34; y < 140; y += 16) g.fillRect(10, y, 30 + (y * 11) % 50, 5); })), { parent: ctr, x: -1.08, y: 1.056, z: 0.12, rx: -Math.PI / 2, rz: 0.2 }); H.pawnTicket2.visible = false;
    const bn = group({ parent: R, x: 1.7, z: 1.6 }); tbox(1.2, 0.05, 0.4, toon('#ffffff', T.wood()), { parent: bn, y: 0.45 }); for (const sx of [-0.5, 0.5]) tbox(0.05, 0.45, 0.36, toon('#3a3a3a'), { parent: bn, x: sx, y: 0.22 });
    const pt = group({ parent: R, x: 2.2, z: 0.4 }); cyl(0.16, 0.12, 0.32, toon('#c8b088'), { parent: pt, y: 0.16 }); for (let k = 0; k < 5; k++) sph(0.14, toon('#4f8a4a'), { parent: pt, x: 0.1 * Math.cos(k), y: 0.45 + k * 0.06, z: 0.1 * Math.sin(k) });
    windowAt(R, 2.52, 1.6, 1.0, 0.9, 0.9, winDay(), -Math.PI / 2);
    for (const x of [-1.2, 1.2]) bulb(R, x, 2.7, 0.4, H, 1.7, '#f6f8ff', 6);
  }
  // ALING NENITA'S HOUSE (front garden, day): house front at z -3, porch step, plants in pots and a hose reel, low fence + gate at z +3.4 (gap x 1.6..2.8)
  { const G = group({ parent: root, x: X.garden }); H.gardenG = G;
    const grass = ctex(256, 256, (g, w, h) => { g.fillStyle = '#6aa84a'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#5a9a3e', '#78b458', '#4f8a36'], 3); }, true); grass.repeat.set(6, 4); plane(14, 10, toon('#ffffff', grass), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 0.5 });
    const path_ = ctex(128, 256, (g, w, h) => { g.fillStyle = '#c8bca8'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 40) { g.fillStyle = '#d8ccb8'; g.beginPath(); g.ellipse(w / 2, y + 20, 50, 16, 0, 0, 7); g.fill(); } }, true); plane(1.1, 6.4, toon('#ffffff', path_), { parent: G, rx: -Math.PI / 2, y: 0.003, x: 2.2, z: 0.2 });
    const hs = group({ parent: G, z: -3.0 }); tbox(9, 3.4, 0.3, toon('#ffffff', T.wall('#f2e2c0')), { parent: hs, y: 1.7, tm: 2 }); tbox(9.4, 0.1, 1.4, toon('#ffffff', T.tin('#a84a3a')), { parent: hs, y: 3.3, z: 0.6, rx: -0.18, cast: false });
    tbox(1.0, 2.1, 0.06, toon('#8a5a32'), { parent: hs, x: 2.2, y: 1.05, z: 0.16 }); tbox(2.2, 0.16, 0.7, toon('#b8b0a0'), { parent: hs, x: 2.2, y: 0.08, z: 0.45 });
    windowAt(hs, -1.0, 1.6, 0.16, 1.4, 1.0, winDay()); windowAt(hs, -3.4, 1.6, 0.16, 1.0, 1.0, winDay()); for (const x of [-1.0, -3.4]) tbox(x === -1.0 ? 1.6 : 1.2, 0.08, 0.2, toon('#ffffff', T.wood()), { parent: hs, x, y: 1.05, z: 0.2 });
    const pots = [[-3.6, -2.2], [-2.6, -2.3], [-0.6, -2.3], [0.5, -2.2], [-3.9, 0.6], [-3.9, 1.6], [4.0, -2.2], [4.0, 0.8]];
    pots.forEach(([x, z], i) => { const p = group({ parent: G, x, z }); cyl(0.2, 0.15, 0.36, toon(['#b8643a', '#c87a4a', '#a85a3a'][i % 3]), { parent: p, y: 0.18 });
      for (let k = 0; k < 6; k++) sph(0.14, toon(['#4f8a4a', '#5a9a3a', '#3f7a3a'][k % 3]), { parent: p, x: 0.1 * Math.cos(k * 1.1), y: 0.48 + 0.08 * (k % 3), z: 0.1 * Math.sin(k * 1.1) });
      for (let k = 0; k < 4; k++) sph(0.045, toon(['#e8406a', '#f2c230', '#f28ab0', '#ffffff'][(i + k) % 4]), { parent: p, x: 0.15 * Math.cos(k * 1.7 + i), y: 0.6 + 0.05 * k, z: 0.15 * Math.sin(k * 1.7 + i), cast: false }); });
    // bougainvillea bush on the left, a hose reel by the porch
    const bv = group({ parent: G, x: -4.6, z: -2.4 }); for (let k = 0; k < 10; k++) sph(0.32, toon(k % 2 ? '#d8287a' : '#3f7a3a'), { parent: bv, x: 0.3 * Math.cos(k), y: 0.6 + 0.25 * (k % 4), z: 0.25 * Math.sin(k) });
    const hr = group({ parent: G, x: 3.4, z: -2.5 }); const hw = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 20), toon('#2a8a4a')); hw.position.y = 0.32; hr.add(hw); tbox(0.06, 0.35, 0.2, toon('#5a5a60'), { parent: hr, y: 0.17 });
    // fence + gate (front)
    for (let x = -5; x <= 5; x += 0.25) { if (x > 1.55 && x < 2.85) continue; tbox(0.06, 0.9, 0.04, toon('#f6f2e8'), { parent: G, x, y: 0.45, z: 3.4, cast: false }); }
    for (const y of [0.3, 0.75]) for (const [a, b] of [[-5, 1.55], [2.85, 5]]) tbox(b - a, 0.06, 0.05, toon('#f6f2e8'), { parent: G, x: (a + b) / 2, y, z: 3.4, cast: false });
    // street beyond the fence + a far row of trees so reverse shots never see the void
    const asp = T.asphalt(); asp.repeat.set(4, 1); plane(14, 3, toon('#ffffff', asp), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 5.2 });
    for (let k = 0; k < 6; k++) { const tr = group({ parent: G, x: -6 + k * 2.4, z: 7.5 }); cyl(0.1, 0.14, 1.6, toon('#6a4a2a'), { parent: tr, y: 0.8 }); sph(0.9, toon('#4f8a3a'), { parent: tr, y: 2.1 }); }
    for (const s of [-1, 1]) tbox(0.3, 2.0, 6.4, toon('#ffffff', T.wall('#d8d0bc')), { parent: G, x: s * 5.6, y: 1.0, z: 0.2, tm: 2 });
    H.waterArc = group({ parent: root }); for (let i = 0; i < 14; i++) { const d = sph(0.018, new THREE.MeshPhongMaterial({ color: '#cfe8f6', transparent: true, opacity: 0.8 }), { parent: H.waterArc, seg: 6, cast: false }); d.userData.noND = true; } H.waterArc.visible = false;
    H.spillG = group({ parent: G }); const drops = [['#e8c040', 0.05], ['#d8402a', 0.06], ['#f2ead8', 0.04], ['#8a4a1e', 0.04], ['#e8c040', 0.05]]; drops.forEach(([c, r], i) => { const m = sph(r, toon(c), { parent: H.spillG, x: (i - 2) * 0.16, y: r * 0.8, z: 0.1 * Math.sin(i * 2), cast: false }); m.scale.set(1.2, 0.85, 1); }); H.spillG.visible = false;
  }
  // CARLA'S ROOM (night): bed along the back wall (front edge z -0.55, top 0.45), small table + mirror (right), window (left wall), electric fan, Nanay's photo
  { const R = room(root, X.kwarto2, 3.8, 3.4, 2.6, T.wall('#d8c8e0'), T.wood(), [4, 4]); H.kw2 = R;
    const bd = group({ parent: R, x: -0.3, z: -1.15 }); tbox(1.9, 0.32, 1.1, toon('#ffffff', T.wood()), { parent: bd, y: 0.16 }); tbox(1.85, 0.14, 1.05, toon('#f2eaf6'), { parent: bd, y: 0.38 }); tbox(1.9, 0.1, 0.05, toon('#9a7ac8'), { parent: bd, y: 0.44, z: 0.53 });
    tbox(0.6, 0.1, 0.32, toon('#fbfbf8'), { parent: bd, x: -0.55, y: 0.5, z: -0.3 }); tbox(1.0, 0.04, 0.9, toon('#b8a0d8'), { parent: bd, x: 0.35, y: 0.47, z: 0.02 }); tbox(1.95, 0.9, 0.06, toon('#ffffff', T.wood()), { parent: bd, y: 0.6, z: -0.55 });
    const tb = group({ parent: R, x: 1.4, z: -1.2 }); tbox(0.8, 0.04, 0.5, toon('#ffffff', T.wood()), { parent: tb, y: 0.74 }); for (const [a, b] of [[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]]) cyl(0.02, 0.02, 0.72, toon('#5a3a2a'), { parent: tb, x: a, z: b, y: 0.37 });
    tbox(0.5, 0.65, 0.03, toon('#cfe0ea'), { parent: tb, y: 1.15, z: -0.22 }); for (const [x, c, hh] of [[-0.25, '#f2a0c0', 0.12], [-0.14, '#c8a8f0', 0.09], [0.2, '#fbf2e0', 0.05]]) cyl(0.03, 0.03, hh, toon(c), { parent: tb, x, y: 0.76 + hh / 2, z: 0.05 }); tbox(0.18, 0.05, 0.12, toon('#e8869e'), { parent: tb, x: 0.05, y: 0.785, z: 0.08 });
    photo(R, 0.9, 1.6, -1.62, (g, w, h) => { g.fillStyle = '#f0e2c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8845a'; g.beginPath(); g.arc(w / 2, 80, 36, 0, 7); g.fill(); g.fillStyle = '#5a4a5a'; g.beginPath(); g.arc(w / 2, 62, 38, Math.PI, 0); g.fill(); g.fillStyle = '#e8b8c8'; g.fillRect(w / 2 - 44, 120, 88, 80); });
    windowAt(R, -1.82, 1.5, -0.2, 0.9, 0.9, winNightP(), Math.PI / 2);
    const fn = group({ parent: R, x: 1.4, z: 0.6 }); cyl(0.14, 0.16, 0.04, toon('#fbfbf8'), { parent: fn, y: 0.02 }); cyl(0.02, 0.02, 1.0, toon('#fbfbf8'), { parent: fn, y: 0.52 }); const cage = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.015, 6, 24), toon('#fbfbf8')); cage.position.y = 1.08; cage.rotation.y = -0.6; fn.add(cage); H.fan2 = group({ parent: fn, y: 1.08 }); H.fan2.rotation.y = -0.6; for (let k = 0; k < 3; k++) { const b = tbox(0.16, 0.06, 0.01, toon('#9ad0e8'), { parent: H.fan2, cast: false }); b.position.set(0.08 * Math.cos(k * 2.09), 0.08 * Math.sin(k * 2.09), 0); b.rotation.z = k * 2.09; }
    const rug = plane(1.4, 0.9, toon('#c8a0d8'), { parent: R, rx: -Math.PI / 2, y: 0.004, z: 0.2 });
    tbox(3.8, 2.6, 0.15, toon('#ffffff', T.wall('#d8c8e0')), { parent: R, y: 1.3, z: 1.72, tm: 2 }); // the front wall (behind the camera for reverse shots)
    bulb(R, 0.1, 2.35, -0.2, H, 1.3, '#ffd59a', 6);
  }
  // MERCY'S YARD PARTY (night): house front at z -4 with the banner, string lights, the speaker + mic stand (x -1.6), long food table (right),
  // three round guest tables with monobloc chairs (seat y 0.45) at z 1.2..2.6. Paolo speaks at x -0.6, z -2.2 facing +z.
  { const G = group({ parent: root, x: X.party }); H.partyG = G;
    const yd = ctex(256, 256, (g, w, h) => { g.fillStyle = '#9a968c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#86827a'; g.lineWidth = 3; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } noise(g, w, h, 600, ['#8e8a80', '#a6a298']); }, true); yd.repeat.set(7, 6);
    plane(16, 13, toon('#ffffff', yd), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 1.5 });
    const lawn = ctex(256, 256, (g, w, h) => { g.fillStyle = '#3f6a32'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#355e2a', '#4a7a3a', '#2f5426'], 3); }, true); lawn.repeat.set(8, 4); plane(16, 5, toon('#ffffff', lawn), { parent: G, rx: -Math.PI / 2, y: 0.003, z: 4.6 });
    const hs = group({ parent: G, z: -4.0 }); tbox(12, 3.9, 0.3, toon('#ffffff', T.wall('#efe2cc')), { parent: hs, y: 1.95, tm: 3 }); tbox(12, 0.14, 0.3, toon('#2a6a5a'), { parent: hs, y: 2.8, z: 0.15 }); tbox(12.6, 0.12, 1.8, toon('#ffffff', T.tin('#7a3a32')), { parent: hs, y: 4.05, z: 0.5, rx: -0.25, cast: false });
    tbox(1.1, 2.2, 0.06, toon('#6a4a2a'), { parent: hs, x: 3.2, y: 1.1, z: 0.16 }); for (const x of [-4.2, 1.8]) windowAt(hs, x, 1.55, 0.16, 1.2, 0.95, winNightP());
    H.banP = plane(4.4, 0.7, new THREE.MeshBasicMaterial({ map: ctex(1300, 200, (g, w, h) => { g.fillStyle = '#fbf2f4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a040'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#c83a6a'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'HAPPY 18TH BIRTHDAY, NICE!', w / 2, h * 0.55, w * 0.88, 110); }) }), { parent: hs, x: -1.0, y: 3.2, z: 0.17 }); H.texts.push(H.banP);
    // string lights (two sagging lines of bulbs) and a few lanterns
    const sl = toon('#2a2a2a'); for (const z of [-0.6, 1.8]) { const pts = []; for (let k = 0; k <= 28; k++) { const x = -7 + k * 0.5, y = 3.35 - 0.45 * Math.sin(Math.PI * (k / 28)); pts.push(new THREE.Vector3(x, y, z)); if (k % 2 === 0) { const b = sph(0.055, unlit(['#fff2b0', '#ffc8a8', '#c8f0ff', '#ffb0d0'][(k / 2) % 4]), { parent: G, x, y: y - 0.06, z, cast: false, seg: 8 }); b.userData.noND = true; } }
      const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.008, 4), sl); w.userData.noND = true; G.add(w); }
    for (const x of [-7.2, 6.8]) for (const z of [-0.6, 1.8]) cyl(0.04, 0.05, 3.4, toon('#5a4a3a'), { parent: G, x, y: 1.7, z });
    for (const x of [-4, 0, 4]) bulb(G, x, 3.1, 0, H, 2.0, '#ffd8a0', 11);
    // speaker on a stand + the mic stand
    const sp = group({ parent: G, x: -2.4, z: -2.6 }); cyl(0.02, 0.02, 1.2, toon('#2a2a2e'), { parent: sp, y: 0.6 }); for (let k = 0; k < 3; k++) cyl(0.012, 0.012, 0.5, toon('#2a2a2e'), { parent: sp, x: 0.18 * Math.cos(k * 2.09), y: 0.12, z: 0.18 * Math.sin(k * 2.09), rz: 0.6 * Math.cos(k * 2.09), rx: -0.6 * Math.sin(k * 2.09) });
    tbox(0.4, 0.62, 0.34, toon('#1a1a1e'), { parent: sp, y: 1.5 }); for (const y of [1.36, 1.66]) { const c = cyl(y > 1.5 ? 0.07 : 0.13, y > 1.5 ? 0.07 : 0.13, 0.02, toon('#3a3a42'), { parent: sp, y, z: 0.17, rx: Math.PI / 2 }); }
    H.spkL = sph(0.02, unlit('#3aff6a'), { parent: sp, x: 0.15, y: 1.25, z: 0.175, cast: false });
    // the long food table (right): white cloth, lechon-free spread: pancit, kakanin bilao, cake
    const ft = group({ parent: G, x: 3.6, z: -2.4 }); tbox(2.6, 0.05, 0.8, toon('#fbfbf8'), { parent: ft, y: 0.76 }); tbox(2.62, 0.4, 0.82, toon('#fbfbf8'), { parent: ft, y: 0.56 }); for (const [a, b] of [[-1.2, -0.3], [1.2, -0.3], [-1.2, 0.3], [1.2, 0.3]]) cyl(0.025, 0.025, 0.76, toon('#8a8a90'), { parent: ft, x: a, z: b, y: 0.38 });
    for (let k = 0; k < 4; k++) { const b = mkBilao(ft); b.visible = true; b.scale.setScalar(0.7); b.position.set(-0.95 + k * 0.62, 0.79, 0); for (let i = 0; i < 6; i++) cyl(0.035, 0.035, 0.03, toon(['#fbf8ee', '#8a4a1e', '#c86ab0', '#e8a030'][k]), { parent: ft, x: -0.95 + k * 0.62 + 0.09 * Math.cos(i), y: 0.83, z: 0.09 * Math.sin(i), cast: false }); }
    H.kakTag = plane(0.9, 0.22, new THREE.MeshBasicMaterial({ map: sign('KAKANIN NI CARLA', null, 0.9, 0.22, '#f6ead0', '#8a2a5a') }), { parent: ft, x: 0.0, y: 0.5, z: 0.42 }); H.texts.push(H.kakTag);
    // round guest tables + monobloc chairs (positions exported through H.partySeats)
    const mono = (p, x, z, ry) => { const c = group({ parent: p, x, z, ry }); tbox(0.42, 0.04, 0.4, toon('#fbfbf8'), { parent: c, y: 0.45 }); tbox(0.42, 0.45, 0.04, toon('#fbfbf8'), { parent: c, y: 0.7, z: -0.2 }); for (const [a, b] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) cyl(0.018, 0.022, 0.45, toon('#fbfbf8'), { parent: c, x: a, z: b, y: 0.22 }); return c; };
    H.partySeats = [];
    for (const [tx, tz] of [[-3.4, 1.4], [0.6, 2.2], [3.9, 1.3]]) { const t = group({ parent: G, x: tx, z: tz }); cyl(0.55, 0.55, 0.04, toon('#fbf2f4'), { parent: t, y: 0.74 }); cyl(0.56, 0.5, 0.3, toon('#f2d8e0'), { parent: t, y: 0.58, open: true }); cyl(0.04, 0.04, 0.74, toon('#8a8a90'), { parent: t, y: 0.37 });
      cyl(0.05, 0.05, 0.16, new THREE.MeshPhongMaterial({ color: '#f6c8d8', transparent: true, opacity: 0.8 }), { parent: t, y: 0.84 }); for (let k = 0; k < 4; k++) cyl(0.09, 0.09, 0.01, toon('#ffffff'), { parent: t, x: 0.34 * Math.cos(k * 1.57 + 0.4), y: 0.765, z: 0.34 * Math.sin(k * 1.57 + 0.4), cast: false });
      for (const a of [Math.PI - 0.62, Math.PI, Math.PI + 0.62]) { const cx = tx + 0.88 * Math.sin(a), cz = tz - 0.88 * Math.cos(a); mono(G, cx, cz, -a); H.partySeats.push([cx, cz, -a * 180 / Math.PI]); } }
    H.ringP = mkRingD(G); H.ringP.position.set(-0.3, 0.012, -1.5); H.ringP.visible = false;
    H.forkP = group({ parent: G, x: 0.6, z: 1.7 }); tbox(0.16, 0.006, 0.02, toon('#d8d8e0'), { parent: H.forkP, y: 0.005 }); tbox(0.14, 0.006, 0.02, toon('#d8d8e0'), { parent: H.forkP, y: 0.005, z: 0.05, ry: 0.4 }); H.forkP.visible = false;
    for (const s of [-1, 1]) tbox(0.3, 2.2, 12, toon('#ffffff', T.wall('#d8ccb8')), { parent: G, x: s * 7.8, y: 1.1, z: 1.0, tm: 2 });
    tbox(16, 2.2, 0.3, toon('#ffffff', T.wall('#d8ccb8')), { parent: G, y: 1.1, z: 7.0, tm: 2 });
    for (let k = 0; k < 7; k++) { const tr = group({ parent: G, x: -7 + k * 2.3, z: 8.2 }); sph(1.0, toon('#24402a'), { parent: tr, y: 2.4 }); }
  }
  // FLASHBACK: Nanay Rosing's room (warm afternoon): bed on the left (Nanay sits up against the pillows), the chair beside it, a window
  { const R = room(root, X.flash, 3.8, 3.4, 2.6, T.wall('#eadcc4'), T.wood(), [4, 4]); H.flashR = R;
    const bd = group({ parent: R, x: -0.8, z: -0.9 }); tbox(1.2, 0.34, 1.9, toon('#ffffff', T.wood()), { parent: bd, y: 0.17 }); tbox(1.15, 0.14, 1.85, toon('#f6f0e6'), { parent: bd, y: 0.4 }); tbox(1.2, 1.0, 0.06, toon('#ffffff', T.wood()), { parent: bd, y: 0.5, z: -0.95 });
    tbox(0.9, 0.26, 0.22, toon('#fbfbf8'), { parent: bd, y: 0.6, z: -0.72, rx: -0.5 }); tbox(1.16, 0.05, 1.1, toon('#e8b8c8'), { parent: bd, y: 0.49, z: 0.35 });
    const ch = group({ parent: R, x: 0.55, z: -0.5, ry: -Math.PI / 2 }); tbox(0.44, 0.04, 0.42, toon('#ffffff', T.wood()), { parent: ch, y: 0.45 }); tbox(0.44, 0.5, 0.04, toon('#ffffff', T.wood()), { parent: ch, y: 0.72, z: -0.2 }); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) cyl(0.018, 0.018, 0.45, toon('#6a4a2a'), { parent: ch, x: a, z: b, y: 0.22 });
    windowAt(R, 0.6, 1.55, -1.62, 1.1, 0.9, winDay());
    const sd = group({ parent: R, x: -1.62, z: 0.4 }); tbox(0.4, 0.55, 0.4, toon('#ffffff', T.wood()), { parent: sd, y: 0.28 }); cyl(0.04, 0.03, 0.12, toon('#e8e2d8'), { parent: sd, y: 0.62 }); for (let k = 0; k < 3; k++) sph(0.035, toon('#f28ab0'), { parent: sd, x: 0.03 * Math.cos(k * 2), y: 0.72, z: 0.03 * Math.sin(k * 2), cast: false });
    tbox(3.8, 2.6, 0.15, toon('#ffffff', T.wall('#eadcc4')), { parent: R, y: 1.3, z: 1.72, tm: 2 });
    bulb(R, 0.2, 2.35, 0.0, H, 1.2, '#ffd8a0', 6);
  }
  // MALL proposal decor: heart arch of flowers, rose petals, a small rope line
  { const G = group({ parent: root, x: X.mall }); H.mallDeco = G;
    const arch = group({ parent: G, x: 0, z: -2.2 }); for (let k = 0; k <= 22; k++) { const a = Math.PI * k / 22, x = -1.3 * Math.cos(a), y = 0.1 + 2.5 * Math.sin(a); sph(0.13, toon(k % 3 ? '#e8406a' : '#fbfbf8'), { parent: arch, x, y, cast: false, seg: 10 }); sph(0.09, toon('#4f8a4a'), { parent: arch, x: x * 1.03, y: y - 0.06, z: -0.06, cast: false, seg: 8 }); }
    const pet = toon('#d8204a'); for (let i = 0; i < 70; i++) { const r = 0.2 + 1.4 * Math.sqrt((i * 0.618) % 1), a = i * 2.39996; const p = sph(0.03, pet, { parent: G, x: r * Math.cos(a) * 1.3, y: 0.008, z: -1.3 + r * Math.sin(a) * 0.7, cast: false, seg: 6 }); p.scale.set(1.3, 0.2, 1); }
    for (const x of [-2.6, 2.6]) { const s = group({ parent: G, x, z: -1.0 }); cyl(0.03, 0.03, 0.9, toon('#c8a040'), { parent: s, y: 0.45 }); cyl(0.15, 0.15, 0.03, toon('#c8a040'), { parent: s, y: 0.015 }); sph(0.05, toon('#c8a040'), { parent: s, y: 0.92 }); }
    H.mallDeco.visible = false;
  }
  H.own = mkOwner(root); H.own.name = 'jeep'; H.pick = mkPickup(root); H.pick.name = 'pickup'; (H.movers ||= []).push(H.own, H.pick); H.texts.push(...H.pick.userData.stickers);
  H.carW.name = 'kotseW'; (H.movers ||= []).push(H.carW);
  for (const [m, n] of [[H.carY, 'kotse'], [H.trike, 'tricycle'], [H.trikeY, 'tricycle2'], [H.motorY, 'motor']]) if (m) { m.name = n; (H.movers ||= []).push(m); }

  // ================= "SA AKIN NAGTAGAL, SA IBA IKINASAL" =================
  // CHURCH (fronts face +z): altar platform at the back (z -7.5..-4.9, top y 0.3), red aisle carpet x -0.65..0.65, pews in two blocks
  // (x -3.7..-1.1 and 1.1..3.7) at rows z = -3.2 .. 3.8 (sitters face -z, seat top 0.45, backrest on the +z side).
  { const G = group({ parent: root, x: X.church }); H.churchG = G;
    const mt = ctex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#efe8dc' : '#ddd2c0'; g.fillRect(x * 64, y * 64, 64, 64); } noise(g, w, h, 600, ['rgba(120,100,80,0.08)', 'rgba(255,255,255,0.1)'], 3); }, true); mt.repeat.set(5, 8);
    plane(10, 16, new THREE.MeshPhongMaterial({ map: mt, shininess: 60 }), { parent: G, rx: -Math.PI / 2, y: 0.002, z: -0.5 });
    plane(1.3, 11.8, toon('#a8202e'), { parent: G, rx: -Math.PI / 2, y: 0.006, z: 0.9 }); for (const s of [-1, 1]) plane(0.06, 11.8, toon('#e8c050'), { parent: G, rx: -Math.PI / 2, y: 0.007, x: s * 0.62, z: 0.9 });
    const wl = T.wall('#f2e8d6'); tbox(10, 8, 0.3, toon('#ffffff', wl), { parent: G, y: 4, z: -8.2, tm: 3 }); for (const s of [-1, 1]) tbox(0.3, 8, 16, toon('#ffffff', T.wall('#efe4d0')), { parent: G, x: s * 5, y: 4, z: -0.5, tm: 3 });
    tbox(10, 8, 0.3, toon('#ffffff', wl), { parent: G, y: 4, z: 7.4, tm: 3 }); tbox(10.4, 0.3, 16, toon('#e8dcc8'), { parent: G, y: 8, z: -0.5, cast: false });
    // apse: a blue-gold arch behind the altar, crucifix, two tall candles
    const ap = group({ parent: G, z: -8.0 }); plane(3.6, 5.4, toon('#2a4a8a'), { parent: ap, y: 3.2, z: 0.06 }); for (let k = 0; k <= 20; k++) { const a = Math.PI * k / 20; sph(0.09, toon('#e8c050'), { parent: ap, x: Math.cos(a) * 1.8, y: 5.9 + Math.sin(a) * 0.9 - 0.9, z: 0.1, cast: false }); }
    tbox(0.14, 1.6, 0.08, toon('#7a4a24'), { parent: ap, y: 3.6, z: 0.14 }); tbox(0.9, 0.14, 0.08, toon('#7a4a24'), { parent: ap, y: 3.95, z: 0.14 });
    const alt = group({ parent: G, z: -6.2 }); tbox(6, 0.3, 2.6, toon('#e2d6c0'), { parent: alt, y: 0.15 }); tbox(4.2, 0.15, 0.45, toon('#d8ccb4'), { parent: alt, y: 0.075, z: 1.5 }); tbox(6.02, 0.04, 2.62, toon('#c8a040'), { parent: alt, y: 0.3 });
    tbox(2.2, 1.0, 0.8, toon('#fbfaf4'), { parent: alt, y: 0.8, z: -0.8 }); tbox(2.24, 0.06, 0.84, toon('#c8a040'), { parent: alt, y: 1.32, z: -0.8 }); tbox(0.5, 0.7, 0.02, toon('#2a7a4a'), { parent: alt, y: 0.85, z: -0.39 });
    for (const x of [-0.8, 0.8]) { cyl(0.04, 0.04, 0.4, toon('#f6f0d8'), { parent: alt, x, y: 1.55, z: -0.85 }); const fl = sph(0.03, unlit('#ffb040'), { parent: alt, x, y: 1.78, z: -0.85, cast: false }); fl.userData.noND = true; }
    // flower stands both sides of the altar + small bunches on the aisle pew ends
    const bunch = (par, x, y, z, s = 1) => { for (let k = 0; k < 9; k++) sph(0.09 * s, toon(['#fbfbf8', '#f2b8c6', '#fbf2e0'][k % 3]), { parent: par, x: x + 0.12 * s * Math.cos(k * 0.7), y: y + 0.06 * s * (k % 3), z: z + 0.1 * s * Math.sin(k * 0.7), cast: false }); for (let k = 0; k < 4; k++) sph(0.06 * s, toon('#5a8a4a'), { parent: par, x: x + 0.16 * s * Math.cos(k * 1.6 + 0.4), y: y - 0.05, z: z + 0.12 * s * Math.sin(k * 1.6), cast: false }); };
    for (const s of [-1, 1]) { const st = group({ parent: G, x: s * 2.4, z: -5.6, y: 0.3 }); cyl(0.12, 0.18, 1.0, toon('#e8dcc0'), { parent: st, y: 0.5 }); bunch(st, 0, 1.12, 0, 2.2); }
    // stained glass on the side walls
    const sgl = () => ctex(256, 512, (g, w, h) => { g.fillStyle = '#1a1a2a'; g.fillRect(0, 0, w, h); const C = ['#d83a4a', '#2a6ad0', '#f2c230', '#3aa05a', '#8a4ac8']; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = C[(x * 3 + y * 2) % 5]; g.fillRect(x * 64 + 4, y * 64 + 4, 56, 56); }
      g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, w * 0.5); g.arc(w / 2, w * 0.5, w / 2, Math.PI, 0); g.lineTo(w, h); g.fill(); });
    for (const s of [-1, 1]) for (const z of [-4.5, -0.5, 3.5]) { const p = plane(1.1, 2.2, new THREE.MeshBasicMaterial({ map: sgl(), transparent: true, fog: false }), { parent: G, x: s * 4.84, y: 3.8, z, ry: -s * Math.PI / 2 }); p.userData.noND = true; }
    for (const s of [-1, 1]) for (const z of [-6.5, -2.5, 1.5, 5.5]) { cyl(0.22, 0.26, 7.8, toon('#e8dcc4'), { parent: G, x: s * 4.6, y: 3.9, z }); }
    // pews
    H.pewRows = [-3.2, -2.2, -1.2, -0.2, 0.8, 1.8, 2.8, 3.8];
    const pw = toon('#7a4a2a'), pwD = toon('#5e361c');
    for (const z of H.pewRows) for (const s of [-1, 1]) { const p = group({ parent: G, x: s * 2.4, z }); tbox(2.6, 0.06, 0.44, pw, { parent: p, y: 0.45 }); tbox(2.6, 0.52, 0.06, pw, { parent: p, y: 0.74, z: 0.24 }); tbox(2.62, 0.05, 0.1, pwD, { parent: p, y: 1.01, z: 0.24 });
      for (const e of [-1, 1]) tbox(0.06, 0.95, 0.5, pwD, { parent: p, x: e * 1.3, y: 0.48, z: 0.02 }); tbox(2.6, 0.42, 0.04, pwD, { parent: p, y: 0.21, z: 0.2 });
      bunch(p, -s * 1.36, 0.98, 0.05, 0.75); }
    for (const z of [-5, -1, 3]) { const ch = group({ parent: G, z, y: 6.6 }); cyl(0.008, 0.008, 1.4, toon('#3a3a3a'), { parent: ch, y: 0.7, cast: false }); cyl(0.5, 0.35, 0.12, toon('#c8a040'), { parent: ch }); for (let k = 0; k < 8; k++) { const b = sph(0.06, unlit('#fff2c4'), { parent: ch, x: 0.48 * Math.cos(k * 0.785), y: 0.1, z: 0.48 * Math.sin(k * 0.785), cast: false }); b.userData.noND = true; } bulb(G, 0, 6.4, z, H, 2.6, '#ffe8c0', 12); }
    bulb(G, 0, 4.2, -5.6, H, 3.0, '#fff0d8', 8);
  }
  // PORT (day): concrete pier z -2..8 (edge at z -2), water below to -z, the ship's hull along x at z -6.5; containers + a warehouse behind (+z)
  { const G = group({ parent: root, x: X.port }); H.portG = G;
    const ct = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8b4aa'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, ['#a8a49a', '#c4c0b6', '#9a968c']); g.strokeStyle = '#9a968c'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, true); ct.repeat.set(8, 4);
    plane(30, 11, toon('#ffffff', ct), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 3.5 }); tbox(30, 0.06, 0.25, toon('#f2c230'), { parent: G, y: 0.03, z: -1.9 }); tbox(30, 1.2, 0.4, toon('#8a8680'), { parent: G, y: -0.6, z: -2.2 });
    const wt = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a6a9a'); gr.addColorStop(1, '#1a4a78'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,240,255,0.35)'; g.lineWidth = 3; for (let i = 0; i < 90; i++) { const x = (i * 137) % w, y = (i * 71) % h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12, y - 5, x + 24, y); g.stroke(); } }, true); wt.repeat.set(6, 4);
    H.portWater = plane(60, 40, toon('#ffffff', wt), { parent: G, rx: -Math.PI / 2, y: -0.7, z: -22 });
    // the ship: navy hull with a white band, white superstructure with windows, a funnel, the name on the bow
    const sh = group({ parent: G, z: -6.6 }); tbox(26, 4.2, 5, toon('#1d2a55'), { parent: sh, y: 1.2 }); tbox(26.05, 0.5, 5.05, toon('#fbfbf8'), { parent: sh, y: 2.9 }); tbox(26.05, 0.3, 5.05, toon('#c8282a'), { parent: sh, y: -0.6 });
    tbox(26, 0.12, 5, toon('#8a8a90'), { parent: sh, y: 3.36 }); for (let x = -12.5; x <= 12.5; x += 0.5) cyl(0.02, 0.02, 0.8, toon('#f2f2f0'), { parent: sh, x, y: 3.8, z: 2.45, cast: false }); tbox(26, 0.04, 0.04, toon('#f2f2f0'), { parent: sh, y: 4.2, z: 2.45 });
    const sup = group({ parent: sh, x: 5, y: 3.4 }); tbox(8, 3.6, 4, toon('#fbfbf8'), { parent: sup, y: 1.8 }); tbox(6, 1.4, 3.6, toon('#fbfbf8'), { parent: sup, y: 4.3 }); for (let k = 0; k < 9; k++) { tbox(0.5, 0.4, 0.05, toon('#2a3a5a'), { parent: sup, x: -3.4 + k * 0.85, y: 2.4, z: 2.02 }); tbox(0.5, 0.4, 0.05, toon('#2a3a5a'), { parent: sup, x: -3.4 + k * 0.85, y: 1.2, z: 2.02 }); }
    for (let k = 0; k < 7; k++) tbox(0.6, 0.5, 0.05, toon('#2a3a5a'), { parent: sup, x: -2.6 + k * 0.85, y: 4.4, z: 1.82 }); const fn = cyl(0.6, 0.7, 2.2, toon('#c8282a'), { parent: sup, x: 2, y: 6.0, z: -0.5 }); cyl(0.62, 0.62, 0.4, toon('#1a1a1e'), { parent: sup, x: 2, y: 7.0, z: -0.5 });
    for (let k = 0; k < 14; k++) { const p = cyl(0.14, 0.14, 0.04, toon('#cfe0f0'), { parent: sh, x: -11 + k * 1.2, y: 1.9, z: 2.52, rx: Math.PI / 2, cast: false }); }
    H.shipName = plane(4.4, 0.6, new THREE.MeshBasicMaterial({ map: sign('MV PACIFIC STAR', null, 4.4, 0.6, '#1d2a55', '#fbfbf8') }), { parent: sh, x: -8.5, y: 1.25, z: 2.53 }); H.texts.push(H.shipName);
    // gangway (stairs up the hull side) with rails
    const gw = group({ parent: G, x: -3.2, y: 1.72, z: -2.95 }); { const th = Math.atan2(3.4, 2.7), L = 4.4; const b = tbox(0.9, 0.08, L, toon('#9aa0a8'), { parent: gw }); b.rotation.x = th;
      for (let k = 1; k < 12; k++) { const u = -L / 2 + k * L / 12; const st = tbox(0.86, 0.04, 0.1, toon('#c8ccd0'), { parent: gw, y: -u * Math.sin(th) + 0.05, z: u * Math.cos(th) }); }
      for (const s of [-1, 1]) { const r = tbox(0.04, 0.04, L, toon('#e8e8e8'), { parent: gw, x: s * 0.44, y: 0.85 }); r.rotation.x = th; for (let k = 0; k <= 4; k++) { const u = -L / 2 + k * L / 4; cyl(0.02, 0.02, 0.85, toon('#e8e8e8'), { parent: gw, x: s * 0.44, y: -u * Math.sin(th) + 0.42, z: u * Math.cos(th), cast: false }); } } }
    // bollards, ropes, crates, containers, a lamp post; the warehouse wall behind
    for (const x of [-9, -4.5, 4.5, 9]) { const b = group({ parent: G, x, z: -1.4 }); cyl(0.18, 0.22, 0.5, toon('#1a1a1e'), { parent: b, y: 0.25 }); sph(0.2, toon('#1a1a1e'), { parent: b, y: 0.52 }); }
    const rope = cyl(0.03, 0.03, 4.6, toon('#c8b48a'), { parent: G, x: 9, y: 0.1, z: -3.6, rx: 1.4 });
    for (const [x, z, c] of [[6.2, 1.0, '#a87a4a'], [6.9, 1.2, '#8a6a3a'], [6.5, 1.1, '#b8894f']]) tbox(0.7, 0.7, 0.7, toon(c), { parent: G, x, y: c === '#b8894f' ? 1.05 : 0.35, z });
    for (const [x, c] of [[-10, '#c8382a'], [-7.4, '#2a6ab0'], [7.6, '#2a8a5a'], [10.2, '#e8a030']]) { const k = group({ parent: G, x, z: 6.6 }); tbox(2.5, 2.6, 6, toon(c), { parent: k, y: 1.3 }); for (let i = 0; i < 9; i++) tbox(0.05, 2.4, 0.05, toon('#1a1a1e'), { parent: k, y: 1.3, z: -2.6 + i * 0.65, x: 1.27 }); }
    tbox(30, 6, 0.3, toon('#ffffff', T.wall('#d8d2c4')), { parent: G, y: 3, z: 9.6, tm: 3 });
    H.portS = plane(3.0, 0.6, new THREE.MeshBasicMaterial({ map: sign('PIER 4', 'PASAHERO • CREW', 3.0, 0.6, '#2a5aa0', '#fbfbf8') }), { parent: G, y: 3.8, z: 9.44, ry: Math.PI }); H.texts.push(H.portS);
    for (const x of [-6, 2]) { const lp = group({ parent: G, x, z: 1.6 }); cyl(0.06, 0.08, 4.4, toon('#4a5a64'), { parent: lp, y: 2.2 }); tbox(0.7, 0.08, 0.16, toon('#4a5a64'), { parent: lp, x: 0.3, y: 4.4 }); }
    for (let k = 0; k < 8; k++) { const gl = group({ parent: G, x: -14 + k * 4, y: 9 + (k % 3), z: -30 }); }
  }
  // SHIP CABIN (night): 3.2 x 3.0, bunk bed along the left wall (lower top 0.45, upper 1.6), desk on the right (top 0.75) with a chair, porthole on the back wall
  { const mw = ctex(256, 256, (g, w, h) => { g.fillStyle = '#dcdcd2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8c8be'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 3, h); for (const y of [40, 216]) for (let x = 12; x < w; x += 32) { g.fillStyle = '#a8a89e'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }, true);
    const fl = ctex(256, 256, (g, w, h) => { g.fillStyle = '#5a6a5a'; g.fillRect(0, 0, w, h); noise(g, w, h, 800, ['#526252', '#627262']); }, true);
    const R = room(root, X.cabin, 3.2, 3.0, 2.4, mw, fl, [2, 2]); H.cabinR = R;
    const pr = group({ parent: R, x: 0.2, y: 1.45, z: -1.42 }); cyl(0.36, 0.36, 0.06, toon('#b8b8b0'), { parent: pr, rx: Math.PI / 2 }); const pg = new THREE.Mesh(new THREE.CircleGeometry(0.29, 28), new THREE.MeshBasicMaterial({ map: ctex(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1030'); gr.addColorStop(0.55, '#1a2a5a'); gr.addColorStop(0.56, '#0a1428'); gr.addColorStop(1, '#06101e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f0d0'; g.beginPath(); g.arc(90, 34, 10, 0, 7); g.fill(); g.fillStyle = 'rgba(240,240,200,0.5)'; for (let i = 0; i < 8; i++) g.fillRect(70 + i * 4, 76 + i * 3, 30 - i * 3, 2); }), fog: false }));
    pg.position.z = 0.035; pg.userData.noND = true; pr.add(pg); for (let k = 0; k < 8; k++) sph(0.025, toon('#8a8a84'), { parent: pr, x: 0.33 * Math.cos(k * 0.785), y: 0.33 * Math.sin(k * 0.785), z: 0.04, cast: false });
    const bk = group({ parent: R, x: -1.05, z: -0.35 }); const bm = toon('#4a5a6a');
    for (const [x, z] of [[-0.48, -0.98], [0.48, -0.98], [-0.48, 0.98], [0.48, 0.98]]) cyl(0.03, 0.03, 2.0, bm, { parent: bk, x, z, y: 1.0 });
    for (const y of [0.3, 1.42]) { tbox(1.0, 0.1, 2.0, bm, { parent: bk, y }); tbox(0.92, 0.14, 1.92, toon('#e8ecf0'), { parent: bk, y: y + 0.12 }); tbox(0.92, 0.04, 1.2, toon('#3a5a8a'), { parent: bk, y: y + 0.2, z: 0.35 }); tbox(0.5, 0.1, 0.3, toon('#fbfbf8'), { parent: bk, y: y + 0.24, z: -0.75 }); }
    tbox(1.0, 0.12, 0.04, bm, { parent: bk, y: 1.75, x: 0, z: 0.98 }); H.bunkCurtain = plane(0.9, 0.8, toon('#3a5a8a', null, { side: THREE.DoubleSide }), { parent: bk, x: 0.5, y: 1.95, z: 0, ry: Math.PI / 2 });
    const dk = group({ parent: R, x: 1.2, z: -0.7 }); tbox(0.7, 0.05, 1.2, toon('#8a6a4a'), { parent: dk, y: 0.75 }); tbox(0.66, 0.7, 0.05, toon('#6a5038'), { parent: dk, y: 0.37, z: -0.56 }); tbox(0.05, 0.72, 1.16, toon('#6a5038'), { parent: dk, x: 0.33, y: 0.37 });
    H.cabPhone = group({ parent: dk, x: -0.15, y: 0.785, z: 0.15 }); tbox(0.08, 0.012, 0.15, toon('#1a1a1e'), { parent: H.cabPhone }); H.cabGlow = plane(0.07, 0.13, unlit('#9ad8ff'), { parent: H.cabPhone, y: 0.008, rx: -Math.PI / 2 }); H.cabGlow.userData.noND = true;
    const lmp = group({ parent: dk, x: 0.15, y: 0.775, z: -0.4 }); cyl(0.06, 0.07, 0.03, toon('#2a2a30'), { parent: lmp }); cyl(0.01, 0.01, 0.3, toon('#2a2a30'), { parent: lmp, y: 0.15 }); cone(0.09, 0.1, toon('#c8a040'), { parent: lmp, y: 0.32 }); bulb(R, 1.35, 1.05, -1.1, H, 1.4, '#ffd8a0', 4);
    const ph = group({ parent: dk, x: 0.2, y: 1.45, z: -0.62 }); tbox(0.3, 0.38, 0.02, toon('#6a4a2a'), { parent: ph }); plane(0.26, 0.34, toon('#ffffff', ctex(130, 170, (g, w, h) => { g.fillStyle = '#f2d8b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c98a5e'; for (const [x, c] of [[45, '#2f5aa0'], [85, '#f2c84a']]) { g.beginPath(); g.arc(x, 70, 16, 0, 7); g.fill(); g.fillStyle = c; g.fillRect(x - 18, 88, 36, 60); g.fillStyle = '#c98a5e'; } g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(45, 64, 16, Math.PI, 0); g.fill(); g.beginPath(); g.arc(85, 64, 16, Math.PI, 0); g.fill(); })), { parent: ph, z: 0.012 });
    const ch = group({ parent: R, x: 0.62, z: -0.55, ry: Math.PI / 2 }); tbox(0.42, 0.05, 0.42, toon('#3a4a5a'), { parent: ch, y: 0.46 }); tbox(0.42, 0.5, 0.05, toon('#3a4a5a'), { parent: ch, y: 0.72, z: -0.2 }); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(0.015, 0.015, 0.46, toon('#1a1a1e'), { parent: ch, x: a, z: b, y: 0.23 });
    tbox(0.6, 1.9, 0.5, toon('#7a8a96'), { parent: R, x: 1.25, y: 0.95, z: 0.95 }); tbox(0.02, 0.3, 0.06, toon('#c8c8c0'), { parent: R, x: 0.94, y: 1.0, z: 0.95 });
    bulb(R, 0, 2.3, 0.2, H, 1.2, '#f2f0e0', 5);
  }
  // BASKETBALL COURT (dusk): concrete court, hoop at x -6 facing +x, three bleacher tiers along z -2.7..-4.5 (seat tops 0.4 / 0.8 / 1.2), chain-link fence, houses beyond
  { const G = group({ parent: root, x: X.court }); H.courtG = G;
    const ctx = ctex(1024, 768, (g, w, h) => { g.fillStyle = '#6a8a7a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8643a'; g.fillRect(60, 60, w - 120, h - 120); noise(g, w, h, 3000, ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.05)'], 4);
      g.strokeStyle = '#fbfbf2'; g.lineWidth = 8; g.strokeRect(60, 60, w - 120, h - 120); g.beginPath(); g.moveTo(w / 2, 60); g.lineTo(w / 2, h - 60); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 90, 0, 7); g.stroke();
      g.strokeRect(60, h / 2 - 110, 210, 220); g.beginPath(); g.arc(60, h / 2, 330, -1.2, 1.2); g.stroke(); g.strokeRect(w - 270, h / 2 - 110, 210, 220); g.beginPath(); g.arc(w - 60, h / 2, 330, Math.PI - 1.2, Math.PI + 1.2); g.stroke(); });
    plane(16, 10, toon('#ffffff', ctx), { parent: G, rx: -Math.PI / 2, y: 0.003, z: 0.6 }); plane(30, 24, toon('#8a8a82'), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 0 });
    const hp = group({ parent: G, x: -7.2, z: 0.6 }); cyl(0.08, 0.1, 3.4, toon('#2a4a8a'), { parent: hp, y: 1.7 }); tbox(0.9, 0.08, 0.08, toon('#2a4a8a'), { parent: hp, x: 0.45, y: 3.3 }); const bb = tbox(0.05, 1.05, 1.8, toon('#fbfbf8'), { parent: hp, x: 0.9, y: 3.3 }); tbox(0.06, 0.45, 0.6, toon('#c8282a'), { parent: hp, x: 0.93, y: 3.1 }); tbox(0.065, 0.39, 0.54, toon('#fbfbf8'), { parent: hp, x: 0.935, y: 3.1 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), toon('#e8602a')); rim.rotation.x = Math.PI / 2; rim.position.set(1.18, 3.0, 0); hp.add(rim); cyl(0.23, 0.15, 0.4, toon('#fbfbf8', null, { transparent: true, opacity: 0.6 }), { parent: hp, x: 1.18, y: 2.8, open: true, cast: false });
    const hp2 = group({ parent: G, x: 7.2, z: 0.6, ry: Math.PI }); cyl(0.08, 0.1, 3.4, toon('#2a4a8a'), { parent: hp2, y: 1.7 }); tbox(0.9, 0.08, 0.08, toon('#2a4a8a'), { parent: hp2, x: 0.45, y: 3.3 }); tbox(0.05, 1.05, 1.8, toon('#fbfbf8'), { parent: hp2, x: 0.9, y: 3.3 });
    const bl = toon('#a8a49a'), blT = toon('#c8c4ba'); for (let t = 0; t < 3; t++) { tbox(12, 0.4 * (t + 1), 0.6, bl, { parent: G, y: 0.2 * (t + 1), z: -3.0 - t * 0.6 }); tbox(12, 0.04, 0.62, blT, { parent: G, y: 0.4 * (t + 1) + 0.02, z: -3.0 - t * 0.6 }); }
    const fz = ctex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(200,200,200,0.9)'; g.lineWidth = 2; for (let k = -w; k < w * 2; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); g.beginPath(); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); } }, true); fz.repeat.set(20, 3);
    const fe = plane(26, 3.2, new THREE.MeshBasicMaterial({ map: fz, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), { parent: G, y: 1.6, z: -5.0 }); fe.userData.noND = true; for (let x = -13; x <= 13; x += 2.6) cyl(0.04, 0.04, 3.2, toon('#7a7a7a'), { parent: G, x, y: 1.6, z: -5.0 });
    const fe2 = plane(26, 3.2, new THREE.MeshBasicMaterial({ map: fz, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), { parent: G, y: 1.6, z: 6.6 }); fe2.userData.noND = true;
    const hc = ['#e8c8a0', '#c8d8e8', '#f2d8d8', '#d8e8c8', '#f0e0b0']; for (let k = 0; k < 6; k++) { const h = group({ parent: G, x: -12.5 + k * 5, z: -8.5 }); tbox(4.4, 3.2 + (k % 2) * 1.2, 0.3, toon('#ffffff', T.wall(hc[k % 5])), { parent: h, y: 1.6 + (k % 2) * 0.6, tm: 2 }); windowAt(h, -0.9, 1.7, 0.16, 1.0, 0.8, winNightP()); tbox(4.6, 0.2, 1.2, toon('#8a4a3a'), { parent: h, y: 3.3 + (k % 2) * 1.2, z: 0.4, rx: 0.3 }); }
    for (let k = 0; k < 6; k++) { const h = group({ parent: G, x: -12.5 + k * 5, z: 9.4, ry: Math.PI }); tbox(4.4, 3.4, 0.3, toon('#ffffff', T.wall(hc[(k + 2) % 5])), { parent: h, y: 1.7, tm: 2 }); windowAt(h, 0.9, 1.7, 0.16, 1.0, 0.8, winNightP()); }
    H.courtS = plane(3.6, 0.6, new THREE.MeshBasicMaterial({ map: sign('BRGY. SAN ROQUE COVERED COURT', null, 3.6, 0.6, '#1f3f7a', '#f2d24a') }), { parent: G, y: 3.4, z: -4.9 }); H.texts.push(H.courtS);
    for (const x of [-4, 4]) { const lp = group({ parent: G, x, z: -4.6 }); cyl(0.06, 0.08, 5, toon('#4a5a64'), { parent: lp, y: 2.5 }); tbox(0.7, 0.1, 0.24, toon('#4a5a64'), { parent: lp, y: 5.0, z: 0.3 }); bulb(G, x, 4.85, -4.3, H, 3.2, '#ffe6b0', 14); }
    H.duffel = group({ parent: G }); { const d = H.duffel; cyl(0.17, 0.17, 0.6, toon('#2a3a5a'), { parent: d, y: 0.17, rz: Math.PI / 2 }); tbox(0.4, 0.02, 0.06, toon('#1a1a1e'), { parent: d, y: 0.35 }); } H.duffel.visible = false;
  }
  // JOHN'S HOUSE (night): front wall at z 0 with the doorway (x -0.5..0.5, 2.1 high); the door hinges at x -0.5 and swings inside;
  // the sala inside (z 0..-3.6) with a sofa and the barkada photo; the porch outside (z 0..2.4), a low gate at z 3.4, the dark street beyond
  { const G = group({ parent: root, x: X.jhouse }); H.jhouseG = G; const wl = toon('#ffffff', T.wall('#e8dcc4'));
    plane(7, 3.8, toon('#ffffff', T.wood()), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -1.8 }); const pt = T.tiles(); pt.repeat.set(5, 2); plane(7, 2.6, toon('#ffffff', pt), { parent: G, rx: -Math.PI / 2, y: 0.004, z: 1.3 });
    plane(20, 12, toon('#3a3a40'), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 8 });
    tbox(3.0, 2.8, 0.2, wl, { parent: G, x: -2.0, y: 1.4 }); tbox(3.0, 2.8, 0.2, wl, { parent: G, x: 2.0, y: 1.4 }); tbox(1.0, 0.7, 0.2, wl, { parent: G, y: 2.45 }); tbox(1.08, 0.06, 0.24, toon('#6a4a2a'), { parent: G, y: 2.1 });
    for (const s of [-1, 1]) tbox(0.06, 2.1, 0.24, toon('#6a4a2a'), { parent: G, x: s * 0.53, y: 1.05 });
    H.jDoor = group({ parent: G, x: -0.5, z: -0.06 }); tbox(1.0, 2.08, 0.05, toon('#7a4e2a'), { parent: H.jDoor, x: 0.5, y: 1.04 }); for (const y of [0.55, 1.5]) tbox(0.7, 0.6, 0.02, toon('#6a4222'), { parent: H.jDoor, x: 0.5, y, z: 0.03 }); sph(0.03, toon('#c8a040'), { parent: H.jDoor, x: 0.88, y: 1.0, z: 0.05 });
    windowAt(G, -2.0, 1.55, 0.11, 1.2, 0.9, ctex(256, 256, (g, w, h) => { g.fillStyle = '#ffd890'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b870'; g.fillRect(0, 0, w * 0.2, h); g.fillRect(w * 0.8, 0, w * 0.2, h); }));
    windowAt(G, 2.0, 1.55, 0.11, 1.2, 0.9, ctex(256, 256, (g, w, h) => { g.fillStyle = '#ffd890'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b870'; g.fillRect(0, 0, w * 0.2, h); g.fillRect(w * 0.8, 0, w * 0.2, h); }));
    tbox(7, 2.8, 0.2, toon('#ffffff', T.wall('#f2e6cc')), { parent: G, y: 1.4, z: -3.7 }); for (const s of [-1, 1]) tbox(0.2, 2.8, 3.8, toon('#ffffff', T.wall('#f2e6cc')), { parent: G, x: s * 3.5, y: 1.4, z: -1.8 }); tbox(7.2, 0.15, 3.9, toon('#d8d0c0'), { parent: G, y: 2.8, z: -1.8, cast: false });
    tbox(7.4, 0.15, 2.8, toon('#8a4a3a'), { parent: G, y: 2.9, z: 1.2, rx: -0.12, cast: false }); for (const s of [-1, 1]) cyl(0.07, 0.07, 2.8, toon('#e8dcc4'), { parent: G, x: s * 3.3, y: 1.4, z: 2.4 });
    const sf = group({ parent: G, x: -1.4, z: -3.1 }); tbox(1.9, 0.42, 0.8, toon('#4a6a8a'), { parent: sf, y: 0.21 }); tbox(1.9, 0.5, 0.2, toon('#3a5a7a'), { parent: sf, y: 0.6, z: -0.3 }); for (const s of [-1, 1]) tbox(0.2, 0.55, 0.8, toon('#3a5a7a'), { parent: sf, x: s * 0.95, y: 0.3 });
    photo(G, 1.4, 1.6, -3.58, (g, w, h) => { g.fillStyle = '#bfe0f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d8a0'; g.fillRect(0, h * 0.7, w, h); for (const [x, c] of [[40, '#2f5aa0'], [80, '#f2c84a'], [120, '#2a7a4a']]) { g.fillStyle = '#c98a5e'; g.beginPath(); g.arc(x, 90, 15, 0, 7); g.fill(); g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(x, 84, 15, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - 17, 106, 34, 56); } }, 0.5, 0.4);
    const tb = group({ parent: G, x: 1.6, z: -2.6 }); tbox(0.8, 0.05, 0.5, toon('#8a5a32'), { parent: tb, y: 0.72 }); for (const [a, b] of [[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]]) cyl(0.02, 0.02, 0.72, toon('#5a3a1e'), { parent: tb, x: a, z: b, y: 0.36 }); cyl(0.12, 0.08, 0.2, toon('#f2e8d0'), { parent: tb, y: 0.85 }); bulb(G, 1.6, 1.4, -2.6, H, 1.2, '#ffcf90', 4);
    bulb(G, 0, 2.6, -1.8, H, 1.6, '#ffd8a0', 6); bulb(G, 0, 2.55, 0.5, H, 1.8, '#ffe6b0', 5);
    for (const x of [-3.0, 3.0]) { const p = group({ parent: G, x, z: 2.0 }); cyl(0.22, 0.16, 0.42, toon('#b8643a'), { parent: p, y: 0.21 }); for (let k = 0; k < 6; k++) sph(0.17, toon('#3f7a3a'), { parent: p, x: 0.1 * Math.cos(k), y: 0.58 + k * 0.05, z: 0.1 * Math.sin(k) }); }
    for (let x = -3.4; x <= 3.4; x += 0.2) if (Math.abs(x) > 0.75) cyl(0.015, 0.015, 1.0, toon('#2a2a30'), { parent: G, x, y: 0.5, z: 3.4, cast: false }); tbox(6.8, 0.04, 0.04, toon('#2a2a30'), { parent: G, y: 1.0, z: 3.4 });
    for (let k = 0; k < 4; k++) { const h = group({ parent: G, x: -9 + k * 6, z: 11, ry: Math.PI }); tbox(5, 3.2, 0.3, toon('#ffffff', T.wall(['#c8b8a0', '#a8b8c8', '#c8a8a8', '#b8c8a8'][k])), { parent: h, y: 1.6, tm: 2 }); windowAt(h, 0, 1.6, 0.16, 1.0, 0.8, winNightP()); }
    const sl = group({ parent: G, x: 4.6, z: 5 }); cyl(0.05, 0.06, 4.2, toon('#4a5a64'), { parent: sl, y: 2.1 }); bulb(G, 4.6, 4.0, 5, H, 1.6, '#ffd8a0', 10);
  }
  // BEACH (sunset): sand to z -5, the sea beyond, a driftwood log along x at z -0.9 (seat top 0.36), a cooler (seat 0.42) at x 1.5, a small bonfire at z 0.7; palms both sides
  { const G = group({ parent: root, x: X.beach }); H.beachG = G;
    const sd = ctex(256, 256, (g, w, h) => { g.fillStyle = '#e8cfa0'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#d8bc8a', '#f2dcb0', '#c8ac7a']); }, true); sd.repeat.set(10, 6);
    plane(40, 22, toon('#ffffff', sd), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 5.5 });
    const se = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2a070'); gr.addColorStop(0.25, '#5a7ab0'); gr.addColorStop(1, '#2a5a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,220,160,0.55)'; for (let i = 0; i < 60; i++) { const y = 10 + i * 4, ww = 160 - i * 2; g.fillRect(w / 2 - ww / 2 + Math.sin(i) * 10, y, ww, 2); } });
    const sea = plane(80, 50, toon('#ffffff', se), { parent: G, rx: -Math.PI / 2, y: -0.02, z: -30 }); sea.userData.keepTex = true;
    H.foam = group({ parent: G }); for (let k = 0; k < 40; k++) { const f = plane(0.9, 0.12, unlit('#fbfbf8', null, { transparent: true, opacity: 0.8 }), { parent: H.foam, rx: -Math.PI / 2, x: -18 + k * 0.92, y: 0.006, z: -5.3 + 0.12 * Math.sin(k * 1.7) }); f.userData.noND = true; }
    const sun = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: '#ffd08a', fog: false })); sun.position.set(0, 4, -58); G.add(sun); sun.userData.noND = true;
    const log = cyl(0.18, 0.2, 2.4, toon('#8a6a4a'), { parent: G, y: 0.18, z: -0.9, rz: Math.PI / 2 }); for (const s of [-1, 1]) cyl(0.17, 0.17, 0.01, toon('#c8a878'), { parent: G, x: s * 1.205, y: 0.18, z: -0.9, rz: Math.PI / 2 });
    const cl = group({ parent: G, x: 1.75, z: -0.6 }); tbox(0.5, 0.4, 0.36, toon('#2a6ab0'), { parent: cl, y: 0.2 }); tbox(0.52, 0.06, 0.38, toon('#fbfbf8'), { parent: cl, y: 0.42 });
    H.fire = group({ parent: G, z: 0.8 }); for (let k = 0; k < 6; k++) cyl(0.04, 0.04, 0.6, toon('#5a3a22'), { parent: H.fire, y: 0.06, ry: k * 0.52, rz: Math.PI / 2 - 0.3 }); for (let k = 0; k < 8; k++) sph(0.07, toon('#6a6a68'), { parent: H.fire, x: 0.32 * Math.cos(k * 0.785), y: 0.04, z: 0.32 * Math.sin(k * 0.785) });
    H.flames = []; for (let k = 0; k < 5; k++) { const fl = cone(0.09 - k * 0.01, 0.35, unlit(['#ffb030', '#ff7a20', '#ffd060', '#ff9030', '#fff0a0'][k], null, { transparent: true, opacity: 0.9 }), { parent: H.fire, x: 0.08 * Math.cos(k * 1.3), y: 0.25, z: 0.08 * Math.sin(k * 1.3), cast: false }); fl.userData.noND = true; H.flames.push(fl); }
    const fireL = new THREE.PointLight('#ffa050', 0, 6, 1.4); fireL.position.set(0, 0.6, 0.8); G.add(fireL); fireL.userData.base = 1.8; H.lights.push(fireL);
    const palm = (x, z, lean) => { const p = group({ parent: G, x, z }); for (let k = 0; k < 10; k++) cyl(0.13 - k * 0.006, 0.14 - k * 0.006, 0.55, toon(k % 2 ? '#8a6a4a' : '#7a5a3a'), { parent: p, x: lean * k * k * 0.012, y: 0.27 + k * 0.52 });
      const tx = lean * 81 * 0.012, ty = 5.2; for (let k = 0; k < 8; k++) { const a = k * 0.785; const lf = tbox(0.5, 0.03, 2.2, toon(k % 2 ? '#3f8a3a' : '#2f7a34'), { parent: p, x: tx + Math.cos(a) * 0.9, y: ty - 0.3, z: Math.sin(a) * 0.9 }); lf.rotation.set(0.35, -a + Math.PI / 2, 0, 'YXZ'); } for (let k = 0; k < 3; k++) sph(0.12, toon('#6a5a2a'), { parent: p, x: tx + 0.12 * Math.cos(k * 2), y: ty - 0.1, z: 0.12 * Math.sin(k * 2) }); };
    palm(-5.5, -2.5, 1); palm(-7.5, 1.5, 0.6); palm(5.2, -2.0, -1); palm(7.6, 2.4, -0.5);
    const mat = plane(1.6, 1.0, toon('#ffffff', ctex(128, 80, (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#e8402a' : '#fbf2d8'; g.fillRect(x, 0, 16, h); } })), { parent: G, rx: -Math.PI / 2, x: -2.2, y: 0.005, z: 0.2 });
  }
  // GARDEN outside the reception (night): lawn, a path from the venue doors (z -3.8) toward +z, string lights, lamp posts, a bench; the venue facade with glowing glass doors
  { const G = group({ parent: root, x: X.gardenR }); H.gardenRG = G;
    const ln = ctex(256, 256, (g, w, h) => { g.fillStyle = '#4a7a3a'; g.fillRect(0, 0, w, h); noise(g, w, h, 3000, ['#3f6a32', '#568a44', '#447436']); }, true); ln.repeat.set(8, 8);
    plane(30, 22, toon('#ffffff', ln), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 5 }); const pv = T.tiles(); pv.repeat.set(1, 6); plane(1.6, 12, toon('#ffffff', pv), { parent: G, rx: -Math.PI / 2, y: 0.005, z: 2.2 });
    tbox(16, 4.6, 0.3, toon('#ffffff', T.wall('#f2ead8')), { parent: G, y: 2.3, z: -4.1, tm: 3 }); tbox(16.4, 0.3, 1.6, toon('#8a4a3a'), { parent: G, y: 4.7, z: -3.6, rx: -0.1 });
    for (const x of [-0.7, 0.7]) { const d = plane(1.3, 2.5, new THREE.MeshBasicMaterial({ color: '#ffe0a8', fog: false }), { parent: G, x, y: 1.25, z: -3.94 }); d.userData.noND = true; tbox(0.08, 2.6, 0.12, toon('#c8a040'), { parent: G, x: x * 2 - (x > 0 ? 0.65 : -0.65), y: 1.3, z: -3.92 }); }
    tbox(0.06, 2.6, 0.12, toon('#c8a040'), { parent: G, y: 1.3, z: -3.92 }); tbox(2.9, 0.1, 0.14, toon('#c8a040'), { parent: G, y: 2.6, z: -3.92 });
    for (const x of [-5, -3, 3, 5]) { const w2 = plane(1.2, 1.6, new THREE.MeshBasicMaterial({ color: '#ffd890', fog: false }), { parent: G, x, y: 1.7, z: -3.94 }); w2.userData.noND = true; }
    H.recOutS = plane(3.0, 0.5, new THREE.MeshBasicMaterial({ map: sign('KATE & MIKE', 'SALAMAT SA PAGDALO', 3.0, 0.5, '#fbf6ec', '#b0805a') }), { parent: G, y: 3.25, z: -3.93 }); H.texts.push(H.recOutS);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 26; k++) { const x = -6.5 + k * 0.52, z = -2 + r * 3, y = 3.6 - 0.45 * Math.sin(Math.PI * k / 25); const b = sph(0.05, unlit(['#ffe6a0', '#fff6d8', '#ffd0a0'][k % 3]), { parent: G, x, y, z, cast: false }); b.userData.noND = true; }
    for (const x of [-6.8, 6.8]) cyl(0.05, 0.05, 3.8, toon('#3a3a3a'), { parent: G, x, y: 1.9, z: 1 });
    for (const [x, z] of [[-2.4, 0.5], [2.4, 3.5], [-2.4, 6.5]]) { const lp = group({ parent: G, x, z }); cyl(0.05, 0.06, 2.6, toon('#2a2a30'), { parent: lp, y: 1.3 }); const gl = sph(0.16, unlit('#fff2c4'), { parent: lp, y: 2.7, cast: false }); gl.userData.noND = true; bulb(G, x, 2.6, z, H, 1.8, '#ffe0a8', 7); }
    const bn = group({ parent: G, x: 2.2, z: 1.2, ry: -Math.PI / 2 }); tbox(1.4, 0.06, 0.42, toon('#8a5a32'), { parent: bn, y: 0.45 }); tbox(1.4, 0.4, 0.05, toon('#8a5a32'), { parent: bn, y: 0.72, z: -0.2 }); for (const s of [-1, 1]) tbox(0.06, 0.45, 0.42, toon('#2a2a30'), { parent: bn, x: s * 0.66, y: 0.225 });
    for (const [x, z] of [[-1.4, -2.6], [1.4, -2.6], [-1.4, 0.6], [1.4, 4.0], [-1.4, 4.0]]) for (let k = 0; k < 5; k++) sph(0.22, toon(k % 2 ? '#2f6a2a' : '#3f7a3a'), { parent: G, x: x + 0.18 * Math.cos(k * 1.3), y: 0.22, z: z + 0.18 * Math.sin(k * 1.3) });
    for (const [x, z] of [[-1.4, -2.6], [1.4, -2.6], [1.4, 4.0]]) for (let k = 0; k < 6; k++) sph(0.06, toon(['#fbfbf8', '#f2b8c6'][k % 2]), { parent: G, x: x + 0.22 * Math.cos(k), y: 0.42, z: z + 0.2 * Math.sin(k), cast: false });
  }
  // extra props for this story: the wall clock in the restaurant (hands set by w.ks.clock), the enrollment papers, the registrar table, the reception toast glasses
  { const R = H.restoClock = group({ parent: root, x: X.resto + 1.5, y: 2.2, z: -2.12 }); cyl(0.26, 0.26, 0.05, toon('#fbfaf4'), { parent: R, rx: Math.PI / 2 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 8, 28), toon('#2a2a30')); R.add(rim);
    for (let k = 0; k < 12; k++) tbox(0.015, 0.04, 0.01, toon('#2a2a30'), { parent: R, x: 0.21 * Math.sin(k * 0.5236), y: 0.21 * Math.cos(k * 0.5236), z: 0.03, rz: -k * 0.5236 });
    H.clkH = group({ parent: R, z: 0.035 }); tbox(0.018, 0.12, 0.008, toon('#1a1a1e'), { parent: H.clkH, y: 0.05 }); H.clkM = group({ parent: R, z: 0.04 }); tbox(0.012, 0.18, 0.008, toon('#1a1a1e'), { parent: H.clkM, y: 0.08 }); }
  { const S = group({ parent: root, x: X.school }); H.papersF = group({ parent: S, x: 0.45, z: -0.9 }); for (let k = 0; k < 6; k++) tbox(0.21, 0.004, 0.29, toon(k % 3 ? '#fbfbf8' : '#f2e8a0'), { parent: H.papersF, x: 0.3 * Math.cos(k * 1.9) * (k % 2 ? 1 : 0.6), y: 0.003 + k * 0.001, z: 0.25 * Math.sin(k * 1.7), ry: k * 0.7 }); H.papersF.visible = false;
    const rt = group({ parent: S, z: -9.6 }); tbox(2.4, 0.05, 0.7, toon('#8a5a32'), { parent: rt, y: 0.75 }); tbox(2.4, 0.7, 0.05, toon('#6a4222'), { parent: rt, y: 0.38, z: 0.33 }); for (let k = 0; k < 4; k++) tbox(0.24, 0.02 + 0.02 * k, 0.32, toon('#fbfbf8'), { parent: rt, x: -0.9 + k * 0.6, y: 0.79 });
    H.regS = plane(2.2, 0.4, new THREE.MeshBasicMaterial({ map: sign('ENROLLMENT • 1ST SEMESTER', null, 2.2, 0.4, '#2a5aa0', '#fbfbf8') }), { parent: rt, y: 1.85, z: -0.5 }); H.texts.push(H.regS); }
  // ================= "PINATAWAD NIYA AKO" =================
  const xtree = (parent, x, z, s = 1, y = 0) => { const t = group({ parent, x, y, z }); t.scale.setScalar(s); cyl(0.05, 0.06, 0.25, toon('#6a4a2a'), { parent: t, y: 0.12 }); cyl(0.2, 0.17, 0.2, toon('#c8302a'), { parent: t, y: 0.1 });
    for (let k = 0; k < 4; k++) cone(0.56 - k * 0.11, 0.6, toon(k % 2 ? '#2f7a3a' : '#27693a'), { parent: t, y: 0.5 + k * 0.32 });
    const cols = ['#ff4a4a', '#ffd24a', '#4ab0ff', '#ff8ae0', '#fff6d0']; for (let k = 0; k < 30; k++) { const hh = 0.32 + (k / 30) * 1.25, r = Math.max(0.06, 0.54 - (hh - 0.3) * 0.36), a = k * 2.4; const b = sph(0.035, unlit(cols[k % 5]), { parent: t, x: Math.cos(a) * r, y: hh, z: Math.sin(a) * r, cast: false }); b.userData.noND = true; }
    for (let k = 0; k < 8; k++) { const a = k * 0.8 + 0.3, hh = 0.5 + (k % 4) * 0.28, r = Math.max(0.08, 0.5 - (hh - 0.3) * 0.36); sph(0.06, toon(['#c8302a', '#f2c84a', '#3a6ad0', '#f6f6f6'][k % 4]), { parent: t, x: Math.cos(a) * r, y: hh, z: Math.sin(a) * r }); }
    const st = sph(0.09, unlit('#ffe060'), { parent: t, y: 1.78, cast: false }); st.userData.noND = true; return t; };
  const parol = (parent, x, y, z, col = '#ffd24a', s = 1, ry = 0) => { const g = group({ parent, x, y, z, ry }); g.scale.setScalar(s); const sh = new THREE.Shape();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.11 : 0.26, a = Math.PI / 2 + k * Math.PI / 5; const px = Math.cos(a) * r, py = Math.sin(a) * r; if (k) sh.lineTo(px, py); else sh.moveTo(px, py); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: false })); m.userData.noND = true; g.add(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.014, 6, 30), new THREE.MeshBasicMaterial({ color: '#fff2c0', fog: false })); ring.userData.noND = true; g.add(ring);
    for (const sx of [-0.07, 0, 0.07]) { const tl = plane(0.03, 0.42, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: false }), { parent: g, x: sx, y: -0.47 }); tl.userData.noND = true; } return g; };
  const couple = (g, w, h) => { g.fillStyle = '#bfe0f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d8a0'; g.fillRect(0, h * 0.72, w, h); for (const [x, c, hc] of [[58, '#3a5a8a', '#16120f'], [102, '#e85a7a', '#1c1412']]) { g.fillStyle = '#c98a5e'; g.beginPath(); g.arc(x, 92, 17, 0, 7); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(x, 86, 17, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - 19, 110, 38, 60); } g.fillStyle = '#e8402a'; g.beginPath(); g.arc(80, 50, 9, 0, 7); g.fill(); };
  // KEVIN & JOY'S APARTMENT (night/day): front wall at z 0 with the doorway (x -0.5..0.5), door hinged at x -0.5 swinging inside;
  // kitchen counter + stove along the left wall (x -3.2, z -1.1..-3.3); dining table (-1.25, -2.3) with chairs at x -1.95 (faces +x) and -0.55 (faces -x);
  // sofa against the back wall (centre 1.4, -3.75, faces +z, seat 0.45, front edge z -3.35); coffee table (1.4, -2.75); the Christmas tree in the back-right corner
  { const G = group({ parent: root, x: X.apt }); H.aptG = G; const wl = toon('#ffffff', T.wall('#efe0c8')), wi = toon('#ffffff', T.wall('#f6ead2'));
    const fl = T.wood(); fl.repeat.set(5, 3); plane(7, 4.4, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -2.2 });
    const ct = T.tiles(); ct.repeat.set(7, 2); plane(9, 2.4, toon('#ffffff', ct), { parent: G, rx: -Math.PI / 2, y: 0.004, z: 1.2 }); plane(40, 24, toon('#202026'), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 12 });
    tbox(4.0, 2.8, 0.2, wl, { parent: G, x: -2.5, y: 1.4, tm: 2 }); tbox(4.0, 2.8, 0.2, wl, { parent: G, x: 2.5, y: 1.4, tm: 2 }); tbox(1.0, 0.7, 0.2, wl, { parent: G, y: 2.45 });
    tbox(1.08, 0.06, 0.24, toon('#6a4a2a'), { parent: G, y: 2.1 }); for (const s of [-1, 1]) tbox(0.06, 2.1, 0.24, toon('#6a4a2a'), { parent: G, x: s * 0.53, y: 1.05 });
    H.aDoor = group({ parent: G, x: -0.5, z: -0.06 }); tbox(1.0, 2.08, 0.05, toon('#8a5a32'), { parent: H.aDoor, x: 0.5, y: 1.04 }); for (const y of [0.55, 1.5]) tbox(0.7, 0.6, 0.02, toon('#74482a'), { parent: H.aDoor, x: 0.5, y, z: 0.03 }); sph(0.03, toon('#c8a040'), { parent: H.aDoor, x: 0.88, y: 1.0, z: 0.05 }); sph(0.03, toon('#c8a040'), { parent: H.aDoor, x: 0.88, y: 1.0, z: -0.05 });
    const wreath = group({ parent: H.aDoor, x: 0.5, y: 1.62, z: 0.05 }); H.aWreath = wreath; for (let k = 0; k < 14; k++) sph(0.06, toon(k % 3 ? '#2f7a3a' : '#3f8a44'), { parent: wreath, x: 0.16 * Math.cos(k * 0.45), y: 0.16 * Math.sin(k * 0.45) }); tbox(0.08, 0.06, 0.03, toon('#c8302a'), { parent: wreath, y: -0.17, z: 0.04 });
    H.aDoor.traverse((o) => { o.userData.dyn = true; });
    tbox(7.2, 2.8, 0.2, wi, { parent: G, y: 1.4, z: -4.4, tm: 2 }); for (const s of [-1, 1]) tbox(0.2, 2.8, 4.4, wi, { parent: G, x: s * 3.5, y: 1.4, z: -2.2, tm: 2 }); tbox(7.2, 0.15, 4.6, toon('#e8e0d0'), { parent: G, y: 2.82, z: -2.2, cast: false });
    // outside: the apartment-building corridor (neighbour doors, railing, a wall lamp)
    for (const x of [-3.2, 3.2]) { tbox(0.95, 2.05, 0.04, toon('#6a5a7a'), { parent: G, x, y: 1.03, z: 0.12 }); tbox(0.2, 0.12, 0.02, toon('#e8e0c8'), { parent: G, x, y: 1.75, z: 0.14 }); }
    for (let x = -4.4; x <= 4.4; x += 0.25) cyl(0.015, 0.015, 1.0, toon('#3a3a40'), { parent: G, x, y: 0.5, z: 2.35, cast: false }); tbox(9, 0.05, 0.06, toon('#3a3a40'), { parent: G, y: 1.0, z: 2.35 });
    tbox(9.4, 0.15, 2.6, toon('#c8c0b0'), { parent: G, y: 2.95, z: 1.2, cast: false }); { const wlamp = group({ parent: G, x: 1.2, y: 2.25, z: 0.14 }); tbox(0.2, 0.12, 0.1, toon('#e8e0c8'), { parent: wlamp }); const gl = sph(0.06, unlit('#fff2c4'), { parent: wlamp, z: 0.06, cast: false }); gl.userData.noND = true; } bulb(G, 1.2, 2.3, 0.8, H, 1.4, '#ffe0a8', 5);
    for (let k = 0; k < 5; k++) { const b = group({ parent: G, x: -12 + k * 6, z: 13, ry: Math.PI }); tbox(5, 7, 0.3, toon('#ffffff', T.wall(['#5a6070', '#4a5468', '#626070', '#505a66', '#5a5868'][k])), { parent: b, y: 3.5, tm: 2 }); for (let r = 0; r < 3; r++) windowAt(b, (r - 1) * 1.5, 2.0 + (r % 2) * 2.2, 0.16, 0.8, 0.7, winNightP()); }
    // kitchen: counter, stove, pan (sinangag) + smoke, sopas pot, upper cabinets, small fridge
    { const kc = group({ parent: G, x: -3.12, z: -2.2 }); tbox(0.6, 0.88, 2.2, toon('#e8dcc4'), { parent: kc, y: 0.44 }); tbox(0.64, 0.04, 2.24, toon('#8a8e94'), { parent: kc, y: 0.9 }); for (const z of [-0.6, 0, 0.6]) tbox(0.02, 0.62, 0.5, toon('#d0c4a8'), { parent: kc, x: 0.31, y: 0.44, z });
      tbox(0.46, 0.06, 0.62, toon('#2a2a30'), { parent: kc, y: 0.95, z: -0.45 }); for (const z of [-0.6, -0.3]) cyl(0.08, 0.08, 0.012, toon('#4a4a50'), { parent: kc, y: 0.985, z });
      H.aPan = group({ parent: kc, x: 0.02, y: 1.0, z: -0.6 }); cyl(0.17, 0.14, 0.05, toon('#2a2a2e'), { parent: H.aPan, y: 0.025 }); cyl(0.15, 0.15, 0.02, toon('#e8c878'), { parent: H.aPan, y: 0.045 }); for (let k = 0; k < 9; k++) sph(0.02, toon(k % 3 ? '#5a3a1a' : '#c84a2a'), { parent: H.aPan, x: 0.09 * Math.cos(k * 1.9), y: 0.055, z: 0.09 * Math.sin(k * 1.9) }); tbox(0.04, 0.025, 0.26, toon('#1a1a1e'), { parent: H.aPan, x: 0.28, y: 0.04, rz: 0, ry: Math.PI / 2 });
      H.aSmoke = group({ parent: kc, x: 0.02, y: 1.05, z: -0.6 }); for (let k = 0; k < 6; k++) { const s2 = sph(0.07, new THREE.MeshBasicMaterial({ color: '#5a5a5e', transparent: true, opacity: 0.45 }), { parent: H.aSmoke, cast: false }); s2.userData.noND = true; }
      H.aPot = mkPot(kc, 0.14, '#c8ccd2', '#e8c070', true); H.aPot.position.set(0, 0.98, -0.3);
      tbox(0.36, 0.62, 2.1, toon('#c8a878'), { parent: kc, x: -0.1, y: 1.95 }); for (const z of [-0.7, 0, 0.7]) sph(0.018, toon('#8a6a3a'), { parent: kc, x: 0.09, y: 1.72, z: z + 0.25 });
      for (let k = 0; k < 3; k++) cyl(0.035, 0.03, 0.14, toon(['#c8302a', '#f2c230', '#3a8a5a'][k]), { parent: kc, x: -0.12, y: 0.99, z: 0.45 + k * 0.12 }); const rc = group({ parent: kc, y: 0.92, z: 0.3 }); tbox(0.3, 0.22, 0.22, toon('#f2f0ea'), { parent: rc, y: 0.11 }); tbox(0.1, 0.03, 0.02, toon('#3a8a3a'), { parent: rc, x: 0.0, y: 0.12, z: 0.115 }); }
    { const fr = group({ parent: G, x: -3.05, z: -3.95 }); tbox(0.66, 1.65, 0.62, toon('#e8eef2'), { parent: fr, y: 0.83 }); tbox(0.03, 0.4, 0.04, toon('#9aa4ac'), { parent: fr, x: 0.25, y: 1.15, z: 0.32 }); tbox(0.03, 0.4, 0.04, toon('#9aa4ac'), { parent: fr, x: 0.25, y: 0.55, z: 0.32 }); tbox(0.66, 0.02, 0.63, toon('#c8d0d8'), { parent: fr, y: 0.95 });
      for (const [x, y, c] of [[-0.15, 1.35, '#f2c84a'], [0.1, 1.25, '#e85a7a'], [-0.05, 0.7, '#5ab0e8']]) tbox(0.1, 0.1, 0.01, toon(c), { parent: fr, x, y, z: 0.315 }); }
    // dining table + two chairs, the table props (plates + mugs, face-down phone, the keys + ring box)
    { const dt = group({ parent: G, x: -1.25, z: -2.3 }); tbox(0.9, 0.05, 0.72, toon('#ffffff', T.wood()), { parent: dt, y: 0.75 }); for (const [a, b] of [[-0.4, -0.31], [0.4, -0.31], [-0.4, 0.31], [0.4, 0.31]]) tbox(0.05, 0.73, 0.05, toon('#5a3a1e'), { parent: dt, x: a, y: 0.365, z: b });
      tbox(0.92, 0.012, 0.5, toon('#ffffff', ctex(128, 64, (g, w, h) => { g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8302a'; for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) if ((x + y) % 32 === 0) g.fillRect(x, y, 16, 16); })), { parent: dt, y: 0.78 });
      H.aPlates = group({ parent: dt, y: 0.786 }); for (const s of [-1, 1]) { cyl(0.11, 0.08, 0.02, toon('#fbfaf6'), { parent: H.aPlates, x: s * 0.26, y: 0.01 }); sph(0.06, toon('#e8c878'), { parent: H.aPlates, x: s * 0.26, y: 0.025 }).scale.set(1, 0.35, 1); cyl(0.04, 0.035, 0.09, toon(s < 0 ? '#e85a7a' : '#3a6ad0'), { parent: H.aPlates, x: s * 0.2, z: -0.2, y: 0.045 }); }
      H.aPhoneT = group({ parent: dt, x: 0.05, y: 0.79, z: 0.15, ry: 0.4 }); tbox(0.075, 0.012, 0.15, toon('#1a1a1e'), { parent: H.aPhoneT }); tbox(0.06, 0.004, 0.1, toon('#c8a8b8'), { parent: H.aPhoneT, y: 0.008 });
      H.aPhoneLit = plane(0.066, 0.135, new THREE.MeshBasicMaterial({ color: '#cfe4ff', fog: false }), { parent: H.aPhoneT, y: 0.008, rx: -Math.PI / 2 }); H.aPhoneLit.userData.noND = true;
      H.aKeys = group({ parent: dt, x: -0.12, y: 0.79, z: 0.12 }); for (let k = 0; k < 2; k++) { const kk = group({ parent: H.aKeys, x: k * 0.04, ry: k * 0.6 }); tbox(0.018, 0.004, 0.07, toon('#c8a040', null, { emissive: new THREE.Color('#2a1a00') }), { parent: kk }); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 6, 14), toon('#c8a040')); rg.rotation.x = Math.PI / 2; rg.position.z = -0.045; kk.add(rg); }
      H.aRing = group({ parent: dt, x: 0.14, y: 0.79, z: 0.1 }); tbox(0.07, 0.04, 0.06, toon('#a01e2e'), { parent: H.aRing, y: 0.02 }); const lid = tbox(0.07, 0.045, 0.012, toon('#a01e2e'), { parent: H.aRing, y: 0.06, z: -0.03, rx: -0.3 }); const rr = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 8, 16), toon('#f2d27a', null, { emissive: new THREE.Color('#3a2a00') })); rr.position.set(0, 0.048, 0); H.aRing.add(rr); sph(0.008, unlit('#ffffff'), { parent: H.aRing, y: 0.064 });
      H.aSopas = group({ parent: dt, x: 0.2, y: 0.79, z: -0.08 }); cyl(0.09, 0.08, 0.1, toon('#f2f0ea'), { parent: H.aSopas, y: 0.05 }); cyl(0.095, 0.095, 0.02, toon('#3a8ad0'), { parent: H.aSopas, y: 0.105 }); }
    H.aChairs = [seatC(G, -1.95, -2.3, Math.PI / 2, '#8a5a32'), seatC(G, -0.55, -2.3, -Math.PI / 2, '#8a5a32')];
    // sofa, cushions, throw; coffee table; lamp; window; the couple photo; wall clock; shelf
    { const sf = group({ parent: G, x: 1.4, z: -3.75 }); const m = toon('#c86a4a'), dk = toon('#a8563a'); tbox(1.9, 0.38, 0.8, m, { parent: sf, y: 0.19 }); tbox(1.9, 0.55, 0.18, dk, { parent: sf, y: 0.62, z: -0.31 });
      for (const sx of [-1, 1]) tbox(0.16, 0.58, 0.8, dk, { parent: sf, x: sx * 0.95, y: 0.29 }); for (const sx of [-0.42, 0.42]) tbox(0.8, 0.08, 0.6, toon('#d8805e'), { parent: sf, x: sx, y: 0.42, z: 0.06 });
      sph(0.13, toon('#f2c84a'), { parent: sf, x: -0.68, y: 0.6, z: -0.14 }).scale.set(1, 0.9, 0.45); sph(0.13, toon('#3a8a8a'), { parent: sf, x: 0.68, y: 0.6, z: -0.14 }).scale.set(1, 0.9, 0.45);
      tbox(0.5, 0.02, 0.62, toon('#ffffff', ctex(64, 64, (g, w, h) => { g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a8ac8'; for (let y = 0; y < h; y += 12) g.fillRect(0, y, w, 4); })), { parent: sf, x: 0.62, y: 0.47, z: 0.1, rz: 0.04 }); }
    { const tb = group({ parent: G, x: 1.4, z: -2.75 }); tbox(0.9, 0.05, 0.48, toon('#ffffff', T.wood()), { parent: tb, y: 0.42 }); for (const [a, b] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) tbox(0.04, 0.4, 0.04, toon('#4a2e18'), { parent: tb, x: a, y: 0.2, z: b }); H.aMugs = group({ parent: tb, y: 0.445 }); for (const s of [-1, 1]) cyl(0.04, 0.035, 0.09, toon(s < 0 ? '#e85a7a' : '#3a6ad0'), { parent: H.aMugs, x: s * 0.16, y: 0.045 }); }
    { const lt = group({ parent: G, x: 0.12, z: -3.95 }); tbox(0.4, 0.55, 0.36, toon('#6a4a2a'), { parent: lt, y: 0.275 }); cyl(0.05, 0.06, 0.04, toon('#c8a060'), { parent: lt, y: 0.57 }); cyl(0.012, 0.012, 0.3, toon('#c8a060'), { parent: lt, y: 0.72 }); const sh = cyl(0.09, 0.14, 0.18, toon('#f6e2b8', null, { emissive: new THREE.Color('#6a4a20') }), { parent: lt, y: 0.92 }); bulb(G, 0.12, 1.05, -3.85, H, 1.1, '#ffcf90', 4); }
    H.aWinN = windowAt(G, -1.25, 1.6, -4.28, 1.3, 1.0, winCity()); H.aWinD = windowAt(G, -1.25, 1.6, -4.275, 1.3, 1.0, winDay());
    photo(G, 1.4, 1.65, -4.28, couple, 0.5, 0.4); photo(G, 0.75, 1.5, -4.28, couple, 0.22, 0.28);
    { const ck = group({ parent: G, x: 2.45, y: 2.0, z: -4.28 }); cyl(0.16, 0.16, 0.04, toon('#fbf6e8'), { parent: ck, rx: Math.PI / 2 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 24), toon('#2a2a30')); ck.add(rim); tbox(0.012, 0.11, 0.006, toon('#1a1a1a'), { parent: ck, y: 0.05, z: 0.025 }); tbox(0.09, 0.012, 0.006, toon('#1a1a1a'), { parent: ck, x: 0.04, z: 0.026 }); }
    { const sl = group({ parent: G, x: 3.38, y: 1.5, z: -1.8 }); tbox(0.22, 0.03, 1.1, toon('#8a5a32'), { parent: sl }); for (let k = 0; k < 3; k++) { cyl(0.05, 0.04, 0.09, toon('#c8643a'), { parent: sl, z: -0.4 + k * 0.4, y: 0.06 }); for (let j = 0; j < 4; j++) sph(0.045, toon('#3f8a3a'), { parent: sl, z: -0.4 + k * 0.4 + 0.03 * Math.cos(j * 1.6), y: 0.14 + j * 0.02, x: 0.03 * Math.sin(j * 1.6) }); } }
    tbox(1.4, 0.01, 0.9, toon('#ffffff', ctex(128, 96, (g, w, h) => { g.fillStyle = '#c8b090'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a3a2a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#e8dcc0'; g.fillRect(20, 20, w - 40, h - 40); })), { parent: G, x: 1.4, y: 0.006, z: -2.7 });
    H.aTree = xtree(G, 2.95, -3.9, 0.85); parol(G, -1.25, 2.4, -4.2, '#ff6a4a', 0.9);
    H.aTreeL = new THREE.PointLight('#ffb080', 0, 3.5, 1.4); H.aTreeL.position.set(2.8, 1.0, -3.6); G.add(H.aTreeL); H.aTreeL.userData.base = 0.9; H.lights.push(H.aTreeL);
    H.aCeil = bulb(G, 0.2, 2.62, -2.2, H, 1.7, '#ffe6c0', 7); H.aKit = bulb(G, -2.6, 2.62, -2.2, H, 1.2, '#fff0d8', 5);
    // the packed bag by the door (leaving morning)
    H.aBag = group({ parent: G, x: 0.85, z: -0.5 }); tbox(0.55, 0.32, 0.3, toon('#2a3a5a'), { parent: H.aBag, y: 0.16 }); tbox(0.56, 0.05, 0.31, toon('#1a2440'), { parent: H.aBag, y: 0.3 }); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 6, 16, Math.PI), toon('#1a1a1e')); hd.position.y = 0.33; H.aBag.add(hd);
  }
  // OFFICE PARKING LOT (night): building at z -8 (lit lobby, "DELTA CORP" sign, Christmas lights), parked cars nose-in at z -3.6, the curb/taxi stand at z 1.4..2.2, road z 2.4..7, shops opposite at z 12
  { const G = group({ parent: root, x: X.park }); H.parkG = G; const as = T.asphalt(); as.repeat.set(8, 6); plane(44, 30, toon('#ffffff', as), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 2 });
    for (let k = -4; k <= 4; k++) { const ln = plane(0.08, 4.2, unlit('#e8e4d8'), { parent: G, rx: -Math.PI / 2, x: k * 2.6 + 1.3, y: 0.006, z: -4.2 }); }
    tbox(44, 0.15, 1.2, toon('#9a968e'), { parent: G, y: 0.075, z: 2.0 }); tbox(44, 0.16, 0.12, toon('#f2d24a'), { parent: G, y: 0.08, z: 2.62 }); for (let k = -10; k <= 10; k++) plane(1.2, 0.1, unlit('#e8e4d8'), { parent: G, rx: -Math.PI / 2, x: k * 2.2, y: 0.006, z: 5.0 });
    tbox(44, 0.15, 1.6, toon('#9a968e'), { parent: G, y: 0.075, z: -7.0 });
    tbox(40, 9, 0.4, toon('#ffffff', T.wall('#7a8494')), { parent: G, y: 4.5, z: -8.0, tm: 4 }); const lob = plane(5, 2.7, new THREE.MeshBasicMaterial({ color: '#ffe6b8', fog: false }), { parent: G, y: 1.35, z: -7.78 }); lob.userData.noND = true;
    for (const x of [-2.5, 0, 2.5]) tbox(0.08, 2.8, 0.1, toon('#2a2e36'), { parent: G, x, y: 1.4, z: -7.75 }); tbox(5.2, 0.1, 0.12, toon('#2a2e36'), { parent: G, y: 2.75, z: -7.75 });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++) { const x = -13 + k * 2.4; if (Math.abs(x) < 3 && r === 0) continue; const wv = plane(1.4, 1.1, new THREE.MeshBasicMaterial({ color: (k * 7 + r * 3) % 5 < 2 ? '#2a3448' : '#ffe2a8', fog: false }), { parent: G, x, y: 4.0 + r * 1.9, z: -7.78 }); wv.userData.noND = true; }
    H.parkS = plane(4.6, 0.8, new THREE.MeshBasicMaterial({ map: sign('DELTA CORP', null, 4.6, 0.8, '#1d2a55', '#f2f2f6') }), { parent: G, y: 3.25, z: -7.77 }); H.texts.push(H.parkS);
    for (let k = 0; k < 40; k++) { const x = -10 + k * 0.5, y = 3.0 - 0.35 * Math.sin(Math.PI * ((k % 20) / 19)); const b = sph(0.05, unlit(['#ff4a4a', '#4ad06a', '#ffd24a', '#4ab0ff'][k % 4]), { parent: G, x, y, z: -7.7, cast: false }); b.userData.noND = true; }
    parol(G, -4.4, 2.4, -7.6, '#ffd24a', 1.3); parol(G, 4.4, 2.4, -7.6, '#ff6a4a', 1.3);
    H.parkCars = [];
    for (const [x, c] of [[-6.5, '#c8302a'], [-3.9, '#e8e8ea'], [3.9, '#2a3a5a'], [6.5, '#4a4a52'], [-9.1, '#3a6a4a']]) { const car = mkCar(G, c); car.visible = true; car.position.set(x, 0, -4.0); car.rotation.y = Math.PI / 2; H.parkCars.push(car); }
    H.taxi = mkCar(G, '#f6f4ee'); H.taxi.visible = false; { const tl = group({ parent: H.taxi, x: -0.15, y: 1.5 }); tbox(0.5, 0.18, 0.22, toon('#f2c230', null, { emissive: new THREE.Color('#4a3a00') }), { parent: tl }); for (const s of [-1, 1]) { const p = plane(0.42, 0.12, new THREE.MeshBasicMaterial({ map: sign('TAXI', null, 0.42, 0.12, '#f2c230', '#1a1a1e') }), { parent: tl, z: s * 0.112, ry: s > 0 ? 0 : Math.PI }); } tbox(4.21, 0.06, 0.02, toon('#2a8a4a'), { parent: H.taxi, y: 0.7, z: 0.885 }); }
    for (const x of [-3.2, 3.6]) { const lp = group({ parent: G, x, z: 1.7 }); cyl(0.06, 0.08, 4.4, toon('#3a3e46'), { parent: lp, y: 2.2 }); tbox(0.9, 0.08, 0.2, toon('#3a3e46'), { parent: lp, x: 0.4, y: 4.4 }); const gl = plane(0.5, 0.12, unlit('#fff2c4'), { parent: lp, x: 0.6, y: 4.35, rx: Math.PI / 2 }); gl.userData.noND = true; bulb(G, x + 0.6, 4.2, 1.7, H, 2.4, '#ffd8a0', 11); }
    { const ts = group({ parent: G, x: 1.55, z: 1.75 }); cyl(0.03, 0.03, 2.1, toon('#6a6e76'), { parent: ts, y: 1.05 }); H.taxiS = plane(0.6, 0.38, new THREE.MeshBasicMaterial({ map: sign('TAXI', 'STAND', 0.6, 0.38, '#2a5aa0', '#f2f2f6') }), { parent: ts, y: 2.0, z: 0.03 }); H.texts.push(H.taxiS); }
    for (let k = 0; k < 6; k++) { const b = group({ parent: G, x: -15 + k * 6, z: 12, ry: Math.PI }); tbox(5.6, 4 + (k % 3), 0.3, toon('#ffffff', T.wall(['#6a6070', '#5a6478', '#706068', '#5a5a6a', '#6a6a5a', '#5a6a6a'][k])), { parent: b, y: 2 + (k % 3) / 2, tm: 2 }); windowAt(b, -1.2, 2.2, 0.16, 1.0, 0.8, winNightP()); windowAt(b, 1.2, 2.2, 0.16, 1.0, 0.8, winNightP()); }
    bulb(G, 0, 3.4, -5.5, H, 2.2, '#ffe6c0', 12);
  }
  // HOSPITAL NURSE STATION (night): corridor 8 x 6, the station counter (front face z -1.2, top 1.08) with the desk + monitors behind, "NURSE STATION" sign on the back wall,
  // patient-room doors on the left wall, a bench on the right wall. Visitors stand at z > -0.9; nurses behind the counter at z -1.95.
  { const R = room(root, X.nst, 8, 6, 2.9, T.wall('#dfe9e6'), T.tiles(), [8, 6]); H.nstR = R;
    tbox(8, 0.9, 0.04, toon('#a8c8c0'), { parent: R, y: 0.45, z: -2.92 }); for (const s of [-1, 1]) tbox(0.04, 0.9, 6, toon('#a8c8c0'), { parent: R, x: s * 3.92, y: 0.45 });
    const ctr = group({ parent: R, z: -1.6 }); tbox(3.4, 1.05, 0.1, toon('#f2f0ea'), { parent: ctr, y: 0.525, z: 0.35 }); tbox(3.5, 0.05, 0.5, toon('#8a9aa4'), { parent: ctr, y: 1.08, z: 0.2 }); for (const s of [-1, 1]) tbox(0.1, 1.05, 0.8, toon('#f2f0ea'), { parent: ctr, x: s * 1.7, y: 0.525 });
    tbox(3.38, 0.18, 0.02, toon('#3a8a8a'), { parent: ctr, y: 0.75, z: 0.41 }); for (let k = 0; k < 9; k++) { sph(0.05, toon(k % 2 ? '#2f7a3a' : '#3f8a44'), { parent: ctr, x: -1.6 + k * 0.4, y: 1.0, z: 0.43 }); sph(0.03, toon(['#c8302a', '#f2c84a'][k % 2]), { parent: ctr, x: -1.6 + k * 0.4, y: 0.95, z: 0.47 }); }
    tbox(3.2, 0.04, 0.6, toon('#e8e2d6'), { parent: ctr, y: 0.76, z: -0.75 }); for (const [a, b] of [[-1.5, -1.0], [1.5, -1.0], [-1.5, -0.5], [1.5, -0.5]]) tbox(0.04, 0.74, 0.04, toon('#8a9aa4'), { parent: ctr, x: a, y: 0.37, z: b }); for (const x of [-0.8, 0.7]) { const m = group({ parent: ctr, x, y: 0.78, z: -0.9 }); tbox(0.46, 0.3, 0.03, toon('#1a1c22'), { parent: m, y: 0.3 }); const sc = plane(0.42, 0.26, unlit('#8fc0e8'), { parent: m, y: 0.3, z: 0.017 }); sc.userData.noND = true; cyl(0.015, 0.015, 0.15, toon('#3a3a3a'), { parent: m, y: 0.07 }); }
    for (let k = 0; k < 5; k++) tbox(0.06, 0.24, 0.3, toon(['#3a6ad0', '#c8302a', '#f2c230', '#3a8a5a', '#8a5ac8'][k]), { parent: ctr, x: 1.2 + k * 0.07, y: 0.9, z: -0.9 });
    H.nstS = plane(2.6, 0.42, new THREE.MeshBasicMaterial({ map: sign('NURSE STATION', '4TH FLOOR • WARD B', 2.6, 0.42, '#2a7a7a', '#f6fbfa') }), { parent: R, y: 2.3, z: -2.9 }); H.texts.push(H.nstS);
    { const bd = group({ parent: R, x: -2.4, y: 1.55, z: -2.9 }); tbox(1.2, 0.8, 0.03, toon('#f6f6f2'), { parent: bd }); for (let k = 0; k < 4; k++) tbox(0.9, 0.02, 0.01, toon('#3a6ad0'), { parent: bd, y: 0.25 - k * 0.15, z: 0.02 }); }
    { const ck = group({ parent: R, x: 2.3, y: 2.1, z: -2.9 }); cyl(0.18, 0.18, 0.04, toon('#fbfaf4'), { parent: ck, rx: Math.PI / 2 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 24), toon('#2a2a30')); ck.add(rim); tbox(0.012, 0.12, 0.006, toon('#1a1a1a'), { parent: ck, y: 0.05, z: 0.025, rz: 0.5 }); tbox(0.012, 0.08, 0.006, toon('#1a1a1a'), { parent: ck, x: -0.03, y: -0.02, z: 0.026, rz: 2.2 }); }
    for (const z of [-1.6, 1.2]) { const d = group({ parent: R, x: -3.9, z }); tbox(0.04, 2.1, 0.95, toon('#c8d8e8'), { parent: d, y: 1.05 }); tbox(0.02, 0.18, 0.3, toon('#2a5aa0'), { parent: d, x: 0.03, y: 1.75 }); tbox(0.03, 0.03, 0.15, toon('#8a9aa4'), { parent: d, x: 0.04, y: 1.0, z: 0.35 }); }
    { const bn = group({ parent: R, x: 3.65, z: 0.4, ry: -Math.PI / 2 }); tbox(1.6, 0.05, 0.42, toon('#3a8a8a'), { parent: bn, y: 0.45 }); tbox(1.6, 0.4, 0.05, toon('#3a8a8a'), { parent: bn, y: 0.72, z: -0.2 }); for (const s of [-1, 1]) tbox(0.05, 0.45, 0.4, toon('#6a7a84'), { parent: bn, x: s * 0.75, y: 0.225 }); }
    parol(R, 2.6, 2.35, -2.85, '#4ab0ff', 0.7); parol(R, -0.0, 2.65, 0.6, '#ffd24a', 0.6);
    for (const z of [-1.0, 1.5]) bulb(R, 0, 2.75, z, H, 2.2, '#f0f6ff', 8);
  }
  // reception -> office Christmas party; garden -> Simbang Gabi churchyard (toggles in update: w.ks.xmas / w.ks.sgabi)
  { const G = group({ parent: root, x: X.recep }); H.recX = G; xtree(G, -2.3, -4.95, 1.25, 0.3); xtree(G, 2.3, -4.95, 1.25, 0.3);
    for (let k = 0; k < 7; k++) parol(G, -6 + k * 2, 3.6 + 0.25 * (k % 2), -2.6 + (k % 3) * 1.6, ['#ffd24a', '#ff6a4a', '#4ab0ff', '#ff8ae0'][k % 4], 1.1);
    H.recXB = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.85), new THREE.MeshBasicMaterial({ map: sign('DELTA CORP CHRISTMAS PARTY', 'MALIGAYANG PASKO, TEAM!', 4.2, 0.85, '#a8202a', '#fff6d8'), fog: false })); H.recXB.position.set(0, 4.0, -6.28); G.add(H.recXB); H.texts.push(H.recXB);
    const bar = group({ parent: G, x: 5.6, z: -3.4, ry: -Math.PI / 2 }); tbox(2.2, 0.9, 0.6, toon('#2a2a30'), { parent: bar, y: 0.45 }); tbox(2.3, 0.05, 0.7, toon('#c8a040'), { parent: bar, y: 0.92 }); for (let k = 0; k < 8; k++) cyl(0.035, 0.035, 0.26, toon(['#3a7a3a', '#7a2a1a', '#c8a040'][k % 3]), { parent: bar, x: -0.9 + k * 0.25, y: 1.08 });
    H.recSpot = []; for (const [x, c] of [[-3, '#ff5a8a'], [3, '#5a8aff']]) { const L = new THREE.PointLight(c, 0, 7, 1.3); L.position.set(x, 3.4, -3.0); G.add(L); L.userData.base = 1.4; H.lights.push(L); H.recSpot.push(L); } }
  { const G = group({ parent: root, x: X.gardenR }); H.sgG = G;
    H.sgS = plane(3.4, 0.55, new THREE.MeshBasicMaterial({ map: sign('PAROKYA NI SAN ISIDRO', 'SIMBANG GABI • 4:30 NU', 3.4, 0.55, '#f6efe0', '#6a3a1e') }), { parent: G, y: 3.25, z: -3.92 }); H.texts.push(H.sgS);
    const tw = group({ parent: G, y: 4.6, z: -4.1 }); tbox(2.4, 2.2, 0.5, toon('#ffffff', T.wall('#f2ead8')), { parent: tw, y: 1.1 }); cone(1.5, 1.2, toon('#8a4a3a'), { parent: tw, y: 2.8, ry: Math.PI / 4 }); tbox(0.12, 0.9, 0.12, toon('#e8c040'), { parent: tw, y: 3.75 }); tbox(0.5, 0.12, 0.12, toon('#e8c040'), { parent: tw, y: 3.9 });
    const bw = plane(0.8, 1.0, new THREE.MeshBasicMaterial({ color: '#2a1a14', fog: false }), { parent: tw, y: 1.2, z: 0.26 }); const bell = cone(0.25, 0.4, toon('#c8a040'), { parent: tw, y: 1.3, z: 0.1 });
    for (let k = 0; k < 9; k++) parol(G, -6 + k * 1.5, 3.3 - 0.3 * Math.sin(k * 0.7), -1.0 + (k % 2) * 3.0, ['#ffd24a', '#ff6a4a', '#4ab0ff', '#ff8ae0', '#7aff9a'][k % 5], 0.9);
    // bibingka + puto bumbong stall (left of the path)
    const st = group({ parent: G, x: -3.6, z: 0.6, ry: Math.PI / 2 }); tbox(1.8, 0.8, 0.7, toon('#8a5a32'), { parent: st, y: 0.4 }); tbox(1.9, 0.04, 0.8, toon('#f2ead8'), { parent: st, y: 0.82 });
    for (const x of [-0.75, 0.75]) cyl(0.03, 0.03, 2.0, toon('#5a3a1e'), { parent: st, x, y: 1.0, z: -0.3 }); tbox(2.0, 0.06, 1.0, toon('#c8302a'), { parent: st, y: 2.0, z: 0.0, rx: 0.15 });
    H.sgStS = plane(1.7, 0.36, new THREE.MeshBasicMaterial({ map: sign('BIBINGKA • PUTO BUMBONG', null, 1.7, 0.36, '#f6e2a8', '#8a2a1a') }), { parent: st, y: 1.72, z: -0.28 }); H.texts.push(H.sgStS);
    for (let k = 0; k < 5; k++) { const bk = group({ parent: st, x: -0.7 + k * 0.32, y: 0.85 }); cyl(0.12, 0.12, 0.02, toon('#5a8a3a'), { parent: bk }); cyl(0.1, 0.1, 0.04, toon('#e8b860'), { parent: bk, y: 0.03 }); sph(0.03, toon('#fbfaf6'), { parent: bk, y: 0.06 }); }
    { const cl = group({ parent: st, x: 0.5, y: 0.84, z: -0.15 }); for (let k = 0; k < 3; k++) cyl(0.08, 0.1, 0.1, toon('#3a3a40'), { parent: cl, x: k * 0.2 - 0.2 }); const gl = sph(0.06, unlit('#ff8a2a'), { parent: cl, y: 0.06, cast: false }); gl.userData.noND = true; }
    bulb(G, -3.6, 1.95, 0.6, H, 1.4, '#ffd8a0', 5);
  }
  H.flutes = group({ parent: root, x: X.recep }); for (const [x, z] of [[-0.6, -4.45], [-0.3, -4.45], [0.3, -4.45], [0.6, -4.45]]) { const f = group({ parent: H.flutes, x, y: 1.07, z }); cyl(0.025, 0.002, 0.08, new THREE.MeshPhongMaterial({ color: '#f2e0a0', transparent: true, opacity: 0.75 }), { parent: f, y: 0.12 }); cyl(0.003, 0.003, 0.08, toon('#e8e8e8'), { parent: f, y: 0.04 }); cyl(0.03, 0.03, 0.005, toon('#e8e8e8'), { parent: f }); }
  // ================= "LIMA KAMI DATI SA HAPAG" =================
  // BAHAY (Malabon): inside z -5..0 (front wall at z 0, doorway x -0.5..0.5, the door hinges at x -0.5 and swings inside);
  // dining table T1 centre (-0.4, -2.7) 2.4 x 0.95 (top 0.76): Tatay's head chair (-1.95, -2.7) faces +x; far chairs z -3.45 (x -1.15, -0.35) face +z; near chairs z -1.95 face -z.
  // the borrowed table T2 centre (1.6, -2.7) 1.6 x 0.95 with white monobloc chairs (far/near x 1.0, 1.6, 2.2). Christmas tree back-left, aparador on the right wall (x 3.2, z -3.4, faces -x),
  // the cassette radio on the low cabinet (2.3, -4.6). Wake: the casket along the back wall (-0.4, -4.1), flowers, candles, rows of monobloc chairs (z -2.4 / -1.5).
  // porch z 0..2.6 (the parol hangs from the eave at x 1.9, y 2.25, z 0.45), the gate at z 3.4 (gap x -0.8..0.8, two leaves), the street z 3.6..10 along x, houses opposite at z 11.5.
  { const G = group({ parent: root, x: X.bahay }); H.pk = {}; const P = H.pk; const wl = toon('#ffffff', T.wall('#f2e2c2')), wi = toon('#ffffff', T.wall('#f6ead6'));
    const fl = T.tiles(); fl.repeat.set(7, 5); plane(7, 5, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -2.5 });
    const pt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8a48a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9a8670'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, true); pt.repeat.set(5, 2); plane(8, 3.4, toon('#ffffff', pt), { parent: G, rx: -Math.PI / 2, y: 0.004, z: 1.7 });
    const as = T.asphalt(); as.repeat.set(10, 3); plane(60, 8, toon('#ffffff', as), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 7.6 }); plane(60, 6, toon('#7a7468'), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 14 });
    // front wall + doorway + window; back and side walls; ceiling
    tbox(3.0, 2.8, 0.2, wl, { parent: G, x: -2.0, y: 1.4, tm: 2 }); tbox(3.0, 2.8, 0.2, wl, { parent: G, x: 2.0, y: 1.4, tm: 2 }); tbox(1.0, 0.7, 0.2, wl, { parent: G, y: 2.45 });
    tbox(1.08, 0.06, 0.24, toon('#6a4a2a'), { parent: G, y: 2.1 }); for (const s of [-1, 1]) tbox(0.06, 2.1, 0.24, toon('#6a4a2a'), { parent: G, x: s * 0.53, y: 1.05 });
    P.door = group({ parent: G, x: -0.5, z: -0.06 }); tbox(1.0, 2.08, 0.05, toon('#8a5a32'), { parent: P.door, x: 0.5, y: 1.04 }); for (const y of [0.55, 1.5]) tbox(0.7, 0.6, 0.02, toon('#74482a'), { parent: P.door, x: 0.5, y, z: 0.03 }); sph(0.03, toon('#c8a040'), { parent: P.door, x: 0.88, y: 1.0, z: 0.05 }); sph(0.03, toon('#c8a040'), { parent: P.door, x: 0.88, y: 1.0, z: -0.05 });
    { const wr = group({ parent: P.door, x: 0.5, y: 1.62, z: 0.05 }); P.wreath = wr; for (let k = 0; k < 14; k++) sph(0.06, toon(k % 3 ? '#2f7a3a' : '#3f8a44'), { parent: wr, x: 0.16 * Math.cos(k * 0.45), y: 0.16 * Math.sin(k * 0.45) }); tbox(0.08, 0.06, 0.03, toon('#c8302a'), { parent: wr, y: -0.17, z: 0.04 }); }
    P.door.traverse((o) => { o.userData.dyn = true; });
    P.winD = windowAt(G, -2.0, 1.5, 0.11, 1.2, 0.9, ctex(256, 256, (g, w, h) => { g.fillStyle = '#ffe2a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b870'; g.fillRect(0, 0, w * 0.2, h); g.fillRect(w * 0.8, 0, w * 0.2, h); }));
    windowAt(G, 2.0, 1.5, 0.11, 1.2, 0.9, ctex(256, 256, (g, w, h) => { g.fillStyle = '#ffe2a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8584a'; g.fillRect(0, 0, w * 0.2, h); g.fillRect(w * 0.8, 0, w * 0.2, h); }));
    tbox(7.2, 2.8, 0.2, wi, { parent: G, y: 1.4, z: -5.0, tm: 2 }); for (const s of [-1, 1]) tbox(0.2, 2.8, 5.0, wi, { parent: G, x: s * 3.5, y: 1.4, z: -2.5, tm: 2 }); tbox(7.2, 0.15, 5.2, toon('#e8e0d0'), { parent: G, y: 2.82, z: -2.5, cast: false });
    // inside windows (back wall) + curtains, the family photo, the wall clock, Santo Niño shelf
    P.winBN = windowAt(G, -2.2, 1.55, -4.88, 1.1, 0.9, winNightP()); P.winBD = windowAt(G, -2.2, 1.55, -4.885, 1.1, 0.9, winDay());
    for (const s of [-1, 1]) tbox(0.22, 1.1, 0.03, toon('#c8402a'), { parent: G, x: -2.2 + s * 0.68, y: 1.55, z: -4.86 });
    const fam5 = (g, w, h) => { g.fillStyle = '#cfe4f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d8b0'; g.fillRect(0, h * 0.7, w, h); const P5 = [[30, 78, '#3a6a3a', 22, '#1a1414'], [62, 84, '#c84a6a', 20, '#2a1e1a'], [92, 120, '#e8a030', 14, '#231a16'], [116, 124, '#2a5aa0', 13, '#1a1414'], [138, 130, '#c8302a', 12, '#1a1414']];
      for (const [x, y, c, r, hc] of P5) { g.fillStyle = '#c98a5e'; g.beginPath(); g.arc(x, y, r * 0.7, 0, 7); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(x, y - r * 0.2, r * 0.72, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - r * 0.8, y + r * 0.6, r * 1.6, r * 2.6); } };
    P.fam5 = photo(G, -0.4, 1.75, -4.88, fam5, 0.62, 0.48);
    { const ck = group({ parent: G, x: 0.75, y: 2.05, z: -4.88 }); cyl(0.15, 0.15, 0.04, toon('#fbf6e8'), { parent: ck, rx: Math.PI / 2 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 8, 24), toon('#6a4a2a')); ck.add(rim); tbox(0.012, 0.1, 0.006, toon('#1a1a1a'), { parent: ck, y: 0.045, z: 0.025 }); tbox(0.08, 0.012, 0.006, toon('#1a1a1a'), { parent: ck, x: 0.035, z: 0.026 }); }
    // kitchen counter on the left wall (z -0.5..-1.9), the stove, pots, the rice cooker; upper shelf with plates
    { const kc = group({ parent: G, x: -3.1, z: -1.2 }); tbox(0.6, 0.88, 1.4, toon('#e8dcc4'), { parent: kc, y: 0.44 }); tbox(0.64, 0.04, 1.44, toon('#8a8e94'), { parent: kc, y: 0.9 }); for (const z of [-0.35, 0.35]) tbox(0.02, 0.62, 0.6, toon('#d0c4a8'), { parent: kc, x: 0.31, y: 0.44, z });
      tbox(0.46, 0.06, 0.6, toon('#2a2a30'), { parent: kc, y: 0.95, z: -0.3 }); P.kPot = mkPot(kc, 0.15, '#c8ccd2', '#c8402a', true); P.kPot.position.set(0, 0.98, -0.3); const rc = group({ parent: kc, y: 0.92, z: 0.35 }); tbox(0.3, 0.22, 0.22, toon('#f2f0ea'), { parent: rc, y: 0.11 });
      tbox(0.3, 0.04, 1.4, toon('#8a5a32'), { parent: kc, x: -0.12, y: 1.75 }); for (let k = 0; k < 5; k++) cyl(0.09, 0.09, 0.02, toon('#fbfaf6'), { parent: kc, x: -0.12, y: 1.8 + k * 0.022, z: -0.3 }); for (let k = 0; k < 3; k++) cyl(0.035, 0.03, 0.14, toon(['#c8302a', '#f2c230', '#3a8a5a'][k]), { parent: kc, x: -0.12, y: 1.84, z: 0.2 + k * 0.12 }); }
    // the dining table T1 + the 5 chairs, the table runner, the 5 plates (rows of props toggled by the story)
    const table = (x, z, L, top = '#ffffff', cloth = null) => { const t = group({ parent: G, x, z }); tbox(L, 0.05, 0.95, toon(top, top === '#ffffff' ? T.wood() : null), { parent: t, y: 0.75 }); for (const [a, b] of [[-L / 2 + 0.06, -0.41], [L / 2 - 0.06, -0.41], [-L / 2 + 0.06, 0.41], [L / 2 - 0.06, 0.41]]) tbox(0.06, 0.73, 0.06, toon('#5a3a1e'), { parent: t, x: a, y: 0.365, z: b });
      if (cloth) tbox(L + 0.04, 0.012, 0.99, toon('#ffffff', cloth), { parent: t, y: 0.78 }); return t; };
    const redCloth = ctex(256, 128, (g, w, h) => { g.fillStyle = '#b8202a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d27a'; g.fillRect(0, 8, w, 6); g.fillRect(0, h - 14, w, 6); g.fillStyle = '#fbf2e0'; for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, h / 2, 5, 0, 7); g.fill(); } });
    P.t1 = table(-0.4, -2.7, 2.4, '#ffffff', redCloth);
    P.c1 = [seatC(G, -1.95, -2.7, Math.PI / 2, '#7a4a2a'), seatC(G, -1.15, -3.45, 0, '#7a4a2a'), seatC(G, -0.35, -3.45, 0, '#7a4a2a'), seatC(G, -1.15, -1.95, Math.PI, '#7a4a2a'), seatC(G, -0.35, -1.95, Math.PI, '#7a4a2a')];
    const plateAt = (parent, x, z, food = true) => { const p = group({ parent, x, y: 0.79, z }); cyl(0.12, 0.09, 0.02, toon('#fbfaf6'), { parent: p, y: 0.01 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.006, 6, 24), toon('#2a6ab0')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.02; p.add(rim);
      const f = group({ parent: p }); sph(0.06, toon('#e8402a'), { parent: f, x: -0.03, y: 0.025 }).scale.set(1, 0.35, 1); sph(0.04, toon('#f2c8b0'), { parent: f, x: 0.04, y: 0.025, z: 0.02 }).scale.set(1.2, 0.4, 1); p.userData.food = f; f.visible = food;
      tbox(0.015, 0.005, 0.16, toon('#c8ccd2'), { parent: p, x: 0.15, y: 0.005 }); tbox(0.015, 0.005, 0.16, toon('#c8ccd2'), { parent: p, x: -0.15, y: 0.005 }); return p; };
    P.plates5 = [[-1.45, -2.7], [-1.15, -3.0], [-0.35, -3.0], [-1.15, -2.4], [-0.35, -2.4]].map(([x, z]) => plateAt(G, x, z));
    // the Noche Buena food on T1: spaghetti, ham, queso de bola, fruit salad, the lechon (later)
    P.food1 = group({ parent: G, x: -0.4, y: 0.79, z: -2.7 }); { const F = P.food1; const sp = group({ parent: F, x: 0.4 }); cyl(0.17, 0.13, 0.04, toon('#fbfaf6'), { parent: sp, y: 0.02 }); sph(0.13, toon('#e8402a'), { parent: sp, y: 0.05 }).scale.set(1, 0.35, 1); sph(0.05, toon('#f2e0a0'), { parent: sp, y: 0.09 }).scale.set(1, 0.4, 1);
      const hm = group({ parent: F, x: 0.0, z: 0.05 }); cyl(0.16, 0.16, 0.02, toon('#c8a040'), { parent: hm, y: 0.01 }); sph(0.12, toon('#d86a5a'), { parent: hm, y: 0.08 }).scale.set(1.2, 0.7, 1); sph(0.04, toon('#f2c230'), { parent: hm, x: 0.04, y: 0.16 });
      sph(0.07, toon('#d8302a'), { parent: F, x: -0.35, y: 0.07, z: 0.06 }); cyl(0.09, 0.07, 0.08, new THREE.MeshPhongMaterial({ color: '#f6f0e0', transparent: true, opacity: 0.85 }), { parent: F, x: -0.3, y: 0.04, z: -0.12 }); for (let k = 0; k < 5; k++) sph(0.02, toon(['#f2c230', '#e84a6a', '#5ac04a'][k % 3]), { parent: F, x: -0.3 + 0.03 * Math.cos(k * 1.3), y: 0.085, z: -0.12 + 0.03 * Math.sin(k * 1.3) });
      for (const x of [0.75, -0.7]) { cyl(0.035, 0.03, 0.12, new THREE.MeshPhongMaterial({ color: '#e8f2f8', transparent: true, opacity: 0.6 }), { parent: F, x, y: 0.06, z: 0.2 }); } }
    P.lechon = group({ parent: G, x: 0.25, y: 0.79, z: -2.65 }); { const L = P.lechon; tbox(0.7, 0.03, 0.4, toon('#8a5a32'), { parent: L, y: 0.015 }); for (let k = 0; k < 8; k++) sph(0.04, toon('#5aa04a'), { parent: L, x: -0.32 + k * 0.09, y: 0.04, z: 0.17 }); const bd = sph(0.13, toon('#b8582a'), { parent: L, y: 0.12 }); bd.scale.set(2.2, 0.9, 1.1); sph(0.09, toon('#a84a22'), { parent: L, x: 0.3, y: 0.13 }).scale.set(1.1, 0.9, 0.9); sph(0.03, toon('#d83a2a'), { parent: L, x: 0.4, y: 0.13 }); for (const s of [-1, 1]) cyl(0.012, 0.012, 0.08, toon('#2a1a10'), { parent: L, x: 0.28, y: 0.22, z: s * 0.05 }); } P.lechon.visible = false;
    // the borrowed table T2 (white plastic) + monobloc chairs
    const mono = (x, z, ry) => { const c = group({ parent: G, x, z, ry }); const m = toon('#f2f2ee'); tbox(0.44, 0.05, 0.42, m, { parent: c, y: 0.455 }); tbox(0.44, 0.42, 0.04, m, { parent: c, y: 0.74, z: -0.2, rx: -0.12 }); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) tbox(0.045, 0.45, 0.045, m, { parent: c, x: a, y: 0.225, z: b }); return c; };
    P.t2 = group({ parent: G }); { const t = table(1.6, -2.7, 1.6, '#f2f2ee', ctex(128, 64, (g, w, h) => { g.fillStyle = '#2a7a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d27a'; g.fillRect(0, 6, w, 4); g.fillRect(0, h - 10, w, 4); })); P.t2.add(t);
      for (const x of [1.0, 1.6, 2.2]) { P.t2.add(mono(x, -3.45, 0)); P.t2.add(mono(x, -1.95, Math.PI)); } P.t2plates = [1.0, 1.6, 2.2].flatMap((x) => [plateAt(P.t2, x, -3.0), plateAt(P.t2, x, -2.4)]);
      const F = group({ parent: P.t2, x: 1.6, y: 0.79, z: -2.7 }); cyl(0.16, 0.12, 0.06, toon('#f2f0ea'), { parent: F, x: -0.3, y: 0.03 }); sph(0.12, toon('#f2d070'), { parent: F, x: -0.3, y: 0.07 }).scale.set(1, 0.4, 1); cyl(0.14, 0.14, 0.03, toon('#fbfaf6'), { parent: F, x: 0.3, y: 0.015 }); for (let k = 0; k < 6; k++) sph(0.04, toon('#7a3a1a'), { parent: F, x: 0.3 + 0.06 * Math.cos(k), y: 0.05, z: 0.06 * Math.sin(k) }); }
    P.t2.visible = false;
    // Tatay's framed photo on his chair (the eleventh at the table)
    P.tPhoto = photo(G, -1.95, 0.72, -2.7, (g, w, h) => { g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a6a3a'; g.fillRect(40, 130, 80, 70); g.fillStyle = '#a86c44'; g.beginPath(); g.arc(80, 95, 36, 0, 7); g.fill(); g.fillStyle = '#4a4448'; g.beginPath(); g.arc(80, 82, 37, Math.PI, 0); g.fill(); g.fillStyle = '#2a1a14'; for (const dx of [-12, 12]) { g.beginPath(); g.arc(80 + dx, 98, 4, 0, 7); g.fill(); } g.strokeStyle = '#2a1a14'; g.lineWidth = 3; g.beginPath(); g.arc(80, 106, 12, 0.3, Math.PI - 0.3); g.stroke(); }, 0.26, 0.32);
    P.tPhoto.rotation.y = Math.PI / 2; P.tPhoto.rotation.z = 0; P.tPhoto.position.set(-2.02, 0.84, -2.7); P.tPhoto.visible = false;
    // Christmas tree (back-left), the low cabinet with the cassette radio + Tatay's photo (back-right), the aparador (right wall)
    P.tree = xtree(G, -2.95, -4.45, 0.95); P.treeL = new THREE.PointLight('#ffb080', 0, 3.5, 1.4); P.treeL.position.set(-2.8, 1.0, -4.1); G.add(P.treeL); P.treeL.userData.base = 0.9; H.lights.push(P.treeL);
    P.gifts = []; for (let k = 0; k < 4; k++) { const gx = group({ parent: G, x: -3.05 + (k % 2) * 0.35, z: -4.05 - (k > 1 ? 0.25 : 0) }); P.gifts.push(gx); tbox(0.22, 0.16, 0.2, toon(['#c8302a', '#2a6ab0', '#f2c230', '#3a8a5a'][k]), { parent: gx, y: 0.08 }); tbox(0.23, 0.03, 0.04, toon('#fbf6e8'), { parent: gx, y: 0.16 }); }
    { const cb = group({ parent: G, x: 2.0, z: -4.62 }); tbox(1.1, 0.7, 0.42, toon('#ffffff', T.wood()), { parent: cb, y: 0.35 }); for (const s of [-1, 1]) sph(0.02, toon('#c8a040'), { parent: cb, x: s * 0.08, y: 0.45, z: 0.22 });
      P.radio = group({ parent: cb, x: -0.2, y: 0.7 }); { const R = P.radio; tbox(0.5, 0.26, 0.14, toon('#2a2a30'), { parent: R, y: 0.13 }); for (const s of [-1, 1]) { cyl(0.08, 0.08, 0.02, toon('#5a5a62'), { parent: R, x: s * 0.16, y: 0.13, z: 0.07, rx: Math.PI / 2 }); cyl(0.05, 0.05, 0.022, toon('#1a1a1e'), { parent: R, x: s * 0.16, y: 0.13, z: 0.072, rx: Math.PI / 2 }); }
        tbox(0.16, 0.08, 0.01, toon('#7a8a94'), { parent: R, y: 0.14, z: 0.072 }); tbox(0.44, 0.03, 0.02, toon('#c8ccd2'), { parent: R, y: 0.27 }); P.radioLit = tbox(0.04, 0.02, 0.01, unlit('#ff4a3a'), { parent: R, x: 0.0, y: 0.215, z: 0.072 }); }
      const tp = photo(cb, 0.3, 0.92, 0, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a6a3a'; g.fillRect(40, 130, 80, 70); g.fillStyle = '#a86c44'; g.beginPath(); g.arc(80, 95, 36, 0, 7); g.fill(); g.fillStyle = '#4a4448'; g.beginPath(); g.arc(80, 82, 37, Math.PI, 0); g.fill(); }, 0.22, 0.28); tp.rotation.x = -0.12; P.tatPic = tp; P.candle = group({ parent: cb, x: 0.48, y: 0.7 }); cyl(0.025, 0.025, 0.16, toon('#fbfaf2'), { parent: P.candle, y: 0.08 }); const fm = sph(0.02, unlit('#ffcf5a'), { parent: P.candle, y: 0.18, cast: false }); fm.userData.noND = true; }
    { const ap = group({ parent: G, x: 3.12, z: -3.3, ry: -Math.PI / 2 }); const m = toon('#ffffff', T.wood()); tbox(1.0, 1.95, 0.55, m, { parent: ap, y: 0.975 }); tbox(1.04, 0.06, 0.58, toon('#5a3a1e'), { parent: ap, y: 1.98 });
      P.apL = group({ parent: ap, x: -0.5, y: 0, z: 0.28 }); tbox(0.5, 1.8, 0.03, toon('#8a5a32'), { parent: P.apL, x: 0.25, y: 1.0 }); sph(0.025, toon('#c8a040'), { parent: P.apL, x: 0.44, y: 1.0, z: 0.03 });
      P.apR = group({ parent: ap, x: 0.5, y: 0, z: 0.28 }); tbox(0.5, 1.8, 0.03, toon('#8a5a32'), { parent: P.apR, x: -0.25, y: 1.0 }); sph(0.025, toon('#c8a040'), { parent: P.apR, x: -0.44, y: 1.0, z: 0.03 });
      tbox(0.92, 1.7, 0.02, toon('#3a2a1e'), { parent: ap, y: 1.0, z: 0.26 }); for (const y of [0.55, 1.15]) tbox(0.92, 0.03, 0.45, toon('#8a5a32'), { parent: ap, y, z: 0.04 }); for (let k = 0; k < 5; k++) tbox(0.14, 0.32, 0.36, toon(['#c8a0a0', '#9ab0c8', '#e8dcc0', '#b0c89a', '#c8b0d8'][k]), { parent: ap, x: -0.36 + k * 0.17, y: 0.73, z: 0.04 });
      P.box = group({ parent: ap, x: 0.0, y: 1.17, z: 0.05 }); tbox(0.42, 0.22, 0.3, toon('#b8925a'), { parent: P.box, y: 0.11 }); tbox(0.44, 0.04, 0.32, toon('#a07a48'), { parent: P.box, y: 0.23 });
      [P.apL, P.apR].forEach((d) => d.traverse((o) => { o.userData.dyn = true; })); }
    // the opened box on the table: photos fanned out + the cassette
    P.boxT = group({ parent: G, x: -0.6, y: 0.79, z: -2.85 }); { const B = P.boxT; tbox(0.42, 0.22, 0.3, toon('#b8925a'), { parent: B, y: 0.11 }); tbox(0.44, 0.02, 0.32, toon('#a07a48'), { parent: B, x: 0.32, y: 0.01, rz: 0 });
      for (let k = 0; k < 5; k++) { const ph = plane(0.12, 0.09, toon('#ffffff', ctex(64, 48, (g, w, h) => { g.fillStyle = '#fbfbf4'; g.fillRect(0, 0, w, h); g.fillStyle = ['#cfe4f2', '#f2d8a0', '#d8e8c0', '#f2c8c8', '#e0d0f0'][k]; g.fillRect(4, 4, w - 8, h - 12); g.fillStyle = '#a86c44'; g.beginPath(); g.arc(w * 0.5, h * 0.45, 7, 0, 7); g.fill(); })), { parent: B, x: 0.32 + (k - 2) * 0.07, y: 0.035 + k * 0.002, z: 0.25, rx: -Math.PI / 2 }); ph.rotation.z = (k - 2) * 0.25; }
      tapeMesh(B, -0.32, 0.02, 0.22, 0.3); } P.boxT.visible = false;
    // the ladder (A-frame) on the porch under the parol; the parol on the eave (its star bent)
    P.ladder = group({ parent: G, x: 1.9, z: 0.95 }); { const m = toon('#a8a8b0'); for (const s of [-1, 1]) { tbox(0.04, 1.75, 0.04, m, { parent: P.ladder, x: s * 0.24, y: 0.85, z: -0.18, rx: 0.12 }); tbox(0.04, 1.75, 0.04, m, { parent: P.ladder, x: s * 0.24, y: 0.85, z: 0.18, rx: -0.12 }); } for (let k = 0; k < 4; k++) tbox(0.5, 0.03, 0.08, m, { parent: P.ladder, y: 0.35 + k * 0.4, z: -0.15 + k * 0.035 }); tbox(0.5, 0.04, 0.12, m, { parent: P.ladder, y: 1.72 }); }
    P.parol = parol(G, 1.9, 2.25, 0.45, '#ffcf3a', 1.15); P.parol.rotation.z = 0.12; { const cord = tbox(0.01, 0.42, 0.01, toon('#1a1a1a'), { parent: G, x: 1.9, y: 2.75, z: 0.45 }); }
    P.parolL = new THREE.PointLight('#ffd27a', 0, 3.2, 1.3); P.parolL.position.set(1.9, 2.6, 0.2); G.add(P.parolL); P.parolL.userData.base = 1.4; H.lights.push(P.parolL);
    // porch: the eave, two posts, plants, the bench; Christmas lights along the eave
    tbox(8.2, 0.15, 3.0, toon('#8a4a3a'), { parent: G, y: 2.95, z: 1.3, rx: -0.1, cast: false }); for (const s of [-1, 1]) cyl(0.07, 0.07, 2.85, toon('#f2e2c2'), { parent: G, x: s * 3.4, y: 1.42, z: 2.55 });
    P.xl = []; for (let k = 0; k < 26; k++) { const b = sph(0.03, unlit(['#ff4a4a', '#ffd24a', '#4ab0ff', '#7aff7a'][k % 4]), { parent: G, x: -3.3 + k * 0.264, y: 2.7 - 0.08 * Math.abs(Math.sin(k * 0.6)), z: 2.6, cast: false }); b.userData.noND = true; P.xl.push(b); }
    for (const x of [-3.0, -2.4, 3.0]) { const p = group({ parent: G, x, z: 2.0 }); cyl(0.2, 0.15, 0.38, toon('#b8643a'), { parent: p, y: 0.19 }); for (let k = 0; k < 6; k++) sph(0.16, toon('#3f7a3a'), { parent: p, x: 0.1 * Math.cos(k), y: 0.52 + k * 0.05, z: 0.1 * Math.sin(k) }); }
    { const bn = group({ parent: G, x: -2.0, z: 0.6 }); tbox(1.2, 0.05, 0.36, toon('#ffffff', T.wood()), { parent: bn, y: 0.44 }); for (const s of [-1, 1]) tbox(0.05, 0.42, 0.32, toon('#5a3a1e'), { parent: bn, x: s * 0.52, y: 0.21 }); }
    // fence + gate at z 3.4 (gap x -0.8..0.8); the two gate leaves swing in (hinges at x -0.8 / +0.8)
    for (let x = -4.0; x <= 4.0; x += 0.18) if (Math.abs(x) > 0.85) cyl(0.015, 0.015, 1.2, toon('#2a4a3a'), { parent: G, x, y: 0.6, z: 3.4, cast: false }); for (const s of [-1, 1]) { tbox(3.2, 0.05, 0.05, toon('#2a4a3a'), { parent: G, x: s * 2.42, y: 1.2, z: 3.4 }); tbox(3.2, 0.05, 0.05, toon('#2a4a3a'), { parent: G, x: s * 2.42, y: 0.15, z: 3.4 }); tbox(0.18, 1.45, 0.18, toon('#c8b8a0'), { parent: G, x: s * 0.92, y: 0.72, z: 3.4 }); }
    P.gate = [-1, 1].map((s) => { const g = group({ parent: G, x: s * 0.8, z: 3.4 }); for (let k = 0; k < 5; k++) cyl(0.014, 0.014, 1.15, toon('#2a4a3a'), { parent: g, x: -s * (0.08 + k * 0.16), y: 0.62, cast: false }); for (const y of [0.15, 1.18]) tbox(0.8, 0.04, 0.04, toon('#2a4a3a'), { parent: g, x: -s * 0.4, y }); g.traverse((o) => { o.userData.dyn = true; }); return g; });
    // street: lamp posts, houses opposite with lights and parols, the taxi (front +x)
    for (const x of [-6, 6]) { const sl = group({ parent: G, x, z: 4.0 }); cyl(0.05, 0.06, 4.2, toon('#4a5a64'), { parent: sl, y: 2.1 }); tbox(0.6, 0.05, 0.08, toon('#4a5a64'), { parent: sl, x: 0.3, y: 4.15 }); bulb(G, x + 0.55, 4.05, 4.0, H, 1.4, '#ffd8a0', 9); }
    for (let k = 0; k < 5; k++) { const h = group({ parent: G, x: -12 + k * 6, z: 11.8, ry: Math.PI }); tbox(5, 3.2, 0.3, toon('#ffffff', T.wall(['#c8b8a0', '#a8b8c8', '#c8a8a8', '#b8c8a8', '#d8c098'][k])), { parent: h, y: 1.6, tm: 2 }); P['hw' + k] = windowAt(h, 0, 1.6, 0.16, 1.0, 0.8, ctex(64, 64, (g, w, hh) => { g.fillStyle = '#ffd890'; g.fillRect(0, 0, w, hh); }));
      parol(G, -12 + k * 6, 2.6, 11.5, ['#ff6a4a', '#4ab0ff', '#ffd24a', '#ff8ae0', '#7aff9a'][k], 0.8); for (let j = 0; j < 12; j++) { const b = sph(0.025, unlit(['#ff4a4a', '#ffd24a', '#4ab0ff'][j % 3]), { parent: G, x: -14.3 + k * 6 + j * 0.4, y: 3.1, z: 11.55, cast: false }); b.userData.noND = true; } }
    P.taxi = mkCar(G, '#f6f4ee'); { const tl = group({ parent: P.taxi, x: -0.15, y: 1.5 }); tbox(0.5, 0.18, 0.22, toon('#f2c230', null, { emissive: new THREE.Color('#4a3a00') }), { parent: tl }); for (const s of [-1, 1]) plane(0.42, 0.12, new THREE.MeshBasicMaterial({ map: sign('TAXI', null, 0.42, 0.12, '#f2c230', '#1a1a1e') }), { parent: tl, z: s * 0.112, ry: s > 0 ? 0 : Math.PI }); tbox(4.21, 0.06, 0.02, toon('#2a8a4a'), { parent: P.taxi, y: 0.7, z: 0.885 });
      P.taxiDoor = group({ parent: P.taxi, x: 0.35, y: 0.25, z: -0.875 }); tbox(1.0, 0.95, 0.04, toon('#f6f4ee'), { parent: P.taxiDoor, x: -0.5, y: 0.45 }); tbox(0.9, 0.38, 0.02, toon('#3a4a5a'), { parent: P.taxiDoor, x: -0.5, y: 0.9, z: -0.01 }); }
    P.van = mkCar(G, '#8a1e2a');
    P.lights = [bulb(G, -0.4, 2.62, -2.7, H, 1.6, '#ffe2b0', 6), bulb(G, 2.0, 2.62, -2.7, H, 1.0, '#ffe6c0', 5), bulb(G, 0, 2.7, 1.3, H, 1.2, '#ffe0a8', 5)];
    // the wake: the casket on its stand, flowers, candle stands, Tatay's photo on an easel, chairs for the mourners
    P.wake = group({ parent: G }); { const W = P.wake; const ck = group({ parent: W, x: -0.4, z: -4.05 }); tbox(2.1, 0.6, 0.62, toon('#e8e2d8'), { parent: ck, y: 0.3 }); tbox(2.0, 0.34, 0.58, toon('#f6f2ec'), { parent: ck, y: 0.77 }); sph(0.29, toon('#f6f2ec'), { parent: ck, y: 0.94 }).scale.set(3.4, 0.5, 1); tbox(0.5, 0.16, 0.02, new THREE.MeshPhongMaterial({ color: '#cfe4f2', transparent: true, opacity: 0.6 }), { parent: ck, x: -0.55, y: 0.94, z: 0.29 });
      for (const s of [-1, 1]) { const fs = group({ parent: W, x: -0.4 + s * 1.45, z: -4.4 }); cyl(0.03, 0.05, 1.1, toon('#c8c0b0'), { parent: fs, y: 0.55 }); for (let k = 0; k < 14; k++) sph(0.08, toon(['#fbfbf8', '#f2e0a0', '#fbfbf8', '#e8f0e0'][k % 4]), { parent: fs, x: 0.24 * Math.cos(k * 0.45) * (k % 2 ? 0.6 : 1), y: 1.2 + 0.24 * Math.sin(k * 0.45), z: 0.04 }); tbox(0.5, 0.5, 0.02, toon('#fbfbf8'), { parent: fs, y: 1.2, z: -0.02 });
        const cs = group({ parent: W, x: -0.4 + s * 1.0, z: -3.5 }); cyl(0.02, 0.06, 1.0, toon('#c8a040'), { parent: cs, y: 0.5 }); cyl(0.03, 0.03, 0.18, toon('#fbfaf2'), { parent: cs, y: 1.09 }); const fm = sph(0.025, unlit('#ffcf5a'), { parent: cs, y: 1.2, cast: false }); fm.userData.noND = true; }
      photo(W, -0.4, 1.75, -4.75, (g, w, h) => { g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a6a3a'; g.fillRect(40, 130, 80, 70); g.fillStyle = '#a86c44'; g.beginPath(); g.arc(80, 95, 36, 0, 7); g.fill(); g.fillStyle = '#4a4448'; g.beginPath(); g.arc(80, 82, 37, Math.PI, 0); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); }, 0.4, 0.5);
      for (const z of [-2.35, -1.45]) for (const x of [-2.6, -2.05, 1.25, 1.8, 2.35]) W.add(mono(x, z, 0)); }
    P.wake.visible = false;
  }
  // AIRPORT departures (day): glass wall at z -5 with the runway and a plane, the DEPARTURES board, a check-in counter (back right), rows of seats (left), the entrance gate line
  { const G = group({ parent: root, x: X.airport }); H.apG = G; const fl = T.tiles(); fl.repeat.set(10, 6); plane(16, 12, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -1 });
    const sky = ctex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7ec0f0'); gr.addColorStop(1, '#dcecf6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#8a8e94'; g.fillRect(0, h * 0.72, w, h); g.fillStyle = '#fbfbf4'; for (let x = 0; x < w; x += 80) g.fillRect(x, h * 0.85, 40, 6);
      g.fillStyle = '#f2f4f6'; g.beginPath(); g.ellipse(600, 300, 230, 36, -0.08, 0, 7); g.fill(); g.beginPath(); g.moveTo(560, 300); g.lineTo(470, 390); g.lineTo(520, 390); g.lineTo(650, 305); g.fill(); g.beginPath(); g.moveTo(780, 290); g.lineTo(820, 200); g.lineTo(850, 200); g.lineTo(830, 290); g.fill(); g.fillStyle = '#2a5aa0'; g.fillRect(420, 296, 360, 8); });
    const gw = plane(16, 4.2, new THREE.MeshBasicMaterial({ map: sky, fog: false }), { parent: G, y: 2.1, z: -5.2 }); gw.userData.noND = true; for (let x = -8; x <= 8; x += 1.6) tbox(0.08, 4.2, 0.1, toon('#6a7480'), { parent: G, x, y: 2.1, z: -5.1 }); tbox(16, 0.15, 0.2, toon('#6a7480'), { parent: G, y: 0.08, z: -5.1 });
    tbox(16, 0.2, 12, toon('#e8ecf0'), { parent: G, y: 4.3, z: -1, cast: false }); for (const s of [-1, 1]) tbox(0.2, 4.2, 12, toon('#ffffff', T.wall('#e4e8ec')), { parent: G, x: s * 8, y: 2.1, z: -1, tm: 2 });
    H.apSign = plane(3.4, 0.6, new THREE.MeshBasicMaterial({ map: sign('DEPARTURES • ALIS', null, 3.4, 0.6, '#1a2a4a', '#f2c230') }), { parent: G, x: 2.6, y: 3.3, z: -4.9 }); H.texts.push(H.apSign);
    { const bd = group({ parent: G, x: 2.6, y: 2.4, z: -4.95 }); plane(3.0, 1.0, new THREE.MeshBasicMaterial({ map: ctex(600, 200, (g, w, h) => { g.fillStyle = '#0e1220'; g.fillRect(0, 0, w, h); const R = [['EK 333', 'DUBAI', 'BOARDING'], ['PR 101', 'CEBU', 'ON TIME'], ['QR 935', 'DOHA', 'ON TIME']]; R.forEach((r, i) => { g.fillStyle = i ? '#f2c230' : '#5aff7a'; g.font = 'bold 34px Arial'; g.fillText(r[0], 20, 58 + i * 60); g.fillText(r[1], 220, 58 + i * 60); g.fillText(r[2], 400, 58 + i * 60); }); }) }), { parent: bd }); }
    { const ct = group({ parent: G, x: 3.4, z: -3.4 }); tbox(3.2, 1.05, 0.7, toon('#3a5a8a'), { parent: ct, y: 0.52 }); tbox(3.3, 0.05, 0.8, toon('#e8ecf0'), { parent: ct, y: 1.07 }); for (const x of [-1, 0, 1]) tbox(0.4, 0.3, 0.06, toon('#1a1a1e'), { parent: ct, x, y: 1.25 }); }
    for (const z of [-1.6, -0.2]) { const r = group({ parent: G, x: -3.6, z }); tbox(3.2, 0.06, 0.5, toon('#2a3a5a'), { parent: r, y: 0.44 }); tbox(3.2, 0.45, 0.06, toon('#2a3a5a'), { parent: r, y: 0.7, z: -0.24 }); for (const x of [-1.4, 0, 1.4]) tbox(0.06, 0.44, 0.4, toon('#8a9098'), { parent: r, x, y: 0.22 }); }
    for (const x of [-6, -3, 3, 6]) { const pl = group({ parent: G, x, z: 2.6 }); tbox(0.25, 4.2, 0.25, toon('#d8dce0'), { parent: pl, y: 2.1 }); }
    { const rope = group({ parent: G, x: 0.6, z: 1.0 }); for (const x of [-1.4, 1.4]) { cyl(0.04, 0.12, 0.95, toon('#c8ccd2'), { parent: rope, x, y: 0.47 }); } tbox(2.8, 0.05, 0.03, toon('#c8202a'), { parent: rope, y: 0.86 }); }
    for (const [x, z] of [[-5, -3], [0, -3.4], [5.6, 0.5]]) bulb(G, x, 4.1, z, H, 1.4, '#f6f8ff', 9);
    H.apCase = [mkSuitcase(G, '#c8287a'), mkSuitcase(G, '#3a8ad0')]; H.apCase[0].position.set(-4.4, 0.77, -1.0); H.apCase[1].position.set(-2.8, 0.77, 0.4); H.apCase.forEach((c) => { c.visible = true; });
  }
  { const g = group({ parent: root, x: X.hosp }); H.hospStool = seatC(g, 0.62, -0.5, -Math.PI / 2, '#6a7a8a'); }
  // ================= "LAGING WALA SI LOLA" =================
  // Lola Pacing's house = the bahay set without Christmas: the papag (1.75, -1.25) along x (pillow end +x), the puto steamer on the stove, the biscuit tin in the aparador,
  // the open tin + envelopes on the floor before the aparador (hook, 55-57), coins on the table (30), Lola's photo on the cabinet, the puto stall on the porch (x -1.9, z 2.0).
  { const P = H.pk, G = P.door.parent; P.lp = group({ parent: G }); const L = P.lp;
    P.papag = group({ parent: L, x: 1.75, z: -1.25 }); { const B = P.papag, wd = toon('#ffffff', T.wood()); tbox(1.9, 0.08, 0.85, wd, { parent: B, y: 0.38 }); for (const [a, b] of [[-0.9, -0.38], [0.9, -0.38], [-0.9, 0.38], [0.9, 0.38]]) tbox(0.07, 0.36, 0.07, toon('#5a3a1e'), { parent: B, x: a, y: 0.18, z: b });
      const banig = ctex(256, 128, (g, w, h) => { for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) { g.fillStyle = (x / 16 + y / 16) % 2 ? '#c89a5a' : '#e8c88a'; g.fillRect(x, y, 16, 16); } g.fillStyle = '#c8302a'; g.fillRect(0, 10, w, 6); g.fillRect(0, h - 16, w, 6); g.fillStyle = '#2f7a5a'; g.fillRect(0, 20, w, 4); g.fillRect(0, h - 24, w, 4); });
      tbox(1.84, 0.02, 0.8, toon('#ffffff', banig), { parent: B, y: 0.43 });
      P.pillow = tbox(0.42, 0.1, 0.32, toon('#fbf6ee'), { parent: B, x: 0.68, y: 0.49 }); tbox(0.4, 0.012, 0.3, toon('#f2a0b8'), { parent: B, x: 0.68, y: 0.545 });
      tbox(0.36, 0.08, 0.6, toon('#ffffff', ctex(64, 64, (g, w, h) => { g.fillStyle = '#3a6ab0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; for (let y = 4; y < h; y += 16) g.fillRect(0, y, w, 5); })), { parent: B, x: -0.7, y: 0.48 }); }
    P.robot = group({ parent: L, x: 2.25, y: 0.47, z: -1.05 }); { const m = toon('#c8ccd2'); tbox(0.08, 0.1, 0.06, m, { parent: P.robot, y: 0.05 }); tbox(0.07, 0.06, 0.06, m, { parent: P.robot, y: 0.14 }); for (const s of [-1, 1]) sph(0.012, unlit('#3ad8e8'), { parent: P.robot, x: s * 0.018, y: 0.145, z: 0.031 }); tbox(0.04, 0.01, 0.005, toon('#e04a3a'), { parent: P.robot, y: 0.06, z: 0.031 }); }
    P.shoes = group({ parent: L, x: 0.75, z: -0.45 }); for (const s of [-1, 1]) { const sh = group({ parent: P.shoes, x: s * 0.07 }); tbox(0.09, 0.06, 0.24, toon('#fbfbf8'), { parent: sh, y: 0.03 }); tbox(0.092, 0.02, 0.245, toon('#c8ccd2'), { parent: sh, y: 0.01 }); tbox(0.06, 0.005, 0.08, toon('#2a6ab0'), { parent: sh, y: 0.062, z: 0.04 }); }
    P.steam = group({ parent: L, x: -3.1, y: 0.98, z: -1.5 }); { const S = P.steam, al = toon('#c8ccd2'); for (let k = 0; k < 3; k++) cyl(0.17, 0.17, 0.1, al, { parent: S, y: 0.05 + k * 0.1 }); for (let k = 0; k < 3; k++) cyl(0.172, 0.172, 0.012, toon('#9aa0a8'), { parent: S, y: 0.1 + k * 0.1 }); cyl(0.18, 0.12, 0.06, al, { parent: S, y: 0.33 }); sph(0.025, toon('#2a2a30'), { parent: S, y: 0.38 });
      P.puffs = []; for (let k = 0; k < 6; k++) { const p = sph(0.06, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false }), { parent: S, y: 0.4, cast: false }); p.userData.noND = true; P.puffs.push(p); } }
    const putoB = (parent) => { const b = group({ parent }); cyl(0.26, 0.24, 0.04, toon('#c8a060'), { parent: b, y: 0.02 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.015, 6, 28), toon('#a8803a')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.04; b.add(ring); tbox(0.36, 0.004, 0.36, toon('#5aa04a'), { parent: b, y: 0.042, ry: 0.78 });
      for (let k = 0; k < 14; k++) { const r = k < 8 ? 0.15 : 0.06, a = k < 8 ? k * Math.PI / 4 : (k - 8) * Math.PI / 3, x = r * Math.cos(a), z = r * Math.sin(a); const kut = k % 3 === 2; cyl(0.04, 0.045, 0.04, toon(kut ? '#8a3a1a' : '#fbfaf2'), { parent: b, x, y: 0.065, z }); if (!kut) cyl(0.022, 0.022, 0.008, toon('#f2c230'), { parent: b, x, y: 0.088, z }); } return b; };
    P.bilaoT = putoB(L); P.bilaoT.position.set(-0.9, 0.79, -2.75);
    P.coins = mkMoney(L); P.coins.position.set(-1.0, 0.795, -2.55); P.coins.visible = true; P.jar = cyl(0.06, 0.06, 0.16, new THREE.MeshPhongMaterial({ color: '#d8eef4', transparent: true, opacity: 0.6 }), { parent: L, x: -1.45, y: 0.87, z: -2.75 }); P.jar.userData.noND = true;
    P.tinAp = mkTin(L); P.tinAp.position.set(3.05, 1.18, -3.3); P.tinAp.visible = true;
    P.tinOpen = group({ parent: L, x: 1.8, z: -2.6 }); { const t = mkTin(P.tinOpen, true); t.visible = true; const fan = mkEnvFan(P.tinOpen); fan.visible = true; fan.position.set(0.05, 0, 0.3); fan.rotation.y = 0.15; fan.scale.setScalar(0.62); }
    P.lolaPic = photo(L, 2.3, 1.0, -4.38, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.fillStyle = '#b89ad8'; g.fillRect(36, 136, 88, 64); g.fillStyle = '#b07a52'; g.beginPath(); g.arc(80, 100, 36, 0, 7); g.fill(); g.fillStyle = '#c8c4c4'; g.beginPath(); g.arc(80, 86, 37, Math.PI, 0); g.fill(); g.beginPath(); g.arc(80, 52, 14, 0, 7); g.fill();
      g.fillStyle = '#2a1a14'; for (const dx of [-12, 12]) { g.beginPath(); g.arc(80 + dx, 102, 4, 0, 7); g.fill(); } g.strokeStyle = '#2a1a14'; g.lineWidth = 3; g.beginPath(); g.arc(80, 110, 13, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = '#f2c94c'; for (const dx of [-36, 36]) { g.beginPath(); g.arc(80 + dx, 112, 4, 0, 7); g.fill(); } }, 0.3, 0.38); P.lolaPic.rotation.x = -0.1;
    P.flowers = group({ parent: L, x: 1.72, y: 0.7, z: -4.5 }); cyl(0.06, 0.05, 0.16, toon('#e8e2d8'), { parent: P.flowers, y: 0.08 }); for (let k = 0; k < 9; k++) sph(0.045, toon(k % 3 ? '#fbfbf8' : '#f2e8a0'), { parent: P.flowers, x: 0.07 * Math.cos(k * 0.7), y: 0.2 + (k % 3) * 0.04, z: 0.06 * Math.sin(k * 0.7) });
    P.famL = photo(L, -0.4, 1.75, -4.86, (g, w, h) => { g.fillStyle = '#cfe4f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d8b0'; g.fillRect(0, h * 0.7, w, h);
      for (const [x, y, c, r, hc] of [[58, 84, '#b89ad8', 24, '#c8c4c4'], [104, 116, '#f2c84a', 16, '#17110e']]) { g.fillStyle = '#b07a52'; g.beginPath(); g.arc(x, y, r * 0.7, 0, 7); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(x, y - r * 0.2, r * 0.72, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - r * 0.8, y + r * 0.6, r * 1.6, r * 2.6); } }, 0.62, 0.48);
    P.stall = group({ parent: L, x: -1.45, z: 2.0 }); { const S = P.stall; tbox(1.5, 0.86, 0.55, toon('#ffffff', T.wood()), { parent: S, y: 0.43 }); tbox(1.56, 0.05, 0.6, toon('#2f7a5a'), { parent: S, y: 0.885 }); tbox(1.5, 0.12, 0.02, toon('#f2c230'), { parent: S, y: 0.7, z: 0.285 });
      const gc = tbox(0.7, 0.3, 0.4, new THREE.MeshPhongMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.35 }), { parent: S, x: -0.35, y: 1.06 }); gc.userData.noND = true; for (let k = 0; k < 8; k++) cyl(0.035, 0.04, 0.035, toon('#fbfaf2'), { parent: S, x: -0.6 + (k % 4) * 0.16, y: 0.93, z: -0.08 + Math.floor(k / 4) * 0.16 });
      const b2 = putoB(S); b2.position.set(0.38, 0.91, 0); b2.scale.setScalar(0.85);
      for (const s of [-1, 1]) cyl(0.03, 0.03, 1.5, toon('#5a3a1e'), { parent: S, x: s * 0.72, y: 1.6, z: 0.22 });
      P.stallSign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.36), new THREE.MeshBasicMaterial({ map: sign('PUTO NI LOLA PACING', null, 1.6, 0.36, '#fbf2d8', '#9a2a3a') })); P.stallSign.position.set(0, 2.2, 0.25); S.add(P.stallSign); H.texts.push(P.stallSign); }
    P.lp.visible = false;
  }
  // ================= REGISTRAR (university, the last day of enrollment) =================
  // lobby z -1..3 (open front at z 3), the partition at z -1 with the window (x -0.7..0.7, sill 1.05, top 1.95), the clerk behind it at (0, -1.55); the side doorway on the right wall (z 1.6); benches on the left.
  { const R = room(root, X.reg, 7, 6, 3.2, T.wall('#e8e2cc'), T.tiles(), [6, 5]); H.regR = R; const wl = toon('#ffffff', T.wall('#d8e2d0'));
    tbox(2.8, 3.2, 0.2, wl, { parent: R, x: -2.1, y: 1.6, z: -1.0, tm: 2 }); tbox(2.8, 3.2, 0.2, wl, { parent: R, x: 2.1, y: 1.6, z: -1.0, tm: 2 }); tbox(1.4, 1.05, 0.2, wl, { parent: R, y: 0.525, z: -1.0 }); tbox(1.4, 1.25, 0.2, wl, { parent: R, y: 2.575, z: -1.0 });
    tbox(1.5, 0.05, 0.4, toon('#8a5a32'), { parent: R, y: 1.07, z: -0.95 }); const gl = plane(1.4, 0.75, new THREE.MeshPhongMaterial({ color: '#dff0f6', transparent: true, opacity: 0.18 }), { parent: R, y: 1.6, z: -1.06 }); gl.userData.noND = true;
    for (let k = 0; k < 8; k++) if (k !== 3 && k !== 4) cyl(0.008, 0.008, 0.9, toon('#6a7078'), { parent: R, x: -0.6 + k * 0.17, y: 1.5, z: -0.88, cast: false });
    H.regSign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.34), new THREE.MeshBasicMaterial({ map: sign('REGISTRAR', null, 1.6, 0.34, '#1f3f7a', '#f2d27a') })); H.regSign.position.set(0, 2.3, -0.89); R.add(H.regSign); H.texts.push(H.regSign);
    H.regBan = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.4), new THREE.MeshBasicMaterial({ map: sign('ENROLLMENT • LAST DAY', null, 2.2, 0.4, '#c8302a', '#ffffff') })); H.regBan.position.set(-2.1, 2.45, -0.89); R.add(H.regBan); H.texts.push(H.regBan);
    tbox(1.6, 0.75, 0.6, toon('#ffffff', T.wood()), { parent: R, y: 0.375, z: -2.3 }); tbox(0.4, 0.3, 0.05, toon('#1a1a1e'), { parent: R, x: 0.4, y: 0.95, z: -2.45 }); for (let k = 0; k < 4; k++) tbox(0.3, 0.06, 0.4, toon(['#f2f0e8', '#e8d8a8', '#f2f0e8', '#c8d8e8'][k]), { parent: R, x: -0.4, y: 0.78 + k * 0.06, z: -2.3 });
    { const ck = group({ parent: R, x: 1.6, y: 2.3, z: -0.89 }); cyl(0.18, 0.18, 0.03, toon('#fbfaf2'), { parent: ck, rx: Math.PI / 2 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 24), toon('#2a2a30')); ck.add(rim);
      const hh = tbox(0.014, 0.1, 0.005, toon('#1a1a1a'), { parent: ck, z: 0.02 }); hh.geometry.translate(0, 0.05, 0); hh.rotation.z = -(4 + 55 / 60) / 12 * Math.PI * 2; const mh = tbox(0.01, 0.15, 0.005, toon('#1a1a1a'), { parent: ck, z: 0.022 }); mh.geometry.translate(0, 0.075, 0); mh.rotation.z = -55 / 60 * Math.PI * 2; }
    plane(1.2, 0.8, toon('#ffffff', ctex(240, 160, (g, w, h) => { g.fillStyle = '#b8865a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { g.fillStyle = ['#fbfbf8', '#f2e8a0', '#cfe4f2', '#f2c8c8'][k % 4]; g.save(); g.translate(20 + (k % 4) * 55, 20 + Math.floor(k / 4) * 70); g.rotate((k % 3 - 1) * 0.08); g.fillRect(0, 0, 44, 56); g.restore(); } })), { parent: R, x: 2.3, y: 1.5, z: -0.89 });
    for (const z of [0.2, 1.4]) { const b = group({ parent: R, x: -3.0, z, ry: Math.PI / 2 }); tbox(1.0, 0.05, 0.4, toon('#2a5a8a'), { parent: b, y: 0.45 }); tbox(1.0, 0.4, 0.05, toon('#2a5a8a'), { parent: b, y: 0.7, z: -0.2 }); for (const s of [-1, 1]) tbox(0.05, 0.45, 0.35, toon('#8a9098'), { parent: b, x: s * 0.45, y: 0.22 }); }
    plane(1.0, 2.1, toon('#2a2418'), { parent: R, x: 3.41, y: 1.05, z: 1.6, ry: -Math.PI / 2 }); tbox(0.08, 0.08, 1.15, toon('#5a3a22'), { parent: R, x: 3.4, y: 2.12, z: 1.6 });
    bulb(R, 0, 3.0, 0.6, H, 2.2, '#f6f8ff', 8); bulb(R, 0, 3.0, -2.0, H, 1.2, '#f6f8ff', 5);
  }

  // ================= "ANG TATLONG MAGKAKAIBIGAN SA SITIO CONDRING" =================
  // PLAZA (night): tiled square, the kiosk (gazebo) at z -5, lamp posts, benches, acacia trees, a low row of shops far back (z -13) with lit windows.
  { const G = group({ parent: root, x: X.plaza }); H.plazaG = G;
    const tl = ctex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#c8bca8' : '#b4a894'; g.fillRect(x * 32, y * 32, 32, 32); } noise(g, w, h, 900, ['rgba(80,70,60,0.12)', 'rgba(255,255,255,0.08)'], 2); }, true); tl.repeat.set(10, 8);
    plane(40, 34, toon('#ffffff', tl), { parent: G, rx: -Math.PI / 2, y: 0.002, z: -2 });
    const kio = group({ parent: G, z: -5.2 }); cyl(2.3, 2.4, 0.32, toon('#e8e0cc'), { parent: kio, y: 0.16 }); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; cyl(0.07, 0.07, 2.6, toon('#f6f2e8'), { parent: kio, x: 2.05 * Math.cos(a), y: 1.6, z: 2.05 * Math.sin(a) }); }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.2, 8), toon('#b8383a')); roof.position.y = 3.5; roof.castShadow = true; kio.add(roof); sph(0.12, toon('#e8c040'), { parent: kio, y: 4.15 });
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; tbox(1.5, 0.06, 0.06, toon('#f6f2e8'), { parent: kio, x: 1.95 * Math.cos(a), y: 1.0, z: 1.95 * Math.sin(a), ry: -a + Math.PI / 2, cast: false }); }
    for (let k = 0; k < 40; k++) { const a = k * Math.PI / 20; const b = sph(0.045, unlit(['#fff2b0', '#ffc8a8', '#c8f0ff', '#ffe0f0'][k % 4]), { parent: kio, x: 2.62 * Math.cos(a), y: 2.86, z: 2.62 * Math.sin(a), cast: false }); b.userData.noND = true; }
    bulb(kio, 0, 2.7, 0, H, 2.4, '#ffd8a0', 10);
    for (const [x, z] of [[-3.2, -0.8], [3.2, -0.8], [-3.2, 4.2], [3.2, 4.2], [-6.5, -4], [6.5, -4]]) { const lp = group({ parent: G, x, z }); cyl(0.06, 0.08, 3.6, toon('#2a2e36'), { parent: lp, y: 1.8 }); const gl = sph(0.18, unlit('#fff0c8'), { parent: lp, y: 3.7, cast: false }); gl.userData.noND = true; bulb(G, x, 3.5, z, H, 1.7, '#ffd8a0', 8); }
    const bench = (x, z, ry) => { const b = group({ parent: G, x, z, ry }); tbox(1.5, 0.06, 0.42, toon('#ffffff', T.wood()), { parent: b, y: 0.45 }); tbox(1.5, 0.4, 0.05, toon('#ffffff', T.wood()), { parent: b, y: 0.7, z: -0.2 }); for (const sx of [-0.62, 0.62]) tbox(0.06, 0.45, 0.4, toon('#2a2e36'), { parent: b, x: sx, y: 0.22 }); };
    bench(-4.6, 1.2, Math.PI / 2); bench(4.6, 1.2, -Math.PI / 2); bench(-4.6, -2.0, Math.PI / 2); bench(4.6, -2.0, -Math.PI / 2);
    const acacia = (x, z, k = 1) => { const t = group({ parent: G, x, z, s: k }); cyl(0.2, 0.28, 2.6, toon('#5a3e26'), { parent: t, y: 1.3 }); for (let i = 0; i < 7; i++) sph(1.1 + 0.2 * (i % 3), toon(i % 2 ? '#2f5a2a' : '#3a6a32'), { parent: t, x: 1.2 * Math.cos(i * 0.9), y: 3.1 + 0.3 * (i % 2), z: 1.0 * Math.sin(i * 0.9) }); };
    for (const [x, z] of [[-8, 2], [8, 2.5], [-9, -7], [9, -7.5], [-7.5, 8], [7.5, 8.5], [0, 11], [-3.5, 10.5], [3.8, 10.8]]) acacia(x, z, 1);
    for (let k = 0; k < 7; k++) { const b = group({ parent: G, x: -12 + k * 4, z: -13 }); tbox(3.8, 3.2 + (k % 3) * 0.6, 0.4, toon('#ffffff', T.wall(['#d8c8a8', '#c8b8a0', '#e0d0b0'][k % 3])), { parent: b, y: 1.7 + (k % 3) * 0.3, tm: 2 }); windowAt(b, -0.9, 1.6, 0.22, 0.9, 0.8, winNightP()); windowAt(b, 0.9, 1.6, 0.22, 0.9, 0.8, winNightP()); }
    plane(80, 40, toon('#2a3a2a'), { parent: G, rx: -Math.PI / 2, y: -0.01, z: -2 });
  }
  // KARINDERYA (day): open front at z +2.5 onto the street; the long counter with the pots at z -1.35 (top 0.95), the cook stands behind it at z -1.95;
  // two tables with benches: left table at x -1.2, right table (Hunter's) at x 1.25, z 0.65 (top 0.74), benches at z 0.2 and 1.1 (seat 0.45).
  { const R = room(root, X.karin, 6, 5, 2.8, T.wall('#f2e2b8'), T.tiles(), [6, 5]); H.karinR = R;
    tbox(6, 0.9, 0.12, toon('#2a7a5a'), { parent: R, y: 0.45, z: -2.42 });
    const ct = group({ parent: R, z: -1.35 }); tbox(3.6, 0.92, 0.6, toon('#ffffff', T.wood()), { parent: ct, y: 0.46 }); tbox(3.64, 0.04, 0.64, toon('#e8e4dc'), { parent: ct, y: 0.94 });
    [['#b8bec4', '#6a3a1e'], ['#c8cdd2', '#c8a040'], ['#b8bec4', '#4a7a3a'], ['#c8cdd2', '#c8502a'], ['#b8bec4', '#e8d8b0']].forEach(([c, fd], i) => { const p = mkPot(ct, 0.17, c, fd); p.position.set(-1.4 + i * 0.7, 0.96, -0.05); });
    tbox(1.2, 0.5, 0.5, toon('#5a5e66'), { parent: R, x: 2.1, y: 0.9, z: -2.1 }); tbox(1.2, 0.9, 0.5, toon('#ffffff', T.wood()), { parent: R, x: 2.1, y: 0.45, z: -2.1 });
    H.karinS = plane(3.2, 0.5, new THREE.MeshBasicMaterial({ map: sign('KARINDERYA NI ALING TESS', null, 3.2, 0.5, '#c8402a', '#fbf2d8') }), { parent: R, y: 2.25, z: -2.41 }); H.texts.push(H.karinS);
    H.karinM = plane(1.1, 1.0, new THREE.MeshBasicMaterial({ map: ctex(330, 300, (g, w, h) => { g.fillStyle = '#1f3a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a060'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#fbf2d8'; g.textAlign = 'left'; g.font = 'bold 34px Arial'; g.fillText('MENU', 22, 50);
      g.font = 'bold 24px Arial'; [['Adobo', '50'], ['Sinigang', '60'], ['Pinakbet', '45'], ['Tinola', '55'], ['Kanin', '15']].forEach(([a, b], i) => { g.fillText(a, 22, 100 + i * 40); g.fillText('P' + b, 225, 100 + i * 40); }); }) }), { parent: R, x: -2.92, y: 1.6, z: -0.8, ry: Math.PI / 2 }); H.texts.push(H.karinM);
    const table = (x, z) => { const t = group({ parent: R, x, z }); tbox(1.5, 0.04, 0.6, toon('#f6f2e8', ctex(64, 64, (g, w, h) => { for (let y = 0; y < h; y += 16) for (let x2 = 0; x2 < w; x2 += 16) { g.fillStyle = (x2 + y) % 32 ? '#f6f2e8' : '#e05a5a'; g.fillRect(x2, y, 16, 16); } })), { parent: t, y: 0.74 });
      for (const [a, b] of [[-0.68, -0.25], [0.68, -0.25], [-0.68, 0.25], [0.68, 0.25]]) cyl(0.025, 0.025, 0.72, toon('#5a3a22'), { parent: t, x: a, y: 0.36, z: b });
      for (const bz of [-0.45, 0.45]) { tbox(1.5, 0.05, 0.3, toon('#ffffff', T.wood()), { parent: t, y: 0.45, z: bz }); for (const sx of [-0.65, 0.65]) tbox(0.05, 0.43, 0.26, toon('#5a3a22'), { parent: t, x: sx, y: 0.21, z: bz }); }
      return t; };
    H.karinT = [table(-1.2, 0.65), table(1.25, 0.65)];
    H.karinPlate = group({ parent: H.karinT[1], x: 0.0, y: 0.76, z: -0.12 }); cyl(0.12, 0.1, 0.02, toon('#fbfbf8'), { parent: H.karinPlate }); sph(0.07, toon('#fbfbf2'), { parent: H.karinPlate, x: -0.03, y: 0.02 }).scale.set(1, 0.45, 1); sph(0.05, toon('#6a3a1e'), { parent: H.karinPlate, x: 0.05, y: 0.02 }).scale.set(1, 0.5, 1);
    cyl(0.04, 0.035, 0.12, new THREE.MeshPhongMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.55 }), { parent: H.karinT[1], x: 0.3, y: 0.82, z: -0.1 });
    H.karinBooks = group({ parent: H.karinT[1], x: -0.35, y: 0.76, z: 0.1 }); tbox(0.22, 0.03, 0.3, toon('#2a5aa0'), { parent: H.karinBooks }); tbox(0.21, 0.03, 0.29, toon('#c8402a'), { parent: H.karinBooks, y: 0.03, ry: 0.2 });
    const asp = T.asphalt(); asp.repeat.set(4, 1); plane(16, 4, toon('#ffffff', asp), { parent: R, rx: -Math.PI / 2, y: 0.001, z: 4.6 });
    for (let k = 0; k < 4; k++) { const hs = group({ parent: R, x: -6 + k * 4, z: 7.5, ry: Math.PI }); tbox(3.6, 3.0, 0.3, toon('#ffffff', T.wall(['#c8d8b0', '#e0c8a8', '#b8c8d8', '#e8d0c0'][k])), { parent: hs, y: 1.5, tm: 2 }); windowAt(hs, 0, 1.6, 0.16, 1.0, 0.8, winDay()); }
    for (const x of [-1.5, 1.5]) { const fl = tbox(0.9, 0.04, 0.12, unlit('#f6fbff'), { parent: R, x, y: 2.72, z: 0, cast: false }); fl.userData.noND = true; bulb(R, x, 2.6, 0, H, 1.3, '#fff6e8', 7); }
  }
  // the ending restaurant (resto set): the shop sign on the back wall
  { H.restoS = plane(1.7, 0.42, new THREE.MeshBasicMaterial({ map: sign("SARGEN'S KITCHEN", 'dating karinderya', 1.7, 0.42, '#2a5a4a', '#f6e8c0') })); H.restoS.position.set(X.resto + 0.95, 2.15, -2.12); root.add(H.restoS); H.texts.push(H.restoS); }
  // ===================== "Ang Payong sa Bag Ko" =====================
  H.ub = {};
  // the home (apt set): the umbrella hanging behind the door, the thermos + mug on the table, the work bag on the chair
  { const U = H.ub, G = H.aptG; U.umbD = group({ parent: G, x: 0.78, y: 1.25, z: -0.3 }); { const u = U.umbD; cyl(0.05, 0.11, 0.62, toon('#2a5aa8'), { parent: u, y: -0.2, rz: 0.05 }); for (let k = 0; k < 4; k++) tbox(0.004, 0.6, 0.01, toon('#1f4a8a'), { parent: u, x: -0.06 + k * 0.04, y: -0.2 }); cyl(0.012, 0.012, 0.3, toon('#8a5a32'), { parent: u, y: -0.62 }); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), toon('#8a5a32')); hk.position.y = 0.14; hk.rotation.z = Math.PI; u.add(hk); cyl(0.008, 0.008, 0.08, toon('#c8c8c0'), { parent: u, y: 0.22 }); }
    U.therm = mkThermos(G); U.therm.position.set(-1.05, 0.79, -2.2); U.therm.scale.setScalar(0.85);
    U.mugT = group({ parent: G, x: -1.4, y: 0.79, z: -2.15 }); cyl(0.045, 0.04, 0.09, toon('#f2c230'), { parent: U.mugT, y: 0.045 }); cyl(0.04, 0.04, 0.005, toon('#a8743a'), { parent: U.mugT, y: 0.088 });
    U.wBag = group({ parent: G, x: 1.0, y: 0.45, z: -3.45 }); tbox(0.34, 0.26, 0.12, toon('#7a4a6a'), { parent: U.wBag, y: 0.13 }); tbox(0.35, 0.02, 0.13, toon('#c8a040'), { parent: U.wBag, y: 0.2 }); const hb = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 14, Math.PI), toon('#5a3450')); hb.position.y = 0.26; U.wBag.add(hb);
    U.wedding = photo(G, -2.0, 1.75, -4.28, (g, w, h) => { g.fillStyle = '#f2e8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(40, 200); g.lineTo(70, 90); g.lineTo(100, 200); g.fill(); g.fillStyle = '#2a2a30'; g.fillRect(90, 100, 40, 100); for (const [x, c] of [[70, '#d4a078'], [110, '#a8704a']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 72, 20, 0, 7); g.fill(); } g.fillStyle = '#3a2216'; g.beginPath(); g.arc(70, 66, 20, Math.PI, 0); g.fill(); g.fillStyle = '#16100c'; g.beginPath(); g.arc(110, 64, 20, Math.PI, 0); g.fill(); }, 0.3, 0.38); }
  // no Christmas in this story: hide the door wreath and the apartment parol
  { H.aDoor.children.forEach((o) => { if (o.isGroup && Math.abs(o.position.y - 1.62) < 0.01) o.visible = false; }); H.aptG.children.forEach((o) => { if (Math.abs(o.position.x + 1.25) < 0.01 && Math.abs(o.position.y - 2.4) < 0.01) o.visible = false; }); }
  // the talyer sign for this story, and a second sign for the Saudi workshop
  { const G = H.talyerG; H.ub.tSign = plane(2.4, 0.5, new THREE.MeshBasicMaterial({ map: sign('D MOTORS 2', 'BAGONG BUKAS • AUTO REPAIR', 2.4, 0.5, '#fff6d8', '#2a5aa8') }), { parent: G, x: 0.6, y: 2.45, z: -2.42 }); H.texts.push(H.ub.tSign);
    H.ub.tOut = plane(3.6, 0.42, new THREE.MeshBasicMaterial({ map: sign('D MOTORS', null, 3.6, 0.42, '#2a5aa8', '#fff6d8') }), { parent: G, y: 2.8, z: 2.59 }); H.texts.push(H.ub.tOut);
    H.ub.sSign = plane(2.4, 0.5, new THREE.MeshBasicMaterial({ map: sign('AL-NOOR AUTO WORKSHOP', 'RIYADH', 2.4, 0.5, '#f6ead0', '#1f6a4a') }), { parent: G, x: 0.6, y: 2.45, z: -2.41 }); H.texts.push(H.ub.sSign); }
  // GYM (day): rubber floor, mirror wall at z -3.2 with the dumbbell rack before it (z -2.75), a bench at x 2.2, a treadmill at x -2.4 (faces +z), windows on the left wall
  { const G = group({ parent: root, x: X.gym }); H.gymG = G; const fl = ctex(256, 256, (g, w, h) => { g.fillStyle = '#26282e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#34363e'; g.lineWidth = 4; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 3);
    plane(8, 7, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -0.2 }); plane(30, 20, toon('#3a3a40'), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 10 });
    tbox(8, 3.2, 0.2, toon('#ffffff', T.wall('#e8e6e0')), { parent: G, y: 1.6, z: -3.4, tm: 2 }); for (const s of [-1, 1]) tbox(0.2, 3.2, 6.6, toon('#ffffff', T.wall('#dcd8d0')), { parent: G, x: s * 4, y: 1.6, z: -0.2, tm: 2 });
    const mir = plane(5.6, 1.9, new THREE.MeshPhongMaterial({ color: '#b8c8d4', shininess: 120, specular: '#ffffff' }), { parent: G, y: 1.35, z: -3.29 }); mir.userData.noND = true; tbox(5.7, 0.05, 0.04, toon('#8a8e94'), { parent: G, y: 2.32, z: -3.28 }); tbox(5.7, 0.05, 0.04, toon('#8a8e94'), { parent: G, y: 0.39, z: -3.28 });
    tbox(8, 0.5, 0.05, toon('#3af0a0'), { parent: G, y: 2.75, z: -3.28 }); H.ub.gymS = plane(3.0, 0.42, new THREE.MeshBasicMaterial({ map: sign('IRON PULSE GYM', null, 3.0, 0.42, '#1e1e24', '#3af0a0') }), { parent: G, y: 2.75, z: -3.25 }); H.texts.push(H.ub.gymS);
    { const rk = group({ parent: G, z: -2.85 }); tbox(2.6, 0.05, 0.4, toon('#2a2a30'), { parent: rk, y: 0.55 }); tbox(2.6, 0.05, 0.4, toon('#2a2a30'), { parent: rk, y: 0.2 }); for (const x of [-1.25, 1.25]) tbox(0.06, 0.6, 0.4, toon('#2a2a30'), { parent: rk, x, y: 0.3 });
      for (let k = 0; k < 7; k++) for (const y of [0.62, 0.27]) { const d = group({ parent: rk, x: -1.05 + k * 0.35, y }); cyl(0.015, 0.015, 0.26, toon('#c8ccd0'), { parent: d, rx: Math.PI / 2 }); for (const z of [-0.1, 0.1]) cyl(0.05 + k * 0.004, 0.05 + k * 0.004, 0.05, toon(['#c8302a', '#2a5aa8', '#1a1a1e'][k % 3]), { parent: d, z, rx: Math.PI / 2 }); } }
    { const bn = group({ parent: G, x: 2.4, z: -1.2 }); tbox(0.32, 0.1, 1.2, toon('#1a1a1e'), { parent: bn, y: 0.45 }); for (const z of [-0.45, 0.45]) tbox(0.06, 0.42, 0.06, toon('#8a8e94'), { parent: bn, y: 0.2, z }); for (const s of [-1, 1]) tbox(0.06, 1.2, 0.06, toon('#8a8e94'), { parent: bn, x: s * 0.5, y: 0.6, z: -0.5 }); const bar = cyl(0.02, 0.02, 1.6, toon('#c8ccd0'), { parent: bn, y: 1.15, z: -0.5, rz: Math.PI / 2 }); for (const s of [-1, 1]) cyl(0.16, 0.16, 0.06, toon('#1a1a1e'), { parent: bn, x: s * 0.68, y: 1.15, z: -0.5, rz: Math.PI / 2 }); }
    { const tm = group({ parent: G, x: -2.6, z: -1.6 }); tbox(0.7, 0.12, 1.5, toon('#2a2a30'), { parent: tm, y: 0.06 }); tbox(0.55, 0.02, 1.3, toon('#3a3a40'), { parent: tm, y: 0.13 }); for (const s of [-1, 1]) tbox(0.05, 1.1, 0.05, toon('#8a8e94'), { parent: tm, x: s * 0.32, y: 0.6, z: 0.62 }); tbox(0.7, 0.3, 0.1, toon('#1a1a1e'), { parent: tm, y: 1.2, z: 0.62, rx: -0.4 }); const sc = plane(0.4, 0.16, unlit('#3af0a0'), { parent: tm, y: 1.22, z: 0.56, rx: -0.4 + Math.PI }); sc.userData.noND = true; }
    for (const z of [-2.2, -0.4, 1.4]) windowAt(G, -3.89, 1.7, z, 1.2, 1.1, winDay(), Math.PI / 2);
    for (const x of [-3.0, 3.0]) { const pl = group({ parent: G, x, z: 2.5 }); cyl(0.2, 0.16, 0.4, toon('#e8e6e0'), { parent: pl, y: 0.2 }); for (let k = 0; k < 6; k++) sph(0.18, toon('#3f8a3a'), { parent: pl, x: 0.12 * Math.cos(k), y: 0.55 + (k % 2) * 0.18, z: 0.12 * Math.sin(k) }); }
    bulb(G, 0, 2.95, -1.0, H, 1.6, '#f6f8ff', 9); }
  // BAGYO (night, typhoon): the office tower at z -7 (lit lobby, "LUMINA TOWER"), sidewalk z -7..0.4 (top 0.14), curb at z 0.4, the road z 0.5..9 flooded (water top 0.2),
  // the waiting shed in front of the office: roof 2.4 over x -1.6..1.6, z -2.4..-0.6, back panel at z -2.25, bench seat top 0.46 along x at z -1.75 (front edge -1.55), facing +z
  { const G = group({ parent: root, x: X.bagyo }); H.bagG = G; const as = T.asphalt(); as.repeat.set(8, 6); plane(50, 30, toon('#ffffff', as), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 4 });
    tbox(50, 0.14, 7.4, toon('#8a8a86'), { parent: G, y: 0.07, z: -3.3 }); tbox(50, 0.15, 0.12, toon('#f2d24a'), { parent: G, y: 0.075, z: 0.42 });
    tbox(30, 10, 0.4, toon('#ffffff', T.wall('#6a7280')), { parent: G, y: 5, z: -7.2, tm: 4 }); const lob = plane(5, 2.8, new THREE.MeshBasicMaterial({ color: '#ffe8c0', fog: false }), { parent: G, x: 3.5, y: 1.55, z: -6.98 }); lob.userData.noND = true;
    for (const x of [1.0, 3.5, 6.0]) tbox(0.08, 2.9, 0.1, toon('#2a2e36'), { parent: G, x, y: 1.55, z: -6.95 }); tbox(5.2, 0.1, 0.12, toon('#2a2e36'), { parent: G, x: 3.5, y: 2.95, z: -6.95 });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) { const x = -12 + k * 2.6; if (x > 0.5 && x < 6.5 && r === 0) continue; const wv = plane(1.5, 1.2, new THREE.MeshBasicMaterial({ color: (k * 5 + r * 3) % 7 < 2 ? '#ffe2a8' : '#26304a', fog: false }), { parent: G, x, y: 2.0 + r * 2.6, z: -6.98 }); wv.userData.noND = true; }
    bulb(G, 3.4, 2.9, -5.3, H, 2.2, '#ffe6c0', 8);
    H.ub.towerS = plane(4.2, 0.7, new THREE.MeshBasicMaterial({ map: sign('LUMINA TOWER', null, 4.2, 0.7, '#1d2a45', '#f2f2f6') }), { parent: G, x: 3.5, y: 3.5, z: -6.97 }); H.texts.push(H.ub.towerS);
    { const sh = group({ parent: G, z: -1.5 }); H.ub.shed = sh; const bl = toon('#2a6a8a'); for (const [x, z] of [[-1.55, -0.85], [1.55, -0.85], [-1.55, 0.85], [1.55, 0.85]]) cyl(0.05, 0.05, 2.4, toon('#8a8e94'), { parent: sh, x, y: 1.2, z });
      tbox(3.5, 0.08, 2.0, bl, { parent: sh, y: 2.44, rx: -0.05 }); tbox(3.5, 0.28, 0.06, toon('#f2f2ee'), { parent: sh, y: 2.3, z: 1.0 });
      H.ub.shedS = plane(3.0, 0.24, new THREE.MeshBasicMaterial({ map: sign('WAITING SHED', 'LUMINA TOWER', 3.0, 0.24, '#f2f2ee', '#2a6a8a') }), { parent: sh, y: 2.3, z: 1.035 }); H.texts.push(H.ub.shedS);
      tbox(3.2, 1.3, 0.05, toon('#b8d0dc', null, { transparent: true, opacity: 0.55 }), { parent: sh, y: 1.15, z: -0.75 }); tbox(3.2, 0.06, 0.06, toon('#8a8e94'), { parent: sh, y: 1.8, z: -0.75 });
      tbox(2.6, 0.05, 0.4, toon('#8a8e94'), { parent: sh, y: 0.44, z: -0.25 }); for (const x of [-1.1, 0, 1.1]) tbox(0.05, 0.3, 0.35, toon('#5a5e66'), { parent: sh, x, y: 0.29, z: -0.25 });
      const lamp = plane(0.9, 0.06, unlit('#f6fbff'), { parent: sh, y: 2.39, z: 0.2, rx: Math.PI / 2 }); lamp.userData.noND = true; bulb(sh, 0, 2.3, 0.1, H, 1.4, '#e8f2ff', 5); }
    for (const x of [-6, 6.5]) { const lp = group({ parent: G, x, z: 0.0 }); cyl(0.06, 0.08, 4.6, toon('#3a3e46'), { parent: lp, y: 2.3 }); tbox(1.0, 0.08, 0.2, toon('#3a3e46'), { parent: lp, y: 4.6, z: 0.45, ry: Math.PI / 2 }); const gl = plane(0.5, 0.14, unlit('#ffe6b0'), { parent: lp, y: 4.55, z: 0.8, rx: Math.PI / 2 }); gl.userData.noND = true; bulb(lp, 0, 4.4, 0.8, H, 2.2, '#ffd8a0', 12); }
    for (let k = 0; k < 7; k++) { const b = group({ parent: G, x: -18 + k * 6, z: 13, ry: Math.PI }); tbox(5.6, 4 + (k % 3), 0.3, toon('#ffffff', T.wall(['#4a4a58', '#3a4458', '#4a4048', '#3a3a4a', '#4a4a3a', '#3a4a4a', '#484050'][k])), { parent: b, y: 2 + (k % 3) / 2, tm: 2 }); for (let r = 0; r < 2; r++) { const wv = plane(1.0, 0.8, new THREE.MeshBasicMaterial({ color: (k + r) % 3 ? '#1a2030' : '#e8c890', fog: false }), { parent: b, x: (r - 0.5) * 2, y: 2.4, z: -0.16, ry: Math.PI }); wv.userData.noND = true; } }
    H.ub.water = plane(50, 8.6, new THREE.MeshPhongMaterial({ color: '#3a4a58', transparent: true, opacity: 0.8, shininess: 110, specular: '#c8d8f0' }), { parent: G, rx: -Math.PI / 2, y: 0.2, z: 4.9 }); H.ub.water.userData.noND = true;
    H.ub.ripples = []; for (let k = 0; k < 26; k++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.07, 16), new THREE.MeshBasicMaterial({ color: '#c8d8f0', transparent: true, opacity: 0.6 })); r.rotation.x = -Math.PI / 2; r.position.set(-8 + (k * 3.7) % 16, 0.205, 1.0 + (k * 2.3) % 7); r.userData.noND = true; G.add(r); H.ub.ripples.push(r); }
    H.ub.trike = mkTrike(G); H.ub.trike.name = 'trike'; H.ub.trikeL = new THREE.PointLight('#fff2c8', 0, 10, 1.2); H.ub.trike.add(H.ub.trikeL); H.ub.trikeL.position.set(0.75, 1.5, 1.8); (H.movers ||= []).push(H.ub.trike);
    H.ub.car = mkCar(G, '#e8e8ea'); H.ub.car.name = 'kotse'; (H.movers ||= []).push(H.ub.car); }
  // Nanay's house (bahay set, Lola Pacing dressing): a parked trike at the gate on rainy nights; the thermos on the kitchen side
  { const P = H.pk, G = P.door.parent; H.ub.trikeB = mkTrike(G); H.ub.trikeB.name = 'trikeB'; H.ub.trikeBL = new THREE.PointLight('#fff2c8', 0, 10, 1.2); H.ub.trikeB.add(H.ub.trikeBL); H.ub.trikeBL.position.set(0.75, 1.5, 1.8); (H.movers ||= []).push(H.ub.trikeB);
    H.ub.thermB = mkThermos(G); H.ub.thermB.scale.setScalar(0.85); H.ub.mugB = group({ parent: G }); cyl(0.045, 0.04, 0.09, toon('#f2c230'), { parent: H.ub.mugB, y: 0.045 }); cyl(0.04, 0.04, 0.005, toon('#a8743a'), { parent: H.ub.mugB, y: 0.088 });
    H.ub.water2 = plane(40, 6.2, new THREE.MeshPhongMaterial({ color: '#3a4a58', transparent: true, opacity: 0.6, shininess: 110, specular: '#c8d8f0' }), { parent: G, rx: -Math.PI / 2, y: 0.03, z: 6.8 }); H.ub.water2.userData.noND = true; }

  // ===================== "Masaya Na Siya sa Iba" =====================
  H.mv = {};
  // CAFÉ ALON (day): inside z -5.5..0 (x -4..4), counter along the back (z -4.6), the window table for two at (2.3, -1.0) with chairs at x 1.7 (faces +x) and 2.9 (faces -x), seat 0.46;
  // a second table (-0.4, -2.6); the glass front at z 0 with the door gap x -2.6..-1.6; outside: sidewalk z 0..1.8 (top 0.1), parking z 1.8..9 (two cars), a bench at the parking edge (x -5.6, z 3.3, faces +x), the street z 9..14
  { const G = group({ parent: root, x: X.cafe }); H.mv.cafe = G; const M = H.mv;
    const fl = ctex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e8dcc4' : '#c8b08a'; g.fillRect(x * 32, y * 32, 32, 32); } }, true); fl.repeat.set(4, 3);
    plane(8, 5.5, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -2.75 });
    const wl = toon('#ffffff', T.wall('#f2e6d0')), wd = toon('#ffffff', T.wood());
    tbox(8.2, 3.0, 0.2, wl, { parent: G, y: 1.5, z: -5.6, tm: 2 }); for (const s of [-1, 1]) tbox(0.2, 3.0, 5.6, wl, { parent: G, x: s * 4.1, y: 1.5, z: -2.8, tm: 2 });
    tbox(8.4, 0.15, 5.8, toon('#e8dcc8'), { parent: G, y: 3.05, z: -2.8, cast: false }); tbox(8.2, 1.2, 0.04, wd, { parent: G, y: 0.6, z: -5.48 });
    // glass front (door gap x -2.6..-1.6), facade + sign + awning
    const gl = new THREE.MeshPhongMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.22, shininess: 100, specular: '#ffffff' });
    for (const [x0, x1] of [[-4.1, -2.6], [-1.6, 4.1]]) { const p = plane(x1 - x0, 2.5, gl, { parent: G, x: (x0 + x1) / 2, y: 1.25, z: 0.02 }); p.userData.noND = true; p.castShadow = false; }
    for (const x of [-4.0, -2.6, -1.6, 0.4, 2.3, 4.0]) tbox(0.08, 2.55, 0.1, toon('#3a2a20'), { parent: G, x, y: 1.27, z: 0.02 }); tbox(8.2, 0.1, 0.12, toon('#3a2a20'), { parent: G, y: 2.55, z: 0.02 }); tbox(8.2, 0.12, 0.12, toon('#3a2a20'), { parent: G, y: 0.06, z: 0.02 });
    tbox(8.4, 1.3, 0.25, toon('#ffffff', T.wall('#2a5a6a')), { parent: G, y: 3.25, z: 0.05, tm: 2 });
    M.sign = plane(3.6, 0.8, new THREE.MeshBasicMaterial({ map: sign('ALON RESTO', 'KAINAN • KAPE', 3.6, 0.8, '#2a5a6a', '#fbf2dc') }), { parent: G, x: 0.4, y: 3.25, z: 0.19 }); H.texts.push(M.sign);
    { const aw = ctex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#fbf2dc' : '#2a8a8a'; g.fillRect(x, 0, 32, h); } }, true); aw.repeat.set(4, 1); tbox(8.2, 0.05, 1.0, toon('#ffffff', aw), { parent: G, y: 2.62, z: 0.55, rx: 0.25, cast: false }); }
    // counter, display case with ensaymada, espresso machine, menu board
    { const ct = group({ parent: G, z: -4.6 }); tbox(4.6, 1.0, 0.7, toon('#ffffff', T.wood()), { parent: ct, y: 0.5 }); tbox(4.7, 0.05, 0.78, toon('#3a2a20'), { parent: ct, y: 1.02 });
      const cs = tbox(1.6, 0.4, 0.6, new THREE.MeshPhongMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.3, shininess: 90 }), { parent: ct, x: -1.2, y: 1.25 }); cs.userData.noND = true; cs.castShadow = false;
      for (let i = 0; i < 6; i++) { const e = group({ parent: ct, x: -1.75 + (i % 3) * 0.5, y: 1.08 + Math.floor(i / 3) * 0.17, z: -0.1 + Math.floor(i / 3) * 0.12 }); cyl(0.09, 0.1, 0.07, toon('#e8b860'), { parent: e, y: 0.035 }); cyl(0.07, 0.08, 0.02, toon('#fbf4e0'), { parent: e, y: 0.075 }); }
      const em = group({ parent: ct, x: 1.2, y: 1.04 }); tbox(0.5, 0.45, 0.4, toon('#c8ccd0'), { parent: em, y: 0.23 }); tbox(0.4, 0.1, 0.3, toon('#2a2a30'), { parent: em, y: 0.5 }); for (const x of [-0.1, 0.1]) cyl(0.02, 0.02, 0.1, toon('#2a2a30'), { parent: em, x, y: 0.12, z: 0.22 });
      for (let i = 0; i < 3; i++) { const c = mkCup(ct); c.position.set(0.3 + i * 0.22, 1.04, 0.1); } }
    M.menu = plane(2.4, 1.0, new THREE.MeshBasicMaterial({ map: ctex(512, 220, (g, w, h) => { g.fillStyle = '#1e2a26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a060'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fbf2dc'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('MENU', w / 2, 52);
      g.font = '24px Arial'; g.textAlign = 'left'; [['Kape', '₱95'], ['Latte', '₱130'], ['Ensaymada', '₱65'], ['Ube Cheese', '₱75']].forEach(([a, b], i) => { g.fillText(a, 50, 96 + i * 32); g.textAlign = 'right'; g.fillText(b, w - 50, 96 + i * 32); g.textAlign = 'left'; }); }) }), { parent: G, x: 0.6, y: 2.25, z: -5.48 }); H.texts.push(M.menu);
    // tables and chairs (seat 0.46)
    const chair = (x, z, ry) => { const c = group({ parent: G, x, z, ry: ry * Math.PI / 180 }); const m = toon('#5a3a24'); tbox(0.42, 0.05, 0.42, m, { parent: c, y: 0.44 }); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) tbox(0.035, 0.44, 0.035, m, { parent: c, x: a, y: 0.22, z: b }); tbox(0.42, 0.42, 0.04, m, { parent: c, y: 0.67, z: -0.2 }); return c; };
    const table = (x, z) => { const t = group({ parent: G, x, z }); cyl(0.42, 0.42, 0.04, toon('#f2ead8'), { parent: t, y: 0.74 }); cyl(0.04, 0.04, 0.72, toon('#2a2a30'), { parent: t, y: 0.37 }); cyl(0.22, 0.25, 0.03, toon('#2a2a30'), { parent: t, y: 0.015 }); return t; };
    M.t1 = table(2.3, -1.0); chair(1.7, -1.0, 90); chair(2.9, -1.0, -90);
    M.t1cups = group({ parent: G }); for (const x of [2.1, 2.5]) { const c = mkCup(M.t1cups); c.position.set(x, 0.76, -1.15); } M.t1ens = group({ parent: G, x: 2.3, y: 0.76, z: -0.85 }); cyl(0.12, 0.1, 0.015, toon('#fbfbf8'), { parent: M.t1ens }); cyl(0.08, 0.09, 0.06, toon('#e8b860'), { parent: M.t1ens, y: 0.035 }); cyl(0.065, 0.075, 0.02, toon('#fbf4e0'), { parent: M.t1ens, y: 0.07 });
    table(-0.4, -2.6); chair(-1.0, -2.6, 90); chair(0.2, -2.6, -90); table(2.4, -3.3); chair(1.8, -3.3, 90); chair(3.0, -3.3, -90);
    for (const x of [-3.5, 3.6]) { const pl = group({ parent: G, x, z: -5.1 }); cyl(0.2, 0.16, 0.42, toon('#e8e2d6'), { parent: pl, y: 0.21 }); for (let k = 0; k < 6; k++) sph(0.17, toon('#3f8a3a'), { parent: pl, x: 0.12 * Math.cos(k), y: 0.58 + (k % 2) * 0.18, z: 0.12 * Math.sin(k) }); }
    for (const [x, c] of [[-2.4, '#e8a040'], [0.4, '#e8a040'], [2.6, '#e8a040']]) { const pd = group({ parent: G, x, y: 2.6, z: -2.4 }); cyl(0.004, 0.004, 0.4, toon('#1a1a1a'), { parent: pd, y: 0.2 }); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 16, 1, true), toon(c, null, { side: THREE.DoubleSide })); pd.add(sh); }
    bulb(G, -1.6, 2.8, -2.6, H, 1.8, '#ffe8c0', 8); bulb(G, 1.8, 2.8, -2.2, H, 1.8, '#ffe8c0', 8);
    // outside: sidewalk, parking (lines, two cars), the bench at the edge, a low hedge wall, the street and buildings across
    const as = T.asphalt(); as.repeat.set(8, 6); plane(40, 26, toon('#ffffff', as), { parent: G, rx: -Math.PI / 2, y: 0.002, z: 11 });
    tbox(40, 0.02, 1.8, toon('#b8b4ac'), { parent: G, y: 0.01, z: 0.9, cast: false }); tbox(40, 0.03, 0.12, toon('#e8e4dc'), { parent: G, y: 0.015, z: 1.8, cast: false });
    for (let x = -7; x <= 7; x += 2.6) plane(0.08, 3.2, unlit('#e8e8e0'), { parent: G, x, y: 0.006, z: 4.4, rx: -Math.PI / 2 }).userData.noND = true;
    M.carL = mkCar(G, '#c8ccd2'); M.carL.position.set(-0.5, 0, 4.4); M.carL.rotation.y = Math.PI / 2; M.carL.name = 'kotseL';
    M.carP = mkCar(G, '#b8323a'); M.carP.position.set(4.7, 0, 4.4); M.carP.rotation.y = Math.PI / 2; M.carP.name = 'kotseP';
    { const b = group({ parent: G, x: -5.6, z: 3.3, ry: Math.PI / 2 }); const m = toon('#6a4a2e'); tbox(1.6, 0.06, 0.42, m, { parent: b, y: 0.44 }); for (const x of [-0.7, 0.7]) tbox(0.06, 0.44, 0.4, toon('#3a3a40'), { parent: b, x, y: 0.22 }); tbox(1.6, 0.4, 0.05, m, { parent: b, y: 0.72, z: -0.22 }); }
    tbox(0.4, 0.8, 7.2, toon('#ffffff', T.leaf()), { parent: G, x: -6.6, y: 0.4, z: 5.4 });
    for (const x of [-9.6, 9.6]) { const lp = group({ parent: G, x, z: 1.4 }); cyl(0.05, 0.07, 3.6, toon('#2a2e36'), { parent: lp, y: 1.8 }); sph(0.14, unlit('#fff6dc'), { parent: lp, y: 3.65 }); }
    for (let k = 0; k < 6; k++) { const b = group({ parent: G, x: -15 + k * 6, z: 17, ry: Math.PI }); tbox(5.6, 4 + (k % 3) * 1.2, 0.3, toon('#ffffff', T.wall(['#e8c890', '#c8d8e0', '#e0b0a0', '#d8e0c0', '#e8d8c8', '#c8c0d8'][k])), { parent: b, y: 2 + (k % 3) * 0.6, tm: 2 });
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) windowAt(b, -1.2 + c * 2.4, 1.6 + r * 1.6, 0.16, 0.9, 0.8, winDay()); }
    for (const x of [-12, 12]) { const tr = group({ parent: G, x, z: 0.9 }); cyl(0.1, 0.13, 2.2, toon('#6a4a2e'), { parent: tr, y: 1.1 }); for (let k = 0; k < 5; k++) sph(0.55, toon(k % 2 ? '#4f9a44' : '#3f8a3a'), { parent: tr, x: 0.4 * Math.cos(k * 1.3), y: 2.5 + (k % 2) * 0.3, z: 0.4 * Math.sin(k * 1.3) }); }
    (H.movers ||= []).push(M.carL, M.carP); }
  // the home (apt): a countertop oven on the kitchen counter (glow when on), a mixing bowl with dough, a tray of ensaymada; the old wedding photo of the Payong story is hidden
  { const M = H.mv, G = H.aptG; M.oven = group({ parent: G, x: -3.12, y: 0.92, z: -1.6 }); tbox(0.5, 0.36, 0.56, toon('#2a2a30'), { parent: M.oven, y: 0.18 }); tbox(0.04, 0.22, 0.36, toon('#1a1a1e'), { parent: M.oven, x: 0.25, y: 0.18, z: -0.04 });
    M.ovenGlow = plane(0.3, 0.18, unlit('#ff9a40'), { parent: M.oven, x: 0.272, y: 0.18, z: -0.04, ry: Math.PI / 2 }); M.ovenGlow.userData.noND = true; for (const z of [0.2, 0.12]) cyl(0.02, 0.02, 0.02, toon('#c8ccd0'), { parent: M.oven, x: 0.26, y: 0.28, z, rz: Math.PI / 2 });
    M.ovenL = new THREE.PointLight('#ffa050', 0, 1.8, 2); M.ovenL.position.set(0.6, 0.2, 0); M.oven.add(M.ovenL);
    M.bowl = group({ parent: G, x: -1.45, y: 0.77, z: -2.4 }); cyl(0.16, 0.1, 0.12, toon('#e8eef2'), { parent: M.bowl, y: 0.06 }); sph(0.11, toon('#f6ead0'), { parent: M.bowl, y: 0.1 }).scale.y = 0.6;
    M.tray = group({ parent: G, x: -0.95, y: 0.77, z: -2.25 }); tbox(0.4, 0.02, 0.3, toon('#b8bec4'), { parent: M.tray }); for (let i = 0; i < 4; i++) { const e = group({ parent: M.tray, x: -0.1 + (i % 2) * 0.2, z: -0.07 + Math.floor(i / 2) * 0.14 }); cyl(0.07, 0.08, 0.05, toon(i === 3 ? '#8a5a2a' : '#e8b860'), { parent: e, y: 0.035 }); cyl(0.055, 0.065, 0.015, toon('#fbf4e0'), { parent: e, y: 0.065 }); }
    M.flour = group({ parent: G, x: -1.7, y: 0.77, z: -2.15 }); tbox(0.14, 0.2, 0.1, toon('#f2ead8'), { parent: M.flour, y: 0.1 });
    M.laptop = group({ parent: G, x: -1.5, y: 0.77, z: -2.3, ry: -Math.PI / 2 }); tbox(0.34, 0.015, 0.24, toon('#2a2a30'), { parent: M.laptop }); const sc = tbox(0.34, 0.22, 0.012, toon('#2a2a30'), { parent: M.laptop, y: 0.11, z: -0.12, rx: -0.2 }); const sl = plane(0.3, 0.18, unlit('#9ac8f0'), { parent: M.laptop, y: 0.11, z: -0.11, rx: -0.2, ry: 0 }); sl.userData.noND = true;
    M.pillow = group({ parent: G, x: 1.0, y: 0.55, z: -3.5 }); tbox(0.36, 0.14, 0.3, toon('#c8a0d8'), { parent: M.pillow }); }
  // the bakeshop: "LI'S BAKESHOP" over the old sign
  { const M = H.mv; M.bkSign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.6), new THREE.MeshBasicMaterial({ map: sign("LI'S BAKESHOP", 'ENSAYMADA • TINAPAY', 3.0, 0.6, '#c8323a', '#fff4dc') })); M.bkSign.position.set(0, 2.55, -1.93); H.bakeR.add(M.bkSign); H.texts.push(M.bkSign); }
  // ===================== "Walang Mararating" =====================
  H.mr = {};
  // KAINAN NI NOEL, branch 3 (grand opening, day / night): facade at z -3.2 (x -4.5..4.5) with a glass front (door gap x -0.6..0.6) and a warm dining room behind (z -3.2..-7);
  // the big sign above, the GRAND OPENING tarp, a balloon arch at the door, the ribbon between two stands (z -2.4), the queue rope along z -1.75 (x 1.3..7.5), the queue stands at z -1.25 facing -x.
  // sidewalk z -3.2..0 (flat), the street z 0..8, houses opposite at z 10.5 for reverse shots.
  { const G = group({ parent: root, x: X.open }); const M = H.mr; M.openG = G;
    const asp = T.asphalt(); asp.repeat.set(8, 2); plane(40, 9, toon('#ffffff', asp), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 4.4 });
    const sw = T.tiles(); sw.repeat.set(12, 2); plane(40, 3.3, toon('#ffffff', sw), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -1.6 }); tbox(40, 0.1, 0.12, toon('#b0a898'), { parent: G, y: 0.05, z: 0.05, cast: false });
    const fl = T.wood(); fl.repeat.set(5, 3); plane(9, 3.8, toon('#ffffff', fl), { parent: G, rx: -Math.PI / 2, y: 0.004, z: -5.1 });
    const wl = toon('#ffffff', T.wall('#f2e6cc')), dark = toon('#1f2e52');
    // facade: pillars, top band, low wall, glass, door frame
    for (const x of [-4.3, 4.3]) tbox(0.4, 3.4, 0.4, dark, { parent: G, x, y: 1.7, z: -3.2 });
    tbox(9.0, 1.3, 0.35, toon('#ffffff', T.wall('#24345c')), { parent: G, y: 4.05, z: -3.2, tm: 2 }); tbox(9.0, 0.12, 0.5, toon('#e8c050'), { parent: G, y: 3.38, z: -3.15 });
    for (const [x0, x1] of [[-4.1, -0.6], [0.6, 4.1]]) { tbox(x1 - x0, 0.45, 0.25, dark, { parent: G, x: (x0 + x1) / 2, y: 0.22, z: -3.2 });
      const gp = plane(x1 - x0, 2.85, new THREE.MeshPhongMaterial({ color: '#d8ecf2', transparent: true, opacity: 0.24, shininess: 100, specular: '#ffffff' }), { parent: G, x: (x0 + x1) / 2, y: 1.9, z: -3.18 }); gp.userData.noND = true; gp.castShadow = false; }
    for (const x of [-2.3, -0.62, 0.62, 2.3]) tbox(0.08, 2.9, 0.1, dark, { parent: G, x, y: 1.9, z: -3.18 }); tbox(8.2, 0.08, 0.1, dark, { parent: G, y: 3.3, z: -3.18 });
    // inside: back wall with a menu board + a kitchen door, side walls, ceiling, pendant lamps, four tables with chairs
    tbox(9.0, 3.4, 0.2, wl, { parent: G, y: 1.7, z: -7.1, tm: 2 }); for (const s of [-1, 1]) tbox(0.2, 3.4, 4.0, wl, { parent: G, x: s * 4.45, y: 1.7, z: -5.1, tm: 2 }); tbox(9.0, 0.12, 4.0, toon('#e8dcc8'), { parent: G, y: 3.4, z: -5.1, cast: false });
    tbox(1.0, 2.1, 0.05, toon('#6a4a2a'), { parent: G, x: 2.8, y: 1.05, z: -6.98 }); M.openMenu = plane(2.4, 1.0, new THREE.MeshBasicMaterial({ map: ctex(480, 200, (g, w, h) => { g.fillStyle = '#1f2e2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c050'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#fbf2d8'; g.font = 'bold 26px Arial'; g.textAlign = 'left'; [['Adobo', '85'], ['Sinigang', '95'], ['Kare-kare', '120'], ['Turon combo', '25']].forEach(([a, b], i) => { g.fillText(a, 28, 50 + i * 40); g.fillText('P' + b, 370, 50 + i * 40); }); }) }), { parent: G, x: -1.4, y: 2.2, z: -6.99 }); H.texts.push(M.openMenu);
    for (const [x, z] of [[-3.0, -4.4], [-1.4, -5.6], [1.4, -4.4], [3.2, -5.6]]) { const t = group({ parent: G, x, z }); cyl(0.42, 0.42, 0.04, toon('#8a5a32'), { parent: t, y: 0.74 }); cyl(0.05, 0.08, 0.72, toon('#3a2a1e'), { parent: t, y: 0.36 });
      for (const a of [0, Math.PI]) { const c = group({ parent: t, x: Math.sin(a) * 0.62, z: Math.cos(a) * 0.62, ry: a + Math.PI }); tbox(0.4, 0.05, 0.4, toon('#2a8a4a'), { parent: c, y: 0.45 }); tbox(0.4, 0.45, 0.05, toon('#2a8a4a'), { parent: c, y: 0.7, z: -0.18 }); for (const [a2, b2] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) cyl(0.015, 0.015, 0.45, toon('#2a2a30'), { parent: c, x: a2, y: 0.22, z: b2 }); } }
    for (const x of [-2.4, 0, 2.4]) { cyl(0.005, 0.005, 0.6, toon('#1a1a1a'), { parent: G, x, y: 3.1, z: -5.0, cast: false }); const lm = cone(0.22, 0.2, toon('#e8c050'), { parent: G, x, y: 2.75, z: -5.0, cast: false }); const gl = sph(0.08, unlit('#fff2c4'), { parent: G, x, y: 2.65, z: -5.0, cast: false }); gl.userData.noND = true; }
    M.openL = [bulb(G, -2.0, 3.0, -5.0, H, 1.6, '#ffe2b0', 7), bulb(G, 2.0, 3.0, -5.0, H, 1.6, '#ffe2b0', 7)];
    // the sign, the tarp, the balloon arch, the ribbon, plants, the queue rope
    M.openS = plane(4.4, 0.8, new THREE.MeshBasicMaterial({ map: sign('KAINAN NI NOEL', 'LUTONG BAHAY • BRANCH 3', 4.4, 0.8, '#24345c', '#f2d270') }), { parent: G, y: 4.05, z: -3.0 }); H.texts.push(M.openS);
    M.openT = plane(3.4, 0.5, new THREE.MeshBasicMaterial({ map: sign('GRAND OPENING!', null, 3.4, 0.5, '#d8302a', '#fbf2d8') }), { parent: G, x: -2.35, y: 2.95, z: -3.1 }); H.texts.push(M.openT);
    M.openT2 = plane(3.4, 0.5, new THREE.MeshBasicMaterial({ map: sign('BUKAS NA PO!', null, 3.4, 0.5, '#2a8a4a', '#fbf2d8') }), { parent: G, x: 2.35, y: 2.95, z: -3.1 }); H.texts.push(M.openT2);
    M.arch = group({ parent: G, z: -2.95 }); { const cols = ['#d8302a', '#f2d24a', '#fbfbf6', '#2a6ab0']; for (let k = 0; k <= 22; k++) { const a = Math.PI * k / 22; sph(0.13, toon(cols[k % 4]), { parent: M.arch, x: -1.0 * Math.cos(a), y: 0.15 + 2.55 * Math.sin(a) * 0.98 + (a < 0.3 || a > 2.84 ? 0 : 0), z: 0.02 * (k % 2), cast: false }); } }
    M.ribbon = group({ parent: G, z: -2.4 }); for (const s of [-1, 1]) { cyl(0.025, 0.03, 1.0, toon('#c8a040'), { parent: M.ribbon, x: s * 0.95, y: 0.5 }); cyl(0.12, 0.14, 0.04, toon('#c8a040'), { parent: M.ribbon, x: s * 0.95, y: 0.02 }); }
    tbox(1.9, 0.12, 0.01, toon('#d8202a'), { parent: M.ribbon, y: 0.95, cast: false }); { const bw = group({ parent: M.ribbon, y: 0.95 }); for (const s of [-1, 1]) sph(0.08, toon('#d8202a'), { parent: bw, x: s * 0.07 }).scale.set(1, 0.6, 0.4); }
    for (const x of [-3.6, 3.6]) { const pt = group({ parent: G, x, z: -2.75 }); cyl(0.22, 0.17, 0.4, toon('#c8642a'), { parent: pt, y: 0.2 }); for (let k = 0; k < 6; k++) sph(0.18, toon(k % 2 ? '#3f8a3a' : '#4f9a44'), { parent: pt, x: 0.12 * Math.cos(k), y: 0.55 + (k % 3) * 0.1, z: 0.12 * Math.sin(k) }); }
    M.rope = group({ parent: G }); for (let k = 0; k < 5; k++) { const x = 1.4 + k * 1.5; cyl(0.03, 0.03, 0.9, toon('#c8a040'), { parent: M.rope, x, y: 0.45, z: -1.85 }); cyl(0.14, 0.16, 0.03, toon('#c8a040'), { parent: M.rope, x, y: 0.015, z: -1.85 }); if (k < 4) cyl(0.018, 0.018, 1.5, toon('#b8202a'), { parent: M.rope, x: x + 0.75, y: 0.82, z: -1.85, rz: Math.PI / 2, cast: false }); }
    // street lamps, a parked jeep-like van, the houses opposite
    for (const x of [-6, 6]) { const lp = group({ parent: G, x, z: 0.5 }); cyl(0.05, 0.06, 3.6, toon('#2a2a30'), { parent: lp, y: 1.8 }); bulb(lp, 0.3, 3.6, 0, H, 2.4, '#ffd9a0', 9); }
    for (let k = 0; k < 6; k++) { const b = group({ parent: G, x: -12.5 + k * 5, z: 10.5, ry: Math.PI }); tbox(4.6, 3.4 + (k % 2) * 1.2, 0.3, toon('#ffffff', T.wall(['#c8d8b0', '#e0c8a8', '#b8c8d8', '#e8d0c0', '#d8c8e8', '#c8e0d8'][k])), { parent: b, y: 1.7 + (k % 2) * 0.6, tm: 2 }); windowAt(b, -1.0, 1.6, 0.16, 1.0, 0.8, winDay()); windowAt(b, 1.0, 1.6, 0.16, 1.0, 0.8, winDay()); }
    for (let k = 0; k < 2; k++) { const nb = group({ parent: G, x: (k ? 1 : -1) * 9.0, z: -3.6 }); tbox(4.6, 3.6, 0.3, toon('#ffffff', T.wall(k ? '#e8d8c0' : '#d8e0e8')), { parent: nb, y: 1.8, tm: 2 }); windowAt(nb, 0, 1.7, 0.16, 1.6, 1.0, winDay()); }
    M.openWinN = []; for (const [x0, x1] of [[-4.1, -0.6], [0.6, 4.1]]) { const p = plane(x1 - x0, 2.8, unlit('#ffd890', null, { transparent: true, opacity: 0.0 }), { parent: G, x: (x0 + x1) / 2, y: 1.9, z: -3.19 }); p.userData.noND = true; M.openWinN.push(p); }
  }
  // the school gate: Noel's turon + palamig stall (table centre (-6.0, 1.6), top 0.8; he stands behind at z 0.85 facing +z; buyers at z 2.3)
  { const G = group({ parent: root, x: X.gate - 6.0, z: 1.6 }); const M = H.mr; M.stall = G;
    tbox(1.5, 0.04, 0.62, toon('#f6f2e4'), { parent: G, y: 0.8 }); for (const [a, b] of [[-0.68, -0.26], [0.68, -0.26], [-0.68, 0.26], [0.68, 0.26]]) cyl(0.022, 0.022, 0.78, toon('#7a5a3a'), { parent: G, x: a, y: 0.39, z: b });
    tbox(1.5, 0.5, 0.02, toon('#2a8a4a'), { parent: G, y: 0.55, z: 0.31 });
    const tray = group({ parent: G, x: -0.35, y: 0.82 }); tbox(0.55, 0.03, 0.36, toon('#c8ccd2'), { parent: tray }); for (let i = 0; i < 10; i++) { const t2 = cyl(0.03, 0.03, 0.2, toon(i % 3 ? '#c8862a' : '#b8701e'), { parent: tray, x: -0.2 + (i % 5) * 0.1, y: 0.04 + Math.floor(i / 5) * 0.05, z: -0.06 + Math.floor(i / 5) * 0.1, rz: Math.PI / 2, cast: false }); }
    M.turonT = tray; const jar = group({ parent: G, x: 0.4, y: 0.82 }); cyl(0.14, 0.13, 0.36, new THREE.MeshPhongMaterial({ color: '#d8a060', transparent: true, opacity: 0.7, shininess: 90 }), { parent: jar, y: 0.18 }); cyl(0.145, 0.145, 0.03, toon('#2a6ab0'), { parent: jar, y: 0.37 });
    for (let i = 0; i < 5; i++) cyl(0.03, 0.028, 0.11, new THREE.MeshPhongMaterial({ color: '#e8b870', transparent: true, opacity: 0.8 }), { parent: G, x: 0.08 + i * 0.07, y: 0.87, z: 0.18, cast: false });
    const um = group({ parent: G, x: -0.85, z: -0.45 }); cyl(0.02, 0.02, 2.3, toon('#e8e4d8'), { parent: um, y: 1.15 }); { const c = cone(1.25, 0.45, toon('#d8402a', null, { side: THREE.DoubleSide }), { parent: um, y: 2.3, seg: 8, open: true }); }
    M.stallS = plane(1.4, 0.36, new THREE.MeshBasicMaterial({ map: sign('TURON + PALAMIG', 'COMBO P20', 1.4, 0.36, '#fbf2d8', '#2a8a4a') }), { parent: G, y: 0.55, z: 0.33 }); H.texts.push(M.stallS);
    M.ledger = group({ parent: G, x: 0.0, y: 0.82, z: -0.1 }); tbox(0.2, 0.012, 0.26, toon('#2a5aa0'), { parent: M.ledger }); tbox(0.19, 0.008, 0.25, toon('#f6f2e4'), { parent: M.ledger, y: 0.01 });
  }
  // the karinderya becomes Noel's: the new sign, the flood (water, floating things), the mess after, the reopening bunting
  { const M = H.mr, R = H.karinR;
    M.karinS = plane(3.2, 0.5, new THREE.MeshBasicMaterial({ map: sign('KARINDERYA NI NOEL', 'ULAM • TURON • PALAMIG', 3.2, 0.5, '#2a8a4a', '#fbf2d8') }), { parent: R, y: 2.25, z: -2.4 }); H.texts.push(M.karinS);
    M.flood = group({ parent: R }); { const wt = new THREE.MeshPhongMaterial({ color: '#5a5a40', transparent: true, opacity: 0.82, shininess: 110, specular: '#a8b0a0' }); const w = plane(18, 12, wt, { parent: M.flood, rx: -Math.PI / 2, y: 0.32, z: 2.5 }); w.userData.noND = true;
      M.ripples = []; for (let k = 0; k < 8; k++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 24), new THREE.MeshBasicMaterial({ color: '#c8d0c0', transparent: true, opacity: 0.5 })); r.rotation.x = -Math.PI / 2; r.position.set(-2.4 + (k % 4) * 1.6, 0.33, -0.8 + Math.floor(k / 4) * 2.2); r.userData.noND = true; M.flood.add(r); M.ripples.push(r); }
      M.floaters = []; for (const [x, z, c, s] of [[-2.2, 1.6, '#3a7ad0', 0.24], [0.4, 1.9, '#f2c230', 0.18], [2.1, 1.3, '#e8e4d8', 0.3], [-0.8, -0.3, '#d8402a', 0.2]]) { const fo = tbox(s, 0.05, s * 0.6, toon(c), { parent: M.flood, x, y: 0.34, z, cast: false }); M.floaters.push(fo); } }
    M.mess = group({ parent: R }); { const mud = plane(5.6, 4.4, new THREE.MeshBasicMaterial({ color: '#6a5a40', transparent: true, opacity: 0.45 }), { parent: M.mess, rx: -Math.PI / 2, y: 0.006, z: 0.1 }); mud.userData.noND = true;
      const ch = group({ parent: M.mess, x: 2.3, z: 1.8, rz: 1.5 }); tbox(0.4, 0.04, 0.4, toon('#e8e4d8'), { parent: ch, y: 0.22 }); for (let i = 0; i < 6; i++) { const pl = cyl(0.1, 0.08, 0.015, toon('#f4f4f0'), { parent: M.mess, x: -2.5 + i * 0.5, y: 0.01, z: 1.95 + (i % 2) * 0.2, cast: false }); }
      for (let i = 0; i < 4; i++) tbox(0.5, 0.02, 0.35, toon(['#c8a060', '#8a6a4a', '#e8dcc0', '#6a5a4a'][i]), { parent: M.mess, x: -1.6 + i * 1.1, y: 0.012, z: -0.5 + (i % 2) * 0.4, ry: i * 0.7, cast: false }); }
    M.bunt = group({ parent: R }); { const cols = ['#d8302a', '#f2d24a', '#2a8a4a', '#2a6ab0']; for (let k = 0; k < 16; k++) { const tri = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 3), unlit(cols[k % 4])); tri.rotation.x = Math.PI; tri.position.set(-2.8 + k * 0.37, 2.45 - 0.08 * Math.sin(k * Math.PI / 15), 2.45); tri.userData.noND = true; M.bunt.add(tri); } }
  }
  // the kanto inuman (plastic table + stools in front of the shuttered store, centre (1.3, -2.2)), the barangay bench (-8.6, -2.6, faces +z), the site bench (0.8, 0.9, faces +z)
  { const M = H.mr; M.inum = group({ parent: root, x: X.kanto + 1.3, z: -2.2 }); const I = M.inum; const pm = toon('#e8e4d8');
    cyl(0.42, 0.42, 0.03, pm, { parent: I, y: 0.7 }); cyl(0.05, 0.12, 0.68, pm, { parent: I, y: 0.34 });
    for (const [x, z] of [[-0.65, 0], [0.65, 0], [0, -0.58]]) { const st = group({ parent: I, x, z }); cyl(0.17, 0.15, 0.04, toon('#c8302a'), { parent: st, y: 0.43 }); cyl(0.14, 0.17, 0.41, toon('#c8302a', null, { side: THREE.DoubleSide }), { parent: st, y: 0.2, open: true }); }
    M.inumB = group({ parent: I, y: 0.72 }); for (let k = 0; k < 6; k++) { const b = group({ parent: M.inumB, x: -0.22 + (k % 3) * 0.2, z: -0.12 + Math.floor(k / 3) * 0.2 }); cyl(0.032, 0.035, 0.2, new THREE.MeshPhongMaterial({ color: k % 2 ? '#3a6a2a' : '#5a3a14', transparent: true, opacity: 0.88, shininess: 90 }), { parent: b, y: 0.1 }); cyl(0.012, 0.025, 0.07, new THREE.MeshPhongMaterial({ color: '#5a3a14', transparent: true, opacity: 0.88 }), { parent: b, y: 0.24 }); }
    { const pl = cyl(0.12, 0.1, 0.02, toon('#fbfbf8'), { parent: M.inumB, x: 0.2, z: 0.18 }); for (let k = 0; k < 6; k++) sph(0.025, toon('#c8862a'), { parent: M.inumB, x: 0.2 + 0.05 * Math.cos(k), y: 0.025, z: 0.18 + 0.05 * Math.sin(k) }); }
    M.brgyB = group({ parent: root, x: X.kanto - 8.6, z: -2.6 }); tbox(1.4, 0.06, 0.42, toon('#ffffff', T.wood()), { parent: M.brgyB, y: 0.44 }); for (const sx of [-0.6, 0.6]) tbox(0.06, 0.44, 0.38, toon('#3a3a3a'), { parent: M.brgyB, x: sx, y: 0.22 });
    M.siteB = group({ parent: root, x: X.site + 0.8, z: 0.9 }); for (const sx of [-0.6, 0.6]) tbox(0.4, 0.4, 0.2, toon('#9a9a94'), { parent: M.siteB, x: sx, y: 0.2, ry: Math.PI / 2 }); tbox(1.7, 0.05, 0.3, toon('#ffffff', T.wood()), { parent: M.siteB, y: 0.425 }); }

  // ===================== "Pasalubong ni Nanay" (dressing of the bahay set + the reception hall) =====================
  // rice sack in the back-left corner (-2.85, -4.35); the porch bench (x -1.9, z 0.42, seat 0.44; sitters at x -2.5 / -1.3 facing +z); the sampayan (posts x 0.9 / 3.3, z 2.25);
  // the batya + stool on the porch (basin (1.6, 1.35), stool (1.6, 0.8)); T1 dressings: the opened pasalubong, the birthday plate + note, the Sunday pansit + Nanay's plate.
  { const P = H.pk, G = P.door.parent; H.ps = {}; const S = H.ps;
    const pansit = (parent, r = 0.11) => { const g = group({ parent }); const m = sph(r, toon('#d8a850'), { parent: g, y: 0.0, cast: false }); m.scale.set(1, 0.35, 1);
      for (let k = 0; k < 10; k++) { const a = k * 2.2, rr2 = r * (0.2 + (k % 3) * 0.25); sph(r * 0.12, toon(['#e8702a', '#4a9a3a', '#8a4a2a'][k % 3]), { parent: g, x: rr2 * Math.cos(a), y: r * 0.3, z: rr2 * Math.sin(a), cast: false }); }
      for (let k = 0; k < 6; k++) { const c = cyl(0.004, 0.004, r * 1.4, toon('#e8c070'), { parent: g, y: r * 0.25, cast: false }); c.rotation.z = Math.PI / 2; c.rotation.y = k * 0.5; } return g; };
    S.pansit = pansit;
    S.sack = group({ parent: G, x: 1.4, z: -3.5 }); { const m = toon('#e8dcc0'); const b = cyl(0.26, 0.24, 0.62, m, { parent: S.sack, y: 0.31 }); cyl(0.12, 0.2, 0.12, m, { parent: S.sack, y: 0.68 }); tbox(0.4, 0.12, 0.02, toon('#c83a2a'), { parent: S.sack, y: 0.36, z: 0.25 }); tbox(0.3, 0.05, 0.02, toon('#2a5aa0'), { parent: S.sack, y: 0.48, z: 0.25 });
      S.sackPolo = group({ parent: S.sack, y: 0.74 }); tbox(0.18, 0.08, 0.12, toon('#fbfbf8'), { parent: S.sackPolo, rz: 0.4 }); tbox(0.08, 0.03, 0.1, toon('#ececE6'), { parent: S.sackPolo, x: 0.05, y: 0.05, rz: 0.4 }); }
    S.bench = group({ parent: G, x: -1.9, z: 0.42 }); { const wd = toon('#ffffff', T.wood()); tbox(1.7, 0.05, 0.4, wd, { parent: S.bench, y: 0.44 }); for (const sx of [-0.75, 0.75]) tbox(0.06, 0.44, 0.36, toon('#5a3a1e'), { parent: S.bench, x: sx, y: 0.22 }); tbox(1.7, 0.3, 0.04, wd, { parent: S.bench, y: 0.72, z: -0.19 }); }
    S.line = group({ parent: G, z: 2.25 }); { for (const x of [0.9, 3.3]) cyl(0.03, 0.035, 1.9, toon('#6a4a2a'), { parent: S.line, x, y: 0.95 }); const ln = cyl(0.005, 0.005, 2.4, toon('#e8e4d8'), { parent: S.line, x: 2.1, y: 1.82, cast: false }); ln.rotation.z = Math.PI / 2;
      for (const [x, c, w2, h2] of [[1.2, '#e87a4a', 0.32, 0.4], [1.55, '#3a6aa8', 0.28, 0.5], [2.7, '#f2c84a', 0.3, 0.36], [3.05, '#7a9a5a', 0.26, 0.42]]) { const k = tbox(w2, h2, 0.01, toon(c), { parent: S.line, x, y: 1.82 - h2 / 2, cast: false }); k.userData.noND = true; }
      S.polo = group({ parent: S.line, x: 2.1, y: 1.82 }); { const wm = toon('#fbfbf8'); tbox(0.42, 0.56, 0.012, wm, { parent: S.polo, y: -0.3 }); for (const sx of [-1, 1]) tbox(0.16, 0.2, 0.012, wm, { parent: S.polo, x: sx * 0.27, y: -0.12, rz: sx * 0.5 }); tbox(0.16, 0.05, 0.014, toon('#ececE6'), { parent: S.polo, y: -0.04 }); for (const y of [-0.14, -0.26, -0.38]) sph(0.008, toon('#c8c8c2'), { parent: S.polo, y, z: 0.008, cast: false });
        for (const sx of [-0.12, 0.12]) tbox(0.02, 0.04, 0.02, toon('#6a8ac8'), { parent: S.polo, x: sx, y: 0.0 }); } }
    S.batya = group({ parent: G, x: 1.6, z: 1.35 }); { cyl(0.36, 0.3, 0.22, toon('#3a8ad0'), { parent: S.batya, y: 0.11 }); cyl(0.33, 0.33, 0.01, new THREE.MeshPhongMaterial({ color: '#d8eef4', transparent: true, opacity: 0.75 }), { parent: S.batya, y: 0.2, cast: false });
      for (const [x, z, c] of [[-0.1, 0.05, '#fbfbf6'], [0.12, -0.08, '#e87a9a'], [0.02, 0.15, '#f2c84a']]) sph(0.09, toon(c), { parent: S.batya, x, y: 0.2, z, cast: false }).scale.set(1.3, 0.4, 1);
      S.stool = group({ parent: G, x: 1.6, z: 0.78 }); tbox(0.34, 0.04, 0.3, toon('#c8302a'), { parent: S.stool, y: 0.26 }); for (const [a, b] of [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]]) cyl(0.015, 0.015, 0.26, toon('#a82020'), { parent: S.stool, x: a, z: b, y: 0.13, cast: false }); }
    // T1 dressings (top y 0.76)
    S.feed = group({ parent: G, x: -1.25, y: 0.77, z: -2.7 }); { const lf = tbox(0.36, 0.006, 0.3, toon('#4a9a3a'), { parent: S.feed, cast: false }); const p = pansit(S.feed, 0.09); p.position.set(-0.05, 0.02, 0.03);
      tbox(0.08, 0.04, 0.07, toon('#f2c84a'), { parent: S.feed, x: 0.1, y: 0.024, z: -0.06 }); tbox(0.082, 0.012, 0.072, toon('#8a4a1a'), { parent: S.feed, x: 0.1, y: 0.05, z: -0.06 });
      const pl = tbox(0.3, 0.004, 0.24, new THREE.MeshPhongMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.4 }), { parent: S.feed, x: 0.25, y: 0.005, z: 0.05, cast: false }); pl.userData.noND = true; cyl(0.006, 0.006, 0.14, toon('#d8d8d2'), { parent: S.feed, x: -0.12, y: 0.01, z: -0.1, rz: Math.PI / 2 }); }
    S.bday = group({ parent: G, x: -1.2, y: 0.77, z: -2.7 }); { cyl(0.11, 0.08, 0.02, toon('#f4f4f0'), { parent: S.bday }); const rice = sph(0.07, toon('#fbfbf4'), { parent: S.bday, y: 0.02 }); rice.scale.set(1, 0.6, 1);
      for (const sx of [-1, 1]) { const e = sph(0.03, toon('#c8302a'), { parent: S.bday, x: sx * 0.06, y: 0.03, z: 0.05 }); e.scale.set(1, 0.8, 1.25); sph(0.018, toon('#f2a030'), { parent: S.bday, x: sx * 0.06, y: 0.045, z: 0.05, cast: false }); }
      cyl(0.008, 0.008, 0.09, toon('#f8e8f0'), { parent: S.bday, y: 0.1 }); S.bdayFlame = sph(0.012, unlit('#ffcf5a'), { parent: S.bday, y: 0.155, cast: false }); S.bdayFlame.userData.noND = true; S.bdayFlame.scale.set(1, 1.6, 1);
      const note = tbox(0.16, 0.003, 0.11, toon('#fbf3d6'), { parent: S.bday, x: 0.28, y: 0.003, z: 0.12, ry: -0.3 }); for (let k = 0; k < 3; k++) tbox(0.12, 0.002, 0.006, toon('#5a5aa0'), { parent: S.bday, x: 0.28, y: 0.006, z: 0.09 + k * 0.025, ry: -0.3 }); }
    S.sun = group({ parent: G, y: 0.77 }); { const b = group({ parent: S.sun, x: -0.4, z: -2.7 }); cyl(0.26, 0.24, 0.05, toon('#c8a060'), { parent: b, y: 0.025 }); tbox(0.4, 0.006, 0.4, toon('#4a9a3a'), { parent: b, y: 0.052, ry: 0.78, cast: false }); const p = pansit(b, 0.19); p.position.y = 0.07;
      for (const [x, z] of [[-1.15, -3.08], [-0.35, -3.08], [-1.5, -2.7]]) cyl(0.1, 0.075, 0.02, toon('#f4f4f0'), { parent: S.sun, x, z, y: 0.01 });
      S.nanayPlate = group({ parent: S.sun, x: 0.45, z: -2.62 }); cyl(0.1, 0.075, 0.02, toon('#f4f4f0'), { parent: S.nanayPlate, y: 0.01 }); const p2 = pansit(S.nanayPlate, 0.07); p2.position.y = 0.03; cyl(0.005, 0.005, 0.15, toon('#c8ccd2'), { parent: S.nanayPlate, x: 0.1, y: 0.02, rx: Math.PI / 2 });
      cyl(0.035, 0.035, 0.09, new THREE.MeshPhongMaterial({ color: '#d8eef4', transparent: true, opacity: 0.6 }), { parent: S.nanayPlate, x: -0.13, y: 0.045, z: -0.08 }).userData.noND = true;
      photo(S.sun, 0.45, 0.13, -2.92, (g, w, h) => { g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a7ab0'; g.fillRect(40, 130, 80, 70); g.fillStyle = '#b07a52'; g.beginPath(); g.arc(80, 95, 36, 0, 7); g.fill(); g.fillStyle = '#9a9496'; g.beginPath(); g.arc(80, 82, 37, Math.PI, 0); g.fill(); g.fillStyle = '#2a1a14'; for (const dx of [-12, 12]) { g.beginPath(); g.arc(80 + dx, 98, 4, 0, 7); g.fill(); } g.strokeStyle = '#2a1a14'; g.lineWidth = 3; g.beginPath(); g.arc(80, 106, 12, 0.3, Math.PI - 0.3); g.stroke(); g.strokeStyle = '#6a4a2a'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); }, 0.16, 0.2); }
    for (const k of ['sackPolo', 'feed', 'bday', 'sun', 'polo', 'batya', 'stool', 'line', 'bench']) S[k].visible = false;
    // the reception hall during a client's wedding: the banner for the couple (replaces the old one while ps.hall)
    S.hallBan = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.75), new THREE.MeshBasicMaterial({ map: sign('MALIGAYANG KASAL!', null, 3.6, 0.75, '#fbf6ec', '#b0805a'), fog: false })); S.hallBan.position.set(X.recep, 4.0, -6.29); root.add(S.hallBan); H.texts.push(S.hallBan); S.hallBan.userData.gate = false;
  }
  // ================= "BINIGAY KO ANG LAHAT" =================
  // IHAWAN (kanto, fronts face +z): Tatay's barbecue stall at x 0: the grill (centre z -0.85, top 0.8, 1.3 x 0.36), Leo stands behind it at z -1.5 facing +z,
  // buyers stand at z -0.15 facing -z; the side table with the sawsawan jars at (1.3, -0.95) top 0.76; two stools + a low table at x -1.9 (seat 0.45);
  // the tarp roof on four poles (x +-1.35, z -2.0 / -0.35), the sign at the front edge (y 2.35, z -0.33); sidewalk z -3.4..-0.1, road z -0.1..8;
  // the back row of houses at z -3.6, the opposite row at z 7.6 (reverse shots). Tatay's motor parks at about (-3.1, -1.5) via w.motor.
  { const G = group({ parent: root, x: X.ihaw }); const B = H.bg = {}; B.ihawG = G;
    const asp = T.asphalt(); asp.repeat.set(8, 2); plane(40, 9, toon('#ffffff', asp), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 4.4 });
    const sw = T.tiles(); sw.repeat.set(12, 2); plane(40, 3.5, toon('#ffffff', sw), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -1.85 }); tbox(40, 0.1, 0.12, toon('#b0a898'), { parent: G, y: 0.05, z: -0.08, cast: false });
    const hc = ['#e8d0b0', '#c8d8b8', '#d8c8e0', '#f0d8a8', '#b8d0d8', '#e8c8b8'];
    for (let k = 0; k < 6; k++) { const hx = -12.5 + k * 5; const hs = group({ parent: G, x: hx, z: -3.75 }); tbox(4.7, 3.2 + (k % 2) * 0.8, 0.3, toon('#ffffff', T.wall(hc[k])), { parent: hs, y: 1.6 + (k % 2) * 0.4, tm: 2 });
      tbox(5.0, 0.12, 1.0, toon(k % 2 ? '#7a4a3a' : '#5a6a7a'), { parent: hs, y: 3.25 + (k % 2) * 0.8, z: 0.4, rx: 0.12 });
      const wn = windowAt(hs, -1.1, 1.65, 0.16, 1.1, 0.85, winDay()); B.wins = B.wins || []; B.wins.push(wn.children[0]); tbox(0.9, 2.0, 0.06, toon(k % 2 ? '#6a4a2a' : '#3a5a6a'), { parent: hs, x: 1.1, y: 1.0, z: 0.16 }); }
    for (let k = 0; k < 6; k++) { const hs = group({ parent: G, x: -12.5 + k * 5, z: 7.8, ry: Math.PI }); tbox(4.7, 3.4, 0.3, toon('#ffffff', T.wall(hc[(k + 3) % 6])), { parent: hs, y: 1.7, tm: 2 }); windowAt(hs, 0, 1.7, 0.16, 1.4, 0.9, winDay()); }
    for (const x of [-7, 7]) { const lp = group({ parent: G, x, z: -0.4 }); cyl(0.05, 0.06, 3.6, toon('#2a2a30'), { parent: lp, y: 1.8 }); tbox(0.6, 0.06, 0.12, toon('#2a2a30'), { parent: lp, x: 0.3, y: 3.6 }); B.lampP = B.lampP || []; B.lampP.push(bulb(lp, 0.55, 3.5, 0, H, 0, '#ffd9a0', 9)); }
    // the stall
    const S = group({ parent: G }); B.stall = S;
    for (const [x, z] of [[-1.35, -2.0], [1.35, -2.0], [-1.35, -0.35], [1.35, -0.35]]) cyl(0.035, 0.035, 2.35, toon('#c8c4bc'), { parent: S, x, y: 1.175, z });
    const tarp = ctex(256, 128, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#fbf6ec' : '#c8302a'; g.fillRect(x, 0, 32, h); } });
    tbox(2.9, 0.04, 1.95, toon('#ffffff', tarp), { parent: S, y: 2.38, z: -1.17, rx: -0.06, cast: true });
    for (let k = 0; k < 9; k++) tbox(0.32, 0.14, 0.02, toon(k % 2 ? '#fbf6ec' : '#c8302a'), { parent: S, x: -1.28 + k * 0.32, y: 2.26, z: -0.2, cast: false });
    B.sign = plane(2.6, 0.5, new THREE.MeshBasicMaterial({ map: sign('IHAWAN NI TATAY', 'BBQ • ISAW • BETAMAX', 2.6, 0.5, '#1f3a2a', '#f2d270') }), { parent: S, y: 2.62, z: -0.3 }); H.texts.push(B.sign);
    tbox(2.7, 0.56, 0.05, toon('#1f3a2a'), { parent: S, y: 2.62, z: -0.33 });
    // the grill: legs, the trough, the glowing coals, the grate, the sticks
    const gr = group({ parent: S, z: -0.85 }); B.grill = gr;
    for (const [a, b] of [[-0.6, -0.14], [0.6, -0.14], [-0.6, 0.14], [0.6, 0.14]]) cyl(0.02, 0.02, 0.62, toon('#3a3a3e'), { parent: gr, x: a, y: 0.31, z: b });
    tbox(1.32, 0.16, 0.38, toon('#4a4a50'), { parent: gr, y: 0.7 }); tbox(1.24, 0.02, 0.3, toon('#1a1414'), { parent: gr, y: 0.775, cast: false });
    B.coals = []; for (let k = 0; k < 26; k++) { const c = sph(0.035, unlit(k % 3 ? '#ff6a1a' : '#ffb040'), { parent: gr, x: -0.56 + (k % 13) * 0.093, y: 0.79, z: k < 13 ? -0.07 : 0.07, cast: false }); c.userData.noND = true; B.coals.push(c); }
    for (let k = 0; k < 12; k++) cyl(0.004, 0.004, 0.36, toon('#9a9a9e'), { parent: gr, x: -0.6 + k * 0.11, y: 0.82, rx: Math.PI / 2, cast: false });
    B.sticks = group({ parent: gr, y: 0.84 }); for (let k = 0; k < 9; k++) { const st = group({ parent: B.sticks, x: -0.52 + k * 0.13, rx: Math.PI / 2 }); cyl(0.005, 0.005, 0.44, toon('#d8c090'), { parent: st, cast: false });
      for (let j = 0; j < 4; j++) tbox(0.05, 0.045, 0.035, toon(k % 4 === 3 ? '#5a2a20' : (j % 2 ? '#8a3a22' : '#a0482a')), { parent: st, y: -0.08 + j * 0.055, cast: false }); }
    B.glow = new THREE.PointLight('#ff8a3a', 0, 4, 1.6); B.glow.position.set(0, 1.0, -0.85); S.add(B.glow); B.glow.userData.base = 0; H.lights.push(B.glow);
    B.smoke = group({ parent: S, z: -0.85 }); for (let k = 0; k < 10; k++) { const m = sph(0.12, new THREE.MeshBasicMaterial({ color: '#d8d4d0', transparent: true, opacity: 0.4, depthWrite: false }), { parent: B.smoke, cast: false }); m.userData.noND = true; }
    // the side table with the sawsawan jars and the raw sticks; the pamaypay
    const st = group({ parent: S, x: 1.3, z: -0.95 }); tbox(0.62, 0.04, 0.46, toon('#e8e4d8'), { parent: st, y: 0.76 }); for (const [a, b] of [[-0.27, -0.19], [0.27, -0.19], [-0.27, 0.19], [0.27, 0.19]]) cyl(0.018, 0.018, 0.74, toon('#7a5a3a'), { parent: st, x: a, y: 0.37, z: b });
    for (let k = 0; k < 3; k++) { const j = group({ parent: st, x: -0.18 + k * 0.17, y: 0.78, z: 0.08 }); cyl(0.06, 0.055, 0.15, new THREE.MeshPhongMaterial({ color: ['#7a3a1e', '#c8862a', '#5a2a1a'][k], transparent: true, opacity: 0.8, shininess: 90 }), { parent: j, y: 0.075 }); cyl(0.062, 0.062, 0.02, toon('#c8302a'), { parent: j, y: 0.16 }); }
    const tr = group({ parent: st, x: 0.0, y: 0.78, z: -0.12 }); tbox(0.5, 0.02, 0.18, toon('#c8ccd2'), { parent: tr }); for (let k = 0; k < 7; k++) { cyl(0.004, 0.004, 0.16, toon('#d8c090'), { parent: tr, x: -0.21 + k * 0.07, y: 0.03, rx: Math.PI / 2, cast: false }); tbox(0.04, 0.03, 0.08, toon('#d86a5a'), { parent: tr, x: -0.21 + k * 0.07, y: 0.03, cast: false }); }
    B.jarT = group({ parent: st, x: 0.22, y: 0.78, z: -0.13 }); cyl(0.075, 0.07, 0.2, new THREE.MeshPhongMaterial({ color: '#8a4a22', transparent: true, opacity: 0.85, shininess: 90 }), { parent: B.jarT, y: 0.1 }); cyl(0.078, 0.078, 0.03, toon('#e8c050'), { parent: B.jarT, y: 0.215 });
    // the stools and the low eating table for buyers
    const lt = group({ parent: S, x: -2.0, z: -0.95 }); tbox(0.7, 0.04, 0.5, toon('#2a8a4a'), { parent: lt, y: 0.6 }); for (const [a, b] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) cyl(0.018, 0.018, 0.58, toon('#2a8a4a'), { parent: lt, x: a, y: 0.29, z: b });
    B.plateT = group({ parent: lt, y: 0.62 }); cyl(0.1, 0.08, 0.015, toon('#fbfbf8'), { parent: B.plateT }); for (let k = 0; k < 3; k++) { cyl(0.004, 0.004, 0.2, toon('#d8c090'), { parent: B.plateT, x: -0.04 + k * 0.04, y: 0.02, rx: Math.PI / 2, ry: 0.2 }); }
    const stool = (x, z) => { const s = group({ parent: S, x, z }); cyl(0.16, 0.16, 0.04, toon('#d8302a'), { parent: s, y: 0.43 }); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.78; cyl(0.015, 0.02, 0.43, toon('#c8282a'), { parent: s, x: Math.cos(a) * 0.12, y: 0.215, z: Math.sin(a) * 0.12, rz: Math.cos(a) * 0.12, rx: -Math.sin(a) * 0.12 }); } return s; };
    B.stools = [stool(-2.0, -0.3), stool(-2.6, -1.0)];
    // the bulb under the tarp
    B.bulb = bulb(S, 0.3, 2.15, -1.3, H, 0, '#ffd8a0', 6);
    // rain puddles (for the umbrella memory)
    B.puddles = group({ parent: G }); for (const [x, z, r] of [[-1.0, 1.2, 0.6], [1.6, 2.4, 0.8], [-2.8, 3.0, 0.5]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshPhongMaterial({ color: '#5a6a80', transparent: true, opacity: 0.5, shininess: 120 })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.004, z); p.userData.noND = true; B.puddles.add(p); }
  }
  // HOTEL KITCHEN (Manila): white tiles, the long steel line at the back (z -1.9, top 0.92) with the range + pots, the pass shelf with heat lamps,
  // the steel prep table in the middle (centre (0, -0.35), top 0.9, 2.0 x 0.7); Chef Reyes stands at (-0.45, 0.3) and Leo at (0.55, 0.3) for the interview.
  { const tl = ctex(256, 256, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8dcd8'; g.lineWidth = 3; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const R = room(root, X.hotelK, 6.4, 5, 3.0, tl, T.checker(), [8, 6]); const B = H.bg; B.kitR = R; const steel = toon('#c8ccd2'), dsteel = toon('#9aa0a8');
    const line = group({ parent: R, z: -2.05 }); tbox(6.0, 0.9, 0.7, steel, { parent: line, y: 0.45 }); tbox(6.04, 0.03, 0.74, toon('#e0e4e8'), { parent: line, y: 0.915 });
    for (let k = 0; k < 4; k++) { const bx = -1.8 + k * 1.2; for (const s of [-0.22, 0.22]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 18), toon('#2a2a2e')); r.rotation.x = Math.PI / 2; r.position.set(bx + s, 0.94, 0.05); line.add(r); }
      const pot = group({ parent: line, x: bx + (k % 2 ? 0.22 : -0.22), y: 0.94, z: 0.05 }); cyl(0.14, 0.12, 0.2, toon(k % 2 ? '#b8bec4' : '#8a9098'), { parent: pot, y: 0.1 }); cyl(0.145, 0.145, 0.02, toon('#6a7078'), { parent: pot, y: 0.2 }); }
    tbox(6.0, 0.6, 0.9, dsteel, { parent: R, y: 2.55, z: -2.05 }); B.kitSteam = group({ parent: line, y: 1.2 }); for (let k = 0; k < 8; k++) { const m = sph(0.1, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false }), { parent: B.kitSteam, x: -1.8 + (k % 4) * 1.2, cast: false }); m.userData.noND = true; }
    const pt = group({ parent: R, z: -0.35 }); tbox(2.0, 0.04, 0.7, toon('#e0e4e8'), { parent: pt, y: 0.9 }); for (const [a, b] of [[-0.95, -0.3], [0.95, -0.3], [-0.95, 0.3], [0.95, 0.3]]) cyl(0.025, 0.025, 0.88, steel, { parent: pt, x: a, y: 0.44, z: b }); tbox(1.9, 0.03, 0.6, steel, { parent: pt, y: 0.25 });
    for (let k = 0; k < 4; k++) { const b = group({ parent: pt, x: -0.7 + k * 0.45, y: 0.92, z: -0.1 }); cyl(0.12, 0.08, 0.08, toon('#fbfbf8'), { parent: b, y: 0.04 }); sph(0.07, toon(['#c8502a', '#4a7a3a', '#e8c050', '#8a3a22'][k]), { parent: b, y: 0.07 }).scale.set(1, 0.45, 1); }
    tbox(0.5, 0.03, 0.32, toon('#d8b080'), { parent: pt, x: 0.55, y: 0.93, z: 0.15 });
    B.kitJar = group({ parent: pt, x: 0.1, y: 0.92, z: 0.18 }); cyl(0.075, 0.07, 0.2, new THREE.MeshPhongMaterial({ color: '#8a4a22', transparent: true, opacity: 0.85, shininess: 90 }), { parent: B.kitJar, y: 0.1 }); cyl(0.078, 0.078, 0.03, toon('#e8c050'), { parent: B.kitJar, y: 0.215 });
    for (const s of [-1, 1]) { const sh = group({ parent: R, x: s * 3.05, z: 0.2 }); tbox(0.3, 0.04, 2.4, steel, { parent: sh, y: 1.5 }); tbox(0.3, 0.04, 2.4, steel, { parent: sh, y: 1.1 }); for (let k = 0; k < 5; k++) cyl(0.09, 0.09, 0.15, toon(['#b8bec4', '#e8e4dc', '#c8a060'][k % 3]), { parent: sh, y: 1.6, z: -0.9 + k * 0.45 }); }
    B.kitS = plane(2.6, 0.45, new THREE.MeshBasicMaterial({ map: sign('GRAND BAYVIEW HOTEL', 'MAIN KITCHEN', 2.6, 0.45, '#24345c', '#f2d270') }), { parent: R, y: 2.0, z: -2.42 }); H.texts.push(B.kitS);
    for (const x of [-1.8, 0, 1.8]) bulb(R, x, 2.85, 0.3, H, 1.9, '#fff6e8', 7);
  }
  // the oath-taking banner (hall), the garden sign behind the hall, the restaurant's sign + the grill station at its front (X.open)
  { const B = H.bg;
    B.oathBan = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 1.3), new THREE.MeshBasicMaterial({ map: sign('OATH-TAKING NG MGA BAGONG GURO', 'LICENSURE EXAMINATION FOR TEACHERS', 7.0, 1.3, '#f4ecd8', '#1f3a6a'), fog: false }));
    B.oathBan.position.set(X.hall, 4.3, -8.27); root.add(B.oathBan); H.texts.push(B.oathBan);
    B.gardS = plane(3.0, 0.5, new THREE.MeshBasicMaterial({ map: sign('BULWAGANG PANLALAWIGAN', 'OATH-TAKING • LET', 3.0, 0.5, '#fbf6ec', '#1f3a6a') }), { parent: H.gardenRG, y: 3.25, z: -3.92 }); H.texts.push(B.gardS);
    const G = H.mr.openG;
    B.restoS = plane(4.4, 0.8, new THREE.MeshBasicMaterial({ map: sign('IHAW NI TATAY', 'RESTAWRAN • BBQ AT SAWSAWAN', 4.4, 0.8, '#1f3a2a', '#f2d270') }), { parent: G, y: 4.05, z: -2.99 }); H.texts.push(B.restoS);
    const gs = group({ parent: G, x: -2.7, z: -2.45 }); B.rGrill = gs; for (const [a, b] of [[-0.55, -0.14], [0.55, -0.14], [-0.55, 0.14], [0.55, 0.14]]) cyl(0.02, 0.02, 0.62, toon('#3a3a3e'), { parent: gs, x: a, y: 0.31, z: b });
    tbox(1.2, 0.16, 0.36, toon('#2a2a30'), { parent: gs, y: 0.7 }); B.rCoals = []; for (let k = 0; k < 22; k++) { const c = sph(0.033, unlit(k % 3 ? '#ff6a1a' : '#ffb040'), { parent: gs, x: -0.5 + (k % 11) * 0.1, y: 0.79, z: k < 11 ? -0.07 : 0.07, cast: false }); c.userData.noND = true; B.rCoals.push(c); }
    for (let k = 0; k < 8; k++) { const st = group({ parent: gs, x: -0.45 + k * 0.13, y: 0.84, rx: Math.PI / 2 }); cyl(0.005, 0.005, 0.42, toon('#d8c090'), { parent: st, cast: false }); for (let j = 0; j < 4; j++) tbox(0.05, 0.045, 0.035, toon(j % 2 ? '#8a3a22' : '#a0482a'), { parent: st, y: -0.08 + j * 0.055, cast: false }); }
    B.rSmoke = group({ parent: gs }); for (let k = 0; k < 8; k++) { const m = sph(0.12, new THREE.MeshBasicMaterial({ color: '#d8d4d0', transparent: true, opacity: 0.4, depthWrite: false }), { parent: B.rSmoke, cast: false }); m.userData.noND = true; }
    B.rJar = group({ parent: G, x: -1.75, z: -2.45 }); tbox(0.5, 0.04, 0.4, toon('#e8e4d8'), { parent: B.rJar, y: 0.76 }); for (const [a, b] of [[-0.21, -0.16], [0.21, -0.16], [-0.21, 0.16], [0.21, 0.16]]) cyl(0.016, 0.016, 0.74, toon('#7a5a3a'), { parent: B.rJar, x: a, y: 0.37, z: b });
    const jj = group({ parent: B.rJar, y: 0.78 }); cyl(0.075, 0.07, 0.2, new THREE.MeshPhongMaterial({ color: '#8a4a22', transparent: true, opacity: 0.85, shininess: 90 }), { parent: jj, y: 0.1 }); cyl(0.078, 0.078, 0.03, toon('#e8c050'), { parent: jj, y: 0.215 });
    B.rFrame = group({ parent: G, x: 1.5, y: 2.0, z: -7.0 }); tbox(0.7, 0.55, 0.04, toon('#6a4a2a'), { parent: B.rFrame }); plane(0.62, 0.47, toon('#ffffff', ctex(160, 120, (g, w, h) => { g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#a87048'; g.beginPath(); g.arc(80, 50, 22, 0, 7); g.fill(); g.fillStyle = '#d8d4cc'; g.beginPath(); g.arc(80, 40, 23, Math.PI, 0); g.fill(); g.fillStyle = '#6a8a9a'; g.fillRect(52, 74, 56, 60); g.fillStyle = '#3a2a20'; g.fillRect(70, 62, 20, 5); })), { parent: B.rFrame, z: 0.025 });
  }
  // ===================== "KWARENTA" =====================
  // LAKO (the palengke street, fronts face +z): sidewalk z -3.4..0, road z 0..8; the back row at z -3.75:
  //   BIGASAN (x -6.5) with the rice-sack pile at (-5.4, -2.3); the KARINDERYA NI ALING BEBANG (x -1.2): counter (centre z -2.75, top 0.92, 2.6 x 0.6) with the pots,
  //   Bebang behind it at z -3.25 facing +z; the eating table in front (x -1.2, z -1.45, top 0.74, 2.2 x 0.6) with benches at z -1.95 / -0.95 (seat 0.44);
  //   HIPON AT ISDA (x 4.6) with the shrimp tub at (3.4, -2.0); the electric post at (-3.6, -0.35); the mango tree at (7.6, -2.3) with the bench under it
  //   (x 7.6, z -1.55, seat 0.44, sitters face +z); Tatay's sidecar bike (H.kwBike, any set, via w.kwBike = [x, z, ry]). The opposite row at z 8.2.
  { const G = group({ parent: root, x: X.lako }); const K = H.kw = {}; K.G = G;
    const asp = T.asphalt(); asp.repeat.set(9, 2); plane(44, 9, toon('#ffffff', asp), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 4.4 });
    const sw = T.tiles(); sw.repeat.set(14, 2); plane(44, 3.5, toon('#ffffff', sw), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -1.75 }); tbox(44, 0.1, 0.12, toon('#b0a898'), { parent: G, y: 0.05, z: 0.0, cast: false });
    for (let x = -18; x < 20; x += 3) tbox(1.4, 0.004, 0.14, toon('#e8e4d6'), { parent: G, x, y: 0.004, z: 4.2, cast: false });
    const facade = (x, wdt, col, roof, txt, sub, sc, sf) => { const g = group({ parent: G, x, z: -3.75 }); tbox(wdt, 3.6, 0.3, toon('#ffffff', T.wall(col)), { parent: g, y: 1.8, tm: 2 });
      tbox(wdt + 0.3, 0.12, 1.2, toon(roof), { parent: g, y: 3.0, z: 0.5, rx: 0.12 }); const s = plane(wdt * 0.82, 0.46, new THREE.MeshBasicMaterial({ map: sign(txt, sub, wdt * 0.82, 0.46, sc, sf) }), { parent: g, y: 3.35, z: 0.17 }); H.texts.push(s); return g; };
    // BIGASAN
    const bg = facade(-6.5, 4.4, '#e8d8b0', '#7a4a3a', 'BIGASAN', 'NFA • DINORADO • MALAGKIT', '#fbf6e4', '#7a3a1e'); plane(2.2, 2.0, toon('#3a2a22'), { parent: bg, y: 1.0, z: 0.16 });
    for (let k = 0; k < 5; k++) { const b = group({ parent: bg, x: -0.8 + k * 0.4, y: 0.9, z: 0.4 }); tbox(0.36, 0.06, 0.36, toon('#ffffff', T.wood()), { parent: b }); const m = sph(0.15, toon(['#fbfbf4', '#f2ead0', '#e8e0d0', '#fbf6ea', '#d8c8a0'][k]), { parent: b, y: 0.06 }); m.scale.set(1, 0.4, 1); }
    tbox(2.2, 0.86, 0.5, toon('#ffffff', T.wood()), { parent: bg, y: 0.43, z: 0.45 });
    K.sacks = group({ parent: G, x: -4.75, z: -2.3 }); { const m = toon('#ece2c8'), st = toon('#c83a2a'), bl = toon('#2a5aa0');
      for (const [x, y, z, r] of [[-0.3, 0.0, 0, 0.1], [0.3, 0.0, 0.05, -0.08], [0.0, 0.44, 0.02, 0.05], [0.62, 0.0, -0.35, 0.3], [-0.55, 0.0, -0.4, -0.2]]) { const s = group({ parent: K.sacks, x, y, z, ry: r }); tbox(0.56, 0.44, 0.36, m, { parent: s, y: 0.22 }); tbox(0.5, 0.08, 0.37, st, { parent: s, y: 0.26 }); tbox(0.3, 0.05, 0.372, bl, { parent: s, y: 0.16 }); } }
    // KARINDERYA NI ALING BEBANG
    const kr = facade(-1.2, 4.6, '#f6e2b8', '#c8302a', 'KARINDERYA NI ALING BEBANG', 'KANIN • ULAM • SABAW', '#1f6a3a', '#f6f2e4'); K.krSign = H.texts[H.texts.length - 1];
    plane(3.6, 2.1, toon('#4a3428'), { parent: kr, y: 1.05, z: 0.16 }); for (let k = 0; k < 3; k++) tbox(0.9, 0.04, 0.3, toon('#8a5a32'), { parent: kr, x: -1.1 + k * 1.1, y: 1.9, z: 0.3 });
    const awn = ctex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#fbf2e0' : '#1f8a4a'; g.fillRect(x, 0, 32, h); } }); tbox(4.6, 0.04, 1.6, toon('#ffffff', awn), { parent: G, x: -1.2, y: 2.55, z: -2.6, rx: 0.14, cast: false });
    for (const sx of [-2.2, 2.2]) cyl(0.035, 0.035, 2.5, toon('#5a6a74'), { parent: G, x: -1.2 + sx, y: 1.25, z: -1.85 });
    { const c = group({ parent: G, x: -1.2, z: -2.75 }); tbox(2.6, 0.88, 0.6, toon('#ffffff', T.wood()), { parent: c, y: 0.44 }); tbox(2.66, 0.04, 0.66, toon('#e8e4d8'), { parent: c, y: 0.9 });
      K.pots = []; for (let k = 0; k < 5; k++) { const p = mkPot(c, 0.13, '#c8ccd2', ['#8a3a1e', '#e8a030', '#4a7a3a', '#c8582a', '#6a3a1e'][k], false); p.position.set(-1.0 + k * 0.5, 0.92, 0.05); K.pots.push(p); }
      const gl = tbox(2.5, 0.3, 0.02, new THREE.MeshPhongMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.3 }), { parent: c, y: 1.12, z: 0.3, cast: false }); gl.userData.noND = true;
      const rice = group({ parent: c, x: 1.05, y: 0.92, z: -0.15 }); cyl(0.17, 0.15, 0.26, toon('#d8d8d2'), { parent: rice, y: 0.13 }); sph(0.15, toon('#fbfbf6'), { parent: rice, y: 0.26 }).scale.set(1, 0.4, 1); }
    K.eatT = group({ parent: G, x: -1.2, z: -1.45 }); { const wd = toon('#ffffff', T.wood()); tbox(2.2, 0.05, 0.6, toon('#f2e6c8'), { parent: K.eatT, y: 0.74 }); for (const [a, b] of [[-1.0, -0.25], [1.0, -0.25], [-1.0, 0.25], [1.0, 0.25]]) tbox(0.06, 0.72, 0.06, toon('#6a4a2a'), { parent: K.eatT, x: a, z: b, y: 0.36 });
      K.benches = []; for (const z of [-0.5, 0.5]) { const b = group({ parent: K.eatT, z }); tbox(2.2, 0.05, 0.3, wd, { parent: b, y: 0.44 }); for (const sx of [-0.95, 0.95]) tbox(0.06, 0.44, 0.26, toon('#5a3a1e'), { parent: b, x: sx, y: 0.22 }); K.benches.push(b); }
      K.meals = []; for (const x of [-0.75, -0.25, 0.3, 0.8]) for (const z of [-0.16, 0.16]) { const p = group({ parent: K.eatT, x, y: 0.775, z }); cyl(0.11, 0.08, 0.02, toon('#fbfaf6'), { parent: p, y: 0.01 }); sph(0.06, toon('#fbfbf6'), { parent: p, x: -0.03, y: 0.03 }).scale.set(1, 0.45, 1); sph(0.04, toon(['#8a3a1e', '#e8a030', '#c8582a'][(K.meals.length) % 3]), { parent: p, x: 0.04, y: 0.03 }).scale.set(1.2, 0.5, 1); K.meals.push(p); } }
    // HIPON AT ISDA
    const hs = facade(6.6, 4.4, '#cfe2e8', '#2a5a8a', 'HIPON AT ISDA', 'SARIWA ARAW-ARAW', '#2a5a8a', '#f6f2e4'); plane(2.4, 2.0, toon('#2a3a44'), { parent: hs, y: 1.0, z: 0.16 });
    { const ct = group({ parent: hs, z: 0.55 }); tbox(2.6, 0.82, 0.6, toon('#e8f0f0'), { parent: ct, y: 0.41 }); tbox(2.66, 0.05, 0.66, toon('#2a8aa0'), { parent: ct, y: 0.84 });
      for (let k = 0; k < 4; k++) { const tr = group({ parent: ct, x: -0.9 + k * 0.6, y: 0.87 }); tbox(0.5, 0.05, 0.46, toon('#e8e8e4'), { parent: tr }); for (let j = 0; j < 6; j++) { const f = sph(0.032, toon(['#a8b4bc', '#c86a5a', '#8ab0c8', '#e88a6a'][k]), { parent: tr, x: -0.16 + (j % 3) * 0.16, y: 0.05, z: -0.1 + Math.floor(j / 3) * 0.2, cast: false }); f.scale.set(3.0, 0.9, 1.1); } } }
    const tub = (parent, col, fill, n, fc) => { const t = group({ parent }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.3, 24, 1, true), toon(col, null, { side: THREE.DoubleSide })); b.position.y = 0.15; b.castShadow = true; t.add(b);
      cyl(0.3, 0.3, 0.02, toon(col), { parent: t, y: 0.01 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 6, 28), toon(col)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.3; t.add(rim);
      cyl(0.33, 0.33, 0.02, toon(fill), { parent: t, y: 0.26, cast: false }); for (let k = 0; k < n; k++) { const a = k * 2.4, r = 0.08 + (k % 4) * 0.055; const f = sph(0.03, toon(fc), { parent: t, x: r * Math.cos(a), y: 0.285, z: r * Math.sin(a), cast: false }); f.scale.set(2.6, 0.8, 1); f.rotation.y = a; }
      for (let k = 0; k < 7; k++) tbox(0.06, 0.05, 0.06, new THREE.MeshPhongMaterial({ color: '#e8f6fa', transparent: true, opacity: 0.8, shininess: 100 }), { parent: t, x: 0.22 * Math.cos(k * 0.9 + 0.3), y: 0.29, z: 0.2 * Math.sin(k * 0.9 + 0.3), ry: k, cast: false });
      return t; };
    K.tub = tub;
    K.shrimp = group({ parent: G, x: 5.0, z: -1.9 }); { const t = tub(K.shrimp, '#d83a3a', '#9ab0b8', 16, '#f2805a'); t.scale.set(1.15, 1.6, 1.15); }
    // the electric post
    { const p = group({ parent: G, x: -7.2, z: -0.35 }); cyl(0.12, 0.15, 6.5, toon('#9a9890'), { parent: p, y: 3.25 }); tbox(1.4, 0.1, 0.1, toon('#6a6862'), { parent: p, y: 5.9 }); for (const sx of [-0.55, 0.55]) cyl(0.03, 0.03, 0.12, toon('#e8e4d8'), { parent: p, x: sx, y: 6.0 });
      cyl(0.2, 0.2, 0.5, toon('#5a5a5a'), { parent: p, y: 5.2, z: 0.18 }); const ad = plane(0.4, 0.55, toon('#ffffff', ctex(128, 176, (g, w, h) => { g.fillStyle = '#f2d24a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, 40); g.fillStyle = '#2a2a2a'; for (let k = 0; k < 5; k++) g.fillRect(14, 60 + k * 20, w - 28, 8); })), { parent: p, y: 1.7, z: 0.16 }); ad.userData.noND = true; }
    // the mango tree + bench
    K.tree = group({ parent: G, x: 2.6, z: -2.4 }); { const T0 = K.tree; const bark = toon('#6a4a2a'); cyl(0.2, 0.28, 2.4, bark, { parent: T0, y: 1.2 });
      for (const [a, l] of [[0.6, 1.4], [-0.7, 1.3], [2.2, 1.2]]) { const br = cyl(0.09, 0.13, l, bark, { parent: T0, y: 2.3 }); br.rotation.z = a * 0.6; br.rotation.y = a; br.position.x = Math.sin(a) * 0.4; br.position.z = Math.cos(a) * 0.2; }
      for (let i = 0; i < 9; i++) { const a = i * 0.7; sph(1.0 + 0.2 * (i % 3), toon(i % 2 ? '#2f6a2a' : '#3f7e34'), { parent: T0, x: 1.5 * Math.cos(a) * (i % 3 ? 1 : 0.4), y: 3.3 + 0.45 * (i % 3), z: 1.1 * Math.sin(a) * (i % 3 ? 1 : 0.4) - 0.1, seg: 12 }); }
      for (let k = 0; k < 9; k++) { const a = k * 0.77; const m = sph(0.07, toon(k % 3 ? '#9ac040' : '#f2c230'), { parent: T0, x: 1.6 * Math.cos(a), y: 2.6 + 0.2 * (k % 2), z: 1.15 * Math.sin(a) + 0.2, cast: false }); m.scale.set(1, 1.4, 1); }
      for (let k = 0; k < 4; k++) { const r = cyl(0.09, 0.16, 0.12, bark, { parent: T0, x: 0.3 * Math.cos(k * 1.6), y: 0.04, z: 0.3 * Math.sin(k * 1.6) }); r.rotation.z = 0.3; } }
    K.bench = group({ parent: G, x: 2.6, z: -1.55 }); { const wd = toon('#ffffff', T.wood()); tbox(1.8, 0.05, 0.36, wd, { parent: K.bench, y: 0.44 }); for (const sx of [-0.8, 0.8]) tbox(0.07, 0.44, 0.32, toon('#5a3a1e'), { parent: K.bench, x: sx, y: 0.22 }); }
    // lamp posts, far stalls, the opposite row (reverse shots)
    for (const x of [-11, 12]) { const lp = group({ parent: G, x, z: -0.4 }); cyl(0.05, 0.06, 3.6, toon('#2a2a30'), { parent: lp, y: 1.8 }); tbox(0.6, 0.06, 0.12, toon('#2a2a30'), { parent: lp, x: 0.3, y: 3.6 }); }
    const hc = ['#e8d0b0', '#c8d8b8', '#d8c8e0', '#f0d8a8', '#b8d0d8', '#e8c8b8'];
    for (let k = 0; k < 4; k++) { const g = group({ parent: G, x: k % 2 ? 15 : -14, z: -3.75 }); g.position.x = [-13.4, 11.5, -18.4, 16.4][k]; tbox(4.6, 3.4 + (k % 2) * 0.6, 0.3, toon('#ffffff', T.wall(hc[k])), { parent: g, y: 1.8, tm: 2 }); tbox(4.9, 0.12, 1.0, toon(k % 2 ? '#3a6a8a' : '#8a5a3a'), { parent: g, y: 3.1, z: 0.45, rx: 0.12 }); windowAt(g, -1.0, 1.6, 0.16, 1.1, 0.85, winDay()); tbox(0.9, 2.0, 0.06, toon('#6a4a2a'), { parent: g, x: 1.1, y: 1.0, z: 0.16 }); }
    for (let k = 0; k < 8; k++) { const g = group({ parent: G, x: -17.5 + k * 5, z: 8.2, ry: Math.PI }); tbox(4.7, 3.4, 0.3, toon('#ffffff', T.wall(hc[(k + 3) % 6])), { parent: g, y: 1.7, tm: 2 }); tbox(5.0, 0.12, 1.0, toon(k % 2 ? '#7a4a3a' : '#2a6a5a'), { parent: g, y: 3.0, z: 0.45, rx: 0.12 }); windowAt(g, -1.0, 1.6, 0.16, 1.1, 0.85, winDay()); }
    for (const [x, z, c] of [[-8.6, -2.9, '#2a8a5a'], [9.6, -3.1, '#e8b830']]) { const cr = group({ parent: G, x, z }); tbox(0.5, 0.3, 0.36, toon(c), { parent: cr, y: 0.15 }); tbox(0.5, 0.3, 0.36, toon('#3a6ab0'), { parent: cr, y: 0.45, ry: 0.2 }); }
    // Tatay's sidecar bike (padyak): bike frame along +z, the sidecar on its right (+x) with the blue banyera of fish on ice
    K.bike = group({ parent: root }); K.bike.name = 'padyak'; { const B = K.bike, mt = toon('#2a6ab0'), bk = toon('#1a1a1e'), ch = toon('#c8ccd2');
      const wheel = (x, z, r = 0.32) => { const w = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 28), bk); w.rotation.y = Math.PI / 2; w.position.set(x, r + 0.03, z); w.castShadow = true; B.add(w); for (let k = 0; k < 6; k++) { const s = cyl(0.006, 0.006, r * 2, ch, { parent: B, x, y: r + 0.03, z, cast: false }); s.rotation.x = k * Math.PI / 6; } return w; };
      K.wheels = [wheel(0, 0.62), wheel(0, -0.5), wheel(0.95, 0.0, 0.25)];
      const bar = (a, b, r = 0.025, m = mt) => { const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A); const c = cyl(r, r, d.length(), m, { parent: B }); c.position.copy(A).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; };
      bar([0, 0.35, -0.5], [0, 0.85, 0.05]); bar([0, 0.35, -0.5], [0, 0.4, 0.2]); bar([0, 0.4, 0.2], [0, 0.85, 0.05]); bar([0, 0.85, 0.05], [0, 0.92, 0.45]); bar([0, 0.92, 0.45], [0, 0.35, 0.62]);
      bar([-0.26, 1.05, 0.48], [0.26, 1.05, 0.48], 0.018, ch); bar([0, 0.92, 0.45], [0, 1.05, 0.48], 0.02, ch); tbox(0.14, 0.05, 0.24, bk, { parent: B, y: 0.92, z: 0.0 });
      cyl(0.06, 0.06, 0.03, ch, { parent: B, x: 0.05, y: 0.36, z: 0.2, rz: Math.PI / 2 }); bar([0.0, 0.36, 0.2], [0, 0.35, -0.5], 0.008, bk);
      const sc = group({ parent: B, x: 0.95, z: 0.0 }); K.side = sc; tbox(0.95, 0.06, 0.75, toon('#2a6ab0'), { parent: sc, y: 0.5 }); for (const [x, z] of [[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]]) tbox(0.04, 0.24, 0.04, toon('#1f4a8a'), { parent: sc, x, y: 0.64, z });
      tbox(0.95, 0.24, 0.03, toon('#2a6ab0'), { parent: sc, y: 0.64, z: 0.37 }); tbox(0.95, 0.24, 0.03, toon('#2a6ab0'), { parent: sc, y: 0.64, z: -0.37 }); tbox(0.03, 0.24, 0.75, toon('#2a6ab0'), { parent: sc, x: 0.47, y: 0.64 });
      bar([0, 0.4, 0.0], [0.5, 0.5, 0.0], 0.02, ch); bar([0, 0.8, 0.0], [0.5, 0.55, 0.0], 0.02, ch);
      K.bikeTub = tub(sc, '#3a8ad0', '#c8dce4', 14, '#a8b4bc'); K.bikeTub.position.y = 0.53; K.bikeTub.scale.setScalar(0.95);
      (H.movers ||= []).push(B); }
    // a loose banyera (on the house floor / at the stall)
    K.tubFree = group({ parent: root }); tub(K.tubFree, '#3a8ad0', '#c8dce4', 14, '#a8b4bc'); 
    // ---- the house (bahay) for Kwarenta: one cup + a plate of pandesal on T1, the open empty baunan, the basket, the bag on the chair ----
    { const P = H.pk, G2 = P.door.parent; K.cup = group({ parent: G2, x: 0.45, y: 0.79, z: -2.42 }); cyl(0.045, 0.036, 0.1, toon('#f2f2ee'), { parent: K.cup, y: 0.05 }); cyl(0.04, 0.04, 0.005, toon('#5a3a1e'), { parent: K.cup, y: 0.095, cast: false }); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 12), toon('#f2f2ee')); hd.position.set(0.05, 0.05, 0); K.cup.add(hd);
      K.pan = group({ parent: G2, x: -0.35, y: 0.79, z: -2.45 }); cyl(0.12, 0.09, 0.02, toon('#fbfaf6'), { parent: K.pan, y: 0.01 }); for (const [x, z] of [[-0.04, -0.02], [0.05, -0.03], [0.0, 0.05]]) { const b = sph(0.045, toon('#c8863a'), { parent: K.pan, x, y: 0.04, z, cast: false }); b.scale.set(1.2, 0.8, 1); }
      K.baunO = group({ parent: G2, x: -1.2, y: 0.79, z: -2.5, ry: 0.3 }); { const bm = toon('#e8584a'); tbox(0.26, 0.07, 0.18, toon('#f6f2ea'), { parent: K.baunO, y: 0.035 }); tbox(0.27, 0.012, 0.19, bm, { parent: K.baunO, y: 0.0 }); const ld = tbox(0.27, 0.025, 0.19, bm, { parent: K.baunO, y: 0.02, z: -0.14, rx: -1.2 }); ld.position.y = 0.1; cyl(0.005, 0.005, 0.18, toon('#c8ccd2'), { parent: K.baunO, x: 0.05, y: 0.075, rz: Math.PI / 2 }); }
      K.basket = group({ parent: G2, x: 0.35, y: 0.79, z: -2.55 }); { const bm = toon('#c8a060'); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.18, 16, 1, true), toon('#c8a060', null, { side: THREE.DoubleSide })); b.position.y = 0.09; K.basket.add(b); cyl(0.16, 0.16, 0.01, bm, { parent: K.basket, y: 0.005 });
        const hd2 = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 6, 20, Math.PI), toon('#a8804a')); hd2.position.y = 0.18; K.basket.add(hd2); for (let k = 0; k < 4; k++) tbox(0.4, 0.008, 0.008, toon('#a8804a'), { parent: K.basket, y: 0.04 + k * 0.04, ry: k * 0.4, cast: false }); }
      K.lunchN = group({ parent: K.basket, y: 0.12 }); { tbox(0.22, 0.08, 0.15, toon('#3aa0a0'), { parent: K.lunchN }); const th = cyl(0.04, 0.04, 0.2, toon('#c8302a'), { parent: K.lunchN, x: 0.08, y: 0.08, z: 0.04 }); }
    }
    // ---- the classroom: Grade 5 board ----
    // ---- Tatay's own stall in the palengke (the ending): stand fan, plastic chair ----
    { K.fan = group({ parent: root, x: X.mkt + 1.25, z: -1.8 }); cyl(0.12, 0.14, 0.03, toon('#e8e8e4'), { parent: K.fan, y: 0.015 }); cyl(0.015, 0.015, 1.15, toon('#c8ccd2'), { parent: K.fan, y: 0.6 }); const hdF = group({ parent: K.fan, y: 1.2 }); cyl(0.18, 0.18, 0.08, new THREE.MeshPhongMaterial({ color: '#cfe8f6', transparent: true, opacity: 0.55 }), { parent: hdF, rx: Math.PI / 2 }); K.fanBl = group({ parent: hdF, z: 0.0 }); for (let k = 0; k < 3; k++) { const bl = tbox(0.06, 0.15, 0.01, toon('#3a8ad0'), { parent: K.fanBl, cast: false }); bl.position.set(Math.sin(k * 2.09) * 0.07, Math.cos(k * 2.09) * 0.07, 0); bl.rotation.z = -k * 2.09; } hdF.rotation.y = -0.6; K.fanHd = hdF; }
      K.chair = group({ parent: root, x: X.mkt - 1.35, z: -2.05, ry: 0.3 }); { const m = toon('#e04a3a'); tbox(0.42, 0.04, 0.4, m, { parent: K.chair, y: 0.44 }); tbox(0.42, 0.4, 0.04, m, { parent: K.chair, y: 0.7, z: -0.19, rx: -0.1 }); for (const [a2, b2] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) cyl(0.018, 0.022, 0.44, m, { parent: K.chair, x: a2, z: b2, y: 0.22, cast: false }); }
  }

  // ================= PANTALAN (the fishing pier, "Sabay Tayong Uuwi") =================
  // land (concrete + sand) at y 0 for z > 3, the seawall face at z 3; the sea (top y -0.55) everywhere in front (-z);
  // the wooden pier x -1.15..1.15 from z 3 out to z -10 (deck top y 0); the bench at its end (z -8.9, seat 0.45, faces -z, x -0.75..0.75);
  // bangkas moored left (x -2.9) and right (x 2.9) of the pier; the puto stall at (2.7, 4.3); fish basins at (-2.2, 4.0); lamp post (1.5, 2.7);
  // a dirt road along x at z 8..10 (the white car), nipa houses and palms behind (z 11..16). The setting sun far out at -z.
  { const G = group({ parent: root, x: X.pant }); H.sbG = G;
    const se = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a6a9a'); gr.addColorStop(1, '#1e4a74'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 3; for (let i = 0; i < 140; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 4, x + 18, y); g.stroke(); } }, true); se.repeat.set(14, 14);
    const sea = plane(160, 160, toon('#ffffff', se), { parent: G, rx: -Math.PI / 2, y: -0.55, z: -50 }); sea.userData.keepTex = true; H.sbSea = sea;
    const sd = ctex(256, 256, (g, w, h) => { g.fillStyle = '#d8c49a'; g.fillRect(0, 0, w, h); noise(g, w, h, 2600, ['#c8b088', '#e6d4ac', '#bca47a']); }, true); sd.repeat.set(12, 8);
    plane(70, 40, toon('#ffffff', sd), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 23 });
    const cc = ctex(256, 256, (g, w, h) => { g.fillStyle = '#a8a49a'; g.fillRect(0, 0, w, h); noise(g, w, h, 1800, ['#9a968c', '#b6b2a8', '#8e8a80']); g.strokeStyle = '#8a867c'; g.lineWidth = 2; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, true); cc.repeat.set(10, 1);
    plane(60, 4.2, toon('#ffffff', cc), { parent: G, rx: -Math.PI / 2, y: 0.004, z: 5.1 });
    tbox(60, 0.62, 0.3, toon('#8e8a80'), { parent: G, y: -0.31, z: 3.0 });
    const pk = ctex(256, 512, (g, w, h) => { g.fillStyle = '#8a6a48'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.fillStyle = (y / 32) % 2 ? '#7e5e3e' : '#94744e'; g.fillRect(0, y, w, 29); g.fillStyle = '#4a3420'; g.fillRect(0, y + 29, w, 3); }
      noise(g, w, h, 900, ['#6a4e32', '#a08058'], 2); }, true); pk.repeat.set(1, 6);
    tbox(2.3, 0.12, 13.2, toon('#ffffff', pk), { parent: G, y: -0.06, z: -3.6 });
    for (let z = 2.6; z > -10.2; z -= 1.6) for (const x of [-1.1, 1.1]) cyl(0.09, 0.1, 1.5, toon('#5a4228'), { parent: G, x, y: -0.72, z });
    for (const x of [-1.05, 1.05]) for (const z of [-9.9, -5.0, 0.5]) { cyl(0.07, 0.08, 0.22, toon('#3a3a3e'), { parent: G, x, y: 0.11, z }); cyl(0.09, 0.09, 0.04, toon('#3a3a3e'), { parent: G, x, y: 0.23, z }); }
    // ropes from the bollards to the boats
    for (const [x0, x1, z] of [[-1.05, -2.5, -5.0], [1.05, 2.5, -5.0], [-1.05, -2.5, 0.5], [1.05, 2.5, 0.5]]) { const L = Math.abs(x1 - x0); cyl(0.012, 0.012, L, toon('#d8c89a'), { parent: G, x: (x0 + x1) / 2, y: 0.0, z, rz: Math.PI / 2 }); }
    // the bench at the end of the pier (their spot)
    { const b = group({ parent: G, z: -8.9 }); H.sbBench = b; tbox(1.6, 0.06, 0.42, toon('#9a7048'), { parent: b, y: 0.45 }); for (const x of [-0.7, 0.7]) for (const z of [-0.16, 0.16]) tbox(0.06, 0.45, 0.06, toon('#6a4a2e'), { parent: b, x, y: 0.225, z }); }
    // a bangka: hull (side profile extruded across x), outriggers (katig) on bamboo arms; name plate on the -x side (readable from -x)
    const bangka = (x, z, ry, col, band, name) => { const b = group({ parent: G, x, y: -0.62, z, ry }); const sh = new THREE.Shape();
      sh.moveTo(-2.7, 0.75); sh.quadraticCurveTo(-2.3, 0.08, -1.4, 0.0); sh.lineTo(1.4, 0.0); sh.quadraticCurveTo(2.3, 0.08, 2.6, 0.7); sh.lineTo(2.3, 0.62); sh.lineTo(-2.4, 0.62); sh.closePath();
      const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.72, bevelEnabled: false }); ge.translate(0, 0, -0.36); const hull = new THREE.Mesh(ge, toon(col)); hull.rotation.y = Math.PI / 2; hull.castShadow = true; b.add(hull);
      for (const s of [-1, 1]) tbox(0.02, 0.08, 4.6, toon(band), { parent: b, x: s * 0.37, y: 0.46, z: 0 });
      tbox(0.68, 0.03, 4.2, toon('#6a4e34'), { parent: b, y: 0.3, z: 0 });
      for (const s of [-1, 1]) { cyl(0.07, 0.07, 4.4, toon('#c8b070'), { parent: b, x: s * 1.55, y: 0.5, z: 0, rx: Math.PI / 2 }); for (const zz of [-1.1, 1.1]) cyl(0.035, 0.035, 1.6, toon('#b8a060'), { parent: b, x: s * 0.78, y: 0.66, z: zz, rz: Math.PI / 2 - s * 0.12 }); }
      tbox(0.34, 0.26, 0.4, toon('#2a2a30'), { parent: b, y: 0.75, z: 1.75 }); for (const zz of [-0.6, 0.6]) tbox(0.66, 0.04, 0.22, toon('#8a6a48'), { parent: b, y: 0.67, z: zz });
      let plate = null; if (name) { plate = plane(1.3, 0.22, new THREE.MeshBasicMaterial({ map: sign(name, '', 1.3, 0.22, '#1e3a6a', '#f6e2a8'), transparent: false }), { parent: b, x: -0.395, y: 0.6, z: 0.0, ry: -Math.PI / 2 }); H.texts.push(plate); }
      b.userData.plate = plate; return b; };
    H.sbBoats = [bangka(-2.95, -5.0, 0, '#f2f0ea', '#2a6ab0', null), bangka(2.95, -5.0, 0, '#3a8ad0', '#f2f0ea', null), bangka(-2.95, 0.0, 0, '#e8e2d2', '#c33a2c', null)];
    H.sbSabay = bangka(2.95, 0.0, 0, '#f6f4ee', '#c33a2c', 'SABAY'); H.sbSabay.visible = false;
    H.sbFlip = bangka(-14, -26, 30, '#e8e2d2', '#c33a2c', null); H.sbFlip.rotation.z = Math.PI; H.sbFlip.position.y = -0.1; H.sbFlip.visible = false;
    // the puto stall
    { const s = group({ parent: G, x: 2.7, z: 4.3 }); H.sbStall = s; tbox(1.1, 0.06, 0.62, toon('#b88a5a'), { parent: s, y: 0.74 }); for (const x of [-0.5, 0.5]) for (const z of [-0.26, 0.26]) tbox(0.05, 0.74, 0.05, toon('#7a5a3a'), { parent: s, x, y: 0.37, z });
      for (const x of [-0.25, 0.25]) { cyl(0.22, 0.2, 0.03, toon('#c8a060'), { parent: s, x, y: 0.79 }); for (let k = 0; k < 7; k++) { const a = k * 0.9; sph(0.045, toon(k % 3 ? '#fbf8f0' : '#f2c8d8'), { parent: s, x: x + 0.11 * Math.cos(a) * (k ? 1 : 0), y: 0.82, z: 0.11 * Math.sin(a) * (k ? 1 : 0) }).scale.set(1, 0.6, 1); } }
      cyl(0.025, 0.025, 2.0, toon('#5a5a5e'), { parent: s, x: -0.5, y: 1.0, z: -0.28 }); cone(1.0, 0.4, toon('#e8604a'), { parent: s, x: -0.5, y: 2.1, z: -0.28, seg: 8 });
      H.sbPutoS = plane(0.8, 0.28, new THREE.MeshBasicMaterial({ map: sign('PUTO', 'Aling Ana', 0.8, 0.28, '#fbf2d8', '#c8402a') }), { parent: s, y: 0.55, z: 0.32 }); H.texts.push(H.sbPutoS); }
    // fish basins + crates
    for (const [x, z, c] of [[-2.2, 4.0, '#2a6ab0'], [-2.75, 4.5, '#c33a2c'], [-1.7, 4.7, '#2a8a5a']]) { const bs = group({ parent: G, x, z }); cyl(0.3, 0.24, 0.26, toon(c), { parent: bs, y: 0.13, open: true }); cyl(0.24, 0.24, 0.02, toon('#9ab8c8'), { parent: bs, y: 0.2 });
      for (let k = 0; k < 5; k++) { const fsh = sph(0.06, toon('#b8c4cc'), { parent: bs, x: 0.12 * Math.cos(k * 1.3), y: 0.23, z: 0.12 * Math.sin(k * 1.3) }); fsh.scale.set(2.2, 0.6, 1); fsh.rotation.y = k; } }
    for (const [x, z] of [[-3.6, 4.2], [-3.6, 4.8]]) tbox(0.6, 0.32, 0.42, toon('#3a7ab0'), { parent: G, x, y: 0.16, z });
    // the lamp post at the base of the pier
    { const lp = group({ parent: G, x: 1.5, z: 2.7 }); cyl(0.05, 0.06, 3.0, toon('#2a2a30'), { parent: lp, y: 1.5 }); tbox(0.5, 0.05, 0.05, toon('#2a2a30'), { parent: lp, x: -0.25, y: 3.0 }); const gl = sph(0.13, unlit('#fff2c4'), { parent: lp, x: -0.48, y: 2.9, cast: false }); gl.userData.noND = true;
      const L = new THREE.PointLight('#ffd8a0', 0, 12, 1.2); L.position.set(1.02, 2.8, 2.7); G.add(L); L.userData.base = 2.2; H.lights.push(L); H.sbLampL = L; H.bulbs.push(gl); }
    // road, houses, palms
    { const rd = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b09a74'; g.fillRect(0, 0, w, h); noise(g, w, h, 2000, ['#9e8862', '#c0aa84', '#8e7852']); }, true); rd.repeat.set(10, 1); plane(60, 2.4, toon('#ffffff', rd), { parent: G, rx: -Math.PI / 2, y: 0.006, z: 9.0 }); }
    const nipa = (x, z, w, col) => { const g = group({ parent: G, x, z }); for (const xx of [-w / 2 + 0.1, w / 2 - 0.1]) for (const zz of [-0.9, 0.9]) cyl(0.07, 0.07, 0.8, toon('#5a4228'), { parent: g, x: xx, y: 0.4, z: zz });
      tbox(w, 1.6, 2.0, toon(col), { parent: g, y: 1.6 }); const rf = cone(w * 0.85, 1.2, toon('#8a6a3a'), { parent: g, y: 3.0, seg: 4 }); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 2.0 / w);
      tbox(0.6, 0.6, 0.02, toon('#3a2a1a'), { parent: g, x: -w * 0.2, y: 1.7, z: 1.01 }); tbox(0.7, 1.1, 0.02, toon('#5a3e24'), { parent: g, x: w * 0.25, y: 1.35, z: 1.01 }); return g; };
    for (const [x, z, w, c] of [[-6.5, 12.5, 3.0, '#c8a870'], [-2.5, 13.2, 2.6, '#b89a64'], [2.4, 12.6, 3.2, '#d0b07a'], [6.6, 13.0, 2.8, '#c0a06c'], [10.5, 12.2, 3.0, '#b89a64'], [-10.5, 12.8, 3.0, '#c8a870']]) nipa(x, z, w, c);
    const palm = (x, z, lean) => { const p = group({ parent: G, x, z }); for (let k = 0; k < 10; k++) cyl(0.13 - k * 0.006, 0.14 - k * 0.006, 0.55, toon(k % 2 ? '#8a6a4a' : '#7a5a3a'), { parent: p, x: lean * k * k * 0.012, y: 0.27 + k * 0.52 });
      const tx = lean * 81 * 0.012, ty = 5.2; for (let k = 0; k < 8; k++) { const a = k * 0.785; const lf = tbox(0.5, 0.03, 2.2, toon(k % 2 ? '#3f8a3a' : '#2f7a34'), { parent: p, x: tx + Math.cos(a) * 0.9, y: ty - 0.3, z: Math.sin(a) * 0.9 }); lf.rotation.set(0.5 * Math.sin(a), -a + Math.PI / 2, 0.5 * Math.cos(a)); lf.userData.r0 = lf.rotation.clone(); (H.sbLeaves ||= []).push(lf); } };
    for (const [x, z, l] of [[-4.6, 6.4, 0.8], [5.4, 6.8, -0.7], [-8.6, 10.6, 0.5], [8.8, 10.4, -0.4], [0.2, 15.5, 0.3]]) palm(x, z, l);
    { const sp = group({ parent: G, x: -0.6, z: 5.0 }); H.sbSpill = sp; const b = cyl(0.3, 0.24, 0.26, toon('#2a6ab0'), { parent: sp, x: -0.45, y: 0.24, open: true }); b.rotation.z = 1.35;
      for (let k = 0; k < 9; k++) { const fsh = sph(0.06, toon('#b8c4cc'), { parent: sp, x: -0.2 + 0.5 * Math.cos(k * 2.3) * (0.4 + k * 0.06), y: 0.03, z: 0.45 * Math.sin(k * 2.3) * (0.4 + k * 0.06) }); fsh.scale.set(2.2, 0.55, 1); fsh.rotation.y = k * 0.8; }
      const wet = plane(1.6, 1.1, new THREE.MeshBasicMaterial({ color: '#5a6a74', transparent: true, opacity: 0.35 }), { parent: sp, rx: -Math.PI / 2, y: 0.008 }); sp.visible = false; }
    H.sbCar = mkCar(G, '#f2f2f0'); H.sbCar.visible = false; H.sbCar.name = 'kotseSB'; (H.movers ||= []).push(H.sbCar);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), new THREE.MeshBasicMaterial({ color: '#ffc880', fog: false })); sun.position.set(0, 3.2, -70); G.add(sun); sun.userData.noND = true; H.sbSun = sun;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.2), new THREE.MeshBasicMaterial({ color: '#ffb070', transparent: true, opacity: 0.45, fog: false })); glow.rotation.x = -Math.PI / 2; glow.position.set(0, -0.53, -38); G.add(glow); glow.userData.noND = true; H.sbGlow = glow;
    // always-moving life: gulls circling over the sea, clouds drifting, the sea pattern sliding, boats rolling, palm fronds swaying
    H.sbGulls = []; for (let i = 0; i < 6; i++) { const gl = group({ parent: G }); const wm = toon('#f6f6f2'); const body = sph(0.1, wm, { parent: gl, cast: false }); body.scale.set(0.7, 0.6, 1.8);
      const wl = []; for (const sd of [-1, 1]) { const wg = group({ parent: gl, x: sd * 0.05 }); const m = tbox(0.55, 0.02, 0.18, wm, { parent: wg, x: sd * 0.27, cast: false }); tbox(0.12, 0.022, 0.12, toon('#3a3a3e'), { parent: m, x: sd * 0.24, cast: false }); wl.push([wg, sd]); }
      gl.userData = { wl, r: 6 + i * 2.2, cz: -14 - i * 3.5, cx: -6 + i * 2.5, y: 4.5 + (i % 3) * 1.4, sp: 0.006 + (i % 4) * 0.0015, ph: i * 1.3 }; H.sbGulls.push(gl); }
    H.sbClouds = []; for (let i = 0; i < 9; i++) { const cg = group({ parent: G }); const cm = new THREE.MeshBasicMaterial({ color: '#fff4ec', transparent: true, opacity: 0.85, fog: false });
      for (let k = 0; k < 5; k++) { const b = sph(1.6 + (k % 3) * 0.7, cm, { parent: cg, x: (k - 2) * 1.9, y: (k % 2) * 0.6, cast: false }); b.scale.set(1.3, 0.6, 1); b.userData.noND = true; }
      cg.userData = { x0: -60 + i * 14, y: 14 + (i % 3) * 4, z: -75 - (i % 4) * 6, sp: 0.01 + (i % 3) * 0.006 }; H.sbClouds.push(cg); }
    H.sbUpdate = (w) => { const s = w.sb || {}; sun.visible = glow.visible = !!s.sun;
      { const f = w.f || 0, st = (w.wind || 0); se.offset.set(f * 0.0009, f * 0.0013);
        H.sbGulls.forEach((g) => { const u = g.userData, a = f * u.sp * (1 + st) + u.ph; g.visible = st < 0.5; g.position.set(u.cx + Math.cos(a) * u.r, u.y + 0.4 * Math.sin(a * 3), u.cz + Math.sin(a) * u.r * 0.5); g.rotation.set(0, -a + Math.PI, 0.25 * Math.sin(a));
          const fl = Math.sin(f * 0.35 + u.ph * 4) * 0.55; u.wl.forEach(([wg, sd]) => (wg.rotation.z = sd * fl)); });
        H.sbClouds.forEach((c) => { const u = c.userData; c.visible = st < 0.5; c.position.set(((u.x0 + f * u.sp + 70) % 140) - 70, u.y, u.z); });
        (H.sbLeaves || []).forEach((l, i) => { const r = l.userData.r0, k = 1 + st * 4; l.rotation.set(r.x + 0.06 * k * Math.sin(f * 0.07 + i * 0.9), r.y + 0.03 * k * Math.sin(f * 0.05 + i), r.z + 0.05 * k * Math.sin(f * 0.09 + i * 1.3)); }); } H.sbSabay.visible = !!s.sabay; H.sbFlip.visible = !!s.flip;
      if (s.flip) { H.sbFlip.position.set(s.flip[0], -0.1 + 0.08 * Math.sin((w.f || 0) * 0.15), s.flip[1]); H.sbFlip.rotation.x = 0.12 * Math.sin((w.f || 0) * 0.11); }
      H.sbBoats.forEach((b, i) => { b.visible = s.boats !== false; b.position.y = -0.62 + 0.035 * Math.sin((w.f || 0) * 0.05 + i * 2); b.rotation.z = 0.03 * Math.sin((w.f || 0) * 0.04 + i * 1.7); b.rotation.x = 0.015 * Math.sin((w.f || 0) * 0.033 + i); });
      if (s.sabayMove != null) { H.sbSabay.position.set(2.95 + s.sabayMove[0], -0.62 + 0.03 * Math.sin((w.f || 0) * 0.05), s.sabayMove[1]); H.sbSabay.rotation.y = (s.sabayMove[2] ?? 0) * Math.PI / 180; } else { H.sbSabay.position.set(2.95, -0.62 + 0.03 * Math.sin((w.f || 0) * 0.05), 0.0); H.sbSabay.rotation.y = 0; }
      const c = s.car; H.sbCar.visible = !!c; if (c) { H.sbCar.position.set(c[0], 0, c[1]); H.sbCar.rotation.y = (c[2] || 0) * Math.PI / 180; }
      H.sbStall.visible = s.stall !== false; H.sbSpill.visible = !!s.spill; };
  }
  // ===================== "KAYA KO PA, 'NAK" =====================
  // klaba: Rosa's backyard labahan (house wall at z -4.4, clotheslines at z -2.2 / -3.0, the basin in front of her low stool, the radio stool, the poso)
  // kpista: the 1998 fiesta stage (deck top y 0.8, front edge z -0.8), banderitas over the crowd, string lights
  // kkalye: the barrio road along z (school gate arch at z -10), houses at x +-4.6; flood water (y 0.45) toggled
  // kopis: the school cashier window (local x 0) and the Manila engineering office (local x 10)
  // kbus: the night terminal: platform at x < 0.5, the bus at x 0.6..3.0 (z -5..5, floor y 1.0, windows on its -x side)
  // kradyo: the town radio studio (local x 0) and the new free laundry "LABAHAN AT AWITAN NI ROSA" (local x 14)
  { const K = H.kk = {}; const sw = []; K.sway = sw; const dyn = (o) => { o.traverse((m) => { if (m.isMesh) m.userData.dyn = true; }); return o; };
    const dirt = (c1, c2, c3, rep) => { const t = ctex(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); noise(g, w, h, 2600, [c2, c3]); }, true); t.repeat.set(rep, rep); return t; };
    const bamboo = ctex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#c8a868' : '#b8945a'; g.fillRect(x, 0, 16, h); g.fillStyle = '#9a7a44'; for (let y = 20; y < h; y += 64) g.fillRect(x, y + (x % 32), 16, 4); } }, true);
    const yero = ctex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#7a8288'); gr.addColorStop(0.5, '#b8c0c4'); gr.addColorStop(1, '#7a8288'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
      g.fillStyle = 'rgba(150,70,30,0.35)'; for (let i = 0; i < 18; i++) g.fillRect((i * 53) % w, (i * 37) % h, 22, 14); }, true);
    const clothCol = ['#e8486a', '#2a6aa8', '#f2c84a', '#3a8a5a', '#fbfbf8', '#c86a9a', '#8a3a2a', '#5ab4d8', '#f28a3a'];
    // a hanging piece of laundry: shirt / towel / dress on a line; sways (H.kk.sway)
    const laundry = (parent, x, y, z, i, kind = i % 3) => { const g = group({ parent, x, y, z }); const c = clothCol[i % clothCol.length]; const m = toon(c, null, { side: THREE.DoubleSide });
      if (kind === 0) { plane(0.46, 0.5, m, { parent: g, y: -0.27 }); for (const s of [-1, 1]) { const sl = plane(0.18, 0.16, m, { parent: g, x: s * 0.3, y: -0.1 }); sl.rotation.z = s * 0.5; } }
      else if (kind === 1) plane(0.36, 0.62, m, { parent: g, y: -0.32 });
      else { const d = plane(0.5, 0.78, m, { parent: g, y: -0.4 }); }
      for (const s of [-0.16, 0.16]) tbox(0.02, 0.05, 0.02, toon('#d8c89a'), { parent: g, x: s, y: -0.01, cast: false });
      g.userData.ph = i * 1.37; sw.push(g); return g; };
    const nipaWall = (parent, x, z, w, h, ry = 0) => { const g = group({ parent, x, z, ry }); tbox(w, h, 0.12, toon('#ffffff', bamboo), { parent: g, y: h / 2 });
      const r = tbox(w + 0.8, 0.04, 1.6, toon('#ffffff', yero), { parent: g, y: h + 0.35, z: 0.55 }); r.rotation.x = 0.42; return g; };

    // ================= klaba (the backyard labahan) =================
    { const G = group({ parent: root, x: X.klaba }); K.laba = G;
      plane(40, 30, toon('#ffffff', dirt('#9a8a5e', '#8a7a4e', '#7a9a4a', 10)), { parent: G, rx: -Math.PI / 2, y: 0.001 });
      // the back of Rosa's house: bamboo wall, yero eave, back door, window, steps, a water drum
      { const hw = nipaWall(G, 0, -4.4, 7.0, 2.6); tbox(0.9, 1.9, 0.06, toon('#ffffff', T.wood()), { parent: hw, x: 1.6, y: 0.95, z: 0.08 }); tbox(1.1, 0.16, 0.5, toon('#8a6a48'), { parent: hw, x: 1.6, y: 0.08, z: 0.35 });
        tbox(1.0, 0.7, 0.04, toon('#3a2a1a'), { parent: hw, x: -1.4, y: 1.6, z: 0.08 }); for (const xx of [-1.65, -1.4, -1.15]) tbox(0.03, 0.7, 0.05, toon('#6a4a2a'), { parent: hw, x: xx, y: 1.6, z: 0.1 });
        cyl(0.3, 0.3, 0.85, toon('#2a6ab0'), { parent: G, x: -3.0, y: 0.43, z: -3.9 }); }
      // bamboo fence on the sides
      for (const sx of [-6, 6]) for (let z = -4.2; z < 5; z += 0.16) if (sx < 0 || z < 2.15 || z > 3.25) cyl(0.04, 0.04, 1.3, toon(((z * 10) | 0) % 2 ? '#b8945a' : '#c8a868'), { parent: G, x: sx, y: 0.65, z, cast: false });
      for (const y of [0.4, 1.0]) { cyl(0.03, 0.03, 9.2, toon('#8a6a3a'), { parent: G, x: -6, y, z: 0.4, rx: Math.PI / 2, cast: false }); cyl(0.03, 0.03, 6.35, toon('#8a6a3a'), { parent: G, x: 6, y, z: -1.02, rx: Math.PI / 2, cast: false }); cyl(0.03, 0.03, 1.75, toon('#8a6a3a'), { parent: G, x: 6, y, z: 4.12, rx: Math.PI / 2, cast: false }); }
      // the gate gap on the right fence is at z 2.2..3.2 (Aling Tess comes in there)
      // clotheslines: posts at x +-3.4, lines at z -2.2 and -3.0, y 1.75
      for (const lz of [-2.2, -3.0]) { for (const sx of [-3.4, 3.4]) cyl(0.05, 0.06, 1.85, toon('#6a4a2a'), { parent: G, x: sx, y: 0.92, z: lz }); cyl(0.008, 0.008, 6.8, toon('#e8e2d2'), { parent: G, y: 1.76, z: lz, rz: Math.PI / 2, cast: false });
        for (let i = 0; i < 9; i++) laundry(G, -3.0 + i * 0.75, 1.76, lz, i + (lz < -2.5 ? 4 : 0)); }
      // the washing place: the big basin in front of Rosa's low stool, the rinse basin, a basket of clothes, the radio stool, the poso + bucket
      const basin = (x, z, r, c, water, suds) => { const b = group({ parent: G, x, z }); const m = toon(c, null, { side: THREE.DoubleSide }); cyl(r, r * 0.8, 0.24, m, { parent: b, y: 0.12, open: true }); cyl(r * 0.8, r * 0.8, 0.01, toon(c), { parent: b, y: 0.006 });
        const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 6, 28), toon(c)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.24; b.add(rim);
        const wt = cyl(r * 0.96, r * 0.96, 0.01, toon(water), { parent: b, y: 0.19, cast: false }); b.userData.water = wt;
        if (suds) { const sd = group({ parent: b, y: 0.2 }); for (let k = 0; k < 16; k++) sph(0.035 + (k % 3) * 0.012, toon('#fbfbf8'), { parent: sd, x: r * 0.7 * Math.cos(k * 2.4) * (0.3 + (k % 5) * 0.16), z: r * 0.7 * Math.sin(k * 2.4) * (0.3 + (k % 5) * 0.16), cast: false }); b.userData.suds = sd;
          for (let k = 0; k < 4; k++) { const c2 = tbox(0.22, 0.03, 0.16, toon(clothCol[k + 2]), { parent: b, x: 0.1 * Math.cos(k * 1.7), y: 0.205, z: 0.1 * Math.sin(k * 1.7), cast: false }); c2.rotation.y = k; } }
        return b; };
      K.basin = basin(-0.3, 0.12, 0.4, '#2a8ad0', '#cfe8f4', true); K.rinse = basin(0.75, -0.25, 0.34, '#e8486a', '#bcd8e8', false);
      { const bk = group({ parent: G, x: 1.35, z: 0.45 }); cyl(0.26, 0.22, 0.3, toon('#c8a060', null, { side: THREE.DoubleSide }), { parent: bk, y: 0.15, open: true }); for (let k = 0; k < 6; k++) { const c2 = tbox(0.26, 0.06, 0.2, toon(clothCol[k]), { parent: bk, x: 0.06 * Math.sin(k * 2), y: 0.22 + 0.04 * k, z: 0.06 * Math.cos(k * 3) }); c2.rotation.y = k * 0.6; } K.basket = bk; }
      const stool = (x, z, h, w = 0.36) => { const s = group({ parent: G, x, z }); tbox(w, 0.04, 0.26, toon('#ffffff', T.wood()), { parent: s, y: h }); for (const sx of [-w / 2 + 0.04, w / 2 - 0.04]) tbox(0.04, h, 0.22, toon('#5a3a1e'), { parent: s, x: sx, y: h / 2 }); return s; };
      K.rStool = stool(-0.3, -0.5, 0.26); K.radioStool = stool(-1.0, -0.45, 0.36, 0.42); K.pStool = stool(1.05, 0.95, 0.3, 0.4);
      { const p = group({ parent: G, x: 2.2, z: -1.3 }); cyl(0.07, 0.08, 0.9, toon('#3a5a4a'), { parent: p, y: 0.45 }); tbox(0.06, 0.06, 0.5, toon('#2a4a3a'), { parent: p, y: 0.95, z: 0.2, rx: -0.4 }); cyl(0.03, 0.03, 0.16, toon('#2a4a3a'), { parent: p, y: 0.8, z: -0.1, rx: Math.PI / 2 });
        tbox(0.6, 0.06, 0.6, toon('#8e8a80'), { parent: p, y: 0.03 }); cyl(0.14, 0.11, 0.26, toon('#c8c8c0', null, { side: THREE.DoubleSide }), { parent: p, y: 0.19, z: -0.2, open: true }); }
      // banana plants + a papaya
      const banana = (x, z, s) => { const b = group({ parent: G, x, z }); b.scale.setScalar(s); cyl(0.09, 0.12, 1.6, toon('#7a9a4a'), { parent: b, y: 0.8 }); for (let k = 0; k < 6; k++) { const a = k * 1.05; const l = tbox(0.32, 0.02, 1.4, toon(k % 2 ? '#4a9a3a' : '#3a8a32'), { parent: b, x: Math.cos(a) * 0.55, y: 1.7, z: Math.sin(a) * 0.55 }); l.rotation.set(0.6 * Math.sin(a), -a + Math.PI / 2, 0.6 * Math.cos(a)); l.userData.r0 = l.rotation.clone(); (K.leaves ||= []).push(l); } };
      banana(-4.6, -2.0, 1.1); banana(4.6, -1.4, 1.0); banana(-5.2, 2.4, 0.9); banana(4.9, 3.6, 1.05);
      // chickens that keep pecking around the yard
      K.hens = []; for (let i = 0; i < 3; i++) { const h = group({ parent: G }); const c = i === 1 ? '#fbf6ec' : '#a8582a'; const b = sph(0.13, toon(c), { parent: h, y: 0.2 }); b.scale.set(0.8, 0.8, 1.2); const hd = group({ parent: h, y: 0.3, z: 0.12 }); sph(0.06, toon(c), { parent: hd }); cone(0.02, 0.06, toon('#e8b830'), { parent: hd, z: 0.07, rx: Math.PI / 2 }); tbox(0.02, 0.05, 0.05, toon('#d8302a'), { parent: hd, y: 0.06 });
        const tl = tbox(0.05, 0.14, 0.08, toon(i === 1 ? '#e8e2d2' : '#3a2a1a'), { parent: h, y: 0.3, z: -0.14, rx: -0.4 }); for (const s of [-0.04, 0.04]) cyl(0.008, 0.008, 0.12, toon('#e8b830'), { parent: h, x: s, y: 0.06, cast: false }); h.userData = { hd, i }; K.hens.push(h); }
      // soap bubbles drifting up from the basin
      K.bub = []; for (let i = 0; i < 10; i++) { const b = sph(0.025 + (i % 3) * 0.008, new THREE.MeshPhongMaterial({ color: '#f4fbff', transparent: true, opacity: 0.55, shininess: 120 }), { parent: G, cast: false }); b.userData.noND = true; K.bub.push(b); }
      // the night lamp on a post (line 35)
      { const lp = group({ parent: G, x: 0.9, z: -1.4 }); cyl(0.04, 0.05, 2.5, toon('#5a4228'), { parent: lp, y: 1.25 }); const gl = sph(0.07, unlit('#fff2c4'), { parent: lp, x: -0.25, y: 2.35, cast: false }); gl.userData.noND = true; tbox(0.3, 0.03, 0.03, toon('#5a4228'), { parent: lp, x: -0.13, y: 2.45 });
        const L = new THREE.PointLight('#ffd8a0', 0, 9, 1.3); L.position.set(0.65, 2.3, -1.4); G.add(L); L.userData.base = 2.4; H.lights.push(L); K.labaL = L; K.labaBulb = gl; }
      // a moon for the night shots
      K.moonL = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ color: '#fbf4d8', fog: false })); K.moonL.position.set(-6, 9, -24); G.add(K.moonL); K.moonL.userData.noND = true;
    }

    // ================= kpista (the fiesta stage, 1998) =================
    { const G = group({ parent: root, x: X.kpista }); K.pista = G;
      plane(40, 30, toon('#ffffff', dirt('#8e8a80', '#9a968c', '#828076', 10)), { parent: G, rx: -Math.PI / 2, y: 0.001 });
      tbox(4.6, 0.8, 2.6, toon('#ffffff', T.wood()), { parent: G, y: 0.4, z: -2.1 }); tbox(4.6, 0.05, 0.06, toon('#f2c230'), { parent: G, y: 0.8, z: -0.8 });
      const skirt = ctex(512, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f2f0ea' : '#c8302a'; g.fillRect(x, 0, 32, h); } }); plane(4.6, 0.78, toon('#ffffff', skirt), { parent: G, y: 0.4, z: -0.79 });
      for (let k = 0; k < 3; k++) tbox(0.9, 0.2 + k * 0.2, 0.3, toon('#8a6a48'), { parent: G, x: 2.75, y: 0.1 + k * 0.1, z: -1.3 - k * 0.3 });
      // backdrop + banner
      tbox(5.2, 3.2, 0.1, toon('#1e3a6a'), { parent: G, y: 2.0, z: -3.4 }); for (let i = 0; i < 9; i++) { const st = tbox(0.08, 2.6, 0.02, toon(i % 2 ? '#f2c230' : '#e8486a'), { parent: G, x: -2.2 + i * 0.55, y: 1.9, z: -3.33, cast: false }); }
      K.pistaBan = plane(3.8, 0.75, new THREE.MeshBasicMaterial({ map: sign('PISTA NG BARYO', '1998', 3.8, 0.75, '#fbf2d8', '#c8302a') }), { parent: G, y: 3.0, z: -3.32 }); H.texts.push(K.pistaBan);
      // speakers, the mic stand, a small trophy table
      for (const sx of [-2.5, 2.5]) { tbox(0.5, 0.9, 0.45, toon('#1a1a1e'), { parent: G, x: sx, y: 1.25, z: -2.6 }); for (const y of [1.05, 1.45]) cyl(0.14, 0.14, 0.02, toon('#3a3a42'), { parent: G, x: sx, y, z: -2.37, rx: Math.PI / 2 }); }
      { const ms = group({ parent: G, x: 0, y: 0.8, z: -1.35 }); K.micStand = ms; cyl(0.15, 0.15, 0.02, toon('#2a2a30'), { parent: ms, y: 0.01 }); cyl(0.012, 0.012, 1.4, toon('#3a3a42'), { parent: ms, y: 0.7 }); const hd = group({ parent: ms, y: 1.4, z: 0.04 }); cyl(0.02, 0.016, 0.12, toon('#1a1a1e'), { parent: hd, rx: 1.2 }); sph(0.028, toon('#5a5a62'), { parent: hd, y: 0.03, z: 0.05 }); }
      // banderitas: strings of little flags above the crowd + string lights; they flutter
      K.flags = []; for (let r = 0; r < 4; r++) { const z0 = -0.5 + r * 1.4; cyl(0.006, 0.006, 9, toon('#e8e2d2'), { parent: G, y: 3.35, z: z0, rz: Math.PI / 2, cast: false });
        for (let i = 0; i < 26; i++) { const fl = group({ parent: G, x: -4.4 + i * 0.35, y: 3.35 - 0.12 * Math.sin((i / 25) * Math.PI), z: z0 }); const sh = new THREE.Shape(); sh.moveTo(-0.11, 0); sh.lineTo(0.11, 0); sh.lineTo(0, -0.24); sh.closePath();
          const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), toon(clothCol[(i + r) % clothCol.length], null, { side: THREE.DoubleSide })); fl.add(m); fl.userData.ph = i * 0.7 + r; K.flags.push(fl); } }
      for (const sx of [-4.5, 4.5]) for (const z of [-0.5, 3.7]) cyl(0.05, 0.06, 3.5, toon('#6a4a2a'), { parent: G, x: sx, y: 1.75, z });
      K.pistaBulbs = []; for (let i = 0; i < 14; i++) { const b = sph(0.04, unlit(['#fff2a0', '#ffb0b0', '#b0e0ff'][i % 3]), { parent: G, x: -2.3 + i * 0.35, y: 2.6 - 0.15 * Math.sin((i / 13) * Math.PI), z: -3.25, cast: false }); b.userData.noND = true; K.pistaBulbs.push(b); }
      for (const [x, z] of [[-1.8, -1.0], [1.8, -1.0], [0, 1.5]]) { const L = new THREE.PointLight('#ffd8a0', 0, 9, 1.2); L.position.set(x, 3.0, z); G.add(L); L.userData.base = 2.2; H.lights.push(L); }
      // nipa houses + palms in the dark around the plaza
      for (const [x, z] of [[-7.5, -4], [7.5, -4.5], [-8, 3]]) { const h = group({ parent: G, x, z }); tbox(3, 2.4, 2.4, toon('#ffffff', bamboo), { parent: h, y: 1.2 }); const rf = cone(2.5, 1.2, toon('#8a6a3a'), { parent: h, y: 3.0, seg: 4 }); rf.rotation.y = Math.PI / 4; }
      K.moonP = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshBasicMaterial({ color: '#fbf4d8', fog: false })); K.moonP.position.set(5, 8, -22); G.add(K.moonP); K.moonP.userData.noND = true;
    }

    // ================= kkalye (the barrio road + the school gate; flood) =================
    { const G = group({ parent: root, x: X.kkalye }); K.kalye = G;
      plane(40, 40, toon('#ffffff', dirt('#7a8a4a', '#6a7a3e', '#8a9a5a', 12)), { parent: G, rx: -Math.PI / 2, y: 0.0 });
      { const rd = ctex(256, 256, (g, w, h) => { g.fillStyle = '#a8a49a'; g.fillRect(0, 0, w, h); noise(g, w, h, 1800, ['#9a968c', '#b6b2a8', '#8e8a80']); g.fillStyle = '#8a867c'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 2); }, true); rd.repeat.set(1, 8); plane(4.4, 30, toon('#ffffff', rd), { parent: G, rx: -Math.PI / 2, y: 0.004, z: -2 }); }
      const house = (x, z, ry, c, roof) => { const h = group({ parent: G, x, z, ry }); tbox(3.0, 2.5, 2.6, toon(c), { parent: h, y: 1.25 }); const rf = tbox(3.6, 0.05, 1.7, toon('#ffffff', yero), { parent: h, y: 2.75, z: 0.55 }); rf.rotation.x = 0.35; const rf2 = tbox(3.6, 0.05, 1.7, toon('#ffffff', yero), { parent: h, y: 2.75, z: -0.55 }); rf2.rotation.x = -0.35;
        tbox(0.8, 1.9, 0.04, toon(roof), { parent: h, x: 0.6, y: 0.95, z: 1.31 }); tbox(0.8, 0.6, 0.04, toon('#2a3a4a'), { parent: h, x: -0.7, y: 1.5, z: 1.31 }); tbox(0.95, 0.06, 0.12, toon('#e8e2d2'), { parent: h, x: -0.7, y: 1.18, z: 1.34 });
        for (let i = 0; i < 6; i++) cyl(0.03, 0.03, 0.9, toon('#e8e2d2'), { parent: h, x: -1.3 + i * 0.5, y: 0.45, z: 1.9, cast: false }); cyl(0.02, 0.02, 2.6, toon('#e8e2d2'), { parent: h, y: 0.85, z: 1.9, rz: Math.PI / 2, cast: false }); return h; };
      [[-4.8, 5.0, 90, '#e8d8a8', '#6a8aa8'], [-4.8, 0.6, 90, '#c8e0c8', '#a8584a'], [-4.8, -3.8, 90, '#f2c8b8', '#4a6a8a'], [4.8, 4.0, -90, '#d8e8f2', '#8a5a3a'], [4.8, -0.4, -90, '#f2e2a8', '#3a7a5a'], [4.8, -4.8, -90, '#e8c8e0', '#6a4a7a']].forEach((a) => house(...a));
      for (const [x, z] of [[-3.2, 7.5], [3.3, 6.8], [-3.3, -6.5], [3.4, -7.2]]) { const p = group({ parent: G, x, z }); for (let k = 0; k < 9; k++) cyl(0.12, 0.13, 0.55, toon(k % 2 ? '#8a6a4a' : '#7a5a3a'), { parent: p, y: 0.27 + k * 0.52 });
        for (let k = 0; k < 7; k++) { const a = k * 0.9; const l = tbox(0.45, 0.03, 2.0, toon(k % 2 ? '#3f8a3a' : '#2f7a34'), { parent: p, x: Math.cos(a) * 0.8, y: 4.5, z: Math.sin(a) * 0.8 }); l.rotation.set(0.5 * Math.sin(a), -a + Math.PI / 2, 0.5 * Math.cos(a)); l.userData.r0 = l.rotation.clone(); (K.leaves ||= []).push(l); } }
      // the school gate: two pillars and an arch with the sign, a fence, the school building behind
      { const sg = group({ parent: G, z: -10 }); for (const sx of [-2.4, 2.4]) tbox(0.5, 3.0, 0.5, toon('#e8e2d2'), { parent: sg, x: sx, y: 1.5 }); tbox(5.4, 0.7, 0.4, toon('#2a5a9a'), { parent: sg, y: 3.3 });
        K.gateS = plane(4.8, 0.55, new THREE.MeshBasicMaterial({ map: sign('PAARALAN NG BARYO', '', 4.8, 0.55, '#2a5a9a', '#fbf2d8') }), { parent: sg, y: 3.3, z: 0.21 }); H.texts.push(K.gateS);
        for (const sx of [-1, 1]) for (let x = 2.8; x < 9; x += 0.3) cyl(0.025, 0.025, 1.6, toon('#2a4a6a'), { parent: sg, x: sx * x, y: 0.8, cast: false });
        const sb = tbox(14, 3.6, 3, toon('#f2e2b8'), { parent: sg, y: 1.8, z: -5.5 }); for (let i = 0; i < 7; i++) tbox(1.0, 0.9, 0.04, toon('#5a8ab0'), { parent: sg, x: -6 + i * 2, y: 2.0, z: -3.98 }); tbox(14.4, 0.2, 3.4, toon('#c8402a'), { parent: sg, y: 3.7, z: -5.5 });
        cyl(0.03, 0.03, 4.5, toon('#c8ccd2'), { parent: sg, x: 4.2, y: 2.25, z: -2.5 }); K.flagPH = plane(0.9, 0.5, toon('#2a4aa8', null, { side: THREE.DoubleSide }), { parent: sg, x: 4.66, y: 4.2, z: -2.5 }); }
      // flood water: a brown sheet over everything at y 0.45 (ripples slide); rain from the world rain
      { const wt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#7a6a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,210,180,0.28)'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, 7); g.stroke(); } }, true); wt.repeat.set(6, 10);
        K.flood = plane(24, 34, new THREE.MeshPhongMaterial({ map: wt, transparent: true, opacity: 0.9, shininess: 60 }), { parent: G, rx: -Math.PI / 2, y: 0.45, z: -2 }); K.floodT = wt; K.flood.visible = false;
        K.ripple = []; for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.01, 4, 24), new THREE.MeshBasicMaterial({ color: '#d8ccb0', transparent: true, opacity: 0.6 })); r.rotation.x = Math.PI / 2; G.add(r); r.visible = false; K.ripple.push(r); } }
      // Rosa's bayong of laundry hanging on a fence for the gate scene? no: she carries it (prop). A tricycle parked
      K.trikeK = mkTrike(G); K.trikeK.position.set(-3.0, 0, 2.2); K.trikeK.rotation.y = Math.PI;
    }

    // ================= kopis: the school cashier (local x 0) + the Manila office (local x 10) =================
    { const G = group({ parent: root, x: X.kopis }); K.opis = G;
      { const R = room(G, 0, 6, 4, 3.0, T.wall('#e8e2c8'), T.tiles(), [6, 4]);
        // the cashier booth: a wall with the window (the booth behind it is a small room)
        tbox(2.0, 3.0, 0.15, toon('#ffffff', T.wall('#d8d0b0')), { parent: R, x: -1.6, y: 1.5, z: -0.9 }); tbox(2.0, 3.0, 0.15, toon('#ffffff', T.wall('#d8d0b0')), { parent: R, x: 1.6, y: 1.5, z: -0.9 });
        tbox(1.2, 1.05, 0.15, toon('#ffffff', T.wall('#d8d0b0')), { parent: R, y: 0.52, z: -0.9 }); tbox(1.2, 1.15, 0.15, toon('#ffffff', T.wall('#d8d0b0')), { parent: R, y: 2.42, z: -0.9 });
        tbox(1.25, 0.05, 0.4, toon('#8a6a48'), { parent: R, y: 1.07, z: -0.85 }); for (let k = 0; k < 7; k++) cyl(0.008, 0.008, 0.8, toon('#c8ccd2'), { parent: R, x: -0.54 + k * 0.18, y: 1.5, z: -0.85, cast: false });
        K.cashS = plane(1.6, 0.36, new THREE.MeshBasicMaterial({ map: sign('CASHIER', '', 1.6, 0.36, '#2a5a9a', '#fbf2d8') }), { parent: R, y: 2.3, z: -0.81 }); H.texts.push(K.cashS);
        tbox(0.9, 0.75, 0.5, toon('#8a6a48'), { parent: R, y: 0.38, z: -1.35 }); tbox(0.4, 0.3, 0.3, toon('#e8e8e2'), { parent: R, x: 0.2, y: 0.9, z: -1.4 });
        // bulletin board and a bench for the queue
        { const bb = group({ parent: R, x: -2.2, y: 1.6, z: -0.8 }); tbox(1.1, 0.8, 0.04, toon('#a8784a'), { parent: bb }); for (let k = 0; k < 6; k++) tbox(0.22, 0.28, 0.01, toon(['#fbfbf8', '#f2e2a8', '#c8e0f2'][k % 3]), { parent: bb, x: -0.38 + (k % 3) * 0.38, y: k < 3 ? 0.18 : -0.18, z: 0.025, cast: false }); }
        bulb(R, 0, 2.8, 0.4, H, 2.4, '#f0f6ff', 8);
      }
      { const R = room(G, 10, 4.6, 3.8, 3.0, T.wall('#dfe6ea'), T.tiles(), [5, 4]); K.office = R;
        const day = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ec4ea'); gr.addColorStop(1, '#d8ecf6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
          for (let i = 0; i < 12; i++) { const bx = i * 46 - 10, bh = 150 + ((i * 97) % 220); g.fillStyle = ['#8a9aaa', '#a8b4c0', '#7a8a9a'][i % 3]; g.fillRect(bx, h - bh, 42, bh); g.fillStyle = 'rgba(220,240,255,0.6)'; for (let y = h - bh + 10; y < h; y += 20) for (let x = bx + 5; x < bx + 38; x += 10) g.fillRect(x, y, 6, 10); }
          g.strokeStyle = '#e8a83a'; g.lineWidth = 6; g.beginPath(); g.moveTo(380, h); g.lineTo(380, 120); g.lineTo(500, 120); g.stroke(); });
        K.offWinD = windowAt(R, 0.4, 1.6, -1.82, 1.8, 1.1, day); K.offWinN = windowAt(R, 0.4, 1.6, -1.815, 1.8, 1.1, winCity()); K.offWinN.visible = false;
        const dk = group({ parent: R, x: 0, z: -0.55 }); tbox(1.5, 0.05, 0.75, toon('#c8b08a'), { parent: dk, y: 0.75 }); for (const sx of [-0.7, 0.7]) tbox(0.05, 0.75, 0.7, toon('#6a5a4a'), { parent: dk, x: sx, y: 0.375 });
        { const lp = group({ parent: dk, x: -0.25, y: 0.775 }); tbox(0.4, 0.02, 0.28, toon('#3a3a42'), { parent: lp }); const sc = tbox(0.4, 0.26, 0.015, toon('#3a3a42'), { parent: lp, y: 0.13, z: -0.14, rx: -0.2 }); tbox(0.36, 0.22, 0.004, unlit('#cfe4f8'), { parent: lp, y: 0.13, z: -0.13, rx: -0.2, cast: false }); }
        { const bp = plane(0.62, 0.42, toon('#ffffff', ctex(256, 180, (g, w, h) => { g.fillStyle = '#2a5a9a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8f2ff'; g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40); g.strokeRect(50, 50, 80, 60); g.strokeRect(140, 40, 70, 90); g.beginPath(); g.moveTo(20, 140); g.lineTo(w - 20, 140); g.stroke(); })), { parent: dk, x: 0.35, y: 0.778, rx: -Math.PI / 2 }); }
        K.hatDesk = mkHelmet(dk); K.hatDesk.position.set(0.6, 0.86, -0.22); K.hatDesk.rotation.y = 0.6;
        const ch = group({ parent: R, x: 0, z: -1.15 }); tbox(0.5, 0.06, 0.48, toon('#2a2a30'), { parent: ch, y: 0.48 }); tbox(0.5, 0.6, 0.06, toon('#2a2a30'), { parent: ch, y: 0.82, z: -0.24 }); cyl(0.03, 0.03, 0.45, toon('#5a5a62'), { parent: ch, y: 0.24 });
        for (const [x, y, c] of [[-1.6, 1.7, '#fbfbf8'], [-1.0, 1.6, '#f2e2a8'], [1.7, 1.7, '#c8e0f2']]) { const pp = plane(0.5, 0.65, toon('#ffffff', ctex(128, 160, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a5a9a'; g.lineWidth = 2; for (let y = 20; y < h; y += 16) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); } })), { parent: R, x, y, z: -1.82 }); }
        tbox(0.5, 1.8, 0.45, toon('#8a8c90'), { parent: R, x: 1.9, y: 0.9, z: -1.5 }); bulb(R, 0, 2.8, 0, H, 2.4, '#f0f6ff', 8);
        // a plant that leans in the aircon breeze
        { const pl = group({ parent: R, x: -1.8, z: -1.3 }); cyl(0.16, 0.12, 0.3, toon('#c8643a'), { parent: pl, y: 0.15 }); for (let k = 0; k < 7; k++) { const l = tbox(0.08, 0.02, 0.55, toon('#3a8a3a'), { parent: pl, x: 0.15 * Math.cos(k), y: 0.5 + 0.05 * k, z: 0.15 * Math.sin(k) }); l.rotation.set(0.7 * Math.sin(k), k, 0.5); l.userData.r0 = l.rotation.clone(); (K.leaves ||= []).push(l); } }
      }
    }

    // ================= kbus: the bus terminal at night (rain) =================
    { const G = group({ parent: root, x: X.kbus }); K.busG = G;
      { const cc = ctex(256, 256, (g, w, h) => { g.fillStyle = '#6a6a6e'; g.fillRect(0, 0, w, h); noise(g, w, h, 1600, ['#5e5e62', '#76767a']); g.fillStyle = '#e8c83a'; g.fillRect(w - 18, 0, 10, h); }, true); cc.repeat.set(2, 10); plane(6, 40, toon('#ffffff', cc), { parent: G, rx: -Math.PI / 2, y: 0.003, x: -2.6 }); }
      { const as = ctex(256, 256, (g, w, h) => { g.fillStyle = '#2a2c34'; g.fillRect(0, 0, w, h); noise(g, w, h, 2000, ['#24262e', '#34363e']); }, true); as.repeat.set(6, 12); plane(20, 40, toon('#ffffff', as), { parent: G, rx: -Math.PI / 2, y: 0.001, x: 9.5 }); }
      // canopy over the platform
      for (const z of [-6, -2, 2, 6]) cyl(0.07, 0.07, 3.4, toon('#3a4a5a'), { parent: G, x: -3.4, y: 1.7, z }); tbox(3.6, 0.1, 14, toon('#5a6a7a'), { parent: G, x: -2.0, y: 3.45, z: 0 });
      K.termS = plane(2.4, 0.42, new THREE.MeshBasicMaterial({ map: sign('TERMINAL', 'PAPUNTANG MAYNILA', 2.4, 0.42, '#c8302a', '#fbf2d8') }), { parent: G, x: -1.0, y: 3.0, z: -3.2, ry: Math.PI / 2 }); H.texts.push(K.termS);
      for (const z of [-4.5, 0, 4.5]) { const b = group({ parent: G, x: -3.0, z }); tbox(0.5, 0.05, 1.6, toon('#2a6ab0'), { parent: b, y: 0.45 }); tbox(0.06, 0.45, 1.5, toon('#2a2a30'), { parent: b, x: -0.2, y: 0.7 }); for (const zz of [-0.7, 0.7]) tbox(0.45, 0.45, 0.05, toon('#3a3a42'), { parent: b, y: 0.22, z: zz }); }
      for (const z of [-4, 1, 6]) { const L = new THREE.PointLight('#f8f0d8', 0, 9, 1.3); L.position.set(-2.0, 3.2, z); G.add(L); L.userData.base = 2.0; H.lights.push(L); const gl = tbox(0.6, 0.04, 0.12, unlit('#fff8e0'), { parent: G, x: -2.0, y: 3.38, z, cast: false }); gl.userData.noND = true; }
      // the bus: panels (so the windows are open holes), seats inside, the front sign, lights; moves along -z in the last shot
      { const B = group({ parent: G, x: 1.8 }); K.bus = B; const bw = 2.4, L = 10, x0 = -bw / 2; const body = toon('#f2f2ee'), str = toon('#2a5aa8'), red = toon('#c8302a');
        tbox(bw, 0.12, L, toon('#3a3a42'), { parent: B, y: 1.0 }); tbox(bw, 0.1, L, body, { parent: B, y: 3.1 });
        tbox(0.06, 1.35, L, body, { parent: B, x: x0, y: 1.0 + 0.0 }); tbox(0.06, 0.4, L, body, { parent: B, x: x0, y: 2.9 }); tbox(0.065, 0.14, L, str, { parent: B, x: x0, y: 1.45 }); tbox(0.065, 0.08, L, red, { parent: B, x: x0, y: 1.28 });
        for (let z = -L / 2 + 0.6; z <= L / 2; z += 1.25) tbox(0.07, 1.0, 0.12, body, { parent: B, x: x0, y: 2.2, z });
        tbox(0.06, 2.4, L, body, { parent: B, x: -x0, y: 1.9 }); tbox(bw, 2.4, 0.06, body, { parent: B, y: 1.9, z: L / 2 }); tbox(bw, 0.9, 0.06, body, { parent: B, y: 1.25, z: -L / 2 }); tbox(bw, 1.0, 0.04, new THREE.MeshPhongMaterial({ color: '#2a3a4a', transparent: true, opacity: 0.6 }), { parent: B, y: 2.3, z: -L / 2 });
        tbox(bw, 0.55, L, toon('#1a1a1e'), { parent: B, y: 0.42 }); for (const z of [-3.4, 3.2]) for (const sx of [-1, 1]) cyl(0.48, 0.48, 0.3, toon('#1a1a1e'), { parent: B, x: sx * 1.05, y: 0.48, z, rz: Math.PI / 2 });
        K.busS = plane(1.8, 0.3, new THREE.MeshBasicMaterial({ map: sign('MAYNILA', '', 1.8, 0.3, '#1a1a1e', '#ffb030') }), { parent: B, y: 2.95, z: -L / 2 - 0.04, ry: Math.PI }); H.texts.push(K.busS);
        for (const sx of [-0.85, 0.85]) { const hl = sph(0.12, unlit('#fff6d8'), { parent: B, x: sx, y: 0.95, z: -L / 2 - 0.03, cast: false }); hl.userData.noND = true; const tl = tbox(0.2, 0.25, 0.04, unlit('#ff3a2a'), { parent: B, x: sx, y: 1.2, z: L / 2 + 0.03, cast: false }); tl.userData.noND = true; }
        for (let z = -3.8; z < 4.6; z += 1.25) for (const sx of [-0.62, 0.62]) { const s = group({ parent: B, x: sx, y: 1.06, z }); tbox(0.85, 0.12, 0.5, toon('#2a4a8a'), { parent: s, y: 0.38 }); tbox(0.85, 0.75, 0.1, toon('#2a4a8a'), { parent: s, y: 0.75, z: 0.26 }); tbox(0.06, 0.38, 0.4, toon('#3a3a42'), { parent: s, y: 0.19 }); }
        { const L2 = new THREE.PointLight('#e8f0ff', 0, 6, 1.4); L2.position.set(0, 2.9, 0); B.add(L2); L2.userData.base = 1.4; H.lights.push(L2); }
        dyn(B); }
      K.moonB = null;
    }

    // ================= kradyo: the radio studio (local x 0) + the free laundry (local x 14) =================
    { const G = group({ parent: root, x: X.kradyo }); K.radyoG = G;
      { const foam = ctex(256, 256, (g, w, h) => { g.fillStyle = '#3a3a48'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? '#323240' : '#44445a'; for (let k = 0; k < 4; k++) g.fillRect(x + 2, y + 2 + k * 8, 28, 4); } }, true);
        const R = room(G, 0, 4.4, 3.4, 2.8, foam, T.wood(), [4, 4]); K.studio = R;
        const dk = group({ parent: R, x: 0, z: -0.45 }); tbox(2.4, 0.06, 0.8, toon('#5a3e2a'), { parent: dk, y: 0.76 }); tbox(2.4, 0.74, 0.06, toon('#4a3222'), { parent: dk, y: 0.37, z: 0.36 });
        // console with sliders and blinking lights
        { const cn = group({ parent: dk, y: 0.79, z: -0.12 }); tbox(0.9, 0.06, 0.4, toon('#2a2a30'), { parent: cn }); K.leds = []; for (let i = 0; i < 12; i++) { const l = tbox(0.025, 0.012, 0.025, unlit(i % 4 === 0 ? '#ff4a3a' : '#4af08a'), { parent: cn, x: -0.38 + i * 0.07, y: 0.035, z: -0.12, cast: false }); l.userData.noND = true; K.leds.push(l); }
          K.faders = []; for (let i = 0; i < 8; i++) { const fd = tbox(0.03, 0.02, 0.05, toon('#c8ccd2'), { parent: cn, x: -0.3 + i * 0.085, y: 0.04, z: 0.05 }); K.faders.push(fd); } }
        // two mics on arms
        for (const sx of [-0.28, 0.28]) { const m = group({ parent: dk, x: sx, y: 0.79, z: -0.05 }); cyl(0.06, 0.06, 0.02, toon('#1a1a1e'), { parent: m }); cyl(0.01, 0.01, 0.4, toon('#3a3a42'), { parent: m, y: 0.2 }); const hd = group({ parent: m, y: 0.42, z: 0.12 }); cyl(0.035, 0.03, 0.16, toon('#1a1a1e'), { parent: hd, rx: 1.1 }); tbox(0.01, 0.01, 0.16, toon('#3a3a42'), { parent: m, y: 0.4, z: 0.06 }); }
        K.onAir = group({ parent: R, x: 0, y: 2.25, z: -1.62 }); tbox(0.9, 0.3, 0.06, toon('#1a1a1e'), { parent: K.onAir }); K.onAirL = plane(0.8, 0.22, new THREE.MeshBasicMaterial({ map: sign('ON AIR', '', 0.8, 0.22, '#e02a2a', '#fbfbf8') }), { parent: K.onAir, z: 0.035 }); K.onAirL.userData.noND = true;
        for (const sx of [-0.55, 0.55]) { const c = group({ parent: R, x: sx, z: -1.05 }); tbox(0.48, 0.06, 0.48, toon('#2a2a30'), { parent: c, y: 0.46 }); tbox(0.48, 0.55, 0.06, toon('#2a2a30'), { parent: c, y: 0.76, z: -0.22 }); cyl(0.03, 0.03, 0.44, toon('#5a5a62'), { parent: c, y: 0.22 }); }
        windowAt(R, -2.13, 1.55, -0.2, 1.1, 0.8, winNightP(), Math.PI / 2);
        bulb(R, 0, 2.6, -0.2, H, 2.0, '#ffd8a0', 7);
      }
      // the free laundry, night: the building, the sign, tubs on long tables, radios on the shelves, string lights, the loudspeaker pole
      { const B = group({ parent: G, x: 14 }); K.bldg = B;
        plane(30, 24, toon('#ffffff', dirt('#8e8a80', '#9a968c', '#828076', 10)), { parent: B, rx: -Math.PI / 2, y: 0.002 });
        tbox(8.4, 0.3, 4.0, toon('#e8e2d2'), { parent: B, y: 3.6, z: -3.0 }); tbox(8.4, 3.6, 0.2, toon('#f2e8cc'), { parent: B, y: 1.8, z: -5.0 }); for (const sx of [-4.1, 4.1]) tbox(0.25, 3.6, 4.0, toon('#f2e8cc'), { parent: B, x: sx, y: 1.8, z: -3.0 });
        for (const sx of [-2.8, 0, 2.8]) tbox(0.25, 3.4, 0.25, toon('#2a6ab0'), { parent: B, x: sx, y: 1.7, z: -1.05 }); tbox(8.4, 0.5, 0.25, toon('#2a6ab0'), { parent: B, y: 3.25, z: -1.05 });
        K.bldgS = plane(5.6, 0.8, new THREE.MeshBasicMaterial({ map: sign('LABAHAN AT AWITAN NI ROSA', 'LIBRE PARA SA MGA NANAY NG BARYO', 5.6, 0.8, '#fbf2d8', '#c8302a') }), { parent: B, y: 4.25, z: -1.0 }); H.texts.push(K.bldgS);
        tbox(5.8, 0.95, 0.12, toon('#2a6ab0'), { parent: B, y: 4.25, z: -1.08 });
        for (const sx of [-2.6, 0.0, 2.6]) { const t = group({ parent: B, x: sx, z: -3.4 }); tbox(1.8, 0.06, 0.8, toon('#8a6a48'), { parent: t, y: 0.7 }); for (const [a, b] of [[-0.82, -0.32], [0.82, -0.32], [-0.82, 0.32], [0.82, 0.32]]) tbox(0.06, 0.7, 0.06, toon('#5a3a1e'), { parent: t, x: a, z: b, y: 0.35 });
          for (const bx of [-0.45, 0.45]) { cyl(0.3, 0.24, 0.22, toon(clothCol[(sx * 3 + bx * 4 + 9) % 9 | 0], null, { side: THREE.DoubleSide }), { parent: t, x: bx, y: 0.84, open: true }); cyl(0.28, 0.28, 0.01, toon('#cfe8f4'), { parent: t, x: bx, y: 0.92, cast: false }); } }
        K.radios = []; for (let i = 0; i < 6; i++) { const sh = group({ parent: B, x: -3.3 + i * 1.32, y: 2.25, z: -4.75 }); tbox(0.9, 0.04, 0.35, toon('#8a6a48'), { parent: sh }); const r = mkRadioS(sh, ['#c8302a', '#2a6ab0', '#e8b830', '#3a8a5a', '#c8302a', '#6a3a9a'][i]); r.position.set(0, 0.02, 0); K.radios.push(r); }
        // the loudspeaker pole (the bayan's radio)
        { const p = group({ parent: B, x: 5.6, z: 0.6 }); cyl(0.07, 0.08, 5.0, toon('#5a5a62'), { parent: p, y: 2.5 }); for (const ry of [0.6, -0.9]) { const sp = group({ parent: p, y: 4.6, ry }); cone(0.26, 0.5, toon('#c8ccd2', null, { side: THREE.DoubleSide }), { parent: sp, z: 0.25, rx: -Math.PI / 2, open: true, seg: 16 }); } }
        K.bldgBulbs = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const b = sph(0.045, unlit(['#fff2a0', '#ffb0b0', '#b0e0ff'][(i + r) % 3]), { parent: B, x: -4 + i * 0.53, y: 3.0 - r * 0.25 - 0.18 * Math.sin((i / 15) * Math.PI), z: -0.6 + r * 1.2, cast: false }); b.userData.noND = true; K.bldgBulbs.push(b); }
        for (const [x, z] of [[-2.6, -2.5], [2.6, -2.5], [0, 0.8]]) { const L = new THREE.PointLight('#ffd8a0', 0, 10, 1.2); L.position.set(x, 3.0, z); B.add(L); L.userData.base = 2.4; H.lights.push(L); }
        // houses around + the moon above
        for (const [x, z] of [[-9, -2], [9.5, -3], [-8.5, 5], [8.5, 5.5]]) { const h = group({ parent: B, x, z }); tbox(3, 2.4, 2.4, toon('#ffffff', bamboo), { parent: h, y: 1.2 }); const rf = cone(2.5, 1.2, toon('#8a6a3a'), { parent: h, y: 3.0, seg: 4 }); rf.rotation.y = Math.PI / 4; const w = tbox(0.6, 0.5, 0.04, unlit('#ffd88a'), { parent: h, y: 1.4, z: 1.21, cast: false }); w.userData.noND = true; }
        K.moon = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshBasicMaterial({ color: '#fbf4d8', fog: false })); K.moon.position.set(-6, 11, -26); B.add(K.moon); K.moon.userData.noND = true;
        K.moonGlow = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshBasicMaterial({ color: '#fbf4d8', transparent: true, opacity: 0.18, fog: false })); K.moonGlow.position.set(-6, 11, -26.1); B.add(K.moonGlow); K.moonGlow.userData.noND = true;
      }
    }

    // the house (X.house) dressing for this story: broken radio bits on the floor, a candle on a pandesal, the champorado bowl, the pansit plate,
    // the adobo plate + the note; the door can swing; the chair near the front can be hidden
    { const hs = group({ parent: root, x: X.house }); K.hs = hs;
      K.bits = group({ parent: hs, x: 0.5, z: 0.75 }); for (let k = 0; k < 9; k++) { const b = tbox(0.05 + (k % 3) * 0.04, 0.04, 0.04 + (k % 2) * 0.05, toon(k % 3 ? '#c8302a' : '#2a2a30'), { parent: K.bits, x: 0.4 * Math.cos(k * 2.3) * (0.3 + (k % 4) * 0.2), y: 0.02, z: 0.3 * Math.sin(k * 2.3) * (0.3 + (k % 4) * 0.2) }); b.rotation.y = k; }
        { const ant = cyl(0.005, 0.005, 0.3, toon('#c8ccd2'), { parent: K.bits, x: -0.2, y: 0.01, z: 0.12, rz: Math.PI / 2 }); ant.rotation.y = 0.5; const knob = cyl(0.025, 0.025, 0.02, toon('#1a1a1e'), { parent: K.bits, x: 0.25, y: 0.01, z: -0.1 }); }
        K.bitsPan = group({ parent: K.bits, x: 0.05, z: 0.2 }); mkPandesalC(K.bitsPan, false); K.bits.visible = false;
      K.pdTable = group({ parent: hs, x: 0.32, y: 0.745, z: -0.12 }); K.pdFlame = mkPandesalC(K.pdTable, true); K.pdTable.visible = false;
      K.pansit = mkPlate(hs); K.pansit.position.set(0.75, 0.745, -0.2); K.pansit.visible = false;
      K.adobo = mkPlate(hs); K.adobo.position.set(0.5, 0.745, -0.25); K.adobo.visible = false;
      K.noteT = tbox(0.16, 0.004, 0.11, toon('#fbf6e0'), { parent: hs, x: 0.85, y: 0.748, z: -0.15, cast: false }); K.noteT.visible = false;
      K.puddle = plane(0.8, 0.5, new THREE.MeshBasicMaterial({ color: '#5a6a74', transparent: true, opacity: 0.3 }), { parent: hs, rx: -Math.PI / 2, x: 1.6, y: 0.006, z: 0.7 }); K.puddle.visible = false;
    }

    H.kkUpdate = (w) => { const k = w.kk || {}, f = w.f || 0, st = w.wind || 0;
      if (H.hospStool) H.hospStool.visible = !w.kk;
      sw.forEach((g) => { const u = g.userData; g.rotation.set(0.12 * Math.sin(f * 0.06 + u.ph) * (1 + st * 3), 0.1 * Math.sin(f * 0.045 + u.ph * 1.3), 0.05 * Math.sin(f * 0.07 + u.ph)); });
      (K.leaves || []).forEach((l, i) => { const r = l.userData.r0; l.rotation.set(r.x + 0.05 * Math.sin(f * 0.07 + i * 0.9), r.y + 0.03 * Math.sin(f * 0.05 + i), r.z + 0.04 * Math.sin(f * 0.09 + i * 1.3)); });
      K.flags.forEach((fl) => { const u = fl.userData; fl.rotation.set(0.35 * Math.sin(f * 0.09 + u.ph), 0.25 * Math.sin(f * 0.07 + u.ph * 1.7), 0); });
      K.pistaBulbs.forEach((b, i) => (b.visible = (Math.floor(f / 12) + i) % 4 !== 0)); K.bldgBulbs.forEach((b, i) => (b.visible = (Math.floor(f / 14) + i) % 5 !== 0));
      K.hens.forEach((h) => { const i = h.userData.i, a = f * 0.006 + i * 2.1, r = 1.1 + 0.4 * i; h.position.set(2.0 + Math.cos(a) * r * (i === 2 ? -1 : 1), 0, 1.6 + Math.sin(a * 1.3) * 0.7 - i * 0.6); h.rotation.y = -a + (i === 2 ? Math.PI : 0) + Math.PI / 2; h.userData.hd.rotation.x = (Math.floor(f / 9 + i * 3) % 4 === 0) ? 0.9 : 0.1; });
      K.bub.forEach((b, i) => { const t = ((f * 0.4 + i * 9.3) % 90) / 90; b.visible = !!k.bubbles; b.position.set(-0.3 + 0.25 * Math.sin(i * 2.1) + 0.2 * t * Math.sin(f * 0.02 + i), 0.3 + t * 1.8, 0.12 + 0.2 * Math.cos(i * 1.7)); b.scale.setScalar(1 + t); b.material.opacity = 0.55 * (1 - t); });
      if (K.basin.userData.suds) K.basin.userData.suds.children.forEach((s, i) => { s.position.y = 0.012 * Math.sin(f * 0.2 + i); s.scale.setScalar(0.9 + 0.15 * Math.sin(f * 0.13 + i * 1.7)); });
      K.labaL.userData.base = k.labaNight ? 2.4 : 0; K.labaBulb.visible = !!k.labaNight; K.moonL.visible = !!k.labaNight; K.basket.visible = k.basket !== false && !k.noRinse; K.rinse.visible = !k.noRinse;
      K.flood.visible = !!k.flood; K.floodT.offset.set(f * 0.0007, f * 0.0011); K.ripple.forEach((r, i) => { r.visible = !!k.flood && w.rain > 0; const t = ((f + i * 11) % 40) / 40; r.position.set(-2.2 + (i * 37 % 44) / 10, 0.46, -8 + (i * 53 % 120) / 10); r.scale.setScalar(0.3 + 2.0 * t); r.material.opacity = 0.6 * (1 - t); });
      K.flagPH.rotation.y = 0.25 * Math.sin(f * 0.08); K.trikeK.visible = !k.flood;
      K.offWinD.visible = !k.officeNight; K.offWinN.visible = !!k.officeNight;
      { const b = k.bus || [0, 0]; K.bus.position.set(1.8 + b[0], 0.02 * Math.sin(f * 0.6) * (b[1] ? 1 : 0.2), b[1]); }
      K.leds.forEach((l, i) => (l.visible = (Math.floor(f / (6 + i % 3)) + i) % 3 !== 0)); K.faders.forEach((fd, i) => (fd.position.z = 0.05 + 0.04 * Math.sin(f * 0.03 + i)));
      K.onAirL.material.color.set(Math.floor(f / 20) % 2 ? '#ffffff' : '#ff9090'); K.moonGlow.material.opacity = 0.14 + 0.06 * Math.sin(f * 0.03);
      K.radios.forEach((r, i) => { r.userData.lit.visible = !!k.radiosOn && Math.floor(f / 8 + i) % 2 === 0; r.rotation.z = k.radiosOn ? 0.01 * Math.sin(f * 0.8 + i) : 0; });
      K.bits.visible = !!k.bits; K.pdTable.visible = !!k.pandesal; K.pdFlame.visible = !!k.candleLit; if (K.pdFlame.visible) K.pdFlame.scale.set(1 + 0.12 * Math.sin(f * 0.7), 1 + 0.2 * Math.sin(f * 0.9 + 1), 1);
      K.pansit.visible = !!k.pansit; K.adobo.visible = !!k.adobo; K.noteT.visible = !!k.noteT; K.puddle.visible = !!k.puddle;
      if (H.hChair) H.hChair.visible = !k.noChair;
    };
  }


  // ================= "Hiniram Ko Lang": talyer signs (old / Lito's / Ben at Lito), a notice board on the barrio road, Ben's bicycle in the yard =================
  { const R = H.hr = {}; const G = H.talyerG;
    R.sLito = plane(2.4, 0.5, new THREE.MeshBasicMaterial({ map: sign('TALYER NI LITO', 'MOTOR • KOTSE • VULCANIZING', 2.4, 0.5, '#fff6d8', '#1f6a5a') }), { parent: G, x: 0.6, y: 2.45, z: -2.41 }); H.texts.push(R.sLito);
    R.oLito = plane(3.6, 0.42, new THREE.MeshBasicMaterial({ map: sign('TALYER NI LITO', null, 3.6, 0.42, '#1f6a5a', '#fff6d8') }), { parent: G, y: 2.8, z: 2.6 }); H.texts.push(R.oLito);
    R.sSab = plane(2.4, 0.5, new THREE.MeshBasicMaterial({ map: sign('TALYER NI BEN AT LITO', 'LIBRENG PAARALAN NG MEKANIKO', 2.4, 0.5, '#fff6d8', '#d8642a') }), { parent: G, x: 0.6, y: 2.45, z: -2.4 }); H.texts.push(R.sSab);
    R.oSab = plane(3.6, 0.42, new THREE.MeshBasicMaterial({ map: sign('SABAY TAYO', null, 3.6, 0.42, '#d8642a', '#fff6d8') }), { parent: G, y: 2.8, z: 2.61 }); H.texts.push(R.oSab);
    // the notice board (kkalye local x 2.35, z -5.2), facing the road (-x)
    const kb = R.board = group({ parent: H.kk.kalye, x: 2.35, z: -5.2, ry: -Math.PI / 2 });
    for (const sx of [-0.75, 0.75]) cyl(0.04, 0.04, 2.2, toon('#6a4a2a'), { parent: kb, x: sx, y: 1.1 });
    tbox(1.7, 1.0, 0.06, toon('#8a5a32'), { parent: kb, y: 1.45 }); tbox(1.56, 0.86, 0.02, toon('#c89a60'), { parent: kb, y: 1.45, z: 0.035 });
    R.bHead = plane(1.4, 0.2, new THREE.MeshBasicMaterial({ map: sign('PAUNAWA', null, 1.4, 0.2, '#1f4a7a', '#fff6d8') }), { parent: kb, y: 1.98, z: 0.05 }); H.texts.push(R.bHead);
    const lines = ctex(256, 320, (g, w, h) => { g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4a7a'; g.fillRect(16, 16, w - 32, 26); g.fillStyle = '#9aa0a8'; for (let y = 64; y < h - 20; y += 24) g.fillRect(20, y, w - 40 - (y % 3) * 20, 8); });
    R.sheet = plane(0.48, 0.6, toon('#ffffff', lines), { parent: kb, x: 0.0, y: 1.45, z: 0.05 });
    for (const [x, y, c] of [[-0.55, 1.6, '#f2e8a8'], [-0.5, 1.2, '#c8e0f2'], [0.5, 1.55, '#f2c8d8'], [0.55, 1.18, '#fbfaf2']]) tbox(0.28, 0.3, 0.005, toon(c), { parent: kb, x, y, z: 0.05, rz: 0.05 * Math.sin(x * 9) });
    R.pins = []; for (const [x, y] of [[-0.2, 1.72], [0.2, 1.72]]) R.pins.push(sph(0.018, toon('#c8302a'), { parent: kb, x, y, z: 0.07 }));
    // Ben's bicycle (klaba yard, parented to the klaba group), upside down for the repair: wheels up, seat and bars on the ground
    const bk = R.bike = group({ parent: H.kk.laba }); const fm = toon('#c8302a'), tyre = toon('#1a1a1e'), ch = toon('#c8ccd2');
    R.bwheels = [];
    for (const z of [-0.5, 0.5]) { const wg = group({ parent: bk, y: 0.72, z }); const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 28), tyre); t.rotation.y = Math.PI / 2; wg.add(t); t.castShadow = true;
      for (let k = 0; k < 6; k++) tbox(0.01, 0.58, 0.01, ch, { parent: wg, rx: k * Math.PI / 6, cast: false }); cyl(0.04, 0.04, 0.06, ch, { parent: wg, rz: Math.PI / 2 }); R.bwheels.push(wg); }
    tbox(0.035, 0.035, 0.95, fm, { parent: bk, y: 0.6, z: 0 }); tbox(0.035, 0.4, 0.035, fm, { parent: bk, y: 0.42, z: -0.2, rx: 0.3 }); tbox(0.035, 0.42, 0.035, fm, { parent: bk, y: 0.43, z: 0.32, rx: -0.2 });
    tbox(0.12, 0.05, 0.22, toon('#1a1a1e'), { parent: bk, y: 0.2, z: -0.25 }); tbox(0.5, 0.03, 0.03, ch, { parent: bk, y: 0.22, z: 0.38 });
    bk.visible = false;
    H.hrUpdate = (w) => { const r = w.hr || {}, f = w.f || 0, t = r.talyer || 'old';
      H.talyerSign.userData.gate = t === 'old'; H.talyerOut.userData.gate = t === 'old'; if (H.ub && H.ub.tSign) { H.ub.tSign.userData.gate = false; H.ub.tOut.userData.gate = false; if (H.ub.sSign) H.ub.sSign.userData.gate = false; }
      R.sLito.userData.gate = t === 'lito'; R.oLito.userData.gate = t === 'lito'; R.sSab.userData.gate = t === 'sabay'; R.oSab.userData.gate = t === 'sabay';
      R.board.visible = !!r.board; R.bHead.userData.gate = !!r.board;
      R.bike.visible = !!r.bike; if (r.bike) { R.bike.position.set(r.bike[0], 0, r.bike[1]); R.bike.rotation.y = (r.bike[2] || 0) * Math.PI / 180; R.bwheels[0].rotation.x = f * (r.spin ?? 0.08); } };
  }
  { // Kuya: Marco's site sign; the stool by Nanay's bed
    const G = group({ parent: root, x: X.site - 2.3, z: 1.5 }); G.rotation.y = 0.45;
    const tx = ctex(1024, 560, (g, W, Hh) => { g.fillStyle = '#f2c41a'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#1a1a1a'; for (let i = 0; i < 16; i++) g.fillRect(i * 70 - 20, 0, 34, 40); for (let i = 0; i < 16; i++) g.fillRect(i * 70 - 20, Hh - 40, 34, 40);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b8201a'; fitText(g, 'MAG-INGAT.', W / 2, 170, W * 0.84, 170); g.fillStyle = '#1a1a1a'; fitText(g, 'May naghihintay', W / 2, 320, W * 0.86, 110); fitText(g, 'sa inyo sa bahay.', W / 2, 430, W * 0.86, 110); });
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.82), new THREE.MeshBasicMaterial({ map: tx })); bd.position.set(0, 1.62, 0.03); G.add(bd); H.texts.push(bd);
    tbox(1.58, 0.9, 0.04, toon('#5a4a3a'), { parent: G, y: 1.62 }); for (const sx of [-0.7, 0.7]) tbox(0.07, 1.6, 0.07, toon('#6a5a44'), { parent: G, x: sx, y: 0.8, z: -0.04 });
    H.kySign = G; G.visible = false; }
  buildLu(H, root, X);
  buildHm(H, root, X);
  buildAp(H, root, X); buildAp2(H, root, X);
  H.update = (w) => { H.kkUpdate(w);
    if (H.kySign) H.kySign.visible = !!(w.ky && w.ky.sign); if (H.hospStool && w.ky && w.ky.stool) H.hospStool.visible = true;
    if (H.sbUpdate) H.sbUpdate(w);
    if (H.kw) { const K = H.kw, kw = w.kw || {}, f = w.f || 0;
      const pl = (m, v) => { m.visible = !!v; if (v) { m.position.set(v[0], v[3] || 0, v[1]); m.rotation.set(0, (v[2] || 0) * Math.PI / 180, 0); } };
      pl(K.bike, kw.bike); pl(K.tubFree, kw.tub); K.wheels.forEach((wh) => (wh.rotation.x = kw.spin || 0));
      K.cup.visible = !!kw.cup; K.pan.visible = !!kw.pan; K.baunO.visible = !!kw.baunO; K.basket.visible = !!kw.basket; K.lunchN.visible = !!kw.lunchN;
      K.meals.forEach((m, i) => (m.visible = i < (kw.meals ?? 8))); K.fan.visible = !!kw.fan; K.chair.visible = !!kw.fan; K.fanBl.rotation.z = -f * 0.9; K.fanHd.rotation.y = -0.6 + 0.5 * Math.sin(f * 0.02); }
    { const f = w.f || 0; if (H.hospCur) { H.hospCur.rotation.set(0.03 * Math.sin(f * 0.04), Math.PI / 2 + 0.04 * Math.sin(f * 0.03), 0.015 * Math.sin(f * 0.05)); H.hospDrip.position.y = 1.6 - ((f % 40) / 40) * 0.18; H.hospDrip.visible = (f % 40) < 34;
        H.hospBeat.forEach((d, k) => { const x = ((k - f * 0.35) % 22 + 22) % 22, b = x % 11; d.position.y = (w.kk && w.kk.flat) ? 0 : (b > 4 && b < 6 ? 0.09 * Math.sin((b - 4) * Math.PI) : 0) - (b > 6 && b < 7 ? 0.03 : 0); }); }
      if (H.houseCur) H.houseCur.rotation.set(0.05 * Math.sin(f * 0.045), Math.PI / 2 + 0.06 * Math.sin(f * 0.032), 0.02 * Math.sin(f * 0.06));
      if (H.clsFan) H.clsFan.rotation.y = -f * 0.35; }
    H.rainAt(w.f || 0, w.rain || 0, w.rainX ?? X.street, w.rainZ ?? 0);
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
      H.toyBox.visible = !!w.toyBox; H.recL.visible = !!w.rec && Math.floor((w.f || 0) / 15) % 2 === 0;
      H.tvOn.visible = !!w.tvOn; H.tvOff.visible = !w.tvOn; H.tvCable.visible = !!w.tvOn; H.nbFloor.visible = !!w.nbFloor; H.deedCT.visible = !!w.deedCT; H.sigCT.visible = !!w.sigCT; }
    if (H.brgyR) { H.rcptPile.visible = !!w.rcptB; H.boxBrgy.visible = !!w.boxB; H.rcptT.visible = !!w.rcptT; H.fanBl.rotation.z = -(w.f || 0) * 0.9; H.banner3.userData.gate = !!w.banner3;
      H.cakeT.visible = !!w.bday; H.chairY.visible = !!w.chairY; const ct = w.clothT ?? 0; H.clothC.visible = !!w.bday && ct < 1; H.clothC.position.set(0.8 + 0.4 * ct, 1.0 * Math.sin(Math.PI * 0.5 * Math.min(ct, 1)), 1.3); H.clothC.rotation.z = -0.35 * ct; const sk = 1 - 0.75 * ct; H.clothC.scale.set(sk, sk * (1 - 0.3 * ct), sk);
      if (w.wb) { H.wb.visible = true; H.wb.position.set(w.wb[0], 0, w.wb[1]); H.wb.rotation.y = (w.wb[2] || 0) * Math.PI / 180; } else H.wb.visible = false; }

    if (H.lornaR) { const ln = w.alas || {}; H.handsetT.visible = !ln.handUp; H.plugIn.visible = !!ln.plugged; H.plugOut.visible = !ln.plugged; H.blanket.visible = !!ln.blanket; H.tarp.userData.gate = !!ln.tarp;
      H.lechon.visible = !!ln.lechon; H.champ.visible = !!ln.champ; H.tapeBox.visible = !!ln.tapeBox; H.tapes.visible = !!ln.tapes; H.player.visible = !!ln.player; H.playerL.visible = !!ln.player && Math.floor((w.f || 0) / 12) % 2 === 0;
      const rg = ln.ring ? Math.sin((w.f || 0) * 2.2) * 0.02 * ((Math.floor((w.f || 0) / 20) % 2) ? 1 : 0) : 0; H.landline.rotation.z = rg; H.handsetT.position.y = 0.11 + Math.abs(rg) * 0.8;
      H.payHand.visible = !ln.payUp; H.recL.visible = !!ln.rec && Math.floor((w.f || 0) / 15) % 2 === 0; H.mdayBan.userData.gate = !!ln.mday; H.lornaWin.visible = !!w.night; H.lornaFront.visible = !ln.noFront; H.lornaWinD.visible = !w.night; H.gradBan.userData.gate = !ln.mday; }
    if (H.talyerG) { const ta = w.anak || {}; H.carW.visible = !!ta.car; if (ta.car) { H.carW.position.set(ta.car[0], 0, ta.car[1]); H.carW.rotation.y = (ta.car[2] || 0) * Math.PI / 180; }
      H.carDoors.forEach((c, i) => { const o = (ta.carDoor || [0, 0])[i] || 0; c.d.rotation.y = -1.1 * o; c.hole.visible = o > 0.02; });
      H.talyerDoor.rotation.y = (ta.door || 0) * 1.4; H.talyerDoor.children[0].userData.dyn = true; H.talyerWins.forEach((m) => (m.visible = !!w.night));
      const ct = !!ta.court; H.courtSign.userData.gate = ct; H.hukPlate.userData.gate = ct; H.brgySign.userData.gate = !ct; H.kapPlate.userData.gate = !ct; H.gavel.visible = ct; H.courtPapers.visible = ct;
      H.fdayBan.userData.gate = !!ta.fday; if (ta.fday) { H.mdayBan.userData.gate = false; H.gradBan.userData.gate = false; } }
    // ----- Kalawang -----
    { const k = w.kal || {}; const D2 = Math.PI / 180;
      const place = (m, v) => { m.visible = !!v; if (v) { m.position.set(v[0], v[3] || 0, v[1]); m.rotation.set(v[4] || 0, (v[2] || 0) * D2, v[5] || 0, 'YXZ'); } };
      place(H.own, k.own); place(H.pick, k.pick);
      const O = H.own.userData, P = H.pick.userData;
      O.wheels.forEach((wh) => (wh.rotation.x = k.ownSpin || 0)); P.wheels.forEach((wh) => (wh.rotation.x = k.pickSpin || 0));
      O.hood.rotation.x = -1.2 * (k.hood || 0); O.ws.visible = !(k.hood > 0.01); O.cargo.visible = !!k.ownCargo; P.cargo.visible = !!k.pickCargo;
      O.mud.visible = !!k.ownMud; P.mud.visible = (k.pickMud || 0) > 0; P.mud.scale.setScalar(1); P.mud.children.forEach((b, i) => (b.visible = i / P.mud.children.length < (k.pickMud || 0)));
      O.lamp.intensity = k.lights ? 3.5 : 0; P.lamp.intensity = k.pickLights ? 3.5 : 0;
      P.doors.forEach((d, i) => { const o = (k.pDoor || [0, 0])[i] || 0; d.d.rotation.y = d.s * 1.1 * o; d.hole.visible = o > 0.02; d.d.children[1].visible = !(k.winDown || [])[i]; });
      if (H.slide) { H.slide.visible = !!k.slide; H.kalWins.forEach((m) => (m.visible = !!w.night)); H.waterT.offset.x = -(w.f || 0) * 0.004; }
      const parts = (g, v, fn) => { g.visible = !!v; if (v) g.children.forEach((c, i) => { if (c.isMesh) fn(c, i, g.children.length); }); };
      parts(H.spray, k.spray, (c, i) => { const [x, y, z, dx, dz] = k.spray, t = (((w.f || 0) * 0.9 + i * 2.3) % 14) / 14, sd = Math.sin(i * 12.9898) * 0.9;
        c.position.set(x + dx * t * 2.2 + -dz * sd * t, y + 1.9 * t - 2.4 * t * t, z + dz * t * 2.2 + dx * sd * t); c.scale.setScalar(1 - 0.6 * t); });
      parts(H.splash, k.splash, (c, i) => { const [x, y, z, r] = k.splash, a = i * 2.39996, t = (((w.f || 0) * 0.8 + i * 1.7) % 12) / 12;
        c.position.set(x + Math.cos(a) * (r + 0.6 * t), y + 1.2 * t - 1.6 * t * t, z + Math.sin(a) * (r * 0.5 + 0.4 * t)); c.scale.setScalar(1.2 - 0.8 * t); });
      H.cable.visible = !!k.cable; if (k.cable) { const a = new THREE.Vector3(...k.cable[0]), b = new THREE.Vector3(...k.cable[1]); const d = b.clone().sub(a), L = d.length(); H.cable.position.copy(a).addScaledVector(d, 0.5); H.cable.scale.set(1, L, 1); H.cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
      H.sparks.visible = !!k.sparks; if (k.sparks) { const [x, y, z] = k.sparks, f = w.f || 0, on = (Math.floor(f / 3) % 7) !== 0; H.sparkL.position.set(x, y, z); H.sparkL.intensity = on ? 4 + 3 * Math.sin(f * 1.7) : 0.5;
        H.sparks.children.forEach((c, i) => { if (!c.isMesh) return; const t = ((f * 1.3 + i * 1.9) % 10) / 10, a = i * 2.39996; c.visible = on; c.position.set(x + Math.cos(a) * 0.5 * t, y + 0.25 * t - 0.9 * t * t, z + Math.sin(a) * 0.5 * t); }); }
      const hin = !!k.hin; H.hinOut.userData.gate = hin; H.hinSign.userData.gate = hin; H.talyerOut.userData.gate = !hin; H.talyerSign.userData.gate = !hin;
      if (hin) { H.talyerMotor.visible = false; H.crate.visible = false; H.talyerBench.visible = false; H.carW.visible = false; } else { H.talyerMotor.visible = true; H.crate.visible = true; H.talyerBench.visible = true; }
      H.colSign.userData.gate = !!k.college; if (H.gateOldSign) H.gateOldSign.userData.gate = !k.college; }
    // ----- Sa Akin Nagtagal -----
    if (H.churchG) { const k = w.ks || {}, f = w.f || 0;
      H.jDoor.rotation.y = (k.door || 0) * 1.5; H.duffel.visible = !!k.duffel; if (k.duffel) H.duffel.position.set(k.duffel[0], 0, k.duffel[1]);
      H.papersF.visible = !!k.papers; H.flutes.visible = k.flutes !== false; H.cabGlow.visible = !!k.phoneLit && Math.floor(f / 10) % 3 !== 0; H.cabPhone.position.y = 0.785 + (k.phoneLit ? 0.004 * Math.sin(f * 2.5) : 0);
      const ck = k.clock ?? 7.0; H.clkH.rotation.z = -(ck % 12) / 12 * Math.PI * 2; H.clkM.rotation.z = -(ck % 1) * Math.PI * 2;
      H.flames.forEach((m, i) => { m.scale.set(1, 0.8 + 0.35 * Math.abs(Math.sin(f * 0.3 + i * 1.7)), 1); }); H.foam.position.z = 0.15 * Math.sin(f * 0.05); }
    // ----- Sinangla Ko ang Singsing -----
    if (H.kantoG) { const s = w.sg || {}, f = w.f || 0;
      H.storeShut.visible = !s.store; H.storeOpen.visible = !!s.store; H.storeS.userData.gate = !!s.store; H.stall.visible = s.stall !== false; H.stallS.userData.gate = s.stall !== false; H.leaves.visible = !!s.leaves;
      H.pawnBox.visible = !!s.pbox; H.pawnTicket.visible = !!s.tk1; H.pawnTicket2.visible = !!s.tk2; H.mallDeco.visible = !!s.mall; H.ringP.visible = !!s.ringFloor; H.forkP.visible = !!s.fork;
      H.spkL.visible = !!s.spk && Math.floor(f / 6) % 2 === 0; H.fan2.rotation.z = -f * 0.9; H.kakTag.userData.gate = s.kakTag !== false; H.banP.userData.gate = s.banP !== false;
      if (H.kWins) for (const [m, d] of H.kWins) m.material.map = w.night ? H.kWinN : d; H.brgyDoor.rotation.y = -(s.brgyOpen || 0) * 1.4; H.spillG.visible = !!s.spill; if (s.spill) H.spillG.position.set(s.spill[0], 0, s.spill[1]);
      H.waterArc.visible = !!s.water; if (s.water) { const [x, y, z, dx, dz] = s.water; H.waterArc.children.forEach((c, i) => { const t = (((f * 0.7) + i * 1.3) % 10) / 10; c.position.set(x + dx * 0.55 * t, y - 0.9 * t * t, z + dz * 0.55 * t); }); }
      if (s.broom) { H.broom.visible = true; H.broom.position.set(s.broom[0], 0, s.broom[1]); H.broom.rotation.set(s.broom[3] || 0, (s.broom[2] || 0) * Math.PI / 180, 0.35 * Math.sin(f * 0.25), 'YXZ'); } else H.broom.visible = false; }
    if (H.carY) { const c = w.carY; H.carY.visible = !!c; if (c) { H.carY.position.set(c[0], 0, c[1]); H.carY.rotation.y = (c[2] || 0) * Math.PI / 180; } }
    if (H.kwWinD) H.kwWinD.visible = !!w.kwDay;
    // ----- Pinatawad Niya Ako -----
    if (H.aptG) { const p = w.pw || {}, f = w.f || 0;
      H.aDoor.rotation.y = (p.door || 0) * 1.5; H.aPan.visible = !!p.pan; H.aSmoke.visible = !!p.smoke; H.aPot.visible = !!p.pot; H.aPlates.visible = !!p.plates; H.aPhoneT.visible = !!p.phoneT; H.aPhoneLit.visible = !!p.phoneLit && Math.floor(f / 8) % 3 !== 0;
      H.aKeys.visible = !!p.keys; H.aRing.visible = !!p.ring; H.aSopas.visible = !!p.sopas; H.aMugs.visible = !!p.mugs; H.aBag.visible = !!p.bag; H.aWinN.visible = !!w.night; H.aWinD.visible = !w.night; H.aTree.visible = p.tree !== false; H.aTreeL.userData.base = p.tree !== false ? (p.dark ? 1.4 : 0.9) : 0;
      H.aCeil.userData.base = p.dark ? 0 : 1.7; H.aKit.userData.base = p.dark ? 0 : 1.2;
      H.aSmoke.children.forEach((c, i) => { const t = ((f * 0.6 + i * 9) % 54) / 54; c.position.set(0.05 * Math.sin(i * 2 + f * 0.05), 0.05 + t * 0.7, 0.04 * Math.cos(i)); c.scale.setScalar(0.6 + t * 1.6); c.material.opacity = 0.5 * (1 - t); });
      H.taxi.visible = !!p.taxi; if (p.taxi) { H.taxi.position.set(p.taxi[0], 0, p.taxi[1]); H.taxi.rotation.y = 0; }
      const xm = !!(w.ks && w.ks.xmas); H.recX.visible = xm; H.recArch.visible = !xm; H.recCake.visible = !xm; H.recBan.userData.gate = !xm; H.recXB.userData.gate = xm; H.recSpot.forEach((L, i) => (L.userData.base = xm ? 1.0 + 0.6 * Math.sin(f * 0.15 + i * 2) : 0));
      const sg = !!(w.ks && w.ks.sgabi); H.sgG.visible = sg; H.sgS.userData.gate = sg; H.sgStS.userData.gate = sg; H.recOutS.userData.gate = !sg; }
    { const p = w.pk || {}, P = H.pk, f = w.f || 0;
      P.door.rotation.y = (p.door || 0) * 1.45; P.gate[0].rotation.y = -(p.gate || 0) * 1.4; P.gate[1].rotation.y = (p.gate || 0) * 1.4;
      P.apL.rotation.y = -(p.ap || 0) * 1.6; P.apR.rotation.y = 0; P.box.visible = !p.boxOut;
      P.boxT.visible = !!p.boxT; P.ladder.visible = !!p.ladder; P.wake.visible = !!p.wake; P.t1.visible = !p.wake; P.c1.forEach((c, i) => { c.visible = !p.wake; });
      P.plates5.forEach((pl) => { pl.visible = !!p.plates && !p.wake; pl.userData.food.visible = !!p.food; }); P.food1.visible = !!p.feast && !p.wake; P.lechon.visible = !!p.lechon;
      P.t2.visible = !!p.t2; P.t2plates.forEach((pl) => { pl.userData.food.visible = true; }); P.tPhoto.visible = !!p.tPhoto;
      P.winBN.visible = !!w.night; P.winBD.visible = !w.night; P.tree.visible = !p.wake && !p.noTree; P.treeL.userData.base = (p.wake || p.noTree) ? 0 : (w.night ? 1.3 : 0.5);
      P.parol.visible = p.parol !== false; P.parolL.userData.base = p.parol === false ? 0 : (w.night ? 0.8 : 0.2); P.parol.position.y = p.parolY ?? 2.25; P.parol.rotation.z = p.parolR ?? 0.12;
      P.xl.forEach((b, i) => { b.visible = p.xl !== false; b.material.color.set(['#ff4a4a', '#ffd24a', '#4ab0ff', '#7aff7a'][(i + Math.floor(f / 12)) % 4]); });
      P.taxi.visible = !!p.taxi; if (p.taxi) { P.taxi.position.set(p.taxi[0], 0, p.taxi[1]); P.taxi.rotation.y = 0; } P.taxiDoor.rotation.y = -(p.taxiDoor || 0) * 1.1;
      P.van.visible = !!p.van; if (p.van) P.van.position.set(p.van[0], 0, p.van[1]);
      P.radioLit.visible = !!p.radioOn && Math.floor(f / 10) % 2 === 0; }
    { const p = w.lp || null, P = H.pk, f = w.f || 0, on = !!p; P.lp.visible = on; P.fam5.visible = !on; P.kPot.visible = !on; P.tatPic.visible = !on || !p.pic; P.wreath.visible = !on; P.gifts.forEach((g) => (g.visible = !on));
      if (on) { P.tree.visible = false; P.treeL.userData.base = 0; P.parol.visible = false; P.parolL.userData.base = 0; P.xl.forEach((b) => (b.visible = false)); P.box.visible = false;
        P.robot.visible = !!p.robot; P.shoes.visible = !!p.shoes; P.bilaoT.visible = !!p.bilao; P.coins.visible = !!p.coins; P.jar.visible = !!p.coins; P.tinAp.visible = !p.tinOut; P.tinOpen.visible = !!p.tinOpen;
        P.lolaPic.visible = !!p.pic; P.flowers.visible = !!p.pic; P.candle.visible = !!p.pic; P.stall.visible = !!p.stall; P.stallSign.userData.gate = !!p.stall;
        P.puffs.forEach((c, i) => { const t = ((f * 0.5 + i * 9) % 54) / 54; c.position.set(0.05 * Math.sin(i * 2 + f * 0.05), 0.4 + t * 0.7, 0.04 * Math.cos(i)); c.scale.setScalar(0.6 + t * 1.6); c.material.opacity = (p.steamOn ? 0.45 : 0) * (1 - t); });
        if (p.robotPos) P.robot.position.set(...p.robotPos); else P.robot.position.set(2.25, 0.47, -1.05); }
      else { P.stallSign.userData.gate = false; P.candle.visible = true; } }
    // ----- Masaya Na Siya sa Iba -----
    { const m = w.mv || {}, M = H.mv; H.ub.wedding.visible = false;
      M.oven.visible = true; M.ovenGlow.visible = !!m.ovenOn; M.ovenL.intensity = 0; M.bowl.visible = !!m.bowl; M.tray.visible = !!m.tray; M.flour.visible = !!m.bowl; M.laptop.visible = !!m.laptop; M.pillow.visible = m.pillow !== false;
      M.t1cups.visible = m.t1cups !== false; M.t1ens.visible = !!m.t1ens;
      const bk = m.bake !== false; M.bkSign.userData.gate = bk; H.bkOld.userData.gate = !bk; }
    // ----- Ang Payong sa Bag Ko -----
    { const u = w.ub || {}, U = H.ub, f = w.f || 0;
      U.umbD.visible = !!u.umbD; U.therm.visible = !!u.therm; U.mugT.visible = !!u.therm; U.wBag.visible = !!u.wBag; U.wedding.visible = true;
      const sa = !!u.saudi; U.sSign.userData.gate = sa; U.tSign.userData.gate = !sa; U.tOut.userData.gate = !sa; H.talyerSign.userData.gate = false; H.talyerOut.userData.gate = false;
      const mv = (o, v, L) => { o.visible = !!v; if (v) { o.position.set(v[0], v[3] || 0, v[1]); o.rotation.y = (v[2] || 0) * Math.PI / 180; } if (L) L.intensity = v ? (v[4] ?? 2.2) : 0; };
      mv(U.trike, u.trike, U.trikeL); mv(U.car, u.car); mv(U.trikeB, u.trikeB, U.trikeBL);
      U.water.visible = u.flood !== false; U.ripples.forEach((r, i) => { const t = ((f * 0.9 + i * 7) % 24) / 24; r.scale.setScalar(1 + t * 5); r.material.opacity = 0.6 * (1 - t); r.visible = u.flood !== false; });
      U.water2.visible = !!u.wet2; U.thermB.visible = !!u.thermB; U.mugB.visible = !!u.thermB; if (u.thermB) { U.thermB.position.set(...u.thermB); U.mugB.position.set(u.thermB[0] + 0.25, u.thermB[1], u.thermB[2] + 0.05); }
      if (H.aptG && w.pw && w.pw.noX) { H.aTree.visible = false; H.aTreeL.userData.base = 0; } }
    // ----- Walang Mararating -----
    { const r = w.mr || {}, M = H.mr, f = w.f || 0, P = H.pk;
      M.ribbon.visible = !!r.ribbon; M.arch.visible = r.arch !== false; M.rope.visible = r.rope !== false; M.openWinN.forEach((p) => (p.material.opacity = w.night ? 0.35 : 0)); M.openT.userData.gate = r.tarp !== false; M.openT2.userData.gate = r.tarp !== false;
      M.inum.visible = !!r.inum; M.inumB.visible = r.inum !== 'empty' ? !!r.inum : true; if (r.inum === 'empty') M.inumB.children.forEach((b, i) => { if (i < 6) b.rotation.z = i % 2 ? 1.4 : 0; });
      M.stall.visible = !!r.stall; M.stallS.userData.gate = !!r.stall; M.ledger.visible = !!r.ledger;
      const kn = r.karin !== false; M.karinS.userData.gate = kn; H.karinS.userData.gate = !kn; M.flood.visible = !!r.flood; M.mess.visible = !!r.mess; M.bunt.visible = !!r.bunt;
      if (H.karinPlate) { H.karinPlate.visible = !r.mess && !r.flood; H.karinBooks.visible = false; }
      M.ripples.forEach((q, i) => { const t = ((f * 0.9 + i * 7) % 24) / 24; q.scale.setScalar(1 + t * 5); q.material.opacity = 0.5 * (1 - t); }); M.floaters.forEach((q, i) => { q.position.y = 0.34 + 0.015 * Math.sin(f * 0.15 + i); q.rotation.y = 0.3 * Math.sin(f * 0.02 + i); });
      if (r.home) { P.tree.visible = false; P.treeL.userData.base = 0; P.parol.visible = false; P.parolL.userData.base = 0; P.xl.forEach((b) => (b.visible = false)); P.wreath.visible = false; P.gifts.forEach((g) => (g.visible = false)); P.fam5.visible = false; P.tatPic.visible = false; P.box.visible = false; P.plates5.forEach((pl) => (pl.visible = !!r.plates)); }
      if (H.aWreath) H.aWreath.visible = !r.aptNoX; }
    // ----- Pasalubong ni Nanay -----
    { const p = w.ps || {}, S = H.ps, f = w.f || 0;
      for (const k of ['sackPolo', 'feed', 'bday', 'sun', 'polo', 'batya', 'line', 'bench']) S[k].visible = !!p[k]; S.stool.visible = !!p.batya; if (p.line === undefined) S.line.visible = true;
      S.bdayFlame.scale.set(1, 1.5 + 0.3 * Math.sin(f * 0.6), 1);
      S.hallBan.userData.gate = !!p.hall; if (p.hall) H.recBan.userData.gate = false; }
    // ----- Binigay Ko ang Lahat -----
    { const b = w.bg || {}, B = H.bg, f = w.f || 0;
      const hot = b.grill !== false; B.glow.userData.base = hot ? (w.night ? 2.2 : 1.0) : 0; B.coals.forEach((c, i) => { c.visible = hot; c.scale.setScalar(0.85 + 0.25 * Math.abs(Math.sin(f * 0.21 + i * 1.3))); });
      B.sticks.visible = hot; B.smoke.visible = hot && b.smoke !== false; B.bulb.userData.base = (b.open !== false && w.night) ? 1.6 : 0; B.lampP.forEach((L) => (L.userData.base = w.night ? 2.2 : 0));
      B.wins.forEach((m) => { m.material.color.set(w.night ? '#3a4470' : '#ffffff'); }); B.puddles.visible = !!w.rain;
      B.sign.userData.gate = true; B.jarT.visible = b.jar !== false; B.plateT.visible = !!b.plate;
      B.smoke.children.forEach((c, i) => { const t = ((f * 0.55 + i * 6.1) % 60) / 60; c.position.set(0.35 + 0.22 * Math.sin(i * 2.1) + 0.35 * t + 0.08 * Math.sin(f * 0.03 + i), 0.95 + t * 1.3, 0.05 * Math.cos(i * 1.7) - 0.35 * t); c.scale.setScalar(0.45 + 1.5 * t); c.material.opacity = 0.32 * (1 - t) * Math.min(1, t * 6); });
      B.kitSteam.children.forEach((c, i) => { const t = ((f * 0.5 + i * 7.3) % 50) / 50; c.position.y = t * 1.0; c.scale.setScalar(0.6 + 1.6 * t); c.material.opacity = 0.35 * (1 - t); }); B.kitJar.visible = !!b.kitJar;
      B.kitS.userData.gate = b.kitSign !== false; const oath = !!b.oath; B.oathBan.userData.gate = oath; if (oath) H.gradBan.userData.gate = false;
      const gd = !!b.gard; B.gardS.userData.gate = gd; if (gd) { H.recOutS.userData.gate = false; if (H.sgS) H.sgS.userData.gate = false; }
      const rs = !!b.resto; B.restoS.userData.gate = rs; B.rGrill.visible = rs; B.rJar.visible = rs; B.rFrame.visible = rs; if (rs) { H.mr.openS.userData.gate = false; }
      B.rCoals.forEach((c, i) => c.scale.setScalar(0.85 + 0.25 * Math.abs(Math.sin(f * 0.23 + i)))); B.rSmoke.visible = rs && b.smoke !== false;
      B.rSmoke.children.forEach((c, i) => { const t = ((f * 0.55 + i * 7.1) % 60) / 60; c.position.set(0.45 * Math.sin(i * 2.3), 0.95 + t * 1.4, 0.2 * t); c.scale.setScalar(0.5 + 1.7 * t); c.material.opacity = 0.4 * (1 - t) * Math.min(1, t * 6); }); }
    if (H.hrUpdate) H.hrUpdate(w);
    luUpdate(H, w);
    hmUpdate(H, w);
    apUpdate(H, w);
  };
  return H;
};
