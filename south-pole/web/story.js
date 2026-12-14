// Story timeline for "Ang Sulat sa Dulo ng Mundo" (Amundsen reaches the South Pole, 14 Dec 1911). Question first (a letter left for the
// rival — why?), answer at the end (Scott was to carry it to the King of Norway; the letter was found with Scott). TOTAL 2394.
import { ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, mixArm, drawChar, drawSpark, drawTear, glow, Pen, fxBurst, fxPuff, drawCrown,
  drawDog, drawSled, drawPony, drawMotor, drawFlagNO, drawLetter, drawTelegram, drawCompass, drawSnow } from './cast.js';
import { Z, TENT, SEA_X, BX } from './world.js';

export const TOTAL = 2394;
export const MUSIC_STOP = 1873;
const IRIS_OUT = [2362, 2392];
const k = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const D = (pt, c = 3) => () => ({ c, pt });
const N0 = () => ({ c: 0 });
const S = (id, a, b, light, cam, o = {}) => ({ id, a, b, light, l2: o.l2, lt: o.lt, at: o.at || [0, 1, Z], span: o.span || 16, cam, kicks: o.kicks, dof: o.dof || N0 });
const mcu = (a, b, x, o = {}) => [k(a, [x + (o.dx ?? 0.25), o.y ?? 1.6, (o.z ?? Z) + (o.d ?? 3.0)], [x, o.ly ?? 1.45, o.z ?? Z], o.fov ?? 40), k(b, [x + (o.dx2 ?? 0.1), o.y ?? 1.6, (o.z ?? Z) + (o.d ?? 3.0) - (o.push ?? 0.4)], [x, o.ly ?? 1.45, o.z ?? Z], o.fov ?? 40)];
const PX = -1.6; // flagpole x
const AX = 30; // empty plateau for the journey shots
const LET = [TENT[0], 0.55, TENT[2] + 1.05]; // the letter at the tent door
export const SHOTS = [
  S('hook', 0, 192, 'polarGold', [k(0, [0.2, 3.0, Z + 11], [0, 1.4, Z - 1], 40), k(192, [0.1, 2.0, Z + 7.6], [0, 1.3, Z - 1], 42, { ease: ss })], { span: 22 }),
  S('sulat', 193, 420, 'polarGold', [k(193, [0.9, 1.5, -1.0], [TENT[0], 0.9, TENT[2]], 40), k(420, [2.0, 0.95, -2.6], [LET[0], 0.6, LET[2]], 34, { ease: ss })], { dof: D(LET), span: 18 }),
  S('amundsen', 421, 610, 'polar', mcu(421, 610, 0, { d: 3.2, push: 0.5 }), { dof: D([0, 1.4, Z]) }),
  S('fram', 611, 732, 'polar', [k(611, [SEA_X - 6, 5.0, 24], [SEA_X, 4.0, -6], 44), k(732, [SEA_X + 4, 4.6, 22], [SEA_X, 4.0, -6], 44)], { at: [SEA_X, 1, -6], span: 30 }),
  S('telegram', 733, 904, 'polar', mcu(733, 904, BX, { d: 3.3, push: 0.5 }), { at: [BX, 1, Z], dof: D([BX, 1.4, Z]) }),
  S('karera', 905, 957, 'polarGold', [k(905, [AX - 0.9, 1.4, Z + 5.4], [AX - 0.8, 0.85, Z], 42), k(957, [AX + 0.6, 1.4, Z + 5.4], [AX + 0.6, 0.85, Z], 42)], { at: [AX, 1, Z], span: 20 }),
  S('scott', 958, 1147, 'grey', [k(958, [BX + 0.1, 1.6, Z + 5.4], [BX + 0.05, 1.1, Z], 42), k(1147, [BX + 0.05, 1.6, Z + 4.8], [BX + 0.05, 1.1, Z], 42)], { at: [BX, 1, Z], span: 20, kicks: [[1036, 0.06]] }),
  S('aso', 1148, 1310, 'polar', [k(1148, [AX - 1.3, 1.4, Z + 5.6], [AX - 1.3, 0.85, Z - 0.3], 44), k(1310, [AX + 1.7, 1.4, Z + 5.6], [AX + 1.7, 0.85, Z - 0.3], 44)], { at: [AX, 1, Z], span: 20 }),
  S('panganib', 1311, 1462, 'blizzard', [k(1311, [59.7, 1.5, Z + 4.4], [59.8, 0.9, Z - 0.3], 44), k(1462, [59.9, 1.4, Z + 3.8], [59.8, 0.8, Z - 0.3], 44)], { at: [60, 1, Z], span: 20, kicks: [[1390, 0.08]] }),
  S('pole', 1463, 1640, 'polarGold', [k(1463, [0.3, 2.6, Z + 9.5], [-0.1, 1.5, Z - 0.6], 42), k(1640, [0.1, 2.0, Z + 7.6], [-0.2, 1.7, Z - 0.6], 42, { ease: ss })], { span: 22, kicks: [[1543, 0.05]] }),
  S('dating', 1641, 1795, 'grey', [k(1641, [0.6, 1.8, Z + 5.6], [0.0, 1.6, Z - 0.6], 42), k(1795, [0.5, 1.7, Z + 4.4], [0.0, 1.6, Z - 0.6], 42)], { span: 20 }),
  S('tolda', 1796, 1872, 'grey', [k(1796, [TENT[0] + 0.9, 1.5, TENT[2] + 5.0], [TENT[0] + 0.5, 1.1, TENT[2] + 1.4], 40), k(1872, [TENT[0] + 0.7, 1.4, TENT[2] + 4.2], [TENT[0] + 0.5, 1.15, TENT[2] + 1.4], 40)], { dof: D([TENT[0] + 0.4, 1.0, TENT[2] + 1.3]), span: 16 }),
  S('sagot', 1873, 2117, 'polarGold', [k(1873, [0, 1.6, Z + 5.2], [0, 1.4, Z], 40), k(2117, [0, 1.6, Z + 4.7], [0, 1.45, Z], 40)], { dof: N0 }),
  S('uwi', 2118, 2160, 'polarGold', [k(2118, [SEA_X + 6, 3.4, 16], [SEA_X, 3.0, -6], 44), k(2160, [SEA_X + 8, 3.4, 15], [SEA_X + 1, 3.0, -6], 44)], { at: [SEA_X, 1, -6], span: 30 }),
  S('wala', 2161, 2265, 'blizzard', [k(2161, [BX, 1.6, Z + 5.0], [BX, 1.3, Z], 44), k(2265, [BX, 1.6, Z + 4.2], [BX, 1.3, Z], 44)], { at: [BX, 1, Z], span: 20 }),
  S('natagpuan', 2266, TOTAL - 1, 'polarNight', [k(2266, [BX + 0.3, 1.3, Z + 3.2], [BX, 0.2, Z], 40), k(TOTAL, [BX + 0.1, 1.0, Z + 2.2], [BX, 0.15, Z], 36, { ease: ss })], { at: [BX, 1, Z], dof: D([BX, 0.2, Z]), span: 16 }),
  S('thumb', 9000, 9000, 'polarGold', [k(9000, [0.2, 1.6, Z + 4.4], [0.1, 1.45, Z], 42)], { dof: N0 }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 2];

// ---------------- helpers ----------------
const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const R = (a) => (a ? a.map((v, i) => (i < 4 ? Math.round(v) : v)) : a);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: R(o.armL), armR: R(o.armR), tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0 };
  const key = JSON.stringify([s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.tilt, s.headTilt, s.facing, s.look, who.id]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.jump || 0), pos[2]], h: o.h ?? 2.0, key, draw: (g) => drawChar(g, s), opacity: o.opacity, soft: o.opacity != null ? true : undefined, order: o.order };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity, roll: o.roll });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04) + col, (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }, { order: 7 }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }, { order: 8 }); };
const spark = (id, f, at, pos, h = 0.25, n = 24, col = '#ffffff') => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h * Math.sin(Math.PI * t), 'sk' + col, (g) => drawSpark(g, col), { order: 8, roll: t * 2 }); };
const tear = (id, f, a, pos, n = 40) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0], pos[1] - 0.25 * easeIn(t), pos[2] + 0.05], 0.09, 'tear', drawTear, { order: 9, opacity: 1 - ss(win(t, 0.75, 1)) }); };
const A = (f, keys) => { if (f <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [fa, a] = keys[i - 1], [fb, b, e] = keys[i]; return mixArm(a, b, (e || ss)(win(f, fa, fb))); } return keys[keys.length - 1][1]; };
const hop = (f, at, hgt = 0.12, n = 12) => (f >= at && f < at + n ? hgt * Math.sin(Math.PI * (f - at) / n) : 0);

const P5 = ['amundsen', 'bjaaland', 'hanssen', 'hassel', 'wisting'];
const man = (who, f, pos, o = {}) => ch(who, OUT[who], f, pos, { h: who === 'amundsen' ? 2.05 : 1.95, ...o });
const dog = (id, f, pos, h = 0.55, ph = 0, run = true) => fx(id, [pos[0], pos[1] + (run ? 0.03 * Math.abs(Math.sin((f * 0.25 + ph) * Math.PI)) : 0), pos[2]], h, 'dg' + (run ? q(((f * 0.12) + ph) % 1, 0.125) : 's'), (g) => drawDog(g, run ? ((f * 0.12) + ph) % 1 : 0.1), { order: 4, yaw: 0 });
const sled = (id, pos, h = 0.7) => fx(id, pos, h, 'sled', drawSled, { order: 3, res: [768, 384], yaw: 0 });
const flag = (id, f, pos, h = 0.75, op) => fx(id, pos, h, 'fl' + q((f * 0.02) % 1, 0.1), (g) => drawFlagNO(g, (f * 0.02) % 1), { order: 3, res: [768, 512], yaw: 0, opacity: op });
const letter = (id, f, pos, h = 0.45, gl = 0, lab = 'KONG HAAKON VII') => fx(id, pos, h, 'lt' + lab + q(gl, 0.1), (g) => drawLetter(g, lab, gl), { order: 9, res: [768, 512] });
const snow = (id, f, pos, h = 6, a = 0.9) => fx(id, pos, h, 'sn' + (f % 40) + q(a, 0.1), (g) => drawSnow(g, (f % 40) / 40, 130, a), { order: 10, yaw: 0 });
const team = (f, xs, z, o = {}) => P5.map((w, i) => man(w, f, [xs[i], 0, z], { expr: o.expr?.(i) || 'grin', facing: o.facing ?? 0, armL: o.armL?.(i) || ARM.hang, armR: o.armR?.(i) || ARM.hang, mode: o.mode || 'stand', phase: (f * 0.05 + i * 0.2) % 1, jump: o.jump ? hop(f, o.jump + i * 3, 0.18, 14) : 0 }));

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  const poleFlag = (op) => add(flag('flag', f, [PX + 0.55, 3.0, -4.6], 0.75, op));
  switch (Sh.id) {
    case 'hook': { // five men at the end of the world, the tent and the flag
      poleFlag(); add(team(f, [-1.4, -0.7, 0, 0.7, 1.4], Z, { expr: (i) => (i === 2 ? 'smile' : 'grin'), armR: (i) => (i === 2 ? ARM.wave : ARM.hang) }));
      add(letter('lt', f, LET, 0.3, 0.6 + 0.3 * Math.sin(f * 0.1)));
      break; }
    case 'sulat': { // inside the tent door: the glowing letter, "para sa kalaban nila"
      poleFlag(); const gl = 0.5 + 0.5 * ss(win(f, 300, 360));
      add(letter('lt', f, [LET[0], LET[1] + 0.05 * Math.sin(f * 0.06), LET[2]], 0.32 + 0.08 * ss(win(f, 300, 380)), gl, 'TIL KAPTEIN SCOTT'));
      for (let i = 0; i < 6; i++) add(spark('s' + i, f, 330 + i * 12, [LET[0] - 0.3 + (i * 0.13) % 0.6, LET[1] + 0.15 + (i % 3) * 0.08, LET[2] + 0.1], 0.08, 30));
      break; }
    case 'amundsen': { // the leader; "North Pole daw" — points up, compass says N
      const north = f >= 517;
      add(man('amundsen', f, [0, 0, Z], { expr: north ? 'smile' : 'grin', facing: 0, armL: ARM.hang, armR: north ? A(f, [[517, ARM.hang], [530, ARM.up, back]]) : ARM.hip }));
      if (north) add(fx('cmp', [0.3, 2.05, Z + 0.3], 0.34 * back(Math.min(1, win(f, 517, 529))), 'cmpN', (g) => drawCompass(g, 0), { order: 8 }));
      break; }
    case 'fram': { // at sea, the ship turns; the compass needle swings to S
      const t = ss(win(f, 640, 700));
      const cmpA = Math.PI * ss(win(f, 680, 707));
      add(fx('cmp', [SEA_X, 9.6, -2], 2.2 * back(Math.min(1, win(f, 615, 630))), 'cmp' + q(cmpA, 0.05), (g) => drawCompass(g, cmpA), { order: 8 }));
      add(burst('cb', f, 707, [SEA_X, 9.6, -1.9], 3.4, '#fff3b0', 14));
      add(man('amundsen', f, [SEA_X + 1.6, 1.75, -5.2], { expr: f < 700 ? 'smile' : 'grin', h: 1.4, armR: f < 707 ? ARM.hang : ARM.point }));
      add(fx('wake', [SEA_X - 5, 0.35, -4.4], 1.0, 'wk' + q((f * 0.05) % 1, 0.2), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), (f * 0.05) % 1); g.restore(); }, { order: 4 }));
      Sh._turn = t; break; }
    case 'telegram': { // Scott reads: "BEG TO INFORM YOU FRAM PROCEEDING ANTARCTIC"
      const fly = ss(win(f, 733, 790)); const shock = f >= 846;
      add(man('scott', f, [BX, 0, Z], { h: 2.0, expr: shock ? 'shock' : 'neutral', armL: ARM.hold, armR: ARM.hold }));
      add(fx('tg', [lerp(BX + 2.5, BX + 0.02, fly), lerp(2.6, 0.95, fly), Z + 0.35], 0.62, 'tg', drawTelegram, { order: 9, res: [768, 512], roll: (1 - fly) * 1.2 }));
      if (shock) add(burst('sb', f, 846, [BX, 1.9, Z + 0.2], 1.2, '#ffffff', 12));
      break; }
    case 'karera': { // the race begins: the dog team sets off across the plateau
      const t = win(f, 905, 957); const x0 = AX + lerp(-1.0, 0.8, t);
      for (let i = 0; i < 4; i++) add(dog('d' + i, f, [x0 + 0.6 + i * 0.42, 0.28, Z - 0.3], 0.55, i * 0.3));
      add(sled('sl', [x0 + 0.1, 0.36, Z - 0.28], 0.72)); add(man('amundsen', f, [x0 - 0.5, 0, Z + 0.2], { expr: 'grin', facing: 1, mode: 'stroll', phase: (f * 0.08) % 1, armR: ARM.point }));
      break; }
    case 'scott': { // motor sledge breaks; the pony collapses
      const brk = f >= 1036, down = ss(win(f, 1086, 1110));
      add(fx('mot', [BX - 0.75, 0.5, Z - 0.3], 1.0, 'mot' + (brk ? 1 : 0), (g) => drawMotor(g, brk ? 1 : 0), { order: 3, yaw: 0 }));
      add(puff('mp', f, 1036, [BX - 0.6, 1.2, Z], 1.0, 30)); add(burst('mb', f, 1036, [BX - 0.7, 0.8, Z], 1.3, '#ffcf7a', 12));
      add(fx('pony', [BX + 0.85, 0.5, Z - 0.4], 1.0, 'pn' + q(down, 0.05), (g) => drawPony(g, down), { order: 3, yaw: 0 }));
      add(man('scott', f, [BX + 0.1, 0, Z + 0.35], { h: 1.95, expr: brk ? (f >= 1086 ? 'pained' : 'shock') : 'stern', facing: brk && f < 1086 ? -1 : 1, armL: brk ? ARM.face : ARM.hang, armR: ARM.hang }));
      add(snow('sn', f, [BX, 1.6, Z + 1.6], 5.2, 0.45));
      break; }
    case 'aso': { // 52 dogs, skis, fur clothes — the dogs pull, Amundsen skis alongside
      const t = win(f, 1148, 1310); const x0 = AX + lerp(-1.6, 1.8, t);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) add(dog('d' + r + i, f, [x0 + 0.4 + i * 0.42, 0.28, Z - 0.5 - r * 0.5], 0.55, i * 0.3 + r * 0.15));
      add(sled('sl', [x0 - 0.2, 0.36, Z - 0.8], 0.72));
      add(man('amundsen', f, [x0 - 0.6, 0, Z + 0.4], { expr: 'grin', facing: 1, mode: 'stroll', phase: (f * 0.08) % 1, armL: ARM.hang, armR: f > 1190 ? ARM.wave : ARM.hang }));
      add(fx('ski', [x0 - 0.6, 0.04, Z + 0.45], 0.12, 'ski', (g) => { g.fillStyle = '#8a5a34'; g.strokeStyle = '#1e1a24'; g.lineWidth = 6; g.beginPath(); g.roundRect(20, 220, 472, 60, 30); g.fill(); g.stroke(); }, { order: 4, yaw: 0, res: [512, 512] }));
      break; }
    case 'panganib': { // blizzard; the crevasse — a dog slips, Amundsen pulls it back
      const slip = f >= 1390 ? ss(win(f, 1390, 1404)) * (1 - ss(win(f, 1420, 1446))) : 0;
      add(dog('dg', f, [60.25, 0.28 - 0.2 * slip, Z - 0.5], 0.55, 0, slip < 0.1));
      add(man('amundsen', f, [59.45, 0, Z - 0.1], { expr: f >= 1390 ? 'shock' : 'pained', facing: 1, armL: f >= 1396 ? ARM.reach : ARM.face, armR: f >= 1396 ? ARM.reach : ARM.hang, h: 2.0 }));
      
      add(snow('sn', f, [60, 1.3, Z + 1.6], 5.2, 0.9)); add(snow('sn2', f + 17, [59.6, 1.1, Z + 2.4], 4.2, 0.7));
      break; }
    case 'pole': { // they arrive; the flag goes up
      const up = ss(win(f, 1572, 1610)); poleFlag(); out[out.length - 1].pos[1] = lerp(0.6, 3.0, up);
      add(team(f, [-1.4, -0.7, 0, 0.7, 1.4], Z, { expr: () => (f >= 1543 ? 'laugh' : 'grin'), armR: (i) => (f >= 1543 ? ARM.cheer : ARM.hang), armL: (i) => (f >= 1543 && i % 2 ? ARM.cheer : ARM.hang), jump: f >= 1543 ? 1543 : 0 }));
      add(burst('pb', f, 1543, [0, 2.2, Z + 0.4], 2.4, '#fff3b0', 16));
      for (let i = 0; i < 10; i++) add(spark('ps' + i, f, 1548 + i * 4, [-2 + (i * 0.43) % 4, 2.0 + (i % 3) * 0.4, Z + 0.3], 0.18, 30, '#fff6c0'));
      break; }
    case 'dating': { // a month later Scott arrives, sees the flag: he lost
      poleFlag(); const walk = ss(win(f, 1641, 1700));
      add(man('scott', f, [lerp(2.2, 0.45, walk), 0, Z], { h: 2.0, expr: f < 1722 ? 'stern' : f < 1771 ? 'shock' : 'pained', facing: walk < 0.98 ? -1 : 0, mode: walk < 0.98 ? 'stroll' : 'stand', phase: (f * 0.06) % 1, armL: f >= 1771 ? ARM.face : ARM.hang, armR: ARM.hang }));
      add(man('scottB', f, [lerp(3.2, 1.2, walk), 0, Z - 0.6], { h: 1.9, expr: f < 1722 ? 'neutral' : 'pained', facing: walk < 0.98 ? -1 : 0, mode: walk < 0.98 ? 'stroll' : 'stand', phase: (f * 0.06 + 0.4) % 1 }));
      if (f >= 1771) add(tear('t1', f, 1775, [0.41, 1.62, Z]));
      break; }
    case 'tolda': { // in the tent: the letter
      add(man('scott', f, [TENT[0] + 0.75, 0, TENT[2] + 1.5], { h: 1.9, expr: 'shock', facing: -1, armL: ARM.hold, armR: ARM.hold }));
      add(letter('lt', f, [TENT[0] + 0.5, 1.02, TENT[2] + 1.85], 0.36, 0.6 + 0.3 * Math.sin(f * 0.15)));
      break; }
    case 'sagot': { // the answer: the letter goes from Amundsen to Scott, for the King of Norway
      const give = ss(win(f, 1990, 2040));
      add(man('amundsen', f, [-0.55, 0, Z], { h: 2.0, expr: 'smile', facing: 1, armL: ARM.hang, armR: f < 1990 ? ARM.hold : ARM.reach }));
      add(man('scott', f, [0.55, 0, Z], { h: 2.0, expr: f < 2040 ? 'neutral' : 'stern', facing: -1, armL: f < 2030 ? ARM.hang : ARM.reach, armR: ARM.hang, opacity: ss(win(f, 1960, 1990)) || undefined }));
      add(letter('lt', f, [lerp(-0.2, 0.2, give), 1.12, Z + 0.3], 0.3, 0.8));
      if (f >= 2060) add(fx('crown', [0.2, 1.55, Z + 0.32], 0.34 * back(Math.min(1, win(f, 2060, 2072))), 'cr', drawCrown, { order: 9 }));
      add(fx('gl', [0, 1.4, Z - 0.3], 2.6, 'gl', (g) => glow(g, '255,226,150', 0.45), { order: 1 }));
      break; }
    case 'uwi': { add(man('amundsen', f, [SEA_X + 1.6, 1.75, -5.2], { expr: 'smile', h: 1.4, armR: ARM.wave })); break; }
    case 'wala': { // Scott's party walks into the blizzard and fades
      const fade = 1 - ss(win(f, 2200, 2262));
      for (const [w, x, ph] of [['scott', BX - 0.3, 0], ['scottB', BX + 0.7, 0.3], ['scottC', BX - 1.2, 0.6]]) add(man(w, f, [x - 0.4 * win(f, 2161, 2265), 0, Z - 0.3 * (w === 'scott' ? 0 : 1)], { h: 1.95, expr: 'pained', facing: -1, mode: 'stroll', phase: (f * 0.04 + ph) % 1, opacity: fade }));
      add(snow('sn', f, [BX, 1.4, Z + 1.6], 5.2, 0.95)); add(snow('sn2', f + 13, [BX - 0.4, 1.2, Z + 2.4], 4.2, 0.8));
      break; }
    case 'natagpuan': { // the letter, found with Scott, under the snow and the stars
      add(letter('lt', f, [BX, 0.12, Z], 0.42, 0.35 + 0.15 * Math.sin(f * 0.06)));
      add(snow('sn', f, [BX, 0.8, Z + 1.0], 2.6, 0.4));
      break; }
    case 'thumb': { // Scott shocked at the Norwegian flag, the letter glowing
      add(flag('flag', 9000, [-0.45, 2.3, Z - 0.8], 0.9));
      add(man('scott', 9000, [0.6, 0, Z], { h: 2.0, expr: 'shock', facing: -1, armL: ARM.hold, armR: ARM.hang, noBlink: true }));
      add(letter('lt', 9000, [0.1, 1.15, Z + 0.4], 0.42, 1));
      break; }
  }
  return out;
};
export const tick = (H, f) => {
  const S = shotAt(f);
  if (H.fram) { const t = S.id === 'fram' ? ss(win(f, 640, 700)) : S.id === 'uwi' ? 1 : 0; H.fram.rotation.y = lerp(0.35, -0.35, t) + 0.02 * Math.sin(f * 0.05); H.fram.rotation.z = 0.02 * Math.sin(f * 0.07); }
};
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let iris = 2, flash = 0;
  if (f < 18) iris = lerp(0.0, 1.25, easeOut(f / 18));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[608, 614, 0.4], [703, 709, 0.3], [1540, 1546, 0.4], [1870, 1876, 0.45], [2115, 2121, 0.3]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe: -1, iris, irisC: [0.5, 0.5] };
};
