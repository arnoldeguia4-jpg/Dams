// "What If You Fell Through the Earth?" frame driver.
import { THREE, camera, applyLight, look, renderAll, setCam, camFromKeys, kick, beginCards, endCards, putCard, sun, hemi, clamp } from './engine.js';
import { build, CX, TX, SP } from './world.js';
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
  if (S.id === 'tube1') sh = [sh[0] + 0.02 * Math.sin(f * 2.1), sh[1] + 0.02 * Math.cos(f * 1.7)];
  setCam(st, sh);
  applyLight(S.light, S.at, null, 0, S.span);
  const space = ['cut1', 'center', 'map', 'flip', 'any', 'orbit'].includes(S.id);
  if (space) { sun.position.set(S.at[0] + 6, 10, 40); sun.target.position.set(...S.at); sun.intensity = 1.6; hemi.intensity = 1.0; }
  if (S.id === 'orbit') { sun.position.set(SP - 30, 4, -10); sun.target.position.set(SP, -9, 0); sun.intensity = 2.2; sun.color.set('#ffe6c0'); hemi.intensity = 0.8; }
  if (S.id === 'tube1' || S.id === 'float') { hemi.intensity = 0.9; hemi.color.set('#ffcf9a'); sun.intensity = 0.4; }
  H.stars.position.copy(camera.position); H.stars.visible = space;
  for (const c of H.clouds) c.visible = !space;
  H.lid.visible = S.id === 'plaza' && w.lid;
  H.chords.forEach((c, i) => { c.c.visible = i < w.chords; });
  H.tubeTex.offset.y = (f * w.tubeSpeed * (S.id === 'tube1' ? 3 : 1)) % 1;
  H.tLight.intensity = S.id === 'tube1' || S.id === 'float' ? 2.2 : 0;
  H.blades.rotation.z = f * 0.03;
  H.earth.rotation.set(0.35, 2.6 + f * 0.004, Math.PI / 2);
  const d = S.dof(f), L = lookAt(f);
  look.cInf = d.c; look.focus = 10; look.flash = L.flash; Object.assign(look, T.look);
  Object.assign(look, { bloom: 0.5, rays: 0, dust: 0, warm: 0.3, time: f / 30 }, S.fx || {});
  if (look.rays) look.sunUV = [0.8, 0.95];
  beginCards(); for (const a of actorsAt(f)) putCard(a); endCards();
  renderAll();
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
