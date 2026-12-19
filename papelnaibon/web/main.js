// "Ang Ika-100 na Papel na Ibon": an original 72 s story. Every shot is timed to Juanito's words (work/words.json),
// the camera never stops moving (follow()), and every character carries an emotion (FACE + FEEL in stickman.js).
import { THREE, setLight, setCam, render, lerp, clamp, ss, follow, renderer, scene } from './engine.js';
import { buildAll, SET, HOSP, crane, craneMats, tree } from './world.js';
import { makeCast } from './cast.js';
import { POSE, pose, mixPose, feel } from './stickman.js';
import * as T from './tex.js';
import { box, pbr, group } from './engine.js';

buildAll();
const C = makeCast();
const qs = new URLSearchParams(location.search);
const S = SET.street[0], Pk = SET.park[0], Hx = SET.hosp[0];
const sec = (s) => Math.round(s * 30);
const MH = [Hx - 0.8, 1.32, -1.0]; // Maria's face when in bed

// a bench along x in the park for Kiko
{ const g = group({ x: Pk + 1.3, z: -3.25 }); const wood = pbr('#ffffff', T.planks('bench2', '#8a5a36', 8), { rep: [0.3, 0.3] }), metal = pbr('#2a2c30', null, { roughness: 0.45, metalness: 0.8 });
  for (let i = 0; i < 3; i++) box(1.8, 0.04, 0.12, wood, { y: 0.45, z: -0.16 + i * 0.16, parent: g }); for (let i = 0; i < 2; i++) box(1.8, 0.1, 0.03, wood, { y: 0.62 + i * 0.16, z: -0.27, rx: -0.15, parent: g });
  for (const s of [-0.8, 0.8]) { box(0.05, 0.45, 0.5, metal, { x: s, y: 0.22, parent: g }); } }

// ---------------- light presets ----------------
const L = {
  hospDay: { sunEl: 28, sunAz: 195, sunColor: '#fff0d8', sunI: 4.2, top: '#5a8ac8', hor: '#e6eef4', gnd: '#6a6a5a', haze: 0.6, clouds: 0.5, exposure: 1.1, hemiI: 0.18, envI: 0.4, span: 10, focus: [Hx, 1, -1] },
  hospNight: { sunEl: 30, sunAz: 200, sunColor: '#7a9ae0', sunI: 1.0, top: '#0a1430', hor: '#24345a', gnd: '#141420', haze: 0.2, clouds: 0.2, exposure: 1.45, hemiI: 0.12, envI: 0.16, span: 10, focus: [Hx, 1, -1] },
  hospMorning: { sunEl: 9, sunAz: 175, sunColor: '#ffe6c8', sunI: 2.4, top: '#8aa8c8', hor: '#f0e8e0', gnd: '#6a6a5a', haze: 0.9, clouds: 0.3, exposure: 1.0, hemiI: 0.2, envI: 0.45, span: 10, focus: [Hx, 1, -1] },
  dusk: { sunEl: 7, sunAz: -60, sunColor: '#ff9a5a', sunI: 3.2, top: '#2a3a70', hor: '#f0a070', gnd: '#4a3a34', haze: 1, clouds: 0.5, fog: '#c89a80', fogDensity: 0.01, exposure: 1.05, hemiI: 0.35, span: 30, focus: [S + 2, 0, -3] },
  park: { sunEl: 26, sunAz: 40, sunColor: '#ffe8c8', sunI: 3.4, top: '#3a6cb6', hor: '#e0e6e0', gnd: '#5a6040', haze: 0.8, clouds: 0.5, fog: '#c8d4d8', fogDensity: 0.006, exposure: 1.0, hemiI: 0.45, span: 30, focus: [Pk + 1, 0, -3] },
  parkGold: { sunEl: 12, sunAz: 60, sunColor: '#ffc890', sunI: 3.4, top: '#4a70b0', hor: '#f4d0a8', gnd: '#5a5040', haze: 1, clouds: 0.45, fog: '#e0c8a8', fogDensity: 0.006, exposure: 1.05, hemiI: 0.4, span: 30, focus: [Pk + 1, 0, -3] },
};

// ---------------- poses only this story needs ----------------
const inBed = (t, o = {}) => pose({ lean: -26, head: 14 + 1.5 * Math.sin(t * 0.05), hpN: 92, knN: 0, hpF: 92, knF: 0, anN: 10, anF: 10, shN: 48, elN: 72, shF: 42, elF: 78, sitH: 0.84, ...o });
const sitChair = (t, o = {}) => pose({ ...POSE.sit(t), lean: 6, shN: 46, elN: 108, shF: 40, elF: 112, ...o });
const fold = (t) => ({ shN: 46 + 3 * Math.sin(t * 0.4), elN: 104 + 6 * Math.sin(t * 0.5), shF: 40 - 3 * Math.sin(t * 0.4), elF: 112 });
const holdUp = (t) => ({ shN: 96, elN: 40 + 4 * Math.sin(t * 0.1) });
const give = (k) => ({ shN: lerp(30, 78, k), elN: lerp(90, 14, k) });

// ---------------- props held in hands ----------------
const P = {
  mariaCrane: crane(0.11, craneMats[1]), juanCrane: crane(0.1, craneMats[3]), lastCrane: crane(0.17, new THREE.MeshStandardMaterial({ color: '#f6ead0', roughness: 0.7, side: THREE.DoubleSide, flatShading: true, emissive: '#3a2a08', emissiveIntensity: 0.4 })),
  letter: (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#f8f4ea'; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#9ab0d0'; g.lineWidth = 2;
    for (let y = 50; y < 310; y += 24) { g.beginPath(); g.moveTo(16, y); g.lineTo(240, y); g.stroke(); } g.strokeStyle = '#2a3a6a'; g.lineWidth = 2.4; for (let y = 44; y < 240; y += 24) { g.beginPath(); for (let x = 22; x < 200 + (y % 48); x += 6) g.lineTo(x, y + 3 * Math.sin(x * 0.4 + y)); g.stroke(); }
    g.fillStyle = '#d04050'; g.font = '40px serif'; g.fillText('♥', 180, 290); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = true; scene.add(m); return m; })(),
};
P.juanCrane.userData.crumple = true;
const hold = (prop, who, j = 'hdN', o = {}) => { const p = C[who].joint(j, o.front ?? 0.06); prop.position.set(p.x + (o.dx || 0), p.y + (o.dy ?? 0.03), p.z); prop.rotation.set(o.rx ?? 0, o.ry ?? camYaw() + Math.PI / 2 * (C[who].face), o.rz ?? 0); prop.visible = true; };
let camYawV = 0; const camYaw = () => camYawV;

// ---------------- shots ----------------
// each: [startFrame, light, (t, f) => { cast: [[key, state]], cam: follow-args, props: fn, garland: n, bedEmpty }]
const SH = [
  [0, 'hospDay', (t) => ({ cast: [['maria', { x: Hx - 0.5, z: -1.0, pose: mixPose(inBed(t), pose({ ...inBed(t), ...fold(t) }), 1), emo: 'happy', face: 1 }]],
    cam: { target: [MH[0] + 0.2, MH[1] - 0.1, -1.0], move: 'arcR+push', dist: 2.2, height: 0.15, yaw: 8, swing: 24, fov: 40 }, props: () => hold(P.mariaCrane, 'maria', 'hdN', { dy: 0.04 }), garland: 40 })],
  [sec(4.36), 'hospDay', (t, f) => { const talk = f >= sec(7.1) && f < sec(10.15), up = f >= sec(7.0);
    return { cast: [['maria', { x: Hx - 0.5, z: -1.0, pose: pose({ ...inBed(t), ...(up ? holdUp(t) : fold(t)) }), emo: talk ? 'happy' : 'joy', talk, face: 1 }],
      ['juan', { x: Hx + 0.2, z: -0.05, y: 0.06, pose: sitChair(t, { shN: 20, elN: 40 }), emo: f > sec(9.2) ? 'love' : 'happy', face: -1 }]],
      cam: { target: [Hx - 0.3, 1.2, -0.6], move: 'orbit+craneDown', dist: 3.4, height: 0.25, swing: 14, crane: 0.5, fov: 42 }, props: () => hold(P.mariaCrane, 'maria', 'hdN', { dy: 0.05 }), garland: 40 }; }],
  [sec(10.58), 'dusk', (t) => { const x = S - 0.6 + t * 0.03;
    return { cast: [['juan', { x, z: -1.8, pose: POSE.walk(((t * 0.03) / 1.3) % 1), emo: 'determined', face: 1 }]],
      cam: { target: [x + 0.3, 1.45, -1.8], move: 'arcL+craneUp', dist: 3.4, height: -0.2, yaw: 10, swing: 24, crane: 0.8, fov: 44 } }; }],
  [sec(15.2), 'hospDay', (t, f) => { const laugh = f >= sec(19.6), ugly = f >= sec(16.9);
    return { cast: [['maria', { x: Hx - 0.5, z: -1.0, pose: laugh ? pose({ ...inBed(t), lean: -32 + 4 * Math.sin(t * 0.6), head: 4 + 4 * Math.sin(t * 0.6), shN: 30, elN: 100 }) : pose({ ...inBed(t), ...fold(t) }), emo: laugh ? 'laughing' : 'happy', face: 1 }],
      ['juan', { x: Hx + 0.2, z: -0.05, y: 0.06, pose: sitChair(t, ugly ? { head: 12 } : fold(t)), emo: laugh ? 'embarrassed' : ugly ? 'nervous' : 'thinking', face: -1 }]],
      cam: { target: [Hx - 0.3, 1.15, -0.6], move: 'arcR+push', dist: 3.2, height: 0.2, yaw: 20, swing: 20, fov: 42 }, props: () => { hold(P.juanCrane, 'juan', 'hdN', { rx: 0.9, rz: 0.7 }); }, garland: 70 }; }],
  [sec(21.38), 'hospNight', (t, f) => { const look = f >= sec(24.1);
    return { cast: [['ana', { x: Hx + 1.9, z: 0.6, pose: look ? feel('sad', t) : POSE.stand(t), emo: look ? 'sad' : 'worried', face: -1 }],
      ['juan', { x: Hx + 0.9, z: 0.2, pose: feel('worried', t), emo: look ? 'worried' : 'neutral', face: 1 }]],
      cam: { target: [Hx + 1.45, 1.4, 0.4], move: 'push+arcL', dist: 2.8, height: 0.05, yaw: 6, swing: 18, fov: 42 }, garland: 85, night: true }; }],
  [sec(26.74), 'hospNight', (t, f) => { const k = ss((f - sec(26.74)) / 110);
    return { cast: [['maria', { x: Hx - 0.5, z: -1.0, pose: inBed(t, { lean: -30, head: 20, shN: 20, elN: 30, shF: 16, elF: 30 }), emo: 'tired', face: 1 }]],
      cam: { target: [lerp(Hx - 0.4, MH[0] + 0.1, k), lerp(2.0, MH[1] - 0.05, k), lerp(-2.6, -1.0, k)], move: 'arcR', dist: lerp(3.8, 2.4, k), height: lerp(-0.3, 0.15, k), yaw: 12, swing: 20, fov: 42 }, garland: 99, night: true }; }],
  [sec(31.1), 'hospNight', (t, f) => ({ cast: [['maria', { x: Hx - 0.5, z: -1.0, pose: inBed(t, { lean: -32, head: 22, shN: 70, elN: 30, shF: 16, elF: 30 }), emo: 'tired', talk: f >= sec(31.1) && f < sec(35.8), face: 1 }],
      ['juan', { x: Hx + 0.1, z: -0.45, pose: pose({ ...feel('sad', t), lean: 22, head: 24, shN: 60, elN: 40 }), emo: f > sec(33.6) ? 'crying' : 'sad', face: -1 }]],
    cam: { target: [Hx - 0.35, 1.25, -0.8], move: 'push', dist: 2.6, height: 0.12, yaw: 18, fov: 40 }, garland: 99, night: true })],
  [sec(36.06), 'hospNight', (t, f) => { const shout = f >= sec(37.2);
    return { cast: [['juan', { x: Hx + 0.25, z: -0.4, pose: feel(shout ? 'furious' : 'angry', t), emo: shout ? 'furious' : 'angry', talk: shout && f < sec(40.5), face: -1 }],
      ['maria', { x: Hx - 0.5, z: -1.0, pose: inBed(t, { lean: -34, head: 24, shN: 20, elN: 30, shF: 16, elF: 30 }), emo: 'tired', face: 1, eyes: 'closed' }]],
      cam: { target: [Hx - 0.2, 1.3, -0.6], move: 'arcL+craneUp', dist: 2.9, height: -0.45, yaw: 4, swing: 26, crane: 0.5, fov: 44 }, garland: 99, night: true }; }],
  [sec(41.74), 'hospMorning', (t) => ({ cast: [], cam: { target: [Hx - 0.2, 1.0, -1.2], move: 'arcR+craneDown', dist: 3.6, height: 0.6, yaw: 0, swing: 18, crane: 0.6, fov: 44 }, garland: 99, empty: true, quiet: true })],
  [sec(45.0), 'hospMorning', (t, f) => { const seen = f >= sec(46.0), letter = f >= sec(48.55);
    return { cast: [['juan', { x: Hx + 0.6, z: -0.4, pose: letter ? pose({ ...feel('sad', t), shN: 55, elN: 75, shF: 50, elF: 80, head: 18 }) : feel('sad', t), emo: letter ? 'surprised' : seen ? 'sad' : 'tired', face: -1 }]],
      cam: { target: [Hx + 0.3, 1.3, -0.6], move: 'push+arcL', dist: 2.6, height: 0.1, yaw: 14, swing: 18, fov: 42 }, garland: 99, empty: true,
      props: () => { if (letter) hold(P.letter, 'juan', 'hdN', { dy: 0.1, front: 0.12, rx: -0.25, ry: camYaw() }); else { P.letter.position.set(Hx - 0.1, 0.87, -0.9); P.letter.rotation.set(-Math.PI / 2, 0, 0.3); P.letter.visible = true; } } }; }],
  [sec(50.1), 'hospMorning', (t, f) => ({ cast: [['juan', { x: Hx + 0.6, z: -0.4, pose: pose({ ...feel('crying', t), shN: 70, elN: 62, shF: 64, elF: 68, head: 18 }), emo: 'crying', face: -1 }]],
    cam: { target: [Hx + 0.42, 1.4, -0.4], move: 'push+arcR', dist: 2.4, height: 0.05, yaw: -10, swing: 20, fov: 40 }, garland: 99, empty: true,
    props: () => hold(P.letter, 'juan', 'hdN', { dy: 0.1, front: 0.12, rx: -0.25, ry: camYaw() }) })],
  [sec(55.84), 'park', (t, f) => { const jx = Pk + 3.6 - Math.min(t, 60) * 0.022, giving = f >= sec(58.4), k = clamp((f - sec(58.4)) / 20), passed = f >= sec(60.6);
    return { cast: [['kiko', { x: Pk + 1.2, z: -3.05, y: 0.14, pose: passed ? pose({ ...POSE.sit(t), shN: 70, elN: 60 }) : pose({ ...feel('crying', t), ...POSE.sit(t), shN: 62, elN: 135, shF: 50, elF: 140, lean: 12, head: 14 }), emo: passed ? 'surprised' : 'crying', face: 1 }],
      ['juan', { x: jx, z: -2.9, pose: t < 60 ? POSE.walk(((t * 0.022) / 1.2) % 1) : giving ? pose({ ...POSE.stand(t), ...give(k), lean: 8, head: 10 }) : feel('sad', t), emo: giving ? 'happy' : 'sad', face: -1 }]],
      cam: { target: [lerp(Pk + 2.05, Pk + 1.75, ss(t / 150)), 1.0, -3.0], move: 'arcR+craneDown', dist: 4.3, height: 0.3, yaw: 6, swing: 18, crane: 0.5, fov: 42 },
      props: () => passed ? hold(P.lastCrane, 'kiko', 'hdN', { dy: 0.05 }) : giving ? hold(P.lastCrane, 'juan', 'hdN', { dy: 0.05 }) : (P.lastCrane.visible = false) }; }],
  [sec(61.44), 'parkGold', (t, f) => { const smile = f >= sec(65.8);
    return { cast: [['kiko', { x: Pk + 1.2, z: -3.05, y: f < sec(62.4) ? 0.14 : 0, pose: f < sec(62.4) ? pose({ ...POSE.sit(t), shN: 100, elN: 40, head: -8 }) : pose({ ...feel('joy', t), shN: 150 + 8 * Math.sin(t * 0.5), elN: 14 }), emo: 'joy', face: 1 }],
      ['juan', { x: Pk + 2.15, z: -2.9, pose: smile ? feel('happy', t) : feel('sad', t), emo: smile ? 'happy' : 'sad', face: -1 }]],
      cam: { target: [Pk + 1.65, 1.0, -3.0], move: 'orbit+push', dist: 3.2, height: 0.1, swing: 16, fov: 42 }, props: () => hold(P.lastCrane, 'kiko', 'hdN', { dy: 0.05 }) }; }],
  [sec(67.3), 'parkGold', (t, f) => ({ cast: [['juan', { x: Pk + 2.15, z: -2.9, pose: pose({ ...POSE.stand(t), head: -22, lean: -4 }), emo: f < sec(69.9) ? 'happy' : 'neutral', lookUp: true, face: -1 }],
      ['kiko', { x: Pk - 2.5 + t * 0.06, z: -6.5, pose: POSE.run(((t * 0.06) / 1.4) % 1), emo: 'joy', face: 1 }]],
    cam: { target: [Pk + 2.1, lerp(1.45, 2.6, ss(t / 150)), -2.9], move: 'craneUp+pull', dist: 2.6, height: -0.5, crane: 1.0, yaw: -14, fov: 44 }, props: () => hold(P.lastCrane, 'kiko', 'hdN', { dy: 0.05 }), fadeOut: true })],
];
export const TOTAL = sec(72.5);
const starts = SH.map((s) => s[0]);

window.renderFrame = (f) => {
  let i = 0; while (i + 1 < SH.length && starts[i + 1] <= f) i++;
  const [a, light, fn] = SH[i], t = f - a, end = i + 1 < SH.length ? starts[i + 1] : TOTAL, sc = fn(t, f);
  for (const k in P) P[k].visible = false;
  const cam = follow({ ...sc.cam, t, len: end - a, seed: i }); setCam(cam); camYawV = Math.atan2(cam.pos[0] - cam.look[0], cam.pos[2] - cam.look[2]);
  setLight(L[light]);
  // hospital state: lamps by time of day, growing garland, empty bed
  const night = light === 'hospNight'; HOSP.lamp.intensity = light === 'hospDay' ? 2.5 : night ? 0 : 0.6; HOSP.warm.intensity = night ? 5 : 0;
  HOSP.garland.forEach((c, k) => (c.visible = k < (sc.garland ?? 99))); HOSP.blanket.scale.y = sc.empty ? 0.5 : 1; HOSP.chair.visible = !sc.empty; HOSP.screen.visible = !sc.empty; HOSP.screenTex.offset.x = (f * 0.012) % 1;
  const on = new Set(); for (const [k, st] of sc.cast) { C[k].update({ ...st, t: f }); on.add(k); } for (const k in C) if (!on.has(k)) C[k].update({ visible: false });
  if (sc.props) sc.props();
  // exposure dips: fade in, dip to black into the night and into the morning, fade out at the end
  let ex = renderer.toneMappingExposure; const dip = (at, w) => 1 - 0.95 * clamp(1 - Math.abs(f - at) / w);
  ex *= clamp(f / 18) * dip(sec(21.38), 8) * dip(sec(41.74), 14) * dip(sec(55.84), 6);
  if (sc.fadeOut) ex *= clamp((TOTAL - f) / 24); renderer.toneMappingExposure = ex;
  render(f); return true;
};
window.TOTAL = TOTAL;
window.ready = true;
