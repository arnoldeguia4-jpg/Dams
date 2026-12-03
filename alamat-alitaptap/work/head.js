// Story timeline for "Alamat ng Alitaptap" (an ORIGINAL alamat): Lira shares her small lamp's flame with everyone lost in the storm until
// only a spark is left; she is never found again — and every flame she gave became a firefly. Hook first, answer at the end. TOTAL 2244.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawSpark, drawTear, glow, Pen, fxBurst, fxPuff, drawRain, drawBolt, drawLamp, drawSmallFlame, drawFireflies, drawFirefly, drawHeart } from './cast.js';
import { FX, LIRA_HUT } from './world.js';

export const TOTAL = 2244;
export const MUSIC_STOP = 1394;
const IRIS_OUT = [2214, 2242];
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, -3], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const LX = LIRA_HUT[0] + 0.9, LZ = LIRA_HUT[2] + 2.6;   // in front of Lira's hut
const VX = 2.6, VZ = -4.3;                               // the neighbours' doorway
const CZ = -5;                                           // forest clearing depth
export const SHOTS = [
  S('hook', 0, 140, 'forest', [k(0, [FX + 0.5, 1.4, CZ + 9], [FX, 2.2, CZ - 6], 48), k(140, [FX + 0.2, 1.6, CZ + 4.5], [FX, 2.4, CZ - 6], 46, { ease: ss })], { at: [FX, 1, CZ], span: 30 }),
  S('tanong', 141, 259, 'forest', [k(141, [FX + 0.2, 1.6, CZ + 4.5], [FX, 2.4, CZ - 6], 46), k(259, [FX + 0.1, 2.0, CZ + 1.2], [FX + 0.1, 2.1, CZ - 1], 40, { ease: ss })], { at: [FX, 1, CZ], span: 30 }),
  S('nayon', 260, 451, 'evening', [k(260, [0.5, 9, 18], [0, 2, -8], 46), k(451, [LX + 1.2, 1.9, LZ + 6.2], [LX - 0.4, 1.6, LZ - 2], 44, { ease: ss })], { span: 40 }),
  S('lira', 452, 565, 'evening', [k(452, [LX + 0.4, 1.4, LZ + 3.2], [LX, 1.1, LZ], 42), k(565, [LX + 0.2, 1.35, LZ + 2.6], [LX, 1.1, LZ], 42)], { at: [LX, 1, LZ], dof: D([LX, 1.1, LZ]) }),
  S('lampara', 566, 646, 'evening', [k(566, [LX + 0.2, 1.2, LZ + 2.2], [LX + 0.15, 0.95, LZ], 40), k(646, [LX + 0.15, 1.15, LZ + 1.7], [LX + 0.15, 0.95, LZ], 40)], { at: [LX, 1, LZ], l2: 'forest', lt: 0.5, dof: D([LX + 0.2, 0.95, LZ]) }),
  S('bagyo', 647, 714, 'tempest', [k(647, [0.5, 4.5, 12], [0, 2.5, -8], 46), k(714, [0.4, 3.8, 10], [0, 2.4, -8], 46)], { span: 40, kicks: [[680, 0.06]] }),
  S('ligaw', 715, 833, 'tempest', [k(715, [FX + 0.6, 1.7, CZ + 5.2], [FX, 1.4, CZ], 44), k(833, [FX + 0.3, 1.7, CZ + 4.4], [FX, 1.4, CZ], 44)], { at: [FX, 1, CZ], kicks: [[760, 0.04]] }),
  S('takot', 834, 1024, 'tempest', [k(834, [VX - 0.6, 1.7, VZ + 4.6], [VX - 1.4, 1.35, VZ], 44), k(1024, [VX - 0.8, 1.7, VZ + 4.0], [VX - 1.4, 1.35, VZ], 44)], { at: [VX - 1, 1, VZ], kicks: [[884, 0.04]] }),
  S('lumabas', 1025, 1077, 'tempest', [k(1025, [LX + 1.4, 1.5, LZ + 4.2], [LX, 1.1, LZ - 2], 44), k(1077, [LX + 1.0, 1.5, LZ + 3.0], [LX + 0.4, 1.1, LZ - 3], 44)], { at: [LX, 1, LZ] }),
  S('hati', 1078, 1289, 'tempest', [k(1078, [FX + 0.4, 1.6, CZ + 4.6], [FX, 1.2, CZ], 44), k(1199, [FX + 0.2, 1.5, CZ + 3.8], [FX, 1.2, CZ], 44), k(1289, [FX + 0.25, 1.15, CZ + 2.0], [FX + 0.25, 0.95, CZ], 38, { ease: ss })], { at: [FX, 1, CZ], l2: 'forest', lt: 0.4 }),
  S('uwi', 1290, 1393, 'forest', [k(1290, [VX - 0.6, 1.8, VZ + 6.0], [VX - 1.4, 1.3, VZ], 46), k(1393, [VX - 0.8, 1.8, VZ + 5.2], [VX - 1.4, 1.3, VZ], 46)], { at: [VX - 1, 1, VZ] }),
  S('wala', 1394, 1482, 'forest', [k(1394, [-0.2, 1.6, -1.0], [-0.4, 1.3, -10], 44), k(1434, [-0.2, 1.6, -1.6], [-0.4, 1.3, -10], 44), k(1435, [FX + 0.3, 0.8, CZ + 2.4], [FX, 0.35, CZ], 40), k(1482, [FX + 0.2, 0.7, CZ + 1.8], [FX, 0.35, CZ], 40)], { at: [-0.4, 1, -4] }),
  S('gabi', 1483, 1724, 'forest', [k(1483, [0.2, 1.4, 2.2], [0, 1.6, -12], 44), k(1724, [0.2, 1.2, 1.2], [0, 3.2, -12], 46, { ease: ss })], { at: [0, 1, -4], span: 30 }),
  S('sagot', 1725, 1888, 'forest', [k(1725, [0.1, 1.9, -1.5], [0, 2.4, -8], 42), k(1888, [0.1, 2.0, -3.0], [0, 2.4, -8], 40)], { at: [0, 1, -6] }),
  S('aral', 1889, 2112, 'forest', [k(1889, [0.3, 1.5, -0.2], [0, 1.4, -4], 42), k(2112, [0.2, 1.45, -1.0], [0, 1.4, -4], 40)], { at: [0, 1, -4], dof: D([0, 1.4, -4]) }),
  S('outro', 2113, TOTAL - 1, 'forest', [k(2113, [0.4, 5, 12], [0, 2, -8], 46), k(TOTAL, [0.3, 4.4, 10], [0, 2, -8], 46)], { span: 40 }),
  S('thumb', 9000, 9000, 'forest', [k(9000, [FX + 0.2, 1.35, CZ + 2.9], [FX, 1.3, CZ], 42)], { at: [FX, 1, CZ] }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

