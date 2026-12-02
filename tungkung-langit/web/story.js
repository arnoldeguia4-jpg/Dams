// Story timeline for "Tungkung Langit at Alunsina" (Panay Visayan myth, after F. Landa Jocano): the jealous goddess leaves; her necklace, comb
// and crown become the stars, moon and sun; thunder is Tungkung Langit crying for her. TOTAL 2107. No narration text on screen.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawSun, drawMoon, drawHalo, drawNight, drawSpark, drawTear, drawBolt, drawRain, drawCloud, drawSpirit, drawNecklace, drawComb, drawCrown, alJewels, alNeck, glow, Pen, fxBurst, fxPuff } from './cast.js';
import { Z, THR, SX } from './world.js';

export const TOTAL = 2107;
export const MUSIC_STOP = 1735;
const IRIS_OUT = [2076, 2105];
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, Z], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const mcu = (a, b, x, o = {}) => [k(a, [x + (o.dx ?? 0.25), o.y ?? 1.6, Z + (o.d ?? 2.9)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r0 || 0 }), k(b, [x + (o.dx2 ?? o.dx ?? 0.1), o.y2 ?? o.y ?? 1.6, Z + (o.d ?? 2.9) - (o.push ?? 0.35)], [x, o.ly ?? 1.5, Z], o.fov ?? 40, { roll: o.r1 || 0 })];
const two = (a, b, o = {}) => [k(a, [o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.8)], [o.lx ?? 0, o.ly ?? 1.3, Z], o.fov ?? 40), k(b, [o.x2 ?? o.x ?? 0, o.y ?? 1.5, Z + (o.d ?? 4.8) - (o.push ?? 0.4)], [o.lx ?? 0, o.ly ?? 1.3, Z], o.fov ?? 40)];
const sky = (a, b, o = {}) => [k(a, [SX, 2.5, 10], [SX + (o.lx ?? 0), o.ly ?? 24, -100], o.fov ?? 44), k(b, [SX, 2.5, 9], [SX + (o.lx2 ?? o.lx ?? 0), o.ly2 ?? o.ly ?? 26, -100], o.fov2 ?? o.fov ?? 40, { ease: ss })];
export const SHOTS = [
  S('hook', 0, 143, 'rainy', sky(0, 143, { ly: 18, ly2: 22, fov: 48, fov2: 42 }), { at: [SX, 1, 0], span: 60, kicks: [[20, 0.06], [96, 0.05]] }),
  S('cry', 144, 215, 'rainy', mcu(144, 215, 0, { d: 2.8, push: 0.4 }), { kicks: [[150, 0.03]], dof: D([0, 1.5, Z]) }),
  S('noon', 216, 403, 'dim', [k(216, [-12, 14, 30], [-30, 8, -80], 46), k(403, [0.3, 2.4, Z + 7.5], [0, 1.6, Z], 44, { ease: ss })], { span: 50 }),
  S('tl', 404, 587, 'dim', mcu(404, 587, 0, { d: 3.3, push: 0.5, dx: -0.3, dx2: 0.15 }), { dof: D([0, 1.5, Z]) }),
  S('al', 588, 681, 'dim', mcu(588, 681, 0, { d: 2.9, push: 0.4, dx: 0.3, dx2: -0.1 }), { dof: D([0, 1.5, Z]) }),
  S('selos', 682, 865, 'dim', two(682, 865, { d: 5.8, push: 0.5 }), { dof: N0 }),
  S('huli', 866, 990, 'dim', two(866, 990, { d: 5.2, push: 0.4 }), { l2: 'storm', lt: 0.3, kicks: [[928, 0.07]], dof: D([0, 1.5, Z]) }),
  S('away', 991, 1092, 'dim', two(991, 1092, { d: 5.6, push: 0.3, ly: 1.5 }), { l2: 'storm', lt: 0.3, kicks: [[993, 0.04]], dof: N0 }),
  S('dilim', 1093, 1284, 'dim', mcu(1093, 1284, 0, { d: 3.2, push: 0.5, y: 1.7, ly: 1.3 }), { dof: D([0, 1.4, Z]) }),
  S('bituin', 1285, 1402, 'dim', [k(1285, [0.3, 1.4, Z + 3.6], [0, 1.8, Z], 42), k(1402, [0.2, 1.2, Z + 4.4], [0, 4.5, Z - 6], 46, { ease: ss })], { dof: N0 }),
  S('buwan', 1403, 1474, 'moonlit', [k(1403, [0.2, 1.3, Z + 4.4], [0, 3.6, Z - 6], 44), k(1474, [0.2, 1.3, Z + 4.2], [-0.8, 4.6, Z - 6], 44)], { dof: N0 }),
  S('araw', 1475, 1552, 'moonlit', [k(1475, [0.2, 1.3, Z + 4.2], [0.6, 4.2, Z - 6], 44), k(1552, [0.2, 1.4, Z + 4.6], [0.8, 4.4, Z - 6], 44)], { l2: 'heaven', lt: 0, dof: N0 }),
  S('hope', 1553, 1676, 'heaven', mcu(1553, 1676, 0, { d: 3.4, push: 0.5, y: 1.3, ly: 1.75 }), { dof: D([0, 1.5, Z]) }),
  S('wala', 1677, 1734, 'dusk', [k(1677, [1.2, 2.6, Z + 7.0], [0, 1.4, Z], 44), k(1734, [1.0, 2.8, Z + 8.0], [0, 1.4, Z], 44)], { dof: N0 }),
  S('kulog', 1735, 1856, 'rainy', mcu(1735, 1856, 0, { d: 3.0, push: 0.4, r0: -2, r1: 2 }), { kicks: [[1738, 0.07], [1790, 0.06], [1840, 0.05]], dof: D([0, 1.5, Z]) }),
  S('tawag', 1857, 1968, 'rainy', [k(1857, [0.4, 1.0, Z + 3.4], [0, 2.0, Z], 44), k(1968, [0.3, 0.9, Z + 4.4], [0, 2.6, Z], 46, { ease: ss })], { kicks: [[1862, 0.06], [1920, 0.06]], dof: N0 }),
  S('outro', 1969, TOTAL - 1, 'moonlit', [k(1969, [0.6, 1.9, Z + 7.2], [0, 2.4, Z - 4], 44), k(TOTAL, [0.5, 1.8, Z + 6.4], [0, 2.6, Z - 4], 44)], { dof: N0 }),
  S('thumb', 9000, 9000, 'rainy', [k(9000, [0, 1.5, Z + 3.3], [0, 1.75, Z], 44)], { dof: N0 }),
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

const tl = (f, pos, o = {}) => ch('tl', OUT.tl, f, pos, { h: 2.25, ...o });
const al = (f, pos, o = {}) => { const j = o.jewels ?? { comb: 1, crown: 1, neck: 1 }; return ch('al', OUT.al, f, pos, { h: 1.98, head: alJewels(j), extra: alNeck(!!j.neck), hk: JSON.stringify(j), ...o }); };
const STAFF = { club: 'R', clubLen: 84, clubCol: '#c9a040' };
const rain = (f, op = 1) => fx('rain', [0, 0, 0], 1, 'rn' + (f % 6), (g) => drawRain(g, (f % 6) / 6, 90), { order: 9, opacity: op, res: [512, 512] });
const rainAt = (f, pos, h, op = 0.8) => ({ ...rain(f, op), pos, h });
const cloudC = (id, pos, h, dark = 1, op = 1) => fx(id, pos, h, 'cl' + dark, (g) => drawCloud(g, dark), { order: 2, unlit: false, opacity: op });
const jewel = (id, kind, pos, h, o = {}) => fx(id, pos, h, 'jw' + kind, kind === 'neck' ? drawNecklace : kind === 'comb' ? drawComb : drawCrown, { order: o.order ?? 7, roll: o.roll, opacity: o.opacity });
const spirit = (f, pos, h = 0.9, calm = 1) => fx('sp', pos, h, 'sp' + calm + q((f * 0.03) % 1, 0.1), (g) => drawSpirit(g, (f * 0.03) % 1, '170,230,255', calm), { order: 6, res: [512, 768] });
// the star field: individual sparks scattered high behind, revealed from frame `a`
const STARS = Array.from({ length: 34 }, (_, i) => [((i * 97.3) % 10) - 5, 2.6 + ((i * 41.7) % 5), Z - 6 - (i % 3)]);
const stars = (f, a, n = 34) => STARS.slice(0, n).map(([x, y, z], i) => { const t = ss(win(f, a + (i % 8) * 3, a + 18 + (i % 8) * 3)); if (t <= 0.01) return null;
  return fx('st' + i, [x, y, z], (0.14 + (i % 3) * 0.06) * t * (0.85 + 0.15 * Math.sin(f * 0.2 + i)), 'stw', (g) => drawSpark(g, '#fffbe0'), { order: 1 }); });
const SUNP = [1.7, 4.3, Z - 6], MOONP = [-1.6, 4.1, Z - 6];
const flyUp = (f, a, b, from, to) => { const t = easeOut(win(f, a, b)); return [lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)]; };

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  switch (Sh.id) {
    case 'hook': { // storm sky: thunder rolls
      for (const [i, [dx, dy, s]] of [[-14, 20, 22], [10, 24, 26], [-2, 30, 20], [16, 16, 18]].entries()) add(cloudC('c' + i, [SX + dx + 0.5 * Math.sin(f * 0.01 + i), dy, -90], s, 1));
      for (const [at, x] of [[18, -6], [60, 7], [94, 1]]) add(bolt('b' + at, f, at, [SX + x, 14, -80], 18, 7));
      add(rainAt(f, [SX, 2.6, 4], 7, 0.7));
      break; }
    case 'cry': { // a god crying in the rain
      add(tl(f, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.chest, headTilt: -4 }));
      add(tear('t', f, 150, [-0.12, 1.55, Z])); add(tear('t2', f, 180, [0.1, 1.55, Z]));
      add(bolt('b', f, 148, [1.5, 4.5, Z - 6], 5, 6));
      add(rainAt(f, [0, 1.5, Z + 1.5], 3.2, 0.6));
      break; }
    case 'noon': { // the sky world, no sun, moon or stars; the couple together
      add(tl(f, [-0.5, 0, Z], { expr: 'smile', facing: 1, armL: ARM.hang, armR: ARM.hang, ...STAFF, armR: ARM.hold }));
      add(al(f, [0.5, 0, Z], { expr: 'smile_closed', facing: -1, armR: ARM.hang, armL: ARM.hang }));
      break; }
    case 'tl': { // Tungkung Langit holds up the sky with his pillar-staff
      const up = A(f, [[480, ARM.hold], [498, ARM.up.slice(0, 4).concat([1]), back]]);
      add(tl(f, [0, 0, Z], { expr: f < 495 ? 'smile' : 'grin', armL: f >= 495 ? ARM.cheer : ARM.hang, armR: up, ...STAFF, jump: hop(f, 497, 0.06) }));
      add(burst('tb', f, 500, [0.45, 2.8, Z + 0.1], 1.0, '#fff3b0', 14));
      add(sparks('ts', f, 500, 587, 0, 2.6, Z - 0.3, 1.2, 6));
      break; }
    case 'al': { // Alunsina, her jewels glinting one by one
      add(halo('ah', 'moon', f, 0, Z, { a: 0.5, s: 0.9, y: 1.6 }));
      add(al(f, [0, 0, Z], { expr: f < 625 ? 'smile' : 'smile_closed', armR: ARM.hang, armL: A(f, [[600, ARM.hang], [614, ARM.wave, back]]) }));
      add(spark('j1', f, 600, [0.18, 1.86, Z + 0.2], 0.22, 22)); add(spark('j2', f, 622, [0.0, 2.02, Z + 0.2], 0.26, 22)); add(spark('j3', f, 642, [0.0, 1.32, Z + 0.2], 0.24, 22));
      break; }
    case 'selos': { // she sulks; he leaves for work; she sends the breeze after him
      const leave = ss(win(f, 750, 830));
      add(al(f, [0.55, 0, Z], { expr: f < 800 ? 'stern' : 'smile', facing: -1, armR: ARM.hip, armL: f < 800 ? ARM.hip : A(f, [[800, ARM.hip], [812, ARM.point, back]]) }));
      if (leave < 0.98) add(tl(f, [lerp(-0.55, -2.6, leave), 0, Z - 0.6 * leave], { expr: 'smile', facing: leave > 0.05 ? -1 : 1, mode: leave > 0.02 && leave < 0.98 ? 'stroll' : 'stand', phase: (f * 0.04) % 1, armL: ARM.hang, ...STAFF, armR: ARM.hold }));
      if (f >= 800) { const t = ss(win(f, 818, 862)); add(spirit(f, [lerp(0.1, -0.9, t), 1.4 + 0.15 * Math.sin(f * 0.15), Z + 0.2], 0.8, 1)); add(burst('sb', f, 802, [0.2, 1.4, Z + 0.2], 0.8, '#dff6ff', 14)); }
      break; }
    case 'huli': { // he catches the spying breeze, turns on her
      const turn = f >= 926;
      add(tl(f, [-0.55, 0, Z], { expr: turn ? 'stern' : 'shock', facing: turn ? 1 : -1, armL: turn ? ARM.hang : ARM.reach, armR: turn ? ARM.point : ARM.hold, club: turn ? undefined : 'R', clubLen: 84, clubCol: '#c9a040', jump: hop(f, 928, 0.07) }));
      add(spirit(f, [-1.0 + 0.04 * Math.sin(f * 0.8), 1.45, Z + 0.25], 0.7, 0));
      add(al(f, [0.6, 0, Z], { expr: turn ? 'shock' : 'nervous', facing: -1, armR: ARM.hang, armL: turn ? ARM.shield : ARM.hang }));
      add(halo('rh', 'red', f, -0.55, Z, { a: turn ? 0.9 : 0, s: 1.0, y: 1.8 }));
      break; }
    case 'away': { // the quarrel; she flies away, leaving her jewels behind
      const go = ss(win(f, 1031, 1080));
      add(tl(f, [-0.55, 0, Z], { expr: f < 1031 ? 'stern' : 'shock', facing: 1, armL: ARM.hang, armR: f < 1031 ? ARM.point : ARM.reach }));
      if (go < 0.98) add(al(f, [lerp(0.55, 1.4, go), 2.8 * go * go, Z - 2.5 * go], { expr: f < 1031 ? 'stern' : 'pained', facing: f < 1031 ? -1 : 1, armR: ARM.hang, armL: ARM.hang, jewels: f < 1036 ? undefined : {}, opacity: 1 - go * 0.9 }));
      if (f >= 1036) { add(jewel('jn', 'neck', [0.45, 0.25, Z + 0.4], 0.6)); add(jewel('jc', 'comb', [0.85, 0.18, Z + 0.5], 0.38, { roll: 0.3 })); add(jewel('jk', 'crown', [0.05, 0.2, Z + 0.55], 0.42)); add(burst('jb', f, 1036, [0.5, 0.4, Z + 0.4], 0.8, '#fff3b0', 12)); }
      break; }
    case 'dilim': { // dark and lonely; he picks up her jewels
      const pick = f >= 1185;
      add(tl(f, [0, 0, Z], { expr: pick ? 'neutral' : 'pained', armL: pick ? ARM.hold : ARM.hang, armR: pick ? ARM.hold : ARM.hang, headTilt: pick ? 0 : -6 }));
      if (!pick) { add(jewel('jn', 'neck', [0.35, 0.18, Z + 0.35], 0.42)); add(jewel('jc', 'comb', [0.65, 0.12, Z + 0.45], 0.26, { roll: 0.3 })); add(jewel('jk', 'crown', [-0.4, 0.15, Z + 0.45], 0.3)); }
      else { add(jewel('jn', 'neck', [-0.32, 1.12, Z + 0.4], 0.34)); add(jewel('jc', 'comb', [0.0, 1.12, Z + 0.42], 0.24)); add(jewel('jk', 'crown', [0.32, 1.1, Z + 0.4], 0.28)); add(burst('pb', f, 1186, [0, 1.15, Z + 0.4], 0.6, '#fff3b0', 12)); }
      break; }
    case 'bituin': { // the necklace thrown up bursts into stars
      const thr = f >= 1300;
      add(tl(f, [0, 0, Z], { expr: thr ? 'grin' : 'neutral', armL: ARM.hang, armR: thr ? A(f, [[1300, ARM.hold], [1308, ARM.cheer, back]]) : ARM.hold }));
      if (f < 1340) add(jewel('jn', 'neck', thr ? flyUp(f, 1300, 1340, [0.3, 1.3, Z + 0.3], [0, 4.6, Z - 5]) : [0.3, 1.2, Z + 0.35], 0.34 + 0.3 * win(f, 1300, 1340), { roll: (f - 1300) * 0.12 }));
      add(burst('nb', f, 1340, [0, 4.6, Z - 5], 3.0, '#fffbe0', 16)); add(stars(f, 1342));
      break; }
    case 'buwan': { // the comb becomes the moon
      add(stars(f, 0));
      if (f < 1436) add(jewel('jc', 'comb', flyUp(f, 1405, 1436, [0.2, 1.4, Z + 0.4], MOONP), 0.3 + 0.6 * win(f, 1405, 1436), { roll: (f - 1405) * 0.15 }));
      const m = ss(win(f, 1436, 1452)); if (m > 0.01) add(moonFx('moon', MOONP, 2.0 * back(m), { bright: 1, order: 2 }));
      add(burst('mb', f, 1436, MOONP, 3.2, '#dfe6ff', 16));
      break; }
    case 'araw': { // the crown becomes the sun
      add(stars(f, 0)); add(moonFx('moon', MOONP, 2.0, { bright: 1, order: 2 }));
      if (f < 1507) add(jewel('jk', 'crown', flyUp(f, 1477, 1507, [0.3, 1.4, Z + 0.4], SUNP), 0.3 + 0.7 * win(f, 1477, 1507), { roll: (f - 1477) * 0.1 }));
      const s2 = ss(win(f, 1507, 1524)); if (s2 > 0.01) add(sunFx('sun', SUNP, 2.8 * back(s2), f, 'happy', { order: 2 }));
      add(burst('sb', f, 1507, SUNP, 4.0, '#fff3b0', 16));
      break; }
    case 'hope': { // he waits, hopeful, under the new sky
      add(stars(f, 0, 20)); add(moonFx('moon', [-1.4, 3.4, Z - 5], 1.6, { bright: 1, order: 1 })); add(sunFx('sun', [1.5, 3.6, Z - 5], 2.2, f, 'happy', { order: 1 }));
      add(tl(f, [0, 0, Z], { expr: f < 1640 ? 'smile' : 'relief', armL: ARM.hang, armR: A(f, [[1590, ARM.hang], [1606, ARM.raise.concat([1]), back]]), headTilt: 4 }));
      break; }
    case 'wala': { // she never comes back
      add(sunFx('sun', [3, 6, Z - 8], 2.6, f, 'sad', { order: 1 }));
      add(tl(f, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.hang, headTilt: -8 }));
      break; }
    case 'kulog': { // thunder: Tungkung Langit crying
      for (const [at, x] of [[1736, 1.6], [1788, -1.8], [1838, 1.2]]) add(bolt('b' + at, f, at, [x, 4.6, Z - 6], 5.5, 7));
      add(tl(f, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.chest, headTilt: -4 }));
      for (const a of [1745, 1775, 1805, 1835]) add(tear('t' + a, f, a, [a % 2 ? 0.1 : -0.12, 1.55, Z]));
      add(rainAt(f, [0, 1.5, Z + 1.4], 3.2, 0.6));
      break; }
    case 'tawag': { // calling her name to the sky
      for (const [at, x] of [[1860, -1.5], [1918, 1.7]]) add(bolt('b' + at, f, at, [x, 5.0, Z - 6], 6, 7));
      add(tl(f, [0, 0, Z], { expr: 'pained', armL: ARM.cheer, armR: ARM.cheer, headTilt: 6 }));
      add(rainAt(f, [0, 1.8, Z + 1.6], 3.6, 0.6));
      break; }
    case 'outro': { // the night sky she left behind
      add(stars(f, 0)); add(moonFx('moon', [-1.4, 4.2, Z - 6], 1.9, { bright: 1, order: 1 }));
      add(tl(f, [0.6, 0, Z], { expr: 'smile', facing: -1, armL: ARM.hang, armR: ARM.hang, headTilt: 5 }));
      break; }
    case 'thumb': {
      add(bolt('b', 9003, 9000, [-1.2, 3.6, Z - 5], 5, 7)); add(stars(9000, 8900, 18));
      add(moonFx('moon', [-0.75, 3.1, Z - 3], 1.0, { bright: 1, order: 1 })); add(sunFx('sun', [0.85, 3.2, Z - 3], 1.3, 9000, 'sad', { order: 1 }));
      add(tl(9000, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.chest, noBlink: true }));
      add(tear('t', 9010, 9000, [-0.12, 1.55, Z], 40)); add(rainAt(9000, [0, 1.6, Z + 1.4], 3.2, 0.5));
      break; }
  }
  return out;
};
export const tick = () => {};
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  if (f < 24) iris = lerp(0.0, 1.25, easeOut(f / 24));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[18, 22, 0.5], [60, 64, 0.4], [94, 98, 0.5], [148, 151, 0.3], [1338, 1344, 0.45], [1434, 1440, 0.45], [1505, 1511, 0.6], [1736, 1740, 0.5], [1788, 1791, 0.4], [1838, 1841, 0.4], [1860, 1863, 0.4], [1918, 1921, 0.4]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
