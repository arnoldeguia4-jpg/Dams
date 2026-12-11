// 2D explainer overlays drawn over the 3D frame (Luckiest Guy). Items: { a, b, k: kind, ...params }.
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const backE = (t, s = 1.8) => { t = cl(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const ss = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const INK = '#1d1420';

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fit = (g, t, maxW, px) => { let s = px; g.font = `${s}px LG`; while (g.measureText(t).width > maxW && s > 10) { s -= 2; g.font = `${s}px LG`; } return s; };
/** outlined text, auto-fit to maxW */
const txt = (g, t, x, y, px, col = '#fff', maxW = 960, o = {}) => { const s = fit(g, t, maxW, px); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = s * (o.ow ?? 0.2); g.strokeStyle = o.oc || INK; g.strokeText(t, x, y + s * 0.06); g.fillStyle = col; g.fillText(t, x, y + s * 0.06); return s; };
const panel = (g, x, y, w, h, col = '#fff8e6', head = null, hc = '#e0503a') => { g.save(); g.fillStyle = 'rgba(0,0,0,0.28)'; rr(g, x + 10, y + 14, w, h, 34); g.fill();
  g.fillStyle = col; rr(g, x, y, w, h, 34); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  if (head) { g.save(); rr(g, x, y, w, h, 34); g.clip(); g.fillStyle = hc; g.fillRect(x, y, w, 110); g.restore(); g.lineWidth = 9; g.beginPath(); g.moveTo(x, y + 110); g.lineTo(x + w, y + 110); g.stroke(); txt(g, head, x + w / 2, y + 56, 64, '#fff', w - 60); } g.restore(); };
const eggPath = (g, x, y, r) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; const s = Math.sin(a), c = Math.cos(a); const k = 1 - 0.16 * c; g.lineTo(x + s * r * 0.78 * (1 + 0.12 * c * -1) * k, y - c * r); } g.closePath(); };
/** cute curled chick (cartoon), centred at x,y, size r; sil: silhouette colour or null for full colour */
const chick = (g, x, y, r, sil = null, open = 1) => { g.save(); g.translate(x, y); const C = (c) => sil || c;
  g.fillStyle = C('#f2c84a'); g.beginPath(); g.ellipse(0, r * 0.15, r * 0.62, r * 0.55, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(-r * 0.12, -r * 0.42, r * 0.38, 0, 7); g.fill();
  g.fillStyle = C('#e8a030'); g.beginPath(); g.moveTo(-r * 0.46, -r * 0.42); g.lineTo(-r * 0.7, -r * 0.34); g.lineTo(-r * 0.44, -r * 0.28); g.fill();
  g.fillStyle = C('#e0b040'); g.beginPath(); g.ellipse(r * 0.2, r * 0.1, r * 0.3, r * 0.2, -0.5, 0, 7); g.fill();
  if (!sil) { g.fillStyle = INK; g.beginPath(); g.arc(-r * 0.22, -r * 0.5, r * 0.06 * open + 0.5, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.05; g.beginPath(); g.ellipse(0, r * 0.15, r * 0.62, r * 0.55, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(-r * 0.12, -r * 0.42, r * 0.38, 0, 7); g.stroke(); }
  g.restore(); };
const duckIcon = (g, x, y, s) => { g.save(); g.translate(x, y); g.fillStyle = '#7a5a3a'; g.strokeStyle = INK; g.lineWidth = s * 0.08; g.beginPath(); g.ellipse(0, 0, s * 0.6, s * 0.36, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#4a5a34'; g.beginPath(); g.arc(s * 0.45, -s * 0.38, s * 0.24, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e0a030'; g.beginPath(); g.ellipse(s * 0.74, -s * 0.34, s * 0.16, s * 0.07, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 0.5, -s * 0.44, s * 0.05, 0, 7); g.fill(); g.restore(); };
const arrow = (g, x0, y0, x1, y1, t, col = '#e0303a') => { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, mx = (x0 + x) / 2, my = Math.min(y0, y) - 120 * t; g.save(); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 24; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x, y); g.stroke();
  g.strokeStyle = col; g.lineWidth = 14; g.setLineDash([34, 18]); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x, y); g.stroke(); g.setLineDash([]);
  if (t > 0.05) { const a = Math.atan2(y - my, x - mx); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(26, 0); g.lineTo(-24, -26); g.lineTo(-24, 26); g.closePath(); g.fill(); g.stroke(); } g.restore(); };
const land = (g, pts, col = '#8ac46a') => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); };
const pin = (g, x, y, col = '#e0303a') => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(x, y - 30, 20, Math.PI, 0); g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 30, 8, 0, 7); g.fill(); };

// stylised map in a 900x760 box at (90, y)
const MAP = (g, y, mode, t, f) => { const x0 = 90, W = 900, Hh = 780; g.save(); g.fillStyle = 'rgba(0,0,0,0.28)'; rr(g, x0 + 10, y + 14, W, Hh, 34); g.fill(); rr(g, x0, y, W, Hh, 34); g.fillStyle = '#5ab0d8'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.clip();
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); const yy = y + 40 + i * 56 + Math.sin(f * 0.05 + i) * 4; g.moveTo(x0, yy); for (let k = 0; k <= 10; k++) g.lineTo(x0 + k * 90, yy + Math.sin(k + i) * 6); g.stroke(); }
  const P = (a, b) => [x0 + a * W, y + b * Hh];
  land(g, [P(-0.1, -0.1), P(0.72, -0.1), P(0.74, 0.08), P(0.66, 0.2), P(0.6, 0.3), P(0.5, 0.36), P(0.38, 0.4), P(0.28, 0.38), P(0.18, 0.42), P(-0.1, 0.44)], '#d8c07a'); // China
  land(g, [P(0.18, 0.42), P(0.28, 0.38), P(0.34, 0.44), P(0.3, 0.52), P(0.36, 0.62), P(0.34, 0.72), P(0.26, 0.76), P(0.24, 0.66), P(0.26, 0.56), P(0.2, 0.5)], '#e8a86a'); // Vietnam
  land(g, [P(0.16, 0.6), P(0.25, 0.57), P(0.25, 0.68), P(0.17, 0.7)], '#c8d88a'); // Cambodia
  land(g, [P(-0.1, 0.44), P(0.18, 0.42), P(0.2, 0.5), P(0.16, 0.6), P(0.17, 0.7), P(0.1, 0.8), P(-0.1, 0.8)], '#b8d0a0'); // mainland SE Asia
  land(g, [P(0.66, 0.4), P(0.72, 0.42), P(0.74, 0.5), P(0.7, 0.56), P(0.67, 0.5)], '#9ad46a'); // Luzon
  land(g, [P(0.7, 0.6), P(0.76, 0.6), P(0.78, 0.66), P(0.72, 0.68)], '#9ad46a'); land(g, [P(0.74, 0.74), P(0.84, 0.72), P(0.86, 0.82), P(0.76, 0.86)], '#9ad46a'); // Visayas, Mindanao
  const lbl = (s, a, b, c = '#fff', px = 40) => txt(g, s, ...P(a, b), px, c, 360);
  if (mode === 'china') { lbl('CHINA', 0.3, 0.18, '#fff', 64); lbl('PILIPINAS', 0.72, 0.33, '#fff', 44); pin(g, ...P(0.58, 0.22)); pin(g, ...P(0.7, 0.5), '#2a8a3a'); arrow(g, ...P(0.58, 0.2), ...P(0.69, 0.47), ss(t * 1.4), '#e0303a'); }
  if (mode === 'asia') { const k = (i) => cl(t * 4 - i); lbl('CHINA', 0.3, 0.18, '#fff', 56); lbl('PILIPINAS', 0.72, 0.33, '#fff', 40);
    if (k(0) > 0) { g.globalAlpha = k(0); txt(g, 'BALUT', ...P(0.8, 0.58), 54, '#f2c230', 320); g.globalAlpha = 1; }
    if (k(1) > 0) { g.globalAlpha = k(1); txt(g, 'HOT VIT LON', ...P(0.44, 0.56), 44, '#f2c230', 300); txt(g, 'VIETNAM', ...P(0.44, 0.62), 30, '#fff', 300); g.globalAlpha = 1; }
    if (k(2) > 0) { g.globalAlpha = k(2); txt(g, 'PONG TIA KOON', ...P(0.2, 0.86), 40, '#f2c230', 340); txt(g, 'CAMBODIA', ...P(0.2, 0.92), 30, '#fff', 300); g.globalAlpha = 1; }
    if (k(3) > 0) { g.globalAlpha = k(3); txt(g, 'MAODAN', ...P(0.5, 0.3), 46, '#f2c230', 300); g.globalAlpha = 1; } }
  g.restore(); };

const DRAW = {
  title: (g, o, t, f) => { txt(g, o.t1, 540, o.y ?? 300, o.px ?? 118, '#f2c230', 980); if (o.t2) txt(g, o.t2, 540, (o.y ?? 300) + (o.px ?? 118) * 1.05, (o.px ?? 118) * 0.92, '#fff', 980); },
  tag: (g, o) => { g.save(); const s = fit(g, o.t, 900, o.px ?? 58); const w = g.measureText(o.t).width + 80, h = s * 1.5; const x = (o.x ?? 540) - w / 2, y = o.y - h / 2; g.fillStyle = 'rgba(0,0,0,0.3)'; rr(g, x + 8, y + 10, w, h, h / 2); g.fill(); g.fillStyle = o.col || '#e0503a'; rr(g, x, y, w, h, h / 2); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore(); txt(g, o.t, o.x ?? 540, o.y, s, o.tc || '#fff', 900, { ow: 0.14 }); },
  card: (g, o) => { const n = o.lines.length, lh = o.lh ?? 86, h = 150 + n * lh; const y = o.y ?? 160; panel(g, 90, y, 900, h, '#fff8e6', o.head, o.hc); o.lines.forEach((l, i) => txt(g, l, 540, y + 160 + i * lh, o.px ?? 62, o.cols?.[i] || '#e0503a', 820, { ow: 0.0001 })); },
  word: (g, o, t) => { const y = o.y ?? 330; panel(g, 140, y - 150, 800, 400, '#fff8e6'); txt(g, '"BALOT"', 540, y - 30, 120, '#f2c230', 700); const k = ss(t * 2 - 0.4); g.globalAlpha = k; txt(g, '= NAKABALOT', 540, y + 110, 84, '#e0503a', 700, { ow: 0.0001 }); g.globalAlpha = 1; },
  egg: (g, o, t, f) => { const y = o.y ?? 470, x = 540, r = 300; g.save(); g.fillStyle = 'rgba(0,0,0,0.28)'; eggPath(g, x + 12, y + 16, r); g.fill(); eggPath(g, x, y, r); g.fillStyle = '#fbf4e4'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.clip();
    g.fillStyle = '#f6e8c8'; g.beginPath(); g.ellipse(x, y - r * 0.82, r, r * 0.22, 0, 0, 7); g.fill();
    const k = ss(t * 1.6); g.fillStyle = '#f2b030'; g.beginPath(); g.arc(x + 40, y + 80, r * (0.42 - 0.12 * k), 0, 7); g.fill(); chick(g, x - 30, y - 10, r * 0.5 * (0.35 + 0.65 * k), null, 1); g.restore();
    if (o.lab) { txt(g, 'SABAW', x + 330, y - r * 0.78, 46, '#fff', 260); txt(g, 'SISIW', x - 330, y - 60, 46, '#fff', 260); txt(g, 'DILAW', x + 330, y + 120, 46, '#f2c230', 260); } },
  vs: (g, o, t, f) => { const y = o.y ?? 470; for (const [x, ch, lab, col] of [[300, true, 'BALUT', '#2a9a4a'], [780, false, 'PENOY', '#e0503a']]) { g.save(); const gr = g.createRadialGradient(x, y, 20, x, y, 280); gr.addColorStop(0, 'rgba(255,220,120,0.95)'); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.fillRect(x - 300, y - 300, 600, 600);
      eggPath(g, x, y, 210); g.fillStyle = '#ffd890'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.clip(); g.fillStyle = '#f2a840'; g.beginPath(); g.arc(x + 10, y + 30, 90, 0, 7); g.fill(); if (ch) chick(g, x - 10, y + 10, 120, 'rgba(90,40,20,0.85)'); g.restore();
      txt(g, lab, x, y + 270, 76, col, 440); } },
  days: (g, o, t) => { const y = o.y ?? 360; panel(g, 70, y - 170, 940, 420, '#fff8e6', 'ILANG ARAW?', '#3a7ac0'); const x0 = 140, x1 = 940, by = y + 90; g.save();
    g.fillStyle = '#e8dcc0'; rr(g, x0, by - 26, x1 - x0, 52, 26); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    const k = ss(t * 1.6), fx = x0 + (x1 - x0) * k; g.fillStyle = '#f2c230'; rr(g, x0, by - 26, Math.max(52, fx - x0), 52, 26); g.fill(); g.stroke();
    const X = (d) => x0 + (x1 - x0) * d / 21; g.fillStyle = 'rgba(224,80,58,0.85)'; rr(g, X(14), by - 26, X(21) - X(14), 52, 10); g.globalAlpha = cl(t * 3 - 1); g.fill(); g.globalAlpha = 1; g.restore();
    for (const d of [1, 7, 14, 21]) txt(g, String(d), X(d), by - 62, 46, '#1d1420', 120, { ow: 0.0001 });
    txt(g, '14 - 21 ARAW', 540, by + 82, 64, '#e0503a', 800, { ow: 0.0001 }); },
  step: (g, o, t) => { const y = o.y ?? 230; g.save(); g.fillStyle = '#e0503a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(170, y, 78, 0, 7); g.fill(); g.stroke(); g.restore(); txt(g, String(o.n), 170, y, 96, '#fff', 140);
    g.save(); g.fillStyle = 'rgba(255,248,230,0.95)'; rr(g, 270, y - 64, 740, 128, 40); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore(); txt(g, o.t, 640, y, 64, '#1d1420', 680, { ow: 0.0001 }); },
  nutri: (g, o, t) => { const y = o.y ?? 260; const it = [['188', 'CALORIES', '#e0503a'], ['14 g', 'PROTINA', '#3a7ac0'], ['+', 'CALCIUM', '#2a9a4a']];
    it.forEach(([v, l, c], i) => { const k = backE(cl(t * 3 - i * 0.5)); if (k <= 0) return; const x = 200 + i * 340; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.arc(8, 12, 150, 0, 7); g.fill(); g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.stroke();
      let vv = v; if (i === 0) vv = String(Math.round(188 * cl(t * 2.2))); if (i === 1) vv = Math.round(14 * cl(t * 2.2 - 0.3)) + ' g'; txt(g, vv, 0, -24, 92, '#fff', 250); txt(g, l, 0, 62, 40, '#fff', 250); g.restore(); }); },
  warn: (g, o, t) => { const y = o.y ?? 180; panel(g, 90, y, 900, 400, '#fff3c0', 'MATAAS SA CHOLESTEROL', '#e0a020'); txt(g, 'ISA O DALAWA LANG', 540, y + 190, 70, '#e0503a', 820, { ow: 0.0001 });
    for (let i = 0; i < 2; i++) { const k = backE(cl(t * 3 - i * 0.4)); g.save(); g.translate(440 + i * 200, y + 310); g.scale(k, k); eggPath(g, 0, 0, 62); g.fillStyle = '#fbf4e4'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.restore(); } },
  myth: (g, o, t) => { const y = o.y ?? 300; panel(g, 120, y - 140, 840, 300, '#fff8e6'); txt(g, 'PAMPALAKAS DAW?', 540, y - 50, 86, '#3a7ac0', 760, { ow: 0.0001 }); const k = backE(cl(t * 3 - 0.8), 2.4); if (k > 0) { g.save(); g.translate(540, y + 70); g.rotate(-0.12); g.scale(k, k); g.strokeStyle = '#d8202a'; g.lineWidth = 12; rr(g, -330, -60, 660, 120, 18); g.stroke(); txt(g, 'WALANG PATUNAY', 0, 0, 74, '#d8202a', 620, { ow: 0.0001 }); g.restore(); } },
  timeline: (g, o, t) => { const y = o.y ?? 300; panel(g, 90, y - 160, 900, 400, '#fff8e6', 'KAILAN DUMATING?', '#7a4ab0'); const k = ss(t * 2); txt(g, '1700s', 300, y + 60, 110, '#e0503a', 360); txt(g, '1885', 780, y + 60, 110, '#3a7ac0', 360); g.globalAlpha = k; txt(g, '?', 540, y + 50 + Math.sin(t * 20) * 8, 150, '#f2c230', 200); g.globalAlpha = 1; },
  counter: (g, o, t) => { const y = o.y ?? 260; const v = Math.round(400000 * ss(t * 1.5)); txt(g, '~' + v.toLocaleString('en-US'), 540, y, 150, '#f2c230', 960); txt(g, 'NA ITIK!', 540, y + 150, 92, '#fff', 800); for (let i = 0; i < 7; i++) { const k = cl(t * 4 - i * 0.25); if (k > 0) duckIcon(g, 180 + i * 120, y + 260 + Math.sin(t * 30 + i) * 6, 70 * backE(k)); } },
  map: (g, o, t, f) => MAP(g, o.y ?? 140, o.mode, t, f),
  cta: (g, o, t, f) => { const y = o.y ?? 280; txt(g, 'KAYA MO BANG', 540, y, 100, '#fff', 960); txt(g, 'KUMAIN NG BALUT?', 540, y + 115, 100, '#f2c230', 960); const k = ss(t * 3 - 1); g.globalAlpha = k; DRAW.tag(g, { t: 'I-COMMENT MO!', y: y + 260 + Math.sin(f * 0.25) * 8, col: '#e0503a', px: 64 }); g.globalAlpha = 1; },
};
/** draw every active overlay at frame f; pop-in 9 frames, fade-out 7 frames */
export const drawOverlays = (g, f, list) => { for (const o of list) { if (f < o.a || f > o.b) continue; const t = (f - o.a) / Math.max(1, o.b - o.a), kin = backE((f - o.a) / 9), kout = cl((o.b - f) / 7);
  g.save(); g.globalAlpha = kout; const cx = 540, cy = o.y ?? 400; const sc = o.k === 'map' || o.k === 'egg' || o.k === 'vs' ? 0.6 + 0.4 * kin : kin; g.translate(cx, cy); g.scale(sc, sc); g.translate(-cx, -cy); DRAW[o.k](g, o, t, f); g.restore(); } };
