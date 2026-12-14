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
// ---- polar explorers ----
const furTrim = (col = '#efe6d6') => (p, h) => { const { cx, crown, HH, W, u } = h;
  p.band([[cx - 0.5 * W, crown + 0.3 * HH], [cx - 0.2 * W, crown + 0.22 * HH], [cx + 0.2 * W, crown + 0.22 * HH], [cx + 0.5 * W, crown + 0.3 * HH]], col, 0.13 * HH, 1.6 * u, 'round');
  for (let i = -4; i <= 4; i++) p.ell(cx + i * 0.11 * W, crown + 0.34 * HH + (i % 2) * 0.02 * HH, 0.05 * W, 0.04 * HH, col, 0); };
const scarf = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.band([[tcx - 30 * u, chin + 0.06 * HH], [tcx + 30 * u, chin + 0.06 * HH]], col, 0.12 * HH, 1.5 * u, 'round'); p.band([[tcx + 16 * u, chin + 0.08 * HH], [tcx + 22 * u, chin + 0.5 * HH]], col, 0.09 * HH, 1.4 * u, 'round'); };
const pe = (jacket, cap, skin, extra) => ({ jacket, pants: '#4a3a30', boots: '#6a4a34', hat: 'cap', cap, skin, buttons: '#d8c8a8', dress: null, ...extra });
export const OUT = {
  amundsen: { id: 'amundsen', o: pe('#8a5e3c', '#6a4a30', '#e8b894', { build: 'stout' }), head: furTrim(), extra: scarf('#c2453c'), seed: 3 },
  bjaaland: { id: 'bjaaland', o: pe('#7a6a52', '#4a3a2a', '#efc4a0', { moustache: '#8a6a3a' }), head: furTrim('#e6dcc8'), extra: scarf('#3f6aa8'), seed: 5 },
  hanssen: { id: 'hanssen', o: pe('#9a7a56', '#5a3a26', '#e6b48c', {}), head: furTrim(), extra: scarf('#2f8a6a'), seed: 7 },
  hassel: { id: 'hassel', o: pe('#6f5a44', '#3a2a20', '#f0c8a4', { moustache: '#5a3a26' }), head: furTrim('#f4ecdc'), extra: scarf('#e2a42a'), seed: 9 },
  wisting: { id: 'wisting', o: pe('#8a7058', '#5a4632', '#e4b088', {}), head: furTrim(), extra: scarf('#8a4a9a'), seed: 11 },
  scott: { id: 'scott', o: { jacket: '#3a4a6a', pants: '#2a3044', boots: '#3a2a20', hat: 'cap', cap: '#2a3450', skin: '#f2c8a8', buttons: '#e8c45a' }, extra: scarf('#e8e4da'), seed: 4 },
  scottB: { id: 'scottB', o: { jacket: '#9a8a6a', pants: '#4a4434', boots: '#3a2a20', hat: 'cap', cap: '#6a5e48', skin: '#eec4a0', buttons: '#d8c8a8', moustache: '#6a4a30' }, extra: scarf('#6a7a9a'), seed: 6 },
  scottC: { id: 'scottC', o: { jacket: '#7a7a6a', pants: '#3a3a34', boots: '#3a2a20', hat: 'cap', cap: '#4a4a40', skin: '#f0c8a8', buttons: '#d8c8a8' }, extra: scarf('#9a4a3a'), seed: 8 },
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
// ---- Araw at Buwan fx ----
/** a little star child (512); mood 'happy' | 'cry' | 'burnt' (dim and smoky) */
export const drawStarKid = (g, mood = 'happy', t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  const burnt = mood === 'burnt';
  if (!burnt) { const gr = g.createRadialGradient(256, 270, 0, 256, 270, 256); gr.addColorStop(0, 'rgba(255,250,200,0.8)'); gr.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
  g.save(); g.translate(256, 280); g.rotate(Math.sin(t * 4) * 0.08); g.fillStyle = burnt ? '#6a6460' : '#ffe680'; g.strokeStyle = INK; g.lineWidth = 12; g.lineJoin = 'round';
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 70 : 165; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.lineWidth = 8;
  if (mood === 'happy') { for (const x of [-30, 30]) { g.beginPath(); g.arc(x, -6, 9, 0, 7); g.fill(); } g.beginPath(); g.arc(0, 18, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.fillStyle = 'rgba(255,120,120,0.5)'; for (const x of [-52, 52]) { g.beginPath(); g.ellipse(x, 18, 12, 8, 0, 0, 7); g.fill(); } }
  else if (mood === 'cry') { for (const x of [-30, 30]) { g.beginPath(); g.arc(x, -4, 14, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } g.beginPath(); g.arc(0, 34, 18, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); g.fillStyle = '#8fd0ff'; g.beginPath(); g.ellipse(-34, 22, 7, 13, 0, 0, 7); g.fill(); }
  else { for (const x of [-30, 30]) { g.beginPath(); g.moveTo(x - 12, -16); g.lineTo(x + 12, 4); g.moveTo(x + 12, -16); g.lineTo(x - 12, 4); g.stroke(); } g.beginPath(); g.moveTo(-18, 32); g.lineTo(18, 32); g.stroke(); }
  g.restore();
  if (burnt) { g.fillStyle = 'rgba(80,80,90,0.55)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(230 + i * 18 + 10 * Math.sin(t * 3 + i), 90 - i * 18 - (t * 40) % 30, 26 + i * 6, 0, 7); g.fill(); } }
  g.restore(); };
/** a banana tree trunk with leaves, held like a club (512 x 768) */
export const drawBananaTree = (g) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 512, h / 768); g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  g.fillStyle = '#8aa84a'; g.beginPath(); g.roundRect(220, 260, 72, 480, 26); g.fill(); g.stroke(); g.strokeStyle = '#6a8a3a'; g.lineWidth = 5; for (let y = 320; y < 720; y += 60) { g.beginPath(); g.moveTo(226, y); g.lineTo(286, y - 18); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 10; g.fillStyle = '#4f9a3a';
  for (const [a, l] of [[-2.3, 230], [-1.2, 250], [-0.6, 210], [-2.8, 190], [-1.8, 240]]) { g.save(); g.translate(256, 270); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(60, -l * 0.5, 0, -l); g.quadraticCurveTo(-60, -l * 0.5, 0, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l); g.lineWidth = 5; g.stroke(); g.lineWidth = 10; g.restore(); }
  g.restore(); };
/** a spray of sand (512); t 0..1 */
export const drawSand = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.globalAlpha = 1 - 0.6 * t;
  for (let i = 0; i < 70; i++) { const a = -0.5 + (i * 0.37) % 1.0, r = 30 + t * (200 + (i * 53) % 180); g.fillStyle = i % 3 ? '#c9a86a' : '#e0c890'; g.beginPath(); g.arc(80 + Math.cos(a) * r, 256 + Math.sin(a) * r * 0.7, 5 + (i % 4) * 2, 0, 7); g.fill(); }
  g.restore(); };
/** sand marks on the moon goddess's face (head extra) */
export const sandFace = (p, h) => { const { cx, hc, u } = h; for (const [dx, dy, r] of [[-18, -10, 4], [-8, 8, 3], [14, -14, 3.5], [20, 6, 4.5], [-22, 14, 3], [4, -20, 2.5], [10, 16, 3]]) p.ell(cx + dx * u, hc + dy * u, r * u, r * u, 'rgba(150,140,130,0.75)', 0); };

// ================= South Pole fx =================
/** husky, side view facing right (512); t run phase, mood 'run'|'sit' */
export const drawDog = (g, t = 0, col = '#8a8a96') => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g, 9);
  const sw = Math.sin(t * Math.PI * 2);
  for (const [x, ph] of [[170, 0], [200, 0.5], [320, 0.5], [350, 0]]) { const a = Math.sin((t + ph) * Math.PI * 2) * 0.45; g.save(); g.translate(x, 300); g.rotate(a); g.fillStyle = col; g.beginPath(); g.roundRect(-14, 0, 28, 120, 12); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = col; g.beginPath(); g.ellipse(260, 290, 130, 62, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(270, 320, 100, 32, 0, 0, 7); g.fill();
  g.save(); g.translate(135, 250); g.rotate(-0.6 + sw * 0.15); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-60, -40, -30, -110); g.quadraticCurveTo(-10, -60, 22, -20); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.fillStyle = col; g.beginPath(); g.ellipse(395, 225, 62, 54, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(365, 185); g.lineTo(372, 120); g.lineTo(405, 178); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(405, 180); g.lineTo(425, 118); g.lineTo(440, 186); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(440, 248, 42, 28, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1e1a24'; g.beginPath(); g.arc(478, 240, 10, 0, 7); g.fill(); g.beginPath(); g.arc(410, 212, 8, 0, 7); g.fill();
  g.fillStyle = '#e2453c'; g.beginPath(); g.ellipse(452, 276, 12, 16 + 4 * sw, 0, 0, 7); g.fill();
  g.restore(); };
/** wooden sledge with a lashed load (768 x 384) */
export const drawSled = (g) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 768, h / 384); outline(g, 9);
  g.fillStyle = '#a8763c'; g.beginPath(); g.moveTo(40, 320); g.lineTo(700, 320); g.quadraticCurveTo(760, 320, 740, 260); g.stroke(); g.beginPath(); g.roundRect(40, 300, 680, 22, 10); g.fill(); g.stroke();
  for (const x of [120, 300, 480, 640]) { g.beginPath(); g.rect(x, 250, 18, 55); g.fill(); g.stroke(); }
  g.fillStyle = '#c9b48a'; g.beginPath(); g.roundRect(80, 130, 600, 125, 30); g.fill(); g.stroke();
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 8; for (const x of [200, 380, 560]) { g.beginPath(); g.moveTo(x, 130); g.lineTo(x - 30, 255); g.stroke(); }
  g.restore(); };
/** Scott's pony, side view facing right (512); down 0..1 collapses it */
export const drawPony = (g, down = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.translate(256, 470); g.rotate(-down * 0.25); g.translate(-256, -470 + down * 90); outline(g, 9);
  const col = '#c9b49a';
  for (const x of [160, 195, 315, 350]) { g.fillStyle = col; g.beginPath(); g.roundRect(x - 14, 290, 28, 150 - down * 80, 10); g.fill(); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.ellipse(255, 270, 135, 70, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.translate(370, 230); g.rotate(-0.7 + down * 1.3); g.beginPath(); g.roundRect(-30, -120, 60, 140, 26); g.fill(); g.stroke(); g.beginPath(); g.ellipse(25, -130, 60, 36, 0.3, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1e1a24'; if (down > 0.5) { g.lineWidth = 6; g.beginPath(); g.moveTo(10, -150); g.lineTo(30, -138); g.moveTo(30, -150); g.lineTo(10, -138); g.stroke(); } else { g.beginPath(); g.arc(20, -145, 8, 0, 7); g.fill(); }
  g.fillStyle = '#6a4a30'; g.beginPath(); g.moveTo(-28, -110); g.lineTo(-48, -40); g.lineTo(-28, -20); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.fillStyle = '#6a4a30'; g.beginPath(); g.moveTo(120, 250); g.quadraticCurveTo(80, 300, 100, 360); g.lineTo(125, 280); g.closePath(); g.fill(); g.stroke();
  g.restore(); };
/** motor sledge (512); broken adds a cracked smoking engine */
export const drawMotor = (g, broken = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g, 9);
  g.fillStyle = '#3a3a40'; g.beginPath(); g.roundRect(60, 330, 400, 90, 45); g.fill(); g.stroke(); g.fillStyle = '#6a6a72'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(110 + i * 75, 375, 26, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#7a5a3a'; g.beginPath(); g.rect(90, 220, 330, 115); g.fill(); g.stroke(); g.fillStyle = '#9a9aa2'; g.beginPath(); g.rect(300, 160, 110, 70); g.fill(); g.stroke();
  g.fillStyle = '#4a4a52'; g.beginPath(); g.rect(340, 100, 26, 64); g.fill(); g.stroke();
  if (broken) { g.strokeStyle = '#1e1a24'; g.lineWidth = 7; g.beginPath(); g.moveTo(310, 170); g.lineTo(340, 200); g.lineTo(320, 215); g.lineTo(355, 228); g.stroke();
    g.fillStyle = 'rgba(70,70,80,0.85)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(352 + i * 12, 80 - i * 32, 26 + i * 9, 0, 7); g.fill(); } }
  g.restore(); };
/** Norwegian flag on its own (768 x 512); t wave phase */
export const drawFlagNO = (g, t = 0) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 768, h / 512);
  const wave = (x) => 14 * Math.sin(x * 0.012 + t * 6) * (x / 768);
  const quad = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0, y0 + wave(x0)); for (let x = x0; x <= x1; x += 16) g.lineTo(x, y0 + wave(x)); for (let x = x1; x >= x0; x -= 16) g.lineTo(x, y1 + wave(x)); g.closePath(); g.fill(); };
  quad(40, 40, 728, 472, '#c8102e'); quad(40, 196, 728, 316, '#ffffff'); quad(230, 40, 350, 472, '#ffffff'); quad(40, 226, 728, 286, '#00205b'); quad(260, 40, 320, 472, '#00205b');
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(40, 40 + wave(40)); for (let x = 40; x <= 728; x += 16) g.lineTo(x, 40 + wave(x)); for (let x = 728; x >= 40; x -= 16) g.lineTo(x, 472 + wave(x)); g.closePath(); g.stroke();
  g.restore(); };
/** an envelope; label written on it (768 x 512); glowA adds a glow */
export const drawLetter = (g, label = 'KONG HAAKON VII', glowA = 0) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 768, h / 512);
  if (glowA > 0) { const gr = g.createRadialGradient(384, 256, 40, 384, 256, 380); gr.addColorStop(0, `rgba(255,236,160,${0.9 * glowA})`); gr.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 768, 512); }
  outline(g, 12); g.fillStyle = '#f6eedc'; g.beginPath(); g.roundRect(134, 136, 500, 280, 14); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(134, 150); g.lineTo(384, 300); g.lineTo(634, 150); g.stroke();
  g.fillStyle = '#c2453c'; g.beginPath(); g.arc(384, 300, 30, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#3a2a20'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center'; g.fillText(label, 384, 385, 440);
  g.restore(); };
/** telegram paper (768 x 512) */
export const drawTelegram = (g) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 768, h / 512); outline(g, 12);
  g.fillStyle = '#f2e6c8'; g.beginPath(); g.rect(60, 50, 648, 412); g.fill(); g.stroke();
  g.fillStyle = '#8a2a20'; g.font = 'bold 56px Georgia, serif'; g.textAlign = 'center'; g.fillText('TELEGRAM', 384, 125);
  g.fillStyle = '#2a2018'; g.font = 'bold 40px Courier New, monospace'; for (const [i, l] of ['BEG TO INFORM YOU', 'FRAM PROCEEDING', 'ANTARCTIC.', '— AMUNDSEN'].entries()) g.fillText(l, 384, 205 + i * 62, 600);
  g.restore(); };
/** compass (512); a = needle angle (0 = up) */
export const drawCompass = (g, a = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g, 12);
  g.fillStyle = '#c9a04a'; g.beginPath(); g.arc(256, 256, 220, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f6f0e0'; g.beginPath(); g.arc(256, 256, 185, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2a2018'; g.font = 'bold 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 256, 110); g.fillText('S', 256, 405); g.fillText('W', 108, 258); g.fillText('E', 404, 258);
  g.translate(256, 256); g.rotate(a); g.fillStyle = '#c8102e'; g.beginPath(); g.moveTo(0, -150); g.lineTo(26, 0); g.lineTo(-26, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e8e8ee'; g.beginPath(); g.moveTo(0, 150); g.lineTo(26, 0); g.lineTo(-26, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.restore(); };
/** blowing snow over a card (512); t phase, n flakes */
export const drawSnow = (g, t = 0, n = 120, a = 0.9) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  for (let i = 0; i < n; i++) { const x = ((i * 97.3) % 600 + t * 1400 * (0.6 + (i % 5) * 0.12)) % 600 - 40, y = ((i * 61.7) % 512 + t * 300) % 540 - 20, r = 0.9 + (i % 3) * 0.6; g.fillStyle = `rgba(255,255,255,${a * (0.5 + 0.5 * ((i % 3) / 2))})`; g.beginPath(); g.ellipse(x, y, r * 2.2, r, 0.3, 0, 7); g.fill(); }
  g.restore(); };
