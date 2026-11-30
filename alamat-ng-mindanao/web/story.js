// Story timeline for "Alamat ng Mindanao" (Indarapatra at Sulayman, Moro legend recorded by Cole 1916): four monsters, the kampilan, the sapling, the revival (TOTAL 2522).
import { ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, VIL, ARM, drawChar, drawLying, drawText, drawTag, drawKurita, drawTarabusaw, drawPah, drawSevenHead, drawKampilan, drawSapling, drawJar, drawBones, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { PX, CAVE, MTS } from './world.js';

export const TOTAL = 2522;
export const MUSIC_STOP = 2132;
const WIPES = [700, 1560], IRIS_OUT = [2492, 2520];
const KU = [-14, 0, -24], TA = [6, 0, -30], PA = [0, 16, -42], SH = [16, 0, -26];
const KING = [PX - 1.0, 0, -1.4], POT = [PX + 0.9, 0.45, -1.2];
const CV = [CAVE[0], 0, CAVE[2] + 5.2];

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 4) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const L = (f, n, t) => ({ name: n, t }); // light blend helper (unused)
export const SHOTS = [
  { id: 'open', a: 0, b: 153, light: 'golden', at: [0, 1, -30], span: 80, l2: 'night', lt: 0.4, cam: [k(0, [0, 14, 30], [0, 8, -60], 50), k(153, [0, 9, 18], [0, 10, -60], 48)], dof: N0 },
  { id: 'four', a: 154, b: 262, light: 'golden', at: [0, 1, -30], span: 80, l2: 'night', lt: 0.5, cam: [k(154, [0, 4, 16], [2, 8, -30], 52), k(262, [0, 4.5, 13], [2, 9, -30], 52)], dof: N0 },
  { id: 'kurita', a: 263, b: 336, light: 'golden', at: KU, span: 20, l2: 'night', lt: 0.5, cam: [k(263, [KU[0] + 2, 4, KU[2] + 21], [KU[0], 5, KU[2]], 44), k(336, [KU[0] + 1.6, 3.8, KU[2] + 18], [KU[0], 5, KU[2]], 44)], kicks: [[265, 0.03]], dof: N0 },
  { id: 'taraba', a: 337, b: 402, light: 'golden', at: TA, span: 24, l2: 'night', lt: 0.5, cam: [k(337, [TA[0] - 2, 4, TA[2] + 30], [TA[0], 8.5, TA[2]], 46), k(402, [TA[0] - 1.6, 3.6, TA[2] + 27], [TA[0], 8.5, TA[2]], 46)], kicks: [[339, 0.04]], dof: N0 },
  { id: 'pah', a: 403, b: 518, light: 'golden', at: [0, 1, -30], span: 60, l2: 'night', lt: 0.5, cam: [k(403, [0, 2, 8], [0, 13, -42], 54), k(518, [0, 2, 10], [0, 15, -42], 56)], kicks: [[427, 0.03]], dof: N0 },
  { id: 'seven', a: 519, b: 624, light: 'golden', at: SH, span: 24, l2: 'night', lt: 0.5, cam: [k(519, [SH[0] - 1, 4, SH[2] + 24], [SH[0], 6.5, SH[2]], 46), k(624, [SH[0] - 0.8, 3.8, SH[2] + 21], [SH[0], 6.5, SH[2]], 46)], dof: N0 },
  { id: 'cave', a: 625, b: 699, light: 'golden', at: CV, span: 16, l2: 'night', lt: 0.55, cam: [k(625, [CV[0] + 0.6, 1.6, CV[2] + 5.0], [CV[0], 1.0, CV[2] - 1.0], 44), k(699, [CV[0] + 0.5, 1.5, CV[2] + 4.2], [CV[0], 1.0, CV[2] - 1.0], 44)], dof: D([CV[0], 0.9, CV[2] - 0.6], 2) },
  { id: 'king', a: 700, b: 801, light: 'day', at: [PX, 1, -2], span: 16, cam: [k(700, [PX + 1.0, 2.6, 5.5], [PX - 0.3, 2.0, -3], 48), k(801, [KING[0] + 0.6, 1.9, KING[2] + 4.2], [KING[0] + 0.4, 1.4, KING[2]], 44, { ease: ss })], dof: D([KING[0], 1.4, KING[2]], 2) },
  { id: 'send', a: 802, b: 948, light: 'day', at: [PX, 1, -2], span: 14, cam: [k(802, [PX + 0.2, 1.9, KING[2] + 4.6], [PX + 0.2, 1.35, KING[2]], 44), k(877, [PX + 0.2, 1.85, KING[2] + 4.2], [PX + 0.2, 1.35, KING[2]], 44), k(878, [PX + 0.8, 1.8, KING[2] + 3.8], [PX + 0.6, 1.45, KING[2]], 42), k(948, [PX + 0.8, 1.75, KING[2] + 3.4], [PX + 0.6, 1.45, KING[2]], 42)], kicks: [[880, 0.03]], dof: D([PX + 0.6, 1.4, KING[2]], 3) },
  { id: 'plant', a: 949, b: 1220, light: 'golden', at: [PX, 1, -2], span: 14, cam: [k(949, [PX + 0.2, 1.7, KING[2] + 4.2], [PX + 0.1, 1.1, KING[2]], 44), k(1088, [PX + 0.3, 1.5, KING[2] + 3.4], [PX + 0.5, 0.9, KING[2]], 44), k(1089, [POT[0] + 0.1, 0.95, POT[2] + 1.9], [POT[0], 0.65, POT[2]], 40), k(1220, [POT[0] + 0.1, 0.9, POT[2] + 1.5], [POT[0], 0.65, POT[2]], 38)], dof: D(POT, 4) },
  { id: 'f1', a: 1221, b: 1287, light: 'golden', at: KU, span: 20, cam: [k(1221, [KU[0] + 3.5, 2.6, KU[2] + 10], [KU[0] + 1.5, 2.6, KU[2]], 46), k(1287, [KU[0] + 3.2, 2.4, KU[2] + 9], [KU[0] + 1.5, 2.6, KU[2]], 46)], kicks: [[1250, 0.06]], dof: N0 },
  { id: 'f2', a: 1288, b: 1339, light: 'golden', at: TA, span: 24, cam: [k(1288, [TA[0] - 3, 2.6, TA[2] + 13], [TA[0] - 1.2, 5, TA[2]], 48), k(1339, [TA[0] - 2.8, 2.4, TA[2] + 12], [TA[0] - 1.2, 5, TA[2]], 48)], kicks: [[1305, 0.06]], dof: N0 },
  { id: 'f3', a: 1340, b: 1396, light: 'golden', at: [0, 1, -30], span: 60, cam: [k(1340, [0, 2, 9], [0, 11, -40], 54), k(1396, [0, 2, 10], [0, 11, -40], 54)], kicks: [[1360, 0.06]], dof: N0 },
  { id: 'fall', a: 1397, b: 1559, light: 'golden', at: [0, 1, -20], span: 40, l2: 'night', lt: 0.3, cam: [k(1397, [3, 4, 10], [0, 4, -20], 50), k(1493, [3, 3.5, 8], [0, 2, -20], 50), k(1494, [1.2, 1.6, -14], [0, 0.8, -20], 44), k(1559, [1.1, 1.5, -15], [0, 0.8, -20], 44)], kicks: [[1475, 0.08], [1494, 0.05]], dof: N0 },
  { id: 'wilt', a: 1560, b: 1651, light: 'golden', at: [PX, 1, -2], span: 14, cam: [k(1560, [POT[0] - 0.5, 1.5, POT[2] + 3.6], [POT[0] - 0.5, 1.0, POT[2]], 42), k(1651, [POT[0] - 0.5, 1.45, POT[2] + 3.2], [POT[0] - 0.5, 1.0, POT[2]], 42)], dof: D(POT, 3) },
  { id: 'search', a: 1652, b: 1730, light: 'golden', at: [0, 1, -16], span: 30, cam: [k(1652, [-3.2, 2.0, -12.8], [-2.8, 1.2, -18.6], 46), k(1730, [0.8, 2.0, -13.2], [0.4, 1.2, -18.6], 46)], dof: N0 },
  { id: 'revive', a: 1731, b: 1895, light: 'golden', at: [0, 1, -20], span: 14, cam: [k(1731, [0.5, 1.8, -15.6], [0, 0.9, -20], 44), k(1895, [0.4, 1.9, -16.2], [0, 1.3, -20], 44)], dof: D([0, 1.0, -20], 2) },
  { id: 'final', a: 1896, b: 2000, light: 'golden', at: SH, span: 24, cam: [k(1896, [SH[0] - 4, 2.6, SH[2] + 13], [SH[0] - 2, 4, SH[2]], 48), k(2000, [SH[0] - 3.6, 2.4, SH[2] + 12], [SH[0] - 2, 4, SH[2]], 48)], kicks: [[1960, 0.06]], dof: N0 },
  { id: 'people', a: 2001, b: 2131, light: 'day', at: CV, span: 18, cam: [k(2001, [CV[0] + 0.5, 1.9, CV[2] + 6.0], [CV[0], 1.1, CV[2] - 0.8], 46), k(2131, [CV[0] + 0.5, 2.0, CV[2] + 6.6], [CV[0], 1.2, CV[2] - 0.8], 48)], dof: N0 },
  { id: 'twist', a: 2132, b: 2383, light: 'golden', at: CV, span: 18, cam: [k(2132, [CV[0] + 0.3, 2.3, CV[2] + 7.4], [CV[0] + 0.2, 1.3, CV[2] + 0.5], 48), k(2383, [CV[0] + 0.25, 1.75, CV[2] + 4.3], [CV[0] + 0.2, 1.5, CV[2] + 0.8], 40, { roll: 2 })], dof: D([CV[0] + 0.2, 1.5, CV[2] + 0.8], 3) },
  { id: 'closer', a: 2384, b: TOTAL - 1, light: 'golden', at: CV, span: 18, cam: [k(2384, [CV[0] + 0.3, 2.4, CV[2] + 7.6], [CV[0] + 0.2, 1.6, CV[2] + 0.5], 50), k(TOTAL, [CV[0] + 0.3, 2.35, CV[2] + 7.2], [CV[0] + 0.2, 1.6, CV[2] + 0.5], 50)], dof: N0 },
  { id: 'thumb', a: 9000, b: 9000, light: 'golden', at: [0, 1, -30], span: 60, l2: 'night', lt: 0.35, cam: [k(9000, [0.6, 1.6, 8], [0.3, 6.5, -30], 54)], dof: N0 },
];
const OPEN = { fall: 1, search: 1, revive: 1 }, OXF = 70;
for (const S of SHOTS) if (OPEN[S.id]) { S.at = [S.at[0] + OXF, S.at[1], S.at[2]]; S.cam = S.cam.map((c) => ({ ...c, pos: [c.pos[0] + OXF, c.pos[1], c.pos[2]], look: [c.look[0] + OXF, c.look[1], c.look[2]] })); const d0 = S.dof; S.dof = (f) => { const d = d0(f); return d.pt ? { ...d, pt: [d.pt[0] + OXF, d.pt[1], d.pt[2]] } : d; }; }
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 1];

// ---------------- helpers ----------------
const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, head: o.head, flipX: o.flipX };
  const key = JSON.stringify([s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.tilt, s.headTilt, s.facing, s.look, s.flipX, who.id]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1], pos[2]], h: o.h ?? 2.0, key, draw: (g) => drawChar(g, s), blob: o.blob, opacity: o.opacity, soft: o.opacity != null ? true : undefined };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity, roll: o.roll });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04) + col, (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }, { order: 7 }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }, { order: 8 }); };
const pop = (f, a, b) => (f < a || f > b ? 0 : back(win(f, a, a + 7)) * (1 - ss(win(f, b - 6, b))));
const label = (id, f, a, b, pos, txt, h = 0.34, col = '#ffffff') => { const s = pop(f, a, b); if (s <= 0.02) return null; return fx(id, pos, h * s, 'l' + txt + col, (g) => drawText(g, txt, { col }), { order: 9, res: [1024, 384] }); };
const tag = (id, f, a, b, pos, txt, h = 0.3) => { const s = pop(f, a, b); if (s <= 0.02) return null; return fx(id, pos, h * s, 'tg' + txt, (g) => drawTag(g, txt), { order: 9, res: [1024, 384] }); };
const kurita = (f, pos, h = 8, o = {}) => fx('ku', [pos[0], pos[1] + h * 0.5, pos[2]], h, 'ku' + q((f * 0.05) % 1, 0.1) + (o.op ?? 1), (g) => drawKurita(g, (f * 0.05) % 1), { unlit: false, order: 4, opacity: o.op });
const tarab = (f, pos, h = 14, o = {}) => fx('ta', [pos[0], pos[1] + h * 0.5, pos[2]], h, 'ta' + (o.op ?? 1), (g) => drawTarabusaw(g, 1), { unlit: false, order: 4, res: [512, 768], opacity: o.op, roll: o.roll });
const pah = (f, pos, h = 10, o = {}) => fx('pa', pos, h, 'pa' + q((f * 0.03) % 1, 0.1) + (o.op ?? 1), (g) => drawPah(g, (f * 0.03) % 1), { unlit: false, order: 4, res: [1024, 512], opacity: o.op, roll: o.roll });
const seven = (f, pos, h = 10, o = {}) => fx('sv', [pos[0], pos[1] + h * 0.5, pos[2]], h, 'sv' + q((f * 0.04) % 1, 0.1) + (o.op ?? 1), (g) => drawSevenHead(g, (f * 0.04) % 1), { unlit: false, order: 4, opacity: o.op, roll: o.roll });
const king = (f, pos, o = {}) => ch('ind', OUT.indarapatra, f, pos, { h: 2.15, ...o });
const sul = (f, pos, o = {}) => ch('sul', OUT.sulayman, f, pos, { h: 2.05, ...o });
const kamp = (id, f, pos, h = 0.9, glowA = 0, roll = 0) => fx(id, pos, h, 'kp' + q(glowA, 0.1), (g) => drawKampilan(g, glowA), { unlit: false, order: 6, roll });
const sap = (f, wilt = 0) => fx('sap', POT, 0.8, 'sp' + q(wilt, 0.05), (g) => drawSapling(g, wilt), { unlit: false, order: 5 });
const villagers = (f, base, o = {}) => VIL.map((v, i) => ch('vg' + i, OUT[v], f, [base[0] - 1.5 + i * 1.0, base[1], base[2] - (i % 2) * 0.5], { h: 1.9, expr: o.expr || 'nervous', armL: o.arms || ARM.hang, armR: o.arms || ARM.hang, opacity: o.op, still: true }));

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  switch (S.id) {
    case 'open': {
      add(tag('mn', f, 60, 153, [0, 14, -40], 'MINDANAO', 6));
      add(label('wt', f, 90, 153, [0, 9.5, -40], 'WALANG TAO…', 3.4, '#ffffff'));
      break; }
    case 'four': {
      add(kurita(f, KU, 8, { op: 0.9 })); add(tarab(f, TA, 14, { op: 0.9 })); add(pah(f, [0, 20, -50], 12, { op: 0.9 })); add(seven(f, SH, 10, { op: 0.9 }));
      add(label('4h', f, 158, 262, [0, 6.0, 2], 'APAT NA HALIMAW', 1.6, '#ff8a7a'));
      break; }
    case 'kurita': { add(kurita(f, KU, 8)); add(tag('tk', f, 266, 336, [KU[0], 10.0, KU[2] + 1], 'KURITA', 2.0)); add(label('lk', f, 280, 336, [KU[0], 8.7, KU[2] + 1], 'KABALALAN', 1.1, '#ffffff')); break; }
    case 'taraba': { add(tarab(f, TA, 14)); add(tag('tt', f, 340, 402, [TA[0] + 0.2, 17.2, TA[2] + 1], 'TARABUSAW', 2.4)); add(label('lt', f, 350, 402, [TA[0], 15.4, TA[2] + 1], 'MATUTUM', 1.3, '#ffffff')); break; }
    case 'pah': { const cover = ss(win(f, 425, 500)); add(fx('sun', [8 - 8 * cover, 20, -60], 8, 'sun', (g) => glow(g, '255,240,170', 1), { order: 1, opacity: 1 - 0.85 * cover })); add(pah(f, [lerp(-30, 0, ss(win(f, 403, 460))), 16, -42], 16));
      add(tag('tp', f, 406, 518, [0, 25, -42], 'PAH', 3.2)); break; }
    case 'seven': { add(seven(f, SH, 10)); add(tag('ts', f, 522, 624, [SH[0], 12.4, SH[2] + 1], 'PITONG ULO', 2.2)); add(label('lg', f, 540, 624, [SH[0], 11.0, SH[2] + 1], 'GURAYAN', 1.2, '#ffffff')); break; }
    case 'cave': {
      for (let i = 0; i < 3; i++) add(ch('cv' + i, OUT[VIL[i]], f, [CV[0] - 0.9 + i * 0.9, 0, CV[2] - 0.2], { h: 1.8, expr: 'nervous', armL: ARM.shield, armR: ARM.hang, still: true }));
      add(label('ng', f, 628, 699, [CV[0], 2.6, CV[2] - 0.6], 'NAGTAGO SA KWEBA', 0.36, '#ffffff'));
      break; }
    case 'king': {
      add(king(f, KING, { expr: f >= 760 ? 'stern' : 'neutral', armL: ARM.hip, armR: ARM.hip }));
      add(tag('tki', f, 712, 801, [KING[0], 2.75, KING[2] + 0.05], 'HARING INDARAPATRA', 0.36));
      break; }
    case 'send': {
      const give = f >= 878;
      add(king(f, KING, { expr: 'stern', armL: ARM.hang, armR: give ? ARM.reach : ARM.point, facing: 1 }));
      add(sul(f, [KING[0] + 1.5, 0, KING[2] + 0.1], { expr: give ? 'grin' : 'neutral', armL: ARM.hang, armR: give ? ARM.up : ARM.hang, facing: -1 }));
      if (give) add(kamp('kp', f, [KING[0] + 1.95, 2.0, KING[2] + 0.15], 0.6, ss(win(f, 878, 900))));
      add(tag('tsu', f, 820, 877, [KING[0] + 1.5, 2.6, KING[2] + 0.1], 'SULAYMAN', 0.32));
      add(label('km', f, 882, 948, [KING[0] + 1.3, 2.55, KING[2] + 0.1], 'KAMPILAN', 0.28, '#ffe066')); add(burst('kb', f, 880, [KING[0] + 1.95, 2.25, KING[2] + 0.2], 1.0, '#fff3b0'));
      break; }
    case 'plant': {
      add(king(f, [POT[0] - 0.8, 0, POT[2] - 0.1], { mode: f < 1089 ? 'stand' : 'stand', expr: 'stern', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      add(sap(f, 0)); add(puff('pp', f, 1000, [POT[0], 0.6, POT[2] + 0.1], 0.6, 16));
      add(label('kn', f, 1091, 1220, [POT[0], 1.02, POT[2] + 0.1], 'KAPAG NALANTA…', 0.16, '#ffffff'));
      break; }
    case 'f1': { const hit = f >= 1250; add(kurita(f, KU, 7, { op: 1 - ss(win(f, 1255, 1285)) })); add(sul(f, [KU[0] + 3.2, 0, KU[2] + 3], { expr: 'stern', armL: ARM.hang, armR: hit ? ARM.point : ARM.up, facing: -1, h: 2.3 }));
      add(kamp('kp', f, [KU[0] + 2.5 + (hit ? -0.3 : 0.2), hit ? 1.7 : 2.6, KU[2] + 3.1], 1.0, 0.6, hit ? -1.4 : 0)); add(burst('b1', f, 1250, [KU[0] + 1, 3, KU[2] + 2], 4, '#fff3b0'));
      add(label('t1', f, 1252, 1287, [KU[0] + 1.5, 6.2, KU[2] + 2], 'TALO!', 2.0, '#ffe066')); break; }
    case 'f2': { const hit = f >= 1305; add(tarab(f, TA, 13, { op: 1 - ss(win(f, 1310, 1337)), roll: hit ? 0.3 * ss(win(f, 1305, 1330)) : 0 })); add(sul(f, [TA[0] - 3.2, 0, TA[2] + 5], { expr: 'stern', armL: ARM.hang, armR: hit ? ARM.point : ARM.up, facing: 1, h: 2.3 }));
      add(kamp('kp', f, [TA[0] - 2.6, hit ? 1.7 : 2.6, TA[2] + 5.1], 1.0, 0.6, hit ? 1.4 : 0)); add(burst('b2', f, 1305, [TA[0] - 1, 6, TA[2] + 3], 6, '#fff3b0'));
      add(label('t2', f, 1307, 1339, [TA[0] - 1.6, 10, TA[2] + 3], 'TALO!', 2.4, '#ffe066')); break; }
    case 'f3': { const hit = f >= 1360; add(pah(f, [0, lerp(14, 10, ss(win(f, 1360, 1396))), -40], 14, { roll: hit ? -0.2 * ss(win(f, 1360, 1396)) : 0 })); add(burst('b3', f, 1360, [0, 12, -38], 8, '#fff3b0'));
      add(sul(f, [0.4, 0, 3], { expr: 'stern', armL: ARM.hang, armR: ARM.up, facing: 0, h: 2.0 })); add(kamp('kp', f, [0.85, 2.3, 3.05], 0.8, 0.7));
      add(label('t3', f, 1362, 1396, [0, 18, -38], 'TALO!', 4, '#ffe066')); break; }
    case 'fall': {
      const drop = ss(win(f, 1420, 1476));
      if (f < 1494) { add(pah(f, [lerp(0, 2, drop), lerp(12, 1.5, drop), -22], 14, { roll: -0.6 * drop })); add(sul(f, [0, 0, -18], { expr: drop > 0.4 ? 'shock' : 'stern', armL: ARM.shield, armR: ARM.up, h: 2.0 })); }
      else { add(fx('fe', [0, 0.6, -20.4], 3.0, 'fe', (g) => { g.fillStyle = '#4a2f6a'; g.strokeStyle = '#1e1a24'; g.lineWidth = 14; g.beginPath(); g.ellipse(256, 330, 240, 110, -0.1, 0, 7); g.fill(); g.stroke(); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(60 + i * 75, 300); g.lineTo(90 + i * 75, 380); g.stroke(); } }, { unlit: false, order: 4 })); add(kamp('kp', f, [1.2, 0.2, -19.6], 0.8, 0, 1.4)); }
      add(puff('dp', f, 1476, [0, 1.2, -19], 6, 22));
      add(label('nd', f, 1500, 1559, [0, 2.4, -20], 'NADAGANAN…', 0.5, '#ffffff'));
      break; }
    case 'wilt': {
      add(sap(f, ss(win(f, 1590, 1630))));
      add(king(f, [POT[0] - 1.0, 0, POT[2] - 0.2], { expr: f >= 1610 ? 'shock' : 'neutral', armL: ARM.hang, armR: ARM.shield, facing: 1 }));
      add(label('nl', f, 1600, 1651, [POT[0] - 0.5, 2.0, POT[2]], 'NALANTA!', 0.3, '#ff8a7a'));
      break; }
    case 'search': {
      const x = lerp(-4, 0.4, (f - 1652) / 78);
      add(king(f, [x, 0, -18.6], { expr: 'pained', mode: 'stroll', phase: (f * 0.035) % 1, armL: ARM.hang, armR: ARM.hang, facing: 1 }));
      add(label('hn', f, 1660, 1730, [x, 2.7, -18.6], 'SULAYMAN?!', 0.4, '#ffffff'));
      break; }
    case 'revive': {
      const back2 = f >= 1831;
      add(king(f, [-0.95, 0, -19.6], { expr: back2 ? 'grin' : 'pained', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      if (!back2) { add(fx('bones', [0.3, 0.25, -19.8], 0.7, 'bn', drawBones, { unlit: false, order: 4 })); add(fx('jar', [-0.2, 1.2, -19.6], 0.8, 'jar' + (f >= 1745 ? 1 : 0), (g) => drawJar(g, f >= 1745 ? 1 : 0), { unlit: false, order: 6 })); }
      const glowA = ss(win(f, 1790, 1835)) * (1 - ss(win(f, 1860, 1895)));
      if (glowA > 0.02) add(fx('rg', [0.3, 1.0, -21.2], 2.4, 'rg' + q(glowA, 0.1), (g) => glow(g, '255,226,140', 0.9), { order: 3, opacity: glowA }));
      if (back2) { add(sul(f, [0.35, 0, -19.8], { expr: 'grin', armL: ARM.hang, armR: ARM.cheer, facing: -1 })); add(burst('rb', f, 1831, [0.35, 1.2, -19.6], 1.8, '#fff3b0')); }
      add(label('bh', f, 1835, 1895, [0.35, 2.45, -19.8], 'NABUHAY!', 0.36, '#ffe066'));
      break; }
    case 'final': { const hit = f >= 1960; add(seven(f, SH, 10, { op: 1 - ss(win(f, 1966, 1995)), roll: hit ? 0.25 * ss(win(f, 1960, 1990)) : 0 }));
      add(king(f, [SH[0] - 4.2, 0, SH[2] + 5], { expr: 'stern', armL: ARM.hang, armR: ARM.point, facing: 1, h: 2.3 })); add(sul(f, [SH[0] - 3.0, 0, SH[2] + 5.4], { expr: 'stern', armL: ARM.hang, armR: ARM.up, facing: 1, h: 2.2 }));
      add(kamp('kp', f, [SH[0] - 2.5, hit ? 1.8 : 2.6, SH[2] + 5.5], 1.0, 0.7, hit ? 1.3 : 0)); add(burst('b4', f, 1960, [SH[0] - 1, 5, SH[2] + 3], 6, '#fff3b0'));
      add(label('t4', f, 1962, 2000, [SH[0] - 1.5, 9, SH[2] + 3], 'TALO!', 2.4, '#ffe066')); break; }
    case 'people': case 'twist': case 'closer': {
      const t = ss(win(f, 2001, 2080));
      VIL.forEach((v, i) => add(ch('vg' + i, OUT[v], f, [CV[0] - 1.6 + i * 1.05, 0, CV[2] - 0.2 + 1.2 * t + (i % 2) * 0.3], { h: 1.9, expr: f >= 2060 ? 'grin' : 'nervous', armL: f >= 2060 ? ARM.cheer : ARM.hang, armR: f >= 2060 ? ARM.cheer : ARM.hang, still: true })));
      if (S.id !== 'people') { add(king(f, [CV[0] - 0.4, 0, CV[2] + 1.0], { expr: 'grin', armL: ARM.hang, armR: ARM.wave, facing: 1 })); add(sul(f, [CV[0] + 0.8, 0, CV[2] + 1.0], { expr: 'grin', armL: ARM.wave, armR: ARM.hang, facing: -1 }));
        add(fx('sun2', [CV[0] + 6, 9, CV[2] - 20], 10, 'sun2', (g) => glow(g, '255,236,170', 0.9), { order: 1 })); }
      if (S.id === 'people') add(label('lm', f, 2010, 2131, [CV[0], 3.2, CV[2] + 0.2], 'LUMABAS ANG MGA TAO!', 0.42, '#ffe066'));
      if (S.id === 'twist') add(tag('mk', f, 2262, 2383, [CV[0] + 0.2, 2.75, CV[2] + 1.0], 'MAGKAPATID', 0.34));
      if (S.id === 'closer') { add(label('c1', f, 2386, TOTAL, [CV[0] + 0.2, 4.0, CV[2] + 1.2], 'ANONG ALAMAT', 0.6, '#ffffff')); add(label('c2', f, 2391, TOTAL, [CV[0] + 0.2, 3.45, CV[2] + 1.2], "ANG GUSTO N'YO NEXT?", 0.5, '#ffe066')); add(label('c3', f, 2442, TOTAL, [CV[0] + 0.2, 0.4, CV[2] + 2.2], 'I-COMMENT! ↓', 0.4, '#ffffff')); }
      break; }
    case 'thumb': {
      add(pah(9000, [0, 10, -32], 18)); add(fx('tgw', [0.6, 2.2, 2.6], 3.2, 'tgw', (g) => glow(g, '255,226,140', 0.85), { order: 2 }));
      add(sul(9000, [0.4, 0, 3], { expr: 'stern', armL: ARM.hang, armR: ARM.up, h: 2.2, noBlink: true })); add(kamp('kp', 9000, [0.9, 2.5, 3.05], 0.9, 0.8));
      break; }
  }
  if (OPEN[S.id]) for (const x of A) x.pos = [x.pos[0] + OXF, x.pos[1], x.pos[2]];
  return A;
};

export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  for (const w of WIPES) if (f >= w && f <= w + 12) wipe = lerp(-0.35, 1.3, ss((f - w) / 12));
  if (f < 26) iris = lerp(0.0, 1.25, easeOut(f / 26));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[878, 886, 0.4], [1248, 1254, 0.5], [1303, 1309, 0.5], [1358, 1364, 0.5], [1828, 1836, 0.6], [1958, 1964, 0.5]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
