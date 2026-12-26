// "Ang Plato ni Buboy" original cast, drawn on canvas. Units: feet at (0,0), y up is negative, 1 unit = 2 mm.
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
  const c = { ...DUR, ...(o.pal || {}) }, BT = c.boots, { tilt = 0, lean = 0, hx = 0, hy = 0, squash = 0, armL, armR, hat = true, f = {} } = o, t = f.turn || 0;
  g.save(); g.scale(1 + squash * .5, 1 - squash);
  leg(g, -34, -130, -18, 30, c.skin, '#e8404c', -3); leg(g, 34, -130, -18, 30, c.skin, '#e8404c', 3);
  if (BT) for (const k of [-1, 1]) shp(g, P2(`M${k * 34 - 25} -96 L${k * 34 + 25} -96 L${k * 34 + 23} -34 Q${k * 34 + 23 + (k > 0 ? 18 : 0)} -22 ${k * 34 + 24 + (k > 0 ? 16 : 0)} 0 L${k * 34 - 24 - (k < 0 ? 16 : 0)} 0 Q${k * 34 - 23 - (k < 0 ? 18 : 0)} -22 ${k * 34 - 23} -34Z`), BT, { d: 8, wd: 18 });
  else if (!c.barefoot) for (const x of [-34, 34]) { g.fillStyle = '#fff'; g.fillRect(x - 15, -52, 30, 14); }
  g.save(); g.rotate(lean * Math.PI / 180);
  const back = (A, sx) => A && A.back && arm(g, sx, -272, A.x, A.y, { col: c.skin, w: 30, bend: A.bend ?? sx * .5, sleeve: c.dress, sl: .3, hand: 23, point: A.point });
  back(armL, -58); back(armR, 58);
  if (c.style === 'short') { shp(g, rr(-66, -170, 132, 62, 14), '#38507e'); { const sp = P2('M-62 -300 Q0 -322 62 -300 L74 -142 Q0 -126 -74 -142Z'); shp(g, sp, c.dress); if (c.stripe) { g.save(); g.clip(sp); for (const y of [-262, -214, -166]) line(g, `M-90 ${y} Q0 ${y + 14} 90 ${y}`, 17, c.stripe); g.restore(); line(g, sp, 8); } } fil(g, 'M-20 -306 L0 -268 L20 -306Z', c.dress2); line(g, 'M-20 -306 L0 -268 L20 -306', 6); }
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
  if (c.style === 'bob') shp(g, P2('M-140 -20 Q-164 140 -112 178 Q0 200 112 178 Q164 140 140 -20Z'), c.hair);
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


// ---------------- THE FAMILY ----------------
export const BUBOY = { skin: '#c07a4c', hair: '#20131a', hairHi: '#5b3a48', dress: '#ffcf3f', dress2: '#fff3c9', stripe: '#2f8fd6', style: 'short', boots: '#e23b3b' };
export const NENE = { skin: '#c9845a', hair: '#2a1620', hairHi: '#6b3f52', dress: '#ff8fb0', dress2: '#fff0f4', bow: '#8a6be0', style: 'bob' };
const NS = '#c4835a', DR = '#2fa39a';
/** Nanay: low bun, floral daster. */
export const drawNanay = (g, o = {}) => {
  const { f = {}, tilt = 0, armL, armR, lean = 0, hx = 0, hy = 0, heldF } = o, t = f.turn || 0;
  leg(g, -40, -200, -16, 38, NS, '#6a4fb0'); leg(g, 40, -200, -16, 38, NS, '#6a4fb0');
  g.save(); g.rotate(lean * Math.PI / 180);
  const A = (a, sx) => a && arm(g, sx, -500, a.x, a.y, { col: NS, w: 40, bend: a.bend ?? sx * .45, sleeve: DR, sl: .34, hand: 27, fingers: a.fingers !== false });
  if (armL && armL.back) A(armL, -98); if (armR && armR.back) A(armR, 98);
  const b = P2('M-102 -536 Q0 -578 102 -536 Q122 -430 106 -380 Q142 -270 146 -140 Q0 -108 -146 -140 Q-142 -270 -106 -380 Q-122 -430 -102 -536Z'); shp(g, b, DR, { d: 20, wd: 56 }); g.save(); g.clip(b);
  for (let i = 0; i < 24; i++) { const x = ((i * 89) % 300) - 150, y = -520 + ((i * 67) % 390); fil(g, ell(x, y, 9, 9), '#fff2c9'); for (let k = 0; k < 4; k++) fil(g, ell(x + 11 * Math.cos(k * 1.57 + i), y + 11 * Math.sin(k * 1.57 + i), 6.5, 6.5), i % 2 ? '#ffb35c' : '#ff7f8a'); fil(g, ell(x, y, 5, 5), '#fff2c9'); }
  line(g, 'M-150 -146 Q0 -114 150 -146', 14, '#fff2c9'); g.restore(); line(g, b, 8);
  shp(g, P2('M-52 -556 Q0 -492 52 -556 Q0 -580 -52 -556Z'), NS, { lw: 6, d: 4, wd: 10 }); shp(g, rr(-32, -590, 64, 52, 16), NS, { d: 6, wd: 14 });
  g.save(); g.translate(hx, -680 + hy); g.rotate(tilt * Math.PI / 180);
  shp(g, ell(-t * 60 + 4, 104 - Math.abs(t) * 40, 52, 44), '#2b1a22', { d: 8, wd: 20, rim: .12 });
  shp(g, P2('M-126 -10 C-134 -112 -74 -142 0 -142 C74 -142 134 -112 126 -10 Q132 62 92 92 L-92 92 Q-132 62 -126 -10Z'), '#2b1a22', { rim: .12 });
  for (const k of [-1, 1]) if (t * k < .75) { shp(g, ell(k * 116 - t * 26, 18, 19, 25), NS, { lw: 7, d: 5, wd: 10 }); fil(g, ell(k * 118 - t * 26, 46, 7, 7), '#ffe066'); }
  const head = P2('M-116 -20 C-118 -92 -70 -122 0 -122 C70 -122 118 -92 116 -20 C115 58 72 114 0 118 C-72 114 -115 58 -116 -20Z'); shp(g, head, NS, { d: 18, wd: 50 });
  face(g, 0, 0, .95, { lash: true, lip: '#c24a55', browCol: '#2b1a22', blush: .4, eyeS: .92, bw: 10, ...f });
  g.save(); g.clip(head); const s = t * 26, h = `M-140 26 Q-108 -14 -96 -46 Q-40 -58 ${-14 + s} -112 Q${40 + s} -62 98 -46 Q108 -14 140 26 L140 -150 L-140 -150Z`; fil(g, h, '#2b1a22'); line(g, h, 7); line(g, `M${-8 + s} -112 Q48 -84 100 -58`, 7, '#8d8492'); line(g, 'M-84 -74 Q-52 -96 -30 -104', 8, '#5f3f4d'); g.restore(); line(g, head, 8);
  g.restore();
  if (armL && !armL.back) A(armL, -98); if (armR && !armR.back) A(armR, 98); if (heldF) heldF(g);
  g.restore();
};
/** Bantay: old brown askal, sitting. o: wag, tilt, happy, look */
export const drawDog = (g, { wag = 0, tilt = 0, happy = 0, lx = 0, bark = 0, wet = 0 } = {}) => {
  const B = '#b8763f', L = '#f3dfbd', D = '#7a4526';
  g.save(); g.translate(92, -60); g.rotate(wag); const tl = P2('M-16 18 Q60 10 66 -66 Q70 -104 46 -100 Q30 -58 -20 -28Z'); shp(g, tl, B, { d: 6, wd: 16 }); g.restore();
  shp(g, P2('M-86 -196 Q0 -236 86 -196 Q132 -90 116 -8 Q0 14 -116 -8 Q-132 -90 -86 -196Z'), B, { d: 16, wd: 44 }); shp(g, ell(0, -96, 56, 78), L, { d: 8, wd: 22, lw: 6 });
  for (const k of [-1, 1]) { line(g, `M${k * 46} -130 L${k * 42} -14`, 50); line(g, `M${k * 46} -130 L${k * 42} -14`, 37, B); shp(g, ell(k * 46, -8, 34, 19), L, { lw: 7, d: 4, wd: 10 }); }
  shp(g, P2('M-78 -206 Q0 -168 78 -206 L74 -182 Q0 -144 -74 -182Z'), '#e23b3b', { lw: 6, d: 4, wd: 10 }); shp(g, ell(0, -156, 15, 15), '#ffd23f', { lw: 5, d: 3, wd: 6 });
  g.save(); g.translate(0, -272); g.rotate(tilt * Math.PI / 180);
  const h = P2('M-104 -14 C-108 -84 -60 -106 0 -106 C60 -106 108 -84 104 -14 C102 56 60 84 0 86 C-60 84 -102 56 -104 -14Z'); shp(g, h, B, { d: 14, wd: 42 }); g.save(); g.clip(h); fil(g, 'M-24 -110 Q0 -60 -8 -20 L30 -20 Q22 -70 30 -110Z', L); g.restore(); line(g, h, 8);
  for (const k of [-1, 1]) shp(g, P2(`M${k * 62} -94 Q${k * 132} -110 ${k * 138} -20 Q${k * 134} 34 ${k * 104} 26 Q${k * 92} -30 ${k * 62} -94Z`), D, { d: 7, wd: 18 });
  shp(g, P2('M-58 26 C-58 -8 -30 -16 0 -16 C30 -16 58 -8 58 26 C56 62 30 72 0 72 C-30 72 -56 62 -58 26Z'), L, { lw: 6, d: 6, wd: 16 });
  for (const k of [-1, 1]) eye(g, k * 48, -34, .74, { kind: happy ? 'happy' : 'open', lx, ly: -.2, wet, iris: '#4a2412' }, k);
  shp(g, P2('M-20 -4 Q0 -14 20 -4 Q14 18 0 20 Q-14 18 -20 -4Z'), '#2a1620', { lw: 5, d: 3, wd: 6 });
  if (bark > .1 || happy) { const q = P2(`M-24 36 Q0 44 24 36 Q20 ${58 + bark * 16} 0 ${62 + bark * 16} Q-20 ${58 + bark * 16} -24 36Z`); fil(g, q, '#5d1322'); g.save(); g.clip(q); fil(g, ell(0, 62, 13, 14), '#ef6f7c'); g.restore(); line(g, q, 6); } else line(g, 'M0 20 L0 32 M-20 36 Q-10 44 0 32 Q10 44 20 36', 6);
  g.restore();
};
/** plate of Filipino-style spaghetti; k = 1 full .. 0 eaten */
export const drawSpag = (g, k = 1) => {
  shp(g, ell(0, 0, 128, 46), '#ffffff', { d: 8, wd: 18, sh: .14 }); line(g, ell(0, -3, 94, 30), 5, '#8fb7e8');
  if (k > .5) { const h = P2('M-84 -8 Q-74 -64 -28 -74 Q0 -96 34 -74 Q78 -62 84 -8 Q0 26 -84 -8Z'); shp(g, h, '#f2b04c', { d: 8, wd: 20 }); g.save(); g.clip(h); for (let i = 0; i < 9; i++) line(g, `M${-90 + i * 18} 10 Q${-60 + i * 16} ${-70 + (i % 3) * 14} ${-20 + i * 14} ${-10 - (i % 2) * 20}`, 5, '#c97f28'); g.restore(); line(g, h, 8);
    shp(g, P2('M-56 -44 Q-44 -80 0 -88 Q48 -82 58 -44 Q46 -26 30 -38 Q14 -18 -4 -34 Q-24 -16 -36 -34 Q-50 -28 -56 -44Z'), '#e8402f', { d: 6, wd: 16 }); for (const [x, y, r] of [[-28, -54, .3], [16, -62, -.4], [34, -48, .5], [-4, -76, 0]]) shp(g, ell(x, y, 15, 9, r), '#ff8a7a', { lw: 5, d: 3, wd: 6 }); for (const [x, y] of [[-10, -58], [6, -48], [-40, -44], [44, -60], [24, -76]]) fil(g, ell(x, y, 5, 3.5, x), '#ffe48a'); }
  else { for (const [x, y, a, b] of [[-40, -4, 26, 7], [30, 6, 34, 8], [2, -8, 18, 5]]) fil(g, ell(x, y, a, b), 'rgba(232,64,47,.65)'); line(g, 'M-52 6 Q-34 -8 -14 6', 6, '#f2b04c'); }
};
export const drawFork = (g) => { line(g, 'M0 -70 L0 60', 19); line(g, 'M0 -70 L0 60', 9, '#d5dbe8'); for (const x of [-12, 0, 12]) { line(g, `M${x} -106 L${x} -74`, 13); line(g, `M${x} -106 L${x} -74`, 6, '#d5dbe8'); } line(g, 'M-14 -74 Q0 -62 14 -74', 12, '#d5dbe8'); };
/** framed photo of Buboy with a black ribbon (0,0 = bottom centre) */
export const drawPhoto = (g) => { shp(g, rr(-110, -286, 220, 286, 10), '#8a5230', { d: 10, wd: 22 }); const w = rr(-88, -264, 176, 242, 4); shp(g, w, '#bfe3f2', { lw: 6, sh: 0, rim: 0 }); g.save(); g.clip(w); fil(g, ell(0, -20, 130, 60), '#8fcf8a'); g.save(); g.translate(0, 74); g.scale(.6, .6); drawTala(g, { pal: BUBOY, hat: false, f: { mood: 1, kind: 'happy', m: .4 } }); g.restore(); g.restore(); line(g, w, 6);
  g.save(); g.beginPath(); g.rect(-114, -290, 228, 294); g.clip(); g.beginPath(); g.moveTo(40, -292); g.lineTo(116, -210); g.lineTo(116, -172); g.lineTo(4, -292); g.closePath(); g.fillStyle = '#17101a'; g.fill(); g.restore(); };
