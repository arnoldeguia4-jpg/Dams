// Cast for "The Messy Desk That Saved Millions": outfits, props, effect drawings, the petri dish surface.
import { Pen, bodyFront, INK, SKIN, SKINS, KID, PARENT, townsfolk, mix, shade, fxBurst, fxPuff, fxStars } from './toonbase.js';
export { Pen, INK, fxBurst, fxPuff, fxStars };

const COAT = '#f1eee4';
const labcoat = (tie = '#b0283a') => (p, c) => {
  const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 11 * u, chin + 1 * u], [tcx, chin + 0.36 * HH], [tcx + 11 * u, chin + 1 * u]], '#dfe6ee', 2 * u);
  p.stroke([[tcx - 15 * u, chin + 2 * u], [tcx - 2 * u, chin + 0.5 * HH]], 2.6 * u);
  p.stroke([[tcx + 15 * u, chin + 2 * u], [tcx + 2 * u, chin + 0.5 * HH]], 2.6 * u);
  const y = chin + 5 * u;
  if (tie) {
    p.poly([[tcx, y], [tcx - 10 * u, y - 5 * u], [tcx - 10 * u, y + 5 * u]], tie, 1.8 * u);
    p.poly([[tcx, y], [tcx + 10 * u, y - 5 * u], [tcx + 10 * u, y + 5 * u]], tie, 1.8 * u);
    p.dot(tcx, y, 3 * u, tie); p.ell(tcx, y, 3 * u, 3 * u, null, 1.5 * u);
  }
  p.poly([[tcx + 12 * u, chin + 0.62 * HH], [tcx + 26 * u, chin + 0.62 * HH], [tcx + 26 * u, chin + 0.74 * HH], [tcx + 12 * u, chin + 0.74 * HH]], null, 2 * u);
  p.stroke([[tcx + 16 * u, chin + 0.62 * HH], [tcx + 16 * u, chin + 0.55 * HH]], 2.2 * u, '#3060b0');
};
const medal = (p, c) => {
  const { tcx, chin, HH, u } = c;
  p.stroke([[tcx - 14 * u, chin], [tcx, chin + 0.42 * HH], [tcx + 14 * u, chin]], 4 * u, '#2d58b8');
  p.ell(tcx, chin + 0.48 * HH, 9 * u, 9 * u, '#f2c440', 2.2 * u);
  p.ell(tcx, chin + 0.48 * HH, 5 * u, 5 * u, null, 1.4 * u);
};
const glasses = (p, h) => {
  const { cx, hc, u, facing } = h, fx = cx + 7 * u * facing;
  for (const s of [-1, 1]) p.ell(fx + s * 13 * u, hc, 10 * u, 9 * u, null, 2.4 * u);
  p.stroke([[fx - 3 * u, hc - 1 * u], [fx + 3 * u, hc - 1 * u]], 2.2 * u);
};
const boater = (p, h) => {
  const { cx, crown, HH, W, u } = h, y = crown + 0.2 * HH;
  p.poly([[cx - 0.3 * W, y], [cx - 0.28 * W, y - 0.24 * HH], [cx + 0.28 * W, y - 0.24 * HH], [cx + 0.3 * W, y]], '#e8cf86', 4 * u);
  p.band([[cx - 0.29 * W, y - 0.07 * HH], [cx + 0.29 * W, y - 0.07 * HH]], '#2b3b7a', 0.06 * HH, 1.2 * u);
  p.ell(cx, y + 1 * u, 0.5 * W, 0.06 * HH, '#e2c477', 4 * u);
};

const beret = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx + 0.05 * W, crown + 0.1 * HH, 0.34 * W, 0.11 * HH, '#22222a', 4 * u, 180, 360); p.ell(cx + 0.05 * W, crown + 0.1 * HH, 0.34 * W, 0.03 * HH, '#22222a', 3 * u); p.stroke([[cx + 0.05 * W, crown - 0.01 * HH], [cx + 0.07 * W, crown - 0.05 * HH]], 3 * u); };
const bowler = (p, h) => { const { cx, crown, HH, W, u } = h, y = crown + 0.2 * HH; p.ell(cx, y - 0.08 * HH, 0.28 * W, 0.2 * HH, '#2a2622', 4 * u, 180, 360); p.ell(cx, y, 0.42 * W, 0.05 * HH, '#2a2622', 4 * u); };
const tophat = (p, h) => { const { cx, crown, HH, W, u } = h, y = crown + 0.2 * HH; p.poly([[cx - 0.3 * W, y], [cx - 0.3 * W, y - 0.75 * HH], [cx + 0.3 * W, y - 0.75 * HH], [cx + 0.3 * W, y]], '#24222a', 4 * u); p.band([[cx - 0.3 * W, y - 0.1 * HH], [cx + 0.3 * W, y - 0.1 * HH]], '#7a2a2a', 0.1 * HH, 1 * u); p.ell(cx, y, 0.46 * W, 0.05 * HH, '#24222a', 4 * u); };
const stripes = (p, c) => { const { tcx, chin, HH, u } = c; for (let i = 1; i < 5; i++) p.stroke([[tcx - 30 * u, chin + i * 0.17 * HH], [tcx + 30 * u, chin + i * 0.17 * HH]], 3.4 * u, '#2b4c9a'); p.poly([[tcx - 12 * u, chin + 2 * u], [tcx + 12 * u, chin + 2 * u], [tcx + 18 * u, chin + 0.12 * HH], [tcx - 18 * u, chin + 0.12 * HH]], '#d0303a', 1.4 * u); };
const suit = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 10 * u, chin], [tcx, chin + 0.3 * HH], [tcx + 10 * u, chin]], '#ffffff', 2 * u); p.poly([[tcx - 4 * u, chin + 3 * u], [tcx + 4 * u, chin + 3 * u], [tcx + 6 * u, chin + 0.45 * HH], [tcx, chin + 0.52 * HH], [tcx - 6 * u, chin + 0.45 * HH]], col, 2 * u); };
export const OUT = {
  french: { o: { jacket: '#f2efe6', pants: '#3b3f52', boots: '#2a2220', hat: 'hair', hair: '#2a201a', skin: SKINS[0], moustache: '#2a201a', buttons: '#f2efe6' }, extra: stripes, head: beret, seed: 5 },
  yank: { o: { jacket: '#3a3a5a', pants: '#2a2a34', boots: '#1d1a1a', hat: 'hair', hair: '#c9b08a', skin: SKINS[1], buttons: '#d9b45a', moustache: '#c9b08a' }, extra: suit('#c0353a'), head: tophat, seed: 9 },
  sen1: { o: { jacket: '#2e2e3a', pants: '#24242c', boots: '#1d1a1a', hat: 'hair', hair: '#d0d0d0', skin: SKINS[0], buttons: '#8a8a96', moustache: '#d0d0d0', build: 'stout' }, extra: suit('#2b4c9a'), seed: 13 },
  sen2: { o: { jacket: '#4a3a2a', pants: '#2c2c36', boots: '#1d1a1a', hat: 'hair', hair: '#5a3b2a', skin: SKINS[2], buttons: '#8a8a96' }, extra: suit('#7a2a2a'), head: glasses, seed: 17 },
  eng1: { o: { jacket: '#8a6a44', pants: '#4a4038', boots: '#2a2220', hat: 'hair', hair: '#3a2a20', skin: SKINS[1], buttons: '#5a3a22' }, extra: suit('#2f5a3a'), head: bowler, seed: 21 },
  eng2: { o: { jacket: '#5a6a7a', pants: '#3b3f52', boots: '#2a2220', hat: 'hair', hair: '#a8622e', skin: SKINS[0], buttons: '#d9d4c4', moustache: '#a8622e' }, extra: suit('#c9a040'), head: glasses, seed: 25 },
  painter: { o: { jacket: '#f2efe6', pants: '#f2efe6', boots: '#4a3020', hat: 'cap', cap: '#f2efe6', skin: SKINS[2] }, seed: 29 },
};
export const crowd = (v) => ({ o: townsfolk(v), seed: 40 + v });

// arm poses: [elbow dx, elbow dy, hand dx, hand dy, front?] in u from the shoulder, x mirrored per side
export const ARM = {
  hang: [14, 45, 17, 86], up: [16, -28, 22, -82], point: [32, -2, 64, -14], hip: [28, 28, 6, 52],
  shrug: [30, 14, 44, -12], hold: [18, 42, -6, 52, true], holdHi: [20, 30, -4, 20, true], chin: [18, 42, -14, -4, true],
  reach: [30, 20, 58, 30, true], lift: [22, 4, 10, -40, true], cheer: [20, -30, 34, -80], scrub: [26, 20, 2, 30, true],
  wave: [22, -20, 34, -66], sign: [16, -10, 4, -70, true], shake: [30, -10, 40, -50],
};

// ---------------- props held in the hand ----------------
export const PROP = {
  dish: (p, x, y, u, fill = '#e9d98a') => { p.ell(x, y - 6 * u, 20 * u, 7 * u, '#cfe9ef', 2.2 * u); p.ell(x, y - 7 * u, 15 * u, 4.5 * u, fill, 0); p.dot(x, y, 5.5 * u); },
  mouldDish: (p, x, y, u) => { PROP.dish(p, x, y, u); p.ell(x + 3 * u, y - 8 * u, 6 * u, 3 * u, '#5fae8f', 1.4 * u); },
  bigMould: (p, x, y, u) => { p.ell(x, y - 14 * u, 44 * u, 16 * u, '#cfe9ef', 3 * u); p.ell(x, y - 16 * u, 36 * u, 11 * u, '#ead593', 0); for (const [dx, dy] of [[-24, -14], [22, -20], [26, -12], [-18, -22], [8, -10]]) p.dot(x + dx * u, y + dy * u, 2.6 * u, '#d9b440'); p.ell(x - 4 * u, y - 17 * u, 14 * u, 6 * u, '#4fae8c', 2 * u); p.ell(x - 4 * u, y - 17 * u, 22 * u, 8.5 * u, null, 1.2 * u); p.dot(x, y, 5.5 * u); },
  suitcase: (p, x, y, u) => { p.poly([[x - 24 * u, y + 6 * u], [x + 24 * u, y + 6 * u], [x + 24 * u, y + 40 * u], [x - 24 * u, y + 40 * u]], '#8a4a2a', 3 * u); p.stroke([[x - 8 * u, y + 6 * u], [x - 6 * u, y], [x + 6 * u, y], [x + 8 * u, y + 6 * u]], 3 * u); p.stroke([[x - 24 * u, y + 20 * u], [x + 24 * u, y + 20 * u]], 2 * u, '#d9b45a'); p.dot(x, y, 5.5 * u); },
  flask: (p, x, y, u, juice = '#f0c93a') => { p.poly([[x - 5 * u, y - 44 * u], [x + 5 * u, y - 44 * u], [x + 5 * u, y - 26 * u], [x + 18 * u, y + 4 * u], [x - 18 * u, y + 4 * u], [x - 5 * u, y - 26 * u]], '#d8eef3', 2.4 * u); p.poly([[x - 12 * u, y - 10 * u], [x + 12 * u, y - 10 * u], [x + 17 * u, y + 2 * u], [x - 17 * u, y + 2 * u]], juice, 1.4 * u); p.dot(x, y - 4 * u, 5.5 * u); },
  vial: (p, x, y, u) => { p.poly([[x - 4 * u, y - 30 * u], [x + 4 * u, y - 30 * u], [x + 4 * u, y + 2 * u], [x - 4 * u, y + 2 * u]], '#d8eef3', 2 * u); p.poly([[x - 3 * u, y - 4 * u], [x + 3 * u, y - 4 * u], [x + 3 * u, y + 1 * u], [x - 3 * u, y + 1 * u]], '#f0c93a', 0); p.dot(x, y - 6 * u, 5 * u); },
  brush: (p, x, y, u) => { p.band([[x, y], [x + 20 * u, y - 26 * u]], '#9a6a3a', 5 * u, 1.5 * u, 'round'); p.poly([[x + 12 * u, y - 36 * u], [x + 34 * u, y - 20 * u], [x + 28 * u, y - 12 * u], [x + 6 * u, y - 28 * u]], '#c9a45a', 2 * u); for (let i = 0; i < 4; i++) p.stroke([[x + 9 * u + i * 6 * u, y - 31 * u + i * 4 * u], [x + 5 * u + i * 6 * u, y - 25 * u + i * 4 * u]], 2 * u); p.dot(x, y, 5.5 * u); },
  bucket: (p, x, y, u) => { p.poly([[x - 18 * u, y + 2 * u], [x + 18 * u, y + 2 * u], [x + 14 * u, y + 36 * u], [x - 14 * u, y + 36 * u]], '#9aa3a8', 2.6 * u); p.ell(x, y + 2 * u, 18 * u, 5 * u, '#e7d36a', 2.2 * u); p.dot(x, y, 5.5 * u); },
  ladle: (p, x, y, u) => { p.band([[x, y], [x - 6 * u, y + 50 * u]], '#8d949c', 3 * u, 1.2 * u, 'round'); p.ell(x - 7 * u, y + 54 * u, 9 * u, 5 * u, '#8d949c', 2 * u); p.dot(x, y, 5.5 * u); },
  plaster: (p, x, y, u) => { p.poly([[x - 12 * u, y - 4 * u], [x + 12 * u, y - 4 * u], [x + 12 * u, y + 4 * u], [x - 12 * u, y + 4 * u]], '#f0c8a0', 1.6 * u); p.dot(x, y, 5.5 * u); },
  magnifier: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 10 * u, y - 20 * u]], '#6a4a2e', 4 * u, 1.2 * u, 'round'); p.ell(x + 16 * u, y - 34 * u, 15 * u, 15 * u, 'rgba(200,235,255,0.7)', 3 * u); p.dot(x, y, 5.5 * u); },
  brush: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 4 * u, y - 30 * u]], '#8a5a34', 4 * u, 1.2 * u, 'round'); p.poly([[x - 6 * u, y - 30 * u], [x + 14 * u, y - 30 * u], [x + 12 * u, y - 46 * u], [x - 4 * u, y - 46 * u]], '#c87a3a', 2 * u); p.dot(x, y, 5.5 * u); },
  bucket: (p, x, y, u) => { p.poly([[x - 16 * u, y + 2 * u], [x + 16 * u, y + 2 * u], [x + 13 * u, y + 32 * u], [x - 13 * u, y + 32 * u]], '#9aa3a8', 2.4 * u); p.ell(x, y + 2 * u, 16 * u, 4.5 * u, '#c87a3a', 2 * u); p.dot(x, y, 5.5 * u); },
  gavel: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 18 * u, y - 24 * u]], '#6a4a2e', 4 * u, 1.2 * u, 'round'); p.poly([[x + 8 * u, y - 36 * u], [x + 32 * u, y - 22 * u], [x + 26 * u, y - 12 * u], [x + 2 * u, y - 26 * u]], '#5a3a22', 2 * u); p.dot(x, y, 5.5 * u); },
  protest: (p, x, y, u) => { p.band([[x, y + 30 * u], [x, y - 60 * u]], '#8a5a34', 3.5 * u, 1.2 * u, 'round'); p.poly([[x - 34 * u, y - 100 * u], [x + 34 * u, y - 100 * u], [x + 34 * u, y - 56 * u], [x - 34 * u, y - 56 * u]], '#f6ecd2', 2.4 * u); const g = p.g; g.save(); g.fillStyle = '#c0353a'; g.font = `900 ${11 * u}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HANDS OFF', x, y - 86 * u); g.fillText('LIBERTY!', x, y - 70 * u); g.restore(); p.dot(x, y, 5.5 * u); },
  moneybag: (p, x, y, u) => { p.poly([[x - 16 * u, y + 2 * u], [x + 16 * u, y + 2 * u], [x + 22 * u, y + 30 * u], [x + 12 * u, y + 40 * u], [x - 12 * u, y + 40 * u], [x - 22 * u, y + 30 * u]], '#c9a46a', 2.4 * u); const g = p.g; g.save(); g.fillStyle = '#2a7a3a'; g.font = `900 ${20 * u}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', x, y + 24 * u); g.restore(); p.dot(x, y, 5.5 * u); },
  none: (p, x, y, u) => {},
};

/** draw a character card (600 x 1000 design units) */
export const drawChar = (g, s) => {
  const C = s.who;
  g.save(); g.scale(g.canvas.width / 600, g.canvas.height / 1000);
  if (s.flipX) { g.translate(600, 0); g.scale(-1, 1); }
  const p = new Pen(g);
  bodyFront(p, C.o, {
    phase: s.phase || 0, expr: s.expr || 'neutral', mode: s.mode || 'stand', look: s.look || 0, blink: s.blink || 0, lift: 50,
    tilt: s.tilt || 0, headTilt: s.headTilt || 0, wave: s.wave, facing: s.facing || 0, seed: C.seed || 1,
    armL: s.armL, armR: s.armR,
    extra: C.extra, headExtra: (pp, h) => { if (C.head) C.head(pp, h); if (s.head) s.head(pp, h); },
    hold: (pp, h) => {
      if (s.propR && h.R) (PROP[s.propR] || PROP.none)(pp, h.R[0], h.R[1], h.u);
      if (s.propL && h.L) (PROP[s.propL] || PROP.none)(pp, h.L[0], h.L[1], h.u);
      if (s.knee) { const u = h.u; pp.ell(300 - 22 * u, 975 - 0.55 * 94 * u, 7 * u, 5 * u, s.knee, 1.4 * u); }
    },
  });
  g.restore();
};

// ---------------- effect drawings (canvas size given per call) ----------------
/** germ: spiky purple blob with an angry face, on a 400 x 400 canvas; pop 0..1 shrinks it */
export const drawGerm = (g, { seed = 1, t = 0, pop = 0, expr = 'angry', col = '#8a4fc2' }) => {
  const p = new Pen(g); g.save(); g.scale(g.canvas.width / 400, g.canvas.height / 400);
  const k = 1 - pop, cx = 200, cy = 220 + 6 * Math.sin(t * 9 + seed);
  if (k > 0.02) {
    const pts = [];
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, r = (i % 3 === 0 ? 150 : 118) * k * (1 + 0.04 * Math.sin(t * 7 + i + seed)); pts.push([cx + r * Math.cos(a), cy + r * 0.92 * Math.sin(a)]); }
    p.poly(pts, col, 10 * k);
    if (k > 0.4) {
      const u = 1.6 * k;
      for (const s of [-1, 1]) {
        p.ell(cx + s * 34 * u, cy - 8 * u, 14 * u, 16 * u, '#ffffff', 5 * u);
        p.dot(cx + s * 30 * u, cy - 4 * u, 6 * u);
        p.stroke(expr === 'angry' ? [[cx + s * 14 * u, cy - 28 * u], [cx + s * 52 * u, cy - 40 * u]] : [[cx + s * 14 * u, cy - 40 * u], [cx + s * 52 * u, cy - 30 * u]], 7 * u);
      }
      if (expr === 'angry') p.arc(cx, cy + 36 * u, 22 * u, 10 * u, 200, 340, 6 * u);
      else p.ell(cx, cy + 34 * u, 10 * u, 13 * u, '#5a1e28', 4 * u);
    }
  }
  g.restore();
  if (pop > 0) { g.save(); g.scale(g.canvas.width / 300, g.canvas.height / 300); fxPuff(new Pen(g), Math.min(1, pop)); g.restore(); }
};
/** spore: glowing fuzzy green ball on a 256 x 256 canvas */
export const drawSpore = (g, t) => {
  const w = g.canvas.width, gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(220,255,200,1)'); gr.addColorStop(0.25, 'rgba(120,220,150,0.95)'); gr.addColorStop(0.6, 'rgba(90,200,140,0.35)'); gr.addColorStop(1, 'rgba(90,200,140,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  const p = new Pen(g); g.save(); g.scale(w / 256, w / 256);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + t; p.stroke([[128 + 26 * Math.cos(a), 128 + 26 * Math.sin(a)], [128 + 44 * Math.cos(a), 128 + 44 * Math.sin(a)]], 5, '#2f7a52'); }
  p.ell(128, 128, 30, 30, '#6fcf8f', 6);
  g.restore();
};
export const drawText = (g, txt, { col = '#ffffff', font = 'bold 300px Georgia, serif', stroke = INK, lw = 22 } = {}) => {
  const w = g.canvas.width, h = g.canvas.height;
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(txt, w / 2, h / 2);
  g.fillStyle = col; g.fillText(txt, w / 2, h / 2);
};
export const drawConfetti = (g, t, seed = 1) => {
  const w = g.canvas.width, h = g.canvas.height, cols = ['#e2453c', '#f2c440', '#3f6fb5', '#5d9a3a', '#c25a7a', '#ffffff'];
  for (let i = 0; i < 70; i++) {
    const r1 = Math.sin(i * 12.9898 + seed) * 43758.5453 % 1, r2 = Math.sin(i * 78.233 + seed) * 12345.678 % 1;
    const x = (Math.abs(r1) * w + 30 * Math.sin(t * 3 + i)) % w, y = ((Math.abs(r2) * h * 0.6) + t * (220 + 120 * Math.abs(r1))) % h;
    g.save(); g.translate(x, y); g.rotate(t * 4 + i); g.fillStyle = cols[i % 6]; g.fillRect(-9, -5, 18, 10 * Math.abs(Math.cos(t * 6 + i))); g.restore();
  }
};
/** little colony character on the dish (Gerald): yellow blob with a face, 300 x 300 */
export const drawColony = (g, { t = 0, expr = 'smile', pop = 0 }) => {
  const p = new Pen(g); g.save(); g.scale(g.canvas.width / 300, g.canvas.height / 300);
  const k = 1 - pop;
  if (k > 0.05) {
    const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = 110 * k * (1 + 0.05 * Math.sin(5 * a + t * 5)); pts.push([150 + r * Math.cos(a), 170 + r * 0.8 * Math.sin(a)]); }
    p.poly(pts, '#f0d25a', 9 * k);
    const u = 1.3 * k;
    for (const s of [-1, 1]) {
      if (expr === 'dazed') { const sp = []; for (let q = 1; q < 12; q++) sp.push([150 + s * 30 * u + Math.cos(q + t * 8) * q * u, 160 + Math.sin(q + t * 8) * q * u]); p.stroke(sp, 4 * u); }
      else p.ell(150 + s * 30 * u, 160, 7 * u, 10 * u, INK, 0);
    }
    if (expr === 'dazed') p.ell(150, 200, 12 * u, 9 * u, '#5a1e28', 4 * u); else p.arc(150, 188, 18 * u, 9 * u, 20, 160, 5 * u);
  }
  g.restore();
  if (pop > 0) { g.save(); g.scale(g.canvas.width / 300, g.canvas.height / 300); fxPuff(new Pen(g), Math.min(1, pop)); g.restore(); }
};

const R = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
/** the macro petri dish surface on a square canvas: agar, colonies, mould, clear ring, drawn circle.
 *  s: { mould 0..1 (size), ring 0..1 (clear radius growth), gone 0..1 (colonies near the ring vanish), circle 0..1 (marker circle drawn), t } */
export const drawDish = (g, s) => {
  const w = g.canvas.width, c = w / 2, R0 = w * 0.47;
  g.fillStyle = '#c7dfe3'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#ead9a0'; g.beginPath(); g.arc(c, c, R0, 0, Math.PI * 2); g.fill();
  // agar mottling
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(200,170,90,${0.08 + 0.08 * R(i, 1)})`; g.beginPath(); g.arc(c + (R(i, 2) - 0.5) * 2 * R0 * 0.9, c + (R(i, 3) - 0.5) * 2 * R0 * 0.9, 10 + 30 * R(i, 4), 0, 6.3); g.fill(); }
  const mx = c - w * 0.08, my = c + w * 0.04, mr = w * 0.13 * (s.mould ?? 1), clear = mr + w * 0.12 * (s.ring ?? 1);
  // colonies: yellow dots everywhere outside the clear zone
  const N = s.dense ? 240 : 170;
  for (let i = 0; i < N; i++) {
    const a = R(i, 5) * 6.283, d = Math.sqrt(R(i, 6)) * R0 * 0.94, x = c + d * Math.cos(a), y = c + d * Math.sin(a);
    const dm = Math.hypot(x - mx, y - my); let k = 1;
    if (dm < clear) { const near = 1 - (clear - dm) / (clear - mr + 1e-3); k = Math.max(0, 1 - (s.gone ?? 1) * (1.6 - near)); }
    if (dm < mr * 1.05) k = 0;
    if (k <= 0.02) continue;
    const r = (6 + 9 * R(i, 7)) * (w / 1024) * k;
    g.fillStyle = '#7a5c1e'; g.beginPath(); g.arc(x, y, r + 2.5 * w / 1024, 0, 6.3); g.fill();
    g.fillStyle = mix('#f0cf52', '#fff1a8', R(i, 8)); g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
  }
  // clear halo: slightly lighter, glassy agar
  if ((s.ring ?? 1) > 0.05 && (s.mould ?? 1) > 0.05) {
    const gr = g.createRadialGradient(mx, my, mr, mx, my, clear);
    gr.addColorStop(0, 'rgba(255,250,225,0.55)'); gr.addColorStop(0.85, 'rgba(255,250,225,0.25)'); gr.addColorStop(1, 'rgba(255,250,225,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(mx, my, clear, 0, 6.3); g.fill();
  }
  // mould: fuzzy blue-green colony with a white rim and stubble
  if ((s.mould ?? 1) > 0.02) {
    for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, rr = mr * (1.02 + 0.08 * R(i, 9)); g.strokeStyle = '#f4fff4'; g.lineWidth = 3 * w / 1024; g.beginPath(); g.moveTo(mx + mr * 0.8 * Math.cos(a), my + mr * 0.8 * Math.sin(a)); g.lineTo(mx + rr * Math.cos(a + 0.03 * Math.sin((s.t || 0) * 3 + i)), my + rr * Math.sin(a)); g.stroke(); }
    const gr = g.createRadialGradient(mx, my, 0, mx, my, mr);
    gr.addColorStop(0, '#2f7f6a'); gr.addColorStop(0.55, '#4fae8c'); gr.addColorStop(0.85, '#8fd6b0'); gr.addColorStop(1, '#e8fbe8');
    g.fillStyle = gr; g.beginPath(); g.arc(mx, my, mr, 0, 6.3); g.fill();
    for (let i = 0; i < 60; i++) { const a = R(i, 10) * 6.283, d = Math.sqrt(R(i, 11)) * mr * 0.8; g.fillStyle = R(i, 12) > 0.5 ? '#256b5a' : '#7fcaa5'; g.beginPath(); g.arc(mx + d * Math.cos(a), my + d * Math.sin(a), (3 + 5 * R(i, 13)) * w / 1024, 0, 6.3); g.fill(); }
    g.strokeStyle = '#1d3b33'; g.lineWidth = 5 * w / 1024; g.beginPath(); g.arc(mx, my, mr, 0, 6.3); g.stroke();
  }
  // marker circle ("keep out"), drawn clockwise with a slight wobble
  if ((s.circle ?? 0) > 0) {
    g.strokeStyle = '#d8302f'; g.lineWidth = 16 * w / 1024; g.lineCap = 'round'; g.beginPath();
    const A = (s.circle) * 6.45, n = 90;
    for (let i = 0; i <= n; i++) { const a = -1.9 + A * i / n, rr = clear * (1.02 + 0.025 * Math.sin(a * 3)); const x = mx + rr * Math.cos(a), y = my + rr * Math.sin(a); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
  }
  // glass rim
  g.strokeStyle = '#33424a'; g.lineWidth = 10 * w / 1024; g.beginPath(); g.arc(c, c, R0, 0, 6.3); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 6 * w / 1024; g.beginPath(); g.arc(c, c, R0 - 12 * w / 1024, 3.6, 4.6); g.stroke();
  return { mx: mx / w, my: my / w, mr: mr / w, clear: clear / w };
};

/** rain + wind + salt sparkle weather overlay on a 512 x 512 canvas, t seconds */
export const drawWeather = (g, t) => {
  const w = g.canvas.width; g.save(); g.scale(w / 512, w / 512);
  g.strokeStyle = 'rgba(200,225,255,0.85)'; g.lineWidth = 4;
  for (let i = 0; i < 40; i++) { const x = (i * 53 + t * 260) % 560 - 40, y = (i * 97 + t * 900) % 560 - 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 34); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const yy = 120 + k * 130, sh = (t * 300 + k * 90) % 700 - 150; g.beginPath(); g.moveTo(sh, yy); g.bezierCurveTo(sh + 60, yy - 30, sh + 120, yy + 30, sh + 180, yy); g.stroke(); }
  g.restore();
};
/** cut-away diagram: copper under a green patina skin, 512 x 512 */
export const drawLayers = (g) => {
  const p = new Pen(g); g.save(); g.scale(g.canvas.width / 512, g.canvas.width / 512); p.ol = 8;
  p.poly([[40, 240], [472, 240], [472, 470], [40, 470]], '#c87a3a', 8); p.poly([[40, 160], [472, 160], [472, 240], [40, 240]], '#6fb59a', 8);
  g.fillStyle = '#ffffff'; g.font = 'bold 50px Georgia, serif'; g.textAlign = 'center'; g.lineWidth = 9; g.strokeStyle = '#241726';
  g.strokeText('PATINA', 256, 218); g.fillText('PATINA', 256, 218); g.strokeText('COPPER', 256, 375); g.fillText('COPPER', 256, 375);
  for (let k = 0; k < 5; k++) { const x = 70 + k * 90; p.poly([[x, 20], [x + 20, 20], [x + 20, 80], [x + 34, 80], [x + 10, 130], [x - 14, 80], [x, 80]], '#9fd4ff', 5); }
  g.restore();
};

// ---------------- "Why Do We Say OK?" additions ----------------
const sideburns = (p, h) => { const { cx, hc, W, HH, u } = h; for (const s of [-1, 1]) { p.ell(cx + s * 0.46 * W, hc + 0.02 * HH, 0.14 * W, 0.2 * HH, '#e6dccb', 3 * u); p.ell(cx + s * 0.4 * W, hc - 0.22 * HH, 0.12 * W, 0.08 * HH, '#e6dccb', 3 * u); } };
const visor = (p, h) => { const { cx, crown, HH, W, u } = h, y = crown + 0.3 * HH; p.poly([[cx - 0.36 * W, y], [cx + 0.36 * W, y], [cx + 0.28 * W, y + 0.1 * HH], [cx - 0.28 * W, y + 0.1 * HH]], 'rgba(60,170,110,0.85)', 3 * u); };
const vest = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 24 * u, chin + 4 * u], [tcx, chin + 0.34 * HH], [tcx + 24 * u, chin + 4 * u], [tcx + 24 * u, chin + 0.6 * HH], [tcx - 24 * u, chin + 0.6 * HH]], col, 2.4 * u); p.poly([[tcx - 9 * u, chin], [tcx, chin + 0.3 * HH], [tcx + 9 * u, chin]], '#ffffff', 2 * u); p.ell(tcx, chin + 5 * u, 7 * u, 4 * u, '#2a2030', 1.6 * u); for (let i = 0; i < 3; i++) p.dot(tcx, chin + (0.38 + i * 0.07) * HH, 2.4 * u, '#d9b45a'); };
const hoodie = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 2 * u, 26 * u, 8 * u, '#3a6fb0', 2.4 * u); for (const s of [-1, 1]) p.stroke([[tcx + s * 6 * u, chin + 6 * u], [tcx + s * 7 * u, chin + 0.26 * HH]], 2 * u, '#f2efe6'); p.poly([[tcx - 20 * u, chin + 0.5 * HH], [tcx + 20 * u, chin + 0.5 * HH], [tcx + 16 * u, chin + 0.64 * HH], [tcx - 16 * u, chin + 0.64 * HH]], '#3a6fb0', 2 * u); };
Object.assign(OUT, {
  texter: { o: { jacket: '#4a86c8', pants: '#2f3a52', boots: '#e8e2d2', hat: 'hair', hair: '#2a1d16', skin: SKINS[2] }, extra: hoodie, seed: 33 },
  ed1: { o: { jacket: '#f2efe6', pants: '#3b3f52', boots: '#2a2220', hat: 'hair', hair: '#6a4026', skin: SKINS[0], moustache: '#6a4026', buttons: '#f2efe6' }, extra: vest('#7a2a2a'), head: visor, seed: 37 },
  ed2: { o: { jacket: '#f2efe6', pants: '#4a4038', boots: '#2a2220', hat: 'hair', hair: '#c9a46a', skin: SKINS[1], buttons: '#f2efe6' }, extra: vest('#2b4c6a'), head: glasses, seed: 41 },
  vanburen: { o: { jacket: '#2a2a3a', pants: '#2a2a34', boots: '#1d1a1a', hat: 'none', skin: SKINS[0], buttons: '#8a8a96', build: 'stout' }, extra: suit('#f2efe6'), head: sideburns, seed: 45 },
});
const txt = (p, s, x, y, size, col = '#2a2030', font = 'Georgia, serif') => { const g = p.g; g.save(); g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
Object.assign(PROP, {
  phone: (p, x, y, u) => { p.poly([[x - 9 * u, y - 30 * u], [x + 9 * u, y - 30 * u], [x + 9 * u, y + 4 * u], [x - 9 * u, y + 4 * u]], '#22222a', 2.2 * u); p.poly([[x - 6.5 * u, y - 26 * u], [x + 6.5 * u, y - 26 * u], [x + 6.5 * u, y - 1 * u], [x - 6.5 * u, y - 1 * u]], '#9fd4ff', 0); p.dot(x, y, 5.5 * u); },
  paper: (p, x, y, u) => { p.poly([[x - 30 * u, y - 52 * u], [x + 30 * u, y - 52 * u], [x + 30 * u, y + 8 * u], [x - 30 * u, y + 8 * u]], '#f4ecd2', 2.4 * u); txt(p, 'POST', x, y - 42 * u, 10 * u); p.stroke([[x - 26 * u, y - 35 * u], [x + 26 * u, y - 35 * u]], 1.4 * u); txt(p, 'O.K.', x, y - 18 * u, 22 * u, '#c0353a'); for (let i = 0; i < 3; i++) p.stroke([[x - 24 * u, y - 4 * u + i * 4 * u], [x + 24 * u, y - 4 * u + i * 4 * u]], 1 * u, '#8a8070'); p.dot(x, y, 5.5 * u); },
  okSign: (p, x, y, u) => { p.band([[x, y + 30 * u], [x, y - 60 * u]], '#8a5a34', 3.5 * u, 1.2 * u, 'round'); p.poly([[x - 30 * u, y - 104 * u], [x + 30 * u, y - 104 * u], [x + 30 * u, y - 56 * u], [x - 30 * u, y - 56 * u]], '#f6ecd2', 2.4 * u); txt(p, 'O.K.', x, y - 80 * u, 24 * u, '#c0353a'); p.dot(x, y, 5.5 * u); },
  chalk: (p, x, y, u) => { p.band([[x, y], [x + 6 * u, y - 12 * u]], '#f4f4ee', 3 * u, 1 * u, 'round'); p.dot(x, y, 5.5 * u); },
  hat: (p, x, y, u) => { p.poly([[x - 14 * u, y - 4 * u], [x - 14 * u, y - 34 * u], [x + 14 * u, y - 34 * u], [x + 14 * u, y - 4 * u]], '#24222a', 2.4 * u); p.ell(x, y - 3 * u, 22 * u, 4 * u, '#24222a', 2.4 * u); p.dot(x, y, 5.5 * u); },
});
// speech bubble with text
export const drawBubble = (g, s, col = '#ffffff', fg = '#2a2030') => { const w = g.canvas.width, h = g.canvas.height; const p = new Pen(g); g.save(); g.scale(w / 512, h / 512);
  p.ell(256, 220, 220, 160, col, 10); p.poly([[180, 350], [130, 470], [260, 370]], col, 0); g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(180, 362); g.lineTo(130, 470); g.lineTo(250, 374); g.stroke();
  g.fillStyle = fg; g.font = `900 ${Math.min(170, Math.round(760 / Math.max(2, s.length)))}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 256, 226); g.restore(); };
// chalkboard: [[big, small], ...] lines; reveal 0..n
export const drawBoard = (g, rows) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 1024, h / 640);
  g.fillStyle = '#6a4a2e'; g.fillRect(0, 0, 1024, 640); g.fillStyle = '#2f4a3a'; g.fillRect(28, 28, 968, 584);
  g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 40; i++) g.fillRect((i * 173) % 960 + 30, (i * 97) % 560 + 30, 80, 6);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  rows.forEach(([a, b, col], i) => { const y = 150 + i * 200; g.fillStyle = '#f4f4ee'; g.font = '900 74px Georgia, serif'; g.fillText(a, 300, y); if (b) { g.fillText('→', 560, y); g.fillStyle = col || '#ffe066'; g.font = '900 110px Georgia, serif'; g.fillText(b, 780, y); } });
  g.restore(); };
// big newspaper front page
export const drawFront = (g, t = 1) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 640, h / 800);
  g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, 640, 800); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 628, 788);
  g.fillStyle = '#2a2030'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 62px Georgia, serif'; g.fillText('BOSTON', 320, 70); g.fillText('MORNING POST', 320, 140);
  g.font = 'italic 30px Georgia, serif'; g.fillText('March 23, 1839', 320, 195); g.fillRect(40, 220, 560, 6);
  g.fillStyle = '#c0353a'; g.font = '900 230px Georgia, serif'; g.fillText('O.K.', 320, 380);
  g.fillStyle = '#2a2030'; g.font = 'italic 900 54px Georgia, serif'; g.fillText('"oll korrect"', 320, 530);
  if (t > 0) { g.globalAlpha = Math.min(1, t); g.font = '900 44px Georgia, serif'; g.fillText('(all correct)', 320, 610); g.strokeStyle = '#c0353a'; g.lineWidth = 10; g.beginPath(); g.ellipse(320, 530, 250, 60, 0, 0, Math.PI * 2); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = '#8a8070'; for (let i = 0; i < 5; i++) g.fillRect(60, 660 + i * 24, 520, 8);
  g.restore(); };

// ---------------- "Why Are School Buses Yellow?" additions ----------------
Object.assign(OUT, {
  cyr: { o: { jacket: '#4a4a5a', pants: '#33333e', boots: '#2a2220', hat: 'hair', hair: '#3a2a20', skin: SKINS[0], buttons: '#8a8a96' }, extra: suit('#c9a040'), head: glasses, seed: 51 },
  kid1: { o: { ...KID, jacket: '#e2453c', cap: '#2b4c9a' }, seed: 61 },
  kid2: { o: { ...KID, jacket: '#3a9a5a', hat: 'hair', hair: '#2a1d16', skin: SKINS[2] }, seed: 63 },
  kid3: { o: { ...KID, jacket: '#8a5ac9', hat: 'hair', hair: '#c9a46a', skin: SKINS[1] }, seed: 65 },
  kid4: { o: { ...KID, jacket: '#f2c440', cap: '#e2453c', skin: SKINS[1] }, seed: 67 },
});
Object.assign(PROP, {
  swatch: (p, x, y, u) => { p.poly([[x - 9 * u, y - 60 * u], [x + 9 * u, y - 60 * u], [x + 9 * u, y + 4 * u], [x - 9 * u, y + 4 * u]], '#f2b21c', 2.4 * u); p.dot(x, y, 5.5 * u); },
});

// ---------------- "Why Do Pilots Yell Mayday?" additions ----------------
const headset = (p, h) => { const { cx, hc, crown, W, HH, u } = h; p.ell(cx, crown + 0.12 * HH, 0.5 * W, 0.3 * HH, null, 6 * u, 180, 360); for (const s of [-1, 1]) p.ell(cx + s * 0.5 * W, hc, 0.1 * W, 0.16 * HH, '#2a2a30', 3 * u); };
const flycap = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.22 * HH, 0.52 * W, 0.3 * HH, '#7a4a2a', 4 * u, 180, 360); for (const s of [-1, 1]) p.ell(cx + s * 0.22 * W, crown + 0.14 * HH, 0.14 * W, 0.09 * HH, '#9fd4ff', 3 * u); };
Object.assign(OUT, {
  mock: { o: { jacket: '#3a4a3a', pants: '#2c2c36', boots: '#1d1a1a', hat: 'hair', hair: '#5a3b2a', skin: SKINS[0], moustache: '#5a3b2a', buttons: '#c9a040' }, extra: suit('#7a2a2a'), head: headset, seed: 71 },
  pilot: { o: { jacket: '#7a5a3a', pants: '#4a4038', boots: '#2a2220', hat: 'none', skin: SKINS[1] }, head: flycap, seed: 73 },
});
Object.assign(PROP, {
  mic: (p, x, y, u) => { p.band([[x, y + 4 * u], [x, y - 24 * u]], '#3a3a44', 3 * u, 1 * u); p.ell(x, y - 32 * u, 9 * u, 11 * u, '#2a2a30', 2 * u); for (let i = -1; i <= 1; i++) p.stroke([[x - 6 * u, y - 32 * u + i * 4 * u], [x + 6 * u, y - 32 * u + i * 4 * u]], 1 * u, '#8a8a96'); p.dot(x, y, 5.5 * u); },
});
// radio static zigzags
export const drawStatic = (g, t) => { const w = g.canvas.width; g.save(); g.scale(w / 512, w / 512); g.lineWidth = 7; g.lineJoin = 'miter';
  for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? '#ffe066' : '#ffffff'; g.beginPath(); let x = 20, y = 120 + k * 90 + 20 * Math.sin(t * 3 + k); g.moveTo(x, y); while (x < 492) { x += 24; y = 120 + k * 90 + ((x / 24 + Math.floor(t * 12) + k) % 2 ? -26 : 26) * (0.6 + 0.4 * Math.sin(t * 5 + x)); g.lineTo(x, y); } g.stroke(); }
  g.restore(); };

// ---------------- "Why Is Super Glue So Strong?" additions ----------------
const helmet = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.25 * HH, 0.56 * W, 0.34 * HH, '#5f6a3a', 4 * u, 180, 360); p.ell(cx, crown + 0.25 * HH, 0.62 * W, 0.05 * HH, '#4f5a30', 3 * u); };
Object.assign(OUT, {
  coover: { o: { jacket: '#f1eee4', pants: '#3b3f52', boots: '#2a2220', hat: 'hair', hair: '#3a2a20', skin: SKINS[0], buttons: '#f1eee4' }, extra: labcoat('#2b4c9a'), head: glasses, seed: 81 },
  chem2: { o: { jacket: '#f1eee4', pants: '#4a4038', boots: '#2a2220', hat: 'hair', hair: '#a8622e', skin: SKINS[1], buttons: '#f1eee4' }, extra: labcoat('#2f5a3a'), seed: 83 },
  soldier: { o: { jacket: '#6a7040', pants: '#5a6036', boots: '#3a2a20', hat: 'none', skin: SKINS[2], buttons: '#3a3a20' }, head: helmet, seed: 85 },
});
Object.assign(PROP, {
  glue: (p, x, y, u) => { p.poly([[x - 8 * u, y - 30 * u], [x + 8 * u, y - 30 * u], [x + 8 * u, y + 6 * u], [x - 8 * u, y + 6 * u]], '#f2efe6', 2.2 * u); p.poly([[x - 3 * u, y - 44 * u], [x + 3 * u, y - 44 * u], [x + 5 * u, y - 30 * u], [x - 5 * u, y - 30 * u]], '#c0353a', 2 * u); p.stroke([[x - 8 * u, y - 14 * u], [x + 8 * u, y - 14 * u]], 3 * u, '#2b4c9a'); p.dot(x, y, 5.5 * u); },
  scope: (p, x, y, u) => { p.band([[x - 26 * u, y - 6 * u], [x + 26 * u, y - 6 * u]], '#3a3a44', 9 * u, 1.6 * u); p.ell(x + 27 * u, y - 6 * u, 4 * u, 6 * u, '#9fd4ff', 1.6 * u); p.dot(x, y, 5.5 * u); },
  stuck: (p, x, y, u) => { p.band([[x - 4 * u, y + 4 * u], [x - 30 * u, y - 30 * u]], '#8d949c', 5 * u, 1.4 * u, 'round'); p.ell(x - 32 * u, y - 34 * u, 7 * u, 7 * u, null, 3 * u); p.poly([[x + 6 * u, y - 36 * u], [x + 18 * u, y - 36 * u], [x + 18 * u, y - 18 * u], [x + 28 * u, y + 2 * u], [x - 4 * u, y + 2 * u], [x + 6 * u, y - 18 * u]], '#d8eef3', 2.2 * u); p.poly([[x + 24 * u, y - 10 * u], [x + 40 * u, y - 16 * u], [x + 36 * u, y + 2 * u]], '#cfe9ef', 1.6 * u); p.dot(x, y, 5.5 * u); },
});
export const drawDrop = (g, t) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 512, w / 512); p.poly([[256, 60], [330, 230], [340, 300], [300, 360], [256, 372], [212, 360], [172, 300], [182, 230]], '#e8f6ff', 10); p.ell(226, 270, 22, 40, '#ffffff', 0); g.restore(); };
export const drawBulb = (g) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 512, w / 512); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.stroke([[256 + Math.cos(a) * 170, 200 + Math.sin(a) * 170], [256 + Math.cos(a) * 225, 200 + Math.sin(a) * 225]], 12, '#ffe066'); } p.ell(256, 200, 120, 120, '#fff3a0', 10); p.poly([[200, 300], [312, 300], [300, 380], [212, 380]], '#9aa3a8', 10); g.restore(); };

// ---------------- "Why Do We Wrap Things in Bubble Wrap?" additions ----------------
Object.assign(OUT, {
  fielding: { o: { jacket: '#f1eee4', pants: '#3b3f52', boots: '#2a2220', hat: 'hair', hair: '#3a2a20', skin: SKINS[0], buttons: '#f1eee4' }, extra: labcoat('#c0353a'), head: glasses, seed: 101 },
  chavannes: { o: { jacket: '#f1eee4', pants: '#4a4038', boots: '#2a2220', hat: 'hair', hair: '#6a6a70', skin: SKINS[1], moustache: '#6a6a70', buttons: '#f1eee4' }, extra: labcoat('#2b4c9a'), seed: 103 },
  worker: { o: { jacket: '#3a6fb0', pants: '#2f3a52', boots: '#2a2220', hat: 'cap', cap: '#e2453c', skin: SKINS[2] }, seed: 105 },
});
const bubbleGrid = (g, x0, y0, w, h, r) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = 'rgba(200,235,255,0.55)'; g.fillRect(x0, y0, w, h);
  for (let y = y0 + r; y < y0 + h + r; y += r * 2.2) for (let x = x0 + r + ((Math.round((y - y0) / (r * 2.2)) % 2) * r * 1.1); x < x0 + w + r; x += r * 2.2) { g.fillStyle = 'rgba(235,248,255,0.95)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,170,210,0.9)'; g.lineWidth = r * 0.18; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, 7); g.fill(); }
  g.restore(); };
export const drawBubbles = (g, r = 22) => { const w = g.canvas.width, h = g.canvas.height; g.clearRect(0, 0, w, h); bubbleGrid(g, 0, 0, w, h, r); };
Object.assign(PROP, {
  sheet: (p, x, y, u) => { const g = p.g; bubbleGrid(g, x - 34 * u, y - 70 * u, 68 * u, 70 * u, 5 * u); p.poly([[x - 34 * u, y - 70 * u], [x + 34 * u, y - 70 * u], [x + 34 * u, y], [x - 34 * u, y]], null, 2.2 * u); p.dot(x, y, 5.5 * u); },
});

// ---------------- "Why Is It Called a Popsicle?" additions ----------------
Object.assign(OUT, {
  frankKid: { o: { ...KID, jacket: '#c25a3a', pants: '#4a4038', cap: '#2b4c9a', skin: SKINS[0] }, seed: 111 },
  frankDad: { o: { jacket: '#5a4a3a', pants: '#33333e', boots: '#2a2220', hat: 'hair', hair: '#5a3b2a', skin: SKINS[0], moustache: '#5a3b2a', buttons: '#c9a040' }, extra: vest('#7a2a2a'), seed: 113 },
});
Object.assign(PROP, {
  cup: (p, x, y, u) => { p.poly([[x - 12 * u, y - 34 * u], [x + 12 * u, y - 34 * u], [x + 9 * u, y + 4 * u], [x - 9 * u, y + 4 * u]], '#d8eef3', 2.2 * u); p.poly([[x - 11 * u, y - 24 * u], [x + 11 * u, y - 24 * u], [x + 9 * u, y + 2 * u], [x - 9 * u, y + 2 * u]], '#e2453c', 0); p.band([[x + 2 * u, y - 10 * u], [x + 6 * u, y - 48 * u]], '#d9b07a', 3 * u, 1 * u); p.dot(x, y, 5.5 * u); },
  pop: (p, x, y, u) => { p.band([[x, y + 4 * u], [x, y - 16 * u]], '#d9b07a', 5 * u, 1.4 * u, 'round'); p.poly([[x - 12 * u, y - 16 * u], [x + 12 * u, y - 16 * u], [x + 12 * u, y - 58 * u], [x - 12 * u, y - 58 * u]], '#e2453c', 2.4 * u); p.ell(x, y - 58 * u, 12 * u, 6 * u, '#e2453c', 2.4 * u); p.stroke([[x - 6 * u, y - 50 * u], [x - 6 * u, y - 26 * u]], 2.4 * u, '#ff9a8a'); p.dot(x, y, 5.5 * u); },
  patent: (p, x, y, u) => { p.poly([[x - 26 * u, y - 60 * u], [x + 26 * u, y - 60 * u], [x + 26 * u, y + 6 * u], [x - 26 * u, y + 6 * u]], '#f4ecd2', 2.2 * u); for (let i = 0; i < 5; i++) p.stroke([[x - 18 * u, y - 44 * u + i * 9 * u], [x + 18 * u, y - 44 * u + i * 9 * u]], 1.4 * u, '#8a8070'); p.ell(x + 14 * u, y - 4 * u, 6 * u, 6 * u, '#c0353a', 1.6 * u); p.dot(x, y, 5.5 * u); },
});
export const drawFrost = (g, t) => { const w = g.canvas.width; g.save(); g.scale(w / 512, w / 512); g.strokeStyle = 'rgba(220,240,255,0.95)'; g.lineWidth = 5;
  for (let k = 0; k < 6; k++) { const cx = 80 + (k * 97) % 360, cy = 90 + (k * 151) % 330, r = 26 + (k % 3) * 10; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); } }
  g.restore(); };

// ---------------- "Why Is It Called Velcro?" additions ----------------
Object.assign(OUT, {
  george: { o: { jacket: '#5a6a3a', pants: '#4a4038', boots: '#3a2a20', hat: 'hair', hair: '#3a2a20', skin: SKINS[0], buttons: '#c9a040' }, extra: vest('#8a5a34'), seed: 121 },
  georgeLab: { o: { jacket: '#f1eee4', pants: '#4a4038', boots: '#3a2a20', hat: 'hair', hair: '#3a2a20', skin: SKINS[0], buttons: '#f1eee4' }, extra: labcoat('#5a6a3a'), seed: 123 },
});
const burr = (p, x, y, r) => { p.dot(x, y, r, '#8a5a2a'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.stroke([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6]], r * 0.3, '#5a3a1a'); } };
// side-view cartoon dog on a square canvas; s = { phase (walk), wag, burrs, expr: 'happy'|'sad', face: 1|-1 }
export const drawDog = (g, s = {}) => {
  const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 600, w / 600);
  if ((s.face ?? 1) < 0) { g.translate(600, 0); g.scale(-1, 1); }
  p.ol = 9; const B = '#c98a4a', D = '#8a5a2a', ph = s.phase || 0;
  for (const [x, o] of [[200, 0], [250, Math.PI], [380, Math.PI], [430, 0]]) { const sw = Math.sin(ph + o) * 18; p.band([[x, 380], [x + sw, 520]], D, 22, 8, 'round'); }
  const wag = Math.sin((s.wag || 0)) * 0.5; p.band([[160, 340], [160 - 70 * Math.cos(wag + 0.9), 340 - 70 * Math.sin(wag + 0.9)]], B, 20, 8, 'round');
  p.ell(310, 360, 160, 85, B, 9);
  p.ell(470, 270, 82, 72, B, 9); p.ell(540, 300, 40, 30, B, 9); p.dot(575, 292, 13, '#241726');
  p.ell(440, 240, 30, 60, D, 8, 0, 360, 25);
  p.dot(495, 255, 10, '#241726'); if (s.expr === 'sad') p.stroke([[480, 236], [510, 228]], 6); else p.stroke([[520, 320], [545, 330], [565, 318]], 6);
  if (s.burrs) for (const [x, y] of [[250, 320], [320, 300], [380, 350], [290, 390], [430, 260], [460, 320], [210, 360], [350, 410]]) burr(p, x, y, 13);
  g.restore(); };
export const drawMicro = (g, t = 0) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 600, w / 600);
  g.fillStyle = '#e9f4ea'; g.beginPath(); g.arc(300, 300, 290, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(300, 300, 284, 0, 7); g.clip();
  for (let i = 0; i < 6; i++) { const x = 60 + i * 95, y = 330; p.band([[x, 600], [x, y]], '#8a5a2a', 16, 6); g.strokeStyle = '#141018'; g.lineWidth = 10; g.beginPath(); g.arc(x - 22, y, 22, 0, Math.PI, true); g.stroke(); g.strokeStyle = '#8a5a2a'; g.lineWidth = 8; g.beginPath(); g.arc(x - 22, y, 22, 0, Math.PI, true); g.stroke(); }
  for (let i = 0; i < 7; i++) { const x = 20 + i * 95 + 8 * Math.sin(t), y = 230; g.strokeStyle = '#141018'; g.lineWidth = 12; g.beginPath(); g.ellipse(x, y, 34, 46, 0, 0, 7); g.stroke(); g.strokeStyle = '#5a8fc2'; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, 34, 46, 0, 0, 7); g.stroke(); }
  g.restore(); g.strokeStyle = '#141018'; g.lineWidth = 22; g.beginPath(); g.arc(300, 300, 290, 0, 7); g.stroke(); g.restore(); };

// ---------------- "The Rat Bounty That Created More Rats" additions ----------------
const pith = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.2 * HH, 0.42 * W, 0.3 * HH, '#f2efe6', 4 * u, 180, 360); p.ell(cx, crown + 0.2 * HH, 0.6 * W, 0.06 * HH, '#f2efe6', 4 * u); p.stroke([[cx - 0.4 * W, crown + 0.12 * HH], [cx + 0.4 * W, crown + 0.12 * HH]], 3 * u, '#8a7a5a'); };
const conical = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.75 * W, crown + 0.28 * HH], [cx, crown - 0.3 * HH], [cx + 0.75 * W, crown + 0.28 * HH]], '#d9b878', 4 * u); for (let i = 1; i < 4; i++) p.stroke([[cx - 0.75 * W * i / 4, crown + 0.28 * HH - 0.58 * HH * (1 - i / 4)], [cx + 0.75 * W * i / 4, crown + 0.28 * HH - 0.58 * HH * (1 - i / 4)]], 1.6 * u, '#a88a4a'); };
Object.assign(OUT, {
  official: { o: { jacket: '#f2efe6', pants: '#f2efe6', boots: '#3a2a20', hat: 'none', skin: SKINS[0], moustache: '#6a4026', buttons: '#c9a040' }, extra: suit('#2b3b7a'), head: pith, seed: 131 },
  catcher1: { o: { jacket: '#4a6a8a', pants: '#2f3a52', boots: '#3a2a20', hat: 'none', skin: SKINS[1] }, head: conical, seed: 133 },
  catcher2: { o: { jacket: '#8a5a3a', pants: '#3b3f52', boots: '#3a2a20', hat: 'none', skin: SKINS[2] }, head: conical, seed: 135 },
});
Object.assign(PROP, {
  bucketTails: (p, x, y, u) => { p.poly([[x - 18 * u, y + 2 * u], [x + 18 * u, y + 2 * u], [x + 14 * u, y + 36 * u], [x - 14 * u, y + 36 * u]], '#9aa3a8', 2.6 * u); for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.35; p.stroke([[x - 10 * u + i * 4 * u, y + 2 * u], [x - 10 * u + i * 4 * u + Math.sin(a) * 18 * u, y - 18 * u - (i % 2) * 6 * u]], 2.6 * u, '#c98a7a'); } p.ell(x, y + 2 * u, 18 * u, 5 * u, null, 2.2 * u); p.dot(x, y, 5.5 * u); },
  rat: (p, x, y, u) => { p.ell(x + 6 * u, y - 8 * u, 16 * u, 10 * u, '#8a8a92', 2.4 * u); p.ell(x + 22 * u, y - 12 * u, 6 * u, 5 * u, '#8a8a92', 2 * u); p.dot(x + 24 * u, y - 13 * u, 1.6 * u, '#141018'); p.dot(x, y, 5.5 * u); },
  sign1c: (p, x, y, u) => { p.band([[x, y + 30 * u], [x, y - 60 * u]], '#8a5a34', 3.5 * u, 1.2 * u, 'round'); p.poly([[x - 32 * u, y - 104 * u], [x + 32 * u, y - 104 * u], [x + 32 * u, y - 56 * u], [x - 32 * u, y - 56 * u]], '#f6ecd2', 2.4 * u); const g = p.g; g.save(); g.fillStyle = '#c0353a'; g.font = `900 ${11 * u}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1 CENT', x, y - 88 * u); g.fillText('PER TAIL', x, y - 72 * u); g.restore(); p.dot(x, y, 5.5 * u); },
});
// side-view cartoon rat (square canvas): s = { tail: bool, phase, face }
export const drawRat = (g, s = {}) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 600, w / 600);
  if ((s.face ?? 1) < 0) { g.translate(600, 0); g.scale(-1, 1); }
  p.ol = 9; const C = '#8a8a96', ph = s.phase || 0;
  if (s.tail !== false) p.stroke([[150, 360], [90, 340 + 20 * Math.sin(ph)], [40, 380], [10, 350 + 16 * Math.sin(ph + 1)]], 9, '#d9a0a0');
  else p.stroke([[150, 360], [135, 356]], 9, '#d9a0a0');
  for (const [x, o] of [[220, 0], [260, Math.PI], [360, Math.PI], [400, 0]]) p.band([[x, 400], [x + 14 * Math.sin(ph * 2 + o), 450]], '#d9a0a0', 12, 5, 'round');
  p.ell(290, 350, 150, 72, C, 9); p.ell(450, 320, 80, 58, C, 9); p.poly([[500, 300], [565, 330], [500, 350]], C, 8); p.dot(562, 330, 11, '#e08a9a');
  p.ell(420, 262, 32, 38, '#c9c9d0', 7); p.ell(420, 262, 18, 22, '#e8b0b8', 0); p.dot(480, 305, 9, '#141018');
  for (const s2 of [-1, 1]) p.stroke([[555, 330], [600, 318 + s2 * 18]], 3, '#3a3a44');
  g.restore(); };
export const drawEyes = (g, t) => { const w = g.canvas.width; g.save(); g.scale(w / 600, w / 600);
  for (let i = 0; i < 26; i++) { const x = 40 + (i * 137) % 520, y = 60 + (i * 211) % 480, on = Math.sin(t * 2 + i * 1.7) > -0.6; if (!on) continue; g.fillStyle = 'rgba(255,230,90,0.95)'; for (const dx of [-9, 9]) { g.beginPath(); g.ellipse(x + dx, y, 6, 4, 0, 0, 7); g.fill(); } }
  g.restore(); };
export const drawChart = (g, t) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 600, w / 600);
  g.fillStyle = '#f4ecd2'; g.fillRect(40, 40, 520, 520); g.strokeStyle = '#141018'; g.lineWidth = 10; g.strokeRect(40, 40, 520, 520);
  g.lineWidth = 6; g.beginPath(); g.moveTo(90, 500); g.lineTo(520, 500); g.moveTo(90, 500); g.lineTo(90, 90); g.stroke();
  g.strokeStyle = '#c0353a'; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); const n = Math.max(2, Math.floor(2 + t * 8)); for (let i = 0; i < n; i++) { const x = 100 + i * 42, y = 470 - i * i * 4.2; if (i === 0) g.moveTo(x, y); else g.lineTo(x, Math.max(110, y)); } g.stroke();
  g.fillStyle = '#141018'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center'; g.fillText('RATS', 300, 545); g.restore(); };

// ---------------- "There's No Silver Here" additions ----------------
const skullcap = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.16 * HH, 0.42 * W, 0.2 * HH, '#1f1a22', 4 * u, 180, 360); p.dot(cx, crown - 0.04 * HH, 4 * u, '#c0353a'); };
const headband = (p, h) => { const { cx, crown, HH, W, u } = h; p.band([[cx - 0.42 * W, crown + 0.2 * HH], [cx + 0.42 * W, crown + 0.2 * HH]], '#c0353a', 0.07 * HH, 2 * u); p.stroke([[cx + 0.4 * W, crown + 0.2 * HH], [cx + 0.55 * W, crown + 0.32 * HH]], 3 * u, '#c0353a'); };
const sash = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 4 * u, chin + 2 * u], [tcx + 18 * u, chin + 0.3 * HH], [tcx + 12 * u, chin + 0.34 * HH], [tcx - 8 * u, chin + 6 * u]], '#e8dcc0', 1.4 * u); p.band([[tcx - 26 * u, chin + 0.42 * HH], [tcx + 26 * u, chin + 0.42 * HH]], col, 0.05 * HH, 1.6 * u); };
const nightcap = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.4 * W, crown + 0.16 * HH], [cx + 0.1 * W, crown - 0.35 * HH], [cx + 0.45 * W, crown + 0.16 * HH]], '#5a7ab0', 4 * u); p.dot(cx + 0.1 * W, crown - 0.35 * HH, 8 * u, '#f4f0e4'); };
Object.assign(OUT, {
  zhang: { o: { jacket: '#3a5a8a', pants: '#2a2a34', boots: '#1d1a1a', hat: 'none', skin: SKINS[1], moustache: '#1f1a22', buttons: '#e8dcc0' }, extra: sash('#c9a040'), head: skullcap, seed: 181 },
  zhangBed: { o: { jacket: '#e8dcc0', pants: '#e8dcc0', boots: '#e8dcc0', hat: 'none', skin: SKINS[1], moustache: '#1f1a22' }, head: nightcap, seed: 181 },
  wang: { o: { jacket: '#8a5a3a', pants: '#3a3030', boots: '#1d1a1a', hat: 'hair', hair: '#1f1a22', skin: SKINS[1], buttons: '#e8dcc0' }, extra: sash('#2f5a3a'), head: headband, seed: 183 },
  villager1: { o: { jacket: '#6a8a5a', pants: '#3a3030', boots: '#1d1a1a', hat: 'hair', hair: '#1f1a22', skin: SKINS[1] }, extra: sash('#c0353a'), seed: 185 },
  villager2: { o: { jacket: '#a85a6a', pants: '#3a3030', boots: '#1d1a1a', hat: 'hair', hair: '#1f1a22', skin: SKINS[2] }, extra: sash('#2b4c9a'), seed: 187 },
});
const ingot = (p, x, y, s, u) => { p.poly([[x - 18 * s * u, y - 10 * s * u], [x - 10 * s * u, y], [x + 10 * s * u, y], [x + 18 * s * u, y - 10 * s * u], [x + 8 * s * u, y - 6 * s * u], [x - 8 * s * u, y - 6 * s * u]], '#d8dde6', 2 * u); p.ell(x, y - 8 * s * u, 7 * s * u, 5 * s * u, '#eef1f6', 1.6 * u); };
Object.assign(PROP, {
  shovel: (p, x, y, u) => { p.band([[x, y + 10 * u], [x + 6 * u, y - 50 * u]], '#8a5a34', 4 * u, 1.2 * u, 'round'); p.poly([[x - 12 * u, y + 10 * u], [x + 12 * u, y + 10 * u], [x + 8 * u, y + 40 * u], [x, y + 46 * u], [x - 8 * u, y + 40 * u]], '#8d949c', 2 * u); p.dot(x, y, 5.5 * u); },
  ingot: (p, x, y, u) => { ingot(p, x, y, 1.2, u); p.dot(x, y, 5.5 * u); },
  sack: (p, x, y, u) => { p.poly([[x - 16 * u, y + 2 * u], [x + 16 * u, y + 2 * u], [x + 24 * u, y + 34 * u], [x + 12 * u, y + 46 * u], [x - 12 * u, y + 46 * u], [x - 24 * u, y + 34 * u]], '#c9a46a', 2.4 * u); ingot(p, x - 4 * u, y + 4 * u, 0.6, u); p.dot(x, y, 5.5 * u); },
  lantern: (p, x, y, u) => { p.stroke([[x, y], [x, y + 14 * u]], 2 * u); p.ell(x, y + 30 * u, 14 * u, 17 * u, '#e2453c', 2.4 * u); p.ell(x, y + 30 * u, 6 * u, 9 * u, '#ffd27a', 0); p.dot(x, y, 5.5 * u); },
  paintbrush: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 6 * u, y - 34 * u]], '#8a5a34', 3.5 * u, 1.2 * u, 'round'); p.poly([[x + 2 * u, y - 34 * u], [x + 12 * u, y - 34 * u], [x + 9 * u, y - 48 * u]], '#141018', 1.4 * u); p.dot(x, y, 5.5 * u); },
});
// wooden sign board (1000 x 720): lines of text, n = how many characters revealed (Infinity = all)
export const drawBoard2 = (g, lines, n = 1e9, col = '#2a1a12') => { const W = 1000, H = 720; g.fillStyle = '#c9a46a'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(120,80,40,0.25)'; for (let i = 0; i < 9; i++) g.fillRect(0, 40 + i * 80, W, 10);
  g.strokeStyle = '#5a3a22'; g.lineWidth = 28; g.strokeRect(14, 14, W - 28, H - 28); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col;
  let left = n; const lh = (H - 120) / lines.length; lines.forEach((l, i) => { if (left <= 0) return; const t = l.slice(0, Math.max(0, left)); left -= l.length; g.font = `900 ${Math.min(130, Math.round(1500 / Math.max(8, l.length)))}px Georgia, serif`; g.fillText(t, W / 2, 60 + lh * (i + 0.5)); }); };
// silver counter (900 x 360)
export const drawSilver = (g, v) => { g.fillStyle = '#1c1420'; g.fillRect(0, 0, 900, 360); g.strokeStyle = '#c9a040'; g.lineWidth = 16; g.strokeRect(8, 8, 884, 344); g.textAlign = 'center'; g.fillStyle = '#e8eef6'; g.font = 'bold 70px Georgia, serif'; g.fillText('SILVER', 450, 95); g.font = 'bold 190px Georgia, serif'; g.fillStyle = v > 0 ? '#e8eef6' : '#ff5a4a'; g.fillText(String(v), 450, 290); };
export const drawMoon = (g) => { const w = g.canvas.width; g.save(); g.scale(w / 512, w / 512); const gr = g.createRadialGradient(256, 256, 120, 256, 256, 250); gr.addColorStop(0, 'rgba(255,240,200,0.5)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(256, 256, 130, 0, 7); g.fill(); g.restore(); };
// ---------------- "Why Do We Have Time Zones?" (long-form) additions ----------------
const bigBeard = (col) => (p, h) => { const { cx, hc, W, HH, u } = h; p.ell(cx, hc + 0.32 * HH, 0.42 * W, 0.3 * HH, col, 3 * u, 0, 180); p.ell(cx, hc + 0.2 * HH, 0.3 * W, 0.08 * HH, col, 0); };
const conductorCap = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.4 * W, crown + 0.2 * HH], [cx - 0.36 * W, crown - 0.06 * HH], [cx + 0.36 * W, crown - 0.06 * HH], [cx + 0.4 * W, crown + 0.2 * HH]], '#22304a', 4 * u); p.ell(cx + 0.12 * W, crown + 0.22 * HH, 0.4 * W, 0.05 * HH, '#141018', 3 * u); p.dot(cx, crown + 0.06 * HH, 5 * u, '#c9a040'); };
Object.assign(OUT, {
  fleming: { o: { jacket: '#3a3a4a', pants: '#2a2a34', boots: '#1d1a1a', hat: 'hair', hair: '#8a7a6a', skin: SKINS[0], moustache: '#8a7a6a', buttons: '#c9a040' }, extra: suit('#2f5a3a'), head: (p, h) => { bigBeard('#8a7a6a')(p, h); bowler(p, h); }, seed: 191 },
  conductor: { o: { jacket: '#22304a', pants: '#22304a', boots: '#1d1a1a', hat: 'none', skin: SKINS[1], moustache: '#3a2a20', buttons: '#c9a040' }, head: conductorCap, seed: 193 },
  boss1: { o: { jacket: '#24222a', pants: '#24222a', boots: '#1d1a1a', hat: 'hair', hair: '#d0d0d0', skin: SKINS[0], moustache: '#d0d0d0', buttons: '#c9a040', build: 'stout' }, extra: suit('#7a2a2a'), head: tophat, seed: 195 },
  boss2: { o: { jacket: '#3a2a22', pants: '#2a2a34', boots: '#1d1a1a', hat: 'hair', hair: '#3a2a20', skin: SKINS[1], moustache: '#3a2a20', buttons: '#c9a040' }, extra: suit('#2b4c9a'), head: bowler, seed: 197 },
  boss3: { o: { jacket: '#2a3a2a', pants: '#2a2a34', boots: '#1d1a1a', hat: 'hair', hair: '#6a4026', skin: SKINS[2], buttons: '#c9a040', build: 'stout' }, extra: suit('#c9a040'), head: tophat, seed: 199 },
  delUS: { o: { jacket: '#24304a', pants: '#24242c', boots: '#1d1a1a', hat: 'hair', hair: '#5a3b2a', skin: SKINS[0], moustache: '#5a3b2a', buttons: '#c9a040' }, extra: suit('#c0353a'), seed: 201 },
  delUK: { o: { jacket: '#2a2a2a', pants: '#3a3a3a', boots: '#1d1a1a', hat: 'hair', hair: '#c9a46a', skin: SKINS[0], moustache: '#c9a46a', buttons: '#c9a040' }, extra: suit('#2b4c9a'), head: tophat, seed: 203 },
  delFR: { o: { jacket: '#2b3b7a', pants: '#c0353a', boots: '#1d1a1a', hat: 'hair', hair: '#2a201a', skin: SKINS[1], moustache: '#2a201a', buttons: '#c9a040' }, extra: suit('#f4f0e4'), head: beret, seed: 205 },
  modern: { o: { jacket: '#4a86c8', pants: '#2f3a52', boots: '#e8e2d2', hat: 'hair', hair: '#2a1d16', skin: SKINS[2] }, seed: 207 },
  clockman: { o: { jacket: '#8a5a3a', pants: '#4a4038', boots: '#2a2220', hat: 'cap', cap: '#3a5a8a', skin: SKINS[1], moustache: '#5a3b2a' }, seed: 209 },
});
const tx = (p, s, x, y, sz, col = '#2a2030') => { const g = p.g; g.save(); g.fillStyle = col; g.font = `900 ${sz}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
Object.assign(PROP, {
  pocketwatch: (p, x, y, u) => { p.stroke([[x, y], [x + 4 * u, y - 14 * u]], 1.6 * u, '#c9a040'); p.ell(x + 6 * u, y - 24 * u, 11 * u, 11 * u, '#f4ecd2', 2.4 * u); p.stroke([[x + 6 * u, y - 24 * u], [x + 6 * u, y - 31 * u]], 1.6 * u); p.stroke([[x + 6 * u, y - 24 * u], [x + 11 * u, y - 24 * u]], 1.6 * u); p.dot(x, y, 5.5 * u); },
  timetable: (p, x, y, u) => { p.poly([[x - 26 * u, y - 60 * u], [x + 26 * u, y - 60 * u], [x + 26 * u, y + 6 * u], [x - 26 * u, y + 6 * u]], '#f4ecd2', 2.2 * u); tx(p, 'TRAINS', x, y - 48 * u, 9 * u); tx(p, '5:35', x - 6 * u, y - 26 * u, 13 * u); tx(p, 'PM', x + 16 * u, y - 26 * u, 10 * u, '#c0353a'); p.dot(x, y, 5.5 * u); },
  paper: (p, x, y, u) => { p.poly([[x - 30 * u, y - 52 * u], [x + 30 * u, y - 52 * u], [x + 30 * u, y + 8 * u], [x - 30 * u, y + 8 * u]], '#f4ecd2', 2.4 * u); tx(p, 'NEWS', x, y - 40 * u, 11 * u); for (let i = 0; i < 4; i++) p.stroke([[x - 24 * u, y - 26 * u + i * 7 * u], [x + 24 * u, y - 26 * u + i * 7 * u]], 1.4 * u, '#8a8070'); p.dot(x, y, 5.5 * u); },
  sunsign: (p, x, y, u) => { p.band([[x, y + 30 * u], [x, y - 60 * u]], '#8a5a34', 3.5 * u, 1.2 * u, 'round'); p.poly([[x - 34 * u, y - 104 * u], [x + 34 * u, y - 104 * u], [x + 34 * u, y - 56 * u], [x - 34 * u, y - 56 * u]], '#f6ecd2', 2.4 * u); tx(p, 'SUN', x, y - 88 * u, 15 * u, '#c0353a'); tx(p, 'TIME!', x, y - 70 * u, 15 * u, '#c0353a'); p.dot(x, y, 5.5 * u); },
  gavel2: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 18 * u, y - 24 * u]], '#6a4a2e', 4 * u, 1.2 * u, 'round'); p.poly([[x + 8 * u, y - 36 * u], [x + 32 * u, y - 22 * u], [x + 26 * u, y - 12 * u], [x + 2 * u, y - 26 * u]], '#5a3a22', 2 * u); p.dot(x, y, 5.5 * u); },
  wrench: (p, x, y, u) => { p.band([[x, y + 4 * u], [x + 8 * u, y - 34 * u]], '#8d949c', 4 * u, 1.2 * u, 'round'); p.ell(x + 9 * u, y - 38 * u, 7 * u, 6 * u, '#8d949c', 2 * u); p.dot(x, y, 5.5 * u); },
});
// analog clock face on a square region: g, cx, cy, r, hours (0..24 float), label
export const clockFace = (g, cx, cy, r, hrs, label, col = '#f4ecd2') => { g.save(); g.fillStyle = col; g.strokeStyle = '#141018'; g.lineWidth = r * 0.09; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = r * (i % 3 ? 0.03 : 0.06); g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.8, cy - Math.cos(a) * r * 0.8); g.lineTo(cx + Math.sin(a) * r * 0.92, cy - Math.cos(a) * r * 0.92); g.stroke(); }
  const h = ((hrs % 12) + 12) % 12, m = (hrs % 1 + 1) % 1, ah = h / 12 * Math.PI * 2, am = m * Math.PI * 2; g.lineCap = 'round';
  g.lineWidth = r * 0.09; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ah) * r * 0.5, cy - Math.cos(ah) * r * 0.5); g.stroke();
  g.lineWidth = r * 0.06; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(am) * r * 0.75, cy - Math.cos(am) * r * 0.75); g.stroke();
  g.fillStyle = '#c0353a'; g.beginPath(); g.arc(cx, cy, r * 0.07, 0, 7); g.fill();
  if (label) { g.fillStyle = '#ffffff'; g.font = `bold ${Math.round(r * 0.36)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = r * 0.08; g.strokeStyle = '#141018'; g.strokeText(label, cx, cy + r * 1.32); g.fillText(label, cx, cy + r * 1.32); }
  g.restore(); };
export const drawClockSq = (g, hrs) => { const w = g.canvas.width; g.clearRect(0, 0, w, w); clockFace(g, w / 2, w / 2, w * 0.46, hrs); };
const BT = (g, txt, x, y, sz, col = '#ffffff') => { g.font = `bold ${sz}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = sz * 0.2; g.strokeStyle = '#141018'; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); };
// the big infographic board (2000 x 1125): s = { mode, t, ... }
export const drawInfo = (g, s) => { const W = 2000, H = 1125, t = s.t ?? 1; g.fillStyle = '#1f2f4a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; for (let x = 0; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = '#c9a040'; g.lineWidth = 24; g.strokeRect(12, 12, W - 24, H - 24);
  const m = s.mode;
  if (m === 'two') { clockFace(g, 600, 500, 260, 12, null); clockFace(g, 1400, 500, 260, 15, null); BT(g, 'CITY A: NOON', 600, 900, 90); if (t > 0.5) BT(g, 'CITY B: 3 PM', 1400, 900, 90, '#ffe066'); }
  if (m === 'arc') { g.fillStyle = '#3a5a3a'; g.fillRect(40, 820, W - 80, 260); const xs = [500, 1000, 1500], names = ['PHILADELPHIA', 'NEW YORK', 'BOSTON'];
    xs.forEach((x, i) => { g.fillStyle = '#e8d9b8'; g.fillRect(x - 70, 720, 140, 100); g.fillStyle = '#5d6470'; g.beginPath(); g.moveTo(x - 90, 720); g.lineTo(x, 640); g.lineTo(x + 90, 720); g.fill(); BT(g, names[i], x, 920, 54); });
    g.strokeStyle = 'rgba(255,224,102,0.5)'; g.setLineDash([20, 20]); g.lineWidth = 8; g.beginPath(); g.arc(1000, 1300, 1050, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.setLineDash([]);
    const a = Math.PI * (1.85 - 0.7 * t), sx = 1000 + Math.cos(a) * 1050, sy = 1300 + Math.sin(a) * 1050; g.fillStyle = '#ffe066'; g.beginPath(); g.arc(sx, sy, 70, 0, 7); g.fill(); g.strokeStyle = '#141018'; g.lineWidth = 10; g.stroke(); BT(g, 'SUN', sx, sy, 40, '#141018'); }
  if (m === 'three') { const C = [[500, 'PHILADELPHIA', 11 + 56 / 60], [1000, 'NEW YORK', 12], [1500, 'BOSTON', 12 + 12 / 60]]; const order = [1, 0, 2];
    order.forEach((k, j) => { if (t * 3 > j) { const [x, n, h] = C[k]; clockFace(g, x, 470, 220, h, null); BT(g, n, x, 790, 64); const hh = Math.floor(h), mm = Math.round((h - hh) * 60); BT(g, `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')}`, x, 900, 90, '#ffe066'); } }); }
  if (m === 'noons') { BT(g, 'NOONS ON ONE TRIP', 1000, 200, 100); BT(g, String(Math.round(1 + 23 * t)), 1000, 560, 380, '#ffe066'); for (let i = 0; i < Math.round(1 + 23 * t); i++) clockFace(g, 130 + i * 76, 980, 30, 12 + i * 0.07, null); }
  if (m === 'standards') { BT(g, 'RAILROAD TIME STANDARDS', 1000, 200, 90); BT(g, String(Math.round(50 * t)), 1000, 600, 420, '#ffe066'); BT(g, 'AND COUNTING...', 1000, 960, 70); }
  if (m === 'globe') { const cx = 1000, cy = 560, R = 430; g.fillStyle = '#3a7ac0'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.fillStyle = '#5a9a4a'; for (const [x, y, rx, ry] of [[-180, -120, 150, 110], [120, -60, 200, 140], [-60, 200, 110, 140], [250, 220, 80, 70]]) { g.beginPath(); g.ellipse(cx + x, cy + y, rx, ry, 0.3, 0, 7); g.fill(); }
    const n = Math.round(24 * t); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); for (let i = 0; i < n; i++) { const x = cx - R + (i + 0.5) * (2 * R / 24); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, cy - R); g.lineTo(x, cy + R); g.stroke(); } g.restore();
    g.strokeStyle = '#141018'; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); BT(g, `${n} SLICES`, cx, 1040, 80, '#ffe066'); if (s.same) { BT(g, 'SAME TIME', 1700, 300, 64); BT(g, 'IN EACH SLICE', 1700, 380, 54); clockFace(g, 1700, 560, 110, 3, null); clockFace(g, 300, 560, 110, 3, null); } }
  if (m === 'us') { const cols = ['#c05a5a', '#c9a040', '#5a9a5a', '#5a7ac0'], names = ['PACIFIC', 'MOUNTAIN', 'CENTRAL', 'EASTERN'];
    const shape = [[200, 330], [520, 200], [1000, 210], [1500, 170], [1820, 260], [1760, 520], [1620, 780], [1500, 960], [1120, 900], [800, 960], [420, 820], [230, 640]];
    g.save(); g.beginPath(); shape.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = '#d8cdb0'; g.fill(); g.clip();
    const k = s.k || 0; for (let i = 0; i < 4; i++) if (k > 3 - i || (s.all)) { g.fillStyle = cols[i]; g.fillRect(200 + i * 405, 0, 405, H); }
    g.restore(); g.strokeStyle = '#141018'; g.lineWidth = 12; g.beginPath(); shape.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
    for (let i = 0; i < 4; i++) if (k > 3 - i || s.all) BT(g, names[i], 402 + i * 405, 560, 70); BT(g, 'U.S. TIME ZONES, 1883', 1000, 90, 70, '#ffe066'); }
  if (m === 'greenwich') { g.fillStyle = '#3a7ac0'; g.fillRect(40, 40, W - 80, H - 80); g.fillStyle = '#5a9a4a'; for (const [x, y, rx, ry] of [[500, 400, 300, 220], [560, 820, 160, 200], [1050, 360, 220, 160], [1100, 750, 180, 230], [1550, 420, 340, 200], [1700, 820, 140, 90]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.2, 0, 7); g.fill(); }
    const lx = 1000; g.strokeStyle = '#ffe066'; g.lineWidth = 14; g.setLineDash([30, 16]); g.beginPath(); g.moveTo(lx, 60); g.lineTo(lx, 60 + (H - 120) * t); g.stroke(); g.setLineDash([]); g.fillStyle = '#c0353a'; g.beginPath(); g.arc(lx, 300, 26, 0, 7); g.fill(); BT(g, 'GREENWICH', lx, 220, 70, '#ffe066'); BT(g, '0°', lx + 90, 380, 64); }
  if (m === 'year') { BT(g, 'OFFICIAL U.S. LAW', 1000, 200, 90); BT(g, String(Math.round(1883 + 35 * t)), 1000, 600, 400, t >= 1 ? '#ffe066' : '#ffffff'); if (t >= 1) BT(g, '35 YEARS LATER', 1000, 960, 90, '#ff7060'); }
  if (m === 'world') { const C = [['LONDON', 0], ['NEW YORK', -5], ['MANILA', 8], ['TOKYO', 9], ['SYDNEY', 11], ['L.A.', -8]]; C.forEach(([n, o], i) => { const x = 330 + (i % 3) * 670, y = 330 + Math.floor(i / 3) * 450, h = 12 + o + t * 0.5; clockFace(g, x, y, 140, h, null); BT(g, n, x, y + 200, 56, '#ffe066'); }); }
};
// newspaper (square canvas)
export const drawPaper = (g, l1, l2) => { const w = g.canvas.width; g.save(); g.scale(w / 600, w / 600); g.translate(300, 300); g.rotate(-0.06); g.fillStyle = '#f4ecd2'; g.fillRect(-250, -260, 500, 520); g.strokeStyle = '#141018'; g.lineWidth = 10; g.strokeRect(-250, -260, 500, 520);
  g.fillStyle = '#141018'; g.textAlign = 'center'; g.font = 'bold 44px Georgia, serif'; g.fillText('THE DAILY SENTINEL', 0, -205); g.fillRect(-220, -180, 440, 6); g.font = '900 52px Georgia, serif'; g.fillText(l1, 0, -110); g.fillText(l2, 0, -50);
  g.fillStyle = '#8a8070'; for (let i = 0; i < 6; i++) g.fillRect(-220, 10 + i * 34, 200, 12), g.fillRect(20, 10 + i * 34, 200, 12); g.restore(); };
// ---------------- "Why Are Stop Signs Red?" additions ----------------
const mixc = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
// sign face on a square canvas: s = { shape: 'sq'|'oct', era: 'white'|'yellow'|'red', fade 0..1 (red only) }
export const drawStop = (g, s) => { const w = g.canvas.width; g.clearRect(0, 0, w, w); g.save(); g.scale(w / 512, w / 512);
  let bg = '#f4f0e4', fg = '#141018', rim = '#141018';
  if (s.era === 'yellow') { bg = '#f2c21c'; fg = '#141018'; }
  if (s.era === 'red') { const f = s.fade || 0; bg = f < 0.5 ? mixc('#c8282a', '#e8a6a6', f * 2) : mixc('#e8a6a6', '#ece6dc', (f - 0.5) * 2); fg = mixc('#ffffff', '#ece6dc', Math.max(0, f - 0.4) / 0.6); rim = mixc('#ffffff', '#d8d0c4', f); }
  g.beginPath(); if (s.shape === 'sq') { g.rect(46, 46, 420, 420); } else { for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; const x = 256 + Math.cos(a) * 236, y = 256 + Math.sin(a) * 236; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }
  g.fillStyle = bg; g.fill(); g.lineWidth = 14; g.strokeStyle = '#141018'; g.stroke();
  if (s.era === 'red') { g.save(); g.scale(0.9, 0.9); g.translate(28.4, 28.4); g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; const x = 256 + Math.cos(a) * 236, y = 256 + Math.sin(a) * 236; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.lineWidth = 12; g.strokeStyle = rim; g.stroke(); g.restore(); }
  g.fillStyle = fg; g.font = '900 150px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 256, 266);
  g.restore(); };
// office board (1000 x 1250): shape morph square->octagon, side count, colour
export const drawShapes = (g, s) => { const W = 1000, H = 1250; g.fillStyle = '#1f2f4a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c9a040'; g.lineWidth = 22; g.strokeRect(11, 11, W - 22, H - 22);
  const k = s.k || 0, n = 4 + Math.round(4 * k), cx = 500, cy = 600, R = 330; g.beginPath(); for (let i = 0; i < n; i++) { const a = (n === 4 ? Math.PI / 4 : Math.PI / n) + i * 2 * Math.PI / n; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath();
  g.fillStyle = s.col || '#f4f0e4'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#141018'; g.stroke();
  g.fillStyle = '#141018'; g.font = '900 120px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', cx, cy + 6);
  const T = (t, y, sz, c = '#ffffff') => { g.font = `bold ${sz}px Georgia, serif`; g.lineWidth = sz * 0.2; g.strokeStyle = '#141018'; g.strokeText(t, cx, y); g.fillStyle = c; g.fillText(t, cx, y); };
  if (s.label) T(s.label, 130, 100, s.labelCol || '#ffe066'); if (s.sides) T(`${n} SIDES`, 1100, 96); if (s.stamp) { g.save(); g.translate(cx, 1060); g.rotate(-0.15); g.strokeStyle = '#d0303a'; g.lineWidth = 18; g.strokeRect(-330, -80, 660, 160); g.fillStyle = '#d0303a'; g.font = 'bold 110px Georgia, serif'; g.fillText(s.stamp, 0, 8); g.restore(); } };
// years / fade gauge (400 x 1000)
export const drawFadeGauge = (g, t) => { g.fillStyle = '#1c1420'; g.fillRect(0, 0, 400, 1000); g.strokeStyle = '#c9a040'; g.lineWidth = 14; g.strokeRect(7, 7, 386, 986);
  const grad = g.createLinearGradient(0, 150, 0, 900); grad.addColorStop(0, '#c8282a'); grad.addColorStop(0.5, '#e8a6a6'); grad.addColorStop(1, '#ece6dc'); g.fillStyle = grad; g.fillRect(80, 150, 90, 750);
  g.fillStyle = '#ffffff'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('RED', 190, 170); g.fillText('PINK', 190, 525); g.fillText('BLANK', 190, 880);
  const y = 150 + 750 * t; g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(40, y); g.lineTo(76, y - 22); g.lineTo(76, y + 22); g.fill(); g.strokeStyle = '#141018'; g.lineWidth = 4; g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#ffe066'; g.font = 'bold 60px Georgia, serif'; g.fillText('FADE', 200, 80); };
// ---------------- "The Prisoner Who Got the Police to Dig" additions ----------------
const salakot = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.85 * W, crown + 0.3 * HH], [cx, crown - 0.32 * HH], [cx + 0.85 * W, crown + 0.3 * HH]], '#d9b878', 4 * u); for (let i = 1; i < 4; i++) p.stroke([[cx - 0.85 * W * i / 4, crown + 0.3 * HH - 0.62 * HH * (1 - i / 4) * 0 + 0.0], [cx, crown - 0.32 * HH]], 1.6 * u, '#a8884a'); p.dot(cx, crown - 0.32 * HH, 5 * u, '#8a5a34'); };
const copCap = (p, h) => { const { cx, crown, HH, W, u } = h; p.poly([[cx - 0.42 * W, crown + 0.2 * HH], [cx - 0.36 * W, crown - 0.08 * HH], [cx + 0.36 * W, crown - 0.08 * HH], [cx + 0.42 * W, crown + 0.2 * HH]], '#1f2f5a', 4 * u); p.ell(cx + 0.1 * W, crown + 0.22 * HH, 0.42 * W, 0.05 * HH, '#141018', 3 * u); p.dot(cx, crown + 0.05 * HH, 6 * u, '#e8c040'); };
const prisonStripes = (p, c) => { const { tcx, chin, HH, u } = c; p.stroke([[tcx - 24 * u, chin + 0.2 * HH], [tcx + 24 * u, chin + 0.2 * HH]], 2 * u, '#141018'); tx2(p, '0427', tcx, chin + 0.32 * HH, 10 * u); };
const tx2 = (p, s, x, y, sz, col = '#141018') => { const g = p.g; g.save(); g.fillStyle = col; g.font = `900 ${sz}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
const badge = (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx + 10 * u, chin + 0.16 * HH], [tcx + 18 * u, chin + 0.12 * HH], [tcx + 18 * u, chin + 0.26 * HH], [tcx + 10 * u, chin + 0.26 * HH]], '#e8c040', 1.4 * u); };
Object.assign(OUT, {
  father: { o: { jacket: '#e8dcc0', pants: '#5a4a3a', boots: '#5a3a22', hat: 'none', skin: SKINS[2], moustache: '#d0d0d0' }, head: salakot, seed: 211 },
  prisoner: { o: { jacket: '#e8742a', pants: '#e8742a', boots: '#3a2a20', hat: 'hair', hair: '#1f1a22', skin: SKINS[2] }, extra: prisonStripes, seed: 213 },
  warden: { o: { jacket: '#6a5a3a', pants: '#4a4030', boots: '#1d1a1a', hat: 'none', skin: SKINS[1], moustache: '#2a201a', buttons: '#c9a040', build: 'stout' }, extra: badge, head: copCap, seed: 215 },
  cop1: { o: { jacket: '#2b4c9a', pants: '#1f2f5a', boots: '#1d1a1a', hat: 'none', skin: SKINS[1], buttons: '#e8c040' }, extra: badge, head: copCap, seed: 217 },
  cop2: { o: { jacket: '#2b4c9a', pants: '#1f2f5a', boots: '#1d1a1a', hat: 'none', skin: SKINS[2], moustache: '#2a201a', buttons: '#e8c040' }, extra: badge, head: copCap, seed: 219 },
  cop3: { o: { jacket: '#2b4c9a', pants: '#1f2f5a', boots: '#1d1a1a', hat: 'none', skin: SKINS[0], buttons: '#e8c040' }, extra: badge, head: copCap, seed: 221 },
});
Object.assign(PROP, {
  letter: (p, x, y, u) => { p.poly([[x - 24 * u, y - 56 * u], [x + 24 * u, y - 56 * u], [x + 24 * u, y + 6 * u], [x - 24 * u, y + 6 * u]], '#f4ecd2', 2.2 * u); for (let i = 0; i < 6; i++) p.stroke([[x - 18 * u, y - 46 * u + i * 8 * u], [x + 14 * u - (i % 2) * 8 * u, y - 46 * u + i * 8 * u]], 1.6 * u, '#3a4a8a'); p.dot(x, y, 5.5 * u); },
  hoe: (p, x, y, u) => { p.band([[x, y + 8 * u], [x + 4 * u, y - 56 * u]], '#8a5a34', 4 * u, 1.2 * u, 'round'); p.poly([[x + 4 * u, y - 56 * u], [x + 30 * u, y - 52 * u], [x + 30 * u, y - 42 * u], [x + 4 * u, y - 48 * u]], '#8d949c', 2 * u); p.dot(x, y, 5.5 * u); },
  pen: (p, x, y, u) => { p.band([[x, y + 2 * u], [x + 8 * u, y - 26 * u]], '#2a2a30', 3 * u, 1 * u, 'round'); p.dot(x, y, 5.5 * u); },
});
// a handwritten letter, close-up (square canvas): lines of text, n chars revealed
export const drawLetter = (g, lines, n = 1e9, hi = -1) => { const w = g.canvas.width; g.save(); g.scale(w / 600, w / 600); g.translate(300, 300); g.rotate(-0.04);
  g.fillStyle = '#f4ecd2'; g.fillRect(-250, -280, 500, 560); g.strokeStyle = '#141018'; g.lineWidth = 8; g.strokeRect(-250, -280, 500, 560);
  g.strokeStyle = 'rgba(80,110,180,0.35)'; g.lineWidth = 2; for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(-230, -220 + i * 46); g.lineTo(230, -220 + i * 46); g.stroke(); }
  let left = n; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  lines.forEach((l, i) => { if (left <= 0) return; const t = l.slice(0, Math.max(0, left)); left -= l.length; g.fillStyle = i === hi ? '#c0353a' : '#1f2f6a'; g.font = `italic bold ${i === hi ? 46 : 40}px Georgia, serif`; g.fillText(t, -220, -180 + i * 62); });
  g.restore(); };

// ---------------- "What If the Sun Switched Off?" additions ----------------
const beanie = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx, crown + 0.2 * HH, 0.5 * W, 0.32 * HH, '#2b4c9a', 4 * u, 180, 360); p.band([[cx - 0.5 * W, crown + 0.19 * HH], [cx + 0.5 * W, crown + 0.19 * HH]], '#f2efe6', 0.09 * HH, 2 * u); p.dot(cx, crown - 0.13 * HH, 0.1 * W, '#f2efe6'); };
const scarf = (p, c) => { const { tcx, chin, HH, u } = c; p.band([[tcx - 22 * u, chin + 3 * u], [tcx + 22 * u, chin + 3 * u]], '#2b4c9a', 10 * u, 2 * u, 'round'); p.poly([[tcx + 8 * u, chin + 5 * u], [tcx + 19 * u, chin + 5 * u], [tcx + 17 * u, chin + 0.42 * HH], [tcx + 6 * u, chin + 0.42 * HH]], '#2b4c9a', 2 * u); p.stroke([[tcx + 7 * u, chin + 0.3 * HH], [tcx + 18 * u, chin + 0.3 * HH]], 2 * u, '#f2efe6'); };
const tee = (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 0.2 * HH, 9 * u, 9 * u, '#ff7a3a', 2 * u); p.stroke([[tcx - 6 * u, chin + 0.2 * HH], [tcx + 6 * u, chin + 0.2 * HH]], 1.6 * u, '#fff3b0'); };
Object.assign(OUT, {
  leo: { o: { jacket: '#f2c440', pants: '#2b7ab0', boots: '#e8e2d2', hat: 'hair', hair: '#2a1d16', skin: SKINS[2] }, extra: tee, seed: 211 },
  leoW: { o: { jacket: '#c0353a', pants: '#2a2a34', boots: '#3a2a20', hat: 'none', skin: SKINS[2], buttons: '#f2efe6' }, extra: scarf, head: beanie, seed: 211 },
});
const cone_ = (p, x, y, u, scoop, top) => { p.poly([[x - 10 * u, y - 14 * u], [x + 10 * u, y - 14 * u], [x, y + 16 * u]], '#d9a05a', 2.2 * u); p.stroke([[x - 6 * u, y - 8 * u], [x + 3 * u, y + 6 * u]], 1.2 * u, '#a8743f'); p.stroke([[x + 6 * u, y - 8 * u], [x - 3 * u, y + 6 * u]], 1.2 * u, '#a8743f'); p.ell(x, y - 23 * u, 13 * u, 11 * u, scoop, 2.2 * u); p.ell(x + 3 * u, y - 35 * u, 9 * u, 8 * u, top, 2 * u); };
Object.assign(PROP, {
  icecream: (p, x, y, u) => { cone_(p, x, y, u, '#ff9ac0', '#f6ecd2'); p.ell(x - 8 * u, y - 15 * u, 3 * u, 5 * u, '#ff9ac0', 1.2 * u); p.dot(x, y, 5.5 * u); },
  icefrozen: (p, x, y, u) => { cone_(p, x, y, u, '#cfe6ff', '#eef6ff'); for (const [dx, dy] of [[-9, -18], [7, -14]]) p.poly([[x + dx * u - 2 * u, y + dy * u], [x + dx * u + 2 * u, y + dy * u], [x + dx * u, y + dy * u + 8 * u]], '#bfe0ff', 1 * u); p.stroke([[x + 14 * u, y - 46 * u], [x + 14 * u, y - 36 * u]], 1.6 * u, '#ffffff'); p.stroke([[x + 9 * u, y - 41 * u], [x + 19 * u, y - 41 * u]], 1.6 * u, '#ffffff'); p.dot(x, y, 5.5 * u); },
  telescope: (p, x, y, u) => { p.band([[x - 14 * u, y + 10 * u], [x + 26 * u, y - 36 * u]], '#3a3a44', 10 * u, 1.8 * u); p.band([[x + 20 * u, y - 29 * u], [x + 30 * u, y - 41 * u]], '#c9a040', 13 * u, 1.8 * u); p.dot(x, y, 5.5 * u); },
  mirror: (p, x, y, u) => { p.band([[x, y + 6 * u], [x, y - 14 * u]], '#8a5a34', 4.5 * u, 1.2 * u, 'round'); p.ell(x, y - 32 * u, 15 * u, 18 * u, '#cfe9ff', 3 * u); p.ell(x - 5 * u, y - 37 * u, 4 * u, 8 * u, '#ffffff', 0); p.dot(x, y, 5.5 * u); },
});
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
/** mission-clock panel, 1024 x 360 */
export const drawClockPanel = (g, txt, col = '#ffd24a') => { g.clearRect(0, 0, 1024, 360); rr(g, 16, 16, 992, 328, 60); g.fillStyle = '#10141f'; g.fill(); g.lineWidth = 22; g.strokeStyle = col; g.stroke(); rr(g, 46, 46, 932, 268, 40); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.18)'; g.stroke();
  g.font = `900 ${Math.min(190, Math.round(1500 / Math.max(6, txt.length)))}px 'Courier New', monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 30; g.fillStyle = col; g.fillText(txt, 512, 188); g.shadowBlur = 0; };
/** thermometer board, 400 x 1000; temp in deg C */
export const drawThermo = (g, temp) => { g.clearRect(0, 0, 400, 1000); rr(g, 10, 10, 380, 980, 50); g.fillStyle = '#22304a'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#c9a040'; g.stroke();
  const Y = (t) => 800 - (t + 80) / 120 * 680; g.font = "bold 46px Georgia, serif"; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (const t of [40, 20, 0, -20, -40, -60, -80]) { g.fillStyle = t === 0 ? '#9fd4ff' : '#f4ecd2'; g.fillText(String(t), 150, Y(t)); g.fillRect(250, Y(t) - 3, 50, 6); }
  rr(g, 190, 90, 56, 740, 28); g.fillStyle = '#f4f8ff'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#141018'; g.stroke();
  const col = temp > 0 ? '#e2453c' : '#4aa8ff'; g.fillStyle = col; rr(g, 200, Y(Math.max(-80, Math.min(40, temp))), 36, 840 - Y(Math.max(-80, Math.min(40, temp))), 18); g.fill();
  g.beginPath(); g.arc(218, 880, 70, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = '#141018'; g.stroke();
  g.font = "900 64px Georgia, serif"; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = '#141018'; const s = `${Math.round(temp)}°C`; g.strokeText(s, 218, 52); g.fillStyle = temp > 0 ? '#ffb0a0' : '#bfe4ff'; g.fillText(s, 218, 52); };
/** soft radial glow, any square canvas */
export const drawGlow = (g, col = '255,230,140', a = 1) => { const w = g.canvas.width, r = w / 2, gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.25, `rgba(${col},${a * 0.55})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, w, w); };
/** big question mark ring for the empty spot */
export const drawEmpty = (g) => { const w = g.canvas.width; g.save(); g.scale(w / 512, w / 512); g.setLineDash([30, 22]); g.lineWidth = 14; g.strokeStyle = '#ffe9a0'; g.beginPath(); g.arc(256, 256, 200, 0, 7); g.stroke(); g.setLineDash([]); drawText2(g, '?', 256, 266, 300); g.restore(); };
const drawText2 = (g, t, x, y, sz, col = '#ffe066') => { g.font = `bold ${sz}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = sz * 0.08; g.strokeStyle = '#141018'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
/** little crab, 512 x 512 */
export const drawCrab = (g, t = 0) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 512, w / 512); const k = Math.sin(t) * 10;
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) p.stroke([[256 + s * 70, 300 + i * 20], [256 + s * 150, 330 + i * 30 + k * s], [256 + s * 170, 400 + i * 20]], 10); p.stroke([[256 + s * 90, 250], [256 + s * 150, 170 + k]], 12); p.ell(256 + s * 165, 145 + k, 42, 32, '#e86a3a', 10); }
  p.ell(256, 290, 120, 75, '#e86a3a', 10); for (const s of [-1, 1]) { p.stroke([[256 + s * 30, 220], [256 + s * 36, 180]], 8); p.dot(256 + s * 36, 172, 16, '#141018'); } g.restore(); };

// ---------------- "What If You Fell Through the Earth?" additions ----------------
const helmetGlass = (p, h) => { const { cx, hc, W, HH, u } = h; p.ell(cx, hc + 2 * u, 0.66 * W, 0.6 * HH, 'rgba(190,225,255,0.22)', 4 * u); p.stroke([[cx - 0.4 * W, hc - 0.3 * HH], [cx - 0.25 * W, hc - 0.42 * HH]], 3 * u, '#ffffff'); };
const suitPack = (p, c) => { const { tcx, chin, HH, u } = c; p.poly([[tcx - 12 * u, chin + 0.18 * HH], [tcx + 12 * u, chin + 0.18 * HH], [tcx + 12 * u, chin + 0.36 * HH], [tcx - 12 * u, chin + 0.36 * HH]], '#c9d2dc', 2 * u); p.dot(tcx - 5 * u, chin + 0.27 * HH, 2.4 * u, '#e2453c'); p.dot(tcx + 5 * u, chin + 0.27 * HH, 2.4 * u, '#3a9a5a'); p.ell(tcx - 20 * u, chin + 0.05 * HH, 5 * u, 4 * u, '#2b4c9a', 1.4 * u); };
Object.assign(OUT, {
  leoSuit: { o: { jacket: '#f2f2f0', pants: '#e6e6e2', boots: '#8a8a96', hat: 'hair', hair: '#2a1d16', skin: SKINS[2] }, extra: suitPack, head: helmetGlass, seed: 211 },
});
const sandw = (p, x, y, u, k = 1) => { p.poly([[x - 20 * u * k, y - 4 * u * k], [x + 20 * u * k, y - 4 * u * k], [x + 18 * u * k, y + 6 * u * k], [x - 18 * u * k, y + 6 * u * k]], '#e8c07a', 2 * u * k); p.band([[x - 21 * u * k, y - 7 * u * k], [x + 21 * u * k, y - 7 * u * k]], '#5fae4a', 4 * u * k, 1.2 * u * k); p.band([[x - 19 * u * k, y - 11 * u * k], [x + 19 * u * k, y - 11 * u * k]], '#e2453c', 4 * u * k, 1.2 * u * k); p.ell(x, y - 18 * u * k, 21 * u * k, 8 * u * k, '#e8c07a', 2 * u * k, 180, 360); p.stroke([[x - 21 * u * k, y - 18 * u * k], [x + 21 * u * k, y - 18 * u * k]], 2 * u * k); };
Object.assign(PROP, { sandwich: (p, x, y, u) => { sandw(p, x, y - 6 * u, u); p.dot(x, y, 5.5 * u); } });
/** floating sandwich, 512 x 512 */
export const drawSandwich = (g, rot = 0) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 512, w / 512); g.translate(256, 256); g.rotate(rot); g.translate(-256, -256); sandw(p, 256, 290, 4.2); g.restore(); };
/** bullet, 512 x 256 (points up when card is upright) */
export const drawBullet = (g) => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 256, w / 256); p.poly([[108, 230], [148, 230], [148, 120], [128, 60], [108, 120]], '#c9a040', 6); p.stroke([[108, 150], [148, 150]], 5); for (let i = 0; i < 3; i++) p.stroke([[100 + i * 22, 250], [100 + i * 22, 300]], 4, 'rgba(255,255,255,0.7)'); g.restore(); };
/** map: New York -> London, 1024 x 640, t = arc progress */
export const drawMap = (g, t = 1) => { g.fillStyle = '#1c3a5e'; g.fillRect(0, 0, 1024, 640); g.strokeStyle = '#c9a040'; g.lineWidth = 18; g.strokeRect(9, 9, 1006, 622);
  g.fillStyle = '#4f8a4a'; g.beginPath(); g.ellipse(170, 330, 190, 230, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(860, 260, 170, 200, 0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(560, 120, 80, 55, 0, 0, 7); g.fill();
  const A = [250, 300], B = [800, 230], C = [525, 60]; g.setLineDash([26, 18]); g.lineWidth = 12; g.strokeStyle = '#ffe066'; g.beginPath(); g.moveTo(...A);
  for (let i = 1; i <= 40 * t; i++) { const s = i / 40, x = (1 - s) ** 2 * A[0] + 2 * (1 - s) * s * C[0] + s * s * B[0], y = (1 - s) ** 2 * A[1] + 2 * (1 - s) * s * C[1] + s * s * B[1]; g.lineTo(x, y); } g.stroke(); g.setLineDash([]);
  for (const [P, s] of [[A, 'NEW YORK'], [B, 'LONDON']]) { g.fillStyle = '#e2453c'; g.beginPath(); g.arc(P[0], P[1], 22, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#141018'; g.stroke();
    g.font = '900 58px Georgia, serif'; g.textAlign = 'center'; g.lineWidth = 12; g.strokeText(s, P[0], P[1] + 80); g.fillStyle = '#ffffff'; g.fillText(s, P[0], P[1] + 80); }
  if (t >= 1) { g.font = '900 120px Georgia, serif'; g.lineWidth = 18; g.strokeStyle = '#141018'; g.strokeText('12 MIN', 525, 520); g.fillStyle = '#ffe066'; g.fillText('12 MIN', 525, 520); } };
/** speed lines, 512 x 512, vertical streaks */
export const drawStreaks = (g, seed = 1) => { const w = g.canvas.width; g.save(); g.scale(w / 512, w / 512); g.lineCap = 'round'; let s = seed * 9301; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 16; i++) { const x = r() * 512, y = r() * 512, L = 60 + r() * 160; g.strokeStyle = `rgba(255,240,210,${0.35 + r() * 0.5})`; g.lineWidth = 4 + r() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + L); g.stroke(); } g.restore(); };
/** curved arrow pointing down (towards the centre), 512 x 512 */
export const drawArrowDown = (g, col = '#ff5a4a') => { const w = g.canvas.width, p = new Pen(g); g.save(); g.scale(w / 512, w / 512); p.band([[256, 60], [256, 330]], col, 70, 10); p.poly([[150, 320], [362, 320], [256, 470]], col, 10); g.restore(); };
