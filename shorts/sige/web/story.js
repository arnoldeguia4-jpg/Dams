// "Sige": shots, cameras, 3D actors, props and overlays keyed to the 33 lines (timing.js), 30 fps.
// Narrator (Kuya Pedro Penduko) is adult Migs; character lines lip-flap (SPK). Faces stay clear: overlays only in
// empty bands or full-screen inserts (notebook pages), characters keep space between them, hugs keep a clear gap.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const wrap = (a) => ((a + 540) % 360) - 180;
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const headTo = (pos, ry, to, f, s, lim = 32) => { const b = breath(f, s); return [clamp(wrap(face(pos, to) - ry), -lim, lim) + b[0], b[1], b[2]]; };
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = yaw / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, moving: f > fa && f < fb };
};
const MK = X.mkt, HX = X.house, HL = X.hall, RMX = X.room, OF = X.office;
const M = (p) => [MK + p[0], p[1], p[2]];   // market-local -> world
const Q = (p) => [HX + p[0], p[1], p[2]];   // house-local
const G = (p) => [HL + p[0], p[1], p[2]];   // graduation hall
const R = (p) => [RMX + p[0], p[1], p[2]];  // Manila room
const O = (p) => [OF + p[0], p[1], p[2]];   // Manila office
const fxOld = { sat: 0.7, warm: 0.42, vig: 0.42 };   // memories: warm, a little faded

// ----- places -----
const N_ST = [0, 0, -1.9];            // market: Nanay behind her fish counter (counter top 0.88)
const N_NB = [-0.7, 0, -1.9];         // market: Nanay at the notebook end of the counter
const B_ST = [2.6, 0, -1.9];          // market: Mang Ben behind his vegetables
const KID_C = [0.55, 0, -0.45];       // market: kid in front of the counter
const KID_S = [1.28, 0, -1.2];        // market: kid at the end of the counter (between the stalls)
const BED_S = [-1.81, 0, -1.18];      // house: Nanay sitting up in bed (mattress top 0.5), faces +z
const KNEEL = [-1.24, -0.45, -1.12];   // house: Migs kneeling at the bedside (legs below the floor line)
const STOOL_A = [-0.1, 0, -0.3], STOOL_B = [1.3, 0, -0.3];   // house: dinner stools (seat 0.45)

// ===== shots =====
// 1 hook: night market, grown-up Migs opens the old notebook under the bulb
SH('a_hook1', 0, 'mkt', 'mktN', [C(0, M([-0.6, 1.45, 1.2]), M([-0.7, 1.3, -1.9]), 40), C(at(1, 0.55), M([-0.65, 1.42, 0.5]), M([-0.7, 1.3, -1.9]), 36)], { fx: { vig: 0.5, warm: 0.2 } });
// 2-3 Nanay at the fish stall; "Sige."
SH('b_stall2', A(2) - 8, 'mkt', 'mkt', [C(A(2) - 8, M([0.6, 1.6, 2.6]), M([0.1, 1.3, -1.9]), 44), C(A(3) - 4, M([0.4, 1.5, 1.6]), M([0.0, 1.3, -1.9]), 40)], { fx: fxOld });
TKS('b_sige3', A(3) - 4, 'mkt', 'mkt', 'nanay', 0, 1.05, 0.95, { dy: -0.06, fov: 32, fx: fxOld });
// 4-6 the spelling-bee medal
SH('c_run4', A(4), 'mkt', 'mkt', [C(A(4), M([-0.9, 1.3, 2.0]), M([1.6, 0.9, -0.4]), 50), C(at(4, 0.7), M([-0.6, 1.3, 1.8]), M([0.9, 0.95, -1.1]), 48), C(A(5) - 1, M([-0.5, 1.3, 1.7]), M([0.7, 1.0, -1.3]), 46)], { fx: fxOld });
TKS('c_shout5', A(5) - 2, 'mkt', 'mkt', 'migsKid', -60, 1.0, 0.85, { dy: -0.06, fov: 34, fx: fxOld });
TKS('c_fish6', A(6) - 2, 'mkt', 'mkt', 'nanay', -18, 1.1, 0.95, { dy: -0.1, fov: 34, fx: fxOld });
// 7 she goes back to her notebook; the boy stands with his medal
SH('d_write7', A(7) - 4, 'mkt', 'mkt', [C(A(7) - 4, M([0.38, 1.5, 3.5]), M([0.38, 1.1, -1.5]), 50), C(at(7, 0.55), M([0.38, 1.48, 3.2]), M([0.38, 1.1, -1.5]), 50)], { fx: fxOld });
TKS('d_kid7', at(7, 0.55), 'mkt', 'mkt', 'migsKid', -55, 1.0, 0.85, { dy: -0.1, fov: 34, fx: fxOld });
// 8-9 Lola hangs the medal on the wall
SH('e_wall8', A(8), 'house', 'home', [C(A(8), Q([-0.2, 1.5, 1.4]), Q([0.0, 1.4, -1.45]), 42), C(A(9) - 1, Q([-0.1, 1.48, 1.2]), Q([0.0, 1.4, -1.45]), 40)], { fx: fxOld });
TKS('e_lola9', A(9) - 2, 'house', 'home', 'lolaI', 30, 1.05, 0.95, { dy: -0.06, fov: 34, fx: fxOld });
SH('e_two9', at(9, 0.62), 'house', 'home', [C(at(9, 0.62), Q([0.6, 1.35, 2.0]), Q([0.55, 1.1, -1.0]), 44), C(A(10) - 1, Q([0.6, 1.32, 1.8]), Q([0.55, 1.1, -1.0]), 42)], { fx: fxOld });
// 10 three in the morning out, eight at night home
SH('f_out10', A(10), 'house', 'night', [C(A(10), Q([-0.6, 1.4, 2.0]), Q([1.1, 1.1, 0.1]), 46), C(at(10, 0.5), Q([-0.4, 1.38, 1.8]), Q([1.3, 1.1, 0.3]), 44)], { fx: { ...fxOld, vig: 0.55 }, lampK: 0.7 });
SH('f_home10', at(10, 0.5), 'house', 'night', [C(at(10, 0.5), Q([0.3, 1.35, 2.2]), Q([1.35, 0.95, -0.2]), 44), C(A(11) - 1, Q([0.5, 1.3, 1.9]), Q([1.3, 0.95, -0.3]), 40)], { fx: { ...fxOld, vig: 0.5 } });
// 11 graduation with Lola; Nanay at the market
SH('g_grad11', A(11), 'hall', 'hall', [C(A(11), G([0.9, 2.05, -1.6]), G([0.9, 1.95, -6.3]), 42), C(at(11, 0.5), G([0.9, 2.0, -2.4]), G([0.9, 1.95, -6.3]), 38)], { fx: fxOld });
SH('g_mkt11', at(11, 0.62), 'mkt', 'mkt', [C(at(11, 0.62), M([0.2, 1.45, 1.4]), M([0.0, 1.3, -1.9]), 40), C(A(12) - 1, M([0.1, 1.42, 1.0]), M([0.0, 1.3, -1.9]), 36)], { fx: fxOld });
// 12-14 leaving for Manila: the bag of tuyo
SH('h_door12', A(12) - 4, 'house', 'home', [C(A(12) - 4, Q([0.92, 1.45, 3.2]), Q([0.92, 1.25, 0.45]), 54), C(A(13) - 1, Q([0.92, 1.42, 3.0]), Q([0.92, 1.25, 0.45]), 52)]);
TKS('h_baon13', A(13) - 2, 'house', 'home', 'nanay', 40, 1.05, 0.95, { dy: -0.06, fov: 34 });
SH('h_turn14', A(14) - 2, 'house', 'home', [C(A(14) - 2, Q([0.6, 1.5, 3.3]), Q([0.5, 1.2, 0.0]), 56), C(at(14, 0.58), Q([0.7, 1.48, 3.1]), Q([0.6, 1.2, 0.0]), 54)]);
SH('h_call14', at(14, 0.58), 'room', 'night', [C(at(14, 0.58), R([0.35, 1.3, 1.5]), R([0.35, 1.05, -0.85]), 40), C(A(15) - 7, R([0.35, 1.28, 1.3]), R([0.35, 1.05, -0.85]), 38)], { fx: { vig: 0.45 } });
TKS('h_ask15', A(15) - 6, 'mkt', 'mkt', 'nanay', 15, 1.05, 0.95, { dy: -0.06, fov: 34 });
// 16 promoted / sick / stopped calling
SH('i_promo16', A(16), 'office', 'lab', [C(A(16), O([0.75, 1.5, 3.0]), O([0.75, 1.35, 0.5]), 42), C(at(16, 0.3), O([0.75, 1.48, 2.6]), O([0.75, 1.35, 0.5]), 40)]);
SH('i_sick16', at(16, 0.3), 'room', 'night', [C(at(16, 0.3), R([0.35, 1.3, 1.5]), R([0.35, 1.0, -0.85]), 40), C(at(16, 0.55), R([0.35, 1.28, 1.3]), R([0.35, 1.0, -0.85]), 38)], { fx: { vig: 0.5, sat: 0.85 } });
SH('i_ignore16', at(16, 0.55), 'room', 'night', [C(at(16, 0.55), R([0.9, 1.35, 1.5]), R([0.35, 0.95, -0.7]), 42), C(A(17) - 1, R([0.8, 1.3, 1.2]), R([0.35, 0.95, -0.7]), 40)], { fx: { vig: 0.5, sat: 0.85 } });
// 17-18 Mang Ben calls
SH('j_ring17', A(17), 'room', 'night', [C(A(17), R([0.35, 1.3, 1.4]), R([0.35, 1.05, -0.85]), 40), C(A(18) - 1, R([0.35, 1.28, 1.1]), R([0.35, 1.05, -0.85]), 36)], { fx: { vig: 0.5 } });
TKS('j_ben18', A(18) - 2, 'mkt', 'mktE', 'benG', -15, 1.05, 0.95, { dy: -0.06, fov: 34 });
// 19-20 home: Nanay in bed with a bandaged foot
SH('k_bed19', A(19), 'house', 'home', [C(A(19), Q([0.3, 1.6, 1.6]), Q([-1.4, 0.8, -0.9]), 50), C(at(19, 0.72), Q([0.0, 1.55, 1.3]), Q([-1.45, 0.8, -0.95]), 46)]);
SH('k_up20', at(19, 0.72), 'house', 'home', [C(at(19, 0.72), Q([-1.3, 1.35, 1.2]), Q([-1.45, 1.1, -1.3]), 44), C(A(21) - 1, Q([-1.35, 1.32, 0.9]), Q([-1.5, 1.12, -1.3]), 40)]);
// 21 night market: clearing her stall, finding the notebook
SH('l_clear21', A(21) - 4, 'mkt', 'mktN', [C(A(21) - 4, M([0.9, 1.5, 2.4]), M([0.0, 1.2, -1.6]), 46), C(at(21, 0.55), M([0.4, 1.45, 1.8]), M([-0.5, 1.2, -1.7]), 42)], { fx: { vig: 0.5 } });
TKS('l_read21', at(21, 0.55), 'mkt', 'mktN', 'migs', 8, 1.05, 0.9, { dy: -0.12, fov: 34, fx: { vig: 0.5 } });
// 22-25 the notebook pages (full-screen insert); 3D keeps Migs reading behind it
TKS('m_pages22', A(22) - 10, 'mkt', 'mktN', 'migs', 0, 1.0, 0.9, { dy: -0.12, fov: 34, fx: { vig: 0.5 } });
// 26 Migs crying; 27 Mang Ben beside him
TKS('n_cry26', A(26) - 6, 'mkt', 'mktN', 'migs', -8, 1.0, 0.85, { dy: -0.06, fov: 34, fx: { vig: 0.5 } });
SH('n_ben27', A(27) - 4, 'mkt', 'mktN', [C(A(27) - 4, M([0.65, 1.5, 2.4]), M([0.65, 1.25, -1.9]), 46), C(at(27, 0.4), M([0.65, 1.48, 2.1]), M([0.65, 1.25, -1.9]), 44)], { fx: { vig: 0.45 } });
TKS('n_ben27b', at(27, 0.4), 'mkt', 'mktN', 'benG', -20, 1.05, 0.95, { dy: -0.06, fov: 34, fx: { vig: 0.45 } });
// 28-31 the hug
SH('o_in28', A(28) - 4, 'house', 'dawn', [C(A(28) - 4, Q([0.6, 1.5, 1.8]), Q([-0.6, 1.0, -0.6]), 48), C(at(28, 0.6), Q([0.2, 1.45, 1.5]), Q([-1.0, 1.0, -0.8]), 46)], { fx: { warm: 0.3 } });
SH('o_hug28', at(28, 0.6), 'house', 'dawn', [C(at(28, 0.6), Q([-1.3, 1.3, 1.1]), Q([-1.33, 1.05, -1.0]), 42), C(A(30) - 1, Q([-1.32, 1.28, 0.55]), Q([-1.33, 1.08, -1.0]), 38)], { fx: { warm: 0.3 } });
SH('o_hand30', A(30) - 2, 'house', 'dawn', [C(A(30) - 2, Q([-0.7, 1.45, 1.1]), Q([-1.3, 1.05, -0.9]), 46), C(A(31) - 4, Q([-0.8, 1.42, 0.8]), Q([-1.32, 1.08, -0.9]), 42)], { fx: { warm: 0.3 } });
TKS('o_sige31', A(31) - 4, 'house', 'dawn', 'nanayHm', 20, 0.95, 0.85, { dy: -0.06, fov: 32, fx: { warm: 0.32 } });
// 32 together at the stall; 33 together at the table
SH('p_stall32', A(32) - 8, 'mkt', 'mkt', [C(A(32) - 8, M([0.3, 1.55, 2.6]), M([0.15, 1.3, -1.9]), 44), C(A(33) - 1, M([0.3, 1.5, 2.1]), M([0.15, 1.3, -1.9]), 42)], { fx: { warm: 0.22 } });
SH('q_eat33', A(33) - 4, 'house', 'home', [C(A(33) - 4, Q([0.6, 1.5, 3.1]), Q([0.6, 1.0, -0.3]), 54), C(TOTAL, Q([0.6, 1.62, 3.5]), Q([0.6, 1.05, -0.3]), 54)], { fx: { warm: 0.3 } });
export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(2) - 8, 'iris'], [A(8), 'whip'], [A(10), 'zoom'], [A(11), 'whip'], [A(12) - 4, 'zoom'], [A(16), 'whip'], [A(19), 'zoom'], [A(21) - 4, 'iris'], [A(28) - 4, 'zoom'], [A(32) - 8, 'iris'], [A(33) - 4, 'zoom']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 40)) / 36) });

// ===== overlays =====
const DIARY = [
  [22, 'Agosto 2008', 'Spelling bee, first place. Hindi ako ngumiti, kasi naiiyak ako. Nakakahiya sa mga suki.'],
  [23, 'Marso 2015', 'Graduation, with honors. Hindi ako nakapunta. Huling hulog na ng tuition niya, kailangan kong magtinda.'],
  [24, 'Hunyo 2019', 'Lumuwas na. Ako mismo ang nagbilad ng tuyo niya. Sana masarap.'],
  [25, 'Setyembre 2024', 'Dalawang buwan nang hindi tumatawag. Okay lang. Basta nakakain siya.'],
];
export const OVERLAYS = [
  { a: at(1, 0.5), b: Bn(1) + 12, k: 'page', utang: true, rev: [0.15, 0.8] },
  { a: at(2, 0.3), b: at(2, 0.95), k: 'name', name: 'NANAY CORA', sub: 'tindera ng isda', col: '#2ac0c0', y: 1660 },
  { a: at(4, 0.72), b: Bn(4) + 4, k: 'name', name: 'MIGS', sub: 'Grade 3, ang nagkukwento', col: '#f2c230', y: 1660 },
  { a: A(9) + 4, b: at(9, 0.6), k: 'name', name: 'LOLA ISING', sub: 'ang lola ni Migs', col: '#f2a0b8', y: 1660 },
  { a: at(10, 0.04), b: at(10, 0.48), k: 'chip', text: '3:00 AM', col: '#9ab8ff', y: 300 },
  { a: at(10, 0.56), b: Bn(10), k: 'chip', text: '8:00 PM', col: '#f2c230', y: 300 },
  { a: at(16, 0.08), b: at(16, 0.28), k: 'bubble', who: 'NANAY', text: 'Nakakain ka na?', y: 260 },
  { a: at(16, 0.36), b: at(16, 0.53), k: 'bubble', who: 'NANAY', text: 'Nakakain ka na?', y: 260 },
  { a: at(16, 0.58), b: at(16, 0.8), k: 'call', name: 'NANAY', missed: true, y: 230 },
  { a: at(16, 0.8), b: A(17) - 2, k: 'chip', text: '2 BUWAN NA', col: '#ff8a8a', y: 300 },
  { a: A(17) + 4, b: A(18) - 4, k: 'call', name: 'MANG BEN', y: 230, pick: 0.75 },
  { a: A(18) + 2, b: at(18, 0.7), k: 'name', name: 'MANG BEN', sub: 'katabing tindero ng gulay', col: '#7ac04a', y: 1660 },
  ...DIARY.map(([id, date, text], i) => ({ a: A(id) - (i ? 8 : 10), b: i < 3 ? A(DIARY[i + 1][0]) - 9 : Bn(id) + 14, k: 'page', date, text, rev: [(8 + (i ? 0 : 2)) / Math.max(1, Bn(id) - A(id) + 18), 0.92], flipIn: i > 0 })),
  { a: at(32, 0.36), b: at(32, 0.68), k: 'means', l: '"SIGE"', r: '"MAHAL KITA"', y: 300 },
  { a: at(32, 0.7), b: Bn(32) + 6, k: 'means', l: '"NAKAKAIN KA NA?"', r: '"MISS NA KITA"', y: 300 },
  { a: at(33, 0.62), b: TOTAL, k: 'end', text: 'Sagutin mo ang tawag ni Nanay.', sub: 'At sabihin mo ang hindi niya masabi.', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = S.light === 'night' || S.light === 'mktN';
  const sickT = f >= A(19) && f < A(32);
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: S.set === 'house' && !night, motor: [-40, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: id === 'q_eat33', envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false,
    fish: S.light !== 'mktN', tarps: S.light === 'mktN' || S.light === 'mktE',
    nbStall: (id === 'a_hook1' && false) || id === 'b_stall2' || id === 'd_write7' || id === 'g_mkt11' || (id === 'l_clear21' && f < at(21, 0.42)),
    medalWall: S.set === 'house' && (f > at(8, 0.62)), sick: S.set === 'house' && sickT,
    lampK: S.lampK ?? (S.set === 'mkt' ? (night ? 1.7 : 0.8) : S.set === 'house' ? (night ? 1.3 : 0.6) : S.set === 'room' ? 1.5 : 0.7) }; };

// ===== actors =====
const SPK = { 3: 'nanay', 5: 'migsKid', 6: 'nanay', 9: 'lolaI', 13: 'nanay', 15: 'nanay', 18: 'benG', 20: 'nanayHm', 27: 'benG', 29: 'migs', 31: 'nanayHm' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const phoneEar = (c, side = 1) => prop('phone', c, 'hand', side, [-0.02 * side, 0.02, 0.0], { rx: 0, rz: 0.2 });
  const working = (o, k = 1) => { o.armL = [0.75, 0.15, 1.25 + 0.12 * Math.sin(f * 0.22 * k)]; o.armR = [0.8, 0.12, 1.2 + 0.14 * Math.sin(f * 0.27 * k + 1)]; o.head = [4 * Math.sin(f * 0.05), 18, 0]; o.lean = 0.12; return o; };
  const done = () => { for (const o of L) if (o.c && talking(o.c, f)) o.talk = f; return L; };

  // ---------------- MARKET ----------------
  if (set === 'mkt') {
    const benAt = (o = {}) => { const b = stand('benG', M(B_ST), -10, { seed: 6, ex: 'smile', ...o }); return b; };
    if (id === 'a_hook1') {   // adult Migs behind the covered counter, the old notebook open in his hands
      const mg = stand('migs', M(N_NB), 0, { seed: 3, ex: f < at(1, 0.4) ? 'neutral' : 'shock', armL: 'hold', armR: 'hold', lean: 0.05 }); mg.head = [0, 22, 0];
      prop('notebook', 'migs', 'hand', 1, [-0.1, 0.05, 0.06], { rx: -1.05 });
      return done();
    }
    if (id === 'b_stall2' || id === 'b_sige3' || id === 'g_mkt11' || id === 'h_ask15' || id === 'p_stall32') {
      const na = stand('nanay', M(N_ST), 0, { seed: 2, ex: 'neutral' });
      if (id === 'b_stall2') { working(na); if (f > at(2, 0.55)) { na.head = [0, 6, 0]; na.lean = 0.05; } benAt({ ex: 'smile', armL: 'hips' }).head = headTo(M(B_ST), -10, M(N_ST), f, 6); }
      if (id === 'b_sige3') { na.ex = 'neutral'; na.head = [0, 8, 0]; na.armL = [0.75, 0.15, 1.25]; na.armR = [0.8, 0.12, 1.2]; }
      if (id === 'g_mkt11') { working(na, 0.8); if (f > at(11, 0.8)) { na.armL = 'relax'; na.armR = 'chest'; na.ex = 'sad'; na.head = [-20, -4, 0]; na.lean = 0; } }
      if (id === 'h_ask15') { na.armR = 'phone'; na.ex = 'neutral'; na.head = [10, 4, 0]; phoneEar('nanay'); }
      if (id === 'p_stall32') {   // years later: both behind the counter, Mang Ben waving from his stall
        Object.assign(na, { x: M([-0.45, 0, 0])[0], ex: 'warm', armL: [0.75, 0.15, 1.3], armR: [0.8, 0.12, 1.25], head: headTo(M([-0.45, 0, -1.9]), 0, M([0.5, 1.4, -1.9]), f, 2, 25) });
        const mg = stand('migs', M([0.55, 0, -1.9]), -15, { seed: 3, ex: 'laugh' }); working(mg, 1.2); mg.head = [-18, 10, 0];
        if (f > at(32, 0.5)) { mg.ex = 'smile'; mg.head = headTo(M([0.55, 0, -1.9]), -15, M([-0.45, 1.3, -1.9]), f, 3); }
        const b = benAt({ ex: 'laugh', armR: f > at(32, 0.2) && f < at(32, 0.5) ? 'wave' : 'relax' }); b.x = M([2.75, 0, 0])[0];
      }
      return done();
    }
    if (id === 'c_run4' || id === 'c_shout5' || id === 'c_fish6') {
      const na = stand('nanay', M(N_ST), 0, { seed: 2 }); working(na);
      const k = id === 'c_run4' ? walk('migsKid', A(4) + 6, at(4, 0.72), [M([4.6, 0, 0.4]), M([2.2, 0, -0.2]), M(KID_S)], { seed: 4, ex: 'laugh', run: true, stride: 0.9, ry: -95, armRw: 'holdHi', armR: 'holdHi', lean: 0.1 })
        : stand('migsKid', M(KID_S), -95, { seed: 4, ex: 'laugh', armR: 'holdHi' });
      if (id === 'c_run4' && f > at(4, 0.72)) { k.ex = 'grin'; k.armR = 'holdHi'; k.armL = 'relax'; }
      if (id === 'c_shout5') { k.ex = 'laugh'; k.armR = 'hold'; k.armL = 'wave'; k.head = [0, -8, 4 * Math.sin(f * 0.3)]; }
      prop('medal', 'migsKid', 'hand', 1, [0, -0.02, 0.05]);
      if (id === 'c_fish6') { na.ex = 'neutral'; na.armR = 'offer'; na.armL = [0.75, 0.15, 1.25]; na.head = [0, 6, 0]; prop('fish', 'nanay', 'hand', 1, [0, 0.0, 0.08], { rx: 0, ry: 90 }); }
      return done();
    }
    if (id === 'd_write7' || id === 'd_kid7') {
      const na = stand('nanay', M(N_NB), 0, { seed: 2, ex: 'neutral', armL: [0.85, 0.2, 1.2], armR: [0.9, 0.12, 1.15 + 0.08 * Math.sin(f * 0.9)], lean: 0.16 }); na.head = [-8, 24, 0];
      const k = stand('migsKid', M(KID_S), -95, { seed: 4, ex: 'sad', armR: 'down', armL: 'relax' }); k.head = headTo(M(KID_S), -95, M([-0.7, 1.2, -1.9]), f, 4, 20);
      if (f > at(7, 0.3)) { k.head = [k.head[0], 14, 0]; }
      prop('medal', 'migsKid', 'hand', 1, [0, -0.06, 0.03]);
      return done();
    }
    if (id === 'j_ben18') { const b = benAt({ ex: 'sad', armR: 'phone' }); b.head = [0, 4, 0]; phoneEar('benG'); return done(); }
    if (id === 'l_clear21' || id === 'l_read21' || id === 'm_pages22' || id === 'n_cry26' || id === 'n_ben27' || id === 'n_ben27b') {
      const P = id === 'n_ben27' || id === 'n_ben27b' ? M([0.0, 0, -1.9]) : M(N_NB);
      if (id === 'l_clear21') {
        const mg = walk('migs', A(21) - 4, at(21, 0.32), [M([-2.2, 0, -0.3]), M([-1.4, 0, -0.5]), M([-1.3, 0, -1.9]), M(N_NB)], { seed: 3, ex: 'sad', ry: 0 });
        if (f > at(21, 0.32)) { mg.armL = 'hold'; mg.armR = 'hold'; mg.head = [0, 24, 0]; mg.lean = 0.12; }
        if (f > at(21, 0.42)) { mg.lean = 0.05; mg.head = [0, 20, 0]; mg.ex = 'neutral'; prop('notebook', 'migs', 'hand', 1, [-0.1, 0.05, 0.06], { rx: -1.05 }); }
        if (f > at(21, 0.75)) mg.ex = 'shock';
        return done();
      }
      const mg = stand('migs', P, 0, { seed: 3, ex: 'neutral', armL: 'hold', armR: 'hold', lean: 0.05 }); mg.head = [0, 20, 0];
      prop('notebook', 'migs', 'hand', 1, [-0.1, 0.05, 0.06], { rx: -1.05 });
      if (id === 'l_read21') mg.ex = f > at(21, 0.8) ? 'shock' : 'neutral';
      if (id === 'm_pages22') mg.ex = 'moved';
      if (id === 'n_cry26') { mg.ex = 'cry'; mg.head = [0, 12, 3 * Math.sin(f * 0.1)]; }
      if (id === 'n_ben27' || id === 'n_ben27b') {
        mg.ex = 'moved'; if (f > at(27, 0.3)) { mg.head = headTo(P, 0, M([1.3, 1.4, -2.0]), f, 3, 40); }
        const b = walk('benG', A(27) - 30, A(27) + 16, [M([2.6, 0, -2.3]), M([1.3, 0, -2.0])], { seed: 6, ex: 'sad', ry: -45 });
        if (f > A(27) + 16) { b.ex = f > at(27, 0.7) ? 'warm' : 'sad'; b.armL = 'relax'; b.armR = f > at(27, 0.55) ? 'open' : 'relax'; b.head = headTo([b.x, 0, b.z], -45, P, f, 6); }
      }
      return done();
    }
    return done();
  }

  // ---------------- HOUSE ----------------
  if (set === 'house') {
    if (id === 'e_wall8' || id === 'e_lola9' || id === 'e_two9') {
      const LP = Q([0.2, 0, -1.15]), KP = Q([0.95, 0, -0.75]);
      const lo = stand('lolaI', LP, id === 'e_wall8' ? -75 : 35, { seed: 5, ex: 'smile' });
      const k = stand('migsKid', KP, -40, { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' }); k.head = headTo(KP, -40, LP, f, 4, 30);
      if (id === 'e_wall8') { if (f < at(8, 0.62)) { lo.armL = 'reach'; prop('medal', 'lolaI', 'hand', -1, [0, -0.04, 0.04]); } else { lo.armL = 'relax'; lo.ex = 'proud'; } lo.head = [20, -6, 0]; }
      else { lo.ex = 'laugh'; lo.armL = 'open'; lo.armR = f > at(9, 0.5) ? 'chest' : 'open'; lo.head = headTo(LP, 40, KP, f, 5, 20); if (f > at(9, 0.62)) k.ex = 'smile'; }
      return done();
    }
    if (id === 'f_out10') {   // before dawn: Nanay leaves through the front door
      walk('nanay', A(10) + 4, at(10, 0.47), [Q([0.1, 0, -0.95]), Q([1.3, 0, 0.2]), Q([1.95, 0, 0.72])], { seed: 2, ex: 'neutral', ry: 90 });
      return done();
    }
    if (id === 'f_home10') {   // eight at night: home, tired, rubs her shoulder
      const fin = at(10, 0.72);
      if (f < fin) walk('nanay', at(10, 0.5) + 2, fin, [Q([1.95, 0, 0.72]), Q([1.5, 0, 0.3]), Q(STOOL_B)], { seed: 2, ex: 'sad', ry: -90 });
      else { const na = sit('nanay', Q(STOOL_B), -90, 0.45, { seed: 2, ex: 'sad', armL: 'counter', armR: 'chest', lean: 0.12 }); na.head = [0, 10, 4]; }
      return done();
    }
    if (id === 'h_door12' || id === 'h_baon13' || id === 'h_turn14') {
      const NP = Q([0.55, 0, 0.45]), MP = Q([1.3, 0, 0.55]);
      const mg = stand('migs', MP, -95, { seed: 3, ex: 'smile' }); mg.head = headTo(MP, -95, NP, f, 3);
      prop('bag', 'migs', 'spine', 1, [0, 0.02, -0.17]);
      const give = at(12, 0.62);
      if (id === 'h_turn14') {
        const na = walk('nanay', A(14) + 2, at(14, 0.45), [NP, Q([0.2, 0, -0.4]), Q([-0.6, 0, -0.95])], { seed: 2, ex: 'sad', ry: -140 });
        mg.ex = 'sad'; mg.head = headTo(MP, -95, [na.x, 0, na.z], f, 3, 40); mg.armR = 'hold'; prop('supot', 'migs', 'hand', 1, [0, -0.02, 0.03]);
        return done();
      }
      const na = stand('nanay', NP, 85, { seed: 2, ex: 'neutral' }); na.head = headTo(NP, 85, MP, f, 2, 25);
      if (f < give) { na.armR = f > at(12, 0.4) ? 'offer' : 'hold'; prop('supot', 'nanay', 'hand', 1, [0, -0.02, 0.03]); if (f > at(12, 0.4)) mg.armL = 'offer'; }
      else { mg.armR = 'hold'; prop('supot', 'migs', 'hand', 1, [0, -0.02, 0.03]); na.armR = 'relax'; }
      if (id === 'h_baon13') { na.ex = 'neutral'; na.head = [na.head[0], 6, 0]; }
      return done();
    }
    if (id === 'k_bed19') {   // Nanay lying in bed; Migs comes in from the door
      add({ c: 'nanayHm', x: Q(BED_S)[0], y: 0.6, z: -0.06, ry: 0, rx: -90, seed: 2, ex: 'sad', armL: 'down', armR: 'down', head: [0, 0, 0] });
      prop('bandage', 'nanayHm', 'foot', 1, [0, 0.0, 0.0]);
      const mg = walk('migs', A(19) + 4, at(19, 0.55), [Q([1.95, 0, 0.72]), Q([0.4, 0, 0.0]), Q([-1.05, 0, -1.45])], { seed: 3, ex: 'sad', ry: -100 });
      prop('bag', 'migs', 'spine', 1, [0, 0.02, -0.17]);
      if (f > at(19, 0.55)) { mg.ex = 'shock'; mg.head = headTo([mg.x, 0, mg.z], -100, Q([-1.81, 0.6, -1.0]), f, 3, 30); mg.head[1] = 18; }
      return done();
    }
    if (id === 'k_up20') {   // she props herself up: "Nakakain ka na?"
      const na = sit('nanayHm', Q(BED_S), 0, 0.5, { seed: 2, ex: 'sad', straight: true, armL: 'down', armR: 'down', lean: -0.05 }); na.head = headTo(Q(BED_S), 0, Q([-1.05, 1.5, -1.5]), f, 2, 50);
      if (f >= A(20) - 2) { na.ex = 'warm'; na.armR = 'reach'; }
      const mg = stand('migs', Q([-1.05, 0, -1.5]), -100, { seed: 3, ex: 'sad' }); mg.head = [0, 16, 0];
      if (f > Bn(20)) mg.ex = 'moved';
      return done();
    }
    if (id === 'o_in28') {   // morning: Migs comes back with the notebook; she is awake, sitting up
      const na = sit('nanayHm', Q([-1.66, 0, -1.0]), 90, 0.5, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter', lean: 0.05 });
      const mg = walk('migs', A(28) - 2, at(28, 0.58), [Q([1.95, 0, 0.72]), Q([0.4, 0, 0.1]), Q([-0.95, 0, -1.0])], { seed: 3, ex: 'moved', ry: -90 });
      na.head = headTo(Q([-1.66, 0, -1.0]), 90, [mg.x, 1.5, mg.z], f, 2, 45);
      return done();
    }
    if (id === 'o_hug28' || id === 'o_hand30' || id === 'o_sige31') {   // she sits on the bed edge; he kneels in front and they hug (face to face, clear gap)
      const NP = Q([-1.66, 0, -1.0]), KP = Q([-0.98, -0.36, -0.8]);
      const na = sit('nanayHm', NP, 75, 0.5, { seed: 2, ex: 'shock', armL: 'down', armR: 'down', lean: 0.1 });
      const mg = add({ c: 'migs', x: KP[0], y: KP[1], z: KP[2], ry: -105, seed: 3, ex: 'moved', armL: 'hug', armR: 'hug', head: [-12, 6, 0], lean: 0.16 });
      const t0 = at(30, 0.45);
      na.head = [-10, 8, 0];
      if (f > A(29) + 10) na.ex = 'moved';
      if (f > t0) { na.armL = [1.05, 0.25, 1.05 + 0.07 * Math.sin(f * 1.6), 0.9]; na.armR = [1.05, 0.25, 1.05, 0.9]; }   // her trembling hands on his back
      if (id === 'o_sige31') { na.ex = f > A(31) - 2 ? 'cry' : 'moved'; na.head = [0, 4, 0]; if (f > at(31, 0.6)) na.ex = 'moved'; }
      return done();
    }
    if (id === 'q_eat33') {   // together at the table, eating
      const na = sit('nanayHm', Q(STOOL_A), 90, 0.45, { seed: 2, ex: 'warm', armL: 'counter', armR: [0.7, 0.1, 1.4 + 0.15 * Math.sin(f * 0.12)] }); na.head = headTo(Q(STOOL_A), 90, Q(STOOL_B), f, 2, 25);
      const mg = sit('migs', Q(STOOL_B), -90, 0.45, { seed: 3, ex: 'laugh', armL: 'counter', armR: [0.7, 0.1, 1.4 + 0.15 * Math.sin(f * 0.14 + 1)] }); mg.head = headTo(Q(STOOL_B), -90, Q(STOOL_A), f, 3, 25);
      if (f > at(33, 0.4)) { mg.ex = 'smile'; na.ex = 'laugh'; }
      return done();
    }
    return done();
  }

  // ---------------- GRADUATION HALL ----------------
  if (set === 'hall') {
    const TP = G([0.5, 1.07, -6.3]), LP = G([1.32, 1.07, -6.25]);
    const tg = stand('migsGrad', TP, 15, { seed: 4, ex: 'smile', armL: 'hold', armR: 'relax' });
    prop('diploma', 'migsGrad', 'hand', -1, [0, 0, 0.05]);
    prop('medal2', 'migsGrad', 'neck', 1, [0, -0.2, 0.13]);
    const lo = stand('lolaI', LP, -40, { seed: 5, ex: 'laugh', armL: 'clap', armR: 'clap' }); lo.head = headTo(LP, -40, TP, f, 5, 30);
    if (f > at(11, 0.3)) { tg.ex = 'sad'; tg.head = [-25, -4, 0]; }   // he looks for Nanay in the crowd
    return done();
  }

  // ---------------- MANILA ROOM ----------------
  if (set === 'room') {
    const SP = R([0.35, 0, -0.85]);
    const mg = sit('migs', SP, 0, 0.46, { seed: 3, ex: 'neutral', armL: 'counter', armR: 'counter' }); mg.head = [0, 10, 0];
    if (id === 'h_call14') { mg.armR = 'phone'; mg.ex = 'smile'; phoneEar('migs'); }
    if (id === 'i_sick16') { mg.ex = 'sad'; mg.lean = 0.22; mg.armL = 'chest'; mg.armR = 'phone'; phoneEar('migs'); mg.head = [0, 14, 6]; }
    if (id === 'i_ignore16') { mg.ex = 'stern'; mg.head = [-35, 6, 0]; mg.armL = 'cross'; mg.armR = 'cross'; add({ p: 'phone', at: R([0.25, 0.77, -0.45]), rx: -Math.PI / 2, rz: 0.02 * Math.sin(f * 2.2) }); }
    if (id === 'j_ring17') { if (f < at(17, 0.6) + 30) { mg.ex = 'neutral'; mg.head = [-10, 18, 0]; add({ p: 'phone', at: R([0.25, 0.77, -0.45]), rx: -Math.PI / 2, rz: 0.03 * Math.sin(f * 2.4) }); } else { mg.ex = 'shock'; mg.armR = 'phone'; phoneEar('migs'); } }
    return done();
  }

  // ---------------- OFFICE ----------------
  if (set === 'office') {
    const MP = O([0.95, 0, 0.6]);
    const mg = stand('migs', MP, -15, { seed: 3, ex: 'laugh', armL: 'phone', armR: 'offer' }); phoneEar('migs', -1);
    prop('paper', 'migs', 'hand', 1, [-0.05, 0.02, 0.08], { rx: -1.1 });
    if (f > at(16, 0.12)) mg.ex = 'neutral';
    return done();
  }
  return done();
};
