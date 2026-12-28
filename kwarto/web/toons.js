// "Ang Kwartong Bawal Buksan" original cast, drawn on canvas. Units: feet at (0,0), y up is negative, 1 unit = 2 mm.
export const INK = '#1c0f1a';
const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ell = (x, y, rx, ry, r = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), r, 0, TAU); return p; };
const P2 = (d) => new Path2D(d);
const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
/** fill + painted shade (dark lower-right crescent, light upper-left rim) + ink */
export const shp = (g, path, fill, { lw = 8, sh = .26, rim = .22, d = 16, ink = INK, wd = 46 } = {}) => {
  g.fillStyle = fill; g.fill(path);
  g.save(); g.clip(path); g.lineJoin = 'round';
  if (sh) { g.save(); g.translate(-d, -d); g.strokeStyle = `rgba(50,8,60,${sh * .55})`; g.lineWidth = wd * 1.5; g.stroke(path); g.strokeStyle = `rgba(50,8,60,${sh})`; g.lineWidth = wd * .7; g.stroke(path); g.restore(); }
  if (rim) { g.save(); g.translate(d * .55, d * .55); g.strokeStyle = `rgba(255,236,200,${rim})`; g.lineWidth = wd * .42; g.stroke(path); g.restore(); }
  // wipe the rim where shade is (cheap: shade lower right again)
  g.restore();
  if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(path); }
};
const line = (g, d, w = 7, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(typeof d === 'string' ? P2(d) : d); };
const fil = (g, path, col) => { g.fillStyle = col; g.fill(typeof path === 'string' ? P2(path) : path); };

/** arm: shoulder -> hand with a bend; sleeve covers the first part */
export const arm = (g, x0, y0, x1, y1, { w = 34, col, bend = 40, sleeve = null, sl = .4, hand = 24, hcol = null, fingers = true, band = false, point = false } = {}) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, mx = (x0 + x1) / 2 - dy / L * bend, my = (y0 + y1) / 2 + dx / L * bend;
  const p = new Path2D(); p.moveTo(x0, y0); p.quadraticCurveTo(mx, my, x1, y1);
  line(g, p, w + 15); line(g, p, w, col);
  g.save(); g.translate(w * .16, w * .2); line(g, p, w * .4, 'rgba(50,8,60,.2)'); g.restore();
  const a = Math.atan2(y1 - my, x1 - mx);
  g.save(); g.translate(x1, y1); g.rotate(a);
  if (fingers) for (const k of [-1, 0, 1]) shp(g, ell(hand * .78, k * hand * .52, hand * .5, hand * .33), hcol || col, { lw: 6, sh: .12, rim: 0, d: 4, wd: 12 });
  shp(g, ell(0, 0, hand, hand * .92), hcol || col, { lw: 7, sh: .2, rim: .1, d: 6, wd: 18 });
  if (fingers) fil(g, ell(hand * .3, 0, hand * .62, hand * .7), hcol || col);
  g.restore();
  if (point) { g.save(); g.translate(x1, y1); shp(g, rr(-10, -hand * 2.5, 20, hand * 2.4, 10), hcol || col, { lw: 7, d: 4, wd: 9, sh: .14, rim: .1 }); fil(g, ell(0, -4, hand * .7, hand * .55), hcol || col); g.restore(); }
  if (band) { const t = .86, bx = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, by = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1; bracelet(g, bx, by, a + Math.PI / 2, w * 1.12); }
  if (sleeve) { const q = new Path2D(); q.moveTo(x0, y0); const n = 12; for (let i = 1; i <= n; i++) { const t = sl * i / n; q.lineTo((1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1); }
    fil(g, ell(x0, y0, w / 2 + 16, w / 2 + 16), INK); g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w + 32; g.stroke(q); g.strokeStyle = sleeve; g.lineWidth = w + 17; g.stroke(q); g.lineCap = 'round'; fil(g, ell(x0, y0, w / 2 + 8.5, w / 2 + 8.5), sleeve); }
};
/** wall-clock / watch face at nine o'clock */
export const watchFace = (g, r, sec = 0) => { shp(g, ell(0, 0, r, r), '#e8b84a', { lw: r * .1, d: r * .12, wd: r * .3 }); fil(g, ell(0, 0, r * .78, r * .78), '#fffaf0'); line(g, ell(0, 0, r * .78, r * .78), r * .05); if (r > 60) { g.fillStyle = INK; g.font = `900 ${r * .2}px "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; g.fillText(i, r * .6 * Math.sin(a), -r * .6 * Math.cos(a)); } } const h = 9 / 12 * TAU; line(g, `M0 0 L${r * .36 * Math.sin(h)} ${-r * .36 * Math.cos(h)}`, r * .1); line(g, `M0 0 L0 ${-r * .5}`, r * .07); if (r > 60) line(g, `M0 0 L${r * .5 * Math.sin(sec)} ${-r * .5 * Math.cos(sec)}`, r * .03, '#e0393e'); fil(g, ell(0, 0, r * .07, r * .07), INK); };
export const bracelet = (g, x, y, rot, w) => { g.save(); g.translate(x, y); g.rotate(rot); line(g, `M${-w / 2} 0 L${w / 2} 0`, w * .42); line(g, `M${-w / 2} 0 L${w / 2} 0`, w * .26, '#7a4426'); watchFace(g, w * .34); g.restore(); };

/** one eye. kind: open | wide | happy | shut | half | sad */
const eye = (g, x, y, s, o, side) => {
  const { kind = 'open', lx = 0, ly = 0, iris = '#5a2d16', lash = false, wet = 0, blink = 0 } = o;
  let hgt = kind === 'wide' ? 1.16 : kind === 'half' ? .62 : 1; hgt *= 1 - blink * .94;
  if (kind === 'happy') return line(g, `M${x - 25 * s} ${y + 7 * s} Q${x} ${y - 25 * s} ${x + 25 * s} ${y + 7 * s}`, 9 * s);
  if (kind === 'shut' || hgt < .16) { line(g, `M${x - 25 * s} ${y - 2 * s} Q${x} ${y + 17 * s} ${x + 25 * s} ${y - 2 * s}`, 9 * s); if (lash) line(g, `M${x + side * 24 * s} ${y} L${x + side * 35 * s} ${y + 7 * s}`, 6 * s); return; }
  const W = 27 * s, H = 34 * s * hgt, p = ell(x, y, W, H);
  fil(g, p, '#fffaf2'); g.save(); g.clip(p);
  const ix = x + lx * 9 * s, iy = y + ly * 10 * s, ir = (kind === 'wide' ? 17 : 22) * s;
  fil(g, ell(ix, iy, ir, ir * 1.18), INK); const gr = g.createLinearGradient(0, iy - ir, 0, iy + ir * 1.2); gr.addColorStop(0, '#1d0c08'); gr.addColorStop(.55, iris); gr.addColorStop(1, '#c77a3a'); fil(g, ell(ix, iy, ir * .86, ir * 1.03), gr);
  fil(g, ell(ix, iy, ir * .44, ir * .55), '#140806');
  g.fillStyle = 'rgba(60,20,60,.22)'; g.fillRect(x - W, y - H, 2 * W, H * .42);
  if (wet) { const b = y + H * (1 - .42 * wet); g.fillStyle = 'rgba(150,215,255,.8)'; g.beginPath(); g.moveTo(x - W, b); g.quadraticCurveTo(x, b + 7 * s, x + W, b); g.lineTo(x + W, y + H); g.lineTo(x - W, y + H); g.fill(); line(g, `M${x - W * .8} ${b + 2 * s} Q${x} ${b + 8 * s} ${x + W * .8} ${b + 2 * s}`, 3 * s, '#fff'); }
  fil(g, ell(ix + 8 * s, iy - 10 * s, 7.5 * s, 9 * s), '#fff'); fil(g, ell(ix - 8 * s, iy + 9 * s, 3.8 * s, 4.5 * s), 'rgba(255,255,255,.9)');
  g.restore();
  line(g, p, 5 * s); line(g, `M${x - W} ${y - H * .28} Q${x} ${y - H * 1.42} ${x + W} ${y - H * .28}`, 9 * s);
  if (lash) for (const k of [0, 1]) line(g, `M${x + side * W * (.96 - k * .22)} ${y - H * (.42 + k * .3)} l${side * 13 * s} ${(-9 - k * 6) * s}`, 6 * s);
};
/** mouth: m 0..1 open, mood -1..1 */
const mouth = (g, x, y, s, m, mood, { lip = null, teeth = true, wob = 0 } = {}) => {
  if (m > .1) {
    const w = (22 + 12 * Math.max(0, mood) + 7 * m) * s, h = (9 + 30 * m) * s, u = mood * 9 * s;
    const p = P2(`M${x - w} ${y - u * .8} Q${x} ${y - h * .3 + u * .9} ${x + w} ${y - u * .8} Q${x + w * .85} ${y + h * 1.25} ${x} ${y + h * 1.3} Q${x - w * .85} ${y + h * 1.25} ${x - w} ${y - u * .8} Z`);
    fil(g, p, '#5d1322'); g.save(); g.clip(p); if (teeth) { g.fillStyle = '#fff8ee'; g.fillRect(x - w * .8, y - h, w * 1.6, h * 1.12 + u * .3); } fil(g, ell(x, y + h * 1.25, w * .62, h * .52), '#ef6f7c'); g.restore(); line(g, p, (lip ? 11 : 7) * s, lip || INK); if (lip) line(g, p, 2.5 * s, INK);
  } else { const w = (24 + 5 * Math.abs(mood)) * s, u = mood * 17 * s; const d = wob ? `M${x - w} ${y - u * .6} q${w * .33} ${(u - 6 * s)} ${w * .66} ${u * .8} t${w * .66} ${-u * .2} t${w * .66} ${-u * .6}` : `M${x - w} ${y - u * .55} Q${x} ${y + u} ${x + w} ${y - u * .55}`; if (lip) line(g, d, 14 * s, lip); line(g, d, 7 * s); }
};
const brow = (g, x, y, s, ang, col, side, w = 9) => { g.save(); g.translate(x, y); g.rotate(-side * ang); line(g, `M${-25 * s} ${5 * s} Q0 ${-9 * s} ${25 * s} ${4 * s}`, w * s, col); g.restore(); };
/** face features on a head centred (cx,cy). o: turn -1..1, pitch -1..1 (up = -1) */
export const face = (g, cx, cy, s, o) => {
  const { turn = 0, pitch = 0, m = 0, mood = .5, ang = 0, by = 0, blush = .5, sep = 54, tear = null, eyeS = 1, browCol = '#24110f', wob = 0, lip, nose = 'u', bw = 9 } = o;
  const X = cx + turn * 42 * s, Y = cy + 12 * s + pitch * 24 * s, nar = (side) => 1 - .22 * Math.max(0, turn * side);
  for (const k of [-1, 1]) { g.globalAlpha = blush; fil(g, ell(X + k * 78 * s * nar(k), Y + 47 * s, 25 * s * nar(k), 15 * s), '#ff5f52'); g.globalAlpha = 1; }
  for (const k of [-1, 1]) { g.save(); const ex = X + k * sep * s * nar(k); g.translate(ex, 0); g.scale(nar(k), 1); g.translate(-ex, 0); eye(g, ex, Y, s * eyeS, o, k); g.restore(); brow(g, ex, Y - 53 * s * eyeS - by * 12 * s, s, ang, browCol, k, bw); }
  const nx = X + turn * 12 * s, ny = Y + 30 * s;
  if (nose === 'u') line(g, `M${nx - 8 * s} ${ny} Q${nx} ${ny + 9 * s} ${nx + 9 * s} ${ny - 1 * s}`, 6 * s, 'rgba(70,20,20,.85)'); else line(g, `M${nx - 4 * s} ${ny - 24 * s} Q${nx + 24 * s} ${ny + 4 * s} ${nx - 9 * s} ${ny + 6 * s}`, 7 * s, 'rgba(70,20,20,.85)');
  mouth(g, X + turn * 8 * s, Y + 62 * s, s, m, mood, { lip, wob });
  if (tear) for (const [k, t] of tear) if (t > 0 && t < 1) { const tx = X + k * (sep + 12) * s, ty = Y + (30 + 88 * t) * s, z = s * Math.min(1, t * 5); line(g, `M${tx} ${Y + 32 * s} Q${tx + k * 6 * s} ${(Y + 32 * s + ty) / 2} ${tx} ${ty}`, 7 * s, 'rgba(170,225,255,.65)'); shp(g, P2(`M${tx} ${ty - 17 * z} Q${tx + 13 * z} ${ty + 3 * z} ${tx} ${ty + 13 * z} Q${tx - 13 * z} ${ty + 3 * z} ${tx} ${ty - 17 * z}Z`), '#a9e2ff', { lw: 4 * s, sh: 0, rim: 0 }); }
};
const leg = (g, x, y0, y1, w, col, shoe, sx = 0) => { line(g, `M${x} ${y0} L${x} ${y1}`, w + 14); line(g, `M${x} ${y0} L${x} ${y1}`, w, col); shp(g, P2(`M${x - w * .75 + sx} ${y1 + 16} Q${x - w * .8 + sx} ${y1 - 20} ${x + sx} ${y1 - 18} Q${x + w * .95 + sx} ${y1 - 18} ${x + w + sx} ${y1 + 16} Z`), shoe, { lw: 7, d: 6, wd: 14 }); };
const flowerG = (g, x, y, r, c1, c2) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .3; shp(g, ell(x + r * .62 * Math.cos(a), y + r * .62 * Math.sin(a), r * .5, r * .5), c1, { lw: 4, d: 3, wd: 8, sh: .15, rim: 0 }); } fil(g, ell(x, y, r * .38, r * .38), c2); };


// ---------------- MIRA, ALING CORA, the baby ----------------
const SK = '#d09468', SN = '#c08355';
const wrinkles = (g, t) => { const c = 'rgba(80,30,30,.42)', X = t * 38; for (const k of [-1, 1]) { line(g, `M${X + k * 92} -4 l${k * 15} -7 M${X + k * 93} 8 l${k * 16} 1`, 4, c); line(g, `M${X + k * 40} 48 q${k * 13} 15 ${k * 7} 33`, 4, c); } };
const mole = () => {};
const HEAD = 'M-114 -20 C-116 -92 -70 -120 0 -120 C70 -120 116 -92 114 -20 C113 56 70 112 0 116 C-70 112 -113 56 -114 -20Z';
/** common woman body: opts choose the outfit. sit lowers the hips onto a chair */
const woman = (g, o, c) => {
  const { f = {}, tilt = 0, armL, armR, lean = 0, hx = 0, hy = 0, held, heldF, squash = 0, sit = 0 } = o, t = f.turn || 0;
  g.save(); g.scale(1 + squash * .5, 1 - squash); const y0 = sit ? -190 : -300;
  for (const k of [-1, 1]) { const x = k * 40; if (c.pants) { line(g, `M${x} ${y0} L${x} -20`, 74); line(g, `M${x} ${y0} L${x} -20`, 60, c.pants); } else { line(g, `M${x} ${y0} L${x} -20`, 50); line(g, `M${x} ${y0} L${x} -20`, 36, c.skin); } shp(g, P2(`M${x - 32} 0 Q${x - 34} -34 ${x} -34 Q${x + 38} -33 ${x + 40} 0Z`), c.shoe, { lw: 7, d: 6, wd: 14 }); }
  g.save(); g.translate(0, sit ? 60 : 0); g.rotate(lean * Math.PI / 180);
  const A = (a, sx) => a && arm(g, sx, -498, a.x, a.y, { col: c.skin, w: 35, bend: a.bend ?? sx * .45, sleeve: c.sleeve, sl: c.sl, hand: 25, fingers: a.fingers !== false });
  if (c.back) c.back(g, t); if (armL && armL.back) A(armL, -90); if (armR && armR.back) A(armR, 90);
  const b = P2(c.dress ? (sit ? 'M-92 -532 Q0 -570 92 -532 Q106 -430 92 -376 Q126 -320 128 -236 Q0 -204 -128 -236 Q-126 -320 -92 -376 Q-106 -430 -92 -532Z' : 'M-92 -532 Q0 -570 92 -532 Q104 -430 92 -376 Q120 -270 134 -130 Q0 -100 -134 -130 Q-120 -270 -92 -376 Q-104 -430 -92 -532Z') : 'M-96 -534 Q0 -574 96 -534 L102 -272 Q0 -246 -102 -272Z');
  shp(g, b, c.top, { d: 18, wd: 50 }); if (c.print) { g.save(); g.clip(b); c.print(g); g.restore(); line(g, b, 8); }
  shp(g, rr(-27, -586, 54, 46, 14), c.skin, { d: 6, wd: 14 }); if (c.collar) c.collar(g);
  g.save(); g.translate(hx, -674 + hy); g.rotate(tilt * Math.PI / 180); c.hairBack(g, t);
  for (const k of [-1, 1]) if (t * k < .75) { shp(g, ell(k * 114 - t * 26, 18, 18, 24), c.skin, { lw: 7, d: 5, wd: 10 }); if (c.ear) fil(g, ell(k * 116 - t * 26, 45, 7, 7), c.ear); }
  const head = P2(HEAD); shp(g, head, c.skin, { d: 18, wd: 50 }); face(g, 0, 0, .95, { lash: true, lip: c.lip, browCol: c.brow, eyeS: c.eyeS || 1, blush: .45, ...f }); if (c.mole) mole(g, t, f.pitch); if (c.old) wrinkles(g, t);
  g.save(); g.clip(head); c.fringe(g, t * 26); g.restore(); line(g, head, 8); if (c.hairTop) c.hairTop(g, t); g.restore();
  if (held) held(g); if (armL && !armL.back) A(armL, -90); if (armR && !armR.back) A(armR, 90); if (heldF) heldF(g);
  g.restore(); g.restore();
};
const FR = (h, col, hi, l) => (g, s) => { const d = h(s); fil(g, d, col); line(g, d, 7); line(g, l || 'M-84 -74 Q-52 -98 -18 -104', 8, hi); };

/** Mira (26): long loose hair, pink headband, lilac nightgown, pink slippers. bump: pregnant; band: bandage */
export const drawMira = (g, o = {}) => { const H = '#2a1a2c'; woman(g, o, { skin: SK, dress: 1, shoe: o.bare ? SK : '#ff7fa8', top: '#b9a0ea', sleeve: '#b9a0ea', sl: .42, lip: '#cf4450', brow: H,
  print: (g) => { for (let i = 0; i < 30; i++) fil(g, ell(((i * 97) % 270) - 135, -530 + ((i * 71) % 410), 6, 6), '#e6daff'); if (o.bump) { shp(g, ell(6, -330, 92, 88), '#b9a0ea', { d: 12, wd: 34 }); } }, collar: (g) => shp(g, P2('M-50 -552 Q0 -500 50 -552 L64 -532 Q0 -464 -64 -532Z'), '#fff6f0', { lw: 6, d: 4, wd: 10 }),
  back: (g) => { g.save(); g.translate(o.hx || 0, -674 + (o.hy || 0)); g.rotate((o.tilt || 0) * .6 * Math.PI / 180); shp(g, P2('M-126 -10 Q-162 110 -150 250 Q-112 282 -76 262 L76 262 Q112 282 150 250 Q162 110 126 -10Z'), H, { rim: .16 }); g.restore(); },
  hairBack: (g, t) => shp(g, P2('M-128 -10 C-138 -116 -76 -146 0 -146 C76 -146 138 -116 128 -10 Q134 50 118 74 L-118 74 Q-134 50 -128 -10Z'), H, { rim: .14 }),
  fringe: FR((s) => `M-140 40 Q-108 0 -102 -34 Q${-30 + s} -50 ${22 + s} -104 Q${50 + s} -52 104 -36 Q110 0 140 40 L140 -150 L-140 -150Z`, H, '#6a4466'),
  hairTop: (g, t) => { const p = 'M-119 -62 Q-70 -139 0 -139 Q70 -139 119 -62'; line(g, p, 25); line(g, p, 12, '#ff8fb0'); if (o.band) { const q = P2('M-112 -78 Q0 -112 112 -78 L114 -46 Q0 -80 -114 -46Z'); shp(g, q, '#fff', { lw: 6, d: 4, wd: 10 }); fil(g, ell(48, -78, 13, 9), '#e88'); } } }); };
/** Aling Cora, the mother-in-law: high bun with a grey streak, round glasses, maroon duster, apron, ring of keys */
export const drawCora = (g, o = {}) => { const H = '#4a3440', D = '#9c2f4a'; woman(g, o, { skin: SN, dress: 1, shoe: '#4a3440', top: D, sleeve: D, sl: .5, lip: '#a83a44', brow: '#4a3440', old: 1, eyeS: .92, ear: '#ffd23f',
  print: (g) => { const p = P2('M-62 -470 L62 -470 L84 -130 L-84 -130Z'); fil(g, p, '#f3e3cc'); line(g, p, 7); shp(g, rr(-42, -300, 84, 66, 12), '#f3e3cc', { lw: 6, d: 5, wd: 12 }); }, collar: (g) => shp(g, P2('M-44 -552 L0 -500 L44 -552 L62 -526 L0 -462 L-62 -526Z'), '#f3e3cc', { lw: 6, d: 4, wd: 10 }),
  hairBack: (g, t) => { shp(g, ell(-t * 34, -150, 56, 48), H, { d: 8, wd: 20 }); line(g, `M${-t * 34 - 30} -164 q30 -26 60 0`, 6, '#8a7380'); shp(g, P2('M-122 -10 C-132 -112 -74 -138 0 -138 C74 -138 132 -112 122 -10 Q122 34 104 50 L-104 50 Q-122 34 -122 -10Z'), H, { rim: .12 }); },
  fringe: (g, s) => { FR((s) => `M-140 24 Q-110 -18 -102 -50 Q-52 -70 ${s} -112 Q52 -70 102 -50 Q110 -18 140 24 L140 -150 L-140 -150Z`, H, '#8a7380')(g, s); line(g, `M${s + 20} -112 Q70 -84 108 -52`, 13, '#d8d2dc'); },
  hairTop: (g, t) => { const f = o.f || {}, X = t * 40, Y = 11 + (f.pitch || 0) * 23; for (const k of [-1, 1]) { const n = 1 - .22 * Math.max(0, t * k), p = ell(X + k * 51 * n, Y, 41 * n, 42); fil(g, p, 'rgba(220,240,255,.13)'); line(g, p, 12); line(g, p, 5, '#ffd23f'); } line(g, `M${X - 10} ${Y - 3} Q${X} ${Y - 12} ${X + 10} ${Y - 3}`, 9); } }); if (o.keys !== 0) { g.save(); g.translate(-98, o.sit ? -250 : -330); drawKeys(g, .6); g.restore(); } };
/** the baby, wrapped in a yellow blanket. origin = middle of the bundle */
export const drawBaby = (g, o = {}) => { const { f = {}, r = 0 } = o; g.save(); g.rotate(r); shp(g, P2('M-78 -10 Q-92 120 -34 176 Q0 196 34 176 Q92 120 78 -10Z'), '#ffd86a', { d: 12, wd: 32 }); line(g, 'M-72 30 Q0 96 58 150', 6, 'rgba(150,80,20,.45)'); shp(g, ell(0, -50, 96, 90), '#ffe59a', { d: 10, wd: 24 }); const h = ell(0, -44, 74, 69); shp(g, h, SK, { d: 9, wd: 24 }); line(g, 'M-8 -106 q14 -20 24 2 q-6 12 -14 4', 7, '#2a1a2c'); face(g, 0, -48, .62, { eyeS: 1.05, blush: .75, browCol: '#6a4438', bw: 6, ...f }); g.restore(); };
// ---------------- props ----------------
export const drawKeys = (g, s = 1) => { g.save(); g.scale(s, s); line(g, ell(0, 0, 34, 34), 20); line(g, ell(0, 0, 34, 34), 9, '#e8b84a'); for (const [r, c, L] of [[-.5, '#e8b84a', 92], [.42, '#c9cede', 84], [0, '#ffd23f', 116]]) { g.save(); g.rotate(r); g.translate(0, 34); const d = `M0 10 L0 ${L} M0 ${L - 6} l24 0 M0 ${L - 26} l19 0`; line(g, d, 24); line(g, d, 11, c); shp(g, ell(0, 16, 21, 21), c, { lw: 7, d: 4, wd: 10 }); fil(g, ell(0, 14, 7, 7), INK); g.restore(); } g.restore(); };
export const drawLock = (g, open = 0) => { g.save(); g.translate(open ? 34 : 0, open ? -12 : 0); g.rotate(open * .5); const d = 'M-38 -40 L-38 -84 Q-38 -128 0 -128 Q38 -128 38 -84 L38 -40'; line(g, d, 32); line(g, d, 17, '#c9cede'); g.restore(); shp(g, rr(-66, -52, 132, 112, 18), '#e8b84a', { d: 10, wd: 28 }); fil(g, ell(0, -8, 15, 15), INK); fil(g, P2('M-8 -4 L8 -4 L13 34 L-13 34Z'), INK); };
export const drawBottle = (g, s = 1) => { g.save(); g.scale(s, s); shp(g, P2('M-16 -128 Q-18 -164 0 -166 Q18 -164 16 -128Z'), '#ffb07a', { lw: 6, d: 4, wd: 9 }); shp(g, rr(-42, -132, 84, 30, 9), '#5fb8d8', { lw: 7, d: 5, wd: 10 }); const p = rr(-50, -104, 100, 176, 26); fil(g, p, '#e9f6ff'); g.save(); g.clip(p); fil(g, rr(-60, -52, 120, 140, 1), '#fffaf0'); g.fillStyle = 'rgba(50,8,60,.14)'; g.fillRect(22, -110, 40, 200); g.restore(); line(g, p, 8); for (let i = 0; i < 4; i++) line(g, `M-44 ${-46 + i * 28} l24 0`, 5, '#5fb8d8'); g.restore(); };
export const drawSlippers = (g) => { for (const [x, r] of [[-70, -.16], [70, .2]]) { g.save(); g.translate(x, 0); g.rotate(r); shp(g, ell(0, 0, 50, 98), '#ffb3cb', { d: 9, wd: 24 }); shp(g, P2('M-52 -10 Q-58 -92 0 -100 Q58 -92 52 -10 Q0 -34 -52 -10Z'), '#ff7fa8', { d: 8, wd: 20 }); flowerG(g, 0, -56, 17, '#fff', '#ffd23f'); g.restore(); } };
export const drawPillow = (g, w = 1) => { shp(g, P2('M-190 -96 Q0 -128 190 -96 Q212 0 190 96 Q0 128 -190 96 Q-212 0 -190 -96Z'), '#fff4f8', { d: 18, wd: 56 }); for (const [x, y, a, b] of [[-46, -14, 60, 40], [52, 18, 50, 34], [8, 46, 26, 18]]) { fil(g, ell(x, y, a * w, b * w), 'rgba(120,170,215,.6)'); line(g, ell(x, y, a * w, b * w), 4, 'rgba(90,140,195,.6)'); } line(g, 'M-176 -84 Q-150 -60 -148 -34 M176 84 Q150 60 148 34', 6, 'rgba(90,60,100,.4)'); };
export const drawRing = (g, s = 1) => { g.save(); g.scale(s, s); line(g, ell(0, 0, 34, 34), 24); line(g, ell(0, 0, 34, 34), 12, '#ffd23f'); shp(g, P2('M-22 -52 L-12 -68 L12 -68 L22 -52 L0 -28Z'), '#bfefff', { lw: 6, d: 4, wd: 8 }); g.restore(); };
export const drawOnesie = (g, c = '#ffd86a') => { shp(g, P2('M-34 -70 Q0 -48 34 -70 L88 -34 L66 6 L46 -4 L46 58 Q26 84 12 58 L-12 58 Q-26 84 -46 58 L-46 -4 L-66 6 L-88 -34Z'), c, { lw: 7, d: 8, wd: 20 }); flowerG(g, 0, 6, 15, '#fff', '#ff8fa3'); };
export const drawBasin = (g) => { for (const [x, c] of [[-60, '#ffd86a'], [0, '#7fc4d8'], [58, '#ff8fa3']]) shp(g, ell(x, -88, 48, 34), c, { lw: 7, d: 6, wd: 14 }); shp(g, P2('M-146 -86 L146 -86 L112 0 L-112 0Z'), '#3f9ad0', { d: 12, wd: 30 }); line(g, 'M-150 -86 L150 -86', 24); line(g, 'M-150 -86 L150 -86', 11, '#7fc4ec'); };
export const drawHusband = (g) => { shp(g, rr(-116, -146, 232, 292, 10), '#a8683a', { d: 9, wd: 22 }); const w = rr(-92, -122, 184, 244, 4); fil(g, w, '#9fdcf0'); g.save(); g.clip(w); fil(g, rr(-100, 40, 200, 100, 1), '#3f8ac0'); shp(g, P2('M-96 30 L96 30 L74 84 L-74 84Z'), '#e0585a', { lw: 6 }); shp(g, P2('M-62 124 Q-58 44 0 44 Q58 44 62 124Z'), '#fff', { lw: 7 }); shp(g, ell(0, -10, 58, 60), SN, { lw: 7, d: 8, wd: 20 }); face(g, 0, -14, .5, { mood: .9, kind: 'happy', browCol: INK }); shp(g, P2('M-60 -30 Q-60 -82 0 -84 Q60 -82 60 -30 Q0 -52 -60 -30Z'), '#fff', { lw: 7, d: 6, wd: 14 }); line(g, 'M-58 -34 Q0 -56 58 -34', 9, '#2f5a9a'); g.restore(); line(g, w, 6); };
export const drawIncub = (g, o = {}) => { shp(g, rr(-190, 60, 380, 190, 14), '#dfeaf2', { d: 12, wd: 34 }); shp(g, rr(-150, 100, 120, 56, 8), '#2f4a5a', { lw: 6 }); line(g, 'M-140 130 l26 0 l10 -18 l14 32 l10 -14 l34 0', 6, '#6df0a0'); for (const k of [0, 1, 2]) fil(g, ell(40 + k * 42, 128, 13, 13), ['#ff8fa3', '#ffd23f', '#6dc88a'][k]); fil(g, rr(-176, -20, 352, 84, 8), '#fffaf0'); g.save(); g.translate(20, 4); g.rotate(1.35); g.scale(.72, .72); drawBaby(g, o); g.restore(); const p = P2('M-184 64 L-184 -70 Q-180 -136 -110 -136 L110 -136 Q180 -136 184 -70 L184 64Z'); fil(g, p, 'rgba(200,235,250,.24)'); line(g, p, 9); line(g, 'M-150 -60 Q-146 -106 -100 -108', 9, 'rgba(255,255,255,.85)'); };
