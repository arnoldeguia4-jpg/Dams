// Story timeline for "Ang Pulong Bato" (the user's own coastal kuwento): Pulong, Maryam, her father, the island spirits, the gold, the storm (TOTAL 2606).
import { ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, VIL, ARM, drawChar, drawText, drawTag, drawHeart, drawSapling, drawSpirit, drawGold, drawWave, drawBolt, drawCloud, drawRain, drawFish, drawBubble, drawX, drawSpray, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { IS, LEDGE, HOUSE, BOAT } from './world.js';

export const TOTAL = 2606;
export const MUSIC_STOP = 2171;
const WIPES = [1137, 2002], IRIS_OUT = [2574, 2604];
const SZ = -11.8;                                  // where people stand on the shore (sea behind them)
const LX = LEDGE[0], LZ = LEDGE[2];                // Pulong's spot on the island ledge
const HX = HOUSE[0], HZ = HOUSE[2] + 2.7;          // in front of the father's house

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 4) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
export const SHOTS = [
  { id: 'open', a: 0, b: 168, light: 'golden', at: [0, 1, -30], span: 60, cam: [k(0, [0, 12, 6], [0, 6, -62], 50), k(168, [0, 5.5, -4], [0, 7, -62], 46, { ease: ss })], dof: N0 },
  { id: 'spirits', a: 169, b: 300, light: 'golden', l2: 'night', lt: 0.6, at: [0, 4, -58], span: 30, cam: [k(169, [3, 4, -22], [0, 8.5, -58], 46), k(300, [2, 4.5, -25], [0, 8.5, -58], 46)], dof: N0 },
  { id: 'good', a: 301, b: 418, light: 'day', at: [0, 1, SZ], span: 12, cam: [k(301, [0.2, 1.7, SZ + 5.8], [0, 1.6, SZ], 44), k(418, [0.2, 1.6, SZ + 5.2], [0, 1.6, SZ], 44)], dof: D([0, 1.1, SZ], 3) },
  { id: 'bad', a: 419, b: 534, light: 'golden', l2: 'storm', lt: 0.0, at: [0, 1, SZ], span: 12, cam: [k(419, [0.1, 1.7, SZ + 5.8], [0, 1.7, SZ], 44), k(534, [0.1, 1.7, SZ + 5.2], [0, 1.7, SZ], 44)], kicks: [[481, 0.04]], dof: D([0, 1.1, SZ], 3) },
  { id: 'pulong', a: 535, b: 680, light: 'day', at: [BOAT[0], 1, BOAT[2]], span: 12, cam: [k(535, [BOAT[0] - 0.4, 1.8, BOAT[2] + 6.0], [BOAT[0] - 0.6, 1.1, BOAT[2] + 0.8], 44), k(680, [BOAT[0] - 0.7, 1.65, BOAT[2] + 4.6], [BOAT[0] - 0.8, 1.2, BOAT[2] + 1.4], 44, { ease: ss })], dof: D([BOAT[0] - 0.9, 1.2, BOAT[2] + 1.6], 3) },
  { id: 'sunset', a: 681, b: 876, light: 'golden', at: [0, 1, SZ], span: 12, cam: [k(681, [0, 1.7, SZ + 6.2], [0, 1.6, SZ], 44), k(876, [0, 1.6, SZ + 5.4], [0, 1.6, SZ], 44)], dof: D([0, 1.2, SZ], 2) },
  { id: 'love', a: 877, b: 947, light: 'golden', at: [0, 1, SZ], span: 12, cam: [k(877, [0, 1.7, SZ + 5.0], [0, 1.75, SZ], 42), k(947, [0, 1.7, SZ + 4.5], [0, 1.8, SZ], 42)], dof: D([0, 1.4, SZ], 3) },
  { id: 'gossip', a: 948, b: 1007, light: 'day', at: [3, 1, -6], span: 12, cam: [k(948, [2.6, 1.7, -12.0], [2.6, 1.6, -6], 44), k(1007, [2.6, 1.65, -11.4], [2.6, 1.6, -6], 44)], dof: D([2.6, 1.3, -6], 2) },
  { id: 'ama', a: 1008, b: 1080, light: 'day', at: [HX, 1, HZ], span: 12, cam: [k(1008, [HX + 0.6, 1.8, HZ + 5.6], [HX + 0.5, 1.7, HZ - 1], 44), k(1080, [HX + 0.5, 1.7, HZ + 5.0], [HX + 0.5, 1.7, HZ - 1], 44)], dof: D([HX, 1.4, HZ], 2) },
  { id: 'bawal', a: 1081, b: 1136, light: 'day', at: [HX, 1, HZ], span: 12, cam: [k(1081, [HX + 0.2, 1.75, HZ + 4.8], [HX + 0.2, 1.75, HZ - 1], 42), k(1136, [HX + 0.2, 1.75, HZ + 4.4], [HX + 0.2, 1.75, HZ - 1], 42)], kicks: [[1083, 0.05]], dof: D([HX, 1.5, HZ], 2) },
  { id: 'night', a: 1137, b: 1310, light: 'night', at: [LX, 1, LZ], span: 14, cam: [k(1137, [LX + 1.4, 2.6, LZ + 6.5], [LX, 3.0, LZ - 4], 46), k(1310, [LX + 0.5, 1.7, LZ + 4.6], [LX, 1.8, LZ - 2], 44, { ease: ss })], dof: D([LX, 1.2, LZ], 2) },
  { id: 'pray', a: 1311, b: 1421, light: 'night', at: [LX, 1, LZ], span: 14, cam: [k(1311, [LX + 0.4, 1.7, LZ + 4.6], [LX, 1.8, LZ - 2], 44), k(1421, [LX + 0.3, 1.7, LZ + 4.0], [LX, 1.8, LZ - 2], 44)], dof: D([LX, 1.4, LZ], 3) },
  { id: 'wind', a: 1422, b: 1510, light: 'night', l2: 'storm', lt: 0.4, at: [LX, 1, LZ], span: 14, cam: [k(1422, [LX + 0.9, 1.8, LZ + 5.0], [LX, 1.8, LZ - 2], 46), k(1510, [LX + 0.9, 1.8, LZ + 4.6], [LX, 1.8, LZ - 2], 46)], kicks: [[1423, 0.05], [1458, 0.07], [1478, 0.05]], dof: N0 },
  { id: 'appear', a: 1511, b: 1588, light: 'night', at: [LX, 1, LZ], span: 14, cam: [k(1511, [LX + 0.5, 1.7, LZ + 5.6], [LX, 2.6, LZ - 3], 48), k(1588, [LX + 0.4, 1.7, LZ + 5.0], [LX, 2.6, LZ - 3], 48)], dof: N0 },
  { id: 'gold', a: 1589, b: 1722, light: 'night', at: [LX, 1, LZ], span: 14, cam: [k(1589, [LX + 0.2, 1.6, LZ + 4.4], [LX + 0.1, 1.6, LZ - 1], 44), k(1722, [LX + 0.2, 1.55, LZ + 3.8], [LX + 0.1, 1.5, LZ - 1], 42)], dof: D([LX, 1.2, LZ], 2) },
  { id: 'refuse', a: 1723, b: 1774, light: 'night', at: [LX, 1, LZ], span: 14, cam: [k(1723, [LX, 1.6, LZ + 4.2], [LX, 1.5, LZ - 1], 42), k(1774, [LX, 1.6, LZ + 3.9], [LX, 1.5, LZ - 1], 42)], kicks: [[1725, 0.04]], dof: D([LX - 0.4, 1.4, LZ], 3) },
  { id: 'storm', a: 1775, b: 1859, light: 'storm', at: [HX, 1, HZ], span: 20, cam: [k(1775, [HX + 3.5, 3.6, HZ + 9.5], [HX, 2.4, HZ - 3], 50), k(1859, [HX + 2.8, 3.0, HZ + 8.0], [HX, 2.4, HZ - 3], 48)], kicks: [[1812, 0.06]], dof: N0 },
  { id: 'help', a: 1860, b: 2001, light: 'storm', at: [HX, 1, HZ], span: 14, cam: [k(1860, [HX + 0.1, 1.9, HZ + 6.0], [HX, 1.8, HZ - 1.5], 46), k(2001, [HX + 0.1, 1.8, HZ + 5.4], [HX, 1.8, HZ - 1.5], 46)], kicks: [[1862, 0.04], [1930, 0.03]], dof: N0 },
  { id: 'dawn', a: 2002, b: 2070, light: 'dawn', at: [HX, 1, HZ], span: 12, cam: [k(2002, [HX + 0.1, 1.75, HZ + 5.0], [HX, 1.75, HZ - 1], 44), k(2070, [HX + 0.1, 1.75, HZ + 4.6], [HX, 1.75, HZ - 1], 44)], dof: D([HX, 1.4, HZ], 2) },
  { id: 'yaman', a: 2071, b: 2170, light: 'dawn', at: [HX, 1, HZ], span: 12, cam: [k(2071, [HX + 0.1, 1.85, HZ + 5.0], [HX, 1.85, HZ - 1], 44), k(2170, [HX + 0.1, 1.85, HZ + 4.6], [HX, 1.85, HZ - 1], 44)], dof: D([HX, 1.8, HZ], 2) },
  { id: 'twist', a: 2171, b: 2236, light: 'dawn', at: [HX, 1, HZ], span: 12, cam: [k(2171, [HX + 0.1, 1.8, HZ + 5.4], [HX + 0.1, 1.7, HZ], 44), k(2236, [HX + 0.1, 1.75, HZ + 4.2], [HX + 0.1, 1.7, HZ], 42, { roll: 2 })], dof: D([HX, 1.5, HZ], 3) },
  { id: 'ending', a: 2237, b: 2469, light: 'golden', at: [0, 1, SZ], span: 30, cam: [k(2237, [0, 2.2, SZ + 6.6], [0, 4.5, -62], 50), k(2469, [0, 1.8, SZ + 5.6], [0, 4.2, -62], 48, { ease: ss })], dof: N0 },
  { id: 'closer', a: 2470, b: TOTAL - 1, light: 'golden', l2: 'night', lt: 0.25, at: [0, 1, SZ], span: 30, cam: [k(2470, [0, 1.8, SZ + 5.6], [0, 4.2, -62], 48), k(TOTAL, [0, 1.75, SZ + 5.3], [0, 4.2, -62], 48)], dof: N0 },
  { id: 'thumb', a: 9000, b: 9000, light: 'night', at: [LX, 1, LZ], span: 14, cam: [k(9000, [LX + 0.1, 1.6, LZ + 4.2], [LX + 0.1, 1.7, LZ - 1], 46)], dof: N0 },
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
const pul = (f, pos, o = {}) => ch('pul', OUT.pulong, f, pos, { h: 2.0, ...o });
const mar = (f, pos, o = {}) => ch('mar', OUT.maryam, f, pos, { h: 1.85, ...o });
const ama = (f, pos, o = {}) => ch('ama', OUT.ama, f, pos, { h: 2.05, ...o });
const vil = (i, f, pos, o = {}) => ch('v' + i, OUT[VIL[i]], f, pos, { h: 1.9, ...o });
const spirit = (id, f, pos, h = 2.4, op = 1, calm = 1) => op <= 0.02 ? null : fx(id, [pos[0], pos[1] + 0.12 * Math.sin(f * 0.08 + pos[0]), pos[2]], h, 'sp' + q((f * 0.02) % 1, 0.1) + calm, (g) => drawSpirit(g, (f * 0.02) % 1, '150,240,220', calm), { order: 4, res: [512, 768], opacity: op });
const gold = (id, f, pos, h = 0.9, op = 1) => op <= 0.02 ? null : fx(id, pos, h, 'gd', (g) => drawGold(g, 1), { order: 6, opacity: op });
const heart = (id, f, a, pos, h = 0.35, rise = 0.8, n = 60) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.08 * Math.sin(t * 9), pos[1] + rise * t, pos[2]], h * back(Math.min(1, t * 5)), 'ht', (g) => drawHeart(g), { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };
const rain = (f, pos, h = 4, op = 0.55) => fx('rain', pos, h, 'rn' + (f % 6), (g) => drawRain(g, (f % 6) / 6, 220), { order: 10, opacity: op });
const sapl = (id, pos, h = 0.6, wilt = 0) => fx(id, pos, h, 'sa' + q(wilt, 0.05), (g) => drawSapling(g, wilt), { unlit: false, order: 6 });

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  switch (S.id) {
    case 'open': {
      add(fx('sunO', [10, 6, -120], 30, 'sunO', (g) => glow(g, '255,220,160', 0.9), { order: 1 }));
      add(label('mg', f, 6, 70, [0, 3.2, -16], 'MALIGAYA', 1.6, '#ffffff'));
      add(tag('pb', f, 72, 168, [0, 19.5, -56], 'PULONG BATO', 3.4));
      break; }
    case 'spirits': {
      const a = ss(win(f, 180, 230));
      add(spirit('s1', f, [-4.2, 6, -53], 3.6, a)); add(spirit('s2', f, [4.0, 8.5, -53], 3.2, ss(win(f, 195, 245)))); add(spirit('s3', f, [0.2, 16.8, -56], 3.0, ss(win(f, 210, 260))));
      add(label('ms', f, 210, 300, [2.2, 2.6, -36], 'MGA ESPIRITU', 1.7, '#bff8ec'));
      break; }
    case 'good': {
      const plant = ss(win(f, 315, 345));
      add(vil(1, f, [-0.6, 0, SZ], { expr: 'smile', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      add(sapl('sg', [0.1, 0.32 * plant + 0.02, SZ + 0.15], 0.65 * Math.max(0.05, plant)));
      add(vil(0, f, [0.75, 0, SZ - 0.3], { expr: f >= 366 ? 'grin' : 'smile', armL: ARM.hang, armR: f >= 366 ? ARM.carry : ARM.hang, facing: -1 }));
      if (f >= 366) add(fx('fish', [0.95, 2.25, SZ - 0.2], 0.7 * back(win(f, 366, 376)), 'fish', drawFish, { unlit: false, order: 6 }));
      add(burst('bg', f, 366, [0.9, 2.2, SZ], 1.2, '#fff3b0'));
      add(label('ka', f, 305, 362, [0, 3.2, SZ], 'ALAGAAN ANG KALIKASAN', 0.62, '#ffffff'));
      add(label('sa', f, 368, 418, [0, 3.2, SZ], 'SAGANA ANG ANI!', 0.62, '#ffe066'));
      break; }
    case 'bad': {
      const kickT = f >= 440, dark = ss(win(f, 470, 500));
      add(vil(2, f, [-0.5, 0, SZ], { expr: dark > 0.3 ? 'shock' : 'grin', armL: ARM.hang, armR: kickT ? ARM.point : ARM.hip, facing: 1 }));
      add(sapl('sb', [0.35, 0.32, SZ + 0.15], 0.65, ss(win(f, 440, 460))));
      add(puff('pb', f, 440, [0.35, 0.3, SZ + 0.2], 0.6, 16));
      if (dark > 0.02) add(fx('cl', [0, 3.2, SZ - 1.4], 2.6, 'cl', (g) => drawCloud(g, 1), { unlit: false, order: 4, opacity: dark }));
      if (f >= 481 && f < 492) add(fx('bo', [-0.3, 2.2, SZ - 0.8], 1.6, 'bo', drawBolt, { order: 5 }));
      add(label('sm', f, 422, 470, [0, 3.3, SZ], 'KAPAG SINIRA MO…', 0.6, '#ffffff'));
      add(label('ml', f, 482, 534, [0, 2.6, SZ + 0.3], 'MALAS!', 0.75, '#ff8a7a'));
      break; }
    case 'pulong': {
      const P0 = [BOAT[0] - 0.9, 0, BOAT[2] + 1.7];
      add(pul(f, P0, { expr: f >= 595 ? 'grin' : 'smile', armL: ARM.hang, armR: f >= 595 ? ARM.carry : ARM.wave, facing: -1 }));
      if (f >= 595) add(fx('fish', [P0[0] + 0.2, 1.98, P0[2] + 0.05], 0.45 * back(win(f, 595, 605)), 'fish', drawFish, { unlit: false, order: 6 }));
      add(tag('tp', f, 545, 598, [P0[0], 2.75, P0[2]], 'PULONG', 0.4));
      add(label('mm', f, 600, 680, [P0[0] + 0.1, 3.15, P0[2]], 'MABAIT AT MASIPAG', 0.4, '#ffe066'));
      break; }
    case 'sunset': {
      add(fx('sunS', [0, 3.5, -90], 26, 'sunS', (g) => glow(g, '255,200,140', 1), { order: 1 }));
      const walk = ss(win(f, 681, 730));
      add(pul(f, [lerp(-2.2, -0.65, walk), 0, SZ], { mode: walk < 1 ? 'stroll' : 'stand', phase: (f * 0.035) % 1, expr: 'smile', armL: ARM.hang, armR: ARM.hang, facing: 1 }));
      add(mar(f, [0.65, 0, SZ], { expr: 'smile', armL: ARM.hang, armR: f >= 766 ? ARM.reach : ARM.hang, facing: f >= 766 ? 1 : -1 }));
      if (f >= 766) add(sapl('sm1', [1.25, 0.3 * ss(win(f, 766, 790)) + 0.02, SZ + 0.2], 0.6 * Math.max(0.05, ss(win(f, 766, 790)))));
      add(tag('tm', f, 724, 876, [0.65, 2.55, SZ], 'MARYAM', 0.4));
      add(label('dp', f, 684, 720, [0, 3.3, SZ], 'DAPITHAPON', 0.55, '#ffe066'));
      add(label('tn', f, 780, 876, [0, 3.3, SZ], 'NAGTATANIM AT NAGLILINIS', 0.6, '#ffffff'));
      break; }
    case 'love': {
      add(fx('sunS', [0, 3.5, -90], 26, 'sunS', (g) => glow(g, '255,200,140', 1), { order: 1 }));
      add(pul(f, [-0.5, 0, SZ], { expr: 'smile', armL: ARM.hang, armR: ARM.hang, facing: 1 }));
      add(mar(f, [0.5, 0, SZ], { expr: 'smile', armL: ARM.hang, armR: ARM.hang, facing: -1 }));
      add(heart('h1', f, 885, [0, 2.2, SZ + 0.1], 0.4)); add(heart('h2', f, 900, [-0.25, 2.35, SZ + 0.1], 0.28)); add(heart('h3', f, 912, [0.28, 2.3, SZ + 0.1], 0.32));
      add(label('nm', f, 880, 947, [0, 3.45, SZ], 'NAGMAHALAN', 0.6, '#ff9ab8'));
      break; }
    case 'gossip': {
      const xs = [1.4, 2.2, 3.0, 3.8];
      xs.forEach((x, i) => add(vil(i, f, [x, 0, -6 + (i % 2) * 0.25], { expr: i % 2 ? 'grin' : 'nervous', armL: ARM.hang, armR: i === 1 ? ARM.point : ARM.hip, facing: i < 2 ? 1 : -1, still: true })));
      add(fx('bb1', [1.9, 2.4, -6.3], 0.55 * pop(f, 952, 1007), 'b1', (g) => drawBubble(g, 'PSST…'), { order: 8, res: [512, 384] }));
      add(fx('bb2', [3.3, 2.6, -6.3], 0.55 * pop(f, 962, 1007), 'b2', (g) => drawBubble(g, 'TALAGA?!'), { order: 8, res: [512, 384] }));
      add(label('ch', f, 970, 1007, [2.6, 3.25, -6.4], 'CHISMIS!', 0.7, '#ffe066'));
      break; }
    case 'ama': {
      add(ama(f, [HX, 0, HZ], { expr: f >= 1040 ? 'stern' : 'neutral', armL: ARM.hip, armR: ARM.hip }));
      add(vil(1, f, [HX + 1.1, 0, HZ + 0.2], { expr: 'nervous', armL: ARM.hang, armR: ARM.point, facing: -1, h: 1.8 }));
      add(fx('bb3', [HX + 1.2, 2.25, HZ + 0.1], 0.45 * pop(f, 1010, 1060), 'b1', (g) => drawBubble(g, 'PSST…'), { order: 8, res: [512, 384] }));
      add(tag('ta', f, 1022, 1080, [HX + 0.4, 2.65, HZ + 0.1], 'AMA NI MARYAM', 0.36));
      break; }
    case 'bawal': {
      add(ama(f, [HX - 0.3, 0, HZ], { expr: 'stern', armL: ARM.hang, armR: ARM.point, facing: 1 }));
      add(mar(f, [HX + 0.65, 0, HZ - 0.4], { expr: 'pained', armL: ARM.hang, armR: ARM.hang, facing: -1 }));
      add(label('bw', f, 1082, 1136, [HX + 0.2, 2.8, HZ + 0.2], 'BAWAL KAYONG MAGKITA!', 0.6, '#ff8a7a'));
      break; }
    case 'night': {
      add(fx('moon', [LX - 6, 13, LZ - 30], 7, 'moon', (g) => glow(g, '220,230,255', 1), { order: 1 }));
      const walk = ss(win(f, 1150, 1250));
      add(pul(f, [lerp(LX + 1.8, LX, walk), 0, LZ], { mode: walk < 1 ? 'stroll' : 'stand', phase: (f * 0.03) % 1, expr: 'pained', armL: ARM.hang, armR: ARM.hang, facing: -1 }));
      add(label('ig', f, 1140, 1200, [LX, 3.0, LZ - 1], 'ISANG GABI…', 0.7, '#ffffff'));
      add(label('mi', f, 1266, 1310, [LX, 2.6, LZ], 'MAG-ISA', 0.5, '#ffffff'));
      break; }
    case 'pray': {
      add(fx('moon', [LX - 6, 13, LZ - 30], 7, 'moon', (g) => glow(g, '220,230,255', 1), { order: 1 }));
      add(pul(f, [LX, 0, LZ], { expr: 'pained', armL: ARM.up, armR: ARM.up, headTilt: -4 }));
      const hg = ss(win(f, 1330, 1370)); if (hg > 0.02) add(fx('hg', [LX, 2.35, LZ - 0.4], 0.5 * hg, 'hgl', (g) => { glow(g, '255,150,180', 0.7); g.save(); g.translate(g.canvas.width * 0.2, g.canvas.width * 0.2); g.scale(0.6, 0.6); drawHeart(g); g.restore(); }, { order: 6 }));
      add(label('pr1', f, 1340, 1421, [LX, 3.15, LZ - 0.2], 'TOTOO ANG', 0.42, '#ffffff')); add(label('pr2', f, 1345, 1421, [LX, 2.78, LZ - 0.2], 'PAGMAMAHAL KO', 0.42, '#ff9ab8'));
      break; }
    case 'wind': {
      add(pul(f, [LX, 0, LZ], { expr: 'shock', armL: ARM.shield, armR: ARM.hang, tilt: -6 }));
      const w1 = win(f, 1452, 1480), w2 = win(f, 1470, 1500);
      if (f >= 1452) add(fx('wv1', [LX - 1.0, 0.9, LZ - 1.0], 2.4, 'wv' + q(w1, 0.1), (g) => drawWave(g, ss(w1)), { unlit: false, order: 3 }));
      if (f >= 1470) add(fx('wv2', [LX + 1.1, 0.8, LZ - 1.2], 2.2, 'wv' + q(w2, 0.1), (g) => drawWave(g, ss(w2)), { unlit: false, order: 3 }));
      for (const [a, x] of [[1478, -0.9], [1492, 1.0]]) { const t = (f - a) / 18; if (t >= 0 && t <= 1) add(fx('spr' + a, [LX + x, 1.0, LZ - 0.2], 1.4, 'spr' + q(t, 0.05), (g) => drawSpray(g, t), { order: 7 })); }
      add(fx('cld', [LX, 5.2, LZ - 4], 6, 'cld', (g) => drawCloud(g, 1), { unlit: false, order: 2, opacity: ss(win(f, 1422, 1450)) }));
      add(label('hu', f, 1424, 1456, [LX, 3.0, LZ - 0.5], 'HUMANGIN!', 0.6, '#ffffff'));
      add(label('ha', f, 1460, 1510, [LX, 3.0, LZ - 0.5], 'HUMAMPAS ANG ALON!', 0.6, '#bfe8ff'));
      break; }
    case 'appear': {
      add(pul(f, [LX, 0, LZ + 0.6], { expr: 'shock', armL: ARM.shield, armR: ARM.hang, facing: 0 }));
      add(spirit('s1', f, [LX - 1.5, 2.3, LZ - 2.4], 2.4, ss(win(f, 1518, 1545))));
      add(spirit('s2', f, [LX + 1.5, 2.6, LZ - 2.6], 2.2, ss(win(f, 1525, 1552))));
      add(spirit('s3', f, [LX, 3.6, LZ - 3.0], 2.6, ss(win(f, 1532, 1560))));
      add(burst('ba', f, 1518, [LX, 3.0, LZ - 2.6], 3.0, '#bff8ec'));
      add(label('ae', f, 1540, 1588, [LX, 5.1, LZ - 3], 'ANG MGA ESPIRITU!', 0.85, '#bff8ec'));
      break; }
    case 'gold': {
      add(pul(f, [LX - 0.55, 0, LZ], { expr: f >= 1644 ? 'nervous' : 'shock', armL: ARM.hang, armR: ARM.hang, facing: 1 }));
      add(spirit('s3', f, [LX + 0.65, 1.7, LZ - 0.9], 2.0, 1));
      const gA = ss(win(f, 1592, 1612));
      add(gold('gd', f, [LX + 0.45, 0.45, LZ + 0.3], 0.85 * Math.max(0.05, gA), gA));
      add(label('gi', f, 1600, 1642, [LX, 2.95, LZ + 0.2], 'GINTO!', 0.6, '#ffe066'));
      add(label('kp1', f, 1646, 1722, [LX, 2.85, LZ + 0.2], 'KAPALIT:', 0.36, '#ffffff')); add(label('kp2', f, 1650, 1722, [LX, 2.52, LZ + 0.2], 'KALIMUTAN SI MARYAM', 0.46, '#ff9ab8'));
      break; }
    case 'refuse': {
      add(pul(f, [LX - 0.55, 0, LZ], { expr: 'stern', armL: ARM.hang, armR: ARM.shield, facing: 1 }));
      const fade = 1 - ss(win(f, 1745, 1770));
      add(gold('gd', f, [LX + 0.45, 0.45, LZ + 0.3], 0.85, fade));
      if (f >= 1728) add(fx('xx', [LX + 0.45, 0.5, LZ + 0.35], 0.75 * back(win(f, 1728, 1736)), 'xx', drawX, { order: 8, opacity: fade }));
      add(label('hd', f, 1726, 1774, [LX, 2.6, LZ], 'HINDI!', 0.6, '#ffffff'));
      break; }
    case 'storm': {
      add(fx('cl1', [HX - 4, 9, HZ - 12], 10, 'cl', (g) => drawCloud(g, 1), { unlit: false, order: 2 })); add(fx('cl2', [HX + 5, 10, HZ - 14], 11, 'cl', (g) => drawCloud(g, 1), { unlit: false, order: 2 }));
      if (f >= 1812 && f < 1824) add(fx('bo', [HX + 1, 5, HZ - 8], 6, 'bo', drawBolt, { order: 3 }));
      add(rain(f, [HX + 1.2, 2.2, HZ + 0.5], 5, 0.5));
      add(label('kb', f, 1778, 1810, [HX + 0.9, 3.8, HZ + 2], 'KINABUKASAN…', 0.9, '#ffffff'));
      add(label('bg', f, 1814, 1859, [HX + 0.9, 3.8, HZ + 2], 'BAGYO!', 1.0, '#ff8a7a'));
      break; }
    case 'help': {
      add(pul(f, [HX + 0.5, 0, HZ - 0.3], { expr: 'stern', armL: ARM.up, armR: ARM.up, facing: -1 }));
      add(ama(f, [HX - 0.6, 0, HZ + 0.2], { expr: f >= 1928 ? 'shock' : 'nervous', armL: ARM.shield, armR: ARM.hang, facing: 1 }));
      add(rain(f, [HX, 1.9, HZ + 1.8], 4.5, 0.5));
      if (f >= 1940 && f < 1950) add(fx('bo', [HX + 2, 4, HZ - 6], 4, 'bo', drawBolt, { order: 3 }));
      add(label('ut', f, 1866, 1926, [HX, 3.15, HZ + 0.3], 'ANG UNANG TINULUNGAN…', 0.6, '#ffffff'));
      add(tag('bh', f, 1930, 2001, [HX, 3.15, HZ + 0.3], 'BAHAY NG AMA NI MARYAM', 0.5));
      break; }
    case 'dawn': case 'yaman': case 'twist': {
      const id = S.id, late = id !== 'dawn';
      add(ama(f, [HX - 0.7, 0, HZ], { expr: id === 'dawn' ? (f >= 2030 ? 'relief' : 'pained') : 'smile', armL: ARM.hang, armR: id === 'twist' ? ARM.reach : ARM.hang, facing: 1 }));
      add(pul(f, [HX + (id === 'twist' ? 0.15 : 0.5), 0, HZ], { expr: id === 'twist' ? 'grin' : 'smile', armL: ARM.hang, armR: ARM.hang, facing: -1 }));
      if (id === 'twist') add(mar(f, [HX + 0.95, 0, HZ - 0.25], { expr: 'grin', armL: ARM.hang, armR: ARM.hang, facing: -1, opacity: ss(win(f, 2171, 2185)) }));
      if (id === 'dawn') add(label('nt', f, 2006, 2070, [HX, 2.95, HZ], 'NAINTINDIHAN NG AMA', 0.55, '#ffffff'));
      if (id === 'yaman') {
        const gA = ss(win(f, 2074, 2090));
        add(gold('gd', f, [HX - 0.1, 2.45, HZ + 0.1], 0.6 * gA, gA));
        if (f >= 2121) add(fx('xx', [HX - 0.1, 2.45, HZ + 0.15], 0.55 * back(win(f, 2121, 2129)), 'xx', drawX, { order: 8 }));
        add(label('ty', f, 2074, 2118, [HX, 3.15, HZ], 'ANG TUNAY NA YAMAN…', 0.55, '#ffe066'));
        add(label('hg', f, 2122, 2170, [HX, 3.15, HZ], 'HINDI GINTO!', 0.55, '#ffffff'));
      }
      if (id === 'twist') {
        add(fx('tg', [HX + 0.1, 1.5, HZ - 1.0], 3.0, 'tgl', (g) => glow(g, '255,226,140', 0.8), { order: 2 }));
        add(burst('tb', f, 2197, [HX + 0.1, 2.9, HZ - 0.3], 0.9, '#fff3b0'));
        add(heart('h4', f, 2200, [HX + 0.55, 2.1, HZ + 0.1], 0.3, 0.6, 36));
        add(label('kd', f, 2173, 2196, [HX + 0.1, 2.95, HZ], 'KUNDI…', 0.55, '#ffffff'));
        add(label('kb', f, 2197, 2236, [HX + 0.1, 2.95, HZ], 'KABAITAN', 0.7, '#ffe066'));
      }
      break; }
    case 'ending': case 'closer': {
      add(fx('sunE', [-14, 6, -120], 30, 'sunE', (g) => glow(g, '255,200,140', 1), { order: 1 }));
      add(pul(f, [-0.45, 0, SZ], { expr: 'smile', armL: ARM.hang, armR: ARM.hang, facing: 1, h: 1.9 }));
      add(mar(f, [0.45, 0, SZ], { expr: 'smile', armL: ARM.hang, armR: ARM.hang, facing: -1, h: 1.75 }));
      const hg = ss(win(f, 2330, 2380));
      if (hg > 0.02) add(fx('ihg', [0, 17.5, -57], 9, 'ihg', (g) => glow(g, '255,170,200', 0.8), { order: 2, opacity: hg }));
      if (S.id === 'ending') {
        add(label('hn', f, 2240, 2320, [0, 3.2, SZ], 'HANGGANG NGAYON…', 0.62, '#ffffff'));
        add(tag('pb2', f, 2323, 2469, [0, 3.45, SZ], 'PULONG BATO', 0.5)); add(label('sy1', f, 2335, 2469, [0, 3.0, SZ], 'SIMBOLO NG', 0.4, '#ffffff')); add(label('sy2', f, 2340, 2469, [0, 2.65, SZ], 'TAPAT NA PAG-IBIG', 0.46, '#ff9ab8'));
      } else {
        add(label('c1', f, 2472, TOTAL, [0, 3.35, SZ], 'ANONG ALAMAT', 0.6, '#ffffff')); add(label('c2', f, 2478, TOTAL, [0, 2.85, SZ], "ANG GUSTO N'YO NEXT?", 0.55, '#ffe066'));
        add(label('c3', f, 2526, TOTAL, [0, 0.3, SZ + 0.6], 'I-COMMENT! ↓', 0.5, '#ffffff'));
      }
      break; }
    case 'thumb': {
      add(fx('moon', [LX - 3, 6, LZ - 12], 5, 'moon', (g) => glow(g, '220,230,255', 1), { order: 1 }));
      add(spirit('s3', 9000, [LX + 0.7, 2.4, LZ - 1.6], 2.4, 1));
      add(fx('tgw', [LX + 0.5, 0.7, LZ + 0.2], 1.6, 'tgw', (g) => glow(g, '255,220,110', 0.85), { order: 2 }));
      add(pul(9000, [LX - 0.45, 0, LZ], { expr: 'shock', armL: ARM.shield, armR: ARM.hang, facing: 1, noBlink: true }));
      add(gold('gd', 9000, [LX + 0.5, 0.75, LZ + 0.35], 0.9, 1));
      break; }
  }
  return A;
};

export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  for (const w of WIPES) if (f >= w && f <= w + 12) wipe = lerp(-0.35, 1.3, ss((f - w) / 12));
  if (f < 26) iris = lerp(0.0, 1.25, easeOut(f / 26));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[480, 486, 0.45], [1516, 1524, 0.6], [1773, 1779, 0.5], [1810, 1818, 0.7], [1938, 1944, 0.5], [2195, 2201, 0.4]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
