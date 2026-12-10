// "Ang Payong": shots, cameras, 3D actors, props. Line frames come from timing.js (assemble.py), 30 fps.
import { ss, win, clamp, lerp } from './engine.js';
import { LT, TOTAL as TT } from './timing.js';
import { X } from './world.js';

export const TOTAL = TT;
const A = (id) => LT[id][0], Bn = (id) => LT[id][1];
const at = (id, t) => Math.round(A(id) + (Bn(id) - A(id)) * t);
const SPK = { 3: 'C', 10: 'C', 19: 'C', 33: 'C', 4: 'M', 9: 'M', 13: 'M', 16: 'M', 18: 'M', 20: 'M', 23: 'M', 28: 'M', 30: 'M', 34: 'M', 38: 'M', 15: 'E', 27: 'E', 29: 'E', 31: 'E', 37: 'E', 12: 'J' };
const GRP = { mika: 'M', mikaDate: 'M', mikaHome: 'M', mikaW: 'M', carlo: 'C', ely: 'E', joyce: 'J' };
const talking = (c, f) => { const g = GRP[c]; for (const k in SPK) if (SPK[k] === g && f >= LT[k][0] && f <= LT[k][1]) return f; return false; };
const D = 180 / Math.PI;
const face = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * D;
const C = (f, pos, look, fov = 38) => ({ f, pos, look, fov });
const RM = X.room, ST = X.street, RS = X.resto, OF = X.office, ML = X.mall;
const SHOTS_ = [];
const SH = (id, a, set, light, cam, o = {}) => SHOTS_.push({ id, a, set, light, cam, ...o });
const TKS = (id, a, set, light, c, yaw, d0, d1, o = {}) => { const sh = { id, a, set, light, cam: [C(a, [0, 1, 0], [0, 1, 0], o.fov || 32)], ...o };
  sh.track = (f) => { const t = ss(win(f, sh.a, sh.b)), d = lerp(d0, d1, t) * (o.k ?? 1.45), r = yaw / D; return { c, part: 'head', lo: [0, o.dy ?? -0.04, 0], off: [Math.sin(r) * d, o.up ?? 0.04, Math.cos(r) * d], fov: o.fov || 32 }; };
  SHOTS_.push(sh); };
const path = (f, fa, fb, pts, strideM = 1.1) => {
  const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); segs.push(d); L += d; }
  const t = ss(win(f, fa, fb)), s = t * L; let acc = 0, i = 0; while (i < segs.length - 1 && acc + segs[i] < s) { acc += segs[i]; i++; }
  const u = segs[i] ? (s - acc) / segs[i] : 0, a = pts[i], b = pts[i + 1] || a;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), ry: face(a, b), mode: f > fa && f < fb ? 'walk' : 'stand', phase: s / strideM, moving: f > fa && f < fb };
};
const G = 0.15;
const breath = (f, s) => [5 * Math.sin(f * 0.023 + s), 3 * Math.sin(f * 0.017 + s * 2), 0];

// ===== 1 — rain, the waiting shed =====
const SHED = [ST + 4.5, G, -2.75];
SH('open', 0, 'street', 'storm', [C(0, [ST + 3.0, 4.2, 5.5], [ST + 4.5, 1.0, -2.6], 44), C(A(2) - 12, [ST + 4.0, 1.6, 1.6], [ST + 4.5, 1.2, -2.6], 40)], { rain: 1 });
// ===== 2 — love (day street) =====
const PC = [ST - 0.3, G, -2.3], PM = [ST + 0.35, G, -2.3];
SH('love', A(2) - 12, 'street', 'day', [C(A(2) - 12, [0, 1, 0], [0, 1, 0], 40)], { fx: { warm: 0.22 }, track: (f) => ({ c: 'carlo', part: 'spine', lo: [0.3, 0.15, 0], off: [2.0 - 0.6 * win(f, A(2), A(3)), 0.3, 1.9 - 0.3 * win(f, A(2), A(3))], fov: 40 }) });
TKS('ikawlang', A(3) - 4, 'street', 'day', 'carlo', 55, 1.35, 1.1, { fx: { warm: 0.2 } });
TKS('corny', A(4) - 4, 'street', 'day', 'mikaHome', -55, 1.3, 1.05, { fx: { warm: 0.2 } });
SH('resto', A(5) - 8, 'resto', 'resto', [C(A(5) - 8, [RS + 0.0, 1.6, 2.4], [RS, 0.95, -0.7], 40), C(at(5, 0.5), [RS + 0.0, 1.4, 1.6], [RS, 0.95, -0.8], 38)]);
TKS('wait', at(5, 0.5), 'resto', 'resto', 'mikaDate', 10, 1.3, 1.05);
SH('empty', A(6) - 6, 'resto', 'resto', [C(A(6) - 6, [RS + 0.55, 1.15, 1.2], [RS, 0.9, -0.9], 38), C(A(7) - 14, [RS + 0.45, 1.1, 0.95], [RS, 0.9, -0.9], 34)]);
// ===== 3 — the first wound (Mika's apartment, morning) =====
const RMk = [RM + 0.15, 0, 0.25], RCa = [RM + 0.95, 0, 0.75];
SH('phone', A(7) - 14, 'room', 'lab', [C(A(7) - 14, [RM + 0.75, 1.55, 2.1], [RM + 0.15, 1.1, 0.25], 40), C(A(8) - 6, [RM + 0.55, 1.5, 1.5], [RM + 0.15, 1.15, 0.25], 36)]);
SH('msg', A(8) - 6, 'room', 'lab', [C(A(8) - 6, [0, 1, 0], [0, 1, 0], 30)], { track: (f) => ({ c: 'mikaHome', part: 'hand', side: 1, lo: [0, 0.02, 0], off: [0.02, 0.08, 0.42 - 0.08 * win(f, A(8) - 6, Bn(8))], fov: 30 }) });
TKS('sino', A(9) - 4, 'room', 'lab', 'mikaHome', 30, 1.35, 1.1);
TKS('pangako', A(10) - 4, 'room', 'lab', 'carlo', -150, 1.35, 1.1);
SH('patawad', A(11) - 4, 'room', 'lab', [C(A(11) - 4, [RM + 1.8, 1.7, 0.15], [RM + 0.3, 1.3, 0.3], 40), C(A(12) - 14, [RM + 1.6, 1.68, 0.2], [RM + 0.3, 1.32, 0.3], 36)]);
// ===== 4 — the warning (office) =====
const MD = [OF, 0, -0.55], JO = [OF - 0.8, 0, -0.1], ELD = [OF + 1.8, 0, -1.45];
SH('office', A(12) - 14, 'office', 'lab', [C(A(12) - 14, [OF - 0.2, 1.6, 2.4], [OF - 0.3, 1.0, -0.4], 42), C(at(12, 0.45), [OF - 0.3, 1.5, 1.8], [OF - 0.35, 1.05, -0.35], 40)]);
TKS('joyce', at(12, 0.45), 'office', 'lab', 'joyce', 35, 1.3, 1.1);
TKS('naniniwala', A(13) - 4, 'office', 'lab', 'mika', -15, 1.3, 1.05);
SH('elylook', A(14) - 4, 'office', 'lab', [C(A(14) - 4, [OF + 0.7, 1.45, 0.7], [OF + 1.8, 1.1, -1.4], 40), C(at(14, 0.55), [OF + 0.9, 1.42, 0.4], [OF + 1.8, 1.12, -1.4], 36)]);
TKS('ely', at(14, 0.55), 'office', 'lab', 'ely', -20, 1.3, 1.05);
TKS('kape', A(15) - 4, 'office', 'lab', 'ely', -45, 1.35, 1.1);
TKS('salamat', A(16) - 4, 'office', 'lab', 'mika', 45, 1.3, 1.05);
// ===== 5 — the second wound (mall) =====
const MM = [ML + 1.6, 0, 1.6];
SH('mall', A(17) - 18, 'mall', 'lab', [C(A(17) - 18, [ML + 2.6, 1.65, 3.6], [ML - 4.5, 1.2, -2.0], 44), C(at(17, 0.6), [ML + 2.4, 1.6, 3.2], [ML - 1.2, 1.2, -1.9], 42)]);
TKS('carlomall', at(17, 0.6), 'mall', 'lab', 'carlo', 40, 1.4, 1.15);
TKS('carloq', A(18) - 4, 'mall', 'lab', 'mika', 215, 1.3, 1.1, { kicks: [[A(18) + 2, 0.015]] });
SH('cold', A(19) - 4, 'mall', 'lab', [C(A(19) - 4, [ML + 0.6, 1.55, 0.2], [ML - 0.35, 1.4, -1.9], 36), C(A(20) - 4, [ML + 0.5, 1.55, 0.0], [ML - 0.35, 1.4, -1.9], 34)]);
TKS('kulang', A(20) - 4, 'mall', 'lab', 'mika', 205, 1.25, 1.0);
SH('ulan', A(21) - 8, 'street', 'storm', [C(A(21) - 8, [0, 1, 0], [0, 1, 0], 40)], { rain: 1, track: (f) => ({ c: 'mika', part: 'spine', lo: [0, 0.2, 0], off: [-1.4, 0.3, 2.4], fov: 40 }) });
// ===== 6 — the darkest days (apartment, night) =====
SH('dark', A(22) - 12, 'room', 'night', [C(A(22) - 12, [RM + 1.45, 1.7, 1.8], [RM + 0.25, 0.85, -0.7], 42), C(A(23) - 4, [RM + 1.1, 1.5, 1.2], [RM + 0.3, 0.85, -0.7], 38)]);
TKS('mahalin', A(23) - 4, 'room', 'night', 'mikaHome', 12, 1.25, 1.0);
SH('cupdoor', A(24) - 10, 'room', 'lab', [C(A(24) - 10, [RM + 0.95, 0.75, 1.55], [RM + 1.45, 0.1, 0.75], 36), C(at(24, 0.5), [RM + 0.95, 0.65, 1.4], [RM + 1.45, 0.1, 0.75], 32)], { cupDoor: 1 });
SH('cuppick', at(24, 0.5), 'room', 'lab', [C(at(24, 0.5), [RM + 0.6, 1.05, 2.7], [RM + 1.2, 0.8, 0.6], 42), C(A(25) - 8, [RM + 0.7, 1.15, 2.4], [RM + 1.15, 0.95, 0.6], 40)], { cupDoor: 1 });
// ===== 7 — rising again =====
SH('rise', A(25) - 8, 'office', 'lab', [C(A(25) - 8, [OF + 0.1, 1.4, 1.5], [OF, 1.05, -0.55], 40), C(at(25, 0.55), [OF + 0.05, 1.35, 1.2], [OF, 1.1, -0.55], 36)], { deskCup: 1 });
SH('elysmile', at(25, 0.55), 'office', 'lab', [C(at(25, 0.55), [OF + 0.9, 1.42, 0.4], [OF + 1.8, 1.15, -1.4], 36), C(A(26) - 10, [OF + 1.05, 1.4, 0.15], [OF + 1.8, 1.15, -1.4], 32)], { deskCup: 1 });
SH('shed', A(26) - 10, 'street', 'storm', [C(A(26) - 10, [ST + 6.6, 1.6, 2.6], [ST + 4.5, 1.1, -2.7], 42), C(A(27) - 4, [ST + 5.8, 1.45, 1.4], [ST + 4.5, 1.15, -2.7], 40)], { rain: 1 });
TKS('payong', A(27) - 4, 'street', 'storm', 'ely', 15, 1.4, 1.15, { rain: 1, up: -0.22, dy: 0.04 });
TKS('ikaw', A(28) - 4, 'street', 'storm', 'mika', 15, 1.3, 1.05, { rain: 1 });
TKS('sanay', A(29) - 4, 'street', 'storm', 'ely', 15, 1.3, 1.05, { rain: 1, up: -0.22, dy: 0.04 });
TKS('kape2', A(30) - 4, 'street', 'storm', 'mika', 15, 1.25, 1.0, { rain: 1 });
SH('nandito', A(31) - 4, 'street', 'storm', [C(A(31) - 4, [ST + 4.3, 1.5, 0.6], [ST + 4.3, 1.25, -2.5], 40), C(A(32) - 14, [ST + 4.3, 1.45, 0.2], [ST + 4.3, 1.25, -2.5], 36)], { rain: 1 });
// ===== 8 — Carlo comes back (street, grey day) =====
const CB = [ST - 1.2, G, -2.5], MB = [ST - 0.45, G, -2.5];
SH('balik', A(32) - 14, 'street', 'gloom', [C(A(32) - 14, [ST + 1.5, 1.6, 2.2], [ST - 1.0, 1.1, -2.5], 42), C(A(33) - 6, [ST + 0.6, 1.5, 1.2], [ST - 0.8, 1.15, -2.5], 40)]);
TKS('please', A(33) - 4, 'street', 'gloom', 'carlo', 55, 1.3, 1.05);
TKS('hindina', A(34) - 4, 'street', 'gloom', 'mika', -50, 1.3, 1.05);
SH('palayo', A(35) - 4, 'street', 'gloom', [C(A(35) - 4, [ST - 1.6, 1.7, 1.6], [ST + 0.5, 1.1, -2.5], 42), C(A(36) - 16, [ST - 1.4, 1.9, 2.2], [ST + 2.5, 1.1, -2.5], 44)]);
// ===== 9 — true love =====
SH('isangtaon', A(36) - 16, 'street', 'storm', [C(A(36) - 16, [ST + 1.0, 2.2, 3.0], [ST + 3.0, 1.2, -2.4], 42), C(A(37) - 6, [ST + 2.8, 1.6, 0.9], [ST + 4.2, 1.25, -2.5], 40)], { rain: 1, fx: { warm: 0.2 } });
TKS('habambuhay', A(37) - 4, 'street', 'storm', 'ely', 15, 1.35, 1.1, { up: -0.22, dy: 0.04, rain: 1, fx: { warm: 0.2 } });
TKS('oo', A(38) - 4, 'street', 'storm', 'mikaW', 15, 1.3, 1.05, { rain: 1, fx: { warm: 0.2 } });
SH('yakap', A(39) - 8, 'street', 'storm', [C(A(39) - 8, [ST + 4.3, 1.55, 0.4], [ST + 4.3, 1.3, -2.5], 38), C(A(40) - 4, [ST + 4.3, 1.6, 0.9], [ST + 4.3, 1.3, -2.5], 40)], { rain: 1, fx: { warm: 0.25 } });
SH('end', A(40) - 4, 'street', 'storm', [C(A(40) - 4, [ST + 4.3, 1.7, 1.0], [ST + 4.3, 1.3, -2.5], 40), C(TOTAL - 1, [ST + 3.6, 6.5, 6.5], [ST + 4.3, 1.0, -2.5], 46)], { rain: 1, fx: { warm: 0.28 } });

const LSPAN = { room: [[RM, 0, 0], 5], street: [[ST, 0, 0], 12], resto: [[RS, 0, 0], 6], office: [[OF, 0, 0], 7], mall: [[ML, 0, 0], 12] };
SHOTS_.sort((a, b) => a.a - b.a); SHOTS_.forEach((s, i) => { s.b = (SHOTS_[i + 1]?.a ?? TOTAL) - 1; s.at = LSPAN[s.set][0]; s.span = LSPAN[s.set][1]; });
export const SHOTS = SHOTS_;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const TRANSITIONS = [[A(2) - 12, 'iris'], [A(5) - 8, 'whip'], [A(7) - 14, 'zoom'], [A(12) - 14, 'whip'], [A(17) - 18, 'zoom'], [A(21) - 8, 'whip'], [A(22) - 12, 'iris'], [A(25) - 8, 'zoom'], [A(26) - 10, 'whip'], [A(32) - 14, 'iris'], [A(36) - 16, 'iris']];
export const lookAt = (f) => ({ flash: 0, fade: clamp((f - (TOTAL - 50)) / 45) });
export const worldAt = (f) => { const S = shotAt(f); return { rain: S.rain || 0, rainX: ST, coins: false, letter: false, cupDoor: !!S.cupDoor && f < at(24, 0.82), deskCup: !!S.deskCup, motor: [0, -50, 0, 0, 0, 0], lampK: 1 }; };

// ---------------- actors ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), id = S.id, set = S.set, L = [];
  const add = (o) => (L.push(o), o);
  const T = (c) => talking(c, f);
  if (set === 'resto') {
    const d = add({ c: 'mikaDate', x: RS, y: 0, z: -0.95, ry: 0, mode: 'sit', seatH: 0.46, seed: 3, armL: 'counter', armR: 'counter', ex: f < at(5, 0.45) ? 'smile' : 'sad', head: breath(f, 2) });
    if (f >= at(5, 0.3) && f < A(6) - 6) { d.armR = 'hold'; d.head = [0, -15, 0]; d.gaze = [0, -0.5]; add({ p: 'phone', on: 'mikaDate', part: 'hand', side: 1, off: [-0.04, 0.03, 0.05], rx: -1.0, follow: true }); }
    if (f >= A(6) - 6) { d.ex = 'cry'; d.head = [0, -22, 0]; d.bow = 0.15; }
    for (let i = 0; i < 4; i++) { const [x, z] = [[-1.7, -1.85], [1.7, -1.85], [-1.7, 0.35], [1.7, 0.35]][i]; if (f < A(6) - 6 || i > 1) add({ c: 'x' + i, x: RS + x, y: 0, z, ry: 0, mode: 'sit', seatH: 0.46, seed: 10 + i, ex: 'smile', armL: 'counter', armR: 'counter', head: breath(f, i + 4) }); }
    return L;
  }
  if (set === 'street') {
    if (id === 'open') { add({ c: 'mika', x: SHED[0], y: G, z: SHED[2], ry: 0, seed: 3, ex: 'sad', armL: 'relax', armR: 'relax', head: [0, -10, 0] }); return L; }
    if (id === 'love' || id === 'ikawlang' || id === 'corny') {
      let w = path(f, A(2) - 12, A(3) - 10, [[ST - 4.5, G, -2.3], [PC[0], G, -2.3]], 1.05);
      const stop = f >= A(3) - 10;
      add({ c: 'carlo', ...w, ry: stop ? 90 : w.ry, seed: 5, talk: T('carlo'), ex: 'grin', armR: stop ? 'reach' : 'reach', armL: stop ? 'relax' : undefined, head: stop ? breath(f, 1) : [20, 0, 0] });
      add({ c: 'mikaHome', ...w, x: w.x + 0.65, ry: stop ? -90 : w.ry, phase: w.phase + 0.5, seed: 3, talk: T('mikaHome'), ex: f >= A(4) ? 'shy' : 'laugh', armL: 'reach', armR: stop ? 'relax' : undefined, head: stop ? [0, 4, 6] : [-20, 0, 0] });
      return L;
    }
    if (id === 'ulan') { const w = path(f, A(21) - 8, Bn(21) + 10, [[ST - 6, G, -2.3], [ST + 1, G, -2.4]], 0.95); add({ c: 'mika', ...w, seed: 3, ex: 'cry', head: [0, -15, 0], armL: 'chest' }); return L; }
    if (set === 'street' && S.light === 'gloom') {
      // Carlo comes back
      const c = add({ c: 'carlo', x: CB[0], y: G, z: CB[2], ry: 90, seed: 5, talk: T('carlo'), ex: 'cry', armL: 'relax', armR: f >= A(33) && f <= Bn(33) ? 'open' : 'relax', head: breath(f, 1) });
      let m;
      if (f < A(33) - 6) { m = path(f, A(32) - 14, A(32) + 70, [[ST + 3.5, G, -2.4], [MB[0], G, MB[2]]], 1.0); if (!m.moving) m.ry = -90; }
      else if (f < A(35)) m = { x: MB[0], y: G, z: MB[2], ry: -90, mode: 'stand' };
      else { m = path(f, A(35) + 8, A(36) - 16, [[MB[0], G, MB[2]], [ST + 6, G, -2.4]], 1.0); }
      add({ c: 'mika', ...m, seed: 3, talk: T('mika'), ex: f < A(34) ? 'sad' : 'proud', armL: m.moving ? undefined : 'relax', armR: m.moving ? undefined : 'relax', head: m.moving ? [0, 4, 0] : breath(f, 2) });
      if (f >= A(35)) { c.ex = 'sad'; c.armR = 'reach'; c.head = [0, -10, 0]; }
      return L;
    }
    // the waiting shed (lines 26–31, then 36–40)
    const later = f >= A(36) - 16;
    const mk = later ? 'mikaW' : 'mika';
    const MS = [ST + 4.0, G, -2.55], ES = [ST + 4.65, G, -2.45];
    const M = add({ c: mk, x: MS[0], y: G, z: MS[2], ry: 35, seed: 3, talk: T(mk), ex: 'sad', armL: 'relax', armR: 'relax', head: breath(f, 2) });
    if (!later) {
      if (f < A(27) - 4) { M.ry = 0; M.armL = 'cross'; M.armR = 'cross'; M.head = [0, -12, 0]; return L; }
      const e = path(f, A(27) - 100, A(27) - 20, [[ST + 8.5, G, -2.3], [ES[0], G, ES[2]]], 1.0); if (!e.moving) e.ry = -35;
      const E = add({ c: 'ely', ...e, seed: 7, talk: T('ely'), ex: f < A(29) ? 'warm' : 'smile', armR: 'holdHi', armL: e.moving ? undefined : 'relax', head: e.moving ? [0, 0, 0] : breath(f, 4) });
      M.ex = f < A(28) ? 'sad' : f < A(30) ? 'shock' : f < A(31) ? 'moved' : 'warm';
      add({ p: 'umb', on: 'ely', part: 'hand', side: 1, off: [0, -0.3, 0] });
      if (f >= A(31)) { E.ex = 'warm'; E.head = [0, 6, 4]; }
      return L;
    }
    // one year later: walk in together, the ring, the hug
    const walk = f < A(37) - 6;
    const p = path(f, A(36) - 16, A(37) - 10, [[ST + 0.5, G, -2.45], [MS[0], G, -2.5]], 1.0);
    if (walk) { M.x = p.x; M.z = -2.55; M.ry = p.ry; M.mode = p.mode; M.phase = p.phase; M.armL = undefined; M.armR = 'reach'; M.ex = 'smile'; }
    else M.ex = f < A(38) ? 'shock' : 'moved';
    const E = add({ c: 'ely', x: walk ? p.x + 0.6 : ES[0], y: G, z: walk ? -2.4 : ES[2], ry: walk ? p.ry : -35, mode: walk ? p.mode : 'stand', phase: p.phase + 0.5, seed: 7, talk: T('ely'), ex: f < A(38) ? 'shy' : 'grin', armR: 'holdHi', armL: walk ? 'reach' : 'relax', head: breath(f, 4) });
    if (!walk && f < A(39) - 8) { E.armL = 'offer'; add({ p: 'ring', on: 'ely', part: 'hand', side: -1, off: [0, 0.03, 0.03], follow: true }); }
    if (f >= A(39) - 8) { E.armL = 'hug'; M.armL = 'hug'; M.armR = 'hug'; M.x = MS[0] + 0.15; M.ry = 80; E.ry = -100; M.ex = 'moved'; E.ex = 'warm'; }
    add({ p: 'umb', on: 'ely', part: 'hand', side: 1, off: [0, -0.3, 0] });
    return L;
  }
  if (set === 'room') {
    if (id === 'dark' || id === 'mahalin') { add({ c: 'mikaHome', x: RM + 0.35, y: 0, z: -0.85, ry: 0, mode: 'sit', seatH: 0.46, seed: 3, talk: T('mikaHome'), ex: 'cry', armL: 'counter', armR: id === 'dark' ? 'face' : 'counter', bow: 0.25, head: [0, -18, 0] }); return L; }
    if (id === 'cupdoor' || id === 'cuppick') {
      const w = path(f, A(24) - 10, at(24, 0.62), [[RM + 0.2, 0, -0.5], [RM + 1.12, 0, 0.3]], 0.9); if (!w.moving && f > at(24, 0.62)) w.ry = 31;
      const bend = clamp(1 - Math.abs(f - at(24, 0.78)) / 14);
      const m = add({ c: 'mikaHome', ...w, seed: 3, ex: f < at(24, 0.7) ? 'sad' : 'shock', armR: w.moving ? undefined : bend > 0.2 ? 'reach' : f > at(24, 0.82) ? 'hold' : 'relax', armL: w.moving ? undefined : 'relax', bow: bend * 0.6, head: [0, -20 * (w.moving ? 0 : 1), 0] });
      if (f > at(24, 0.82)) { m.armL = 'hold'; m.ex = 'moved'; add({ p: 'cup', on: 'mikaHome', part: 'hand', side: 1, off: [-0.05, -0.05, 0.04] }); }
      return L;
    }
    // first wound: Mika with Carlo's phone
    const M = add({ c: 'mikaHome', x: RMk[0], y: 0, z: RMk[2], ry: f < A(9) - 4 ? 20 : 59, seed: 3, talk: T('mikaHome'), ex: f < A(8) ? 'neutral' : f < A(9) ? 'shock' : 'cry', armL: 'relax', armR: 'hold', head: f < A(9) - 4 ? [0, -20, 0] : breath(f, 2), gaze: f < A(9) - 4 ? [0, -0.5] : [0, 0] });
    if (f < A(11) - 4) add({ p: 'phoneMsg', on: 'mikaHome', part: 'hand', side: 1, off: [-0.04, 0.04, 0.06], rx: -0.35, follow: true });
    if (f >= A(9) - 4 && f < A(11) - 4) M.armR = 'offer';
    const cw = path(f, A(9) - 30, A(9) + 10, [[RM + 1.5, 0, 1.4], [RCa[0], 0, RCa[2]]], 0.9); if (!cw.moving) cw.ry = -121;
    if (f >= A(9) - 30) { const Cc = add({ c: 'carlo', ...cw, seed: 5, talk: T('carlo'), ex: f < A(10) ? 'shock' : 'cry', armL: cw.moving ? undefined : 'relax', armR: cw.moving ? undefined : 'relax', head: breath(f, 1) });
      if (f >= A(10) && f < Bn(10)) { Cc.armL = 'open'; Cc.armR = 'open'; }
      if (f >= A(11) - 4) { Cc.x = RCa[0] - 0.3; Cc.z = RCa[2] - 0.15; Cc.armL = 'hug'; Cc.armR = 'hug'; Cc.ex = 'sad'; M.armL = 'hug'; M.armR = 'hug'; M.ex = 'cry'; M.x = RMk[0] + 0.12; M.ry = 47; Cc.ry = -133; } }
    return L;
  }
  if (set === 'office') {
    const later = f >= A(25) - 8;
    const M = add({ c: 'mika', x: MD[0], y: 0, z: MD[2], ry: 0, mode: 'sit', seatH: 0.46, seed: 3, talk: T('mika'), ex: later ? 'smile' : 'sad', armL: 'counter', armR: 'count', head: breath(f, 2) });
    const E = add({ c: 'ely', x: ELD[0], y: 0, z: ELD[2], ry: 0, mode: 'sit', seatH: 0.46, seed: 7, talk: T('ely'), ex: 'warm', armL: 'counter', armR: 'count', head: [-55, 0, 0] });
    if (!later) {
      if (f < A(14)) { add({ c: 'joyce', x: JO[0], y: 0, z: JO[2], ry: 55, seed: 9, talk: T('joyce'), ex: 'sad', armL: 'hips', armR: f >= A(12) && f <= Bn(12) ? 'open' : 'relax', head: breath(f, 6) }); M.head = [-35, 0, 0]; M.armR = 'counter'; M.ex = f >= A(13) ? 'warm' : 'sad'; }
      if (f >= A(15) - 50) { const e = path(f, A(15) - 50, A(15) - 6, [[ELD[0], 0, ELD[2] + 0.4], [MD[0] + 0.95, 0, -0.45]], 0.9); if (!e.moving) e.ry = -95;
        Object.assign(E, e, { mode: e.mode, armR: f < at(15, 0.6) ? 'offer' : 'relax', armL: e.moving ? undefined : 'relax', head: breath(f, 4), ex: f >= A(16) ? 'smile' : 'shy' });
        if (f < at(15, 0.6)) add({ p: 'cup', on: 'ely', part: 'hand', side: 1, off: [-0.04, -0.06, 0.03] }); else { M.armR = 'hold'; M.armL = 'hold'; add({ p: 'cup', on: 'mika', part: 'hand', side: 1, off: [-0.05, -0.05, 0.04] }); }
        M.head = [55, 4, 0]; M.ex = f >= A(16) ? 'shy' : 'shock'; }
      for (let i = 0; i < 2; i++) add({ c: 'x' + i, x: OF + [-1.8, 1.8][i], y: 0, z: 1.2 - 0.55, ry: 0, mode: 'sit', seatH: 0.46, seed: 20 + i, ex: 'neutral', armL: 'counter', armR: 'count', head: breath(f, i) });
      return L;
    }
    if (f >= at(25, 0.55)) { E.head = [-50, 4, 6]; E.ex = 'smile'; }
    M.head = [6 * Math.sin(f * 0.05), 4, 4];
    for (let i = 0; i < 2; i++) add({ c: 'x' + i, x: OF + [-1.8, 1.8][i], y: 0, z: 1.2 - 0.55, ry: 0, mode: 'sit', seatH: 0.46, seed: 20 + i, ex: 'neutral', armL: 'counter', armR: 'count', head: breath(f, i) });
    return L;
  }
  // mall
  const cw = path(f, A(17) - 18, at(17, 0.75), [[ML - 6, 0, -1.9], [ML - 0.6, 0, -1.9]], 1.05);
  const stop = f >= at(17, 0.75);
  const Cc = add({ c: 'carlo', ...cw, ry: stop ? 50 : 90, seed: 5, talk: T('carlo'), ex: stop ? (f >= A(19) ? 'stern' : 'shock') : 'grin', armL: 'reach', armR: stop ? 'relax' : undefined, head: stop ? breath(f, 1) : [-25, 0, 0] });
  add({ c: 'bea', ...cw, z: -2.45, ry: stop ? 40 : 90, phase: cw.phase + 0.5, seed: 11, ex: stop ? 'shock' : 'laugh', armR: 'reach', armL: stop ? 'relax' : undefined, head: stop ? [10, 0, 0] : [25, 0, 6] });
  const M = add({ c: 'mika', x: MM[0], y: 0, z: MM[2], ry: 215, seed: 3, talk: T('mika'), ex: f < A(18) - 4 ? 'shock' : f < A(20) ? 'sad' : 'cry', armL: 'relax', armR: 'relax', head: breath(f, 2) });
  if (f >= A(20) && f <= Bn(20)) { M.armR = 'chest'; M.armL = 'open'; }
  for (let i = 0; i < 3; i++) { const w = path(f, A(17) - 18 + i * 40, A(17) + 200 + i * 40, [[ML + 8 - i, 0, -3.6 + i * 0.3], [ML - 8 - i, 0, -3.6 + i * 0.3]], 1.0); add({ c: 'x' + (i + 2), ...w, seed: 30 + i, ex: 'neutral' }); }
  return L;
};
