// Cast for "Ang Pulong Bato": Pulong the fisherman, Maryam, her strict father, villagers, the island spirits, gold, storm fx.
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
const beardGrey = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.34 * W, crown + 0.8 * HH], [cx + 0.34 * W, crown + 0.8 * HH], [cx + 0.2 * W, crown + 1.02 * HH], [cx, crown + 1.08 * HH], [cx - 0.2 * W, crown + 1.02 * HH]], '#8a8480', 1.6 * u); };
export const OUT = {
  magayon: { id: 'magayon', o: { jacket: '#f4e2c8', pants: '#c99067', boots: '#c99067', hat: 'hair', hair: '#1d1414', skin: '#c99067', dress: '#c2453c', buttons: '#f2c440' }, head: flowerHair, extra: sash('#f2c440'), seed: 7 },
  panganoron: { id: 'panganoron', o: { jacket: '#3a5a8a', pants: '#2a2a34', boots: '#a8704a', hat: 'hair', hair: '#1d1414', skin: '#a8704a', buttons: '#f2c440' }, head: band('#e8e0c8'), extra: sash('#e8e0c8'), seed: 3 },
  pagtuga: { id: 'pagtuga', o: { jacket: '#5a2a2a', pants: '#2a2a34', boots: '#8a5a3a', hat: 'hair', hair: '#1d1414', skin: '#8a5a3a', buttons: '#f2c440', moustache: '#1d1414', build: 'stout' }, head: putong('#c2453c'), extra: sash('#f2c440'), seed: 9 },
  makusog: { id: 'makusog', o: { jacket: '#e8e0c8', pants: '#3a3a44', boots: '#9a6a48', hat: 'hair', hair: '#7a7470', skin: '#9a6a48', buttons: '#8a5a34', moustache: '#6a6460', build: 'stout' }, head: beardGrey, extra: sash('#2f6a3a'), seed: 5 },
  v1: { id: 'v1', o: { jacket: '#e8d8b0', pants: '#8a5a34', boots: '#a8704a', hat: 'hair', hair: '#1d1414', skin: '#a8704a', buttons: '#c2453c' }, seed: 2 },
  v2: { id: 'v2', o: { jacket: '#c99067', pants: '#c2453c', boots: '#c99067', hat: 'hair', hair: '#1d1414', skin: '#c99067', dress: '#3fa0a8', buttons: '#f2c440' }, head: kerchief('#f2c440'), seed: 9 },
  v3: { id: 'v3', o: { jacket: '#6a9a4a', pants: '#3a3a44', boots: '#b8794f', hat: 'hair', hair: '#1d1414', skin: '#b8794f', buttons: '#f2c440' }, seed: 11 },
  v4: { id: 'v4', o: { jacket: '#c48a5e', pants: '#e8b040', boots: '#c48a5e', hat: 'hair', hair: '#2a1d16', skin: '#c48a5e', dress: '#d9a441', buttons: '#ffffff' }, head: kerchief('#7a5ac9'), seed: 13 },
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
