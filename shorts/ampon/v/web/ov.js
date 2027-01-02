// "Isang View": 2D phone/app overlays drawn over the 3D frame. Items: { a, b, k: kind, ...params }.
// Layout rule: overlays live in the lower band (comments, chips) or take the whole screen (analytics, profile);
// shots that carry a lower-band overlay keep the faces in the upper half, so nothing sits on a face.
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const backE = (t, s = 1.6) => { t = cl(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const INK = '#1d1420', RED = '#ff3a5c', CYAN = '#3ad8e8';
const W = 1080, Hh = 1920;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fitF = (g, t, maxW, px, font = 'LG') => { let s = px; g.font = `${s}px ${font}`; while (g.measureText(t).width > maxW && s > 10) { s -= 2; g.font = `${s}px ${font}`; } return s; };
const txt = (g, t, x, y, px, col = '#fff', maxW = 960, o = {}) => { const s = fitF(g, t, maxW, px, o.font || 'LG'); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (o.ow !== 0) { g.lineWidth = s * (o.ow ?? 0.18); g.strokeStyle = o.oc || INK; g.strokeText(t, x, y + s * 0.06); } g.fillStyle = col; g.fillText(t, x, y + s * 0.06); return s; };
const plain = (g, t, x, y, px, col, maxW, align = 'left', weight = 'bold') => { let s = px; g.font = `${weight} ${s}px Arial`; while (g.measureText(t).width > maxW && s > 10) { s -= 1; g.font = `${weight} ${s}px Arial`; } g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); };
/** word-wrap plain text into lines no wider than maxW */
const wrap = (g, t, px, maxW, weight = '') => { g.font = `${weight} ${px}px Arial`; const out = []; let line = ''; for (const w of t.split(' ')) { const tr = line ? line + ' ' + w : w; if (g.measureText(tr).width > maxW && line) { out.push(line); line = w; } else line = tr; } if (line) out.push(line); return out; };
const heart = (g, x, y, r, col) => { g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath(); g.moveTo(0, r * 0.9); g.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.7, -r * 1.1, 0, -r * 0.4); g.bezierCurveTo(r * 0.7, -r * 1.1, r * 1.4, -r * 0.1, 0, r * 0.9); g.fill(); g.restore(); };
const bubble = (g, x, y, r) => { g.save(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 0.82, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - r * 0.4, y + r * 0.6); g.lineTo(x - r * 0.7, y + r * 1.0); g.lineTo(x - r * 0.05, y + r * 0.75); g.fill(); g.restore(); };
const share = (g, x, y, r) => { g.save(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - r, y + r * 0.6); g.quadraticCurveTo(x - r * 0.6, y - r * 0.5, x + r * 0.2, y - r * 0.4); g.lineTo(x + r * 0.2, y - r * 0.9); g.lineTo(x + r, y - r * 0.1); g.lineTo(x + r * 0.2, y + r * 0.6); g.lineTo(x + r * 0.2, y + r * 0.1); g.quadraticCurveTo(x - r * 0.4, y + r * 0.05, x - r, y + r * 0.6); g.fill(); g.restore(); };
const eye = (g, x, y, r, col = '#fff') => { g.save(); g.strokeStyle = col; g.lineWidth = r * 0.22; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y - r * 0.9, x + r, y); g.quadraticCurveTo(x, y + r * 0.9, x - r, y); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r * 0.32, 0, 7); g.fill(); g.restore(); };
/** round avatar: a simple cartoon face (Papa: green cap; Paolo: red cap; others: hair colour) */
const avatar = (g, x, y, r, who = 'papa') => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = who === 'papa' ? '#f2c230' : who === 'paolo' ? '#3ad8e8' : '#f28ab8'; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  const sk = who === 'papa' ? '#a86c44' : who === 'paolo' ? '#c98a5e' : '#e0b090'; g.fillStyle = sk; g.beginPath(); g.arc(x, y + r * 0.2, r * 0.62, 0, 7); g.fill();
  if (who === 'papa') { g.fillStyle = '#5a6a3a'; g.beginPath(); g.arc(x, y - r * 0.05, r * 0.64, Math.PI, 0); g.fill(); g.fillRect(x - r * 0.1, y - r * 0.1, r * 0.85, r * 0.13); }
  else if (who === 'paolo') { g.fillStyle = '#d2384a'; g.beginPath(); g.arc(x, y - r * 0.05, r * 0.64, Math.PI, 0); g.fill(); g.fillRect(x - r * 0.1, y - r * 0.1, r * 0.85, r * 0.13); }
  else { g.fillStyle = '#3a2018'; g.beginPath(); g.arc(x, y, r * 0.68, Math.PI * 1.05, -0.05); g.fill(); }
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.22, y + r * 0.18, r * 0.08, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = r * 0.07; g.beginPath(); g.arc(x, y + r * 0.35, r * 0.2, 0.2, Math.PI - 0.2); g.stroke(); g.restore();
  g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const shade = (g, y0, y1, a0, a1) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(0,0,0,${a0})`); gr.addColorStop(1, `rgba(0,0,0,${a1})`); g.fillStyle = gr; g.fillRect(0, y0, W, y1 - y0); };

// ---- the short-video app frame around the 3D picture (right icon rail + bottom caption) ----
const appFrame = (g, o, t) => { const al = ss(t * 4); g.save(); g.globalAlpha = al;
  shade(g, 0, 230, 0.45, 0); shade(g, 1560, Hh, 0, 0.55);
  plain(g, 'Sinusundan', W / 2 - 120, 110, 34, 'rgba(255,255,255,0.7)', 260, 'center'); plain(g, 'Para sa\'yo', W / 2 + 120, 110, 36, '#fff', 260, 'center'); g.fillStyle = '#fff'; g.fillRect(W / 2 + 80, 140, 80, 5);
  const x = 985; avatar(g, x, 1070, 46, o.who || 'paolo');
  heart(g, x, 1215, 38, o.liked ? RED : '#fff'); plain(g, o.likes ?? '3', x, 1275, 30, '#fff', 140, 'center');
  bubble(g, x, 1355, 36); plain(g, o.comments ?? '1', x, 1415, 30, '#fff', 140, 'center');
  share(g, x, 1495, 34); plain(g, o.shares ?? '0', x, 1555, 30, '#fff', 140, 'center');
  plain(g, '@' + (o.user || 'paolo.galaw'), 60, 1700, 40, '#fff', 800);
  for (const [i, ln] of wrap(g, o.cap || '', 34, 820).slice(0, 2).entries()) plain(g, ln, 60, 1760 + i * 46, 34, '#fff', 840, 'left', '');
  if (o.views != null) { eye(g, 78, 1650, 24); plain(g, o.views + ' views', 120, 1650, 34, '#fff', 500); }
  g.restore(); };

// ---- comment sheet (slides up from the bottom; lower ~45% of the frame only) ----
const commentSheet = (g, o, t, tl) => { const k = backE(ss(t * 3.2)), top = 1060, y0 = Hh - (Hh - top) * k; g.save();
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y0 - 6, W, 6); g.fillStyle = '#fbfbfb'; rr(g, 0, y0, W, Hh - top + 80, 44); g.fill();
  g.fillStyle = '#d8d8d8'; rr(g, W / 2 - 50, y0 + 18, 100, 10, 5); g.fill();
  plain(g, (o.count ?? o.rows.length) + ' comments', W / 2, y0 + 70, 34, '#222', 600, 'center');
  let y = y0 + 140;
  o.rows.forEach((r, i) => { const ap = ss((tl - (r.at ?? 0)) * 3); if (ap <= 0) return; g.globalAlpha = ap;
    avatar(g, 100, y + 40, 44, r.who || 'papa'); plain(g, r.name || 'Papa_Jun_Jeep', 170, y + 10, 32, '#8a8a8a', 700);
    const lines = wrap(g, r.text, r.big ? 46 : 40, 820, r.big ? 'bold' : ''); lines.forEach((ln, j) => plain(g, ln, 170, y + 62 + j * (r.big ? 56 : 50), r.big ? 46 : 40, r.hl && j === lines.length - 1 && r.sign ? '#222' : '#222', 860, 'left', r.big ? 'bold' : ''));
    heart(g, 1000, y + 40, 20, r.liked ? RED : '#bbbbbb');
    if (r.del) { const d = ss((tl - r.del) * 4); if (d > 0) { g.fillStyle = `rgba(230,40,60,${0.85 * d})`; rr(g, 40, y - 14, W - 80, 64 + lines.length * 52, 24); g.fill(); plain(g, 'Burahin', W / 2, y + 30 + lines.length * 24, 44, `rgba(255,255,255,${d})`, 400, 'center'); } }
    g.globalAlpha = 1; y += 110 + lines.length * (r.big ? 56 : 50); });
  g.restore(); };

// ---- notification toast at the top ----
const toast = (g, o, t) => { const k = backE(ss(t * 4)), y = -160 + 260 * k; g.save(); g.fillStyle = 'rgba(30,30,36,0.94)'; rr(g, 40, y, W - 80, 150, 36); g.fill();
  avatar(g, 120, y + 75, 46, o.who || 'papa'); plain(g, o.title || 'Papa_Jun_Jeep', 190, y + 45, 32, '#fff', 800); plain(g, o.text, 190, y + 100, 34, '#e8e8e8', 820, 'left', ''); g.restore(); };

// ---- big views chip (center lower band) ----
const viewsChip = (g, o, t) => { const k = backE(ss(t * 3)); g.save(); g.translate(W / 2, o.y ?? 1500); g.scale(k, k);
  g.fillStyle = 'rgba(20,20,26,0.9)'; rr(g, -330, -95, 660, 190, 95); g.fill(); g.lineWidth = 8; g.strokeStyle = o.col || CYAN; g.stroke();
  eye(g, -210, 0, 54, o.col || CYAN); txt(g, o.text, 70, 0, 96, '#fff', 400, { ow: 0 }); g.restore(); };

// ---- floating chant / laugh words (upper area, never on faces: placed by the shot) ----
const words = (g, o, t) => { (o.items || []).forEach(([s, x, y, px, col, rot], i) => { const k = backE(ss((t * (o.dur || 1) - i * 0.12) * 3.5)); if (k <= 0) return; g.save(); g.translate(x, y + Math.sin(t * 9 + i) * 6); g.rotate((rot || 0) * Math.PI / 180); g.scale(k, k); txt(g, s, 0, 0, px, col || '#fff', 980); g.restore(); }); };

// ---- name tag (lower third) ----
const nameTag = (g, o, t) => { const k = ss(t * 4) * ss((1 - t) * 6); g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(29,20,32,0.88)'; rr(g, 60, o.y ?? 1640, 600, 150, 28); g.fill(); g.fillStyle = o.col || '#f2c230'; rr(g, 60, o.y ?? 1640, 18, 150, 8); g.fill();
  txt(g, o.name, 100, (o.y ?? 1640) + 52, 58, '#fff', 540, { align: 'left', ow: 0 }); plain(g, o.sub, 100, (o.y ?? 1640) + 112, 34, '#e8e0c8', 540, 'left', ''); g.restore(); };

// ---- block / unblock dialog (center card; the shot behind is a phone close-up, no faces) ----
const dialog = (g, o, t, tl) => { const k = backE(ss(t * 3.5)); g.save(); g.fillStyle = `rgba(0,0,0,${0.5 * ss(t * 3)})`; g.fillRect(0, 0, W, Hh);
  g.translate(W / 2, 960); g.scale(k, k); g.fillStyle = '#fff'; rr(g, -420, -300, 840, 600, 44); g.fill();
  avatar(g, 0, -170, 80, 'papa'); plain(g, o.title, 0, -40, 44, '#111', 760, 'center'); plain(g, o.text, 0, 30, 32, '#666', 760, 'center', '');
  const pr = o.press != null ? ss((tl - o.press) * 5) : 0; g.fillStyle = pr > 0 ? `rgb(${200 - 60 * pr},${30},${50})` : RED; rr(g, -360, 100, 720, 110, 55); g.fill();
  plain(g, o.btn, 0, 156, 44, '#fff', 600, 'center'); plain(g, 'Kanselahin', 0, 250, 36, '#888', 600, 'center', ''); g.restore(); };

// ---- analytics screen (full screen) ----
const analytics = (g, o, t, tl) => { g.save(); g.globalAlpha = ss(t * 5); g.fillStyle = '#121218'; g.fillRect(0, 0, W, Hh); { const z = 1 + 0.08 * ss(t), dy = 6 * Math.sin(tl * 1.3); g.translate(W / 2, 700 + dy); g.scale(z, z); g.translate(-W / 2, -700); }
  plain(g, 'Analytics', 70, 150, 64, '#fff', 800); plain(g, 'Huling 2 taon · @paolo.galaw', 70, 225, 34, '#9a9aa8', 900, 'left', '');
  g.fillStyle = '#1e1e28'; rr(g, 60, 300, 960, 330, 36); g.fill(); plain(g, 'Kabuuang views', 110, 370, 36, '#9a9aa8', 600, 'left', ''); txt(g, '2,486', 110, 470, 130, '#fff', 700, { align: 'left', ow: 0 });
  for (let i = 0; i < 24; i++) { const h = 30 + 60 * Math.abs(Math.sin(i * 1.7)) + (i % 5) * 8; g.fillStyle = '#3a3a4a'; g.fillRect(560 + i * 18, 590 - h, 12, h); }
  plain(g, 'Sino ang pinakamadalas manood', 70, 720, 40, '#fff', 940);
  const rows = [['Papa_Jun_Jeep', 1243, 'papa'], ['janine.c', 61, 'girl'], ['marco_10', 38, 'paolo'], ['bea.rizal', 22, 'girl'], ['iba pa', 1122, 'girl']];
  rows.forEach(([n, v, w], i) => { const y = 820 + i * 150, ap = ss((tl - i * 0.25) * 3); g.globalAlpha = ap; const hl = i === 0 && o.hl != null && tl > o.hl;
    if (hl) { g.fillStyle = 'rgba(58,216,232,0.16)'; rr(g, 40, y - 62, 1000, 124, 30); g.fill(); g.lineWidth = 6; g.strokeStyle = CYAN; g.stroke(); }
    if (i < 4) avatar(g, 120, y, 48, w); plain(g, n, i < 4 ? 190 : 80, y - 18, 40, '#fff', 520); const bw = 520 * Math.min(1, v / 1300) * ss((tl - i * 0.25 - 0.2) * 2);
    g.fillStyle = i === 0 ? CYAN : '#5a5a6a'; rr(g, i < 4 ? 190 : 80, y + 20, Math.max(12, bw), 22, 11); g.fill(); plain(g, v.toLocaleString(), 1010, y, 42, i === 0 ? CYAN : '#bbbbc8', 300, 'right'); });
  g.globalAlpha = 1; if (o.hl != null && tl > o.hl) { const k = backE(ss((tl - o.hl) * 3)); g.save(); g.translate(W / 2, 1640); g.scale(k, k); txt(g, 'HALOS KALAHATI!', 0, 0, 92, '#f2c230', 960); g.restore(); }
  g.restore(); };

// ---- profile screen (full screen) with Papa's one video; its thumbnail is the live 3D frame ----
const profile = (g, o, t, tl, src) => { g.save(); g.globalAlpha = ss(t * 5); g.fillStyle = '#fbfbfb'; g.fillRect(0, 0, W, Hh);
  plain(g, '‹', 60, 120, 70, '#111', 80); plain(g, 'Papa_Jun_Jeep', W / 2, 120, 44, '#111', 700, 'center');
  avatar(g, W / 2, 330, 120, 'papa'); plain(g, '@Papa_Jun_Jeep', W / 2, 500, 40, '#111', 800, 'center');
  [['1', 'Sinusundan'], ['3', 'Followers'], ['0', 'Likes']].forEach(([n, l], i) => { const x = W / 2 + (i - 1) * 260; plain(g, n, x, 590, 48, '#111', 200, 'center'); plain(g, l, x, 640, 30, '#888', 240, 'center', ''); });
  plain(g, 'Tsuper ng San Roque - Bayan. Tatay ni Paolo.', W / 2, 720, 32, '#444', 940, 'center', '');
  g.fillStyle = '#e8e8e8'; g.fillRect(0, 780, W, 4); g.fillStyle = '#111'; g.fillRect(W / 2 - 60, 780, 120, 6);
  // the one video tile: the 3D frame behind (Papa practising) drawn into the tile
  const tx = 30, ty = 810, tw = 340, th = 600, z = o.open != null ? ss((tl - o.open) * 1.8) : 0;
  const X0 = tx + (0 - tx) * z, Y0 = ty + (0 - ty) * z, Wd = tw + (W - tw) * z, Ht = th + (Hh - th) * z;
  g.save(); rr(g, X0, Y0, Wd, Ht, 18 * (1 - z)); g.clip(); g.drawImage(src, 0, 0, W, Hh, X0, Y0, Wd, Ht); g.restore();
  if (z < 0.5) { g.globalAlpha = 1 - z * 2; g.save(); g.translate(tx + 20, ty + th - 40); plain(g, '▶ 1', 0, 0, 34, '#fff', 200); g.restore(); g.globalAlpha = 1;
    for (let i = 1; i < 3; i++) { g.fillStyle = '#eeeeee'; rr(g, tx + i * (tw + 10), ty, tw, th, 18); g.fill(); } plain(g, 'Iisang video lang', W / 2 + 180, ty + th / 2, 36, '#aaaaaa', 600, 'center', ''); }
  g.restore(); };

// ---- final caption on Papa's video (lower band) ----
const capCard = (g, o, t) => { const k = ss(t * 2.5); g.save(); g.globalAlpha = k; shade(g, 1280, Hh, 0, 0.75);
  plain(g, '@Papa_Jun_Jeep', 60, 1440, 42, '#fff', 800); const lines = wrap(g, o.text, 52, 940, 'bold'); lines.forEach((ln, i) => plain(g, ln, 60, 1520 + i * 66, 52, '#fff', 960, 'left', 'bold'));
  plain(g, '♪  orihinal na tunog - Papa_Jun_Jeep', 60, 1540 + lines.length * 66, 30, '#e8e8e8', 900, 'left', ''); g.restore(); };

// ---- "stitch" split label + recording dot ----
const stitch = (g, o, t) => { g.save(); g.globalAlpha = ss(t * 4); g.fillStyle = 'rgba(0,0,0,0.6)'; rr(g, 60, 200, 330, 80, 40); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(110, 240, 16, 0, 7); g.fill(); plain(g, 'Stitch', 150, 240, 40, '#fff', 220); g.restore(); };

// ---- replay counter (lower band) ----
const counter = (g, o, t) => { const n = Math.round(1 + (o.n - 1) * ss(t * 1.4)); const k = backE(ss(t * 3)); g.save(); g.translate(W / 2, o.y ?? 1560); g.scale(k, k);
  g.fillStyle = 'rgba(20,20,26,0.9)'; rr(g, -380, -110, 760, 220, 50); g.fill(); g.lineWidth = 8; g.strokeStyle = '#f2c230'; g.stroke();
  txt(g, n + 'x', -120, -8, 120, '#f2c230', 330, { ow: 0 }); plain(g, 'pinanood', 150, -30, 44, '#fff', 260, 'center'); plain(g, 'ni Papa_Jun_Jeep', 150, 30, 32, '#ccc', 300, 'center', ''); g.restore(); };


// ===================== SIGE overlays =====================
const HAND = (px) => `italic bold ${px}px "Comic Sans MS", "Segoe Print", cursive`;
const handWrap = (g, t, px, maxW) => { g.font = HAND(px); const out = []; let line = ''; for (const w of t.split(' ')) { const tr = line ? line + ' ' + w : w; if (g.measureText(tr).width > maxW && line) { out.push(line); line = w; } else line = tr; } if (line) out.push(line); return out; };
/** full-screen notebook page (insert shot): lined yellowed paper, handwritten text revealed letter by letter, slow push-in */
const page = (g, o, t, tl) => {
  const dur = Math.max(1, o.b - o.a) / 30, inK = o.flipIn ? ss(tl * 3.2) : ss(tl * 4), outK = ss((dur - tl) * 5);
  g.save(); g.fillStyle = '#1a1410'; g.globalAlpha = Math.min(inK, outK); g.fillRect(0, 0, W, Hh); g.globalAlpha = 1;
  const z = 1.02 + 0.06 * ss(t), dy = 8 * Math.sin(tl * 0.9);
  g.translate(W / 2, Hh / 2 + dy); g.scale(z, z); if (o.flipIn) { const fk = 1 - inK; g.translate(fk * W * 0.9, 0); g.rotate(fk * 0.25); } g.translate(-W / 2, -Hh / 2);
  g.globalAlpha = Math.min(inK, outK);
  const px0 = 40, py0 = 90, pw = W - 80, ph = Hh - 180;
  g.fillStyle = '#f4e8c8'; rr(g, px0, py0, pw, ph, 18); g.fill();
  const gr = g.createRadialGradient(W / 2, Hh / 2, 200, W / 2, Hh / 2, 1100); gr.addColorStop(0, 'rgba(255,250,230,0)'); gr.addColorStop(1, 'rgba(150,110,60,0.35)'); g.fillStyle = gr; rr(g, px0, py0, pw, ph, 18); g.fill();
  g.strokeStyle = 'rgba(90,130,180,0.45)'; g.lineWidth = 3; for (let y = py0 + 260; y < py0 + ph - 40; y += 86) { g.beginPath(); g.moveTo(px0 + 20, y); g.lineTo(px0 + pw - 20, y); g.stroke(); }
  g.strokeStyle = 'rgba(210,70,70,0.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(px0 + 120, py0 + 20); g.lineTo(px0 + 120, py0 + ph - 20); g.stroke();
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(120,90,50,0.10)'; g.beginPath(); g.ellipse(px0 + 100 + (i * 271) % (pw - 200), py0 + 200 + (i * 613) % (ph - 400), 40 + (i % 3) * 20, 26, i, 0, 7); g.fill(); }
  const rv = cl((t - (o.rev?.[0] ?? 0.1)) / ((o.rev?.[1] ?? 0.9) - (o.rev?.[0] ?? 0.1)));
  g.fillStyle = '#23324f'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if (o.utang) {   // the front pages: the suki debt list
    g.font = HAND(64); g.fillText('UTANG', px0 + 150, py0 + 200);
    const rows = [['Aling Nena', '150'], ['Mang Tonyo', '80'], ['Ate Bing', '220'], ['Kuya Jun', '60'], ['Aling Luz', '135'], ['Mang Celso', '90']];
    rows.forEach(([n, a], i) => { const k = cl(rv * rows.length - i); if (k <= 0) return; g.globalAlpha = Math.min(inK, outK) * k; g.font = HAND(54); g.fillText(n, px0 + 150, py0 + 340 + i * 86); g.textAlign = 'right'; g.fillText('P' + a, px0 + pw - 80, py0 + 340 + i * 86); g.textAlign = 'left';
      if (i === 2 || i === 4) { g.strokeStyle = '#23324f'; g.lineWidth = 4; g.beginPath(); g.moveTo(px0 + 140, py0 + 322 + i * 86); g.lineTo(px0 + pw - 70, py0 + 322 + i * 86); g.stroke(); } });
    g.globalAlpha = Math.min(inK, outK);
    if (t > 0.8) { const k = ss((t - 0.8) * 6); g.save(); g.globalAlpha = k * Math.min(inK, outK); g.fillStyle = '#b8302a'; g.font = HAND(70); g.fillText('Migs.', px0 + 150, py0 + 340 + 6 * 86 + 40); g.restore(); }
  } else {
    g.font = HAND(46); g.textAlign = 'right'; g.fillText(o.date, px0 + pw - 60, py0 + 120); g.textAlign = 'left';
    g.fillStyle = '#b8302a'; g.font = HAND(84); g.fillText('Migs.', px0 + 150, py0 + 235);
    g.fillStyle = '#23324f'; const lines = handWrap(g, o.text, 60, pw - 230); const total = lines.reduce((s, l) => s + l.length, 0); let left = Math.round(total * rv);
    lines.forEach((ln, i) => { if (left <= 0) return; const part = ln.slice(0, left); left -= ln.length; g.font = HAND(60); g.fillText(part, px0 + 150, py0 + 321 + 86 + i * 86); });
    if (rv >= 1) { const k = ss((t - (o.rev?.[1] ?? 0.9)) * 12); g.globalAlpha = k * Math.min(inK, outK); heart(g, px0 + pw - 140, py0 + 321 + 86 + lines.length * 86 + 20, 26, '#d84a5a'); }
  }
  g.restore(); };
/** small pill (time stamp, "2 BUWAN NA") in the top band */
const chip = (g, o, t) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 300); g.scale(k, k);
  g.font = '80px LG'; const w = Math.min(900, g.measureText(o.text).width + 120); g.fillStyle = 'rgba(20,18,28,0.85)'; rr(g, -w / 2, -70, w, 140, 70); g.fill(); g.lineWidth = 6; g.strokeStyle = o.col || '#fff'; g.stroke();
  txt(g, o.text, 0, 0, 80, o.col || '#fff', w - 60, { ow: 0 }); g.restore(); };
/** phone speech bubble in the top band: "NANAY: Nakakain ka na?" */
const bubbleK = (g, o, t) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 260); g.scale(k, k);
  g.fillStyle = '#ffffff'; rr(g, -420, -110, 840, 220, 60); g.fill(); g.beginPath(); g.moveTo(-60, 108); g.lineTo(-10, 170); g.lineTo(30, 108); g.fill();
  plain(g, '☎ ' + o.who, -360, -48, 40, '#2a8a8a', 600, 'left'); txt(g, o.text, 0, 30, 76, '#1d1420', 760, { ow: 0 }); g.restore(); };
/** incoming call card in the top band; `missed` -> declined, `pick` -> answered at that fraction */
const callK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 230); g.scale(k, k);
  g.fillStyle = 'rgba(24,26,34,0.94)'; rr(g, -470, -140, 940, 280, 56); g.fill();
  const ring = 1 + 0.06 * Math.sin(tl * 14); g.fillStyle = '#2a8a8a'; g.beginPath(); g.arc(-350, 0, 78 * ring, 0, 7); g.fill(); txt(g, o.name[0] + (o.name.split(' ')[1]?.[0] || ''), -350, 0, 70, '#fff', 140, { ow: 0 });
  txt(g, o.name, -230, -40, 64, '#fff', 420, { ow: 0, align: 'left' });
  const st = o.missed ? (t > 0.55 ? 'Missed call (3)' : 'tumatawag...') : (o.pick && t > o.pick ? 'Kausap - 00:0' + Math.min(9, Math.floor((t - o.pick) * 20)) : 'tumatawag...');
  plain(g, st, -230, 40, 40, o.missed && t > 0.55 ? '#ff6a6a' : '#cfd6e0', 420, 'left', '');
  const dec = o.missed && t > 0.4, acc = o.pick && t > o.pick - 0.08;
  g.fillStyle = '#e04040'; g.beginPath(); g.arc(300, 0, dec ? 58 : 50, 0, 7); g.fill(); g.fillStyle = '#3ac060'; g.beginPath(); g.arc(410, 0, acc ? 58 : 50, 0, 7); g.fill();
  g.fillStyle = '#fff'; for (const x of [300, 410]) { g.save(); g.translate(x, 0); g.rotate(x === 300 ? 2.3 : 0.8); rr(g, -26, -9, 52, 18, 8); g.fill(); g.restore(); }
  g.restore(); };
/** '"SIGE"  =  "MAHAL KITA"' two-line meaning card in the top band */
const means = (g, o, t) => { const k1 = backE(ss(t * 4)), k2 = backE(ss((t - 0.25) * 4)), out = ss((1 - t) * 8); g.save(); g.globalAlpha = out;
  g.save(); g.translate(W / 2, (o.y ?? 300) - 70); g.scale(k1, k1); txt(g, o.l, 0, 0, 96, '#ffffff', 960); g.restore();
  if (k2 > 0) { g.save(); g.translate(W / 2, (o.y ?? 300) + 70); g.scale(k2, k2); txt(g, '= ' + o.r, 0, 0, 104, '#f2c230', 960); g.restore(); }
  g.restore(); };
/** closing lesson card in the top band */
const endK = (g, o, t, tl) => { const k = ss(tl * 1.5); g.save(); g.globalAlpha = k; shade(g, 0, 640, 0.6, 0);
  txt(g, o.text, W / 2, (o.y ?? 300) - 40, 78, '#ffffff', 980); if (o.sub) { g.globalAlpha = k * ss(tl * 1.2 - 0.6); plain(g, o.sub, W / 2, (o.y ?? 300) + 60, 46, '#f4e8c8', 960, 'center', 'bold'); } g.restore(); };

/** full-screen insert: remittance slips fan in one by one, then the total (optionally counting up) */
const rcpt = (g, o, t, tl) => { const dur = Math.max(1, o.b - o.a) / 30, inK = ss(tl * 4), outK = ss((dur - tl) * 5), al = Math.min(inK, outK);
  g.save(); g.globalAlpha = al; g.fillStyle = '#16121c'; g.fillRect(0, 0, W, Hh); g.globalAlpha = 1;
  const zk = 1 + 0.06 * tl / dur; g.translate(W / 2, Hh * 0.55); g.scale(zk, zk); g.translate(-W / 2, -Hh * 0.55);
  const items = o.items || [], n = items.length, cols = 3;
  items.forEach((d, i) => { const k = backE(ss((t * 1.6 - i * 0.07) * 4)); if (k <= 0) return; const c = i % cols, r = Math.floor(i / cols);
    const x = 70 + c * 320, y = 250 + r * 250, rot = ((i * 37) % 9 - 4) * 0.012; g.save(); g.globalAlpha = al; g.translate(x + 145, y + 105); g.rotate(rot); g.scale(k, k); g.translate(-145, -105);
    g.fillStyle = '#fbf8ee'; rr(g, 0, 0, 290, 210, 14); g.fill(); g.fillStyle = '#2a8a5a'; rr(g, 0, 0, 290, 52, 14); g.fill(); g.fillRect(0, 30, 290, 22);
    plain(g, 'PADALA', 18, 28, 30, '#ffffff', 250, 'left'); plain(g, 'P 25,000', 18, 100, 44, '#1d1420', 260, 'left'); plain(g, d, 18, 150, 30, '#5a5a66', 260, 'left', ''); plain(g, 'Dubai -> Pilipinas', 18, 186, 24, '#8a8a94', 260, 'left', '');
    g.strokeStyle = '#2a8a5a'; g.lineWidth = 5; g.beginPath(); g.moveTo(222, 120); g.lineTo(240, 140); g.lineTo(270, 100); g.stroke(); g.restore(); });
  const kt = ss((t - 0.55) * 4); if (kt > 0) { g.save(); g.globalAlpha = al * kt; g.fillStyle = 'rgba(20,16,28,0.9)'; rr(g, 70, 1330, W - 140, 300, 40); g.fill(); g.lineWidth = 8; g.strokeStyle = '#f2c230'; g.stroke();
    let s = o.total; if (o.count) { const v = Math.round(o.count * ss((t - 0.55) * 2.4) / 1000) * 1000; s = 'P ' + v.toLocaleString('en-US'); }
    plain(g, 'KABUUAN', W / 2, 1400, 46, '#f4e8c8', 800, 'center'); txt(g, s, W / 2, 1520, 120, '#f2c230', W - 220, { ow: 0 }); g.restore(); }
  g.restore(); };
/** full-screen insert: the land title, owner's name stamped in */
const titleK = (g, o, t, tl) => { const dur = Math.max(1, o.b - o.a) / 30, inK = ss(tl * 4), outK = ss((dur - tl) * 5), al = Math.min(inK, outK);
  g.save(); g.globalAlpha = al; g.fillStyle = '#16121c'; g.fillRect(0, 0, W, Hh);
  const z = 1.0 + 0.05 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.translate(-W / 2, -Hh / 2);
  g.fillStyle = '#f4ecd2'; rr(g, 80, 260, W - 160, 1400, 20); g.fill(); g.strokeStyle = '#8a6a2a'; g.lineWidth = 10; rr(g, 110, 290, W - 220, 1340, 12); g.stroke(); g.lineWidth = 3; rr(g, 130, 310, W - 260, 1300, 8); g.stroke();
  plain(g, 'REPUBLIKA NG PILIPINAS', W / 2, 400, 40, '#5a4020', 800, 'center'); txt(g, 'TITULO NG LUPA', W / 2, 500, 84, '#3a2a14', 820, { ow: 0 });
  plain(g, 'Transfer Certificate of Title', W / 2, 580, 34, '#6a5030', 800, 'center', '');
  g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 3; for (let y = 680; y < 1000; y += 52) { g.beginPath(); g.moveTo(190, y); g.lineTo(W - 190, y); g.stroke(); }
  plain(g, 'Rehistradong may-ari:', W / 2, 1090, 46, '#5a4020', 800, 'center');
  const k = backE(ss((t - 0.3) * 5)); if (k > 0) { g.save(); g.translate(W / 2, 1230); g.scale(k, k); txt(g, o.owner, 0, 0, 120, '#b8302a', 820, { ow: 0 }); g.restore(); }
  const ks = ss((t - 0.5) * 6); if (ks > 0) { g.save(); g.globalAlpha = al * ks; g.translate(W - 280, 1480); g.rotate(-0.25); g.strokeStyle = '#c8302a'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke(); txt(g, 'TOTOO', 0, 0, 52, '#c8302a', 150, { ow: 0 }); g.restore(); }
  g.restore(); };

// ===== "Ang mga Bisitang Hindi Umalis" overlays =====
const insertBg = (g, o, t, tl, col = '#16121c') => { const dur = Math.max(1, o.b - o.a) / 30, al = Math.min(ss(tl * 4), ss((dur - tl) * 5)); g.globalAlpha = al; g.fillStyle = col; g.fillRect(0, 0, W, Hh);
  const zk = 1 + 0.06 * tl / dur; g.translate(W / 2, Hh * 0.5); g.scale(zk, zk); g.translate(-W / 2, -Hh * 0.5); return al; };
const lockI = (g, x, y, s, col) => { g.save(); g.fillStyle = col; rr(g, x - s * 0.5, y - s * 0.1, s, s * 0.75, s * 0.12); g.fill(); g.strokeStyle = col; g.lineWidth = s * 0.16; g.beginPath(); g.arc(x, y - s * 0.1, s * 0.3, Math.PI, 0); g.stroke(); g.restore(); };
const wifiI = (g, x, y, s, col) => { g.save(); g.strokeStyle = col; g.lineCap = 'round'; for (let k = 1; k <= 3; k++) { g.lineWidth = s * 0.12; g.beginPath(); g.arc(x, y, s * 0.3 * k, -Math.PI * 0.75, -Math.PI * 0.25); g.stroke(); } g.fillStyle = col; g.beginPath(); g.arc(x, y, s * 0.1, 0, 7); g.fill(); g.restore(); };
/** phone Wi-Fi list: the network is now "BERTA'S HOUSE" (locked) */
const wifiK = (g, o, t, tl) => { g.save(); const al = insertBg(g, o, t, tl, '#0f0d16');
  g.fillStyle = '#1d1c24'; rr(g, 120, 140, W - 240, 1640, 80); g.fill(); g.strokeStyle = '#3a3846'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#f4f4f8'; rr(g, 150, 230, W - 300, 1500, 40); g.fill();
  plain(g, '9:41', 210, 290, 38, '#1d1420', 200, 'left'); txt(g, 'Wi-Fi', 210, 400, 84, '#1d1420', 500, { ow: 0, align: 'left' });
  g.fillStyle = '#3ac060'; rr(g, W - 330, 370, 120, 64, 32); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 242, 402, 26, 0, 7); g.fill();
  plain(g, 'MGA NETWORK', 210, 520, 32, '#7a7a88', 600, 'left');
  const k = backE(ss((t - 0.12) * 4)); g.save(); g.translate(W / 2, 640); g.scale(Math.max(0.01, k), Math.max(0.01, k)); g.translate(-W / 2, -640);
  g.fillStyle = '#ffe9ef'; rr(g, 180, 570, W - 360, 140, 28); g.fill(); g.strokeStyle = '#e8326a'; g.lineWidth = 6; g.stroke();
  wifiI(g, 260, 665, 80, '#1d1420'); txt(g, o.ssid || "BERTA'S HOUSE", 330, 625, 60, '#c8184a', 420, { ow: 0, align: 'left' }); plain(g, 'Naka-lock. Kailangan ng password', 332, 680, 28, '#7a5a66', 440, 'left', ''); lockI(g, W - 250, 640, 46, '#c8184a'); g.restore();
  [['PLDT-KAPITBAHAY', 1], ['Globe_At_Home_7F2A', 1], ['Tindahan ni Aling Nena', 0]].forEach(([n, l], i) => { const y = 790 + i * 130; g.fillStyle = '#ffffff'; rr(g, 180, y, W - 360, 110, 24); g.fill(); wifiI(g, 260, y + 82, 64, '#9a9aa8'); plain(g, n, 330, y + 56, 36, '#3a3a46', 420, 'left', ''); if (l) lockI(g, W - 250, y + 50, 36, '#9a9aa8'); });
  if (o.wrong && t > o.wrong) { const kk = backE(ss((t - o.wrong) * 5)); g.save(); g.translate(W / 2, 1330); g.scale(kk, kk); g.fillStyle = '#2a1820'; rr(g, -380, -80, 760, 160, 40); g.fill(); g.strokeStyle = '#ff4a6a'; g.lineWidth = 6; g.stroke(); txt(g, 'MALING PASSWORD', 0, -14, 64, '#ff6a8a', 680, { ow: 0 }); plain(g, 'Hindi makakonekta', 0, 44, 30, '#e8c8d0', 600, 'center', ''); g.restore(); }
  if (o.old) { const k2 = ss((t - 0.5) * 4); if (k2 > 0) { g.globalAlpha = al * k2; plain(g, 'dati: ' + o.old, W / 2, 1560, 40, '#7a7a88', 700, 'center', ''); g.strokeStyle = '#e8326a'; g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2 - 210, 1562); g.lineTo(W / 2 + 210, 1558); g.stroke(); } }
  g.restore(); };
/** Deed of Absolute Sale with Joy's forged signature (circled) */
const deedK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14110e');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.015); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#f6f2e4'; rr(g, 90, 200, W - 180, 1520, 10); g.fill(); g.restore();
  txt(g, 'DEED OF ABSOLUTE SALE', W / 2, 330, 70, '#1d1a14', 820, { ow: 0 }); plain(g, 'KASULATAN NG BILIHANG TULUYAN', W / 2, 400, 32, '#5a5040', 800, 'center', '');
  g.strokeStyle = 'rgba(40,36,28,0.3)'; g.lineWidth = 4; for (let y = 470; y < 820; y += 44) { g.beginPath(); g.moveTo(160, y); g.lineTo(W - 160 - ((y * 7) % 120), y); g.stroke(); }
  plain(g, 'NAGBEBENTA:', 160, 880, 36, '#5a5040', 400, 'left'); plain(g, 'JOY R. MENDOZA', 440, 880, 40, '#1d1a14', 500, 'left'); plain(g, 'BUMIBILI:', 160, 950, 36, '#5a5040', 400, 'left'); plain(g, 'DENNIS MENDOZA', 440, 950, 40, '#1d1a14', 500, 'left');
  plain(g, 'HALAGA:', 160, 1020, 36, '#5a5040', 400, 'left'); plain(g, 'P 1.00 at iba pang mabuting konsiderasyon', 440, 1020, 30, '#1d1a14', 500, 'left', '');
  g.strokeStyle = 'rgba(40,36,28,0.3)'; for (let y = 1090; y < 1260; y += 44) { g.beginPath(); g.moveTo(160, y); g.lineTo(W - 200, y); g.stroke(); }
  g.strokeStyle = '#1d1a14'; g.lineWidth = 3; g.beginPath(); g.moveTo(170, 1460); g.lineTo(500, 1460); g.moveTo(580, 1460); g.lineTo(910, 1460); g.stroke(); plain(g, 'Lagda ng Nagbebenta', 335, 1495, 28, '#5a5040', 320, 'center', ''); plain(g, 'Lagda ng Bumibili', 745, 1495, 28, '#5a5040', 320, 'center', '');
  const sg = (x0, k, col) => { g.save(); g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); const n = Math.floor(60 * k); for (let i = 0; i <= n; i++) { const u = i / 60, x = x0 + u * 280, y = 1430 - 26 * Math.sin(u * 19) * (1 - u * 0.5) - 10 * Math.sin(u * 5); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); };
  sg(195, cl((t - 0.08) * 4), '#1a2a6a'); sg(605, 1, '#1a2a6a');
  plain(g, 'NOTARYO PUBLIKO: Atty. R. Villafuerte', W / 2, 1610, 30, '#5a5040', 820, 'center', ''); g.save(); g.globalAlpha = 0.55; g.strokeStyle = '#8a2a8a'; g.lineWidth = 5; g.beginPath(); g.arc(W - 230, 1590, 70, 0, 7); g.stroke(); g.restore();
  const kc = ss((t - 0.4) * 4); if (kc > 0) { g.save(); g.strokeStyle = '#e02a2a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.ellipse(335, 1425, 210, 90, -0.05, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * kc); g.stroke(); g.restore();
    if (o.tag && kc > 0.95) { const kk = backE(ss((t - 0.55) * 5)); g.save(); g.translate(335, 1250); g.scale(kk, kk); g.fillStyle = '#e02a2a'; rr(g, -230, -55, 460, 110, 30); g.fill(); txt(g, o.tag, 0, 0, 62, '#fff', 420, { ow: 0 }); g.restore(); } }
  g.restore(); };
/** livestream frame around the shot: LIVE badge + viewers (top), hearts (right), comments (lower band) */
const liveK = (g, o, t, tl) => { const al = ss(tl * 4) * ss((Math.max(1, o.b - o.a) / 30 - tl) * 6); g.save(); g.globalAlpha = al; shade(g, 0, 260, 0.5, 0); shade(g, 1380, Hh, 0, 0.6);
  g.fillStyle = '#ff2a5a'; rr(g, 50, 70, 170, 76, 18); g.fill(); txt(g, 'LIVE', 135, 108, 52, '#fff', 150, { ow: 0 });
  g.fillStyle = 'rgba(0,0,0,0.45)'; rr(g, 236, 70, 230, 76, 18); g.fill(); eye(g, 285, 108, 22); plain(g, (o.v0 + Math.round((o.v1 - o.v0) * ss(t))).toLocaleString('en-US'), 320, 110, 38, '#fff', 140, 'left');
  avatar(g, W - 260, 108, 44, 'x'); plain(g, '@' + (o.user || 'chesk.vibes'), W - 200, 96, 32, '#fff', 200, 'left'); plain(g, 'Sundan', W - 200, 132, 26, '#ffb8d8', 200, 'left', '');
  for (let i = 0; i < 9; i++) { const ph = ((tl * 0.55 + i * 0.37) % 1), x = W - 110 + 40 * Math.sin(i * 2.3 + tl * 2), y = 1500 - ph * 700; g.globalAlpha = al * (1 - ph); heart(g, x, y, 22 + (i % 3) * 6, ['#ff3a5c', '#ff8ab8', '#ffd84a'][i % 3]); }
  g.globalAlpha = al; const cm = o.cm || []; cm.forEach((c, i) => { const ap = (o.cmAt || [])[i] ?? i * 0.2; const k = ss((t - ap) * 6); if (k <= 0) return; g.save(); g.globalAlpha = al * k; const y = 1560 + i * 100 - (cm.filter((_, j) => ((o.cmAt || [])[j] ?? j * 0.2) <= t).length > i + 1 ? 0 : 0);
    g.fillStyle = 'rgba(0,0,0,0.42)'; rr(g, 50, y - 40, 780, 80, 36); g.fill(); avatar(g, 92, y, 28, c[2] || 'x'); plain(g, c[0], 136, y - 14, 26, '#ffd0e4', 600, 'left'); plain(g, c[1], 136, y + 18, 30, '#fff', 680, 'left', ''); g.restore(); });
  g.restore(); };
/** posted video: caption + views counting up to 1M */
const postK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0c0a12');
  g.fillStyle = '#2a2236'; rr(g, 90, 180, W - 180, 1180, 40); g.fill();
  g.save(); rr(g, 90, 180, W - 180, 1180, 40); g.clip(); const gr = g.createLinearGradient(0, 180, 0, 1360); gr.addColorStop(0, '#ff9ac8'); gr.addColorStop(1, '#b89ae8'); g.fillStyle = gr; g.fillRect(90, 180, W - 180, 1180);
  g.save(); g.translate(W / 2, 800); g.fillStyle = '#fff6a0'; g.beginPath(); for (let k = 0; k < 24; k++) { const r = k % 2 ? 150 : 300, a = k * Math.PI / 12; g.lineTo(r * Math.sin(a), -r * Math.cos(a)); } g.fill();
  g.fillStyle = '#b8834a'; [[-120, 40, 0.5], [90, -60, -0.8], [40, 110, 1.3], [-60, -110, 2.2], [150, 80, -0.2]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-90, -16, 180, 32); g.fillStyle = '#8a5a2e'; g.fillRect(-90, 10, 180, 6); g.fillStyle = '#b8834a'; g.restore(); }); g.restore();
  txt(g, 'SMASH!', W / 2, 420, 130, '#ff2a5a', 700, { oc: '#fff', ow: 0.2 }); g.restore();
  heart(g, W - 170, 1000, 44, '#ff3a5c'); plain(g, '84K', W - 170, 1070, 32, '#fff', 140, 'center'); bubble(g, W - 170, 1160, 40); plain(g, '9.2K', W - 170, 1230, 30, '#fff', 140, 'center');
  plain(g, '@chesk.vibes', 140, 1440, 40, '#fff', 800, 'left'); plain(g, o.cap || '', 140, 1505, 38, '#fff', 820, 'left', '');
  const v = Math.round(1000000 * ss(cl((t - 0.15) * 1.6))); const vs = v >= 1000000 ? '1M' : v >= 1000 ? Math.floor(v / 1000) + 'K' : '' + v;
  const k = backE(ss((t - 0.15) * 4)); g.save(); g.translate(W / 2, 1660); g.scale(k, k); g.fillStyle = 'rgba(20,18,28,0.92)'; rr(g, -330, -80, 660, 160, 80); g.fill(); g.lineWidth = 6; g.strokeStyle = '#f2c230'; g.stroke(); eye(g, -220, 0, 40, '#f2c230'); txt(g, vs + ' VIEWS', 50, 0, 84, '#f2c230', 460, { ow: 0 }); g.restore();
  g.restore(); };
/** the bills Joy pays: slips fan in, then the total */
const billsK = (g, o, t, tl) => { g.save(); const al = insertBg(g, o, t, tl, '#16121c');
  (o.items || []).forEach((d, i) => { const k = backE(ss((t * 1.5 - i * 0.1) * 4)); if (k <= 0) return; const c = i % 2, r = Math.floor(i / 2), x = 90 + c * 470, y = 220 + r * 300, rot = ((i * 37) % 9 - 4) * 0.014;
    g.save(); g.translate(x + 210, y + 125); g.rotate(rot); g.scale(k, k); g.translate(-210, -125); g.fillStyle = '#fbf8ee'; rr(g, 0, 0, 420, 250, 16); g.fill(); g.fillStyle = d[2]; rr(g, 0, 0, 420, 64, 16); g.fill(); g.fillRect(0, 40, 420, 24);
    txt(g, d[0], 210, 34, 44, '#fff', 380, { ow: 0 }); txt(g, d[1], 210, 140, 70, '#1d1420', 380, { ow: 0 }); plain(g, 'BAYAD NI: JOY', 210, 212, 30, '#5a5a66', 380, 'center'); g.restore(); });
  const kt = ss((t - 0.62) * 4); if (kt > 0) { g.save(); g.globalAlpha = al * kt; g.fillStyle = 'rgba(20,16,28,0.92)'; rr(g, 70, 1420, W - 140, 260, 40); g.fill(); g.lineWidth = 8; g.strokeStyle = '#ff8a6a'; g.stroke();
    plain(g, 'ANG NAG-AAMBAG:', W / 2, 1480, 42, '#f4e8c8', 800, 'center'); txt(g, o.total || 'SI JOY LANG', W / 2, 1590, 104, '#ff8a6a', W - 220, { ow: 0 }); g.restore(); }
  g.restore(); };
/** "ABANGAN" next-episode card (full screen, at the very end) */
const nextK = (g, o, t, tl) => { const k = ss(tl * 1.4); g.save(); g.globalAlpha = k * 0.82; g.fillStyle = '#0c0a12'; g.fillRect(0, 0, W, Hh); g.globalAlpha = k;
  const kk = backE(ss(tl * 2)); g.save(); g.translate(W / 2, 760); g.scale(kk, kk); txt(g, 'ABANGAN', 0, 0, 150, '#f2c230', 900); g.restore();
  g.globalAlpha = k * ss(tl * 1.5 - 0.5); txt(g, o.ep || 'EPISODE 2', W / 2, 940, 96, '#ffffff', 900); plain(g, o.title || '', W / 2, 1060, 50, '#f4e8c8', 940, 'center');
  g.strokeStyle = '#f2c230'; g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2 - 300, 1140); g.lineTo(W / 2 + 300, 1140); g.stroke(); plain(g, o.sub || '', W / 2, 1210, 40, '#c8c0d8', 940, 'center', ''); g.restore(); };

// ===== Ep2 overlays =====
/** first-frame hook: big two-line text in the top band, visible from frame 0 (readable on mute) */
const hookK = (g, o, t, tl) => { const dur = Math.max(1, o.b - o.a) / 30, out = ss((dur - tl) * 3); g.save(); g.globalAlpha = out; shade(g, 0, 760, 0.82, 0);
  const L = o.lines || []; L.forEach((ln, i) => { const pop = i === 0 ? 1 : backE(ss((tl - 0.35 * i) * 5)); if (pop <= 0) return; g.save(); g.translate(W / 2, 200 + i * 170); g.scale(pop, pop); txt(g, ln, 0, 0, i === 0 ? 104 : 96, i === L.length - 1 ? '#f2c230' : '#ffffff', 980, { ow: 0.2 }); g.restore(); }); g.restore(); };
/** receipts for every board and nail, all signed by Tatay */
const receiptsK = (g, o, t, tl) => { g.save(); const al = insertBg(g, o, t, tl, '#16121c');
  (o.items || []).forEach((d, i) => { const k = backE(ss((t * 1.6 - i * 0.08) * 4)); if (k <= 0) return; const c = i % 2, r = Math.floor(i / 2), x = 90 + c * 470, y = 200 + r * 290, rot = ((i * 37) % 9 - 4) * 0.016;
    g.save(); g.translate(x + 210, y + 125); g.rotate(rot); g.scale(k, k); g.translate(-210, -125); g.fillStyle = '#f6f2e2'; rr(g, 0, 0, 420, 250, 10); g.fill(); g.strokeStyle = '#b8a888'; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, 6); g.lineTo(420, 6); g.stroke(); g.setLineDash([]);
    plain(g, 'RESIBO', 24, 46, 30, '#b8302a', 200, 'left'); plain(g, d[2] || '1998', 396, 46, 26, '#7a6a50', 160, 'right', ''); txt(g, d[0], 210, 112, 56, '#1d1420', 380, { ow: 0 }); plain(g, d[1], 210, 166, 32, '#5a5040', 380, 'center', '');
    g.strokeStyle = '#1a2a6a'; g.lineWidth = 3; g.beginPath(); for (let k2 = 0; k2 <= 30; k2++) { const xx = 230 + k2 * 5; g.lineTo(xx, 214 - 10 * Math.sin(k2 * 0.7)); } g.stroke(); plain(g, 'E. Ramirez', 130, 214, 26, '#1a2a6a', 160, 'center', 'italic'); g.restore(); });
  const kt = ss((t - 0.6) * 4); if (kt > 0) { g.save(); g.globalAlpha = al * kt; g.fillStyle = 'rgba(20,16,28,0.92)'; rr(g, 70, 1420, W - 140, 260, 40); g.fill(); g.lineWidth = 8; g.strokeStyle = '#f2c230'; g.stroke();
    plain(g, 'BAWAT KAHOY, BAWAT PAKO', W / 2, 1480, 42, '#f4e8c8', 900, 'center'); txt(g, o.total || 'MAY RESIBO', W / 2, 1590, 104, '#f2c230', W - 220, { ow: 0 }); g.restore(); }
  g.restore(); };
/** Tatay's handwritten letter, lines appear as Joy reads */
const letterK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#120f0c');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(0.012); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#f8f0d8'; rr(g, 90, 180, W - 180, 1560, 8); g.fill(); g.strokeStyle = 'rgba(160,120,60,0.25)'; g.lineWidth = 3; for (let y = 400; y < 1640; y += 92) { g.beginPath(); g.moveTo(150, y); g.lineTo(W - 150, y); g.stroke(); } g.restore();
  plain(g, 'Mahal kong Joy,', 160, 300, 62, '#2a2a5a', 800, 'left', 'italic bold');
  const L = o.lines || []; L.forEach((ln, i) => { const k = ss((t * (L.length + 1) - i - 0.4) * 2.2); if (k <= 0) return; g.save(); g.globalAlpha = k; plain(g, ln, 160, 380 + i * 92, 50, '#2a2a5a', W - 320, 'left', 'italic'); g.restore(); });
  const ks = ss((t - 0.85) * 6); if (ks > 0) { g.save(); g.globalAlpha = ks; plain(g, '— Tatay', W - 170, 380 + L.length * 92 + 60, 60, '#2a2a5a', 500, 'right', 'italic bold'); g.restore(); }
  g.restore(); };
/** the clerk's screen: list of notaries, the search finds nothing */
const listK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0d1420');
  g.fillStyle = '#1a1c22'; rr(g, 70, 260, W - 140, 1180, 30); g.fill(); g.fillStyle = '#eef4fa'; rr(g, 100, 290, W - 200, 1120, 14); g.fill();
  g.fillStyle = '#1f4a7a'; g.fillRect(100, 290, W - 200, 120); plain(g, 'LISTAHAN NG NOTARYO PUBLIKO', W / 2, 350, 40, '#fff', W - 260, 'center');
  g.fillStyle = '#fff'; rr(g, 140, 450, W - 280, 90, 16); g.fill(); g.strokeStyle = '#8aa0b8'; g.lineWidth = 3; g.stroke(); const q = 'Villafuerte'; const n = Math.floor(q.length * cl(t * 3)); plain(g, '🔍  ' + q.slice(0, n) + (n < q.length && Math.floor(tl * 4) % 2 ? '|' : ''), 170, 497, 40, '#1d1420', W - 340, 'left', '');
  const names = ['Atty. M. Agoncillo', 'Atty. P. Bautista', 'Atty. L. Castillo', 'Atty. R. Dimaculangan', 'Atty. A. Reyes', 'Atty. J. Salazar', 'Atty. C. Torres']; names.forEach((nm, i) => { const y = 600 + i * 90; g.fillStyle = i % 2 ? '#e2eaf2' : '#f4f8fb'; g.fillRect(140, y, W - 280, 86); plain(g, nm, 180, y + 44, 36, t > 0.35 ? '#9aa8b8' : '#2a3a4a', 600, 'left', ''); plain(g, 'Batangas', W - 180, y + 44, 30, '#7a8a9a', 300, 'right', ''); });
  const k = backE(ss((t - 0.38) * 4)); if (k > 0) { g.save(); g.translate(W / 2, 1250); g.scale(k, k); g.fillStyle = '#c82a2a'; rr(g, -380, -90, 760, 180, 30); g.fill(); txt(g, 'WALANG RESULTA', 0, -18, 76, '#fff', 680, { ow: 0 }); plain(g, '"Villafuerte" — hindi rehistradong notaryo', 0, 50, 30, '#ffe0e0', 700, 'center', ''); g.restore(); }
  const ks = ss((t - 0.62) * 5); if (ks > 0) { g.save(); g.globalAlpha = ks; g.translate(W / 2, 1600); g.rotate(-0.08); g.strokeStyle = '#ff3a3a'; g.lineWidth = 12; rr(g, -260, -90, 520, 180, 20); g.stroke(); txt(g, 'PEKE!', 0, 0, 120, '#ff3a3a', 480, { ow: 0 }); g.restore(); }
  g.restore(); };
/** action-cam viewfinder around the picture: REC dot + timer + corners */
const recK = (g, o, t, tl) => { const al = ss(tl * 5); g.save(); g.globalAlpha = al; g.strokeStyle = '#ffffff'; g.lineWidth = 8; const m = 60, L = 120;
  for (const [x, y, sx, sy] of [[m, m + 120, 1, 1], [W - m, m + 120, -1, 1], [m, Hh - m - 120, 1, -1], [W - m, Hh - m - 120, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * L); g.lineTo(x, y); g.lineTo(x + sx * L, y); g.stroke(); }
  if (Math.floor(tl * 2) % 2 === 0) { g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(m + 60, m + 190, 22, 0, 7); g.fill(); } plain(g, 'REC', m + 100, m + 192, 46, '#fff', 200, 'left');
  const sec = Math.floor(tl + (o.t0 || 0)); plain(g, '00:' + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'), W - m - 30, m + 192, 40, '#fff', 300, 'right'); g.restore(); };
/** replay frame around the 3D shot (Joy's phone at midnight) */
const replayK = (g, o, t, tl) => { const al = ss(tl * 4) * ss((Math.max(1, o.b - o.a) / 30 - tl) * 6); g.save(); g.globalAlpha = al; shade(g, 0, 280, 0.6, 0); shade(g, 1560, Hh, 0, 0.7);
  g.fillStyle = 'rgba(0,0,0,0.5)'; rr(g, 50, 70, 300, 80, 18); g.fill(); txt(g, '⟲ REPLAY', 200, 110, 46, '#fff', 280, { ow: 0 }); plain(g, '@chesk.vibes · kaninang umaga', W - 60, 110, 32, '#ffd0e4', 560, 'right', '');
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(80, 1780, W - 160, 10); g.fillStyle = '#ff2a5a'; g.fillRect(80, 1780, (W - 160) * (0.25 + 0.2 * t), 10); g.beginPath(); g.arc(80 + (W - 160) * (0.25 + 0.2 * t), 1785, 18, 0, 7); g.fill();
  eye(g, 110, 1710, 24); plain(g, (o.views || '52,184') + ' nanood', 150, 1712, 36, '#fff', 500, 'left'); g.restore(); };
/** the zoomed page: Joy's signature copied over and over */
const sigK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#100e14');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.02); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#fbf8ee'; rr(g, 100, 220, W - 200, 1440, 8); g.fill(); g.strokeStyle = '#a8c0e0'; g.lineWidth = 3; for (let y = 330; y < 1640; y += 96) { g.beginPath(); g.moveTo(100, y); g.lineTo(W - 100, y); g.stroke(); } g.strokeStyle = '#e8a0a0'; g.beginPath(); g.moveTo(200, 220); g.lineTo(200, 1660); g.stroke(); g.restore();
  for (let r = 0; r < 12; r++) { const y = 310 + r * 96, k = cl(t * 3 - r * 0.12); if (k <= 0) continue; g.save(); g.strokeStyle = '#1a2a6a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); const n = Math.floor(60 * k); for (let i = 0; i <= n; i++) { const u = i / 60, x = 260 + u * 560 + (r % 3) * 12, yy = y - 30 * Math.sin(u * 19) * (1 - u * 0.5) - 10 * Math.sin(u * 5); i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); g.restore(); }
  const kc = ss((t - 0.45) * 4); if (kc > 0) { g.save(); g.strokeStyle = '#e02a2a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.ellipse(W / 2, 900, 430, 640, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * kc); g.stroke(); g.restore(); }
  if (o.tag) { const kk = backE(ss((t - 0.62) * 5)); if (kk > 0) { g.save(); g.translate(W / 2, 1720); g.scale(kk, kk); g.fillStyle = '#e02a2a'; rr(g, -400, -70, 800, 140, 36); g.fill(); txt(g, o.tag, 0, 0, 72, '#fff', 740, { ow: 0 }); g.restore(); } }
  g.restore(); };
// ===== Ep3 overlays =====
const sigLine = (g, x0, y0, wd, k, shaky) => { g.save(); g.strokeStyle = '#1a2a6a'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); const n = Math.floor(70 * k);
  for (let i = 0; i <= n; i++) { const u = i / 70, x = x0 + u * wd, y = y0 - 46 * Math.sin(u * 19) * (1 - u * 0.5) - 16 * Math.sin(u * 5) + (shaky ? 5 * Math.sin(i * 2.7) + 3 * Math.cos(i * 4.1) : 0); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); };
/** two signatures side by side: the deed's copy (shaky) vs Joy's real one */
const sig2K = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#100e14');
  [[260, 'DEED OF SALE', true], [1040, 'PIRMA NI JOY, NGAYON', false]].forEach(([y, lab, sh], i) => { const k = ss((t - i * 0.22) * 3.5); if (k <= 0) return; g.save(); g.globalAlpha = k;
    g.fillStyle = '#fbf8ee'; rr(g, 90, y, W - 180, 620, 16); g.fill(); g.fillStyle = sh ? '#c8302a' : '#2a7a4a'; rr(g, 90, y, W - 180, 96, 16); g.fill(); txt(g, lab, W / 2, y + 50, 50, '#fff', W - 260, { ow: 0 });
    g.strokeStyle = '#c8c0b0'; g.lineWidth = 3; g.beginPath(); g.moveTo(170, y + 470); g.lineTo(W - 170, y + 470); g.stroke(); plain(g, 'Joy R. Mendoza', W / 2, y + 520, 36, '#7a7060', 600, 'center', '');
    sigLine(g, 230, y + 400, 600, cl((t - i * 0.22) * 2.6), sh); g.restore(); });
  const kc = ss((t - 0.62) * 5); if (kc > 0) { g.save(); g.strokeStyle = '#e02a2a'; g.lineWidth = 10; g.beginPath(); g.ellipse(W / 2, 640, 420, 150, 0, 0, Math.PI * 2 * kc); g.stroke(); g.restore(); }
  if (o.tag) { const kk = backE(ss((t - 0.72) * 5)); if (kk > 0) { g.save(); g.translate(W / 2, 1770); g.scale(kk, kk); g.fillStyle = '#e02a2a'; rr(g, -400, -70, 800, 140, 36); g.fill(); txt(g, o.tag, 0, 0, 70, '#fff', 740, { ow: 0 }); g.restore(); } }
  g.restore(); };
/** the agent's notebook: a page full of fake "Atty. Villafuerte" stamps */
const stampsK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#120e10');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(0.02); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#7a1e2a'; rr(g, 80, 200, W - 160, 1500, 22); g.fill(); g.fillStyle = '#f6f0e0'; rr(g, 110, 230, W - 220, 1440, 12); g.fill(); g.strokeStyle = 'rgba(120,140,180,0.35)'; g.lineWidth = 3; for (let y = 320; y < 1650; y += 70) { g.beginPath(); g.moveTo(130, y); g.lineTo(W - 130, y); g.stroke(); } g.restore();
  for (let i = 0; i < 6; i++) { const k = backE(ss((t * 1.7 - i * 0.1) * 5)); if (k <= 0) continue; const c = i % 2, r = Math.floor(i / 2), x = 300 + c * 480, y = 450 + r * 360, rot = ((i * 29) % 7 - 3) * 0.05;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.globalAlpha = 0.85; g.strokeStyle = '#2a4ab0'; g.lineWidth = 7; rr(g, -200, -110, 400, 220, 18); g.stroke(); g.lineWidth = 3; rr(g, -186, -96, 372, 192, 12); g.stroke();
    plain(g, 'ATTY. R. VILLAFUERTE', 0, -40, 34, '#2a4ab0', 360, 'center'); plain(g, 'NOTARY PUBLIC', 0, 6, 30, '#2a4ab0', 360, 'center', ''); plain(g, 'Doc. No. ' + (101 + i * 7), 0, 52, 26, '#2a4ab0', 360, 'center', ''); g.restore(); }
  const ks = backE(ss((t - 0.6) * 5)); if (ks > 0) { g.save(); g.translate(W / 2, 1560); g.scale(ks, ks); g.rotate(-0.06); g.fillStyle = '#e02a2a'; rr(g, -380, -80, 760, 160, 30); g.fill(); txt(g, o.tag || 'GAWA-GAWA LANG!', 0, 0, 70, '#fff', 700, { ow: 0 }); g.restore(); }
  g.restore(); };
// ===== Ep4 overlays =====
const stampC = (g, x, y, r, col, a, b, rot = -0.2) => { g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = col; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r * 0.8, 0, 7); g.stroke(); txt(g, a, 0, -r * 0.12, r * 0.42, col, r * 1.45, { ow: 0 }); if (b) plain(g, b, 0, r * 0.38, r * 0.2, col, r * 1.4, 'center'); g.restore(); };
const tagK = (g, o, t, at, y) => { if (!o.tag) return; const kk = backE(ss((t - at) * 5)); if (kk <= 0) return; g.save(); g.translate(W / 2, y); g.scale(kk, kk); g.fillStyle = '#e02a2a'; rr(g, -420, -72, 840, 144, 36); g.fill(); txt(g, o.tag, 0, 0, 66, '#fff', 780, { ow: 0 }); g.restore(); };
/** building permit, 2019, in Ernesto Mendoza's name */
const permitK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#10141a');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(0.012); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#f4f2ea'; rr(g, 90, 210, W - 180, 1400, 10); g.fill(); g.strokeStyle = '#2a5a8a'; g.lineWidth = 8; rr(g, 120, 240, W - 240, 1340, 6); g.stroke(); g.restore();
  plain(g, 'REPUBLIKA NG PILIPINAS • TANGGAPAN NG INHINYERO', W / 2, 320, 28, '#3a4a5a', 820, 'center', ''); txt(g, 'BUILDING PERMIT', W / 2, 420, 92, '#1f3a6a', 820, { ow: 0 }); plain(g, 'Permit Blg. 2019-0347', W / 2, 500, 34, '#5a6a7a', 700, 'center', '');
  const rows = [['URI NG GAWA:', 'Ikalawang palapag ng bahay'], ['MAY-ARI:', o.owner || 'ERNESTO MENDOZA'], ['PETSA:', o.date || 'Marso 4, 2019'], ['KONTRATISTA:', 'Ernesto Mendoza (sariling gawa)']];
  rows.forEach(([a, b], i) => { const k = ss((t * 1.5 - i * 0.12) * 4); if (k <= 0) return; g.save(); g.globalAlpha = k; const y = 640 + i * 150; plain(g, a, 170, y, 36, '#5a6a7a', 330, 'left'); plain(g, b, 170, y + 60, i === 1 || i === 2 ? 56 : 42, i === 1 || i === 2 ? '#1d1420' : '#2a3a4a', W - 340, 'left'); g.strokeStyle = 'rgba(40,60,90,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(170, y + 100); g.lineTo(W - 170, y + 100); g.stroke(); g.restore(); });
  const ks = backE(ss((t - 0.35) * 5)); if (ks > 0) { g.save(); g.translate(W - 290, 1380); g.scale(ks, ks); stampC(g, 0, 0, 130, '#2a8a4a', 'APRUBADO', '2019'); g.restore(); }
  const kc = ss((t - 0.45) * 4); if (kc > 0) { g.save(); g.strokeStyle = '#e02a2a'; g.lineWidth = 10; g.beginPath(); g.ellipse(470, 1000, 330, 70, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * kc); g.stroke(); g.restore(); }
  tagK(g, o, t, 0.6, 1720); g.restore(); };
/** two receipts side by side: Lazaro's (new hardware) vs Tatay's handwritten */
const rcpt2K = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14110e');
  const card = (x, y, rot, k, fn) => { if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k); g.translate(x + 220, y + 330); g.rotate(rot); g.scale(backE(k), backE(k)); g.translate(-220, -330); fn(); g.restore(); };
  card(70, 260, -0.03, ss(t * 4), () => { g.fillStyle = '#fbfbf6'; rr(g, 0, 0, 440, 660, 10); g.fill(); g.fillStyle = '#c8302a'; rr(g, 0, 0, 440, 90, 10); g.fill(); txt(g, 'RESIBO NI LAZARO', 220, 46, 40, '#fff', 400, { ow: 0 });
    plain(g, 'LUCKY STAR HARDWARE', 220, 140, 32, '#1d1420', 400, 'center'); plain(g, 'Petsa: Marso 12, 2025', 220, 196, 28, '#3a3a46', 400, 'center', '');
    [['Semento, 80 sako', '₱24,000'], ['Bakal, 120 piraso', '₱61,000'], ['Kahoy at plywood', '₱48,000'], ['Labor', '₱167,000']].forEach(([a, b], i) => { plain(g, a, 30, 270 + i * 56, 26, '#3a3a46', 260, 'left', ''); plain(g, b, 410, 270 + i * 56, 26, '#1d1420', 150, 'right'); });
    plain(g, 'KABUUAN: ₱300,000', 220, 520, 34, '#1d1420', 400, 'center'); const ks = ss((t - 0.32) * 5); if (ks > 0) { g.save(); g.globalAlpha = ks; stampC(g, 300, 600, 70, '#6a3ab0', 'EST.', 'NOB 2026', 0.25); g.restore(); } });
  card(570, 300, 0.035, ss((t - 0.12) * 4), () => { g.fillStyle = '#f2e6c4'; rr(g, 0, 0, 440, 660, 10); g.fill(); g.fillStyle = '#2a6a4a'; rr(g, 0, 0, 440, 90, 10); g.fill(); txt(g, 'RESIBO NI TATAY', 220, 46, 40, '#fff', 400, { ow: 0 });
    plain(g, 'Sulat-kamay ni Ernesto', 220, 140, 30, '#2a2a5a', 400, 'center', 'italic bold'); plain(g, 'Marso 2019', 220, 196, 30, '#2a2a5a', 400, 'center', 'italic');
    ['Semento — 60 sako', 'Kahoy na narra', 'Pako at bisagra', 'Yero, 30 piraso'].forEach((a, i) => plain(g, a, 40, 280 + i * 56, 28, '#2a2a5a', 380, 'left', 'italic'));
    g.strokeStyle = '#2a2a5a'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 30; k++) g.lineTo(140 + k * 6, 580 - 12 * Math.sin(k * 0.7)); g.stroke(); plain(g, 'E. Mendoza', 220, 620, 26, '#2a2a5a', 300, 'center', 'italic'); });
  const kc = ss((t - 0.42) * 4); if (kc > 0) { g.save(); g.strokeStyle = '#e02a2a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.ellipse(370, 860, 120, 110, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * kc); g.stroke(); g.restore(); }
  const kb = ss((t - 0.5) * 4); if (kb > 0) { g.save(); g.globalAlpha = kb; g.fillStyle = 'rgba(16,12,20,0.92)'; rr(g, 80, 1060, W - 160, 300, 36); g.fill(); g.strokeStyle = '#f2c230'; g.lineWidth = 6; g.stroke();
    plain(g, 'Binili raw: MARSO 2025', W / 2, 1140, 46, '#f4e8c8', 880, 'center'); plain(g, 'Nagbukas ang tindahan: NOBYEMBRE 2026', W / 2, 1220, 42, '#ff9a9a', 880, 'center'); plain(g, 'Ang permit ni Tatay: 2019', W / 2, 1295, 40, '#9ae8b0', 880, 'center'); g.restore(); }
  tagK(g, o, t, 0.66, 1560); g.restore(); };
/** Cheska's channel: banned */
const banK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0f0d16');
  g.fillStyle = '#1d1c24'; rr(g, 140, 150, W - 280, 1600, 80); g.fill(); g.strokeStyle = '#3a3846'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#18161e'; rr(g, 170, 240, W - 340, 1460, 40); g.fill();
  g.fillStyle = '#ff5ab0'; g.beginPath(); g.arc(W / 2, 470, 110, 0, 7); g.fill(); g.fillStyle = '#2a2430'; g.beginPath(); g.arc(W / 2, 470, 96, 0, 7); g.fill(); plain(g, 'CV', W / 2, 474, 80, '#ffb8e0', 200, 'center');
  plain(g, '@chesk.vibes', W / 2, 640, 48, '#fff', 680, 'center');
  const f0 = 172000, n = Math.round(f0 * (1 - ss((t - 0.15) * 2.5))); plain(g, (n >= 1000 ? Math.round(n / 1000) + 'K' : n) + ' followers', W / 2, 710, 36, n ? '#c8c0d0' : '#ff6a8a', 680, 'center', '');
  const k = backE(ss((t - 0.25) * 5)); if (k > 0) { g.save(); g.translate(W / 2, 1000); g.scale(k, k); g.fillStyle = '#2a1820'; rr(g, -330, -170, 660, 340, 36); g.fill(); g.strokeStyle = '#ff4a6a'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = '#ff4a6a'; g.lineWidth = 12; g.beginPath(); g.arc(0, -70, 52, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-36, -34); g.lineTo(36, -106); g.stroke();
    txt(g, 'NA-BAN ANG CHANNEL', 0, 30, 56, '#ff6a8a', 600, { ow: 0 }); plain(g, 'Dahilan: pekeng content at panloloko', 0, 100, 30, '#e8c8d0', 600, 'center', ''); g.restore(); }
  const kf = ss((t - 0.55) * 4); if (kf > 0) { g.save(); g.globalAlpha = kf; g.fillStyle = '#26232e'; rr(g, 220, 1300, W - 440, 130, 30); g.fill(); plain(g, 'Hindi na maaaring mag-live.', W / 2, 1365, 36, '#c8c0d0', W - 500, 'center', ''); g.restore(); }
  g.restore(); };
/** the agreement before the Lupon: Berta signs in her own name */
const pactK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#120f0c');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.01); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#fbf8ee'; rr(g, 90, 220, W - 180, 1440, 10); g.fill(); g.restore();
  txt(g, 'KASUNDUAN', W / 2, 340, 96, '#1d1a14', 820, { ow: 0 }); plain(g, 'Lupong Tagapamayapa, Barangay San Isidro', W / 2, 420, 30, '#5a5040', 820, 'center', '');
  ['1. Babayaran ang lahat ng nagastos ni Joy.', '2. Hihingi ng tawad nang totoo.', '3. Wala nang pekeng papel. Kailanman.'].forEach((ln, i) => { const k = ss((t * 2 - i * 0.18) * 3); if (k <= 0) return; g.save(); g.globalAlpha = k; plain(g, ln, 160, 560 + i * 110, 40, '#2a2a30', W - 320, 'left', ''); g.restore(); });
  g.strokeStyle = '#1d1a14'; g.lineWidth = 3; g.beginPath(); g.moveTo(240, 1240); g.lineTo(840, 1240); g.stroke(); plain(g, 'Lagda ni ALING BERTA (sariling pangalan)', W / 2, 1290, 32, '#5a5040', 820, 'center', '');
  sigLine(g, 300, 1200, 480, cl((t - 0.3) * 2.2), false);
  tagK(g, o, t, 0.72, 1500); g.restore(); };
/** Wi-Fi renamed: BERTA'S HOUSE crossed out, BAHAY NI TATAY connected */
const wifi2K = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0f0d16');
  g.fillStyle = '#1d1c24'; rr(g, 120, 140, W - 240, 1640, 80); g.fill(); g.strokeStyle = '#3a3846'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#f4f4f8'; rr(g, 150, 230, W - 300, 1500, 40); g.fill();
  plain(g, '9:41', 210, 290, 38, '#1d1420', 200, 'left'); txt(g, 'Pangalan ng Wi-Fi', 210, 400, 70, '#1d1420', 660, { ow: 0, align: 'left' });
  g.fillStyle = '#ffffff'; rr(g, 180, 500, W - 360, 160, 28); g.fill(); plain(g, 'DATI', 220, 540, 28, '#9a9aa8', 300, 'left');
  txt(g, "BERTA'S HOUSE", 220, 605, 58, '#9a7a86', 560, { ow: 0, align: 'left' }); const kx = ss((t - 0.12) * 5); if (kx > 0) { g.strokeStyle = '#e8326a'; g.lineWidth = 9; g.beginPath(); g.moveTo(210, 608); g.lineTo(210 + 560 * kx, 600); g.stroke(); }
  const k = backE(ss((t - 0.3) * 4)); if (k > 0) { g.save(); g.translate(W / 2, 830); g.scale(k, k); g.translate(-W / 2, -830); g.fillStyle = '#e6f8ec'; rr(g, 180, 720, W - 360, 220, 28); g.fill(); g.strokeStyle = '#2a9a5a'; g.lineWidth = 6; g.stroke();
    plain(g, 'BAGO', 220, 765, 28, '#2a9a5a', 300, 'left'); wifiI(g, 260, 885, 80, '#1d1420'); txt(g, 'BAHAY NI TATAY', 330, 850, 70, '#1f6a3a', 520, { ow: 0, align: 'left' });
    const kc = ss((t - 0.5) * 4); if (kc > 0) { g.globalAlpha = kc; plain(g, '✓ Nakakonekta', 332, 905, 32, '#2a9a5a', 440, 'left'); } g.restore(); }
  const kp = ss((t - 0.62) * 3); if (kp > 0) { g.save(); g.globalAlpha = kp; plain(g, 'Password: walang bisitang hindi umaalis', W / 2, 1100, 34, '#5a5a6a', 760, 'center', 'italic'); g.restore(); }
  g.restore(); };

/** cassette tape insert: one big tape with Nanay's handwritten label; o.nums flips through the numbers, o.l1 the top line, o.tag a line under it */
const cass = (g, cx, cy, s, l1, l2, tint = '#2a2a30') => { g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = tint; rr(g, -380, -240, 760, 480, 34); g.fill(); g.fillStyle = 'rgba(255,255,255,0.08)'; rr(g, -360, -222, 720, 40, 16); g.fill();
  g.fillStyle = '#f6eed6'; rr(g, -330, -200, 660, 250, 18); g.fill(); g.fillStyle = '#d84a3a'; g.fillRect(-330, -200, 660, 26); g.fillStyle = '#e8c04a'; g.fillRect(-330, 30, 660, 20);
  g.strokeStyle = 'rgba(40,60,140,0.35)'; g.lineWidth = 3; for (const y of [-120, -60, 0]) { g.beginPath(); g.moveTo(-300, y); g.lineTo(300, y); g.stroke(); }
  g.save(); g.rotate(-0.03); g.fillStyle = '#1f3a8a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let px = 74; g.font = `italic bold ${px}px Georgia`; while (g.measureText(l1).width > 580 && px > 20) { px -= 2; g.font = `italic bold ${px}px Georgia`; } g.fillText(l1, 0, -128);
  px = 86; g.font = `italic bold ${px}px Georgia`; while (g.measureText(l2).width > 580 && px > 20) { px -= 2; g.font = `italic bold ${px}px Georgia`; } g.fillText(l2, 0, -38); g.restore();
  g.fillStyle = '#1a1a1e'; rr(g, -220, 80, 440, 110, 50); g.fill(); for (const x of [-120, 120]) { g.fillStyle = '#f2f2ee'; g.beginPath(); g.arc(x, 135, 42, 0, 7); g.fill(); g.fillStyle = '#1a1a1e'; g.beginPath(); g.arc(x, 135, 22, 0, 7); g.fill();
    g.fillStyle = '#f2f2ee'; for (let k = 0; k < 6; k++) { const a = k * 1.047; g.fillRect(x + Math.cos(a) * 20 - 3, 135 + Math.sin(a) * 20 - 3, 6, 6); } }
  g.fillStyle = '#5a3a2a'; g.fillRect(-60, 110, 120, 50); g.restore(); };
const tapeK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#120e14');
  const nums = o.nums || [o.num || 1], i = Math.min(nums.length - 1, Math.floor(t * nums.length * 1.0001)), n = nums[i];
  for (let k = 3; k >= 1; k--) cass(g, W / 2 + k * 18, 860 - k * 26, 1.05, '', '', ['#3a2a3a', '#2a3a4a', '#4a3a2a'][k - 1]);
  const pop = nums.length > 1 ? backE(ss(((t * nums.length) % 1) * 4)) : backE(ss(t * 5)); cass(g, W / 2, 860, 1.05 * (0.92 + 0.08 * pop), o.l1 || 'Para kay Paolo', 'Linggo #' + n);
  if (o.tag) { const k = ss((t - 0.25) * 4); if (k > 0) { g.globalAlpha *= k; txt(g, o.tag, W / 2, 1420, 66, '#ffd88a', 900, { ow: 0.14 }); } }
  g.restore(); };
const KIND = { tape: tapeK, permit: permitK, rcpt2: rcpt2K, ban: banK, pact: pactK, wifi2: wifi2K, sig2: sig2K, stamps: stampsK, hook: hookK, receipts: receiptsK, letter: letterK, list: listK, rec: recK, replay: replayK, sig: sigK, wifi: wifiK, deed: deedK, live: liveK, post: postK, bills: billsK, next: nextK, rcpt, title: titleK, page, chip, bubble: bubbleK, call: callK, means, end: endK, app: appFrame, comments: commentSheet, toast, views: viewsChip, words, name: nameTag, dialog, analytics, profile, cap: capCard, stitch, counter };
// ===== "Hindi Ko Siya Anak" inserts =====
/** the DNA result: the paternity table, then 0% in red */
const dnaK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0e1014');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.01); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#fbfbf8'; rr(g, 90, 220, W - 180, 1480, 10); g.fill(); g.restore();
  g.fillStyle = '#2a5aa0'; g.fillRect(90, 220, W - 180, 150); txt(g, 'DNA TEST RESULT', W / 2, 315, 70, '#ffffff', 800, { ow: 0 });
  plain(g, 'PATERNITY TEST REPORT', W / 2, 440, 40, '#2a3a5a', 800, 'center', 'bold');
  const rows = [['Alleged Father', 'RICO DIZON'], ['Child', 'AYLA DIZON'], ['Markers tested', '24 loci'], ['Matching markers', '0 / 24']];
  rows.forEach(([a, b], i) => { const y = 560 + i * 92; g.strokeStyle = 'rgba(40,50,80,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(150, y + 30); g.lineTo(W - 150, y + 30); g.stroke(); plain(g, a, 160, y, 36, '#5a6070', 420, 'left', ''); plain(g, b, W - 160, y, 38, '#1a2030', 440, 'right', 'bold'); });
  plain(g, 'PROBABILITY OF PATERNITY', W / 2, 1060, 46, '#1a2030', 820, 'center', 'bold');
  const k = cl((t - 0.3) * 3.2); if (k > 0) { const s = 0.7 + 0.3 * backE(k); g.save(); g.translate(W / 2, 1260); g.scale(s, s); g.globalAlpha *= k; txt(g, '0%', 0, 0, 240, '#d8202a', 600, { ow: 0 }); g.restore(); }
  const k2 = cl((t - 0.55) * 3); if (k2 > 0) { g.save(); g.globalAlpha *= k2; g.translate(W / 2, 1500); g.rotate(-0.08); g.strokeStyle = '#d8202a'; g.lineWidth = 8; rr(g, -330, -70, 660, 140, 20); g.stroke(); txt(g, 'EXCLUDED', 0, 24, 84, '#d8202a', 600, { ow: 0 }); g.restore(); }
  g.restore(); };
/** Ayla's crayon drawing (family) and, later, the words under it */
const drawK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14110e');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(0.015); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#fbfaf2'; rr(g, 80, 240, W - 160, 1440, 6); g.fill(); g.restore();
  g.save(); g.translate(0, 60); g.lineCap = 'round'; g.lineJoin = 'round';
  const fig = (x, y, s, col, hair) => { g.lineWidth = 12 * s; g.fillStyle = '#f2c8a0'; g.strokeStyle = '#3a2a20'; g.beginPath(); g.arc(x, y, 60 * s, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3a2a20'; for (const dx of [-20, 20]) { g.beginPath(); g.arc(x + dx * s, y - 6 * s, 7 * s, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y + 14 * s, 26 * s, 0.2, Math.PI - 0.2); g.stroke();
    if (hair) hair(x, y, s); g.strokeStyle = col; g.lineWidth = 16 * s; g.beginPath(); g.moveTo(x, y + 60 * s); g.lineTo(x, y + 260 * s); g.moveTo(x - 110 * s, y + 130 * s); g.lineTo(x + 110 * s, y + 130 * s); g.moveTo(x, y + 260 * s); g.lineTo(x - 70 * s, y + 400 * s); g.moveTo(x, y + 260 * s); g.lineTo(x + 70 * s, y + 400 * s); g.stroke(); };
  fig(300, 520, 1.15, '#1f3f9a'); g.fillStyle = '#1a1a1a'; for (const dx of [-126, 126]) { g.beginPath(); g.arc(300 + dx, 520 + 150, 26, 0, 7); g.fill(); }
  fig(560, 700, 0.75, '#9a6ad0', (x, y, s) => { g.strokeStyle = '#3a2a20'; g.lineWidth = 12 * s; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd * 55 * s, y - 10 * s); g.lineTo(x + sd * (72 + (sd < 0 ? 0 : 10)) * s, y + (sd < 0 ? 60 : 100) * s); g.stroke(); g.fillStyle = '#d8202a'; g.beginPath(); g.arc(x + sd * 74 * s, y + (sd < 0 ? 66 : 106) * s, 14 * s, 0, 7); g.fill(); } });
  fig(800, 560, 0.95, '#2a9a5a', (x, y, s) => { g.fillStyle = '#a8a4a8'; g.beginPath(); g.arc(x, y - 70 * s, 26 * s, 0, 7); g.fill(); }); g.strokeStyle = '#8a8a90'; g.lineWidth = 12; g.beginPath(); g.moveTo(900, 690); g.lineTo(950, 560); g.stroke(); g.beginPath(); g.arc(955, 545, 22, 0, 7); g.stroke();
  g.fillStyle = '#f2c230'; g.beginPath(); g.arc(880, 330, 60, 0, 7); g.fill(); g.fillStyle = '#d8304a'; for (const [x, y] of [[170, 320], [600, 360]]) { g.beginPath(); g.arc(x - 22, y, 24, 0, 7); g.arc(x + 22, y, 24, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 46, y + 6); g.lineTo(x, y + 60); g.lineTo(x + 46, y + 6); g.fill(); }
  plain(g, 'PAPA', 300, 1000, 54, '#1f3f9a', 300, 'center', 'bold'); plain(g, 'AKO', 560, 1080, 46, '#9a6ad0', 300, 'center', 'bold'); plain(g, 'LOLA', 800, 1000, 50, '#2a9a5a', 300, 'center', 'bold'); g.restore();
  const L = o.lines || []; L.forEach((ln, i) => { const k = ss((t - (o.wordsAt ?? 0.3) - i * 0.12) * 4); if (k <= 0) return; g.save(); g.globalAlpha *= k; plain(g, ln, W / 2, 1290 + i * 96, 58, '#c8302a', W - 260, 'center', 'bold'); g.restore(); });
  g.restore(); };
/** the Father's Day card */
const cardK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#16121c');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.02); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#ffe8a0'; rr(g, 110, 230, W - 220, 1440, 20); g.fill(); g.strokeStyle = '#2a6ab0'; g.lineWidth = 14; rr(g, 140, 260, W - 280, 1380, 16); g.stroke(); g.restore();
  txt(g, "HAPPY FATHER'S DAY!", W / 2, 400, 76, '#d8304a', 760, { ow: 0 });
  g.save(); g.lineCap = 'round'; g.lineWidth = 16; g.fillStyle = '#f2c8a0'; g.strokeStyle = '#3a2a20'; g.beginPath(); g.arc(W / 2, 600, 80, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3a2a20'; for (const dx of [-26, 26]) { g.beginPath(); g.arc(W / 2 + dx, 590, 9, 0, 7); g.fill(); } g.beginPath(); g.arc(W / 2, 612, 34, 0.2, Math.PI - 0.2); g.stroke();
  g.strokeStyle = '#1f3f9a'; g.lineWidth = 22; g.beginPath(); g.moveTo(W / 2, 680); g.lineTo(W / 2, 900); g.moveTo(W / 2 - 150, 760); g.lineTo(W / 2 + 150, 760); g.moveTo(W / 2, 900); g.lineTo(W / 2 - 90, 1060); g.moveTo(W / 2, 900); g.lineTo(W / 2 + 90, 1060); g.stroke();
  g.fillStyle = '#1a1a1a'; for (const dx of [-168, 168]) { g.beginPath(); g.arc(W / 2 + dx, 760, 34, 0, 7); g.fill(); } g.restore();
  const L = o.lines || []; L.forEach((ln, i) => { const k = ss((t * (L.length + 1) - i - 0.3) * 2.4); if (k <= 0) return; g.save(); g.globalAlpha *= k; plain(g, ln, W / 2, 1180 + i * 92, 54, '#2a3a8a', W - 300, 'center', 'bold'); g.restore(); });
  g.restore(); };
/** the custody petition from their lawyer */
const petK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#101216');
  g.fillStyle = '#f8f6ee'; rr(g, 100, 220, W - 200, 1480, 8); g.fill();
  plain(g, 'REPUBLIKA NG PILIPINAS', W / 2, 330, 34, '#3a3a46', 800, 'center', 'bold'); plain(g, 'FAMILY COURT', W / 2, 390, 40, '#1a1a24', 800, 'center', 'bold');
  txt(g, 'PETISYON PARA SA', W / 2, 540, 66, '#1a1a24', 820, { ow: 0 }); txt(g, 'KUSTODIYA', W / 2, 630, 90, '#a8202a', 820, { ow: 0 });
  plain(g, 'Petitioner:', 170, 780, 36, '#5a5a66', 400, 'left', ''); plain(g, 'DEXTER VILLAREAL', 460, 780, 40, '#1a1a24', 460, 'left', 'bold');
  plain(g, 'Respondent:', 170, 860, 36, '#5a5a66', 400, 'left', ''); plain(g, 'RICO DIZON', 460, 860, 40, '#1a1a24', 460, 'left', 'bold');
  plain(g, 'Minor:', 170, 940, 36, '#5a5a66', 400, 'left', ''); plain(g, 'AYLA DIZON, 7', 460, 940, 40, '#1a1a24', 460, 'left', 'bold');
  g.strokeStyle = 'rgba(30,30,40,0.25)'; g.lineWidth = 4; for (let y = 1030; y < 1480; y += 50) { g.beginPath(); g.moveTo(170, y); g.lineTo(W - 170 - ((y * 13) % 140), y); g.stroke(); }
  const k = cl((t - 0.45) * 3); if (k > 0) { g.save(); g.globalAlpha *= k; g.translate(W / 2 + 140, 1580); g.rotate(-0.1); g.strokeStyle = '#2a4aa0'; g.lineWidth = 7; rr(g, -230, -56, 460, 112, 14); g.stroke(); txt(g, 'RECEIVED', 0, 20, 70, '#2a4aa0', 420, { ow: 0 }); g.restore(); }
  g.restore(); };
Object.assign(KIND, { dna: dnaK, drawing: drawK, card: cardK, pet: petK });
export const drawOverlays = (g, f, items) => { const src = g.canvas.ownerDocument.getElementById('c');
  for (const o of items) { if (f < o.a || f > o.b) continue; const t = (f - o.a) / Math.max(1, o.b - o.a), tl = (f - o.a) / 30; const out = o.fadeOut ? ss((o.b - f) / 8) : 1;
    g.save(); g.globalAlpha = out; KIND[o.k](g, o, t, tl, src); g.restore(); } };
// ===== "Sinangla Ko ang Singsing" inserts =====
// Paolo's Facebook post (full-screen insert): profile row, the caption, a photo of the mall atrium with a heart, the check-in line
const fbSK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0c0e16'); const k = 0.96 + 0.04 * ss(t * 3);
  g.translate(W / 2, Hh / 2); g.scale(k, k); g.translate(-W / 2, -Hh / 2);
  g.fillStyle = '#ffffff'; rr(g, 70, 300, W - 140, 1300, 30); g.fill(); g.fillStyle = '#1877f2'; rr(g, 70, 300, W - 140, 110, 30); g.fill(); g.fillRect(70, 360, W - 140, 50); txt(g, 'facebook', 200, 358, 56, '#ffffff', 300, { ow: 0, align: 'left' });
  avatar(g, 170, 500, 58, 'paolo'); plain(g, 'Paolo Reyes', 250, 478, 44, '#1a1c24', 640, 'left'); plain(g, '📍 SM San Roque  •  2h', 250, 530, 32, '#65676b', 640, 'left', '');
  const cap = 'Bukas, ang pinakamahalagang tanong ng buhay ko. 💍'; const L = wrap(g, cap, 44, W - 260, ''); L.forEach((ln, i) => plain(g, ln, 120, 630 + i * 58, 44, '#1a1c24', W - 240, 'left', ''));
  g.save(); rr(g, 110, 780, W - 220, 600, 16); g.clip(); const gr = g.createLinearGradient(0, 780, 0, 1380); gr.addColorStop(0, '#f2e8d8'); gr.addColorStop(1, '#d8c8b0'); g.fillStyle = gr; g.fillRect(110, 780, W - 220, 600);
  g.fillStyle = '#c8b8a0'; g.fillRect(110, 1200, W - 220, 180); for (let k = 0; k < 4; k++) { g.fillStyle = ['#2a6fb0', '#c0283a', '#e8b830', '#4f8a6a'][k]; g.fillRect(140 + k * 210, 880, 180, 40); g.fillStyle = '#cfe8f0'; g.fillRect(150 + k * 210, 930, 160, 200); }
  g.strokeStyle = '#e8406a'; g.lineWidth = 26; g.beginPath(); g.arc(W / 2, 1160, 190, Math.PI, 0); g.stroke(); heart(g, W / 2, 1060, 90, '#ff3a5c'); g.restore();
  const n = Math.floor(12 + 240 * ss(t * 1.5)); heart(g, 150, 1450, 26, '#ff3a5c'); plain(g, n + ' reactions', 190, 1450, 34, '#65676b', 400, 'left', ''); plain(g, '38 comments', W - 120, 1450, 34, '#65676b', 400, 'right', '');
  g.restore(); };
// the two receipts side by side: Carla's pawn ticket and Mercy's IOU from Paolo (same date, same reason)
const twoRK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#120e14');
  const card = (x, y, rot, bg, head, rows, k) => { if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(x, y); g.rotate(rot); g.scale(0.9 + 0.1 * backE(k), 0.9 + 0.1 * backE(k)); g.fillStyle = bg; rr(g, -230, -380, 460, 760, 18); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(-230, -380, 460, 110); txt(g, head, 0, -326, 50, '#ffffff', 420, { ow: 0.12, oc: '#5a2a3a' });
    rows.forEach(([a, b, c], i) => { plain(g, a, -200, -220 + i * 120, 30, '#5a4a52', 400, 'left', ''); plain(g, b, -200, -176 + i * 120, 40, c || '#1a1418', 410, 'left', 'bold'); }); g.restore(); };
  card(290, 900, -0.05, '#f6b8cc', 'SANGLA', [['Pangalan', 'Carla Santos'], ['Petsa', 'Hunyo 3'], ['Halaga', '₱38,000', '#a8202a'], ['Dahilan', 'Pang-opera ni Mama', '#a8202a']], ss(t * 4));
  card(790, 930, 0.05, '#fbf2c8', 'UTANG', [['Pangalan', 'Paolo Reyes'], ['Petsa', 'Hunyo 3'], ['Halaga', '₱40,000', '#a8202a'], ['Dahilan', 'Pang-opera ni Mama', '#a8202a']], ss((t - 0.2) * 4));
  const k = ss((t - 0.5) * 4); if (k > 0) { g.save(); g.globalAlpha *= k; txt(g, 'PAREHONG LALAKI', W / 2, 1480, 92, '#ff4a6a', 960); g.restore(); }
  g.restore(); };
// Mercy's phone: Trixie's engagement photo (small card in the top band, never over a face)
const engPK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#12101a'); const k = 1.75 * (0.94 + 0.06 * backE(ss(t * 4))); g.translate(W / 2, Hh / 2 - 40); g.scale(k, k);
  g.fillStyle = '#1a1c22'; rr(g, -230, -330, 460, 660, 46); g.fill(); g.fillStyle = '#fbf2f4'; rr(g, -205, -290, 410, 590, 20); g.fill();
  g.save(); rr(g, -205, -290, 410, 440, 20); g.clip(); const gr = g.createLinearGradient(0, -290, 0, 150); gr.addColorStop(0, '#ffc8d8'); gr.addColorStop(1, '#f2a0b8'); g.fillStyle = gr; g.fillRect(-205, -290, 410, 440);
  avatar(g, -80, -60, 90, 'trixie'); avatar(g, 80, -60, 90, 'paolo'); heart(g, 0, -210, 40, '#ff3a5c'); g.restore();
  plain(g, 'ENGAGED NA! 💍', 0, 200, 40, '#c8184a', 380, 'center'); plain(g, 'Trixie & Paolo', 0, 252, 32, '#5a4a52', 380, 'center', ''); g.restore(); };
// chat: Carla's message, "Seen" under it, no reply
const seenK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 330); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -440, -150, 880, 300, 40); g.fill(); avatar(g, -360, -70, 40, 'paolo'); plain(g, 'Paolo ❤', -300, -82, 36, '#1a1c24', 400, 'left');
  g.fillStyle = '#0084ff'; rr(g, -120, -20, 520, 86, 40); g.fill(); plain(g, 'Babe, kumusta si Mama? 🙏', 140, 24, 32, '#ffffff', 480, 'center', '');
  plain(g, t > 0.3 ? 'Seen 2 days ago' : 'Delivered', 390, 104, 28, '#8a8d93', 400, 'right', ''); g.restore(); };
Object.assign(KIND, { fbS: fbSK, twoR: twoRK, engP: engPK, seen: seenK });
// ===== "Sa Akin Nagtagal, Sa Iba Ikinasal" inserts =====
const kateAv = (g, x, y, r) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = '#f2c84a'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.fillStyle = '#e0b090'; g.beginPath(); g.arc(x, y + r * 0.2, r * 0.6, 0, 7); g.fill();
  g.fillStyle = '#3a2216'; g.beginPath(); g.arc(x, y + r * 0.05, r * 0.66, Math.PI * 1.02, -0.02); g.fill(); g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.22, y + r * 0.2, r * 0.08, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = r * 0.07; g.beginPath(); g.arc(x, y + r * 0.36, r * 0.18, 0.2, Math.PI - 0.2); g.stroke(); g.restore(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
// lock-screen notification in the top band: the missed calls pile up to 14, then the voice message line
const missedK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 280); g.scale(k, k);
  g.fillStyle = 'rgba(24,26,34,0.94)'; rr(g, -470, -150, 940, 300, 50); g.fill(); kateAv(g, -360, -40, 70); const n = Math.max(1, Math.min(14, Math.round(1 + 13 * ss(t * 1.6))));
  txt(g, 'Kate ❤', -260, -78, 58, '#fff', 520, { ow: 0, align: 'left' }); plain(g, n + ' missed calls', -260, -10, 46, '#ff6a6a', 520, 'left', 'bold');
  if (t > 0.55) { g.globalAlpha = ss((t - 0.55) * 6); plain(g, '🎤 1 voice message • 2:14 AM', -400, 90, 38, '#cfd6e0', 800, 'left', ''); } g.restore(); };
// the voice message playing (top band): waveform + progress
const vmsgK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 280); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -460, -110, 920, 220, 50); g.fill(); kateAv(g, -370, 0, 62); g.fillStyle = '#0084ff'; g.beginPath(); g.arc(-240, 0, 44, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-256, -18, 10, 36); g.fillRect(-234, -18, 10, 36);
  for (let i = 0; i < 34; i++) { const x = -170 + i * 16, hh = 10 + 46 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)); g.fillStyle = i / 34 < t ? '#0084ff' : '#c8ccd4'; rr(g, x, -hh / 2, 9, hh, 4); g.fill(); }
  plain(g, '0:' + String(Math.min(12, Math.floor(t * 12))).padStart(2, '0') + ' / 0:12', 410, 70, 30, '#65676b', 300, 'right', ''); g.restore(); };
// video call chip (top band): "Kate ❤ • video call 04:12", then "Call ended" in red
const vcallK = (g, o, t, tl) => { const k = backE(ss(t * 6)) * ss((1 - t) * 10); g.save(); g.translate(W / 2, o.y ?? 250); g.scale(k, k); const end = o.end && t > o.end;
  g.fillStyle = 'rgba(20,18,28,0.88)'; rr(g, -420, -80, 840, 160, 80); g.fill(); kateAv(g, -330, 0, 56); g.fillStyle = end ? '#e04040' : '#3ac060'; g.beginPath(); g.arc(-260, -40, 14, 0, 7); g.fill();
  txt(g, 'Kate ❤', -240, -30, 52, '#fff', 380, { ow: 0, align: 'left' }); const s = 252 + Math.floor(tl); plain(g, end ? 'Call ended' : '📹 video call • ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), -240, 34, 34, end ? '#ff6a6a' : '#cfd6e0', 600, 'left', end ? 'bold' : '');
  g.fillStyle = '#e04040'; g.beginPath(); g.arc(340, 0, 52, 0, 7); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(340, 0); g.rotate(2.3); rr(g, -26, -9, 52, 18, 8); g.fill(); g.restore(); g.restore(); };
// the wedding invitation (full-screen insert, nothing behind it)
const inviteK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#120f14'); const k = 0.92 + 0.08 * backE(ss(t * 3));
  g.translate(W / 2, Hh / 2); g.scale(k, k); g.rotate(-0.02); g.translate(-W / 2, -Hh / 2);
  g.fillStyle = '#fbf8f0'; rr(g, 120, 330, W - 240, 1260, 20); g.fill(); g.strokeStyle = '#c8a040'; g.lineWidth = 6; rr(g, 150, 360, W - 300, 1200, 14); g.stroke(); g.lineWidth = 2; rr(g, 170, 380, W - 340, 1160, 10); g.stroke();
  for (const [x, y] of [[200, 410], [W - 200, 410], [200, 1510], [W - 200, 1510]]) { g.fillStyle = '#f2b8c6'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + 14 * Math.cos(i * 1.256), y + 14 * Math.sin(i * 1.256), 11, 0, 7); g.fill(); } g.fillStyle = '#c8a040'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  plain(g, 'Kasama ang aming mga magulang,', W / 2, 520, 34, '#7a6a5a', 760, 'center', 'italic'); plain(g, 'iniimbitahan namin kayo sa aming kasal', W / 2, 570, 34, '#7a6a5a', 760, 'center', 'italic');
  g.font = 'italic bold 120px Georgia'; g.fillStyle = '#8a6a2a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Kate', W / 2, 760); g.font = 'italic 70px Georgia'; g.fillText('&', W / 2, 870); g.font = 'italic bold 120px Georgia'; g.fillText('Mike', W / 2, 980);
  g.strokeStyle = '#c8a040'; g.lineWidth = 3; g.beginPath(); g.moveTo(300, 1090); g.lineTo(W - 300, 1090); g.stroke();
  plain(g, 'SABADO • IKA-14 NG PEBRERO', W / 2, 1170, 44, '#3a2a1a', 760, 'center', 'bold'); plain(g, 'Simbahan ng San Roque • 3:00 NH', W / 2, 1240, 36, '#5a4a3a', 760, 'center', '');
  const kk = ss((t - 0.35) * 4); if (kk > 0) { g.globalAlpha *= kk; plain(g, 'Best Man:', W / 2, 1360, 38, '#7a6a5a', 700, 'center', 'italic'); txt(g, 'JOHN', W / 2, 1440, 84, '#a8202a', 600, { ow: 0 }); }
  g.restore(); };
Object.assign(KIND, { missed: missedK, vmsg: vmsgK, vcall: vcallK, invite: inviteK });
// ===== "Pinatawad Niya Ako" inserts =====
const faceAv = (g, x, y, r, bg, skin, hair, top = '#3a3a4a') => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = bg; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.fillStyle = top; g.beginPath(); g.ellipse(x, y + r * 0.95, r * 0.75, r * 0.45, 0, 0, 7); g.fill();
  g.fillStyle = skin; g.beginPath(); g.arc(x, y + r * 0.05, r * 0.5, 0, 7); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(x, y - r * 0.05, r * 0.54, Math.PI * 1.02, -0.02); g.fill(); g.restore(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const nurseIcon = (g, x, y, r) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#e8eef4'; g.fill(); g.fillStyle = '#e04a4a'; g.fillRect(x - r * 0.14, y - r * 0.5, r * 0.28, r); g.fillRect(x - r * 0.5, y - r * 0.14, r, r * 0.28); g.restore(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
// lock-screen voice-message notification (top band): "Ma'am Head Nurse" + the waveform playing; o.reveal strikes the fake name and shows RAMON
const rmsgK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 290); g.scale(k, k);
  g.fillStyle = 'rgba(22,24,32,0.94)'; rr(g, -470, -150, 940, 300, 50); g.fill(); nurseIcon(g, -370, -50, 62);
  plain(g, "Ma'am Head Nurse", -280, -92, 50, '#ffffff', 560, 'left', 'bold'); plain(g, o.time || '2:07 AM', 420, -92, 30, '#9aa0ac', 200, 'right', '');
  if (o.reveal) { const r = ss((t - 0.2) * 3); if (r > 0) { g.strokeStyle = '#ff4a5a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-284, -92); g.lineTo(-284 + 420 * r, -92); g.stroke(); }
    if (t > 0.45) { g.globalAlpha = ss((t - 0.45) * 5); txt(g, '= RAMON', 0, 40, 96, '#ff5a6a', 760, {}); } }
  else { g.fillStyle = '#3ac060'; g.beginPath(); g.arc(-370, 70, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-382, 52); g.lineTo(-352, 70); g.lineTo(-382, 88); g.fill(); const p = o.play ? cl((t - 0.12) / 0.8) : 0;
    for (let i = 0; i < 36; i++) { const x = -300 + i * 19, hh = 12 + 52 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)); g.fillStyle = i / 36 < p ? '#3ac060' : '#5a5e6a'; rr(g, x, 70 - hh / 2, 11, hh, 5); g.fill(); }
    plain(g, '🎤 Voice message • 0:0' + Math.min(4, Math.floor(p * 4) + (o.play ? 0 : 4)), -300, 128, 28, '#9aa0ac', 600, 'left', ''); }
  g.restore(); };
// the office group chat with the parking-lot photo (full-screen insert, nothing behind it)
const gchatK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0e1016'); const k = 0.94 + 0.06 * backE(ss(t * 3)); g.translate(W / 2, Hh / 2); g.scale(k, k); g.translate(-W / 2, -Hh / 2);
  g.fillStyle = '#f2f3f6'; rr(g, 110, 300, W - 220, 1320, 50); g.fill(); g.fillStyle = '#1f7a7a'; rr(g, 110, 300, W - 220, 150, 50); g.fill(); g.fillRect(110, 400, W - 220, 50);
  plain(g, 'DELTA OFFICE GC 🎄', 200, 375, 46, '#fff', 700, 'left', 'bold'); plain(g, '38 members', 200, 425, 28, '#cfe8e8', 600, 'left', '');
  const ph = [190, 500, W - 380, 560]; g.save(); rr(g, ...ph, 24); g.clip(); const gr = g.createLinearGradient(0, ph[1], 0, ph[1] + ph[3]); gr.addColorStop(0, '#141a30'); gr.addColorStop(1, '#2a2a3a'); g.fillStyle = gr; g.fillRect(...ph);
  g.fillStyle = '#ffe6b0'; g.fillRect(ph[0] + 30, ph[1] + 40, 150, 120); g.fillStyle = '#e8e8ea'; rr(g, ph[0] + 380, ph[1] + 330, 300, 120, 30); g.fill(); g.fillStyle = '#f2c230'; g.fillRect(ph[0] + 480, ph[1] + 312, 80, 24);
  for (const [x, c, hc] of [[ph[0] + 250, '#7a1e2a', '#17110e'], [ph[0] + 318, '#127a5a', '#5a2a18']]) { g.fillStyle = c; rr(g, x - 40, ph[1] + 250, 80, 220, 30); g.fill(); g.fillStyle = '#c98a5e'; g.beginPath(); g.arc(x, ph[1] + 215, 38, 0, 7); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(x, ph[1] + 205, 40, Math.PI, 0); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 400; i++) g.fillRect((i * 97) % W, ph[1] + (i * 53) % ph[3], 3, 3); g.restore();
  const msgs = [['Rex', '👀👀👀 si Kevin ba \'yan?!', 0.25], ['Mae', 'grabe ang Christmas party 😱', 0.45], ['Rex', 'pa-send sa GC ng ospital 😂', 0.65]];
  msgs.forEach(([n, m, at], i) => { const a = ss((t - at) * 6); if (a <= 0) return; g.globalAlpha = a; const y = 1130 + i * 150; g.fillStyle = '#ffffff'; rr(g, 190, y, 640, 120, 36); g.fill(); plain(g, n, 230, y + 34, 28, '#1f7a7a', 400, 'left', 'bold'); plain(g, m, 230, y + 80, 34, '#1a1c24', 580, 'left', ''); });
  g.globalAlpha = 1; g.restore(); };
// the proof Kevin shows (top band card): chat, taxi receipt, time home
const proofK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 300); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -460, -170, 920, 340, 44); g.fill(); const items = [['💬', 'Text kay Joy: "Pauwi na ako, Love."', 0.1], ['🧾', 'Taxi receipt • 11:42 PM', 0.35], ['🏠', 'Nakauwi: 12:15 AM', 0.6]];
  items.forEach(([ic, s, at], i) => { const a = ss((t - at) * 6); if (a <= 0) return; g.globalAlpha = a; plain(g, ic, -410, -95 + i * 100, 48, '#000', 80, 'left', ''); plain(g, s, -330, -95 + i * 100, 38, '#1a1c24', 760, 'left', 'bold'); g.fillStyle = '#3ac060'; plain(g, '✔', 420, -95 + i * 100, 44, '#3ac060', 60, 'right', 'bold'); });
  g.restore(); };
Object.assign(KIND, { rmsg: rmsgK, gchat: gchatK, proof: proofK });
// ===== "Lima Kami Dati sa Hapag" inserts (top band cards; never over a face) =====
// video call chip: the caller's avatar, name, "video call • m:ss"
const pcallK = (g, o, t, tl) => { const k = backE(ss(t * 6)) * ss((1 - t) * 10); g.save(); g.translate(W / 2, o.y ?? 260); g.scale(k, k);
  g.fillStyle = 'rgba(20,18,28,0.9)'; rr(g, -430, -84, 860, 168, 84); g.fill(); faceAv(g, -340, 0, 58, o.bg || '#f2d8a0', '#c48a60', '#2a1612', o.top || '#f6f6f2'); g.fillStyle = '#3ac060'; g.beginPath(); g.arc(-292, -44, 14, 0, 7); g.fill();
  txt(g, o.name || 'Ate Grace', -250, -28, 50, '#fff', 400, { ow: 0, align: 'left' }); const s = (o.t0 || 12) + Math.floor(tl); plain(g, '📹 video call • ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), -250, 36, 32, '#cfd6e0', 520, 'left', '');
  g.fillStyle = '#e04040'; g.beginPath(); g.arc(350, 0, 50, 0, 7); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(350, 0); g.rotate(2.3); rr(g, -25, -9, 50, 18, 8); g.fill(); g.restore(); g.restore(); };
// the voice recording sent to the siblings: waveform bubble + the two names getting a check each
const psendK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 320); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -460, -190, 920, 380, 46); g.fill(); plain(g, 'Ipadala kay:', -400, -130, 32, '#65676b', 400, 'left', '');
  g.fillStyle = '#0084ff'; rr(g, -400, -86, 800, 92, 46); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-362, -62); g.lineTo(-330, -40); g.lineTo(-362, -18); g.fill();
  for (let i = 0; i < 30; i++) { const x = -300 + i * 19, hh = 10 + 46 * Math.abs(Math.sin(i * 1.3) * Math.cos(i * 0.7)); g.fillStyle = 'rgba(255,255,255,0.9)'; rr(g, x, -40 - hh / 2, 10, hh, 5); g.fill(); } plain(g, '0:21', 360, -40, 30, '#ffffff', 120, 'right', 'bold');
  [['Ate Grace', 0.35], ['Kuya Nonoy', 0.6]].forEach(([n, at], i) => { const a = ss((t - at) * 6); plain(g, n, -400 + i * 420, 80, 40, '#1a1c24', 380, 'left', 'bold'); if (a > 0) { g.globalAlpha = a; plain(g, '✓✓ Sent', -400 + i * 420, 130, 30, '#0084ff', 380, 'left', 'bold'); g.globalAlpha = 1; } }); g.restore(); };
// Kuya Nonoy: the voice message, "Seen" under it, no reply
const pseenK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 320); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -450, -150, 900, 300, 40); g.fill(); faceAv(g, -370, -70, 40, '#cfe4f2', '#b98256', '#1a1210', '#5a6a3a'); plain(g, 'Kuya Nonoy', -310, -82, 38, '#1a1c24', 400, 'left', 'bold');
  g.fillStyle = '#0084ff'; rr(g, -80, -24, 480, 86, 43); g.fill(); for (let i = 0; i < 18; i++) { const hh = 8 + 34 * Math.abs(Math.sin(i * 1.3)); g.fillStyle = 'rgba(255,255,255,0.9)'; rr(g, -30 + i * 20, 19 - hh / 2, 9, hh, 4); g.fill(); }
  plain(g, t > 0.3 ? 'Seen ✓' : 'Delivered', 400, 104, 30, '#8a8d93', 400, 'right', t > 0.3 ? 'bold' : ''); g.restore(); };
Object.assign(KIND, { pcall: pcallK, psend: psendK, pseen: pseenK });
// ===== "Laging Wala si Lola" inserts =====
// voice call chip (top band): avatar, name, "tumatawag" or a running timer, red end button
const lcallK = (g, o, t, tl) => { const k = backE(ss(t * 6)) * ss((1 - t) * 10); g.save(); g.translate(W / 2, o.y ?? 260); g.scale(k, k);
  g.fillStyle = 'rgba(20,18,28,0.9)'; rr(g, -430, -84, 860, 168, 84); g.fill(); faceAv(g, -340, 0, 58, o.bg || '#f2d8a0', o.skin || '#b07a52', o.hair || '#c8c4c8', o.top || '#b8a8e0'); g.fillStyle = '#3ac060'; g.beginPath(); g.arc(-292, -44, 14, 0, 7); g.fill();
  txt(g, o.name || 'Lola ❤', -250, -28, 50, '#fff', 420, { ow: 0, align: 'left' }); const s = (o.t0 || 5) + Math.floor(tl);
  plain(g, o.ring ? '📞 tumatawag…' : '📞 ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), -250, 36, 32, '#cfd6e0', 520, 'left', '');
  g.fillStyle = '#e04040'; g.beginPath(); g.arc(350, 0, 50, 0, 7); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(350, 0); g.rotate(2.3); rr(g, -25, -9, 50, 18, 8); g.fill(); g.restore(); g.restore(); };
// Lola's little folded note (top band): "Huwag mong sasabihin sa Tita Mercy mo."
const lnoteK = (g, o, t, tl) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 330); g.scale(k, k); g.rotate(-0.03);
  g.fillStyle = 'rgba(0,0,0,0.25)'; rr(g, -404, -150, 820, 310, 18); g.fill(); g.fillStyle = '#fbf3d6'; rr(g, -410, -160, 820, 310, 18); g.fill();
  g.strokeStyle = 'rgba(160,120,60,0.3)'; g.lineWidth = 3; for (let y = -70; y < 140; y += 62) { g.beginPath(); g.moveTo(-370, y); g.lineTo(370, y); g.stroke(); }
  g.fillStyle = '#2a2a6a'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const L = o.lines || ['Huwag mong sasabihin', 'sa Tita Mercy mo.'];
  L.forEach((ln, i) => { const kk = ss((t * 3 - i * 0.5) * 2); if (kk <= 0) return; g.globalAlpha = kk; g.font = HAND(56); g.fillText(ln, -360, -84 + i * 64); });
  g.globalAlpha = ss((t - 0.5) * 5); g.font = HAND(50); g.textAlign = 'right'; g.fillText(o.sig || '— Lola', 360, 120); heart(g, 330, -110, 20, '#d84a5a'); g.restore(); };
// the envelopes from the biscuit tin, each with Lola's handwriting (full-screen insert, nothing behind it)
const envL = (g, x, y, w, h, lab, rot, k) => { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= k; g.fillStyle = 'rgba(0,0,0,0.3)'; rr(g, -w / 2 + 8, -h / 2 + 10, w, h, 10); g.fill();
  g.fillStyle = '#efe0b8'; rr(g, -w / 2, -h / 2, w, h, 10); g.fill(); g.strokeStyle = '#c8b07a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(0, 0); g.lineTo(w / 2, -h / 2); g.stroke();
  g.fillStyle = '#23324f'; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 58; g.font = HAND(px); while (g.measureText(lab).width > w - 60 && px > 20) { px -= 2; g.font = HAND(px); } g.fillText(lab, 0, h * 0.27); g.restore(); };
const envsK = (g, o, t, tl) => { g.save(); const al = insertBg(g, o, t, tl, '#16110c'); const z = 1 + 0.05 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.translate(-W / 2, -Hh / 2);
  const E = o.items || []; E.forEach(([lab, y, rot], i) => { const k = ss((t * (E.length + 0.6) - i * 0.9) * 2.5); if (k > 0) envL(g, W / 2, y, 860, 380, lab, rot, k); }); g.restore(); };
// Lola's letter (full-screen insert): handwriting appears line by line
const lletterK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#120f0c'); const z = 1 + 0.04 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(-0.01); g.translate(-W / 2, -Hh / 2);
  g.fillStyle = '#f8eed2'; rr(g, 80, 200, W - 160, 1520, 10); g.fill(); const gr = g.createRadialGradient(W / 2, Hh / 2, 200, W / 2, Hh / 2, 1000); gr.addColorStop(0, 'rgba(255,250,230,0)'); gr.addColorStop(1, 'rgba(150,110,60,0.35)'); g.fillStyle = gr; rr(g, 80, 200, W - 160, 1520, 10); g.fill();
  g.strokeStyle = 'rgba(160,120,60,0.25)'; g.lineWidth = 3; for (let y = 470; y < 1660; y += 96) { g.beginPath(); g.moveTo(140, y); g.lineTo(W - 140, y); g.stroke(); }
  g.fillStyle = '#23324f'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = HAND(80); g.fillText('Apo,', 150, 380);
  const lines = handWrap(g, o.text, 58, W - 320); const total = lines.reduce((s, l) => s + l.length, 0); let left = Math.round(total * cl((t - 0.06) / 0.8));
  lines.forEach((ln, i) => { if (left <= 0) return; const p = ln.slice(0, left); left -= ln.length; g.font = HAND(58); g.fillText(p, 150, 460 + i * 96); });
  if (t > 0.88) { g.globalAlpha = ss((t - 0.88) * 8); g.font = HAND(70); g.textAlign = 'right'; g.fillText('— Lola', W - 150, 460 + lines.length * 96 + 70); heart(g, W - 430, 460 + lines.length * 96 + 50, 24, '#d84a5a'); }
  g.restore(); };
// "Next week po, La." six times, each one crossed out (top band)
const nweekK = (g, o, t, tl) => { const out = ss((1 - t) * 8); g.save(); g.globalAlpha = out;
  for (let i = 0; i < 6; i++) { const k = backE(ss((t * 7 - i) * 3)); if (k <= 0) continue; g.save(); g.translate(W / 2 + (i % 2 ? 150 : -150), 180 + i * 92); g.scale(k, k); g.rotate((i % 2 ? 1 : -1) * 0.03);
    g.fillStyle = 'rgba(250,250,252,0.95)'; rr(g, -300, -38, 600, 76, 38); g.fill(); plain(g, 'Next week po, La. 🙏', -260, 2, 38, '#1a1c24', 520, 'left', 'bold');
    const x = ss((t * 7 - i - 0.6) * 3); if (x > 0) { g.strokeStyle = '#e04040'; g.lineWidth = 7; g.beginPath(); g.moveTo(-280, 0); g.lineTo(-280 + 560 * x, 0); g.stroke(); } g.restore(); }
  g.restore(); };
Object.assign(KIND, { lcall: lcallK, lnote: lnoteK, envs: envsK, lletter: lletterK, nweek: nweekK });
// ===== "Para sa'yo, Verlyn" inserts (top-band cards never over a face; full-screen inserts have nothing behind them) =====
const vAv = (g, x, y, r) => faceAv(g, x, y, r, '#ffd0dc', '#d8a47a', '#2a1812', '#f2d24a');
const aAv = (g, x, y, r) => faceAv(g, x, y, r, '#cfe4f2', '#b07c54', '#16100c', '#2a3a5e');
const popIn = (t, a = 5, b = 8) => backE(ss(t * a)) * ss((1 - t) * b);
// lock-screen text notification: "Verlyn ❤  •  ngayon" + the message
const vtextK = (g, o, t) => { const k = popIn(t); g.save(); g.translate(W / 2, o.y ?? 300); g.scale(k, k);
  g.fillStyle = 'rgba(22,24,32,0.94)'; rr(g, -470, -150, 940, 300, 50); g.fill(); vAv(g, -370, -45, 62);
  plain(g, 'Verlyn ❤', -280, -88, 48, '#ffffff', 460, 'left', 'bold'); plain(g, o.time || '11:48 PM', 420, -88, 30, '#9aa0ac', 220, 'right', '');
  const L = wrap(g, o.text, 40, 680, ''); L.forEach((ln, i) => plain(g, ln, -280, -20 + i * 52, 40, '#e8ecf2', 700, 'left', '')); g.restore(); };
// her Facebook profile photo card (+ the Add Friend button, pressed at o.press)
const fbcardK = (g, o, t) => { const k = popIn(t, 5, 9); g.save(); g.translate(W / 2, o.y ?? 420); g.scale(k, k);
  g.fillStyle = '#ffffff'; rr(g, -430, -300, 860, 600, 40); g.fill(); g.save(); rr(g, -430, -300, 860, 330, 40); g.clip(); const gr = g.createLinearGradient(0, -300, 0, 30); gr.addColorStop(0, '#ffd8a8'); gr.addColorStop(1, '#f2a0b8'); g.fillStyle = gr; g.fillRect(-430, -300, 860, 330);
  for (let i = 0; i < 9; i++) heart(g, -380 + i * 95, -250 + (i % 3) * 40, 14, 'rgba(255,255,255,0.6)'); g.restore();
  vAv(g, 0, -90, 120); plain(g, 'Verlyn', 0, 100, 56, '#1a1c24', 700, 'center', 'bold'); plain(g, 'Nakangiti lang palagi 🌸', 0, 152, 32, '#65676b', 700, 'center', '');
  if (o.press != null) { const p = t > o.press; g.fillStyle = p ? '#e4e6eb' : '#1877f2'; rr(g, -260, 200, 520, 80, 16); g.fill(); plain(g, p ? '✓ Request sent' : '➕ Add Friend', 0, 240, 38, p ? '#1a1c24' : '#ffffff', 480, 'center', 'bold');
    if (Math.abs(t - o.press) < 0.05) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(60, 240, 40 + 400 * Math.abs(t - o.press), 0, 7); g.fill(); } }
  g.restore(); };
// Facebook notification: "Verlyn accepted your friend request."
const fbnotK = (g, o, t) => { const k = popIn(t); g.save(); g.translate(W / 2, o.y ?? 300); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -470, -120, 940, 240, 44); g.fill(); g.fillStyle = '#1877f2'; g.beginPath(); g.arc(-390, -60, 30, 0, 7); g.fill(); plain(g, 'f', -390, -58, 40, '#fff', 60, 'center', 'bold');
  vAv(g, -330, 30, 58); plain(g, 'Verlyn', -250, 6, 40, '#1a1c24', 300, 'left', 'bold'); plain(g, 'accepted your friend request.', -250, 56, 34, '#3a3c44', 660, 'left', ''); plain(g, '8:02 AM', 420, -70, 28, '#8a8d93', 200, 'right', ''); g.restore(); };
// the first message: typed, erased, typed again, sent
const chatHead = (g, name) => { g.fillStyle = 'rgba(250,250,252,0.98)'; rr(g, -470, -230, 940, 460, 44); g.fill(); vAv(g, -390, -165, 40); plain(g, name || 'Verlyn', -330, -170, 38, '#1a1c24', 400, 'left', 'bold'); g.fillStyle = '#e4e6eb'; g.fillRect(-470, -112, 940, 3); };
const typeK = (g, o, t) => { const k = popIn(t, 6, 10); g.save(); g.translate(W / 2, o.y ?? 330); g.scale(k, k); chatHead(g);
  const seq = [['Hi.', 0.08, 0.16, 0.24], ['Hello po.', 0.3, 0.4, 0.5], ['Hi, Verlyn, good evening.', 0.56, 0.78, 2]]; let cur = '', sent = t > 0.86;
  for (const [s, a, b, d] of seq) { if (t >= a && t < d) { const n = t < b ? Math.ceil(s.length * (t - a) / (b - a)) : s.length; cur = s.slice(0, n); if (t > (b + d) / 2 && d < 2) cur = s.slice(0, Math.max(0, Math.round(s.length * (1 - (t - (b + d) / 2) / ((d - b) / 2))))); } }
  if (sent) { g.fillStyle = '#0084ff'; rr(g, -30, -80, 470, 80, 40); g.fill(); plain(g, 'Hi, Verlyn, good evening.', 205, -38, 32, '#fff', 440, 'center', ''); plain(g, 'Sent', 430, 26, 26, '#8a8d93', 200, 'right', ''); cur = ''; }
  g.fillStyle = '#f0f2f5'; rr(g, -430, 110, 760, 84, 42); g.fill(); plain(g, (cur || (sent ? 'Aa' : '')) + (!sent && Math.floor(t * 40) % 2 ? '|' : ''), -400, 152, 36, cur ? '#1a1c24' : '#9aa0ac', 680, 'left', '');
  g.fillStyle = '#0084ff'; g.beginPath(); g.moveTo(370, 130); g.lineTo(420, 152); g.lineTo(370, 174); g.closePath(); g.fill(); g.restore(); };
// her reply under his message
const replyK = (g, o, t) => { const k = popIn(t, 6, 10); g.save(); g.translate(W / 2, o.y ?? 330); g.scale(k, k); chatHead(g);
  g.fillStyle = '#0084ff'; rr(g, -30, -90, 470, 76, 38); g.fill(); plain(g, 'Hi, Verlyn, good evening.', 205, -51, 32, '#fff', 440, 'center', '');
  if (t > 0.12) { const a = backE(ss((t - 0.12) * 6)); g.save(); g.translate(-200, 60); g.scale(a, a); g.fillStyle = '#e4e6eb'; rr(g, -240, -60, 640, 120, 38); g.fill(); plain(g, 'Good evening din 😂', -210, -22, 32, '#1a1c24', 580, 'left', ''); plain(g, 'Bakit ang formal mo? 🙈', -210, 24, 32, '#1a1c24', 580, 'left', ''); g.restore(); }
  g.restore(); };
// everyday messages piling up
const dailyK = (g, o, t) => { const k = popIn(t, 6, 10); g.save(); g.translate(W / 2, o.y ?? 360); g.scale(k, k); chatHead(g); g.fillStyle = 'rgba(250,250,252,0.98)'; rr(g, -470, 180, 940, 120, 0); g.fill(); rr(g, -470, 200, 940, 130, 44); g.fill();
  const M = [['Good morning ☀️', 1, 0.3], ['Kumain ka na ba? 🍚', 1, 0.48], ['Opo hehe, ikaw? 😊', 0, 0.58], ['Ingat ka ha ❤️', 1, 0.72], ['Good night 🌙', 0, 0.86]];
  M.forEach(([s, me, at], i) => { const a = ss((t - at) * 7); if (a <= 0) return; g.globalAlpha = a; const y = -80 + i * 82; g.fillStyle = me ? '#0084ff' : '#e4e6eb'; const x0 = me ? 30 : -430; rr(g, x0, y - 34, 400, 68, 34); g.fill(); plain(g, s, x0 + 200, y, 30, me ? '#fff' : '#1a1c24', 380, 'center', ''); });
  g.restore(); };
// a voice call that never ends: name + h:mm:ss counting
const vcallV = (g, o, t, tl) => { const k = popIn(t, 6, 10); g.save(); g.translate(W / 2, o.y ?? 260); g.scale(k, k);
  g.fillStyle = 'rgba(20,18,28,0.9)'; rr(g, -430, -84, 860, 168, 84); g.fill(); (o.who === 'ako' ? aAv : vAv)(g, -340, 0, 58); g.fillStyle = '#3ac060'; g.beginPath(); g.arc(-292, -44, 14, 0, 7); g.fill();
  txt(g, o.name || 'Verlyn ❤', -250, -28, 50, '#fff', 420, { ow: 0, align: 'left' }); const s = Math.floor((o.t0 || 0) + tl), hh = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60, sc = s % 60;
  plain(g, (o.video ? '📹 video call • ' : '📞 ') + (hh ? hh + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(sc).padStart(2, '0'), -250, 36, 32, '#cfd6e0', 520, 'left', '');
  g.fillStyle = '#e04040'; g.beginPath(); g.arc(350, 0, 50, 0, 7); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(350, 0); g.rotate(2.3); rr(g, -25, -9, 50, 18, 8); g.fill(); g.restore(); g.restore(); };
// a year later: his long messages, her short replies
const shortK = (g, o, t) => { const k = popIn(t, 6, 10); g.save(); g.translate(W / 2, o.y ?? 360); g.scale(k, k); g.fillStyle = 'rgba(250,250,252,0.98)'; rr(g, -470, -270, 940, 560, 44); g.fill(); vAv(g, -390, -205, 40); plain(g, 'Verlyn ❤', -330, -210, 38, '#1a1c24', 400, 'left', 'bold'); g.fillStyle = '#e4e6eb'; g.fillRect(-470, -152, 940, 3);
  const M = [['Love, kumain ka na? Ingat ka pauwi ha ❤️ miss na kita 🥺', 1, 0.05], ['k', 0, 0.3], ['Tawag ako mamaya? 🙂', 1, 0.5], ['busy ako', 0, 0.7]];
  let y = -100; M.forEach(([s, me, at]) => { const a = ss((t - at) * 7); const L = wrap(g, s, 30, 400, ''); const hgt = 30 + L.length * 40; if (a > 0) { g.globalAlpha = a; const x0 = me ? 40 : -430, wd = me ? 400 : Math.max(110, L[0].length * 20 + 50); g.fillStyle = me ? '#0084ff' : '#e4e6eb'; rr(g, x0, y, wd, hgt, 30); g.fill(); L.forEach((ln, i) => plain(g, ln, x0 + 24, y + 34 + i * 40, 30, me ? '#fff' : '#1a1c24', 380, 'left', '')); } y += hgt + 16; });
  g.globalAlpha = 1; if (t > 0.82) plain(g, 'Seen', 430, 262, 26, '#8a8d93', 200, 'right', ''); g.restore(); };
// notebook pages (full-screen insert): her handwriting, lines appear one by one
const nbPage = (g, o, t, tl, bg) => { const al = insertBg(g, o, t, tl, bg || '#130f0c'); const z = 1 + 0.04 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(o.rot ?? -0.015); g.translate(-W / 2, -Hh / 2);
  g.fillStyle = '#7a1e2a'; rr(g, 70, 230, W - 140, 1480, 18); g.fill(); g.fillStyle = '#fbf6e6'; rr(g, 96, 250, W - 184, 1440, 10); g.fill();
  g.strokeStyle = 'rgba(120,150,200,0.35)'; g.lineWidth = 3; for (let y = 430; y < 1660; y += 90) { g.beginPath(); g.moveTo(130, y); g.lineTo(W - 120, y); g.stroke(); } g.strokeStyle = 'rgba(220,90,90,0.45)'; g.beginPath(); g.moveTo(200, 270); g.lineTo(200, 1670); g.stroke(); return al; };
const nbK = (g, o, t, tl) => { g.save(); nbPage(g, o, t, tl);
  g.fillStyle = '#2a2a6a'; g.font = HAND(60); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(o.head || 'Mga hindi ko masabi:', 230, 380);
  (o.lines || []).forEach((ln, i) => { const a = ss((t * ((o.lines.length) + 1) - i - 0.4) * 2); if (a <= 0) return; g.globalAlpha = a; g.font = HAND(52); g.fillStyle = i % 2 ? '#6a2a4a' : '#23324f'; const L = handWrap(g, ln, 52, W - 380); L.forEach((l2, j) => g.fillText(l2, 230, 500 + i * 230 + j * 80)); });
  g.restore(); };
// the last page: the printed screenshot of his first message, taped, hearts around it
const shotK = (g, o, t, tl) => { g.save(); nbPage(g, o, t, tl, '#100c0a'); const a = backE(ss((t - 0.05) * 4));
  g.save(); g.translate(W / 2, 860); g.rotate(-0.04); g.scale(a, a); g.fillStyle = 'rgba(0,0,0,0.2)'; rr(g, -366, -246, 740, 500, 14); g.fill(); g.fillStyle = '#ffffff'; rr(g, -370, -250, 740, 500, 14); g.fill();
  aAv(g, -290, -170, 44); plain(g, 'AKO', -230, -172, 36, '#1a1c24', 300, 'left', 'bold'); plain(g, '2025', 320, -172, 28, '#8a8d93', 200, 'right', '');
  g.fillStyle = '#0084ff'; rr(g, -250, -40, 560, 96, 48); g.fill(); plain(g, 'Hi, Verlyn, good evening.', 30, 8, 38, '#fff', 520, 'center', ''); plain(g, 'Sent', 300, 110, 26, '#8a8d93', 200, 'right', '');
  g.fillStyle = 'rgba(240,230,180,0.75)'; for (const [x, y, r] of [[-330, -250, -0.5], [330, -250, 0.5]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-70, -22, 140, 44); g.restore(); } g.restore();
  if (t > 0.3) { g.globalAlpha = ss((t - 0.3) * 4); g.fillStyle = '#c8304a'; g.font = HAND(58); g.textAlign = 'center'; g.fillText('Dito nagsimula ang lahat. ❤', W / 2, 1300); for (const [x, y] of [[220, 1420], [W - 220, 1420], [W / 2, 1480]]) heart(g, x, y, 30, '#e04a6a'); }
  g.restore(); };
// the reveal: the frame shrinks into a laptop screen with a video player
const lapK = (g, o, t, tl, src) => { const k = ss(t * 1.15), sc = 1 - 0.5 * k, cx = W / 2, cy = Hh * (0.5 - 0.06 * k); g.save();
  g.fillStyle = `rgba(14,10,12,${k})`; g.fillRect(0, 0, W, Hh); const sw = W * sc, shh = Hh * sc;
  if (k > 0.02) { g.fillStyle = '#1a1a1e'; rr(g, cx - sw / 2 - 26 * k, cy - shh / 2 - 26 * k, sw + 52 * k, shh + 52 * k, 22 * k); g.fill(); g.fillStyle = '#b8bec8'; rr(g, cx - sw / 2 - 90 * k, cy + shh / 2 + 26 * k, sw + 180 * k, 40 * k, 12 * k); g.fill(); }
  g.drawImage(src, cx - sw / 2, cy - shh / 2, sw, shh);
  if (k > 0.3) { g.globalAlpha = ss((k - 0.3) * 3); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(cx - sw / 2, cy + shh / 2 - 90, sw, 90); g.fillStyle = '#ff3a5c'; g.fillRect(cx - sw / 2 + 24, cy + shh / 2 - 36, (sw - 48) * 0.93, 8); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(cx - sw / 2 + 24 + (sw - 48) * 0.93, cy + shh / 2 - 36, (sw - 48) * 0.07, 8);
    plain(g, '▶  4:58 / 5:29', cx - sw / 2 + 24, cy + shh / 2 - 62, 24, '#ffffff', 300, 'left', 'bold'); plain(g, "Para sa'yo, Verlyn ❤", cx + sw / 2 - 24, cy + shh / 2 - 62, 24, '#ffffff', 300, 'right', 'bold'); }
  g.restore(); };
// the notebook's new page in his handwriting
const kab2K = (g, o, t, tl) => { g.save(); nbPage(g, o, t, tl, '#120e0c'); const n = Math.round(22 * cl((t - 0.08) / 0.55)); const s = 'Kabanata 2:'.slice(0, Math.min(11, n)), s2 = 'Tayo pa rin.'.slice(0, Math.max(0, n - 11));
  g.fillStyle = '#23324f'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = HAND(120); g.fillText(s, W / 2, 820); g.fillStyle = '#c8304a'; g.font = HAND(110); g.fillText(s2, W / 2, 1010);
  if (t > 0.65) { g.globalAlpha = ss((t - 0.65) * 4); heart(g, W / 2, 1220, 70, '#e04a6a'); g.fillStyle = '#5a4a6a'; g.font = HAND(46); g.fillText('— Ako at si Verlyn', W / 2, 1420); } g.restore(); };
Object.assign(KIND, { vtext: vtextK, fbcard: fbcardK, fbnot: fbnotK, type: typeK, reply: replyK, daily: dailyK, vcallV, short: shortK, nb: nbK, shot: shotK, lap: lapK, kab2: kab2K });
// ===== "Ang Tatlong Magkakaibigan sa Sitio Condring" inserts =====
// Liam's chat with Nice (top band): three "This message was deleted" bubbles pop in one by one
const chatDelK = (g, o, t) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 360); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -450, -200, 900, 400, 40); g.fill(); g.fillStyle = '#d8283a'; g.beginPath(); g.arc(-370, -130, 36, 0, 7); g.fill(); txt(g, 'N', -370, -128, 40, '#fff', 60, { ow: 0 });
  plain(g, 'Nice 💋', -320, -140, 36, '#1a1c24', 400, 'left'); plain(g, 'chat kay Liam', -320, -100, 26, '#8a8d93', 400, 'left', '');
  for (let i = 0; i < 3; i++) { const q = ss((t - 0.12 - i * 0.18) * 6); if (q <= 0) continue; g.save(); g.globalAlpha *= q; g.strokeStyle = '#b8bcc4'; g.lineWidth = 3; g.setLineDash([10, 8]); rr(g, -400 + i * 40, -40 + i * 76, 620, 60, 30); g.stroke(); g.setLineDash([]);
    plain(g, '🚫 This message was deleted', -370 + i * 40, -10 + i * 76, 28, '#8a8d93', 560, 'left', 'italic'); g.restore(); }
  g.restore(); };
// the scholarship letter (full-screen insert): foundation letterhead, FULL SCHOLARSHIP stamp
const scholK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14121a'); g.translate(W / 2, Hh / 2); const k = 0.95 + 0.05 * backE(ss(t * 4)); g.scale(k, k); g.rotate(-0.02);
  g.fillStyle = '#fbf8ee'; rr(g, -400, -560, 800, 1120, 18); g.fill(); g.fillStyle = '#1f3a6a'; g.fillRect(-400, -560, 800, 150); g.fillStyle = '#e8c050'; g.fillRect(-400, -412, 800, 10);
  txt(g, 'VILLAREAL FOUNDATION', 0, -500, 56, '#ffffff', 700, { ow: 0 }); plain(g, 'Scholarship Program', 0, -444, 30, '#e8d8a8', 600, 'center', '');
  plain(g, 'Mahal na Bb. Sarah Jean,', -340, -320, 34, '#1a1c24', 680, 'left'); const body = 'Ikinagagalak naming ipaalam na ikaw ay napili para sa isang FULL SCHOLARSHIP hanggang sa iyong pagtatapos. Sagot na ng foundation ang iyong tuition at mga libro.';
  wrap(g, body, 32, 680, '').forEach((ln, i) => plain(g, ln, -340, -240 + i * 50, 32, '#3a3a44', 680, 'left', ''));
  const s = ss((t - 0.35) * 5); if (s > 0) { g.save(); g.globalAlpha *= s; g.translate(150, 260); g.rotate(-0.18); g.scale(1.4 - 0.4 * s, 1.4 - 0.4 * s); g.strokeStyle = '#c8283a'; g.lineWidth = 10; rr(g, -230, -70, 460, 140, 20); g.stroke(); txt(g, 'FULL SCHOLARSHIP', 0, 0, 54, '#c8283a', 420, { ow: 0 }); g.restore(); }
  plain(g, 'Lubos na gumagalang,', -340, 420, 30, '#3a3a44', 600, 'left', ''); plain(g, 'Lupon ng Villareal Foundation', -340, 470, 32, '#1f3a6a', 600, 'left'); g.restore(); };
Object.assign(KIND, { chatDel: chatDelK, schol: scholK });
// ===== "Ang Payong sa Bag Ko" inserts =====
// Ramil's folded note from the plastic in the bag (top band)
const uNoteK = (g, o, t) => { const k = backE(ss(t * 5)) * ss((1 - t) * 8); g.save(); g.translate(W / 2, o.y ?? 360); g.scale(k, k); g.rotate(-0.025);
  g.fillStyle = 'rgba(0,0,0,0.28)'; rr(g, -414, -196, 840, 400, 18); g.fill(); g.fillStyle = '#fbf6e4'; rr(g, -420, -206, 840, 400, 18); g.fill();
  g.strokeStyle = 'rgba(80,120,200,0.25)'; g.lineWidth = 3; for (let y = -120; y < 180; y += 60) { g.beginPath(); g.moveTo(-380, y); g.lineTo(380, y); g.stroke(); }
  g.fillStyle = '#1f2a6a'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const L = o.lines;
  L.forEach((ln, i) => { const kk = ss((t * 3.2 - i * 0.45) * 2); if (kk <= 0) return; g.globalAlpha = kk; g.font = HAND(46); let s = 46; while (g.measureText(ln).width > 740 && s > 20) { s -= 2; g.font = HAND(s); } g.fillText(ln, -370, -136 + i * 60); });
  g.globalAlpha = ss((t - 0.55) * 5); g.font = HAND(44); g.textAlign = 'right'; g.fillText('— R', 370, 176); g.restore(); };
// Darwin's post: the selfie card with "My queen 👑" and the likes climbing
const uPostK = (g, o, t) => { const k = popIn(t, 5, 9); g.save(); g.translate(W / 2, o.y ?? 400); g.scale(k, k);
  g.fillStyle = '#ffffff'; rr(g, -440, -300, 880, 600, 34); g.fill(); faceAv(g, -370, -238, 38, '#1e1e24', '#c48a5e', '#2a1a12', '#f2f0ea'); plain(g, 'Darwin Cruz 💪', -316, -252, 36, '#1a1c24', 500, 'left', 'bold'); plain(g, 'Ngayon lang · 🌐', -316, -212, 26, '#65676b', 400, 'left', '');
  plain(g, 'My queen 👑❤️', -400, -150, 40, '#1a1c24', 760, 'left', '');
  g.save(); rr(g, -400, -110, 800, 300, 20); g.clip(); const gr = g.createLinearGradient(0, -110, 0, 190); gr.addColorStop(0, '#f6b88a'); gr.addColorStop(1, '#d86a7a'); g.fillStyle = gr; g.fillRect(-400, -110, 800, 300);
  faceAv(g, -90, 60, 110, 'rgba(0,0,0,0)', '#d4a078', '#3a2216', '#c8283a'); faceAv(g, 110, 50, 120, 'rgba(0,0,0,0)', '#c48a5e', '#2a1a12', '#f2f0ea'); g.restore();
  const n = Math.floor(12 + 240 * ss(t * 1.6)); plain(g, '👍❤️ ' + n, -400, 236, 32, '#65676b', 400, 'left', ''); plain(g, Math.floor(n / 6) + ' comments', 400, 236, 30, '#65676b', 400, 'right', ''); g.restore(); };
// a small battery chip (5 %)
const uBattK = (g, o, t) => { const k = popIn(t); g.save(); g.translate(W / 2, o.y ?? 260); g.scale(k, k); g.fillStyle = 'rgba(20,18,28,0.88)'; rr(g, -230, -60, 460, 120, 60); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 6; rr(g, -170, -26, 120, 52, 10); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-48, -10, 10, 20); g.fillStyle = Math.floor(t * 12) % 2 ? '#e04040' : '#ff6a6a'; g.fillRect(-162, -18, 10, 36);
  plain(g, '5% baterya', 10, 0, 44, '#ffffff', 220, 'left', 'bold'); g.restore(); };
// the message from Saudi: a photo of the workshop + his text
const uMsgK = (g, o, t) => { const k = popIn(t, 5, 9); g.save(); g.translate(W / 2, o.y ?? 420); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.98)'; rr(g, -450, -310, 900, 620, 40); g.fill(); faceAv(g, -380, -250, 38, '#cfe4f2', '#a8704a', '#16100c', '#2a5a9a'); plain(g, 'Ramil', -326, -262, 38, '#1a1c24', 400, 'left', 'bold'); plain(g, 'Riyadh • 6:12 PM', -326, -222, 26, '#65676b', 400, 'left', '');
  g.save(); rr(g, -400, -180, 800, 330, 24); g.clip(); const gr = g.createLinearGradient(0, -180, 0, 150); gr.addColorStop(0, '#f2d8a0'); gr.addColorStop(1, '#d8a868'); g.fillStyle = gr; g.fillRect(-400, -180, 800, 330);
  g.fillStyle = '#e8dcc0'; g.fillRect(-400, -60, 800, 210); g.fillStyle = '#1f6a4a'; g.fillRect(-240, -150, 480, 60); plain(g, 'AL-NOOR AUTO WORKSHOP', 0, -120, 34, '#f6ead0', 440, 'center', 'bold');
  g.fillStyle = '#3a3a40'; g.fillRect(-300, 30, 260, 90); g.fillStyle = '#1a1a1e'; for (const x of [-260, -80]) { g.beginPath(); g.arc(x, 120, 32, 0, 7); g.fill(); }
  faceAv(g, 190, 40, 86, 'rgba(0,0,0,0)', '#a8704a', '#16100c', '#2a5a9a'); g.restore();
  g.fillStyle = '#e4e6eb'; rr(g, -400, 170, 800, 110, 30); g.fill(); plain(g, o.text || 'Okay na ako dito 🙂', -370, 225, 34, '#1a1c24', 740, 'left', ''); g.restore(); };
Object.assign(KIND, { uNote: uNoteK, uPost: uPostK, uBatt: uBattK, uMsg: uMsgK });
// ===== "Masaya Na Siya sa Iba" inserts =====
// her gallery: the couple photo, "Delete photo?", then the trash sweep (top band)
const mvDelK = (g, o, t) => { const k = popIn(t, 5, 9); g.save(); g.translate(W / 2, o.y ?? 400); g.scale(k, k);
  g.fillStyle = 'rgba(24,24,30,0.96)'; rr(g, -420, -320, 840, 640, 40); g.fill(); plain(g, 'Gallery', -360, -262, 34, '#ffffff', 400, 'left', 'bold'); plain(g, '1 / 248', 360, -262, 26, '#9a9ca4', 300, 'right', '');
  const gone = ss((t - 0.62) * 6); g.save(); g.globalAlpha *= 1 - gone; g.translate(0, -20 + gone * 120); g.scale(1 - gone * 0.6, 1 - gone * 0.6);
  rr(g, -340, -210, 680, 380, 22); g.save(); g.clip(); const gr = g.createLinearGradient(0, -210, 0, 170); gr.addColorStop(0, '#f8c8a0'); gr.addColorStop(1, '#e88aa8'); g.fillStyle = gr; g.fillRect(-340, -210, 680, 380);
  faceAv(g, -80, 20, 120, 'rgba(0,0,0,0)', '#d8a47a', '#221410', '#f2a8c0'); faceAv(g, 120, 10, 130, 'rgba(0,0,0,0)', '#c4885a', '#1a120e', '#26355a'); g.restore(); g.restore();
  const q = ss((t - 0.28) * 6) * (1 - ss((t - 0.6) * 8)); if (q > 0) { g.save(); g.globalAlpha *= q; g.fillStyle = '#ffffff'; rr(g, -300, 40, 600, 220, 26); g.fill();
    plain(g, 'Burahin ang litrato?', 0, 100, 36, '#1a1c24', 540, 'center', 'bold'); g.fillStyle = '#e8eaee'; rr(g, -270, 150, 250, 76, 38); g.fill(); g.fillStyle = '#e04a4a'; rr(g, 20, 150, 250, 76, 38); g.fill();
    plain(g, 'Hindi', -145, 190, 30, '#3a3c44', 200, 'center', ''); plain(g, 'Burahin', 145, 190, 30, '#ffffff', 200, 'center', 'bold'); g.restore(); }
  if (gone > 0.5) plain(g, '🗑  Nabura na', 0, 230, 34, '#9a9ca4', 500, 'center', '');
  g.restore(); };
// Paolo and Celine's wedding post on Facebook (top band)
const mvWedK = (g, o, t) => { const k = popIn(t, 5, 9); g.save(); g.translate(W / 2, o.y ?? 400); g.scale(k, k);
  g.fillStyle = '#ffffff'; rr(g, -440, -310, 880, 620, 34); g.fill(); faceAv(g, -370, -248, 38, '#fbfbf8', '#e8bc94', '#7a4a2a', '#fbfbf8'); plain(g, 'Celine Reyes', -316, -262, 36, '#1a1c24', 500, 'left', 'bold'); plain(g, '3 araw · 🌐', -316, -222, 26, '#65676b', 400, 'left', '');
  plain(g, 'Mr. & Mrs. 💍🤍', -400, -160, 40, '#1a1c24', 760, 'left', '');
  g.save(); rr(g, -400, -120, 800, 320, 20); g.clip(); const gr = g.createLinearGradient(0, -120, 0, 200); gr.addColorStop(0, '#f2ead8'); gr.addColorStop(1, '#d8c8e8'); g.fillStyle = gr; g.fillRect(-400, -120, 800, 320);
  g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(-380 + i * 60, -100 + (i % 3) * 20, 8, 0, 7); g.fill(); }
  faceAv(g, -90, 70, 115, 'rgba(0,0,0,0)', '#e8bc94', '#7a4a2a', '#fbfbf8'); faceAv(g, 110, 60, 125, 'rgba(0,0,0,0)', '#c4885a', '#1a120e', '#1e2230'); g.restore();
  const n = Math.floor(80 + 420 * ss(t * 1.4)); plain(g, '👍❤️ ' + n, -400, 248, 32, '#65676b', 400, 'left', ''); plain(g, Math.floor(n / 5) + ' comments', 400, 248, 30, '#65676b', 400, 'right', ''); g.restore(); };
Object.assign(KIND, { mvDel: mvDelK, mvWed: mvWedK });
// ===== "Binigay Ko ang Lahat" inserts (top-band cards never over a face; the letter is a full-screen insert with nothing behind it) =====
const pop2 = (t, a = 5, b = 8) => backE(ss(t * a)) * ss((1 - t) * b);
// the hotel's acceptance letter (full screen): the header, the lines one by one, the "TANGGAP" stamp
const bgLetterK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14110c'); const z = 1 + 0.04 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(-0.012); g.translate(-W / 2, -Hh / 2);
  g.fillStyle = '#fbf8ee'; rr(g, 90, 230, W - 180, 1420, 10); g.fill(); g.fillStyle = '#24345c'; g.fillRect(90, 230, W - 180, 170); plain(g, 'GRAND BAYVIEW HOTEL', W / 2, 300, 56, '#f2d270', W - 260, 'center', 'bold'); plain(g, 'CULINARY SCHOLARSHIP PROGRAM', W / 2, 360, 34, '#fbf8ee', W - 260, 'center', 'bold');
  plain(g, 'Mahal na G. Leo,', 160, 500, 50, '#1a1c24', 800, 'left', 'bold');
  const L = o.lines || []; L.forEach((ln, i) => { const k = ss((t * (L.length + 1.2) - i - 0.3) * 2.2); if (k <= 0) return; g.save(); g.globalAlpha *= k; plain(g, ln, 160, 600 + i * 84, 44, '#2a2c34', W - 320, 'left', ''); g.restore(); });
  const ks = ss((t - 0.62) * 5); if (ks > 0) { g.save(); g.translate(W - 300, 1420); g.rotate(-0.22); g.scale(1.6 - 0.6 * ks, 1.6 - 0.6 * ks); g.globalAlpha *= ks; g.strokeStyle = '#2a8a4a'; g.lineWidth = 12; rr(g, -210, -80, 420, 160, 20); g.stroke(); plain(g, 'TANGGAP!', 0, 0, 84, '#2a8a4a', 400, 'center', 'bold'); g.restore(); }
  g.restore(); };
// bank app card (top band): account name, the balance counting from v0 to v1, a note
const bgBankK = (g, o, t) => { const k = pop2(t); g.save(); g.translate(W / 2, o.y ?? 330); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -460, -190, 920, 380, 44); g.fill(); g.fillStyle = o.col || '#1f6a4a'; rr(g, -460, -190, 920, 96, 44); g.fill(); g.fillRect(-460, -130, 920, 36);
  plain(g, '🏦 e-Bangko', -400, -142, 38, '#ffffff', 500, 'left', 'bold'); plain(g, o.who || 'Joint account', 400, -142, 30, 'rgba(255,255,255,0.85)', 380, 'right', '');
  plain(g, o.name, -400, -40, 48, '#1a1c24', 820, 'left', 'bold');
  const v = o.v0 + (o.v1 - o.v0) * ss((t - 0.15) / 0.55); const s = '₱' + Math.round(v).toLocaleString('en-US') + '.00'; plain(g, s, -400, 60, 86, o.zero && t > 0.6 ? '#d8302a' : '#1a1c24', 820, 'left', 'bold');
  plain(g, o.note || '', -400, 140, 32, o.zero && t > 0.6 ? '#d8302a' : '#5a5e66', 820, 'left', o.zero ? 'bold' : ''); g.restore(); };
// LET results (top band)
const bgPassK = (g, o, t) => { const k = pop2(t); g.save(); g.translate(W / 2, o.y ?? 320); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -450, -170, 900, 340, 40); g.fill(); g.fillStyle = '#1f3a6a'; rr(g, -450, -170, 900, 90, 40); g.fill(); g.fillRect(-450, -120, 900, 40);
  plain(g, 'LET RESULTS • ELEMENTARY', 0, -124, 36, '#ffffff', 820, 'center', 'bold'); plain(g, o.name || 'BIANCA', 0, -10, 56, '#1a1c24', 820, 'center', 'bold');
  const p = ss((t - 0.3) * 5); g.save(); g.globalAlpha *= p; g.fillStyle = '#2a8a4a'; rr(g, -190, 50, 380, 90, 45); g.fill(); plain(g, '✓ PASSED', 0, 96, 50, '#ffffff', 360, 'center', 'bold'); g.restore(); g.restore(); };
// voice message bubble (top band): sender, play button, the waveform filling up, the time
const bgVmK = (g, o, t) => { const k = pop2(t, 5, 10); g.save(); g.translate(W / 2, o.y ?? 300); g.scale(k, k); const out = !!o.out;
  g.fillStyle = 'rgba(22,24,32,0.93)'; rr(g, -470, -150, 940, 300, 50); g.fill();
  if (!out) faceAv(g, -370, -40, 58, '#ffd0dc', '#d8a47a', '#2a1812', '#f2a0b8'); else faceAv(g, -370, -40, 58, '#cfe8d8', '#a8703e', '#16100c', '#fbfbf8');
  plain(g, out ? 'Ikaw → Bianca' : 'Bianca', -290, -92, 42, '#ffffff', 460, 'left', 'bold'); plain(g, o.time || '11:42 PM', 430, -92, 30, '#9aa0ac', 220, 'right', '');
  g.fillStyle = out ? '#2a8a4a' : '#0084ff'; g.beginPath(); g.arc(-270, 40, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-282, 18); g.lineTo(-282, 62); g.lineTo(-250, 40); g.fill();
  const pr = cl(t / 0.92); for (let i = 0; i < 30; i++) { const hh = 10 + 46 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)); g.fillStyle = i / 30 < pr ? (out ? '#7ae0a0' : '#7ac0ff') : 'rgba(255,255,255,0.35)'; rr(g, -200 + i * 20, 40 - hh / 2, 10, hh, 5); g.fill(); }
  const s = Math.floor((o.dur || 11) * pr); plain(g, '0:' + String(s).padStart(2, '0'), 430, 40, 32, '#cfd6e0', 200, 'right', ''); g.restore(); };
// the checklist of what Leo paid for (top band)
const bgListK = (g, o, t) => { const k = pop2(t, 5, 9); g.save(); g.translate(W / 2, o.y ?? 330); g.scale(k, k); const L = o.items || []; const hh = 70 + L.length * 74;
  g.fillStyle = '#fbf3d6'; rr(g, -430, -hh / 2, 860, hh, 24); g.fill(); g.strokeStyle = 'rgba(160,120,60,0.3)'; g.lineWidth = 3; for (let i = 0; i < L.length; i++) { const y = -hh / 2 + 70 + i * 74; g.beginPath(); g.moveTo(-390, y + 24); g.lineTo(390, y + 24); g.stroke(); }
  L.forEach((ln, i) => { const kk = ss((t * (L.length + 0.8) - i * 0.9) * 2.5); if (kk <= 0) return; g.save(); g.globalAlpha *= kk; const y = -hh / 2 + 62 + i * 74; g.fillStyle = '#23324f'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = HAND(50); g.fillText(ln, -380, y);
    g.strokeStyle = '#2a8a4a'; g.lineWidth = 9; g.beginPath(); g.moveTo(300, y - 18); g.lineTo(322, y + 2); g.lineTo(362, y - 40); g.stroke(); g.restore(); }); g.restore(); };
Object.assign(KIND, { bgLetter: bgLetterK, bgBank: bgBankK, bgPass: bgPassK, bgVm: bgVmK, bgList: bgListK });
// "Kwarenta": Tatay's note on lined paper, two ₱20 bills clipped on top; the lines write on one by one; signed "— Tatay"
const kwNoteK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#18140e'); const z = 1 + 0.03 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(-0.018); g.translate(-W / 2, -Hh / 2);
  const x0 = 120, y0 = 470, pw = W - 240, ph = 980; g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, x0 + 14, y0 + 18, pw, ph, 8); g.fill(); g.fillStyle = '#fbf6e2'; rr(g, x0, y0, pw, ph, 8); g.fill();
  g.strokeStyle = 'rgba(80,110,200,0.35)'; g.lineWidth = 3; for (let y = y0 + 190; y < y0 + ph - 40; y += 92) { g.beginPath(); g.moveTo(x0 + 30, y); g.lineTo(x0 + pw - 30, y); g.stroke(); }
  g.strokeStyle = 'rgba(220,80,80,0.5)'; g.beginPath(); g.moveTo(x0 + 110, y0 + 20); g.lineTo(x0 + 110, y0 + ph - 20); g.stroke();
  if (o.bills !== false) for (let k = 0; k < 2; k++) { g.save(); g.translate(W / 2 + 40 + k * 26, y0 - 40 + k * 18); g.rotate(0.08 - k * 0.12); g.fillStyle = k ? '#e8884a' : '#f2a060'; rr(g, -230, -95, 460, 190, 10); g.fill(); g.strokeStyle = '#b8602a'; g.lineWidth = 5; rr(g, -215, -80, 430, 160, 8); g.stroke();
    plain(g, '20', -160, -40, 58, '#8a3a12', 120, 'center', 'bold'); plain(g, '20', 160, 45, 58, '#8a3a12', 120, 'center', 'bold'); g.fillStyle = '#c86a2a'; g.beginPath(); g.arc(40, 0, 52, 0, 7); g.fill(); plain(g, 'PISO', -40, 50, 34, '#8a3a12', 160, 'center', 'bold'); g.restore(); }
  const L = o.lines || []; L.forEach((ln, i) => { const k = ss((t * (L.length + 1.4) - i - 0.3) * 2.2); if (k <= 0) return; g.save(); g.globalAlpha *= k; plain(g, ln, x0 + 140, y0 + 170 + i * 92, 50, '#24306a', pw - 190, 'left', 'italic bold'); g.restore(); });
  const ks = ss((t - 0.7) * 5); if (ks > 0 && o.sign) { g.save(); g.globalAlpha *= ks; plain(g, o.sign, x0 + pw - 70, y0 + ph - 90, 58, '#24306a', 420, 'right', 'italic bold'); g.restore(); }
  g.restore(); };
Object.assign(KIND, { kwNote: kwNoteK });

// ===== "Maling Send" inserts =====
// the phone lock screen at midnight: Bea's voice message (waveform plays), then "Bea unsent a message", then the red NAI-RECORD chip
const msLockK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0c0a14'); const z = 1 + 0.025 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.translate(-W / 2, -Hh / 2);
  const x0 = 170, y0 = 250, pw = W - 340, ph = 1420; g.fillStyle = '#1a1a20'; rr(g, x0 - 22, y0 - 22, pw + 44, ph + 44, 90); g.fill();
  const gr = g.createLinearGradient(0, y0, 0, y0 + ph); gr.addColorStop(0, '#3a2a6a'); gr.addColorStop(1, '#b8487a'); g.fillStyle = gr; rr(g, x0, y0, pw, ph, 72); g.fill();
  g.fillStyle = '#0c0a14'; rr(g, W / 2 - 90, y0 + 26, 180, 40, 20); g.fill();
  plain(g, o.day || 'Martes, Disyembre 1', W / 2, y0 + 150, 34, 'rgba(255,255,255,0.85)', 600, 'center', 'bold'); plain(g, o.time || '12:04', W / 2, y0 + 270, 150, '#ffffff', 700, 'center', 'bold');
  const ph2 = o.phase ?? 0, nx = x0 + 40, ny = y0 + 440, nw = pw - 80; g.fillStyle = 'rgba(250,250,252,0.94)'; rr(g, nx, ny, nw, 190, 36); g.fill();
  g.fillStyle = '#e86a9a'; g.beginPath(); g.arc(nx + 64, ny + 62, 34, 0, 7); g.fill(); plain(g, 'B', nx + 64, ny + 64, 36, '#ffffff', 60, 'center', 'bold');
  plain(g, 'Bea ♥', nx + 116, ny + 46, 34, '#1a1a22', 300, 'left', 'bold'); plain(g, o.time || '12:04', nx + nw - 30, ny + 46, 26, '#8a8a94', 200, 'right', '');
  if (ph2 < 1) { g.fillStyle = '#e86a9a'; g.beginPath(); g.arc(nx + 74, ny + 134, 26, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(nx + 66, ny + 120); g.lineTo(nx + 88, ny + 134); g.lineTo(nx + 66, ny + 148); g.fill();
    const pr = o.play ? cl(t * 1.1) : 0; for (let i = 0; i < 34; i++) { const x = nx + 120 + i * 15, h = 10 + 36 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)); g.fillStyle = (i / 34) < pr ? '#e86a9a' : '#c8c8d0'; rr(g, x, ny + 134 - h / 2, 8, h, 4); g.fill(); }
  } else plain(g, 'Bea unsent a message.', nx + 116, ny + 128, 32, '#8a8a94', nw - 150, 'left', 'italic');
  if (ph2 >= 2) { const k = popIn(Math.min(0.5, t), 6, 9); g.save(); g.translate(W / 2, ny + 330); g.scale(k, k); g.fillStyle = '#d8283a'; rr(g, -210, -44, 420, 88, 44); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-160, 0, 14, 0, 7); g.fill(); plain(g, 'NAI-RECORD ✓', 20, 2, 40, '#ffffff', 320, 'center', 'bold'); g.restore(); }
  g.restore(); };
// the wedding budget (full insert): items tick in, then the total and the green PAID stamp
const msBudgetK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#16121c'); const x0 = 120, y0 = 360, pw = W - 240, ph = 1180;
  g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, x0 + 14, y0 + 18, pw, ph, 24); g.fill(); g.fillStyle = '#fbf8f0'; rr(g, x0, y0, pw, ph, 24); g.fill(); g.fillStyle = '#c8a040'; rr(g, x0, y0, pw, 170, 24); g.fill(); g.fillRect(x0, y0 + 120, pw, 50);
  plain(g, 'DREAM WEDDING PACKAGE', W / 2, y0 + 70, 50, '#ffffff', pw - 60, 'center', 'bold'); plain(g, 'Daniel ♥ Bea', W / 2, y0 + 128, 34, '#fff6dc', pw - 60, 'center', 'italic bold');
  const R = [['Venue + reception', '₱550,000'], ['Gown (custom)', '₱245,000'], ['Bulaklak at ayos', '₱160,000'], ['Photo + video', '₱150,000'], ['Catering (300 pax)', '₱395,000']];
  R.forEach(([a, b], i) => { const k = ss((t * 7 - i - 0.4) * 2); if (k <= 0) return; g.save(); g.globalAlpha *= k; const y = y0 + 260 + i * 130; plain(g, a, x0 + 60, y, 46, '#2a2a36', 520, 'left', 'bold'); plain(g, b, x0 + pw - 60, y, 46, '#2a2a36', 320, 'right', 'bold');
    g.fillStyle = '#e8e2d2'; g.fillRect(x0 + 50, y + 55, pw - 100, 3); g.restore(); });
  const kt = ss((t * 7 - 5.6) * 2); if (kt > 0) { g.save(); g.globalAlpha *= kt; plain(g, 'KABUUAN', x0 + 60, y0 + 940, 52, '#2a2a36', 400, 'left', 'bold'); plain(g, '₱1,500,000', x0 + pw - 60, y0 + 940, 72, '#c8283a', 520, 'right', 'bold'); g.restore(); }
  const ks = ss((t - 0.8) * 8); if (ks > 0) { g.save(); g.globalAlpha *= ks; g.translate(W / 2, y0 + 1070); g.rotate(-0.06); g.scale(1 + 0.4 * (1 - ks), 1 + 0.4 * (1 - ks)); g.strokeStyle = '#2a9a4a'; g.lineWidth = 8; rr(g, -300, -50, 600, 100, 20); g.stroke(); plain(g, '✓ BAYAD NA • Daniel', 0, 2, 46, '#2a9a4a', 560, 'center', 'bold'); g.restore(); }
  g.restore(); };
// the co-ownership paper (full insert), the title line glows red when read
const msDocK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14110e'); g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.012); g.scale(1 + 0.03 * ss(t), 1 + 0.03 * ss(t)); g.translate(-W / 2, -Hh / 2);
  const x0 = 110, y0 = 300, pw = W - 220, ph = 1300; g.fillStyle = '#f6f2e4'; rr(g, x0, y0, pw, ph, 10); g.fill(); g.strokeStyle = '#c8b890'; g.lineWidth = 3; rr(g, x0 + 24, y0 + 24, pw - 48, ph - 48, 6); g.stroke();
  plain(g, 'KASUNDUAN NG', W / 2, y0 + 120, 54, '#2a2418', pw - 120, 'center', 'bold'); const kr = ss((t - 0.35) * 5); g.fillStyle = `rgba(216,40,58,${0.18 * kr})`; rr(g, x0 + 60, y0 + 160, pw - 120, 90, 10); g.fill();
  plain(g, 'CO-OWNERSHIP: D MOTORS', W / 2, y0 + 205, 54, kr > 0.5 ? '#b8202e' : '#2a2418', pw - 120, 'center', 'bold');
  g.fillStyle = '#b8ac90'; for (let i = 0; i < 12; i++) g.fillRect(x0 + 80, y0 + 330 + i * 58, (pw - 160) * (0.6 + 0.4 * Math.abs(Math.sin(i * 2.3))), 12);
  plain(g, '50% — Bea R.', x0 + 80, y0 + 1080, 40, '#2a2418', 500, 'left', 'bold'); g.fillStyle = '#2a2418'; g.fillRect(x0 + pw - 520, y0 + 1140, 440, 4); plain(g, 'Lagda: Daniel', x0 + pw - 300, y0 + 1180, 32, '#6a6050', 440, 'center', '');
  g.restore(); g.restore(); };
// "abangan" card for the next episode (top band)
const msNextK = (g, o, t, tl) => { const k = ss(tl * 2.2) * ss((Math.max(1, o.b - o.a) / 30 - tl) * 4); g.save(); g.globalAlpha = k; shade(g, 0, 720, 0.72, 0);
  plain(g, o.text || 'ABANGAN', W / 2, 250, 40, '#f2d27a', 900, 'center', 'bold'); txt(g, o.title || 'EP 2', W / 2, 340, 92, '#ffffff', 960); if (o.sub) plain(g, o.sub, W / 2, 440, 44, '#ffe8f0', 900, 'center', 'bold'); g.restore(); };
Object.assign(KIND, { msLock: msLockK, msBudget: msBudgetK, msDoc: msDocK, msNext: msNextK });
// EP 2: the business permit (D MOTORS, owner Daniel, 2019), the bank transfer, Bea's view of the chat list
const msPermitK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14110e'); g.translate(W / 2, Hh / 2); g.rotate(0.012); g.scale(1 + 0.03 * ss(t), 1 + 0.03 * ss(t)); g.translate(-W / 2, -Hh / 2);
  const x0 = 110, y0 = 330, pw = W - 220, ph = 1180; g.fillStyle = '#f4f0dc'; rr(g, x0, y0, pw, ph, 10); g.fill(); g.strokeStyle = '#2a6a52'; g.lineWidth = 10; rr(g, x0 + 26, y0 + 26, pw - 52, ph - 52, 8); g.stroke();
  plain(g, 'REPUBLIKA NG PILIPINAS', W / 2, y0 + 110, 34, '#2a4a3a', pw - 120, 'center', 'bold'); plain(g, 'BUSINESS PERMIT', W / 2, y0 + 190, 66, '#1e3a2e', pw - 120, 'center', 'bold');
  const R = [['Pangalan ng negosyo', 'D MOTORS'], ['May-ari', 'DANIEL'], ['Petsa', 'Marso 2019']];
  R.forEach(([a, b], i) => { const k = ss((t * 5 - i - 0.3) * 2.2); if (k <= 0) return; g.save(); g.globalAlpha *= k; const y = y0 + 380 + i * 170; plain(g, a, x0 + 80, y, 36, '#6a6450', pw - 160, 'left', 'bold'); plain(g, b, x0 + 80, y + 62, 62, '#1a1a22', pw - 160, 'left', 'bold'); g.restore(); });
  const ks = ss((t - 0.65) * 6); if (ks > 0) { g.save(); g.globalAlpha *= ks; g.translate(x0 + pw - 230, y0 + ph - 200); g.rotate(-0.2); g.scale(1 + 0.5 * (1 - ks), 1 + 0.5 * (1 - ks)); g.strokeStyle = '#c8283a'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.stroke();
    plain(g, 'BAGO PA', 0, -26, 40, '#c8283a', 220, 'center', 'bold'); plain(g, 'SI BEA', 0, 30, 46, '#c8283a', 220, 'center', 'bold'); g.restore(); }
  g.restore(); };
const msBankK = (g, o, t, tl) => { const k = popIn(t, 5, 9); g.save(); if (o.dim) { g.fillStyle = `rgba(10,10,16,${0.72 * ss(tl * 5) * ss((Math.max(1, o.b - o.a) / 30 - tl) * 5)})`; g.fillRect(0, 0, W, Hh); } g.translate(W / 2, o.y ?? 420); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -440, -250, 880, 500, 46); g.fill(); g.fillStyle = '#1e4a9a'; rr(g, -440, -250, 880, 110, 46); g.fill(); g.fillRect(-440, -180, 880, 40);
  plain(g, 'Fund Transfer', 0, -190, 44, '#ffffff', 800, 'center', 'bold');
  plain(g, 'Mula: Joint (Daniel & Bea)', -380, -80, 34, '#4a4a56', 760, 'left', 'bold'); plain(g, 'Papunta: Daniel — bagong account', -380, -20, 34, '#4a4a56', 760, 'left', 'bold');
  const p = cl(t * 1.6); plain(g, '₱' + Math.round(1200000 * p).toLocaleString('en-US'), 0, 80, 84, '#1a1a22', 800, 'center', 'bold');
  if (t > 0.6) { const kk = ss((t - 0.6) * 6); g.globalAlpha = kk; g.fillStyle = '#2a9a4a'; rr(g, -200, 150, 400, 70, 35); g.fill(); plain(g, '✓ Matagumpay', 0, 186, 36, '#ffffff', 360, 'center', 'bold'); }
  g.restore(); };
const msChatsK = (g, o, t, tl) => { const k = popIn(t, 5, 9); g.save(); if (o.dim) { g.fillStyle = `rgba(10,10,16,${0.72 * ss(tl * 5) * ss((Math.max(1, o.b - o.a) / 30 - tl) * 5)})`; g.fillRect(0, 0, W, Hh); } g.translate(W / 2, o.y ?? 420); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.97)'; rr(g, -440, -300, 880, 600, 46); g.fill(); plain(g, 'Chats', -380, -238, 48, '#1a1a22', 400, 'left', 'bold');
  const R = [['Lia', 'Plano 🔒  bukas, 9AM', '#2a6a52', true], ['Pareng Jun', 'Boss, salamat ulit!', '#c88020'], ['Bea ♥', 'Goodnight love', '#e86a9a']];
  R.forEach(([n, m, c, hi], i) => { const y = -120 + i * 150; if (hi) { const pul = 0.5 + 0.5 * Math.sin(t * 18); g.fillStyle = `rgba(216,40,58,${0.08 + 0.1 * pul})`; rr(g, -420, y - 66, 840, 132, 24); g.fill(); }
    g.fillStyle = c; g.beginPath(); g.arc(-340, y, 50, 0, 7); g.fill(); plain(g, n[0], -340, y + 3, 46, '#ffffff', 80, 'center', 'bold');
    plain(g, n, -260, y - 22, 40, '#1a1a22', 600, 'left', 'bold'); plain(g, m, -260, y + 28, 32, hi ? '#c8283a' : '#7a7a86', 640, 'left', hi ? 'bold' : ''); });
  g.restore(); };
Object.assign(KIND, { msPermit: msPermitK, msBank: msBankK, msChats: msChatsK });
// EP 3: the café video on the church screen (full insert), the repayment agreement
const msVidK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0c0c12'); const x0 = 60, y0 = 560, pw = W - 120, ph = 760;
  g.fillStyle = '#1a1a22'; rr(g, x0 - 16, y0 - 16, pw + 32, ph + 32, 20); g.fill(); g.save(); rr(g, x0, y0, pw, ph, 10); g.clip();
  const gr = g.createLinearGradient(0, y0, 0, y0 + ph); gr.addColorStop(0, '#e8d2b0'); gr.addColorStop(1, '#b89068'); g.fillStyle = gr; g.fillRect(x0, y0, pw, ph);
  g.fillStyle = '#8a5a3a'; g.fillRect(x0, y0 + ph * 0.72, pw, ph * 0.28); g.fillStyle = '#f6efe2'; g.beginPath(); g.ellipse(W / 2, y0 + ph * 0.7, 260, 50, 0, 0, 7); g.fill();
  const bob = Math.sin(t * 40) * 6;
  for (const [x, c, hc] of [[W / 2 - 190, '#f6ece0', '#3a2216'], [W / 2 + 190, '#7a1e32', '#0e0a08']]) { g.fillStyle = c; rr(g, x - 90, y0 + 300, 180, 260, 40); g.fill(); g.fillStyle = '#c8926a'; g.beginPath(); g.arc(x, y0 + 230 + bob * (x > W / 2 ? 1 : -1), 80, 0, 7); g.fill(); g.fillStyle = hc; g.beginPath(); g.arc(x, y0 + 210, 84, Math.PI, 0); g.fill(); }
  g.fillStyle = '#c8926a'; g.beginPath(); g.ellipse(W / 2, y0 + 470, 70, 34, 0, 0, 7); g.fill(); plain(g, '♥', W / 2, y0 + 380, 70, '#e8384a', 100, 'center', 'bold');
  g.restore(); g.fillStyle = '#d8283a'; g.beginPath(); g.arc(x0 + 50, y0 + 46, 14, 0, 7); g.fill(); plain(g, 'REC  CAFÉ ALON', x0 + 76, y0 + 48, 34, '#ffffff', 500, 'left', 'bold');
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x0 + 40, y0 + ph - 40, pw - 80, 8); g.fillStyle = '#d8283a'; g.fillRect(x0 + 40, y0 + ph - 40, (pw - 80) * cl(t), 8);
  plain(g, o.cap || '3 araw bago ang kasal', W / 2, y0 + ph + 90, 44, '#f2d27a', 900, 'center', 'bold'); g.restore(); };
const msDoc2K = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14110e'); g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.012); g.scale(1 + 0.03 * ss(t), 1 + 0.03 * ss(t)); g.translate(-W / 2, -Hh / 2);
  const x0 = 110, y0 = 300, pw = W - 220, ph = 1300; g.fillStyle = '#f6f2e4'; rr(g, x0, y0, pw, ph, 10); g.fill(); g.strokeStyle = '#c8b890'; g.lineWidth = 3; rr(g, x0 + 24, y0 + 24, pw - 48, ph - 48, 6); g.stroke();
  plain(g, 'KASUNDUAN NG', W / 2, y0 + 120, 54, '#2a2418', pw - 120, 'center', 'bold'); const kr = ss((t - 0.25) * 5); g.fillStyle = `rgba(216,40,58,${0.18 * kr})`; rr(g, x0 + 60, y0 + 160, pw - 120, 90, 10); g.fill();
  plain(g, 'PAGBABALIK NG BAYAD', W / 2, y0 + 205, 58, kr > 0.5 ? '#b8202e' : '#2a2418', pw - 120, 'center', 'bold');
  g.fillStyle = '#b8ac90'; for (let i = 0; i < 8; i++) g.fillRect(x0 + 80, y0 + 330 + i * 58, (pw - 160) * (0.6 + 0.4 * Math.abs(Math.sin(i * 2.3))), 12);
  const ka = ss((t - 0.5) * 5); if (ka > 0) { g.save(); g.globalAlpha *= ka; plain(g, 'Halagang ibabalik:', x0 + 80, y0 + 860, 40, '#2a2418', 600, 'left', 'bold'); plain(g, '₱1,500,000', x0 + 80, y0 + 950, 90, '#b8202e', 700, 'left', 'bold'); g.restore(); }
  plain(g, 'Lagda: Bea R. ✍', x0 + pw - 80, y0 + 1180, 40, '#24306a', 600, 'right', 'italic bold'); g.restore(); g.restore(); };
Object.assign(KIND, { msVid: msVidK, msDoc2: msDoc2K });
// "Next Time": the chat on Ivan's account (the friend's message, his own reply in blue), Mika's my day with the single heart
const ntDim = (g, o, tl) => { if (!o.dim) return; g.fillStyle = `rgba(10,10,16,${0.72 * ss(tl * 5) * ss((Math.max(1, o.b - o.a) / 30 - tl) * 5)})`; g.fillRect(0, 0, W, Hh); };
const ntMsgK = (g, o, t, tl) => { const k = popIn(t, 5, 9); g.save(); ntDim(g, o, tl); g.translate(W / 2, o.y ?? 470); g.scale(k, k);
  const hh = o.mine && o.text ? 640 : 480; g.fillStyle = 'rgba(250,250,252,0.98)'; rr(g, -450, -hh / 2, 900, hh, 46); g.fill(); g.fillStyle = '#2a6ad8'; rr(g, -450, -hh / 2, 900, 120, 46); g.fill(); g.fillRect(-450, -hh / 2 + 70, 900, 50);
  g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(-370, -hh / 2 + 60, 38, 0, 7); g.fill(); plain(g, o.from[0], -370, -hh / 2 + 64, 40, '#2a6ad8', 70, 'center', 'bold'); plain(g, o.from, -310, -hh / 2 + 62, 42, '#ffffff', 600, 'left', 'bold');
  if (o.time) plain(g, o.time, 400, -hh / 2 + 62, 30, '#dce8ff', 200, 'right', 'bold');
  let y = -hh / 2 + 200;
  const bub = (s, mine) => { g.font = 'bold 38px Arial'; const words = s.split(' '), lines = []; let cur = ''; for (const w_ of words) { const tt = cur ? cur + ' ' + w_ : w_; if (g.measureText(tt).width > 600) { lines.push(cur); cur = w_; } else cur = tt; } lines.push(cur);
    const bw = Math.min(680, Math.max(...lines.map((l) => g.measureText(l).width)) + 70), bh = lines.length * 52 + 40, x0 = mine ? 410 - bw : -410;
    g.fillStyle = mine ? '#2a6ad8' : '#e8e8ee'; rr(g, x0, y, bw, bh, 34); g.fill(); lines.forEach((l, i) => plain(g, l, x0 + 35, y + 48 + i * 52, 38, mine ? '#ffffff' : '#1a1a22', 640, 'left', 'bold')); y += bh + 34; };
  if (o.text) bub(o.text, false); if (o.mine) { const km = o.text ? ss((t - 0.25) * 5) : 1; if (km > 0) { g.globalAlpha = km; bub(o.mine, true); g.globalAlpha = 1; } }
  g.restore(); };
const ntDayK = (g, o, t, tl) => { const k = popIn(t, 5, 9); g.save(); ntDim(g, o, tl); g.translate(W / 2, o.y ?? 560); g.scale(k, k);
  g.fillStyle = '#16161c'; rr(g, -330, -470, 660, 940, 40); g.fill(); const gr = g.createLinearGradient(0, -440, 0, 440); gr.addColorStop(0, '#f6a8c0'); gr.addColorStop(1, '#8a5ad8'); g.fillStyle = gr; rr(g, -310, -450, 620, 900, 30); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(-290, -430, 580 * cl(t * 1.2), 6); g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(-250, -370, 34, 0, 7); g.fill(); plain(g, 'M', -250, -366, 36, '#c8486a', 60, 'center', 'bold'); plain(g, 'Mika', -200, -366, 36, '#ffffff', 300, 'left', 'bold'); plain(g, '12:00 AM', 280, -366, 28, '#ffffff', 200, 'right', 'bold');
  plain(g, 'Happy 4th', 0, -90, 76, '#ffffff', 560, 'center', 'bold'); plain(g, 'anniversary, hal!', 0, 0, 64, '#ffffff', 560, 'center', 'bold'); plain(g, '♥', 0, 120, 110, '#ff4a6a', 200, 'center', 'bold');
  const kh = ss((t - 0.45) * 5); if (kh > 0) { g.save(); g.globalAlpha = kh; g.fillStyle = 'rgba(255,255,255,0.95)'; rr(g, -280, 300, 560, 110, 55); g.fill(); plain(g, '♥', -210, 360, 56, '#e8384a', 80, 'center', 'bold'); plain(g, 'Ivan reacted to your story', -160, 362, 30, '#1a1a22', 420, 'left', 'bold'); g.restore(); }
  g.restore(); };
Object.assign(KIND, { ntMsg: ntMsgK, ntDay: ntDayK });
// ===== "Ikatlong Beses": the video call pill (top band) and the chat card (messages pop in one by one; mine in blue on the right) =====
const ikAv = (g, x, y, r, ch, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); plain(g, ch, x, y + 4, r * 1.05, '#ffffff', r * 2, 'center', 'bold'); };
const ikCallK = (g, o, t, tl) => { const k = popIn(t, 6, 10); g.save(); g.translate(W / 2, o.y ?? 250); g.scale(k, k); const end = o.end != null && t > o.end;
  g.fillStyle = 'rgba(20,18,28,0.9)'; rr(g, -430, -84, 860, 168, 84); g.fill(); ikAv(g, -340, 0, 56, 'J', '#c8486a'); g.fillStyle = end ? '#e04040' : '#3ac060'; g.beginPath(); g.arc(-292, -44, 14, 0, 7); g.fill();
  txt(g, o.name || 'Jessa', -250, -28, 50, '#fff', 420, { ow: 0, align: 'left' }); const s = Math.floor((o.t0 || 0) + tl), mm = Math.floor(s / 60), sc = s % 60;
  plain(g, end ? 'Call ended' : 'video call • ' + mm + ':' + String(sc).padStart(2, '0'), -250, 36, 32, end ? '#ff6a6a' : '#cfd6e0', 520, 'left', end ? 'bold' : '');
  g.fillStyle = '#e04040'; g.beginPath(); g.arc(350, 0, 50, 0, 7); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(350, 0); g.rotate(2.3); rr(g, -25, -9, 50, 18, 8); g.fill(); g.restore(); g.restore(); };
const ikChatK = (g, o, t, tl) => { const k = popIn(t, 5, 9); g.save(); ntDim(g, o, tl); g.translate(W / 2, o.y ?? 470);
  g.font = 'bold 38px Arial'; const lay = o.msgs.map(([s, mine, at]) => { const words = s.split(' '), lines = []; let cur = ''; for (const w_ of words) { const tt = cur ? cur + ' ' + w_ : w_; if (g.measureText(tt).width > 560) { lines.push(cur); cur = w_; } else cur = tt; } lines.push(cur);
    return { lines, mine, at, bw: Math.min(660, Math.max(...lines.map((l) => g.measureText(l).width)) + 70), bh: lines.length * 52 + 36 }; });
  const hh = 200 + lay.reduce((a, m) => a + m.bh + 26, 0) + (o.seen ? 40 : 0); g.scale(k, k);
  g.fillStyle = 'rgba(250,250,252,0.98)'; rr(g, -450, -hh / 2, 900, hh, 46); g.fill(); g.fillStyle = '#7a1e2e'; rr(g, -450, -hh / 2, 900, 120, 46); g.fill(); g.fillRect(-450, -hh / 2 + 70, 900, 50);
  ikAv(g, -370, -hh / 2 + 60, 38, o.from[0], '#c8486a'); plain(g, o.from, -310, -hh / 2 + 62, 42, '#ffffff', 560, 'left', 'bold'); if (o.time) plain(g, o.time, 400, -hh / 2 + 62, 30, '#f2dce0', 200, 'right', 'bold');
  let y = -hh / 2 + 160; for (const m of lay) { const a = ss((t - (m.at || 0)) * 8); if (a > 0) { g.globalAlpha = a; const x0 = m.mine ? 410 - m.bw : -410; g.fillStyle = m.mine ? '#2a6ad8' : '#e8e8ee'; rr(g, x0, y, m.bw, m.bh, 32); g.fill();
      m.lines.forEach((l, i) => plain(g, l, x0 + 35, y + 46 + i * 52, 38, m.mine ? '#ffffff' : '#1a1a22', 600, 'left', 'bold')); g.globalAlpha = 1; } y += m.bh + 26; }
  if (o.seen && t > o.seen) plain(g, 'Seen', 410, y + 10, 30, '#8a8d93', 200, 'right', 'bold');
  g.restore(); };
// a voice message bubble (her), with the play bar filling
const ikVmK = (g, o, t, tl) => { const k = popIn(t, 5, 9); g.save(); ntDim(g, o, tl); g.translate(W / 2, o.y ?? 470); g.scale(k, k); const hh = 420;
  g.fillStyle = 'rgba(250,250,252,0.98)'; rr(g, -450, -hh / 2, 900, hh, 46); g.fill(); g.fillStyle = '#7a1e2e'; rr(g, -450, -hh / 2, 900, 120, 46); g.fill(); g.fillRect(-450, -hh / 2 + 70, 900, 50);
  ikAv(g, -370, -hh / 2 + 60, 38, 'J', '#c8486a'); plain(g, 'Jessa', -310, -hh / 2 + 62, 42, '#ffffff', 560, 'left', 'bold'); plain(g, o.time || '11:48 PM', 400, -hh / 2 + 62, 30, '#f2dce0', 200, 'right', 'bold');
  g.fillStyle = '#e8e8ee'; rr(g, -410, -40, 700, 130, 40); g.fill(); g.fillStyle = '#7a1e2e'; g.beginPath(); g.arc(-340, 25, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-354, 8, 10, 34); g.fillRect(-334, 8, 10, 34);
  const p = cl(tl / (o.len || 4.6)); for (let i = 0; i < 26; i++) { const x = -270 + i * 20, h2 = 12 + 50 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)); g.fillStyle = i / 26 < p ? '#7a1e2e' : '#b8bcc4'; rr(g, x, 25 - h2 / 2, 11, h2, 5); g.fill(); }
  plain(g, '0:0' + Math.min(5, Math.floor(p * 5)) + ' / 0:05', 400, 150, 30, '#65676b', 300, 'right', ''); g.restore(); };
Object.assign(KIND, { ikCall: ikCallK, ikChat: ikChatK, ikVm: ikVmK });

// ===== "Kaya Ko Pa, 'Nak" =====
// a phone call chip at the top (who, "tumatawag..." or the timer); phone=true draws a small handset icon
const kkCallK = (g, o, t, tl) => { const k = popIn(t, 6, 10); g.save(); g.translate(W / 2, o.y ?? 230); g.scale(k, k);
  g.fillStyle = 'rgba(20,18,28,0.9)'; rr(g, -430, -84, 860, 168, 84); g.fill(); g.fillStyle = o.col || '#c8486a'; g.beginPath(); g.arc(-340, 0, 56, 0, 7); g.fill(); plain(g, (o.name || '?')[0], -340, 4, 56, '#fff', 90, 'center', 'bold');
  g.fillStyle = '#3ac060'; g.beginPath(); g.arc(-292, -44, 14, 0, 7); g.fill(); txt(g, o.name, -250, -28, 50, '#fff', 520, { ow: 0, align: 'left' });
  const s = Math.floor((o.t0 || 0) + tl), mm = Math.floor(s / 60), sc = s % 60; plain(g, o.sub || ('tawag • ' + mm + ':' + String(sc).padStart(2, '0')), -250, 36, 32, '#cfd6e0', 560, 'left', '');
  g.fillStyle = '#e04040'; g.beginPath(); g.arc(350, 0, 50, 0, 7); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(350, 0); g.rotate(2.3); rr(g, -25, -9, 50, 18, 8); g.fill(); g.restore(); g.restore(); };
// the cassette insert: a black cassette with the handwritten label, the reels turning
const kkCassK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#16120e'); const z = 1 + 0.04 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(-0.03);
  g.fillStyle = 'rgba(0,0,0,0.4)'; rr(g, -400, -230, 820, 500, 30); g.fill(); g.fillStyle = '#1e1e22'; rr(g, -410, -250, 820, 500, 30); g.fill();
  g.fillStyle = '#fbf2d8'; rr(g, -350, -200, 700, 230, 14); g.fill(); g.fillStyle = '#e8486a'; g.fillRect(-350, -200, 700, 34);
  plain(g, o.text || 'Para kay Paolo', 0, -90, 84, '#24306a', 620, 'center', 'italic bold'); plain(g, o.sub || '♥  — Nanay', 0, -10, 40, '#24306a', 600, 'center', 'italic bold');
  g.fillStyle = '#3a3a42'; rr(g, -230, 70, 460, 120, 60); g.fill(); for (const sx of [-140, 140]) { g.fillStyle = '#e8e2d2'; g.beginPath(); g.arc(sx, 130, 46, 0, 7); g.fill(); g.save(); g.translate(sx, 130); g.rotate(tl * 2.5); g.fillStyle = '#3a3a42'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.fillRect(-5, 14, 10, 24); } g.restore(); }
  for (const sx of [-380, 380]) for (const sy of [-220, 220]) { g.fillStyle = '#5a5a62'; g.beginPath(); g.arc(sx, sy, 10, 0, 7); g.fill(); }
  g.restore(); };
// the ledger on the back of the cassette case: date, family, amount, song; the rows write in one by one
const kkLedgerK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#18140e'); const z = 1 + 0.03 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(0.015); g.translate(-W / 2, -Hh / 2);
  const x0 = 90, y0 = 420, pw = W - 180, ph = 1080; g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, x0 + 14, y0 + 18, pw, ph, 8); g.fill(); g.fillStyle = '#fbf6e2'; rr(g, x0, y0, pw, ph, 8); g.fill();
  plain(g, o.title || 'LABADA', W / 2, y0 + 80, 60, '#7a1e2e', pw - 80, 'center', 'italic bold'); g.strokeStyle = 'rgba(80,110,200,0.35)'; g.lineWidth = 3;
  for (let y = y0 + 150; y < y0 + ph - 30; y += 104) { g.beginPath(); g.moveTo(x0 + 30, y); g.lineTo(x0 + pw - 30, y); g.stroke(); }
  const R = o.rows || []; R.forEach((r, i) => { const k = ss((t * (R.length + 1.2) - i - 0.2) * 2.4); if (k <= 0) return; g.save(); g.globalAlpha *= k; const y = y0 + 205 + i * 104;
    plain(g, r[0], x0 + 40, y, 40, '#24306a', 170, 'left', 'italic bold'); plain(g, r[1], x0 + 520, y, 46, '#24306a', 150, 'right', 'italic bold'); plain(g, '♪ ' + r[2], x0 + 560, y, 40, '#a83a5a', pw - 600, 'left', 'italic bold'); g.restore(); });
  g.restore(); };
// a title / year card in the middle (soft, big)
const kkYearK = (g, o, t, tl) => { const a = ss(t * 6) * ss((1 - t) * 6); g.save(); g.globalAlpha = a; g.translate(W / 2, o.y ?? 300); txt(g, o.text, 0, 0, o.px || 96, o.col || '#ffd88a', 900, { ow: 0.14 }); if (o.sub) plain(g, o.sub, 0, o.subDy ?? 90, o.subPx ?? 44, '#fbf2d8', 900, 'center', 'bold'); g.restore(); };
Object.assign(KIND, { kkCall: kkCallK, kkCass: kkCassK, kkLedger: kkLedgerK, kkYear: kkYearK });
// "Hiniram Ko Lang": a printed list / a stack of remittance slips (title + rows [left, middle, right]), read only while it is on screen
const hrListK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#18140e'); const z = 1 + 0.03 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(o.rot ?? -0.012); g.translate(-W / 2, -Hh / 2);
  const x0 = 100, y0 = 440, pw = W - 200, ph = o.ph || 1020; g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, x0 + 14, y0 + 18, pw, ph, 8); g.fill(); g.fillStyle = o.paper || '#fbfaf4'; rr(g, x0, y0, pw, ph, 8); g.fill();
  g.fillStyle = o.band || '#1f4a7a'; rr(g, x0, y0, pw, 130, 8); g.fill(); plain(g, o.title || '', W / 2, y0 + 82, 58, '#fff6d8', pw - 80, 'center', 'bold');
  if (o.sub) plain(g, o.sub, W / 2, y0 + 190, 38, '#3a3a40', pw - 80, 'center', 'bold');
  const R = o.rows || []; R.forEach((r, i) => { const k = ss((t * (R.length + 1.2) - i - 0.2) * 2.4); if (k <= 0) return; g.save(); g.globalAlpha *= k; const y = y0 + (o.sub ? 300 : 250) + i * (o.rowH || 100);
    if (r[3]) { g.fillStyle = r[3]; rr(g, x0 + 24, y - 58, pw - 48, 84, 10); g.fill(); }
    plain(g, r[0], x0 + 50, y, 42, '#24306a', 250, 'left', 'bold'); plain(g, r[1], x0 + 320, y, 44, '#1a1a1e', pw - 640, 'left', 'bold'); plain(g, r[2] || '', x0 + pw - 50, y, 42, '#a8302a', 280, 'right', 'bold'); g.restore(); });
  if (o.stamp) { const ks = ss((t - 0.55) * 6); if (ks > 0) { g.save(); g.globalAlpha *= ks * 0.85; g.translate(W / 2 + 180, y0 + ph - 170); g.rotate(-0.25); g.strokeStyle = '#c8302a'; g.lineWidth = 10; rr(g, -200, -60, 400, 120, 14); g.stroke(); plain(g, o.stamp, 0, 18, 58, '#c8302a', 360, 'center', 'bold'); g.restore(); } }
  g.restore(); };
Object.assign(KIND, { hrList: hrListK });
// ===== "Luto ni Nanay" inserts =====
import { drawGirl } from './luto_world.js';
// the payslip ("Utang ni Pacing"); o.n > 1: a fan of payslips with a counter up to o.n
const luPayK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#16100e');
  const slip = (cx, cy, rot, s, hi) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(s, s); const w = 620, h = 820;
    g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, -w / 2 + 14, -h / 2 + 18, w, h, 12); g.fill(); g.fillStyle = '#fbfaf2'; rr(g, -w / 2, -h / 2, w, h, 12); g.fill();
    g.fillStyle = '#7a1e3a'; rr(g, -w / 2, -h / 2, w, 150, 12); g.fill(); plain(g, 'KUSINA NI SEÑORA', 0, -h / 2 + 62, 40, '#f6e6c0', w - 60, 'center', 'bold'); plain(g, 'PAYSLIP', 0, -h / 2 + 118, 46, '#ffffff', w - 60, 'center', 'bold');
    [['Pangalan:', 'Celia'], ['Trabaho:', 'Tagahugas ng pinggan'], ['Sahod:', 'P2,500']].forEach(([a, b], i) => { plain(g, a, -w / 2 + 40, -h / 2 + 230 + i * 70, 34, '#5a5a60', 200, 'left', 'bold'); plain(g, b, -w / 2 + 230, -h / 2 + 230 + i * 70, 36, '#1a1a1e', w - 270, 'left', 'bold'); });
    g.fillStyle = '#f6e2e2'; rr(g, -w / 2 + 30, -h / 2 + 450, w - 60, 300, 14); g.fill(); plain(g, 'KALTAS', 0, -h / 2 + 510, 40, '#a8302a', w - 80, 'center', 'bold');
    plain(g, '- P300', 0, -h / 2 + 610, 96, '#c8202a', w - 80, 'center', 'bold');
    g.fillStyle = hi ? '#ffe36a' : '#f6e2e2'; rr(g, -w / 2 + 60, -h / 2 + 655, w - 120, 70, 10); g.fill(); plain(g, '"Utang ni Pacing"', 0, -h / 2 + 703, 46, '#1a1a1e', w - 140, 'center', 'italic bold'); g.restore(); };
  const n = o.n || 1;
  if (n === 1) { const k = backE(ss(t * 3)); slip(W / 2, Hh / 2 - 40, -0.03, 1.2 * k, t > 0.45); }
  else { const shown = Math.min(9, 1 + Math.floor(t * 12)); for (let i = 0; i < shown; i++) slip(W / 2 + 34 * Math.sin(i * 2.1), Hh / 2 - 120 + i * 18, -0.25 + 0.06 * i, 0.95, i === shown - 1);
    const c = Math.round(1 + (n - 1) * ss(t * 1.3)); g.save(); g.translate(W / 2, Hh - 300); const k = backE(ss(t * 3)); g.scale(k, k); g.fillStyle = 'rgba(20,18,28,0.88)'; rr(g, -330, -90, 660, 180, 90); g.fill();
    txt(g, String(c) + ' PAYSLIP', 0, 0, 96, '#ffe36a', 600, { ow: 0 }); g.restore(); }
  g.restore(); };
// the munisipyo record: recipe + logo registered to Señora Amanda, 12 years ago
const luRegK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#10141a'); const z = 1 + 0.03 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(-0.015); g.translate(-W / 2, -Hh / 2);
  const x0 = 100, y0 = 360, pw = W - 200, ph = 1180; g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, x0 + 14, y0 + 18, pw, ph, 8); g.fill(); g.fillStyle = '#fbf8ee'; rr(g, x0, y0, pw, ph, 8); g.fill();
  g.fillStyle = '#1f3a6a'; rr(g, x0, y0, pw, 150, 8); g.fill(); plain(g, 'TANGGAPAN NG MUNISIPYO', W / 2, y0 + 62, 40, '#f2d270', pw - 60, 'center', 'bold'); plain(g, 'PATALA NG RESIPE AT LOGO', W / 2, y0 + 118, 44, '#ffffff', pw - 60, 'center', 'bold');
  const rows = [['Resipe:', 'Adobo sa Gata'], ['Logo:', ''], ['May-ari:', 'Señora Amanda'], ['Petsa:', '12 taon na']];
  rows.forEach(([a, b], i) => { const k = ss((t * 5.5 - i * 0.8) * 2); if (k <= 0) return; g.save(); g.globalAlpha *= k; const y = y0 + 260 + i * (i === 1 ? 110 : 110) + (i > 1 ? 260 : 0);
    plain(g, a, x0 + 60, y, 44, '#24306a', 260, 'left', 'bold'); if (b) { if (i === 2) { g.fillStyle = '#ffe36a'; rr(g, x0 + 300, y - 54, pw - 360, 76, 10); g.fill(); } plain(g, b, x0 + 320, y, 50, '#1a1a1e', pw - 400, 'left', 'bold'); }
    if (i === 1) { g.fillStyle = '#7a1e3a'; g.beginPath(); g.arc(x0 + 470, y + 120, 150, 0, 7); g.fill(); g.fillStyle = '#fbf2dc'; g.beginPath(); g.arc(x0 + 470, y + 120, 132, 0, 7); g.fill(); drawGirl(g, x0 + 462, y + 126, 110, '#5a1a1a'); } g.restore(); });
  const ks = ss((t - 0.6) * 5); if (ks > 0) { g.save(); g.globalAlpha *= ks * 0.9; g.translate(W / 2 + 160, y0 + ph - 150); g.rotate(-0.22); g.strokeStyle = '#c8302a'; g.lineWidth = 10; rr(g, -230, -60, 460, 120, 14); g.stroke(); plain(g, 'REHISTRADO', 0, 18, 62, '#c8302a', 420, 'center', 'bold'); g.restore(); }
  g.restore(); };
// Nanay's notebook: the first page (o.lines appear one by one; o.tv draws the TV frame "LIVE"); o.girl shows only the drawing (the logo moment)
const luBookK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, o.tv ? '#0a0e1e' : '#18140e'); const z = 1 + 0.035 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(-0.012); g.translate(-W / 2, -Hh / 2);
  const x0 = 90, y0 = 430, pw = W - 180, ph = 1060; g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, x0 + 14, y0 + 18, pw, ph, 10); g.fill(); g.fillStyle = '#f2e6c4'; rr(g, x0, y0, pw, ph, 10); g.fill();
  const gr = g.createRadialGradient(W / 2, Hh / 2, 200, W / 2, Hh / 2, 900); gr.addColorStop(0, 'rgba(255,250,230,0)'); gr.addColorStop(1, 'rgba(150,110,60,0.35)'); g.fillStyle = gr; rr(g, x0, y0, pw, ph, 10); g.fill();
  g.strokeStyle = 'rgba(80,110,180,0.35)'; g.lineWidth = 3; for (let y = y0 + 170; y < y0 + ph - 30; y += 92) { g.beginPath(); g.moveTo(x0 + 24, y); g.lineTo(x0 + pw - 24, y); g.stroke(); }
  const L = o.lines || []; L.forEach((ln, i) => { const k = ss((t * (L.length + 1.6) - i - 0.3) * 2.2); if (k <= 0) return; g.save(); g.globalAlpha *= k; plain(g, ln, x0 + 60, y0 + 150 + i * 92, 54, '#24306a', pw - 380, 'left', 'italic bold'); g.restore(); });
  const kg = o.girl ? 1 : ss((t - (o.girlAt ?? 0.6)) * 4); if (kg > 0) { g.save(); g.globalAlpha *= kg; drawGirl(g, x0 + pw - 170, y0 + ph - 250, 140 * (o.girl ? 1.4 : 1), '#5a2a1a'); g.restore(); if (o.circle && t > 0.5) { const kc = ss((t - 0.5) * 4); g.save(); g.strokeStyle = '#d8302a'; g.lineWidth = 9; g.beginPath(); g.ellipse(x0 + pw - 165, y0 + ph - 255, 200, 220, 0, 0, 7 * kc); g.stroke(); g.restore(); } }
  if (o.tv) { g.save(); g.fillStyle = '#c8202a'; rr(g, 70, 200, 260, 90, 16); g.fill(); plain(g, '● LIVE', 200, 262, 52, '#ffffff', 240, 'center', 'bold'); plain(g, 'LUTONG PAMANA', W - 90, 262, 46, '#f2d270', 560, 'right', 'bold'); g.restore(); }
  g.restore(); };
Object.assign(KIND, { luPay: luPayK, luReg: luRegK, luBook: luBookK });
// ===== "Himig" inserts =====
// the ultrasound print (grey fan with the little bean), used in the letter and when Dory tells about the envelope
const hmUS = (g, x, y, w, h) => { g.save(); g.fillStyle = '#0c0c10'; g.fillRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y + h * 0.08); g.arc(x + w / 2, y + h * 0.08, h * 0.85, Math.PI * 0.28, Math.PI * 0.72); g.closePath();
  const gr = g.createRadialGradient(x + w / 2, y + h * 0.1, 10, x + w / 2, y + h * 0.1, h * 0.85); gr.addColorStop(0, '#5a5a60'); gr.addColorStop(1, '#2a2a30'); g.fillStyle = gr; g.fill();
  g.fillStyle = '#0a0a0e'; g.beginPath(); g.ellipse(x + w / 2, y + h * 0.55, w * 0.2, h * 0.16, 0.2, 0, 7); g.fill(); g.fillStyle = '#c8c8cc'; g.beginPath(); g.ellipse(x + w / 2 + 4, y + h * 0.56, w * 0.08, h * 0.07, 0.6, 0, 7); g.fill(); g.beginPath(); g.arc(x + w / 2 - w * 0.06, y + h * 0.5, w * 0.045, 0, 7); g.fill();
  g.fillStyle = '#e8e8ec'; g.font = `bold ${Math.round(h * 0.06)}px Arial`; g.textAlign = 'left'; g.fillText('9 WKS', x + 14, y + h * 0.1); g.textAlign = 'right'; g.fillText('BABY', x + w - 14, y + h - 18); g.restore(); };
const hmBaby = (g, x, y, w, h) => { g.save(); g.fillStyle = '#fbfbf8'; g.fillRect(x, y, w, h); g.fillStyle = '#f6d8e2'; g.fillRect(x + 16, y + 16, w - 32, h - 90); g.fillStyle = '#fbf2f6'; g.beginPath(); g.ellipse(x + w / 2, y + h * 0.62, w * 0.34, h * 0.2, 0, 0, 7); g.fill();
  g.fillStyle = '#e8b890'; g.beginPath(); g.arc(x + w / 2, y + h * 0.38, w * 0.2, 0, 7); g.fill(); g.strokeStyle = '#3a2a22'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + w / 2 + s * w * 0.07, y + h * 0.37, w * 0.03, 0.2, Math.PI - 0.2); g.stroke(); }
  g.beginPath(); g.arc(x + w / 2, y + h * 0.44, w * 0.04, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = '#5a4a52'; g.font = `italic bold ${Math.round(h * 0.07)}px Arial`; g.textAlign = 'center'; g.fillText('Himig ♡', x + w / 2, y + h - 30); g.restore(); };
// a letter in Liza's hand: the lines write themselves; o.img = 'us' | 'baby' clipped to the paper's top corner
const hmLetterK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#14100c'); const z = 1 + 0.03 * ss(t); g.translate(W / 2, Hh / 2); g.scale(z, z); g.rotate(-0.01); g.translate(-W / 2, -Hh / 2);
  const x0 = 100, y0 = o.img ? 620 : 470, pw = W - 200, ph = o.img ? 1000 : 1060; g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, x0 + 14, y0 + 18, pw, ph, 10); g.fill(); g.fillStyle = '#fbf6ea'; rr(g, x0, y0, pw, ph, 10); g.fill();
  g.strokeStyle = 'rgba(200,120,140,0.25)'; g.lineWidth = 3; for (let y = y0 + 150; y < y0 + ph - 30; y += 84) { g.beginPath(); g.moveTo(x0 + 30, y); g.lineTo(x0 + pw - 30, y); g.stroke(); }
  plain(g, o.head || 'Nestor,', x0 + 60, y0 + 100, 56, '#7a2a3a', pw - 120, 'left', 'italic bold');
  const L = o.lines || []; L.forEach((ln, i) => { const k = ss((t * (L.length + 1.2) - i - 0.2) * 2.2); if (k <= 0) return; g.save(); g.globalAlpha *= k; plain(g, ln, x0 + 60, y0 + 190 + i * 84, 48, '#2a2a5a', pw - 120, 'left', 'italic bold'); g.restore(); });
  if (o.sign) { const k = ss((t - 0.8) * 6); if (k > 0) { g.save(); g.globalAlpha *= k; plain(g, o.sign, x0 + pw - 60, y0 + ph - 60, 50, '#7a2a3a', 500, 'right', 'italic bold'); g.restore(); } }
  if (o.img) { const k = backE(ss((t - 0.05) * 5)); g.save(); g.translate(W / 2, 360); g.rotate(0.03); g.scale(k, k); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-250, -200, 500, 400); if (o.img === 'us') hmUS(g, -260, -210, 500, 400); else hmBaby(g, -200, -230, 400, 460); g.restore(); }
  g.restore(); };
// the ultrasound alone (line 52): a big print in the middle
const hmUSK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0e0c12'); const k = 0.92 + 0.08 * backE(ss(t * 4)); g.translate(W / 2, Hh / 2 - 60); g.scale(k * 1.5, k * 1.5); g.rotate(-0.03);
  g.fillStyle = '#fbfbf8'; g.fillRect(-290, -250, 580, 540); hmUS(g, -270, -230, 540, 440); plain(g, 'Agosto • 9 linggo', 0, 255, 30, '#3a3a44', 520, 'center', 'italic bold'); g.restore(); };
Object.assign(KIND, { hmLetter: hmLetterK, hmUSc: hmUSK });
// ===== "Ampon" inserts =====
// the hospital bracelet Papa kept in his wallet: a pink band with the name tag, on a worn leather wallet
const apBandK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#120e12'); const k = 0.94 + 0.06 * backE(ss(t * 4)), z = 1 + 0.03 * ss(t); g.translate(W / 2, Hh / 2); g.scale(k * z, k * z); g.rotate(-0.04);
  g.fillStyle = '#4a2e1e'; rr(g, -400, -330, 800, 660, 30); g.fill(); g.strokeStyle = '#6a4630'; g.lineWidth = 8; g.setLineDash([16, 10]); rr(g, -370, -300, 740, 600, 22); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#f6b8cc'; g.lineWidth = 38; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 20, 300, 150, 0, 0.2, Math.PI * 2 - 0.2); g.stroke(); g.strokeStyle = '#fbd6e2'; g.lineWidth = 10; g.beginPath(); g.ellipse(0, 20, 300, 150, 0, 0.3, Math.PI * 2 - 0.3); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.35)'; rr(g, -250, -86, 520, 190, 16); g.fill(); g.fillStyle = '#fbfbf6'; rr(g, -260, -100, 520, 190, 16); g.fill(); g.strokeStyle = '#e8a0b8'; g.lineWidth = 6; rr(g, -260, -100, 520, 190, 16); g.stroke();
  plain(g, 'BABY GIRL SANTOS', 0, -40, 50, '#2a2a3a', 470, 'center', 'bold'); plain(g, 'Ina: Carmen Santos', 0, 20, 30, '#5a5a6a', 470, 'center', 'bold'); plain(g, 'Ama: Ramon Santos', 0, 60, 30, '#5a5a6a', 470, 'center', 'bold');
  const kk = ss((t - 0.35) * 4); if (kk > 0) { g.globalAlpha *= kk; plain(g, 'Dala ni Papa mula noon', 0, 250, 40, '#f2d8a8', 700, 'center', 'italic bold'); }
  g.restore(); };
Object.assign(KIND, { apBand: apBandK });
