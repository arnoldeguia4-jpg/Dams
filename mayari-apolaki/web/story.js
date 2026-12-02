// Story timeline for "Mayari at Apolaki" (Kapampangan myth: why the moon is dimmer than the sun). TOTAL 2104.
// Rules for this build: NO narration text on screen, characters big and never covered, every beat shown by a clear body action.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawSun, drawMoon, drawHalo, drawFlame, drawNight, drawSpark, drawTear, drawBolt, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { Z, THR, SX } from './world.js';

export const TOTAL = 2104;
export const MUSIC_STOP = 1746;
const IRIS_OUT = [2072, 2102];

// ---------------- shots ----------------
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const BX = THR[0], BZ = THR[2] + 1.4, BY = 1.2;           // Bathala stands on the dais
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, Z], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
// medium close-up of one god at x (waist up, face big)
const mcu = (a, b, x, o = {}) => [k(a, [x + (o.dx ?? 0.25), o.y ?? 1.55, Z + (o.d ?? 2.7)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r0 || 0 }), k(b, [x + (o.dx2 ?? o.dx ?? 0.1), o.y2 ?? o.y ?? 1.55, Z + (o.d ?? 2.7) - (o.push ?? 0.35)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r1 || 0 })];
const two = (a, b, o = {}) => [k(a, [o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.4)], [0, o.ly ?? 1.25, Z], o.fov ?? 40, { roll: o.r0 || 0 }), k(b, [o.x2 ?? o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.4) - (o.push ?? 0.4)], [0, o.ly ?? 1.25, Z], o.fov ?? 40, { roll: o.r1 || 0 })];
const SKY = [0, 40, -200];
export const SHOTS = [
  S('hook', 0, 98, 'dusk', [k(0, [SX, 3, 12], [SX - 40, 44, -200], 44), k(98, [SX, 3, 10], [SX + 38, 44, -200], 44)], { span: 60, at: [SX, 1, 0] }),
  S('moonface', 99, 255, 'moonlit', [k(99, [SX, 3, 10], [SX, 33, -110], 34), k(255, [SX, 3, 10], [SX, 33, -110], 20, { ease: ss })], { span: 60, at: [SX, 1, 0] }),
  S('kingdom', 256, 361, 'heaven', [k(256, [-30, 18, 30], [-46, 14, -80], 46), k(361, [BX + 1, 3.2, BZ + 9], [BX, 2.6, BZ - 2], 44, { ease: ss })], { span: 60, at: [BX, 1, BZ] }),
  S('bathala', 362, 473, 'heaven', [k(362, [BX + 0.5, 2.6, BZ + 4.6], [BX, 2.5, BZ], 42), k(473, [BX + 0.2, 2.7, BZ + 3.8], [BX, 2.6, BZ], 42)], { at: [BX, 1, BZ], dof: D([BX, 2.4, BZ]) }),
  S('kids', 474, 517, 'heaven', two(474, 517, { d: 4.7, push: 0.5 }), { dof: D([0, 1.5, Z]) }),
  S('apolaki', 518, 593, 'heaven', mcu(518, 593, 0, { dx: -0.4, dx2: 0.2, push: 0.4 }), { dof: D([0, 1.5, Z]) }),
  S('mayari', 594, 683, 'moonlit', mcu(594, 683, 0, { dx: 0.4, dx2: -0.2, push: 0.4 }), { dof: D([0, 1.5, Z]) }),
  S('gone', 684, 734, 'dusk', [k(684, [BX, 2.5, BZ + 9.5], [BX, 1.6, BZ], 46), k(734, [BX, 2.5, BZ + 8.8], [BX, 1.7, BZ], 44)], { at: [BX, 1, BZ + 2], dof: N0 }),
  S('quarrel', 735, 796, 'dusk', two(735, 796, { d: 4.9, push: 0.6 }), { l2: 'war', lt: 0.35, kicks: [[745, 0.03]], dof: D([0, 1.5, Z]) }),
  S('ako', 797, 898, 'war', mcu(797, 898, -0.1, { y: 1.15, ly: 1.62, d: 2.6, push: 0.5, dx: 0.3, dx2: 0.15, r0: -3, r1: -1 }), { kicks: [[799, 0.07], [852, 0.03]], dof: D([0, 1.5, Z]) }),
  S('hindi', 899, 1012, 'moonlit', mcu(899, 1012, 0.1, { y: 1.15, ly: 1.62, d: 2.6, push: 0.5, dx: -0.3, dx2: -0.1, r0: 3, r1: 1 }), { l2: 'war', lt: 0.25, kicks: [[900, 0.06], [925, 0.04]], dof: D([0, 1.5, Z]) }),
  S('clubs', 1013, 1166, 'war', two(1013, 1166, { d: 5.6, push: 0.8, y: 1.4 }), { kicks: [[1101, 0.07], [1136, 0.08]], dof: D([0, 1.5, Z]) }),
  S('quake', 1167, 1211, 'war', two(1167, 1211, { d: 5.2, push: 0.3, y: 1.3, ly: 1.35, r0: -5, r1: 4 }), { kicks: [[1168, 0.09], [1176, 0.07], [1186, 0.09], [1196, 0.07], [1204, 0.08]], dof: N0 }),
  S('fire', 1212, 1273, 'war', two(1212, 1273, { d: 6.0, push: 0.6, y: 1.0, ly: 1.5, x: -0.4, x2: 0.4 }), { lt: 0, kicks: [[1222, 0.06], [1247, 0.06]], dof: N0 }),
  S('strike', 1274, 1385, 'war', two(1274, 1385, { d: 5.1, push: 0.4, y: 1.55, ly: 1.4, x: 0.0, x2: 0.3 }), { kicks: [[1342, 0.12], [1350, 0.05]], dof: D([0, 1.5, Z]) }),
  S('blind', 1386, 1462, 'moonlit', mcu(1386, 1462, 0, { d: 2.5, push: 0.45, dx: 0.15, dx2: 0.05 }), { dof: D([0, 1.5, Z]) }),
  S('froze', 1463, 1522, 'war', mcu(1463, 1522, 0, { d: 2.5, push: 0.5, dx: -0.15, dx2: 0 }), { l2: 'dusk', lt: 0.6, kicks: [[1466, 0.04]], dof: D([0, 1.5, Z]) }),
  S('regret', 1523, 1567, 'dusk', mcu(1523, 1567, 0, { d: 2.4, push: 0.3, y: 1.7, ly: 1.4, dx: 0.1 }), { dof: D([0, 1.5, Z]) }),
  S('pact', 1568, 1686, 'dusk', two(1568, 1686, { d: 5.0, push: 0.5, y: 1.5, ly: 1.5 }), { dof: N0 }),
  S('night', 1687, 1745, 'dusk', two(1687, 1745, { d: 4.7, push: 0.3, y: 1.5, ly: 1.55 }), { l2: 'moonlit', lt: 0.45, dof: N0 }),
  S('today', 1746, 1852, 'moonlit', [k(1746, [SX, 2.4, 8], [SX, 16, -90], 44), k(1852, [SX, 2.2, 6], [SX, 28, -90], 34, { ease: ss })], { span: 60, at: [SX, 1, 0] }),
  S('eye', 1853, 1957, 'moonlit', [k(1853, [SX, 2.2, 6], [SX, 28, -90], 30), k(1957, [SX, 2.2, 6], [SX - 0.6, 28.6, -90], 13, { ease: ss })], { span: 60, at: [SX, 1, 0] }),
  S('outro', 1958, TOTAL - 1, 'dusk', two(1958, TOTAL, { d: 4.3, push: 0.5, y: 1.5, ly: 1.4 }), { dof: D([0, 1.5, Z]) }),
  S('thumb', 9000, 9000, 'war', [k(9000, [0, 1.45, Z + 3.6], [0, 1.5, Z], 42)], { dof: N0 }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- helpers ----------------
const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const R = (a) => (a ? a.map((v, i) => (i < 4 ? Math.round(v) : v)) : a);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: R(o.armL), armR: R(o.armR), tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, club: o.club, clubLen: o.clubLen, blind: o.blind, handEye: o.handEye };
  const key = JSON.stringify([s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.tilt, s.headTilt, s.facing, s.look, s.club, s.clubLen, s.blind, s.handEye, who.id]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.jump || 0), pos[2]], h: o.h ?? 2.0, key, draw: (g) => drawChar(g, s), blob: o.blob, opacity: o.opacity, soft: o.opacity != null ? true : undefined, order: o.order };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity, roll: o.roll });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04) + col, (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }, { order: 7 }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }, { order: 8 }); };
const apo = (f, pos, o = {}) => ch('apo', OUT.apolaki, f, pos, { h: 2.1, ...o });
const may = (f, pos, o = {}) => ch('may', OUT.mayari, f, pos, { h: 1.98, ...o });
const bat = (f, pos, o = {}) => ch('bat', OUT.bathala, f, pos, { h: 2.35, ...o });
// halo disc behind a god's head (sits 0.35 behind the card so it never covers the face)
const halo = (id, kind, f, x, z, o = {}) => { const a = o.a ?? 1; if (a <= 0.02) return null; const sz = (o.h ?? 1.9) * (o.s ?? 1);
  return fx(id, [x, o.y ?? 1.62, z - 0.35], sz, 'h' + kind + q(a, 0.05) + q((f * 0.01) % (Math.PI * 2), 0.02), (g) => drawHalo(g, kind, f * 0.01, a), { order: 2 }); };
const spark = (id, f, at, pos, h = 0.25, n = 24, col = '#ffffff') => { const t = (f - at) / n; if (t < 0 || t > 1) return null; const s = Math.sin(Math.PI * t);
  return fx(id, pos, h * s, 'sk' + col, (g) => drawSpark(g, col), { order: 8, roll: t * 2 }); };
const sparks = (pre, f, a, b, cx, cy, z, spread = 1.2, every = 6, col = '#fff6c0') => { const out = []; for (let s = a; s < b; s += every) { const i = (s * 7) % 11; out.push(spark(pre + s, f, s, [cx + (i / 11 - 0.5) * 2 * spread, cy + ((i * 3) % 7) / 7 * 0.9 - 0.2 + 0.4 * win(f, s, s + 24), z + 0.2], 0.22 + (i % 3) * 0.06, 24, col)); } return out; };
const sunFx = (id, pos, h, f, mood = 'happy', o = {}) => fx(id, pos, h, 'sun' + mood + q((f * 0.01) % 6.3, 0.05), (g) => drawSun(g, f * 0.01, mood, o.bright ?? 1), { order: o.order ?? 1, opacity: o.opacity });
const moonFx = (id, pos, h, o = {}) => fx(id, pos, h, 'moon' + q(o.bright ?? 1, 0.02) + (o.blind ? 1 : 0) + q(o.open ?? 1, 0.25) + (o.sad ? 1 : 0), (g) => drawMoon(g, o.bright ?? 1, o.blind ? 1 : 0, o.open ?? 1, o.sad), { order: o.order ?? 1, opacity: o.opacity });
const flame = (id, f, pos, h, ph = 0, op = 1) => fx(id, pos, h, 'fl' + q(((f * 0.06) + ph) % 1, 0.08), (g) => drawFlame(g, ((f * 0.06) + ph) % 1), { order: 3, res: [512, 768], opacity: op });
const bolt = (id, f, at, pos, h = 6, n = 6) => (f >= at && f < at + n ? fx(id, pos, h, 'bolt', drawBolt, { order: 2, opacity: 1 - (f - at) / n }) : null);
const tear = (id, f, a, pos, n = 40) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0], pos[1] - 0.25 * easeIn(t), pos[2] + 0.05], 0.09, 'tear', drawTear, { order: 9, opacity: 1 - ss(win(t, 0.75, 1)) }); };
const A = (f, keys) => { // arm keyframes [[frame, arm], ...] -> eased arm
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [fa, a] = keys[i - 1], [fb, b, e] = keys[i]; return mixArm(a, b, (e || ss)(win(f, fa, fb))); }
  return keys[keys.length - 1][1];
};
const P = (f, keys) => { // number keyframes
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [fa, a] = keys[i - 1], [fb, b, e] = keys[i]; return lerp(a, b, (e || ss)(win(f, fa, fb))); }
  return keys[keys.length - 1][1];
};
const hop = (f, at, hgt = 0.12, n = 12) => (f >= at && f < at + n ? hgt * Math.sin(Math.PI * (f - at) / n) : 0);

// a clash of bamboo clubs: Apolaki (left, club in his right hand) and Mayari (right, club in her left hand) swing to the middle
const clash = (f, hits, o = {}) => {
  let ar = ARM.guard, al = ARM.guard, xa = -0.7, xm = 0.7;
  for (const h of hits) {
    const wind = win(f, h - 16, h - 4), hit = win(f, h - 4, h), back_ = win(f, h + 2, h + 16);
    if (f >= h - 16 && f < h + 16) {
      const up = ARM.up.slice(0, 4).concat([1]);
      ar = f < h - 4 ? mixArm(ARM.guard, up, ss(wind)) : f < h + 2 ? mixArm(up, ARM.strike, easeIn(hit)) : mixArm(ARM.strike, ARM.guard, ss(back_));
      al = f < h - 4 ? mixArm(ARM.guard, up, ss(wind)) : f < h + 2 ? mixArm(up, ARM.strike, easeIn(hit)) : mixArm(ARM.strike, ARM.guard, ss(back_));
      const lunge = f < h ? easeIn(win(f, h - 10, h)) : 1 - ss(back_);
      xa = lerp(-0.7, -0.45, lunge); xm = lerp(0.7, 0.45, lunge);
    }
  }
  return { ar, al, xa, xm };
};

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  switch (Sh.id) {
    case 'hook': { // the bright sun and the dim moon side by side in the evening sky
      add(sunFx('sun', [SX - 42, 44, -200], 46, f, 'happy'));
      const dim = P(f, [[30, 1], [80, 0.55]]);
      add(moonFx('moon', [SX + 40, 44, -200], 40, { bright: dim, open: 1 }));
      break; }
    case 'moonface': { // closer on the moon: one eye closes for good
      const bl = f >= 168;
      add(fx('mglow', [SX, 33, -112], 60, 'mg', (g) => glow(g, '170,190,255', 0.5), { order: 0 }));
      add(moonFx('moon', [SX, 33, -110], 26, { bright: 0.6, blind: bl, open: 1, sad: bl ? 1 : 0 }));
      add(burst('mb', f, 166, [SX + 3.3, 34, -108], 8, '#dfe6ff', 16));
      break; }
    case 'kingdom': { // the sky kingdom: palace, cloud sea; sparkles drifting
      add(sunFx('sun', [-10, 60, -260], 40, f, 'happy', { opacity: 0.9 }));
      add(sparks('ks', f, 260, 361, -20, 6, -20, 10, 7));
      break; }
    case 'bathala': { // Bathala raises his arms: power over sky and earth
      const raise = A(f, [[370, ARM.hang], [395, ARM.cheer, back], [440, ARM.cheer], [455, ARM.open]]);
      add(fx('bg', [BX, 3.0, BZ - 1.2], 5.5, 'bg', (g) => glow(g, '255,230,160', 0.85), { order: 1, opacity: P(f, [[380, 0.3], [400, 1]]) }));
      add(bat(f, [BX, BY, BZ], { expr: f < 392 ? 'smile' : 'grin', armL: raise, armR: raise, jump: hop(f, 393, 0.08) }));
      add(burst('bb', f, 396, [BX, 3.2, BZ + 0.2], 2.4, '#fff3b0', 16));
      add(sparks('bs', f, 400, 470, BX, 2.6, BZ, 1.6, 5));
      break; }
    case 'kids': { // the two children, side by side, waving
      add(apo(f, [-0.5, 0, Z], { expr: 'grin', facing: 1, armL: ARM.hang, armR: A(f, [[480, ARM.hang], [492, ARM.wave, back]]), jump: hop(f, 481) }));
      add(may(f, [0.5, 0, Z], { expr: 'smile_closed', facing: -1, armR: ARM.hang, armL: A(f, [[488, ARM.hang], [500, ARM.wave, back]]), jump: hop(f, 489) }));
      add(halo('ha', 'sun', f, -0.6, Z, { a: 0.6, s: 0.8, y: 1.7 })); add(halo('hm', 'moon', f, 0.6, Z, { a: 0.6, s: 0.8, y: 1.6 }));
      break; }
    case 'apolaki': { // Apolaki: the halo blazes, he lifts a little sun in his hand
      const ap = A(f, [[548, ARM.hip], [566, ARM.up.slice(0, 4).concat([1]), back]]);
      add(halo('ha', 'sun', f, 0, Z, { a: P(f, [[518, 0], [530, 1]]), s: 1.1, y: 1.72 }));
      add(apo(f, [0, 0, Z], { expr: f < 556 ? 'smile' : 'grin', armL: ARM.hip, armR: ap }));
      const sz = P(f, [[560, 0], [574, 0.5, back]]);
      if (sz > 0.02) add(sunFx('mini', [0.4, 2.45, Z + 0.2], sz, f, 'happy', { order: 8 }));
      add(burst('ab', f, 520, [0, 1.7, Z - 0.1], 1.6, '#ffd84a', 14));
      break; }
    case 'mayari': { // Mayari: the moon halo, a little moon above her palm, stars twinkle
      const ml = A(f, [[628, ARM.hang], [646, ARM.raise.concat([1]), back]]);
      add(halo('hm', 'moon', f, 0, Z, { a: P(f, [[594, 0], [606, 1]]), s: 1.1, y: 1.62 }));
      add(may(f, [0, 0, Z], { expr: f < 630 ? 'smile' : 'smile_closed', armR: ARM.hang, armL: ml, look: -0.3 }));
      const sz = P(f, [[636, 0], [650, 0.42, back]]);
      if (sz > 0.02) add(moonFx('mini', [-0.42, 2.2, Z + 0.2], sz, { bright: 1, order: 8 }));
      add(burst('mb', f, 596, [0, 1.6, Z - 0.1], 1.5, '#dfe6ff', 14));
      add(sparks('ms', f, 640, 683, 0, 1.9, Z - 0.3, 0.9, 6, '#eef2ff'));
      break; }
    case 'gone': { // Bathala fades into light on the throne; his children watch from both sides
      const fade = 1 - ss(win(f, 690, 726));
      if (fade > 0.02) add(bat(f, [BX, BY, BZ], { expr: 'smile_closed', armL: ARM.open, armR: ARM.open, opacity: fade, still: true }));
      add(fx('lg', [BX, 2.6, BZ + 0.1], 4.5 * (0.6 + 0.6 * win(f, 684, 726)), 'lg', (g) => glow(g, '255,240,200', 0.9), { order: 6, opacity: 1 - ss(win(f, 720, 734)) }));
      add(sparks('gs', f, 688, 734, BX, 2.8, BZ, 1.0, 3));
      add(apo(f, [BX - 0.75, 0, BZ + 4.6], { expr: 'shock', facing: 1, armL: ARM.hang, armR: A(f, [[690, ARM.hang], [700, ARM.reach]]), look: 0.6 }));
      add(may(f, [BX + 0.75, 0, BZ + 4.6], { expr: 'pained', facing: -1, armR: ARM.hang, armL: ARM.chest, look: -0.6 }));
      break; }
    case 'quarrel': { // face to face, pointing, halos flaring
      add(halo('ha', 'sun', f, -0.58, Z, { a: 0.8, s: 0.9, y: 1.72 })); add(halo('hm', 'moon', f, 0.58, Z, { a: 0.8, s: 0.9, y: 1.6 }));
      add(apo(f, [-0.58, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hip, armR: A(f, [[742, ARM.hang], [752, ARM.point, back]]), jump: hop(f, 742, 0.06) }));
      add(may(f, [0.58, 0, Z], { expr: 'stern', facing: -1, armR: ARM.hip, armL: A(f, [[756, ARM.hang], [766, ARM.point, back]]), jump: hop(f, 756, 0.06) }));
      break; }
    case 'ako': { // "Ako lang ang maghahari!" fist to the sky, halo turns red
      add(halo('ha', 'red', f, -0.1, Z, { a: 1, s: P(f, [[797, 0.9], [806, 1.35, back], [850, 1.2], [858, 1.4, back]]), y: 1.72 }));
      add(apo(f, [-0.1, 0, Z], { expr: f < 845 ? 'shock' : 'stern', facing: 1, armL: ARM.hip, armR: A(f, [[797, ARM.hip], [805, ARM.up.slice(0, 4).concat([1]), back], [880, ARM.up.slice(0, 4).concat([1])], [895, ARM.point]]), jump: hop(f, 798, 0.1) }));
      add(burst('ak', f, 800, [-0.1, 2.3, Z + 0.1], 1.6, '#ffb070', 14));
      break; }
    case 'hindi': { // "Hindi! Hati tayo!": palm out, then both arms split the sky
      const l = A(f, [[899, ARM.hang], [906, ARM.open.concat([1]), back], [922, ARM.open.concat([1])], [932, ARM.open]]);
      const r = A(f, [[922, ARM.hang], [932, ARM.open, back]]);
      add(halo('hm', 'moon', f, 0.1, Z, { a: 1, s: P(f, [[899, 0.9], [908, 1.3, back]]), y: 1.6 }));
      add(may(f, [0.1, 0, Z], { expr: f < 958 ? 'shock' : 'stern', facing: -1, armL: l, armR: r, jump: hop(f, 900, 0.08) + hop(f, 925, 0.06) }));
      add(burst('hb', f, 902, [0.1, 2.0, Z + 0.1], 1.4, '#dfe6ff', 14));
      break; }
    case 'clubs': { // bamboo clubs appear, then two big clashes
      const hasClub = f >= 1062;
      const c = clash(f, [1101, 1136]);
      const arA = f < 1056 ? A(f, [[1013, ARM.hip], [1040, ARM.hip]]) : c.ar, alM = f < 1056 ? ARM.hip : c.al;
      add(halo('ha', 'red', f, c.xa, Z, { a: 0.75, s: 0.85, y: 1.72 })); add(halo('hm', 'moon', f, c.xm, Z, { a: 0.75, s: 0.85, y: 1.6 }));
      add(apo(f, [c.xa, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hang, armR: arA, club: hasClub ? 'R' : undefined }));
      add(may(f, [c.xm, 0, Z], { expr: 'stern', facing: -1, armR: ARM.hang, armL: alM, club: hasClub ? 'L' : undefined }));
      add(burst('c0', f, 1060, [-0.4, 1.4, Z + 0.1], 0.8, '#d8ff9a', 12)); add(burst('c1', f, 1060, [0.4, 1.4, Z + 0.1], 0.8, '#d8ff9a', 12));
      for (const h of [1101, 1136]) { add(burst('x' + h, f, h, [0, 1.75, Z + 0.15], 0.9, '#fff3b0', 12)); add(puff('xp' + h, f, h + 1, [0, 1.6, Z + 0.2], 0.9)); }
      break; }
    case 'quake': { // the sky shakes: lightning behind them, clubs keep clashing
      const c = clash(f, [1174, 1196]);
      for (const [at, x] of [[1168, -3], [1182, 2.6], [1200, -1.5]]) add(bolt('bo' + at, f, at, [x, 5, Z - 6], 7));
      add(apo(f, [c.xa, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hang, armR: c.ar, club: 'R' }));
      add(may(f, [c.xm, 0, Z], { expr: 'stern', facing: -1, armR: ARM.hang, armL: c.al, club: 'L' }));
      for (const h of [1174, 1196]) add(burst('x' + h, f, h, [0, 1.75, Z + 0.15], 0.9, '#fff3b0', 12));
      break; }
    case 'fire': { // the clouds catch fire behind and beside them (never in front)
      const c = clash(f, [1222, 1247]);
      for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, x = sd * (1.9 + (i % 4) * 1.1), z = Z - 2.4 - (i % 2) * 1.6; add(flame('fl' + i, f, [x, 0, z], (2.4 + (i % 3) * 0.8) * ss(win(f, 1212 + i * 3, 1232 + i * 3)), i * 0.37)); }
      for (const s of [-1, 1]) add(flame('fs' + s, f, [s * 2.3, 0, Z - 1.0], 1.8 * ss(win(f, 1218, 1238)), s * 0.2 + 0.5));
      add(apo(f, [c.xa, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hang, armR: c.ar, club: 'R' }));
      add(may(f, [c.xm, 0, Z], { expr: 'stern', facing: -1, armR: ARM.hang, armL: c.al, club: 'L' }));
      for (const h of [1222, 1247]) add(burst('x' + h, f, h, [0, 1.75, Z + 0.15], 0.9, '#ffb070', 12));
      break; }
    case 'strike': { // the blow: a long wind-up, the club hits Mayari's face, she reels back
      const H = 1342, up = ARM.up.slice(0, 4).concat([1]);
      const ar = f < 1318 ? mixArm(ARM.guard, [10, -40, -10, -90, 1], ss(win(f, 1280, 1318))) : f < H ? mixArm([10, -40, -10, -90, 1], [40, -4, 76, 4, 1], easeIn(win(f, 1318, H))) : ARM.strike;
      const reel = ss(win(f, H, H + 14));
      add(apo(f, [lerp(-0.75, -0.5, ss(win(f, 1310, H))), 0, Z], { expr: f < H + 20 ? 'stern' : 'shock', facing: 1, armL: ARM.hang, armR: ar, club: 'R', clubLen: 66 }));
      add(may(f, [lerp(0.5, 0.58, reel), 0, Z], { expr: f < H ? 'shock' : 'pained', facing: -1, armR: f < H ? ARM.hang : A(f, [[H, ARM.hang], [H + 8, ARM.open]]), armL: f < H ? A(f, [[1300, ARM.hang], [1325, ARM.guard]]) : A(f, [[H + 4, ARM.guard], [H + 14, ARM.face]]), headTilt: f < H ? 0 : lerp(14, 6, ss(win(f, H, H + 30))), tilt: f < H ? 0 : 7 * (1 - ss(win(f, H + 10, H + 40))) }));
      add(burst('sx', f, H, [0.4, 1.6, Z + 0.25], 1.0, '#ffffff', 14));
      add(burst('sx2', f, H + 3, [0.4, 1.6, Z + 0.2], 1.4, '#dfe6ff', 16));
      for (let i = 0; i < 5; i++) add(spark('st' + i, f, H + 2 + i * 2, [0.45 + 0.4 * Math.cos(i * 1.3), 1.75 + 0.35 * Math.sin(i * 1.3), Z + 0.3], 0.22, 22, '#ffffff'));
      break; }
    case 'blind': { // hand over the eye, then she lowers it: one eye is closed for good
      const lower = ss(win(f, 1412, 1432));
      add(halo('hm', 'moon', f, 0, Z, { a: P(f, [[1386, 0.9], [1440, 0.35]]), s: 1.0, y: 1.62 }));
      add(may(f, [0, 0, Z], { expr: f < 1412 ? 'pained' : 'neutral', facing: -0.3, armR: ARM.hang, armL: mixArm(ARM.face, ARM.chest, lower), handEye: f < 1414, blind: f >= 1420, headTilt: f < 1412 ? 4 : lerp(4, -2, lower) }));
      add(tear('t1', f, 1436, [-0.12, 1.3, Z]));
      break; }
    case 'froze': { // Apolaki freezes; the club drops out of his hand
      const drop = f >= 1470;
      add(halo('ha', 'sun', f, 0, Z, { a: P(f, [[1463, 1], [1500, 0.35]]), s: 1.0, y: 1.72 }));
      add(apo(f, [0, 0, Z], { expr: 'shock', armL: ARM.hang, armR: drop ? A(f, [[1470, ARM.strike], [1484, ARM.reach]]) : ARM.strike, club: drop ? undefined : 'R' }));
      if (drop) { const t = win(f, 1470, 1490); add(fx('club', [0.45, lerp(1.25, 0.12, easeIn(t)), Z + 0.15], 0.75, 'clubfx', (g) => { g.save(); g.translate(256, 256); g.rotate(1.2); g.fillStyle = '#9fbf4a'; g.strokeStyle = '#1e1a24'; g.lineWidth = 12; g.beginPath(); g.roundRect(-30, -230, 60, 460, 28); g.fill(); g.stroke(); for (const y of [-120, 0, 120]) { g.beginPath(); g.moveTo(-30, y); g.lineTo(30, y); g.stroke(); } g.restore(); }, { order: 7, roll: t * 2.5 })); }
      if (f >= 1488) add(puff('cp', f, 1488, [0.45, 0.2, Z + 0.2], 0.6));
      break; }
    case 'regret': { // he lowers his head, a tear falls
      add(halo('ha', 'sun', f, 0, Z, { a: 0.3, s: 0.9, y: 1.72 }));
      add(apo(f, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.chest, headTilt: P(f, [[1523, 0], [1540, -8]]) }));
      add(tear('t2', f, 1530, [-0.22, 1.36, Z]));
      break; }
    case 'pact': { // they take hands; then Apolaki lifts his arm and the sun rises behind him
      const reach = ss(win(f, 1572, 1596)), lift = ss(win(f, 1626, 1648));
      add(apo(f, [-0.55, 0, Z], { expr: f < 1600 ? 'neutral' : 'smile', facing: 1, armL: ARM.hang, armR: lift > 0 ? mixArm(ARM.reach, ARM.up, lift) : mixArm(ARM.hang, ARM.reach, reach) }));
      add(may(f, [0.55, 0, Z], { expr: f < 1600 ? 'neutral' : 'smile', facing: -1, blind: true, armR: ARM.hang, armL: mixArm(ARM.hang, ARM.reach, ss(win(f, 1584, 1600))) }));
      if (f >= 1598 && f < 1640) add(burst('hb', f, 1600, [0, 1.15, Z + 0.15], 0.8, '#fff3b0', 14));
      const r = ss(win(f, 1630, 1675));
      if (r > 0.01) add(sunFx('rise', [-2.4, lerp(0.4, 4.2, r), Z - 5], 3.4, f, 'happy', { opacity: r }));
      add(sparks('ps', f, 1600, 1686, 0, 1.6, Z - 0.3, 1.2, 8));
      break; }
    case 'night': { // Mayari lifts her arm: the right half of the sky turns to night, the moon rises
      const lift = ss(win(f, 1690, 1710)), n = ss(win(f, 1692, 1730));
      add(sunFx('rise', [-2.4, 4.2, Z - 5], 3.4, f, 'happy'));
      add(fx('np', [5.0, 4.0, Z - 5.6], 14, 'np' + q(f * 0.02 % 1, 0.1), (g) => drawNight(g, f * 0.02), { order: 0, res: [1024, 1024], opacity: n }));
      add(moonFx('mrise', [1.9, lerp(0.4, 4.0, n), Z - 4.9], 2.6, { bright: 1, blind: true, open: 1, opacity: n }));
      add(apo(f, [-0.55, 0, Z], { expr: 'smile', facing: 1, armL: ARM.hang, armR: ARM.up }));
      add(may(f, [0.55, 0, Z], { expr: 'smile', facing: -1, blind: true, armR: ARM.hang, armL: mixArm(ARM.reach, ARM.up, lift) }));
      break; }
    case 'today': { // night today: the pale moon over the cloud sea
      add(fx('mglow', [SX, 28, -92], 50, 'mg', (g) => glow(g, '170,190,255', 0.45), { order: 0 }));
      add(moonFx('moon', [SX, 28, -90], 20, { bright: P(f, [[1790, 0.75], [1830, 0.5]]), blind: true, open: 1 }));
      add(sparks('ts', f, 1750, 1852, SX, 22, -95, 30, 5, '#ffffff'));
      break; }
    case 'eye': { // closer: only one eye shines
      add(moonFx('moon', [SX, 28, -90], 20, { bright: 0.5, blind: true, open: 1 }));
      const g1 = ss(win(f, 1880, 1905));
      add(fx('eg', [SX - 1.95, 28.45, -89.6], 4.0, 'eg', (g) => glow(g, '235,240,255', 0.95), { order: 6, opacity: g1 * (0.85 + 0.15 * Math.sin(f * 0.2)) }));
      add(spark('es', f, 1890, [SX - 1.7, 28.9, -89.5], 2.2, 40, '#ffffff'));
      break; }
    case 'outro': { // side by side, friends again: sun and moon behind them, a wave goodbye
      add(halo('ha', 'sun', f, -0.6, Z, { a: 0.85, s: 0.9, y: 1.72 })); add(halo('hm', 'moon', f, 0.6, Z, { a: 0.85, s: 0.9, y: 1.6 }));
      add(apo(f, [-0.6, 0, Z], { expr: 'grin', facing: 0.4, armL: ARM.hang, armR: A(f, [[1962, ARM.hang], [1975, ARM.wave, back]]), wave: f * 0.25 }));
      add(may(f, [0.6, 0, Z], { expr: 'smile_closed', facing: -0.4, blind: true, armR: ARM.hang, armL: A(f, [[1968, ARM.hang], [1982, ARM.wave, back]]) }));
      add(sparks('os', f, 1960, 2100, 0, 1.6, Z - 0.6, 1.6, 9));
      break; }
    case 'thumb': { // the clash moment, big and clear
      add(halo('ha', 'red', 9000, -0.45, Z, { a: 1, s: 1.0, y: 1.72 })); add(halo('hm', 'moon', 9000, 0.45, Z, { a: 1, s: 1.0, y: 1.6 }));
      for (let i = 0; i < 4; i++) add(flame('tf' + i, 9000, [(i < 2 ? -1 : 1) * (1.6 + (i % 2) * 1.0), 0, Z - 2.5], 2.2, i * 0.3));
      add(apo(9000, [-0.45, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hang, armR: ARM.strike, club: 'R', noBlink: true }));
      add(may(9000, [0.45, 0, Z], { expr: 'shock', facing: -1, armR: ARM.hang, armL: ARM.guard, club: 'L', noBlink: true }));
      add(moonFx('tm', [0.55, 2.75, Z - 2.0], 1.0, { bright: 0.75, blind: true, open: 1, sad: 1, order: 1 }));
      add(spark('tsk', 9012, 9000, [0, 1.95, Z + 0.2], 0.35, 24, '#fff6c0'));
      break; }
  }
  return out;
};
export const tick = () => {};
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  if (f < 24) iris = lerp(0.0, 1.25, easeOut(f / 24));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[254, 262, 0.5], [394, 400, 0.4], [1101, 1102, 0.12], [1136, 1137, 0.12], [1168, 1170, 0.3], [1182, 1184, 0.25], [1200, 1202, 0.3], [1342, 1344, 0.18], [1466, 1470, 0.25], [1684, 1690, 0.3], [1744, 1750, 0.5], [1888, 1896, 0.4]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
