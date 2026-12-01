// "What If You Fell Through the Earth?": shots, cameras, actors, fx, transitions. Pure functions of the frame.
import { camFromKeys, ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawClockPanel, drawGlow, drawSandwich, drawBullet, drawMap, drawStreaks, drawArrowDown } from './cast.js';
import { CX, TX, OS, SP, R } from './world.js';

export const TOTAL = 1429;
export const FLASHES = [];
export const STING = 1297;
export const TRANSITIONS = [[30, 'zoom'], [107, 'dive'], [254, 'whip'], [329, 'dive'], [418, 'zoom'], [557, 'whip'], [634, 'whip'], [783, 'punch'], [835, 'zoom'],
  [964, 'punch'], [1007, 'whip'], [1074, 'punch'], [1120, 'iris'], [1223, 'punch'], [1297, 'iris']];
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const DAY = { bloom: 0.55, rays: 0.6, dust: 0.2, warm: 0.35 };
const CUT = { bloom: 0.8, warm: 0.15 };
const TUBE = { bloom: 0.7, dust: 0.9, warm: 0.45 };
const ORBIT = { bloom: 0.9, warm: 0.55 };
const noDof = () => ({ c: 0 });
const SH = (id, a, b, light, at, fx, cam, o = {}) => ({ id, a, b, light, at, span: o.span || 14, fx, cam, kicks: o.kicks, dof: noDof });

export const SHOTS = [
  SH('plaza', 0, 106, 'day', [0, 1, 0], DAY, [C(0, [4, 3.2, 9], [0, 1.2, 0], 44), C(60, [2.2, 2.4, 5.8], [0, 0.9, 0], 42), C(106, [0.4, 3.4, 1.8], [0, -6, 0], 44)]),
  SH('cut1', 107, 253, 'space', [CX, 0, 0], CUT, [C(107, [CX, R + 1, 9], [CX, R - 1, 0], 44), C(180, [CX, 1.5, 22], [CX, 0, 0], 44), C(253, [CX + 1, 0.5, 24], [CX, 0, 0], 44)], { span: 14 }),
  SH('jump', 254, 328, 'day', [0, 1, 0], DAY, [C(254, [1.8, 2.6, 4.2], [0, 0.6, 0], 46), C(287, [0.35, 4.2, 0.9], [0, -3, 0], 48), C(328, [0.1, 3.2, 0.3], [0, -14, 0], 48)]),
  SH('tube1', 329, 417, 'lab', [TX, 0, 0], TUBE, [C(329, [TX + 0.3, 1.1, 2.25], [TX, 0.8, 0], 58), C(417, [TX - 0.3, 1.0, 2.15], [TX, 0.8, 0], 56, { roll: -6 })]),
  SH('center', 418, 556, 'space', [CX, 0, 0], CUT, [C(418, [CX + 0.6, 1.2, 16], [CX, 0, 0], 44), C(556, [CX, 0.2, 7.5], [CX, 0, 0], 40)]),
  SH('map', 557, 633, 'space', [CX + 40, 0, 0], CUT, [C(557, [CX + 40, 0, 6.2], [CX + 40, 0, 0], 40), C(633, [CX + 40, 0, 5.8], [CX + 40, 0, 0], 40)]),
  SH('float', 634, 834, 'lab', [TX, 0, 0], TUBE, [C(634, [TX + 0.4, 1.2, 2.25], [TX, 0.95, 0], 56), C(740, [TX - 0.4, 1.25, 2.2], [TX, 1.0, 0], 54), C(834, [TX + 0.3, 1.2, 2.1], [TX + 0.15, 1.0, 0], 54)]),
  SH('flip', 835, 1006, 'space', [CX, 0, 0], CUT, [C(835, [CX + 1, -1, 16], [CX, -1.5, 0], 44), C(1006, [CX, -4, 11], [CX, -5, 0], 42)]),
  SH('popout', 1007, 1119, 'day', [OS, 1, 0], DAY, [C(1007, [OS + 1.6, 0.9, 4.6], [OS, 1.4, 0], 42), C(1119, [OS + 0.6, 1.1, 3.8], [OS, 1.6, 0], 40)]),
  SH('any', 1120, 1296, 'space', [CX, 0, 0], CUT, [C(1120, [CX + 2, 1, 19], [CX, 0, 0], 44), C(1296, [CX - 1, 0.5, 21], [CX, 0, 0], 44)]),
  SH('orbit', 1297, TOTAL - 1, 'space', [SP, 0, 0], ORBIT, [C(1297, [SP + 1.5, -0.4, 7.5], [SP, 0.6, 0], 44), C(TOTAL, [SP + 0.4, -0.5, 5.8], [SP, 0.7, 0], 42, { roll: 3 })]),
  SH('thumb', 9000, 9000, 'day', [0, 1, 0], DAY, [C(9000, [0.3, 2.3, 5.4], [0.3, 0.8, 0.4], 42)]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];

const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, propL: o.propL, propR: o.propR,
    tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, flipX: o.flipX };
  const key = JSON.stringify([who.seed, who.o.jacket, s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.flipX]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.dy || 0), pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), blobW: o.blobW, blob: o.blob, roll: o.roll, yaw: o.yaw };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity, roll: o.roll });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04), (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }); };
const mark = (id, txt, f, a, b, pos, h = 0.45, col = '#ffffff') => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'm' + txt + q(s, 0.1), (g) => drawText(g, txt, { col, font: `bold ${Math.min(300, Math.round(720 / Math.max(1, txt.length)))}px Georgia, serif` }), { order: 8 }); };
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f), d = [0, 1, 2].map((i) => c.look[i] - c.pos[i]), n = Math.hypot(...d), D = d.map((v) => v / n);
  let up = [-D[1] * D[0], 1 - D[1] * D[1], -D[1] * D[2]]; const m = Math.hypot(...up) || 1; up = up.map((v) => v / m);
  return [0, 1, 2].map((i) => lerp(c.pos[i], c.look[i], t) + dy * up[i] + (i === 0 ? dx : 0)); };
const view = (S, f, t) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t, vh = 2 * d * Math.tan(c.fov * Math.PI / 360); return { vh, vw: vh * 0.5625, d }; };
const tAt = (S, f) => { const c = camFromKeys(S.cam, f); return Math.min(0.5, 1.2 / Math.hypot(...[0, 1, 2].map((i) => c.pos[i] - c.look[i]))); };
const title = (S, f, id, txt, a, b, col = '#ffe066', dy = 0.25) => { const t = tAt(S, f), { vh, vw } = view(S, f, t); return mark(id, txt, f, a, b, onLine(S, f, t, vh * dy), Math.min(vw * 0.8, vw * 0.21 * Math.max(3, txt.length) / 3), col); };
const clock = (S, f, txt, a, b, col = '#ffd24a') => { if (f < a || f > b) return null; const t = tAt(S, f) * 0.98, { vh, vw } = view(S, f, t), s = back(win(f, a, a + 8)), w = vw * 0.52 * Math.max(0.05, s);
  return fx('clk', onLine(S, f, t, vh * 0.385), w * 360 / 1024, 'c' + txt + col + q(s, 0.1), (g) => drawClockPanel(g, txt, col), { res: [1024, 360], order: 9 }); };
const glow = (id, pos, h, col, a = 1) => fx(id, pos, h, 'g' + col + q(a, 0.05), (g) => drawGlow(g, col, a), { order: -1 });
// harmonic fall: u 0..1 over the whole one-way trip, y from +R to -R
const fallY = (u) => R * Math.cos(Math.PI * clamp(u));

export const worldAt = (f) => {
  const id = shotAt(f).id;
  let u = null;
  if (id === 'cut1') u = 0; if (id === 'center') u = lerp(0.3, 0.5, ss(win(f, 418, 470))) + 0.02 * win(f, 470, 556); if (id === 'flip') u = lerp(0.55, 1, easeOut(win(f, 840, 990)));
  return { lid: id === 'plaza' ? f < 30 : id === 'thumb' ? false : false, u, chords: id === 'any' ? [1170, 1190, 1210].filter((a) => f >= a).length : 0, tubeSpeed: id === 'tube1' ? 0.09 : id === 'float' ? 0.05 : 0 };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x), w = worldAt(f);
  const leo = (o) => add(ch('leo', OUT.leo, f, [o.x ?? 0, o.y ?? 0, o.z ?? 0], o));
  switch (S.id) {
    case 'plaza': {
      leo({ x: 1.0, z: 1.6, expr: f < 30 ? 'grin' : f < 70 ? 'shock' : 'grin', armR: ARM.holdHi, propR: 'sandwich', armL: f < 70 ? ARM.hip : ARM.point });
      add(puff('lp', f, 30, [0, 0.3, 0], 2.4, 14)); add(burst('lb', f, 30, [0, 0.4, 0], 2.6, '#fff3b0'));
      add(title(S, f, 'wi', 'WHAT IF...?', 4, 29, '#ffe066', 0.26)); add(title(S, f, 'tt', 'STRAIGHT THROUGH', 40, 92, '#ffffff', 0.26)); break; }
    case 'cut1':
      add(ch('mini', OUT.leo, f, [CX, R + 0.05, 0.3], { h: 0.9, expr: 'grin', armR: ARM.wave, armL: ARM.hip, blob: false }));
      add(title(S, f, 'na', 'NO AIR. NO HEAT.', 110, 190, '#9fd4ff', 0.28)); add(title(S, f, '42', '42 MINUTES', 196, 253, '#ffe066', 0.28)); break;
    case 'jump': {
      const t = Math.max(0, (f - 262) / 30), y = -4.9 * t * t, hop = f < 262 ? 0.35 * Math.sin(Math.PI * (f - 254) / 8) : 0;
      leo({ x: f < 258 ? lerp(0.9, 0.2, (f - 254) / 4) : 0, z: f < 258 ? lerp(1.4, 0.4, (f - 254) / 4) : 0, y: y + hop, expr: 'shock', armR: ARM.up, armL: ARM.up, propR: null, blob: false, roll: Math.sin(f * 0.3) * 0.2, yaw: f >= 262 ? 'full' : undefined });
      add(clock(S, f, 'T+0:01', 287, 328)); add(title(S, f, '5m', '5 METERS', 290, 328, '#ffffff', 0.2)); break; }
    case 'tube1': {
      leo({ x: TX, y: -0.55, expr: 'shock', armR: ARM.up, armL: ARM.up, blob: false, roll: 0.15 * Math.sin(f * 0.2) });
      for (let k = 0; k < 3; k++) add(fx('st' + k, [TX + (k - 1) * 0.9, 1.2 + ((f * 0.35 + k * 1.1) % 3) - 1.5, -0.6 + k * 0.4], 2.2, 'st' + k + (f % 4), (g) => drawStreaks(g, k * 7 + (f % 4)), { order: 3 }));
      if (f >= 361) { const by = lerp(-1.2, 3.2, win(f, 361, 417)); add(fx('bul', [TX + 1.0, by, 0.4], 0.7, 'bul', (g) => drawBullet(g), { soft: false, order: 4 })); }
      add(clock(S, f, 'T+5 MIN', 331, 417)); add(title(S, f, 'fb', 'FASTER THAN A BULLET', 363, 417, '#ffe066', 0.24)); break; }
    case 'center': {
      const y = fallY(w.u); add(ch('mini', OUT.leo, f, [CX, y - 0.45, 0.3], { h: 0.9, expr: 'shock', armR: ARM.up, armL: ARM.up, blob: false }));
      add(glow('cg', [CX, y, 0.2], 1.6, '255,240,190', 0.9)); add(fx('cs', [CX, y + 0.9, 0.25], 1.4, 'cs' + (f % 3), (g) => drawStreaks(g, f % 3), { order: 3 }));
      add(clock(S, f, 'T+21 MIN', 420, 556)); add(title(S, f, 'ks', '7.9 KM PER SECOND', 450, 556, '#ffe066', 0.24)); break; }
    case 'map': { const t = clamp(win(f, 562, 600)); add(fx('map', [CX + 40, 0, 0], 1.3, 'mp' + q(t, 0.05), (g) => drawMap(g, t), { res: [1024, 640], soft: false, order: 4 })); break; }
    case 'float': {
      const chase = f >= 783, sx = chase ? lerp(0.45, 0.8, ss(win(f, 783, 834))) : 0.45 + 0.04 * Math.sin(f * 0.1);
      leo({ x: TX - 0.15 + (chase ? 0.15 * win(f, 783, 834) : 0), y: -0.4 + 0.1 * Math.sin(f * 0.05), expr: chase ? 'grin' : f < 711 ? 'relief' : 'smile', armR: chase ? ARM.reach : ARM.shrug, armL: ARM.shrug, blob: false, roll: 0.1 * Math.sin(f * 0.04) });
      if (f >= 700) add(fx('sw', [TX + sx, 1.35 + 0.08 * Math.sin(f * 0.13), 0.5], 0.42, 'sw' + q(Math.sin(f * 0.05) * 0.4, 0.05), (g) => drawSandwich(g, Math.sin(f * 0.05) * 0.4), { soft: false, order: 6 }));
      add(title(S, f, 'wl', 'WEIGHTLESS', 675, 780, '#9fd4ff', 0.25)); add(title(S, f, 'ch', 'CHASE!', 786, 834, '#ffe066', 0.25)); break; }
    case 'flip': {
      const y = fallY(w.u); add(ch('mini', OUT.leo, f, [CX, y - 0.45, 0.3], { h: 0.9, expr: f < 964 ? 'nervous' : 'grin', armR: ARM.up, armL: ARM.up, blob: false }));
      if (f < 990) add(fx('ar', [CX + 1.2, y - 0.2, 0.3], 1.3, 'ar', (g) => drawArrowDown(g), { order: 4, roll: Math.PI }));
      add(title(S, f, 'gf', 'GRAVITY FLIPS', 838, 960, '#ff7060', 0.26)); add(clock(S, f, 'T+42 MIN', 966, 1006)); break; }
    case 'popout': {
      const y = f < 1040 ? lerp(-2.4, 0.0, easeOut(win(f, 1007, 1040))) : f < 1108 ? 0 : lerp(0, -2.6, easeIn(win(f, 1108, 1119)));
      add(ch('leo', OUT.leo, f, [OS, y, 0], { expr: f < 1074 ? 'shock' : 'grin', armR: f >= 1074 ? ARM.wave : ARM.up, armL: ARM.up, wave: f >= 1074 ? Math.sin(f * 0.6) : undefined, blob: false }));
      add(puff('pp', f, 1009, [OS, 0.4, 0.3], 2.0, 14)); add(title(S, f, 'os', 'OTHER SIDE!', 1012, 1072, '#ffe066', 0.26)); add(title(S, f, 'hi', 'HI! BYE!', 1076, 1119, '#ffffff', 0.26)); break; }
    case 'any': {
      for (let i = 0; i < w.chords; i++) { const c = [[0.9, 1.6], [-0.6, -2.6], [2.0, 3.4]][i], ang = c[0], d = c[1];
        const px = CX + d * Math.cos(ang) + 0, py = d * Math.sin(ang); add(mark('lab' + i, '42 MIN', f, [1170, 1190, 1210][i], 1296, [px, py + 0.6, 0.6], 1.6, '#ffe066')); }
      add(mark('lab3', '42 MIN', f, 1150, 1296, [CX + 0.9, 3.4, 0.6], 1.6, '#ffe066'));
      add(title(S, f, 'ac', 'ANY TWO CITIES', 1163, 1296, '#ffffff', 0.3)); break; }
    case 'orbit': {
      const ph = lerp(-0.12, 0.1, (f - 1297) / 132), x = SP + 5.0 * Math.sin(ph), y = -5.2 + 5.0 * Math.cos(ph);
      add(ch('astro', OUT.leoSuit, f, [x, y - 0.4, 0.8], { h: 1.5, expr: f < 1384 ? 'smile' : 'grin', armR: ARM.wave, armL: ARM.hip, wave: Math.sin(f * 0.3), blob: false, roll: -ph }));
      add(glow('sun', [SP - 7.5, -1.3, -3], 7, '255,200,120', 1));
      add(title(S, f, 'nf', 'NOT FLOATING...', 1300, 1348, '#ffffff', 0.27)); add(title(S, f, 'ft', 'FALLING!', 1351, 1382, '#ffe066', 0.27)); add(title(S, f, 'mg', 'MISSING THE GROUND', 1385, TOTAL, '#ffe066', 0.27)); break; }
    case 'thumb': add(ch('leo', OUT.leo, 9000, [0.4, 0, 1.5], { expr: 'shock', armR: ARM.point, armL: ARM.up, still: true, noBlink: true })); add(glow('tg', [0, 0.2, 0], 3, '255,170,90', 0.9)); break;
  }
  return A;
};
export const lookAt = (f) => ({ flash: 0 });
