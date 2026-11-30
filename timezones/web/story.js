// "Why Do We Have Time Zones?" (long-form, 16:9): shots, cameras, actors, fx, transitions, cinematic look.
import { camFromKeys, ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble, drawBulb, drawPaper, crowd } from './cast.js';

export const TOTAL = 5893;
export const FLASHES = [];
export const STING = 5747;
export const TRANSITIONS = [[62, 'whip'], [191, 'zoom'], [240, 'whip'], [275, 'whip'], [363, 'iris'], [440, 'whip'], [516, 'whip'], [602, 'whip'], [660, 'punch'], [719, 'dive'],
  [889, 'whip'], [1114, 'zoom'], [1273, 'zoom'], [1339, 'whip'], [1459, 'whip'], [1558, 'dive'], [1657, 'whip'], [1817, 'dive'], [1943, 'whip'], [1990, 'whip'], [2046, 'zoom'],
  [2155, 'punch'], [2229, 'dive'], [2323, 'whip'], [2442, 'whip'], [2554, 'zoom'], [2623, 'punch'], [2681, 'whip'], [2752, 'whip'], [2837, 'whip'], [2892, 'dive'], [3017, 'zoom'],
  [3297, 'dive'], [3474, 'whip'], [3729, 'punch'], [3753, 'punch'], [3780, 'punch'], [3807, 'punch'], [3838, 'zoom'], [3944, 'whip'], [4094, 'whip'], [4183, 'punch'], [4268, 'whip'],
  [4321, 'zoom'], [4501, 'whip'], [4626, 'dive'], [4773, 'whip'], [4947, 'whip'], [5014, 'punch'], [5064, 'whip'], [5192, 'dive'], [5372, 'punch'], [5488, 'zoom'], [5657, 'whip'],
  [5702, 'whip'], [5747, 'iris'], [5805, 'punch']];
const AX = -150, LX = 150, HX = 300, IX = 450, CX = 600, WX = 750;
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const LIN = { ease: (t) => t };
const SUN = { bloom: 0.6, rays: 0.8, sunUV: [0.8, 0.92], dust: 0.3, warm: 0.45 };
const DAY = { bloom: 0.5, rays: 0.6, sunUV: [0.85, 0.95], dust: 0.2, warm: 0.3 };
const IN = { bloom: 0.6, dust: 0.8, warm: 0.4 };
const FOG = { bloom: 0.6, dust: 0.4, warm: 0.1 };
const DUSK = { bloom: 0.7, rays: 0.7, sunUV: [0.75, 0.6], dust: 0.3, warm: 0.5 };
const noDof = () => ({ c: 0 });
// board push-in: board centre (bx, by, bz)
const board = (a, b, bx, by, bz, d0 = 4.6, d1 = 4.1) => [C(a, [bx, by, bz + d0], [bx, by, bz], 40), C(b, [bx, by, bz + d1], [bx, by, bz], 40)];
const SH = (id, a, b, light, at, fx, cam, o = {}) => ({ id, a, b, light, at, span: o.span || 14, fx, cam, kicks: o.kicks, dof: noDof });
const BI = [AX, 2.6, -2.84], BC = [CX, 2.9, -2.84], BW = [WX, 3.2, -2.84];

export const SHOTS = [
  SH('wall', 0, 61, 'lab', [HX, 1, -1], IN, [C(0, [HX - 1.5, 2.2, 6.5], [HX, 3.3, -2.8], 50), C(61, [HX + 0.5, 2.6, 5.2], [HX, 3.3, -2.8], 50)]),
  SH('two', 62, 190, 'lab', [AX, 1, -1], IN, board(62, 190, ...BI)),
  SH('trainT', 191, 239, 'day', [LX, 1, 0], DAY, [C(191, [LX + 9, 0.6, 7.5], [LX + 2, 1.6, 0], 50), C(239, [LX + 7, 0.7, 6.5], [LX + 2, 1.7, 0], 50)], { span: 24 }),
  SH('typo', 240, 274, 'fog', [IX + 3, 1, -1], FOG, [C(240, [IX + 3.6, 2.4, 1.9], [IX + 3.6, 2.4, -1.43], 40), C(274, [IX + 3.6, 2.4, 1.6], [IX + 3.6, 2.4, -1.43], 40)]),
  SH('grumpy', 275, 362, 'fog', [IX, 1, -1], FOG, [C(275, [IX + 1.3, 1.7, 4.2], [IX + 1.0, 1.7, -1.0], 40), C(362, [IX + 1.1, 1.6, 3.4], [IX + 1.0, 1.7, -1.0], 38, { roll: 3 })]),
  SH('back', 363, 439, 'golden', [0, 2, 0], SUN, [C(363, [0, 12, 22], [0, 4, -3], 50), C(439, [1, 3.0, 14], [0, 4.5, -3], 50)], { span: 26 }),
  SH('noofficial', 440, 515, 'golden', [0, 1, 2], SUN, [C(440, [-1, 1.6, 9.5], [0, 2.4, 1], 45), C(515, [0.5, 1.6, 8.6], [0, 2.4, 1], 45)], { span: 18 }),
  SH('sunclock', 516, 601, 'golden', [2, 1, 1], SUN, [C(516, [5.5, 1.0, 7.5], [2.2, 3.4, -2], 45), C(601, [4.8, 0.9, 6.8], [1.8, 3.8, -2], 45)], { span: 18 }),
  SH('noon', 602, 718, 'day', [0, 2, 0], DAY, [C(602, [0, 1.4, 12], [0, 6.6, -3.35], 45), C(718, [0, 2.2, 9.5], [0, 6.6, -3.35], 42)], { span: 24 }),
  SH('problem', 719, 888, 'lab', [AX, 1, -1], IN, board(719, 888, ...BI)),
  SH('three', 889, 1113, 'lab', [AX, 1, -1], IN, board(889, 1113, ...BI, 4.4, 4.0)),
  SH('nobody', 1114, 1272, 'golden', [0, 1, 2], SUN, [C(1114, [-3, 1.4, 9], [0, 1.8, 1.5], 45), C(1272, [2.5, 1.4, 8.6], [0, 1.8, 1.5], 45)], { span: 18 }),
  SH('railroads', 1273, 1338, 'day', [LX, 1, 0], DAY, [C(1273, [LX + 24, 1.0, 2.2], [LX + 10, 1.8, 0], 45), C(1338, [LX + 24, 1.2, 2.6], [LX + 14, 1.9, 0], 45)], { span: 26, kicks: [[1300, 0.06]] }),
  SH('travel', 1339, 1458, 'day', [LX, 1, 0], DAY, [C(1339, [LX - 99, 2.2, 10], [LX - 100, 1.8, 0], 45), C(1458, [LX - 39.5, 2.4, 10], [LX - 40.5, 1.8, 0], 45, LIN)], { span: 30 }),
  SH('stations', 1459, 1557, 'day', [LX, 1, 0], DAY, [C(1459, [LX - 40, 2.6, 12.5], [LX - 40, 1.9, 0], 45), C(1557, [LX + 9, 2.6, 12.5], [LX + 9, 1.9, 0], 45, LIN)], { span: 30 }),
  SH('noons', 1558, 1656, 'lab', [AX, 1, -1], IN, board(1558, 1656, ...BI)),
  SH('standards', 1657, 1816, 'lab', [AX, 1, -1], IN, board(1657, 1816, ...BI, 4.7, 4.0)),
  SH('hallwall', 1817, 1942, 'lab', [HX, 1, -1], IN, [C(1817, [HX - 3, 2.4, 5.6], [HX - 2.5, 3.2, -2.8], 45), C(1942, [HX + 2.5, 2.4, 5.6], [HX + 2.5, 3.2, -2.8], 45)]),
  SH('missed', 1943, 1989, 'lab', [HX, 1, 0], IN, [C(1943, [HX - 1, 1.5, 7.5], [HX, 1.8, 0], 45, { roll: -3 }), C(1989, [HX + 1, 1.5, 7], [HX, 1.8, 0], 45, { roll: 3 })]),
  SH('nosense', 1990, 2045, 'lab', [HX, 1, 0], IN, [C(1990, [HX + 0.3, 1.7, 5.4], [HX, 1.9, 0.8], 40), C(2045, [HX + 0.3, 1.7, 4.8], [HX, 1.9, 0.8], 40)]),
  SH('collide', 2046, 2154, 'day', [LX, 1, 0], DAY, [C(2046, [LX, 3, 22], [LX, 1.5, 0], 45), C(2154, [LX, 2.0, 15], [LX, 1.6, 0], 45, { roll: 2 })], { span: 30, kicks: [[2148, 0.08]] }),
  SH('rightway', 2155, 2228, 'day', [LX, 1, 0], DAY, [C(2155, [LX, 1.6, 8.5], [LX, 1.6, 0], 45), C(2228, [LX, 1.6, 7.4], [LX, 1.6, 0], 45, { roll: -2 })], { span: 16 }),
  SH('ireland', 2229, 2322, 'fog', [IX, 1, -1], FOG, [C(2229, [IX - 6, 3.5, 12], [IX, 1.6, -1], 45), C(2322, [IX - 3, 2.4, 9], [IX, 1.6, -1], 45)], { span: 18 }),
  SH('fleming', 2323, 2441, 'fog', [IX, 1, -1], FOG, [C(2323, [IX + 0.2, 1.5, 6], [IX + 0.2, 1.7, -0.6], 40), C(2441, [IX + 0.4, 1.4, 5], [IX + 0.2, 1.7, -0.6], 40)]),
  SH('waited', 2442, 2553, 'fog', [IX, 1, -1], FOG, [C(2442, [IX - 1.0, 1.8, 6.4], [IX - 1.6, 2.0, -1.6], 42), C(2553, [IX - 1.3, 1.8, 5.6], [IX - 1.6, 2.0, -1.6], 42)]),
  SH('timetable', 2554, 2680, 'fog', [IX + 3, 1, -1], FOG, [C(2554, [IX + 3.6, 2.4, 1.9], [IX + 3.6, 2.4, -1.43], 40), C(2680, [IX + 3.6, 2.4, 1.5], [IX + 3.6, 2.4, -1.43], 40)]),
  SH('left', 2681, 2751, 'fog', [IX, 1, 2], FOG, [C(2681, [IX - 8, 1.2, 4.5], [IX + 10, 1.2, 2.6], 45), C(2751, [IX - 7, 1.3, 4.8], [IX + 10, 1.3, 2.6], 45)], { span: 22 }),
  SH('stuck', 2752, 2836, 'fog', [IX, 1, -1], FOG, [C(2752, [IX + 0.6, 1.5, 4.8], [IX + 0.6, 1.5, -1.0], 40, { roll: -3 }), C(2836, [IX + 0.6, 1.5, 4.2], [IX + 0.6, 1.5, -1.0], 40, { roll: 3 })]),
  SH('complain', 2837, 2891, 'fog', [IX, 1, -1], FOG, [C(2837, [IX + 0.6, 1.6, 4.4], [IX + 0.6, 1.7, -1.0], 38), C(2891, [IX + 0.6, 1.6, 4.0], [IX + 0.6, 1.7, -1.0], 38)]),
  SH('design', 2892, 3016, 'lab', [AX, 1, -1], IN, [C(2892, [AX + 0.8, 2.2, 3.8], [AX + 0.8, 2.3, -2.8], 45), C(3016, [AX + 0.5, 2.4, 3.2], [AX + 0.5, 2.4, -2.8], 45)]),
  SH('slices', 3017, 3296, 'lab', [AX, 1, -1], IN, board(3017, 3296, ...BI, 4.6, 3.9)),
  SH('namerica', 3297, 3473, 'lab', [CX, 1, 0], IN, [C(3297, [CX - 4, 1.8, 6.5], [CX, 1.5, 0.4], 45), C(3473, [CX + 3, 1.8, 6.2], [CX, 1.5, 0.4], 45)]),
  SH('chicago', 3474, 3728, 'lab', [CX, 1, 0], IN, [C(3474, [CX, 3.6, 8.5], [CX, 2.2, -1], 45), C(3728, [CX, 2.6, 6.4], [CX, 2.5, -2], 45)]),
  SH('zones', 3729, 3837, 'lab', [CX, 1, 0], IN, board(3729, 3837, ...BC, 4.4, 4.0)),
  SH('nov18', 3838, 3943, 'day', [0, 2, 0], DAY, [C(3838, [-1.5, 2.0, 9.2], [0, 5.2, -3], 45), C(3943, [-0.5, 2.5, 7.6], [0, 5.8, -3], 45)], { span: 24 }),
  SH('noon2', 3944, 4093, 'day', [0, 5, -2], DAY, [C(3944, [1.6, 5.2, 5.0], [0, 6.4, -3.35], 42), C(4093, [0.9, 5.6, 4.2], [0, 6.5, -3.35], 42)], { span: 16 }),
  SH('bells', 4094, 4182, 'day', [0, 6, -4], DAY, [C(4094, [0, 7.2, 3.2], [0, 8.2, -5], 42, { roll: -3 }), C(4182, [0.4, 7.4, 2.6], [0, 8.2, -5], 42, { roll: 3 })], { span: 16 }),
  SH('twonoons', 4183, 4267, 'day', [0, 1, 2], DAY, [C(4183, [0, 1.4, 10], [0, 2.4, 1], 45), C(4267, [0, 1.6, 9], [0, 2.5, 1], 45)], { span: 18 }),
  SH('unhappy', 4268, 4320, 'golden', [0, 1, 2], SUN, [C(4268, [-1.5, 1.2, 7], [0, 1.8, 1.5], 42, { roll: -3 }), C(4320, [1.0, 1.2, 6.6], [0, 1.8, 1.5], 42, { roll: 3 })], { span: 18 }),
  SH('paper', 4321, 4500, 'golden', [0, 1, 2], SUN, [C(4321, [0, 2.2, 7.5], [0, 2.2, 2], 40), C(4500, [0, 2.2, 6.6], [0, 2.2, 2], 40)], { span: 18 }),
  SH('refuse', 4501, 4625, 'golden', [0, 1, 2], SUN, [C(4501, [1.5, 1.0, 7.5], [0, 2.0, 1.5], 42), C(4625, [-0.5, 1.0, 6.8], [0, 2.0, 1.5], 42)], { span: 18 }),
  SH('washington', 4626, 4772, 'lab', [WX, 1, 0], IN, [C(4626, [WX, 4.5, 12], [WX, 2.2, -1], 50), C(4772, [WX - 2, 2.6, 9], [WX, 2.4, -1], 50)], { span: 18 }),
  SH('greenwich', 4773, 4946, 'lab', [WX, 1, -1], IN, board(4773, 4946, ...BW, 4.4, 4.0)),
  SH('tally', 4947, 5063, 'lab', [WX + 3, 1, -1], IN, [C(4947, [WX + 3.8, 3.2, 1.6], [WX + 3.8, 3.2, -2.84], 40), C(5063, [WX + 3.8, 3.2, 1.2], [WX + 3.8, 3.2, -2.84], 40)]),
  SH('france', 5064, 5191, 'lab', [WX, 1, 1], IN, [C(5064, [WX - 1.2, 1.7, 7.0], [WX - 1.2, 1.8, 2.4], 40), C(5191, [WX - 1.0, 1.7, 6.2], [WX - 1.2, 1.8, 2.4], 40)]),
  SH('usgov', 5192, 5371, 'lab', [AX, 1, -1], IN, board(5192, 5371, ...BI, 4.7, 4.0)),
  SH('late', 5372, 5487, 'lab', [AX, 1, -1], IN, board(5372, 5487, ...BI, 4.1, 3.9)),
  SH('modern', 5488, 5656, 'lab', [AX, 1, -1], IN, [C(5488, [AX + 1.2, 2.2, 5.0], [AX + 0.9, 2.3, -2.8], 45), C(5656, [AX + 0.9, 2.3, 4.4], [AX + 0.8, 2.35, -2.8], 45)]),
  SH('sun', 5657, 5701, 'day', [0, 2, 0], DAY, [C(5657, [0, 1.2, 12], [0, 8, -3], 50), C(5701, [0, 1.2, 11], [0, 9, -3], 50)], { span: 24 }),
  SH('rail', 5702, 5746, 'day', [LX, 1, 0], DAY, [C(5702, [LX + 6, 0.8, 7], [LX, 1.6, 0], 45), C(5746, [LX + 5, 0.9, 6.4], [LX, 1.7, 0], 45)], { span: 24 }),
  SH('ending', 5747, 5804, 'stage', [LX, 1, 0], DUSK, [C(5747, [LX - 78, 1.6, 12], [LX - 70, 2.0, 0], 45), C(5804, [LX - 60, 2.0, 12], [LX - 52, 2.2, 0], 45, LIN)], { span: 30 }),
  SH('final', 5805, TOTAL - 1, 'stage', [LX, 1, 0], DUSK, [C(5805, [LX - 60, 2.0, 12], [LX - 52, 2.2, 0], 45), C(TOTAL, [LX - 44, 7, 20], [LX - 30, 2.8, 0], 45)], { span: 30 }),
  SH('thumb', 9000, 9000, 'lab', [HX, 1, -1], IN, [C(9000, [HX + 0.2, 1.9, 3.6], [HX, 2.6, -2.8], 50)]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];

const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, propL: o.propL, propR: o.propR,
    tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, flipX: o.flipX };
  const key = JSON.stringify([who.seed, s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.wave != null ? q(s.wave, 0.1) : null, s.flipX]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.dy || 0), pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), blobW: o.blobW };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5 });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04), (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }); };
const mark = (id, txt, f, a, b, pos, h = 0.45, col = '#ffffff') => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'm' + txt + q(s, 0.1), (g) => drawText(g, txt, { col, font: `bold ${Math.min(300, Math.round(720 / Math.max(1, txt.length)))}px Georgia, serif` })); };
const bubble = (id, txt, f, a, b, pos, h = 1.0) => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'bb' + txt + q(s, 0.1), (g) => drawBubble(g, txt), { soft: false }); };
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); return [lerp(c.pos[0], c.look[0], t) + dx, lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)]; };
// a screen-top title mark: on the look line, above centre
const title = (S, f, id, txt, a, b, col = '#ffe066', dy = 1.0, t = 0.5, size = null) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t; const vh = 2 * d * Math.tan(c.fov * Math.PI / 360);
  return mark(id, txt, f, a, b, onLine(S, f, t, vh * 0.3 * dy), size ?? Math.min(vh * 1.778 * 0.75, vh * 0.32 * Math.max(4, txt.length) / 1.3), col); };
const walk = (f) => (Math.floor(f / 6) % 2 ? ARM.point : ARM.hip);

export const worldAt = (f) => {
  const S = shotAt(f), id = S.id;
  let info = { mode: 'two', t: 0 };
  if (id === 'two') info = { mode: 'two', t: f > 111 ? 1 : 0 };
  if (id === 'problem') info = { mode: 'arc', t: q(ss(win(f, 749, 880)), 0.01) };
  if (id === 'three') info = { mode: 'three', t: f < 937 ? 0.34 : f < 1041 ? 0.67 : 1 };
  if (id === 'noons') info = { mode: 'noons', t: q(ss(win(f, 1565, 1640)), 0.02) };
  if (id === 'standards') info = { mode: 'standards', t: q(ss(win(f, 1693, 1800)), 0.02) };
  if (id === 'design') info = { mode: 'globe', t: 0 };
  if (id === 'slices') info = { mode: 'globe', t: q(ss(win(f, 3025, 3170)), 1 / 24), same: f > 3185 ? 1 : 0 };
  if (id === 'chicago' || id === 'namerica') info = { mode: 'us', k: 0 };
  if (id === 'zones') info = { mode: 'us', k: f < 3753 ? 1 : f < 3780 ? 2 : f < 3807 ? 3 : 4 };
  if (id === 'washington') info = { mode: 'greenwich', t: 0 };
  if (id === 'greenwich' || id === 'tally' || id === 'france') info = { mode: 'greenwich', t: q(ss(win(f, 4790, 4900)), 0.02) };
  if (id === 'usgov') info = { mode: 'year', t: q(ss(win(f, 5250, 5360)), 0.01) };
  if (id === 'late') info = { mode: 'year', t: 1 };
  if (id === 'modern') info = { mode: 'world', t: q((f - 5488) / 200, 0.05) };
  // trains (local x on the railway, B faces -x)
  let ta = -200, tb = 200;
  if (id === 'trainT') ta = lerp(-14, 20, (f - 191) / 48);
  if (id === 'railroads') ta = lerp(-8, 12, easeOut((f - 1273) / 65));
  if (id === 'travel') ta = lerp(-100, -40.5, (f - 1339) / 119);
  if (id === 'stations') ta = lerp(-40, 9, (f - 1459) / 98);
  if (id === 'collide') { const k = easeOut(win(f, 2046, 2150)); ta = lerp(-40, -6, k); tb = lerp(40, 6, k); }
  if (id === 'rightway') { ta = -6; tb = 6; }
  if (id === 'rail') ta = lerp(-30, 30, (f - 5702) / 44);
  if (id === 'ending' || id === 'final') ta = lerp(-80, -20, (f - 5747) / (TOTAL - 5747));
  // clocks
  const hall = [12.0, 11.85, 12.3, 11.6, 12.45, 11.95].map((h) => h + f / 30 / 3600 * 60);
  let town = 11.9 + f / 30 / 3600;
  if (id === 'noon') town = lerp(11.85, 12, ss(win(f, 610, 660)));
  if (id === 'nov18') town = 11.97;
  if (id === 'noon2') town = f < 4008 ? 12 : f < 4042 ? 12 : f < 4055 ? lerp(12, 11.75, ss(win(f, 4042, 4054))) : 11.75 + (f - 4055) / 30 / 3600;
  if (id === 'bells' || id === 'twonoons') town = 12;
  let irish = 17.4;
  if (id === 'waited') irish = lerp(17.4, 23.0, ss(win(f, 2442, 2553)));
  if (id === 'stuck' || id === 'complain') irish = lerp(23, 29.6, ss(win(f, 2752, 2836)));
  const tt = id === 'timetable' ? (f < 2623 ? 1 : 2) : id === 'typo' ? 1 : 0;
  const bell = id === 'bells' ? 0.6 * Math.sin((f - 4094) * 0.35) * Math.exp(-Math.max(0, f - 4160) / 20) : 0;
  const tally = id === 'tally' ? [Math.min(22, Math.max(0, Math.floor((f - 4955) / 2))), f >= 5014 ? 1 : 0] : id === 'france' ? [22, 1] : [0, 0];
  return { info, ta, tb, hall, town, irish, tt, bell, tally };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  switch (S.id) {
    case 'wall': add(title(S, f, 'tw', 'WHAT TIME IS IT?', 8, 61, '#ffffff', 1.25)); break;
    case 'two': break;
    case 'trainT': add(puff('st', f, 200, [LX + 1.8, 3.6, 0], 1.6, 20)); add(title(S, f, 'tr', 'TRAINS', 194, 239)); break;
    case 'typo': break;
    case 'grumpy':
      add(ch('fl', OUT.fleming, f, [IX + 1.0, 0.6, -0.9], { expr: 'stern', armR: ARM.holdHi, propR: 'pocketwatch', armL: ARM.hip, facing: 0 }));
      add(title(S, f, 'ge', 'ONE GRUMPY ENGINEER', 285, 362, '#ffffff', 1.25));
      break;
    case 'back': add(title(S, f, 'e1', 'THE EARLY 1800s', 372, 439)); break;
    case 'noofficial':
      [crowd(1), crowd(2), crowd(3), crowd(4)].forEach((w, i) => add(ch('t' + i, w, f, [-2.4 + i * 1.6, 0, 1.4 + (i % 2) * 0.6], { expr: i % 2 ? 'nervous' : 'neutral', armR: ARM.shrug, armL: ARM.shrug, facing: i < 2 ? 1 : -1 })));
      add(title(S, f, 'no', 'NO OFFICIAL TIME', 458, 515, '#ffe066', 1.2));
      break;
    case 'sunclock':
      add(ch('cm', OUT.clockman, f, [2.6, 0, 1.8], { expr: 'smile', armR: ARM.up, armL: ARM.hip, facing: -1 }));
      add(title(S, f, 'sb', 'SET BY THE SUN', 525, 601, '#ffe066', 1.2));
      break;
    case 'noon': add(title(S, f, 'nn', 'NOON!', 662, 718, '#ffe066', 1.0, 0.5)); add(burst('nb', f, 662, [0, 6.6, -3.0], 3.2, '#ffe066')); add(mark('si', 'SIMPLE.', f, 694, 718, onLine(S, f, 0.4, -1.1), 2.2, '#ffffff')); break;
    case 'problem': add(title(S, f, 'pr', 'THE PROBLEM?', 722, 760, '#ff7060', 1.2, 0.3)); break;
    case 'three': break;
    case 'nobody':
      [crowd(5), crowd(6), crowd(2)].forEach((w, i) => add(ch('n' + i, w, f, [-2 + i * 2, 0, 1.6], { expr: i === 1 ? 'relief' : 'smile', armR: ARM.hip, armL: ARM.hip, facing: 0, phase: f * 0.05 })));
      add(title(S, f, 'nc', 'NOBODY CARED', 1162, 1272, '#ffffff', 1.2));
      break;
    case 'railroads': add(puff('rp', f, 1280, [LX + 12, 3.8, 0], 3.0, 24)); add(title(S, f, 'rr', 'THE RAILROADS!', 1290, 1338)); break;
    case 'travel': add(puff('tp', f, 1345 + 18 * Math.floor((f - 1345) / 18), [LX - 98.2 + (f - 1339) * 0.5, 3.8, 0], 2.0, 18)); add(title(S, f, 'hm', 'HUNDREDS OF MILES A DAY', 1350, 1458, '#ffe066', 1.2)); break;
    case 'stations': add(title(S, f, 'es', 'EVERY STATION, ITS OWN TIME', 1470, 1557, '#ffffff', 1.25)); break;
    case 'standards': add(title(S, f, 'e8', 'THE 1880s', 1660, 1700, '#ffffff', 1.25, 0.3)); break;
    case 'hallwall':
      add(ch('co', OUT.conductor, f, [lerp(HX - 3.2, HX + 2.6, (f - 1817) / 125), 0.1, -0.6], { expr: 'stern', armR: ARM.point, armL: ARM.hip, facing: 0 }));
      add(title(S, f, 'op', 'ONE CLOCK PER RAILROAD', 1892, 1942, '#ffe066', 0.95));
      break;
    case 'missed':
      [crowd(7), crowd(8), crowd(3)].forEach((w, i) => add(ch('m' + i, w, f, [HX - 4 + ((f - 1943) * 0.07 + i * 2.2), 0.1, 0.8 + i * 0.4], { expr: 'shock', armR: ARM.up, armL: walk(f + i * 3), propL: i === 0 ? 'suitcase' : undefined, facing: 1, dy: 0.08 * Math.abs(Math.sin(f * 0.5 + i)) })));
      add(title(S, f, 'mt', 'MISSED TRAINS', 1946, 1989, '#ff7060', 1.2));
      break;
    case 'nosense':
      add(ch('ps', crowd(6), f, [HX, 0.1, 0.8], { expr: 'dazed', armR: ARM.holdHi, propR: 'timetable', armL: ARM.chin, facing: 0 }));
      add(bubble('qq', '???', f, 1996, 2045, onLine(S, f, 0.55, 0.55, 0.75), 0.8));
      break;
    case 'collide': add(title(S, f, 'st', 'SAME TRACK!', 2080, 2154, '#ff7060', 1.2)); add(puff('cp', f, 2146, [LX, 1.6, 0.4], 3.4, 20)); break;
    case 'rightway':
      add(ch('c1', OUT.conductor, f, [LX - 1.2, 0, 1.6], { expr: 'stern', armR: ARM.point, armL: ARM.hip, facing: 1 }));
      add(ch('c2', OUT.conductor, f, [LX + 1.2, 0, 1.6], { expr: 'stern', armR: ARM.point, armL: ARM.hip, facing: -1, flipX: true }));
      add(title(S, f, 'my', 'MY RIGHT OF WAY!', 2160, 2228, '#ffffff', 1.25));
      break;
    case 'ireland': add(title(S, f, 'ir', 'IRELAND', 2244, 2322, '#ffffff', 0.85)); add(title(S, f, 'i7', '1876', 2270, 2322, '#ffe066', 0.1)); break;
    case 'fleming':
      add(ch('fl', OUT.fleming, f, [IX + 0.2, 0.6, -0.6], { expr: 'smile', armR: ARM.hold, propR: 'suitcase', armL: ARM.hip, facing: 0 }));
      add(title(S, f, 'sf', 'SANDFORD FLEMING', 2345, 2441, '#ffe066', 1.25));
      break;
    case 'waited':
      add(ch('fl', OUT.fleming, f, [IX - 1.0, 0.6, -0.8], { expr: f < 2472 ? 'neutral' : f < 2509 ? 'nervous' : 'pained', armR: f < 2509 ? ARM.holdHi : ARM.chin, propR: f < 2509 ? 'pocketwatch' : undefined, armL: ARM.hip, facing: -1 }));
      add(mark('w1', 'AND WAITED...', f, 2474, 2553, onLine(S, f, 0.55, 1.15), 1.4, '#ffffff'));
      break;
    case 'timetable': add(burst('tb', f, 2625, [IX + 3.6, 1.9, -1.35], 1.0, '#5fd16a')); break;
    case 'left': add(title(S, f, 'lm', 'IT LEFT THIS MORNING', 2690, 2751, '#ffe066', 1.2)); break;
    case 'stuck':
      add(ch('fl', OUT.fleming, f, [IX + 0.6, 0.6, -0.6], { expr: 'dazed', armR: ARM.hang, armL: ARM.hang, facing: 0 }));
      add(title(S, f, 'sh', 'STUCK FOR HOURS', 2760, 2836, '#ffffff', 1.25));
      break;
    case 'complain':
      add(ch('fl', OUT.fleming, f, [IX + 0.6, 0.6, -0.6], { expr: 'stern', armR: ARM.shake, armL: ARM.hip, facing: 0, dy: 0.05 * Math.abs(Math.sin(f * 0.6)) }));
      add(bubble('cb', '#@%!', f, 2842, 2891, onLine(S, f, 0.55, 0.9, 0.6), 0.8));
      break;
    case 'design':
      add(ch('fl', OUT.fleming, f, [AX + 2.6, 0.11, -1.6], { expr: 'grin', armR: ARM.point, armL: ARM.hip, facing: -1, flipX: true }));
      add(fx('bulb', [AX + 2.6, 2.75, -1.55], 0.7 * back(win(f, 2895, 2903)), 'bu' + q(back(win(f, 2895, 2903)), 0.1), (g) => drawBulb(g)));
      add(title(S, f, 'np', 'A NEW SYSTEM FOR THE PLANET', 2930, 3016, '#ffe066', -0.85));
      break;
    case 'slices': break;
    case 'namerica':
      [OUT.boss1, OUT.boss2, OUT.boss3].forEach((w, i) => add(ch('b' + i, w, f, [CX - 1.6 + i * 1.6, 0.11, -0.6], { expr: f > 3389 ? 'stern' : 'smile', armR: i === 1 && f > 3389 ? ARM.holdHi : ARM.hip, propR: i === 1 && f > 3389 ? 'pocketwatch' : undefined, armL: ARM.hip, facing: 0 })));
      add(title(S, f, 'tw', 'TIRED OF WAITING', 3395, 3473, '#ffffff', 1.25));
      break;
    case 'chicago':
      [OUT.boss1, OUT.boss2, OUT.boss3].forEach((w, i) => add(ch('b' + i, w, f, [CX - 1.6 + i * 1.6, 0.11, -0.6], { expr: f > 3600 ? 'grin' : 'stern', armR: i === 0 ? (Math.floor(f / 8) % 2 && f > 3600 && f < 3650 ? ARM.up : ARM.holdHi) : ARM.hip, propR: i === 0 ? 'gavel2' : undefined, armL: ARM.hip, facing: 0 })));
      add(title(S, f, 'ch', 'CHICAGO, 1883', 3480, 3600, '#ffe066', 1.3));
      add(title(S, f, '4z', 'FOUR TIME ZONES', 3640, 3728, '#ffe066', 1.3));
      break;
    case 'nov18': add(title(S, f, 'nv', 'NOVEMBER 18, 1883', 3845, 3943, '#ffe066', 1.2)); break;
    case 'noon2':
      add(ch('cm', OUT.clockman, f, [0.9, 4.6, -2.7], { expr: 'stern', armR: ARM.up, propR: 'wrench', armL: ARM.hip, facing: -1 }));
      add(mark('s1', 'STOP!', f, 4010, 4041, onLine(S, f, 0.5, 0.55, -0.7), 0.9, '#ff7060')); add(mark('s2', 'MOVE!', f, 4043, 4054, onLine(S, f, 0.5, 0.55, -0.7), 0.9, '#ffe066')); add(mark('s3', 'GO!', f, 4056, 4093, onLine(S, f, 0.5, 0.55, -0.7), 0.9, '#5fd16a'));
      break;
    case 'bells': add(mark('d1', 'DING!', f, 4124, 4150, onLine(S, f, 0.5, 0.6, -0.9), 1.0, '#ffe066')); add(mark('d2', 'DING!', f, 4152, 4182, onLine(S, f, 0.5, 0.6, 0.9), 1.0, '#ffe066')); break;
    case 'twonoons':
      [crowd(1), crowd(4), crowd(7)].forEach((w, i) => add(ch('tn' + i, w, f, [-2 + i * 2, 0, 1.6], { expr: 'dazed', armR: ARM.shrug, armL: ARM.chin, facing: 0 })));
      add(title(S, f, 'dn', 'THE DAY OF TWO NOONS', 4185, 4267, '#ffe066', 1.25)); add(burst('db', f, 4185, onLine(S, f, 0.5, 1.4), 3.0, '#ffe066'));
      break;
    case 'unhappy':
      [crowd(2), crowd(5), crowd(8)].forEach((w, i) => add(ch('u' + i, w, f, [-1.6 + i * 1.6, 0, 1.6], { expr: 'stern', armR: ARM.shake, armL: ARM.hip, facing: 0, dy: 0.05 * Math.abs(Math.sin(f * 0.4 + i)) })));
      add(title(S, f, 'nh', 'NOT HAPPY!', 4272, 4320, '#ff7060', 1.25));
      break;
    case 'paper': { const l = f < 4440 ? ['MARRY BY', 'RAILROAD TIME!'] : ['AND DIE BY', 'RAILROAD TIME!']; add(fx('np', [0, 2.2, 2.0], 3.4 * back(win(f, 4321, 4332)), 'np' + l[0] + q(back(win(f, 4321, 4332)), 0.1), (g) => drawPaper(g, ...l), { soft: false })); add(burst('pb', f, 4441, [0, 2.2, 1.9], 2.6)); break; }
    case 'refuse':
      add(ch('rf', crowd(3), f, [0, 0, 1.6], { expr: 'stern', armR: ARM.sign, propR: 'sunsign', armL: ARM.hip, facing: 0 }));
      add(title(S, f, 'nt', 'NO THANKS!', 4510, 4625, '#ffffff', 1.25));
      break;
    case 'washington':
      [OUT.delUS, OUT.delUK, OUT.delFR, OUT.boss2].forEach((w, i) => add(ch('d' + i, w, f, [WX - 3.4 + i * 2.2, 0.11, 0.4 + (i % 2) * 0.3], { expr: 'neutral', armR: ARM.hip, armL: ARM.hip, facing: 0 })));
      add(title(S, f, 'wa', 'WASHINGTON, 1884', 4652, 4772, '#ffe066', 1.3));
      break;
    case 'greenwich': add(mark('ln', 'LONDON', f, 4824, 4946, [WX + 0.0, 3.2 + 0.25, -2.7], 0.5, '#ffffff')); break;
    case 'tally': add(burst('ty', f, 5014, [WX + 4.6, 3.2, -2.7], 0.9, '#ff7060')); break;
    case 'france':
      add(ch('fr', OUT.delFR, f, [WX - 1.2, 0.11, 2.4], { expr: 'stern', armR: ARM.chin, armL: ARM.hip, facing: 0 }));
      add(mark('nn', 'NON!', f, 5068, 5108, onLine(S, f, 0.6, 0.7), 0.9, '#ff7060'));
      add(mark('pt', 'PARIS TIME', f, 5112, 5191, onLine(S, f, 0.6, 0.7), 1.3, '#ffe066'));
      break;
    case 'late': add(burst('lb', f, 5374, [AX, 2.6, -2.75], 2.6, '#ff7060')); break;
    case 'modern':
      add(ch('mo', OUT.modern, f, [AX + 2.6, 0.11, -1.4], { expr: 'smile', armR: ARM.holdHi, propR: 'phone', armL: ARM.hip, facing: -1 }));
      break;
    case 'sun': add(title(S, f, 'sf', "IT'S NOT THE SUN'S FAULT", 5660, 5701, '#ffffff', 0.95)); break;
    case 'rail': add(title(S, f, 'ir', "IT'S THE RAILROADS!", 5705, 5746, '#ffe066', 1.2)); break;
    case 'ending': add(title(S, f, 'tw', "THAT'S WHY", 5752, 5804, '#ffffff', 1.25)); break;
    case 'final': add(title(S, f, 'fs', 'FASTER THAN THE SUN', 5807, TOTAL, '#ffe066', 1.2)); add(burst('fb', f, 5807, onLine(S, f, 0.5, 2.0), 6, '#ffe066', 18)); break;
    case 'thumb':
      add(ch('fl', OUT.fleming, 9000, [HX + 2.3, 0.1, -0.2], { expr: 'shock', armR: ARM.up, armL: ARM.up, facing: 0, still: true, noBlink: true }));
      break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
