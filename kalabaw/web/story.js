// "Kuya Kalabaw" (original story): shots, cameras, acting. Pure functions of the frame.
import { camFromKeys, ss, easeOut, back, win, clamp, lerp, blinkAt, q } from './engine.js';
import * as T from './toons.js';
import L from './lines.js';
export const TOTAL = L.total;
const by = Object.fromEntries(L.lines.map((l) => [l.id, l]));
const talk = (id, f) => { const l = by[id], t = f / 30; if (t < l.a || t > l.b) return 0; return q(L.mouth[f] || 0, .12); };
const C = (f, pos, look, fov = 35, o = {}) => ({ f, pos, look, fov, ...o });
const PX = [.36, 0, 0];             // mascot's seat in the party room
const GX = [-.42, 0, .2];           // Tala beside him
const IN = 100, KU = 40, HO = -60, JA = 160;
const P = { bloom: .55, dust: .45, warm: .3 }, INS = { bloom: .5, dust: .9, warm: .15 }, HOME = { bloom: .8, dust: .7, warm: .8 };
const SH = (id, a, b, light, at, fx, cam, dof = null, o = {}) => ({ id, a, b, light, at, fx, cam, span: o.span || 5, kicks: o.kicks, dof: () => (dof ? { c: dof[0], pt: dof[1] } : { c: 0 }) });
const ins = (id, a, b, d0, d1, dy = 0) => SH(id, a, b, 'inside', [IN, 1, 0], INS, [C(a, [IN + .06, 1.44 + dy, d0], [IN, 1.41 + dy, 0]), C(b, [IN - .04, 1.41 + dy, d1], [IN, 1.42 + dy, 0], 35, { roll: 1.5 })]);
const pov = (id, a, b, d0 = 2.2, d1 = 1.9) => SH(id, a, b, 'party', [0, 0, 0], P, [C(a, [-.36, .98, d0], [-.42, .86, .2], 38), C(b, [-.4, .96, d1], [-.42, .87, .2], 38, { roll: -2 })], [5, [-.42, .86, .2]]);
export const SHOTS = [
  SH('hook1', 0, 54, 'party', [0, 0, 0], P, [C(0, [-.2, 1.25, 4.9], [.02, .95, 0]), C(54, [-.08, 1.06, 4.1], [0, .94, 0])], [7, [0, 1, .1]]),
  SH('hook2', 55, 142, 'party', [0, 0, 0], P, [C(55, [-.62, .84, 2.45], [-.39, .87, .2]), C(142, [-.52, .82, 2.1], [-.39, .88, .2], 35, { roll: 2 })], [9, [-.42, .86, .2]]),
  pov('pov1', 143, 196),
  ins('in1', 197, 301, 2.5, 1.65),
  SH('wide', 302, 366, 'party', [0, 0, 0], P, [C(302, [.5, 2.4, 6.6], [0, 1.3, -1], 40), C(366, [0, 1.7, 5.7], [-.02, 1.28, -1], 40)]),
  SH('chair', 367, 458, 'partyDim', [-1.9, 0, 0], P, [C(367, [-1.45, 1.25, 2.6], [-1.9, .78, -.6]), C(458, [-1.62, 1.0, 1.35], [-1.93, .82, -.65])], [8, [-1.95, .8, -.6]]),
  ins('in2', 459, 556, 1.95, 1.7),
  SH('boss1', 557, 646, 'kitchen', [KU, 0, 0], { bloom: .3, dust: .3, warm: 0 }, [C(557, [KU + .25, .95, 3.6], [KU - .02, 1.4, 0], 40, { roll: -5 }), C(646, [KU + .1, .9, 3.0], [KU, 1.43, 0], 40, { roll: -7 })], [4, [KU, 1.4, 0]], { kicks: [[566, .03], [607, .03]] }),
  SH('sign', 647, 702, 'kitchen', [KU, 0, 0], { bloom: .3, dust: .3, warm: 0 }, [C(647, [KU - .2, 1.7, 3.2], [KU, 2.02, -1.48], 38), C(702, [KU, 2.0, 2.45], [KU, 2.1, -1.48], 38)], null, { kicks: [[650, .03], [681, .04]] }),
  SH('boss2', 703, 760, 'kitchen', [KU, 0, 0], { bloom: .3, dust: .3, warm: 0 }, [C(703, [KU + .1, 1.36, 2.05], [KU, 1.42, 0], 35, { roll: 4 }), C(760, [KU, 1.36, 1.6], [KU, 1.42, 0], 35, { roll: 5 })], [7, [KU, 1.4, 0]], { kicks: [[707, .025]] }),
  SH('jar', 761, 848, 'party', [JA, 0, 0], HOME, [C(761, [JA + .6, 1.35, 3.3], [JA, .5, 0]), C(848, [JA - .15, .95, 2.75], [JA, .48, 0])], [6, [JA, .5, .3]]),
  SH('proud', 849, 930, 'party', [0, 0, 0], P, [C(849, [-.7, .7, 2.9], [-.28, .86, .1], 36), C(930, [-.45, .72, 2.5], [-.28, .88, .1], 36)], [6, [-.42, .86, .2]]),
  SH('mock1', 931, 1012, 'party', [2, 0, 0], P, [C(931, [1.75, 1.05, 2.5], [1.6, 1.36, 0], 36, { roll: 3 }), C(1012, [1.66, 1.12, 1.75], [1.6, 1.39, 0], 36, { roll: 5 })], [7, [1.6, 1.36, 0]], { kicks: [[939, .02], [970, .03]] }),
  SH('mock2', 1013, 1060, 'partyDim', [0, 0, 0], P, [C(1013, [-.5, 1.0, 2.45], [-.42, .84, .2]), C(1060, [-.45, 1.0, 2.05], [-.42, .85, .2])], [8, [-.42, .86, .2]]),
  SH('mock3', 1061, 1110, 'partyDim', [1.4, 0, 0], P, [C(1061, [.85, .62, 4.5], [1.18, 1.0, .1], 38, { roll: -4 }), C(1110, [1.0, .6, 4.1], [1.2, 1.04, .1], 38, { roll: -6 })], [3, [1.5, 1.3, 0]]),
  ins('in3', 1111, 1255, 1.9, 1.25, -.005),
  SH('cake1', 1256, 1340, 'party', [0, 0, 0], P, [C(1256, [-.15, 1.0, 4.3], [-.04, .88, 0]), C(1340, [-.25, .95, 3.4], [-.1, .86, 0])], [6, [-.3, .9, .2]]),
  SH('cake2', 1341, 1425, 'party', [0, 0, 0], P, [C(1341, [-.26, .85, 2.25], [-.36, .58, .32], 32), C(1425, [-.36, .7, 1.8], [-.36, .54, .32], 32)], [9, [-.36, .5, .32]]),
  SH('drip', 1426, 1466, 'party', [0, 0, 0], P, [C(1426, [-.36, .74, 1.6], [-.36, .47, .32], 32), C(1466, [-.36, .72, 1.42], [-.36, .46, .32], 32)], [9, [-.36, .5, .32]]),
  SH('cry1', 1467, 1524, 'party', [0, 0, 0], P, [C(1467, [-.55, 1.02, 2.4], [-.41, .84, .2]), C(1524, [-.48, 1.02, 2.1], [-.41, .85, .2])], [8, [-.42, .86, .2]]),
  SH('cry2', 1525, 1594, 'partyDim', [0, 0, 0], P, [C(1525, [.1, .55, 3.8], [.35, 1.08, 0], 36), C(1594, [.2, .6, 3.0], [.36, 1.02, 0], 36)], [6, [.36, 1.1, .2]]),
  SH('slip', 1595, 1700, 'party', [0, 0, 0], P, [C(1595, [.2, .95, 2.9], [.2, .84, .6], 34), C(1646, [.2, .92, 2.4], [.2, .88, .6], 34), C(1700, [.2, .93, 1.85], [.2, .91, .6], 34, { roll: -2 })], [10, [.2, .85, .6]]),
  SH('flash', 1701, 1760, 'home', [HO, 0, 0], HOME, [C(1701, [HO + .35, 1.1, 4.1], [HO + .06, .72, 0], 36), C(1760, [HO + .15, .98, 3.5], [HO + .06, .7, 0], 36)], [6, [HO, .8, 0]]),
  ins('in4', 1761, 1834, 1.75, 1.6),
  SH('shh1', 1835, 1905, 'party', [0, 0, 0], P, [C(1835, [-.5, .9, 2.35], [-.42, .84, .2]), C(1905, [-.42, .88, 2.05], [-.42, .85, .2])], [9, [-.42, .86, .2]]),
  SH('pull', 1906, 1974, 'party', [0, 0, 0], P, [C(1906, [.2, .93, 2.0], [.2, .87, .6], 34), C(1974, [.2, .9, 2.25], [.2, .82, .6], 34)], [10, [.2, .85, .6]]),
  pov('pov2', 1975, 2016, 1.75, 1.5),
  SH('where', 2017, 2124, 'party', [1.4, 0, 0], P, [C(2017, [1.0, .75, 4.1], [1.35, 1.12, 0], 38, { roll: 3 }), C(2124, [1.25, .85, 3.2], [1.45, 1.2, 0], 38, { roll: 4 })], [4, [1.6, 1.3, 0]], { kicks: [[2034, .02]] }),
  SH('kan1', 2125, 2172, 'party', [0, 0, 0], P, [C(2125, [-.3, .6, 4.7], [.02, .92, 0], 36), C(2172, [-.15, .65, 3.9], [0, .95, 0], 36)], [5, [0, .9, .2]], { kicks: [[2134, .02]] }),
  SH('kan2', 2173, 2226, 'party', [0, 0, 0], P, [C(2173, [-.45, .85, 2.7], [-.14, .92, .1], 36), C(2226, [-.3, .86, 2.4], [-.14, .92, .1], 36)], [7, [-.3, .86, .2]]),
  SH('gasp', 2227, 2254, 'party', [1.4, 0, 0], P, [C(2227, [1.45, 1.05, 3.3], [1.5, 1.05, 0], 38), C(2254, [1.45, 1.05, 2.9], [1.5, 1.08, 0], 38)], [4, [1.6, 1.3, 0]]),
  SH('off', 2255, 2380, 'party', [0, 0, 0], { bloom: .8, dust: .9, warm: .55 }, [C(2255, [.1, .7, 4.0], [.3, 1.05, 0], 36), C(2296, [.2, .85, 4.7], [.28, 1.3, 0], 36), C(2316, [.15, .9, 3.5], [.12, 1.0, 0], 36), C(2380, [.1, .95, 2.9], [.08, .97, 0], 36)], [6, [.36, 1.0, .1]]),
  SH('hug', 2381, 2480, 'party', [0, 0, 0], { bloom: .8, dust: .9, warm: .6 }, [C(2381, [-.15, 1.0, 3.3], [.1, .93, .1]), C(2480, [.02, .96, 2.75], [.1, .94, .1])], [8, [0, .9, .2]]),
  SH('end', 2481, TOTAL - 1, 'party', [0, 0, 0], { bloom: .8, dust: .8, warm: .55 }, [C(2481, [.1, 1.05, 3.9], [.08, 1.05, 0], 40), C(2610, [0, 1.6, 6.0], [0, 1.34, -1], 40)], null, { span: 6 }),
  SH('thumb', 9000, 9000, 'party', [0, 0, 0], { bloom: .7, dust: .6, warm: .35 }, [C(9000, [-.05, 1.0, 3.6], [.02, .92, 0], 38)], [7, [0, 1, .1]]),
];
export const TRANSITIONS = [[197, 'dive'], [302, 'zoom'], [459, 'dive'], [557, 'whip'], [650, 'punch'], [761, 'zoom'], [849, 'whip'], [931, 'whip'], [970, 'punch'], [1111, 'dive'], [1256, 'zoom'], [1595, 'whip'], [1656, 'punch'], [1701, 'zoom'], [1761, 'dive'], [1835, 'zoom'], [2017, 'whip'], [2125, 'whip'], [2227, 'whip']];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[0];

const U = .002;
/** canvas card: view = [x0, y0, w, h] in units (feet at 0,0), res = px per unit */
const card = (id, pos, draw, view, res, state, o = {}) => ({ id: id + '|' + view.join() + '|' + res, kind: 'fx', pos: [pos[0] + (view[0] + view[2] / 2) * U * (o.s || 1), pos[1] - (view[1] + view[3] / 2) * U * (o.s || 1), pos[2]], h: view[3] * U * (o.s || 1), key: JSON.stringify(state ?? 0), res: [Math.round(view[2] * res), Math.round(view[3] * res)], yaw: o.yaw ?? 0, soft: o.soft ?? false, unlit: false, shadow: o.shadow ?? !o.soft, order: o.order, opacity: o.opacity, roll: o.roll,
  draw: (g) => { g.save(); g.setTransform(res, 0, 0, res, -view[0] * res, -view[1] * res); draw(g); g.restore(); } });
const VT = [-235, -690, 470, 710], VM = [-440, -1080, 880, 1100], VA = [-290, -960, 580, 980];
const br = (f, k = 1) => q(.012 * Math.sin(f * .09) * k, .002);
const bl = (f, s) => blinkAt(f, s);
const two = (f) => Math.floor(f / 2) * 2;      // drawings animate on twos, camera on ones
const tear = (f, a, side, n = 46) => [side, q(clamp((f - a) / n), .03)];

export const actorsAt = (f0) => {
  const f = f0, S = shotAt(f), g = S.id, A = [], add = (x) => x && A.push(x), t2 = two(f);
  const tala = (o = {}, pos = GX, res = 1.7, view = VT, id = 'tala') => { const st = { squash: br(t2), swing: q(.05 * Math.sin(t2 * .08), .01), armL: { x: -104, y: -178 }, armR: { x: 104, y: -178 }, ...o, f: { blink: bl(t2, 3), ...(o.f || {}) } }; add(card(id, pos, (c) => T.drawTala(c, st), view, res, { ...st, held: !!st.held, k: o.k })); };
  const masc = (o = {}, pos = PX, res = 1.25, id = 'm') => { const st = { sit: 1, headTilt: q(1.5 * Math.sin(t2 * .05), .2), armL: { x: -235, y: -110 }, armR: { x: 245, y: -110 }, ...o }; add(card(id, pos, (c) => T.drawMascot(c, st), VM, res, st)); };
  const mArm = (o, pos, res = 1.25) => add(card('marm', [pos[0], pos[1], .42], (c) => T.drawMascot(c, { sit: 1, part: 'arms', ...o }), VM, res, o));
  const tay = (F, o = {}) => { const st = { suit: true, shirt: '#3a3450', mesh: 1, sweat: 1, hx: q(1.5 * Math.sin(t2 * .13), .5), hy: q(2 * Math.sin(t2 * .1), .5), ...o, f: { blink: bl(t2, 7), wet: .5, ang: -.28, mood: -.5, ...F } }; add(card('tatay', [IN, 0, 0], (c) => T.drawTatay(c, st), [-240, -900, 480, 560], 2.6, st, { shadow: false })); add(glow('ig', [IN, 1.42, -.6], 1.5, '255,170,90', .5)); };
  const glow = (id, pos, h, col, op = 1) => ({ id, kind: 'fx', pos, h, key: col, draw: (c) => T.drawGlow(c, col), yaw: 'full', soft: true, res: [256, 256], unlit: true, order: 4, opacity: op });
  const kid = (i, x, z, o = {}) => tala({ pal: T.KIDS[i], ...o, f: { mood: .6, blush: .5, blink: bl(t2, 5 + i * 3), ...(o.f || {}) } }, [x, 0, z], 1.1, VT, 'kid' + i);
  const tita = (o = {}, pos = [1.6, 0, 0], res = 1.7) => { const st = { fan: .25 + q(.22 * Math.sin(t2 * .45), .04), armR: { x: 178, y: -470 }, armL: { x: -142, y: -330 }, ...o, f: { blink: bl(t2, 11), kind: 'half', mood: -.3, ang: .28, ...(o.f || {}) } }; add(card('tita', pos, (c) => T.drawTita(c, st), [-250, -930, 580, 950], res, st)); };
  const boss = (o = {}, pos = [KU, 0, 0], res = 1.6) => { const st = { armL: { x: -196, y: -400 }, armR: { x: 212, y: -560 }, ...o, f: { blink: bl(t2, 17), mood: -.6, ang: .45, ...(o.f || {}) } }; add(card('boss', pos, (c) => T.drawBoss(c, st), [-310, -900, 620, 920], res, st)); };
  const povFrame = () => { const c = camFromKeys(S.cam, f), d = .5, dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], n = Math.hypot(dx, dy, dz), vh = 2 * d * Math.tan(c.fov * Math.PI / 360) * 1.16, b = q(5 * Math.sin(t2 * .1), 1); add({ id: 'pov', kind: 'fx', pos: [c.pos[0] + dx / n * d, c.pos[1] + dy / n * d, c.pos[2] + dz / n * d], h: vh * 1.1, key: 'p' + b, draw: (x) => { x.save(); x.setTransform(1.5, 0, 0, 1.5, 420, 746); T.drawPOV(x, b); x.restore(); }, yaw: 'full', soft: true, res: [840, 1493], unlit: true, order: 9 }); };
  const wrist = (k, small = 0) => { const kk = q(k, .02), sm = q(small, .05); add(card('wrist', [.2, .93, .6], (c) => T.drawWrist(c, kk, { small: sm }), [-230, -420, 480, 1080], 2.2, [kk, sm], { shadow: false, s: .8 })); };
  const up = { turn: .62, pitch: -.6, lx: .7, ly: -.6 };          // Tala looking up at the mascot
  const slice = (c, y = -196, s = .62) => { c.save(); c.translate(0, y); T.drawSlice(c, s); c.restore(); };
  const hold = { armL: { x: -72, y: -168, bend: -46 }, armR: { x: 72, y: -168, bend: 46 }, held: (c) => slice(c) };
  const guests = (o) => { kid(0, 2.2, -.75, o); kid(1, -1.15, -1.0, o); kid(2, 1.05, -1.0, o); };
  switch (g) {
    case 'hook1': case 'thumb':
      masc({ headTilt: -9, armL: { x: -330, y: -230, back: true, bend: 40 } }); tala({ tilt: 7, hx: 12, f: { ...up, mood: f > 8000 ? -.55 : .1, wet: .8, ang: -.38, m: talk('hook', Math.min(f, 200)), tear: f > 8000 ? [[-1, .45]] : null }, armR: { x: 150, y: -262, bend: -20 } }); kid(1, -1.25, -1.2); kid(0, 1.35, -1.3); break;
    case 'hook2': masc({ headTilt: -9 }); tala({ tilt: 5, f: { ...up, mood: -.25, wet: .85, ang: -.42, m: talk('hook', f) }, armR: { x: 150, y: -262, bend: -20 } }, GX, 2.6); kid(1, -1.4, -1.6); break;
    case 'pov1': tala({ tilt: q(lerp(-4, 5, win(t2, 143, 190)), .5), f: { pitch: -.25, ly: -.35, mood: -.35, wet: .9, ang: -.5, m: talk('hook', f) }, armL: { x: -40, y: -250, bend: -60 }, armR: { x: 40, y: -250, bend: 60 } }, GX, 2.4); kid(0, .5, -1.6); kid(1, -1.3, -1.7); povFrame(); break;
    case 'in1': tay({ kind: f < 212 ? 'shut' : 'open', wet: .8, m: talk('inside', f), mood: -.6, ang: -.45, tear: [tear(t2, 262, 1)], lx: f < 250 ? -.4 : 0, ly: .3 }); break;
    case 'wide': masc({ headTilt: -4 }); tala({ f: { mood: -.2, wet: .4, ang: -.3, m: talk('bday', f) } }); guests({ squash: q(.03 * Math.sin(t2 * .3), .01), armL: { x: -112, y: -330, bend: 20 }, armR: { x: 112, y: -330, bend: -20 } }); tita({ f: { mood: .3, ang: 0 } }, [1.2, 0, -.95], 1.1); break;
    case 'chair': add(glow('cg', [-1.93, .9, -.9], 1.7, '255,214,140', .55)); kid(1, -1.0, -1.7, { f: { turn: .7, mood: .7 } }); break;
    case 'in2': tay({ m: talk('here', f), wet: .85, mood: .25, ang: -.5, lx: -.3, ly: .4, tear: [tear(t2, 480, -1), tear(t2, 516, 1)] }, { tilt: q(lerp(0, -5, win(t2, 460, 550)), .5) }); break;
    case 'boss1': boss({ tilt: q(2 * Math.sin(t2 * .4), .5), armR: { x: 188, y: -640 + q(26 * Math.sin(t2 * .6), 4), bend: 60 }, f: { m: talk('boss', f), pitch: .2, ly: .5, kind: 'wide' } }); add(card('mback', [KU - .62, -.35, 1.15], (c) => T.drawMascot(c, { headTilt: 6 }), VM, .9, 0, { shadow: false })); break;
    case 'sign': break;
    case 'boss2': boss({ tilt: q(3 * Math.sin(t2 * .5), .5), f: { m: talk('boss', f), kind: 'open', ang: .6, ly: .3 } }, [KU, 0, 0], 2.6); break;
    case 'jar': { const n = 6; for (let i = 0; i < n; i++) { const at = 764 + i * 12, y = 1.5 - ((f - at) / 9) * 1.0; if (f >= at && y > .5) add({ id: 'co' + i, kind: 'fx', pos: [JA + .1 * Math.sin(i * 2), y, .05], h: .17, key: q((f - at) * .12, .1), res: [128, 128], yaw: 'full', soft: false, unlit: true, draw: (c) => { c.save(); c.translate(64, 64); c.scale(Math.max(.25, Math.abs(Math.cos((f - at) * .5))), 1); T.shp(c, new Path2D('M-50 0 A50 50 0 1 0 50 0 A50 50 0 1 0 -50 0Z'), '#ffc93f', { lw: 8 }); c.restore(); } }); } add(glow('jg', [JA, .5, -.7], 2.4, '255,200,120', .6)); break; }
    case 'proud': { const j = Math.abs(Math.sin((t2 - 849) * .16)) * .07; masc({ headTilt: 3 }); tala({ squash: q(-.03 * j / .07, .01), armL: { x: -118, y: -300, bend: 30 }, armR: { x: 118, y: -300, bend: -30 }, f: { mood: 1, kind: f > 895 && f < 915 ? 'happy' : 'open', m: talk('proud', f), by: 1, blush: .7 } }, [GX[0], j, GX[2]], 2); kid(1, -1.35, -1.5); break; }
    case 'mock1': tita({ tilt: q(3 * Math.sin(t2 * .3), .5), f: { m: talk('mock', f), turn: -.35, pitch: .15, lx: -.6, ly: .5, ang: f < 966 ? .1 : .5, by: f < 966 ? 1.2 : 0, kind: f < 966 ? 'open' : 'half' } }, undefined, 2.4); kid(0, 2.45, -1.2, { f: { mood: -.3, turn: -.6 } }); break;
    case 'mock2': tala({ hy: q(lerp(0, 14, win(t2, 1020, 1050)), 1), f: { mood: -.9, wob: 1, wet: .9, ang: -.6, pitch: .35, ly: .4, lx: -.2 }, armL: { x: -36, y: -236, bend: -60 }, armR: { x: 36, y: -236, bend: 60 } }, GX, 2.4); masc({ headTilt: 6 }); break;
    case 'mock3': tita({ f: { m: talk('mock', f), turn: -.4, pitch: .2, lx: -.7, ly: .6, ang: .5 }, armL: { x: -250, y: -470, bend: -20 } }, undefined, 1.8); tala({ hy: 10, f: { mood: -.8, wet: .9, ang: -.55, pitch: .4, turn: -.2, kind: 'half' } }, [.72, 0, .25], 1.7); kid(0, 2.2, -.9, { f: { mood: -.5, turn: -.5 } }); break;
    case 'in3': tay({ m: talk('ashamed', f), wet: 1, mood: -.8, wob: 1, ang: -.65, kind: f > 1188 && f < 1214 ? 'shut' : 'open', ly: .2, tear: [tear(t2, 1130, 1, 60), tear(t2, 1160, -1, 60), tear(t2, 1204, 1, 50)] }, { tilt: q(lerp(-3, 4, win(t2, 1111, 1250)), .5) }); break;
    case 'cake1': { const w = ss(win(t2, 1256, 1290)); masc({ headTilt: q(lerp(0, -8, w), .5) }); tala({ ...hold, k: 1, f: { ...up, turn: .5, mood: .7, wet: .5, ang: -.15, m: talk('cake', f) } }, [lerp(-.8, GX[0], w), .04 * Math.abs(Math.sin((t2 - 1256) * .3)) * (1 - w), GX[2]], 1.9); kid(1, -1.35, -1.4); break; }
    case 'cake2': case 'drip': { add(card('slice', [-.36, .5, .32], (c) => T.drawSlice(c, 1), [-150, -120, 300, 210], 3.6, 0, { shadow: false }));
      add(card('hands', [-.36, .5, .36], (c) => { for (const k of [-1, 1]) { c.save(); c.translate(k * 118, 52); c.rotate(k * -.3); for (let i = 0; i < 3; i++) T.shp(c, new Path2D(`M${-k * 34 - 22} ${-20 + i * 16} a22 9 0 1 0 44 0 a22 9 0 1 0 -44 0Z`), T.SKIN.tala, { lw: 5, d: 3, wd: 8 }); T.shp(c, new Path2D('M-34 4 a34 32 0 1 0 68 0 a34 32 0 1 0 -68 0Z'), T.SKIN.tala, { d: 6, wd: 16 }); c.restore(); } }, [-190, -20, 380, 130], 3, 0, { shadow: false }));
      add(card('dress', [-.42, 0, .2], (c) => T.drawTala(c, { armL: null, armR: null, f: { mood: .9, ly: .7, pitch: .3 } }), VT, 1.8, 0)); masc();
      if (g === 'drip') for (const [i, at] of [1430, 1446].entries()) { const u = (f - at) / 9; if (u >= 0 && u < 1) add(card('dr' + i, [-.33 + i * .05, lerp(.95, .56, u * u), .4], (c) => T.drawDrop(c), [-34, -42, 68, 76], 3, 0, { shadow: false, s: .8 })); else if (u >= 1 && u < 2.2) add(card('sp' + i, [-.33 + i * .05, .55, .41], (c) => { const z = (u - 1) / 1.2; c.strokeStyle = `rgba(190,235,255,${1 - z})`; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 14 + 34 * z, 5 + 11 * z, 0, 0, 7); c.stroke(); for (const k of [-1, 0, 1]) { c.fillStyle = `rgba(190,235,255,${1 - z})`; c.beginPath(); c.arc(k * 26 * z, -34 * Math.sin(z * 3), 5, 0, 7); c.fill(); } }, [-60, -60, 120, 90], 3, q(u, .1), { soft: true, order: 6 })); } break; }
    case 'cry1': masc({ headTilt: -7 }); tala({ ...hold, k: 2, tilt: q(lerp(0, 9, ss(win(t2, 1470, 1490))), .5), f: { ...up, pitch: -.5, kind: 'wide', mood: -.1, wet: .4, ang: -.4, by: .8, m: talk('cry', f) } }, GX, 2.4); break;
    case 'cry2': masc({ headTilt: q(-3 + 1.6 * Math.sin(t2 * .5), .4), headDy: q(3 * Math.sin(t2 * .9), 1) }); for (let i = 0; i < 6; i++) { const at = 1520 + i * 13, u = (f - at) / 15; if (u > 0 && u < 1) add(card('d' + i, [.36 + [-.1, .08, -.02, .12, -.07, .03][i], lerp(.86, .5, u * u), .12], (c) => T.drawDrop(c), [-34, -42, 68, 76], 3, 0, { shadow: false, s: .9 })); } break;
    case 'slip': { const k = f < 1614 ? .02 * Math.sin(f * .8) + .02 : easeOut(win(f, 1614, 1646)) * .96 + .02; wrist(k); if (f > 1640) add(glow('bg', [.2, .93, .4], .9, '255,220,140', .6 * win(f, 1640, 1660))); tala({ f: { kind: 'wide', mood: -.1, turn: .5, wet: .5 } }, [-.5, 0, -.2], 1.5); masc({ armL: null, armR: null }, [.7, 0, -.5]); break; }
    case 'flash': { const tie = q(3 * Math.sin(t2 * .5), 1); add(card('tayhome', [HO + .36, -.42, 0], (c) => T.drawTatay(c, { f: { mood: 1, kind: 'happy', turn: -.45, pitch: .35 }, tilt: -5, armL: { x: -178, y: -400, bend: 26 }, armR: { x: 150, y: -330 } }), VA, 1.8, 'h')); tala({ hat: false, tilt: 4, f: { turn: .5, pitch: .3, lx: .5, ly: .6, mood: .9 }, armL: { x: 40, y: -214, bend: -70 }, armR: { x: 122, y: -208 + tie, bend: -10 }, heldF: (c) => T.bracelet(c, 146, -214, 1.35, 92) , k: 3 }, [HO - .36, .1, .18], 1.9); break; }
    case 'in4': tay({ kind: 'wide', m: talk('naku', f), mood: -.4, ang: -.4, by: 1.3, lx: f < 1795 ? 0 : -.5, ly: .5, wet: .4 }, { hx: q(f < 1772 ? 4 * Math.sin(f * 2) : 0, 1) }); break;
    case 'shh1': tala({ armR: { x: 8, y: -322, bend: 60, point: true }, armL: { x: -104, y: -178 }, tilt: 4, f: { mood: .25, turn: .1, wet: .9, ang: -.4, lx: f < 1868 ? .6 : 0, ly: -.2, m: talk('shh', f) * .5 } }, GX, 2.5); masc({ headTilt: -6 }); break;
    case 'pull': wrist(lerp(.98, 0, ss(win(f, 1912, 1956))), ss(win(f, 1906, 1914))); tala({ f: { turn: .4, mood: .2 } }, [-.5, 0, -.2], 1.5); masc({ armL: null, armR: null }, [.7, 0, -.5]); break;
    case 'pov2': tala({ tilt: 6, f: { pitch: -.2, ly: -.3, mood: .85, wet: 1, ang: -.6, m: talk('shh', f) * .8, blush: .8, tear: [tear(t2, 1980, 1, 40), tear(t2, 1992, -1, 40)] }, armL: { x: -40, y: -250, bend: -60 }, armR: { x: 40, y: -250, bend: 60 } }, GX, 2.8); povFrame(); break;
    case 'where': tita({ f: { m: talk('where', f), turn: -.4, lx: -.6, ang: .4, mood: .1, by: .4 }, armL: { x: -210, y: -560, bend: 30 }, tilt: q(3 * Math.sin(t2 * .25), .5) }, undefined, 1.9); kid(0, 2.25, -.7, { f: { mood: -.2, turn: -.5 } }); kid(2, .85, -.6, { f: { mood: -.3, turn: -.5 } }); break;
    case 'kan1': masc({ headTilt: 4 }); tala({ squash: q(-.03, .01), armL: { x: -150, y: -330, bend: 10 }, armR: { x: 160, y: -350, bend: -10 }, f: { mood: .7, m: talk('kanina', f), ang: .1, wet: .8, turn: .15 } }, [GX[0], .03 * Math.abs(Math.sin(t2 * .3)), GX[2]], 1.8); break;
    case 'kan2': masc({ headTilt: -10 }); tala({ lean: 5, tilt: 8, hx: 20, armR: { x: 170, y: -250, bend: -16 }, armL: { x: 96, y: -214, bend: -40 }, f: { turn: -.1, kind: f > 2200 ? 'shut' : 'open', mood: .9, wet: 1, m: talk('kanina', f), ang: -.3, tear: [tear(t2, 2180, -1)] } }, [-.3, 0, .2], 2.4); break;
    case 'gasp': tita({ fan: .7, armR: { x: 160, y: -300 }, armL: { x: -60, y: -560, bend: -70 }, f: { kind: 'wide', mood: -.2, m: .45, ang: -.3, by: 1.5, turn: -.3, lx: -.5 } }, undefined, 1.9); kid(0, 2.25, -.7, { f: { kind: 'wide', m: .5, mood: 0, turn: -.4 } }); kid(2, .85, -.6, { f: { kind: 'wide', m: .5, mood: 0, turn: -.4 } }); break;
    case 'off': { const u = ss(win(f, 2262, 2288)), hy = -520 * u, v = ss(win(f, 2290, 2316)), LX = (a, b) => Math.round(lerp(a, b, v)); const st = { sit: 1, head: false, man: { sweat: 1, tilt: q(lerp(0, -8, ss(win(t2, 2296, 2320))), .5), f: { turn: -.35, pitch: .2, lx: -.6, ly: .4, wet: 1, mood: .15, wob: 0, ang: -.6, m: talk('how', f), blink: bl(t2, 7), kind: f < 2290 ? 'shut' : 'open', tear: [tear(t2, 2300, -1, 50), tear(t2, 2330, 1, 50)] } }, armL: { x: LX(-205, -300), y: LX(-540 + hy, -210), bend: LX(-60, 30) }, armR: { x: LX(205, 262), y: LX(-540 + hy, -170), bend: 60 } };
      add(card('m', PX, (c) => T.drawMascot(c, st), VM, 1.9, st)); add(card('mh', [PX[0] + .74 * v, lerp(1.12 - hy * U, .36, v * v), .12], (c) => T.mascotHead(c, { tilt: q(16 * v, 1) }), [-340, -290, 680, 490], 1.5, q(v, .05)));
      add(glow('og', [.36, 1.05, -.4], 2.4, '255,214,140', .8 * u)); if (f > 2262) tala({ f: { ...up, pitch: -.35, mood: .7, wet: 1, ang: -.4 }, armR: { x: 130, y: -240, bend: -20 } }, GX, 2); break; }
    case 'hug': case 'end': { const e = g === 'end', m = talk(e ? 'happy' : 'hug', f), st = { sit: 1, head: false, man: { sweat: 1, tilt: -13, hx: -22, hy: 10, f: { turn: -.4, pitch: .3, kind: 'shut', wet: 1, mood: .7, ang: -.5, m: e ? m : 0, tear: [tear(t2, 2396, 1, 50), tear(t2, 2440, -1, 50), tear(t2, 2500, 1, 50)] } }, armL: null, armR: { x: 60, y: -190, bend: 90 } };
      add(card('m', PX, (c) => T.drawMascot(c, st), VM, e ? 1.4 : 2, st)); add(card('mh', [PX[0] + .74, .36, .12], (c) => T.mascotHead(c, { tilt: 16 }), [-340, -290, 680, 490], 1.2, 1));
      tala({ hat: false, lean: 6, tilt: 13, hx: 26, armR: { x: 160, y: -290, bend: -20 }, armL: { x: 110, y: -236, bend: -50 }, f: { turn: .12, kind: e || (f > 2398 && f < 2412) || f > 2454 ? 'shut' : 'open', wet: 1, mood: .75, ang: -.4, blush: .8, m: e ? 0 : m, tear: [tear(t2, 2404, -1, 50), tear(t2, 2446, 1, 50)] } }, [-.22, 0, .2], e ? 1.7 : 2.4);
      mArm({ armL: { x: -345, y: -205, bend: -70 }, armR: null }, PX, 1.8);
      if (e) { const cl = Math.floor(f / 5) % 2 ? 34 : 14, clap = { armL: { x: -cl, y: -290, bend: -50 }, armR: { x: cl, y: -290, bend: 50 } }; kid(1, -.72, -.75, { ...clap, f: { mood: 1, m: .3 } }); kid(2, .8, -1.2, { ...clap, f: { mood: 1, m: .3 } }); boss({ clip: false, armL: { x: -cl, y: -430, bend: -60 }, armR: { x: cl, y: -430, bend: 60 }, f: { mood: .8, ang: -.5, wet: .9, tear: [tear(t2, 2500, 1, 40)] } }, [-1.12, 0, -1.25], 1.1); tita({ fan: 0, armR: { x: 60, y: -600, bend: 80 }, armL: { x: -60, y: -420, bend: -60 }, f: { kind: 'shut', mood: -.5, ang: -.6, tear: [tear(t2, 2490, -1, 40)] } }, [1.22, 0, -.95], 1.1); }
      const c = camFromKeys(S.cam, f); if (f > 2392) add({ id: 'conf', kind: 'fx', pos: [c.look[0], c.look[1] + .1, e ? -.5 : -.35], h: e ? 5 : 2.6, key: f, yaw: 'full', soft: true, unlit: true, order: 7, res: [608, 1080], draw: (x) => { x.save(); x.setTransform(1, 0, 0, 1, 304, 540); T.drawConf(x, (f - 2392) / 30); x.restore(); }, opacity: win(f, 2392, 2420) }); break; }
  }
  return A;
};
export const worldAt = (f) => ({ coins: Math.round(lerp(21, 154, win(f, 766, 836))), S: shotAt(f).id });
export const lookAt = (f) => ({ fade: f > 8000 ? 0 : f < 6 ? 1 - f / 6 : f > 2580 ? ss(win(f, 2580, 2604)) : 0, flash: f >= 1701 && f < 1709 ? .55 * (1 - (f - 1701) / 8) : 0 });
