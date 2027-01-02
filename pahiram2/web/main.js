import { THREE, camera, applyLight, look, renderAll, setCam, camFromKeys, beginCards, endCards, putCard, W, win, ss, lerp } from './engine.js';
import { build, X, cloudMats } from './world.js'; import { windU } from './engine.js';
import { shotAt, actorsAt, lookAt, dofAt, TRANSITIONS, TOTAL, T, SHOTS } from './story.js';
import { transAt } from './transitions.js';
const H = build();
const val = (v, f, S) => (typeof v === 'function' ? v(f, S, T, { win, ss, lerp }) : v ?? 0);
const put = (o, c, f, S) => { o.g.visible = !!c; if (!c) return false; o.g.position.set(X[S.set] + val(c.x, f, S), val(c.y, f, S), val(c.z, f, S)); o.g.rotation.set(val(c.rx, f, S), val(c.ry, f, S), val(c.rz, f, S)); return true; };
window.renderFrame = (f) => {
  const S = shotAt(f), Tn = transAt(f, TRANSITIONS), st0 = camFromKeys(S.keys, f), t = f - S.a;
  const fl = .011; // handheld float
  const st = { ...st0, fov: st0.fov * Tn.fov, roll: st0.roll + Tn.roll + .7 * Math.sin(f * .029) + .3 * Math.sin(f * .071) };
  let sh = [fl * Math.sin(f * .083), fl * Math.sin(f * .061 + 1)]; if (Tn.shake) sh = [Tn.shake * Math.sin(f * 3.1), Tn.shake * Math.cos(f * 2.3)];
  for (const [tt, amp] of S.kick || []) { const d = f - T(tt); if (d >= 0 && d < 10) { const k = amp * (1 - d / 10) * (d % 2 ? -1 : 1); sh = [sh[0] + k * .6, sh[1] + k]; } }
  if (S.ride) sh[1] += .012 * Math.sin(f * 1.3) * S.ride;
  setCam(st, sh);
  const ox = X[S.set], c = S.cam.at; applyLight(S.light, [ox + c[0], 1, c[2] || 0], null, 0, S.cam.k === 'wide' || S.cam.k === 'top' ? 12 : 7);
  for (const k in H.set) H.set[k].visible = k === S.set;
  windU.value = f / 30 * (/ulan/.test(S.light) ? 2.2 : 1); for (const m of cloudMats) m.color.set(look.cloud);
  H.set[S.set].traverse((o) => { if (o.userData.cloud !== undefined) { o.userData.x0 ??= o.position.x; o.position.x = o.userData.x0 + Math.sin(f * .0016 + o.userData.cloud) * 3 + (S.set === 'R' ? 0 : (f - S.a) * .012); } });
  const night = /gabi|alaala|ulan/.test(S.light);
  H.win.material.color.set(night ? '#ffd880' : '#7aa4c0'); H.dwin.material.color.set(night ? '#1c2a5a' : '#a8d4f0'); H.bwin.material.color.set(night ? '#1c2a5a' : '#a8d4f0');
  // props
  if (put(H.moto, S.moto, f, S)) { const m = S.moto, M = H.moto; M.seat.rotation.x = -val(m.seat, f, S) * 1.25; M.slip.visible = !!m.slip; M.crack.visible = !!m.crack; M.lamp.visible = !m.crack; M.shells.visible = !!m.shells; M.feathers.visible = !!m.feathers; M.beam.visible = false; M.scratch.visible = S.t >= 54; M.front.rotation.set(0, val(m.bent, f, S) * .5, val(m.bent, f, S) * .28); const sp = val(m.spin, f, S); M.wf.rotation.x = f * sp; M.wb.rotation.x = f * sp; }
  if (put(H.bike, S.bike, f, S)) { H.bike.w.forEach((w) => { w.rotation.x = f * .28; }); H.bike.p.rotation.x = f * .2; }
  if (put(H.cart, S.cart, f, S)) { const sp = val(S.cart.spin, f, S); H.cart.w.forEach((w) => { w.rotation.x = f * sp; }); }
  put(H.chair, S.chair, f, S);
  if (put(H.car, S.car, f, S)) { const on = Math.floor(f / 5) % 2; H.car.r.material.color.set(on ? '#ff3030' : '#601018'); H.car.b.material.color.set(on ? '#182060' : '#4a80ff'); }
  H.eggs.visible = !!S.eggs; H.slip2.visible = !!S.slip2 && f >= T(S.slip2); H.sign.visible = S.cam.k === 'wide'; H.table.visible = !S.notable; H.quilt.visible = !!S.bed; H.blades.rotation.z = -f * .7; H.fan.rotation.y = -.45 + .35 * Math.sin(f * .025);
  H.clothes.forEach((g, i) => { g.rotation.x = .12 * Math.sin(f * .08 + i * .8); }); H.suds.forEach((s, i) => { s.position.y = .47 + .025 * Math.sin(f * .2 + i); });
  if (S.set === 'R') { const v = S.speed ?? .28; H.scroll.forEach(([o, b]) => { const z = ((b - f * v) % 120 + 120) % 120; o.position.z = 12 - (120 - z) * 1 - 0; }); }
  // lamps
  const lp = S.lamp, pl = [H.ptA, H.ptB]; pl.forEach((p) => { p.intensity = 0; });
  if (lp === 'police') { const on = Math.floor(f / 5) % 2; pl[0].color.set('#ff3838'); pl[1].color.set('#4070ff'); pl[0].intensity = on ? 9 : 1; pl[1].intensity = on ? 1 : 9; pl[0].position.set(ox + c[0] - 2, 2, (c[2] || 0) + 1.6); pl[1].position.set(ox + c[0] + 2, 2, (c[2] || 0) + 1.6); }
  else (lp || []).forEach(([x, y, z, i, col], k) => { pl[k].color.set(col || '#ffd890'); pl[k].intensity = i; pl[k].position.set(ox + x, y, z); });
  const d = dofAt(S), L = lookAt(f);
  look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : .9; look.flash = L.flash; look.fade = L.fade; look.inkR = 0; look.vig = S.vig ?? .3; Object.assign(look, Tn.look);
  Object.assign(look, { bloom: .12, rays: 0, dust: S.set === 'D' || S.set === 'B' || S.set === 'S' ? .25 : 0, warm: .15, time: f / 30 }, S.post || {}); look.rays *= .3; look.bloom *= .6;
  if (lp === 'police' && /H|M/.test(S.set)) look.card = Math.floor(f / 5) % 2 ? [1, .78, .8] : [.8, .86, 1];
  beginCards(); for (const a of actorsAt(f)) putCard(a); endCards(); renderAll(); void t; return true;
};
window.SHOTS = SHOTS.map((s) => [s.n, s.t, s.a, s.b, s.set, s.cam.k]); window.TOTAL = TOTAL; window.ready = true;
