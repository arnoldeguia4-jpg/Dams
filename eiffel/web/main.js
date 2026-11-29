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
  H.crane.visible = w.crane; H.ball.rotation.z = w.ball; H.fair.parts.forEach((P, i) => (P.visible = i < w.parts)); H.gauge.set(w.gauge, w.gauge); H.permit.set(w.permit, w.permit);
  H.arrow.rotation.y = w.vane; H.cups.rotation.y = w.cups; H.lamp.visible = w.lamp;
  H.rings.forEach((r, i) => { const t = (w.ringT * 0.6 + i / 3) % 1; r.visible = w.rings; r.scale.setScalar(1 + 14 * t); r.material.opacity = 1 - t; });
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
