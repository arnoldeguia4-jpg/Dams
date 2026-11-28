// Story timeline for "Alamat ng Saging": Juana, Aging, the father's itak, and the plant whose fruit look like fingers (TOTAL 2255, user's voiceover).
import { ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, drawTag, drawPlant, drawItak, drawHeart, drawTear, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { YX, PATCH, RX } from './world.js';

export const TOTAL = 2255;
export const MUSIC_STOP = 1820;
const WIPES = [236], IRIS_OUT = [2226, 2252];
const PH = 3.6, PLANT = [PATCH[0], PH / 2 + 0.12, PATCH[2]], BUNCH = [PATCH[0], 1.8, PATCH[2]];
const WIN = [1.4, 0, -3.9], LOG = [RX + 0.2, 0, -1.9];

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 4) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const mcu = (x, y, z, d = 3.2) => [[x + 0.1, y + 0.25, z + d], [x, y, z]];
export const SHOTS = [
  { id: 'hook', a: 0, b: 235, light: 'golden', at: PATCH, span: 10, cam: [k(0, [BUNCH[0] + 0.1, BUNCH[1] - 0.1, BUNCH[2] + 2.9], [BUNCH[0] + 0.05, BUNCH[1] - 0.25, BUNCH[2]], 40), k(120, [BUNCH[0] + 0.1, BUNCH[1] - 0.12, BUNCH[2] + 2.5], [BUNCH[0] + 0.05, BUNCH[1] - 0.25, BUNCH[2]], 38), k(235, [BUNCH[0] + 0.1, BUNCH[1] - 0.15, BUNCH[2] + 2.2], [BUNCH[0] + 0.05, BUNCH[1] - 0.25, BUNCH[2]], 36)], dof: D(BUNCH, 3) },
  { id: 'juana', a: 236, b: 352, light: 'day', at: [1, 1, -3.5], span: 10, cam: [k(236, [1.3, 1.7, 0.6], [1.35, 1.3, -3.9], 44), k(352, [1.3, 1.65, -0.2], [1.35, 1.3, -3.9], 42)], dof: D([1.4, 1.2, -3.9], 3) },
  { id: 'ama', a: 353, b: 505, light: 'day', at: [0.5, 1, -3.5], span: 10, cam: [k(353, [0.75, 1.8, 1.8], [0.75, 1.15, -3.6], 46), k(505, [0.75, 1.75, 1.2], [0.75, 1.15, -3.6], 46)], kicks: [[356, 0.03]], dof: D([0.5, 1.1, -3.6], 2) },
  { id: 'aging', a: 506, b: 664, light: 'day', at: [YX - 1, 1, -3], span: 16, cam: [k(506, [YX + 0.5, 2.0, 3.4], [YX - 1.0, 1.2, -3.2], 46), k(664, [YX + 0.2, 1.9, 2.6], [YX - 1.3, 1.2, -3.2], 46)], dof: D([YX - 1, 1.2, -3], 2) },
  { id: 'river', a: 665, b: 790, light: 'golden', at: LOG, span: 12, cam: [k(665, [RX + 0.4, 1.4, 2.6], [RX + 0.2, 0.9, -1.9], 44), k(790, [RX + 0.35, 1.35, 1.8], [RX + 0.2, 0.9, -1.9], 42)], dof: D([RX + 0.2, 0.9, -1.9], 3) },
  { id: 'saw', a: 791, b: 932, light: 'golden', at: [RX - 2, 1, -1], span: 12, cam: [k(791, [RX - 2.6, 1.75, 2.2], [RX - 2.9, 1.25, -1.2], 42), k(874, [RX - 2.6, 1.7, 1.8], [RX - 2.9, 1.25, -1.2], 42), k(875, [RX - 2.75, 1.6, 0.9], [RX - 2.9, 1.35, -1.2], 40), k(932, [RX - 2.75, 1.6, 0.6], [RX - 2.9, 1.35, -1.2], 40)], kicks: [[876, 0.05]], dof: D([RX - 2.9, 1.3, -1.2], 3) },
  { id: 'chase', a: 933, b: 1034, light: 'golden', at: [RX + 4, 1, -1], span: 20, cam: [k(933, [RX - 1.05, 2.2, 5.5], [RX - 1.05, 1.1, -1.2], 48), k(1034, [RX + 8.45, 2.2, 5.5], [RX + 8.45, 1.1, -1.2], 48)], dof: N0 },
  { id: 'cut', a: 1035, b: 1151, light: 'golden', at: [RX + 8, 1, -1], span: 12, cam: [k(1035, [RX + 7.6, 1.6, 1.8], [RX + 7.6, 1.5, -1.2], 40), k(1077, [RX + 7.6, 1.6, 1.4], [RX + 7.6, 1.55, -1.2], 38), k(1078, [RX + 0.6, 1.55, 1.6], [RX + 0.5, 1.25, -1.9], 40), k(1151, [RX + 0.6, 1.5, 1.2], [RX + 0.5, 1.25, -1.9], 40)], kicks: [[1079, 0.07]], dof: N0 },
  { id: 'flee', a: 1152, b: 1249, light: 'golden', at: [RX + 10, 1, -1], span: 30, cam: [k(1152, [RX + 8, 2.0, 4.0], [RX + 11, 1.1, -3], 46), k(1249, [RX + 8, 2.0, 3.6], [RX + 12, 1.0, -4], 46)], dof: N0 },
  { id: 'bury', a: 1250, b: 1409, light: 'golden', at: PATCH, span: 10, cam: [k(1250, [PATCH[0] - 0.6, 1.5, PATCH[2] + 3.0], [PATCH[0] - 0.5, 0.8, PATCH[2]], 44), k(1409, [PATCH[0] - 0.55, 1.45, PATCH[2] + 2.4], [PATCH[0] - 0.5, 0.8, PATCH[2]], 42)], dof: D([PATCH[0] - 0.5, 0.8, PATCH[2]], 3) },
  { id: 'grow', a: 1410, b: 1667, light: 'day', at: PATCH, span: 12, cam: [k(1410, [PATCH[0] - 0.4, 2.0, PATCH[2] + 6.0], [PATCH[0] - 0.3, 1.6, PATCH[2]], 44), k(1578, [PATCH[0] - 0.3, 2.0, PATCH[2] + 5.0], [PATCH[0] - 0.2, 1.8, PATCH[2]], 44), k(1579, [BUNCH[0] + 0.1, BUNCH[1] - 0.1, BUNCH[2] + 2.9], [BUNCH[0], BUNCH[1] - 0.25, BUNCH[2]], 40), k(1667, [BUNCH[0] + 0.1, BUNCH[1] - 0.12, BUNCH[2] + 2.5], [BUNCH[0], BUNCH[1] - 0.25, BUNCH[2]], 40)], kicks: [[1617, 0.03]], dof: D([PATCH[0], 1.5, PATCH[2]], 2) },
  { id: 'name', a: 1668, b: 1819, light: 'golden', at: PATCH, span: 12, cam: [k(1668, [PATCH[0] - 0.5, 2.0, PATCH[2] + 5.2], [PATCH[0] - 0.5, 1.5, PATCH[2]], 46), k(1819, [PATCH[0] - 0.45, 1.9, PATCH[2] + 4.5], [PATCH[0] - 0.45, 1.5, PATCH[2]], 46)], dof: D([PATCH[0] - 0.5, 1.4, PATCH[2]], 2) },
  { id: 'twist', a: 1820, b: 2110, light: 'golden', at: PATCH, span: 10, cam: [k(1820, [BUNCH[0] - 0.2, BUNCH[1] + 0.1, BUNCH[2] + 3.4], [BUNCH[0] - 0.3, BUNCH[1] - 0.1, BUNCH[2]], 42), k(2110, [BUNCH[0] - 0.15, BUNCH[1] - 0.1, BUNCH[2] + 2.4], [BUNCH[0] - 0.2, BUNCH[1] - 0.2, BUNCH[2]], 36, { roll: 3 })], dof: D(BUNCH, 4) },
  { id: 'closer', a: 2111, b: TOTAL - 1, light: 'golden', at: PATCH, span: 12, cam: [k(2111, [PATCH[0] - 0.5, 2.2, PATCH[2] + 6.8], [PATCH[0] - 0.5, 2.0, PATCH[2]], 48), k(TOTAL, [PATCH[0] - 0.5, 2.15, PATCH[2] + 6.2], [PATCH[0] - 0.5, 2.0, PATCH[2]], 48)], dof: N0 },
  { id: 'thumb', a: 9000, b: 9000, light: 'golden', at: PATCH, span: 10, cam: [k(9000, [PATCH[0] - 0.35, 1.7, PATCH[2] + 4.4], [PATCH[0] - 0.3, 1.65, PATCH[2]], 42)], dof: N0 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 1];

// ---------------- helpers ----------------
const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, head: o.head, flipX: o.flipX };
  const key = JSON.stringify([s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.tilt, s.headTilt, s.facing, s.look, s.flipX, who.id]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1], pos[2]], h: o.h ?? 2.0, key, draw: (g) => drawChar(g, s), blob: o.blob, opacity: o.opacity, soft: o.opacity != null ? true : undefined };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity, roll: o.roll });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04) + col, (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }, { order: 7 }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }, { order: 8 }); };
const pop = (f, a, b) => (f < a || f > b ? 0 : back(win(f, a, a + 7)) * (1 - ss(win(f, b - 6, b))));
const label = (id, f, a, b, pos, txt, h = 0.34, col = '#ffffff') => { const s = pop(f, a, b); if (s <= 0.02) return null; return fx(id, pos, h * s, 'l' + txt + col, (g) => drawText(g, txt, { col }), { order: 9, res: [1024, 384] }); };
const tag = (id, f, a, b, pos, txt, h = 0.3) => { const s = pop(f, a, b); if (s <= 0.02) return null; return fx(id, pos, h * s, 'tg' + txt, (g) => drawTag(g, txt), { order: 9, res: [1024, 384] }); };
const plant = (f, t = 1, fruit = 1, curl = 0.5, ripe = 1) => fx('plant', PLANT, PH, 'pl' + q(t, 0.04) + q(fruit, 0.05) + q(curl, 0.05) + ripe, (g) => drawPlant(g, t, fruit, curl, ripe), { res: [512, 1024], unlit: false, order: 4 });
const heart = (id, f, a, pos, h = 0.25) => { if (f < a || f > a + 40) return null; const t = (f - a) / 40; return fx(id, [pos[0], pos[1] + 0.4 * t, pos[2]], h * back(win(f, a, a + 6)), 'ht', (g) => drawHeart(g), { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };
const juana = (f, pos, o = {}) => ch('juana', OUT.juana, f, pos, { h: 1.95, ...o });
const aging = (f, pos, o = {}) => ch('aging', OUT.aging, f, pos, { h: 2.05, ...o });
const ama = (f, pos, o = {}) => ch('ama', OUT.ama, f, pos, { h: 2.1, ...o });
const itak = (pos, roll = 0, h = 0.7) => fx('itak', pos, h, 'itak', drawItak, { unlit: false, order: 6, roll });
const tears = (f, pos) => fx('tear', [pos[0], pos[1] - 0.1 * ((f % 20) / 20), pos[2]], 0.35, 'tr', drawTear, { order: 7 });

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  switch (S.id) {
    case 'hook': {
      add(plant(f, 1, 1, f >= 121 ? 0.5 + 0.35 * ss(win(f, 121, 200)) : 0.5, 1));
      add(label('h1', f, 2, 72, [BUNCH[0], BUNCH[1] - 0.5, BUNCH[2] + 0.3], 'BAKIT BALUKTOT', 0.26, '#ffffff'));
      add(label('h2', f, 8, 72, [BUNCH[0], BUNCH[1] - 0.74, BUNCH[2] + 0.3], 'ANG SAGING?', 0.32, '#ffe066'));
      add(label('h3', f, 125, 235, [BUNCH[0], BUNCH[1] - 0.6, BUNCH[2] + 0.3], 'AYAW BUMITAW…', 0.22, '#ffffff'));
      break; }
    case 'juana': {
      add(juana(f, WIN, { expr: 'nervous', armL: ARM.hang, armR: ARM.hang }));
      add(tag('tj', f, 295, 352, [WIN[0], 2.25, WIN[2] + 0.1], 'JUANA', 0.3));
      break; }
    case 'ama': {
      const tw = f >= 415;
      add(juana(f, [WIN[0], 0, WIN[2]], { expr: tw ? 'pained' : 'nervous', armL: ARM.hang, armR: ARM.hang, facing: -1 }));
      add(ama(f, [0.05, 0, -3.3], { expr: 'stern', armL: ARM.hip, armR: ARM.hip, facing: 1 }));
      add(label('bl', f, 360, 414, [0.05, 2.45, -3.3], 'BAWAL LUMABAS!', 0.3, '#ff8a7a'));
      add(label('wk', f, 418, 505, [WIN[0], 2.2, WIN[2]], 'WALANG KAKILALA', 0.24, '#ffffff'));
      break; }
    case 'aging': {
      const x = lerp(YX + 3.0, YX - 0.6, ss(win(f, 506, 560)));
      add(aging(f, [x, 0, -3.0], { expr: 'grin', mode: f < 560 ? 'stroll' : 'stand', phase: (f * 0.035) % 1, armL: ARM.hang, armR: f >= 560 ? ARM.wave : ARM.hang, facing: f < 560 ? -1 : 0 }));
      add(juana(f, [YX - 2.6, 0, -3.6], { expr: f >= 560 ? 'smile_closed' : 'shock', armL: ARM.hang, armR: ARM.hang, facing: 1 }));
      add(tag('ta', f, 522, 600, [x, 2.4, -3.0], 'AGING', 0.32));
      add(label('mm', f, 575, 664, [YX - 1.3, 2.75, -3.2], 'MABAIT • MASIPAG', 0.4, '#ffe066'));
      if (f >= 600) add(heart('hh', f, 600, [YX - 2.6, 2.1, -3.6]));
      break; }
    case 'river': {
      add(juana(f, [LOG[0] - 0.4, 0, LOG[2] + 0.2], { mode: 'sit', expr: 'smile_closed', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      add(aging(f, [LOG[0] + 0.55, 0, LOG[2] + 0.2], { mode: 'sit', expr: 'grin', armL: ARM.reach, armR: ARM.hang, facing: -1, flipX: false }));
      for (const at of [700, 728, 756]) add(heart('h' + at, f, at, [LOG[0] + 0.08, 1.4, LOG[2] + 0.3], 0.22));
      add(label('ah', f, 700, 790, [LOG[0] + 0.08, 1.9, LOG[2] + 0.2], 'ARAW-ARAW', 0.22, '#ffffff'));
      break; }
    case 'saw': {
      const mad = f >= 875;
      add(ama(f, [RX - 2.9, 0, -1.2], { expr: mad ? 'stern' : 'shock', armL: mad ? ARM.hip : ARM.shield, armR: mad ? ARM.hip : ARM.hang }));
      if (!mad) { add(juana(f, [LOG[0] - 0.4, 0, LOG[2] + 0.2], { mode: 'sit', expr: 'smile_closed', armL: ARM.hang, armR: ARM.reach, facing: 1 })); add(aging(f, [LOG[0] + 0.55, 0, LOG[2] + 0.2], { mode: 'sit', expr: 'grin', armL: ARM.reach, armR: ARM.hang, facing: -1 })); }
      add(label('hy', f, 795, 874, [RX - 2.9, 2.5, -1.2], '?!', 0.4, '#ffe066'));
      if (mad) { add(label('gr', f, 877, 932, [RX - 2.9, 2.25, -1.1], 'GRRR!', 0.32, '#ff6a5a')); add(puff('st', f, 880, [RX - 2.75, 2.1, -1.1], 0.6, 20)); }
      break; }
    case 'chase': {
      const t = (f - 933) / 101, xa = lerp(RX - 0.5, RX + 9, t), xb = xa - 1.15 - 0.2 * Math.sin(f * 0.2);
      add(aging(f, [xa, 0, -1.0], { expr: 'shock', mode: 'stroll', phase: (f * 0.06) % 1, armL: ARM.up, armR: ARM.up, facing: 1 }));
      add(ama(f, [xb, 0, -1.3], { expr: 'stern', mode: 'stroll', phase: (f * 0.06 + 0.3) % 1, armL: ARM.hang, armR: ARM.up, facing: 1 }));
      add(itak([xb + 0.4, 1.85, -1.29], -0.3));
      if (f >= 975) add(label('it', f, 978, 1034, [xb + 0.5, 2.6, -1.3], 'ITAK!', 0.45, '#ff8a7a'));
      break; }
    case 'cut': {
      if (f < 1078) { add(ama(f, [RX + 7.6, 0, -1.2], { expr: 'stern', armL: ARM.hang, armR: ARM.up })); add(itak([RX + 8.0, 1.85, -1.19], -0.9 + 0.3 * ss(win(f, 1060, 1077)))); add(label('ig', f, 1040, 1077, [RX + 7.6, 2.55, -1.2], 'SA ISANG IGLAP…', 0.2, '#ffffff')); }
      else { add(juana(f, [RX + 0.5, 0, -1.9], { expr: 'shock', armL: ARM.shield, armR: ARM.shield }));
        add(label('sw', f, 1080, 1151, [RX + 0.5, 2.15, -1.8], 'SWOOSH!', 0.4, '#ffffff')); }
      break; }
    case 'flee': {
      const x = lerp(RX + 9, RX + 15, (f - 1152) / 97);
      if (f < 1225) add(aging(f, [x, 0, lerp(-1.5, -5, (f - 1152) / 97)], { expr: 'pained', mode: 'stroll', phase: (f * 0.06) % 1, armL: ARM.shield, armR: ARM.hang, facing: 1 }));
      add(label('tk', f, 1154, 1189, [RX + 11, 2.6, -3], 'TUMAKAS…', 0.7, '#ffffff'));
      add(label('hb', f, 1192, 1249, [RX + 11.5, 2.4, -3.5], 'HINDI NA BUMALIK.', 0.6, '#cfe8ff'));
      break; }
    case 'bury': {
      add(juana(f, [PATCH[0] - 0.75, 0, PATCH[2] + 0.4], { mode: 'sit', expr: 'pained', armL: ARM.hang, armR: f >= 1322 ? ARM.reach : ARM.hang, facing: 1 }));
      add(tears(f, [PATCH[0] - 0.75, 1.15, PATCH[2] + 0.45]));
      if (f >= 1330) add(puff('dg', f, 1330, [PATCH[0], 0.25, PATCH[2] + 0.2], 0.7, 18));
      add(label('pl', f, 1340, 1409, [PATCH[0] - 0.4, 1.65, PATCH[2] + 0.3], 'PAALAM, AGING…', 0.2, '#ffffff'));
      break; }
    case 'grow': {
      const t = ss(win(f, 1468, 1540)), fr = ss(win(f, 1579, 1610));
      if (t > 0.02) add(plant(f, t, fr, 0.4, 0));
      add(puff('gp', f, 1468, [PATCH[0], 0.3, PATCH[2] + 0.1], 0.9, 18));
      if (f < 1579) add(juana(f, [PATCH[0] - 1.3, 0, PATCH[2] + 0.5], { expr: t > 0.5 ? 'shock' : 'pained', armL: ARM.hang, armR: t > 0.5 ? ARM.point : ARM.hang, facing: 1 }));
      add(label('ia', f, 1414, 1466, [PATCH[0] - 0.3, 2.6, PATCH[2]], 'ILANG ARAW…', 0.36, '#ffffff'));
      add(label('dl', f, 1528, 1578, [PATCH[0] - 0.2, 3.9, PATCH[2]], 'MALALAPAD NA DAHON', 0.34, '#ffffff'));
      add(label('dr', f, 1618, 1667, [BUNCH[0], BUNCH[1] - 0.62, BUNCH[2] + 0.3], 'DALIRI?!', 0.3, '#ffe066'));
      add(burst('fb', f, 1616, [BUNCH[0], BUNCH[1] - 0.1, BUNCH[2] - 0.05], 1.2, '#fff3b0'));
      break; }
    case 'name': {
      add(plant(f, 1, 1, 0.45, ss(win(f, 1668, 1700))));
      add(juana(f, [PATCH[0] - 1.25, 0, PATCH[2] + 0.5], { expr: 'relief', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      add(tag('n1', f, 1672, 1733, [PATCH[0] - 0.5, 3.9, PATCH[2]], 'AGING', 0.4));
      add(puff('np', f, 1734, [PATCH[0] - 0.5, 3.9, PATCH[2] + 0.1], 0.9, 12));
      add(tag('n2', f, 1738, 1819, [PATCH[0] - 0.5, 3.9, PATCH[2]], 'SAGING', 0.46));
      break; }
    case 'twist': {
      const curl = 0.5 + 0.4 * ss(win(f, 1995, 2060));
      add(plant(f, 1, 1, curl, 1));
      add(label('bk', f, 1884, 1990, [BUNCH[0] - 0.3, BUNCH[1] + 0.62, BUNCH[2] + 0.2], 'BALUKTOT…', 0.24, '#ffe066'));
      if (f >= 1991) { add(fx('jh', [BUNCH[0] - 0.42, BUNCH[1] - 0.3, BUNCH[2] + 0.35], 0.45, 'jh', (g) => { g.fillStyle = '#c99067'; g.strokeStyle = '#1e1a24'; g.lineWidth = 14; g.beginPath(); g.ellipse(300, 260, 150, 95, -0.3, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(30, 420); g.lineTo(190, 300); g.lineWidth = 60; g.strokeStyle = '#1e1a24'; g.stroke(); g.lineWidth = 44; g.strokeStyle = '#e88aa8'; g.stroke(); }, { unlit: false, order: 6 }));
        add(heart('th', f, 2050, [BUNCH[0] - 0.4, BUNCH[1] + 0.3, BUNCH[2] + 0.3], 0.22)); }
      add(label('hh', f, 2000, 2110, [BUNCH[0] - 0.3, BUNCH[1] + 0.62, BUNCH[2] + 0.2], 'HAWAK PA RIN…', 0.2, '#ffffff'));
      break; }
    case 'closer': {
      add(plant(f, 1, 1, 0.9, 1));
      add(juana(f, [PATCH[0] - 1.3, 0, PATCH[2] + 0.5], { expr: 'grin', armL: ARM.hang, armR: ARM.wave, facing: 1 }));
      add(label('c1', f, 2113, TOTAL, [PATCH[0] - 0.5, 4.3, PATCH[2] + 0.6], 'ANONG ALAMAT', 0.7, '#ffffff'));
      add(label('c2', f, 2118, TOTAL, [PATCH[0] - 0.5, 3.65, PATCH[2] + 0.6], "ANG GUSTO N'YO NEXT?", 0.6, '#ffe066'));
      add(label('c3', f, 2170, TOTAL, [PATCH[0] + 0.35, 0.55, PATCH[2] + 1.2], 'I-COMMENT! ↓', 0.42, '#ffffff'));
      break; }
    case 'thumb': {
      add(fx('tgw', [PATCH[0], 1.6, PATCH[2] - 0.4], 3.4, 'tgw', (g) => glow(g, '255,226,120', 0.85), { order: 2 }));
      add(plant(9000, 1, 1, 0.85, 1));
      add(juana(9000, [PATCH[0] - 0.85, 0, PATCH[2] + 0.7], { expr: 'shock', armL: ARM.shield, armR: ARM.point, facing: 1, noBlink: true }));
      break; }
  }
  return A;
};

export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  for (const w of WIPES) if (f >= w && f <= w + 12) wipe = lerp(-0.35, 1.3, ss((f - w) / 12));
  if (f < 26) iris = lerp(0.0, 1.25, easeOut(f / 26));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[1074, 1084, 0.85], [1464, 1472, 0.35], [1612, 1620, 0.4], [1734, 1740, 0.3]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: f >= IRIS_OUT[0] ? [0.5, 0.5] : [0.5, 0.5] };
};
