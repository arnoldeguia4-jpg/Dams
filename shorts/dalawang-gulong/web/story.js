// "Dalawang Gulong": shots, cameras, actors, fx. Line frames come from timing.js (written by assemble.py), 30 fps.
import { camFromKeys, ss, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, guest, drawIcon, drawTitle, drawTears, drawConfetti, drawRain, drawPost, drawMoney, drawCapital, drawLocked, drawCall, drawChecklist, drawCycle } from './castx.js';
import { LOT, WARE, HOUSE, YARD, KANTO, FARM, GAR } from './world.js';
import { LT, TOTAL as TT } from './timing.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const cut = (id) => A(id) - 5;
const mid = (id) => Math.round((A(id) + Bn(id)) / 2);
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t); // a moment inside line id (t 0..1)

// who moves their lips on which line (narration and inner thoughts are absent)
const SPK = { 1: 'dan', 3: 'dan', 9: 'dan', 13: 'dan', 16: 'dan', 21: 'dan', 25: 'dan', 29: 'dan', 32: 'dan', 37: 'dan', 40: 'dan', 44: 'dan', 46: 'dan', 50: 'dan', 54: 'dan', 56: 'dan', 60: 'dan', 61: 'dan', 63: 'dan',
  66: 'dan', 67: 'dan', 68: 'dan', 69: 'dan', 70: 'dan', 5: 'nanay', 8: 'nanay', 20: 'nanay', 30: 'nanay', 31: 'nanay', 39: 'nanay', 62: 'nanay',
  15: 'jomar', 17: 'jomar', 43: 'jomar', 45: 'jomar', 47: 'jomar', 58: 'jomar', 64: 'jomar', 2: 'rico', 27: 'rico', 53: 'rico', 55: 'rico', 57: 'rico',
  12: 'tonyo', 23: 'scam', 36: 'ben', 49: 'edgar', 65: 'suki' };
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
  const s = pop ? back(win(f, a, a + 9)) : 1; const { vh, vw } = view(S, f, t); return fx(id, onLine(S, f, t, vh * dy, vw * dx), vh * sz * Math.max(0.05, s), key + q(s, 0.1), draw, { res, order: 8, opacity }); };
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
const cu = (P, d = 2.2, hy = 1.78, side = 0) => [[P[0] + side, hy + 0.1, P[2] + d], [P[0], hy, P[2]]];
const md = (P, d = 3.6, hy = 1.5, side = 0) => [[P[0] + side, hy + 0.2, P[2] + d], [P[0], hy - 0.1, P[2]]];
const rel = (X, P) => [P[0] - X, P[1], P[2]];
/** a camera that fits two people standing at P1, P2 (relative), faces inside the vertical frame */
const two = (P1, P2, o = {}) => { const cx = (P1[0] + P2[0]) / 2, cz = Math.max(P1[2], P2[2]), hw = Math.abs(P1[0] - P2[0]) / 2 + (o.pad ?? 0.55), fov = o.fov || 38,
  d = Math.max(o.min || 2.8, hw / (Math.tan(fov * Math.PI / 360) * 0.5625)) * (o.k || 1), hy = o.hy || 1.5; return [[cx + (o.side || 0), hy + (o.up ?? 0.2), cz + d], [cx, hy, cz]]; };

export const SHOTS = [];
const add = (...a) => SHOTS.push(SH(...a));

// ===================== 1 · hook: the car lot at night =====================
const LD = [-0.1, 0, -2.4], LR = [1.0, 0, -2.4];          // Daniel, Rico standing in the lot (relative to LOT)
const SD = [-0.78, 0, -6.05], SR = [0.78, 0, -6.05];      // seated at the meeting table (chairs at x -0.9 / 0.9, z -6.1)
add('hook', 0, cut(2) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, 0, [0, 9.5, 16], [0, 1.6, -6], 50), RC(LOT, at(1, 0.55), [0.4, 2.4, 5.0], [0, 1.6, -3], 40), RC(LOT, Bn(1) + 6, [0.2, 1.95, 0.2], [0, 1.8, -2.4], 36)], {
  span: 22, act: (f, S) => [ch('dan', 'danB', f, LD, { spk: 'dan', expr: f < at(1, 0.75) ? 'proud' : 'smile', armR: ARM.present, armL: f < at(1, 0.4) ? ARM.present : ARM.hang }),
    title(S, f, 10, A(1) + 100, 'DALAWANG GULONG', 'isang kuwento ng negosyo'), icon('tw', 'sparkle', f, at(1, 0.85), Bn(1) + 6, [LOT - 0.55, 2.5, -2.4], 0.34)] });
add('rico', cut(2), cut(3) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(2), ...two(LD, LR, { side: 1.2, k: 1.15 }), 38), RC(LOT, Bn(2), ...two(LD, LR), 38)], {
  kicks: [[A(2) + 4, 0.03]], act: (f) => { const w = walker(f, cut(2) - 4, A(2) + 30, [4.6, 0, -1.6], LR);
    return [ch('dan', 'danB', f, LD, { expr: 'smile', facing: 1, armR: ARM.hip }), ch('rico', 'rico', f, w.p.map((v, i) => (i === 0 ? v + LOT : v)), { spk: 'rico', expr: 'shock', mode: w.mode, phase: w.phase, facing: -1, armR: f > A(2) + 30 ? ARM.point : ARM.hang, lock: f < A(2) + 30 }),
      icon('ex', 'excl', f, A(2) + 4, Bn(2), [LOT + LR[0] + 0.3, 2.5, LR[2]], 0.3)]; } });
add('invite', cut(3), at(3, 0.5), 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(3), ...two(LD, LR), 38), RC(LOT, at(3, 0.5), ...two(LD, LR, { k: 0.92 }), 38)], {
  act: (f) => [ch('dan', 'danB', f, LD, { spk: 'dan', expr: 'smile', facing: 1, armR: ARM.present, lock: true }), ch('rico', 'rico', f, [LOT + LR[0], 0, LR[2]], { expr: 'puzzled', facing: -1, armR: ARM.hip })] });
add('table', at(3, 0.5) + 1, cut(4) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, at(3, 0.5) + 1, ...two(SD, SR, { hy: 1.1, k: 1.1, up: 0.4 }), 38), RC(LOT, cut(4), ...two(SD, SR, { hy: 1.1, up: 0.3 }), 38)], {
  act: (f) => [ch('dan', 'danB', f, [LOT + SD[0], 0, SD[2]], { spk: 'dan', mode: 'sit', expr: 'smile', facing: 1 }), ch('rico', 'rico', f, [LOT + SR[0], 0, SR[2]], { mode: 'sit', expr: 'curious', facing: -1 })] });

// ===================== 2 · the warehouse; the night post =====================
add('ware', cut(4), cut(5) - 1, 'ware', 'lab', [WARE, 1, 0], IN, [RC(WARE, cut(4), [-2.6, 1.9, 4.6], [-0.6, 1.5, -0.4], 42), RC(WARE, at(4, 0.6), [0.2, 2.1, 4.0], [0.6, 1.75, -0.4], 40), RC(WARE, Bn(4), [0.8, 2.05, 3.4], [0.9, 1.85, -0.4], 40)], {
  act: (f, S) => { const w = walker(f, cut(4), at(4, 0.6), [-3.4, 0, -0.4], [0.9, 0, -0.4]);
    return [ch('dan', 'danWork', f, [WARE + w.p[0], 0, w.p[2]], { expr: f < at(4, 0.66) ? 'neutral' : 'sad', mode: w.mode, phase: w.phase, facing: w.facing, armR: f < at(4, 0.62) ? ARM.holdHi : ARM.hang, propR: f < at(4, 0.62) ? 'box' : null, armL: f < at(4, 0.62) ? ARM.holdHi : ARM.hang }),
      title(S, f, cut(4) + 4, at(4, 0.55), '5 TAON', 'ang nakalipas…', '#ffffff'),
      topCard(S, f, 'wal', at(4, 0.7), Bn(4) + 10, [800, 500], 'w', (g) => drawMoney(g, '₱3,500', 'natira sa sweldo', '#c0303a'), 0.22)]; } });
const HD = [1.45, 0, -0.95], HN = [2.4, 0, -0.45]; // Daniel on the kitchen chair (faces +x, toward the table), Nanay standing by him
const kitchen = (f, o = {}) => [ch('dan', o.danW || 'dan', f, [HOUSE + HD[0], 0, HD[2]], { spk: 'dan', mode: 'sit', expr: o.dan || 'neutral', facing: o.dFace ?? 1, armR: o.dArm, propR: o.dProp }),
  o.noNanay ? null : ch('nanay', 'nanay', f, [HOUSE + HN[0], 0, HN[2]], { spk: 'nanay', expr: o.nanay || 'smile', facing: -1, armR: o.nArm, armL: o.nArmL })];
add('tuyo', cut(5), cut(6) - 1, 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, cut(5), ...two(HD, HN, { hy: 1.35, k: 1.1 }), 38), RC(HOUSE, Bn(5) + 8, ...two(HD, HN, { hy: 1.35 }), 38)], {
  act: (f) => { const w = walker(f, cut(5) - 10, A(5) + 20, [4.6, 0, 0.2], HN);
    return [ch('dan', 'dan', f, [HOUSE + HD[0], 0, HD[2]], { mode: 'sit', expr: 'neutral', facing: 0, look: 0.6 }), ch('nanay', 'nanay', f, [HOUSE + w.p[0], 0, w.p[2]], { spk: 'nanay', expr: 'smile', mode: w.mode, phase: w.phase, facing: w.mode === 'stand' ? -1 : -1, armR: ARM.present, lock: f < A(5) + 20 })]; } });
add('scroll', cut(6), at(6, 0.4), 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, cut(6), ...cu(HD, 2.5, 1.22), 34), RC(HOUSE, at(6, 0.4), ...cu(HD, 2.2, 1.22), 32)], {
  dof: dofOn(5, [HOUSE + HD[0], 1.22, HD[2]]), act: (f) => [ch('dan', 'dan', f, [HOUSE + HD[0], 0, HD[2]], { mode: 'sit', expr: f < at(6, 0.25) ? 'neutral' : 'curious', armR: ARM.phone, propR: 'phone', lock: true })] });
add('post1', at(6, 0.4) + 1, cut(7) - 1, 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, at(6, 0.4) + 1, [0.4, 2.2, 1.2], [0.6, 2.2, -3], 40), RC(HOUSE, cut(7), [0.5, 2.2, 0.9], [0.6, 2.2, -3], 40)], {
  dof: dofOn(8, [HOUSE + 0.6, 2.2, -3]), act: (f, S) => [screenCard(S, f, 'post', at(6, 0.4) + 1, cut(7), { t: 0.3, sz: 0.82, key: 'p1', draw: (g) => drawPost(g, { kind: 'tire', price: '₱1,200', title: '2 gulong · maputik' }) })] });
add('think', cut(7), cut(8) - 1, 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, cut(7), ...cu(HD, 2.5, 1.22), 34), RC(HOUSE, cut(8), ...cu(HD, 2.2, 1.22), 32)], {
  dof: dofOn(5, [HOUSE + HD[0], 1.22, HD[2]]), act: (f) => [ch('dan', 'dan', f, [HOUSE + HD[0], 0, HD[2]], { mode: 'sit', expr: f < at(7, 0.5) ? 'curious' : 'sly', armR: ARM.chin, lock: true, headTilt: 4 }),
    icon('idea', 'idea', f, at(7, 0.3), Bn(7), [HOUSE + HD[0] + 0.05, 1.82, HD[2]], 0.3)] });
add('worry', cut(8), cut(9) - 1, 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, cut(8), ...two(HD, HN, { hy: 1.35 }), 38), RC(HOUSE, Bn(8), ...two(HD, HN, { hy: 1.35, k: 0.92 }), 38)], {
  act: (f) => [...kitchen(f, { dan: 'nervous', dArm: ARM.phone, dProp: 'phone', nanay: 'nervous', nArmL: ARM.hip }), icon('q1', 'q', f, A(8) + 10, Bn(8), [HOUSE + HN[0] + 0.3, 2.5, HN[2]], 0.28)] });
add('tiwala', cut(9), cut(10) - 1, 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, cut(9), ...cu(HD, 2.6, 1.22, -0.25), 34), RC(HOUSE, Bn(9) + 10, ...cu(HD, 2.3, 1.22, -0.2), 33)], {
  dof: dofOn(5, [HOUSE + HD[0], 1.22, HD[2]]), act: (f) => [...kitchen(f, { dan: 'determined', dArm: f > at(9, 0.55) ? ARM.fist : undefined })] });

// ===================== 3 · the first sale (yard, day) =====================
const YD = [-0.9, 0, 1.6], YT = [0.3, 0, 1.7], YS = [-0.08, 0, 0.45]; // Daniel by the tyres; Mang Tonyo
const shineAt = (f) => win(f, A(10) + 20, Bn(10) - 10);
add('scrub', cut(10), cut(11) - 1, 'yard', 'day', [YARD, 1, 0], DAY, [RC(YARD, cut(10), [-0.1, 1.9, 5.6], [-0.1, 1.1, 0.8], 40), RC(YARD, at(10, 0.6), [-0.1, 1.6, 4.4], [-0.08, 1.0, 0.8], 40), RC(YARD, Bn(10), [-0.05, 1.4, 3.6], [-0.05, 0.95, 0.8], 40)], {
  act: (f, S) => { const sc = Math.floor(f / 7) % 2; return [ch('dan', 'dan', f, [YARD + YS[0], 0, YS[2]], { expr: f < at(10, 0.85) ? 'determined' : 'proud', facing: 0, armR: sc ? ARM.scrub : ARM.reach, propR: 'brush', armL: ARM.hip, lock: true }),
    title(S, f, cut(10) + 3, A(10) + 70, 'SABADO', '', '#ffffff'), icon('sp1', 'sparkle', f, at(10, 0.8), cut(11), [YARD - 0.5, 0.75, 1.2], 0.3), icon('sp2', 'sparkle', f, at(10, 0.88), cut(11), [YARD + 0.4, 0.62, 1.15], 0.24)]; } });
add('post2', cut(11), cut(12) - 1, 'yard', 'day', [YARD, 1, 0], DAY, [RC(YARD, cut(11), [0, 2.0, 0.6], [0, 2.1, -3.2], 40), RC(YARD, cut(12), [0, 2.0, 0.3], [0, 2.1, -3.2], 40)], {
  dof: dofOn(8, [YARD, 2.1, -3.2]), act: (f, S) => [screenCard(S, f, 'post', cut(11), cut(12), { t: 0.3, sz: 0.82, key: 'p2' + Math.min(48, Math.floor(win(f, A(11), Bn(11) + 20) * 48)), draw: (g) => drawPost(g, { kind: 'shiny', price: '₱2,800', title: '2 gulong · parang bago!', likes: Math.min(48, Math.floor(win(f, A(11), Bn(11) + 20) * 48)) }) })] });
add('tonyo', cut(12), cut(14) - 1, 'yard', 'day', [YARD, 1, 0], DAY, [RC(YARD, cut(12), ...two(YD, YT, { k: 1.1 }), 38), RC(YARD, A(13) - 2, ...two(YD, YT), 38), RC(YARD, A(13) - 1, ...cu(YD, 2.6, 1.78, 0.3), 34), RC(YARD, cut(14), ...cu(YD, 2.4, 1.78, 0.3), 34)], {
  act: (f) => { const w = walker(f, cut(12) - 20, A(12) + 25, [5.0, 0, 1.6], YT), pay = f > at(12, 0.8);
    return [ch('dan', 'dan', f, [YARD + YD[0], 0, YD[2]], { spk: 'dan', expr: f < A(13) ? 'smile' : 'laugh', facing: 1, armR: pay ? ARM.reach : ARM.hip, propR: pay && f > A(13) ? 'cash' : null, lock: true }),
      ch('tonyo', 'tonyo', f, [YARD + w.p[0], 0, w.p[2]], { spk: 'tonyo', expr: 'grin', mode: w.mode, phase: w.phase, facing: -1, armR: pay && f < A(13) + 10 ? ARM.reach : undefined, propR: pay && f < A(13) + 10 ? 'cash' : null, lock: pay }),
      icon('mn', 'money', f, A(13), Bn(13) + 6, [YARD + YD[0] + 0.45, 2.45, YD[2]], 0.3)]; } });
add('tubo', cut(14), cut(15) - 1, 'yard', 'day', [YARD, 1, 0], DAY, [RC(YARD, cut(14), [-1.0, 1.9, 4.4], [-1.0, 2.05, 1.3], 40), RC(YARD, Bn(14) + 10, [-1.0, 1.9, 4.0], [-1.0, 2.05, 1.3], 40)], {
  act: (f, S) => [ch('dan', 'dan', f, [YARD - 1.0, 0, 1.3], { expr: f < at(14, 0.5) ? 'proud' : 'laugh', armR: ARM.cheer, propR: 'cash', armL: f > at(14, 0.5) ? ARM.cheer : ARM.hip, lock: true }),
    topCard(S, f, 'tubo', A(14) + 4, Bn(14) + 10, [800, 500], 't', (g) => drawMoney(g, '+₱1,600', 'TUBO!', '#2b8a4a'), 0.2)] });

// ===================== 4 · temptation (street corner, night) =====================
const KJ = [0.9, 0, 0.3], KD = [-0.5, 0, 0.5];
add('jomar1', cut(15), cut(16) - 1, 'kanto', 'night', [KANTO, 1, 0], NIGHT, [RC(KANTO, cut(15), [-0.6, 1.9, 6.2], [0.0, 1.4, 0.2], 40), RC(KANTO, Bn(15), [0.2, 1.8, 4.2], [0.2, 1.45, 0.3], 38)], {
  act: (f) => { const w = walker(f, cut(15) - 10, A(15) + 40, [-4.0, 0, 0.6], KD);
    return [ch('dan', 'dan', f, [KANTO + w.p[0], 0, w.p[2]], { expr: 'smile', mode: w.mode, phase: w.phase, facing: w.mode === 'stand' ? 1 : 1, armR: ARM.hang }),
      ch('jomar', 'jomar', f, [KANTO + KJ[0], 0, KJ[2]], { spk: 'jomar', expr: 'laugh', facing: -1, armL: ARM.hold, propL: 'bottle', armR: ARM.wave, lock: f < A(15) + 30 }), icon('mus', 'music', f, cut(15), A(15) + 30, [KANTO + 1.4, 2.4, 0.3], 0.26)]; } });
add('kj', cut(16), cut(18) - 1, 'kanto', 'night', [KANTO, 1, 0], NIGHT, [RC(KANTO, cut(16), ...cu(KD, 2.6, 1.78, -0.3), 34), RC(KANTO, A(17) - 2, ...cu(KD, 2.4, 1.78, -0.3), 34), RC(KANTO, A(17) - 1, ...cu(KJ, 2.6, 1.78, 0.3), 34), RC(KANTO, cut(18), ...cu(KJ, 2.4, 1.78, 0.3), 34)], {
  dof: (f) => ({ c: 5, pt: f < A(17) - 1 ? [KANTO + KD[0], 1.78, KD[2]] : [KANTO + KJ[0], 1.78, KJ[2]] }),
  act: (f) => [ch('dan', 'dan', f, [KANTO + KD[0], 0, KD[2]], { spk: 'dan', expr: f < A(17) ? 'laugh' : 'smile', facing: 1, armR: ARM.palm }),
    ch('jomar', 'jomar', f, [KANTO + KJ[0], 0, KJ[2]], { spk: 'jomar', expr: f < A(17) ? 'puzzled' : 'smug', facing: -1, armL: ARM.hold, propL: 'bottle', armR: f > at(17, 0.6) ? ARM.present : undefined, propR: f > at(17, 0.6) ? 'phone' : null, lock: f > at(17, 0.6) })] });
add('home', cut(18), cut(19) - 1, 'kanto', 'night', [KANTO, 1, 0], NIGHT, [RC(KANTO, cut(18), [1.0, 2.2, 6.5], [-0.6, 1.4, 0.6], 42), RC(KANTO, Bn(18) + 10, [-1.5, 2.6, 7.4], [-3.0, 1.3, 0.8], 44)], {
  act: (f) => { const w = walker(f, A(18) + 6, Bn(18) + 20, KD, [-5.0, 0, 1.0]);
    return [ch('dan', 'dan', f, [KANTO + w.p[0], 0, w.p[2]], { expr: 'determined', mode: w.mode, phase: w.phase, facing: w.facing, armR: ARM.hang }),
      ch('jomar', 'jomar', f, [KANTO + KJ[0], 0, KJ[2]], { expr: 'laugh', facing: 0, armL: ARM.holdHi, propL: 'bottle', armR: ARM.phone, propR: 'phone' })]; } });

// ===================== 5 · the room becomes a warehouse =====================
const RD = [-2.5, 0, -0.9], RN = [-1.4, 0, -0.5];
const stockAt = (f) => (f < A(19) ? 1 : 1 + Math.floor(win(f, A(19), Bn(19)) * 6.99));
add('stock', cut(19), cut(20) - 1, 'house', 'lab', [HOUSE, 1, 0], IN, [RC(HOUSE, cut(19), [-2.4, 2.4, 4.4], [-2.6, 1.3, -1.6], 44), RC(HOUSE, Bn(19), [-2.6, 2.0, 3.4], [-2.6, 1.4, -1.4], 42)], {
  act: (f) => { const n = stockAt(f), pop = A(19) + (n - 1) * (Bn(19) - A(19)) / 7; const L = [ch('dan', 'dan', f, [HOUSE + RD[0] + 0.3 * Math.sin(f * 0.02), 0, RD[2]], { expr: 'grin', armR: n % 2 ? ARM.holdHi : ARM.present, propR: ['phone', 'phoneBox', 'box', 'phone', 'box', 'phoneBox', 'box'][n - 1], lock: true })];
    if (f > A(19)) L.push(icon('sp', 'sparkle', f, pop, pop + 18, [HOUSE + [-4.0, -3.0, -1.6, -1.0, -2.4, -3.4, -2.6][n - 1], 1.4, -2.0], 0.3)); return L; } });
add('palengke', cut(20), cut(22) - 1, 'house', 'lab', [HOUSE, 1, 0], IN, [RC(HOUSE, cut(20), ...two(RD, RN, { k: 1.05 }), 38), RC(HOUSE, A(21) - 1, ...two(RD, RN), 38), RC(HOUSE, A(21), ...cu(RD, 2.7, 1.78, 0.2), 34), RC(HOUSE, cut(22), ...cu(RD, 2.5, 1.78, 0.2), 34)], {
  kicks: [[at(21, 0.6), 0.03]], act: (f) => { const w = walker(f, cut(20) - 15, A(20) + 15, [1.5, 0, -0.1], RN);
    return [ch('dan', 'dan', f, [HOUSE + RD[0], 0, RD[2]], { spk: 'dan', expr: f < A(21) ? 'grin' : 'laugh', facing: 1, armR: f > at(21, 0.55) ? ARM.cheer : undefined, armL: f > at(21, 0.55) ? ARM.cheer : ARM.hip, lock: f > at(21, 0.55) }),
      ch('nanay', 'nanay', f, [HOUSE + w.p[0], 0, w.p[2]], { spk: 'nanay', expr: 'laugh', mode: w.mode, phase: w.phase, facing: -1, armL: ARM.hip })]; } });
add('capital', cut(22), cut(23) - 1, 'house', 'lab', [HOUSE, 1, 0], IN, [RC(HOUSE, cut(22), [-2.5, 1.85, 4.2], [-2.5, 2.05, -0.9], 40), RC(HOUSE, Bn(22) + 10, [-2.5, 1.85, 3.9], [-2.5, 2.05, -0.9], 40)], {
  act: (f, S) => [ch('dan', 'dan', f, [HOUSE + RD[0], 0, RD[2]], { expr: 'proud', armR: ARM.hip, armL: ARM.hip }),
    topCard(S, f, 'cap', A(22) + 2, Bn(22) + 10, [800, 800], 'c' + q(win(f, A(22), Bn(22) - 10), 0.05), (g) => drawCapital(g, win(f, A(22), Bn(22) - 10)), 0.27)] });

// ===================== 6 · the fall (street corner, rain) =====================
const ZD = [-0.5, 0, 6.4], ZS = [0.55, 0, 6.5], ZR = [1.0, 0, 6.6];
const scamCarX = (f) => -1.2 - 12 * ss(win(f, at(24, 0.78), at(24, 0.78) + 60));
add('scam', cut(23), cut(24) - 1, 'kantoR', 'night', [KANTO, 1, 0], RAIN, [RC(KANTO, cut(23), ...two(ZD, ZS, { k: 1.1 }), 38), RC(KANTO, Bn(23), ...two(ZD, ZS), 38)], {
  act: (f, S) => [ch('dan', 'dan', f, [KANTO + ZD[0], 0, ZD[2]], { expr: 'curious', facing: 1, armR: ARM.hang }), ch('scam', 'scam', f, [KANTO + ZS[0], 0, ZS[2]], { spk: 'scam', expr: 'sly', facing: -1, armL: ARM.holdHi, propL: 'phoneBox', armR: ARM.present, propR: 'phoneBox', lock: true }), rain(S, f)] });
add('nasilaw', cut(24), cut(25) - 1, 'kantoR', 'night', [KANTO, 1, 0], RAIN, [RC(KANTO, cut(24), ...two(ZD, ZS, { k: 0.95 }), 38), RC(KANTO, Bn(24) + 10, ...two(ZD, [ZS[0] + 1.6, 0, ZS[2]], { up: 0.6 }), 40)], {
  act: (f, S) => { const sw = f > at(24, 0.4), gone = f > at(24, 0.7); const xs = gone ? ZS[0] - 4.4 * ss(win(f, at(24, 0.7), at(24, 0.7) + 50)) : ZS[0];
    return [ch('dan', 'dan', f, [KANTO + ZD[0], 0, ZD[2]], { expr: sw ? 'love' : 'curious', facing: 1, armR: sw ? ARM.holdHi : ARM.reach, propR: sw ? 'phoneBox' : 'cash', armL: sw ? ARM.holdHi : ARM.hang, propL: sw ? 'phoneBox' : null, lock: true }),
      f < at(24, 0.7) + 40 ? ch('scam', 'scam', f, [KANTO + xs, 0, ZS[2]], { expr: 'sly', mode: gone ? 'stroll' : 'stand', phase: stride(xs), facing: gone ? -1 : -1, armR: sw ? ARM.holdHi : ARM.present, propR: sw ? 'cash' : 'phoneBox', lock: true }) : null, rain(S, f)]; } });
add('locked', cut(25), at(25, 0.55), 'kantoR', 'night', [KANTO, 1, 0], RAIN, [RC(KANTO, cut(25), [-0.6, 2.0, 5.0], [-0.6, 2.2, 0.0], 40), RC(KANTO, at(25, 0.55), [-0.6, 2.0, 4.6], [-0.6, 2.2, 0.0], 40)], {
  dof: dofOn(8, [KANTO - 0.6, 2.2, 0.0]), kicks: [[at(25, 0.3), 0.04]], act: (f, S) => [screenCard(S, f, 'lock', cut(25), at(25, 0.55), { t: 0.3, sz: 0.82, key: 'l' + q(win(f, at(25, 0.25), at(25, 0.35)), 0.1), draw: (g) => drawLocked(g, win(f, at(25, 0.25), at(25, 0.35))) })] });
add('hello', at(25, 0.55) + 1, cut(26) - 1, 'kantoR', 'night', [KANTO, 1, 0], RAIN, [RC(KANTO, at(25, 0.55) + 1, ...cu(ZD, 2.7), 34), RC(KANTO, cut(26), ...cu(ZD, 2.4), 34)], {
  dof: dofOn(5, [KANTO + ZD[0], 1.78, ZD[2]]), act: (f, S) => [ch('dan', 'dan', f, [KANTO + ZD[0], 0, ZD[2]], { spk: 'dan', expr: 'shock', armR: ARM.ear, propR: 'phone', lock: true }), icon('sw', 'sweat', f, at(25, 0.6), cut(26), [KANTO + ZD[0] + 0.35, 2.25, ZD[2]], 0.22), rain(S, f)] });
add('alone', cut(26), cut(27) - 1, 'kantoR', 'night', [KANTO, 1, 0], RAIN, [RC(KANTO, cut(26), [-0.5, 2.4, 9.4], [-0.5, 1.4, 6.4], 40), RC(KANTO, Bn(26) + 8, [-0.5, 5.5, 11.5], [-0.5, 0.8, 6.4], 44)], {
  span: 16, act: (f, S) => [ch('dan', 'dan', f, [KANTO + ZD[0], 0, ZD[2]], { expr: 'cry', armR: ARM.hang, tilt: -4, headTilt: -6 }), tears('td', f, [KANTO + ZD[0], 0, ZD[2]]), rain(S, f)] });
add('ricoCar', cut(27), cut(29) - 1, 'kantoR', 'night', [KANTO, 1, 0], RAIN, [RC(KANTO, cut(27), ...two(ZD, ZR, { k: 1.15, up: 0.3 }), 38), RC(KANTO, A(28) - 1, ...two(ZD, ZR), 38), RC(KANTO, A(28), ...cu(ZR, 2.6, 1.78, 0.2), 34), RC(KANTO, cut(29), ...cu(ZR, 2.4, 1.78, 0.2), 34)], {
  dof: (f) => (f >= A(28) ? { c: 5, pt: [KANTO + ZR[0], 1.78, ZR[2]] } : { c: 0 }),
  act: (f, S) => [ch('dan', 'dan', f, [KANTO + ZD[0], 0, ZD[2]], { expr: 'sad', facing: 1, armR: ARM.hang }), ch('rico', 'rico', f, [KANTO + ZR[0], 0, ZR[2]], { spk: 'rico', expr: f < A(28) ? 'laugh' : 'smug', facing: -1, armL: ARM.hip }), rain(S, f)] });

// ===================== 7 · Nanay's lesson (house, night, rain outside) =====================
add('iyak', cut(29), cut(30) - 1, 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, cut(29), ...two(HD, HN, { hy: 1.35 }), 38), RC(HOUSE, Bn(29), ...two(HD, HN, { hy: 1.3, k: 0.9 }), 38)], {
  act: (f) => [...kitchen(f, { dan: 'cry', nanay: 'sad', nArm: ARM.reach, dFace: 1 }), tears('t2', f, [HOUSE + HD[0], 0, HD[2]], 1.12)] });
add('matrikula', cut(30), cut(32) - 1, 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, cut(30), ...cu(HN, 2.3, 1.78, 0.25), 34), RC(HOUSE, A(31) - 2, ...cu(HN, 2.0, 1.78, 0.25), 34), RC(HOUSE, A(31) - 1, ...two(HD, HN, { hy: 1.35 }), 38), RC(HOUSE, cut(32), ...two(HD, HN, { hy: 1.35, k: 0.92 }), 38)], {
  dof: (f) => (f < A(31) - 1 ? { c: 5, pt: [HOUSE + HN[0], 1.78, HN[2]] } : { c: 0 }), act: (f) => [...kitchen(f, { dan: 'sad', nanay: f < A(31) ? 'determined' : 'smile', nArm: f > A(31) ? ARM.reach : undefined })] });
add('tama', cut(32), cut(33) - 1, 'houseN', 'night', [HOUSE, 1, 0], NIGHT, [RC(HOUSE, cut(32), ...cu(HD, 2.5, 1.22, -0.15), 33), RC(HOUSE, Bn(32) + 12, ...cu(HD, 2.2, 1.22, -0.15), 32)], {
  dof: dofOn(5, [HOUSE + HD[0], 1.22, HD[2]]), act: (f) => [...kitchen(f, { dan: 'determined', dArm: ARM.fist, noNanay: 1 })] });
add('keypad', cut(33), cut(34) - 1, 'house', 'lab', [HOUSE, 1, 0], IN, [RC(HOUSE, cut(33), [-1.6, 1.85, 3.2], [-1.6, 1.6, -0.6], 38), RC(HOUSE, Bn(33), ...cu([-1.6, 0, -0.6], 1.9), 34)], {
  act: (f) => { const sold = f > at(33, 0.3); return [ch('dan', 'dan', f, [HOUSE - 1.6, 0, -0.6], { expr: f < at(33, 0.6) ? 'sad' : 'determined', armR: sold ? ARM.holdHi : ARM.present, propR: sold ? 'keypad' : 'phone', lock: true }), icon('mn2', 'money', f, at(33, 0.15), at(33, 0.32), [HOUSE - 1.0, 2.3, -0.6], 0.26)]; } });
add('rules', cut(34), cut(35) - 1, 'house', 'lab', [HOUSE, 1, 0], IN, [RC(HOUSE, cut(34), [-2.4, 2.0, 1.2], [-2.4, 2.0, -3], 40), RC(HOUSE, cut(35), [-2.4, 2.0, 0.8], [-2.4, 2.0, -3], 40)], {
  dof: dofOn(8, [HOUSE - 2.4, 2.0, -3]), act: (f, S) => [screenCard(S, f, 'rules', cut(34), cut(35), { t: 0.3, sz: 0.5, res: [800, 800], key: 'r' + q(win(f, A(34) + 20, Bn(34) - 30), 0.05), draw: (g) => drawChecklist(g, 'MGA PATAKARAN', ['Tingnan ang IMEI', 'Humingi ng resibo', 'Sobrang mura? Ingat!'], win(f, A(34) + 20, Bn(34) - 30), '#c0303a') })] });

// ===================== 8 · the first motor (farm; yard) =====================
const FD = [0.3, 0, -0.4], FB = [1.45, 0, -0.5];
add('farm', cut(35), cut(36) - 1, 'farm', 'day', [FARM, 1, 0], GOLD, [RC(FARM, cut(35), [-4.5, 3.6, 9.0], [0, 1.0, -2], 46), RC(FARM, Bn(35), ...two(FD, FB, { up: 0.5 }), 40)], {
  span: 22, act: (f, S) => { const w = walker(f, cut(35), at(35, 0.7), [-5.5, 0, 0.6], FD);
    return [ch('dan', 'dan', f, [FARM + w.p[0], 0, w.p[2]], { expr: f < at(35, 0.6) ? 'curious' : 'smile', mode: w.mode, phase: w.phase, facing: w.facing || 1, armR: ARM.hang }),
      ch('ben', 'ben', f, [FARM + FB[0], 0, FB[2]], { expr: 'smile', facing: -1, armR: ARM.hip }), title(S, f, cut(35) + 3, A(35) + 80, '8 BUWAN', 'makalipas…', '#ffffff')]; } });
add('ben', cut(36), cut(38) - 1, 'farm', 'day', [FARM, 1, 0], GOLD, [RC(FARM, cut(36), ...cu(FB, 2.8, 1.78, 0.3), 34), RC(FARM, A(37) - 2, ...cu(FB, 2.6, 1.78, 0.3), 34), RC(FARM, A(37) - 1, ...two(FD, FB, { k: 1.05 }), 38), RC(FARM, cut(38), ...two(FD, FB), 38)], {
  dof: (f) => (f < A(37) - 1 ? { c: 5, pt: [FARM + FB[0], 1.78, FB[2]] } : { c: 0 }),
  act: (f) => { const ok = f > at(37, 0.6); return [ch('dan', 'dan', f, [FARM + FD[0], 0, FD[2]], { spk: 'dan', expr: ok ? 'grin' : 'curious', facing: 1, armR: ok ? ARM.shake : ARM.holdHi, propR: ok ? null : 'paper', lock: true }),
    ch('ben', 'ben', f, [FARM + FB[0], 0, FB[2]], { spk: 'ben', expr: ok ? 'laugh' : 'smile', facing: -1, armR: ok ? ARM.shake : undefined, lock: ok }), icon('ok', 'sparkle', f, at(37, 0.6), cut(38), [FARM + 0.9, 2.5, -0.4], 0.3)]; } });
const YM = [-0.6, 0, 2.4];
const fixAt = (f) => (f < A(38) ? 0 : win(f, A(38) + 10, Bn(38) - 10));
add('ayos', cut(38), cut(39) - 1, 'yard', 'day', [YARD, 1, 0], DAY, [RC(YARD, cut(38), [-1.0, 1.8, 6.8], [-1.1, 1.1, 2.0], 40), RC(YARD, Bn(38) + 6, [-1.1, 1.6, 5.6], [-1.15, 1.05, 2.0], 40)], {
  act: (f) => { const k = Math.floor(f / 8) % 2; return [ch('dan', 'dan', f, [YARD + YM[0], 0, YM[2]], { expr: 'determined', facing: -1, armR: k ? ARM.scrub : ARM.reach, propR: f < at(38, 0.5) ? 'wrench' : 'rag', lock: true }),
    icon('sp3', 'sparkle', f, at(38, 0.85), cut(39), [YARD - 1.6, 1.3, 1.9], 0.3)]; } });
const YN = [0.55, 0, 2.6];
add('nanayMotor', cut(39), cut(41) - 1, 'yard', 'day', [YARD, 1, 0], DAY, [RC(YARD, cut(39), ...two(YM, YN, { k: 1.1 }), 38), RC(YARD, A(40) - 2, ...two(YM, YN), 38), RC(YARD, A(40) - 1, ...cu(YM, 2.7, 1.78, -0.2), 34), RC(YARD, cut(41), ...cu(YM, 2.5, 1.78, -0.2), 34)], {
  dof: (f) => (f >= A(40) - 1 ? { c: 5, pt: [YARD + YM[0], 1.78, YM[2]] } : { c: 0 }),
  act: (f) => { const w = walker(f, cut(39) - 15, A(39) + 20, [4.0, 0, 2.8], YN);
    return [ch('dan', 'dan', f, [YARD + YM[0], 0, YM[2]], { spk: 'dan', expr: f < A(40) ? 'smile' : 'laugh', facing: 1, armR: ARM.hip, propR: null }),
      ch('nanay', 'nanay', f, [YARD + w.p[0], 0, w.p[2]], { spk: 'nanay', expr: f < A(40) ? 'laugh' : 'puzzled', mode: w.mode, phase: w.phase, facing: -1, armL: ARM.hip })]; } });
const motorsAt = (f) => (f < at(41, 0.45) ? 1 : f < at(41, 0.62) ? 1 : f < at(41, 0.8) ? 2 : 5);
add('motors', cut(41), cut(42) - 1, 'yard', 'day', [YARD, 1, 0], DAY, [RC(YARD, cut(41), [0.6, 2.4, 8.0], [0.8, 0.8, 1.4], 44), RC(YARD, Bn(41) + 8, [1.0, 3.2, 9.6], [1.0, 0.8, 1.0], 48)], {
  act: (f, S) => [ch('dan', 'dan', f, [YARD + 1.4, 0, 2.9], { expr: 'proud', armR: motorsAt(f) >= 5 ? ARM.cheer : ARM.hip, armL: ARM.hip, lock: true }),
    topCard(S, f, 'm32', A(41), at(41, 0.42), [800, 500], 'm', (g) => drawMoney(g, '₱32,000', 'naibenta!', '#2b8a4a'), 0.18),
    icon('m1', 'sparkle', f, at(41, 0.62), at(41, 0.62) + 15, [YARD + 3.0, 1.2, 0.6], 0.3), icon('m2', 'sparkle', f, at(41, 0.8), at(41, 0.8) + 15, [YARD + 5.0, 1.2, 0.6], 0.36)] });

// ===================== 9 · D-TRADE and Jomar =====================
const GD = [0.5, 0, 1.6], GJ = [1.6, 0, 1.75];
add('dtrade', cut(42), cut(43) - 1, 'gar', 'lab', [GAR, 1, 0], IN, [RC(GAR, cut(42), [0, 2.2, 6.4], [0, 2.4, -2.9], 40), RC(GAR, at(42, 0.55), [0, 2.4, 7.0], [0, 2.6, -2.9], 40), RC(GAR, Bn(42) + 10, [0.4, 1.95, 5.0], [0.4, 1.95, -1.0], 40)], {
  kicks: [[at(42, 0.85), 0.03]], act: (f) => [ch('dan', 'dan', f, [GAR + GD[0], 0, GD[2]], { expr: 'proud', armR: f > at(42, 0.8) ? ARM.present : ARM.hip, armL: ARM.hip, lock: true }), icon('sp4', 'sparkle', f, at(42, 0.85), cut(43), [GAR - 1.7, 3.9, -2.8], 0.34)] });
add('utang', cut(43), cut(45) - 1, 'gar', 'lab', [GAR, 1, 0], IN, [RC(GAR, cut(43), ...two(GD, GJ, { k: 1.1 }), 38), RC(GAR, A(44) - 2, ...two(GD, GJ), 38), RC(GAR, A(44) - 1, ...cu(GD, 2.6, 1.78, -0.2), 34), RC(GAR, cut(45), ...cu(GD, 2.3, 1.78, -0.2), 34)], {
  dof: (f) => (f >= A(44) - 1 ? { c: 5, pt: [GAR + GD[0], 1.78, GD[2]] } : { c: 0 }), kicks: [[A(44) + 3, 0.02]],
  act: (f) => { const w = walker(f, cut(43) - 25, A(43) + 10, [5.5, 0, 2.2], GJ);
    return [ch('dan', 'dan', f, [GAR + GD[0], 0, GD[2]], { spk: 'dan', expr: f < A(44) ? 'curious' : 'stern', facing: 1, armR: ARM.cross, armL: ARM.cross, lock: true }),
      ch('jomar', 'jomarS', f, [GAR + w.p[0], 0, w.p[2]], { spk: 'jomar', expr: 'nervous', mode: w.mode, phase: w.phase, facing: -1, armR: ARM.scratch, lock: true, tilt: -3 })]; } });
add('trabaho', cut(45), cut(48) - 1, 'gar', 'lab', [GAR, 1, 0], IN, [RC(GAR, cut(45), ...cu(GJ, 2.7, 1.78, 0.2), 34), RC(GAR, A(46) - 2, ...cu(GJ, 2.5, 1.78, 0.2), 34), RC(GAR, A(46) - 1, ...two(GD, GJ, { k: 1.05 }), 38), RC(GAR, A(47) - 2, ...two(GD, GJ, { k: 0.95 }), 38),
  RC(GAR, A(47) - 1, ...cu(GJ, 2.7, 1.78, 0.2), 34), RC(GAR, cut(48), ...cu(GJ, 2.5, 1.78, 0.2), 34)], {
  dof: (f) => (f < A(46) - 1 || f >= A(47) - 1 ? { c: 5, pt: [GAR + GJ[0], 1.78, GJ[2]] } : { c: 0 }),
  act: (f) => [ch('dan', 'dan', f, [GAR + GD[0], 0, GD[2]], { spk: 'dan', expr: f < A(46) ? 'neutral' : 'smile', facing: 1, armR: f > at(46, 0.5) ? ARM.reach : undefined }),
    ch('jomar', 'jomarS', f, [GAR + GJ[0], 0, GJ[2]], { spk: 'jomar', expr: f < A(46) ? 'sad' : f < A(47) ? 'shock' : 'cry', facing: -1, armR: f > A(47) ? ARM.cheer : ARM.hang, lock: f < A(47), headTilt: f < A(46) ? -6 : 0 }),
    f > A(47) ? tears('tj', f, [GAR + GJ[0], 0, GJ[2]]) : null] });

// ===================== 10 · the first car =====================
const CD = [0.9, 0, 2.9], CE = [-0.25, 0, 3.0];
const carShineAt = (f) => (f < A(51) ? 0 : win(f, at(51, 0.3), at(51, 0.75)));
add('car', cut(48), cut(50) - 1, 'gar', 'lab', [GAR, 1, 0], IN, [RC(GAR, cut(48), [0.6, 2.6, 7.4], [-0.6, 0.9, 0.2], 42), RC(GAR, A(49) - 2, ...two(CE, CD, { up: 0.4 }), 38), RC(GAR, A(49) - 1, ...cu(CE, 2.7, 1.78, -0.2), 34), RC(GAR, cut(50), ...cu(CE, 2.5, 1.78, -0.2), 34)], {
  dof: (f) => (f >= A(49) - 1 ? { c: 5, pt: [GAR + CE[0], 1.78, CE[2]] } : { c: 0 }),
  act: (f, S) => [ch('dan', 'dan', f, [GAR + CD[0], 0, CD[2]], { expr: 'curious', facing: -1, armR: ARM.hip }), ch('edgar', 'edgar', f, [GAR + CE[0], 0, CE[2]], { spk: 'edgar', expr: 'neutral', facing: 1, armL: ARM.hold, propL: 'paper' }),
    title(S, f, cut(48) + 3, A(48) + 80, '2 TAON PA', 'ang lumipas…', '#ffffff')] });
add('lto', cut(50), at(50, 0.5), 'gar', 'lab', [GAR, 1, 0], IN, [RC(GAR, cut(50), ...two(CE, CD, { k: 1.05 }), 38), RC(GAR, at(50, 0.5), ...two(CE, CD), 38)], {
  act: (f) => [ch('dan', 'dan', f, [GAR + CD[0], 0, CD[2]], { spk: 'dan', expr: 'determined', facing: -1 }), ch('edgar', 'edgar', f, [GAR + CE[0], 0, CE[2]], { expr: 'smile', facing: 1, armL: ARM.hold, propL: 'paper' })] });
add('lto2', at(50, 0.5) + 1, cut(51) - 1, 'gar', 'lab', [GAR, 1, 0], IN, [RC(GAR, at(50, 0.5) + 1, [-3.9, 1.9, 0.6], [-3.9, 1.9, -3.0], 40), RC(GAR, cut(51), [-3.9, 1.9, 0.3], [-3.9, 1.9, -3.0], 40)], {
  dof: dofOn(8, [GAR - 3.9, 1.9, -3.0]), act: (f, S) => [screenCard(S, f, 'chk', at(50, 0.5) + 1, cut(51), { t: 0.3, sz: 0.5, res: [800, 800], key: 'k' + q(win(f, at(50, 0.5), Bn(50)), 0.05), draw: (g) => drawChecklist(g, 'PAPELES', ['LTO', 'Mekaniko', 'Malinis ang papeles'], win(f, at(50, 0.5), Bn(50))) })] });
add('polish', cut(51), cut(52) - 1, 'gar', 'lab', [GAR, 1, 0], IN, [RC(GAR, cut(51), ...two([-2.3, 0, 1.9], [-0.5, 0, 2.75], { up: 0.5, k: 1.05 }), 38), RC(GAR, Bn(51), ...two([-2.3, 0, 1.9], [-0.5, 0, 2.75], { up: 0.3 }), 38)], {
  act: (f, S) => { const k = Math.floor(f / 7) % 2; return [ch('jomar', 'jomarU', f, [GAR - 0.5, 0, 2.75], { expr: 'grin', facing: 1, armR: k ? ARM.scrub : ARM.reach, propR: 'wrench', lock: true }),
    ch('dan', 'dan', f, [GAR - 2.3, 0, 1.9], { expr: f < at(51, 0.75) ? 'determined' : 'proud', facing: 1, armR: k ? ARM.reach : ARM.scrub, propR: 'rag', lock: true }),
    icon('sp5', 'sparkle', f, at(51, 0.7), cut(52), [GAR - 1.2, 1.7, 1.2], 0.36),
    topCard(S, f, 'sold', at(51, 0.8), cut(52), [600, 1000], 's', (g) => drawPost(g, { kind: 'phones', price: 'SOLD', title: 'Kotse · 1 linggo lang', sold: 1 }), 0.26)]; } });

// ===================== 11 · back to the present (lot) =====================
const tableAct = (f, o = {}) => [ch('dan', 'danB', f, [LOT + SD[0], 0, SD[2]], { spk: 'dan', mode: 'sit', expr: o.dan || 'neutral', facing: 1, armR: o.dArm, lock: !!o.dArm }), ch('rico', 'rico', f, [LOT + SR[0], 0, SR[2]], { spk: 'rico', mode: 'sit', expr: o.rico || 'neutral', facing: -1, armR: o.rArm, lock: !!o.rArm, headTilt: o.rHead || 0 })];
const TCU = (P, d = 2.3) => cu(P, d + 0.5, 1.22);
add('now', cut(52), cut(53) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(52), [0, 4.0, 4.0], [0, 1.0, -6.1], 42), RC(LOT, Bn(52) + 10, [0, 1.7, -2.6], [0, 1.15, -6.1], 38)], { span: 16, act: (f) => tableAct(f, { dan: 'smile', rico: 'curious' }) });
add('utangRico', cut(53), cut(54) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(53), ...TCU(SR, 2.0), 33), RC(LOT, Bn(53), ...TCU(SR, 1.7), 33)], { dof: dofOn(5, [LOT + SR[0], 1.22, SR[2]]), act: (f) => tableAct(f, { rico: 'sad', rHead: -5 }) });
add('aral1', cut(54), cut(55) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(54), ...TCU(SD, 2.0), 33), RC(LOT, Bn(54), ...TCU(SD, 1.7), 33)], { dof: dofOn(5, [LOT + SD[0], 1.22, SD[2]]), act: (f) => tableAct(f, { dan: 'smile', rico: 'sad' }) });
add('tawa', cut(55), cut(56) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(55), ...TCU(SR, 1.9), 33), RC(LOT, Bn(55) + 8, ...TCU(SR, 1.7), 33)], { dof: dofOn(5, [LOT + SR[0], 1.22, SR[2]]), act: (f) => tableAct(f, { rico: 'nervous', rHead: -4 }) });
add('tamang', cut(56), cut(57) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(56), ...two(SD, SR, { hy: 1.1, up: 0.3, k: 0.95 }), 38), RC(LOT, Bn(56), ...two(SD, SR, { hy: 1.1, up: 0.3, k: 1.05 }), 38)], { act: (f) => tableAct(f, { dan: 'smile', rico: f > at(56, 0.5) ? 'shock' : 'sad', dArm: f > at(56, 0.75) ? ARM.reach : undefined }) });
add('salamat', cut(57), cut(58) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(57), ...two(SD, SR, { hy: 1.1, up: 0.3 }), 38), RC(LOT, Bn(57) + 8, ...two(SD, SR, { hy: 1.1, up: 0.3, k: 0.9 }), 38)], {
  act: (f) => [...tableAct(f, { dan: 'smile', rico: 'cry', dArm: ARM.reach, rArm: ARM.reach }), tears('tr', f, [LOT + SR[0], 0, SR[2]], 1.12)] });
add('jomarU', cut(58), cut(59) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(58), ...two([-1.9, 0, -5.4], SR, { hy: 1.3, k: 1.1 }), 38), RC(LOT, Bn(58) + 10, ...two([-1.9, 0, -5.4], SR, { hy: 1.3 }), 38)], {
  act: (f) => { const w = walker(f, cut(58) - 25, A(58) + 15, [-4.6, 0, -4.4], [-1.9, 0, -5.4]);
    return [...tableAct(f, { dan: f > at(58, 0.7) ? 'shock' : 'smile', rico: 'smile' }), ch('jomar', 'jomarU', f, [LOT + w.p[0], 0, w.p[2]], { spk: 'jomar', expr: 'grin', mode: w.mode, phase: w.phase, facing: 1, armR: f > at(58, 0.6) ? ARM.point : undefined, lock: f > at(58, 0.6) })]; } });

// ===================== 12 · the reward =====================
const PD = [2.6, 0, 1.9], PN = [3.6, 0, 2.1], PJ = [1.5, 0, 2.2];
add('limangTaon', cut(59), cut(60) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(59), [-0.6, 1.9, 2.6], [0.4, 1.5, -2.0], 40), RC(LOT, Bn(59), [3.0, 2.2, 6.8], [3.2, 1.3, 0.4], 42)], {
  span: 18, act: (f) => { const w = walker(f, A(59) + 10, Bn(59) - 10, [-0.6, 0, -2.6], PD); return [ch('dan', 'danB', f, [LOT + w.p[0], 0, w.p[2]], { expr: 'sad', mode: w.mode, phase: w.phase, facing: w.facing, armR: ARM.hang })]; } });
add('hindiBenta', cut(60), cut(61) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(60), ...cu(PD, 2.7, 1.78, -0.4), 34), RC(LOT, Bn(60) + 8, ...cu(PD, 2.5, 1.78, -0.4), 34)], {
  dof: dofOn(5, [LOT + PD[0], 1.78, PD[2]]), act: (f) => [ch('dan', 'danB', f, [LOT + PD[0], 0, PD[2]], { spk: 'dan', expr: 'smile', facing: 1, armR: ARM.hold, propR: 'key', lock: true })] });
const nanayIn = (f) => walker(f, cut(61) - 30, A(61) + 10, [6.5, 0, 3.0], PN);
add('susi', cut(61), cut(62) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(61), ...two(PD, PN, { k: 1.1 }), 38), RC(LOT, Bn(61) + 6, ...two(PD, PN), 38)], {
  act: (f) => { const w = nanayIn(f), give = f > at(61, 0.3);
    return [ch('dan', 'danB', f, [LOT + PD[0], 0, PD[2]], { spk: 'dan', expr: 'smile', facing: 1, armR: give ? ARM.present : ARM.hold, propR: 'key', lock: true }), ch('nanay', 'nanayB', f, [LOT + w.p[0], 0, w.p[2]], { expr: give ? 'shock' : 'curious', mode: w.mode, phase: w.phase, facing: -1, armR: ARM.cover, lock: true })]; } });
add('nanayCry', cut(62), cut(64) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(62), ...cu(PN, 2.7, 1.78, 0.3), 34), RC(LOT, A(63) - 2, ...cu(PN, 2.5, 1.78, 0.3), 34), RC(LOT, A(63) - 1, ...two(PD, PN), 38), RC(LOT, cut(64), ...two(PD, PN, { k: 0.92 }), 38)], {
  dof: (f) => (f < A(63) - 1 ? { c: 5, pt: [LOT + PN[0], 1.78, PN[2]] } : { c: 0 }),
  act: (f) => [ch('dan', 'danB', f, [LOT + PD[0], 0, PD[2]], { spk: 'dan', expr: 'laugh', facing: 1, armR: f > A(63) ? ARM.reach : ARM.hang }), ch('nanay', 'nanayB', f, [LOT + PN[0], 0, PN[2]], { spk: 'nanay', expr: 'cry', facing: -1, armR: ARM.holdHi, propR: 'key', lock: true }),
    tears('tn', f, [LOT + PN[0], 0, PN[2]]), f > A(63) ? tears('td2', f, [LOT + PD[0], 0, PD[2]]) : null, icon('hrt', 'heart', f, A(63) + 10, cut(64), [LOT + 3.1, 2.55, 2.1], 0.32)] });
const SUKI = [[-1.0, 0, 3.4], [0.0, 0, 4.4], [5.0, 0, 3.6], [5.9, 0, 2.8], [-0.2, 0, 2.6], [6.4, 0, 4.0]];
const crowd = (f, expr = 'laugh', cheer = true) => SUKI.map((p, i) => ch('s' + i, guest(i), f, [LOT + p[0], 0, p[2]], { expr: i === 1 && talking('suki', f) && flap(f) ? expr + '_t' : expr, facing: p[0] < 3 ? 1 : -1, armR: cheer && (f + i * 9) % 40 < 26 ? ARM.cheer : ARM.wave, armL: cheer ? ARM.cheer : ARM.hang }));
add('wooo', cut(64), cut(66) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(64), [2.4, 2.4, 10.5], [2.8, 1.4, 2.0], 44), RC(LOT, Bn(65) + 10, [2.6, 3.6, 12.5], [2.8, 1.3, 1.6], 48)], {
  span: 18, act: (f, S) => [ch('dan', 'danB', f, [LOT + PD[0], 0, PD[2]], { expr: 'laugh', facing: 0, armR: ARM.cheer, armL: ARM.hang }), ch('nanay', 'nanayB', f, [LOT + PN[0], 0, PN[2]], { expr: 'laugh', facing: 0, armR: ARM.holdHi, propR: 'key', lock: true }),
    ch('jomar', 'jomarU', f, [LOT + PJ[0], 0, PJ[2]], { spk: 'jomar', expr: 'laugh', armR: ARM.cheer, armL: ARM.cheer, lock: true }), ...(f > A(65) - 15 ? crowd(f) : []), confetti(S, f, A(64), cut(66))] });

// ===================== 13 · the lesson =====================
const ED = [0, 0, -3.4];
add('aral', cut(66), cut(67) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(66), [0, 1.2, 3.4], [0, 2.6, -8.0], 44), RC(LOT, Bn(66), [0, 1.6, 1.2], [0, 2.2, -6.0], 42)], {
  act: (f) => [ch('dan', 'danB', f, [LOT + ED[0], 0, ED[2]], { spk: 'dan', expr: 'determined', armL: ARM.hip })] });
const cycStep = (f) => (f < at(67, 0.06) ? 0 : f < at(67, 0.25) ? 1 : f < at(67, 0.45) ? 2 : f < at(67, 0.7) ? 3 : 4);
add('cycle', cut(67), cut(68) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(67), [0, 3.4, -1.0], [0, 3.6, -8.0], 40), RC(LOT, cut(68), [0, 3.4, -1.5], [0, 3.6, -8.0], 40)], {
  dof: dofOn(8, [LOT, 3.6, -8]), act: (f, S) => [screenCard(S, f, 'cyc', cut(67), cut(68), { t: 0.3, sz: 0.5, res: [800, 800], key: 'c' + cycStep(f), draw: (g) => drawCycle(g, cycStep(f)) })] });
add('allin', cut(68), cut(69) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(68), ...cu(ED, 2.8), 34), RC(LOT, Bn(68), ...cu(ED, 2.5), 34)], {
  dof: dofOn(5, [LOT, 1.78, ED[2]]), kicks: [[at(68, 0.9), 0.04]], act: (f) => [ch('dan', 'danB', f, [LOT + ED[0], 0, ED[2]], { spk: 'dan', expr: f < at(68, 0.85) ? 'stern' : 'determined', armR: f > at(68, 0.85) ? ARM.fist : undefined, lock: f > at(68, 0.85) })] });
add('sulit', cut(69), cut(70) - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(69), [0.4, 1.9, 0.4], [0, 1.6, -3.4], 40), RC(LOT, Bn(69) + 8, [0.6, 4.6, 6.4], [0, 1.0, -3.0], 46)], {
  span: 18, act: (f) => [ch('dan', 'danB', f, [LOT + ED[0], 0, ED[2]], { spk: 'dan', expr: 'smile', facing: 1 }), ch('nanay', 'nanayB', f, [LOT + 1.15, 0, -3.0], { expr: 'laugh', facing: -1, armR: ARM.wave, lock: true }),
    ch('jomar', 'jomarU', f, [LOT - 1.15, 0, -3.0], { expr: 'grin', facing: 1, armR: ARM.wave, lock: true })] });
add('end', cut(70), TOTAL - 1, 'lot', 'night', [LOT, 1, 0], NIGHT, [RC(LOT, cut(70), ...cu(ED, 2.8), 34), RC(LOT, Bn(70), ...cu(ED, 2.5), 34), RC(LOT, TOTAL, [0, 6.5, 14], [0, 2.0, -5], 46)], {
  span: 22, act: (f, S) => [ch('dan', 'danB', f, [LOT + ED[0], 0, ED[2]], { spk: 'dan', expr: f < at(70, 0.7) ? 'smile' : 'grin', armR: f > at(70, 0.75) ? ARM.point : undefined, lock: f > at(70, 0.75) }),
    screenCard(S, f, 'wakas', Bn(70) + 8, TOTAL, { t: 0.3, dy: 0.3, sz: 0.22, res: [1000, 500], key: 'w', draw: (g) => drawTitle(g, 'WAKAS', 'Ikaw, saan ka magsisimula?') })] });

SHOTS.sort((a, b) => a.a - b.a);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[cut(4), 'iris'], [cut(5), 'whip'], [cut(10), 'whip'], [cut(15), 'zoom'], [cut(19), 'whip'], [cut(23), 'zoom'], [at(25, 0.3), 'punch'], [cut(29), 'whip'], [cut(35), 'zoom'],
  [cut(38), 'whip'], [cut(42), 'zoom'], [A(44) + 3, 'punch'], [cut(48), 'whip'], [cut(52), 'iris'], [cut(59), 'zoom'], [at(68, 0.9), 'punch'], [cut(70), 'zoom']];
export const FLASHES = [[A(64), 5]];
export const worldAt = (f) => { const S = shotAt(f);
  return { shine: f < A(10) ? 0 : shineAt(f), fix: fixAt(f), motors: f < cut(38) ? 0 : f < cut(41) ? 1 : motorsAt(f), stock: f < cut(10) ? 0 : f < cut(23) ? stockAt(f) : 2, night: S.set === 'houseN',
    gift: f >= cut(59), ricoCar: f >= cut(27) && f < cut(29), scamCar: f >= cut(23) && f < cut(25), ribbon: f < at(61, 0.6), carShine: carShineAt(f), scamCarX: scamCarX(f) }; };
export const actorsAt = (f) => { const S = shotAt(f); return S.act(f, S).filter(Boolean); };
export const lookAt = (f) => { let flash = 0; for (const [a, n] of FLASHES) if (n && f >= a && f < a + n) flash = Math.max(flash, 1 - (f - a) / n); return { flash }; };
