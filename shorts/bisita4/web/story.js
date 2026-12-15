// "Ang mga Bisitang Hindi Umalis" Ep3 "Ang Pirma": shots, cameras, actors, props and overlays keyed to timing.js (30 fps).
// Faces stay clear: big cards are full-screen inserts, chips in the top band, name tags in the bottom band; close-up cameras sit on the open side.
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
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.85), r = yaw / D; return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, moving: f > fa && f < fb };
};
const S_ = (p) => [X.sala + p[0], p[1], p[2]];         // Joy's sala (back wall z -2.5, front door on the right wall x 3.15, z 0.6)
const ST = (p) => [X.studio + p[0], p[1], p[2]];       // Tatay's workshop -> Cheska's studio
const Y = (p) => [X.yard + p[0], p[1], p[2]];          // the house front (z -2.0) and the gate (z 5.6)
const N = (p) => [X.store + p[0], p[1], p[2]];         // Aling Nena's rice & load store (counter z -1.55, front faces +z)
const M = (p) => [X.muni + p[0], p[1], p[2]];          // munisipyo records office (counter z -0.55)

// ----- places (sala, Saturday turnover) -----
const BER = [-0.35, 0, 0.2], MAR = [0.75, 0, -0.8], AGT = [-0.05, 0, -0.95], DEN = [-1.05, 0, 0.55], JOY = [-1.75, 0, 1.2];
const CHE = [2.6, 0, 1.75], REY = [1.85, 0, -0.2], KAP = [2.55, 0, 0.0], CAL = [2.05, 0, 0.95];
const BER2 = [-0.25, 0, 0.8], DEN2 = [-1.15, 0, 0.9], MIG = [-2.35, 0, 1.8], MIGF = [-1.5, 0, 1.95], TVP = [0.2, 0, -1.68];
const DOOR_IN = [3.6, 0, 0.6], DOOR_ST = [2.7, 0, 0.55];
// yard (arrival, and Berta's night call)
const AGE = [0.6, 0, 0.2], MRY = [1.25, 0, 0.45], BDOOR = [0.0, 0, -1.3], BNY = [-2.6, 0, -0.9];
const RY = { ber: 70, mar: -40, agt: 10, den: 60, joy: 100, che: -110, rey: -60, kap: -70, cal: -100 };

// ===== shots =====
// 1 hook (flash-forward): Berta's confession, desaturated
TKS('a_conf1', 0, 'sala', 'day', 'berta3', 40, 1.05, 0.88, { dy: -0.05, fov: 34, fx: { sat: 0.75, vig: 0.5 }, kicks: [[at(1, 0.55), 0.02]] });
// 2 recap: the title, the fake notary, the red light in the toy box
SH('b_box2', A(2) - 10, 'sala', 'home', [C(A(2) - 10, S_([-0.95, 1.1, 0.3]), S_([-0.95, 0.45, -0.52]), 40), C(at(2, 0.4), S_([-0.95, 0.98, 0.0]), S_([-0.95, 0.45, -0.52]), 36)], { night: true, fx: { vig: 0.45 } });
SH('b_toy2', at(2, 0.62), 'sala', 'home', [C(at(2, 0.62), S_([-1.6, 1.05, 1.45]), S_([-2.8, 0.3, 1.75]), 44), C(Bn(2) + 8, S_([-1.95, 0.85, 1.5]), S_([-2.78, 0.28, 1.72]), 36)], { night: true, fx: { vig: 0.55 } });
// 3-5 Saturday: the black car, the agent and Sir Marco at the door, Berta's welcome
SH('c_car3', A(3) - 10, 'yard', 'day', [C(A(3) - 10, Y([3.4, 1.65, 5.4]), Y([0.3, 1.05, 0.2]), 48), C(at(3, 0.45), Y([3.2, 1.6, 4.9]), Y([0.4, 1.05, -0.1]), 46), C(Bn(3) + 6, Y([2.9, 1.55, 4.0]), Y([0.4, 1.1, -0.5]), 44)]);
TKS('c_ber4', A(4) - 4, 'yard', 'day', 'berta3', -20, 1.05, 0.92, { dy: -0.05, fov: 34 });
TKS('c_mar5', A(5) - 3, 'yard', 'day', 'marco', 175, 1.0, 0.9, { dy: -0.05, fov: 34 });
// 6-9 the sala: Cheska goes live, the deed, the notebook falls
TKS('d_che6', A(6) - 6, 'sala', 'day', 'cheska3', -85, 1.0, 0.9, { dy: -0.05, fov: 34 });
SH('d_pov7', A(7) - 4, 'sala', 'day', [C(A(7) - 4, S_([2.35, 1.5, 1.55]), S_([0.1, 1.2, -0.3]), 50), C(Bn(7), S_([2.25, 1.5, 1.35]), S_([0.1, 1.2, -0.35]), 46)]);
TKS('d_agt8', A(8) - 3, 'sala', 'day', 'agent3', 15, 1.0, 0.9, { dy: -0.05, fov: 34 });
SH('d_nb9', A(9) - 4, 'sala', 'day', [C(A(9) - 4, S_([0.35, 0.95, 0.4]), S_([-0.2, 0.55, -0.85]), 46), C(at(9, 0.5), S_([0.1, 0.45, 0.05]), S_([-0.5, 0.05, -0.66]), 40), C(Bn(9) + 6, S_([0.0, 0.38, -0.1]), S_([-0.52, 0.04, -0.66]), 36)], { fx: { vig: 0.45 } });
// 10-12 "nasaan ang may-ari?"
TKS('e_mar10', A(10) - 3, 'sala', 'day', 'marco', -20, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('e_ber11', A(11) - 3, 'sala', 'day', 'berta3', 50, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('e_den12', A(12) - 3, 'sala', 'day', 'dennis3', 60, 1.0, 0.9, { dy: -0.05, fov: 34 });
// 13-16 Joy walks in with the coffee
SH('f_enter13', A(13) - 6, 'sala', 'day', [C(A(13) - 6, S_([-0.6, 1.55, 4.3]), S_([-2.2, 1.1, 0.9]), 44), C(Bn(13), S_([-0.75, 1.5, 3.7]), S_([-1.75, 1.15, 1.1]), 40)]);
TKS('f_joy14', A(14) - 3, 'sala', 'day', 'joy3', 75, 1.0, 0.88, { dy: -0.05, fov: 33, kicks: [[at(14, 0.55), 0.015]] });
TKS('f_che15', A(15) - 3, 'sala', 'day', 'cheska3', -90, 0.95, 0.88, { dy: -0.05, fov: 33 });
SH('f_pov16', A(16) - 4, 'sala', 'day', [C(A(16) - 4, S_([2.35, 1.5, 1.55]), S_([-0.9, 1.2, 0.6]), 48), C(Bn(16), S_([2.25, 1.5, 1.4]), S_([-0.9, 1.2, 0.6]), 44)]);
// 17-21 the signature test
TKS('g_ber17', A(17) - 3, 'sala', 'day', 'berta3', 50, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('g_joy18', A(18) - 3, 'sala', 'day', 'joy3', 75, 1.0, 0.9, { dy: -0.05, fov: 34 });
SH('g_sig19', A(19) - 4, 'sala', 'day', [C(A(19) - 4, S_([-0.95, 1.15, 0.45]), S_([-0.95, 0.43, -0.52]), 38)]);
TKS('g_mar20', A(20) - 3, 'sala', 'day', 'marco', -20, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('g_ber21', A(21) - 3, 'sala', 'day', 'berta3', 70, 0.95, 0.85, { dy: -0.05, fov: 34, kicks: [[A(21) + 4, 0.015]] });
// 22-25 Mang Caloy brings the lawyer and the Kapitan
SH('h_door22', A(22) - 8, 'sala', 'day', [C(A(22) - 8, S_([0.5, 1.6, 2.9]), S_([3.0, 1.2, 0.5]), 46), C(Bn(22) + 4, S_([0.45, 1.6, 2.7]), S_([2.3, 1.2, 0.3]), 46)]);
TKS('h_cal23', A(23) - 3, 'sala', 'day', 'caloy3', -75, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('h_rey24', A(24) - 3, 'sala', 'day', 'reyes', -40, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('h_kap25', A(25) - 3, 'sala', 'day', 'kap', -60, 1.0, 0.9, { dy: -0.05, fov: 34 });
// 26-29 the confession, live
TKS('i_conf26', A(26) - 3, 'sala', 'day', 'berta3', 45, 1.0, 0.84, { dy: -0.05, fov: 34, kicks: [[at(26, 0.08), 0.02], [at(26, 0.55), 0.025]] });
SH('i_room27', A(27) - 4, 'sala', 'day', [C(A(27) - 4, S_([0.6, 1.75, 5.6]), S_([0.4, 1.1, 0.0]), 56), C(Bn(27), S_([0.55, 1.7, 5.0]), S_([0.35, 1.1, 0.0]), 54)], { fx: { vig: 0.5 } });
TKS('i_che28', A(28) - 3, 'sala', 'day', 'cheska3', -90, 0.95, 0.86, { dy: -0.05, fov: 33, kicks: [[A(28) + 3, 0.02]] });
SH('i_pov29', A(29) - 4, 'sala', 'day', [C(A(29) - 4, S_([2.35, 1.5, 1.55]), S_([-0.35, 1.25, 0.2]), 40), C(Bn(29), S_([2.2, 1.5, 1.35]), S_([-0.35, 1.25, 0.2]), 36)]);
// 30-35 Migo's video, the notebook, the buyer walks
TKS('j_mig30', A(30) - 3, 'sala', 'day', 'migo3', 70, 0.9, 0.82, { dy: -0.04, fov: 34 });
SH('j_tv31', A(31) - 4, 'sala', 'day', [C(A(31) - 4, S_([1.25, 1.2, -1.35]), S_([0.3, 1.1, -2.2]), 44), C(Bn(31), S_([1.0, 1.25, -1.5]), S_([0.35, 1.2, -2.35]), 40)]);
SH('j_play32', A(32) - 4, 'sala', 'home', [C(A(32) - 4, S_([-1.15, 1.7, 4.3]), S_([-1.35, 0.95, 0.7]), 48), C(Bn(32), S_([-1.2, 1.6, 3.6]), S_([-1.35, 0.95, 0.7]), 44)], { night: true, fx: { sat: 0.7, vig: 0.6 } });
TKS('j_rey33', A(33) - 3, 'sala', 'day', 'reyes', -10, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('j_agt34', A(34) - 3, 'sala', 'day', 'agent3', 20, 0.95, 0.86, { dy: -0.05, fov: 34, kicks: [[A(34) + 3, 0.015]] });
TKS('j_mar35', A(35) - 3, 'sala', 'day', 'marco', -20, 1.0, 0.9, { dy: -0.05, fov: 34 });
// 36-40 Dennis has to choose
SH('k_grab36', A(36) - 4, 'sala', 'day', [C(A(36) - 4, S_([-0.3, 1.55, 3.0]), S_([-0.8, 1.2, 0.6]), 40), C(Bn(36), S_([-0.4, 1.5, 2.7]), S_([-0.8, 1.22, 0.6]), 38)]);
SH('k_mid37', A(37) - 4, 'sala', 'day', [C(A(37) - 4, S_([-0.9, 1.65, 4.6]), S_([-1.1, 1.1, 0.9]), 50), C(Bn(37), S_([-0.95, 1.6, 4.1]), S_([-1.1, 1.1, 0.9]), 48)], { fx: { vig: 0.45 } });
TKS('k_mig38', A(38) - 3, 'sala', 'day', 'migo3', 70, 0.9, 0.82, { dy: -0.04, fov: 34 });
TKS('k_den39', A(39) - 3, 'sala', 'day', 'dennis3', 30, 1.0, 0.86, { dy: -0.05, fov: 34 });
SH('k_hand40', A(40) - 4, 'sala', 'day', [C(A(40) - 4, S_([-0.2, 1.55, 3.6]), S_([-1.45, 1.1, 1.05]), 42), C(Bn(40), S_([-0.45, 1.45, 3.1]), S_([-1.45, 1.1, 1.05]), 38)], { fx: { warm: 0.25 } });
// 41-44 the decision and the family
TKS('l_cal41', A(41) - 3, 'sala', 'day', 'caloy3', -75, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('l_kap42', A(42) - 3, 'sala', 'day', 'kap', -60, 1.0, 0.9, { dy: -0.05, fov: 34 });
TKS('l_joy43', A(43) - 3, 'sala', 'day', 'joy3', 40, 1.0, 0.88, { dy: -0.05, fov: 33, fx: { warm: 0.2 } });
SH('l_fam44', A(44) - 4, 'sala', 'day', [C(A(44) - 4, S_([-1.2, 1.45, 4.0]), S_([-1.45, 1.0, 1.4]), 42), C(Bn(44), S_([-1.35, 1.35, 3.3]), S_([-1.5, 1.0, 1.5]), 38)], { fx: { warm: 0.35 } });
// 45-47 that night: Berta's call
SH('m_night45', A(45) - 8, 'yard', 'night', [C(A(45) - 8, Y([0.6, 1.5, 3.2]), Y([-2.4, 1.1, -0.8]), 46), C(Bn(45), Y([-0.3, 1.45, 2.2]), Y([-2.5, 1.2, -0.85]), 42)], { night: true, lampK: 1.0 });
TKS('m_ber46', A(46) - 3, 'yard', 'night', 'berta3', 20, 0.95, 0.84, { dy: -0.05, fov: 33, night: true, lampK: 1.0, fx: { vig: 0.55 } });
SH('m_end47', A(47) - 4, 'yard', 'night', [C(A(47) - 4, Y([-1.2, 1.55, 2.6]), Y([-2.5, 1.2, -0.85]), 44), C(TOTAL, Y([0.4, 2.2, 4.4]), Y([-0.6, 1.6, -1.6]), 52)], { night: true, lampK: 1.0, fx: { vig: 0.55 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(2) - 10, 'iris'], [A(3) - 10, 'zoom'], [A(6) - 6, 'whip'], [A(13) - 6, 'whip'], [A(22) - 8, 'whip'], [A(32) - 4, 'iris'], [A(33) - 3, 'iris'], [A(45) - 8, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text in the first or last seconds) =====
export const OVERLAYS = [
  { a: A(2) - 4, b: at(2, 0.18), k: 'chip', text: 'NOONG NAKARAAN...', col: '#ffd88a', y: 300 },
  { a: at(2, 0.2), b: at(2, 0.42), k: 'title', owner: 'JOY R. MENDOZA' },
  { a: at(2, 0.43), b: at(2, 0.61), k: 'list' },
  { a: A(3) - 6, b: at(3, 0.6), k: 'chip', text: 'SABADO, 10:00 NG UMAGA', col: '#ffd88a', y: 300 },
  { a: A(5), b: at(5, 0.6), k: 'name', name: 'SIR MARCO', sub: 'ang buyer', col: '#e8c070', y: 1660 },
  { a: A(6) - 2, b: Bn(6) + 4, k: 'live', v0: 1032, v1: 3480, user: 'chesk.vibes', cm: [['@kuya_jun', 'Congrats sa bagong bahay!'], ['@lablab.22', 'Sino si Sir? Pogi!']], cmAt: [0.3, 0.6] },
  { a: A(7) - 2, b: Bn(7) + 4, k: 'live', v0: 3480, v1: 10206, user: 'chesk.vibes', cm: [['@mars_tess', 'Mansion na ba \'yan?'], ['@ryan.ph', 'Magkano po?']], cmAt: [0.35, 0.65] },
  { a: A(16) - 2, b: Bn(16) + 4, k: 'live', v0: 12850, v1: 20114, user: 'chesk.vibes', cm: [['@kuya_jun', 'HALA.'], ['@lablab.22', "ANO 'YON?"], ['@mars_tess', "Huwag mong patayin, Ches!"]], cmAt: [0.15, 0.35, 0.55] },
  { a: at(19, 0.04), b: Bn(19) + 8, k: 'sig2', tag: 'HINDI PAREHO!' },
  { a: A(24), b: at(24, 0.5), k: 'name', name: 'ATTY. REYES', sub: 'abogado ni Tatay Ernesto', col: '#a8c8ff', y: 1660 },
  { a: at(24, 0.55), b: Bn(24) + 4, k: 'title', owner: 'JOY R. MENDOZA' },
  { a: A(25), b: at(25, 0.55), k: 'name', name: 'KAPITAN', sub: 'barangay', col: '#7ae07a', y: 1660 },
  { a: A(27) - 2, b: Bn(27) + 4, k: 'live', v0: 48120, v1: 50312, user: 'chesk.vibes', cm: [], cmAt: [] },
  { a: A(29) - 2, b: Bn(29) + 4, k: 'live', v0: 50312, v1: 50990, user: 'chesk.vibes', cm: [['@ryan.ph', 'UMAMIN SI LOLA!'], ['@mars_tess', "Report na 'yan!"], ['@lablab.22', 'Kawawa si Ate Joy!']], cmAt: [0.1, 0.25, 0.4] },
  { a: at(29, 0.55), b: Bn(29) + 4, k: 'chip', text: 'FOLLOWERS: 182K → 172K', col: '#ff8a8a', y: 300 },
  { a: A(32) - 2, b: Bn(32) + 6, k: 'rec', t0: 1234 },
  { a: at(33, 0.3), b: Bn(33) + 8, k: 'stamps', tag: 'GAWA-GAWA LANG!' },
  { a: A(45) - 6, b: at(45, 0.55), k: 'chip', text: 'KINAGABIHAN', col: '#a8c8ff', y: 300 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id;
  const night = S.night || S.light === 'night';
  const drive = ss(win(f, A(3) - 10, at(3, 0.45)));
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, trike: null, cart: null, cart2: null, spill: false, baonGate: false,
    houseDay: !night, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: false, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, kakanin: false, school: false, trikeY: null, motorY: null,
    night, salaDoor: id === 'h_door22' ? clamp((f - (A(22) - 8)) / 10) * (1 - ss(win(f, at(22, 0.75), Bn(22)))) : 0,
    cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: id === 'b_box2' ? 'open' : null,
    dining: id === 'j_play32' ? 'dn' : null,
    toyBox: true, rec: id === 'b_toy2',
    tvOn: S.set === 'sala' && f >= at(31, 0.6) && id !== 'j_play32', nbFloor: f >= at(9, 0.62) && f < at(33, 0.1),
    deedCT: S.set === 'sala' && f >= A(7) - 4 && !id.startsWith('b_') && id !== 'j_play32', sigCT: f >= at(19, 0.1) && id !== 'j_play32',
    carY: S.set === 'yard' && !night ? [lerp(-14, -0.2, drive), 7.6, 0] : (night && S.set === 'yard' ? [-0.2, 7.6, 0] : null),
    lampK: S.lampK ?? (S.set === 'yard' ? (night ? 1.0 : 0.0) : night ? 1.25 : 0.7) }; };

// ===== actors =====
const SPK = { 4: 'berta3', 5: 'marco', 6: 'cheska3', 8: 'agent3', 10: 'marco', 11: 'berta3', 12: 'dennis3', 14: 'joy3', 15: 'cheska3', 17: 'berta3', 18: 'joy3', 20: 'marco', 21: 'berta3',
  23: 'caloy3', 24: 'reyes', 25: 'kap', 26: 'berta3', 28: 'cheska3', 30: 'migo3', 32: 'berta2', 33: 'reyes', 34: 'agent3', 35: 'marco', 36: 'berta3', 38: 'migo3', 39: 'dennis3', 41: 'caloy3', 42: 'kap', 43: 'joy3', 46: 'berta3' };
const talking = (c, f) => { if (c === 'berta3' && f >= A(1) && f <= Bn(1) && shotAt(f).id === 'a_conf1') return true; for (const id in SPK) if (SPK[id] === c && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const PHONE = [0.95, 0.12, 1.65];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const phone = (c, side = 1, key = 'phone') => prop(key, c, 'hand', side, [0, 0.04, 0.02], { rx: -0.25, ry: 180 });
  const done = () => { for (const o of L) if (o.c && talking(o.c, f)) o.talk = f; return L; };
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const rm = (pred) => { const i = L.findIndex(pred); if (i >= 0) L.splice(i, 1); };
  const nod = (o, k = 1) => { o.head = [o.head[0], o.head[1] + 7 * k * Math.sin(f * 0.35), o.head[2]]; return o; };
  const sway = (o, k = 1) => { o.head = [o.head[0] + 6 * k * Math.sin(f * 0.21), o.head[1], o.head[2] + 3 * k * Math.sin(f * 0.13)]; return o; };
  const P = (o) => [o.x - X.sala, 0, o.z];

  // ---------------- SALA ----------------
  if (set === 'sala') {
    if (id === 'b_box2' || id === 'b_toy2') return done();
    if (id === 'j_play32') {   // Migo's video on the TV: last night's dinner (Ep2 outfits)
      const be = sit('berta2', S_([-2.15, 0, 0.38]), 20, 0.47, { seed: 2, ex: 'stern', armL: 'counter', armR: f > at(32, 0.6) ? 'count' : 'counter', lean: 0.15 }); look(be, [-2.15, 0, 0.38], [-1.35, 0, 0.38], 40); if (f > at(32, 0.55)) be.ex = 'grin';
      const dn = sit('dennis2', S_([-1.35, 0, 0.38]), -20, 0.47, { seed: 2, ex: 'sad', armL: 'counter', armR: 'counter', lean: 0.12 }); look(dn, [-1.35, 0, 0.38], [-2.15, 0, 0.38], 40);
      return done();
    }
    const after22 = f >= A(22) - 8, arrive = id === 'h_door22';
    const in13 = f >= A(13) - 6;
    // Berta
    let be;
    if (f >= A(36) - 4) { be = id === 'k_grab36' ? walk('berta3', A(36) - 4, at(36, 0.25), [BER, BER2].map(S_), { seed: 2, ex: 'cry', ry: face(BER2, DEN), armLw: 'chest', armRw: 'chest', armL: 'chest', armR: 'chest', lean: 0.1 }) : stand('berta3', S_(BER2), face(BER2, DEN), { seed: 2, ex: 'sad', armL: 'reach', armR: 'chest' }); }
    else be = stand('berta3', S_(BER), RY.ber, { seed: 2, ex: 'grin', armL: 'relax', armR: 'open' });
    // Marco, the agent, Dennis, Cheska
    const mr = stand('marco', S_(MAR), RY.mar, { seed: 6, ex: 'neutral', armL: 'relax', armR: 'relax' });
    const ag = stand('agent3', S_(AGT), RY.agt, { seed: 7, ex: 'smile', armL: 'relax', armR: 'relax' });
    let dn = stand('dennis3', S_(DEN), RY.den, { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' });
    const ch = stand('cheska3', S_(CHE), RY.che, { seed: 5, ex: 'grin', armL: 'open', armR: 'phone' }); phone('cheska3');
    prop('brief', 'marco', 'hand', -1, [0, -0.14, 0.0], {});
    if (f < at(10, 0.0)) prop('folder', 'agent3', 'hand', 1, [0, -0.06, 0.05], { rx: 0.2 });
    // Joy
    let jy = null;
    if (in13) { jy = id === 'f_enter13' ? walk('joy3', A(13) - 2, at(13, 0.75), [[-3.6, 0, 1.6], [-2.6, 0, 1.4], JOY].map(S_), { seed: 1, ex: 'smile', ry: RY.joy, armLw: 'offer', armRw: 'offer', armL: 'offer', armR: 'offer', stride: 0.9 }) : stand('joy3', S_(JOY), RY.joy, { seed: 1, ex: 'stern', armL: 'relax', armR: 'relax' });
      if (f < A(14) + 10) prop('tray', 'joy3', 'hand', 1, [-0.14, 0.02, 0.06], {}); }
    // the three who arrive
    let ca = null, ry = null, kp = null;
    if (after22) {
      ca = arrive ? walk('caloy3', A(22) - 2, at(22, 0.85), [DOOR_IN, DOOR_ST, CAL].map(S_), { seed: 4, ex: 'stern', ry: RY.cal, armLw: 'relax', armRw: 'relax' }) : stand('caloy3', S_(CAL), RY.cal, { seed: 4, ex: 'stern', armL: 'relax', armR: 'relax' });
      ry = arrive ? walk('reyes', at(22, 0.15), Bn(22), [DOOR_IN, DOOR_ST, REY].map(S_), { seed: 8, ex: 'neutral', ry: RY.rey, armLw: 'relax', armRw: 'relax' }) : stand('reyes', S_(REY), RY.rey, { seed: 8, ex: 'neutral', armL: 'relax', armR: 'relax' });
      kp = arrive ? walk('kap', at(22, 0.3), Bn(22) + 4, [DOOR_IN, [3.0, 0, 0.35], KAP].map(S_), { seed: 9, ex: 'stern', ry: RY.kap, armLw: 'relax', armRw: 'relax' }) : stand('kap', S_(KAP), RY.kap, { seed: 9, ex: 'stern', armL: 'relax', armR: 'relax' });
      if (f < A(33) - 3) prop('folder', 'reyes', 'hand', -1, [0, -0.06, 0.05], { rx: 0.2 });
    }
    // Migo
    let mg = null;
    if (f >= A(30) - 3) {
      if (id === 'j_tv31') { mg = walk('migo3', A(31) - 4, at(31, 0.55), [[-0.45, 0, -0.35], [0.35, 0, -0.55], TVP].map(S_), { seed: 3, ex: 'stern', ry: 180, armLw: 'relax', armRw: [0.8, 0.1, 0.9], armR: 'reach', armL: 'relax', stride: 0.8 }); if (!mg.moving) { mg.ry = 180; mg.armR = f > at(31, 0.6) ? 'relax' : 'reach'; } }
      else if (f < A(31) - 4) mg = stand('migo3', S_(MIG), 100, { seed: 3, ex: 'stern', armL: 'relax', armR: 'offer' });
      else if (f < A(44) - 4) mg = stand('migo3', S_(MIG), 100, { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' });
      else mg = walk('migo3', A(44) - 4, at(44, 0.35), [MIG, MIGF].map(S_), { seed: 3, ex: 'smile', ry: 0, armLw: 'relax', armRw: 'relax', run: true, stride: 0.8 });
      if (f < A(31) - 4 || id === 'j_tv31') prop('cam', 'migo3', 'hand', 1, [0, 0.03, 0.05], {});
    }
    // eye-lines: everyone watches the speaker / Joy
    const focus = f >= A(36) - 4 ? DEN : f >= A(30) - 3 && f < A(33) - 3 ? MIG : f >= A(26) - 3 && f < A(30) - 3 ? BER : f >= A(22) - 8 && f < A(26) - 3 ? REY : in13 ? JOY : BER;
    for (const [o, pos] of [[mr, MAR], [ag, AGT], [ch, CHE]]) if (o) look(o, pos, focus, 40);
    if (ca && !ca.moving) look(ca, CAL, focus, 40); if (ry && !ry.moving) look(ry, REY, focus, 40); if (kp && !kp.moving) look(kp, KAP, focus, 40);
    if (!be.moving && f < A(36) - 4) look(be, BER, in13 && f < A(26) - 3 ? JOY : MAR, 45);
    if (f < A(36) - 4) look(dn, DEN, in13 ? JOY : BER, 45);
    if (jy && !jy.moving) look(jy, JOY, f >= A(36) - 4 ? DEN : f >= A(19) && f < A(22) ? MAR : BER, 40);
    if (mg && !mg.moving && id !== 'j_tv31') look(mg, f >= A(44) - 4 ? MIGF : MIG, f >= A(36) - 4 ? DEN : f < A(31) - 4 ? KAP : BER, 40);
    ch.armL = f % 80 < 40 ? 'open' : 'wave'; if (f >= A(13)) ch.armL = 'relax';

    // per-line acting
    if (id === 'd_che6' || id === 'd_pov7') { ch.ex = 'laugh'; ch.armL = f % 60 < 30 ? 'wave' : 'point'; be.ex = 'laugh'; be.armR = 'open'; mr.ex = 'smile'; }
    if (id === 'd_agt8') { ag.ex = 'grin'; ag.armR = 'offer'; prop('folder', 'agent3', 'hand', 1, [0, 0.02, 0.06], { rx: -0.6 }); rm((o) => o.p === 'folder' && o.off[1] < 0); }
    if (id === 'd_nb9') { const t = clamp((f - at(9, 0.3)) / 10); if (f < at(9, 0.62)) add({ p: 'nb', at: [X.sala - 0.52 + 0.1 * (1 - t), lerp(0.85, 0.03, t * t), -0.66 + 0.15 * (1 - t)], rx: Math.PI / 2 * t, ry: 30 }); }
    if (id === 'e_mar10' || id === 'g_mar20') { mr.armL = 'hold'; mr.armR = 'hold'; mr.ex = id === 'g_mar20' ? 'stern' : 'neutral'; mr.head = [-12, 0, 0]; prop('paper', 'marco', 'hand', 1, [-0.04, 0.02, 0.08], { rx: -1.1 }); rm((o) => o.p === 'brief'); if (id === 'g_mar20' && f > at(20, 0.4)) { mr.head = [0, 0, 0]; look(mr, MAR, BER, 35); } }
    if (id === 'e_ber11') { be.ex = 'laugh'; be.armR = f > at(11, 0.6) ? 'point' : 'open'; be.armL = 'chest'; look(be, BER, MAR, 40); }
    if (id === 'e_den12') { dn.ry = face(DEN, BER); dn.ex = 'shock'; dn.lean = 0.12; dn.armR = 'point'; look(dn, DEN, BER, 30); be.ex = 'shock'; }
    if (id === 'f_enter13') { be.ex = 'shock'; dn.ex = 'shock'; ch.ex = 'shock'; }
    if (id === 'f_joy14') { jy.ex = f > at(14, 0.45) ? 'stern' : 'smile'; jy.armL = 'relax'; jy.armR = f > at(14, 0.5) ? 'chest' : 'relax'; rm((o) => o.p === 'tray'); look(jy, JOY, MAR, 40); }
    if (f >= A(14) && f < A(17)) { be.ex = 'shock'; dn.ex = 'shock'; ag.ex = 'shock'; mr.ex = 'neutral'; }
    if (id === 'f_che15') { ch.ex = 'shock'; ch.armL = 'mouth'; }
    if (id === 'g_ber17') { be.ex = f > at(17, 0.3) ? 'stern' : 'laugh'; be.armR = 'open'; be.armL = f > at(17, 0.5) ? 'point' : 'relax'; look(be, BER, JOY, 45); }
    if (id === 'g_joy18') { jy.ex = 'stern'; jy.armR = f > at(18, 0.5) ? 'open' : 'chest'; look(jy, JOY, BER, 40); }
    if (id === 'g_ber21') { be.ex = 'stern'; be.armR = 'point'; be.lean = 0.12; look(be, BER, MAR, 45); mr.ex = 'shock'; }
    if (id === 'h_door22') { be.ex = 'shock'; ag.ex = 'shock'; }
    if (id === 'h_cal23') { ca.ex = 'stern'; ca.armR = f > at(23, 0.3) ? 'open' : 'relax'; look(ca, CAL, BER, 40); }
    if (id === 'h_rey24') { ry.ex = 'neutral'; ry.armR = f > at(24, 0.5) ? 'offer' : 'relax'; if (f > at(24, 0.5)) prop('paper', 'reyes', 'hand', 1, [-0.04, 0.02, 0.08], { rx: -0.9 }); }
    if (id === 'h_kap25') { kp.ex = 'stern'; kp.armR = f > at(25, 0.55) ? 'point' : 'open'; look(kp, KAP, BER, 40); }
    if (f >= A(24) && f < A(26)) { be.ex = 'shock'; ag.ex = 'sad'; }
    if (id === 'a_conf1' || id === 'i_conf26') { be.ex = 'stern'; be.lean = 0.14; be.armR = 'point'; be.armL = f % 50 < 25 ? 'open' : 'chest'; look(be, BER, JOY, 45); if (f > at(26, 0.7) || (id === 'a_conf1' && f > at(1, 0.6))) be.armR = 'chest'; }
    if (f >= Bn(26) && f < A(30) - 3) { be.ex = 'shock'; be.armL = 'mouth'; for (const o of [mr, ag, dn, jy, ca, ry, kp]) if (o) o.ex = 'shock'; }
    if (id === 'i_che28' || id === 'i_pov29') { ch.ex = 'shock'; ch.armL = 'mouth'; if (id === 'i_che28') look(ch, CHE, BER, 40); }
    if (id === 'j_mig30') { mg.ex = 'stern'; mg.armR = 'offer'; look(mg, MIG, KAP, 40); }
    if (id === 'j_rey33') { ry.ex = 'stern'; ry.armR = 'hold'; ry.armL = 'relax'; prop('nb', 'reyes', 'hand', 1, [0, 0.03, 0.06], { rx: -0.9 }); look(ry, REY, AGT, 40); }
    if (id === 'j_agt34') { ag.ex = 'shock'; ag.armL = 'shake'; ag.armR = f > at(34, 0.55) ? 'point' : 'shake'; look(ag, AGT, BER, 45); }
    if (id === 'j_mar35') { mr.ex = 'stern'; mr.armR = 'carry'; look(mr, MAR, KAP, 35); }
    if (f >= A(36) - 4) { dn.ry = 0; dn.ex = 'sad'; if (!be.moving) { be.ex = id === 'k_grab36' ? 'cry' : 'sad'; be.armR = 'chest'; be.armL = id === 'k_grab36' ? 'mouth' : 'chest'; look(be, BER2, DEN, 40); } }
    if (id === 'k_mid37') { dn.ex = 'sad'; dn.head = [6 + 4 * Math.sin(f * 0.05), 28 * Math.sin(f * 0.035), 0]; }
    if (id === 'k_mig38') { mg.ex = 'sad'; look(mg, MIG, DEN, 40); }
    if (id === 'k_den39') { dn.ry = 20; dn.ex = f > at(39, 0.35) ? 'stern' : 'cry'; dn.armR = f > at(39, 0.55) ? 'chest' : 'relax'; look(dn, DEN, f > at(39, 0.6) ? JOY : BER, 40); }
    if (f >= A(40) - 4) {
      rm((o) => o.c === 'dennis3');
      dn = id === 'k_hand40' ? walk('dennis3', A(40) - 2, at(40, 0.45), [DEN, DEN2].map(S_), { seed: 3, ex: 'warm', ry: face(DEN2, JOY), armLw: 'relax', armRw: 'relax', stride: 0.9 }) : stand('dennis3', S_(DEN2), face(DEN2, JOY), { seed: 3, ex: 'warm', armL: 'relax', armR: 'relax' });
      if (!dn.moving) { dn.armR = 'reach'; dn.ry = face(DEN2, JOY) + 50; jy.ry = face(JOY, DEN2) - 50; jy.armL = 'reach'; jy.armR = 'relax'; jy.ex = 'moved'; look(jy, JOY, DEN2, 40); look(dn, DEN2, JOY, 40); }
      be.ex = 'cry';
    }
    if (id === 'l_cal41') { ca.ex = 'sad'; ca.armR = 'open'; look(ca, CAL, BER2, 45); }
    if (id === 'l_kap42') { kp.ex = 'stern'; kp.armR = f > at(42, 0.4) ? 'point' : 'open'; look(kp, KAP, BER2, 45); }
    if (id === 'l_joy43') { jy.ry = 50; jy.ex = 'warm'; jy.armR = 'chest'; jy.armL = 'relax'; dn.armR = 'relax'; look(jy, JOY, BER2, 40); }
    if (f >= A(44) - 4) { jy.ry = 25; dn.ry = -25; dn.armR = 'relax'; jy.armR = 'relax'; jy.ex = 'moved'; dn.ex = 'moved';
      if (!mg.moving) { mg.ry = 0; mg.ex = 'smile'; dn.armL = [0.95, 0.05, 0.55]; jy.armL = 'relax'; jy.armR = [0.95, 0.05, 0.55]; look(jy, JOY, MIGF, 40); look(dn, DEN2, MIGF, 40); mg.head = [-14, 0, 0]; } }
    // who is in frame: drop people the close-up camera would sit inside
    if (id === 'a_conf1') { for (const c of ['joy3', 'caloy3', 'reyes', 'kap', 'migo3']) rm((o) => o.c === c); }
    return done();
  }

  // ---------------- YARD ----------------
  if (set === 'yard') {
    if (S.night) {
      const be = stand('berta3', Y(BNY), 30, { seed: 2, ex: 'stern', armL: 'relax', armR: PHONE }); phone('berta3', 1, 'phone2'); be.head = [-6, -12, 0];
      if (id === 'm_ber46') { be.ex = f > at(46, 0.55) ? 'grin' : 'stern'; be.head = [-4, -6, 0]; }
      if (id === 'm_end47') { be.ry = 30 + 60 * ss(win(f, A(47), at(47, 0.5))); be.armR = 'relax'; rm((o) => o.p === 'phone2'); be.ex = 'stern'; }
      return done();
    }
    const be = stand('berta3', Y(BDOOR), face(BDOOR, AGE), { seed: 2, ex: 'grin', armL: 'relax', armR: 'relax' });
    const ag = walk('agent3', at(3, 0.4), Bn(3), [[0.85, 0, 5.4], AGE].map(Y), { seed: 7, ex: 'smile', ry: face(AGE, BDOOR), armLw: 'relax', armRw: 'relax' });
    const mr = walk('marco', at(3, 0.48), Bn(3) + 8, [[1.6, 0, 5.8], MRY].map(Y), { seed: 6, ex: 'neutral', ry: face(MRY, BDOOR), armLw: 'relax', armRw: 'relax' });
    prop('folder', 'agent3', 'hand', 1, [0, -0.06, 0.05], { rx: 0.2 }); prop('brief', 'marco', 'hand', -1, [0, -0.14, 0.0], {});
    if (f < at(3, 0.4)) { rm((o) => o.c === 'agent3'); rm((o) => o.p === 'folder'); }
    if (f < at(3, 0.48)) { rm((o) => o.c === 'marco'); rm((o) => o.p === 'brief'); }
    look(be, BDOOR, MRY, 40); if (!ag.moving) look(ag, AGE, BDOOR, 30); if (!mr.moving) look(mr, MRY, BDOOR, 30);
    if (id === 'c_car3') { be.armR = f > at(3, 0.6) ? 'wave' : 'relax'; }
    if (id === 'c_ber4') { be.ex = 'laugh'; be.armR = 'open'; be.armL = f > at(4, 0.5) ? 'open' : 'chest'; }
    if (id === 'c_mar5') { mr.ex = 'neutral'; mr.armR = f > at(5, 0.4) ? 'open' : 'relax'; nod(mr, 0.4); }
    return done();
  }
  return done();
};
