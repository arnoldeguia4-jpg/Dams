// "Isang Supot ng Binhi" cast (villagers in three groups + Dams) and close-up drawings (seed bag, pot, plate, sprout, sack, grains).
import { OUT, PROP, ARM, Pen, INK, collar, pocket, beltW, hem, placket, stripesP, floralP, messy, tie, lapels } from './castx.js';
import { SKINS } from './toonbase.js';
export { OUT, ARM };

const tx = (g, s, x, y, size, fill, o = {}) => { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let sz = size; g.font = `${sz}px ${o.ff || 'LG, Arial Black, Arial'}`;
  if (o.max) while (g.measureText(s).width > o.max && sz > 8) { sz -= 2; g.font = `${sz}px ${o.ff || 'LG, Arial Black, Arial'}`; }
  if (o.lw) { g.lineWidth = o.lw; g.strokeStyle = o.stroke || INK; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore(); };
const rr = (g, x, y, w, h, r, fill, stroke, lw) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };

// ---------------- clothes ----------------
const towel = (col = '#f4f0e6') => (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 30 * u, chin - 2 * u], [tcx - 8 * u, chin + 2 * u], [tcx - 14 * u, chin + 0.32 * HH], [tcx - 26 * u, chin + 0.3 * HH]], col, 2 * u); };
const checks = (a, b) => (p, c) => { const { tcx, torsoBot, HH, u, tp } = c; p.clip(tp, () => { for (let i = -6; i < 7; i++) p.band([[tcx + i * 12 * u, torsoBot - 0.3 * HH], [tcx + i * 12 * u, torsoBot]], i % 2 ? a : b, 5 * u, 0);
  for (let k = 0; k < 4; k++) p.band([[tcx - 80 * u, torsoBot - (0.05 + k * 0.07) * HH], [tcx + 80 * u, torsoBot - (0.05 + k * 0.07) * HH]], a, 4 * u, 0); }); };
const damsTop = (p, c) => { const { tcx, chin, HH, u } = c, g = p.g; p.ell(tcx, chin + 2 * u, 26 * u, 8 * u, '#e2a62a', 2.4 * u);
  for (const s of [-1, 1]) { p.stroke([[tcx + s * 7 * u, chin + 6 * u], [tcx + s * 8 * u, chin + 0.2 * HH]], 2 * u, '#f4f0e6'); p.dot(tcx + s * 8 * u, chin + 0.2 * HH, 2.4 * u, '#f4f0e6'); }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${24 * u}px LG, Arial Black`; g.lineJoin = 'round'; const y = chin + 0.34 * HH; g.lineWidth = 7 * u; g.strokeStyle = INK; g.strokeText('DAMS', tcx, y); g.fillStyle = '#ffd43a'; g.fillText('DAMS', tcx, y); g.restore();
  p.poly([[tcx - 22 * u, chin + 0.5 * HH], [tcx + 22 * u, chin + 0.5 * HH], [tcx + 18 * u, chin + 0.64 * HH], [tcx - 18 * u, chin + 0.64 * HH]], '#2a4f9a', 2 * u); };
const bertoTop = (p, c) => { towel('#f4f0e6')(p, c); checks('#c0303a', '#f4f0e6')(p, c); };
const lornaTop = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 14 * u, 5 * u, '#f4f0e6', 2 * u); placket(p, c, 3, '#f4f0e6'); hem(p, c, '#2f6a2a', 0.05); };
const barong = (p, c) => { const { tcx, chin, HH, u } = c; collar(p, c, '#f6f0dc', 12); placket(p, c, 4, '#f6f0dc');
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) p.ell(tcx + s * (14 + (i % 2) * 6) * u, chin + (0.08 + i * 0.07) * HH, 4 * u, 3 * u, null, 1.2 * u); };
const salakot = (col = '#d9b05a') => (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.62 * W, crown + 0.1 * HH], [cx, crown - 0.16 * HH], [cx + 0.62 * W, crown + 0.1 * HH]], col, 3 * u); p.dot(cx, crown - 0.16 * HH, 3 * u, '#8a6a2a'); };
const bandana = (col) => (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.08 * HH, 0.44 * W, 0.08 * HH, col, 3 * u, 180, 360); p.poly([[cx + 0.38 * W, crown + 0.06 * HH], [cx + 0.56 * W, crown], [cx + 0.5 * W, crown + 0.14 * HH]], col, 2 * u); };
const comb = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.07 * HH, 0.4 * W, 0.09 * HH, '#14101a', 3 * u, 180, 360); p.stroke([[cx - 0.1 * W, crown + 0.02 * HH], [cx + 0.2 * W, crown + 0.05 * HH]], 2 * u, '#4a4a52'); };
const watch = (p, h) => {}; // the gold watch is an fx puff in the story

const S0 = SKINS[0], S1 = SKINS[1], S2 = SKINS[2], S3 = SKINS[3];
Object.assign(OUT, {
  dams: { o: { jacket: '#3a6fd8', pants: '#2a2f3a', boots: '#f4f4f0', hat: 'hair', hair: '#1a1418', skin: S1 }, extra: damsTop, seed: 77 },
  berto: { o: { jacket: '#e8873a', pants: '#c0303a', boots: '#6a4a2a', hat: 'hair', hair: '#14101a', skin: S2, build: 'stout' }, extra: bertoTop, seed: 701 },
  lorna: { o: { jacket: '#5d9a3a', pants: '#2f6a2a', dress: '#5d9a3a', boots: '#6a4a2a', hat: 'hair', hair: '#2a1d16', longHair: 1.3, skin: S1 }, pattern: floralP('#e8f6d8', '#f2c440'), extra: lornaTop, head: salakot(), seed: 703 },
  don: { o: { jacket: '#f6f0dc', pants: '#2a2a34', boots: '#1a1a20', hat: 'hair', hair: '#3a3a42', skin: S0, moustache: '#3a3a42', build: 'stout' }, extra: barong, head: comb, seed: 705 },
});
/** villager v of group g (1 orange: eat now, 2 green: plant, 3 blue: Dams's group) */
const GCOL = { 1: ['#e8873a', '#f2a65a', '#d9702a', '#f4c07a'], 2: ['#5d9a3a', '#7ab04a', '#4a8a3a', '#8ac06a'], 3: ['#3a6fd8', '#5a8ae8', '#2a5fb0', '#7aa0e8'] };
export const villager = (g, v) => { const col = GCOL[g][v % 4], girl = v % 2 === 1;
  return { o: { jacket: col, pants: ['#2a2f3a', '#6a4a2a', '#3a5a8a'][v % 3], dress: girl ? col : undefined, boots: ['#6a4a2a', '#2a2220', '#f4f0e6'][v % 3], hat: 'hair', hair: ['#2a1d16', '#14101a', '#5a3b2a', '#3a2a22'][v % 4], longHair: girl ? 1.2 : 0, skin: SKINS[(v + g) % 4] },
    extra: g === 1 ? (v % 3 === 0 ? towel() : (p, c) => collar(p, c, '#f4f0e6', 12)) : g === 2 ? (p, c) => placket(p, c, 2, '#f4f0e6') : (p, c) => collar(p, c, '#f4f0e6', 12),
    pattern: v % 3 === 1 ? stripesP('rgba(255,255,255,0.35)', 0.12, 0.03) : undefined,
    head: g === 2 && v % 2 === 0 ? salakot('#c9a050') : g === 1 && v % 3 === 2 ? bandana('#c0303a') : girl ? undefined : messy, seed: 720 + g * 20 + v };
};

// ---------------- props held in the hand ----------------
Object.assign(PROP, {
  seedbag: (p, x, y, u) => { p.poly([[x - 14 * u, y - 2 * u], [x + 14 * u, y - 2 * u], [x + 18 * u, y + 30 * u], [x - 18 * u, y + 30 * u]], '#c9a46a', 2.4 * u); p.stroke([[x - 10 * u, y + 2 * u], [x + 10 * u, y + 2 * u]], 2 * u, '#8a6a3a'); p.dot(x, y, 5.5 * u); },
  sack: (p, x, y, u) => { p.poly([[x - 40 * u, y - 52 * u], [x + 40 * u, y - 52 * u], [x + 46 * u, y + 30 * u], [x - 46 * u, y + 30 * u]], '#ece2c4', 3 * u); p.ell(x, y - 52 * u, 40 * u, 8 * u, '#fbf6e6', 2 * u); p.band([[x - 44 * u, y - 6 * u], [x + 44 * u, y - 6 * u]], '#3a6fd8', 8 * u, 0); p.dot(x, y, 5.5 * u); },
  smallsack: (p, x, y, u) => { p.poly([[x - 24 * u, y], [x + 24 * u, y], [x + 28 * u, y + 50 * u], [x - 28 * u, y + 50 * u]], '#ece2c4', 2.6 * u); p.band([[x - 26 * u, y + 22 * u], [x + 26 * u, y + 22 * u]], '#5d9a3a', 6 * u, 0); p.dot(x, y, 5.5 * u); },
  sickle: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 2 * u, y - 14 * u]], '#6a4a2e', 4 * u, 1.2 * u, 'round'); p.g.save(); p.g.strokeStyle = INK; p.g.lineWidth = 6 * u; p.g.beginPath(); p.g.arc(x + 14 * u, y - 18 * u, 14 * u, Math.PI, Math.PI * 1.9); p.g.stroke(); p.g.strokeStyle = '#c8ccd0'; p.g.lineWidth = 3 * u; p.g.stroke(); p.g.restore(); p.dot(x, y, 5.5 * u); },
  seedling: (p, x, y, u) => { for (let i = -2; i <= 2; i++) p.stroke([[x + i * 3 * u, y], [x + i * 7 * u, y - 26 * u]], 2.4 * u, '#5ea04a'); p.dot(x, y, 5.5 * u); },
});

// ---------------- close-up drawings (fx cards) ----------------
/** the seed bag in an open hand: 800 x 800 */
export const drawBag = (g, glow = 0) => { const p = new Pen(g); g.save(); g.scale(g.canvas.width / 800, g.canvas.height / 800);
  if (glow > 0) { const gr = g.createRadialGradient(400, 380, 40, 400, 380, 360); gr.addColorStop(0, `rgba(255,240,170,${0.8 * glow})`); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 800, 800); }
  p.ell(400, 640, 250, 110, SKINS[1], 12); for (let i = 0; i < 4; i++) p.ell(210 + i * 120, 560, 46, 70, SKINS[1], 10);
  p.poly([[300, 230], [500, 230], [560, 600], [240, 600]], '#c9a46a', 12); p.poly([[290, 200], [510, 200], [500, 250], [300, 250]], '#b08a50', 10);
  p.stroke([[330, 228], [470, 228]], 10, '#6a4a2a'); for (let i = 0; i < 9; i++) p.ell(310 + (i * 47) % 200, 205 - (i % 3) * 14, 13, 8, '#f2c440', 4);
  for (let i = 0; i < 40; i++) { const x = 270 + ((i * 97) % 260), y = 290 + ((i * 53) % 280); g.fillStyle = 'rgba(120,80,40,0.35)'; g.fillRect(x, y, 14, 3); }
  tx(g, 'BINHI', 400, 430, 74, '#5a3a1a'); g.restore(); };
/** pot on a clay stove with steam (t animates), 800 x 800 */
export const drawPot = (g, t = 0) => { const p = new Pen(g); g.save(); g.scale(g.canvas.width / 800, g.canvas.height / 800);
  p.poly([[230, 520], [570, 520], [540, 760], [260, 760]], '#b8643a', 12); p.ell(400, 520, 170, 40, '#9a4a2a', 10); p.poly([[330, 620], [470, 620], [460, 720], [340, 720]], '#3a1a10', 8);
  for (let i = 0; i < 5; i++) { const h = 30 + 18 * Math.sin(t * 9 + i * 1.7); p.poly([[350 + i * 25, 715], [362 + i * 25, 715 - h], [374 + i * 25, 715]], i % 2 ? '#ffb030' : '#ff6a2a', 4); }
  p.poly([[230, 330], [570, 330], [550, 500], [250, 500]], '#9aa3a8', 12); p.ell(400, 330, 170, 34, '#d8dee2', 10); p.ell(400, 330, 140, 22, '#f6f0dc', 0);
  for (let i = 0; i < 18; i++) p.ell(290 + (i * 41) % 220, 325 + (i % 3) * 6, 12, 6, '#ffffff', 3);
  for (const s of [-1, 1]) p.ell(400 + s * 196, 370, 30, 14, '#6a6e72', 8);
  for (let k = 0; k < 3; k++) { const y = 260 - ((t * 120 + k * 70) % 210), x = 330 + k * 70 + 20 * Math.sin(t * 6 + k); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + 60); g.bezierCurveTo(x - 30, y + 30, x + 30, y + 10, x, y - 30); g.stroke(); }
  g.restore(); };
/** an empty plate and the empty folded bag, 800 x 800 */
export const drawPlate = (g) => { const p = new Pen(g); g.save(); g.scale(g.canvas.width / 800, g.canvas.height / 800);
  p.ell(400, 480, 300, 120, '#f4f4f0', 12); p.ell(400, 480, 220, 80, '#e8e8e2', 6); for (const [x, y] of [[360, 470], [440, 492], [410, 455]]) p.ell(x, y, 10, 6, '#f6f0dc', 3);
  p.band([[560, 300], [680, 260]], '#9aa3a8', 16, 6, 'round'); p.ell(540, 308, 30, 20, '#9aa3a8', 6);
  p.poly([[110, 200], [300, 180], [320, 260], [130, 290]], '#c9a46a', 10); p.stroke([[150, 230], [280, 215]], 6, '#8a6a3a'); g.restore(); };
/** a sprout coming out of the mud; k 0..1 grows it, 800 x 800 */
export const drawSprout = (g, k = 1) => { const p = new Pen(g); g.save(); g.scale(g.canvas.width / 800, g.canvas.height / 800);
  const gr = g.createLinearGradient(0, 0, 0, 800); gr.addColorStop(0, '#bfe4f2'); gr.addColorStop(0.55, '#e8f4f0'); gr.addColorStop(0.56, '#7a5a3a'); gr.addColorStop(1, '#4a321e'); rr(g, 0, 0, 800, 800, 60, null); g.save(); g.clip(); g.fillStyle = gr; g.fillRect(0, 0, 800, 800);
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(160,210,230,0.45)'; g.fillRect((i * 131) % 760, 470 + (i * 37) % 300, 60, 5); } g.restore();
  const h = 40 + 300 * k; for (let i = -2; i <= 2; i++) { const a = i * 0.28; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 30; g.beginPath(); g.moveTo(400 + i * 14, 470); g.quadraticCurveTo(400 + i * 30, 470 - h * 0.6, 400 + Math.sin(a) * h * 0.9, 470 - h * Math.cos(a)); g.stroke();
    g.strokeStyle = i % 2 ? '#79c04a' : '#5ea04a'; g.lineWidth = 18; g.stroke(); }
  p.ell(400, 474, 70, 16, '#5a3a22', 6); g.restore(); };
/** sack of rice with a share tag, 800 x 800 */
export const drawSack = (g, tag = 'PARTE') => { const p = new Pen(g); g.save(); g.scale(g.canvas.width / 800, g.canvas.height / 800);
  p.poly([[230, 180], [570, 180], [620, 700], [180, 700]], '#ece2c4', 14); p.poly([[250, 130], [550, 130], [570, 200], [230, 200]], '#e0d4b0', 10);
  for (let i = 0; i < 14; i++) p.ell(300 + (i * 37) % 200, 140 - (i % 3) * 10, 14, 8, '#fbf6e6', 4);
  p.band([[200, 430], [600, 430]], '#3a6fd8', 34, 8); tx(g, 'BIGAS', 400, 550, 110, '#2a4f9a');
  g.save(); g.translate(600, 260); g.rotate(0.25); rr(g, -90, -50, 180, 100, 18, '#ffd43a', INK, 10); tx(g, tag, 0, 4, 52, '#2a2030', { max: 150 }); g.restore();
  p.stroke([[560, 210], [600, 240]], 8); g.restore(); };
/** a hand choosing the golden grains, 800 x 800 */
export const drawGrains = (g, t = 0) => { const p = new Pen(g); g.save(); g.scale(g.canvas.width / 800, g.canvas.height / 800);
  p.ell(400, 560, 320, 140, '#b8864a', 12); p.ell(400, 540, 280, 110, '#c99a5a', 0);
  for (let i = 0; i < 60; i++) p.ell(160 + (i * 89) % 480, 480 + (i * 47) % 140, 16, 9, i % 4 ? '#e8d6a0' : '#d9c07a', 3);
  const gx = 400, gy = 360 - 40 * Math.sin(t * Math.PI); for (let i = 0; i < 5; i++) p.ell(gx - 40 + i * 20, gy + (i % 2) * 10, 18, 10, '#f2c440', 4);
  const gl = g.createRadialGradient(gx, gy, 10, gx, gy, 130); gl.addColorStop(0, 'rgba(255,230,120,0.7)'); gl.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = gl; g.fillRect(gx - 140, gy - 140, 280, 280);
  p.ell(gx + 40, gy - 90, 70, 60, SKINS[1], 10); p.ell(gx - 30, gy - 40, 22, 40, SKINS[1], 8); g.restore(); };
/** title card */
export const drawTitle = (g, a, b = '', col = '#ffd43a') => { const w = g.canvas.width, h = g.canvas.height; tx(g, a, w / 2, h * 0.38, h * 0.34, col, { lw: h * 0.06, max: w * 0.94 }); if (b) tx(g, b, w / 2, h * 0.78, h * 0.17, '#ffffff', { lw: h * 0.04, max: w * 0.9 }); };
export { drawIcon, drawSign } from './castx.js';
