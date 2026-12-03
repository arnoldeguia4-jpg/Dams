// Story timeline for "Biag ni Lam-ang" (Ilocano epic): cold open on the most exciting moment (swallowed by the giant fish, only bones left,
// alive again — "Paano?"), then the story, and the answer at the end (the rooster and the dog). TOTAL 2337. No narration text on screen.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawLying, drawSun, drawHalo, drawSpark, drawTear, glow, Pen, fxBurst, fxPuff, drawBigFish, drawBones, drawRooster, drawDog, drawBundle, drawRays, drawBubbles, drawHeart } from './cast.js';
import { HOUSE, KUBO, BOAT, UX } from './world.js';

export const TOTAL = 2337;
export const MUSIC_STOP = 1723;
const IRIS_OUT = [2306, 2335];
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, -6], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const HX = HOUSE[0] + 1.2, HZ = HOUSE[2] + 3.0;     // in front of Ines's house (ladder on the left)
const KX = KUBO[0] - 1.6, KZ = KUBO[2] + 2.8;       // in front of the small kubo
const BZ = -12.5;                                   // the beach near the water
const UZ = -6;                                      // under the sea: acting depth
export const SHOTS = [
  // ---- cold open (0..259): the most exciting part first
  S('gulp', 0, 71, 'under', [k(0, [UX + 0.4, 1.6, UZ + 6.2], [UX, 1.4, UZ], 46), k(71, [UX + 0.2, 1.5, UZ + 4.6], [UX, 1.4, UZ], 44)], { at: [UX, 1, UZ], kicks: [[44, 0.09], [50, 0.05]] }),
  S('bones', 72, 133, 'deep', [k(72, [UX + 0.3, 1.4, UZ + 3.4], [UX, 0.4, UZ], 42), k(133, [UX + 0.1, 1.0, UZ + 2.4], [UX, 0.35, UZ], 40)], { at: [UX, 1, UZ], dof: D([UX, 0.35, UZ]) }),
  S('rise', 134, 229, 'golden', [k(134, [0.3, 1.0, BZ + 5.2], [0, 1.6, BZ], 44), k(229, [0.2, 0.9, BZ + 4.0], [0, 1.7, BZ], 44)], { at: [0, 1, BZ], kicks: [[186, 0.06]] }),
  S('paano', 230, 259, 'golden', [k(230, [0.1, 1.6, BZ + 4.0], [0, 0.8, BZ], 42), k(259, [0.05, 1.5, BZ + 3.4], [0, 0.8, BZ], 40)], { at: [0, 1, BZ] }),
  // ---- the story
  S('title', 260, 388, 'day', [k(260, [0.6, 6, 11], [0, 2, -6], 46), k(388, [0.4, 1.7, -0.6], [0.2, 1.5, -5.2], 42, { ease: ss })], { span: 30 }),
  S('baby', 389, 482, 'day', [k(389, [0.4, 1.5, -0.2], [0.2, 1.1, -5.0], 42), k(482, [0.3, 1.4, -0.8], [0.2, 1.1, -5.0], 42)], { dof: D([0.2, 0.9, -5]) }),
  S('grow', 483, 625, 'day', [k(483, [0.5, 1.7, -1.4], [0.2, 1.55, -5.2], 42), k(625, [0.3, 1.7, -2.1], [0.2, 1.55, -5.2], 42)], { kicks: [[486, 0.04]], dof: D([0.2, 1.5, -5.2]) }),
  S('pets', 626, 718, 'day', [k(626, [0.6, 1.4, -0.9], [0.4, 1.1, -5.2], 44), k(718, [0.5, 1.4, -1.3], [0.4, 1.1, -5.2], 44)], { dof: N0 }),
  S('ines', 719, 805, 'golden', [k(719, [HX + 0.4, 1.7, HZ + 4.6], [HX, 1.4, HZ], 42), k(805, [HX + 0.2, 1.7, HZ + 4.0], [HX, 1.45, HZ], 42)], { at: [HX, 1, HZ], dof: D([HX, 1.4, HZ]) }),
  S('crow', 806, 910, 'golden', [k(806, [KX + 0.8, 2.0, KZ + 6.6], [KX + 0.8, 1.4, KZ - 2], 46), k(910, [KX + 0.8, 2.0, KZ + 6.0], [KX + 0.8, 1.4, KZ - 2], 46)], { at: [KX, 1, KZ], kicks: [[851, 0.07], [858, 0.05]] }),
  S('bark', 911, 1000, 'golden', [k(911, [KX + 0.8, 2.0, KZ + 6.0], [KX + 0.8, 1.4, KZ - 2], 46), k(1000, [KX + 0.8, 2.0, KZ + 5.6], [KX + 0.8, 1.4, KZ - 2], 46)], { at: [KX, 1, KZ], kicks: [[952, 0.05]] }),
  S('oo', 1001, 1052, 'golden', [k(1001, [HX + 0.3, 1.7, HZ + 4.2], [HX, 1.45, HZ], 42), k(1052, [HX + 0.2, 1.7, HZ + 3.8], [HX, 1.45, HZ], 42)], { at: [HX, 1, HZ], dof: D([HX, 1.4, HZ]) }),
  S('dive', 1053, 1203, 'day', [k(1053, [BOAT[0] + 1.6, 1.8, BZ + 3.0], [BOAT[0] - 1.0, 1.2, BZ - 2], 44), k(1203, [BOAT[0] + 1.2, 1.7, BZ + 2.4], [BOAT[0] - 1.4, 1.0, BZ - 2.5], 44)], { at: [BOAT[0], 1, BZ] }),
  S('warn', 1204, 1370, 'golden', [k(1204, [HX + 0.4, 1.7, HZ + 4.4], [HX - 0.2, 1.4, HZ], 42), k(1282, [HX + 0.2, 1.7, HZ + 3.8], [HX - 0.2, 1.45, HZ], 42), k(1300, [HX - 1.2, 1.2, HZ + 1.6], [HX - 2.0, 1.1, HZ - 1.0], 40), k(1370, [HX - 1.3, 1.2, HZ + 1.2], [HX - 2.0, 1.1, HZ - 1.0], 40)], { at: [HX, 1, HZ] }),
  S('under', 1371, 1497, 'under', [k(1371, [UX + 0.6, 1.7, UZ + 6.0], [UX - 0.4, 1.4, UZ], 46), k(1497, [UX + 0.3, 1.6, UZ + 4.8], [UX, 1.4, UZ], 44)], { at: [UX, 1, UZ], kicks: [[1450, 0.09], [1456, 0.05]] }),
  S('hagdan', 1498, 1547, 'golden', [k(1498, [HX - 1.0, 1.3, HZ + 2.4], [HX - 2.0, 1.2, HZ - 1.0], 42), k(1547, [HX - 0.6, 1.5, HZ + 3.2], [HX - 1.0, 1.3, HZ - 0.4], 42)], { at: [HX, 1, HZ], l2: 'night', lt: 0.25, kicks: [[1500, 0.05], [1510, 0.05], [1520, 0.05]] }),
  S('cry', 1548, 1722, 'golden', [k(1548, [0.0, 1.6, BZ + 4.0], [0, 1.4, BZ], 42), k(1640, [0.2, 1.6, BZ + 4.8], [0.2, 1.2, BZ], 44), k(1722, [0.2, 1.4, BZ + 4.2], [0.2, 0.9, BZ], 42)], { at: [0, 1, BZ], l2: 'night', lt: 0.35 }),
  S('sagot', 1723, 1771, 'golden', [k(1723, [0.2, 1.4, BZ + 4.2], [0.2, 1.0, BZ], 42), k(1771, [0.1, 1.3, BZ + 3.6], [0.2, 1.0, BZ], 40)], { at: [0, 1, BZ], l2: 'night', lt: 0.35 }),
  S('tapis', 1772, 1861, 'golden', [k(1772, [0.1, 1.4, BZ + 4.0], [0.1, 0.9, BZ], 42), k(1861, [0.1, 1.3, BZ + 3.5], [0.1, 0.9, BZ], 42)], { at: [0, 1, BZ], l2: 'night', lt: 0.35 }),
  S('revive', 1862, 2037, 'golden', [k(1862, [0.2, 1.3, BZ + 5.2], [0.1, 1.1, BZ], 44), k(1954, [0.2, 1.1, BZ + 5.2], [0.1, 1.4, BZ], 44), k(2037, [0.2, 1.0, BZ + 4.8], [0.1, 1.6, BZ], 44)], { at: [0, 1, BZ], kicks: [[1862, 0.04], [1910, 0.04], [1956, 0.08]] }),
  S('moral', 2038, 2206, 'golden', [k(2038, [0.3, 1.6, BZ + 4.6], [0.2, 1.2, BZ], 44), k(2206, [0.2, 1.5, BZ + 3.8], [0.2, 1.2, BZ], 44)], { at: [0, 1, BZ] }),
  S('outro', 2207, TOTAL - 1, 'golden', [k(2207, [0.4, 2.2, BZ + 7.0], [0.2, 1.4, BZ], 46), k(TOTAL, [0.3, 2.0, BZ + 6.0], [0.2, 1.4, BZ], 46)], { at: [0, 1, BZ] }),
  S('thumb', 9000, 9000, 'under', [k(9000, [UX + 0.3, 1.5, UZ + 4.6], [UX - 0.3, 1.45, UZ], 46)], { at: [UX, 1, UZ] }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- helpers ----------------
const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const R = (a) => (a ? a.map((v, i) => (i < 4 ? Math.round(v) : v)) : a);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: R(o.armL), armR: R(o.armR), tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, club: o.club, clubLen: o.clubLen, clubCol: o.clubCol, blind: o.blind, handEye: o.handEye, head: o.head, extra: o.extra };
  const key = JSON.stringify([s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.tilt, s.headTilt, s.facing, s.look, s.club, s.clubLen, s.blind, s.handEye, o.hk || '', who.id]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.jump || 0), pos[2]], h: o.h ?? 2.0, key, draw: (g) => drawChar(g, s), blob: o.blob, opacity: o.opacity, soft: o.opacity != null ? true : undefined, order: o.order };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity, roll: o.roll });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04) + col, (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }, { order: 7 }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }, { order: 8 }); };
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

const lam = (f, pos, o = {}) => ch('lam', OUT.lamang, f, pos, { h: 2.15, ...o });
const ines = (f, pos, o = {}) => ch('ines', OUT.ines, f, pos, { h: 1.95, ...o });
const diver = (id, f, pos, o = {}) => ch(id, OUT.diver, f, pos, { h: 2.0, ...o });
const swim = (id, who, f, pos, h = 0.9, expr = 'stern', o = {}) => fx(id, pos, h, 'sw' + expr + q((f * 0.15) % 1, 0.1) + (o.flip ? 1 : 0), (g) => { if (o.flip) { g.translate(g.canvas.width, 0); g.scale(-1, 1); } drawLying(g, { who, expr, mode: 'stroll', phase: (f * 0.06) % 1, blink: 0, armL: ARM.up, armR: ARM.reach, tilt: 0, headTilt: 0, facing: 0, look: 0 }); }, { unlit: false, order: 5, res: [1000, 600] });
const fish = (f, pos, h, open, o = {}) => fx('fish', pos, h, 'fi' + q(open, 0.05) + q((f * 0.02) % 1, 0.1), (g) => { g.translate(g.canvas.width, 0); g.scale(-1, 1); drawBigFish(g, open, f * 0.02); }, { unlit: false, order: o.order ?? 4, res: [1024, 640] });
const bones = (pos, h = 0.7, o = {}) => fx('bn', pos, h, 'bones', drawBones, { unlit: false, order: 5, opacity: o.opacity });
const rooster = (f, pos, h = 0.65, crow = 0) => fx('roo', pos, h, 'ro' + q(crow, 0.25), (g) => drawRooster(g, crow), { unlit: false, order: 6 });
const dog = (f, pos, h = 0.7, bark = 0) => fx('dog', pos, h, 'dg' + q(bark, 0.25), (g) => drawDog(g, bark), { unlit: false, order: 6 });
const bundle = (pos, h, glowA = 0) => fx('bd', pos, h, 'bd' + q(glowA, 0.1), (g) => drawBundle(g, glowA), { unlit: false, order: 6 });
const rays = (f, x, z) => fx('rays', [x, 5, z - 3], 12, 'ry' + q((f * 0.01) % 1, 0.05), (g) => drawRays(g, f * 0.01), { order: 1, res: [512, 1024] });
const bubbles = (id, f, pos, h = 1.2) => fx(id, pos, h, 'bb' + q((f * 0.01) % 1, 0.02), (g) => drawBubbles(g, f * 0.01), { order: 7 });
const heart = (id, f, a, pos, h = 0.3, n = 50) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.06 * Math.sin(t * 9), pos[1] + 0.6 * t, pos[2]], h * back(Math.min(1, t * 5)), 'ht', (g) => drawHeart(g), { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };
const crowAt = (f, a, n = 26) => (f >= a && f < a + n ? Math.sin(Math.PI * (f - a) / n) : 0);
// the gulp: fish slides in from the left, opens, swallows the swimmer at frame g
const gulp = (f, g0, add, flip = false) => {
  const t = ss(win(f, g0 - 40, g0)), open = f < g0 - 14 ? ss(win(f, g0 - 30, g0 - 14)) : f < g0 + 4 ? 1 : 1 - ss(win(f, g0 + 4, g0 + 14));
  add(fish(f, [UX + lerp(-4.0, -1.0, t), 1.45, UZ - 0.5], 1.9, open));
  if (f < g0 + 2) add(swim('lsw', OUT.lamang, f, [UX + 0.75 - 0.1 * Math.sin(f * 0.1), 1.45 + 0.08 * Math.sin(f * 0.13), UZ + 0.2], 1.15, f < g0 - 18 ? 'stern' : 'shock'));
  add(burst('gb', f, g0 + 1, [UX + 0.4, 1.5, UZ + 0.3], 1.2, '#dff6ff', 14));
};

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  switch (Sh.id) {
    case 'gulp': { add(rays(f, UX, UZ)); add(bubbles('b1', f, [UX + 0.6, 1.8, UZ + 0.4])); gulp(f, 46, add); break; }
    case 'bones': { add(rays(f, UX, UZ)); add(bones([UX, 0.32, UZ], 0.75)); add(bubbles('b1', f, [UX + 0.2, 1.0, UZ + 0.2], 0.8)); break; }
    case 'rise': { // in golden light, a figure stands up from the sand
      const up = ss(win(f, 186, 214));
      add(fx('rg', [0, 1.3, BZ - 0.6], 4.0 * (0.4 + up), 'rg', (g) => glow(g, '255,220,140', 0.9), { order: 2 }));
      if (up < 0.5) add(bones([0, 0.32, BZ + 0.2], 0.75, { opacity: 1 - up * 2 }));
      if (up > 0.02) add(lam(f, [0, -2.1 * (1 - up), BZ], { expr: 'stern', armL: ARM.hang, armR: ARM.hang, opacity: Math.min(1, up * 1.4) }));
      add(burst('rb', f, 186, [0, 2.4, BZ - 0.3], 1.2, '#fff3b0', 16));
      break; }
    case 'paano': { // the question: the bones glow, two shadows watch
      add(bones([0, 0.32, BZ], 0.75)); add(fx('qg', [0, 0.6, BZ - 0.3], 2.0, 'qg', (g) => glow(g, '255,220,140', 0.6), { order: 2 }));
      add(rooster(f, [-0.75, 0.4, BZ - 0.2], 0.7)); add(dog(f, [0.75, 0.42, BZ - 0.2], 0.76));
      break; }
    case 'title': { // the Ilocano village; Lam-ang stands by his house
      add(lam(f, [0.2, 0, -5.2], { expr: 'smile', armL: ARM.hip, armR: ARM.hip }));
      for (const [i, [x, z]] of [[-3.5, -7], [3.6, -8], [-1.8, -9]].entries()) add(diver('v' + i, f, [x, 0, z], { expr: 'smile', armL: ARM.hang, armR: i === 1 ? ARM.wave : ARM.hang, still: true }));
      break; }
    case 'baby': { // a baby who already talks; the villagers are shocked
      add(ch('baby', OUT.lamang, f, [0.2, 0, -5.0], { h: 1.05, expr: f % 20 < 10 ? 'grin' : 'laugh', armL: ARM.hang, armR: ARM.point }));
      add(diver('v0', f, [-0.45, 0, -6.0], { expr: 'shock', facing: 1, armL: ARM.up, armR: ARM.up }));
      add(diver('v1', f, [0.85, 0, -6.0], { expr: 'shock', facing: -1, armL: ARM.shield, armR: ARM.hang }));
      add(burst('bb', f, 400, [0.35, 1.0, -4.9], 0.6, '#fff3b0', 12));
      break; }
    case 'grow': { // strong and brave
      add(lam(f, [0.2, 0, -5.2], { expr: 'grin', armL: A(f, [[483, ARM.hang], [496, ARM.cheer, back]]), armR: A(f, [[483, ARM.hang], [496, ARM.cheer, back]]), jump: hop(f, 487, 0.1) }));
      add(burst('gb', f, 492, [0.2, 1.9, -5.0], 1.4, '#fff3b0', 14));
      break; }
    case 'pets': { // the white rooster and the grey dog
      add(lam(f, [0.4, 0, -5.2], { expr: 'smile', armL: ARM.hang, armR: f >= 669 ? ARM.point : ARM.hang }));
      if (f >= 624) add(rooster(f, [-0.35, 0.33 + 0.25 * back(win(f, 624, 640)), -4.8], 0.62, crowAt(f, 640, 20)));
      if (f >= 666) add(dog(f, [1.15, 0.34, -4.8], 0.66 * back(win(f, 666, 680)), crowAt(f, 690, 16)));
      add(burst('pr', f, 628, [-0.35, 0.5, -4.7], 0.6, '#fff3b0', 12)); add(burst('pd', f, 670, [1.15, 0.5, -4.7], 0.6, '#fff3b0', 12));
      break; }
    case 'ines': { // courting Ines Kannoyan
      add(ines(f, [HX - 0.6, 0, HZ - 0.2], { expr: f < 770 ? 'smile' : 'smile_closed', facing: 1, armL: ARM.hang, armR: ARM.shield }));
      add(lam(f, [HX + 0.6, 0, HZ], { expr: 'grin', facing: -1, armL: ARM.chest, armR: ARM.reach }));
      add(heart('h1', f, 740, [HX, 2.1, HZ + 0.1], 0.3)); add(heart('h2', f, 770, [HX - 0.3, 2.2, HZ + 0.1], 0.24));
      break; }
    case 'crow': { // the rooster crows: the kubo collapses
      const c = crowAt(f, 812, 36);
      add(rooster(f, [KX + 0.2, 0.45, KZ + 1.4], 0.9, c));
      for (const a of [851, 858, 866]) add(puff('p' + a, f, a, [KUBO[0] - 0.4 + (a % 3) * 0.4, 0.8, KUBO[2] + 1.6], 2.0, 22));
      add(burst('cb', f, 814, [KX - 0.3, 0.75, KZ + 0.5], 0.8, '#fff3b0', 12));
      break; }
    case 'bark': { // the dog barks: the kubo stands up again
      const b = crowAt(f, 914, 30);
      add(dog(f, [KX + 0.2, 0.48, KZ + 1.4], 0.95, b));
      add(burst('kb', f, 952, [KUBO[0], 2.2, KUBO[2] + 1.6], 2.6, '#fff3b0', 16));
      break; }
    case 'oo': { // Ines says yes
      add(ines(f, [HX - 0.6, 0, HZ - 0.2], { expr: 'smile_closed', facing: 1, armL: ARM.hang, armR: ARM.reach, jump: hop(f, 1006, 0.06) }));
      add(lam(f, [HX + 0.6, 0, HZ], { expr: 'laugh', facing: -1, armL: ARM.cheer, armR: ARM.cheer, jump: hop(f, 1010, 0.12) }));
      for (const a of [1003, 1013, 1023, 1033]) add(heart('h' + a, f, a, [HX + ((a / 10) % 3 - 1) * 0.4, 2.0, HZ + 0.1], 0.26));
      break; }
    case 'dive': { // the boat, then he dives for the rarang fish
      const jumpT = win(f, 1100, 1130);
      if (f < 1130) add(lam(f, [lerp(BOAT[0] - 1.0, BOAT[0] - 1.8, jumpT), 1.2 * Math.sin(Math.PI * jumpT) - 0.6 * jumpT * jumpT, BZ - 1.2 - 2.0 * jumpT], { expr: 'grin', facing: -1, armL: f < 1092 ? ARM.hang : ARM.up, armR: f < 1092 ? ARM.point : ARM.up }));
      add(puff('sp', f, 1130, [BOAT[0] - 1.8, 0.3, BZ - 3.2], 1.6, 18));
      break; }
    case 'warn': { // "kapag yumanig ang hagdan… patay na ako" — then the ladder close-up
      if (f < 1300) { add(lam(f, [HX + 0.4, 0, HZ], { expr: 'stern', facing: -1, armL: ARM.hang, armR: f >= 1236 ? ARM.point : ARM.hang })); add(ines(f, [HX - 0.7, 0, HZ - 0.2], { expr: f < 1283 ? 'neutral' : 'shock', facing: 1, armL: ARM.hang, armR: ARM.chest })); }
      else add(fx('lg', [HX - 2.0, 1.0, HZ - 1.2], 1.6, 'lg', (g) => glow(g, '255,200,140', 0.4), { order: 2 }));
      break; }
    case 'under': { add(rays(f, UX, UZ)); add(bubbles('b1', f, [UX + 0.5, 1.8, UZ + 0.4])); gulp(f, 1450, add); break; }
    case 'hagdan': { // the ladder shakes
      add(ines(f, [HX - 0.9, 0, HZ + 0.6], { expr: 'shock', facing: -1, armL: ARM.up, armR: ARM.shield }));
      add(burst('hb', f, 1500, [HX - 2.0, 0.8, HZ - 1.0], 1.2, '#ffffff', 10));
      break; }
    case 'cry': { // Ines cries; divers go down; they bring up the bones
      const up = f >= 1651;
      add(ines(f, [-0.6, 0, BZ + 0.2], { expr: 'pained', facing: 1, armL: ARM.chest, armR: up ? ARM.reach : ARM.hang }));
      for (const a of [1560, 1590, 1620]) add(tear('t' + a, f, a, [-0.72, 1.4, BZ + 0.2]));
      if (f >= 1590 && f < 1651) { const t = ss(win(f, 1590, 1640)); add(diver('d0', f, [lerp(0.8, 1.4, t), -1.6 * t, BZ - 1.2 - 2 * t], { expr: 'stern', armL: ARM.up, armR: ARM.up })); add(puff('dp', f, 1630, [1.4, 0.3, BZ - 3.2], 1.4, 18)); }
      if (up) { add(diver('d0', f, [1.2, 0, BZ - 0.4], { expr: 'pained', facing: -1, armL: ARM.hold, armR: ARM.hold })); add(bones([0.5, 0.32, BZ + 0.1], 0.75)); }
      break; }
    case 'sagot': { // "At dito ang sagot."
      add(ines(f, [-0.5, 0, BZ - 0.1], { expr: 'pained', facing: 1, armL: ARM.hang, armR: ARM.reach })); add(bones([0.35, 0.32, BZ + 0.1], 0.75));
      add(rooster(f, [-0.85, 0.36, BZ + 0.3], 0.62)); add(dog(f, [1.05, 0.38, BZ + 0.3], 0.68));
      add(fx('sg', [0.3, 0.7, BZ - 0.2], 1.6 * (0.4 + 0.6 * win(f, 1723, 1771)), 'sg', (g) => glow(g, '255,220,140', 0.7), { order: 2 }));
      break; }
    case 'tapis': { // the bones wrapped in her tapis
      const wrap = ss(win(f, 1790, 1830));
      add(ines(f, [-0.5, 0, BZ - 0.1], { expr: 'neutral', facing: 1, armL: ARM.hang, armR: ARM.reach }));
      if (wrap < 0.6) add(bones([0.35, 0.32, BZ + 0.1], 0.75, { opacity: 1 - wrap / 0.6 })); add(bundle([0.35, 0.32, BZ + 0.15], 0.9 * Math.max(0.05, wrap), 0.3 * wrap));
      add(rooster(f, [-0.85, 0.36, BZ + 0.3], 0.62)); add(dog(f, [1.05, 0.38, BZ + 0.3], 0.68));
      break; }
    case 'revive': { // the rooster crows, the dog barks — and Lam-ang rises
      const c = crowAt(f, 1864, 34), b = crowAt(f, 1912, 30), up = ss(win(f, 1956, 1990));
      add(ines(f, [-0.9, 0, BZ - 0.1], { expr: up > 0.1 ? 'shock' : 'pained', facing: 1, armL: up > 0.5 ? ARM.up : ARM.hang, armR: up > 0.5 ? ARM.up : ARM.chest }));
      add(rooster(f, [-0.95, 0.36 + 0.2 * c, BZ + 0.5], 0.66, c)); add(dog(f, [1.15, 0.38, BZ + 0.5], 0.72, b));
      if (up < 0.6) add(bundle([0.35, 0.32, BZ + 0.15], 0.9, 0.3 + 0.7 * win(f, 1862, 1956)));
      if (up > 0.02) add(lam(f, [0.35, -2.0 * (1 - up), BZ + 0.1], { expr: f < 2000 ? 'shock' : 'laugh', armL: ARM.cheer, armR: ARM.cheer }));
      add(fx('rv', [0.35, 1.2, BZ - 0.4], 3.6 * (0.3 + 0.7 * win(f, 1940, 1975)), 'rv', (g) => glow(g, '255,220,140', 0.9), { order: 2, opacity: f >= 1940 ? 1 : 0.4 }));
      add(burst('r1', f, 1866, [-1.6, 0.7, BZ + 0.2], 0.8, '#fff3b0', 12)); add(burst('r2', f, 1914, [1.6, 0.7, BZ + 0.2], 0.8, '#fff3b0', 12)); add(burst('r3', f, 1956, [0.35, 1.2, BZ + 0.2], 2.6, '#fff3b0', 16));
      add(sparks('rs', f, 1960, 2037, 0.35, 1.6, BZ, 1.0, 6));
      break; }
    case 'moral': { // don't underestimate your pets
      add(lam(f, [0.1, 0, BZ], { expr: 'smile', armL: ARM.hang, armR: ARM.reach })); add(ines(f, [-1.0, 0, BZ - 0.2], { expr: 'smile_closed', facing: 1, armL: ARM.hang, armR: ARM.hang }));
      add(rooster(f, [0.9, 0.36, BZ + 0.2], 0.62, crowAt(f, 2150, 20))); add(dog(f, [0.55, 0.38, BZ + 0.4], 0.66, crowAt(f, 2100, 16)));
      break; }
    case 'outro': {
      add(fx('sun', [8, 4, -60], 14, 'sn', (g) => drawSun(g, 0, 'happy', 1), { order: 1 }));
      add(lam(f, [0.2, 0, BZ], { expr: 'grin', armL: ARM.hang, armR: ARM.wave })); add(ines(f, [-0.8, 0, BZ - 0.2], { expr: 'smile_closed', facing: 1, armL: ARM.hang, armR: ARM.wave }));
      add(rooster(f, [1.1, 0.36, BZ + 0.2], 0.62)); add(dog(f, [-1.6, 0.38, BZ + 0.2], 0.66));
      break; }
    case 'thumb': {
      add(rays(9000, UX, UZ)); add(fish(9000, [UX - 0.75, 1.55, UZ - 0.6], 2.2, 1)); add(swim('lsw', OUT.lamang, 9000, [UX + 0.55, 1.5, UZ + 0.3], 1.2, 'shock'));
      add(bubbles('b1', 9000, [UX + 0.6, 1.8, UZ + 0.4]));
      break; }
  }
  return out;
};
// world animation: the sea is hidden under water; the kubo collapses (crow) and stands up again (bark); the house shakes (hagdan)
export const tick = (H, f) => {
  const S = shotAt(f), under = S.light === 'under' || S.light === 'deep';
  if (H.sea) H.sea.visible = !under;
  if (H.island) H.island.visible = false;
  if (H.kubo) { const c = S.id === 'crow' ? ss(win(f, 851, 870)) : S.id === 'bark' ? 1 - ss(win(f, 952, 972)) : 0; H.kubo.scale.set(0.9, 0.9 * (1 - 0.82 * c), 0.9); H.kubo.rotation.z = 0.18 * c; }
  if (H.house) { const sh = S.id === 'hagdan' && f < 1530 ? 0.025 * Math.sin(f * 2.1) : 0; H.house.rotation.z = sh; H.house.position.x = HOUSE[0] + sh * 2; }
};
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  if (f < 12) iris = lerp(0.0, 1.25, easeOut(f / 12));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[45, 49, 0.6], [184, 190, 0.7], [257, 263, 0.6], [1449, 1453, 0.6], [1954, 1960, 0.8]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
