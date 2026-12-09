// Cast for "Huling Disyembre": Dani (D on every outfit), Paolo, Celine, Jonas, Sir Ramon, Mr. Velasco, staff; props; cards (text auto-fits).
import { OUT, PROP, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble } from './cast.js';
import { SKINS, INK } from './toonbase.js';
export { OUT, PROP, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble, INK };

const tx0 = (g, s, x, y, sz, col = '#2a2030', o = {}) => { g.save(); g.fillStyle = col; g.font = `${o.it ? 'italic ' : ''}${o.w || 900} ${sz}px ${o.ff || 'Arial, sans-serif'}`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle';
  if (o.max) { let z = sz; while (z > 8 && g.measureText(s).width > o.max) { z *= 0.94; g.font = `${o.it ? 'italic ' : ''}${o.w || 900} ${Math.round(z)}px ${o.ff || 'Arial, sans-serif'}`; } } g.fillText(s, x, y); g.restore(); };
const tx = tx0;
const rr = (g, x, y, w, h, r, fill, stroke, lw = 4) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
const phoneFrame = (g, bg, draw) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 600, h / 1000);
  rr(g, 40, 20, 520, 960, 70, '#16161c', INK, 10); rr(g, 64, 60, 472, 880, 46, bg, null); g.save(); g.beginPath(); g.roundRect(64, 60, 472, 880, 46); g.clip(); draw(g); g.restore();
  rr(g, 250, 72, 100, 22, 11, '#16161c', null); g.restore(); };
// ---- clothing details (torso extras get {tcx, chin, torsoBot, T, u, HH, W, facing, tp}) ----
/** "D" emblem: white circle, blue D (k = size) */
const dBadge = (p, c, k = 1, ring = '#ffffff', letter = '#1f4fae', dx = 0, dy = 0.3) => { const { tcx, chin, HH, u } = c, x = tcx + dx * u, y = chin + dy * HH;
  p.ell(x, y, 17 * u * k, 17 * u * k, ring, 2.6 * u * Math.max(0.6, k)); const g = p.g; g.save(); g.fillStyle = letter; g.strokeStyle = INK; g.lineWidth = 1.6 * u * k;
  g.font = `900 ${26 * u * k}px Arial Black, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('D', x, y + 1 * u * k); g.fillText('D', x, y + 1 * u * k); g.restore(); };
const collar = (p, c, col = '#f2efe6', w = 15) => { const { tcx, chin, u } = c; for (const s of [-1, 1]) p.poly([[tcx, chin + 2 * u], [tcx + s * w * u, chin - 1 * u], [tcx + s * (w - 2) * u, chin + 10 * u]], col, 2 * u); };
const placket = (p, c, n = 2, col = '#f2efe6') => { const { tcx, chin, HH, u } = c; p.stroke([[tcx, chin + 2 * u], [tcx, chin + 0.16 * HH]], 2 * u); for (let i = 0; i < n; i++) p.dot(tcx, chin + (0.06 + i * 0.07) * HH, 2.2 * u, col); };
const pocket = (p, c, s = 1, col, flap = true) => { const { tcx, chin, HH, u } = c, x = tcx + s * 18 * u, y = chin + 0.22 * HH;
  p.poly([[x - 9 * u, y], [x + 9 * u, y], [x + 8 * u, y + 0.13 * HH], [x - 8 * u, y + 0.13 * HH]], col, 1.6 * u); if (flap) p.poly([[x - 9.5 * u, y - 1 * u], [x + 9.5 * u, y - 1 * u], [x + 9 * u, y + 4 * u], [x - 9 * u, y + 4 * u]], col, 1.6 * u); };
/** waist belt clipped to the torso, with a buckle */
const beltW = (p, c, col = '#3a2a1e', buckle = '#d9c070') => { const { tcx, torsoBot, HH, u, tp } = c, y = torsoBot - 0.13 * HH;
  p.clip(tp, () => p.band([[tcx - 80 * u, y], [tcx + 80 * u, y]], col, 0.07 * HH, 1.4 * u)); p.poly([[tcx - 6 * u, y - 5 * u], [tcx + 6 * u, y - 5 * u], [tcx + 6 * u, y + 5 * u], [tcx - 6 * u, y + 5 * u]], buckle, 1.6 * u); };
const hem = (p, c, col, k = 0.06) => { const { tcx, torsoBot, HH, u, tp } = c; p.clip(tp, () => p.band([[tcx - 80 * u, torsoBot - 0.03 * HH], [tcx + 80 * u, torsoBot - 0.03 * HH]], col, k * HH, 0)); };
const chain = (p, c, col = '#f2c440') => { const { tcx, chin, HH, u } = c; const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [tcx - 14 * u + 28 * u * t, chin + 3 * u + 0.12 * HH * Math.sin(Math.PI * t)]; }); p.stroke(pts, 2.6 * u, col); p.dot(tcx, chin + 0.13 * HH, 3.4 * u, col); };
// ---- patterns (drawn inside the torso clip) ----
const stripesP = (col, gap = 0.12, w = 0.035, vertical = false) => (p, c) => { const { tcx, chin, torsoBot, HH, u } = c;
  if (vertical) for (let x = -80; x <= 80; x += gap * 100) p.band([[tcx + x * u, chin - 0.3 * HH], [tcx + x * u, torsoBot + 0.1 * HH]], col, w * HH, 0);
  else for (let y = chin; y < torsoBot + 0.1 * HH; y += gap * HH) p.band([[tcx - 90 * u, y], [tcx + 90 * u, y]], col, w * HH, 0); };
const plaidP = (a, b) => (p, c) => { const { tcx, chin, torsoBot, HH, u } = c; const g = p.g; g.save(); g.globalAlpha = 0.55;
  for (let y = chin - 0.2 * HH; y < torsoBot + 0.1 * HH; y += 0.16 * HH) p.band([[tcx - 90 * u, y], [tcx + 90 * u, y]], a, 0.05 * HH, 0);
  for (let x = -90; x <= 90; x += 16) p.band([[tcx + x * u, chin - 0.3 * HH], [tcx + x * u, torsoBot + 0.1 * HH]], a, 0.05 * HH, 0);
  g.globalAlpha = 0.8; for (let y = chin - 0.12 * HH; y < torsoBot + 0.1 * HH; y += 0.16 * HH) p.band([[tcx - 90 * u, y], [tcx + 90 * u, y]], b, 0.012 * HH, 0); g.restore(); };
const floralP = (petal, mid = '#ffe066') => (p, c) => { const { tcx, chin, torsoBot, HH, u } = c; let k = 0;
  for (let y = chin - 0.05 * HH; y < torsoBot + 0.1 * HH; y += 0.2 * HH, k++) for (let x = -80 + (k % 2) * 14; x <= 80; x += 28) { const cx = tcx + x * u, cy = y;
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; p.ell(cx + Math.cos(a) * 4.5 * u, cy + Math.sin(a) * 4.5 * u, 3.6 * u, 3.6 * u, petal, 0); } p.dot(cx, cy, 2.4 * u, mid); } };
const camoP = (cols) => (p, c) => { const { tcx, chin, HH, u } = c; let s = 9; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 16; i++) p.ell(tcx + (r() - 0.5) * 140 * u, chin + r() * 1.2 * HH, (6 + r() * 8) * u, (4 + r() * 6) * u, cols[i % cols.length], 0); };

// ---- heads ----
const tuft = (p, h) => { const { cx, crown, HH, W, u } = h; p.stroke([[cx - 0.06 * W, crown + 0.02 * HH], [cx + 0.02 * W, crown - 0.08 * HH], [cx + 0.08 * W, crown + 0.02 * HH]], 4 * u, '#2a1d16'); };
const bun = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown - 0.02 * HH, 0.2 * W, 0.12 * HH, '#a8a8b0', 3 * u); p.stroke([[cx - 0.14 * W, crown + 0.02 * HH], [cx + 0.14 * W, crown + 0.02 * HH]], 2 * u, '#e85a8a');
  const { hc } = h; for (const s of [-1, 1]) p.ell(cx + s * 0.47 * W, hc + 0.18 * W, 3.6 * u, 3.6 * u, '#f6f2ea', 1.4 * u); };
const capBack = (col, brim = '#1d1d24') => (p, h) => { const { cx, crown, HH, W, u, facing } = h; p.ell(cx, crown + 0.16 * HH, 0.46 * W, 0.24 * HH, col, 3.2 * u, 180, 360);
  p.poly([[cx - 0.38 * W * (facing || 1), crown + 0.12 * HH], [cx - 0.68 * W * (facing || 1), crown + 0.2 * HH], [cx - 0.36 * W * (facing || 1), crown + 0.2 * HH]], brim, 2.4 * u); };
const capFront = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.16 * HH, 0.46 * W, 0.24 * HH, col, 3.2 * u, 180, 360); p.ell(cx, crown + 0.17 * HH, 0.56 * W, 0.06 * HH, col, 3 * u); };
const shades = (p, h, up = false) => { const { cx, hc, crown, HH, u, facing } = h, fx = cx + 7 * u * (facing || 0), y = up ? crown + 0.12 * HH : hc - 1 * u;
  for (const s of [-1, 1]) p.ell(fx + s * 13 * u, y, 11 * u, 8 * u, '#16161c', 2 * u); p.stroke([[fx - 3 * u, y - 1 * u], [fx + 3 * u, y - 1 * u]], 2.2 * u); };
const ricoHead = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx + 0.08 * W, crown + 0.08 * HH, 0.3 * W, 0.1 * HH, '#14101a', 3 * u, 180, 360); shades(p, h, true); };
const ricoHeadA = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx + 0.08 * W, crown + 0.08 * HH, 0.3 * W, 0.1 * HH, '#14101a', 3 * u, 180, 360); };
const scamHead = (p, h) => { capFront('#1d1d24')(p, h); shades(p, h); };
const salakot = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.78 * W, crown + 0.2 * HH], [cx, crown - 0.22 * HH], [cx + 0.78 * W, crown + 0.2 * HH]], '#c8a060', 3 * u);
  for (const s of [-0.4, 0, 0.4]) p.stroke([[cx, crown - 0.2 * HH], [cx + s * W, crown + 0.18 * HH]], 1.4 * u, '#8a6a3a'); };
const glasses = (p, h) => { const { cx, hc, u, facing } = h, fx = cx + 7 * u * (facing || 0); for (const s of [-1, 1]) p.ell(fx + s * 13 * u, hc, 11 * u, 9 * u, null, 2.6 * u); p.stroke([[fx - 3 * u, hc - 1 * u], [fx + 3 * u, hc - 1 * u]], 2.2 * u); };
const messy = (p, h) => { const { cx, crown, HH, W, u } = h; for (const [a, b] of [[-0.2, -0.06], [-0.06, -0.1], [0.08, -0.08], [0.2, -0.04]]) p.stroke([[cx + a * W, crown + 0.04 * HH], [cx + (a + 0.05) * W, crown + b * HH]], 3.4 * u, '#2a1d16'); };
const towelHead = (p, h) => { capFront('#c0303a')(p, h); };
const earrings = (p, h) => { const { cx, hc, W, u } = h; for (const s of [-1, 1]) p.ell(cx + s * 0.47 * W, hc + 0.18 * W, 4 * u, 6 * u, '#e8b830', 1.6 * u); };

// ---- props ----
const rect = (p, x0, y0, x1, y1, col, ol) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col, ol);
Object.assign(PROP, {
  phone: (p, x, y, u) => { rect(p, x - 9 * u, y - 30 * u, x + 9 * u, y + 2 * u, '#22222a', 2 * u); rect(p, x - 7 * u, y - 27 * u, x + 7 * u, y - 2 * u, '#9fd4ff', 0); p.dot(x, y, 5.5 * u); },
  keypad: (p, x, y, u) => { rect(p, x - 8 * u, y - 30 * u, x + 8 * u, y + 2 * u, '#3a3a44', 2 * u); rect(p, x - 6 * u, y - 27 * u, x + 6 * u, y - 18 * u, '#a8d8a0', 0); for (let i = 0; i < 9; i++) p.dot(x - 4 * u + (i % 3) * 4 * u, y - 13 * u + Math.floor(i / 3) * 4 * u, 1.2 * u, '#d8dde2'); p.dot(x, y, 5.5 * u); },
  box: (p, x, y, u) => { rect(p, x - 26 * u, y - 40 * u, x + 26 * u, y + 6 * u, '#c9a070', 2.4 * u); p.stroke([[x - 26 * u, y - 30 * u], [x + 26 * u, y - 30 * u]], 1.4 * u, '#8a6a48'); rect(p, x - 5 * u, y - 40 * u, x + 5 * u, y + 6 * u, '#e8d0a0', 1 * u); p.dot(x, y, 5.5 * u); },
  cash: (p, x, y, u) => { for (let i = 0; i < 3; i++) rect(p, x - 18 * u + i * 3 * u, y - 14 * u - i * 3 * u, x + 18 * u + i * 3 * u, y + 2 * u - i * 3 * u, '#7ac07a', 1.6 * u); p.ell(x + 6 * u, y - 12 * u, 5 * u, 5 * u, '#4a9a4a', 1 * u); p.dot(x, y, 5.5 * u); },
  brush: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 2 * u, y - 18 * u]], '#e2303a', 7 * u, 1.6 * u, 'round'); rect(p, x - 12 * u, y - 30 * u, x + 14 * u, y - 18 * u, '#3a8ae8', 1.6 * u); for (let i = 0; i < 6; i++) p.stroke([[x - 10 * u + i * 4.4 * u, y - 30 * u], [x - 10 * u + i * 4.4 * u, y - 38 * u]], 1.4 * u, '#f2e0a0'); p.dot(x, y, 5.5 * u); },
  bottle: (p, x, y, u) => { p.poly([[x - 7 * u, y + 4 * u], [x + 7 * u, y + 4 * u], [x + 7 * u, y - 20 * u], [x + 3 * u, y - 28 * u], [x + 3 * u, y - 38 * u], [x - 3 * u, y - 38 * u], [x - 3 * u, y - 28 * u], [x - 7 * u, y - 20 * u]], '#5a8a3a', 1.8 * u); rect(p, x - 7 * u, y - 14 * u, x + 7 * u, y - 4 * u, '#f2e0a0', 1 * u); p.dot(x, y, 5.5 * u); },
  key: (p, x, y, u) => { p.ell(x, y - 22 * u, 9 * u, 9 * u, '#2a2a30', 2 * u); p.band([[x, y - 13 * u], [x, y + 4 * u]], '#d8dde2', 4 * u, 1.2 * u); p.ell(x + 10 * u, y - 30 * u, 7 * u, 6 * u, '#e2303a', 1.4 * u); p.dot(x, y, 5.5 * u); },
  paper: (p, x, y, u) => { rect(p, x - 20 * u, y - 52 * u, x + 20 * u, y + 4 * u, '#fbf8f2', 2.2 * u); for (let i = 0; i < 5; i++) p.stroke([[x - 14 * u, y - 42 * u + i * 8 * u], [x + 14 * u, y - 42 * u + i * 8 * u]], 1.4 * u, '#8a8a96'); p.dot(x, y, 5.5 * u); },
  wrench: (p, x, y, u) => { p.band([[x, y + 6 * u], [x + 6 * u, y - 36 * u]], '#9aa3a8', 6 * u, 1.6 * u, 'round'); p.ell(x + 7 * u, y - 40 * u, 9 * u, 8 * u, '#9aa3a8', 2 * u); p.dot(x, y, 5.5 * u); },
  rag: (p, x, y, u) => { p.poly([[x - 14 * u, y - 14 * u], [x + 12 * u, y - 18 * u], [x + 16 * u, y + 4 * u], [x - 10 * u, y + 8 * u]], '#e8c040', 1.8 * u); p.dot(x, y, 5.5 * u); },
  phoneBox: (p, x, y, u) => { rect(p, x - 14 * u, y - 34 * u, x + 14 * u, y + 4 * u, '#f4f4f0', 2 * u); p.ell(x, y - 15 * u, 5 * u, 6 * u, '#9aa3a8', 1 * u); p.dot(x, y, 5.5 * u); },
});
/** heart / sweat / anger mark / tear icons */
export const drawIcon = (g, kind) => { const w = g.canvas.width; const p = new Pen(g); g.save(); g.scale(w / 300, w / 300);
  if (kind === 'heart') { p.poly(Array.from({ length: 40 }, (_, i) => { const t = i / 40 * Math.PI * 2; return [150 + 110 * Math.sin(t) ** 3, 140 - 8 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), '#e83a5a', 10); }
  if (kind === 'broken') { p.poly(Array.from({ length: 40 }, (_, i) => { const t = i / 40 * Math.PI * 2; return [150 + 110 * Math.sin(t) ** 3, 140 - 8 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), '#7a2a3a', 10); p.stroke([[150, 60], [130, 120], [170, 160], [140, 240]], 12, '#16161c'); }
  if (kind === 'sweat') p.poly([[150, 40], [200, 150], [190, 210], [150, 240], [110, 210], [100, 150]], '#7ac8ff', 10);
  if (kind === 'anger') { for (const [a, b] of [[[90, 70], [130, 120]], [[210, 70], [170, 120]], [[90, 230], [130, 180]], [[210, 230], [170, 180]]]) p.band([a, b], '#e2303a', 26, 6); }
  if (kind === 'excl') { tx(g, '!', 150, 160, 260, '#e2303a', { ff: 'Arial Black, Arial' }); }
  if (kind === 'q') { tx(g, '?', 150, 160, 260, '#3a8ae8', { ff: 'Arial Black, Arial' }); }
  if (kind === 'sparkle') { for (const [x, y, r] of [[150, 150, 110], [60, 70, 45], [240, 240, 40]]) p.poly([[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]], '#fff6b0', 7); }
  if (kind === 'money') { p.ell(150, 150, 110, 110, '#f2c440', 10); tx(g, '₱', 150, 158, 150, '#8a6a10', { ff: 'Arial Black, Arial' }); }
  if (kind === 'music') { p.ell(100, 220, 40, 30, '#2a2030', 6); p.ell(220, 200, 40, 30, '#2a2030', 6); p.band([[136, 216], [136, 60], [256, 40], [256, 196]], '#2a2030', 14, 0); }
  if (kind === 'idea') { p.ell(150, 120, 80, 80, '#ffe066', 10); p.poly([[115, 190], [185, 190], [175, 250], [125, 250]], '#b8b8c0', 8); }
  g.restore(); };
/** money counter / bank screen card: amount label */
export const drawTitle = (g, a, b = '', col = '#ffe066') => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  let fz = w * 0.14; g.font = `900 ${Math.round(fz)}px Arial Black, Arial`; while (g.measureText(a).width > w * 0.86) { fz *= 0.95; g.font = `900 ${Math.round(fz)}px Arial Black, Arial`; } g.lineWidth = w * 0.03; g.strokeStyle = INK; g.strokeText(a, w / 2, h * 0.4); g.fillStyle = col; g.fillText(a, w / 2, h * 0.4);
  if (b) { let fb = w * 0.06; g.font = `900 ${Math.round(fb)}px Arial`; while (g.measureText(b).width > w * 0.86) { fb *= 0.95; g.font = `900 ${Math.round(fb)}px Arial`; } g.lineWidth = w * 0.015; g.strokeText(b, w / 2, h * 0.68); g.fillStyle = '#ffffff'; g.fillText(b, w / 2, h * 0.68); } g.restore(); };
/** tear drops / rain streaks / confetti */
export const drawTears = (g, t) => { const w = g.canvas.width; g.save(); g.scale(w / 300, w / 300); for (const s of [-1, 1]) { const y = 60 + ((t * 90 + (s > 0 ? 40 : 0)) % 160); g.fillStyle = '#7ac8ff'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(150 + s * 60, y - 22); g.quadraticCurveTo(150 + s * 76, y + 6, 150 + s * 60, y + 12); g.quadraticCurveTo(150 + s * 44, y + 6, 150 + s * 60, y - 22); g.fill(); g.stroke(); } g.restore(); };
export const drawConfetti = (g, t) => { const w = g.canvas.width, h = g.canvas.height; let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); const cols = ['#e2303a', '#2f6fd0', '#f2c440', '#2b8a4a', '#f29bb8', '#ffffff'];
  for (let i = 0; i < 160; i++) { const x = r() * w + Math.sin(t * 2 + i) * 20, y = ((r() * h + t * h * (0.25 + r() * 0.2)) % h); g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.fillStyle = cols[i % 6]; g.fillRect(-9, -5, 18, 10); g.restore(); } };
export const drawRain = (g, t) => { const w = g.canvas.width, h = g.canvas.height; let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); g.strokeStyle = 'rgba(190,210,255,0.45)'; g.lineWidth = 3;
  for (let i = 0; i < 140; i++) { const x = r() * w, y = (r() * h + t * h * 1.6) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 50); g.stroke(); } };
/** guest seen from behind (back of head + shoulders) */
export const drawBack = (g, who) => { const w = g.canvas.width, h = g.canvas.height, o = who.o; const p = new Pen(g); g.save(); g.scale(w / 600, h / 1000);
  p.poly(Array.from({ length: 24 }, (_, i) => { const a = Math.PI + i / 23 * Math.PI; return [300 + 150 * Math.cos(a), 1000 + 260 * Math.sin(a)]; }).concat([[450, 1000], [150, 1000]]), o.dress || o.jacket, 10);
  const L = o.longHair || 1; p.poly(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2, y0 = Math.sin(a); return [300 + 105 * Math.cos(a), 640 + (y0 > 0 ? y0 * 90 * L : y0 * 110)]; }), o.hair || '#2a1d16', 10);
  g.restore(); };

// ---------------- "Huling Disyembre" outfits ----------------
/** a gold star with the hidden D (Dani's own logo) */
const starPts = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 0.45 : 1; return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]; });
const starPin = (p, c, k = 1, dx = -20, dy = 0.16) => { const { tcx, chin, HH, u } = c; p.poly(starPts(tcx + dx * u, chin + dy * HH, 8 * u * k), '#f2c440', 1.4 * u); };
const pearls = (p, c, col = '#fbf8f2') => { const { tcx, chin, HH, u } = c; for (let i = 0; i <= 10; i++) { const t = i / 10; p.dot(tcx - 16 * u + 32 * u * t, chin + 4 * u + 0.1 * HH * Math.sin(Math.PI * t), 2.6 * u, col); } };
const tie = (p, c, col, stripe) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 4 * u, chin + 2 * u], [tcx + 4 * u, chin + 2 * u], [tcx + 3 * u, chin + 7 * u], [tcx - 3 * u, chin + 7 * u]], col, 1.4 * u);
  p.poly([[tcx - 3 * u, chin + 7 * u], [tcx + 3 * u, chin + 7 * u], [tcx + 6 * u, chin + 0.42 * HH], [tcx, chin + 0.48 * HH], [tcx - 6 * u, chin + 0.42 * HH]], col, 1.6 * u);
  if (stripe) for (let i = 0; i < 3; i++) p.stroke([[tcx - 4 * u, chin + (0.14 + i * 0.1) * HH], [tcx + 4 * u, chin + (0.1 + i * 0.1) * HH]], 1.4 * u, stripe); };
const lapels = (p, c, col, inner = '#f6f2ea') => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 12 * u, chin], [tcx, chin + 0.36 * HH], [tcx + 12 * u, chin]], inner, 2 * u);
  for (const s of [-1, 1]) p.poly([[tcx + s * 12 * u, chin - 1 * u], [tcx + s * 2 * u, chin + 0.38 * HH], [tcx + s * 9 * u, chin + 0.2 * HH], [tcx + s * 20 * u, chin + 0.06 * HH]], col, 1.8 * u); };
const snowP = (col) => (p, c) => { const { tcx, chin, torsoBot, HH, u } = c; let k = 0;
  for (let y = chin + 0.36 * HH; y < torsoBot; y += 0.22 * HH, k++) for (let x = -70 + (k % 2) * 16; x <= 70; x += 32) { const cx = tcx + x * u; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; p.stroke([[cx - Math.cos(a) * 5 * u, y - Math.sin(a) * 5 * u], [cx + Math.cos(a) * 5 * u, y + Math.sin(a) * 5 * u]], 1.4 * u, col); } } };
const knitBand = (p, c, col, y0 = 0.3) => { const { tcx, chin, HH, u, tp } = c; p.clip(tp, () => { p.band([[tcx - 80 * u, chin + y0 * HH], [tcx + 80 * u, chin + y0 * HH]], col, 0.06 * HH, 0);
  for (let x = -80; x <= 80; x += 10) p.poly([[tcx + x * u, chin + (y0 - 0.03) * HH], [tcx + (x + 5) * u, chin + (y0 + 0.03) * HH], [tcx + (x + 10) * u, chin + (y0 - 0.03) * HH]], '#ffffff', 0); }); };

// Dani
const daniOffice = (p, c) => { collar(p, c, '#f6f2fa', 13); placket(p, c, 3, '#f6f2fa'); dBadge(p, c, 0.55, '#ffffff', '#5a3aa8', 18, 0.26); beltW(p, c, '#2a2030', '#f2c440'); hem(p, c, '#5a3aa8', 0.05); };
const daniHome = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 15 * u, 6 * u, '#f6e0e8', 2 * u);
  for (const s of [-1, 1]) p.band([[tcx + s * 14 * u, chin + 2 * u], [tcx + s * 10 * u, chin + 0.9 * HH]], '#c85a7a', 6 * u, 1.4 * u); dBadge(p, c, 0.6, '#ffffff', '#c0306a', -2, 0.34); };
const daniParty = (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 16 * u, chin], [tcx, chin + 0.14 * HH], [tcx + 16 * u, chin]], '#f2d0b8', 1.6 * u); chain(p, c, '#f2c440'); dBadge(p, c, 0.5, '#f2c440', '#8a1a2a', 18, 0.3);
  beltW(p, c, '#1a1a20', '#f2c440'); hem(p, c, '#f2c440', 0.03); };
const daniBlazer = (p, c) => { lapels(p, c, '#2a3a6a'); dBadge(p, c, 0.45, '#f2c440', '#2a3a6a', -20, 0.2); starPin(p, c, 0.7, 20, 0.2); const { tcx, chin, HH, u } = c; for (const y of [0.46, 0.6]) p.dot(tcx + 2 * u, chin + y * HH, 2.6 * u, '#f2c440'); };
const daniXmas = (p, c) => { knitBand(p, c, '#c0303a', 0.22); dBadge(p, c, 0.55, '#ffffff', '#2b7a3a', 0, 0.42); knitBand(p, c, '#c0303a', 0.8); };
// Paolo
const paoloShirt = (p, c) => { collar(p, c, '#e8eef8', 13); tie(p, c, '#1f2a4a', '#f2c440'); pocket(p, c, 1, null, false); beltW(p, c, '#2a1e16', '#c9c9d0'); };
const paoloParty = (p, c) => { const { tcx, chin, u } = c; p.ell(tcx, chin + 3 * u, 14 * u, 5 * u, '#5a1a2a', 2 * u); knitBand(p, c, '#e8c040', 0.3); knitBand(p, c, '#e8c040', 0.7); };
// Celine
const celineDress = (p, c) => { const { tcx, chin, HH, u } = c; pearls(p, c); p.poly([[tcx - 24 * u, chin + 0.42 * HH], [tcx + 24 * u, chin + 0.42 * HH], [tcx + 22 * u, chin + 0.48 * HH], [tcx - 22 * u, chin + 0.48 * HH]], '#fbf8f2', 1.4 * u);
  p.ell(tcx, chin + 0.45 * HH, 7 * u, 5 * u, '#fbf8f2', 1.4 * u); hem(p, c, '#fbf8f2', 0.04); };
const celineWhite = (p, c) => { const { tcx, chin, HH, u } = c; pearls(p, c, '#f2c440'); beltW(p, c, '#f2c440', '#ffffff'); p.ell(tcx + 18 * u, chin + 0.16 * HH, 5 * u, 5 * u, '#f29bb8', 1.4 * u); };
// Jonas
const jonasCardigan = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 14 * u, 5 * u, '#f4f0e6', 2 * u);
  p.poly([[tcx - 12 * u, chin + 1 * u], [tcx + 12 * u, chin + 1 * u], [tcx + 10 * u, chin + 0.95 * HH], [tcx - 10 * u, chin + 0.95 * HH]], '#f4f0e6', 1.6 * u);
  for (let i = 0; i < 4; i++) p.dot(tcx + 14 * u, chin + (0.12 + i * 0.16) * HH, 2.4 * u, '#c9a060'); pocket(p, c, -1, '#4a6a30', false); pocket(p, c, 1, '#4a6a30', false); };
const jonasXmas = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 14 * u, 5 * u, '#ffffff', 2 * u); knitBand(p, c, '#2b7a3a', 0.24);
  p.poly([[tcx, chin + 0.36 * HH], [tcx - 14 * u, chin + 0.66 * HH], [tcx + 14 * u, chin + 0.66 * HH]], '#2b7a3a', 1.6 * u); p.poly(starPts(tcx, chin + 0.36 * HH, 5 * u), '#f2c440', 1 * u); knitBand(p, c, '#2b7a3a', 0.84); };
// bosses
const suit = (col, tieCol, stripe) => (p, c) => { lapels(p, c, col, '#f6f2ea'); tie(p, c, tieCol, stripe); const { tcx, chin, HH, u } = c; p.poly([[tcx - 24 * u, chin + 0.2 * HH], [tcx - 14 * u, chin + 0.2 * HH], [tcx - 15 * u, chin + 0.25 * HH], [tcx - 23 * u, chin + 0.25 * HH]], '#f6f2ea', 1 * u);
  for (const y of [0.5, 0.64]) p.dot(tcx + 3 * u, chin + y * HH, 2.4 * u, '#1a1a20'); };

// heads
const hairClip = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly(starPts(cx + 0.3 * W, crown + 0.1 * HH, 7 * u), '#f2c440', 1.4 * u); };
const bangs = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx - 0.05 * W, crown + 0.07 * HH, 0.42 * W, 0.1 * HH, col, 3 * u, 180, 360); };
const daniHead = (p, h) => { bangs('#3a2418')(p, h); hairClip(p, h); earringsS(p, h); };
const earringsS = (p, h) => { const { cx, hc, W, u } = h; for (const s of [-1, 1]) p.ell(cx + s * 0.47 * W, hc + 0.18 * W, 3 * u, 3 * u, '#f2c440', 1.2 * u); };
const quiff = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.36 * W, crown + 0.1 * HH], [cx - 0.1 * W, crown - 0.12 * HH], [cx + 0.3 * W, crown - 0.08 * HH], [cx + 0.4 * W, crown + 0.1 * HH]], col, 3 * u); };
const celineHead = (p, h) => { bangs('#8a5a2a')(p, h); shades(p, h, true); earrings(p, h); };
const jonasHead = (p, h) => { messy(p, h); glasses(p, h); };
const ramonHead = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.08 * HH, 0.36 * W, 0.09 * HH, '#c8c8c8', 3 * u, 180, 360); glasses(p, h); };
const velascoHead = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx + 0.05 * W, crown + 0.06 * HH, 0.34 * W, 0.08 * HH, '#5a5a62', 3 * u, 180, 360); };

const S0 = SKINS[0], S1 = SKINS[1], S2 = SKINS[2], S3 = SKINS[3];
const daniO = { hat: 'hair', hair: '#3a2418', longHair: 1.5, skin: S1, boots: '#5a3aa8' };
Object.assign(OUT, {
  dani: { o: { ...daniO, jacket: '#8a6ad8', pants: '#5a3aa8', dress: '#8a6ad8' }, extra: daniOffice, head: daniHead, seed: 601 },
  daniH: { o: { ...daniO, jacket: '#e88aa8', pants: '#7a8ab0', dress: '#f4d0dc', boots: '#f4f0e6' }, pattern: stripesP('#f6e6ee', 0.12, 0.03), extra: daniHome, head: daniHead, seed: 601 },
  daniP: { o: { ...daniO, jacket: '#c0303a', pants: '#c0303a', dress: '#c0303a', boots: '#1a1a20' }, extra: daniParty, head: daniHead, seed: 601 },
  daniB: { o: { ...daniO, jacket: '#2a3a6a', pants: '#2a3a6a', dress: '#2a3a6a', boots: '#1a1a20' }, extra: daniBlazer, head: daniHead, seed: 601 },
  daniX: { o: { ...daniO, jacket: '#2b7a3a', pants: '#2b7a3a', dress: '#2b7a3a', boots: '#c0303a' }, pattern: snowP('#e8f4ec'), extra: daniXmas, head: daniHead, seed: 601 },
  paolo: { o: { jacket: '#9ac0e8', pants: '#2a2f3a', boots: '#3a2418', hat: 'hair', hair: '#14101a', skin: S0, buttons: '#f4f4f0' }, pattern: stripesP('#b8d4f0', 0.1, 0.02, true), extra: paoloShirt, head: quiff('#14101a'), seed: 603 },
  paoloP: { o: { jacket: '#7a2a3a', pants: '#2a2f3a', boots: '#3a2418', hat: 'hair', hair: '#14101a', skin: S0 }, extra: paoloParty, head: quiff('#14101a'), seed: 603 },
  celine: { o: { jacket: '#f29bb8', pants: '#f29bb8', dress: '#f29bb8', boots: '#f4f4f0', hat: 'hair', hair: '#8a5a2a', longHair: 1.7, skin: S0 }, pattern: floralP('#ffffff', '#f2c440'), extra: celineDress, head: celineHead, seed: 605 },
  celineW: { o: { jacket: '#fbf8f2', pants: '#fbf8f2', dress: '#fbf8f2', boots: '#f2c440', hat: 'hair', hair: '#8a5a2a', longHair: 1.7, skin: S0 }, extra: celineWhite, head: celineHead, seed: 605 },
  jonas: { o: { jacket: '#5d7a3a', pants: '#4a5a6a', boots: '#f4f4f0', hat: 'hair', hair: '#2a1d16', skin: S2 }, extra: jonasCardigan, head: jonasHead, seed: 607 },
  jonasX: { o: { jacket: '#c0303a', pants: '#2a2f3a', boots: '#f4f4f0', hat: 'hair', hair: '#2a1d16', skin: S2 }, pattern: snowP('#f4d0d0'), extra: jonasXmas, head: jonasHead, seed: 607 },
  ramon: { o: { jacket: '#5a5f6a', pants: '#4a4f5a', boots: '#1a1a20', hat: 'hair', hair: '#c8c8c8', skin: S3, moustache: '#c8c8c8', build: 'stout' }, extra: suit('#4a4f5a', '#8a2a3a', '#f2c440'), head: ramonHead, seed: 609 },
  velasco: { o: { jacket: '#1a1a24', pants: '#1a1a24', boots: '#1a1a20', hat: 'hair', hair: '#5a5a62', skin: S0, moustache: '#3a3a42' }, extra: suit('#101018', '#f2c440'), head: velascoHead, seed: 611 },
});
const GC = ['#3f6fb5', '#8c3b4a', '#5d7a3a', '#b5653f', '#2f5f6a', '#7b5ac9', '#c9a040', '#4a4a56'];
const blouse = (trim) => (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 16 * u, 6 * u, trim, 2 * u); for (let i = 0; i < 9; i++) p.dot(tcx - 24 * u + i * 6 * u, chin + 0.1 * HH + (i % 2) * 1.5 * u, 1.8 * u, trim); hem(p, c, trim, 0.04); };
const teeG = (col) => (p, c) => { const { tcx, chin, u } = c; collar(p, c, col, 12); placket(p, c, 2, col); beltW(p, c, '#2a2a30', '#b8bcc4'); };
/** office staff / party guest v */
export const guest = (v) => { const o = { jacket: GC[v % 8], pants: ['#2a2a34', '#3a5a8a', '#5a4a3a'][v % 3], boots: ['#2a2220', '#f4f4f0', '#6a4a2a'][v % 3], hat: 'hair', hair: ['#2a1d16', '#14101a', '#5a3b2a', '#c8c8c8'][v % 4], skin: SKINS[v % 4] };
  if (v % 2) return { o: { ...o, dress: GC[(v + 3) % 8], longHair: 1.3 + (v % 3) * 0.2 }, pattern: v % 3 ? floralP('#ffffff') : stripesP('#ffffff', 0.14, 0.03), extra: blouse('#ffffff'), head: earrings, seed: 700 + v };
  return { o: { ...o, buttons: '#d9d4c4' }, pattern: v % 4 === 0 ? plaidP('#1d1d24', '#ffffff') : v % 4 === 2 ? stripesP('#ffffff', 0.16, 0.03) : null, extra: teeG('#ffffff'), head: v % 3 === 1 ? glasses : null, seed: 700 + v }; };
Object.assign(ARM, { cross: [26, 30, -16, 30, true], fist: [20, -30, 26, -74], phone: [18, 34, -4, -8, true], cover: [18, 20, -8, -36, true], low: [22, 40, 30, 70, true], present: [30, 10, 52, 0, true], wipe: [18, 20, -14, -30, true],
  open: [30, 22, 56, 18], palm: [26, 8, 48, -6], ear: [18, 10, -2, -46, true], scratch: [18, 0, 0, -70, true], clap: [22, 20, -4, -10, true], chest: [18, 28, -10, 6, true] });
Object.assign(PROP, {
  mug: (p, x, y, u) => { p.poly([[x - 8 * u, y - 22 * u], [x + 8 * u, y - 22 * u], [x + 7 * u, y + 2 * u], [x - 7 * u, y + 2 * u]], '#f4f4f0', 2 * u); p.ell(x + 11 * u, y - 10 * u, 5 * u, 6 * u, null, 2 * u); p.stroke([[x - 3 * u, y - 28 * u], [x - 1 * u, y - 34 * u]], 1.4 * u, '#c8c8d0'); p.dot(x, y, 5.5 * u); },
  sketch: (p, x, y, u) => { rect(p, x - 22 * u, y - 46 * u, x + 22 * u, y + 4 * u, '#f4ecd2', 2.2 * u); p.poly(starPts(x, y - 22 * u, 14 * u), '#f2c440', 1.6 * u); for (let i = 0; i < 6; i++) p.dot(x - 20 * u, y - 42 * u + i * 8 * u, 1.6 * u, '#8a8a96'); p.dot(x, y, 5.5 * u); },
  tissue: (p, x, y, u) => { rect(p, x - 14 * u, y - 16 * u, x + 14 * u, y + 2 * u, '#8ac0e8', 2 * u); p.poly([[x - 6 * u, y - 16 * u], [x, y - 28 * u], [x + 6 * u, y - 16 * u]], '#ffffff', 1.4 * u); p.dot(x, y, 5.5 * u); },
  gift: (p, x, y, u) => { rect(p, x - 16 * u, y - 30 * u, x + 16 * u, y + 2 * u, '#c0303a', 2 * u); rect(p, x - 3 * u, y - 30 * u, x + 3 * u, y + 2 * u, '#f2c440', 0); p.ell(x - 6 * u, y - 34 * u, 6 * u, 4 * u, '#f2c440', 1.4 * u); p.ell(x + 6 * u, y - 34 * u, 6 * u, 4 * u, '#f2c440', 1.4 * u); p.dot(x, y, 5.5 * u); },
  laptop: (p, x, y, u) => { rect(p, x - 24 * u, y - 34 * u, x + 24 * u, y - 4 * u, '#8a8a92', 2 * u); rect(p, x - 21 * u, y - 31 * u, x + 21 * u, y - 7 * u, '#8ab8f0', 0); rect(p, x - 28 * u, y - 4 * u, x + 28 * u, y + 2 * u, '#6a6a72', 1.6 * u); p.dot(x, y, 5.5 * u); },
  clicker: (p, x, y, u) => { rect(p, x - 4 * u, y - 20 * u, x + 4 * u, y + 2 * u, '#2a2a30', 1.6 * u); p.dot(x, y - 16 * u, 2 * u, '#e2303a'); p.dot(x, y, 5.5 * u); },
});

// ---------------- signs, logo, cards ----------------
export const drawSign = (g, txt, sub = '', bg = '#1f4fae', fg = '#ffffff', mark = 'D') => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 1000, h / 300);
  rr(g, 10, 10, 980, 280, 30, bg, INK, 14); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(150, 150, 100, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
  if (mark === 'star') { g.fillStyle = '#f2c440'; g.beginPath(); starPts(150, 155, 80).forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); }
  else tx(g, mark === 'v' ? 'V' : 'D', 150, 158, 150, bg, { ff: 'Arial Black, Arial' });
  tx(g, txt, 605, sub ? 120 : 155, 120, fg, { ff: 'Arial Black, Arial', max: 690 }); if (sub) tx(g, sub, 605, 225, 56, '#ffe066', { max: 690 }); g.restore(); };
/** the LIWANAG logo: a gold star with a hidden D; reveal 0..1 lights the D in white */
export const drawLogo = (g, cx, cy, r, reveal = 0) => { g.save(); g.fillStyle = '#f2c440'; g.strokeStyle = INK; g.lineWidth = r * 0.06; g.lineJoin = 'round'; g.beginPath(); starPts(cx, cy, r).forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = reveal > 0 ? `rgba(255,255,255,${0.35 + 0.65 * reveal})` : 'rgba(200,140,20,0.55)'; g.font = `900 ${Math.round(r * 0.62)}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', cx, cy + r * 0.08);
  if (reveal > 0) { g.lineWidth = r * 0.025; g.strokeStyle = `rgba(26,22,34,${reveal})`; g.strokeText('D', cx, cy + r * 0.08); } g.restore(); };
/** presentation slide: logo left, title right */
export const drawSlide = (g, title, sub, dark = false) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 1000, h / 600);
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, dark ? '#1a2040' : '#1f2a4a'); gr.addColorStop(1, dark ? '#3a2a5a' : '#2f4a8a'); g.fillStyle = gr; g.fillRect(0, 0, 1000, 600);
  drawLogo(g, 260, 300, 190, 0); tx(g, title, 690, 260, 120, '#ffe066', { ff: 'Arial Black, Arial', max: 520 }); tx(g, sub, 690, 370, 40, '#ffffff', { w: 700, max: 520 }); g.restore(); };
/** EDSA billboard: logo + LIWANAG + credit line with Dani's real name */
export const drawBillboard = (g) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 1200, h / 600);
  const gr = g.createLinearGradient(0, 0, 1200, 600); gr.addColorStop(0, '#1f2a4a'); gr.addColorStop(1, '#5a3aa8'); g.fillStyle = gr; g.fillRect(0, 0, 1200, 600);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,240,180,0.5)'; g.beginPath(); g.arc((i * 137) % 1200, (i * 71) % 600, 3 + (i % 3), 0, 7); g.fill(); }
  drawLogo(g, 260, 300, 220, 1); tx(g, 'LIWANAG', 790, 230, 150, '#ffe066', { ff: 'Arial Black, Arial', max: 700 }); tx(g, 'May liwanag sa bawat simula', 790, 345, 46, '#ffffff', { w: 700, max: 700 });
  tx(g, 'Creative Lead: DANICA', 790, 450, 52, '#f2c440', { max: 700 }); g.restore(); };
/** sketchbook page: star sketch with the D, handwriting in the margin (k 0..1 writes it) */
export const drawSketch = (g, k = 1, glowNote = 0) => { const w = g.canvas.width; g.save(); g.scale(w / 800, g.canvas.height / 800);
  rr(g, 20, 20, 760, 760, 20, '#f6eed6', INK, 10); g.strokeStyle = '#d8ccae'; g.lineWidth = 2; for (let y = 80; y < 760; y += 40) { g.beginPath(); g.moveTo(40, y); g.lineTo(760, y); g.stroke(); }
  for (let i = 0; i < 9; i++) { g.fillStyle = '#9a8a70'; g.beginPath(); g.arc(40, 70 + i * 80, 10, 0, 7); g.fill(); }
  g.save(); g.setLineDash([12, 8]); g.strokeStyle = '#8a8a96'; g.lineWidth = 4; g.beginPath(); starPts(400, 330, 230).forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.stroke(); g.restore(); drawLogo(g, 400, 330, 200, 0.6);
  tx(g, 'LIWANAG', 400, 600, 64, '#2a2030', { ff: 'Arial Black, Arial', max: 600 });
  if (k > 0) { const s = 'Ang galing mo, Dani. — P', n = Math.max(1, Math.round(s.length * k)); if (glowNote) { rr(g, 90, 650, 620, 90, 20, `rgba(255,230,100,${0.55 * glowNote})`, null); }
    tx(g, s.slice(0, n), 400, 695, 50, '#1f4fae', { it: true, w: 700, ff: 'Georgia, serif', max: 600 }); } g.restore(); };
/** chat screen: Dani's messages, "Seen" with no reply (n = how many bubbles) */
export const drawChat = (g, n = 3) => phoneFrame(g, '#f4f6fa', (g) => {
  g.fillStyle = '#5a3aa8'; g.fillRect(64, 60, 472, 120); tx(g, 'Paolo', 300, 130, 40, '#ffffff', { max: 400 });
  const M = ['Uy, kape tayo? ☕', 'Paolo? Okay ka lang?', 'Bakit hindi ka sumasagot?', 'Seen'];
  for (let i = 0; i < Math.min(3, n); i++) { const y = 260 + i * 150; rr(g, 160, y, 350, 100, 40, '#8a6ad8', null); tx(g, M[i], 335, y + 50, 30, '#ffffff', { max: 320, w: 700 }); }
  if (n >= 4) tx(g, 'Seen 11:42 PM', 470, 735, 26, '#8a8a96', { al: 'right', w: 600, max: 300 }); });
/** file history: v1 Dis 15 (Dani) ... highlighted row k */
export const drawFiles = (g, k = 0) => { const w = g.canvas.width; g.save(); g.scale(w / 800, g.canvas.height / 800);
  rr(g, 10, 10, 780, 780, 30, '#fbf8f2', INK, 10); g.fillStyle = '#1f2a4a'; g.beginPath(); g.roundRect(10, 10, 780, 130, [30, 30, 0, 0]); g.fill(); tx(g, 'FILE HISTORY', 400, 78, 56, '#ffe066', { ff: 'Arial Black, Arial', max: 700 });
  const R = [['Liwanag_v1.ai', 'DIS 15', 'Danica'], ['Liwanag_v2.ai', 'DIS 18', 'Danica'], ['Liwanag_final.ai', 'DIS 19', 'Danica']];
  R.forEach(([a, b, c], i) => { const y = 220 + i * 170; if (i === 0 && k > 0) rr(g, 30, y - 70, 740, 140, 20, `rgba(255,224,100,${0.7 * k})`, '#e2a020', 6);
    drawLogo(g, 110, y, 46, 0); tx(g, a, 180, y - 22, 44, '#2a2030', { al: 'left', max: 420 }); tx(g, c, 180, y + 30, 32, '#5a3aa8', { al: 'left', w: 700, max: 300 }); tx(g, b, 740, y, 52, '#c0303a', { al: 'right', ff: 'Arial Black, Arial', max: 220 }); });
  g.restore(); };
/** calendar page: month + big day */
export const drawCal = (g, month, day, col = '#c0303a') => { const w = g.canvas.width; g.save(); g.scale(w / 600, g.canvas.height / 600);
  rr(g, 20, 40, 560, 540, 40, '#fbf8f2', INK, 10); g.fillStyle = col; g.beginPath(); g.roundRect(20, 40, 560, 150, [40, 40, 0, 0]); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(20, 190, 560, 0);
  for (const x of [170, 430]) { g.fillStyle = '#8a8a96'; g.fillRect(x - 12, 10, 24, 70); } tx(g, month, 300, 118, 80, '#ffffff', { ff: 'Arial Black, Arial', max: 500 }); tx(g, day, 300, 390, 240, '#2a2030', { ff: 'Arial Black, Arial', max: 500 }); g.restore(); };
/** a quote card (handwritten note / big line) */
export const drawNote = (g, s, col = '#1f4fae') => { const w = g.canvas.width; g.save(); g.scale(w / 800, g.canvas.height / 400); rr(g, 10, 10, 780, 380, 30, '#f6eed6', INK, 10);
  tx(g, s, 400, 200, 64, col, { it: true, w: 700, ff: 'Georgia, serif', max: 700 }); g.restore(); };
export { collar, pocket, beltW, hem, placket, stripesP, floralP, messy, tie, lapels, dBadge };
