// "Sobra Lang 'Yan": full 3D night street with Aling Nena's karinderya (front faces +z, at the origin).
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
export const mkUmbrella = (parent) => { const p = new THREE.Group(); parent.add(p);
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.28, 8, 1, true), toon('#2a4a8a', null, { side: THREE.DoubleSide })); c.position.y = 0.95; c.castShadow = true; p.add(c);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.1, 8), toon('#2a2a2a')); st.position.y = 0.5; p.add(st); return p; };
export const mkOpenPk = (parent) => { const p = new THREE.Group(); parent.add(p);
  const lf = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 6), toon('#ffffff', T.leaf())); lf.scale.set(1.2, 1, 0.8); p.add(lf);
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10), toon('#fbfbf4')); rice.scale.set(1.1, 0.6, 1); rice.position.set(-0.05, 0.03, 0); p.add(rice);
  for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), toon('#6a3412')); a.scale.set(1.3, 0.7, 1); a.position.set(0.07 + 0.03 * Math.cos(i * 1.7), 0.025, 0.04 * Math.sin(i * 1.7)); p.add(a); }
  const egg = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), toon('#c88a3a')); egg.scale.set(1, 0.8, 1.3); egg.position.set(0.12, 0.03, -0.04); p.add(egg);
  const red = toon('#e0242c', null, { emissive: new THREE.Color('#4a0006') }); const s = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.003, 6, 20, Math.PI * 1.4), red); s.rotation.x = Math.PI / 2; s.position.set(-0.15, 0.008, 0.1); p.add(s);
  return p; };
const bulb = (parent, x, y, z, H) => { const g = group({ parent, x, y, z }); cyl(0.004, 0.004, 0.5, toon('#1a1a1a'), { parent: g, y: 0.25, cast: false });
  const b = sph(0.06, unlit('#fff2c4'), { parent: g, cast: false }); b.userData.noND = true;
  const L = new THREE.PointLight('#ffc27a', 0, 9, 1.3); L.position.set(x, y - 0.1, z); parent.add(L); H.lights.push(L); H.bulbs.push(b); return L; };

export const build = () => {
  const H = { texts: [], lights: [], bulbs: [], props: {} };
  const root = group();
  // ground: street + sidewalk
  const asp = T.asphalt(); asp.repeat.set(10, 10);
  const road = plane(80, 40, toon('#ffffff', asp, { }), { parent: root, rx: -Math.PI / 2, z: 12 }); road.receiveShadow = true;
  const wet = plane(80, 16, new THREE.MeshPhongMaterial({ color: '#202634', transparent: true, opacity: 0.0, shininess: 90 }), { parent: root, rx: -Math.PI / 2, y: 0.003, z: 9 }); wet.userData.noND = true; H.wet = wet;
  const tl = T.tiles(); tl.repeat.set(30, 2);
  tbox(60, 0.15, 3.2, toon('#ffffff', tl), { parent: root, y: 0.075, z: 2.2, tm: 1 });
  tbox(60, 0.16, 0.18, toon('#b8b0a2'), { parent: root, y: 0.08, z: 3.82 });
  // white lane line
  for (let x = -30; x < 30; x += 3) plane(1.6, 0.12, toon('#e8e4d6'), { parent: root, rx: -Math.PI / 2, x, y: 0.005, z: 8.5 });

  // ---------- karinderya building ----------
  const K = group({ parent: root });
  const wallT = T.wall('#e9d29a');
  tbox(5.2, 3.2, 0.25, toon('#ffffff', wallT), { parent: K, y: 1.6 + 0.15, z: -1.6, tm: 2 }); // back wall
  for (const s of [-1, 1]) tbox(0.25, 3.2, 3.4, toon('#ffffff', wallT), { parent: K, x: s * 2.6, y: 1.75, z: 0.0, tm: 2 });
  tbox(5.5, 1.2, 3.8, toon('#ffffff', T.wall('#d9c08a')), { parent: K, y: 3.95, z: 0.1, tm: 2 }); // upper floor box
  const chk = T.checker(); chk.repeat.set(6, 4);
  plane(5, 3.2, toon('#ffffff', chk), { parent: K, rx: -Math.PI / 2, y: 0.16, z: 0 });
  // inside: back shelf, menu board, posters, fan
  tbox(4.4, 0.05, 0.35, toon('#ffffff', T.wood()), { parent: K, y: 1.9, z: -1.35 });
  for (let i = 0; i < 7; i++) { const jar = cyl(0.07, 0.07, 0.2, toon(['#e8b04a', '#c04a3a', '#7aa84a', '#e8e0c0'][i % 4]), { parent: K, x: -1.8 + i * 0.6, y: 2.03, z: -1.35 }); }
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: ctex(800, 450, (g, w, h) => { g.fillStyle = '#1e3a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a32'; g.lineWidth = 22; g.strokeRect(0, 0, w, h); g.fillStyle = '#f2efe0'; g.textAlign = 'left';
    const items = [['ADOBO', '60'], ['SINIGANG', '70'], ['TINOLA', '60'], ['KANIN', '15']]; g.font = '64px LG'; g.textAlign = 'center'; g.fillText('MENU', w / 2, 82); g.textAlign = 'left'; g.font = '50px LG'; items.forEach(([a, b], i) => { g.fillText(a, 60, 160 + i * 72); g.textAlign = 'right'; g.fillText('₱' + b, w - 60, 160 + i * 72); g.textAlign = 'left'; }); }), fog: false }));
  menu.position.set(-1.2, 2.55, -1.46); K.add(menu); H.texts.push(menu);
  const cal = plane(0.5, 0.7, unlit('#ffffff', ctex(200, 280, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d23a3a'; g.fillRect(0, 0, w, 70); g.fillStyle = '#333'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillRect(14 + c * 26, 90 + r * 36, 18, 22); })), { parent: K, x: 1.3, y: 2.5, z: -1.46 });
  const fan = group({ parent: K, x: 1.9, y: 2.6, z: -1.3 }); cyl(0.04, 0.04, 0.3, toon('#ddd'), { parent: fan, rx: Math.PI / 2, z: 0.1 }); cyl(0.22, 0.22, 0.12, toon('#c9d8e8'), { parent: fan, rx: Math.PI / 2, z: 0.28, open: true });
  // counter with glass display and pots
  const counter = group({ parent: K, z: 0.85 });
  tbox(3.6, 0.8, 0.7, toon('#ffffff', T.wood()), { parent: counter, y: 0.15 + 0.4, tm: 0.8 });
  tbox(3.7, 0.05, 0.8, toon('#d9d2c2'), { parent: counter, y: 0.97 });
  const glass = new THREE.MeshPhongMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.22, shininess: 120 });
  const gl = tbox(3.4, 0.26, 0.5, glass, { parent: counter, y: 1.12, z: -0.05, cast: false }); gl.userData.noND = true;
  for (const x of [-1.7, 1.7]) tbox(0.03, 0.26, 0.5, toon('#c0c6ca'), { parent: counter, x, y: 1.12, z: -0.05 });
  tbox(3.4, 0.02, 0.5, toon('#c0c6ca'), { parent: counter, y: 1.255, z: -0.05 });
  const foods = ['#6a3a1e', '#e0b040', '#8aa84a', '#b04a2a', '#fbfbf4'];
  H.pots = []; for (let i = 0; i < 5; i++) { const pt = mkPot(counter, 0.15, '#b8bec4', foods[i]); pt.position.set(-1.36 + i * 0.68, 1.0, -0.05); H.pots.push(pt); }
  H.bigPot = mkPot(K, 0.26, '#9aa2a8', '#fbfbf4', true); H.bigPot.position.set(1.2, 1.0, -0.9);
  tbox(1.4, 0.85, 0.6, toon('#7a8288'), { parent: K, x: 1.2, y: 0.58, z: -0.95 }); // stove
  // awning over the front
  const awn = plane(5.6, 1.4, toon('#ffffff', (() => { const t = T.awning(); t.repeat.set(5, 1); return t; })(), { side: THREE.DoubleSide }), { parent: K, y: 3.05, z: 2.15, rx: -0.95 });
  for (const s of [-1, 1]) cyl(0.04, 0.04, 2.9, toon('#4a4f55'), { parent: K, x: s * 2.7, y: 1.6, z: 2.55 });
  // sign
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.95), new THREE.MeshBasicMaterial({ map: sign('ALING NENA', 'KARINDERYA NI', 3.6, 0.95, '#f7d046', '#b0242c'), fog: false }));
  sg.position.set(0, 3.95, 2.02); K.add(sg); H.texts.push(sg); H.sign = sg;
  tbox(3.8, 1.1, 0.06, toon('#8a5a32'), { parent: K, y: 3.95, z: 1.98 });
  // hanging bulbs
  H.lampA = bulb(K, -1.3, 2.75, 1.4, H); H.lampB = bulb(K, 1.3, 2.75, 1.4, H); H.lampC = bulb(K, 0, 2.85, -0.4, H);
  // dining table + benches (out front, on the sidewalk, left side)
  const din = group({ parent: root, x: -1.1, z: 2.35 }); H.din = din;
  tbox(1.8, 0.05, 0.7, toon('#ffffff', T.wood()), { parent: din, y: 0.15 + 0.74 });
  for (const sx of [-0.8, 0.8]) for (const sz of [-0.28, 0.28]) cyl(0.025, 0.025, 0.74, toon('#3a3a3a'), { parent: din, x: sx, z: sz, y: 0.15 + 0.37 });
  for (const sz of [-0.62, 0.62]) { tbox(1.8, 0.05, 0.3, toon('#ffffff', T.wood()), { parent: din, y: 0.15 + 0.44, z: sz }); for (const sx of [-0.8, 0.8]) tbox(0.05, 0.44, 0.25, toon('#5a3a1e'), { parent: din, x: sx, y: 0.15 + 0.22, z: sz }); }
  // the bench by the trash bin (right side of the stall front)
  const bench = group({ parent: root, x: 3.4, z: 2.6 }); H.bench = bench;
  tbox(1.2, 0.06, 0.36, toon('#ffffff', T.wood()), { parent: bench, y: 0.15 + 0.45 });
  for (const sx of [-0.52, 0.52]) tbox(0.06, 0.45, 0.32, toon('#5a3a1e'), { parent: bench, x: sx, y: 0.15 + 0.225 });
  const bin = group({ parent: root, x: 4.45, z: 2.6 }); H.bin = bin;
  cyl(0.3, 0.27, 0.85, toon('#2a6fb0'), { parent: bin, y: 0.15 + 0.425 });
  for (const y of [0.3, 0.7]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.015, 6, 28), toon('#1d5590')); r.rotation.x = Math.PI / 2; r.position.y = 0.15 + y; bin.add(r); }
  cyl(0.31, 0.31, 0.04, toon('#1d5590'), { parent: bin, y: 1.02 });
  H.packet = mkPacket(bench); H.packet.position.set(-0.1, 0.15 + 0.53, 0); H.packet.rotation.y = 0.3;
  // stools
  for (const [x, z] of [[-2.2, 3.1]]) { cyl(0.17, 0.15, 0.04, toon('#d23a3a'), { parent: root, x, z, y: 0.15 + 0.45 }); for (let k = 0; k < 4; k++) cyl(0.015, 0.02, 0.45, toon('#d23a3a'), { parent: root, x: x + 0.11 * Math.cos(k * 1.57 + 0.78), z: z + 0.11 * Math.sin(k * 1.57 + 0.78), y: 0.15 + 0.225 }); }
  // ---------- neighbours ----------
  const nb = (x, w, col, h, kind) => { const g = group({ parent: root, x });
    tbox(w, h, 3.4, toon('#ffffff', T.wall(col)), { parent: g, y: h / 2 + 0.15, z: 0, tm: 2 });
    if (kind === 'shutter') tbox(w - 0.6, 2.4, 0.05, toon('#ffffff', T.shutter()), { parent: g, y: 1.35, z: 1.72, tm: 2.4 });
    for (let k = 0; k < Math.floor(w / 1.6); k++) { const wx = -w / 2 + 0.9 + k * 1.6; const win = tbox(0.9, 0.9, 0.05, unlit(Math.random() < 0.55 ? '#ffd88a' : '#2a3048'), { parent: g, x: wx, y: h - 1.0, z: 1.72, cast: false });
      tbox(1.0, 0.08, 0.15, toon('#6a5a4a'), { parent: g, x: wx, y: h - 1.5, z: 1.76 }); }
    tbox(w + 0.1, 0.12, 3.6, toon('#ffffff', T.tin('#7a6a5a')), { parent: g, y: h + 0.2, z: 0.1 }); return g; };
  nb(-5.4, 5.4, '#a8c4b8', 5.2, 'shutter'); nb(5.9, 6, '#d9a8a0', 4.6, 'shutter'); nb(-11, 5.4, '#c4b4d8', 6, 'shutter'); nb(11.5, 5, '#e8d8a8', 5.0, 'shutter');
  // sari-sari sign on right neighbour (no text-critical)
  // electric posts + wires
  for (const x of [-7, 7.5]) { cyl(0.12, 0.15, 8, toon('#8a8478'), { parent: root, x, y: 4, z: 3.6 }); tbox(1.4, 0.1, 0.1, toon('#5a5048'), { parent: root, x, y: 7.4, z: 3.6 }); }
  for (let k = 0; k < 4; k++) { const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-7, 7.3 - k * 0.12, 3.6 + (k - 1.5) * 0.15), new THREE.Vector3(0.25, 6.1 - k * 0.2, 3.9), new THREE.Vector3(7.5, 7.3 - k * 0.12, 3.6 + (k - 1.5) * 0.15)), 24, 0.012, 4), toon('#151515')); wire.castShadow = false; root.add(wire); }
  // street lamp across the street
  const sl = group({ parent: root, x: -3, z: 14 }); cyl(0.07, 0.09, 6, toon('#4a5058'), { parent: sl, y: 3 }); tbox(1.2, 0.06, 0.06, toon('#4a5058'), { parent: sl, x: 0.6, y: 6 }); sph(0.12, unlit('#fff0c8'), { parent: sl, x: 1.1, y: 5.9 });
  // across-the-street buildings (seen in reverse shots)
  for (const [x, c, h] of [[-8, '#7a8aa8', 7], [0, '#a89878', 5.5], [8, '#8aa88a', 6.5]]) { const g = group({ parent: root, x, z: 17, ry: Math.PI }); tbox(7.6, h, 2, toon('#ffffff', T.wall(c)), { parent: g, y: h / 2, tm: 2 }); for (let k = 0; k < 4; k++) tbox(0.9, 0.9, 0.05, unlit(k % 2 ? '#ffd88a' : '#2a3048'), { parent: g, x: -2.7 + k * 1.8, y: h - 1.4, z: 1.03, cast: false }); }
  // jeepney parked on the left, along the street
  const jp = group({ parent: root, x: -6.5, z: 6.4, ry: Math.PI / 2 }); H.jeep = jp;
  const jb = toon('#c8ccd2'), jr = toon('#d23a3a'), jy = toon('#f2c230');
  tbox(1.8, 1.25, 4.4, jb, { parent: jp, y: 1.25 }); tbox(1.9, 0.1, 4.6, toon('#e8eaee'), { parent: jp, y: 1.95 });
  tbox(1.82, 0.16, 4.42, jr, { parent: jp, y: 0.75 }); tbox(1.82, 0.1, 4.42, jy, { parent: jp, y: 1.55 });
  tbox(1.7, 0.9, 1.3, jb, { parent: jp, y: 1.0, z: 2.75 }); tbox(1.5, 0.5, 0.05, toon('#3a4a5a'), { parent: jp, y: 1.6, z: 2.2 });
  sph(0.35, toon('#e8eaee'), { parent: jp, y: 2.15, z: 2.55, s: 1 }).scale.set(1, 0.4, 1.3);
  for (const [x, z] of [[-0.9, 1.6], [0.9, 1.6], [-0.9, -1.4], [0.9, -1.4]]) cyl(0.36, 0.36, 0.25, toon('#1e1e22'), { parent: jp, x, y: 0.36, z, rz: Math.PI / 2 });
  for (let k = 0; k < 4; k++) tbox(0.05, 0.4, 0.6, toon('#2a3440'), { parent: jp, x: 0.91, y: 1.3, z: -1.6 + k * 0.95 });
  for (let k = 0; k < 4; k++) tbox(0.05, 0.4, 0.6, toon('#2a3440'), { parent: jp, x: -0.91, y: 1.3, z: -1.6 + k * 0.95 });
  sph(0.12, unlit('#fff6d8'), { parent: jp, x: 0.55, y: 1.1, z: 3.42 }); sph(0.12, unlit('#fff6d8'), { parent: jp, x: -0.55, y: 1.1, z: 3.42 });
  // black car (hidden until the 15-years-later scene)
  const car = group({ parent: root, x: 1.5, z: 6.6, ry: -Math.PI / 2 }); H.car = car; car.visible = false;
  const cb = new THREE.MeshPhongMaterial({ color: '#15171c', shininess: 80, specular: '#555a66' });
  tbox(1.9, 0.62, 4.6, cb, { parent: car, y: 0.62 }); tbox(1.7, 0.55, 2.4, cb, { parent: car, y: 1.18, z: -0.2 });
  tbox(1.72, 0.42, 2.2, toon('#3a4656'), { parent: car, y: 1.2, z: -0.2, cast: false }).scale.set(1.002, 1, 0.98);
  for (const [x, z] of [[-0.9, 1.45], [0.9, 1.45], [-0.9, -1.45], [0.9, -1.45]]) cyl(0.34, 0.34, 0.24, toon('#101012'), { parent: car, x, y: 0.34, z, rz: Math.PI / 2 });
  sph(0.1, unlit('#ffffff'), { parent: car, x: 0.65, y: 0.7, z: 2.3 }); sph(0.1, unlit('#ffffff'), { parent: car, x: -0.65, y: 0.7, z: 2.3 });
  sph(0.08, unlit('#ff2a2a'), { parent: car, x: 0.7, y: 0.75, z: -2.3 }); sph(0.08, unlit('#ff2a2a'), { parent: car, x: -0.7, y: 0.75, z: -2.3 });
  // "FORECLOSED" notice on the wall (scene 4) — hidden until then
  const nt = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.62), new THREE.MeshBasicMaterial({ map: sign('REMATA', 'BANGKO', 0.9, 0.62, '#f4f1e8', '#b0242c'), fog: false }));
  nt.position.set(3.4, 1.75, 1.76); root.add(nt); H.notice = nt; nt.visible = false; H.texts.push(nt);
  // rain: vertical streaks
  const N = 2600, rg = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([(Math.random() - 0.5) * 26, Math.random() * 9, -1 + Math.random() * 16]);
  rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#b8c8e8', transparent: true, opacity: 0.55, fog: false })); rain.userData.noND = true; rain.frustumCulled = false; root.add(rain); H.rain = rain;
  H.rainAt = (f, on) => { rain.visible = on > 0; rain.material.opacity = 0.55 * on; if (!on) return; for (let i = 0; i < N; i++) { const [x, y0, z] = seeds[i]; const y = ((y0 - f * 0.42) % 9 + 9) % 9; pos.set([x - 0.03, y, z, x, y + 0.45, z], i * 6); } rg.attributes.position.needsUpdate = true; };
  H.rainAt(0, 0);
  // steam puffs over the opened packet
  H.steam = []; for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, depthWrite: false })); s.userData.noND = true; root.add(s); H.steam.push(s); }
  H.update = (w) => {
    H.pots.forEach((p, i) => { p.visible = i < (w.pots ?? 5); });
    H.steam.forEach((s, i) => { s.visible = !!w.steam; if (!w.steam) return; const t = ((w.f * 0.012 + i / 7) % 1); s.position.set(w.steam[0] + 0.04 * Math.sin(i * 2 + w.f * 0.05), w.steam[1] + t * 0.35, w.steam[2] + 0.03 * Math.cos(i * 3)); s.scale.setScalar(0.5 + t * 0.9); s.material.opacity = 0.14 * Math.sin(t * Math.PI); });
    H.car.visible = !!w.car; if (w.carX !== undefined) H.car.position.x = w.carX;
    H.notice.visible = !!w.notice; H.packet.visible = w.packet !== false;
    H.wet.material.opacity = w.wet ?? 0; H.rainAt(w.f || 0, w.rain || 0);
    for (const b of H.bulbs) b.material.color.set(w.lampsOff ? '#5a5440' : '#fff2c4');
  };
  return H;
};
