// 2D stick figures that live in the 3D world.
// Each actor is a camera-facing card redrawn every frame from a 2D skeleton (forward kinematics, real body
// proportions), plus an invisible sun-facing twin that casts a proper shadow and a soft contact shadow at the feet.
import { THREE, scene, camera, sun, lerp } from './engine.js';

const D = Math.PI / 180;
const CW = 1024; // canvas px (square)

// ---------------- poses ----------------
// angles in degrees. lean: torso from vertical (+ forward). head: extra head tilt.
// arms: sh = shoulder angle from straight down (+ forward), el = elbow bend (+ forearm folds forward/up).
// legs: hp = hip angle from straight down (+ forward), kn = knee bend (+ shin folds back), an = ankle (+ toes up).
// N = near side (towards camera), F = far side. y = extra lift (m), sitH = hip height when seated (no foot grounding).
const P0 = { lean: 0, head: 0, shN: 6, elN: 8, shF: -4, elF: 8, hpN: 3, knN: 3, anN: 0, hpF: -3, knF: 3, anF: 0, y: 0 };
export const pose = (o) => ({ ...P0, ...o });
export const mixPose = (a, b, k) => { const o = {}; for (const key in P0) o[key] = lerp(a[key] ?? P0[key], b[key] ?? P0[key], k); o.sitH = k < 0.5 ? a.sitH : b.sitH; return o; };

const S = Math.sin, Cs = Math.cos, pos = (x) => Math.max(0, x);
export const POSE = {
  stand: (t = 0) => pose({ head: 1.5 * S(t * 0.05), shN: 5 + 1.5 * S(t * 0.07), shF: -3 - 1.5 * S(t * 0.07), lean: 0.8 * S(t * 0.04) }),
  walk: (ph) => { const a = ph * 2 * Math.PI; return pose({ lean: 4, head: -2,
    hpN: 22 * S(a), knN: 6 + 52 * pos(Cs(a)) ** 1.5, anN: 10 * pos(Cs(a)) - 6 * pos(-Cs(a)),
    hpF: 22 * S(a + Math.PI), knF: 6 + 52 * pos(Cs(a + Math.PI)) ** 1.5, anF: 10 * pos(Cs(a + Math.PI)) - 6 * pos(-Cs(a + Math.PI)),
    shN: -20 * S(a), elN: 14 + 14 * pos(-S(a)), shF: -20 * S(a + Math.PI), elF: 14 + 14 * pos(-S(a + Math.PI)) }); },
  run: (ph) => { const a = ph * 2 * Math.PI; return pose({ lean: 13, head: -8, y: 0.05 * Math.abs(S(a)),
    hpN: 38 * S(a) + 8, knN: 14 + 95 * pos(Cs(a)) ** 1.2, anN: 12 * pos(Cs(a)), hpF: 38 * S(a + Math.PI) + 8, knF: 14 + 95 * pos(Cs(a + Math.PI)) ** 1.2, anF: 12 * pos(Cs(a + Math.PI)),
    shN: -48 * S(a), elN: 88, shF: -48 * S(a + Math.PI), elF: 88 }); },
  wave: (t) => pose({ head: 4, shN: 150, elN: 25 + 30 * S(t * 0.45), shF: -4, elF: 10 }),
  point: (t = 0) => pose({ lean: 3, shN: 88, elN: 2, shF: -6, elF: 30, head: 1 * S(t * 0.05) }),
  think: (t = 0) => pose({ head: 10, lean: 2, shN: 22, elN: 140, shF: 30, elF: 95, hpN: 2, hpF: -6, knF: 10 }),
  cheer: (t) => pose({ head: -12, shN: 168 + 6 * S(t * 0.5), elN: 10, shF: 160 - 6 * S(t * 0.5), elF: 14, y: 0.12 * Math.abs(S(t * 0.25)), knN: 10, knF: 10 }),
  shrug: () => pose({ head: -6, shN: 40, elN: 110, shF: 30, elF: 110 }),
  talk: (t) => pose({ head: 3 * S(t * 0.2), shN: 30 + 15 * S(t * 0.13), elN: 70 + 20 * S(t * 0.17), shF: -2, elF: 12, lean: 1.5 * S(t * 0.07) }),
  sit: (t = 0) => pose({ lean: -4, head: 2 * S(t * 0.05), hpN: 88, knN: 88, hpF: 84, knF: 92, shN: 28, elN: 40, shF: 22, elF: 44, sitH: 0.46 }),
  jump: (ph) => { const air = S(Math.PI * ph); return pose({ y: 0.6 * air, lean: 6, hpN: 30 * air, knN: 70 * air, hpF: 10 * air, knF: 90 * air, shN: 150 * air, elN: 20, shF: 120 * air, elF: 20, head: -10 * air }); },
  fall: () => pose({ lean: -70, head: 20, hpN: 40, knN: 30, hpF: 70, knF: 10, shN: 150, elN: 20, shF: 110, elF: 40 }),
};

// ---------------- skeleton ----------------
const dir = (a) => [Math.sin(a * D), -Math.cos(a * D)];
const add = (p, a, L) => { const d = dir(a); return [p[0] + d[0] * L, p[1] + d[1] * L]; };
/** joints in metres, x forward, y up; hips at origin before grounding */
export const skeleton = (p, B) => {
  const k = B.h / 1.75, L = { th: 0.41 * k, sh: 0.4 * k, an: 0.06 * k, to: 0.46 * k, ne: 0.05 * k, hr: 0.155 * k * (B.headK || 1), ua: 0.3 * k, fa: 0.27 * k, ft: 0.11 * k };
  const lean = p.lean + (B.hunch || 0), J = { L };
  J.hip = [0, 0];
  const up = (a) => [Math.sin(a * D), Math.cos(a * D)];
  const u = up(lean); J.neck = [u[0] * L.to, u[1] * L.to]; J.chest = [u[0] * L.to * 0.55, u[1] * L.to * 0.55];
  const hu = up(lean + p.head + (B.hunch || 0) * 0.6); J.head = [J.neck[0] + hu[0] * (L.ne + L.hr), J.neck[1] + hu[1] * (L.ne + L.hr)];
  J.sho = [J.neck[0] - u[0] * 0.07 * k, J.neck[1] - u[1] * 0.07 * k];
  for (const s of ['N', 'F']) {
    const sh = p['sh' + s] + lean, el = add(J.sho, sh, L.ua), hd = add(el, sh + p['el' + s], L.fa);
    const hp = p['hp' + s], kn = add(J.hip, hp, L.th), sa = hp - p['kn' + s], an = add(kn, sa, L.sh), ft = add(an, sa + 90 - p['an' + s], L.ft);
    Object.assign(J, { ['el' + s]: el, ['hd' + s]: hd, ['kn' + s]: kn, ['an' + s]: an, ['ft' + s]: ft, ['handA' + s]: sh + p['el' + s] });
  }
  // grounding: lowest foot point touches y = 0 (or seated at sitH)
  const low = Math.min(J.anN[1], J.anF[1], J.ftN[1], J.ftF[1]) - 0.012 * k;
  const dy = p.sitH != null ? p.sitH * k : -low; const dyy = dy + (p.y || 0);
  for (const key in J) if (Array.isArray(J[key])) J[key] = [J[key][0], J[key][1] + dyy];
  return J;
};

// ---------------- actor ----------------
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,0.75)'); r.addColorStop(0.5, 'rgba(0,0,0,0.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();

export class Stick {
  /** def: { name, h, thick, ink, headK, hunch, acc: [{layer:'back'|'body'|'front', draw(g, J, px, k)}] } */
  constructor(def) {
    this.def = { h: 1.75, thick: 1, ink: '#0c0c0e', ...def };
    this.size = this.def.h * 1.45; // card is size x size metres, ground at 5% from the bottom
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = CW; this.g = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(this.size, this.size); geo.translate(0, this.size * 0.45, 0);
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, color: '#a8a8a8', alphaTest: 0.45, roughness: 0.6, metalness: 0, side: THREE.DoubleSide });
    this.card = new THREE.Mesh(geo, this.mat); this.card.castShadow = false; this.card.receiveShadow = false;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.45, side: THREE.DoubleSide });
    this.caster = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    this.caster.customDepthMaterial = depth; this.caster.castShadow = true;
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 2;
    this.root = new THREE.Group(); this.root.add(this.card, this.caster, this.blob); scene.add(this.root);
  }
  /** s = { x, y, z, pose, face: +1 right / -1 left on screen, or dir: [dx,dz] world heading, t (frame), visible } */
  update(s) {
    this.root.visible = s.visible !== false; if (!this.root.visible) return;
    const y = s.y || 0; this.root.position.set(s.x, y, s.z);
    const yaw = Math.atan2(camera.position.x - s.x, camera.position.z - s.z); this.card.rotation.y = yaw;
    const sd = sun.position.clone().sub(sun.target.position); this.caster.rotation.y = Math.atan2(sd.x, sd.z);
    let face = s.face ?? 1;
    if (s.dir) { const r = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0); face = Math.sign(s.dir[0] * r.x + s.dir[1] * r.z) || 1; }
    const J = skeleton(s.pose, this.def); this.J = J; this.face = face; this.yaw = yaw; this.draw(J, face, s.t || 0, s);
    const spread = Math.abs(J.ftN[0] - J.ftF[0]) + 0.35, k = this.def.h / 1.75;
    this.blob.scale.set(spread * k + 0.1, 0.42 * k, 1); this.blob.position.y = 0.006; this.blob.material.opacity = 1 - Math.min(0.85, (s.pose.y || 0) * 1.6);
  }
  /** world position of a joint (e.g. 'hdN' near hand), nudged toward the camera by `front` metres */
  joint(name, front = 0.04) { const j = this.J[name], c = Math.cos(this.yaw), sn = Math.sin(this.yaw), p = this.root.position;
    return new THREE.Vector3(p.x + c * this.face * j[0] + sn * front, p.y + j[1], p.z - sn * this.face * j[0] + c * front); }
  draw(J, face, t, st = {}) {
    const g = this.g, d = this.def, px = CW / this.size, k = d.h / 1.75;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CW);
    g.setTransform(face * px, 0, 0, -px, CW / 2, CW * 0.95); // metres, y up, mirrored by facing
    const w = 0.042 * d.thick * k, ink = d.ink, far = '#2a2a2f', OL = 'rgba(20,14,10,0.85)', ol = 0.006 * k;
    const line = (pts, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
    const sheen = (pts, lw) => { g.save(); g.translate(-lw * 0.18, lw * 0.18); line(pts, 'rgba(255,255,255,0.13)', lw * 0.28); g.restore(); };
    const dot = (p, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], r, 0, Math.PI * 2); g.fill(); };
    const ell = (x, y, rx, ry, fill, stroke, lw, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
    const H = { w, ink, k, t, line, dot, ell, OL, ol, st, def: d };
    const acc = (layer) => { for (const a of d.acc || []) if (a.layer === layer) { g.save(); a.draw(g, J, H); g.restore(); } };
    const shoe = (s, col) => { const a = J['an' + s], f = J['ft' + s], dx = f[0] - a[0], dy = f[1] - a[1], ang = Math.atan2(dy, dx);
      g.save(); g.translate(a[0] + dx * 0.45, a[1] + dy * 0.45 + 0.012 * k); g.rotate(ang); ell(0, 0, 0.085 * k, 0.034 * k, col, OL, ol); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-0.06 * k, 0.005 * k, 0.1 * k, 0.008 * k); g.restore(); };
    const leg = (s, col) => { line([J.hip, J['kn' + s], J['an' + s]], col, w * 1.05); sheen([J.hip, J['kn' + s], J['an' + s]], w); shoe(s, s === 'F' ? shadeC(d.shoes || '#3a3a3a', 0.75) : (d.shoes || '#3a3a3a')); };
    const arm = (s, col) => { line([J.sho, J['el' + s], J['hd' + s]], col, w * 0.92); sheen([J.sho, J['el' + s], J['hd' + s]], w * 0.92); dot(J['hd' + s], w * 0.95, s === 'F' ? shadeC(d.skin, 0.8) : d.skin); };
    acc('back');
    arm('F', far);
    if (d.sleeve) { const e = J.elF; line([J.sho, [lerp(J.sho[0], e[0], d.sleeve), lerp(J.sho[1], e[1], d.sleeve)]], shadeC(d.sleeveC || d.shirt, 0.75), 0.1 * k); } leg('F', far); leg('N', ink);
    // ---- round body: shirt on top, pants band below, soft shading ----
    const hp = J.hip, nk = J.neck, ax = Math.atan2(nk[0] - hp[0], nk[1] - hp[1]), len = Math.hypot(nk[0] - hp[0], nk[1] - hp[1]) + 0.12 * k, bw = (d.bodyW || 0.36) * k * 1.08;
    const mx = (hp[0] + nk[0]) / 2 - Math.sin(ax) * 0.03 * k, my = (hp[1] + nk[1]) / 2 - Math.cos(ax) * 0.03 * k;
    g.save(); g.translate(mx, my); g.rotate(-ax);
    const bodyPath = () => { g.beginPath(); g.ellipse(0, 0, bw / 2, len / 2, 0, 0, Math.PI * 2); };
    bodyPath(); g.fillStyle = d.shirt || '#888'; g.fill(); g.save(); bodyPath(); g.clip();
    H.bw = bw; H.len = len; const wy = -len / 2 + len * (d.waist ?? 0.3); g.fillStyle = d.pants || '#334'; g.fillRect(-bw, -len, bw * 2, wy + len); acc('bodyClip');
    const sg = g.createLinearGradient(-bw / 2, len / 2, bw / 2, -len / 2); sg.addColorStop(0, 'rgba(255,255,255,0.22)'); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.32)'); g.fillStyle = sg; g.fillRect(-bw, -len, bw * 2, len * 2);
    if (d.belt) { g.fillStyle = d.belt; g.fillRect(-bw, wy - 0.012 * k, bw * 2, 0.024 * k); }
    g.restore(); acc('body'); bodyPath(); g.strokeStyle = OL; g.lineWidth = ol; g.stroke(); g.restore();
    acc('front-body');
    // ---- neck + head ----
    const [hx, hy] = J.head, r = J.L.hr, skin = d.skin || '#d9a67a';
    line([nk, [lerp(nk[0], hx, 0.5), lerp(nk[1], hy, 0.5)]], shadeC(skin, 0.8), 0.07 * k);
    acc('hairBack');
    ell(hx - 0.12 * r, hy - 0.02 * r, r * 0.17, r * 0.23, skin, OL, ol); ell(hx - 0.12 * r, hy - 0.02 * r, r * 0.08, r * 0.12, null, 'rgba(120,60,40,0.6)', ol * 0.8); // ear (drawn under the head edge)
    const hg = g.createRadialGradient(hx + r * 0.25, hy + r * 0.3, r * 0.1, hx, hy, r * 1.05); hg.addColorStop(0, shadeC(skin, 1.1)); hg.addColorStop(0.7, skin); hg.addColorStop(1, shadeC(skin, 0.78));
    ell(hx, hy, r * 0.97, r, hg, OL, ol);
    ell(hx - 0.12 * r, hy - 0.02 * r, r * 0.13, r * 0.2, skin, null); ell(hx - 0.12 * r, hy - 0.02 * r, r * 0.06, r * 0.1, null, 'rgba(120,60,40,0.55)', ol * 0.8); // ear in front
    drawFace(g, hx, hy, r, skin, d, t, st, { line, dot, ell, ol });
    acc('hair'); acc('head');
    arm('N', ink);
    if (d.sleeve) { const e = J.elN, sp = [lerp(J.sho[0], e[0], d.sleeve), lerp(J.sho[1], e[1], d.sleeve)]; line([J.sho, sp], d.sleeveC || d.shirt, 0.11 * k); line([J.sho, sp], 'rgba(0,0,0,0.12)', 0.11 * k * 0.2); }
    acc('front');
    this.tex.needsUpdate = true;
  }
}
const shadeC = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
export { shadeC };

// ---------------- emotions ----------------
// face recipe per emotion. brow: [lift, tilt] (tilt + = inner ends up (sad/worried), - = inner ends down (angry)).
// eye: open | wide | half | happy | squint | closed | shut.  mouth: smile | grin | laugh | frown | o | scream | grit | flat | wavy | smirk | cry | pout
export const FACE = {
  neutral: { brow: [0, 0.01], eye: 'open', mouth: 'smile0' },
  happy: { brow: [0.03, 0.02], eye: 'open', mouth: 'grin', blush: 0.25 },
  joy: { brow: [0.05, 0.03], eye: 'happy', mouth: 'laugh', blush: 0.35 },
  laughing: { brow: [0.05, 0.04], eye: 'shut', mouth: 'laugh', blush: 0.4, shake: 1 },
  sad: { brow: [0.0, 0.07], eye: 'half', look: -0.05, mouth: 'frown' },
  crying: { brow: [0.01, 0.09], eye: 'shut', mouth: 'cry', tears: 1, blush: 0.2 },
  angry: { brow: [-0.04, -0.09], eye: 'squint', mouth: 'grit', blush: 0.15, vein: 1, red: 0.18 },
  furious: { brow: [-0.05, -0.11], eye: 'squint', pupil: 0.6, mouth: 'scream', vein: 1, red: 0.32, shake: 1 },
  surprised: { brow: [0.09, 0.03], eye: 'wide', pupil: 0.7, mouth: 'o' },
  shocked: { brow: [0.11, 0.05], eye: 'wide', pupil: 0.45, mouth: 'scream', sweat: 1, pale: 0.15 },
  scared: { brow: [0.07, 0.09], eye: 'wide', pupil: 0.5, mouth: 'wavy', sweat: 1, pale: 0.2, shake: 1 },
  worried: { brow: [0.03, 0.08], eye: 'open', look: -0.03, mouth: 'wavy', sweat: 1 },
  nervous: { brow: [0.03, 0.07], eye: 'open', look: 0.03, mouth: 'flatgrin', sweat: 1, blush: 0.15 },
  thinking: { brow: [0.04, -0.03], eye: 'half', look: 0.08, mouth: 'smirk' },
  confused: { brow: [0.06, -0.02], browSplit: 1, eye: 'open', mouth: 'wavy' },
  proud: { brow: [0.02, -0.02], eye: 'half', mouth: 'smirk', look: 0.02 },
  love: { brow: [0.04, 0.05], eye: 'happy', mouth: 'grin', blush: 0.7, hearts: 1 },
  embarrassed: { brow: [0.02, 0.07], eye: 'happy', mouth: 'wavy', blush: 0.8, sweat: 1 },
  tired: { brow: [-0.01, 0.04], eye: 'half', lid: 0.7, mouth: 'flat' },
  disgusted: { brow: [-0.02, -0.06], eye: 'squint', mouth: 'pout', green: 0.15 },
  determined: { brow: [-0.03, -0.06], eye: 'open', mouth: 'flat' },
};
const tint = (hex, add) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; return [r, g, b]; };
function drawFace(g, hx, hy, r, skin, d, t, st, { line, dot, ell, ol }) {
  const F = { ...FACE.neutral, ...(FACE[st.emo] || {}), ...(st.expr === 'surprised' ? FACE.surprised : {}) };
  const sk = (() => { let [R, G, B] = tint(skin); if (F.red) { R += 70 * F.red; G -= 30 * F.red; B -= 30 * F.red; } if (F.pale) { R += (230 - R) * F.pale; G += (225 - G) * F.pale; B += (220 - B) * F.pale; } if (F.green) G += 40 * F.green; return `rgb(${R | 0},${G | 0},${B | 0})`; })();
  if (F.red || F.pale || F.green) { ell(hx, hy - 0.3 * r, r * 0.9, r * 0.6, sk.replace('rgb', 'rgba').replace(')', ',0.6)')); }
  const look = (F.look || 0) + (st.lookUp ? 0.06 : 0), blinkNow = ((t + (d.seed || 0) * 17) % 97) < 3, ps = F.pupil || 1;
  const eyes = [[0.36, 1], [0.74, 0.8]];
  for (const [ex, sc] of eyes) {
    const X = hx + ex * r, Y = hy + 0.08 * r, rx = 0.12 * r * sc, ry = 0.16 * r * (F.eye === 'wide' ? 1.25 : 1);
    const kind = blinkNow && ['open', 'wide', 'half', 'squint'].includes(F.eye) ? 'closed' : F.eye;
    if (kind === 'happy') { g.beginPath(); g.moveTo(X - rx, Y - 0.03 * r); g.quadraticCurveTo(X, Y + 0.16 * r, X + rx, Y - 0.03 * r); g.strokeStyle = '#2a1a12'; g.lineWidth = 0.045 * r; g.lineCap = 'round'; g.stroke(); }
    else if (kind === 'shut') { g.beginPath(); g.moveTo(X - rx, Y + 0.03 * r); g.lineTo(X + rx * 0.6, Y - 0.02 * r); g.lineTo(X - rx * 0.3, Y - 0.07 * r); g.strokeStyle = '#2a1a12'; g.lineWidth = 0.04 * r; g.lineJoin = 'round'; g.stroke(); }
    else if (kind === 'closed') { g.beginPath(); g.moveTo(X - rx, Y); g.quadraticCurveTo(X, Y - 0.06 * r, X + rx, Y); g.strokeStyle = '#2a1a12'; g.lineWidth = 0.03 * r; g.stroke(); }
    else {
      ell(X, Y, rx, ry, '#fbfaf6', 'rgba(40,25,15,0.7)', ol * 0.7);
      const pxo = X + 0.04 * r * sc + (F.shake ? 0.01 * r * Math.sin(t * 2.3) : 0), pyo = Y - 0.01 * r + look * r;
      g.save(); g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, Math.PI * 2); g.clip();
      ell(pxo, pyo, 0.075 * r * sc * ps, 0.1 * r * ps, d.eyeC || '#3a2414'); dot([pxo + 0.01 * r * sc, pyo], 0.036 * r * ps, '#0a0606'); dot([pxo + 0.03 * r * sc, pyo + 0.04 * r * ps], 0.022 * r, '#ffffff');
      const lid = kind === 'half' ? (F.lid || 0.45) : kind === 'squint' ? 0.4 : 0;
      if (lid) { g.fillStyle = skin; g.fillRect(X - rx * 1.2, Y + ry - 2 * ry * lid, rx * 2.4, ry * 2); g.strokeStyle = '#2a1a12'; g.lineWidth = 0.03 * r; g.beginPath(); g.moveTo(X - rx, Y + ry - 2 * ry * lid); g.lineTo(X + rx, Y + ry - 2 * ry * lid + (kind === 'squint' ? (ex < 0.5 ? -0.02 : 0.02) * r : 0)); g.stroke(); }
      if (kind === 'squint') { g.fillStyle = skin; g.fillRect(X - rx * 1.2, Y - ry * 1.2, rx * 2.4, ry * 0.45); }
      g.restore();
    }
    // brows: inner end (between the eyes) is the near eye's right end and the far eye's left end
    const [lift, tl] = F.brow, inner = ex < 0.5 ? 1 : -1, by = Y + 0.27 * r + lift * r + (F.eye === 'wide' ? 0.04 * r : 0), split = F.browSplit && ex > 0.5 ? 0.06 * r : 0;
    const p1 = [X - 0.13 * r * sc, by - inner * tl * r + split], p2 = [X + 0.13 * r * sc, by + inner * tl * r + split];
    line([p1, [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 0.015 * r], p2], d.brow || d.hairC || '#2a1a10', 0.05 * r);
  }
  // nose
  g.beginPath(); g.moveTo(hx + 0.86 * r, hy + 0.02 * r); g.quadraticCurveTo(hx + 1.08 * r, hy - 0.16 * r, hx + 0.88 * r, hy - 0.2 * r); g.fillStyle = skin; g.fill(); g.strokeStyle = 'rgba(90,45,25,0.75)'; g.lineWidth = ol; g.stroke();
  if (F.mouth === 'pout') { g.strokeStyle = 'rgba(90,45,25,0.6)'; g.beginPath(); g.moveTo(hx + 0.82 * r, hy - 0.05 * r); g.lineTo(hx + 0.7 * r, hy + 0.02 * r); g.stroke(); }
  // mouth
  const MX = hx + 0.6 * r, MY = hy - 0.42 * r, mw = 0.17 * r, talk = st.talk ? Math.abs(Math.sin(t * 0.55)) : 0;
  const stroke = (lw = 0.035 * r) => { g.strokeStyle = '#6a2a1e'; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const openM = (top, bot, w = mw, teeth = true, tongue = true) => { g.beginPath(); g.moveTo(MX - w, MY + top); g.quadraticCurveTo(MX, MY + top + 0.02 * r, MX + w, MY + top); g.quadraticCurveTo(MX, MY - bot, MX - w, MY + top); g.closePath(); g.fillStyle = '#4a1414'; g.fill(); g.save(); g.clip();
    if (teeth) { g.fillStyle = '#fbfaf4'; g.fillRect(MX - w, MY + top - 0.05 * r, w * 2, 0.06 * r); } if (tongue) ell(MX + 0.02 * r, MY - bot * 0.75, w * 0.6, bot * 0.4, '#d0606a'); g.restore(); stroke(0.02 * r); };
  let m = F.mouth; if (talk) m = { smile0: 'talk', grin: 'grin', frown: 'crytalk', grit: 'grit', flat: 'talk', wavy: 'talk', smirk: 'talk' }[m] || m;
  switch (m) {
    case 'smile0': g.beginPath(); g.moveTo(MX - mw, MY + 0.02 * r); g.quadraticCurveTo(MX, MY - 0.1 * r, MX + mw, MY + 0.04 * r); stroke(); break;
    case 'talk': openM(0.02 * r, (0.05 + 0.08 * talk) * r, mw * 0.9, true, true); break;
    case 'grin': openM(0.03 * r, (0.12 + 0.05 * talk) * r, mw * 1.1, true, false); break;
    case 'laugh': openM(0.04 * r, (0.2 + 0.04 * Math.abs(Math.sin(t * 0.8))) * r, mw * 1.15); break;
    case 'frown': g.beginPath(); g.moveTo(MX - mw, MY - 0.06 * r); g.quadraticCurveTo(MX, MY + 0.07 * r, MX + mw, MY - 0.05 * r); stroke(); break;
    case 'crytalk': case 'cry': { const o = 0.1 + 0.05 * Math.abs(Math.sin(t * 0.7)); g.beginPath(); g.moveTo(MX - mw, MY - 0.08 * r); g.quadraticCurveTo(MX, MY + 0.08 * r, MX + mw, MY - 0.07 * r); g.quadraticCurveTo(MX, MY - o * r - 0.05 * r, MX - mw, MY - 0.08 * r); g.fillStyle = '#4a1414'; g.fill(); stroke(0.02 * r); break; }
    case 'o': ell(MX, MY - 0.03 * r, 0.07 * r, 0.09 * r, '#4a1414', '#6a2a1e', 0.02 * r); break;
    case 'scream': ell(MX, MY - 0.05 * r, 0.12 * r, (0.16 + 0.02 * Math.sin(t)) * r, '#4a1414', '#6a2a1e', 0.02 * r); ell(MX + 0.01 * r, MY - 0.15 * r, 0.07 * r, 0.05 * r, '#d0606a'); break;
    case 'grit': { const h = 0.07 * r + talk * 0.03 * r; g.fillStyle = '#fbfaf4'; g.beginPath(); g.roundRect(MX - mw, MY - h, mw * 2, h * 1.4, 0.03 * r); g.fill(); g.strokeStyle = '#6a2a1e'; g.lineWidth = 0.018 * r; g.stroke();
      g.beginPath(); g.moveTo(MX - mw, MY - h * 0.3); g.lineTo(MX + mw, MY - h * 0.3); for (let i = -2; i <= 2; i++) { g.moveTo(MX + i * mw * 0.38, MY - h); g.lineTo(MX + i * mw * 0.38, MY + h * 0.4); } g.lineWidth = 0.01 * r; g.stroke(); break; }
    case 'flat': g.beginPath(); g.moveTo(MX - mw * 0.9, MY - 0.01 * r); g.lineTo(MX + mw * 0.9, MY - 0.01 * r); stroke(); break;
    case 'flatgrin': g.fillStyle = '#fbfaf4'; g.beginPath(); g.roundRect(MX - mw, MY - 0.05 * r, mw * 2, 0.07 * r, 0.03 * r); g.fill(); g.strokeStyle = '#6a2a1e'; g.lineWidth = 0.02 * r; g.stroke(); g.beginPath(); g.moveTo(MX - mw, MY - 0.015 * r); g.lineTo(MX + mw, MY - 0.015 * r); g.lineWidth = 0.01 * r; g.stroke(); break;
    case 'wavy': g.beginPath(); g.moveTo(MX - mw, MY - 0.02 * r); for (let i = 1; i <= 4; i++) g.lineTo(MX - mw + i * mw / 2, MY - 0.02 * r + (i % 2 ? 0.035 : -0.0) * r); stroke(0.03 * r); break;
    case 'smirk': g.beginPath(); g.moveTo(MX - mw * 0.8, MY - 0.02 * r); g.quadraticCurveTo(MX + mw * 0.3, MY - 0.03 * r, MX + mw, MY + 0.06 * r); stroke(); break;
    case 'pout': g.beginPath(); g.moveTo(MX - mw * 0.7, MY - 0.05 * r); g.quadraticCurveTo(MX - mw * 0.2, MY + 0.03 * r, MX + mw * 0.1, MY - 0.02 * r); g.quadraticCurveTo(MX + mw * 0.5, MY - 0.07 * r, MX + mw * 0.8, MY - 0.03 * r); stroke(); break;
  }
  // cheeks / blush
  ell(hx + 0.62 * r, hy - 0.18 * r, 0.13 * r, 0.065 * r, `rgba(225,80,80,${0.16 + (F.blush || 0) * 0.5})`); if (F.blush > 0.5) for (let i = 0; i < 3; i++) line([[hx + (0.53 + i * 0.07) * r, hy - 0.12 * r], [hx + (0.5 + i * 0.07) * r, hy - 0.22 * r]], 'rgba(200,50,60,0.5)', 0.015 * r);
  // tears: stream + falling drops
  if (F.tears) for (const [ex, sc] of eyes) { const X = hx + ex * r, Y = hy - 0.02 * r; g.fillStyle = 'rgba(120,190,255,0.85)'; g.beginPath(); g.moveTo(X - 0.04 * r, Y); g.quadraticCurveTo(X - 0.08 * r * sc, Y - 0.5 * r, X - 0.02 * r, Y - 0.72 * r); g.lineTo(X + 0.04 * r, Y - 0.7 * r); g.quadraticCurveTo(X, Y - 0.4 * r, X + 0.04 * r, Y); g.fill();
    const k = ((t * 0.06 + ex) % 1); dot([X - 0.0 * r, Y - (0.8 + k * 1.2) * r], 0.04 * r * sc, `rgba(120,190,255,${0.9 - k * 0.6})`); }
  if (F.sweat) { const k = (t * 0.02) % 1, X = hx - 0.35 * r, Y = hy + (0.6 - k * 0.5) * r; g.fillStyle = 'rgba(150,210,255,0.9)'; g.beginPath(); g.moveTo(X, Y + 0.14 * r); g.quadraticCurveTo(X + 0.1 * r, Y - 0.02 * r, X, Y - 0.05 * r); g.quadraticCurveTo(X - 0.1 * r, Y - 0.02 * r, X, Y + 0.14 * r); g.fill(); g.strokeStyle = 'rgba(60,120,180,0.7)'; g.lineWidth = 0.012 * r; g.stroke(); }
  if (F.vein) { const X = hx + 0.25 * r, Y = hy + 0.72 * r, s = 0.13 * r * (1 + 0.15 * Math.sin(t * 0.9)); g.strokeStyle = '#d02020'; g.lineWidth = 0.035 * r; g.lineCap = 'round'; g.beginPath();
    for (const [a, b2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(X + a * s * 0.25, Y + b2 * s); g.quadraticCurveTo(X + a * s * 0.3, Y + b2 * s * 0.3, X + a * s, Y + b2 * s * 0.25); } g.stroke(); }
  if (F.hearts) for (let i = 0; i < 2; i++) { const k = ((t * 0.02 + i * 0.5) % 1), X = hx + (0.4 + i * 0.6) * r, Y = hy + (1.1 + k * 0.8) * r, s = 0.12 * r * (1 - k * 0.3); g.fillStyle = `rgba(230,50,80,${1 - k})`; g.beginPath(); g.moveTo(X, Y - s); g.bezierCurveTo(X - s * 1.4, Y, X - s * 0.6, Y + s * 1.1, X, Y + s * 0.4); g.bezierCurveTo(X + s * 0.6, Y + s * 1.1, X + s * 1.4, Y, X, Y - s); g.fill(); }
}

/** body language that goes with each emotion. feel(name, t) -> pose */
export const FEEL = {
  neutral: (t) => POSE.stand(t),
  happy: (t) => pose({ ...POSE.stand(t), head: -4, shN: 14, elN: 22, shF: 8, elF: 20, y: 0.015 * Math.abs(Math.sin(t * 0.25)) }),
  joy: (t) => POSE.cheer(t),
  laughing: (t) => pose({ lean: -8 + 4 * Math.sin(t * 0.6), head: -14 + 4 * Math.sin(t * 0.6), shN: 32, elN: 105, shF: 25, elF: 100, knN: 6, knF: 6 }),
  sad: (t) => pose({ lean: 7, head: 20, shN: 4, elN: 5, shF: -2, elF: 6, knN: 4, knF: 4 }),
  crying: (t) => pose({ lean: 9, head: 16 + 2 * Math.sin(t * 0.7), shN: 62, elN: 135, shF: 50, elF: 140, knN: 6, knF: 6 }),
  angry: (t) => pose({ lean: 7, head: 6, shN: -18 + Math.sin(t * 1.7), elN: 72, shF: -20, elF: 72, hpN: 8, hpF: -8 }),
  furious: (t) => pose({ lean: 10, head: -4, shN: 100 + 25 * Math.sin(t * 0.5), elN: 60, shF: -25, elF: 80, hpN: 10, hpF: -10, knN: 8, knF: 8 }),
  surprised: (t) => pose({ lean: -6, head: -8, shN: 55, elN: 75, shF: 45, elF: 80 }),
  shocked: (t) => pose({ lean: -10, head: -10, shN: 18, elN: 4, shF: 14, elF: 4, y: 0.02 * Math.abs(Math.sin(t * 2)) }),
  scared: (t) => pose({ lean: -10 + Math.sin(t * 2.5), head: 6, shN: 72, elN: 108, shF: 62, elF: 115, knN: 16, knF: 18, hpN: 8 }),
  worried: (t) => pose({ lean: 3, head: 8, shN: 38, elN: 120, shF: 30, elF: 118 }),
  nervous: (t) => pose({ lean: 2, head: 4 + 3 * Math.sin(t * 0.3), shN: 36, elN: 122, shF: 32, elF: 126, hpN: 2 * Math.sin(t * 0.3) }),
  thinking: (t) => POSE.think(t),
  confused: (t) => pose({ ...POSE.shrug(), head: -6 + 6 * Math.sin(t * 0.08) }),
  proud: (t) => pose({ lean: -5, head: -10, shN: -28, elN: 108, shF: -28, elF: 108 }),
  love: (t) => pose({ lean: -2, head: -6 + 3 * Math.sin(t * 0.15), shN: 48, elN: 128, shF: 42, elF: 132, y: 0.02 * Math.abs(Math.sin(t * 0.15)) }),
  embarrassed: (t) => pose({ lean: 4, head: 14, shN: 50, elN: 140, shF: 30, elF: 110 }),
  tired: (t) => pose({ lean: 11, head: 16, shN: 10, elN: 6, shF: 6, elF: 6, knN: 10, knF: 10 }),
  disgusted: (t) => pose({ lean: -8, head: -6, shN: 70, elN: 40, shF: 10, elF: 20 }),
  determined: (t) => pose({ lean: 4, head: 0, shN: 20, elN: 95, shF: 10, elF: 95, hpN: 10, hpF: -10 }),
};
export const feel = (name, t) => (FEEL[name] || FEEL.neutral)(t);
