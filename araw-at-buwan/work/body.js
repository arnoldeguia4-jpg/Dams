const araw = (f, pos, o = {}) => ch('araw', OUT.apolaki, f, pos, { h: 2.15, ...o });
const buwan = (f, pos, o = {}) => ch('buwan', OUT.mayari, f, pos, { h: 2.0, ...o });
const kid = (id, f, pos, h = 0.45, mood = 'happy') => fx(id, [pos[0], pos[1] + 0.05 * Math.sin(f * 0.1 + pos[0] * 3), pos[2]], h, 'k' + mood + q((f * 0.02) % 1, 0.1), (g) => drawStarKid(g, mood, f * 0.02), { order: 6 });
const banana = (pos, h, roll) => fx('ban', pos, h, 'ban', drawBananaTree, { order: 7, res: [512, 768], roll });
const sand = (f, a, pos, h = 1.4, n = 18) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx('sand', pos, h, 'sd' + q(t, 0.05), (g) => drawSand(g, t), { order: 8 }); };
const KIDS = [[-0.9, 1.5], [-0.3, 2.0], [0.35, 1.7], [0.95, 1.35], [0.1, 0.9]];
const kids = (f, cx, z, mood = () => 'happy', sc = 1) => KIDS.map(([x, y], i) => kid('kd' + i, f, [cx + x * sc, y, z + 0.4], 0.42, mood(i)));

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  switch (Sh.id) {
    case 'hook': { add(fx('mg', [SX, 30, -102], 36, 'mg', (g) => glow(g, '170,190,255', 0.5), { order: 0 })); add(moonFx('moon', [SX, 30, -100], 18, { bright: 0.95, open: 1 })); break; }
    case 'chase': { // the sun chasing the moon across the sky
      const t = win(f, 105, 293);
      add(moonFx('moon', [SX + lerp(-6, 16, t), 26 + 2 * Math.sin(t * 3), -100], 9, { bright: 1, sad: 1 }));
      add(sunFx('sun', [SX + lerp(-22, 3, t), 25, -100], 12, f, 'angry'));
      break; }
    case 'family': { // husband and wife in the sky house, with their star children
      add(araw(f, [-0.65, 0, Z], { expr: 'grin', facing: 1, armL: ARM.hang, armR: ARM.wave }));
      add(buwan(f, [0.65, 0, Z], { expr: 'smile_closed', facing: -1, armR: ARM.hang, armL: ARM.hang }));
      add(halo('ha', 'sun', f, -0.65, Z, { a: 0.7, s: 0.9, y: 1.72 })); add(halo('hm', 'moon', f, 0.65, Z, { a: 0.7, s: 0.9, y: 1.6 }));
      if (f >= 473) add(kids(f, 0, Z, () => 'happy', 1.1)); add(burst('kb', f, 473, [0, 1.6, Z + 0.4], 1.6, '#fff3b0', 14));
      break; }
    case 'init': { // he loves them, but he is too hot: a hug burns
      const hot = ss(win(f, 645, 680)), hug = f >= 707;
      add(halo('hh', hot > 0.5 ? 'red' : 'sun', f, -0.4, Z, { a: 0.6 + 0.4 * hot, s: 1.0 + 0.3 * hot, y: 1.72 }));
      add(araw(f, [-0.4, 0, Z], { expr: hug ? (f >= 758 ? 'shock' : 'smile_closed') : 'grin', facing: 1, armL: hug ? ARM.reach : ARM.hang, armR: hug ? ARM.reach : ARM.hang }));
      add(kid('k0', f, [lerp(0.6, 0.15, ss(win(f, 707, 740))), 1.3, Z + 0.4], 0.5, f >= 758 ? 'cry' : 'happy'));
      if (f >= 758) add(puff('pp', f, 758, [0.15, 1.5, Z + 0.5], 0.7, 20));
      break; }
    case 'bilin': { // "Huwag mong hahawakan ang mga bata!"
      add(halo('hm', 'moon', f, 0.4, Z, { a: 0.8, s: 1.0, y: 1.6 }));
      add(buwan(f, [0.4, 0, Z], { expr: f < 848 ? 'stern' : 'shock', facing: -1, armR: ARM.hang, armL: A(f, [[840, ARM.hang], [850, ARM.point, back]]) }));
      break; }
    case 'alis': { // she leaves; he looks at the children
      const go = ss(win(f, 925, 985));
      if (go < 0.98) add(buwan(f, [lerp(0.7, 3.0, go), 0, Z - go], { expr: 'smile', facing: 1, mode: go > 0.02 ? 'stroll' : 'stand', phase: (f * 0.05) % 1, armR: ARM.hang, armL: ARM.wave }));
      add(araw(f, [-0.6, 0, Z], { expr: f < 990 ? 'smile' : 'nervous', facing: 1, armL: ARM.hang, armR: f < 990 ? ARM.wave : ARM.chest }));
      add(kids(f, 0.4, Z, () => 'happy', 0.7));
      break; }
    case 'yakap': { // he hugs them anyway — some are burnt
      const hug = ss(win(f, 1048, 1080));
      add(halo('hh', 'red', f, -0.3, Z, { a: 0.9, s: 1.2 + 0.2 * hug, y: 1.72 }));
      add(araw(f, [-0.3, 0, Z], { expr: f < 1099 ? 'smile_closed' : 'shock', facing: 1, armL: ARM.reach, armR: ARM.reach }));
      add(kids(f, lerp(0.6, 0.15, hug), Z, (i) => (f >= 1099 && i % 2 === 0 ? 'burnt' : f >= 1099 ? 'cry' : 'happy'), lerp(0.7, 0.45, hug)));
      add(burst('yb', f, 1099, [0.1, 1.5, Z + 0.5], 1.6, '#ffb070', 14));
      break; }
    case 'uwi': { // she comes home and sees
      add(buwan(f, [0.9, 0, Z], { expr: 'shock', facing: -1, armR: ARM.shield, armL: ARM.up }));
      add(araw(f, [-0.8, 0, Z], { expr: 'nervous', facing: 1, armL: ARM.hang, armR: ARM.chest }));
      add(kids(f, 0.05, Z, (i) => (i % 2 === 0 ? 'burnt' : 'cry'), 0.5));
      break; }
    case 'hampas': { // she strikes him with a banana tree
      const H = 1300, sw = f < H - 12 ? -0.9 * ss(win(f, 1255, H - 12)) : f < H ? lerp(-0.9, 0.9, easeIn(win(f, H - 12, H))) : 0.9 - 0.4 * ss(win(f, H, H + 30));
      add(buwan(f, [0.75, 0, Z], { expr: 'stern', facing: -1, armR: ARM.hang, armL: f < H ? ARM.up : ARM.strike }));
      add(banana([0.4 - 0.4 * Math.sin(sw), 1.7, Z + 0.3], 1.6, sw + 0.4));
      add(araw(f, [lerp(-0.6, -0.9, ss(win(f, H, H + 10))), 0, Z], { expr: f < H ? 'nervous' : 'dazed', facing: 1, armL: ARM.shield, armR: ARM.hang, headTilt: f < H ? 0 : 10 }));
      add(burst('hb', f, H, [-0.4, 1.7, Z + 0.4], 1.4, '#ffffff', 14));
      break; }
    case 'ganti': { // he scoops sand and throws it in her face
      const scoop = f >= 1413 && f < 1455, thr = f >= 1455;
      add(araw(f, [-0.7, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hang, armR: scoop ? ARM.low : thr ? ARM.strike : ARM.hang, headTilt: scoop ? 8 : 0 }));
      add(buwan(f, [0.75, 0, Z], { expr: f < 1462 ? 'stern' : 'pained', facing: -1, armR: ARM.hang, armL: f < 1462 ? ARM.hang : ARM.face, head: f >= 1470 ? sandFace : undefined, hk: f >= 1470 ? 'sand' : '' }));
      add(sand(f, 1456, [0.2, 1.65, Z + 0.4], 1.6, 20));
      break; }
    case 'takbo': { // she runs with the remaining stars; he chases
      const t = win(f, 1524, 1617);
      add(buwan(f, [lerp(0.6, 4.4, t), 0, Z], { expr: 'pained', facing: 1, mode: 'stroll', phase: (f * 0.09) % 1, armR: ARM.hang, armL: ARM.hang, head: sandFace, hk: 'sand' }));
      add(kids(f, lerp(0.9, 4.7, t), Z - 0.3, () => 'cry', 0.5));
      if (f >= 1640 - 60) add(araw(f, [lerp(-1.6, 2.4, ss(win(f, 1560, 1617))), 0, Z], { expr: 'stern', facing: 1, mode: 'stroll', phase: (f * 0.09) % 1, armL: ARM.hang, armR: ARM.reach }));
      break; }
    case 'sagot': { add(fx('mg', [SX, 30, -102], 36, 'mg', (g) => glow(g, '170,190,255', 0.5), { order: 0 })); add(moonFx('moon', [SX, 30, -100], 18, { bright: 0.95, open: 1 })); add(burst('sb', f, 1680, [SX, 30, -99], 10, '#e0d0a0', 16)); break; }
    case 'mukha': { // the sand marks on her face
      add(halo('hm', 'moon', f, 0, Z, { a: 0.7, s: 1.0, y: 1.6 }));
      add(buwan(f, [0, 0, Z], { expr: 'pained', armR: ARM.hang, armL: f < 1780 ? ARM.chest : ARM.hang, head: sandFace, hk: 'sand' }));
      break; }
    case 'habol': { // still chasing: nearly caught… and she gets away
      const t = win(f, 1868, 2075), close = f >= 1955 && f < 2009 ? ss(win(f, 1955, 1985)) : f >= 2009 ? 1 - ss(win(f, 2009, 2050)) : 0;
      add(moonFx('moon', [SX + lerp(-8, 20, t), 26, -100], 9, { bright: 1 }));
      add(sunFx('sun', [SX + lerp(-24, 4, t) + 9 * close, 25, -100], 12, f, 'angry'));
      break; }
    case 'outro': {
      add(moonFx('moon', [SX + 6, 26, -100], 9, { bright: 1 }));
      for (let i = 0; i < 14; i++) add(spark('o' + i, f, 2076 + i * 3, [SX - 8 + (i * 37) % 28, 18 + (i * 13) % 14, -98], 0.9, 400, '#fffbe0'));
      break; }
    case 'thumb': { // the sand flies at her face, banana tree in hand
      add(halo('hh', 'red', 9000, -0.6, Z, { a: 1, s: 1.0, y: 1.72 })); add(halo('hm', 'moon', 9000, 0.65, Z, { a: 0.9, s: 1.0, y: 1.6 }));
      add(araw(9000, [-0.6, 0, Z], { expr: 'stern', facing: 1, armL: ARM.hang, armR: ARM.strike, noBlink: true }));
      add(buwan(9000, [0.65, 0, Z], { expr: 'shock', facing: -1, armR: ARM.hang, armL: ARM.up, noBlink: true }));
      add(banana([0.95, 2.0, Z + 0.3], 1.4, 0.3)); add(fx('sand', [0.25, 1.65, Z + 0.4], 1.5, 'sdt', (g) => drawSand(g, 0.4), { order: 8 }));
      break; }
  }
  return out;
};
export const tick = () => {};
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  if (f < 18) iris = lerp(0.0, 1.25, easeOut(f / 18));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[290, 298, 0.5], [1097, 1103, 0.5], [1298, 1302, 0.6], [1458, 1462, 0.3], [1614, 1622, 0.5]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
