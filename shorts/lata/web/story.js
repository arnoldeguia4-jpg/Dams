// "Ang Sukli ni Rico": shots, cameras, 3D actors, props. Line frames come from timing.js (assemble.py), 30 fps.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const IN = (f, id) => f >= A(id) && f <= Bn(id);
// on-screen talkers (the narrator is a voice-over: nobody lip-flaps to it)
const SPK = {};
[4, 7, 11, 14, 20, 24, 39].forEach((i) => (SPK[i] = 'R'));
[10, 12, 15, 29, 37].forEach((i) => (SPK[i] = 'J'));
[5, 31].forEach((i) => (SPK[i] = 'L'));
[18, 34].forEach((i) => (SPK[i] = 'B'));
[19, 27].forEach((i) => (SPK[i] = 'D'));
const GRP = { rico: 'R', ricoHome: 'R', junjun: 'J', junjunS: 'J', lola: 'L', bebang: 'B', dado: 'D' };
const talking = (c, f) => { const g = GRP[c]; for (const k in SPK) if (SPK[k] === g && LT[k] && f >= LT[k][0] && f <= LT[k][1]) return f; return false; };
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const wrap = (a) => ((a + 540) % 360) - 180;
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];
const headTo = (pos, ry, to, f, s, lim = 32) => { const b = breath(f, s); return [clamp(wrap(face(pos, to) - ry), -lim, lim) + b[0], b[1], b[2]]; };
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = (o.abs ? yaw : faceYaw(c, f, sh) * (1 - (o.pull ?? 0.1)) + yaw * 0.4) / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
// close-up on a hand (wallet, bill): camera at a fixed world offset from the hand
const TKH = (id, a, set, light, c, side, off, o = {}) => SHOTS_.push({ id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 30)], track: { c, part: 'hand', side, lo: [0, 0, 0], off, fov: o.fov || 30 }, ...o });
// where an actor's face points (body ry + head yaw), averaged over ±8 frames so the camera never jerks
const faceYaw = (c, f, sh) => { let sx = 0, sz = 0;
  for (let k = -8; k <= 8; k += 2) { const g = clamp(f + k, sh.a, sh.b), a = actorsAt(g).find((x) => x.c === c); if (!a) continue; const y = ((a.ry || 0) + ((a.head && a.head[0]) || 0)) / D; sx += Math.sin(y); sz += Math.cos(y); }
  return Math.atan2(sx, sz) * D; };
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), mode: f > fa && f < fb ? 'walk' : 'stand', phase: s / strideM, moving: f > fa && f < fb };
};
// linear (no ease) version for vehicles that cruise through the frame
const lin = (f, fa, fb, a, b) => { const t = clamp((f - fa) / (fb - fa)); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), t > 0 && t < 1]; };
const ST = X.street, RM = X.room, CL = X.cls;
const P = (p) => [ST + p[0], p[1], p[2]];

// ===== scene starts =====
const S2 = A(9) - 12, S3 = A(17) - 12, S4 = A(23) - 12, S5 = A(32) - 12, S6 = A(33) - 12;
const SCN = [0, S2, S3, S4, S5, S6];
const scene = (f) => { let s = 1; for (let i = 1; i < SCN.length; i++) if (f >= SCN[i]) s = i + 1; return s; };
const K3 = A(3) - 10, K6 = A(6) - 10, K8 = A(8) - 10, K8b = at(8, 0.33), K8c = at(8, 0.7), K16 = A(16) - 12, K21 = A(21) - 10, K36 = A(36) - 12, K38 = A(38) - 12, K40 = A(40) - 10;

// ----- positions (street-local x, y, z; sidewalk top y 0.15) -----
const LOLA0 = [-1.65, 0.15, -2.1], RICO_L = [-0.95, 0.15, -1.9];
const CAT = [4.05, 0.15, -2.5], RICO_C = [3.55, 0.15, -1.95];
const JJ = [-7.4, 0.15, -2.35], RICO_J = [-6.8, 0.15, -1.75];
const BEB = [-4.6, 0.15, -2.75], RICO_B = [-5.55, 0.15, -2.0], LOLA_B = [-6.1, 0.15, -2.6], DADO = [-2.1, 0.15, -1.6];
const BENCH = [4.2, 0.15, -3.05];

// ===== 1 — morning: Lola Pacing, Pilay, the broken bench (dawn) =====
SH('a_wide', 0, 'street', 'dawn', [C(0, [ST + 4.0, 2.2, 4.4], [ST - 7.0, 0.9, 0.6], 44), C(at(1, 0.8), [ST + 2.6, 1.6, 3.6], [ST + 0.0, 0.9, 0.8], 40)], { fx: { warm: 0.25 } });
TKS('a_rico2', A(2) - 6, 'street', 'dawn', 'rico', 25, 1.25, 1.05, { fx: { warm: 0.22 } });
SH('a_lola3', K3, 'street', 'dawn', [C(K3, [ST - 3.6, 1.45, 1.8], [ST - 1.5, 1.0, -2.0], 42), C(at(3, 0.6), [ST - 3.0, 1.35, 0.9], [ST - 1.6, 1.05, -2.1], 36)], { fx: { warm: 0.22 } });
TKS('a_lola3b', at(3, 0.6), 'street', 'dawn', 'lola', 10, 1.15, 1.0, { fx: { warm: 0.22 }, dy: -0.06 });
TKS('a_rico4', A(4) - 4, 'street', 'dawn', 'rico', -75, 1.05, 0.95, { abs: 1, fx: { warm: 0.22 } });
SH('a_cross', A(5) - 4, 'street', 'dawn', [C(A(5) - 4, [ST - 3.4, 1.45, 1.0], [ST - 1.3, 1.0, -1.6], 40), C(Bn(5) + 10, [ST - 3.6, 1.45, 4.6], [ST - 1.2, 0.95, 2.6], 42)], { fx: { warm: 0.22 } });
SH('a_cat', K6, 'street', 'dawn', [C(K6, [ST + 4.9, 0.8, -0.4], [ST + 4.1, 0.45, -2.5], 34), C(A(7) - 10, [ST + 4.7, 0.7, -0.8], [ST + 4.1, 0.45, -2.5], 32)], { fx: { warm: 0.22 } });
TKS('a_rico7', A(7) - 6, 'street', 'dawn', 'rico', 100, 1.15, 1.0, { abs: 1, fx: { warm: 0.22 } });
SH('a_bench', K8, 'street', 'dawn', [C(K8, [ST + 4.6, 1.5, 2.4], [ST + 4.5, 1.0, -2.9], 40), C(K8b, [ST + 4.5, 1.35, 1.0], [ST + 4.4, 0.9, -2.9], 38)], { fx: { warm: 0.2 } });
SH('a_hammer', K8b, 'street', 'dawn', [C(K8b, [ST + 7.0, 1.45, -3.3], [ST + 4.2, 0.9, -2.75], 40), C(K8c, [ST + 6.7, 1.35, -3.35], [ST + 4.2, 0.9, -2.8], 38)], { fx: { warm: 0.2 }, kicks: [[at(8, 0.4), 0.006], [at(8, 0.5), 0.006], [at(8, 0.6), 0.006]] });
SH('a_fixed', K8c, 'street', 'dawn', [C(K8c, [ST + 4.3, 1.4, 1.2], [ST + 4.3, 0.95, -2.9], 40), C(S2, [ST + 4.3, 1.55, 2.0], [ST + 4.3, 0.95, -2.9], 42)], { fx: { warm: 0.22 } });
// ===== 2 — night: Junjun's sampaguita, Rico's dinner =====
SH('b_wide', S2, 'street', 'street', [C(S2, [ST - 2.4, 1.7, 3.6], [ST - 6.8, 0.8, -1.2], 42), C(A(10) - 6, [ST - 4.6, 1.4, 1.6], [ST - 7.1, 0.75, -2.0], 38)], { lampK: 1.3 });
TKS('b_jj10', A(10) - 4, 'street', 'street', 'junjun', 75, 1.1, 0.95, { abs: 1, dy: -0.06, lampK: 1.3 });
TKS('b_rico11', A(11) - 4, 'street', 'street', 'rico', -100, 1.2, 1.05, { abs: 1, lampK: 1.3 });
TKS('b_jj12', A(12) - 4, 'street', 'street', 'junjun', 75, 1.05, 0.9, { abs: 1, dy: -0.06, lampK: 1.3 });
TKS('b_wallet', A(13) - 6, 'street', 'street', 'rico', -95, 1.4, 1.25, { abs: 1, dy: -0.35, lampK: 1.4 });
SH('b_give', A(14) - 4, 'street', 'street', [C(A(14) - 4, [ST - 8.6, 1.6, 0.6], [ST - 7.1, 0.9, -2.05], 40), C(A(15) - 6, [ST - 8.5, 1.5, 0.3], [ST - 7.1, 0.9, -2.05], 38)], { lampK: 1.3 });
TKS('b_jj15', A(15) - 4, 'street', 'street', 'junjun', 85, 1.15, 1.35, { abs: 1, dy: -0.06, lampK: 1.3 });
SH('b_room', K16, 'room', 'night', [C(K16, [RM + 0.45, 1.35, 1.35], [RM + 0.35, 0.95, -0.75], 38), C(at(16, 0.45), [RM + 0.35, 1.4, 0.95], [RM + 0.35, 1.0, -0.75], 36), C(at(16, 0.62), [RM + 0.95, 1.5, 1.35], [RM - 0.4, 1.35, -1.2], 44), C(S3, [RM + 0.8, 1.55, 1.0], [RM - 0.45, 1.4, -1.25], 42)], { fx: { warm: 0.3 } });
// ===== 3 — noon: the neighbours laugh =====
SH('c_wide', S3, 'street', 'lab', [C(S3, [ST - 3.4, 1.8, 3.6], [ST - 6.5, 1.0, -2.2], 44), C(A(18) - 4, [ST - 3.6, 1.6, 1.6], [ST - 5.2, 1.0, -2.3], 40)]);
TKS('c_beb18', A(18) - 4, 'street', 'lab', 'bebang', 10, 1.2, 1.05, { abs: 1, dy: -0.06 });
SH('c_two18', at(18, 0.55), 'street', 'lab', [C(at(18, 0.55), [ST - 3.9, 1.5, 0.7], [ST - 5.1, 1.05, -2.4], 44), C(A(19) - 4, [ST - 4.0, 1.45, 0.3], [ST - 5.1, 1.05, -2.4], 40)]);
TKS('c_dado19', A(19) - 4, 'street', 'lab', 'dado', -60, 1.25, 1.05, { abs: 1, dy: -0.06 });
SH('c_laugh', at(19, 0.6), 'street', 'lab', [C(at(19, 0.6), [ST - 3.3, 1.6, 2.0], [ST - 4.1, 1.0, -2.1], 44), C(A(20) - 4, [ST - 3.5, 1.5, 1.4], [ST - 4.3, 1.0, -2.1], 42)]);
TKS('c_rico20', A(20) - 4, 'street', 'lab', 'rico', 70, 1.15, 1.0, { abs: 1 });
SH('c_bench21', K21, 'street', 'lab', [C(K21, [ST + 4.8, 1.35, 0.2], [ST + 4.3, 0.9, -3.0], 40), C(A(22) - 8, [ST + 4.6, 1.25, -0.6], [ST + 4.3, 0.95, -3.0], 38)], { fx: { warm: 0.15 } });
SH('c_alone', A(22) - 8, 'street', 'lab', [C(A(22) - 8, [ST + 6.0, 2.0, 2.0], [ST + 4.2, 0.8, -2.9], 40), C(S4, [ST + 9.5, 3.6, 5.0], [ST + 4.2, 0.7, -2.8], 44)], { fx: { warm: 0.15 } });
// ===== 4 — the August storm =====
const MS = 1.0; // where the motor dies (street x)
SH('d_wide', S4, 'street', 'storm', [C(S4, [ST - 2.6, 1.3, 3.9], [ST + 4.0, 0.8, 1.0], 42), C(A(24) - 4, [ST - 0.8, 1.25, 3.2], [ST + 1.2, 0.8, 0.9], 38)], { kicks: [[at(23, 0.7), 0.02]], fx: { vig: 0.5 } });
TKS('d_rico24', A(24) - 4, 'street', 'storm', 'rico', 15, 1.15, 1.0, { fx: { vig: 0.5 } });
SH('d_alone', A(25) - 4, 'street', 'storm', [C(A(25) - 4, [ST + 3.0, 4.4, 5.0], [ST + 0.0, 0.5, 0.8], 40), C(A(26) - 6, [ST + 2.4, 5.0, 5.2], [ST - 0.8, 0.5, 0.8], 42)], { fx: { vig: 0.55 } });
SH('d_light', A(26) - 6, 'street', 'storm', [C(A(26) - 6, [ST + 1.2, 1.35, 2.4], [ST - 6.0, 1.0, 1.2], 40), C(A(27) - 4, [ST + 0.8, 1.35, 2.2], [ST - 3.5, 1.0, 1.2], 38)], { fx: { vig: 0.5 } });
TKS('d_dado27', A(27) - 4, 'street', 'storm', 'dado', 45, 1.25, 1.05, { abs: 1, fx: { vig: 0.45 } });
SH('d_run', A(28) - 4, 'street', 'storm', [C(A(28) - 4, [ST + 0.4, 2.4, 4.6], [ST - 3.4, 0.8, -1.4], 44), C(A(29) - 4, [ST + 0.2, 1.9, 3.6], [ST - 2.0, 0.9, -0.4], 40)], { fx: { vig: 0.45 } });
TKS('d_jj29', A(29) - 4, 'street', 'storm', 'junjun', 20, 1.15, 1.0, { dy: -0.06, fx: { vig: 0.45 } });
SH('d_three', A(30) - 4, 'street', 'storm', [C(A(30) - 4, [ST + 0.9, 1.5, 2.6], [ST - 1.6, 0.95, -0.4], 42), C(A(31) - 4, [ST + 0.6, 1.4, 2.0], [ST - 1.7, 1.0, -0.4], 38)], { fx: { vig: 0.45 } });
TKS('d_lola31', A(31) - 4, 'street', 'storm', 'lola', 50, 1.15, 1.0, { abs: 1, dy: -0.06, fx: { vig: 0.45 } });
// ===== 5 — the push, then the sukli =====
SH('e_push', S5, 'street', 'storm', [C(S5, [ST - 2.0, 1.4, 4.4], [ST - 2.5, 0.9, 1.0], 42), C(S6, [ST + 4.6, 1.4, 4.4], [ST + 4.0, 0.9, 1.0], 42)], { fx: { vig: 0.4, warm: 0.15 } });
SH('e_bench', S6, 'street', 'lab', [C(S6, [ST + 4.5, 1.5, 2.2], [ST + 4.4, 0.95, -3.0], 42), C(A(34) - 4, [ST + 4.5, 1.3, 1.0], [ST + 4.4, 0.95, -3.1], 40)], { fx: { warm: 0.25 } });
TKS('e_beb34', A(34) - 4, 'street', 'lab', 'bebang', -40, 1.2, 1.05, { abs: 1, dy: -0.06, fx: { warm: 0.22 } });
SH('e_kits', A(35) - 6, 'street', 'lab', [C(A(35) - 6, [ST + 4.8, 0.75, -0.6], [ST + 4.6, 0.3, -2.5], 38), C(K36, [ST + 4.7, 0.6, -1.0], [ST + 4.6, 0.3, -2.5], 34)], { fx: { warm: 0.25 } });
SH('e_class', K36, 'cls', 'lab', [C(K36, [CL + 0.0, 2.1, 2.65], [CL + 0.0, 0.85, -1.6], 50), C(A(37) - 4, [CL + 0.0, 1.8, 2.0], [CL + 0.0, 0.85, -1.7], 44)], { fx: { warm: 0.15 } });
TKS('e_jj37', A(37) - 4, 'cls', 'lab', 'junjunS', 0, 1.1, 0.95, { dy: -0.04, fx: { warm: 0.15 } });
SH('e_class2', at(37, 0.6), 'cls', 'lab', [C(at(37, 0.6), [CL - 2.85, 1.35, -0.7], [CL + 0.0, 0.8, -1.4], 44), C(K38, [CL - 2.7, 1.3, -0.9], [CL + 0.0, 0.8, -1.4], 40)], { fx: { warm: 0.15 } });
SH('e_morning', K38, 'street', 'lab', [C(K38, [ST + 3.2, 1.7, 3.6], [ST + 4.0, 0.95, -2.4], 44), C(A(39) - 6, [ST + 3.6, 1.45, 1.4], [ST + 4.0, 1.0, -2.6], 40)], { fx: { warm: 0.3 } });
TKS('e_rico39', A(39) - 4, 'street', 'lab', 'rico', 15, 1.15, 1.0, { dy: -0.04, fx: { warm: 0.3 } });
SH('e_end', K40, 'street', 'dawn', [C(K40, [ST + 4.3, 1.45, 0.8], [ST + 4.3, 0.95, -2.9], 40), C(at(40, 0.45), [ST + 4.3, 2.0, 3.0], [ST + 4.3, 1.0, -2.8], 42), C(TT - 1, [ST + 4.0, 5.5, 9.0], [ST + 3.0, 1.2, -2.5], 48)], { fx: { warm: 0.35 } });

const LSPAN = { street: [[ST, 0, 0], 14], room: [[RM, 0, 0], 6], cls: [[CL, 0, 0], 7] };
SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; const L = LSPAN[s.set]; s.at = L[0]; s.span = L[1]; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[S2, 'iris'], [K16, 'zoom'], [S3, 'iris'], [S4, 'iris'], [S6, 'iris'], [K36, 'whip'], [K38, 'whip'], [K40, 'zoom']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 50)) / 45) });

// ---------------- vehicles ----------------
// Rico's motor: [street x, z, ry] in world x
const motorAt = (f) => {
  const sc = scene(f);
  if (sc === 1) { if (f < at(1, 0.8)) { const [x, z, mv] = lin(f, 0, at(1, 0.8), [-12, 1.0], [0.3, 1.0]); return [ST + x, z, 90, mv]; } return [ST + 0.3, 1.0, 90, false]; }
  if (sc === 2) { if (f < at(9, 0.45)) { const t = ss(clamp((f - S2) / (at(9, 0.45) - S2))); return [ST + lerp(5, -6.2, t), 1.0, -90, t < 1]; } return [ST - 6.2, 1.0, -90, false]; }
  if (sc === 3) return [ST + 1.5, 1.0, 90, false];
  if (sc === 4) { if (f < at(23, 0.7)) { const t = clamp((f - S4) / (at(23, 0.7) - S4)); return [ST + lerp(8, MS, 1 - (1 - t) * (1 - t)), 1.2, -90, t < 1]; }
    if (f < A(25)) return [ST + MS, 1.2, -90, false];
    const t = ss(clamp((f - A(25)) / (A(28) - A(25)))); return [ST + MS - 2.4 * t, 1.2, -90, false]; }
  if (sc === 5) { const t = clamp((f - S5) / (S6 - S5)); return [ST + lerp(-4.6, 3.6, t), 1.2, 90, true]; }
  return [ST + 7.5, 1.0, 90, false];
};
// Dado's tricycle: [x, z, ry, light]
const trikeAt = (f) => {
  const sc = scene(f);
  if (sc === 1) { if (f >= K3 && f < A(5)) { const [x, z] = lin(f, K3, A(4), [14, 3.4], [-14, 3.4]); return [ST + x, z, -90, 0]; } return null; }
  if (sc === 3) return [ST - 2.4, 0.9, 90, 0];
  if (sc === 4) { if (f < A(26) - 6) return null; const t = ss(clamp((f - (A(26) - 6)) / (A(27) - 10 - (A(26) - 6)))); return [ST + lerp(-16, -3.0, t), 1.2, 90, 3.2]; }
  if (sc === 5) { const t = clamp((f - S5) / (S6 - S5)); return [ST + lerp(-2.6, 5.6, t), 1.2, 90, 3.2]; }
  if (f >= K38 && f < K40) { const [x, z] = lin(f, K38, A(39), [-8, 4.2], [12, 4.2]); return [ST + x, z, 90, 0]; }
  return null;
};
const seatOn = (v, dz, dx = 0) => { const r = v[2] / D; return [v[0] + dz * Math.sin(r) + dx * Math.cos(r), v[1] + dz * Math.cos(r) - dx * Math.sin(r)]; };

export const worldAt = (f) => { const S = shotAt(f), sc = scene(f), m = motorAt(f), t = trikeAt(f);
  const storm = S.set === 'street' && (sc === 4 || sc === 5);
  const catP = sc === 1 ? (f >= K8b && f < K8c ? [5.4, 0.15, -2.05, -70] : [CAT[0], 0.15, CAT[2], 10]) : sc === 3 ? [4.95, 0.15, -2.7, -60] : sc >= 6 ? [5.05, 0.15, -2.55, -30] : null;
  return { rain: storm ? 1 : 0, rainX: ST, flood: storm, coins: false, bread: S.set === 'room', garland: S.set === 'room', letter: false, cupDoor: false, deskCup: false,
    motor: [m[0] - ST, 0, m[1], m[2], 0, 0], trike: t ? [t[0] - ST, t[1], t[2], t[3]] : null, cat: catP, kits: sc >= 6 && f >= A(35) - 6 ? [4.45, 0.15, -2.45] : null,
    bench: f < at(8, 0.55) ? 0 : sc >= 6 ? 2 : 1, lampK: S.lampK ?? (S.light === 'night' || S.light === 'storm' || S.light === 'street' ? 1.2 : 0.4) }; };

// ---------------- actors ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [], sc = scene(f);
  const add = (o) => (L.push(o), o);
  const T = (c) => talking(c, f);
  const stand = (c, p, ry, o = {}) => add({ c, x: p[0], y: p[1], z: p[2], ry, seed: o.seed ?? 1, talk: T(c), ex: 'neutral', armL: 'relax', armR: 'relax', head: breath(f, o.seed ?? 1), ...o });
  const walk = (c, f0, f1, pts, o = {}) => { const w = path(f, f0, f1, pts, o.stride ?? 1.05); return add({ c, ...w, mode: w.moving ? (o.run ? 'run' : 'walk') : 'stand', ry: w.moving ? w.ry : (o.ry ?? w.ry), seed: o.seed ?? 1, talk: T(c), ex: o.ex ?? 'neutral', armL: w.moving ? o.wArmL : (o.armL ?? 'relax'), armR: w.moving ? o.wArmR : (o.armR ?? 'relax'), head: w.moving ? [0, 0, 0] : breath(f, o.seed ?? 1), lean: o.lean }); };
  const ride = (c, v, o = {}) => { const [x, z] = seatOn(v, -0.2); return add({ c, x, y: 0, z, ry: v[2], mode: 'sit', seatH: 0.7, seed: o.seed ?? 1, talk: T(c), ex: o.ex ?? 'neutral', armL: 'reach', armR: 'reach', head: breath(f, o.seed ?? 1), lean: 0.12, ...o }); };
  const hp = (a) => [a.x, 0, a.z];

  if (set === 'room') {
    const R = add({ c: 'ricoHome', x: RM + 0.35, y: 0, z: -0.85, ry: 0, mode: 'sit', seatH: 0.46, seed: 1, ex: 'warm', armL: 'counter', armR: (f % 90) < 40 ? 'mouth' : 'counter', head: [0, 6 + 4 * Math.sin(f * 0.05), 0] });
    if (f > at(16, 0.55)) { R.head = headTo([RM + 0.35, 0, -0.85], 0, [RM - 1.15, 0, -1.47], f, 1, 60); R.head[1] = 14; R.armR = 'counter'; R.ex = 'warm'; }
    return L;
  }

  if (set === 'cls') {
    let k = 0; const D3 = [[-2.1, 0.1], [-0.7, 0.1], [0.7, 0.1], [2.1, 0.1], [-2.1, 1.15], [-0.7, 1.15], [0.7, 1.15], [2.1, 1.15], [-2.1, 2.2], [-0.7, 2.2], [0.7, 2.2], [2.1, 2.2]];
    const jp = [CL + 0.0, 0, -1.65];
    for (const [x, z] of D3) { const c = 'k' + k++; add({ c, x: CL + x, y: 0, z: z - 0.02, ry: 180, mode: 'sit', seatH: 0.38, seed: 30 + k, ex: f > at(37, 0.5) ? 'smile' : 'neutral', armL: 'counter', armR: 'counter', head: headTo([CL + x, 0, z], 180, jp, f, 30 + k, 40) }); }
    const J = stand('junjunS', jp, 0, { seed: 4, ex: 'proud', armL: 'hold', armR: 'hold', head: [0, 8, 0] });
    if (f > at(37, 0.55)) { J.head = [0, 2, 0]; J.ex = 'grin'; }
    add({ p: 'paper', on: 'junjunS', part: 'hand', side: 1, off: [-0.1, 0.06, 0.1], rx: -0.5, follow: true });
    const M = stand('maestra', [CL + 2.0, 0, -1.9], -60, { seed: 7, ex: 'warm', armL: 'chest', armR: 'relax' }); M.head = headTo([CL + 2.0, 0, -1.9], -60, jp, f, 7, 40);
    if (f > at(37, 0.6)) { M.ex = 'moved'; M.armR = 'chest'; }
    return L;
  }

  // ---------------- street ----------------
  const m = motorAt(f), tk = trikeAt(f);
  if (sc === 1) {
    // Rico: rides in, gets off, walks to Lola, crosses with her, feeds Pilay, fixes the bench
    let R;
    if (f < at(1, 0.82)) { R = ride('rico', m, { ex: 'smile' }); add({ p: 'helmet', on: 'rico', part: 'head', off: [0, 0.07, 0], s: 1.3, follow: true }); }
    else if (f < K3) { R = stand('rico', P([0.3, 0, 0.3]), 150, { ex: 'smile', armL: 'hold' }); add({ p: 'helmet', on: 'rico', part: 'hand', side: -1, off: [0, -0.1, 0.05], s: 1.3, follow: true }); if (f > at(2, 0.5)) { R.ex = 'warm'; R.head = [0, -4, 0]; } }
    else if (f < K6) {
      const w0 = path(f, K3 + 10, A(4) - 6, [P([0.3, 0, 0.3]), P([-0.4, 0, -1.0]), P(RICO_L)], 1.05);
      R = add({ c: 'rico', ...w0, mode: w0.moving ? 'walk' : 'stand', ry: w0.moving ? w0.ry : face(P(RICO_L), P(LOLA0)), seed: 1, talk: T('rico'), ex: 'smile', armL: w0.moving ? undefined : 'relax', armR: w0.moving ? undefined : (IN(f, 4) ? 'offer' : 'relax'), head: w0.moving ? [0, 0, 0] : headTo(P(RICO_L), face(P(RICO_L), P(LOLA0)), P(LOLA0), f, 1) });
      if (f >= A(5) - 4) { const w = path(f, A(5), Bn(5) + 6, [P(RICO_L), P([-0.95, 0, -1.2]), P([-0.95, 0, 4.3])], 1.0);
        Object.assign(R, w, { mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : 0, armL: 'hold', armR: 'hold', ex: 'smile', head: w.moving ? [-14, 0, 0] : [-20, 0, 0] }); }
    } else if (f < K8) { R = stand('rico', P(RICO_C), face(RICO_C, CAT), { ex: 'warm', bow: 0.45, armR: 'offer', armL: 'relax', head: [0, 18, 0] }); add({ p: 'can', at: [ST + 3.82, 0.15, -2.25], ry: 30 }); }
    else if (f < K8c) { R = stand('rico', P([4.2, 0.15, -2.45]), 180, { ex: 'stern', bow: 0.55, armL: 'counter', armR: (f >> 3) % 2 ? 'holdHi' : 'hold', head: [0, 20, 0] }); add({ p: 'hammer', on: 'rico', part: 'hand', side: 1, off: [0, 0.02, 0.05], rx: 1.2, follow: true }); if (id === 'a_bench') { R.x = ST + 2.6; R.z = -2.0; R.ry = 120; R.bow = 0; R.armR = 'hold'; R.ex = 'smile'; } }
    else R = stand('rico', P([3.0, 0.15, -2.2]), 120, { ex: 'proud', armL: 'hips', armR: 'hips', head: headTo(P([3.0, 0, -2.2]), 120, P(BENCH), f, 1) });
    // Lola Pacing with her bilao
    if (f >= K3 - 10 && f < K6) {
      let Lo = stand('lola', P(LOLA0), 15, { seed: 2, ex: 'sad', armL: 'hold', armR: 'hold', head: breath(f, 2) });
      if (f >= A(4) - 4) { Lo.ry = face(P(LOLA0), P(RICO_L)) - 30; Lo.head = headTo(P(LOLA0), Lo.ry, P(RICO_L), f, 2); Lo.ex = IN(f, 4) ? 'shock' : 'warm'; }
      if (f >= A(5) - 4) { const w = path(f, A(5), Bn(5) + 6, [P(LOLA0), P([-1.55, 0, -1.2]), P([-1.55, 0, 4.3])], 0.9);
        Object.assign(Lo, w, { mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : 0, armL: 'relax', armR: 'reach', ex: 'laugh', head: w.moving ? [24, 0, 0] : [28, 0, 0] }); }
      add({ p: 'bilao', on: f >= A(5) - 4 ? 'rico' : 'lola', part: 'hand', side: 1, off: [-0.12, 0.02, 0.16], follow: true });
    }
    // Pilay's breakfast: the can by the cat; the old man waiting by the shed
    if (f >= K8 && (f < K8b || f >= K8c)) { const Lo = stand('lolo', P([5.4, 0.15, -2.35]), -150, { seed: 6, ex: 'sad', armL: 'relax', armR: 'hold' });
      if (f >= at(8, 0.55)) { Object.assign(Lo, { x: ST + 4.9, y: 0.15, z: -3.05, ry: 0, mode: 'sit', seatH: 0.45, ex: 'smile', armL: 'counter', armR: 'counter' }); Lo.head = headTo(P([4.9, 0, -3.05]), 0, P([3.0, 0, -2.2]), f, 6); } }
    walk('x2', 0, 200, [P([-9, 0.15, -2.6]), P([-2, 0.15, -2.6])], { seed: 22, ex: 'smile' });
    return L;
  }
  if (sc === 2) {
    let R;
    if (f < at(9, 0.5)) { R = ride('rico', m, { ex: 'neutral' }); add({ p: 'helmet', on: 'rico', part: 'head', off: [0, 0.07, 0], s: 1.3, follow: true }); }
    else { const w = path(f, at(9, 0.55), A(10) - 6, [P([-6.0, 0, 0.45]), P([-6.3, 0, -1.0]), P(RICO_J)], 1.05);
      R = add({ c: 'rico', ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : face(RICO_J, JJ), seed: 1, talk: T('rico'), ex: 'warm', armL: w.moving ? undefined : 'relax', armR: w.moving ? undefined : 'relax', head: w.moving ? [0, 0, 0] : headTo(P(RICO_J), face(RICO_J, JJ), P(JJ), f, 1), bow: w.moving ? 0 : 0.15 });
      add({ p: 'helmet', at: [ST - 6.2 + 0.2, 0.8, 1.0], ry: 0, s: 1.3 }); }
    const J = add({ c: 'junjun', x: ST + JJ[0], y: 0.15, z: JJ[2], ry: 35, mode: 'sit', seatH: 0.3, seed: 4, talk: T('junjun'), ex: 'sad', armL: 'relax', armR: 'relax', head: headTo(P(JJ), 35, P(RICO_J), f, 4, 40) });
    if (f < A(10) - 20) { J.armR = 'relax'; J.head = [0, 14, 0]; J.ex = 'sad'; }
    if (IN(f, 12)) { J.ex = 'cry'; J.armR = 'relax'; J.head[1] = 10; }
    if (IN(f, 11)) { R.armR = 'open'; R.ex = 'warm'; }
    const give = f >= A(14) - 4, paid = f >= at(14, 0.45);
    if (f >= A(13) - 6 && f < A(14) + 20) { R.armL = 'hold'; R.armR = 'hold'; R.head = [0, 22, 0]; R.ex = 'sad'; add({ p: 'wallet', on: 'rico', part: 'hand', side: -1, off: [0, 0.0, 0.06], rx: -0.6, follow: true }); }
    if (give) { R.ex = 'smile'; R.head = headTo(P(RICO_J), R.ry, P(JJ), f, 1); R.armR = paid ? 'hold' : 'offer'; J.armL = paid ? 'chest' : 'offer'; J.ex = paid ? 'shock' : 'sad'; }
    if (give && !paid) add({ p: 'bill', on: 'rico', part: 'hand', side: 1, off: [0, 0.02, 0.05], follow: true });
    if (paid && f < A(15)) add({ p: 'bill', on: 'junjun', part: 'hand', side: -1, off: [0, 0.02, 0.05], follow: true });
    add({ p: paid ? 'gar2' : 'gar', on: paid ? 'rico' : 'junjun', part: 'hand', side: 1, off: [0, 0.02, 0.04], follow: true });
    if (f >= A(15) - 4) { J.ex = 'laugh'; J.armL = 'wave'; J.armR = 'relax'; R.ex = 'laugh'; R.armR = 'relax'; R.armL = 'relax';
      if (f >= at(15, 0.7)) { const w = path(f, at(15, 0.7), at(15, 0.7) + 60, [P([-7.4, 0.15, -2.1]), P([-7.8, 0.15, -1.9]), P([-12.5, 0.15, -1.9])], 1.4); Object.assign(J, w, { mode: w.moving ? 'run' : 'stand', y: 0.15, ry: w.moving ? w.ry : -90, armL: undefined, armR: undefined, head: [0, 0, 0] }); } }
    return L;
  }
  if (sc === 3) {
    // Rico carries Lola's bilao along the sidewalk; Bebang and Dado laugh at him
    const w = path(f, S3, A(18) - 8, [P([-10.0, 0.15, -2.0]), P(RICO_B)], 1.05);
    let R = add({ c: 'rico', ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : face(RICO_B, BEB), seed: 1, talk: T('rico'), ex: 'smile', armL: 'hold', armR: 'hold', head: w.moving ? [0, 0, 0] : headTo(P(RICO_B), face(RICO_B, BEB), P(BEB), f, 1) });
    const wl = path(f, S3, A(18) - 8, [P([-10.6, 0.15, -2.6]), P(LOLA_B)], 0.9);
    const Lo = add({ c: 'lola', ...wl, mode: wl.moving ? 'walk' : 'stand', ry: wl.moving ? wl.ry : face(LOLA_B, BEB), seed: 2, ex: 'warm', armL: 'relax', armR: 'relax', head: wl.moving ? [20, 0, 0] : headTo(P(LOLA_B), face(LOLA_B, BEB), P(BEB), f, 2) });
    if (f < K21) add({ p: 'bilao', on: 'rico', part: 'hand', side: 1, off: [-0.12, 0.02, 0.16], follow: true });
    const B = stand('bebang', P(BEB), face(BEB, RICO_B), { seed: 5, ex: 'grin', armL: 'hips', armR: 'hips' }); B.head = headTo(P(BEB), B.ry, P(RICO_B), f, 5);
    if (IN(f, 18)) { B.ex = f < at(18, 0.5) ? 'grin' : 'laugh'; B.armR = f > at(18, 0.2) && f < at(18, 0.75) ? 'point' : 'hips'; }
    const Dd = stand('dado', P(DADO), face(DADO, RICO_B), { seed: 8, ex: 'grin', armL: 'cross', armR: 'cross' }); Dd.head = headTo(P(DADO), Dd.ry, P(RICO_B), f, 8);
    if (IN(f, 19) || (f > Bn(19) && f < A(20))) { Dd.ex = 'laugh'; Dd.armR = 'point'; Dd.armL = 'hips'; B.ex = 'laugh'; B.armR = 'mouth'; }
    if (f >= A(18)) { R.ex = 'neutral'; Lo.ex = 'sad'; }
    if (f >= A(20) - 4) { R.ex = 'smile'; R.armL = 'open'; R.armR = 'open'; if (!IN(f, 20)) { R.armL = R.armR = 'hold'; } }
    if (f >= K21) {
      // alone on the half-fixed bench, tired
      Object.assign(R, { x: ST + BENCH[0], y: 0.15, z: BENCH[2], ry: 0, mode: 'sit', seatH: 0.45, ex: 'sad', armL: 'counter', armR: f < at(21, 0.6) ? 'wipe' : 'counter', head: [0, 10 + 4 * Math.sin(f * 0.04), 0], phase: undefined });
      Lo.x = ST - 30; B.x = ST - 30; Dd.x = ST - 30;
      if (f >= A(22) - 8) { R.ex = 'neutral'; R.head = headTo(P(BENCH), 0, P([4.95, 0, -2.7]), f, 1, 40); }
      for (let i = 0; i < 3; i++) walk('x' + i, A(22) - 30 + i * 40, A(22) + 150 + i * 40, [P([12 - i * 0.7, 0.15, -1.75 - i * 0.3]), P([-4 - i, 0.15, -1.75 - i * 0.3])], { seed: 20 + i, ex: 'neutral' });
    }
    return L;
  }
  if (sc === 4) {
    // the storm: the motor dies in the flood; Dado's tricycle; the neighbours run out with umbrellas
    let R;
    const RS = [MS + 0.0, 0, 0.5];
    if (f < at(23, 0.8)) R = ride('rico', m, { ex: f < at(23, 0.7) ? 'neutral' : 'shock' });
    else if (f < A(25)) { R = stand('rico', P(RS), -150, { ex: 'cry', armL: 'face', armR: 'relax' }); if (IN(f, 24)) { R.armR = 'reach'; R.ex = 'stern'; R.head = [0, 10, 0]; } }
    else { const [x, z] = seatOn(m, 0.05, 0.5); R = add({ c: 'rico', x: x, y: 0, z: z, ry: -90, mode: f < A(28) ? 'walk' : 'stand', phase: (ST + MS - m[0]) / 0.7, seed: 1, ex: 'sad', armL: 'reach', armR: 'reach', head: [0, 10, 0], lean: 0.25 });
      if (f >= A(26) - 6) { R.ry = -90; R.head = [0, 0, 0]; R.ex = 'shock'; R.lean = 0; R.armL = 'face'; R.armR = 'relax'; }
      if (f >= A(28)) { R.ex = 'moved'; R.head = headTo(hp(R), -90, P([-2.5, 0, -1.2]), f, 1, 50); } }
    if (tk) { const Dd = ride('dado', tk, { seed: 8, ex: 'grin' }); if (f >= A(27) - 4) { Dd.ex = 'laugh'; Dd.armR = IN(f, 27) ? 'wave' : 'reach'; Dd.head = [-10, 0, 0]; } }
    // runners
    if (f >= A(28) - 4) {
      const RJ = [MS - 2.35, 0, 0.05], RN = [MS - 3.0, 0, -0.35], RL = [MS - 3.4, 0, 0.35];
      const run = (c, from, to, f0, o) => { const w = path(f, f0, f0 + 70, [P(from), P(to)], 1.3); const a = add({ c, ...w, mode: w.moving ? 'run' : 'stand', ry: w.moving ? w.ry : face(to, [MS, 0, 0.5]), seed: o.seed, talk: T(c), ex: o.ex, armL: w.moving ? undefined : o.armL, armR: w.moving ? 'holdHi' : o.armR, head: w.moving ? [0, 0, 0] : headTo(P(to), face(to, [MS, 0, 0.5]), P([MS, 0, 0.5]), f, o.seed) }); return a; };
      const J = run('junjun', [-5.5, 0.15, -2.6], RJ, A(28), { seed: 4, ex: 'laugh', armL: 'wave', armR: 'holdHi' });
      const N = run('nanayJ', [-6.3, 0.15, -2.9], RN, A(28) + 10, { seed: 9, ex: 'warm', armL: 'chest', armR: 'holdHi' });
      const Lo = run('lola', [-4.4, 0.15, -2.8], RL, A(28) + 25, { seed: 2, ex: 'warm', armL: 'hold', armR: 'holdHi' });
      add({ p: 'umb1', on: 'junjun', part: 'hand', side: 1, off: [0, -0.05, 0.02], s: 0.75, follow: true });
      add({ p: 'umb2', on: 'nanayJ', part: 'hand', side: 1, off: [0, -0.05, 0.02], s: 0.9, follow: true });
      add({ p: 'umb3', on: 'lola', part: 'hand', side: 1, off: [0, -0.05, 0.02], s: 0.9, follow: true });
      if (f >= A(30) - 4) add({ p: 'thermos', on: 'lola', part: 'hand', side: -1, off: [0, -0.12, 0.04], follow: true });
      if (IN(f, 29)) { J.armL = 'point'; J.ex = 'laugh'; }
      if (f >= A(31) - 4) { Lo.armL = 'offer'; Lo.ex = 'warm'; add({ p: 'cup', on: 'lola', part: 'hand', side: -1, off: [0, 0.0, 0.05], follow: true }); R.armR = 'offer'; R.armL = 'relax'; R.ex = 'moved'; }
      for (let i = 0; i < 2; i++) run('x' + i, [-8 + i * 1.2, 0.15, -2.9], [MS - 4.2 + i * 0.5, 0, -0.9 - i * 0.3], A(28) + 35 + i * 15, { seed: 20 + i, ex: 'shock', armL: 'relax', armR: 'reach' });
    }
    return L;
  }
  if (sc === 5) {
    // everyone pushes through the flood; Rico rides in the sidecar with his delivery
    const Dd = ride('dado', tk, { seed: 8, ex: 'grin' });
    const [sx, sz] = seatOn(tk, -0.45, 0.75);
    add({ c: 'rico', x: sx, y: 0, z: sz, ry: 90, mode: 'sit', seatH: 0.5, seed: 1, ex: 'moved', armL: 'hold', armR: 'hold', head: [-25, 0, 0] });
    add({ p: 'box', on: 'rico', part: 'hand', side: 1, off: [-0.12, -0.05, 0.12], s: 0.8, follow: true });
    const ph = (m[0] - ST) / 0.7;
    const pushers = [['junjun', -0.9, 0.95, 4], ['nanayJ', -1.0, 0.2, 9], ['x0', -1.4, 1.5, 20], ['x1', -1.7, 0.6, 21]];
    for (const [c, dx, z, sd] of pushers) add({ c, x: m[0] + dx, y: 0, z, ry: 90, mode: 'walk', phase: ph + sd, seed: sd, ex: 'laugh', armL: 'reach', armR: 'reach', lean: 0.3, head: [0, 0, 0] });
    add({ c: 'lola', x: m[0] - 2.6, y: 0, z: 0.0, ry: 90, mode: 'walk', phase: ph * 0.8, seed: 2, ex: 'laugh', armL: 'relax', armR: 'holdHi', head: [0, 0, 0] });
    add({ p: 'umb3', on: 'lola', part: 'hand', side: 1, off: [0, -0.05, 0.02], s: 0.9, follow: true });
    return L;
  }
  // sc 6: the morning after — the blue bench, the kittens, everybody's thanks
  const RB = [3.0, 0.15, -2.05], BB = [5.6, 0.15, -2.3];
  let R;
  if (f < K38) {
    const w = path(f, S6, S6 + 70, [P([-1.5, 0.15, -2.0]), P(RB)], 1.05);
    R = add({ c: 'rico', ...w, mode: w.moving ? 'walk' : 'stand', ry: w.moving ? w.ry : 150, seed: 1, talk: T('rico'), ex: w.moving ? 'smile' : 'shock', armL: w.moving ? undefined : 'relax', armR: w.moving ? undefined : 'relax', head: w.moving ? [0, 0, 0] : headTo(P(RB), 150, P(BENCH), f, 1) });
    if (f >= A(34)) { R.ex = 'moved'; R.armL = 'chest'; R.head = headTo(P(RB), 150, P(BB), f, 1); }
    if (f >= A(35) - 6) { R.ex = 'laugh'; R.bow = 0.3; R.head = headTo(P(RB), 150, P([4.5, 0, -2.6]), f, 1); R.head[1] = -20; }
    const B = stand('bebang', P(BB), face(BB, RB), { seed: 5, ex: 'shy', armL: 'chest', armR: 'hold', bow: 0.05 }); B.head = headTo(P(BB), B.ry, P(RB), f, 5);
    if (f < A(34)) { B.ex = 'smile'; }
    add({ p: 'brush', on: 'bebang', part: 'hand', side: 1, off: [0, 0.02, 0.04], rx: 1.2, follow: true });
    if (f >= A(35) - 6) { B.ex = 'laugh'; }
    return L;
  }
  // 38-40: the morning routine, now with company
  const RS = [4.2, 0.15, -3.05];
  if (f < K40) { R = stand('rico', P([3.4, 0.15, -2.1]), 25, { ex: 'laugh', armL: 'hold', armR: 'hold' }); R.head = headTo(P([3.4, 0, -2.1]), 25, P([4.3, 0, -1.6]), f, 1, 45); add({ p: 'bilao', on: 'rico', part: 'hand', side: 1, off: [-0.12, 0.02, 0.16], follow: true });
    if (f >= A(39) - 4) { R.ry = 20; R.head = [0, 6, 0]; R.ex = 'laugh'; }
  } else { R = add({ c: 'rico', x: ST + RS[0], y: 0.15, z: RS[2], ry: 0, mode: 'sit', seatH: 0.45, seed: 1, ex: 'warm', armL: 'counter', armR: 'counter', head: breath(f, 1) }); }
  const Lo = stand('lola', P(f < K40 ? [4.3, 0.15, -1.6] : [3.55, 0.15, -3.05]), f < K40 ? -100 : 0, { seed: 2, ex: 'laugh', armL: 'relax', armR: 'offer' });
  if (f >= K40) Object.assign(Lo, { mode: 'sit', seatH: 0.45, armR: 'counter', armL: 'counter', ex: 'warm' });
  if (tk) ride('dado', tk, { seed: 8, ex: 'laugh', armR: 'wave' });
  const wj = path(f, K38 + 20, K38 + 200, [P([-3.5, 0.15, -1.85]), P([2.0, 0.15, -1.85])], 0.85);
  const J = add({ c: 'junjunS', ...wj, mode: wj.moving ? 'walk' : 'stand', ry: wj.moving ? wj.ry : 140, seed: 4, ex: 'laugh', armL: wj.moving ? undefined : 'wave', armR: wj.moving ? 'wave' : 'relax', head: wj.moving ? [40, 0, 0] : breath(f, 4) });
  const N = add({ c: 'nanayJ', x: J.x - 0.6, y: 0.15, z: -2.25, ry: wj.moving ? 90 : 120, mode: wj.moving ? 'walk' : 'stand', phase: wj.phase + 0.4, seed: 9, ex: 'smile', armL: 'relax', armR: wj.moving ? undefined : 'wave', head: [20, 0, 0] });
  if (f >= K40) { Object.assign(J, { x: ST + 4.6, z: -2.35, ry: 0, mode: 'stand', armL: 'wave', armR: 'relax', head: breath(f, 4) }); Object.assign(N, { x: ST + 5.2, z: -2.6, ry: -20, mode: 'stand', armR: 'relax', armL: 'relax' });
    const B = stand('bebang', P([3.0, 0.15, -2.35]), 30, { seed: 5, ex: 'laugh', armL: 'hips', armR: 'wave' });
    stand('dado', P([2.4, 0.15, -1.9]), 40, { seed: 8, ex: 'laugh', armL: 'cross', armR: 'cross' }); }
  return L;
};
