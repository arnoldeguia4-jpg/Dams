// "Ampon": set dressing on top of the shared sets, plus the story's props. buildAp(H, root, X) from world.js build(), apUpdate(H, w) from update().
// Sets used (local coords, x relative to X[set]):
//   house  = Papa's kitchen: table (0.6, -0.3) top 0.745, bench (-1.0, 0.1) seat 0.47, chair (0.75, 0.9); Mama's photo on the back wall (1.0, 1.75, -1.62); door on the right wall (2.12, 0.75).
//   sala   = Papa's sala: sofa (-0.95, -1.55) seat 0.45 facing +z, coffee table (-0.95, -0.5) top 0.43, window (0.35, 1.65, -2.42), bedroom door (-2.55, -2.4), stairs on the right.
//   kanto  = the street corner at night: our lamp post (1.75, -2.9) and the low bench under it (1.0, -2.45) seat 0.42 facing +z.
//   cls    = the exam room: armchair desks x -2.1/-0.7/0.7/2.1, z 0.1/1.15/2.2 (seat 0.38, facing -z), the board at z -2.7.
//   karin  = "TAPSI NI ELI": counter z -1.35 (top 0.95), the cook behind it at z -1.95; tables (-1.2, 0.65) and (1.25, 0.65) top 0.74, benches at z 0.2 / 1.1 seat 0.45.
//   hall   = the graduation hall: stage top 1.02 (z -8.2..-5.0), podium (0, -5.6), chairs x -4.5 + c, z -2.6 + r*1.1 (seat 0.46), c 4/5 aisle.
//   office = Dianne's firm: her desk (0, 0), her chair behind it at (0, -0.55) facing +z; the sign on the back wall (0, 2.45, -2.4); the door side is +z.
//   hosp   = Papa's hospital room: the bed (-0.4, -0.3); Papa sits on its edge (0.12, -0.25) facing +x.
//   lorna  = Papa's house, the Sunday table (the long table (0.2, -0.6) from himig_world): back seats z -1.22 facing +z, front seats z 0.02 facing -z.
import { THREE, toon, unlit, tbox, cyl, sph, plane, group } from './engine.js';

const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const fit = (g, t, maxW, px, font) => { let s = px; g.font = font.replace('$', s); while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = font.replace('$', s); } return s; };
const logoD = (g, x, y, s, fill, ring) => { g.save(); g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = ring; g.fill(); g.lineWidth = s * 0.14; g.strokeStyle = fill; g.stroke(); g.fillStyle = fill; g.font = `bold ${s * 1.25}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', x, y + s * 0.06); g.restore(); };
const sign = (txt, sub, w, h, bg, fg, logo = false) => ctex(1024, Math.round(1024 * h / w), (g, W, Hh) => { g.fillStyle = bg; g.fillRect(0, 0, W, Hh); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(12, 12, W - 24, Hh - 24);
  const lx = logo ? Hh * 0.62 : 0; if (logo) logoD(g, Hh * 0.62, Hh / 2, Hh * 0.32, bg, fg);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = (W + lx * 1.2) / 2, mw = W - 80 - lx * 1.2;
  if (sub) { fit(g, txt, mw, Hh * 0.42, 'bold $px Arial Black, Arial'); g.fillText(txt, cx, Hh * 0.4); fit(g, sub, mw, Hh * 0.2, 'bold $px Arial'); g.fillText(sub, cx, Hh * 0.75); }
  else { fit(g, txt, mw, Hh * 0.55, 'bold $px Arial Black, Arial'); g.fillText(txt, cx, Hh * 0.53); } });
const signM = (H, parent, txt, sub, w, h, bg, fg, o = {}) => { const m = plane(w, h, new THREE.MeshBasicMaterial({ map: sign(txt, sub, w, h, bg, fg, o.logo), fog: false }), { parent, x: o.x || 0, y: o.y || 0, z: o.z || 0, ry: o.ry || 0 }); H.texts.push(m); m.userData.gate = false; return m; };
const momPic = (g, w, h) => { g.fillStyle = '#f2e8dc'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6d8c8'); gr.addColorStop(1, '#e8c0b0'); g.fillStyle = gr; g.fillRect(12, 12, w - 24, h - 24);
  g.fillStyle = '#1e1410'; g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.26, h * 0.26, 0, 0, 7); g.fill(); g.fillStyle = '#c8926a'; g.beginPath(); g.arc(w / 2, h * 0.44, w * 0.19, 0, 7); g.fill();
  g.fillStyle = '#fbf8f2'; g.beginPath(); g.ellipse(w / 2, h * 0.92, w * 0.32, h * 0.22, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#3a2a22'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * w * 0.07, h * 0.43, w * 0.025, Math.PI + 0.3, -0.3); g.stroke(); }
  g.beginPath(); g.arc(w / 2, h * 0.5, w * 0.06, 0.3, Math.PI - 0.3); g.stroke(); };

// ===== props (registered in main.js PR) =====
// a bilao of white puto with yellow cheese tops (Tita's orders)
export const mkPutoBilao = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.05, 26), toon('#c8a060')); b.castShadow = true; p.add(b);
  const lf = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.01, 26), toon('#4a9a3a')); lf.position.y = 0.03; p.add(lf);
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { if (i * i + j * j > 10) continue; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.031, 0.035, 10), toon('#fbfaf2')); c.position.set(i * 0.062, 0.055, j * 0.062); p.add(c);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.012), toon('#f2c230')); ch.position.set(i * 0.062, 0.076, j * 0.062); p.add(ch); }
  p.visible = false; return p; };
// Joy's white blouse, folded over the arm
export const mkBlouse = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.24), toon('#fbfbf8')); b.castShadow = true; p.add(b);
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.06), toon('#eef0f4')); c.position.set(0, 0.03, -0.08); p.add(c); p.visible = false; return p; };
// the bank envelope Tita holds (manila with a blue band)
export const mkBankEnv = (parent) => { const p = new THREE.Group(); parent.add(p); const e = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.008), toon('#d8b878')); e.castShadow = true; p.add(e);
  const s = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.01), toon('#2a4a8a')); s.position.y = 0.1; p.add(s); p.visible = false; return p; };
// Eli's cardboard sign at the graduation: the lettering faces the stage side (+z of the prop); the back is plain cardboard
export const mkKarton = (parent) => { const p = new THREE.Group(); parent.add(p);
  const t = ctex(700, 400, (g, w, h) => { g.fillStyle = '#d8b07a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8804a'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c8202a';
    fit(g, "MAGIGING ASAWA", w - 60, 96, 'bold $px Arial Black, Arial'); g.fillText('MAGIGING ASAWA', w / 2, h * 0.32); fit(g, "KO 'YAN!", w - 60, 120, 'bold $px Arial Black, Arial'); g.fillText("KO 'YAN!", w / 2, h * 0.68); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), new THREE.MeshBasicMaterial({ map: t })); f.position.z = 0.006; p.add(f);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.008), toon('#c8a070')); p.add(bk); p.visible = false; return p; };
// a standing photo frame (Mama), for Dianne's desk and the ending
export const mkFrameMa = (parent) => { const p = new THREE.Group(); parent.add(p); const fr = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.02), toon('#8a5a32')); fr.position.y = 0.11; fr.rotation.x = -0.15; fr.castShadow = true; p.add(fr);
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.18), new THREE.MeshBasicMaterial({ map: ctex(140, 180, momPic) })); ph.position.set(0, 0.112, 0.0125); ph.rotation.x = -0.15; p.add(ph); p.visible = false; return p; };
// an open book (reviewer) and a stack of plates (the night she fell asleep)
export const mkBookO = (parent) => { const p = new THREE.Group(); parent.add(p); for (const s of [-1, 1]) { const pg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.21), toon('#fbf8ee')); pg.position.x = s * 0.078; pg.rotation.z = -s * 0.08; p.add(pg);
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.002, 0.006), toon('#8a8a9a')); l.position.set(s * 0.078, 0.009 + 0.006 * (s < 0 ? 1 : 0), -0.07 + k * 0.028); p.add(l); } }
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.22), toon('#2a5aa0')); cv.position.y = -0.008; p.add(cv); p.visible = false; return p; };
export const mkPlates = (parent) => { const p = new THREE.Group(); parent.add(p); for (let k = 0; k < 5; k++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.018, 22), toon('#f6f4ee')); pl.position.set(0.006 * Math.sin(k), 0.02 * k, 0.006 * Math.cos(k)); pl.castShadow = true; p.add(pl); } p.visible = false; return p; };
// the exam sheet on a desk
export const mkExam = (parent) => { const p = new THREE.Group(); parent.add(p); const t = ctex(160, 220, (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a3a'; g.fillRect(14, 14, 90, 10); for (let y = 40; y < h - 10; y += 16) { g.fillStyle = '#9a9aa8'; g.fillRect(14, y, 100 + (y * 7) % 30, 4); g.strokeStyle = '#5a5a6a'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(128 + k * 7, y + 2, 2.5, 0, 7); g.stroke(); } } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.27), new THREE.MeshBasicMaterial({ map: t })); m.rotation.x = -Math.PI / 2; p.add(m); p.visible = false; return p; };
// a wallet photo-size hospital bracelet (Papa's keepsake)
export const mkBand = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 6, 20), toon('#f6c8d8')); b.rotation.x = Math.PI / 2; p.add(b);
  const tg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.004), toon('#fbfbf8')); tg.position.set(0.035, 0, 0); tg.rotation.y = Math.PI / 2; p.add(tg); p.visible = false; return p; };

// ===== set dressing =====
export const buildAp = (H, root, X) => { const M = H.ap = {};
  // ---------- karin: "TAPSI NI ELI" ----------
  { const R = H.karinR; M.kSign = signM(H, R, 'TAPSI NI ELI', 'TAPSILOG • LUGAW • MAINIT NA SABAW', 3.2, 0.5, '#f2c230', '#8a2a1a', { y: 2.25, z: -2.385 });
    M.kBooks = group({ parent: R, x: 1.25 - 0.35, y: 0.76, z: 0.65 + 0.1 }); tbox(0.22, 0.03, 0.3, toon('#2a5aa0'), { parent: M.kBooks }); tbox(0.21, 0.03, 0.29, toon('#c8402a'), { parent: M.kBooks, y: 0.03, ry: 0.2 }); tbox(0.2, 0.03, 0.28, toon('#e8b838'), { parent: M.kBooks, y: 0.06, ry: -0.15 }); }
  // ---------- kanto: the lamp post and the bench under it ----------
  { M.lamp = group({ parent: root, x: X.kanto + 1.75, z: -2.9 }); cyl(0.05, 0.07, 3.6, toon('#3a3e44'), { parent: M.lamp, y: 1.8 }); tbox(0.08, 0.06, 0.7, toon('#3a3e44'), { parent: M.lamp, y: 3.55, z: 0.32 });
    const hd = tbox(0.32, 0.1, 0.2, toon('#2a2e34'), { parent: M.lamp, y: 3.5, z: 0.66 }); const bl = tbox(0.26, 0.03, 0.16, unlit('#fff0c0'), { parent: M.lamp, y: 3.44, z: 0.66, cast: false }); bl.userData.noND = true;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25, 3.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe8a8', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    cone.position.set(0, 1.75, 0.66); M.lamp.add(cone); cone.userData.noND = true; M.cone = cone;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshBasicMaterial({ color: '#ffe0a0', transparent: true, opacity: 0.22, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.012, 0.66); M.lamp.add(pool);
    M.pl = new THREE.PointLight('#ffe2a8', 0, 6, 1.6); M.pl.position.set(0, 3.2, 0.66); M.lamp.add(M.pl);
    M.bench = group({ parent: root, x: X.kanto + 1.0, z: -2.45 }); tbox(1.1, 0.05, 0.34, toon('#8a5a32'), { parent: M.bench, y: 0.42 }); for (const sx of [-0.48, 0.48]) tbox(0.05, 0.42, 0.3, toon('#5a3a1e'), { parent: M.bench, x: sx, y: 0.21 }); }
  // ---------- office: Dianne's firm ----------
  { const P = group({ parent: root, x: X.office }); M.office = P;
    M.oSign = signM(H, P, 'D. SANTOS ACCOUNTING', 'CERTIFIED PUBLIC ACCOUNTANTS', 2.2, 0.5, '#fbfbf8', '#1e2a4a', { y: 2.45, z: -2.4, logo: true });
    M.oFrame = mkFrameMa(P); M.oFrame.position.set(-0.38, 0.76, 0.02); M.oFrame.rotation.y = Math.PI + 0.35; M.oFrame.visible = true;
    // the front wall (seen only from inside: faces -z) with the glass door on the left
    const fw = ctex(1024, 480, (g, w, h) => { g.fillStyle = '#e8e6e0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 600; i++) g.fillRect((i * 97) % w, (i * 61) % h, 3, 3);
      g.fillStyle = '#6a7a8a'; g.fillRect(90, 110, 170, 370); g.fillStyle = '#b8d0e0'; g.fillRect(104, 124, 142, 356); g.fillStyle = '#d8d8d8'; g.fillRect(230, 300, 10, 40);
      g.fillStyle = '#c8c4b8'; g.fillRect(0, h - 14, w, 14); g.fillStyle = '#2a5a3a'; g.fillRect(560, 160, 300, 180); g.fillStyle = '#fbf8ee'; g.fillRect(575, 175, 270, 150); g.fillStyle = '#1e2a4a'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('Salamat po!', 710, 262); });
    M.oFront = plane(6, 2.8, toon('#ffffff', fw), { parent: P, y: 1.4, z: 2.46, ry: Math.PI });
    const pl = group({ parent: P, x: 0.05, y: 0.76, z: 0.22 }); tbox(0.26, 0.06, 0.04, toon('#1e2a4a'), { parent: pl, y: 0.03 }); }
};

export const buildAp2 = (H, root, X) => { const M = H.ap;
  // the sala's front wall (faces -z, so the sala close-ups never look into the void)
  const sw = ctex(1024, 480, (g, w, h) => { g.fillStyle = '#efe0b8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,60,20,0.06)'; for (let i = 0; i < 700; i++) g.fillRect((i * 97) % w, (i * 61) % h, 3, 3);
    g.fillStyle = '#8a5a32'; g.fillRect(0, h - 16, w, 16); g.fillStyle = '#7a4a24'; g.fillRect(760, 90, 170, 390); g.fillStyle = '#9a6a3a'; g.fillRect(776, 106, 138, 374); g.fillStyle = '#d8b040'; g.beginPath(); g.arc(790, 300, 8, 0, 7); g.fill();
    g.fillStyle = '#6a4a2a'; g.fillRect(180, 120, 260, 190); g.fillStyle = '#c8e0f0'; g.fillRect(196, 136, 228, 158); g.fillStyle = '#6a4a2a'; g.fillRect(306, 136, 8, 158); });
  M.sFront = plane(6.4, 2.9, toon('#ffffff', sw), { parent: root, x: X.sala, y: 1.45, z: 2.48, ry: Math.PI }); };

export const apUpdate = (H, w) => { const M = H.ap; if (!M) return; const u = w.ap || {};
  const k = !!u.karin; M.kSign.userData.gate = k; M.kBooks.visible = !!u.kBooks; if (k) { if (H.karinS) H.karinS.userData.gate = false; if (H.mr && H.mr.karinS) H.mr.karinS.userData.gate = false; }
  const kn = !!u.kanto; M.lamp.visible = kn; M.bench.visible = kn; M.pl.intensity = kn ? 4.0 : 0; M.cone.material.opacity = w.night ? 0.1 : 0.0;
  const of = !!u.office; M.office.visible = of; M.oSign.userData.gate = of;
};
