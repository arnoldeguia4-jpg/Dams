import { THREE, camera, applyLight, look, renderAll, setCam, camFromKeys, kick, beginCards, endCards, putCard } from './engine.js';
import { build } from './world.js';
import { shotAt, worldAt, actorsAt, lookAt, TOTAL, TRANSITIONS } from './story.js';
import { transAt } from './transitions.js';
const H = build();
window.renderFrame = (f) => {
  const S = shotAt(f), w = worldAt(f), T = transAt(f, TRANSITIONS), c0 = camFromKeys(S.cam, f);
  const hh = [.006 * Math.sin(f * .043), .005 * Math.sin(f * .061 + 1)];   // hand-held drift
  const st = { ...c0, pos: [c0.pos[0] + hh[0], c0.pos[1] + hh[1], c0.pos[2]], fov: c0.fov * T.fov, roll: (c0.roll || 0) + (T.roll || 0) };
  let sh = T.shake ? [T.shake * .5 * Math.sin(f * 3.1), T.shake * .5 * Math.cos(f * 2.3)] : [0, 0]; for (const [at, a] of S.kicks || []) { const k = kick(f, at, a); sh = [sh[0] + k * .6, sh[1] + k]; }
  setCam(st, sh); applyLight(S.light, S.at, null, 0, S.span);
  H.balloons.forEach(([b, y, p]) => { b.position.y = y + .03 * Math.sin(f * .05 + p); }); H.flames.forEach((m, i) => m.scale.set(1, 1 + .25 * Math.sin(f * .7 + i * 2), 1));
  H.coins.forEach(([m], i) => { m.visible = i < w.coins; }); H.banner.visible = S.id === 'wide' || S.id === 'end'; H.sign.visible = S.id === 'sign'; H.chair.visible = S.id === 'chair' || S.id === 'wide' || S.id === 'end'; H.table.visible = !['boss1'].includes(S.id);
  const d = S.dof(f), L = lookAt(f); look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : 10;
  look.flash = L.flash; look.fade = L.fade; Object.assign(look, T.look, { bloom: .5, rays: 0, dust: 0, warm: .3, time: f / 30, vig: S.light === 'inside' ? .55 : .34, inkR: 2.2 }, S.fx || {});
  beginCards(); for (const a of actorsAt(f)) putCard(a); endCards(); renderAll(); return true;
};
window.TOTAL = TOTAL; window.ready = true;
