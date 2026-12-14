// "Ang Singsing ng Tatay" frame renderer: 3D characters (char3d.js) + sets (world.js), then 2D phone/app overlays (ov.js) on canvas #o.
import { THREE, camera, applyLight, LIGHTS, look, renderAll, setCam, camFromKeys, kick } from './engine.js';
import { mkMedal, mkPhotoP, mkNotebook, mkPlate } from './world.js';
import { mkRing, mkHammer, mkSupot, mkCup } from './world.js';
import { build, mkPhone, mkPaper, mkBag, mkMic, mkBox, mkEnvelope, mkBill, mkKey, mkPlank, mkFolder, mkSuitcase, mkLetter, mkReceipt, mkMoney, mkTatayBox } from './world.js';
import { drawOverlays } from './ov.js';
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
LIGHTS.mkt = { az: 15, el: 62, sun: '#fff0d8', si: 1.5, sky: '#eadfcc', gnd: '#8a8478', hi: 1.3, top: '#9ab8d8', hor: '#e8e0d0', fog: [40, 220], card: [1.02, 1, 0.97], sat: 1.06, gain: 1.0 };
LIGHTS.mktE = { az: -20, el: 30, sun: '#ffc890', si: 1.3, sky: '#c8a8a0', gnd: '#5a4a48', hi: 1.15, top: '#3a3a6a', hor: '#c88a70', fog: [30, 200], card: [1.04, 0.96, 0.9], sat: 1.04, gain: 1.0 };
LIGHTS.mktN = { az: -25, el: 45, sun: '#c0c8f0', si: 0.9, sky: '#8a90b8', gnd: '#3a3440', hi: 1.15, top: '#10142e', hor: '#2a3060', fog: [25, 120], card: [0.95, 0.93, 1], sat: 1.0, gain: 1.0 };
const H = build();
const CH = {}; import { DEFS } from './char3d.js';
for (const k of ['ramW', 'ramL', 'ramP', 'ramG', 'ramB', 'ramH', 'andC', 'andS', 'andA', 'andL', 'milT', 'milW', 'milB', 'paoB', 'ern', 'ysa', 'c1', 'c2', 'c3', 'c4', 'c5', 'gM', 'gF', 'lola', 'lolo', 'nanayJ', 'tonyo', 'dennis', 'sB']) CH[k] = makeChar(k);
import { scene } from './engine.js';
const mkCupN = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 16), new THREE.MeshToonMaterial({ color: '#f2f2ee' })); c.position.y = 0.05; p.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.025, 16), new THREE.MeshToonMaterial({ color: '#d83a2a' })); b.position.y = 0.075; p.add(b); return p; };
const mkCamP = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, 0.03), new THREE.MeshToonMaterial({ color: '#1a1a1e' })); p.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), new THREE.MeshToonMaterial({ color: '#4a5a6a' })); l.rotation.x = Math.PI / 2; l.position.z = 0.02; p.add(l); p.visible = false; return p; };
const mkSash = (parent) => { const p = new THREE.Group(); parent.add(p); const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#1f7a4a'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#f2c230'; g.fillRect(4, 0, 6, 256); g.fillRect(54, 0, 6, 256); for (let y = 20; y < 256; y += 40) { g.beginPath(); g.moveTo(32, y - 8); g.lineTo(40, y); g.lineTo(32, y + 8); g.lineTo(24, y); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.5, 1, 6), new THREE.MeshToonMaterial({ map: t, side: THREE.DoubleSide })); const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.05 * Math.sin(a.getY(i) * 9)); m.geometry.computeVertexNormals(); m.position.y = -0.22; p.add(m); p.visible = false; return p; };
const tm = (c) => new THREE.MeshToonMaterial({ color: c });
const mkBlockP = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.15), tm('#a8a8a2')); b.castShadow = true; p.add(b); for (const sx of [-0.09, 0.09]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.005, 0.08), tm('#5a5a56')); h.position.set(sx, 0.101, 0); p.add(h); } p.visible = false; return p; };
const mkTicket = (parent) => { const p = new THREE.Group(); parent.add(p); const c = document.createElement('canvas'); c.width = 128; c.height = 180; const g = c.getContext('2d'); g.fillStyle = '#fbf3d8'; g.fillRect(0, 0, 128, 180); g.fillStyle = '#2a6a5a'; g.fillRect(0, 0, 128, 34); g.fillStyle = '#5a5040'; for (let y = 50; y < 150; y += 16) g.fillRect(10, y, 50 + (y * 7) % 50, 5); g.fillStyle = '#1d1a14'; g.fillRect(30, 156, 70, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.17, 0.003), [tm('#fbf3d8'), tm('#fbf3d8'), tm('#fbf3d8'), tm('#fbf3d8'), new THREE.MeshToonMaterial({ map: t }), new THREE.MeshToonMaterial({ map: t })]); p.add(m); p.visible = false; return p; };
const mkTube = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 14), tm('#2a2a30')); b.rotation.z = Math.PI / 2 - 0.25; b.castShadow = true; p.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.06, 14), tm('#c8a050')); c.position.set(0.33 * Math.cos(0.25), 0.33 * Math.sin(0.25) * -1 + 0.08, 0); c.rotation.z = Math.PI / 2 - 0.25; p.add(c); p.visible = false; return p; };
const mkGlass = (parent) => { const p = new THREE.Group(); parent.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.09, 8), tm('#e8f2f6')); s.position.y = 0.045; p.add(s); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.015, 0.07, 14), new THREE.MeshPhongMaterial({ color: '#d8eef4', transparent: true, opacity: 0.5 })); b.position.y = 0.12; p.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.016, 0.035, 14), tm('#8a1e2e')); w.position.y = 0.105; p.add(w); p.visible = false; return p; };
const mkGoldRing = (parent) => { const p = new THREE.Group(); parent.add(p); const r = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 20), new THREE.MeshToonMaterial({ color: '#f2c84a', emissive: new THREE.Color('#5a4008') })); p.add(r); p.visible = false; return p; };
const mkToolbox = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.2), tm('#c83a2a')); b.castShadow = true; p.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.03, 0.21), tm('#a82a1e')); l.position.y = 0.1; p.add(l); const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), tm('#2a2a30')); h.position.y = 0.11; p.add(h); const hm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), tm('#a8743a')); hm.rotation.z = 1.2; hm.position.set(0.05, 0.14, 0.05); p.add(hm); p.visible = false; return p; };
const PR = { block: mkBlockP(scene), ringbox: mkRing(scene), gring: mkGoldRing(scene), ticket: mkTicket(scene), tube: mkTube(scene), glass: mkGlass(scene), glass2: mkGlass(scene), glass3: mkGlass(scene), toolbox: mkToolbox(scene), hammer: mkHammer(scene), supot: mkSupot(scene), cup: mkCup(scene), phone: mkPhone(scene), phone2: mkPhone(scene), box: mkBox(scene), paper: mkPaper(scene), bag: mkBag(scene), bill: mkBill(scene), key: mkKey(scene), plank: mkPlank(scene), folder: mkFolder(scene), case1: mkSuitcase(scene, '#c8287a'), case2: mkSuitcase(scene, '#3a8ad0'), case3: mkSuitcase(scene, '#f2c230'), letter: mkLetter(scene), receipt: mkReceipt(scene), money: mkMoney(scene), tbox: mkTatayBox(scene, false), cam: mkCamP(scene), medal: mkMedal(scene), medal2: mkMedal(scene), photo: mkPhotoP(scene), notebook: mkNotebook(scene), plate: mkPlate(scene), mic: mkMic(scene), env: mkEnvelope(scene), sash: mkSash(scene) };
for (const k in PR) PR[k].visible = false;
const PV = new THREE.Vector3();
const jointOf = (c, part, side = 1) => { const r = CH[c].rig; if (part === 'head') return r.head; if (part === 'neck') return r.neck; if (part === 'spine') return r.spine; if (part === 'foot') return r.legs.find((l) => l.s === side).ft; if (part === 'sh') return r.arms.find((a) => a.s === side).sh; if (part === 'el') return r.arms.find((a) => a.s === side).el; return r.arms.find((a) => a.s === side).hand; };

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
const OG = document.getElementById('o').getContext('2d');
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
  TXT.forEach((m, k) => { const o = opacityAt(S, hid, k, f); m.visible = (m === H.notice ? !!w.notice : true) && (m.userData.gate ?? true) && o > 0.01 && !m.userData.cut; m.material.transparent = true; m.material.opacity = o; });
  const d = S.dof ? S.dof(f) : { c: 0 }, L = lookAt(f);
  look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : 10;
  look.flash = L.flash || 0; Object.assign(look, T.look);
  Object.assign(look, { bloom: 0.28, rays: 0, dust: 0, warm: 0.12, time: f / 30, vig: 0.34 }, S.fx || {});
  if (L.fade) look.fade = Math.max(look.fade || 0, L.fade);
  renderAll();
  OG.drawImage(document.getElementById('c'), 0, 0); drawOverlays(OG, f, STORY.OVERLAYS || []);
  return true;
};
window.TOTAL = TOTAL;
window.hideReport = () => STORY.SHOTS.map((S) => S.id + ":" + [...hideFor(S)].join(",") + " " + hideFor(S).frac.map((v, k) => v > 0 ? k + "=" + v : "").filter(Boolean).join(" "));
window.ready = true;
