// "What If the Sun Switched Off?" frame driver: shot camera + transitions, world state, lights, cards.
import { THREE, camera, applyLight, look, renderAll, setCam, camFromKeys, kick, beginCards, endCards, putCard, sun, hemi, lerp, clamp } from './engine.js';
import { build, SX, OX } from './world.js';
import * as STORY from './story.js';
import { transAt } from './transitions.js';
const { shotAt, worldAt, actorsAt, lookAt, TOTAL } = STORY;
const TRANSITIONS = STORY.TRANSITIONS || [];

const H = build();
const sunMat = H.sunSpace.material, sunOff = new THREE.MeshBasicMaterial({ color: '#2a2a30', fog: false });
const v = new THREE.Vector3();

window.renderFrame = (f) => {
  const S = shotAt(f), w = worldAt(f), T = transAt(f, TRANSITIONS);
  const st0 = camFromKeys(S.cam, f), st = { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) };
  let sh = T.shake ? [T.shake * Math.sin(f * 3.1), T.shake * Math.cos(f * 2.3)] : [0, 0];
  for (const [at, amp] of S.kicks || []) { const k = kick(f, at, amp); sh = [sh[0] + k * 0.6, sh[1] + k]; }
  setCam(st, sh);
  // ---- lights ----
  if (S.id === 'dark') applyLight('day', S.at, 'dark', w.dark, S.span);
  else if (S.id === 'ocean') applyLight('dark', S.at, 'underwater', clamp((0.5 - st.pos[1]) / 4), S.span);
  else applyLight(S.light, S.at, null, 0, S.span);
  const space = ['click', 'travel', 'gravity', 'snowball'].includes(S.id);
  if (space) { // light comes from where the Sun is (was)
    const th = w.theta, ep = [SX + 16 * Math.cos(th), 0, -16 * Math.sin(th)];
    H.earth.position.set(ep[0] - SX, 0, ep[2]); H.smoon.position.set(ep[0] - SX - 2.4 * Math.cos(th + 1.2), 0.3, ep[2] + 2.4 * Math.sin(th + 1.2));
    H.earth.rotation.y = f * 0.01;
    sun.position.set(SX, 0, 0); sun.target.position.set(ep[0], 0, ep[2]);
    if (S.id === 'snowball') { sun.intensity = 0.5; hemi.intensity = 1.1; hemi.color.set('#9ab0e0'); }
  }
  // ---- world state ----
  H.stars.position.copy(camera.position);
  H.stars.visible = space || w.dark > 0 || w.frozen || (S.id === 'ocean' && st.pos[1] > -0.5);
  H.stars.material.opacity = space ? 1 : S.id === 'dark' ? w.dark : 0.8;
  for (const c of H.clouds) c.visible = !(w.dark > 0.5 || w.frozen);
  H.sunBody.visible = w.beachSun || w.sunrise !== null;
  if (w.sunrise !== null) H.sunBody.position.set(40, w.sunrise, -260); else H.sunBody.position.set(-30, 62, -260);
  H.moon.position.set(15, 62, -240); H.moon.visible = ['moon', 'mirror', 'jupiter', 'week', 'else', 'year', 'thumb'].includes(S.id);
  H.moon.material = w.moonDark ? H.moonDark : H.moonLit;
  H.jupiter.visible = w.jup; H.jupiter.position.set(-45, 50, -240);
  H.snowCover.visible = H.ice.visible = H.icicles.visible = H.umbSnow.visible = w.frozen; H.sea.visible = !w.frozen; H.sand.visible = !w.frozen;
  for (const fm of H.foam) fm.visible = !w.frozen; for (const s of H.palmSnow) s.visible = w.frozen; for (const l of H.palmLeaves) l.material = w.frozen ? H.leafFrozen : H.leafMat;
  H.drifts.visible = w.drifts;
  H.sunSpace.scale.setScalar(Math.max(0.001, w.sunSpace)); H.sunSpace.visible = w.sunSpace > 0.01;
  H.wave.visible = w.wave > 0; H.wave.scale.setScalar(w.wave || 1); H.wave.material.opacity = 1 - 0.4 * clamp((w.wave - 3) / 13);
  H.gwave.visible = w.gwave > 0 && w.gwave < 16; H.gwave.scale.setScalar(w.gwave || 1);
  H.earth.material = w.snowEarth ? H.snowMat : H.earthMat; H.ring.visible = !w.snowEarth; H.smoon.visible = !w.snowEarth;
  H.vLight.intensity = S.id === 'ocean' ? clamp((f - 1380) / 40) * 2.2 : S.id === 'life' ? 2.2 : 0;
  H.bubbles.forEach((b, i) => { const vt = H.vents[i % 3].top, ph = ((f * 0.6 + i * 17) % 90) / 90; b.position.set(vt[0] - OX + 0.25 * Math.sin(i + ph * 9), vt[1] + 0.4 + ph * 5, vt[2] + 0.4); b.visible = S.id === 'ocean' || S.id === 'life'; });
  // ---- look ----
  const d = S.dof(f), L = lookAt(f);
  look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : 10;
  look.flash = L.flash; Object.assign(look, T.look);
  Object.assign(look, { bloom: 0.5, rays: 0, dust: 0, warm: 0.3, time: f / 30 }, S.fx || {});
  if (look.rays) { // aim the god rays at the sun's real screen position
    v.copy(H.sunBody.position); camera.updateMatrixWorld(); v.project(camera);
    if (!H.sunBody.visible || v.z > 1 || Math.abs(v.x) > 1.4 || Math.abs(v.y) > 1.4) look.rays = 0; else look.sunUV = [v.x * 0.5 + 0.5, v.y * 0.5 + 0.5];
  }
  beginCards(); for (const a of actorsAt(f)) putCard(a); endCards();
  renderAll();
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
