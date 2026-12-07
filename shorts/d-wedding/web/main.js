// "Maling Send" frame renderer: camera + transitions + per-set lights + world state + cards.
import { THREE, camera, applyLight, look, renderAll, setCam, camFromKeys, kick, beginCards, endCards, putCard } from './engine.js';
import { build } from './world.js';
import * as STORY from './story.js';
import { transAt } from './transitions.js';
const { shotAt, worldAt, actorsAt, lookAt, TOTAL } = STORY;
const TRANSITIONS = STORY.TRANSITIONS || [];

const H = build();
const SETL = { bed: [['bedLight', 2.2], ['phoneGlow', 1.6]], shop: [['shopDay', 1.2]], shopN: [['shopNight', 2.6]], sala: [['salaLight', 1.0]], salaN: [['salaLight', 2.4]], cafe: [['cafeLight', 1.2]], office: [['offLight', 1.0]],
  mix: [['salaLight', 1.0], ['shopDay', 1.2]], venue: [['venLight', 1.6], ['venLight2', 1.2], ['spot', 1.2]], venueD: [['venLight', 0.5], ['spot', 2.2]], ext: [] };

window.renderFrame = (f) => {
  const S = shotAt(f), w = worldAt(f), T = transAt(f, TRANSITIONS);
  const st0 = camFromKeys(S.cam, f), st = { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) };
  let sh = T.shake ? [T.shake * Math.sin(f * 3.1), T.shake * Math.cos(f * 2.3)] : [0, 0];
  for (const [at, amp] of S.kicks || []) { const k = kick(f, at, amp); sh = [sh[0] + k * 0.6, sh[1] + k]; }
  setCam(st, sh);
  applyLight(S.light, S.at, null, 0, S.span);
  for (const l of H.lights) l.intensity = 0;
  for (const [k, v] of SETL[S.set] || []) H[k].intensity = v;
  const sk = w.screen.join('|'); if (H._s !== sk && S.set.startsWith('venue')) { H.drawScreen(w.screen[0], w.screen[1]); H._s = sk; }
  H.banner.position.y = w.banner;
  H.doors.forEach((d, i) => { d.rotation.y = (i ? -1 : 1) * 1.4 * w.doors; });
  H.ribbon.visible = !w.ribbon;
  H.extSun.visible = S.set === 'ext';
  const d = S.dof(f), L = lookAt(f);
  look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : 10;
  look.flash = L.flash; Object.assign(look, T.look);
  Object.assign(look, { bloom: 0.5, rays: 0, dust: 0, warm: 0.3, time: f / 30 }, S.fx || {});
  beginCards(); for (const a of actorsAt(f)) putCard(a); endCards();
  renderAll();
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
