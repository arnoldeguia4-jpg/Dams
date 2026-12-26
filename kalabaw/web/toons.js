// "Kuya Kalabaw" original cast, drawn on canvas. Units: feet at (0,0), y up is negative, 1 unit = 2 mm.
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
const BEAD = ['#ff5a5f', '#ffd23f', '#3ec6a8', '#5aa9ff', '#ff8ad1'];
/** the yarn-and-bead bracelet (beads spell TATAY when big) */
export const bracelet = (g, x, y, rot, w, letters = false) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  line(g, `M${-w / 2} 0 Q0 ${w * .16} ${w / 2} 0`, w * .24); line(g, `M${-w / 2} 0 Q0 ${w * .16} ${w / 2} 0`, w * .13, '#ff7a3d');
  const T = 'TATAY';
  for (let i = 0; i < 5; i++) { const t = (i - 2) / 2, bx = t * w * .38, by = w * .08 * (1 - t * t), r = w * .1;
    if (letters) { g.save(); g.translate(bx, by); g.rotate(t * -.12); shp(g, rr(-r, -r * 1.1, 2 * r, 2.2 * r, r * .45), ['#fff6dc', '#ffe08a', '#fff6dc', '#ffe08a', '#fff6dc'][i], { lw: 5, d: 5, wd: 14, sh: .18, rim: 0 }); g.fillStyle = ['#e0393e', '#2a8f78', '#3b7fd4', '#e0393e', '#a04ac0'][i]; g.font = `900 ${r * 1.75}px "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T[i], 0, r * .08); g.restore(); }
    else { fil(g, ell(bx, by, r * 1.15, r * 1.15), INK); fil(g, ell(bx, by, r * .8, r * .8), BEAD[i]); } }
  g.restore();
};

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

// ---------------- TALA (and party kids) ----------------
export const SKIN = { tala: '#c98255', tatay: '#b5714a', tita: '#e0a778', boss: '#c98f62' };
const DUR = { skin: SKIN.tala, hair: '#2b1520', hairHi: '#6b3547', dress: '#ffc62e', dress2: '#fff3c9', bow: '#f2404d', style: 'pig', hat: ['#ff5f8f', '#ffffff'] };
export const KIDS = [
  { ...DUR, skin: '#e3a97c', dress: '#4fb3ff', dress2: '#d8efff', style: 'short', hat: ['#36c9a0', '#fff6c9'] },
  { ...DUR, skin: '#b06b43', dress: '#ff7d5a', dress2: '#ffe1cf', style: 'short', hat: ['#7a6bff', '#ffe066'], hair: '#1d1014' },
  { ...DUR, skin: '#d6966a', dress: '#b586ff', dress2: '#efe2ff', style: 'bob', hat: ['#ffb02e', '#ff5f5f'], hair: '#4a2618' }];
export const drawTala = (g, o = {}) => {
  const c = { ...DUR, ...(o.pal || {}) }, { tilt = 0, lean = 0, hx = 0, hy = 0, squash = 0, armL, armR, hat = true, f = {} } = o, t = f.turn || 0;
  g.save(); g.scale(1 + squash * .5, 1 - squash);
  leg(g, -34, -130, -18, 30, c.skin, '#e8404c', -3); leg(g, 34, -130, -18, 30, c.skin, '#e8404c', 3);
  for (const x of [-34, 34]) { g.fillStyle = '#fff'; g.fillRect(x - 15, -52, 30, 14); }
  g.save(); g.rotate(lean * Math.PI / 180);
  const back = (A, sx) => A && A.back && arm(g, sx, -272, A.x, A.y, { col: c.skin, w: 30, bend: A.bend ?? sx * .5, sleeve: c.dress, sl: .3, hand: 23, point: A.point });
  back(armL, -58); back(armR, 58);
  if (c.style === 'short') { shp(g, rr(-66, -170, 132, 62, 14), '#38507e'); shp(g, P2('M-62 -300 Q0 -322 62 -300 L74 -142 Q0 -126 -74 -142Z'), c.dress); fil(g, 'M-20 -306 L0 -268 L20 -306Z', c.dress2); line(g, 'M-20 -306 L0 -268 L20 -306', 6); }
  else {
    const p = P2('M-56 -300 Q0 -318 56 -300 L62 -226 Q104 -160 124 -108 Q62 -84 0 -92 Q-62 -84 -124 -108 Q-104 -160 -62 -226Z'); shp(g, p, c.dress);
    g.save(); g.clip(p); line(g, 'M-122 -122 Q-60 -100 0 -108 Q60 -100 122 -122', 15, c.dress2); if (c.style === 'pig') for (const [x, y] of [[-70, -165], [-14, -150], [48, -172], [84, -138], [-34, -200], [24, -205]]) fil(g, ell(x, y, 8, 8), c.dress2); g.restore();
    shp(g, P2('M-64 -238 Q0 -216 64 -238 L66 -218 Q0 -194 -66 -218Z'), c.bow, { lw: 6, d: 5, wd: 12 });
    shp(g, P2('M-46 -304 Q0 -266 46 -304 Q0 -318 -46 -304Z'), c.dress2, { lw: 6, d: 4, wd: 10 });
  }
  // head
  g.save(); g.translate(hx, -430 + hy); g.rotate(tilt * Math.PI / 180);
  if (c.style === 'pig') for (const k of [-1, 1]) { const px = k * 142 - t * 26, py = -4; g.save(); g.translate(px, py); g.rotate(k * (-.12) + (o.swing || 0)); shp(g, P2(`M${-k * 18} -34 Q${k * 62} -58 ${k * 56} 24 Q${k * 50} 92 ${k * 12} 118 Q${k * 14} 84 ${-k * 12} 66 Q${-k * 40} 20 ${-k * 18} -34Z`), c.hair, { rim: .12 }); line(g, `M${k * 14} -12 Q${k * 34} 30 ${k * 18} 74`, 6, c.hairHi); g.restore();
    shp(g, ell(k * 128 - t * 26, -32, 20, 20), c.bow, { lw: 6, d: 4, wd: 10 }); }
  if (c.style === 'bob') shp(g, P2('M-140 -20 Q-150 110 -96 112 L96 112 Q150 110 140 -20Z'), c.hair);
  for (const k of [-1, 1]) if (t * k < .75) shp(g, ell(k * 128 - t * 30, 18, 21, 27), c.skin, { lw: 7, d: 5, wd: 12 });
  const head = P2('M-132 -14 C-134 -86 -78 -122 0 -122 C78 -122 134 -86 132 -14 C131 62 84 112 0 114 C-84 112 -131 62 -132 -14Z'); shp(g, head, c.skin, { d: 18, wd: 54 });
  face(g, 0, 0, 1, { lash: c.style !== 'short', ...f });
  const s = t * 26; g.save(); g.clip(head);
  const fr = c.style === 'short' ? P2(`M-150 -20 L-122 -30 L-100 -58 L-60 -46 L-20 -66 L${20 + s} -46 L70 -66 L108 -40 L126 -24 L150 -20 L150 -140 L-150 -140Z`)
    : P2(`M-150 14 Q-118 -8 -108 -38 Q-84 -30 ${-62 + s} -56 Q${-38 + s} -34 ${-4 + s} -58 Q${28 + s} -34 ${58 + s} -56 Q92 -32 108 -40 Q118 -8 150 14 L150 -140 L-150 -140Z`);
  fil(g, fr, c.hair); line(g, fr, 7); line(g, `M-82 -80 Q-30 -108 34 -100`, 9, c.hairHi); g.restore(); line(g, head, 8);
  if (hat) { g.save(); g.translate(14 - t * 14, -108); g.rotate(.12); const hp = P2('M-46 8 Q0 24 46 8 L4 -108Z'); shp(g, hp, c.hat[0]); g.save(); g.clip(hp); for (const y of [-14, -52, -86]) line(g, `M-60 ${y + 10} Q0 ${y + 22} 60 ${y - 8}`, 10, c.hat[1]); g.restore(); line(g, hp, 8); shp(g, ell(4, -112, 17, 17), '#ffe066', { lw: 6, d: 4, wd: 8 }); g.restore(); }
  g.restore();
  const front = (A, sx) => A && !A.back && arm(g, sx, -272, A.x, A.y, { col: c.skin, w: 30, bend: A.bend ?? sx * .5, sleeve: c.dress, sl: .3, hand: 23, point: A.point });
  if (o.held) o.held(g); front(armL, -58); front(armR, 58); if (o.heldF) o.heldF(g);
  g.restore(); g.restore();
};

// ---------------- KUYA KALABAW (mascot suit) ----------------
const FUR = '#7d8fb3', FUR2 = '#5d6c92', CREAM = '#f4e3c4', HORN = '#f3d9a0';
export const mascotHead = (g, { tilt = 0, dark = 1 } = {}) => { // centred at (0,0)
  g.save(); g.rotate(tilt * Math.PI / 180);
  for (const k of [-1, 1]) {
    const h = P2(`M${k * 120} -118 C${k * 190} -132 ${k * 262} -160 ${k * 268} -262 C${k * 322} -170 ${k * 292} -62 ${k * 172} -54Z`); shp(g, h, HORN); g.save(); g.clip(h); for (const [a, b, c1, d] of [[204, -146, 214, -60], [236, -172, 262, -84], [258, -206, 296, -130]]) line(g, `M${k * a} ${b} Q${k * (a + 14)} ${(b + d) / 2} ${k * c1} ${d}`, 7, '#c99a58'); g.restore();
    shp(g, P2(`M${k * 188} -40 Q${k * 300} -66 ${k * 322} 4 Q${k * 268} 52 ${k * 190} 14Z`), FUR); fil(g, `M${k * 212} -24 Q${k * 276} -40 ${k * 292} 0 Q${k * 250} 24 ${k * 212} 6Z`, '#e8a0a8');
  }
  shp(g, P2('M-212 -10 C-214 -126 -118 -176 0 -176 C118 -176 214 -126 212 -10 C212 118 126 184 0 186 C-126 184 -212 118 -212 -10Z'), FUR, { d: 26, wd: 80 });
  shp(g, P2('M-58 -168 Q-62 -214 -26 -204 Q-14 -240 12 -208 Q44 -226 54 -166 Q24 -136 0 -150 Q-26 -134 -58 -168Z'), FUR2, { d: 6, wd: 16 });
  // muzzle
  const mz = P2('M-172 66 C-172 4 -100 -10 0 -10 C100 -10 172 4 172 66 C172 144 100 172 0 174 C-100 172 -172 144 -172 66Z'); shp(g, mz, CREAM, { d: 18, wd: 54 });
  for (const k of [-1, 1]) { fil(g, ell(k * 44, 20, 17, 11, k * .3), '#6b4450'); }
  // the open mouth = the wearer's window (dark mesh)
  const mo = P2('M-122 58 Q0 92 122 58 Q112 144 0 148 Q-112 144 -122 58Z'); fil(g, mo, '#22121f'); g.save(); g.clip(mo); g.strokeStyle = 'rgba(255,220,170,.16)'; g.lineWidth = 3; for (let i = -14; i < 15; i++) { g.beginPath(); g.moveTo(i * 13, 40); g.lineTo(i * 13, 160); g.moveTo(-140, 100 + i * 13); g.lineTo(140, 100 + i * 13); g.stroke(); } g.restore(); line(g, mo, 9);
  shp(g, rr(-26, 66, 24, 30, 6), '#fffaf0', { lw: 6, d: 4, wd: 8 }); shp(g, rr(2, 66, 24, 30, 6), '#fffaf0', { lw: 6, d: 4, wd: 8 });
  // plastic eyes
  for (const k of [-1, 1]) { shp(g, ell(k * 84, -62, 42, 50), '#fffdf6', { lw: 9, d: 8, wd: 20, sh: .14 }); fil(g, ell(k * 78, -54, 25, 32), '#1c0f1a'); fil(g, ell(k * 78 + 9, -68, 10, 12), '#fff'); line(g, `M${k * 40} -126 Q${k * 84} -146 ${k * 122} -114`, 13, FUR2); }
  for (const k of [-1, 1]) { g.globalAlpha = .55; fil(g, ell(k * 158, 6, 26, 16), '#ff7f8a'); g.globalAlpha = 1; }
  g.restore();
};
/** o: sit (0..1 lowers), armL/armR {x,y,back}, head (bool), faceMan: draw Tatay's bare head instead; part 'all'|'arms'|'body' */
export const drawMascot = (g, o = {}) => {
  const { sit = 0, armL, armR, headTilt = 0, head = true, man = null, part = 'all', lean = 0, headDy = 0, glove = [1, 1] } = o, dy = sit * 210;
  const A = (a, sx, i) => a && arm(g, sx, -520 + dy, a.x, a.y, { col: FUR, w: 74, bend: a.bend ?? sx * .45, hand: glove[i] ? 48 : 27, hcol: glove[i] ? CREAM : SKIN.tatay, sleeve: null, band: !glove[i] });
  g.save(); g.rotate(lean * Math.PI / 180);
  if (part !== 'arms') {
    if (sit < .5) for (const k of [-1, 1]) { shp(g, rr(k * 92 - 56, -170, 112, 140, 30), FUR); shp(g, P2(`M${k * 92 - 74} -4 Q${k * 92 - 78} -66 ${k * 92} -66 Q${k * 92 + 78} -66 ${k * 92 + 74} -4Z`), FUR2, { d: 8, wd: 22 }); }
    if (armL && armL.back) A(armL, -176, 0); if (armR && armR.back) A(armR, 176, 1);
    const b = P2(`M-150 ${-590 + dy} Q0 ${-650 + dy} 150 ${-590 + dy} C262 ${-470 + dy} 268 ${-180 + dy * .6} 170 ${-110 + dy * .35} Q0 ${-62 + dy * .2} -170 ${-110 + dy * .35} C-268 ${-180 + dy * .6} -262 ${-470 + dy} -150 ${-590 + dy}Z`); shp(g, b, FUR, { d: 26, wd: 84 });
    shp(g, ell(0, -330 + dy * .9, 158, 176 - dy * .12), CREAM, { d: 18, wd: 54 });
    if (sit >= .5) for (const k of [-1, 1]) { shp(g, ell(k * 158, -62, 100, 62), FUR); shp(g, ell(k * 214, -62, 48, 58), FUR2, { d: 8, wd: 22 }); }
    shp(g, P2(`M-150 ${-606 + dy} Q0 ${-520 + dy} 150 ${-606 + dy} L132 ${-560 + dy} Q0 ${-478 + dy} -132 ${-560 + dy}Z`), '#e8404c', { d: 8, wd: 20 });
    shp(g, P2(`M-34 ${-530 + dy} L34 ${-530 + dy} L10 ${-420 + dy} L-12 ${-420 + dy}Z`), '#e8404c', { d: 8, wd: 20 });
    if (man) { shp(g, P2(`M-104 ${-596 + dy} Q0 ${-650 + dy} 104 ${-596 + dy} Q60 ${-556 + dy} 0 ${-556 + dy} Q-60 ${-556 + dy} -104 ${-596 + dy}Z`), '#2b1c33', { d: 6, wd: 14 }); g.save(); g.translate(man.hx || 0, -720 + dy + (man.hy || 0)); tatayHead(g, man); g.restore(); }
    if (head) { g.save(); g.translate(0, -770 + dy + headDy); mascotHead(g, { tilt: headTilt }); g.restore(); }
  }
  if (part !== 'body') { if (armL && !armL.back) A(armL, -176, 0); if (armR && !armR.back) A(armR, 176, 1); }
  g.restore();
};

// ---------------- TATAY ----------------
export const tatayHead = (g, { f = {}, tilt = 0, sweat = 0, mesh = 0 } = {}) => {
  g.save(); g.rotate(tilt * Math.PI / 180); const t = f.turn || 0;
  shp(g, rr(-44, 84, 88, 74, 20), SKIN.tatay, { d: 6, wd: 16 });
  for (const k of [-1, 1]) if (t * k < .75) shp(g, ell(k * 124 - t * 28, 12, 23, 31), SKIN.tatay, { lw: 8, d: 5, wd: 12 });
  const head = P2('M-124 -28 C-126 -104 -74 -134 0 -134 C74 -134 126 -104 124 -28 C126 44 112 92 62 124 Q0 146 -62 124 C-112 92 -126 44 -124 -28Z'); shp(g, head, SKIN.tatay, { d: 18, wd: 54 });
  g.save(); g.clip(head); g.globalAlpha = .28; fil(g, `M-130 40 Q-96 66 ${-60 + t * 30} 58 Q${t * 40} 40 ${60 + t * 30} 58 Q96 66 130 40 L130 160 L-130 160Z`, '#2a1a26'); g.globalAlpha = 1; g.restore();
  face(g, 0, -8, .98, { nose: 'L', bw: 14, eyeS: .92, blush: .28, ...f });
  if (f.kindBag !== 0) for (const k of [-1, 1]) line(g, `M${k * 53 + t * 41 - 18} 42 q18 9 36 0`, 4, 'rgba(70,20,40,.45)');
  const hr = P2('M-132 -8 Q-150 -78 -118 -118 Q-122 -152 -78 -144 Q-58 -184 -14 -160 Q22 -190 48 -156 Q92 -172 104 -126 Q148 -96 130 -8 Q116 -34 110 -58 Q84 -52 70 -78 Q48 -48 22 -76 Q2 -44 -22 -72 Q-46 -42 -68 -74 Q-92 -48 -110 -56 Q-118 -30 -132 -8Z'); shp(g, hr, '#2a1a22', { rim: .1, d: 12, wd: 30 }); line(g, 'M-78 -112 Q-40 -140 2 -128', 9, '#5e4452');
  if (sweat) for (const [x, y, z] of [[-96, -30, 1], [84, -48, .8], [104, 26, .9], [-70, 82, .7]]) { const yy = y + ((sweat * 40 + x) % 14); shp(g, P2(`M${x} ${yy - 14 * z} Q${x + 11 * z} ${yy + 3 * z} ${x} ${yy + 11 * z} Q${x - 11 * z} ${yy + 3 * z} ${x} ${yy - 14 * z}Z`), '#b8e6ff', { lw: 4, sh: 0, rim: 0 }); }
  if (mesh) { g.save(); const all = new Path2D(); all.addPath(head); all.addPath(hr); for (const k of [-1, 1]) all.addPath(ell(k * 124 - t * 28, 12, 27, 35)); all.addPath(rr(-48, 80, 96, 84, 20)); g.clip(all); // inside the suit: dark, with a warm window of mesh light
    const L = P2('M-160 -66 Q0 -90 160 -66 L152 84 Q0 112 -152 84Z'), D = new Path2D(); D.rect(-260, -260, 520, 520); D.addPath(L); g.fillStyle = 'rgba(20,14,58,.6)'; g.fill(D, 'evenodd');
    g.clip(L); const gr = g.createRadialGradient(0, 0, 30, 0, 0, 175); gr.addColorStop(0, 'rgba(255,190,110,.10)'); gr.addColorStop(.6, 'rgba(255,150,70,.06)'); gr.addColorStop(1, 'rgba(24,12,60,.42)'); g.fillStyle = gr; g.fillRect(-200, -120, 400, 260);
    g.strokeStyle = 'rgba(24,12,44,.17)'; g.lineWidth = 4; for (let i = -8; i < 9; i++) { g.beginPath(); g.moveTo(i * 22, -110); g.lineTo(i * 22, 130); g.moveTo(-180, i * 22); g.lineTo(180, i * 22); g.stroke(); }
    g.strokeStyle = 'rgba(255,196,120,.35)'; g.lineWidth = 9; g.stroke(L); g.restore(); }
  g.restore();
};
/** casual full/bust body for the flashback, or the inner black shirt while in the suit */
export const drawTatay = (g, o = {}) => {
  const { f = {}, tilt = 0, armL, armR, shirt = '#f3efe6', suit = false, mesh = 0, sweat = 0, hx = 0, hy = 0, band = false } = o;
  if (!suit) { for (const k of [-1, 1]) { line(g, `M${k * 44} -300 L${k * 48} -20`, 84); line(g, `M${k * 44} -300 L${k * 48} -20`, 70, '#40588a'); shp(g, P2(`M${k * 48 - 46} 0 Q${k * 48 - 50} -36 ${k * 48} -36 Q${k * 48 + 52} -36 ${k * 48 + 50} 0Z`), '#6b4a3a'); } }
  const A = (a, sx, b) => a && arm(g, sx, -520, a.x, a.y, { col: SKIN.tatay, w: 44, bend: a.bend ?? sx * .4, sleeve: shirt, sl: .34, hand: 29, band: b });
  if (armL && armL.back) A(armL, -108, false);
  if (suit) { shp(g, P2('M-330 -300 L-330 -470 Q-190 -560 -96 -566 Q0 -520 96 -566 Q190 -560 330 -470 L330 -300Z'), '#3f3768', { d: 12, wd: 40 }); shp(g, P2('M-104 -574 Q0 -508 104 -574 L118 -546 Q0 -470 -118 -546Z'), '#a5303f', { d: 6, wd: 16 }); }
  else shp(g, P2('M-118 -556 Q0 -606 118 -556 L104 -286 Q0 -262 -104 -286Z'), shirt, { d: 18, wd: 50 });
  if (mesh) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,12,48,.55)'; g.fillRect(-400, -700, 800, 700); g.restore(); }
  g.save(); g.translate(hx, -700 + hy); tatayHead(g, { f, tilt, sweat, mesh }); g.restore();
  if (armL && !armL.back) A(armL, -108, false); if (armR) A(armR, 108, band);
};

// ---------------- TITA CORA ----------------
export const drawTita = (g, o = {}) => {
  const { f = {}, tilt = 0, armL, armR, fan = 0 } = o, t = f.turn || 0, S = SKIN.tita, D = '#8b3fb8';
  leg(g, -40, -240, -16, 40, S, '#d83a78'); leg(g, 40, -240, -16, 40, S, '#d83a78');
  const A = (a, sx) => a && arm(g, sx, -500, a.x, a.y, { col: S, w: 42, bend: a.bend ?? sx * .5, sleeve: D, sl: .36, hand: 27 });
  if (armL && armL.back) A(armL, -104); if (armR && armR.back) A(armR, 104);
  const b = P2('M-108 -540 Q0 -580 108 -540 Q128 -430 104 -380 Q162 -280 150 -170 Q0 -140 -150 -170 Q-162 -280 -104 -380 Q-128 -430 -108 -540Z'); shp(g, b, D, { d: 20, wd: 60 }); g.save(); g.clip(b); for (let i = 0; i < 26; i++) flowerG(g, ((i * 97) % 320) - 160, -540 + ((i * 61) % 390), 17, '#ff9ecb', '#ffe066'); g.restore(); line(g, b, 8);
  shp(g, rr(-36, -590, 72, 60, 16), S, { d: 6, wd: 14 });
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; shp(g, ell(u * 74, -548 + 34 * (1 - u * u), 13, 13), '#fff6e6', { lw: 5, d: 3, wd: 7 }); }
  g.save(); g.translate(0, -680); g.rotate(tilt * Math.PI / 180);
  const puffs = [[-128, 34, 48], [-142, -30, 54], [-116, -92, 56], [-60, -138, 58], [8, -152, 60], [74, -132, 58], [124, -84, 54], [144, -22, 52], [128, 38, 46]];
  for (const [x, y, r] of puffs) shp(g, ell(x - t * 14, y, r, r), '#5b2333', { d: 10, wd: 26, rim: .14 });
  const head = P2('M-116 -22 C-118 -94 -70 -122 0 -122 C70 -122 118 -94 116 -22 C116 58 70 116 0 122 C-70 116 -116 58 -116 -22Z'); shp(g, head, S, { d: 18, wd: 50 });
  for (const k of [-1, 1]) { fil(g, ell(k * 52 + t * 41, -20, 38, 26), 'rgba(120,70,200,.5)'); }
  face(g, 0, 0, .95, { lash: true, lip: '#d8203f', browCol: '#4a1a28', nose: 'L', blush: .6, eyeS: .86, bw: 11, ...f });
  g.save(); g.clip(head); fil(g, `M-140 -20 Q-104 -46 -88 -84 Q-30 -60 ${40 + t * 20} -104 Q84 -60 140 -20 L140 -150 L-140 -150Z`, '#5b2333'); line(g, `M-104 -44 Q-92 -60 -88 -84 Q-30 -60 ${40 + t * 20} -104 Q70 -70 108 -44`, 7); g.restore(); line(g, head, 8);
  for (const k of [-1, 1]) shp(g, ell(k * 116 - t * 26, 52, 15, 21), '#ffd23f', { lw: 6, d: 4, wd: 8 });
  g.restore();
  const drawFan = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); const p = new Path2D(); p.moveTo(0, 0); p.arc(0, 0, 124, -Math.PI * .86, -Math.PI * .14); p.closePath(); shp(g, p, '#ff5f8f', { d: 8, wd: 22 }); for (let i = 1; i < 7; i++) { const a = -Math.PI * (.14 + .72 * i / 7); line(g, `M0 0 L${124 * Math.cos(a)} ${124 * Math.sin(a)}`, 4, '#a82a58'); } g.restore(); };
  if (armR && fan) drawFan(armR.x, armR.y - 6, fan);
  if (armL && !armL.back) A(armL, -104); if (armR && !armR.back) A(armR, 104);
};

// ---------------- MANAGER ----------------
export const drawBoss = (g, o = {}) => {
  const { f = {}, tilt = 0, armL, armR, clip: board = true } = o, t = f.turn || 0, S = SKIN.boss;
  for (const k of [-1, 1]) { line(g, `M${k * 50} -320 L${k * 54} -20`, 94); line(g, `M${k * 50} -320 L${k * 54} -20`, 80, '#33343f'); shp(g, P2(`M${k * 54 - 50} 0 Q${k * 54 - 54} -34 ${k * 54} -34 Q${k * 54 + 58} -34 ${k * 54 + 54} 0Z`), '#1f1a22'); }
  const A = (a, sx) => a && arm(g, sx, -520, a.x, a.y, { col: S, w: 48, bend: a.bend ?? sx * .4, sleeve: '#f6f4ee', sl: .38, hand: 31 });
  if (armL && armL.back) A(armL, -132); if (armR && armR.back) A(armR, 132);
  shp(g, P2('M-140 -556 Q0 -606 140 -556 Q176 -420 146 -290 Q0 -256 -146 -290 Q-176 -420 -140 -556Z'), '#f6f4ee', { d: 24, wd: 70, sh: .2 });
  shp(g, P2('M-16 -566 L16 -566 L26 -380 L0 -340 L-26 -380Z'), '#c2272f', { d: 6, wd: 14 }); shp(g, P2('M-52 -584 L0 -556 L-34 -528Z'), '#fff', { lw: 6, sh: 0 }); shp(g, P2('M52 -584 L0 -556 L34 -528Z'), '#fff', { lw: 6, sh: 0 });
  shp(g, rr(46, -500, 84, 38, 7), '#ffd23f', { lw: 6, d: 3, wd: 6 }); g.fillStyle = INK; g.font = '900 20px "DejaVu Sans"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOSS', 88, -480);
  g.save(); g.translate(0, -700); g.rotate(tilt * Math.PI / 180);
  shp(g, rr(-44, 92, 88, 60, 18), S, { d: 6, wd: 16 });
  for (const k of [-1, 1]) if (t * k < .75) shp(g, ell(k * 130 - t * 28, 12, 25, 32), S, { d: 5, wd: 12 });
  const head = P2('M-128 -10 C-128 -106 -76 -146 0 -146 C76 -146 128 -106 128 -10 C136 80 92 136 0 140 C-92 136 -136 80 -128 -10Z'); shp(g, head, S, { d: 20, wd: 60 });
  g.save(); g.clip(head); for (const k of [-1, 1]) { fil(g, `M${k * 140} 20 L${k * 108} 16 Q${k * 96} -30 ${k * 112} -86 L${k * 150} -100Z`, '#231820'); } line(g, 'M-60 -122 Q-20 -96 60 -118', 7, '#231820'); line(g, 'M-64 -112 Q-10 -84 66 -104', 6, '#231820'); g.restore(); line(g, head, 8);
  fil(g, ell(-46, -104, 26, 12, -.4), 'rgba(255,255,255,.55)');
  face(g, 0, 0, 1, { nose: 'L', bw: 17, eyeS: .82, blush: .5, ...f });
  const X = t * 54, Y = 12 + (f.pitch || 0) * 24 + 50; shp(g, P2(`M${X} ${Y - 10} Q${X - 40} ${Y - 26} ${X - 72} ${Y + 16} Q${X - 30} ${Y + 14} ${X} ${Y + 4} Q${X + 30} ${Y + 14} ${X + 72} ${Y + 16} Q${X + 40} ${Y - 26} ${X} ${Y - 10}Z`), '#231820', { lw: 5, d: 3, wd: 6, sh: 0 });
  g.restore();
  if (board && armL) { g.save(); g.translate(armL.x - 6, armL.y - 44); g.rotate(-.12); shp(g, rr(-62, -84, 124, 160, 10), '#a5683a'); shp(g, rr(-50, -66, 100, 130, 4), '#fffaf0', { lw: 4, sh: .1 }); for (let i = 0; i < 5; i++) line(g, `M-36 ${-42 + i * 22} L${30 - (i % 2) * 18} ${-42 + i * 22}`, 5, '#9a90a8'); shp(g, rr(-24, -94, 48, 24, 6), '#b8bcc8', { lw: 5 }); g.restore(); }
  if (armL && !armL.back) A(armL, -132); if (armR && !armR.back) A(armR, 132);
};

// ---------------- PROPS ----------------
export const drawSlice = (g, s = 1) => { // plate with cake slice and frosting flower, centred
  g.save(); g.scale(s, s); shp(g, ell(0, 44, 118, 30), '#ffffff', { d: 6, wd: 14, sh: .15 }); fil(g, ell(0, 41, 82, 17), '#dfe6f5');
  shp(g, P2('M-74 -20 L62 -42 L78 -18 L78 34 L-66 44Z'), '#ffe2a6', { d: 8, wd: 20 }); shp(g, P2('M-70 6 L78 -4 L78 8 L-69 20Z'), '#ff6f7f', { lw: 4, sh: 0, rim: 0 });
  shp(g, P2('M-82 -22 L58 -62 Q88 -52 86 -20 Q74 -4 62 -16 Q48 4 32 -10 Q16 10 0 -6 Q-16 12 -32 -4 Q-56 10 -82 -22Z'), '#ff9ec4', { d: 6, wd: 14 }); flowerG(g, 22, -62, 32, '#ff4f6d', '#ffe066'); shp(g, P2('M50 -50 Q84 -74 88 -44 Q68 -34 50 -50Z'), '#3eb06a', { lw: 5, d: 3, wd: 6 }); g.restore();
};
/** close-up: the suit's forearm, the glove sliding off (k 0..1) and the bracelet on the wrist */
export const drawWrist = (g, k, { pull = 0, small = 0 } = {}) => { // centred 0,0 ; arm comes from the upper left
  const slide = 250 * k; g.save(); g.rotate(Math.PI / 2 - .06);
  shp(g, P2('M-620 -128 L-150 -112 Q-112 0 -150 112 L-620 128Z'), FUR, { d: 26, wd: 70, lw: 11 });
  shp(g, rr(-176, -122, 56, 244, 26), FUR2, { d: 10, wd: 24, lw: 11 });
  shp(g, P2('M-126 -76 Q20 -62 130 -72 L250 -78 L250 78 L130 72 Q20 62 -126 76Z'), SKIN.tatay, { d: 20, wd: 50, lw: 11 });
  
  g.save(); g.translate(-26, 0); bracelet(g, 0, 0, Math.PI / 2 + Math.PI, 178, true); g.restore();
  g.save(); g.translate(slide, slide * .12); g.rotate(k * .16);
  const gl = P2('M-116 -108 Q-60 -122 40 -112 Q120 -150 214 -116 Q300 -96 306 -40 Q330 6 304 44 Q296 104 214 112 Q120 142 40 112 Q-60 122 -116 108 Q-88 0 -116 -108Z'); shp(g, gl, CREAM, { d: 24, wd: 64, lw: 11 }); line(g, 'M306 -38 Q250 -48 206 -34', 9); line(g, 'M304 42 Q250 40 206 34', 9); line(g, 'M-82 -110 Q-54 0 -82 110', 8, 'rgba(120,80,60,.6)');
  if (small) { for (const [x, y, r] of [[-70, -92, .5], [-60, 96, -.5]]) { g.save(); g.translate(x - (1 - small) * 60, y * (1 + (1 - small))); g.rotate(r); for (let i = 0; i < 3; i++) shp(g, ell(26 + i * 6, -26 + i * 26, 34, 15), SKIN.tala, { d: 5, wd: 10, lw: 8 }); shp(g, ell(-14, 0, 44, 46), SKIN.tala, { d: 8, wd: 20, lw: 9 }); g.restore(); } }
  g.restore(); g.restore();
};
export const drawDrop = (g, t) => { const s = 1; shp(g, P2(`M0 ${-34 * s} Q24 6 0 26 Q-24 6 0 -34Z`), '#9fdcff', { lw: 6, sh: .1, d: 4, wd: 8 }); fil(g, ell(-6, 4, 4, 8), '#fff'); };
/** the view from inside the mascot's head: dark padding, mouth-shaped window with mesh */
export const drawPOV = (g, b = 0) => { // 540 x 960 space, centred
  const m = P2(`M-238 ${-196 + b} Q0 ${-128 + b} 238 ${-196 + b} Q246 ${150 + b} 0 ${196 + b} Q-246 ${150 + b} -238 ${-196 + b}Z`); const all = new Path2D(); all.rect(-420, -640, 840, 1280); all.addPath(m);
  g.fillStyle = '#120a1c'; g.fill(all, 'evenodd'); g.save(); const out = new Path2D(); out.rect(-420, -640, 840, 1280); out.addPath(m); g.clip(out, 'evenodd');
  g.strokeStyle = 'rgba(96,84,150,.35)'; g.lineWidth = 5; for (let i = -9; i < 10; i++) { g.beginPath(); g.moveTo(i * 78 - 520, -640); g.quadraticCurveTo(i * 60, 0, i * 78 + 520, 640); g.moveTo(i * 78 + 520, -640); g.quadraticCurveTo(i * 60, 0, i * 78 - 520, 640); g.stroke(); }
  g.lineWidth = 60; g.strokeStyle = 'rgba(255,170,90,.16)'; g.stroke(m); g.lineWidth = 26; g.strokeStyle = 'rgba(255,190,110,.28)'; g.stroke(m); g.restore();
  g.save(); g.clip(m); g.strokeStyle = 'rgba(16,8,26,.34)'; g.lineWidth = 2.4; for (let i = -22; i < 23; i++) { g.beginPath(); g.moveTo(i * 15, -260); g.lineTo(i * 15, 260); g.moveTo(-300, i * 15 + b); g.lineTo(300, i * 15 + b); g.stroke(); } g.restore(); g.strokeStyle = '#080410'; g.lineWidth = 10; g.stroke(m);
};
export const drawGlow = (g, col = '255,210,130') => { const c = g.canvas.width / 2; g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, `rgba(${col},.85)`); gr.addColorStop(.35, `rgba(${col},.32)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 2 * c, 2 * c); };
export const drawConf = (g, t) => { const cols = ['#ff5f6d', '#ffd23f', '#3ec6a8', '#5aa9ff', '#ff8ad1', '#fff']; for (let i = 0; i < 90; i++) { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, b = Math.abs(Math.sin(i * 78.233) * 12345.6) % 1; const x = (a - .5) * 560 + 16 * Math.sin(t * 3 + i), y = -540 + ((b * 1080 + t * (130 + 90 * a)) % 1080); g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.fillStyle = cols[i % 6]; g.fillRect(-7, -4, 14, 8 * Math.abs(Math.cos(t * 5 + i)) + 1); g.restore(); } };
