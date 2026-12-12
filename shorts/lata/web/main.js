// "Ang Lata ni Tatay" frame renderer: full 3D characters (char3d.js) in a 3D street (world.js).
import { THREE, camera, applyLight, LIGHTS, look, renderAll, setCam, camFromKeys, kick } from './engine.js';
import { build, mkTin, mkEnvelope, mkLetter, mkPhotoP, mkReceipt, mkBag, mkGift, mkGiftNice, mkBaby, mkHBell, mkMoney, mkDiploma } from './world.js';
import { makeChar, setPose } from './char3d.js';
import * as STORY from './story.js';
import { transAt } from './transitions.js';
const { shotAt, worldAt, actorsAt, lookAt, TOTAL } = STORY;
const TRANSITIONS = STORY.TRANSITIONS || [];

const LG = new FontFace('LG', 'url(f/LuckiestGuy-Regular.ttf)'); await LG.load(); document.fonts.add(LG);
LIGHTS.street = { az: -35, el: 38, sun: '#9fb4ff', si: 1.1, sky: '#6f7fb8', gnd: '#3a3444', hi: 1.0, top: '#0e1430', hor: '#2c3466', fog: [18, 70], card: [1, 1, 1], sat: 1.05, gain: 1.0 };
LIGHTS.hall = { az: 15, el: 60, sun: '#ffe6c0', si: 1.4, sky: '#e8d8c0', gnd: '#5a4030', hi: 1.15, top: '#2a1a22', hor: '#4a3038', fog: [40, 200], card: [1, 1, 1], sat: 1.08, gain: 1.0 };
LIGHTS.hosp = { az: 30, el: 45, sun: '#f4f8ff', si: 1.6, sky: '#e8f2ff', gnd: '#a0a8a0', hi: 1.35, top: '#7ab0e0', hor: '#d0e4f2', fog: [40, 300], card: [1, 1, 1], sat: 1.0, gain: 1.0 };
LIGHTS.night = { az: -35, el: 38, sun: '#8fa4e8', si: 0.7, sky: '#5a6aa0', gnd: '#2a2434', hi: 0.75, top: '#0a1028', hor: '#202a58', fog: [18, 70], card: [1, 1, 1], sat: 1.0, gain: 1.0 };
LIGHTS.resto = { az: 20, el: 50, sun: '#ffd0a0', si: 1.3, sky: '#e8b890', gnd: '#5a3020', hi: 1.0, top: '#2a1418', hor: '#5a2a28', fog: [30, 200], card: [1.05, 0.95, 0.88], sat: 1.08, gain: 1.0 };
LIGHTS.dawn = { az: -40, el: 14, sun: '#ffc890', si: 2.3, sky: '#f0c8b0', gnd: '#6a5a6a', hi: 1.05, top: '#5a7ac8', hor: '#ffb48a', fog: [60, 400], card: [1.05, 0.96, 0.9], sat: 1.12, gain: 1.0 };
LIGHTS.gloom = { az: -20, el: 45, sun: '#c8d0e0', si: 1.4, sky: '#9aa4b8', gnd: '#5a5a60', hi: 1.1, top: '#5a6478', hor: '#9aa0ac', fog: [30, 220], card: [0.95, 0.97, 1], sat: 0.9, gain: 1.0 };
LIGHTS.storm = { az: -35, el: 50, sun: '#8a9ac8', si: 0.8, sky: '#55607e', gnd: '#2a2a34', hi: 0.9, top: '#0a0e1c', hor: '#262c44', fog: [8, 40], card: [1, 1, 1], sat: 0.85, gain: 0.95 };
LIGHTS.home = { az: 25, el: 50, sun: '#ffcf98', si: 0.95, sky: '#c89a78', gnd: '#3a2a22', hi: 0.95, top: '#1a1020', hor: '#3a2430', fog: [30, 200], card: [1.04, 0.96, 0.9], sat: 1.06, gain: 1.0 };
LIGHTS.day = { az: -35, el: 48, sun: '#fff2dc', si: 2.0, sky: '#cfe4f6', gnd: '#7a6a5a', hi: 1.15, top: '#5aa0e0', hor: '#cfe4f2', fog: [60, 400], card: [1, 1, 1], sat: 1.08, gain: 1.0 };
const H = build();
const CH = {}; import { DEFS } from './char3d.js';
for (const k of ['lia', 'liaKid', 'liaSch', 'liaGrad', 'liaNurse', 'berto', 'bertoH', 'bertoY', 'beaKid', 'beaSch', 'doc', 'maestra', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'gM', 'gF']) CH[k] = makeChar(k);
for (let i = 0; i < 12; i++) CH['k' + i] = makeChar(i % 2 ? 'kG' : 'kB');
for (let i = 0; i < 6; i++) CH['x' + i] = makeChar(['c3', 'c4', 'c5', 'c6', 'c1', 'c2'][i]);
for (let i = 0; i < 8; i++) CH['g' + i] = makeChar(i % 2 ? 'gF' : 'gM');
import { scene } from './engine.js';
const PR = { tin: mkTin(scene), env: mkEnvelope(scene), letter: mkLetter(scene), photo: mkPhotoP(scene), receipt: mkReceipt(scene), bag: mkBag(scene), gift: mkGift(scene), giftB: mkGiftNice(scene, '#e04a6a'), giftX: mkGiftNice(scene, '#3a8ad0'), baby: mkBaby(scene), bell: mkHBell(scene), cash: mkMoney(scene), diploma: mkDiploma(scene) };
for (const k of ['giftB', 'giftX', 'cash']) PR[k].visible = false;
const PV = new THREE.Vector3();
const jointOf = (c, part, side = 1) => { const r = CH[c].rig; if (part === 'head') return r.head; if (part === 'neck') return r.neck; if (part === 'spine') return r.spine; if (part === 'sh') return r.arms.find((a) => a.s === side).sh; if (part === 'el') return r.arms.find((a) => a.s === side).el; return r.arms.find((a) => a.s === side).hand; };

const TXT = [...H.texts];
const camState = (S, f) => { const T = transAt(f, TRANSITIONS), st0 = camFromKeys(S.cam, f); return { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) }; };
const V3 = new THREE.Vector3();
const part = (m) => { m.updateWorldMatrix(true, false); const p = m.geometry.parameters; let inn = 0, out = 0;
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 3; j++) { V3.set((i / 6 - 0.5) * p.width, (j / 3 - 0.5) * p.height, 0).applyMatrix4(m.matrixWorld);
    const c = V3.clone().applyMatrix4(camera.matrixWorldInverse); const q = V3.project(camera);
    if (c.z < 0 && Math.abs(q.x) <= 0.995 && Math.abs(q.y) <= 0.995) inn++; else out++; }
  return inn > 0 && out > 0; };
const HIDE = new Map();
const hideFor = (S) => { if (HIDE.has(S.id)) return HIDE.get(S.id); const P = TXT.map(() => []);
  for (let f = S.a; f <= S.b; f++) { setCam(camState(S, f)); camera.updateMatrixWorld(true); TXT.forEach((m, k) => P[k].push(part(m))); }
  const n = S.b - S.a + 1, frac = P.map((p) => p.filter(Boolean).length / n), hid = new Set();
  frac.forEach((c, k) => { if (c > 0.5) hid.add(k); });
  hid.frac = frac.map((c) => c.toFixed(2)); hid.P = P; HIDE.set(S.id, hid); return hid; };
const opacityAt = (S, hid, k, f) => { if (hid.has(k)) return 0; const p = hid.P[k], i = f - S.a; let o = 1;
  for (let d = -8; d <= 8; d++) { const j = i + d; if (j >= 0 && j < p.length && p[j]) o = Math.min(o, Math.abs(d) / 9); } return o; };
window.renderFrame = (f) => {
  const S = shotAt(f), hid = hideFor(S), w = { f, ...worldAt(f) }, T = transAt(f, TRANSITIONS);
  const st0 = camFromKeys(S.cam, f), st = { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) };
  let sh = T.shake ? [T.shake * Math.sin(f * 3.1), T.shake * Math.cos(f * 2.3)] : [0, 0];
  for (const [at, amp] of S.kicks || []) { const k = kick(f, at, amp); sh = [sh[0] + k * 0.6, sh[1] + k]; }
  for (const k in CH) CH[k].root.visible = false; for (const k in PR) PR[k].visible = false;
  const acts = actorsAt(f, H, CH);
  for (const a of acts) if (a.c && CH[a.c]) setPose(CH[a.c], { f, ...a });
  for (const a of acts) if (a.p && PR[a.p]) { const o = PR[a.p]; o.visible = true; o.rotation.set(a.rx || 0, (a.ry || 0) * Math.PI / 180, a.rz || 0); o.scale.setScalar(a.s || 1);
    if (a.on) { jointOf(a.on, a.part, a.side ?? 1).getWorldPosition(PV); const off = a.off || [0, -0.08, 0], cr = CH[a.on].root.rotation.y, c = Math.cos(cr), s_ = Math.sin(cr); o.position.set(PV.x + off[0] * c + off[2] * s_, PV.y + off[1], PV.z - off[0] * s_ + off[2] * c); if (a.follow) o.rotation.y += cr; } else o.position.set(...a.at); }
  if (S.track) { const tr = typeof S.track === 'function' ? S.track(f) : S.track; jointOf(tr.c, tr.part, tr.side ?? 1).getWorldPosition(PV); const L = [PV.x + (tr.lo?.[0] || 0), PV.y + (tr.lo?.[1] || 0), PV.z + (tr.lo?.[2] || 0)];
    st.look = L; st.pos = [L[0] + tr.off[0], L[1] + tr.off[1], L[2] + tr.off[2]]; if (tr.fov) st.fov = tr.fov * T.fov; }
  setCam(st, sh);
  if (S.track) { camera.updateMatrixWorld(true); TXT.forEach((t) => { if (t !== H.notice && part(t)) t.userData.cut = true; else t.userData.cut = false; }); } else TXT.forEach((t) => { t.userData.cut = false; });
  applyLight(S.light || 'street', S.at || [0, 0, 2], null, 0, S.span || 9);
  H.update(w);
  for (const l of H.lights) l.intensity = (l.userData.base ?? 2.6) * (w.lampK ?? 1);
  TXT.forEach((m, k) => { const o = opacityAt(S, hid, k, f); m.visible = (m === H.notice ? !!w.notice : true) && o > 0.01 && !m.userData.cut; m.material.transparent = true; m.material.opacity = o; });
  const d = S.dof ? S.dof(f) : { c: 0 }, L = lookAt(f);
  look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : 10;
  look.flash = L.flash || 0; Object.assign(look, T.look);
  Object.assign(look, { bloom: 0.28, rays: 0, dust: 0, warm: 0.12, time: f / 30, vig: 0.34 }, S.fx || {});
  if (L.fade) look.fade = Math.max(look.fade || 0, L.fade);
  renderAll();
  return true;
};
window.TOTAL = TOTAL;
window.hideReport = () => STORY.SHOTS.map((S) => S.id + ":" + [...hideFor(S)].join(",") + " " + hideFor(S).frac.map((v, k) => v > 0 ? k + "=" + v : "").filter(Boolean).join(" "));
window.ready = true;
