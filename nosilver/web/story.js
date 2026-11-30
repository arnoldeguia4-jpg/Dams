// "Why Do People Say 'There's No Silver Here'?": shots, cameras, actors, fx, transitions, cinematic look.
import { camFromKeys, ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble, drawSilver } from './cast.js';

export const TOTAL = 1698;
export const FLASHES = [];
export const STING = 1458;
export const TRANSITIONS = [[59, 'punch'], [179, 'zoom'], [251, 'dive'], [382, 'whip'], [419, 'punch'], [456, 'dive'], [579, 'whip'], [635, 'whip'], [719, 'dive'], [816, 'punch'],
  [919, 'whip'], [1016, 'zoom'], [1126, 'whip'], [1171, 'whip'], [1232, 'whip'], [1308, 'whip'], [1373, 'punch'], [1458, 'iris'], [1650, 'punch']];
const RX = -150;
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const NIGHT = { bloom: 0.7, dust: 0.3, warm: 0.15 };
const IN = { bloom: 0.6, dust: 0.8, warm: 0.45 };
const DAWN = { bloom: 0.7, rays: 0.7, sunUV: [0.8, 0.9], dust: 0.3, warm: 0.5 };
const noDof = () => ({ c: 0 });

export const SHOTS = [
  { id: 'hook', a: 0, b: 178, light: 'night', at: [0, 1, 1], span: 14, fx: NIGHT,
    cam: [C(0, [0, 9, 17], [0, 1, -1], 50), C(178, [-1.15, 1.7, 6.9], [-1.15, 1.6, 1.3], 40)], dof: noDof },
  { id: 'tale', a: 179, b: 250, light: 'night', at: [0, 1, 0], span: 18, fx: NIGHT,
    cam: [C(179, [-7, 2.2, 11], [0, 2.2, -2], 45), C(250, [-5, 2.0, 10], [0, 2.2, -2], 45)], dof: noDof },
  { id: 'saved', a: 251, b: 381, light: 'museum', at: [RX, 1, -1], span: 12, fx: IN,
    cam: [C(251, [RX, 1.8, 6.2], [RX, 2.0, -2], 42), C(381, [RX, 1.9, 5.2], [RX, 2.1, -2], 42)], dof: noDof },
  { id: 'fear', a: 382, b: 418, light: 'museum', at: [RX, 1, -1], span: 12, fx: IN,
    cam: [C(382, [RX + 0.3, 1.6, 2.4], [RX, 1.7, -2.3], 38, { roll: 4 }), C(418, [RX + 0.2, 1.6, 2.0], [RX, 1.7, -2.3], 38, { roll: 6 })], dof: noDof },
  { id: 'thieves', a: 419, b: 455, light: 'museum', at: [RX, 1, -1], span: 12, fx: IN,
    cam: [C(419, [RX + 1.4, 1.8, 3.4], [RX + 1.5, 2.1, -2.5], 42, { roll: -4 }), C(455, [RX + 1.5, 1.8, 3.0], [RX + 1.6, 2.1, -2.5], 42, { roll: -6 })], kicks: [[421, 0.05]], dof: noDof },
  { id: 'dig', a: 456, b: 578, light: 'night', at: [0, 0, 0.4], span: 10, fx: NIGHT,
    cam: [C(456, [0.6, 4.6, 5.4], [-0.1, 0.3, 0.4], 45), C(578, [0.9, 3.3, 4.6], [-0.1, 0.4, 0.4], 45)], dof: noDof },
  { id: 'sleep', a: 579, b: 634, light: 'museum', at: [RX - 3, 1, -1], span: 12, fx: IN,
    cam: [C(579, [RX - 2.6, 1.5, 3.4], [RX - 2.8, 1.3, -1.8], 42), C(634, [RX - 2.6, 1.5, 3.0], [RX - 2.8, 1.35, -1.8], 42)], dof: noDof },
  { id: 'whatif', a: 635, b: 718, light: 'museum', at: [RX - 3, 1, -1], span: 12, fx: IN,
    cam: [C(635, [RX - 2.4, 1.7, 3.6], [RX - 2.8, 1.8, -1.8], 42, { roll: 3 }), C(718, [RX - 2.5, 1.7, 3.2], [RX - 2.8, 1.8, -1.8], 42, { roll: -3 })], dof: noDof },
  { id: 'grab', a: 719, b: 815, light: 'night', at: [-1, 1, 1], span: 10, fx: NIGHT,
    cam: [C(719, [-0.5, 1.6, 7.4], [-0.75, 1.4, 1.3], 42), C(815, [-0.7, 1.6, 6.9], [-0.8, 1.45, 1.3], 42)], dof: noDof },
  { id: 'quote', a: 816, b: 918, light: 'night', at: [-1, 1, 1], span: 10, fx: NIGHT,
    cam: [C(816, [-1.15, 1.6, 7.2], [-1.15, 1.55, 1.3], 40), C(918, [-1.15, 1.58, 6.6], [-1.15, 1.56, 1.3], 40)], dof: noDof },
  { id: 'bed', a: 919, b: 1015, light: 'museum', at: [RX - 3, 1, -1], span: 12, fx: IN,
    cam: [C(919, [RX - 2.6, 1.5, 3.6], [RX - 2.8, 1.3, -1.8], 42), C(1015, [RX - 2.7, 1.45, 3.1], [RX - 2.8, 1.3, -1.8], 42)], dof: noDof },
  { id: 'night', a: 1016, b: 1125, light: 'night', at: [0, 1, 1], span: 12, fx: NIGHT,
    cam: [C(1016, [2.2, 1.7, 8.2], [-0.4, 1.4, 1.4], 45), C(1125, [1.2, 1.6, 7.2], [-0.5, 1.4, 1.4], 45)], dof: noDof },
  { id: 'dig2', a: 1126, b: 1170, light: 'night', at: [0, 0, 0.4], span: 10, fx: NIGHT,
    cam: [C(1126, [-0.6, 4.4, 5.2], [0.1, 0.3, 0.4], 45), C(1170, [-0.9, 3.6, 4.7], [0.1, 0.4, 0.4], 45)], dof: noDof },
  { id: 'coin', a: 1171, b: 1231, light: 'night', at: [0, 1, 1], span: 10, fx: NIGHT,
    cam: [C(1171, [0.5, 1.5, 5.4], [0.4, 1.6, 0.8], 42), C(1231, [0.4, 1.5, 4.9], [0.4, 1.6, 0.8], 42)], dof: noDof },
  { id: 'worried', a: 1232, b: 1307, light: 'night', at: [0, 1, 1], span: 10, fx: NIGHT,
    cam: [C(1232, [0.6, 1.5, 5.2], [0.4, 1.7, 0.8], 40, { roll: 3 }), C(1307, [0.5, 1.5, 4.8], [0.4, 1.7, 0.8], 40, { roll: -3 })], dof: noDof },
  { id: 'sign2', a: 1308, b: 1457, light: 'night', at: [0, 1, 1], span: 12, fx: NIGHT,
    cam: [C(1308, [0.9, 1.6, 7.2], [0.85, 1.45, 1.3], 42), C(1372, [1.1, 1.6, 6.9], [1.15, 1.55, 1.3], 40), C(1457, [0.0, 2.0, 12.5], [0, 1.6, 1.3], 45)], dof: noDof },
  { id: 'ending', a: 1458, b: 1602, light: 'golden', at: [0, 1, 1], span: 14, fx: DAWN,
    cam: [C(1458, [-3.5, 1.4, 11], [0, 1.5, 1.3], 45, { roll: -2 }), C(1602, [3.5, 1.5, 11], [0, 1.5, 1.3], 45, { roll: 2 })], dof: noDof },
  { id: 'final', a: 1603, b: TOTAL - 1, light: 'golden', at: [0, 1, 1], span: 14, fx: DAWN,
    cam: [C(1603, [3.5, 1.5, 11], [0, 1.5, 1.3], 45, { roll: 2 }), C(TOTAL, [0.5, 5.5, 15], [0, 1.6, 1.3], 45)], dof: noDof },
  { id: 'thumb', a: 9000, b: 9000, light: 'night', at: [-1, 1, 1], span: 10, fx: NIGHT,
    cam: [C(9000, [-0.6, 1.5, 7.4], [-0.6, 1.75, 1.3], 44)], dof: noDof },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];

const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, propL: o.propL, propR: o.propR,
    tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, flipX: o.flipX };
  const key = JSON.stringify([s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.wave != null ? q(s.wave, 0.1) : null, s.flipX]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.dy || 0), pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), blobW: o.blobW };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5 });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04), (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }); };
const mark = (id, txt, f, a, b, pos, h = 0.45, col = '#ffffff') => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'm' + txt + q(s, 0.1), (g) => drawText(g, txt, { col, font: `bold ${Math.min(300, Math.round(720 / Math.max(1, txt.length)))}px Georgia, serif` })); };
const bubble = (id, txt, f, a, b, pos, h = 1.0) => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'bb' + txt + q(s, 0.1), (g) => drawBubble(g, txt), { soft: false }); };
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); return [lerp(c.pos[0], c.look[0], t) + dx, lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)]; };
const digArm = (f) => (Math.floor(f / 8) % 2 ? ARM.lift : ARM.reach);
const ALL = 1e9;

export const worldAt = (f) => {
  const S = shotAt(f), id = S.id;
  // yard state: 0 = flat, 1 = hole + chest, 2 = buried (mound), 3 = dug up (hole, no chest)
  let yard = 0, chestY = 0;
  if (id === 'dig') { yard = f < 556 ? 1 : 2; chestY = lerp(0.6, -0.42, ss(win(f, 500, 545))); }
  else if (['grab', 'quote', 'night'].includes(id) || (id === 'hook')) yard = 2;
  else if (id === 'dig2') { yard = f < 1140 ? 2 : 1; chestY = lerp(-0.42, 0.1, ss(win(f, 1145, 1168))); }
  else if (['coin', 'worried', 'sign2'].includes(id)) yard = 3;
  else if (['ending', 'final', 'thumb'].includes(id)) yard = 2;
  const s1 = ['hook', 'quote', 'night', 'coin', 'worried', 'sign2', 'ending', 'final', 'thumb'].includes(id) ? ALL : id === 'grab' ? Math.floor(Math.max(0, f - 735) * 0.62) : -1;
  const s2 = ['ending', 'final'].includes(id) ? ALL : id === 'sign2' ? (f < 1373 ? Math.floor(Math.max(0, f - 1312) * 0.6) : ALL) : -1;
  const silver = id === 'saved' ? Math.round(300 * ss(win(f, 262, 372))) : 300;
  return { yard, chestY, s1, s2, silver };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  switch (S.id) {
    case 'hook':
      add(mark('q', '?', f, 120, 178, onLine(S, f, 0.55, 1.0, 0.3), 0.5, '#ffe066'));
      break;
    case 'tale':
      add(mark('ft', 'AN OLD FOLK TALE', f, 186, 250, onLine(S, f, 0.55, 1.7), 3.2, '#ffe066'));
      [OUT.villager1, OUT.villager2].forEach((w, i) => add(ch('v' + i, w, f, [-2 + i * 3.6, 0, 3.4], { expr: 'smile', armR: ARM.holdHi, propR: 'lantern', armL: ARM.hip, facing: i ? -1 : 1 })));
      break;
    case 'saved':
      add(ch('z', OUT.zhang, f, [RX - 0.25, 0.11, -2.35], { expr: f > 360 ? 'grin' : 'smile', armR: Math.floor(f / 7) % 2 ? ARM.reach : ARM.holdHi, propR: 'ingot', armL: ARM.hip, facing: 0 }));
      add(burst('sb', f, 372, [RX, 2.85, -2.7], 1.8, '#e8eef6'));
      break;
    case 'fear':
      add(ch('z', OUT.zhang, f, [RX, 0.11, -0.9], { expr: 'nervous', armR: ARM.chin, armL: ARM.hip, facing: Math.floor(f / 12) % 2 ? 1 : -1 }));
      add(mark('bf', 'BIGGEST FEAR?', f, 384, 418, onLine(S, f, 0.6, -0.45), 0.85, '#ffffff'));
      break;
    case 'thieves':
      add(ch('z', OUT.zhang, f, [RX + 0.9, 0.11, -0.6], { expr: 'shock', armR: ARM.up, armL: ARM.up, facing: 1 }));
      add(mark('th', 'THIEVES!', f, 421, 455, onLine(S, f, 0.6, 0.8), 1.3, '#ff7060'));
      break;
    case 'dig':
      add(ch('z', OUT.zhang, f, [-0.8, 0, 0.6], { expr: 'stern', armR: f < 500 ? digArm(f) : ARM.hip, propR: f < 500 ? 'shovel' : undefined, armL: ARM.hip, facing: 1 }));
      add(puff('d1', f, 470, [-0.3, 0.4, 0.6], 0.8)); add(puff('d2', f, 488, [-0.3, 0.4, 0.6], 0.8)); add(puff('d3', f, 556, [0, 0.4, 0.5], 1.1));
      add(mark('bu', 'BURIED!', f, 558, 578, onLine(S, f, 0.55, 0.5), 1.2, '#ffe066'));
      break;
    case 'sleep':
      add(ch('zb', OUT.zhangBed, f, [RX - 2.8, 0.11, -0.9], { expr: 'dazed', armR: ARM.hang, armL: ARM.hang, facing: 0 }));
      add(mark('cs', "CAN'T SLEEP!", f, 585, 634, onLine(S, f, 0.6, 0.85), 1.2, '#ffffff'));
      break;
    case 'whatif':
      add(ch('zb', OUT.zhangBed, f, [RX - 3.05, 0.11, -0.9], { expr: 'nervous', armR: ARM.chin, armL: ARM.hip, facing: 1 }));
      add(bubble('wb', 'TREASURE?', f, 650, 718, onLine(S, f, 0.6, 1.0, 0.1), 0.75));
      break;
    case 'grab':
      add(ch('z', OUT.zhang, f, [-0.15, 0, 1.75], { expr: 'grin', armR: f < 735 ? ARM.hip : (Math.floor(f / 6) % 2 ? ARM.reach : ARM.point), propR: 'paintbrush', armL: ARM.hip, facing: -1 }));
      break;
    case 'quote':
      add(burst('qb', f, 818, [-1.15, 1.55, 1.25], 1.8, '#ffe066'));
      break;
    case 'bed':
      add(ch('zb', OUT.zhangBed, f, [RX - 2.8, 0.11, -0.9], { expr: 'grin', armR: ARM.hip, armL: ARM.hip, facing: 0, noBlink: true }));
      add(mark('sc', 'SO CLEVER!', f, 965, 1015, onLine(S, f, 0.6, 0.9), 1.15, '#ffe066'));
      add(mark('zz', 'Z z z', f, 935, 1015, onLine(S, f, 0.6, 0.45, 0.4), 0.45, '#ffffff'));
      break;
    case 'night':
      add(ch('w', OUT.wang, f, [lerp(1.6, 0.35, ss(win(f, 1016, 1060))), 0, 2.4], { expr: f > 1089 ? 'grin' : 'neutral', armR: ARM.holdHi, propR: 'lantern', armL: f > 1089 ? ARM.point : ARM.hip, facing: -1 }));
      add(mark('wn', 'WANG ER', f, 1070, 1125, onLine(S, f, 0.62, 1.05), 1.0, '#ffe066'));
      break;
    case 'dig2':
      add(ch('w', OUT.wang, f, [0.75, 0, 0.6], { expr: 'grin', armR: digArm(f), propR: 'shovel', armL: ARM.hip, facing: -1 }));
      add(puff('e1', f, 1130, [0.3, 0.4, 0.6], 0.9)); add(puff('e2', f, 1146, [0.3, 0.4, 0.6], 0.9));
      break;
    case 'coin': {
      add(ch('w', OUT.wang, f, [0.4, 0, 0.8], { expr: 'grin', armR: ARM.holdHi, propR: 'sack', armL: ARM.cheer, facing: 0 }));
      const v = Math.round(300 * (1 - ss(win(f, 1176, 1215))));
      add(fx('cnt', onLine(S, f, 0.6, 0.6), 0.8, 'cn' + v, (g) => { const c = document.createElement('canvas'); c.width = 900; c.height = 360; drawSilver(c.getContext('2d'), v); g.drawImage(c, 0, 128, 512, 205); }, { soft: false }));
      break;
    }
    case 'worried':
      add(ch('w', OUT.wang, f, [0.4, 0, 0.8], { expr: 'nervous', armR: ARM.hold, propR: 'sack', armL: ARM.chin, facing: 0 }));
      add(bubble('wq', 'UH-OH...', f, 1245, 1307, onLine(S, f, 0.6, 0.62, 0.05), 0.65));
      break;
    case 'sign2':
      add(ch('w', OUT.wang, f, [0.15, 0, 1.75], { expr: 'grin', armR: f < 1373 ? (Math.floor(f / 6) % 2 ? ARM.reach : ARM.point) : ARM.hip, propR: 'paintbrush', armL: ARM.hip, facing: 1 }));
      add(burst('s2b', f, 1374, [1.15, 1.55, 1.25], 1.8, '#ff7060'));
      break;
    case 'ending':
      add(ch('z', OUT.zhang, f, [0, 0, 2.2], { expr: 'shock', armR: ARM.up, armL: ARM.up, facing: 0 }));
      add(mark('ga', 'A LIE THAT', f, 1500, 1602, onLine(S, f, 0.55, 1.75), 1.7, '#ffffff'));
      add(mark('gb', 'GIVES ITSELF AWAY', f, 1515, 1602, onLine(S, f, 0.55, 1.2), 2.2, '#ffe066'));
      break;
    case 'final':
      add(ch('z', OUT.zhang, f, [0, 0, 2.2], { expr: 'pained', armR: ARM.chin, armL: ARM.hip, facing: 0 }));
      add(mark('h1', 'HIDE IT HARDER...', f, 1606, TOTAL, onLine(S, f, 0.5, 2.1), 2.6, '#ffffff'));
      add(mark('h2', 'IT SHOUTS LOUDER!', f, 1650, TOTAL, onLine(S, f, 0.5, 1.4), 2.7, '#ffe066'));
      add(burst('fb', f, 1650, onLine(S, f, 0.52, 1.4), 3.2, '#ffe066', 16));
      break;
    case 'thumb':
      add(ch('z', OUT.zhang, 9000, [0.3, 0, 1.75], { expr: 'grin', armR: ARM.point, armL: ARM.hip, flipX: true, still: true, noBlink: true }));
      break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
