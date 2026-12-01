// "Ang 2027 Budget" (Tagalog, current events): harsh-facts style split screen. Top: infographic cards on a sunburst. Bottom: Roger (LUGAR cast) ranting,
// mouth driven by the voice envelope, word-by-word captions (curses in red). All 2D canvas.
const C = document.getElementById('c'), g = C.getContext('2d');
const W = 1080, H = 1920, TOP = 960;
const FONT = '"Nunito Black", "Arial Black", sans-serif', INK = '#1e1a24';
await document.fonts.load('900 64px "Nunito Black"');
const DATA = await (await fetch('data.json')).json();
const ENV = DATA.env, CAPS = DATA.caps;
export const TOTAL = 3268;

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

// small flat figures for Roman society. kind: senator | knight | plebeian | slave | ikaw | q
const FIG = { senator: ['#f4f1ea', '#7a2a8a', '#c9b89a'], knight: ['#e8dcc0', '#c2453c', '#8a5a34'], plebeian: ['#a8784a', null, '#6a4428'], slave: ['#9a948a', null, '#6a645a'], ikaw: ['#3f7ad9', null, '#2a3a6a'], q: ['#22222a', null, '#22222a'] };
const fig = (kind, x, y, s = 1, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); const [shirt, acc, pants] = FIG[kind]; const skin = kind === 'q' ? '#22222a' : '#d9a070';
  const roman = kind !== 'ikaw' && kind !== 'q';
  if (roman) { rr(-20, 40, 16, 52, 7); fillStroke(skin, 5); rr(4, 40, 16, 52, 7); fillStroke(skin, 5); rr(-24, 84, 22, 10, 4); fillStroke('#8a5a34', 3); rr(2, 84, 22, 10, 4); fillStroke('#8a5a34', 3);
    g.beginPath(); g.moveTo(-34, -40); g.lineTo(34, -40); g.lineTo(40, 50); g.lineTo(-40, 50); g.closePath(); fillStroke(shirt, 5);
    if (kind === 'senator') { g.strokeStyle = '#7a2a8a'; g.lineWidth = 9; g.beginPath(); g.moveTo(-30, -36); g.lineTo(20, 46); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, -40); g.lineTo(26, 50); g.stroke(); }
    if (kind === 'knight') { g.strokeStyle = '#c2453c'; g.lineWidth = 5; for (const sx of [-14, 14]) { g.beginPath(); g.moveTo(sx, -38); g.lineTo(sx, 48); g.stroke(); } g.beginPath(); g.arc(40, 10, 7, 0, 7); g.lineWidth = 5; g.strokeStyle = '#f2c440'; g.stroke(); }
    if (kind === 'plebeian') { rr(-36, 0, 72, 8, 3); fillStroke('#6a4428', 3); }
    if (kind === 'slave') { rr(-52, -20, 40, 46, 10); fillStroke('#c9b48a', 4); } }
  else { rr(-22, 30, 18, 62, 8); fillStroke(pants, 5); rr(4, 30, 18, 62, 8); fillStroke(pants, 5); rr(-34, -40, 68, 80, 18); fillStroke(shirt, 5); }
  g.beginPath(); g.arc(0, -72, 34, 0, 7); fillStroke(skin, 5);
  if (kind !== 'q') { g.fillStyle = INK; for (const ex of [-12, 12]) { g.beginPath(); g.arc(ex, -74, 4.5, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); if (kind === 'slave' || o.sad) g.arc(0, -52, 9, 1.15 * Math.PI, 1.85 * Math.PI); else g.arc(0, -64, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else text('?', 0, -72, 44, '#f2c440', { lw: 6, shadow: false });
  if (kind !== 'q') { g.beginPath(); g.arc(0, -84, 34, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = kind === 'senator' ? '#8a8480' : '#3a2a1a'; g.fill(); }
  if (kind === 'senator') { g.strokeStyle = '#4f9a3a'; g.lineWidth = 7; g.beginPath(); g.arc(0, -78, 38, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.fillStyle = '#5fae45'; for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i * 0.14); g.beginPath(); g.ellipse(Math.cos(a) * 40, -78 + Math.sin(a) * 40, 9, 5, a, 0, 7); g.fill(); } }
  g.restore(); };
const ICONS = [];
const podium = (x, y, s, hi, f, a) => { g.save(); g.translate(x, y); g.scale(s, s); const hs = [300, 230, 160, 90], NM = ['BUDGET', 'FLOOD', 'DOBLE', 'UTANG'];
  for (let i = 0; i < 4; i++) { const bx = -340 + i * 170, h = hs[i], on = hi === i + 1; const up = ss(win(f, a + i * 4, a + i * 4 + 10));
    rr(bx, -h * up, 160, h * up + 4, 10); fillStroke(on ? '#f7c51e' : '#ece2cc', 7); if (up > 0.6) text(String(i + 1), bx + 80, -h * up + 52, 64, on ? INK : '#b8ad96', { lw: 0, shadow: false });
    if (up > 0.95) { if (ICONS[i]) ICONS[i](bx + 80, -h - 80, 0.55); text(NM[i], bx + 80, -h - 190, 30, on ? '#f7c51e' : '#ffffff', { lw: 7 }); } }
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
const notebook = (x, y, s, rot = 0, t1 = 'LISTAHAN', t2 = 'NG UTANG') => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(-90, -120, 180, 240, 14); fillStroke('#c2453c', 7); rr(-90, -120, 26, 240, 10); fillStroke('#8a2a2a', 5);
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
const options = (x, y, f, starts, hi = -1, N = ['BUDGET', 'FLOOD CONTROL', 'DOBLE-DOBLE', 'UTANG']) => { const L = ['A', 'B', 'C', 'D'], col = ['#e2453c', '#2f6fd6', '#e2a82a', '#36b85a'];
  for (let i = 0; i < 4; i++) { const s = pop(f, starts[i]); if (f < starts[i]) continue; const yy = y + i * 118; g.save(); g.translate(x, yy); g.scale(s, s);
    rr(-300, -44, 600, 88, 18); fillStroke(hi === i ? '#f7c51e' : '#ffffff', 8); g.beginPath(); g.arc(-246, 0, 30, 0, 7); fillStroke(col[i], 5); g.restore();
    text(L[i], x - 246 * s, yy + 2, 34 * s, '#ffffff', { lw: 5, shadow: false }); text(N[i], x - 190, yy + 2, (N[i].length > 10 ? 38 : 44) * s, INK, { lw: 0, shadow: false, align: 'left', max: 460 }); } };

// ---------------- the card timeline (top half) ----------------
const K = (a, col, title, draw, o = {}) => ({ a, col, title, draw, ...o });
const bills = (x, y, s, t = '₱') => { g.save(); g.translate(x, y); g.scale(s, s); for (let i = 0; i < 4; i++) { rr(-150 + i * 8, -60 - i * 18, 300, 120, 12); fillStroke(i % 2 ? '#4fb05a' : '#3f9a4a', 6); } g.beginPath(); g.ellipse(24, -114, 40, 40, 0, 0, 7); fillStroke('#e8f4d8', 5); g.restore(); text(t, x + 24 * s, y - 112 * s, 52 * s, '#2f6a3a', { lw: 0, shadow: false }); };
const flood = (x, y, s, t = 0) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-110, -150, 220, 150, 8); fillStroke('#c9a46a', 6); g.beginPath(); g.moveTo(-140, -140); g.lineTo(0, -240); g.lineTo(140, -140); g.closePath(); fillStroke('#c2453c', 6);
  g.fillStyle = 'rgba(63,143,196,0.9)'; g.beginPath(); g.moveTo(-220, -40); for (let i = -220; i <= 220; i += 20) g.lineTo(i, -40 + 10 * Math.sin(i * 0.06 + t)); g.lineTo(220, 60); g.lineTo(-220, 60); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); };
const ghost = (x, y, s, t = 0) => { g.save(); g.translate(x, y + 10 * Math.sin(t)); g.scale(s, s); g.beginPath(); g.moveTo(-90, 120); g.lineTo(-90, -20); g.quadraticCurveTo(-90, -130, 0, -130); g.quadraticCurveTo(90, -130, 90, -20); g.lineTo(90, 120);
  for (let i = 0; i < 4; i++) g.quadraticCurveTo(68 - i * 45, 90, 45 - i * 45, 120); g.closePath(); fillStroke('#f4f6fb', 8); g.fillStyle = INK; for (const ex of [-30, 30]) { g.beginPath(); g.ellipse(ex, -30, 12, 16, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(0, 20, 14, 18, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-100, -100); g.quadraticCurveTo(0, -190, 100, -100); g.closePath(); fillStroke('#f7c51e', 7); rr(-110, -106, 220, 18, 6); fillStroke('#f7c51e', 5); g.restore(); };
const doc = (x, y, s, rot, t, col = '#c2453c') => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(-110, -140, 220, 280, 12); fillStroke('#ffffff', 7); for (let i = 0; i < 5; i++) { rr(-80, -100 + i * 34, 160, 12, 6); g.fillStyle = '#dfe6ee'; g.fill(); } g.restore(); stamp(t, x + 10 * s, y + 70 * s, 40 * s, col, rot - 0.15, 1); };
const phone = (x, y, s, screen) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-140, -250, 280, 500, 36); fillStroke('#22222a', 8); rr(-122, -214, 244, 430, 18); fillStroke('#f4f6fb', 0); g.restore(); screen && screen(x, y, s); };
const tv = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-260, -170, 520, 320, 24); fillStroke('#22222a', 9); rr(-236, -146, 472, 272, 12); fillStroke('#3f7ad9', 0); for (const sx of [-80, 80]) { rr(sx - 8, 150, 16, 50, 4); fillStroke('#22222a', 5); } g.restore();
  pill('● LIVE', x - 150 * s, y - 110 * s, 30 * s, '#e2302c'); text('SENATE TV', x, y - 10 * s, 64 * s, '#ffffff', { lw: 10 * s }); text('9AM – 9PM', x, y + 70 * s, 40 * s, '#f7c51e', { lw: 8 * s }); };
const bars = (x, y, s, f, a) => { const t = ss(win(f, a, a + 30)); g.save(); g.translate(x, y); g.scale(s, s); rr(-260, -10, 180, -100 * t, 10); fillStroke('#9aa4b0', 7); rr(40, -10, 180, -373 * t, 10); fillStroke('#e2453c', 7); g.restore();
  text('₱87.8B', x - 170 * s, y + 40 * s, 40 * s, '#ffffff', { lw: 8 }); text('OKT 2025', x - 170 * s, y + 90 * s, 28 * s, '#ffffff', { lw: 6 }); text('₱327.6B', x + 130 * s, y + 40 * s, 44 * s, '#f7c51e', { lw: 8 }); text('OKT 2026', x + 130 * s, y + 90 * s, 28 * s, '#ffffff', { lw: 6 }); };
const eye = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-180, 0); g.quadraticCurveTo(0, -150, 180, 0); g.quadraticCurveTo(0, 150, -180, 0); fillStroke('#ffffff', 9); g.beginPath(); g.arc(20 * Math.sin(f * 0.1), 0, 62, 0, 7); fillStroke('#3f7ad9', 7); g.fillStyle = INK; g.beginPath(); g.arc(20 * Math.sin(f * 0.1), 0, 28, 0, 7); g.fill(); g.restore(); };
ICONS.push((x, y, s) => bills(x, y + 20, s * 0.8), (x, y, s) => flood(x, y + 60, s * 0.7, 0), (x, y, s) => { doc(x - 20, y, s * 0.6, -0.1, 'x2'); }, (x, y, s) => notebook(x, y, s * 0.8, -0.1));
const QN = ['₱1 TRILYON', '₱3 TRILYON', '₱5 TRILYON', '₱7 TRILYON'];
const CARDS = [
  K(0, '#d93a3a', null, (f, a) => { const s = pop(f, a, 10); g.save(); g.translate(540, 520); g.rotate(-0.06); g.scale(s, s); text('HOY,', 0, -90, 190, '#ffffff', { lw: 26 }); text('ULOL!', 0, 110, 230, '#f7c51e', { lw: 30 }); g.restore(); }, { noHead: true }),
  K(40, '#2f6fd6', 'WALA KANG PAKIALAM?!', (f, a) => { bills(540, 640, 1.4 * pop(f, a)); if (f >= 131) stamp('PERA MO', 330, 360, 54, '#2f8a4a', -0.15, pop(f, 131)); if (f >= 158) stamp("BUWIS MO 'YAN!", 720, 860, 54, '#c2453c', 0.08, pop(f, 158)); }),
  K(194, '#7a4ad0', '2027 BUDGET', (f, a) => { g.save(); g.translate(540, 600); g.scale(pop(f, a), pop(f, a)); rr(-260, -200, 520, 400, 20); fillStroke('#ffffff', 9); rr(-260, -200, 520, 80, 20); g.save(); g.clip(); g.fillStyle = '#c2453c'; g.fillRect(-260, -200, 520, 80); g.restore(); g.restore();
    text('PANUKALANG', 540, 440, 40, '#ffffff', { lw: 0, shadow: false }); text('BUDGET', 540, 560, 100, INK, { lw: 0, shadow: false }); text('2027', 540, 690, 110, '#c2453c', { lw: 0, shadow: false }); if (f >= 338) pill('HULAAN MO KUNG MAGKANO!', 540, 880, 40, '#22222a', '#f7c51e'); }),
  K(370, '#36a85a', 'MAGKANO?', (f, a) => { options(560, 330, f, [381, 409, 439, 504], -1, QN); const t = clamp((f - 381) / 150); if (f > 381) { g.beginPath(); g.arc(540, 880, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - t)); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.stroke(); text(String(Math.max(0, Math.ceil(5 * (1 - t)))), 540, 882, 50, '#ffffff', { lw: 8 }); } }),
  K(535, '#4a3a7a', 'DI MO ALAM, NO?!', (f, a) => { fig('ikaw', 540, 760, 1.6 * pop(f, a), { sad: true }); for (let i = 0; i < 3; i++) text('?', 420 + i * 120, 420 - 30 * Math.sin(f * 0.15 + i), 100, '#f7c51e', { lw: 14 }); }),
  K(612, '#2a4a8a', 'MABAIT AKO NGAYON…', (f, a) => chest(540, 620, 1.4 * pop(f, a), 0, 'SAGOT')),
  K(647, '#e2802a', 'ISA-ISAHIN NATIN!', (f, a) => { for (let i = 0; i < 4; i++) { const s = pop(f, a + i * 8); g.save(); g.translate(195 + i * 230, 420); g.scale(s, s); rr(-70, -70, 140, 140, 20); fillStroke('#ffffff', 8); g.restore(); text(String(i + 1), 195 + i * 230, 422, 100 * s, INK, { lw: 0, shadow: false }); if (s > 0.9) ICONS[i](195 + i * 230, 720, 0.75); } }),
  // ---- 1 budget
  K(740, '#e2b23a', 'ANG LAKI!', (f, a) => { pill('NUMBER ONE', 540, 175, 40); podium(540, 900, 1.0, 1, f, a - 20); }, { hl: 0, titleY: 260 }),
  K(789, '#2f8a4a', '₱7.2 TRILYON', (f, a) => { bills(540, 640, 1.6 * pop(f, a)); pill('PANUKALANG BUDGET 2027', 540, 880, 40, '#22222a', '#ffffff'); }, { hl: 0 }),
  K(879, '#4a3a7a', 'IKAW?', (f, a) => { phone(540, 600, 1.0 * pop(f, a), (x, y, s) => { text('E-WALLET', x, y - 140 * s, 36 * s, '#7a8aa0', { lw: 0, shadow: false }); text(f >= 947 ? '₱0.00' : '₱1,000', x, y - 40 * s, 76 * s, f >= 947 ? '#c2453c' : INK, { lw: 0, shadow: false }); });
    if (f >= 947) stamp('UBOS!', 540, 820, 64, '#c2453c', -0.12, pop(f, 947)); }, { hl: 0 }),
  // ---- 2 flood control
  K(1006, '#2aa89a', 'BUMALIK ANG FLOOD CONTROL!', (f, a) => { pill('NUMBER TWO', 540, 175, 40); podium(540, 900, 1.0, 2, f, a - 20); }, { hl: 1, titleY: 260 }),
  K(1089, '#2b4c9a', 'PAGKATAPOS NG ISYU…', (f, a) => { ghost(320, 620, 1.3 * pop(f, a), f * 0.15); pill('GHOST PROJECTS', 320, 860, 36, '#22222a', '#ffffff'); if (f >= 1155) { flood(780, 700, 0.9 * pop(f, 1155), f * 0.1); pill('₱107.4 BILYON', 780, 400, 44, '#2f8a4a'); pill('PARA SA 2027', 780, 860, 34, '#22222a', '#f7c51e'); } }, { hl: 1 }),
  K(1282, '#7a4ad0', 'GHOST PROJECT?', (f, a) => { ghost(320, 640, 1.2 * pop(f, a), f * 0.15); if (f >= 1313) { g.save(); g.translate(760, 600); g.scale(pop(f, 1313), pop(f, 1313)); rr(-170, -260, 340, 500, 30); fillStroke('#22222a', 8); rr(-150, -220, 300, 420, 14); fillStroke('#f4f6fb', 0); g.restore();
      text('GROUP CHAT', 760, 400, 32, '#7a8aa0', { lw: 0, shadow: false }); bubble(740, 500, 0.7, 'AMBAG?'); if (f >= 1376) bubble(780, 620, 0.7, '…', '#bff0c8'); if (f >= 1411) stamp('WALANG AMBAG', 760, 760, 34, '#c2453c', -0.1, pop(f, 1411)); } }, { hl: 1 }),
  // ---- 3 doble-doble
  K(1471, '#36a85a', 'DOBLE-DOBLE!', (f, a) => { pill('NUMBER THREE', 540, 175, 40); podium(540, 900, 1.0, 3, f, a - 20); }, { hl: 2, titleY: 260 }),
  K(1543, '#c9902a', 'AYON KAY SEN. LACSON', (f, a) => { const Y = [['2024', 1600], ['2025', 1660], ['2026', 1720], ['2027', 1775]]; Y.forEach(([yr, s0], i) => { if (f >= s0) doc(210 + i * 220, 620, 0.85 * pop(f, s0), -0.1 + i * 0.07, yr, i === 3 ? '#c2453c' : '#2b4c9a'); });
    if (f >= 1775) pill('NASA BUDGET PA RIN', 540, 880, 40, '#c2453c'); }, { hl: 2 }),
  K(1833, '#4a3a7a', 'TATLONG BESES PINONDOHAN?', (f, a) => { notebook(540, 560, 1.8 * pop(f, 1897), -0.08); if (f >= 1936) pill('PINAUTANG KITA: 1 BESES', 540, 800, 38, '#22222a', '#ffffff'); if (f >= 1986) stamp('HINDI PA BAYAD', 540, 880, 46, '#c2453c', -0.06, pop(f, 1986)); }, { hl: 2 }),
  // ---- 4 utang
  K(2099, '#8a1a1a', 'ANG PINAKAMASAKIT…', (f, a) => { const s = pop(f, a); g.save(); g.translate(540, 600); g.scale(s, s); g.beginPath(); g.moveTo(0, -200); g.lineTo(220, 170); g.lineTo(-220, 170); g.closePath(); fillStroke('#f7c51e', 14); g.restore(); text('!', 540, 640, 230 * s, INK, { lw: 0, shadow: false }); }, { hl: 3 }),
  K(2179, '#36a85a', 'UTANG!', (f, a) => { pill('NUMBER FOUR', 540, 175, 40); podium(540, 900, 1.0, 4, f, a - 30); }, { hl: 3, titleY: 260 }),
  K(2238, '#2a4a8a', 'INUTANG NOONG OKTUBRE', (f, a) => { bars(540, 760, 1.0, f, 2274); if (f >= 2418) stamp('HALOS 4X!', 540, 360, 70, '#c2453c', -0.1, pop(f, 2418)); }, { hl: 3 }),
  K(2488, '#c2453c', 'SINO ANG MAGBABAYAD?', (f, a) => { fig('q', 540, 760, 1.6 * pop(f, a)); if (f >= 2538) { fig('ikaw', 540, 760, 1.6); text('IKAW ↓', 820, 460, 60, '#f7c51e', { lw: 12 }); notebook(260, 560, 1.0 * pop(f, 2538), -0.15); } }, { hl: 3 }),
  K(2586, '#2a4a8a', "SABI KO SA'YO!", (f, a) => chest(540, 680, 1.4, ss(win(f, a + 2, a + 18)), 'SAGOT', 'IKAW'), { hl: 3 }),
  K(2622, '#36a85a', 'PERO ALAM MO ANG MAGANDA?', (f, a) => { if (f >= 2672) tv(540, 600, 1.2 * pop(f, 2672), f); if (f >= 2741) pill('LIVE ANG MGA HEARING', 540, 870, 40, '#22222a', '#f7c51e'); }),
  K(2808, '#2f6fd6', 'PANOORIN. BANTAYAN.', (f, a) => { eye(540, 600, 1.4 * pop(f, a), f); if (f >= 2843) check(840, 380, 140 * pop(f, 2843)); }),
  K(2878, '#e2802a', 'BAGO KA MAG-SCROLL…', (f, a) => { phone(330, 620, 0.9 * pop(f, a), (x, y, s) => { bubble(x, y - 100 * s, 0.6 * s, 'CHISMIS!'); text('↓ ↓ ↓', x, y + 60 * s, 50 * s, '#7a8aa0', { lw: 0, shadow: false }); }); if (f >= 2943) { bills(780, 560, 0.9 * pop(f, 2943)); text('?', 900, 420, 120, '#f7c51e', { lw: 16 }); pill('SAAN NAPUPUNTA?', 780, 860, 36, '#c2453c'); } }),
  K(3044, '#36a85a', 'ALIN ANG PINAKANAKAKAGALIT?', (f, a) => options(560, 360, f, [3111, 3130, 3150, 3168])),
  K(3186, '#d94a8a', 'I-COMMENT MO!', (f, a) => { rr(140, 440, 800, 140, 30); fillStroke('#ffffff', 9); g.beginPath(); g.arc(220, 510, 40, 0, 7); fillStroke('#9aa4b0', 5); const t = 'D! UTANG!'.slice(0, clamp(Math.floor((f - a) / 3), 0, 9)); text(t + ((f >> 3) % 2 ? '|' : ''), 290, 512, 56, INK, { lw: 0, shadow: false, align: 'left' }); pill('A, B, C O D?', 540, 740, 44, '#22222a', '#f7c51e'); if (f >= 3215) { const s = pop(f, 3215); g.save(); g.translate(540, 880); g.scale(s, s); pill('+ SUBSCRIBE', 0, 0, 52, '#e2453c'); g.restore(); } }),
];
const cardAt = (f) => { let c = CARDS[0]; for (const k of CARDS) if (f >= k.a) c = k; return c; };

// ---------------- Roger (bottom half) ----------------
const capAt = (f) => CAPS.find((c) => f >= c.a && f < c.b + 1);
const lastCap = (f) => { let c = null; for (const k of CAPS) if (k.a <= f) c = k; return c; };
const MOODS = [[0, 'shout'], [40, 'smirk'], [131, 'angry'], [194, 'talk'], [338, 'shout'], [381, 'talk'], [535, 'smirk'], [612, 'talk'], [740, 'shout'], [789, 'talk'], [879, 'smirk'], [1006, 'shout'], [1089, 'talk'], [1282, 'smirk'],
  [1471, 'shout'], [1543, 'talk'], [1833, 'smirk'], [2099, 'whisper'], [2179, 'shout'], [2238, 'angry'], [2488, 'angry'], [2538, 'laugh'], [2622, 'smile'], [2878, 'smirk'], [2943, 'angry'], [3044, 'talk'], [3186, 'shout'], [3215, 'laugh']];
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
    const NM = ['BUDGET', 'FLOOD CONTROL', 'DOBLE-DOBLE', 'UTANG']; let x = 140; g.save(); g.font = `900 26px ${FONT}`;
    const parts = NM.map((n, i) => [n, g.measureText(n).width]); const total = parts.reduce((s, p) => s + p[1], 0) + 3 * 44; x = 540 - total / 2; g.restore();
    parts.forEach(([n, w], i) => { text(n, x + w / 2, 36, 26, cd.hl === i ? '#f7c51e' : '#ffffff', { lw: 6, shadow: false }); x += w; if (i < 3) { text('·', x + 22, 36, 26, '#ffffff', { lw: 5, shadow: false }); x += 44; } });
    text("ROGER'S HARSH TRUTHS · 18+ LANG", 540, 78, 22, '#ffffff', { lw: 5, shadow: false });
    if (cd.title) { const ty = cd.titleY || 175, s = back(win(f, ca, ca + 8)); g.save(); g.translate(540, ty); g.scale(s, s); text(cd.title, 0, 0, cd.title.length > 18 ? 66 : 84, '#ffffff', { lw: 16, max: 1000 }); g.restore(); }
  }
  g.save(); g.globalAlpha = 1; cd.draw(f, ca); g.restore();
  text('Panukalang 2027 budget · Philstar, GMA, Rappler, Inquirer (Nob–Dis 2026)', 540, TOP - 22, 20, 'rgba(255,255,255,0.85)', { lw: 4, shadow: false });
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
