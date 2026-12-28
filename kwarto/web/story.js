// "Ang Kwartong Bawal Buksan" (original story): shots, cameras, acting. Pure functions of the frame.
import { ss, easeOut, win, clamp, lerp, blinkAt, q, back } from './engine.js';
import * as T from './toons.js';
import L from './lines.js';
export const TOTAL = L.total;
const by = Object.fromEntries(L.lines.map((l) => [l.id, l]));
const talk = (id, f) => { const l = by[id], t = f / 30; if (t < l.a || t > l.b) return 0; return q(L.mouth[f] || 0, .12); };
const HL = 0, BR = 60, SL = 90, ST = 120, RD = 140, NR = 160, HP = 200;
const FX = { hall: { bloom: .5, dust: .5, warm: 0 }, day: { bloom: .5, dust: .3, warm: .4 }, warm: { bloom: .8, dust: .6, warm: .5 }, dream: { bloom: .55, dust: .6, warm: 0 }, hosp: { bloom: .5, dust: .2, warm: .15 }, street: { bloom: .5, dust: .2, warm: .4 }, rain: { bloom: .8, dust: .2, warm: 0 } };
const S = (id, a, b, light, X, l0, d0, l1, d1, o = {}) => { l1 = l1 || l0; const ox = o.ox || 0, oy = o.oy || 0, p = (l, d, k) => [X + l[0] + ox * k, l[1] + oy * k + .03, l[2] + d]; return { id, a, b, light, X, at: [X + l0[0], 0, 0], fx: { ...FX[light], ...(o.fx || {}) }, span: o.span || 5, kicks: o.kicks, show: o.show || '', dof: () => ({ c: o.c ?? 6, pt: [X + l1[0], l1[1], l1[2]] }),
  cam: [{ f: a, pos: p(l0, d0, 1), look: [X + l0[0], l0[1], l0[2]], fov: 35, roll: o.r0 || 0 }, { f: b, pos: p(l1, d1, o.e ?? .35), look: [X + l1[0], l1[1], l1[2]], fov: 35, roll: o.r1 || 0 }] }; };
const cu = [0, 1.34, 0], ms = [0, 1.2, 0], st = [0, 1.08, 0], sit = [0, 1.12, 0], dr = [0, 1.25, -1.8];
export const SHOTS = [
  S('sino', 0, 67, 'hall', HL, cu, 1.95, [0, 1.36, 0], 1.6, { show: 'L', r0: -4, r1: -7, kicks: [[2, .025], [48, .03]] }),
  S('huwag', 68, 116, 'hall', HL, cu, 2.1, [0, 1.36, 0], 1.7, { show: 'L', r0: 4, r1: 6, kicks: [[71, .03], [99, .03]] }),
  S('bukas0', 117, 150, 'hall', HL, dr, 4.0, [.05, 1.3, -1.8], 3.2, { show: 'L', c: 3, fx: { bloom: 1 } }),
  S('hook1', 151, 270, 'hall', HL, [.32, 1.18, -.6], 4.6, [.42, 1.22, -.6], 3.5, { show: 'L', c: 2, ox: -.5 }),
  S('hook2', 271, 372, 'hall', BR, sit, 2.9, [0, 1.15, 0], 2.0, { ox: .3 }),
  S('sob', 373, 505, 'hall', HL, [0, .9, -1.8], 4.2, [.3, 1.15, -1.8], 1.7, { show: 'L', c: 3, oy: -.4, r1: -4, kicks: [[430, .008], [466, .008]] }),
  S('nay', 506, 602, 'hall', HL, ms, 2.7, cu, 2.0, { show: 'L', ox: .3 }),
  S('walang', 603, 690, 'hall', HL, cu, 2.2, [0, 1.36, 0], 1.65, { show: 'L', oy: -.3 }),
  S('barko', 691, 750, 'hall', BR, [0, 1.0, .1], 2.5, [0, .97, .1], 2.0, {}),
  S('dalawa', 751, 818, 'day', SL, [0, 1.1, 0], 4.7, [0, 1.1, 0], 4.1, { c: 3 }),
  S('sinoyon', 819, 884, 'hall', BR, sit, 2.2, [0, 1.17, 0], 1.55, { r1: -5 }),
  S('buhat1', 885, 958, 'day', SL, [0, 1.15, 0], 3.3, ms, 2.8, { ox: .3 }),
  S('buhat2', 959, 1038, 'day', SL, [0, 1.12, 0], 4.3, [0, 1.12, 0], 3.9, { c: 3, kicks: [[975, .02]] }),
  S('maupo', 1039, 1102, 'day', SL, cu, 2.3, cu, 1.9, { r0: 3, r1: 4, kicks: [[1046, .02], [1070, .025]] }),
  S('singsing', 1103, 1206, 'day', SL, ms, 2.7, [0, 1.24, 0], 2.0, { ox: -.2 }),
  S('sangla', 1207, 1289, 'street', ST, [0, 1.6, -.7], 5.0, [0, 1.45, -.7], 3.4, { c: 2, ox: .4 }),
  S('tanong', 1290, 1388, 'day', SL, cu, 2.3, [0, 1.36, 0], 1.75, {}),
  S('gatas1', 1389, 1508, 'hall', HL, [.2, 1.15, -.8], 4.4, [.3, 1.15, -.8], 3.4, { show: 'L', c: 2, ox: .5, fx: { bloom: .9 } }),
  S('gatas2', 1509, 1580, 'hall', HL, [.05, 1.02, .1], 1.7, [.05, 1.02, .1], 1.3, { show: 'L', c: 4 }),
  S('unan1', 1581, 1660, 'dream', BR, sit, 2.8, sit, 2.2, { ox: -.3 }),
  S('unan2', 1661, 1768, 'dream', BR, [0, 1.05, .4], 2.4, [0, 1.05, .4], 1.75, { c: 3, r0: -5, r1: 3 }),
  S('unan3', 1769, 1845, 'dream', BR, sit, 2.1, [0, 1.17, 0], 1.6, { r1: 4 }),
  S('sob2', 1846, 1972, 'hall', HL, [.1, .75, -1.8], 2.7, [.08, 1.05, -1.8], 3.6, { show: 'L', c: 3, r0: 6, kicks: [[1902, .008], [1940, .008]] }),
  S('susi1', 1973, 2050, 'hall', HL, ms, 2.8, [0, 1.3, 0], 2.1, { ox: -.3 }),
  S('susi2', 2051, 2134, 'hall', HL, [0, 1.15, .3], 1.9, [0, 1.12, .3], 1.4, { show: 'L', c: 4 }),
  S('sino', 2135, 2209, 'hall', HL, cu, 2.0, [0, 1.36, 0], 1.6, { show: 'L', r0: -4, r1: -7, kicks: [[2143, .025], [2190, .03]] }),
  S('huwag', 2210, 2262, 'hall', HL, cu, 2.1, [0, 1.36, 0], 1.7, { show: 'L', r0: 4, r1: 6, kicks: [[2213, .03], [2242, .03]] }),
  S('bukas', 2263, 2313, 'hall', HL, dr, 4.2, [.0, 1.3, -1.8], 1.7, { show: 'L', c: 3, fx: { bloom: 1.1 } }),
  S('loob1', 2314, 2366, 'dream', NR, [0, 1.3, -1], 5.0, [0, 1.25, -1], 4.2, { c: 1.5, ox: -.6 }),
  S('loob2', 2367, 2406, 'dream', NR, [0, .85, -.7], 2.6, [0, .8, -.7], 2.2, { c: 2, oy: .7 }),
  S('loob3', 2407, 2462, 'dream', NR, [-1.1, 2.25, -1.7], 2.6, [-.6, 2.25, -1.7], 2.4, { c: 2 }),
  S('loob4', 2463, 2574, 'dream', NR, [0, .34, .5], 2.8, [0, .24, .5], 1.6, { c: 3, oy: 1.1, e: 1, span: 9, kicks: [[2512, .03]] }),
  S('ikaw1', 2575, 2640, 'dream', NR, cu, 2.4, cu, 2.0, {}),
  S('ikaw2', 2641, 2698, 'dream', NR, cu, 2.2, [0, 1.36, 0], 1.5, { r1: -5 }),
  S('ikaw3', 2699, 2802, 'hall', HL, [0, 1.12, -.3], 4.3, [-.05, 1.15, -.3], 3.5, { show: 'L', c: 2, ox: .5, fx: { bloom: .9, dust: .8 } }),
  S('sob3', 2803, 2920, 'dream', NR, [0, 1.0, 0], 3.0, [0, 1.1, 0], 2.0, { ox: .4, fx: { bloom: .8 } }),
  S('naaksi1', 2921, 3022, 'rain', RD, [0, 1.1, 0], 3.7, [0, 1.15, 0], 2.7, { c: 3, r1: 5 }),
  S('naaksi2', 3023, 3174, 'dream', NR, ms, 2.7, cu, 1.75, { r0: -2 }),
  S('doktor1', 3175, 3264, 'hosp', HP, [0, 1.05, 0], 4.2, [0, 1.05, 0], 3.7, { c: 3 }),
  S('doktor2', 3265, 3324, 'hall', HL, [.38, 1.2, -.7], 3.6, [.42, 1.25, -.7], 2.9, { show: 'L', c: 3 }),
  S('doktor3', 3325, 3422, 'dream', NR, [0, .95, 0], 3.8, [0, 1.0, 0], 3.2, { c: 3, fx: { bloom: .8 } }),
  S('patay', 3423, 3550, 'dream', NR, cu, 2.1, [0, 1.36, 0], 1.45, {}),
  S('buhay', 3551, 3706, 'dream', NR, cu, 2.3, [0, 1.36, 0], 1.75, {}),
  S('g1', 3707, 3790, 'hosp', HP, [0, 1.12, 0], 4.0, [0, 1.08, 0], 3.3, { c: 3 }),
  S('g2', 3791, 3876, 'street', ST, [0, 1.3, 0], 2.8, [0, 1.3, 0], 2.2, { c: 4 }),
  S('g3', 3877, 3966, 'hosp', HP, [0, 1.05, 0], 4.2, [0, 1.05, 0], 3.8, { fx: { warm: .4, bloom: .7 }, c: 3 }),
  S('apo1', 3967, 4028, 'hosp', HP, [0, 1.12, 0], 4.3, [0, 1.12, 0], 4.0, { c: 3, ox: .1, fx: { warm: .4, bloom: .7 } }),
  S('apo2', 4029, 4106, 'hosp', HP, [0, 1.2, 0], 2.5, [0, 1.18, 0], 1.95, { fx: { warm: .4, bloom: .7 },}),
  S('ngayon1', 4107, 4178, 'warm', HL, dr, 4.4, [0, 1.25, -1.8], 2.6, { show: 'L', c: 2 }),
  S('ngayon2', 4179, 4322, 'warm', NR, [0, .98, -.6], 3.5, [0, .92, -.6], 2.2, { c: 2, oy: 1.1, e: 1, span: 9 }),
  S('akona', 4323, 4410, 'warm', NR, ms, 2.8, cu, 2.2, { ox: .2 }),
  S('hindi', 4411, 4500, 'warm', NR, [0, 1.2, 0], 4.2, [0, 1.22, 0], 3.6, { c: 3 }),
  S('dulo', 4501, TOTAL - 1, 'warm', NR, [0, 1.18, 0], 3.6, [0, 1.2, 0], 4.4, { c: 2 }),
  S('thumb', 9000, 9000, 'hall', HL, [0, 1.42, 0], 2.7, [0, 1.42, 0], 2.7, { show: 'L', c: 3 }),
];
export const TRANSITIONS = [[68, 'whip'], [117, 'punch'], [151, 'zoom'], [271, 'whip'], [373, 'zoom'], [506, 'whip'], [603, 'punch'], [691, 'zoom'], [751, 'whip'], [819, 'punch'], [885, 'zoom'], [959, 'whip'], [1039, 'punch'], [1103, 'whip'], [1207, 'zoom'], [1290, 'whip'], [1389, 'zoom'], [1509, 'whip'], [1581, 'zoom'], [1661, 'whip'], [1769, 'punch'], [1846, 'zoom'], [1973, 'whip'], [2051, 'whip'], [2135, 'zoom'], [2210, 'whip'], [2263, 'punch'], [2314, 'dive'], [2367, 'whip'], [2407, 'whip'], [2463, 'zoom'], [2575, 'whip'], [2641, 'punch'], [2699, 'zoom'], [2803, 'whip'], [2921, 'zoom'], [3023, 'zoom'], [3175, 'zoom'], [3265, 'whip'], [3325, 'whip'], [3423, 'zoom'], [3621, 'punch'], [3707, 'zoom'], [3791, 'whip'], [3877, 'whip'], [3967, 'zoom'], [4107, 'zoom'], [4179, 'dive'], [4323, 'whip'], [4411, 'whip'], [4501, 'zoom']];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[0];
/** how far the locked door is open */
export const doorK = (f) => { const s = shotAt(f).id; if (s === 'bukas0') return .5 * easeOut(win(f, 119, 148)); if (s === 'bukas') return ss(win(f, 2266, 2302)); if (s === 'gatas1') return .42 - .42 * ss(win(f, 1452, 1486)); if (s === 'ngayon1') return 1; return 0; };
const U = .002, tw = (f) => Math.floor(f / 2) * 2;
const card = (id, pos, draw, view, res, state, o = {}) => ({ id: id + '|' + view.join() + '|' + res + (o.soft ? 's' : ''), kind: 'fx', pos: [pos[0] + (view[0] + view[2] / 2) * U * (o.s || 1), pos[1] - (view[1] + view[3] / 2) * U * (o.s || 1), pos[2]], h: view[3] * U * (o.s || 1), key: JSON.stringify(state ?? 0), res: [Math.round(view[2] * res), Math.round(view[3] * res)], yaw: 0, soft: o.soft ?? false, unlit: false, shadow: o.shadow ?? !o.soft, order: o.order, opacity: o.opacity, roll: o.roll,
  draw: (g) => { g.save(); g.setTransform(res, 0, 0, res, -view[0] * res, -view[1] * res); draw(g); g.restore(); } });
const VP = [-310, -890, 620, 910];
const tear = (f, a, side, n = 50) => [side, q(clamp((f - a) / n), .03)];
const lap = { armL: { x: -34, y: -262, bend: -40 }, armR: { x: 40, y: -262, bend: 40 } }, dn = (w = 112, y = 306) => ({ armL: { x: -w, y: -y }, armR: { x: w, y: -y } });
const heart = { armL: { x: -26, y: -424, bend: -56 }, armR: { x: 26, y: -424, bend: 56 } };
const put = (x, y, fn, r = 0, s = 1) => (g) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); fn(g); g.restore(); };
export const actorsAt = (f) => {
  const s = shotAt(f), g = s.id, X = s.X, A = [], add = (x) => A.push(x), t2 = tw(f), br = q(.01 * Math.sin(t2 * .09), .002), u0 = f - s.a;
  const who = (fn, id, seed) => (o = {}, pos = [0, 0, 0], res = 2.4, V = VP) => { const st = { squash: br * (seed % 2 ? 1 : -1), ...o, f: { blink: blinkAt(t2, seed), ...(o.f || {}) } }; const key = { ...st, h: o.k ?? (o.heldF ? 1 : 0) }; add(card(id, [X + pos[0], pos[1], pos[2]], (c) => fn(c, st), V, res, key)); };
  const M = who(T.drawMira, 'mi', 3), C = who(T.drawCora, 'co', 8);
  const prop = (id, fn, view, x, y, z, res = 2.4, st = 0, o = {}) => add(card(id, [X + x, y, z], fn, view, res, st, { shadow: false, ...o }));
  const glow = (id, x, y, z, h, col, op = 1) => add({ id, kind: 'fx', pos: [X + x, y, z], h, key: col, draw: (c) => { const r = c.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, `rgba(${col},.85)`); r.addColorStop(.4, `rgba(${col},.32)`); r.addColorStop(1, `rgba(${col},0)`); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }, yaw: 'full', soft: true, res: [256, 256], unlit: true, order: 4, opacity: op });
  const lock = (open, r = 0) => prop('lk', (c) => { c.save(); c.rotate(r); T.drawLock(c, open); c.restore(); }, [-110, -170, 220, 260], .36, 1.12, -1.62, 3, [open, r], { s: .62 });
  const under = (o = .8) => glow('ug', 0, .1, -1.5, 1.7, '255,222,150', q(o + .12 * Math.sin(f * .13), .02));
  const baby = (id, x, y, z, r, fb, o = {}) => prop(id, (c) => T.drawBaby(c, { r, f: fb }), [-190, -190, 380, 410], x, y, z, 2.4, [r, fb], o);
  const cry = (a, b, c = a + 26) => [tear(t2, a, 1), tear(t2, b, -1), tear(t2, c, 1)];
  switch (g) {
    case 'sino': { const o = f < 1000 ? 0 : 2141; const id = f < 1000 ? 'tr1' : 'sino'; M({ lean: 4, armL: { x: -150, y: -400, bend: -30 }, armR: { x: 150, y: -400, bend: 30 }, f: { mood: -.95, ang: .5, wet: 1, m: f < 3 ? .85 : talk(id, f), blush: .7, blink: 0, tear: [[-1, q(clamp((f - o + 18) / 46), .03)], [1, q(clamp((f - o + 4) / 50), .03)]] } }, [-.05, 0, 0], 2.8); break; }
    case 'huwag': { const id = f < 1000 ? 'tr2' : 'huwag'; lock(0); C({ lean: -3, armL: { x: -205, y: -500, bend: -20 }, armR: { x: 205, y: -500, bend: 20 }, f: { kind: 'wide', mood: -.9, ang: .35, wet: .6, m: talk(id, f), blink: 0 } }, undefined, 2.8, [-360, -890, 720, 910]); break; }
    case 'bukas0': case 'bukas': under(1); glow('dg', -.1, 1.2, -1.2, 3.4, '255,236,190', q(.9 * doorK(f) + .05, .02)); if (g === 'bukas' && f < 2284) M({ lean: 3, armL: { x: -110, y: -330 }, armR: { x: 130, y: -480, bend: 20 }, f: { kind: 'wide', mood: -.5, ang: -.4, wet: 1 } }, [lerp(-.3, -.75, ss(win(f, 2263, 2284))), 0, -.6], 2); break;
    case 'hook1': { const turn = f > 214; under(.9); lock(0, q(.12 * Math.sin(f * .5) * (turn ? 0 : 1), .02)); C({ lean: 2, armL: { x: -150, y: -545, bend: -20 }, armR: { x: 112, y: -306 }, f: turn ? { turn: .1, lx: .5, kind: 'half', mood: -.55, ang: .45 } : { turn: -.45, lx: -.8, ly: -.1, mood: -.35, ang: .15 } }, [.72, 0, -1.2], 2.1); break; }
    case 'hook2': M({ sit: 1, hy: 4, armL: { x: -44, y: -440, bend: -50 }, armR: { x: 44, y: -440, bend: 50 }, tilt: q(1.5 * Math.sin(t2 * .3), .5), f: { kind: 'wide', lx: q(.8 * Math.sin(f * .06), .2), mood: -.5, ang: -.5, by: .7 } }); break;
    case 'sob': case 'sob2': under(1); lock(0, q(.1 * Math.sin(f * .9) * Math.max(0, Math.sin(f * .07)), .02)); break;
    case 'nay': M({ tilt: -3, armL: { x: -40, y: -440, bend: -56 }, armR: { x: 52, y: -450, bend: 56 }, f: { lx: .3, kind: 'wide', mood: -.4, wet: .6, ang: -.6, m: talk('nay', f) * .7 } }); under(.7); break;
    case 'walang': glow('cg', 0, .7, .3, 1.5, '255,214,150', .14); C({ armL: { x: -60, y: -400, bend: -40 }, armR: { x: 60, y: -400, bend: 40 }, f: { kind: f > 648 ? 'half' : 'open', mood: -.4, ang: .4, m: talk('walang', f), ly: .1 } }, undefined, 2.8); break;
    case 'barko': M({ sit: 1, hy: 6, armL: { x: -80, y: -330, bend: -30 }, armR: { x: 80, y: -330, bend: 30 }, heldF: (c) => { put(0, -344, T.drawHusband, -.04, .82)(c); for (const k of [-1, 1]) { c.fillStyle = '#d09468'; c.strokeStyle = T.INK; c.lineWidth = 7; c.beginPath(); c.ellipse(k * 92, -330, 24, 26, 0, 0, 7); c.fill(); c.stroke(); } }, f: { ly: .7, pitch: .15, mood: .1, wet: .5, ang: -.5 } }, undefined, 2.6); break;
    case 'dalawa': M({ ...dn(), f: { turn: .3, lx: .8, mood: -.25, ang: -.3 } }, [-.42, 0, 0], 2.1); C({ armL: { x: -60, y: -400, bend: -40 }, armR: { x: 60, y: -400, bend: 40 }, f: { turn: f < 790 ? .3 : -.2, lx: f < 790 ? .5 : -.7, kind: 'half', mood: -.4, ang: .35 } }, [.42, 0, -.1], 2.1); break;
    case 'sinoyon': M({ sit: 1, tilt: -4, ...lap, f: { kind: f > 850 ? 'wide' : 'open', lx: q(lerp(-.2, .9, ss(win(f, 826, 850))), .1), mood: -.4, ang: -.3, by: .5 } }, undefined, 2.8); break;
    case 'buhat1': M({ armL: { x: -138, y: -404, bend: -20 }, armR: { x: 138, y: -404, bend: 20 }, hy: q(3 * Math.sin(t2 * .3), 1), heldF: put(0, -360, T.drawBasin), f: { mood: .4, ly: .2, ang: -.1 } }); break;
    case 'buhat2': { const u = ss(win(f, 966, 984)), W = (c) => put(u * -20, -360, T.drawBasin)(c); M({ lean: -3 * u, armL: { x: -110, y: -330 }, armR: u > .5 ? { x: 130, y: -470, bend: 20 } : { x: 120, y: -390 }, f: { turn: .3, lx: .7, kind: u > .5 ? 'wide' : 'open', mood: -.4, by: .6 * u, m: u > .5 && f < 1000 ? .3 : 0 } }, [-.36, 0, -.06], 2.1); C({ lean: -4, armL: { x: -160, y: -404, bend: -20 }, armR: { x: 120, y: -404, bend: 20 }, heldF: W, k: q(u, .1), keys: 0, f: { turn: -.35, lx: -.7, mood: -.7, ang: .5 } }, [lerp(.62, .4, u), 0, 0], 2.1); break; }
    case 'maupo': C({ lean: -2, armL: { x: -150, y: -470, bend: -30, }, armR: { x: 175, y: -560, bend: 30 }, f: { mood: -.85, ang: .55, m: talk('maupo', f), kind: 'open' } }, undefined, 2.8, [-360, -890, 720, 910]); break;
    case 'singsing': { const k = f > 1150; M({ armL: { x: -50, y: -330, bend: -30 }, armR: { x: 54, y: -466, bend: 60 }, tilt: 2, f: { ly: k ? -.1 : .7, lx: .2, pitch: k ? 0 : .15, kind: k ? 'wide' : 'open', mood: -.5, ang: -.55, by: k ? .7 : 0, wet: .7 } }); break; }
    case 'sangla': C({ armL: { x: -60, y: -390, bend: -40 }, armR: { x: 70, y: -500, bend: 40 }, heldF: put(76, -560, T.drawRing, .1, .95), f: { turn: .15, lx: .4, ly: .3, mood: -.4, ang: -.2, wet: f > 1250 ? .6 : 0 } }, [0, 0, -.7], 2.6); glow('rg', .15, 1.13, -.6, .5, '255,240,170', q(.6 + .3 * Math.sin(f * .3), .05)); break;
    case 'tanong': { const k = f > 1330; C({ armL: { x: -60, y: -400, bend: -40 }, armR: { x: 60, y: -400, bend: 40 }, tilt: k ? 3 : 0, f: { turn: k ? .35 : 0, lx: k ? .8 : 0, ly: k ? .4 : 0, kind: 'half', mood: -.4, ang: k ? -.3 : .4, wet: k ? .8 : 0, m: talk('tanong', f) } }, undefined, 2.8); break; }
    case 'gatas1': under(.9); C({ keys: 0, lean: 3, armL: { x: -110, y: -320 }, armR: { x: 96, y: -420, bend: 40 }, heldF: put(104, -440, (c) => T.drawBottle(c, .72)), f: { turn: .3, lx: f % 60 > 30 ? .8 : -.5, mood: -.35, ang: -.1 } }, [lerp(.08, .34, ss(win(f, 1395, 1500))), .02 * Math.abs(Math.sin(f * .2)), -.9], 2.2); break;
    case 'gatas2': prop('bt', (c) => { T.arm(c, 250, 260, 66, 30, { col: '#c08355', w: 60, bend: 26, hand: 44, sleeve: '#9c2f4a', sl: .5 }); T.drawBottle(c, 1.5); T.arm(c, 80, 34, 44, 16, { col: '#c08355', w: 34, bend: 0, hand: 32 }); }, [-160, -280, 440, 560], 0, 1.02, .1, 3, 0, { s: .82 }); glow('bg', 0, 1.02, -.2, 1.5, '200,230,255', .5); break;
    case 'unan1': M({ sit: 1, armL: { x: -34, y: -262, bend: -40 }, armR: { x: 100, y: -640, bend: -80 }, tilt: 5, f: { ly: .1, kind: f < 1610 ? 'half' : 'open', mood: -.4, wet: 1, ang: -.4, tear: [tear(t2, 1596, 1, 60)] } }); break;
    case 'unan2': prop('pw', (c) => T.drawPillow(c, q(clamp(.3 + u0 / 60), .05)), [-230, -150, 460, 300], 0, 1.05, .4, 3, q(clamp(.3 + u0 / 60), .05), { s: .74, shadow: true }); break;
    case 'unan3': M({ sit: 1, ...heart, tilt: 4, f: { kind: 'wide', lx: q(.5 * Math.sin(f * .08), .2), mood: -.5, wob: 1, wet: 1, ang: -.6, by: .4 } }, undefined, 2.8); break;
    case 'susi1': M({ lean: 2, armL: { x: -150, y: -400, bend: -20 }, armR: { x: 60, y: -430, bend: 50 }, f: { mood: -.55, ang: .4, wet: .8, lx: f < 2010 ? -.5 : 0 } }, [q(.02 * Math.sin(f * .3), .004), 0, 0], 2.5); break;
    case 'susi2': { const r = q(.12 * Math.sin(f * .35), .02), y = lerp(1.6, 1.32, back(win(f, 2051, 2064), 1.3)); prop('ks', (c) => { T.arm(c, 210, -240, 26, -52, { col: '#d09468', w: 52, bend: -30, hand: 40, sleeve: '#b9a0ea', sl: .4 }); c.save(); c.rotate(r); T.drawKeys(c, 1.7); c.restore(); T.arm(c, 30, -50, 8, -34, { col: '#d09468', w: 28, bend: 0, hand: 28 }); }, [-190, -260, 420, 540], 0, y, .3, 3, r, { s: .85 }); glow('kg', 0, 1.1, .1, 1.1, '255,220,120', .4); break; }
    case 'loob1': break;
    case 'loob2': glow('ng', 0, .8, -.6, 1.6, '200,220,255', .35); break;
    case 'loob3': break;
    case 'loob4': prop('sl', T.drawSlippers, [-160, -130, 320, 260], 0, .2, .5, 3.4, 0, { s: .8, shadow: true }); glow('sg', 0, .3, .3, 1.3, '255,200,220', q(.35 + .15 * Math.sin(f * .15), .02)); break;
    case 'ikaw1': C({ ...heart, keys: 0, f: { mood: -.4, wob: 1, wet: 1, ang: -.65, m: talk('ikaw', f), tear: cry(2592, 2618, 2660) } }, undefined, 2.8); break;
    case 'ikaw2': M({ armL: { x: -40, y: -440, bend: -56 }, armR: { x: 40, y: -440, bend: 56 }, f: { kind: 'wide', mood: -.4, wet: 1, ang: -.5, by: .9, m: .25, blink: 0, tear: [tear(t2, 2664, 1)] } }, undefined, 2.8); break;
    case 'ikaw3': under(1); M({ bare: 1, tilt: 5, armL: { x: -140, y: -470, bend: -10 }, armR: { x: 150, y: -480, bend: 10 }, f: { turn: .2, kind: 'shut', mood: -.6, wob: 1, ang: -.7, tear: cry(2706, 2736, 2766) } }, [lerp(-.5, -.12, win(f, 2699, 2802)), .012 * Math.abs(Math.sin(f * .15)), -.3], 2.3); C({ ...heart, keys: 0, f: { turn: -.35, lx: -.6, mood: -.7, wet: 1, ang: -.7, tear: [tear(t2, 2730, -1)] } }, [.5, 0, -.95], 2); break;
    case 'sob3': glow('ng', 0, 1.1, -.5, 2.4, '190,205,255', .4); M({ sit: 1, bare: 1, tilt: q(5 + 3 * Math.sin(t2 * .1), .5), armL: { x: -30, y: -400, bend: -56 }, armR: { x: 30, y: -390, bend: 56 }, heldF: (c) => { put(0, -360, T.drawOnesie, .1, 1.05)(c); T.arm(c, 74, -430, 36, -376, { col: '#d09468', w: 32, bend: 14, hand: 26 }); T.arm(c, -74, -430, -36, -360, { col: '#d09468', w: 32, bend: -14, hand: 26 }); }, f: { kind: 'shut', mood: -.8, wob: 1, ang: -.75, m: talk('sob3', f), tear: cry(2806, 2836, 2870) } }, undefined, 2.7); break;
    case 'naaksi1': { const u = win(f, 2940, 3014); M({ bump: 1, lean: -3 * u, armL: { x: 0, y: -290, bend: -40 }, armR: u > .4 ? { x: 150, y: -640, bend: 40 } : { x: 40, y: -370, bend: 40 }, f: { turn: .2, lx: .6, kind: u > .4 ? 'wide' : 'open', mood: u > .4 ? -.7 : .4, m: u > .55 ? .6 : 0, ang: u > .4 ? -.5 : 0, by: u } }, undefined, 2.4); for (const k of [-1, 1]) glow('hl' + k, .75 + k * .22 - .5 * u, .75, .6, .5 + 3.4 * u * u, '255,246,214', q(.4 + .6 * u, .02)); for (let i = 0; i < 14; i++) { const x = ((i * .173 + 100) % 1) * 2.6 - 1.3, y = 2.6 - ((f * .09 + i * .37) % 2.7); prop('rn' + i, (c) => { c.strokeStyle = 'rgba(200,220,255,.7)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, -40); c.lineTo(-6, 40); c.stroke(); }, [-14, -48, 28, 96], x, y, .4 + (i % 3) * .2, 2, 0, { soft: true }); } break; }
    case 'naaksi2': M({ tilt: q(3 * Math.sin(t2 * .05), .5), armL: { x: -126, y: -690, bend: 90 }, armR: { x: 126, y: -690, bend: -90 }, f: { kind: f > 3096 ? 'shut' : 'open', ly: .4, mood: -.75, wob: 1, wet: 1, ang: -.7, m: 0, tear: cry(3036, 3066, 3104) } }, undefined, 2.7); break;
    case 'doktor1': M({ band: 1, sit: 1, tilt: 10, ...lap, f: { kind: 'shut', mood: -.15, ang: -.4 } }, [-.38, 0, 0], 2.2); C({ sit: 1, lean: -4, tilt: -6, keys: 0, armL: { x: -150, y: -300, bend: -10 }, armR: { x: 20, y: -300, bend: 50 }, f: { turn: -.35, lx: -.6, ly: .3, mood: -.6, wet: 1, ang: -.7, tear: [tear(t2, 3190, 1), tear(t2, 3230, -1)] } }, [.36, 0, .02], 2.2); break;
    case 'doktor2': under(.7); lock(0, q(.05 * Math.sin(f * .5), .02)); C({ lean: -2, keys: 0, armL: { x: -130, y: -548, bend: -20 }, armR: { x: 30, y: -430, bend: 56 }, f: { turn: -.2, ly: .5, kind: 'shut', mood: -.75, ang: -.7, tear: [tear(t2, 3272, 1), tear(t2, 3296, -1)] } }, [.62, 0, -.9], 2.3); break;
    case 'doktor3': glow('ng', 0, 1.1, -.5, 2.8, '255,214,170', .4); M({ sit: 1, bare: 1, tilt: 16, ...lap, f: { kind: 'shut', mood: -.2, ang: -.5, tear: [tear(t2, 3340, -1, 70)] } }, [-.2, 0, 0], 2.4); C({ sit: 1, tilt: -12, lean: -3, keys: 0, armL: { x: -230, y: -400, bend: -40 }, armR: { x: -60, y: -300, bend: 50 }, f: { turn: -.3, lx: -.5, ly: .4, mood: -.3, wet: 1, ang: -.7, tear: [tear(t2, 3350, 1)] } }, [.3, 0, -.08], 2.4, [-340, -890, 650, 910]); break;
    case 'patay': M({ ...heart, f: { mood: -.75, wob: 1, wet: 1, ang: -.8, m: talk('patay', f), ly: -.1, blink: 0, tear: cry(3426, 3456, 3500) } }, undefined, 3); break;
    case 'buhay': { const k = f > 3590; C({ keys: 0, tilt: k ? 3 : 0, armL: { x: -30, y: -440, bend: -56 }, armR: { x: 30, y: -440, bend: 56 }, f: { mood: k ? .75 : -.5, wob: k ? 0 : 1, wet: 1, ang: -.6, kind: f > 3640 && f < 3654 ? 'happy' : 'open', m: talk('buhay', f), tear: cry(3560, 3598, 3640) } }, undefined, 2.8); if (k) glow('hg', 0, 1.35, -.5, 2.6, '255,220,150', q(.5 * win(f, 3590, 3640), .02)); break; }
    case 'g1': C({ keys: 0, lean: -5, tilt: -6, armL: { x: -190, y: -350, bend: -20 }, armR: { x: 50, y: -390, bend: 40 }, heldF: put(-196, -380, (c) => T.drawBottle(c, .6), -.9), f: { turn: -.35, lx: -.5, ly: .6, mood: .7, wet: .8, ang: -.4 } }, [.36, 0, -.15], 2.2, [-340, -890, 650, 910]); prop('inc', (c) => T.drawIncub(c, { f: { kind: 'happy', mood: .5 } }), [-210, -170, 420, 440], -.24, .84, .1, 2.6, 0, { shadow: true, s: .8 }); break;
    case 'g2': C({ keys: 0, tilt: 4, armL: { x: -50, y: -420, bend: -50 }, armR: { x: 50, y: -480, bend: 56 }, heldF: put(40, -528, T.drawRing, .1, .9), f: { ly: .7, pitch: .15, mood: -.55, wob: 1, wet: 1, ang: -.7, tear: [tear(t2, 3800, 1), tear(t2, 3836, -1)] } }, undefined, 2.6); break;
    case 'g3': M({ band: 1, sit: 1, tilt: 8, ...lap, f: { kind: 'shut', mood: .1, ang: -.2 } }, [-.42, 0, -.1], 2.1); C({ sit: 1, tilt: q(9 + 3 * Math.sin(t2 * .05), .5), keys: 0, ...lap, f: { kind: 'shut', mood: .1, ang: -.4 } }, [.06, 0, 0], 2.1); prop('inc2', (c) => T.drawIncub(c, { f: { kind: 'shut', mood: .4 } }), [-210, -170, 420, 440], .56, .62, .12, 2.4, 0, { shadow: true, s: .62 }); glow('wg', .1, 1.9, -1, 3, '255,232,180', .5); break;
    case 'apo1': { const u = ss(win(f, 3990, 4020)); M({ armL: { x: -60, y: -380, bend: -40 }, armR: { x: 150, y: -380, bend: 10 }, f: { turn: .3, lx: .6, ly: .4, mood: .2, wob: 1, wet: 1, ang: -.7, m: .15, tear: [tear(t2, 3975, 1), tear(t2, 4002, -1)] } }, [-.42, 0, -.05], 2.2); C({ keys: 0, lean: -5 * u, armL: { x: -130, y: -390, bend: -30 }, armR: { x: 40, y: -370, bend: 50 }, f: { turn: -.35, lx: -.5, ly: .4, mood: .8, wet: 1, ang: -.4, m: talk('apo', f) } }, [.38, 0, -.05], 2.2); baby('b1', lerp(.16, -.02, u), .84, .12, 1.15, { kind: 'open', mood: .3, lx: -.4 }, { s: .72 }); break; }
    case 'apo2': glow('mg', 0, 1.1, -.4, 2.6, '255,226,160', .55); M({ tilt: 8, armL: { x: -110, y: -400, bend: -30, back: 1 }, armR: { x: 112, y: -350, bend: 30, back: 1 }, heldF: (c) => { put(14, -380, (c) => T.drawBaby(c, { r: 1.05, f: { kind: f > 4070 ? 'happy' : 'open', mood: .8, ly: -.3 } }), 0, .9)(c); T.arm(c, -98, -470, -34, -336, { col: '#d09468', w: 36, bend: -40, hand: 27, sleeve: '#b9a0ea', sl: .35 }); }, k: f > 4070 ? 2 : 1, f: { ly: .75, pitch: .15, mood: .75, wet: 1, ang: -.55, kind: f > 4076 ? 'happy' : 'open', tear: cry(4034, 4060, 4084) } }, undefined, 2.8); break;
    case 'ngayon1': glow('dg', 0, 1.2, -1.3, 3.2, '255,230,170', .7); prop('lk2', (c) => T.drawLock(c, 1), [-110, -170, 260, 260], .68, 1.2, -1.68, 3, 1, { s: .55 }); break;
    case 'ngayon2': case 'akona': case 'hindi': { const c1 = g === 'ngayon2'; if (c1) { baby('bc', .06, 1.0, -.86, 1.2, { kind: 'shut', mood: -.8, ang: -.5, m: q(.45 + .45 * Math.abs(Math.sin(t2 * .16)), .15), tear: [tear(t2, 4200, 1), tear(t2, 4250, -1)] }, { s: .95 }); glow('cg', 0, 1.1, -1.4, 2.6, '255,224,150', .4); break; }
      if (g === 'akona') { C({ keys: 0, tilt: q(5 + 2 * Math.sin(t2 * .06), .5), armL: { x: -110, y: -320 }, armR: { x: 74, y: -430, bend: 50 }, heldF: put(84, -452, (c) => T.drawBottle(c, .72)), f: { kind: 'half', mood: .45, ang: -.35, m: talk('akona', f) } }, undefined, 2.6); break; }
      M({ armL: { x: -110, y: -320 }, armR: { x: 200, y: -500, bend: 0 }, tilt: 5, f: { turn: .3, lx: .6, mood: .95, wet: .5, ang: -.3, blush: .8, kind: f > 4476 ? 'happy' : 'open', m: talk('hindi', f) } }, [-.38, 0, .02], 2.3); C({ keys: 0, tilt: -4, armL: { x: -60, y: -400, bend: -40 }, armR: { x: 60, y: -400, bend: 40 }, heldF: put(60, -440, (c) => T.drawBottle(c, .72)), f: { turn: -.3, lx: -.6, mood: f > 4460 ? .9 : .2, wet: .9, ang: -.4, tear: [tear(t2, 4466, 1)] } }, [.38, 0, -.05], 2.2); break; }
    case 'dulo': { glow('eg', 0, 1.3, -.7, 3.4, '255,224,150', .6); const h = f > 4530; C({ keys: 0, tilt: -10, armL: { x: -190, y: -470, bend: 10 }, armR: { x: 40, y: -390, bend: 50 }, f: { turn: -.3, lx: -.5, ly: .4, mood: 1, kind: h ? 'happy' : 'open', wet: 1, ang: -.3, blush: .8, tear: [tear(t2, 4540, 1)] } }, [.28, 0, -.1], 2.3, [-340, -890, 650, 910]); M({ tilt: 9, armL: { x: -110, y: -400, bend: -30, back: 1 }, armR: { x: 112, y: -350, bend: 30, back: 1 }, heldF: (c) => { put(10, -380, (c) => T.drawBaby(c, { r: 1.05, f: { kind: h ? 'happy' : 'open', mood: 1, ly: -.3 } }), 0, .9)(c); T.arm(c, -98, -470, -34, -336, { col: '#d09468', w: 36, bend: -40, hand: 27, sleeve: '#b9a0ea', sl: .35 }); }, k: h ? 2 : 1, f: { ly: .5, mood: 1, wet: .8, ang: -.35, kind: h ? 'happy' : 'open', blush: .8 } }, [-.2, 0, 0], 2.4); break; }
    case 'thumb': under(1); prop('lkt', (c) => T.drawLock(c, 0), [-110, -170, 220, 260], .22, .84, .4, 3.4, 0, { s: .8 }); M({ tilt: -3, armL: { x: -34, y: -450, bend: -56 }, armR: { x: 40, y: -360, bend: 40 }, f: { kind: 'wide', mood: -.6, ang: -.55, by: 1, wet: 1, m: .5, tear: [[-1, .5], [1, .75]] } }, [-.1, 0, 0], 2.6); break;
  }
  return A;
};
export const lookAt = (f) => { let fl = 0; for (const [a, v] of [[151, .5], [2314, .6], [2699, .4], [3707, .5], [4107, .5], [4501, .4]]) if (f >= a && f < a + 12) fl = Math.max(fl, v * (1 - (f - a) / 12)); if (f > 3004 && f < 3036) fl = f < 3023 ? win(f, 3004, 3022) : 1 - win(f, 3023, 3036); return { fade: f > 8000 ? 0 : f > 4586 ? ss(win(f, 4586, 4608)) : 0, flash: fl }; };
