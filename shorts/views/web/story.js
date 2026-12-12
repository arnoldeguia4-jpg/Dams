// "Isang View": shots, cameras, 3D actors, props and phone overlays keyed to the narrator's 30 lines (timing.js), 30 fps.
// Narrator (Kuya Pedro Penduko) is Paolo's voice-over: nobody lip-flaps to it. Faces stay clear: no overlay on a face,
// characters keep space between them, no body contact poses.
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
const ST = X.street, HX = X.house, CL = X.cls;
const P = (p) => [ST + p[0], p[1], p[2]];   // street-local -> world
const Q = (p) => [HX + p[0], p[1], p[2]];   // house-local -> world
const K = (p) => [CL + p[0], p[1], p[2]];   // classroom-local -> world
const fxFB = { sat: 0.55, warm: 0.5, vig: 0.5 };   // old-video look

// ----- places -----
const BENCH = [4.3, 0, -3.05];                       // street: Papa's seat in the terminal shed (seat 0.6)
const JEEP = [0.4, -0.5, 90];                        // street: Papa's jeep, front toward +x (front bumper ~x 3.0)
const DANCE_H = [-1.0, 0, -0.85], TRIPOD_H = [-0.25, 0, 0.55];   // house: dance spot, phone tripod
const BED = [-1.0, 0, 0.12];                          // house: the bench Paolo uses as his bed (seat 0.47)
const STOOL_P = [-0.1, 0, -0.3], STOOL_T = [1.3, 0, -0.3];       // house: dinner stools (seat 0.45)
const DESK_P = [0.7, 0, 1.15];                        // classroom: Paolo's armchair (seat 0.38, faces -z)

// ===== shots =====
SH('a_papa1', 0, 'street', 'lab', [C(0, [ST + 3.1, 1.3, -0.9], [ST + 4.3, 1.05, -3.0], 40), C(A(2) - 1, [ST + 3.35, 1.25, -1.3], [ST + 4.3, 1.05, -3.0], 36)]);
TKS('a_paolo2', A(2), 'cls', 'lab', 'paolo', -165, 1.15, 1.0, { dy: -0.12, up: 0.0, fov: 34 });
SH('a_buy2', at(2, 0.42), 'street', 'lab', [C(at(2, 0.42), [ST + 0.8, 1.45, 5.0], [ST + 0.55, 1.05, 0.9], 50), C(A(3) - 1, [ST + 0.7, 1.4, 4.6], [ST + 0.5, 1.08, 0.9], 48)]);
SH('b_dance3', A(3) - 2, 'house', 'home', [C(A(3) - 2, [HX - 1.0, 1.25, 1.75], [HX - 1.0, 1.05, -0.85], 40), C(A(4) - 1, [HX - 1.0, 1.2, 1.45], [HX - 1.0, 1.08, -0.85], 38)]);
SH('b_type4', A(4), 'street', 'lab', [C(A(4), [ST + 4.3, 1.4, -0.9], [ST + 4.3, 1.12, -3.05], 40), C(A(5) - 1, [ST + 4.3, 1.38, -1.15], [ST + 4.3, 1.14, -3.05], 38)], { fx: { warm: 0.18 } });
TKS('b_cringe5', A(5), 'house', 'home', 'paoloD', 0, 1.3, 1.05, { dy: 0.2, up: 0.0, fov: 38 });
SH('c_class6', A(6) - 2, 'cls', 'lab', [C(A(6) - 2, [CL + 2.6, 1.55, -2.3], [CL + 0.6, 1.0, 1.0], 46), C(A(7) - 1, [CL + 2.4, 1.5, -2.1], [CL + 0.6, 1.0, 0.9], 44)]);
SH('c_delete7', A(7), 'cls', 'lab', [C(A(7), [CL + 0.7, 1.25, -0.05], [CL + 0.7, 0.92, 1.15], 40), C(at(7, 0.5), [CL + 0.7, 1.2, 0.05], [CL + 0.7, 0.92, 1.15], 38)]);
SH('c_type7', at(7, 0.5), 'street', 'lab', [C(at(7, 0.5), [ST + 3.0, 1.35, -0.6], [ST + 4.3, 1.0, -3.0], 42), C(A(8) - 1, [ST + 3.3, 1.3, -1.0], [ST + 4.3, 1.0, -3.0], 38)]);
SH('d_canteen8', A(8), 'cls', 'lab', [C(A(8), [CL - 1.4, 1.32, -0.1], [CL - 1.4, 1.12, -2.2], 42), C(at(8, 0.33), [CL - 1.4, 1.3, -0.35], [CL - 1.4, 1.14, -2.2], 40)]);
SH('d_draw8', at(8, 0.33), 'cls', 'lab', [C(at(8, 0.33), [CL + 0.7, 1.3, -0.95], [CL + 0.7, 1.12, 0.75], 40), C(at(8, 0.66), [CL + 0.7, 1.28, -0.75], [CL + 0.7, 1.12, 0.75], 38)]);
SH('d_trend8', at(8, 0.66), 'house', 'home', [C(at(8, 0.66), [HX - 1.0, 1.25, 1.75], [HX - 1.0, 1.05, -0.85], 40), C(A(9) - 1, [HX - 1.0, 1.2, 1.5], [HX - 1.0, 1.08, -0.85], 38)]);
SH('e_chant9', A(9) - 2, 'cls', 'lab', [C(A(9) - 2, [CL + 0.7, 1.7, -1.4], [CL + 0.7, 0.85, 1.4], 48), C(A(10) - 1, [CL + 0.7, 1.65, -1.2], [CL + 0.7, 0.85, 1.4], 44)]);
SH('f_bday10', A(10) - 6, 'house', 'home', [C(A(10) - 6, [HX + 0.65, 1.55, 3.2], [HX + 0.65, 0.95, -0.2], 50), C(A(11) - 1, [HX + 0.65, 1.5, 2.9], [HX + 0.65, 0.95, -0.2], 48)]);
SH('f_baby11', A(11), 'street', 'lab', [C(A(11), [ST + 4.3, 0.85, 0.6], [ST + 3.9, 0.62, -1.4], 40), C(A(12) - 1, [ST + 4.25, 0.8, 0.25], [ST + 3.9, 0.62, -1.4], 36)], { fx: fxFB });
SH('f_laugh12', A(12), 'cls', 'lab', [C(A(12), [CL, 1.5, 2.6], [CL, 1.12, -0.9], 56), C(A(13) - 1, [CL, 1.48, 2.3], [CL, 1.14, -0.9], 52)]);
TKS('f_janine13', A(13), 'cls', 'lab', 'janine', 180, 1.1, 0.95, { dy: -0.1, up: 0.0, fov: 34 });
TKS('f_hurt13', at(13, 0.62), 'cls', 'lab', 'paolo', 180, 1.05, 0.9, { dy: -0.1, up: 0.0, fov: 34 });
SH('g_bed14', A(14), 'house', 'night', [C(A(14), [HX - 1.0, 1.15, 1.35], [HX - 1.0, 0.95, 0.12], 40), C(at(14, 0.45), [HX - 1.0, 1.1, 1.15], [HX - 1.0, 0.95, 0.12], 36)], { fx: { warm: 0.1, vig: 0.5 } });
SH('g_block14', at(14, 0.45), 'house', 'night', [C(at(14, 0.45), [HX - 1.0, 0.95, 0.55], [HX - 1.0, 0.78, 0.25], 34), C(A(15) - 1, [HX - 1.0, 0.93, 0.5], [HX - 1.0, 0.78, 0.25], 32)], { fx: { warm: 0.1, vig: 0.5 } });
SH('g_dinner15', A(15) - 4, 'house', 'home', [C(A(15) - 4, [HX + 0.6, 1.5, 3.1], [HX + 0.6, 0.9, -0.3], 48), C(at(15, 0.45), [HX + 0.6, 1.45, 2.8], [HX + 0.6, 0.9, -0.3], 46)], { fx: { warm: 0.25 } });
TKS('g_papa15', at(15, 0.45), 'house', 'home', 'papa', -45, 1.05, 0.9, { dy: -0.1, up: 0.02, fov: 34, fx: { warm: 0.25 } });
SH('h_happy16', A(16) - 6, 'street', 'lab', [C(A(16) - 6, [ST - 2.0, 1.3, 1.6], [ST - 2.0, 1.1, -2.6], 44), C(A(17) - 1, [ST - 1.4, 1.3, 1.6], [ST - 1.4, 1.1, -2.6], 44)]);
SH('h_dance17', A(17), 'house', 'home', [C(A(17), [HX - 1.0, 1.25, 1.75], [HX - 1.0, 1.05, -0.85], 40), C(A(18) - 1, [HX - 1.0, 1.2, 1.45], [HX - 1.0, 1.08, -0.85], 38)]);
TKS('h_medal18', A(18) - 2, 'house', 'home', 'paolo', 0, 1.25, 1.1, { dy: -0.22, up: -0.04, fov: 36 });
SH('i_scroll19', A(19), 'house', 'night', [C(A(19), [HX - 1.0, 1.15, 1.35], [HX - 1.0, 0.95, 0.12], 40), C(at(19, 0.35), [HX - 1.0, 1.1, 1.15], [HX - 1.0, 0.95, 0.12], 36)], { fx: { vig: 0.5 } });
SH('i_stats19', at(19, 0.35), 'house', 'night', [C(at(19, 0.35), [HX - 1.0, 0.95, 0.55], [HX - 1.0, 0.78, 0.25], 34), C(Bn(20), [HX - 1.0, 0.93, 0.5], [HX - 1.0, 0.78, 0.25], 32)]);
SH('j_terminal21', A(21) - 2, 'street', 'dawn', [C(A(21) - 2, [ST + 4.3, 1.35, -1.2], [ST + 4.3, 1.2, -3.05], 38), C(A(22) - 1, [ST + 4.3, 1.32, -1.5], [ST + 4.3, 1.2, -3.05], 35)], { fx: { warm: 0.3 } });
SH('j_class22', A(22), 'cls', 'lab', [C(A(22), [CL, 1.5, 2.6], [CL, 1.12, -0.9], 56), C(A(23) - 1, [CL, 1.48, 2.3], [CL, 1.14, -0.9], 52)], { fx: { sat: 0.75 } });
TKS('j_paolo23', A(23) - 4, 'house', 'night', 'paoloH', 0, 1.05, 0.82, { dy: -0.1, up: 0.0, fov: 34, fx: { vig: 0.5 } });
SH('k_unblock24', A(24), 'house', 'night', [C(A(24), [HX - 1.0, 0.95, 0.55], [HX - 1.0, 0.78, 0.25], 34), C(at(24, 0.72), [HX - 1.0, 0.93, 0.5], [HX - 1.0, 0.78, 0.25], 32)], { fx: { vig: 0.45 } });
TKS('k_smile24', at(24, 0.72), 'house', 'night', 'paoloH', 0, 1.25, 1.05, { dy: -0.22, up: 0.0, fov: 34, fx: { vig: 0.45 } });
SH('l_dance26', A(26) - 2, 'street', 'lab', [C(A(26) - 2, [ST + 4.15, 1.4, 3.5], [ST + 4.15, 1.0, -0.9], 52), C(at(26, 0.55), [ST + 4.15, 1.36, 3.2], [ST + 4.15, 1.02, -0.9], 50)]);
SH('l_dance26b', at(26, 0.55), 'street', 'lab', [C(at(26, 0.55), [ST + 2.9, 1.45, 3.3], [ST + 4.0, 1.0, -0.9], 50), C(A(27) - 1, [ST + 3.1, 1.4, 3.0], [ST + 4.1, 1.0, -0.9], 48)]);
SH('m_class27', A(27) - 2, 'cls', 'lab', [C(A(27) - 2, [CL + 0.7, 1.55, -1.3], [CL + 0.7, 1.0, 1.4], 46), C(A(28) - 1, [CL + 0.7, 1.5, -1.1], [CL + 0.7, 1.0, 1.4], 42)]);
SH('n_profile28', A(28) - 2, 'street', 'night', [C(A(28) - 2, [ST + 4.5, 1.4, 2.7], [ST + 3.9, 1.08, -0.9], 48), C(Bn(30) - 10, [ST + 4.5, 1.38, 2.4], [ST + 3.95, 1.1, -0.9], 46), C(Bn(30) + 40, [ST + 4.85, 1.4, 3.2], [ST + 4.4, 1.08, -0.9], 54)], { fx: { warm: 0.12, vig: 0.45 } });
export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(3) - 2, 'whip'], [A(6) - 2, 'zoom'], [A(8), 'whip'], [A(10) - 6, 'iris'], [A(14), 'zoom'], [A(16) - 6, 'whip'], [A(21) - 2, 'zoom'], [A(26) - 2, 'whip'], [A(28) - 2, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 40)) / 36) });

// ===== overlays (phone app screens) =====
const PAPA = (text, o = {}) => ({ who: 'papa', name: 'Papa_Jun_Jeep', text, ...o });
export const OVERLAYS = [
  { a: 20, b: A(2) - 6, k: 'name', name: 'PAPA JUN', sub: 'tsuper, bagong TikToker', col: '#f2c230', y: 1660 },
  { a: A(2) + 4, b: at(2, 0.4), k: 'name', name: 'PAOLO', sub: 'Grade 10, ang nagkukwento', col: '#3ad8e8', y: 1660 },
  { a: A(3) + 4, b: A(4) - 1, k: 'app', who: 'paolo', user: 'paolo.galaw', cap: 'bagong galaw, pa-cool lang', likes: '2', comments: '0', shares: '0' },
  { a: A(4), b: A(5) - 1, k: 'comments', count: 1, rows: [PAPA("ANAK KO 'YAN!!! ANG GALING!!! CLAP CLAP CLAP. —Papa", { big: true, at: 0.2, liked: true })] },
  { a: at(5, 0.2), b: A(6) - 3, k: 'words', dur: 1.4, items: [['CLAP', 230, 300, 120, '#f2c230', -10], ['CLAP', 540, 250, 120, '#ff6a8a', 4], ['CLAP', 850, 300, 120, '#3ad8e8', 10], ['—Papa', 540, 430, 90, '#ffffff', 0]] },
  { a: A(6) + 4, b: A(7) - 3, k: 'words', dur: 1.4, items: [["ANAK KO 'YAN!", 540, 260, 130, '#f2c230', -4]] },
  { a: A(7) + 2, b: at(7, 0.5) - 1, k: 'comments', count: 1, rows: [PAPA("ANAK KO 'YAN!!! ANG GALING!!! CLAP CLAP CLAP. —Papa", { del: 1.6 })] },
  { a: A(8), b: at(8, 0.33) - 1, k: 'comments', count: 1, rows: [PAPA('Ingat sa sahig, anak, madulas. —Papa', { at: 0.5 })] },
  { a: at(8, 0.33), b: at(8, 0.66) - 1, k: 'comments', count: 1, rows: [PAPA("Ipa-frame natin 'yan. —Papa", { at: 0.5 })] },
  { a: at(8, 0.66), b: A(9) - 3, k: 'comments', count: 1, rows: [PAPA('Anak, may problema ka ba? —Papa', { at: 0.5 })] },
  { a: at(9, 0.3), b: A(10) - 8, k: 'words', dur: 1.6, items: [['"ANAK NI PAPA!"', 540, 250, 120, '#f2c230', -3]] },
  { a: A(11) + 2, b: A(12) - 1, k: 'app', who: 'papa', user: 'Papa_Jun_Jeep', cap: 'Happy birthday anak! Dati ka pa palang sumasayaw. @paolo.galaw', likes: '41', comments: '17', shares: '9' },
  { a: A(12) + 4, b: A(13) - 1, k: 'words', dur: 1.0, items: [['HAHAHA', 300, 270, 110, '#ffffff', -8], ['HAHAHA', 790, 320, 100, '#f2c230', 8]] },
  { a: A(13) + 2, b: at(13, 0.62) - 1, k: 'stitch' },
  { a: at(14, 0.45) + 4, b: A(15) - 6, k: 'dialog', title: 'I-block si Papa_Jun_Jeep?', text: 'Hindi na niya makikita ang mga video mo.', btn: 'I-block', press: 1.6 },
  { a: at(17, 0.55), b: A(18) - 1, k: 'views', text: '12 views' },
  { a: at(18, 0.3), b: A(19) - 1, k: 'views', text: '4 views', col: '#ff6a8a', y: 1560 },
  { a: at(19, 0.35) + 2, b: Bn(20) + 2, k: 'analytics', hl: (A(20) - at(19, 0.35)) / 30 + 0.2 },
  { a: at(21, 0.25), b: A(22) - 1, k: 'counter', n: 308, y: 1560 },
  { a: at(22, 0.35), b: A(23) - 1, k: 'views', text: '0 shares', col: '#ff6a8a', y: 1560 },
  { a: A(24) + 4, b: at(24, 0.72) - 2, k: 'dialog', title: 'I-unblock si Papa_Jun_Jeep?', text: 'Makikita na niya ulit ang mga video mo.', btn: 'I-unblock', press: 1.4 },
  { a: A(25) - 6, b: Bn(25) + 10, k: 'toast', title: 'Papa_Jun_Jeep nag-comment', text: 'Anak, kumain ka na ba? May sinigang sa kaldero. —Papa' },
  { a: A(26) + 4, b: A(27) - 1, k: 'app', who: 'paolo', user: 'paolo.galaw', cap: 'Kami ni @Papa_Jun_Jeep. Sayaw tayo, Pa!', likes: '87', comments: '24', shares: '3', liked: true },
  { a: A(28) - 2, b: A(29) + 24, k: 'profile', open: (A(29) - (A(28) - 2)) / 30 },
  { a: A(30) - 4, b: TOTAL, k: 'cap', text: 'Para sa susunod mong sayaw, anak. May kasama ka na. —Papa' },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f);
  const night = S.light === 'night';
  const dawnT = S.id === 'n_profile28';
  return { rain: 0, flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, trike: null, cart: null, cart2: null,
    houseDay: S.set === 'house' && S.light !== 'night', motor: [-40, 0, 0, 0, 0, 0], bench: 1,
    jeep: S.set === 'street' && S.id !== 'h_happy16' ? [JEEP[0], JEEP[1], JEEP[2], night || dawnT ? 3.0 : 0] : null,
    sopas: S.id.startsWith('g_dinner') || S.id === 'g_papa15', cake: S.id === 'f_bday10', envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false,
    phoneStand: (S.id === 'b_dance3' || S.id === 'd_trend8' || S.id === 'h_dance17') ? Q(TRIPOD_H) : null,
    lampK: S.lampK ?? (S.set === 'house' ? (night ? 1.3 : 0.6) : S.set === 'street' ? (night ? 1.6 : 0.4) : 0.6) }; };

// ===== actors =====
// dance: stepping in place, alternating arm moves on the beat, hip sway; `sloppy` makes it off-beat and stiff (Papa practising)
const MOVES = [[[0.3, 2.7, 0.3], [0.2, 0.3, 1.9]], [[1.3, 0.3, 0.2], [1.3, 0.3, 0.2]], [[0.2, 1.4, 1.9], [0.2, 1.4, 1.9]], [[0.3, 0.3, 1.9], [0.3, 2.7, 0.3]], [[1.0, 0.9, 1.4], [0.1, 0.2, 0.4]], [[0.1, 0.2, 0.4], [1.0, 0.9, 1.4]]];
const BUDOTS = [[[0.7, 1.1, 1.0], [0.4, 0.5, 0.6]], [[0.4, 0.5, 0.6], [0.7, 1.1, 1.0]]];
const dance = (o, f, k = 0, sloppy = false, set = MOVES) => { const beat = sloppy ? 13 : 10, i = Math.floor((f + k) / beat), u = ((f + k) % beat) / beat;
  const m0 = set[i % set.length], m1 = set[(i + 1) % set.length], e = ss(Math.min(1, u * (sloppy ? 1.3 : 2.2)));
  const mix = (a, b) => a.map((v, j) => lerp(v, b[j], e));
  o.armL = mix(m0[0], m1[0]); o.armR = mix(m0[1], m1[1]); o.mode = 'walk'; o.phase = (f + k) / (sloppy ? 26 : 20); o.ry += Math.sin((f + k) * (sloppy ? 0.19 : 0.31)) * (sloppy ? 10 : 18);
  o.head = [8 * Math.sin((f + k) * 0.31), sloppy ? 6 : -4, 6 * Math.sin((f + k) * 0.155)]; o.lean = sloppy ? 0.06 : -0.02; return o; };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', armL: w.moving ? undefined : (o.armL ?? 'relax'), armR: w.moving ? undefined : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const phoneIn = (c, k = 'phone', side = 1, off = [-0.02, 0.0, 0.06]) => add({ p: k, on: c, part: 'hand', side, off, rx: -0.9, follow: true });
  const typing = (o) => { o.armL = [0.6, 0.15, 1.45]; o.armR = [0.62, 0.12, 1.5 + 0.08 * Math.sin(f * 1.7)]; return o; };

  // ---------------- STREET ----------------
  if (set === 'street') {
    if (id === 'a_papa1' || id === 'b_type4' || id === 'c_type7' || id === 'j_terminal21') {   // Papa on the shed bench with his phone
      const pa = sit('papa', P(BENCH), 0, 0.6, { seed: 2, ex: 'grin', lean: 0.12 }); typing(pa); pa.head = [0, 14, 0]; phoneIn('papa');
      if (id === 'a_papa1') { pa.ex = f < 70 ? 'smile' : 'grin'; pa.head = [0, 10 + 4 * Math.sin(f * 0.1), 0]; }
      if (id === 'b_type4') { pa.ex = 'laugh'; pa.armR = [0.62, 0.12, 1.5 + 0.12 * Math.sin(f * 2.4)]; }
      if (id === 'c_type7') { pa.ex = 'grin'; pa.armL = [0.6, 0.15, 1.45 + 0.1 * Math.sin(f * 2.1)]; pa.armR = [0.62, 0.12, 1.5 + 0.12 * Math.sin(f * 2.6 + 1)]; }
      if (id === 'j_terminal21') { pa.ex = f < at(21, 0.55) ? 'smile' : 'moved'; pa.head = [0, 16, 0]; pa.armL = 'hold'; pa.armR = 'hold'; }
      if (id === 'c_type7') stand('dado', P([2.4, 0, -2.75]), 60, { seed: 9, ex: 'smile', armL: 'hips', armR: 'relax' }).head = headTo(P([2.4, 0, -2.75]), 60, P(BENCH), f, 9);
      return L;
    }
    if (id === 'a_buy2') {   // the second-hand phone from a fellow driver, by the jeep
      const PA = P([0.0, 0, 1.2]), DD = P([1.05, 0, 1.25]); const pa = stand('papa', PA, 55, { seed: 2, ex: 'grin' }), dd = stand('dado', DD, -55, { seed: 9, ex: 'smile' });
      pa.head = headTo(PA, 55, DD, f, 2); dd.head = headTo(DD, -55, PA, f, 9);
      if (f < at(2, 0.72)) { pa.armR = 'offer'; dd.armL = 'offer'; add({ p: 'phone', on: 'dado', part: 'hand', side: -1, off: [0, 0, 0.05], rx: -1.4, follow: true }); }
      else { pa.armR = 'hold'; pa.armL = 'hold'; pa.ex = 'laugh'; pa.head = [0, 12, 0]; phoneIn('papa'); dd.armL = 'hips'; dd.armR = 'hips'; }
      return L;
    }
    if (id === 'f_baby11') {   // the old video: baby Paolo dancing budots in front of the jeep, young Papa cheering
      dance(stand('babyP', P([3.9, 0, -1.4]), 0, { seed: 5, ex: 'laugh' }), f, 0, false, BUDOTS);
      const py = stand('papaY', P([4.95, 0, -1.65]), -40, { seed: 2, ex: 'laugh', armL: 'clap', armR: 'clap' }); py.head = headTo(P([4.95, 0, -1.65]), -40, P([3.9, 0, -1.4]), f, 2);
      return L;
    }
    if (id === 'h_happy16') {   // a happy week: Paolo walks to school
      walk('paolo', A(16) - 20, Bn(16) + 30, [P([-3.6, 0.15, -2.45]), P([0.6, 0.15, -2.45])], { seed: 3, ex: 'laugh' });
      add({ p: 'bag', on: 'paolo', part: 'spine', off: [0, 0.02, -0.17], follow: true });
      return L;
    }
    if (id.startsWith('l_dance')) {   // Paolo and Papa dance side by side by the jeep (a clear gap between them)
      const pp = dance(stand('paoloD', P([3.5, 0, -0.95]), 10, { seed: 3, ex: 'laugh' }), f, 0);
      const pa = dance(stand('papa', P([4.75, 0, -1.0]), -10, { seed: 2, ex: 'laugh' }), f, 3, f < at(26, 0.4));
      return L;
    }
    if (id === 'n_profile28') {   // 4 a.m. at the terminal: Papa alone, practising Paolo's dance by the jeep's headlights
      const pa = dance(stand('papa', P([3.8, 0, -0.9]), 12, { seed: 2, ex: 'smile' }), f, 0, true);
      if (f >= A(30) - 4) pa.ex = 'grin';
      add({ p: 'phone2', at: [ST + 2.5, 1.44, -0.55], rx: -0.25, ry: 90 });   // phone propped on the hood
      if (f >= Bn(30) - 4) { const w = walk('paoloH', Bn(30) - 4, Bn(30) + 34, [P([6.6, 0, -1.4]), P([4.95, 0, -0.95])], { seed: 3, ex: 'laugh', ry: -10 }); if (!w.armL) {} if (f > Bn(30) + 36) dance(w, f, 4); }
      return L;
    }
    return L;
  }

  // ---------------- HOUSE ----------------
  if (set === 'house') {
    if (id === 'b_dance3' || id === 'd_trend8' || id === 'h_dance17') {   // dancing to the phone on its tripod
      const pp = stand('paoloD', Q(DANCE_H), 0, { seed: 3, ex: 'grin' });
      if (id === 'd_trend8') { pp.ex = 'laugh'; dance(pp, f, 0, false, [[[0.3, 2.7, 0.3], [0.3, 2.7, 0.3]], [[0.2, 1.4, 1.9], [0.2, 1.4, 1.9]]]); }
      else dance(pp, f, 0);
      if (id === 'h_dance17' && f > at(17, 0.6)) { pp.mode = 'stand'; pp.armL = 'relax'; pp.armR = 'relax'; pp.ex = 'sad'; pp.head = [0, 8, 0]; pp.ry = 0; }
      return L;
    }
    if (id === 'b_cringe5') { const pp = stand('paoloD', Q(DANCE_H), 0, { seed: 3, ex: 'shock', armL: 'hips', armR: 'hold' }); phoneIn('paoloD'); pp.head = [0, 10, -6 * Math.sin(f * 0.05)];
      if (f > at(5, 0.5)) { pp.ex = 'stern'; pp.head = [0, 2, 8]; } return L; }
    if (id === 'f_bday10') {   // birthday: cake on the table, Papa filming with his phone (gap between them)
      const pp = sit('paoloH', Q(STOOL_P), 90, 0.45, { seed: 3, ex: 'smile' }); pp.head = headTo(Q(STOOL_P), 90, Q(STOOL_T), f, 3, 25);
      const pa = stand('papa', Q([0.85, 0, -1.0]), -30, { seed: 2, ex: 'laugh', armL: [0.7, 0.2, 1.6], armR: [0.75, 0.12, 1.65] }); add({ p: 'phone', on: 'papa', part: 'hand', side: 1, off: [-0.03, 0.03, 0.05], rx: 0.1, follow: true });
      return L;
    }
    if (id === 'g_bed14' || id === 'g_block14' || id === 'i_scroll19' || id === 'i_stats19' || id === 'k_unblock24' || id === 'k_smile24' || id === 'j_paolo23') {   // Paolo on his bench-bed at night with the phone
      const c = id === 'g_bed14' || id === 'g_block14' ? 'paoloH' : 'paoloH';
      const pp = sit(c, Q(BED), 0, 0.47, { seed: 3, ex: 'sad', armL: 'hold', armR: 'hold', lean: 0.1 }); pp.head = [0, 18, 0]; phoneIn(c);
      if (id === 'g_bed14') pp.ex = 'stern';
      if (id === 'i_scroll19') { pp.ex = 'neutral'; pp.armR = [0.55, 0.12, 1.3 + 0.08 * Math.sin(f * 0.6)]; }
      if (id === 'j_paolo23') { pp.ex = f < at(23, 0.5) ? 'sad' : 'cry'; pp.head = [0, 10, 0]; }
      if (id === 'k_smile24') { pp.ex = 'smile'; pp.head = [0, 12, 0]; if (f >= A(25) + 10) { pp.ex = 'moved'; pp.head = [0, 4, 0]; } }
      return L;
    }
    if (id === 'g_dinner15' || id === 'g_papa15') {   // the quiet dinner
      const pp = sit('paoloH', Q(STOOL_P), 90, 0.45, { seed: 3, ex: 'neutral' }); pp.head = [0, 14, 0];
      const pa = sit('papa', Q(STOOL_T), -90, 0.45, { seed: 2, ex: 'sad', armL: 'hold', armR: [0.55, 0.12, 1.3 + 0.07 * Math.sin(f * 0.35)] }); pa.head = [0, 18, 0]; phoneIn('papa');
      return L;
    }
    if (id === 'h_medal18') { const pp = stand('paolo', Q([-1.0, 0, -0.85]), 0, { seed: 3, ex: 'smile', armL: 'relax', armR: 'holdHi' }); add({ p: 'medal', on: 'paolo', part: 'hand', side: 1, off: [0, -0.02, 0.06], follow: true });
      if (f > at(18, 0.35)) { pp.ex = 'sad'; pp.armR = 'hold'; pp.head = [0, 10, 0]; } return L; }
    return L;
  }

  // ---------------- CLASSROOM ----------------
  if (set === 'cls') {
    const SEATS = [[-2.1, 0.1], [-0.7, 0.1], [0.7, 0.1], [2.1, 0.1], [-2.1, 1.15], [-0.7, 1.15], [2.1, 1.15], [-2.1, 2.2], [-0.7, 2.2], [0.7, 2.2], [2.1, 2.2]];
    if (id === 'a_paolo2') { const pp = stand('paolo', K([0.7, 0, 0.75]), 180, { seed: 3, ex: 'smile', armL: 'relax', armR: 'wave' }); pp.ry = 180; return L; }
    if (id === 'c_class6' || id === 'e_chant9' || id === 'm_class27') {   // classmates standing up, pointing and chanting
      const pp = id === 'c_class6' ? walk('paolo', A(6) - 10, at(6, 0.4), [K([2.6, 0, -1.9]), K([1.6, 0, -1.6])], { seed: 3, ex: 'shock', ry: -60 }) : sit('paolo', K(DESK_P), 180, 0.38, { seed: 3, ex: 'sad', armL: 'counter', armR: 'counter' });
      if (id === 'm_class27') { pp.ex = 'grin'; pp.armR = 'wave'; pp.mode = 'stand'; pp.ry = 180; pp.z = CL ? pp.z : pp.z; pp.z -= 0.45; }
      if (id === 'c_class6' && f > at(6, 0.4)) { pp.ex = 'shock'; pp.armL = 'relax'; pp.armR = 'relax'; }
      const kids = id === 'e_chant9' ? [[-0.7, 0.1], [2.1, 0.1], [-0.7, 1.15], [2.1, 1.15], [-2.1, 1.15]] : id === 'm_class27' ? [[-2.1, 0.1], [2.1, 0.1], [-0.7, 1.15], [2.1, 1.15], [-2.1, 1.15]] : [[-2.1, 0.1], [-0.7, 0.1], [0.7, 0.1], [-0.7, 1.15], [2.1, 1.15], [-0.7, 2.2], [0.7, 2.2]];
      const tgt = id === 'c_class6' ? K([1.6, 0, -1.6]) : [pp.x, 0, pp.z];
      kids.forEach(([x, z], i) => { const p = K([x + 0.38, 0, z]), ry = face(p, tgt), k = stand('s' + i, p, ry, { seed: 11 + i, ex: i % 2 ? 'laugh' : 'grin', armL: 'relax', armR: i % 3 === 0 ? 'point' : i % 3 === 1 ? 'clap' : 'mouth' });
        k.talk = f; k.head = breath(f, 11 + i); });
      return L;
    }
    if (id === 'c_delete7' || id === 'd_draw8') {   // Paolo at his desk, head down to the phone / showing his drawing
      const pp = sit('paolo', K(DESK_P), 180, 0.38, { seed: 3, ex: 'stern', armL: 'hold', armR: 'hold', lean: 0.1 }); pp.head = [0, 16, 0];
      if (id === 'c_delete7') phoneIn('paolo'); else { pp.mode = 'stand'; pp.z -= 0.4; delete pp.seatH; pp.lean = 0; pp.ex = 'smile'; pp.armL = 'hold'; pp.armR = 'hold'; pp.head = [0, 6, 0]; add({ p: 'paper', on: 'paolo', part: 'hand', side: 1, off: [-0.12, 0.08, 0.05], rx: -0.2, follow: true }); }
      return L;
    }
    if (id === 'd_canteen8') { const pp = stand('paolo', K([-1.4, 0, -2.2]), 0, { seed: 3, ex: 'laugh' }); dance(pp, f, 0); return L; }
    if (id === 'f_laugh12' || id === 'j_class22') {   // everyone watching the old video on their phones and laughing
      [[-0.78, -0.85, 12], [0, -1.2, 0], [0.78, -0.85, -12]].forEach(([x, z, r], i) => { const p = K([x, 0, z]); const k = typing(stand('s' + i, p, r, { seed: 11 + i, ex: id === 'j_class22' ? 'grin' : i % 2 ? 'laugh' : 'grin' })); k.head = [0, 12, 5 * Math.sin(f * 0.3 + i)]; k.talk = f; k.lean = 0.04 * Math.abs(Math.sin(f * 0.25 + i)); phoneIn('s' + i, 'phone' + ['', '2', '3'][i]); });
      return L;
    }
    if (id === 'f_janine13' || id === 'f_hurt13') {
      const ja = stand('janine', K([-0.7, 0, 1.1]), 180, { seed: 7, ex: 'laugh', armL: 'hold', armR: 'hips' }); ja.talk = f; ja.head = [0, 4, 6 * Math.sin(f * 0.2)]; add({ p: 'phone', on: 'janine', part: 'hand', side: -1, off: [0.02, 0, 0.06], rx: -0.9, follow: true });
      const pp = stand('paolo', K([0.9, 0, 1.25]), 180, { seed: 3, ex: 'sad', armL: 'relax', armR: 'relax' }); pp.head = headTo(K([0.9, 0, 1.25]), 180, K([-0.7, 0, 1.1]), f, 3, 30);
      if (id === 'f_hurt13') { pp.ex = 'cry'; pp.head = [0, 10, 0]; }
      return L;
    }
    return L;
  }
  return L;
};
