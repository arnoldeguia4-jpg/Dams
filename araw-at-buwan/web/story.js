// Story timeline for "Ang Araw at ang Buwan" (Visayan folktale, Cole 1916): the Sun burns his star-children; the Moon strikes him with a banana
// tree; he throws sand in her face (the moon's spots) and has chased her ever since. Question first, answer at the end. TOTAL 2210.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawSun, drawMoon, drawHalo, drawNight, drawSpark, drawTear, drawBolt, drawRain, drawCloud, drawSpirit, drawStarKid, drawBananaTree, drawSand, sandFace, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { Z, THR, SX } from './world.js';

export const TOTAL = 2210;
export const MUSIC_STOP = 1618;
const IRIS_OUT = [2180, 2208];
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, Z], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const mcu = (a, b, x, o = {}) => [k(a, [x + (o.dx ?? 0.25), o.y ?? 1.6, Z + (o.d ?? 2.9)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r0 || 0 }), k(b, [x + (o.dx2 ?? o.dx ?? 0.1), o.y2 ?? o.y ?? 1.6, Z + (o.d ?? 2.9) - (o.push ?? 0.35)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r1 || 0 })];
const two = (a, b, o = {}) => [k(a, [o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.8)], [o.lx ?? 0, o.ly ?? 1.3, Z], o.fov ?? 40), k(b, [o.x2 ?? o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.8) - (o.push ?? 0.4)], [o.lx ?? 0, o.ly ?? 1.3, Z], o.fov ?? 40)];
const sky = (a, b, o = {}) => [k(a, [SX, 2.5, 10], [SX + (o.lx ?? 0), o.ly ?? 24, -100], o.fov ?? 44), k(b, [SX, 2.5, 9], [SX + (o.lx2 ?? o.lx ?? 0), o.ly2 ?? o.ly ?? 26, -100], o.fov2 ?? o.fov ?? 40, { ease: ss })];
export const SHOTS = [
  S('hook', 0, 104, 'moonlit', [k(0, [SX, 2.5, 10], [SX, 30, -100], 34), k(104, [SX, 2.5, 10], [SX, 30.4, -100], 16, { ease: ss })], { at: [SX, 1, 0], span: 60 }),
  S('chase', 105, 293, 'dusk', sky(105, 293, { ly: 26, lx: -10, lx2: 12, fov: 52, fov2: 50 }), { at: [SX, 1, 0], span: 60 }),
  S('family', 294, 562, 'heaven', [k(294, [-28, 16, 26], [-46, 12, -80], 46), k(400, [0.2, 2.2, Z + 6.0], [0, 1.4, Z], 44, { ease: ss }), k(562, [0.1, 2.0, Z + 5.0], [0, 1.4, Z], 44)], { span: 40 }),
  S('init', 563, 805, 'golden', mcu(563, 805, -0.4, { d: 3.6, push: 0.6, dx: -0.2, dx2: 0.1 }), { dof: D([-0.4, 1.4, Z]) }),
  S('bilin', 806, 912, 'heaven', mcu(806, 912, 0.4, { d: 3.0, push: 0.4, dx: 0.3, dx2: 0.1 }), { kicks: [[850, 0.04]], dof: D([0.4, 1.5, Z]) }),
  S('alis', 913, 1047, 'heaven', two(913, 1047, { d: 5.2, push: 0.5 }), { dof: N0 }),
  S('yakap', 1048, 1173, 'golden', two(1048, 1173, { d: 4.4, push: 0.5, x: -0.2, lx: -0.2 }), { l2: 'war', lt: 0.4, kicks: [[1100, 0.05]], dof: N0 }),
  S('uwi', 1174, 1248, 'war', two(1174, 1248, { d: 5.6, push: 0.4 }), { dof: N0 }),
  S('hampas', 1249, 1368, 'war', two(1249, 1368, { d: 5.6, push: 0.4, y: 1.5 }), { kicks: [[1300, 0.1], [1306, 0.05]], dof: N0 }),
  S('ganti', 1369, 1523, 'war', two(1369, 1523, { d: 5.4, push: 0.5, y: 1.4 }), { kicks: [[1462, 0.06]], dof: N0 }),
  S('takbo', 1524, 1617, 'dusk', [k(1524, [-1.2, 1.8, Z + 6.0], [0, 1.4, Z], 46), k(1617, [2.4, 1.8, Z + 6.0], [3.2, 1.4, Z], 46)], { span: 30 }),
  S('sagot', 1618, 1708, 'moonlit', [k(1618, [SX, 2.5, 10], [SX, 30, -100], 30), k(1708, [SX, 2.5, 10], [SX, 30.2, -100], 16, { ease: ss })], { at: [SX, 1, 0], span: 60 }),
  S('mukha', 1709, 1867, 'moonlit', mcu(1709, 1867, 0, { d: 2.6, push: 0.4 }), { dof: D([0, 1.5, Z]) }),
  S('habol', 1868, 2075, 'dusk', sky(1868, 2075, { ly: 26, lx: -14, lx2: 16, fov: 54, fov2: 52 }), { at: [SX, 1, 0], span: 60 }),
  S('outro', 2076, TOTAL - 1, 'moonlit', [k(2076, [SX, 2.5, 10], [SX + 6, 24, -100], 46), k(TOTAL, [SX, 2.5, 10], [SX + 6, 26, -100], 42)], { at: [SX, 1, 0], span: 60 }),
  S('thumb', 9000, 9000, 'war', [k(9000, [0, 1.5, Z + 4.8], [0, 1.45, Z], 42)], { dof: N0 }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- helpers ----------------
const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const R = (a) => (a ? a.map((v, i) => (i < 4 ? Math.round(v) : v)) : a);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: R(o.armL), armR: R(o.armR), tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, club: o.club, clubLen: o.clubLen, clubCol: o.clubCol, blind: o.blind, handEye: o.handEye, head: o.head, extra: o.extra };
  const key = JSON.stringify([s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.tilt, s.headTilt, s.facing, s.look, s.club, s.clubLen, s.blind, s.handEye, o.hk || '', who.id]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.jump || 0), pos[2]], h: o.h ?? 2.0, key, draw: (g) => drawChar(g, s), blob: o.blob, opacity: o.opacity, soft: o.opacity != null ? true : undefined, order: o.order };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity, roll: o.roll });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04) + col, (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }, { order: 7 }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }, { order: 8 }); };
// halo disc behind a god's head (sits 0.35 behind the card so it never covers the face)
const halo = (id, kind, f, x, z, o = {}) => { const a = o.a ?? 1; if (a <= 0.02) return null; const sz = (o.h ?? 1.9) * (o.s ?? 1);
  return fx(id, [x, o.y ?? 1.62, z - 0.35], sz, 'h' + kind + q(a, 0.05) + q((f * 0.01) % (Math.PI * 2), 0.02), (g) => drawHalo(g, kind, f * 0.01, a), { order: 2 }); };
const spark = (id, f, at, pos, h = 0.25, n = 24, col = '#ffffff') => { const t = (f - at) / n; if (t < 0 || t > 1) return null; const s = Math.sin(Math.PI * t);
  return fx(id, pos, h * s, 'sk' + col, (g) => drawSpark(g, col), { order: 8, roll: t * 2 }); };
const sparks = (pre, f, a, b, cx, cy, z, spread = 1.2, every = 6, col = '#fff6c0') => { const out = []; for (let s = a; s < b; s += every) { const i = (s * 7) % 11; out.push(spark(pre + s, f, s, [cx + (i / 11 - 0.5) * 2 * spread, cy + ((i * 3) % 7) / 7 * 0.9 - 0.2 + 0.4 * win(f, s, s + 24), z + 0.2], 0.22 + (i % 3) * 0.06, 24, col)); } return out; };
const sunFx = (id, pos, h, f, mood = 'happy', o = {}) => fx(id, pos, h, 'sun' + mood + q((f * 0.01) % 6.3, 0.05), (g) => drawSun(g, f * 0.01, mood, o.bright ?? 1), { order: o.order ?? 1, opacity: o.opacity });
const moonFx = (id, pos, h, o = {}) => fx(id, pos, h, 'moon' + q(o.bright ?? 1, 0.02) + (o.blind ? 1 : 0) + q(o.open ?? 1, 0.25) + (o.sad ? 1 : 0), (g) => drawMoon(g, o.bright ?? 1, o.blind ? 1 : 0, o.open ?? 1, o.sad), { order: o.order ?? 1, opacity: o.opacity });
const flame = (id, f, pos, h, ph = 0, op = 1) => fx(id, pos, h, 'fl' + q(((f * 0.06) + ph) % 1, 0.08), (g) => drawFlame(g, ((f * 0.06) + ph) % 1), { order: 3, res: [512, 768], opacity: op });
const bolt = (id, f, at, pos, h = 6, n = 6) => (f >= at && f < at + n ? fx(id, pos, h, 'bolt', drawBolt, { order: 2, opacity: 1 - (f - at) / n }) : null);
const tear = (id, f, a, pos, n = 40) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0], pos[1] - 0.25 * easeIn(t), pos[2] + 0.05], 0.09, 'tear', drawTear, { order: 9, opacity: 1 - ss(win(t, 0.75, 1)) }); };
const A = (f, keys) => { // arm keyframes [[frame, arm], ...] -> eased arm
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [fa, a] = keys[i - 1], [fb, b, e] = keys[i]; return mixArm(a, b, (e || ss)(win(f, fa, fb))); }
  return keys[keys.length - 1][1];
};
const P = (f, keys) => { // number keyframes
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [fa, a] = keys[i - 1], [fb, b, e] = keys[i]; return lerp(a, b, (e || ss)(win(f, fa, fb))); }
  return keys[keys.length - 1][1];
};
const hop = (f, at, hgt = 0.12, n = 12) => (f >= at && f < at + n ? hgt * Math.sin(Math.PI * (f - at) / n) : 0);

const araw = (f, pos, o = {}) => ch('araw', OUT.apolaki, f, pos, { h: 2.15, ...o });
const buwan = (f, pos, o = {}) => ch('buwan', OUT.mayari, f, pos, { h: 2.0, ...o });
const kid = (id, f, pos, h = 0.45, mood = 'happy') => fx(id, [pos[0], pos[1] + 0.05 * Math.sin(f * 0.1 + pos[0] * 3), pos[2]], h, 'k' + mood + q((f * 0.02) % 1, 0.1), (g) => drawStarKid(g, mood, f * 0.02), { order: 6 });
const banana = (pos, h, roll) => fx('ban', pos, h, 'ban', drawBananaTree, { order: 7, res: [512, 768], roll });
const sand = (f, a, pos, h = 1.4, n = 18) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx('sand', pos, h, 'sd' + q(t, 0.05), (g) => drawSand(g, t), { order: 8 }); };
const KIDS = [[-0.9, 1.5], [-0.3, 2.0], [0.35, 1.7], [0.95, 1.35], [0.1, 0.9]];
const kids = (f, cx, z, mood = () => 'happy', sc = 1) => KIDS.map(([x, y], i) => kid('kd' + i, f, [cx + x * sc, y, z + 0.4], 0.42, mood(i)));

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  switch (Sh.id) {
    case 'hook': { add(fx('mg', [SX, 30, -102], 36, 'mg', (g) => glow(g, '170,190,255', 0.5), { order: 0 })); add(moonFx('moon', [SX, 30, -100], 18, { bright: 0.95, open: 1 })); break; }
    case 'chase': { // the sun chasing the moon across the sky
      const t = win(f, 105, 293);
      add(moonFx('moon', [SX + lerp(-4, 14, t), 26 + 2 * Math.sin(t * 3), -100], 16, { bright: 1, sad: 1 }));
      add(sunFx('sun', [SX + lerp(-22, -2, t), 25, -100], 20, f, 'angry'));
      break; }
    case 'family': { // husband and wife in the sky house, with their star children
      add(araw(f, [-0.65, 0, Z], { expr: 'grin', facing: 1, armL: ARM.hang, armR: ARM.wave }));
      add(buwan(f, [0.65, 0, Z], { expr: 'smile_closed', facing: -1, armR: ARM.hang, armL: ARM.hang }));
      add(halo('ha', 'sun', f, -0.65, Z, { a: 0.7, s: 0.9, y: 1.72 })); add(halo('hm', 'moon', f, 0.65, Z, { a: 0.7, s: 0.9, y: 1.6 }));
      if (f >= 473) add(kids(f, 0, Z, () => 'happy', 1.1)); add(burst('kb', f, 473, [0, 1.6, Z + 0.4], 1.6, '#fff3b0', 14));
      break; }
    case 'init': { // he loves them, but he is too hot: a hug burns
      const hot = ss(win(f, 645, 680)), hug = f >= 707;
      add(halo('hh', hot > 0.5 ? 'red' : 'sun', f, -0.4, Z, { a: 0.6 + 0.4 * hot, s: 1.0 + 0.3 * hot, y: 1.72 }));
      add(araw(f, [-0.4, 0, Z], { expr: hug ? (f >= 758 ? 'shock' : 'smile_closed') : 'grin', facing: 1, armL: hug ? ARM.reach : ARM.hang, armR: hug ? ARM.reach : ARM.hang }));
      add(kid('k0', f, [lerp(0.6, 0.15, ss(win(f, 707, 740))), 1.3, Z + 0.4], 0.5, f >= 758 ? 'cry' : 'happy'));
      if (f >= 758) add(puff('pp', f, 758, [0.15, 1.5, Z + 0.5], 0.7, 20));
      break; }
    case 'bilin': { // "Huwag mong hahawakan ang mga bata!"
      add(halo('hm', 'moon', f, 0.4, Z, { a: 0.8, s: 1.0, y: 1.6 }));
      add(buwan(f, [0.4, 0, Z], { expr: f < 848 ? 'stern' : 'shock', facing: -1, armR: ARM.hang, armL: A(f, [[840, ARM.hang], [850, ARM.point, back]]) }));
      break; }
    case 'alis': { // she leaves; he looks at the children
      const go = ss(win(f, 925, 985));
      if (go < 0.98) add(buwan(f, [lerp(0.7, 3.0, go), 0, Z - go], { expr: 'smile', facing: 1, mode: go > 0.02 ? 'stroll' : 'stand', phase: (f * 0.05) % 1, armR: ARM.hang, armL: ARM.wave }));
      add(araw(f, [-0.6, 0, Z], { expr: f < 990 ? 'smile' : 'nervous', facing: 1, armL: ARM.hang, armR: f < 990 ? ARM.wave : ARM.chest }));
      add(kids(f, 0.4, Z, () => 'happy', 0.7));
      break; }
    case 'yakap': { // he hugs them anyway — some are burnt
      const hug = ss(win(f, 1048, 1080));
      add(halo('hh', 'red', f, -0.3, Z, { a: 0.9, s: 1.2 + 0.2 * hug, y: 1.72 }));
      add(araw(f, [-0.3, 0, Z], { expr: f < 1099 ? 'smile_closed' : 'shock', facing: 1, armL: ARM.reach, armR: ARM.reach }));
      add(KIDS.map(([x, y], i) => kid('kd' + i, f, [lerp(0.9, 0.55, hug) + x * 0.35, 0.6 + y * 0.6, Z + 0.4], 0.38, f >= 1099 && i % 2 === 0 ? 'burnt' : f >= 1099 ? 'cry' : 'happy')));
      add(burst('yb', f, 1099, [0.1, 1.5, Z + 0.5], 1.6, '#ffb070', 14));
      break; }
    case 'uwi': { // she comes home and sees
      add(buwan(f, [0.6, 0, Z], { expr: 'shock', facing: -1, armR: ARM.shield, armL: ARM.up }));
      add(araw(f, [-0.6, 0, Z], { expr: 'nervous', facing: 1, armL: ARM.hang, armR: ARM.chest }));
      add(kids(f, 0.05, Z, (i) => (i % 2 === 0 ? 'burnt' : 'cry'), 0.5));
      break; }
    case 'hampas': { // she strikes him with a banana tree
      const H = 1300, sw = f < H - 12 ? -0.9 * ss(win(f, 1255, H - 12)) : f < H ? lerp(-0.9, 0.9, easeIn(win(f, H - 12, H))) : 0.9 - 0.4 * ss(win(f, H, H + 30));
      add(buwan(f, [0.6, 0, Z], { expr: 'stern', facing: -1, armR: ARM.hang, armL: f < H ? ARM.up : ARM.strike }));
      add(banana([0.4 - 0.4 * Math.sin(sw), 1.7, Z + 0.3], 1.6, sw + 0.4));
      add(araw(f, [lerp(-0.6, -0.9, ss(win(f, H, H + 10))), 0, Z], { expr: f < H ? 'nervous' : 'dazed', facing: 1, armL: ARM.shield, armR: ARM.hang, headTilt: f < H ? 0 : 10 }));
      add(burst('hb', f, H, [-0.4, 1.7, Z + 0.4], 1.4, '#ffffff', 14));
      break; }
    case 'ganti': { // he scoops sand and throws it in her face
      const scoop = f >= 1413 && f < 1455, thr = f >= 1455;
      add(araw(f, [-0.6, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hang, armR: scoop ? ARM.low : thr ? ARM.strike : ARM.hang, headTilt: scoop ? 8 : 0 }));
      add(buwan(f, [0.6, 0, Z], { expr: f < 1462 ? 'stern' : 'pained', facing: -1, armR: ARM.hang, armL: f < 1462 ? ARM.hang : ARM.face, head: f >= 1470 ? sandFace : undefined, hk: f >= 1470 ? 'sand' : '' }));
      add(sand(f, 1452, [0.1, 1.65, Z + 0.4], 1.6, 40));
      break; }
    case 'takbo': { // she runs with the remaining stars; he chases
      const t = win(f, 1524, 1617);
      add(buwan(f, [lerp(0.6, 4.4, t), 0, Z], { expr: 'pained', facing: 1, mode: 'stroll', phase: (f * 0.09) % 1, armR: ARM.hang, armL: ARM.hang, head: sandFace, hk: 'sand' }));
      add(kids(f, lerp(0.9, 4.7, t), Z - 0.3, () => 'cry', 0.5));
      if (f >= 1640 - 60) add(araw(f, [lerp(-1.6, 2.4, ss(win(f, 1560, 1617))), 0, Z], { expr: 'stern', facing: 1, mode: 'stroll', phase: (f * 0.09) % 1, armL: ARM.hang, armR: ARM.reach }));
      break; }
    case 'sagot': { add(fx('mg', [SX, 30, -102], 36, 'mg', (g) => glow(g, '170,190,255', 0.5), { order: 0 })); add(moonFx('moon', [SX, 30, -100], 18, { bright: 0.95, open: 1 })); add(burst('sb', f, 1680, [SX, 30, -99], 10, '#e0d0a0', 16)); break; }
    case 'mukha': { // the sand marks on her face
      add(halo('hm', 'moon', f, 0, Z, { a: 0.7, s: 1.0, y: 1.6 }));
      add(buwan(f, [0, 0, Z], { expr: 'pained', armR: ARM.hang, armL: f < 1780 ? ARM.chest : ARM.hang, head: sandFace, hk: 'sand' }));
      break; }
    case 'habol': { // still chasing: nearly caught… and she gets away
      const t = win(f, 1868, 2075), close = f >= 1955 && f < 2009 ? ss(win(f, 1955, 1985)) : f >= 2009 ? 1 - ss(win(f, 2009, 2050)) : 0;
      add(moonFx('moon', [SX + lerp(-6, 16, t), 26, -100], 16, { bright: 1 }));
      add(sunFx('sun', [SX + lerp(-24, -4, t) + 10 * close, 25, -100], 20, f, 'angry'));
      break; }
    case 'outro': {
      add(moonFx('moon', [SX + 6, 26, -100], 16, { bright: 1 }));
      for (let i = 0; i < 14; i++) add(spark('o' + i, f, 2076 + i * 3, [SX - 8 + (i * 37) % 28, 18 + (i * 13) % 14, -98], 0.9, 400, '#fffbe0'));
      break; }
    case 'thumb': { // the sand flies at her face, banana tree in hand
      add(halo('hh', 'red', 9000, -0.6, Z, { a: 1, s: 1.0, y: 1.72 })); add(halo('hm', 'moon', 9000, 0.65, Z, { a: 0.9, s: 1.0, y: 1.6 }));
      add(araw(9000, [-0.6, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hang, armR: ARM.strike, noBlink: true }));
      add(buwan(9000, [0.65, 0, Z], { expr: 'shock', facing: -1, armR: ARM.hang, armL: ARM.up, noBlink: true }));
      add(banana([0.75, 2.0, Z + 0.3], 1.3, 0.3)); add(fx('sand', [0.25, 1.65, Z + 0.4], 1.5, 'sdt', (g) => drawSand(g, 0.4), { order: 8 }));
      break; }
  }
  return out;
};
export const tick = () => {};
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  if (f < 18) iris = lerp(0.0, 1.25, easeOut(f / 18));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[290, 298, 0.5], [1097, 1103, 0.5], [1299, 1301, 0.25], [1458, 1462, 0.3], [1614, 1622, 0.5]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
