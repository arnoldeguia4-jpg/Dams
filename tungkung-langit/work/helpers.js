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

