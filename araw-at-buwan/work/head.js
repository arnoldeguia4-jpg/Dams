// Story timeline for "Ang Araw at ang Buwan" (Visayan folktale, Cole 1916): the Sun burns his star-children; the Moon strikes him with a banana
// tree; he throws sand in her face (the moon's spots) and has chased her ever since. Question first, answer at the end. TOTAL 2210.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawSun, drawMoon, drawHalo, drawNight, drawSpark, drawTear, drawBolt, drawRain, drawCloud, drawSpirit, drawStarKid, drawBananaTree, drawSand, sandFace, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { Z, THR, SX } from './world.js';

export const TOTAL = 2210;
export const MUSIC_STOP = 1618;
const IRIS_OUT = [2180, 2208];
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, Z], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const mcu = (a, b, x, o = {}) => [k(a, [x + (o.dx ?? 0.25), o.y ?? 1.6, Z + (o.d ?? 2.9)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r0 || 0 }), k(b, [x + (o.dx2 ?? o.dx ?? 0.1), o.y2 ?? o.y ?? 1.6, Z + (o.d ?? 2.9) - (o.push ?? 0.35)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r1 || 0 })];
const two = (a, b, o = {}) => [k(a, [o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.8)], [o.lx ?? 0, o.ly ?? 1.3, Z], o.fov ?? 40), k(b, [o.x2 ?? o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.8) - (o.push ?? 0.4)], [o.lx ?? 0, o.ly ?? 1.3, Z], o.fov ?? 40)];
const sky = (a, b, o = {}) => [k(a, [SX, 2.5, 10], [SX + (o.lx ?? 0), o.ly ?? 24, -100], o.fov ?? 44), k(b, [SX, 2.5, 9], [SX + (o.lx2 ?? o.lx ?? 0), o.ly2 ?? o.ly ?? 26, -100], o.fov2 ?? o.fov ?? 40, { ease: ss })];
export const SHOTS = [
  S('hook', 0, 104, 'moonlit', [k(0, [SX, 2.5, 10], [SX, 30, -100], 34), k(104, [SX, 2.5, 10], [SX, 30.4, -100], 16, { ease: ss })], { at: [SX, 1, 0], span: 60 }),
  S('chase', 105, 293, 'dusk', sky(105, 293, { ly: 26, lx: -10, lx2: 12, fov: 52, fov2: 50 }), { at: [SX, 1, 0], span: 60 }),
  S('family', 294, 562, 'heaven', [k(294, [-28, 16, 26], [-46, 12, -80], 46), k(400, [0.2, 2.2, Z + 6.0], [0, 1.4, Z], 44, { ease: ss }), k(562, [0.1, 2.0, Z + 5.0], [0, 1.4, Z], 44)], { span: 40 }),
  S('init', 563, 805, 'golden', mcu(563, 805, -0.4, { d: 3.6, push: 0.6, dx: -0.2, dx2: 0.1 }), { dof: D([-0.4, 1.4, Z]) }),
  S('bilin', 806, 912, 'heaven', mcu(806, 912, 0.4, { d: 3.0, push: 0.4, dx: 0.3, dx2: 0.1 }), { kicks: [[850, 0.04]], dof: D([0.4, 1.5, Z]) }),
  S('alis', 913, 1047, 'heaven', two(913, 1047, { d: 5.2, push: 0.5 }), { dof: N0 }),
  S('yakap', 1048, 1173, 'golden', two(1048, 1173, { d: 4.4, push: 0.5, x: -0.2, lx: -0.2 }), { l2: 'war', lt: 0.4, kicks: [[1100, 0.05]], dof: N0 }),
  S('uwi', 1174, 1248, 'war', two(1174, 1248, { d: 5.0, push: 0.4 }), { dof: N0 }),
  S('hampas', 1249, 1368, 'war', two(1249, 1368, { d: 4.6, push: 0.4, y: 1.4 }), { kicks: [[1300, 0.1], [1306, 0.05]], dof: N0 }),
  S('ganti', 1369, 1523, 'war', two(1369, 1523, { d: 4.6, push: 0.5, y: 1.3 }), { kicks: [[1462, 0.06]], dof: N0 }),
  S('takbo', 1524, 1617, 'dusk', [k(1524, [-1.2, 1.8, Z + 6.0], [0, 1.4, Z], 46), k(1617, [2.4, 1.8, Z + 6.0], [3.2, 1.4, Z], 46)], { span: 30 }),
  S('sagot', 1618, 1708, 'moonlit', [k(1618, [SX, 2.5, 10], [SX, 30, -100], 30), k(1708, [SX, 2.5, 10], [SX, 30.2, -100], 16, { ease: ss })], { at: [SX, 1, 0], span: 60 }),
  S('mukha', 1709, 1867, 'moonlit', mcu(1709, 1867, 0, { d: 2.6, push: 0.4 }), { dof: D([0, 1.5, Z]) }),
  S('habol', 1868, 2075, 'dusk', sky(1868, 2075, { ly: 26, lx: -14, lx2: 16, fov: 54, fov2: 52 }), { at: [SX, 1, 0], span: 60 }),
  S('outro', 2076, TOTAL - 1, 'moonlit', [k(2076, [SX, 2.5, 10], [SX + 6, 24, -100], 46), k(TOTAL, [SX, 2.5, 10], [SX + 6, 26, -100], 42)], { at: [SX, 1, 0], span: 60 }),
  S('thumb', 9000, 9000, 'war', [k(9000, [0, 1.5, Z + 4.0], [0, 1.45, Z], 42)], { dof: N0 }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

