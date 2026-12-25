// "Si Lolo Ben at ang 100 Metro": an original ~100 s short built on the five rules from the reference tutorial:
// 1 one impossible thing with a number (82 years old, 100 m in 9 s)  2 start with the ending (cold open at the ribbon)
// 3 the viewer knows a secret (60 years of chasing the 5 AM jeepney)  4 one true fact (Newton's third law / starting blocks)
// 5 something small comes back (the flat cap). Plus: a hole to argue about (why the cane?), one main colour per scene (grade),
// a flat 2D eye close-up with the scene inside it, punch timing on the start (slow wind-up, 2-frame strike, world stops,
// slow fall), short shots that never repeat, and a hard QA rule: legs that run while the body doesn't move -> frame refused.
import { THREE, setLight, setCam, render, lerp, clamp, ss, follow, renderer, scene, sun, grade, hud, hudBegin, hudEnd, W, H } from './engine.js';
import { buildAll, CARS } from './world.js';
import { makeCast, hair, ponytail, bun, backCap, stripes, collar, skirt } from './cast.js';
import { POSE, pose, mixPose, feel, Stick, skeleton } from './stickman.js';
import { buildProps, hideSmall, P, SZ, FZ, setTimer } from './props.js';

buildAll(); buildProps();
const C = makeCast();
const X = (d) => new Stick({ waist: 0.3, sleeve: 0.35, shoes: '#2a2a2e', ...d });
Object.assign(C, {
  x1: X({ name: 'x1', h: 1.72, seed: 11, skin: '#b97c52', hairC: '#1a1410', shirt: '#3a6ab0', pants: '#2a2a30', acc: [hair('#1a1410', { spikes: 3 })] }),
  x2: X({ name: 'x2', h: 1.6, seed: 12, thick: 0.9, bodyW: 0.3, skin: '#e0b48c', hairC: '#1a1210', shirt: '#e07a3a', pants: '#e07a3a', shoes: '#7a3a2a', acc: [ponytail('#1a1210', '#2a6ab0'), hair('#1a1210', { line: 0.36 }), skirt('#e07a3a')] }),
  x3: X({ name: 'x3', h: 1.8, seed: 13, skin: '#c98e62', hairC: '#2a2420', shirt: '#f2f2ee', pants: '#3a3a3e', belt: '#1a1410', acc: [collar('#d8d8d4'), hair('#2a2420', { part: true, line: 0.5, back: 0.1 })] }),
  x4: X({ name: 'x4', h: 1.55, hunch: 8, seed: 14, thick: 0.9, bodyW: 0.34, skin: '#c48a60', hairC: '#d0d0cc', brow: '#d8d8d4', shirt: '#8a3a6a', pants: '#8a3a6a', acc: [bun('#d0d0cc'), hair('#d0d0cc', { line: 0.4 }), skirt('#8a3a6a')] }),
  x5: X({ name: 'x5', h: 1.25, headK: 1.25, seed: 15, thick: 0.92, bodyW: 0.3, skin: '#d9a67a', hairC: '#1a1410', shirt: '#e8c040', pants: '#3a5a9a', shoes: '#2a8a4a', acc: [hair('#1a1410', { messy: 3 })] }),
  x6: X({ name: 'x6', h: 1.68, seed: 16, skin: '#a8704a', hairC: '#121010', shirt: '#2a8a5a', pants: '#8a7a60', acc: [stripes('#f2e8c0'), hair('#121010', { line: 0.5 }), backCap('#c8282e')] }),
});
const qs = new URLSearchParams(location.search), QA_ONLY = qs.get('qa') === '1';
const sec = (s) => Math.round(s * 30);

// ---------------- light presets: one main colour per scene (light + grade) ----------------
const L = {
  race: { sunEl: 24, sunAz: 62, sunColor: '#ffd8a8', sunI: 3.7, top: '#3a6cb6', hor: '#f2dcb8', gnd: '#5a5040', haze: 0.9, clouds: 0.45, fog: '#e8d4b8', fogDensity: 0.005, exposure: 1.0, hemiI: 0.42, envI: 0.8, span: 26, g: ['#ffcf8a', 0.22] },
  morning: { sunEl: 30, sunAz: -60, sunColor: '#fff4e0', sunI: 3.4, top: '#4a86c8', hor: '#e4eee8', gnd: '#5a6050', haze: 0.7, clouds: 0.55, fog: '#d8e4e0', fogDensity: 0.005, exposure: 1.0, hemiI: 0.45, envI: 0.8, span: 20, g: ['#c8f0c0', 0.16] },
  dawn: { sunEl: 3, sunAz: 150, sunColor: '#ffb890', sunI: 1.6, top: '#16244e', hor: '#7a8ab8', gnd: '#202430', haze: 1, clouds: 0.35, fog: '#4a5a88', fogDensity: 0.014, exposure: 1.12, hemiI: 0.55, envI: 0.55, span: 26, g: ['#7a98ff', 0.4] },
  rain: { sunEl: 20, sunAz: 120, sunColor: '#c8d0d8', sunI: 0.9, top: '#5a6470', hor: '#9aa4ae', gnd: '#3a3e44', haze: 1, clouds: 1, fog: '#8a949e', fogDensity: 0.02, exposure: 1.25, hemiI: 0.7, envI: 0.6, span: 26, g: ['#b8c4cc', 0.3] },
  sunrise: { sunEl: 6, sunAz: 150, sunColor: '#ff9a7a', sunI: 2.8, top: '#5a4a8a', hor: '#ffb0a0', gnd: '#4a3a40', haze: 1, clouds: 0.5, fog: '#d8a0a0', fogDensity: 0.01, exposure: 1.1, hemiI: 0.45, envI: 0.6, span: 26, g: ['#ffb0c0', 0.25] },
  fog: { sunEl: 12, sunAz: 150, sunColor: '#e8eef0', sunI: 1.2, top: '#a8b4c0', hor: '#dde4e8', gnd: '#6a6e72', haze: 1, clouds: 0.8, fog: '#d0d8dc', fogDensity: 0.05, exposure: 1.1, hemiI: 0.8, envI: 0.6, span: 26, g: ['#e8f0ff', 0.15] },
};
let LK = {}; for (const k in L) { const { g, ...rest } = L[k]; LK[k] = rest; }
const focus = (F) => { const d = sun.position.clone().sub(sun.target.position); sun.target.position.set(...F); sun.position.copy(sun.target.position).add(d); };

// ---------------- race kinematics (race clock rc in seconds) ----------------
const ramp = (rc, vmax, tau) => (rc <= 0 ? 0 : vmax * (rc - tau * (1 - Math.exp(-rc / tau))));
const dLolo = (rc) => (rc <= 9 ? ramp(rc, 100 / (9 - 0.55), 0.55) : 100 + Math.min(1, rc - 9) * 11.83 - 5.9 * Math.min(1, rc - 9) ** 2);
const dJuan = (rc) => ramp(rc, 7.6, 0.7), dX1 = (rc) => ramp(rc, 6.8, 0.8), dX6 = (rc) => ramp(rc, 6.2, 0.8);
const LANE = { lolo: -0.7, juan: 0.7, x1: -2.1, x6: 2.1 }, STRIDE = { lolo: 3.0, juan: 3.6, x1: 3.3, x6: 3.2 };
const runSt = (who, d, o = {}) => ({ x: o.x ?? LANE[who], z: (o.z0 ?? SZ) - d, pose: d > 0.02 ? POSE.run((d / STRIDE[who]) % 1) : setPose(1), gait: d, dir: [0, -1], emo: 'determined', ...o.st });
const finishSt = (rc, nocap = true) => runSt('lolo', dLolo(rc), { st: { nocap, nocane: true, emo: 'determined' } });
const raceField = (rc, o = {}) => [['lolo', finishSt(rc, o.cap !== true)], ['juan', runSt('juan', dJuan(rc), { st: { emo: o.juanEmo || 'shocked' } })], ['x1', runSt('x1', dX1(rc), { st: { emo: 'tired' } })], ['x6', runSt('x6', dX6(rc), { st: { emo: 'worried' } })]];
// sprinter's set position (k: 0 ready .. 1 deep crouch) and the launch
const setPose = (k) => pose({ lean: lerp(30, 52, k), head: lerp(-18, -40, k), hpN: lerp(55, 78, k), knN: lerp(70, 108, k), anN: 12, hpF: lerp(-14, -24, k), knF: lerp(26, 42, k), anF: 16, shN: lerp(-20, -38, k), elN: 12, shF: lerp(10, -4, k), elF: 18, y: 0 });
const launchPose = () => pose({ lean: 46, head: -22, hpN: 82, knN: 74, anN: 10, hpF: -42, knF: 8, anF: 22, shN: 118, elN: 34, shF: -72, elF: 22, y: 0.08 });
const walkSt = (who, x, z0, d, dir = [0, -1], o = {}) => ({ x: x + dir[0] * d, z: z0 + dir[1] * d, pose: POSE.walk((d / 1.3) % 1), gait: d, dir, ...o });

// finish crowd on the far (left) sidewalk, looking up the course (+z)
const FINCROWD = (emo, ps) => [['maria', [-4.9, FZ + 4]], ['kiko', [-4.7, FZ + 6.5]], ['ana', [-5.4, FZ + 9]], ['x2', [-5.8, FZ + 2.6]], ['x3', [-6.0, FZ + 5.6]], ['x4', [-5.2, FZ + 11]], ['x5', [-4.6, FZ + 1.2]]]
  .map(([k, [x, z]], i) => [k, { x, z, pose: ps ? ps(i) : feel(emo, 0), emo, dir: [0, 1] }]);

// ---------------- props helpers ----------------
let camYawV = 0;
const hold = (prop, who, j = 'hdN', o = {}) => { const p = C[who].joint(j, o.front ?? 0.06); prop.position.set(p.x + (o.dx || 0), p.y + (o.dy ?? 0), p.z + (o.dz || 0)); prop.rotation.set(o.rx ?? 0, o.ry ?? camYawV + (C[who].face > 0 ? 0 : Math.PI), o.rz ?? 0); prop.visible = true; };
const headTop = (who) => { const p = C[who].joint('head', 0.02); return [p.x, p.y + C[who].J.L.hr * 0.75, p.z]; };
const capFly = (from, t, o = {}) => { const [x, y, z] = from, k = t; P.cap.position.set(x + (o.vx || 0) * k, y + (o.vy ?? 2.2) * k - 4.9 * k * k * (o.g ?? 0.35), z + (o.vz ?? 1.6) * k); P.cap.rotation.set(k * 5, k * 2, k * 7); P.cap.visible = true; };
const ribbon = (open) => P.ribbon.forEach((pv, i) => { const s = i ? 1 : -1; pv.rotation.set(0, -s * open * 1.3, s * open * 0.5); });
const dust = (c, k, freeze = false) => { P.dust.forEach((d, i) => { const a = (i / P.dust.length) * Math.PI * 2, r = 0.25 + 1.1 * k; d.position.set(c[0] + Math.cos(a) * r * 0.6, 0.12 + 0.25 * k * (0.5 + 0.5 * Math.sin(i * 7.1)), c[2] + Math.sin(a) * r);
  const s = 0.35 + 0.8 * k; d.scale.set(s, s, 1); d.material.opacity = 0.75 * (1 - 0.6 * k); d.visible = true; }); };

// ---------------- HUD drawings ----------------
const shadowText = (txt, x, y, px, col = '#fff', o = {}) => { hud.font = `${o.w || 900} ${px}px "Arial Black", Arial, sans-serif`; hud.textAlign = o.align || 'center'; hud.textBaseline = 'middle';
  hud.fillStyle = 'rgba(20,14,18,0.85)'; hud.fillText(txt, x + px * 0.06, y + px * 0.07); hud.fillStyle = col; hud.fillText(txt, x, y); };
const hudPause = () => { hud.fillStyle = 'rgba(255,255,255,0.92)'; hud.beginPath(); hud.roundRect(90, 170, 34, 110, 8); hud.roundRect(146, 170, 34, 110, 8); hud.fill(); shadowText('PAUSE', 210, 226, 54, '#fff', { align: 'left' }); };
const hudRewind = (f) => { hud.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = (f * 7) % 8; y < H; y += 8) hud.fillRect(0, y, W, 2);
  const jy = 6 * Math.sin(f * 1.7); hud.fillStyle = 'rgba(255,255,255,0.5)'; hud.fillRect(0, (f * 53) % H, W, 14);
  shadowText('◀◀', 540, 300 + jy, 120); shadowText('3 LINGGO BAGO NITO', 540, 430 + jy, 78); };
const hudCounter = (n) => { shadowText(n.toLocaleString('en-US'), 540, 380, 210, '#ffe27a'); shadowText('UMAGA', 540, 530, 90); };
const hudWatch = (s) => { hud.fillStyle = 'rgba(10,10,12,0.85)'; hud.beginPath(); hud.roundRect(330, 210, 420, 170, 30); hud.fill(); hud.strokeStyle = '#ff3a2a'; hud.lineWidth = 8; hud.stroke();
  hud.fillStyle = '#ff3a2a'; hud.font = '900 120px "Courier New", monospace'; hud.textAlign = 'center'; hud.textBaseline = 'middle'; hud.fillText(s.toFixed(2), 540, 285); hud.fillStyle = '#f6c23a'; hud.font = '800 30px Arial'; hud.fillText('SEGUNDO', 540, 356); };
const hudTag = (txt) => { hud.font = '900 50px "Arial Black", Arial'; const w = hud.measureText(txt).width + 80; hud.fillStyle = 'rgba(16,24,48,0.85)'; hud.beginPath(); hud.roundRect(540 - w / 2, 190, w, 96, 48); hud.fill(); hud.strokeStyle = '#2f8cff'; hud.lineWidth = 6; hud.stroke(); shadowText(txt, 540, 240, 50); };
// flat 2D eye (two tones + one ink line), iris punched out so the 3D scene shows inside it
const hudEye = (u) => { const cx = 540, cy = 930, ew = 530, eh = 285 - 55 * ss(u), ir = 265;
  const sk = hud.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#d49a6e'); sk.addColorStop(1, '#b07a50'); hud.fillStyle = sk; hud.fillRect(0, 0, W, H);
  const almond = () => { hud.beginPath(); hud.moveTo(cx - ew, cy); hud.quadraticCurveTo(cx, cy - eh * 2, cx + ew, cy); hud.quadraticCurveTo(cx, cy + eh * 1.55, cx - ew, cy); hud.closePath(); };
  almond(); hud.fillStyle = '#f6f2ea'; hud.fill(); hud.save(); almond(); hud.clip();
  hud.fillStyle = '#e6ddd0'; hud.fillRect(0, cy - eh * 2, W, eh * 0.9); // flat shade under the lid
  hud.globalCompositeOperation = 'destination-out'; hud.beginPath(); hud.arc(cx, cy, ir, 0, Math.PI * 2); hud.fill(); hud.globalCompositeOperation = 'source-over';
  const rim = hud.createRadialGradient(cx, cy, ir * 0.72, cx, cy, ir); rim.addColorStop(0, 'rgba(74,42,20,0)'); rim.addColorStop(1, 'rgba(60,32,14,0.85)'); hud.fillStyle = rim; hud.beginPath(); hud.arc(cx, cy, ir, 0, Math.PI * 2); hud.fill();
  hud.fillStyle = 'rgba(90,50,24,0.18)'; hud.beginPath(); hud.arc(cx, cy, ir, 0, Math.PI * 2); hud.fill();
  hud.lineWidth = 16; hud.strokeStyle = '#2a160a'; hud.beginPath(); hud.arc(cx, cy, ir, 0, Math.PI * 2); hud.stroke();
  hud.fillStyle = 'rgba(255,255,255,0.85)'; hud.beginPath(); hud.ellipse(cx + ir * 0.45, cy - ir * 0.45, 44, 30, -0.6, 0, Math.PI * 2); hud.fill(); hud.beginPath(); hud.arc(cx - ir * 0.4, cy + ir * 0.5, 14, 0, Math.PI * 2); hud.fill();
  // smug upper lid coming down
  const lid = cy - eh * 2 + (eh * 1.2) * ss(u) * 0.55 + eh * 0.25; hud.fillStyle = '#c48a5e'; hud.fillRect(0, 0, W, lid); hud.restore();
  hud.lineCap = 'round'; hud.lineJoin = 'round'; hud.strokeStyle = '#1a100a'; hud.lineWidth = 18; almond(); hud.stroke();
  hud.lineWidth = 26; hud.beginPath(); hud.moveTo(cx - ew, cy - 6); hud.quadraticCurveTo(cx, Math.max(lid, cy - eh * 1.2) - 10, cx + ew, cy - 6); hud.stroke();
  for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4, bx = cx + ew * 0.78 * Math.sin(a), by = cy - eh * 0.95 + Math.abs(a) * 60; hud.lineWidth = 12; hud.beginPath(); hud.moveTo(bx, by); hud.lineTo(bx + 20 * Math.sin(a), by - 42); hud.stroke(); }
  hud.fillStyle = '#1c1410'; hud.beginPath(); hud.moveTo(cx - ew * 1.05, cy - eh * 2.2); hud.quadraticCurveTo(cx, cy - eh * 2.9 + 40 * ss(u), cx + ew * 1.1, cy - eh * 2.45 + 60 * ss(u)); hud.lineTo(cx + ew * 1.1, cy - eh * 2.15 + 60 * ss(u)); hud.quadraticCurveTo(cx, cy - eh * 2.55 + 40 * ss(u), cx - ew * 1.05, cy - eh * 1.95); hud.fill(); };

// ---------------- shots: [start s, fn(t frames, f, len) -> { light, cast, cam, ... }] ----------------
const Z = (who) => C[who].root.position;
const SH = [
  // ===== 1. COLD OPEN at the ribbon (start with the ending), slow motion =====
  [0.0, (t) => { const rc = 8.5 + t * 0.0045; return { light: 'race', cast: [...raceField(rc), ...FINCROWD('shocked')], timer: rc,
    cam: { on: ['lolo', -0.4], move: 'arcR+craneDown', dist: 6.2, height: 0.4, yaw: 72, swing: 14, crane: 0.8, fov: 42 } }; }],
  [1.6, (t) => { const rc = 8.72 + t * 0.0012; return { light: 'race', cast: [...raceField(rc), ...FINCROWD('shocked')], timer: rc, cam: { target: [-4.55, 3.0, FZ + 2.2], move: 'push+arcL', dist: 2.4, height: -0.2, yaw: 96, swing: 12, fov: 40 } }; }],
  [3.1, (t) => { const rc = 8.774 + t * 0.0012; return { light: 'race', cast: raceField(rc), timer: rc, cam: { target: [LANE.lolo, 0.32, SZ - dLolo(rc)], move: 'arcL', dist: 1.9, height: -0.12, yaw: 112, swing: 18, fov: 44 } }; }],
  [4.9, (t) => { const rc = 8.84 + t * 0.0008; const p = SZ - dLolo(rc); return { light: 'race', cast: raceField(rc), timer: rc, cam: { target: [LANE.lolo + 0.2, 1.38, p - 0.1], move: 'push+craneDown', dist: 1.35, height: 0.05, yaw: 72, crane: 0.3, fov: 38 } }; }],
  [7.2, (t) => { const rc = 8.895 + t * 0.0006; return { light: 'race', cast: raceField(rc, { juanEmo: 'shocked' }), timer: rc, cam: { target: [LANE.juan, 1.45, SZ - dJuan(rc)], move: 'arcR+push', dist: 2.2, height: 0.0, yaw: 100, swing: 16, fov: 40 } }; }],
  [9.2, (t) => { const rc = 8.93 + t * 0.0005; return { light: 'race', cast: [...raceField(rc), ...FINCROWD('shocked')], timer: rc, cam: { on: ['lolo', -0.6, -0.6], move: 'orbit', dist: 3.2, height: 3.4, yaw: 125, swing: 12, fov: 42 } }; }],
  [10.3, (t) => { const rc = 8.946 + t * 0.0005; const p = SZ - dLolo(rc); return { light: 'race', cast: raceField(rc), timer: rc, cam: { target: [LANE.lolo + 0.15, 1.05, p - 0.35], move: 'push+arcR', dist: 1.5, height: 0.1, yaw: 95, swing: 12, fov: 40 } }; }],
  // ===== "Okay. Hinto muna." the world is frozen, the camera keeps moving =====
  [12.6, (t) => { const rc = 8.976; return { light: 'race', cast: [...raceField(rc), ...FINCROWD('shocked')], timer: rc, freeze: true, gradeK: ['#d8d8e0', 0.35], hud: hudPause,
    cam: { target: [LANE.lolo, 1.1, SZ - dLolo(rc)], move: 'orbit+pull', dist: 4.2, height: 0.5, yaw: 90, swing: 40, fov: 42 } }; }],
  // ===== rewind: "Tatlong linggo bago nito" =====
  [14.6, (t, f, len) => { const rc = 8.976 * (1 - ss(t / len)); return { light: 'race', cast: raceField(rc), timer: rc, gradeK: ['#a8b8d8', 0.45], hud: () => hudRewind(f),
    cam: { target: [-0.2, 1.1, SZ - (dLolo(rc) + dJuan(rc)) / 2], move: 'arcR', dist: 7, height: 2.4, yaw: 40, swing: 14, fov: 44, on: ['lolo', -0.5] } }; }],
  // ===== 3 weeks earlier: registration (morning, green) =====
  [16.8, (t) => ({ light: 'morning', cast: [['kiko', { x: 5.6, z: 11.6, pose: t > 40 ? POSE.point(t) : POSE.stand(t), emo: t > 40 ? 'joy' : 'surprised', dir: [1, 0] }], ['x2', { x: 5.2, z: 15.3, pose: POSE.stand(t), emo: 'happy', dir: [1, 0] }]],
    cam: { target: [6.3, 1.7, 13], move: 'arcL+pull', dist: 4.6, height: -0.2, yaw: -96, swing: 18, fov: 44 }, cars: true })],
  [19.2, (t) => ({ light: 'morning', cast: [], cam: { target: [5.4, 1.05, 12.65], move: 'push+arcR', dist: 1.45, height: 0.15, yaw: -66, swing: 14, fov: 38 }, cars: true })],
  [21.6, (t) => { const flex = t > 45; return { light: 'morning', cars: true, cast: [['juan', { x: 3.6, z: 12.2, pose: flex ? pose({ ...POSE.stand(t), shN: 92, elN: 125 + 8 * Math.sin(t * 0.3), shF: 85, elF: 130 }) : POSE.cheer(t), emo: 'proud', dir: [0, 1] }],
      ['maria', { x: 3.0, z: 14.4, pose: pose({ ...POSE.stand(t), shN: 60, elN: 90 + 25 * Math.sin(t * 0.8), shF: 55, elF: 95 }), emo: 'happy', dir: [0, -1] }], ['x5', { x: 4.3, z: 15.6, pose: POSE.cheer(t + 9), emo: 'joy', dir: [0, -1] }]],
    cam: { on: ['juan', -0.35, 0.6], move: 'arcR+craneUp', dist: 4.2, height: -0.1, yaw: -100, swing: 20, crane: 0.6, fov: 42 } }; }],
  [24.7, (t) => ({ light: 'morning', cars: true, cast: [['juan', { x: 3.6, z: 12.2, pose: pose({ ...POSE.stand(t), shN: 40, elN: 150, head: -6 }), emo: 'proud', talk: true, dir: [0, 1] }]],
    cam: { target: [3.6, 1.6, 12.3], move: 'push+arcL', dist: 1.35, height: -0.35, yaw: -62, swing: 14, fov: 38 } })],
  // ===== Lolo signs up. cane. the street laughs =====
  [26.5, (t) => { const d = t * 0.012; return { light: 'morning', cars: true, cast: [['lolo', walkSt('lolo', 4.6, 17.2, d, [0, -1], { emo: 'happy' })], ['ramon', { x: 6.05, z: 13.0, pose: POSE.stand(t), emo: 'neutral', dir: [-1, 0] }], ['juan', { x: 3.4, z: 11.6, pose: POSE.stand(t), emo: 'confused', dir: [0, 1] }]],
    cam: { target: [4.6, 1.2, 17.2 - d - 0.6], move: 'arcR', dist: 4.4, height: 0.2, yaw: -82, swing: 18, fov: 42 } }; }],
  [29.0, (t) => { const d = 0.9 + t * 0.012; return { light: 'morning', cars: true, cast: [['lolo', walkSt('lolo', 4.6, 17.2, d, [0, -1], { emo: 'happy' })]], cam: { on: ['lolo', -0.85, -0.15], move: 'arcL+push', dist: 1.7, height: -0.05, yaw: -95, swing: 18, fov: 42 } }; }],
  [30.8, (t) => ({ light: 'morning', cars: true, cast: [['lolo', { x: 4.7, z: 13.9, pose: POSE.stand(t), emo: 'happy', dir: [0, -1] }],
      ['juan', { x: 3.9, z: 12.9, pose: pose({ ...feel('laughing', t), shN: 80, elN: 10 }), emo: 'laughing', dir: [0, 1] }], ['ramon', { x: 6.05, z: 13.0, pose: feel('laughing', t + 5), emo: 'laughing', dir: [0, 1] }],
      ['maria', { x: 4.2, z: 15.2, pose: feel('laughing', t + 11), emo: 'laughing', dir: [0, -1] }], ['x1', { x: 5.4, z: 12.4, pose: feel('laughing', t + 3), emo: 'laughing', dir: [0, 1] }],
      ['x5', { x: 3.6, z: 14.6, pose: feel('laughing', t + 7), emo: 'laughing', dir: [0, -1] }], ['x3', { x: 5.8, z: 15.0, pose: feel('laughing', t + 13), emo: 'laughing', dir: [0, -1] }]],
    cam: { target: [4.6, 1.15, 13.9], move: 'orbit+pull', dist: 6.0, height: 0.5, yaw: -95, swing: 16, fov: 44 } })],
  // ===== the secret =====
  [32.9, (t) => ({ light: 'morning', cars: true, gradeK: ['#b8a8ff', 0.3], cast: [['lolo', { x: 4.6, z: 15.4, pose: pose({ ...POSE.stand(t), head: -4 }), emo: t > 25 ? 'proud' : 'happy', dir: [0, -1] }],
      ['juan', { x: 3.4, z: 12.2, pose: feel('laughing', t), emo: 'laughing', dir: [0, 1] }]],
    cam: { target: [4.6, 1.42, 15.35], move: 'push', dist: 1.7, height: 0.02, yaw: -100, fov: 38 } })],
  // ===== 60 years of dawns: the 5 AM jeepney never stops =====
  [35.5, (t, f) => { const T = f / 30, jz = 40 - 11.5 * (T - 35.5), wave = jz < 16; return { light: 'dawn', jeep: [0, jz],
    cast: [['lolo', { x: -4.3, z: 0, pose: wave ? POSE.wave(t) : POSE.stand(t), emo: wave ? 'happy' : 'neutral', dir: [0, 1] }]],
    cam: { on: ['lolo', -0.2, 0.6], move: 'arcR+craneDown', dist: 5.5, height: 0.3, yaw: 140, swing: 16, crane: 0.6, fov: 44 } }; }],
  [38.8, (t, f) => { const T = f / 30, jz = 40 - 11.5 * (T - 35.5) - 1.2 * (T - 38.8) ** 2, d = Math.max(0, T - 39.0) * 5.4; const run = d > 0;
    return { light: 'dawn', jeep: [0, jz], cast: [['lolo', run ? runSt('lolo', d, { x: -1.0, z0: 0, st: { emo: 'determined' } }) : { x: -4.3, z: 0, pose: POSE.wave(t), emo: 'surprised', dir: [0, -1] }]],
      cam: { target: [run ? -1.0 : -3.0, 1.2, -d - 1], move: 'arcL', dist: 6.5, height: 0.5, yaw: 88, swing: 16, fov: 44 } }; }],
  [41.0, (t, f) => { const T = f / 30, jz = 40 - 11.5 * (T - 35.5) - 1.2 * (T - 38.8) ** 2, d = (T - 39.0) * 5.4; return { light: 'dawn', jeep: [0, jz],
    cast: [['lolo', runSt('lolo', d, { x: -1.0, z0: 0, st: { emo: 'determined' } })]], cam: { on: ['lolo', -0.6, -2.5], move: 'craneUp+arcR', dist: 6.5, height: 4.2, yaw: 160, swing: 12, crane: 1.0, fov: 44 } }; }],
  // ===== montage: 21,900 mornings (each cut a different colour + angle) =====
  ...[['dawn', 168, 0.4, 3.2, 'push'], ['rain', 70, 2.2, 6.5, 'arcL'], ['sunrise', 96, 1.4, 1.6, 'arcR'], ['fog', 120, 0.6, 7, 'craneUp']].map(([lt, yaw, h, dist, mv], i) =>
    [43.3 + i * 0.72, (t, f) => { const d = 20 + i * 7 + t * 0.19, jz = -d - 9 - t * 0.12; return { light: lt, jeep: [0, jz], cast: [['lolo', runSt('lolo', d, { x: -1.0, z0: 0, st: { emo: i === 2 ? 'worried' : 'determined' } })]],
      hud: () => hudCounter(Math.round(21900 * ss(clamp((f / 30 - 43.3) / 2.7)))), cam: { target: [-1.0, i === 2 ? 1.4 : 1.0, -d], move: mv, dist, height: h, yaw, swing: 12, fov: 42 } }; }]),
  // ===== the cap flies off (slow motion) — remember it =====
  [46.4, (t) => { const d = 30 + t * 0.06, k = clamp((t - 18) / 30); return { light: 'dawn', jeep: [0, -d - 14], slow: true,
    cast: [['lolo', runSt('lolo', d, { x: -1.0, z0: 0, st: { emo: 'determined', nocap: t >= 18 } })]],
    props: () => { if (t >= 18) { const h = [-1.0, 1.56, -30 - 18 * 0.06]; capFly(h, (t - 18) / 30 * 0.6, { vy: 1.5, vz: 0.45, g: 0.25 }); } },
    cam: { on: ['lolo', 0.25, 0.3], move: 'arcR+pull', dist: 3.4, height: 0.1, yaw: 80, swing: 14, fov: 40 } }; }],
  [49.3, (t) => ({ light: 'dawn', jeep: [0, -60 - t * 0.35], cast: [['lolo', runSt('lolo', 40 + t * 0.18, { x: -1.0, z0: 0, st: { nocap: true } })]],
    props: () => { P.cap.position.set(-1.1, 0.035, -29.0); P.cap.rotation.set(0, 0.8, 0.12); P.cap.visible = true; }, cam: { target: [-1.1, 0.06, -29.0], move: 'push+arcL', dist: 1.0, height: 0.18, yaw: 150, swing: 16, fov: 40 } })],
  // ===== race day: they laugh, you can't wait (gold) =====
  [51.5, (t) => ({ light: 'race', cast: [['juan', { x: LANE.juan, z: SZ + 0.4, pose: pose({ ...feel('laughing', t), shN: 82, elN: 8 }), emo: 'laughing', face: -1 }], ['lolo', { x: LANE.lolo, z: SZ + 0.3, pose: POSE.stand(t), emo: 'neutral', dir: [0, -1] }],
      ['x1', { x: LANE.x1, z: SZ + 0.3, pose: feel('laughing', t + 4), emo: 'laughing', dir: [0, -1] }], ['ramon', { x: 4.5, z: SZ + 1.2, pose: feel('laughing', t + 9), emo: 'laughing', dir: [-1, 0] }]],
    cam: { target: [LANE.juan + 0.1, 1.5, SZ + 0.4], move: 'arcL+push', dist: 2.2, height: 0.0, yaw: 60, swing: 16, fov: 40 } })],
  [53.9, (t) => ({ light: 'race', cast: [['lolo', { x: LANE.lolo, z: SZ + 0.3, pose: pose({ ...POSE.stand(t), head: -6 }), emo: 'proud', dir: [0, -1] }], ['juan', { x: LANE.juan, z: SZ + 0.4, pose: feel('laughing', t), emo: 'laughing', dir: [0, -1] }]],
    cam: { target: [LANE.lolo, 1.3, SZ + 0.3], move: 'craneUp+arcR', dist: 2.6, height: -0.9, yaw: 115, swing: 14, crane: 0.7, fov: 42 } })],
  // ===== flat 2D eye close-up: Juan's eye, Lolo inside it =====
  [55.9, (t, f, len) => ({ light: 'race', cast: [['lolo', { x: LANE.lolo, z: SZ, pose: setPose(0.2 * ss(t / len)), emo: 'determined', dir: [0, -1], nocane: false }]], hud: () => hudEye(t / len),
    cam: { target: [LANE.lolo, 0.75, SZ], move: 'push', dist: 5.6, height: 0.2, yaw: 58, fov: 40 } })],
  // ===== the cane planted behind the foot =====
  [57.9, (t, f, len) => { const k = ss(clamp(t / 20)); return { light: 'race', cast: [['lolo', { x: LANE.lolo, z: SZ, pose: setPose(0.35 + 0.25 * k), emo: 'determined', dir: [0, -1], nocane: true, nocap: false }]], caneAt: { k },
    cam: { target: [LANE.lolo, 0.25, SZ + 0.55], move: 'arcR+push', dist: 1.5, height: 0.08, yaw: 70, swing: 16, fov: 40 } }; }],
  // ===== the one true fact: Newton's third law (cool blue "science" colour) =====
  [60.2, (t) => ({ light: 'race', gradeK: ['#a8c8ff', 0.3], hud: () => hudTag('IKATLONG BATAS NI NEWTON'), cast: [['lolo', { x: LANE.lolo, z: SZ, pose: setPose(0.6), emo: 'determined', dir: [0, -1], nocane: true }]], caneAt: { k: 1 },
    cam: { target: [LANE.lolo, 0.7, SZ + 0.2], move: 'arcL+pull', dist: 3.2, height: 0.3, yaw: 92, swing: 18, fov: 42 } })],
  [61.6, (t) => ({ light: 'race', gradeK: ['#a8c8ff', 0.3], hud: () => hudTag('IKATLONG BATAS NI NEWTON'), cast: [['lolo', { x: LANE.lolo, z: SZ, pose: setPose(0.6), emo: 'determined', dir: [0, -1], nocane: true }]], caneAt: { k: 1 },
    cam: { target: [LANE.lolo, 0.45, SZ + 0.1], move: 'craneDown+arcR', dist: 1.7, height: 0.4, yaw: 120, swing: 14, crane: 0.4, fov: 42 } })],
  [64.1, (t) => ({ light: 'race', gradeK: ['#a8c8ff', 0.3], hud: () => hudTag('IKATLONG BATAS NI NEWTON'), cast: [['lolo', { x: LANE.lolo, z: SZ, pose: setPose(0.6), emo: 'determined', dir: [0, -1], nocane: true }]], caneAt: { k: 1 }, arrows: { red: ss(clamp(t / 18)), blue: 0 },
    cam: { target: [LANE.lolo, 0.3, SZ + 0.6], move: 'push+arcL', dist: 2.3, height: 0.25, yaw: 72, swing: 12, fov: 42 } })],
  [65.9, (t) => ({ light: 'race', gradeK: ['#a8c8ff', 0.3], hud: () => hudTag('IKATLONG BATAS NI NEWTON'), cast: [['lolo', { x: LANE.lolo, z: SZ, pose: setPose(0.6), emo: 'determined', dir: [0, -1], nocane: true }]], caneAt: { k: 1 }, arrows: { red: 1, blue: ss(clamp(t / 18)) },
    cam: { target: [LANE.lolo, 0.45, SZ - 0.1], move: 'arcR+pull', dist: 2.7, height: 0.35, yaw: 104, swing: 16, fov: 42 } })],
  [68.6, (t) => ({ light: 'race', gradeK: ['#a8c8ff', 0.22], cast: [['lolo', { x: LANE.lolo, z: SZ, pose: setPose(0.6 + 0.1 * ss(t / 60)), emo: 'determined', dir: [0, -1], nocane: true }]], caneAt: { k: 1 },
    cam: { target: [LANE.lolo, 0.1, SZ + 0.55], move: 'orbit', dist: 1.0, height: 1.0, yaw: 60, swing: 30, fov: 42 } })],
  // ===== the wind-up: slow =====
  [70.7, (t, f, len) => { const k = 0.7 + 0.3 * ss(t / len); return { light: 'race', cast: [['lolo', { x: LANE.lolo, z: SZ, pose: setPose(k), emo: 'determined', dir: [0, -1], nocane: true }], ['juan', { x: LANE.juan, z: SZ, pose: setPose(k * 0.9), emo: 'determined', dir: [0, -1] }],
      ['x1', { x: LANE.x1, z: SZ, pose: setPose(0.6), emo: 'nervous', dir: [0, -1] }], ['x6', { x: LANE.x6, z: SZ, pose: setPose(0.6), emo: 'worried', dir: [0, -1] }], ['ramon', { x: 4.5, z: SZ + 1.0, pose: pose({ ...POSE.stand(t), shN: lerp(20, 165, ss(t / len)), elN: 10 }), emo: 'determined', dir: [-1, 0] }]],
    caneAt: { k: 1 }, pistol: true, cam: { target: [0.2, 0.7, SZ], move: 'craneDown+arcL', dist: 7.5, height: 0.8, yaw: 120, swing: 14, crane: 1.2, fov: 44 } }; }],
  [72.7, (t) => ({ light: 'race', cast: [['ramon', { x: 4.5, z: SZ + 1.0, pose: pose({ ...POSE.stand(t), shN: 165, elN: 10, head: -8 }), emo: 'determined', dir: [-1, 0] }]], pistol: true,
    cam: { target: [4.5, 2.0, SZ + 1.0], move: 'push', dist: 1.6, height: -0.5, yaw: 40, fov: 40 } })],
  // ===== BANG: 2-frame strike, the world stops, then it all comes down slowly =====
  [73.28, (t) => { const strike = t < 2, frozen = t >= 2 && t < 16, k = t < 16 ? 0 : (t - 16) / 30 * 0.15; const lp = t === 0 ? setPose(1) : t === 1 ? mixPose(setPose(1), launchPose(), 0.6) : launchPose();
    const dz = t === 0 ? 0 : t === 1 ? 0.35 : 0.9 + k * 6, at = [LANE.lolo, 0, SZ - dz];
    return { light: 'race', flash: t < 2 ? 1.8 - t * 0.4 : 1, freeze: frozen,
      cast: [['lolo', { x: at[0], z: at[2], pose: lp, emo: 'furious', dir: [0, -1], nocane: true, nocap: t >= 1 }], ['juan', { x: LANE.juan, z: SZ - k * 2, pose: setPose(0.9), emo: 'shocked', dir: [0, -1] }]],
      caneAt: { k: 1, shake: t >= 1 ? 1 : 0 }, dust: t >= 1 ? [[LANE.lolo, 0, SZ + 0.1], t < 16 ? 0.25 : 0.25 + k * 2] : null,
      props: () => { if (t >= 1) capFly([at[0], 1.25, at[2] + 0.1], 0.08 + k * 0.5, { vy: 2.6, vz: 1.2, g: 0.15 }); },
      cam: { target: [LANE.lolo, 0.8, SZ - 1.35], move: 'arcR', dist: 3.9, height: 0.15, yaw: -78, swing: 10, fov: 44 } }; }],
  // ===== 2 s ... 5 s (race clock on screen) =====
  [74.0, (t) => { const rc = 1.6 + 1.45 * t / 30; return { light: 'race', cast: raceField(rc, { juanEmo: 'shocked' }), hud: () => hudWatch(rc), cam: { on: ['lolo', -0.3], move: 'arcL', dist: 5.0, height: 0.3, yaw: 90, swing: 14, fov: 44 } }; }],
  [75.0, (t) => { const rc = 3.05 + 1.45 * t / 30; return { light: 'race', cast: raceField(rc), hud: () => hudWatch(rc), cam: { target: [0, 0.6, SZ - (dLolo(rc) * 0.62 + dJuan(rc) * 0.38)], move: 'orbit', dist: 9, height: 8.5, yaw: 150, swing: 10, fov: 46 } }; }],
  [76.0, (t) => { const rc = 4.5 + 1.45 * t / 30; return { light: 'race', cast: raceField(rc, { juanEmo: 'shocked' }), hud: () => hudWatch(rc), cam: { target: [LANE.juan, 1.5, SZ - dJuan(rc)], move: 'push+arcR', dist: 1.7, height: 0.05, yaw: 62, swing: 12, fov: 40 } }; }],
  [77.0, (t) => { const rc = 5.95 + 1.45 * t / 30; return { light: 'race', cast: [...raceField(rc), ...FINCROWD('shocked')], hud: () => hudWatch(rc), timer: rc, cam: { target: [-4.9, 1.5, FZ + 5], move: 'arcR+craneUp', dist: 4.5, height: 0.1, yaw: 205, swing: 16, crane: 0.5, fov: 44 } }; }],
  // ===== back to the beginning: the step, the ribbon, 9.00 =====
  [78.1, (t, f, len) => { const rc = 8.976 + 0.012 * t / len; return { light: 'race', cast: [...raceField(rc), ...FINCROWD('shocked')], timer: rc, cam: { target: [LANE.lolo, 1.1, SZ - dLolo(rc)], move: 'craneUp+arcL', dist: 5, height: -0.4, yaw: 128, swing: 14, crane: 1, fov: 42 } }; }],
  [80.2, (t) => { const rc = 8.988 + t * 0.0009; const p = SZ - dLolo(rc), open = clamp((FZ - p + 0.15) / 0.8); return { light: 'race', cast: raceField(rc), timer: rc, ribbon: open,
    cam: { target: [LANE.lolo + 0.3, 1.05, FZ + 0.1], move: 'arcR', dist: 1.9, height: 0.05, yaw: 84, swing: 22, fov: 42 } }; }],
  [81.5, (t) => { const rc = 9.023 + t * 0.002; return { light: 'race', cast: raceField(rc), timer: 9.0, ribbon: 1, flash: 1 + 0.6 * clamp(1 - t / 8), cam: { target: [-4.55, 3.0, FZ + 2.2], move: 'push+arcR', dist: 2.0, height: 0.15, yaw: 74, swing: 12, fov: 40 } }; }],
  // ===== the cap comes back =====
  [82.9, (t, f, len) => ({ light: 'race', cast: [], timer: 9.0, ribbon: 1, props: () => { P.cap.position.set(-0.75, lerp(9, 5, t / len), FZ - 6); P.cap.rotation.set(t * 0.12, t * 0.05, t * 0.09); P.cap.visible = true; },
    cam: { target: [-0.75, lerp(8.75, 5.15, t / len), FZ - 6], move: 'arcL', dist: 1.1, height: -0.9, yaw: 80, swing: 20, fov: 44 } })],
  [84.1, (t, f, len) => { const u = t / len, rc = 9 + 1; return { light: 'race', timer: 9.0, ribbon: 1, cast: [['lolo', { x: LANE.lolo, z: SZ - dLolo(rc), pose: pose({ ...POSE.stand(t), shN: lerp(20, 165, ss(clamp(u * 1.6))), elN: 12, head: -24 }), emo: u > 0.5 ? 'happy' : 'surprised', lookUp: true, dir: [0, 1], nocap: true, nocane: true }],
      ['juan', { x: LANE.juan + 0.4, z: SZ - dLolo(rc) + 3.5, pose: feel('tired', t), emo: 'tired', dir: [0, -1] }]],
    props: () => { P.cap.position.set(-0.75 + 0.1, lerp(4.6, 2.15, u), SZ - dLolo(10) - 0.05); P.cap.rotation.set(t * 0.1, 0.4, t * 0.07); P.cap.visible = true; },
    cam: { target: [LANE.lolo, 1.6, SZ - dLolo(10)], move: 'craneUp+arcR', dist: 3.4, height: -0.3, yaw: 84, swing: 16, crane: 0.6, fov: 44 } }; }],
  [86.9, (t) => { const caught = t >= 14, on = t >= 26, z = SZ - dLolo(10); return { light: 'race', timer: 9.0, ribbon: 1,
    cast: [['lolo', { x: LANE.lolo, z, pose: on ? feel('joy', t) : pose({ ...POSE.stand(t), shN: caught ? lerp(165, 150, clamp((t - 14) / 12)) : 165, elN: caught ? lerp(12, 120, clamp((t - 14) / 12)) : 12, head: -18 }), emo: caught ? 'joy' : 'happy', dir: [0, 1], nocap: !on, nocane: true }],
      ...FINCROWD('joy', (i) => (i % 2 ? POSE.cheer(t + i * 5) : POSE.jump(((t + i * 9) % 26) / 26))).map(([k, s]) => [k, { ...s, z: s.z - 8, x: s.x + 1.2 }])],
    props: () => { if (!on) { if (caught) hold(P.cap, 'lolo', 'hdN', { dy: 0.04 }); else { P.cap.position.set(-0.65, lerp(2.15, 1.7, t / 14), z - 0.05); P.cap.rotation.set(0, 0.4, 0); P.cap.visible = true; } } },
    cam: { target: [LANE.lolo - 0.6, 1.25, z + 0.9], move: 'orbit+pull', dist: 4.8, height: 0.3, yaw: 70, swing: 18, fov: 44 } }; }],
  // ===== the hole to argue about: why the cane? =====
  [88.3, (t) => { const z = SZ - dLolo(10), give = t < 26, d = Math.max(0, t - 26) * 0.012; return { light: 'race', timer: 9.0, ribbon: 1,
    cast: [['lolo', give ? { x: LANE.lolo, z, pose: pose({ ...POSE.stand(t), shN: 40, elN: 30 }), emo: 'happy', dir: [0, 1], nocane: true } : walkSt('lolo', LANE.lolo, z, d, [0, -1], { emo: 'proud' })],
      ['kiko', give ? { x: LANE.lolo + 0.05, z: z + 0.75, pose: pose({ ...POSE.stand(t), shN: 70, elN: 20 }), emo: 'joy', dir: [0, -1] } : { x: LANE.lolo + 0.05, z: z + 0.75, pose: feel('confused', t), emo: 'confused', dir: [0, -1] }]],
    props: () => { if (give) hold(P.cane, 'kiko', 'hdN', { dy: -0.5, rz: 0 }); },
    cam: { target: [LANE.lolo, 1.0, z + 0.45], move: 'arcL+craneDown', dist: 3.0, height: 0.2, yaw: 96, swing: 16, crane: 0.5, fov: 42 } }; }],
  [90.7, (t) => { const z = SZ - dLolo(10), d = 0.4 + t * 0.012; return { light: 'race', cast: [['lolo', walkSt('lolo', LANE.lolo, z, d, [0, -1], { emo: t > 25 ? 'proud' : 'neutral' })]],
    cam: { on: ['lolo', -0.6, -0.1], move: 'push+arcR', dist: 2.3, height: 0.2, yaw: -80, swing: 14, fov: 40 } }; }],
  [92.4, (t) => ({ light: 'race', timer: 9.0, ribbon: 1, cast: [['juan', { x: 1.0, z: FZ - 4, pose: feel('confused', t), emo: 'confused', dir: [-1, -1] }], ['maria', { x: -0.4, z: FZ - 3.2, pose: feel('confused', t + 6), emo: 'confused', dir: [0, -1] }],
      ['ramon', { x: 2.2, z: FZ - 3.0, pose: feel('thinking', t), emo: 'thinking', dir: [-1, -1] }], ['kiko', { x: 0.2, z: FZ - 2.2, pose: feel('confused', t + 3), emo: 'confused', dir: [0, -1] }]],
    cam: { target: [0.8, 1.3, FZ - 3.2], move: 'arcR+pull', dist: 4.6, height: 0.2, yaw: 150, swing: 18, fov: 44 } })],
  // ===== the answer: the jeepney still doesn't stop =====
  [93.7, (t, f) => { const T = f / 30, jz = 30 - 11 * (T - 93.7); return { light: 'dawn', jeep: [0, jz], cast: [['lolo', { x: -4.3, z: 0, pose: pose({ ...POSE.stand(t), shN: 40, elN: 60 }), emo: T > 94.8 ? 'thinking' : 'neutral', dir: [0, 1] }]],
    cam: { target: [-4.2, 1.35, 0], move: 'push+arcL', dist: 2.4, height: 0.05, yaw: 120, swing: 14, fov: 40 } }; }],
  [95.8, (t, f) => { const T = f / 30, jz = 30 - 11 * (T - 93.7) - 0.6 * (T - 95.8) ** 2, go = T >= 96.4, d = go ? 6 * (T - 96.4) ** 2 + 2 * (T - 96.4) : 0, capT = (T - 96.6);
    return { light: 'dawn', jeep: [0, jz], fadeOut: true,
      cast: [['lolo', go ? runSt('lolo', d, { x: -1.0, z0: 0, st: { emo: 'determined', nocap: capT > 0 && capT < 0.9 } }) : { x: -4.3, z: 0, pose: POSE.stand(t), emo: 'determined', dir: [0, -1] }]],
      props: () => { if (capT > 0 && capT < 0.55) { const p = C.lolo.root.position; capFly([p.x, 1.6, p.z + 0.3], capT * 0.5, { vy: 1.2, vz: 0.4, vx: 0, g: 0.3 }); } else if (capT >= 0.55 && capT < 0.9) hold(P.cap, 'lolo', 'hdN', { dy: 0.04 }); },
      cam: { target: [go ? -1.0 : -2.5, 1.1, go ? -d + 1 : -1], move: 'arcR', dist: 5.6, height: 0.6, yaw: 92, swing: 14, fov: 44 } }; }],
];
export const TOTAL = sec(100.0);
const starts = SH.map((s) => sec(s[0]));

// ---------------- QA: running legs must move the body (the tutorial's rule) ----------------
window.QA = [];
const gaitMem = {};

window.renderFrame = (f) => {
  let i = 0; while (i + 1 < SH.length && starts[i + 1] <= f) i++;
  const a = starts[i], fn = SH[i][1], end = i + 1 < SH.length ? starts[i + 1] : TOTAL, t = f - a, sc = fn(t, f, end - a);
  hideSmall(); ribbon(sc.ribbon || 0);
  if (sc.cam.on) { const [who, dy = 0, dz = 0] = sc.cam.on, s = (sc.cast.find((c) => c[0] === who) || [])[1]; if (s) { const sy = s.y ?? (Math.abs(s.x) > 4.05 ? 0.15 : 0); sc.cam.target = [s.x, sy + skeleton(s.pose, C[who].def).head[1] + dy, s.z + dz]; } }
  const cam = follow({ ...sc.cam, t, len: end - a, seed: i }); setCam(cam); camYawV = Math.atan2(cam.pos[0] - cam.look[0], cam.pos[2] - cam.look[2]);
  setLight(LK[sc.light]); const g = sc.gradeK || L[sc.light].g; grade(g[0], g[1]);
  CARS.forEach((c) => (c.visible = !!sc.cars)); P.jeep.visible = !!sc.jeep; if (sc.jeep) { P.jeep.position.set(sc.jeep[0], 0, sc.jeep[1]); P.wheels.forEach((w) => (w.rotation.x = -sc.jeep[1] / 0.38)); }
  P.course.visible = sc.light !== 'dawn' && !['rain', 'sunrise', 'fog'].includes(sc.light); P.reg.visible = sc.light === 'morning';
  if (sc.timer != null) setTimer(Math.min(sc.timer, 9.0));
  const on = new Set();
  for (const [k, st] of sc.cast) { C[k].update({ y: Math.abs(st.x) > 4.05 ? 0.15 : 0, ...st, t: sc.freeze ? a : f }); on.add(k);
    if (st.gait != null) { const m = gaitMem[k], p = [st.x, st.z];
      if (m && m.i === i && m.f === f - 1) { const dg = Math.abs(st.gait - m.g), dp = Math.hypot(p[0] - m.p[0], p[1] - m.p[1]); if (dg > 0.004 && dp < 0.6 * dg) window.QA.push(`f${f} ${k}: legs ran ${dg.toFixed(3)} m but body moved ${dp.toFixed(3)} m`); }
      gaitMem[k] = { i, f, g: st.gait, p }; } }
  for (const k in C) if (!on.has(k)) C[k].update({ visible: false });
  // the cane planted behind Lolo's back foot
  if (sc.caneAt) { const ft = C.lolo.joint('anF', 0.0), k = sc.caneAt.k; P.cane.position.set(ft.x, 0, ft.z + 0.16 + (1 - k) * 0.05); P.cane.rotation.set(0.35 + 0.05 * (sc.caneAt.shake ? Math.sin(f * 2.3) * Math.exp(-(f - sec(73.28)) / 12) : 0), camYawV + Math.PI / 2, 0); P.cane.position.y = (1 - k) * 0.4; P.cane.visible = true; }
  if (sc.arrows) { const ft = C.lolo.joint('anF', 0.25); P.arRed.position.set(ft.x, 0.06, ft.z); P.arRed.rotation.set(Math.PI / 2, 0, 0); P.arRed.userData.set(0.9 * sc.arrows.red); P.arRed.visible = sc.arrows.red > 0.01;
    P.lbRed.position.set(ft.x, 0.3, ft.z + 0.42); P.lbRed.visible = sc.arrows.red > 0.6; P.lbRed.material.opacity = clamp((sc.arrows.red - 0.6) / 0.3);
    P.arBlue.position.set(ft.x, 0.1, ft.z); P.arBlue.rotation.set(-Math.PI / 2 + 0.35, 0, 0); P.arBlue.userData.set(1.0 * sc.arrows.blue); P.arBlue.visible = sc.arrows.blue > 0.01;
    P.lbBlue.position.set(ft.x, 0.62, ft.z - 0.45); P.lbBlue.visible = sc.arrows.blue > 0.6; P.lbBlue.material.opacity = clamp((sc.arrows.blue - 0.6) / 0.3); }
  if (sc.pistol) hold(P.pistol, 'ramon', 'hdN', { dy: 0.04, rz: 1.2 });
  if (sc.dust) dust(sc.dust[0], sc.dust[1]);
  if (f >= sec(73.28) && f < sec(73.28) + 14) { const p = C.ramon.root.position; P.smoke.position.set(4.5, 2.5, SZ + 1.0); const k = (f - sec(73.28)) / 14; P.smoke.scale.setScalar(0.3 + k * 0.8); P.smoke.material.opacity = 0.9 * (1 - k); P.smoke.visible = true; }
  if (sc.props) sc.props();
  focus([C.lolo.root.visible ? C.lolo.root.position.x : cam.look[0], 0, C.lolo.root.visible ? C.lolo.root.position.z : cam.look[2]]);
  hudBegin(); if (sc.hud) sc.hud(); hudEnd(!!sc.hud);
  let ex = renderer.toneMappingExposure; ex *= clamp(f / 12) * (sc.flash || 1); if (sc.fadeOut) ex *= clamp((TOTAL - f) / 30); renderer.toneMappingExposure = ex;
  if (window.QA.length && !QA_ONLY) throw new Error('QA refused frame: ' + window.QA[0]);
  if (!QA_ONLY) render(f); return true;
};
window.TOTAL = TOTAL;
window.ready = true;
