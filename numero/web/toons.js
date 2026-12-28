// "Wrong Number" original cast, drawn on canvas. Units: feet at (0,0), y up is negative, 1 unit = 2 mm.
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


// ---------------- JOY (24), little JOY (5), NANAY ROSA young / old, TITA ----------------
const SK = '#d09468', SN = '#c08355';
const wrinkles = (g, t) => { const c = 'rgba(80,30,30,.5)', X = t * 38; for (const k of [-1, 1]) { line(g, `M${X + k * 92} -4 l${k * 15} -7 M${X + k * 93} 8 l${k * 16} 1`, 4, c); line(g, `M${X + k * 40} 48 q${k * 13} 15 ${k * 7} 33`, 5, c); line(g, `M${X + k * 38} 36 q${k * 16} 8 ${k * 30} -1`, 4, c); } line(g, `M${X - 34} -70 q34 -8 68 0`, 4, c); };
/** the little mole under the right eye that mother and daughter share (clue) */
const mole = (g, t, p = 0) => fil(g, ell(t * 42 + 62 * (1 - .22 * Math.max(0, t)), 50 + p * 24, 5.5, 5.5), '#3a1a18');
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
/** Joy: mustard cardigan over white, high ponytail with a yellow scrunchie */
export const drawJoy = (g, o = {}) => { const H = '#2b1822'; woman(g, o, { skin: SK, pants: '#4a5a8c', shoe: '#fff4e4', top: '#fffaf0', sleeve: '#f0a93a', sl: .74, lip: '#cf4450', brow: H, mole: 1, ear: '#ffd23f',
  print: (g) => { for (const k of [-1, 1]) { const p = P2(`M${k * 22} -580 L${k * 130} -580 L${k * 130} -230 L${k * 34} -230 Q${k * 46} -420 ${k * 22} -580Z`); fil(g, p, '#f0a93a'); fil(g, P2(`M${k * 90} -580 L${k * 130} -580 L${k * 130} -230 L${k * 96} -230Z`), 'rgba(120,40,50,.18)'); line(g, p, 7); } for (const y of [-440, -380, -320]) fil(g, ell(49, y, 6, 6), INK); },
  hairBack: (g, t) => { shp(g, P2(`M${40 - t * 50} -120 Q${150 - t * 60} -190 ${182 - t * 60} -80 Q${206 - t * 60} 40 ${150 - t * 60} 130 Q${150 - t * 60} 30 ${104 - t * 60} -30 Q${70 - t * 50} -80 ${40 - t * 50} -120Z`), H, { rim: .16 }); shp(g, P2('M-124 -10 C-134 -112 -74 -142 0 -142 C74 -142 134 -112 124 -10 Q126 30 108 50 L-108 50 Q-126 30 -124 -10Z'), H, { rim: .12 }); },
  fringe: FR((s) => `M-140 30 Q-112 -2 -102 -36 Q${-60 + s} -60 ${-34 + s} -106 Q${10 + s} -46 104 -40 Q112 -4 140 30 L140 -150 L-140 -150Z`, H, '#6b3f52'), hairTop: (g, t) => { g.save(); g.translate(70 - t * 46, -122); g.rotate(.5); shp(g, ell(0, 0, 34, 20), '#ffd23f', { lw: 6, d: 4, wd: 10 }); g.restore(); } }); };
/** Nanay Rosa. old 1: grey bun, faded blue duster. old 0: black bun, bright duster */
export const drawRosa = (g, o = {}) => { const old = o.old ?? 1, H = old ? '#dcd8e2' : '#2b1822', D = old ? '#7fa3c4' : '#e87a6a'; woman(g, o, { skin: SN, dress: 1, shoe: '#a8483c', top: D, sleeve: D, sl: .36, lip: old ? '#b8605a' : '#cf4450', brow: old ? '#aaa3b4' : H, mole: 1, old, eyeS: old ? .9 : 1,
  print: (g) => { for (let i = 0; i < 26; i++) flowerG(g, ((i * 97) % 270) - 135, -540 + ((i * 71) % 420), 13, old ? '#c4d6e6' : '#ffd9c0', '#ffd23f'); }, collar: (g) => shp(g, P2('M-46 -550 Q0 -496 46 -550 L62 -528 Q0 -462 -62 -528Z'), '#fff6e6', { lw: 6, d: 4, wd: 10 }),
  hairBack: (g, t) => { shp(g, ell(-t * 40, -134, 48, 42), H, { d: 8, wd: 20 }); shp(g, P2('M-122 -10 C-132 -112 -74 -138 0 -138 C74 -138 132 -112 122 -10 Q122 34 104 50 L-104 50 Q-122 34 -122 -10Z'), H, { rim: .12 }); },
  fringe: FR((s) => `M-140 24 Q-110 -14 -100 -46 Q-52 -62 ${s} -106 Q52 -62 100 -46 Q110 -14 140 24 L140 -150 L-140 -150Z`, H, old ? '#ffffff' : '#6b3f52') }); };
/** Tita: red bouffant, pearls, green suit */
export const drawTita = (g, o = {}) => { const H = '#7a2f2a'; woman(g, o, { skin: SK, dress: 1, shoe: '#2f2430', top: '#2f7d6a', sleeve: '#2f7d6a', sl: .8, lip: '#c01f3a', brow: '#4a1a18', ear: '#fff', collar: (g) => { for (let i = -4; i < 5; i++) shp(g, ell(i * 13, -526 + 14 * (1 - (i / 4) ** 2), 8.5, 8.5), '#fff6e6', { lw: 4, d: 2, wd: 4 }); },
  hairBack: (g) => shp(g, P2('M-140 40 Q-178 -60 -128 -130 Q-70 -192 0 -186 Q70 -192 128 -130 Q178 -60 140 40 Q124 66 100 50 L-100 50 Q-124 66 -140 40Z'), H, { rim: .16 }), fringe: FR((s) => `M-140 30 Q-110 0 -104 -40 Q${-20 + s} -34 ${50 + s} -92 Q${72 + s} -56 104 -44 Q110 0 140 30 L140 -150 L-140 -150Z`, H, '#b0524a') }); };
/** Joy at five: pigtails, yellow-dot dress */
export const drawKid = (g, o = {}) => { const { f = {}, tilt = 0, armL, armR, hy = 0, heldF, sit = 0, lean = 0, squash = 0 } = o, t = f.turn || 0, H = '#2b1822', A = (a, sx) => a && arm(g, sx, -262, a.x, a.y, { col: SK, w: 28, bend: a.bend ?? sx * .4, sleeve: '#fff6e6', sl: .34, hand: 20 });
  g.save(); g.scale(1 + squash * .5, 1 - squash); for (const k of [-1, 1]) { line(g, `M${k * 30} -120 L${k * 30} -16`, 42); line(g, `M${k * 30} -120 L${k * 30} -16`, 29, SK); shp(g, P2(`M${k * 30 - 25} 0 Q${k * 30 - 26} -28 ${k * 30} -28 Q${k * 30 + 30} -27 ${k * 30 + 32} 0Z`), '#d8455a', { lw: 6, d: 5, wd: 10 }); }
  g.save(); g.rotate(lean * Math.PI / 180); const b = P2('M-62 -290 Q0 -314 62 -290 Q66 -220 60 -200 Q92 -140 98 -84 Q0 -60 -98 -84 Q-92 -140 -60 -200 Q-66 -220 -62 -290Z'); shp(g, b, '#ff9a5a', { d: 14, wd: 38 }); g.save(); g.clip(b); for (let i = 0; i < 16; i++) fil(g, ell(((i * 53) % 190) - 95, -280 + ((i * 41) % 200), 7, 7), '#fff3d0'); g.restore(); line(g, b, 8);
  shp(g, P2('M-34 -304 Q0 -262 34 -304 L44 -288 Q0 -238 -44 -288Z'), '#fff6e6', { lw: 6, d: 3, wd: 8 });
  g.save(); g.translate(0, -402 + hy); g.rotate(tilt * Math.PI / 180); for (const k of [-1, 1]) { const x = k * 118 - t * 24; shp(g, P2(`M${x} -44 Q${x + k * 74} -60 ${x + k * 62} 34 Q${x + k * 50} 70 ${x + k * 24} 56 Q${x + k * 34} 10 ${x} -14Z`), H, { rim: .16, d: 8, wd: 20 }); shp(g, ell(x + k * 6, -32, 15, 19), '#ff5f7a', { lw: 6, d: 4, wd: 8 }); }
  shp(g, P2('M-122 -10 C-132 -110 -74 -138 0 -138 C74 -138 132 -110 122 -10 Q122 34 104 50 L-104 50 Q-122 34 -122 -10Z'), H, { rim: .12 }); for (const k of [-1, 1]) if (t * k < .75) shp(g, ell(k * 112 - t * 26, 20, 17, 22), SK, { lw: 7, d: 5, wd: 10 });
  const head = P2(HEAD); shp(g, head, SK, { d: 18, wd: 50 }); face(g, 0, 6, .95, { lash: true, lip: '#d8505a', browCol: H, blush: .65, eyeS: 1.1, ...f }); mole(g, t, .35); g.save(); g.clip(head); FR(() => 'M-140 30 Q-112 0 -104 -32 Q-50 -40 0 -36 Q50 -40 104 -32 Q112 0 140 30 L140 -150 L-140 -150Z', H, '#6b3f52')(g); g.restore(); line(g, head, 8); g.restore();
  A(armL, -58); A(armR, 58); if (heldF) heldF(g); g.restore(); g.restore(); };
// ---------------- props ----------------
/** smartphone (screen towards us when face=1) */
export const drawCell = (g, r = 0, face = 0, on = 0) => { g.save(); g.rotate(r); shp(g, rr(-24, -46, 48, 92, 9), '#3a3448', { lw: 7, d: 5, wd: 10 }); if (face) { fil(g, rr(-17, -37, 34, 74, 4), on ? '#bfe9ff' : '#55506a'); } else fil(g, ell(-9, -31, 6, 6), '#8a86a0'); g.restore(); };
/** big phone close-up. mode: ring | talk | none ; clock text */
export const drawBigPhone = (g, mode, shake = 0, wave = 0) => { g.save(); g.rotate(shake); shp(g, rr(-190, -400, 380, 800, 54), '#3a3448', { d: 16, wd: 36 }); const p = rr(-164, -366, 328, 732, 34); const gr = g.createLinearGradient(0, -366, 0, 366); const C = mode === 'none' ? ['#2a2f55', '#171a34'] : mode === 'out' ? ['#ff9a6a', '#c2456a'] : ['#3a6a9a', '#22305e']; gr.addColorStop(0, C[0]); gr.addColorStop(1, C[1]); g.fillStyle = gr; g.fill(p); line(g, p, 5);
  const T = (s, y, z, c = '#fff') => { g.fillStyle = c; g.font = `900 ${z}px "Nunito Black", "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, y); };
  if (mode === 'none') { T('9:00 PM', -150, 72); T('Walang tawag', -50, 38, '#a9b3e0'); }
  else { T('9:00 PM', -310, 30, '#dfeaff'); shp(g, ell(0, -150, 84, 84), mode === 'out' ? '#ffd9a8' : '#dfe8f5', { d: 8, wd: 20 }); if (mode === 'out') { fil(g, P2('M0 -98 C-70 -146 -44 -204 0 -170 C44 -204 70 -146 0 -98Z'), '#e0393e'); } else { fil(g, ell(0, -174, 30, 32), '#8a9abf'); fil(g, P2('M-54 -92 Q-50 -138 0 -138 Q50 -138 54 -92Z'), '#8a9abf'); } T(mode === 'out' ? 'Nanay' : 'Wrong Number', -20, mode === 'out' ? 66 : 34); T(mode === 'talk' ? 'Nasa tawag...' : 'Tumatawag...', 40, 30, '#dfeaff');
    if (mode === 'ring') for (const [x, c] of [[-80, '#e0393e'], [80, '#3fae62']]) { shp(g, ell(x, 230, 50, 50), c, { d: 6, wd: 14 }); g.save(); g.translate(x, 230); g.rotate(x < 0 ? 2.36 : 0); line(g, 'M-17 -15 Q-14 14 17 18', 13, '#fff'); g.restore(); } else for (let i = -5; i < 6; i++) { const h = 12 + 40 * Math.abs(Math.sin(i * 1.7 + wave)); line(g, `M${i * 22} ${200 - h} L${i * 22} ${200 + h}`, 10, '#fff'); } }
  g.restore(); };
/** old corded desk phone; off = handset lifted */
export const drawDeskPhone = (g, off = 0) => { shp(g, P2('M-86 0 Q-92 -34 -66 -82 L66 -82 Q92 -34 86 0Z'), '#c8433a', { d: 10, wd: 26 }); shp(g, ell(0, -40, 34, 32), '#fff0cf', { lw: 6, d: 5, wd: 12 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; fil(g, ell(22 * Math.cos(a), -40 + 21 * Math.sin(a), 5, 5), INK); } fil(g, ell(0, -40, 8, 8), '#c8433a'); for (const k of [-1, 1]) shp(g, rr(k * 44 - 9, -100, 18, 24, 5), '#8c2a2a', { lw: 6 }); if (!off) { g.save(); g.translate(0, -108); drawHandset(g); g.restore(); } };
export const drawHandset = (g, r = 0) => { g.save(); g.rotate(r); const d = 'M-66 0 Q0 -30 66 0'; line(g, d, 38); line(g, d, 24, '#c8433a'); for (const k of [-1, 1]) shp(g, ell(k * 66, 8, 24, 20), '#c8433a', { lw: 7, d: 5, wd: 12 }); g.restore(); };
export const drawEnv = (g, stamp = 1, seed = 0) => { shp(g, rr(-120, -78, 240, 156, 8), seed % 2 ? '#f3e3c0' : '#fff3dc', { d: 8, wd: 22 }); line(g, 'M-116 -74 L0 10 L116 -74', 6, 'rgba(110,70,50,.6)'); shp(g, rr(74, -66, 34, 40, 3), '#7fb0d8', { lw: 4, d: 3, wd: 6 }); g.fillStyle = '#5a4038'; g.font = '900 24px "Nunito Black", sans-serif'; g.textAlign = 'center'; if (stamp) { g.save(); g.translate(0, 34); g.rotate(-.1); line(g, rr(-104, -24, 208, 48, 6), 6, '#d8303a'); g.fillStyle = '#d8303a'; g.font = '900 30px "Nunito Black", sans-serif'; g.textBaseline = 'middle'; g.fillText('IBINALIK', 0, 2); g.restore(); } else { g.fillText('Para kay Joy', 0, 44); } };
export const drawBox = (g, n = 12) => { for (let i = 0; i < n; i++) { g.save(); g.translate(-150 + (i * 300) / (n - 1), -170 - 24 * Math.sin(i * 2.3)); g.rotate((i % 3 - 1) * .16); g.scale(.62, .62); drawEnv(g, 1, i); g.restore(); } shp(g, P2('M-230 -170 L230 -170 L206 0 L-206 0Z'), '#b9824a', { d: 14, wd: 40 }); shp(g, rr(-96, -124, 192, 74, 6), '#fff6e0', { lw: 6, d: 5, wd: 12 }); g.fillStyle = '#5a3020'; g.font = '900 40px "Nunito Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Para kay Joy', 0, -86, 176); };
export const drawPlate = (g) => { shp(g, ell(0, 0, 96, 26), '#fff', { d: 6, wd: 14 }); shp(g, P2('M-52 -4 Q-46 -54 -4 -54 Q34 -52 40 -4Z'), '#fffaf0', { lw: 6, d: 6, wd: 14 }); shp(g, ell(50, -14, 28, 17), '#d98a3a', { lw: 6, d: 4, wd: 10 }); for (const x of [-20, 0, 18]) line(g, `M${x} -74 q-10 -14 0 -28 q10 -14 0 -28`, 6, 'rgba(255,255,255,.7)'); };
export const drawCake = (g, lit = 1) => { shp(g, ell(0, 0, 100, 22), '#fff', { d: 6, wd: 14 }); shp(g, rr(-66, -74, 132, 72, 14), '#ffd7dd', { d: 8, wd: 22 }); shp(g, P2('M-68 -62 Q-60 -88 0 -88 Q60 -88 68 -62 Q58 -42 46 -60 Q34 -38 20 -60 Q6 -40 -8 -60 Q-22 -38 -36 -60 Q-52 -42 -68 -62Z'), '#ff7f9a', { lw: 6, d: 4, wd: 10 }); line(g, 'M0 -90 L0 -134', 16); line(g, 'M0 -90 L0 -134', 9, '#ffd23f'); if (lit) { shp(g, P2('M0 -178 Q18 -152 0 -138 Q-18 -152 0 -178Z'), '#ffb52e', { lw: 5, sh: 0 }); } };
/** photo of Joy pinned on the wall; kind selects her age / occasion */
export const drawPhoto = (g, kind = 0) => { shp(g, rr(-100, -124, 200, 248, 6), '#fffaf0', { d: 8, wd: 18 }); const w = rr(-84, -108, 168, 178, 3); fil(g, w, ['#bfe3f2', '#ffd9a8', '#cfe8b8', '#e4d0f0', '#ffd0d0'][kind % 5]); g.save(); g.clip(w); g.translate(0, kind % 3 === 0 ? 170 : 250); const s = kind % 3 === 0 ? .48 : .42; g.scale(s, s); const f = { mood: .9, kind: kind % 2 ? 'happy' : 'open' };
  if (kind % 3 === 0) drawKid(g, { f, armL: { x: -80, y: -140 }, armR: { x: 80, y: -140 } }); else { drawJoy(g, { f, armL: { x: -110, y: -310 }, armR: { x: 110, y: -310 } }); if (kind % 3 === 1) { g.translate(0, -790); shp(g, P2('M-150 -20 L0 -78 L150 -20 L0 38Z'), '#2f3a6a', { d: 6, wd: 14 }); line(g, 'M96 0 L104 70', 9, '#ffd23f'); } } g.restore(); line(g, w, 6); shp(g, ell(0, -120, 11, 11), '#e0393e', { lw: 5, d: 3, wd: 5 }); };

export const drawShrimp = (g) => { shp(g, ell(0, 0, 110, 28), '#fff', { d: 6, wd: 14 }); for (const [x, y, k] of [[-46, -14, 1], [40, -12, -1], [0, -40, 1]]) { g.save(); g.translate(x, y); g.scale(k, 1); line(g, 'M-26 -18 q-30 -22 -52 -8 M-24 -22 q-20 -34 -46 -36', 4); const b = P2('M-32 -8 Q-20 -46 20 -34 Q48 -20 38 12 L56 24 L34 26 Q24 22 24 10 Q22 -8 2 -8 Q-16 -4 -32 -8Z'); shp(g, b, '#ff8a5a', { lw: 6, d: 5, wd: 12 }); line(g, 'M-4 -34 q4 12 0 24 M14 -34 q0 14 -4 26 M32 -20 q-6 8 -12 12', 4, '#c94f2e'); fil(g, ell(-20, -22, 4, 4), INK); g.restore(); } };
export const drawGate = (g) => { for (let i = 0; i < 9; i++) { const x = -280 + i * 70; line(g, `M${x} 0 L${x} -560`, 30); line(g, `M${x} 0 L${x} -560`, 16, '#5a5470'); shp(g, P2(`M${x - 16} -560 L${x} -606 L${x + 16} -560Z`), '#ffd23f', { lw: 6, d: 3, wd: 6 }); } for (const y of [-90, -470]) { line(g, `M-310 ${y} L310 ${y}`, 34); line(g, `M-310 ${y} L310 ${y}`, 19, '#5a5470'); } };
export const drawPaper = (g) => { shp(g, rr(-70, -46, 140, 92, 5), '#fff6dc', { lw: 7, d: 5, wd: 12 }); g.fillStyle = '#5a4038'; g.font = '900 30px "Nunito Black", sans-serif'; g.textAlign = 'center'; g.fillText('Joy', 0, -8); line(g, 'M-44 16 L44 16', 6, '#8a7a90'); };
