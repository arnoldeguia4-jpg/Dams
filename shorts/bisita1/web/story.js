// "Ang Bahay ni Ate": shots, cameras, 3D actors, props and overlays keyed to the 44 lines (timing.js), 30 fps.
// Narrator: Kuya Pedro Penduko. Character lines lip-flap (SPK). Faces stay clear: overlays only in the top band or as
// full-screen inserts (receipts, land title), characters keep space between them, no hugs (hands held at arm's length).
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
const Y = (p) => [X.yard + p[0], p[1], p[2]];            // yard (new house front at z -2.0)
const K = (p) => [X.yard + 14 + p[0], p[1], p[2]];       // back of the house
const Dx = (p) => [X.dubai + p[0], p[1], p[2]];          // Dubai bedspace
const P = (p) => [X.hosp + p[0], p[1], p[2]];            // Dubai: the patient's room
const Q = (p) => [X.house + p[0], p[1], p[2]];           // the old bamboo house
const fxOld = { sat: 0.72, warm: 0.4, vig: 0.42 };

// ----- places -----
const MAMA_D = [-0.75, 0, -0.85], KEV_M = [0.55, 0, -0.85];              // blessing: Mama by the door, Kevin behind the mic stand
const LZ_GATE = [0.8, 0, 5.0], LZ_IN = [0.45, 0, 1.55];                   // Liza at the gate, then in the yard
const T1 = [3.3, 0, 0.6], T2 = [3.4, 0, 2.6];
const chair = (t, k) => { const a = k * Math.PI / 2 + 0.4; return [t[0] + 0.85 * Math.sin(a), 0, t[2] + 0.85 * Math.cos(a)]; };
const KAP_S = chair(T1, 0), KUMA_S = chair(T1, 3), KUMB_S = chair(T1, 1), KUMC_S = chair(T2, 3);
const BENCH = [0.1, 0, -1.33], BENCH2 = [0.75, 0, -1.33];                  // back of the house (seat 0.44)
const BUNK = [-0.62, 0, -0.35];                                          // Dubai: on the edge of the lower bunk (seat 0.46)

// ===== shots =====
// 1 hook: the blessing party, the banner says KEVIN; Liza at the gate with her box
SH('a_hook1', 0, 'yard', 'day', [C(0, Y([0.5, 2.0, 8.6]), Y([0.3, 2.0, -1.8]), 44), C(at(1, 0.6), Y([0.45, 1.85, 7.4]), Y([0.3, 2.1, -1.8]), 42)]);
TKS('a_liza1', at(1, 0.62), 'yard', 'day', 'lizaB', 180, 1.25, 1.05, { dy: -0.08, fov: 34 });
// 2 Mama at the door with the mic; 3 Liza whispers
SH('b_mama2', A(2) - 6, 'yard', 'day', [C(A(2) - 6, Y([-0.2, 1.75, 4.3]), Y([-0.3, 1.75, -1.5]), 44), C(Bn(2), Y([-0.35, 1.68, 3.5]), Y([-0.4, 1.65, -1.5]), 42)]);
TKS('b_liza3', A(3) - 4, 'yard', 'day', 'lizaB', 180, 0.95, 0.82, { dy: -0.06, fov: 32 });
// 4-6 ten years ago: leaving the old house
SH('c_old4', A(4) - 8, 'house', 'day', [C(A(4) - 8, Q([0.0, 1.5, 4.9]), Q([0.0, 1.1, 0.6]), 52), C(Bn(4), Q([0.0, 1.45, 4.4]), Q([0.0, 1.1, 0.6]), 50)], { fx: fxOld });
TKS('c_mama5', A(5) - 2, 'house', 'day', 'deliaY', 45, 1.15, 0.98, { dy: -0.06, fov: 34, fx: fxOld });
TKS('c_lola6', A(6) - 2, 'house', 'day', 'pacing', -40, 1.05, 0.92, { dy: -0.05, fov: 34, fx: fxOld });
// 7 Dubai: caring for the sick old man, then noodles in the bedspace
SH('d_care7', A(7) - 6, 'hosp', 'hosp', [C(A(7) - 6, P([0.9, 1.5, 1.9]), P([-0.7, 0.95, -0.4]), 46), C(at(7, 0.5), P([0.7, 1.45, 1.6]), P([-0.7, 0.95, -0.4]), 44)], { lampK: 0.8 });
SH('d_bunk7', at(7, 0.52), 'dubai', 'home', [C(at(7, 0.52), Dx([0.85, 1.12, 1.2]), Dx([-0.55, 1.0, -0.35]), 46), C(Bn(7) + 10, Dx([0.65, 1.1, 1.0]), Dx([-0.55, 1.0, -0.35]), 42)], { lampK: 1.3 });
// 8-12 the video calls
TKS('e_mama8', A(8) - 4, 'house', 'day', 'deliaY', 10, 1.05, 0.92, { dy: -0.04, fov: 34 });
TKS('e_kev9', A(9) - 4, 'house', 'day', 'kevinB', -12, 1.05, 0.92, { dy: -0.05, fov: 34 });
TKS('e_liza10', A(10) - 4, 'dubai', 'home', 'lizaC', 60, 1.0, 0.88, { dy: -0.05, fov: 34, lampK: 1.3 });
SH('e_years11', A(11) - 4, 'dubai', 'home', [C(A(11) - 4, Dx([0.95, 1.2, 1.3]), Dx([-0.5, 1.0, -0.4]), 48), C(at(11, 0.74), Dx([0.7, 1.15, 1.0]), Dx([-0.5, 1.0, -0.4]), 44)], { lampK: 1.1 });
TKS('e_lola12', at(11, 0.76), 'house', 'day', 'pacing', 8, 1.05, 0.9, { dy: -0.05, fov: 34 });
// 13 coming home: the tricycle, the gate, the party
SH('f_arrive13', A(13) - 8, 'yard', 'day', [C(A(13) - 8, Y([2.0, 1.6, 7.7]), Y([-0.6, 1.15, 6.6]), 50), C(at(13, 0.25), Y([2.0, 1.6, 7.7]), Y([-0.4, 1.15, 6.6]), 50), C(at(13, 0.5), Y([1.7, 1.6, 7.6]), Y([0.8, 1.2, 5.4]), 46), C(Bn(13), Y([1.6, 1.6, 7.5]), Y([0.8, 1.2, 5.2]), 44)]);
SH('f_see13', at(13, 0.58), 'yard', 'day', [C(at(13, 0.58), Y([1.9, 1.8, 6.6]), Y([-0.1, 2.0, -1.8]), 46), C(Bn(13), Y([1.85, 1.75, 6.2]), Y([-0.1, 2.0, -1.8]), 44)]);
// 14-17 the welcome
SH('g_kev14', A(14) - 4, 'yard', 'day', [C(A(14) - 4, Y([2.9, 1.6, 3.8]), Y([0.5, 1.4, 0.9]), 44), C(Bn(14), Y([2.6, 1.58, 3.4]), Y([0.5, 1.4, 0.9]), 42)]);
TKS('g_liza15', A(15) - 2, 'yard', 'day', 'lizaB', 150, 0.98, 0.86, { dy: -0.05, fov: 33 });
TKS('g_mama16', A(16) - 4, 'yard', 'day', 'delia', 20, 1.15, 1.0, { dy: -0.06, fov: 34 });
TKS('g_kum17', A(17) - 4, 'yard', 'day', 'delia', 90, 1.3, 1.1, { dy: -0.06, fov: 36 });
// 18-22 behind the house: Liza cries, Lola's envelope
SH('h_back18', A(18) - 8, 'back', 'day', [C(A(18) - 8, K([0.4, 1.5, 3.0]), K([0.3, 0.85, -1.3]), 44), C(Bn(18), K([0.38, 1.35, 2.3]), K([0.3, 0.85, -1.3]), 42)], { fx: { sat: 0.92, vig: 0.42 } });
SH('h_lola19', A(19) - 4, 'back', 'day', [C(A(19) - 4, K([0.45, 1.3, 2.3]), K([0.42, 0.85, -1.3]), 42), C(Bn(19), K([0.45, 1.28, 2.0]), K([0.42, 0.85, -1.3]), 40)]);
SH('h_env20', A(20) - 4, 'back', 'day', [C(A(20) - 4, K([0.42, 1.2, 1.6]), K([0.42, 0.8, -1.3]), 40), C(Bn(20), K([0.42, 1.18, 1.4]), K([0.42, 0.8, -1.3]), 38)]);
TKS('h_lola21', A(21) - 4, 'back', 'day', 'pacing', -25, 1.05, 0.9, { dy: -0.05, fov: 34 });
TKS('h_liza22', A(22) - 6, 'back', 'day', 'lizaB', 25, 0.9, 0.82, { dy: -0.05, fov: 32 });
// 23-29 the announcement and the Kapitan
SH('i_mic23', A(23) - 8, 'yard', 'day', [C(A(23) - 8, Y([0.1, 1.75, 5.2]), Y([0.2, 1.5, -1.2]), 44), C(Bn(23), Y([0.2, 1.72, 4.6]), Y([0.3, 1.5, -1.2]), 42)]);
TKS('i_kev24', A(24) - 4, 'yard', 'day', 'kevinB', 0, 1.15, 0.98, { dy: -0.06, fov: 34, kicks: [[at(24, 0.62), 0.02]] });
TKS('i_mama25', A(25) - 2, 'yard', 'day', 'delia', 15, 1.05, 0.95, { dy: -0.05, fov: 34 });
TKS('i_kap26', A(26) - 6, 'yard', 'day', 'kapA', -90, 1.4, 1.05, { dy: -0.06, fov: 36 });
TKS('i_kev27', A(27) - 2, 'yard', 'day', 'kevinB', 30, 0.95, 0.88, { dy: -0.05, fov: 33 });
TKS('i_kap28', A(28) - 4, 'yard', 'day', 'kapA', -90, 1.1, 0.95, { dy: -0.06, fov: 34 });
TKS('i_mama29', A(29) - 3, 'yard', 'day', 'delia', 15, 0.95, 0.8, { dy: -0.05, fov: 32, kicks: [[A(29) + 3, 0.035]] });
// 30-34 the receipts
SH('j_liza30', A(30) - 6, 'yard', 'day', [C(A(30) - 6, Y([-0.9, 1.62, 3.2]), Y([0.3, 1.4, 0.5]), 42), C(at(30, 0.3), Y([-0.75, 1.6, 2.8]), Y([0.3, 1.4, 0.5]), 40)]);
TKS('j_liza31', A(31) - 6, 'yard', 'day', 'lizaB', -160, 1.05, 0.88, { dy: -0.06, fov: 33 });
TKS('j_mama32', A(32) - 4, 'yard', 'day', 'delia', 20, 1.0, 0.88, { dy: -0.05, fov: 33 });
TKS('j_two33', A(33) - 6, 'yard', 'day', 'lizaB', -120, 1.1, 0.92, { dy: -0.06, fov: 34 });
TKS('j_kev34', A(34) - 3, 'yard', 'day', 'kevinB', 10, 0.95, 0.85, { dy: -0.05, fov: 33 });
// 35-37 a month later: karma
SH('k_scam35', A(35) - 10, 'yard', 'day', [C(A(35) - 10, Y([-0.1, 1.45, 1.9]), Y([-0.1, 0.95, -1.1]), 46), C(Bn(35), Y([-0.1, 1.4, 1.6]), Y([-0.1, 0.95, -1.1]), 44)], { fx: { sat: 0.95 } });
TKS('k_kev36', A(36) - 4, 'yard', 'day', 'kevinB', 20, 0.98, 0.88, { dy: -0.06, fov: 33 });
SH('k_rider37', A(37) - 6, 'yard', 'day', [C(A(37) - 6, Y([-0.8, 1.6, 4.6]), Y([0.8, 1.0, 1.4]), 48), C(at(37, 0.32), Y([-0.8, 1.6, 4.6]), Y([1.0, 1.0, 4.0]), 50), C(at(37, 0.5), Y([-0.9, 1.55, 1.9]), Y([-2.0, 1.2, -1.0]), 44), C(Bn(37), Y([-1.0, 1.5, 1.5]), Y([-2.0, 1.2, -1.0]), 42)]);
// 38-42 the school, the apology
SH('l_school38', A(38) - 10, 'yard', 'day', [C(A(38) - 10, Y([1.4, 2.2, 6.0]), Y([1.6, 2.4, -1.5]), 46), C(at(38, 0.4), Y([2.3, 2.1, 3.6]), Y([2.2, 1.3, -1.2]), 46), C(Bn(38), Y([2.3, 2.05, 3.3]), Y([2.2, 1.3, -1.2]), 44)]);
SH('l_mama39', A(39) - 4, 'yard', 'day', [C(A(39) - 4, Y([0.85, 1.6, 2.9]), Y([0.85, 1.35, 0.1]), 44), C(Bn(39), Y([0.85, 1.58, 2.6]), Y([0.85, 1.35, 0.1]), 42)]);
TKS('l_liza40', A(40) - 2, 'yard', 'day', 'lizaT', -40, 1.0, 0.9, { dy: -0.05, fov: 33 });
TKS('l_kev41', A(41) - 4, 'yard', 'day', 'kevinR', -60, 1.3, 1.1, { dy: -0.06, fov: 36 });
SH('l_lola42', A(42) - 4, 'yard', 'day', [C(A(42) - 4, Y([0.45, 1.6, 4.9]), Y([0.45, 1.3, 0.0]), 50), C(Bn(42), Y([0.45, 1.58, 4.7]), Y([0.45, 1.3, 0.0]), 50)]);
// 43-44 the new banner, the lesson
SH('m_banner43', A(43) - 8, 'yard', 'day', [C(A(43) - 8, Y([0.3, 1.5, 3.6]), Y([0.2, 2.5, -1.9]), 46), C(at(43, 0.6), Y([0.3, 1.9, 6.2]), Y([0.2, 2.2, -1.9]), 44), C(Bn(43), Y([0.3, 1.95, 6.6]), Y([0.2, 2.2, -1.9]), 44)]);
SH('m_end44', A(44) - 6, 'yard', 'day', [C(A(44) - 6, Y([0.3, 1.95, 6.6]), Y([0.2, 2.2, -1.9]), 44), C(TOTAL, Y([0.3, 2.4, 8.6]), Y([0.2, 2.3, -1.9]), 44)], { fx: { warm: 0.25 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(4) - 8, 'iris'], [A(7) - 6, 'zoom'], [A(8) - 4, 'whip'], [A(13) - 8, 'iris'], [A(18) - 8, 'whip'], [A(23) - 8, 'zoom'], [A(35) - 10, 'zoom'], [A(38) - 10, 'whip'], [A(43) - 8, 'zoom']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 40)) / 36) });

// ===== overlays =====
const RCPT = ['Ene 2015', 'Hul 2015', 'Mar 2016', 'Dis 2016', 'Hun 2017', 'Peb 2018', 'Okt 2018', 'May 2019', 'Ene 2020', 'Ago 2021', 'Abr 2022', 'Nob 2023'];
export const OVERLAYS = [
  { a: at(1, 0.72), b: Bn(1) + 6, k: 'name', name: 'LIZA', sub: 'ang panganay, OFW sa Dubai', col: '#f2c230', y: 1660 },
  { a: A(2) + 4, b: Bn(2) - 4, k: 'name', name: 'MAMA DELIA', sub: 'ang nanay', col: '#5a8aff', y: 1660 },
  { a: A(4) - 2, b: at(4, 0.6), k: 'chip', text: '10 TAON ANG NAKARAAN', col: '#f2c230', y: 300 },
  { a: A(6) + 2, b: at(6, 0.7), k: 'name', name: 'LOLA PACING', sub: 'ang lola ni Liza', col: '#c8a8f0', y: 1660 },
  { a: A(7) - 2, b: at(7, 0.42), k: 'chip', text: 'DUBAI', col: '#ffd88a', y: 300 },
  { a: at(7, 0.78), b: Bn(7) + 6, k: 'chip', text: 'PADALA: BUONG SAHOD', col: '#7ae0a0', y: 300 },
  { a: A(8) - 2, b: Bn(8), k: 'chip', text: 'VIDEO CALL - DUBAI', col: '#7ad8ff', y: 300 },
  { a: A(9) - 2, b: Bn(9), k: 'chip', text: 'VIDEO CALL - DUBAI', col: '#7ad8ff', y: 300 },
  { a: A(9) + 2, b: at(9, 0.7), k: 'name', name: 'KEVIN', sub: 'ang bunso, ang paborito', col: '#ff6a9a', y: 1660 },
  { a: at(11, 0.12), b: at(11, 0.3), k: 'chip', text: '2018: "KULANG PA"', col: '#ff9a7a', y: 300 },
  { a: at(11, 0.32), b: at(11, 0.48), k: 'chip', text: '2021: "HINDI PA TAPOS"', col: '#ff9a7a', y: 300 },
  { a: at(11, 0.5), b: at(11, 0.68), k: 'chip', text: '2024: "KONTING TIIS PA"', col: '#ff9a7a', y: 300 },
  { a: A(12) - 2, b: Bn(12), k: 'chip', text: 'VIDEO CALL - DUBAI', col: '#7ad8ff', y: 300 },
  { a: A(13) - 6, b: at(13, 0.45), k: 'chip', text: 'IKA-10 TAON: UMUWI SI LIZA', col: '#f2c230', y: 300 },
  { a: at(20, 0.1), b: Bn(20) + 8, k: 'rcpt', items: RCPT, total: 'SAMPUNG TAON NG PADALA' },
  { a: at(21, 0.42), b: Bn(21) + 6, k: 'title', owner: 'LIZA SANTOS' },
  { a: A(26) + 2, b: at(26, 0.95), k: 'name', name: 'KAPITAN ANDOY', sub: 'kapitan ng barangay', col: '#7ac04a', y: 1660 },
  { a: at(30, 0.36), b: Bn(30) + 8, k: 'rcpt', items: RCPT, total: 'P 3,200,000', count: 3200000 },
  { a: A(35) - 8, b: at(35, 0.4), k: 'chip', text: 'ISANG BUWAN ANG NAKALIPAS', col: '#f2c230', y: 300 },
  { a: at(35, 0.42), b: at(35, 0.95), k: 'chip', text: 'ONLINE TRADING: SCAM PALA!', col: '#ff6a6a', y: 300 },
  { a: at(44, 0.08), b: TOTAL, k: 'end', text: 'Ang panganay ay hindi ATM.', sub: 'Ang bahay ay itinatayo sa pagmamahal at respeto.', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const later = f >= A(35) - 10, ending = f >= A(38) - 10;
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: true, motor: [-40, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: false, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: !later, banner2: f >= A(43) - 8, kakanin: later && f < A(43) - 8 ? true : later, school: ending,
    trikeY: (id === 'f_arrive13' || id === 'a_hook1') ? [-1.4, 7.1, 90] : null,
    motorY: id === 'k_rider37' ? (() => { const t = ss(win(f, at(37, 0.18), at(37, 0.5))); return [lerp(1.2, 1.0, t), lerp(-0.4, 7.4, t), 0]; })() : null,
    lampK: S.lampK ?? (S.set === 'dubai' ? 1.3 : S.set === 'hosp' ? 0.8 : S.set === 'house' ? 0.6 : 0.5) }; };

// ===== actors =====
const SPK = { 2: 'delia', 3: 'lizaB', 5: 'deliaY', 6: 'pacing', 8: 'deliaY', 9: 'kevinB', 10: 'lizaC', 12: 'pacing', 14: 'kevinB', 15: 'lizaB', 16: 'delia', 17: 'delia', 19: 'pacing', 21: 'pacing', 22: 'lizaB',
  24: 'kevinB', 25: 'delia', 26: 'kapA', 27: 'kevinB', 28: 'kapA', 29: 'delia', 30: 'lizaB', 31: 'lizaB', 32: 'delia', 33: 'lizaB', 34: 'kevinB', 36: 'kevinB', 39: 'deliaK', 40: 'lizaT', 41: 'kevinR', 42: 'pacing' };
const talking = (c, f) => { for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const vcall = (c, side = 1) => prop('phone', c, 'hand', side, [0, 0.04, 0.02], { rx: -0.25, ry: 180 });
  const done = () => { for (const o of L) if (o.c && talking(o.c, f)) o.talk = f; return L; };
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };

  // ---------------- YARD (the new house) ----------------
  if (set === 'yard') {
    const later = f >= A(35) - 10;
    const guests = (target) => {   // seated guests at the round tables, watching the door / the speaker
      const g = [sit('kapA', Y(KAP_S), face(KAP_S, T1) , 0.45, { seed: 7, ex: 'neutral' }), sit('kumA', Y(KUMA_S), face(KUMA_S, T1), 0.45, { seed: 8, ex: 'smile' }), sit('kumB', Y(KUMB_S), face(KUMB_S, T1), 0.45, { seed: 9, ex: 'smile' }), sit('kumC', Y(KUMC_S), face(KUMC_S, T2), 0.45, { seed: 10, ex: 'neutral' })];
      g.forEach((o) => look(o, [o.x - X.yard, 0, o.z], target, 70)); return g; };
    if (id === 'a_hook1' || id === 'a_liza1') {
      const ma = stand('delia', Y(MAMA_D), 15, { seed: 2, ex: 'laugh', armL: 'wave', armR: 'hold' }); prop('mic', 'delia', 'hand', 1, [0, 0.06, 0.04], { rx: -0.3 });
      const kv = stand('kevinB', Y(KEV_M), -10, { seed: 3, ex: 'grin', armL: 'hips', armR: 'wave' });
      guests(MAMA_D);
      const lz = stand('lizaB', Y(LZ_GATE), 180, { seed: 1, ex: id === 'a_liza1' ? 'shock' : 'neutral', armL: 'hold', armR: 'hold' }); prop('box', 'lizaB', 'hand', 1, [-0.2, -0.06, 0.08], {});
      if (id === 'a_liza1') { lz.head = [0, 14, 0]; if (f > at(1, 0.85)) lz.ex = 'sad'; }
      return done();
    }
    if (id === 'b_mama2' || id === 'b_liza3') {
      const ma = stand('delia', Y(MAMA_D), 10, { seed: 2, ex: 'laugh', armL: 'open', armR: 'hold' }); prop('mic', 'delia', 'hand', 1, [0, 0.06, 0.04], { rx: -0.3 });
      if (f > at(2, 0.55)) ma.armL = 'wave';
      const kv = stand('kevinB', Y(KEV_M), -15, { seed: 3, ex: 'grin', armL: 'hips', armR: 'hips' });
      guests(MAMA_D).forEach((g) => { g.armL = g.armR = f > at(2, 0.8) ? 'clap' : 'counter'; });
      const lz = stand('lizaB', Y(LZ_GATE), 180, { seed: 1, ex: 'sad', armL: 'hold', armR: 'hold' }); prop('box', 'lizaB', 'hand', 1, [-0.2, -0.06, 0.08], {});
      lz.head = [0, 10, 0]; if (id === 'b_liza3') lz.ex = 'shock';
      return done();
    }
    if (id === 'f_arrive13' || id === 'f_see13') {   // trike stops outside the gate, she walks in with the box and freezes
      const lz = walk('lizaB', at(13, 0.2), at(13, 0.62), [[-0.6, 0, 6.7], [0.8, 0, 6.3], LZ_GATE].map(Y), { seed: 1, ex: 'smile', armLw: 'carry', armRw: 'carry', armL: 'hold', armR: 'hold' });
      if (f < at(13, 0.2)) { lz.x = Y([-0.6])[0]; lz.z = 6.7; lz.ry = 90; }
      prop('box', 'lizaB', 'hand', 1, [-0.2, -0.06, 0.08], {});
      if (id === 'f_see13') { lz.ex = f > at(13, 0.75) ? 'sad' : 'shock'; lz.head = [0, 12, 0]; }
      stand('delia', Y(MAMA_D), 15, { seed: 2, ex: 'laugh', armL: 'wave', armR: 'relax' }); stand('kevinB', Y(KEV_M), -10, { seed: 3, ex: 'grin', armL: 'hips', armR: 'hips' }); guests(MAMA_D);
      return done();
    }
    if (id === 'g_kev14' || id === 'g_liza15' || id === 'g_mama16' || id === 'g_kum17') {
      const LP = id === 'g_kum17' ? [0.4, 0, 2.3] : [0.75, 0, 1.5], KP = [0.85, 0, 0.45], MP = id === 'g_kum17' ? [1.6, 0, 1.3] : [-0.55, 0, 0.45];
      const lz = stand('lizaB', Y(LP), 180, { seed: 1, ex: 'neutral', armL: 'relax', armR: 'relax' }); add({ p: 'box', at: Y([0.95, 0, 1.75]), ry: 20 });
      const kv = id === 'g_kev14' ? walk('kevinB', A(14) - 4, at(14, 0.35), [KEV_M, [0.85, 0, -0.1], KP].map(Y), { seed: 3, ex: 'grin', ry: face(KP, LP), armL: 'open', armR: 'open' }) : stand('kevinB', Y(KP), face(KP, LP), { seed: 3, ex: 'grin', armL: 'hips', armR: 'hips' });
      if (id === 'g_kev14' && f > at(14, 0.5)) { kv.armL = 'open'; kv.armR = 'wave'; }
      const ma = stand('delia', Y(id === 'g_kev14' ? MAMA_D : MP), id === 'g_kev14' ? 15 : face(MP, LP), { seed: 2, ex: 'stern', armL: 'cross', armR: 'cross' });
      look(lz, LP, id === 'g_mama16' || id === 'g_kum17' ? MP : KP, 40);
      if (id === 'g_kev14') lz.ex = 'shock';
      if (id === 'g_liza15') { lz.ex = 'sad'; lz.armR = 'chest'; }
      if (id === 'g_mama16') { lz.ex = 'sad'; ma.ex = 'stern'; ma.armR = f > at(16, 0.55) ? 'point' : 'cross'; look(ma, MP, LP); }
      if (id === 'g_kum17') { ma.ry = face(MP, KUMA_S); ma.ex = 'grin'; ma.armL = 'relax'; ma.armR = 'open'; look(ma, MP, KUMA_S, 60); lz.ex = 'sad'; lz.head = [0, 18, 0]; kv.ex = 'laugh'; }
      const gs = guests(MP); if (id === 'g_kum17') { gs[1].ex = 'laugh'; gs[2].ex = 'shock'; gs[1].armR = 'mouth'; look(gs[1], KUMA_S, LP, 70); look(gs[2], KUMB_S, LP, 70); gs[0].ex = 'stern'; look(gs[0], KAP_S, LP, 70); }
      return done();
    }
    if (id === 'i_mic23' || id === 'i_kev24' || id === 'i_mama25' || id === 'i_kap26' || id === 'i_kev27' || id === 'i_kap28' || id === 'i_mama29') {
      const kv = stand('kevinB', Y(KEV_M), 0, { seed: 3, ex: 'grin', armL: 'open', armR: 'hold' });
      if (id === 'i_mic23') { kv.armR = f > at(23, 0.4) ? 'hold' : 'relax'; }
      if (f > at(23, 0.4)) prop('mic', 'kevinB', 'hand', 1, [0, 0.06, 0.04], { rx: -0.3 });
      if (id === 'i_kev24' && f > at(24, 0.55)) { kv.armL = 'point'; kv.ex = 'laugh'; }
      const ma = stand('delia', Y(MAMA_D), 20, { seed: 2, ex: 'proud', armL: 'clap', armR: 'clap' }); look(ma, MAMA_D, KEV_M, 40);
      const gs = guests(KEV_M);
      const lz = stand('lizaB', Y([-1.5, 0, 1.5]), 150, { seed: 1, ex: 'stern', armL: 'hold', armR: 'hold' }); prop('envelope', 'lizaB', 'hand', 1, [-0.12, 0.02, 0.06], { rx: -1.2 }); look(lz, [-1.5, 0, 1.5], KEV_M, 40);
      const kapStand = f > at(26, 0.25);
      if (kapStand) { L.splice(L.indexOf(gs[0]), 1); const kp = walk('kapA', at(26, 0.25), at(26, 0.85), [KAP_S, [3.1, 0, -0.15], [1.9, 0, -0.1]].map(Y), { seed: 7, ex: 'stern', ry: face([1.9, 0, -0.1], KEV_M), armL: 'relax', armR: 'point' }); if (f > at(28, 0.4)) { kp.armR = 'offer'; prop('paper', 'kapA', 'hand', 1, [-0.04, 0.02, 0.08], { rx: -1.1 }); } kp.ex = 'stern'; if (!kp.moving) look(kp, [1.9, 0, -0.1], KEV_M, 40); }
      if (f > A(26)) { kv.ex = 'shock'; kv.armL = 'relax'; ma.ex = 'neutral'; ma.armL = ma.armR = 'relax'; gs.forEach((g) => { if (g.c !== 'kapA') look(g, [g.x - X.yard, 0, g.z], [2.6, 0, 0.6], 70); }); }
      if (f > A(27) - 2) { kv.ex = 'stern'; kv.armL = 'chest'; }
      if (f > A(29) - 3) { ma.ex = 'shock'; ma.armR = 'mouth'; ma.armL = 'relax'; kv.ex = 'shock'; gs.forEach((g) => { g.ex = 'shock'; }); }
      return done();
    }
    if (id === 'j_liza30' || id === 'j_liza31' || id === 'j_mama32' || id === 'j_two33' || id === 'j_kev34') {
      const LP = [0.2, 0, 0.75], MP = [-0.55, 0, -0.5], KP2 = [0.6, 0, -0.55];
      const lz = walk('lizaB', A(30) - 6, at(30, 0.25), [[-0.15, 0, 1.9], LP].map(Y), { seed: 1, ex: 'stern', ry: 190, armL: 'hold', armR: 'hold' });
      prop('envelope', 'lizaB', 'hand', 1, [-0.12, 0.02, 0.06], { rx: -1.2 });
      const ma = stand('delia', Y(MP), face(MP, LP), { seed: 2, ex: 'shock', armL: 'relax', armR: 'relax' });
      const kv = stand('kevinB', Y(KP2), face(KP2, LP), { seed: 3, ex: 'shock', armL: 'relax', armR: 'relax' });
      const kp = stand('kapA', Y([1.9, 0, -0.1]), face([1.9, 0, -0.1], LP), { seed: 7, ex: 'neutral', armL: 'relax', armR: 'hold' });
      const gs = [sit('kumA', Y(KUMA_S), face(KUMA_S, T1), 0.45, { seed: 8, ex: 'shock' }), sit('kumB', Y(KUMB_S), face(KUMB_S, T1), 0.45, { seed: 9, ex: 'shock' }), sit('kumC', Y(KUMC_S), face(KUMC_S, T2), 0.45, { seed: 10, ex: 'shock' })];
      gs.forEach((g) => look(g, [g.x - X.yard, 0, g.z], LP, 70));
      if (!lz.moving) look(lz, LP, MP, 40);
      if (id === 'j_liza31') { lz.ex = f > at(31, 0.62) ? 'stern' : 'cry'; lz.armR = f > at(31, 0.62) ? 'chest' : 'hold'; }
      if (id === 'j_mama32') { ma.ex = 'moved'; ma.armL = 'chest'; ma.lean = 0.08; ma.head = [0, 12, 0]; }
      if (id === 'j_two33') { lz.ex = 'stern'; if (f > at(33, 0.72)) { look(lz, LP, KP2, 40); lz.armR = 'point'; kv.ex = 'shock'; } ma.ex = 'sad'; }
      if (id === 'j_kev34') { kv.ex = 'shock'; kv.armL = 'open'; kv.armR = 'open'; }
      return done();
    }
    if (id === 'k_scam35' || id === 'k_kev36') {   // a month later, the party gone: Kevin on the porch step with his phone
      const KS = [0.35, 0, -1.25], MS = [-0.55, 0, -0.85];
      const kv = sit('kevinB', Y(KS), 10, 0.1, { seed: 3, ex: 'shock', armL: 'counter', armR: [0.9, 0.1, 1.6] }); vcall('kevinB'); kv.head = [0, 18, 0];
      if (f > at(35, 0.5)) { kv.ex = 'cry'; kv.armL = 'face'; }
      const ma = stand('deliaK', Y(MS), 55, { seed: 2, ex: 'neutral', armL: 'hold', armR: 'hold' });
      if (id === 'k_kev36') { look(kv, KS, MS, 50); ma.ex = 'shock'; ma.armR = 'mouth'; }
      return done();
    }
    if (id === 'k_rider37') {   // Kevin rides out on the motorbike; Mama sells kakanin by the window
      if (f < at(37, 0.18)) stand('kevinR', Y([1.6, 0, -0.4]), -90, { seed: 3, ex: 'neutral', armL: 'hold', armR: 'hold' });
      else { const t = ss(win(f, at(37, 0.18), at(37, 0.5))); add({ c: 'kevinR', x: Y([lerp(1.2, 1.0, t)])[0], y: 0.36, z: lerp(-0.4, 7.4, t) - 0.05, ry: 0, mode: 'sit', seatH: 0.36, seed: 3, ex: 'neutral', armL: [1.2, 0.18, 0.5], armR: [1.2, 0.18, 0.5], head: [0, 0, 0] }); }
      const MS = [-2.45, 0, -1.55]; const ma = stand('deliaK', Y(MS), 47, { seed: 2, ex: 'smile', armL: 'offer', armR: 'relax' });
      const cu = stand('kumC', Y([-1.55, 0, -0.7]), -133, { seed: 10, ex: 'smile', armL: 'relax', armR: 'offer' });
      if (f > at(37, 0.75)) { ma.armL = 'relax'; ma.armR = 'offer'; prop('bill', 'kumC', 'hand', 1, [0, 0, 0.05], {}); }
      return done();
    }
    if (set === 'yard' && (id === 'l_school38' || id === 'l_mama39' || id === 'l_liza40' || id === 'l_kev41' || id === 'l_lola42' || id === 'm_banner43' || id === 'm_end44')) {
      const end = id === 'm_banner43' || id === 'm_end44';
      if (id === 'l_school38') {
        const lz = stand('lizaT', Y([1.5, 0, -1.3]), 25, { seed: 1, ex: 'smile', armL: 'relax', armR: f % 120 < 60 ? 'point' : 'open' });
        [['stuA', 1.7], ['stuB', 2.45], ['kumA', 3.2]].forEach(([c, x], i) => { const s = sit(c, Y([x, 0, 0.42]), 180, 0.45, { seed: 11 + i, ex: 'smile', armL: 'counter', armR: 'counter' }); look(s, [x, 0, 0.42], [2.2, 0, -1.4], 40); });
        return done();
      }
      const LP = end ? [0.15, 0, 0.1] : [1.25, 0, 0.1], MP = end ? [-0.65, 0, 0.0] : [0.45, 0, 0.15], KP = end ? [0.95, 0, 0.0] : [2.3, 0, 0.3], LO = end ? [-1.4, 0, -0.1] : [-0.4, 0, 0.0];
      const lz = stand('lizaT', Y(LP), end ? 0 : face(LP, MP), { seed: 1, ex: 'warm', armL: 'relax', armR: 'relax' });
      const ma = stand('deliaK', Y(MP), end ? 5 : face(MP, LP), { seed: 2, ex: 'moved', armL: 'relax', armR: 'relax' });
      if (!end) { lz.ry = -25; ma.ry = 25; look(lz, LP, MP, 22); look(ma, MP, LP, 22); }
      if (id === 'l_mama39') { ma.armL = ma.armR = f > at(39, 0.45) ? 'offer' : 'chest'; ma.lean = 0.12; lz.ex = 'moved'; }
      if (id === 'l_liza40') { lz.armL = lz.armR = 'offer'; ma.armL = ma.armR = 'offer'; lz.ex = 'moved'; }
      const kvOn = id !== 'l_mama39' && id !== 'l_liza40';
      if (kvOn) { const kv = id === 'l_kev41' ? walk('kevinR', A(41) - 4, at(41, 0.3), [[2.9, 0, 2.6], KP].map(Y), { seed: 3, ex: 'shy', ry: face(KP, LP), armL: 'relax', armR: 'offer' }) : stand('kevinR', Y(KP), end ? -5 : face(KP, LP), { seed: 3, ex: 'smile', armL: 'relax', armR: 'relax' });
        if (id === 'l_kev41') { kv.armR = f > at(41, 0.3) ? 'offer' : kv.armR; if (f > at(41, 0.3)) prop('bill', 'kevinR', 'hand', 1, [0, 0, 0.05], {}); look(lz, LP, KP, 40); lz.ex = 'smile'; } }
      if (id === 'l_lola42' || end) { const lo = id === 'l_lola42' ? walk('pacing', A(42) - 4, at(42, 0.35), [[-1.2, 0, -1.4], LO].map(Y), { seed: 5, ex: 'laugh', ry: end ? 10 : face(LO, LP) }) : stand('pacing', Y(LO), 10, { seed: 5, ex: 'laugh', armL: 'relax', armR: 'relax' });
        if (id === 'l_lola42') { lz.ex = 'laugh'; ma.ex = 'warm'; } }
      if (end) { lz.ex = 'laugh'; ma.ex = 'warm'; lz.head = [0, -6, 0]; ma.head = headTo(MP, 5, LP, f, 2, 20); if (id === 'm_banner43') { lz.head = [0, -16, 0]; } }
      return done();
    }
    return done();
  }

  // ---------------- BACK OF THE HOUSE ----------------
  if (set === 'back') {
    const lz = sit('lizaB', K(BENCH), 0, 0.44, { seed: 1, ex: 'cry', armL: 'chest', armR: 'wipe', lean: 0.12 }); lz.head = [0, 12, 0];
    if (id === 'h_back18' && f < at(18, 0.25)) { lz.armL = 'chest'; lz.armR = 'relax'; lz.ex = 'sad'; }
    if (id !== 'h_back18') {
      const lo = id === 'h_lola19' ? walk('pacing', A(19) - 4, at(19, 0.3), [[1.6, 0, -0.6], [1.0, 0, -0.9], BENCH2].map(K), { seed: 5, ex: 'warm', ry: 0, armL: 'relax', armR: 'relax' }) : null;
      const lo2 = lo && lo.moving ? lo : (lo && L.splice(L.indexOf(lo), 1), sit('pacing', K(BENCH2), -12, 0.44, { seed: 5, ex: 'warm', armL: 'counter', armR: 'offer' }));
      look(lo2, BENCH2, BENCH, 40); lz.ex = 'moved'; lz.armL = 'counter'; lz.armR = 'counter'; lz.lean = 0.06; look(lz, BENCH, BENCH2, 30);
      if (!lo2.moving) prop('envelope', 'pacing', 'hand', 1, [0, 0.02, 0.06], { rx: -1.3 });
      if (id === 'h_env20') { lo2.armR = 'offer'; lz.armL = 'offer'; lz.ex = 'shock'; }
      if (id === 'h_lola21') { lz.armL = 'hold'; lz.ex = 'moved'; lo2.armR = 'relax'; lo2.armL = 'chest'; }
      if (id === 'h_liza22') { lz.ex = 'cry'; lz.armL = 'chest'; lz.armR = 'wipe'; lo2.ex = 'warm'; }
    }
    return done();
  }

  // ---------------- OLD HOUSE (memories + video calls) ----------------
  if (set === 'house') {
    if (id === 'c_old4' || id === 'c_mama5' || id === 'c_lola6') {
      const LP = [0.2, 0, 0.95], MP = [-0.5, 0, 0.75], LO = [0.85, 0, 0.7], KP = [-0.95, 0, 0.2];
      const lz = stand('lizaY', Q(LP), 0, { seed: 1, ex: 'smile', armL: 'relax', armR: 'down' }); prop('bag', 'lizaY', 'hand', 1, [0, -0.12, 0.0], {});
      const ma = stand('deliaY', Q(MP), face(MP, LP), { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' });
      const lo = stand('pacing', Q(LO), face(LO, LP), { seed: 5, ex: 'moved', armL: 'chest', armR: 'relax' });
      const kt = stand('kevinT', Q(KP), 20, { seed: 3, ex: 'grin', armL: 'relax', armR: 'wave' });
      look(lz, LP, id === 'c_lola6' ? LO : MP, 35);
      if (id === 'c_mama5') { ma.ry = 30; look(ma, MP, LP, 40); ma.armL = ma.armR = 'offer'; ma.lean = 0.05; lz.ex = 'warm'; }
      if (id === 'c_lola6') { lo.armR = 'offer'; lz.ex = 'moved'; }
      return done();
    }
    if (id === 'e_mama8') { const MP = [-1.0, 0, 0.25]; const ma = sit('deliaY', Q(MP), 10, 0.47, { seed: 2, ex: 'stern', armL: 'counter', armR: [0.95, 0.12, 1.65] }); ma.head = [0, 8, 0]; vcall('deliaY'); return done(); }
    if (id === 'e_kev9') { const KP = [0.6, 0, 0.6]; const kv = stand('kevinB', Q(KP), -10, { seed: 3, ex: 'grin', armL: 'hips', armR: [0.95, 0.12, 1.65] }); kv.head = [0, 6, 0]; vcall('kevinB'); return done(); }
    if (id === 'e_lola12') { const LP = [-1.0, 0, 0.25]; const lo = sit('pacing', Q(LP), 10, 0.47, { seed: 5, ex: 'sad', armL: 'chest', armR: [0.95, 0.12, 1.65] }); lo.head = [0, 8, 0]; vcall('pacing'); return done(); }
    return done();
  }

  // ---------------- DUBAI ----------------
  if (set === 'hosp') {   // the patient lies in bed; Liza in lavender scrubs spoons him soup
    add({ c: 'patient', x: P([-0.4])[0], y: 0.64, z: 0.62, ry: 0, rx: -90, seed: 9, ex: 'sad', armL: 'down', armR: 'down', head: [0, 0, 0] });
    const lz = stand('lizaC', P([-1.12, 0, -0.25]), 90, { seed: 1, ex: 'smile', armL: 'hold', armR: [0.95, 0.1, 0.9 + 0.1 * Math.sin(f * 0.1)], lean: 0.2 }); lz.head = [-8, 18, 0];
    if (f > at(7, 0.3)) lz.ex = 'warm';
    return done();
  }
  if (set === 'dubai') {
    const lz = sit('lizaC', Dx(BUNK), 90, 0.46, { seed: 1, ex: 'sad', armL: 'counter', armR: 'counter', lean: 0.12 }); lz.head = [10, 14, 0];
    if (id === 'd_bunk7') { lz.armR = [0.8, 0.1, 1.5 + 0.2 * Math.max(0, Math.sin(f * 0.15))]; lz.armL = [0.6, 0.12, 1.3]; prop('cup', 'lizaC', 'hand', -1, [0, 0.02, 0.03], {}); if (f > at(7, 0.82)) { lz.armR = [0.95, 0.12, 1.65]; vcall('lizaC'); lz.ex = 'neutral'; } }
    if (id === 'e_liza10') { lz.armR = [0.95, 0.12, 1.65]; vcall('lizaC'); lz.ex = 'smile'; lz.head = [0, 6, 0]; lz.lean = 0.04; }
    if (id === 'e_years11') { lz.armR = [0.95, 0.12, 1.65]; vcall('lizaC'); lz.ex = f > at(11, 0.5) ? 'cry' : 'sad'; lz.lean = 0.1; }
    return done();
  }
  return done();
};
