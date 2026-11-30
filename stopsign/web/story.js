// "Why Are Stop Signs Red?": shots, cameras, actors, fx, transitions, cinematic look.
import { camFromKeys, ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble, drawWeather, crowd } from './cast.js';

export const TOTAL = 1739;
export const FLASHES = [];
export const STING = 1588;
export const TRANSITIONS = [[66, 'whip'], [131, 'punch'], [162, 'zoom'], [295, 'dive'], [373, 'whip'], [432, 'zoom'], [544, 'whip'], [609, 'punch'], [656, 'whip'], [702, 'whip'],
  [754, 'dive'], [883, 'whip'], [984, 'dive'], [1133, 'whip'], [1217, 'whip'], [1291, 'punch'], [1339, 'zoom'], [1508, 'whip'], [1549, 'punch'], [1588, 'iris']];
const DX = 150, OX = -150, LX = 300, YX = 450, SG = [2.9, 2.415, 2.95];
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const LIN = { ease: (t) => t };
const SUN = { bloom: 0.6, rays: 0.8, sunUV: [0.8, 0.93], dust: 0.3, warm: 0.45 };
const DAY = { bloom: 0.5, rays: 0.6, sunUV: [0.85, 0.95], dust: 0.2, warm: 0.3 };
const IN = { bloom: 0.6, dust: 0.8, warm: 0.4 };
const DUSK = { bloom: 0.7, rays: 0.6, sunUV: [0.25, 0.85], dust: 0.3, warm: 0.4 };
const noDof = () => ({ c: 0 });
const SH = (id, a, b, light, at, fx, cam, o = {}) => ({ id, a, b, light, at, span: o.span || 14, fx, cam, kicks: o.kicks, dof: noDof });
const signCam = (a, b, d0 = 6.6, d1 = 5.8, roll = 0) => [C(a, [SG[0] - 0.6, 1.6, SG[2] + d0], [SG[0], SG[1] + 0.2, SG[2]], 40, { roll: -roll }), C(b, [SG[0] + 0.5, 1.7, SG[2] + d1], [SG[0], SG[1] + 0.25, SG[2]], 40, { roll })];
const BO = [OX, 2.6, -2.84];
const board = (a, b, d0 = 5.0, d1 = 4.4) => [C(a, [OX, 2.3, BO[2] + d0], [OX, 2.5, BO[2]], 40), C(b, [OX, 2.4, BO[2] + d1], [OX, 2.55, BO[2]], 40)];

export const SHOTS = [
  SH('hook', 0, 65, 'golden', [3, 1, 3], SUN, [C(0, [1.4, 0.6, 7.6], [SG[0], SG[1] + 0.4, SG[2]], 42, { roll: -3 }), C(65, [3.6, 0.7, 7.0], [SG[0], SG[1] + 0.4, SG[2]], 42, { roll: 2 })]),
  SH('thirty', 66, 130, 'golden', [3, 1, 3], SUN, signCam(66, 130, 6.8, 6.0, 2)),
  SH('yellow', 131, 161, 'golden', [3, 1, 3], SUN, signCam(131, 161, 6.0, 5.6)),
  SH('detroit', 162, 294, 'day', [DX, 1, 1], DAY, [C(162, [DX - 4, 4.5, 15], [DX + 0.5, 2, 0], 50), C(294, [DX - 1.5, 2.2, 11], [DX + 1.5, 2.0, 1], 48)], { span: 20 }),
  SH('square', 295, 372, 'day', [DX + 2.6, 1, 3], DAY, [C(295, [DX + 2.6, 1.9, 6.4], [DX + 2.6, 2.25, 2.95], 40), C(372, [DX + 2.6, 2.0, 5.8], [DX + 2.6, 2.26, 2.95], 40)]),
  SH('barely', 373, 431, 'day', [DX, 1, 1], DAY, [C(373, [DX + 6, 1.3, 9], [DX + 2.2, 1.6, 2], 45), C(431, [DX + 5, 1.3, 8.4], [DX + 2.4, 1.6, 2], 45, { roll: 3 })]),
  SH('rule', 432, 543, 'lab', [OX, 1, -1], IN, [C(432, [OX, 1.9, 6.6], [OX, 2.2, -2], 45), C(543, [OX, 2.1, 5.6], [OX, 2.35, -2], 45)]),
  SH('eight', 544, 608, 'lab', [OX, 1, -1], IN, board(544, 608)),
  SH('yrule', 609, 655, 'lab', [OX, 1, -1], IN, board(609, 655, 4.6, 4.3)),
  SH('strange', 656, 701, 'lab', [OX, 1, -1], IN, [C(656, [OX - 2.6, 1.4, 2.4], [OX - 2.6, 1.6, -1], 38, { roll: -3 }), C(701, [OX - 2.6, 1.4, 2.0], [OX - 2.6, 1.6, -1], 38, { roll: 3 })]),
  SH('wanted', 702, 753, 'lab', [OX, 1, -1], IN, [C(702, [OX, 1.8, 6.0], [OX, 2.1, -1.5], 45), C(753, [OX, 1.9, 5.4], [OX, 2.1, -1.5], 45)]),
  SH('redmeant', 754, 882, 'golden', [YX, 1, 2], SUN, [C(754, [YX - 1.5, 1.2, 10.5], [YX, 2.6, 2], 50), C(882, [YX + 1.5, 1.1, 10], [YX, 2.6, 2], 50)], { span: 16 }),
  SH('problem', 883, 983, 'lab', [LX, 1, -1], IN, [C(883, [LX, 1.9, 5.6], [LX, 1.8, -1.8], 50), C(983, [LX, 2.0, 5.0], [LX, 1.9, -1.8], 50)]),
  SH('fade', 984, 1132, 'day', [3, 1, 3], DAY, signCam(984, 1132, 6.6, 5.6, 2)),
  SH('blank', 1133, 1216, 'day', [0, 1, 0], DAY, [C(1133, [7, 6.5, 13], [0.5, 0.6, 0.5], 45), C(1216, [6, 5, 11.5], [0.6, 0.8, 0.6], 45)], { span: 20, kicks: [[1190, 0.08]] }),
  SH('ystay', 1217, 1338, 'golden', [3, 1, 3], SUN, signCam(1217, 1338, 6.8, 5.8)),
  SH('fifties', 1339, 1507, 'lab', [LX, 1, -1], IN, [C(1339, [LX, 1.8, 5.8], [LX, 1.9, -1.4], 50), C(1507, [LX, 1.9, 5.1], [LX, 1.95, -1.4], 50)]),
  SH('y1954', 1508, 1587, 'lab', [OX, 1, -1], IN, board(1508, 1587, 4.8, 4.3)),
  SH('ending', 1588, TOTAL - 1, 'stage', [3, 1, 3], DUSK, [C(1588, [0.4, 0.8, 7.8], [SG[0], SG[1] + 0.5, SG[2]], 42, { roll: -3 }), C(1660, [3.2, 0.9, 7.6], [SG[0], SG[1] + 0.5, SG[2]], 42), C(TOTAL, [5.2, 1.8, 8.6], [SG[0], SG[1] + 0.6, SG[2]], 42, { roll: 3 })]),
  SH('thumb', 9000, 9000, 'golden', [3, 1, 3], SUN, [C(9000, [SG[0] + 0.2, 1.7, SG[2] + 5.2], [SG[0], SG[1] + 0.1, SG[2]], 42)]),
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
// title near the top of a vertical frame: width ~60 % of the visible width at that depth
const title = (S, f, id, txt, a, b, col = '#ffe066', dy = 0.36, t = 0.5) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t, vh = 2 * d * Math.tan(c.fov * Math.PI / 360), vw = vh * 0.5625;
  return mark(id, txt, f, a, b, onLine(S, f, t, vh * dy), Math.min(vw * 0.78, vw * 0.2 * Math.max(3, txt.length) / 3), col); };

export const worldAt = (f) => {
  const S = shotAt(f), id = S.id;
  let sign = { shape: 'oct', era: 'red', fade: 0 };
  if (id === 'thirty') sign = f < 96 ? { shape: 'oct', era: 'red', fade: 0 } : (Math.floor(f / 4) % 2 ? { shape: 'oct', era: 'yellow' } : { shape: 'oct', era: 'red', fade: 0 });
  if (['yellow', 'ystay', 'thumb'].includes(id)) sign = { shape: 'oct', era: 'yellow' };
  if (id === 'fade') sign = { shape: 'oct', era: 'red', fade: q(ss(win(f, 995, 1125)), 0.05) };
  if (id === 'blank') sign = { shape: 'oct', era: 'red', fade: 1 };
  let shapes = { k: 0, col: '#f4f0e4', label: '1920s' };
  if (id === 'eight') shapes = { k: q(ss(win(f, 550, 590)), 0.25), col: '#f4f0e4', sides: 1, label: '1920s' };
  if (id === 'yrule' || id === 'strange') shapes = { k: 1, col: '#f2c21c', label: 'YELLOW' };
  if (id === 'wanted') shapes = { k: 1, col: '#f2c21c', label: 'YELLOW' };
  if (id === 'y1954') shapes = { k: 1, col: f < 1549 ? '#f2c21c' : '#c8282a', label: '1954', stamp: f >= 1549 ? 'RED!' : null };
  let carA = -40, carB = -40, carD = -20;
  if (id === 'detroit') carD = lerp(-14, 2, (f - 162) / 132);
  if (id === 'barely') carD = lerp(-6, 14, (f - 373) / 58);
  if (id === 'blank') { const k = easeOut(win(f, 1135, 1190)); carA = lerp(-26, -1.6, k); carB = lerp(-26, -1.8, k); }
  const blink = Math.floor(f / 9) % 2;
  const gauge = id === 'problem' ? q(ss(win(f, 900, 975)), 0.02) : 0;
  return { sign, shapes, carA, carB, carD, blink, gauge };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  switch (S.id) {
    case 'hook': add(title(S, f, 'q', 'WHY RED?', 20, 65, '#ffffff')); break;
    case 'thirty': add(title(S, f, 'ty', '30 YEARS...', 70, 130, '#ffffff')); break;
    case 'yellow': add(title(S, f, 'yy', 'THEY WERE YELLOW!', 133, 161)); add(burst('yb', f, 132, [SG[0], SG[1], SG[2] + 0.1], 1.6, '#ffe066')); break;
    case 'detroit': add(title(S, f, 'dt', 'DETROIT', 170, 294, '#ffffff', 0.38)); add(title(S, f, 'd5', 'AROUND 1915', 232, 294, '#ffe066', 0.27)); break;
    case 'square': add(title(S, f, 'bw', 'BLACK ON WHITE', 300, 372, '#ffffff', 0.34)); break;
    case 'barely': add(title(S, f, 'ws', 'WHAT SIGN?', 380, 431, '#ff7060')); break;
    case 'rule':
      [OUT.boss1, OUT.boss2].forEach((w, i) => add(ch('o' + i, w, f, [OX - 1.05 + i * 2.1, 0.11, -0.4], { expr: 'stern', armR: i ? ARM.point : ARM.hip, armL: ARM.hip, facing: i ? -1 : 1, flipX: !!i })));
      add(title(S, f, 'nr', 'A NEW RULE', 470, 543, '#ffffff', 0.4));
      break;
    case 'eight': break;
    case 'yrule': add(burst('ry', f, 610, [OX, 2.5, -2.75], 1.6, '#ffe066')); break;
    case 'strange':
      add(ch('o0', OUT.boss1, f, [OX - 2.6, 0.11, -0.6], { expr: 'grin', armR: ARM.up, armL: ARM.hip, facing: 0 }));
      add(title(S, f, 'sp', 'THE STRANGE PART', 660, 701, '#ffe066', 0.38));
      break;
    case 'wanted':
      [OUT.boss1, OUT.boss2, OUT.boss3].forEach((w, i) => add(ch('o' + i, w, f, [OX - 1.6 + i * 1.6, 0.11, -0.2], { expr: 'pained', armR: ARM.chin, armL: ARM.hip, facing: 0 })));
      add(bubble('rb', 'RED!', f, 712, 753, onLine(S, f, 0.55, 1.0), 0.8));
      break;
    case 'redmeant': add(title(S, f, 'rs', 'RED = STOP', 760, 882, '#ff7060', 0.4)); break;
    case 'problem':
      add(ch('pt', OUT.clockman, f, [LX - 0.9, 0.11, 0.6], { expr: 'pained', armR: ARM.holdHi, propR: 'bucket', armL: ARM.chin, facing: 1 }));
      add(title(S, f, 'np', 'NO LASTING RED', 905, 983, '#ffffff', 0.4));
      break;
    case 'fade':
      add(fx('wx', [SG[0], SG[1] + 0.9, SG[2] + 0.4], 1.2, 'wx' + Math.floor(f / 3), (g) => drawWeather(g, f / 15)));
      add(title(S, f, 'pk', f < 1080 ? 'RED...' : 'PINK...', 990, 1079, '#ffffff', 0.38)); add(title(S, f, 'pk2', 'NOTHING', 1080, 1132, '#ffffff', 0.38));
      break;
    case 'blank': add(puff('cp', f, 1188, [-0.5, 0.8, -0.5], 2.4, 20)); add(title(S, f, 'bq', '???', 1150, 1216, '#ff7060', 0.36)); break;
    case 'ystay': add(title(S, f, 'sb', 'STILL BRIGHT!', 1222, 1290, '#ffffff', 0.38)); add(title(S, f, 'yw', 'YELLOW WON', 1292, 1338)); add(burst('yb', f, 1292, [SG[0], SG[1], SG[2] + 0.1], 1.6, '#ffe066')); break;
    case 'fifties':
      add(ch('pt', OUT.clockman, f, [LX - 0.4, 0.11, 0.2], { expr: f > 1400 ? 'grin' : 'smile', armR: f > 1400 ? ARM.up : ARM.hip, armL: ARM.hip, facing: 0 }));
      add(title(S, f, 'f5', 'THE 1950s', 1345, 1400, '#ffffff', 0.4)); add(title(S, f, 'lr', 'A RED THAT LASTS', 1405, 1507, '#ff7060', 0.4));
      break;
    case 'y1954':
      [OUT.boss1, OUT.boss2].forEach((w, i) => add(ch('o' + i, w, f, [OX - 1.25 + i * 2.5, 0.11, -0.4], { expr: f > 1549 ? 'grin' : 'neutral', armR: f > 1549 ? ARM.cheer : ARM.hip, armL: f > 1549 ? ARM.cheer : ARM.hip, facing: i ? -1 : 1, flipX: !!i })));
      add(burst('sb', f, 1550, [OX, 1.6, -2.75], 1.4, '#ff7060'));
      break;
    case 'ending':
      add(title(S, f, 'as', 'IT WAS ALWAYS SUPPOSED TO BE', 1641, 1688, '#ffffff', 0.36));
      add(title(S, f, 'cu', 'THE PAINT CAUGHT UP', 1690, TOTAL, '#ffe066', 0.36));
      break;
    case 'thumb': break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
