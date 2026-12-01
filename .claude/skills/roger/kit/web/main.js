// "<VIDEO TITLE>": harsh-facts style split screen. Top: infographic cards on a sunburst. Bottom: Roger (LUGAR cast) ranting,
// mouth driven by the voice envelope, word-by-word captions (curses in red). All 2D canvas.
const C = document.getElementById('c'), g = C.getContext('2d');
const W = 1080, H = 1920, TOP = 960;
const FONT = '"Nunito Black", "Arial Black", sans-serif', INK = '#1e1a24';
await document.fonts.load('900 64px "Nunito Black"');
const DATA = await (await fetch('data.json')).json();
const ENV = DATA.env, CAPS = DATA.caps;
export const TOTAL = 3789;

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
  const lw = o.lw ?? size * 0.16; if (lw > 0) { g.lineWidth = lw; g.strokeStyle = o.stroke || INK; g.strokeText(t, x, y, mw); } g.fillStyle = col; g.fillText(t, x, y, mw); g.restore(); };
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

// small flat figures for the four classes. kind: datu | maharlika | timawa | alipin | ikaw | q
const FIG = { datu: ['#c2453c', '#f2c440', '#8a3a2a'], maharlika: ['#2b4c9a', '#c9a05a', '#5a4026'], timawa: ['#e8dcc0', '#c9a05a', '#6a8a3a'], alipin: ['#a89a84', null, '#7a6a5a'], ikaw: ['#3f7ad9', null, '#2a3a6a'], q: ['#22222a', null, '#22222a'] };
const fig = (kind, x, y, s = 1, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); const [shirt, acc, pants] = FIG[kind]; const skin = kind === 'q' ? '#22222a' : '#b8794f';
  rr(-22, 30, 18, 62, 8); fillStroke(pants, 5); rr(4, 30, 18, 62, 8); fillStroke(pants, 5);
  rr(-34, -40, 68, 80, 18); fillStroke(shirt, 5);
  if (kind === 'datu') { g.beginPath(); g.moveTo(-34, -36); g.lineTo(-48, 40); g.lineTo(-30, 40); g.closePath(); fillStroke('#8a1a2a', 4); g.beginPath(); g.moveTo(34, -36); g.lineTo(48, 40); g.lineTo(30, 40); g.closePath(); fillStroke('#8a1a2a', 4); rr(-34, -2, 68, 10, 4); fillStroke('#f2c440', 3); }
  if (kind === 'maharlika') { g.beginPath(); g.ellipse(36, 4, 18, 40, 0, 0, 7); fillStroke('#8a5a34', 5); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(36, -30); g.lineTo(36, 38); g.stroke(); }
  if (kind === 'alipin') { rr(-52, -20, 40, 46, 10); fillStroke('#c9b48a', 4); }
  g.beginPath(); g.arc(0, -72, 34, 0, 7); fillStroke(skin, 5);
  if (kind !== 'q') { g.fillStyle = INK; for (const ex of [-12, 12]) { g.beginPath(); g.arc(ex, -74, 4.5, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); if (kind === 'alipin' || o.sad) g.arc(0, -52, 9, 1.15 * Math.PI, 1.85 * Math.PI); else g.arc(0, -64, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else text('?', 0, -72, 44, '#f2c440', { lw: 6, shadow: false });
  if (kind === 'datu') { rr(-38, -118, 76, 34, 14); fillStroke('#c2453c', 4); rr(-38, -96, 76, 9, 4); fillStroke('#f2c440', 3); g.beginPath(); g.moveTo(26, -116); g.lineTo(52, -136); g.lineTo(40, -106); g.closePath(); fillStroke('#c2453c', 4); }
  else if (kind === 'maharlika') { rr(-36, -104, 72, 18, 8); fillStroke('#c2453c', 4); }
  else if (kind === 'timawa') { g.beginPath(); g.moveTo(-56, -88); g.lineTo(0, -122); g.lineTo(56, -88); g.closePath(); fillStroke('#d9b46a', 4); }
  else if (kind !== 'q') { g.beginPath(); g.arc(0, -84, 34, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = INK; g.fill(); }
  g.restore(); };
const podium = (x, y, s, hi, f, a) => { g.save(); g.translate(x, y); g.scale(s, s); const hs = [300, 230, 160, 90], ks = ['datu', 'maharlika', 'timawa', 'alipin'], NM = ['DATU', 'MAHARLIKA', 'TIMAWA', 'ALIPIN'];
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
const options = (x, y, f, starts, hi = -1) => { const L = ['A', 'B', 'C', 'D'], N = ['DATU', 'MAHARLIKA', 'TIMAWA', 'ALIPIN'], col = ['#e2453c', '#2f6fd6', '#e2a82a', '#36b85a'];
  for (let i = 0; i < 4; i++) { const s = pop(f, starts[i]); if (f < starts[i]) continue; const yy = y + i * 118; g.save(); g.translate(x, yy); g.scale(s, s);
    rr(-300, -44, 600, 88, 18); fillStroke(hi === i ? '#f7c51e' : '#ffffff', 8); g.beginPath(); g.arc(-246, 0, 30, 0, 7); fillStroke(col[i], 5); g.restore();
    text(L[i], x - 246 * s, yy + 2, 34 * s, '#ffffff', { lw: 5, shadow: false }); text(N[i], x - 40, yy + 2, 44 * s, INK, { lw: 0, shadow: false, align: 'left' }); } };

// ---------------- the card timeline (top half) ----------------
const K = (a, col, title, draw, o = {}) => ({ a, col, title, draw, ...o });
const CARDS = [
  K(0, '#d93a3a', null, (f, a) => { const s = pop(f, a, 10); g.save(); g.translate(540, 520); g.rotate(-0.06); g.scale(s, s); text('HOY,', 0, -90, 190, '#ffffff', { lw: 26 }); text('ULOL!', 0, 110, 230, '#f7c51e', { lw: 30 }); g.restore(); }, { noHead: true }),
  K(44, '#2f6fd6', 'PILIPINO KA NA NOON?!', (f, a) => idCard(540, 560, pop(f, a), 'PILIPINO')),
  K(119, '#2f6fd6', 'HINDI PA USO!', (f, a) => { idCard(540, 520, 1, 'PILIPINO', pop(f, a + 4)); if (f >= 160) pill('BAGO DUMATING ANG KASTILA', 540, 820, 34); }),
  K(218, '#e2802a', 'BARANGAY LANG!', (f, a) => { boat(540, 560, pop(f, a)); if (f >= 295) { const s = pop(f, 295); for (let i = 0; i < 5; i++) fig(i % 2 ? 'timawa' : 'ikaw', 180 + i * 180, 830, 0.62 * s); } if (f >= 342) { pill('+ ISANG PINUNO', 540, 340, 40, '#7a4ad0'); } }),
  K(391, '#7a4ad0', 'APAT NA URI NG TAO', (f, a) => { const s = pop(f, a); g.save(); g.translate(540, 470); g.scale(s, s); rr(-110, -110, 220, 220, 24); fillStroke('#ffffff', 9); text('4', 0, 8, 170, INK, { lw: 0, shadow: false }); g.restore();
    for (let i = 0; i < 4; i++) if (f >= 450 + i * 12) fig('q', 270 + i * 180, 820, 0.85 * pop(f, 450 + i * 12)); }),
  K(513, '#2aa89a', 'ISA KA DOON!', (f, a) => podium(540, 890, 1.0, 0, f, a)),
  K(544, '#36a85a', 'HULAAN MO!', (f, a) => { options(560, 330, f, [576, 598, 626, 682]); const t = clamp((f - 576) / 140); if (f > 576) { g.beginPath(); g.arc(540, 870, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - t)); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.stroke(); text(String(Math.max(0, Math.ceil(5 * (1 - t)))), 540, 872, 50, '#ffffff', { lw: 8 }); } }),
  K(714, '#4a3a7a', 'DI MO ALAM, NO?!', (f, a) => { fig('ikaw', 540, 760, 1.6 * pop(f, a), { sad: true }); for (let i = 0; i < 3; i++) text('?', 420 + i * 120, 420 - 30 * Math.sin(f * 0.15 + i), 100, '#f7c51e', { lw: 14 }); }),
  K(778, '#2a4a8a', 'MABAIT AKO NGAYON…', (f, a) => chest(540, 620, 1.4 * pop(f, a))),
  K(838, '#e2802a', 'ISA-ISAHIN NATIN!', (f, a) => { const ks = ['datu', 'maharlika', 'timawa', 'alipin']; for (let i = 0; i < 4; i++) { const s = pop(f, a + i * 8); g.save(); g.translate(195 + i * 230, 420); g.scale(s, s); rr(-70, -70, 140, 140, 20); fillStroke('#ffffff', 8); g.restore(); text(String(i + 1), 195 + i * 230, 422, 100 * s, INK, { lw: 0, shadow: false }); fig(ks[i], 195 + i * 230, 760, 0.95 * s); } }),
  // ---- 1: datu
  K(900, '#e2b23a', 'DATU!', (f, a) => { pill('NUMBER ONE', 540, 175, 40); podium(540, 900, 1.0, 1, f, a - 20); if (f >= 956) stamp('NASA TUKTOK!', 540, 330, 60, '#c2453c', -0.12, pop(f, 956)); }, { hl: 0, titleY: 260 }),
  K(993, '#c2453c', 'SIYA ANG LAHAT!', (f, a) => { fig('datu', 540, 760, 2.0 * pop(f, a)); const L = [['BATAS', 993], ['HUKOM', 1028], ['HENERAL', 1059]]; L.forEach(([t, s0], i) => { if (f >= s0) pill(t, [230, 540, 850][i], 330, 44 * pop(f, s0), ['#2f6fd6', '#7a4ad0', '#36a85a'][i]); }); }, { hl: 0 }),
  K(1098, '#c2453c', 'ISANG SALITA LANG!', (f, a) => { fig('datu', 380, 780, 1.9); bubble(700, 470, 1.3 * pop(f, a + 4), 'TAPOS!'); if (f >= 1137) stamp('USAPAN: SARADO', 540, 880, 44, '#c2453c', -0.08, pop(f, 1137)); }, { hl: 0 }),
  K(1180, '#e2b23a', 'ANGKAN NG MAGINOO', (f, a) => { for (let i = 0; i < 3; i++) fig('datu', 270 + i * 270, 760 - (i === 1 ? 60 : 0), 1.2 * pop(f, a + i * 6)); }, { hl: 0 }),
  K(1238, '#4a3a7a', 'IKAW?', (f, a) => { rr(250, 560, 580, 200, 30); fillStroke('#3f7ad9', 8); rr(250, 520, 160, 120, 30); fillStroke('#ffffff', 8); g.beginPath(); g.arc(330, 560, 50, 0, 7); fillStroke('#b8794f', 6);
    text('Z', 450 + 10 * Math.sin(f * 0.2), 460, 70, '#ffffff', { lw: 10 }); text('Z', 530, 380 + 10 * Math.sin(f * 0.2 + 1), 90, '#ffffff', { lw: 12 }); text('Z', 630, 290, 110, '#ffffff', { lw: 14 });
    if (f >= 1263) pill('ANGKAN NG TAMAD BUMANGON', 540, 880, 38, '#e2453c'); }, { hl: 0 }),
  // ---- 2: maharlika
  K(1366, '#2aa89a', 'MAHARLIKA!', (f, a) => { pill('NUMBER TWO', 540, 175, 40); podium(540, 900, 1.0, 2, f, a - 20); }, { hl: 1, titleY: 260 }),
  K(1428, '#2b4c9a', 'MALAYANG MANDIRIGMA', (f, a) => { fig('maharlika', 540, 740, 2.0 * pop(f, a)); if (f >= 1482) { stamp('BUWIS', 840, 420, 54, '#2b4c9a', 0.1, pop(f, 1482)); if (f >= 1490) xMark(840, 420, 170 * pop(f, 1490)); } }, { hl: 1 }),
  K(1512, '#8a3a2a', 'PAG MAY GERA…', (f, a) => { fig('datu', 330, 780, 1.6); fig('maharlika', 560, 790, 1.5 * pop(f, 1549)); fig('maharlika', 760, 800, 1.4 * pop(f, 1556)); if (f >= 1593) stamp('SARILING GASTOS!', 540, 380, 58, '#c2453c', -0.1, pop(f, 1593)); }, { hl: 1 }),
  K(1652, '#2b4c9a', 'WALANG SWELDO!', (f, a) => { calendar(330, 600, 1.3 * pop(f, a), '₱0', 'SWELDO'); if (f >= 1683) { bubble(760, 520, 1.1 * pop(f, 1683), 'REKLAMO?'); xMark(760, 520, 160 * pop(f, 1690)); } }, { hl: 1 }),
  K(1720, '#4a3a7a', 'IKAW?', (f, a) => { calendar(330, 600, 1.2 * pop(f, 1739), 'LATE', 'SWELDO'); if (f >= 1777) { g.save(); g.translate(760, 600); g.rotate(0.08); g.scale(pop(f, 1777), pop(f, 1777)); rr(-130, -170, 260, 340, 14); fillStroke('#ffffff', 8); text('RESIGN', 0, -110, 46, '#c2453c', { lw: 0, shadow: false }); for (let i = 0; i < 5; i++) { rr(-90, -40 + i * 40, 180, 12, 6); g.fillStyle = '#dfe6ee'; g.fill(); } g.restore(); }
    if (f >= 1814) stamp('INUTIL', 540, 880, 60, '#c2453c', -0.08, pop(f, 1814)); }, { hl: 1 }),
  // ---- 3: timawa
  K(1843, '#36a85a', 'TIMAWA!', (f, a) => { pill('NUMBER THREE', 540, 175, 40); podium(540, 900, 1.0, 3, f, a - 20); }, { hl: 2, titleY: 260 }),
  K(1904, '#6a9a3a', 'MALAYA RIN', (f, a) => { fig('timawa', 540, 760, 2.0 * pop(f, a)); if (f >= 1935) pill('KARANIWANG TAO', 540, 900, 40, '#2b4c9a'); check(840, 420, 140 * pop(f, a + 6)); }, { hl: 2 }),
  K(1979, '#c9902a', 'MAY AMBAG SA DATU', (f, a) => { fig('timawa', 300, 780, 1.6); fig('datu', 790, 780, 1.6); g.save(); g.lineWidth = 16; g.strokeStyle = INK; g.beginPath(); g.moveTo(440, 600); g.lineTo(640, 600); g.stroke(); g.lineWidth = 10; g.strokeStyle = '#f7c51e'; g.stroke(); g.restore();
    if (f >= 2029) pill('TRABAHO SA BUKID NIYA', 540, 380, 40, '#36a85a'); }, { hl: 2 }),
  K(2077, '#2f6fd6', 'PAG TINAWAG KA…', (f, a) => { g.save(); g.translate(540, 600); g.scale(pop(f, a), pop(f, a)); rr(-170, -300, 340, 600, 40); fillStroke('#22222a', 8); rr(-150, -260, 300, 520, 20); fillStroke('#f4f6fb', 0); g.restore();
    if (f >= 2080) bubble(500, 420, 0.9, 'TULONG!'); if (f >= 2110) bubble(560, 560, 0.9, 'OO, SIGE!', '#bff0c8'); if (f >= 2143) { text('Seen ✓✓', 600, 680, 40, '#7a8aa0', { lw: 0, shadow: false }); xMark(600, 680, 200 * pop(f, 2150)); } }, { hl: 2 }),
  // ---- 4: alipin
  K(2205, '#8a1a1a', 'ANG PINAKAMASAKIT…', (f, a) => { const s = pop(f, a); g.save(); g.translate(540, 600); g.scale(s, s); g.beginPath(); g.moveTo(0, -200); g.lineTo(220, 170); g.lineTo(-220, 170); g.closePath(); fillStroke('#f7c51e', 14); g.restore(); text('!', 540, 640, 230 * s, INK, { lw: 0, shadow: false }); }, { hl: 3 }),
  K(2260, '#36a85a', 'ALIPIN!', (f, a) => { pill('NUMBER FOUR', 540, 175, 40); podium(540, 900, 1.0, 4, f, a - 30); if (f >= 2291) { text('IKAW ↓', 880 - 10 * Math.sin(f * 0.4), 460, 50, '#f7c51e', { lw: 10 }); } }, { hl: 3, titleY: 260 }),
  K(2322, '#2a4a8a', "SABI KO SA'YO!", (f, a) => chest(540, 680, 1.4, ss(win(f, a + 4, a + 20)), 'SAGOT', 'ALIPIN'), { hl: 3 }),
  K(2373, '#7a4ad0', 'DALAWANG KLASE', (f, a) => { house(300, 700, 1.0 * pop(f, 2410)); pill('NAMAMAHAY', 300, 860, 36, '#2f6fd6'); if (f >= 2503) { g.save(); g.translate(760, 640); g.scale(pop(f, 2503), pop(f, 2503)); g.beginPath(); g.arc(0, 0, 130, 0, 7); fillStroke('#e9d6a0', 8); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 130, -Math.PI / 2, Math.PI / 2); g.closePath(); fillStroke('#c2453c', 6); g.restore(); text('½ ANI', 760, 640, 50, '#ffffff', { lw: 10 }); pill('SA AMO!', 760, 860, 36, '#c2453c'); } }, { hl: 3 }),
  K(2638, '#5a2a7a', 'SAGIGILID', (f, a) => { house(380, 760, 1.6, true); fig('alipin', 760, 800, 1.3 * pop(f, a + 8)); if (f >= 2742) tagPrice(800, 520, 1.3 * pop(f, 2742), 'IBENTA!'); }, { hl: 3 }),
  K(2785, '#8a1a1a', 'PARANG KALABAW!', (f, a) => { carabao(480, 680, 1.6 * pop(f, a)); tagPrice(780, 460, 1.2, '₱₱₱'); }, { hl: 3 }),
  K(2840, '#4a3a7a', 'PAANO KA NAGING ALIPIN?', (f, a) => { fig('q', 540, 760, 1.8 * pop(f, a)); if (f >= 2948) { notebook(540, 560, 2.0 * pop(f, 2948), -0.08); stamp('UTANG!', 540, 860, 80, '#c2453c', -0.1, pop(f, 2952)); } }, { hl: 3 }),
  K(2978, '#c2453c', 'HINDI NAKABAYAD?', (f, a) => { fig('alipin', 420, 780, 1.8 * pop(f, 3013)); if (f >= 3042) fig('alipin', 680, 820, 1.2 * pop(f, 3042)); if (f >= 3072) pill('PATI ANAK, DAMAY!', 540, 380, 44, '#22222a'); }, { hl: 3 }),
  K(3093, '#36a85a', 'PERO ALAM MO ANG MAGANDA?', (f, a) => { notebook(540, 600, 1.8 * pop(f, a), -0.06); if (f >= 3142) stamp('BAYAD NA', 540, 600, 74, '#36b85a', -0.2, pop(f, 3142)); if (f >= 3196) { pill('MALAYA KA ULIT!', 540, 880, 46, '#36b85a'); check(840, 380, 140 * pop(f, 3196)); } }, { hl: 3 }),
  K(3235, '#e2802a', 'TINGNAN MO…', (f, a) => { g.save(); g.translate(330, 620); g.scale(pop(f, a), pop(f, a)); rr(-190, -150, 380, 300, 14); fillStroke('#c9a46a', 8); rr(-210, -210, 420, 80, 12); fillStroke('#2f8a4a', 7); g.restore(); text('TINDAHAN', 330, 450, 40, '#f4ecc0', { lw: 0, shadow: false }); notebook(330, 660, 1.0);
    if (f >= 3311) calendar(780, 620, 1.3 * pop(f, 3311), '12', 'HULUGAN'); }),
  K(3366, '#8a1a1a', "KUNG NOON PA 'YAN…", (f, a) => { notebook(540, 600, 1.9, 0.06); if (f >= 3398) stamp('ALIPIN KA NA!', 540, 620, 80, '#c2453c', -0.15, pop(f, 3398)); }),
  K(3452, '#36a85a', 'IKAW, ANO KA NOON?!', (f, a) => options(560, 360, f, [3516, 3541, 3572, 3596])),
  K(3626, '#d94a8a', 'I-COMMENT MO!', (f, a) => { rr(140, 440, 800, 140, 30); fillStroke('#ffffff', 9); g.beginPath(); g.arc(220, 510, 40, 0, 7); fillStroke('#9aa4b0', 5); const t = 'ALIPIN'.slice(0, clamp(Math.floor((f - a) / 4), 0, 6)); text(t + ((f >> 3) % 2 ? '|' : ''), 290, 512, 60, INK, { lw: 0, shadow: false, align: 'left' }); pill('A, B, C O D?', 540, 760, 44, '#22222a', '#f7c51e'); }),
  K(3661, '#d93a3a', 'BAYARAN MO NA!', (f, a) => { const ks = ['datu', 'maharlika', 'timawa', 'alipin']; ks.forEach((k2, i) => fig(k2, 200 + i * 230, 640, 1.2 * pop(f, a + i * 5))); const s = pop(f, 3700); g.save(); g.translate(540, 870); g.scale(s, s); pill('+ FOLLOW', 0, 0, 56, '#e2453c'); g.restore(); }),
];
const cardAt = (f) => { let c = CARDS[0]; for (const k of CARDS) if (f >= k.a) c = k; return c; };

// ---------------- Roger (bottom half) ----------------
const capAt = (f) => CAPS.find((c) => f >= c.a && f < c.b + 1);
const lastCap = (f) => { let c = null; for (const k of CAPS) if (k.a <= f) c = k; return c; };
const MOODS = [[0, 'shout'], [44, 'smirk'], [119, 'angry'], [295, 'talk'], [513, 'angry'], [544, 'shout'], [576, 'talk'], [714, 'smirk'], [778, 'talk'], [900, 'shout'], [993, 'talk'], [1238, 'smirk'], [1335, 'shout'], [1366, 'shout'], [1428, 'talk'], [1720, 'smirk'],
  [1814, 'shout'], [1843, 'shout'], [1904, 'talk'], [2077, 'angry'], [2124, 'shout'], [2143, 'smirk'], [2205, 'whisper'], [2260, 'shout'], [2291, 'laugh'], [2373, 'talk'], [2685, 'angry'], [2785, 'shout'], [2840, 'talk'], [2948, 'shout'], [2978, 'angry'], [3093, 'smile'], [3235, 'smirk'],
  [3398, 'shout'], [3452, 'talk'], [3626, 'shout'], [3661, 'laugh']];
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
    const NM = ['DATU', 'MAHARLIKA', 'TIMAWA', 'ALIPIN']; let x = 140; g.save(); g.font = `900 26px ${FONT}`;
    const parts = NM.map((n, i) => [n, g.measureText(n).width]); const total = parts.reduce((s, p) => s + p[1], 0) + 3 * 44; x = 540 - total / 2; g.restore();
    parts.forEach(([n, w], i) => { text(n, x + w / 2, 36, 26, cd.hl === i ? '#f7c51e' : '#ffffff', { lw: 6, shadow: false }); x += w; if (i < 3) { text('·', x + 22, 36, 26, '#ffffff', { lw: 5, shadow: false }); x += 44; } });
    text('MGA FACT NI ROGER · 18+ LANG', 540, 78, 22, '#ffffff', { lw: 5, shadow: false });
    if (cd.title) { const ty = cd.titleY || 175, s = back(win(f, ca, ca + 8)); g.save(); g.translate(540, ty); g.scale(s, s); text(cd.title, 0, 0, cd.title.length > 18 ? 66 : 84, '#ffffff', { lw: 16, max: 1000 }); g.restore(); }
  }
  g.save(); g.globalAlpha = 1; cd.draw(f, ca); g.restore();
  text('Ayon sa mga tala noong 1500s (Plasencia, 1589; W. H. Scott)', 540, TOP - 22, 20, 'rgba(255,255,255,0.85)', { lw: 4, shadow: false });
  // card change flash
  if (f - ca < 4 && ci > 0) { g.fillStyle = `rgba(255,255,255,${0.35 * (1 - (f - ca) / 4)})`; g.fillRect(0, 0, W, TOP); }
  // bottom: stripes + Roger + caption
  stripes(shade(cd.col, 0.62), TOP, H - TOP);
  g.fillStyle = INK; g.fillRect(0, TOP - 4, W, 8);
  const c = capAt(f) || null, lc = lastCap(f);
  const side = lc ? (CAPS.indexOf(lc) >> 2) % 2 : 0;            // Roger swaps sides every few captions, like a jump cut
  const rx = side ? 250 : 830;
  g.save(); g.beginPath(); g.rect(0, TOP + 4, W, H - TOP); g.clip(); roger(f, rx, H + 60, 0.66); g.restore();
  if (c) { const s = 0.86 + 0.14 * ss(win(f, c.a, c.a + 2.1)); const t = c.t.replace(/[,.:;"]+/g, '').replace(/…$/, '…');
    const cx = side ? 700 : 380; g.save(); g.translate(cx, 1700); g.scale(s, s); text(t, 0, 0, t.length > 10 ? 80 : 108, c.red ? '#e2453c' : '#f7c51e', { lw: 20, max: 560 }); g.restore(); }
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
