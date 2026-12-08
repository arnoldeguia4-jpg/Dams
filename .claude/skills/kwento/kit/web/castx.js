// Cast for "Maling Send": Daniel (blue polo with a big "D"), Bea, Marco, Lia, the priest, Marco's wife, guests; props; phone/screen drawings.
import { OUT, PROP, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble } from './cast.js';
import { SKINS, INK } from './toonbase.js';
export { OUT, PROP, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble, INK };

const tx0 = (g, s, x, y, sz, col = '#2a2030', o = {}) => { g.save(); g.fillStyle = col; g.font = `${o.it ? 'italic ' : ''}${o.w || 900} ${sz}px ${o.ff || 'Arial, sans-serif'}`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle';
  if (o.max) { let z = sz; while (z > 8 && g.measureText(s).width > o.max) { z *= 0.94; g.font = `${o.it ? 'italic ' : ''}${o.w || 900} ${Math.round(z)}px ${o.ff || 'Arial, sans-serif'}`; } } g.fillText(s, x, y); g.restore(); };
const tx = tx0;
const rr = (g, x, y, w, h, r, fill, stroke, lw = 4) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };

// ---- torso extras ----
/** big "D" emblem: white circle, blue D */
const dBadge = (p, c, k = 1, ring = '#ffffff', letter = '#1f4fae') => { const { tcx, chin, HH, u } = c, y = chin + 0.3 * HH;
  p.ell(tcx, y, 17 * u * k, 17 * u * k, ring, 2.6 * u); const g = p.g; g.save(); g.fillStyle = letter; g.strokeStyle = INK; g.lineWidth = 1.6 * u * k;
  g.font = `900 ${26 * u * k}px Arial Black, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('D', tcx, y + 1 * u * k); g.fillText('D', tcx, y + 1 * u * k); g.restore(); };
const poloD = (p, c) => { const { tcx, chin, HH, u } = c;
  for (const s of [-1, 1]) p.poly([[tcx, chin + 2 * u], [tcx + s * 15 * u, chin - 1 * u], [tcx + s * 13 * u, chin + 9 * u]], '#f2efe6', 2 * u);
  p.stroke([[tcx, chin + 2 * u], [tcx, chin + 0.14 * HH]], 2 * u); p.dot(tcx, chin + 0.08 * HH, 2 * u, '#f2efe6');
  dBadge(p, c); p.stroke([[tcx - 30 * u, chin + 0.62 * HH], [tcx + 30 * u, chin + 0.62 * HH]], 4 * u, '#f2c440'); };
const barongD = (p, c) => { const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 8 * u, chin], [tcx, chin + 0.12 * HH], [tcx + 8 * u, chin]], '#e8e0cc', 1.6 * u);
  for (let i = 0; i < 6; i++) { const y = chin + (0.1 + i * 0.08) * HH; p.stroke([[tcx - 6 * u, y], [tcx - 1 * u, y + 3 * u], [tcx + 4 * u, y]], 1.4 * u, '#c9b88a'); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ell(tcx + s * 20 * u, chin + (0.14 + i * 0.12) * HH, 3 * u, 4 * u, null, 1.2 * u);
  dBadge(p, { ...c, tcx: tcx - 17 * u, chin: chin - 0.12 * HH }, 0.62, '#1f4fae', '#ffffff'); };
const shirtMarco = (p, c) => { const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 12 * u, chin], [tcx, chin + 0.2 * HH], [tcx + 12 * u, chin]], '#e8b08a', 2 * u);
  p.stroke([[tcx - 10 * u, chin + 4 * u], [tcx, chin + 0.16 * HH], [tcx + 10 * u, chin + 4 * u]], 2.4 * u, '#e8c040'); p.dot(tcx, chin + 0.17 * HH, 3 * u, '#e8c040'); };
const suitMarco = (p, c) => { const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 10 * u, chin], [tcx, chin + 0.32 * HH], [tcx + 10 * u, chin]], '#ffffff', 2 * u);
  p.poly([[tcx - 7 * u, chin + 3 * u], [tcx, chin + 8 * u], [tcx + 7 * u, chin + 3 * u], [tcx, chin - 2 * u]], '#7a2a3a', 1.6 * u);
  p.ell(tcx + 20 * u, chin + 0.14 * HH, 5 * u, 5 * u, '#f29bb8', 1.4 * u); };
const blazer = (p, c) => { const { tcx, chin, HH, u } = c;
  p.poly([[tcx - 12 * u, chin], [tcx, chin + 0.26 * HH], [tcx + 12 * u, chin]], '#f6f2ea', 2 * u);
  for (const s of [-1, 1]) p.stroke([[tcx + s * 13 * u, chin + 1 * u], [tcx + s * 4 * u, chin + 0.42 * HH]], 2.4 * u);
  p.dot(tcx + 18 * u, chin + 0.2 * HH, 3 * u, '#f2c440'); };
const dressTop = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 16 * u, 6 * u, col, 2 * u);
  p.stroke([[tcx - 26 * u, chin + 0.5 * HH], [tcx + 26 * u, chin + 0.5 * HH]], 3 * u, '#ffffff'); };
const gown = (p, c) => { const { tcx, chin, HH, u } = c; for (let i = 0; i < 7; i++) p.dot(tcx - 18 * u + i * 6 * u, chin + 0.06 * HH + (i % 2) * 2 * u, 2.4 * u, '#e8d8a8');
  p.stroke([[tcx - 26 * u, chin + 0.48 * HH], [tcx + 26 * u, chin + 0.48 * HH]], 3 * u, '#e8d8a8'); };
const robe = (p, c) => { const { tcx, chin, HH, u } = c; for (const s of [-1, 1]) p.band([[tcx + s * 10 * u, chin], [tcx + s * 12 * u, chin + 0.95 * HH]], '#2f7a4a', 8 * u, 1.4 * u);
  p.stroke([[tcx - 4 * u, chin + 0.3 * HH], [tcx + 4 * u, chin + 0.3 * HH]], 2 * u, '#e8c040'); p.stroke([[tcx, chin + 0.24 * HH], [tcx, chin + 0.38 * HH]], 2 * u, '#e8c040'); };
const tee = (col) => (p, c) => { const { tcx, chin, HH, u } = c; p.ell(tcx, chin + 3 * u, 14 * u, 5 * u, col, 2 * u); };

// ---- heads ----
const earrings = (p, h) => { const { cx, hc, W, u } = h; for (const s of [-1, 1]) { p.ell(cx + s * 0.47 * W, hc + 0.18 * W, 5 * u, 7 * u, '#e8b830', 1.8 * u); } };
const blush = (p, h) => { const { cx, hc, W, u } = h; const g = p.g; g.save(); g.globalAlpha = 0.35; for (const s of [-1, 1]) { g.fillStyle = '#ff7a9a'; g.beginPath(); g.ellipse(cx + s * 0.26 * W, hc + 0.12 * W, 8 * u, 5 * u, 0, 0, 7); g.fill(); } g.restore(); };
const lashes = (p, h) => { const { cx, hc, W, u, facing } = h, fx = cx + 7 * u * (facing || 0); for (const s of [-1, 1]) p.stroke([[fx + s * 13 * u + 7 * u * s, hc - 6 * u], [fx + s * 13 * u + 11 * u * s, hc - 10 * u]], 1.8 * u); };
const beaHead = (p, h) => { earrings(p, h); blush(p, h); lashes(p, h); };
const veil = (p, h) => { const { cx, crown, HH, W, u } = h, y = crown + 0.12 * HH;
  p.poly([[cx - 0.22 * W, y], [cx - 0.14 * W, y - 0.14 * HH], [cx - 0.05 * W, y - 0.04 * HH], [cx, y - 0.18 * HH], [cx + 0.05 * W, y - 0.04 * HH], [cx + 0.14 * W, y - 0.14 * HH], [cx + 0.22 * W, y]], '#f2c440', 2.4 * u);
  for (const x of [-0.14, 0, 0.14]) p.dot(cx + x * W, y - (x ? 0.12 : 0.16) * HH, 3 * u, '#c0353a'); beaHead(p, h); };
const glassesL = (p, h) => { const { cx, hc, u, facing } = h, fx = cx + 7 * u * (facing || 0); for (const s of [-1, 1]) p.ell(fx + s * 13 * u, hc, 11 * u, 9 * u, null, 2.6 * u); p.stroke([[fx - 3 * u, hc - 1 * u], [fx + 3 * u, hc - 1 * u]], 2.2 * u); blush(p, h); };
const slick = (p, h) => { const { cx, crown, HH, W, u } = h; p.ell(cx + 0.08 * W, crown + 0.08 * HH, 0.3 * W, 0.1 * HH, '#14101a', 3 * u, 180, 360); };
const curls = (p, h) => { const { cx, crown, HH, W, u } = h; for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; p.ell(cx + Math.cos(a) * 0.46 * W, crown + 0.26 * HH + Math.sin(a) * 0.26 * HH, 0.12 * W, 0.1 * HH, '#5a2a1c', 2.4 * u); } earrings(p, h); };
const tuft = (p, h) => { const { cx, crown, HH, W, u } = h; p.stroke([[cx - 0.06 * W, crown + 0.02 * HH], [cx + 0.02 * W, crown - 0.08 * HH], [cx + 0.08 * W, crown + 0.02 * HH]], 4 * u, '#2a1d16'); };

const S0 = SKINS[0], S1 = SKINS[1], S2 = SKINS[2];
Object.assign(OUT, {
  dan: { o: { jacket: '#2f6fd0', pants: '#2a2f3a', boots: '#2a2220', hat: 'hair', hair: '#2a1d16', skin: S1, buttons: '#f2efe6' }, extra: poloD, head: tuft, seed: 401 },
  danW: { o: { jacket: '#f4efe2', pants: '#24242c', boots: '#1d1a1a', hat: 'hair', hair: '#2a1d16', skin: S1, buttons: '#c9b88a' }, extra: barongD, head: tuft, seed: 401 },
  bea: { o: { jacket: '#f29bb8', pants: '#f29bb8', boots: '#c0506a', hat: 'hair', hair: '#4a2a1c', longHair: 1.9, skin: S0, dress: '#f29bb8' }, extra: dressTop('#f6c0d0'), head: beaHead, seed: 403 },
  beaG: { o: { jacket: '#fbf8f2', pants: '#fbf8f2', boots: '#e8e0d0', hat: 'hair', hair: '#4a2a1c', longHair: 1.9, skin: S0, dress: '#fbf8f2' }, extra: gown, head: veil, seed: 403 },
  marco: { o: { jacket: '#7a2a3a', pants: '#2a2a34', boots: '#1d1a1a', hat: 'hair', hair: '#14101a', skin: S2, moustache: '#14101a', buttons: '#e8c040' }, extra: shirtMarco, head: slick, seed: 405 },
  marcoS: { o: { jacket: '#26262e', pants: '#26262e', boots: '#141018', hat: 'hair', hair: '#14101a', skin: S2, moustache: '#14101a', buttons: '#5a5a66' }, extra: suitMarco, head: slick, seed: 405 },
  lia: { o: { jacket: '#2f8f7a', pants: '#3a3448', boots: '#2a2220', hat: 'hair', hair: '#2a1d16', longHair: 1.45, skin: S1 }, extra: blazer, head: glassesL, seed: 407 },
  liaW: { o: { jacket: '#f6b8a8', pants: '#f6b8a8', boots: '#c0506a', hat: 'hair', hair: '#2a1d16', longHair: 1.45, skin: S1, dress: '#f6b8a8' }, extra: dressTop('#fbd8cc'), head: glassesL, seed: 407 },
  pari: { o: { jacket: '#f4f0e6', pants: '#f4f0e6', boots: '#2a2220', hat: 'hair', hair: '#c8c8c8', skin: S1, dress: '#f4f0e6', build: 'stout' }, extra: robe, seed: 409 },
  wife: { o: { jacket: '#c0303a', pants: '#c0303a', boots: '#2a2220', hat: 'hair', hair: '#5a2a1c', longHair: 1.3, skin: S2, dress: '#c0303a', build: 'stout' }, extra: dressTop('#e85a5a'), head: curls, seed: 411 },
});
const GC = ['#3f6fb5', '#8c3b4a', '#5d7a3a', '#b5653f', '#2f5f6a', '#7b5ac9', '#c9a040', '#4a4a56'];
/** wedding guest v */
export const guest = (v) => { const o = { jacket: GC[v % 8], pants: '#2a2a34', boots: '#2a2220', hat: 'hair', hair: ['#2a1d16', '#14101a', '#5a3b2a', '#c8c8c8'][v % 4], skin: SKINS[v % 4] };
  if (v % 2) return { o: { ...o, dress: GC[(v + 3) % 8], longHair: 1.3 + (v % 3) * 0.2 }, extra: dressTop('#ffffff'), head: earrings, seed: 500 + v };
  return { o: { ...o, buttons: '#d9d4c4', moustache: v % 3 === 0 ? '#2a201a' : undefined }, extra: tee('#ffffff'), seed: 500 + v }; };
Object.assign(ARM, { cross: [26, 30, -16, 30, true], fist: [20, -30, 26, -74], phone: [18, 34, -4, -8, true], cover: [18, 20, -8, -36, true], low: [22, 40, 30, 70, true], present: [30, 10, 52, 0, true], wipe: [18, 20, -14, -30, true] });

// ---- props ----
Object.assign(PROP, {
  phone: (p, x, y, u) => { p.poly([[x - 9 * u, y - 30 * u], [x + 9 * u, y - 30 * u], [x + 9 * u, y + 2 * u], [x - 9 * u, y + 2 * u]], '#22222a', 2 * u); p.poly([[x - 7 * u, y - 27 * u], [x + 7 * u, y - 27 * u], [x + 7 * u, y - 2 * u], [x - 7 * u, y - 2 * u]], '#9fd4ff', 0); p.dot(x, y, 5.5 * u); },
  coffee: (p, x, y, u) => { p.poly([[x - 10 * u, y - 22 * u], [x + 10 * u, y - 22 * u], [x + 8 * u, y + 4 * u], [x - 8 * u, y + 4 * u]], '#f6f2ea', 2 * u); p.band([[x - 10 * u, y - 12 * u], [x + 10 * u, y - 12 * u]], '#8a5a34', 6 * u, 1 * u); p.dot(x, y, 5.5 * u); },
  paper: (p, x, y, u) => { p.poly([[x - 20 * u, y - 52 * u], [x + 20 * u, y - 52 * u], [x + 20 * u, y + 4 * u], [x - 20 * u, y + 4 * u]], '#fbf8f2', 2.2 * u); for (let i = 0; i < 5; i++) p.stroke([[x - 14 * u, y - 42 * u + i * 8 * u], [x + 14 * u, y - 42 * u + i * 8 * u]], 1.4 * u, '#8a8a96'); p.dot(x, y, 5.5 * u); },
  envelope: (p, x, y, u) => { p.poly([[x - 26 * u, y - 34 * u], [x + 26 * u, y - 34 * u], [x + 26 * u, y + 4 * u], [x - 26 * u, y + 4 * u]], '#e8dcc0', 2.4 * u); p.stroke([[x - 26 * u, y - 34 * u], [x, y - 14 * u], [x + 26 * u, y - 34 * u]], 2 * u); p.dot(x, y, 5.5 * u); },
  wrench: (p, x, y, u) => { p.band([[x, y + 6 * u], [x + 6 * u, y - 36 * u]], '#9aa3a8', 6 * u, 1.6 * u, 'round'); p.ell(x + 7 * u, y - 40 * u, 9 * u, 8 * u, '#9aa3a8', 2 * u); p.dot(x, y, 5.5 * u); },
  bouquet: (p, x, y, u) => { p.poly([[x - 6 * u, y + 2 * u], [x + 6 * u, y + 2 * u], [x + 2 * u, y + 26 * u], [x - 2 * u, y + 26 * u]], '#6aa86a', 1.6 * u); for (const [dx, dy, c] of [[-12, -6, '#f29bb8'], [10, -8, '#ffffff'], [0, -16, '#f6c0d0'], [-6, -20, '#ffffff'], [12, -20, '#f29bb8']]) p.ell(x + dx * u, y + dy * u, 9 * u, 8 * u, c, 1.6 * u); p.dot(x, y, 5.5 * u); },
  remote: (p, x, y, u) => { p.poly([[x - 6 * u, y - 26 * u], [x + 6 * u, y - 26 * u], [x + 6 * u, y + 2 * u], [x - 6 * u, y + 2 * u]], '#2a2a34', 1.8 * u); p.dot(x, y - 18 * u, 3 * u, '#e2303a'); p.dot(x, y, 5.5 * u); },
  mic: (p, x, y, u) => { p.band([[x, y + 4 * u], [x, y - 22 * u]], '#2a2a34', 5 * u, 1.2 * u, 'round'); p.ell(x, y - 28 * u, 8 * u, 9 * u, '#8a8e96', 2 * u); p.dot(x, y, 5.5 * u); },
  gownPic: (p, x, y, u) => { p.poly([[x - 22 * u, y - 44 * u], [x + 22 * u, y - 44 * u], [x + 22 * u, y + 4 * u], [x - 22 * u, y + 4 * u]], '#f6f2ea', 2.2 * u); p.poly([[x - 4 * u, y - 36 * u], [x + 4 * u, y - 36 * u], [x + 12 * u, y - 4 * u], [x - 12 * u, y - 4 * u]], '#fbf8f2', 1.4 * u); p.dot(x, y, 5.5 * u); },
});

// ---------------- phone / screen drawings (fx cards, 600 x 1000 phone) ----------------
const phoneFrame = (g, bg, draw) => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 600, h / 1000);
  rr(g, 40, 20, 520, 960, 70, '#16161c', INK, 10); rr(g, 64, 60, 472, 880, 46, bg, null); g.save(); g.beginPath(); g.roundRect(64, 60, 472, 880, 46); g.clip(); draw(g); g.restore();
  rr(g, 250, 72, 100, 22, 11, '#16161c', null); g.restore(); };
/** lock screen with a voice-message notification from Bea; k = notification pop 0..1, unsent: show 'unsent' state, play: waveform progress 0..1 */
export const drawPhoneVM = (g, { k = 1, unsent = 0, play = 0, rec = 0, time = '12:04' }) => phoneFrame(g, '#2a2450', (g) => {
  const gr = g.createLinearGradient(0, 60, 0, 940); gr.addColorStop(0, '#3a2f6a'); gr.addColorStop(1, '#c0507a'); g.fillStyle = gr; g.fillRect(64, 60, 472, 880);
  tx(g, 'Martes, Disyembre 1', 300, 160, 26, '#ffffffcc', { w: 600 }); tx(g, time, 300, 240, 96, '#ffffff', { w: 300 });
  if (k > 0) { g.save(); g.translate(300, 470); g.scale(k, k); g.translate(-300, -470);
    rr(g, 84, 380, 432, 180, 30, unsent > 0.5 ? '#ffffffd8' : '#ffffffee', null);
    g.fillStyle = '#f29bb8'; g.beginPath(); g.arc(140, 430, 30, 0, 7); g.fill(); tx(g, 'B', 140, 432, 32, '#ffffff');
    tx(g, 'Bea ♥', 186, 418, 28, '#2a2030', { al: 'left' }); tx(g, '· ngayon', 300, 418, 22, '#7a7080', { al: 'left', w: 500 });
    if (unsent > 0.5) { tx(g, 'Bea unsent a message.', 110, 500, 28, '#8a8090', { al: 'left', it: 1, w: 600 }); }
    else { g.fillStyle = '#3a6fd8'; g.beginPath(); g.arc(130, 500, 22, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(123, 488); g.lineTo(123, 512); g.lineTo(141, 500); g.fill();
      for (let i = 0; i < 26; i++) { const hh = 8 + 26 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)); g.fillStyle = i / 26 < play ? '#3a6fd8' : '#b8b0c8'; g.fillRect(166 + i * 12, 500 - hh / 2, 7, hh); }
      tx(g, '0:09', 488, 500, 22, '#7a7080', { w: 600 }); }
    g.restore(); }
  if (rec > 0) { rr(g, 150, 640, 300, 70, 35, '#e2303a', null); g.fillStyle = '#fff'; g.beginPath(); g.arc(190, 675, 12, 0, 7); g.fill(); tx(g, 'NAI-RECORD ✓', 320, 676, 26, '#ffffff'); }
});
/** incoming call / in-call screen */
export const drawPhoneCall = (g, name, sub = 'tumatawag…', col = '#f29bb8') => phoneFrame(g, '#1e1a2a', (g) => {
  const gr = g.createLinearGradient(0, 60, 0, 940); gr.addColorStop(0, '#2a2240'); gr.addColorStop(1, '#4a2a4a'); g.fillStyle = gr; g.fillRect(64, 60, 472, 880);
  g.fillStyle = col; g.beginPath(); g.arc(300, 340, 90, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.stroke(); tx(g, name[0], 300, 344, 90, '#ffffff');
  tx(g, name, 300, 500, 52, '#ffffff'); tx(g, sub, 300, 556, 28, '#ffffffaa', { w: 500 });
  for (const [x, c] of [[190, '#e2303a'], [410, '#2fb35a']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 820, 48, 0, 7); g.fill(); } });
/** camera recording view of the café (hidden phone): frame k */
export const drawPhoneRec = (g, t) => phoneFrame(g, '#000', (g) => {
  g.fillStyle = '#3a2a22'; g.fillRect(64, 60, 472, 880); g.fillStyle = '#c9a27a'; g.fillRect(64, 560, 472, 380);
  g.fillStyle = '#e8d8b8'; g.fillRect(120, 220, 360, 220); g.fillStyle = '#8ac0e8'; g.fillRect(140, 240, 320, 180);
  for (const [x, c] of [[220, '#f29bb8'], [380, '#7a2a3a']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 640, 50, 90, 0, 0, 7); g.fill(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(x, 520, 46, 0, 7); g.fill(); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.strokeRect(150, 440, 300, 300);
  g.fillStyle = '#e2303a'; g.beginPath(); g.arc(110, 110, 12 + 3 * Math.sin(t * 6), 0, 7); g.fill(); tx(g, 'REC 00:' + String(10 + Math.floor(t * 2) % 50).padStart(2, '0'), 200, 112, 30, '#ffffff', { w: 700 });
  rr(g, 260, 820, 80, 80, 40, null, '#ffffff', 8); g.fillStyle = '#e2303a'; g.beginPath(); g.arc(300, 860, 26, 0, 7); g.fill(); });
/** document: 'co' (co-ownership), 'cancel' (pagbawi), progress of the red stamp k */
export const drawDoc = (g, kind, k = 0) => { const w = g.canvas.width; g.save(); g.scale(w / 600, g.canvas.height / 800);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(70, 50, 480, 720); rr(g, 50, 30, 480, 720, 8, '#fbf8f2', INK, 8);
  tx(g, kind === 'co' ? 'KASUNDUAN' : 'ABISO', 290, 110, 50, '#2a2030', { ff: 'Georgia, serif' });
  tx(g, kind === 'co' ? 'CO-OWNERSHIP: D-MOTORS' : 'PAGBAWI NG BAYAD', 290, 170, 30, kind === 'co' ? '#1f4fae' : '#b8283a', { ff: 'Georgia, serif' });
  for (let i = 0; i < 9; i++) { g.fillStyle = '#b8b4c0'; g.fillRect(100, 230 + i * 40, i % 3 === 2 ? 260 : 380, 10); }
  g.strokeStyle = '#2a2030'; g.lineWidth = 3; g.beginPath(); g.moveTo(110, 660); g.lineTo(300, 660); g.stroke(); tx(g, 'Pirma', 205, 690, 22, '#6a6070', { w: 500 });
  if (k > 0) { g.save(); g.translate(400, 600); g.rotate(-0.25); g.scale(1 + 1.5 * (1 - k), 1 + 1.5 * (1 - k)); g.globalAlpha = Math.min(1, k * 1.5);
    g.strokeStyle = '#d8283a'; g.lineWidth = 10; g.strokeRect(-150, -55, 300, 110); tx(g, kind === 'co' ? 'HINDI PIPIRMA' : 'KANSELADO', 0, 4, 44, '#d8283a'); g.restore(); }
  g.restore(); };
/** venue big screen: mode 'wave' (audio playback progress t) or 'video' (café clip) or 'title' */
export const drawScreen = (g, mode, t = 0, noText = false) => { const tx = noText ? () => {} : tx0; const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 1600, h / 900);
  g.fillStyle = '#0e0e16'; g.fillRect(0, 0, 1600, 900);
  if (mode === 'title') { const gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, '#f6e6ea'); gr.addColorStop(1, '#f0d0da'); g.fillStyle = gr; g.fillRect(0, 0, 1600, 900);
    tx(g, 'Daniel  ♥  Bea', 800, 400, 150, '#b8506a', { ff: 'Georgia, serif', it: 1 }); tx(g, 'Disyembre 5', 800, 560, 60, '#8a6070', { ff: 'Georgia, serif', w: 400 }); }
  if (mode === 'wave') { tx(g, 'VOICE MESSAGE · Bea ♥ → Marco · 12:04 AM', 800, 150, 54, '#ffffff', { w: 700 });
    for (let i = 0; i < 90; i++) { const hh = 30 + 300 * Math.abs(Math.sin(i * 1.3) * Math.cos(i * 0.37)); g.fillStyle = i / 90 < t ? '#ff4a5a' : '#5a5a6a'; g.fillRect(80 + i * 16.2, 470 - hh / 2, 10, hh); }
    tx(g, '"Pag kasal na kami, kalahati na ng talyer niya, sa akin na…"', 800, 790, 48, '#ffe066', { it: 1, w: 700 }); }
  if (mode === 'video') { g.fillStyle = '#3a2a22'; g.fillRect(0, 0, 1600, 900); g.fillStyle = '#c9a27a'; g.fillRect(0, 560, 1600, 340);
    g.fillStyle = '#8a5a34'; g.fillRect(560, 560, 480, 30);
    for (const [x, c, hc] of [[650, '#f29bb8', '#4a2a1c'], [950, '#7a2a3a', '#14101a']]) { g.fillStyle = hc; g.beginPath(); g.ellipse(x, 380, 92, x < 800 ? 150 : 80, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, 600, 90, 170, 0, 0, 7); g.fill(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(x, 370, 76, 0, 7); g.fill(); }
    g.fillStyle = '#e2303a'; g.beginPath(); g.ellipse(800, 300, 40, 36, 0, 0, 7); g.fill(); tx(g, '♥', 800, 300, 60, '#ffffff');
    g.fillStyle = '#e2303a'; g.beginPath(); g.arc(80, 70, 18, 0, 7); g.fill(); tx(g, 'CAFÉ · 3:41 PM', 260, 72, 44, '#ffffff', { w: 700 });
    tx(g, '"Uto-uto \'yon. Mahal na mahal ako no\'n."', 800, 820, 56, '#ffe066', { it: 1, w: 700 }); }
  g.restore(); };
/** sign text card: e.g. "D-MOTORS" */
export const drawSign = (g, txt, sub = '', bg = '#1f4fae', fg = '#ffffff') => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.scale(w / 1000, h / 300);
  rr(g, 10, 10, 980, 280, 30, bg, INK, 14); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(150, 150, 100, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
  tx(g, 'D', 150, 158, 150, bg, { ff: 'Arial Black, Arial' }); tx(g, txt, 605, sub ? 120 : 155, 120, fg, { ff: 'Arial Black, Arial', max: 690 }); if (sub) tx(g, sub, 605, 225, 56, '#ffe066', { max: 690 }); g.restore(); };
/** heart / sweat / anger mark / tear icons */
export const drawIcon = (g, kind) => { const w = g.canvas.width; const p = new Pen(g); g.save(); g.scale(w / 300, w / 300);
  if (kind === 'heart') { p.poly(Array.from({ length: 40 }, (_, i) => { const t = i / 40 * Math.PI * 2; return [150 + 110 * Math.sin(t) ** 3, 140 - 8 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), '#e83a5a', 10); }
  if (kind === 'broken') { p.poly(Array.from({ length: 40 }, (_, i) => { const t = i / 40 * Math.PI * 2; return [150 + 110 * Math.sin(t) ** 3, 140 - 8 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }), '#7a2a3a', 10); p.stroke([[150, 60], [130, 120], [170, 160], [140, 240]], 12, '#16161c'); }
  if (kind === 'sweat') p.poly([[150, 40], [200, 150], [190, 210], [150, 240], [110, 210], [100, 150]], '#7ac8ff', 10);
  if (kind === 'anger') { for (const [a, b] of [[[90, 70], [130, 120]], [[210, 70], [170, 120]], [[90, 230], [130, 180]], [[210, 230], [170, 180]]]) p.band([a, b], '#e2303a', 26, 6); }
  if (kind === 'excl') { tx(g, '!', 150, 160, 260, '#e2303a', { ff: 'Arial Black, Arial' }); }
  if (kind === 'q') { tx(g, '?', 150, 160, 260, '#3a8ae8', { ff: 'Arial Black, Arial' }); }
  if (kind === 'idea') { p.ell(150, 120, 80, 80, '#ffe066', 10); p.poly([[115, 190], [185, 190], [175, 250], [125, 250]], '#b8b8c0', 8); }
  g.restore(); };
/** money counter / bank screen card: amount label */
export const drawBank = (g, k) => { const w = g.canvas.width; g.save(); g.scale(w / 800, g.canvas.height / 600);
  rr(g, 10, 10, 780, 580, 30, '#f6f8fc', INK, 10); g.fillStyle = '#1f4fae'; g.fillRect(14, 14, 772, 90); tx(g, 'D-MOTORS · Personal Account', 400, 60, 38, '#ffffff');
  tx(g, 'Ipon (ikaw lang ang may access)', 400, 190, 34, '#2a2030', { w: 600 }); tx(g, '₱ ' + Math.round(1500000 * k).toLocaleString('en-US'), 400, 300, 96, '#2b8a4a');
  rr(g, 230, 400, 340, 90, 45, '#2b8a4a', null); tx(g, '🔒 NAKA-LOCK', 400, 446, 40, '#ffffff'); g.restore(); };
/** wedding package receipt */
export const drawPkg = (g, k = 1) => { const w = g.canvas.width; g.save(); g.scale(w / 600, g.canvas.height / 900);
  rr(g, 20, 20, 560, 860, 30, '#fbf8f2', INK, 10); g.fillStyle = '#c9a040'; g.fillRect(24, 24, 552, 120); tx(g, 'Dream Wedding Package', 300, 70, 40, '#ffffff', { ff: 'Georgia, serif' }); tx(g, 'Grand Ballroom', 300, 116, 26, '#fff6d8', { w: 500 });
  [['Venue + reception', '₱550,000'], ['Gown (custom)', '₱245,000'], ['Bulaklak at ayos', '₱160,000'], ['Photo + video', '₱150,000'], ['Catering (300 pax)', '₱395,000']].forEach(([a, b], i) => { tx(g, a, 60, 210 + i * 70, 30, '#2a2030', { al: 'left', w: 600 }); tx(g, b, 540, 210 + i * 70, 30, '#2a2030', { al: 'right', w: 700 }); });
  g.fillStyle = '#2a2030'; g.fillRect(50, 560, 500, 4); tx(g, 'KABUUAN', 60, 610, 36, '#2a2030', { al: 'left' }); tx(g, '₱1,500,000', 540, 610, 44, '#c0303a', { al: 'right' });
  if (k > 0) { g.save(); g.translate(300, 740); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); rr(g, -190, -50, 380, 100, 50, '#2b8a4a', null); tx(g, '✓ BAYAD NA · Daniel', 0, 2, 34, '#ffffff'); g.restore(); }
  g.restore(); };
/** a photo: Marco with his wife (wedding photo) */
export const drawPhoto = (g) => { const w = g.canvas.width; g.save(); g.scale(w / 600, g.canvas.height / 760);
  rr(g, 10, 10, 580, 740, 16, '#fbf8f2', INK, 8); g.fillStyle = '#d8e8f4'; g.fillRect(40, 40, 520, 560);
  for (const [x, body, hair, hh] of [[210, '#26262e', '#14101a', 70], [390, '#fbf8f2', '#5a2a1c', 150]]) { g.fillStyle = hair; g.beginPath(); g.ellipse(x, 230, 85, hh, 0, 0, 7); g.fill(); g.fillStyle = body; g.beginPath(); g.ellipse(x, 470, 95, 150, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(x, 230, 70, 0, 7); g.fill(); g.stroke(); }
  tx(g, '♥', 300, 150, 60, '#e83a5a'); tx(g, 'Marco & Liza · Kasal 2019', 300, 670, 36, '#2a2030', { ff: 'Georgia, serif', it: 1 }); g.restore(); };
/** text title */
export const drawTitle = (g, a, b = '', col = '#ffe066') => { const w = g.canvas.width, h = g.canvas.height; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  let fz = w * 0.14; g.font = `900 ${Math.round(fz)}px Arial Black, Arial`; while (g.measureText(a).width > w * 0.86) { fz *= 0.95; g.font = `900 ${Math.round(fz)}px Arial Black, Arial`; } g.lineWidth = w * 0.03; g.strokeStyle = INK; g.strokeText(a, w / 2, h * 0.4); g.fillStyle = col; g.fillText(a, w / 2, h * 0.4);
  if (b) { let fb = w * 0.06; g.font = `900 ${Math.round(fb)}px Arial`; while (g.measureText(b).width > w * 0.86) { fb *= 0.95; g.font = `900 ${Math.round(fb)}px Arial`; } g.lineWidth = w * 0.015; g.strokeText(b, w / 2, h * 0.68); g.fillStyle = '#ffffff'; g.fillText(b, w / 2, h * 0.68); } g.restore(); };
/** tear drops / rain streaks / confetti */
export const drawTears = (g, t) => { const w = g.canvas.width; g.save(); g.scale(w / 300, w / 300); for (const s of [-1, 1]) { const y = 60 + ((t * 90 + (s > 0 ? 40 : 0)) % 160); g.fillStyle = '#7ac8ff'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(150 + s * 60, y - 22); g.quadraticCurveTo(150 + s * 76, y + 6, 150 + s * 60, y + 12); g.quadraticCurveTo(150 + s * 44, y + 6, 150 + s * 60, y - 22); g.fill(); g.stroke(); } g.restore(); };
export const drawConfetti = (g, t) => { const w = g.canvas.width, h = g.canvas.height; let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); const cols = ['#e2303a', '#2f6fd0', '#f2c440', '#2b8a4a', '#f29bb8', '#ffffff'];
  for (let i = 0; i < 160; i++) { const x = r() * w + Math.sin(t * 2 + i) * 20, y = ((r() * h + t * h * (0.25 + r() * 0.2)) % h); g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.fillStyle = cols[i % 6]; g.fillRect(-9, -5, 18, 10); g.restore(); } };
export const drawRain = (g, t) => { const w = g.canvas.width, h = g.canvas.height; let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); g.strokeStyle = 'rgba(190,210,255,0.45)'; g.lineWidth = 3;
  for (let i = 0; i < 140; i++) { const x = r() * w, y = (r() * h + t * h * 1.6) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 50); g.stroke(); } };
/** guest seen from behind (back of head + shoulders) */
export const drawBack = (g, who) => { const w = g.canvas.width, h = g.canvas.height, o = who.o; const p = new Pen(g); g.save(); g.scale(w / 600, h / 1000);
  p.poly(Array.from({ length: 24 }, (_, i) => { const a = Math.PI + i / 23 * Math.PI; return [300 + 150 * Math.cos(a), 1000 + 260 * Math.sin(a)]; }).concat([[450, 1000], [150, 1000]]), o.dress || o.jacket, 10);
  const L = o.longHair || 1; p.poly(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * Math.PI * 2, y0 = Math.sin(a); return [300 + 105 * Math.cos(a), 640 + (y0 > 0 ? y0 * 90 * L : y0 * 110)]; }), o.hair || '#2a1d16', 10);
  g.restore(); };
