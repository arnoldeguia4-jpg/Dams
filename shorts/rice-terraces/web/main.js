// Starting point for a new project's web/main.js (copy over main.js). Wires TRANSITIONS from story.js into the camera + post look.
import { THREE, camera, applyLight, look, renderAll, setCam, camFromKeys, kick, beginCards, endCards, putCard } from './engine.js';
import { build, setGrow, MTNS } from './world.js';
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
  // ---- per-project world state ----
  if (H._m !== w.marker) { H.setMarker(w.marker); H._m = w.marker; }
  H.chunk.visible = w.chunk >= 0;
  if (w.chunk >= 0) { const t = w.chunk; H.chunk.position.set(0.05 * t, 1.08 - 1.1 * t * t, 0.16 + 0.4 * t); H.chunk.rotation.set(-1.2 * t, 0, 0.9 * t); H.chunk.visible = t < 0.999; }
  const bk = w.board + '|' + w.star; if (H._b !== bk) { H.drawBoard(w.board, w.star); H._b = bk; }
  H.posterMesh.scale.setScalar(Math.max(0.01, w.poster));
  if (H._y !== w.year) { H.drawCal(w.year); H._y = w.year; }
  if (H._g !== w.grow) { setGrow(H.grow, w.grow); H._g = w.grow; }
  H.classLight.intensity = ['class', 'century'].includes(S.id) ? 1.4 : 0;
  H.museLight.intensity = S.id === 'debate' ? 1.8 : 0;
  H.sunDisk.visible = S.id === 'final'; for (const m of MTNS) m.visible = S.id !== 'final';
  H.mist.forEach((m, i) => { m.position.x = -30 + i * 12 + 0.02 * f * (i % 2 ? 1 : -1); });
  H.ship.rotation.z = 0.03 * w.ship; H.ship.position.y = 0.08 * w.ship;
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
