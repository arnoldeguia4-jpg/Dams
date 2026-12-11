// "Saan Nagsimula ang Balut?": shots, cameras, actors, props and 2D overlays keyed to narrator lines (timing.js), 30 fps.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const ST = X.street, LK = X.lake, PT = X.pateros, BL = X.balutan, TB = X.table, CN = X.china;
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = yaw / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), mode: f > fa && f < fb ? 'walk' : 'stand', phase: s / strideM };
};
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const G = 0.15; // sidewalk height

// ================= HOOK (night street) =================
const V0 = [ST + 5.5, 0, -1.4], V1 = [ST + 1.6, 0, 1.2];
SH('vendor', 0, 'street', 'night', [C(0, [ST + 1.2, 1.25, 4.8], [ST + 4.8, 1.3, -0.9], 40), C(A(2) - 6, [ST + 0.1, 1.4, 4.2], [ST + 1.8, 1.35, 1.0], 36)]);
SH('buy', A(2) - 6, 'street', 'night', [C(A(2) - 6, [ST + 0.2, 1.45, 5.2], [ST + 1.2, 1.1, 1.1], 40), C(at(2, 0.55), [ST + 0.4, 1.4, 4.6], [ST + 1.2, 1.1, 1.1], 38)]);
TKS('anaq', at(2, 0.55), 'street', 'night', 'ana', 70, 1.25, 1.05, { dy: 0.0 });
SH('title', A(3) - 4, 'street', 'night', [C(A(3) - 4, [ST + 1.0, 1.3, 4.6], [ST + 1.3, 1.1, 0.9], 40), C(A(4) - 10, [ST + 1.0, 2.6, 7.5], [ST + 1.3, 1.4, 0.9], 44)]);
// ================= ANO ANG BALUT =================
SH('what', A(4) - 10, 'balutan', 'inside', [C(A(4) - 10, [BL + 1.6, 1.7, 1.6], [BL + 0.2, 0.9, -2.6], 40), C(A(5) - 8, [BL + 0.9, 1.5, 0.6], [BL - 0.6, 0.9, -2.6], 36)], { dof: () => ({ c: 6, pt: [BL - 1.2, 0.9, -2.6] }) });
SH('boil', A(5) - 8, 'table', 'resto', [C(A(5) - 8, [TB - 1.6, 1.9, 2.0], [TB - 3.2, 1.2, -1.0], 40), C(at(5, 0.45), [TB - 1.9, 1.75, 1.4], [TB - 3.2, 1.25, -1.0], 38)]);
TKS('sip0', at(5, 0.45), 'table', 'resto', 'jun', 10, 1.3, 1.05);
TKS('word', A(6) - 4, 'table', 'resto', 'ana', -12, 1.55, 1.25, { dy: 0.1, up: 0.0 });
// ================= SAAN NAGSIMULA (China -> Laguna de Bay) =================
SH('china', A(7) - 10, 'china', 'golden', [C(A(7) - 10, [CN + 0.8, 3.6, 7.5], [CN + 0.4, 1.6, -3], 42), C(at(7, 0.5), [CN + 0.9, 1.9, 3.4], [CN + 0.8, 1.15, -1.6], 38)], { fx: { warm: 0.25 } });
TKS('maodan', at(7, 0.5), 'china', 'golden', 'lao', 8, 1.5, 1.25, { dy: 0.12, up: -0.02, fx: { warm: 0.25 } });
SH('voyage', A(8) - 8, 'lake', 'oldday', [C(A(8) - 8, [LK - 4, 2.2, 14], [LK - 14, 1.0, 9], 42), C(A(9) - 8, [LK - 3, 2.0, 10], [LK - 9, 1.0, 6], 40)], { boat: [A(8) - 8, A(9) - 20] });
SH('ducks', A(9) - 8, 'lake', 'oldday', [C(A(9) - 8, [LK + 0.5, 0.6, 9.5], [LK + 0.5, 0.1, 4], 40), C(at(9, 0.5), [LK + 1.2, 0.7, 8.4], [LK + 0.5, 0.0, 4], 36), C(A(10) - 8, [LK - 2.6, 0.5, 3.6], [LK - 2.8, 0.0, 1.4], 38)]);
SH('lao', A(10) - 8, 'lake', 'oldday', [C(A(10) - 8, [LK - 1.2, 1.5, 5.6], [LK - 2.6, 1.1, 0.8], 40), C(at(10, 0.6), [LK - 1.6, 1.45, 4.2], [LK - 2.6, 1.15, 0.8], 36)]);
// ================= PATEROS =================
SH('arch', A(11) - 8, 'pateros', 'day', [C(A(11) - 8, [PT + 0.0, 1.6, 14], [PT, 2.6, -2.5], 44), C(at(11, 0.55), [PT + 0.3, 1.6, 11.5], [PT + 0.1, 2.5, -2.5], 44)]);
TKS('mano', at(11, 0.55), 'pateros', 'day', 'mano', 20, 1.4, 1.15, { dy: 0.05 });
SH('when', A(12) - 6, 'pateros', 'day', [C(A(12) - 6, [PT + 3.0, 1.0, 4.8], [PT + 2.6, 1.75, -1.0], 40), C(A(13) - 8, [PT + 3.1, 1.0, 4.2], [PT + 2.6, 1.8, -1.0], 38)]);
SH('capital', A(13) - 8, 'pateros', 'day', [C(A(13) - 8, [PT - 2, 1.6, 10.5], [PT - 2, 0.2, 3], 44), C(Bn(13), [PT + 1, 6.5, 13], [PT, 0.0, 2], 50)]);
SH('city', A(14) - 6, 'pateros', 'gloom', [C(A(14) - 6, [PT + 5.5, 2.4, 10], [PT, 1.2, 0], 46), C(at(14, 0.5), [PT + 4.5, 1.8, 8], [PT + 1, 0.6, 0], 44), C(A(15) - 6, [PT + 6.5, 1.4, 4.5], [PT + 3, 0.8, -0.5], 40)], { city: 1, away: [at(14, 0.45), A(15) - 6] });
SH('proud', A(15) - 6, 'pateros', 'day', [C(A(15) - 6, [PT + 0.4, 1.5, 13.5], [PT + 0.4, 2.4, -2.5], 44), C(A(16) - 8, [PT + 0.6, 1.5, 11.5], [PT + 0.8, 2.3, -2.5], 44)], { city: 1, clean: 1 });
// ================= PAANO GINAGAWA (balutan) =================
SH('pick', A(16) - 8, 'balutan', 'inside', [C(A(16) - 8, [BL + 1.3, 2.1, 3.0], [BL, 1.2, 0.4], 40), C(A(17) - 6, [BL + 1.0, 2.0, 2.5], [BL, 1.25, 0.4], 38)]);
SH('ipa', A(17) - 6, 'balutan', 'inside', [C(A(17) - 6, [BL - 2.4, 1.9, 0.6], [BL - 3.6, 0.85, -2.6], 40), C(at(17, 0.55), [BL - 3.0, 1.55, -0.6], [BL - 3.6, 0.85, -2.6], 36), C(A(18) - 6, [BL - 3.4, 1.45, -1.2], [BL - 3.6, 0.88, -2.6], 34)]);
SH('silaw', A(18) - 6, 'balutan', 'inside', [C(A(18) - 6, [BL + 1.0, 2.3, 2.8], [BL, 1.35, 0.3], 38), C(at(18, 0.6), [BL + 0.6, 2.15, 2.2], [BL, 1.4, 0.3], 34)], { candle: 1, fx: { vig: 0.55 } });
SH('vs', A(19) - 4, 'balutan', 'inside', [C(A(19) - 4, [BL + 0.2, 1.6, 2.2], [BL, 1.3, 0.9], 30), C(A(20) - 6, [BL + 0.05, 1.55, 1.8], [BL, 1.3, 0.9], 26)], { candle: 1, fx: { vig: 0.6 }, dof: () => ({ c: 10, pt: [BL, 1.3, 0.2] }) });
SH('days', A(20) - 6, 'balutan', 'inside', [C(A(20) - 6, [BL + 3.6, 1.9, 0.6], [BL + 3.6, 0.85, -2.6], 40), C(A(21) - 8, [BL - 1.0, 1.7, 0.4], [BL - 1.2, 0.85, -2.6], 40)], { dof: () => ({ c: 5, pt: [BL + 1.2, 0.9, -2.6] }) });
// ================= PAANO KAININ (table) =================
SH('table', A(21) - 8, 'table', 'resto', [C(A(21) - 8, [TB + 0.2, 1.6, 3.4], [TB, 0.95, -0.6], 40), C(A(22) - 4, [TB + 0.1, 1.45, 2.6], [TB, 1.0, -0.6], 38)]);
TKS('tap', A(22) - 4, 'table', 'resto', 'jun', 0, 2.2, 1.9, { dy: -0.22, up: 0.05 });
TKS('sip', A(23) - 4, 'table', 'resto', 'jun', 18, 1.3, 1.05, { dy: -0.02 });
TKS('peel', A(24) - 4, 'table', 'resto', 'ana', -22, 2.0, 1.7, { dy: -0.2, up: 0.05 });
SH('bato', A(25) - 4, 'table', 'resto', [C(A(25) - 4, [TB + 0.0, 1.35, 2.2], [TB, 1.05, -0.7], 38), C(A(26) - 6, [TB + 0.0, 1.35, 1.9], [TB, 1.05, -0.7], 36)]);
// ================= SUSTANSYA =================
SH('nutri', A(26) - 6, 'table', 'resto', [C(A(26) - 6, [TB + 0.6, 1.3, 2.8], [TB, 0.9, -0.6], 42), C(A(27) - 4, [TB - 0.4, 1.3, 2.6], [TB, 0.9, -0.6], 42)]);
TKS('warn', A(27) - 4, 'table', 'resto', 'ana', -10, 1.9, 1.6, { dy: 0.15, up: -0.05 });
TKS('myth', A(28) - 4, 'table', 'resto', 'jun', 10, 2.1, 1.8, { dy: 0.2, up: -0.05 });
// ================= IBANG BANSA =================
SH('asia', A(29) - 8, 'china', 'golden', [C(A(29) - 8, [CN - 2, 2.0, 8], [CN + 0.8, 1.6, -4], 44), C(A(31) - 6, [CN + 3, 2.4, 7], [CN + 0.8, 1.6, -4], 44)], { fx: { warm: 0.25 } });
SH('tourist', A(31) - 6, 'street', 'night', [C(A(31) - 6, [ST + 3.0, 1.6, 4.8], [ST + 1.5, 1.3, 0.8], 40), C(at(31, 0.5), [ST + 2.8, 1.6, 4.0], [ST + 1.5, 1.35, 0.8], 36)]);
// ================= BAKIT SA GABI =================
SH('night', A(32) - 6, 'street', 'night', [C(A(32) - 6, [ST - 6, 3.2, 7], [ST + 0, 1.2, -1], 44), C(A(33), [ST - 3.5, 2.4, 6], [ST + 1, 1.2, -1], 42)]);
SH('home', A(33), 'street', 'night', [C(A(33), [ST - 3.5, 2.4, 6], [ST + 1, 1.2, -1], 42), C(A(34) - 6, [ST - 1.0, 1.5, 4.0], [ST + 1.2, 1.3, 0.2], 38)]);
TKS('ambo', A(34) - 6, 'street', 'night', 'mang', -35, 1.45, 1.15, { dy: 0.02 });
SH('cta', A(35) - 6, 'street', 'night', [C(A(35) - 6, [ST + 0.6, 1.4, 3.6], [ST + 1.2, 1.1, 0.4], 40), C(TOTAL - 1, [ST + 0.6, 3.5, 8.5], [ST + 1.2, 1.3, 0.4], 46)]);

const LSPAN = { street: [[ST, 0, 0], 12], lake: [[LK, 0, 2], 16], pateros: [[PT, 0, 1], 16], balutan: [[BL, 0, -1], 7], table: [[TB, 0, 0], 6], china: [[CN, 0, -2], 12] };
SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; s.at = LSPAN[s.set][0]; s.span = LSPAN[s.set][1]; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(4) - 10, 'zoom'], [A(5) - 8, 'whip'], [A(7) - 10, 'iris'], [A(8) - 8, 'whip'], [A(11) - 8, 'zoom'], [A(14) - 6, 'whip'], [A(16) - 8, 'iris'], [A(21) - 8, 'zoom'], [A(26) - 6, 'whip'], [A(29) - 8, 'zoom'], [A(31) - 6, 'whip'], [A(32) - 6, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 40)) / 36) });
export const worldAt = (f) => { const S = shotAt(f); return { city: !!S.city, cleanCity: !!S.clean, duckAway: S.away ? ss(win(f, ...S.away)) : 0, boatIn: S.boat ? ss(win(f, ...S.boat)) : 1, candle: !!S.candle, lampK: 1 }; };

// ---------------- overlays (2D explainer graphics, top band; never over a face) ----------------
const O = (a, b, k, o = {}) => ({ a, b, k, ...o });
export const OVERLAYS = [
  O(8, A(2) - 8, 'tag', { t: 'BALUUUT! PENOY!', y: 250, col: '#e0503a', px: 70 }),
  O(A(3) - 2, A(4) - 12, 'title', { t1: 'SAAN NAGSIMULA', t2: 'ANG BALUT?', y: 300, px: 120 }),
  O(A(4), A(5) - 10, 'egg', { y: 560 }),
  O(at(5, 0.55), A(6) - 6, 'tag', { t: 'MAY SABAW SA LOOB!', y: 260, col: '#3a7ac0' }),
  O(A(6), A(7) - 12, 'word', { y: 420 }),
  O(A(7), at(7, 0.48), 'tag', { t: 'CHINA', y: 230, col: '#c8282a', px: 80 }),
  O(at(7, 0.52), A(8) - 10, 'card', { head: 'MAODAN', hc: '#c8282a', lines: ['"ITLOG NA MAY BALAHIBO"'], y: 140, px: 58 }),
  O(A(8), A(9) - 10, 'map', { mode: 'china', y: 120 }),
  O(at(9, 0.4), A(10) - 10, 'tag', { t: 'KUHOL AT SUSO = PAGKAIN NG ITIK', y: 240, col: '#2a9a4a', px: 54 }),
  O(at(10, 0.15), A(11) - 10, 'card', { head: 'LAO CHUY', hc: '#c8282a', lines: ['TSINONG TAGA-FUZHOU', 'IKA-18 SIGLO (1700s)'], y: 130, px: 56, cols: ['#1d1420', '#e0503a'] }),
  O(at(11, 0.6), A(12) - 8, 'tag', { t: 'PATO  >  PATEROS', y: 250, col: '#f2c230', tc: '#1d1420', px: 74 }),
  O(A(12), A(13) - 10, 'timeline', { y: 320 }),
  O(at(13, 0.2), A(14) - 8, 'counter', { y: 250 }),
  O(at(14, 0.1), A(15) - 8, 'tag', { t: 'LUMIPAT SA PROBINSYA', y: 240, col: '#5a6478', px: 60 }),
  O(at(15, 0.35), A(16) - 10, 'tag', { t: 'IPINAGMAMALAKI PA RIN!', y: 250, col: '#e0503a', px: 62 }),
  O(A(16), A(17) - 8, 'step', { n: 1, t: 'ITLOG NA MAY BINHI', y: 230 }),
  O(A(17), A(18) - 8, 'step', { n: 2, t: 'PAINITIN SA IPA', y: 230 }),
  O(at(17, 0.45), A(18) - 8, 'tag', { t: 'IPA = BALAT NG PALAY', y: 420, col: '#c9a052', tc: '#fff', px: 52 }),
  O(A(18), A(19) - 6, 'step', { n: 3, t: 'PAGSISILAW', y: 230 }),
  O(A(19), A(20) - 8, 'vs', { y: 560 }),
  O(A(20), at(20, 0.62), 'days', { y: 380 }),
  O(at(20, 0.66), A(21) - 10, 'card', { head: 'BALUT SA PUTI', hc: '#3a7ac0', lines: ['MAS BATA, NAKABALOT PA SA PUTI'], y: 150, px: 50 }),
  O(at(21, 0.25), A(22) - 6, 'title', { t1: 'PAANO KAININ?', y: 280, px: 120 }),
  O(A(22), A(23) - 6, 'step', { n: 1, t: 'TAPIKIN ANG MALAPAD NA DULO', y: 230 }),
  O(A(23), A(24) - 6, 'step', { n: 2, t: 'ASIN + HIGUPIN ANG SABAW', y: 230 }),
  O(A(24), A(25) - 6, 'step', { n: 3, t: 'DILAW, SISIW, SUKA AT SILI', y: 230 }),
  O(A(25), A(26) - 8, 'step', { n: 4, t: '"BATO"? OKAY LANG!', y: 230 }),
  O(A(26), A(27) - 6, 'nutri', { y: 330 }),
  O(A(27), A(28) - 6, 'warn', { y: 150 }),
  O(A(28), A(29) - 10, 'myth', { y: 330 }),
  O(A(29), A(31) - 8, 'map', { mode: 'asia', y: 120 }),
  O(at(31, 0.45), A(32) - 8, 'tag', { t: 'HAMON SA MGA TURISTA!', y: 250, col: '#7a4ab0', px: 62 }),
  O(at(32, 0.15), A(33) - 2, 'tag', { t: 'BAKIT SA GABI?', y: 260, col: '#3a7ac0', px: 80 }),
  O(A(35), TOTAL - 1, 'cta', { y: 270 }),
];

// ---------------- actors ----------------
const vendorAt = (f) => { const w = path(f, 0, A(2) - 14, [V0, V1], 1.05); return w; };
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  if (set === 'street') {
    if (id === 'vendor' || id === 'buy' || id === 'anaq' || id === 'title') {
      const w = vendorAt(f), shout = f >= 4 && f < A(2) - 8;
      const m = add({ c: 'mang', ...w, seed: 2, ex: shout ? 'laugh' : 'smile', talk: shout ? f : false, armR: 'carry', armL: shout && w.mode === 'stand' ? 'mouth' : 'hold', head: shout ? [0, -12, 0] : breath(f, 1) });
      if (f >= A(2) - 14) { m.ry = -60; m.armL = f >= at(2, 0.15) && f < at(2, 0.5) ? 'offer' : 'hold'; }
      add({ p: 'bk', on: 'mang', part: 'hand', side: 1, off: [0.08, -0.2, 0.02], follow: true });
      if (m.armL !== 'offer') add({ p: 'lamp', on: 'mang', part: 'hand', side: -1, off: [0, -0.12, 0.03], follow: true, li: 0.8 });
      const AN = [ST + 0.55, 0, 1.55];
      const anaIn = f >= A(2) - 30;
      if (anaIn) { const wa = path(f, A(2) - 30, A(2) + 4, [[ST - 1.6, 0, 2.4], AN], 0.9); const has = f >= at(2, 0.45);
        add({ c: 'ana', ...wa, ry: wa.mode === 'walk' ? wa.ry : 115, seed: 5, ex: f >= at(2, 0.6) ? 'shock' : 'smile', armR: has ? 'hold' : f >= at(2, 0.2) ? 'reach' : undefined, armL: wa.mode === 'walk' ? undefined : 'relax', head: has ? [0, -14, 8] : [10, 4, 0], gaze: has ? [0, -0.5] : [0, 0] });
        if (has) add({ p: 'egg', on: 'ana', part: 'hand', side: 1, off: [0, -0.06, 0.06], follow: true }); }
      if (id === 'vendor') for (let i = 0; i < 2; i++) { const wc = path(f, 0, A(2), [[ST - 6 + i * 2, G, -3.0 - i * 0.5], [ST - 10 + i * 2, G, -3.0 - i * 0.5]], 1.1); add({ c: 'x' + i, ...wc, seed: 20 + i, ex: 'neutral' }); }
      return L;
    }
    if (id === 'tourist') {
      add({ c: 'mang', x: ST + 2.2, y: 0, z: 0.4, ry: -70, seed: 2, ex: 'laugh', armR: 'carry', armL: 'open', head: breath(f, 1) });
      add({ p: 'bk', on: 'mang', part: 'hand', side: 1, off: [0.08, -0.2, 0.02], follow: true }); add({ p: 'lamp', at: [ST + 2.0, 0.0, 1.0], li: 0.8 });
      const k = f >= at(31, 0.45); add({ c: 'tour', x: ST + 1.1, y: 0, z: 0.9, ry: 60, seed: 7, ex: k ? 'grin' : 'shock', armR: k ? 'wave' : 'mouth', armL: 'relax', head: k ? [0, 5, 0] : [0, -6, 0] });
      if (!k) add({ p: 'eggO', on: 'tour', part: 'hand', side: 1, off: [0, -0.04, 0.06], follow: true });
      add({ c: 'ana', x: ST + 0.3, y: 0, z: 1.5, ry: 80, seed: 5, ex: 'laugh', armL: 'clap', armR: 'clap', head: [10, 0, 0] });
      return L;
    }
    // night: commuters walking home, vendor moving among them
    const vx = path(f, A(32) - 6, A(34) - 10, [[ST - 3.5, 0, 0.6], [ST + 1.6, 0, 0.6]], 1.05);
    const stop = id === 'ambo' || id === 'cta';
    const m = add({ c: 'mang', ...(stop ? { x: ST + 1.6, y: 0, z: 0.6, ry: 0, mode: 'stand' } : vx), seed: 2, ex: 'smile', armR: 'carry', armL: 'hold', head: breath(f, 1) });
    if (id === 'cta') { m.armL = 'wave'; m.ex = 'laugh'; }
    add({ p: 'bk', on: 'mang', part: 'hand', side: 1, off: [0.08, -0.2, 0.02], follow: true });
    if (id !== 'cta') add({ p: 'lamp', on: 'mang', part: 'hand', side: -1, off: [0, -0.12, 0.03], follow: true, li: 0.8 }); else add({ p: 'lamp', at: [ST + 2.2, 0.0, 1.0], li: 0.8 });
    for (let i = 0; i < 4; i++) { const z = -3.0 + (i % 2) * -0.6, x0 = ST + 8 - i * 3.2, buy = id !== 'night' && i === 1;
      const wc = buy ? { x: ST + 2.4, y: 0, z: 1.1, ry: -100, mode: 'stand' } : { ...path(f, A(32) - 6 - i * 20, TOTAL, [[x0, G, z], [x0 - 16, G, z]], 1.1), y: G };
      add({ c: 'x' + i, ...wc, seed: 30 + i, ex: buy ? 'smile' : 'neutral', armR: buy ? 'reach' : undefined }); }
    return L;
  }
  if (set === 'table') {
    const AN = [TB - 0.42, 0, -0.78], JN = [TB + 0.42, 0, -0.78];
    if (id === 'boil') { add({ c: 'lola', x: TB - 2.35, y: 0, z: -1.15, ry: -90, seed: 4, ex: 'smile', armR: 'reach', armL: 'relax', head: [0, -18, 0] }); }
    const sit = { y: 0, mode: 'sit', seatH: 0.49, ry: 0 };
    const tEgg = id === 'tap' || id === 'sip' || id === 'sip0' || id === 'table' || id === 'nutri' || id === 'myth';
    const j = add({ c: 'jun', x: JN[0], z: JN[2], ...sit, seed: 6, ex: 'grin', armL: 'counter', armR: 'counter', head: breath(f, 3) });
    const a = add({ c: 'ana', x: AN[0], z: AN[2], ...sit, seed: 5, ex: 'smile', armL: 'counter', armR: 'counter', head: breath(f, 5) });
    if (id === 'sip0' || id === 'sip') { j.armR = [1.0, -0.1, 2.35, 0.35]; j.head = [0, 6, 0]; j.ex = 'laugh'; add({ p: 'eggO', on: 'jun', part: 'hand', side: 1, off: [0, 0.0, 0.05], follow: true }); if (id === 'sip') add({ p: 'salt', at: [TB + 0.55, 0.8, 0.05] }); }
    else if (id === 'tap' || id === 'table') { j.armR = 'hold'; j.armL = 'hold'; j.head = [0, -16, 0]; j.gaze = [0, -0.6]; j.ex = id === 'tap' ? 'grin' : 'laugh'; add({ p: 'egg', on: 'jun', part: 'hand', side: 1, off: [0, -0.06 + (id === 'tap' ? 0.01 * Math.abs(Math.sin(f * 0.6)) : 0), 0.05], follow: true }); }
    if (id === 'peel') { a.armR = 'hold'; a.ex = 'grin'; a.head = [0, -12, 0]; a.gaze = [0.2, -0.5]; add({ p: 'eggO2', on: 'ana', part: 'hand', side: 1, off: [0, -0.05, 0.05], follow: true }); add({ p: 'bowl', at: [TB - 0.25, 0.8, -0.2] }); }
    if (id === 'bato') { j.ex = 'laugh'; j.armL = 'chest'; a.ex = 'laugh'; a.armR = 'point'; a.head = [20, 0, 0]; }
    if (id === 'warn') { a.ex = 'stern'; a.armR = 'point'; a.head = [0, 4, 0]; }
    if (id === 'myth') { j.ex = 'proud'; j.armL = 'holdHi'; j.armR = 'holdHi'; a.ex = 'laugh'; a.head = [25, 0, 8]; }
    if (id === 'nutri') { a.ex = 'smile'; j.ex = 'smile'; j.armR = 'hold'; add({ p: 'egg', on: 'jun', part: 'hand', side: 1, off: [0, -0.06, 0.05], follow: true }); }
    if (id === 'word') { a.armR = 'hold'; a.ex = 'grin'; a.head = [0, -8, 0]; add({ p: 'egg2', on: 'ana', part: 'hand', side: 1, off: [0, -0.06, 0.06], follow: true }); }
    return L;
  }
  if (set === 'china') {
    if (id === 'asia') return L;
    const l = add({ c: 'lao', x: CN + 0.8, y: 0, z: -1.95, ry: 0, seed: 8, ex: 'smile', armL: 'counter', armR: 'counter', head: breath(f, 2) });
    if (id === 'maodan') { l.armR = 'offer'; l.ex = 'grin'; add({ p: 'egg', on: 'lao', part: 'hand', side: 1, off: [0, -0.05, 0.06], follow: true }); }
    for (let i = 0; i < 2; i++) { const wc = path(f, A(7) - 10 - i * 40, A(8), [[CN - 6 + i, 0, 0.6 + i * 0.8], [CN + 7 + i, 0, 0.6 + i * 0.8]], 1.1); add({ c: 'x' + (i + 2), ...wc, seed: 40 + i, ex: 'neutral' }); }
    return L;
  }
  if (set === 'lake') {
    if (id === 'voyage') { const k = ss(win(f, ...S.boat)), bx = LK - 9 - 14 * (1 - k), bz = 6 + 6 * (1 - k); add({ c: 'lao', x: bx - 0.5, y: 0.32 + Math.sin(f * 0.05) * 0.04, z: bz + 0.25, ry: 60, seed: 8, ex: 'smile', armR: 'point', armL: 'relax', head: [0, 6, 0] }); return L; }
    if (id === 'lao' || id === 'ducks') { const thr = Math.sin(f * 0.12) > 0.3; add({ c: 'lao', x: LK - 2.6, y: 0, z: 0.9, ry: 20, seed: 8, ex: 'smile', armR: thr ? 'reach' : 'hold', armL: 'hold', head: [0, -10, 0] }); add({ p: 'bk2', on: 'lao', part: 'hand', side: -1, off: [0, -0.2, 0.05], follow: true }); }
    return L;
  }
  if (set === 'pateros') {
    if (id === 'capital') return L;
    const sad = id === 'city';
    add({ c: 'mano', x: PT + 2.6, y: 0, z: -1.0, ry: sad ? 90 : 0, seed: 9, ex: sad ? 'sad' : id === 'when' ? 'neutral' : 'proud', armL: id === 'when' ? 'open' : sad ? 'relax' : 'hips', armR: id === 'when' ? 'open' : sad ? 'relax' : 'hips', head: id === 'when' ? [0, 0, 12 * Math.sin(f * 0.08)] : sad ? [0, -12, 0] : breath(f, 4), bow: sad ? 0.1 : 0 });
    return L;
  }
  if (set === 'balutan') {
    if (id === 'what' || id === 'days' || id === 'ipa' || id === 'vs') return L;
    const ho = id === 'silaw';
    const lo = add({ c: 'lola', x: BL, y: 0, z: 0.2, ry: 0, seed: 4, ex: ho ? 'neutral' : 'smile', armR: ho ? 'holdHi' : 'reach', armL: 'counter', head: ho ? [0, -6, 0] : [0, -18, 0], gaze: ho ? [0, -0.3] : [0, -0.6] });
    add({ p: 'egg', on: 'lola', part: 'hand', side: 1, off: [0, -0.05, 0.06], follow: true });
    return L;
  }
  return L;
};
