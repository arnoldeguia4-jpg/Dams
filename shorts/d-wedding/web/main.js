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

// text-safe framing: a sign/screen whose text would be cut by the frame edge at any moment of a shot is hidden
// (screen: drawn without its text) for that whole shot.
const TXT = [...H.texts, H.screenMesh];
const camState = (S, f) => { const T = transAt(f, TRANSITIONS), st0 = camFromKeys(S.cam, f); return { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) }; };
const V3 = new THREE.Vector3();
const part = (m) => { m.updateWorldMatrix(true, false); const p = m.geometry.parameters; let inn = 0, out = 0;
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 3; j++) { V3.set((i / 6 - 0.5) * p.width, (j / 3 - 0.5) * p.height, 0).applyMatrix4(m.matrixWorld);
    const c = V3.clone().applyMatrix4(camera.matrixWorldInverse); const q = V3.project(camera);
    if (c.z < 0 && Math.abs(q.x) <= 0.995 && Math.abs(q.y) <= 0.995) inn++; else out++; }
  return inn > 0 && out > 0; };
const HIDE = new Map();
// per shot: partial[k][i] for every frame; a text object partial for >50 % of the shot is hidden for the whole shot,
// otherwise it fades out around the frames where the edge cuts it. The screen drops its text for the shot if cut >20 %.
const hideFor = (S) => { if (HIDE.has(S.id)) return HIDE.get(S.id); const P = TXT.map(() => []);
  for (let f = S.a; f <= S.b; f++) { setCam(camState(S, f)); camera.updateMatrixWorld(true); H.banner.position.y = worldAt(f).banner; TXT.forEach((m, k) => P[k].push(part(m))); }
  const n = S.b - S.a + 1, frac = P.map((p) => p.filter(Boolean).length / n), hid = new Set();
  frac.forEach((c, k) => { if (c > (k === TXT.length - 1 ? 0.2 : 0.5)) hid.add(k); });
  hid.frac = frac.map((c) => c.toFixed(2)); hid.P = P; HIDE.set(S.id, hid); return hid; };
const opacityAt = (S, hid, k, f) => { if (hid.has(k)) return 0; const p = hid.P[k], i = f - S.a; let o = 1;
  for (let d = -8; d <= 8; d++) { const j = i + d; if (j >= 0 && j < p.length && p[j]) o = Math.min(o, Math.abs(d) / 9); } return o; };
window.renderFrame = (f) => {
  const S0 = shotAt(f), hid = hideFor(S0);
  const S = S0, w = worldAt(f), T = transAt(f, TRANSITIONS);
  TXT.forEach((m, k) => { if (m === H.screenMesh) return; const o = opacityAt(S0, hid, k, f); m.visible = o > 0.01; m.material.transparent = true; m.material.opacity = o; if (m.userData.box) { m.userData.box.visible = o > 0.01; } });
  const noText = hid.has(TXT.length - 1);
  const st0 = camFromKeys(S.cam, f), st = { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) };
  let sh = T.shake ? [T.shake * Math.sin(f * 3.1), T.shake * Math.cos(f * 2.3)] : [0, 0];
  for (const [at, amp] of S.kicks || []) { const k = kick(f, at, amp); sh = [sh[0] + k * 0.6, sh[1] + k]; }
  setCam(st, sh);
  applyLight(S.light, S.at, null, 0, S.span);
  for (const l of H.lights) l.intensity = 0;
  for (const [k, v] of SETL[S.set] || []) H[k].intensity = v;
  const sk = w.screen.join('|') + noText; if (H._s !== sk && S.set.startsWith('venue')) { H.drawScreen(w.screen[0], w.screen[1], noText); H._s = sk; }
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
window.hideReport = () => STORY.SHOTS.map((S) => S.id + ":" + [...hideFor(S)].join(",") + " " + hideFor(S).frac.map((v, k) => v > 0 ? k + "=" + v : "").filter(Boolean).join(" "));
window.ready = true;
