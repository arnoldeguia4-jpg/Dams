// "Alas-Singko" (original story): shots, cameras, acting. Pure functions of the frame.
// Part 1 is what Ligaya believes she sees (M, x 0); part 2 is the same platform as it is now (N, x 60).
import { ss, easeOut, win, clamp, lerp, blinkAt, q } from './engine.js';
import * as T from './toons.js';
import L from './lines.js';
export const TOTAL = L.total;
const by = Object.fromEntries(L.lines.map((l) => [l.id, l]));
const talk = (id, f) => { const l = by[id], t = f / 30; if (t < l.a || t > l.b) return 0; return q(L.mouth[f] || 0, .12); };
const M = 0, N = 60, HO = 120, CH = 160;
const FX = { gold: { bloom: .75, dust: .6, warm: .6 }, rain: { bloom: .3, dust: 0, warm: 0 }, now: { bloom: .45, dust: .5, warm: .2 }, home: { bloom: .6, dust: .6, warm: .5 }, dim: { bloom: .35, dust: .5, warm: 0 }, dusk: { bloom: .8, dust: .6, warm: .55 } };
/** shot: look point [x,y,z] relative to the set, distance d0 -> d1, small camera offset ox/oy */
const S = (id, a, b, light, X, l0, d0, l1, d1, o = {}) => { l1 = l1 || l0; const ox = o.ox || 0, oy = o.oy || 0; const p = (l, d, k) => [X + l[0] + ox * k, l[1] + oy * k + .03, l[2] + d]; return { id, a, b, light, X, at: [X + l0[0], 0, 0], fx: FX[light], span: 5, kicks: o.kicks, board: o.board, train: o.train, rain: o.rain, dof: () => (o.c === undefined ? { c: 6, pt: [X + l1[0], l1[1], l1[2]] } : { c: o.c, pt: [X + l1[0], l1[1], l1[2]] }),
  cam: [{ f: a, pos: p(l0, d0, 1), look: [X + l0[0], l0[1], l0[2]], fov: o.fov || 35, roll: o.r0 || 0 }, { f: b, pos: p(l1, d1, .35), look: [X + l1[0], l1[1], l1[2]], fov: o.fov || 35, roll: o.r1 || 0 }] }; };
const LX = -.34, TX = .36;                       // their two places on the bench
const l1 = [LX, 1.12, 0], t1 = [TX, 1.14, 0], two = [0, 1.02, 0];
export const SHOTS = [
  S('hook1', 0, 108, 'gold', M, [LX + .1, 1.08, 0], 3.3, l1, 2.1, { ox: .5 }),
  S('hook2', 109, 222, 'gold', M, two, 4.6, two, 4.0, { ox: -.3, c: 3 }),
  S('relo1', 223, 284, 'gold', M, [0, 1.1, 0], 4.6, [0, 1.15, 0], 3.7, { ox: .4, c: 3, train: 'stop' }),
  S('relo2', 285, 362, 'gold', M, [0, 1.0, .4], 3.1, [-.05, 1.0, .4], 2.5, { train: 'stop' }),
  S('sayo1', 363, 450, 'gold', M, [.3, 1.34, 0], 2.3, [.3, 1.36, 0], 1.8, { ox: -.3, train: 'stop' }),
  S('sayo2', 451, 530, 'gold', M, [0, 1.25, 0], 2.7, [0, 1.3, 0], 2.1, { train: 'leave' }),
  S('araw1', 531, 650, 'gold', M, [LX * .4, 1.3, 0], 6.2, [LX * .7, 1.1, 0], 4.2, { c: 2, board: 1, oy: .5 }),
  S('araw2', 651, 750, 'gold', M, [0, 1.0, .4], 2.0, [-.2, 1.0, .4], 1.3),
  S('matanda', 751, 890, 'gold', M, [.03, 1.1, 0], 4.6, [.03, 1.12, 0], 4.2, { c: 2 }),
  S('miss', 891, 978, 'gold', M, [.02, 1.06, 0], 4.2, [.03, 1.08, 0], 3.9, { ox: .3, c: 4 }),
  S('opo', 979, 1064, 'gold', M, l1, 2.3, l1, 1.9, { ox: .3 }),
  S('gwapo', 1065, 1107, 'gold', M, t1, 2.2, t1, 1.95, { ox: -.3 }),
  S('mas', 1108, 1180, 'gold', M, l1, 2.0, l1, 1.7, { ox: .25 }),
  S('tawa', 1181, 1340, 'gold', M, t1, 2.7, [TX, 1.2, 0], 1.55, { ox: -.4 }),
  S('pan1', 1341, 1455, 'gold', M, two, 4.2, [0, .98, 0], 3.9, { c: 3 }),
  S('pan2', 1456, 1535, 'gold', M, l1, 2.3, l1, 1.9),
  S('tren1', 1536, 1622, 'gold', M, [.02, 1.15, 0], 4.5, [.04, 1.2, 0], 4.0, { c: 2, train: 'arrive', kicks: [[1606, .02]] }),
  S('tren2', 1623, 1715, 'gold', M, [-.3, 1.2, 0], 3.3, [-.3, 1.28, 0], 2.2, { train: 'stop', c: 4 }),
  S('wala1', 1716, 1808, 'gold', M, [0, 1.2, 0], 4.6, [0, 1.2, 0], 4.0, { c: 2, train: 'stop' }),
  S('wala2', 1809, 1868, 'gold', M, [0, 1.2, 0], 4.2, [0, 1.3, 0], 6.0, { c: 2, board: 1 }),
  S('limot', 1869, 1955, 'gold', M, l1, 2.3, l1, 1.75, { r1: 2 }),
  S('hindika', 1956, 2064, 'gold', M, t1, 2.3, t1, 1.8, { ox: -.3 }),
  S('galit', 2065, 2130, 'gold', M, [LX, 1.3, 0], 2.1, [LX, 1.3, 0], 1.8, { r0: -4, r1: -6, kicks: [[2097, .03]] }),
  S('ulan1', 2131, 2200, 'rain', M, t1, 2.2, t1, 2.0, { rain: 1 }),
  S('ulan2', 2201, 2300, 'rain', M, [0, 1.2, 0], 4.6, [0, 1.16, 0], 4.0, { rain: 1, c: 3 }),
  S('kamay1', 2301, 2455, 'rain', M, [-.02, 1.0, .4], 3.2, [.02, 1.0, .4], 2.3, { rain: 1 }),
  S('mukha1', 2456, 2489, 'rain', M, l1, 2.0, l1, 1.75, { rain: 1 }),
  S('mukha2', 2490, 2533, 'rain', N, l1, 1.75, l1, 1.95, { rain: 1, kicks: [[2491, .03]] }),
  S('balik', 2534, 2672, 'rain', N, [0, 1.16, 0], 4.0, [0, 1.32, 0], 6.6, { rain: 1, c: 1.5, board: 1 }),
  S('takbo', 2673, 2790, 'gold', M, [.2, 1.15, 0], 5.0, [.1, 1.15, 0], 3.9, { c: 3, train: 'stop' }),
  S('tagal1', 2791, 2855, 'gold', M, [0, 1.2, 0], 3.0, [0, 1.26, 0], 2.5, { train: 'stop', ox: .3 }),
  S('kasal', 2856, 2905, 'home', CH, [0, 1.35, 0], 4.9, [0, 1.3, 0], 4.2, { c: 2 }),
  S('tumanda', 2906, 2960, 'home', HO, [0, 1.2, 0], 4.2, [0, 1.22, 0], 3.7, { c: 3 }),
  S('umaga', 2961, 3100, 'home', HO, [.03, 1.2, 0], 4.5, [.02, 1.25, 0], 4.0, { ox: -.4, c: 4 }),
  S('sino', 3101, 3160, 'dim', HO, [-.35, 1.28, 0], 2.1, [-.35, 1.28, 0], 1.75, { r1: -2 }),
  S('doktor', 3161, 3275, 'dim', HO, [0, 1.35, 0], 2.8, [0, 1.36, 0], 2.0),
  S('kuwadro', 3276, 3480, 'dim', HO, [0, 1.15, -1.4], 4.2, [0, .62, -1.4], 2.7, { c: 0 }),
  S('nawala1', 3481, 3560, 'dim', HO, [.2, 1.2, 0], 3.6, [-.1, 1.25, 0], 2.7, { r0: 4, r1: -3 }),
  S('nawala2', 3561, 3680, 'dusk', N, [0, 1.15, 0], 5.0, [.02, 1.2, 0], 4.1, { c: 2.5 }),
  S('sarado1', 3681, 3810, 'now', N, [-1.0, .9, -1.5], 4.6, [.4, 1.45, -1.5], 6.6, { c: 0, board: 1, oy: .5 }),
  S('sarado2', 3811, 3890, 'now', N, [.45, .74, .2], 2.4, [.45, .74, .2], 1.75, { kicks: [[3869, .015]] }),
  S('sarado3', 3891, 3962, 'now', N, [0, 1.05, 0], 3.9, [0, 1.1, 0], 4.5, { c: 3 }),
  S('anak', 3963, 4125, 'now', N, [0, 1.25, 0], 4.5, [0, 1.28, 0], 4.0, { ox: .4, c: 4 }),
  S('akonaman', 4126, 4280, 'now', N, [.3, 1.36, 0], 2.7, [.3, 1.38, 0], 1.75, { ox: -.4 }),
  S('ligaw1', 4281, 4345, 'dusk', N, [.42, 1.25, 0], 3.0, [.4, 1.25, 0], 2.6),
  S('ligaw2', 4346, 4415, 'dusk', N, two, 4.4, two, 3.9, { c: 3, ox: -.3 }),
  S('mas2', 4416, 4500, 'dusk', N, l1, 2.0, l1, 1.7, { ox: .25 }),
  S('kanina1', 4501, 4598, 'rain', N, [-.02, 1.0, .4], 3.0, [.02, 1.0, .4], 2.5, { rain: 1 }),
  S('kanina2', 4599, 4648, 'rain', N, [-.24, 1.0, .4], 1.6, [-.26, .98, .4], .95, { rain: 1 }),
  S('kanina3', 4649, 4712, 'rain', N, two, 4.3, [0, 1.08, 0], 3.9, { rain: 1, c: 4 }),
  S('tomas', 4713, 4765, 'rain', N, l1, 1.95, l1, 1.65, { rain: 1 }),
  S('nandito', 4766, 4832, 'rain', N, t1, 2.0, t1, 1.7, { rain: 1 }),
  S('tagal2', 4833, 4915, 'dusk', N, l1, 2.1, [LX, 1.14, 0], 1.6, {}),
  S('yakap', 4916, 5062, 'dusk', N, [0, 1.05, 0], 3.7, [0, 1.12, 0], 2.9, { c: 3 }),
  S('blanko', 5063, 5100, 'dusk', N, l1, 1.9, l1, 1.8),
  S('manong', 5101, 5205, 'now', N, l1, 2.1, l1, 2.3, { ox: .2 }),
  S('alam', 5206, 5320, 'now', N, t1, 2.4, t1, 1.75, { ox: -.3 }),
  S('bukas1', 5321, 5470, 'dusk', N, two, 3.6, [0, 1.22, 0], 5.6, { c: 1.5, board: 1 }),
  S('bukas2', 5471, TOTAL - 1, 'gold', M, [0, 1.22, 0], 5.6, [0, 1.3, 0], 6.4, { c: 1.5, board: 1 }),
  S('thumb', 9000, 9000, 'gold', M, [0, 1.2, 0], 3.7, [0, 1.2, 0], 3.7, { c: 4 }),
];
export const TRANSITIONS = [[223, 'zoom'], [531, 'zoom'], [751, 'whip'], [1118, 'punch'], [1341, 'whip'], [1536, 'whip'], [1809, 'zoom'], [2065, 'whip'], [2131, 'zoom'], [2411, 'punch'], [2490, 'zoom'], [2673, 'zoom'], [2856, 'whip'], [2906, 'whip'], [3101, 'punch'], [3276, 'whip'], [3481, 'whip'], [3561, 'zoom'], [3811, 'whip'], [3963, 'zoom'], [4281, 'whip'], [4501, 'zoom'], [4833, 'zoom'], [5101, 'zoom'], [5471, 'zoom']];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[0];
export const trainX = (f) => { const m = shotAt(f).train; return m === 'stop' ? -5 : m === 'leave' ? -5 - 26 * win(f, 462, 560) ** 2 : m === 'arrive' ? lerp(22, -5, easeOut(win(f, 1560, 1640))) : 300; };
const U = .002, tw = (f) => Math.floor(f / 2) * 2;
const card = (id, pos, draw, view, res, state, o = {}) => ({ id: id + '|' + view.join() + '|' + res + (o.soft ? 's' : ''), kind: 'fx', pos: [pos[0] + (view[0] + view[2] / 2) * U * (o.s || 1), pos[1] - (view[1] + view[3] / 2) * U * (o.s || 1), pos[2]], h: view[3] * U * (o.s || 1), key: JSON.stringify(state ?? 0), res: [Math.round(view[2] * res), Math.round(view[3] * res)], yaw: 0, soft: o.soft ?? false, unlit: false, shadow: o.shadow ?? !o.soft, order: o.order, opacity: o.opacity, roll: o.roll,
  draw: (g) => { g.save(); g.setTransform(res, 0, 0, res, -view[0] * res, -view[1] * res); draw(g); g.restore(); } });
const VP = [-310, -890, 620, 910], VU = [-320, -250, 640, 640];
const tear = (f, a, side, n = 50) => [side, q(clamp((f - a) / n), .03)];
const lap = { armL: { x: -34, y: -262, bend: -40 }, armR: { x: 40, y: -262, bend: 40 } }, lapT = { armL: { x: -70, y: -262, bend: -30 }, armR: { x: 70, y: -262, bend: 30 } }, dn = (w, y) => ({ armL: { x: -w, y: -y }, armR: { x: w, y: -y } });
const heart = { armL: { x: -26, y: -424, bend: -56 }, armR: { x: 26, y: -424, bend: 56 } };
export const actorsAt = (f) => {
  const s = shotAt(f), g = s.id, X = s.X, A = [], add = (x) => A.push(x), t2 = tw(f), old = X === M ? 0 : 1, br = q(.01 * Math.sin(t2 * .09), .002);
  const L_ = (o = {}, pos = [LX, 0, 0], res = 1.8, co) => { const st = { old, sit: 1, squash: br, ...lap, ...o, f: { blink: blinkAt(t2, 3), ...(o.f || {}) } }; add(card(o.id || 'li', [X + pos[0], pos[1], pos[2]], (c) => T.drawLigaya(c, st), VP, res, st, co)); };
  const T_ = (o = {}, pos = [TX, 0, -.02], res = 1.8, co) => { const st = { old: 1, sit: 1, squash: -br, ...lapT, ...o, f: { blink: blinkAt(t2, 9), ...(o.f || {}) } }; add(card(o.id || 'to', [X + pos[0], pos[1], pos[2]], (c) => T.drawTomas(c, st), VP, res, st, co)); };
  const umb = (x, y, z = .12, r = 0) => add(card('um', [X + x, y, z], T.drawUmbrella, VU, 1.6, 0, { roll: r }));
  const prop = (id, fn, view, x, y, z, res = 3, st = 0, o = {}) => add(card(id, [X + x, y, z], fn, view, res, st, { shadow: false, ...o }));
  const hand = (k, sec) => prop('hand', (c) => T.drawHand(c, k, sec), [-440, -180, 760, 420], 0, 1.0, .4, 2.6, [k, sec], { s: .8 });
  const glow = (id, x, y, z, h, col, op = 1) => add({ id, kind: 'fx', pos: [X + x, y, z], h, key: col, draw: (c) => { const r = c.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, `rgba(${col},.85)`); r.addColorStop(.4, `rgba(${col},.32)`); r.addColorStop(1, `rgba(${col},0)`); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }, yaw: 'full', soft: true, res: [256, 256], unlit: true, order: 4, opacity: op });
  const rain = () => { const c = s.cam[0], e = s.cam[1], u = ss(win(f, c.f, e.f)), p = c.pos.map((v, i) => lerp(v, e.pos[i], u)), l = c.look.map((v, i) => lerp(v, e.look[i], u)), d = l.map((v, i) => v - p[i]), n = Math.hypot(...d); add({ id: 'rain', kind: 'fx', pos: p.map((v, i) => v + d[i] / n * .7), h: 1.0, key: f, yaw: 'full', soft: true, unlit: true, order: 9, res: [608, 1080], draw: (x) => { for (let i = 0; i < 70; i++) { const k = (i * 7919 + f * 3571) % 9973, a = (k * 13) % 660 - 10, y = (k * 29) % 1180 - 80, len = 36 + (i % 5) * 14; x.strokeStyle = `rgba(215,230,255,${.16 + (i % 4) * .08})`; x.lineWidth = 1.4 + (i % 3) * .7; x.beginPath(); x.moveTo(a, y); x.lineTo(a - len * .12, y + len); x.stroke(); } } }); };
  const pand = (x, y) => (c) => { c.save(); c.translate(x, y); c.scale(.85, .85); T.drawPandesal(c); c.restore(); };
  const under = () => { umb(.06, 1.62, .1, .05); };          // red umbrella over both of them
  const hold = { armR: { x: 70, y: -262, bend: 30 }, armL: { x: -176, y: -420, bend: -34 } };
  const toHim = { turn: .5, lx: .7 }, toHer = { turn: -.5, lx: -.7 };
  switch (g) {
    case 'hook1': L_({ tilt: 3, f: { mood: f > 60 ? -.35 : .1, ang: -.4, wet: .7, turn: f < 60 ? -.3 : 0, lx: f < 60 ? -.6 : 0, ly: -.2 } }, undefined, 2.4); break;
    case 'hook2': L_({ tilt: f > 150 ? -4 : 0, f: { ...(f > 150 ? toHim : {}), kind: f > 150 ? 'half' : 'open', mood: -.4, ang: f > 150 ? .35 : 0 } }); T_({ f: { mood: .8, ...(f > 176 ? toHer : {}), kind: f > 176 && f < 200 ? 'happy' : 'open' } }, [lerp(.95, TX, ss(win(f, 109, 150))), 0, -.02]); break;
    case 'relo1': L_({ sit: 0, watch: 0, armL: { x: -110, y: -300 }, armR: { x: 150, y: -400, bend: -20 }, f: { ...toHim, mood: -.2, wet: 1, ang: -.5, ly: -.3 } }, [-.33, 0, 0], 1.9); T_({ id: 'ty', old: 0, sit: 0, watch: f < 262 ? 1 : 0, armL: { x: -150, y: -400, bend: 20 }, armR: { x: 130, y: -300 }, f: { ...toHer, mood: .4, wet: .8, ang: -.4, ly: .2 } }, [.34, 0, 0], 1.9); prop('case', T.drawCase, [-120, -180, 240, 190], .82, 0, .1, 2); break;
    case 'relo2': hand(0, 0); prop('th', (c) => { T.arm(c, 330, 300, q(lerp(-60, -120, ss(win(f, 285, 320))), 2), 130, { col: '#b9774c', w: 96, bend: -30, hand: 62, sleeve: '#ffffff', sl: .3 }); }, [-330, 0, 760, 420], 0, 1.0, .46, 2, q(win(f, 285, 320), .03), { s: .8 }); break;
    case 'sayo1': T_({ id: 'ty', old: 0, sit: 0, tilt: 3, armL: { x: -180, y: -420, bend: 20 }, f: { ...toHer, mood: .4, wet: 1, ang: -.5, m: talk('sayo', f), tear: [tear(t2, 420, 1)] } }, [.3, 0, 0], 2.6); L_({ sit: 0, f: { ...toHim, mood: -.3, wet: 1 } }, [-.5, 0, -.1], 1.6); break;
    case 'sayo2': L_({ sit: 0, ...heart, tilt: 4, f: { turn: -.35, lx: -.6, mood: .35, wob: 1, wet: 1, ang: -.6, tear: [tear(t2, 462, 1), tear(t2, 488, -1)] } }, [0, 0, 0], 2.4); break;
    case 'araw1': L_({ f: { turn: f < 600 ? -.4 : 0, lx: f < 600 ? -.7 : 0, mood: .35, wet: .4, ang: -.2 } }); break;
    case 'araw2': hand(0, q((f - 651) / 30 * .105, .005)); break;
    case 'matanda': { const w = q(12 * Math.sin(t2 * .16), 1); L_({ tilt: -3, f: { turn: .45, lx: .8, kind: 'half', mood: -.35, ang: .25 } }, [-.33, 0, 0], 2); T_({ sit: 0, lean: 5, armL: { x: -120 + w, y: -330, bend: -20 }, armR: { x: -40 + w, y: -400, bend: 40 }, f: { turn: -.3, ly: f < 830 ? .7 : 0, lx: f < 830 ? 0 : -.7, pitch: f < 830 ? .3 : 0, mood: .5 }, heldF: (c) => { c.save(); c.translate(-96 + w, -4); c.rotate(-w * .012); T.drawBroom(c); c.restore(); } }, [.42, 0, -1.15]); break; }
    case 'miss': L_({ f: { turn: .3, lx: .8, kind: 'half', mood: -.25, ang: .15 } }); T_({ tilt: -4, armL: { x: -40, y: -270, bend: -40 }, armR: { x: 40, y: -270, bend: 40 }, f: { ...toHer, mood: .45, ang: -.35, m: talk('miss', f), blush: .6 } }, undefined, 2); break;
    case 'opo': L_({ f: { turn: .3, lx: .5, mood: .45, m: talk('opo', f), blush: .8 } }, undefined, 2.4); break;
    case 'gwapo': T_({ tilt: 6, f: { ...toHer, mood: .9, by: .9, m: talk('gwapo', f), ang: -.1 } }, undefined, 2.4); break;
    case 'mas': case 'mas2': L_({ tilt: -7, hy: -4, f: { turn: .25, lx: .7, pitch: -.2, mood: .8, by: .7, kind: f % 1000 > 150 ? 'happy' : 'open', m: talk(g, f), blush: .9 } }, undefined, 2.6); if (g === 'mas2') glow('mg', LX, 1.2, -.5, 2, '255,214,150', .4); break;
    case 'tawa': { const la = f < 1236; T_({ tilt: la ? q(5 + 2 * Math.sin(t2 * .6), 1) : q(lerp(5, -3, ss(win(t2, 1236, 1280))), .5), hy: la ? q(5 * Math.sin(t2 * .9), 1) : 0, f: { turn: -.3, lx: -.5, kind: la ? 'happy' : 'open', mood: la ? 1 : .35, m: la ? q(.45 + .3 * Math.sin(t2 * .9), .1) : 0, wob: 0, wet: la ? 0 : q(win(f, 1240, 1275), .1), ang: la ? 0 : -.55, tear: [tear(t2, 1296, -1, 56)] } }, undefined, 2.8); break; }
    case 'pan1': { const k = ss(win(f, 1350, 1385)); L_({ armL: { x: -40, y: -270, bend: -40 }, armR: { x: Math.round(lerp(40, 130, k)), y: Math.round(lerp(-262, -330, k)), bend: 20 }, f: { ...toHim, ly: .5, mood: .15, by: .6 } }); T_({ armL: { x: Math.round(lerp(-70, -196, k)), y: Math.round(lerp(-262, -330, k)), bend: -20 }, f: { ...toHer, mood: .7 }, heldF: pand(Math.round(lerp(-70, -206, k)), Math.round(lerp(-280, -352, k))), k }); break; }
    case 'pan2': L_({ tilt: 5, armL: { x: -34, y: -330, bend: -50 }, armR: { x: 34, y: -330, bend: 50 }, heldF: pand(0, -352), f: { turn: f < 1480 ? 0 : .4, lx: f < 1480 ? 0 : .8, ly: f < 1480 ? .8 : -.1, mood: -.15, by: .8, ang: .2, kind: f < 1480 ? 'open' : 'half' } }, undefined, 2.5); break;
    case 'tren1': L_({ f: { turn: f > 1584 ? -.6 : 0, lx: f > 1584 ? -.8 : 0, kind: f > 1584 ? 'wide' : 'open', mood: .6, by: 1, m: f > 1590 ? .3 : 0 } }, [-.32, 0, 0], 2); T_({ f: { mood: .1, ly: .6, pitch: .25, ang: -.35 } }, [.36, 0, -.02], 1.7); break;
    case 'tren2': { const h = f > 1658; L_({ sit: 0, tilt: q(3 * Math.sin(t2 * .12), .5), armL: h ? { x: -124, y: Math.round(-600 + 14 * Math.sin(t2 * .4)), bend: 60 } : { x: -110, y: -310 }, armR: h ? { x: 130, y: Math.round(-590 - 14 * Math.sin(t2 * .4)), bend: -60 } : { x: 110, y: -310 }, f: { turn: -.2, lx: -.4, mood: 1, wet: .6, blush: 1, by: .6 } }, [-.3, 0, 0], 2.4); break; }
    case 'wala1': { const u = f - 1716; L_({ sit: 0, ...heart, f: { turn: q(.55 * Math.sin(u * .09), .1), lx: q(.8 * Math.sin(u * .09), .1), mood: .15, wet: .7, ang: -.45, ly: -.2 } }, [0, 0, 0], 2); const w = (p) => .02 * Math.abs(Math.sin(f * .3 + p)); prop('p1', (c) => T.drawAna(c, { f: { mood: .5, turn: .6, blink: blinkAt(t2, 4) }, ...dn(130, 300) }), VP, -1.15 + u * .016, w(0), -.75, 1.5, blinkAt(t2, 4), { shadow: true }); prop('p2', (c) => T.drawTomas(c, { wed: 1, f: { mood: .5, turn: -.6, blink: blinkAt(t2, 6) }, ...dn(130, 300) }), VP, 1.25 - u * .017, w(1), -.95, 1.5, blinkAt(t2, 6), { shadow: true }); break; }
    case 'wala2': L_({ sit: 0, hy: q(10 * win(t2, 1820, 1850), 1), ...dn(112, 296), f: { mood: -.8, wet: 1, ang: -.6, ly: .4 } }, [0, 0, 0]); break;
    case 'limot': L_({ ...lap, hy: 8, tilt: 3, f: { pitch: .15, ly: .5, mood: -.85, wob: 1, wet: 1, ang: -.65, m: talk('limot', f), tear: [tear(t2, 1880, 1), tear(t2, 1904, -1), tear(t2, 1930, 1, 40)] } }, undefined, 2.6); break;
    case 'hindika': T_({ tilt: -3, armL: { x: -150, y: -330, bend: -20 }, f: { ...toHer, mood: -.1, wet: 1, ang: -.6, m: talk('hindika', f), tear: [tear(t2, 2020, -1)] } }, undefined, 2.5); break;
    case 'galit': L_({ sit: 0, lean: 3, armL: { x: -140, y: -330 }, armR: { x: 150, y: -400, bend: -30 }, f: { turn: .4, lx: .7, ly: .3, mood: -.9, ang: .65, wet: 1, m: talk('galit', f), tear: [tear(t2, 2074, -1, 40), tear(t2, 2092, 1, 40)] } }, undefined, 2.5); break;
    case 'ulan1': T_({ f: { turn: -.2, ly: .5, pitch: .2, mood: -.4, wet: 1, ang: -.6, kind: f > 2160 && f < 2178 ? 'shut' : 'open', tear: [tear(t2, 2145, -1)] } }, undefined, 2.4); break;
    case 'ulan2': L_({ f: { ly: .5, pitch: .15, mood: -.5, wet: 1, ang: -.5 } }); T_({ ...hold, f: { ...toHer, mood: .3, wet: .7, ang: -.5 } }); under(); break;
    case 'kamay1': hand(q(ss(win(f, 2368, 2414)), .04), 0); break;
    case 'mukha1': L_({ f: { kind: 'wide', ly: .4, mood: -.3, ang: -.5, wet: .6, by: 1, m: .25 }, armL: { x: -30, y: -300, bend: -44 } }, undefined, 2.5); break;
    case 'mukha2': L_({ f: { kind: 'wide', ly: f < 2512 ? .4 : 0, lx: f < 2512 ? 0 : .5, mood: -.4, ang: -.5, wet: 1, by: 1, m: .25, tear: [tear(t2, 2506, 1, 40)] }, armL: { x: -30, y: -300, bend: -44 } }, undefined, 2.5); break;
    case 'balik': L_({ f: { ly: .4, mood: -.3, wet: .9, ang: -.5 } }); T_({ ...hold, f: { ...toHer, mood: .35, wet: 1, ang: -.5 } }); under(); break;
    case 'takbo': { const u = ss(win(f, 2690, 2775)); T_({ id: 'ty', old: 0, sit: 0, armL: { x: Math.round(lerp(-130, -250, win(t2, 2740, 2770))), y: -430, bend: 10 }, armR: { x: 200, y: -430, bend: -10 }, f: { ...toHer, mood: 1, m: .3, wet: .6 } }, [.42, 0, 0]); prop('case', T.drawCase, [-120, -180, 240, 190], .86, 0, .1, 2); L_({ sit: 0, lean: 7, armL: { x: -150, y: -400, bend: 20 }, armR: { x: 220, y: -480, bend: 10 }, f: { turn: .5, lx: .7, mood: 1, m: .4, wet: 1 } }, [lerp(-1.6, -.18, u), .05 * Math.abs(Math.sin(f * .33)) * (1 - win(f, 2768, 2776)), .05]); break; }
    case 'tagal1': T_({ id: 'ty', old: 0, sit: 0, tilt: -8, armL: { x: -210, y: -400, bend: -30 }, armR: { x: -90, y: -430, bend: 70 }, f: { turn: -.35, kind: 'happy', mood: 1, ang: -.3 } }, [.26, 0, -.04], 2.2); L_({ sit: 0, tilt: 9, lean: 4, armR: { x: 200, y: -500, bend: -10 }, armL: { x: 90, y: -420, bend: -50 }, f: { turn: .15, mood: .9, wet: 1, ang: -.4, kind: f > 2836 ? 'happy' : 'open', m: talk('tagal1', f), tear: [tear(t2, 2800, -1), tear(t2, 2818, 1)] } }, [-.2, 0, .05], 2.2); break;
    case 'kasal': L_({ wed: 1, sit: 0, tilt: 5, armL: { x: -110, y: -310 }, armR: { x: 130, y: -320 }, f: { mood: 1, kind: f % 40 > 20 ? 'happy' : 'open', blush: .9 }, old: 0 }, [-.29, 0, 0], 2); T_({ id: 'ty', wed: 1, old: 0, sit: 0, tilt: -4, armL: { x: -130, y: -320 }, armR: { x: 130, y: -310 }, f: { mood: 1, turn: -.3, lx: -.5 } }, [.3, 0, -.03], 2); break;
    case 'tumanda': L_({ sit: 0, tilt: 8, armL: { x: -110, y: -310 }, armR: { x: 130, y: -330 }, f: { mood: 1, kind: 'happy' } }, [-.27, 0, 0], 2); T_({ sit: 0, cap: 0, tilt: -6, armL: { x: -130, y: -330 }, armR: { x: 130, y: -310 }, f: { mood: 1, turn: -.3, lx: -.6 } }, [.28, 0, -.03], 2); glow('hg', 0, 1.2, -.6, 3, '255,220,160', .4); break;
    case 'umaga': T_({ sit: 0, cap: 0, armL: { x: -170, y: -400, bend: -30 }, armR: { x: 120, y: -310 }, heldF: pand(-180, -424), f: { ...toHer, mood: f < 3040 ? .9 : .2, kind: f < 3000 ? 'happy' : 'open', ang: f < 3040 ? 0 : -.4 } }, [.36, 0, 0], 2); L_({ sit: 0, ...heart, f: { turn: f < 3010 ? -.2 : .45, lx: f < 3010 ? -.4 : .7, mood: f < 3010 ? .1 : -.25, ang: -.35, by: f < 3010 ? 0 : .7 } }, [-.36, 0, 0], 2); break;
    case 'sino': L_({ sit: 0, ...heart, tilt: -4, f: { turn: .3, lx: .5, mood: -.3, ang: -.5, by: .9, wet: .4, m: talk('sino', f) } }, [-.35, 0, 0], 2.6); break;
    case 'doktor': T_({ sit: 0, cap: 0, hy: 6, armL: { x: -30, y: -400, bend: -60 }, armR: { x: 30, y: -400, bend: 60 }, f: { ly: .5, pitch: .15, mood: -.6, wet: 1, ang: -.55, tear: [tear(t2, 3225, 1, 60)] } }, [0, 0, 0], 2.5); break;
    case 'kuwadro': for (const [i, k, at] of [[0, 'kapit', 3313], [1, 'bahay', 3375], [2, 'ako', 3442]]) { const o = q(1 - ss(win(f, at, at + 34)), .04); prop('fr' + i, (c) => T.drawFrame(c, k, o), [-140, -340, 280, 350], 0, 1.72 - i * .72, -1.42, 3.2, o, { s: 1, shadow: true }); } break;
    case 'nawala1': T_({ sit: 0, cap: 0, lean: q(4 * Math.sin(t2 * .13), 1), armL: { x: -190, y: -420, bend: -10 }, armR: { x: 190, y: -420, bend: 10 }, f: { turn: q(.6 * Math.sin(t2 * .13), .1), lx: q(.8 * Math.sin(t2 * .13), .1), kind: 'wide', mood: -.6, ang: -.6, by: 1, m: .35 } }, [q(.2 * Math.sin(f * .05), .01), 0, 0], 2.2); break;
    case 'nawala2': { L_({ f: { turn: -.35, lx: -.6, mood: .4, wet: .3 } }, [-.32, 0, .04], 2); T_({ sit: 0, armL: { x: -40, y: -430, bend: -60 }, armR: { x: 120, y: -310 }, f: { ...toHer, mood: f > 3614 ? .1 : -.3, wet: 1, ang: -.6, m: 0, tear: [tear(t2, 3612, -1, 60)] } }, [lerp(1.3, .34, ss(win(f, 3561, 3625))), 0, 0], 1.8); break; }
    case 'sarado1': break;
    case 'sarado2': case 'sarado3': { const on = f >= 3869 ? 1 : 0; if (g === 'sarado2') { prop('pl', (c) => T.drawPlayer(c, on, q((f - 3869) * .09 * on, .05)), [-210, -230, 420, 240], .45, .5, .1, 3.4, [on, on ? f : 0], { s: 1.15 }); const y = f < 3869 ? lerp(120, 0, ss(win(f, 3830, 3868))) : 90 * ss(win(f, 3876, 3888)); prop('fg', (c) => T.arm(c, 230, 330, -46, 42, { col: '#b9774c', w: 52, bend: 24, hand: 31, point: true, sleeve: '#efe6d2', sl: .4 }), [-140, -90, 460, 460], .42, .5 - y * .002 - .02, .2, 2.4, 0, {}); }
      else { T_({ armL: { x: -60, y: -230, bend: -30 }, armR: { x: 60, y: -230, bend: 30 }, heldF: (c) => { c.save(); c.translate(0, -200); c.scale(.62, .62); T.drawPlayer(c, 1, q(f * .09, .05)); c.restore(); }, k: f, f: { ...toHer, mood: .5, wet: .9, ang: -.5 } }, undefined, 2); L_({ armL: { x: -26, y: -400, bend: -56 }, armR: { x: 26, y: -400, bend: 56 }, f: { turn: -.4, lx: -.8, kind: 'wide', mood: 1, by: 1, m: .25, blush: .8 } }, undefined, 2); } break; }
    case 'anak': prop('an', (c) => T.drawAna(c, { tilt: 3, f: { turn: .4, lx: .6, mood: -.6, wet: 1, ang: -.6, m: f > 4018 ? talk('anak', f) : 0, blink: blinkAt(t2, 5), tear: [tear(t2, 4050, 1, 56)] }, armL: { x: -110, y: -310 }, armR: { x: 190, y: -440, bend: -10 } }), VP, -.4, 0, 0, 2, t2, { shadow: true }); T_({ sit: 0, armL: { x: -110, y: -310 }, f: { turn: -.1, ly: .5, mood: -.3, wet: .9, ang: -.5 } }, [.36, 0, -.04], 2); break;
    case 'akonaman': T_({ sit: 0, ...dn(130, 310), f: { turn: f > 4225 ? 0 : -.25, lx: f > 4225 ? 0 : -.5, mood: f > 4225 ? .65 : .2, wet: 1, ang: -.4, tear: [tear(t2, 4232, 1, 50)] } }, [.3, 0, 0], 2.6); break;
    case 'ligaw1': { const h = f < 4322; T_({ sit: 0, armL: { x: -60, y: -400, bend: -50 }, armR: h ? { x: 116, y: Math.round(-770 + 6 * Math.sin(t2 * .5)), bend: -70 } : { x: 130, y: -330 }, heldF: pand(-62, -424), f: { mood: .9, turn: -.2, lx: -.4, kind: f > 4326 ? 'happy' : 'open', blush: .7 } }, [.42, 0, 0], 2.4); break; }
    case 'ligaw2': L_({ f: { ...toHim, mood: .2, kind: 'half' } }); T_({ tilt: -5, armL: { x: -196, y: -330, bend: -20 }, heldF: pand(-206, -352), f: { ...toHer, mood: 1, blush: .8 } }); break;
    case 'kanina1': case 'kanina2': hand(1, 0); break;
    case 'kanina3': L_({ f: { turn: .55 * ss(win(t2, 4654, 4680)), lx: .7 * win(t2, 4654, 4680), ly: -.1, kind: 'wide', mood: -.1, wet: 1, ang: -.5, by: 1 } }, undefined, 2); T_({ ...hold, f: { ...toHer, mood: .1, wet: 1, ang: -.55 } }, undefined, 2); under(); break;
    case 'tomas': L_({ f: { turn: .3, lx: .5, ly: -.1, mood: .1, wob: 1, wet: 1, ang: -.65, by: .8, m: talk('tomas', f), tear: [tear(t2, 4722, -1), tear(t2, 4742, 1)] } }, undefined, 2.6); break;
    case 'nandito': T_({ tilt: -4, f: { turn: -.3, lx: -.5, mood: .4, wet: 1, ang: -.7, m: talk('nandito', f), kind: f > 4814 ? 'shut' : 'open', tear: [tear(t2, 4770, 1), tear(t2, 4788, -1), tear(t2, 4812, 1, 40)] } }, undefined, 2.6); break;
    case 'tagal2': L_({ tilt: 4, f: { turn: .3, lx: .5, mood: .95, wet: 1, ang: -.5, m: talk('tagal2', f), kind: f > 4888 ? 'happy' : 'open', blush: .9, tear: [tear(t2, 4846, 1), tear(t2, 4870, -1)] } }, undefined, 2.6); glow('tg', LX, 1.2, -.4, 2.4, '255,216,140', .6); break;
    case 'yakap': glow('yg', 0, 1.1, -.4, 3, '255,216,140', .6); T_({ tilt: -9, armL: { x: -210, y: -400, bend: -40 }, armR: { x: -120, y: -430, bend: 80 }, f: { turn: -.35, kind: 'shut', mood: .7, wet: 1, ang: -.5, m: 0, tear: [tear(t2, 4940, -1, 60), tear(t2, 5010, 1, 60)] } }, [.27, 0, -.04], 2.3); L_({ tilt: 11, armR: { x: 200, y: -480, bend: -10 }, armL: { x: 90, y: -400, bend: -50 }, f: { turn: .2, kind: f > 5040 ? 'open' : 'shut', mood: f > 5040 ? .2 : .8, wet: 1, ang: -.4, tear: [tear(t2, 4960, 1, 60)] } }, [-.2, 0, .05], 2.3); break;
    case 'blanko': { const u = ss(win(t2, 5068, 5090)); L_({ tilt: q(lerp(6, 0, u), 1), f: { turn: .1, mood: q(lerp(.4, -.1, u), .1), wet: q(lerp(1, .3, u), .1), ang: q(lerp(-.5, -.1, u), .1), lx: 0 } }, undefined, 2.6); break; }
    case 'manong': L_({ tilt: -3, f: { turn: .35, lx: .6, mood: -.05, ang: -.3, by: .5, m: talk('manong', f) } }, undefined, 2.5); break;
    case 'alam': T_({ f: { ...toHer, turn: -.3, mood: .7, wet: 1, ang: -.6, m: talk('alam', f), kind: f > 5296 ? 'happy' : 'open', tear: [tear(t2, 5216, -1), tear(t2, 5250, 1)] } }, undefined, 2.6); break;
    case 'bukas1': L_({ f: { turn: -.35, lx: -.6, mood: .4 } }); T_({ armL: { x: -120, y: -262, bend: -20 }, f: { ...toHer, mood: .6, wet: .7, ang: -.3 } }); break;
    case 'bukas2': { L_({ tilt: 7, f: { turn: .4, lx: .6, mood: 1, kind: f % 60 > 34 ? 'happy' : 'open', blush: .9 } }); T_({ id: 'ty', old: 0, tilt: -6, armL: { x: -120, y: -262, bend: -20 }, f: { ...toHer, mood: 1, blush: .6 } }); glow('bg', 0, 1.2, -.8, 3.6, '255,226,150', .55); break; }
    case 'thumb': L_({ tilt: -5, f: { turn: .35, lx: .7, kind: 'half', mood: -.5, ang: .3 } }, [-.31, 0, .04], 2.4); T_({ tilt: 5, f: { turn: -.35, lx: -.6, mood: .3, wet: 1, ang: -.6, tear: [[-1, .5]] } }, [.34, 0, 0], 2.4); break;
  }
  if (s.rain) rain();
  return A;
};
export const lookAt = (f) => { let fl = 0; for (const [a, v] of [[2490, .8], [2673, .6], [4833, .55], [5471, .6]]) if (f >= a && f < a + 12) fl = Math.max(fl, v * (1 - (f - a) / 12)); return { fade: f > 8000 ? 0 : f < 6 ? 1 - f / 6 : f > 5548 ? ss(win(f, 5548, 5574)) : 0, flash: fl }; };
