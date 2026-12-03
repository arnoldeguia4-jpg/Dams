// Story timeline for "Biag ni Lam-ang" (Ilocano epic): cold open on the most exciting moment (swallowed by the giant fish, only bones left,
// alive again — "Paano?"), then the story, and the answer at the end (the rooster and the dog). TOTAL 2337. No narration text on screen.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawLying, drawSun, drawHalo, drawSpark, drawTear, glow, Pen, fxBurst, fxPuff, drawBigFish, drawBones, drawRooster, drawDog, drawBundle, drawRays, drawBubbles, drawHeart } from './cast.js';
import { HOUSE, KUBO, BOAT, UX } from './world.js';

export const TOTAL = 2337;
export const MUSIC_STOP = 1723;
const IRIS_OUT = [2306, 2335];
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, -6], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const HX = HOUSE[0] + 1.2, HZ = HOUSE[2] + 3.0;     // in front of Ines's house (ladder on the left)
const KX = KUBO[0] - 1.6, KZ = KUBO[2] + 2.8;       // in front of the small kubo
const BZ = -12.5;                                   // the beach near the water
const UZ = -6;                                      // under the sea: acting depth
export const SHOTS = [
  // ---- cold open (0..259): the most exciting part first
  S('gulp', 0, 71, 'under', [k(0, [UX + 0.4, 1.6, UZ + 6.2], [UX, 1.4, UZ], 46), k(71, [UX + 0.2, 1.5, UZ + 4.6], [UX, 1.4, UZ], 44)], { at: [UX, 1, UZ], kicks: [[44, 0.09], [50, 0.05]] }),
  S('bones', 72, 133, 'deep', [k(72, [UX + 0.3, 1.4, UZ + 3.4], [UX, 0.4, UZ], 42), k(133, [UX + 0.1, 1.0, UZ + 2.4], [UX, 0.35, UZ], 40)], { at: [UX, 1, UZ], dof: D([UX, 0.35, UZ]) }),
  S('rise', 134, 229, 'golden', [k(134, [0.3, 1.0, BZ + 5.2], [0, 1.6, BZ], 44), k(229, [0.2, 0.9, BZ + 4.0], [0, 1.7, BZ], 44)], { at: [0, 1, BZ], kicks: [[186, 0.06]] }),
  S('paano', 230, 259, 'golden', [k(230, [0.2, 1.6, BZ + 3.0], [0, 0.9, BZ], 42), k(259, [0.1, 1.5, BZ + 2.4], [0, 0.9, BZ], 40)], { at: [0, 1, BZ] }),
  // ---- the story
  S('title', 260, 388, 'day', [k(260, [-2, 7, 16], [0, 2, -6], 46), k(388, [0.4, 1.7, -0.6], [0.2, 1.5, -5.2], 42, { ease: ss })], { span: 30 }),
  S('baby', 389, 482, 'day', [k(389, [0.4, 1.4, -1.6], [0.2, 0.9, -5.0], 42), k(482, [0.3, 1.3, -2.2], [0.2, 0.9, -5.0], 40)], { dof: D([0.2, 0.9, -5]) }),
  S('grow', 483, 625, 'day', [k(483, [0.5, 1.7, -1.4], [0.2, 1.55, -5.2], 42), k(625, [0.3, 1.7, -2.1], [0.2, 1.55, -5.2], 42)], { kicks: [[486, 0.04]], dof: D([0.2, 1.5, -5.2]) }),
  S('pets', 626, 718, 'day', [k(626, [0.6, 1.4, -0.9], [0.4, 1.1, -5.2], 44), k(718, [0.5, 1.4, -1.3], [0.4, 1.1, -5.2], 44)], { dof: N0 }),
  S('ines', 719, 805, 'golden', [k(719, [HX + 0.4, 1.7, HZ + 4.6], [HX, 1.4, HZ], 42), k(805, [HX + 0.2, 1.7, HZ + 4.0], [HX, 1.45, HZ], 42)], { at: [HX, 1, HZ], dof: D([HX, 1.4, HZ]) }),
  S('crow', 806, 910, 'golden', [k(806, [KX + 1.0, 2.0, KZ + 6.4], [KX + 0.8, 1.6, KZ - 2], 46), k(910, [KX + 1.0, 2.0, KZ + 5.8], [KX + 0.9, 1.6, KZ - 2], 46)], { at: [KX, 1, KZ], kicks: [[851, 0.07], [858, 0.05]] }),
  S('bark', 911, 1000, 'golden', [k(911, [KX + 1.0, 2.0, KZ + 5.8], [KX + 0.9, 1.6, KZ - 2], 46), k(1000, [KX + 1.0, 2.0, KZ + 5.4], [KX + 0.9, 1.6, KZ - 2], 46)], { at: [KX, 1, KZ], kicks: [[952, 0.05]] }),
  S('oo', 1001, 1052, 'golden', [k(1001, [HX + 0.3, 1.7, HZ + 4.2], [HX, 1.45, HZ], 42), k(1052, [HX + 0.2, 1.7, HZ + 3.8], [HX, 1.45, HZ], 42)], { at: [HX, 1, HZ], dof: D([HX, 1.4, HZ]) }),
  S('dive', 1053, 1203, 'day', [k(1053, [BOAT[0] + 3.5, 2.0, BZ + 6.0], [BOAT[0], 1.2, BZ - 3], 46), k(1203, [BOAT[0] + 2.6, 1.8, BZ + 4.6], [BOAT[0] - 0.4, 1.0, BZ - 3], 44)], { at: [BOAT[0], 1, BZ] }),
  S('warn', 1204, 1370, 'golden', [k(1204, [HX + 0.4, 1.7, HZ + 4.4], [HX - 0.2, 1.4, HZ], 42), k(1282, [HX + 0.2, 1.7, HZ + 3.8], [HX - 0.2, 1.45, HZ], 42), k(1300, [HX - 1.2, 1.2, HZ + 1.6], [HX - 2.0, 1.1, HZ - 1.0], 40), k(1370, [HX - 1.3, 1.2, HZ + 1.2], [HX - 2.0, 1.1, HZ - 1.0], 40)], { at: [HX, 1, HZ] }),
  S('under', 1371, 1497, 'under', [k(1371, [UX + 0.6, 1.7, UZ + 6.0], [UX - 0.4, 1.4, UZ], 46), k(1497, [UX + 0.3, 1.6, UZ + 4.8], [UX, 1.4, UZ], 44)], { at: [UX, 1, UZ], kicks: [[1450, 0.09], [1456, 0.05]] }),
  S('hagdan', 1498, 1547, 'golden', [k(1498, [HX - 1.0, 1.3, HZ + 2.4], [HX - 2.0, 1.2, HZ - 1.0], 42), k(1547, [HX - 0.6, 1.5, HZ + 3.2], [HX - 1.0, 1.3, HZ - 0.4], 42)], { at: [HX, 1, HZ], l2: 'night', lt: 0.25, kicks: [[1500, 0.05], [1510, 0.05], [1520, 0.05]] }),
  S('cry', 1548, 1722, 'golden', [k(1548, [0.3, 1.6, BZ + 3.6], [0, 1.4, BZ], 42), k(1640, [0.2, 1.6, BZ + 4.4], [0.4, 1.2, BZ], 44), k(1722, [0.2, 1.4, BZ + 3.6], [0.4, 0.9, BZ], 42)], { at: [0, 1, BZ], l2: 'night', lt: 0.35 }),
  S('sagot', 1723, 1771, 'golden', [k(1723, [0.2, 1.4, BZ + 3.4], [0.2, 1.0, BZ], 42), k(1771, [0.1, 1.3, BZ + 2.8], [0.2, 1.0, BZ], 40)], { at: [0, 1, BZ], l2: 'night', lt: 0.35 }),
  S('tapis', 1772, 1861, 'golden', [k(1772, [0.3, 1.4, BZ + 3.2], [0.2, 0.9, BZ], 42), k(1861, [0.2, 1.3, BZ + 2.8], [0.2, 0.9, BZ], 42)], { at: [0, 1, BZ], l2: 'night', lt: 0.35 }),
  S('revive', 1862, 2037, 'golden', [k(1862, [0.3, 1.3, BZ + 4.4], [0.1, 1.1, BZ], 44), k(1954, [0.3, 1.1, BZ + 4.6], [0.1, 1.4, BZ], 44), k(2037, [0.2, 1.0, BZ + 4.2], [0.1, 1.6, BZ], 44)], { at: [0, 1, BZ], kicks: [[1862, 0.04], [1910, 0.04], [1956, 0.08]] }),
  S('moral', 2038, 2206, 'golden', [k(2038, [0.3, 1.6, BZ + 4.6], [0.2, 1.2, BZ], 44), k(2206, [0.2, 1.5, BZ + 3.8], [0.2, 1.2, BZ], 44)], { at: [0, 1, BZ] }),
  S('outro', 2207, TOTAL - 1, 'golden', [k(2207, [0.4, 2.2, BZ + 7.0], [0.2, 1.4, BZ], 46), k(TOTAL, [0.3, 2.0, BZ + 6.0], [0.2, 1.4, BZ], 46)], { at: [0, 1, BZ] }),
  S('thumb', 9000, 9000, 'under', [k(9000, [UX + 0.3, 1.5, UZ + 4.6], [UX - 0.3, 1.45, UZ], 46)], { at: [UX, 1, UZ] }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

