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
