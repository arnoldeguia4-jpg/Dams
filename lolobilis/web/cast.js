// The cast: six original characters. Stick arms and legs; a round clothed body; a full face (eyes, brows, nose, mouth, ears) and hair.
import { Stick, shadeC } from './stickman.js';

const poly = (g, pts, fill, stroke, lw) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } };
const R = (J) => [J.head[0], J.head[1], J.L.hr];

// ---------------- hair ----------------
/** hair cap clipped to the skull: hairline sits above the brow and wraps behind the ear */
const cap = (g, J, col, o2 = {}, H) => { const { line = 0.42, spikes = 0, messy = 0, sides = false, part = false } = o2;
  const [x, y, r] = R(J); g.save(); g.beginPath(); g.ellipse(x, y, r * 1.08, r * 1.1, 0, 0, Math.PI * 2); g.clip();
  const P = sides ? [[x - 1.3 * r, y - 0.5 * r], [x - 1.3 * r, y + 0.35 * r], [x - 0.45 * r, y + 0.35 * r], [x - 0.3 * r, y + 0.25 * r], [x - 0.38 * r, y - 0.35 * r]]
    : [[x - 1.3 * r, y - (o2.back ?? 0.5) * r], [x - 1.3 * r, y + 1.4 * r], [x + 1.3 * r, y + 1.4 * r], [x + 1.3 * r, y + (line + 0.12) * r], [x + 0.8 * r, y + line * r], [x + 0.3 * r, y + (line + 0.06) * r], [x - 0.02 * r, y + 0.3 * r], [x - 0.32 * r, y + 0.26 * r], [x - 0.4 * r, y - 0.35 * r]];
  const gr = g.createLinearGradient(x, y + r, x, y - r); gr.addColorStop(0, shadeC(col, 1.35)); gr.addColorStop(0.5, col); gr.addColorStop(1, shadeC(col, 0.7)); poly(g, P, gr);
  g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = r * 0.04; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 0.1 * r, y - 0.1 * r, r * (0.6 + i * 0.1), 0.6, 1.9); g.stroke(); }
  if (part) { g.strokeStyle = shadeC(col, 0.55); g.lineWidth = r * 0.04; g.beginPath(); g.moveTo(x + 0.35 * r, y + 0.95 * r); g.quadraticCurveTo(x - 0.1 * r, y + 0.85 * r, x - 0.5 * r, y + 0.7 * r); g.stroke(); }
  g.restore();
  for (let i = 0; i < spikes; i++) { const a = Math.PI * (0.2 + 0.6 * i / Math.max(1, spikes - 1)), bx = x + Math.cos(a) * r * 0.95, by = y + Math.sin(a) * r * 0.95, tx = x + Math.cos(a + 0.12) * r * 1.28, ty = y + Math.sin(a + 0.12) * r * 1.28;
    poly(g, [[bx - Math.sin(a) * 0.14 * r, by + Math.cos(a) * 0.14 * r * 0], [tx, ty], [bx + Math.sin(a) * 0.14 * r, by - Math.cos(a) * 0.14 * r * 0 - 0.12 * r]], col); }
  for (let i = 0; i < messy; i++) { const a = Math.PI * (0.15 + 0.75 * ((i * 0.37) % 1)), bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r; g.strokeStyle = col; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 0.15 * r, by + 0.2 * r, bx - 0.05 * r * (i % 2 ? 1 : -1) + 0.1 * r, by + 0.25 * r); g.stroke(); }
};
const hair = (col, o) => ({ layer: 'hair', draw: (g, J, H) => cap(g, J, col, o, H) });
const ponytail = (col, tie) => ({ layer: 'hairBack', draw: (g, J, { t }) => { const [x, y, r] = R(J), sw = 0.08 * Math.sin(t * 0.2);
  const gr = g.createLinearGradient(x - r, y + r, x - r, y - 1.6 * r); gr.addColorStop(0, col); gr.addColorStop(1, shadeC(col, 0.65));
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - 0.75 * r, y + 0.55 * r); g.quadraticCurveTo(x - 1.6 * r, y + 0.2 * r, x - (1.35 + sw) * r, y - 1.5 * r); g.quadraticCurveTo(x - (1.0 + sw) * r, y - 0.6 * r, x - 0.85 * r, y + 0.1 * r); g.closePath(); g.fill();
  g.fillStyle = tie; g.beginPath(); g.ellipse(x - 0.95 * r, y + 0.42 * r, 0.12 * r, 0.08 * r, 0.6, 0, Math.PI * 2); g.fill(); } });
const bun = (col) => ({ layer: 'hairBack', draw: (g, J) => { const [x, y, r] = R(J); g.fillStyle = shadeC(col, 0.9); g.beginPath(); g.arc(x - 0.85 * r, y + 0.7 * r, r * 0.42, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = r * 0.04; g.beginPath(); g.arc(x - 0.85 * r, y + 0.7 * r, r * 0.28, 0.5, 2.4); g.stroke(); } });

// ---------------- head gear + face extras ----------------
const flatCap = (col) => ({ layer: 'head', draw: (g, J, H) => { if (H.st.nocap) return; const [x, y, r] = R(J);
  poly(g, [[x - 1.05 * r, y + 0.3 * r], [x - 0.8 * r, y + 0.95 * r], [x + 0.6 * r, y + 1.05 * r], [x + 1.05 * r, y + 0.55 * r], [x + 1.55 * r, y + 0.38 * r], [x + 1.0 * r, y + 0.28 * r]], col, 'rgba(0,0,0,0.45)', r * 0.04);
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(x - 0.6 * r, y + 0.85 * r); g.lineTo(x + 0.5 * r, y + 0.95 * r); g.stroke(); } });
const backCap = (col) => ({ layer: 'head', draw: (g, J) => { const [x, y, r] = R(J);
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y + 0.3 * r, r * 1.04, r * 0.82, 0, 0, Math.PI); g.fill(); poly(g, [[x - 0.85 * r, y + 0.35 * r], [x - 1.75 * r, y + 0.22 * r], [x - 1.7 * r, y + 0.42 * r], [x - 0.85 * r, y + 0.6 * r]], shadeC(col, 0.8), 'rgba(0,0,0,0.35)', r * 0.03);
  g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.ellipse(x + 0.25 * r, y + 0.75 * r, r * 0.4, r * 0.18, -0.2, 0, Math.PI * 2); g.fill(); } });
const moustache = (col) => ({ layer: 'head', draw: (g, J) => { const [x, y, r] = R(J); g.fillStyle = col; g.beginPath(); g.ellipse(x + 0.62 * r, y - 0.3 * r, 0.26 * r, 0.08 * r, -0.15, 0, Math.PI * 2); g.fill(); } });
const glasses = { layer: 'head', draw: (g, J) => { const [x, y, r] = R(J); g.strokeStyle = '#1e1e22'; g.lineWidth = r * 0.05;
  for (const [ex, sc] of [[0.36, 1], [0.74, 0.8]]) { g.beginPath(); g.ellipse(x + ex * r, y + 0.08 * r, 0.19 * r * sc, 0.16 * r, 0, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(x + 0.55 * r, y + 0.1 * r); g.lineTo(x + 0.6 * r, y + 0.1 * r); g.moveTo(x + 0.17 * r, y + 0.1 * r); g.lineTo(x - 0.15 * r, y + 0.12 * r); g.stroke(); } };

// ---------------- clothes on the round body (body-local: x = front, y = up, origin = body centre) ----------------
const stripes = (col) => ({ layer: 'bodyClip', draw: (g, J, { bw, len }) => { g.fillStyle = col; for (let i = 0; i < 6; i++) g.fillRect(-bw, -len * 0.12 + i * len * 0.11, bw * 2, len * 0.04); } });
const vneck = (shirt, tie) => ({ layer: 'bodyClip', draw: (g, J, { bw, len }) => { const top = len / 2;
  poly(g, [[bw * 0.05, top], [bw * 0.5, top], [bw * 0.38, top - len * 0.32]], shirt);
  if (tie) { poly(g, [[bw * 0.34, top - len * 0.03], [bw * 0.44, top - len * 0.03], [bw * 0.46, top - len * 0.45], [bw * 0.38, top - len * 0.52], [bw * 0.32, top - len * 0.45]], tie, 'rgba(0,0,0,0.3)', 0.004); }
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 0.006; g.beginPath(); g.moveTo(bw * 0.05, top); g.lineTo(bw * 0.38, top - len * 0.32); g.lineTo(bw * 0.3, top - len * 0.62); g.stroke(); } });
const buttons = (col, n = 3) => ({ layer: 'bodyClip', draw: (g, J, { bw, len }) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(bw * 0.36, len * (0.3 - i * 0.14), 0.011, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.005; g.beginPath(); g.moveTo(bw * 0.3, len * 0.48); g.lineTo(bw * 0.3, -len * 0.2); g.stroke(); } });
const pocket = (col) => ({ layer: 'bodyClip', draw: (g, J, { bw, len }) => { g.strokeStyle = col; g.lineWidth = 0.006; g.strokeRect(bw * 0.02, len * 0.12, bw * 0.28, len * 0.12); } });
const collar = (col) => ({ layer: 'bodyClip', draw: (g, J, { bw, len }) => { poly(g, [[-bw * 0.2, len / 2], [bw * 0.45, len / 2], [bw * 0.3, len * 0.36], [bw * 0.1, len * 0.42]], col, 'rgba(0,0,0,0.25)', 0.004); } });
const labcoat = { layer: 'bodyClip', draw: (g, J, { bw, len }) => { poly(g, [[bw * 0.12, len / 2], [bw * 0.5, len / 2], [bw * 0.34, len * 0.3]], '#4a7ab0');
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 0.006; g.beginPath(); g.moveTo(bw * 0.05, len / 2); g.lineTo(bw * 0.32, len * 0.1); g.lineTo(bw * 0.32, -len * 0.5); g.stroke();
  g.strokeRect(-bw * 0.05, -len * 0.18, bw * 0.3, len * 0.1); } };
const skirt = (col) => ({ layer: 'front-body', draw: (g, J) => { const [x, y] = J.hip, L = J.L.th, sp = Math.max(0.17, Math.abs(J.knN[0] - J.knF[0]) * 0.7 + 0.12);
  const gr = g.createLinearGradient(x - sp, 0, x + sp, 0); gr.addColorStop(0, shadeC(col, 0.75)); gr.addColorStop(1, shadeC(col, 1.1));
  poly(g, [[x - 0.14, y + 0.04], [x + 0.14, y + 0.04], [x + sp, y - L * 0.68], [x - sp, y - L * 0.68]], gr, 'rgba(0,0,0,0.4)', 0.006);
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 0.006; for (const f of [-0.4, 0.1, 0.55]) { g.beginPath(); g.moveTo(x + f * 0.12, y); g.lineTo(x + f * sp, y - L * 0.66); g.stroke(); } } });
const stetho = { layer: 'front-body', draw: (g, J) => { const a = J.neck, b = J.hip; g.strokeStyle = '#2a2a30'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(a[0] - 0.02, a[1] - 0.02); g.quadraticCurveTo(a[0] + 0.12, (a[1] + b[1]) / 2, a[0] + 0.1, a[1] - 0.03); g.stroke();
  g.fillStyle = '#c0c8d0'; g.beginPath(); g.arc(a[0] + 0.09, (a[1] + b[1]) / 2 + 0.04, 0.022, 0, Math.PI * 2); g.fill(); } };
const backpack = (col) => ({ layer: 'back', draw: (g, J) => { const a = J.neck, b = J.hip, cx = (a[0] * 0.55 + b[0] * 0.45) - 0.16, cy = a[1] * 0.55 + b[1] * 0.45;
  g.fillStyle = col; g.beginPath(); g.roundRect(cx - 0.08, cy - 0.15, 0.16, 0.3, 0.05); g.fill(); g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.roundRect(cx - 0.07, cy - 0.13, 0.08, 0.12, 0.02); g.fill(); } });
const strap = (col) => ({ layer: 'front-body', draw: (g, J) => { const a = J.neck, b = J.hip; g.strokeStyle = col; g.lineWidth = 0.02; g.beginPath(); g.moveTo(a[0] + 0.02, a[1] - 0.04); g.quadraticCurveTo(a[0] + 0.1, (a[1] + b[1]) / 2, b[0] - 0.04, b[1] + 0.08); g.stroke(); } });
const cane = { layer: 'front', draw: (g, J, { line, st }) => { const h = J.hdN; if (st.nocane || h[1] > J.hip[1] - 0.05) return; line([[h[0] - 0.05, h[1] + 0.02], [h[0] + 0.02, h[1] + 0.05], [h[0] + 0.07, h[1] - 0.02], [h[0] + 0.12, -0.03]], '#6a4426', 0.024); } };
const briefcase = { layer: 'front', draw: (g, J) => { const h = J.hdN; if (h[1] > J.hip[1] - 0.05) return; g.fillStyle = '#4a2e1c'; g.beginPath(); g.roundRect(h[0] - 0.17, h[1] - 0.3, 0.34, 0.25, 0.03); g.fill();
  g.strokeStyle = '#2a1a10'; g.lineWidth = 0.018; g.beginPath(); g.moveTo(h[0] - 0.05, h[1] - 0.05); g.lineTo(h[0] - 0.04, h[1] + 0.01); g.lineTo(h[0] + 0.04, h[1] + 0.01); g.lineTo(h[0] + 0.05, h[1] - 0.05); g.stroke();
  g.fillStyle = '#c9a24a'; g.fillRect(h[0] - 0.02, h[1] - 0.12, 0.04, 0.03); g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(h[0] - 0.16, h[1] - 0.09, 0.32, 0.03); } };

export const CAST = {
  juan: { name: 'Juan', role: 'Bida: masipag, laging nagmamadali', h: 1.74, seed: 1, skin: '#c98e62', hairC: '#1c1410', shirt: '#c8382e', pants: '#2f4a7a', shoes: '#ececea', sleeve: 0.35, waist: 0.32,
    acc: [collar('#a82a22'), hair('#1c1410', { spikes: 5 })] },
  maria: { name: 'Maria', role: 'Matalino, kalmado, kaibigan ni Juan', h: 1.63, thick: 0.9, seed: 2, skin: '#d9a67a', hairC: '#2a1a12', shirt: '#2f8f86', pants: '#2f8f86', shoes: '#8a4a2a', sleeve: 0.25, waist: 0.3, bodyW: 0.3, eyeC: '#4a2a14',
    acc: [ponytail('#2a1a12', '#e8c040'), hair('#2a1a12', { line: 0.36 }), skirt('#2f8f86')] },
  lolo: { name: 'Lolo Ben', role: 'Matanda, maraming kuwento', h: 1.62, hunch: 12, seed: 3, skin: '#b97c52', hairC: '#c8c8c4', brow: '#d8d8d4', shirt: '#7a5a3a', pants: '#6a6a66', shoes: '#3a2a20', sleeve: 0.9, sleeveC: '#7a5a3a', waist: 0.3, bodyW: 0.37,
    acc: [buttons('#e8d8b0', 4), hair('#c8c8c4', { sides: true }), flatCap('#5a4632'), moustache('#e8e6e0'), cane] },
  kiko: { name: 'Kiko', role: 'Batang makulit', h: 1.18, headK: 1.3, thick: 0.92, seed: 4, skin: '#c98e62', hairC: '#1c1410', shirt: '#3a9a5a', pants: '#c8a870', shoes: '#d83a3a', sleeve: 0.35, waist: 0.3, bodyW: 0.3,
    acc: [backpack('#2d62b8'), stripes('#e8f0d8'), strap('#2d62b8'), hair('#1c1410', { messy: 4 }), backCap('#e7b12a')] },
  ramon: { name: 'Sir Ramon', role: 'Boss, istrikto pero patas', h: 1.86, thick: 1.05, seed: 5, skin: '#d9a67a', hairC: '#2a2420', shirt: '#24304a', pants: '#1e2638', shoes: '#1a1410', sleeve: 0.9, sleeveC: '#24304a', waist: 0.28, bodyW: 0.36, belt: '#1a1410',
    acc: [vneck('#f2f2ee', '#b8302a'), hair('#2a2420', { part: true, line: 0.5, back: 0.1 }), glasses, briefcase] },
  ana: { name: 'Dra. Ana', role: 'Doktora, mabilis mag-isip', h: 1.68, thick: 0.92, seed: 6, skin: '#e0b48c', hairC: '#24160e', shirt: '#f2f2f0', pants: '#3a6aa0', shoes: '#f0f0f0', sleeve: 0.9, sleeveC: '#f2f2f0', waist: 0.22, bodyW: 0.32, eyeC: '#3a2414',
    acc: [bun('#24160e'), labcoat, hair('#24160e', { line: 0.4 }), stetho] },
};
export const makeCast = () => Object.fromEntries(Object.entries(CAST).map(([k, d]) => [k, new Stick(d)]));
export { hair, ponytail, bun, flatCap, backCap, moustache, glasses, stripes, vneck, buttons, pocket, collar, skirt, strap, backpack };
