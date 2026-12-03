// Cast for "Mayari at Apolaki" (Kapampangan myth): Bathala, Apolaki (sun god), Mayari (moon goddess), bamboo clubs, sun/moon/halo fx.
import { Pen, bodyFront, INK, fxBurst, fxPuff, fxStars } from './toonbase.js';
export { Pen, INK, fxBurst, fxPuff, fxStars };

// ---- head extras ----
const sunCrown = (p, h) => { const { cx, crown, HH, W, u } = h;
  for (let i = -3; i <= 3; i++) { const a = i * 0.32, bx = cx + Math.sin(a) * 0.36 * W, by = crown + 0.2 * HH - Math.cos(a) * 0.08 * HH, L = (i % 2 ? 0.2 : 0.3) * HH;
    p.poly([[bx - 6 * u, by], [bx + Math.sin(a) * L, by - Math.cos(a) * L], [bx + 6 * u, by]], '#ffcc2a', 1.6 * u); }
  p.band([[cx - 0.47 * W, crown + 0.24 * HH], [cx + 0.47 * W, crown + 0.24 * HH]], '#ffb81c', 0.08 * HH, 1.5 * u);
  p.ell(cx, crown + 0.23 * HH, 0.06 * W, 0.05 * HH, '#e2453c', 1.3 * u); };
const moonHair = (p, h) => { const { cx, crown, HH, W, u } = h;
  for (const s of [-1, 1]) p.band([[cx + s * 0.44 * W, crown + 0.3 * HH], [cx + s * 0.52 * W, crown + 1.35 * HH]], '#1d1820', 0.15 * HH, 1.6 * u, 'round');
  // silver crescent ornament
  const mx = cx + 0.3 * W, my = crown + 0.12 * HH; p.ell(mx, my, 0.12 * W, 0.12 * W, '#eef2ff', 1.5 * u); p.ell(mx + 0.05 * W, my - 0.03 * W, 0.1 * W, 0.1 * W, '#1d1820', 0);
  p.band([[cx - 0.47 * W, crown + 0.26 * HH], [cx + 0.47 * W, crown + 0.26 * HH]], '#c9d2ee', 0.05 * HH, 1.2 * u); };
const elderHead = (p, h) => { const { cx, crown, HH, W, u } = h;
  p.poly([[cx - 0.36 * W, crown + 0.78 * HH], [cx + 0.36 * W, crown + 0.78 * HH], [cx + 0.26 * W, crown + 1.12 * HH], [cx, crown + 1.3 * HH], [cx - 0.26 * W, crown + 1.12 * HH]], '#f1efe8', 1.6 * u);
  p.poly([[cx - 0.5 * W, crown + 0.3 * HH], [cx + 0.5 * W, crown + 0.3 * HH], [cx + 0.44 * W, crown - 0.04 * HH], [cx + 0.22 * W, crown - 0.2 * HH], [cx, crown - 0.06 * HH], [cx - 0.22 * W, crown - 0.2 * HH], [cx - 0.44 * W, crown - 0.04 * HH]], '#f2c440', 1.6 * u);
  for (const s of [-1, 0, 1]) p.ell(cx + s * 0.22 * W, crown + 0.14 * HH, 0.04 * W, 0.04 * W, s ? '#3fa0a8' : '#e2453c', 1 * u); };
const collar = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 36 * u, chin + 0.02 * HH], [tcx + 36 * u, chin + 0.02 * HH], [tcx + 18 * u, chin + 0.22 * HH], [tcx - 18 * u, chin + 0.22 * HH]], col, 1.5 * u); };
const sash = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.band([[tcx - 38 * u, chin + 0.15 * HH], [tcx + 34 * u, chin + 0.75 * HH]], col, 0.09 * HH, 1.4 * u); };
const both = (...fs) => (p, c) => fs.forEach((f) => f(p, c));

// ---- Tungkung Langit & Alunsina ----
const tlHead = (p, h) => { const { cx, crown, HH, W, u } = h;
  p.poly([[cx - 0.3 * W, crown + 0.93 * HH], [cx + 0.3 * W, crown + 0.93 * HH], [cx + 0.2 * W, crown + 1.1 * HH], [cx, crown + 1.18 * HH], [cx - 0.2 * W, crown + 1.1 * HH]], '#2a1c14', 1.6 * u);
  p.band([[cx - 0.48 * W, crown + 0.24 * HH], [cx + 0.48 * W, crown + 0.24 * HH]], '#f2c440', 0.08 * HH, 1.5 * u); p.ell(cx, crown + 0.23 * HH, 0.06 * W, 0.05 * HH, '#3f7ad9', 1.3 * u); };
// Alunsina's jewels drawn on her (flags: comb, crown, neck)
export const alJewels = (o = {}) => (p, h) => { const { cx, crown, HH, W, u } = h;
  for (const s2 of [-1, 1]) p.band([[cx + s2 * 0.44 * W, crown + 0.3 * HH], [cx + s2 * 0.52 * W, crown + 1.35 * HH]], '#1d1414', 0.15 * HH, 1.6 * u, 'round');
  if (o.comb) { const mx = cx + 0.33 * W, my = crown + 0.16 * HH; p.poly([[mx - 0.1 * W, my + 0.03 * HH], [mx + 0.1 * W, my - 0.04 * HH], [mx + 0.1 * W, my + 0.05 * HH], [mx - 0.1 * W, my + 0.1 * HH]], '#eef2ff', 1.3 * u); for (let i = 0; i < 4; i++) p.stroke([[mx - 0.07 * W + i * 0.05 * W, my + 0.07 * HH - i * 0.017 * HH], [mx - 0.07 * W + i * 0.05 * W, my + 0.15 * HH - i * 0.017 * HH]], 1.5 * u, '#c9d2ee'); }
  if (o.crown) { p.poly([[cx - 0.4 * W, crown + 0.22 * HH], [cx + 0.4 * W, crown + 0.22 * HH], [cx + 0.42 * W, crown - 0.04 * HH], [cx + 0.22 * W, crown + 0.08 * HH], [cx, crown - 0.16 * HH], [cx - 0.22 * W, crown + 0.08 * HH], [cx - 0.42 * W, crown - 0.04 * HH]], '#ffcc2a', 1.6 * u); p.ell(cx, crown + 0.1 * HH, 0.05 * W, 0.05 * W, '#e2453c', 1 * u); } };
export const alNeck = (on = true) => (p, c) => { const { tcx, chin, HH, u } = c; if (!on) return;
  for (let i = 0; i < 9; i++) { const t = i / 8, x = tcx - 26 * u + 52 * u * t, y = chin + 0.06 * HH + Math.sin(Math.PI * t) * 0.2 * HH; p.ell(x, y, 3.4 * u, 3.4 * u, i === 4 ? '#7fd0ff' : '#fffbe6', 1 * u); } };
// ---- Lam-ang & Ines ----
const putongR = (p, h) => { const { cx, crown, HH, W, u } = h; p.band([[cx - 0.48 * W, crown + 0.24 * HH], [cx + 0.48 * W, crown + 0.24 * HH]], '#c2453c', 0.1 * HH, 1.5 * u); p.poly([[cx + 0.4 * W, crown + 0.2 * HH], [cx + 0.62 * W, crown + 0.1 * HH], [cx + 0.58 * W, crown + 0.32 * HH]], '#c2453c', 1.2 * u); };
const inesHair = (p, h) => { const { cx, crown, HH, W, u } = h; for (const s2 of [-1, 1]) p.band([[cx + s2 * 0.44 * W, crown + 0.3 * HH], [cx + s2 * 0.5 * W, crown + 1.25 * HH]], '#1d1414', 0.15 * HH, 1.6 * u, 'round'); p.ell(cx + 0.34 * W, crown + 0.16 * HH, 0.08 * W, 0.07 * HH, '#f4f1ea', 1.3 * u); };
const inabel = (p, c) => { const { tcx, chin, HH, u } = c; for (let i = 0; i < 3; i++) p.band([[tcx - 40 * u, chin + (0.95 + i * 0.12) * HH], [tcx + 40 * u, chin + (0.95 + i * 0.12) * HH]], i % 2 ? '#f4f1ea' : '#c2453c', 0.035 * HH, 0.8 * u); };
export const OUT = {
  lira: { id: 'lira', o: { jacket: '#f2c440', pants: '#a8704a', boots: '#a8704a', hat: 'hair', hair: '#1d1414', skin: '#a8704a', dress: '#e2853c', buttons: '#ffffff' }, head: inesHair, seed: 4 },
  ama: { id: 'ama', o: { jacket: '#e8dcc0', pants: '#4a3a2a', boots: '#9a6a48', hat: 'hair', hair: '#2a1d16', skin: '#9a6a48', buttons: '#8a5a34', moustache: '#2a1d16', build: 'stout' }, head: putongR, seed: 5 },
  wood1: { id: 'wood1', o: { jacket: '#6a8a4a', pants: '#3a3a44', boots: '#b8794f', hat: 'hair', hair: '#1d1414', skin: '#b8794f', buttons: '#f2c440' }, seed: 11 },
  wood2: { id: 'wood2', o: { jacket: '#4a6a9a', pants: '#2a2a34', boots: '#a8704a', hat: 'hair', hair: '#1d1414', skin: '#a8704a', buttons: '#f2c440', moustache: '#1d1414' }, seed: 13 },
  kap1: { id: 'kap1', o: { jacket: '#c99067', pants: '#c2453c', boots: '#c99067', hat: 'hair', hair: '#1d1414', skin: '#c99067', dress: '#3fa0a8', buttons: '#f2c440' }, seed: 9 },
  kap2: { id: 'kap2', o: { jacket: '#e8d8b0', pants: '#8a5a34', boots: '#a8704a', hat: 'hair', hair: '#5a5250', skin: '#a8704a', buttons: '#c2453c', build: 'stout' }, seed: 2 },
  lamang: { id: 'lamang', o: { jacket: '#8a3a2a', pants: '#2a2a34', boots: '#a8704a', hat: 'hair', hair: '#1d1414', skin: '#a8704a', buttons: '#f2c440' }, head: putongR, extra: sash('#f2c440'), seed: 3 },
  ines: { id: 'ines', o: { jacket: '#f4f1ea', pants: '#c99067', boots: '#c99067', hat: 'hair', hair: '#1d1414', skin: '#c99067', dress: '#3f6ab0', buttons: '#c2453c' }, head: inesHair, extra: inabel, seed: 7 },
  diver: { id: 'diver', o: { jacket: '#a8704a', pants: '#3a5a8a', boots: '#a8704a', hat: 'hair', hair: '#1d1414', skin: '#a8704a', buttons: '#a8704a' }, head: (p, h) => { const { cx, crown, HH, W, u } = h; p.band([[cx - 0.48 * W, crown + 0.24 * HH], [cx + 0.48 * W, crown + 0.24 * HH]], '#f4f1ea', 0.07 * HH, 1.3 * u); }, seed: 11 },
  tl: { id: 'tl', o: { jacket: '#3a5a9a', pants: '#2a3050', boots: '#a8704a', hat: 'hair', hair: '#2a1c14', skin: '#a8704a', dress: '#3a5a9a', buttons: '#f2c440', build: 'stout' }, head: tlHead, extra: both(collar('#f2c440'), sash('#eef2ff')), seed: 3 },
  al: { id: 'al', o: { jacket: '#efe2fa', pants: '#c99067', boots: '#c99067', hat: 'hair', hair: '#1d1414', skin: '#c99067', dress: '#b38ad9', buttons: '#ffffff' }, seed: 7 },
  apolaki: { id: 'apolaki', o: { jacket: '#f0a428', pants: '#8a3a1a', boots: '#b8794f', hat: 'hair', hair: '#1d1414', skin: '#b8794f', buttons: '#fff3b0' }, head: sunCrown, extra: both(collar('#ffd84a'), sash('#d2452c')), seed: 3 },
  mayari: { id: 'mayari', o: { jacket: '#dfe6fa', pants: '#c99067', boots: '#c99067', hat: 'hair', hair: '#1d1820', skin: '#c99067', dress: '#7f98d6', buttons: '#ffffff' }, head: moonHair, extra: sash('#eef2ff'), seed: 7 },
  bathala: { id: 'bathala', o: { jacket: '#f6efe0', pants: '#e8dcc4', boots: '#a8704a', hat: 'hair', hair: '#efece6', skin: '#a8704a', dress: '#f6efe0', buttons: '#f2c440', moustache: '#efece6', build: 'stout' }, head: elderHead, extra: sash('#f2c440'), seed: 5 },
};

export const ARM = { hang: [14, 45, 17, 86], up: [16, -28, 22, -82], point: [32, -2, 64, -14], hip: [28, 28, 6, 52], wave: [22, -20, 34, -66], cheer: [20, -30, 34, -80], shield: [20, 0, -2, -40], reach: [30, 20, 58, 30], hold: [30, 30, 58, 34], carry: [18, -30, 6, -84],
  raise: [26, -24, 46, -60], open: [34, 10, 62, 8], face: [24, 6, 2, -46, 1], guard: [28, 4, 40, -40, 1], back: [-6, -40, -26, -70], strike: [34, -6, 66, 6, 1], low: [26, 30, 44, 56, 1], chest: [24, 26, 4, 18, 1] };
export const mixArm = (a, b, t) => a.map((v, i) => (i < 4 ? v + (b[i] - v) * t : t > 0.5 ? b[i] : v));

// bamboo club along the forearm (elbow -> hand) of the given side
const club = (p, H, arm, side, len, col = '#9fbf4a') => { if (!arm) return; const hnd = side > 0 ? H.R : H.L; if (!hnd) return; const u = H.u;
  let dx = side * (arm[2] - arm[0]), dy = arm[3] - arm[1]; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
  const a = [hnd[0] - dx * 12 * u, hnd[1] - dy * 12 * u], b = [hnd[0] + dx * len * u, hnd[1] + dy * len * u];
  p.band([a, b], col, 7 * u, 1.8 * u, 'round'); if (col !== '#9fbf4a') { p.ell(b[0], b[1], 7 * u, 7 * u, '#f2c440', 1.8 * u); }
  for (const t of [0.3, 0.6, 0.88]) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; p.stroke([[x - dy * 4.5 * u, y + dx * 4.5 * u], [x + dy * 4.5 * u, y - dx * 4.5 * u]], 1.6 * u); }
  p.dot(hnd[0], hnd[1], 5.5 * u); };
// one blind eye: lid closed with a silver mark (screen-right eye)
const blindEye = (p, h) => { const { cx, hc, u, facing } = h, x = cx + 7 * u * (facing || 0) + 13 * u, y = hc;
  p.ell(x, y, 10 * u, 8 * u, '#c99067', 0); p.arc(x, y - 1 * u, 8 * u, 4 * u, 20, 160, 3.4 * u);
  p.stroke([[x + 5 * u, y - 9 * u], [x + 9 * u, y + 7 * u]], 2.2 * u, '#cfd8ff'); };

const handOnEye = (p, h) => { const { cx, hc, u, facing } = h, x = cx + 7 * u * (facing || 0) + 13 * u, y = hc;
  p.stroke([[x + 30 * u, y + 95 * u], [x + 22 * u, y + 40 * u], [x + 4 * u, y + 4 * u]], 5.2 * u, '#6f7390'); p.dot(x + 2 * u, y + 1 * u, 9 * u); };
const body = (g, s, sx, sy) => { const C = s.who; g.scale(sx, sy); if (s.flipX) { g.translate(600, 0); g.scale(-1, 1); }
  bodyFront(new Pen(g), C.o, { phase: s.phase || 0, expr: s.expr || 'neutral', mode: s.mode || 'stand', look: s.look || 0, blink: s.blink || 0, lift: 50, tilt: s.tilt || 0, headTilt: s.headTilt || 0, wave: s.wave, facing: s.facing || 0, seed: C.seed || 1,
    armL: s.armL, armR: s.armR, extra: s.extra || C.extra,
    hold: s.club ? (pp, H) => club(pp, H, s.club === 'L' ? s.armL : s.armR, s.club === 'L' ? -1 : 1, s.clubLen || 62, s.clubCol) : null,
    headExtra: (pp, h) => { if (C.head) C.head(pp, h); if (s.blind) blindEye(pp, h); if (s.handEye) handOnEye(pp, h); if (s.head) s.head(pp, h); } }); };
export const drawChar = (g, s) => { g.save(); body(g, s, g.canvas.width / 600, g.canvas.height / 1000); g.restore(); };
export const drawLying = (g, s) => { g.save(); g.translate(0, g.canvas.height); g.rotate(-Math.PI / 2); g.save(); body(g, s, g.canvas.height / 600, g.canvas.width / 1000); g.restore(); g.restore(); };

// ---------------- sky bodies ----------------
/** the sun with a face (512); t phase, mood 'happy'|'angry'|'sad' */
export const drawSun = (g, t = 0, mood = 'happy', bright = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  const gr = g.createRadialGradient(256, 256, 60, 256, 256, 256); gr.addColorStop(0, `rgba(255,230,140,${0.95 * bright})`); gr.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.save(); g.translate(256, 256); g.rotate(t * 0.6); g.fillStyle = mood === 'angry' ? '#ff7a2a' : '#ffb21c'; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round';
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-22, -128); g.lineTo(0, -196 - (i % 2) * 26); g.lineTo(22, -128); g.closePath(); g.fill(); g.stroke(); } g.restore();
  g.fillStyle = mood === 'angry' ? '#ff9a3a' : '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 130, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(215, 205, 50, 30, -0.5, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round';
  if (mood === 'angry') { for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(256 + sx * 70, 215); g.lineTo(256 + sx * 25, 235); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(256 + sx * 45, 255, 10, 0, 7); g.fill(); } g.beginPath(); g.arc(256, 325, 30, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
  else if (mood === 'sad') { for (const sx of [-1, 1]) { g.beginPath(); g.arc(256 + sx * 45, 252, 16, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } g.beginPath(); g.arc(256, 325, 24, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
  else { for (const sx of [-1, 1]) { g.beginPath(); g.arc(256 + sx * 45, 258, 18, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } g.beginPath(); g.arc(256, 290, 40, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = 'rgba(255,120,90,0.5)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(256 + sx * 80, 300, 20, 12, 0, 0, 7); g.fill(); } }
  g.restore(); };
/** the moon with a face (512); bright 0..1, blind: right eye closed with a scar, open 0..1 opens the good eye */
export const drawMoon = (g, bright = 1, blind = 0, open = 1, sad = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  const gr = g.createRadialGradient(256, 256, 80, 256, 256, 256); gr.addColorStop(0, `rgba(200,215,255,${0.7 * bright})`); gr.addColorStop(1, 'rgba(180,200,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  const c = Math.round(205 + 40 * bright); g.fillStyle = `rgb(${c - 8},${c - 2},${Math.min(255, c + 12)})`; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 150, 0, 7); g.fill(); g.stroke();
  g.fillStyle = `rgba(150,160,200,${0.35 + 0.2 * (1 - bright)})`; for (const [x, y, r] of [[190, 180, 26], [330, 200, 18], [310, 340, 30], [200, 350, 16], [360, 280, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  if (bright < 1) { g.fillStyle = `rgba(40,50,90,${0.45 * (1 - bright)})`; g.beginPath(); g.arc(256, 256, 146, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round';
  // left eye: open & glowing (or closed when open = 0)
  if (open > 0.5) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(205, 250, 26, 30 * open, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(210, 254, 12, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(215, 247, 5, 0, 7); g.fill(); }
  else { g.beginPath(); g.arc(205, 245, 24, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  if (blind > 0) { g.beginPath(); g.arc(307, 245, 24, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.strokeStyle = 'rgba(120,130,180,0.9)'; g.lineWidth = 7; g.beginPath(); g.moveTo(318, 205); g.lineTo(296, 290); g.stroke(); g.strokeStyle = INK; g.lineWidth = 9; }
  else { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(307, 250, 26, 30 * open, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(302, 254, 12, 0, 7); g.fill(); }
  if (sad) { g.beginPath(); g.arc(256, 345, 26, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); } else { g.beginPath(); g.arc(256, 300, 30, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  g.restore(); };
/** a soft halo with rays behind a god (512); kind 'sun'|'moon' */
export const drawHalo = (g, kind = 'sun', t = 0, a = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  const rgb = kind === 'sun' ? '255,200,80' : kind === 'red' ? '255,110,60' : '190,210,255';
  const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, `rgba(${rgb},${0.9 * a})`); gr.addColorStop(0.45, `rgba(${rgb},${0.45 * a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.translate(256, 256); g.rotate(t); g.fillStyle = `rgba(${rgb},${0.35 * a})`;
  for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(-10, -60); g.lineTo(0, -250); g.lineTo(10, -60); g.closePath(); g.fill(); }
  if (kind === 'moon') { g.rotate(-t); g.strokeStyle = `rgba(235,240,255,${0.8 * a})`; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.stroke(); }
  else { g.rotate(-t); g.strokeStyle = `rgba(255,236,150,${0.85 * a})`; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.stroke(); }
  g.restore(); };
/** a flame tongue (512 x 768), t phase */
export const drawFlame = (g, t = 0) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 512, h / 768);
  const sw = Math.sin(t * Math.PI * 2) * 30, sw2 = Math.cos(t * Math.PI * 2) * 20;
  for (const [c, k] of [['#e2453c', 1], ['#ff9a2a', 0.72], ['#ffe066', 0.42]]) { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = k === 1 ? 9 : 0;
    g.beginPath(); g.moveTo(256 - 170 * k, 740); g.bezierCurveTo(256 - 220 * k, 520, 256 - 60 * k + sw2, 420, 256 + sw * k, 760 - 700 * k); g.bezierCurveTo(256 + 80 * k + sw2, 420 + 100 * (1 - k), 256 + 230 * k, 520, 256 + 170 * k, 740); g.closePath(); g.fill(); if (k === 1) g.stroke(); }
  g.restore(); };
/** night sky pane with stars, soft left edge (1024 x 1024) */
export const drawNight = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 1024, s / 1024);
  const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, 'rgba(20,28,70,0)'); gr.addColorStop(0.45, 'rgba(20,28,70,0.9)'); gr.addColorStop(1, 'rgba(14,18,50,0.98)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { const x = 420 + (i * 137.5) % 600, y = (i * 263.1) % 1000 + 10, tw = 0.6 + 0.4 * Math.sin(t * 6 + i), r = 2 + (i % 4); g.fillStyle = `rgba(255,255,240,${0.9 * tw})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.restore(); };
/** a single star sparkle (512) */
export const drawSpark = (g, col = '#ffffff') => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(256, 40); g.quadraticCurveTo(276, 236, 472, 256); g.quadraticCurveTo(276, 276, 256, 472); g.quadraticCurveTo(236, 276, 40, 256); g.quadraticCurveTo(236, 236, 256, 40); g.closePath(); g.fill(); g.stroke(); g.restore(); };
/** a tear drop (512) */
export const drawTear = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#8fd0ff'; g.strokeStyle = INK; g.lineWidth = 14;
  g.beginPath(); g.moveTo(256, 60); g.bezierCurveTo(330, 200, 400, 280, 400, 340); g.arc(256, 340, 144, 0, Math.PI); g.bezierCurveTo(112, 280, 182, 200, 256, 60); g.closePath(); g.fill(); g.stroke(); g.restore(); };

// ---------------- fx ----------------
export const glow = (g, rgb = '255,236,170', a = 0.8) => { const s = g.canvas.width, gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.4, `rgba(${rgb},${a * 0.45})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, s, s); };
export const drawText = (g, txt, { col = '#ffffff', font = 'bold 230px Georgia, serif', stroke = INK, lw = 22 } = {}) => {
  const w = g.canvas.width, h = g.canvas.height; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(txt, w / 2, h / 2, w * 0.94); g.fillStyle = col; g.fillText(txt, w / 2, h / 2, w * 0.94);
};
export const drawTag = (g, txt) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.fillStyle = '#c99a5e'; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.rect(30, 50, w - 60, h - 100); g.fill(); g.stroke();
  g.fillStyle = '#3a2216'; g.font = 'bold 170px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6, w - 120); g.restore(); };

// ---------------- story fx ----------------
const outline = (g, w = 10) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };
export const drawHeart = (g, col = '#ff5a8a') => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(256, 440); g.bezierCurveTo(60, 300, 80, 90, 256, 170); g.bezierCurveTo(432, 90, 452, 300, 256, 440); g.closePath(); g.fill(); g.stroke(); g.restore(); };
export const drawSapling = (g, wilt = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g, 8);
  g.fillStyle = '#a8603a'; g.beginPath(); g.moveTo(170, 360); g.lineTo(342, 360); g.lineTo(320, 480); g.lineTo(192, 480); g.closePath(); g.fill(); g.stroke();
  const col = wilt > 0.5 ? '#8a7a3a' : '#4f9a3a';
  g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 360); g.quadraticCurveTo(256 + 80 * wilt, 250, 256 + 150 * wilt, 170 + 160 * wilt); g.stroke(); g.strokeStyle = wilt > 0.5 ? '#7a6a3a' : '#3f7a2a'; g.lineWidth = 8; g.stroke();
  for (const [t, sd] of [[0.35, -1], [0.55, 1], [0.75, -1], [0.92, 1]]) { const x = 256 + 150 * wilt * t * t, y = 360 - (190 - 160 * wilt) * t; g.save(); g.translate(x, y); g.rotate(sd * (0.9 + 1.2 * wilt)); g.fillStyle = col; outline(g, 6); g.beginPath(); g.ellipse(0, -36, 18, 38, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  g.restore(); };
/** a clay jar pouring water (512) */
/** an island spirit (512 x 768): a soft glowing wisp with kind eyes; t phase, a alpha, col rgb */
export const drawSpirit = (g, t = 0, col = '150,240,220', calm = 1) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 512, h / 768);
  const gr = g.createRadialGradient(256, 330, 0, 256, 330, 250); gr.addColorStop(0, `rgba(${col},0.75)`); gr.addColorStop(0.5, `rgba(${col},0.3)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 512, 768);
  const sw = Math.sin(t * Math.PI * 2) * 30;
  g.fillStyle = `rgba(235,255,250,0.92)`; g.strokeStyle = `rgba(${col},1)`; g.lineWidth = 10; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(256, 120); g.bezierCurveTo(370, 120, 400, 260, 380, 380); g.bezierCurveTo(360, 500, 320 + sw, 600, 270 + sw * 1.6, 720); g.bezierCurveTo(250, 640, 200, 560, 150, 470); g.bezierCurveTo(110, 380, 130, 120, 256, 120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#1e2a3a'; for (const x of [215, 297]) { g.beginPath(); g.ellipse(x, 260, 15, calm ? 22 : 26, 0, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; for (const x of [221, 303]) { g.beginPath(); g.arc(x, 250, 5, 0, 7); g.fill(); }
  if (calm) { g.strokeStyle = '#1e2a3a'; g.lineWidth = 6; g.beginPath(); g.arc(256, 315, 18, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else { g.fillStyle = '#1e2a3a'; g.beginPath(); g.ellipse(256, 320, 12, 16, 0, 0, 7); g.fill(); }
  g.restore(); };
/** a glowing pile of gold coins and a little chest (512); a: glow */
export const drawGold = (g, glowA = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  if (glowA > 0) { const gr = g.createRadialGradient(256, 300, 0, 256, 300, 260); gr.addColorStop(0, `rgba(255,220,110,${0.85 * glowA})`); gr.addColorStop(1, 'rgba(255,220,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
  outline(g, 8); g.fillStyle = '#8a5a34'; g.beginPath(); g.rect(150, 250, 212, 140); g.fill(); g.stroke(); g.fillStyle = '#6a4428'; g.beginPath(); g.moveTo(150, 250); g.quadraticCurveTo(256, 170, 362, 250); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e2b23a'; g.beginPath(); g.rect(240, 280, 32, 40); g.fill(); g.stroke();
  for (let i = 0; i < 18; i++) { const x = 110 + (i * 53) % 300, y = 400 + (i % 3) * 22 - (i % 5 === 0 ? 30 : 0); g.fillStyle = i % 2 ? '#f2c440' : '#e2a82a'; outline(g, 5); g.beginPath(); g.ellipse(x, y, 34, 14, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#f2c440'; for (let i = 0; i < 5; i++) { const x = 190 + i * 33, y = 236 - (i % 2) * 14; g.beginPath(); g.ellipse(x, y, 28, 12, 0, 0, 7); g.fill(); g.stroke(); }
  g.strokeStyle = '#fffbe0'; g.lineWidth = 6; for (const [x, y] of [[120, 200], [400, 180], [330, 130]]) { g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x + 18, y); g.moveTo(x, y - 18); g.lineTo(x, y + 18); g.stroke(); }
  g.restore(); };
/** a breaking wave (512); rise 0..1 */
export const drawWave = (g, rise = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.translate(0, 512 * (1 - rise) * 0.6);
  g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = '#2f6f9c';
  g.beginPath(); g.moveTo(20, 500); g.bezierCurveTo(60, 200, 260, 40, 420, 120); g.bezierCurveTo(470, 150, 440, 230, 380, 200); g.bezierCurveTo(330, 180, 340, 120, 300, 140); g.bezierCurveTo(240, 180, 300, 400, 492, 500); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(300, 140); g.bezierCurveTo(330, 110, 380, 110, 420, 120); g.bezierCurveTo(440, 150, 420, 180, 390, 190); g.bezierCurveTo(360, 160, 330, 150, 300, 140); g.fill(); g.stroke();
  g.restore(); };
/** lightning bolt (512) */
export const drawBolt = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#fff6b0'; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.moveTo(280, 20); g.lineTo(190, 250); g.lineTo(260, 250); g.lineTo(200, 492); g.lineTo(340, 200); g.lineTo(270, 200); g.lineTo(330, 20); g.closePath(); g.fill(); g.stroke(); g.restore(); };
/** a dark storm cloud (512) */
export const drawCloud = (g, dark = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); const c = dark ? '#4a5260' : '#f4f6ff'; g.fillStyle = c; outline(g, 9);
  for (const [x, y, r] of [[150, 300, 90], [250, 250, 120], [360, 290, 95], [200, 330, 80], [310, 335, 85]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
  for (const [x, y, r] of [[150, 300, 82], [250, 250, 112], [360, 290, 87], [200, 330, 72], [310, 335, 77]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.restore(); };
/** rain streaks over a whole card (512); t phase */
export const drawRain = (g, t = 0, n = 70) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.strokeStyle = 'rgba(210,230,255,0.75)'; g.lineWidth = 4; g.lineCap = 'round';
  g.lineWidth = 2.5; for (let i = 0; i < n; i++) { const x = (i * 97.3) % 560 - 20, y = ((i * 61.7) % 512 + t * 900) % 560 - 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 24); g.stroke(); } g.restore(); };
/** a basket full of fish (512) */
export const drawFish = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g, 8);
  for (const [x, y, r, c] of [[200, 210, -0.5, '#7fb0c8'], [290, 190, 0.4, '#a8c8d8'], [250, 160, -0.1, '#8ab8a8'], [330, 230, 0.7, '#7fb0c8']]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 70, 28, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(62, 0); g.lineTo(100, -26); g.lineTo(100, 26); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-42, -6, 6, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#b8894f'; g.beginPath(); g.moveTo(110, 250); g.lineTo(402, 250); g.lineTo(370, 470); g.lineTo(142, 470); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#8a6438'; g.lineWidth = 6; for (let y = 290; y < 470; y += 40) { g.beginPath(); g.moveTo(122, y); g.lineTo(392, y); g.stroke(); } g.restore(); };
/** a gossip bubble "Psst…" (512 x 384) */
export const drawBubble = (g, txt = 'PSST…') => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 512, h / 384); outline(g, 10); g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(256, 170, 220, 130, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(180, 280); g.lineTo(140, 370); g.lineTo(250, 295); g.fill(); g.stroke(); g.beginPath(); g.ellipse(256, 170, 212, 122, 0, 0, 7); g.fill();
  g.fillStyle = INK; g.font = 'bold 110px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 172, 400); g.restore(); };
/** a big red X (512) */
export const drawX = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineCap = 'round'; for (const [c, w] of [[INK, 92], ['#e2453c', 64]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(90, 90); g.lineTo(422, 422); g.moveTo(422, 90); g.lineTo(90, 422); g.stroke(); } g.restore(); };
/** sea spray (512) t 0..1 */
export const drawSpray = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.globalAlpha = 1 - t; g.fillStyle = '#f4f8ff'; outline(g, 6);
  for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 11), r = 60 + 200 * t + (i % 3) * 20; g.beginPath(); g.arc(256 + Math.cos(a) * r, 440 + Math.sin(a) * r, 26 - 10 * t, 0, 7); g.fill(); g.stroke(); } g.restore(); };
/** an arrow (512) */
export const drawArrow = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(60, 300); g.lineTo(440, 200); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 9; g.stroke();
  g.fillStyle = '#c9ccd0'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(470, 192); g.lineTo(420, 175); g.lineTo(430, 222); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e2453c'; for (const dy of [-22, 22]) { g.beginPath(); g.moveTo(60, 300); g.lineTo(100, 290 + dy); g.lineTo(110, 300); g.closePath(); g.fill(); g.stroke(); } g.restore(); };
/** lava + smoke column (512 x 768); t phase */
export const drawEruption = (g, t = 0) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 512, h / 768);
  const gr = g.createRadialGradient(256, 640, 10, 256, 640, 260); gr.addColorStop(0, 'rgba(255,170,60,0.95)'); gr.addColorStop(1, 'rgba(255,90,30,0)'); g.fillStyle = gr; g.fillRect(0, 380, 512, 388);
  for (let i = 0; i < 9; i++) { const y = 560 - i * 62 - (t * 60) % 62, r = 70 + i * 14, x = 256 + Math.sin(i * 1.7 + t) * 30; g.fillStyle = i < 2 ? '#e2602a' : `rgba(${70 - i * 3},${64 - i * 3},${70 - i * 3},0.95)`; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#ffb030'; g.strokeStyle = INK; g.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35, d = 120 + ((t * 200 + i * 70) % 160); g.beginPath(); g.arc(256 + Math.cos(a) * d, 640 + Math.sin(a) * d, 12, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
// ---- Alunsina's jewels as loose objects (512) ----
export const drawNecklace = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.strokeStyle = '#c9a040'; g.lineWidth = 6; g.beginPath(); g.arc(256, 200, 150, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  for (let i = 0; i < 13; i++) { const a = (0.15 + 0.7 * i / 12) * Math.PI, x = 256 + Math.cos(a) * 150, y = 200 + Math.sin(a) * 150; g.fillStyle = i === 6 ? '#7fd0ff' : '#fffbe6'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(x, y, i === 6 ? 30 : 20, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
export const drawComb = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#eef2ff'; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.moveTo(100, 220); g.quadraticCurveTo(256, 120, 412, 220); g.lineTo(412, 260); g.lineTo(100, 260); g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i < 11; i++) { g.beginPath(); g.roundRect(108 + i * 28, 258, 16, 110, 6); g.fill(); g.stroke(); } g.fillStyle = '#c9d2ee'; g.beginPath(); g.arc(256, 200, 18, 0, 7); g.fill(); g.restore(); };
export const drawCrown = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#ffcc2a'; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.moveTo(90, 380); g.lineTo(80, 170); g.lineTo(170, 270); g.lineTo(256, 120); g.lineTo(342, 270); g.lineTo(432, 170); g.lineTo(422, 380); g.closePath(); g.fill(); g.stroke();
  for (const [x, y, c] of [[256, 300, '#e2453c'], [160, 330, '#3fa0a8'], [352, 330, '#3fa0a8']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.stroke(); } g.restore(); };

// ---- Lam-ang fx ----
/** the giant berkakan fish, side view facing left (1024 x 640); open 0..1 */
export const drawBigFish = (g, open = 0, t = 0) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 1024, h / 640); g.lineJoin = 'round';
  const o = open * 0.55, sw = Math.sin(t * 6) * 18;
  g.fillStyle = '#3a6a8a'; g.strokeStyle = INK; g.lineWidth = 14;
  g.beginPath(); g.moveTo(860, 320); g.lineTo(1000, 180 + sw); g.lineTo(990, 460 + sw); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(170, 320 - 40 * o); g.bezierCurveTo(260, 90, 700, 60, 880, 320); g.bezierCurveTo(700, 580, 260, 550, 170, 320 + 40 * o); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#9fc4d8'; g.beginPath(); g.moveTo(200, 340 + 30 * o); g.bezierCurveTo(330, 500, 640, 520, 820, 360); g.bezierCurveTo(640, 470, 330, 450, 200, 340 + 30 * o); g.fill();
  g.fillStyle = '#2a4a6a'; g.beginPath(); g.moveTo(450, 110); g.lineTo(560, 20); g.lineTo(620, 100); g.closePath(); g.fill(); g.stroke();
  // mouth
  g.fillStyle = '#5a1e28'; g.beginPath(); g.moveTo(150, 320); g.lineTo(330, 320 - 200 * o); g.lineTo(330, 320 + 200 * o); g.closePath(); g.fill(); if (o > 0.05) g.stroke();
  g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const x = 180 + i * 26, yt = 320 - (200 * o) * (x - 150) / 180, yb = 320 + (200 * o) * (x - 150) / 180; if (o > 0.05) { g.beginPath(); g.moveTo(x - 10, yt); g.lineTo(x, yt + 26); g.lineTo(x + 10, yt); g.fill(); g.beginPath(); g.moveTo(x - 10, yb); g.lineTo(x, yb - 26); g.lineTo(x + 10, yb); g.fill(); } }
  // eye
  g.fillStyle = '#ffe066'; g.lineWidth = 10; g.beginPath(); g.arc(380, 230, 40, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(372, 232, 12, 26, 0, 0, 7); g.fill();
  g.lineWidth = 12; g.beginPath(); g.moveTo(330, 175); g.lineTo(430, 200); g.stroke();
  g.restore(); };
/** a small pile of bones on sand (512) */
export const drawBones = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#f4f1e6'; g.strokeStyle = INK; g.lineWidth = 9;
  const bone = (x, y, r, L) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.roundRect(-L / 2, -12, L, 24, 10); g.fill(); g.stroke(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { g.beginPath(); g.arc(sx * L / 2, sy * 13, 17, 0, 7); g.fill(); g.stroke(); } g.restore(); };
  bone(170, 380, 0.4, 170); bone(320, 400, -0.3, 190); bone(250, 330, 1.4, 150); bone(380, 330, 0.9, 120);
  g.beginPath(); g.arc(256, 250, 70, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(256 + sx * 26, 245, 15, 20, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(246, 285); g.lineTo(266, 285); g.lineTo(256, 270); g.fill();
  g.restore(); };
/** white rooster (512); crow 0..1 opens the beak, wings up */
export const drawRooster = (g, crow = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  g.fillStyle = '#2a2a30'; for (const [a, l] of [[-0.6, 160], [-0.3, 180], [0, 150]]) { g.beginPath(); g.moveTo(150, 300); g.quadraticCurveTo(60 + a * 100, 200 + a * 60, 60 + a * 60 - l * 0.1, 150 + a * 140); g.lineTo(130, 280); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#f8f6ee'; g.beginPath(); g.ellipse(250, 310, 120, 95, -0.15, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(330, 200, 52, 62, 0.2, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e2453c'; g.beginPath(); g.moveTo(300, 150); g.lineTo(320, 110); g.lineTo(340, 140); g.lineTo(360, 105); g.lineTo(372, 160); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(368, 250, 12, 22, 0, 0, 7); g.fill();
  g.fillStyle = '#f2c440'; g.beginPath(); g.moveTo(375, 195 - 12 * crow); g.lineTo(430, 205 - 20 * crow); g.lineTo(378, 215); g.closePath(); g.fill(); g.stroke();
  if (crow > 0.3) { g.beginPath(); g.moveTo(378, 220); g.lineTo(428, 232 + 14 * crow); g.lineTo(378, 228); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.arc(342, 190, 8, 0, 7); g.fill();
  g.fillStyle = '#e9e4d6'; g.save(); g.translate(240, 300); g.rotate(-0.6 * crow); g.beginPath(); g.ellipse(0, 0, 70, 42, -0.3, 0, 7); g.fill(); g.stroke(); g.restore();
  g.strokeStyle = '#e0a030'; g.lineWidth = 12; for (const x of [220, 280]) { g.beginPath(); g.moveTo(x, 395); g.lineTo(x, 470); g.lineTo(x + 26, 482); g.stroke(); }
  g.restore(); };
/** grey dog sitting (512); bark 0..1 */
export const drawDog = (g, bark = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  g.fillStyle = '#8f8f98'; g.beginPath(); g.ellipse(250, 360, 110, 100, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(130, 380); g.quadraticCurveTo(70, 300, 100, 250); g.lineWidth = 22; g.stroke(); g.lineWidth = 10;
  g.beginPath(); g.ellipse(300, 210, 85, 75, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#6a6a74'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(300 + sx * 70, 160, 26, 50, sx * 0.4, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#d8d8de'; g.beginPath(); g.ellipse(340, 250, 50, 34 + 16 * bark, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(372, 232, 14, 10, 0, 0, 7); g.fill(); for (const x of [278, 330]) { g.beginPath(); g.arc(x, 195, 9, 0, 7); g.fill(); }
  if (bark > 0.2) { g.fillStyle = '#7a1e28'; g.beginPath(); g.ellipse(340, 268, 22, 14 * bark, 0, 0, 7); g.fill(); }
  g.fillStyle = '#8f8f98'; for (const x of [210, 290]) { g.beginPath(); g.roundRect(x, 420, 40, 60, 14); g.fill(); g.stroke(); }
  g.restore(); };
/** a woven tapis bundle (512) */
export const drawBundle = (g, glowA = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  if (glowA > 0) { const gr = g.createRadialGradient(256, 300, 0, 256, 300, 256); gr.addColorStop(0, `rgba(255,220,120,${0.9 * glowA})`); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
  g.fillStyle = '#c2453c'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 320, 190, 90, 0, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? '#f4f1ea' : '#1e2a5a'; g.lineWidth = 12; g.beginPath(); g.ellipse(256, 320, 190 - i * 8, 90 - i * 22, 0, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
  g.fillStyle = '#c2453c'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(230, 240); g.lineTo(256, 200); g.lineTo(282, 240); g.closePath(); g.fill(); g.stroke();
  g.restore(); };
/** light rays from the surface (512 x 1024) */
export const drawRays = (g, t = 0) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 512, h / 1024);
  for (let i = 0; i < 6; i++) { const x = 40 + i * 90 + 20 * Math.sin(t + i); const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, 'rgba(220,245,255,0.45)'); gr.addColorStop(1, 'rgba(220,245,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 140, 1024); g.lineTo(x + 60, 1024); g.closePath(); g.fill(); }
  g.restore(); };
/** rising bubbles (512); t phase */
export const drawBubbles = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.strokeStyle = 'rgba(235,250,255,0.9)'; g.lineWidth = 5;
  for (let i = 0; i < 16; i++) { const x = 60 + (i * 83) % 400 + 12 * Math.sin(t * 6 + i), y = 512 - ((i * 57 + t * 600) % 560), r = 6 + (i % 4) * 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  g.restore(); };

// ---- Alitaptap fx ----
/** a small oil lamp (512); flame 0..1 = size of the flame */
export const drawLamp = (g, flame = 1, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  if (flame > 0) { const gr = g.createRadialGradient(256, 210, 0, 256, 210, 240 * (0.4 + 0.6 * flame)); gr.addColorStop(0, `rgba(255,210,110,${0.85})`); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
  g.strokeStyle = INK; g.lineWidth = 10; g.fillStyle = '#8a5a34'; g.beginPath(); g.moveTo(170, 330); g.lineTo(342, 330); g.lineTo(320, 430); g.lineTo(192, 430); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(230,240,255,0.35)'; g.beginPath(); g.moveTo(190, 330); g.quadraticCurveTo(170, 230, 210, 170); g.lineTo(302, 170); g.quadraticCurveTo(342, 230, 322, 330); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(200, 150, 112, 24, 8); g.fill(); g.stroke(); g.beginPath(); g.arc(256, 140, 30, Math.PI, 0); g.stroke();
  if (flame > 0) { const f = flame, w = Math.sin(t * 9) * 6; g.fillStyle = '#ff9a2a'; g.beginPath(); g.moveTo(256 - 26 * f, 300); g.quadraticCurveTo(256 - 30 * f, 250, 256 + w, 300 - 110 * f); g.quadraticCurveTo(256 + 30 * f, 250, 256 + 26 * f, 300); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke();
    g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(256 - 12 * f, 298); g.quadraticCurveTo(256 - 14 * f, 268, 256 + w * 0.5, 300 - 60 * f); g.quadraticCurveTo(256 + 14 * f, 268, 256 + 12 * f, 298); g.closePath(); g.fill(); }
  g.restore(); };
/** a little flame held in a hand (256) */
export const drawSmallFlame = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 256, s / 256);
  const gr = g.createRadialGradient(128, 140, 0, 128, 140, 128); gr.addColorStop(0, 'rgba(255,210,110,0.9)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const w = Math.sin(t * 9) * 6; g.fillStyle = '#ffb030'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(100, 190); g.quadraticCurveTo(96, 130, 128 + w, 70); g.quadraticCurveTo(160, 130, 156, 190); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff2a0'; g.beginPath(); g.moveTo(115, 186); g.quadraticCurveTo(112, 150, 128 + w * 0.5, 120); g.quadraticCurveTo(144, 150, 141, 186); g.closePath(); g.fill(); g.restore(); };
/** a swarm of fireflies (1024); n count, t phase, spread 0..1 */
export const drawFireflies = (g, t = 0, n = 120, seed = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 1024, s / 1024);
  for (let i = 0; i < n; i++) { const a = (i * 137.5 + seed * 31) % 360, r = ((i * 97.3 + seed * 17) % 1000) / 1000;
    const x = 512 + Math.cos(a) * 470 * Math.sqrt(r) + 40 * Math.sin(t * 2 + i), y = 512 + Math.sin(a * 1.3) * 470 * Math.sqrt(r) + 30 * Math.cos(t * 1.7 + i * 0.7);
    const tw = 0.35 + 0.65 * Math.max(0, Math.sin(t * 5 + i * 2.1)), rr = 5 + (i % 3) * 2;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr * 2.2); gr.addColorStop(0, `rgba(230,255,140,${0.85 * tw})`); gr.addColorStop(1, 'rgba(200,255,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr * 2.2, 0, 7); g.fill();
    g.fillStyle = `rgba(255,255,220,${tw})`; g.beginPath(); g.arc(x, y, rr * 0.6, 0, 7); g.fill(); }
  g.restore(); };
/** one firefly, drawn big (256): body + wings + glowing tail */
export const drawFirefly = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 256, s / 256);
  const gr = g.createRadialGradient(128, 160, 0, 128, 160, 120); gr.addColorStop(0, 'rgba(230,255,140,0.95)'); gr.addColorStop(1, 'rgba(200,255,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = 'rgba(230,240,255,0.7)'; const fl = Math.sin(t * 20) * 0.3; for (const sx of [-1, 1]) { g.save(); g.translate(128, 110); g.rotate(sx * (0.5 + fl)); g.beginPath(); g.ellipse(sx * 30, -20, 34, 16, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#3a2a20'; g.beginPath(); g.ellipse(128, 100, 22, 26, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f4ff9a'; g.beginPath(); g.ellipse(128, 150, 20, 26, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(128 + sx * 9, 92, 6, 0, 7); g.fill(); } g.fillStyle = INK; for (const sx of [-1, 1]) { g.beginPath(); g.arc(128 + sx * 9, 93, 3, 0, 7); g.fill(); }
  g.restore(); };
