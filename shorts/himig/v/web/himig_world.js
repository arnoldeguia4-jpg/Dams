// "Himig": set dressing on top of the shared sets, plus the story's props. buildHm(H, root, X) from world.js build(), hmUpdate(H, w) from update().
// Sets used (local coords, x relative to X[set]):
//   hall   = the school covered court / "ARAW NG PAMILYA" program: stage deck top 1.07 (z -8.2..-5.0), audience chairs (x -4.5 + c, z -2.6 + r*1.1, seat 0.46,
//            c 4/5 is the aisle); the sound mixer table at the back (3.2, 4.55) top 0.76, Nestor behind it at z 5.1 facing -z; speakers on the stage (x ±4.1, z -6.2).
//   kpista = the pista stage (flashback): deck top 0.8, z -3.4..-0.8; the banner "PISTA SA BAYAN".
//   bakery = the panaderya: counter z -0.6 (top 0.9), the seller behind it at z -1.2; sign "PANADERYA NI ALING DORY" (then) / "PANADERYA NI HIMIG" (now).
//   house  = Nestor and Liza's house: table (0.6, -0.3) top 0.745, stools (-0.1 / 1.3, -0.3) seat 0.45; the front door on the right wall (2.12, 0.75);
//            the calendar with red circles on the back wall (0.2, 1.55, -1.6).
//   lorna  = Ate Cora's house: the long dining table (0.2, -0.6) top 0.76, seats on both long sides.
//   kwarto = the old room in Ate Cora's house: the aparador on the left wall (-1.62, 0.6), the envelopes under the blankets.
import { THREE, toon, unlit, tbox, cyl, sph, plane, group } from './engine.js';

const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const fit = (g, t, maxW, px, font) => { let s = px; g.font = font.replace('$', s); while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = font.replace('$', s); } return s; };
const logoD = (g, x, y, s, fill, ring) => { g.save(); g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = ring; g.fill(); g.lineWidth = s * 0.14; g.strokeStyle = fill; g.stroke(); g.fillStyle = fill; g.font = `bold ${s * 1.25}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', x, y + s * 0.06); g.restore(); };
const sign = (txt, sub, w, h, bg, fg, logo = false) => ctex(1024, Math.round(1024 * h / w), (g, W, Hh) => { g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(12, 12, W - 24, Hh - 24);
  const lx = logo ? Hh * 0.62 : 0; if (logo) logoD(g, Hh * 0.62, Hh / 2, Hh * 0.32, '#ffffff', fg);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = (W + lx * 1.2) / 2, mw = W - 80 - lx * 1.2;
  if (sub) { fit(g, txt, mw, Hh * 0.42, 'bold $px Arial Black, Arial'); g.fillText(txt, cx, Hh * 0.4); fit(g, sub, mw, Hh * 0.2, 'bold $px Arial'); g.fillText(sub, cx, Hh * 0.75); }
  else { fit(g, txt, mw, Hh * 0.55, 'bold $px Arial Black, Arial'); g.fillText(txt, cx, Hh * 0.53); } });
const signM = (H, parent, txt, sub, w, h, bg, fg, o = {}) => { const m = plane(w, h, new THREE.MeshBasicMaterial({ map: sign(txt, sub, w, h, bg, fg, o.logo), fog: false }), { parent, x: o.x || 0, y: o.y || 0, z: o.z || 0, ry: o.ry || 0 }); H.texts.push(m); m.userData.gate = false; return m; };

// ===== props (registered in main.js PR) =====
export const mkHeadphones = (parent) => { const p = new THREE.Group(); parent.add(p); const m = toon('#1a1a1e');
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 8, 24, Math.PI), m); p.add(band);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), m); c.rotation.z = Math.PI / 2; c.position.set(s * 0.16, -0.01, 0); p.add(c); const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 16), toon('#c8302a')); pad.rotation.z = Math.PI / 2; pad.position.set(s * 0.138, -0.01, 0); p.add(pad); }
  p.visible = false; return p; };
export const mkEnvW = (parent, n = 1) => { const p = new THREE.Group(); parent.add(p);
  for (let k = 0; k < n; k++) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.006, 0.11), toon(k === 1 ? '#f2ecdc' : '#fbfaf4')); e.position.set(0.012 * k, 0.007 * k, -0.01 * k); e.rotation.y = 0.12 * k; e.castShadow = true; p.add(e);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), toon('#e8e2d0')); fl.rotation.x = -Math.PI / 2; fl.position.set(0.012 * k, 0.0105 + 0.007 * k, -0.025 - 0.01 * k); fl.rotation.z = 0.12 * k; p.add(fl);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.03), toon('#c8302a')); st.rotation.x = -Math.PI / 2; st.position.set(0.08 + 0.012 * k, 0.011 + 0.007 * k, 0.025); p.add(st); }
  p.visible = false; return p; };
export const mkPaperH = (parent) => { const p = new THREE.Group(); parent.add(p); const t = ctex(160, 220, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a3a7a'; g.lineWidth = 3; for (let y = 30; y < h - 20; y += 20) { g.beginPath(); g.moveTo(14, y); for (let x = 14; x < w - 20 - (y % 3) * 10; x += 6) g.lineTo(x, y - 2 * Math.abs(Math.sin(x * 0.4 + y))); g.stroke(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.22), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.add(m); p.visible = false; return p; };
export const mkTuyo = (parent) => { const p = new THREE.Group(); parent.add(p); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.018, 22), toon('#f6f4ee')); pl.castShadow = true; p.add(pl);
  for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 6), toon('#a8743a')); f.scale.set(2.2, 0.35, 0.8); f.position.set(0, 0.018, -0.04 + k * 0.04); f.rotation.y = 0.2 * k; p.add(f); }
  p.visible = false; return p; };
export const mkSupotB = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.09), toon('#d8b88a')); b.position.y = 0.11; b.castShadow = true; p.add(b);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.09), toon('#c8a474')); top.position.y = 0.235; p.add(top); p.visible = false; return p; };
export const mkClip = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.01), toon('#8a5a32')); p.add(b); const s = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.004), toon('#fbfbf8')); s.position.set(0, -0.01, 0.008); p.add(s);
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.02), toon('#c0c6ca')); c.position.set(0, 0.13, 0.01); p.add(c); p.visible = false; return p; };
export const mkPhotoB = (parent) => { const p = new THREE.Group(); parent.add(p); const t = ctex(160, 190, (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d8e0'; g.fillRect(10, 10, w - 20, 140); g.fillStyle = '#e8b890'; g.beginPath(); g.arc(w / 2, 80, 34, 0, 7); g.fill(); g.fillStyle = '#fbf2f6'; g.fillRect(36, 100, w - 72, 50); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.add(m); p.visible = false; return p; };
export const mkMugH = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 14), toon('#e8e2d2')); c.position.y = 0.045; c.castShadow = true; p.add(c); p.visible = false; return p; };

// ===== set dressing =====
export const buildHm = (H, root, X) => { const M = H.hm = {};
  // ---------- hall: "ARAW NG PAMILYA" ----------
  { const G = H.podium.parent;
    M.ban = signM(H, G, 'ARAW NG PAMILYA', 'PROGRAMA NG GRADE 6 • MALIGAYANG PAGDATING!', 4.6, 0.95, '#fbf2d8', '#2a5aa8', { y: 3.9, z: -8.3 });
    M.spk = []; for (const s of [-1, 1]) { const g = group({ parent: G, x: s * 4.15, z: -6.2 }); tbox(0.62, 1.15, 0.5, toon('#1a1a1e'), { parent: g, y: 1.07 + 0.575 }); for (const y of [1.35, 1.9]) cyl(0.17, 0.17, 0.02, toon('#3a3a42'), { parent: g, y, z: 0.26, rx: Math.PI / 2 }); M.spk.push(g); }
    M.micS = group({ parent: G, x: 0, z: -5.75 }); cyl(0.15, 0.15, 0.02, toon('#2a2a30'), { parent: M.micS, y: 1.08 }); cyl(0.012, 0.012, 1.35, toon('#3a3a42'), { parent: M.micS, y: 1.07 + 0.68 });
    // the sound mixer table at the back of the court
    M.mix = group({ parent: G, x: 3.2, z: 4.55 }); tbox(1.3, 0.04, 0.62, toon('#5a4030'), { parent: M.mix, y: 0.76 }); for (const [a, b] of [[-0.6, -0.27], [0.6, -0.27], [-0.6, 0.27], [0.6, 0.27]]) cyl(0.02, 0.02, 0.74, toon('#2a2a30'), { parent: M.mix, x: a, y: 0.37, z: b });
    { const bd = group({ parent: M.mix, x: -0.1, y: 0.78, z: 0.02 }); tbox(0.62, 0.05, 0.4, toon('#2a2c34'), { parent: bd, y: 0.025, rx: -0.12 }); M.faders = [];
      for (let k = 0; k < 8; k++) { tbox(0.01, 0.006, 0.2, toon('#0e0e12'), { parent: bd, x: -0.26 + k * 0.074, y: 0.055, z: 0.06 }); const fd = tbox(0.03, 0.02, 0.025, toon(k < 6 ? '#e8e8e2' : '#c8302a'), { parent: bd, x: -0.26 + k * 0.074, y: 0.065, z: 0.06 }); M.faders.push(fd);
        for (let r = 0; r < 3; r++) cyl(0.011, 0.011, 0.02, toon(['#e8c050', '#4a8ad0', '#e8e8e2'][r]), { parent: bd, x: -0.26 + k * 0.074, y: 0.06, z: -0.1 - r * 0.045 }); }
      M.lvl = []; for (let k = 0; k < 6; k++) { const l = tbox(0.02, 0.012, 0.012, unlit(k < 4 ? '#4af08a' : '#ffb040'), { parent: bd, x: 0.27, y: 0.06, z: 0.12 - k * 0.03, cast: false }); l.userData.noND = true; M.lvl.push(l); } }
    { const lp = group({ parent: M.mix, x: 0.42, y: 0.78, z: 0.0 }); tbox(0.32, 0.015, 0.22, toon('#3a3c44'), { parent: lp }); const sc = group({ parent: lp, z: -0.11, y: 0.0 }); sc.rotation.x = -0.35; tbox(0.32, 0.2, 0.012, toon('#3a3c44'), { parent: sc, y: 0.1 }); const s = plane(0.29, 0.17, unlit('#2a4a7a'), { parent: sc, y: 0.1, z: -0.007, ry: Math.PI }); s.userData.noND = true; }
    for (let k = 0; k < 3; k++) cyl(0.008, 0.008, 2.2, toon('#1a1a1e'), { parent: G, x: 2.6 - k * 0.05, y: 0.01, z: 3.4, rx: Math.PI / 2, cast: false });
    M.amp = group({ parent: G, x: 4.3, z: 4.6 }); tbox(0.5, 0.7, 0.4, toon('#1a1a1e'), { parent: M.amp, y: 0.35 }); cyl(0.13, 0.13, 0.02, toon('#3a3a42'), { parent: M.amp, y: 0.42, z: -0.21, rx: Math.PI / 2 });
  }
  // ---------- kpista: the pista banner ----------
  if (H.kk && H.kk.pista) { M.pBan = signM(H, H.kk.pista, 'PISTA SA BAYAN', 'BANDANG TAGPUAN • LIVE!', 3.8, 0.75, '#fbf2d8', '#c8302a', { y: 3.0, z: -3.31 }); }
  // ---------- bakery: the two signs ----------
  { const R = H.bakeR; M.bkDory = signM(H, R, 'PANADERYA NI ALING DORY', 'PANDESAL • ENSAYMADA • MONAY', 2.6, 0.52, '#c8643a', '#fff4dc', { y: 2.5, z: -1.88 });
    M.bkHim = signM(H, R, 'PANADERYA NI HIMIG', 'IKATLONG SANGAY • MULA 2017', 2.6, 0.52, '#fbf2dc', '#c8643a', { y: 2.5, z: -1.88, logo: true });
    M.bkTag = signM(H, R, 'BAGONG LUTO!', 'PANDESAL ₱5', 1.0, 0.36, '#fbfbf8', '#c8643a', { x: -1.9, y: 1.5, z: -0.29 }); }
  // ---------- house: the calendar with red circles ----------
  { const R = H.houseCalP || null; const P = root.children.find((c) => c.position.x === X.house) || null;
    const cal = ctex(200, 260, (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, 60); g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('AGOSTO', w / 2, 42);
      g.fillStyle = '#5a5a60'; g.font = '18px Arial'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillText(String(r * 7 + c + 1), 18 + c * 27, 92 + r * 36);
      g.strokeStyle = '#d8202a'; g.lineWidth = 4; for (const [r, c] of [[0, 2], [1, 4], [2, 1], [3, 5], [4, 0]]) { g.beginPath(); g.arc(18 + c * 27, 86 + r * 36, 14, 0, 7); g.stroke(); } });
    M.cal = plane(0.34, 0.44, toon('#ffffff', cal), { parent: root, x: X.house + 0.15, y: 1.6, z: -1.6 });
  }
  // ---------- lorna: Ate Cora's long dining table ----------
  { const R = H.lornaR; M.cTab = group({ parent: R, x: 0.2, z: -0.6 }); tbox(2.4, 0.05, 0.95, toon('#7a4a2a'), { parent: M.cTab, y: 0.76 }); for (const [a, b] of [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]]) cyl(0.03, 0.03, 0.74, toon('#4a2a1a'), { parent: M.cTab, x: a, y: 0.37, z: b });
    tbox(2.3, 0.004, 0.5, toon('#f2e8d8'), { parent: M.cTab, y: 0.787 });
    const food = [['#e8c890', -0.7], ['#8a4422', -0.2], ['#f6f4ee', 0.3], ['#3a8a3a', 0.8]]; food.forEach(([c, x]) => { cyl(0.13, 0.1, 0.03, toon('#fbfbf8'), { parent: M.cTab, x, y: 0.8, z: 0 }); const s = sph(0.08, toon(c), { parent: M.cTab, x, y: 0.82, z: 0 }); s.scale.set(1, 0.4, 1); });
    M.cSeats = []; for (const z of [-0.62, 0.62]) for (const x of [-0.8, 0, 0.8]) { const c = group({ parent: M.cTab, x, z, ry: z < 0 ? 0 : Math.PI }); tbox(0.42, 0.04, 0.4, toon('#8a5a32'), { parent: c, y: 0.46 }); tbox(0.42, 0.5, 0.04, toon('#8a5a32'), { parent: c, y: 0.72, z: -0.19 }); for (const [a, b] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) cyl(0.015, 0.015, 0.45, toon('#5a3a1e'), { parent: c, x: a, y: 0.225, z: b }); M.cSeats.push(c); }
  }
  // ---------- kwarto: the aparador + the blankets ----------
  { const R = H.kwartoR; M.apar = group({ parent: R, x: -1.62, z: 0.55, ry: Math.PI / 2 }); tbox(1.0, 1.9, 0.5, toon('#7a4a2a'), { parent: M.apar, y: 0.95 });
    M.apDoorL = group({ parent: M.apar, x: -0.5, y: 0.95, z: 0.26 }); tbox(0.5, 1.8, 0.03, toon('#8a5a32'), { parent: M.apDoorL, x: 0.25 }); sph(0.02, toon('#e8c84a'), { parent: M.apDoorL, x: 0.44, z: 0.03 });
    M.apDoorR = group({ parent: M.apar, x: 0.5, y: 0.95, z: 0.26 }); tbox(0.5, 1.8, 0.03, toon('#8a5a32'), { parent: M.apDoorR, x: -0.25 }); sph(0.02, toon('#e8c84a'), { parent: M.apDoorR, x: -0.44, z: 0.03 });
    tbox(0.94, 0.03, 0.44, toon('#5a3a1e'), { parent: M.apar, y: 0.55 }); tbox(0.94, 0.03, 0.44, toon('#5a3a1e'), { parent: M.apar, y: 1.2 });
    for (let k = 0; k < 4; k++) tbox(0.8, 0.1, 0.36, toon(['#c8a0b8', '#8ab0c8', '#e8d8a8', '#a8c8a0'][k]), { parent: M.apar, y: 0.18 + k * 0.1, z: 0.0 });
    M.envIn = mkEnvW(M.apar, 3); M.envIn.position.set(0.1, 0.6, 0.06); M.envIn.rotation.y = 0.2; M.envIn.visible = true; }
  // ---------- garden: two wooden stools for the Saturday guitar lessons ----------
  { M.stools = group({ parent: root, x: X.garden }); for (const [x, z] of [[-0.55, -0.45], [0.55, -0.45]]) { const st = group({ parent: M.stools, x, z }); cyl(0.19, 0.19, 0.05, toon('#8a5a32'), { parent: st, y: 0.43 }); for (let k = 0; k < 3; k++) { const a = k * 2.094; cyl(0.02, 0.025, 0.42, toon('#5a3a1e'), { parent: st, x: 0.13 * Math.cos(a), y: 0.2, z: 0.13 * Math.sin(a) }); } } }
  // ---------- condo (Marga's house): Nestor's speakers and cable coils ----------
  { M.cSpk = group({ parent: H.condoR }); for (const [x, z, h] of [[1.55, 0.35, 0.9], [1.0, 1.1, 0.7], [-1.9, 0.6, 0.9]]) { const g = group({ parent: M.cSpk, x, z }); tbox(0.44, h, 0.38, toon('#1a1a1e'), { parent: g, y: h / 2 }); cyl(0.13, 0.13, 0.02, toon('#3a3a42'), { parent: g, y: h * 0.6, z: 0.2, rx: Math.PI / 2 }); }
    for (const [x, z] of [[0.4, 0.9], [-0.5, 1.2]]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 20), toon('#1a1a1e')); c.rotation.x = -Math.PI / 2; c.position.set(x, 0.02, z); M.cSpk.add(c); } }
};

export const hmUpdate = (H, w) => { const M = H.hm; if (!M) return; const u = w.hm || {}, f = w.f || 0;
  const hall = !!u.hall; M.ban.userData.gate = hall; M.spk.forEach((g) => (g.visible = hall)); M.micS.visible = false; M.mix.visible = hall; M.amp.visible = hall;
  if (hall) { H.gradBan.userData.gate = false; H.podium.visible = false; if (H.lu) { H.lu.tvBan.userData.gate = false; } }
  M.lvl.forEach((l, k) => { l.visible = hall && k < 2 + Math.round(4 * Math.abs(Math.sin(f * 0.21 + k * 0.3) * (u.music ?? 1))); });
  M.faders.forEach((fd, k) => { fd.position.z = 0.06 + (k === 2 ? 0.05 * Math.sin(f * 0.02) : 0.02 * Math.sin(k)); });
  if (M.pBan) { M.pBan.userData.gate = !!u.pista; if (u.pista && H.kk.pistaBan) H.kk.pistaBan.userData.gate = false; }
  const bk = u.bakery || null; M.bkDory.userData.gate = bk === 'dory'; M.bkHim.userData.gate = bk === 'him'; M.bkTag.userData.gate = bk === 'him';
  if (bk) { H.bkOld.userData.gate = false; if (H.mv && H.mv.bkSign) H.mv.bkSign.userData.gate = false; }
  M.cal.visible = !!u.cal; M.stools.visible = !!u.stools; M.cSpk.visible = !!u.condoSpk; M.cTab.visible = !!u.coraTab;
  M.apar.visible = !!u.apar; M.apDoorL.rotation.y = -(u.apOpen || 0) * 3.0; M.apDoorR.rotation.y = (u.apOpen || 0) * 3.0; M.envIn.visible = !!u.apar && !u.envTaken;
};
