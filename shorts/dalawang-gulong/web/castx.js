// Cast for "Dalawang Gulong": Daniel (D on every outfit), Nanay, Jomar, Rico, buyers; props; info cards (all text auto-fits).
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

// ---- outfits ----
const workShirt = (p, c) => { collar(p, c, '#6a747e'); placket(p, c, 3, '#d8dde2'); pocket(p, c, -1, '#6a747e'); dBadge(p, c, 0.55, '#ffffff', '#1f4fae', 18, 0.27); beltW(p, c); };
const poloD = (p, c) => { collar(p, c); placket(p, c); dBadge(p, c); const { tcx, chin, HH, u } = c; p.stroke([[tcx - 30 * u, chin + 0.62 * HH], [tcx + 30 * u, chin + 0.62 * HH]], 4 * u, '#f2c440'); beltW(p, c, '#2a1e16'); };
const blazerD = (p, c) => { const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 12 * u, chin], [tcx, chin + 0.36 * HH], [tcx + 12 * u, chin]], '#f6f2ea', 2 * u); collar(p, c, '#f6f2ea', 9);
  for (const s of [-1, 1]) p.poly([[tcx + s * 12 * u, chin - 1 * u], [tcx + s * 2 * u, chin + 0.38 * HH], [tcx + s * 9 * u, chin + 0.2 * HH], [tcx + s * 20 * u, chin + 0.06 * HH]], '#16203a', 1.8 * u);
  dBadge(p, c, 0.42, '#f2c440', '#16203a', -20, 0.2); p.poly([[tcx + 14 * u, chin + 0.2 * HH], [tcx + 26 * u, chin + 0.2 * HH], [tcx + 24 * u, chin + 0.24 * HH], [tcx + 16 * u, chin + 0.24 * HH]], '#e2303a', 1.4 * u);
  for (const y of [0.46, 0.6]) p.dot(tcx + 2 * u, chin + y * HH, 2.6 * u, '#c9b88a'); };
const apronNanay = (p, c) => { const { tcx, chin, torsoBot, HH, u } = c; p.ell(tcx, chin + 3 * u, 15 * u, 5.5 * u, '#f6e0e8', 2 * u);
  p.poly([[tcx - 22 * u, chin + 0.42 * HH], [tcx + 22 * u, chin + 0.42 * HH], [tcx + 28 * u, torsoBot - 0.02 * HH], [tcx - 28 * u, torsoBot - 0.02 * HH]], '#fbf8f2', 2 * u);
  p.poly([[tcx - 10 * u, chin + 0.56 * HH], [tcx + 10 * u, chin + 0.56 * HH], [tcx + 10 * u, chin + 0.7 * HH], [tcx - 10 * u, chin + 0.7 * HH]], '#f6d8e2', 1.4 * u);
  for (const s of [-1, 1]) p.stroke([[tcx + s * 20 * u, chin + 0.42 * HH], [tcx + s * 13 * u, chin + 2 * u]], 1.8 * u, '#e8d8c8'); };
const teeBolt = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 14 * u, 5 * u, col, 2 * u);
  p.poly([[tcx + 2 * u, chin + 0.2 * HH], [tcx - 9 * u, chin + 0.38 * HH], [tcx, chin + 0.38 * HH], [tcx - 4 * u, chin + 0.54 * HH], [tcx + 10 * u, chin + 0.32 * HH], [tcx + 1 * u, chin + 0.32 * HH], [tcx + 6 * u, chin + 0.2 * HH]], '#ffe066', 1.8 * u); chain(p, c, '#d8dde2'); };
const teeShabby = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 14 * u, 5 * u, '#8a8478', 2 * u);
  p.poly([[tcx + 10 * u, chin + 0.44 * HH], [tcx + 22 * u, chin + 0.42 * HH], [tcx + 23 * u, chin + 0.55 * HH], [tcx + 11 * u, chin + 0.56 * HH]], '#7a8aa0', 1.4 * u);
  p.stroke([[tcx - 16 * u, chin + 0.3 * HH], [tcx - 12 * u, chin + 0.36 * HH], [tcx - 18 * u, chin + 0.4 * HH]], 1.4 * u, '#6a6458'); };
const uniformD = (p, c) => { collar(p, c, '#1a2a50'); placket(p, c, 3, '#d8dde2'); dBadge(p, c, 0.5, '#ffffff', '#24407a', 18, 0.26); const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 28 * u, chin + 0.22 * HH], [tcx - 8 * u, chin + 0.22 * HH], [tcx - 8 * u, chin + 0.3 * HH], [tcx - 28 * u, chin + 0.3 * HH]], '#f2c440', 1.2 * u); beltW(p, c, '#1a1a20'); };
const poloRico = (p, c) => { collar(p, c, '#6a1e2a'); placket(p, c, 2, '#e8c040'); chain(p, c); const { tcx, chin, HH, u } = c; p.stroke([[tcx + 22 * u, chin + 0.18 * HH], [tcx + 22 * u, chin + 0.26 * HH]], 1.6 * u, '#f2c440'); beltW(p, c, '#e8e4dc', '#f2c440'); };
const poloRicoA = (p, c) => { collar(p, c, '#4a2a30'); placket(p, c, 2, '#8a7a6a'); beltW(p, c, '#8a847a', '#8a7a6a'); };
const sando = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 6 * u, 18 * u, 10 * u, '#c58a64', 2 * u); p.band([[tcx - 26 * u, chin - 2 * u], [tcx - 12 * u, chin + 0.5 * HH]], '#f4f4f0', 9 * u, 1.6 * u);
  p.band([[tcx - 32 * u, chin - 4 * u], [tcx - 18 * u, chin + 0.42 * HH]], '#e8c040', 7 * u, 1.6 * u); beltW(p, c, '#4a3a2a'); };
const hoodie = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 2 * u, 22 * u, 8 * u, '#1d1d24', 2 * u);
  for (const s of [-1, 1]) { p.stroke([[tcx + s * 6 * u, chin + 4 * u], [tcx + s * 7 * u, chin + 0.24 * HH]], 1.6 * u, '#d8dde2'); p.dot(tcx + s * 7 * u, chin + 0.25 * HH, 2 * u, '#d8dde2'); }
  p.poly([[tcx - 22 * u, chin + 0.56 * HH], [tcx + 22 * u, chin + 0.56 * HH], [tcx + 26 * u, chin + 0.78 * HH], [tcx - 26 * u, chin + 0.78 * HH]], '#1d1d24', 1.6 * u); };
const plaidShirt = (p, c) => { collar(p, c, '#8a3a2a'); placket(p, c, 3, '#e8dcc0'); pocket(p, c, -1, null, true); beltW(p, c, '#4a3a2a'); };
const poloEdgar = (p, c) => { const { tcx, chin, HH, u } = c; collar(p, c, '#f4f4f0'); placket(p, c, 2);
  p.band([[tcx - 30 * u, chin + 0.02 * HH], [tcx, chin + 0.12 * HH], [tcx + 30 * u, chin + 0.02 * HH]], '#e8c060', 9 * u, 1.6 * u); p.ell(tcx - 4 * u, chin + 0.16 * HH, 6 * u, 5 * u, '#e8c060', 1.6 * u); p.ell(tcx + 4 * u, chin + 0.16 * HH, 6 * u, 5 * u, '#e8c060', 1.6 * u); beltW(p, c, '#2a1e16'); };
const blouse = (col, trim) => (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 16 * u, 6 * u, trim, 2 * u); for (let i = 0; i < 9; i++) p.dot(tcx - 24 * u + i * 6 * u, chin + 0.1 * HH + (i % 2) * 1.5 * u, 1.8 * u, trim); hem(p, c, trim, 0.04); };
const teeG = (col) => (p, c) => { const { tcx, chin, u } = c; p.ell(tcx, chin + 3 * u, 14 * u, 5 * u, col, 2 * u); beltW(p, c, '#2a2a30', '#b8bcc4'); };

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

const S0 = SKINS[0], S1 = SKINS[1], S2 = SKINS[2], S3 = SKINS[3];
Object.assign(OUT, {
  danWork: { o: { jacket: '#7a8590', pants: '#3a4a5e', boots: '#4a3a2a', hat: 'hair', hair: '#2a1d16', skin: S1, buttons: '#d8dde2' }, extra: workShirt, head: tuft, seed: 401 },
  dan: { o: { jacket: '#2f6fd0', pants: '#2a2f3a', boots: '#e8e4dc', hat: 'hair', hair: '#2a1d16', skin: S1, buttons: '#f2efe6' }, extra: poloD, head: tuft, seed: 401 },
  danB: { o: { jacket: '#1f2a4a', pants: '#1f2a4a', boots: '#3a2418', hat: 'hair', hair: '#2a1d16', skin: S1, buttons: '#c9b88a' }, extra: blazerD, head: tuft, seed: 401 },
  nanay: { o: { jacket: '#c96a8a', pants: '#c96a8a', boots: '#7a4a3a', hat: 'hair', hair: '#a8a8b0', longHair: 1.05, skin: S2, dress: '#c96a8a', build: 'stout' }, pattern: floralP('#f6c0d0'), extra: apronNanay, head: bun, seed: 403 },
  nanayB: { o: { jacket: '#3a8a7a', pants: '#3a8a7a', boots: '#7a4a3a', hat: 'hair', hair: '#a8a8b0', longHair: 1.05, skin: S2, dress: '#3a8a7a', build: 'stout' }, pattern: floralP('#a8e0d0', '#ffffff'), extra: blouse('#3a8a7a', '#f6f2ea'), head: (p, h) => { bun(p, h); earrings(p, h); }, seed: 403 },
  jomar: { o: { jacket: '#e87a30', pants: '#3a5a8a', boots: '#f4f4f0', hat: 'hair', hair: '#14101a', skin: S2 }, extra: teeBolt('#c85a20'), head: capBack('#2a2a30', '#e2303a'), seed: 405 },
  jomarS: { o: { jacket: '#a8a090', pants: '#5a5a62', boots: '#6a5a4a', hat: 'hair', hair: '#14101a', skin: S2 }, extra: teeShabby, head: messy, seed: 405 },
  jomarU: { o: { jacket: '#24407a', pants: '#2a2a34', boots: '#1d1a1a', hat: 'hair', hair: '#14101a', skin: S2, buttons: '#d8dde2' }, extra: uniformD, head: capBack('#24407a', '#f2c440'), seed: 405 },
  rico: { o: { jacket: '#8a2a3a', pants: '#e8e4dc', boots: '#3a2418', hat: 'hair', hair: '#14101a', skin: S0, moustache: '#14101a', buttons: '#e8c040' }, extra: poloRico, head: ricoHead, seed: 407 },
  ricoA: { o: { jacket: '#6a3a44', pants: '#a8a49c', boots: '#3a2418', hat: 'hair', hair: '#14101a', skin: S0, moustache: '#14101a', buttons: '#8a7a6a' }, extra: poloRicoA, head: ricoHeadA, seed: 407 },
  tonyo: { o: { jacket: '#f4f4f0', pants: '#4a5a6a', boots: '#6a4a2a', hat: 'hair', hair: '#3a2a20', skin: S3, moustache: '#2a201a', build: 'stout' }, extra: sando, head: towelHead, seed: 409 },
  scam: { o: { jacket: '#2a2a32', pants: '#1d1d24', boots: '#141018', hat: 'hair', hair: '#14101a', skin: S1 }, extra: hoodie, head: scamHead, seed: 411 },
  ben: { o: { jacket: '#b8503a', pants: '#5a4a3a', boots: '#4a3a2a', hat: 'hair', hair: '#c8c8c8', skin: S3, moustache: '#c8c8c8' }, pattern: plaidP('#7a2a1e', '#f2e0b0'), extra: plaidShirt, head: salakot, seed: 413 },
  edgar: { o: { jacket: '#7aa8d8', pants: '#3a3a44', boots: '#2a1e16', hat: 'hair', hair: '#5a5a62', skin: S0, buttons: '#f4f4f0' }, pattern: stripesP('#9ac0e8', 0.1, 0.02, true), extra: poloEdgar, head: glasses, seed: 415 },
});
const GC = ['#3f6fb5', '#8c3b4a', '#5d7a3a', '#b5653f', '#2f5f6a', '#7b5ac9', '#c9a040', '#4a4a56'];
/** buyer / suki v */
export const guest = (v) => { const o = { jacket: GC[v % 8], pants: ['#2a2a34', '#3a5a8a', '#5a4a3a'][v % 3], boots: ['#2a2220', '#f4f4f0', '#6a4a2a'][v % 3], hat: 'hair', hair: ['#2a1d16', '#14101a', '#5a3b2a', '#c8c8c8'][v % 4], skin: SKINS[v % 4] };
  if (v % 2) return { o: { ...o, dress: GC[(v + 3) % 8], longHair: 1.3 + (v % 3) * 0.2 }, pattern: v % 3 ? floralP('#ffffff') : stripesP('#ffffff', 0.14, 0.03), extra: blouse(GC[(v + 3) % 8], '#ffffff'), head: earrings, seed: 500 + v };
  return { o: { ...o, buttons: '#d9d4c4', moustache: v % 3 === 0 ? '#2a201a' : undefined }, pattern: v % 4 === 0 ? plaidP('#1d1d24', '#ffffff') : v % 4 === 2 ? stripesP('#ffffff', 0.16, 0.03) : null, extra: teeG('#ffffff'), head: v % 3 === 1 ? capFront(GC[(v + 5) % 8]) : null, seed: 500 + v }; };
Object.assign(ARM, { cross: [26, 30, -16, 30, true], fist: [20, -30, 26, -74], phone: [18, 34, -4, -8, true], cover: [18, 20, -8, -36, true], low: [22, 40, 30, 70, true], present: [30, 10, 52, 0, true], wipe: [18, 20, -14, -30, true],
  open: [30, 22, 56, 18], palm: [26, 8, 48, -6], ear: [18, 10, -2, -46, true], scratch: [18, 0, 0, -70, true] });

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

// ---------------- info cards ----------------
/** marketplace post on a phone: kind 'tire' (muddy) | 'shiny' | 'phones'; price; sold 0..1 badge */
export const drawPost = (g, { kind = 'tire', price = '₱1,200', title = '2 gulong · 15"', sold = 0, likes = 0 }) => phoneFrame(g, '#f4f6fa', (g) => {
  g.fillStyle = '#1f4fae'; g.fillRect(64, 60, 472, 110); tx(g, 'Marketplace', 300, 128, 38, '#ffffff', { max: 400 });
  const ph = kind === 'phones'; g.fillStyle = kind === 'shiny' ? '#dfe8f2' : ph ? '#2a2a34' : '#b8a888'; g.fillRect(84, 190, 432, 380);
  const p = new Pen(g);
  if (ph) { for (let i = 0; i < 3; i++) { rr(g, 130 + i * 120, 250, 100, 200, 18, '#e8e8f0', INK, 6); rr(g, 140 + i * 120, 262, 80, 170, 10, '#3a6fd8', null); } }
  else for (const x of [210, 390]) { const sh = kind === 'shiny'; g.fillStyle = sh ? '#141418' : '#5a4a34'; g.beginPath(); g.arc(x, 380, 92, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
    g.fillStyle = sh ? '#e4e8ee' : '#7a6a5a'; g.beginPath(); g.arc(x, 380, 46, 0, 7); g.fill(); g.stroke();
    if (sh) { g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.arc(x, 380, 76, -2.3, -1.4); g.stroke(); for (const [dx, dy] of [[-50, -60], [60, -40]]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + dx, y0(dy) - 14); g.lineTo(x + dx + 5, y0(dy)); g.lineTo(x + dx, y0(dy) + 14); g.lineTo(x + dx - 5, y0(dy)); g.fill(); } }
    else for (let i = 0; i < 7; i++) { g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x - 60 + (i * 37) % 120, 330 + (i * 53) % 110, 10 + (i % 3) * 4, 0, 7); g.fill(); } }
  tx(g, title, 100, 620, 34, '#2a2030', { al: 'left', max: 400 }); tx(g, price, 100, 690, 64, kind === 'tire' ? '#2a2030' : '#2b8a4a', { al: 'left', max: 400 });
  rr(g, 100, 760, 400, 80, 40, '#1f4fae', null); tx(g, likes ? `❤ ${likes}  ·  Mag-message` : 'Mag-message', 300, 802, 32, '#ffffff', { max: 360 });
  if (sold > 0) { g.save(); g.translate(300, 420); g.rotate(-0.25); g.scale(0.6 + 0.4 * sold, 0.6 + 0.4 * sold); g.globalAlpha = Math.min(1, sold * 1.4); rr(g, -190, -60, 380, 120, 20, null, '#e2303a', 12); tx(g, 'SOLD!', 0, 4, 84, '#e2303a'); g.restore(); } });
const y0 = (dy) => 380 + dy;
/** money card: big amount + label; col */
export const drawMoney = (g, amount, label, col = '#2b8a4a', bg = '#fbf8f2') => { const w = g.canvas.width; g.save(); g.scale(w / 800, g.canvas.height / 500);
  rr(g, 10, 10, 780, 480, 40, bg, INK, 10); const p = new Pen(g);
  for (let i = 0; i < 3; i++) { rr(g, 60 + i * 14, 150 - i * 14, 170, 100, 12, '#7ac07a', INK, 5); g.fillStyle = '#4a9a4a'; g.beginPath(); g.arc(145 + i * 14, 200 - i * 14, 26, 0, 7); g.fill(); }
  tx(g, amount, 520, 200, 120, col, { ff: 'Arial Black, Arial', max: 470 }); tx(g, label, 400, 380, 48, '#2a2030', { max: 700 }); g.restore(); };
/** capital growth: bars 1k, 5k, 15k, 25k grow in with k 0..1 */
export const drawCapital = (g, k) => { const w = g.canvas.width; g.save(); g.scale(w / 800, g.canvas.height / 800);
  rr(g, 10, 10, 780, 780, 40, '#fbf8f2', INK, 10); tx(g, 'PUHUNAN', 400, 90, 64, '#1f4fae', { ff: 'Arial Black, Arial', max: 700 });
  const V = [['₱1k', 1], ['₱5k', 5], ['₱15k', 15], ['₱25k', 25]]; V.forEach(([l, v], i) => { const t = Math.max(0, Math.min(1, k * 4 - i)), h = 470 * v / 25 * t, x = 100 + i * 160;
    rr(g, x, 680 - h, 120, Math.max(1, h), 12, ['#7ac07a', '#4aa85a', '#2b8a4a', '#1f6a3a'][i], INK, 6); if (t > 0.6) tx(g, l, x + 60, 640 - h, 46, '#2a2030', { max: 150 }); });
  g.fillStyle = INK; g.fillRect(70, 680, 660, 8); g.restore(); };
/** a locked / blacklisted phone, stamp k */
export const drawLocked = (g, k) => phoneFrame(g, '#0e0e16', (g) => {
  g.fillStyle = '#16161c'; g.fillRect(64, 60, 472, 880); g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.beginPath(); g.arc(300, 330, 60, Math.PI, 0); g.stroke(); rr(g, 210, 330, 180, 150, 20, '#e8e8f0', null);
  tx(g, 'NAKA-LOCK', 300, 560, 54, '#ffffff', { max: 420 }); tx(g, 'Hindi magamit ang phone', 300, 620, 30, '#ffffffaa', { w: 500, max: 420 });
  if (k > 0) { g.save(); g.translate(300, 780); g.rotate(-0.18); g.scale(1 + 1.2 * (1 - k), 1 + 1.2 * (1 - k)); g.globalAlpha = Math.min(1, k * 1.5); rr(g, -205, -55, 410, 110, 16, null, '#e2303a', 10); tx(g, 'BLACKLISTED', 0, 4, 54, '#e2303a', { max: 380 }); g.restore(); } });
/** call screen: name, status */
export const drawCall = (g, name, sub, col = '#5a5a66') => phoneFrame(g, '#1e1a2a', (g) => {
  const gr = g.createLinearGradient(0, 60, 0, 940); gr.addColorStop(0, '#2a2240'); gr.addColorStop(1, '#3a2030'); g.fillStyle = gr; g.fillRect(64, 60, 472, 880);
  g.fillStyle = col; g.beginPath(); g.arc(300, 340, 90, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.stroke(); tx(g, '?', 300, 344, 90, '#ffffff');
  tx(g, name, 300, 500, 48, '#ffffff', { max: 420 }); tx(g, sub, 300, 560, 30, '#ff8a8a', { w: 600, max: 440 }); g.fillStyle = '#e2303a'; g.beginPath(); g.arc(300, 820, 48, 0, 7); g.fill(); });
/** checklist card: title + items appearing with k (0..1), checks in green */
export const drawChecklist = (g, title, items, k, col = '#1f4fae') => { const w = g.canvas.width; g.save(); g.scale(w / 800, g.canvas.height / 800);
  rr(g, 10, 10, 780, 780, 30, '#fbf8f2', INK, 10); g.strokeStyle = '#e2a0a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(110, 20); g.lineTo(110, 780); g.stroke();
  g.strokeStyle = '#b8d0e8'; g.lineWidth = 3; for (let y = 240; y < 780; y += 80) { g.beginPath(); g.moveTo(20, y); g.lineTo(780, y); g.stroke(); }
  tx(g, title, 440, 110, 62, col, { ff: 'Arial Black, Arial', max: 620 });
  items.forEach((s, i) => { const t = Math.max(0, Math.min(1, k * items.length - i)); if (t <= 0) return; g.save(); g.globalAlpha = t;
    g.fillStyle = '#2b8a4a'; g.beginPath(); g.arc(170, 300 + i * 150, 36, 0, 7); g.fill(); tx(g, '✓', 170, 304 + i * 150, 50, '#ffffff');
    tx(g, s, 230, 300 + i * 150, 46, '#2a2030', { al: 'left', max: 520 }); g.restore(); }); g.restore(); };
/** the business cycle: 4 steps around a circle, step = 0..4 lights up in turn */
export const drawCycle = (g, step) => { const w = g.canvas.width; g.save(); g.scale(w / 800, g.canvas.height / 800);
  rr(g, 10, 10, 780, 780, 60, '#fbf8f2', INK, 10); const L = ['BILI NANG MURA', 'PAGANDAHIN', 'IBENTA NANG MAY TUBO', 'PAIKUTIN ULIT'], C = ['#1f4fae', '#e87a30', '#2b8a4a', '#c0303a'];
  g.strokeStyle = '#2a2030'; g.lineWidth = 10; g.beginPath(); g.arc(400, 400, 230, 0, 7); g.stroke();
  for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i * Math.PI / 2 + 0.6, x = 400 + 230 * Math.cos(a), y = 400 + 230 * Math.sin(a); g.fillStyle = INK; g.beginPath(); g.moveTo(x + 26 * Math.cos(a + 1.6), y + 26 * Math.sin(a + 1.6)); g.lineTo(x - 18 * Math.cos(a), y - 18 * Math.sin(a)); g.lineTo(x + 18 * Math.cos(a), y + 18 * Math.sin(a)); g.fill(); }
  for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i * Math.PI / 2, x = 400 + 230 * Math.cos(a), y = 400 + 230 * Math.sin(a), on = step > i, sc = on ? 1 : 0.86;
    g.save(); g.translate(x, y); g.scale(sc, sc); rr(g, -170, -78, 340, 156, 34, on ? C[i] : '#d8d4cc', INK, 7); const wd = L[i].split(' '), l1 = wd.length > 2 ? wd.slice(0, 2).join(' ') : L[i], l2 = wd.length > 2 ? wd.slice(2).join(' ') : '';
    const col = on ? '#ffffff' : '#8a8480'; if (l2) { tx(g, l1, 0, -26, 50, col, { max: 310 }); tx(g, l2, 0, 32, 50, col, { max: 310 }); } else tx(g, l1, 0, 2, 52, col, { max: 310 }); g.restore(); }
  tx(g, 'D', 400, 410, 150, '#1f4fae', { ff: 'Arial Black, Arial' }); g.restore(); };
export const drawSign = (g, txt, sub = '', bg = '#1f4fae', fg = '#ffffff') => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 1000, h / 300);
  rr(g, 10, 10, 980, 280, 30, bg, INK, 14); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(150, 150, 100, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
  tx(g, 'D', 150, 158, 150, bg, { ff: 'Arial Black, Arial' }); tx(g, txt, 605, sub ? 120 : 155, 120, fg, { ff: 'Arial Black, Arial', max: 690 }); if (sub) tx(g, sub, 605, 225, 56, '#ffe066', { max: 690 }); g.restore(); };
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
