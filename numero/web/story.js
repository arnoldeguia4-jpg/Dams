// "Wrong Number" (original story): shots, cameras, acting. Pure functions of the frame.
import { ss, easeOut, win, clamp, lerp, blinkAt, q, back } from './engine.js';
import * as T from './toons.js';
import L from './lines.js';
export const TOTAL = L.total;
const by = Object.fromEntries(L.lines.map((l) => [l.id, l]));
const talk = (id, f) => { const l = by[id], t = f / 30; if (t < l.a || t > l.b) return 0; return q(L.mouth[f] || 0, .12); };
const A0 = 0, NA = 60, YD = 120, GT = 160;
const FX = { room: { bloom: .6, dust: .4, warm: .2 }, blue: { bloom: .4, dust: .3, warm: 0 }, old: { bloom: .55, dust: .6, warm: .3 }, warm: { bloom: .8, dust: .6, warm: .5 }, gold: { bloom: .75, dust: .5, warm: .5 }, sad: { bloom: .35, dust: .2, warm: 0 } };
const S = (id, a, b, light, X, l0, d0, l1, d1, o = {}) => { l1 = l1 || l0; const ox = o.ox || 0, oy = o.oy || 0, p = (l, d, k) => [X + l[0] + ox * k, l[1] + oy * k + .03, l[2] + d]; return { id, a, b, light, X, at: [X + l0[0], 0, 0], fx: { ...FX[light], ...(o.fx || {}) }, span: 5, kicks: o.kicks, show: o.show || '', dof: () => ({ c: o.c ?? 6, pt: [X + l1[0], l1[1], l1[2]] }),
  cam: [{ f: a, pos: p(l0, d0, 1), look: [X + l0[0], l0[1], l0[2]], fov: 35, roll: o.r0 || 0 }, { f: b, pos: p(l1, d1, .35), look: [X + l1[0], l1[1], l1[2]], fov: 35, roll: o.r1 || 0 }] }; };
const sit = [0, 1.12, 0], st = [0, 1.3, 0], ph = [0, 1.1, .5];
export const SHOTS = [
  S('hook1', 0, 140, 'room', A0, [0, 1.12, 0], 3.2, [.02, 1.08, 0], 2.7, { ox: .3, c: 3, kicks: [[14, .012], [42, .012], [70, .012]] }),
  S('hook2', 141, 236, 'room', A0, sit, 2.5, [0, 1.15, 0], 1.95, { ox: -.3 }),
  S('red1', 237, 333, 'old', NA, [.02, 1.0, .3], 2.5, [.02, 1.0, .3], 1.95, { show: 'T', c: 3 }),
  S('wrong', 334, 412, 'room', A0, sit, 2.3, sit, 1.95, { ox: .3 }),
  S('ingat1', 413, 488, 'room', A0, sit, 2.0, sit, 1.8),
  S('red2', 489, 548, 'old', NA, [.02, 1.0, .3], 2.0, [.02, .98, .3], 2.5, { show: 'T', c: 3 }),
  S('oras', 549, 636, 'room', A0, [-1.25, 2.3, -1.86], 2.2, [-1.25, 2.3, -1.86], 1.75, { c: 3, r1: 3 }),
  S('ring2', 637, 722, 'blue', A0, ph, 3.0, ph, 2.5, { c: 3, kicks: [[642, .012], [672, .012]] }),
  S('kain', 723, 798, 'room', A0, sit, 2.3, sit, 1.75, { ox: .2 }),
  S('iwan1', 799, 872, 'blue', A0, sit, 2.2, [0, 1.08, 0], 1.95, { r1: 2 }),
  S('iwan2', 873, 956, 'sad', GT, [0, .85, 0], 3.6, [-.1, .8, 0], 2.9, { c: 1.5, ox: .3 }),
  S('iwan3', 957, 1062, 'sad', GT, [0, 1.12, 0], 3.7, [-.02, 1.05, 0], 3.1, { c: 4 }),
  S('itinama', 1063, 1175, 'blue', A0, sit, 2.8, [0, 1.05, 0], 2.2, { ox: -.3, kicks: [[1070, .01], [1100, .01]] }),
  S('opo', 1176, 1284, 'room', A0, [0, 1.15, 0], 2.1, [0, 1.16, 0], 1.65),
  S('tagal', 1285, 1385, 'blue', A0, ph, 2.8, ph, 2.35, { c: 3 }),
  S('red3', 1386, 1504, 'old', NA, [.02, 1.0, .3], 2.4, [.02, 1.0, .3], 1.8, { show: 'T', c: 3 }),
  S('usap1', 1505, 1598, 'warm', A0, [0, 1.12, 0], 2.9, [0, 1.12, 0], 2.4, { ox: .4 }),
  S('usap2', 1599, 1702, 'warm', A0, [0, 1.4, 0], 3.3, [0, 1.36, 0], 2.5, { ox: -.4 }),
  S('hipon', 1703, 1830, 'warm', A0, [0, 1.05, 0], 2.7, [0, 1.08, 0], 2.3, { ox: .2 }),
  S('paano1', 1831, 1878, 'warm', A0, [0, 1.1, 0], 2.4, [0, 1.12, 0], 2.15),
  S('paano2', 1879, 2020, 'room', A0, [0, 1.12, 0], 2.3, [.02, 1.18, 0], 1.4, { r1: -3 }),
  S('kaarawan', 2021, 2108, 'blue', A0, [0, 1.05, 0], 2.7, [0, 1.06, 0], 2.25, { fx: { bloom: .9 } }),
  S('sinabi', 2109, 2230, 'blue', A0, [0, 1.12, 0], 2.1, [0, 1.17, 0], 1.45, { r1: 3 }),
  S('wala1', 2231, 2318, 'blue', A0, [-1.25, 2.3, -1.86], 1.8, [-1.25, 2.3, -1.86], 2.4, { c: 3 }),
  S('wala2', 2319, 2404, 'blue', A0, ph, 2.4, ph, 2.9, { c: 3 }),
  S('hanap1', 2405, 2476, 'room', A0, [0, 1.32, 0], 2.5, [.05, 1.36, 0], 2.0, { r0: 3, r1: -2 }),
  S('hanap2', 2477, 2602, 'gold', YD, [.2, 1.55, -2.0], 5.6, [.25, 1.35, -2.0], 4.6, { c: 1.5, ox: -.5, oy: .4 }),
  S('pinto1', 2603, 2658, 'old', NA, [0, 1.3, 0], 2.6, [0, 1.36, 0], 1.9, { show: 'W' }),
  S('pinto2', 2659, 2712, 'warm', NA, [0, 1.87, -1.8], 1.3, [0, 1.87, -1.8], 1.7, { show: 'P', c: 0 }),
  S('pinto3', 2713, 2780, 'warm', NA, [0, 1.87, -1.8], 2.4, [0, 1.75, -1.8], 6.0, { show: 'P', c: 0 }),
  S('kita', 2781, 2822, 'old', NA, [0, 1.05, 0], 3.3, [0, 1.08, 0], 2.8, { show: 'PB' }),
  S('kayo', 2823, 2915, 'old', NA, [0, 1.36, 0], 2.1, [0, 1.38, 0], 1.65, { show: 'P', ox: .2 }),
  S('kung', 2916, 3073, 'old', NA, [0, 1.1, 0], 2.5, [0, 1.13, 0], 1.7, { show: 'PB', ox: -.3 }),
  S('bakit', 3074, 3145, 'old', NA, [0, 1.34, 0], 2.1, [0, 1.36, 0], 1.75, { show: 'P', r0: -4, r1: -6, kicks: [[3106, .03]] }),
  S('hindi1', 3146, 3212, 'old', NA, [0, 1.12, 0], 2.1, [0, 1.13, 0], 1.75, { show: 'PB' }),
  S('hindi2', 3213, 3256, 'blue', NA, [0, 1.0, 0], 2.9, [0, 1.0, 0], 2.6, { show: 'WB' }),
  S('hindi3', 3257, 3332, 'sad', GT, [.02, 1.1, 0], 4.5, [.02, 1.05, 0], 4.1, { c: 3 }),
  S('hindi4', 3333, 3456, 'sad', GT, [0, 1.15, 0], 4.3, [0, 1.22, 0], 3.5, { c: 2.5 }),
  S('kahon1', 3457, 3572, 'old', NA, [0, 1.05, .3], 3.6, [0, 1.0, .3], 2.6, { show: 'PT', c: 3, oy: .3 }),
  S('kahon2', 3573, 3630, 'old', NA, [0, 1.0, .5], 2.1, [0, 1.0, .5], 1.9, { show: 'PT', c: 3 }),
  S('kahon3', 3631, 3710, 'old', NA, [0, 1.0, .5], 1.9, [0, 1.02, .5], 3.0, { show: 'PT', c: 3, kicks: [[3660, .04]] }),
  S('taon1', 3711, 3788, 'old', NA, [0, 1.15, .1], 3.2, [0, 1.12, .1], 2.6, { show: 'WT', c: 4 }),
  S('taon2', 3789, 3865, 'old', NA, [0, 1.32, 0], 2.3, [0, 1.32, 0], 1.8, { show: 'P', r1: 2 }),
  S('tanong1', 3866, 3995, 'old', NA, [0, 1.12, .1], 3.0, [0, 1.12, .1], 2.2, { show: 'PT', c: 4, ox: .3 }),
  S('tanong2', 3996, 4090, 'gold', GT, [0, 1.02, 0], 4.0, [0, .95, 0], 3.2, { c: 3 }),
  S('noon', 4091, 4192, 'gold', GT, [0, 1.0, 0], 3.3, [0, 1.02, 0], 2.7, { c: 4 }),
  S('ngayon1', 4193, 4266, 'warm', NA, [0, 2.25, -1.8], 2.2, [0, 2.25, -1.8], 1.9, { show: 'C', c: 3 }),
  S('ngayon2', 4267, 4362, 'warm', A0, ph, 2.9, ph, 2.4, { c: 3 }),
  S('hellonay', 4363, 4442, 'gold', YD, [0, 1.36, 0], 2.4, [0, 1.38, 0], 1.95, { c: 5, ox: .2 }),
  S('hihintay', 4443, 4555, 'warm', NA, [0, 1.12, 0], 2.4, [0, 1.13, 0], 1.75, { show: 'PB' }),
  S('dulo', 4556, TOTAL - 1, 'warm', NA, [0, 1.2, 0], 3.4, [0, 1.25, 0], 4.6, { show: 'PT', c: 2 }),
  S('thumb', 9000, 9000, 'room', A0, [0, 1.25, 0], 2.7, [0, 1.25, 0], 2.7, { c: 3 }),
];
export const TRANSITIONS = [[141, 'punch'], [237, 'whip'], [334, 'whip'], [489, 'whip'], [549, 'zoom'], [637, 'whip'], [799, 'punch'], [873, 'zoom'], [1063, 'zoom'], [1285, 'whip'], [1386, 'whip'], [1505, 'zoom'], [1599, 'whip'], [1907, 'punch'], [2021, 'zoom'], [2160, 'punch'], [2231, 'whip'], [2405, 'whip'], [2477, 'zoom'], [2603, 'dive'], [2713, 'punch'], [2781, 'whip'], [3074, 'punch'], [3213, 'zoom'], [3257, 'whip'], [3457, 'zoom'], [3661, 'punch'], [3711, 'whip'], [3866, 'zoom'], [3996, 'zoom'], [4193, 'zoom'], [4363, 'whip'], [4443, 'whip'], [4556, 'zoom']];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[0];
const U = .002, tw = (f) => Math.floor(f / 2) * 2;
const card = (id, pos, draw, view, res, state, o = {}) => ({ id: id + '|' + view.join() + '|' + res + (o.soft ? 's' : ''), kind: 'fx', pos: [pos[0] + (view[0] + view[2] / 2) * U * (o.s || 1), pos[1] - (view[1] + view[3] / 2) * U * (o.s || 1), pos[2]], h: view[3] * U * (o.s || 1), key: JSON.stringify(state ?? 0), res: [Math.round(view[2] * res), Math.round(view[3] * res)], yaw: 0, soft: o.soft ?? false, unlit: false, shadow: o.shadow ?? !o.soft, order: o.order, opacity: o.opacity, roll: o.roll,
  draw: (g) => { g.save(); g.setTransform(res, 0, 0, res, -view[0] * res, -view[1] * res); draw(g); g.restore(); } });
const VP = [-310, -890, 620, 910], VK = [-250, -600, 500, 620], VPH = [-230, -450, 460, 900];
const tear = (f, a, side, n = 50) => [side, q(clamp((f - a) / n), .03)];
const lap = { armL: { x: -34, y: -262, bend: -40 }, armR: { x: 40, y: -262, bend: 40 } }, dn = (w = 112, y = 306) => ({ armL: { x: -w, y: -y }, armR: { x: w, y: -y } });
const heart = { armL: { x: -26, y: -424, bend: -56 }, armR: { x: 26, y: -424, bend: 56 } };
const put = (x, y, fn, r = 0, s = 1) => (g) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); fn(g); g.restore(); };
/** phone held to the right ear (characters' coordinates) */
const call = (o = {}) => ({ armR: { x: 130, y: -634, bend: -72 }, heldF: put(136, -664, (g) => T.drawCell(g, .15)), ...o });
const callN = (o = {}) => ({ armR: { x: 122, y: -626, bend: -72 }, heldF: put(130, -648, (g) => T.drawHandset(g, 1.4)), ...o });
export const actorsAt = (f) => {
  const s = shotAt(f), g = s.id, X = s.X, A = [], add = (x) => A.push(x), t2 = tw(f), br = q(.01 * Math.sin(t2 * .09), .002);
  const who = (fn, id, seed) => (o = {}, pos = [0, 0, 0], res = 2.3, V = VP) => { const st = { squash: br * (seed % 2 ? 1 : -1), ...o, f: { blink: blinkAt(t2, seed), ...(o.f || {}) } }; const key = { ...st, h: o.k ?? (o.heldF ? 1 : 0) }; add(card((o.id || id), [X + pos[0], pos[1], pos[2]], (c) => fn(c, st), V, res, key)); };
  const J = who(T.drawJoy, 'jo', 3), R = who(T.drawRosa, 'ro', 8), TI = who(T.drawTita, 'ti', 5), K0 = who(T.drawKid, 'ki', 6), K = (o, pos, res = 2.2) => K0(o, pos, res, VK);
  const prop = (id, fn, view, x, y, z, res = 2.4, st = 0, o = {}) => add(card(id, [X + x, y, z], fn, view, res, st, { shadow: false, ...o }));
  const glow = (id, x, y, z, h, col, op = 1) => add({ id, kind: 'fx', pos: [X + x, y, z], h, key: col, draw: (c) => { const r = c.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, `rgba(${col},.85)`); r.addColorStop(.4, `rgba(${col},.32)`); r.addColorStop(1, `rgba(${col},0)`); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }, yaw: 'full', soft: true, res: [256, 256], unlit: true, order: 4, opacity: op });
  const buzz = (n) => q((Math.floor(f / 14) % 2 ? 0 : 1) * .05 * (n || 1) * Math.sin(f * 2.6), .01);
  const big = (mode, x = 0, y = 1.12, z = .5, sc = 1) => { const sh = mode === 'ring' ? buzz() : 0, wv = mode === 'ring' || mode === 'none' ? 0 : q(f * .22, .1); prop('bp' + mode, (c) => T.drawBigPhone(c, mode, sh, wv), VPH, x, y, z, 2, [sh, wv], { s: sc }); };
  const redPhone = (lift, shake = 0) => { prop('dp', (c) => T.drawDeskPhone(c, 1), [-110, -140, 220, 150], -.2, .78, .3, 4, 0, { s: 1.25, shadow: true }); const y = -lift * 150 + shake; prop('hs', (c) => { T.arm(c, 250, 230, 96, y + 24, { col: '#c08355', w: 44, bend: 26, hand: 32, sleeve: '#7fa3c4', sl: .55 }); c.save(); c.translate(20, y); T.drawHandset(c, q(-.5 * lift, .02)); c.restore(); T.arm(c, 96, y + 24, 72, y - 2, { col: '#c08355', w: 26, bend: 0, hand: 22 }); }, [-130, -260, 380, 480], .06, 1.02, .38, 3.2, [q(y, 1), q(lift, .02)], { s: 1.25 }); };
  const L1 = { armL: { x: -34, y: -262, bend: -40 } };
  switch (g) {
    case 'hook1': { J({ sit: 1, tilt: -3, ...lap, f: { turn: .3, lx: .6, ly: .5, kind: 'half', mood: -.45, ang: .3 } }, [-.19, 0, 0], 2.1); big('ring', .17, .84, .5, .4); break; }
    case 'hook2': { const k = f > 178; J({ sit: 1, tilt: k ? 6 : 0, ...L1, armR: { x: 60, y: -400, bend: 50 }, heldF: put(58, -432, (c) => T.drawCell(c, .1)), f: { ly: k ? -.6 : .7, pitch: k ? -.25 : .15, kind: k ? 'half' : 'open', mood: -.5, ang: .35 } }); break; }
    case 'red1': redPhone(ss(win(f, 237, 262)), q(2 * Math.sin(f * .7), 1)); break;
    case 'wrong': J({ sit: 1, ...L1, ...call(), f: { turn: -.15, lx: -.3, mood: -.1, ang: -.1, kind: 'half', m: talk('wrong', f) } }); break;
    case 'ingat1': J({ sit: 1, ...L1, ...call(), tilt: 3, f: { turn: -.1, lx: .1, mood: -.2, ang: -.45, by: .3 } }); break;
    case 'red2': redPhone(1 - ss(win(f, 500, 540))); break;
    case 'oras': case 'wala1': break;
    case 'ring2': big('ring', 0, 1.1, .5, .82); break;
    case 'kain': J({ sit: 1, ...L1, ...call(), f: { turn: -.1, lx: -.1, kind: f > 750 ? 'wide' : 'open', mood: -.15, ang: -.45, by: .8, wet: q(win(f, 760, 790), .1) } }); break;
    case 'iwan1': J({ sit: 1, hy: 6, ...lap, heldF: put(40, -286, (c) => T.drawCell(c, .2)), f: { ly: .6, pitch: .15, mood: -.6, wet: 1, ang: -.6, tear: [tear(t2, 836, 1)] } }); break;
    case 'iwan2': R({ old: 0, tilt: -3, ...dn(), f: { mood: -.7, wet: 1, ang: -.6, turn: .3 } }, [.28 + (f - 873) * .004, 0, -3.0 - (f - 873) * .005], 1.8); K({ armL: { x: -100, y: -300, bend: 10 }, armR: { x: 150, y: -330, bend: -10 }, f: { turn: .35, lx: .6, ly: -.2, mood: -.9, wet: 1, ang: -.65, m: q(.4 + .3 * Math.sin(t2 * .3), .1), tear: [tear(t2, 880, -1), tear(t2, 905, 1), tear(t2, 925, -1, 40)] } }, [-.16, 0, 0], 2.6); break;
    case 'iwan3': TI({ lean: -4, tilt: -8, armL: { x: -150, y: -420, bend: 20 }, armR: { x: 110, y: -310 }, f: { turn: -.4, lx: -.7, ly: .6, kind: 'half', mood: .25, ang: .45, m: q(.3 + .25 * Math.sin(t2 * .5), .1) } }, [.26, 0, -.05], 2); K({ ...{ armL: { x: -20, y: -190, bend: -30 }, armR: { x: 20, y: -190, bend: 30 } }, tilt: 4, f: { ly: .5, pitch: .1, mood: -.8, wob: 1, wet: 1, ang: -.7, tear: [tear(t2, 975, 1), tear(t2, 1012, -1)] } }, [-.28, 0, .1], 2.4); break;
    case 'itinama': { const sh = buzz(.8); J({ sit: 1, armL: { x: -36, y: -380, bend: -50 }, armR: { x: 40, y: -380, bend: 50 }, heldF: put(0, -420, (c) => T.drawCell(c, sh, 1, 1)), k: sh, hy: 4, f: { ly: .7, pitch: .15, mood: -.2, wet: .8, ang: -.5, kind: f > 1120 && f < 1132 ? 'shut' : 'open' } }); glow('pg', 0, .92, .15, .7, '160,215,255', .5); break; }
    case 'opo': J({ sit: 1, ...L1, ...call(), tilt: 3, f: { turn: -.1, lx: -.1, ly: .2, mood: .15, wob: 1, wet: 1, ang: -.65, m: talk('opo', f), tear: [tear(t2, 1206, -1), tear(t2, 1246, 1)] } }); break;
    case 'tagal': big('talk', 0, 1.1, .5, .82); break;
    case 'red3': { redPhone(1, q(4 * Math.sin(f * 1.3) * Math.exp(-((f - 1386) / 120)), 1)); for (const a of [1408, 1436, 1464]) { const u = win(f, a, a + 20); if (u > 0 && u < 1) prop('dr' + a, (c) => { c.fillStyle = '#a9e2ff'; c.strokeStyle = T.INK; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(16, 4, 0, 14); c.quadraticCurveTo(-16, 4, 0, -20); c.fill(); c.stroke(); }, [-24, -30, 48, 54], -.12 + (a % 3) * .04, 1.55 - .75 * u * u, .5, 4, 0); } break; }
    case 'usap1': J({ sit: 1, ...L1, ...call(), tilt: q(4 + 2 * Math.sin(t2 * .15), .5), f: { turn: -.15, mood: 1, kind: f % 70 > 40 ? 'happy' : 'open', m: q(.25 + .3 * Math.max(0, Math.sin(t2 * .45)), .1), blush: .8 } }); break;
    case 'usap2': J({ armL: { x: -60, y: -330, bend: -40 }, ...call(), tilt: -5, f: { turn: -.3, lx: -.5, ly: -.3, mood: .9, wet: .5, ang: -.2, blush: .8 } }); break;
    case 'hipon': J({ sit: 1, armL: { x: -86, y: -330, bend: -26 }, ...call(), heldF: (c) => { put(136, -664, (c) => T.drawCell(c, .15))(c); put(-96, -346, T.drawShrimp)(c); }, f: { turn: -.15, lx: -.4, ly: f < 1770 ? .7 : 0, mood: f < 1770 ? .6 : .1, by: f < 1770 ? 0 : .8, ang: -.1 } }, undefined, 2.3); break;
    case 'paano1': J({ sit: 1, ...L1, ...call(), tilt: 5, hy: q(4 * Math.sin(t2 * .8), 1), f: { mood: 1, kind: 'happy', m: talk('paano', f), blush: .9 } }); break;
    case 'paano2': { const k = f > 1906; J({ sit: 1, ...L1, ...call(), f: { turn: k ? 0 : -.1, lx: k ? .7 * Math.sign(Math.sin(f * .07)) : 0, mood: k ? -.25 : .3, ang: k ? .15 : 0, by: k ? .7 : 0, kind: f > 1968 ? 'wide' : 'open' } }, undefined, 3); break; }
    case 'kaarawan': case 'sinabi': { const lit = f < 2166; J({ sit: 1, armL: { x: -40, y: -330, bend: -40 }, ...call(), heldF: (c) => { put(136, -664, (c) => T.drawCell(c, .15))(c); put(-30, -350, (c) => T.drawCake(c, lit), 0, .8)(c); }, k: lit, f: g === 'kaarawan' ? { mood: .4, wet: .6, ang: -.3, ly: .3, kind: 'open' } : { kind: 'wide', mood: -.35, by: 1, ang: -.4, wet: 1, m: f > 2160 ? .2 : 0 } }, undefined, 2.8); if (lit) glow('cg', -.06, .93, .1, .9, '255,200,110', q(.6 + .1 * Math.sin(f * .9), .02)); break; }
    case 'wala2': big('none', 0, 1.1, .5, .82); break;
    case 'hanap1': J({ lean: 5, armL: { x: -130, y: -400, bend: 40 }, armR: { x: 60, y: -430, bend: 60 }, heldF: put(56, -466, (c) => T.drawCell(c, .1, 1, 1)), f: { ly: .5, lx: .2, kind: 'wide', mood: -.5, ang: -.5, wet: .7, by: .5 } }, [q(.02 * Math.sin(f * .4), .004), 0, 0]); break;
    case 'hanap2': J({ ...dn(120, 310), armR: { x: 150, y: -420, bend: -30 }, f: { turn: .4, lx: .7, ly: -.2, mood: -.3, ang: -.45, wet: .5 } }, [lerp(-.75, -.12, ss(win(f, 2477, 2580))), .02 * Math.abs(Math.sin(f * .28)) * (1 - win(f, 2560, 2580)), -.4], 2); break;
    case 'pinto1': J({ armL: { x: -150, y: -430, bend: 20 }, armR: { x: 150, y: -430, bend: -20 }, f: { kind: f > 2636 ? 'wide' : 'open', ly: -.2, mood: -.3, ang: -.45, by: q(win(f, 2630, 2640), .2), m: f > 2645 ? .3 : 0 } }); glow('dg', 0, 1.4, -1.2, 3.2, '255,236,190', .8); break;
    case 'pinto2': case 'pinto3': case 'ngayon1': break;
    case 'kita': R({ sit: 1, armL: { x: -36, y: -300, bend: -40 }, armR: { x: 40, y: -300, bend: 40 }, heldF: put(0, -326, (c) => T.drawHandset(c)), f: { ly: f < 2800 ? .5 : -.1, kind: f < 2800 ? 'open' : 'wide', mood: -.2, wet: 1, ang: -.6, by: .5 } }); break;
    case 'kayo': J({ armL: { x: -30, y: -430, bend: -56 }, armR: { x: 30, y: -430, bend: 56 }, f: { kind: 'wide', mood: -.3, wob: 1, wet: 1, ang: -.6, ly: .2, m: talk('kayo', f), tear: [tear(t2, 2850, 1), tear(t2, 2880, -1)] } }, undefined, 2.7); break;
    case 'kung': R({ sit: 1, tilt: q(2 * Math.sin(t2 * .06), .5), armL: { x: -36, y: -320, bend: -40 }, armR: { x: 40, y: -320, bend: 40 }, heldF: put(0, -346, (c) => T.drawHandset(c)), f: { mood: -.3, wob: 1, wet: 1, ang: -.7, ly: f > 3000 ? .4 : -.1, m: talk('kung', f), tear: [tear(t2, 2945, 1), tear(t2, 2992, -1), tear(t2, 3034, 1)] } }, undefined, 2.7); break;
    case 'bakit': J({ lean: 3, armL: { x: -150, y: -350 }, armR: { x: 150, y: -350 }, f: { mood: -.95, ang: .55, wet: 1, ly: .2, m: talk('bakit', f), tear: [tear(t2, 3080, 1, 36), tear(t2, 3094, -1, 36), tear(t2, 3118, 1, 30)] } }, undefined, 2.7); break;
    case 'hindi1': R({ sit: 1, ...heart, f: { mood: -.6, wet: 1, ang: -.75, ly: -.1, m: talk('hindi', f), tear: [tear(t2, 3150, 1), tear(t2, 3176, -1)] } }, undefined, 2.7); break;
    case 'hindi2': R({ old: 0, sit: 1, hy: q(6 * Math.abs(Math.sin(t2 * .35)), 1), lean: 5, armL: { x: -20, y: -430, bend: -56 }, armR: { x: 20, y: -590, bend: 70 }, f: { kind: 'shut', mood: -.7, ang: -.6, ly: .4 } }, undefined, 2.2); break;
    case 'hindi3': R({ old: 0, lean: 4, armL: { x: -110, y: -310 }, armR: { x: 120, y: -330 }, f: { turn: .35, lx: .5, ly: .5, mood: -.3, wet: 1, ang: -.7, tear: [tear(t2, 3275, -1)] } }, [-.44, 0, -.05], 2); K({ armL: { x: -110, y: -270, bend: 10 }, armR: { x: 110, y: -270, bend: -10 }, f: { turn: -.35, lx: -.6, ly: -.3, mood: -.7, wet: 1, ang: -.6 } }, [.02, 0, .08], 2.2); TI({ armL: { x: -120, y: -330 }, armR: { x: 110, y: -310 }, f: { turn: -.35, lx: -.5, mood: .3, ang: .1 } }, [.44, 0, -.05], 2); break;
    case 'hindi4': TI({ armL: { x: 40, y: -400, bend: -40 }, armR: { x: -40, y: -370, bend: 40 }, tilt: 3, f: { turn: -.2, lx: -.5, ly: .1, kind: 'half', mood: -.6, ang: .55, m: 0 } }, [.3, 0, -1.55], 2); prop('gate', T.drawGate, [-330, -620, 660, 630], 0, 0, -1.25, 2, 0, { s: 1.35, shadow: true }); R({ old: 0, armL: { x: -120, y: -620, bend: 30 }, armR: { x: 70, y: -640, bend: -30 }, tilt: -4, f: { turn: .35, lx: .5, ly: -.1, mood: -.95, wet: 1, ang: -.8, m: q(.3 + .3 * Math.sin(t2 * .33), .1), tear: [tear(t2, 3345, -1), tear(t2, 3380, 1), tear(t2, 3415, -1)] } }, [-.22, 0, 0], 2.4); break;
    case 'kahon1': { const u = back(win(f, 3466, 3490), 1.2); R({ armL: { x: -150, y: -390, bend: -10 }, armR: { x: 150, y: -390, bend: 10 }, f: { ly: .6, mood: -.2, wet: 1, ang: -.65 } }, [0, 0, -.3], 2.2); prop('box', (c) => T.drawBox(c), [-250, -270, 500, 290], 0, .78 - .5 * (1 - u), .4, 2.6, 0, { shadow: true }); break; }
    case 'kahon2': case 'kahon3': { if (g === 'kahon2') prop('ev', (c) => T.drawEnv(c, 0, 0), [-140, -95, 280, 190], 0, 1.02, .5, 3.4, 0, { s: 1.15, roll: .04 }); else { for (let i = 0; i < 12; i++) { const a = 3672 + i * 3; if (f < a) continue; const u = back(win(f, a, a + 8), 1.4), R2 = (k) => ((Math.sin(i * 91.3 + k * 47.7) * 43758.5) % 1 + 1) % 1; prop('ex' + i, (c) => T.drawEnv(c, 1, i), [-140, -95, 280, 190], (i % 3 - 1) * .27 + (R2(1) - .5) * .04, .52 + Math.floor(i / 3) * .36 + (R2(2) - .5) * .08, .42 - i * .004, 2.2, 0, { s: .62 * u, roll: (R2(3) - .5) * .3 }); } const st = f >= 3660 ? 1 : 0; prop('ev', (c) => T.drawEnv(c, st, 0), [-140, -95, 280, 190], 0, 1.02, .52, 3.4, st, { s: 1.15 * (st ? 1 + .12 * (1 - win(f, 3660, 3667)) : 1), roll: .04 }); } break; }
    case 'taon1': { const o = f >= 3750 ? 1 : 0, w = q(8 * Math.sin(t2 * .5), 1); R({ id: 'r' + o, old: o, hy: 6, armL: { x: -90, y: -400, bend: -30 }, armR: { x: 40 + w, y: -396, bend: 40 }, k: w, f: { ly: .8, pitch: .2, mood: o ? -.3 : .1, wet: 1, ang: -.6, tear: [tear(t2, 3756, 1)] } }, [0, 0, -.1], 2.4); prop('ev', (c) => T.drawEnv(c, 0, 0), [-140, -95, 280, 190], -.02, .84, .5, 2.6, 0, { s: .62 }); const n = Math.min(7, 1 + Math.floor((f - 3711) / 10)); for (let i = 0; i < n; i++) prop('st' + i, (c) => T.drawEnv(c, 1, i), [-140, -95, 280, 190], .3, .82 + i * .028, .4 - i * .005, 2, 0, { s: .42, roll: (i % 3 - 1) * .06 }); break; }
    case 'taon2': J({ hy: 6, armL: { x: -40, y: -400, bend: -50 }, armR: { x: 40, y: -400, bend: 50 }, heldF: put(0, -420, (c) => T.drawEnv(c, 1, 0), 0, .72), f: { ly: .6, pitch: .12, mood: -.85, wob: 1, wet: 1, ang: -.7, kind: f > 3826 ? 'shut' : 'open', tear: [tear(t2, 3792, 1, 40), tear(t2, 3812, -1, 40), tear(t2, 3836, 1, 40)] } }, undefined, 2.6); break;
    case 'tanong1': { const k = f > 3936; prop('dp', (c) => T.drawDeskPhone(c, k ? 1 : 0), [-110, -160, 220, 170], .25, .78, .42, 3, k, { s: .9, shadow: true }); R({ ...(k ? callN({ armL: { x: -60, y: -420, bend: -40 } }) : { armL: { x: -60, y: -420, bend: -40 }, armR: { x: 130, y: -420, bend: 20 } }), heldF: (c) => { put(-56, -448, T.drawPaper, -.1, .8)(c); if (k) put(130, -648, (c) => T.drawHandset(c, 1.4))(c); }, k: k ? 2 : 1, f: { ly: k ? .1 : .6, mood: k ? .3 : -.1, wob: 1, wet: 1, ang: -.6, by: k ? .5 : 0 } }, [-.04, 0, -.12], 2.5); break; }
    case 'tanong2': case 'noon': { const n = g === 'noon'; R({ old: 0, lean: -6, tilt: -8, armL: { x: -150, y: -330, bend: 10 }, armR: { x: 60, y: -330, bend: 30 }, heldF: n ? put(-10, -340, T.drawPlate, 0, .9) : undefined, k: n, f: { turn: -.35, lx: -.5, ly: .5, mood: .85, wet: 1, ang: -.45, m: n ? talk('noon', f) : 0, kind: n && f > 4150 ? 'happy' : 'open', tear: n ? null : [tear(t2, 4040, 1)] } }, [.2, 0, -.05], 2.4); K({ tilt: 6, armL: { x: -80, y: -140 }, armR: { x: 110, y: -260, bend: -10 }, f: { turn: .3, lx: .5, ly: -.5, mood: n ? 1 : .2, kind: n && f > 4130 ? 'happy' : 'open', wet: n ? .3 : .8, blush: .8 } }, [-.3, 0, .06], 2.4); break; }
    case 'ngayon2': big('out', 0, 1.1, .5, .82); break;
    case 'hellonay': J({ armL: { x: -40, y: -380, bend: -40 }, ...call(), heldF: (c) => { put(136, -664, (c) => T.drawCell(c, .15))(c); put(-46, -396, T.drawPlate, 0, .95)(c); }, tilt: 4, f: { turn: -.1, mood: .9, wet: 1, ang: -.3, m: talk('hellonay', f), kind: f > 4432 ? 'happy' : 'open', blush: .8 } }, undefined, 2.6); break;
    case 'hihintay': R({ sit: 1, ...callN({ armL: { x: -26, y: -424, bend: -56 } }), tilt: q(3 + 2 * Math.sin(t2 * .2), .5), f: { mood: 1, wet: 1, ang: -.35, m: talk('hinihintay', f), kind: f > 4500 ? 'happy' : 'open', blush: .8, tear: [tear(t2, 4470, 1), tear(t2, 4506, -1)] } }, undefined, 2.7); break;
    case 'dulo': { const u = ss(win(f, 4560, 4596)), h = f > 4598; glow('eg', 0, 1.2, -.7, 3.4, '255,224,150', .6); R({ tilt: h ? 9 : 2, armL: { x: -110, y: -330 }, armR: h ? { x: 190, y: -470, bend: -10 } : { x: 120, y: -330 }, f: { turn: .3, lx: .6, mood: 1, kind: h ? 'happy' : 'open', wet: 1, ang: -.3, blush: .8, tear: [tear(t2, 4604, -1)] } }, [-.24, 0, -.1], 2.2); J({ tilt: h ? -10 : -2, armR: { x: 120, y: -320 }, armL: h ? { x: -190, y: -480, bend: 10 } : { x: -120, y: -330 }, f: { turn: -.3, lx: -.6, mood: 1, kind: h ? 'happy' : 'open', wet: 1, blush: .9, tear: [tear(t2, 4610, 1)] } }, [lerp(1.0, .22, u), 0, -.14], 2.2); for (const [i, x] of [[0, -.36], [1, .36]]) prop('pl' + i, T.drawPlate, [-110, -110, 220, 145], x, .82, .42, 2.6, 0, { s: 1 }); break; }
    case 'thumb': J({ sit: 0, armL: { x: -110, y: -310 }, ...call(), f: { kind: 'wide', mood: -.4, ang: -.5, by: 1, wet: 1, m: .25, tear: [[-1, .5]] } }, [-.17, 0, 0], 2.6); big('ring', .19, .92, .45, .42); break;
  }
  return A;
};
export const lookAt = (f) => { let fl = 0; for (const [a, v] of [[873, .5], [2713, .5], [3661, .5], [3996, .6], [4556, .5]]) if (f >= a && f < a + 12) fl = Math.max(fl, v * (1 - (f - a) / 12)); return { fade: f > 8000 ? 0 : f > 4645 ? ss(win(f, 4645, 4672)) : 0, flash: fl }; };
