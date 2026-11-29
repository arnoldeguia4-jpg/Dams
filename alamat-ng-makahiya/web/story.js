// Story timeline for "Alamat ng Makahiya": shy Maria, the bandits, her prayer, and the plant that folds when touched (TOTAL 2296, user's voiceover).
import { ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, drawTag, drawMakahiya, drawHand, drawBlush, drawTorch, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { YX, PATCH } from './world.js';

export const TOTAL = 2296;
export const MUSIC_STOP = 1978;
const WIPES = [272], IRIS_OUT = [2268, 2294];
const PH = 0.85, PL = [PATCH[0], 0.14 + PH / 2, PATCH[2]], DOOR = [YX - 4.5, 0, -4.6];

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 4) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const plantCU = (d) => [PL[0] + 0.05, PL[1] + 0.25, PL[2] + d];
export const SHOTS = [
  { id: 'hook', a: 0, b: 271, light: 'golden', at: PATCH, span: 8, cam: [k(0, plantCU(1.9), [PL[0], PL[1] - 0.05, PL[2]], 40), k(271, plantCU(1.4), [PL[0], PL[1] - 0.05, PL[2]], 38)], dof: D(PL, 4) },
  { id: 'maria', a: 272, b: 525, light: 'day', at: [0, 1, -3], span: 10, cam: [k(272, [0.3, 1.7, 1.2], [0.3, 1.15, -3.0], 44), k(525, [0.3, 1.65, 0.4], [0.3, 1.15, -3.0], 42)], dof: D([0.3, 1.1, -3.0], 3) },
  { id: 'bisita', a: 526, b: 718, light: 'day', at: DOOR, span: 14, cam: [k(526, [YX - 2.6, 2.0, 1.6], [YX - 3.4, 1.4, -4.6], 46), k(718, [YX - 2.7, 1.9, 0.8], [YX - 3.4, 1.4, -4.6], 44)], kicks: [[675, 0.03]], dof: D([YX - 3.4, 1.4, -4.6], 2) },
  { id: 'garden', a: 719, b: 844, light: 'golden', at: PATCH, span: 12, cam: [k(719, [PATCH[0] - 0.6, 1.6, PATCH[2] + 4.0], [PATCH[0] - 0.6, 1.0, PATCH[2]], 44), k(844, [PATCH[0] - 0.55, 1.55, PATCH[2] + 3.4], [PATCH[0] - 0.6, 1.0, PATCH[2]], 44)], dof: D([PATCH[0] - 0.6, 1.0, PATCH[2]], 2) },
  { id: 'tulisan', a: 845, b: 1032, light: 'night', at: [YX, 1, -4], span: 16, cam: [k(845, [YX + 1.2, 2.2, 3.6], [YX + 1.4, 1.2, -4], 48), k(1032, [YX + 1.1, 2.0, 2.6], [YX + 1.1, 1.2, -4], 46)], kicks: [[877, 0.03]], dof: N0 },
  { id: 'hide', a: 1033, b: 1184, light: 'night', at: PATCH, span: 12, cam: [k(1033, [PATCH[0] - 0.6, 1.8, PATCH[2] + 4.2], [PATCH[0] - 0.5, 1.1, PATCH[2]], 44), k(1184, [PATCH[0] - 0.55, 1.7, PATCH[2] + 3.4], [PATCH[0] - 0.4, 1.1, PATCH[2]], 44)], dof: D([PATCH[0] - 0.5, 1.1, PATCH[2]], 2) },
  { id: 'pray', a: 1185, b: 1310, light: 'night', at: PATCH, span: 10, cam: [k(1185, [PATCH[0] + 0.1, 1.2, PATCH[2] + 2.6], [PATCH[0], 0.75, PATCH[2]], 42), k(1310, [PATCH[0] + 0.1, 1.1, PATCH[2] + 2.0], [PATCH[0], 0.75, PATCH[2]], 40)], dof: D([PATCH[0], 0.75, PATCH[2]], 3) },
  { id: 'gone', a: 1311, b: 1497, light: 'night', at: PATCH, span: 14, cam: [k(1311, [PATCH[0] - 0.2, 2.1, PATCH[2] + 5.2], [PATCH[0] - 0.2, 1.0, PATCH[2]], 48), k(1431, [PATCH[0] - 0.2, 2.0, PATCH[2] + 4.6], [PATCH[0] - 0.2, 1.0, PATCH[2]], 48), k(1432, plantCU(1.8), [PL[0], PL[1] - 0.05, PL[2]], 40), k(1497, plantCU(1.5), [PL[0], PL[1] - 0.05, PL[2]], 40)], kicks: [[1313, 0.03]], dof: N0 },
  { id: 'morning', a: 1498, b: 1694, light: 'day', at: PATCH, span: 12, cam: [k(1498, [PATCH[0] - 0.6, 1.9, PATCH[2] + 4.6], [PATCH[0] - 0.6, 1.1, PATCH[2]], 46), k(1597, [PATCH[0] - 0.6, 1.8, PATCH[2] + 4.0], [PATCH[0] - 0.6, 1.1, PATCH[2]], 46), k(1598, plantCU(1.8), [PL[0], PL[1] - 0.05, PL[2]], 40), k(1694, plantCU(1.5), [PL[0], PL[1] - 0.05, PL[2]], 40)], dof: D(PL, 3) },
  { id: 'touch', a: 1695, b: 1895, light: 'day', at: PATCH, span: 10, cam: [k(1695, [PATCH[0] - 0.4, 1.35, PATCH[2] + 2.8], [PATCH[0] - 0.3, 0.75, PATCH[2]], 42), k(1758, [PATCH[0] - 0.4, 1.3, PATCH[2] + 2.5], [PATCH[0] - 0.3, 0.75, PATCH[2]], 42), k(1759, plantCU(1.5), [PL[0], PL[1] - 0.05, PL[2]], 40), k(1895, plantCU(1.25), [PL[0], PL[1] - 0.05, PL[2]], 38)], dof: D(PL, 3) },
  { id: 'name', a: 1896, b: 1977, light: 'golden', at: PATCH, span: 10, cam: [k(1896, [PATCH[0] - 0.8, 1.7, PATCH[2] + 4.4], [PATCH[0] - 0.75, 1.0, PATCH[2]], 46), k(1977, [PATCH[0] - 0.8, 1.65, PATCH[2] + 4.0], [PATCH[0] - 0.75, 1.0, PATCH[2]], 46)], dof: D([PATCH[0] - 0.4, 0.9, PATCH[2]], 2) },
  { id: 'twist', a: 1978, b: 2160, light: 'golden', at: PATCH, span: 8, cam: [k(1978, plantCU(2.0), [PL[0], PL[1] - 0.05, PL[2]], 40), k(2160, [PL[0] + 0.02, PL[1] + 0.12, PL[2] + 1.15], [PL[0], PL[1] - 0.05, PL[2]], 34, { roll: 3 })], dof: D(PL, 4) },
  { id: 'closer', a: 2161, b: TOTAL - 1, light: 'golden', at: PATCH, span: 12, cam: [k(2161, [PATCH[0] - 0.4, 1.9, PATCH[2] + 4.6], [PATCH[0] - 0.4, 1.35, PATCH[2]], 46), k(TOTAL, [PATCH[0] - 0.4, 1.85, PATCH[2] + 4.2], [PATCH[0] - 0.4, 1.35, PATCH[2]], 46)], dof: N0 },
  { id: 'thumb', a: 9000, b: 9000, light: 'golden', at: PATCH, span: 10, cam: [k(9000, plantCU(1.5), [PL[0], PL[1] - 0.05, PL[2]], 40)], dof: N0 },
];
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
const plant = (f, fold = 0, face = 0, grow = 1) => fx('mk', PL, PH, 'mk' + q(fold, 0.05) + q(face, 0.1) + q(grow, 0.05), (g) => drawMakahiya(g, fold, face, grow), { unlit: false, order: 4 });
const hand = (f, a, b, skin = '#c99067') => { if (f < a || f > b) return null; const t = ss(win(f, a, a + 18)) * (1 - ss(win(f, b - 14, b))); return fx('hand', [PL[0] + lerp(0.7, 0.22, t), PL[1] + lerp(0.35, 0.12, t), PL[2] + 0.12], 0.45, 'hd' + skin, (g) => drawHand(g, skin), { unlit: false, order: 6 }); };
const maria = (f, pos, o = {}) => ch('maria', OUT.maria, f, pos, { h: 1.9, ...o });
const blush = (id, pos, h = 0.32) => fx(id, pos, h, 'bl', drawBlush, { order: 7 });
const torch = (id, f, pos) => [fx(id, pos, 0.55, 'tc' + Math.floor(f / 3) % 4, (g) => drawTorch(g, Math.floor(f / 3) % 4), { order: 6 }), fx(id + 'g', [pos[0], pos[1] + 0.05, pos[2] - 0.1], 1.5, 'tgl', (g) => glow(g, '255,190,90', 0.5), { order: 3 })];
const foldAt = (f, a, b) => ss(win(f, a, b));

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  switch (S.id) {
    case 'hook': {
      const fold = f < 104 ? foldAt(f, 40, 80) : 1 - 0.0 * f;
      add(plant(f, f < 140 ? fold : 1 - ss(win(f, 140, 200)) * 0.9)); add(hand(f, 20, 120));
      add(label('h1', f, 2, 100, [PL[0], PL[1] + 0.5, PL[2] + 0.2], 'BAKIT NAGTATAGO', 0.16, '#ffffff'));
      add(label('h2', f, 8, 100, [PL[0], PL[1] + 0.34, PL[2] + 0.2], 'ANG MAKAHIYA?', 0.19, '#ffe066'));
      if (f >= 150) add(ch('ghost', OUT.maria, f, [PL[0] - 0.05, 0.12, PL[2] - 0.35], { h: 1.0, expr: 'smile_closed', armL: ARM.shield, armR: ARM.shield, opacity: 0.35 * ss(win(f, 150, 190)) * (1 - ss(win(f, 250, 271))), blob: false }));
      add(label('nh', f, 155, 271, [PL[0], PL[1] + 0.55, PL[2] + 0.2], 'NAHIHIYA PA RIN…', 0.15, '#ffffff'));
      break; }
    case 'maria': {
      const shy = f >= 452;
      add(maria(f, [0.3, 0, -3.0], { expr: shy ? 'nervous' : 'smile_closed', armL: shy ? ARM.shield : ARM.hang, armR: f >= 414 && f < 452 ? ARM.wave : ARM.hang }));
      if (shy) add(blush('mb', [0.3, 1.42, -2.9], 0.3));
      add(tag('tm', f, 330, 412, [0.3, 2.2, -2.95], 'MARIA', 0.3));
      add(label('mb1', f, 414, 451, [0.3, 2.15, -2.95], 'MABAIT • MASIPAG', 0.22, '#ffe066'));
      add(label('mb2', f, 455, 525, [0.3, 2.15, -2.95], 'SOBRANG MAHIYAIN', 0.22, '#ff9ab8'));
      break; }
    case 'bisita': {
      const talk = f >= 633;
      add(ch('bis', OUT.bisita, f, [YX - 3.0, 0, -3.4], { expr: 'grin', armL: ARM.hang, armR: talk ? ARM.wave : ARM.hang, facing: -1 }));
      add(maria(f, [YX - 4.05, 1.25, -5.0], { h: 1.6, expr: talk ? 'nervous' : 'shock', armL: ARM.shield, armR: ARM.hang, facing: 1 }));
      if (talk) add(blush('mb', [YX - 4.05, 2.4, -4.9], 0.25));
      add(label('ng', f, 565, 632, [YX - 4.0, 3.2, -4.8], 'NAGTATAGO…', 0.3, '#ffffff'));
      add(label('nm', f, 676, 718, [YX - 4.0, 3.2, -4.8], 'NAMUMULA!', 0.32, '#ff9ab8'));
      break; }
    case 'garden': {
      add(maria(f, [PATCH[0] - 1.0, 0, PATCH[2] + 0.3], { expr: 'grin', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      add(plant(f, 0.1 * Math.max(0, Math.sin(f * 0.05))));
      add(label('kb', f, 778, 844, [PATCH[0] - 0.6, 2.25, PATCH[2] + 0.2], 'MGA KAIBIGAN', 0.3, '#ffe066'));
      break; }
    case 'tulisan': {
      const x0 = lerp(YX + 4, YX + 0.5, ss(win(f, 845, 900)));
      add(ch('t1', OUT.t1, f, [x0, 0, -3.6], { expr: f >= 949 ? 'grin' : 'stern', mode: f < 900 ? 'stroll' : 'stand', phase: (f * 0.035) % 1, armL: ARM.hang, armR: ARM.up, facing: -1 }));
      add(ch('t2', OUT.t2, f, [x0 + 1.1, 0, -4.2], { expr: 'stern', mode: f < 900 ? 'stroll' : 'stand', phase: (f * 0.035 + 0.4) % 1, armL: ARM.reach, armR: ARM.hang, facing: -1 }));
      add(torch('tc1', f, [x0 + 0.38, 1.95, -3.55]));
      add(label('tl', f, 878, 948, [YX + 1.1, 2.6, -3.8], 'TULISAN!', 0.45, '#ff8a7a'));
      add(label('kn', f, 951, 1032, [YX + 1.1, 2.6, -3.8], 'KINUHA LAHAT!', 0.4, '#ffffff'));
      break; }
    case 'hide': {
      add(ch('ama', OUT.ama, f, [PATCH[0] - 0.95, 0, PATCH[2] + 0.4], { expr: 'nervous', armL: ARM.hang, armR: f >= 1112 ? ARM.point : ARM.reach, facing: 1 }));
      add(maria(f, [PATCH[0] - 0.2, 0, PATCH[2] + 0.1], { expr: 'nervous', armL: ARM.shield, armR: ARM.hang, facing: -1 }));
      add(plant(f, 0));
      add(label('hl', f, 1114, 1184, [PATCH[0] - 0.55, 2.15, PATCH[2] + 0.3], 'HUWAG KANG LALABAS!', 0.22, '#ffffff'));
      break; }
    case 'pray': {
      const glowA = ss(win(f, 1237, 1300));
      if (glowA > 0.02) add(fx('pg', [PATCH[0], 0.8, PATCH[2] - 0.3], 2.2 * glowA, 'pg' + q(glowA, 0.1), (g) => glow(g, '255,214,120', 0.85), { order: 2 }));
      add(maria(f, [PATCH[0], 0, PATCH[2] + 0.05], { mode: 'sit', expr: 'relief', armL: ARM.shield, armR: ARM.shield, opacity: 1 - ss(win(f, 1290, 1308)) }));
      if (f >= 1290) add(plant(f, 0, 0, ss(win(f, 1290, 1308))));
      add(puff('pp', f, 1292, [PATCH[0], 0.6, PATCH[2] + 0.2], 1.4, 18));
      add(label('sn', f, 1239, 1289, [PATCH[0], 1.6, PATCH[2] + 0.2], 'SANA HINDI NILA AKO MAKITA…', 0.14, '#ffffff'));
      break; }
    case 'gone': {
      if (f < 1432) { const x0 = PATCH[0] + 0.85;
        add(ch('t1', OUT.t1, f, [x0, 0, PATCH[2] - 0.2], { expr: f >= 1385 ? 'nervous' : 'stern', armL: ARM.hip, armR: ARM.up, facing: -1, look: Math.sin(f * 0.08) }));
        add(ch('t2', OUT.t2, f, [x0 - 2.1, 0, PATCH[2] - 0.4], { expr: 'nervous', armL: ARM.hip, armR: ARM.hip, facing: 1, look: Math.sin(f * 0.07 + 1) }));
        add(torch('tc1', f, [x0 + 0.38, 1.95, PATCH[2] - 0.15])); add(plant(f, 0));
        add(label('wn', f, 1387, 1431, [PATCH[0] - 0.4, 2.4, PATCH[2]], 'WALA NA SI MARIA?!', 0.3, '#ffffff')); }
      else { add(plant(f, 0)); add(label('hl2', f, 1434, 1497, [PL[0], PL[1] + 0.4, PL[2] + 0.2], 'HALAMAN LANG…', 0.15, '#ffffff')); }
      break; }
    case 'morning': {
      if (f < 1598) { add(ch('ina', OUT.ina, f, [PATCH[0] - 1.3, 0, PATCH[2] + 0.4], { expr: 'pained', armL: ARM.shield, armR: ARM.hang, facing: 1 })); add(ch('ama', OUT.ama, f, [PATCH[0] - 0.3, 0, PATCH[2] - 0.6], { expr: 'nervous', armL: ARM.hang, armR: ARM.point, facing: -1, look: -0.5 }));
        add(label('ma', f, 1500, 1597, [PATCH[0] - 0.8, 2.4, PATCH[2]], 'MARIA?!', 0.36, '#ffffff')); }
      add(plant(f, 0));
      if (f >= 1598) add(label('pd', f, 1602, 1694, [PL[0], PL[1] + 0.4, PL[2] + 0.2], 'PINONG MGA DAHON', 0.13, '#ffe066'));
      break; }
    case 'touch': {
      if (f < 1759) add(ch('ina', OUT.ina, f, [PATCH[0] - 0.7, 0, PATCH[2] + 0.3], { mode: 'sit', expr: 'relief', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      add(plant(f, foldAt(f, 1765, 1828))); add(hand(f, 1745, 1895, '#c48a5e'));
      add(label('ph', f, 1848, 1895, [PL[0], PL[1] + 0.48, PL[2] + 0.2], 'PARANG NAHIHIYA…', 0.14, '#ff9ab8'));
      break; }
    case 'name': {
      add(plant(f, 1 - ss(win(f, 1896, 1940)) * 0.9));
      add(ch('ina', OUT.ina, f, [PATCH[0] - 1.0, 0, PATCH[2] + 0.5], { expr: 'smile_closed', armL: ARM.hang, armR: ARM.hang, facing: 1 }));
      add(ch('ama', OUT.ama, f, [PATCH[0] - 1.75, 0, PATCH[2] + 0.2], { expr: 'smile_closed', armL: ARM.hang, armR: ARM.hang, facing: 1 }));
      add(tag('tmk', f, 1925, 1977, [PATCH[0] - 0.3, 1.95, PATCH[2] + 0.2], 'MAKAHIYA', 0.34));
      break; }
    case 'twist': {
      const fold = f < 2040 ? 0.1 : foldAt(f, 2050, 2100);
      add(plant(f, fold, f >= 2084 ? ss(win(f, 2084, 2110)) : 0)); add(hand(f, 2030, 2140));
      add(label('np', f, 2088, 2160, [PL[0], PL[1] + 0.52, PL[2] + 0.2], 'NAGTATAGO PA RIN…', 0.12, '#ff9ab8'));
      break; }
    case 'closer': {
      add(plant(f, 0.6, 1));
      add(maria(f, [PATCH[0] - 1.1, 0, PATCH[2] + 0.4], { expr: 'smile_closed', armL: ARM.shield, armR: ARM.wave, facing: 1, opacity: 0.85 }));
      add(label('c1', f, 2163, TOTAL, [PATCH[0] - 0.4, 2.55, PATCH[2] + 0.5], 'ANONG ALAMAT', 0.45, '#ffffff'));
      add(label('c2', f, 2168, TOTAL, [PATCH[0] - 0.4, 2.15, PATCH[2] + 0.5], "ANG GUSTO N'YO NEXT?", 0.36, '#ffe066'));
      add(label('c3', f, 2218, TOTAL, [PATCH[0] + 0.1, 0.3, PATCH[2] + 0.9], 'I-COMMENT! ↓', 0.28, '#ffffff'));
      break; }
    case 'thumb': {
      add(plant(9000, 0.55, 1)); add(hand(9020, 9000, 9100));
      break; }
  }
  return A;
};

export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  for (const w of WIPES) if (f >= w && f <= w + 12) wipe = lerp(-0.35, 1.3, ss((f - w) / 12));
  if (f < 26) iris = lerp(0.0, 1.25, easeOut(f / 26));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[1288, 1300, 0.6], [1494, 1502, 0.35]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
