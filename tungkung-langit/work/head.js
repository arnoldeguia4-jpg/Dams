// Story timeline for "Tungkung Langit at Alunsina" (Panay Visayan myth, after F. Landa Jocano): the jealous goddess leaves; her necklace, comb
// and crown become the stars, moon and sun; thunder is Tungkung Langit crying for her. TOTAL 2107. No narration text on screen.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawSun, drawMoon, drawHalo, drawNight, drawSpark, drawTear, drawBolt, drawRain, drawCloud, drawSpirit, drawNecklace, drawComb, drawCrown, alJewels, alNeck, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { Z, THR, SX } from './world.js';

export const TOTAL = 2107;
export const MUSIC_STOP = 1735;
const IRIS_OUT = [2076, 2105];
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, Z], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const mcu = (a, b, x, o = {}) => [k(a, [x + (o.dx ?? 0.25), o.y ?? 1.6, Z + (o.d ?? 2.9)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r0 || 0 }), k(b, [x + (o.dx2 ?? o.dx ?? 0.1), o.y2 ?? o.y ?? 1.6, Z + (o.d ?? 2.9) - (o.push ?? 0.35)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r1 || 0 })];
const two = (a, b, o = {}) => [k(a, [o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.8)], [o.lx ?? 0, o.ly ?? 1.3, Z], o.fov ?? 40), k(b, [o.x2 ?? o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.8) - (o.push ?? 0.4)], [o.lx ?? 0, o.ly ?? 1.3, Z], o.fov ?? 40)];
const sky = (a, b, o = {}) => [k(a, [SX, 2.5, 10], [SX + (o.lx ?? 0), o.ly ?? 24, -100], o.fov ?? 44), k(b, [SX, 2.5, 9], [SX + (o.lx2 ?? o.lx ?? 0), o.ly2 ?? o.ly ?? 26, -100], o.fov2 ?? o.fov ?? 40, { ease: ss })];
export const SHOTS = [
  S('hook', 0, 143, 'rainy', sky(0, 143, { ly: 18, ly2: 22, fov: 48, fov2: 42 }), { at: [SX, 1, 0], span: 60, kicks: [[20, 0.06], [96, 0.05]] }),
  S('cry', 144, 215, 'rainy', mcu(144, 215, 0, { d: 2.8, push: 0.4 }), { kicks: [[150, 0.03]], dof: D([0, 1.5, Z]) }),
  S('noon', 216, 403, 'dim', [k(216, [-12, 14, 30], [-30, 8, -80], 46), k(403, [0.3, 2.4, Z + 7.5], [0, 1.6, Z], 44, { ease: ss })], { span: 50 }),
  S('tl', 404, 587, 'dim', mcu(404, 587, 0, { d: 3.3, push: 0.5, dx: -0.3, dx2: 0.15 }), { dof: D([0, 1.5, Z]) }),
  S('al', 588, 681, 'dim', mcu(588, 681, 0, { d: 2.9, push: 0.4, dx: 0.3, dx2: -0.1 }), { dof: D([0, 1.5, Z]) }),
  S('selos', 682, 865, 'dim', two(682, 865, { d: 5.2, push: 0.6 }), { dof: N0 }),
  S('huli', 866, 990, 'dim', two(866, 990, { d: 4.4, push: 0.4, x: -0.2, lx: -0.1 }), { l2: 'storm', lt: 0.3, kicks: [[928, 0.07]], dof: D([0, 1.5, Z]) }),
  S('away', 991, 1092, 'dim', two(991, 1092, { d: 5.0, push: 0.3, ly: 1.6 }), { l2: 'storm', lt: 0.3, kicks: [[993, 0.04]], dof: N0 }),
  S('dilim', 1093, 1284, 'dim', mcu(1093, 1284, 0, { d: 3.2, push: 0.5, y: 1.7, ly: 1.3 }), { dof: D([0, 1.4, Z]) }),
  S('bituin', 1285, 1402, 'dim', [k(1285, [0.3, 1.4, Z + 3.6], [0, 1.8, Z], 42), k(1402, [0.2, 1.2, Z + 4.4], [0, 4.5, Z - 6], 46, { ease: ss })], { dof: N0 }),
  S('buwan', 1403, 1474, 'moonlit', [k(1403, [0.2, 1.3, Z + 4.4], [0, 3.6, Z - 6], 44), k(1474, [0.2, 1.3, Z + 4.2], [-0.8, 4.6, Z - 6], 44)], { dof: N0 }),
  S('araw', 1475, 1552, 'moonlit', [k(1475, [0.2, 1.3, Z + 4.2], [0.6, 4.2, Z - 6], 44), k(1552, [0.2, 1.4, Z + 4.6], [0.8, 4.4, Z - 6], 44)], { l2: 'heaven', lt: 0, dof: N0 }),
  S('hope', 1553, 1676, 'heaven', mcu(1553, 1676, 0, { d: 3.4, push: 0.5, y: 1.3, ly: 1.75 }), { dof: D([0, 1.5, Z]) }),
  S('wala', 1677, 1734, 'dusk', [k(1677, [1.2, 2.6, Z + 7.0], [0, 1.4, Z], 44), k(1734, [1.0, 2.8, Z + 8.0], [0, 1.4, Z], 44)], { dof: N0 }),
  S('kulog', 1735, 1856, 'rainy', mcu(1735, 1856, 0, { d: 3.0, push: 0.4, r0: -2, r1: 2 }), { kicks: [[1738, 0.07], [1790, 0.06], [1840, 0.05]], dof: D([0, 1.5, Z]) }),
  S('tawag', 1857, 1968, 'rainy', [k(1857, [0.4, 1.0, Z + 3.4], [0, 2.0, Z], 44), k(1968, [0.3, 0.9, Z + 4.4], [0, 2.6, Z], 46, { ease: ss })], { kicks: [[1862, 0.06], [1920, 0.06]], dof: N0 }),
  S('outro', 1969, TOTAL - 1, 'moonlit', [k(1969, [0.6, 1.9, Z + 7.2], [0, 2.4, Z - 4], 44), k(TOTAL, [0.5, 1.8, Z + 6.4], [0, 2.6, Z - 4], 44)], { dof: N0 }),
  S('thumb', 9000, 9000, 'rainy', [k(9000, [0, 1.5, Z + 3.3], [0, 1.75, Z], 44)], { dof: N0 }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

