// "Why Is It Called Velcro?": shots, cameras, actors, fx, transitions.
import { ss, easeOut, easeIn, back, spring, win, clamp, lerp, kick, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBubble, drawDog, drawMicro } from './cast.js';

export const TOTAL = 1509;
export const FLASHES = [];
export const STING = 1365;
export const TRANSITIONS = [[142, 'zoom'], [340, 'whip'], [467, 'punch'], [503, 'punch'], [554, 'whip'], [620, 'whip'], [693, 'zoom'], [896, 'whip'],
  [991, 'whip'], [1060, 'zoom'], [1176, 'whip'], [1246, 'punch'], [1303, 'punch'], [1368, 'iris']];
const KX = 150, WX = -150;
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });

export const SHOTS = [
  { id: 'hook', a: 0, b: 62, light: 'day', at: [0, 1, 0], span: 10,
    cam: [C(0, [0.45, 0.8, 3.4], [0.45, 0.6, 0.5]), C(62, [0.45, 0.8, 3.0], [0.45, 0.6, 0.5])], dof: () => ({ c: 4, pt: [0.2, 0.5, 0.6] }) },
  { id: 'blame', a: 63, b: 141, light: 'day', at: [0, 1, 0], span: 12,
    cam: [C(63, [0.6, 0.9, 3.6], [0.4, 0.7, 0.4]), C(141, [0.5, 0.9, 3.0], [0.4, 0.7, 0.4])], kicks: [[66, 0.03]], dof: () => ({ c: 4, pt: [0.3, 0.6, 0.6] }) },
  { id: 'swiss', a: 142, b: 339, light: 'day', at: [0, 1, 0], span: 18,
    cam: [C(142, [0.5, 3.0, 13], [0, 3.6, -4], 44), C(339, [0.8, 2.4, 9.5], [0.6, 2.2, -2], 44)], dof: () => ({ c: 0 }) },
  { id: 'home', a: 340, b: 466, light: 'lab', at: [KX, 1, 0], span: 12,
    cam: [C(340, [KX + 0.1, 1.6, 5.4], [KX + 0.1, 1.3, 0]), C(466, [KX + 0.1, 1.6, 4.6], [KX + 0.1, 1.3, 0])], kicks: [[376, 0.03]], dof: () => ({ c: 0 }) },
  { id: 'pants', a: 467, b: 553, light: 'lab', at: [KX, 1, 0], span: 10,
    cam: [C(467, [KX - 0.4, 0.75, 2.6], [KX - 0.4, 0.7, 0]), C(502, [KX - 0.4, 0.75, 2.4], [KX - 0.4, 0.7, 0]), C(503, [KX + 0.85, 0.75, 2.6], [KX + 0.85, 0.6, 0.2]), C(553, [KX + 0.85, 0.75, 2.3], [KX + 0.85, 0.6, 0.2])], dof: () => ({ c: 0 }) },
  { id: 'pick', a: 554, b: 619, light: 'lab', at: [KX, 1, 0], span: 10,
    cam: [C(554, [KX + 0.1, 1.5, 4.4], [KX + 0.1, 1.3, 0]), C(619, [KX + 0.1, 1.5, 3.8], [KX + 0.1, 1.3, 0])], dof: () => ({ c: 0 }) },
  { id: 'scope', a: 620, b: 692, light: 'lab', at: [WX, 1, -1], span: 10,
    cam: [C(620, [WX - 0.6, 1.7, 3.2], [WX - 0.6, 1.4, -1.6]), C(692, [WX - 0.6, 1.65, 2.6], [WX - 0.6, 1.4, -1.6])], dof: () => ({ c: 0 }) },
  { id: 'micro', a: 693, b: 895, light: 'lab', at: [WX, 1, -1], span: 10,
    cam: [C(693, [WX, 2.0, 3.2], [WX, 2.0, 0]), C(895, [WX, 2.0, 2.9], [WX, 2.0, 0])], dof: () => ({ c: 0 }) },
  { id: 'idea', a: 896, b: 990, light: 'lab', at: [WX, 1, -1], span: 10,
    cam: [C(896, [WX + 0.1, 1.8, 4.4], [WX + 0.1, 2.0, -1.5]), C(990, [WX + 0.1, 1.8, 3.8], [WX + 0.1, 2.05, -1.5])], kicks: [[948, 0.02]], dof: () => ({ c: 0 }) },
  { id: 'fails', a: 991, b: 1059, light: 'lab', at: [WX, 1, -1], span: 10,
    cam: [C(991, [WX + 0.7, 1.9, 1.6], [WX + 0.7, 1.0, -1.8]), C(1059, [WX + 0.7, 1.85, 1.2], [WX + 0.7, 1.0, -1.8])], kicks: [[1010, 0.03], [1030, 0.03]], dof: () => ({ c: 0 }) },
  { id: 'patent', a: 1060, b: 1175, light: 'lab', at: [WX + 2, 1, -1], span: 10,
    cam: [C(1060, [WX + 2.6, 2.0, 3.6], [WX + 2.6, 2.0, -2.8]), C(1175, [WX + 2.6, 2.05, 2.4], [WX + 2.6, 2.1, -2.8])], kicks: [[1112, 0.04]], dof: () => ({ c: 0 }) },
  { id: 'name', a: 1176, b: 1367, light: 'lab', at: [WX, 1, -1], span: 10,
    cam: [C(1176, [WX + 0.1, 1.8, 4.6], [WX + 0.1, 1.9, -1]), C(1367, [WX + 0.1, 1.85, 3.6], [WX + 0.1, 1.95, -1])], dof: () => ({ c: 0 }) },
  { id: 'thatswhy', a: 1368, b: TOTAL - 1, light: 'golden', at: [0, 1, 0], span: 14,
    cam: [C(1368, [0.4, 1.6, 6.0], [0.3, 1.3, 0.5]), C(TOTAL, [0.25, 1.4, 4.6], [0.2, 1.25, 0.5], 40, { roll: 3 })], dof: () => ({ c: 0 }) },
  { id: 'thumb', a: 9000, b: 9000, light: 'day', at: [0, 1, 0], span: 10,
    cam: [C(9000, [0.2, 1.2, 3.6], [0.2, 1.05, 0.5], 46)], dof: () => ({ c: 0 }) },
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
const stamp = (id, f, at, b, pos, h = 1.0, txt = 'FAIL') => { if (f < at || f > b) return null; const s = 1 + 1.5 * (1 - easeOut(win(f, at, at + 6))); return fx(id, pos, h * s, 'st' + txt + q(s, 0.05), (g) => { const w = g.canvas.width; g.save(); g.translate(w / 2, w / 2); g.rotate(-0.25); g.strokeStyle = '#d0303a'; g.lineWidth = 22; g.strokeRect(-200, -70, 400, 140); g.fillStyle = '#d0303a'; g.font = `bold ${Math.round(500 / txt.length)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 6); g.restore(); }, { soft: false }); };
// dog card: h = card size; feet sit ~0.37h below centre
const dog = (id, f, x, y, z, h = 1.0, o = {}) => { const ph = o.walk ? f * 0.35 : 0, wag = f * 0.9; return fx(id, [x, y + 0.37 * h, z], h, 'dg' + q(ph % 6.283, 0.3) + q(Math.sin(wag), 0.25) + (o.burrs ? 'b' : '') + (o.expr || '') + (o.face || 1), (g) => drawDog(g, { phase: ph, wag, burrs: o.burrs, expr: o.expr, face: o.face }), { soft: false, unlit: false }); };

export const worldAt = (f) => ({});

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  switch (S.id) {
    case 'hook':
      A.push(dog('dg', f, 0.2, 0, 0.5, 1.0, { burrs: true }));
      add(mark('q', '?', f, 20, 62, [0.45, 1.2, 0.6], 0.3, '#ffe066'));
      break;
    case 'blame':
      A.push(dog('dg', f, 0.3, 0, 0.5, 1.0, { walk: true }));
      add(mark('bl', 'THIS GOOD BOY', f, 70, 141, [0.4, 1.35, 0.6], 0.7, '#ffe066'));
      break;
    case 'swiss': {
      const x = -3 + 4.5 * win(f, 142, 339);
      add(ch('gg', OUT.george, f, [x, 0, 0.6], { expr: 'smile', armR: ARM.hang, armL: ARM.hip, facing: 1, phase: f * 0.15, mode: 'stand' }));
      A.push(dog('dg', f, x + 1.1, 0, 0.9, 0.9, { walk: true }));
      add(mark('yr', '1941', f, 148, 245, [0.3, 4.6, -1], 2.4, '#ffe066')); add(mark('sw', 'SWITZERLAND', f, 182, 300, [0.6, 3.5, -1], 3.0, '#ffffff'));
      break;
    }
    case 'home':
      add(ch('gg', OUT.george, f, [KX - 0.4, 0.11, -0.2], { expr: f > 376 ? 'shock' : 'neutral', armR: f > 376 ? ARM.up : ARM.hang, armL: ARM.hip, facing: 1, propR: undefined }));
      A.push(dog('dg', f, KX + 0.7, 0.11, 0.2, 0.9, { burrs: f > 370, expr: 'happy' }));
      add(mark('br', 'BURRS!', f, 378, 466, [KX + 0.1, 2.55, 0.1], 0.75, '#ffe066'));
      for (const [k, x, y] of [[0, -0.6, 0.6], [1, -0.3, 0.4], [2, -0.5, 1.0]]) if (f > 370) A.push(fx('pb' + k, [KX + x, y + 0.11, 0.0], 0.14, 'burr', (g) => { const p = new Pen(g), w = g.canvas.width; p.dot(w / 2, w / 2, w * 0.25, '#8a5a2a'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.stroke([[w / 2 + Math.cos(a) * w * 0.25, w / 2 + Math.sin(a) * w * 0.25], [w / 2 + Math.cos(a) * w * 0.42, w / 2 + Math.sin(a) * w * 0.42]], w * 0.06, '#5a3a1a'); } }, { soft: false }));
      break;
    case 'pants':
      if (f < 503) {
        add(ch('gg', OUT.george, f, [KX - 0.4, 0.11, -0.2], { expr: 'pained', armR: ARM.hang, armL: ARM.hang }));
        for (const [k, x, y] of [[0, -0.55, 0.5], [1, -0.25, 0.35], [2, -0.45, 0.85], [3, -0.3, 0.7]]) A.push(fx('pb' + k, [KX + x, y + 0.11, 0.05], 0.14, 'burr', (g) => { const p = new Pen(g), w = g.canvas.width; p.dot(w / 2, w / 2, w * 0.25, '#8a5a2a'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.stroke([[w / 2 + Math.cos(a) * w * 0.25, w / 2 + Math.sin(a) * w * 0.25], [w / 2 + Math.cos(a) * w * 0.42, w / 2 + Math.sin(a) * w * 0.42]], w * 0.06, '#5a3a1a'); } }, { soft: false }));
        add(mark('pt', 'ON HIS PANTS', f, 470, 502, [KX - 0.4, 0.4, 0.3], 0.55, '#ffe066'));
      } else {
        A.push(dog('dg', f, KX + 0.7, 0.11, 0.2, 0.9, { burrs: true }));
        add(mark('ad', 'ALL OVER THE DOG', f, 506, 553, [KX + 0.85, 1.12, 0.4], 0.6, '#ffe066'));
      }
      break;
    case 'pick':
      add(ch('gg', OUT.george, f, [KX - 0.4, 0.11, -0.2], { expr: 'stern', armR: f % 16 < 8 ? ARM.scrub : ARM.reach, armL: ARM.hip, facing: 1 }));
      A.push(dog('dg', f, KX + 0.7, 0.11, 0.2, 0.9, { burrs: true, expr: 'sad' }));
      break;
    case 'scope':
      add(ch('gg', OUT.georgeLab, f, [WX - 0.6, 0.11, -1.0], { expr: f > 640 ? 'grin' : 'smile', armR: ARM.reach, armL: ARM.hip, facing: -1 }));
      add(mark('ms', 'MICROSCOPE!', f, 625, 692, [WX - 0.6, 2.55, -0.9], 0.8, '#ffe066'));
      break;
    case 'micro': {
      A.push(fx('mc', [WX, 2.0, 0.3], 1.4, 'mc' + q(f / 30, 0.1), (g) => drawMicro(g, f / 15), { soft: false, order: 7 }));
      add(mark('hk', 'HOOKS', f, 722, 895, [WX, 1.3, 0.5], 0.5, '#ffe066')); add(mark('lp', 'LOOPS', f, 804, 895, [WX, 2.7, 0.5], 0.5, '#9fd4ff'));
      break;
    }
    case 'idea':
      add(ch('gg', OUT.georgeLab, f, [WX + 0.1, 0.11, -0.6], { expr: f > 946 ? 'grin' : 'smile', armR: f > 946 ? ARM.cheer : ARM.chin, armL: ARM.hip }));
      add(mark('cp', 'COPY IT?', f, 948, 990, [WX + 0.1, 2.4, -0.4], 0.6, '#ffffff'));
      break;
    case 'fails':
      add(stamp('f1', f, 1008, 1059, [WX + 0.55, 1.35, -1.5], 0.5)); add(stamp('f2', f, 1028, 1059, [WX + 0.95, 1.2, -1.45], 0.5));
      add(puff('fp', f, 1010, [WX + 0.7, 1.15, -1.6], 0.4)); add(mark('yr', 'YEARS...', f, 995, 1059, [WX + 0.7, 1.6, -1.5], 0.5, '#ffffff'));
      break;
    case 'patent':
      add(mark('55', '1955', f, 1064, 1175, [WX + 2.6, 3.15, -2.6], 0.75, '#ffe066')); add(burst('pb', f, 1112, [WX + 2.6, 3.15, -2.6], 0.7, '#ffe066', 16));
      break;
    case 'name':
      add(ch('gg', OUT.georgeLab, f, [WX + 0.1, 0.11, -0.6], { expr: 'grin', armR: f > 1240 ? ARM.point : ARM.hip, armL: f > 1300 ? ARM.point : ARM.hip }));
      add(mark('fr', '2 FRENCH WORDS', f, 1180, 1240, [WX + 0.1, 2.75, -0.4], 1.0, '#ffffff'));
      add(mark('v1', 'VELOURS', f, 1246, 1367, [WX - 0.35, 2.75, -0.4], 0.55, '#ffe066')); add(mark('v2', '= VELVET', f, 1269, 1367, [WX - 0.35, 2.45, -0.4], 0.5, '#ffffff'));
      add(mark('c1', 'CROCHET', f, 1303, 1367, [WX + 0.55, 2.75, -0.4], 0.55, '#9fd4ff')); add(mark('c2', '= HOOK', f, 1332, 1367, [WX + 0.55, 2.45, -0.4], 0.5, '#ffffff'));
      break;
    case 'thatswhy':
      add(ch('gg', OUT.george, f, [-0.25, 0, 0.3], { expr: 'grin', armR: ARM.point, armL: ARM.hip, facing: 1 }));
      A.push(dog('dg', f, 0.5, 0, 0.6, 0.85, { burrs: f > 1420 }));
      add(mark('vc', 'VEL + CRO', f, 1372, TOTAL, [0.3, 2.55, 0.5], 0.95, '#ffe066')); add(burst('vb', f, 1372, [0.3, 2.55, 0.4], 1.2, '#ffe066', 18));
      break;
    case 'thumb':
      add(ch('gg', OUT.george, 9000, [-0.25, 0, 0.3], { expr: 'shock', armR: ARM.up, armL: ARM.shrug, still: true, noBlink: true }));
      A.push(dog('dg', 9000, 0.3, 0, 1.15, 1.0, { burrs: true }));
      break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
