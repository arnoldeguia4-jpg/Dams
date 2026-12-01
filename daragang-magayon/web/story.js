// Story timeline for "Daragang Magayon" (Bicol folk legend of Mayon Volcano): Magayon, Panganoron, Pagtuga, Makusog; the mound that becomes the volcano (TOTAL 2150).
import { ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, VIL, ARM, drawChar, drawLying, drawText, drawTag, drawHeart, drawGold, drawCloud, drawBubble, drawX, drawSpray, drawArrow, drawEruption, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { MAYON, MH, MR, RX, PX, BX } from './world.js';

export const TOTAL = 2150;
export const MUSIC_STOP = 1701;
const WIPES = [1264, 1482], IRIS_OUT = [2118, 2148];
const VZ = -3.2;                       // where people stand in the village
const TOP = [MAYON[0], MH, MAYON[2]];  // Mayon summit

// ---------------- shots ----------------
const k = (f, pos, look, fov = 42, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 4) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const vil = (id, a, b, x, o = {}) => ({ id, a, b, light: o.light || 'day', l2: o.l2, lt: o.lt, at: [x, 1, VZ], span: 14, kicks: o.kicks,
  cam: [k(a, [x + (o.dx ?? 0.2), o.y ?? 1.7, VZ + (o.d ?? 5.2)], [x + (o.lx ?? 0), o.ly ?? 1.9, VZ - 4], o.fov ?? 44), k(b, [x + (o.dx ?? 0.2), o.y ?? 1.7, VZ + (o.d ?? 5.2) - (o.push ?? 0.6)], [x + (o.lx ?? 0), o.ly ?? 1.9, VZ - 4], o.fov ?? 44)], dof: o.dof || N0 });
export const SHOTS = [
  { id: 'open', a: 0, b: 90, light: 'golden', at: [0, 1, -20], span: 60, cam: [k(0, [0, 6, 30], [0, 40, -300], 46), k(90, [0, 5, 20], [0, 42, -300], 44, { ease: ss })], dof: N0 },
  { id: 'puntod', a: 91, b: 221, light: 'golden', at: [0, 1, -20], span: 60, cam: [k(91, [0, 8, 12], [0, 50, -300], 46), k(221, [0, 9, 0], [0, 55, -300], 44, { ease: ss })], dof: N0 },
  vil('albay', 222, 277, 0, { y: 3.2, d: 14, ly: 4, push: 2, fov: 48 }),
  vil('magayon', 278, 393, 0, { d: 4.6, ly: 1.8, push: 0.8, dof: D([0, 1.6, VZ], 3) }),
  vil('makusog', 394, 461, 0, { d: 5.0, ly: 1.8, push: 0.5, dof: D([0, 1.6, VZ], 3) }),
  { id: 'river', a: 462, b: 539, light: 'day', at: [RX, 1, -4], span: 14, cam: [k(462, [RX + 1.0, 2.0, 2.0], [RX, 1.0, -4], 44), k(539, [RX + 0.8, 1.8, 1.2], [RX, 0.8, -4], 44)], kicks: [[500, 0.03]], dof: N0 },
  { id: 'rescue', a: 540, b: 687, light: 'day', at: [RX, 1, -4], span: 14, cam: [k(540, [RX + 0.4, 1.8, 1.4], [RX, 1.2, -4], 44), k(687, [RX + 0.3, 1.7, 0.6], [RX, 1.3, -4], 44)], dof: D([RX, 1.2, -4], 3) },
  vil('love', 688, 768, 0, { light: 'golden', d: 4.4, ly: 1.9, push: 0.6, dof: D([0, 1.6, VZ], 3) }),
  { id: 'pagtuga', a: 769, b: 919, light: 'golden', at: [PX, 1, -3], span: 16, cam: [k(769, [PX + 0.4, 2.0, 3.2], [PX, 2.2, -6], 46), k(919, [PX + 0.3, 1.9, 2.2], [PX, 2.0, -6], 44)], dof: D([PX, 1.6, -3], 3) },
  { id: 'gifts', a: 920, b: 1066, light: 'golden', at: [PX, 1, -3], span: 16, cam: [k(920, [PX + 0.2, 1.9, 2.8], [PX, 1.6, -4], 46), k(1066, [PX + 0.2, 1.8, 2.2], [PX, 1.6, -4], 44)], dof: N0 },
  vil('kidnap', 1067, 1162, 0, { light: 'golden', l2: 'night', lt: 0.5, d: 5.0, ly: 1.8, kicks: [[1094, 0.04]] }),
  vil('threat', 1163, 1263, 0, { light: 'golden', l2: 'night', lt: 0.6, d: 4.4, ly: 1.9, kicks: [[1165, 0.04]] }),
  vil('charge', 1264, 1365, 0, { light: 'night', d: 6.0, ly: 1.8, push: 1.2, kicks: [[1320, 0.05]] }),
  vil('battle', 1366, 1481, 0, { light: 'night', d: 4.6, ly: 1.4, push: 0.6, kicks: [[1370, 0.06], [1406, 0.07]] }),
  { id: 'burial', a: 1482, b: 1563, light: 'dawn', at: [BX, 1, -4], span: 14, cam: [k(1482, [BX + 0.4, 1.8, 0.8], [BX, 1.0, -6], 44), k(1563, [BX + 0.3, 1.7, 0.2], [BX, 1.0, -6], 44)], dof: D([BX, 0.8, -6], 3) },
  { id: 'grow', a: 1564, b: 1700, light: 'dawn', at: [BX, 1, -6], span: 40, cam: [k(1564, [BX + 0.3, 1.7, 0.2], [BX, 1.0, -6], 44), k(1700, [BX + 2, 18, 70], [BX, 22, -6], 48, { ease: ss })], kicks: [[1600, 0.03], [1647, 0.05]], dof: N0 },
  { id: 'cloud', a: 1701, b: 1850, light: 'golden', at: [0, 1, -20], span: 60, cam: [k(1701, [0, 8, -40], [0, 70, -300], 46), k(1850, [0, 10, -80], [0, 85, -300], 40, { ease: ss })], dof: N0 },
  { id: 'erupt', a: 1851, b: 2010, light: 'golden', l2: 'night', lt: 0.45, at: [0, 1, -20], span: 60, cam: [k(1851, [0, 10, -90], [0, 80, -300], 44), k(2010, [0, 9, -70], [0, 80, -300], 46)], kicks: [[1856, 0.05], [1905, 0.06]], dof: N0 },
  { id: 'closer', a: 2011, b: TOTAL - 1, light: 'golden', at: [0, 1, -20], span: 60, cam: [k(2011, [0, 5, 20], [0, 42, -300], 44), k(TOTAL, [0, 5, 16], [0, 42, -300], 44)], dof: N0 },
  { id: 'thumb', a: 9000, b: 9000, light: 'golden', l2: 'night', lt: 0.3, at: [30, 1, VZ], span: 30, cam: [k(9000, [30.1, 1.5, VZ + 3.6], [30, 3.0, VZ - 4], 52)], dof: N0 },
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
const mag = (f, pos, o = {}) => ch('mag', OUT.magayon, f, pos, { h: 1.9, ...o });
const pan = (f, pos, o = {}) => ch('pan', OUT.panganoron, f, pos, { h: 2.05, ...o });
const pag = (f, pos, o = {}) => ch('pag', OUT.pagtuga, f, pos, { h: 2.25, ...o });
const mak = (f, pos, o = {}) => ch('mak', OUT.makusog, f, pos, { h: 2.0, ...o });
const heart = (id, f, a, pos, h = 0.35, rise = 0.8, n = 60) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.08 * Math.sin(t * 9), pos[1] + rise * t, pos[2]], h * back(Math.min(1, t * 5)), 'ht', (g) => drawHeart(g), { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };
const cloudRing = (f, op = 1, s = 1) => [[-26, 0], [0, -4], [26, 0]].map(([dx, dy], i) => fx('cr' + i, [TOP[0] + dx * s, TOP[1] - 16 + dy + 2 * Math.sin(f * 0.02 + i), TOP[2] + 40], 34 * s, 'cw', (g) => drawCloud(g, 0), { unlit: false, order: 3, opacity: op }));
const giftPile = (f, x, z, s = 1, op = 1) => [[-0.7, 0], [0.7, 0.1], [0, 0.4]].map(([dx, dz], i) => fx('gp' + i, [x + dx * s, 0.45 * s, z + dz], 0.9 * s, 'gd', (g) => drawGold(g, 1), { order: 5, opacity: op }));

const lying = (id, who, pos) => fx(id, pos, 0.65, 'ly' + who.id, (g) => drawLying(g, { who, expr: 'pained', mode: 'stand', blink: 1, armL: ARM.hang, armR: ARM.hang, tilt: 0, headTilt: 0, facing: 0, look: 0, phase: 0 }), { unlit: false, order: 5, res: [1000, 600] });
// world animation: the burial mound and the volcano that grows out of it
export const tick = (H, f) => {
  const S = shotAt(f), t = S.id === 'grow' ? ss(win(f, 1580, 1690)) : S.id === 'burial' ? 0 : 0;
  if (H.grow) { const sc = S.id === 'grow' ? lerp(0.6, 32, t * t) : 0.001; H.grow.scale.setScalar(sc); H.grow.visible = S.id === 'grow'; }
  if (H.mound) H.mound.visible = S.id === 'burial' || (S.id === 'grow' && t < 0.05);
};

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && A.push(y)); else if (x) A.push(x); };
  switch (S.id) {
    case 'open': {
      add(fx('sunO', [70, 30, -330], 60, 'sun', (g) => glow(g, '255,220,160', 0.9), { order: 1 }));
      add(tag('my', f, 20, 90, [0, 17, -40], 'BULKANG MAYON', 8));
      add(label('ap', f, 40, 90, [0, 11.5, -40], 'PERPEKTONG APA', 5, '#ffe066'));
      break; }
    case 'puntod': {
      const hg = ss(win(f, 133, 170)); if (hg > 0.02) add(fx('hg', [0, 68, -215], 40, 'hg', (g) => { glow(g, '255,150,180', 0.8); g.save(); g.translate(g.canvas.width * 0.25, g.canvas.width * 0.25); g.scale(0.5, 0.5); drawHeart(g); g.restore(); }, { order: 4, opacity: hg }));
      add(label('pt', f, 136, 221, [0, 22, -90], 'PUNTOD?!', 12, '#ffffff'));
      break; }
    case 'albay': {
      for (let i = 0; i < 4; i++) add(ch('v' + i, OUT[VIL[i]], f, [-3 + i * 2, 0, VZ - 1 - (i % 2) * 2], { h: 1.9, expr: 'smile', armL: ARM.hang, armR: i % 2 ? ARM.wave : ARM.hang, still: true }));
      add(tag('ab', f, 226, 277, [0, 5.0, VZ], 'ALBAY', 1.2));
      break; }
    case 'magayon': {
      add(mag(f, [0, 0, VZ], { expr: 'smile', armL: ARM.hang, armR: ARM.hang }));
      for (const [a, x, y] of [[300, -0.6, 2.2], [320, 0.7, 2.0], [345, -0.4, 1.4]]) add(burst('sp' + a, f, a, [x, y, VZ + 0.2], 0.4, '#fff3b0', 18));
      add(tag('tm', f, 330, 393, [0, 2.45, VZ], 'DARAGANG MAGAYON', 0.36));
      add(label('ug', f, 290, 330, [0, 2.55, VZ], 'UBOD NG GANDA', 0.42, '#ff9ab8'));
      break; }
    case 'makusog': {
      add(mag(f, [0.55, 0, VZ], { expr: 'smile', armL: ARM.hang, armR: ARM.hang, facing: -1 }));
      add(mak(f, [-0.6, 0, VZ - 0.2], { expr: 'smile', armL: ARM.hip, armR: ARM.hip, facing: 1 }));
      add(tag('tk', f, 400, 461, [-0.6, 2.55, VZ], 'MAKUSOG (AMA)', 0.34));
      break; }
    case 'river': {
      const slip = f >= 490, t = ss(win(f, 490, 510));
      add(mag(f, [RX + lerp(-1.6, -0.3, t), lerp(0, -0.6, t), lerp(-3.4, -4, t)], { mode: slip ? 'fall' : 'stroll', phase: (f * 0.03) % 1, expr: slip ? 'shock' : 'smile', armL: ARM.up, armR: ARM.up, h: 1.9 }));
      add(fx('spl', [RX - 0.2, 0.5, -3.6], 1.6, 'spl' + q(win(f, 500, 520), 0.05), (g) => drawSpray(g, win(f, 500, 520)), { order: 7, opacity: f >= 500 && f <= 520 ? 1 : 0 }));
      add(label('nd', f, 492, 539, [RX, 2.2, -4], 'NADULAS!', 0.5, '#ff8a7a'));
      break; }
    case 'rescue': {
      const up = ss(win(f, 607, 650));
      add(mag(f, [RX - 0.4, lerp(-0.6, 0, up), -4], { mode: up > 0.5 ? 'stand' : 'fall', expr: up > 0.5 ? 'smile' : 'shock', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      const jx = lerp(RX + 2.6, RX + 0.6, ss(win(f, 548, 590)));
      add(pan(f, [jx, 0, -3.8], { mode: f < 590 ? 'stroll' : 'stand', phase: (f * 0.06) % 1, expr: 'stern', armL: ARM.hang, armR: ARM.reach, facing: -1 }));
      add(burst('rb', f, 600, [RX, 1.2, -3.8], 1.2, '#fff3b0'));
      add(tag('tp', f, 580, 687, [RX + 0.6, 2.6, -3.8], 'PANGANORON', 0.34));
      break; }
    case 'love': {
      add(fx('sunL', [30, 20, -250], 60, 'sun', (g) => glow(g, '255,200,140', 1), { order: 1 }));
      add(mag(f, [0.5, 0, VZ], { expr: 'smile', armL: ARM.hang, armR: ARM.hang, facing: -1 }));
      add(pan(f, [-0.5, 0, VZ], { expr: 'smile', armL: ARM.hang, armR: ARM.hang, facing: 1 }));
      add(heart('h1', f, 695, [0, 2.2, VZ + 0.1], 0.4)); add(heart('h2', f, 710, [-0.25, 2.35, VZ + 0.1], 0.28)); add(heart('h3', f, 722, [0.28, 2.3, VZ + 0.1], 0.32));
      add(label('pi', f, 700, 768, [0, 3.3, VZ], 'PAG-IBIG', 0.6, '#ff9ab8'));
      break; }
    case 'pagtuga': {
      add(pag(f, [PX, 0, -3.4], { expr: f >= 864 ? 'grin' : 'stern', armL: ARM.hip, armR: ARM.hip }));
      add(tag('tg', f, 820, 919, [PX, 2.9, -3.4], 'PAGTUGA', 0.4));
      add(label('mp', f, 864, 919, [PX, 3.4, -3.4], 'MAKAPANGYARIHAN', 0.44, '#ffe066'));
      break; }
    case 'gifts': {
      add(pag(f, [PX - 0.7, 0, -3.6], { expr: 'grin', armL: ARM.hang, armR: ARM.point, facing: 1 }));
      add(giftPile(f, PX + 0.6, -3.2, 1.2 * Math.max(0.05, ss(win(f, 924, 944)))));
      add(label('bb', f, 930, 990, [PX, 2.9, -3.4], 'BUNDOK-BUNDOK NA REGALO', 0.42, '#ffe066'));
      if (f >= 1000) { add(fx('xg', [PX + 0.6, 0.8, -3.0], 1.4 * back(win(f, 1000, 1010)), 'xg', drawX, { order: 8 })); add(label('hd', f, 1005, 1066, [PX, 2.9, -3.4], 'HINDI SIYA ANG MAHAL!', 0.42, '#ff8a7a')); }
      break; }
    case 'kidnap': {
      const t = ss(win(f, 1100, 1150));
      add(mak(f, [lerp(-0.4, -1.6, t), 0, VZ], { expr: 'shock', armL: ARM.up, armR: ARM.up, facing: 1 }));
      add(pag(f, [lerp(0.6, -0.6, t), 0, VZ + 0.2], { expr: 'stern', armL: ARM.reach, armR: ARM.hang, facing: -1 }));
      add(label('dk', f, 1094, 1162, [0, 2.9, VZ], 'DINUKOT!', 0.6, '#ff8a7a'));
      break; }
    case 'threat': {
      add(pag(f, [-0.6, 0, VZ], { expr: 'stern', armL: ARM.hang, armR: ARM.point, facing: 1 }));
      add(mag(f, [0.65, 0, VZ - 0.2], { expr: 'pained', armL: ARM.shield, armR: ARM.hang, facing: -1 }));
      add(label('pk', f, 1165, 1200, [0, 2.85, VZ], 'PAKASALAN MO AKO!', 0.5, '#ff8a7a'));
      add(label('ka', f, 1200, 1263, [0, 2.85, VZ], 'O ANG AMA MO…', 0.5, '#ffffff'));
      break; }
    case 'charge': {
      const t = ss(win(f, 1270, 1340));
      add(fx('moon', [-20, 30, -150], 18, 'moon', (g) => glow(g, '220,230,255', 1), { order: 1 }));
      add(pan(f, [lerp(3, 0.6, t), 0, VZ], { mode: t < 1 ? 'stroll' : 'stand', phase: (f * 0.08) % 1, expr: 'stern', armL: ARM.hang, armR: ARM.up, facing: -1 }));
      add(pag(f, [-1.0, 0, VZ - 0.4], { expr: 'stern', armL: ARM.shield, armR: ARM.point, facing: 1 }));
      add(label('sg', f, 1268, 1330, [0, 3.0, VZ], 'SUMUGOD!', 0.6, '#ffe066'));
      break; }
    case 'battle': {
      const down = f >= 1406;
      add(fx('moon', [-20, 30, -150], 18, 'moon', (g) => glow(g, '220,230,255', 1), { order: 1 }));
      for (const [a, x, y] of [[1368, -0.6, 1.4], [1380, 0.7, 1.7], [1392, 0, 1.2]]) { add(burst('bb' + a, f, a, [x, y, VZ + 0.3], 1.0, '#fff3b0')); add(puff('pp' + a, f, a + 2, [x, y - 0.4, VZ + 0.3], 0.8)); }
      if (f < 1400) for (let i = 0; i < 3; i++) add(fx('ar' + i, [lerp(2.5, -2.5, ((f * 0.04) + i * 0.33) % 1), 1.6 + i * 0.3, VZ + 0.5], 0.7, 'ar', drawArrow, { order: 7 }));
      if (!down) { add(mag(f, [0.45, 0, VZ], { expr: 'shock', armL: ARM.hang, armR: ARM.reach, facing: -1 })); add(pan(f, [-0.45, 0, VZ], { expr: 'stern', armL: ARM.reach, armR: ARM.hang, facing: 1 })); }
      else { add(lying('lm', OUT.magayon, [0.5, 0.32, VZ + 0.2])); add(lying('lp', OUT.panganoron, [-0.5, 0.32, VZ + 0.1])); }
      if (down) add(fx('sg', [0, 0.8, VZ - 0.3], 2.4, 'sg', (g) => glow(g, '255,200,220', 0.6), { order: 3, opacity: ss(win(f, 1410, 1440)) }));
      add(label('ns', f, 1420, 1481, [0, 2.6, VZ], 'NASAWI…', 0.5, '#ffffff'));
      break; }
    case 'burial': {
      add(mak(f, [BX - 1.2, 0, -5.6], { expr: 'pained', armL: ARM.hang, armR: ARM.reach, facing: 1 }));
      add(label('mg', f, 1490, 1563, [BX - 0.2, 2.6, -6], 'MAGKASAMA', 0.46, '#ff9ab8'));
      break; }
    case 'grow': {
      if (f < 1600) add(mak(f, [BX - 1.2, 0, -5.6], { expr: 'shock', armL: ARM.up, armR: ARM.up, facing: 1 }));
      add(label('lk', f, 1600, 1645, [BX, 3.5 + 8 * win(f, 1600, 1645), -2], 'LUMAKI NANG LUMAKI…', 1.4 + 4 * win(f, 1600, 1645), '#ffffff'));
      add(label('bk', f, 1650, 1700, [BX, 38, -2], 'BULKAN!', 10, '#ffe066'));
      add(burst('gb', f, 1647, [BX, 30, -4], 30, '#fff3b0', 18));
      break; }
    case 'cloud': {
      add(cloudRing(f, ss(win(f, 1705, 1760)), 1.1));
      add(label('pn', f, 1806, 1850, [0, 70, -200], '☁ PANGANORON', 14, '#ffffff'));
      break; }
    case 'erupt': {
      add(cloudRing(f, 1 - ss(win(f, 1855, 1880)), 1.1));
      const e = ss(win(f, 1856, 1880));
      if (e > 0.02) add(fx('er', [TOP[0], TOP[1] + 30 * e, TOP[2] + 20], 90 * e, 'er' + q((f * 0.05) % 1, 0.1), (g) => drawEruption(g, (f * 0.05) % 1), { order: 4, res: [512, 768] }));
      add(label('pg', f, 1905, 2010, [0, 62, -200], '🔥 PAGTUGA', 14, '#ff8a7a'));
      add(label('br', f, 1945, 2010, [0, 50, -200], 'BINABAWI ANG REGALO', 8, '#ffe066'));
      break; }
    case 'closer': {
      add(cloudRing(f, 1, 1.1));
      add(label('c1', f, 2013, TOTAL, [0, 12.5, -40], 'ANONG ALAMAT', 6, '#ffffff')); add(label('c2', f, 2018, TOTAL, [0, 7.8, -40], "ANG GUSTO N'YO NEXT?", 5, '#ffe066'));
      add(label('c3', f, 2066, TOTAL, [0, 2.2, -2], 'I-COMMENT! ↓', 1.6, '#ffffff'));
      break; }
    case 'thumb': {
      add(fx('er', [TOP[0], TOP[1] + 30, TOP[2] + 20], 90, 'er', (g) => drawEruption(g, 0.3), { order: 2, res: [512, 768] }));
      add(fx('tgw', [30, 1.6, VZ - 0.5], 3.4, 'tgw', (g) => glow(g, '255,200,150', 0.7), { order: 3 }));
      add(mag(9000, [29.65, 0, VZ], { expr: 'shock', armL: ARM.hang, armR: ARM.shield, facing: 1, noBlink: true }));
      add(pan(9000, [30.55, 0, VZ - 0.3], { expr: 'stern', armL: ARM.hang, armR: ARM.up, facing: -1, noBlink: true }));
      break; }
  }
  return A;
};

export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  for (const w of WIPES) if (f >= w && f <= w + 12) wipe = lerp(-0.35, 1.3, ss((f - w) / 12));
  if (f < 26) iris = lerp(0.0, 1.25, easeOut(f / 26));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[598, 604, 0.4], [1404, 1410, 0.7], [1645, 1653, 0.6], [1853, 1861, 0.7], [1903, 1909, 0.5]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
