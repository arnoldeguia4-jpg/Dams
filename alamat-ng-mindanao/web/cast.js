// Cast for "Alamat ng Mindanao" (Indarapatra at Sulayman): the brothers, villagers, the four monsters, kampilan, sapling, fx.
import { Pen, bodyFront, INK, fxBurst, fxPuff, fxStars } from './toonbase.js';
export { Pen, INK, fxBurst, fxPuff, fxStars };

const bahag = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 30 * u, chin + 0.72 * HH], [tcx + 30 * u, chin + 0.72 * HH], [tcx + 12 * u, chin + 1.05 * HH], [tcx - 12 * u, chin + 1.05 * HH]], col, 1.8 * u); p.band([[tcx - 34 * u, chin + 0.7 * HH], [tcx + 34 * u, chin + 0.7 * HH]], '#f2c440', 0.05 * HH, 1.2 * u); };
const beard = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.34 * W, crown + 0.78 * HH], [cx + 0.34 * W, crown + 0.78 * HH], [cx + 0.2 * W, crown + 1.02 * HH], [cx, crown + 1.08 * HH], [cx - 0.2 * W, crown + 1.02 * HH]], '#3a2a20', 1.6 * u); };
const band = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.band([[cx - 0.46 * W, crown + 0.24 * HH], [cx + 0.46 * W, crown + 0.24 * HH]], col, 0.07 * HH, 1.4 * u); };
const kerchief = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.48 * W, crown + 0.3 * HH], [cx + 0.48 * W, crown + 0.3 * HH], [cx + 0.3 * W, crown + 0.02 * HH], [cx - 0.3 * W, crown + 0.02 * HH]], col, 1.4 * u); };

const hairBun = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown - 0.02 * HH, 0.2 * W, 0.14 * HH, col, 1.4 * u); };
const pigtails = (p, h) => { const { cx, crown, HH, W, u } = h; for (const s of [-1, 1]) p.ell(cx + s * 0.52 * W, crown + 0.34 * HH, 0.12 * W, 0.18 * HH, '#1d1414', 1.4 * u); p.ell(cx + 0.3 * W, crown + 0.12 * HH, 0.07 * W, 0.06 * HH, '#e88aa8', 1.2 * u); };
const longHair = (p, h) => { const { cx, crown, HH, W, u } = h; for (const s of [-1, 1]) p.band([[cx + s * 0.44 * W, crown + 0.3 * HH], [cx + s * 0.5 * W, crown + 1.25 * HH]], '#1d1414', 0.14 * HH, 1.6 * u, 'round'); p.ell(cx + 0.34 * W, crown + 0.16 * HH, 0.07 * W, 0.06 * HH, '#f4f1ea', 1.4 * u); };
const flowerHair = (p, h) => { const { cx, crown, HH, W, u } = h; for (const s of [-1, 1]) p.band([[cx + s * 0.44 * W, crown + 0.3 * HH], [cx + s * 0.5 * W, crown + 1.25 * HH]], '#1d1414', 0.14 * HH, 1.6 * u, 'round'); p.ell(cx + 0.34 * W, crown + 0.16 * HH, 0.09 * W, 0.08 * HH, '#e88ac8', 1.4 * u); };
const bandana = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.5 * W, crown + 0.34 * HH], [cx + 0.5 * W, crown + 0.34 * HH], [cx + 0.42 * W, crown + 0.06 * HH], [cx - 0.42 * W, crown + 0.06 * HH]], col, 1.4 * u); };
const putong = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.5 * W, crown + 0.32 * HH], [cx + 0.5 * W, crown + 0.32 * HH], [cx + 0.44 * W, crown - 0.02 * HH], [cx, crown - 0.12 * HH], [cx - 0.44 * W, crown - 0.02 * HH]], col, 1.6 * u); p.band([[cx - 0.5 * W, crown + 0.3 * HH], [cx + 0.5 * W, crown + 0.3 * HH]], '#f2c440', 0.05 * HH, 1.2 * u); };
const sash = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.band([[tcx - 38 * u, chin + 0.15 * HH], [tcx + 34 * u, chin + 0.75 * HH]], col, 0.09 * HH, 1.4 * u); };
export const OUT = {
  indarapatra: { id: 'indarapatra', o: { jacket: '#7a1f4a', pants: '#2a2a4a', boots: '#b07a52', hat: 'hair', hair: '#1d1414', skin: '#b07a52', buttons: '#f2c440', moustache: '#1d1414', build: 'stout' }, extra: sash('#f2c440'), head: putong('#7a1f4a'), seed: 5 },
  sulayman: { id: 'sulayman', o: { jacket: '#c2453c', pants: '#2a2a34', boots: '#b07a52', hat: 'hair', hair: '#1d1414', skin: '#b07a52', buttons: '#f2c440' }, extra: sash('#2f6a3a'), head: putong('#2f6a3a'), seed: 3 },
  v1: { id: 'v1', o: { jacket: '#e8d8b0', pants: '#8a5a34', boots: '#a8704a', hat: 'hair', hair: '#1d1414', skin: '#a8704a', buttons: '#c2453c' }, seed: 2 },
  v2: { id: 'v2', o: { jacket: '#c99067', pants: '#c2453c', boots: '#c99067', hat: 'hair', hair: '#1d1414', skin: '#c99067', dress: '#3fa0a8', buttons: '#f2c440' }, head: kerchief('#f2c440'), seed: 7 },
  v3: { id: 'v3', o: { jacket: '#6a9a4a', pants: '#3a3a44', boots: '#b8794f', hat: 'hair', hair: '#1d1414', skin: '#b8794f', buttons: '#f2c440' }, seed: 11 },
  v4: { id: 'v4', o: { jacket: '#c48a5e', pants: '#e8b040', boots: '#c48a5e', hat: 'hair', hair: '#2a1d16', skin: '#c48a5e', dress: '#d9704a', buttons: '#ffffff' }, head: kerchief('#7a5ac9'), seed: 13 },
};
export const VIL = ['v1', 'v2', 'v3', 'v4'];

export const ARM = { hang: [14, 45, 17, 86], up: [16, -28, 22, -82], point: [32, -2, 64, -14], hip: [28, 28, 6, 52], wave: [22, -20, 34, -66], cheer: [20, -30, 34, -80], shield: [20, 0, -2, -40], reach: [30, 20, 58, 30], hold: [30, 30, 58, 34], carry: [18, -30, 6, -84] };

const body = (g, s, sx, sy) => { const C = s.who; g.scale(sx, sy); if (s.flipX) { g.translate(600, 0); g.scale(-1, 1); }
  bodyFront(new Pen(g), C.o, { phase: s.phase || 0, expr: s.expr || 'neutral', mode: s.mode || 'stand', look: s.look || 0, blink: s.blink || 0, lift: 50, tilt: s.tilt || 0, headTilt: s.headTilt || 0, wave: s.wave, facing: s.facing || 0, seed: C.seed || 1,
    armL: s.armL, armR: s.armR, extra: C.extra, headExtra: (pp, h) => { if (C.head) C.head(pp, h); if (s.head) s.head(pp, h); } }); };
export const drawChar = (g, s) => { g.save(); body(g, s, g.canvas.width / 600, g.canvas.height / 1000); g.restore(); };
/** the giant lying on his side as a bridge: head on the left (west), feet on the right (east). canvas aspect 1000:600 */
export const drawLying = (g, s) => { g.save(); g.translate(0, g.canvas.height); g.rotate(-Math.PI / 2); g.save(); body(g, s, g.canvas.height / 600, g.canvas.width / 1000); g.restore();
  g.restore(); };

// ---------------- fx ----------------
export const glow = (g, rgb = '255,236,170', a = 0.8) => { const s = g.canvas.width, gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.4, `rgba(${rgb},${a * 0.45})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, s, s); };
export const drawText = (g, txt, { col = '#ffffff', font = 'bold 230px Georgia, serif', stroke = INK, lw = 22 } = {}) => {
  const w = g.canvas.width, h = g.canvas.height; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(txt, w / 2, h / 2, w * 0.94); g.fillStyle = col; g.fillText(txt, w / 2, h / 2, w * 0.94);
};
export const drawTag = (g, txt) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.fillStyle = '#c99a5e'; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.rect(30, 50, w - 60, h - 100); g.fill(); g.stroke();
  g.fillStyle = '#3a2216'; g.font = 'bold 170px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6, w - 120); g.restore(); };
/** a sack of salt (512) */
export const drawSack = (g, spill = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineWidth = 12; g.strokeStyle = INK; g.lineJoin = 'round';
  g.fillStyle = '#e9d6a8'; g.beginPath(); g.moveTo(130, 160); g.quadraticCurveTo(80, 330, 120, 450); g.lineTo(392, 450); g.quadraticCurveTo(432, 330, 382, 160); g.quadraticCurveTo(256, 120, 130, 160); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#c9a46a'; g.beginPath(); g.ellipse(256, 150, 80, 34, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(256, 140, 60 + spill * 40, 22 + spill * 20, 0, 0, 7); g.fill();
  g.fillStyle = '#3a2216'; g.font = 'bold 84px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ASIN', 256, 320, 260); g.restore(); };
/** the ant (512), side view facing right. state: walk | bite | smug; t phase */
export const drawAnt = (g, state = 'walk', t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineCap = 'round'; g.lineJoin = 'round';
  const body = '#2a1a1a', leg = Math.sin(t * Math.PI * 2) * 14, open = state === 'bite' ? 1 : 0;
  g.strokeStyle = body; g.lineWidth = 12; for (const [x, k] of [[200, 1], [250, -1], [300, 1]]) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x - 30 + k * leg, 360); g.lineTo(x - 40 + k * leg, 400); g.stroke(); g.beginPath(); g.moveTo(x, 300); g.lineTo(x + 25 - k * leg, 365); g.lineTo(x + 30 - k * leg, 400); g.stroke(); }
  g.fillStyle = body; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.ellipse(140, 290, 80, 60, -0.2, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(250, 300, 44, 34, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(345, 260, 56, 50, 0.2, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = body; g.lineWidth = 9; g.beginPath(); g.moveTo(350, 215); g.quadraticCurveTo(360, 150, 410, 140); g.stroke(); g.beginPath(); g.moveTo(330, 215); g.quadraticCurveTo(320, 150, 360, 120); g.stroke();
  g.strokeStyle = '#7a1e1e'; g.lineWidth = 10; g.beginPath(); g.moveTo(392, 270); g.lineTo(430 + open * 10, 250 - open * 20); g.stroke(); g.beginPath(); g.moveTo(392, 285); g.lineTo(430 + open * 10, 300 + open * 20); g.stroke();
  // big cartoon eye
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(362, 245, 20, 22, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(368, 248, 9, 0, 7); g.fill();
  if (state === 'smug' || state === 'bite') { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(342, 220); g.lineTo(382, 230); g.stroke(); }
  if (state === 'smug') { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(362, 241, 21, 10, 0, Math.PI, 2 * Math.PI); g.fill(); }
  g.restore(); };
export const drawWater = (g, drops = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#9fd4ff'; g.strokeStyle = INK; g.lineWidth = 8;
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + drops, r = 120 + 40 * (i % 2); g.beginPath(); g.ellipse(256 + Math.cos(a) * r, 256 + Math.sin(a) * r * 0.7, 26, 34, a, 0, 7); g.fill(); g.stroke(); } g.restore(); };

/** the pineapple (512): yellow fruit full of eyes, green crown. eyes: 0 closed..1 open; wink: right-most eyes closed; look: -1..1 */
export const drawPina = (g, eyes = 1, o = {}) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineJoin = 'round';
  const grow = o.grow ?? 1; g.translate(256, 470); g.scale(grow, grow); g.translate(-256, -470);
  g.fillStyle = '#3f8a3a'; g.strokeStyle = INK; g.lineWidth = 8;
  for (let i = -3; i <= 3; i++) { g.save(); g.translate(256, 190); g.rotate(i * 0.28); g.beginPath(); g.moveTo(-18, 10); g.quadraticCurveTo(-10, -90, 0, -150 + Math.abs(i) * 18); g.quadraticCurveTo(10, -90, 18, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#f2c440'; g.beginPath(); g.ellipse(256, 330, 120, 150, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.ellipse(256, 330, 116, 146, 0, 0, 7); g.clip(); g.strokeStyle = '#c9922a'; g.lineWidth = 5;
  for (let k = -8; k <= 8; k++) { g.beginPath(); g.moveTo(100 + k * 40, 160); g.lineTo(260 + k * 40, 500); g.stroke(); g.beginPath(); g.moveTo(412 - k * 40, 160); g.lineTo(252 - k * 40, 500); g.stroke(); }
  // eyes in the diamond cells
  for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) { const x = 176 + q * 54 + (r % 2) * 27, y = 225 + r * 52; if (Math.hypot((x - 256) / 112, (y - 330) / 142) > 0.86) continue;
    const wink = o.wink && x > 256; const op = wink ? 0 : eyes;
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 4;
    if (op > 0.15) { g.beginPath(); g.ellipse(x, y, 13, 13 * op, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + (o.look || 0) * 5, y + 1, 5.5 * Math.min(1, op + 0.2), 0, 7); g.fill(); }
    else { g.beginPath(); g.moveTo(x - 12, y); g.quadraticCurveTo(x, y + 8, x + 12, y); g.stroke(); } }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(256, 330, 120, 150, 0, 0, 7); g.stroke();
  g.restore(); };
/** a young plant (512): spiky leaves; t 0..1 */
export const drawSprout = (g, t = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#3f8a3a'; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round';
  for (let i = -4; i <= 4; i++) { g.save(); g.translate(256, 500); g.rotate(i * 0.3); g.scale(t, t); g.beginPath(); g.moveTo(-16, 0); g.quadraticCurveTo(-8, -200, 0, -300 + Math.abs(i) * 30); g.quadraticCurveTo(8, -200, 16, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore(); };
/** kitchen props (512) */
export const drawPot = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#4a4a52'; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.moveTo(110, 220); g.quadraticCurveTo(100, 430, 256, 440); g.quadraticCurveTo(412, 430, 402, 220); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#6a6a74'; g.beginPath(); g.ellipse(256, 220, 150, 34, 0, 0, 7); g.fill(); g.stroke();
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(256 + sx * 165, 250, 22, 14, 0, 0, 7); g.stroke(); } g.restore(); };
export const drawRice = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineWidth = 10; g.strokeStyle = INK;
  g.fillStyle = '#e9d6a8'; g.beginPath(); g.moveTo(140, 170); g.quadraticCurveTo(90, 340, 130, 460); g.lineTo(382, 460); g.quadraticCurveTo(422, 340, 372, 170); g.quadraticCurveTo(256, 130, 140, 170); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(256, 160, 100, 30, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#3a2216'; g.font = 'bold 80px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BIGAS', 256, 330, 260); g.restore(); };
export const drawLadle = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(140, 420); g.lineTo(330, 150); g.stroke(); g.strokeStyle = '#a8784a'; g.lineWidth = 22; g.beginPath(); g.moveTo(140, 420); g.lineTo(330, 150); g.stroke();
  g.fillStyle = '#a8784a'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(360, 115, 66, 48, -0.6, 0, 7); g.fill(); g.stroke(); g.restore(); };
export const drawTorch = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.strokeStyle = INK; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(256, 480); g.lineTo(256, 230); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 480); g.lineTo(256, 230); g.stroke();
  const fl = 1 + 0.12 * Math.sin(t * 9); g.fillStyle = '#f2a03a'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(256, 60 / fl); g.quadraticCurveTo(330, 170, 290, 240); g.lineTo(222, 240); g.quadraticCurveTo(182, 170, 256, 60 / fl); g.fill(); g.stroke();
  g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(256, 140); g.quadraticCurveTo(290, 200, 272, 236); g.lineTo(240, 236); g.quadraticCurveTo(222, 200, 256, 140); g.fill(); g.restore(); };

/** a bunch of bananas that looks like a hand (512). curl 0..1 bends the fingers; ripe 0..1 green to yellow */
export const drawBunch = (g, curl = 0.5, ripe = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineJoin = 'round'; g.lineCap = 'round';
  const col = ripe > 0.5 ? '#f2d040' : '#9ac04a', dk = ripe > 0.5 ? '#c99a2a' : '#6a8a3a';
  g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(256, 30); g.lineTo(256, 150); g.stroke(); g.strokeStyle = '#6a8a3a'; g.lineWidth = 22; g.stroke();
  g.fillStyle = '#7a9a3a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(256, 165, 74, 34, 0, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 5; i++) { const a = -0.75 + i * 0.375, len = 250 - Math.abs(i - 2) * 22, bend = 0.4 + curl * 0.9;
    const x0 = 256 + Math.sin(a) * 60, y0 = 180, ex = x0 + Math.sin(a) * len * 0.75 + (curl * 60) * Math.sign(a || 0.001) * -0.2, ey = y0 + len * (0.85 - 0.25 * curl);
    const cx = (x0 + ex) / 2 + 110 * bend * (i < 2 ? -1 : i > 2 ? 1 : 0.4), cy = (y0 + ey) / 2 + 40;
    g.strokeStyle = INK; g.lineWidth = 60; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
    g.strokeStyle = col; g.lineWidth = 47; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
    g.strokeStyle = dk; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 10, y0 + 6); g.quadraticCurveTo(cx + 10, cy, ex + 6, ey - 8); g.stroke();
    g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(ex, ey + 6, 10, 0, 7); g.fill(); }
  g.restore(); };
/** banana plant (canvas 512 x 1024): t growth 0..1, fruit 0..1 */
export const drawPlant = (g, t = 1, fruit = 0, curl = 0.5, ripe = 0) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 512, h / 1024);
  g.translate(256, 1010); g.scale(Math.max(0.01, t), Math.max(0.01, t)); g.translate(-256, -1010); g.lineJoin = 'round';
  g.fillStyle = '#8a9a4a'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(220, 1010); g.lineTo(234, 430); g.lineTo(278, 430); g.lineTo(292, 1010); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#6a7a3a'; g.lineWidth = 5; for (let y = 520; y < 1000; y += 90) { g.beginPath(); g.moveTo(226, y); g.lineTo(286, y + 20); g.stroke(); }
  const leaf = (ang, len) => { g.save(); g.translate(256, 440); g.rotate(ang); g.fillStyle = '#4f9a3a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -80, len, -10); g.quadraticCurveTo(len * 0.5, 60, 0, 0); g.fill(); g.stroke();
    g.strokeStyle = '#2f6a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -12, len, -10); g.stroke(); g.restore(); };
  leaf(-2.6, 240); leaf(-2.1, 260); leaf(-1.6, 240); leaf(-1.05, 260); leaf(-0.55, 240);
  if (fruit > 0.02) { const k = fruit * 0.6; g.save(); g.translate(256, 430); g.scale(k, k); g.translate(-256, -20); const c = document.createElement('canvas'); c.width = c.height = 512; drawBunch(c.getContext('2d'), curl, ripe); g.drawImage(c, 0, 0); g.restore(); }
  g.restore(); };
export const drawItak = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineJoin = 'round'; g.fillStyle = '#5a3a22'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.rect(120, 380, 120, 40); g.fill(); g.stroke();
  g.fillStyle = '#c9ccd0'; g.beginPath(); g.moveTo(240, 375); g.quadraticCurveTo(420, 330, 470, 380); g.quadraticCurveTo(420, 430, 240, 425); g.closePath(); g.fill(); g.stroke(); g.restore(); };
export const drawHeart = (g, col = '#ff5a8a') => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(256, 440); g.bezierCurveTo(60, 300, 80, 90, 256, 170); g.bezierCurveTo(432, 90, 452, 300, 256, 440); g.closePath(); g.fill(); g.stroke(); g.restore(); };
export const drawTear = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = '#9fd4ff'; g.strokeStyle = INK; g.lineWidth = 12; for (const [x, y] of [[180, 220], [330, 300]]) { g.beginPath(); g.moveTo(x, y - 90); g.quadraticCurveTo(x + 60, y + 10, x, y + 50); g.quadraticCurveTo(x - 60, y + 10, x, y - 90); g.fill(); g.stroke(); } g.restore(); };

/** the makahiya plant (512): fold 0 open … 1 closed leaflets; face 0..1 shows a shy little face (blush + closed smile) */
export const drawMakahiya = (g, fold = 0, face = 0, grow = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineJoin = 'round'; g.lineCap = 'round';
  g.translate(256, 500); g.scale(Math.max(0.01, grow), Math.max(0.01, grow)); g.translate(-256, -500);
  const fronds = [[-1.05, 230], [-0.55, 260], [-0.1, 270], [0.4, 255], [0.9, 235], [-0.8, 180], [0.65, 185]];
  for (const [ang, len] of fronds) { g.save(); g.translate(256, 490); g.rotate(ang * (1 - 0.25 * fold));
    g.strokeStyle = '#1e1a24'; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len); g.stroke(); g.strokeStyle = '#7a4a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len); g.stroke();
    for (let i = 0; i < 9; i++) { const y = -len * (0.25 + i * 0.085), L = 30 - i * 1.5; for (const sd of [-1, 1]) { g.save(); g.translate(0, y); g.rotate(sd * (1.25 - 1.15 * fold) - 0.15 * sd);
      g.fillStyle = fold > 0.6 ? '#4f8a3a' : '#5fae45'; g.strokeStyle = '#1e1a24'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -L / 2, 7, L / 2, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } }
    g.restore(); }
  for (const [x, y] of [[170, 300], [345, 290], [262, 230]]) { g.fillStyle = '#f08ac8'; g.strokeStyle = '#1e1a24'; g.lineWidth = 3; for (let k = 0; k < 14; k++) { const a = k * 0.45; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); g.strokeStyle = '#f08ac8'; g.lineWidth = 4; g.stroke(); } g.fillStyle = '#f4a8d8'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); }
  if (face > 0.02) { g.globalAlpha = face; g.fillStyle = 'rgba(240,110,140,0.85)'; for (const x of [222, 290]) { g.beginPath(); g.ellipse(x, 400, 16, 9, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#1e1a24'; g.lineWidth = 6; for (const x of [230, 282]) { g.beginPath(); g.arc(x, 380, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.beginPath(); g.arc(256, 400, 12, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.globalAlpha = 1; }
  g.restore(); };
/** a pointing hand/finger reaching in from the right (512) */
export const drawHand = (g, skin = '#c99067') => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.lineJoin = 'round'; g.lineCap = 'round';
  const limb = (pts, w) => { g.strokeStyle = '#1e1a24'; g.lineWidth = w + 14; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); g.strokeStyle = skin; g.lineWidth = w; g.stroke(); };
  limb([[530, 120], [360, 230]], 70);                       // forearm
  g.fillStyle = skin; g.strokeStyle = '#1e1a24'; g.lineWidth = 9; g.beginPath(); g.ellipse(320, 260, 68, 54, -0.6, 0, 7); g.fill(); g.stroke();   // palm
  for (const [x, y] of [[300, 315], [330, 320], [358, 312]]) { g.beginPath(); g.ellipse(x, y, 20, 26, -0.3, 0, 7); g.fill(); g.stroke(); }   // curled fingers
  limb([[340, 215], [300, 190]], 22);                       // thumb
  limb([[270, 285], [150, 370]], 26);                       // pointing index finger
  g.fillStyle = '#f4dcc8'; g.beginPath(); g.ellipse(158, 364, 9, 7, -0.6, 0, 7); g.fill(); g.restore(); };
export const drawBlush = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); g.fillStyle = 'rgba(240,90,110,0.75)'; for (const x of [150, 362]) { g.beginPath(); g.ellipse(x, 256, 70, 34, 0, 0, 7); g.fill(); } g.restore(); };

// ---------------- Mindanao legend fx ----------------
const outline = (g, w = 10) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };
/** Kurita: a many-legged beast (512) */
export const drawKurita = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g);
  for (let i = 0; i < 6; i++) { const x = 130 + i * 50, k = Math.sin(t * 6 + i) * 12; g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(x, 330); g.lineTo(x - 30 + k, 420); g.lineTo(x - 10 + k, 470); g.stroke(); g.strokeStyle = '#7a4a2a'; g.lineWidth = 14; g.stroke(); }
  g.fillStyle = '#8a5a34'; outline(g); g.beginPath(); g.ellipse(256, 300, 190, 95, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#a8784a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(130 + i * 62, 255, 30, 18, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#8a5a34'; g.beginPath(); g.ellipse(420, 260, 70, 60, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f2e6c0'; for (const [x, y, r] of [[450, 170, -0.4], [400, 175, 0.4]]) { g.beginPath(); g.moveTo(x - 12, y + 30); g.lineTo(x, y - 30); g.lineTo(x + 12, y + 30); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#ffe066'; g.beginPath(); g.ellipse(440, 250, 18, 16, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(446, 252, 7, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(450, 300); g.lineTo(462, 320); g.lineTo(474, 296); g.closePath(); g.fill(); g.stroke(); g.restore(); };
/** Tarabusaw: a hulking giant (512 x 768) */
export const drawTarabusaw = (g, mad = 1) => { const w = g.canvas.width; g.save(); g.scale(w / 512, w / 512); outline(g);
  g.fillStyle = '#6a7a5a'; for (const x of [190, 322]) { g.beginPath(); g.rect(x - 40, 520, 80, 220); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(256, 420, 170, 160, 0, 0, 7); g.fill(); g.stroke();
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(256 + sd * 150, 340); g.quadraticCurveTo(256 + sd * 240, 420, 256 + sd * 210, 560); g.lineWidth = 70; g.strokeStyle = INK; g.stroke(); g.lineWidth = 54; g.strokeStyle = '#6a7a5a'; g.stroke(); outline(g); g.fillStyle = '#6a7a5a'; g.beginPath(); g.arc(256 + sd * 210, 575, 48, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#5a3a2a'; g.beginPath(); g.rect(150, 470, 212, 70); g.fill(); g.stroke();
  g.fillStyle = '#6a7a5a'; g.beginPath(); g.ellipse(256, 200, 110, 100, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2a201a'; g.beginPath(); g.ellipse(256, 120, 110, 40, 0, Math.PI, 2 * Math.PI); g.fill();
  g.fillStyle = '#ffe066'; for (const x of [215, 297]) { g.beginPath(); g.ellipse(x, 190, 22, 18, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x, 192, 8, 0, 7); g.fill(); g.fillStyle = '#ffe066'; }
  g.lineWidth = 12; g.beginPath(); g.moveTo(190, 160 - 10 * mad); g.lineTo(240, 172); g.moveTo(322, 160 - 10 * mad); g.lineTo(272, 172); g.stroke();
  g.fillStyle = '#3a1a1a'; g.beginPath(); g.ellipse(256, 250, 50, 22, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; for (const x of [222, 290]) { g.beginPath(); g.moveTo(x - 10, 240); g.lineTo(x, 205); g.lineTo(x + 10, 240); g.closePath(); g.fill(); g.stroke(); }
  g.restore(); };
/** Pah: an enormous bird, wings spread (1024 x 512); flap 0..1 */
export const drawPah = (g, flap = 0) => { const w = g.canvas.width; g.save(); g.scale(w / 1024, w / 1024); outline(g, 12);
  const up = -60 * Math.sin(flap * Math.PI * 2);
  for (const sd of [-1, 1]) { g.fillStyle = '#4a2f6a'; g.beginPath(); g.moveTo(512, 250); g.quadraticCurveTo(512 + sd * 250, 100 + up, 512 + sd * 500, 120 + up * 1.4);
    for (let i = 0; i < 5; i++) g.lineTo(512 + sd * (470 - i * 70), 200 + up + i * 20 + (i % 2) * 30); g.quadraticCurveTo(512 + sd * 150, 330, 512, 300); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#6a4a8a'; g.beginPath(); g.ellipse(512, 280, 90, 120, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(512, 160, 60, 55, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f2a020'; g.beginPath(); g.moveTo(490, 180); g.lineTo(512, 240); g.lineTo(534, 180); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ff5a3a'; for (const x of [488, 536]) { g.beginPath(); g.ellipse(x, 150, 12, 10, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#4a2f6a'; g.beginPath(); g.moveTo(470, 390); g.lineTo(512, 470); g.lineTo(554, 390); g.closePath(); g.fill(); g.stroke(); g.restore(); };
/** the seven-headed bird (512) */
export const drawSevenHead = (g, t = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g);
  g.fillStyle = '#2f7a6a'; g.beginPath(); g.ellipse(256, 380, 150, 90, 0, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 7; i++) { const a = -1.25 + i * 0.42, sw = Math.sin(t * 4 + i) * 8; const x = 256 + Math.sin(a) * 190 + sw, y = 330 - Math.cos(a) * 200;
    g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(256, 330); g.quadraticCurveTo((256 + x) / 2 + sw, (330 + y) / 2 + 30, x, y); g.stroke(); g.strokeStyle = '#2f7a6a'; g.lineWidth = 22; g.stroke(); outline(g, 8);
    g.fillStyle = '#3f9a8a'; g.beginPath(); g.ellipse(x, y, 30, 26, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f2a020'; g.beginPath(); g.moveTo(x + 18, y - 4); g.lineTo(x + 48, y + 4); g.lineTo(x + 18, y + 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(x + 6, y - 6, 6, 0, 7); g.fill(); g.fillStyle = '#3f9a8a'; }
  g.restore(); };
/** kampilan sword with an optional glow (512) */
export const drawKampilan = (g, glowA = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512);
  if (glowA > 0) { const gr = g.createRadialGradient(256, 256, 0, 256, 256, 250); gr.addColorStop(0, `rgba(255,230,140,${0.8 * glowA})`); gr.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
  g.translate(256, 256); g.rotate(-0.8); outline(g, 9);
  g.fillStyle = '#d9dde2'; g.beginPath(); g.moveTo(-20, 60); g.lineTo(-24, -190); g.lineTo(10, -215); g.lineTo(30, -200); g.lineTo(20, 60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#c99a2a'; g.beginPath(); g.rect(-40, 60, 80, 18); g.fill(); g.stroke(); g.fillStyle = '#5a3a22'; g.beginPath(); g.rect(-14, 78, 28, 90); g.fill(); g.stroke();
  g.fillStyle = '#c99a2a'; g.beginPath(); g.moveTo(-14, 168); g.lineTo(-34, 200); g.lineTo(34, 200); g.lineTo(14, 168); g.closePath(); g.fill(); g.stroke(); g.restore(); };
/** a young plant in a pot; wilt 0..1 (512) */
export const drawSapling = (g, wilt = 0) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g, 8);
  g.fillStyle = '#a8603a'; g.beginPath(); g.moveTo(170, 360); g.lineTo(342, 360); g.lineTo(320, 480); g.lineTo(192, 480); g.closePath(); g.fill(); g.stroke();
  const col = wilt > 0.5 ? '#8a7a3a' : '#4f9a3a';
  g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 360); g.quadraticCurveTo(256 + 80 * wilt, 250, 256 + 150 * wilt, 170 + 160 * wilt); g.stroke(); g.strokeStyle = wilt > 0.5 ? '#7a6a3a' : '#3f7a2a'; g.lineWidth = 8; g.stroke();
  for (const [t, sd] of [[0.35, -1], [0.55, 1], [0.75, -1], [0.92, 1]]) { const x = 256 + 150 * wilt * t * t, y = 360 - (190 - 160 * wilt) * t; g.save(); g.translate(x, y); g.rotate(sd * (0.9 + 1.2 * wilt)); g.fillStyle = col; outline(g, 6); g.beginPath(); g.ellipse(0, -36, 18, 38, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  g.restore(); };
/** a clay jar pouring water (512) */
export const drawJar = (g, pour = 1) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g, 9);
  if (pour > 0) { g.strokeStyle = 'rgba(140,200,255,0.9)'; g.lineWidth = 26; g.beginPath(); g.moveTo(330, 200); g.quadraticCurveTo(380, 300, 370, 500); g.stroke(); }
  g.save(); g.translate(250, 200); g.rotate(1.0 * pour); g.fillStyle = '#a8603a'; outline(g, 9); g.beginPath(); g.ellipse(0, 0, 90, 100, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#8a4a2a'; g.beginPath(); g.rect(-30, -120, 60, 30); g.fill(); g.stroke(); g.restore(); g.restore(); };
/** cartoon bones (512) */
export const drawBones = (g) => { const s = g.canvas.width; g.save(); g.scale(s / 512, s / 512); outline(g, 8); g.fillStyle = '#f4f1ea';
  for (const [x, y, r] of [[200, 300, 0.3], [320, 320, -0.4], [256, 260, 1.4]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.rect(-70, -12, 140, 24); g.fill(); g.stroke(); for (const sx of [-70, 70]) for (const sy of [-14, 14]) { g.beginPath(); g.arc(sx, sy, 16, 0, 7); g.fill(); g.stroke(); } g.restore(); }
  g.restore(); };
