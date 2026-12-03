const lira = (f, pos, o = {}) => ch('lira', OUT.lira, f, pos, { h: 1.55, ...o });
const ama = (f, pos, o = {}) => ch('ama', OUT.ama, f, pos, { h: 2.15, ...o });
const P2 = (id, f, pos, o = {}) => ch(id, OUT[id], f, pos, { h: 2.05, ...o });
const lamp = (f, pos, h, flame) => fx('lamp', pos, h, 'lp' + q(flame, 0.05) + q((f * 0.05) % 1, 0.1), (g) => drawLamp(g, flame, f * 0.05), { order: 7 });
const flameC = (id, f, pos, h = 0.3) => fx(id, pos, h, 'fl' + q((f * 0.05) % 1, 0.1), (g) => drawSmallFlame(g, f * 0.05), { order: 7 });
const swarm = (id, f, pos, h, n = 120, seed = 1, op = 1) => fx(id, pos, h, 'sw' + n + seed + q((f * 0.02) % 6.3, 0.05), (g) => drawFireflies(g, f * 0.02, n, seed), { order: 6, res: [1024, 1024], opacity: op });
const fly1 = (id, f, pos, h = 0.18) => fx(id, pos, h, 'ff' + q((f * 0.02) % 1, 0.1), (g) => drawFirefly(g, f * 0.02), { order: 8, res: [256, 256] });
const rain = (f, pos, h, op = 0.7) => fx('rain', pos, h, 'rn' + (f % 6), (g) => drawRain(g, (f % 6) / 6, 90), { order: 9, opacity: op });
const heart = (id, f, a, pos, h = 0.3, n = 50) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.06 * Math.sin(t * 9), pos[1] + 0.6 * t, pos[2]], h * back(Math.min(1, t * 5)), 'ht', (g) => drawHeart(g), { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };
const HOLD = [26, 20, 40, 34];
// Lira's flame through the story: full until she starts sharing, then shrinks with each person, a spark at the end
const liraFlame = (f) => f < 1100 ? 1 : f < 1132 ? 0.8 : f < 1160 ? 0.55 : f < 1200 ? 0.32 : 0.12;

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  switch (Sh.id) {
    case 'hook': { // a dark forest full of fireflies
      add(swarm('s1', f, [FX, 2.4, CZ - 3], 9, 160, 1)); add(swarm('s2', f, [FX - 2, 3.4, CZ - 8], 12, 120, 2)); add(swarm('s3', f, [FX + 1, 1.4, CZ + 1], 5, 50, 3));
      break; }
    case 'tanong': { // closer… one firefly
      add(swarm('s1', f, [FX, 2.4, CZ - 3], 9, 160, 1)); add(swarm('s3', f, [FX + 1, 1.4, CZ + 1], 5, 50, 3, 1 - win(f, 200, 259)));
      add(fly1('one', f, [FX + 0.1 + 0.05 * Math.sin(f * 0.1), 2.1 + 0.05 * Math.sin(f * 0.13), CZ - 0.9], 0.18 + 0.25 * ss(win(f, 182, 259))));
      break; }
    case 'nayon': { // the village by the forest
      add(lira(f, [LX, 0, LZ], { expr: 'smile', armL: ARM.hang, armR: ARM.wave }));
      add(ama(f, [LX - 1.0, 0, LZ - 0.4], { expr: 'smile', facing: 1, armL: ARM.hang, armR: ARM.hang }));
      break; }
    case 'lira': { // Lira — poor, but smiling
      add(lira(f, [LX, 0, LZ], { expr: f < 521 ? 'grin' : 'smile', armL: ARM.hang, armR: f < 521 ? ARM.wave : ARM.hang }));
      add(burst('lb', f, 456, [LX, 1.4, LZ + 0.1], 0.6, '#fff3b0', 12));
      break; }
    case 'lampara': { // her one small lamp
      add(lira(f, [LX, 0, LZ], { expr: 'smile_closed', armL: HOLD, armR: HOLD }));
      add(lamp(f, [LX + 0.12, 0.92, LZ + 0.15], 0.42, 1));
      break; }
    case 'bagyo': { // the storm
      for (const [at, x] of [[652, -6], [680, 4], [702, -1]]) add(bolt('b' + at, f, at, [x, 9, -24], 14, 7));
      add(rain(f, [0, 3.4, 4], 8.0));
      break; }
    case 'ligaw': { // the woodcutters and Lira's father, lost in the dark forest
      add(P2('wood1', f, [FX - 1.0, 0, CZ - 0.6], { expr: 'nervous', facing: 1, armL: ARM.shield, armR: ARM.hang }));
      add(P2('wood2', f, [FX + 1.1, 0, CZ - 1.0], { expr: 'shock', facing: -1, armL: ARM.hang, armR: ARM.reach }));
      add(ama(f, [FX + 0.05, 0, CZ + 0.2], { expr: 'pained', armL: ARM.up, armR: ARM.hang }));
      add(bolt('b', f, 760, [FX + 2, 6, CZ - 10], 9, 7)); add(rain(f, [FX, 1.6, CZ + 2.4], 4.2));
      add(pillFx(f));
      break; }
    case 'takot': { // the neighbours won't go; "Delikado! Ang liit ng ilaw mo!"
      add(P2('kap1', f, [VX - 0.2, 0, VZ], { expr: f < 882 ? 'nervous' : 'stern', facing: -1, armL: ARM.hang, armR: f >= 882 ? ARM.point : ARM.shield }));
      add(P2('kap2', f, [VX + 0.8, 0, VZ - 0.3], { expr: 'nervous', facing: -1, armL: ARM.shield, armR: ARM.hang }));
      add(lira(f, [VX - 1.9, 0, VZ + 0.4], { expr: f < 911 ? 'neutral' : 'pained', facing: 1, armL: HOLD, armR: HOLD }));
      add(lamp(f, [VX - 1.78, 0.92, VZ + 0.55], 0.42, 1));
      add(rain(f, [VX - 1, 1.6, VZ + 2.6], 4.2, 0.55));
      break; }
    case 'lumabas': { // but Lira went out
      const t = ss(win(f, 1028, 1077));
      add(lira(f, [lerp(LX, LX + 0.6, t), 0, lerp(LZ, LZ - 2.6, t)], { expr: 'stern', facing: 0, mode: 'stroll', phase: (f * 0.05) % 1, armL: HOLD, armR: HOLD }));
      add(lamp(f, [lerp(LX, LX + 0.6, t) + 0.12, 0.92, lerp(LZ, LZ - 2.6, t) + 0.15], 0.42, 1));
      add(rain(f, [LX, 1.6, LZ + 2.0], 4.0, 0.6)); add(bolt('b', f, 1040, [LX - 4, 7, LZ - 18], 10, 7));
      break; }
    case 'hati': { // she shares the flame with each one; hers shrinks to a spark
      const fl = liraFlame(f);
      add(lira(f, [FX + 0.25, 0, CZ + 0.3], { expr: f < 1200 ? 'smile' : 'pained', armL: HOLD, armR: HOLD }));
      add(lamp(f, [FX + 0.37, 0.92, CZ + 0.45], 0.42, fl));
      const ppl = [[1100, 'wood1', -1.0], [1130, 'wood2', 1.3], [1160, 'ama', -0.55]];
      for (const [a, id, x] of ppl) { if (f < a - 40) continue; const pos = [FX + x, 0, CZ - 0.4];
        add(id === 'ama' ? ama(f, pos, { expr: f < a ? 'pained' : 'relief', facing: x < 0 ? 1 : -1, armL: ARM.hang, armR: ARM.reach }) : P2(id, f, pos, { expr: f < a ? 'nervous' : 'relief', facing: x < 0 ? 1 : -1, armL: ARM.hang, armR: ARM.reach }));
        if (f >= a) { const t = ss(win(f, a, a + 14)); add(flameC('fc' + id, f, [lerp(FX + 0.37, FX + x + (x < 0 ? 0.35 : -0.35), t), 1.05 + 0.25 * Math.sin(Math.PI * t), CZ - 0.2], 0.3)); } }
      add(rain(f, [FX, 1.6, CZ + 2.2], 4.0, 0.45));
      break; }
    case 'uwi': { // everyone home, holding little flames — her father too
      add(P2('kap1', f, [VX + 0.6, 0, VZ - 0.2], { expr: 'relief', facing: -1, armL: ARM.reach, armR: ARM.hang }));
      add(P2('wood1', f, [VX - 0.4, 0, VZ + 0.3], { expr: 'relief', facing: 1, armL: ARM.hang, armR: ARM.reach }));
      add(ama(f, [VX - 1.6, 0, VZ + 0.5], { expr: 'smile', facing: 1, armL: ARM.hang, armR: ARM.reach }));
      add(flameC('f1', f, [VX - 0.05, 1.05, VZ + 0.4], 0.3)); add(flameC('f2', f, [VX - 1.25, 1.1, VZ + 0.6], 0.3));
      break; }
    case 'wala': { // but Lira was never found — her lamp lies on the path, dark
      if (f < 1435) add(ama(f, [-0.4, 0, -3.6], { expr: f < 1415 ? 'neutral' : 'pained', facing: -1, armL: ARM.hang, armR: ARM.reach, headTilt: -4 }));
      else add(lamp(f, [FX, 0.22, CZ], 0.45, 0));
      break; }
    case 'gabi': { // the next night: thousands of lights float out of the forest toward the village
      const r = ss(win(f, 1571, 1700));
      add(ama(f, [-0.6, 0, -2.8], { expr: f < 1571 ? 'pained' : 'shock', facing: 1, armL: ARM.hang, armR: f >= 1600 ? ARM.raise : ARM.hang }));
      add(P2('kap1', f, [0.7, 0, -3.2], { expr: f < 1571 ? 'neutral' : 'shock', facing: -1, armL: ARM.hang, armR: ARM.hang }));
      add(swarm('g1', f, [0, 2 + 2.5 * r, -12 + 6 * r], 6 + 6 * r, 160, 4, Math.min(1, r * 3))); add(swarm('g2', f, [-3, 3 + 2 * r, -16 + 6 * r], 8 + 4 * r, 120, 5, Math.min(1, r * 3)));
      break; }
    case 'sagot': { // the answer: every flame she gave became a firefly — the swarm takes Lira's shape
      const sh = ss(win(f, 1764, 1830));
      add(swarm('a1', f, [0, 2.4, -8], 7, 160, 6));
      add(fx('lg', [0, 2.3, -7.8], 3.6, 'lg', (g) => glow(g, '220,255,150', 0.6), { order: 3, opacity: sh }));
      if (sh > 0.02) add(lira(f, [0, 1.3, -7.6], { expr: 'smile_closed', armL: ARM.open, armR: ARM.open, opacity: 0.75 * sh, still: true }));
      add(burst('ab', f, 1840, [0, 2.3, -7.5], 2.6, '#f4ffb0', 18));
      break; }
    case 'aral': { // a firefly lands on her father's palm
      const land = ss(win(f, 1910, 1960));
      add(ama(f, [0, 0, -4], { expr: f < 1990 ? 'relief' : 'smile_closed', armL: ARM.hang, armR: [30, 10, 44, -10, 1] }));
      add(fly1('palm', f, [lerp(0.9, 0.42, land), lerp(2.3, 1.45, land), -3.7], 0.22));
      add(swarm('a2', f, [0, 2.6, -7], 7, 70, 7, 0.8));
      break; }
    case 'outro': { // the village at night, full of fireflies
      add(swarm('o1', f, [0, 2.6, -6], 10, 160, 8)); add(swarm('o2', f, [-4, 3.6, -10], 12, 120, 9));
      add(ama(f, [-0.6, 0, -2.4], { expr: 'smile', facing: 1, armL: ARM.hang, armR: ARM.raise })); add(P2('kap1', f, [0.6, 0, -2.6], { expr: 'smile', facing: -1, armL: ARM.hang, armR: ARM.hang }));
      break; }
    case 'thumb': { // Lira with a tiny flame in the dark forest, fireflies all around
      add(swarm('t1', 9000, [FX, 2.0, CZ - 2], 6, 140, 1)); add(lira(9000, [FX, 0, CZ], { expr: 'smile', armL: HOLD, armR: HOLD, noBlink: true }));
      add(lamp(9000, [FX + 0.12, 0.92, CZ + 0.15], 0.48, 0.35));
      break; }
  }
  return out;
};
const pillFx = () => null;
const bolt = (id, f, at, pos, h = 6, n = 6) => (f >= at && f < at + n ? fx(id, pos, h, 'bolt', drawBolt, { order: 2, opacity: 1 - (f - at) / n }) : null);
// world animation: trees sway in the storm
export const tick = (H, f) => { const S = shotAt(f), st = S.light === 'tempest' ? 1 : 0; H.sway.forEach((t, i) => { t.rotation.z = st * 0.06 * Math.sin(f * 0.25 + i); t.rotation.x = st * 0.04 * Math.sin(f * 0.31 + i * 1.7); }); };
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  if (f < 18) iris = lerp(0.0, 1.25, easeOut(f / 18));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[257, 263, 0.6], [652, 655, 0.4], [680, 683, 0.4], [702, 705, 0.4], [760, 763, 0.3], [1040, 1043, 0.3], [1838, 1846, 0.5]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
