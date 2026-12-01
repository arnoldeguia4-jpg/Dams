// "What If the Sun Switched Off?": shots, cameras, actors, fx, transitions. Pure functions of the frame.
import { camFromKeys, ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawClockPanel, drawThermo, drawGlow, drawEmpty, drawCrab } from './cast.js';
import { SX, OX } from './world.js';

export const TOTAL = 1715;
export const FLASHES = [];
export const STING = 1544;
export const TRANSITIONS = [[30, 'zoom'], [62, 'whip'], [126, 'punch'], [173, 'whip'], [246, 'zoom'], [408, 'whip'], [469, 'punch'], [499, 'whip'], [540, 'punch'], [586, 'whip'],
  [646, 'zoom'], [795, 'zoom'], [934, 'punch'], [1000, 'whip'], [1068, 'zoom'], [1170, 'zoom'], [1241, 'iris'], [1483, 'whip'], [1544, 'iris']];
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const SUNNY = { bloom: 0.6, rays: 0.8, dust: 0.2, warm: 0.35 };
const DARK = { bloom: 0.5, dust: 0.1, warm: 0 };
const SPACE = { bloom: 0.9, warm: 0.1 };
const FROZ = { bloom: 0.45, dust: 0.5, warm: 0 };
const SEA = { bloom: 0.7, dust: 0.7, warm: 0.05 };
const GOLD = { bloom: 0.7, rays: 0.95, dust: 0.3, warm: 0.55 };
const noDof = () => ({ c: 0 });
const SH = (id, a, b, light, at, fx, cam, o = {}) => ({ id, a, b, light, at, span: o.span || 14, fx, cam, kicks: o.kicks, dof: noDof });
const E = [SX + 16, 0, 0];

export const SHOTS = [
  SH('beach0', 0, 29, 'day', [0, 1, 0], SUNNY, [C(0, [3, 6, 15], [0, 3, -10], 50), C(29, [0.7, 1.5, 6.6], [0, 2.0, 0], 42)]),
  SH('click', 30, 61, 'space', [SX, 0, 0], SPACE, [C(30, [SX, 3.5, 11], [SX, 0, 0], 40), C(61, [SX + 0.5, 2, 7.5], [SX, 0, 0], 40)], { span: 20 }),
  SH('notice', 62, 172, 'day', [0, 1, 0], SUNNY, [C(62, [2.4, 1.4, 5.4], [0, 1.55, 0], 40), C(117, [0, 1.3, 5.8], [0, 1.6, 0], 40), C(172, [-2.3, 1.5, 5.2], [0, 1.65, 0], 40)]),
  SH('travel', 173, 245, 'space', E, SPACE, [C(173, [SX + 7, 9, 20], [SX + 8, 0, 0], 50), C(245, [SX + 14, 3.5, 9], [SX + 16, 0, 0], 45)], { span: 20 }),
  SH('gravity', 246, 407, 'space', [SX, 0, 0], SPACE, [C(246, [SX + 2, 32, 6], [SX, 0, -7], 50), C(407, [SX - 2, 28, 3], [SX, 0, -7], 50, { roll: 6 })], { span: 24 }),
  SH('dark', 408, 498, 'day', [0, 1, 0], SUNNY, [C(408, [0.3, 1.5, 5.6], [0, 1.75, 0], 40), C(498, [0, 1.55, 3.7], [0, 1.85, 0], 38, { roll: -4 })]),
  SH('moon', 499, 585, 'dark', [0, 1, 0], DARK, [C(499, [0.9, 0.9, 3.8], [0, 6, -20], 46), C(585, [0.6, 1.0, 3.4], [0, 6.4, -20], 46, { roll: 3 })]),
  SH('mirror', 586, 645, 'dark', [0, 1, 0], DARK, [C(586, [0.4, 1.5, 3.8], [0, 1.65, 0], 40), C(645, [0.1, 1.55, 3.1], [0, 1.7, 0], 38)]),
  SH('jupiter', 646, 794, 'dark', [0, 1, 0], DARK, [C(646, [1.2, 1.1, 3.4], [-3, 5, -20], 46), C(794, [0.9, 1.2, 2.9], [-3.5, 5.2, -20], 44)]),
  SH('week', 795, 999, 'frozen', [0, 1, 0], FROZ, [C(795, [0.5, 1.6, 6.6], [0.3, 1.4, 0], 42), C(933, [0.4, 1.5, 5.8], [0.3, 1.4, 0], 40), C(999, [-0.2, 1.55, 4.2], [-0.35, 1.55, 0], 38)]),
  SH('else', 1000, 1067, 'frozen', [0, 1, -2], FROZ, [C(1000, [3, 2.6, 9.5], [0, 1.5, -2], 50, { roll: 4 }), C(1067, [1, 2.2, 11.5], [0, 1.5, -2], 50, { roll: -3 })], { span: 20 }),
  SH('year', 1068, 1169, 'frozen', [0, 1, 0], FROZ, [C(1068, [0.6, 2.2, 7.4], [0.3, 1.3, 0], 42), C(1169, [0.4, 1.6, 5.8], [0.3, 1.4, 0], 40, { roll: 2 })]),
  SH('snowball', 1170, 1240, 'space', E, SPACE, [C(1170, [SX + 16.5, 1.2, 9], E, 40), C(1240, [SX + 15.6, 0.6, 7], E, 40)], { span: 20 }),
  SH('ocean', 1241, 1482, 'dark', [OX, -6, 0], SEA, [C(1241, [OX + 0.5, 1.6, 6], [OX, 1.2, 0], 42), C(1300, [OX + 1, 0.4, 10], [OX, -1.4, 0], 46), C(1356, [OX + 0.6, -3.5, 11], [OX, -4.5, 0], 48),
    C(1436, [OX + 0.2, -9.5, 10], [OX, -11.8, -1], 48), C(1482, [OX + 0.4, -11.2, 7.4], [OX + 0.2, -12.8, -1], 46)], { span: 20 }),
  SH('life', 1483, 1543, 'underwater', [OX, -13, 0], SEA, [C(1483, [OX + 1.0, -12.9, 5.2], [OX + 0.3, -13.55, 0.8], 40), C(1543, [OX + 0.3, -13.1, 4.4], [OX + 0.3, -13.55, 0.8], 38)]),
  SH('ending', 1544, TOTAL - 1, 'golden', [0, 1, 0], GOLD, [C(1544, [-0.9, 1.3, 6.2], [0.8, 2.3, -10], 44), C(TOTAL, [-0.4, 1.35, 4.4], [0.9, 2.5, -10], 42)]),
  SH('thumb', 9000, 9000, 'frozen', [0, 1, 0], FROZ, [C(9000, [0.15, 1.6, 3.2], [0.05, 1.55, 0], 40)]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];

const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, propL: o.propL, propR: o.propR,
    tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, flipX: o.flipX };
  const key = JSON.stringify([who.seed, who.o.jacket, s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.flipX]);
  const sh = o.shiver ? 0.012 * Math.sin(f * 2.7) : 0;
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx) + sh, pos[1] + (o.dy || 0), pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), blobW: o.blobW };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04), (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }); };
const mark = (id, txt, f, a, b, pos, h = 0.45, col = '#ffffff') => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'm' + txt + q(s, 0.1), (g) => drawText(g, txt, { col, font: `bold ${Math.min(300, Math.round(720 / Math.max(1, txt.length)))}px Georgia, serif` }), { order: 8 }); };
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); return [lerp(c.pos[0], c.look[0], t) + dx, lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)]; };
const view = (S, f, t) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t, vh = 2 * d * Math.tan(c.fov * Math.PI / 360); return { vh, vw: vh * 0.5625, d }; };
// screen-anchored helpers (placed on the camera's look line, so they are always centred and fully in frame)
const tAt = (S) => Math.min(0.5, 1.6 / Math.hypot(...[0, 1, 2].map((i) => S.cam[0].pos[i] - S.cam[0].look[i])));
const title = (S, f, id, txt, a, b, col = '#ffe066', dy = 0.25) => { const t = tAt(S), { vh, vw } = view(S, f, t); return mark(id, txt, f, a, b, onLine(S, f, t, vh * dy), Math.min(vw * 0.8, vw * 0.21 * Math.max(3, txt.length) / 3), col); };
const clock = (S, f, txt, a, b, col = '#ffd24a') => { if (f < a || f > b) return null; const t = tAt(S) * 0.98, { vh, vw } = view(S, f, t), s = back(win(f, a, a + 8)), w = vw * 0.52 * Math.max(0.05, s);
  return fx('clk', onLine(S, f, t, vh * 0.385), w * 360 / 1024, 'c' + txt + col + q(s, 0.1), (g) => drawClockPanel(g, txt, col), { res: [1024, 360], order: 9 }); };
const glow = (id, pos, h, col, a = 1, op) => fx(id, pos, h, 'g' + col + q(a, 0.05), (g) => drawGlow(g, col, a), { order: -1, opacity: op });
const mmss = (s) => `T+${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const tempAt = (f) => f < 834 ? 25 : f < 1094 ? lerp(25, -18, ss(win(f, 834, 925))) : lerp(-18, -70, ss(win(f, 1094, 1160)));
const thermo = (f, pos, h = 1.7) => { const T = Math.round(tempAt(f)); return fx('th', pos, h, 'T' + T, (g) => drawThermo(g, T), { res: [400, 1000], soft: false, unlit: false, order: 4 }); };

// ---- world state (pure) ----
export const earthTheta = (f) => { const S = shotAt(f); if (S.id === 'gravity') return lerp(1.1, 2.05, (f - 246) / 161); if (S.id === 'click') return 0.35; return 0; };
export const worldAt = (f) => {
  const id = shotAt(f).id;
  const dark = id === 'dark' ? win(f, 469, 473) : ['moon', 'mirror', 'jupiter'].includes(id) ? 1 : 0;
  const frozen = ['week', 'else', 'year', 'thumb'].includes(id);
  return {
    dark, frozen, drifts: id === 'year' || id === 'thumb', moonDark: id === 'moon' ? f >= 540 : id === 'mirror' || id === 'jupiter' || frozen,
    beachSun: ['beach0', 'notice', 'ending'].includes(id) || (id === 'dark' && f < 469), jup: id === 'jupiter',
    sunSpace: id === 'click' ? (f < 42 ? 1 : Math.max(0, 1 - (f - 42) / 4)) : 0,
    wave: id === 'travel' ? lerp(3.2, 16, ss(win(f, 176, 238))) : 0, gwave: id === 'gravity' ? lerp(3, 16, ss(win(f, 250, 320))) : 0,
    theta: earthTheta(f), snowEarth: id === 'snowball', sunrise: id === 'ending' ? lerp(-2, 13, ss(win(f, 1544, 1700))) : null,
  };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x), w = worldAt(f);
  const leo = (o) => add(ch('leo', OUT.leo, f, [o.x ?? 0, 0, o.z ?? 0], o));
  const leoW = (o) => add(ch('leo', OUT.leoW, f, [o.x ?? 0, 0, o.z ?? 0], { shiver: true, ...o }));
  const SUNP = [-30, 62, -260];
  switch (S.id) {
    case 'beach0': leo({ expr: 'grin', armR: ARM.holdHi, propR: 'icecream', armL: ARM.hip }); add(glow('sg', SUNP, 90, '255,230,140')); add(title(S, f, 'wi', 'WHAT IF...?', 4, 29, '#ffe066', 0.25)); break;
    case 'click':
      if (f < 46) add(glow('ssg', [SX, 0, 0], 16 * Math.max(0.05, w.sunSpace), '255,220,120'));
      add(burst('sb', f, 42, [SX, 0, 0.5], 9, '#fff3b0', 12)); add(puff('sp', f, 43, [SX, 0, 0.6], 6, 14));
      add(title(S, f, 'so', 'SUN: OFF', 44, 61, '#ff7060', 0.24)); break;
    case 'notice': {
      leo({ expr: Math.floor(f / 18) % 2 ? 'lick' : 'grin', armR: ARM.holdHi, propR: 'icecream', armL: ARM.hip }); add(glow('sg', SUNP, 90, '255,230,140'));
      const sec = Math.min(500, Math.round(lerp(0, 500, win(f, 64, 165)))); add(clock(S, f, mmss(sec), 62, 172));
      add(title(S, f, 'nc', 'NOTHING CHANGES', 126, 172, '#ffffff', 0.22)); break; }
    case 'travel': add(clock(S, f, 'T+08:20', 176, 245)); add(title(S, f, 'lt', 'LAST SUNLIGHT', 180, 245, '#ffe066', 0.22)); break;
    case 'gravity':
      add(title(S, f, 'eg', 'EVEN GRAVITY', 250, 304, '#9fd4ff', 0.25)); add(title(S, f, 'es', 'EMPTY SPOT', 310, 407, '#ffe066', 0.25));
      if (f >= 306) { const s = back(win(f, 306, 316)); add(fx('emp', [SX, 0.2, 0], 7 * Math.max(0.05, s), 'e' + q(s, 0.1), (g) => drawEmpty(g), { order: 6 })); }
      break;
    case 'dark': {
      const sh = f >= 470; leo({ expr: sh ? 'shock' : 'lick', armR: ARM.holdHi, propR: 'icecream', armL: sh ? ARM.up : ARM.hip, noBlink: sh });
      if (f < 469) add(glow('sg', SUNP, 90, '255,230,140'));
      add(clock(S, f, f < 432 ? 'T+08:19' : 'T+08:20', 408, 498, f < 469 ? '#ffd24a' : '#ff6a5a'));
      add(title(S, f, 'dk', 'DARKNESS', 472, 498, '#9fd4ff', 0.22)); add(burst('db', f, 470, [0, 2.1, 0.3], 1.4, '#9fd4ff')); break; }
    case 'moon':
      leo({ expr: f < 540 ? 'smile' : 'shock', armR: ARM.up, armL: ARM.hip, noBlink: f >= 540 });
      if (f < 541) add(glow('mg', [15, 62, -240], 40, '230,235,255', 0.8)); add(puff('mp', f, 540, [15, 62, -238], 26, 14));
      break;
    case 'mirror': leo({ expr: 'grin', armR: ARM.holdHi, propR: 'mirror', armL: ARM.hip }); add(title(S, f, 'jm', 'JUST A MIRROR', 590, 645, '#ffffff', 0.25)); break;
    case 'jupiter': {
      leo({ x: 0, expr: 'grin', armR: ARM.lift, propR: 'telescope', armL: ARM.hip });
      const tw = 0.85 + 0.15 * Math.sin(f * 0.4); add(glow('jg', [-45, 50, -240], 26, '255,225,170', tw));
      add(clock(S, f, 'T+1 HOUR', 646, 794)); add(title(S, f, 'ss', 'STILL SHINING', 676, 794, '#ffe066', 0.22)); break; }
    case 'week': {
      const safe = f >= 934;
      leoW({ x: safe ? -0.35 : -0.35, expr: safe ? 'grin' : 'nervous', armR: safe ? ARM.lift : ARM.chin, propR: safe ? 'icefrozen' : null, armL: ARM.chin, shiver: !safe });
      if (f < 934) add(thermo(f, [0.95, 0.95, 0.5]));
      add(clock(S, f, 'DAY 7', 797, 999, '#9fd4ff'));
      add(title(S, f, 'fz', 'FINALLY SAFE!', 936, 999, '#ffe066', 0.22)); add(burst('ib', f, 935, [-0.05, 2.1, 0.4], 1.1, '#cfe9ff')); break; }
    case 'else': leoW({ expr: 'pained', armR: ARM.chin, armL: ARM.chin }); add(title(S, f, 'ns', 'NOT SO MUCH...', 1034, 1067, '#9fd4ff', 0.25)); break;
    case 'year':
      leoW({ x: -0.35, expr: 'dazed', armR: ARM.chin, armL: ARM.chin }); add(thermo(f, [0.95, 0.95, 0.5]));
      add(clock(S, f, 'YEAR 1', 1070, 1169, '#9fd4ff')); add(burst('yb', f, 1150, [0.95, 1.7, 0.6], 1.2, '#9fd4ff')); break;
    case 'snowball': add(title(S, f, 'aw', 'ANTARCTIC WINTER', 1172, 1209, '#9fd4ff', 0.26)); add(title(S, f, 'ev', 'EVERYWHERE', 1211, 1240, '#ffffff', 0.26)); break;
    case 'ocean': {
      leoW({ x: OX, z: 0.6, expr: f < 1288 ? 'nervous' : 'shock', armR: ARM.point, armL: ARM.hip, dy: 0.25, shiver: f < 1288 });
      for (const [i, v] of [0, 1, 2].map((i) => [i, [[-1.6, -1.0, 3.2], [2.2, -2.0, 4.2], [-4.6, -2.6, 2.4]][i]])) {
        const top = [OX + v[0], -14 + v[2] + 0.35, v[1]]; add(glow('vg' + i, top, 2.2, '255,140,60', 0.9 + 0.1 * Math.sin(f * 0.3 + i)));
        for (let k = 0; k < 3; k++) { const ph = ((f + k * 20 + i * 7) % 60) / 60; add(fx('sm' + i + k, [top[0] + 0.3 * Math.sin(ph * 6 + k), top[1] + 0.3 + ph * 2.6, top[2]], 0.6 + ph * 1.6, 's' + q(1 - ph, 0.1), (g) => drawGlow(g, '40,30,40', 0.7 * (1 - ph)), { order: 3 })); }
      }
      add(title(S, f, 'ot', 'ONLY ON TOP', 1290, 1352, '#ffffff', 0.27)); add(title(S, f, 'bl', 'ICE = BLANKET', 1360, 1432, '#cfe9ff', 0.27)); add(title(S, f, 'vv', 'VOLCANIC VENTS', 1440, 1482, '#ffb070', 0.27));
      break; }
    case 'life':
      for (const [i, v] of [[0, [-1.6, -1.0, 3.2]]]) add(glow('vg' + i, [OX + v[0], -14 + v[2] + 0.35, v[1]], 2.2, '255,140,60', 0.95));
      for (let k = 0; k < 2; k++) { const x = OX + (k ? 0.75 : -0.15) + 0.1 * Math.sin(f * 0.08 + k), t = f * 0.5 + k; add(fx('crab' + k, [x, -13.82, 1.5 + k * 0.3], 0.32, 'cr' + q(Math.sin(t), 0.25), (g) => drawCrab(g, t), { soft: false, unlit: false, order: 4 })); }
      add(title(S, f, 'sa', 'STILL ALIVE!', 1488, 1543, '#ffe066', 0.25)); break;
    case 'ending':
      leo({ x: -0.6, expr: 'smile', armR: ARM.holdHi, propR: 'icecream', armL: ARM.hip });
      add(glow('rg', [40, w.sunrise, -260], 120, '255,190,110'));
      add(title(S, f, 'on', '8-MINUTE-OLD NEWS', 1556, 1645, '#ffe066', 0.27)); add(title(S, f, 'ts', 'THANKS, SUN!', 1655, TOTAL, '#ffffff', 0.27));
      break;
    case 'thumb': add(glow('tg', [0.05, 1.8, -1.5], 4.2, '160,210,255', 0.9)); add(ch('leo', OUT.leoW, 9000, [0.05, 0, 0], { expr: 'shock', armR: ARM.reach, propR: 'icefrozen', armL: ARM.up, still: true, noBlink: true })); break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
