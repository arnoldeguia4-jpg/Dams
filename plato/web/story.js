// "Ang Plato ni Buboy" (original story): shots, cameras, acting. Pure functions of the frame.
import { ss, easeOut, win, clamp, lerp, blinkAt, q } from './engine.js';
import * as T from './toons.js';
import L from './lines.js';
export const TOTAL = L.total;
const by = Object.fromEntries(L.lines.map((l) => [l.id, l]));
const talk = (id, f) => { const l = by[id], t = f / 30; if (t < l.a || t > l.b) return 0; return q(L.mouth[f] || 0, .12); };
const C = (f, pos, look, fov = 35, o = {}) => ({ f, pos, look, fov, ...o });
const D = 40, AL = 80, PO = 120, ST = -60, PX = -.3;
const DAY = { bloom: .5, dust: .5, warm: .35 }, SAD = { bloom: .4, dust: .5, warm: .05 }, DIN = { bloom: .6, dust: .4, warm: .5 }, ALT = { bloom: .85, dust: .8, warm: .5 }, RAIN = { bloom: .3, dust: 0, warm: 0 }, GOLD = { bloom: .85, dust: .8, warm: .7 };
const SH = (id, a, b, light, X, fx, p0, l0, p1, l1, o = {}) => ({ id, a, b, light, at: [X, 0, 0], fx, span: o.span || 5, kicks: o.kicks, dof: () => (o.dof ? { c: o.dof[0], pt: [X + o.dof[1][0], o.dof[1][1], o.dof[1][2]] } : { c: 0 }),
  cam: [C(a, [X + p0[0], p0[1], p0[2]], [X + l0[0], l0[1], l0[2]], o.fov || 35, { roll: o.r0 || 0 }), ...(o.mid ? [C(o.mid[0], [X + o.mid[1][0], o.mid[1][1], o.mid[1][2]], [X + o.mid[2][0], o.mid[2][1], o.mid[2][2]], o.fov || 35)] : []), C(b, [X + p1[0], p1[1], p1[2]], [X + l1[0], l1[1], l1[2]], o.fov || 35, { roll: o.r1 || 0 })] });
export const SHOTS = [
  SH('hook', 0, 58, 'day', 0, DAY, [.1, 1.1, 1.55], [PX, .95, -1.3], [-.1, 1.06, 1.05], [PX, 1.0, -1.3]),
  SH('marks', 59, 104, 'day', 0, DAY, [-.05, 1.35, .35], [PX, 1.14, -1.45], [-.2, 1.32, .18], [PX, 1.2, -1.45]),
  SH('tall', 105, 232, 'day', 0, DAY, [.2, 1.25, 4.0], [-.16, .95, -1.0], [0, 1.15, 3.6], [-.16, .98, -1.0]),
  SH('bunso', 233, 332, 'day', 0, DAY, [-.5, 1.0, 1.9], [-.62, .86, -.9], [-.66, .95, 1.35], [-.68, .88, -.9]),
  SH('nay', 333, 401, 'day', 0, DAY, [-.25, .85, 2.5], [.02, .98, -1.1], [-.1, .9, 2.1], [.02, 1.0, -1.1], { kicks: [[342, .02]] }),
  SH('ignored', 402, 498, 'sad', 0, SAD, [.1, 1.0, 2.6], [.02, .92, -1.1], [-.2, .95, 1.3], [PX, .84, -1.1]),
  SH('galit', 499, 654, 'sad', 0, SAD, [1.05, 1.1, 1.5], [1.2, 1.0, -.9], [1.2, 1.0, .75], [1.24, .93, -.9], { dof: [6, [1.2, .9, -.8]] }),
  SH('bagyo1', 655, 703, 'storm', ST, RAIN, [-.7, 1.7, 5.4], [.1, 1.1, -1], [-.35, 1.35, 4.5], [.1, 1.0, -1], { fov: 42, r0: -4, r1: -6 }),
  SH('bagyo2', 704, 768, 'storm', ST, RAIN, [.3, .55, 2.9], [.02, .8, 0], [.15, .6, 2.2], [0, .86, 0], { fov: 38, r0: 5, r1: 3 }),
  SH('bagyo3', 769, 794, 'storm', ST, RAIN, [.1, .9, 1.9], [.05, .3, -1.6], [.05, .75, .4], [.05, .1, -2.2], { fov: 48, r0: -4, r1: -10 }),
  SH('bantay', 795, 890, 'gold', PO, GOLD, [-.3, .75, 4.6], [.08, .72, 0], [.08, .7, 4.0], [.08, .68, 0]),
  SH('plato1', 891, 965, 'dine', D, DIN, [.35, 2.1, 2.6], [0, .9, -.1], [.05, 1.4, 2.1], [0, .98, -.1]),
  SH('plato2', 966, 1047, 'dine', D, DIN, [-.1, 1.12, 2.3], [0, 1.04, -.3], [0, 1.1, 1.85], [0, 1.06, -.3], { kicks: [[975, .02]] }),
  SH('bakit', 1048, 1165, 'dine', D, DIN, [-.1, 1.2, 3.1], [-.32, 1.08, -.3], [-.25, 1.15, 2.4], [-.34, 1.06, -.3]),
  SH('uwi', 1166, 1282, 'dine', D, DIN, [.4, 1.2, 2.7], [.5, 1.16, -.3], [.6, 1.25, 1.9], [.6, 1.22, -.3], { dof: [5, [.7, 1.2, -.3]] }),
  SH('here', 1283, 1370, 'dine', D, DIN, [.1, 1.15, 2.6], [.28, 1.1, -.3], [.12, 1.12, 2.25], [.26, 1.12, -.3]),
  SH('empty', 1371, 1417, 'sad', D, SAD, [.1, 1.2, 2.5], [0, .96, -.4], [.02, 1.15, 2.1], [0, .96, -.4]),
  SH('kandila1', 1418, 1462, 'altar', AL, ALT, [.35, 1.1, 1.75], [.02, .9, 0], [.2, 1.02, 1.4], [0, .9, 0], { dof: [6, [0, .9, 0]] }),
  SH('kandila2', 1463, 1568, 'altar', AL, ALT, [.3, 1.3, 1.9], [0, 1.12, -1.2], [0, 1.2, .55], [0, 1.18, -1.2]),
  SH('kaya', 1569, 1648, 'altar', AL, ALT, [-.2, 1.0, 1.95], [0, .8, 0], [0, 1.0, 1.55], [0, .84, 0], { dof: [6, [0, .9, 0]] }),
  SH('miss', 1649, 1800, 'altar', AL, ALT, [.3, 1.2, 4.1], [0, 1.02, -.3], [.1, 1.2, 3.4], [0, 1.08, -.3]),
  SH('paalam', 1801, 1928, 'altar', AL, ALT, [-.35, 1.0, 1.9], [-.3, .92, -.1], [-.3, 1.0, 1.45], [-.28, .92, -.1], { dof: [6, [-.3, .9, 0]] }),
  SH('hug', 1929, 1966, 'altar', AL, ALT, [.15, 1.15, 3.1], [.02, 1.0, -.2], [.05, 1.15, 2.8], [.02, 1.02, -.2]),
  SH('buboy', 1967, 2022, 'altar', AL, ALT, [.1, 1.3, 2.2], [.1, 1.22, -.3], [.1, 1.32, 1.75], [.1, 1.26, -.3], { r1: 2 }),
  SH('ubos1', 2023, 2068, 'dine', D, DIN, [-.2, 1.3, 3.2], [-.36, 1.06, -.3], [-.25, 1.25, 2.8], [-.36, 1.06, -.3], { kicks: [[2033, .03]] }),
  SH('ubos2', 2069, 2142, 'dine', D, DIN, [.25, 1.7, 2.1], [0, .85, 0], [0, 1.25, 1.1], [0, .8, .15]),
  SH('alis', 2143, 2214, 'gold', PO, GOLD, [.3, .8, 3.4], [.1, .95, -.6], [0, 1.0, 4.4], [.05, 1.15, -.6]),
  SH('end', 2215, TOTAL - 1, 'gold', 0, DAY, [-.05, 1.35, .75], [PX, 1.16, -1.45], [-.25, 1.36, .22], [PX, 1.24, -1.45]),
  SH('thumb', 9000, 9000, 'altar', AL, ALT, [.0, 1.12, 2.35], [.0, 1.1, -.4], [.0, 1.12, 2.35], [.0, 1.1, -.4], { fov: 38 }),
];
export const TRANSITIONS = [[105, 'whip'], [333, 'whip'], [655, 'zoom'], [795, 'zoom'], [891, 'whip'], [975, 'punch'], [1371, 'zoom'], [1418, 'zoom'], [1487, 'punch'], [2023, 'whip'], [2069, 'punch'], [2143, 'zoom'], [2215, 'whip']];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[0];
const U = .002;
const card = (id, pos, draw, view, res, state, o = {}) => ({ id: id + '|' + view.join() + '|' + res + (o.soft ? 's' : ''), kind: 'fx', pos: [pos[0] + (view[0] + view[2] / 2) * U * (o.s || 1), pos[1] - (view[1] + view[3] / 2) * U * (o.s || 1), pos[2]], h: view[3] * U * (o.s || 1), key: JSON.stringify(state ?? 0), res: [Math.round(view[2] * res), Math.round(view[3] * res)], yaw: o.yaw ?? 0, soft: o.soft ?? false, unlit: false, shadow: o.shadow ?? !o.soft, order: o.order, opacity: o.opacity, roll: o.roll,
  draw: (g) => { g.save(); g.setTransform(res, 0, 0, res, -view[0] * res, -view[1] * res); draw(g); g.restore(); } });
const VK = [-235, -620, 470, 640], VN = [-270, -860, 540, 880], VD = [-200, -400, 400, 420], VP = [-150, -110, 300, 180];
const br = (f) => q(.012 * Math.sin(f * .09), .002);
const two = (f) => Math.floor(f / 2) * 2;
const tear = (f, a, side, n = 46) => [side, q(clamp((f - a) / n), .03)];
export const actorsAt = (f) => {
  const S = shotAt(f), g = S.id, A = [], add = (x) => A.push(x), t2 = two(f);
  const glow = (id, pos, h, col, op = 1) => add({ id, kind: 'fx', pos, h, key: col, draw: (c) => { const r = c.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, `rgba(${col},.85)`); r.addColorStop(.4, `rgba(${col},.32)`); r.addColorStop(1, `rgba(${col},0)`); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }, yaw: 'full', soft: true, res: [256, 256], unlit: true, order: 4, opacity: op });
  const kid = (id, pal, o, pos, res, co) => { const st = { hat: false, squash: br(t2), armL: { x: -100, y: -184 }, armR: { x: 100, y: -184 }, ...o, f: { blink: blinkAt(t2, id === 'bu' ? 3 : 8), ...(o.f || {}) } }; add(card(id, pos, (c) => T.drawTala(c, { ...st, pal }), VK, res, st, co)); };
  // Buboy never casts a shadow (first clue)
  const bu = (o = {}, pos = [0, 0, 0], res = 2, co = {}) => kid('bu', T.BUBOY, o, pos, res, { shadow: false, ...co });
  const ne = (o = {}, pos = [0, 0, 0], res = 1.8) => kid('ne', T.NENE, o, pos, res, { s: 1.14 });
  const na = (o = {}, pos = [0, 0, 0], res = 1.7) => { const st = { hy: q(2 * Math.sin(t2 * .08), 1), armL: { x: -138, y: -300 }, armR: { x: 138, y: -300 }, ...o, f: { blink: blinkAt(t2, 11), ...(o.f || {}) } }; add(card('na', pos, (c) => T.drawNanay(c, st), VN, res, st)); };
  const dog = (o = {}, pos, res = 2, s = 1.1) => { const st = { wag: q(.45 * Math.sin(t2 * .7), .05), ...o }; add(card('dog', pos, (c) => T.drawDog(c, st), VD, res, st, { s })); };
  const plate = (i, x, k, z = .2, s = .78) => add(card('pl' + i, [D + x, .765, z], (c) => T.drawSpag(c, k), VP, 3, k, { s, shadow: false }));
  const fork = (x) => add(card('fk' + x, [D + x, .8, .28], (c) => { c.save(); c.rotate(1.25); T.drawFork(c); c.restore(); }, [-120, -80, 240, 160], 2.4, 0, { s: .8, shadow: false }));
  const photo = () => { add(card('photo', [AL, .92, -1.2], T.drawPhoto, [-120, -296, 240, 306], 4, 0)); for (const x of [-.42, .42]) glow('fl' + x, [AL + x, 1.25, -1.05], .8, '255,190,90', q(.62 + .12 * Math.sin(f * .5 + x * 9), .02)); };
  const motes = (x, y, z, h, n = 26, a0 = 0, op = 1) => add({ id: 'mo', kind: 'fx', pos: [x, y, z], h, key: f, yaw: 'full', soft: true, unlit: true, order: 7, res: [512, 768], opacity: op, draw: (c) => { for (let i = 0; i < n; i++) { const u = ((f - a0) * (.006 + (i % 5) * .002) + i * .137) % 1, px = 60 + (i * 97) % 392 + 18 * Math.sin(f * .06 + i), py = 740 - u * 700, r = 4 + (i % 4) * 2.4, al = Math.sin(u * Math.PI); const gr = c.createRadialGradient(px, py, 0, px, py, r * 3); gr.addColorStop(0, `rgba(255,240,180,${al})`); gr.addColorStop(.35, `rgba(255,214,110,${al * .6})`); gr.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = gr; c.fillRect(px - r * 3, py - r * 3, r * 6, r * 6); } } });
  const rain = () => { const c = S.cam[0], e = S.cam[S.cam.length - 1], u = ss(win(f, c.f, e.f)), p = c.pos.map((v, i) => lerp(v, e.pos[i], u)), l = c.look.map((v, i) => lerp(v, e.look[i], u)), d = l.map((v, i) => v - p[i]), n = Math.hypot(...d); add({ id: 'rain', kind: 'fx', pos: p.map((v, i) => v + d[i] / n * .8), h: 1.1, key: f, yaw: 'full', soft: true, unlit: true, order: 9, res: [608, 1080], draw: (x) => { for (let i = 0; i < 120; i++) { const s = (i * 7919 + f * 3571) % 9973, X = (s * 13) % 700 - 20, Y = (s * 29) % 1180 - 80, len = 40 + (i % 5) * 16; x.strokeStyle = `rgba(200,220,255,${.2 + (i % 4) * .1})`; x.lineWidth = 1.5 + (i % 3) * .8; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - len * .26, Y + len); x.stroke(); } } }); };
  const table = (full = 1) => { plate(0, 0, full); plate(1, -.7, 1, .22, .7); plate(2, .7, 1, .22, .7); fork(.27); };
  const HB = .3;
  switch (g) {
    case 'hook': case 'marks': bu({ armR: { x: 26, y: -556, bend: 96 }, hy: 4, f: { mood: -.15, ang: -.3, by: .4, m: talk('grow', f), lx: f > 34 ? .5 : 0, ly: f > 34 ? -.8 : -.1 } }, [PX - .12, 0, -1.2], 2.6); break;
    case 'tall': { const j = Math.abs(Math.sin(t2 * .22)) * .035; ne({ armL: { x: -96, y: -200 }, armR: { x: 96, y: -200 }, f: { mood: 1, kind: f > 145 && f < 185 ? 'happy' : 'open', turn: .4, lx: .5, ly: -.5 } }, [PX, f > 176 ? j : 0, -1.15], 1.8);
      na({ armL: f < 178 ? { x: -258, y: -640, bend: 30 } : { x: -212, y: -462, bend: 40 }, lean: -3, tilt: -5, f: { turn: -.55, pitch: .15, lx: -.6, ly: .3, mood: 1, m: talk('tall', f), kind: f > 205 ? 'happy' : 'open' } }, [.4, 0, -1.0]);
      bu({ f: { mood: -.3, turn: .5, lx: .7, ang: -.25 } }, [-.82, 0, -.75], 1.8); break; }
    case 'bunso': ne({ f: { mood: .8, turn: .5, lx: .6 } }, [-.32, 0, -1.05], 2.2); bu({ hy: q(4 * ss(win(t2, 270, 300)), 1), armL: { x: -30, y: -214, bend: -56 }, armR: { x: 30, y: -204, bend: 56 }, f: { turn: f > 268 ? .45 : 0, lx: f > 268 ? .8 : 0, ly: -.4, mood: -.6, ang: f > 300 ? -.3 : .25, m: talk('bunso', f), blush: .8 } }, [-.84, 0, -.85], 2.6); break;
    case 'nay': { const j = f < 392 ? Math.abs(Math.sin((t2 - 334) * .2)) * .07 : 0; bu({ squash: q(-j * .5, .01), armR: { x: 172, y: -520, bend: -14 }, armL: { x: -110, y: -200 }, f: { mood: 1, turn: .4, lx: .6, ly: -.6, m: talk('nay', f), by: .8, blush: .8 } }, [PX, j, -1.1], 2.2); na({ tilt: 3, f: { turn: .55, lx: .6, mood: .3 }, armL: { x: -120, y: -300 } }, [.38, 0, -1.15]); break; }
    case 'ignored': { const w = ss(win(f, 406, 452)); bu({ hy: q(16 * ss(win(t2, 440, 470)), 1), armR: { x: Math.round(lerp(172, 98, ss(win(t2, 418, 446)))), y: Math.round(lerp(-510, -180, ss(win(t2, 418, 446)))), bend: 18 }, f: { mood: -.8, wob: f > 455 ? 1 : 0, turn: .35 * (1 - ss(win(t2, 446, 470))), lx: f < 450 ? .7 : 0, ly: f < 450 ? -.3 : .5, wet: .9, ang: -.6, m: talk('ignored', f), tear: [tear(t2, 466, 1, 40)] } }, [PX, 0, -1.1], 2.5); if (w < 1) na({ hy: q(6 * Math.sin(t2 * .5), 1), f: { turn: .8, lx: .8, mood: .1 }, armL: { x: Math.round(-90 + 50 * Math.sin(t2 * .3)), y: -300 } }, [lerp(.38, 1.75, w), 0, -.95]); break; }
    case 'galit': bu({ tilt: q(lerp(0, -5, ss(win(t2, 510, 640))), .5), armL: { x: -34, y: -222, bend: -56 }, armR: { x: 34, y: -222, bend: 56 }, f: { mood: -.7, wet: 1, ang: -.55, turn: f < 555 ? .35 : -.1, lx: f < 555 ? .6 : -.2, ly: f < 555 ? -.2 : .5, m: talk('galit', f), tear: [tear(t2, 596, -1, 50)] } }, [1.2, 0, -.8], 2.8); break;
    case 'bagyo1': bu({ lean: 7, squash: q(.03 * Math.sin(t2 * .8), .01), armL: { x: -150, y: -260 }, armR: { x: 160, y: -330 }, f: { turn: .4, lx: .6, kind: 'wide', mood: -.3, m: talk('bagyo', f), ang: -.4 } }, [ST + lerp(-1.0, -.35, win(f, 655, 703)), .03 * Math.abs(Math.sin(f * .5)), -.6], 1.8); dog({ bark: Math.floor(f / 6) % 3 === 0 ? 1 : 0, wet: .8, wag: 0 }, [ST + .95, .24, -3.9], 1.6, 1.2); rain(); break;
    case 'bagyo2': bu({ lean: 6, armR: { x: 176, y: -340, bend: -10 }, armL: { x: -120, y: -210 }, f: { turn: .35, lx: .6, ly: .1, mood: f > 734 ? -.2 : .1, by: .7, wet: .5, ang: -.5, m: talk('bagyo', f) } }, [ST - .12, 0, 0], 2.5); rain(); break;
    case 'bagyo3': { const u = win(f, 769, 794); add(card('boot', [ST + lerp(-.3, .32, u), .05 + .02 * Math.sin(f * .4), -1.75], (c) => { c.save(); c.translate(0, -50); c.rotate(.9); T.shp(c, new Path2D('M-26 -62 L26 -62 L24 14 Q46 24 48 46 L-24 46 Z'), '#e23b3b', { d: 8, wd: 18 }); c.restore(); }, [-90, -130, 180, 150], 4, 0, { s: 1.5, shadow: false })); } rain(); break;
    case 'bantay': { const p = Math.sin(t2 * .3); dog({ happy: 1, tilt: q(-7 + 2 * p, 1), wag: q(.5 * Math.sin(t2 * .8), .05) }, [PO + .36, 0, .1], 2.2, 1.25); bu({ tilt: 4, armR: { x: 176, y: Math.round(-330 + 12 * p), bend: -30 }, f: { turn: .4, lx: .7, ly: 0, mood: .55, wet: .6, ang: -.3, m: talk('bantay', f), blush: .7 } }, [PO - .34, 0, 0], 2.3); break; }
    case 'plato1': table(); bu({ f: { mood: .7, pitch: .35, ly: .7, by: .6, m: talk('plato', f) }, armL: { x: -80, y: -210 }, armR: { x: 80, y: -210 } }, [D, HB, -.42], 2.2); break;
    case 'plato2': table(); { const j = Math.abs(Math.sin((t2 - 972) * .28)) * .05; bu({ squash: q(-j * .5, .01), armL: { x: -128, y: -330, bend: 26 }, armR: { x: 128, y: -330, bend: -26 }, f: { mood: 1, kind: f > 1004 && f < 1030 ? 'happy' : 'open', m: talk('plato', f), by: 1, blush: .9 } }, [D, HB + j, -.42], 2.6); } break;
    case 'bakit': table(); bu({ f: { turn: -.4, lx: -.6, mood: 0, by: .5 } }, [D, HB, -.42], 2.2); ne({ tilt: 6, f: { turn: f < 1086 ? .1 : .45, lx: f < 1086 ? .4 : .6, ly: f < 1086 ? -.3 : .6, pitch: f < 1086 ? 0 : .2, mood: -.15, ang: -.35, m: talk('bakit', f), wet: .3 } }, [D - .68, HB - .06, -.4], 2.3); break;
    case 'uwi': table(); na({ tilt: q(lerp(0, -6, ss(win(t2, 1176, 1230))), .5), armR: { x: 24, y: -440, bend: 70 }, armL: { x: -60, y: -330, bend: -40 }, f: { turn: -.25, pitch: .15, lx: -.6, ly: f < 1215 ? .6 : .1, mood: f > 1215 ? .25 : -.2, wob: 1, wet: 1, ang: -.6, m: talk('uwi', f), tear: [tear(t2, 1222, 1, 50)] } }, [D + .72, 0, -.42], 2.4); break;
    case 'here': table(); na({ tilt: -4, f: { turn: -.1, ly: .7, pitch: .3, mood: -.5, wet: .9, ang: -.5, kind: 'half' }, armL: { x: -50, y: -340, bend: -40 }, armR: { x: 50, y: -340, bend: 40 } }, [D + .72, 0, -.42], 1.9); bu({ lean: 4, armR: { x: 180, y: Math.round(-430 + 16 * Math.sin(t2 * .5)), bend: -20 }, f: { turn: .45, lx: .7, ly: -.4, mood: .3, wet: .8, ang: -.5, m: talk('here', f) } }, [D, HB, -.42], 2.5); break;
    case 'empty': table(); break;
    case 'kandila1': bu({ f: { kind: 'wide', mood: -.2, ang: -.4, by: 1, wet: .5, ly: -.2, m: talk('kandila', f) }, armL: { x: -40, y: -236, bend: -56 }, armR: { x: 104, y: -184 } }, [AL, 0, 0], 2.7); glow('gk', [AL, .95, -.5], 2.2, '255,180,90', .4); break;
    case 'kandila2': photo(); break;
    case 'kaya': { const o = q(lerp(1, .86, ss(win(f, 1580, 1625))), .02); photo(); bu({ hy: 8, armL: { x: -64, y: -262, bend: -40 }, armR: { x: 64, y: -262, bend: 40 }, f: { pitch: .25, ly: f < 1618 ? .8 : 0, mood: f > 1600 ? .15 : -.4, wob: 1, wet: 1, ang: -.6, m: talk('kaya', f), tear: [tear(t2, 1594, 1, 44), tear(t2, 1612, -1, 36)] } }, [AL, 0, 0], 2.7, { opacity: o, soft: o < 1, order: 5 }); if (o < 1) motes(AL, .75, .15, 1.7, 14, 1580, (1 - o) * 5); break; }
    case 'miss': photo(); na({ tilt: q(lerp(-2, 5, ss(win(t2, 1700, 1760))), .5), armL: { x: -22, y: -430, bend: -56 }, armR: { x: 22, y: -430, bend: 56 }, f: { pitch: .15, kind: f > 1735 && f < 1768 ? 'shut' : 'open', ly: .3, mood: -.8, wob: 1, wet: 1, ang: -.65, m: talk('miss', f), tear: [tear(t2, 1690, 1, 50), tear(t2, 1722, -1, 50), tear(t2, 1764, 1, 40)] } }, [AL + .3, 0, -.3], 2.2); bu({ f: { turn: .4, lx: .7, ly: -.5, mood: -.2, wet: 1, ang: -.6, tear: [tear(t2, 1740, 1, 50)] } }, [AL - .4, 0, -.2], 2, { opacity: .8, soft: true, order: 5 }); break;
    case 'paalam': na({ tilt: 4, armL: { x: -22, y: -430, bend: -56 }, armR: { x: 22, y: -430, bend: 56 }, f: { kind: 'shut', mood: -.7, wet: 1, ang: -.6 } }, [AL + .32, 0, -.5], 1.7); bu({ tilt: q(lerp(0, 5, ss(win(t2, 1840, 1900))), .5), armL: { x: -34, y: -236, bend: -56 }, armR: { x: 34, y: -236, bend: 56 }, f: { turn: .15, lx: f < 1862 ? .6 : 0, ly: f < 1862 ? -.4 : 0, mood: .75, wet: 1, ang: -.6, blush: .8, m: talk('paalam', f), kind: f > 1912 ? 'happy' : 'open', tear: [tear(t2, 1846, 1, 50), tear(t2, 1874, -1, 50)] } }, [AL - .3, 0, 0], 2.7, { opacity: .93, soft: true, order: 5 }); motes(AL - .3, .85, -.4, 2.0, 22, 1800, .8); break;
    case 'hug': photo(); na({ tilt: -4, armL: { x: -22, y: -430, bend: -56 }, armR: { x: 22, y: -430, bend: 56 }, f: { kind: 'shut', mood: -.5, wet: 1, ang: -.6 } }, [AL + .14, 0, -.3], 2); bu({ lean: 8, tilt: 12, hx: 14, armL: { x: 130, y: -300, bend: -30 }, armR: { x: 190, y: -330, bend: -20 }, f: { turn: .3, kind: 'shut', mood: .8, wet: 1, ang: -.4 } }, [AL - .3, 0, -.1], 2.2, { opacity: .84, soft: true, order: 5 }); motes(AL, .95, .15, 2.2, 30, 1800); glow('hg', [AL - .05, .95, 0], 1.9, '255,214,120', .22); break;
    case 'buboy': photo(); na({ tilt: q(lerp(0, -6, ss(win(t2, 1970, 1990))), .5), armR: { x: -60, y: -512, bend: 70 }, armL: { x: -60, y: -340, bend: -40 }, f: { turn: -.35 * ss(win(t2, 1967, 1980)), lx: -.7, kind: 'wide', mood: -.1, by: 1, wet: 1, ang: -.5, m: talk('buboy', f), tear: [tear(t2, 1985, 1, 40)] } }, [AL + .14, 0, -.3], 2.5); motes(AL - .25, 1.15, .1, 1.6, 26, 1800, 1 - .4 * win(f, 1990, 2022)); break;
    case 'ubos1': table(0); ne({ squash: q(-.02 * Math.abs(Math.sin(t2 * .4)), .01), armL: { x: -120, y: -330, bend: 26 }, armR: { x: 150, y: -268, bend: -16 }, f: { turn: .3, kind: 'wide', by: 1.3, mood: .5, m: talk('ubos', f), lx: f < 2052 ? 0 : .6, ly: f < 2052 ? 0 : .5 } }, [D - .68, HB - .06, -.4], 2.5); motes(D, 1.1, .3, 1.2, 18, 2000); break;
    case 'ubos2': table(0); motes(D, 1.05, .35, 1.2, 24, 2000); glow('pg', [D, .82, .3], .9, '255,220,130', .3); break;
    case 'alis': { const u = win(f, 2143, 2214); dog({ happy: 1, tilt: -9, wag: q(.6 * Math.sin(t2 * .9), .05) }, [PO + .42, 0, .3], 1.8, 1.15); bu({ hat: false, armR: { x: 180, y: Math.round(-450 + 26 * Math.sin(t2 * .45)), bend: -20 }, f: { mood: 1, kind: f % 50 < 24 ? 'happy' : 'open', wet: .8, blush: .9 } }, [PO - .14, .02 + .34 * ss(u), -.75 - .5 * u], 2.2, { opacity: q(1 - ss(win(f, 2166, 2212)), .02) * .85, soft: true, order: 5 }); motes(PO - .1, 1.1, -.2, 2.6, 34, 2100); glow('ag', [PO - .14, .95, -1.3], 2.6, '255,226,140', .75); break; }
    case 'end': motes(PX, 1.25, -1.1, 1.1, 12, 2200, .4); break;
    case 'thumb': photo(); bu({ tilt: -5, armL: { x: -60, y: -300, bend: -50 }, armR: { x: 104, y: -190 }, f: { kind: 'wide', mood: -.4, ang: -.5, by: 1, wet: 1, m: .5, tear: [[1, .5]] } }, [AL - .02, -.09, .55], 2.8); break;
  }
  return A;
};
export const lookAt = (f) => { let fl = 0; for (const [a, v] of [[664, .5], [671, .3], [718, .55], [752, .35], [786, .9]]) if (f >= a && f < a + 9) fl = Math.max(fl, v * (1 - (f - a) / 9)); return { fade: f > 8000 ? 0 : f < 6 ? 1 - f / 6 : f > 2246 ? ss(win(f, 2246, 2266)) : 0, flash: f > 8000 ? 0 : fl }; };
