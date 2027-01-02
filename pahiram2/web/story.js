// "Hiniram Niya ang Motor Ko": shot engine. Shots live in shots.js; every time is a sentence index (37.5 = halfway through sentence 37).
import { camFromKeys, ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q, W } from './engine.js';
import { OUT, ARM, drawChar, INS, Pen, fxBurst, fxPuff, drawText, drawRain, drawFeather, drawPick, drawFlash } from './cast.js';
import { P, ENV, TOTAL } from './timing.js';
import { X } from './world.js';
import { RAW } from './shots.js';
export { TOTAL };
export const T = (v) => { const i = Math.floor(v), r = v - i, p = P[Math.min(i, P.length - 1)]; return i >= P.length ? TOTAL : Math.round(p[0] + r * (p[1] - p[0])); };
const pick = (list, f) => { if (!Array.isArray(list) || !Array.isArray(list[0])) return list; let r = list[0][1]; for (const [t, v] of list) if (f >= T(t)) r = v; return r; };

// kind: [dist start, dist end, cam y, look y, fov, dof]
const KIND = { ecu: [1.5, 1.32, 1.5, 1.47, 34, 9], cu: [2.45, 2.12, 1.52, 1.4, 36, 9], mcu: [3.35, 2.95, 1.5, 1.2, 37, 7], med: [4.7, 4.25, 1.5, 1.0, 39, 4], full: [6.6, 6.0, 1.7, .98, 40, 2], wide: [9.6, 8.6, 2.5, 1.15, 44, 0], low: [3.3, 2.85, .55, 1.25, 42, 6], lowfull: [5.4, 4.9, .5, 1.15, 44, 2], top: [4.8, 4.2, 5.2, .5, 42, 2] };
// wide-lens look: shorter distance, same subject size
for (const k in KIND) { const K = KIND[k], f0 = K[4], f1 = f0 * (k === 'ecu' ? 1.2 : k === 'cu' ? 1.36 : 1.5), r = Math.tan(f0 * Math.PI / 360) / Math.tan(f1 * Math.PI / 360); K[0] *= r; K[1] *= r * .94; K[4] = f1; }
const lin = (t) => t, snapE = (t) => .72 * easeOut(Math.min(1, t * 4)) + .28 * t;
const camKeys = (S) => {
  const c = S.cam, K = KIND[c.k], [x, y, z] = [c.at[0] + X[S.set], c.at[1] || 0, c.at[2] || 0], n = S.b - S.a + 1, slow = Math.min(1, n / 110);
  let d0 = K[0] * (c.s || 1), d1 = lerp(d0, K[1] * (c.s || 1), c.snap ? 1 : slow); if (c.snap) d1 = d0 * .62; if (c.out) [d0, d1] = [d1, d0 * 1.08];
  const an = (c.ang || 0) * Math.PI / 180, sw = (c.orbit ?? (S.n % 2 ? 13 : -13) * slow) * Math.PI / 180, ydy = c.dy || 0, pan = c.pan || [0, 0, 0];
  const mk = (d, a, e) => ({ pos: [x + (c.dx || 0) + Math.sin(a) * d + pan[0] * e, y + K[2] + ydy + (c.cy || 0) + (pan[1] || 0) * e, z + Math.cos(a) * d + (pan[2] || 0) * e], look: [x + (c.dx || 0) + pan[0] * e, y + K[3] + ydy + (pan[1] || 0) * e, z + (pan[2] || 0) * e] });
  return [{ f: S.a, ...mk(d0, an - sw / 2, 0), fov: K[4], roll: c.roll || 0 }, { f: S.b + 1, ...mk(d1, an + sw / 2, 1), fov: K[4], roll: (c.roll || 0) * 1.25 + (c.twist || 0), ease: c.snap ? snapE : pan[0] || pan[1] ? ss : lin }];
};
export const SHOTS = RAW.map((r, n) => ({ ...r, n, a: n ? T(r.t) - (r.lead ?? 1) : 0 })).sort((a, b) => a.a - b.a);
SHOTS.forEach((S, i) => { S.n = i; S.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL - 1; });
SHOTS.forEach((S) => { S.keys = camKeys(S); });
// continuous takes: when the next shot keeps the place, the light and the same people, the camera glides over instead of cutting
const J = (o) => JSON.stringify(o, (k, v) => (typeof v === 'function' ? String(v) : v));
const MOVE = new Set(['x', 'z', 'y']);
SHOTS.forEach((S, i) => { const Q = SHOTS[i - 1]; if (!Q || S.tr || S.ins || Q.ins || Q.set !== S.set || Q.light !== S.light || !S.who || !Q.who || S.rain !== Q.rain || S.set === 'R' || S.b - S.a < 24) return;
  const nm = Q.who.map((a) => a.n); if (!S.who.every((a) => nm.includes(a.n) && !a.from && !a.roll && a.in === undefined && Q.who.every((b) => b.n !== a.n || (!b.roll && !b.from && !!a.sit === !!b.sit && Math.hypot(a.x - b.x, (a.z || 0) - (b.z || 0)) < 1.3)))) return;
  for (const k of ['moto', 'cart', 'bike', 'chair', 'car', 'bed', 'notable', 'eggs', 'slip2']) if (J(S[k]) !== J(Q[k])) return;
  const from = camFromKeys(Q.keys, S.a), n = Math.min(20, Math.round((S.b - S.a) * .45)), to = camFromKeys(S.keys, S.a + n); S.glide = n; S.prev = Q; S.keys = [{ f: S.a, ...from }, { f: S.a + n, ...to, ease: ss }, { ...S.keys[1] }]; });
export const shotAt = (f) => { let lo = 0, hi = SHOTS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].a <= f) lo = m; else hi = m - 1; } return SHOTS[lo]; };
export const TRANSITIONS = SHOTS.filter((S) => ['whip', 'zoom', 'punch'].includes(S.tr)).map((S) => [S.a, S.tr]);

const armAt = (spec, f) => { // spec: name | [[t,name],...]
  if (!spec) return ARM.hang; if (typeof spec === 'string') return ARM[spec];
  let i = 0; while (i + 1 < spec.length && f >= spec[i + 1][0]) i++;
  const A = ARM[spec[i][1]], Bp = i ? ARM[spec[i - 1][1]] : A, k = back(win(f, spec[i][0], spec[i][0] + 9), 1.4);
  return [0, 1, 2, 3].map((c) => q(lerp(Bp[c], A[c], k), 1)).concat(A[4] ? [1] : []);
};
const toF = (s) => (Array.isArray(s) ? s.map(([t, v]) => [T(t), v]) : s);
const GEST = [['chest', 'out', 'hip', 'out'], ['point', 'hip', 'chest', 'point'], ['out', 'shrug', 'hang', 'chest']];
const actor = (S, a, i, f) => {
  const who = OUT[a.n], seed = who.seed, I = idle(f, seed), n = a.n; let [x, z] = [a.x, a.z || 0], y = a.y || 0; if (S.glide && f < S.a + S.glide) { const b = S.prev.who.find((q) => q.n === n); if (b) { const k = ss((f - S.a) / S.glide), L = Math.hypot(b.x - x, (b.z || 0) - z); x = lerp(b.x, x, k); z = lerp(b.z || 0, z, k); y = lerp(b.y || 0, y, k) + (L > .15 ? .05 * Math.abs(Math.sin(k * Math.PI * 2)) : 0); } } let  mode = a.sit ? 'sit' : a.mode || 'stand', phase = 0, face = a.face || 0;
  if (a.from) { const t0 = a.t0 !== undefined ? T(a.t0) : S.a, t1 = a.t1 !== undefined ? T(a.t1) : S.b, k = a.glide ? ss(win(f, t0, t1)) : win(f, t0, t1), fx = a.from[0], fz = a.from[1]; if (k > 0 && k < 1 && !a.glide) { const D = Math.hypot(x - fx, z - fz), steps = Math.max(1, Math.round(D / .62)); phase = (k * steps) % 1; mode = a.run ? 'march' : 'stroll'; y += .035 * Math.abs(Math.sin(phase * Math.PI * 2)); if (!a.face) face = Math.sign(x - fx) * (Math.abs(x - fx) > .5 ? 1 : 0); } x = lerp(fx, x, k); z = lerp(fz, z, k); }
  const talkOn = a.talk && (!Array.isArray(a.talk) || a.talk.some(([p, r]) => f >= T(p) && f <= T(r))), lvl = talkOn ? +ENV[Math.min(f, TOTAL - 1)] : 0, mouth = lvl === 0 ? 0 : (Math.floor((f + seed) / 3) % 3 === 0 ? Math.max(1, lvl - 1) : lvl);
  const g = GEST[seed % 3], step = 26 + seed % 7, gi = Math.floor((f - S.a) / step); let R = a.R, L = a.L;
  if (a.talk && !a.R) R = [[S.a - 99, g[0]], ...Array.from({ length: gi + 1 }, (_, k) => [S.a + k * step, g[k % 4]])]; else R = toF(R); L = toF(L);
  if (a.loop) R = [[-99, a.loop[0]], ...Array.from({ length: Math.floor((f - S.a) / (a.lt || 8)) + 1 }, (_, k) => [S.a + k * (a.lt || 8), a.loop[k % a.loop.length]])];
  const expr = pick(a.e, f), e0 = Array.isArray(a.e) && Array.isArray(a.e[0]) ? a.e.reduce((m, [p], i) => (i && f >= T(p) ? T(p) : m), -99) : -99, de = f - e0, sq = (de >= 0 && de < 16 ? .05 * Math.exp(-de * .22) * Math.sin(de * .9) : 0) + (a.still ? 0 : .005 * Math.sin(f * .19 + seed)), laugh = a.laugh ? Math.sin(f * .9) : 0, tremb = a.shake ? a.shake * (f % 2 ? 1 : -1) : 0, pop = a.pop !== undefined ? back(win(f, T(a.pop), T(a.pop) + 9)) : 1;
  if (pop <= .02) return null;
  const s = { who, name: n, expr, mode, phase: q(phase, .05), talk: mouth, blink: /shock|gasp|sleep|happy|deadpan/.test(expr) || a.noBlink ? 0 : blinkAt(f, seed), armL: armAt(L, f), armR: armAt(R, f), propL: pick(a.pl, f), propR: pick(a.pr, f), facing: face, look: pick(a.look, f) ?? face * .8, back: a.back, helmet: a.helm, nopick: a.nopick, fever: a.fever, blanket: a.blanket, castLeg: a.castLeg, vein: pick(a.vein, f),
    tilt: q((a.tilt || 0) + (I.tilt * 1.9 + .8 * Math.sin(f * .13 + seed)) * (a.sit ? .5 : a.roll ? .2 : 1) + laugh * 2.2 + tremb, .5), headTilt: q((a.ht || 0) + (a.roll ? 0 : 2.6 * Math.sin(f * .047 + seed * 1.7)) + (talkOn ? 4.2 * Math.sin(f * .31 + seed) * (lvl ? 1 : .3) : 0) + (a.nod ? a.nod * Math.sin((f - S.a) * .32) : 0) + laugh * 3, .5),
    tears: a.tears ? q((f * .022) % 1, .08) : undefined, sweat: a.sweat ? q((f * .03) % 1, .1) : undefined };
  const key = JSON.stringify([n, s.expr, s.mode, s.phase, s.talk, s.blink, s.armL, s.armR, s.propL, s.propR, s.facing, s.look, s.back, s.helmet, s.nopick, s.fever, s.blanket, s.castLeg, s.vein, s.tilt, s.headTilt, s.tears, s.sweat]);
  const big = S.cam.k === 'ecu' || S.cam.k === 'cu';
  return { id: n + i + (big ? 'B' : ''), kind: 'char', pos: [X[S.set] + x + (a.still ? 0 : I.dx) + tremb * .004, y + (a.laugh ? .02 * Math.abs(laugh) : 0) + (talkOn && lvl > 1 ? .008 : 0), z], h: 2.25 * (a.sc || 1) * (.3 + .7 * pop) * (a.roll || a.sit ? 1 : 1 + sq), key, draw: (c) => drawChar(c, s), res: big ? [1200, 2000] : [720, 1200], roll: a.roll || 0, blob: !a.noblob && !a.sit, yaw: a.yaw };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [256, 256], unlit: o.unlit ?? true, order: o.order ?? 5, roll: o.roll, opacity: o.opacity });
const starBurst = (g, k, col) => { const w = g.canvas.width; g.save(); g.translate(w / 2, w / 2); g.globalAlpha = 1 - k * k; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2, r0 = w * (.16 + .2 * k), r1 = w * ((i % 2 ? .3 : .4) + .08 * k), t = w * .016 * (1 - k * .6); g.fillStyle = i % 2 ? '#ffffff' : col; g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a + 1.57) * t + Math.cos(a) * r0, Math.sin(a + 1.57) * t + Math.sin(a) * r0); g.lineTo(Math.cos(a - 1.57) * t + Math.cos(a) * r0, Math.sin(a - 1.57) * t + Math.sin(a) * r0); g.fill(); } g.restore(); };
const onCam = (S, f, t, ux = 0, uy = 0) => { // point t metres in front of the camera, offset in view fractions
  const c = camFromKeys(S.keys, f), d = [0, 1, 2].map((i) => c.look[i] - c.pos[i]), L = Math.hypot(...d), n = d.map((v) => v / L), vh = 2 * t * Math.tan(c.fov * Math.PI / 360), vw = vh * .5625; const rl = Math.hypot(n[0], n[2]), r = [-n[2] / rl, 0, n[0] / rl], u = [r[1] * n[2] - r[2] * n[1], r[2] * n[0] - r[0] * n[2], r[0] * n[1] - r[1] * n[0]];
  return { p: [0, 1, 2].map((i) => c.pos[i] + n[i] * t + r[i] * ux * vw + u[i] * uy * vh), vw, vh }; };

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x), ox = X[S.set], t = f - S.a;
  (S.who || []).forEach((a, i) => { if (a.in !== undefined && f < T(a.in)) return; if (a.off !== undefined && f >= T(a.off)) return; add(actor(S, a, i, f)); });
  if (S.glide && f < S.a + S.glide + 4) (S.prev.who || []).forEach((a, i) => { if (!S.who.some((b) => b.n === a.n)) add(actor({ ...S.prev, glide: 0 }, a, i + 20, f)); });
  if (S.ins) { let cur = null; for (const r of S.ins) if (f >= T(r[0]) - 1) cur = r; if (cur) { const at = cur === S.ins[0] ? Math.max(S.a, T(cur[0]) - 1) : T(cur[0]) - 1, o = typeof cur[2] === 'function' ? cur[2](f, at, T) : cur[2] || {}, same = S.ins.indexOf(cur) > 0 && S.ins[S.ins.indexOf(cur) - 1][1] === cur[1], e = same ? 1 : back(win(f, at, at + 9), 1.3); const sz = (cur[3] || .84) * (1 + .035 * win(f, S.a, S.b)) * (same ? 1 + .035 * (1 - win(f, at, at + 6)) : 1), c = onCam(S, f, .9, cur[4] || 0, -.9 * (1 - e) + (cur[5] || 0) + .006 * Math.sin(f * .06));
    const k = 'i' + cur[1] + JSON.stringify(o); add(fx('ins' + cur[1], c.p, c.vw * sz * 1.3333, k, (g) => INS[cur[1]](g, o), { soft: false, res: [900, 1200], roll: .035 * Math.sin(f * .045 + S.n) + (1 - e) * .25, order: 6 })); } }
  if (S.rain) { const c = onCam(S, f, .55); add(fx('rain', c.p, c.vh * 1.06, 'r' + (f % 9), (g) => drawRain(g, f % 9), { res: [405, 720], order: 9, opacity: S.rain === 1 ? .8 : clamp(S.rain) })); }
  for (const [tt, x, y, z, h, col] of S.burst || []) { const k = (f - T(tt)) / 14; if (k >= 0 && k <= 1) add(fx('bu' + tt, [ox + x, y, z], h, 'b' + q(k, .07) + (col || ''), (g) => starBurst(g, k, col || '#ffe27a'))); }
  for (const [tt, x, y, z, h] of S.puff || []) { const k = (f - T(tt)) / 18; if (k >= 0 && k <= 1) add(fx('pu' + tt + x, [ox + x, y, z], h, 'p' + q(k, .06), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), k); g.restore(); })); }
  for (const [t0, t1, txt, ux, uy, sz, col] of S.mark || []) if (f >= T(t0) && f <= T(t1)) { const e = back(win(f, T(t0), T(t0) + 8)), c = onCam(S, f, 1.0, ux, uy); add(fx('mk' + txt + t0, c.p, c.vw * sz * Math.max(.05, e), 'm' + txt + col, (g) => drawText(g, txt, { col, size: Math.min(300, 620 / Math.max(1.6, txt.length * .62)) }), { res: [512, 512], order: 8, roll: .05 * Math.sin(f * .1) })); }
  if (S.feathers) for (let i = 0; i < 9; i++) { const k = ((t * .011 + i * .137) % 1), c = ['#f4ece0', '#c8683a', '#4a4450'][i % 3]; add(fx('fe' + i, [ox + Math.sin(i * 2.2 + k * 5) * .8 + (S.feathers[0] || 0), 2.5 - 2.5 * k, .3 + (i % 4) * .35], .17, 'f' + c, (g) => drawFeather(g, c), { res: [128, 128], roll: Math.sin(k * 9 + i) * 1.1, unlit: false })); }
  if (S.pickFall) { const k = (f - T(S.pickFall[0])) / 40; if (k >= 0 && k < 1) add(fx('pk', [ox + S.pickFall[1] + k * .22, S.pickFall[2] - 1.5 * k * k, S.pickFall[3]], .2, 'pk', (g) => drawPick(g), { roll: k * 9, soft: false, res: [200, 200] })); }
  if (S.spark) for (const [x, y, z, h] of S.spark) add(fx('sp' + x, [ox + x, y, z], h * (.75 + .25 * Math.sin(f * .35)), 'spk', (g) => { const w = g.canvas.width; g.save(); g.translate(w / 2, w / 2); g.fillStyle = '#fff2a8'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = w * (i % 2 ? .07 : .47); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); }, { soft: false, order: 7, roll: f * .01 }));
  if (S.glow) for (const [x, y, z, h, c] of S.glow) add(fx('gl' + x + y, [ox + x, y, z], h * (1 + .03 * Math.sin(f * .2)), 'g' + c, (g) => drawFlash(g, c), { res: [256, 256], order: 3 }));
  return A;
};
export const lookAt = (f) => { const S = shotAt(f), t = f - S.a, e = S.b - f; let flash = 0, fade = 0; if (S.tr === 'flash') flash = .9 * (1 - win(t, 0, 7)); if (S.tr === 'fade') fade = 1 - win(t, 0, 10); const N = SHOTS[S.n + 1]; if (N && N.tr === 'fade') fade = Math.max(fade, 1 - win(e, 0, 9)); if (!N) fade = Math.max(fade, 1 - win(e, 0, 14)); if (f < 4 && !S.thumb) fade = Math.max(fade, 0); return { flash, fade }; };
export const dofAt = (S) => { const K = KIND[S.cam.k]; return { c: (S.ins ? 11 : (S.cam.dof ?? K[5])) * W / 1080, pt: S.ins ? null : [X[S.set] + S.cam.at[0], (S.cam.at[1] || 0) + K[3], S.cam.at[2] || 0] }; };
