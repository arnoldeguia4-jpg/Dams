// "Sa Akin Nagtagal, Sa Iba Ikinasal": shots, cameras, actors and overlays keyed to timing.js (30 fps). John narrates.
// Sets (world.js): church, school (enrollment line), gate, beach, resto, port, cabin, hosp, kwarto2, court, jhouse, recep, gardenR.
// Close-up cameras sit on the face side of whoever talks; nothing stands between the camera and the speaker.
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
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, at: [X[set], 0, 0], span: 12, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], at: [X[set], 0, 0], span: 12, ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 2.35), r = yaw / D; return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.12, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const TKC = (id, a, set, light, c, ry, side, d0, d1, o = {}) => TKS(id, a, set, light, c, ry + side * (o.deg ?? 30), d0, d1, { dy: -0.12, fov: 33, ...o });
const path = (f, fa, fb, pts, strideM = 1.1, lin = false) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t0 = win(f, fa, fb), t = lin ? t0 : ss(t0), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, s, moving: f > fa && f < fb };
};
const at3 = (x0) => (p) => [x0 + p[0], p[1], p[2]];
const CU = at3(X.church), SC = at3(X.school), GT = at3(X.gate), BE = at3(X.beach), RS = at3(X.resto), PT = at3(X.port), CB = at3(X.cabin), HO = at3(X.hosp),
  KW = at3(X.kwarto2), CT = at3(X.court), JH = at3(X.jhouse), RC = at3(X.recep), GR = at3(X.gardenR);

// ===== places (local to each set; [x, z]) =====
// church: priest on the altar platform (y 0.3), the couple facing each other in front of the step, best man + maid of honour beside them
const PRI = [0, -5.55], MG = [-0.42, -4.05], KG = [0.42, -4.05], JB = [-1.28, -3.8], JB2 = [-0.95, -3.85], BB = [1.3, -3.8];
const PEW = (x, row) => [x, [-3.2, -2.2, -1.2, -0.2, 0.8, 1.8, 2.8, 3.8][row]];
// enrollment line (school corridor, everyone faces -z toward the registrar)
const Q1 = [0.45, -4.3], Q2 = [0.45, -3.45], Q3 = [0.45, -2.55], KQ = [0.45, -1.65], JQ = [0.45, -0.75], MQ = [1.12, -0.6], Q5 = [0.45, 0.35];
// school gate (outside the fence, z > -1)
const KGT = [0.35, 0.9], JGT = [0.35, 1.75], MGT = [2.0, 3.1], MOTOR = [2.3, 3.6];
// beach: the log along x at z -0.9 (seat 0.36), the cooler at (1.75, -0.6) (seat 0.42)
const JBE = [-0.28, -0.9], KBE = [0.18, -0.9], MBE = [1.75, -0.62];
// restaurant: Kate's chair (0, -0.95) faces +z; John's chair (0, 0.15) faces -z
const KR = [0, -0.95], JR = [0, 0.15];
// port: John, Kate, Mike on the pier with the ship behind (-z)
const JP = [-0.55, 0.3], KP = [0.15, 0.55], MP = [0.95, 1.25];
// ship cabin: John asleep at the desk chair (0.62, -0.55) facing +x; the bunk edge (x -0.62, z -0.2) facing +x; the officer at the doorway side
const JD = [0.62, -0.55], JK = [-0.58, -0.15], KAP = [0.55, 0.75];
// hospital: Rudy sits up in bed (head end -z); Kate beside the bed; Mike asleep in the chair
const RH = [-0.4, -0.85], KH = [0.32, -0.5], MH = [0.75, 0.9];
// Kate's room: on the bed edge
const KB = [-0.3, -0.72];
// court: the bleacher (tier 1 seat 0.4 at z -3.0); John comes in from +x; the punch spot
const MCt = [-0.3, -3.0], KCt = [0.12, -3.0], JC0 = [6.5, 2.4], JC1 = [1.6, -1.2], JC2 = [0.35, -1.95], MC2 = [-0.28, -2.38], MCf = [-0.75, -2.05], KC2 = [1.05, -2.25], MC3 = [-0.4, -2.3];
// John's house: John inside the doorway, Mike on the porch
const JHs = [-0.15, -0.35], MHs = [0, 0.75];
// reception: couple seated behind the presidential table (stage y 0.3), Rudy beside Mike; John speaks from the floor in front of the stage
const MS = [-0.45, -5.2], KS = [0.45, -5.2], RR = [-1.0, -5.2], JS = [0.2, -3.25], MS2 = [-0.22, -3.3];
// garden: the venue doors at z -3.8, the path toward +z
const JG0 = [0, -3.5], JG1 = [0.15, 0.6], BG1 = [-0.3, 0.05], JG2 = [0.3, 0.7];

// ===== shots =====
const DAY = 'day', NT = 'home', CH = 'hall';
const SEP = { sat: 0.55, warm: 0.45, vig: 0.55 };
// HOOK: the church, the ring (no text in the first seconds)
SH('h1a', 0, 'church', CH, [C(0, CU([0, 1.75, 3.6]), CU([0, 1.35, -4.6]), 46), C(A(1) + 40, CU([-0.2, 1.62, -0.6]), CU([-0.6, 1.3, -4.1]), 42)]);
TKS('h1b', A(1) + 40, 'church', CH, 'johnB', 12, 0.66, 0.58, { fov: 32 });
TKC('h2', A(2) - 6, 'church', CH, 'pari', 0, -1, 0.85, 0.78, { deg: 22, dy: -0.16 });
SH('h3a', A(3) - 4, 'church', CH, [C(A(3) - 4, CU([1.6, 1.5, -2.2]), CU([-0.75, 1.2, -3.95]), 38), C(at(3, 0.5) - 1, CU([1.4, 1.47, -2.35]), CU([-0.75, 1.2, -3.95]), 36)]);
SH('h3b', at(3, 0.5), 'church', CH, [C(at(3, 0.5), CU([1.4, 1.55, -1.7]), CU([-0.55, 1.2, -4.0]), 42), C(Bn(3), CU([1.2, 1.5, -2.1]), CU([-0.55, 1.2, -4.0]), 40)]);
// AT EIGHTEEN: the enrollment line
SH('e4', A(4) - 10, 'school', DAY, [C(A(4) - 10, SC([-1.2, 1.7, -7.6]), SC([0.5, 1.2, 0.5]), 48), C(Bn(4), SC([-0.9, 1.6, -5.0]), SC([0.5, 1.25, -0.8]), 44)]);
SH('e5a', A(5) - 4, 'school', DAY, [C(A(5) - 4, SC([-1.1, 1.55, -3.4]), SC([0.55, 1.25, -1.2]), 40), C(at(5, 0.6), SC([-0.95, 1.5, -3.0]), SC([0.55, 1.2, -1.2]), 38)]);
SH('e5b', at(5, 0.6), 'school', DAY, [C(at(5, 0.6), SC([-1.05, 1.3, -1.35]), SC([0.45, 0.6, -1.3]), 42), C(Bn(5), SC([-0.95, 1.2, -1.3]), SC([0.45, 0.55, -1.3]), 40)]);
TKC('e6', A(6) - 4, 'school', DAY, 'kate', 0, -1, 0.72, 0.64, { deg: 30, dy: -0.2 });
TKC('e7a', A(7) - 4, 'school', DAY, 'kate', 160, 1, 0.8, 0.72, { deg: 28 });
TKC('e7b', at(7, 0.55), 'school', DAY, 'mike', face(MQ, KQ), 1, 0.78, 0.7, { deg: 28 });
TKC('e8', A(8) - 4, 'school', DAY, 'mike', face(MQ, JQ) + 30, 1, 0.8, 0.72, { deg: 30 });
TKC('e9', A(9) - 4, 'school', DAY, 'john', face(JQ, MQ), -1, 0.78, 0.7, { deg: 32 });
TKC('e10', A(10) - 4, 'school', DAY, 'mike', face(MQ, JQ), 1, 0.78, 0.7, { deg: 32 });
TKS('e11', A(11) - 6, 'school', DAY, 'mike', face(MQ, JQ) + 20, 0.8, 0.6, { fov: 32 });
// TWO YEARS OF COURTING: the college gate
SH('g12a', A(12) - 10, 'gate', DAY, [C(A(12) - 10, GT([3.6, 1.7, 6.2]), GT([0.9, 1.2, 2.4]), 46), C(at(12, 0.5), GT([3.2, 1.65, 5.6]), GT([0.9, 1.2, 2.2]), 44)]);
SH('g12b', at(12, 0.5), 'gate', DAY, [C(at(12, 0.5), GT([-2.2, 1.45, 1.45]), GT([0.4, 1.2, 1.3]), 44), C(Bn(12), GT([-2.0, 1.45, 1.4]), GT([0.4, 1.2, 1.3]), 42)]);
TKC('g13a', A(13) - 4, 'gate', DAY, 'kate', face(KGT, JGT), 1, 0.76, 0.68, { deg: 30 });
SH('g13b', at(13, 0.6), 'gate', DAY, [C(at(13, 0.6), GT([-0.6, 1.5, 3.9]), GT([0.35, 1.3, 1.5]), 40), C(Bn(13) + 10, GT([-0.5, 1.5, 3.6]), GT([0.35, 1.3, 1.5]), 38)]);
// ALWAYS THREE: the beach at sunset
SH('b14a', A(14) - 10, 'beach', 'dusk', [C(A(14) - 10, BE([0.6, 2.4, 6.8]), BE([0.4, 0.9, -1.0]), 46), C(at(14, 0.55), BE([0.5, 1.7, 4.4]), BE([0.4, 0.85, -0.9]), 44)]);
SH('b14b', at(14, 0.55), 'beach', 'dusk', [C(at(14, 0.55), BE([-0.1, 1.25, 2.4]), BE([0.1, 0.85, -0.9]), 40), C(Bn(14), BE([-0.05, 1.2, 2.1]), BE([0.05, 0.85, -0.9]), 38)]);
TKC('b15', A(15) - 4, 'beach', 'dusk', 'mike', -70, 1, 0.78, 0.7, { deg: 30 });
// FIVE YEARS OF "NEXT YEAR": the birthday dinner
SH('r16a', A(16) - 10, 'resto', 'resto', [C(A(16) - 10, RS([1.6, 1.6, 1.9]), RS([0, 0.95, -0.4]), 44), C(at(16, 0.55), RS([1.3, 1.5, 1.6]), RS([0, 0.95, -0.45]), 42)], { night: true });
SH('r16b', at(16, 0.55), 'resto', 'resto', [C(at(16, 0.55), RS([0.55, 1.25, 0.9]), RS([0.05, 0.95, -0.7]), 40), C(Bn(16), RS([0.5, 1.22, 0.8]), RS([0.05, 0.95, -0.7]), 38)], { night: true });
TKC('r17', A(17) - 4, 'resto', 'resto', 'kateD', 0, 1, 0.72, 0.64, { deg: 28, night: true });
TKC('r18', A(18) - 4, 'resto', 'resto', 'johnJ', 180, 1, 0.72, 0.64, { deg: 28, night: true });
// THE SHIP: the pier
SH('p19a', A(19) - 10, 'port', DAY, [C(A(19) - 10, PT([3.4, 2.6, 8.2]), PT([-1.5, 2.2, -4.0]), 50), C(at(19, 0.55), PT([2.6, 2.0, 6.6]), PT([-0.6, 1.6, -2.0]), 48)]);
SH('p19b', at(19, 0.55), 'port', DAY, [C(at(19, 0.55), PT([0.4, 1.55, 3.2]), PT([-0.15, 1.3, 0.4]), 42), C(Bn(19), PT([0.35, 1.52, 2.9]), PT([-0.15, 1.3, 0.4]), 40)]);
TKC('p20', A(20) - 4, 'port', DAY, 'kate', face(KP, JP), 1, 0.74, 0.66, { deg: 30 });
SH('p20b', at(20, 0.8), 'port', DAY, [C(at(20, 0.8), PT([0.5, 1.6, 2.7]), PT([-0.2, 1.35, 0.45]), 40), C(Bn(20) + 8, PT([0.45, 1.58, 2.5]), PT([-0.2, 1.35, 0.45]), 38)]);
SH('p21', A(21) - 6, 'port', DAY, [C(A(21) - 6, PT([1.2, 1.55, 3.6]), PT([0.15, 1.35, 0.8]), 42), C(Bn(21), PT([0.9, 1.52, 3.1]), PT([0.15, 1.35, 0.8]), 40)]);
TKC('p22', A(22) - 4, 'port', DAY, 'johnS', face(JP, MP), -1, 0.76, 0.68, { deg: 30 });
TKC('p23', A(23) - 4, 'port', DAY, 'mike', face(MP, JP), 1, 0.74, 0.66, { deg: 32 });
SH('p23b', Bn(23) - 2, 'port', DAY, [C(Bn(23) - 2, PT([1.8, 1.8, 4.4]), PT([-2.4, 1.6, -2.4]), 46), C(A(24) - 10, PT([1.6, 1.9, 4.2]), PT([-2.8, 2.0, -2.6]), 46)]);
// THE CALLS I NEVER ANSWERED: the cabin at night
SH('c24a', A(24) - 10, 'cabin', NT, [C(A(24) - 10, CB([0.75, 1.5, 1.35]), CB([1.0, 0.9, -0.6]), 44), C(at(24, 0.4), CB([0.85, 1.45, 1.1]), CB([1.0, 0.88, -0.6]), 42)], { night: true });
SH('c24b', at(24, 0.4), 'cabin', NT, [C(at(24, 0.4), CB([0.55, 1.35, 0.25]), CB([1.05, 0.78, -0.4]), 40), C(Bn(24), CB([0.65, 1.3, 0.12]), CB([1.05, 0.78, -0.42]), 36)], { night: true });
TKC('o25a', A(25) - 4, 'hosp', 'hosp', 'kateR', face(KH, [1.2, 0.8]), -1, 0.74, 0.66, { deg: 30, night: true, lampK: 0.75 });
SH('o25b', at(25, 0.55), 'hosp', 'hosp', [C(at(25, 0.55), HO([1.3, 1.6, 1.5]), HO([-0.2, 0.95, -0.7]), 44), C(Bn(25), HO([1.2, 1.55, 1.3]), HO([-0.2, 0.95, -0.7]), 42)], { night: true, lampK: 0.75 });
SH('c26a', A(26) - 6, 'cabin', NT, [C(A(26) - 6, CB([1.3, 1.25, 0.6]), CB([0.7, 1.0, -0.55]), 40), C(at(26, 0.5), CB([1.25, 1.22, 0.45]), CB([0.7, 1.0, -0.55]), 38)], { night: true });
TKS('c26b', at(26, 0.5), 'cabin', NT, 'johnS', 35, 0.6, 0.54, { fov: 32, night: true, lampK: 1.3 });
// MIKE IN THE HOSPITAL
SH('o27a', A(27) - 6, 'hosp', 'hosp', [C(A(27) - 6, HO([-1.3, 1.7, 1.5]), HO([-0.1, 0.9, -0.5]), 46), C(at(27, 0.5), HO([-1.15, 1.6, 1.25]), HO([0.0, 0.85, -0.4]), 44)]);
TKS('o27b', at(27, 0.5), 'hosp', 'hosp', 'mikeH', face(MH, RH) + 25, 0.72, 0.62, { fov: 32 });
TKC('o28', A(28) - 4, 'hosp', 'hosp', 'rudy', face(RH, KH), 1, 0.74, 0.66, { deg: 28 });
TKC('o29', A(29) - 4, 'hosp', 'hosp', 'kateR', face(KH, RH), 1, 0.74, 0.66, { deg: 32 });
// THE BIRTHDAY NOBODY CAME TO
SH('c30', A(30) - 10, 'cabin', NT, [C(A(30) - 10, CB([0.6, 1.4, 1.2]), CB([-0.55, 0.9, -0.2]), 42), C(Bn(30), CB([0.45, 1.35, 0.95]), CB([-0.55, 0.9, -0.2]), 40)], { night: true });
SH('c31a', A(31) - 4, 'cabin', NT, [C(A(31) - 4, CB([-0.2, 1.6, 1.5]), CB([0.6, 1.1, -0.1]), 44), C(at(31, 0.45), CB([-0.25, 1.55, 1.25]), CB([0.6, 1.1, -0.2]), 42)], { night: true });
SH('c31b', at(31, 0.45), 'cabin', NT, [C(at(31, 0.45), CB([0.7, 1.55, 0.25]), CB([1.05, 0.78, -0.62]), 40), C(at(31, 0.72) - 1, CB([0.75, 1.5, 0.15]), CB([1.05, 0.78, -0.62]), 38)], { night: true });
TKS('c31c', at(31, 0.72), 'cabin', NT, 'johnS', 35, 0.62, 0.56, { fov: 32, night: true });
SH('r32a', A(32) - 10, 'resto', 'resto', [C(A(32) - 10, RS([1.8, 1.6, 1.9]), RS([0, 0.95, -0.5]), 46), C(at(32, 0.55), RS([1.5, 1.55, 1.5]), RS([0, 0.95, -0.55]), 44)], { night: true, lampK: 0.85 });
SH('r32b', at(32, 0.55), 'resto', 'resto', [C(at(32, 0.55), RS([0.0, 1.3, 1.1]), RS([0.0, 1.0, -0.9]), 40), C(Bn(32), RS([0.0, 1.28, 0.85]), RS([0.0, 1.02, -0.9]), 36)], { night: true, lampK: 0.85 });
// THE VIDEO CALL
TKS('v33', A(33) - 10, 'kwarto2', NT, 'kateR', 0, 0.7, 0.62, { fov: 32, night: true });
TKC('v34', A(34) - 4, 'kwarto2', NT, 'kateR', 0, -1, 0.66, 0.58, { deg: 22, night: true });
TKC('c35', A(35) - 4, 'cabin', NT, 'johnS', 90, 1, 0.72, 0.64, { deg: 28, night: true });
SH('c36', A(36) - 4, 'cabin', NT, [C(A(36) - 4, CB([0.35, 1.35, 0.45]), CB([-0.6, 1.0, -0.15]), 38), C(Bn(36) + 10, CB([0.75, 1.55, 1.25]), CB([-0.6, 0.95, -0.2]), 44)], { night: true });
// THE HOMECOMING: the court at dusk
SH('k37a', A(37) - 10, 'court', 'dusk', [C(A(37) - 10, CT([3.4, 1.6, 5.4]), CT([6.0, 1.3, 2.2]), 44), C(at(37, 0.5), CT([2.6, 1.6, 3.8]), CT([3.6, 1.2, 0.6]), 42)]);
TKS('k37b', at(37, 0.5), 'court', 'dusk', 'johnJ', -20, 0.42, 0.36, { part: 'hand', side: 1, fov: 34, dy: 0.06, up: 0.12 });
SH('k38a', A(38) - 4, 'court', 'dusk', [C(A(38) - 4, CT([1.0, 1.5, -0.4]), CT([-0.1, 0.9, -3.0]), 42), C(at(38, 0.6), CT([0.85, 1.45, -0.8]), CT([-0.1, 0.9, -3.0]), 38)]);
TKS('k38b', at(38, 0.6), 'court', 'dusk', 'johnJ', face(JC1, MCt) + 10, 0.74, 0.64, { fov: 32 });
TKC('k39a', A(39) - 4, 'court', 'dusk', 'johnJ', face(JC2, MC2), -1, 0.74, 0.7, { deg: 32, kicks: [[A(39) + 6, 0.012]] });
SH('k39b', Bn(39) - 4, 'court', 'dusk', [C(Bn(39) - 4, CT([-0.6, 1.4, -0.2]), CT([0.0, 1.0, -2.2]), 42), C(A(40) - 6, CT([-0.55, 1.38, -0.35]), CT([-0.1, 0.9, -2.2]), 42)], { kicks: [[Bn(39) + 4, 0.022]] });
TKC('k40', A(40) - 4, 'court', 'dusk', 'mikeJ', face(MCf, JC2), 1, 0.66, 0.6, { deg: 30, dy: -0.08 });
TKC('k41', A(41) - 4, 'court', 'dusk', 'mikeJ', face(MC3, JC2), 1, 0.76, 0.68, { deg: 30 });
TKC('k42', A(42) - 4, 'court', 'dusk', 'kateR', face(KC2, JC2), 1, 0.76, 0.68, { deg: 30 });
TKC('k43a', A(43) - 4, 'court', 'dusk', 'mikeJ', face(MC3, JC2), 1, 0.7, 0.6, { deg: 26 });
TKC('e43b', at(43, 0.5), 'school', DAY, 'mike', face(MQ, KQ), 1, 0.8, 0.7, { deg: 28, fx: SEP });
TKC('k43c', at(43, 0.78), 'court', 'dusk', 'mikeJ', face(MC3, JC2), 1, 0.62, 0.56, { deg: 26 });
TKC('e44a', A(44) - 6, 'school', DAY, 'mike', face(MQ, JQ), 1, 0.78, 0.7, { deg: 32, fx: SEP });
TKS('k44b', at(44, 0.5), 'court', 'dusk', 'johnJ', face(JC2, MC3) - 15, 0.74, 0.6, { fov: 32 });
// THE INVITATION: John's door at night
SH('j45a', A(45) - 10, 'jhouse', NT, [C(A(45) - 10, JH([1.9, 1.55, 1.6]), JH([0, 1.25, 0.5]), 44), C(at(45, 0.6), JH([1.6, 1.5, 1.35]), JH([0, 1.25, 0.5]), 42)], { night: true });
SH('j45b', at(45, 0.6), 'jhouse', NT, [C(at(45, 0.6), JH([0.9, 1.5, -1.8]), JH([0, 1.3, 0.5]), 42), C(Bn(45), JH([0.8, 1.5, -1.6]), JH([0, 1.3, 0.5]), 40)], { night: true });
SH('j46', A(46) - 4, 'jhouse', NT, [C(A(46) - 4, JH([0.5, 1.5, -1.5]), JH([0, 1.35, 0.75]), 38), C(Bn(46), JH([0.45, 1.5, -1.3]), JH([0, 1.35, 0.75]), 36)], { night: true });
TKC('j47', A(47) - 4, 'jhouse', NT, 'johnH', 0, -1, 0.74, 0.66, { deg: 26, night: true });
TKC('j48', A(48) - 4, 'jhouse', NT, 'johnH', 0, 1, 0.7, 0.62, { deg: 26, night: true });
SH('j48b', at(48, 0.75), 'jhouse', NT, [C(at(48, 0.75), JH([1.5, 1.5, 2.3]), JH([0, 1.3, 0.2]), 42), C(Bn(48) + 12, JH([1.4, 1.5, 2.1]), JH([0, 1.3, 0.2]), 40)], { night: true });
// THE WEDDING
SH('c49a', A(49) - 8, 'church', CH, [C(A(49) - 8, CU([0.9, 2.1, -5.2]), CU([0, 1.2, 1.2]), 46), C(at(49, 0.55), CU([0.8, 2.0, -5.0]), CU([0, 1.2, -0.6]), 44)]);
TKS('c49b', at(49, 0.55), 'church', CH, 'kateG', 180, 0.8, 0.7, { fov: 32 });
TKC('c50', A(50) - 6, 'church', CH, 'pari', 0, 1, 0.82, 0.76, { deg: 22, dy: -0.16 });
SH('c51a', A(51) - 4, 'church', CH, [C(A(51) - 4, CU([1.6, 1.5, -2.2]), CU([-0.7, 1.2, -3.95]), 38), C(at(51, 0.5), CU([1.4, 1.47, -2.35]), CU([-0.7, 1.2, -3.95]), 36)]);
TKC('c51b', at(51, 0.4), 'church', CH, 'johnB', face(JB2, MG), -1, 0.72, 0.64, { deg: 38 });
TKC('c52', A(52) - 4, 'church', CH, 'kateG', -90, -1, 0.74, 0.66, { deg: 35 });
// THE RECEPTION
TKC('y53', A(53) - 10, 'recep', 'party', 'rudyB', face(RR, [-0.45, -3.0]), 1, 0.76, 0.68, { deg: 30, night: true, up: 0.1 });
SH('y54a', A(54) - 6, 'recep', 'party', [C(A(54) - 6, RC([3.6, 2.4, 3.6]), RC([0.0, 1.0, -3.4]), 50), C(at(54, 0.55), RC([3.0, 2.1, 2.8]), RC([0.1, 1.1, -3.4]), 48)], { night: true });
SH('y54b', at(54, 0.55), 'recep', 'party', [C(at(54, 0.55), RC([-0.9, 1.9, -5.6]), RC([0.3, 1.3, -2.0]), 46), C(Bn(54), RC([-0.8, 1.85, -5.4]), RC([0.3, 1.3, -2.0]), 44)], { night: true });
TKC('y55a', A(55) - 4, 'recep', 'party', 'johnB', 180, 1, 0.74, 0.66, { deg: 25, night: true });
TKC('y55b', at(55, 0.62), 'recep', 'party', 'kateG', 0, 1, 0.74, 0.66, { deg: 28, night: true, up: 0.1 });
TKC('y56a', A(56) - 4, 'recep', 'party', 'johnB', 180, -1, 0.72, 0.64, { deg: 25, night: true });
TKC('y56b', at(56, 0.6), 'recep', 'party', 'mikeB', 0, -1, 0.74, 0.66, { deg: 28, night: true, up: 0.1 });
TKC('y57a', A(57) - 4, 'recep', 'party', 'johnB', 180, 1, 0.8, 0.72, { deg: 22, night: true });
SH('y57b', at(57, 0.5), 'recep', 'party', [C(at(57, 0.5), RC([2.8, 1.9, -1.0]), RC([-0.3, 1.1, -4.0]), 46), C(A(58) - 4, RC([2.6, 1.8, -1.4]), RC([-0.3, 1.1, -3.6]), 44)], { night: true });
TKC('y58', A(58) - 4, 'recep', 'party', 'mikeB', face(MS2, JS), 1, 0.72, 0.64, { deg: 40, night: true });
// THE NEW BEGINNING: the garden outside
SH('z59a', A(59) - 10, 'gardenR', 'party', [C(A(59) - 10, GR([1.5, 1.6, 4.0]), GR([0, 1.2, -2.8]), 46), C(at(59, 0.5), GR([1.2, 1.55, 3.6]), GR([0.1, 1.2, -1.0]), 44)], { night: true });
SH('z59b', at(59, 0.5), 'gardenR', 'party', [C(at(59, 0.5), GR([-1.4, 1.5, 1.6]), GR([-0.05, 1.2, 0.3]), 44), C(Bn(59), GR([-1.25, 1.5, 1.45]), GR([-0.05, 1.25, 0.3]), 42)], { night: true });
TKC('z60', A(60) - 4, 'gardenR', 'party', 'bea', face(BG1, JG1), -1, 0.74, 0.66, { deg: 30, night: true });
TKC('z61', A(61) - 4, 'gardenR', 'party', 'johnB', face(JG1, BG1), 1, 0.74, 0.66, { deg: 30, night: true });
TKC('z62', A(62) - 4, 'gardenR', 'party', 'bea', face(BG1, JG1), -1, 0.72, 0.64, { deg: 30, night: true });
TKC('z63', A(63) - 4, 'gardenR', 'party', 'johnB', face(JG1, BG1), 1, 0.72, 0.64, { deg: 30, night: true });
TKS('z64a', A(64) - 6, 'gardenR', 'party', 'johnB', face(JG2, [0.3, 3.0]) + 30, 0.42, 0.36, { part: 'hand', side: 1, fov: 34, dy: 0.06, up: 0.14, night: true });
TKS('z64b', at(64, 0.5), 'gardenR', 'party', 'johnB', face(JG2, [0.3, 3.0]) + 20, 0.74, 0.66, { fov: 32, night: true });
SH('z65', A(65) - 6, 'gardenR', 'party', [C(A(65) - 6, GR([1.2, 1.5, 3.4]), GR([0.2, 1.2, 1.0]), 44), C(at(65, 0.55), GR([1.3, 2.4, 6.4]), GR([0.4, 1.3, 2.4]), 48), C(TOTAL, GR([1.0, 4.4, 9.4]), GR([0.4, 1.6, 2.4]), 52)], { night: true, fx: { warm: 0.2, vig: 0.4 } });

export const SHOTS = SHOTS_;
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const TRANSITIONS = [[A(4) - 10, 'iris'], [A(12) - 10, 'whip'], [A(14) - 10, 'zoom'], [A(16) - 10, 'whip'], [A(19) - 10, 'iris'], [A(24) - 10, 'whip'], [A(25) - 4, 'zoom'], [A(26) - 6, 'zoom'],
  [A(27) - 6, 'whip'], [A(30) - 10, 'whip'], [A(32) - 10, 'zoom'], [A(33) - 10, 'whip'], [A(37) - 10, 'iris'], [at(43, 0.5), 'zoom'], [at(43, 0.78), 'zoom'], [A(44) - 6, 'zoom'], [at(44, 0.5), 'zoom'],
  [A(45) - 10, 'iris'], [A(49) - 8, 'iris'], [A(53) - 10, 'whip'], [A(59) - 10, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: 0 });

// ===== overlays (no text in the first or last seconds; cards only in empty bands, never over a face) =====
export const OVERLAYS = [
  { a: A(4) - 4, b: at(4, 0.42), k: 'chip', text: '8 TAON ANG NAKARAAN', col: '#ffd88a', y: 300 },
  { a: at(4, 0.45), b: Bn(4) + 4, k: 'name', name: 'JOHN', sub: '18 anyos, unang araw sa college', col: '#5a8ad8', y: 1660 },
  { a: at(7, 0.05), b: at(7, 0.5), k: 'name', name: 'KATE', sub: 'ang babaeng nalaglagan ng papel', col: '#f2c84a', y: 1660 },
  { a: at(7, 0.58), b: Bn(7) + 6, k: 'name', name: 'MIKE', sub: 'barkada ni John', col: '#3aa86a', y: 1660 },
  { a: A(14) - 4, b: at(14, 0.35), k: 'chip', text: 'BENTE ANYOS', col: '#ffd88a', y: 300 },
  { a: A(16) - 4, b: at(16, 0.4), k: 'chip', text: 'LIMANG TAON', col: '#ffd88a', y: 300 },
  { a: at(24, 0.42), b: Bn(24) + 4, k: 'missed', y: 290 },
  { a: A(25) + 2, b: Bn(25), k: 'vmsg', y: 270 },
  { a: at(28, 0.0), b: at(28, 0.9), k: 'name', name: 'MANG RUDY', sub: 'tatay ni Kate', col: '#c8a040', y: 1660 },
  { a: A(30) - 4, b: Bn(30), k: 'chip', text: 'IKA-25 NA KAARAWAN NI KATE', col: '#ffd88a', y: 300 },
  { a: A(33) - 6, b: Bn(36) - 4, k: 'vcall', end: (A(36) - A(33) + 6) / (Bn(36) - A(33) + 2), y: 250 },
  { a: A(37) - 6, b: at(37, 0.4), k: 'chip', text: 'MAKALIPAS ANG 8 BUWAN', col: '#ffd88a', y: 300 },
  { a: A(45) - 6, b: at(45, 0.4), k: 'chip', text: 'ISANG TAON ANG LUMIPAS', col: '#ffd88a', y: 300 },
  { a: at(46, 0.55), b: A(47) + 16, k: 'invite' },
  { a: A(49) - 4, b: at(49, 0.45), k: 'chip', text: 'ARAW NG KASAL', col: '#ffd88a', y: 300 },
  { a: at(59, 0.55), b: Bn(59) + 4, k: 'name', name: 'BEA', sub: 'pinsan ni Kate, bridesmaid', col: '#e8a0b0', y: 1660 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night || S.light === NT;
  const ks = { flutes: set === 'recep' };
  if (set === 'jhouse') ks.door = id === 'j45a' ? ss(win(f, at(45, 0.45), at(45, 0.62))) : id === 'j47' ? 1 - 0.35 * ss(win(f, at(47, 0.15), at(47, 0.45))) + 0.35 * ss(win(f, at(47, 0.75), Bn(47))) : 1;
  if (set === 'court' && ['k38b', 'k39a', 'k39b', 'k40', 'k41', 'k42', 'k43a', 'k43c', 'k44b'].includes(id)) ks.duffel = [X.court + JC1[0] + 0.3, JC1[1] + 0.25];
  if (set === 'school') ks.papers = id === 'e5b' && f > at(5, 0.7) || id === 'e6';
  if (set === 'cabin') ks.phoneLit = ['c24a', 'c24b'].includes(id) && f > at(24, 0.3);
  if (set === 'resto') ks.clock = id === 'r32a' || id === 'r32b' ? 7 + 3.75 * ss(win(f, A(32) - 10, Bn(32))) : 8.5;
  const motor = set === 'gate' ? [X.gate + MOTOR[0], 0, MOTOR[1], -35] : [900, 0, 0, 0, 0, 0];
  return { rain: 0, rainX: X.street, rainZ: 0,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: false, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: false }, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, kal: {}, sg: { stall: false }, ks,
    lampK: S.lampK ?? (nt ? 1.15 : 0.75) }; };

// ===== actors =====
// lip-sync: dialogue lines only (John's narration has no mouth; 25 is a voice message, Kate records it on screen)
const SPK = { 2: 'pari', 6: 'kate', 8: 'mike', 9: 'john', 10: 'mike', 13: 'kate', 15: 'mike', 17: 'kate', 18: 'john', 20: 'kate', 22: 'john', 23: 'mike', 25: 'kate', 28: 'rudy', 29: 'kate',
  33: 'kate', 34: 'kate', 35: 'john', 39: 'john', 40: 'mike', 41: 'mike', 42: 'kate', 43: 'mike', 46: 'mike', 48: 'john', 50: 'pari', 52: 'kate', 53: 'rudy',
  55: 'john', 56: 'john', 57: 'john', 58: 'mike', 60: 'bea', 61: 'john', 62: 'bea', 63: 'john' };
const BASE = { johnS: 'john', johnJ: 'john', johnH: 'john', johnB: 'john', kateD: 'kate', kateR: 'kate', kateG: 'kate', mikeJ: 'mike', mikeH: 'mike', mikeB: 'mike', rudyB: 'rudy' };
const talking = (c, f) => { const b = BASE[c] || c; for (const id in SPK) if (SPK[id] === b && f >= A(+id) && f <= Bn(+id)) return true; return false; };
const RING = [0, 0.01, 0.035];

export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'counter', armR: 'counter', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), keep: o.keep }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const free = (p, pos, o = {}) => add({ p, at: pos, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id);
  const P2 = (T) => (p, y = 0) => T([p[0], y, p[1]]);
  const C3 = P2(CU), S3 = P2(SC), G3 = P2(GT), E3 = P2(BE), R3 = P2(RS), T3 = P2(PT), B3 = P2(CB), H3 = P2(HO), W3 = P2(KW), K3 = P2(CT), J3 = P2(JH), Y3 = P2(RC), Z3 = P2(GR);
  const clapA = (o, s) => { const k = Math.sin(f * 0.7 + s) > 0; o.armL = k ? 'clap' : [0.95, -0.12, 1.3, 1.1]; o.armR = o.armL; return o; };
  const blend = (a, b) => ss(win(f, a, b));

  // ---------------- CHURCH ----------------
  if (set === 'church') {
    const hook = id.startsWith('h'), walkIn = is('c49a', 'c49b');
    const pr = stand('pari', C3(PRI, 0.3), 0, { seed: 9, ex: 'smile', armL: 'hold', armR: 'hold' }); prop('paper', 'pari', 'hand', -1, [0, 0.02, 0.05], { s: 0.8 });
    if (is('h2', 'c50')) { pr.armR = 'open'; look(pr, PRI, JB, 30); }
    // the groom waits; the couple face each other for the rings
    const m = stand('mikeB', C3(MG), walkIn ? 0 : 90, { seed: 5, ex: walkIn ? 'moved' : 'smile' });
    const k = walkIn ? null : stand('kateG', C3(KG), -90, { seed: 4, ex: 'moved', armL: 'hold', armR: 'hold' });
    if (k) prop('bouquet', 'kateG', 'hand', -1, [0.04, 0.0, 0.08], { s: 1.2 });
    if (walkIn) { const t0 = A(49) - 8, t1 = Bn(49) + 4;
      const kw = walk('kateG', t0, t1, [C3([0.22, 0.8]), C3([0.22, -3.3])], { seed: 4, ex: 'moved', armLw: 'hold', armRw: 'hold', armL: 'hold', armR: 'hold', stride: 0.55, keep: true }); kw.hugs = 'rudyB'; kw.armR = 'hold'; kw.armL = 'hold';
      prop('bouquet', 'kateG', 'hand', -1, [0.04, 0.0, 0.08], { s: 1.2 });
      const rw = walk('rudyB', t0, t1, [C3([-0.24, 0.8]), C3([-0.24, -3.3])], { seed: 7, ex: 'moved', armLw: 'swing', armRw: [0.4, -0.25, 1.1], armR: [0.4, -0.25, 1.1], stride: 0.55 }); rw.hugs = 'kateG'; rw.armR = [0.4, -0.25, 1.1];
      look(m, MG, [0, -1.0], 30); }
    else sit('rudyB', C3(PEW(1.75, 0)), 180, 0.45, { seed: 7, ex: 'moved', armL: 'counter', armR: 'counter' });
    // best man + maid of honour; the ring passes John -> Mike
    const pass = is('h3b') ? blend(at(3, 0.55), at(3, 0.8)) : is('c51a', 'c51b') ? blend(A(51), at(51, 0.3)) : is('c52') ? 1 : 0;
    const jp = [lerp(JB[0], JB2[0], is('h3b', 'c51a', 'c51b') ? blend(is('h3b') ? at(3, 0.5) : A(51) - 4, is('h3b') ? at(3, 0.62) : A(51) + 6) : 0), lerp(JB[1], JB2[1], is('h3b', 'c51a', 'c51b') ? 1 : 0)];
    const j = stand('johnB', C3(jp), face(jp, MG) - 10, { seed: 2, ex: hook ? 'sad' : 'proud', armR: 'relax', armL: 'relax' });
    const ringIn = is('h1b', 'h3a') || (is('h3b') && pass < 0.5) || is('c51a') && pass < 0.5;
    if (is('h1a', 'h1b', 'h2', 'h3a', 'h3b', 'c50', 'c51a', 'c51b')) { j.armR = ringIn ? 'holdHi' : pass < 1 ? 'reach' : 'relax'; if (ringIn) prop('ringK', 'johnB', 'hand', 1, RING, { s: 1.6 }); }
    if (is('h1b')) { j.ex = 'cry'; j.ry = 22; j.head = [0, 14, 0]; }
    if (is('h3a')) { j.ex = 'sad'; }
    if (is('c50')) { j.ex = 'proud'; look(j, jp, PRI, 30); }
    if (is('c51b')) { j.ex = 'proud'; }
    if (!walkIn) { m.armR = pass > 0.45 && pass < 1 ? 'reach' : 'relax'; if (pass >= 0.5 && !is('c52')) { m.armR = 'holdHi'; prop('ringK', 'mikeB', 'hand', 1, RING, { s: 1.6 }); } if (is('c52')) { m.ex = 'moved'; m.armL = 'hold'; m.armR = 'hold'; } }
    if (is('h3a')) look(j, jp, MG, 40);
    const b = stand('bea', C3(BB), face(BB, KG) + 10, { seed: 8, ex: 'smile', armL: 'hold', armR: 'hold' }); prop('bouquet2', 'bea', 'hand', -1, [0.04, 0.0, 0.08], { s: 0.9 });
    if (walkIn) { b.ry = 160; b.ex = 'moved'; }
    // the guests in the front pews (they turn to watch the bride walk in)
    const G = [['gw1', PEW(-1.75, 0), 11], ['gw2', PEW(-2.55, 0), 12], ['gw4', PEW(2.55, 0), 14], ['gw3', PEW(-1.85, 1), 13], ['gw5', PEW(-2.85, 1), 15], ['gw6', PEW(2.0, 1), 16]];
    for (const [c, q, sd] of G) { const o = sit(c, C3(q), 180, 0.45, { seed: sd, ex: walkIn ? 'moved' : 'smile', armL: 'counter', armR: 'counter' }); if (walkIn) o.head = [q[0] < 0 ? -30 : 30, -4, 0]; }
    return done(); }

  // ---------------- ENROLLMENT LINE ----------------
  if (set === 'school') {
    const flash = is('e43b', 'e44a');
    for (const [c, q, sd] of [['stu1', Q1, 21], ['stu2', Q2, 22], ['stu3', Q3, 23], ['stu4', Q5, 24]]) { const o = stand(c, S3(q), 180, { seed: sd, ex: 'neutral', armL: 'hold', armR: 'relax' }); if (c === 'stu2') o.armR = 'phone'; if (c === 'stu4') { o.armR = [0.2, 0.6, 2.4]; o.head = [0, -10, 0]; } }
    // Kate: drops her papers (5), kneels for them (5-6), stands with them pressed to her chest (7-11)
    const drop = is('e5b') ? blend(at(5, 0.62), at(5, 0.78)) : is('e6') ? 1 : 0, up = is('e7a', 'e7b', 'e8', 'e9', 'e10', 'e11', 'e43b', 'e44a') ? 1 : 0;
    const kt = stand('kate', S3(KQ), drop > 0 ? 0 : 180, { seed: 4, ex: 'neutral', armL: 'hold', armR: 'hold' });
    if (drop > 0) { kt.mode = 'kneel'; kt.kneel = drop; kt.ex = 'laugh'; kt.armR = 'reach'; kt.armL = 'hold'; kt.head = [0, -8, 0]; }
    if (is('e6')) { kt.ex = 'laugh'; kt.head = [0, -16, 0]; kt.armL = 'mouth'; }
    if (up) { kt.ry = 160; kt.ex = 'smile'; kt.armL = 'chest'; kt.armR = 'chest'; prop('folder', 'kate', 'hand', -1, [0, 0.02, 0.05]); }
    if (!drop && !up) prop('folder', 'kate', 'hand', -1, [0, 0.02, 0.05]);
    if (is('e7a')) { kt.ex = 'shy'; look(kt, KQ, JQ, 40); }
    // John: kneels to help (6), then stands; Mike beside him
    const jk = is('e6') ? 1 : 0, j = stand('john', S3(JQ), jk ? 180 : 180, { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' });
    if (jk) { j.mode = 'kneel'; j.kneel = jk; j.armR = 'reach'; j.ex = 'grin'; }
    if (is('e5a', 'e5b')) { j.ex = 'shock'; j.armR = drop > 0.3 ? 'reach' : 'relax'; }
    if (is('e7a', 'e7b', 'e11', 'e43b', 'e44a')) { j.ex = 'moved'; look(j, JQ, KQ, 30); }
    if (is('e8', 'e10')) { look(j, JQ, MQ, 45); j.ex = 'smile'; }
    if (is('e9')) { j.ex = 'grin'; j.ry = face(JQ, MQ) - 30; j.armR = 'chest'; }
    const m = stand('mike', S3(MQ), 195, { seed: 5, ex: 'moved', armL: 'pocket', armR: 'relax' }); look(m, MQ, KQ, 40);
    if (is('e8')) { m.ry = face(MQ, JQ) + 30; m.ex = 'grin'; m.armR = 'mouth'; look(m, MQ, JQ, 30); }
    if (is('e9')) { m.ex = 'shock'; look(m, MQ, JQ, 40); }
    if (is('e10')) { m.ry = face(MQ, JQ) + 20; const q = f < at(10, 0.3); m.ex = q ? 'sad' : 'grin'; m.armR = q ? 'relax' : 'open'; look(m, MQ, JQ, 30); }
    if (is('e11', 'e44a')) { const late = f > (is('e11') ? at(11, 0.35) : at(44, 0.25)); m.ex = late ? 'sad' : 'grin'; look(m, MQ, late ? KQ : JQ, 40); m.ry = face(MQ, JQ) + 20; }
    if (is('e43b')) { m.ex = 'moved'; look(m, MQ, KQ, 40); }
    return done(); }

  // ---------------- THE COLLEGE GATE ----------------
  if (set === 'gate') {
    const handed = is('g12a') ? f > at(12, 0.3) : true;
    const k = stand('kate', G3(KGT), face(KGT, JGT), { seed: 4, ex: 'smile', armL: 'hold', armR: 'relax' }); prop('folder', 'kate', 'hand', -1, [0, 0.02, 0.05]);
    const early = is('g12a') && f < at(12, 0.3);
    let j; if (early) j = stand('john', G3([1.25, 2.7]), face([1.25, 2.7], MGT), { seed: 2, ex: 'shy', armR: 'reach' });
    else if (is('g12a')) j = walk('john', at(12, 0.32), at(12, 0.55) + 20, [G3([1.25, 2.7]), G3(JGT)], { seed: 2, ex: 'shy', armLw: 'swing', armRw: 'holdHi', armR: 'holdHi', ry: face(JGT, KGT), stride: 0.9 });
    else j = stand('john', G3(JGT), face(JGT, KGT), { seed: 2, ex: 'shy', armR: 'offer' });
    const m = stand('mike', G3(MGT), face(MGT, JGT), { seed: 5, ex: 'grin', armL: 'hold', armR: 'relax' }); prop('helmet', 'mike', 'hand', -1, [0, 0.06, 0.06], { s: 1.0 });
    if (is('g12a')) { if (early) { m.armR = 'offer'; prop('bouquet', 'mike', 'hand', 1, [0.04, 0.0, 0.08], { s: 1.3 }); } else prop('bouquet', 'john', 'hand', 1, [0.04, 0.0, 0.08], { s: 1.3 }); look(k, KGT, JGT, 40); }
    if (is('g12b')) { j.armR = 'offer'; prop('bouquet', 'john', 'hand', 1, [0.04, 0.0, 0.08], { s: 1.3 }); m.armR = [1.4, 0.3, 1.6]; m.ex = 'laugh'; look(m, MGT, JGT, 40); k.ex = 'shy'; k.armL = 'mouth'; }
    if (is('g13a', 'g13b')) { k.armR = 'holdHi'; k.ex = 'laugh'; prop('bouquet', 'kate', 'hand', 1, [0.04, 0.0, 0.08], { s: 1.3 }); j.armR = 'relax'; j.ex = 'grin';
      if (is('g13b')) { j.ry = -15; j.armR = [2.6, 0.3, 0.3]; j.armL = [2.6, 0.3, 0.3]; j.bounce = 0.06 * Math.abs(Math.sin(f * 0.3)); j.ex = 'laugh'; m.ex = 'laugh'; clapA(m, 5); } }
    for (const [c, q, sd, ry] of [['stu1', [-3.4, 0.9], 21, 90], ['stu2', [-2.7, 1.0], 22, -90]]) { const o = stand(c, G3(q), ry, { seed: sd, ex: 'smile', armL: 'hold' }); o.ex = 'laugh'; }
    return done(); }

  // ---------------- THE BEACH ----------------
  if (set === 'beach') {
    const j = sit('john', E3(JBE), 0, 0.36, { seed: 2, ex: 'smile', armL: 'relax', armR: 'counter' }), k = sit('kate', E3(KBE), 0, 0.36, { seed: 4, ex: 'laugh', armL: 'hold', armR: 'counter' });
    j.hugs = 'kate'; k.hugs = 'john'; k.head = [-14, 0, -14]; k.lean = 0.05; j.armL = [0.6, 0.6, 1.4, 0.6];
    const m = sit('mike', E3(MBE), -75, 0.42, { seed: 5, ex: 'grin', armL: 'counter', armR: 'hold' }); prop('bottle', 'mike', 'hand', 1, [0, 0.02, 0.05]);
    if (is('b15')) { m.ex = 'laugh'; m.armR = 'hold'; m.armL = 'open'; k.ex = 'laugh'; j.ex = 'laugh'; }
    if (is('b14b')) { m.ex = 'smile'; look(m, MBE, KBE, 40); m.head[2] = 0; }
    return done(); }

  // ---------------- RESTAURANT ----------------
  if (set === 'resto') {
    const alone = is('r32a', 'r32b');
    const k = sit('kateD', R3(KR), 0, 0.46, { seed: 4, ex: alone ? 'sad' : 'smile', armL: 'counter', armR: 'counter' });
    if (!alone) { const j = sit('johnJ', R3(JR), 180, 0.46, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' });
      if (is('r16a')) { j.ex = 'laugh'; clapA(j, 2); k.ex = 'laugh'; }
      if (is('r17')) { k.ex = 'shy'; k.armR = 'open'; }
      if (is('r18')) { j.ex = 'grin'; j.armR = 'open'; k.ex = 'sad'; k.head = [0, 6, 0]; } }
    else { k.head = [0, 12, 0]; if (is('r32b')) { k.armR = 'phone'; prop('phone', 'kateD', 'hand', 1, [0, 0.04, 0.03]); k.ex = 'cry'; }
      walk('wtr', A(32) - 10, at(32, 0.6), [R3([2.4, 1.4]), R3([1.7, 1.45]), R3([1.35, 0.35])], { seed: 31, ex: 'neutral', armLw: 'swing', armRw: 'hold', armR: 'wipe', ry: face([1.35, 0.35], [1.7, 0.9]), stride: 0.85 }); }
    return done(); }

  // ---------------- PORT ----------------
  if (set === 'port') {
    const hugK = is('p20b') ? 1 : 0;
    const jp = hugK ? [JP[0] + 0.18, JP[1] + 0.06] : JP, kp = hugK ? [KP[0] - 0.2, KP[1] - 0.06] : KP;
    const j = stand('johnS', T3(jp), face(jp, kp), { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' });
    const k = stand('kate', T3(kp), face(kp, jp), { seed: 4, ex: 'cry', armL: 'chest', armR: 'relax' }); k.hugs = 'johnS'; j.hugs = 'kate';
    const m = stand('mike', T3(MP), face(MP, jp), { seed: 5, ex: 'smile', armL: 'pocket', armR: 'relax' });
    free('suit', T3([JP[0] - 0.35, JP[1] + 0.1], 0.0), { ry: 20 });
    if (is('p19a')) { j.ex = 'grin'; look(j, jp, [-3.0, -3.0], 40); k.ex = 'sad'; }
    if (is('p20')) { k.ex = 'cry'; k.armR = 'wipe'; }
    if (hugK) { j.armL = 'wrap'; j.armR = 'wrap'; k.armL = 'wrap'; k.armR = 'wrap'; k.ex = 'cry'; j.ex = 'sad'; }
    if (is('p21', 'p22', 'p23', 'p23b')) { j.ry = face(JP, MP); k.ex = 'sad'; k.armR = 'wipe'; look(k, KP, JP, 40); }
    if (is('p22')) { j.armR = 'reach'; j.ex = 'proud'; }
    if (is('p23')) { m.ex = 'stern'; m.armR = 'chest'; if (f > at(23, 0.6)) look(m, MP, KP, 40); }
    if (is('p23b')) { j.ry = face(JP, [-3.2, -1.6]); j.armR = 'wave'; j.ex = 'smile'; }
    if (!is('p19a')) { walk('crew', A(19) - 10, A(24), [T3([-6.5, 0.8]), T3([-3.2, -0.6]), T3([-3.2, -1.05])], { seed: 33, ex: 'neutral', armLw: 'swing', armRw: 'carry', armR: 'carry', ry: 180, stride: 0.95 }); }
    return done(); }

  // ---------------- SHIP CABIN ----------------
  if (set === 'cabin') {
    if (is('c24a', 'c24b', 'c26a')) { const j = sit('johnS', B3(JD), 90, 0.46, { seed: 2, ex: 'sleep', armL: 'counter', armR: 'counter' }); j.lean = 0.45; j.head = [0, 28, 8];
      if (is('c26a') && f > at(26, 0.45)) { j.lean = 0.05; j.ex = 'shock'; j.head = [0, 6, 0]; j.armR = 'phone'; prop('phone', 'johnS', 'hand', 1, [0, 0.04, 0.03]); } return done(); }
    if (is('c26b')) { const j = sit('johnS', B3(JD), 90, 0.46, { seed: 2, ex: 'shock', armR: 'phone', armL: 'mouth' }); prop('phone', 'johnS', 'hand', 1, [0, 0.04, 0.03]); return done(); }
    if (is('c30')) { const j = sit('johnS', B3(JK), 90, 0.45, { seed: 2, ex: 'smile', armR: 'holdHi', armL: 'counter' }); prop('ringBox', 'johnS', 'hand', 1, [0, 0.02, 0.05], { s: 1.4 }); look(j, JK, [0.4, 0.5], 20); j.head[1] = 14; return done(); }
    if (is('c31a', 'c31b', 'c31c')) { const j = sit('johnS', B3(JD), 90, 0.46, { seed: 2, ex: 'neutral', armL: 'counter', armR: 'counter' });
      const kp = stand('kap', B3(KAP), face(KAP, JD), { seed: 34, ex: 'smile', armR: is('c31a') && f < at(31, 0.3) ? 'offer' : 'relax', armL: 'hips' });
      if (is('c31a')) { if (f < at(31, 0.3)) prop('paper', 'kap', 'hand', 1, [0, 0.02, 0.05]); else { j.armR = 'hold'; prop('paper', 'johnS', 'hand', 1, [0, 0.02, 0.05]); j.ry = 60; look(j, JD, KAP, 40); j.ex = 'shock'; } }
      if (is('c31b')) { j.armR = 'counter'; j.ex = 'sad'; free('paper', B3([1.0, -0.62], 0.79), { rx: -Math.PI / 2 }); }
      if (is('c31c')) { j.ex = 'sad'; j.head = [0, 10, 0]; } return done(); }
    if (is('c35', 'c36')) { const j = sit('johnS', B3(JK), 90, 0.45, { seed: 2, ex: 'cry', armR: 'phone', armL: 'counter' }); prop('phone', 'johnS', 'hand', 1, [0, 0.04, 0.03]);
      if (is('c36') && f > at(36, 0.3)) { j.armR = 'counter'; j.ex = 'sad'; j.head = [0, 22, 0]; j.lean = 0.25; } return done(); }
    return done(); }

  // ---------------- HOSPITAL ----------------
  if (set === 'hosp') {
    const r = sit('rudy', H3(RH, 0.18), 0, 0.46, { seed: 7, ex: 'sleep', armL: 'counter', armR: 'counter', straight: true }); r.lean = -0.15;
    const k = stand('kateR', H3(KH), face(KH, RH), { seed: 4, ex: 'sad', armL: 'relax', armR: 'reach' });
    if (is('o25a', 'o25b')) { k.armR = 'phone'; k.ex = 'cry'; prop('phone', 'kateR', 'hand', 1, [0, 0.04, 0.03]); k.ry = face(KH, [1.2, 0.8]); }
    else { const m = sit('mikeH', H3(MH), face(MH, RH), 0.46, { seed: 5, ex: 'sleep', armL: 'cross', armR: 'cross' }); m.head = [0, 18, 14]; m.lean = 0.12; }
    if (is('o28')) { r.ex = 'sad'; look(r, RH, KH, 40); }
    if (is('o29')) { k.ex = 'smile'; look(k, KH, RH, 30); }
    if (is('o27a', 'o27b')) { k.ex = 'sad'; k.armR = 'reach'; }
    return done(); }

  // ---------------- KATE'S ROOM (video call) ----------------
  if (set === 'kwarto2') { const k = sit('kateR', W3(KB), 0, 0.45, { seed: 4, ex: 'sad', armR: 'phone', armL: 'counter' }); prop('phone', 'kateR', 'hand', 1, [0, 0.04, 0.03]);
    if (is('v34')) { k.ex = 'cry'; k.armL = 'wipe'; } return done(); }

  // ---------------- THE COURT ----------------
  if (set === 'court') {
    const before = is('k37a', 'k37b', 'k38a', 'k38b');
    if (is('k37a', 'k37b')) { const j = walk('johnJ', A(37) - 10, Bn(37) + 30, [K3(JC0), K3([3.6, 0.8]), K3(JC1)], { seed: 2, ex: 'smile', armLw: 'swing', armRw: 'holdHi', armR: 'holdHi', stride: 0.9 }); prop('duffel', 'johnJ', 'hand', -1, [0, 0, 0], { s: 1 }); j.armL = 'carry';
      prop('ringBox', 'johnJ', 'hand', 1, [0, 0.02, 0.05], { s: 1.4 }); if (is('k37b')) { j.armR = 'holdHi'; j.ex = 'warm'; } }
    if (before) { const m = sit('mikeJ', K3(MCt), 0, 0.4, { seed: 5, ex: 'sad', armL: 'counter', armR: 'counter' }), k = sit('kateR', K3(KCt), 0, 0.4, { seed: 4, ex: 'sad', armL: 'counter', armR: 'counter' });
      m.hugs = 'kateR'; k.hugs = 'mikeJ'; k.head = [-10, 8, 16]; k.lean = 0.06; m.armR = [0.6, 0.55, 1.3, 0.5]; m.head = [8, 6, 0]; }
    if (is('k38a', 'k38b')) { const j = stand('johnJ', K3(JC1), face(JC1, MCt), { seed: 2, ex: 'shock', armL: 'relax', armR: 'holdHi' }); if (is('k38b') && f > at(38, 0.75)) { j.ex = 'angry'; j.armR = 'relax'; } else prop('ringBox', 'johnJ', 'hand', 1, [0, 0.02, 0.05], { s: 1.4 }); }
    if (!before) {
      // 39: John charges in and punches; Mike, just stood up, falls to the ground (40), gets up (41-44); Kate jumps up
      const ch = is('k39a') ? blend(A(39) - 4, Bn(39)) : 1, jp = [lerp(JC1[0], JC2[0], ch), lerp(JC1[1], JC2[1], ch)];
      const j = stand('johnJ', K3(jp), face(jp, MC2), { seed: 2, ex: 'angry', armL: 'relax', armR: 'relax' }); if (is('k39a')) { j.mode = ch > 0 && ch < 1 ? 'walk' : 'stand'; j.phase = ch * 2.2; j.armR = 'point'; }
      const down = is('k39b') ? f > Bn(39) + 2 : is('k40');
      let m; if (is('k39a') || (is('k39b') && !down)) { m = stand('mikeJ', K3(MC2), face(MC2, jp), { seed: 5, ex: 'shock', armL: 'open', armR: 'open' }); if (is('k39b')) { j.armR = 'reach'; j.lean = 0.25; } }
      else if (down) { m = sit('mikeJ', K3(MCf), face(MCf, jp), 0.08, { seed: 5, ex: 'sad', armR: 'face', armL: 'counter', straight: true }); m.lean = -0.1; if (is('k39b')) { j.armR = 'reach'; j.ex = 'angry'; } }
      else { m = stand('mikeJ', K3(MC3), face(MC3, jp), { seed: 5, ex: 'sad', armR: 'face', armL: 'relax' }); }
      if (is('k41')) { m.armR = 'open'; m.armL = 'chest'; }
      if (is('k43a', 'k43c')) { m.ex = 'cry'; m.armR = 'chest'; m.armL = 'relax'; }
      if (is('k44b')) { m.ex = 'sad'; j.ex = 'sad'; j.armR = 'relax'; }
      if (is('k40', 'k41', 'k42', 'k43a', 'k43c')) { j.ex = is('k40') ? 'angry' : 'stern'; j.armR = is('k40') ? [0.4, 0.1, 1.7] : 'relax'; }
      const k = stand('kateR', K3(KC2), face(KC2, jp) - 20, { seed: 4, ex: 'shock', armL: 'mouth', armR: 'mouth' });
      if (is('k42')) { k.ex = 'cry'; k.armL = 'chest'; k.armR = 'open'; k.ry = face(KC2, jp); }
      if (is('k43a', 'k43c', 'k44b')) { k.ex = 'cry'; k.armL = 'chest'; k.armR = 'relax'; look(k, KC2, MC3, 40); } }
    stand('stu4', K3([-5.6, 1.4]), 60, { seed: 24, ex: before ? 'neutral' : 'shock', armR: 'hold', armL: 'relax' }); if (before) prop('ball', 'stu4', 'hand', 1, [0, 0.02, 0.08]);
    return done(); }

  // ---------------- JOHN'S DOOR ----------------
  if (set === 'jhouse') {
    const m = stand('mikeH', J3(MHs), 180, { seed: 5, ex: 'sad', armL: 'hold', armR: 'relax' }); prop('env', 'mikeH', 'hand', -1, [0, 0.02, 0.05], { s: 1.3 });
    if (is('j45a') && f < at(45, 0.5)) { m.armR = Math.floor(f / 7) % 2 ? [1.2, 0.1, 1.9] : [1.15, 0.1, 1.5]; m.ex = 'neutral'; }
    if (is('j46')) { m.armL = 'offer'; m.ex = f < at(46, 0.5) ? 'shy' : 'moved'; }
    if (is('j48b')) { m.ex = 'moved'; m.armR = 'chest'; }
    if (!(is('j45a') && f < at(45, 0.5))) { const j = stand('johnH', J3(JHs), face(JHs, MHs), { seed: 2, ex: 'stern', armL: 'relax', armR: 'relax' });
      if (is('j46', 'j47')) { j.ex = 'sad'; j.armR = is('j47') ? [0.7, -0.5, 0.6] : 'relax'; }
      if (is('j48', 'j48b')) { j.ex = 'proud'; j.armR = 'hold'; prop('env', 'johnH', 'hand', 1, [0, 0.02, 0.05], { s: 1.3 }); m.armL = 'relax'; } }
    return done(); }

  // ---------------- RECEPTION ----------------
  if (set === 'recep') {
    const mv = is('y57b') ? 0 : is('y58') ? 1 : -1;
    const k = sit('kateG', Y3(KS, 0.3), 0, 0.46, { seed: 4, ex: 'smile', armL: 'counter', armR: 'counter' });
    let m; if (is('y57b')) m = walk('mikeB', at(57, 0.55), A(58) + 4, [Y3([-0.92, -5.22], 0.3), Y3([-1.55, -5.05], 0.3), Y3([-1.6, -3.95], 0.3), Y3([-1.2, -3.5]), Y3(MS2)], { seed: 5, ex: 'cry', armLw: 'swing', armRw: 'swing', ry: face(MS2, JS), stride: 0.85 });
    else if (is('y58')) m = stand('mikeB', Y3(MS2), face(MS2, JS), { seed: 5, ex: 'cry', armL: 'wrap', armR: 'wrap' });
    else m = sit('mikeB', Y3(MS, 0.3), 0, 0.46, { seed: 5, ex: 'smile', armL: 'counter', armR: 'counter' });
    const speech = !is('y53'), j = speech ? stand('johnB', Y3(JS), 180, { seed: 2, ex: 'proud', armR: 'mouth', armL: 'relax' }) : null;
    if (j) { prop('mic', 'johnB', 'hand', 1, [0, 0.04, 0.04]);
      if (is('y54a') && f < at(54, 0.4)) { j.armR = 'reach'; const w = stand('wtr', Y3([0.9, -3.0]), face([0.9, -3.0], JS), { seed: 31, ex: 'smile', armR: 'offer' }); }
      if (is('y55a', 'y55b')) { j.ex = 'moved'; look(j, JS, KS, 30); } if (is('y56a', 'y56b')) { j.ex = 'moved'; look(j, JS, MS, 30); }
      if (is('y57a', 'y57b')) { j.ex = 'laugh'; j.armL = 'holdHi'; prop('flute', 'johnB', 'hand', -1, [0, 0.0, 0.04], { s: 1.3 }); }
      if (is('y58')) { j.ry = face(JS, MS2); j.ex = 'cry'; j.armL = 'wrap'; j.armR = 'wrap'; j.hugs = 'mikeB'; m.hugs = 'johnB'; L.splice(L.findIndex((o) => o.p === 'mic'), 1); } }
    if (is('y55b')) { k.ex = 'cry'; k.armR = 'wipe'; } if (is('y56b')) { m.ex = 'cry'; m.armR = 'chest'; }
    if (is('y57a', 'y57b')) { k.ex = 'laugh'; k.armR = 'holdHi'; prop('flute2', 'kateG', 'hand', 1, [0, 0.0, 0.04], { s: 1.3 }); }
    if (is('y53')) { const r = stand('rudyB', Y3(RR, 0.3), face(RR, MS) + 20, { seed: 7, ex: 'proud', armR: 'reach', armL: 'relax' }); look(r, RR, MS, 40); m.ex = 'moved'; m.head = [-20, -6, 0]; k.ex = 'moved'; }
    else sit('rudyB', Y3([3.2 - 0.98 * Math.sin(Math.PI / 6 + Math.PI), -1.6 - 0.98 * Math.cos(Math.PI / 6 + Math.PI)]), 0, 0.46, { seed: 7, ex: 'moved', armL: 'counter', armR: 'counter' });
    // guests round the front tables (sitters face the table centre); they turn to John and clap on the toast
    const T = [[0, -1.4], [-3.2, -1.6], [3.2, -1.6]], seats = [['gw1', 0, 3], ['gw2', 0, 4], ['gw3', 1, 2], ['gw4', 1, 1], ['gw5', 2, 4], ['gw6', 2, 5], ['bea', 0, 2]];
    for (const [c, t, s] of seats) { const a = s * Math.PI / 3 + Math.PI / 6, q = [T[t][0] + 0.98 * Math.sin(a), T[t][1] + 0.98 * Math.cos(a)];
      const o = sit(c, Y3(q), a * 180 / Math.PI + 180, 0.46, { seed: 40 + s + t * 6, ex: 'smile', armL: 'counter', armR: 'counter' }); if (speech) look(o, q, JS, 60); if (is('y57b', 'y58')) { o.ex = 'laugh'; clapA(o, s + t); } }
    return done(); }

  // ---------------- THE GARDEN ----------------
  if (set === 'gardenR') {
    let j; if (is('z59a')) j = walk('johnB', A(59) - 10, at(59, 0.55), [Z3(JG0), Z3([0.1, -1.2]), Z3(JG1)], { seed: 2, ex: 'warm', armLw: 'pocket', armRw: 'swing', stride: 0.85 });
    else if (is('z59b')) { j = stand('johnB', Z3(JG1), lerp(0, face(JG1, BG1), blend(at(59, 0.55), at(59, 0.7))), { seed: 2, ex: 'smile', armL: 'pocket' }); }
    else if (is('z65')) j = walk('johnB', A(65) + 20, Bn(65) + 60, [Z3(JG2), Z3([0.4, 3.0]), Z3([0.5, 7.5])], { seed: 2, ex: 'laugh', armLw: 'swing', armRw: [0.5, 0.35, 0.9], stride: 0.8 });
    else j = stand('johnB', Z3(is('z64a', 'z64b') ? JG2 : JG1), face(JG1, BG1), { seed: 2, ex: 'smile', armL: 'pocket' });
    if (!is('z59a') || f > at(59, 0.35)) {
      let b; if (is('z59a', 'z59b')) b = walk('bea', at(59, 0.35), at(59, 0.8), [Z3([0.3, -3.5]), Z3([-0.25, -1.4]), Z3(BG1)], { seed: 8, ex: 'laugh', armRw: 'holdHi', armLw: 'swing', armR: 'holdHi', ry: face(BG1, JG1), stride: 1.0, run: true });
      else if (is('z65')) b = walk('bea', A(65) + 20, Bn(65) + 60, [Z3([-0.15, 0.85]), Z3([-0.05, 3.1]), Z3([0.0, 7.6])], { seed: 8, ex: 'laugh', armRw: 'holdHi', armLw: [0.5, 0.35, 0.9], stride: 0.8 });
      else b = stand('bea', Z3(is('z64a', 'z64b') ? [-0.15, 0.85] : BG1), face(BG1, JG1), { seed: 8, ex: 'laugh', armR: 'holdHi', armL: 'relax' });
      prop('bouquet2', 'bea', 'hand', 1, [0.04, 0.0, 0.08], { s: 1.1 }); b.hugs = 'johnB'; j.hugs = 'bea';
      if (is('z60')) { b.ex = 'laugh'; b.armL = 'point'; } if (is('z62')) { b.ex = 'shy'; b.armL = 'open'; }
      if (is('z61')) { j.ex = 'laugh'; j.armR = 'open'; } if (is('z63')) { j.ex = 'grin'; j.armR = [0.6, 0.6, 1.3, 0.2]; }
      if (is('z64a', 'z64b')) { j.ry = face(JG2, [0.3, 3.0]); j.armR = 'holdHi'; j.ex = 'warm'; prop('ringBox', 'johnB', 'hand', 1, [0, 0.02, 0.05], { s: 1.4 }); b.ry = face([-0.15, 0.85], [0.3, 3.0]); b.ex = 'smile'; }
      if (is('z65')) { j.hugs = 'bea'; } }
    return done(); }
  return done();
};
