// "Ang Panganay": shots, cameras, 3D actors, props. Line frames come from timing.js (assemble.py), 30 fps.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
// speaker groups: D = Dams (all outfits), N = Nanay, L = Liza (all outfits), I = customer
const SPK = { 3: 'D', 7: 'D', 10: 'D', 14: 'D', 17: 'D', 20: 'D', 33: 'D', 38: 'D', 6: 'N', 34: 'N', 9: 'L', 26: 'L', 27: 'L', 28: 'L', 32: 'L', 35: 'L', 13: 'I' };
const GRP = { dams: 'D', damsPolo: 'D', damsToga: 'D', nanay: 'N', liza: 'L', lizaToga: 'L', lizaWork: 'L', customer: 'I' };
const talking = (c, f) => { const g = GRP[c]; for (const k in SPK) if (SPK[k] === g && f >= LT[k][0] && f <= LT[k][1]) return true; return false; };
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const C = (f, pos, look, fov = 36) => ({ f, pos, look, fov });
const RM = X.room, ST = X.street, HO = X.hosp, WK = X.work, HS = X.house, HL = X.hall;
const SHOTS_ = []; let SET = 'room';
const TKS = (id, a, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set: SET, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = yaw / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const SH = (id, a, cam, o = {}) => SHOTS_.push({ id, a, set: SET, cam, ...o });
const path = (f, fa, fb, pts, strideM = 1.25) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), mode: f > fa && f < fb ? 'walk' : 'stand', phase: s / strideM, moving: f > fa && f < fb };
};
const off = (P, dx) => P.map((v, i) => (i === 0 ? v + dx : v));
const SG = 1.05; // stage floor height

// ================= 1 — the room, 2 a.m. =================
SET = 'room';
SH('open', 0, [C(0, [RM + 1.5, 2.1, 3.0], [RM + 0.25, 1.0, -0.7], 42), C(A(2) - 8, [RM + 0.75, 1.45, 1.75], [RM + 0.35, 1.0, -0.7], 38)]);
SH('coins', A(2) - 6, [C(A(2) - 6, [RM + 0.8, 0.95, 0.05], [RM + 0.3, 0.75, -0.32], 36), C(A(3) - 6, [RM + 0.72, 0.92, -0.05], [RM + 0.3, 0.75, -0.32], 32)]);
TKS('ayos', A(3) - 4, 'dams', 15, 1.3, 1.05);
SH('photo', A(4) - 6, [C(A(4) - 6, [RM - 0.35, 1.68, -0.45], [RM - 0.5, 1.74, -1.52], 36), C(at(4, 0.62), [RM - 0.45, 1.72, -0.85], [RM - 0.5, 1.74, -1.52], 32)]);
TKS('panganay', at(4, 0.62), 'dams', -25, 1.4, 1.15);
SH('haligi', A(5) - 4, [C(A(5) - 4, [RM - 1.25, 1.55, 1.35], [RM + 0.2, 1.0, -0.75], 40), C(A(6) - 10, [RM - 1.0, 1.45, 1.0], [RM + 0.25, 1.0, -0.75], 38)]);
// ================= 2 — the phone call =================
SET = 'house';
TKS('nanay', A(6) - 10, 'nanay', -12, 1.45, 1.15);
SET = 'room';
TKS('adobo', A(7) - 4, 'dams', 20, 1.35, 1.1);
SH('pandesal', A(8) - 4, [C(A(8) - 4, [RM + 0.95, 0.98, -0.05], [RM + 0.6, 0.78, -0.36], 34), C(at(8, 0.5), [RM + 0.85, 0.92, -0.15], [RM + 0.6, 0.78, -0.36], 30)]);
TKS('gutom', at(8, 0.5), 'dams', -10, 1.25, 1.05);
SET = 'house';
SH('liza', A(9) - 6, [C(A(9) - 6, [HS - 0.95, 1.3, 2.4], [HS - 0.95, 0.95, 0.1], 40), C(at(9, 0.45), [HS - 0.9, 1.25, 2.1], [HS - 0.95, 0.95, 0.1], 38)]);
TKS('exam', at(9, 0.45), 'liza', 18, 1.3, 1.1);
SET = 'room';
TKS('kuya', A(10) - 4, 'dams', -15, 1.3, 1.05);
SH('sold', A(11) - 4, [C(A(11) - 4, [RM + 1.45, 1.45, 1.6], [RM + 0.3, 0.95, -0.75], 40), C(at(11, 0.5), [RM + 1.15, 1.35, 1.2], [RM + 0.3, 0.95, -0.75], 38)]);
TKS('sold2', at(11, 0.5), 'dams', -30, 1.35, 1.0, { up: 0.1, dy: -0.08 });
// ================= 3 — the rain =================
SET = 'street';
const RIDE_Z = 0.9;
SH('ride', A(12) - 12, [C(A(12) - 12, [0, 1, 0], [0, 1, 0], 42)], { track: (f) => ({ c: 'dams', part: 'spine', lo: [0.3, 0.1, 0], off: [1.2 - 1.6 * win(f, A(12) - 12, Bn(12)), 0.35, 3.4], fov: 42 }), kicks: [[A(12) + 30, 0.006], [A(12) + 80, 0.006]] });
TKS('angtagal', A(13) - 8, 'customer', 25, 1.5, 1.2, { kicks: [[A(13) + 3, 0.015]] });
TKS('pasensya', A(14) - 4, 'dams', 215, 1.1, 0.95, { k: 1.2 });
SH('slip', A(15) - 6, [C(A(15) - 6, [0, 1, 0], [0, 1, 0], 42)], { track: (f) => ({ c: 'dams', part: 'spine', lo: [0.4, -0.1, 0], off: [1.6, 0.5, 3.3], fov: 42 }), kicks: [[at(15, 0.6), 0.03]] });
SH('down', at(15, 0.78), [C(at(15, 0.78), [ST + 4.7, 1.4, 3.9], [ST + 4.5, 0.15, 1.6], 40), C(A(16) - 10, [ST + 4.6, 1.1, 3.3], [ST + 4.5, 0.15, 1.6], 36)]);
// ================= 4 — the hospital =================
SET = 'hosp';
SH('wake', A(16) - 10, [C(A(16) - 10, [HO + 1.4, 1.75, 2.0], [HO - 0.4, 0.95, -0.7], 40), C(at(16, 0.6), [HO + 0.9, 1.5, 1.4], [HO - 0.4, 1.0, -0.8], 38)]);
SH('arm', at(16, 0.6), [C(at(16, 0.6), [HO + 0.7, 1.55, 1.0], [HO - 0.45, 1.0, -0.9], 40), C(A(17) - 4, [HO + 0.6, 1.5, 0.8], [HO - 0.45, 1.0, -0.9], 38)]);
TKS('paano', A(17) - 4, 'dams', 12, 1.3, 1.05);
SH('alone', A(18) - 4, [C(A(18) - 4, [HO + 1.6, 2.2, 1.7], [HO - 0.4, 0.95, -0.75], 44), C(A(19) - 4, [HO + 1.3, 2.0, 1.4], [HO - 0.4, 0.95, -0.75], 42)]);
SET = 'work';
SH('dishes', A(19) - 4, [C(A(19) - 4, [WK + 0.6, 1.75, 0.9], [WK - 1.0, 1.2, -0.8], 44), C(at(19, 0.48), [WK + 0.45, 1.7, 0.7], [WK - 1.0, 1.2, -0.8], 42)]);
SH('sack', at(19, 0.48), [C(at(19, 0.48), [WK - 0.7, 1.45, 2.4], [WK + 0.6, 1.05, -0.4], 42), C(A(20) - 4, [WK - 0.6, 1.4, 2.1], [WK + 0.0, 1.1, 0.3], 40)]);
TKS('susuko', A(20) - 4, 'damsPolo', 18, 1.35, 1.05, { kicks: [[at(20, 0.4), 0.012]] });
// ================= 5 — seven years =================
SET = 'room';
SH('years', A(21) - 10, [C(A(21) - 10, [RM + 1.6, 2.0, 2.4], [RM + 0.3, 1.0, -0.7], 42), C(at(22, 0.3), [RM + 1.1, 1.6, 1.6], [RM + 0.3, 0.95, -0.7], 38)]);
SH('kalyo', at(22, 0.3), [C(at(22, 0.3), [0, 1, 0], [0, 1, 0], 30)], { track: (f) => ({ c: 'damsPolo', part: 'hand', side: 1, lo: [0, 0, 0], off: [0.1, 0.38 - 0.06 * win(f, at(22, 0.3), at(22, 0.7)), 0.55 - 0.1 * win(f, at(22, 0.3), at(22, 0.7))], fov: 30 }) });
TKS('padala', at(22, 0.7), 'damsPolo', 10, 1.3, 1.1);
SH('sulat', A(23) - 4, [C(A(23) - 4, [RM + 0.5, 1.32, 0.12], [RM + 0.28, 0.76, -0.3], 34), C(at(23, 0.5), [RM + 0.45, 1.2, 0.0], [RM + 0.28, 0.76, -0.3], 30)]);
TKS('imbitasyon', at(23, 0.5), 'damsPolo', -12, 1.3, 1.05);
// ================= 6 — the graduation =================
SET = 'hall';
const DBACK = [HL + 2.0, 0, 6.0];
SH('hallwide', A(24) - 12, [C(A(24) - 12, [HL + 2.7, 1.95, 8.4], [HL + 0.3, 1.6, -3.0], 44), C(at(24, 0.5), [HL + 2.3, 1.85, 7.7], [HL + 0.3, 1.7, -3.0], 42)]);
TKS('kupas', at(24, 0.5), 'damsPolo', 165, 1.35, 1.1);
SH('emcee', A(25) - 6, [C(A(25) - 6, [HL - 0.6, 2.2, -0.6], [HL - 0.6, 1.9, -6.0], 44), C(A(26) - 6, [HL - 0.3, 2.2, -1.6], [HL - 0.1, 2.0, -6.0], 42)]);
TKS('medalya', A(26) - 4, 'lizaToga', 22, 1.35, 1.1);
TKS('nanayhall', A(27) - 4, 'nanay', 175, 1.3, 1.1);
TKS('pangarap', at(27, 0.45), 'lizaToga', -20, 1.3, 1.05);
TKS('damshear', at(27, 0.8), 'damsPolo', 170, 1.25, 1.05);
TKS('umakyat', A(28) - 4, 'lizaToga', 15, 1.25, 1.0);
SH('turn', A(29) - 6, [C(A(29) - 6, [HL + 0.9, 2.6, -4.4], [HL + 0.3, 0.7, 3.0], 50), C(at(29, 0.55), [HL + 0.7, 2.5, -4.0], [HL + 0.1, 0.8, 2.0], 48)]);
SH('steps', at(29, 0.55), [C(at(29, 0.55), [0, 1, 0], [0, 1, 0], 44)], { track: (f) => ({ c: 'damsPolo', part: 'spine', lo: [0, 0.2, 0], off: [-1.7, 0.6, 2.6], fov: 44 }) });
SH('isabit', A(30) - 4, [C(A(30) - 4, [HL + 1.75, 2.3, -1.4], [HL + 1.75, 1.95, -5.35], 44), C(at(30, 0.55), [HL + 1.75, 2.3, -1.9], [HL + 1.75, 2.0, -5.35], 40)]);
SH('palakpak', at(30, 0.55), [C(at(30, 0.55), [HL - 2.0, 3.0, -7.0], [HL + 0.2, 1.0, 1.0], 46), C(Bn(30) + 20, [HL - 2.2, 3.2, -7.3], [HL + 0.2, 1.0, 1.5], 48)], { fx: { warm: 0.2 } });
// ================= 7 — the envelope =================
const PD = [HL - 0.45, 0, -3.95], PL = [HL + 0.45, 0, -4.15], PN = [HL + 1.25, 0, -3.65];
SH('sobre', A(31) - 14, [C(A(31) - 14, [HL + 0.45, 1.7, 0.6], [HL + 0.45, 1.15, -4.0], 46), C(A(32) - 6, [HL + 0.4, 1.65, 0.0], [HL + 0.4, 1.15, -4.0], 44)]);
TKS('trabaho', A(32) - 4, 'lizaToga', -30, 1.3, 1.1);
SH('bayad', at(32, 0.6), [C(at(32, 0.6), [HL + 0.05, 1.45, -3.0], [HL + 0.0, 1.05, -4.05], 34), C(A(33) - 4, [HL + 0.05, 1.38, -3.2], [HL + 0.0, 1.05, -4.05], 30)]);
TKS('matanda', A(33) - 4, 'damsPolo', 45, 1.3, 1.05);
TKS('ikawnaman', A(34) - 4, 'nanay', -50, 1.35, 1.1);
TKS('breadwinner', A(35) - 4, 'lizaToga', -35, 1.3, 1.05);
SH('yakap', at(35, 0.72), [C(at(35, 0.72), [HL + 0.45, 1.7, 0.3], [HL + 0.45, 1.15, -3.95], 44), C(A(36) - 14, [HL + 0.45, 1.65, -0.4], [HL + 0.45, 1.15, -3.95], 42)]);
// ================= 8 — four years later =================
const DT = [HL + 1.2, SG, -5.5], NN = [HL - 0.25, 0, -3.5], LZ = [HL + 0.45, 0, -3.5];
SH('later', A(36) - 14, [C(A(36) - 14, [HL + 0.2, 2.5, 4.6], [HL + 0.6, 1.9, -5.5], 40), C(at(36, 0.5), [HL + 0.6, 2.25, 0.6], [HL + 1.0, 2.0, -5.5], 38)]);
TKS('dtoga', at(36, 0.5), 'damsToga', 10, 1.6, 1.2, { up: 0.1 });
SH('unahan', A(37) - 4, [C(A(37) - 4, [HL - 0.9, 2.5, -5.7], [HL + 0.1, 1.3, -3.4], 40), C(A(38) - 4, [HL - 0.8, 2.4, -5.5], [HL + 0.1, 1.3, -3.4], 36)]);
TKS('parasainyo', A(38) - 4, 'damsToga', 15, 1.3, 1.05);
SH('baba', A(39) - 6, [C(A(39) - 6, [0, 1, 0], [0, 1, 0], 44)], { track: (f) => ({ c: 'damsToga', part: 'spine', lo: [0, 0.2, 0], off: [1.4, 1.5, 2.6], fov: 44 }) });
SH('salamat', A(40) + 4, [C(A(40) + 4, [HL + 0.0, 1.9, -1.5], [HL + 0.7, 1.35, -3.5], 40), C(at(40, 0.55), [HL - 0.1, 2.0, -1.2], [HL + 0.7, 1.35, -3.5], 42), C(TOTAL - 1, [HL + 0.5, 6.2, 5.0], [HL + 0.2, 1.4, -4.5], 46)], { fx: { warm: 0.22 } });

const LIGHT = { room: ['night', [RM, 0, 0], 5], house: ['night', [HS, 0, 0], 5], street: ['storm', [ST, 0, 1], 12], hosp: ['hosp', [HO, 0, 0], 5], work: ['lab', [WK, 0, 0], 5], hall: ['hall', [HL, 0, -2], 14] };
SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; const L = LIGHT[s.set]; s.light = L[0]; s.at = L[1]; s.span = L[2]; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(6) - 10, 'whip'], [A(9) - 6, 'whip'], [A(12) - 12, 'zoom'], [at(15, 0.6), 'punch'], [A(16) - 10, 'iris'], [A(19) - 4, 'whip'], [A(21) - 10, 'zoom'], [A(24) - 12, 'iris'], [A(31) - 14, 'zoom'], [A(36) - 14, 'iris']];
export const lookAt = (f) => ({ flash: Math.max(0, 1 - Math.abs(f - at(15, 0.6)) / 5) * 0.5 });

// ---- the motorbike (street) ----
const SLIP = at(15, 0.6);
const bike = (f) => {
  if (f < A(15) - 6) { const x = lerp(ST - 12, ST + 3, ss(win(f, A(12) - 12, Bn(12)))); return { x, z: RIDE_Z, rz: 0, rider: true }; }
  if (f < SLIP) { const x = lerp(ST - 9, ST + 0.2, win(f, A(15) - 6, SLIP)); return { x, z: RIDE_Z, rz: 0.08 * Math.sin(f * 0.9) * win(f, SLIP - 12, SLIP), rider: true }; }
  const t = win(f, SLIP, SLIP + 24), e = 1 - (1 - t) * (1 - t);
  return { x: lerp(ST + 0.2, ST + 2.4, e), z: RIDE_Z + 0.15 * e, rz: lerp(0, 1.42, ss(win(f, SLIP, SLIP + 10))), rider: false };
};
export const worldAt = (f) => {
  const S = shotAt(f), b = bike(f);
  return {
    rain: S.set === 'street' ? 1 : 0,
    letter: S.set === 'room' && f >= A(23) - 6 && f < at(23, 0.5),
    coins: S.set === 'room' && f < A(21) - 10 ? true : S.set === 'room' ? true : true,
    motor: S.set === 'street' ? [b.x - ST, 0, b.z, 90, 0, b.rz] : [-1.5, 0, -0.6, 90, 0, 0],
    lampK: S.set === 'room' ? 1.0 : 1,
  };
};

// ---- the hall crowd ----
const SEATS = []; for (let r = 0; r < 3; r++) for (const c of [1, 2, 3, 6, 7, 8]) { if (r === 0 && c === 3) continue; SEATS.push([HL - 4.5 + c, -2.6 + r * 1.1]); }
const NSEAT = [HL - 1.5, -2.6];
const crowd = (f, o = {}) => SEATS.slice(0, 16).map(([x, z], i) => {
  const c = { c: 'x' + i, x, y: 0, z: z - 0.03, ry: 180, mode: 'sit', seatH: 0.46, seed: i * 3 + 1, ex: o.ex || 'smile', head: [6 * Math.sin(f * 0.02 + i), -4, 0] };
  if (o.turn) { const k = ss(win(f, o.turn, o.turn + 16 + (i % 5) * 3)); const side = x > HL ? -1 : 1; c.ry = 180 + side * 30 * k; c.head = [side * 75 * k, -2, 0]; c.ex = 'shock'; }
  if (o.stand) { const k = f >= o.stand + (i % 6) * 3; if (k) { c.mode = 'stand'; c.z = z - 0.32; c.armL = 'clap'; c.armR = 'clap'; c.ex = i % 3 ? 'grin' : 'moved'; c.head = [0, 6, 0]; } }
  if (o.clap) { c.armL = 'clap'; c.armR = 'clap'; c.ex = 'grin'; }
  return c;
});

// ---------------- actors ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const T = (c) => talking(c, f);
  const breath = (s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];

  if (set === 'room') {
    const polo = f >= A(21) - 10, c = polo ? 'damsPolo' : 'dams';
    const d = add({ c, x: RM + 0.35, y: 0, z: -0.85, ry: 0, mode: 'sit', seatH: 0.46, seed: 2, talk: T(c), head: breath(1) });
    if (!polo) {
      const onPhone = f >= A(6) - 10 && f < Bn(10) + 12;
      if (f < A(3) - 4) { d.armR = 'count'; d.armL = 'counter'; d.ex = 'sad'; d.head = [0, -24, 0]; d.gaze = [0, -0.6]; d.bow = 0.12; }
      else if (f < A(4) - 6) { d.armR = 'count'; d.armL = 'counter'; d.ex = 'smile'; d.head = [4, -6, 4]; }
      else if (f < A(6) - 10) { d.armL = 'counter'; d.armR = 'relax'; d.ex = 'sad'; d.head = [-28, 8, 0]; d.gaze = [-0.4, 0.2]; }
      else if (onPhone) {
        d.armR = 'phone'; d.armL = 'counter';
        d.ex = f < A(8) - 4 ? 'smile' : f < A(9) - 6 ? 'sad' : f < A(10) - 4 ? 'warm' : 'proud';
        if (f >= at(8, 0.5) && f < A(9) - 6) { d.head = [0, -15, 0]; d.gaze = [0.1, -0.5]; }
        if (f >= A(7) && f <= Bn(7)) d.head = [6 * Math.sin(f * 0.15), 4, 5];
        if (f >= A(10) && f <= Bn(10)) { d.head = [0, 6, 0]; d.armL = 'chest'; }
        add({ p: 'phone', on: c, part: 'hand', side: 1, off: [-0.02, 0.0, 0.02], ry: 90, follow: true });
      } else { d.armR = 'counter'; d.armL = 'counter'; d.ex = 'sad'; d.head = [0, -20, 0]; d.gaze = [0, -0.6]; d.bow = 0.15 * ss(win(f, A(11), at(11, 0.4)));
        if (f > at(11, 0.6)) { d.head = [-35, 10, 0]; d.gaze = [-0.4, 0.2]; d.bow = 0.05; } }
    } else {
      if (f < at(22, 0.7)) { d.armR = 'count'; d.armL = 'counter'; d.ex = 'warm'; d.head = [0, -18, 0]; d.gaze = [0, -0.5]; }
      else if (f < A(23) - 4) { d.armR = 'counter'; d.armL = 'counter'; d.ex = 'smile'; d.head = [4, 0, 4]; }
      else if (f < at(23, 0.5)) { d.armR = f > at(23, 0.3) ? 'reach' : 'counter'; d.armL = 'counter'; d.ex = 'shock'; d.head = [0, -14, 0]; d.gaze = [0, -0.5]; d.bow = 0.1; }
      else { d.armR = 'hold'; d.armL = 'hold'; d.ex = 'moved'; d.head = [0, -12, 0]; d.gaze = [0, -0.4];
        add({ p: 'env', on: c, part: 'hand', side: 1, off: [-0.06, 0.02, 0.05], rx: -0.9, follow: true }); }
    }
    return L;
  }
  if (set === 'house') {
    const N = add({ c: 'nanay', x: HS - 1.3, y: 0, z: 0.08, ry: 8, mode: 'sit', seatH: 0.44, seed: 4, talk: T('nanay'), ex: 'sad', head: breath(2), armL: 'relax' });
    const Lz = add({ c: 'liza', x: HS - 0.65, y: 0, z: 0.08, ry: -8, mode: 'sit', seatH: 0.44, seed: 6, talk: T('liza'), ex: 'smile', head: [-25, 0, 0], armL: 'relax', armR: 'relax' });
    if (f < A(9) - 6) { N.armR = 'phone'; add({ p: 'phone', on: 'nanay', part: 'hand', side: 1, off: [-0.02, 0, 0.02], ry: 90, follow: true }); }
    else { N.armR = 'relax'; N.ex = 'warm'; N.head = [22, 0, 0]; Lz.armR = 'phone'; Lz.armL = 'open'; Lz.ex = f > A(9) + 30 ? 'grin' : 'smile'; Lz.head = [4 * Math.sin(f * 0.2), 5, 6];
      add({ p: 'phone', on: 'liza', part: 'hand', side: 1, off: [-0.02, 0, 0.02], ry: 90, follow: true }); }
    return L;
  }
  if (set === 'street') {
    const b = bike(f);
    const cust = add({ c: 'customer', x: ST + 0.3, y: 0.15, z: -3.35, ry: 0, seed: 9, talk: T('customer'), ex: 'stern', armL: 'hips', armR: f >= A(13) && f < Bn(13) ? 'point' : 'hips', head: breath(3) });
    if (S.id === 'angtagal' || S.id === 'pasensya') {
      const dm = add({ c: 'dams', x: ST + 0.3, y: 0.15, z: -2.45, ry: 180, seed: 2, talk: T('dams'), ex: f < A(14) ? 'sad' : 'shy', armR: f < at(13, 0.7) ? 'offer' : 'relax', armL: 'relax', head: [0, f < A(14) ? -8 : -12, 0], bow: f >= A(14) && f < at(14, 0.6) ? 0.3 * Math.sin(Math.PI * win(f, A(14), at(14, 0.6))) : 0 });
      if (f < at(13, 0.7)) add({ p: 'sack', on: 'dams', part: 'hand', side: 1, off: [0, -0.14, 0], s: 0.38 });
      else add({ p: 'sack', on: 'customer', part: 'hand', side: -1, off: [0, -0.14, 0], s: 0.38 });
      if (f >= at(13, 0.7)) cust.armL = 'hold';
      return L;
    }
    if (b.rider || f < SLIP + 4) {
      const r = (b.rz * D) | 0;
      add({ c: 'dams', x: b.x - 0.2, y: 0, z: b.z, ry: 90, mode: 'sit', seatH: 0.78, armR: 'reach', armL: 'reach', ex: f > SLIP - 12 ? 'shock' : 'sad', seed: 2, lean: 0.25, head: [0, 8, -r] });
    } else {
      const t = win(f, SLIP + 4, SLIP + 20), e = 1 - (1 - t) * (1 - t);
      add({ c: 'dams', x: lerp(b.x + 0.3, ST + 5.4, e), y: lerp(0.6, 0.12, e), z: lerp(RIDE_Z, 1.6, e), ry: 90, rx: lerp(-30, -88, e), mode: 'stand', armR: e > 0.9 ? 'down' : 'open', armL: e > 0.9 ? 'down' : 'open', ex: f > SLIP + 40 ? 'sad' : 'shock', seed: 2, head: [0, 0, 0], blink: f > SLIP + 50 ? 1 : undefined });
      
    }
    return L;
  }
  if (set === 'hosp') {
    const d = add({ c: 'dams', x: HO - 0.4, y: 0, z: -0.95, ry: 0, mode: 'sit', seatH: 0.64, straight: true, lean: -0.12, seed: 2, talk: T('dams'), ex: 'sad', head: breath(1), armL: 'relax', armR: 'relax' });
    if (f < at(16, 0.35)) { d.blink = f < at(16, 0.15) ? 1 : undefined; d.head = [0, -5, 0]; }
    if (f >= at(16, 0.6) && f < A(17)) { d.head = [-30, -25, 0]; d.gaze = [-0.5, -0.6]; }
    if (f >= A(17) - 4) { d.ex = 'cry'; d.head = [0, -10, 0]; }
    if (f >= A(18) - 4) { d.armR = 'face'; d.bow = 0.25; d.head = [0, -20, 0]; }
    add({ p: 'band', on: 'dams', part: 'el', side: -1, off: [0, 0, 0], follow: true });
    return L;
  }
  if (set === 'work') {
    if (S.id === 'dishes') {
      add({ c: 'damsPolo', x: WK - 1.0, y: 0, z: -0.62, ry: 180, seed: 2, ex: 'stern', armR: 'wipe', armL: 'counter', head: [8 * Math.sin(f * 0.07), -25, 0], bow: 0.12 });
      return L;
    }
    const w = path(f, at(19, 0.48), A(20) - 6, [[WK + 1.3, 0, -0.6], [WK + 0.4, 0, 0.3], [WK - 0.2, 0, 0.9]], 0.95);
    if (f >= A(20) - 6) w.ry = lerp(w.ry, 0, ss(win(f, A(20) - 6, A(20) + 8)));
    const carrying = f < A(20) + 10;
    const d = add({ c: 'damsPolo', ...w, seed: 2, talk: T('damsPolo'), ex: f >= A(20) - 4 ? 'stern' : 'sad', armR: carrying ? 'carry' : 'chest', armL: carrying ? undefined : 'relax', head: f >= A(20) ? [0, 4, 0] : [0, -6, 0], lean: carrying ? 0.12 : 0 });
    if (carrying) add({ p: 'sack', on: 'damsPolo', part: 'sh', side: 1, off: [0.02, 0.17, -0.02], ry: 90, follow: true, s: 0.85 });
    else add({ p: 'sack', at: [WK - 0.45, 0, 1.05], ry: 30 });
    if (!carrying) d.armL = 'hips';
    return L;
  }
  // ---------------- hall ----------------
  if (f < A(31) - 14) {
    // ceremony (lines 24–30)
    const turnF = A(29) - 4, standF = at(30, 0.55);
    for (const c of crowd(f, { turn: f < standF ? turnF : 0, stand: standF, ex: 'smile' })) add(c);
    const nan = add({ c: 'nanay', x: NSEAT[0], y: 0, z: NSEAT[1] - 0.03, ry: 180, mode: 'sit', seatH: 0.46, seed: 4, ex: f >= A(26) ? 'moved' : 'smile', head: breath(2), armL: 'chest', armR: 'relax' });
    if (f >= standF + 6) { nan.mode = 'stand'; nan.z = NSEAT[1] - 0.32; nan.armL = 'clap'; nan.armR = 'clap'; }
    // Liza
    let lz;
    if (f < A(25) + 10) lz = { x: HL - 1.6, y: SG, z: -6.4, ry: 15, mode: 'stand' };
    else if (f < at(29, 0.55)) { lz = path(f, A(25) + 10, Bn(25) + 15, [[HL - 1.6, SG, -6.4], [HL, SG, -6.05]], 0.9); if (f > Bn(25) + 10) lz.ry = lerp(lz.ry, 0, ss(win(f, Bn(25) + 10, Bn(25) + 24))); }
    else { lz = path(f, at(29, 0.55), A(30) - 2, [[HL, SG, -6.05], [HL + 0.8, SG, -5.55], [HL + 1.35, SG, -5.35]], 0.9); if (f >= A(30) - 2) lz.ry = lerp(90, 60, ss(win(f, A(30) - 2, A(30) + 10))); }
    const L_ = add({ c: 'lizaToga', ...lz, seed: 6, talk: T('lizaToga'), ex: f < A(26) ? 'smile' : f < A(28) ? 'moved' : f < A(30) ? 'cry' : 'moved', armL: lz.moving ? undefined : 'relax', armR: lz.moving ? undefined : 'relax', head: breath(5) });
    if (f >= A(26) && f < at(29, 0.55)) { L_.armL = 'counter'; L_.armR = f >= A(27) && f < Bn(27) ? 'chest' : f >= A(28) ? 'open' : 'counter'; }
    const handoff = at(30, 0.3);
    if (f >= A(30) - 2 && f < handoff + 10) { const k = ss(win(f, A(30) + 6, handoff - 6)); L_.armR = k > 0.5 ? 'holdHi' : 'hold'; L_.armL = k > 0.5 ? 'holdHi' : 'hold'; }
    if (f >= A(30) - 2 && f < handoff) add({ p: 'medal', on: 'lizaToga', part: 'hand', side: 1, off: [0.05, -0.06, 0.05], follow: true });
    // Dams
    let dm;
    if (f < Bn(28) - 20) dm = { ...{ x: DBACK[0], y: 0, z: DBACK[2] }, ry: 190, mode: 'stand' };
    else if (f < at(29, 0.55)) dm = path(f, Bn(28) - 20, at(29, 0.55), [DBACK, [HL, 0, 5.6], [HL, 0, 2.0]], 1.05);
    else { dm = path(f, at(29, 0.55), A(30) + 6, [[HL + 3.0, 0, -3.3], [HL + 4.0, 0, -3.6], [HL + 4.0, SG, -5.1], [HL + 2.1, SG, -5.35]], 1.0); if (f >= A(30) + 6) dm.ry = lerp(-90, -60, ss(win(f, A(30) + 6, A(30) + 18))); }
    const Dd = add({ c: 'damsPolo', ...dm, seed: 2, ex: f < A(26) ? 'shy' : f < A(28) ? 'moved' : f < A(30) ? 'cry' : 'moved', armL: dm.moving ? undefined : 'relax', armR: dm.moving ? undefined : 'relax', head: dm.moving ? [0, -6, 0] : breath(1) });
    if (!dm.moving && f < A(28)) { Dd.armL = 'cross'; Dd.armR = 'cross'; Dd.head = [0, 4, 0]; }
    if (f >= A(28) && f < Bn(28) - 20) { Dd.armR = 'mouth'; Dd.ex = 'cry'; }
    if (f >= A(30) + 6 && f < handoff + 12) Dd.bow = 0.25 * Math.sin(Math.PI * win(f, A(30) + 10, handoff + 12));
    if (f >= handoff) add({ p: 'medal', on: 'damsPolo', part: 'neck', off: [0, -0.2, 0.11], follow: true });
    if (f >= standF) { Dd.armR = 'chest'; Dd.armL = 'relax'; Dd.head = [-20, 4, 0]; L_.armR = 'clap'; L_.armL = 'clap'; L_.ex = 'grin'; }
    return L;
  }
  if (f < A(36) - 14) {
    // after the ceremony (lines 31–35)
    const Dd = add({ c: 'damsPolo', x: PD[0], y: 0, z: PD[2], ry: 55, seed: 2, talk: T('damsPolo'), ex: f < A(33) ? 'warm' : f < A(34) ? 'shock' : f < A(35) ? 'moved' : 'cry', armL: 'relax', armR: 'relax', head: breath(1) });
    const Lz = add({ c: 'lizaToga', x: PL[0], y: 0, z: PL[2], ry: -50, seed: 6, talk: T('lizaToga'), ex: f < A(35) ? 'warm' : 'moved', armL: 'relax', armR: 'relax', head: breath(5) });
    const Nn = add({ c: 'nanay', x: PN[0], y: 0, z: PN[2], ry: -75, seed: 4, talk: T('nanay'), ex: 'moved', armL: 'chest', armR: 'relax', head: breath(2) });
    const give = at(32, 0.7);
    if (f < give) { Lz.armR = f >= A(31) + 10 ? 'offer' : 'hold'; add({ p: 'env', on: 'lizaToga', part: 'hand', side: 1, off: [0.0, 0.0, 0.06], rx: -1.2, follow: true }); }
    else if (f < at(35, 0.72)) { Dd.armR = 'hold'; Dd.armL = 'hold'; Dd.head = [0, -15, 0]; add({ p: 'env', on: 'damsPolo', part: 'hand', side: 1, off: [-0.06, 0.02, 0.05], rx: -0.9, follow: true }); }
    if (f >= A(34) && f < at(35, 0.72)) { Nn.armR = 'reach'; Dd.head = [25, 0, 0]; }
    if (f >= at(35, 0.72)) { Dd.armL = 'hug'; Dd.armR = 'hug'; Lz.armL = 'hug'; Lz.armR = 'hug'; Nn.armR = 'hug'; Nn.armL = 'hug'; Dd.ex = 'moved'; Lz.ex = 'moved';
      Dd.x = PD[0] + 0.2; Lz.x = PL[0] - 0.15; Nn.x = PN[0] - 0.3; Nn.z = PN[2] - 0.1; }
    add({ p: 'medal', on: 'damsPolo', part: 'neck', off: [0, -0.2, 0.11], follow: true });
    return L;
  }
  // four years later (lines 36–40)
  for (const c of crowd(f, { clap: f >= at(36, 0.4), stand: A(40) })) add(c);
  const hugF = A(40) + 4;
  let dm;
  if (f < A(39) - 6) dm = { x: DT[0], y: DT[1], z: DT[2], ry: 0, mode: 'stand' };
  else if (f < hugF) dm = path(f, A(39) - 6, hugF, [DT, [HL + 3.5, SG, -5.35], [HL + 4.0, SG, -5.1], [HL + 4.0, 0, -3.6], [HL + 1.05, 0, -3.45]], 1.05);
  else dm = { x: HL + 1.05, y: 0, z: -3.45, ry: -90, mode: 'stand' };
  const Dd = add({ c: 'damsToga', ...dm, seed: 2, talk: T('damsToga'), ex: f < A(38) ? 'proud' : 'moved', armL: dm.moving ? undefined : 'relax', armR: dm.moving ? undefined : 'holdHi', head: breath(1) });
  if (f < A(39) - 6) add({ p: 'diploma', on: 'damsToga', part: 'hand', side: 1, off: [0, 0.02, 0.04], follow: true });
  if (f >= A(37) - 4 && f < A(39) - 6) { Dd.head = [-14, -10, 0]; Dd.gaze = [-0.3, -0.4]; }
  const turnK = ss(win(f, hugF - 30, hugF));
  const Nn = add({ c: 'nanay', x: NN[0], y: 0, z: NN[2], ry: lerp(180, 120, turnK), seed: 4, ex: 'moved', armL: 'clap', armR: 'clap', head: [0, 10, 0] });
  const Lz = add({ c: 'lizaWork', x: LZ[0], y: 0, z: LZ[2], ry: lerp(180, 110, turnK), seed: 6, ex: f < A(38) ? 'grin' : 'moved', armL: 'clap', armR: 'clap', head: [0, 10, 0] });
  if (f >= hugF) { Dd.armL = 'hug'; Dd.armR = 'hug'; Dd.ex = 'moved'; Nn.armL = 'hug'; Nn.armR = 'hug'; Lz.armL = 'hug'; Lz.armR = 'hug'; Nn.x = HL + 0.4; Nn.z = -3.15; Nn.ry = 120; Lz.x = HL + 0.45; Lz.z = -3.8; Lz.ry = 60; Dd.x = HL + 0.95; Nn.head = [0, 6, 0]; Lz.head = [0, 6, 0]; }
  return L;
};
