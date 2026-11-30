// Story timeline for "The Great Stink" (London, summer 1858): shots timed to the silence-aligned phrases of the user's voiceover (TOTAL 1946).
import { ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, drawCalendar, drawChalk, drawStink, drawFlies, drawSun, drawPlan, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { CX, TX, RIVER_Z } from './world.js';

export const TOTAL = 1946;
export const MUSIC_STOP = 1529;
const WIPES = [841, 1367], IRIS_OUT = [1918, 1944];
const BANK = [0, 0, -2.2];

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 4) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
export const SHOTS = [
  { id: 'hook', a: 0, b: 244, light: 'day', at: [0, 1, -2], span: 14, cam: [k(0, [0.2, 1.9, 2.8], [0.1, 1.6, -2.2], 42), k(244, [0.2, 1.85, 1.6], [0.1, 1.65, -2.2], 40)], kicks: [[152, 0.03]], dof: D([0.1, 1.6, -2.2], 3) },
  { id: 'summer', a: 245, b: 330, light: 'golden', at: [0, 1, -10], span: 30, cam: [k(245, [0, 3, 6], [0, 9, -30], 50), k(330, [0, 2.8, 5], [0, 10, -30], 50)], dof: N0 },
  { id: 'thames', a: 331, b: 542, light: 'golden', at: [0, 1, -10], span: 30, cam: [k(331, [3, 3.2, 1.5], [0, -0.4, RIVER_Z], 48), k(450, [2, 2.6, 0.5], [0, -0.4, RIVER_Z], 46), k(451, [-4.3, 2.3, 3.2], [-4.1, 1.2, -3], 48), k(542, [-4.3, 2.2, 2.6], [-4.1, 1.2, -3], 48)], dof: N0 },
  { id: 'cook', a: 543, b: 607, light: 'golden', at: [0, 1, -10], span: 30, cam: [k(543, [0, 1.8, -1], [0, 2.4, RIVER_Z], 48), k(607, [0, 1.7, -1.6], [0, 2.8, RIVER_Z], 48)], kicks: [[560, 0.02]], dof: N0 },
  { id: 'paper', a: 608, b: 707, light: 'day', at: [2, 1, 2], span: 12, cam: [k(608, [2.0, 2.0, 6.0], [2.6, 1.5, 2.4], 44), k(636, [2.0, 1.95, 5.6], [2.6, 1.5, 2.4], 44), k(637, [1.0, 1.85, 8.6], [3.2, 1.8, 2.6], 40), k(707, [1.15, 1.83, 8.2], [3.2, 1.8, 2.6], 40)], kicks: [[680, 0.03]], dof: D([3.2, 1.8, 2.6], 3) },
  { id: 'parl', a: 708, b: 840, light: 'golden', at: [0, 1, -20], span: 50, cam: [k(708, [-6, 2.6, 2.0], [2, 6, -40], 50), k(840, [-2, 2.6, 0.5], [8, 7, -40], 48)], dof: N0 },
  { id: 'chamber', a: 841, b: 912, light: 'day', at: [CX, 1, -2], span: 14, cam: [k(841, [CX, 2.6, 5.5], [CX, 1.4, -2.5], 48), k(912, [CX, 2.5, 4.6], [CX, 1.4, -2.5], 48)], dof: N0 },
  { id: 'curtain', a: 913, b: 973, light: 'day', at: [CX, 1, -4], span: 12, cam: [k(913, [CX - 1.6, 2.4, 2.4], [CX - 2.0, 3.0, -4.7], 46), k(973, [CX - 1.6, 2.4, 1.8], [CX - 2.0, 3.0, -4.7], 46)], dof: D([CX - 2.6, 3.6, -4.7], 2) },
  { id: 'hanky', a: 974, b: 1038, light: 'day', at: [CX, 1, -2], span: 12, cam: [k(974, [CX + 0.3, 1.95, 2.4], [CX + 0.1, 1.6, -1.8], 42), k(1038, [CX + 0.3, 1.9, 1.8], [CX + 0.1, 1.6, -1.8], 42)], dof: D([CX, 1.6, -1.8], 3) },
  { id: 'run', a: 1039, b: 1103, light: 'day', at: [CX, 1, -2], span: 14, cam: [k(1039, [CX - 0.5, 2.4, 5.0], [CX + 1.5, 1.3, -1.5], 48), k(1103, [CX + 0.5, 2.3, 4.6], [CX + 3.0, 1.3, -1.5], 48)], dof: N0 },
  { id: 'beg', a: 1104, b: 1264, light: 'day', at: [CX, 1, -2], span: 12, cam: [k(1104, [CX + 0.1, 1.9, 2.8], [CX + 0.1, 1.5, -1.8], 44), k(1264, [CX + 0.1, 1.85, 2.2], [CX + 0.1, 1.5, -1.8], 44)], kicks: [[1212, 0.03]], dof: D([CX, 1.5, -1.8], 2) },
  { id: 'days', a: 1265, b: 1366, light: 'day', at: [CX, 1, -2], span: 12, cam: [k(1265, [CX, 2.0, 2.2], [CX, 1.9, -3.0], 42), k(1366, [CX, 2.0, 1.7], [CX, 1.95, -3.0], 42)], kicks: [[1293, 0.04]], dof: D([CX, 1.9, -3.0], 3) },
  { id: 'tunnel', a: 1367, b: 1528, light: 'night', at: [TX, 1, -4], span: 12, cam: [k(1367, [TX + 0.4, 1.9, 4.0], [TX, 1.4, -8], 50), k(1528, [TX + 0.3, 1.8, 2.2], [TX, 1.4, -8], 50)], dof: N0 },
  { id: 'why', a: 1529, b: 1720, light: 'day', at: [CX, 1, -2], span: 12, cam: [k(1529, [CX, 2.0, 2.4], [CX, 1.95, -3.0], 42), k(1720, [CX, 2.0, 1.8], [CX, 1.95, -3.0], 40)], kicks: [[1640, 0.04], [1668, 0.03]], dof: D([CX, 1.95, -3.0], 3) },
  { id: 'wrong', a: 1721, b: 1832, light: 'day', at: [0, 1, -2], span: 14, cam: [k(1721, [0.4, 1.9, 2.8], [0.6, 1.6, -2.2], 42), k(1832, [0.4, 1.85, 2.2], [0.6, 1.6, -2.2], 42)], dof: D([0.6, 1.6, -2.2], 3) },
  { id: 'saved', a: 1833, b: TOTAL - 1, light: 'golden', at: [0, 1, -8], span: 30, cam: [k(1833, [0, 3.0, 4.0], [0, 0.5, RIVER_Z], 48), k(TOTAL, [0, 2.4, 1.0], [0, 0.2, RIVER_Z], 42, { roll: 3 })], dof: N0 },
  { id: 'thumb', a: 9000, b: 9000, light: 'golden', at: [0, 1, -2], span: 14, cam: [k(9000, [0.2, 1.75, 2.0], [0.1, 1.55, -2.2], 42)], dof: N0 },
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
const stink = (id, f, pos, h = 1.2, o = {}) => fx(id, pos, h, 'st' + q((f * 0.02) % 1, 0.1) + (o.col || ''), (g) => drawStink(g, (f * 0.02) % 1, o.col), { order: o.order ?? 6, opacity: o.op });
const flies = (id, f, pos, h = 0.8) => fx(id, pos, h, 'fl' + q((f * 0.05) % 1, 0.05), (g) => drawFlies(g, (f * 0.05) % 6.28), { order: 7 });
const NOSE = [24, 20, -16, -8]; // hand over nose
const mp = (id, who, f, pos, o = {}) => ch(id, OUT[who], f, pos, { h: 2.05, ...o });

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  switch (S.id) {
    case 'hook': case 'thumb': {
      const T = S.id === 'thumb', smell = T || f >= 151;
      add(mp('mp1', 'mp1', f, BANK, { expr: smell ? 'pained' : 'neutral', armL: ARM.hang, armR: smell ? NOSE : ARM.hang, noBlink: T }));
      add(stink('s1', f, [0.9, 1.2, -2.8], 1.8)); add(stink('s2', f + 20, [-0.8, 1.0, -3.0], 1.5));
      if (!T) { add(label('yr', f, 2, 47, [0.1, 2.55, -2.1], '1858', 0.36, '#ffe066')); add(label('ss', f, 152, 244, [0.1, 2.55, -2.1], 'THE SMELL!', 0.32, '#9be07a')); }
      break; }
    case 'summer': {
      add(fx('sun', [0, 12, -30], 8, 'sun', (g) => drawSun(g, 1), { order: 3 }));
      add(fx('heat', [0, 3, -14], 12, 'ht' + q((f * 0.02) % 1, 0.1), (g) => drawStink(g, (f * 0.02) % 1, '255,200,120'), { order: 4, opacity: 0.6 }));
      add(label('bk', f, 272, 330, [0, 4.5, -20], 'BAKING!', 2.0, '#ffb040'));
      break; }
    case 'thames': {
      if (f < 451) { add(stink('rs1', f, [-1.2, 0.6, RIVER_Z + 3], 2.4)); add(stink('rs2', f + 33, [1.6, 0.6, RIVER_Z + 2], 2.2)); add(flies('rf', f, [0.2, 0.6, RIVER_Z + 4], 2.0));
        add(label('tl', f, 368, 450, [0, 2.6, RIVER_Z + 4], 'ONE GIANT TOILET', 0.9, '#9be07a')); }
      else { for (let i = 0; i < 3; i++) add(ch('n' + i, OUT[['n1', 'n2', 'mp2'][i]], f, [-5.0 + i * 0.9, 0, -2.2 - (i % 2) * 0.4], { h: 2.0, expr: 'pained', armL: ARM.hang, armR: NOSE, still: true }));
        add(stink('ns', f, [-4.1, 0.8, -3.6], 2.0)); add(label('ml', f, 453, 542, [-4.1, 2.45, -2.2], 'MILLIONS!', 0.42, '#ffffff')); }
      break; }
    case 'cook': {
      const g2 = ss(win(f, 543, 590));
      add(fx('sun2', [0, 7.5, RIVER_Z - 10], 4, 'sun2', (g) => drawSun(g, 1), { order: 3 }));
      add(stink('cs1', f, [-1.0, 1.0 + g2, RIVER_Z + 1], 2.2 + 1.6 * g2)); add(stink('cs2', f + 15, [1.2, 1.0 + g2, RIVER_Z + 1.5], 2.0 + 1.6 * g2));
      add(label('ck', f, 560, 607, [0, 4.6, RIVER_Z + 1], 'COOKED!', 1.0, '#ffb040'));
      break; }
    case 'paper': {
      for (let i = 0; i < 2; i++) add(ch('n' + i, OUT[['n1', 'n2'][i]], f, [1.6 + i * 1.0, 0, 2.2 + i * 0.3], { h: 2.0, expr: 'pained', armL: ARM.hang, armR: NOSE, still: true }));
      add(stink('ps', f, [2.4, 1.0, 1.6], 1.8));
      add(burst('pb', f, 680, [3.2, 1.8, 2.7], 1.4, '#fff3b0'));
      break; }
    case 'parl': {
      add(stink('pp1', f, [-4, 2, RIVER_Z], 4)); add(stink('pp2', f + 30, [4, 2, RIVER_Z - 2], 4)); add(stink('pp3', f + 60, [10, 4, -30], 6));
      add(label('pl', f, 790, 840, [8, 17, -36], 'PARLIAMENT', 3.4, '#ffffff'));
      break; }
    case 'chamber': case 'curtain': case 'hanky': case 'run': {
      const run = S.id === 'run', hank = S.id === 'hanky' || run;
      const seats = [['mp1', -1.4, -1.6], ['mp2', 0.0, -1.8], ['mp3', 1.4, -1.6]];
      seats.forEach(([w, dx, dz], i) => { const x = run ? CX + dx + ss(win(f, 1045 + i * 8, 1095 + i * 8)) * 6 : CX + dx;
        add(mp(w, w, f, [x, 0, dz], { expr: 'pained', armL: ARM.hang, armR: hank ? NOSE : ARM.hang, mode: run ? 'stroll' : 'stand', phase: (f * 0.05 + i * 0.3) % 1, facing: run ? 1 : 0 })); });
      add(stink('cs', f, [CX, 2.4, -3.8], 2.6, { op: 0.8 }));
      if (S.id === 'curtain') { add(label('cl', f, 918, 973, [CX - 2.6, 5.0, -4.4], 'CHLORIDE OF LIME', 0.45, '#9be07a')); add(puff('cp', f, 920, [CX - 2.6, 4.0, -4.5], 1.5, 20)); }
      if (S.id === 'hanky') add(label('hk', f, 978, 1038, [CX, 2.6, -1.7], 'HANDKERCHIEFS!', 0.32, '#ffffff'));
      if (run) add(label('ru', f, 1045, 1103, [CX + 2.5, 2.7, -1.5], 'RUN!', 0.5, '#ff8a7a'));
      if (S.id === 'chamber') add(label('ty', f, 850, 912, [CX, 3.2, -2], 'TRIED EVERYTHING', 0.5, '#ffffff'));
      break; }
    case 'beg': {
      const no = f >= 1209;
      add(mp('baz', 'baz', f, [CX - 0.6, 0, -1.8], { expr: no ? 'nervous' : 'grin', armL: ARM.hang, armR: ARM.point, facing: 1 }));
      add(mp('mp1', 'mp1', f, [CX + 0.7, 0, -1.9], { expr: no ? 'stern' : 'neutral', armL: ARM.hip, armR: no ? ARM.shade : ARM.hip, facing: -1 }));
      add(fx('plan', [CX - 0.1, 1.35, -1.6], 0.55, 'plan', drawPlan, { order: 6, res: [1024, 640], unlit: false }));
      add(label('ys', f, 1104, 1208, [CX - 0.6, 2.55, -1.8], 'FOR YEARS…', 0.28, '#ffffff'));
      add(label('te', f, 1211, 1264, [CX + 0.7, 2.6, -1.9], 'TOO EXPENSIVE!', 0.3, '#ff8a7a'));
      break; }
    case 'days': {
      const flipT = ss(win(f, 1291, 1345));
      add(fx('cal', [CX, 1.95, -3.0], 1.0, 'cal' + Math.round(1 + 17 * flipT), (g) => drawCalendar(g, '1858', String(Math.round(1 + 17 * flipT)), 'DAYS'), { order: 6, res: [512, 640], unlit: false }));
      add(burst('db', f, 1345, [CX, 1.95, -2.9], 1.6, '#fff3b0'));
      add(label('pd', f, 1347, 1366, [CX, 2.75, -2.9], 'PASSED!', 0.3, '#7ae07a'));
      break; }
    case 'tunnel': {
      const x = lerp(-0.2, 0.3, (f - 1367) / 161);
      add(mp('baz', 'baz', f, [TX + x, 0.35, -2.5 - (f - 1367) * 0.01], { expr: 'grin', armL: ARM.hang, armR: ARM.point, mode: 'stroll', phase: (f * 0.035) % 1 }));
      add(label('jb', f, 1373, 1455, [TX, 2.6, -3.2], 'JOSEPH BAZALGETTE', 0.32, '#ffffff'));
      add(label('mi', f, 1458, 1528, [TX, 2.6, -3.2], '1,000+ MILES', 0.42, '#ffe066'));
      break; }
    case 'why': {
      const no = f >= 1639, yes = f >= 1667;
      add(fx('slate', [CX, 1.95, -3.0], 1.1, 'sl' + (yes ? 2 : 1), (g) => drawChalk(g, yes ? ['BAD AIR?', 'DIRTY WATER!'] : ['BAD AIR?', '']), { order: 6, res: [1024, 512], unlit: false }));
      if (no) add(label('x', f, 1640, 1720, [CX - 0.05, 2.15, -2.9], '✗', 0.5, '#ff5a5a'));
      if (yes) add(label('ok', f, 1668, 1720, [CX + 0.5, 1.6, -2.9], '✓', 0.4, '#7ae07a'));
      add(label('ch', f, 1580, 1638, [CX, 2.75, -2.9], 'CHOLERA', 0.3, '#9be07a'));
      break; }
    case 'wrong': {
      add(mp('baz', 'baz', f, [0.0, 0, -2.2], { expr: 'grin', armL: ARM.shrug, armR: ARM.shrug }));
      add(mp('mp1', 'mp1', f, [1.2, 0, -2.4], { expr: f >= 1766 ? 'relief_open' : 'nervous', armL: ARM.hang, armR: ARM.hang, facing: -1 }));
      add(label('rt', f, 1723, 1765, [0.6, 2.7, -2.2], 'RIGHT THING ✓', 0.32, '#7ae07a'));
      add(label('wr', f, 1768, 1832, [0.6, 2.7, -2.2], 'WRONG REASON ✗', 0.32, '#ff8a7a'));
      break; }
    case 'saved': {
      for (let i = 0; i < 3; i++) add(ch('n' + i, OUT[['n1', 'n2', 'mp2'][i]], f, [-1.2 + i * 1.2, 0, -2.0 - (i % 2) * 0.3], { h: 2.0, expr: 'grin', armL: ARM.cheer, armR: ARM.cheer, still: true }));
      add(burst('sb', f, 1835, [0, 1.5, RIVER_Z + 3], 4, '#fff3b0', 18));
      add(label('sl', f, 1838, TOTAL, [0, 3.2, -3], 'THOUSANDS SAVED', 0.6, '#ffe066'));
      break; }
  }
  return A;
};

export const worldAt = (f) => ({ clean: f >= 1833 && f < 9000 });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  for (const w of WIPES) if (f >= w && f <= w + 12) wipe = lerp(-0.35, 1.3, ss((f - w) / 12));
  if (f < 26) iris = lerp(0.0, 1.25, easeOut(f / 26));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[1829, 1839, 0.6], [1343, 1349, 0.35]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
