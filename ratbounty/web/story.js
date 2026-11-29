// "The Rat Bounty That Created More Rats": shots, cameras, actors, fx, transitions, cinematic look.
import { ss, easeOut, easeIn, back, spring, win, clamp, lerp, kick, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, crowd, drawRat, drawEyes, drawChart } from './cast.js';

export const TOTAL = 1585;
export const FLASHES = [];
export const STING = 1404;
export const TRANSITIONS = [[65, 'zoom'], [296, 'dive'], [448, 'whip'], [561, 'punch'], [617, 'whip'], [719, 'whip'], [816, 'punch'], [913, 'whip'], [1043, 'whip'],
  [1140, 'zoom'], [1282, 'whip'], [1336, 'whip'], [1407, 'iris'], [1506, 'punch']];
const SX = 150, OX = -150, FX = 300, LX = 450;
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const SUN = { bloom: 0.6, rays: 0.8, sunUV: [0.78, 0.96], dust: 0.5, warm: 0.5 };
const IN = { bloom: 0.6, dust: 0.8, warm: 0.35 };

export const SHOTS = [
  { id: 'hook', a: 0, b: 64, light: 'golden', at: [0.6, 0, 1], span: 10, fx: SUN,
    cam: [C(0, [0.85, 0.32, 2.3], [0.72, 0.25, 1.0], 45, { roll: -4 }), C(64, [0.8, 0.32, 2.0], [0.72, 0.25, 1.0], 45, { roll: -2 })], dof: () => ({ c: 4, pt: [0.8, 0.3, 1.0] }) },
  { id: 'year', a: 65, b: 195, light: 'golden', at: [0, 1, 0], span: 20, fx: SUN,
    cam: [C(65, [0.5, 9, 14], [0.5, 1.5, -1], 50), C(195, [0.6, 4.5, 10], [0.6, 1.8, -1], 50)], dof: () => ({ c: 0 }) },
  { id: 'sewer', a: 196, b: 295, light: 'golden', at: [0.6, 0, 1], span: 12, fx: SUN,
    cam: [C(196, [0.6, 3.2, 4.0], [0.6, 0.2, 1.0], 45), C(295, [0.6, 1.2, 1.4], [0.6, 0.0, 1.0], 45)], dof: () => ({ c: 0 }) },
  { id: 'loved', a: 296, b: 447, light: 'night', at: [SX, 1, 0], span: 14, fx: IN,
    cam: [C(296, [SX, 1.2, 6], [SX, 1.0, -6], 50), C(447, [SX, 1.0, 3.2], [SX, 0.9, -6], 50, { roll: 3 })], kicks: [[360, 0.03]], dof: () => ({ c: 0 }) },
  { id: 'deal', a: 448, b: 616, light: 'lab', at: [OX, 1, -1], span: 12, fx: IN,
    cam: [C(448, [OX + 0.3, 1.2, 4.6], [OX + 0.2, 1.9, -1.5], 45), C(616, [OX + 0.3, 1.5, 3.6], [OX + 0.2, 1.8, -1.5], 42)], dof: () => ({ c: 0 }) },
  { id: 'worked', a: 617, b: 718, light: 'lab', at: [OX, 1, -1], span: 12, fx: IN,
    cam: [C(617, [OX - 0.2, 2.6, 3.4], [OX - 0.1, 2.5, -2.9], 40), C(718, [OX - 0.1, 2.2, 3.0], [OX, 2.0, -2.0], 42)], kicks: [[647, 0.03]], dof: () => ({ c: 0 }) },
  { id: 'strange', a: 719, b: 815, light: 'golden', at: [0, 1, 0], span: 14, fx: SUN,
    cam: [C(719, [-1.5, 1.7, 5.5], [-0.8, 1.4, 0.5], 42), C(815, [-1.0, 1.6, 4.6], [-0.6, 1.4, 0.5], 42)], dof: () => ({ c: 0 }) },
  { id: 'notail', a: 816, b: 912, light: 'golden', at: [0, 0, 1], span: 10, fx: SUN,
    cam: [C(816, [-0.4, 0.3, 2.8], [0.4, 0.3, 1.0], 40), C(912, [1.2, 0.3, 2.6], [1.6, 0.3, 1.0], 40)], dof: () => ({ c: 3, pt: [1.0, 0.3, 1.0] }) },
  { id: 'catch', a: 913, b: 1042, light: 'golden', at: [0, 1, 1], span: 12, fx: SUN,
    cam: [C(913, [-0.2, 1.5, 5.6], [-0.2, 1.2, 1.0], 42), C(1042, [-0.2, 1.45, 4.8], [-0.2, 1.15, 1.0], 42)], kicks: [[960, 0.03]], dof: () => ({ c: 0 }) },
  { id: 'more', a: 1043, b: 1139, light: 'night', at: [SX, 1, 0], span: 14, fx: IN,
    cam: [C(1043, [SX + 0.25, 0.55, 0.6], [SX, 0.3, -1], 45, { roll: -3 }), C(1139, [SX + 0.2, 0.5, 0.2], [SX, 0.3, -1], 45, { roll: -5 })], dof: () => ({ c: 0 }) },
  { id: 'farm', a: 1140, b: 1281, light: 'golden', at: [FX, 1, -1], span: 16, fx: SUN,
    cam: [C(1140, [FX + 3, 5, 8], [FX, 0.6, -1.2], 45), C(1281, [FX + 1.0, 1.6, 4.2], [FX - 0.2, 0.8, -1.2], 45)], dof: () => ({ c: 0 }) },
  { id: 'cancel', a: 1282, b: 1335, light: 'lab', at: [OX, 1, -1], span: 12, fx: IN,
    cam: [C(1282, [OX + 0.3, 1.8, 4.0], [OX + 0.2, 1.8, -1.5]), C(1335, [OX + 0.3, 1.8, 3.4], [OX + 0.2, 1.8, -1.5])], kicks: [[1284, 0.06]], dof: () => ({ c: 0 }) },
  { id: 'winning', a: 1336, b: 1406, light: 'night', at: [0.6, 0, 1], span: 12, fx: { bloom: 0.7, dust: 0.6 },
    cam: [C(1336, [0.6, 0.6, 3.4], [0.6, 0.2, 1.0], 45), C(1406, [0.6, 0.9, 2.8], [0.6, 0.2, 1.0], 45)], dof: () => ({ c: 0 }) },
  { id: 'lesson', a: 1407, b: TOTAL - 1, light: 'stage', at: [LX, 1, 0], span: 14, fx: { bloom: 0.7, rays: 0.5, sunUV: [0.5, 0.98], dust: 0.4, warm: 0.2 },
    cam: [C(1407, [LX, 1.9, 5.4], [LX, 1.85, 0], 42), C(TOTAL, [LX, 1.9, 3.6], [LX, 1.9, 0], 40, { roll: 3 })], dof: () => ({ c: 0 }) },
  { id: 'thumb', a: 9000, b: 9000, light: 'lab', at: [OX, 1, -1], span: 12, fx: IN,
    cam: [C(9000, [OX + 0.3, 1.4, 3.4], [OX + 0.25, 1.6, -1.5], 46)], dof: () => ({ c: 0 }) },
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
const stamp = (id, f, at, b, pos, h = 1.0, txt = 'CANCELLED') => { if (f < at || f > b) return null; const s = 1 + 1.5 * (1 - easeOut(win(f, at, at + 6))); return fx(id, pos, h * s, 'st' + txt + q(s, 0.05), (g) => { const w = g.canvas.width; g.save(); g.translate(w / 2, w / 2); g.rotate(-0.25); g.strokeStyle = '#d0303a'; g.lineWidth = 22; g.strokeRect(-200, -70, 400, 140); g.fillStyle = '#d0303a'; g.font = `bold ${Math.round(500 / txt.length)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 6); g.restore(); }, { soft: false }); };
// rat card: h size; feet ~0.25h below centre
const rat = (id, f, x, y, z, h = 0.35, o = {}) => { const ph = o.run ? f * 0.6 : 0; return fx(id, [x, y + 0.25 * h, z], h, 'rt' + q(ph % 6.283, 0.4) + (o.tail === false ? 'n' : 't') + (o.face || 1), (g) => drawRat(g, { phase: ph, tail: o.tail, face: o.face }), { soft: false, unlit: false }); };

export const worldAt = (f) => {
  const S = shotAt(f);
  const n = f < 600 ? 0 : f < 1282 ? Math.floor(99999 * Math.min(1, ss(win(f, 620, 1250)))) : 99999;
  return { count: S.id === 'thumb' ? 4821 : n, hole: S.id === 'sewer' && f > 250, board: f < 1440 ? 0 : f < 1506 ? 1 : 2 };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  switch (S.id) {
    case 'hook':
      A.push(rat('r0', f, 0.8, 0, 1.0, 0.45, { face: -1 }));
      add(mark('q', '?', f, 20, 64, [0.95, 0.62, 1.0], 0.22, '#ffe066'));
      break;
    case 'year':
      add(mark('yr', '1902', f, 70, 195, [0.5, 3.2, 1.5], 1.6, '#ffe066')); add(mark('hn', 'HANOI', f, 100, 195, [0.5, 2.4, 1.5], 1.4, '#ffffff'));
      for (let i = 0; i < 3; i++) add(ch('pd' + i, crowd(i + 2), f, [-3 + i * 2.6, 0, 1.4 + (i % 2) * 0.6], { expr: 'smile', armR: ARM.hang, armL: ARM.hang, facing: i % 2 ? -1 : 1 }));
      break;
    case 'sewer':
      add(mark('nw', 'NEW SEWERS!', f, 200, 270, [0.6, 0.35, 1.6], 0.55, '#ffe066'));
      break;
    case 'loved': {
      A.push(fx('eyes', [SX, 1.2, -3], 3.8, 'ey' + Math.floor(f / 4), (g) => drawEyes(g, f / 12), { soft: false, order: 7 }));
      for (let i = 0; i < 5; i++) { const x = SX - 1.2 + ((f * 0.03 + i * 0.6) % 2.6); A.push(rat('rs' + i, f, x, 0.13, -1 - i * 0.8, 0.4, { run: true })); }
      add(mark('th', 'THOUSANDS', f, 362, 447, [SX, 2.2, -1], 1.0, '#ffe066'));
      break;
    }
    case 'deal':
      add(ch('of', OUT.official, f, [OX + 0.2, 0.11, -0.6], { expr: f > 520 ? 'grin' : 'stern', armR: f > 520 ? ARM.holdHi : ARM.hip, propR: f > 520 ? 'sign1c' : undefined, armL: ARM.hip }));
      add(mark('tl', 'RAT TAIL = 1¢', f, 563, 616, [OX + 0.2, 2.75, -0.3], 1.25, '#ffe066'));
      break;
    case 'worked':
      add(ch('c1', OUT.catcher1, f, [OX - 0.5, 0.11, 0.2], { expr: 'grin', armR: ARM.holdHi, propR: 'bucketTails', armL: ARM.hip, facing: 1 }));
      add(ch('c2', OUT.catcher2, f, [OX + 0.45, 0.11, 0.3], { expr: 'grin', armR: ARM.holdHi, propR: 'bucketTails', armL: ARM.cheer, facing: -1 }));
      add(burst('wk', f, 647, [OX, 2.9, -2.7], 0.8, '#ffe066'));
      break;
    case 'strange':
      add(ch('of', OUT.official, f, [-0.8, 0, 0.5], { expr: f > 745 ? 'shock' : 'neutral', armR: f > 745 ? ARM.point : ARM.hip, armL: ARM.hip, facing: 1 }));
      add(mark('hm', 'HMM...', f, 735, 815, [-0.8, 2.6, 0.6], 0.55, '#ffffff'));
      break;
    case 'notail':
      for (let i = 0; i < 3; i++) A.push(rat('nt' + i, f, -0.6 + ((f - 816) * 0.02 + i * 0.8), 0, 0.9 + i * 0.15, 0.4, { run: true, tail: false }));
      add(mark('nt', 'NO TAILS?!', f, 820, 912, [0.4 + (f - 816) * 0.012, 0.6, 1.0], 0.5, '#ff7060'));
      break;
    case 'catch': {
      const st = f < 959 ? 0 : f < 993 ? 1 : 2;
      add(ch('c1', OUT.catcher1, f, [-0.25, 0, 0.8], { expr: st === 2 ? 'grin' : 'stern', armR: st === 0 ? ARM.holdHi : st === 1 ? ARM.reach : ARM.point, propR: st < 2 ? 'rat' : undefined, armL: ARM.hip, facing: 1 }));
      if (st === 2) A.push(rat('go', f, 0.2 + (f - 993) * 0.03, 0, 1.0, 0.4, { run: true, tail: false }));
      add(puff('cut', f, 960, [-0.3, 1.2, 1.0], 0.4)); add(mark('lg', 'LET IT GO', f, 996, 1042, [-0.2, 2.1, 1.0], 0.6, '#ffe066'));
      break;
    }
    case 'more':
      A.push(rat('m0', f, SX - 0.15, 0.13, -1, 0.45, { tail: false }));
      for (let i = 0; i < Math.min(6, Math.floor((f - 1060) / 12)); i++) A.push(rat('b' + i, f, SX + 0.05 + i * 0.13, 0.13, -0.9 + (i % 2) * 0.1, 0.22, {}));
      add(mark('mr', 'STILL MAKES MORE', f, 1080, 1139, [SX + 0.12, 0.72, -0.9], 0.42, '#ffe066'));
      break;
    case 'farm': {
      for (let i = 0; i < 8; i++) A.push(rat('fr' + i, f, FX - 2.6 + (i % 4) * 1.6 + (i > 3 ? 0.3 : 0), 0.03, -1.1 + (i > 3 ? 0.2 : 0), 0.3, { face: i % 2 ? -1 : 1 }));
      add(ch('c2', OUT.catcher2, f, [FX + 1.2, 0, 0], { expr: 'grin', armR: ARM.hip, armL: ARM.point, facing: -1 }));
      const t = win(f, 1170, 1270); if (f > 1165) A.push(fx('chart', [FX - 0.35, 1.9, 0.2], 0.9, 'ch' + q(t, 0.05), (g) => drawChart(g, t), { soft: false }));
      add(mark('rp', 'SOME REPORTS SAY...', f, 1146, 1281, [FX - 0.2, 2.75, 0.4], 1.5, '#ffffff'));
      break;
    }
    case 'cancel':
      add(ch('of', OUT.official, f, [OX + 0.2, 0.11, -0.6], { expr: 'pained', armR: ARM.chin, armL: ARM.hip }));
      add(stamp('cx', f, 1284, 1335, [OX + 0.2, 2.25, -0.2], 1.2));
      break;
    case 'winning':
      for (let i = 0; i < Math.min(7, 1 + Math.floor((f - 1336) / 8)); i++) A.push(rat('w' + i, f, 0.6 + Math.cos(i * 0.9) * (0.3 + i * 0.12), 0.03, 1.0 + Math.sin(i * 0.9) * 0.3, 0.3, { run: true, face: i % 2 ? -1 : 1 }));
      add(mark('wn', 'RATS: 1  HUMANS: 0', f, 1345, 1406, [0.6, 0.95, 1.2], 0.75, '#ffe066'));
      break;
    case 'lesson':
      add(mark('cb', 'THE COBRA EFFECT', f, 1422, 1505, [LX, 2.95, 0.4], 1.6, '#ffe066'));
      add(burst('lb', f, 1508, [LX, 1.9, 0.4], 1.6, '#ffe066', 18));
      break;
    case 'thumb':
      add(ch('of', OUT.official, 9000, [OX - 0.15, 0.11, -0.6], { expr: 'shock', armR: ARM.holdHi, propR: 'bucketTails', armL: ARM.up, still: true, noBlink: true }));
      A.push(rat('tr', 9000, OX + 0.7, 0.97, -1.3, 0.55, { tail: false, face: -1 }));
      break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
