const tl = (f, pos, o = {}) => ch('tl', OUT.tl, f, pos, { h: 2.25, ...o });
const al = (f, pos, o = {}) => { const j = o.jewels ?? { comb: 1, crown: 1, neck: 1 }; return ch('al', OUT.al, f, pos, { h: 1.98, head: alJewels(j), extra: alNeck(!!j.neck), hk: JSON.stringify(j), ...o }); };
const STAFF = { club: 'R', clubLen: 84, clubCol: '#c9a040' };
const rain = (f, op = 1) => fx('rain', [0, 0, 0], 1, 'rn' + (f % 6), (g) => drawRain(g, (f % 6) / 6, 90), { order: 9, opacity: op, res: [512, 512] });
const rainAt = (f, pos, h, op = 0.8) => ({ ...rain(f, op), pos, h });
const cloudC = (id, pos, h, dark = 1, op = 1) => fx(id, pos, h, 'cl' + dark, (g) => drawCloud(g, dark), { order: 2, unlit: false, opacity: op });
const jewel = (id, kind, pos, h, o = {}) => fx(id, pos, h, 'jw' + kind, kind === 'neck' ? drawNecklace : kind === 'comb' ? drawComb : drawCrown, { order: o.order ?? 7, roll: o.roll, opacity: o.opacity });
const spirit = (f, pos, h = 0.9, calm = 1) => fx('sp', pos, h, 'sp' + calm + q((f * 0.03) % 1, 0.1), (g) => drawSpirit(g, (f * 0.03) % 1, '170,230,255', calm), { order: 6, res: [512, 768] });
// the star field: individual sparks scattered high behind, revealed from frame `a`
const STARS = Array.from({ length: 34 }, (_, i) => [((i * 97.3) % 10) - 5, 2.6 + ((i * 41.7) % 5), Z - 6 - (i % 3)]);
const stars = (f, a, n = 34) => STARS.slice(0, n).map(([x, y, z], i) => { const t = ss(win(f, a + (i % 8) * 3, a + 18 + (i % 8) * 3)); if (t <= 0.01) return null;
  return fx('st' + i, [x, y, z], (0.14 + (i % 3) * 0.06) * t * (0.85 + 0.15 * Math.sin(f * 0.2 + i)), 'stw', (g) => drawSpark(g, '#fffbe0'), { order: 1 }); });
const SUNP = [1.7, 4.3, Z - 6], MOONP = [-1.6, 4.1, Z - 6];
const flyUp = (f, a, b, from, to) => { const t = easeOut(win(f, a, b)); return [lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)]; };

// ---------------- per frame ----------------
export const actorsAt = (f) => {
  const Sh = shotAt(f), out = [], add = (x) => { if (Array.isArray(x)) x.forEach((y) => y && out.push(y)); else if (x) out.push(x); };
  switch (Sh.id) {
    case 'hook': { // storm sky: thunder rolls
      for (const [i, [dx, dy, s]] of [[-14, 20, 22], [10, 24, 26], [-2, 30, 20], [16, 16, 18]].entries()) add(cloudC('c' + i, [SX + dx + 0.5 * Math.sin(f * 0.01 + i), dy, -90], s, 1));
      for (const [at, x] of [[18, -6], [60, 7], [94, 1]]) add(bolt('b' + at, f, at, [SX + x, 14, -80], 18, 7));
      add(rainAt(f, [SX, 2.6, 4], 7, 0.7));
      break; }
    case 'cry': { // a god crying in the rain
      add(tl(f, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.chest, headTilt: -4 }));
      add(tear('t', f, 150, [-0.12, 1.55, Z])); add(tear('t2', f, 180, [0.1, 1.55, Z]));
      add(bolt('b', f, 148, [1.5, 4.5, Z - 6], 5, 6));
      add(rainAt(f, [0, 1.5, Z + 1.5], 3.2, 0.6));
      break; }
    case 'noon': { // the sky world, no sun, moon or stars; the couple together
      add(tl(f, [-0.5, 0, Z], { expr: 'smile', facing: 1, armL: ARM.hang, armR: ARM.hang, ...STAFF, armR: ARM.hold }));
      add(al(f, [0.5, 0, Z], { expr: 'smile_closed', facing: -1, armR: ARM.hang, armL: ARM.hang }));
      break; }
    case 'tl': { // Tungkung Langit holds up the sky with his pillar-staff
      const up = A(f, [[480, ARM.hold], [498, ARM.up.slice(0, 4).concat([1]), back]]);
      add(tl(f, [0, 0, Z], { expr: f < 495 ? 'smile' : 'grin', armL: f >= 495 ? ARM.cheer : ARM.hang, armR: up, ...STAFF, jump: hop(f, 497, 0.06) }));
      add(burst('tb', f, 500, [0.45, 2.8, Z + 0.1], 1.0, '#fff3b0', 14));
      add(sparks('ts', f, 500, 587, 0, 2.6, Z - 0.3, 1.2, 6));
      break; }
    case 'al': { // Alunsina, her jewels glinting one by one
      add(halo('ah', 'moon', f, 0, Z, { a: 0.5, s: 0.9, y: 1.6 }));
      add(al(f, [0, 0, Z], { expr: f < 625 ? 'smile' : 'smile_closed', armR: ARM.hang, armL: A(f, [[600, ARM.hang], [614, ARM.wave, back]]) }));
      add(spark('j1', f, 600, [0.18, 1.86, Z + 0.2], 0.22, 22)); add(spark('j2', f, 622, [0.0, 2.02, Z + 0.2], 0.26, 22)); add(spark('j3', f, 642, [0.0, 1.32, Z + 0.2], 0.24, 22));
      break; }
    case 'selos': { // she sulks; he leaves for work; she sends the breeze after him
      const leave = ss(win(f, 750, 830));
      add(al(f, [0.75, 0, Z], { expr: f < 800 ? 'stern' : 'smile', facing: -1, armR: ARM.hip, armL: f < 800 ? ARM.hip : A(f, [[800, ARM.hip], [812, ARM.point, back]]) }));
      if (leave < 0.98) add(tl(f, [lerp(-0.6, -3.2, leave), 0, Z - 0.4 * leave], { expr: 'smile', facing: leave > 0.05 ? -1 : 1, mode: leave > 0.02 && leave < 0.98 ? 'stroll' : 'stand', phase: (f * 0.04) % 1, armL: ARM.hang, ...STAFF, armR: ARM.hold }));
      if (f >= 800) { const t = ss(win(f, 818, 862)); add(spirit(f, [lerp(0.2, -2.6, t), 1.4 + 0.15 * Math.sin(f * 0.15), Z + 0.2], 0.8, 1)); add(burst('sb', f, 802, [0.2, 1.4, Z + 0.2], 0.8, '#dff6ff', 14)); }
      break; }
    case 'huli': { // he catches the spying breeze, turns on her
      const turn = f >= 926;
      add(tl(f, [-0.7, 0, Z], { expr: turn ? 'stern' : 'shock', facing: turn ? 1 : -1, armL: turn ? ARM.hang : ARM.reach, armR: turn ? ARM.point : ARM.hold, club: turn ? undefined : 'R', clubLen: 84, clubCol: '#c9a040', jump: hop(f, 928, 0.07) }));
      add(spirit(f, [-1.25 + 0.04 * Math.sin(f * 0.8), 1.45, Z + 0.25], 0.7, 0));
      add(al(f, [0.85, 0, Z], { expr: turn ? 'shock' : 'nervous', facing: -1, armR: ARM.hang, armL: turn ? ARM.shield : ARM.hang }));
      add(halo('rh', 'red', f, -0.7, Z, { a: turn ? 0.9 : 0, s: 1.0, y: 1.8 }));
      break; }
    case 'away': { // the quarrel; she flies away, leaving her jewels behind
      const go = ss(win(f, 1031, 1080));
      add(tl(f, [-0.6, 0, Z], { expr: f < 1031 ? 'stern' : 'shock', facing: 1, armL: ARM.hang, armR: f < 1031 ? ARM.point : ARM.reach }));
      if (go < 0.98) add(al(f, [lerp(0.6, 2.4, go), 2.6 * go * go, Z - 1.5 * go], { expr: f < 1031 ? 'stern' : 'pained', facing: f < 1031 ? -1 : 1, armR: ARM.hang, armL: ARM.hang, jewels: f < 1036 ? undefined : {}, opacity: 1 - go * 0.9 }));
      if (f >= 1036) { add(jewel('jn', 'neck', [0.5, 0.18, Z + 0.3], 0.42)); add(jewel('jc', 'comb', [0.85, 0.12, Z + 0.4], 0.26, { roll: 0.3 })); add(jewel('jk', 'crown', [0.2, 0.15, Z + 0.45], 0.3)); add(burst('jb', f, 1036, [0.5, 0.4, Z + 0.4], 0.8, '#fff3b0', 12)); }
      break; }
    case 'dilim': { // dark and lonely; he picks up her jewels
      const pick = f >= 1185;
      add(tl(f, [0, 0, Z], { expr: pick ? 'neutral' : 'pained', armL: pick ? ARM.hold : ARM.hang, armR: pick ? ARM.hold : ARM.hang, headTilt: pick ? 0 : -6 }));
      if (!pick) { add(jewel('jn', 'neck', [0.35, 0.18, Z + 0.35], 0.42)); add(jewel('jc', 'comb', [0.65, 0.12, Z + 0.45], 0.26, { roll: 0.3 })); add(jewel('jk', 'crown', [-0.4, 0.15, Z + 0.45], 0.3)); }
      else { add(jewel('jn', 'neck', [-0.32, 1.12, Z + 0.4], 0.34)); add(jewel('jc', 'comb', [0.0, 1.12, Z + 0.42], 0.24)); add(jewel('jk', 'crown', [0.32, 1.1, Z + 0.4], 0.28)); add(burst('pb', f, 1186, [0, 1.15, Z + 0.4], 0.6, '#fff3b0', 12)); }
      break; }
    case 'bituin': { // the necklace thrown up bursts into stars
      const thr = f >= 1300;
      add(tl(f, [0, 0, Z], { expr: thr ? 'grin' : 'neutral', armL: ARM.hang, armR: thr ? A(f, [[1300, ARM.hold], [1308, ARM.cheer, back]]) : ARM.hold }));
      if (f < 1340) add(jewel('jn', 'neck', thr ? flyUp(f, 1300, 1340, [0.3, 1.3, Z + 0.3], [0, 4.6, Z - 5]) : [0.3, 1.2, Z + 0.35], 0.34 + 0.3 * win(f, 1300, 1340), { roll: (f - 1300) * 0.12 }));
      add(burst('nb', f, 1340, [0, 4.6, Z - 5], 3.0, '#fffbe0', 16)); add(stars(f, 1342));
      break; }
    case 'buwan': { // the comb becomes the moon
      add(stars(f, 0));
      if (f < 1436) add(jewel('jc', 'comb', flyUp(f, 1405, 1436, [0.2, 1.4, Z + 0.4], MOONP), 0.3 + 0.6 * win(f, 1405, 1436), { roll: (f - 1405) * 0.15 }));
      const m = ss(win(f, 1436, 1452)); if (m > 0.01) add(moonFx('moon', MOONP, 2.0 * back(m), { bright: 1, order: 2 }));
      add(burst('mb', f, 1436, MOONP, 3.2, '#dfe6ff', 16));
      break; }
    case 'araw': { // the crown becomes the sun
      add(stars(f, 0)); add(moonFx('moon', MOONP, 2.0, { bright: 1, order: 2 }));
      if (f < 1507) add(jewel('jk', 'crown', flyUp(f, 1477, 1507, [0.3, 1.4, Z + 0.4], SUNP), 0.3 + 0.7 * win(f, 1477, 1507), { roll: (f - 1477) * 0.1 }));
      const s2 = ss(win(f, 1507, 1524)); if (s2 > 0.01) add(sunFx('sun', SUNP, 2.8 * back(s2), f, 'happy', { order: 2 }));
      add(burst('sb', f, 1507, SUNP, 4.0, '#fff3b0', 16));
      break; }
    case 'hope': { // he waits, hopeful, under the new sky
      add(stars(f, 0, 20)); add(moonFx('moon', [-1.4, 3.4, Z - 5], 1.6, { bright: 1, order: 1 })); add(sunFx('sun', [1.5, 3.6, Z - 5], 2.2, f, 'happy', { order: 1 }));
      add(tl(f, [0, 0, Z], { expr: f < 1640 ? 'smile' : 'relief', armL: ARM.hang, armR: A(f, [[1590, ARM.hang], [1606, ARM.raise.concat([1]), back]]), headTilt: 4 }));
      break; }
    case 'wala': { // she never comes back
      add(sunFx('sun', [3, 6, Z - 8], 2.6, f, 'sad', { order: 1 }));
      add(tl(f, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.hang, headTilt: -8 }));
      break; }
    case 'kulog': { // thunder: Tungkung Langit crying
      for (const [at, x] of [[1736, 1.6], [1788, -1.8], [1838, 1.2]]) add(bolt('b' + at, f, at, [x, 4.6, Z - 6], 5.5, 7));
      add(tl(f, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.chest, headTilt: -4 }));
      for (const a of [1745, 1775, 1805, 1835]) add(tear('t' + a, f, a, [a % 2 ? 0.1 : -0.12, 1.55, Z]));
      add(rainAt(f, [0, 1.5, Z + 1.4], 3.2, 0.6));
      break; }
    case 'tawag': { // calling her name to the sky
      for (const [at, x] of [[1860, -1.5], [1918, 1.7]]) add(bolt('b' + at, f, at, [x, 5.0, Z - 6], 6, 7));
      add(tl(f, [0, 0, Z], { expr: 'pained', armL: ARM.cheer, armR: ARM.cheer, headTilt: 6 }));
      add(rainAt(f, [0, 1.8, Z + 1.6], 3.6, 0.6));
      break; }
    case 'outro': { // the night sky she left behind
      add(stars(f, 0)); add(moonFx('moon', [-1.4, 4.2, Z - 6], 1.9, { bright: 1, order: 1 }));
      add(tl(f, [0.6, 0, Z], { expr: 'smile', facing: -1, armL: ARM.hang, armR: ARM.hang, headTilt: 5 }));
      break; }
    case 'thumb': {
      add(bolt('b', 9003, 9000, [-1.2, 3.6, Z - 5], 5, 7)); add(stars(9000, 8900, 18));
      add(moonFx('moon', [-0.75, 3.1, Z - 3], 1.0, { bright: 1, order: 1 })); add(sunFx('sun', [0.85, 3.2, Z - 3], 1.3, 9000, 'sad', { order: 1 }));
      add(tl(9000, [0, 0, Z], { expr: 'pained', armL: ARM.hang, armR: ARM.chest, noBlink: true }));
      add(tear('t', 9010, 9000, [-0.12, 1.55, Z], 40)); add(rainAt(9000, [0, 1.6, Z + 1.4], 3.2, 0.5));
      break; }
  }
  return out;
};
export const tick = () => {};
export const worldAt = (f) => ({ shot: shotAt(f).id });
export const lookAt = (f) => {
  let wipe = -1, iris = 2, flash = 0;
  if (f < 24) iris = lerp(0.0, 1.25, easeOut(f / 24));
  if (f >= IRIS_OUT[0] && f < 9000) iris = lerp(1.25, 0.0, ss(win(f, IRIS_OUT[0], IRIS_OUT[1])));
  for (const [a, b, m] of [[18, 22, 0.5], [60, 64, 0.4], [94, 98, 0.5], [148, 151, 0.3], [1338, 1344, 0.45], [1434, 1440, 0.45], [1505, 1511, 0.6], [1736, 1740, 0.5], [1788, 1791, 0.4], [1838, 1841, 0.4], [1860, 1863, 0.4], [1918, 1921, 0.4]]) if (f >= a && f <= b) flash = Math.max(flash, m * (1 - Math.abs(f - (a + b) / 2) / ((b - a) / 2 + 0.5)));
  return { flash, fade: 0, wipe, iris, irisC: [0.5, 0.5] };
};
