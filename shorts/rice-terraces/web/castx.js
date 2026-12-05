// Cast for the rice-terraces short: Ifugao farmer guide, ancestors, 1900s researchers, archaeologist, Spanish soldiers, curator.
import { OUT, PROP, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble } from './cast.js';
import { SKINS, INK } from './toonbase.js';
export { OUT, PROP, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble };

const DARK = SKINS[3], MID = '#d9a878';
// ---- clothing extras (torso) ----
const woven = (base = '#a8262e') => (p, c) => { const { tcx, chin, HH, u } = c;
  for (const [k, col] of [[0.3, '#141018'], [0.36, '#f2efe6'], [0.42, '#e8c040'], [0.48, '#141018']]) p.stroke([[tcx - 30 * u, chin + k * HH], [tcx + 30 * u, chin + k * HH]], 3.2 * u, col);
  for (let i = -2; i <= 2; i++) p.poly([[tcx + i * 11 * u - 3 * u, chin + 0.39 * HH], [tcx + i * 11 * u, chin + 0.36 * HH], [tcx + i * 11 * u + 3 * u, chin + 0.39 * HH], [tcx + i * 11 * u, chin + 0.42 * HH]], '#f2efe6', 1 * u); };
const loin = (col = '#2b4c9a') => (p, c) => { const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 28 * u, chin + 0.58 * HH], [tcx + 28 * u, chin + 0.58 * HH], [tcx + 26 * u, chin + 0.7 * HH], [tcx - 26 * u, chin + 0.7 * HH]], col, 2 * u);
  p.poly([[tcx - 8 * u, chin + 0.7 * HH], [tcx + 8 * u, chin + 0.7 * HH], [tcx + 6 * u, chin + 0.95 * HH], [tcx - 6 * u, chin + 0.95 * HH]], col, 2 * u);
  p.stroke([[tcx - 7 * u, chin + 0.8 * HH], [tcx + 7 * u, chin + 0.8 * HH]], 2 * u, '#f2efe6'); p.stroke([[tcx - 6 * u, chin + 0.86 * HH], [tcx + 6 * u, chin + 0.86 * HH]], 2 * u, '#c0353a'); };
const sash = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.band([[tcx - 26 * u, chin + 4 * u], [tcx + 22 * u, chin + 0.55 * HH]], col, 7 * u, 1.6 * u); };
const khaki = (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 10 * u, chin], [tcx, chin + 0.22 * HH], [tcx + 10 * u, chin]], '#f2efe6', 2 * u);
  for (const s of [-1, 1]) p.poly([[tcx + s * 8 * u, chin + 0.22 * HH], [tcx + s * 22 * u, chin + 0.22 * HH], [tcx + s * 22 * u, chin + 0.34 * HH], [tcx + s * 8 * u, chin + 0.34 * HH]], null, 1.8 * u);
  p.band([[tcx - 30 * u, chin + 0.58 * HH], [tcx + 30 * u, chin + 0.58 * HH]], '#5a3a22', 0.05 * HH, 1.4 * u); p.dot(tcx, chin + 0.58 * HH, 3 * u, '#d9b45a'); };
const vestK = (p, c) => { const { tcx, chin, HH, u } = c; for (const s of [-1, 1]) p.poly([[tcx + s * 6 * u, chin + 2 * u], [tcx + s * 28 * u, chin + 4 * u], [tcx + s * 28 * u, chin + 0.62 * HH], [tcx + s * 6 * u, chin + 0.62 * HH]], '#c9b07a', 2 * u);
  for (const s of [-1, 1]) p.poly([[tcx + s * 10 * u, chin + 0.36 * HH], [tcx + s * 22 * u, chin + 0.36 * HH], [tcx + s * 22 * u, chin + 0.48 * HH], [tcx + s * 10 * u, chin + 0.48 * HH]], null, 1.6 * u); };
const doublet = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 22 * u, 6 * u, '#f2efe6', 2 * u); p.band([[tcx - 28 * u, chin + 0.1 * HH], [tcx + 24 * u, chin + 0.6 * HH]], '#c0353a', 6 * u, 1.4 * u);
  for (let i = 0; i < 4; i++) p.dot(tcx, chin + (0.2 + i * 0.1) * HH, 2.4 * u, '#e8c040'); };
const suitG = (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 10 * u, chin], [tcx, chin + 0.3 * HH], [tcx + 10 * u, chin]], '#ffffff', 2 * u); p.poly([[tcx - 4 * u, chin + 3 * u], [tcx + 4 * u, chin + 3 * u], [tcx + 6 * u, chin + 0.42 * HH], [tcx, chin + 0.5 * HH], [tcx - 6 * u, chin + 0.42 * HH]], '#7a2a2a', 2 * u); };
const blouse = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 4 * u, 14 * u, 6 * u, '#ffffff', 2 * u); p.dot(tcx, chin + 0.22 * HH, 2.4 * u, '#c0353a'); };
// ---- heads ----
const band = (col = '#c0353a') => (p, h) => { const { cx, crown, HH, W, u } = h; p.band([[cx - 0.44 * W, crown + 0.22 * HH], [cx + 0.44 * W, crown + 0.22 * HH]], col, 0.07 * HH, 2 * u); p.stroke([[cx + 0.42 * W, crown + 0.22 * HH], [cx + 0.58 * W, crown + 0.36 * HH]], 3 * u, col); };
const pith = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.2 * HH, 0.42 * W, 0.3 * HH, '#efe6c8', 4 * u, 180, 360); p.ell(cx, crown + 0.2 * HH, 0.62 * W, 0.07 * HH, '#efe6c8', 4 * u); p.stroke([[cx - 0.4 * W, crown + 0.12 * HH], [cx + 0.4 * W, crown + 0.12 * HH]], 3 * u, '#8a7a5a'); };
const specs = (p, h) => { const { cx, hc, u, facing } = h, fx = cx + 7 * u * facing; for (const s of [-1, 1]) p.ell(fx + s * 13 * u, hc, 10 * u, 9 * u, null, 2.4 * u); p.stroke([[fx - 3 * u, hc - 1 * u], [fx + 3 * u, hc - 1 * u]], 2.2 * u); };
const pithSpecs = (p, h) => { pith(p, h); specs(p, h); };
const morion = (p, h) => { const { cx, crown, HH, W, u } = h, y = crown + 0.22 * HH;
  p.poly([[cx - 0.66 * W, y - 0.06 * HH], [cx - 0.4 * W, y + 0.02 * HH], [cx + 0.4 * W, y + 0.02 * HH], [cx + 0.66 * W, y - 0.06 * HH], [cx + 0.6 * W, y + 0.06 * HH], [cx - 0.6 * W, y + 0.06 * HH]], '#c8ccd2', 3.4 * u);
  p.ell(cx, y, 0.36 * W, 0.34 * HH, '#c8ccd2', 3.6 * u, 180, 360); p.poly([[cx - 0.2 * W, y - 0.3 * HH], [cx, y - 0.48 * HH], [cx + 0.2 * W, y - 0.3 * HH]], '#c8ccd2', 3 * u); p.stroke([[cx - 0.3 * W, y - 0.12 * HH], [cx + 0.3 * W, y - 0.12 * HH]], 2 * u, '#8a8e96'); };
const capH = (col) => (p, h) => { const { cx, crown, HH, W, u, facing } = h, y = crown + 0.22 * HH; p.ell(cx, y, 0.42 * W, 0.26 * HH, col, 4 * u, 180, 360); p.poly([[cx + 0.1 * W * (facing || 1), y], [cx + 0.62 * W * (facing || 1), y + 0.02 * HH], [cx + 0.55 * W * (facing || 1), y + 0.08 * HH], [cx, y + 0.06 * HH]], col, 3 * u); };
const bun = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.02 * HH, 0.22 * W, 0.16 * HH, '#2a1d16', 3 * u); };
const grey = (p, h) => { specs(p, h); };

Object.assign(OUT, {
  manong: { o: { jacket: '#a8262e', pants: '#1f1a22', boots: '#8a5a3a', hat: 'hair', hair: '#1f1a22', skin: DARK }, extra: woven(), head: band('#c0353a'), seed: 301 },
  anc1: { o: { jacket: DARK, pants: DARK, boots: '#8a5a3a', hat: 'hair', hair: '#1f1a22', skin: DARK }, extra: loin('#2b4c9a'), head: band('#e8c040'), seed: 303 },
  anc2: { o: { jacket: MID, pants: MID, boots: '#a87050', hat: 'hair', hair: '#1f1a22', skin: MID }, extra: loin('#c0353a'), seed: 305 },
  mother: { o: { jacket: '#2b4c9a', pants: '#2b4c9a', boots: '#8a5a3a', hat: 'hair', hair: '#1f1a22', skin: MID, dress: '#2b4c9a' }, extra: woven('#2b4c9a'), head: bun, seed: 307 },
  child: { o: { jacket: '#e8c040', pants: DARK, boots: '#8a5a3a', hat: 'hair', hair: '#1f1a22', skin: DARK, build: 'kid' }, extra: loin('#c0353a'), seed: 309 },
  res1: { o: { jacket: '#d8c8a0', pants: '#8a7a5a', boots: '#3a2a20', hat: 'none', skin: SKINS[0], moustache: '#8a5a34', buttons: '#8a7a5a' }, extra: khaki, head: pith, seed: 311 },
  res2: { o: { jacket: '#c9b88a', pants: '#6a5a44', boots: '#3a2a20', hat: 'none', skin: SKINS[1], moustache: '#c9a46a', buttons: '#8a7a5a', build: 'stout' }, extra: khaki, head: pithSpecs, seed: 313 },
  teacher: { o: { jacket: '#e8f0f8', pants: '#3a5a8a', boots: '#3a2a20', hat: 'hair', hair: '#2a1d16', skin: SKINS[2], dress: '#5a8ac8' }, extra: blouse, head: (p, h) => { bun(p, h); specs(p, h); }, seed: 315 },
  arch: { o: { jacket: '#5a7a4a', pants: '#8a7a5a', boots: '#4a3020', hat: 'hair', hair: '#1f1a22', skin: SKINS[2] }, extra: vestK, head: capH('#c9a040'), seed: 317 },
  ifg1: { o: { jacket: '#3a6fb0', pants: '#2f3a52', boots: '#2a2220', hat: 'hair', hair: '#1f1a22', skin: DARK }, extra: sash('#c0353a'), seed: 319 },
  ifg2: { o: { jacket: '#f2efe6', pants: '#3a3030', boots: '#2a2220', hat: 'hair', hair: '#1f1a22', skin: DARK, moustache: '#1f1a22' }, extra: woven('#a8262e'), head: band('#c0353a'), seed: 321 },
  sp1: { o: { jacket: '#c9a040', pants: '#7a2a2a', boots: '#2a2220', hat: 'none', skin: SKINS[0], moustache: '#3a2a20', buttons: '#e8c040' }, extra: doublet, head: morion, seed: 323 },
  sp2: { o: { jacket: '#b8903a', pants: '#5a2a3a', boots: '#2a2220', hat: 'none', skin: SKINS[1], moustache: '#6a4026', buttons: '#e8c040' }, extra: doublet, head: morion, seed: 325 },
  curator: { o: { jacket: '#4a4a56', pants: '#2a2a34', boots: '#1d1a1a', hat: 'hair', hair: '#c8c8c8', skin: SKINS[1], moustache: '#c8c8c8', buttons: '#c9a040' }, extra: suitG, head: grey, seed: 327 },
});
Object.assign(ARM, { cross: [26, 30, -16, 30, true], fist: [20, -30, 26, -74], temple: [20, -6, 6, -60, true], low: [22, 40, 30, 70, true] });

const tx = (p, s, x, y, sz, col = '#2a2030', it = false) => { const g = p.g; g.save(); g.fillStyle = col; g.font = `${it ? 'italic ' : ''}900 ${sz}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
Object.assign(PROP, {
  stone: (p, x, y, u) => { p.poly([[x - 22 * u, y - 4 * u], [x - 14 * u, y - 22 * u], [x + 12 * u, y - 24 * u], [x + 24 * u, y - 8 * u], [x + 18 * u, y + 10 * u], [x - 16 * u, y + 10 * u]], '#9a8e7a', 3 * u); p.stroke([[x - 6 * u, y - 14 * u], [x + 8 * u, y - 10 * u]], 1.6 * u, '#6a6052'); },
  notebook: (p, x, y, u) => { p.poly([[x - 26 * u, y - 44 * u], [x + 26 * u, y - 44 * u], [x + 26 * u, y + 6 * u], [x - 26 * u, y + 6 * u]], '#f4ecd2', 2.2 * u); p.stroke([[x, y - 44 * u], [x, y + 6 * u]], 1.6 * u); for (let i = 0; i < 4; i++) p.stroke([[x - 22 * u, y - 34 * u + i * 9 * u], [x - 4 * u, y - 34 * u + i * 9 * u]], 1.2 * u, '#3a4a8a'); p.dot(x, y, 5.5 * u); },
  book: (p, x, y, u) => { p.poly([[x - 32 * u, y - 60 * u], [x + 32 * u, y - 60 * u], [x + 32 * u, y + 8 * u], [x - 32 * u, y + 8 * u]], '#b8283a', 2.6 * u); p.poly([[x - 26 * u, y - 52 * u], [x + 26 * u, y - 52 * u], [x + 26 * u, y - 12 * u], [x - 26 * u, y - 12 * u]], '#f4ecd2', 1.4 * u); tx(p, '2,000', x, y - 38 * u, 16 * u, '#b8283a'); tx(p, 'TAON', x, y - 22 * u, 11 * u, '#2a2030'); p.dot(x, y, 5.5 * u); },
  basket: (p, x, y, u) => { p.poly([[x - 22 * u, y + 4 * u], [x + 22 * u, y + 4 * u], [x + 16 * u, y + 34 * u], [x - 16 * u, y + 34 * u]], '#b8904a', 2.4 * u); for (let i = 0; i < 3; i++) p.stroke([[x - 20 * u + i * 2 * u, y + 12 * u + i * 8 * u], [x + 20 * u - i * 2 * u, y + 12 * u + i * 8 * u]], 1.4 * u, '#8a6a32'); for (let i = 0; i < 9; i++) p.ell(x - 16 * u + i * 4 * u, y + 2 * u - (i % 3) * 2 * u, 3 * u, 2 * u, '#f0d27a', 1 * u); p.dot(x, y, 5.5 * u); },
  trowel: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 4 * u, y - 14 * u]], '#8a5a34', 4 * u, 1.2 * u, 'round'); p.poly([[x - 4 * u, y - 14 * u], [x + 12 * u, y - 14 * u], [x + 4 * u, y - 42 * u]], '#9aa3a8', 2 * u); p.dot(x, y, 5.5 * u); },
  brushS: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 2 * u, y - 22 * u]], '#8a5a34', 3.5 * u, 1.2 * u, 'round'); p.poly([[x - 5 * u, y - 22 * u], [x + 9 * u, y - 22 * u], [x + 8 * u, y - 34 * u], [x - 4 * u, y - 34 * u]], '#e8c87a', 1.6 * u); p.dot(x, y, 5.5 * u); },
  p400: (p, x, y, u) => { p.poly([[x - 30 * u, y - 56 * u], [x + 30 * u, y - 56 * u], [x + 30 * u, y + 6 * u], [x - 30 * u, y + 6 * u]], '#f4ecd2', 2.4 * u); tx(p, '~400', x, y - 34 * u, 20 * u, '#2b6a3a'); tx(p, 'TAON', x, y - 14 * u, 11 * u); p.dot(x, y, 5.5 * u); },
  pOld: (p, x, y, u) => { p.poly([[x - 30 * u, y - 56 * u], [x + 30 * u, y - 56 * u], [x + 30 * u, y + 6 * u], [x - 30 * u, y + 6 * u]], '#f4ecd2', 2.4 * u); tx(p, 'MAS', x, y - 38 * u, 15 * u, '#b8283a'); tx(p, 'MATANDA', x, y - 20 * u, 10 * u, '#b8283a'); p.dot(x, y, 5.5 * u); },
});

// ---------------- fx drawings ----------------
/** open field notebook close-up: n = handwriting progress 0..1 */
export const drawNotebook = (g, n) => { const w = g.canvas.width; g.save(); g.scale(w / 600, w / 600); g.translate(300, 300); g.rotate(-0.05);
  g.fillStyle = 'rgba(20,10,0,0.35)'; g.fillRect(-262, -192, 540, 400);
  g.fillStyle = '#f6eed6'; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(-270, -200, 540, 400); g.strokeRect(-270, -200, 540, 400);
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -200); g.lineTo(0, 200); g.stroke();
  g.strokeStyle = 'rgba(60,80,140,0.35)'; g.lineWidth = 2; for (let y = -150; y < 190; y += 34) { g.beginPath(); g.moveTo(-255, y); g.lineTo(255, y); g.stroke(); }
  g.fillStyle = '#3a4a8a'; g.font = 'italic 900 30px Georgia, serif'; g.textAlign = 'left'; g.fillText('Banaue,', -245, -160); g.fillText('Ifugao', -245, -124);
  for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(58,74,138,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-245, -80 + i * 34); g.lineTo(-40 - (i % 2) * 50, -80 + i * 34); g.stroke(); }
  const txt = '2,000', k = Math.max(0, Math.min(1, n));
  g.save(); g.beginPath(); g.rect(-30, -200, 300 * k * 1.15, 400); g.clip(); g.fillStyle = '#1c2a5a'; g.font = 'italic 900 118px Georgia, serif'; g.textAlign = 'center'; g.fillText(txt, 135, -30); g.font = 'italic 900 64px Georgia, serif'; g.fillText('TAON', 135, 60); g.restore();
  if (k > 0.9) { g.strokeStyle = '#c0353a'; g.lineWidth = 7; g.beginPath(); g.moveTo(20, 96); g.quadraticCurveTo(140, 84, 250, 98); g.stroke(); }
  g.restore(); };
/** red "no" sign over an icon: kind 'gear' | 'bag' */
export const drawNo = (g, kind) => { const w = g.canvas.width; const p = new Pen(g); g.save(); g.scale(w / 400, w / 400);
  if (kind === 'gear') { const pts = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = (Math.floor(i / 2) % 2 ? 110 : 84); pts.push([200 + r * Math.cos(a), 200 + r * Math.sin(a)]); } p.poly(pts, '#9aa3a8', 10); p.ell(200, 200, 34, 34, '#5a6268', 8); }
  else { p.poly([[120, 110], [280, 110], [300, 300], [100, 300]], '#d8d0c0', 10); tx(p, 'SEMENTO', 200, 220, 34, '#5a5a5a'); p.stroke([[150, 110], [200, 90], [250, 110]], 8); }
  p.ell(200, 200, 160, 160, null, 26, 0, 360); g.strokeStyle = '#d8283a'; g.lineWidth = 30; g.beginPath(); g.arc(200, 200, 160, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(87, 87); g.lineTo(313, 313); g.stroke(); g.restore(); };
/** big red X */
export const drawX = (g) => { const w = g.canvas.width; g.save(); g.lineCap = 'round'; for (const [c, lw] of [[INK, 0.2], ['#e2303a', 0.13]]) { g.strokeStyle = c; g.lineWidth = w * lw; g.beginPath(); g.moveTo(w * 0.2, w * 0.2); g.lineTo(w * 0.8, w * 0.8); g.moveTo(w * 0.8, w * 0.2); g.lineTo(w * 0.2, w * 0.8); g.stroke(); } g.restore(); };
/** macro specimen: tweezers holding charcoal + a rice husk; tags appear with t1, t2 */
export const drawSpecimen = (g, t1, t2, t) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 600, w / 600);
  g.fillStyle = '#2a2430'; g.beginPath(); g.ellipse(300, 330, 290, 250, 0, 0, 7); g.fill();
  const gr = g.createRadialGradient(300, 300, 20, 300, 300, 280); gr.addColorStop(0, 'rgba(255,240,200,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 600, 600);
  p.band([[600, 40], [330, 250]], '#b8c0c8', 18, 4); p.band([[600, 90], [345, 270]], '#9aa3a8', 18, 4);
  const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 70 + 22 * Math.sin(i * 2.7) + 4 * Math.sin(t * 3 + i); pts.push([290 + r * Math.cos(a), 300 + r * 0.8 * Math.sin(a)]); } p.poly(pts, '#1a161c', 7);
  for (let i = 0; i < 6; i++) p.stroke([[250 + i * 14, 270 + (i % 2) * 10], [262 + i * 14, 300]], 3, '#3a3440');
  if (t2 > 0) { p.ell(170, 440, 26 * t2, 12 * t2, '#e8c87a', 4); p.ell(410, 450, 22 * t2, 10 * t2, '#d9b45a', 4); }
  const tag = (s, x, y, k) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#f4ecd2'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-110, -34, 220, 68, 14); g.fill(); g.stroke(); tx(p, s, 0, 2, 40, '#2a2030'); g.restore(); };
  tag('ULING', 300, 130, t1); tag('HALAMAN', 290, 540, t2);
  g.restore(); };
/** carbon-dating meter: needle angle a (0..1), readout text */
export const drawMeter = (g, a, read) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 600, w / 600);
  g.fillStyle = '#d8dde2'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(40, 60, 520, 480, 40); g.fill(); g.stroke();
  g.fillStyle = '#f8f4e8'; g.beginPath(); g.arc(300, 330, 220, Math.PI, 0); g.lineTo(520, 340); g.lineTo(80, 340); g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i <= 10; i++) { const an = Math.PI + i / 10 * Math.PI; p.stroke([[300 + 190 * Math.cos(an), 330 + 190 * Math.sin(an)], [300 + 215 * Math.cos(an), 330 + 215 * Math.sin(an)]], i % 5 ? 4 : 8); }
  const an = Math.PI + a * Math.PI; p.band([[300, 330], [300 + 180 * Math.cos(an), 330 + 180 * Math.sin(an)]], '#d8283a', 10, 3); p.dot(300, 330, 18);
  tx(p, 'C-14', 300, 120, 50, '#2a2030');
  g.fillStyle = '#1a2a22'; g.beginPath(); g.roundRect(150, 390, 300, 110, 16); g.fill(); tx(p, read, 300, 448, 64, '#7af08a');
  g.restore(); };
/** balance scale: tilt in radians, two pans with labels */
export const drawScale = (g, tilt) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 600, w / 600);
  p.poly([[270, 540], [330, 540], [312, 150], [288, 150]], '#c9a040', 6); p.poly([[200, 560], [400, 560], [380, 530], [220, 530]], '#c9a040', 6);
  const c = Math.cos(tilt), s = Math.sin(tilt), L = 220, ax = 300, ay = 150, e = (k) => [ax + k * L * c, ay + k * L * s];
  p.band([e(-1), e(1)], '#c9a040', 14, 5); p.dot(ax, ay, 16, '#e8c86a');
  for (const [k, lab, col] of [[-1, '~400', '#2b6a3a'], [1, '2,000+', '#b8283a']]) { const [x, y] = e(k); p.stroke([[x, y], [x - 50, y + 150]], 4); p.stroke([[x, y], [x + 50, y + 150]], 4); p.ell(x, y + 150, 80, 20, '#e8c86a', 6); tx(p, lab, x, y + 110, 46, col); }
  g.restore(); };
export const drawQ = (g, col = '#ffe066') => drawText(g, '?', { col, font: 'bold 420px Georgia, serif', lw: 30 });
