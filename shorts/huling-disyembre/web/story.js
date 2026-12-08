// "Huling Disyembre": shots, cameras, actors, fx. Line frames come from timing.js (written by assemble.py), 30 fps.
import { camFromKeys, ss, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, guest, drawIcon, drawTitle, drawTears, drawConfetti, drawRain, drawSketch, drawChat, drawFiles, drawCal, drawNote, drawLogo } from './castx.js';
import { OFF, HOME, LOBBY, MEET, BOARD, ROOF, EDSA } from './world.js';
import { LT, TOTAL as TT } from './timing.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const cut = (id) => A(id) - 5;
const mid = (id) => Math.round((A(id) + Bn(id)) / 2);
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t); // a moment inside line id (t 0..1)


// who moves their lips on which line (narration lines are absent: 1, 3, 4, 5, 9, 13, 15, 16, 23, 25, 31, 59, 61, 65)
const SPK = { 6: 'paolo', 2: 'paolo', 10: 'paolo', 12: 'paolo', 14: 'paolo', 18: 'paolo', 20: 'paolo', 22: 'paolo', 30: 'paolo', 33: 'paolo', 34: 'paolo', 41: 'paolo', 44: 'paolo', 48: 'paolo', 55: 'paolo', 57: 'paolo',
  7: 'dani', 11: 'dani', 17: 'dani', 19: 'dani', 27: 'dani', 32: 'dani', 36: 'dani', 38: 'dani', 43: 'dani', 45: 'dani', 46: 'dani', 50: 'dani', 56: 'dani', 58: 'dani', 63: 'dani', 66: 'dani',
  8: 'jonas', 26: 'jonas', 28: 'jonas', 35: 'jonas', 37: 'jonas', 39: 'jonas', 54: 'jonas', 62: 'jonas', 64: 'jonas', 21: 'celine', 24: 'celine', 42: 'celine', 49: 'celine', 51: 'celine',
  29: 'ramon', 52: 'ramon', 60: 'ramon', 40: 'velasco', 47: 'velasco', 53: 'velasco' };
const lineOf = (who, f) => { for (const k in SPK) if (SPK[k] === who && LT[k] && f >= LT[k][0] && f <= LT[k][1]) return +k; return 0; };
const talking = (who, f) => lineOf(who, f) > 0;
const flap = (f) => ((f * 7) % 11) < 6;
const E = (who, base, f) => (talking(who, f) && flap(f) ? base + '_t' : base);

const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const IN = { bloom: 0.45, dust: 0.25, warm: 0.3 }, NIGHT = { bloom: 0.75, dust: 0.1, warm: 0.15, sat: 0.98 }, DAY = { bloom: 0.5, rays: 0.4, sunUV: [0.75, 0.85], dust: 0.2, warm: 0.35 },
  RAIN = { bloom: 0.6, dust: 0.0, warm: 0.05, sat: 0.85 }, GOLD = { bloom: 0.7, rays: 0.5, sunUV: [0.25, 0.72], dust: 0.3, warm: 0.55 };
const dofOn = (c, pt) => () => ({ c, pt });
const SH = (id, a, b, set, light, at_, fx_, cam, o = {}) => ({ id, a, b, set, light, at: at_, span: o.span || 12, fx: fx_, cam, kicks: o.kicks, dof: o.dof || (() => ({ c: 0 })), act: o.act || (() => []) });
const RC = (X, f, pos, look, fov, o) => C(f, [X + pos[0], pos[1], pos[2]], [X + look[0], look[1], look[2]], fov, o);

// ---------------- actors (with life: breathing, weight shift, auto gestures + nods while talking) ----------------
const GEST = [ARM.open, ARM.palm, ARM.point, ARM.hip, ARM.open, ARM.shrug];
/** ch(id, outfit, f, pos, o): o.spk = speaker key for lip-flap/gestures; o.armR given + o.lock keeps it while talking */
const ch = (id, who, f, pos, o = {}) => {
  const W = typeof who === 'string' ? OUT[who] : who, seed = W.seed || 1, I = o.still ? { dx: 0, bob: 0, tilt: 0 } : idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const spk = o.spk, ln = spk ? lineOf(spk, f) : 0, sit = o.mode === 'sit', walk = o.mode === 'stroll' || o.mode === 'march';
  let armR = o.armR, expr = o.expr || 'neutral', headTilt = o.headTilt || 0, tilt = (o.tilt || 0) + I.tilt;
  if (!walk && !o.still) tilt += 1.6 * Math.sin(f * 0.021 + seed * 1.3); // slow weight shift
  if (ln) { if (!o.lock && !sit) { const k = Math.floor((f - A(ln)) / 42 + ln * 1.7) % GEST.length; armR = (f - A(ln)) < 6 ? (o.armR || ARM.hang) : GEST[k]; }
    if (!o.noNod) headTilt += 3.2 * Math.sin((f - A(ln)) * 0.33); if (flap(f) && !/_t$/.test(expr)) expr = expr + '_t'; }
  const s = { who: W, expr, mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR, propL: o.propL, propR: o.propR,
    tilt: q(tilt + (walk ? 4 * (o.facing || 0) : 0), 0.5), headTilt: q(headTilt, 0.5), facing: o.facing || 0, look: o.look || 0, flipX: o.flipX };
  const key = JSON.stringify([seed, s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.flipX, typeof who === 'string' ? who : '']);
  const bob = walk ? 0.03 * Math.abs(Math.sin(Math.PI * 2 * (o.phase || 0))) : I.bob * 2.2;
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.dy || 0) + bob, pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), res: o.res, blobW: o.blobW };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity });
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); const p = [lerp(c.pos[0], c.look[0], t), lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)];
  if (dx) { const fx_ = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], L = Math.hypot(fx_, fz) || 1; p[0] += -fz / L * dx; p[2] += fx_ / L * dx; } return p; };
const view = (S, f, t) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t, vh = 2 * d * Math.tan(c.fov * Math.PI / 360); return { vh, vw: vh * 0.5625 }; };
/** a card in front of the camera (inserts, titles). Width on screen = sz * res[0]/res[1] / 0.5625 of the frame: keep it <= 0.9 */
const screenCard = (S, f, id, a, b, { t = 0.35, dx = 0, dy = 0, sz = 0.8, res = [600, 1000], key = '', draw, pop = true, opacity }) => { if (f < a || f > b) return null;
  const s = pop ? back(win(f, a, a + 9)) : 1; const { vh, vw } = view(S, f, t); return fx(id, onLine(S, f, t, vh * dy, vw * dx), vh * sz * Math.max(0.05, s), key + q(s, 0.1), draw, { res, order: 8, opacity, soft: opacity == null ? false : true }); };
const icon = (id, kind, f, a, b, pos, h = 0.4) => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)), bob = 0.03 * Math.sin((f - a) * 0.3); return fx(id, [pos[0], pos[1] + bob, pos[2]], h * Math.max(0.05, s), kind + q(s, 0.1), (g) => drawIcon(g, kind), { res: [300, 300] }); };
const tears = (id, f, pos, y = 1.45) => fx(id, [pos[0], y, pos[2] + 0.03], 0.55, 't' + (Math.floor(f / 2) % 30), (g) => drawTears(g, (f % 60) / 60), { res: [300, 300] });
const rain = (S, f) => screenCard(S, f, 'rain', S.a, S.b, { t: 0.15, sz: 1.25, res: [540, 960], key: 'r' + (f % 40), draw: (g) => drawRain(g, (f % 40) / 40), pop: false });
const confetti = (S, f, a, b) => screenCard(S, f, 'conf', a, b, { t: 0.2, sz: 1.25, res: [540, 960], key: 'cf' + (f % 90), draw: (g) => drawConfetti(g, (f % 90) / 30), pop: false });
const title = (S, f, a, b, t1, t2, col) => screenCard(S, f, 'ttl', a, b, { t: 0.3, dy: 0.33, sz: 0.2, res: [1000, 500], key: t1, draw: (g) => drawTitle(g, t1, t2, col) });
/** top-of-frame info card (characters must be framed in the lower 2/3 while it is up) */
const topCard = (S, f, id, a, b, res, key, draw, sz = 0.26) => screenCard(S, f, id, a, b, { t: 0.3, dy: 0.31, sz, res, key, draw });
const walkX = (f, a, b, x0, x1) => lerp(x0, x1, ss(win(f, a, b)));
const stride = (d, L = 1.1) => ((d / L) % 1 + 1) % 1;
const walking = (f, a, b) => f > a && f < b;
/** walker: position along a->b between frames fa..fb; returns {p, mode, phase, facing} */
const walker = (f, fa, fb, p0, p1) => { const t = ss(win(f, fa, fb)), p = [lerp(p0[0], p1[0], t), 0, lerp(p0[2], p1[2], t)], d = Math.hypot(p[0] - p0[0], p[2] - p0[2]), wk = walking(f, fa, fb);
  return { p, mode: wk ? 'stroll' : 'stand', phase: stride(d), facing: wk ? Math.sign(p1[0] - p0[0]) || 0 : 0 }; };
/** camera shorthands (relative to set X): close-up / medium on a point P (feet), height hy of the face */
const cu = (P, d = 2.2, hy = 1.78, side = 0) => [[P[0] + side * 1.2, hy + 0.06, P[2] + d * 1.22], [P[0], hy - 0.05, P[2]]];
const md = (P, d = 3.6, hy = 1.5, side = 0) => [[P[0] + side, hy + 0.2, P[2] + d], [P[0], hy - 0.1, P[2]]];
const rel = (X, P) => [P[0] - X, P[1], P[2]];
/** a camera that fits two people standing at P1, P2 (relative), faces inside the vertical frame */
const two = (P1, P2, o = {}) => { const cx = (P1[0] + P2[0]) / 2, cz = Math.max(P1[2], P2[2]), hw = Math.abs(P1[0] - P2[0]) / 2 + (o.pad ?? 0.55), fov = o.fov || 38,
  d = Math.max(o.min || 2.8, hw / (Math.tan(fov * Math.PI / 360) * 0.5625)) * (o.k || 1), hy = o.hy || 1.5; return [[cx + (o.side || 0), hy + (o.up ?? 0.2), cz + d], [cx, hy, cz]]; };

export const SHOTS = [];
const add = (...a) => SHOTS.push(SH(...a));
const P_ = (X, p) => [X + p[0], p[1], p[2]];
/** shot with cameras relative to the set X */
const shot = (id, a, b, set, X, light, fxl, cams, act, o = {}) => add(id, a, b, set, light, [X, 1, 0], fxl, cams.map(([f, c, fov, oo]) => RC(X, f, c[0], c[1], fov, oo)), { ...o, act });
const insert = (id, a, b, set, X, light, fxl, at_, card) => shot(id, a, b, set, X, light, fxl, [[a, [[at_[0], at_[1], at_[2] + 4.2], at_], 40], [b, [[at_[0], at_[1], at_[2] + 3.8], at_], 40]], (f, S) => [card(S, f)], { dof: () => ({ c: 0 }) });
const big = (S, f, id, a, b, res, key, draw, sz = 0.5) => screenCard(S, f, id, a, b, { t: 0.3, sz, res, key, draw });
const heart = (id, f, a, b, pos, h = 0.3, kind = 'heart') => icon(id, kind, f, a, b, pos, h);
const SIT = 1.22; // face height of a seated card

// ===================== 1 · hook: the lobby, January =====================
const LBd = [0.5, 0, 1.0], LBp = [-0.55, 0, 1.0];
shot('hook', 0, cut(2) - 1, 'lobby', LOBBY, 'lab', IN, [[0, [[0.2, 2.6, 8.5], [0.2, 1.6, 0]], 44], [at(1, 0.5), [[0.5, 2.0, 4.2], [0.5, 1.75, 1.0]], 38], [Bn(1) + 8, [[0.5, 1.86, 3.9], [0.5, 1.72, 1.0]], 34]], (f, S) => {
  const w = walker(f, A(1) + 20, Bn(1), [-5.2, 0, 1.2], LBp);
  return [ch('dani', 'dani', f, P_(LOBBY, LBd), { expr: 'sad', facing: -1, look: -0.4, armR: ARM.hold, propR: 'mug', armL: ARM.hold, lock: true }),
    ch('paolo', 'paolo', f, P_(LOBBY, w.p), { expr: 'neutral', mode: w.mode, phase: w.phase, facing: 1 }),
    title(S, f, 12, A(1) + 110, 'HULING DISYEMBRE', 'isang kuwento ng pusong nasaktan', '#ffd8e4')]; }, { span: 18 });
shot('excuse', cut(2), cut(3) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(2), two(LBp, LBd, { k: 1.05 }), 38], [Bn(2) + 10, two(LBp, LBd), 38]], (f) => {
  const step = walker(f, at(2, 0.75), Bn(2) + 14, LBd, [0.8, 0, 1.9]);
  const go = walker(f, Bn(2) + 4, Bn(2) + 60, LBp, [5.5, 0, 1.0]);
  return [ch('dani', 'dani', f, P_(LOBBY, step.p), { expr: f < A(2) + 8 ? 'curious' : 'shock', mode: step.mode, phase: step.phase, facing: -1, armR: ARM.hold, propR: 'mug', armL: ARM.hold, lock: true }),
    ch('paolo', 'paolo', f, P_(LOBBY, go.p), { spk: 'paolo', expr: 'stern', mode: go.mode, phase: go.phase, facing: go.mode === 'stroll' ? 1 : 1, look: 0.3, armR: f < Bn(2) ? ARM.palm : ARM.hang, lock: true })]; }, { kicks: [[A(2) + 6, 0.02]] });
shot('nevermet', cut(3), cut(4) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(3), cu([0.8, 0, 1.9], 2.5), 34], [Bn(3) + 20, cu([0.8, 0, 1.9], 2.1), 32]], (f) => {
  const go = walker(f, cut(2) + (Bn(2) + 4 - cut(2)), Bn(2) + 60, LBp, [5.5, 0, 1.0]);
  return [ch('dani', 'dani', f, P_(LOBBY, [0.8, 0, 1.9]), { expr: 'sad', facing: 1, look: 0.6, armR: ARM.hold, propR: 'mug', armL: ARM.hold, lock: true, headTilt: -4 }),
    f < Bn(2) + 60 ? ch('paolo', 'paolo', f, P_(LOBBY, go.p), { expr: 'stern', mode: go.mode, phase: go.phase, facing: 1 }) : null, f > at(3, 0.45) ? tears('t1', f, P_(LOBBY, [0.8, 0, 1.9])) : null]; },
  { dof: dofOn(5, [LOBBY + 0.8, 1.78, 1.9]) });

// ===================== 2 · Dani and Paolo, best friends (office, day) =====================
const PD = [4.4, 0, 0.9], PP = [5.4, 0, 0.9], PJ = [3.35, 0, 1.0];
shot('office', cut(4), cut(5) - 1, 'off', OFF, 'lab', IN, [[cut(4), [[-1.0, 2.6, 8.0], [-1.0, 1.7, -1.0]], 46], [at(4, 0.6), [[1.2, 2.2, 6.2], [2.4, 1.6, 0.4]], 42], [Bn(4) + 6, two(PD, PP, { k: 1.15 }), 38]], (f, S) => {
  const d = walker(f, cut(4), at(4, 0.7), [-3.2, 0, 2.2], PD), p = walker(f, at(4, 0.5), Bn(4) - 5, [-2.2, 0, 0.2], PP);
  return [ch('dani', 'dani', f, P_(OFF, d.p), { expr: 'smile', mode: d.mode, phase: d.phase, facing: d.mode === 'stroll' ? d.facing : 1 }),
    ch('paolo', 'paolo', f, P_(OFF, p.p), { expr: 'grin', mode: p.mode, phase: p.phase, facing: p.mode === 'stroll' ? p.facing : -1, armR: f > at(4, 0.85) ? ARM.wave : undefined, lock: f > at(4, 0.85) }),
    ch('g1', guest(1), f, P_(OFF, [-4.2, 0, 0.1]), { expr: 'neutral', facing: 1, armR: ARM.hold, propR: 'paper', lock: true }), ch('g2', guest(2), f, P_(OFF, [-1.6, 0, -0.3]), { expr: 'smile', facing: -1 }),
    title(S, f, cut(4) + 4, at(4, 0.6), 'BITUIN CREATIVES', 'ad agency · Makati', '#ffffff')]; });
shot('bff', cut(5), cut(6) - 1, 'off', OFF, 'lab', IN, [[cut(5), two(PD, PP, { k: 1.05 }), 38], [Bn(5) + 8, two(PD, PP, { k: 0.95 }), 38]], (f) => [
  ch('dani', 'dani', f, P_(OFF, PD), { expr: f < at(5, 0.5) ? 'smile' : 'laugh', facing: 1, armR: ARM.hold, propR: 'mug', lock: true }),
  ch('paolo', 'paolo', f, P_(OFF, PP), { expr: 'laugh', facing: -1, armR: ARM.hold, propR: 'mug', armL: f > at(5, 0.6) ? ARM.palm : ARM.hip, lock: true }),
  heart('h1', f, at(5, 0.75), Bn(5) + 8, [OFF + 4.9, 2.55, 0.9], 0.26)]);
shot('kape', cut(6), cut(8) - 1, 'off', OFF, 'lab', IN, [[cut(6), cu(PP, 2.6, 1.78, 0.25), 34], [A(7) - 2, cu(PP, 2.4, 1.78, 0.25), 34], [A(7) - 1, cu(PD, 2.6, 1.78, -0.25), 34], [cut(8), cu(PD, 2.4, 1.78, -0.25), 34]], (f) => [
  ch('dani', 'dani', f, P_(OFF, PD), { spk: 'dani', expr: f < A(7) ? 'smile' : 'laugh', facing: 1, armR: ARM.hold, propR: 'mug', armL: f > A(7) ? ARM.hip : undefined, lock: true }),
  ch('paolo', 'paolo', f, P_(OFF, PP), { spk: 'paolo', expr: f < A(7) ? 'grin' : 'smug', facing: -1, armR: f < A(7) ? ARM.point : ARM.shrug, armL: ARM.hold, propL: 'mug', lock: true })],
  { dof: (f) => ({ c: 5, pt: f < A(7) - 1 ? [OFF + PP[0], 1.78, PP[2]] : [OFF + PD[0], 1.78, PD[2]] }) });
shot('jonas', cut(8), cut(9) - 1, 'off', OFF, 'lab', IN, [[cut(8), two(PJ, PP, { k: 1.1 }), 40], [Bn(8) + 10, two(PJ, PP, { k: 1.0 }), 40]], (f) => {
  const j = walker(f, cut(8) - 20, A(8) + 12, [0.6, 0, 1.6], PJ);
  return [ch('dani', 'dani', f, P_(OFF, PD), { expr: 'laugh', facing: -1, armR: ARM.hold, propR: 'mug', lock: true }), ch('paolo', 'paolo', f, P_(OFF, PP), { expr: 'grin', facing: -1, armR: ARM.hold, propR: 'mug', lock: true }),
    ch('jonas', 'jonas', f, P_(OFF, j.p), { spk: 'jonas', expr: 'smile_closed', mode: j.mode, phase: j.phase, facing: 1, armR: ARM.holdHi, propR: 'mug', armL: ARM.holdHi, propL: 'mug', lock: true })]; });

// ===================== 3 · December 20: the party, the brownout, the night =====================
const RD = [-0.5, 0, 0.9], RP = [0.5, 0, 0.9];
shot('party', cut(9), at(9, 0.55), 'roof', ROOF, 'night', NIGHT, [[cut(9), [[0, 3.4, 9.5], [0, 1.6, -1]], 46], [at(9, 0.55), [[0, 2.2, 5.6], [0, 1.6, 0.6]], 40]], (f, S) => {
  const dance = Math.sin(f * 0.25);
  return [ch('dani', 'daniP', f, P_(ROOF, RD), { expr: 'laugh', facing: 1, armR: dance > 0 ? ARM.cheer : ARM.wave, lock: true }), ch('paolo', 'paoloP', f, P_(ROOF, RP), { expr: 'laugh', facing: -1, armR: dance > 0 ? ARM.wave : ARM.cheer, lock: true }),
    ch('jonas', 'jonas', f, P_(ROOF, [-2.3, 0, -0.4]), { expr: 'smile', facing: 1, armR: ARM.hold, propR: 'mug', lock: true }), ch('g3', guest(3), f, P_(ROOF, [2.2, 0, -0.6]), { expr: 'laugh', facing: -1, armR: dance < 0 ? ARM.cheer : ARM.hang, lock: true }),
    ch('g4', guest(4), f, P_(ROOF, [1.2, 0, -1.6]), { expr: 'grin', facing: -1 }), ch('g5', guest(5), f, P_(ROOF, [-1.3, 0, -1.7]), { expr: 'laugh', facing: 1, armR: ARM.cheer, lock: true }),
    topCard(S, f, 'cal', cut(9) + 4, at(9, 0.5), [600, 600], 'c', (g) => drawCal(g, 'DISYEMBRE', '20'), 0.2)]; }, { span: 20 });
const SL = [-0.55, 0, -1.3], SR = [0.55, 0, -1.3];
const sofa = (f, a, b, o = {}) => [ch(a, a === 'dani' ? (o.dW || 'daniP') : a, f, P_(HOME, SL), { spk: 'dani', mode: 'sit', expr: o.d || 'smile', facing: 1, armR: o.dArm, propR: o.dProp, lock: !!o.dArm, headTilt: o.dHead || 0 }),
  ch(b, o.pW || 'paoloP', f, P_(HOME, SR), { spk: b, mode: 'sit', expr: o.p || 'smile', facing: -1, armR: o.pArm, propR: o.pProp, lock: !!o.pArm, headTilt: o.pHead || 0, tilt: o.pTilt || 0 })];
const SOFA2 = (o = {}) => two(SL, SR, { hy: 1.0, up: 0.35, k: 1.15, ...o });
shot('home', at(9, 0.55) + 1, cut(10) - 1, 'homeB', HOME, 'night', NIGHT, [[at(9, 0.55) + 1, [[1.6, 2.4, 4.2], [0, 1.0, -1.2]], 42], [cut(10), SOFA2(), 38]], (f, S) => [...sofa(f, 'dani', 'paolo', { d: 'smile_closed', p: 'smile' })], { span: 10 });
shot('sketch1', cut(10), cut(11) - 1, 'homeB', HOME, 'night', NIGHT, [[cut(10), SOFA2({ k: 1.05 }), 38], [Bn(10) + 6, SOFA2({ k: 0.95 }), 38]], (f) => sofa(f, 'dani', 'paolo', { d: 'smile_closed', p: 'smile', pArm: ARM.point }));
insert('sketchIns', cut(11), at(11, 0.6), 'homeB', HOME, 'night', NIGHT, [1.1, 2.8, -2.9], (S, f) => big(S, f, 'sk', cut(11), at(11, 0.6), [800, 800], 'sk' + q(win(f, at(11, 0.25), at(11, 0.45)), 0.1), (g) => { drawSketch(g, 0); }, 0.5));
shot('baduy', at(11, 0.6) + 1, cut(12) - 1, 'homeB', HOME, 'night', NIGHT, [[at(11, 0.6) + 1, cu(SL, 2.6, SIT, -0.2), 33], [cut(12), cu(SL, 2.3, SIT, -0.2), 32]], (f) => sofa(f, 'dani', 'paolo', { d: 'smile_closed', dArm: ARM.hold, dProp: 'sketch' }), { dof: dofOn(5, [HOME + SL[0], SIT, SL[2]]) });
shot('gayaMo', cut(12), cut(13) - 1, 'homeB', HOME, 'night', NIGHT, [[cut(12), cu(SR, 2.6, SIT, 0.2), 33], [Bn(12) + 8, cu(SR, 2.2, SIT, 0.2), 32]], (f) => [...sofa(f, 'dani', 'paolo', { p: f < at(12, 0.5) ? 'smile' : 'love', d: 'shock' }), heart('h2', f, at(12, 0.6), cut(13), [HOME + SR[0] + 0.3, 1.7, SR[2]], 0.24)],
  { dof: dofOn(5, [HOME + SR[0], SIT, SR[2]]) });
insert('note', cut(13), cut(14) - 1, 'homeB', HOME, 'night', NIGHT, [1.1, 2.8, -2.9], (S, f) => big(S, f, 'sk2', cut(13), cut(14), [800, 800], 'n' + q(win(f, at(13, 0.45), Bn(13)), 0.05), (g) => drawSketch(g, win(f, at(13, 0.45), Bn(13))), 0.5));
shot('ikawLang', cut(14), cut(15) - 1, 'homeB', HOME, 'night', NIGHT, [[cut(14), cu(SR, 2.4, SIT, 0.2), 32], [A(14) + 40, cu(SR, 2.2, SIT, 0.2), 32], [A(14) + 41, SOFA2({ k: 0.95 }), 38], [cut(15), SOFA2({ k: 0.85 }), 36]], (f) => [...sofa(f, 'dani', 'paolo', { p: 'love', d: f > A(14) + 40 ? 'love' : 'shock', pTilt: f > A(14) + 40 ? -4 : 0 }),
  f > at(14, 0.7) ? heart('h3', f, at(14, 0.7), cut(15), [HOME, 1.75, -1.3], 0.3) : null], { dof: (f) => (f < A(14) + 41 ? { c: 5, pt: [HOME + SR[0], SIT, SR[2]] } : { c: 0 }) });
// the kiss + he falls asleep on her (narration): lean in, hearts, slow push to the candle
shot('kiss', cut(15), cut(16) - 1, 'homeB', HOME, 'night', NIGHT, [[cut(15), SOFA2({ k: 0.85 }), 36], [at(15, 0.5), [[0.0, 1.5, 2.6], [0, 1.05, -1.3]], 36], [Bn(15) + 25, [[-0.1, 1.5, 2.2], [-0.1, 1.0, -1.2]], 36]], (f, S) => {
  const lean = ss(win(f, A(15), at(15, 0.25))), sleep = f > at(15, 0.45);
  return [ch('dani', 'daniP', f, P_(HOME, [SL[0] + 0.12 * lean, 0, SL[2]]), { mode: 'sit', expr: sleep ? 'smile_closed' : 'love', facing: 1, tilt: 6 * lean, headTilt: sleep ? -4 : 0, still: sleep, noBlink: sleep }),
    ch('paolo', 'paoloP', f, P_(HOME, [SR[0] - (sleep ? 0.3 : 0.14 * lean), sleep ? -0.1 : 0, SR[2] - 0.08]), { mode: 'sit', expr: 'smile_closed', facing: -1, tilt: sleep ? -14 : -8 * lean, headTilt: sleep ? -8 : 0, still: sleep, noBlink: true }),
    heart('h4', f, at(15, 0.15), at(15, 0.5), [HOME, 1.9, -1.3], 0.34), heart('h4b', f, at(15, 0.6), cut(16), [HOME + 0.1, 1.75, -1.25], 0.22)]; }, { span: 8 });

// ===================== 4 · January: he changes (office) =====================
const DD = [2.6, 0, 0.8], DP = [1.6, 0, 0.6];
insert('chat', cut(16), at(16, 0.6), 'off', OFF, 'lab', IN, [3.0, 2.5, -2.9], (S, f) => big(S, f, 'chat', cut(16), at(16, 0.6), [600, 1000], 'ch' + Math.min(4, 1 + Math.floor(win(f, A(16), at(16, 0.55)) * 4)), (g) => drawChat(g, Math.min(4, 1 + Math.floor(win(f, A(16), at(16, 0.55)) * 4))), 0.7));
shot('ignore', at(16, 0.6) + 1, cut(17) - 1, 'off', OFF, 'lab', IN, [[at(16, 0.6) + 1, [[2.0, 2.3, 6.4], [2.0, 1.5, 0.6]], 42], [cut(17), [[2.0, 2.1, 5.6], [2.0, 1.55, 0.6]], 40]], (f, S) => {
  const p = walker(f, at(16, 0.6), cut(17) - 6, [-1.0, 0, 0.2], DP);
  return [ch('dani', 'dani', f, P_(OFF, DD), { expr: 'sad', facing: -1, look: -0.5 }), ch('paolo', 'paolo', f, P_(OFF, p.p), { expr: 'neutral', mode: p.mode, phase: p.phase, facing: p.mode === 'stroll' ? 1 : 0, armR: ARM.phone, propR: 'phone', lock: true }),
    title(S, f, at(16, 0.6) + 2, Bn(16) + 20, 'ENERO', '', '#ffffff')]; });
const jan = (f, o = {}) => [ch('dani', 'dani', f, P_(OFF, DD), { spk: 'dani', expr: o.d || 'nervous', facing: -1, armR: o.dArm, lock: !!o.dArm, headTilt: o.dHead || 0 }),
  ch('paolo', 'paolo', f, P_(OFF, DP), { spk: 'paolo', expr: o.p || 'neutral', facing: o.pFace ?? 1, armR: o.pArm, armL: o.pArmL, propR: o.pProp, lock: !!o.pArm })];
shot('problema', cut(17), cut(18) - 1, 'off', OFF, 'lab', IN, [[cut(17), two(DP, DD, { k: 1.1 }), 38], [Bn(17) + 6, two(DP, DD), 38]], (f) => jan(f, { d: 'nervous', p: 'neutral', pFace: 0, pArm: ARM.phone, pProp: 'phone' }));
shot('busy', cut(18), cut(19) - 1, 'off', OFF, 'lab', IN, [[cut(18), cu(DP, 2.6, 1.78, -0.25), 34], [Bn(18) + 6, cu(DP, 2.3, 1.78, -0.25), 34]], (f) => [...jan(f, { p: 'angry', pArm: ARM.palm }), icon('an', 'anger', f, at(18, 0.2), Bn(18), [OFF + DP[0] - 0.35, 2.3, DP[2]], 0.2)],
  { dof: dofOn(5, [OFF + DP[0], 1.78, DP[2]]) });
shot('walaLang', cut(19), cut(20) - 1, 'off', OFF, 'lab', IN, [[cut(19), cu(DD, 2.6, 1.78, 0.25), 34], [Bn(19) + 6, cu(DD, 2.2, 1.78, 0.25), 33]], (f) => jan(f, { d: 'sad', dArm: ARM.chest, dHead: -3 }), { dof: dofOn(5, [OFF + DD[0], 1.78, DD[2]]) });
shot('casual', cut(20), cut(21) - 1, 'off', OFF, 'lab', IN, [[cut(20), cu(DP, 2.5, 1.78, -0.25), 34], [at(20, 0.62), cu(DP, 2.2, 1.78, -0.25), 33], [at(20, 0.62) + 1, two(DP, DD, { k: 1.0 }), 38], [cut(21), two(DP, DD, { k: 0.92 }), 38]], (f) => [
  ...jan(f, { d: f > at(20, 0.62) ? 'cry' : 'sad', p: f < at(20, 0.62) ? 'sly' : 'stern', pArm: f > at(20, 0.62) ? ARM.palm : ARM.cross, pArmL: ARM.cross }), f > at(20, 0.7) ? tears('t2', f, P_(OFF, DD)) : null],
  { kicks: [[at(20, 0.1), 0.02]], dof: (f) => (f < at(20, 0.62) + 1 ? { c: 5, pt: [OFF + DP[0], 1.78, DP[2]] } : { c: 0 }) });

// ===================== 5 · Celine (lobby) =====================
const CC = [1.6, 0, 1.0], CP = [0.6, 0, 1.0], CD = [-1.9, 0, 0.4];
shot('celine', cut(21), cut(22) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(21), [[0.0, 2.4, 7.4], [0.0, 1.5, 0.6]], 42], [Bn(21) + 6, two(CP, CC, { k: 1.1 }), 38]], (f) => {
  const c = walker(f, cut(21) - 30, A(21) + 20, [5.6, 0, 1.6], CC), p = walker(f, A(21) + 4, Bn(21) - 4, [-1.0, 0, 0.3], CP);
  return [ch('celine', 'celine', f, P_(LOBBY, c.p), { spk: 'celine', expr: 'grin', mode: c.mode, phase: c.phase, facing: -1, armR: f > A(21) + 20 ? ARM.wave : ARM.hang, lock: true }),
    ch('paolo', 'paolo', f, P_(LOBBY, p.p), { expr: 'grin', mode: p.mode, phase: p.phase, facing: 1 }), ch('dani', 'dani', f, P_(LOBBY, CD), { expr: 'curious', facing: 1, armR: ARM.hold, propR: 'paper', lock: true })]; });
shot('babe', cut(22), cut(23) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(22), two(CP, CC, { k: 1.0 }), 38], [Bn(22) + 6, two(CP, CC, { k: 0.9 }), 38]], (f) => [
  ch('celine', 'celine', f, P_(LOBBY, CC), { expr: 'love', facing: -1, armR: ARM.reach, lock: true }), ch('paolo', 'paolo', f, P_(LOBBY, CP), { spk: 'paolo', expr: 'grin', facing: 1, armR: ARM.reach, lock: true }),
  heart('h5', f, at(22, 0.5), Bn(22) + 6, [LOBBY + 1.1, 2.55, 1.0], 0.26)]);
shot('shockD', cut(23), cut(24) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(23), cu(CD, 2.6, 1.78, -0.2), 34], [Bn(23) + 4, cu(CD, 2.1, 1.78, -0.2), 32]], (f) => [
  ch('dani', 'dani', f, P_(LOBBY, CD), { expr: f < at(23, 0.3) ? 'shock' : 'sad', facing: 1, armR: ARM.hold, propR: 'paper', lock: true }), heart('hb', f, at(23, 0.25), Bn(23), [LOBBY + CD[0] + 0.36, 2.2, CD[2]], 0.22, 'broken')],
  { dof: dofOn(5, [LOBBY + CD[0], 1.78, CD[2]]), kicks: [[A(23) + 2, 0.03]] });
const CD2 = [-0.6, 0, 1.0], CC2 = [0.45, 0, 1.0];
shot('assuming', cut(24), cut(25) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(24), two(CD2, CC2, { k: 1.1 }), 38], [at(24, 0.6), two(CD2, CC2, { k: 0.95 }), 38], [at(24, 0.6) + 1, cu(CC2, 2.5, 1.78, 0.25), 34], [cut(25), cu(CC2, 2.3, 1.78, 0.25), 34]], (f) => {
  const c = walker(f, cut(24) - 30, A(24) + 10, [2.4, 0, 1.2], CC2), d = walker(f, cut(24) - 40, cut(24) - 5, CD, CD2);
  return [ch('dani', 'dani', f, P_(LOBBY, d.p), { expr: 'sad', mode: d.mode, phase: d.phase, facing: 1, armR: ARM.hold, propR: 'paper', lock: true }),
    ch('celine', 'celine', f, P_(LOBBY, c.p), { spk: 'celine', expr: f < at(24, 0.5) ? 'smug' : 'laugh', mode: c.mode, phase: c.phase, facing: -1, armR: ARM.hip, armL: f > at(24, 0.5) ? ARM.cover : ARM.hip, lock: true })]; },
  { dof: (f) => (f > at(24, 0.6) ? { c: 5, pt: [LOBBY + CC2[0], 1.78, CC2[2]] } : { c: 0 }) });

// ===================== 6 · tears in the pantry (office, night) =====================
const NC = [4.2, 0, -0.55], NJ = [5.6, 0, 0.4];
shot('iyak', cut(25), cut(26) - 1, 'offN', OFF, 'night', NIGHT, [[cut(25), [[4.6, 2.4, 4.2], [4.6, 1.2, -0.8]], 42], [Bn(25) + 6, cu(NC, 2.6, SIT, 0.3), 34]], (f) => [
  ch('dani', 'dani', f, P_(OFF, NC), { mode: 'sit', expr: 'cry', facing: 1, headTilt: -6 }), tears('t3', f, P_(OFF, NC), 1.0)], { span: 10 });
const pantry = (f, o = {}) => { const j = walker(f, cut(26) - 25, A(26) + 6, [7.0, 0, 0.6], NJ);
  return [ch('dani', 'dani', f, P_(OFF, NC), { spk: 'dani', mode: 'sit', expr: o.d || 'cry', facing: 1, headTilt: o.dHead ?? -4, armR: o.dArm, propR: o.dProp, lock: !!o.dArm }),
    ch('jonas', 'jonas', f, P_(OFF, j.p), { spk: 'jonas', expr: o.j || 'sad', mode: j.mode, phase: j.phase, facing: -1, armR: o.jArm || ARM.reach, propR: o.jProp === undefined ? 'tissue' : o.jProp, armL: ARM.hold, propL: 'mug', lock: true })]; };
shot('jonasIn', cut(26), cut(27) - 1, 'offN', OFF, 'night', NIGHT, [[cut(26), two(NC, NJ, { hy: 1.35, k: 1.15 }), 38], [Bn(26) + 6, two(NC, NJ, { hy: 1.35 }), 38]], (f) => [...pantry(f, { j: 'sad' }), tears('t4', f, P_(OFF, NC), 1.0)]);
shot('tanga', cut(27), cut(28) - 1, 'offN', OFF, 'night', NIGHT, [[cut(27), cu(NC, 2.6, SIT, -0.2), 33], [Bn(27) + 6, cu(NC, 2.3, SIT, -0.2), 32]], (f) => [...pantry(f, { d: 'sad', dArm: ARM.hold, dProp: 'tissue', jProp: null, jArm: ARM.hang }), tears('t5', f, P_(OFF, NC), 1.0)],
  { dof: dofOn(5, [OFF + NC[0], SIT, NC[2]]) });
shot('nagmahal', cut(28), cut(29) - 1, 'offN', OFF, 'night', NIGHT, [[cut(28), cu(NJ, 2.6, 1.78, 0.3), 34], [at(28, 0.65), cu(NJ, 2.3, 1.78, 0.3), 34], [at(28, 0.65) + 1, two(NC, NJ, { hy: 1.35 }), 38], [cut(29), two(NC, NJ, { hy: 1.35, k: 0.9 }), 38]], (f) => [
  ...pantry(f, { d: f > at(28, 0.65) ? 'smile' : 'sad', j: 'smile', dArm: ARM.hold, dProp: 'tissue', jArm: f > at(28, 0.5) ? ARM.reach : ARM.palm, jProp: null })],
  { dof: (f) => (f < at(28, 0.65) + 1 ? { c: 5, pt: [OFF + NJ[0], 1.78, NJ[2]] } : { c: 0 }) });

// ===================== 7 · the stolen concept (meeting room) =====================
const MR = [2.3, 0, 0.9], MP = [-2.3, 0, -1.9], MD = [-1.0, 0, -0.45], MJ = [0.2, 0, -0.45], MS = [1.2, 0, -0.45];
const meet = (f, o = {}) => [ch('ramon', 'ramon', f, P_(MEET, MR), { spk: 'ramon', expr: o.r || 'stern', facing: -1, armR: o.rArm, lock: !!o.rArm }),
  ch('paolo', 'paolo', f, P_(MEET, MP), { spk: 'paolo', expr: o.p || 'proud', facing: 1, armR: o.pArm ?? ARM.point, propL: 'clicker', armL: ARM.hold, lock: true }),
  ch('dani', 'dani', f, P_(MEET, MD), { mode: 'sit', expr: o.d || 'neutral', facing: -1 }), ch('jonas', 'jonas', f, P_(MEET, MJ), { mode: 'sit', expr: o.j || 'neutral', facing: -1 }), ch('g6', guest(6), f, P_(MEET, MS), { mode: 'sit', expr: 'smile', facing: -1 })];
shot('meet', cut(29), cut(30) - 1, 'meet', MEET, 'lab', IN, [[cut(29), [[0.8, 2.5, 7.4], [0.8, 1.6, -0.4]], 48], [Bn(29) + 6, [[1.2, 2.2, 5.4], [1.4, 1.6, 0.2]], 42]], (f) => meet(f, { r: 'stern', rArm: ARM.point, p: 'smile', pArm: ARM.hip }));
shot('present', cut(30), cut(31) - 1, 'meet', MEET, 'lab', IN, [[cut(30), [[-0.7, 2.2, 6.6], [-0.7, 1.9, -1.6]], 44], [Bn(30) + 6, [[-0.7, 2.2, 6.1], [-0.7, 1.95, -1.6]], 44]], (f) => meet(f, { r: 'smile', p: 'proud', pArm: f < at(30, 0.6) ? ARM.point : ARM.chest, d: f > at(30, 0.4) ? 'shock' : 'curious' }), { kicks: [[at(30, 0.8), 0.02]] });
shot('ninakaw', cut(31), cut(32) - 1, 'meet', MEET, 'lab', IN, [[cut(31), cu(MD, 2.6, SIT, -0.2), 33], [Bn(31) + 6, cu(MD, 2.2, SIT, -0.2), 32]], (f) => [...meet(f, { d: f < at(31, 0.4) ? 'shock' : 'angry' }), icon('ex1', 'excl', f, A(31), at(31, 0.4), [MEET + MD[0] + 0.32, 1.75, MD[2]], 0.22)],
  { dof: dofOn(5, [MEET + MD[0], SIT, MD[2]]) });
const HD = [1.3, 0, 1.6], HP = [2.35, 0, 1.6];
const hall = (f, o = {}) => [ch('dani', 'dani', f, P_(OFF, HD), { spk: 'dani', expr: o.d || 'angry', facing: 1, armR: o.dArm, lock: !!o.dArm }), ch('paolo', 'paolo', f, P_(OFF, HP), { spk: 'paolo', expr: o.p || 'smug', facing: -1, armR: o.pArm, armL: o.pArmL, lock: !!o.pArm })];
shot('akin', cut(32), cut(33) - 1, 'off', OFF, 'lab', IN, [[cut(32), two(HD, HP, { k: 1.1 }), 38], [Bn(32) + 6, two(HD, HP, { k: 0.95 }), 38]], (f) => [...hall(f, { d: 'angry', dArm: ARM.point, p: 'smug', pArm: ARM.cross, pArmL: ARM.cross }), icon('an2', 'anger', f, A(32), Bn(32), [OFF + HD[0] - 0.35, 2.3, HD[2]], 0.2)], { kicks: [[A(32) + 3, 0.02]] });
shot('patunayan', cut(33), cut(34) - 1, 'off', OFF, 'lab', IN, [[cut(33), cu(HP, 2.5, 1.78, 0.25), 34], [Bn(33) + 6, cu(HP, 2.2, 1.78, 0.25), 33]], (f) => hall(f, { p: 'smug', pArm: ARM.shrug }), { dof: dofOn(5, [OFF + HP[0], 1.78, HP[2]]) });
shot('tiket', cut(34), cut(35) - 1, 'off', OFF, 'lab', IN, [[cut(34), cu(HP, 2.5, 1.78, 0.25), 34], [at(34, 0.75), cu(HP, 2.2, 1.78, 0.25), 33], [at(34, 0.75) + 1, cu(HD, 2.5, 1.78, -0.25), 34], [cut(35), cu(HD, 2.2, 1.78, -0.25), 33]], (f) => {
  const go = walker(f, Bn(34) - 10, Bn(34) + 40, HP, [6.5, 0, 2.0]);
  return [ch('dani', 'dani', f, P_(OFF, HD), { expr: f < at(34, 0.75) ? 'angry' : 'determined', facing: 1, armR: f > at(34, 0.8) ? ARM.fist : undefined, lock: f > at(34, 0.8) }),
    ch('paolo', 'paolo', f, P_(OFF, go.p), { spk: 'paolo', expr: 'sly', mode: go.mode, phase: go.phase, facing: go.mode === 'stroll' ? 1 : -1, armR: f < at(34, 0.6) ? ARM.point : ARM.hang, lock: f < at(34, 0.6) })]; },
  { dof: (f) => ({ c: 5, pt: f < at(34, 0.75) + 1 ? [OFF + HP[0], 1.78, HP[2]] : [OFF + HD[0], 1.78, HD[2]] }) });

// ===================== 8 · the plan (apartment, night, laptop) =====================
const plan = (f, o = {}) => [ch('dani', 'daniH', f, P_(HOME, SL), { spk: 'dani', mode: 'sit', expr: o.d || 'curious', facing: 1, armR: o.dArm, propR: o.dProp, lock: !!o.dArm }),
  ch('jonas', 'jonas', f, P_(HOME, SR), { spk: 'jonas', mode: 'sit', expr: o.j || 'smile', facing: -1, armR: o.jArm, propR: o.jProp, lock: !!o.jArm })];
shot('plan', cut(35), at(35, 0.55), 'home', HOME, 'night', NIGHT, [[cut(35), [[0, 2.6, 4.6], [0, 1.0, -1.0]], 42], [at(35, 0.55), SOFA2(), 38]], (f) => plan(f, { j: 'determined', jArm: ARM.point }), { span: 12 });
shot('plan2', at(35, 0.55) + 1, cut(36) - 1, 'home', HOME, 'night', NIGHT, [[at(35, 0.55) + 1, cu(SR, 2.6, SIT, 0.2), 33], [cut(36), cu(SR, 2.3, SIT, 0.2), 33]], (f) => plan(f, { j: 'determined', jArm: ARM.palm }), { dof: dofOn(5, [HOME + SR[0], SIT, SR[2]]) });
insert('files', cut(36), cut(37) - 1, 'home', HOME, 'night', NIGHT, [1.1, 2.8, -2.9], (S, f) => big(S, f, 'fh', cut(36), cut(37), [800, 800], 'f' + q(win(f, A(36) + 10, at(36, 0.5)), 0.1), (g) => drawFiles(g, win(f, A(36) + 10, at(36, 0.5))), 0.5));
shot('ebidensya', cut(37), cut(38) - 1, 'home', HOME, 'night', NIGHT, [[cut(37), cu(SR, 2.6, SIT, 0.2), 33], [at(37, 0.45), cu(SR, 2.3, SIT, 0.2), 33], [at(37, 0.45) + 1, [[0, 1.1, 0.9], [0, 0.95, -0.9]], 38], [cut(38), [[0, 1.1, 0.7], [0, 0.95, -0.9]], 38]], (f, S) => [
  ...(f < at(37, 0.45) + 1 ? plan(f, { j: 'grin', jArm: ARM.hold, jProp: 'sketch' }) : []), f > at(37, 0.45) ? big(S, f, 'sk3', at(37, 0.45) + 1, cut(38), [800, 800], 'g' + q(win(f, at(37, 0.5), at(37, 0.8)), 0.1), (g) => drawSketch(g, 1, win(f, at(37, 0.5), at(37, 0.8))), 0.5) : null],
  { dof: (f) => (f < at(37, 0.45) + 1 ? { c: 5, pt: [HOME + SR[0], SIT, SR[2]] } : { c: 0 }) });
shot('letra', cut(38), cut(39) - 1, 'home', HOME, 'night', NIGHT, [[cut(38), cu(SL, 2.6, SIT, -0.2), 33], [Bn(38) + 6, cu(SL, 2.2, SIT, -0.2), 32]], (f, S) => [...plan(f, { d: 'determined', dArm: ARM.chin }),
  f > at(38, 0.5) ? topCard(S, f, 'logo', at(38, 0.5), cut(39), [600, 600], 'lg' + q(win(f, at(38, 0.55), Bn(38)), 0.1), (g) => { const w = g.canvas.width; drawLogo(g, w / 2, w / 2, w * 0.42, win(f, at(38, 0.55), Bn(38))); }, 0.2) : null],
  { dof: dofOn(5, [HOME + SL[0], SIT, SL[2]]) });
shot('isasara', cut(39), cut(40) - 1, 'home', HOME, 'night', NIGHT, [[cut(39), SOFA2({ k: 1.0 }), 38], [Bn(39) + 10, SOFA2({ k: 0.9 }), 37]], (f, S) => [...plan(f, { j: 'smile', jArm: ARM.palm, d: f > at(39, 0.6) ? 'determined' : 'smile', dArm: f > at(39, 0.6) ? ARM.fist : undefined })], { kicks: [[at(39, 0.65), 0.02]] });

// ===================== 9 · the pitch (Velasco boardroom) =====================
const BC = [-1.6, 0, 0.05], BV = [-0.5, 0, 0.05], BR = [0.6, 0, 0.05], BD = [1.7, 0, 0.05], BP = [-2.6, 0, -1.6], BJ = [3.3, 0, -1.2];
const board = (f, o = {}) => { const up = o.dUp ? f > o.dUp : false, cUp = o.cUp ? f > o.cUp : false, cGo = o.cGo ? walker(f, o.cGo, o.cGo + 75, BC, [-7.5, 0, 0.6]) : null;
  return [ch('velasco', 'velasco', f, P_(BOARD, BV), { spk: 'velasco', mode: 'sit', expr: o.v || 'neutral', facing: o.vFace ?? -1, armR: o.vArm, propR: o.vProp, lock: !!o.vArm }),
    ch('ramon', 'ramon', f, P_(BOARD, BR), { spk: 'ramon', mode: o.rUp && f > o.rUp ? 'stand' : 'sit', expr: o.r || 'neutral', facing: o.rFace ?? -1, armR: o.rArm, lock: !!o.rArm }),
    ch('dani', 'daniB', f, P_(BOARD, BD), { spk: 'dani', mode: up ? 'stand' : 'sit', expr: o.d || 'neutral', facing: o.dFace ?? -1, armR: o.dArm, propR: o.dProp, lock: !!o.dArm }),
    cGo && f > o.cGo + 75 ? null : ch('celine', 'celineW', f, P_(BOARD, cGo ? cGo.p : BC), { spk: 'celine', mode: cGo && cGo.mode === 'stroll' ? 'stroll' : cUp ? 'stand' : 'sit', phase: cGo ? cGo.phase : 0, expr: o.c || 'smile', facing: cGo && cGo.mode === 'stroll' ? -1 : (o.cFace ?? 1), armR: o.cArm, lock: !!o.cArm }),
    o.noP ? null : ch('paolo', 'paolo', f, P_(BOARD, o.pPos || BP), { spk: 'paolo', expr: o.p || 'proud', facing: o.pFace ?? 1, armR: o.pArm, propR: o.pProp, armL: o.pArmL, lock: !!o.pArm, tilt: o.pTilt || 0 }),
    ch('jonas', 'jonas', f, P_(BOARD, BJ), { spk: 'jonas', expr: o.j || 'neutral', facing: -1, armR: o.jArm, lock: !!o.jArm })]; };
const BW = [[-0.2, 2.5, 8.6], [-0.2, 1.6, -0.6]];
shot('boardroom', cut(40), at(40, 0.45), 'board', BOARD, 'lab', IN, [[cut(40) - 30, [[-0.2, 3.2, 10.0], [-0.2, 1.8, -1.2]], 50], [at(40, 0.45), BW, 50]], (f, S) => [...board(f, { v: 'neutral', p: 'proud', pArm: ARM.point }),
  title(S, f, cut(40) + 2, A(40) + 60, 'ARAW NG PITCH', 'Velasco Group', '#ffffff')], { span: 16 });
shot('ano', at(40, 0.45) + 1, cut(41) - 1, 'board', BOARD, 'lab', IN, [[at(40, 0.45) + 1, cu(BV, 2.5, SIT, -0.2), 33], [cut(41), cu(BV, 2.2, SIT, -0.2), 32]], (f) => board(f, { v: 'curious', vArm: ARM.chin, vFace: -1 }), { dof: dofOn(5, [BOARD + BV[0], SIT, BV[2]]) });
shot('dream', cut(41), cut(42) - 1, 'board', BOARD, 'lab', IN, [[cut(41), cu(BP, 2.5, 1.78, 0.25), 34], [Bn(41) + 6, cu(BP, 2.2, 1.78, 0.25), 33]], (f) => [...board(f, { p: 'nervous', pArm: ARM.scratch }), icon('sw1', 'sweat', f, at(41, 0.2), cut(42), [BOARD + BP[0] + 0.36, 2.2, BP[2]], 0.2)],
  { dof: dofOn(5, [BOARD + BP[0], 1.78, BP[2]]) });
shot('daddy', cut(42), cut(43) - 1, 'board', BOARD, 'lab', IN, [[cut(42), cu(BC, 2.5, SIT, 0.2), 33], [Bn(42) + 4, cu(BC, 2.2, SIT, 0.2), 32]], (f) => board(f, { c: 'proud', cArm: ARM.present }), { dof: dofOn(5, [BOARD + BC[0], SIT, BC[2]]) });
const BDu = [1.7, 0, 0.05];
shot('danica', cut(43), cut(44) - 1, 'board', BOARD, 'lab', IN, [[cut(43), two(BR, BDu, { k: 1.25, hy: 1.5 }), 38], [at(43, 0.5), cu(BDu, 2.6, 1.78, -0.2), 34], [cut(44), cu(BDu, 2.3, 1.78, -0.2), 33]], (f) => [...board(f, { dUp: cut(43) + 8, d: f < at(43, 0.6) ? 'determined' : 'proud', dArm: f > at(43, 0.62) ? ARM.chest : undefined, r: 'shock', v: 'curious' }),
  f > at(43, 0.62) ? icon('sp1', 'sparkle', f, at(43, 0.62), cut(44), [BOARD + BDu[0] - 0.4, 2.35, BDu[2]], 0.26) : null], { kicks: [[at(43, 0.62), 0.03]], dof: (f) => (f > at(43, 0.5) ? { c: 5, pt: [BOARD + BDu[0], 1.78, BDu[2]] } : { c: 0 }) });
shot('inggit', cut(44), cut(45) - 1, 'board', BOARD, 'lab', IN, [[cut(44), cu(BP, 2.5, 1.78, 0.25), 34], [Bn(44) + 4, cu(BP, 2.2, 1.78, 0.25), 33]], (f) => [...board(f, { dUp: 1, p: 'angry', pArm: ARM.point }), icon('sw2', 'sweat', f, A(44), cut(45), [BOARD + BP[0] + 0.36, 2.2, BP[2]], 0.2)],
  { dof: dofOn(5, [BOARD + BP[0], 1.78, BP[2]]) });
insert('files2', cut(45), cut(46) - 1, 'board', BOARD, 'lab', IN, [0, 2.4, -2.8], (S, f) => big(S, f, 'fh2', cut(45), cut(46), [800, 800], 'f2' + q(win(f, A(45) + 10, at(45, 0.5)), 0.1), (g) => drawFiles(g, win(f, A(45) + 10, at(45, 0.5))), 0.55));
insert('sketch2', cut(46), cut(47) - 1, 'board', BOARD, 'lab', IN, [0, 2.4, -2.8], (S, f) => big(S, f, 'sk4', cut(46), cut(47), [800, 800], 'g2' + q(win(f, at(46, 0.5), Bn(46)), 0.1), (g) => drawSketch(g, 1, win(f, at(46, 0.5), Bn(46))), 0.55));
shot('siP', cut(47), cut(48) - 1, 'board', BOARD, 'lab', IN, [[cut(47), cu(BV, 2.5, SIT, -0.2), 33], [at(47, 0.6), cu(BV, 2.2, SIT, -0.2), 32], [at(47, 0.6) + 1, [[-1.0, 2.0, 5.2], [-1.2, 1.5, -0.6]], 42], [cut(48), [[-1.2, 2.0, 4.6], [-1.4, 1.55, -0.8]], 40]], (f) => board(f, { dUp: 1, v: f < at(47, 0.6) ? 'neutral' : 'stern', vArm: ARM.holdHi, vProp: 'sketch', vFace: f < at(47, 0.6) ? 0 : -1, p: 'shock' }),
  { dof: (f) => (f < at(47, 0.6) + 1 ? { c: 5, pt: [BOARD + BV[0], SIT, BV[2]] } : { c: 0 }), kicks: [[at(47, 0.7), 0.02]] });
shot('stammer', cut(48), cut(49) - 1, 'board', BOARD, 'lab', IN, [[cut(48), cu(BP, 2.5, 1.78, 0.25), 34], [Bn(48) + 4, cu(BP, 2.2, 1.78, 0.25), 33]], (f) => [...board(f, { dUp: 1, p: 'nervous', pArm: ARM.scratch, pTilt: Math.sin(f * 0.9) * 2 }), icon('sw3', 'sweat', f, A(48), cut(49), [BOARD + BP[0] + 0.36, 2.2, BP[2]], 0.22)],
  { dof: dofOn(5, [BOARD + BP[0], 1.78, BP[2]]) });

// ===================== 10 · karma =====================
const CU2 = [-1.6, 0, 0.05];
shot('celineUp', cut(49), cut(50) - 1, 'board', BOARD, 'lab', IN, [[cut(49), two(BP, CU2, { k: 1.15 }), 38], [Bn(49) + 4, two(BP, CU2, { k: 1.0 }), 38]], (f) => [...board(f, { dUp: 1, cUp: cut(49) + 6, c: 'angry', cArm: ARM.point, cFace: -1, p: 'shock', pFace: 1 }), icon('an3', 'anger', f, A(49), Bn(49), [BOARD + CU2[0] + 0.36, 2.3, CU2[2]], 0.22)],
  { kicks: [[A(49) + 2, 0.03]] });
shot('akoLang', cut(50), cut(51) - 1, 'board', BOARD, 'lab', IN, [[cut(50), cu(BDu, 2.5, 1.78, -0.2), 34], [Bn(50) + 4, cu(BDu, 2.2, 1.78, -0.2), 33]], (f) => board(f, { dUp: 1, cUp: 1, d: 'sad', dFace: -1 }), { dof: dofOn(5, [BOARD + BDu[0], 1.78, BDu[2]]) });
shot('done', cut(51), cut(52) - 1, 'board', BOARD, 'lab', IN, [[cut(51), cu(CU2, 2.5, 1.78, 0.2), 34], [at(51, 0.7), cu(CU2, 2.2, 1.78, 0.2), 33], [at(51, 0.7) + 1, [[-3.0, 2.2, 5.4], [-3.4, 1.5, -0.4]], 42], [cut(52), [[-3.6, 2.2, 5.4], [-4.2, 1.5, -0.4]], 42]], (f) => [
  ...board(f, { dUp: 1, cUp: 1, cGo: at(51, 0.72), c: f < at(51, 0.6) ? 'angry' : 'stern', cArm: f < at(51, 0.6) ? ARM.palm : ARM.hang, cFace: -1, p: 'cry', pFace: 1 }), icon('bh2', 'broken', f, at(51, 0.75), cut(52), [BOARD + BP[0] + 0.35, 2.25, BP[2]], 0.24)],
  { dof: (f) => (f < at(51, 0.7) + 1 ? { c: 5, pt: [BOARD + CU2[0], 1.78, CU2[2]] } : { c: 0 }), kicks: [[A(51) + 4, 0.03]] });
shot('tanggal', cut(52), cut(53) - 1, 'board', BOARD, 'lab', IN, [[cut(52), two(BP, [0.6, 0, 0.05], { k: 1.05 }), 38], [Bn(52) + 4, two(BP, [0.6, 0, 0.05], { k: 0.95 }), 38]], (f) => board(f, { dUp: 1, cGo: cut(51) - 200, rUp: cut(52) + 4, r: 'angry', rArm: ARM.point, rFace: -1, p: 'cry', pTilt: -4 }), { kicks: [[A(52) + 3, 0.02]] });
shot('pirma', cut(53), cut(54) - 1, 'board', BOARD, 'lab', IN, [[cut(53), two(BV, BDu, { k: 1.05, hy: 1.45 }), 38], [at(53, 0.6), two(BV, BDu, { k: 0.95, hy: 1.45 }), 38]], (f) => [...board(f, { dUp: 1, cGo: cut(51) - 200, rUp: 1, r: 'smile', noP: f > A(53), v: 'smile', vFace: 1, vArm: ARM.present, d: f < at(53, 0.6) ? 'shock' : 'proud' }),
  f > at(53, 0.65) ? icon('sp6', 'sparkle', f, at(53, 0.65), cut(54), [BOARD + BDu[0] - 0.4, 2.35, BDu[2]], 0.26) : null]);
shot('yes', cut(54), cut(55) - 1, 'board', BOARD, 'lab', IN, [[cut(54), cu(BJ, 2.5, 1.78, 0.2), 34], [Bn(54) + 10, cu(BJ, 2.2, 1.78, 0.2), 33]], (f) => board(f, { dUp: 1, cGo: cut(51) - 200, rUp: 1, noP: 1, j: 'laugh', jArm: ARM.fist }), { dof: dofOn(5, [BOARD + BJ[0], 1.78, BJ[2]]), kicks: [[A(54) + 4, 0.03]] });

// ===================== 11 · "Kilala ba kita?" (lobby) =====================
const KP = [-0.55, 0, 1.0], KD = [0.55, 0, 1.0];
const lob = (f, o = {}) => { const go = o.go ? walker(f, o.go, o.go + 90, KD, [6.0, 0, 1.4]) : null;
  return [ch('paolo', 'paolo', f, P_(LOBBY, KP), { spk: 'paolo', expr: o.p || 'sad', facing: 1, armR: o.pArm || ARM.hold, propR: o.pArm ? null : 'box', armL: o.pArm ? undefined : ARM.hold, lock: true, headTilt: o.pHead || 0 }),
    ch('dani', 'daniB', f, P_(LOBBY, go ? go.p : KD), { spk: 'dani', expr: o.d || 'neutral', mode: go ? go.mode : 'stand', phase: go ? go.phase : 0, facing: go && go.mode === 'stroll' ? 1 : -1, armR: o.dArm, lock: !!o.dArm })]; };
shot('balik', cut(55), cut(56) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(55), two(KP, KD, { k: 1.2 }), 38], [Bn(55) + 4, two(KP, KD, { k: 1.0 }), 38]], (f) => lob(f, { p: 'sad', d: 'neutral' }));
shot('paano', cut(56), cut(57) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(56), cu(KD, 2.5, 1.78, 0.2), 34], [Bn(56) + 4, cu(KD, 2.2, 1.78, 0.2), 33]], (f) => lob(f, { d: 'determined', dArm: ARM.palm }), { dof: dofOn(5, [LOBBY + KD[0], 1.78, KD[2]]) });
shot('nagkamali', cut(57), cut(58) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(57), cu(KP, 2.5, 1.78, -0.2), 34], [Bn(57) + 2, cu(KP, 2.2, 1.78, -0.2), 33]], (f) => [...lob(f, { p: 'cry', pArm: ARM.reach }), tears('t6', f, P_(LOBBY, KP))], { dof: dofOn(5, [LOBBY + KP[0], 1.78, KP[2]]) });
shot('kilala', cut(58), cut(59) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(58), cu(KD, 2.4, 1.78, 0.2), 33], [Bn(58) + 8, cu(KD, 1.9, 1.78, 0.2), 31]], (f) => lob(f, { d: f < at(58, 0.6) ? 'neutral' : 'sly', dArm: f > at(58, 0.6) ? ARM.palm : undefined }), { dof: dofOn(5, [LOBBY + KD[0], 1.78, KD[2]]), kicks: [[at(58, 0.75), 0.03]] });
shot('palayo', cut(59), cut(60) - 1, 'lobby', LOBBY, 'lab', IN, [[cut(59), two(KP, KD, { k: 1.1 }), 38], [Bn(59) + 10, [[0.2, 2.4, 6.6], [0.6, 1.5, 1.0]], 46]], (f) => [...lob(f, { go: cut(59) + 4, p: 'cry', d: 'proud' }), tears('t7', f, P_(LOBBY, KP))], { span: 14 });

// ===================== 12 · the win (office, EDSA) =====================
const WD = [2.0, 0, 1.6], WR = [3.15, 0, 1.6], WJ = [0.85, 0, 1.6];
shot('promote', cut(60), cut(61) - 1, 'off', OFF, 'lab', IN, [[cut(60), [[2.0, 2.4, 7.4], [2.0, 1.6, 0.6]], 42], [Bn(60) + 10, [[2.0, 2.2, 6.2], [2.0, 1.65, 0.8]], 40]], (f, S) => {
  const clap = Math.floor(f / 6) % 2 ? ARM.clap : ARM.present;
  return [ch('ramon', 'ramon', f, P_(OFF, WR), { spk: 'ramon', expr: 'proud', facing: -1, armR: f < at(60, 0.6) ? ARM.present : clap, lock: true }), ch('dani', 'daniB', f, P_(OFF, WD), { expr: f < at(60, 0.6) ? 'shock' : 'laugh', facing: 0, armR: f > at(60, 0.7) ? ARM.cheer : ARM.chest, lock: true }),
    ch('jonas', 'jonas', f, P_(OFF, WJ), { expr: 'laugh', facing: 1, armR: clap, lock: true }),
    ...[[0.25, 7], [1.42, 8], [2.58, 9], [3.75, 10]].map(([x, v]) => ch('g' + v, guest(v), f, P_(OFF, [x, 0, 0.2]), { expr: 'laugh', facing: x < 2 ? 1 : -1, armR: Math.floor((f + v) / 6) % 2 ? ARM.clap : ARM.present, lock: true })),
    f > at(60, 0.6) ? confetti(S, f, at(60, 0.6), cut(61)) : null]; }, { kicks: [[at(60, 0.6), 0.03]] });
const ED = [-0.45, 0, 1.0], EJ = [0.55, 0, 1.0];
shot('billboard', cut(61), cut(62) - 1, 'edsa', EDSA, 'day', DAY, [[cut(61), [[0, 1.4, 9.5], [0, 5.6, -8]], 50], [Bn(61) + 8, [[0, 1.3, 8.6], [0, 5.4, -8]], 50]], (f) => {
  const d = walker(f, cut(61), at(61, 0.5), [-3.5, 0, 1.6], ED);
  return [ch('dani', 'daniB', f, P_(EDSA, d.p), { expr: 'proud', mode: d.mode, phase: d.phase, facing: d.mode === 'stroll' ? 1 : 0, armR: f > at(61, 0.6) ? ARM.point : undefined, lock: f > at(61, 0.6) })]; }, { span: 20 });
shot('sulat', cut(62), cut(64) - 1, 'edsa', EDSA, 'day', DAY, [[cut(62), two(ED, EJ, { k: 1.15 }), 38], [A(63) - 2, two(ED, EJ, { k: 1.0 }), 38], [A(63) - 1, two(ED, EJ, { k: 1.0 }), 38], [cut(64), two(ED, EJ, { k: 0.92 }), 38]], (f) => {
  const j = walker(f, cut(62) - 30, A(62) + 10, [4.5, 0, 1.4], EJ);
  return [ch('dani', 'daniB', f, P_(EDSA, ED), { spk: 'dani', expr: f < A(63) ? 'smile' : 'laugh', facing: 1, armR: f > A(63) ? ARM.reach : undefined, lock: f > A(63) }),
    ch('jonas', 'jonas', f, P_(EDSA, j.p), { spk: 'jonas', expr: f < at(62, 0.5) ? 'grin' : 'laugh', mode: j.mode, phase: j.phase, facing: -1, armR: f > at(62, 0.5) && f < A(63) ? ARM.chest : undefined, lock: f > at(62, 0.5) && f < A(63) }),
    f > A(63) ? heart('h6', f, A(63), cut(64), [EDSA + 0.05, 2.55, 1.0], 0.22) : null]; });

// ===================== 13 · a new December (rooftop) =====================
const XD = [-0.5, 0, 0.9], XJ = [0.55, 0, 0.9];
shot('newDec', cut(64), cut(65) - 1, 'roof', ROOF, 'night', NIGHT, [[cut(64) - 20, [[0, 3.2, 9.0], [0, 1.7, -1]], 46], [A(64) + 40, two(XD, XJ, { k: 1.05 }), 38], [Bn(64) + 6, two(XD, XJ, { k: 0.9 }), 36]], (f, S) => [
  ch('dani', 'daniX', f, P_(ROOF, XD), { expr: f < at(64, 0.5) ? 'curious' : 'love', facing: 1, armR: f > at(64, 0.3) ? ARM.reach : undefined, propR: f > at(64, 0.3) ? 'gift' : null, lock: f > at(64, 0.3) }),
  ch('jonas', 'jonasX', f, P_(ROOF, XJ), { spk: 'jonas', expr: f < at(64, 0.5) ? 'nervous' : 'smile_closed', facing: -1, armR: f < at(64, 0.3) ? ARM.reach : ARM.scratch, propR: f < at(64, 0.3) ? 'gift' : null, lock: true }),
  title(S, f, cut(64) - 18, A(64) + 70, 'DISYEMBRE ULIT', 'makalipas ang isang taon', '#ffd8e4'), f > at(64, 0.85) ? heart('h7', f, at(64, 0.85), cut(65), [ROOF, 2.55, 0.9], 0.3) : null], { span: 18 });
shot('aral', cut(65), cut(66) - 1, 'roof', ROOF, 'night', NIGHT, [[cut(65), cu(XD, 2.6, 1.78, -0.2), 34], [Bn(65) + 8, cu(XD, 2.2, 1.78, -0.2), 33]], (f) => [
  ch('dani', 'daniX', f, P_(ROOF, XD), { expr: 'smile_closed', facing: 1, armR: ARM.hold, propR: 'gift', lock: true }), ch('jonas', 'jonasX', f, P_(ROOF, XJ), { expr: 'smile', facing: -1 })], { dof: dofOn(5, [ROOF + XD[0], 1.78, XD[2]]) });
shot('wakas', cut(66), TOTAL, 'roof', ROOF, 'night', NIGHT, [[cut(66), two(XD, XJ, { k: 0.95 }), 38], [Bn(66), [[0, 2.6, 7.0], [0, 2.0, -1]], 44], [TOTAL, [[0, 4.6, 11.0], [0, 2.6, -3]], 50]], (f, S) => [
  ch('dani', 'daniX', f, P_(ROOF, XD), { spk: 'dani', expr: 'smile', facing: 1, armR: f > Bn(66) ? ARM.hold : undefined, propR: f > Bn(66) ? 'gift' : null, lock: f > Bn(66) }), ch('jonas', 'jonasX', f, P_(ROOF, XJ), { expr: 'smile_closed', facing: -1 }),
  f > Bn(66) ? heart('h8', f, Bn(66), TOTAL, [ROOF, 2.6, 0.9], 0.3) : null,
  screenCard(S, f, 'wakas', Bn(66) + 8, TOTAL, { t: 0.3, dy: 0.3, sz: 0.22, res: [1000, 500], key: 'w', draw: (g) => drawTitle(g, 'WAKAS', 'Mahalin mo muna ang sarili mo.', '#ffd8e4') })], { span: 22 });

SHOTS.sort((a, b) => a.a - b.a);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[cut(4), 'whip'], [cut(9), 'iris'], [at(9, 0.55) + 1, 'zoom'], [cut(16), 'zoom'], [at(20, 0.1), 'punch'], [cut(21), 'whip'], [cut(25), 'zoom'], [cut(29), 'whip'], [cut(32), 'whip'], [cut(35), 'zoom'],
  [cut(40), 'zoom'], [at(43, 0.62), 'punch'], [cut(49), 'punch'], [cut(55), 'whip'], [at(58, 0.75), 'punch'], [cut(60), 'zoom'], [cut(61), 'whip'], [cut(64), 'iris']];
export const FLASHES = [[cut(9), 0], [at(53, 0.62), 5]];
export const worldAt = (f) => { const S = shotAt(f); return { night: S.set === 'offN', laptop: f >= cut(35) && f < cut(40), candle: f >= at(9, 0.55) && f < cut(16) }; };
export const actorsAt = (f) => { const S = shotAt(f); return S.act(f, S).filter(Boolean); };
export const lookAt = (f) => { let flash = 0; for (const [a, n] of FLASHES) if (n && f >= a && f < a + n) flash = Math.max(flash, 1 - (f - a) / n); return { flash }; };
