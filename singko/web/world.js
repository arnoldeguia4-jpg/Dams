// Sets for "Alas-Singko": station as Ligaya remembers it (x 0), the same station today (x 60), home (x 120), church (x 160).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group, LIGHTS } from './engine.js';
import { planks, plaster, tiles, ctex } from './paint.js';
LIGHTS.gold = { az: -32, el: 30, sun: '#ffc070', si: 2.5, sky: '#ffd0a0', gnd: '#8a5a50', hi: 1.0, top: '#f78f6a', hor: '#ffe3a0', fog: [60, 500], card: [1, 1, 1], sat: 1.12, gain: 1 };
LIGHTS.rain = { ...LIGHTS.gold, el: 55, sun: '#b9c4f0', si: 1.3, sky: '#8f9cc8', gnd: '#3d3f58', hi: .95, top: '#4a5478', hor: '#98a2bd', sat: .95 };
LIGHTS.now = { ...LIGHTS.gold, sun: '#ffd9a8', si: 1.8, sky: '#c9c4d0', gnd: '#5a5058', hi: .95, top: '#8f9ab8', hor: '#f0d9b8', sat: .92 };
LIGHTS.home = { ...LIGHTS.gold, az: 30, el: 42, sun: '#ffe2b0', si: 2.0, sky: '#f0cfa8', gnd: '#6a4a4a', hi: .95, sat: 1.05 };
LIGHTS.dim = { ...LIGHTS.home, sun: '#c4c8f0', si: 1.2, sky: '#9aa0c8', gnd: '#40384e', hi: .8, sat: .9 };
LIGHTS.dusk = { ...LIGHTS.gold, el: 16, sun: '#ff9a5a', si: 2.2, sky: '#d8a0a8', gnd: '#5a4058', hi: .95, top: '#5a4a88', hor: '#ff9f70' };
const T = (w, h, d) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d'), w, h); return ctex(c, false); };
const FONT = '"DejaVu Sans", sans-serif';
const station = (X, old) => {
  const S = { bulbs: [] }, P = (a, b) => (old ? b : a), post = toon(P('#2f8f7a', '#7f9488')), cream = toon(P('#fff0cf', '#b9b3a4')), wood = toon('#ffffff', planks(P('#c07a42', '#8a7462'), 5));
  plane(16, 5.2, toon('#ffffff', (() => { const t = tiles(P('#f0d3a0', '#a9a298'), P('#c98a62', '#77706c'), 3, 8); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); return t; })()), { x: X, z: .6, rx: -Math.PI / 2 });
  tbox(16, .14, .3, toon(P('#ffd23f', '#a89a62')), { x: X, y: -.06, z: -1.95 }); tbox(16, .6, .12, toon(P('#b98a68', '#7d7672')), { x: X, y: -.35, z: -2.08 });
  plane(40, 5, toon(P('#a08468', '#7f8a62')), { x: X, y: -.62, z: -4.4, rx: -Math.PI / 2 }); for (let i = -14; i < 15; i++) tbox(.2, .07, 1.9, toon(P('#7a5038', '#5f5248')), { x: X + i * .62, y: -.58, z: -3.6 }); for (const z of [-3.0, -4.2]) tbox(24, .1, .09, toon(P('#b8c0cc', '#a8623c')), { x: X, y: -.5, z });
  plane(90, 50, toon(P('#93c763', '#8fa06a')), { x: X, y: -.66, z: -31, rx: -Math.PI / 2 });
  for (const [x, s] of [[-9, 4], [2, 3], [11, 4.6]]) { const m = sph(s, toon(P('#6fae5c', '#74886a')), { x: X + x, y: -.8, z: -22 }); m.scale.y = .55; }
  S.sun = sph(1.9, unlit(P('#fff0b0', '#fff1d0')), { x: X + 1.6, y: 4.6, z: -30, cast: false });
  for (const [x, z, s] of [[-4.6, -9, 1.3], [4.2, -10, 1.2], [-1.2, -14, 1.5]]) { cyl(.12 * s, .18 * s, 3.4 * s, toon('#8a6448'), { x: X + x, y: 1.2 * s, z }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, m = sph(.8 * s, toon(P(i % 2 ? '#4fa35a' : '#63b768', i % 2 ? '#64805a' : '#768f64')), { x: X + x + .75 * s * Math.cos(a), y: 2.95 * s, z: z + .5 * s * Math.sin(a) }); m.scale.set(1, .22, .5); m.rotation.z = -Math.cos(a) * .5; } }
  for (const x of [-1.35, 1.35, -4, 4]) { cyl(.075, .09, 3.3, post, { x: X + x, y: 1.65, z: -1.5 }); tbox(.28, .16, .28, post, { x: X + x, y: .08, z: -1.5 }); for (const k of [-1, 1]) { const b = tbox(.07, .75, .07, post, { x: X + x + k * .24, y: 2.78, z: -1.5 }); b.rotation.z = -k * .75; } }
  tbox(16, .16, .2, post, { x: X, y: 3.12, z: -1.5 }); tbox(16, .1, 5, toon(P('#d8674a', '#8f6a5c')), { x: X, y: 3.36, z: .4 }); for (let i = -14; i < 15; i++) { const t = cone(.13, .26, cream, { x: X + i * .3, y: 3.0, z: -1.38, cast: false }); t.rotation.x = Math.PI; if (old && (i * 7) % 5 === 0) t.visible = false; }
  // name board
  const bd = T(1200, 330, (g) => { g.fillStyle = P('#1f6f62', '#5f7269'); g.beginPath(); g.roundRect(8, 8, 1184, 314, 30); g.fill(); g.lineWidth = 14; g.strokeStyle = P('#fff0cf', '#b9b3a4'); g.beginPath(); g.roundRect(26, 26, 1148, 278, 22); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = P('#fff6e0', '#f0ead8'); g.font = `900 138px ${FONT}`; g.fillText('SAN ISIDRO', 600, 172); if (old) { g.fillStyle = 'rgba(140,80,50,.4)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse((i * 173) % 1200, i % 2 ? 24 : 306, 40, 16, 0, 0, 7); g.fill(); } } });
  S.board = plane(1.5, .41, unlit(P('#ffffff', '#d8d8d8'), bd), { x: X, y: 2.5, z: -1.4 }); for (const k of [-1, 1]) cyl(.012, .012, .4, post, { x: X + k * .6, y: 2.88, z: -1.42 });
  // bench
  for (const y of [.46]) for (const z of [-.12, .06, .24]) tbox(1.9, .05, .15, wood, { x: X, y, z: z - .62 }); for (const y of [.68, .86]) tbox(1.9, .13, .05, wood, { x: X, y, z: -.87 }); for (const k of [-1, 1]) { tbox(.07, .95, .07, post, { x: X + k * .86, y: .47, z: -.89 }); tbox(.07, .46, .07, post, { x: X + k * .86, y: .23, z: -.4 }); tbox(.07, .06, .55, post, { x: X + k * .86, y: .66, z: -.62 }); }
  if (old) { const R = (i, k) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5) % 1 + 1) % 1; for (let i = 0; i < 90; i++) { const tr = i < 62, x = X - 5 + 10 * R(i, 1), z = tr ? -2.4 - 2.6 * R(i, 2) : -1.8 + 3 * R(i, 2), y = tr ? -.62 : 0, h = tr ? .3 + .6 * R(i, 3) : .1 + .16 * R(i, 3); if (!tr && Math.abs(x - X) < 1.2 && z > -.9) continue; for (let k = 0; k < 3; k++) { const b = cone(.04 + .02 * R(i, 5), h, toon(['#7f9a52', '#94a85e', '#6a8a4c'][(i + k) % 3]), { x: x + (k - 1) * .06, y: y + h / 2, z, seg: 5, cast: false }); b.rotation.z = (k - 1) * -.28; } }
    for (let i = 0; i < 26; i++) { const k = i < 13 ? -1 : 1, u = (i % 13) / 13; sph(.05 + .03 * R(i, 1), toon(i % 2 ? '#6a8a4c' : '#87a258'), { x: X + k * 1.35 + .1 * Math.sin(u * 19), y: 3 * u + .1, z: -1.4 + .08 * Math.cos(u * 19) }); } }
  else { for (const x of [-2.3, 2.3]) { cyl(.17, .13, .3, toon('#d9643f'), { x: X + x, y: .15, z: -1.2 }); for (let i = 0; i < 7; i++) sph(.09, toon(i % 3 ? '#4fb06a' : '#ff7f9a'), { x: X + x + .12 * Math.cos(i), y: .42 + (i % 2) * .1, z: -1.2 + .1 * Math.sin(i) }); } }
  return S;
};
export const build = () => {
  const H = {}; H.mem = station(0, 0); H.now = station(60, 1);
  // ---------- the train of her memory ----------
  { const t = H.train = group(); const g = { parent: t }; const red = toon('#c8433a'), cr = toon('#fff0cf'), dk = toon('#3a3448');
    for (let c = 0; c < 3; c++) { const x = c * 5.1; tbox(4.9, 1.05, 1.5, red, { ...g, x, y: .62, z: -3.6 }); tbox(4.9, .95, 1.46, cr, { ...g, x, y: 1.6, z: -3.6 }); tbox(5, .16, 1.66, dk, { ...g, x, y: 2.15, z: -3.6 }); tbox(4.9, .08, 1.54, toon('#ffd23f'), { ...g, x, y: 1.13, z: -3.6 }); for (let i = 0; i < 4; i++) { tbox(.7, .6, .05, dk, { ...g, x: x - 1.72 + i * 1.15, y: 1.62, z: -2.86 }); tbox(.58, .48, .06, unlit('#ffe3a0'), { ...g, x: x - 1.72 + i * 1.15, y: 1.62, z: -2.85, cast: false }); } for (const k of [-1.6, -.9, .9, 1.6]) { const w = cyl(.3, .3, .14, dk, { ...g, x: x + k, y: -.2, z: -2.9 }); w.rotation.x = Math.PI / 2; } } }
  // ---------- home ----------
  { const X = 120; plane(9, 9, toon('#ffffff', planks('#a8683a', 7)), { x: X, rx: -Math.PI / 2, z: 1 }); tbox(9, 4, .2, toon('#ffffff', plaster('#e8b98a')), { x: X, y: 2, z: -1.7, tm: 2.5 }); tbox(9, .95, .1, toon('#ffffff', planks('#c98a5a', 3)), { x: X, y: .47, z: -1.56, tm: 1.2 }); tbox(9, .07, .14, toon('#8a5230'), { x: X, y: .97, z: -1.54 });
    const w = group({ x: X, y: .2 }); H.win = w; tbox(1.1, 1.3, .1, toon('#8a5230'), { parent: w, y: 1.85, z: -1.58 }); plane(.94, 1.14, unlit('#fff0c8'), { parent: w, y: 1.85, z: -1.52 }); tbox(.05, 1.14, .06, toon('#8a5230'), { parent: w, y: 1.85, z: -1.5 }); tbox(.94, .05, .06, toon('#8a5230'), { parent: w, y: 1.85, z: -1.5 }); for (const k of [-1, 1]) tbox(.26, 1.4, .06, toon('#f2f0ff'), { parent: w, x: k * .5, y: 1.85, z: -1.46 }); }
  // ---------- church ----------
  { const X = 160; plane(9, 9, toon('#ffffff', tiles('#f3e3cf', '#d9b89a', 3, 8)), { x: X, rx: -Math.PI / 2, z: 1 }); tbox(9, 5, .2, toon('#ffffff', plaster('#fff0dc')), { x: X, y: 2.5, z: -2, tm: 2.5 }); const a = cyl(.95, .95, .12, unlit('#fff3b8'), { x: X, y: 2.35, z: -1.88, seg: 40, cast: false }); a.rotation.x = Math.PI / 2; tbox(1.9, 2.3, .12, unlit('#fff3b8'), { x: X, y: 1.2, z: -1.88, cast: false }); tbox(.09, .8, .09, toon('#a8683a'), { x: X, y: 2.55, z: -1.74 }); tbox(.5, .09, .09, toon('#a8683a'), { x: X, y: 2.7, z: -1.74 });
    for (let i = 0; i < 46; i++) { const u = i / 45, an = Math.PI * (u * 1.5 - .25), x = 1.12 * Math.cos(an), y = 2.35 + 1.12 * Math.sin(an); sph(.1 + .05 * ((i * 7) % 3) / 2, toon(['#ffffff', '#ffb8c4', '#ff8fa3', '#7fbf6a'][i % 4]), { x: X + x + .06 * Math.sin(i * 5), y: y + .06 * Math.cos(i * 3), z: -1.7 }); } for (const k of [-1, 1]) { cyl(.1, .16, .9, toon('#fff'), { x: X + k * 1.15, y: .45, z: -1.2 }); for (let i = 0; i < 8; i++) sph(.12, toon(['#ffffff', '#ffb8c4', '#7fbf6a'][i % 3]), { x: X + k * 1.15 + .15 * Math.cos(i * 1.4), y: 1.0 + .08 * (i % 3), z: -1.2 + .12 * Math.sin(i * 1.4) }); } }
  return H;
};
