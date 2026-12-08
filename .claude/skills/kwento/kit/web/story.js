// "Maling Send": shots, cameras, actors, fx. Line frames come from timing.js (written by assemble.py), 30 fps.
import { camFromKeys, ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, guest, drawPhoneVM, drawPhoneCall, drawPhoneRec, drawDoc, drawIcon, drawBank, drawPkg, drawPhoto, drawTitle, drawTears, drawConfetti, drawRain, drawBack } from './castx.js';
import { BED, SALA, SHOP, CAFE, OFF, VEN, EXT } from './world.js';
import { LT, TOTAL as TT } from './timing.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const cut = (id) => A(id) - 5;                       // a shot that starts on line id begins a few frames before it
const mid = (id) => Math.round((A(id) + Bn(id)) / 2);
// who speaks which line on screen (narration lines are absent: no lip-sync)
const SPK = { 5: 'dan', 13: 'dan', 15: 'dan', 24: 'dan', 28: 'dan', 30: 'dan', 33: 'dan', 35: 'dan', 38: 'dan', 42: 'dan', 44: 'dan', 46: 'dan', 53: 'dan', 61: 'dan', 62: 'dan', 64: 'dan', 65: 'dan', 70: 'dan', 10: 'dan',
  4: 'bea', 6: 'bea', 19: 'bea', 21: 'bea', 23: 'bea', 25: 'bea', 32: 'bea', 34: 'bea', 41: 'bea', 45: 'bea', 52: 'bea', 60: 'bea', 63: 'bea',
  18: 'marco', 20: 'marco', 37: 'marco', 39: 'marco', 54: 'marco', 57: 'marco', 12: 'lia', 14: 'lia', 16: 'lia', 27: 'lia', 29: 'lia', 31: 'lia', 56: 'lia', 69: 'lia', 71: 'lia',
  43: 'pari', 51: 'g1', 58: 'g2', 66: 'g3' };
const talking = (who, f) => { for (const k in SPK) if (SPK[k] === who && LT[k] && f >= LT[k][0] && f <= LT[k][1]) return true; return false; };
const flap = (f) => ((f * 7) % 11) < 6;
const E = (who, base, f) => (talking(who, f) && flap(f) ? base + '_t' : base);

const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const IN = { bloom: 0.45, dust: 0.25, warm: 0.3 }, NIGHT = { bloom: 0.7, dust: 0.1, warm: 0.15, sat: 0.95 }, VENFX = { bloom: 0.75, dust: 0.35, warm: 0.35 }, GOLD = { bloom: 0.7, rays: 0.6, sunUV: [0.25, 0.72], dust: 0.3, warm: 0.55 };
const dofOn = (c, pt) => () => ({ c, pt });
const SH = (id, a, b, set, light, at, fx, cam, o = {}) => ({ id, a, b, set, light, at, span: o.span || 12, fx, cam, kicks: o.kicks, dof: o.dof || (() => ({ c: 0 })), act: o.act || (() => []) });
/** relative camera keys: positions are offsets from set x */
const RC = (X, f, pos, look, fov, o) => C(f, [X + pos[0], pos[1], pos[2]], [X + look[0], look[1], look[2]], fov, o);
const two = (X, a, b, pa, pb, la, lb, fov = 38) => [RC(X, a, pa, la, fov), RC(X, b, pb, lb, fov)];

// ---------------- actor helpers ----------------
const ch = (id, who, f, pos, o = {}) => {
  const W = typeof who === 'string' ? OUT[who] : who, seed = W.seed || 1, I = o.still ? { dx: 0, tilt: 0 } : idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who: W, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, propL: o.propL, propR: o.propR,
    tilt: q((o.tilt || 0) + I.tilt, 0.5), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, flipX: o.flipX };
  const key = JSON.stringify([seed, s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.flipX, typeof who === 'string' ? who : '']);
  return { id, kind: 'char', pos: [pos[0] + I.dx, pos[1] + (o.dy || 0), pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), res: o.res, blobW: o.blobW };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity });
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); const p = [lerp(c.pos[0], c.look[0], t), lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)];
  if (dx) { const fx_ = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], L = Math.hypot(fx_, fz) || 1; p[0] += -fz / L * dx; p[2] += fx_ / L * dx; } return p; };
const view = (S, f, t) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t, vh = 2 * d * Math.tan(c.fov * Math.PI / 360); return { vh, vw: vh * 0.5625 }; };
/** a card filling part of the screen, in front of the camera (inserts, titles) */
const screenCard = (S, f, id, a, b, { t = 0.35, dx = 0, dy = 0, sz = 0.8, res = [600, 1000], key = '', draw, pop = true, opacity }) => { if (f < a || f > b) return null;
  const s = pop ? back(win(f, a, a + 9)) : 1; const { vh, vw } = view(S, f, t); return fx(id, onLine(S, f, t, vh * dy, vw * dx), vh * sz * Math.max(0.05, s), key + q(s, 0.1), draw, { res, order: 8, opacity }); };
const icon = (id, kind, f, a, b, pos, h = 0.4) => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)), bob = 0.03 * Math.sin((f - a) * 0.3); return fx(id, [pos[0], pos[1] + bob, pos[2]], h * Math.max(0.05, s), kind + q(s, 0.1), (g) => drawIcon(g, kind), { res: [300, 300] }); };
const head = (p, dy = 2.45) => [p[0], dy, p[2] + 0.02];
const tears = (id, f, pos) => fx(id, [pos[0], 1.75, pos[2] + 0.03], 0.55, 't' + (Math.floor(f / 2) % 30), (g) => drawTears(g, (f % 60) / 60), { res: [300, 300] });
const walkX = (f, a, b, x0, x1) => lerp(x0, x1, ss(win(f, a, b)));
const stride = (d, L = 1.1) => ((d / L) % 1 + 1) % 1;
const walking = (f, a, b) => f > a && f < b;

// ---------------- scene blocking ----------------
const DAN1 = [SHOP - 1.2, 0, 0.4];
export const SHOTS = [];
const add = (...a) => SHOTS.push(SH(...a));

// 1 · hook: bedroom, night
add('hook', 0, cut(2) - 1, 'bed', 'night', [BED, 1, 0], NIGHT, [RC(BED, 0, [0.4, 1.9, 7.2], [0.2, 1.3, -0.5], 44), RC(BED, Bn(1), [0.25, 1.4, 4.2], [0.2, 1.1, 0.75], 36)], {
  dof: dofOn(5, [BED + 0.2, 1.1, 0.75]), act: (f, S) => [ch('dan', 'dan', f, [BED + 0.2, 0, 0.75], { mode: 'sit', expr: f < A(1) + 60 ? 'sad' : 'determined', armR: ARM.phone, propR: 'phone' }),
    screenCard(S, f, 'ttl', 8, A(1) + 75, { t: 0.3, dy: 0.3, sz: 0.26, res: [1000, 500], key: 't', draw: (g) => drawTitle(g, 'MALING SEND', 'isang maling send lang…') })] });
// 2 · D-Motors, day
add('shop', cut(2), cut(3) - 1, 'shop', 'lab', [SHOP, 1, 0], IN, [RC(SHOP, cut(2), [-3.4, 2.6, 7.6], [-0.4, 2.0, -1], 44), RC(SHOP, Bn(2), [-1.6, 1.8, 4.6], [-1.0, 1.5, 0], 38)], {
  act: (f) => [ch('dan', 'dan', f, DAN1, { expr: f > A(2) + 120 ? 'proud' : 'smile', armR: ARM.hold, propR: 'wrench', armL: ARM.hip })] });
add('beaIn', cut(3), cut(4) - 1, 'shop', 'lab', [SHOP, 1, 0], IN, [RC(SHOP, cut(3), [-0.4, 1.7, 5.6], [-0.4, 1.5, 0], 40), RC(SHOP, mid(3), [-0.4, 1.7, 5.0], [-0.4, 1.5, 0], 40), RC(SHOP, mid(3) + 1, [-0.6, 1.6, 5.2], [-0.6, 1.3, 0], 38), RC(SHOP, Bn(3) + 10, [-0.6, 1.6, 4.9], [-0.6, 1.3, 0], 38)], {
  act: (f, S) => { const xb = walkX(f, A(3), A(3) + 50, SHOP - 4.5, SHOP + 0.1); const L = [ch('dan', 'dan', f, DAN1, { expr: f > A(3) + 50 ? 'love' : 'smile', armR: f > A(3) + 55 ? ARM.hip : ARM.hold, propR: f > A(3) + 55 ? null : 'wrench' }),
      ch('bea', 'bea', f, [xb, 0, 0.6], { expr: 'love', mode: walking(f, A(3), A(3) + 50) ? 'stroll' : 'stand', phase: stride(xb - SHOP), facing: walking(f, A(3), A(3) + 50) ? 1 : 0, armL: ARM.hold })];
    L.push(icon('h1', 'heart', f, A(3) + 50, mid(3), [SHOP - 0.55, 2.55, 0.6], 0.35));
    L.push(screenCard(S, f, 'pkg', mid(3) + 4, Bn(3) + 10, { t: 0.4, sz: 0.62, res: [600, 900], key: 'pk' + q(win(f, Bn(3) - 50, Bn(3) - 30), 0.1), draw: (g) => drawPkg(g, win(f, Bn(3) - 50, Bn(3) - 30)) }));
    return L; } });
// 3 · sala, gown
const SB = [SALA + 0.6, 0, 0.2], SD = [SALA - 0.6, 0, 0.3];
add('gown', cut(4), cut(7) - 1, 'sala', 'lab', [SALA, 1, 0], IN, [RC(SALA, cut(4), [0.2, 1.75, 5.2], [0.4, 1.45, 0], 38), RC(SALA, Bn(4), [0.5, 1.75, 4.2], [0.5, 1.5, 0], 36), RC(SALA, A(5), [-0.6, 1.6, 3.3], [-0.6, 1.45, 0.3], 34), RC(SALA, A(6) - 2, [-0.6, 1.6, 3.3], [-0.6, 1.45, 0.3], 34), RC(SALA, A(6) - 1, [0.1, 1.6, 3.9], [0.1, 1.45, 0.2], 36), RC(SALA, Bn(6) + 20, [0.1, 1.6, 3.6], [0.1, 1.45, 0.2], 36)], {
  dof: (f) => (f >= A(5) && f < A(6) ? { c: 6, pt: [SD[0], 1.75, SD[2]] } : { c: 0 }), act: (f, S) => [
    ch('bea', 'bea', f, SB, { expr: E('bea', f < A(6) ? 'grin' : 'love', f), armR: f < Bn(4) ? ARM.present : ARM.hold, propR: f < Bn(4) ? 'phone' : null, armL: ARM.hip }),
    ch('dan', 'dan', f, SD, { expr: E('dan', f < A(5) ? 'smile' : 'love', f) }),
    screenCard(S, f, 'gpic', A(4) + 30, Bn(4) - 10, { t: 0.35, dx: 0.26, dy: 0.12, sz: 0.4, res: [600, 1000], key: 'g', draw: (g) => drawPhoneCall(g, 'Gown ✨', 'ang ganda, love!', '#f6c0d0') }),
    icon('h2', 'heart', f, A(6), Bn(6) + 20, [SB[0], 2.55, SB[2]], 0.38)] });
// 4 · the wrong send (bedroom, night)
const PH = (S, f, a, b, o) => screenCard(S, f, 'ph', a, b, { t: 0.32, sz: 0.85, res: [600, 1000], key: JSON.stringify(o) + q(o.play || 0, 0.05), draw: (g) => drawPhoneVM(g, o), pop: false });
const phoneCam = (a, b) => [RC(BED, a, [-2.55, 1.62, 3.3], [-2.4, 1.6, -3], 40), RC(BED, b, [-2.25, 1.57, 2.35], [-2.4, 1.6, -3], 40)];
add('night1', cut(7), A(7) + 70, 'bed', 'night', [BED, 1, 0], NIGHT, [RC(BED, cut(7), [0.2, 2.6, 6.0], [0.2, 0.7, -0.4], 42), RC(BED, A(7) + 70, [0.2, 2.2, 4.4], [0.2, 0.8, -0.4], 40)], {
  kicks: [[A(7) + 40, 0.03]], act: (f) => [ch('dan', 'dan', f, [BED + 0.2, 0, 0.75], { mode: 'sit', expr: f < A(7) + 40 ? 'neutral' : 'curious', armR: ARM.phone, propR: 'phone' }), icon('buzz', 'excl', f, A(7) + 40, A(7) + 70, [BED + 0.55, 1.5, 0.8], 0.3)] });
add('vm', A(7) + 71, A(8) + 140, 'bed', 'night', [BED, 1, 0], NIGHT, phoneCam(A(7) + 71, A(8) + 140), { dof: dofOn(14, [BED - 2.4, 1.6, 0]),
  act: (f, S) => [PH(S, f, A(7) + 71, A(8) + 140, { k: back(win(f, A(7) + 72, A(7) + 84)), play: win(f, A(8), Bn(8)), time: '12:04' })] });
add('shock', A(8) + 141, cut(9) - 1, 'bed', 'night', [BED, 1, 0], NIGHT, [RC(BED, A(8) + 141, [0.25, 1.35, 3.8], [0.2, 1.1, 0.75], 34), RC(BED, cut(9), [0.25, 1.3, 3.4], [0.2, 1.1, 0.75], 32)], {
  dof: dofOn(6, [BED + 0.2, 1.1, 0.75]), kicks: [[Bn(8) - 30, 0.04]], act: (f) => [ch('dan', 'dan', f, [BED + 0.2, 0, 0.75], { mode: 'sit', expr: f < Bn(8) - 30 ? 'puzzled' : 'shock', armR: ARM.phone, propR: 'phone' }), icon('bk', 'broken', f, Bn(8) - 28, cut(9), [BED + 0.2, 2.1, 0.8], 0.36)] });
add('unsent', cut(9), cut(10) - 1, 'bed', 'night', [BED, 1, 0], NIGHT, phoneCam(cut(9), cut(10)), { dof: dofOn(14, [BED - 2.4, 1.6, 0]),
  act: (f, S) => [PH(S, f, cut(9), cut(10), { k: 1, unsent: f > A(9) + 70 ? 1 : 0, time: '12:05' })] });
add('rec', cut(10), cut(11) - 1, 'bed', 'night', [BED, 1, 0], NIGHT, [RC(BED, cut(10), [0.25, 1.35, 3.8], [0.2, 1.1, 0.75], 34), RC(BED, mid(10), [0.25, 1.35, 3.6], [0.2, 1.1, 0.75], 34), RC(BED, mid(10) + 1, [-2.55, 1.62, 3.2], [-2.4, 1.6, -3], 40), RC(BED, cut(11), [-2.3, 1.58, 2.4], [-2.4, 1.6, -3], 40)], {
  dof: (f) => (f > mid(10) ? { c: 14, pt: [BED - 2.4, 1.6, 0] } : { c: 6, pt: [BED + 0.2, 1.1, 0.75] }),
  act: (f, S) => f <= mid(10) ? [ch('dan', 'dan', f, [BED + 0.2, 0, 0.75], { mode: 'sit', expr: 'sad', armR: ARM.phone, propR: 'phone' })] : [PH(S, f, mid(10) + 1, cut(11), { k: 1, unsent: 1, rec: back(win(f, Bn(10) - 40, Bn(10) - 30)), time: '12:05' })] });
// 5 · shop at night, rain, Lia
const DS = [SHOP - 0.6, 0, -0.2], LS = [SHOP + 0.7, 0, 0.3];
add('cry', cut(11), cut(12) - 1, 'shopN', 'night', [SHOP, 1, 0], NIGHT, [RC(SHOP, cut(11), [1.8, 2.4, 6.5], [-0.4, 1.4, -0.5], 42), RC(SHOP, cut(12), [-0.4, 1.35, 3.6], [-0.6, 1.1, -0.2], 34)], {
  act: (f, S) => [ch('dan', 'dan', f, DS, { mode: 'sit', expr: 'cry', armL: f > mid(11) ? ARM.cover : ARM.low, armR: ARM.low }), tears('tr', f, [DS[0], 0, DS[2] + 0.05]),
    screenCard(S, f, 'rain', cut(11), cut(12), { t: 0.15, sz: 1.2, res: [540, 960], key: 'r' + (f % 20), draw: (g) => drawRain(g, (f % 20) / 20), pop: false, opacity: 0.5 })] });
add('lia', cut(12), cut(17) - 1, 'shopN', 'night', [SHOP, 1, 0], NIGHT,
  [RC(SHOP, cut(12), [0.1, 1.7, 4.6], [0.1, 1.4, 0], 40), RC(SHOP, Bn(12), [0.1, 1.7, 4.4], [0.1, 1.4, 0], 40), RC(SHOP, A(13) - 3, [-0.6, 1.35, 3.4], [-0.6, 1.1, -0.2], 34), RC(SHOP, Bn(13) + 3, [-0.6, 1.35, 3.2], [-0.6, 1.1, -0.2], 34),
    RC(SHOP, A(14) - 2, [0.75, 1.6, 3.4], [0.7, 1.45, 0.3], 34), RC(SHOP, Bn(14), [0.75, 1.6, 3.2], [0.7, 1.45, 0.3], 34), RC(SHOP, A(15) - 3, [0.1, 1.6, 3.6], [0.1, 1.4, 0], 38), RC(SHOP, cut(17), [0.1, 1.6, 3.3], [0.1, 1.4, 0], 38)], {
  dof: (f) => (f >= A(13) - 3 && f < A(15) - 3 ? { c: 6, pt: f < A(14) ? [DS[0], 1.3, DS[2]] : [LS[0], 1.75, LS[2]] } : { c: 0 }),
  act: (f) => { const xl = walkX(f, cut(12), A(12) + 30, SHOP + 4.5, LS[0]); const wk = walking(f, cut(12), A(12) + 30);
    return [ch('dan', 'dan', f, DS, { mode: 'sit', expr: E('dan', f < A(15) ? 'cry' : 'sad', f), armL: ARM.low, armR: ARM.low }), f < A(14) ? tears('tr', f, [DS[0], 0, DS[2] + 0.05]) : null,
      ch('lia', 'lia', f, [xl, 0, LS[2]], { expr: E('lia', f < A(14) + 20 ? (f < A(14) ? 'nervous' : 'shock') : f < A(16) ? 'determined' : 'smile', f), mode: wk ? 'stroll' : 'stand', phase: stride(xl - SHOP), facing: wk ? -1 : 0, armR: f > A(16) ? ARM.reach : ARM.hang, armL: f > A(14) + 60 && f < A(15) ? ARM.point : ARM.hang }),
      icon('ex', 'excl', f, A(14), A(14) + 30, [LS[0], 2.6, LS[2]], 0.34), icon('h3', 'heart', f, A(16), cut(17), [SHOP + 0.05, 2.3, 0.2], 0.3)]; } });
// 6 · café
const CB = [CAFE + 0.35, 0, -1.4], CM = [CAFE + 1.45, 0, -1.4], CD = [CAFE - 1.4, 0, 1.75];
const cafeAct = (f, o = {}) => [ch('bea', 'bea', f, CB, { mode: 'sit', expr: E('bea', o.bea || 'love', f), armR: ARM.hold, facing: 1 }), ch('marco', 'marco', f, CM, { mode: 'sit', expr: E('marco', o.marco || 'sly', f), armL: ARM.hold, facing: -1 }),
  ch('dan', 'dan', f, CD, { mode: 'sit', expr: o.dan || 'stern', armR: ARM.hold, propR: o.phone ? 'phone' : 'coffee', facing: 1 })];
add('cafe', cut(17), cut(18) - 1, 'cafe', 'lab', [CAFE, 1, 0], IN, [RC(CAFE, cut(17), [-3.2, 2.4, 7.2], [0.2, 1.2, -1], 44), RC(CAFE, cut(18), [-2.6, 1.9, 5.6], [0.4, 1.2, -1.2], 40)], {
  act: (f) => [...cafeAct(f), icon('h4', 'heart', f, A(17) + 60, cut(18), [CAFE + 0.9, 2.1, -1.4], 0.34)] });
const cafeTwo = (a, b) => [RC(CAFE, a, [0.9, 1.75, 2.0], [0.9, 1.05, -1.4], 38), RC(CAFE, b, [0.9, 1.7, 1.7], [0.9, 1.05, -1.4], 38)];
add('plot', cut(18), A(19) + 150, 'cafe', 'lab', [CAFE, 1, 0], IN, cafeTwo(cut(18), A(19) + 150), { dof: dofOn(4, [CAFE + 0.9, 1.2, -1.4]), act: (f) => cafeAct(f, { bea: f < A(19) ? 'curious' : 'grin' }) });
add('danC', A(19) + 151, cut(20) - 1, 'cafe', 'lab', [CAFE, 1, 0], IN, [RC(CAFE, A(19) + 151, [-1.6, 1.35, 4.9], [-1.4, 1.05, 1.75], 34), RC(CAFE, cut(20), [-1.6, 1.35, 4.7], [-1.4, 1.05, 1.75], 34)], {
  dof: dofOn(6, [CAFE - 1.4, 1.2, 1.75]), kicks: [[A(19) + 160, 0.03]], act: (f) => [...cafeAct(f, { dan: 'angry' }), icon('an', 'anger', f, A(19) + 158, cut(20), [CAFE - 1.1, 2.0, 1.8], 0.3)] });
add('plot2', cut(20), cut(22) - 1, 'cafe', 'lab', [CAFE, 1, 0], IN, cafeTwo(cut(20), cut(22)), { dof: dofOn(4, [CAFE + 0.9, 1.2, -1.4]), act: (f) => cafeAct(f, { bea: f < A(21) ? 'laugh' : 'sly', marco: f < A(21) ? 'laugh' : 'smug' }) });
add('recC', cut(22), cut(23) - 1, 'cafe', 'lab', [CAFE, 1, 0], IN, [RC(CAFE, cut(22), [-1.6, 1.35, 4.9], [-1.4, 1.05, 1.75], 34), RC(CAFE, mid(22), [-1.6, 1.35, 4.7], [-1.4, 1.05, 1.75], 34), RC(CAFE, mid(22) + 1, [-3.6, 1.6, 3.0], [-3.6, 1.6, -3], 40), RC(CAFE, cut(23), [-3.6, 1.6, 2.7], [-3.6, 1.6, -3], 40)], {
  dof: (f) => (f > mid(22) ? { c: 12, pt: [CAFE - 3.6, 1.6, -1] } : { c: 6, pt: [CAFE - 1.4, 1.2, 1.75] }),
  act: (f, S) => f <= mid(22) ? cafeAct(f, { dan: 'sly', phone: 1 }) : [screenCard(S, f, 'prec', mid(22) + 1, cut(23), { t: 0.32, sz: 0.85, res: [600, 1000], key: 'rc' + (f % 30), draw: (g) => drawPhoneRec(g, (f - mid(22)) / 30), pop: false })] });
// 7 · sala at night: the paper
add('paper', cut(23), cut(27) - 1, 'salaN', 'night', [SALA, 1, 0], NIGHT,
  [RC(SALA, cut(23), [0.1, 1.7, 4.4], [0.1, 1.45, 0.2], 38), RC(SALA, mid(23), [0.1, 1.7, 4.1], [0.1, 1.45, 0.2], 38), RC(SALA, mid(23) + 1, [0.2, 1.3, 1.6], [0.2, 1.1, -0.5], 36), RC(SALA, Bn(23) + 4, [0.2, 1.3, 1.5], [0.2, 1.1, -0.5], 36),
    RC(SALA, A(24) - 3, [-0.6, 1.6, 3.3], [-0.6, 1.45, 0.3], 34), RC(SALA, Bn(24), [-0.6, 1.6, 3.1], [-0.6, 1.45, 0.3], 34), RC(SALA, A(25) - 3, [0.1, 1.6, 3.8], [0.1, 1.45, 0.2], 37), RC(SALA, A(26) + 40, [0.1, 1.6, 3.5], [0.1, 1.45, 0.2], 37), RC(SALA, A(26) + 41, [-0.1, 1.85, 2.0], [0.0, 1.8, 0.2], 40), RC(SALA, cut(27), [-0.1, 1.85, 1.8], [0.0, 1.8, 0.2], 40)], {
  dof: (f) => (f >= A(24) - 3 && f < A(25) - 3 ? { c: 6, pt: [SD[0], 1.75, SD[2]] } : { c: 0 }),
  act: (f, S) => { if (f > mid(23) && f <= Bn(23) + 4) return [screenCard(S, f, 'doc', mid(23) + 1, Bn(23) + 4, { t: 0.4, sz: 0.7, res: [600, 800], key: 'co', draw: (g) => drawDoc(g, 'co', 0) })];
    return [ch('bea', 'bea', f, SB, { expr: E('bea', f < A(25) ? 'smile' : f < A(26) ? 'laugh' : 'smug', f), armR: f < A(25) ? ARM.present : ARM.hold, propR: f < A(25) ? 'paper' : null }),
      ch('dan', 'dan', f, SD, { expr: E('dan', f < A(26) ? 'smile' : 'smug', f), armR: ARM.hold }), icon('h5', 'heart', f, A(25), A(26), [SB[0], 2.55, SB[2]], 0.38)]; } });
// 8 · Lia's office
const LO = [OFF + 0.2, 0, -1.9], DO = [OFF - 0.8, 0, 0.6];
add('office', cut(27), cut(32) - 1, 'office', 'lab', [OFF, 1, 0], IN,
  [RC(OFF, cut(27), [1.6, 1.9, 4.6], [-0.2, 1.4, -0.8], 40), RC(OFF, mid(27), [1.4, 1.9, 4.2], [-0.2, 1.4, -0.8], 40), RC(OFF, mid(27) + 1, [0.4, 1.5, 1.2], [0.4, 1.2, -1], 38), RC(OFF, Bn(27) + 4, [0.4, 1.5, 1.1], [0.4, 1.2, -1], 38),
    RC(OFF, A(28) - 3, [-0.8, 1.6, 3.7], [-0.8, 1.45, 0.6], 34), RC(OFF, A(29) - 3, [-0.8, 1.6, 3.6], [-0.8, 1.45, 0.6], 34), RC(OFF, A(29) - 2, [0.6, 1.6, 1.4], [0.2, 1.45, -1.9], 36), RC(OFF, A(30) - 3, [0.6, 1.6, 1.2], [0.2, 1.45, -1.9], 36),
    RC(OFF, A(30) - 2, [-0.8, 1.6, 3.7], [-0.8, 1.45, 0.6], 34), RC(OFF, A(31) - 3, [-0.8, 1.6, 3.6], [-0.8, 1.45, 0.6], 34), RC(OFF, A(31) - 2, [0.6, 1.6, 1.4], [0.2, 1.45, -1.9], 36), RC(OFF, cut(32), [0.6, 1.6, 1.3], [0.2, 1.45, -1.9], 36)], {
  dof: (f) => (f >= A(28) - 3 ? { c: 6, pt: (f >= A(29) - 2 && f < A(30) - 2) || f >= A(31) - 2 ? [LO[0], 1.75, LO[2]] : [DO[0], 1.75, DO[2]] } : { c: 0 }),
  act: (f, S) => { if (f > mid(27) && f <= Bn(27) + 4) return [screenCard(S, f, 'doc2', mid(27) + 1, Bn(27) + 4, { t: 0.4, sz: 0.7, res: [600, 800], key: 'c2', draw: (g) => drawDoc(g, 'co', 1) })];
    const L = [ch('lia', 'lia', f, LO, { expr: E('lia', f < A(29) ? 'proud' : f < A(31) ? 'sly' : 'smile', f), armR: f < A(28) ? ARM.present : ARM.hold, propR: f > A(29) + 90 && f < A(31) ? 'paper' : null }),
      ch('dan', 'dan', f, DO, { expr: E('dan', f < A(30) ? 'curious' : 'shock', f) })];
    L.push(screenCard(S, f, 'bank', A(29) + 4, A(29) + 95, { t: 0.4, dy: 0.33, sz: 0.26, res: [800, 600], key: 'bk' + q(win(f, A(29) + 4, A(29) + 40), 0.05), draw: (g) => drawBank(g, ss(win(f, A(29) + 4, A(29) + 40))) }));
    L.push(screenCard(S, f, 'foto', A(29) + 160, A(30) - 3, { t: 0.4, dx: 0.22, dy: 0.25, sz: 0.3, res: [600, 760], key: 'ft', draw: drawPhoto }));
    L.push(icon('q1', 'q', f, A(30), A(31) - 3, [DO[0], 2.6, DO[2]], 0.36)); return L; } });
// 9 · phone call (Bea at the sala, Dan at the shop)
add('call', cut(32), cut(36) - 1, 'mix', 'lab', [SALA, 1, 0], IN, [RC(SALA, cut(32), [0.6, 1.6, 3.5], [0.6, 1.45, 0.2], 34), RC(SALA, A(33) - 3, [0.6, 1.6, 3.3], [0.6, 1.45, 0.2], 34),
  RC(SHOP, A(33) - 2, [-1.2, 1.6, 3.7], [-1.2, 1.45, 0.4], 34), RC(SHOP, A(34) - 3, [-1.2, 1.6, 3.5], [-1.2, 1.45, 0.4], 34), RC(SALA, A(34) - 2, [0.6, 1.6, 3.5], [0.6, 1.45, 0.2], 34), RC(SALA, A(35) - 3, [0.6, 1.6, 3.3], [0.6, 1.45, 0.2], 34),
  RC(SHOP, A(35) - 2, [-1.2, 1.6, 3.7], [-1.2, 1.45, 0.4], 34), RC(SHOP, cut(36), [-1.2, 1.6, 3.4], [-1.2, 1.45, 0.4], 34)], {
  dof: (f) => ({ c: 6, pt: (f >= A(33) - 2 && f < A(34) - 2) || f >= A(35) - 2 ? [DAN1[0], 1.75, DAN1[2]] : [SB[0], 1.75, SB[2]] }),
  act: (f) => [ch('bea', 'bea', f, SB, { expr: E('bea', f < A(34) ? 'smile' : 'laugh', f), armR: ARM.phone, propR: 'phone' }), ch('dan', 'dan', f, DAN1, { expr: E('dan', f < A(35) ? 'neutral' : 'smug', f), armR: ARM.phone, propR: 'phone' })] });
// 10–14 · the wedding venue
const ALT = -4.6, PD = [VEN + 0.7, 0.3, ALT], PB = [VEN - 0.7, 0.3, ALT], PP = [VEN, 0.3, -6.3], PM = [VEN + 2.0, 0.3, ALT + 0.4];
const GUESTS = Array.from({ length: 24 }, (_, i) => guest(i));
const seatPos = (i) => { const r = Math.floor(i / 8), k = i % 8, s = k < 4 ? -1 : 1, kk = k % 4; return [VEN + s * (1.25 + kk * 0.62), 0, -2.6 + r * 1.35 + 0.1]; };
const crowd = (f, expr = 'smile', o = {}) => GUESTS.map((g, i) => ch('g' + i, g, f, seatPos(i), { mode: o.stand ? 'stand' : 'sit', expr: typeof expr === 'function' ? expr(i) : expr, still: true, noBlink: true, res: [480, 800], armL: o.cheer ? ARM.cheer : undefined, armR: o.cheer ? ARM.cheer : undefined, h: 2.1 }));
const VA = (f, o = {}) => [ch('pari', 'pari', f, PP, { expr: E('pari', o.pari || 'neutral', f), armR: ARM.hold, armL: ARM.hold }),
  o.noDan ? null : ch('dan', 'danW', f, o.dpos || PD, { expr: E('dan', o.dan || 'neutral', f), armR: o.dArm, propR: o.dProp, armL: o.dArmL }),
  o.noBea ? null : ch('bea', 'beaG', f, o.bpos || PB, { expr: E('bea', o.bea || 'love', f), armR: o.bArm || ARM.hold, propR: o.bProp || 'bouquet', armL: o.bArmL }),
  o.noMarco ? null : ch('marco', 'marcoS', f, o.mpos || PM, { expr: E('marco', o.marco || 'smile', f), mode: o.mMode, phase: o.mPhase, facing: o.mFace, armR: o.mArm, armL: o.mArmL, tilt: o.mTilt })];
const vcam = (a, b, p0, l0, p1, l1, fov = 38) => [RC(VEN, a, p0, l0, fov), RC(VEN, b, p1, l1, fov)];
const CU = (p, d = 2.4) => [[p[0] - VEN + 0.05, p[1] + 1.6, p[2] + d + 0.8], [p[0] - VEN, p[1] + 1.45, p[2]]];
add('venue', cut(36), cut(37) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, vcam(cut(36), cut(37), [-4.0, 3.6, -5.0], [0.5, 0.2, 4], [3.2, 3.0, -4.6], [-0.5, 0.4, 4], 52), {
  span: 18, act: (f) => [...crowd(f, (i) => (i % 3 ? 'smile' : 'grin')), ...VA(f, { noBea: 1 })] });
add('hand', cut(37), cut(40) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(37), [1.3, 2.0, -1.6], [1.35, 1.85, ALT], 38), RC(VEN, A(38) - 3, [1.3, 2.0, -1.9], [1.35, 1.85, ALT], 38), RC(VEN, A(38) - 2, ...CU(PD), 34), RC(VEN, A(39) - 3, CU(PD)[0].map((v, i) => v + [0, 0, -0.2][i]), CU(PD)[1], 34), RC(VEN, A(39) - 2, ...CU(PM), 34), RC(VEN, cut(40), CU(PM)[0].map((v, i) => v + [0, 0, -0.2][i]), CU(PM)[1], 34)], {
  span: 14, dof: (f) => (f >= A(38) - 2 ? { c: 6, pt: f < A(39) - 2 ? [PD[0], 2.05, PD[2]] : [PM[0], 2.05, PM[2]] } : { c: 3, pt: [VEN + 1.35, 2, ALT] }),
  act: (f) => [...crowd(f), ...VA(f, { noBea: 1, dan: f < A(38) ? 'smile' : 'smug', dArm: f < A(38) + 30 ? ARM.reach : ARM.hang, marco: f < A(39) ? 'grin' : 'puzzled', mpos: [VEN + 1.75, 0.3, ALT + 0.3], mArmL: f < A(38) + 30 ? ARM.reach : ARM.hang, mFace: -1 }),
    icon('q2', 'q', f, A(39), cut(40), [VEN + 1.75, 2.85, ALT + 0.35], 0.34)] });
add('aisle', cut(40), cut(41) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(40), [0.6, 2.3, -3.0], [0, 1.5, 12], 40), RC(VEN, Bn(40), [0.4, 1.9, -2.2], [0, 1.4, 3], 38)], {
  span: 18, act: (f) => { const z = lerp(14, ALT + 0.4, ss(win(f, A(40) + 20, Bn(40) - 10))), wk = walking(f, A(40) + 20, Bn(40) - 10);
    return [...crowd(f, (i) => (i % 2 ? 'love' : 'grin')), ch('bea', 'beaG', f, [VEN, wk ? 0 : 0.3 * ss(win(f, Bn(40) - 14, Bn(40) - 8)), z], { expr: 'love', mode: wk ? 'stroll' : 'stand', phase: stride(z), armR: ARM.hold, propR: 'bouquet' }), ...VA(f, { noBea: 1, noMarco: 0 }),
      icon('h6', 'heart', f, A(40) + 30, A(40) + 120, [VEN, 2.55, z], 0.32)]; } });
add('altar1', cut(41), cut(43) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(41), [0.0, 2.0, -1.2], [0.0, 1.9, ALT], 38), RC(VEN, A(42) - 3, [0.0, 2.0, -1.5], [0.0, 1.9, ALT], 38), RC(VEN, A(42) - 2, ...CU(PD), 34), RC(VEN, cut(43), CU(PD)[0].map((v, i) => v + [0, 0, -0.2][i]), CU(PD)[1], 34)], {
  span: 14, dof: (f) => (f >= A(42) - 2 ? { c: 6, pt: [PD[0], 2.05, PD[2]] } : { c: 3, pt: [VEN, 2, ALT] }),
  act: (f) => [...crowd(f), ...VA(f, { dan: f < A(42) ? 'neutral' : 'determined', bea: f < A(42) ? 'love' : 'smile', dArm: f > A(42) ? ARM.hold : undefined, dProp: f > A(42) ? 'envelope' : undefined })] });
// 11 · "may tumututol ba?"
add('object', cut(43), cut(45) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(43), [0.0, 2.4, -0.4], [0.0, 2.0, -6.2], 38), RC(VEN, A(44) - 3, [0.0, 2.3, -1.2], [0.0, 2.0, -6.2], 38), RC(VEN, A(44) - 2, ...CU(PD, 2.0), 32), RC(VEN, cut(45), CU(PD, 1.8)[0], CU(PD)[1], 32)], {
  span: 14, kicks: [[A(44) + 4, 0.05]], dof: (f) => (f >= A(44) - 2 ? { c: 7, pt: [PD[0], 2.05, PD[2]] } : { c: 0 }),
  act: (f) => [...crowd(f), ...VA(f, { pari: f < A(44) ? 'neutral' : 'shock', dan: f < A(44) ? 'neutral' : 'determined', bea: f < A(44) ? 'love' : 'shock', dArm: f > A(44) ? ARM.up : undefined }), icon('ex2', 'excl', f, A(44) + 2, A(44) + 40, [PD[0], 2.9, PD[2]], 0.36)] });
add('gasp', cut(45), cut(46) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(45), [-0.75, 2.15, -2.4], [-0.7, 2.05, ALT], 34), RC(VEN, cut(46), [-0.75, 2.15, -2.6], [-0.7, 2.05, ALT], 34)], {
  span: 14, dof: dofOn(6, [PB[0], 2.05, PB[2]]), act: (f) => [...crowd(f, 'shock'), ...VA(f, { bea: 'nervous', dan: 'determined' }), icon('sw', 'sweat', f, A(45), cut(46), [PB[0] + 0.35, 2.7, PB[2] + 0.05], 0.22)] });
add('remote', cut(46), cut(47) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(46), [1.0, 2.1, -1.8], [0.75, 2.0, ALT], 36), RC(VEN, cut(47), [1.0, 2.1, -2.1], [0.75, 2.0, ALT], 36)], {
  span: 14, dof: dofOn(5, [PD[0], 2.05, PD[2]]), act: (f) => [...crowd(f, 'shock'), ...VA(f, { bea: 'puzzled', dan: 'determined', dArm: ARM.present, dProp: 'remote' })] });
// big screen: voice message, then café video
const scr = (a, b) => [RC(VEN, a, [0, 2.5, 6.4], [0, 3.7, -8], 44), RC(VEN, b, [0, 2.8, 5.0], [0, 4.0, -8], 44)];
add('screen1', cut(47), mid(48), 'venueD', 'night', [VEN, 1, 0], VENFX, scr(cut(47), mid(48)), { span: 16, act: (f) => [...crowd(f, 'shock'), ...VA(f, { bea: 'shock', dan: 'determined', marco: 'nervous', pari: 'shock' })] });
add('beaS', mid(48) + 1, cut(49) - 1, 'venueD', 'night', [VEN, 1, 0], VENFX, [RC(VEN, mid(48) + 1, ...CU(PB, 2.0), 32), RC(VEN, cut(49), CU(PB, 1.7)[0], CU(PB)[1], 32)], {
  span: 14, dof: dofOn(7, [PB[0], 2.05, PB[2]]), act: (f) => [...crowd(f, 'shock'), ...VA(f, { bea: 'shock', dan: 'determined' }), icon('sw2', 'sweat', f, mid(48) + 6, cut(49), [PB[0] + 0.35, 2.7, PB[2] + 0.05], 0.22)] });
add('screen2', cut(49), cut(51) - 1, 'venueD', 'night', [VEN, 1, 0], VENFX, scr(cut(49), cut(51)), { span: 16, act: (f) => [...crowd(f, (i) => (i % 2 ? 'shock' : 'angry')), ...VA(f, { bea: 'shock', dan: 'determined', marco: 'nervous', pari: 'shock' })] });
// 12 · explosion
const G1 = 20, G2 = 21, G3 = 17;   // guests who speak 51, 58, 66
const gCU = (i, d = 2.2) => { const p = seatPos(i); return [[p[0] - VEN + 0.05, 1.2, p[2] - 0.6 - d * 0.25], [p[0] - VEN, 1.0, p[2]]]; };
add('tita', cut(51), cut(52) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(51), ...gCU(G1), 50), RC(VEN, cut(52), gCU(G1, 1.8)[0], gCU(G1)[1], 50)], {
  span: 14, dof: dofOn(6, [seatPos(G1)[0], 1.3, seatPos(G1)[2]]), act: (f) => crowd(f, (i) => (i === G1 ? (talking('g1', f) && flap(f) ? 'shock_t' : 'shock') : 'shock')) });
add('fight', cut(52), cut(54) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(52), ...CU(PB, 2.2), 33), RC(VEN, A(53) - 3, CU(PB, 2.0)[0], CU(PB)[1], 33), RC(VEN, A(53) - 2, ...CU(PD, 2.2), 33), RC(VEN, cut(54), CU(PD, 2.0)[0], CU(PD)[1], 33)], {
  span: 14, dof: (f) => ({ c: 6, pt: f < A(53) - 2 ? [PB[0], 2.05, PB[2]] : [PD[0], 2.05, PD[2]] }),
  act: (f) => [...crowd(f, 'shock'), ...VA(f, { bea: 'cry', bArm: ARM.reach, bProp: 'none', dan: 'determined', dArm: ARM.cross, dArmL: ARM.cross }), f < A(53) ? tears('tb', f, [PB[0], 0.3, PB[2] + 0.05]) : null] });
add('marcoRun', cut(54), cut(56) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(54), ...CU(PM, 2.3), 34), RC(VEN, A(55) - 3, CU(PM, 2.1)[0], CU(PM)[1], 34), RC(VEN, A(55) - 2, [1.5, 2.4, -3.4], [0, 1.2, 8], 44), RC(VEN, Bn(55) + 10, [0.8, 2.2, 2.0], [0, 1.5, 16], 42)], {
  span: 20, kicks: [[Bn(55) - 6, 0.05]],
  act: (f) => { const z = lerp(PM[2], 14.5, ss(win(f, A(55) - 2, Bn(55) - 8))), x = lerp(PM[0], VEN, ss(win(f, A(55) - 2, A(55) + 10))), run = walking(f, A(55) - 2, Bn(55) - 8);
    return [...crowd(f, 'shock'), ...VA(f, { bea: 'cry', dan: 'determined', marco: f < A(55) ? 'nervous' : 'shock', mpos: [x, run ? 0 : (f < A(55) ? 0.3 : 0), z], mMode: run ? 'march' : 'stand', mPhase: stride(z, 1.6), mArm: run ? ARM.up : ARM.shrug, mArmL: run ? ARM.up : ARM.shrug }),
      icon('sw3', 'sweat', f, A(54), A(55), [PM[0] + 0.35, 2.75, PM[2] + 0.05], 0.22)]; } });
const DOOR = [VEN, 0, 15.9];
add('wife', cut(56), cut(57) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(56), [0.4, 1.9, 9.6], [0, 1.6, 16], 38), RC(VEN, cut(57), [0.3, 1.85, 10.4], [0, 1.6, 16], 36)], {
  span: 14, act: (f) => [ch('lia', 'liaW', f, [VEN - 0.9, 0, 15.6], { expr: E('lia', 'determined', f), armR: ARM.point }), ch('wife', 'wife', f, [VEN + 0.3, 0, 15.5], { expr: 'angry', armL: ARM.hip, armR: ARM.fist }), ch('marco', 'marcoS', f, [VEN + 1.3, 0, 13.6], { expr: 'shock', armR: ARM.up, armL: ARM.up }),
    icon('ang', 'anger', f, A(56) + 20, cut(57), [VEN + 0.6, 2.55, 15.5], 0.34)] });
add('asawa', cut(57), cut(58) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(57), [1.35, 1.6, 10.6], [1.3, 1.45, 13.6], 32), RC(VEN, cut(58), [1.35, 1.6, 10.6], [1.3, 1.45, 13.6], 32)], {
  span: 14, kicks: [[A(57), 0.05]], dof: dofOn(6, [VEN + 1.3, 1.75, 13.6]), act: (f) => [ch('marco', 'marcoS', f, [VEN + 1.3, 0, 13.6], { expr: E('marco', 'shock', f), armR: ARM.up, armL: ARM.up }), ch('wife', 'wife', f, [VEN + 0.3, 0, 15.5], { expr: 'angry', armR: ARM.fist }), icon('sw4', 'sweat', f, A(57), cut(58), [VEN + 1.65, 2.4, 13.65], 0.24)] });
add('laugh', cut(58), cut(60) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(58), ...gCU(G2), 50), RC(VEN, A(59) - 3, gCU(G2, 1.8)[0], gCU(G2)[1], 50), RC(VEN, A(59) - 2, [-3.5, 2.6, 4.0], [0.5, 1.2, 12], 44), RC(VEN, cut(60), [-3.0, 2.5, 5.5], [0.5, 1.2, 14], 44)], {
  span: 20, dof: (f) => (f < A(59) - 2 ? { c: 6, pt: [seatPos(G2)[0], 1.3, seatPos(G2)[2]] } : { c: 0 }),
  act: (f) => { const t = ss(win(f, A(59) + 10, Bn(59))), z = lerp(13.6, 17.5, t), wk = walking(f, A(59) + 10, Bn(59));
    return [...crowd(f, (i) => (i === G2 ? (talking('g2', f) && flap(f) ? 'laugh_t' : 'laugh') : 'laugh')), ch('marco', 'marcoS', f, [VEN + 0.4, 0, z], { expr: 'pained', mode: wk ? 'stroll' : 'stand', phase: stride(z), armR: ARM.up, tilt: -8 }),
      ch('wife', 'wife', f, [VEN + 0.05, 0, z + 0.8], { expr: 'angry', mode: wk ? 'stroll' : 'stand', phase: stride(z + 0.3), armR: ARM.reach }), ch('lia', 'liaW', f, [VEN - 1.2, 0, 15.2], { expr: 'grin' })]; } });
// 13 · last words at the altar
add('plead', cut(60), cut(64) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX,
  [RC(VEN, cut(60), ...CU(PB, 2.1), 33), RC(VEN, A(61) - 3, CU(PB, 1.9)[0], CU(PB)[1], 33), RC(VEN, A(61) - 2, ...CU(PD, 2.2), 33), RC(VEN, A(62) - 3, CU(PD, 2.0)[0], CU(PD)[1], 33),
    RC(VEN, A(62) - 2, [0.0, 2.0, -1.4], [0.0, 1.85, ALT], 38), RC(VEN, mid(62), [0.0, 2.0, -1.7], [0.0, 1.85, ALT], 38), RC(VEN, mid(62) + 1, [0.0, 2.0, -1.6], [0.0, 1.85, ALT], 38), RC(VEN, A(63) - 3, [0.0, 2.0, -1.9], [0.0, 1.85, ALT], 38),
    RC(VEN, A(63) - 2, ...CU(PB, 2.0), 33), RC(VEN, cut(64), CU(PB, 1.8)[0], CU(PB)[1], 33)], {
  span: 14, dof: (f) => (f < A(61) - 2 || f >= A(63) - 2 ? { c: 6, pt: [PB[0], 2.05, PB[2]] } : f < A(62) - 2 ? { c: 6, pt: [PD[0], 2.05, PD[2]] } : { c: 3, pt: [VEN, 2, ALT] }),
  act: (f, S) => { const L = [...crowd(f, 'nervous'), ...VA(f, { noMarco: 1, bea: f < A(63) ? 'cry' : 'cry', bArm: f > A(62) + 40 ? ARM.hold : ARM.reach, bProp: f > A(62) + 40 ? 'envelope' : 'none', dan: f < A(62) ? 'sad' : 'determined', dArm: f >= A(62) && f < A(62) + 40 ? ARM.present : ARM.hang, dProp: f >= A(62) && f < A(62) + 40 ? 'envelope' : null }), tears('tb2', f, [PB[0], 0.3, PB[2] + 0.05])];
    L.push(screenCard(S, f, 'doc3', mid(62) + 1, A(63) - 3, { t: 0.4, sz: 0.66, res: [600, 800], key: 'cc' + q(win(f, mid(62) + 20, mid(62) + 30), 0.1), draw: (g) => drawDoc(g, 'cancel', win(f, mid(62) + 20, mid(62) + 30)) }));
    return L; } });
add('quiet', cut(64), cut(65) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(64), ...CU(PD, 2.0), 32), RC(VEN, cut(65), CU(PD, 1.7)[0], CU(PD)[1], 32)], {
  span: 14, dof: dofOn(6, [PD[0], 2.05, PD[2]]), act: (f) => [...crowd(f, 'nervous'), ...VA(f, { noMarco: 1, bea: 'cry', bProp: 'envelope', dan: 'smile' })] });
// 14 · the celebration
const bannerY = (f) => 7.5 - 4.0 * back(win(f, A(65) + Math.round((Bn(65) - A(65)) * 0.62), A(65) + Math.round((Bn(65) - A(65)) * 0.62) + 14));
add('party', cut(65), cut(66) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(65), [0.6, 1.9, -0.8], [0.7, 2.2, ALT - 1], 40), RC(VEN, A(65) + Math.round((Bn(65) - A(65)) * 0.62), [0.3, 2.3, 2.0], [0.3, 2.8, ALT - 1], 46), RC(VEN, Bn(65), [0.0, 2.4, 5.0], [0, 3.0, ALT - 1], 46)], {
  span: 16, act: (f, S) => { const k = f > A(65) + (Bn(65) - A(65)) * 0.62; return [...crowd(f, k ? 'grin' : 'curious'), ...VA(f, { noMarco: 1, noBea: 1, dan: k ? 'proud' : 'grin', dArm: k ? ARM.cheer : ARM.mic ?? ARM.holdHi, dProp: k ? null : 'mic', dArmL: k ? ARM.cheer : undefined }),
    k ? screenCard(S, f, 'conf', A(65) + (Bn(65) - A(65)) * 0.62, Bn(65) + 30, { t: 0.2, sz: 1.2, res: [540, 960], key: 'cf' + (f % 90), draw: (g) => drawConfetti(g, (f % 90) / 30), pop: false }) : null]; } });
add('cheer', cut(66), cut(68) - 1, 'venue', 'lab', [VEN, 1, 0], VENFX, [RC(VEN, cut(66), [0.6, 3.0, -7.2], [0, 0.9, 3], 50), RC(VEN, Bn(67), [-0.6, 4.2, -7.6], [0, 1.2, 4], 54)], {
  span: 18, act: (f, S) => [...crowd(f, (i) => (i === G3 ? (talking('g3', f) && flap(f) ? 'laugh_t' : 'laugh') : i % 2 ? 'grin' : 'laugh'), { stand: true, cheer: true }), ch('dan', 'danW', f, [VEN + 0.9, 0.3, -5.0], { expr: 'proud', armR: ARM.cheer, armL: ARM.cheer }),
    screenCard(S, f, 'conf2', cut(66), cut(68), { t: 0.2, sz: 1.2, res: [540, 960], key: 'cf' + (f % 90), draw: (g) => drawConfetti(g, (f % 90) / 30), pop: false })] });
// 15 · three months later: two D-Motors, sunset
const XD = [EXT + 4.2, 0, 1.4], XL = [EXT + 5.2, 0, 1.5];
add('later', cut(68), cut(69) - 1, 'ext', 'golden', [EXT, 1, 0], GOLD, [RC(EXT, cut(68), [0, 4.2, 26], [0, 3.4, -2], 52), RC(EXT, Bn(68), [4.6, 2.4, 10.5], [5.0, 2.4, 0], 42)], {
  span: 24, act: (f, S) => [ch('dan', 'dan', f, XD, { expr: 'proud', armR: f > mid(68) ? ARM.cheer : ARM.hip, armL: ARM.hip }),
    screenCard(S, f, 'ttl2', cut(68), A(68) + 80, { t: 0.3, dy: 0.32, sz: 0.24, res: [1000, 500], key: 't2', draw: (g) => drawTitle(g, '3 BUWAN', 'makalipas…', '#ffffff') })] });
add('coffee', cut(69), cut(72) - 1, 'ext', 'golden', [EXT, 1, 0], GOLD, [RC(EXT, cut(69), [4.7, 1.9, 5.6], [4.7, 1.6, 1.4], 38), RC(EXT, A(70) - 3, [4.7, 1.85, 4.9], [4.7, 1.65, 1.4], 36), RC(EXT, A(70) - 2, [4.4, 1.9, 4.0], [4.3, 1.8, 1.4], 34), RC(EXT, A(71) - 3, [4.4, 1.9, 3.8], [4.3, 1.8, 1.4], 34), RC(EXT, A(71) - 2, [5.1, 1.9, 4.0], [5.15, 1.8, 1.5], 34), RC(EXT, cut(72), [5.1, 1.9, 3.8], [5.15, 1.8, 1.5], 34)], {
  span: 14, dof: (f) => (f >= A(70) - 2 ? { c: 6, pt: f < A(71) - 2 ? [XD[0], 1.8, XD[2]] : [XL[0], 1.8, XL[2]] } : { c: 0 }),
  act: (f) => { const xl = walkX(f, cut(69), A(69) + 40, EXT + 9, XL[0]), wk = walking(f, cut(69), A(69) + 40);
    return [ch('dan', 'dan', f, XD, { expr: E('dan', f < A(70) ? 'smile' : 'laugh', f), armR: f > A(69) + 70 ? ARM.hold : ARM.hip, propR: f > A(69) + 70 ? 'coffee' : null }),
      ch('lia', 'lia', f, [xl, 0, XL[2]], { expr: E('lia', f < A(71) ? 'sly' : 'love', f), mode: wk ? 'stroll' : 'stand', phase: stride(xl), facing: wk ? -1 : 0, armR: ARM.hold, propR: 'coffee', armL: f < A(69) + 70 ? ARM.present : ARM.hang, propL: f < A(69) + 70 ? 'coffee' : null }),
      icon('h7', 'heart', f, A(71), cut(72), [EXT + 4.7, 2.7, 1.5], 0.34)]; } });
add('end', cut(72), TOTAL - 1, 'ext', 'golden', [EXT, 1, 0], GOLD, [RC(EXT, cut(72), [4.7, 1.8, 4.6], [4.7, 1.6, 1.4], 38), RC(EXT, Bn(72), [0, 4.5, 26], [0, 3.6, -4], 52), RC(EXT, TOTAL, [0, 5.0, 29], [0, 4.0, -4], 52)], {
  span: 26, act: (f, S) => [ch('dan', 'dan', f, XD, { expr: 'smile', armR: ARM.hold, propR: 'coffee' }), ch('lia', 'lia', f, XL, { expr: 'love', armR: ARM.hold, propR: 'coffee' }),
    screenCard(S, f, 'wakas', Bn(72) + 5, TOTAL, { t: 0.3, dy: 0.25, sz: 0.26, res: [1000, 500], key: 'w', draw: (g) => drawTitle(g, 'WAKAS', 'hindi na uto-uto ✓') })] });

SHOTS.sort((a, b) => a.a - b.a);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[cut(2), 'whip'], [cut(4), 'zoom'], [cut(7), 'whip'], [cut(11), 'dive'], [cut(17), 'whip'], [cut(23), 'zoom'], [cut(27), 'whip'], [cut(32), 'whip'], [cut(36), 'iris'],
  [A(44) + 4, 'punch'], [cut(47), 'zoom'], [cut(51), 'punch'], [Bn(55) - 6, 'punch'], [A(57), 'punch'], [cut(65), 'zoom'], [cut(68), 'iris'], [cut(72), 'zoom']];
export const FLASHES = [[cut(36), 0], [A(48), 6], [A(50), 6]];
export const worldAt = (f) => { const S = shotAt(f);
  const scr = f < A(47) ? ['title', 0] : f < A(50) - 10 ? ['wave', win(f, A(48), Bn(48))] : ['video', 0];
  return { screen: scr, banner: bannerY(f), doors: S.id === 'wife' || S.id === 'asawa' || S.id === 'laugh' ? 1 : S.id === 'marcoRun' ? ss(win(f, Bn(55) - 8, Bn(55))) : 0, ribbon: f > mid(68) ? 1 : 0, hood: 1 }; };
export const actorsAt = (f) => { const S = shotAt(f); return S.act(f, S).filter(Boolean); };
export const lookAt = (f) => { let flash = 0; for (const [a, n] of FLASHES) if (n && f >= a && f < a + n) flash = Math.max(flash, 1 - (f - a) / n); return { flash }; };
