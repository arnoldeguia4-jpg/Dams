// "Alas-Singko" original cast, drawn on canvas. Units: feet at (0,0), y up is negative, 1 unit = 2 mm.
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
/** Tomas's gold wristwatch, stopped at five o'clock */
export const watchFace = (g, r, sec = 0) => { shp(g, ell(0, 0, r, r), '#e8b84a', { lw: r * .1, d: r * .12, wd: r * .3 }); fil(g, ell(0, 0, r * .78, r * .78), '#fffaf0'); line(g, ell(0, 0, r * .78, r * .78), r * .05); if (r > 60) { g.fillStyle = INK; g.font = `900 ${r * .2}px "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; g.fillText(i, r * .6 * Math.sin(a), -r * .6 * Math.cos(a)); } } const h = 5 / 12 * TAU; line(g, `M0 0 L${r * .36 * Math.sin(h)} ${-r * .36 * Math.cos(h)}`, r * .1); line(g, `M0 0 L0 ${-r * .5}`, r * .07); if (r > 60) line(g, `M0 0 L${r * .5 * Math.sin(sec)} ${-r * .5 * Math.cos(sec)}`, r * .03, '#e0393e'); fil(g, ell(0, 0, r * .07, r * .07), INK); };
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


// ---------------- LIGAYA & TOMAS, young and old ----------------
const SW = '#d09468', SM = '#b9774c';
const wrinkles = (g, t, w = 1) => { const c = 'rgba(80,30,30,.5)', X = t * 38; for (const k of [-1, 1]) { line(g, `M${X + k * 92} -4 l${k * 15} -7 M${X + k * 93} 8 l${k * 16} 1`, 4 * w, c); line(g, `M${X + k * 40} 48 q${k * 13} 15 ${k * 7} 33`, 5 * w, c); line(g, `M${X + k * 38} 36 q${k * 16} 8 ${k * 30} -1`, 4 * w, c); } line(g, `M${X - 34} -70 q34 -8 68 0`, 4 * w, c); };
/** Ligaya: o.old 0|1, o.wed */
export const drawLigaya = (g, o = {}) => {
  const { old = 0, wed = 0, f = {}, tilt = 0, armL, armR, lean = 0, hx = 0, hy = 0, held, heldF, squash = 0, watch = 1, sit = 0, shawl = old } = o, t = f.turn || 0;
  const H = old ? '#eceaf2' : '#2a1720', HH = old ? '#ffffff' : '#6b3f52', DR = wed ? '#fffaf2' : old ? '#d9776c' : '#e8584f', D2 = wed ? '#f3e3c4' : '#fff0dc';
  g.save(); g.scale(1 + squash * .5, 1 - squash);
  if (sit) { for (const k of [-1, 1]) { line(g, `M${k * 40} -190 L${k * 40} -20`, 50); line(g, `M${k * 40} -190 L${k * 40} -20`, 36, SW); shp(g, P2(`M${k * 40 - 27} 0 Q${k * 40 - 28} -34 ${k * 40} -34 Q${k * 40 + 34} -32 ${k * 40 + 36} 0Z`), old ? '#5a4a6a' : '#7a2f3a', { lw: 7, d: 6, wd: 14 }); } }
  else { leg(g, -38, -200, -16, 34, SW, old ? '#5a4a6a' : '#7a2f3a'); leg(g, 38, -200, -16, 34, SW, old ? '#5a4a6a' : '#7a2f3a'); }
  g.save(); g.translate(0, sit ? 60 : 0); g.rotate(lean * Math.PI / 180);
  const SL = shawl ? '#9a8cc8' : DR, A = (a, sx, w) => a && arm(g, sx, -496, a.x, a.y, { col: SW, w: 34, bend: a.bend ?? sx * .45, sleeve: SL, sl: shawl ? .72 : .3, hand: 24, fingers: a.fingers !== false, band: w && watch, point: a.point });
  if (!old) { const bk = P2(`M-116 -720 Q-158 -560 -128 -470 Q-60 -440 0 -450 Q60 -440 128 -470 Q158 -560 116 -720Z`); shp(g, bk, H, { rim: .1 }); }
  if (armL && armL.back) A(armL, -86, 1); if (armR && armR.back) A(armR, 86, 0);
  const b = sit ? P2('M-88 -530 Q0 -566 88 -530 Q104 -430 82 -376 Q126 -330 132 -240 Q0 -206 -132 -240 Q-126 -330 -82 -376 Q-104 -430 -88 -530Z') : P2('M-88 -530 Q0 -566 88 -530 Q102 -430 78 -376 Q126 -270 150 -150 Q0 -114 -150 -150 Q-126 -270 -78 -376 Q-102 -430 -88 -530Z');
  shp(g, b, DR, { d: 18, wd: 50 }); g.save(); g.clip(b); if (!wed) for (let i = 0; i < 20; i++) fil(g, ell(((i * 89) % 280) - 140, -350 + ((i * 61) % 220), 7, 7), D2); line(g, sit ? 'M-140 -250 Q0 -214 140 -250' : 'M-154 -160 Q0 -124 154 -160', 14, D2); g.restore(); line(g, b, 8);
  shp(g, P2('M-82 -388 Q0 -364 82 -388 L84 -364 Q0 -338 -84 -364Z'), wed ? '#f3e3c4' : '#fff0dc', { lw: 6, d: 4, wd: 10 });
  if (shawl) for (const k of [-1, 1]) shp(g, P2(`M${k * 18} -548 Q${k * 70} -566 ${k * 100} -526 Q${k * 116} -430 ${k * 92} -330 Q${k * 62} -322 ${k * 48} -334 Q${k * 58} -450 ${k * 18} -548Z`), '#9a8cc8', { d: 10, wd: 26 });
  shp(g, P2('M-46 -550 Q0 -496 46 -550 L62 -528 Q0 -466 -62 -528Z'), D2, { lw: 6, d: 4, wd: 10 }); shp(g, rr(-27, -584, 54, 46, 14), SW, { d: 6, wd: 14 });
  g.save(); g.translate(hx, -672 + hy); g.rotate(tilt * Math.PI / 180);
  if (wed) { shp(g, P2('M-120 -60 Q-190 120 -160 250 L160 250 Q190 120 120 -60 Q0 -180 -120 -60Z'), 'rgba(255,255,255,.75)', { lw: 6, sh: .06 }); }
  if (old) shp(g, ell(-t * 40, -128, 50, 44), H, { d: 8, wd: 20 });
  shp(g, P2('M-124 -10 C-134 -112 -74 -140 0 -140 C74 -140 134 -112 124 -10 Q130 52 96 78 L-96 78 Q-130 52 -124 -10Z'), H, { rim: .12 });
  for (const k of [-1, 1]) if (t * k < .75) { shp(g, ell(k * 114 - t * 26, 18, 18, 24), SW, { lw: 7, d: 5, wd: 10 }); fil(g, ell(k * 116 - t * 26, 44, 6.5, 6.5), '#fff'); }
  const head = P2('M-114 -20 C-116 -92 -70 -120 0 -120 C70 -120 116 -92 114 -20 C113 56 70 112 0 116 C-70 112 -113 56 -114 -20Z'); shp(g, head, SW, { d: 18, wd: 50 });
  face(g, 0, 0, .95, { lash: true, lip: old ? '#c0605e' : '#d23f4c', browCol: old ? '#b9b3c2' : '#2a1720', blush: old ? .35 : .5, eyeS: old ? .88 : 1, bw: 9, ...f }); if (old) wrinkles(g, t);
  g.save(); g.clip(head); const s = t * 26, h = old ? `M-140 20 Q-108 -20 -98 -50 Q-50 -66 ${-8 + s} -108 Q${50 + s} -66 98 -50 Q108 -20 140 20 L140 -150 L-140 -150Z` : `M-140 30 Q-112 -6 -100 -40 Q-30 -44 ${36 + s} -104 Q${66 + s} -60 104 -38 Q112 -6 140 30 L140 -150 L-140 -150Z`; fil(g, h, H); line(g, h, 7); line(g, 'M-84 -74 Q-52 -98 -18 -104', 8, old ? '#c9c4d6' : HH); g.restore(); line(g, head, 8);
  g.save(); g.translate(92 - t * 30, -92); g.rotate(.4); for (const k of [-1, 1]) shp(g, P2(`M0 0 Q${k * 26} -34 ${k * 52} -22 Q${k * 58} 6 ${k * 48} 24 Q${k * 22} 26 0 0Z`), wed ? '#fff' : '#ffffff', { lw: 6, d: 5, wd: 12 }); shp(g, ell(0, 0, 13, 14), wed ? '#ffd23f' : '#ffd23f', { lw: 6, d: 3, wd: 6 }); g.restore();
  g.restore(); if (held) held(g);
  if (armL && !armL.back) A(armL, -86, 1); if (armR && !armR.back) A(armR, 86, 0); if (heldF) heldF(g);
  g.restore(); g.restore();
};
/** Tomas: the brown vest and red neckerchief are the same at 24 and at 74 (clue) */
export const drawTomas = (g, o = {}) => {
  const { old = 0, wed = 0, f = {}, tilt = 0, armL, armR, lean = 0, hx = 0, hy = 0, held, heldF, squash = 0, watch = 0, sit = 0, cap = old } = o, t = f.turn || 0;
  const H = old ? '#eceaf2' : '#20131a', SH = wed ? '#fffaf2' : old ? '#efe6d2' : '#ffffff', VE = wed ? '#fffaf2' : old ? '#7a5238' : '#4f7f5a', PT = old ? '#5a5f6e' : '#3f4f86';
  g.save(); g.scale(1 + squash * .5, 1 - squash);
  for (const k of [-1, 1]) { const y0 = sit ? -200 : -300; line(g, `M${k * 44} ${y0} L${k * 46} -20`, 80); line(g, `M${k * 44} ${y0} L${k * 46} -20`, 66, PT); shp(g, P2(`M${k * 46 - 44} 0 Q${k * 46 - 48} -36 ${k * 46} -36 Q${k * 46 + 50} -36 ${k * 46 + 48} 0Z`), '#5a3a2a'); }
  g.save(); g.translate(0, sit ? 76 : 0); g.rotate(lean * Math.PI / 180);
  const A = (a, sx, w) => a && arm(g, sx, -520, a.x, a.y, { col: SM, w: 42, bend: a.bend ?? sx * .4, sleeve: SH, sl: .55, hand: 28, band: w && watch, fingers: a.fingers !== false });
  if (armL && armL.back) A(armL, -104, 1); if (armR && armR.back) A(armR, 104, 0);
  const b = P2('M-114 -556 Q0 -600 114 -556 L106 -282 Q0 -258 -106 -282Z'); shp(g, b, SH, { d: 18, wd: 48 });
  if (!wed) { for (const k of [-1, 1]) shp(g, P2(`M${k * 26} -574 Q${k * 80} -580 ${k * 114} -554 L${k * 106} -282 Q${k * 60} -268 ${k * 12} -266 L${k * 14} -470Z`), VE, { d: 12, wd: 32 }); for (const y of [-420, -360, -310]) fil(g, ell(-20, y, 6, 6), INK); shp(g, P2('M-56 -580 Q0 -520 56 -580 L44 -548 Q14 -528 10 -520 L22 -468 L0 -482 L-22 -468 L-10 -520 Q-14 -528 -44 -548Z'), '#d8303a', { lw: 6, d: 5, wd: 12 }); }
  else { line(g, 'M0 -560 L0 -276', 5, 'rgba(120,90,60,.5)'); for (const k of [-1, 1]) line(g, `M${k * 26} -540 L${k * 26} -290`, 4, 'rgba(150,120,80,.5)'); }
  g.save(); g.translate(hx, -696 + hy); g.rotate(tilt * Math.PI / 180);
  for (const k of [-1, 1]) if (t * k < .75) shp(g, ell(k * 120 - t * 28, 14, 20, 27), SM, { lw: 7, d: 5, wd: 12 });
  const head = P2('M-120 -30 C-122 -98 -74 -124 0 -124 C74 -124 122 -98 120 -30 C122 50 88 116 0 120 C-88 116 -122 50 -120 -30Z'); shp(g, head, SM, { d: 18, wd: 54 });
  face(g, 0, 0, 1, { browCol: old ? '#e4e0ea' : '#20131a', blush: .32, bw: old ? 14 : 13, eyeS: old ? .88 : .95, nose: 'n', ...f }); if (old) wrinkles(g, t);
  if (old && !(f.m > .1)) { const X = t * 50; } if (old) { const X = t * 50, Y = 12 + (f.pitch || 0) * 24 + 47; shp(g, P2(`M${X} ${Y - 6} Q${X - 30} ${Y - 16} ${X - 50} ${Y + 10} Q${X - 24} ${Y + 10} ${X} ${Y + 5} Q${X + 24} ${Y + 10} ${X + 50} ${Y + 10} Q${X + 30} ${Y - 16} ${X} ${Y - 6}Z`), H, { lw: 5, d: 3, wd: 8 }); }
  const s = t * 26; g.save(); g.clip(head); const h = old ? 'M-140 34 Q-112 10 -112 -34 Q-90 -64 -60 -78 L60 -78 Q90 -64 112 -34 Q112 10 140 34 L140 -150 L-140 -150Z' : `M-140 6 L-112 -4 L-108 -46 Q-60 -44 ${-24 + s} -72 Q${40 + s} -46 106 -52 L112 -4 L140 6 L140 -150 L-140 -150Z`; fil(g, h, H); line(g, h, 7); g.restore(); line(g, head, 8);
  if (!old) { const q = P2(`M-122 -30 Q-140 -120 -40 -142 Q70 -162 118 -100 Q132 -60 121 -34 Q96 -74 ${40 + s} -68 Q-20 -92 ${-24 + s} -72 Q-80 -60 -122 -30Z`); shp(g, q, H, { rim: .16, d: 10, wd: 26 }); line(g, 'M-70 -112 Q-10 -136 50 -122', 9, '#5b3a48'); }
  if (cap) { shp(g, P2('M-128 -56 Q-136 -150 0 -154 Q136 -150 128 -56 Q0 -92 -128 -56Z'), '#6d6a58', { d: 12, wd: 34 }); shp(g, P2(`M${-112 + s} -62 Q${s} -106 ${112 + s} -62 Q${70 + s} -34 ${s} -40 Q${-70 + s} -34 ${-112 + s} -62Z`), '#565442', { lw: 8, d: 6, wd: 16 }); fil(g, ell(0, -154, 11, 7), INK); }
  g.restore(); if (held) held(g);
  if (armL && !armL.back) A(armL, -104, 1); if (armR && !armR.back) A(armR, 104, 0); if (heldF) heldF(g);
  g.restore(); g.restore();
};
export const DAUGHTER = 1;
/** Ana, the grown daughter: Ligaya's face, bob hair, blue blouse */
export const drawAna = (g, o = {}) => { const { f = {}, tilt = 0, armL, armR, hy = 0 } = o, t = f.turn || 0, A = (a, sx) => a && arm(g, sx, -500, a.x, a.y, { col: SW, w: 36, bend: a.bend ?? sx * .45, sleeve: '#4a86c8', sl: .5, hand: 25 });
  for (const k of [-1, 1]) { line(g, `M${k * 40} -300 L${k * 42} -20`, 72); line(g, `M${k * 40} -300 L${k * 42} -20`, 58, '#3a3f5c'); shp(g, P2(`M${k * 42 - 36} 0 Q${k * 42 - 38} -34 ${k * 42} -34 Q${k * 42 + 42} -34 ${k * 42 + 42} 0Z`), '#2f2430'); }
  shp(g, P2('M-124 -700 Q-148 -590 -112 -556 L112 -556 Q148 -590 124 -700Z'), '#3a2028', { rim: .1 });
  shp(g, P2('M-98 -534 Q0 -574 98 -534 L104 -280 Q0 -254 -104 -280Z'), '#4a86c8', { d: 18, wd: 50 }); shp(g, P2('M-46 -554 Q0 -490 46 -554 Q0 -570 -46 -554Z'), SW, { lw: 6, d: 4, wd: 10 }); shp(g, rr(-28, -588, 56, 48, 14), SW, { d: 6, wd: 14 });
  g.save(); g.translate(0, -676 + hy); g.rotate(tilt * Math.PI / 180); shp(g, P2('M-128 -10 C-136 -114 -76 -142 0 -142 C76 -142 136 -114 128 -10 Q136 70 110 104 L-110 104 Q-136 70 -128 -10Z'), '#3a2028', { rim: .12 });
  const head = P2('M-114 -20 C-116 -92 -70 -120 0 -120 C70 -120 116 -92 114 -20 C113 56 70 112 0 116 C-70 112 -113 56 -114 -20Z'); shp(g, head, SW, { d: 18, wd: 50 }); face(g, 0, 0, .95, { lash: true, lip: '#c24a55', browCol: '#3a2028', eyeS: .95, ...f });
  g.save(); g.clip(head); const h = 'M-140 40 Q-112 0 -100 -40 Q-40 -76 0 -70 Q60 -72 100 -40 Q112 0 140 40 L140 -150 L-140 -150Z'; fil(g, h, '#3a2028'); line(g, h, 7); g.restore(); line(g, head, 8); g.restore(); A(armL, -92); A(armR, 92); };
// ---------------- props ----------------
export const drawUmbrella = (g) => { line(g, 'M0 -40 L0 330', 17); line(g, 'M0 -40 L0 330', 8, '#d9c9a8'); line(g, 'M0 330 q0 34 30 30', 20); line(g, 'M0 330 q0 34 30 30', 10, '#8a5230'); const p = P2('M-300 0 Q-280 -210 0 -226 Q280 -210 300 0 Q250 -44 200 0 Q150 -44 100 0 Q50 -44 0 0 Q-50 -44 -100 0 Q-150 -44 -200 0 Q-250 -44 -300 0Z'); shp(g, p, '#d8303a', { d: 18, wd: 50 }); line(g, 'M-100 0 Q-90 -150 0 -226 Q90 -150 100 0 M-200 0 Q-180 -150 0 -226 Q180 -150 200 0', 5, 'rgba(70,10,30,.55)'); shp(g, ell(0, -230, 9, 14), '#8a5230', { lw: 6 }); };
export const drawPandesal = (g) => { shp(g, P2('M-62 -8 L-52 46 L52 46 L62 -8 Z'), '#e9d6ae', { d: 6, wd: 14 }); for (const x of [-26, 26]) { shp(g, ell(x, -16, 37, 27), '#d99a4e', { d: 6, wd: 16 }); line(g, `M${x - 20} -22 q20 -10 40 0`, 5, '#a86a2c'); for (let i = 0; i < 6; i++) fil(g, ell(x - 20 + i * 8, -26 + (i % 3) * 7, 2.6, 2.6), '#fff'); } shp(g, P2('M-62 -4 L-40 6 L-20 -6 L0 6 L20 -6 L40 6 L62 -4 L52 46 L-52 46Z'), '#f3e3c0', { d: 5, wd: 12 }); };
/** cassette player; on 0|1 lights the button, f spins the reels */
export const drawPlayer = (g, on = 0, a = 0) => { shp(g, P2('M-150 -178 Q-150 -214 -110 -214 L110 -214 Q150 -214 150 -178'), 'rgba(0,0,0,0)', { lw: 24, sh: 0, rim: 0 }); shp(g, rr(-190, -180, 380, 180, 20), '#8c3a3a', { d: 14, wd: 34 }); for (const k of [-1, 1]) { shp(g, ell(k * 128, -84, 46, 46), '#3a2c3a', { d: 6, wd: 14 }); for (const r of [14, 26, 36]) line(g, ell(k * 128, -84, r, r), 3, '#7d6a78'); } shp(g, rr(-66, -132, 132, 78, 8), '#f3e3c0', { d: 5, wd: 12 }); for (const k of [-1, 1]) { g.save(); g.translate(k * 30, -92); g.rotate(a); fil(g, ell(0, 0, 18, 18), INK); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.fillStyle = '#fff6dc'; g.fillRect(-2.5, 7, 5, 8); } g.restore(); } g.fillStyle = '#7a2f3a'; g.font = '900 21px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.fillText('TREN 5:00', 0, -114 + 4); for (let i = 0; i < 4; i++) shp(g, rr(-62 + i * 32, on && i === 1 ? -38 : -44, 26, 22, 4), i === 1 ? (on ? '#ffb52e' : '#e0393e') : '#d5dbe8', { lw: 5, d: 3, wd: 6 }); };
/** a resting left hand with the watch; k 0 = young, 1 = wrinkled */
export const drawHand = (g, k = 0, sec = 0) => { const c = SW; line(g, 'M-430 60 L-60 10', 176); line(g, 'M-430 60 L-60 10', 158, c); const fg = [[210, -66, .06], [250, -12, 0], [232, 44, -.05], [180, 92, -.12]]; for (const [x, y, r] of fg) { line(g, `M20 ${y * .7} Q120 ${y} ${x} ${y}`, 62); line(g, `M20 ${y * .7} Q120 ${y} ${x} ${y}`, 47, c); shp(g, ell(x + 12, y - 3, 15, 12, r), '#f3c0a4', { lw: 4, sh: 0, rim: 0 }); } line(g, 'M-20 90 Q60 168 118 150', 66); line(g, 'M-20 90 Q60 168 118 150', 51, c); shp(g, ell(10, 14, 120, 104), c, { d: 14, wd: 36, lw: 8 }); g.save(); g.beginPath(); g.ellipse(34, 16, 104, 88, 0, 0, TAU); g.fillStyle = c; g.fill(); g.restore();
  if (k > .01) { g.save(); g.globalAlpha = k; const w = 'rgba(96,42,40,.62)'; for (const [x, y] of fg) { for (const d of [70, 110, 150]) line(g, `M${x - d} ${y - 15} q7 14 0 29 M${x - d + 11} ${y - 13} q6 12 0 25`, 5, w); } line(g, 'M-60 -40 Q0 -62 60 -44 M-70 -6 Q0 -26 74 -10 M-66 30 Q0 16 72 30 M-40 62 Q10 52 52 64', 6, w); line(g, 'M-250 20 q60 -14 120 -22 M-260 50 q60 -8 130 -24', 6, w); for (const [x, y, r] of [[-30, -22, 9], [22, 6, 7], [40, 46, 10], [-52, 44, 6], [6, -52, 6]]) fil(g, ell(x, y, r, r * .8), 'rgba(120,62,38,.5)'); g.restore(); }
  g.save(); g.translate(-205, 30); g.rotate(-.13); line(g, 'M0 -92 L0 92', 104); line(g, 'M0 -92 L0 92', 84, '#7a4426'); watchFace(g, 84, sec); g.restore(); };
export const drawBroom = (g) => { line(g, 'M0 -430 L0 -90', 17); line(g, 'M0 -430 L0 -90', 8, '#c98d55'); shp(g, P2('M-14 -110 L14 -110 L62 0 L-62 0Z'), '#d9b35c', { d: 8, wd: 18 }); for (let i = -3; i < 4; i++) line(g, `M${i * 3} -90 L${i * 15} -4`, 4, '#9a742c'); line(g, 'M-20 -92 L20 -92', 11, '#d8303a'); };
export const drawCase = (g) => { shp(g, rr(-34, -168, 68, 40, 14), 'rgba(0,0,0,0)', { lw: 13, sh: 0, rim: 0 }); shp(g, rr(-110, -140, 220, 140, 14), '#a8683a', { d: 10, wd: 26 }); for (const x of [-66, 66]) line(g, `M${x} -138 L${x} -2`, 14, '#6b3f24'); };
/** framed picture whose drawing fades (k 1 -> 0) */
export const drawFrame = (g, kind, k) => { shp(g, rr(-130, -330, 260, 330, 10), '#8a5230', { d: 10, wd: 22 }); const w = rr(-104, -304, 208, 278, 4); fil(g, w, '#efe6d2'); g.save(); g.clip(w); g.globalAlpha = k; fil(g, w, '#bfe3f2'); fil(g, ell(0, -20, 150, 60), '#8fcf8a');
  if (kind === 'bahay') { shp(g, rr(-62, -140, 124, 92, 4), '#f2c46b', { d: 6, wd: 14 }); shp(g, P2('M-86 -136 L0 -214 L86 -136Z'), '#d8503f', { d: 6, wd: 16 }); shp(g, rr(-16, -100, 32, 52, 3), '#8a4a2c', { lw: 6 }); } else if (kind === 'kapit') { for (const [x, s, h] of [[-46, .3, 0], [50, .3, 0]]) { g.save(); g.translate(x, 40); g.scale(s, s); x < 0 ? drawAna(g, { f: { mood: 1, kind: 'happy' } }) : drawTomas(g, { wed: 1, f: { mood: 1 } }); g.restore(); } } else { g.save(); g.translate(0, 226); g.scale(.52, .52); drawTomas(g, { old: 1, f: { mood: .9 } }); g.restore(); }
  g.restore(); line(g, w, 6); };
