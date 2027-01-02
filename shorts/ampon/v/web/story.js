// "Ampon": shots, cameras, actors and overlays keyed to timing.js (30 fps). DIANNE narrates; TITA Bebang, ELI, PAPA and JOY talk (Joy's voice is also the MC and the secretary).
// Sets: house (Papa's kitchen: the fight), sala (Papa's sala: chores, the puto, the call, packing; the ending), kanto (the lamp post, the stall, the run, the rain),
// cls (the scholarship exam), karin ("TAPSI NI ELI"), hall (graduation), church (the wedding), office (Dianne's firm), hosp (Papa's room), lorna (Sunday lunch).
// The camera only glides (forward / back / sideways; no shake). Close-ups sit on the face side of whoever talks.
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
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 3.8), r = yaw / D, u = o.up1 != null ? lerp(o.up ?? 0.04, o.up1, t) : (o.up ?? 0.04); return { c, part: o.part || 'head', side: o.side, lo: [0, o.dy ?? -0.12, 0], off: [Math.sin(r) * d, u, Math.cos(r) * d], fov: o.fov || 32, roll: o.roll }; };
  SHOTS_.push(sh); };
const TKC = (id, a, set, light, c, ry, side, d0, d1, o = {}) => TKS(id, a, set, light, c, ry + side * (o.deg ?? 30), d0, d1, { dy: -0.12, fov: 33, ...o });
const path = (f, fa, fb, pts, strideM = 1.1, lin = false) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t0 = win(f, fa, fb), t = lin ? t0 : ss(t0), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), phase: s / strideM, s, moving: f > fa && f < fb };
};
const at3 = (x0) => (p) => [x0 + p[0], p[1], p[2]];
const SH2 = (id, a, b, set, light, p0, l0, v0, p1, l1, v1, o = {}) => { const T = at3(X[set]); SH(id, a, set, light, [C(a, T(p0), T(l0), v0), C(b, T(p1 || p0), T(l1 || l0), v1 || v0)], o); };

// ===== places (local [x, z] in each set) =====
// house (kitchen): Tita in the middle, Dianne just inside the door (right), Joy leaning by the back-left window; the untouched bilao on the table (0.6, -0.3)
const TB = [0.05, 0.3], DH = [0.72, 0.55], JD = [-0.6, -0.7];
// sala: the sofa seats (facing +z), the spot in front of the rug, Papa by the window with his suitcase, Tita standing
const SO1 = [-1.35, -1.42], SO2 = [-0.55, -1.42], SD = [0.15, 0.5], PP = [0.6, -0.15], DP6 = [-0.25, -0.1], TS = [0.55, -0.55];
// kanto: the bench under the lamp (seat 0.42, faces +z)
const KB = [1.0, -2.45];
// cls: Dianne's armchair (faces -z), the proctor by the board
const CD = [-0.7, 0.1], CP = [1.6, -1.9];
// karin: Eli behind the counter, Dianne in front of it; the bench seats (face +z); the aisle; the front
const KE = [0.0, -1.95], KD = [0.1, -0.45], RB = [1.0, 0.2], LB = [-1.2, 0.2], EA = [0.2, 0.42], E2 = [0.4, -0.75], D2 = [-0.3, 0.05], D3 = [-0.25, 1.75], E3 = [0.25, 1.75], EW = [1.25, -0.15], DW = [-0.9, 1.9];
// hall: the stage (top 1.07), the MC behind the podium, Dianne's mark; Eli on a back-row chair (seat 0.46)
const DK = 1.07, MCP = [0.0, -6.0], DG = [-1.05, -6.3], EC = [2.5, 2.9];
// church: groom / bride / priest
const GR = [0.42, -4.55], BR = [-0.42, -4.55], PR_ = [0, -5.45];
// office: Dianne's chair (seat 0.47, faces +z) and standing spot, Eli beside the desk, the secretary at the door side, Tita in front of the desk, the door
const OD = [0.0, -0.55], OS = [0.0, -0.62], OE = [0.95, 0.3], OSC = [2.05, 1.35], OT = [0.3, 0.75], ODR = [-2.3, 1.6];
// hosp: Papa on the bed edge (faces +x), Dianne beside him; Dianne standing; Eli; Tita at the door
const HB = [0.12, -0.25], HD = [0.12, 0.45], HS = [0.95, 0.05], HE = [1.55, 0.45], HT = [1.55, 1.3];
// lorna (Sunday table): back seats (face +z), Eli at the table end
const LD = [-0.6, -1.22], LP = [0.2, -1.22], LT_ = [1.0, -1.22], LE = [1.45, -0.75];

const DY = 'day', NT = 'night', HO = 'home', HL = 'hall';
const MEM = { fx: { sat: 0.82, warm: 0.22, vig: 0.32 } };
const MN = { ...MEM, night: true };

// ===== shots =====
// HOOK: the kitchen, the night of the fight
SH2('a1', 0, at(1, 0.42), 'house', HO, [0.3, 1.6, 3.1], [0.2, 1.2, 0.1], 56, [0.3, 1.55, 2.8], [0.2, 1.2, 0.1], 54, MN);
TKC('a1b', at(1, 0.42), 'house', HO, 'bbT', face(TB, DH), -1, 0.44, 0.36, MN);
TKC('a2', A(2) - 4, 'house', HO, 'dnT', face(DH, TB), 1, 0.46, 0.38, { ...MN, deg: 40 });
// NOW: the office
SH2('b3', A(3) - 20, at(3, 0.5), 'office', DY, [1.0, 1.6, 2.35], [-0.1, 1.15, 0.2], 56, [0.9, 1.55, 2.2], [0.0, 1.15, 0.2], 52);
TKS('b3b', at(3, 0.5), 'office', DY, 'bbP', face(OT, OD) + 28, 0.46, 0.4, { dy: -0.2, fov: 36 });
TKC('b4', A(4) - 4, 'office', DY, 'bbP', face(OT, OD), 1, 0.44, 0.38);
TKS('b5', A(5) - 4, 'office', DY, 'dnB', -50, 0.46, 0.38, { dy: -0.08 });
// THE HOUSE, 12 years ago: Papa leaves
SH2('c6', A(6) - 24, at(6, 0.55), 'sala', HO, [0.15, 1.6, 2.35], [0.15, 1.25, -0.4], 54, [0.15, 1.55, 2.0], [0.15, 1.25, -0.3], 50, MEM);
SH2('c6b', at(6, 0.55), A(7) - 4, 'sala', HO, [-0.95, 1.55, 0.6], [-0.95, 1.85, -2.4], 40, [-0.95, 1.6, 0.2], [-0.95, 1.85, -2.4], 36, MEM);
TKC('c7', A(7) - 4, 'sala', HO, 'ppS', face(PP, DP6), 1, 0.46, 0.4, MEM);
TKC('c7b', at(7, 0.62), 'sala', HO, 'dnT', face(DP6, PP), -1, 0.44, 0.4, MEM);
SH2('c8', A(8) - 4, at(8, 0.55), 'house', HO, [0.6, 1.5, 2.0], [0.6, 1.15, -0.5], 46, [0.55, 1.45, 1.6], [0.6, 1.15, -0.5], 42, MEM);
SH2('c8b', at(8, 0.55), Bn(8), 'kanto', DY, [0.2, 1.5, 0.6], [1.0, 1.1, -2.4], 48, [0.45, 1.48, 0.3], [1.0, 1.1, -2.4], 44, MEM);
SH2('c9', A(9) - 4, at(9, 0.35), 'sala', HO, [-2.0, 1.55, 1.5], [-0.2, 1.0, -0.7], 50, [-1.8, 1.5, 1.3], [-0.2, 1.0, -0.7], 46, MEM);
TKS('c9b', at(9, 0.35), 'sala', HO, 'joy', 22, 0.44, 0.38, { ...MEM, dy: -0.06 });
TKC('c10', A(10) - 4, 'sala', HO, 'bbT', face(TS, SD), -1, 0.44, 0.38, MEM);
TKC('c10b', at(10, 0.7), 'sala', HO, 'dnT', face(SD, TS), 1, 0.42, 0.38, MEM);
// THE LAMP POST at night
SH2('d11', A(11) - 20, at(11, 0.6), 'kanto', NT, [0.6, 1.6, 1.6], [1.2, 1.4, -2.6], 52, [0.8, 1.45, 0.6], [1.1, 1.1, -2.5], 44, MN);
TKS('d11b', at(11, 0.6), 'kanto', NT, 'dnT', 20, 0.46, 0.4, { ...MN, dy: -0.15 });
TKS('d12', A(12) - 4, 'kanto', NT, 'dnT', -18, 0.4, 0.34, { ...MN, dy: -0.1 });
// THE PUTO (sala, night)
SH2('e13', A(13) - 24, at(13, 0.45), 'sala', HO, [-2.0, 1.55, 1.4], [-0.9, 0.9, -1.2], 50, [-1.85, 1.5, 1.2], [-0.9, 0.9, -1.2], 46, MN);
TKS('e13b', at(13, 0.45), 'sala', HO, 'bbT', 25, 0.44, 0.38, { ...MN, dy: -0.08 });
TKC('e14', A(14) - 4, 'sala', HO, 'dnT', face(SD, SO1), 1, 0.44, 0.38, MN);
TKS('e15', A(15) - 4, 'sala', HO, 'joy', 18, 0.44, 0.38, { ...MN, dy: -0.06 });
TKS('e16', A(16) - 4, 'sala', HO, 'bbT', 25, 0.4, 0.34, { ...MN, dy: -0.08 });
// THE EXAM and the run home
SH2('f17', A(17) - 18, at(17, 0.5), 'cls', DY, [1.2, 1.75, -2.3], [-0.5, 1.0, 0.6], 56, [1.0, 1.7, -2.1], [-0.5, 1.0, 0.6], 52);
TKS('f17b', at(17, 0.5), 'cls', DY, 'dnT', 180 + 22, 0.44, 0.38, { dy: -0.12 });
TKS('g18', A(18) - 6, 'kanto', DY, 'dnT', 40, 0.9, 0.85, { dy: -0.3, fov: 40 });
// THE FIGHT (kitchen, night)
SH2('h19', A(19) - 18, at(19, 0.4), 'house', HO, [0.45, 1.6, 3.1], [0.35, 1.2, 0.2], 56, [0.4, 1.55, 2.8], [0.3, 1.2, 0.2], 54, MN);
TKC('h19b', at(19, 0.4), 'house', HO, 'bbT', face(TB, DH), -1, 0.44, 0.38, MN);
TKC('h20', A(20) - 4, 'house', HO, 'dnT', face(DH, TB), 1, 0.44, 0.38, { ...MN, deg: 40 });
TKC('h21', A(21) - 4, 'house', HO, 'bbT', face(TB, DH), -1, 0.42, 0.36, MN);
TKC('h22', A(22) - 4, 'house', HO, 'joy', face(JD, TB), 1, 0.44, 0.4, MN);
TKC('h100', A(100) - 4, 'house', HO, 'bbT', face(TB, DH), -1, 0.42, 0.3, MN);
TKC('h23', A(23) - 4, 'house', HO, 'dnT', face(DH, TB), 1, 0.4, 0.34, { ...MN, deg: 40 });
SH2('h24', A(24) - 4, Bn(24) + 6, 'house', HO, [0.35, 1.5, 3.0], [0.3, 1.2, 0.2], 54, [0.35, 1.5, 2.8], [0.3, 1.2, 0.2], 52, MN);
SH2('h25', A(25) - 18, Bn(25), 'sala', HO, [0.2, 1.5, 1.6], [-0.9, 1.0, -1.3], 46, [0.05, 1.45, 1.3], [-0.9, 1.0, -1.3], 42, MN);
SH2('h26', A(26) - 4, at(26, 0.55), 'sala', HO, [-0.6, 1.4, 1.5], [-0.7, 0.75, -0.9], 50, [-0.6, 1.35, 1.2], [-0.7, 0.75, -0.9], 46, MN);
TKS('h26b', at(26, 0.55), 'kanto', NT, 'dnT', -50, 0.85, 0.95, { ...MN, dy: -0.3, fov: 40 });
// THE TAPSILUGAN: the rainy dawn
TKS('i27', A(27) - 20, 'karin', 'dawn', 'dnS', 60, 0.9, 0.8, { night: true, dy: -0.3, fov: 40 });
SH2('i27b', at(27, 0.6), A(28) - 4, 'karin', 'dawn', [1.3, 1.55, -1.4], [-0.1, 1.2, 0.6], 54, [1.2, 1.55, -1.2], [-0.1, 1.2, 0.5], 50, { night: true });
TKC('i28', A(28) - 4, 'karin', 'dawn', 'elA', 0, -1, 0.44, 0.38, { night: true });
TKC('i29', A(29) - 4, 'karin', 'dawn', 'dnS', 180, 1, 0.44, 0.38, { night: true });
TKC('i30', A(30) - 4, 'karin', 'dawn', 'elA', 0, -1, 0.44, 0.4, { night: true });
TKC('i31', A(31) - 6, 'karin', 'dawn', 'dnS', 180, 1, 0.4, 0.36, { night: true });
SH2('i32', A(32) - 14, Bn(32), 'karin', DY, [-0.4, 1.6, 2.4], [0.0, 1.1, -0.6], 56, [0.3, 1.58, 2.2], [0.2, 1.1, -0.6], 54);
SH2('i33', A(33) - 14, Bn(33) + 4, 'karin', NT, [1.0, 1.45, 2.2], [1.0, 0.85, 0.35], 46, [1.0, 1.35, 1.8], [1.0, 0.85, 0.35], 40, { night: true });
TKC('i34', A(34) - 4, 'karin', NT, 'elA', face(EA, RB), -1, 0.44, 0.38, { night: true });
TKS('i35', A(35) - 4, 'karin', NT, 'dnSA', -25, 0.42, 0.36, { night: true, dy: -0.08 });
TKC('i36', A(36) - 4, 'karin', NT, 'elA', face(EA, RB), -1, 0.42, 0.36, { night: true });
TKS('i37', A(37) - 4, 'karin', NT, 'dnSA', -25, 0.4, 0.34, { night: true, dy: -0.08 });
TKC('i38', A(38) - 4, 'karin', NT, 'elA', face(EA, RB), -1, 0.4, 0.34, { night: true });
// FOUR YEARS
SH2('j39', A(39) - 20, at(39, 0.55), 'karin', DY, [-2.2, 1.6, 2.4], [-0.6, 1.0, -0.6], 54, [-1.9, 1.55, 2.0], [-0.6, 1.0, -0.6], 50);
TKS('j39b', at(39, 0.55), 'karin', DY, 'elA', -15, 0.5, 0.44, { dy: -0.2, fov: 36 });
SH2('j40', A(40) - 4, at(40, 0.5), 'karin', DY, [-1.8, 1.55, 5.6], [1.6, 0.9, 3.0], 50, [-1.6, 1.5, 5.3], [1.7, 0.9, 3.0], 48);
TKS('j40b', at(40, 0.5), 'karin', DY, 'dnS', 60, 0.5, 0.44, { dy: -0.15 });
TKC('j41', A(41) - 4, 'karin', DY, 'dnS', face(D2, E2), -1, 0.44, 0.38);
TKC('j42', A(42) - 4, 'karin', DY, 'elA', face(E2, D2), 1, 0.44, 0.38);
SH2('j43', A(43) - 14, at(43, 0.6), 'karin', NT, [1.25, 1.5, 2.4], [1.25, 1.0, -0.15], 50, [1.2, 1.48, 2.1], [1.25, 1.0, -0.15], 46, { night: true });
TKC('j43b', at(43, 0.6), 'karin', NT, 'dnS', face(DW, EW), -1, 0.44, 0.38, { night: true, deg: 40 });
SH2('j44', A(44) - 4, at(44, 0.4), 'karin', NT, [0.0, 1.55, 4.5], [0.0, 1.35, 1.75], 42, [0.0, 1.55, 4.2], [0.0, 1.35, 1.75], 40, { night: true });
TKC('j44b', at(44, 0.4), 'karin', NT, 'dnS', 90, -1, 0.42, 0.36, { night: true });
TKC('j45', A(45) - 4, 'karin', NT, 'elC', -90, 1, 0.42, 0.36, { night: true });
// GRADUATION
SH2('k46', A(46) - 24, at(46, 0.55), 'hall', HL, [0.2, 2.3, 1.0], [-0.6, 2.0, -6.2], 48, [0.1, 2.2, -0.2], [-0.6, 2.0, -6.2], 44);
TKS('k46b', at(46, 0.55), 'hall', HL, 'dnG', 15, 0.46, 0.4, { dy: -0.08 });
SH2('k47', A(47) - 4, at(47, 0.6), 'hall', HL, [-1.05, 2.6, -6.3], [0.6, 1.3, 2.5], 50, [-0.95, 2.55, -5.8], [1.5, 1.4, 2.6], 48);
TKS('k48', at(47, 0.6), 'hall', HL, 'elC', 180 + 12, 0.8, 0.74, { dy: -0.32, fov: 40 });
TKS('k48b', at(48, 0.85), 'hall', HL, 'dnG', 10, 0.44, 0.38, { dy: -0.08 });
SH2('k49', A(49) - 10, at(49, 0.4), 'hall', HL, [-1.0, 2.2, -3.2], [-1.0, 2.1, -6.3], 40, [-1.0, 2.15, -3.8], [-1.0, 2.1, -6.3], 36);
SH2('k49b', at(49, 0.4), Bn(49) + 10, 'church', DY, [0.15, 1.6, -0.6], [0, 1.45, -4.8], 46, [0.15, 1.58, -1.8], [0, 1.45, -4.8], 40);
// SUCCESS: the office
SH2('l50', A(50) - 24, at(50, 0.6), 'office', DY, [0.0, 1.9, 2.35], [0.0, 1.6, -2.0], 56, [0.0, 1.75, 1.9], [0.0, 1.45, -1.6], 50);
TKS('l50b', at(50, 0.6), 'office', DY, 'dnB', -20, 0.46, 0.4, { dy: -0.1 });
TKS('l51', A(51) - 4, 'office', DY, 'dnB', -50, 0.42, 0.34, { dy: -0.16 });
TKC('l52', A(52) - 6, 'office', DY, 'elC', face(OE, OD), -1, 0.44, 0.38);
TKS('l53', A(53) - 4, 'office', DY, 'dnB', -18, 0.42, 0.36, { dy: -0.08 });
// TITA COMES BACK
TKC('m54', A(54) - 14, 'office', DY, 'secA', face(OSC, OD), -1, 0.46, 0.4);
SH2('m55', A(55) - 4, Bn(55) + 4, 'office', DY, [1.0, 1.6, 2.35], [-0.1, 1.15, 0.2], 56, [0.9, 1.55, 2.2], [0.0, 1.15, 0.2], 52);
TKC('m56', A(56) - 4, 'office', DY, 'bbP', face(OT, OD), 1, 0.44, 0.38);
TKC('m57', A(57) - 4, 'office', DY, 'bbP', face(OT, OD), 1, 0.42, 0.36);
TKS('m57b', at(57, 0.72), 'office', DY, 'dnB', -18, 0.44, 0.4, { dy: -0.08 });
TKS('m58', A(58) - 4, 'office', DY, 'dnB', -20, 0.42, 0.36, { dy: -0.08 });
TKC('m59', A(59) - 4, 'office', DY, 'bbP', face(OT, OS), 1, 0.44, 0.36);
TKS('m60', A(60) - 4, 'office', DY, 'dnB', 18, 0.42, 0.36, { dy: -0.08 });
TKS('m61', A(61) - 4, 'office', DY, 'dnB', -15, 0.38, 0.32, { dy: -0.08 });
TKC('m62', A(62) - 4, 'office', DY, 'bbP', face(OT, OS), 1, 0.4, 0.34);
// THE HOSPITAL
SH2('n63', A(63) - 22, at(63, 0.6), 'hosp', 'hosp', [0.9, 1.55, 1.7], [0.4, 1.1, -0.3], 52, [0.85, 1.5, 1.5], [0.4, 1.1, -0.3], 48);
TKS('n64', at(63, 0.6), 'hosp', 'hosp', 'ppH', 90 - 30, 0.44, 0.38, { dy: -0.1 });
TKS('n65', A(65) - 4, 'hosp', 'hosp', 'dnB', 90 + 30, 0.42, 0.36, { dy: -0.1 });
TKS('n66', A(66) - 4, 'hosp', 'hosp', 'ppH', 90 - 30, 0.42, 0.36, { dy: -0.1 });
TKS('n67', A(67) - 4, 'hosp', 'hosp', 'ppH', 90 - 30, 0.44, 0.38, { dy: -0.14 });
TKS('n68', A(68) - 4, 'hosp', 'hosp', 'ppH', 90 - 26, 0.4, 0.34, { dy: -0.1 });
TKS('n68b', at(68, 0.62), 'hosp', 'hosp', 'dnB', 90 + 30, 0.42, 0.36, { dy: -0.1 });
TKS('n69', A(69) - 4, 'hosp', 'hosp', 'ppH', 90 - 30, 0.42, 0.36, { dy: -0.1 });
SH2('n70', A(70) - 6, at(70, 0.55), 'hosp', 'hosp', [-0.2, 1.55, 1.2], [1.55, 1.3, 1.2], 46, [0.0, 1.5, 1.2], [1.55, 1.3, 1.25], 42);
TKC('n71', at(70, 0.55), 'hosp', 'hosp', 'bbP', face(HT, HB), 1, 0.44, 0.38);
TKC('n72', A(72) - 4, 'hosp', 'hosp', 'bbP', face(HT, HB), 1, 0.4, 0.34);
// THE END: the house redeemed, the stall, Sunday lunch
SH2('o73', A(73) - 24, at(73, 0.55), 'sala', HO, [-0.2, 1.6, 2.35], [-0.6, 1.2, -1.0], 54, [-0.1, 1.55, 2.0], [-0.6, 1.2, -1.0], 50);
TKS('o73b', at(73, 0.55), 'sala', HO, 'dnC', -50, 0.46, 0.4, { dy: -0.1 });
TKC('o74', A(74) - 4, 'sala', HO, 'dnC', face(SD, TS), 1, 0.44, 0.38);
TKC('o75', A(75) - 4, 'sala', HO, 'bbP', face(TS, SD), -1, 0.44, 0.38);
SH2('p76', A(76) - 24, at(76, 0.55), 'lorna', HO, [0.3, 1.9, 3.2], [0.2, 1.0, -1.0], 52, [0.3, 1.8, 2.7], [0.2, 1.0, -1.0], 48);
TKS('p76b', at(76, 0.55), 'lorna', HO, 'dnC', 10, 0.46, 0.4, { dy: -0.08 });
TKS('p77', A(77) - 4, 'lorna', HO, 'ppO', 0, 0.44, 0.38, { dy: -0.08 });
SH2('p78', A(78) - 6, at(78, 0.92), 'lorna', HO, [0.3, 1.55, 1.9], [0.3, 1.05, -1.2], 50, [0.3, 1.7, 2.9], [0.3, 1.05, -1.2], 54);
TKC('p79', at(78, 0.92), 'lorna', HO, 'elC', face(LE, LD), 1, 0.46, 0.4);
TKS('p80', A(80) - 4, 'lorna', HO, 'dnC', 15, 0.44, 0.38, { dy: -0.08 });
SH2('p80b', at(80, 0.9), TT, 'lorna', HO, [0.3, 1.8, 2.6], [0.3, 1.1, -1.0], 48, [0.3, 2.0, 3.4], [0.3, 1.1, -1.0], 52);

export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a - 1 : TOTAL; });
SHOTS.forEach((s) => { if (!s.track && s.cam.length === 2) s.cam[1].f = Math.max(s.cam[1].f, s.b); });

const IR = [3, 6, 11, 13, 17, 27, 39, 46, 50, 63, 73, 76];
export const TRANSITIONS = [...IR.map((n) => [A(n) - 18, 'iris']), [A(19) - 14, 'iris'], [A(25) - 14, 'iris'], [at(26, 0.55) - 6, 'iris'], [A(32) - 10, 'iris'], [A(33) - 10, 'iris'], [A(43) - 10, 'iris'], [at(49, 0.4) - 6, 'iris']].sort((a, b) => a[0] - b[0]);
export const lookAt = (f) => ({ flash: 0, fade: f > TT - 30 ? (f - (TT - 30)) / 30 : 0 });

// ===== overlays (one at a time) =====
export const OVERLAYS = [
  { a: at(2, 0.1), b: at(2, 0.55), k: 'name', name: 'DIANNE', sub: '17 taong gulang', col: '#1e2a5a', y: 1640 },
  { a: at(3, 0.56), b: Bn(3), k: 'name', name: 'TITA BEBANG', sub: 'ate ng papa ko', col: '#a81e62', y: 1640 },
  { a: at(5, 0.75), b: A(6) - 20, k: 'kkYear', text: 'AMPON', sub: 'isang kwento ng Dams Studio', px: 84, subPx: 28, subDy: 64, y: 330 },
  { a: A(6) - 8, b: at(6, 0.4), k: 'chip', text: 'LABINDALAWANG TAON NA ANG NAKARAAN', col: '#ffd88a', y: 200 },
  { a: at(7, 0.1), b: at(7, 0.55), k: 'name', name: 'PAPA RAMON', sub: 'seaman', col: '#1e2a5a', y: 1640 },
  { a: at(9, 0.4), b: Bn(9), k: 'name', name: 'JOY', sub: 'pinsan ko, anak ni Tita', col: '#c8589a', y: 1640 },
  { a: at(17, 0.05), b: at(17, 0.45), k: 'chip', text: 'SCHOLARSHIP EXAM • 2:00 PM', col: '#ffd88a', y: 200 },
  { a: at(27, 0.05), b: at(27, 0.42), k: 'chip', text: 'ISANG LINGGO MAKALIPAS', col: '#ffd88a', y: 200 },
  { a: at(30, 0.05), b: at(30, 0.5), k: 'name', name: 'ELI', sub: 'may-ari ng tapsilugan', col: '#c8302a', y: 1640 },
  { a: A(39) - 8, b: at(39, 0.35), k: 'chip', text: 'APAT NA TAON', col: '#ffd88a', y: 200 },
  { a: at(49, 0.02), b: at(49, 0.38), k: 'chip', text: 'BOARD EXAM: IKATLO SA BUONG BANSA', col: '#ffd88a', y: 200 },
  { a: A(50) - 14, b: at(50, 0.3), k: 'chip', text: 'NGAYON', col: '#ffd88a', y: 200 },
  { a: at(67, 0.38), b: Bn(67) + 6, k: 'apBand' },
  { a: at(80, 0.92), b: TT, k: 'end', text: 'WAKAS', sub: 'Salamat sa panonood!', y: 320 },
];

// ===== world state =====
export const worldAt = (f) => { const S = shotAt(f), id = S.id, set = S.set; const nt = !!S.night; const is = (...k) => k.includes(id);
  const lu = { on: false, fire: false, bubbles: false, dishes: false, kawaliK: false, tv: false, boxOpen: false, boxK: 0, plates: false, tvFire: false,
    court: false, pile: false, karin: false, rentK: false, rentDoor: 0, open: null, tarp: false };
  const hm = { hall: false, music: 0, pista: false, bakery: null, cal: false, coraTab: set === 'lorna', apar: false, apOpen: 0, envTaken: false, stools: false, condoSpk: false };
  const ap = { karin: set === 'karin', kBooks: is('j39'), kanto: set === 'kanto' && !is('g18'), office: set === 'office' };
  const motorOn = is('j39', 'j39b', 'j40') ? [X.karin - X.street + 2.1, 0, 3.6, 75] : [900, 0, 0, 0];
  const rain = is('i27', 'i27b', 'i28', 'i29', 'i30', 'i31', 'h26b') ? 1 : 0;
  const mr = { home: true, karin: true, arch: false, rope: false, ribbon: false, tarp: false, aptNoX: true };
  const bg = { smoke: false, grill: false, open: true, jar: false, plate: false, oath: false, gard: false, resto: false, kitJar: false, kitSign: false };
  return { rain, rainX: X[set] || 0, rainZ: set === 'karin' ? 4.6 : 1.5, kwDay: false, wind: 0.1, kw: {}, sb: { sun: false, sabay: false, flip: null, spill: false, car: null, stall: false }, f,
    kk: { bubbles: false, labaNight: false, flood: false, bus: [0, 0], radiosOn: false, bits: false, pandesal: false, candleLit: false, pansit: false, adobo: false, noteT: false, puddle: !!rain, noChair: false, flat: false, noRinse: false, basket: false, officeNight: false },
    hr: { talyer: 'old', board: false, bike: null, spin: 0.03 }, lu, hm, ap,
    flood: false, coins: false, bread: false, garland: false, letter: false, cupDoor: false, deskCup: false, cat: null, kits: null, cart: null, cart2: null, spill: false, baonGate: false,
    trike: null, houseDay: !nt, motor: motorOn, anak: { car: null, carDoor: [0, 0], door: 0, court: false, fday: false }, bench: 1, jeep: null, cake: false, phoneStand: null,
    sopas: false, envs: false, money: false, coinsH: false, tinShelf: false, tinTable: false, fish: true, tarps: false, nbStall: false, medalWall: false, sick: false,
    party: false, banner2: false, noBanner: true, banner3: false, bday: false, kakanin: false, school: true, trikeY: null, motorY: null, chairY: false, clothT: 0,
    night: nt, salaDoor: 0, cases: false, chairSala: false, papers: false, broken: false, chairStudio: false, sacks: false,
    stairOpen: 0, boxIn: false, boxT: null, dining: null, toyBox: false, rec: false, tvOn: false, nbFloor: false, deedCT: false, sigCT: false, carY: null,
    rcptB: false, boxB: false, rcptT: false, wb: null, alas: { handUp: false, plugged: true, mday: false, noFront: true }, kal: {}, sg: { stall: false, banP: false, kakTag: false }, ks: { door: 0 },
    pw: { tree: false, noX: true, door: 0, bag: false, mugs: false, dark: false }, pk: { parol: false, xl: false, noTree: true, boxOut: true, door: 1, gate: 0, plates: false, food: false, feast: false, wake: false, van: null, ap: 0 },
    lp: null, ub: { flood: false }, mv: { pillow: true, bake: false, t1cups: false, t1ens: false }, mr, ps: { line: false, bench: false }, bg, ky: { sign: false, stool: false },
    lampK: S.lampK ?? (nt ? 1.1 : 0.5) }; };

// ===== actors =====
// lip-sync: dialogue only (Dianne's narration has no mouth)
const SPK = { 12: 'dianne', 14: 'dianne', 20: 'dianne', 23: 'dianne', 29: 'dianne', 31: 'dianne', 35: 'dianne', 37: 'dianne', 41: 'dianne', 44: 'dianne', 53: 'dianne', 58: 'dianne',
  60: 'dianne', 61: 'dianne', 65: 'dianne', 74: 'dianne', 80: 'dianne',
  1: 'tita', 100: 'tita', 4: 'tita', 10: 'tita', 13: 'tita', 16: 'tita', 19: 'tita', 21: 'tita', 24: 'tita', 56: 'tita', 57: 'tita', 59: 'tita', 62: 'tita', 71: 'tita', 72: 'tita', 75: 'tita',
  28: 'eli', 30: 'eli', 34: 'eli', 36: 'eli', 38: 'eli', 42: 'eli', 45: 'eli', 48: 'eli', 52: 'eli', 79: 'eli',
  7: 'papa', 64: 'papa', 66: 'papa', 67: 'papa', 68: 'papa', 69: 'papa', 77: 'papa', 9: 'joy', 15: 'joy', 22: 'joy', 46: 'mc', 54: 'sec' };
const base = (c) => (c.startsWith('dn') ? 'dianne' : c.startsWith('bb') ? 'tita' : c.startsWith('el') ? 'eli' : c.startsWith('pp') ? 'papa' : c === 'mcG' ? 'mc' : c === 'secA' ? 'sec' : c);
const talking = (c, f) => { const b = base(c); for (const id in SPK) if (SPK[id] === b && LT[+id] && f >= A(+id) && f <= Bn(+id)) return true; return false; };
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const sit = (c, p, ry, sh, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, mode: 'sit', seatH: sh, seed: o.seed ?? 1, ex: 'neutral', armL: 'lap', armR: 'lap', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05, !!o.lin); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, ex: o.ex ?? 'neutral', lean: o.lean, armL: w.moving ? o.armLw : (o.armL ?? 'relax'), armR: w.moving ? o.armRw : (o.armR ?? 'relax'), head: breath(f, o.seed ?? 1) }); };
  const prop = (p, on, part, side, off, o = {}) => add({ p, on, part, side, off, follow: true, ...o });
  const look = (o, from, to, lim = 32) => { o.head = headTo(from, o.ry, to, f, o.seed, lim); return o; };
  const done = () => {
    if (S.track) { const tr = S.track(f), sub = L.find((o) => o.c === tr.c);
      if (sub) { const cx = sub.x + tr.off[0], cz = sub.z + tr.off[2], vx = sub.x - cx, vz = sub.z - cz, l2 = vx * vx + vz * vz || 1, gone = new Set();
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (!o.c || o === sub || o.keep) continue; const u = ((o.x - cx) * vx + (o.z - cz) * vz) / l2, px = cx + u * vx - o.x, pz = cz + u * vz - o.z;
          if (u > -0.25 && u < 0.88 && Math.hypot(px, pz) < 0.34) { gone.add(o.c); L.splice(i, 1); } }
        for (let i = L.length - 1; i >= 0; i--) if (L[i].p && gone.has(L[i].on)) L.splice(i, 1); } }
    for (const o of L) if (o.c && !o.mute && talking(o.c, f)) o.talk = f;
    return L; };
  const is = (...k) => k.includes(id), pre = (p) => id.startsWith(p);
  const at_ = (x0) => (p, y = 0) => [x0 + p[0], y, p[1]];
  const tremble = (o, k = 1) => { o.head = [o.head[0] + 1.5 * k * Math.sin(f * 0.9), o.head[1] + 1.2 * k * Math.sin(f * 1.3), o.head[2]]; return o; };
  const work = (o, k = 1) => { const w = f * 0.2 + (o.seed || 0); o.armR = [0.95 + 0.15 * k * Math.sin(w), 0.1, 0.55 + 0.35 * k * Math.sin(w + 1.1)]; o.armL = [0.8 + 0.1 * k * Math.sin(w * 0.7 + 2), 0.12, 0.5 + 0.2 * Math.sin(w * 0.6)]; return o; };
  const stir = (o) => { const w = f * 0.16 + (o.seed || 0); o.armR = [0.9 + 0.12 * Math.sin(w), 0.12 + 0.1 * Math.cos(w), 0.6 + 0.12 * Math.sin(w * 2)]; o.armL = 'counter'; return o; };
  const eat = (o) => { const w = (f + (o.seed || 0) * 17) % 90; o.armR = w < 30 ? [0.55 + 0.5 * ss(w / 30), 0.1, 1.2 + 0.9 * ss(w / 30)] : w < 45 ? [0.62, 0.1, 2.15] : [1.05 - 0.5 * ss((w - 45) / 45), 0.1, 2.1 - 0.9 * ss((w - 45) / 45)]; o.armL = 'counter'; return o; };
  const write = (o) => { const w = f * 0.35 + (o.seed || 0); o.armR = [0.75 + 0.05 * Math.sin(w), 0.1 + 0.05 * Math.sin(w * 1.7), 0.9 + 0.08 * Math.sin(w)]; o.armL = 'counter'; return o; };
  const clapper = (o, i) => { if ((f + i * 13) % 50 < 25) o.armL = o.armR = 'clap'; o.ex = 'grin'; return o; };
  const gest = (o, a = 'open', b = 'relax', n = 80) => { o.armR = (f + (o.seed || 0) * 11) % n < n / 2 ? a : b; return o; };

  // ======================= PAPA'S KITCHEN =======================
  if (set === 'house') { const Hs = at_(X.house);
    if (is('c8')) { const d = stand('dnT', Hs([0.6, -0.95]), 0, { seed: 5, ex: 'neutral' }); stir(d); d.head = [0, 16, 0]; add({ p: 'kawali', at: [X.house + 0.55, 0.75, -0.42], s: 1.0 }); prop('sandok', 'dnT', 'hand', 1, [0, -0.04, 0.05], { rx: -0.6, s: 1.0 });
      const t = sit('bbT', Hs([-1.0, 0.1]), 60, 0.47, { seed: 4, ex: 'neutral', armL: 'lap', armR: 'phone' }); prop('phone', 'bbT', 'hand', 1, [0, 0, 0.03], { s: 1.0, read: 'bbT' }); t.head = [0, 12, 0]; return done(); }
    add({ p: 'putoB', at: [X.house + 0.55, 0.77, -0.32], s: 1.0 });
    const enter = is('h19') && f < at(19, 0.14);
    const d = enter ? walk('dnT', A(19) - 18, at(19, 0.12), [Hs([2.4, 0.78]), Hs([1.9, 0.86]), Hs(DH)], { seed: 5, ex: 'sad', stride: 0.55, ry: -30, armLw: 'hold' })
      : stand('dnT', Hs(DH), -30, { seed: 5, ex: 'sad', armL: 'hold', armR: 'relax' });
    prop('books', 'dnT', 'hand', -1, [0.02, -0.02, 0.06], { s: 1.0 });
    if (!d.moving) look(d, DH, TB, 30);
    const t = stand('bbT', Hs(TB), face(TB, DH) - 25, { seed: 4, ex: 'angry', armL: 'hips', armR: 'relax' }); look(t, TB, DH, 30);
    prop('sandok', 'bbT', 'hand', 1, [0, -0.04, 0.05], { rx: -0.3, s: 1.0 });
    const j = stand('joy', Hs(JD), face(JD, DH) - 20, { seed: 7, ex: 'grin', armL: 'cross', armR: 'cross' }); look(j, JD, TB, 30);
    if (is('a1', 'a1b', 'h100')) { t.ex = 'angry'; t.armR = (f % 70 < 35) ? 'point' : 'relax'; t.armL = 'hips'; d.ex = 'shock'; tremble(d, 0.4); if (is('h100')) tremble(t, 0.3); }
    if (is('a2')) { d.ex = 'cry'; tremble(d, 0.5); d.head[1] += 10; }
    if (is('h19', 'h19b')) { t.ex = 'angry'; gest(t, 'point', 'open', 70); d.ex = f > at(19, 0.3) ? 'shock' : 'sad'; }
    if (is('h20')) { d.ex = 'sad'; d.armR = 'open'; t.ex = 'angry'; }
    if (is('h21')) { t.ex = 'grin'; gest(t, 'point', 'hips', 90); d.ex = 'sad'; }
    if (is('h22')) { j.ex = 'grin'; j.armR = 'point'; j.armL = 'hips'; }
    if (is('h23')) { d.ex = 'cry'; d.armR = 'chest'; tremble(d, 0.6); }
    if (is('h24')) { t.ex = 'angry'; t.ry = face(TB, DH) - 150 * ss(win(f, A(24), at(24, 0.6))); t.armL = t.armR = 'cross'; d.ex = 'cry'; tremble(d, 0.5); }
    return done(); }

  // ======================= PAPA'S SALA =======================
  if (set === 'sala') { const Sa = at_(X.sala);
    if (pre('c6') || pre('c7')) { const p = is('c7', 'c7b') && f > at(7, 0.85) ? walk('ppS', at(7, 0.85), Bn(7) + 60, [Sa(PP), Sa([1.6, 0.6]), Sa([2.6, 1.9])], { seed: 2, ex: 'smile', stride: 0.7, armRw: 'carry' })
        : stand('ppS', Sa(PP), face(PP, DP6), { seed: 2, ex: 'smile', armL: 'relax', armR: 'carry' });
      prop('caseH', 'ppS', 'hand', 1, [0, -0.3, 0.02], { s: 0.9 });
      const d = stand('dnT', Sa(DP6), face(DP6, PP), { seed: 5, ex: 'smile', armL: 'relax', armR: 'relax' }); look(d, DP6, [p.x - X.sala, p.z], 40); if (!p.moving) look(p, PP, DP6, 30);
      if (is('c7')) { p.armL = f % 100 < 50 ? 'reach' : 'open'; p.ex = 'smile'; }
      if (is('c7b')) { d.ex = 'moved'; d.armL = 'chest'; }
      if (is('c6b')) d.ex = 'sad';
      return done(); }
    if (pre('c9') || pre('c10')) { const j = sit('joy', Sa(SO2), 0, 0.45, { seed: 7, ex: 'neutral', armL: 'lap', armR: 'phone' }); prop('phone', 'joy', 'hand', 1, [0, 0, 0.03], { s: 1.0, read: 'joy' });
      const d = stand('dnT', Sa(SD), face(SD, SO2), { seed: 5, ex: 'neutral', armL: 'relax', armR: 'relax' });
      const t = stand('bbT', Sa(TS), face(TS, SD), { seed: 4, ex: 'stern', armL: 'hold', armR: 'hold' }); prop('putoB2', 'bbT', 'hand', 1, [-0.12, 0.0, 0.12], { s: 0.9 });
      if (is('c9', 'c9b')) { j.ex = 'grin'; j.armL = f % 90 < 45 ? 'point' : 'lap'; j.head = [0, -6, 0]; look(d, SD, SO2, 40); prop('blouse', 'joy', 'hand', -1, [0, 0, 0.06], { s: 1.0 }); look(t, TS, SO2, 30); }
      if (is('c10', 'c10b')) { t.ex = 'stern'; look(t, TS, SD, 30); look(d, SD, TS, 40); d.armL = 'hold'; prop('blouse', 'dnT', 'hand', -1, [0, 0, 0.06], { s: 1.0 }); j.head = [0, 12, 0]; }
      if (is('c10b')) d.ex = 'sad';
      return done(); }
    if (pre('e')) { const t = sit('bbT', Sa(SO1), 0, 0.45, { seed: 4, ex: 'stern', armL: 'count', armR: 'count' }); t.head = [0, 14, 0];
      add({ p: 'putoB', at: [X.sala - 1.1, 0.45, -0.52], s: 1.0 });
      const j = sit('joy', Sa(SO2), 0, 0.45, { seed: 7, ex: 'neutral', armL: 'lap', armR: 'phone' }); prop('phone', 'joy', 'hand', 1, [0, 0, 0.03], { s: 1.0, read: 'joy' }); j.head = [0, 8, 0];
      const d = stand('dnT', Sa(SD), face(SD, SO1), { seed: 5, ex: 'neutral', armL: 'relax', armR: 'relax' }); look(d, SD, SO1, 40);
      if (is('e13', 'e13b')) { t.ex = 'stern'; if (f > at(13, 0.5)) { t.armR = 'point'; t.head = [0, 0, 0]; } }
      if (is('e14')) { d.ex = 'sad'; d.armR = 'chest'; look(t, SO1, SD, 30); t.armL = t.armR = 'lap'; }
      if (is('e15')) { j.ex = 'laugh'; j.armR = 'chest'; j.armL = 'lap'; look(j, SO2, SD, 30); }
      if (is('e16')) { t.ex = 'angry'; t.armR = 'point'; look(t, SO1, SD, 30); }
      return done(); }
    if (is('h25')) { const d = sit('dnT', Sa([-0.95, -1.42]), 0, 0.45, { seed: 5, ex: 'sad', armL: 'lap', armR: 'phone' }); prop('phone', 'dnT', 'hand', 1, [0, 0, 0.03], { s: 1.0, read: 'dnT' });
      d.head = [0, -4 + 6 * Math.sin(f * 0.03), 0]; if (f > at(25, 0.5)) { d.ex = 'cry'; tremble(d, 0.4); } return done(); }
    if (is('h26')) { const d = sit('dnT', Sa([-0.75, -1.42]), 0, 0.45, { seed: 5, ex: 'sad', armL: 'reach', armR: 'reach' }); d.head = [0, 24, 0];
      add({ p: 'duffel', at: [X.sala - 1.0, 0.56, -0.5], ry: 90, s: 1.0 }); if (f < at(26, 0.3)) prop('frameMa2', 'dnT', 'hand', 1, [-0.05, 0.0, 0.08], { rx: -1.2, s: 1.1 }); else { work(d, 0.4); if (f > at(26, 0.42)) { d.ex = 'cry'; tremble(d, 0.4); } } return done(); }
    // the ending: the house redeemed
    if (pre('o')) { const p = sit('ppO', Sa([-0.95, -1.42]), 0, 0.45, { seed: 2, ex: 'smile', armL: 'lap', armR: 'lap' });
      if (is('o73', 'o73b')) { const DQ = [-0.2, 0.2]; const d = stand('dnC', Sa(DQ), -30, { seed: 5, ex: 'smile', armL: 'hold', armR: 'hold' }); prop('dipl', 'dnC', 'hand', 1, [-0.06, 0.02, 0.08], { rz: 0.2, s: 1.2 });
        look(p, [-0.95, -1.42], DQ, 30); look(d, DQ, [-0.95, -1.42], 40); return done(); }
      const d = stand('dnC', Sa(SD), face(SD, TS), { seed: 5, ex: 'smile', armL: 'relax', armR: 'relax' });
      const t = stand('bbP', Sa(TS), face(TS, SD), { seed: 4, ex: 'sad', armL: 'relax', armR: 'relax' }); look(d, SD, TS, 30); look(t, TS, SD, 30); look(p, [-0.95, -1.42], [0.3, 0.0], 30);
      if (is('o74')) { gest(d, 'open', 'relax', 90); t.ex = 'shock'; }
      if (is('o75')) { t.ex = f < at(75, 0.45) ? 'cry' : 'grin'; t.armL = t.armR = 'chest'; d.ex = 'moved'; }
      return done(); }
    return done(); }

  // ======================= THE KANTO =======================
  if (set === 'kanto') { const Ka = at_(X.kanto);
    if (is('c8b')) { add({ p: 'putoB', at: [X.kanto + 1.0, 0.44, -2.45], s: 1.0 }); const d = stand('dnT', Ka([1.0, -2.95]), 0, { seed: 5, ex: 'smile', armL: 'relax', armR: 'offer' });
      stand('kkM1', Ka([0.2, -1.95]), face([0.2, -1.95], [1.0, -2.6]), { seed: 8, ex: 'smile', armL: 'relax', armR: 'reach' }); look(d, [1.0, -2.95], [0.2, -1.95], 40); return done(); }
    if (is('g18')) { walk('dnT', A(18) - 6, Bn(18) + 6, [Ka([-3.5, 0.9]), Ka([4.0, 0.9])], { seed: 5, ex: 'shock', stride: 0.9, run: true, armLw: 'hold', lin: true }); prop('books', 'dnT', 'hand', -1, [0.02, -0.02, 0.06], { s: 1.0 }); return done(); }
    if (is('h26b')) { walk('dnT', at(26, 0.55), Bn(26) + 20, [Ka([3.6, 0.9]), Ka([-1.5, 0.9])], { seed: 5, ex: 'cry', stride: 0.62, armRw: 'carry', lin: true }); prop('duffel', 'dnT', 'hand', 1, [0, -0.12, 0.02], { s: 0.9 }); return done(); }
    // studying under the lamp
    const d = sit('dnT', Ka(KB), 0, 0.42, { seed: 5, ex: 'neutral', armL: 'read', armR: 'read' }); prop('bookA', 'dnT', 'hand', 1, [-0.06, 0.03, 0.08], { rx: -1.05, s: 1.0 }); d.head = [0, 20, 0];
    if (is('d12')) { d.ex = 'grin'; d.head = [0, 4, 0]; }
    return done(); }

  // ======================= THE EXAM =======================
  if (set === 'cls') { const Cl = at_(X.cls); const EXS = ['exam2', 'exam3', 'exam4', 'exam5'];
    [[-2.1, 0.1], [0.7, 0.1], [2.1, 0.1], [-2.1, 1.15], [-0.7, 1.15], [0.7, 1.15], [2.1, 1.15]].forEach((p, i) => { const k = ['hrStud1', 'hrStud2', 'kkCl2', 'kkCl3', 'hrStud3', 'kkCr1', 'kkCr2'][i];
      const o = sit(k, Cl(p), 180, 0.38, { seed: 30 + i, ex: 'neutral' }); write(o); o.head = [4 * Math.sin(f * 0.02 + i), 22, 0]; if (i < 4) add({ p: EXS[i], at: [X.cls + p[0] + 0.12, 0.66, p[1] - 0.3], ry: 180, s: 1.0 }); });
    const d = sit('dnT', Cl(CD), 180, 0.38, { seed: 5, ex: 'neutral' }); write(d); d.head = [0, 24, 0]; add({ p: 'exam', at: [X.cls + CD[0] + 0.12, 0.66, CD[1] - 0.3], ry: 180, s: 1.0 });
    const p = stand('procT', Cl(CP), face(CP, [0, 0.8]), { seed: 9, ex: 'neutral', armL: 'cross', armR: 'cross' }); look(p, CP, [0, 0.8], 30);
    if (is('f17b') && f > at(17, 0.75)) { d.ex = 'shock'; d.head = [0, -6, 0]; d.armL = d.armR = 'lap'; }
    return done(); }

  // ======================= TAPSI NI ELI =======================
  if (set === 'karin') { const Kr = at_(X.karin);
    if (is('i27')) { walk('dnS', A(27) - 20, Bn(27) - 10, [Kr([-3.2, 3.6]), Kr([-1.0, 3.0]), Kr([0.0, 2.2])], { seed: 5, ex: 'sad', stride: 0.62, armRw: 'carry', ry: 180 }); prop('duffel', 'dnS', 'hand', 1, [0, -0.12, 0.02], { s: 0.9 });
      const e = stand('elA', Kr(KE), 0, { seed: 2, ex: 'neutral' }); stir(e); e.head = [0, 14, 0]; return done(); }
    if (is('i27b', 'i28', 'i29', 'i30', 'i31')) {
      const arr = is('i27b'); const d = arr ? walk('dnS', at(27, 0.6), A(28) - 6, [Kr([0.0, 2.2]), Kr(KD)], { seed: 5, ex: 'sad', stride: 0.55, armRw: 'carry', ry: 180 }) : stand('dnS', Kr(KD), 180, { seed: 5, ex: 'sad', armL: 'carry', armR: 'relax' });
      if (arr) prop('duffel', 'dnS', 'hand', 1, [0, -0.12, 0.02], { s: 0.9 }); else prop('duffel', 'dnS', 'hand', -1, [0, -0.12, 0.02], { s: 0.9 });
      const e = stand('elA', Kr(KE), 0, { seed: 2, ex: 'smile', armL: 'counter', armR: 'counter' });
      if (!d.moving) look(d, KD, KE, 30); look(e, KE, KD, 30);
      if (!arr) add({ p: 'sopasC', at: [X.karin + 0.05, 0.96, -1.2], s: 1.0 });
      if (is('i28')) e.armR = f % 90 < 45 ? 'offer' : 'counter';
      if (is('i29')) { d.ex = 'sad'; d.armR = 'chest'; }
      if (is('i30')) { e.armR = f % 100 < 50 ? 'open' : 'point'; e.ex = 'smile'; }
      if (is('i31')) { d.ex = 'grin'; d.armR = 'chest'; }
      return done(); }
    if (is('i32')) { const e = stand('elA', Kr(KE), 0, { seed: 2, ex: 'smile' }); stir(e); e.head = [0, 14, 0];
      const c1 = sit('kkCr3', Kr([-1.55, 0.2]), 0, 0.45, { seed: 21, ex: 'smile' }); eat(c1); const c2 = sit('kkM2', Kr([-0.85, 0.2]), 0, 0.45, { seed: 22, ex: 'smile' }); eat(c2);
      const c3 = sit('luGuest1', Kr([1.6, 0.2]), 0, 0.45, { seed: 23, ex: 'neutral' }); eat(c3);
      for (const x of [-1.55, -0.85, 1.6]) add({ p: 'plate', at: [X.karin + x, 0.76, 0.45], s: 1.0 });
      walk('dnSA', A(32) - 14, Bn(32) - 20, [Kr([1.8, -0.85]), Kr([0.1, -0.7]), Kr([0.0, 1.0]), Kr([-1.2, 1.35])], { seed: 5, ex: 'smile', stride: 0.6, armLw: 'carry', armRw: 'hold', ry: 180 });
      prop('plates', 'dnSA', 'hand', 1, [-0.06, 0.0, 0.12], { s: 0.8 }); return done(); }
    if (pre('i3')) { // the night she fell asleep (33) and Eli's offer (34-38)
      add({ p: 'plates', at: [X.karin + 1.25, 0.76, 0.5], s: 1.0 }); add({ p: 'bookA', at: [X.karin + 1.0, 0.86, 0.5], ry: 10, s: 1.0 });
      const d = sit('dnSA', Kr(RB), 0, 0.45, { seed: 5, ex: 'sleep', armL: 'counter', armR: 'counter' }); d.head = [0, 34, 8]; d.lean = 0.2;
      if (is('i33')) return done();
      const e = stand('elA', Kr(EA), face(EA, RB), { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' }); look(e, EA, RB, 30); d.lean = 0; d.ex = 'neutral'; d.armL = d.armR = 'lap'; look(d, RB, EA, 40);
      if (is('i34')) { const sl = f < at(34, 0.25); d.ex = sl ? 'sleep' : 'shock'; if (sl) { d.head = [0, 34, 8]; d.lean = 0.2; d.armL = d.armR = 'counter'; } e.armR = sl ? 'reach' : 'open'; }
      if (is('i35')) { d.ex = 'cry'; d.armL = d.armR = 'open'; tremble(d, 0.5); }
      if (is('i36')) { e.ex = 'grin'; gest(e, 'open', 'chest', 90); d.ex = 'shock'; }
      if (is('i37')) { d.ex = 'cry'; d.armR = 'chest'; }
      if (is('i38')) { e.ex = 'grin'; e.armR = 'point'; d.ex = 'moved'; }
      return done(); }
    if (is('j39')) { const d = sit('dnS', Kr(LB), 0, 0.45, { seed: 5, ex: 'neutral', armL: 'read', armR: 'read' }); prop('bookA2', 'dnS', 'hand', 1, [-0.06, 0.03, 0.08], { rx: -1.05, s: 1.0 }); d.head = [0, 18, 0];
      const e = stand('elA', Kr(KE), 0, { seed: 2, ex: 'smile' }); stir(e); e.head = [0, 12, 0]; return done(); }
    if (is('j39b')) { const e = stand('elA', Kr(KE), 0, { seed: 2, ex: 'grin', armL: 'counter', armR: 'offer' }); look(e, KE, [-0.3, -0.5], 30);
      e.armR = 'count'; e.armL = 'count'; e.head = [0, 14, 0]; prop('money', 'elA', 'hand', 1, [0, 0, 0.05], { s: 1.0 }); return done(); }
    if (pre('j40')) { const gone = is('j40b'); const d = stand('dnS', Kr([0.9, 2.55]), gone ? 60 : -30, { seed: 5, ex: gone ? 'shock' : 'smile', armL: 'relax', armR: gone ? 'chest' : 'relax' }); if (gone) tremble(d, 0.3); return done(); }
    if (is('j41', 'j42')) { const d = stand('dnS', Kr(D2), face(D2, E2), { seed: 5, ex: 'angry', armL: 'relax', armR: 'relax' }); const e = stand('elA', Kr(E2), face(E2, D2), { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' }); look(d, D2, E2, 30); look(e, E2, D2, 30);
      if (is('j41')) { d.ex = 'cry'; d.armR = f % 80 < 40 ? 'open' : 'point'; tremble(d, 0.3); }
      if (is('j42')) { e.ex = 'grin'; e.armL = 'hips'; e.armR = f % 90 < 45 ? 'open' : 'chest'; d.ex = 'moved'; }
      return done(); }
    if (pre('j43')) { const e = stand('elA', Kr(EW), 0, { seed: 2, ex: 'smile' }); work(e, 0.6); e.head = [0, 22, 0];
      const d = stand('dnS', Kr(DW), face(DW, EW), { seed: 5, ex: 'moved', armL: 'cross', armR: 'cross' }); look(d, DW, EW, 30); return done(); }
    if (pre('j44') || is('j45')) { const d = stand('dnS', Kr(D3), 50, { seed: 5, ex: 'shy', armL: 'chest', armR: 'relax' }); const e = stand('elC', Kr(E3), -50, { seed: 2, ex: 'smile', armL: 'relax', armR: 'relax' }); look(d, D3, E3, 30); look(e, E3, D3, 30);
      if (is('j45')) { e.ex = 'moved'; e.armR = 'reach'; d.ex = 'moved'; d.armL = d.armR = 'chest'; }
      return done(); }
    return done(); }

  // ======================= GRADUATION =======================
  if (set === 'hall') { const Hh = at_(X.hall);
    const clapNow = is('k48', 'k48b') || (is('k46') && f > at(46, 0.7));
    [['gM3', [-3.5, -2.6]], ['gF3', [-2.5, -2.6]], ['liaGrad', [1.5, -2.6]], ['rinaGrad', [2.5, -2.6]]].forEach(([k, p], i) => { const o = sit(k, Hh(p), 180, 0.46, { seed: 40 + i, ex: 'smile' }); o.head = [3 * Math.sin(f * 0.02 + i), 6, 0]; if (clapNow) clapper(o, i); });
    [['kkCr1', [-3.5, -0.4]], ['kkM1', [-2.5, -0.4]], ['kkCr2', [1.5, -0.4]], ['kkM2', [3.5, -0.4]], ['luGuest2', [-1.5, 0.7]], ['kkCr4', [2.5, 0.7]]].forEach(([k, p], i) => {
      const o = sit(k, Hh(p), 180, 0.46, { seed: 50 + i, ex: 'smile' }); o.head = [3 * Math.sin(f * 0.02 + i), 4, 0]; if (clapNow) clapper(o, i + 4); });
    const mc = stand('mcG', Hh(MCP, DK), 0, { seed: 9, ex: 'grin', armL: 'counter', armR: 'counter' }); if (is('k46')) gest(mc, 'open', 'counter', 90);
    const d = is('k46') ? walk('dnG', at(46, 0.2), at(46, 0.9), [Hh([-1.6, -6.5], DK), Hh(DG, DK)], { seed: 5, ex: 'grin', stride: 0.55, ry: 0 }) : stand('dnG', Hh(DG, DK), 0, { seed: 5, ex: 'grin', armL: 'hold', armR: 'relax' });
    if (!is('k46') || f > at(46, 0.9)) { d.armL = d.armR = 'hold'; prop('dipl', 'dnG', 'hand', 1, [-0.04, 0.02, 0.08], { rz: 0.2, s: 1.2 }); }
    if (is('k47')) { d.ex = 'sad'; d.head = [10 * Math.sin(f * 0.02), 2, 0]; }
    if (is('k48b')) { d.ex = 'laugh'; d.armR = 'chest'; look(d, DG, EC, 30); }
    if (is('k49')) d.ex = 'moved';
    // Eli on a back-row chair with the cardboard sign
    if (is('k48', 'k48b') || (is('k47') && f > at(47, 0.55))) { const e = stand('elC', Hh(EC, 0.46), 180, { seed: 2, ex: 'laugh', armL: 'hold', armR: 'hold', keep: true });
      if (is('k48') && f > A(48)) e.armR = (f % 40 < 20) ? 'wave' : 'hold'; add({ p: 'karton', at: [X.hall + EC[0], 0.46 + 0.94, EC[1] - 0.28], ry: 180, s: 1.0 }); e.head = [0, -6, 0]; }
    return done(); }

  // ======================= THE WEDDING =======================
  if (set === 'church') { const Ch = at_(X.church);
    const g = stand('elW', Ch(GR), -90, { seed: 2, ex: 'grin' }); const b = stand('dnW', Ch(BR), 90, { seed: 5, ex: 'grin', armL: 'hold', armR: 'hold' });
    prop('bqH', 'dnW', 'hand', 1, [0.0, -0.06, 0.08], { s: 0.8 }); g.armR = f % 140 < 70 ? 'offer' : 'relax'; look(g, GR, BR, 30); look(b, BR, GR, 30);
    stand('pari', Ch(PR_, 0.3), 0, { seed: 9, ex: 'smile', armL: 'hold', armR: f % 120 < 60 ? 'open' : 'relax' });
    const G_ = ['kkCr3', 'kkM1', 'luGuest1', 'kkCr1', 'kkM2', 'luGuest2'];
    [[-1.7, -3.2], [-2.6, -3.2], [1.7, -3.2], [2.6, -3.2], [-1.7, -2.2], [1.7, -2.2]].forEach((p, i) => { const o = sit(G_[i], Ch(p), 180, 0.45, { seed: 40 + i, ex: 'smile' }); o.head = [0, 6, 0]; });
    return done(); }

  // ======================= THE OFFICE =======================
  if (set === 'office') { const Of = at_(X.office);
    const s1 = sit('kkCr3', Of([-1.8, -1.45]), 0, 0.47, { seed: 31, ex: 'neutral' }); write(s1); s1.head = [0, 18, 0]; const s2 = sit('kkM2', Of([1.8, -1.45]), 0, 0.47, { seed: 32, ex: 'neutral' }); write(s2); s2.head = [0, 18, 0];
    if (!is('b5', 'l51', 'l50b')) add({ p: 'laptop', at: [X.office + 0.55, 0.76, -0.1], ry: 200, s: 1.0 });
    const standing = is('m58', 'm59', 'm60', 'm61', 'm62');
    const d = standing ? stand('dnB', Of(OS), 0, { seed: 5, ex: 'stern', armL: 'relax', armR: 'relax' }) : sit('dnB', Of(OD), 0, 0.47, { seed: 5, ex: 'neutral', armL: 'counter', armR: 'counter' });
    if (pre('l5')) { if (is('l50', 'l50b')) { write(d); d.head = [0, 14, 0]; d.ex = 'smile'; }
      if (is('l51')) { d.ex = 'sad'; d.armL = d.armR = 'read'; prop('frameMa2', 'dnB', 'hand', 1, [-0.05, 0.0, 0.08], { rx: -1.35, s: 1.2 }); d.head = [0, 20, 0]; }
      if (is('l52', 'l53')) { const e = stand('elC', Of(OE), face(OE, OD), { seed: 2, ex: 'smile', armL: 'relax', armR: 'reach' }); look(e, OE, OD, 30); look(d, OD, OE, 40); d.armL = d.armR = 'lap';
        if (is('l53')) { d.ex = 'sad'; e.armR = 'relax'; e.ex = 'sad'; } }
      return done(); }
    if (is('m54')) { const sc = stand('secA', Of(OSC), face(OSC, OD), { seed: 8, ex: 'smile', armL: 'hold', armR: 'relax' }); prop('clipH', 'secA', 'hand', -1, [0.02, 0.04, 0.06], { rx: -0.9, s: 1.0 }); gest(sc, 'point', 'relax', 90); look(d, OD, OSC, 40); return done(); }
    const walkIn = (a, b) => walk('bbP', a, b, [Of(ODR), Of([-1.0, 1.3]), Of(OT)], { seed: 4, ex: 'sad', stride: 0.5, ry: face(OT, OD), armLw: 'hold' });
    const t = is('m55') ? walkIn(A(55) - 4, at(55, 0.8)) : is('b3') ? walkIn(A(3) - 20, at(3, 0.45)) : stand('bbP', Of(OT), face(OT, standing ? OS : OD), { seed: 4, ex: 'sad', armL: 'hold', armR: 'relax' });
    prop('bankEnv', 'bbP', 'hand', -1, [0.02, -0.02, 0.06], { rx: -0.3, s: 1.0 }); if (!t.moving) look(t, OT, standing ? OS : OD, 30); look(d, standing ? OS : OD, [t.x - X.office, t.z], 40);
    if (is('b3', 'b3b', 'm55')) { d.ex = 'shock'; d.armL = d.armR = 'lap'; }
    if (is('b4', 'm59')) { t.ex = 'cry'; t.armR = f % 80 < 40 ? 'open' : 'chest'; tremble(t, 0.4); d.ex = 'stern'; }
    if (is('b5')) { d.ex = 'stern'; d.armL = d.armR = 'lap'; }
    if (is('m56')) { t.ex = 'sad'; t.armR = 'chest'; tremble(t, 0.3); d.ex = 'shock'; d.armL = d.armR = 'lap'; }
    if (is('m57', 'm57b')) { t.ex = 'cry'; t.armR = f % 90 < 45 ? 'open' : 'chest'; tremble(t, 0.5); d.ex = 'stern'; d.armL = d.armR = 'lap'; }
    if (is('m58')) { d.ex = 'stern'; d.armL = d.armR = 'cross'; t.ex = 'shock'; }
    if (is('m60', 'm61')) { d.ex = 'stern'; d.armR = is('m60') ? 'chest' : 'open'; t.ex = 'sad'; }
    if (is('m62')) { t.ex = 'sad'; t.head[1] += 14; d.ex = 'shock'; }
    return done(); }

  // ======================= THE HOSPITAL =======================
  if (set === 'hosp') { const Ho = at_(X.hosp);
    const p = sit('ppH', Ho(HB), 90, 0.62, { seed: 2, ex: 'sad', armL: 'lap', armR: 'lap' });
    const beside = !is('n63', 'n64');
    const d = is('n63') ? walk('dnB', A(63) - 22, at(63, 0.7), [Ho([1.75, 1.6]), Ho([1.4, 0.8]), Ho(HS)], { seed: 5, ex: 'sad', stride: 0.5, ry: face(HS, HB) })
      : beside ? sit('dnB', Ho(HD), 90, 0.62, { seed: 5, ex: 'sad', armL: 'lap', armR: 'lap' }) : stand('dnB', Ho(HS), face(HS, HB), { seed: 5, ex: 'sad', armL: 'chest', armR: 'relax' });
    if (!d.moving) look(d, beside ? HD : HS, HB, 45); look(p, HB, beside ? HD : HS, 45);
    const e = stand('elC', Ho(HE), face(HE, HB), { seed: 8, ex: 'sad', armL: 'relax', armR: 'relax' }); look(e, HE, HB, 30);
    const t = stand('bbP', Ho(HT), face(HT, HB), { seed: 4, ex: 'sad', armL: 'chest', armR: 'relax' }); t.head[1] += 16;
    if (is('n64')) { p.ex = 'cry'; p.armR = 'reach'; tremble(p, 0.4); }
    if (is('n65')) { d.ex = 'cry'; tremble(d, 0.5); }
    if (is('n66')) { p.ex = 'shock'; tremble(p, 0.4); }
    if (is('n67')) { p.ex = 'cry'; p.armR = 'offer'; prop('band', 'ppH', 'hand', 1, [0, -0.02, 0.06], { s: 1.2 }); d.ex = 'shock'; }
    if (is('n68', 'n68b')) { p.ex = 'cry'; p.armR = 'reach'; tremble(p, 0.6); d.ex = 'cry'; d.armL = 'chest'; tremble(d, 0.4); prop('band', 'dnB', 'hand', -1, [0, -0.02, 0.06], { s: 1.2 }); }
    if (is('n69')) { p.ex = 'cry'; p.armR = 'chest'; d.ex = 'cry'; look(p, HB, HT, 45); }
    if (pre('n7')) { t.ex = 'cry'; tremble(t, 0.5); t.head[1] = 4; look(d, HD, HT, 60); look(p, HB, HT, 45); d.ex = 'shock';
      if (is('n71', 'n72')) { t.armR = f % 100 < 50 ? 'chest' : 'open'; t.armL = 'chest'; } }
    return done(); }

  // ======================= SUNDAY LUNCH =======================
  if (set === 'lorna') { const Lo = at_(X.lorna);
    const d = sit('dnC', Lo(LD), 0, 0.45, { seed: 5, ex: 'smile' }); const p = sit('ppO', Lo(LP), 0, 0.45, { seed: 2, ex: 'grin' }); const t = sit('bbK', Lo(LT_), 0, 0.45, { seed: 4, ex: 'smile' });
    eat(d); eat(t); p.armL = p.armR = 'counter';
    for (const x of [-0.6, 0.2, 1.0]) add({ p: 'plate', at: [X.lorna + x, 0.76, -0.82], s: 1.0 }); add({ p: 'putoB', at: [X.lorna + 0.6, 0.77, -0.5], s: 0.85 }); add({ p: 'frameMa', at: [X.lorna - 0.2, 0.76, -0.62], ry: 0, s: 1.0 });
    const e = is('p76') && f < at(76, 0.5) ? walk('elC', A(76) - 24, at(76, 0.45), [Lo([2.6, 0.8]), Lo(LE)], { seed: 8, ex: 'grin', stride: 0.55, ry: face(LE, LD), armLw: 'hold', armRw: 'hold' })
      : stand('elC', Lo(LE), face(LE, LD), { seed: 8, ex: 'grin', armL: 'relax', armR: 'relax' });
    if (!e.moving) look(e, LE, LD, 40); look(d, LD, LE, 40); look(t, LT_, LD, 30); look(p, LP, [0.2, 1.0], 20);
    if (is('p77')) { p.ex = 'laugh'; p.armR = f % 80 < 40 ? 'point' : 'open'; look(d, LD, LP, 40); d.ex = 'moved'; d.armR = 'lap'; }
    if (is('p79')) { e.ex = 'grin'; gest(e, 'open', 'point', 90); }
    if (is('p80', 'p80b')) { d.ex = 'laugh'; d.armR = 'chest'; t.ex = 'laugh'; p.ex = 'laugh'; }
    return done(); }
  return done(); };
