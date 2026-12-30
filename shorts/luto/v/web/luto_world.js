// "Luto ni Nanay": set dressing on top of the shared sets, plus the story's props. Called from world.js build() (buildLu) and update() (H.luUpdate).
// Sets used (local coords, x relative to X[set]):
//   hotelK  = the kitchen of "Kusina ni Señora": the cook island (-1.5, 0.95) top 0.92, the cook stands behind it at z 0.38 facing +z;
//             the sink island (1.55, 0.95) top 0.92, Celia washes behind it at z 0.38 facing +z; the rice sack (-2.65, 1.75) seat 0.42;
//             the kitchen door with the logo on the right wall (x 3.12, z 1.75, faces -x).
//   open    = the restaurant front (sign swaps: Señora / Pacing), the queue on the sidewalk (z -1.0 .. -2.2), the tricycle at night (z 1.6).
//   hall    = the TV studio: banner "LUTONG PAMANA", two cook stations on the stage (x -1.5 / 1.5, z -6.6, top 1.07 + 0.9),
//             the steel box on its stand (0, -5.55) top 1.07 + 1.0; the podium is hidden; studio lights and a camera rig at the front.
//   brgy    = the courtroom (sign "HUKUMAN"), the payslip pile on the table.
//   karin   = "Kusina ni Pacing" inside (new sign), the rice sack in the middle (0, -1.25), the old apron framed on the back wall.
//   rent    = Celia's barong-barong: the small kitchen table with the kalan (1.0, 0.25) top 0.72, the bangkito, the door on the right wall.
import { THREE, toon, unlit, tbox, cyl, sph, cone, plane, group } from './engine.js';

const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const fit = (g, t, maxW, px, font) => { let s = px; g.font = `${font.replace('$', s)}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `${font.replace('$', s)}`; } return s; };
// the drawing in Nanay's notebook: a little girl with a ponytail holding a sandok
export const drawGirl = (g, cx, cy, s, col = '#3a2a1e', fill = null) => { g.save(); g.translate(cx, cy); g.scale(s / 100, s / 100); g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
  if (fill) { g.fillStyle = fill; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.fill(); }
  g.beginPath(); g.arc(0, -30, 28, 0, 7); g.stroke();                                         // head
  g.beginPath(); g.moveTo(20, -52); g.quadraticCurveTo(52, -62, 46, -20); g.quadraticCurveTo(44, -4, 56, 6); g.stroke();   // ponytail
  g.beginPath(); g.arc(22, -50, 6, 0, 7); g.stroke();                                          // the hair tie
  g.fillStyle = col; g.beginPath(); g.arc(-10, -32, 3.5, 0, 7); g.arc(10, -32, 3.5, 0, 7); g.fill(); g.beginPath(); g.arc(0, -24, 10, 0.2, Math.PI - 0.2); g.stroke();   // face
  g.beginPath(); g.moveTo(0, -2); g.lineTo(-28, 58); g.lineTo(28, 58); g.closePath(); g.stroke();   // dress
  g.beginPath(); g.moveTo(-12, 58); g.lineTo(-12, 82); g.moveTo(12, 58); g.lineTo(12, 82); g.stroke();   // legs
  g.beginPath(); g.moveTo(-8, 14); g.lineTo(-40, 30); g.moveTo(8, 14); g.lineTo(40, 2); g.stroke();      // arms
  g.beginPath(); g.moveTo(40, 2); g.lineTo(62, -48); g.stroke(); g.beginPath(); g.ellipse(66, -58, 12, 9, -0.4, 0, 7); g.stroke();   // the sandok
  g.restore(); };
const sign = (txt, sub, w, h, bg, fg, logo = false) => ctex(1024, Math.round(1024 * h / w), (g, W, Hh) => { g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(12, 12, W - 24, Hh - 24);
  const lx = logo ? Hh * 0.62 : 0; if (logo) { g.fillStyle = '#fbf6e8'; g.beginPath(); g.arc(Hh * 0.62, Hh / 2, Hh * 0.36, 0, 7); g.fill(); drawGirl(g, Hh * 0.6, Hh * 0.52, Hh * 0.3, '#5a2a1a'); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = (W + lx * 1.2) / 2, mw = W - 80 - lx * 1.2;
  if (sub) { fit(g, txt, mw, Hh * 0.42, 'bold $px Arial Black, Arial'); g.fillText(txt, cx, Hh * 0.4); fit(g, sub, mw, Hh * 0.2, 'bold $px Arial'); g.fillText(sub, cx, Hh * 0.75); }
  else { fit(g, txt, mw, Hh * 0.55, 'bold $px Arial Black, Arial'); g.fillText(txt, cx, Hh * 0.53); } });
const signM = (H, parent, txt, sub, w, h, bg, fg, o = {}) => { const m = plane(w, h, new THREE.MeshBasicMaterial({ map: sign(txt, sub, w, h, bg, fg, o.logo), fog: false }), { parent, x: o.x || 0, y: o.y || 0, z: o.z || 0, ry: o.ry || 0 }); H.texts.push(m); m.userData.gate = false; return m; };

// ===== props =====
export const mkKawali = (parent) => { const p = new THREE.Group(); parent.add(p); const w = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 10, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), toon('#2a2a30', null, { side: THREE.DoubleSide })); w.position.y = 0.16; p.add(w);
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), toon('#5a2a14')); s.rotation.x = -Math.PI / 2; s.position.y = 0.045; p.add(s);
  for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.045), toon(k % 3 ? '#7a3a1e' : '#c89a5a')); m.position.set(0.08 * Math.cos(k * 0.9), 0.06, 0.08 * Math.sin(k * 0.9)); m.rotation.y = k; p.add(m); }
  for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, 0.02), toon('#3a8a3a')); l.position.set(-0.04 + k * 0.04, 0.075, 0.03 * k); l.rotation.y = k * 1.3; p.add(l); }
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), toon('#5a3a1e')); hd.rotation.z = Math.PI / 2; hd.position.set(0.28, 0.12, 0); p.add(hd);
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); p.visible = false; return p; };
export const mkSandok = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.3, 8), toon('#a8743a')); h.position.y = 0.06; p.add(h);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), toon('#c8945a', null, { side: THREE.DoubleSide })); b.position.y = -0.1; p.add(b); p.visible = false; return p; };
const bookTex = (open) => ctex(512, 360, (g, w, h) => { g.fillStyle = '#f2e6c4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(140,100,50,0.25)'; g.fillRect(w / 2 - 4, 0, 8, h);
  g.strokeStyle = 'rgba(80,110,180,0.4)'; g.lineWidth = 2; for (let y = 60; y < h - 20; y += 28) { g.beginPath(); g.moveTo(16, y); g.lineTo(w - 16, y); g.stroke(); }
  g.strokeStyle = '#2a3a6a'; g.lineWidth = 3; for (let y = 56; y < h - 30; y += 28) { g.beginPath(); g.moveTo(w / 2 + 20, y); for (let x = w / 2 + 20; x < w - 30 - (y % 5) * 12; x += 6) g.lineTo(x, y - 3 * Math.abs(Math.sin(x * 0.5 + y))); g.stroke(); }
  drawGirl(g, w * 0.25, h * 0.5, 80, '#3a2a1e'); });
export const mkBook = (parent, open = false) => { const p = new THREE.Group(); parent.add(p);
  if (!open) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.23), [toon('#f2e6c4'), toon('#f2e6c4'), toon('#7a3a1e'), toon('#7a3a1e'), toon('#f2e6c4'), toon('#f2e6c4')]); c.castShadow = true; p.add(c);
    const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.06), toon('#f2e6c4')); lb.rotation.x = -Math.PI / 2; lb.position.set(0, 0.016, -0.04); p.add(lb); }
  else { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.23), [toon('#7a3a1e'), toon('#7a3a1e'), toon('#ffffff', bookTex(true)), toon('#7a3a1e'), toon('#7a3a1e'), toon('#7a3a1e')]); m.castShadow = true; p.add(m); }
  p.visible = false; return p; };
export const mkSteelBox = (parent, open = false) => { const p = new THREE.Group(); parent.add(p); const st = toon('#a8b0b8'), dk = toon('#6a7078');
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.3), st); b.position.y = 0.12; b.castShadow = true; p.add(b);
  for (const x of [-0.17, 0.17]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.245, 0.305), dk); r.position.set(x, 0.12, 0); p.add(r); }
  const lid = new THREE.Group(); lid.position.set(0, 0.24, -0.15); p.add(lid); const l = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.04, 0.31), st); l.position.set(0, 0.02, 0.155); l.castShadow = true; lid.add(l);
  const lock = new THREE.Group(); lock.position.set(0, 0.2, 0.16); p.add(lock); const lb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.025), toon('#d8b040')); lock.add(lb);
  const sh = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 16, Math.PI), toon('#c8ccd0')); sh.position.y = 0.035; lock.add(sh);
  if (open) { lid.rotation.x = -1.9; lock.visible = false; const bk = mkBook(p, false); bk.visible = true; bk.position.set(0, 0.2, 0); }
  p.userData.lid = lid; p.visible = false; return p; };
const payTex = () => ctex(200, 260, (g, w, h) => { g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a1e3a'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff6d8'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('PAYSLIP', w / 2, 27);
  g.fillStyle = '#5a5a60'; for (let y = 60; y < 150; y += 18) g.fillRect(16, y, 80 + (y * 7) % 70, 6); g.fillStyle = '#c8302a'; g.font = 'bold 30px Arial'; g.fillText('-P300', w / 2, 190); g.font = 'italic bold 18px Arial'; g.fillText('Utang ni Pacing', w / 2, 225); });
export const mkPaySlip = (parent) => { const p = new THREE.Group(); parent.add(p); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.156), new THREE.MeshBasicMaterial({ map: payTex(), side: THREE.DoubleSide })); p.add(m); p.visible = false; return p; };
export const mkPayPile = (parent) => { const p = new THREE.Group(); parent.add(p); const t = payTex();
  for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.26), [toon('#f2f0e6'), toon('#f2f0e6'), toon('#ffffff', t), toon('#f2f0e6'), toon('#f2f0e6'), toon('#f2f0e6')]); m.position.set(0.012 * Math.sin(k * 2.3), 0.003 + k * 0.0042, 0.012 * Math.cos(k * 1.7)); m.rotation.y = 0.12 * Math.sin(k * 1.3); m.castShadow = true; p.add(m); }
  p.visible = false; return p; };
export const mkPlateA = (parent) => { const p = new THREE.Group(); parent.add(p); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.02, 24), toon('#f6f4ee')); pl.castShadow = true; p.add(pl);
  for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.045), toon(k % 2 ? '#6a2e14' : '#8a4422')); m.position.set(-0.03 + 0.03 * Math.cos(k * 1.1), 0.025, 0.03 * Math.sin(k * 1.1)); m.rotation.y = k; p.add(m); }
  const r = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), toon('#fbfbf6')); r.scale.set(1, 0.6, 1); r.position.set(0.05, 0.022, -0.02); p.add(r); p.visible = false; return p; };
export const mkKnife = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.004), toon('#d8dde2')); b.position.y = 0.09; p.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.08, 0.016), toon('#3a2a1e')); h.position.y = -0.03; p.add(h); p.visible = false; return p; };
export const mkMicH = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.18, 10), toon('#2a2a30')); p.add(h); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), toon('#8a8a94')); hd.position.y = 0.1; p.add(hd);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.05), toon('#c8302a')); fl.position.y = 0.05; p.add(fl); p.visible = false; return p; };

// ===== set dressing =====
export const buildLu = (H, root, X) => { const L = H.lu = {};
  const stoveTop = (parent, x, z, y) => { const s = group({ parent, x, y, z }); tbox(0.62, 0.08, 0.36, toon('#1e1e22'), { parent: s, y: 0.04 }); for (const k of [-0.15, 0.15]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16), toon('#4a4a50')); r.rotation.x = Math.PI / 2; r.position.set(k, 0.085, 0); s.add(r); }
    const fl = []; for (let k = 0; k < 8; k++) { const f = cone(0.016, 0.05, unlit(k % 2 ? '#3a8aff' : '#ffb040'), { parent: s, x: -0.15 + 0.06 * Math.cos(k * 0.8), y: 0.105, z: 0.06 * Math.sin(k * 0.8), cast: false }); f.userData.noND = true; fl.push(f); } return { s, fl }; };
  const island = (parent, x, z, col, top) => { const g = group({ parent, x, z }); tbox(1.4, 0.88, 0.62, col, { parent: g, y: 0.44 }); tbox(1.46, 0.04, 0.68, top, { parent: g, y: 0.9 }); return g; };
  // ---------- hotelK: the kitchen of Kusina ni Señora ----------
  { const R = H.bg.kitR; const wood = toon('#8a5a32'), top = toon('#d8d4cc');
    L.cook = island(R, -1.5, 0.95, wood, top); const st = stoveTop(L.cook, -0.25, 0, 0.92); L.flames = st.fl;
    L.kawaliK = mkKawali(L.cook); L.kawaliK.visible = true; L.kawaliK.position.set(-0.4, 1.0, 0); L.kawaliK.scale.setScalar(0.9);
    L.pot2 = group({ parent: L.cook, x: 0.45, y: 0.92 }); cyl(0.13, 0.11, 0.2, toon('#b8bec4'), { parent: L.pot2, y: 0.1 }); cyl(0.135, 0.135, 0.02, toon('#6a7078'), { parent: L.pot2, y: 0.2 });
    L.steam = group({ parent: L.cook, x: -0.4, y: 1.08 }); for (let k = 0; k < 5; k++) { const m = sph(0.06, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false }), { parent: L.steam, cast: false }); m.userData.noND = true; }
    L.sink = island(R, 1.55, 0.95, toon('#9aa0a8'), toon('#c8ccd2')); { const b = tbox(0.7, 0.04, 0.42, toon('#7a8088'), { parent: L.sink, y: 0.9 }); cyl(0.012, 0.012, 0.3, toon('#c8ccd2'), { parent: L.sink, y: 1.05, z: -0.24 }); tbox(0.16, 0.02, 0.02, toon('#c8ccd2'), { parent: L.sink, y: 1.19, z: -0.17 });
      L.dishes = group({ parent: L.sink, x: 0.48, y: 0.92 }); for (let k = 0; k < 7; k++) cyl(0.1, 0.08, 0.018, toon('#f6f4ee'), { parent: L.dishes, y: 0.012 + k * 0.022 });
      L.dishW = group({ parent: L.sink, x: -0.1, y: 0.88 }); for (let k = 0; k < 4; k++) { const d = cyl(0.1, 0.08, 0.018, toon('#f2f0e8'), { parent: L.dishW, x: -0.12 + k * 0.08, y: 0.06, rz: 0.9 }); }
      L.bubbles = group({ parent: L.sink, y: 0.93 }); for (let k = 0; k < 14; k++) sph(0.03 + (k % 3) * 0.01, toon('#f6fbff'), { parent: L.bubbles, x: -0.28 + (k % 7) * 0.09, z: -0.12 + Math.floor(k / 7) * 0.2, cast: false }); }
    L.sack = group({ parent: R, x: -2.45, z: -0.55 }); { const m = toon('#c8a46a'); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.42, 16), m); b.position.y = 0.21; b.scale.set(1.2, 1, 0.9); b.castShadow = true; L.sack.add(b); const t = sph(0.27, m, { parent: L.sack, y: 0.42 }); t.scale.set(1.2, 0.25, 0.9);
      const lb = plane(0.3, 0.16, toon('#ffffff', ctex(160, 80, (g, w, h) => { g.fillStyle = '#c8a46a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a6a3a'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('BIGAS', w / 2, 52); })), { parent: L.sack, y: 0.22, z: 0.272 }); }
    L.door = group({ parent: R, x: 3.12, z: 1.9, ry: -Math.PI / 2 }); tbox(0.92, 2.1, 0.05, toon('#6a4a2a'), { parent: L.door, y: 1.05 }); tbox(1.04, 2.18, 0.03, toon('#4a3020'), { parent: L.door, y: 1.09, z: -0.02 });
    L.logoDoor = plane(0.5, 0.5, new THREE.MeshBasicMaterial({ map: ctex(256, 256, (g, w, h) => { g.fillStyle = '#7a1e3a'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); g.fillStyle = '#fbf2dc'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 16, 0, 7); g.fill(); drawGirl(g, w / 2 - 6, h / 2 + 4, 76, '#5a1a1a'); }) }), { parent: L.door, y: 1.45, z: 0.03 });
    cyl(0.03, 0.03, 0.04, toon('#d8b040'), { parent: L.door, x: 0.36, y: 1.0, z: 0.04, rx: Math.PI / 2 });
    L.kitS = signM(H, R, 'KUSINA NI SEÑORA', 'KUSINA • PARA SA MGA KAWANI LAMANG', 2.6, 0.45, '#7a1e3a', '#f6e6c0', { y: 2.0, z: -2.41 });
  }
  // ---------- open: the restaurant front ----------
  { const G = H.mr.openG;
    L.openSen = signM(H, G, 'KUSINA NI SEÑORA', 'TAHANAN NG ADOBONG PAMANA', 4.4, 0.8, '#7a1e3a', '#f6e6c0', { y: 4.05, z: -2.99, logo: true });
    L.openPac = signM(H, G, 'KUSINA NI PACING', 'LUTONG BAHAY NI NANAY', 4.4, 0.8, '#2a6a3a', '#fbf2d8', { y: 4.05, z: -2.99, logo: true });
    L.tarp = signM(H, G, 'ADOBONG PAMANA NI SEÑORA', 'BAGO! • ₱180', 3.4, 0.62, '#f6e6c0', '#7a1e3a', { x: 2.35, y: 2.75, z: -2.95 });
    L.tarpP = signM(H, G, 'GRAND OPENING!', 'SALAMAT PO SA PAGPILA', 3.4, 0.62, '#fbf2d8', '#2a6a3a', { x: 2.35, y: 2.75, z: -2.95 });
  }
  // ---------- hall: the TV studio ----------
  { const G = H.podium.parent;
    L.tvBan = signM(H, G, 'LUTONG PAMANA', 'GRAND FINALS • LIVE', 4.6, 0.85, '#1e2a5a', '#f2d270', { y: 4.3, z: -8.27 });
    L.tvSt = []; for (const s of [-1, 1]) { const g = group({ parent: G, x: s * 1.55, z: -6.55 }); tbox(1.3, 0.88, 0.6, toon(s < 0 ? '#7a1e3a' : '#2a6a3a'), { parent: g, y: 1.07 + 0.44 }); tbox(1.36, 0.04, 0.66, toon('#e0e4e8'), { parent: g, y: 1.07 + 0.9 });
      const sto = stoveTop(g, -0.25, 0, 1.07 + 0.92); const k = mkKawali(g); k.visible = true; k.position.set(-0.4, 1.07 + 1.0, 0); k.scale.setScalar(0.85);
      const pl = mkPlateA(g); pl.visible = true; pl.position.set(0.38, 1.07 + 0.935, 0.05); L.tvSt.push({ g, fl: sto.fl, pl }); }
    L.stand = group({ parent: G, x: 0, z: -5.45 }); cyl(0.22, 0.26, 1.0, toon('#1e2a5a'), { parent: L.stand, y: 1.07 + 0.5 }); cyl(0.3, 0.3, 0.04, toon('#f2d270'), { parent: L.stand, y: 1.07 + 1.0 });
    L.boxC = mkSteelBox(L.stand, false); L.boxC.position.set(0, 1.07 + 1.02, 0); L.boxO = mkSteelBox(L.stand, true); L.boxO.position.set(0, 1.07 + 1.02, 0);
    L.lights = []; for (const s of [-1, 1]) { const g = group({ parent: G, x: s * 3.6, z: -4.2 }); cyl(0.025, 0.025, 2.6, toon('#2a2a30'), { parent: g, y: 1.3 }); const hd = group({ parent: g, y: 2.65, ry: s * 0.6 }); tbox(0.4, 0.3, 0.3, toon('#1a1a1e'), { parent: hd, rx: 0.4 }); const ln = plane(0.32, 0.22, unlit('#fff6d8'), { parent: hd, z: 0.16, rx: 0.4 }); ln.userData.noND = true; L.lights.push(g);
      for (const a of [-0.5, 0, 0.5]) cyl(0.012, 0.012, 1.4, toon('#2a2a30'), { parent: g, x: Math.sin(a) * 0.3, y: 0.6, z: Math.cos(a) * 0.3, rz: Math.sin(a) * 0.3, rx: Math.cos(a) * 0.3 }); }
    L.tvCam = group({ parent: G, x: -2.6, z: -2.0, ry: 0.5 }); tbox(0.34, 0.26, 0.5, toon('#2a2a30'), { parent: L.tvCam, y: 1.5 }); cyl(0.08, 0.09, 0.22, toon('#1a1a1e'), { parent: L.tvCam, y: 1.5, z: -0.34, rx: Math.PI / 2 }); cyl(0.03, 0.03, 1.4, toon('#3a3a40'), { parent: L.tvCam, y: 0.7 });
    { const rl = sph(0.03, unlit('#ff2a2a'), { parent: L.tvCam, x: 0.12, y: 1.66, z: 0.2, cast: false }); rl.userData.noND = true; L.tvRec = rl; }
    L.tvLive = signM(H, G, '● LIVE', null, 1.0, 0.32, '#c8202a', '#ffffff', { x: 3.6, y: 3.3, z: -8.27 });
  }
  // ---------- brgy: the courtroom ----------
  { const R = H.brgyR; L.hukS = signM(H, R, 'HUKUMAN', 'REGIONAL TRIAL COURT', 3.2, 0.66, '#3a2418', '#f2d890', { y: 2.62, z: -2.64 });
    L.pile = mkPayPile(R); L.pile.position.set(-0.25, 0.8, 0.55); L.pile.scale.setScalar(1.15); }
  // ---------- karin: Kusina ni Pacing inside ----------
  { const R = H.karinR; L.karS = signM(H, R, 'KUSINA NI PACING', 'ULAM • ADOBO SA GATA • KAKANIN', 2.6, 0.45, '#2a6a3a', '#fbf2d8', { y: 2.25, z: -2.39, logo: true });
    L.sack2 = group({ parent: R, x: -2.3, z: -0.45 }); { const m = toon('#c8a46a'); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.42, 16), m); b.position.y = 0.21; b.scale.set(1.2, 1, 0.9); b.castShadow = true; L.sack2.add(b); const t = sph(0.27, m, { parent: L.sack2, y: 0.42 }); t.scale.set(1.2, 0.25, 0.9); }
    L.apronF = group({ parent: R, x: 2.0, y: 1.55, z: -2.4 }); tbox(0.7, 0.85, 0.04, toon('#6a4a2a'), { parent: L.apronF }); plane(0.62, 0.77, toon('#ffffff', ctex(256, 320, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f2e2b8'; g.beginPath(); g.moveTo(w * 0.3, 40); g.lineTo(w * 0.7, 40); g.lineTo(w * 0.8, h - 30); g.lineTo(w * 0.2, h - 30); g.closePath(); g.fill(); g.strokeStyle = '#7a3a1e'; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.arc(w / 2, 130, 34, 0, 7); g.fillStyle = '#7a3a1e'; g.fill(); g.fillStyle = '#fff'; g.font = 'bold 44px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', w / 2, 132);
      g.strokeStyle = '#7a3a1e'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.3, 40); g.quadraticCurveTo(w / 2, -10, w * 0.7, 40); g.stroke(); })), { parent: L.apronF, z: 0.025 }); }
  // ---------- rent: the barong-barong kitchen corner + door ----------
  { const R = H.rentR; L.rentT = group({ parent: R, x: 1.05, z: 0.25 }); tbox(0.9, 0.04, 0.55, toon('#8a6a42'), { parent: L.rentT, y: 0.72 }); for (const [a, b] of [[-0.4, -0.22], [0.4, -0.22], [-0.4, 0.22], [0.4, 0.22]]) cyl(0.02, 0.02, 0.7, toon('#6a4a2a'), { parent: L.rentT, x: a, y: 0.35, z: b });
    const st = stoveTop(L.rentT, -0.15, 0, 0.74); L.rentFl = st.fl; L.kawaliR = mkKawali(L.rentT); L.kawaliR.visible = true; L.kawaliR.position.set(-0.3, 0.82, 0); L.kawaliR.scale.setScalar(0.8);
    L.board = group({ parent: L.rentT, x: 0.22, y: 0.745, z: -0.12 }); tbox(0.26, 0.02, 0.18, toon('#c89a5a'), { parent: L.board }); for (let k = 0; k < 5; k++) { const o = sph(0.022, toon('#e8d8f0'), { parent: L.board, x: -0.08 + k * 0.035, y: 0.02, cast: false }); o.scale.set(1, 0.5, 1); }
    L.bang = group({ parent: R, x: 1.05, z: -0.5 }); tbox(0.36, 0.04, 0.3, toon('#a87a4a'), { parent: L.bang, y: 0.3 }); for (const [a, b] of [[-0.15, -0.12], [0.15, -0.12], [-0.15, 0.12], [0.15, 0.12]]) cyl(0.015, 0.015, 0.3, toon('#8a5a32'), { parent: L.bang, x: a, y: 0.15, z: b });
    L.rentDoor = group({ parent: R, x: 1.73, z: -1.1, ry: -Math.PI / 2 }); tbox(0.82, 1.95, 0.04, toon('#7a5a3a'), { parent: L.rentDoor, x: 0.41, y: 0.975 }); }
  { const G = H.mr.openG; L.sarado = signM(H, G, 'SARADO', 'IPINASARA NG KORTE', 1.3, 0.5, '#c8202a', '#ffffff', { y: 1.55, z: -3.05 }); }
};

export const luUpdate = (H, w) => { const L = H.lu; if (!L) return; const u = w.lu || {}, f = w.f || 0;
  const on = !!u.on; L.kitS.userData.gate = on; if (on) H.bg.kitS.userData.gate = false;
  L.flames.forEach((c, i) => { c.visible = u.fire !== false; c.scale.y = 0.8 + 0.4 * Math.abs(Math.sin(f * 0.5 + i)); });
  L.steam.children.forEach((c, i) => { const t = ((f * 0.6 + i * 9) % 45) / 45; c.position.set(0.05 * Math.sin(i * 2), t * 0.3, 0.04 * Math.cos(i) - 0.1); c.scale.setScalar(0.5 + 0.7 * t); c.material.opacity = 0.18 * (1 - t); });
  L.bubbles.visible = u.bubbles !== false; L.dishes.visible = u.dishes !== false; L.kawaliK.visible = u.kawaliK !== false;
  // the restaurant front
  const op = u.open || null; L.openSen.userData.gate = op === 'sen'; L.openPac.userData.gate = op === 'pac'; L.tarp.userData.gate = op === 'sen' && !!u.tarp; L.tarpP.userData.gate = op === 'pac' && !!u.tarp;
  if (op) { H.mr.openS.userData.gate = false; if (H.mr.openT) H.mr.openT.userData.gate = false; if (H.mr.openT2) H.mr.openT2.userData.gate = false; if (H.bg.restoS) H.bg.restoS.userData.gate = false; }
  L.sarado.userData.gate = op === 'closed'; if (op === 'closed') L.openSen.userData.gate = true;
  // the studio
  const tv = !!u.tv; L.tvBan.userData.gate = tv; L.tvLive.userData.gate = false; H.podium.visible = !tv; L.stand.visible = tv; L.tvSt.forEach((s) => (s.g.visible = tv)); L.lights.forEach((g) => (g.visible = tv)); L.tvCam.visible = tv;
  if (tv) { H.gradBan.userData.gate = false; if (H.bg.oathBan) H.bg.oathBan.userData.gate = false; if (H.mdayBan) H.mdayBan.userData.gate = false; if (H.fdayBan) H.fdayBan.userData.gate = false; }
  L.boxC.visible = tv && !u.boxOpen; L.boxO.visible = tv && !!u.boxOpen; if (u.boxOpen) L.boxO.userData.lid.rotation.x = -1.9 * (u.boxK ?? 1);
  L.tvSt.forEach((s, i) => { s.fl.forEach((c, k) => { c.visible = u.tvFire !== false; c.scale.y = 0.8 + 0.4 * Math.abs(Math.sin(f * 0.5 + k + i)); }); s.pl.visible = !!u.plates; });
  L.tvRec.visible = Math.floor(f / 15) % 2 === 0;
  // the court
  const ct = !!u.court; L.hukS.userData.gate = ct; L.pile.visible = ct && !!u.pile; if (ct) { H.brgySign.userData.gate = false; if (H.courtSign) H.courtSign.userData.gate = false; if (H.hukPlate) H.hukPlate.userData.gate = true; if (H.kapPlate) H.kapPlate.userData.gate = false; if (H.gavel) H.gavel.visible = true; }
  // Kusina ni Pacing
  const kp = !!u.karin; L.karS.userData.gate = kp; L.sack2.visible = kp; L.apronF.visible = kp; if (kp) { H.karinS.userData.gate = false; if (H.mr.karinS) H.mr.karinS.userData.gate = false; }
  // the barong-barong
  const rk = !!u.rentK; L.rentT.visible = rk; L.bang.visible = rk; L.rentDoor.rotation.y = -Math.PI / 2 + (u.rentDoor || 0) * 1.3; L.rentFl.forEach((c, i) => { c.visible = rk && u.rentFire !== false; c.scale.y = 0.8 + 0.4 * Math.abs(Math.sin(f * 0.5 + i)); });
};
