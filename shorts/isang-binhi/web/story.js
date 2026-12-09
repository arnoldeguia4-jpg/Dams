// "Isang Supot ng Binhi": shots, cameras, actors, fx. Line frames come from timing.js (written by assemble.py), 30 fps.
// Camera language copied from the reference: wide + slow push-in, punch-in to the person, insert close-ups of objects,
// sideways truck along people, zoom/flash cuts for time jumps, slow pull-back reveal at the end.
import { camFromKeys, ss, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, villager, drawBag, drawPot, drawPlate, drawSprout, drawSack, drawGrains, drawTitle, drawIcon } from './castb.js';
import { drawChar } from './cast.js';
import { fxPuff, fxBurst, Pen } from './castx.js';
import { VIL, FARM } from './world.js';
import { LT, TOTAL as TT } from './timing.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const cut = (id) => A(id) - 4;
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);

// who moves their lips on which line (the rest is narration)
const SPK = { 6: 'berto', 23: 'berto', 10: 'lorna', 13: 'dams', 14: 'dams', 21: 'dams', 22: 'dams' };
const lineOf = (who, f) => { for (const k in SPK) if (SPK[k] === who && LT[k] && f >= LT[k][0] && f <= LT[k][1]) return +k; return 0; };
const flap = (f) => ((f * 7) % 11) < 6;

const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const DAY = { bloom: 0.45, rays: 0.35, sunUV: [0.78, 0.88], dust: 0.25, warm: 0.45, sat: 1.05 };
const SH = (id, a, b, set, light, at_, fx_, cam, o = {}) => ({ id, a, b, set, light, at: at_, span: o.span || 16, fx: fx_, cam, kicks: o.kicks, dof: o.dof || (() => ({ c: 0 })), act: o.act || (() => []) });
const RC = (X, f, pos, look, fov, o) => C(f, [X + pos[0], pos[1], pos[2]], [X + look[0], look[1], look[2]], fov, o);

// ---------------- actors (breathing, weight shift, gestures + nods while talking) ----------------
const GEST = [ARM.open, ARM.palm, ARM.point, ARM.hip, ARM.open, ARM.shrug];
const ch = (id, who, f, pos, o = {}) => {
  const W = typeof who === 'string' ? OUT[who] : who, seed = W.seed || 1, I = idle(f, seed), bl = blinkAt(f, seed);
  const spk = o.spk, ln = spk ? lineOf(spk, f) : 0, walk = o.mode === 'stroll' || o.mode === 'march';
  let armR = o.armR, expr = o.expr || 'neutral', headTilt = o.headTilt || 0, tilt = (o.tilt || 0) + I.tilt;
  if (!walk) tilt += 1.6 * Math.sin(f * 0.021 + seed * 1.3);
  if (o.nod) headTilt += 5 * Math.sin(f * 0.35);
  if (ln) { if (!o.lock) { const k = Math.floor((f - A(ln)) / 40 + ln * 1.7) % GEST.length; armR = (f - A(ln)) < 6 ? (o.armR || ARM.hang) : GEST[k]; }
    headTilt += 3.2 * Math.sin((f - A(ln)) * 0.33); if (flap(f) && !/_t$/.test(expr)) expr = expr + '_t'; }
  const s = { who: W, expr, mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR, propL: o.propL, propR: o.propR,
    tilt: q(tilt + (walk ? 4 * (o.facing || 0) : 0), 0.5), headTilt: q(headTilt, 0.5), facing: o.facing || 0, look: o.look || 0, flipX: o.flipX };
  const key = JSON.stringify([seed, id, s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look]);
  const bob = walk ? 0.03 * Math.abs(Math.sin(Math.PI * 2 * (o.phase || 0))) : I.bob * 2.2;
  return { id, kind: 'char', pos: [pos[0] + I.dx, pos[1] + bob, pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s) };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity });
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); const p = [lerp(c.pos[0], c.look[0], t), lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)];
  if (dx) { const fx_ = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], L = Math.hypot(fx_, fz) || 1; p[0] += -fz / L * dx; p[2] += fx_ / L * dx; } return p; };
const view = (S, f, t) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t, vh = 2 * d * Math.tan(c.fov * Math.PI / 360); return { vh, vw: vh * 0.5625 }; };
/** a card in front of the camera. Width on screen = sz * res[0]/res[1] / 0.5625 of the frame: keep it <= 0.9 */
const screenCard = (S, f, id, a, b, { t = 0.35, dx = 0, dy = 0, sz = 0.8, res = [600, 1000], key = '', draw, pop = true }) => { if (f < a || f > b) return null;
  const s = pop ? back(win(f, a, a + 9)) : 1; const { vh, vw } = view(S, f, t); return fx(id, onLine(S, f, t, vh * dy, vw * dx), vh * sz * Math.max(0.05, s), key + q(s, 0.1), draw, { res, order: 8, soft: false }); };
const icon = (id, kind, f, a, b, pos, h = 0.4) => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)), bob = 0.03 * Math.sin((f - a) * 0.3); return fx(id, [pos[0], pos[1] + bob, pos[2]], h * Math.max(0.05, s), kind + q(s, 0.1), (g) => drawIcon(g, kind), { res: [300, 300] }); };
const puff = (id, f, a, pos, h = 1.2) => { if (f < a || f > a + 14) return null; const t = (f - a) / 14; return fx(id, pos, h, 'pf' + q(t, 0.07), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.height / 300); fxPuff(new Pen(g), t); g.restore(); }, { res: [300, 300] }); };
const burst = (id, f, a, b, pos, h = 2.4, col = '#fff3b0') => { if (f < a || f > b) return null; const t = ((f - a) % 30) / 30; return fx(id, pos, h, 'bu' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.height / 300); fxBurst(new Pen(g), t, col); g.restore(); }, { res: [300, 300], order: 2 }); };
const title = (S, f, a, b, t1, t2, col) => screenCard(S, f, 'ttl', a, b, { t: 0.3, dy: 0.32, sz: 0.17, res: [1000, 360], key: t1, draw: (g) => drawTitle(g, t1, t2, col) });
const stride = (d, L = 1.1) => ((d / L) % 1 + 1) % 1;
const walker = (f, fa, fb, p0, p1) => { const t = ss(win(f, fa, fb)), p = [lerp(p0[0], p1[0], t), 0, lerp(p0[2], p1[2], t)], d = Math.hypot(p[0] - p0[0], p[2] - p0[2]), wk = f > fa && f < fb;
  return { p, mode: wk ? 'stroll' : 'stand', phase: stride(d), facing: wk ? Math.sign(p1[0] - p0[0]) || 0 : 0 }; };
/** camera shorthands (relative to set X): close-up / medium on P (feet) */
const cu = (P, d = 2.2, hy = 1.78, side = 0) => [[P[0] + side * 1.2, hy + 0.06, P[2] + d * 1.22], [P[0], hy - 0.05, P[2]]];
const md = (P, d = 3.6, hy = 1.5, side = 0) => [[P[0] + side, hy + 0.25, P[2] + d], [P[0], hy - 0.1, P[2]]];
const two = (P1, P2, o = {}) => { const cx = (P1[0] + P2[0]) / 2, cz = Math.max(P1[2], P2[2]), hw = Math.abs(P1[0] - P2[0]) / 2 + (o.pad ?? 0.6), fov = o.fov || 38,
  d = Math.max(o.min || 2.8, hw / (Math.tan(fov * Math.PI / 360) * 0.5625)) * (o.k || 1), hy = o.hy || 1.5; return [[cx + (o.side || 0), hy + (o.up ?? 0.25), cz + d], [cx, hy, cz]]; };

export const SHOTS = [];
const add = (...a) => SHOTS.push(SH(...a));
const P_ = (X, p) => [X + p[0], p[1], p[2]];
const shot = (id, a, b, set, X, cams, act, o = {}) => add(id, a, b, set, 'lab', [X, 1, 0], DAY, cams.map(([f, c, fov]) => RC(X, f, c[0], c[1], fov)), { ...o, act });
/** insert: a big drawing in front of a soft backdrop, slow push-in (camera looks at a spot of open ground) */
const insert = (id, a, b, X, spot, drawFn, res = [800, 800], sz = 0.48) => shot(id, a, b, X === VIL ? 'vil' : 'farm', X,
  [[a, [[spot[0], 1.2, spot[2] + 4.6], [spot[0], 0.9, spot[2]]], 40], [b, [[spot[0], 1.15, spot[2] + 3.9], [spot[0], 0.9, spot[2]]], 40]],
  (f, S) => [screenCard(S, f, id + 'c', a, b, { t: 0.3, sz, res, key: drawFn.key ? drawFn.key(f) : '', draw: (g) => drawFn(g, f) })]);

// ---------------- the cast in the village (relative to VIL): three groups in one line ----------------
const G1 = [[-5.4, 0, 0.2], [-4.4, 0, -0.4], [-3.4, 0, 0.3]], G2 = [[-1.4, 0, -0.3], [-0.4, 0, 0.3], [0.6, 0, -0.35]], G3 = [[2.6, 0, 0.3], [3.6, 0, -0.35], [4.6, 0, 0.25]];
const BERTO = [-3.4, 0, 0.3], LORNA = [-0.4, 0, 0.3], DAMS = [3.6, 0, -0.35], DON = [1.6, 0, 1.4];
/** everyone in the village; o.e1/e2/e3 expressions per group, o.arm1.. arms, o.prop1.. props, o.skip = ids to leave out */
const crowd = (f, X, o = {}) => { const out = [], sk = o.skip || [];
  const grp = (g, pts, lead) => pts.forEach((p, i) => { const id = i === 1 && g === 3 ? 'dams' : i === 2 && g === 1 ? 'berto' : i === 1 && g === 2 ? 'lorna' : 'v' + g + i; if (sk.includes(id)) return;
    const who = id === 'dams' || id === 'berto' || id === 'lorna' ? id : villager(g, i);
    out.push(ch(id, who, f, P_(X, p), { spk: SPK_OF[id], expr: o['e' + g] || 'neutral', facing: o.face ?? (p[0] < 0 ? 0.4 : -0.4), armR: o['arm' + g], armL: o['armL' + g], propR: o['prop' + g], lock: !!o['arm' + g], nod: o['nod' + g] })); });
  grp(1, G1); grp(2, G2); grp(3, G3); return out; };
const SPK_OF = { dams: 'dams', berto: 'berto', lorna: 'lorna' };

// ===================== 1 · the world starts over (village) =====================
shot('hook', 0, cut(2) - 1, 'vil', VIL, [[0, [[0, 3.6, 16], [0, 1.6, -2]], 44], [cut(2), [[0, 2.6, 10.5], [0, 1.5, -0.5]], 42]], (f, S) => [
  ...crowd(f, VIL, { e1: 'curious', e2: 'puzzled', e3: 'curious', face: 0 }), ch('don', 'don', f, P_(VIL, DON), { expr: 'smug', armR: ARM.hip, lock: true }),
  title(S, f, 6, Bn(1) + 6, 'ISANG SUPOT NG BINHI', 'isang kwento ng pagpili', '#ffd43a')], { span: 22 });
shot('don', cut(2), cut(3) - 1, 'vil', VIL, [[cut(2), md(DON, 3.4, 1.55), 38], [Bn(2), md(DON, 2.7, 1.6), 36]], (f) => {
  const gone = at(2, 0.55);
  return [ch('don', 'don', f, P_(VIL, DON), { expr: f < gone ? 'smug' : 'shock', armR: f < gone ? ARM.hold : ARM.up, propR: f < gone ? 'moneybag' : null, armL: f > gone ? ARM.up : undefined, lock: true }),
    puff('p1', f, gone, [VIL + DON[0] + 0.45, 1.25, DON[2] + 0.2], 1.0), icon('m1', 'money', f, cut(2), gone, [VIL + DON[0] - 0.6, 2.6, DON[2]], 0.4), puff('p2', f, gone - 1, [VIL + DON[0] - 0.6, 2.6, DON[2] + 0.1], 0.9),
    f > gone + 6 ? icon('q1', 'excl', f, gone + 6, cut(3), [VIL + DON[0] + 0.55, 2.55, DON[2]], 0.35) : null]; }, { kicks: [[at(2, 0.55), 0.04]] });
shot('line', cut(3), cut(4) - 1, 'vil', VIL, [[cut(3), [[-5.2, 1.9, 5.2], [-4.2, 1.45, 0]], 40], [Bn(3) + 4, [[4.2, 1.9, 5.2], [5.0, 1.45, 0]], 40]], (f) => [
  ...crowd(f, VIL, { e1: 'smile', e2: 'smile', e3: 'smile', face: 0 }), ch('don', 'don', f, P_(VIL, [1.6, 0, -1.3]), { expr: 'sad', armR: ARM.shrug, lock: true })]);
const bagFn = (g, f) => drawBag(g, win(f, at(4, 0.5), Bn(4)));
bagFn.key = (f) => 'b' + q(win(f, at(4, 0.5), Bn(4)), 0.1);
insert('bag', cut(4), cut(5) - 1, VIL, [-1, 0, -3], bagFn);

// ===================== 2 · hungry: the first group eats the seed =====================
shot('gutom', cut(5), cut(6) - 1, 'vil', VIL, [[cut(5), two(G1[0], G1[2], { k: 1.1 }), 38], [Bn(5) + 2, two(G2[0], G2[2], { k: 1.1 }), 38]], (f) => [
  ...crowd(f, VIL, { e1: 'pained', e2: 'sad', e3: 'neutral', arm1: ARM.chest, arm2: ARM.chest, prop3: 'seedbag', arm3: ARM.hold, face: 0 }),
  icon('sw1', 'sweat', f, at(5, 0.3), cut(6), [VIL - 4.4, 2.5, -0.4], 0.3)]);
shot('berto', cut(6), cut(7) - 1, 'vil', VIL, [[cut(6), cu(BERTO, 2.4, 1.78, 0.2), 34], [Bn(6), cu(BERTO, 2.0, 1.78, 0.2), 32]], (f) => [
  ch('berto', 'berto', f, P_(VIL, BERTO), { spk: 'berto', expr: 'grin', armR: ARM.hold, propR: 'seedbag', armL: ARM.chest, lock: true }),
  ch('v12', villager(1, 2), f, P_(VIL, [-4.4, 0, -0.4]), { expr: 'grin', facing: 1 })], { dof: () => ({ c: 5, pt: [VIL + BERTO[0], 1.78, BERTO[2]] }) });
const potFn = (g, f) => drawPot(g, (f % 60) / 60); potFn.key = (f) => 'p' + (f % 60);
insert('pot', cut(7), cut(8) - 1, VIL, [3.6, 0, -2.4], potFn);
const plateFn = (g) => drawPlate(g); plateFn.key = () => 'pl';
insert('plate', cut(8), at(8, 0.5), VIL, [-1, 0, -3], plateFn);
shot('sad1', at(8, 0.5) + 1, cut(9) - 1, 'vil', VIL, [[at(8, 0.5), two(G1[0], G1[2], { k: 1.05 }), 38], [cut(9), two(G1[0], G1[2], { k: 0.95 }), 38]], (f) => [
  ...crowd(f, VIL, { e1: 'sad', e2: 'neutral', e3: 'neutral', arm1: ARM.shrug, face: 0 }), icon('q2', 'q', f, at(8, 0.7), cut(9), [VIL - 4.4, 2.55, -0.4], 0.35)]);

// ===================== 3 · the second group plants =====================
// farm cast (relative to FARM): plot 0 is at [0, -3]
const FL = [-0.6, 0, -1.6], FV1 = [-1.5, 0, -2.4], FV2 = [0.6, 0, -2.2];
const planters = (f, o = {}) => [ch('lorna', 'lorna', f, P_(FARM, FL), { spk: 'lorna', expr: o.e || 'determined', armR: o.arm ?? ARM.low, propR: o.prop ?? 'seedling', lock: o.arm !== null, facing: o.face ?? 0, nod: o.nod }),
  ch('v20', villager(2, 0), f, P_(FARM, FV1), { expr: o.e2 || 'smile', armR: o.arm2 ?? ARM.low, propR: o.prop ?? 'seedling', lock: true, facing: 0.4, nod: o.nod }),
  ch('v22', villager(2, 2), f, P_(FARM, FV2), { expr: o.e2 || 'smile', armR: o.arm2 ?? ARM.low, propR: o.prop ?? 'seedling', lock: true, facing: -0.4, nod: o.nod })];
shot('tanim', cut(9), cut(10) - 1, 'farm', FARM, [[cut(9), [[-3.4, 2.1, 4.0], [-1.6, 1.2, -2.0]], 40], [Bn(9) + 3, [[2.0, 2.1, 4.0], [0.4, 1.2, -2.0]], 40]], (f) => planters(f));
shot('lorna', cut(10), cut(11) - 1, 'farm', FARM, [[cut(10), cu(FL, 2.4, 1.78, 0.2), 34], [Bn(10), cu(FL, 2.0, 1.78, 0.2), 32]], (f) => planters(f, { e: 'smile', arm: ARM.palm, prop: null }), { dof: () => ({ c: 5, pt: [FARM + FL[0], 1.78, FL[2]] }) });
shot('wait', cut(11), at(11, 0.5), 'farm', FARM, [[cut(11), two(FV1, FV2, { k: 1.1, hy: 1.4 }), 38], [at(11, 0.5), two(FV1, FV2, { k: 1.0, hy: 1.4 }), 38]], (f) => [
  ...planters(f, { e: 'pained', e2: 'sad', arm: ARM.chest, arm2: ARM.chest, prop: null }), icon('sw2', 'sweat', f, cut(11) + 10, at(11, 0.5), [FARM + FL[0] + 0.4, 2.5, FL[2]], 0.3)]);
const sproutFn = (g, f) => drawSprout(g, ss(win(f, at(11, 0.55), Bn(11) + 6))); sproutFn.key = (f) => 's' + q(ss(win(f, at(11, 0.55), Bn(11) + 6)), 0.05);
insert('sprout', at(11, 0.5) + 1, cut(12) - 1, FARM, [3.0, 0, -6.0], sproutFn);

// ===================== 4 · the third group: put it together =====================
const FD = [1.3, 0, -0.6], FG1 = [2.4, 0, -0.2], FG2 = [3.3, 0, -0.7];
const damsIn = (f, fa, fb) => { const w = walker(f, fa, fb, [-7.5, 0, 0.4], FD), w1 = walker(f, fa + 6, fb + 6, [-8.6, 0, 0.8], FG1), w2 = walker(f, fa + 10, fb + 10, [-9.6, 0, 0.2], FG2); return [w, w1, w2]; };
const team = (f, ws, o = {}) => { const [w, w1, w2] = ws; return [ch('dams', 'dams', f, P_(FARM, w.p), { spk: 'dams', expr: o.e || 'smile', mode: w.mode, phase: w.phase, facing: w.mode === 'stroll' ? w.facing : (o.face ?? -0.4), armR: o.arm, propR: o.prop, lock: !!o.arm }),
  ch('v30', villager(3, 0), f, P_(FARM, w1.p), { expr: o.e2 || 'smile', mode: w1.mode, phase: w1.phase, facing: w1.mode === 'stroll' ? w1.facing : -0.4, armR: o.arm2, propR: o.prop2, lock: !!o.arm2 }),
  ch('v32', villager(3, 2), f, P_(FARM, w2.p), { expr: o.e2 || 'smile', mode: w2.mode, phase: w2.phase, facing: w2.mode === 'stroll' ? w2.facing : -0.4, armR: o.arm2, propR: o.prop2, lock: !!o.arm2 })]; };
const fixedTeam = (f) => damsIn(f, -100, -50);
shot('damsIn', cut(12), cut(13) - 1, 'farm', FARM, [[cut(12), [[-1.0, 3.2, 10.5], [-0.5, 1.4, -1.5]], 44], [Bn(12) + 3, [[0.2, 2.4, 7.4], [0.4, 1.4, -1.2]], 40]], (f) => [...planters(f, { e: 'curious', arm: null, prop: null, face: 0.5 }), ...team(f, damsIn(f, cut(12), at(12, 0.95)))]);
shot('pagsama', cut(13), cut(14) - 1, 'farm', FARM, [[cut(13), two(FL, FD, { k: 1.1 }), 38], [Bn(13), two(FL, FD, { k: 0.95 }), 38]], (f) => [...planters(f, { e: 'curious', arm: null, prop: null, face: 0.6 }), ...team(f, fixedTeam(f), { e: 'smile', face: -0.6, arm: ARM.open })]);
const sackFn = (g) => drawSack(g, 'PARTE'); sackFn.key = () => 'sk';
shot('tulungan', cut(14), at(14, 0.55), 'farm', FARM, [[cut(14), cu(FD, 2.4, 1.78, -0.2), 34], [at(14, 0.55), cu(FD, 2.0, 1.78, -0.2), 32]], (f) => [...team(f, fixedTeam(f), { e: 'grin', face: -0.6 })], { dof: () => ({ c: 5, pt: [FARM + FD[0], 1.78, FD[2]] }) });
insert('parte', at(14, 0.55) + 1, cut(15) - 1, FARM, [6.5, 0, -4.0], sackFn);
shot('pumayag', cut(15), cut(16) - 1, 'farm', FARM, [[cut(15), two(FV1, FD, { k: 1.05 }), 40], [Bn(15), two(FV1, FD, { k: 0.95 }), 40]], (f) => [
  ...planters(f, { e: 'laugh', e2: 'laugh', arm: f > at(15, 0.4) ? ARM.holdHi : ARM.hang, arm2: f > at(15, 0.4) ? ARM.holdHi : ARM.hang, prop: f > at(15, 0.4) ? 'smallsack' : null, nod: f < at(15, 0.4), face: 0.5 }),
  ...team(f, fixedTeam(f), { e: 'smile', face: -0.6, arm: ARM.palm }), icon('h1', 'sparkle', f, at(15, 0.4), cut(16), [FARM + FL[0], 2.6, FL[2]], 0.35)]);

// ===================== 5 · the mill grows =====================
const grainsFn = (g, f) => drawGrains(g, win(f, A(16), Bn(16))); grainsFn.key = (f) => 'g' + q(win(f, A(16), Bn(16)), 0.05);
insert('grains', cut(16), cut(17) - 1, FARM, [6.5, 0, -4.0], grainsFn);
shot('grow', cut(17), cut(18) - 1, 'farm', FARM, [[cut(17), [[0, 4.5, 6.0], [0, 0, -4]], 46], [at(17, 0.48), [[0, 6.5, 9.5], [0, 0, -6]], 48], [at(17, 0.52), [[0, 9.0, 13.0], [0, 0, -7]], 50], [Bn(17) + 4, [[0, 12.5, 17.5], [0, 0, -8]], 52]], (f) => [
  burst('b1', f, cut(17), cut(18), [FARM, 0.4, -5.5], 9, '#fff3b0')], { span: 30 });
shot('mill', cut(18), cut(19) - 1, 'farm', FARM, [[cut(18), [[-9.0, 3.4, 16.0], [-11.6, 1.8, 1.5]], 42], [Bn(18) + 4, [[-9.6, 3.0, 13.5], [-11.6, 1.9, 1.5]], 40]], (f) => [
  puff('pm', f, cut(18) + 2, [FARM - 11.8, 1.6, 3.4], 4.2), ch('dams', 'dams', f, P_(FARM, [-9.2, 0, 4.4]), { expr: 'proud', armR: ARM.present, lock: true, facing: -0.5 })], { span: 20 });
shot('kulang', cut(19), cut(20) - 1, 'farm', FARM, [[cut(19) + 6, [[-6.0, 2.2, 8.6], [-6.0, 1.3, 1.0]], 42], [Bn(19), [[3.2, 2.2, 8.6], [3.2, 1.3, 1.0]], 42]], (f) => {
  const w = walker(f, cut(19) + 6, Bn(19), [-6.0, 0, 3.2], [3.2, 0, 3.2]);
  return [ch('dams', 'dams', f, P_(FARM, w.p), { expr: 'nervous', mode: w.mode, phase: w.phase, facing: w.mode === 'stroll' ? 1 : 0, armR: ARM.hold, propR: 'sack', armL: ARM.hold, lock: true }),
    icon('sw3', 'sweat', f, at(19, 0.5), cut(20), [FARM + w.p[0] + 0.45, 2.5, w.p[2]], 0.3)]; }, { span: 20 });

// ===================== 6 · back to the first group (village) =====================
const VB = [-3.4, 0, 0.3], VD = [-1.9, 0, 0.5];
const g1 = (f, o = {}) => [ch('berto', 'berto', f, P_(VIL, VB), { spk: 'berto', expr: o.e || 'sad', facing: 0.6, armR: o.arm, propR: o.prop, lock: !!o.arm }),
  ch('v10', villager(1, 0), f, P_(VIL, [-5.4, 0, 0.2]), { expr: o.e2 || 'sad', facing: 0.5, armR: o.arm2, propR: o.prop2, lock: !!o.arm2 }), ch('v11', villager(1, 1), f, P_(VIL, [-4.4, 0, -0.4]), { expr: o.e2 || 'sad', facing: 0.5, armR: o.arm2, propR: o.prop2, lock: !!o.arm2 })];
shot('balik', cut(20), cut(21) - 1, 'vil', VIL, [[cut(20), [[-1.2, 2.6, 8.4], [-2.6, 1.4, 0]], 42], [Bn(20) + 4, two(VB, VD, { k: 1.25 }), 40]], (f) => {
  const w = walker(f, cut(20), Bn(20) - 2, [3.5, 0, 0.8], VD);
  return [...g1(f, { e: f < at(20, 0.6) ? 'sad' : 'curious' }), ch('dams', 'dams', f, P_(VIL, w.p), { expr: 'smile', mode: w.mode, phase: w.phase, facing: w.mode === 'stroll' ? -1 : -0.6 })]; });
shot('kailangan', cut(21), cut(22) - 1, 'vil', VIL, [[cut(21), two(VB, VD, { k: 1.05 }), 38], [Bn(21), two(VB, VD, { k: 0.95 }), 38]], (f) => [...g1(f, { e: 'curious' }), ch('dams', 'dams', f, P_(VIL, VD), { spk: 'dams', expr: 'smile', facing: -0.6 })]);
shot('trabaho', cut(22), cut(23) - 1, 'vil', VIL, [[cut(22), cu(VD, 2.4, 1.78, 0.2), 34], [Bn(22), cu(VD, 2.0, 1.78, 0.2), 32]], (f) => [...g1(f, { e: 'curious' }), ch('dams', 'dams', f, P_(VIL, VD), { spk: 'dams', expr: 'grin', facing: -0.6 })], { dof: () => ({ c: 5, pt: [VIL + VD[0], 1.78, VD[2]] }) });
shot('sige', cut(23), cut(24) - 1, 'vil', VIL, [[cut(23), two(VB, VD, { k: 1.0 }), 38], [Bn(23) + 4, two(VB, VD, { k: 0.9 }), 38]], (f) => [
  ...g1(f, { e: 'laugh', e2: 'laugh', arm: ARM.reach, arm2: ARM.cheer }), ch('dams', 'dams', f, P_(VIL, VD), { expr: 'laugh', facing: -0.6, armR: ARM.reach, lock: true }),
  icon('h2', 'sparkle', f, at(23, 0.4), cut(24), [VIL - 2.65, 2.55, 0.4], 0.35)], { kicks: [[at(23, 0.3), 0.02]] });

// ===================== 7 · the lesson (farm, all three groups) =====================
const L1 = [[-6.2, 0, 2.6], [-5.3, 0, 2.2], [-4.4, 0, 2.7]], L2 = [[-1.3, 0, 2.3], [-0.4, 0, 2.7], [0.5, 0, 2.2]], L3 = [[3.4, 0, 2.6], [4.3, 0, 2.2], [5.2, 0, 2.7]];
const all = (f, o = {}) => { const out = [];
  const grp = (g, pts) => pts.forEach((p, i) => { const id = i === 1 && g === 3 ? 'dams' : i === 2 && g === 1 ? 'berto' : i === 1 && g === 2 ? 'lorna' : 'v' + g + i; const who = ['dams', 'berto', 'lorna'].includes(id) ? id : villager(g, i);
    const arm = g === 1 ? ARM.hold : g === 2 ? ARM.hold : (id === 'dams' ? o.damsArm : ARM.hip); const prop = g === 1 ? 'sack' : g === 2 ? 'smallsack' : null;
    out.push(ch(id, who, f, P_(FARM, p), { expr: o['e' + g] || 'smile', facing: 0, armR: arm, propR: prop, lock: !!arm })); });
  grp(1, L1); grp(2, L2); grp(3, L3); return out; };
const LAST = { plots: 20, stage: 3, mill: true };
shot('lesson', cut(24), cut(25) - 1, 'farm', FARM, [[cut(24), [[-6.0, 2.0, 8.4], [-5.0, 1.4, 2.4]], 40], [Bn(24) + 3, [[5.0, 2.0, 8.4], [4.0, 1.4, 2.4]], 40]], (f) => all(f));
shot('una', cut(25), cut(26) - 1, 'farm', FARM, [[cut(25), two(L1[0], L1[2], { k: 1.1 }), 38], [Bn(25) + 2, two(L1[0], L1[2], { k: 0.97 }), 38]], (f) => all(f, { e1: 'determined' }));
shot('ikalawa', cut(26), cut(27) - 1, 'farm', FARM, [[cut(26), two(L2[0], L2[2], { k: 1.1 }), 38], [Bn(26) + 2, two(L2[0], L2[2], { k: 0.97 }), 38]], (f) => all(f, { e2: 'laugh' }));
shot('ikatlo', cut(27), cut(28) - 1, 'farm', FARM, [[cut(27), md(L3[1], 3.2, 1.6), 38], [Bn(27) + 4, [[-3.0, 5.5, 19.0], [-4.0, 1.6, -1.0]], 50]], (f) => [...all(f, { e3: 'proud', damsArm: ARM.present }),
  burst('b2', f, at(27, 0.6), cut(28), [FARM - 11.8, 2.2, 1.0], 6, '#fff3b0')], { span: 30 });
shot('ikaw', cut(28), TOTAL, 'farm', FARM, [[cut(28), [[3.0, 3.0, 11.0], [3.6, 1.6, 2.2]], 42], [Bn(28), cu(L3[1], 2.6, 1.78, 0), 34], [TOTAL, cu(L3[1], 2.2, 1.78, 0), 33]], (f, S) => [
  ...all(f, { e3: 'grin', damsArm: f > at(28, 0.3) ? ARM.wave : ARM.present }), title(S, f, Bn(28) + 4, TOTAL, 'IKAW, SAAN KA?', 'una · ikalawa · ikatlo', '#ffd43a')], { span: 20 });

SHOTS.sort((a, b) => a.a - b.a);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[cut(2), 'punch'], [cut(4), 'zoom'], [cut(6), 'punch'], [cut(7), 'whip'], [cut(9), 'zoom'], [cut(10), 'punch'], [at(11, 0.5) + 1, 'zoom'], [cut(12), 'whip'],
  [cut(14), 'punch'], [cut(16), 'zoom'], [cut(17), 'zoom'], [at(17, 0.5), 'zoom'], [cut(18), 'whip'], [cut(20), 'zoom'], [cut(22), 'punch'], [cut(24), 'zoom'], [cut(27), 'punch']];
export const FLASHES = [[at(2, 0.55), 5], [cut(18) + 2, 5]];
export const worldAt = (f) => {
  if (f < cut(9)) return { plots: 1, stage: 0 };
  if (f < at(11, 0.5)) return { plots: 1, stage: 0 };
  if (f < cut(15)) return { plots: 1, stage: 1 };
  if (f < cut(17)) return { plots: 1, stage: 3 };
  if (f < cut(18)) { const k = f < at(17, 0.5) ? (f < at(17, 0.25) ? 1 : 2) : 10; return { plots: k, stage: 3, stage2: 2 }; }
  if (f < cut(19)) return { plots: 10, stage: 3, stage2: 2, mill: f > cut(18) + 4 };
  return { ...LAST };
};
export const actorsAt = (f) => { const S = shotAt(f); return S.act(f, S).filter(Boolean); };
export const lookAt = (f) => { let flash = 0; for (const [a, n] of FLASHES) if (n && f >= a && f < a + n) flash = Math.max(flash, 1 - (f - a) / n); return { flash }; };
