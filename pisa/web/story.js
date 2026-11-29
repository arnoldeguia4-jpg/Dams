// "Why Hasn't the Leaning Tower of Pisa Fallen?": shots, cameras, actors, fx, transitions, cinematic look.
import { camFromKeys, ss, easeOut, easeIn, back, spring, win, clamp, lerp, kick, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawShield } from './cast.js';

export const TOTAL = 1631;
export const FLASHES = [];
export const STING = 1426;
export const TRANSITIONS = [[105, 'zoom'], [172, 'whip'], [311, 'whip'], [398, 'dive'], [552, 'punch'], [618, 'whip'], [686, 'whip'], [716, 'whip'], [743, 'whip'],
  [784, 'zoom'], [881, 'whip'], [942, 'dive'], [1100, 'punch'], [1137, 'zoom'], [1205, 'whip'], [1267, 'whip'], [1366, 'zoom'], [1426, 'iris'], [1539, 'punch']];
const SX = 150, AX = -150, CX = 300, BX = 450, WX = 600;
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const SUN = { bloom: 0.6, rays: 0.8, sunUV: [0.82, 0.93], dust: 0.3, warm: 0.5 };
const DAY = { bloom: 0.5, rays: 0.6, sunUV: [0.85, 0.95], dust: 0.2, warm: 0.35 };
const IN = { bloom: 0.6, dust: 0.8, warm: 0.35 };
const CUT = { bloom: 0.5, dust: 0.5, warm: 0.2 };
const DUSK = { bloom: 0.7, rays: 0.5, sunUV: [0.2, 0.9], dust: 0.3, warm: 0.2 };
const noDof = () => ({ c: 0 });

export const SHOTS = [
  { id: 'hook', a: 0, b: 104, light: 'golden', at: [0, 4, 0], span: 24, fx: SUN,
    cam: [C(0, [-7, 0.8, 19], [0.8, 8.2, 0], 50, { roll: -3 }), C(104, [3.5, 1.0, 18], [1.0, 8.6, 0], 50, { roll: 1 })], dof: noDof },
  { id: 'war', a: 105, b: 171, light: 'golden', at: [0, 2, 3], span: 24, fx: SUN,
    cam: [C(105, [0.5, 1.6, 12.5], [0.5, 4.2, 0], 50), C(171, [0.3, 1.5, 10.5], [0.4, 4.0, 0], 50, { roll: -2 })], kicks: [[130, 0.04]], dof: noDof },
  { id: 'year', a: 172, b: 310, light: 'day', at: [SX, 2, 1], span: 18, fx: DAY,
    cam: [C(172, [SX, 9, 15], [SX, 1.6, 0], 50), C(310, [SX + 0.4, 3.2, 10.5], [SX + 0.2, 2.0, 0.5], 48)], dof: noDof },
  { id: 'marble', a: 311, b: 397, light: 'lab', at: [AX, 1, -1], span: 12, fx: IN,
    cam: [C(311, [AX - 0.1, 1.9, 6.4], [AX - 0.1, 2.2, -2], 42), C(397, [AX - 0.05, 2.1, 5.4], [AX - 0.05, 2.35, -2], 42)], dof: noDof },
  { id: 'ground', a: 398, b: 502, light: 'museum', at: [CX, 2, 0], span: 14, fx: CUT,
    cam: [C(398, [CX, 4.6, 9.4], [CX, 4.3, -1], 45), C(502, [CX, 3.3, 9.0], [CX, 3.3, -1], 45)], dof: noDof },
  { id: 'third', a: 503, b: 617, light: 'day', at: [SX, 2, 1], span: 18, fx: DAY,
    cam: [C(503, [SX + 0.6, 2.6, 17], [SX + 0.3, 4.0, 0], 45), C(617, [SX + 1.6, 2.2, 15], [SX + 0.5, 4.0, 0], 45, { roll: 4 })], dof: noDof },
  { id: 'fight1', a: 618, b: 685, light: 'golden', at: [BX, 1, 1], span: 16, fx: SUN,
    cam: [C(618, [BX, 2.0, 9.5], [BX, 1.7, 0], 45), C(685, [BX + 0.6, 1.7, 8.0], [BX + 0.3, 1.7, 0], 45, { roll: -3 })], kicks: [[640, 0.04], [662, 0.04]], dof: noDof },
  { id: 'genoa', a: 686, b: 715, light: 'golden', at: [BX - 4, 1, 1], span: 14, fx: SUN,
    cam: [C(686, [BX - 4, 2.0, 9.4], [BX - 4, 2.0, 0.5], 42), C(715, [BX - 4, 2.0, 8.6], [BX - 4, 2.0, 0.5], 42, { roll: 2 })], dof: noDof },
  { id: 'lucca', a: 716, b: 742, light: 'golden', at: [BX, 1, 1], span: 14, fx: SUN,
    cam: [C(716, [BX, 2.0, 9.4], [BX, 2.0, 0.5], 42), C(742, [BX, 2.0, 8.6], [BX, 2.0, 0.5], 42, { roll: -2 })], dof: noDof },
  { id: 'florence', a: 743, b: 783, light: 'golden', at: [BX + 4, 1, 1], span: 14, fx: SUN,
    cam: [C(743, [BX + 4, 2.0, 9.4], [BX + 4, 2.0, 0.5], 42), C(783, [BX + 4, 2.0, 8.6], [BX + 4, 2.0, 0.5], 42, { roll: 3 })], dof: noDof },
  { id: 'stopped', a: 784, b: 880, light: 'day', at: [SX, 2, 1], span: 18, fx: DAY,
    cam: [C(784, [SX - 2.0, 2.8, 16], [SX, 3.4, 0.5], 45), C(880, [SX - 1.0, 2.5, 14], [SX, 3.2, 0.5], 45)], dof: noDof },
  { id: 'fight2', a: 881, b: 941, light: 'golden', at: [BX, 1, 1], span: 16, fx: SUN,
    cam: [C(881, [BX - 1.2, 1.4, 8.6], [BX, 1.6, 0], 48, { roll: 3 }), C(941, [BX + 1.2, 1.4, 8.6], [BX, 1.6, 0], 48, { roll: -3 })], kicks: [[895, 0.04], [920, 0.04]], dof: noDof },
  { id: 'quiet', a: 942, b: 1020, light: 'museum', at: [CX, 2, 0], span: 14, fx: CUT,
    cam: [C(942, [CX, 3.0, 9.6], [CX, 3.0, -1], 45), C(1020, [CX, 2.8, 9.2], [CX, 2.8, -1], 45)], dof: noDof },
  { id: 'soil', a: 1021, b: 1136, light: 'museum', at: [CX, 2, 0], span: 14, fx: CUT,
    cam: [C(1021, [CX, 2.8, 9.4], [CX, 2.8, -1], 45), C(1136, [CX, 3.0, 9.0], [CX, 3.0, -1], 45)], dof: noDof },
  { id: 'again', a: 1137, b: 1204, light: 'day', at: [SX, 4, 1], span: 26, fx: DAY,
    cam: [C(1137, [SX + 0.4, 2.2, 14], [SX + 0.2, 4.5, 0], 50), C(1204, [SX + 1.2, 3.2, 22], [SX + 0.9, 8.2, 0], 50)], dof: noDof },
  { id: 'weight', a: 1205, b: 1266, light: 'museum', at: [CX, 2, 0], span: 14, fx: CUT,
    cam: [C(1205, [CX, 3.8, 9.6], [CX, 3.8, -1], 45), C(1266, [CX, 3.6, 9.2], [CX, 3.6, -1], 45)], dof: noDof },
  { id: 'engineer', a: 1267, b: 1365, light: 'lab', at: [AX, 1, -1], span: 12, fx: IN,
    cam: [C(1267, [AX - 0.1, 1.9, 6.4], [AX - 0.1, 2.2, -2], 42), C(1365, [AX, 2.1, 5.4], [AX, 2.35, -2], 42)], dof: noDof },
  { id: 'fallen', a: 1366, b: 1425, light: 'night', at: [WX + 4, 2, 0], span: 30, fx: { bloom: 0.5, dust: 0.4, warm: 0.1 },
    cam: [C(1366, [WX + 5, 4, 30], [WX + 4.5, 7, 0], 50), C(1425, [WX + 7, 3, 28], [WX + 6.5, 4.5, 0], 50)], kicks: [[1404, 0.12]], dof: noDof },
  { id: 'ending', a: 1426, b: 1538, light: 'stage', at: [0, 4, 0], span: 26, fx: DUSK,
    cam: [C(1426, [-11, 1.4, 15], [0.8, 8.4, 0], 50, { roll: -2 }), C(1538, [6, 1.4, 17], [0.9, 8.4, 0], 50, { roll: 2 })], dof: noDof },
  { id: 'final', a: 1539, b: TOTAL - 1, light: 'stage', at: [0, 4, 0], span: 26, fx: DUSK,
    cam: [C(1539, [6, 1.6, 17], [0.9, 8.2, 0], 50, { roll: 2 }), C(TOTAL, [9, 4.0, 23], [1.0, 8.4, 0], 50, { roll: 3 })], dof: noDof },
  { id: 'thumb', a: 9000, b: 9000, light: 'golden', at: [0, 2, 3], span: 24, fx: SUN,
    cam: [C(9000, [3.0, 1.2, 21], [1.2, 7.6, 0], 52)], dof: noDof },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];

const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, propL: o.propL, propR: o.propR,
    tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, flipX: o.flipX };
  const key = JSON.stringify([s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.wave != null ? q(s.wave, 0.1) : null, s.flipX]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.dy || 0), pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), blobW: o.blobW };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5 });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04), (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }); };
const mark = (id, txt, f, a, b, pos, h = 0.45, col = '#ffffff') => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'm' + txt + q(s, 0.1), (g) => drawText(g, txt, { col, font: `bold ${Math.min(300, Math.round(720 / Math.max(1, txt.length)))}px Georgia, serif` })); };
const shield = (id, f, a, kind, name, pos, h = 2.0) => { if (f < a) return null; const s = back(win(f, a, a + 7)); return fx(id, pos, h * Math.max(0.05, s), 'sh' + kind + q(s, 0.1), (g) => drawShield(g, kind, name), { soft: false }); };
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); return [lerp(c.pos[0], c.look[0], t) + dx, lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)]; };
const swing = (f, per = 14, off = 0) => (Math.floor((f + off) / per) % 2 ? ARM.up : ARM.point);
const knights = (A, f, x0, list, z = 1.4) => list.forEach(([who, dx, face, off], i) => A.push(ch('k' + i, who, f, [x0 + dx, 0, z + (i % 2) * 0.5], { expr: i % 2 ? 'stern' : 'stern', armR: swing(f, 12, off), propR: 'sword', armL: ARM.hip, facing: face, dy: 0.06 * Math.abs(Math.sin((f + off) * 0.4)) })));

export const worldAt = (f) => {
  const S = shotAt(f);
  let floors = 8, tilt = 0.09, year = 1272, weeds = false;
  switch (S.id) {
    case 'year': floors = f < 250 ? 1 : 2; tilt = 0; year = 1173; break;
    case 'third': floors = f < 520 ? 2 : 3; tilt = 0.09 * ss(win(f, 552, 600)); year = 1178; break;
    case 'stopped': floors = 3; year = Math.round(lerp(1178, 1272, ss(win(f, 800, 870)))); weeds = f > 805; break;
    case 'again': floors = Math.min(8, 3 + Math.floor(Math.max(0, f - 1145) / 9)); break;
  }
  // soil cutaway state
  let soil = { n: 2, t: 0, c: 0, lab: 0 };
  if (S.id === 'ground') soil = { n: 2, t: 0, c: 0, lab: f > 440 ? 1 : 0 };
  if (S.id === 'quiet') soil = { n: 3, t: 0.09, c: 0, bar: 0.05 };
  if (S.id === 'soil') { const c = q(ss(win(f, 1030, 1120)), 0.05); soil = { n: 3, t: 0.09, c, bar: c }; }
  if (S.id === 'weight') soil = { n: Math.min(8, 3 + Math.floor((f - 1205) / 5)), t: 0.09, c: 1, bar: 1, arrows: f > 1215 ? 1 : 0, ok: f > 1232 ? 1 : 0 };
  // board
  let plan = [0, 0, 0];
  if (S.id === 'marble') plan = [0, Math.min(8, Math.max(0, Math.floor((f - 318) / 6))), f > 362 ? 1 : 0];
  if (S.id === 'engineer') plan = [1, f > 1300 ? 1 : 0, q(ss(win(f, 1320, 1360)), 0.05)];
  const ghost = S.id === 'fallen' ? -0.09 - 1.39 * easeIn(win(f, 1374, 1404)) : -0.09;
  return { floors, tilt, year, weeds, soil, plan, ghost };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  switch (S.id) {
    case 'hook':
      add(mark('q', '?', f, 24, 104, onLine(S, f, 0.5, 4.6, 1.2), 2.2, '#ffe066'));
      break;
    case 'war':
      knights(A, f, 0, [[OUT.kPisa, -2.4, 1, 0], [OUT.kPisa2, -0.8, 1, 5], [OUT.kGenoa, 0.9, -1, 3], [OUT.kFlor, 2.5, -1, 8]], 3.5);
      add(mark('aw', 'A WAR?!', f, 112, 171, [0.4, 6.6, 3.0], 3.2, '#ffe066'));
      add(burst('wb', f, 112, [0.4, 6.6, 2.9], 3.6, '#ffe066'));
      break;
    case 'year':
      add(ch('m1', OUT.mason, f, [SX - 1.8, 0, 2.2], { expr: 'smile', armR: Math.floor(f / 10) % 2 ? ARM.lift : ARM.reach, propR: 'hammer', armL: ARM.hip, facing: 1 }));
      add(ch('m2', OUT.mason2, f, [SX + 1.9, 0, 2.0], { expr: 'grin', armR: ARM.lift, propR: 'block', armL: ARM.lift, facing: -1 }));
      add(puff('bp', f, 250, [SX, 2.7, 1.2], 1.4));
      add(mark('yr', '1173', f, 176, 310, onLine(S, f, 0.55, 2.4), 2.4, '#ffe066'));
      add(mark('ps', 'PISA, ITALY', f, 205, 310, onLine(S, f, 0.55, 1.2), 2.6, '#ffffff'));
      break;
    case 'marble':
      add(ch('ar', OUT.architect, f, [AX - 1.15, 0.11, -1.2], { expr: f > 362 ? 'grin' : 'smile', armR: ARM.point, armL: ARM.hip, facing: 1 }));
      break;
    case 'ground':
      add(mark('uh', 'UH-OH...', f, 470, 502, [CX, 6.0, -0.4], 1.6, '#ffffff'));
      break;
    case 'third': {
      const sc = f > 556;
      add(ch('m1', OUT.mason, f, [SX - 2.0, 0, 2.6], { expr: sc ? 'shock' : 'smile', armR: sc ? ARM.up : ARM.reach, propR: sc ? undefined : 'hammer', armL: sc ? ARM.up : ARM.hip, facing: 1 }));
      add(ch('m2', OUT.mason2, f, [SX + 2.2, 0, 2.4], { expr: sc ? 'shock' : 'grin', armR: sc ? ARM.point : ARM.lift, propR: sc ? undefined : 'block', armL: sc ? ARM.up : ARM.lift, facing: -1 }));
      add(mark('f3', 'FLOOR 3', f, 506, 551, onLine(S, f, 0.5, 2.6), 2.4, '#ffffff'));
      add(mark('ln', 'IT\'S LEANING!', f, 558, 617, onLine(S, f, 0.5, 2.6), 3.0, '#ffe066'));
      break;
    }
    case 'fight1':
      knights(A, f, BX, [[OUT.kPisa, -2.2, 1, 0], [OUT.kPisa2, -0.8, 1, 6], [OUT.kGenoa, 0.8, -1, 3], [OUT.kLucca, 2.2, -1, 9]], 1.4);
      add(puff('p1', f, 638, [BX, 1.4, 2.2], 1.2)); add(puff('p2', f, 660, [BX + 0.4, 1.2, 2.2], 1.0));
      add(mark('wr', 'WAR!', f, 622, 685, [BX + 0.2, 3.5, 1.6], 2.2, '#ff7060'));
      break;
    case 'genoa':
      add(shield('sg', f, 688, 'genoa', 'GENOA', [BX - 4, 2.2, 1.4], 1.9));
      add(ch('kg', OUT.kGenoa, f, [BX - 4 + 1.4, 0, -0.8], { expr: 'stern', armR: ARM.up, propR: 'sword', armL: ARM.hip, facing: -1 }));
      break;
    case 'lucca':
      add(shield('sl', f, 718, 'lucca', 'LUCCA', [BX, 2.2, 1.4], 1.9));
      add(ch('kl', OUT.kLucca, f, [BX - 1.4, 0, -0.8], { expr: 'stern', armR: ARM.up, propR: 'sword', armL: ARM.hip, facing: 1 }));
      break;
    case 'florence':
      add(shield('sf', f, 745, 'florence', 'FLORENCE', [BX + 4, 2.2, 1.4], 1.9));
      add(ch('kf', OUT.kFlor, f, [BX + 4 + 1.4, 0, -0.8], { expr: 'stern', armR: ARM.up, propR: 'sword', armL: ARM.hip, facing: -1 }));
      add(burst('fb', f, 745, [BX + 4, 2.3, 1.3], 3.0, '#ffe066'));
      break;
    case 'stopped':
      add(mark('hy', '~100 YEARS', f, 792, 880, onLine(S, f, 0.5, 2.4), 3.0, '#ffe066'));
      add(mark('zz', 'Z z z', f, 830, 880, onLine(S, f, 0.5, 0.9, 1.3), 1.2, '#ffffff'));
      break;
    case 'fight2':
      knights(A, f, BX, [[OUT.kPisa, -2.6, 1, 2], [OUT.kFlor, -1.3, -1, 7], [OUT.kPisa2, 0.1, 1, 4], [OUT.kLucca, 1.4, -1, 0], [OUT.kGenoa, 2.6, -1, 9]], 1.4);
      add(puff('p3', f, 893, [BX - 0.6, 1.4, 2.3], 1.2)); add(puff('p4', f, 918, [BX + 0.8, 1.2, 2.3], 1.2));
      add(mark('cl', 'CLANG!', f, 893, 941, [BX - 0.1, 3.6, 1.6], 2.2, '#ffe066'));
      break;
    case 'quiet':
      add(mark('sh', 'SHHH...', f, 960, 1020, [CX, 5.4, -0.4], 1.8, '#ffffff'));
      break;
    case 'soil':
      add(mark('st', 'STRONGER!', f, 1100, 1136, [CX - 0.2, 5.5, -0.4], 2.2, '#5fd16a'));
      add(burst('sb', f, 1100, [CX + 1.5, 2.0, -0.5], 1.6, '#5fd16a'));
      break;
    case 'again': {
      add(ch('m1', OUT.mason, f, [SX - 2.0, 0, 2.6], { expr: 'grin', armR: ARM.cheer, propR: 'hammer', armL: ARM.cheer, facing: 1, dy: 0.1 * Math.abs(Math.sin(f * 0.3)) }));
      add(ch('m2', OUT.mason2, f, [SX + 2.2, 0, 2.4], { expr: 'grin', armR: ARM.cheer, armL: ARM.cheer, facing: -1, dy: 0.1 * Math.abs(Math.sin(f * 0.3 + 1)) }));
      const n = Math.min(8, 3 + Math.floor(Math.max(0, f - 1145) / 9)); add(burst('gb', f, 1145 + (n - 3) * 9, [SX + 0.3 + 0.2 * n, 2.2 * n, 2.6], 2.2, '#fff3b0', 9));
      add(mark('bk', 'BACK TO WORK!', f, 1142, 1204, onLine(S, f, 0.5, 2.2), 3.2, '#ffe066'));
      break;
    }
    case 'weight':
      break;
    case 'engineer':
      add(ch('en', OUT.engineer, f, [AX - 1.15, 0.11, -1.2], { expr: f > 1340 ? 'shock' : 'stern', armR: ARM.point, armL: f > 1340 ? ARM.up : ARM.chin, facing: 1 }));
      break;
    case 'fallen':
      add(mark('wi', 'WHAT IF...', f, 1368, 1425, onLine(S, f, 0.4, 3.4), 6.0, '#ffffff'));
      add(puff('fd', f, 1402, [WX + 12, 1.5, 1.0], 8.0, 22)); add(puff('fd2', f, 1404, [WX + 6, 1.2, 2.0], 6.0, 22));
      break;
    case 'ending':
      add(mark('ss', 'STILL STANDING', f, 1470, 1538, onLine(S, f, 0.45, 2.2), 4.0, '#ffe066'));
      break;
    case 'final':
      add(mark('sw', 'SAVED BY A WAR', f, 1541, TOTAL, onLine(S, f, 0.45, 2.2), 4.0, '#ffe066'));
      add(burst('fb', f, 1541, onLine(S, f, 0.47, 2.2), 4.6, '#ffe066', 18));
      break;
    case 'thumb':
      add(ch('m1', OUT.mason, 9000, [3.3, 0, 13.5], { expr: 'shock', armR: ARM.point, armL: ARM.up, flipX: true, still: true, noBlink: true }));
      break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
