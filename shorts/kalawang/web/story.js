// "Kalawang": shots, cameras, actors, vehicles and overlays keyed to timing.js (30 fps).
// Sets: the mountain road (bundok: foot z +24 -> paved -> mud -> river -> Sitio Kalinaw at z -55), Lolo Ising's hinangan (talyer set),
// the town street (drives with Bianca), the college gate (Lance arrives). Vehicles face +z locally; on the mountain they climb toward -z (ry 180).
// Riders sit in the vehicles' seats (noClip: the body hides the legs). Close-up cameras sit on the face side of whoever talks.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const D = 180 / Math.PI;
const P3 = (p) => (p.length === 2 ? [p[0], 0, p[1]] : p);
const face = (a, b) => { const from = P3(a), to = P3(b); return Math.atan2(to[0] - from[0], to[2] - from[2]) * D; };
const wrap = (a) => ((a + 540) % 360) - 180;
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const headTo = (pos, ry, to, f, s, lim = 32) => { const b = breath(f, s); return [clamp(wrap(face(pos, to) - ry), -lim, lim) + b[0], b[1], b[2]]; };
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.85), r = yaw / D; return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const TKC = (id, a, set, light, c, ry, side, d0, d1, o = {}) => TKS(id, a, set, light, c, ry + side * (o.deg ?? 30), d0, d1, { dy: -0.05, fov: 33, ...o });
const path = (f, fa, fb, pts, strideM = 1.1, lin = false) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t0 = win(f, fa, fb), t = lin ? t0 : ss(t0), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, s, moving: f > fa && f < fb };
};
const at3 = (x0) => (p) => [x0 + p[0], p[1], p[2]];
const BK = at3(X.bundok), TY = at3(X.talyer), ST = at3(X.street), GA = at3(X.gate);
const STEER = [1.0, 0.14, 0.75, 0.15], UMB = [0.45, 0.5, 1.75, 0.2];

// ===== places (local to each set) =====
// mountain: start line, people at the foot, the stuck pickup, the winch spot, the sitio
const JS0 = [-1.3, 16.5], PS0 = [1.35, 16.5];
const KP = [-3.0, 14.4], LP = [1.6, 12.9], BP = [2.55, 13.5], JP = [-0.9, 12.7], OP = [-1.95, 13.4], VA = [-3.7, 16.2], VB = [-4.0, 12.6], VC = [3.7, 15.0], KP2 = [3.3, 13.2];
const PST = [1.2, -13.0], JW = [1.2, -21.4], LM = [2.65, -12.2], BM = [4.3, -12.4], JM2 = [3.3, -16.9], LM2 = [3.4, -15.5];
const JT = [0, -54.0], KS = [-2.4, -55.6], JE = [0.3, -56.5], BE = [1.55, -56.25];
// hinangan (talyer): the jeep inside, nose to +x; Lolo and Jun at the front
const OWN_T = [X.talyer - 0.3, 0.6, 90], LW = [2.3, 0.62], J4 = [1.75, -0.75], J19 = [2.4, 1.2], L19 = [2.4, -0.05];
// talyer street (day): the jeep parked; Jun behind it
const OWN_D = [X.talyer + 0.6, 5.2, 90], J5 = [0.35, 3.72];
// college gate
const OWN_G = [X.gate - 3.0, -4.5, 180], PK_G = [0.2, -4.5], JG = [-2.45, -1.8], LG = [-1.05, -2.3], BG = [-0.15, -1.6], SA = [-2.7, -3.5], SB = [-1.95, -4.7], GU = [2.6, 0.25];
// street flashback: the jeep parked, Jun at the hood
const OWN_S = [X.street + 2.0, 1.0, 90], JS = [4.55, 1.3];

// ===== vehicles =====
const lin = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
// drive from p0 to p1 (set-local [x, z]) between fa and fb; ease: 0 linear, 1 ease-in (start), 2 ease-out (stop), 3 both
const drv = (f, fa, fb, x0, p0, p1, ry, ease = 0) => { let t = lin(f, fa, fb); if (ease === 1) t = t * t; else if (ease === 2) t = 1 - (1 - t) * (1 - t); else if (ease === 3) t = ss(t);
  const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); return { v: [x0 + lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t), ry], s: L * t }; };
const VX = X.bundok;
const vehAt = (f, S) => { const id = S.id, o = { own: null, pick: null, ownSpin: 0, pickSpin: 0 }; const own = (d) => { o.own = d.v; o.ownSpin = d.s / 0.4; }, pick = (d) => { o.pick = d.v; o.pickSpin = d.s / 0.38; };
  const still = (p, ry, x0 = VX) => ({ v: [x0 + p[0], p[1], ry], s: 0 });
  switch (id) {
    // hook: the climb, pickup ahead
    case 'k1a': own(drv(f, 0, A(2) - 9, VX, [-1.3, 16], [-1.3, 4], 180)); pick(drv(f, 0, A(2) - 9, VX, [1.2, 6], [1.2, -5.5], 180)); break;
    case 'k1b': own(drv(f, S.a, S.b, VX, [-1.0, 14], [-1.1, 3], 180)); pick(drv(f, S.a, S.b, VX, [1.0, 6], [0.9, -5.0], 180)); break;
    case 'k2': case 'n40': pick(drv(f, S.a, S.b, VX, [1.2, 8], [1.2, -2], 180)); own(drv(f, S.a, S.b, VX, [-1.3, 18], [-1.3, 9], 180)); break;
    case 'k3': own(drv(f, S.a, S.b, VX, [-1.3, 12], [-1.3, 0], 180)); break;
    // the jeep at home and on the town street
    case 't4': case 't18b': case 't19': case 't20a': case 't20b': case 't23a': case 't23b': o.own = OWN_T; break;
    case 'd5a': case 'd5b': case 'd6': o.own = OWN_D; break;
    case 's7a': case 's7b': case 's8': own(drv(f, A(7) - 8, Bn(8) + 10, X.street, [-20, 1.0], [12, 1.0], 90)); break;
    case 's9': own(drv(f, S.a, S.b, X.street, [-9, 1.0], [5, 1.0], 90)); break;
    case 's10': own(drv(f, S.a, S.b, X.street, [-2, 1.0], [7, 1.0], 90)); break;
    case 's11': case 's12': o.own = [X.street - 6, 1.0, 90]; break;
    case 'f21': case 'f22': o.own = OWN_S; break;
    // college: the pickup drives in and parks beside the jeep
    case 'g13a': case 'g13b': case 'g14a': case 'g14b': case 'g15': case 'g16': case 'g17': case 'g18a': o.own = OWN_G; pick(drv(f, A(13) - 6, at(13, 0.6), X.gate, [0.2, 9], PK_G, 180, 2)); break;
    // the foot of the mountain
    case 'm25a': case 'm25': case 'm26': case 'm27': case 'm28': case 'm29': case 'm30': case 'm31': case 'm32': case 'm33': case 'm34': case 'm35': case 'm36': case 'm37':
      own(still(JS0, 180)); pick(still(PS0, 180)); break;
    case 'm38': own(still(JS0, 180)); pick(drv(f, A(38) + 6, S.b + 30, VX, PS0, [1.35, 8], 180, 1)); break;
    case 'r39': own(drv(f, S.a, S.b, VX, [-1.2, 14], [-1.2, 1], 180)); pick(drv(f, S.a, S.b, VX, [1.2, 6], [1.0, -5.5], 180)); break;
    case 'r41': own(drv(f, S.a, at(41, 1) + 30, VX, [-1.3, 5], [-1.3, -5.5], 180, 2)); break;
    // the mud
    case 'u42': case 'u43': case 'u44': { const j = 0.03 * Math.sin(f * 1.7); o.pick = [VX + PST[0] + j * 0.5, PST[1], 180, 0, 0, j * 0.6]; o.pickSpin = f * 0.9; break; }
    case 'u45a': own(still([-1.3, -6.5], 180)); o.pick = [VX + PST[0], PST[1], 180]; o.pickSpin = f * 0.9; break;
    case 'u45b': own(drv(f, S.a + 10, S.b, VX, [-1.3, -6.5], [-1.3, -10.5], 180)); o.pick = [VX + PST[0], PST[1], 180]; o.pickSpin = f * 0.9; break;
    case 'u46a': case 'u46b': own(drv(f, A(46) - 6, Bn(46) + 20, VX, [-1.3, -10.5], [-1.2, -18.5], 180)); o.pick = [VX + PST[0], PST[1], 180]; o.pickSpin = f * 0.5; break;
    case 'u47a': own(drv(f, S.a, S.b, VX, [-0.8, -26.2], [-0.8, -32.5], 180)); break;
    case 'u47b': own(drv(f, S.a, S.b + 20, VX, [0, -45], [0, -54], 180, 2)); break;
    case 'v48': case 'v49a': case 'v49b': own(still(JT, 180)); break;
    // back down to the stuck pickup (dusk)
    case 'w50': own(drv(f, S.a, S.b - 20, VX, [1.2, -27], JW, 0, 2)); o.pick = [VX + PST[0], PST[1], 180]; break;
    case 'w51a': own(still(JW, 0)); o.pick = [VX + PST[0], PST[1], 180]; break;
    case 'w51b': own(still(JW, 0)); pick(drv(f, S.a + 8, S.b - 6, VX, PST, [1.2, -15.6], 180, 3)); o.pickSpin = -o.pickSpin; break;
    case 'w52': case 'w53': case 'w54a': case 'w54b': case 'w54c': case 'w55a': case 'w55b': case 'w56': own(still(JW, 0)); o.pick = [VX + 1.2, -15.6, 180]; break;
    // the sitio at night: Bianca at the doorless side, then the jeep leaves
    case 'z57': case 'z58': case 'z59': case 'z60a': case 'z60b': own(still(JE, 0)); break;
    case 'z61a': own(drv(f, S.a + 6, S.b + 40, VX, JE, [0.3, -42], 0, 1)); break;
    case 'z61b': own(drv(f, S.a, S.b, VX, [0.3, -47], [0.3, -36], 0)); break;
    case 'z62': own(drv(f, S.a, TOTAL, VX, [0.2, -24], [0.2, 2], 0, 2)); break;
  }
  return o; };

// ===== shots =====
const day = 'day', MT = 'mktE';
// HOOK (no text): the climb, the pickup ahead
TKS('k1a', 0, 'bundok', MT, 'junR', 180, 1.0, 0.9, { fov: 34, fx: { sat: 0.95 } });
SH('k1b', 105, 'bundok', MT, [C(105, BK([-0.3, 2.5, 19.8]), BK([-0.2, 1.0, 6])), C(A(2) - 9, BK([-0.4, 2.4, 8.6]), BK([-0.1, 1.0, -5]))]);
TKS('k2', A(2) - 8, 'bundok', MT, 'lance', -128, 1.05, 0.95, { fov: 34, up: -0.06, kicks: [[A(2) + 4, 0.012]] });
TKC('k3', A(3) - 8, 'bundok', MT, 'junR', 180, 1, 0.95, 0.72, { deg: 22 });
// THE JEEP
SH('t4', A(4) - 10, 'talyer', 'night', [C(A(4) - 10, TY([2.75, 1.4, 3.9]), TY([2.4, 0.85, 0.0]), 46), C(Bn(4), TY([2.7, 1.35, 3.5]), TY([2.4, 0.8, 0.0]), 42)], { night: true });
SH('d5a', A(5) - 6, 'talyer', day, [C(A(5) - 6, TY([4.2, 1.4, 8.6]), TY([0.6, 0.8, 5.0]), 44), C(at(5, 0.52), TY([-1.6, 1.7, 8.8]), TY([0.6, 0.8, 5.0]), 44)]);
SH('d5b', at(5, 0.52), 'talyer', day, [C(at(5, 0.52), TY([1.6, 1.3, 10.2]), TY([0.3, 0.8, 5.2]), 44), C(Bn(5), TY([1.2, 1.25, 9.6]), TY([0.3, 0.8, 5.2]), 42)], { fx: { warm: 0.15 } });
TKC('d6', A(6) - 4, 'talyer', day, 'jun', 0, 1, 0.85, 0.72, { deg: 25 });
TKS('s7a', A(7) - 8, 'street', day, 'bianca', 58, 1.55, 1.3, { fov: 36, k: 1.85, dy: -0.15 });
TKC('s7b', at(7, 0.62), 'street', day, 'bianca', 90, -1, 0.72, 0.64, { deg: 58, fx: { warm: 0.12 } });
TKC('s8', A(8) - 4, 'street', day, 'bianca', 90, -1, 0.7, 0.62, { deg: 35, fx: { warm: 0.15 } });
SH('s9', A(9) - 6, 'street', 'gloom', [C(A(9) - 6, ST([3.5, 1.5, 7.0]), ST([-2.5, 1.0, 1.0]), 46), C(Bn(9), ST([4.0, 1.4, 6.6]), ST([2.0, 1.0, 1.0]), 42)], { fx: { sat: 0.8 } });
TKC('s10', A(10) - 4, 'street', 'gloom', 'bianca', 90, -1, 0.74, 0.64, { deg: 40, fx: { sat: 0.8 } });
SH('s11', A(11) - 6, 'street', day, [C(A(11) - 6, ST([-1.0, 1.5, 7.0]), ST([-5.5, 1.0, 1.6]), 46), C(Bn(11), ST([0.6, 1.5, 6.4]), ST([-2.4, 1.1, 1.6]), 42)], { fx: { sat: 0.9 } });
TKS('s12', A(12) - 4, 'street', day, 'bianca', 62, 0.85, 0.75, { fov: 34, fx: { sat: 0.88 } });
// LANCE
SH('g13a', A(13) - 10, 'gate', day, [C(A(13) - 10, GA([5.6, 2.3, -6.8]), GA([-0.4, 0.9, -0.5]), 50), C(at(13, 0.6), GA([5.0, 2.0, -6.2]), GA([-0.8, 0.9, -3.4]), 46)]);
SH('g13b', at(13, 0.6), 'gate', day, [C(at(13, 0.6), GA([3.0, 0.95, -3.5]), GA([1.14, 0.84, -3.88]), 52), C(Bn(13), GA([2.85, 0.92, -3.65]), GA([1.14, 0.84, -3.88]), 50)]);
SH('g14a', A(14) - 4, 'gate', day, [C(A(14) - 4, GA([-1.75, 1.55, -0.9]), GA([-1.0, 1.1, -4.2]), 44), C(at(14, 0.5), GA([-1.7, 1.5, -1.1]), GA([-1.1, 1.15, -3.5]), 42)]);
SH('g14b', at(14, 0.5), 'gate', day, [C(at(14, 0.5), GA([3.1, 1.55, -1.6]), GA([1.6, 1.15, -4.1]), 44), C(Bn(14) + 10, GA([2.8, 1.5, -1.3]), GA([1.0, 1.15, -2.8]), 42)]);
TKC('g15', A(15) - 4, 'gate', day, 'bianca', face(BG, JG), -1, 0.78, 0.66, { deg: 25 });
TKC('g16', A(16) - 4, 'gate', day, 'lance', face(LG, JG), -1, 0.8, 0.7, { deg: 35, kicks: [[A(16) + 4, 0.012]] });
SH('g17', A(17) - 4, 'gate', day, [C(A(17) - 4, GA([0.6, 1.9, 3.4]), GA([-0.6, 1.1, -2.6]), 56), C(Bn(17), GA([0.5, 1.85, 3.0]), GA([-0.6, 1.1, -2.6]), 54)]);
TKC('g18a', A(18) - 4, 'gate', day, 'jun', face(JG, LG), -1, 0.72, 0.62, { deg: 30, fx: { sat: 0.85 } });
SH('t18b', at(18, 0.55), 'talyer', 'night', [C(at(18, 0.55), TY([1.6, 1.7, 2.9]), TY([2.2, 1.1, 0.6]), 46), C(Bn(18) + 12, TY([1.65, 1.65, 2.7]), TY([2.2, 1.1, 0.6]), 42)], { night: true });
// THE SECRET
SH('t19', A(19) - 8, 'talyer', 'night', [C(A(19) - 8, TY([-0.9, 1.7, 2.7]), TY([1.4, 1.0, 0.4]), 46), C(Bn(19), TY([-0.4, 1.65, 2.4]), TY([1.5, 1.0, 0.4]), 42)], { night: true });
SH('t20a', A(20) - 4, 'talyer', 'night', [C(A(20) - 4, TY([2.0, 1.85, 1.75]), TY([0.95, 0.95, 0.6]), 44), C(at(20, 0.62), TY([1.85, 1.75, 1.5]), TY([0.9, 0.95, 0.6]), 38)], { night: true, fx: { warm: 0.15 } });
SH('t20b', at(20, 0.62), 'talyer', 'night', [C(at(20, 0.62), TY([2.75, 1.15, 0.6]), TY([1.62, 0.62, 0.6]), 44), C(Bn(20), TY([2.55, 1.05, 0.6]), TY([1.62, 0.62, 0.6]), 38)], { night: true, fx: { warm: 0.15 } });
SH('f21', A(21) - 6, 'street', day, [C(A(21) - 6, ST([7.4, 1.5, 3.6]), ST([3.3, 1.1, 1.3]), 46), C(Bn(21), ST([7.1, 1.45, 3.4]), ST([3.3, 1.1, 1.3]), 42)], { fx: { sat: 0.7, warm: 0.1 } });
TKC('f22', A(22) - 4, 'street', day, 'bianca', 90, -1, 0.72, 0.64, { deg: 45, fx: { sat: 0.7, warm: 0.1 } });
TKC('t23a', A(23) - 8, 'talyer', 'night', 'lolo', face(L19, J19), -1, 0.8, 0.7, { deg: 30, night: true, fx: { warm: 0.15 } });
TKC('t23b', at(23, 0.74), 'talyer', 'night', 'jun', face(J19, L19), 1, 0.74, 0.66, { deg: 30, night: true, fx: { warm: 0.15 } });
// THE BET
SH('m24', A(24) - 10, 'bundok', 'storm', [C(A(24) - 10, BK([4.2, 3.4, -1.5]), BK([0, 0.8, -11.5]), 46), C(Bn(24), BK([2.6, 2.6, -4.6]), BK([0, 0.7, -11]), 42)], { rain: 1, rainZ: -7, fx: { sat: 0.75, vig: 0.5 } });
SH('m25a', A(25) - 8, 'bundok', 'gloom', [C(A(25) - 8, BK([0.6, 2.0, 6.4]), BK([-0.6, 1.2, 14.5]), 48), C(at(25, 0.35), BK([0.2, 1.9, 7.2]), BK([-1.0, 1.2, 14.3]), 46)]);
TKC('m25', at(25, 0.35), 'bundok', 'gloom', 'kapitana', face(KP, [0, 0, 12.5]), -1, 0.82, 0.7, { deg: 25 });
TKC('m26', A(26) - 4, 'bundok', 'gloom', 'lance', face(LP, KP), 1, 0.8, 0.7, { deg: 30 });
TKC('m27', A(27) - 4, 'bundok', 'gloom', 'lance', face(LP, JP), -1, 0.76, 0.66, { deg: 28, kicks: [[A(27) + 6, 0.012]] });
TKC('m28', A(28) - 6, 'bundok', 'gloom', 'jun', face(JP, LP), 1, 0.82, 0.68, { deg: 30 });
TKC('m29', A(29) - 4, 'bundok', 'gloom', 'jun', face(JP, LP), -1, 0.74, 0.62, { deg: 25, kicks: [[at(29, 0.5), 0.01]] });
SH('m30', A(30) - 4, 'bundok', 'gloom', [C(A(30) - 4, BK([0.4, 3.0, 4.6]), BK([0.0, 1.0, 13.4]), 50), C(A(31) - 6, BK([0.4, 2.8, 5.4]), BK([0.0, 1.0, 13.4]), 48)]);
TKC('m31', A(31) - 6, 'bundok', 'gloom', 'lance', face(LP, JP), 1, 0.78, 0.68, { deg: 30 });
TKC('m32', A(32) - 4, 'bundok', 'gloom', 'bianca', face(BP, JP), -1, 0.78, 0.66, { deg: 28 });
TKC('m33', A(33) - 4, 'bundok', 'gloom', 'jun', face(JP, BP), 1, 0.7, 0.6, { deg: 30, fx: { sat: 0.85 } });
// THE CLIMB
SH('m34', A(34) - 10, 'bundok', MT, [C(A(34) - 10, BK([4.6, 5.8, 22.0]), BK([0, 2.2, -40]), 48), C(at(34, 0.55), BK([3.6, 4.6, 20.5]), BK([0, 2.4, -50]), 44), C(Bn(34), BK([-3.2, 2.4, 20.6]), BK([-0.6, 1.0, 15.5]), 44)]);
SH('m35', A(35) - 4, 'bundok', MT, [C(A(35) - 4, BK([-4.4, 1.5, 22.6]), BK([-2.0, 1.0, 18.4]), 46), C(Bn(35), BK([-4.1, 1.5, 22.2]), BK([-1.8, 1.0, 18.2]), 42)]);
TKS('m36', A(36) - 4, 'bundok', MT, 'lolo', 150, 0.92, 0.8, { fov: 34, fx: { warm: 0.12 } });
TKC('m37', A(37) - 4, 'bundok', MT, 'kapitana', face(KP2, [0, 0, 16]), -1, 0.85, 0.75, { deg: 25 });
SH('m38', A(38) - 2, 'bundok', MT, [C(A(38) - 2, BK([-3.6, 0.8, 9.8]), BK([0.2, 0.9, 15.5]), 44), C(Bn(38), BK([-3.7, 0.85, 10.2]), BK([0.6, 0.9, 12.0]), 46)], { kicks: [[A(38) + 8, 0.018]] });
SH('r39', A(39) - 6, 'bundok', MT, [C(A(39) - 6, BK([-0.2, 2.5, 18.6]), BK([0.0, 1.0, 5.0]), 44), C(Bn(39), BK([-0.3, 2.4, 6.0]), BK([0.2, 1.0, -6.0]), 44)]);
TKS('n40', A(40) - 6, 'bundok', MT, 'lance', -128, 1.05, 0.95, { fov: 34, up: -0.06 });
SH('r41', A(41) - 8, 'bundok', MT, [C(A(41) - 8, BK([3.4, 0.6, -7.0]), BK([-1.3, 0.8, 2.0]), 52), C(A(42) - 12, BK([3.4, 0.65, -7.2]), BK([-1.3, 0.85, -2.5]), 52)]);
// THE MUD
SH('u42', A(42) - 10, 'bundok', MT, [C(A(42) - 10, BK([4.4, 1.0, -8.2]), BK([1.2, 0.8, -12.6]), 46), C(Bn(42), BK([3.9, 1.1, -9.0]), BK([1.2, 0.85, -12.8]), 42)], { kicks: [[A(42), 0.006]] });
TKS('u43', A(43) - 4, 'bundok', MT, 'lance', -128, 1.0, 0.85, { fov: 34, kicks: [[A(43) + 4, 0.012]] });
SH('u44', A(44) - 4, 'bundok', MT, [C(A(44) - 4, BK([3.95, 1.0, -12.0]), BK([2.14, 0.84, -12.38]), 52), C(Bn(44), BK([3.7, 0.95, -12.15]), BK([2.14, 0.84, -12.38]), 50)]);
TKS('u45a', A(45) - 6, 'bundok', MT, 'junR', 160, 0.95, 0.82, { fov: 34 });
SH('u45b', at(45, 0.45), 'bundok', MT, [C(at(45, 0.45), BK([-3.9, 0.9, -13.8]), BK([-1.3, 0.9, -8.0]), 44), C(Bn(45), BK([-3.7, 0.95, -14.4]), BK([-1.3, 0.9, -9.8]), 42)]);
SH('u46a', A(46) - 6, 'bundok', MT, [C(A(46) - 6, BK([0.1, 2.0, -21.5]), BK([0.0, 0.9, -12.0]), 46), C(at(46, 0.55), BK([0.0, 1.9, -21.8]), BK([-0.2, 0.9, -14.5]), 44)]);
TKS('u46b', at(46, 0.55), 'bundok', MT, 'lanceN', -168, 1.0, 0.9, { fov: 34 });
SH('u47a', A(47) - 6, 'bundok', MT, [C(A(47) - 6, BK([5.6, 1.5, -27.2]), BK([-0.8, 0.8, -28.4]), 46), C(at(47, 0.7), BK([5.2, 1.5, -30.4]), BK([-0.8, 0.8, -31.0]), 44)]);
SH('u47b', at(47, 0.7), 'bundok', MT, [C(at(47, 0.7), BK([2.6, 1.8, -59.0]), BK([0.0, 1.4, -48.0]), 46), C(Bn(47) + 10, BK([2.4, 1.8, -59.2]), BK([0.0, 1.3, -52.0]), 46)], { fx: { warm: 0.2 } });
TKC('v48', A(48) - 4, 'bundok', MT, 'kapitana', face(KS, JT), 1, 0.85, 0.74, { deg: 25, fx: { warm: 0.2 } });
SH('v49a', A(49) - 4, 'bundok', MT, [C(A(49) - 4, BK([-0.8, 2.3, -61.4]), BK([0.0, 1.0, -54.0]), 46), C(at(49, 0.55), BK([-0.7, 2.1, -60.4]), BK([0.0, 1.0, -54.2]), 42)], { fx: { warm: 0.22 } });
SH('v49b', at(49, 0.55), 'bundok', MT, [C(at(49, 0.55), BK([-2.6, 1.8, -51.4]), BK([0.0, 1.1, -54.9]), 42), C(Bn(49) + 6, BK([-2.4, 1.75, -51.8]), BK([0.0, 1.1, -54.9]), 38)], { fx: { warm: 0.22 } });
// BACK DOWN (dusk)
SH('w50', A(50) - 10, 'bundok', 'dusk', [C(A(50) - 10, BK([5.8, 4.2, -7.6]), BK([1.2, 0.5, -16.0]), 48), C(Bn(50), BK([5.4, 3.8, -8.4]), BK([1.2, 0.5, -16.5]), 46)]);
SH('w51a', A(51) - 4, 'bundok', 'dusk', [C(A(51) - 4, BK([-1.7, 1.3, -17.4]), BK([1.2, 0.7, -16.0]), 42), C(at(51, 0.45), BK([-1.6, 1.25, -17.0]), BK([1.2, 0.7, -16.0]), 38)]);
SH('w51b', at(51, 0.45), 'bundok', 'dusk', [C(at(51, 0.45), BK([5.9, 1.8, -14.0]), BK([1.7, 0.9, -18.0]), 50), C(Bn(51) + 6, BK([5.7, 1.75, -14.4]), BK([1.7, 0.9, -18.2]), 48)]);
TKC('w52', A(52) - 6, 'bundok', 'dusk', 'lanceN', face(LM2, JM2), 1, 0.78, 0.7, { deg: 30 });
TKC('w53', A(53) - 4, 'bundok', 'dusk', 'junR', face(JM2, LM2), -1, 0.72, 0.64, { deg: 30, fx: { warm: 0.12 } });
SH('w54a', A(54) - 6, 'bundok', 'dusk', [C(A(54) - 6, BK([7.5, 1.6, -16.4]), BK([3.35, 1.2, -16.4]), 44), C(at(54, 0.3), BK([7.1, 1.55, -16.4]), BK([3.35, 1.2, -16.4]), 42)]);
SH('w54b', at(54, 0.3), 'bundok', 'dusk', [C(at(54, 0.3), BK([5.4, 1.35, -16.3]), BK([3.35, 1.1, -16.45]), 38), C(at(54, 0.46), BK([5.2, 1.3, -16.35]), BK([3.35, 1.08, -16.45]), 36)]);
SH('w54c', at(54, 0.46), 'bundok', 'dusk', [C(at(54, 0.46), BK([-1.4, 2.3, -19.6]), BK([2.0, 1.0, -10.5]), 44), C(Bn(54) + 10, BK([-1.2, 2.6, -19.8]), BK([2.0, 0.9, -6.0]), 44)], { fx: { sat: 0.85 } });
SH('w55a', A(55) - 6, 'bundok', 'dusk', [C(A(55) - 6, BK([-1.8, 1.55, -18.8]), BK([0.5, 1.1, -21.3]), 44), C(at(55, 0.5), BK([-1.7, 1.5, -19.3]), BK([0.5, 1.1, -21.4]), 40)], { fx: { warm: 0.18 } });
TKS('w55b', at(55, 0.5), 'bundok', 'dusk', 'lolo', -62, 0.85, 0.75, { fov: 34, fx: { warm: 0.2 } });
TKS('w56', A(56) - 4, 'bundok', 'dusk', 'lolo', -45, 0.75, 0.66, { fov: 32, fx: { warm: 0.25 } });
// BIANCA (night, the sitio)
SH('z57', A(57) - 10, 'bundok', 'night', [C(A(57) - 10, BK([0.3, 2.0, -52.4]), BK([1.1, 1.1, -56.4]), 46), C(Bn(57), BK([0.35, 1.95, -52.8]), BK([1.1, 1.1, -56.4]), 44)], { night: true });
TKC('z58', A(58) - 4, 'bundok', 'night', 'bianca', -90, 1, 0.74, 0.64, { deg: 40, night: true });
SH('z59', A(59) - 4, 'bundok', 'night', [C(A(59) - 4, BK([0.4, 1.6, -52.6]), BK([1.1, 0.75, -56.4]), 46), C(Bn(59), BK([0.35, 1.95, -52.8]), BK([1.1, 1.05, -56.4]), 44)], { night: true });
TKS('z60a', A(60) - 4, 'bundok', 'night', 'junR', 20, 0.8, 0.7, { fov: 33, night: true, fx: { warm: 0.12 } });
TKC('z60b', at(60, 0.7), 'bundok', 'night', 'bianca', -90, 1, 0.7, 0.62, { deg: 35, night: true });
SH('z61a', A(61) - 10, 'bundok', 'night', [C(A(61) - 10, BK([2.7, 1.6, -59.6]), BK([0.9, 1.1, -51.0]), 46), C(at(61, 0.55), BK([2.7, 1.65, -59.8]), BK([0.6, 1.1, -47.0]), 46)], { night: true });
TKS('z61b', at(61, 0.55), 'bundok', 'night', 'junR', 0, 1.0, 0.95, { fov: 36, night: true, fx: { warm: 0.15 } });
SH('z62', A(62) - 6, 'bundok', 'night', [C(A(62) - 6, BK([7.4, 6.4, -27.0]), BK([0.2, 0.5, -20.0]), 46), C(at(62, 0.6), BK([7.0, 7.0, -18.0]), BK([0.2, 0.5, -8.0]), 46), C(TOTAL, BK([5.0, 10.0, 8.0]), BK([0.0, 2.0, -40.0]), 50)], { night: true, fx: { warm: 0.2, vig: 0.5 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(13) - 10, 'iris'], [A(19) - 8, 'iris'], [A(24) - 10, 'iris'], [A(34) - 10, 'iris'], [A(42) - 10, 'iris'], [A(50) - 10, 'iris'], [A(57) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text in the first or last seconds) =====
export const OVERLAYS = [
  { a: at(4, 0.35), b: at(4, 0.85), k: 'name', name: 'LOLO ISING', sub: 'manghihinang, lolo ni Jun', col: '#f2c230', y: 1660 },
  { a: at(7, 0.15), b: at(7, 0.55), k: 'name', name: 'BIANCA', sub: 'girlfriend ni Jun', col: '#f2a0c0', y: 1660 },
  { a: at(14, 0.08), b: at(14, 0.45), k: 'name', name: 'LANCE', sub: 'bagong boyfriend ni Bianca', col: '#9ad8f0', y: 1660 },
  { a: A(24) - 4, b: at(24, 0.45), k: 'chip', text: 'KINABUKASAN • BAGYO', col: '#ffd88a', y: 300 },
  { a: at(25, 0.4), b: at(25, 0.9), k: 'name', name: 'KAPITANA LORNA', sub: 'Sitio Kalinaw', col: '#f2c230', y: 1660 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id; const nt = S.night || S.light === 'night'; const V = vehAt(f, S);
  const kal = { own: V.own, pick: V.pick, ownSpin: V.ownSpin, pickSpin: V.pickSpin, hin: S.set === 'talyer' && !id.startsWith('d'), college: S.set === 'gate' };
  const climb = ['k', 'm', 'r', 'n', 'u', 'v', 'w', 'z'].includes(id[0]) && S.set === 'bundok';
  if (id === 't18b') kal.hood = ss(win(f, at(18, 0.62), at(18, 0.62) + 26)); else if (['t19', 't20a', 't20b', 't23a', 't23b'].includes(id)) kal.hood = 1;
  if (id === 't4' || id === 't19') kal.sparks = [X.talyer + 1.78, 0.6, 0.6];
  if (climb && !['m24'].includes(id)) { kal.ownCargo = !['w50', 'w51a', 'w51b', 'w52', 'w53', 'w54a', 'w54b', 'w54c', 'w55a', 'w55b', 'w56', 'z57', 'z58', 'z59', 'z60a', 'z60b', 'z61a', 'z61b', 'z62', 'v49a', 'v49b'].includes(id) && !(id === 'm34' && f < at(34, 0.6)); kal.pickCargo = !['w50', 'w51a', 'w51b', 'w52', 'w53', 'w54a', 'w54b', 'w54c', 'w55a', 'w55b', 'w56'].includes(id); }
  if (id === 'm25a' || id.startsWith('m2') || id.startsWith('m3')) { if (+id.slice(1, 3) < 35 && id !== 'm34') { kal.ownCargo = false; kal.pickCargo = false; } }
  if (id[0] === 'u' || id[0] === 'v' || id[0] === 'w' || id[0] === 'z') kal.ownMud = id !== 'u42' && id !== 'u43' && id !== 'u44' && id !== 'u45a';
  kal.pickMud = id === 'u42' ? clamp(lin(f, A(42) + 10, Bn(42)) * 1.2, 0, 1) : ['u43', 'u44', 'u45a', 'u45b', 'u46a', 'u46b'].includes(id) || id[0] === 'w' ? 1 : 0;
  kal.slide = id === 'm24';
  kal.lights = nt && S.set === 'bundok'; kal.pickLights = false;
  if (['k2', 'n40', 'u43', 'u46b'].includes(id)) kal.winDown = [1, 0];
  if (id.startsWith('g1') && id !== 'g13a' && id !== 'g13b') kal.pDoor = [id === 'g14a' ? ss(win(f, A(14) - 2, A(14) + 12)) : 1, id === 'g14a' ? 0 : id === 'g14b' ? ss(win(f, at(14, 0.5), at(14, 0.5) + 12)) : 1];
  // mud spray off the pickup's back wheels while it digs in; the winch cable; river splash round the jeep
  if (['u42', 'u43', 'u44', 'u45a', 'u45b', 'u46a'].includes(id)) kal.spray = [VX + PST[0], 0.3, PST[1] + 1.55, 0, 1];
  if (id === 'k1b' || id === 'r39') { const z = V.pick[1]; kal.spray = null; }
  if (id === 'u47a' && V.own) kal.splash = [V.own[0], 0.42, V.own[1], 0.9];
  if (['w51a', 'w51b', 'w52', 'w53'].includes(id) && V.own && V.pick) { const hj = [V.own[0], 0.6, V.own[1] + 2.0]; const hp = [V.pick[0], 0.5, V.pick[1] - 2.48]; kal.cable = [hj, hp]; }
  if (id === 'w51b') kal.spray = [V.pick[0], 0.3, V.pick[1] + 1.55, 0, 1];
  return { rain: id === 'm24' ? 1 : (id === 's10' ? 1 : id === 's9' ? ss(win(f, A(9), Bn(9))) : 0), rainX: S.set === 'bundok' ? X.bundok : X.street, rainZ: S.rainZ ?? 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: [900, 0, 0, 0, 0, 0], bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: false, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal,
    lampK: S.lampK ?? (nt ? 1.15 : 0.75) }; };

// ===== actors =====
const SPK = { 2: 'lance', 8: 'bianca', 10: 'bianca', 15: 'bianca', 16: 'lance', 22: 'bianca', 23: 'lolo', 25: 'kapitana', 26: 'lance', 27: 'lance', 29: 'jun', 31: 'lance', 32: 'bianca',
  36: 'lolo', 37: 'kapitana', 40: 'lance', 43: 'lance', 48: 'kapitana', 52: 'lance', 53: 'jun', 56: 'lolo', 58: 'bianca', 60: 'jun' };
const BASE = { junR: 'jun', lanceN: 'lance' };
const talking = (c, f) => { const b = BASE[c] || c; for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
// a point in a vehicle (local [x, y, z]) -> world
const vp = (v, l) => { const r = (v[2] || 0) / D, c = Math.cos(r), s = Math.sin(r); return [v[0] + l[0] * c + l[2] * s, (v[3] || 0) + l[1], v[1] - l[0] * s + l[2] * c]; };
const SEAT = { od: [0.36, 0, -0.1, 0.85], op: [-0.36, 0, -0.1, 0.85], pd: [0.42, 0, 0.3, 0.84], pp: [-0.42, 0, 0.3, 0.84], rl0: [0.6, 0, -0.8, 0.82, -90], rl1: [0.6, 0, -1.3, 0.82, -90], rr0: [-0.6, 0, -0.85, 0.82, 90], rr1: [-0.6, 0, -1.35, 0.82, 90] };

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [], V = vehAt(f, S);
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const ride = (c, v, seat, o = {}) => { if (!v) return null; const s = SEAT[seat], p = vp(v, s); return add({ c, x: p[0], y: p[1], z: p[2], ry: (v[2] || 0) + (s[4] || 0), mode: 'sit', seatH: s[3], seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), noClip: true, ...o }); };
  const drive = (c, v, seat, o = {}) => ride(c, v, seat, { armL: STEER, armR: STEER, lean: 0.06, ...o });
  // getting out of a vehicle: from the seat (hidden by the body), out through the open door, standing up
  const carOut = (c, f0, inP, outP, ry, o = {}) => { if (f < f0) return null; const t = ss(win(f, f0, f0 + 22)), u = ss(win(f, f0 + 12, f0 + 30));
    return add({ c, x: lerp(inP[0], outP[0], t), y: 0, z: lerp(inP[2], outP[2], t), ry, mode: 'kneel', kneel: 0.75 * (1 - u), bow: 0.55 * (1 - u), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', armL: 'relax', armR: f < f0 + 20 ? 'reach' : 'relax', head: [0, -10 * (1 - u), 0], noClip: t < 0.9, ...o }); };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id);
  const B3 = (p) => BK([p[0], 0, p[1]]), G3 = (p) => GA([p[0], 0, p[1]]), T3 = (p) => TY([p[0], 0, p[1]]), S3 = (p) => ST([p[0], 0, p[1]]);

  // ---------------- the mountain ----------------
  if (set === 'bundok') {
    const climbJun = 'junR';
    // the race (hook, 38-41): Jun + Lolo in the jeep, Lance + Bianca in the pickup
    if (is('k1a', 'k1b', 'k2', 'k3', 'r39', 'n40', 'r41', 'm38')) {
      const j = drive(climbJun, V.own, 'od', { seed: 3, ex: 'stern' }); ride('lolo', V.own, 'op', { seed: 9, ex: 'neutral', armR: 'hold' }); if (V.own) prop('cane', 'lolo', 'hand', 1, [0, 0.05, 0.02]);
      if (is('k3')) { j.ex = f > at(3, 0.45) ? 'smile' : 'stern'; }
      const l = drive('lance', V.pick, 'pd', { seed: 5, ex: 'laugh' }); ride('bianca', V.pick, 'pp', { seed: 4, ex: 'smile', armL: 'hold', armR: 'hold' });
      if (l && is('k2', 'n40')) { l.head = [62, -4, 0]; l.armL = 'wave'; l.lean = 0.0; }
      if (l && is('m38')) l.ex = 'grin';
      if (is('m38')) { const k = stand('kapitana', B3(KP2), face(KP2, [0, 0, 16]), { seed: 8, ex: 'shock', armL: 'open', armR: UMB }); prop('umbY', 'kapitana', 'hand', 1, [0, 0, 0.02]); }
      return done(); }
    if (is('m24')) return done();
    // the foot of the mountain: the gathering and the bet (25-33), loading and the start (34-37)
    if (id.startsWith('m')) {
      const n = +id.slice(1, 3), load = n >= 34;
      const k = stand('kapitana', B3(load ? KP2 : KP), face(load ? KP2 : KP, [0, 0, 13]), { seed: 8, ex: 'sad', armL: 'relax', armR: UMB }); prop('umbY', 'kapitana', 'hand', 1, [0, 0, 0.02]);
      for (const [c, p, sd] of [['vilA', VA, 11], ['vilB', VB, 12], ['vilC', VC, 13]]) { const v = stand(c, B3(p), face(p, [0, 0, 13]), { seed: sd, ex: 'sad', armL: c === 'vilB' ? 'chest' : 'relax' }); look(v, p, [0, 0, 13], 30); }
      if (!load) {
        const j = stand('jun', B3(JP), face(JP, LP), { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' }), l = stand('lance', B3(LP), face(LP, JP), { seed: 5, ex: 'smile', armL: 'pocket', armR: 'relax' });
        const b = stand('bianca', B3(BP), face(BP, JP) - 20, { seed: 4, ex: 'neutral', armL: 'hold', armR: 'relax' }); const o = stand('lolo', B3(OP), face(OP, LP), { seed: 9, ex: 'sad', armL: 'relax', armR: 'hold' }); prop('cane', 'lolo', 'hand', 1, [0, 0.05, 0.02]);
        if (is('m25a', 'm25')) { k.ex = 'sad'; k.armL = f % 90 < 50 ? 'open' : 'chest'; [j, l, b, o].forEach((q) => look(q, [q.x - X.bundok, 0, q.z], KP, 45)); }
        if (is('m26')) { l.ex = 'grin'; l.armR = 'chest'; l.ry = face(LP, KP); }
        if (is('m27')) { l.ex = 'laugh'; l.armR = 'point'; j.ex = 'stern'; }
        if (is('m28')) { j.ex = 'stern'; j.armR = 'holdHi'; prop('key', 'jun', 'hand', 1, [0, 0.04, 0.03]); }
        if (is('m29')) { j.ex = 'stern'; j.armR = 'holdHi'; j.armL = f % 90 < 50 ? 'point' : 'relax'; prop('key', 'jun', 'hand', 1, [0, 0.04, 0.03]); }
        if (is('m30')) { [k, l, b, o].forEach((q) => { q.ex = 'shock'; }); j.ex = 'stern'; l.armL = 'relax'; }
        if (is('m31')) { l.ex = 'laugh'; l.armR = 'offer'; }
        if (is('m32')) { b.ex = 'sad'; b.armL = 'chest'; b.armR = 'open'; b.ry = face(BP, JP); }
        if (is('m33')) { j.ex = 'sad'; j.head = [-10, -12, 0]; }
      } else {
        // loading the rice, Lolo already in the passenger seat with his cane, then the countdown
        const o = ride('lolo', V.own, 'op', { seed: 9, ex: is('m36') ? 'warm' : 'neutral', armR: 'hold' }); prop('cane', 'lolo', 'hand', 1, [0, 0.05, 0.02]);
        if (is('m36')) { o.head = [-30, 0, 0]; }
        if (is('m34', 'm35')) { const a = is('m35') ? walk(climbJun, A(35) - 2, at(35, 0.7), [B3([-3.7, 17.4]), B3([-2.2, 19.4]), B3([-1.3, 19.3])], { seed: 3, ex: 'stern', armLw: 'carry', armRw: 'carry', armL: 'carry', armR: 'carry', ry: 180 }) : stand(climbJun, B3([-3.2, 18.6]), 140, { seed: 3, ex: 'stern', armL: 'carry', armR: 'carry' });
          if (!is('m35') || f < at(35, 0.78)) prop('sack', climbJun, 'head', 1, [0, 0.16, 0], { rz: 0.1 }); }
        else drive(climbJun, V.own, 'od', { seed: 3, ex: 'stern' });
        drive('lance', V.pick, 'pd', { seed: 5, ex: 'grin' }); ride('bianca', V.pick, 'pp', { seed: 4, ex: 'neutral', armL: 'hold', armR: 'hold' });
        if (is('m37')) { k.ex = 'stern'; k.armL = f > at(37, 0.3) ? 'wave' : 'point'; k.x = BK(KP2)[0]; }
        if (is('m34')) { k.ex = 'neutral'; }
      }
      return done(); }
    // the mud: Lance stuck, Jun climbs past; the river; the sitio
    if (id[0] === 'u' || id[0] === 'v') {
      const j = drive(climbJun, V.own, 'od', { seed: 3, ex: 'stern' }); const o = ride('lolo', V.own, 'op', { seed: 9, ex: 'neutral', armR: 'hold' }); if (o) prop('cane', 'lolo', 'hand', 1, [0, 0.05, 0.02]);
      const lk = is('u46b') ? 'lanceN' : 'lance';
      const l = drive(lk, V.pick, 'pd', { seed: 5, ex: 'shock' }); const b = ride('bianca', V.pick, 'pp', { seed: 4, ex: 'shock', armL: 'hold', armR: 'hold' });
      if (l && is('u42', 'u43', 'u44')) { l.armL = f % 24 < 12 ? STEER : 'open'; l.head = [8 * Math.sin(f * 0.4), -4, 0]; }
      if (l && is('u43')) { l.head = [40, -2, 0]; l.armL = 'open'; }
      if (is('u46b')) { l.head = [58, 0, 0]; l.ex = 'shock'; if (b) b.head = [45, 0, 0]; }
      if (j && is('u45a')) { j.ex = 'stern'; j.armR = [0.75, 0.05, 1.1, 0.3]; j.head = [0, -6, 0]; }
      if (j && is('u47b', 'v48', 'v49a', 'v49b')) { j.ex = 'smile'; if (is('v49a', 'v49b')) { j.armL = 'wave'; j.ex = 'laugh'; o.ex = 'laugh'; } }
      if (is('v48', 'v49a', 'v49b', 'u47b')) {
        const k = stand('kapitana', B3(KS), face(KS, JT), { seed: 8, ex: 'laugh', armL: 'wave', armR: 'wave' }); look(k, KS, JT, 30);
        if (is('u47b')) { k.ex = 'shock'; k.armR = 'relax'; }
        for (const [c, p, sd, a] of [['vilA', [2.6, -57.4], 11, 'clap'], ['vilB', [-2.8, -57.8], 12, 'clap'], ['vilC', [3.0, -55.0], 13, 'wave']]) { const v = stand(c, B3(p), face(p, JT), { seed: sd, ex: 'laugh', armL: a, armR: a }); look(v, p, JT, 30); }
        if (is('v49a', 'v49b')) { ride('kidA', V.own, 'rl0', { seed: 21, ex: 'laugh', armL: 'wave', armR: 'hold' }); ride('kidB', V.own, 'rr0', { seed: 22, ex: 'laugh', armL: 'hold', armR: 'wave' });
          if (f > at(49, 0.35)) ride('kidC', V.own, 'rl1', { seed: 23, ex: 'laugh', armL: 'clap', armR: 'clap' }); else { const kc = walk('kidC', A(49), at(49, 0.35), [B3([2.4, -51.4]), B3([1.1, -52.0])], { seed: 23, ex: 'laugh', armLw: 'swing', armRw: 'swing', run: true, stride: 0.8 }); } }
        else { stand('kidA', B3([-1.6, -58.4]), 160, { seed: 21, ex: 'laugh', armL: 'wave', armR: 'wave' }); stand('kidB', B3([1.7, -58.6]), 200, { seed: 22, ex: 'laugh', armL: 'clap', armR: 'clap' }); }
      }
      return done(); }
    // dusk: the winch, the key, Lance walks down
    if (id[0] === 'w') {
      const o = ride('lolo', V.own, 'op', { seed: 9, ex: 'neutral', armR: 'hold' }); prop('cane', 'lolo', 'hand', 1, [0, 0.05, 0.02]);
      const b = stand('bianca', B3(BM), face(BM, LM), { seed: 4, ex: 'sad', armL: 'hold', armR: 'hold' });
      if (is('w50')) { const j = drive('junR', V.own, 'od', { seed: 3, ex: 'neutral' }); const l = stand('lanceN', B3(LM), face(LM, PST) + 40, { seed: 5, ex: 'sad', armL: 'hips', armR: 'face' }); look(b, BM, LM, 30); }
      if (is('w51a')) { const j = add({ c: 'junR', ...(() => { const p = B3([1.2, -16.25]); return { x: p[0], y: 0, z: p[2] }; })(), ry: 0, mode: 'kneel', kneel: 1, seed: 3, ex: 'stern', armL: 'reach', armR: 'reach', lean: 0.2, head: [0, -16, 0] }); j.kneelSide = 1;
        const l = stand('lanceN', B3(LM), face(LM, [1.2, 0, -16.2]), { seed: 5, ex: 'sad', armL: 'hips', armR: 'relax' }); look(b, BM, [1.2, 0, -16.2], 30); }
      if (is('w51b')) { const j = stand('junR', B3([2.45, -19.3]), face([2.45, 0, -19.3], [1.2, 0, -19.4]), { seed: 3, ex: 'stern', armL: 'hold', armR: 'reach' }); look(j, [2.45, 0, -19.3], PST, 50);
        const l = stand('lanceN', B3(LM), face(LM, [1.2, 0, -15]), { seed: 5, ex: 'shock', armL: 'relax', armR: 'relax' }); }
      if (is('w52', 'w53', 'w54a', 'w54b', 'w54c', 'w55a', 'w55b', 'w56')) {
        const lAway = is('w54c', 'w55a', 'w55b', 'w56'); const off = at(54, 0.5);
        let l = null;
        if (!lAway) { const lp = is('w54a', 'w54b') ? [3.4, -15.95] : LM2; l = stand('lanceN', B3(lp), face(lp, JM2), { seed: 5, ex: 'sad', armL: 'relax', armR: 'relax' }); l.head = [0, -14, 0]; }
        else if (is('w54c')) l = walk('lanceN', off, Bn(54) + 10, [B3([3.4, -15.95]), B3([3.4, -14.0]), B3([3.2, -10.5]), B3([2.1, -3.5])], { seed: 5, ex: 'sad', armLw: 'swing', armRw: 'swing', stride: 0.85 });
        const jp = is('w55a', 'w55b', 'w56') ? [-0.2, -21.25] : JM2;
        const j = stand('junR', B3(jp), is('w55a', 'w55b', 'w56') ? 90 : face(JM2, LM2), { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' });
        if (is('w52')) { l.ex = 'sad'; l.armL = 'chest'; l.head = [0, -8, 0]; }
        if (is('w53')) { j.ex = 'smile'; }
        if (is('w54a', 'w54b')) { l.armR = 'offer'; j.armR = f > at(54, 0.36) ? 'offer' : 'relax'; prop('key', f > at(54, 0.4) ? 'junR' : 'lanceN', 'hand', 1, [0, 0.03, 0.04]); l.ex = 'sad'; j.ex = 'neutral'; }
        if (is('w54c')) { j.ry = face(JM2, [2.1, 0, -3.5]); look(b, BM, [l.x - X.bundok, 0, l.z], 60); b.ex = 'shock'; b.armR = 'reach'; }
        if (is('w55a')) { j.armR = f > at(55, 0.25) ? 'offer' : 'relax'; j.ex = 'warm'; if (f > at(55, 0.25)) prop('key2', f > at(55, 0.42) ? 'lolo' : 'junR', 'hand', f > at(55, 0.42) ? -1 : 1, [0, 0.03, 0.04]); if (f > at(55, 0.42)) { o.armL = 'holdHi'; o.ex = 'shock'; } look(o, [0.84, 0, -21.5], jp, 60); }
        if (is('w55b', 'w56')) { o.armL = 'holdHi'; o.ex = is('w56') ? (f % 80 < 50 ? 'moved' : 'laugh') : 'moved'; prop('key2', 'lolo', 'hand', -1, [0, 0.03, 0.04]); o.head = [-25, 4, 0]; }
        if (!is('w55a', 'w55b', 'w56')) look(b, BM, is('w54c') ? [l.x - X.bundok, 0, l.z] : LM2, 50); }
      return done(); }
    // night at the sitio: Bianca holds the side of the doorless jeep
    if (id[0] === 'z') {
      const j = drive('junR', V.own, 'od', { seed: 3, ex: 'neutral' }); const o = ride('lolo', V.own, 'op', { seed: 9, ex: 'neutral', armR: 'hold' }); if (o) prop('cane', 'lolo', 'hand', 1, [0, 0.05, 0.02]);
      if (is('z57', 'z58', 'z59', 'z60a', 'z60b', 'z61a')) { const b = stand('bianca', B3(BE), -90, { seed: 4, ex: 'cry', armL: 'reach', armR: 'chest' });
        if (is('z61a')) { b.ry = face(BE, [0.3, 0, -44]); b.armL = 'relax'; b.armR = 'chest'; b.ex = 'cry'; } if (is('z57')) b.ex = 'sad';
        if (j && !is('z61a')) { j.head = [55, 0, 0]; j.armL = STEER; j.armR = is('z60a') && f % 90 < 50 ? 'open' : STEER; j.ex = is('z60a', 'z60b') ? 'sad' : 'neutral'; }
        for (const [c, p, sd] of [['vilA', [-3.0, -59.0], 11], ['vilB', [-2.2, -59.9], 12], ['kidA', [3.8, -60.2], 21], ['kidB', [4.5, -59.6], 22]]) { const v = stand(c, B3(p), face(p, BE), { seed: sd, ex: 'neutral' }); look(v, p, BE, 30); } }
      if (is('z61b', 'z62') && j) { j.ex = is('z61b') ? 'sad' : 'smile'; }
      return done(); }
    return done();
  }
  // ---------------- the hinangan (talyer) ----------------
  if (set === 'talyer') {
    if (is('t4')) { const l = add({ c: 'lolo', ...(() => { const p = T3(LW); return { x: p[0], y: 0, z: p[2] }; })(), ry: -15, mode: 'kneel', kneel: 1, seed: 9, ex: 'warm', armL: 'relax', armR: 'reach', lean: 0.1, head: [0, -4, 0] }); l.kneelSide = 1;
      const j = stand('jun', T3([2.85, -0.45]), face([2.85, -0.45], LW), { seed: 3, ex: 'smile', armL: 'relax', armR: 'offer' }); prop('cane', 'jun', 'hand', 1, [0, 0.0, 0.05], { rx: 1.4 }); }
    if (is('d5a', 'd5b', 'd6')) { const j = stand('jun', T3(J5), 0, { seed: 3, ex: 'proud', armL: 'counter', armR: 'counter', lean: 0.08 }); if (is('d6')) { j.armR = 'chest'; j.armL = 'counter'; j.ex = 'proud'; } }
    if (is('t18b')) { const j = stand('jun', T3([2.35, 0.6]), -90, { seed: 3, ex: 'stern', armL: 'holdHi', armR: 'holdHi' }); }
    if (is('t19', 't20a', 't20b', 't23a', 't23b')) {
      const j = stand('jun', T3(J19), -90, { seed: 3, ex: 'smile', armL: 'relax', armR: 'point' }), l = stand('lolo', T3(L19), -90, { seed: 9, ex: 'warm', armL: 'relax', armR: 'hold' }); prop('cane', 'lolo', 'hand', 1, [0, 0.05, 0.02]);
      if (is('t19')) { l.mode = 'kneel'; l.kneel = 1; l.kneelSide = 1; l.armL = 'reach'; l.armR = 'reach'; l.ex = 'stern'; l.head = [0, -14, 0]; L.splice(L.findIndex((q) => q.p === 'cane'), 1); }
      if (is('t20b')) { j.armR = 'reach'; }
      if (is('t23a', 't23b')) { j.ry = face(J19, L19); l.ry = face(L19, J19); look(j, J19, L19, 30); look(l, L19, J19, 30); j.ex = is('t23b') ? 'moved' : 'neutral'; j.armR = 'relax'; l.armL = f % 100 < 60 ? 'chest' : 'open'; } }
    return done();
  }
  // ---------------- the town street ----------------
  if (set === 'street') {
    if (is('s7a', 's7b', 's8', 's9', 's10')) { const j = drive('jun', V.own, 'od', { seed: 3, ex: 'smile' }); const b = ride('bianca', V.own, 'op', { seed: 4, ex: 'laugh', armL: 'wave', armR: 'hold' });
      if (is('s7a', 's7b', 's8')) prop('fish', 'bianca', 'hand', 1, [0, 0.03, 0.03]); if (is('s8')) { b.armL = 'wave'; b.ex = 'laugh'; j.ex = 'laugh'; }
      if (is('s9')) { b.ex = 'neutral'; j.ex = 'neutral'; b.armL = 'relax'; }
      if (is('s10')) { b.ex = 'stern'; b.armL = 'holdHi'; b.armR = 'holdHi'; b.lean = 0.1; j.ex = 'sad'; j.head = [-30, 0, 0]; } }
    if (is('s11', 's12')) { const v = V.own; drive('jun', v, 'od', { seed: 3, ex: 'sad', head: [-40, 0, 0] });
      const b = walk('bianca', A(11) + 4, Bn(12) + 20, [S3([-6.0, 2.3]), S3([-4.6, 2.6]), S3([3.0, 2.4])], { seed: 4, ex: 'neutral', armLw: 'swing', armRw: 'swing', stride: 0.8 });
      if (is('s12')) { b.armR = 'face'; b.ex = 'sad'; } }
    if (is('f21', 'f22')) { const b = ride('bianca', V.own, 'op', { seed: 4, ex: 'neutral', armL: 'phone', armR: 'hold' }); b.head = [0, -18, 0]; prop('cell', 'bianca', 'hand', 1, [0, 0.02, 0.04], { rx: -0.9 });
      const j = stand('jun', S3(JS), -90, { seed: 3, ex: 'laugh', armL: 'open', armR: f % 70 < 40 ? 'point' : 'open' }); look(j, JS, [2, 0, 1.36], 40); if (is('f22')) { b.ex = 'neutral'; j.ex = 'smile'; } }
    return done();
  }
  // ---------------- the college gate ----------------
  if (set === 'gate') {
    const pk = V.pick, j = stand('jun', G3(JG), face(JG, [0.2, 0, -4.5]), { seed: 3, ex: 'neutral', armL: 'relax', armR: 'relax' });
    const lin14 = A(14), lout = [-1.4, 0, -4.35], lIn = [-0.25, 0, -4.4];
    const bin14 = at(14, 0.5), bout = [1.8, 0, -4.35], bIn = [0.65, 0, -4.4];
    const parked = f > at(13, 0.6);
    // Lance: driving in, getting out (driver side, toward the jeep), walking to Jun
    let l = null; if (!parked || f < lin14) l = drive('lance', pk, 'pd', { seed: 5, ex: 'smile' }); else if (f < lin14 + 30) l = carOut('lance', lin14, G3([lIn[0], lIn[2]]), G3([lout[0], lout[2]]), -90, { seed: 5, ex: 'smile' });
    else l = walk('lance', lin14 + 30, at(14, 0.5), [G3([lout[0], lout[2]]), G3(LG)], { seed: 5, ex: 'smile', armLw: 'swing', armRw: 'swing', ry: face(LG, JG), armL: 'pocket' });
    let b = null; if (!parked || f < bin14) b = ride('bianca', pk, 'pp', { seed: 4, ex: 'neutral', armL: 'hold', armR: 'hold' }); else if (f < bin14 + 30) b = carOut('bianca', bin14, G3([bIn[0], bIn[2]]), G3([bout[0], bout[2]]), 90, { seed: 4, ex: 'neutral' });
    else b = walk('bianca', bin14 + 30, Bn(14) + 30, [G3([bout[0], bout[2]]), G3([1.85, -1.75]), G3(BG)], { seed: 4, ex: 'neutral', armLw: 'swing', armRw: 'swing', ry: face(BG, JG) - 25, armL: 'hold', stride: 0.8 });
    const g = stand('guardK', G3(GU), 200, { seed: 14, ex: 'neutral', armL: 'relax', armR: 'relax' }); const sa = stand('stuA', G3(SA), face(SA, JG), { seed: 15, ex: 'neutral' }), sb = stand('stuB', G3(SB), face(SB, JG), { seed: 16, ex: 'neutral', armL: 'hold' });
    if (parked) { look(j, JG, [-1.0, 0, -3.4], 40); j.ex = 'sad'; }
    if (is('g15') && b) { b.ex = 'stern'; b.armL = 'hold'; b.armR = 'open'; look(j, JG, BG, 40); }
    if (is('g16', 'g17') && l) { l.ex = 'laugh'; l.armR = 'point'; look(l, LG, [-3, 0, -4.5], 30); }
    if (is('g16', 'g17')) { sa.ex = 'laugh'; sb.ex = 'laugh'; sa.armL = 'cross'; sa.armR = 'cross'; sb.armR = 'mouth'; }
    if (is('g17')) { g.ry = 30; g.ex = 'grin'; g.armR = 'mouth'; j.ex = 'sad'; j.head = [0, -14, 0]; }
    if (is('g18a')) { j.ex = 'sad'; j.head = [-8, -10, 0]; if (l) l.ex = 'grin'; }
    return done();
  }
  return done();
};
