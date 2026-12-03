const lam = (f, pos, o = {}) => ch('lam', OUT.lamang, f, pos, { h: 2.15, ...o });
const ines = (f, pos, o = {}) => ch('ines', OUT.ines, f, pos, { h: 1.95, ...o });
const diver = (id, f, pos, o = {}) => ch(id, OUT.diver, f, pos, { h: 2.0, ...o });
const swim = (id, who, f, pos, h = 0.9, expr = 'stern', o = {}) => fx(id, pos, h, 'sw' + expr + q((f * 0.15) % 1, 0.1) + (o.flip ? 1 : 0), (g) => { if (o.flip) { g.translate(g.canvas.width, 0); g.scale(-1, 1); } drawLying(g, { who, expr, mode: 'stroll', phase: (f * 0.06) % 1, blink: 0, armL: ARM.up, armR: ARM.reach, tilt: 0, headTilt: 0, facing: 0, look: 0 }); }, { unlit: false, order: 5, res: [1000, 600] });
const fish = (f, pos, h, open, o = {}) => fx('fish', pos, h, 'fi' + q(open, 0.05) + q((f * 0.02) % 1, 0.1), (g) => drawBigFish(g, open, f * 0.02), { unlit: false, order: o.order ?? 4, res: [1024, 640] });
const bones = (pos, h = 0.7, o = {}) => fx('bn', pos, h, 'bones', drawBones, { unlit: false, order: 5, opacity: o.opacity });
const rooster = (f, pos, h = 0.65, crow = 0) => fx('roo', pos, h, 'ro' + q(crow, 0.25), (g) => drawRooster(g, crow), { unlit: false, order: 6 });
const dog = (f, pos, h = 0.7, bark = 0) => fx('dog', pos, h, 'dg' + q(bark, 0.25), (g) => drawDog(g, bark), { unlit: false, order: 6 });
const bundle = (pos, h, glowA = 0) => fx('bd', pos, h, 'bd' + q(glowA, 0.1), (g) => drawBundle(g, glowA), { unlit: false, order: 6 });
const rays = (f, x, z) => fx('rays', [x, 5, z - 3], 12, 'ry' + q((f * 0.01) % 1, 0.05), (g) => drawRays(g, f * 0.01), { order: 1, res: [512, 1024] });
const bubbles = (id, f, pos, h = 1.2) => fx(id, pos, h, 'bb' + q((f * 0.01) % 1, 0.02), (g) => drawBubbles(g, f * 0.01), { order: 7 });
const heart = (id, f, a, pos, h = 0.3, n = 50) => { const t = (f - a) / n; if (t < 0 || t > 1) return null; return fx(id, [pos[0] + 0.06 * Math.sin(t * 9), pos[1] + 0.6 * t, pos[2]], h * back(Math.min(1, t * 5)), 'ht', (g) => drawHeart(g), { order: 8, opacity: 1 - ss(win(t, 0.7, 1)) }); };
const crowAt = (f, a, n = 26) => (f >= a && f < a + n ? Math.sin(Math.PI * (f - a) / n) : 0);
// the gulp: fish slides in from the left, opens, swallows the swimmer at frame g
const gulp = (f, g0, add, flip = false) => {
  const t = ss(win(f, g0 - 40, g0)), open = f < g0 - 14 ? ss(win(f, g0 - 30, g0 - 14)) : f < g0 + 4 ? 1 : 1 - ss(win(f, g0 + 4, g0 + 14));
  add(fish(f, [UX + lerp(-4.2, -0.2, t), 1.5, UZ - 0.5], 3.4, open));
  if (f < g0 + 2) add(swim('lsw', OUT.lamang, f, [UX + 0.7 - 0.15 * Math.sin(f * 0.1), 1.45 + 0.08 * Math.sin(f * 0.13), UZ + 0.2], 0.95, f < g0 - 18 ? 'stern' : 'shock'));
  add(burst('gb', f, g0 + 1, [UX + 0.3, 1.5, UZ + 0.3], 1.6, '#dff6ff', 14));
};

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  switch (Sh.id) {
    case 'gulp': { add(rays(f, UX, UZ)); add(bubbles('b1', f, [UX + 0.6, 1.8, UZ + 0.4])); gulp(f, 46, add); break; }
    case 'bones': { add(rays(f, UX, UZ)); add(bones([UX, 0.32, UZ], 0.75)); add(bubbles('b1', f, [UX + 0.2, 1.0, UZ + 0.2], 0.8)); break; }
    case 'rise': { // in golden light, a figure stands up from the sand
      const up = ss(win(f, 186, 214));
      add(fx('rg', [0, 1.3, BZ - 0.6], 4.0 * (0.4 + up), 'rg', (g) => glow(g, '255,220,140', 0.9), { order: 2 }));
      if (up < 0.5) add(bones([0, 0.32, BZ + 0.2], 0.75, { opacity: 1 - up * 2 }));
      if (up > 0.02) add(lam(f, [0, -2.1 * (1 - up), BZ], { expr: 'stern', armL: ARM.hang, armR: ARM.hang, opacity: Math.min(1, up * 1.4) }));
      add(burst('rb', f, 186, [0, 1.0, BZ + 0.2], 2.4, '#fff3b0', 16));
      break; }
    case 'paano': { // the question: the bones glow, two shadows watch
      add(bones([0, 0.32, BZ], 0.75)); add(fx('qg', [0, 0.6, BZ - 0.3], 2.0, 'qg', (g) => glow(g, '255,220,140', 0.6), { order: 2 }));
      add(rooster(f, [-0.9, 0.35, BZ - 0.2], 0.6)); add(dog(f, [0.9, 0.38, BZ - 0.2], 0.66));
      break; }
    case 'title': { // the Ilocano village; Lam-ang stands by his house
      add(lam(f, [0.2, 0, -5.2], { expr: 'smile', armL: ARM.hip, armR: ARM.hip }));
      for (const [i, [x, z]] of [[-3.5, -7], [3.6, -8], [-1.8, -9]].entries()) add(diver('v' + i, f, [x, 0, z], { expr: 'smile', armL: ARM.hang, armR: i === 1 ? ARM.wave : ARM.hang, still: true }));
      break; }
    case 'baby': { // a baby who already talks; the villagers are shocked
      add(ch('baby', OUT.lamang, f, [0.2, 0, -5.0], { h: 1.05, expr: f % 20 < 10 ? 'grin' : 'laugh', armL: ARM.hang, armR: ARM.point }));
      add(diver('v0', f, [-0.8, 0, -5.4], { expr: 'shock', facing: 1, armL: ARM.up, armR: ARM.up }));
      add(diver('v1', f, [1.2, 0, -5.4], { expr: 'shock', facing: -1, armL: ARM.shield, armR: ARM.hang }));
      add(burst('bb', f, 400, [0.35, 1.0, -4.9], 0.6, '#fff3b0', 12));
      break; }
    case 'grow': { // strong and brave
      add(lam(f, [0.2, 0, -5.2], { expr: 'grin', armL: A(f, [[483, ARM.hang], [496, ARM.cheer, back]]), armR: A(f, [[483, ARM.hang], [496, ARM.cheer, back]]), jump: hop(f, 487, 0.1) }));
      add(burst('gb', f, 492, [0.2, 1.9, -5.0], 1.4, '#fff3b0', 14));
      break; }
    case 'pets': { // the white rooster and the grey dog
      add(lam(f, [0.4, 0, -5.2], { expr: 'smile', armL: ARM.hang, armR: f >= 669 ? ARM.point : ARM.hang }));
      if (f >= 624) add(rooster(f, [-0.35, 0.33 + 0.25 * back(win(f, 624, 640)), -4.8], 0.62, crowAt(f, 640, 20)));
      if (f >= 666) add(dog(f, [1.15, 0.34, -4.8], 0.66 * back(win(f, 666, 680)), crowAt(f, 690, 16)));
      add(burst('pr', f, 628, [-0.35, 0.5, -4.7], 0.6, '#fff3b0', 12)); add(burst('pd', f, 670, [1.15, 0.5, -4.7], 0.6, '#fff3b0', 12));
      break; }
    case 'ines': { // courting Ines Kannoyan
      add(ines(f, [HX - 0.6, 0, HZ - 0.2], { expr: f < 770 ? 'smile' : 'smile_closed', facing: 1, armL: ARM.hang, armR: ARM.shield }));
      add(lam(f, [HX + 0.6, 0, HZ], { expr: 'grin', facing: -1, armL: ARM.chest, armR: ARM.reach }));
      add(heart('h1', f, 740, [HX, 2.1, HZ + 0.1], 0.3)); add(heart('h2', f, 770, [HX - 0.3, 2.2, HZ + 0.1], 0.24));
      break; }
    case 'crow': { // the rooster crows: the kubo collapses
      const c = crowAt(f, 812, 36);
      add(rooster(f, [KX - 0.5, 0.36, KZ + 0.4], 0.72, c)); add(lam(f, [KX + 1.2, 0, KZ + 0.2], { expr: f < 851 ? 'smile' : 'grin', facing: -1, armL: ARM.hang, armR: ARM.point }));
      for (const a of [851, 858, 866]) add(puff('p' + a, f, a, [KUBO[0] - 0.4 + (a % 3) * 0.4, 0.8, KUBO[2] + 1.6], 2.0, 22));
      add(burst('cb', f, 814, [KX - 0.3, 0.75, KZ + 0.5], 0.8, '#fff3b0', 12));
      break; }
    case 'bark': { // the dog barks: the kubo stands up again
      const b = crowAt(f, 914, 30);
      add(dog(f, [KX - 0.4, 0.38, KZ + 0.4], 0.72, b)); add(lam(f, [KX + 1.2, 0, KZ + 0.2], { expr: f < 952 ? 'smile' : 'laugh', facing: -1, armL: ARM.hang, armR: ARM.cheer }));
      add(burst('kb', f, 952, [KUBO[0], 2.2, KUBO[2] + 1.6], 2.6, '#fff3b0', 16));
      break; }
    case 'oo': { // Ines says yes
      add(ines(f, [HX - 0.6, 0, HZ - 0.2], { expr: 'smile_closed', facing: 1, armL: ARM.hang, armR: ARM.reach, jump: hop(f, 1006, 0.06) }));
      add(lam(f, [HX + 0.6, 0, HZ], { expr: 'laugh', facing: -1, armL: ARM.cheer, armR: ARM.cheer, jump: hop(f, 1010, 0.12) }));
      for (const a of [1003, 1013, 1023, 1033]) add(heart('h' + a, f, a, [HX + ((a / 10) % 3 - 1) * 0.4, 2.0, HZ + 0.1], 0.26));
      break; }
    case 'dive': { // the boat, then he dives for the rarang fish
      const jumpT = win(f, 1100, 1130);
      if (f < 1130) add(lam(f, [lerp(BOAT[0] - 1.0, BOAT[0] - 1.8, jumpT), 1.2 * Math.sin(Math.PI * jumpT) - 0.6 * jumpT * jumpT, BZ - 1.2 - 2.0 * jumpT], { expr: 'grin', facing: -1, armL: f < 1092 ? ARM.hang : ARM.up, armR: f < 1092 ? ARM.point : ARM.up }));
      add(puff('sp', f, 1130, [BOAT[0] - 1.8, 0.3, BZ - 3.2], 1.6, 18));
      break; }
    case 'warn': { // "kapag yumanig ang hagdan… patay na ako" — then the ladder close-up
      if (f < 1300) { add(lam(f, [HX + 0.4, 0, HZ], { expr: 'stern', facing: -1, armL: ARM.hang, armR: f >= 1236 ? ARM.point : ARM.hang })); add(ines(f, [HX - 0.7, 0, HZ - 0.2], { expr: f < 1283 ? 'neutral' : 'shock', facing: 1, armL: ARM.hang, armR: ARM.chest })); }
      else add(fx('lg', [HX - 2.0, 1.0, HZ - 1.2], 1.6, 'lg', (g) => glow(g, '255,200,140', 0.4), { order: 2 }));
      break; }
    case 'under': { add(rays(f, UX, UZ)); add(bubbles('b1', f, [UX + 0.5, 1.8, UZ + 0.4])); gulp(f, 1450, add); break; }
    case 'hagdan': { // the ladder shakes
      add(ines(f, [HX + 0.2, 0, HZ - 0.4], { expr: 'shock', facing: -1, armL: ARM.up, armR: ARM.shield }));
      add(burst('hb', f, 1500, [HX - 2.0, 0.8, HZ - 1.0], 1.2, '#ffffff', 10));
      break; }
    case 'cry': { // Ines cries; divers go down; they bring up the bones
      const up = f >= 1651;
      add(ines(f, [-0.6, 0, BZ + 0.2], { expr: 'pained', facing: 1, armL: ARM.chest, armR: up ? ARM.reach : ARM.hang }));
      for (const a of [1560, 1590, 1620]) add(tear('t' + a, f, a, [-0.72, 1.4, BZ + 0.2]));
      if (f >= 1590 && f < 1651) { const t = ss(win(f, 1590, 1640)); add(diver('d0', f, [lerp(0.8, 1.4, t), -1.6 * t, BZ - 1.2 - 2 * t], { expr: 'stern', armL: ARM.up, armR: ARM.up })); add(puff('dp', f, 1630, [1.4, 0.3, BZ - 3.2], 1.4, 18)); }
      if (up) { add(diver('d0', f, [1.2, 0, BZ - 0.4], { expr: 'pained', facing: -1, armL: ARM.hold, armR: ARM.hold })); add(bones([0.5, 0.32, BZ + 0.1], 0.75)); }
      break; }
    case 'sagot': { // "At dito ang sagot."
      add(ines(f, [-0.5, 0, BZ - 0.1], { expr: 'pained', facing: 1, armL: ARM.hang, armR: ARM.reach })); add(bones([0.35, 0.32, BZ + 0.1], 0.75));
      add(rooster(f, [-1.3, 0.35, BZ], 0.6)); add(dog(f, [1.3, 0.38, BZ], 0.66));
      add(fx('sg', [0.3, 0.7, BZ - 0.2], 1.6 * (0.4 + 0.6 * win(f, 1723, 1771)), 'sg', (g) => glow(g, '255,220,140', 0.7), { order: 2 }));
      break; }
    case 'tapis': { // the bones wrapped in her tapis
      const wrap = ss(win(f, 1790, 1830));
      add(ines(f, [-0.5, 0, BZ - 0.1], { expr: 'neutral', facing: 1, armL: ARM.hang, armR: ARM.reach }));
      if (wrap < 0.6) add(bones([0.35, 0.32, BZ + 0.1], 0.75, { opacity: 1 - wrap / 0.6 })); add(bundle([0.35, 0.32, BZ + 0.15], 0.9 * Math.max(0.05, wrap), 0.3 * wrap));
      add(rooster(f, [-1.3, 0.35, BZ], 0.6)); add(dog(f, [1.3, 0.38, BZ], 0.66));
      break; }
    case 'revive': { // the rooster crows, the dog barks — and Lam-ang rises
      const c = crowAt(f, 1864, 34), b = crowAt(f, 1912, 30), up = ss(win(f, 1956, 1990));
      add(ines(f, [-0.9, 0, BZ - 0.1], { expr: up > 0.1 ? 'shock' : 'pained', facing: 1, armL: up > 0.5 ? ARM.up : ARM.hang, armR: up > 0.5 ? ARM.up : ARM.chest }));
      add(rooster(f, [-1.7, 0.36 + 0.2 * c, BZ + 0.1], 0.66, c)); add(dog(f, [1.6, 0.38, BZ + 0.1], 0.72, b));
      if (up < 0.6) add(bundle([0.35, 0.32, BZ + 0.15], 0.9, 0.3 + 0.7 * win(f, 1862, 1956)));
      if (up > 0.02) add(lam(f, [0.35, -2.0 * (1 - up), BZ + 0.1], { expr: f < 2000 ? 'shock' : 'laugh', armL: ARM.cheer, armR: ARM.cheer }));
      add(fx('rv', [0.35, 1.2, BZ - 0.4], 3.6 * (0.3 + 0.7 * win(f, 1940, 1975)), 'rv', (g) => glow(g, '255,220,140', 0.9), { order: 2, opacity: f >= 1940 ? 1 : 0.4 }));
      add(burst('r1', f, 1866, [-1.6, 0.7, BZ + 0.2], 0.8, '#fff3b0', 12)); add(burst('r2', f, 1914, [1.6, 0.7, BZ + 0.2], 0.8, '#fff3b0', 12)); add(burst('r3', f, 1956, [0.35, 1.2, BZ + 0.2], 2.6, '#fff3b0', 16));
      add(sparks('rs', f, 1960, 2037, 0.35, 1.6, BZ, 1.0, 6));
      break; }
    case 'moral': { // don't underestimate your pets
      add(lam(f, [0.1, 0, BZ], { expr: 'smile', armL: ARM.hang, armR: ARM.reach })); add(ines(f, [-1.0, 0, BZ - 0.2], { expr: 'smile_closed', facing: 1, armL: ARM.hang, armR: ARM.hang }));
      add(rooster(f, [0.9, 0.36, BZ + 0.2], 0.62, crowAt(f, 2150, 20))); add(dog(f, [0.55, 0.38, BZ + 0.4], 0.66, crowAt(f, 2100, 16)));
      break; }
    case 'outro': {
      add(fx('sun', [8, 4, -60], 14, 'sn', (g) => drawSun(g, 0, 'happy', 1), { order: 1 }));
      add(lam(f, [0.2, 0, BZ], { expr: 'grin', armL: ARM.hang, armR: ARM.wave })); add(ines(f, [-0.8, 0, BZ - 0.2], { expr: 'smile_closed', facing: 1, armL: ARM.hang, armR: ARM.wave }));
      add(rooster(f, [1.1, 0.36, BZ + 0.2], 0.62)); add(dog(f, [-1.6, 0.38, BZ + 0.2], 0.66));
      break; }
    case 'thumb': {
      add(rays(9000, UX, UZ)); add(fish(9000, [UX - 0.9, 1.6, UZ - 0.6], 3.6, 1)); add(swim('lsw', OUT.lamang, 9000, [UX + 0.6, 1.45, UZ + 0.3], 1.0, 'shock'));
      add(bubbles('b1', 9000, [UX + 0.6, 1.8, UZ + 0.4]));
      break; }
  }
  return out;
};
// world animation: the sea is hidden under water; the kubo collapses (crow) and stands up again (bark); the house shakes (hagdan)
export const tick = (H, f) => {
  const S = shotAt(f), under = S.light === 'under' || S.light === 'deep';
  if (H.sea) H.sea.visible = !under;
  if (H.kubo) { const c = S.id === 'crow' ? ss(win(f, 851, 870)) : S.id === 'bark' ? 1 - ss(win(f, 952, 972)) : 0; H.kubo.scale.set(0.9, 0.9 * (1 - 0.82 * c), 0.9); H.kubo.rotation.z = 0.18 * c; }
  if (H.house) { const sh = S.id === 'hagdan' && f < 1530 ? 0.025 * Math.sin(f * 2.1) : 0; H.house.rotation.z = sh; H.house.position.x = HOUSE[0] + sh * 2; }
};
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  if (f < 12) iris = lerp(0.0, 1.25, easeOut(f / 12));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[45, 49, 0.6], [184, 190, 0.7], [257, 263, 0.6], [1449, 1453, 0.6], [1954, 1960, 0.8]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
