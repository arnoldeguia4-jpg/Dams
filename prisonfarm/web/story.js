// "The Prisoner Who Got the Police to Dig" (user's story): shots, cameras, actors, fx, transitions.
import { camFromKeys, ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble, drawLetter } from './cast.js';

export const TOTAL = 1741;
export const FLASHES = [];
export const STING = 1644;
export const TRANSITIONS = [[97, 'punch'], [164, 'whip'], [252, 'dive'], [353, 'punch'], [444, 'whip'], [512, 'dive'], [555, 'zoom'], [731, 'whip'], [852, 'punch'],
  [905, 'dive'], [1015, 'whip'], [1075, 'zoom'], [1162, 'punch'], [1208, 'whip'], [1299, 'zoom'], [1470, 'dive'], [1506, 'whip'], [1597, 'zoom'], [1644, 'punch'], [1691, 'iris']];
const FX = 150, OX = -150;
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const SUN = { bloom: 0.6, rays: 0.8, sunUV: [0.8, 0.93], dust: 0.3, warm: 0.45 };
const HOT = { bloom: 0.7, rays: 0.9, sunUV: [0.75, 0.95], dust: 0.4, warm: 0.55 };
const IN = { bloom: 0.6, dust: 0.8, warm: 0.3 };
const CELL = { bloom: 0.6, dust: 0.7, warm: 0.2 };
const DUSK = { bloom: 0.7, rays: 0.7, sunUV: [0.3, 0.8], dust: 0.3, warm: 0.5 };
const noDof = () => ({ c: 0 });
const SH = (id, a, b, light, at, fx, cam, o = {}) => ({ id, a, b, light, at, span: o.span || 14, fx, cam, kicks: o.kicks, dof: noDof });
const cellCam = (a, b, d0 = 7.4, d1 = 6.4, lx = -0.4) => [C(a, [lx + 0.6, 1.6, d0], [lx, 1.5, 0], 42), C(b, [lx - 0.3, 1.6, d1], [lx, 1.55, 0], 42)];

export const SHOTS = [
  SH('hook', 0, 163, 'night', [0, 1, 0], CELL, [C(0, [1.5, 3.0, 9.5], [-0.4, 1.3, 0], 45), C(163, [0.2, 1.6, 6.6], [-0.4, 1.5, 0], 42)]),
  SH('letter1', 164, 251, 'night', [0, 1, 0], CELL, cellCam(164, 251)),
  SH('tired', 252, 443, 'golden', [FX, 1, 1], HOT, [C(252, [FX + 3, 1.2, 9.5], [FX, 1.6, 2], 45), C(443, [FX + 1, 1.0, 7.4], [FX, 1.6, 2], 42, { roll: 2 })], { span: 18 }),
  SH('plant', 444, 511, 'golden', [FX, 1, 1], HOT, [C(444, [FX - 0.5, 1.4, 6.4], [FX, 1.3, 2], 40), C(511, [FX - 0.3, 1.3, 5.8], [FX, 1.3, 2], 40)], { span: 16 }),
  SH('sonwrites', 512, 554, 'night', [0, 1, 0], CELL, cellCam(512, 554, 6.6, 6.0)),
  SH('dontdig', 555, 730, 'night', [0, 1, 0], CELL, cellCam(555, 730, 6.4, 5.8)),
  SH('before', 731, 791, 'lab', [OX, 1, -1], IN, [C(731, [OX + 0.4, 1.8, 5.6], [OX, 1.8, -1.6], 42), C(791, [OX + 0.2, 1.8, 4.8], [OX, 1.8, -1.6], 42)]),
  SH('warden', 792, 904, 'lab', [OX, 1, -1], IN, [C(792, [OX + 0.2, 1.7, 4.4], [OX, 1.9, -1.6], 40), C(904, [OX, 1.75, 3.4], [OX, 2.0, -1.6], 38, { roll: -4 })]),
  SH('police', 905, 1014, 'golden', [FX, 1, -2], SUN, [C(905, [FX, 2.2, 12], [FX, 1.6, 0], 50), C(1014, [FX + 2, 2.0, 10.5], [FX, 1.5, -1], 50)], { span: 20 }),
  SH('dug', 1015, 1074, 'golden', [FX, 1, -2], SUN, [C(1015, [FX - 2, 1.4, 6.5], [FX - 1, 1.3, -1], 45, { roll: 3 }), C(1074, [FX + 2, 1.4, 6.5], [FX + 1, 1.3, -1], 45, { roll: -3 })], { span: 16 }),
  SH('turned', 1075, 1161, 'golden', [FX, 1, -4], SUN, [C(1075, [FX, 22, 4], [FX, 0, -4.5], 50), C(1161, [FX + 1, 19, 2.5], [FX, 0, -4.5], 50)], { span: 26 }),
  SH('nothing', 1162, 1207, 'golden', [FX, 1, -1], SUN, [C(1162, [FX, 1.5, 7.2], [FX, 1.5, -0.5], 45), C(1207, [FX, 1.5, 6.4], [FX, 1.5, -0.5], 45)], { span: 16 }),
  SH('later', 1208, 1298, 'golden', [FX, 1, 1], SUN, [C(1208, [FX - 4, 6, 14], [FX, 0.8, -3], 50), C(1298, [FX - 1.5, 2.2, 8.5], [FX, 1.3, 2], 45)], { span: 24 }),
  SH('letter2', 1299, 1469, 'golden', [FX, 1, 1], SUN, [C(1299, [FX + 0.4, 1.6, 6.6], [FX, 1.5, 2], 42), C(1469, [FX + 0.2, 1.6, 5.8], [FX, 1.5, 2], 42)], { span: 16 }),
  SH('smile', 1470, 1505, 'night', [0, 1, 0], CELL, [C(1470, [-0.2, 1.7, 5.6], [-0.4, 1.75, 0], 38), C(1505, [-0.4, 1.75, 4.4], [-0.4, 1.8, 0], 36, { roll: 3 })]),
  SH('wroteback', 1506, 1596, 'night', [0, 1, 0], CELL, cellCam(1506, 1596, 6.6, 6.0)),
  SH('sorry', 1597, 1690, 'night', [0, 1, 0], CELL, cellCam(1597, 1690, 6.4, 5.6)),
  SH('ending', 1691, TOTAL - 1, 'stage', [FX, 1, -2], DUSK, [C(1691, [FX + 3, 6, 13], [FX, 0.8, -3], 50), C(TOTAL, [FX + 5, 9, 16], [FX, 0.6, -4], 50)], { span: 26 }),
  SH('thumb', 9000, 9000, 'night', [0, 1, 0], CELL, [C(9000, [-0.2, 1.6, 6.0], [-0.4, 1.7, 0], 42)]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];

const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, propL: o.propL, propR: o.propR,
    tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, flipX: o.flipX };
  const key = JSON.stringify([who.seed, s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.flipX]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.dy || 0), pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), blobW: o.blobW };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5 });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04), (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }); };
const mark = (id, txt, f, a, b, pos, h = 0.45, col = '#ffffff') => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'm' + txt + q(s, 0.1), (g) => drawText(g, txt, { col, font: `bold ${Math.min(300, Math.round(720 / Math.max(1, txt.length)))}px Georgia, serif` })); };
const bubble = (id, txt, f, a, b, pos, h = 1.0) => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'bb' + txt + q(s, 0.1), (g) => drawBubble(g, txt), { soft: false }); };
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); return [lerp(c.pos[0], c.look[0], t) + dx, lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)]; };
const view = (S, f, t) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t, vh = 2 * d * Math.tan(c.fov * Math.PI / 360); return { vh, vw: vh * 0.5625 }; };
const title = (S, f, id, txt, a, b, col = '#ffe066', dy = 0.36, t = 0.5) => { const { vh, vw } = view(S, f, t); return mark(id, txt, f, a, b, onLine(S, f, t, vh * dy), Math.min(vw * 0.78, vw * 0.2 * Math.max(3, txt.length) / 3), col); };
// big letter close-up: lines shown at the given frames
const letter = (S, f, id, a, lines, times, hi = -1) => { if (f < a) return null; const n = times.filter((t) => f >= t).length; const tl = S.id === 'letter2' ? 0.62 : 0.32; const { vw } = view(S, f, tl); const s = back(win(f, a, a + 8));
  return fx(id, onLine(S, f, tl, 0.02), vw * 0.92 * Math.max(0.05, s), 'L' + id + n + q(s, 0.1), (g) => drawLetter(g, lines.slice(0, n), 1e9, hi < n ? hi : -1), { soft: false, res: [768, 768], order: 6 }); };
const dig = (f, off = 0) => (Math.floor((f + off) / 8) % 2 ? ARM.lift : ARM.reach);

export const worldAt = (f) => {
  const S = shotAt(f), id = S.id;
  let dug = 0;
  if (id === 'dug') dug = Math.round(lerp(0, 14, (f - 1015) / 59));
  if (id === 'turned') dug = Math.round(lerp(14, 60, ss(win(f, 1078, 1150))));
  if (['nothing', 'later', 'letter2', 'ending'].includes(id)) dug = 60;
  return { dug };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  const pris = (o) => add(ch('p', OUT.prisoner, f, [-0.4, 0.1, 0.2], o));
  switch (S.id) {
    case 'hook': pris({ expr: 'grin', armR: ARM.hip, armL: ARM.hip, facing: 0 }); add(title(S, f, 'nl', 'NEVER LEFT HIS CELL', 100, 163, '#ffe066', 0.38)); break;
    case 'letter1': pris({ expr: 'smile', armR: ARM.holdHi, propR: 'letter', armL: ARM.hip, facing: 0 }); add(title(S, f, 'ld', 'A LETTER FROM DAD', 185, 251, '#ffffff', 0.38)); break;
    case 'tired':
      add(ch('fa', OUT.father, f, [FX, 0, 2.2], { expr: f < 353 ? 'pained' : 'dazed', armR: dig(f), propR: 'hoe', armL: ARM.hip, facing: 1 }));
      for (const at of [270, 300, 330, 365, 395]) add(puff('hp' + at, f, at, [FX + 0.6, 0.3, 2.3], 0.6, 10));
      add(title(S, f, 'st', 'SO TIRED...', 265, 352, '#ffffff', 0.38)); add(title(S, f, 'th', 'TOO HARD TO DIG!', 355, 443, '#ff7060', 0.38));
      break;
    case 'plant':
      add(ch('fa', OUT.father, f, [FX, 0, 2.2], { expr: 'pained', armR: ARM.chin, armL: ARM.hip, facing: 0 }));
      add(bubble('hw', 'HOW?', f, 450, 511, onLine(S, f, 0.6, 0.62, -0.05), 0.5));
      break;
    case 'sonwrites': pris({ expr: 'grin', armR: Math.floor(f / 5) % 2 ? ARM.reach : ARM.holdHi, propR: 'pen', armL: ARM.hip, facing: 0 }); break;
    case 'dontdig':
      pris({ expr: 'grin', armR: ARM.hip, armL: ARM.hip, facing: 0 });
      add(letter(S, f, 'L1', 557, ['Father,', 'whatever you do,', "DON'T DIG", 'the rice field!', "That's where I", 'buried the money', 'I stole.'], [557, 557, 610, 625, 661, 690, 712], 2));
      break;
    case 'before': add(ch('w', OUT.warden, f, [OX, 0.11, -1.5], { expr: 'neutral', armR: ARM.holdHi, propR: 'letter', armL: ARM.hip, facing: 0 })); break;
    case 'warden':
      add(ch('w', OUT.warden, f, [OX, 0.11, -1.5], { expr: f < 852 ? 'neutral' : 'shock', armR: ARM.holdHi, propR: 'letter', armL: f < 852 ? ARM.hip : ARM.up, facing: 0, noBlink: f >= 852 }));
      add(title(S, f, 'rf', 'READ IT FIRST', 796, 851, '#ffffff', 0.4)); add(title(S, f, 'sm', 'STOLEN MONEY?!', 853, 904, '#ff7060', 0.4)); add(burst('wb', f, 853, [OX, 2.1, -1.3], 1.6, '#ff7060'));
      break;
    case 'police':
      for (let i = 0; i < 7; i++) add(ch('c' + i, [OUT.cop1, OUT.cop2, OUT.cop3][i % 3], f, [FX - 4.5 + i * 1.5, 0, lerp(6, 0.5, ss(win(f, 905, 990))) - (i % 2) * 1.2], { expr: 'stern', armR: ARM.holdHi, propR: 'shovel', armL: Math.floor(f / 6 + i) % 2 ? ARM.point : ARM.hip, facing: 0 }));
      add(title(S, f, 'hp', '100 POLICE!', 920, 1014, '#ffe066', 0.38));
      break;
    case 'dug':
      for (let i = 0; i < 4; i++) add(ch('c' + i, [OUT.cop1, OUT.cop2, OUT.cop3][i % 3], f, [FX - 2.4 + i * 1.6, 0, -0.6 - (i % 2) * 1.0], { expr: 'stern', armR: dig(f, i * 3), propR: 'shovel', armL: ARM.hip, facing: i % 2 ? -1 : 1 }));
      for (let k = 0; k < 4; k++) add(puff('dp' + k, f, 1020 + k * 13, [FX - 2 + k * 1.3, 0.4, -0.4], 0.9, 12));
      add(title(S, f, 'ad', 'AND DUG...', 1043, 1074, '#ffffff', 0.38));
      break;
    case 'turned': add(title(S, f, 'ei', 'EVERY INCH', 1080, 1161, '#ffe066', 0.36)); break;
    case 'nothing':
      for (let i = 0; i < 3; i++) add(ch('c' + i, [OUT.cop1, OUT.cop2, OUT.cop3][i], f, [FX - 1.4 + i * 1.4, 0, -0.5], { expr: 'dazed', armR: ARM.shrug, armL: ARM.shrug, facing: 0 }));
      add(title(S, f, 'nt', 'NOTHING!', 1164, 1207, '#ff7060', 0.38));
      break;
    case 'later': add(ch('fa', OUT.father, f, [FX, 0, 2.2], { expr: 'dazed', armR: ARM.holdHi, propR: 'letter', armL: ARM.chin, facing: 0 })); add(title(S, f, 'dl', 'DAYS LATER...', 1212, 1298, '#ffffff', 0.38)); break;
    case 'letter2':
      add(ch('fa', OUT.father, f, [FX, 0, 2.2], { expr: 'dazed', armR: ARM.shrug, armL: ARM.shrug, facing: 0 }));
      add(letter(S, f, 'L2', 1300, ['Son,', 'a hundred police', 'dug up our', 'whole rice field!', 'Looking for your', 'stolen money?!'], [1300, 1306, 1350, 1375, 1429, 1445], 3));
      break;
    case 'smile': pris({ expr: 'grin', armR: ARM.hip, armL: ARM.hip, facing: 0, noBlink: true }); add(fx('sp', [0.1, 2.2, 0.3], 0.5, 'sp' + Math.floor(f / 4) % 2, (g) => drawText(g, Math.floor(f / 4) % 2 ? '✦' : '✧', { col: '#ffe066', font: 'bold 300px Georgia, serif' }))); break;
    case 'wroteback': pris({ expr: 'grin', armR: Math.floor(f / 5) % 2 ? ARM.reach : ARM.holdHi, propR: 'pen', armL: ARM.hip, facing: 0 }); break;
    case 'sorry':
      pris({ expr: 'grin', armR: ARM.hip, armL: ARM.hip, facing: 0 });
      add(letter(S, f, 'L3', 1598, ['Sorry, Father.', "I couldn't be there", 'to help you.', 'So I LIED...', 'and got the police', 'to dig the field', 'for you!'], [1598, 1610, 1630, 1644, 1660, 1672, 1684], 3));
      break;
    case 'ending':
      add(ch('fa', OUT.father, f, [FX, 0, 2.2], { expr: 'grin', armR: ARM.cheer, armL: ARM.cheer, facing: 0 }));
      add(title(S, f, 'pd', 'THE POLICE DID THE DIGGING', 1695, TOTAL, '#ffe066', 0.36));
      break;
    case 'thumb': add(ch('p', OUT.prisoner, 9000, [-0.4, 0.1, 0.2], { expr: 'grin', armR: ARM.holdHi, propR: 'letter', armL: ARM.hip, facing: 0, still: true, noBlink: true })); break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
