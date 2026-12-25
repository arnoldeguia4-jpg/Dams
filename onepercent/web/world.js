// Meadow: painted sky dome, ground, grass, flowers, trees, stone tablets, props, fx pools.
import { T, V, mat, mesh, scene, canvasTex, rng, rockGeo, sup, box, U, hx, mix, clamp, back } from './engine.js';
const r = rng(5);
function skyPaint(x, w, h) {
  const HZ = h * .86, g = x.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, '#1c57c2'); g.addColorStop(.45, '#3a86e0'); g.addColorStop(.8, '#6bb8f2'); g.addColorStop(1, '#a5dcf8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const circ = (cx, cy, R, c) => { x.fillStyle = c; x.beginPath(); const n = 9; const o = r() * 6; for (let i = 0; i < n; i++) { const a = o + i / n * 6.283, k = R * (.93 + r() * .12); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * k * 1.12, cy + Math.sin(a) * k * .92); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = R * .34; x.strokeStyle = c; x.stroke(); x.fill(); };
  const cloud = (cx, by, S, tall) => { const L = []; const n = 16 + S / 11 | 0; for (let i = 0; i < n; i++) { const u = (r() * 2 - 1), top = (1 - u * u) * tall; const yy = r() ** .8 * top; L.push([cx + u * S, by - yy * S, S * (.13 + .17 * (1 - Math.abs(u)) * (.6 + r() * .6))]); }
    L.sort((a, b) => a[1] - b[1]); for (const [a, b, R] of L) { circ(a, b, R, '#c9e0f6'); circ(a - R * .10, b - R * .13, R * .88, '#ffffff'); if (r() < .22) { x.fillStyle = '#d5e7f8'; x.beginPath(); x.moveTo(a - R * .5, b + R * .1); x.lineTo(a + R * .3, b - R * .15); x.lineTo(a + R * .55, b + R * .3); x.lineTo(a - R * .1, b + R * .45); x.fill(); } }
  };
  for (let k = 0; k < 2; k++) for (let i = 0; i < (k ? 24 : 13); i++) { const S = mix(150, 330, r()); const cx = (i + r() * .7) / (k ? 24 : 13) * w; cloud(cx, HZ - (k ? 30 : 170) - r() * 60, S * (k ? .8 : 1.0), k ? .38 : mix(.6, 1.25, r())); }
  for (let i = 0; i < 9; i++) cloud(r() * w, HZ - mix(650, 1000, r()), mix(60, 150, r()), .4);
  const ridge = (y, amp, c, f, c2) => { const ph = [r() * 6, r() * 6, r() * 6]; const Y = (X) => { const a = X / w * 6.283; return y - amp * (.5 + .28 * Math.sin(a * f + ph[0]) + .2 * Math.sin(a * (f * 2 + 1) + ph[1]) + .1 * Math.sin(a * (f * 5 + 2) + ph[2])); }; x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let X = 0; X <= w; X += 8) x.lineTo(X, Y(X)); x.lineTo(w, h); x.fill(); if (c2) { x.fillStyle = c2; for (let X = 0; X < w; X += 70 + r() * 160) { const L = 60 + r() * 130; x.beginPath(); x.moveTo(X, Y(X) + 3); x.lineTo(X + L, Y(X + L) + 3); x.lineTo(X + L * .7, Y(X + L * .7) + 20 + r() * 26); x.lineTo(X + L * .25, Y(X + L * .3) + 10); x.fill(); } } };
  ridge(HZ - 8, 150, '#8fc0e6', 7, '#a2cdec'); ridge(HZ, 92, '#5fa3b4', 9, '#6db0b9'); ridge(HZ + 3, 56, '#4fa876', 11, '#5db57a'); ridge(HZ + 8, 26, '#5cbb58', 8, '#6ac75c');
  x.fillStyle = '#79cb52'; x.fillRect(0, HZ + 4, w, h);
}
const SW = 8192, SH = 1500, skyT = canvasTex(SW, SH, skyPaint); skyT.wrapS = T.RepeatWrapping;
const skyG = new T.CylinderGeometry(1, 1, 1, 96, 40, true); { // elevation -8deg .. +48deg, plus cap by clamping
  const p = skyG.attributes.position, u = skyG.attributes.uv, E = 700; for (let i = 0; i < p.count; i++) { const k = p.getY(i) + .5; const el = (-8 + k * 97) * Math.PI / 180, a = u.getX(i) * 6.28318; p.setXYZ(i, Math.sin(a) * Math.cos(el) * E, Math.sin(el) * E, Math.cos(a) * Math.cos(el) * E); u.setXY(i, u.getX(i), clamp((el * 180 / Math.PI + 8) / 57, 0, .999)); } }
export const sky = mesh(skyG, mat({ map: skyT, sky: 1, two: 1, id: 0 }), scene, false); sky.renderOrder = -10;
export const ground = mesh(new T.CircleGeometry(690, 64).rotateX(-Math.PI / 2), mat({ ground: 1, id: 0 }), scene, false);

function blades(n, size, kind) {
  const g = new T.InstancedBufferGeometry();
  if (kind === 'g') { g.setAttribute('position', new T.Float32BufferAttribute([-.012, 0, 0, .012, 0, 0, -.008, .55, 0, .008, .55, 0, 0, 1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, .55, 1, .55, .5, 1], 2)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]); }
  else { const s = .022, P = [], K = []; for (let k = 0; k < 5; k++) { const a = k * 1.2566; P.push(0, 0, 0, Math.cos(a - .5) * s, .008, Math.sin(a - .5) * s, Math.cos(a) * s * 1.4, .012, Math.sin(a) * s * 1.4, Math.cos(a + .5) * s, .008, Math.sin(a + .5) * s); const b = k * 4; K.push(b, b + 1, b + 2, b, b + 2, b + 3); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(K); }
  const a = new Float32Array(n * 4), b = new Float32Array(n * 3), q = rng(n); for (let i = 0; i < n; i++) { a.set([q(), q(), q(), kind === 'g' ? .07 + .10 * q() : .10 + .06 * q()], i * 4); b.set([q(), q(), size], i * 3); }
  g.setAttribute('aI', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('aJ', new T.InstancedBufferAttribute(b, 3)); g.instanceCount = n; g.setAttribute('normal', g.attributes.position); return g;
}
export const grass = new T.Group(); scene.add(grass);
mesh(blades(26000, 11, 'g'), mat({ grass: 1, id: 0, two: 1 }), grass, false); mesh(blades(26000, 30, 'g'), mat({ grass: 1, id: 0, two: 1 }), grass, false); mesh(blades(1500, 26, 'f'), mat({ flower: 1, id: 0, two: 1 }), grass, false);

// trees
const leafM = mat({ col: '#3f9f45', shade: '#1f6f4a', jag: 1, id: 0, fog: 1 }), trunkM = mat({ col: '#8a5a3c', shade: '#5a3a35', id: 0, fog: 1 });
export function tree(par, x, z, s, seed, y = 0) { const q = rng(seed), g = new T.Group(); const t = mesh(new T.CylinderGeometry(.16, .24, 1.7, 8), trunkM, g); t.position.y = .8; for (let i = 0; i < 6; i++) { const b = mesh(sup(1, .86, 1, 2.4, 18), leafM, g), a = i * 1.25 + q(), k = i ? 1 : 0; b.position.set(Math.cos(a) * k * .85, 2.2 + (i ? q() * 1.1 : .7), Math.sin(a) * k * .8); b.scale.setScalar(.85 + q() * .45); } g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = q() * 6; par.add(g); return g; }
export const trees = new T.Group(); scene.add(trees);
{ const q = rng(77); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + q() * .1, d = mix(26, 85, q() ** 1.2); tree(trees, Math.sin(a) * d, Math.cos(a) * d - 2, mix(1.0, 1.7, q()), i + 3); } }

// stone tablets with text
const slabCache = {};
export function tablet(key, lines, o = {}) { // lines [[text,sizeFrac,color]]
  if (slabCache[key]) return slabCache[key]; const w = o.w || 1.1, h = o.h || 1.35, g = new T.Group(); scene.add(g);
  const bg = o.bg || '#e9e2d2', tx = canvasTex(768, Math.round(768 * h / w), (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(120,110,100,.16)'; const q = rng(key.length * 31); for (let i = 0; i < 7; i++) { x.beginPath(); const X = q() * W, Y = q() * H; x.moveTo(X, Y); x.lineTo(X + 60 * q(), Y + 26); x.lineTo(X + 18, Y + 44 * q()); x.fill(); } x.textAlign = 'center'; x.textBaseline = 'middle'; let tot = lines.reduce((s, l) => s + l[1] * 1.12, 0), y = o.top ? W * .06 : H / 2 - tot * W / 2; for (const [t, sz, c] of lines) { let fs = sz * W; x.font = `${fs}px LG`; const m = x.measureText(t).width; if (m > W * .86) { fs *= W * .86 / m; x.font = `${fs}px LG`; } y += sz * W * .56; x.fillStyle = c || '#26222e'; x.fillText(t, W / 2, y + fs * .08); y += sz * W * .56; } });
  const side = mat({ col: bg, id: .37 }), front = mat({ map: tx, id: .37 }), m = mesh(box(w, h, .2), [side, side, side, side, front, side], g); m.position.y = h / 2; g.w = w; g.h = h; slabCache[key] = g; return g;
}
export const allTablets = () => Object.values(slabCache);

// day-one rock: red cross marks
export const rock = new T.Group(); scene.add(rock); { mesh(rockGeo(9, .3, .25, .28, 15, .12), mat({ col: '#a9acbf', shade: '#6d6f8b', flat: 1 }), rock); const m = mat({ col: '#ff1a24', shade: '#b0102a', id: .61 }); const b = mesh(new T.TorusGeometry(1, .15, 10, 40).rotateX(Math.PI / 2), m, rock); b.scale.set(.302, .30, .285); b.position.y = .0; for (const q of [-1, 1]) { const k = mesh(sup(.075, .032, .02, 2.2, 12), m, rock); k.position.set(.07 + q * .06, .03 + q * .035, .30); k.rotation.z = q * .5; } mesh(sup(.03, .034, .026, 2, 12), m, rock).position.set(.07, .03, .31); }
export const boulder = new T.Group(); scene.add(boulder); mesh(rockGeo(21, .85, .52, .62, 14, .1), mat({ col: '#a3a7bd', shade: '#6c6e8c', flat: 1 }), boulder);

// car + bus
const M = (c, s, e = {}) => mat({ col: c, shade: s, ...e }), glass = M('#bfe6f7', '#86b4d4'), tyre = M('#34323a', '#1d1b22'), hub = M('#e8e8f0', '#a9a9bd');
function wheel(g, x, y, z, R) { const w = mesh(new T.CylinderGeometry(R, R, .3, 24).rotateX(Math.PI / 2), tyre, g); w.position.set(x, y, z); const h = mesh(new T.CylinderGeometry(R * .5, R * .5, .32, 18).rotateX(Math.PI / 2), hub, g); h.position.set(x, y, z); }
export const car = new T.Group(); scene.add(car); { const b = M('#ff3a3f', '#b01f38'); mesh(sup(1.55, .36, .72, 5), b, car).position.y = .5; mesh(sup(.85, .42, .62, 4), M('#ff3a3f', '#b01f38'), car).position.set(-.1, .98, 0); mesh(sup(.74, .24, .66, 6), glass, car).position.set(-.1, 1.02, 0); mesh(box(.09, .5, 1.36), M('#ff3a3f', '#b01f38'), car).position.set(-.1, 1.0, 0); for (const x of [-.95, .95]) for (const z of [-.6, .6]) wheel(car, x, .24, z, .29); for (const z of [-.45, .45]) mesh(sup(.06, .1, .12), M('#fff6c8', '#d9c990'), car).position.set(1.52, .56, z); }
export const bus = new T.Group(); scene.add(bus); { const y = M('#ffc531', '#c98a22'); mesh(sup(4.2, 1.15, 1.05, 9, 40), y, bus).position.y = 1.55; for (let i = 0; i < 7; i++) mesh(sup(.44, .36, 1.09, 8), glass, bus).position.set(-3.3 + i * 1.08, 1.95, 0); mesh(box(8.2, .12, 2.14), M('#26222e', '#15131a'), bus).position.y = 1.25; mesh(sup(.1, .5, .85, 8), glass, bus).position.set(4.16, 1.9, 0); for (const x of [-2.6, 2.7]) for (const z of [-.92, .92]) wheel(bus, x, .5, z, .5); }

// little laughing pebble people
export const pebbles = []; const pbM = mat({ col: '#b4b7c9', shade: '#7a7c98', flat: 1 }); for (let i = 0; i < 4; i++) { const g = new T.Group(); scene.add(g); mesh(rockGeo(40 + i, .34, .32, .3, 16, .1, .80), mat({ col: ['#b4b7c9', '#c9beb0', '#a9bcc4', '#bdb2c6'][i], shade: ['#7a7c98', '#8f8090', '#75849a', '#85799a'][i], flat: 1 }), g).position.y = .32; const e = mat({ col: '#1a1720', glow: 1, id: .9 }); g.eyes = [-1, 1].map((s) => { const m = mesh(sup(.035, .06, .03, 2, 12), e, g); m.position.set(s * .09, .40, .245); return m; }); g.mouth = mesh(sup(.09, .09, .03, 2, 14), mat({ col: '#8c1c30', glow: 1, id: .88 }), g); g.mouth.position.set(0, .25, .24); g.legs = [-1, 1].map((s) => { const m = mesh(sup(.07, .06, .1, 3, 12), pbM, g); m.position.set(s * .13, .04, .04); return m; }); pebbles.push(g); }

// fx pools
const puffM = mat({ col: '#fff6e4', shade: '#d6bfa5' }), dirtM = mat({ col: '#9a5f3c', shade: '#5e3730', flat: 1 }), stoneM = mat({ col: '#8f94ad', shade: '#53587a', flat: 1 }), leafB = mat({ col: '#7ccf4a', shade: '#3e8a3f', id: .5, two: 1 });
const pool = (n, gs, m) => Array.from({ length: n }, (_, i) => mesh(gs[i % gs.length], m, scene));
const RG = [1, 2, 3, 4, 5].map((i) => rockGeo(100 + i, 1, 1, 1, 12, .2));
const puffs = pool(90, [sup(1, .88, 1, 2.2, 16)], puffM), dirts = pool(110, RG, dirtM), stones = pool(150, RG, stoneM), leaves = pool(80, [new T.CircleGeometry(.075, 5)], leafB);
let nP, nD, nS, nL;
export function fxReset() { nP = nD = nS = nL = 0; for (const a of [puffs, dirts, stones, leaves]) for (const m of a) m.visible = false; }
const take = (a, i) => { const m = a[i % a.length]; m.visible = true; return m; };
export function puffRing(c, t, o = {}) { // t seconds since impact
  if (t < 0 || t > (o.life || 1.6)) return; const q = rng(o.seed || 3), n = o.n || 24, L = o.life || 1.6, S = o.s || 1; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + q() * .4, sp = (1.4 + q() * 1.6) * S * (o.spread || 1), k = 1 - Math.exp(-t * 4.5), m = take(puffs, nP++); m.position.set(c.x + Math.cos(a) * sp * k, c.y + (.15 + q() * .35 + k * .5 * q()) * S, c.z + Math.sin(a) * sp * k); const z = S * (.28 + .3 * q()) * Math.min(1, t * 14) * Math.max(0, 1 - (t / L) ** 2); m.scale.setScalar(Math.max(.001, z)); if (z < .01) m.visible = false; } }
export function burst(kind, c, t, o = {}) { // ballistic chunks
  if (t < 0) return; const A = kind === 'dirt' ? dirts : kind === 'leaf' ? leaves : stones, q = rng(o.seed || 9), n = o.n || 30, S = o.s || 1, G = o.g === undefined ? 9 : o.g; for (let i = 0; i < n; i++) { const a = q() * 6.283, sp = (.4 + q()) * (o.sp || 4), up = (.4 + q()) * (o.up || 6), sz = S * (.35 + q() * .9), d0 = o.r0 || 0; let y = c.y + (q() - .5) * d0 + up * t - .5 * G * t * t, tt = t; const fl = (o.floor === undefined ? 0 : o.floor) + sz * .4; if (y < fl && G) { tt = (up + Math.sqrt(up * up + 2 * G * Math.max(0, c.y - fl))) / G; y = fl; } const m = take(A, kind === 'dirt' ? nD++ : kind === 'leaf' ? nL++ : nS++); const D = o.dir || V(0, 0, 0); m.position.set(c.x + (q() - .5) * d0 + (Math.cos(a) * sp + D.x) * tt, y, c.z + (q() - .5) * d0 + (Math.sin(a) * sp + D.z) * tt); if (o.zmax) m.position.z = Math.min(m.position.z, o.zmax); m.rotation.set(q() * 6 + tt * 3 * q(), q() * 6 + tt * 4 * q(), q() * 6); m.scale.setScalar(kind === 'leaf' ? S * 1.3 : sz); } }
export function crater(c, R, k = 1) { const q = rng(8), n = 26; for (let i = 0; i < n; i++) { const a = i / n * 6.283, m = take(dirts, nD++); m.position.set(c.x + Math.cos(a) * R * (1 + q() * .12) * k, c.y - .02, c.z + Math.sin(a) * R * (1 + q() * .12) * k); m.rotation.set(q() * 6, q() * 6, q()); m.scale.set(R * .14 * (.7 + q()), R * .10 * (.6 + q()), R * .14 * (.7 + q())); } }
