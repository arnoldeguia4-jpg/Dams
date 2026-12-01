// "What Would You Be in Edo Japan?" (English Short): harsh-facts style split screen. Top: infographic cards on a sunburst. Bottom: Roger (LUGAR cast) ranting,
// mouth driven by the voice envelope, word-by-word captions (curses in red). All 2D canvas.
const C = document.getElementById('c'), g = C.getContext('2d');
const W = 1080, H = 1920, TOP = 960;
const FONT = '"Nunito Black", "Arial Black", sans-serif', INK = '#1e1a24';
await document.fonts.load('900 64px "Nunito Black"');
const DATA = await (await fetch('data.json')).json();
const ENV = DATA.env, CAPS = DATA.caps;
export const TOTAL = 1887;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const back = (t, s = 1.8) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const win = (f, a, b) => clamp((f - a) / (b - a));
const pop = (f, a, n = 8) => back(win(f, a, a + n));

// ---------------- drawing helpers ----------------
const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fillStroke = (fill, lw = 8, st = INK) => { g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.lineJoin = 'round'; g.stroke(); } };
const text = (t, x, y, size, col = '#ffffff', o = {}) => { g.save(); g.font = `900 ${size}px ${FONT}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const mw = o.max || 1000; if (o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(t, x + size * 0.04, y + size * 0.07, mw); }
  g.lineWidth = o.lw ?? size * 0.16; g.strokeStyle = o.stroke || INK; g.strokeText(t, x, y, mw); g.fillStyle = col; g.fillText(t, x, y, mw); g.restore(); };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; const f = (v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return '#' + [f(r), f(gg), f(b)].map((v) => v.toString(16).padStart(2, '0')).join(''); };
const sunburst = (col, f, y0, h) => { g.save(); g.beginPath(); g.rect(0, y0, W, h); g.clip(); g.fillStyle = col; g.fillRect(0, y0, W, h);
  const cx = W / 2, cy = y0 + h * 0.55, n = 22, rot = f * 0.004; g.fillStyle = shade(col, 0.1);
  for (let i = 0; i < n; i++) { const a = rot + (i / n) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 1600, a, a + Math.PI / n); g.closePath(); g.fill(); }
  const gr = g.createRadialGradient(cx, cy, 50, cx, cy, 900); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = gr; g.fillRect(0, y0, W, h); g.restore(); };
const stripes = (col, y0, h) => { g.save(); g.beginPath(); g.rect(0, y0, W, h); g.clip(); g.fillStyle = col; g.fillRect(0, y0, W, h); g.strokeStyle = shade(col, 0.07); g.lineWidth = 30;
  for (let x = -h; x < W + h; x += 80) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + h, y0 + h); g.stroke(); } g.restore(); };
const pill = (t, x, y, size, bg = '#e2453c', fg = '#ffffff') => { g.save(); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(t).width + size * 1.2, h = size * 1.55; rr(x - w / 2, y - h / 2, w, h, h / 2); fillStroke(bg, 7); g.restore(); text(t, x, y + 2, size, fg, { lw: 0, shadow: false }); };
const xMark = (x, y, s, a = 1) => { g.save(); g.globalAlpha = a; g.lineCap = 'round'; for (const [c, w] of [[INK, s * 0.34], ['#e2453c', s * 0.22]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - s / 2, y - s / 2); g.lineTo(x + s / 2, y + s / 2); g.moveTo(x + s / 2, y - s / 2); g.lineTo(x - s / 2, y + s / 2); g.stroke(); } g.restore(); };
const check = (x, y, s) => { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; for (const [c, w] of [[INK, s * 0.32], ['#36b85a', s * 0.2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - s / 2, y); g.lineTo(x - s / 8, y + s / 2.6); g.lineTo(x + s / 2, y - s / 2.4); g.stroke(); } g.restore(); };
const stamp = (t, x, y, size, col = '#e2453c', rot = -0.2, s = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(t).width + size * 0.8, h = size * 1.4;
  rr(-w / 2, -h / 2, w, h, 12); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 10; g.strokeStyle = col; g.stroke(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 4); g.restore(); };

// small flat figures for the four Edo classes. kind: samurai | farmer | artisan | merchant | ikaw | q
const FIG = { samurai: ['#2b3b7a', '#c9ccd0', '#22223a'], farmer: ['#6a9a4a', '#d9b46a', '#4a5a3a'], artisan: ['#3f7ad9', '#8a5a34', '#2a3a5a'], merchant: ['#8a5a34', '#f2c440', '#5a3a22'], ikaw: ['#3f7ad9', null, '#2a3a6a'], q: ['#22222a', null, '#22222a'] };
const fig = (kind, x, y, s = 1, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); const [shirt, acc, pants] = FIG[kind]; const skin = kind === 'q' ? '#22222a' : '#e0a878';
  rr(-22, 30, 18, 62, 8); fillStroke(pants, 5); rr(4, 30, 18, 62, 8); fillStroke(pants, 5);
  rr(-34, -40, 68, 80, 18); fillStroke(shirt, 5);
  if (kind !== 'q' && kind !== 'ikaw') { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -40); g.lineTo(6, 0); g.moveTo(14, -40); g.lineTo(-6, 0); g.stroke(); rr(-34, 0, 68, 10, 4); fillStroke(kind === 'samurai' ? '#c2453c' : '#e8dcc0', 3); }
  if (kind === 'samurai') { for (const [dy, len] of [[4, 92], [12, 70]]) { g.save(); g.translate(-30, dy); g.rotate(-0.35); rr(0, -5, len, 10, 4); fillStroke('#22222a', 3); rr(-20, -6, 22, 12, 4); fillStroke('#c2453c', 3); g.restore(); } }
  if (kind === 'artisan') { g.save(); g.translate(44, -6); g.rotate(0.3); rr(-5, -10, 10, 60, 4); fillStroke('#8a5a34', 3); rr(-20, -22, 40, 18, 4); fillStroke('#9aa4b0', 3); g.restore(); }
  if (kind === 'merchant') { rr(32, -16, 44, 40, 6); fillStroke('#a8692a', 3); g.fillStyle = INK; for (let i = 0; i < 3; i++) for (let k2 = 0; k2 < 3; k2++) { g.beginPath(); g.arc(40 + k2 * 14, -6 + i * 11, 3.5, 0, 7); g.fill(); } }
  g.beginPath(); g.arc(0, -72, 34, 0, 7); fillStroke(skin, 5);
  if (kind !== 'q') { g.fillStyle = INK; for (const ex of [-12, 12]) { g.beginPath(); g.arc(ex, -74, 4.5, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); if (kind === 'merchant' && !o.rich || o.sad) g.arc(0, -52, 9, 1.15 * Math.PI, 1.85 * Math.PI); else g.arc(0, -64, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else text('?', 0, -72, 44, '#f2c440', { lw: 6, shadow: false });
  if (kind === 'samurai') { g.beginPath(); g.arc(0, -86, 34, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = '#1a1414'; g.fill(); rr(-8, -128, 16, 26, 6); fillStroke('#1a1414', 3); }
  else if (kind === 'farmer') { g.beginPath(); g.moveTo(-60, -86); g.lineTo(0, -126); g.lineTo(60, -86); g.closePath(); fillStroke('#d9b46a', 4); }
  else if (kind === 'artisan') { g.beginPath(); g.arc(0, -84, 34, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = '#1a1414'; g.fill(); rr(-36, -98, 72, 12, 5); fillStroke('#f4f1ea', 3); }
  else if (kind === 'merchant') { g.beginPath(); g.arc(0, -84, 34, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = '#1a1414'; g.fill(); rr(-30, -116, 60, 20, 8); fillStroke('#5a3a22', 3); }
  else if (kind !== 'q') { g.beginPath(); g.arc(0, -84, 34, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = INK; g.fill(); }
  g.restore(); };
const podium = (x, y, s, hi, f, a) => { g.save(); g.translate(x, y); g.scale(s, s); const hs = [300, 230, 160, 90], ks = ['samurai', 'farmer', 'artisan', 'merchant'], NM = ['SAMURAI', 'FARMER', 'ARTISAN', 'MERCHANT'];
  for (let i = 0; i < 4; i++) { const bx = -340 + i * 170, h = hs[i], on = hi === i + 1; const up = ss(win(f, a + i * 4, a + i * 4 + 10));
    rr(bx, -h * up, 160, h * up + 4, 10); fillStroke(on ? '#f7c51e' : '#ece2cc', 7); if (up > 0.6) text(String(i + 1), bx + 80, -h * up + 52, 64, on ? INK : '#b8ad96', { lw: 0, shadow: false });
    if (up > 0.95) { fig(ks[i], bx + 80, -h - 96, 0.8, {}); text(NM[i], bx + 80, -h - 210, 30, on ? '#f7c51e' : '#ffffff', { lw: 7 }); } }
  g.restore(); };
const card = (x, y, w, h, title, sub) => { rr(x, y, w, h, 22); fillStroke('#ffffff', 9); rr(x, y, w, 64, 22); g.save(); g.clip(); g.fillStyle = '#3f7ad9'; g.fillRect(x, y, w, 64); g.restore(); text(title, x + w / 2, y + 34, 32, '#ffffff', { lw: 0, shadow: false }); };
const idCard = (x, y, s, name = 'PILIPINO', crossed = 0) => { g.save(); g.translate(x, y); g.scale(s, s); card(-220, -140, 440, 280, 'KATIBAYAN');
  rr(-190, -50, 120, 150, 14); fillStroke('#dfe6ee', 6); g.beginPath(); g.arc(-130, 0, 28, 0, 7); fillStroke('#9aa4b0', 5); rr(-170, 34, 80, 50, 22); fillStroke('#9aa4b0', 5);
  text('PANGALAN', 70, -30, 22, '#9aa4b0', { lw: 0, shadow: false }); text(name, 70, 22, 58, INK, { lw: 0, shadow: false, max: 260 }); rr(-40, 70, 220, 12, 6); g.fillStyle = '#dfe6ee'; g.fill();
  g.restore(); if (crossed > 0) xMark(x, y, 260 * s * crossed); };
const chest = (x, y, s, open = 0, label = 'SAGOT', inside = null) => { g.save(); g.translate(x, y); g.scale(s, s);
  if (open > 0 && inside) { g.save(); g.globalAlpha = open; const gr = g.createRadialGradient(0, -80, 10, 0, -80, 260); gr.addColorStop(0, 'rgba(255,230,120,0.9)'); gr.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = gr; g.fillRect(-300, -360, 600, 400); g.restore(); text(inside, 0, -120 - 60 * open, 74, '#f7c51e', { lw: 13 }); }
  rr(-150, -60, 300, 160, 18); fillStroke('#a8692a', 8); g.save(); g.translate(0, -60); g.rotate(-1.1 * open); g.beginPath(); g.moveTo(-150, 0); g.quadraticCurveTo(0, -120, 150, 0); g.closePath(); fillStroke('#8a5220', 8); g.restore();
  rr(-150, 10, 300, 22, 6); fillStroke('#e2b23a', 5); if (open < 0.3) { rr(-26, -22, 52, 62, 10); fillStroke('#e2b23a', 6); g.beginPath(); g.arc(0, -22, 18, Math.PI, 0); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
  rr(-90, 50, 180, 44, 10); fillStroke('#f4ecd8', 4); text(label, 0, 73, 28, INK, { lw: 0, shadow: false }); g.restore(); };
const notebook = (x, y, s, rot = 0, t1 = 'DEBT', t2 = 'LIST') => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(-90, -120, 180, 240, 14); fillStroke('#c2453c', 7); rr(-90, -120, 26, 240, 10); fillStroke('#8a2a2a', 5);
  rr(-52, -70, 128, 84, 8); fillStroke('#f4ecd8', 4); text(t1, 12, -46, 22, INK, { lw: 0, shadow: false, max: 118 }); text(t2, 12, -14, 22, '#c2453c', { lw: 0, shadow: false, max: 118 }); g.restore(); };
const house = (x, y, s, big = false) => { g.save(); g.translate(x, y); g.scale(s, s); for (const px of [-70, 70]) { rr(px - 8, 0, 16, 70, 4); fillStroke('#6a4428', 5); }
  rr(-110, -110, 220, 120, 10); fillStroke('#c9a46a', 7); g.beginPath(); g.moveTo(-150, -100); g.lineTo(0, -230); g.lineTo(150, -100); g.closePath(); fillStroke('#8a6a3a', 7); rr(-26, -80, 52, 90, 6); fillStroke('#6a4428', 5);
  if (big) { rr(-200, -60, 70, 70, 6); fillStroke('#c9a46a', 5); } g.restore(); };
const boat = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-200, 0); g.quadraticCurveTo(0, 90, 200, 0); g.closePath(); fillStroke('#8a5a34', 8); rr(-10, -180, 14, 180, 4); fillStroke('#6a4428', 5);
  g.beginPath(); g.moveTo(4, -170); g.lineTo(150, -40); g.lineTo(4, -40); g.closePath(); fillStroke('#e8dcc0', 6); g.strokeStyle = '#3f8fc4'; g.lineWidth = 10; g.beginPath(); for (let i = -260; i <= 260; i += 40) g.lineTo(i, 70 + 10 * Math.sin(i * 0.05)); g.stroke(); g.restore(); };
const carabao = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); for (const px of [-70, -30, 40, 80]) { rr(px - 12, 20, 24, 70, 8); fillStroke('#4a4a52', 5); } g.beginPath(); g.ellipse(0, 0, 130, 70, 0, 0, 7); fillStroke('#5a5a64', 7);
  g.beginPath(); g.ellipse(140, -20, 52, 44, 0, 0, 7); fillStroke('#5a5a64', 7); g.lineWidth = 14; g.strokeStyle = INK; g.beginPath(); g.arc(140, -40, 70, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#e8dcc0'; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(150, -26, 6, 0, 7); g.fill(); g.restore(); };
const tagPrice = (x, y, s, t) => { g.save(); g.translate(x, y); g.rotate(0.2); g.scale(s, s); g.beginPath(); g.moveTo(-90, -40); g.lineTo(60, -40); g.lineTo(100, 0); g.lineTo(60, 40); g.lineTo(-90, 40); g.closePath(); fillStroke('#f7c51e', 6); text(t, -10, 2, 34, INK, { lw: 0, shadow: false, max: 150 }); g.restore(); };
const calendar = (x, y, s, big, small) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-110, -110, 220, 230, 18); fillStroke('#ffffff', 7); rr(-110, -110, 220, 58, 18); g.save(); g.clip(); g.fillStyle = '#e2453c'; g.fillRect(-110, -110, 220, 58); g.restore();
  text(small, 0, -80, 24, '#ffffff', { lw: 0, shadow: false, max: 200 }); text(big, 0, 20, 84, INK, { lw: 0, shadow: false, max: 190 }); g.restore(); };
const bubble = (x, y, s, t, col = '#ffffff') => { g.save(); g.translate(x, y); g.scale(s, s); g.font = `900 44px ${FONT}`; const w = Math.max(160, g.measureText(t).width + 60); rr(-w / 2, -50, w, 100, 40); fillStroke(col, 7); g.beginPath(); g.moveTo(-30, 46); g.lineTo(-56, 90); g.lineTo(4, 48); fillStroke(col, 0); g.restore(); text(t, x, y + 2, 44 * s, INK, { lw: 0, shadow: false }); };
const options = (x, y, f, starts, hi = -1) => { const L = ['A', 'B', 'C', 'D'], N = ['SAMURAI', 'FARMER', 'ARTISAN', 'MERCHANT'], col = ['#e2453c', '#2f6fd6', '#e2a82a', '#36b85a'];
  for (let i = 0; i < 4; i++) { const s = pop(f, starts[i]); if (f < starts[i]) continue; const yy = y + i * 118; g.save(); g.translate(x, yy); g.scale(s, s);
    rr(-300, -44, 600, 88, 18); fillStroke(hi === i ? '#f7c51e' : '#ffffff', 8); g.beginPath(); g.arc(-246, 0, 30, 0, 7); fillStroke(col[i], 5); g.restore();
    text(L[i], x - 246 * s, yy + 2, 34 * s, '#ffffff', { lw: 5, shadow: false }); text(N[i], x - 40, yy + 2, 44 * s, INK, { lw: 0, shadow: false, align: 'left' }); } };

// ---------------- the card timeline (top half) ----------------
const K = (a, col, title, draw, o = {}) => ({ a, col, title, draw, ...o });
const katana = (x, y, s, rot = -0.6) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(-200, -10, 300, 20, 8); fillStroke('#d9dde2', 6); rr(100, -16, 16, 32, 4); fillStroke('#c9a05a', 5); rr(116, -11, 110, 22, 8); fillStroke('#22222a', 6); g.restore(); };
const riceBag = (x, y, s, t = 'RICE') => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-90, -90); g.quadraticCurveTo(-130, 40, -90, 110); g.lineTo(90, 110); g.quadraticCurveTo(130, 40, 90, -90); g.quadraticCurveTo(0, -120, -90, -90); fillStroke('#e8d8a8', 8); rr(-60, -112, 120, 30, 10); fillStroke('#c9a46a', 5); g.restore(); text(t, x, y + 20 * s, 44 * s, INK, { lw: 0, shadow: false }); };
const onion = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, -120); g.quadraticCurveTo(110, -10, 70, 80); g.quadraticCurveTo(0, 120, -70, 80); g.quadraticCurveTo(-110, -10, 0, -120); fillStroke('#c98ab8', 8); g.strokeStyle = '#a8689a'; g.lineWidth = 5; for (const k2 of [-30, 0, 30]) { g.beginPath(); g.moveTo(0, -110); g.quadraticCurveTo(k2 * 2, 0, k2, 90); g.stroke(); } g.restore(); };
const castle = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-180, 40, 360, 120, 8); fillStroke('#9aa4b0', 7); for (const [w, yy] of [[300, -10], [230, -120], [160, -220]]) { rr(-w / 2 + 20, yy, w - 40, 90, 6); fillStroke('#f4f1ea', 6); g.beginPath(); g.moveTo(-w / 2, yy + 10); g.quadraticCurveTo(0, yy - 50, w / 2, yy + 10); g.closePath(); fillStroke('#3a4a6a', 6); } g.restore(); };
const shelf = (x, y, s, fall) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-200, -200, 30, 360, 6); fillStroke('#c9a46a', 6); g.save(); g.translate(-170, -60); g.rotate(fall * 0.9); rr(0, -12, 330, 24, 6); fillStroke('#8a5a34', 6); for (let i = 0; i < 3; i++) { rr(30 + i * 90, -80 - (i % 2) * 20, 60, 68 + (i % 2) * 20, 6); fillStroke(['#e2453c', '#3f7ad9', '#36b85a'][i], 5); } g.restore(); g.restore(); };
const phoneShop = (x, y, s, f, a) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-170, -300, 340, 600, 40); fillStroke('#22222a', 8); rr(-150, -260, 300, 520, 20); fillStroke('#f4f6fb', 0); rr(-120, -220, 240, 200, 16); fillStroke('#ffd8a8', 5); g.restore();
  text('🛒', x, y - 120 * s, 120 * s, '#ffffff', { lw: 0, shadow: false }); pill('BUY NOW', x, y + 70 * s, 34 * s, '#e2453c'); if (f >= a + 20) stamp('SOLD!', x + 60, y + 190 * s, 50, '#36b85a', -0.2, pop(f, a + 20)); };
const scroll = (x, y, s, l1, l2) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-220, -150, 440, 300, 10); fillStroke('#f4ecd8', 7); for (const sy of [-150, 150]) { rr(-240, sy - 18, 480, 36, 18); fillStroke('#8a5a34', 6); } g.restore(); text(l1, x, y - 40 * s, 40 * s, INK, { lw: 0, shadow: false, max: 400 * s }); text(l2, x, y + 30 * s, 52 * s, '#c2453c', { lw: 0, shadow: false, max: 400 * s }); };
const coins = (x, y, s, n = 6) => { for (let i = 0; i < n; i++) { g.save(); g.translate(x + (i % 3 - 1) * 60 * s, y - Math.floor(i / 3) * 34 * s); g.scale(s, s); g.beginPath(); g.ellipse(0, 0, 50, 22, 0, 0, 7); fillStroke('#f2c440', 6); g.restore(); } };
const CARDS = [
  K(0, '#d93a3a', null, (f, a) => { const s = pop(f, a, 10); g.save(); g.translate(540, 520); g.rotate(-0.06); g.scale(s, s); text('HEY,', 0, -100, 190, '#ffffff', { lw: 26 }); text('DUMBASS!', 0, 110, 170, '#e2453c', { lw: 28, stroke: '#ffffff' }); g.restore(); }, { noHead: true }),
  K(46, '#2f6fd6', 'A SAMURAI? YOU?!', (f, a) => { katana(540, 560, 1.6 * pop(f, a), -0.5); katana(540, 560, 1.6 * pop(f, a + 4), 0.5 + Math.PI); if (f >= 123) fig('ikaw', 540, 800, 1.1 * pop(f, 123), { sad: true }); }),
  K(152, '#e2802a', 'EDO JAPAN', (f, a) => { castle(540, 650, 1.1 * pop(f, a)); if (f >= 190) pill('1603 – 1868', 540, 330, 48, '#22222a', '#f7c51e'); }),
  K(225, '#7a4ad0', 'FOUR CLASSES', (f, a) => { const s = pop(f, a); g.save(); g.translate(540, 470); g.scale(s, s); rr(-110, -110, 220, 220, 24); fillStroke('#ffffff', 9); text('4', 0, 8, 170, INK, { lw: 0, shadow: false }); g.restore(); for (let i = 0; i < 4; i++) if (f >= 256 + i * 6) fig('q', 270 + i * 180, 820, 0.85 * pop(f, 256 + i * 6)); }),
  K(284, '#36a85a', 'GUESS!', (f, a) => { options(560, 330, f, [308, 331, 356, 380]); const t = clamp((f - 300) / 110); if (f > 300) { g.beginPath(); g.arc(540, 870, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - t)); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.stroke(); text(String(Math.max(0, Math.ceil(4 * (1 - t)))), 540, 872, 50, '#ffffff', { lw: 8 }); } }),
  K(406, '#e2b23a', 'SAMURAI!', (f, a) => { pill('NUMBER ONE', 540, 175, 40); podium(540, 900, 1.0, 1, f, a - 20); }, { hl: 0, titleY: 260 }),
  K(468, '#2b3b7a', 'TWO SWORDS', (f, a) => { fig('samurai', 330, 780, 2.0 * pop(f, a)); if (f >= 495) riceBag(780, 560, 1.1 * pop(f, 495), 'RICE'); if (f >= 495) pill('PAID IN RICE', 780, 760, 36, '#36a85a'); if (f >= 523) stamp('< 1 IN 10 PEOPLE', 540, 890, 48, '#c2453c', -0.06, pop(f, 523)); }, { hl: 0 }),
  K(576, '#4a3a7a', 'YOU?', (f, a) => { onion(540, 600, 1.6 * pop(f, 628)); if (f >= 596) katana(700, 420, 0.9, 2.4); if (f >= 648) stamp('IDIOT', 540, 870, 70, '#c2453c', -0.1, pop(f, 648)); }, { hl: 0 }),
  K(673, '#2aa89a', 'FARMERS!', (f, a) => { pill('NUMBER TWO', 540, 175, 40); podium(540, 900, 1.0, 2, f, a - 20); }, { hl: 1, titleY: 260 }),
  K(730, '#6a9a3a', 'THEY GREW THE RICE', (f, a) => { fig('farmer', 300, 780, 1.8 * pop(f, a)); riceBag(740, 560, 1.0 * pop(f, a + 6), 'RICE');
    if (f >= 792) { g.save(); g.translate(740, 560); g.scale(pop(f, 792), pop(f, 792)); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 150, -Math.PI / 2, Math.PI / 2); g.closePath(); fillStroke('rgba(226,69,60,0.85)', 6); g.restore(); pill('½ TO THE LORD', 740, 790, 38, '#c2453c'); }
    if (f >= 860) stamp('TAX!', 540, 380, 80, '#c2453c', -0.15, pop(f, 860)); }, { hl: 1 }),
  K(907, '#36a85a', 'ARTISANS!', (f, a) => { pill('NUMBER THREE', 540, 175, 40); podium(540, 900, 1.0, 3, f, a - 20); }, { hl: 2, titleY: 260 }),
  K(966, '#e2802a', 'THEY MADE STUFF', (f, a) => { katana(250, 600, 0.9 * pop(f, a), -0.9); if (f >= 993) { g.save(); g.translate(540, 600); g.scale(pop(f, 993), pop(f, 993)); rr(-20, -150, 40, 300, 10); fillStroke('#8a5a34', 6); rr(-90, -170, 180, 70, 10); fillStroke('#9aa4b0', 6); g.restore(); }
    if (f >= 1017) { g.save(); g.translate(830, 620); g.scale(pop(f, 1017), pop(f, 1017)); g.beginPath(); g.moveTo(-70, -110); g.quadraticCurveTo(-150, 40, -60, 110); g.lineTo(60, 110); g.quadraticCurveTo(150, 40, 70, -110); g.closePath(); fillStroke('#a8603a', 7); g.restore(); }
    [['SWORDS', 250, 966], ['WOOD', 540, 993], ['POTS', 830, 1017]].forEach(([t, x, s0]) => { if (f >= s0) pill(t, x, 860, 36, '#2b4c9a'); }); }, { hl: 2 }),
  K(1042, '#4a3a7a', 'YOU?', (f, a) => { shelf(560, 620, 1.3, ss(win(f, 1075, 1095))); if (f >= 1108) stamp('USELESS', 540, 880, 70, '#c2453c', -0.1, pop(f, 1108)); }, { hl: 2 }),
  K(1141, '#8a1a1a', 'AND THE WORST…', (f, a) => { const s = pop(f, a); g.save(); g.translate(540, 600); g.scale(s, s); g.beginPath(); g.moveTo(0, -200); g.lineTo(220, 170); g.lineTo(-220, 170); g.closePath(); fillStroke('#f7c51e', 14); g.restore(); text('!', 540, 640, 230 * s, INK, { lw: 0, shadow: false }); }, { hl: 3 }),
  K(1175, '#36a85a', 'MERCHANT!', (f, a) => { pill('NUMBER FOUR', 540, 175, 40); podium(540, 900, 1.0, 4, f, a - 30); if (f >= 1229) text("THAT'S YOU ↓", 840 - 10 * Math.sin(f * 0.4), 460, 46, '#f7c51e', { lw: 10 }); }, { hl: 3, titleY: 260 }),
  K(1268, '#2f6fd6', 'YOU SELL STUFF ONLINE!', (f, a) => phoneShop(540, 620, 0.95 * pop(f, a), f, a), { hl: 3 }),
  K(1320, '#8a5a34', 'CONFUCIAN SCHOLARS:', (f, a) => { scroll(540, 520, 1.1 * pop(f, a), 'MERCHANTS', 'MAKE NOTHING!'); if (f >= 1398) pill('ON PAPER…', 540, 790, 44, '#22222a', '#f7c51e'); if (f >= 1425) stamp('THE BOTTOM', 540, 890, 54, '#c2453c', -0.06, pop(f, 1425)); }, { hl: 3 }),
  K(1459, '#d94a8a', 'BUT…', (f, a) => { if (f >= 1472) { const s = pop(f, 1472); g.save(); g.translate(540, 560); g.rotate(-0.08); g.scale(s, s); text('PLOT', 0, -90, 170, '#ffffff', { lw: 24 }); text('TWIST!', 0, 100, 190, '#f7c51e', { lw: 26 }); g.restore(); } }, { hl: 3 }),
  K(1502, '#e2b23a', 'MERCHANTS GOT RICH', (f, a) => { fig('merchant', 300, 780, 1.7 * pop(f, a), { rich: true }); coins(300, 900, 0.9, 6); if (f >= 1538) { fig('samurai', 780, 780, 1.7 * pop(f, 1538), { sad: true }); g.save(); g.lineWidth = 16; g.strokeStyle = INK; g.beginPath(); g.moveTo(420, 520); g.lineTo(650, 520); g.stroke(); g.lineWidth = 9; g.strokeStyle = '#f7c51e'; g.stroke(); g.restore(); pill('LOAN', 540, 450, 40, '#c2453c'); } }, { hl: 3 }),
  K(1603, '#c2453c', 'WHO HELD THE DEBT LIST?', (f, a) => { fig('merchant', 330, 800, 1.6, { rich: true }); notebook(640, 600, 1.7 * pop(f, a), -0.1); if (f >= 1658) stamp('HOLY SH*T!', 540, 880, 70, '#22222a', -0.08, pop(f, 1658)); }, { hl: 3 }),
  K(1698, '#36a85a', 'WHAT WOULD YOU BE?', (f, a) => options(560, 360, f, [1744, 1760, 1775, 1792])),
  K(1815, '#d94a8a', 'COMMENT!', (f, a) => { rr(140, 440, 800, 140, 30); fillStroke('#ffffff', 9); g.beginPath(); g.arc(220, 510, 40, 0, 7); fillStroke('#9aa4b0', 5); const t = 'D, OBVIOUSLY'.slice(0, clamp(Math.floor((f - a) / 3), 0, 12)); text(t + ((f >> 3) % 2 ? '|' : ''), 290, 512, 54, INK, { lw: 0, shadow: false, align: 'left' }); pill('A, B, C OR D?', 540, 740, 44, '#22222a', '#f7c51e'); if (f >= 1850) { const s = pop(f, 1850); g.save(); g.translate(540, 880); g.scale(s, s); pill('+ FOLLOW', 0, 0, 52, '#e2453c'); g.restore(); } }),
];
const cardAt = (f) => { let c = CARDS[0]; for (const k of CARDS) if (f >= k.a) c = k; return c; };

// ---------------- Roger (bottom half) ----------------
const capAt = (f) => CAPS.find((c) => f >= c.a && f < c.b + 1);
const lastCap = (f) => { let c = null; for (const k of CAPS) if (k.a <= f) c = k; return c; };
const MOODS = [[0, 'shout'], [46, 'smirk'], [152, 'talk'], [284, 'shout'], [308, 'talk'], [406, 'shout'], [468, 'talk'], [576, 'smirk'], [648, 'shout'], [673, 'shout'], [730, 'talk'], [792, 'angry'], [907, 'shout'], [966, 'talk'],
  [1042, 'smirk'], [1141, 'whisper'], [1175, 'shout'], [1229, 'laugh'], [1268, 'smirk'], [1320, 'talk'], [1459, 'smirk'], [1502, 'angry'], [1603, 'smirk'], [1658, 'shout'], [1698, 'talk'], [1815, 'shout'], [1850, 'laugh']];
const moodAt = (f) => { let m = 'talk'; for (const [a, k] of MOODS) if (f >= a) m = k; return m; };
const roger = (f, cx, base, sc) => {
  const env = ENV[f] || 0, mood = moodAt(f), c = capAt(f), curse = c && c.red;
  const m = curse ? 'shout' : mood, open = clamp(env * 1.3) * (m === 'whisper' ? 0.4 : 1);
  const lc = lastCap(f), hit = lc ? Math.exp(-(f - lc.a) / 5) : 0;
  g.save(); g.translate(cx, base); g.scale(sc * (1 + 0.025 * hit), sc * (1 - 0.02 * hit)); g.rotate(0.02 * Math.sin(f * 0.13));
  const skin = '#b8794f';
  // legs + shorts + shoes
  for (const sx of [-1, 1]) { rr(sx * 52 - 30, -250, 60, 200, 22); fillStroke(skin, 8); rr(sx * 52 - 48, -60, 96, 60, 26); fillStroke('#f4f1ea', 8); }
  rr(-120, -420, 240, 190, 30); fillStroke('#1e2440', 8);
  // torso: striped tee
  g.save(); rr(-150, -720, 300, 320, 46); g.clip(); g.fillStyle = '#dcdcd8'; g.fillRect(-160, -730, 320, 340); g.fillStyle = '#6a6a70'; for (let y = -700; y < -390; y += 52) g.fillRect(-160, y, 320, 24); g.restore(); rr(-150, -720, 300, 320, 46); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  // left arm (screen left) holds the notebook; right arm points up and wags
  const wag = 0.12 * Math.sin(f * 0.5) * (m === 'shout' ? 1.6 : 1);
  g.save(); g.translate(-150, -680); g.rotate(0.35); rr(-40, 0, 80, 120, 34); fillStroke('#dcdcd8', 8); rr(-34, 100, 68, 150, 30); fillStroke(skin, 8); g.restore();
  notebook(-205, -470, 0.78, -0.18);
  g.save(); g.translate(150, -690); g.rotate(-2.55 + wag); rr(-40, 0, 80, 120, 34); fillStroke('#dcdcd8', 8); rr(-34, 100, 68, 150, 30); fillStroke(skin, 8);
  g.beginPath(); g.ellipse(0, 270, 46, 42, 0, 0, 7); fillStroke(skin, 8); rr(-14, 290, 28, 80, 14); fillStroke(skin, 7); g.restore();
  // head (blocky, rounded)
  const hy = -1010, red = m === 'shout' ? 0.35 : m === 'angry' ? 0.15 : 0;
  g.save(); g.translate(0, hy); g.rotate((m === 'shout' ? -0.05 : 0.03) * Math.sin(f * 0.21));
  rr(-180, -150, 360, 330, 70); fillStroke(skin, 10);
  if (red) { g.save(); rr(-180, -150, 360, 330, 70); g.clip(); g.fillStyle = `rgba(220,40,40,${red * 0.45})`; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 115, 95, 55, 30, 0, 0, 7); g.fill(); } g.restore(); }
  // hair: flat black slab + chunky tufts
  rr(-190, -190, 380, 110, 40); fillStroke('#1a1414', 10); for (let i = 0; i < 5; i++) { rr(-180 + i * 72, -220, 70, 60, 22); fillStroke('#1a1414', 8); }
  // brows
  const bA = { shout: 0.45, angry: 0.35, talk: 0.22, smirk: 0.1, laugh: -0.1, smile: -0.12, whisper: 0.15 }[m] ?? 0.2;
  for (const sx of [-1, 1]) { g.save(); g.translate(sx * 80, m === 'laugh' || m === 'smile' ? -40 : -16 + 10 * Math.max(0, bA)); g.rotate(-sx * bA); rr(-60, -20, 120, 40, 16); fillStroke('#1a1414', 0); g.restore(); }
  if (m === 'smirk') { g.save(); g.translate(80, -58); g.rotate(0.25); rr(-55, -15, 110, 30, 14); fillStroke('#1a1414', 0); g.restore(); }
  // eyes
  for (const sx of [-1, 1]) { if (m === 'laugh') { g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(sx * 80, 30, 30, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); continue; }
    g.beginPath(); g.ellipse(sx * 80, 26, 40, m === 'shout' ? 44 : 34, 0, 0, 7); fillStroke('#ffffff', 8); g.fillStyle = INK; g.beginPath(); g.arc(sx * 80 - sx * 6, 34, m === 'shout' ? 12 : 15, 0, 7); g.fill();
    if (m === 'smirk' && sx < 0) { g.fillStyle = skin; g.fillRect(sx * 80 - 44, -14, 88, 26); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(sx * 80 - 42, 12); g.lineTo(sx * 80 + 42, 12); g.stroke(); } }
  // mouth
  const my = 112;
  if (m === 'smile' && open < 0.25) { g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(0, my - 30, 50, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else if (m === 'smirk' && open < 0.25) { g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-50, my); g.quadraticCurveTo(10, my + 14, 60, my - 20); g.stroke(); }
  else { const mw = m === 'shout' ? 90 : m === 'laugh' ? 80 : 62, mh = 10 + open * (m === 'shout' ? 90 : 62) + (m === 'laugh' ? 30 : 0);
    g.beginPath(); if (m === 'laugh' || m === 'smile') { g.moveTo(-mw, my - 10); g.quadraticCurveTo(0, my + mh * 1.6, mw, my - 10); g.closePath(); } else g.ellipse(0, my + mh * 0.3, mw * (0.7 + 0.3 * open), mh / 2 + 4, 0, 0, 7);
    fillStroke('#5a1e28', 9); if (mh > 30) { g.save(); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(-mw, my - 20, mw * 2, 20 + mh * 0.18); g.fillStyle = '#f08a8a'; g.beginPath(); g.ellipse(0, my + mh * 0.75, mw * 0.5, mh * 0.25, 0, 0, 7); g.fill(); g.restore(); } }
  // the mole, centred under the mouth
  const moleY = m === 'shout' || m === 'laugh' ? my + 40 + open * 70 : my + 44;
  g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(0, Math.min(moleY, 160), 11, 0, 7); g.fill();
  if (m === 'shout') { g.fillStyle = '#9fd4ff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(170, -80, 14, 22, 0.3, 0, 7); g.fill(); g.stroke(); }
  g.restore(); g.restore();
};

// ---------------- frame ----------------
window.renderFrame = (f) => {
  const cd = cardAt(f), ca = cd.a, ci = CARDS.indexOf(cd);
  // top: sunburst + title + header
  sunburst(cd.col, f, 0, TOP);
  const kIn = ss(win(f, ca, ca + 6));
  if (!cd.noHead) {
    const NM = ['SAMURAI', 'FARMER', 'ARTISAN', 'MERCHANT']; let x = 140; g.save(); g.font = `900 26px ${FONT}`;
    const parts = NM.map((n, i) => [n, g.measureText(n).width]); const total = parts.reduce((s, p) => s + p[1], 0) + 3 * 44; x = 540 - total / 2; g.restore();
    parts.forEach(([n, w], i) => { text(n, x + w / 2, 36, 26, cd.hl === i ? '#f7c51e' : '#ffffff', { lw: 6, shadow: false }); x += w; if (i < 3) { text('·', x + 22, 36, 26, '#ffffff', { lw: 5, shadow: false }); x += 44; } });
    text("ROGER'S HARSH FACTS · 18+ ONLY", 540, 78, 22, '#ffffff', { lw: 5, shadow: false });
    if (cd.title) { const ty = cd.titleY || 175, s = back(win(f, ca, ca + 8)); g.save(); g.translate(540, ty); g.scale(s, s); text(cd.title, 0, 0, cd.title.length > 18 ? 66 : 84, '#ffffff', { lw: 16, max: 1000 }); g.restore(); }
  }
  g.save(); g.globalAlpha = 1; cd.draw(f, ca); g.restore();
  text('Edo period 1603–1868 · the four-class ideal (shi-nō-kō-shō)', 540, TOP - 22, 20, 'rgba(255,255,255,0.85)', { lw: 4, shadow: false });
  // card change flash
  if (f - ca < 4 && ci > 0) { g.fillStyle = `rgba(255,255,255,${0.35 * (1 - (f - ca) / 4)})`; g.fillRect(0, 0, W, TOP); }
  // bottom: stripes + Roger + caption
  stripes(shade(cd.col, 0.62), TOP, H - TOP);
  g.fillStyle = INK; g.fillRect(0, TOP - 4, W, 8);
  const c = capAt(f) || null, lc = lastCap(f);
  const side = lc ? (CAPS.indexOf(lc) >> 2) % 2 : 0;            // Roger swaps sides every few captions, like a jump cut
  const rx = side ? 250 : 830;
  g.save(); g.beginPath(); g.rect(0, TOP + 4, W, H - TOP); g.clip(); roger(f, rx, H + 60, 0.66); g.restore();
  if (c) { const s = 0.86 + 0.14 * ss(win(f, c.a, c.a + 2.1)); const t = c.t.replace(/[,.:;"]+/g, '').replace(/SHIT/g, 'SH*T');
    const cx = side ? 700 : 380; g.save(); g.translate(cx, 1700); g.scale(s, s); text(t, 0, 0, t.length > 10 ? 80 : 108, c.red ? '#e2453c' : '#f7c51e', { lw: 20, max: 560 }); g.restore(); }
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
