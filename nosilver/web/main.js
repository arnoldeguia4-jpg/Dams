// Starting point for a new project's web/main.js (copy over main.js). Wires TRANSITIONS from story.js into the camera + post look.
import { THREE, camera, applyLight, look, renderAll, setCam, camFromKeys, kick, beginCards, endCards, putCard } from './engine.js';
import { build } from './world.js';
import * as STORY from './story.js';
import { transAt } from './transitions.js';
const { shotAt, worldAt, actorsAt, lookAt, TOTAL } = STORY;
const TRANSITIONS = STORY.TRANSITIONS || [];

const H = build();

window.renderFrame = (f) => {
  const S = shotAt(f), w = worldAt(f), T = transAt(f, TRANSITIONS);
  const st0 = camFromKeys(S.cam, f), st = { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) };
  let sh = T.shake ? [T.shake * Math.sin(f * 3.1), T.shake * Math.cos(f * 2.3)] : [0, 0];
  for (const [at, amp] of S.kicks || []) { const k = kick(f, at, amp); sh = [sh[0] + k * 0.6, sh[1] + k]; }
  setCam(st, sh);
  applyLight(S.light, S.at, null, 0, S.span);
  // ---- per-project world state from w goes here (H.* objects) ----
  H.hole.visible = w.yard === 1 || w.yard === 3; H.pile.visible = w.yard === 1 || w.yard === 3; H.mound.visible = w.yard === 2; H.chest.visible = w.yard === 1; H.chest.position.y = w.chestY;
  H.s1.visible = w.s1 >= 0; if (w.s1 >= 0) H.sign1.set(w.s1, w.s1); H.s2.visible = w.s2 >= 0; if (w.s2 >= 0) H.sign2.set(w.s2, w.s2);
  H.ingots.forEach((b, i) => (b.visible = i < Math.round(w.silver / 10)));
  H.silver.set(w.silver, w.silver);
  const d = S.dof(f), L = lookAt(f);
  look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : 10;
  look.flash = L.flash; Object.assign(look, T.look);
  // cinematic look (see SKILL.md 'Cinematic look'): per-shot S.fx = { bloom, rays, sunUV, dust, warm }
  Object.assign(look, { bloom: 0.5, rays: 0, dust: 0, warm: 0.3, time: f / 30 }, S.fx || {});
  beginCards(); for (const a of actorsAt(f)) putCard(a); endCards();
  renderAll();
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
