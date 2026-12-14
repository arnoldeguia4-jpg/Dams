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

// ---- "Ang Sablay ni Nica" inserts ----
/** cooperative loan form: forged co-maker signature, then the oath-taking photo with the same date */
const loanK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0f1410');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(0.012); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#f6f4ea'; rr(g, 90, 180, W - 180, 1180, 10); g.fill(); g.restore();
  g.fillStyle = '#2a7a4a'; g.fillRect(90, 180, W - 180, 110); txt(g, 'KOOPERATIBA NG SAN ISIDRO', W / 2, 236, 56, '#fff', 820, { ow: 0 });
  txt(g, 'LOAN AGREEMENT', W / 2, 360, 64, '#1d1a14', 820, { ow: 0 });
  const row = (k, v, y, big) => { plain(g, k, 150, y, 34, '#5a5040', 360, 'left'); plain(g, v, 430, y, big ? 44 : 38, '#1d1a14', 520, 'left'); };
  row('BORROWER:', 'RODOLFO A. REYES', 450); row('CO-MAKER:', 'NICA A. REYES', 520); row('HALAGA:', '₱1,500,000.00', 590, true); row('PETSA:', 'MARSO 18, 2024', 660, true);
  g.strokeStyle = 'rgba(40,36,28,0.3)'; g.lineWidth = 4; for (let y = 730; y < 900; y += 42) { g.beginPath(); g.moveTo(150, y); g.lineTo(W - 150 - ((y * 7) % 110), y); g.stroke(); }
  g.strokeStyle = '#1d1a14'; g.lineWidth = 3; g.beginPath(); g.moveTo(150, 1180); g.lineTo(480, 1180); g.moveTo(600, 1180); g.lineTo(930, 1180); g.stroke(); plain(g, 'Lagda ng Borrower', 315, 1215, 28, '#5a5040', 320, 'center', ''); plain(g, 'Lagda ng Co-maker', 765, 1215, 28, '#5a5040', 320, 'center', '');
  const sg = (x0, k, amp, f1) => { g.save(); g.strokeStyle = '#1a2a6a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); const n = Math.floor(60 * k); for (let i = 0; i <= n; i++) { const u = i / 60, x = x0 + u * 280, y = 1150 - amp * Math.sin(u * f1) * (1 - u * 0.5) - 8 * Math.sin(u * 5); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); };
  sg(180, 1, 24, 13); sg(625, cl(t * 5), 30, 21);
  const kc = ss((t - 0.22) * 4); if (kc > 0) { g.save(); g.strokeStyle = '#e02a2a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.ellipse(765, 1145, 200, 85, 0.04, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * kc); g.stroke(); g.restore();
    if (kc > 0.95 && o.tag !== '') { const kk = backE(ss((t - 0.4) * 5)); g.save(); g.translate(700, 1000); g.scale(kk, kk); g.fillStyle = '#e02a2a'; rr(g, -260, -52, 520, 104, 30); g.fill(); txt(g, o.tag || "HINDI KO PIRMA 'YAN!", 0, 0, 52, '#fff', 480, { ow: 0 }); g.restore(); } }
  const kp = backE(ss((t - 0.5) * 3.5)); if (kp > 0) { g.save(); g.translate(W / 2, 1560); g.rotate(-0.035); g.scale(kp, kp);
    g.fillStyle = '#fbfbf8'; rr(g, -420, -200, 840, 400, 12); g.fill(); g.fillStyle = '#2a3a5a'; g.fillRect(-390, -170, 300, 300); g.fillStyle = '#f2e8d4'; g.beginPath(); g.arc(-240, -50, 52, 0, 7); g.fill(); g.fillStyle = '#1e1612'; g.beginPath(); g.arc(-240, -66, 54, Math.PI, 0); g.fill(); g.fillStyle = '#f2e8d4'; rr(g, -320, 10, 160, 120, 40); g.fill(); g.fillStyle = '#d8a830'; g.beginPath(); g.arc(-215, 50, 12, 0, 7); g.fill();
    g.strokeStyle = '#f2c230'; g.lineWidth = 6; g.beginPath(); g.moveTo(-180, -120); g.lineTo(-150, -150); g.stroke();
    plain(g, 'OATH-TAKING NG MGA BAGONG CPA', 130, -110, 32, '#1d1a14', 470, 'center'); plain(g, 'PICC, MAYNILA', 130, -50, 34, '#5a5040', 470, 'center', '');
    const hl = ss((t - 0.62) * 5); g.fillStyle = `rgba(255,220,60,${0.85 * hl})`; rr(g, -70, 10, 400, 70, 12); g.fill(); plain(g, 'MARSO 18, 2024', 130, 46, 44, '#1d1a14', 420, 'center');
    plain(g, 'NICA A. REYES, CPA', 130, 120, 30, '#2a7a4a', 470, 'center'); g.restore(); }
  g.restore(); };
/** PRC board result with Nica at no. 4 */
const boardK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#0d1420');
  g.fillStyle = '#fbfbf8'; rr(g, 80, 260, W - 160, 1240, 24); g.fill(); g.fillStyle = '#1f3a7a'; g.fillRect(80, 260, W - 160, 150); txt(g, 'PRC', W / 2, 315, 54, '#fff', 800, { ow: 0 }); plain(g, 'CPA LICENSURE EXAMINATION — RESULTA', W / 2, 375, 32, '#e8eefa', 860, 'center');
  plain(g, 'MGA NANGUNA (TOP 10)', W / 2, 470, 38, '#1d1420', 860, 'center');
  const N = [['1.', 'DELA CRUZ, MARIA L.', '93.20%'], ['2.', 'SANTIAGO, PAULO R.', '92.85%'], ['3.', 'LIM, ANGELICA T.', '92.10%'], ['4.', 'REYES, NICA A.', '91.40%'], ['5.', 'BAUTISTA, JOHN M.', '90.95%'], ['6.', 'GARCIA, LEA P.', '90.60%']];
  N.forEach(([n, nm, sc], i) => { const y = 560 + i * 110, me = i === 3, k = ss((t - 0.12 * i) * 6); if (k <= 0) return; g.save(); g.globalAlpha = k;
    if (me) { const hk = ss((t - 0.45) * 4); g.fillStyle = `rgba(255,214,60,${0.9 * hk})`; rr(g, 110, y - 48, W - 220, 96, 16); g.fill(); }
    plain(g, n, 140, y, 40, '#1d1420', 80, 'left'); plain(g, nm, 220, y, me ? 46 : 40, '#1d1420', 560, 'left', me ? 'bold' : ''); plain(g, sc, W - 140, y, 40, '#3a4a6a', 200, 'right', ''); g.restore(); });
  const ks = backE(ss((t - 0.55) * 4)); if (ks > 0) { g.save(); g.translate(W / 2, 1330); g.rotate(-0.07); g.scale(ks, ks); g.strokeStyle = '#2a9a4a'; g.lineWidth = 12; rr(g, -250, -80, 500, 160, 20); g.stroke(); txt(g, 'PASADO!', 0, 0, 100, '#2a9a4a', 460, { ow: 0 }); g.restore(); }
  g.restore(); };
/** the current 3D picture as an old printed photo (sepia, white border, handwritten caption) */
const photoK = (g, o, t, tl, src) => { g.save(); const al = insertBg(g, o, t, tl, '#14100c');
  const k = 0.92 + 0.08 * ss(tl * 2), z = 1 + 0.04 * ss(t); g.translate(W / 2, Hh / 2 - 60); g.rotate(-0.04); g.scale(k * z, k * z);
  g.fillStyle = '#f6f0e0'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillRect(-430, -620, 860, 1180); g.shadowBlur = 0;
  g.filter = 'sepia(0.75) contrast(1.05) brightness(1.02)'; g.drawImage(src, 90, 300, 900, 1050, -390, -580, 780, 910); g.filter = 'none';
  g.fillStyle = 'rgba(120,80,30,0.12)'; g.fillRect(-390, -580, 780, 910);
  g.font = 'italic bold 54px "Comic Sans MS", "Segoe Print", cursive'; g.fillStyle = '#3a2a1a'; g.textAlign = 'center'; g.fillText(o.cap || 'Graduation, 2016', 0, 430);
  g.restore(); };
/** Kim's bridge: o.style 'sketch' (pencil drawing in her notebook) or 'built' (the finished bridge over the river, sunny) */
const bridgeK = (g, o, t, tl) => { g.save(); const sk = o.style === 'sketch'; insertBg(g, o, t, tl, sk ? '#2a2018' : '#8ac8f0');
  const cx = W / 2, cy = Hh / 2;
  if (sk) { g.fillStyle = '#fbf6e4'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.save(); g.translate(cx, cy - 40); g.rotate(-0.03); g.fillRect(-470, -560, 940, 1120); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(90,140,200,0.35)'; g.lineWidth = 2; for (let y = -500; y < 560; y += 44) { g.beginPath(); g.moveTo(-470, y); g.lineTo(470, y); g.stroke(); }
    g.strokeStyle = 'rgba(220,80,80,0.5)'; g.beginPath(); g.moveTo(-380, -560); g.lineTo(-380, 560); g.stroke();
    const k = ss(tl * 0.9); g.strokeStyle = '#3a3a48'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-400, 120); g.lineTo(-400 + 800 * k, 120); g.stroke();
    if (k > 0.3) { g.beginPath(); g.arc(0, 330, 330, Math.PI * 1.17, Math.PI * (1.17 + 0.66 * ss((k - 0.3) / 0.7))); g.stroke(); }
    if (k > 0.5) for (let x = -300; x <= 300; x += 60) { const yy = 330 - Math.sqrt(Math.max(0, 330 * 330 - x * x)); g.beginPath(); g.moveTo(x, 120); g.lineTo(x, Math.max(120, yy)); g.stroke(); }
    g.strokeStyle = '#4a7ac8'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = -420; x <= 420; x += 20) g.lineTo(x, 300 + i * 50 + 10 * Math.sin(x * 0.05 + i + t * 2)); g.stroke(); }
    g.strokeStyle = '#3a3a48'; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 400, 120); g.lineTo(s * 400, 320); g.stroke(); }
    g.font = 'italic bold 52px "Comic Sans MS", "Segoe Print", cursive'; g.fillStyle = '#2a2a38'; g.textAlign = 'center'; g.fillText('Tulay ng Purok Tres', 0, -300); g.font = 'italic 40px "Comic Sans MS", cursive'; g.fillText('- Kim, 16', 200, -220);
    g.restore(); }
  else { const sky = g.createLinearGradient(0, 0, 0, Hh); sky.addColorStop(0, '#5aa8e8'); sky.addColorStop(0.55, '#cfe8f6'); sky.addColorStop(0.56, '#6aa84a'); sky.addColorStop(1, '#3a7a3a'); g.fillStyle = sky; g.fillRect(0, 0, W, Hh);
    g.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y, r] of [[200, 300, 60], [270, 290, 80], [800, 420, 70], [880, 400, 50]]) { g.beginPath(); g.arc(x + 20 * Math.sin(t * 0.3), y, r, 0, 7); g.fill(); }
    g.fillStyle = '#3a8ad0'; g.fillRect(0, 1160, W, 340); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); for (let x = 0; x <= W; x += 30) g.lineTo(x, 1200 + i * 50 + 8 * Math.sin(x * 0.03 + t * 3 + i)); g.stroke(); }
    g.fillStyle = '#c8c4bc'; g.fillRect(-10, 1040, W + 20, 60); g.fillStyle = '#a8a49c'; g.fillRect(-10, 1100, W + 20, 26);
    g.fillStyle = '#b8b4ac'; for (const x of [260, 540, 820]) { g.fillRect(x - 30, 1126, 60, 320); }
    g.strokeStyle = '#e8e4dc'; g.lineWidth = 10; g.beginPath(); g.moveTo(-10, 980); g.lineTo(W + 10, 980); g.stroke(); g.lineWidth = 8; for (let x = 0; x <= W; x += 60) { g.beginPath(); g.moveTo(x, 980); g.lineTo(x, 1040); g.stroke(); }
    const k = ss(tl * 1.2); g.fillStyle = '#d83a3a'; g.fillRect(W / 2 - 300, 900, 600 * (1 - 0.5 * k), 18); g.fillRect(W / 2 + 300 - 600 * 0.5 * k, 900, 600 * 0.5 * k, 18);
    g.fillStyle = '#f2862a'; for (const [x, c] of [[340, '#f28a1e'], [470, '#f8f8f4'], [610, '#f2c230'], [740, '#2a7ad0']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 890, 26, Math.PI, 0); g.fill(); }
    g.fillStyle = 'rgba(255,240,180,0.25)'; g.beginPath(); g.arc(900, 200, 120, 0, 7); g.fill(); }
  g.restore(); };

/** Pawn ticket (Ang Singsing ng Tatay): o.stamp 'REMATADO' adds a red stamp; o.hl circles the date */
const ticketK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#12100c');
  g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.02); g.translate(-W / 2, -Hh / 2); g.fillStyle = '#fbf3d8'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; rr(g, 110, 330, W - 220, 1180, 14); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#2a6a5a'; rr(g, 110, 330, W - 220, 170, 14); g.fill(); g.fillRect(110, 440, W - 220, 60);
  txt(g, 'SANGLAAN', W / 2, 395, 78, '#f2d870', 760, { ow: 0 }); plain(g, 'PAWN TICKET  No. 04117', W / 2, 465, 34, '#e8f2ec', 760, 'center');
  const row = (y, k, v, big) => { plain(g, k, 170, y, 34, '#6a5a3a', 300, 'left'); plain(g, v, 450, y, big ? 44 : 38, '#1d1a14', 470, 'left'); g.strokeStyle = 'rgba(60,50,30,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(170, y + 34); g.lineTo(W - 170, y + 34); g.stroke(); };
  row(600, 'PANGALAN:', 'RAMIL DELA CRUZ'); row(690, 'PETSA:', 'HUNYO 9'); row(780, 'SANGLA 1:', 'Singsing na ginto'); plain(g, '(mana sa yumaong ama)', 450, 830, 28, '#6a5a3a', 470, 'left', 'italic');
  row(900, 'SANGLA 2:', 'Set ng gamit'); plain(g, 'pangkarpintero', 450, 950, 34, '#1d1a14', 470, 'left');
  g.fillStyle = '#efe2b8'; rr(g, 170, 1030, W - 340, 140, 18); g.fill(); plain(g, 'HALAGA', W / 2, 1065, 30, '#6a5a3a', 600, 'center'); txt(g, '₱30,000', W / 2, 1130, 84, '#1d1a14', 600, { ow: 0 });
  plain(g, 'Lagda ng nagsangla:', 170, 1260, 30, '#6a5a3a', 400, 'left', ''); g.strokeStyle = '#1d2a6a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let x = 0; x <= 260; x += 6) g.lineTo(520 + x, 1265 - 22 * Math.sin(x * 0.06) * Math.cos(x * 0.021)); g.stroke();
  if (o.hl) { const k = ss((t - o.hl) * 4); if (k > 0) { g.strokeStyle = '#d82a2a'; g.lineWidth = 8; g.beginPath(); g.ellipse(560, 690, 170, 52, -0.03, -1.5, -1.5 + 6.4 * k); g.stroke(); } }
  if (o.stamp) { const k = backE(ss((t - (o.st ?? 0.35)) * 5)); if (k > 0.01) { g.save(); g.translate(W / 2 + 120, 1380); g.rotate(-0.22); g.scale(k, k); g.strokeStyle = '#d82a2a'; g.lineWidth = 10; rr(g, -260, -66, 520, 132, 14); g.stroke(); txt(g, o.stamp, 0, 4, 78, '#d82a2a', 480, { ow: 0 }); g.restore(); } }
  g.restore(); g.restore(); };
/** Andrea's dream-house sketch on drafting paper */
const houseK = (g, o, t, tl) => { g.save(); insertBg(g, o, t, tl, '#1c2a3a');
  g.save(); g.translate(W / 2, Hh / 2 - 40); g.rotate(-0.025); g.fillStyle = '#eef4fb'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillRect(-470, -560, 940, 1120); g.shadowBlur = 0;
  g.strokeStyle = 'rgba(80,120,190,0.22)'; g.lineWidth = 2; for (let x = -470; x <= 470; x += 40) { g.beginPath(); g.moveTo(x, -560); g.lineTo(x, 560); g.stroke(); } for (let y = -560; y <= 560; y += 40) { g.beginPath(); g.moveTo(-470, y); g.lineTo(470, y); g.stroke(); }
  const k = ss(tl * 0.8); g.strokeStyle = '#1f3f7a'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; const seg = (a, b, c, d, from) => { const u = ss((k - from) * 4); if (u <= 0) return; g.beginPath(); g.moveTo(a, b); g.lineTo(a + (c - a) * u, b + (d - b) * u); g.stroke(); };
  seg(-330, 300, 330, 300, 0); seg(-330, 300, -330, -20, 0.05); seg(330, 300, 330, -20, 0.05); seg(-380, -20, 0, -260, 0.12); seg(380, -20, 0, -260, 0.12); seg(-380, -20, 380, -20, 0.12);
  seg(-60, 300, -60, 120, 0.25); seg(60, 300, 60, 120, 0.25); seg(-60, 120, 60, 120, 0.25); g.strokeRect && k > 0.35 && (g.strokeRect(-260, 40, 120, 100), g.strokeRect(140, 40, 120, 100));
  if (k > 0.45) { g.strokeStyle = '#2a6a3a'; seg(-330, 120, -470, 120, 0.45); seg(-470, 120, -470, 300, 0.45); for (let x = -460; x < -340; x += 24) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x, 60); g.stroke(); } }
  if (k > 0.55) { g.strokeStyle = '#3a8a3a'; for (const [x, r] of [[400, 60], [440, 40], [-420, 50]]) { g.beginPath(); g.arc(x, 260, r * ss((k - 0.55) * 3), 0, 7); g.stroke(); } }
  g.font = 'italic bold 52px "Comic Sans MS", "Segoe Print", cursive'; g.fillStyle = '#1f3f7a'; g.textAlign = 'center'; g.fillText('Bahay natin', 0, -400); g.font = 'italic 34px "Comic Sans MS", cursive'; g.fillText('terrace', -400, 30); g.fillText('hardin', 400, 360); g.fillText('- Arki', 300, -320);
  g.restore(); g.restore(); };
const KIND = { ticket: ticketK, house: houseK, bridge: bridgeK, loan: loanK, board: boardK, photo: photoK, hook: hookK, receipts: receiptsK, letter: letterK, list: listK, rec: recK, replay: replayK, sig: sigK, wifi: wifiK, deed: deedK, live: liveK, post: postK, bills: billsK, next: nextK, rcpt, title: titleK, page, chip, bubble: bubbleK, call: callK, means, end: endK, app: appFrame, comments: commentSheet, toast, views: viewsChip, words, name: nameTag, dialog, analytics, profile, cap: capCard, stitch, counter };
export const drawOverlays = (g, f, items) => { const src = g.canvas.ownerDocument.getElementById('c');
  for (const o of items) { if (f < o.a || f > o.b) continue; const t = (f - o.a) / Math.max(1, o.b - o.a), tl = (f - o.a) / 30; const out = o.fadeOut ? ss((o.b - f) / 8) : 1;
    g.save(); g.globalAlpha = out; KIND[o.k](g, o, t, tl, src); g.restore(); } };
