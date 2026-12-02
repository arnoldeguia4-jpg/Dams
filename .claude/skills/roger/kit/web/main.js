// "Ang Kasamahan Mong Sipsip" (Tagalog): harsh-facts style split screen. Top: infographic cards on a sunburst. Bottom: Roger (LUGAR cast) ranting,
// mouth driven by the voice envelope, word-by-word captions (curses in red). All 2D canvas.
const C = document.getElementById('c'), g = C.getContext('2d');
const W = 1080, H = 1920, TOP = 960;
const FONT = '"Nunito Black", "Arial Black", sans-serif', INK = '#1e1a24';
await document.fonts.load('900 64px "Nunito Black"');
const DATA = await (await fetch('data.json')).json();
const ENV = DATA.env, CAPS = DATA.caps;
export const TOTAL = 3388;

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

// small flat office figures. kind: boss | worker | ikaw | q
const FIG = { boss: ['#2b3b5a', '#c2453c', '#22263a'], worker: ['#f4f1ea', '#3f7ad9', '#3a3a44'], ikaw: ['#3f7ad9', null, '#2a3a6a'], q: ['#22222a', null, '#22222a'] };
const fig = (kind, x, y, s = 1, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); const [shirt, acc, pants] = FIG[kind]; const skin = kind === 'q' ? '#22222a' : '#d9a070';
  rr(-22, 30, 18, 62, 8); fillStroke(pants, 5); rr(4, 30, 18, 62, 8); fillStroke(pants, 5);
  rr(-34, -40, 68, 80, 18); fillStroke(shirt, 5);
  if (acc) { g.beginPath(); g.moveTo(0, -38); g.lineTo(-9, -24); g.lineTo(0, 20); g.lineTo(9, -24); g.closePath(); fillStroke(acc, 3); }
  g.beginPath(); g.arc(0, -72, 34, 0, 7); fillStroke(skin, 5);
  if (kind !== 'q') { g.fillStyle = INK; for (const ex of [-12, 12]) { g.beginPath(); g.arc(ex, -74, 4.5, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); if (o.sad) g.arc(0, -52, 9, 1.15 * Math.PI, 1.85 * Math.PI); else g.arc(0, -64, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else text('?', 0, -72, 44, '#f2c440', { lw: 6, shadow: false });
  if (kind !== 'q') { g.beginPath(); g.arc(0, -84, 34, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = kind === 'boss' ? '#8a8480' : '#2a1a14'; g.fill(); }
  if (kind === 'boss') { rr(-40, -24, 80, 10, 4); g.restore(); return; }
  g.restore(); };
const ICONS = [];
const podium = (x, y, s, hi, f, a) => { g.save(); g.translate(x, y); g.scale(s, s); const hs = [300, 230, 160, 90], NM = ['YES-MAN', 'KAPE', 'SUMBONG', 'OVERTIME'];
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
const notebook = (x, y, s, rot = 0, t1 = 'LISTAHAN', t2 = 'NG SIPSIP') => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(-90, -120, 180, 240, 14); fillStroke('#c2453c', 7); rr(-90, -120, 26, 240, 10); fillStroke('#8a2a2a', 5);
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
const options = (x, y, f, starts, hi = -1, N = ['YES-MAN', 'TAGA-KAPE', 'SUMBUNGERO', 'OVERTIME HERO']) => { const L = ['A', 'B', 'C', 'D'], col = ['#e2453c', '#2f6fd6', '#e2a82a', '#36b85a'];
  for (let i = 0; i < 4; i++) { const s = pop(f, starts[i]); if (f < starts[i]) continue; const yy = y + i * 118; g.save(); g.translate(x, yy); g.scale(s, s);
    rr(-300, -44, 600, 88, 18); fillStroke(hi === i ? '#f7c51e' : '#ffffff', 8); g.beginPath(); g.arc(-246, 0, 30, 0, 7); fillStroke(col[i], 5); g.restore();
    text(L[i], x - 246 * s, yy + 2, 34 * s, '#ffffff', { lw: 5, shadow: false }); text(N[i], x - 190, yy + 2, (N[i].length > 10 ? 38 : 44) * s, INK, { lw: 0, shadow: false, align: 'left', max: 460 }); } };

// ---------------- the card timeline (top half) ----------------
const K = (a, col, title, draw, o = {}) => ({ a, col, title, draw, ...o });
const thumbsUp = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-60, -10, 120, 130, 26); fillStroke('#f2c49a', 8); g.save(); g.translate(-10, -10); g.rotate(-0.2); rr(-26, -130, 52, 140, 26); fillStroke('#f2c49a', 8); g.restore(); rr(-90, 0, 40, 130, 14); fillStroke('#3f7ad9', 7); g.restore(); };
const mug = (x, y, s, t = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 10; g.lineCap = 'round'; for (const dx of [-30, 10]) { g.beginPath(); g.moveTo(dx, -110); g.quadraticCurveTo(dx + 20 * Math.sin(t), -150, dx, -190); g.stroke(); }
  rr(-80, -90, 160, 180, 24); fillStroke('#ffffff', 8); g.beginPath(); g.arc(85, 0, 40, -Math.PI / 2, Math.PI / 2); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.stroke(); rr(-70, -80, 140, 30, 10); fillStroke('#6a3a1a', 0); g.restore(); text('BOSS', x, y + 20 * s, 40 * s, '#c2453c', { lw: 0, shadow: false }); };
const cctv = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-20, -160, 40, 120, 8); fillStroke('#9aa4b0', 6); g.rotate(0.15 * Math.sin(f * 0.05)); rr(-140, -60, 260, 110, 20); fillStroke('#f4f1ea', 8); g.beginPath(); g.arc(-150, -5, 44, 0, 7); fillStroke('#22222a', 7); g.beginPath(); g.arc(-150, -5, 20, 0, 7); fillStroke('#3f7ad9', 0);
  if ((f >> 4) % 2) { g.beginPath(); g.arc(90, -30, 12, 0, 7); g.fillStyle = '#e2302c'; g.fill(); } g.restore(); };
const clockFace = (x, y, s, h, m) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(0, 0, 130, 0, 7); fillStroke('#ffffff', 10); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(h / 12 * Math.PI * 2) * 60, -Math.cos(h / 12 * Math.PI * 2) * 60); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(m / 60 * Math.PI * 2) * 100, -Math.cos(m / 60 * Math.PI * 2) * 100); g.stroke(); g.restore(); };
const laptop = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-160, -200, 320, 200, 14); fillStroke('#22222a', 8); rr(-140, -180, 280, 160, 6); fillStroke('#6fa8ff', 0); g.beginPath(); g.moveTo(-200, 0); g.lineTo(200, 0); g.lineTo(230, 40); g.lineTo(-230, 40); g.closePath(); fillStroke('#9aa4b0', 7); g.restore(); };
const tomb = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-150, 160); g.lineTo(-150, -60); g.arc(0, -60, 150, Math.PI, 0); g.lineTo(150, 160); g.closePath(); fillStroke('#9aa4b0', 9); rr(-220, 150, 440, 40, 12); fillStroke('#5fae45', 6); g.restore(); text('R.I.P.', x, y - 90 * s, 60 * s, INK, { lw: 0, shadow: false }); text('PROMOTION', x, y + 10 * s, 46 * s, '#c2453c', { lw: 0, shadow: false }); };
const boardTable = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); rr(-300, 0, 600, 60, 20); fillStroke('#8a5a34', 8); for (let i = 0; i < 5; i++) fig('boss', -240 + i * 120, -10, 0.8); g.restore(); };
const ladder = (x, y, s, f, a) => { g.save(); g.translate(x, y); g.scale(s, s); for (const sx of [-80, 80]) { rr(sx - 10, -320, 20, 400, 6); fillStroke('#c9a46a', 5); } for (let i = 0; i < 6; i++) { rr(-80, -280 + i * 64, 160, 14, 5); fillStroke('#c9a46a', 4); } g.restore(); };
const brain = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#f2a0b4'; for (const [dx, dy, r] of [[-60, -20, 70], [40, -40, 80], [70, 30, 60], [-40, 40, 60], [0, 0, 70]]) { g.beginPath(); g.arc(dx, dy, r, 0, 7); g.fill(); } g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.ellipse(5, 0, 150, 115, 0, 0, 7); g.stroke(); g.restore(); };
ICONS.length = 0; ICONS.push((x, y, s) => thumbsUp(x, y + 40, s * 0.55), (x, y, s) => mug(x, y + 40, s * 0.55, 0), (x, y, s) => cctv(x + 30, y + 40, s * 0.5, 0), (x, y, s) => clockFace(x, y + 20, s * 0.6, 11, 55));
const CARDS = [
  K(0, '#d93a3a', null, (f, a) => { const s = pop(f, a, 10); g.save(); g.translate(540, 520); g.rotate(-0.06); g.scale(s, s); text('HOY,', 0, -90, 190, '#ffffff', { lw: 26 }); text('ULOL!', 0, 110, 230, '#f7c51e', { lw: 30 }); g.restore(); }, { noHead: true }),
  K(41, '#2f6fd6', 'SA GALING KA MAPO-PROMOTE?', (f, a) => { ladder(540, 860, 1.1 * pop(f, a), f, a); fig('worker', 540, 760, 1.0 * pop(f, a + 6)); if (f >= 113) xMark(780, 420, 200 * pop(f, 113)); if (f >= 137) stamp('SA SIPSIP!', 540, 330, 70, '#c2453c', -0.1, pop(f, 137)); }),
  K(172, '#7a4ad0', 'APAT NA URI NG SIPSIP', (f, a) => { const s = pop(f, a); g.save(); g.translate(540, 470); g.scale(s, s); rr(-110, -110, 220, 220, 24); fillStroke('#ffffff', 9); text('4', 0, 8, 170, INK, { lw: 0, shadow: false }); g.restore(); for (let i = 0; i < 4; i++) if (f >= 213 + i * 6) fig('q', 270 + i * 180, 820, 0.85 * pop(f, 213 + i * 6)); if (f >= 276) pill('ISA KA DOON!', 540, 300, 40, '#22222a', '#f7c51e'); }),
  K(303, '#36a85a', 'HULAAN MO!', (f, a) => { options(560, 330, f, [332, 359, 385, 448]); const t = clamp((f - 332) / 150); if (f > 332) { g.beginPath(); g.arc(540, 880, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - t)); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.stroke(); text(String(Math.max(0, Math.ceil(5 * (1 - t)))), 540, 882, 50, '#ffffff', { lw: 8 }); } }),
  K(484, '#4a3a7a', 'DI MO ALAM, NO?!', (f, a) => { fig('ikaw', 540, 760, 1.6 * pop(f, a), { sad: true }); for (let i = 0; i < 3; i++) text('?', 420 + i * 120, 420 - 30 * Math.sin(f * 0.15 + i), 100, '#f7c51e', { lw: 14 }); }),
  K(562, '#2a4a8a', 'MABAIT AKO NGAYON…', (f, a) => chest(540, 620, 1.4 * pop(f, a), 0, 'SAGOT')),
  K(599, '#e2802a', 'ISA-ISAHIN NATIN!', (f, a) => { for (let i = 0; i < 4; i++) { const s = pop(f, a + i * 8); g.save(); g.translate(195 + i * 230, 420); g.scale(s, s); rr(-70, -70, 140, 140, 20); fillStroke('#ffffff', 8); g.restore(); text(String(i + 1), 195 + i * 230, 422, 100 * s, INK, { lw: 0, shadow: false }); if (s > 0.9) ICONS[i](195 + i * 230, 700, 0.85); } }),
  // ---- 1 yes-man
  K(663, '#e2b23a', 'ANG YES-MAN!', (f, a) => { pill('NUMBER ONE', 540, 175, 40); podium(540, 900, 1.0, 1, f, a - 20); }, { hl: 0, titleY: 260 }),
  K(729, '#2f6fd6', 'LAHAT NG SABIHIN NI BOSS…', (f, a) => { fig('boss', 300, 790, 1.7 * pop(f, a)); fig('worker', 760, 800, 1.6 * pop(f, a + 6)); if (f >= 779) bubble(700, 470, 1.1 * pop(f, 779), 'TAMA PO, SIR!'); if (f >= 808) bubble(760, 330, 1.0 * pop(f, 808), 'ANG GALING N\'YO!', '#bff0c8'); }, { hl: 0 }),
  K(842, '#c9902a', 'AT GUMAGANA!', (f, a) => { boardTable(540, 720, 1.0 * pop(f, a)); if (f >= 884) pill('PAG-AARAL SA U.S. (2007)', 540, 360, 38, '#22222a', '#ffffff'); if (f >= 939) stamp('#1: PAMBOBOLA', 540, 880, 56, '#c2453c', -0.06, pop(f, 939)); }, { hl: 0 }),
  K(1105, '#4a3a7a', 'IKAW?', (f, a) => { fig('ikaw', 540, 760, 1.6 * pop(f, a), { sad: true }); if (f >= 1128) bubble(540, 420, 1.0 * pop(f, 1128), '… (TAHIMIK)'); if (f >= 1192) stamp('PUNYETA', 540, 880, 70, '#c2453c', -0.1, pop(f, 1192)); }, { hl: 0 }),
  // ---- 2 taga-kape
  K(1208, '#2aa89a', 'ANG TAGA-KAPE!', (f, a) => { pill('NUMBER TWO', 540, 175, 40); podium(540, 900, 1.0, 2, f, a - 20); }, { hl: 1, titleY: 260 }),
  K(1288, '#8a5a34', 'LAHAT PARA KAY BOSS', (f, a) => { mug(260, 640, 1.1 * pop(f, a), f * 0.1); if (f >= 1319) { g.save(); g.translate(540, 640); g.scale(pop(f, 1319), pop(f, 1319)); g.beginPath(); g.arc(0, -40, 120, Math.PI, 0); g.closePath(); fillStroke('#e2453c', 8); rr(-6, -40, 12, 200, 6); fillStroke('#22222a', 4); g.restore(); text('PAYONG', 540, 860, 40, '#ffffff', { lw: 8 }); }
    if (f >= 1348) { g.save(); g.translate(820, 680); g.scale(pop(f, 1348), pop(f, 1348)); g.beginPath(); g.ellipse(0, 0, 90, 56, 0, 0, 7); fillStroke('#c9a46a', 7); g.beginPath(); g.arc(80, -50, 40, 0, 7); fillStroke('#c9a46a', 7); g.fillStyle = INK; g.beginPath(); g.arc(92, -56, 6, 0, 7); g.fill(); for (const lx of [-50, -20, 30, 60]) { rr(lx - 8, 40, 16, 50, 6); fillStroke('#c9a46a', 4); } g.restore(); text('ASO', 820, 860, 40, '#ffffff', { lw: 8 }); } }, { hl: 1 }),
  K(1423, '#4a3a7a', 'IKAW?', (f, a) => { mug(540, 620, 1.4 * pop(f, a), f * 0.1); if (f >= 1441) text('?', 760, 420, 120, '#f7c51e', { lw: 16 }); if (f >= 1508) stamp('INUTIL', 540, 880, 70, '#c2453c', -0.1, pop(f, 1508)); }, { hl: 1 }),
  // ---- 3 sumbungero
  K(1538, '#36a85a', 'ANG SUMBUNGERO!', (f, a) => { pill('NUMBER THREE', 540, 175, 40); podium(540, 900, 1.0, 3, f, a - 20); }, { hl: 2, titleY: 260 }),
  K(1608, '#c2453c', 'LATE KA NG 1 MINUTO…', (f, a) => { clockFace(320, 620, 1.1 * pop(f, a), 8, 1); if (f >= 1653) { fig('boss', 760, 800, 1.5 * pop(f, 1653)); bubble(760, 460, 0.9, 'ALAM KO NA!'); } }, { hl: 2 }),
  K(1692, '#2b4c9a', 'MAY CCTV SA MATA', (f, a) => { cctv(560, 600, 1.4 * pop(f, a), f); if (f >= 1748) { pill('INGAT SA GROUP CHAT', 540, 880, 40, '#22222a', '#f7c51e'); } }, { hl: 2 }),
  // ---- 4 overtime hero
  K(1786, '#8a1a1a', 'AT ANG PINAKAMASAKIT…', (f, a) => { const s = pop(f, a); g.save(); g.translate(540, 600); g.scale(s, s); g.beginPath(); g.moveTo(0, -200); g.lineTo(220, 170); g.lineTo(-220, 170); g.closePath(); fillStroke('#f7c51e', 14); g.restore(); text('!', 540, 640, 230 * s, INK, { lw: 0, shadow: false }); }, { hl: 3 }),
  K(1871, '#36a85a', 'ANG OVERTIME HERO!', (f, a) => { pill('NUMBER FOUR', 540, 175, 40); podium(540, 900, 1.0, 4, f, a - 30); }, { hl: 3, titleY: 260 }),
  K(1953, '#2a2a5a', 'UNANG DUMATING, HULING UMUWI', (f, a) => { laptop(540, 700, 1.3 * pop(f, a)); clockFace(860, 380, 0.6, 11, 55); const L = [['WEEKEND? TRABAHO.', 2014], ['LAGNAT? TRABAHO.', 2059]]; L.forEach(([t, s0], i) => { if (f >= s0) pill(t, 540, 830 + i * 0, 40, i ? '#c2453c' : '#22222a', '#ffffff'); }); }, { hl: 3 }),
  K(2110, '#2a4a8a', "IKAW 'YAN!", (f, a) => chest(540, 680, 1.4, ss(win(f, a + 2, a + 18)), 'SAGOT', 'IKAW'), { hl: 3 }),
  K(2157, '#8a1a1a', 'HARSH TRUTH:', (f, a) => { pill('WHO + ILO (2021)', 540, 330, 44, '#ffffff', INK); if (f >= 2251) { clockFace(300, 620, 0.9, 9, 55); text('55+ ORAS', 300, 820, 46, '#f7c51e', { lw: 9 }); text('KADA LINGGO', 300, 870, 30, '#ffffff', { lw: 6 }); } if (f >= 2424) { brain(780, 600, 0.9 * pop(f, 2424)); text('+35%', 780, 600, 90, '#ffffff', { lw: 14 }); text('STROKE', 780, 800, 50, '#f7c51e', { lw: 9 }); } }, { hl: 3 }),
  K(2539, '#22222a', 'NOONG 2016…', (f, a) => { const s = pop(f, a + 10); g.save(); g.translate(540, 560); g.scale(s, s); text('~745,000', 0, 0, 160, '#ff8a7a', { lw: 20 }); g.restore(); if (f >= 2629) pill('NAMATAY SA SOBRANG ORAS NG TRABAHO', 540, 800, 34, '#ffffff', INK); }, { hl: 3 }),
  K(2766, '#2f6fd6', 'NA-PROMOTE KA PA?', (f, a) => { ladder(300, 900, 0.9 * pop(f, a), f, a); fig('worker', 300, 560, 0.9 * pop(f, a)); if (f >= 2813) pill('PETER PRINCIPLE', 760, 360, 40, '#22222a', '#f7c51e'); if (f >= 2880) { pill('MAGALING NA SALES', 760, 520, 32, '#36b85a'); } if (f >= 2948) { text('↓', 760, 620, 90, '#ffffff', { lw: 12 }); pill('MAS PANGIT NA MANAGER', 760, 730, 32, '#c2453c'); } }),
  K(3010, '#36a85a', 'UMUWI KA SA ORAS', (f, a) => { clockFace(320, 600, 1.0 * pop(f, a), 5, 0); if (f >= 3063) { g.save(); g.translate(760, 680); g.scale(pop(f, 3063), pop(f, 3063)); rr(-180, -40, 360, 100, 20); fillStroke('#3fb08a', 7); rr(-180, -90, 110, 60, 20); fillStroke('#ffffff', 6); g.restore(); text('Z z z', 800, 520, 60, '#ffffff', { lw: 10 }); } }),
  K(3093, '#4a3a5a', 'WALANG PROMOTION…', (f, a) => { tomb(540, 640, 1.3 * pop(f, a)); text('SA SEMENTERYO!', 540, 900, 56, '#f7c51e', { lw: 10 }); }),
  K(3171, '#36a85a', 'ANONG KLASENG SIPSIP KA?', (f, a) => options(560, 360, f, [3236, 3254, 3274, 3290])),
  K(3309, '#d94a8a', 'I-COMMENT MO!', (f, a) => { rr(140, 440, 800, 140, 30); fillStroke('#ffffff', 9); g.beginPath(); g.arc(220, 510, 40, 0, 7); fillStroke('#9aa4b0', 5); const t = 'D, PAGOD NA AKO'.slice(0, clamp(Math.floor((f - a) / 2), 0, 15)); text(t + ((f >> 3) % 2 ? '|' : ''), 290, 512, 50, INK, { lw: 0, shadow: false, align: 'left' }); pill('A, B, C O D?', 540, 740, 44, '#22222a', '#f7c51e'); if (f >= 3340) { const s = pop(f, 3340); g.save(); g.translate(540, 880); g.scale(s, s); pill('+ SUBSCRIBE', 0, 0, 52, '#e2453c'); g.restore(); } }),
];
const cardAt = (f) => { let c = CARDS[0]; for (const k of CARDS) if (f >= k.a) c = k; return c; };

// ---------------- Roger (bottom half) ----------------
const capAt = (f) => CAPS.find((c) => f >= c.a && f < c.b + 1);
const lastCap = (f) => { let c = null; for (const k of CAPS) if (k.a <= f) c = k; return c; };
const MOODS = [[0, 'shout'], [41, 'smirk'], [113, 'shout'], [172, 'talk'], [303, 'shout'], [332, 'talk'], [484, 'smirk'], [562, 'talk'], [663, 'shout'], [729, 'smirk'], [842, 'angry'], [884, 'talk'], [1105, 'smirk'],
  [1208, 'shout'], [1288, 'talk'], [1423, 'smirk'], [1538, 'shout'], [1608, 'talk'], [1748, 'smirk'], [1786, 'whisper'], [1871, 'shout'], [1953, 'angry'], [2110, 'laugh'], [2157, 'angry'], [2539, 'talk'], [2766, 'smirk'], [3010, 'smile'], [3093, 'shout'], [3171, 'talk'], [3309, 'shout'], [3340, 'laugh']];
const moodAt = (f) => { let m = 'talk'; for (const [a, k] of MOODS) if (f >= a) m = k; return m; };
// ---- narrator presets (dennis = Dennis Caps, the default narrator from the user's photo; roger = the original striped-tee Roger)
export const NARRATORS = {
  dennis: { name: 'Dennis Caps', skin: '#d39a6e', shirt: 'vneck', shirtCol: '#1e2028', sleeve: '#1e2028', pants: '#2a2c38', hair: 'messy', hairCol: '#2a1c16', mole: false, bungi: true, stache: true, shades: true },
  roger: { skin: '#b8794f', shirt: 'stripes', shirtCol: '#dcdcd8', sleeve: '#dcdcd8', pants: '#1e2440', hair: 'chunky', hairCol: '#1a1414', mole: true, bungi: false, stache: false },
};
const NARR = NARRATORS[window.NARRATOR || 'dennis'];
const roger = (f, cx, base, sc) => {
  const env = ENV[f] || 0, mood = moodAt(f), c = capAt(f), curse = c && c.red;
  const m = curse ? 'shout' : mood, open = clamp(env * 1.3) * (m === 'whisper' ? 0.4 : 1);
  const lc = lastCap(f), hit = lc ? Math.exp(-(f - lc.a) / 5) : 0;
  g.save(); g.translate(cx, base); g.scale(sc * (1 + 0.025 * hit), sc * (1 - 0.02 * hit)); g.rotate(0.02 * Math.sin(f * 0.13));
  const N = NARR, skin = N.skin;
  // legs + shorts + shoes
  for (const sx of [-1, 1]) { rr(sx * 52 - 30, -250, 60, 200, 22); fillStroke(skin, 8); rr(sx * 52 - 48, -60, 96, 60, 26); fillStroke('#f4f1ea', 8); }
  rr(-120, -420, 240, 190, 30); fillStroke(N.pants, 8);
  // torso: striped tee
  g.save(); rr(-150, -720, 300, 320, 46); g.clip(); g.fillStyle = N.shirtCol; g.fillRect(-160, -730, 320, 340); if (N.shirt === 'stripes') { g.fillStyle = '#6a6a70'; for (let y = -700; y < -390; y += 52) g.fillRect(-160, y, 320, 24); }
  else { g.beginPath(); g.moveTo(-62, -730); g.lineTo(62, -730); g.lineTo(0, -610); g.closePath(); g.fillStyle = skin; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); } g.restore(); rr(-150, -720, 300, 320, 46); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  // left arm (screen left) holds the notebook; right arm points up and wags
  const wag = 0.12 * Math.sin(f * 0.5) * (m === 'shout' ? 1.6 : 1);
  g.save(); g.translate(-150, -680); g.rotate(0.35); rr(-40, 0, 80, 120, 34); fillStroke(N.sleeve, 8); rr(-34, 100, 68, 150, 30); fillStroke(skin, 8); g.restore();
  notebook(-205, -470, 0.78, -0.18);
  g.save(); g.translate(150, -690); g.rotate(-2.55 + wag); rr(-40, 0, 80, 120, 34); fillStroke(N.sleeve, 8); rr(-34, 100, 68, 150, 30); fillStroke(skin, 8);
  g.beginPath(); g.ellipse(0, 270, 46, 42, 0, 0, 7); fillStroke(skin, 8); rr(-14, 290, 28, 80, 14); fillStroke(skin, 7); g.restore();
  // head (blocky, rounded)
  const hy = -1010, red = m === 'shout' ? 0.35 : m === 'angry' ? 0.15 : 0;
  g.save(); g.translate(0, hy); g.rotate((m === 'shout' ? -0.05 : 0.03) * Math.sin(f * 0.21));
  rr(-180, -150, 360, 330, 70); fillStroke(skin, 10);
  if (red) { g.save(); rr(-180, -150, 360, 330, 70); g.clip(); g.fillStyle = `rgba(220,40,40,${red * 0.45})`; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 115, 95, 55, 30, 0, 0, 7); g.fill(); } g.restore(); }
  // hair: flat black slab + chunky tufts
  if (N.hair === 'messy') { // shaggy: spiky tufts every which way, side locks, fringe over the forehead
    const hc = N.hairCol; for (const [x, y, r] of [[-150, -205, -0.6], [-95, -232, -0.25], [-30, -246, 0.1], [40, -240, 0.35], [105, -226, 0.55], [160, -195, 0.9], [-5, -262, -0.1]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(-36, 40); g.lineTo(0, -62); g.lineTo(36, 40); g.closePath(); fillStroke(hc, 8); g.restore(); }
    rr(-192, -196, 384, 116, 44); fillStroke(hc, 10); for (const sx of [-1, 1]) { rr(sx * 172 - 22, -150, 44, 140, 18); fillStroke(hc, 8); }
    for (const [x, r, l] of [[-120, 0.25, 92], [-50, -0.12, 104], [22, 0.15, 98], [96, -0.22, 86], [150, 0.3, 66]]) { g.save(); g.translate(x, -112); g.rotate(r); g.beginPath(); g.moveTo(-34, -10); g.lineTo(34, -10); g.lineTo(6, l); g.closePath(); fillStroke(hc, 7); g.restore(); } }
  else { rr(-190, -190, 380, 110, 40); fillStroke(N.hairCol, 10); for (let i = 0; i < 5; i++) { rr(-180 + i * 72, -220, 70, 60, 22); fillStroke(N.hairCol, 8); } }
  // brows
  const bA = { shout: 0.45, angry: 0.35, talk: 0.22, smirk: 0.1, laugh: -0.1, smile: -0.12, whisper: 0.15 }[m] ?? 0.2;
  for (const sx of [-1, 1]) { g.save(); g.translate(sx * 80, m === 'laugh' || m === 'smile' ? -40 : -16 + 10 * Math.max(0, bA)); g.rotate(-sx * bA); rr(-60, -20, 120, 40, 16); fillStroke('#1a1414', 0); g.restore(); }
  if (m === 'smirk') { g.save(); g.translate(80, -58); g.rotate(0.25); rr(-55, -15, 110, 30, 14); fillStroke('#1a1414', 0); g.restore(); }
  // eyes (hidden behind the shades when the narrator wears them)
  if (!NARR.shades) for (const sx of [-1, 1]) { if (m === 'laugh') { g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(sx * 80, 30, 30, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); continue; }
    g.beginPath(); g.ellipse(sx * 80, 26, 40, m === 'shout' ? 44 : 34, 0, 0, 7); fillStroke('#ffffff', 8); g.fillStyle = INK; g.beginPath(); g.arc(sx * 80 - sx * 6, 34, m === 'shout' ? 12 : 15, 0, 7); g.fill();
    if (m === 'smirk' && sx < 0) { g.fillStyle = skin; g.fillRect(sx * 80 - 44, -14, 88, 26); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(sx * 80 - 42, 12); g.lineTo(sx * 80 + 42, 12); g.stroke(); } }
  // shades (Dennis Caps): two dark lenses with a shine; they bounce up a little when he shouts
  if (N.shades) { const sy = 24 - (m === 'shout' ? 6 : 0), tilt = m === 'shout' ? -0.04 : m === 'smirk' ? 0.06 : 0; g.save(); g.rotate(tilt);
    for (const sx of [-1, 1]) { rr(sx * 82 - 66, sy - 40, 132, 80, 26); fillStroke('#141418', 9); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(sx * 82 - 44, sy - 28); g.lineTo(sx * 82 - 14, sy - 28); g.lineTo(sx * 82 - 40, sy + 10); g.closePath(); g.fill(); }
    rr(-20, sy - 22, 40, 14, 6); fillStroke('#141418', 5); for (const sx of [-1, 1]) { rr(sx * 148 - (sx > 0 ? 0 : 34), sy - 30, 34, 12, 5); fillStroke('#141418', 4); } g.restore(); }
  // mouth
  const my = 112;
  if (m === 'smile' && open < 0.25) { g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(0, my - 30, 50, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else if (m === 'smirk' && open < 0.25) { g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-50, my); g.quadraticCurveTo(10, my + 14, 60, my - 20); g.stroke(); }
  else { const mw = m === 'shout' ? 90 : m === 'laugh' ? 80 : 62, mh = 10 + open * (m === 'shout' ? 90 : 62) + (m === 'laugh' ? 30 : 0);
    g.beginPath(); if (m === 'laugh' || m === 'smile') { g.moveTo(-mw, my - 10); g.quadraticCurveTo(0, my + mh * 1.6, mw, my - 10); g.closePath(); } else g.ellipse(0, my + mh * 0.3, mw * (0.7 + 0.3 * open), mh / 2 + 4, 0, 0, 7);
    fillStroke('#5a1e28', 9); if (mh > 30) { g.save(); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(-mw, my - 20, mw * 2, 20 + mh * 0.18); if (N.bungi) { g.fillStyle = '#3a1218'; g.fillRect(-4, my - 20, 22, 22 + mh * 0.18); } g.fillStyle = '#f08a8a'; g.beginPath(); g.ellipse(0, my + mh * 0.75, mw * 0.5, mh * 0.25, 0, 0, 7); g.fill(); g.restore(); } }
  // the mole, centred under the mouth
  if (N.mole) { const moleY = m === 'shout' || m === 'laugh' ? my + 40 + open * 70 : my + 44; g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(0, Math.min(moleY, 160), 11, 0, 7); g.fill(); }
  if (N.stache) { g.strokeStyle = 'rgba(42,26,20,0.8)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-52, my - 34); g.quadraticCurveTo(0, my - 50, 52, my - 34); g.stroke(); }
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
    const NM = ['YES-MAN', 'TAGA-KAPE', 'SUMBUNGERO', 'OVERTIME HERO']; let x = 140; g.save(); g.font = `900 26px ${FONT}`;
    const parts = NM.map((n, i) => [n, g.measureText(n).width]); const total = parts.reduce((s, p) => s + p[1], 0) + 3 * 44; x = 540 - total / 2; g.restore();
    parts.forEach(([n, w], i) => { text(n, x + w / 2, 36, 26, cd.hl === i ? '#f7c51e' : '#ffffff', { lw: 6, shadow: false }); x += w; if (i < 3) { text('·', x + 22, 36, 26, '#ffffff', { lw: 5, shadow: false }); x += 44; } });
    text("DENNIS CAPS HARSH TRUTH · 18+ LANG", 540, 78, 22, '#ffffff', { lw: 5, shadow: false });
    if (cd.title) { const ty = cd.titleY || 175, s = back(win(f, ca, ca + 8)); g.save(); g.translate(540, ty); g.scale(s, s); text(cd.title, 0, 0, cd.title.length > 18 ? 66 : 84, '#ffffff', { lw: 16, max: 1000 }); g.restore(); }
  }
  g.save(); g.globalAlpha = 1; cd.draw(f, ca); g.restore();
  text('WHO/ILO 2021 · Westphal & Stern 2007 · Benson, Li & Shue (NBER)', 540, TOP - 22, 20, 'rgba(255,255,255,0.85)', { lw: 4, shadow: false });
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
