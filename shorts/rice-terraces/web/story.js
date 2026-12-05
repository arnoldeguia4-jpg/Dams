// "Rice Terraces: 2,000 Taon Nga Ba?" shots, cameras, actors, fx, transitions. Frames from work/phrases.json (30 fps).
import { camFromKeys, ss, easeOut, back, win, clamp, lerp, idle, blinkAt, q } from './engine.js';
import { OUT, ARM, drawChar, drawText, Pen, fxBurst, fxPuff, drawNotebook, drawNo, drawX, drawSpecimen, drawMeter, drawScale, drawQ } from './castx.js';
import { TR, CN, CL, DG, LW, MU } from './world.js';

export const TOTAL = 3352;
export const FLASHES = [[1504, 7]];
export const TRANSITIONS = [[146, 'punch'], [330, 'whip'], [472, 'punch'], [521, 'zoom'], [684, 'whip'], [688, 'punch'], [865, 'dive'], [907, 'punch'], [970, 'whip'],
  [1098, 'punch'], [1147, 'zoom'], [1386, 'whip'], [1685, 'whip'], [1783, 'dive'], [1943, 'zoom'], [2064, 'punch'], [2121, 'whip'], [2223, 'iris'], [2418, 'whip'],
  [2607, 'dive'], [2825, 'zoom'], [3026, 'whip'], [3184, 'zoom'], [3294, 'punch']];
const C = (f, pos, look, fov = 40, o = {}) => ({ f, pos, look, fov, ...o });
const SUN = { bloom: 0.6, rays: 0.7, sunUV: [0.82, 0.92], dust: 0.2, warm: 0.35 };
const OLD = { bloom: 0.45, warm: 0.85, sat: 0.72, dust: 0.3 };
const GOLD = { bloom: 0.7, rays: 0.6, sunUV: [0.7, 0.9], dust: 0.3, warm: 0.5 };
const IN = { bloom: 0.5, dust: 0.7, warm: 0.3 };
const dofOn = (c, pt) => () => ({ c, pt });
const SH = (id, a, b, light, at, fx, cam, o = {}) => ({ id, a, b, light, at, span: o.span || 14, fx, cam, kicks: o.kicks, dof: o.dof || (() => ({ c: 0 })) });

// family on the growing terraces climbs with the growth
export const growAt = (f) => 9 * ss(win(f, 2618, 2800));
const famPos = (f, dphi) => { const kf = Math.max(0, growAt(f) - 1), r = 5 + kf * 2 + 1.0, ph = Math.PI / 2 + dphi; return [CN + r * Math.cos(ph), kf * 1.0, -r * Math.sin(ph)]; };
const MAN = [-0.7, 0, 10], TOP = [0, 14.3, -35.4];
const R1 = [0.4, 0, 16.6], R2 = [1.5, 0, 16.9];

export const SHOTS = [
  SH('hook', 0, 192, 'day', [0, 1, 10], SUN, [C(0, [-0.45, 1.58, 13.4], [-0.7, 1.68, 10], 38), C(42, [-0.38, 1.58, 13.15], [-0.68, 1.66, 10], 38), C(108, [0.2, 1.4, 17.4], [0.2, 1.15, 9.8], 40), C(150, [0.95, 1.05, 13.9], [0.9, 0.95, 9.7], 36, { roll: 2, ease: easeOut }), C(192, [0.95, 1.06, 13.7], [0.9, 0.96, 9.7], 36, { roll: 1 })],
    { kicks: [[146, 0.03]], dof: (f) => (f < 90 ? { c: 8, pt: [-0.7, 1.7, 10] } : { c: 5, pt: [0.9, 0.9, 9.7] }) }),
  SH('reveal', 193, 329, 'day', [0, 4, -4], SUN, [C(193, [0.95, 1.06, 13.7], [0.9, 0.96, 9.7], 36, { roll: 1 }), C(245, [0.7, 2.6, 17.5], [0.3, 4, 0], 44), C(329, [0, 9.5, 27.5], [0, 8, -18], 50)], { span: 34 }),
  SH('hands', 330, 520, 'golden', [CN, 4, -14], GOLD, [C(330, [CN + 0.3, 5.7, -8.5], [CN, 5.0, -13.8], 40), C(520, [CN - 0.25, 5.5, -9.3], [CN, 5.0, -13.8], 40)], { kicks: [[472, 0.03]], dof: dofOn(5, [CN, 5, -13.7]) }),
  SH('arrive', 521, 683, 'day', [0, 1, 16], OLD, [C(521, [5.5, 2.2, 26.5], [0.5, 1.7, 16], 45), C(590, [3.2, 2.1, 25.5], [-1.4, 1.6, 16.6], 45), C(683, [3.2, 1.9, 23.4], [0.9, 1.7, 16.6], 43)], { span: 16 }),
  SH('awe', 684, 723, 'day', [1, 1, 16], OLD, [C(684, [0.95, 1.9, 11.8], [0.95, 1.65, 16.8], 40), C(723, [0.95, 1.85, 12.3], [0.95, 1.65, 16.8], 40)], { dof: dofOn(5, [0.95, 1.7, 16.8]) }),
  SH('calc', 724, 864, 'day', [1, 1, 16], OLD, [C(724, [0.4, 1.8, 12.2], [0.95, 1.7, 16.8], 40), C(864, [1.6, 1.62, 11.9], [0.95, 1.75, 16.8], 40)], { dof: dofOn(5, [0.95, 1.7, 16.8]) }),
  SH('write', 865, 969, 'day', [1, 1, 16], OLD, [C(865, [0.95, 1.95, 20.4], [0.95, 1.5, 16.8], 40), C(969, [0.95, 1.85, 19.8], [0.95, 1.5, 16.8], 40)], { dof: dofOn(10, [0.95, 1.6, 18.4]) }),
  SH('guess', 970, 1146, 'day', [1, 1, 17], OLD, [C(970, [2.0, 1.9, 23.4], [0.95, 0.9, 17.4], 42, { roll: -5 }), C(1000, [1.9, 1.85, 23.2], [0.95, 0.85, 17.5], 42), C(1146, [1.2, 1.7, 22.6], [0.95, 0.8, 17.5], 42)], { span: 12 }),
  SH('class', 1147, 1385, 'lab', [CL, 1, 0], IN, [C(1147, [CL - 0.95, 1.25, 4.5], [CL - 1.2, 1.2, 2.0], 36), C(1205, [CL - 0.9, 1.3, 4.7], [CL - 1.15, 1.25, 2.0], 36), C(1250, [CL + 0.1, 1.9, 8.6], [CL + 0.1, 1.8, -1.0], 42), C(1385, [CL + 0.25, 1.95, 8.0], [CL + 0.3, 1.85, -1.0], 42)],
    { dof: (f) => (f < 1225 ? { c: 7, pt: [CL - 1.2, 1.2, 2.0] } : { c: 0 }) }),
  SH('century', 1386, 1503, 'lab', [CL, 1, 0], IN, [C(1386, [CL - 1.75, 1.85, 2.4], [CL - 1.9, 1.75, -2.86], 38), C(1503, [CL - 1.6, 1.75, 3.6], [CL - 1.9, 1.7, -2.86], 38)]),
  SH('return', 1504, 1684, 'day', [DG, 1, -1], SUN, [C(1504, [DG + 4, 2.6, 9], [DG + 1.4, 1.2, -1], 45), C(1600, [DG + 3, 2.3, 7.6], [DG + 1.6, 1.2, -1.5], 45), C(1684, [DG + 0.8, 2.0, 6.5], [DG + 0.4, 1.2, -1.5], 44)], { span: 16 }),
  SH('dig', 1685, 1782, 'day', [DG, -1, 0], SUN, [C(1685, [DG + 0.4, 2.9, 2.5], [DG - 0.4, -0.7, -0.4], 40), C(1782, [DG + 0.2, 2.7, 2.2], [DG - 0.45, -0.75, -0.45], 38)], { dof: dofOn(4, [DG - 0.5, -0.4, -0.2]) }),
  SH('carbon', 1783, 1942, 'day', [DG, -1, 0], SUN, [C(1783, [DG - 0.3, -0.35, 0.9], [DG - 0.3, -0.6, -1.1], 38), C(1942, [DG - 0.15, -0.4, 0.7], [DG - 0.25, -0.62, -1.1], 38)], { dof: dofOn(10, [DG - 0.3, -0.5, 0.2]) }),
  SH('result', 1943, 2120, 'day', [0, 1, 10], SUN, [C(1943, [0.9, 1.2, 15.8], [0.9, 0.95, 9.7], 36), C(2058, [0.92, 1.06, 14.0], [0.9, 0.95, 9.7], 36), C(2074, [0.95, 1.0, 13.7], [0.9, 0.95, 9.7], 35, { roll: 4, ease: easeOut }), C(2120, [0.96, 1.0, 13.6], [0.9, 0.95, 9.7], 35, { roll: 3 })],
    { kicks: [[2064, 0.06]], dof: dofOn(5, [0.9, 0.9, 9.7]) }),
  SH('why', 2121, 2222, 'day', [DG, 1, -1], SUN, [C(2121, [DG + 0.5, 1.65, 1.6], [DG, 1.62, -1.7], 38), C(2222, [DG - 0.35, 1.6, 1.45], [DG, 1.62, -1.7], 38)], { dof: dofOn(8, [DG, 1.7, -1.7]) }),
  SH('conquest', 2223, 2417, 'golden', [LW, 1, -8], GOLD, [C(2223, [LW - 4, 5.5, 14], [LW - 16, 1.5, -30], 46), C(2310, [LW - 6, 4.5, 12], [LW - 14, 1.2, -22], 46), C(2350, [LW + 1.6, 1.8, 13], [LW + 3.1, 1.6, 6.5], 42), C(2417, [LW + 2.3, 1.75, 12.2], [LW + 3.1, 1.65, 6.5], 40)],
    { span: 30, dof: (f) => (f > 2345 ? { c: 5, pt: [LW + 3.1, 1.6, 6.6] } : { c: 0 }) }),
  SH('leave', 2418, 2606, 'golden', [LW + 6, 1, 3], GOLD, [C(2418, [LW + 4.6, 1.7, 10.2], [LW + 3.6, 1.6, 3.5], 40), C(2482, [LW + 5.0, 1.7, 10.2], [LW + 4.0, 1.6, 3.5], 40), C(2606, [LW + 12.0, 2.2, 10.2], [LW + 10.6, 1.8, 3], 44)], { span: 20 }),
  SH('carve', 2607, 2824, 'golden', [CN, 4, -10], GOLD, [C(2607, [CN + 1.6, 1.6, 17.5], [CN - 0.8, 2.2, 0], 46), C(2655, [CN + 1.5, 1.8, 17.0], [CN - 0.6, 2.4, 0], 46), C(2700, [CN + 1.2, 3.6, -2.5], [CN, 3.4, -11.6], 44), C(2740, [CN + 1.0, 7.2, -9.8], [CN, 6.6, -17.2], 42), C(2824, [CN + 0.6, 13.5, 6], [CN, 7, -18], 50)],
    { span: 26 }),
  SH('debate', 2825, 3025, 'museum', [MU, 1, 0], IN, [C(2825, [MU, 2.2, 7.6], [MU, 1.9, -0.5], 42), C(3025, [MU, 2.05, 6.6], [MU, 1.85, -0.5], 42)]),
  SH('reframe', 3026, 3183, 'golden', [0, 6, -14], GOLD, [C(3026, [-16, 17, 30], [0, 6, -14], 48), C(3183, [10, 15, 27], [0, 7, -16], 48)], { span: 40 }),
  SH('final', 3184, TOTAL - 1, 'golden', [0, 14, -34], { bloom: 0.45, rays: 0.55, sunUV: [0.5, 0.8], dust: 0.3, warm: 0.5 }, [C(3184, [0, 8, -14], [0, 12, -30], 46), C(3262, [0.4, 12.7, -28.6], [0, 15.6, -35.4], 42), C(TOTAL, [0.3, 13.0, -30.0], [0, 15.9, -35.4], 38)],
    { span: 16, kicks: [[3294, 0.05]], dof: (f) => (f > 3250 ? { c: 5, pt: [0, 15.6, -35.4] } : { c: 0 }) }),
  SH('thumb', 9000, 9000, 'day', [0, 1, 10], SUN, [C(9000, [0.15, 1.45, 14.6], [0.1, 1.25, 9.8], 40)], { dof: dofOn(4, [0.1, 1.2, 9.8]) }),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];

const ch = (id, who, f, pos, o = {}) => {
  const seed = who.seed || 1, I = idle(f, seed), bl = o.noBlink ? 0 : blinkAt(f, seed);
  const s = { who, expr: o.expr || 'neutral', mode: o.mode || 'stand', phase: o.phase || 0, blink: bl, armL: o.armL, armR: o.armR, propL: o.propL, propR: o.propR,
    tilt: q((o.tilt || 0) + I.tilt, 0.25), headTilt: q(o.headTilt || 0, 0.5), facing: o.facing || 0, look: o.look || 0, wave: o.wave, flipX: o.flipX };
  const key = JSON.stringify([who.seed, s.expr, s.mode, q(s.phase, 0.05), s.blink, s.armL, s.armR, s.propL, s.propR, s.tilt, s.headTilt, s.facing, s.look, s.flipX]);
  return { id, kind: 'char', pos: [pos[0] + (o.still ? 0 : I.dx), pos[1] + (o.dy || 0) + (o.bob ? 0 : I.bob * 0), pos[2]], h: o.h ?? 2.25, key, draw: (g) => drawChar(g, s), blobW: o.blobW };
};
const fx = (id, pos, h, key, draw, o = {}) => ({ id, kind: 'fx', pos, h, key, draw, yaw: o.yaw ?? 'full', soft: o.soft ?? true, res: o.res || [512, 512], unlit: o.unlit ?? true, order: o.order ?? 5, opacity: o.opacity });
const burst = (id, f, at, pos, h = 0.6, col = '#fff3b0', n = 14) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'b' + q(t, 0.04), (g) => { g.save(); g.scale(g.canvas.width / 500, g.canvas.width / 500); fxBurst(new Pen(g), t, col); g.restore(); }); };
const puff = (id, f, at, pos, h = 0.5, n = 16) => { const t = (f - at) / n; if (t < 0 || t > 1) return null; return fx(id, pos, h, 'p' + q(t, 0.05), (g) => { g.save(); g.scale(g.canvas.width / 300, g.canvas.width / 300); fxPuff(new Pen(g), t); g.restore(); }); };
const mark = (id, txt, f, a, b, pos, h = 0.45, col = '#ffffff') => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); return fx(id, pos, h * Math.max(0.05, s), 'm' + txt + q(s, 0.1), (g) => drawText(g, txt, { col, font: `bold ${Math.min(300, Math.round(720 / Math.max(1, txt.length)))}px Georgia, serif` })); };
const onLine = (S, f, t, dy = 0, dx = 0) => { const c = camFromKeys(S.cam, f); const p = [lerp(c.pos[0], c.look[0], t), lerp(c.pos[1], c.look[1], t) + dy, lerp(c.pos[2], c.look[2], t)];
  if (dx) { const fx_ = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], L = Math.hypot(fx_, fz) || 1; p[0] += -fz / L * dx; p[2] += fx_ / L * dx; } return p; };
const view = (S, f, t) => { const c = camFromKeys(S.cam, f), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * t, vh = 2 * d * Math.tan(c.fov * Math.PI / 360); return { vh, vw: vh * 0.5625 }; };
const title = (S, f, id, txt, a, b, col = '#ffe066', dy = 0.36, t = 0.5) => { const { vh, vw } = view(S, f, t); return mark(id, txt, f, a, b, onLine(S, f, t, vh * dy), Math.min(vw * 0.78, vw * 0.2 * Math.max(3, txt.length) / 3), col); };
const icon = (S, f, id, a, b, t, dx, dy, sz, key, draw) => { if (f < a || f > b) return null; const s = back(win(f, a, a + 8)); const { vh, vw } = view(S, f, t); return fx(id, onLine(S, f, t, vh * dy, vw * dx), vw * sz * Math.max(0.05, s), key + q(s, 0.1), draw); };
const qmark = (S, f, id, a, b, t, dx, dy, sz = 0.18, col = '#ffe066') => { if (f < a || f > b) return null; const bob = 0.03 * Math.sin((f - a) * 0.25); return icon(S, f, id, a, b, t, dx, dy + bob, sz, 'q' + col, (g) => drawQ(g, col)); };
const stride = (x, L = 1.3) => (x / L) % 1;
const alt = (f, p, a, b) => (Math.floor(f / p) % 2 ? a : b);

export const worldAt = (f) => {
  const id = shotAt(f).id;
  let marker = 0; if (f >= 144 && f < 2064) marker = 1; if (f >= 2064 && f < 9000) marker = 2; if (f === 9000) marker = 1;
  const chunk = id === 'result' ? (f >= 2062 ? clamp((f - 2062) / 18) : 0) : -1;
  const board = id === 'class' ? clamp((f - 1250) / 44) : id === 'century' ? 1 : 0;
  const star = id === 'class' ? back(win(f, 1329, 1341)) : id === 'century' ? 1 : 0;
  const poster = id === 'class' ? back(win(f, 1231, 1243)) : id === 'century' ? 1 : 0;
  const year = id === 'century' ? 1912 + Math.round(100 * ss(win(f, 1395, 1492))) : 1912;
  return { marker, chunk, board: q(board, 0.04), star: q(star, 0.05), poster, year, grow: id === 'hands' ? 4.55 : id === 'carve' ? growAt(f) : 9, ship: Math.sin(f * 0.05) };
};

export const actorsAt = (f) => {
  const S = shotAt(f), A = [], add = (x) => x && A.push(x);
  switch (S.id) {
    case 'hook': {
      const pt = f >= 42;
      add(ch('m', OUT.manong, f, MAN, { expr: f < 146 ? 'curious' : 'sly', armR: pt ? ARM.point : ARM.hip, armL: f < 42 ? ARM.chin : ARM.hip, facing: pt ? 1 : 0, headTilt: f < 42 ? 4 : 0 }));
      add(burst('hk', f, 146, [0.9, 1.1, 9.95], 1.3, '#ffffff', 10));
      add(qmark(S, f, 'q1', 150, 192, 0.5, 0.24, 0.28, 0.2));
      break; }
    case 'reveal':
      add(ch('m', OUT.manong, f, MAN, { expr: f < 260 ? 'proud' : 'smile', armR: ARM.up, armL: ARM.hip, facing: 0 }));
      break;
    case 'hands': {
      const b = [CN - 0.55, 4.0, -13.7], b2 = [CN + 0.75, 4.0, -13.5];
      add(ch('a1', OUT.anc1, f, b, { expr: f >= 468 ? 'determined' : 'pained', armR: f >= 468 ? ARM.lift : alt(f, 14, ARM.lift, ARM.reach), armL: f >= 468 ? ARM.lift : ARM.hip, propR: 'stone', facing: 1 }));
      add(ch('a2', OUT.anc2, f, b2, { expr: 'determined', armR: alt(f + 5, 12, ARM.reach, ARM.hold), propR: 'stone', armL: ARM.reach, facing: -1 }));
      add(icon(S, f, 'ng', 404, 520, 0.5, -0.22, 0.3, 0.32, 'gear', (g) => drawNo(g, 'gear')));
      add(icon(S, f, 'nb', 441, 520, 0.5, 0.22, 0.3, 0.32, 'bag', (g) => drawNo(g, 'bag')));
      for (const at of [360, 400, 440, 480]) add(puff('hp' + at, f, at, [CN + 0.1, 4.3, -14.6], 0.7, 12));
      add(burst('kb', f, 472, [CN - 0.2, 5.6, -13.5], 1.4, '#fff3b0', 12));
      break; }
    case 'arrive': {
      const k = ss(win(f, 540, 650));
      for (const [id, who, P0, sd] of [['r1', OUT.res1, R1, 0], ['r2', OUT.res2, R2, 0.3]]) { const x = lerp(-6 + P0[0] - 1.5, P0[0], k); const walking = k > 0.001 && k < 0.999;
        add(ch(id, who, f, [x, 0, P0[2]], { expr: f > 612 ? 'smile' : 'neutral', mode: walking ? 'stroll' : 'stand', phase: stride(x + sd), facing: walking ? 1 : 0, armR: id === 'r2' ? ARM.hold : ARM.hang, propR: id === 'r2' ? 'notebook' : undefined, armL: ARM.hang })); }
      add(title(S, f, 't19', '1900s', 527, 640, '#ffe066', 0.36));
      break; }
    case 'awe':
      add(ch('r1', OUT.res1, f, R1, { expr: 'shock', armR: ARM.up, armL: ARM.up, noBlink: true }));
      add(ch('r2', OUT.res2, f, R2, { expr: 'shock', armR: ARM.hold, propR: 'notebook', armL: ARM.shrug, noBlink: true }));
      add(burst('aw', f, 686, [0.95, 2.4, 16.6], 2.2, '#fff3b0', 14));
      break;
    case 'calc': {
      add(ch('r1', OUT.res1, f, R1, { expr: f < 750 ? 'shock' : 'laugh', armR: alt(f, 10, ARM.up, ARM.point), armL: ARM.cheer, facing: 0 }));
      add(ch('r2', OUT.res2, f, R2, { expr: f < 800 ? 'curious' : 'grin', armR: ARM.hold, propR: 'notebook', armL: alt(f, 9, ARM.chin, ARM.temple), facing: 0 }));
      const n = f < 742 ? '' : f < 768 ? '100' : f < 795 ? '500' : f < 822 ? '1,000' : '1,000+?!';
      if (n) add(title(S, f, 'cn' + n, n, f < 768 ? 742 : f < 795 ? 768 : f < 822 ? 795 : 822, 864, n.length > 5 ? '#ff7a50' : '#ffe066', 0.34));
      break; }
    case 'write': {
      add(ch('r1', OUT.res1, f, R1, { expr: 'grin', armR: ARM.hip, armL: ARM.hip }));
      add(ch('r2', OUT.res2, f, R2, { expr: 'smile', armR: alt(f, 5, ARM.reach, ARM.holdHi), propR: 'pen', armL: ARM.hold }));
      const { vw } = view(S, f, 0.62), s = back(win(f, 866, 876)), n = clamp((f - 903) / 40);
      add(fx('nb', onLine(S, f, 0.62, -0.02), vw * 0.76 * Math.max(0.05, s), 'nb' + q(n, 0.025) + q(s, 0.1), (g) => drawNotebook(g, n), { soft: false, res: [768, 768], order: 6 }));
      break; }
    case 'guess': {
      const sh = f >= 1098;
      add(ch('r1', OUT.res1, f, R1, { expr: f < 1000 ? 'nervous' : sh ? 'sly' : 'neutral', armR: sh ? ARM.shrug : ARM.cheer, armL: sh ? ARM.shrug : ARM.hip, noBlink: f < 1000 }));
      add(ch('r2', OUT.res2, f, R2, { expr: f < 1000 ? 'puzzled' : sh ? 'whistle' : 'neutral', armR: ARM.hold, propR: 'notebook', armL: sh ? ARM.shrug : ARM.hip }));
      for (const [id, at, p] of [['xt', 1035, [0.5, 0.4, 18.4]], ['xs', 1074, [1.6, 0.4, 18.6]]]) if (f >= at) { const s = back(win(f, at, at + 8)); add(fx(id, p, 0.6 * Math.max(0.05, s), 'x' + q(s, 0.1), drawX, { order: 6 })); }
      add(title(S, f, 'hl', 'HULA!', 1100, 1146, '#ff7a50', 0.36));
      break; }
    case 'class': {
      const kids = [[OUT.kid1, -1.5, 0.55], [OUT.kid2, 0.5, 0.55], [OUT.kid3, -1.2, 2.05], [OUT.kid4, 0.8, 2.05]];
      kids.forEach(([who, x, z], i) => { const isBook = i === 2; add(ch('k' + i, who, f, [CL + x, 0.1, z], { expr: f > 1329 ? 'grin' : isBook && f > 1215 ? 'smile' : 'neutral', armR: isBook && f >= 1213 ? ARM.holdHi : ARM.hold, propR: isBook && f >= 1213 ? 'book' : undefined, armL: ARM.hold, headTilt: f > 1270 ? alt(f + i * 3, 9, 4, -2) : 0 })); });
      add(ch('t', OUT.teacher, f, [CL + 1.75, 0.1, -1.9], { expr: f > 1329 ? 'proud' : 'smile', armR: f > 1250 && f < 1300 ? alt(f, 5, ARM.sign, ARM.point) : ARM.point, propR: f > 1250 && f < 1300 ? 'chalk' : undefined, armL: ARM.hip, facing: -1 }));
      add(burst('bk', f, 1214, [CL - 1.15, 1.5, 2.3], 0.9, '#fff3b0', 10));
      add(burst('st', f, 1329, [CL + 1.28, 1.7, -2.6], 1.0, '#ffd23a', 12));
      break; }
    case 'century': {
      const kids = [[OUT.kid1, -1.5, 0.55], [OUT.kid2, 0.5, 0.55]];
      kids.forEach(([who, x, z], i) => add(ch('k' + i, who, f, [CL + x, 0.1, z], { expr: f > 1468 && i === 0 ? 'whistle' : 'smile_closed', armR: ARM.hold, armL: ARM.hold, headTilt: alt(f + i * 7, 22, 6, 0), noBlink: true })));
      break; }
    case 'return': {
      const k = ss(win(f, 1512, 1650));
      for (const [id, who, x0, z, sd] of [['ar', OUT.arch, -0.9, -1.75, 0], ['i1', OUT.ifg1, 0.5, -1.85, 0.4], ['i2', OUT.ifg2, 1.8, -1.55, 0.7]]) { const x = lerp(x0 + 4.5, x0, k); const w = k > 0.001 && k < 0.999;
        add(ch(id, who, f, [DG + x, 0, z], { expr: id !== 'ar' && f > 1640 ? 'proud' : 'smile', mode: w ? 'stroll' : 'stand', phase: stride(x + sd), facing: w ? -1 : 0, armR: id === 'ar' ? ARM.hold : id === 'i1' ? ARM.hold : ARM.hang, propR: id === 'ar' ? 'brushS' : id === 'i1' ? 'trowel' : undefined, armL: ARM.hang })); }
      add(title(S, f, 't12', '2012', 1510, 1590, '#ffe066', 0.36));
      add(burst('ib', f, 1641, [DG + 1.2, 2.6, -1.7], 1.6, '#fff3b0', 12));
      break; }
    case 'dig':
      add(ch('ar', OUT.arch, f, [DG - 0.5, -1.4, -0.25], { expr: 'determined', armR: alt(f, 6, ARM.scrub, ARM.reach), propR: 'brushS', armL: ARM.hip, facing: 0 }));
      add(ch('i1', OUT.ifg1, f, [DG + 1.15, 0, -1.65], { expr: 'curious', armR: alt(f + 3, 8, ARM.reach, ARM.hold), propR: 'trowel', armL: ARM.hip, facing: -1 }));
      for (const at of [1695, 1715, 1735, 1755]) add(puff('dp' + at, f, at, [DG - 0.3, -0.9, -0.6], 0.55, 14));
      break;
    case 'carbon': {
      const { vw } = view(S, f, 0.5);
      if (f < 1835) { const s = back(win(f, 1785, 1795)), a = 0.5 + 0.45 * Math.sin((f - 1785) * 0.35) * Math.exp(-(f - 1785) / 80);
        add(fx('mt', onLine(S, f, 0.5), vw * 0.85 * Math.max(0.05, s), 'mt' + q(a, 0.02) + q(s, 0.1), (g) => drawMeter(g, a, '....'), { soft: false, res: [768, 768], order: 6 })); }
      else { const s = back(win(f, 1835, 1845)), t1 = back(win(f, 1870, 1878)), t2 = back(win(f, 1895, 1903));
        add(fx('sp', onLine(S, f, 0.5), vw * 0.92 * Math.max(0.05, s) * (1 + 0.035 * Math.sin(f * 0.18) * ss(win(f, 1900, 1915))), 'sp' + q(s * (1 + 0.035 * Math.sin(f * 0.18) * ss(win(f, 1900, 1915))), 0.004) + q(t1, 0.1) + q(t2, 0.1) + q(f / 4, 1), (g) => drawSpecimen(g, t1, t2, f / 10), { soft: false, res: [768, 768], order: 6 })); }
      break; }
    case 'result':
      add(burst('rb', f, 2064, [0.9, 1.0, 9.95], 1.8, '#ffe27a', 14));
      break;
    case 'why':
      add(ch('ar', OUT.arch, f, [DG, 0, -1.7], { expr: 'puzzled', armR: ARM.temple, armL: ARM.hip, headTilt: alt(f, 24, 5, -3) }));
      add(qmark(S, f, 'w1', 2124, 2222, 0.5, -0.2, 0.3)); add(qmark(S, f, 'w2', 2158, 2222, 0.5, 0.22, 0.26, 0.15));
      break;
    case 'conquest': {
      for (let i = 0; i < 4; i++) { const x = LW - 30 + i * 1.6 + 20 * ss(win(f, 2262, 2400)); add(ch('s' + i, i % 2 ? OUT.sp2 : OUT.sp1, f, [x, 0, -22.6 - (i % 2) * 0.6], { expr: 'stern', mode: 'march', phase: stride(x * 0.8 + i * 0.25), armR: ARM.hold, armL: ARM.hang, facing: 1 })); }
      const det = f >= 2342;
      add(ch('fa', OUT.anc1, f, [LW + 2.4, 0, 6.6], { expr: det ? 'determined' : 'nervous', armR: det ? ARM.hip : ARM.hang, armL: det ? ARM.hip : ARM.hang }));
      add(ch('mo', OUT.mother, f, [LW + 3.25, 0, 6.3], { expr: det ? 'determined' : 'sad', armR: ARM.hold, armL: ARM.hang }));
      add(ch('ki', OUT.child, f, [LW + 3.95, 0, 6.8], { expr: det ? 'determined' : 'nervous', armR: ARM.hang, armL: ARM.hold }));
      break; }
    case 'leave': {
      const k = ss(win(f, 2485, 2606)), walk = k > 0.001 && k < 0.999;
      [['fa', OUT.anc1, 3.0, 4.6], ['mo', OUT.mother, 3.9, 4.3], ['ki', OUT.child, 4.6, 4.8]].forEach(([id, who, x0, z], i) => { const x = LW + x0 + 7 * k;
        add(ch(id, who, f, [x, 0, z], { expr: f < 2485 ? 'sad' : f > 2545 ? 'determined' : 'sad', mode: walk ? 'stroll' : 'stand', phase: stride(x + i * 0.3), facing: walk ? 1 : f < 2480 ? -1 : 0, look: f < 2480 ? -1 : 0,
          armR: id === 'fa' && f > 2540 ? ARM.holdHi : ARM.hang, propR: id === 'fa' && f > 2540 ? 'basket' : undefined, armL: id === 'ki' ? ARM.hold : ARM.hang })); });
      add(burst('bs', f, 2548, [LW + 3.0 + 7 * ss(win(2548, 2485, 2606)), 1.6, 4.8], 0.9, '#fff3b0', 10));
      break; }
    case 'carve': {
      if (f < 2730) for (const [i, who] of [[0, OUT.sp1], [1, OUT.sp2]]) add(ch('s' + i, who, f, [CN - 0.5 + i * 1.1, 0, 11.4 + i * 0.4], { expr: f > 2690 ? 'shock' : 'stern', armR: f > 2690 ? ARM.up : ARM.hold, armL: ARM.hang, noBlink: f > 2690 }));
      const lift = f > 2726;
      add(ch('fa', OUT.anc1, f, famPos(f, 0.07), { expr: f > 2765 ? 'proud' : 'determined', armR: lift && f < 2765 ? alt(f, 10, ARM.lift, ARM.reach) : f >= 2765 ? ARM.fist : ARM.reach, propR: f < 2765 ? 'stone' : undefined, armL: f >= 2765 ? ARM.hip : ARM.reach }));
      add(ch('mo', OUT.mother, f, famPos(f, 0.0), { expr: f > 2765 ? 'proud' : 'determined', armR: f >= 2765 ? ARM.hip : alt(f + 4, 12, ARM.reach, ARM.hold), propR: f < 2765 ? 'stone' : undefined, armL: ARM.hang }));
      add(ch('ki', OUT.child, f, famPos(f, -0.06), { expr: f > 2765 ? 'grin' : 'determined', armR: f > 2765 ? ARM.cheer : ARM.hold, propR: f < 2765 ? 'basket' : undefined, armL: ARM.hang }));
      for (const at of [2640, 2670, 2700, 2730, 2760]) add(puff('cp' + at, f, at, (([x, y, z]) => [x, y + 0.4, z - 0.6])(famPos(at, 0)), 0.9, 14));
      add(burst('cb', f, 2767, (([x, y, z]) => [x, y + 2.4, z])(famPos(2767, 0)), 2.4, '#fff3b0', 14));
      break; }
    case 'debate': {
      const arg = f >= 2962;
      add(ch('ar', OUT.arch, f, [MU - 0.85, 0.1, 0.3], { expr: arg ? 'stern' : 'neutral', armR: ARM.holdHi, propR: 'p400', armL: arg ? alt(f, 12, ARM.point, ARM.hip) : ARM.hip, facing: 1 }));
      add(ch('cu', OUT.curator, f, [MU + 0.85, 0.1, 0.3], { expr: f < 2871 ? 'stern' : arg ? 'stern' : 'smile', armR: ARM.holdHi, propR: 'pOld', armL: arg ? alt(f + 6, 12, ARM.point, ARM.hip) : ARM.hip, facing: -1, headTilt: f < 2865 ? alt(f, 6, 6, -6) : 0 }));
      const tilt = 0.28 * Math.sin((f - 2825) * (f >= 2962 ? 0.22 : 0.08));
      add(fx('sc', [MU, 2.6, -0.4], 1.2, 'sc' + q(tilt, 0.02), (g) => drawScale(g, tilt), { soft: false, res: [512, 512], order: 6 }));
      break; }
    case 'reframe':
      add(ch('m', OUT.manong, f, TOP, { expr: 'proud', armR: ARM.hip, armL: ARM.hip, h: 2.25 }));
      break;
    case 'final': {
      const up = f >= 3290;
      add(ch('m', OUT.manong, f, TOP, { expr: up ? 'grin' : 'proud', armR: up ? ARM.fist : ARM.hip, armL: ARM.hip, noBlink: up }));
      add(burst('fb', f, 3292, [0, 16.0, -35.7], 3.4, '#ffe27a', 18));
      break; }
    case 'thumb':
      add(ch('m', OUT.manong, 9000, [-0.75, 0, 10.2], { expr: 'shock', armR: ARM.point, armL: ARM.up, facing: 1, still: true, noBlink: true }));
      break;
  }
  return A;
};

export const lookAt = (f) => { let flash = 0; for (const [a, n] of FLASHES) if (f >= a && f < a + n) flash = Math.max(flash, 1 - (f - a) / n); return { flash }; };
