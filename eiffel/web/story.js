// "Why Is the Eiffel Tower Still Standing?": shots, cameras, actors, fx, transitions, cinematic look.
import { camFromKeys, ss, easeOut, easeIn, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawBulb, drawWeather, drawWaves, drawWind } from './cast.js';

export const TOTAL = 1573;
export const FLASHES = [];
export const STING = 1381;
export const TRANSITIONS = [[81, 'zoom'], [168, 'zoom'], [317, 'dive'], [380, 'whip'], [454, 'whip'], [557, 'whip'], [646, 'punch'], [685, 'whip'], [802, 'punch'],
  [860, 'dive'], [955, 'whip'], [979, 'whip'], [1005, 'whip'], [1060, 'zoom'], [1092, 'dive'], [1196, 'whip'], [1240, 'punch'], [1293, 'whip'], [1381, 'iris'], [1545, 'punch']];
const FX = 150, OX = -150, TX = 300, RX = 450;
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const SUN = { bloom: 0.6, rays: 0.8, sunUV: [0.82, 0.93], dust: 0.3, warm: 0.5 };
const DAY = { bloom: 0.5, rays: 0.6, sunUV: [0.85, 0.95], dust: 0.2, warm: 0.3 };
const IN = { bloom: 0.6, dust: 0.8, warm: 0.35 };
const DUSK = { bloom: 0.7, rays: 0.5, sunUV: [0.2, 0.9], dust: 0.3, warm: 0.2 };
const noDof = () => ({ c: 0 });

export const SHOTS = [
  { id: 'hook', a: 0, b: 80, light: 'golden', at: [0, 10, 0], span: 40, fx: SUN,
    cam: [C(0, [-14, 1.2, 42], [0, 18, 0], 55, { roll: -3 }), C(80, [-6, 1.0, 39], [0, 19, 0], 55, { roll: 1 })], dof: noDof },
  { id: 'torn', a: 81, b: 167, light: 'golden', at: [6, 10, 0], span: 40, fx: SUN,
    cam: [C(81, [10, 3, 42], [6, 15, 0], 55), C(167, [12, 2, 37], [7, 15, 0], 55, { roll: -3 })], dof: noDof },
  { id: 'fair', a: 168, b: 316, light: 'day', at: [FX, 10, 0], span: 40, fx: DAY,
    cam: [C(168, [FX, 2.2, 38], [FX, 13, 0], 55), C(316, [FX + 4, 1.6, 33], [FX, 16, 0], 55)], dof: noDof },
  { id: 'tall', a: 317, b: 379, light: 'day', at: [FX + 2, 2, 9], span: 14, fx: DAY,
    cam: [C(317, [FX + 2.5, 1.2, 19.0], [FX + 2.55, 2.2, 11.6], 40), C(379, [FX + 2.5, 2.0, 18.6], [FX + 2.55, 2.7, 11.6], 40)], dof: noDof },
  { id: 'hated', a: 380, b: 453, light: 'golden', at: [0, 1, 14], span: 16, fx: SUN,
    cam: [C(380, [0.3, 1.6, 22.5], [0, 2.6, 12], 45), C(453, [0.1, 1.5, 21.0], [0, 2.4, 12], 45, { roll: 2 })], dof: noDof },
  { id: 'artists', a: 454, b: 556, light: 'golden', at: [0, 1, 14], span: 16, fx: SUN,
    cam: [C(454, [-2, 0.8, 21], [0, 2.6, 13], 42, { roll: -2 }), C(556, [1.2, 0.8, 20.5], [0, 2.6, 13], 42, { roll: 2 })], dof: noDof },
  { id: 'deal', a: 557, b: 684, light: 'lab', at: [OX, 1, -1], span: 12, fx: IN,
    cam: [C(557, [OX - 0.4, 1.9, 5.8], [OX - 0.3, 2.2, -2], 42), C(684, [OX - 0.3, 2.1, 4.9], [OX - 0.2, 2.3, -2], 42)], dof: noDof },
  { id: 'eiffel', a: 685, b: 801, light: 'day', at: [FX, 1, 12], span: 16, fx: DAY,
    cam: [C(685, [FX + 0.6, 1.0, 18.5], [FX, 3.0, 10], 42), C(801, [FX + 0.3, 1.1, 17.4], [FX, 3.0, 10], 42, { roll: -2 })], dof: noDof },
  { id: 'job', a: 802, b: 859, light: 'day', at: [FX, 1, 12], span: 16, fx: DAY,
    cam: [C(802, [FX + 0.3, 1.6, 17.6], [FX, 2.4, 12], 40), C(859, [FX + 0.2, 1.7, 17.0], [FX, 2.4, 12], 40)], dof: noDof },
  { id: 'sci', a: 860, b: 954, light: 'day', at: [TX, 1, -1], span: 14, fx: DAY,
    cam: [C(860, [TX + 0.3, 1.8, 8.2], [TX, 1.8, -1], 45), C(954, [TX + 0.5, 1.9, 7.2], [TX, 1.9, -1], 45)], dof: noDof },
  { id: 'weather', a: 955, b: 978, light: 'day', at: [TX - 2, 1, -1], span: 10, fx: DAY,
    cam: [C(955, [TX - 2.2, 2.0, 3.0], [TX - 2.2, 2.2, -1.6], 40), C(978, [TX - 2.1, 2.1, 2.6], [TX - 2.2, 2.3, -1.6], 40)], dof: noDof },
  { id: 'wind', a: 979, b: 1004, light: 'day', at: [TX + 2, 1, -1], span: 10, fx: DAY,
    cam: [C(979, [TX + 2.4, 1.9, 3.0], [TX + 2.4, 2.0, -1.6], 40), C(1004, [TX + 2.5, 2.0, 2.6], [TX + 2.4, 2.1, -1.6], 40)], dof: noDof },
  { id: 'radio', a: 1005, b: 1059, light: 'day', at: [TX, 1, -1], span: 12, fx: DAY,
    cam: [C(1005, [TX, 1.2, 6.5], [TX, 4.0, -2.4], 45), C(1059, [TX + 0.3, 1.0, 5.8], [TX, 4.4, -2.4], 45, { roll: 3 })], dof: noDof },
  { id: 'soon', a: 1060, b: 1091, light: 'golden', at: [0, 30, 0], span: 30, fx: SUN,
    cam: [C(1060, [16, 30, 28], [0, 34, 0], 50), C(1091, [11, 32, 24], [0, 35, 0], 50)], dof: noDof },
  { id: 'army', a: 1092, b: 1195, light: 'lab', at: [RX, 1, -1], span: 12, fx: IN,
    cam: [C(1092, [RX + 0.2, 1.8, 6.0], [RX + 0.1, 1.8, -2], 42), C(1195, [RX + 0.3, 1.9, 5.0], [RX + 0.2, 1.9, -2], 42)], dof: noDof },
  { id: 'ww1', a: 1196, b: 1292, light: 'night', at: [RX, 1, -1], span: 12, fx: IN,
    cam: [C(1196, [RX - 0.2, 1.7, 5.2], [RX + 0.1, 1.9, -2], 42, { roll: -3 }), C(1292, [RX + 0.1, 1.7, 4.4], [RX + 0.2, 1.9, -2], 42, { roll: 3 })], dof: noDof },
  { id: 'nobody', a: 1293, b: 1380, light: 'lab', at: [OX, 1, -1], span: 12, fx: IN,
    cam: [C(1293, [OX - 0.4, 2.0, 5.4], [OX - 0.3, 2.3, -2], 42), C(1380, [OX - 0.3, 2.1, 4.7], [OX - 0.2, 2.35, -2], 42)], dof: noDof },
  { id: 'ending', a: 1381, b: 1472, light: 'stage', at: [0, 10, 0], span: 40, fx: DUSK,
    cam: [C(1381, [-24, 1.8, 36], [0, 18, 0], 55, { roll: -2 }), C(1472, [14, 1.8, 39], [0, 18, 0], 55, { roll: 2 })], dof: noDof },
  { id: 'final', a: 1473, b: TOTAL - 1, light: 'stage', at: [0, 10, 0], span: 40, fx: DUSK,
    cam: [C(1473, [14, 1.8, 39], [0, 18, 0], 55, { roll: 2 }), C(TOTAL, [19, 10, 46], [0, 21, 0], 55, { roll: 3 })], dof: noDof },
  { id: 'thumb', a: 9000, b: 9000, light: 'golden', at: [0, 10, 6], span: 40, fx: SUN,
    cam: [C(9000, [4, 1.2, 44], [1, 19.5, 0], 56)], dof: noDof },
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
const stamp = (id, f, at, b, pos, h = 1.0, txt = 'INTERCEPTED') => { if (f < at || f > b) return null; const s = 1 + 1.5 * (1 - easeOut(win(f, at, at + 6))); return fx(id, pos, h * s, 'st' + txt + q(s, 0.05), (g) => { const w = g.canvas.width; g.save(); g.translate(w / 2, w / 2); g.rotate(-0.25); g.strokeStyle = '#d0303a'; g.lineWidth = 22; g.strokeRect(-230, -70, 460, 140); g.fillStyle = '#d0303a'; g.font = `bold ${Math.round(640 / txt.length)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 6); g.restore(); }, { soft: false }); };
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); return [lerp(c.pos[0], c.look[0], t) + dx, lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)]; };
const waves = (id, f, pos, h, col) => fx(id, pos, h, 'w' + Math.floor(f / 2), (g) => drawWaves(g, f / 30, col));

export const worldAt = (f) => {
  const S = shotAt(f);
  const parts = S.id === 'fair' ? Math.min(5, Math.max(1, 1 + Math.floor((f - 205) / 20))) : 5;
  const gauge = S.id === 'tall' ? Math.round(300 * ss(win(f, 322, 368))) : 300;
  const permit = S.id === 'deal' ? (f < 646 ? 0 : 1) : S.id === 'nobody' ? (f < 1318 ? 1 : 2) : 0;
  const rings = ['soon', 'ending', 'final', 'thumb'].includes(S.id);
  return { crane: S.id === 'torn', ball: 0.45 * Math.sin(f * 0.09), parts, gauge, permit, vane: f * 0.25, cups: f * 0.5, rings, ringT: f / 30, lamp: Math.floor(f / 6) % 2 === 0 };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  switch (S.id) {
    case 'hook':
      add(mark('q', '?', f, 20, 80, onLine(S, f, 0.55, 6, 4), 4.0, '#ffe066'));
      break;
    case 'torn':
      add(mark('yr', '1909', f, 92, 167, onLine(S, f, 0.5, 5.5), 6.0, '#ffe066'));
      add(mark('td', 'TORN DOWN?!', f, 110, 167, onLine(S, f, 0.5, 2.6), 6.4, '#ffffff'));
      break;
    case 'fair': {
      add(mark('y9', '1889', f, 172, 316, onLine(S, f, 0.45, 6.6), 6.0, '#ffe066'));
      add(mark('wf', "WORLD'S FAIR", f, 215, 316, onLine(S, f, 0.45, 4.0), 7.2, '#ffffff'));
      const crowd = [OUT.artist2, OUT.sci2, OUT.mayor, OUT.artist1, OUT.eiffel];
      crowd.forEach((w, i) => add(ch('c' + i, w, f, [FX - 5 + i * 2.5, 0, 14 + (i % 2) * 1.2], { expr: 'smile', armR: i % 2 ? ARM.wave : ARM.point, armL: ARM.hip, facing: i < 2 ? 1 : -1, look: -0.5 })));
      add(burst('fb', f, 205 + 20 * Math.max(0, Math.floor((f - 205) / 20)), [FX, 4 + 7 * Math.max(0, Math.floor((f - 205) / 20)), 6], 5.0, '#fff3b0', 12));
      break;
    }
    case 'tall':
      add(ch('e', OUT.eiffel, f, [FX + 1.3, 0, 12.7], { expr: 'grin', armR: ARM.up, armL: ARM.hip, facing: 1 }));
      break;
    case 'hated':
      [OUT.mayor, OUT.artist3, OUT.sci1, OUT.artist2, OUT.artist1].forEach((w, i) => add(ch('h' + i, w, f, [-2.6 + i * 1.3, 0, 13.2 + (i % 2) * 0.7], { expr: i % 2 ? 'stern' : 'pained', armR: i % 2 ? ARM.shake : ARM.hip, armL: ARM.hip, facing: 0, dy: 0.05 * Math.abs(Math.sin(f * 0.3 + i)) })));
      add(mark('bo', 'BOO!', f, 392, 453, onLine(S, f, 0.6, 1.6), 1.6, '#ff7060'));
      break;
    case 'artists':
      [[OUT.artist1, 'ugly'], [OUT.artist2, 'useless'], [OUT.artist3, 'monster']].forEach(([w, p], i) => add(ch('a' + i, w, f, [-1.5 + i * 1.5, 0, 13.4 + (i % 2) * 0.4], { expr: 'stern', armR: ARM.sign, propR: p, armL: ARM.hip, facing: 0, dy: 0.06 * Math.abs(Math.sin(f * 0.25 + i * 2)) })));
      add(mark('us', 'USELESS!', f, 478, 520, onLine(S, f, 0.62, 1.15), 1.7, '#ffe066'));
      add(mark('mn', 'MONSTROUS!', f, 522, 556, onLine(S, f, 0.62, 1.15), 1.8, '#ff7060'));
      break;
    case 'deal':
      add(ch('my', OUT.mayor, f, [OX - 1.35, 0.11, -1.0], { expr: f > 646 ? 'grin' : 'stern', armR: ARM.point, armL: ARM.hip, facing: 1 }));
      add(burst('sb', f, 646, [OX + 0.2, 1.95, -2.7], 1.6, '#ff7060'));
      break;
    case 'eiffel':
      add(ch('e', OUT.eiffel, f, [FX, 0, 11.6], { expr: f > 720 ? 'stern' : 'pained', armR: f > 720 ? ARM.shake : ARM.chin, armL: ARM.hip, facing: 0 }));
      add(mark('nm', 'NOT MY TOWER!', f, 725, 801, onLine(S, f, 0.62, 1.55), 2.0, '#ffe066'));
      break;
    case 'job':
      add(ch('e', OUT.eiffel, f, [FX, 0, 12], { expr: 'grin', armR: ARM.up, armL: ARM.hip, facing: 0 }));
      add(fx('bulb', [FX + 0.05, 2.75, 12.05], 0.8 * back(win(f, 803, 811)), 'bulb' + q(back(win(f, 803, 811)), 0.1), (g) => drawBulb(g)));
      add(burst('jb', f, 803, [FX + 0.05, 2.75, 12.0], 1.2, '#ffe066'));
      add(mark('jo', 'GIVE IT A JOB!', f, 815, 859, onLine(S, f, 0.7, -0.3), 1.6, '#ffe066'));
      break;
    case 'sci':
      add(ch('s1', OUT.sci1, f, [TX - 1.1, 0, -0.6], { expr: 'grin', armR: ARM.holdHi, propR: 'flask', armL: ARM.hip, facing: 1 }));
      add(ch('s2', OUT.sci2, f, [TX + 1.1, 0, -0.4], { expr: 'smile', armR: ARM.holdHi, propR: 'magnifier', armL: ARM.hip, facing: -1 }));
      add(mark('ex', 'EXPERIMENTS', f, 880, 954, onLine(S, f, 0.5, 1.4), 1.6, '#ffffff'));
      break;
    case 'weather':
      add(fx('wx', [TX - 2.2, 3.0, -1.4], 1.0, 'wx' + Math.floor(f / 3), (g) => drawWeather(g, f / 15)));
      add(mark('we', 'WEATHER', f, 956, 978, onLine(S, f, 0.55, -0.55), 0.8, '#ffe066'));
      break;
    case 'wind':
      add(fx('wd', [TX + 2.0, 2.3, -1.2], 1.4, 'wd' + Math.floor(f / 2), (g) => drawWind(g, f / 20)));
      add(mark('wn', 'WIND', f, 980, 1004, onLine(S, f, 0.55, -0.6), 0.75, '#ffe066'));
      break;
    case 'radio':
      add(waves('rw', f, [TX, 5.8, -2.3], 3.0));
      add(mark('ra', 'RADIO!', f, 1012, 1059, onLine(S, f, 0.55, -0.6), 1.5, '#ffe066'));
      add(burst('rb', f, 1012, [TX, 5.8, -2.2], 2.4, '#ffe066'));
      break;
    case 'soon':
      add(waves('sw', f, [0, 37, 2], 14));
      break;
    case 'army':
      add(ch('ro', OUT.radioman, f, [RX - 0.2, 0.11, -1.0], { expr: 'stern', armR: Math.floor(f / 5) % 2 ? ARM.scrub : ARM.hold, propR: 'key', armL: ARM.hip, facing: 1 }));
      add(ch('po', OUT.poilu, f, [RX + 1.6, 0.11, -0.6], { expr: 'neutral', armR: ARM.hip, armL: ARM.hip, facing: -1 }));
      add(waves('aw', f, [RX + 0.7, 2.3, -1.7], 1.4));
      add(mark('ar', 'ARMY RADIO', f, 1100, 1195, onLine(S, f, 0.6, 1.25), 1.7, '#ffffff'));
      break;
    case 'ww1': {
      const got = f > 1236;
      add(ch('ro', OUT.radioman, f, [RX - 0.2, 0.11, -1.0], { expr: got ? 'shock' : 'stern', armR: got ? ARM.holdHi : ARM.scrub, propR: got ? 'msg' : 'key', armL: got ? ARM.up : ARM.hip, facing: 1 }));
      add(ch('po', OUT.poilu, f, [RX + 1.5, 0.11, -0.6], { expr: got ? 'shock' : 'stern', armR: got ? ARM.point : ARM.hip, armL: ARM.hip, facing: -1 }));
      add(waves('aw', f, [RX + 0.7, 2.3, -1.7], 1.4, '#ff7060'));
      add(mark('w1', 'WORLD WAR I', f, 1200, 1236, onLine(S, f, 0.6, 1.25), 1.7, '#ffffff'));
      add(stamp('ic', f, 1238, 1292, onLine(S, f, 0.6, 1.2), 1.15));
      break;
    }
    case 'nobody':
      add(ch('my', OUT.mayor, f, [OX - 1.35, 0.11, -1.0], { expr: f > 1318 ? 'grin' : 'neutral', armR: f > 1318 ? ARM.cheer : ARM.chin, armL: f > 1318 ? ARM.cheer : ARM.hip, facing: 1 }));
      add(burst('kb', f, 1318, [OX + 0.2, 2.2, -2.7], 2.0, '#5fd16a'));
      break;
    case 'ending':
      add(mark('ss', 'STILL STANDING', f, 1420, 1472, onLine(S, f, 0.5, 7.0), 8.0, '#ffe066'));
      break;
    case 'final':
      add(mark('ta', "WORLD'S TALLEST", f, 1500, TOTAL, onLine(S, f, 0.5, 7.6), 8.2, '#ffffff'));
      add(mark('an', 'ANTENNA', f, 1532, TOTAL, onLine(S, f, 0.5, 4.4), 7.0, '#ffe066'));
      add(burst('ab', f, 1545, onLine(S, f, 0.52, 4.4), 9, '#ffe066', 18));
      break;
    case 'thumb':
      add(ch('e', OUT.eiffel, 9000, [3.1, 0, 37], { expr: 'shock', armR: ARM.point, armL: ARM.up, flipX: true, still: true, noBlink: true }));
      break;
  }
  return A;
};

export const lookAt = (f) => ({ flash: 0 });
