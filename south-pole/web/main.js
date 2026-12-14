import { THREE, camera, applyLight, look, renderAll, setCam, camFromKeys, kick, beginCards, endCards, putCard } from './engine.js';
import { build } from './world.js';
import { shotAt, actorsAt, lookAt, tick, TOTAL } from './story.js';

const H = build();
window.renderFrame = (f) => {
  const S = shotAt(f);
  const st = camFromKeys(S.cam, f);
  let sh = [0, 0]; for (const [at, amp] of S.kicks || []) { const k = kick(f, at, amp); sh = [sh[0] + k * 0.6, sh[1] + k]; }
  setCam(st, sh);
  applyLight(S.light, S.at, S.l2 || null, S.lt || 0, S.span);
  if (H.sea) { const SEA = { day: '#ffffff', golden: '#f2d2b8', night: '#4a5a90', storm: '#6a7a88', dawn: '#f4e6e6' }; const c1 = new THREE.Color(SEA[S.light] || '#ffffff'); if (S.l2) c1.lerp(new THREE.Color(SEA[S.l2] || '#ffffff'), S.lt || 0); H.sea.material.color.copy(c1); }
  if (H.roof) { const st = S.light === 'storm' ? 1 : 0; H.roof.rotation.z = st * 0.05 * Math.sin(f * 0.9); H.roof.rotation.x = st * 0.04 * Math.sin(f * 1.3); }
  tick(H, f);
  beginCards(); for (const a of actorsAt(f)) putCard(a); endCards();
  const d = S.dof(f), Lk = lookAt(f);
  look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : 10;
  look.flash = Lk.flash; look.fade = Lk.fade || 0; look.wipe = Lk.wipe; look.iris = Lk.iris; look.irisC = Lk.irisC; look.grain = 0.015; look.t = f;
  renderAll();
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
