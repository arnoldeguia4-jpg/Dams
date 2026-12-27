import * as THREE from './three.module.js';
import { cuts, T, FPS } from './timing.js';
THREE.ColorManagement.enabled = false;
const W = 1080, H = 1920, HT = 0.24, CROP = { x: 0, y: 100, s: 616 };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, prog = (t, a, b) => clamp((t - a) / (b - a));
const out = document.getElementById('c').getContext('2d');
const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; });

const pic = await load('pic.jpg'); await document.fonts.load('800 60px OS');
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// ---- average colours via summed area table on the square crop
const N = 512, sq = mk(N, N), sx = sq.getContext('2d'); sx.imageSmoothingQuality = 'high';
sx.drawImage(pic, CROP.x, CROP.y, CROP.s, CROP.s, 0, 0, N, N);
const px = sx.getImageData(0, 0, N, N).data, sat = [0, 1, 2].map(() => new Float64Array((N + 1) ** 2));
for (let c = 0; c < 3; c++) for (let y = 0; y < N; y++) for (let x = 0, r = 0; x < N; x++) { r += px[(y * N + x) * 4 + c]; sat[c][(y + 1) * (N + 1) + x + 1] = sat[c][y * (N + 1) + x + 1] + r; }
const avg = (x0, x1, y0, y1) => { [x0, x1, y0, y1] = [x0, x1, y0, y1].map((v) => Math.round(v * N)); const a = (x1 - x0) * (y1 - y0) * 255, M = N + 1;
  return sat.map((s) => (s[y1 * M + x1] - s[y0 * M + x1] - s[y1 * M + x0] + s[y0 * M + x0]) / a); };

// ---- scene
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false);
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap; R.setClearColor(0x000000);
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33.5, W / H, 1, 30);
S.add(new THREE.AmbientLight(0xffffff, 1.7));
const L = new THREE.DirectionalLight(0xffffff, 2.2); L.position.set(-2.6, 5, -0.9); L.castShadow = true; L.shadow.mapSize.set(1024, 1024);
Object.assign(L.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 12 }); L.shadow.radius = 5; L.shadow.blurSamples = 12; L.shadow.bias = -0.002; S.add(L);
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };

function wood() {
  const c = mk(2048, 1300), g = c.getContext('2d'); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const ph = 1300 / 4;
  for (let p = 0; p < 4; p++) {
    g.save(); g.beginPath(); g.rect(0, p * ph, 2048, ph); g.clip();
    g.fillStyle = ['#cfae78', '#d6b680', '#caa871', '#d2b17b'][p]; g.fillRect(0, p * ph, 2048, ph);
    const a = rnd() * 9, b = rnd() * 9;
    for (let i = -4; i < 24; i++) {
      g.beginPath(); const w = 1.5 + rnd() * 5;
      for (let x = 0; x <= 2048; x += 12) { const y = p * ph + i * 17 + 20 * Math.sin(x / 150 + a + i * 0.16) + 11 * Math.sin(x / 67 + b - i * 0.21) + 9 * Math.sin(x / 390 + i * 0.4); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = `rgba(122,82,38,${0.26 + rnd() * 0.3})`; g.lineWidth = w; g.stroke();
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,232,180' : '100,65,28'},.10)`; g.fillRect(rnd() * 2048, p * ph + rnd() * ph, 60 + rnd() * 260, 1.5); }
    g.fillStyle = 'rgba(70,42,16,.55)'; g.fillRect(0, (p + 1) * ph - 3, 2048, 3); g.restore();
  }
  const v = g.createRadialGradient(1024, 600, 350, 1024, 650, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,14,0,.42)'); g.fillStyle = v; g.fillRect(0, 0, 2048, 1300);
  return c;
}
const flat = (w, d, mat, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; S.add(m); return m; };
flat(4, 2.54, new THREE.MeshBasicMaterial({ map: tex(wood()) }), 0);
const edge = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.05), new THREE.MeshBasicMaterial({ color: 0x5a4122 })); edge.position.set(0, -0.025, 1.27); S.add(edge);
const sh1 = flat(4, 2.54, new THREE.ShadowMaterial({ opacity: 0.62 }), 0.002); sh1.receiveShadow = true;
flat(1.985, 1.985, new THREE.MeshBasicMaterial({ color: 0x1c1310 }), 0.01);
const caster = new THREE.Mesh(new THREE.BoxGeometry(2, HT, 2), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); caster.position.y = HT / 2 - 0.02; caster.castShadow = true; S.add(caster);
const sh2 = flat(2, 2, new THREE.ShadowMaterial({ opacity: 0.45, depthWrite: false }), HT + 0.004); sh2.receiveShadow = true; sh2.renderOrder = 3;
const photo = flat(2, 2, new THREE.MeshBasicMaterial({ map: tex(sq), transparent: true, opacity: 0 }), HT + 0.002); photo.renderOrder = 2;

// ---- tiles
const tiles = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); S.add(tiles);
function edges(axis, t) {
  const e = [{ p: 0, g: 0 }, { p: 1, g: 0 }];
  for (const c of cuts) if (c.t <= t && c.axis === axis) { const u = clamp((t - c.t) / 0.1); e.push({ p: c.k / c.n, g: 0.35 + 0.65 * u * (2 - u) }); }
  e.sort((a, b) => a.p - b.p); // gap width follows the smaller neighbouring tile
  for (let i = 1; i < e.length - 1; i++) e[i].g *= Math.min(0.036, 0.26 * Math.min(e[i].p - e[i - 1].p, e[i + 1].p - e[i].p));
  return e;
}
let key = '';
function build(t) {
  const n = cuts.filter((c) => c.t <= t).length, moving = n && t - cuts[n - 1].t < 0.1, k = moving ? 'm' + t : 's' + n;
  if (k === key) return; key = k;
  const X = edges('x', t), Z = edges('z', t), P = [], C = [], cnt = (X.length - 1) * (Z.length - 1), seg = cnt < 80 ? 5 : cnt < 1100 ? 2 : 0;
  const quad = (a, b, c, d, ca, cb) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); C.push(...ca, ...ca, ...cb, ...ca, ...cb, ...cb); };
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
    const x0 = X[i].p * 2 - 1 + X[i].g / 2, x1 = X[i + 1].p * 2 - 1 - X[i + 1].g / 2, z0 = Z[j].p * 2 - 1 + Z[j].g / 2, z1 = Z[j + 1].p * 2 - 1 - Z[j + 1].g / 2;
    const col = avg(X[i].p, X[i + 1].p, Z[j].p, Z[j + 1].p), m = Math.min(x1 - x0, z1 - z0), r = Math.min(0.05, m * 0.16), b = Math.min(0.022, m * 0.1);
    const ring = (ins, y) => { const o = [], rr = Math.max(r - ins, 0.0005);
      for (const [cx, cz, a0] of [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]])
        if (!seg) o.push([cx + (a0 % 3 ? -rr : rr), y, cz + (a0 < 2 ? rr : -rr)]); else for (let s = 0; s <= seg; s++) { const a = (a0 + s / seg) * Math.PI / 2; o.push([cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr]); }
      return o; };
    const A = ring(b, HT), B = ring(0, HT - b), D = ring(0, 0.0), M = A.length;
    for (let q = 1; q < M - 1; q++) { P.push(...A[0], ...A[q], ...A[q + 1]); C.push(...col, ...col, ...col); }
    for (let q = 0; q < M; q++) { const w = (q + 1) % M, nx = B[q][2] - B[w][2], nz = B[w][0] - B[q][0], l = Math.hypot(nx, nz) || 1, lit = (nx * 0.5 + nz * 0.8) / l; // + = towards light (back-left)
      const f = 1 + 0.28 * lit, bc = col.map((v) => clamp(v * f + 0.05 * Math.max(lit, 0)));
      quad(A[q], A[w], B[w], B[q], bc, bc); quad(B[q], B[w], D[w], D[q], col.map((v) => v * 0.27 + 0.035), col.map((v) => v * 0.1 + 0.04)); }
  }
  tiles.geometry.dispose(); const g = tiles.geometry = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
}

// ---- knife: blade along +x, edge down, yaw 90deg turns the tip away from the viewer
const knife = new THREE.Group(); S.add(knife);
{
  const x0 = -1.0, x1 = 1.36, hgt = 0.34, nx = 48, P = [], C = [], th = 0.05;
  const top = (u) => hgt - (u > 0.72 ? 0.22 * ((u - 0.72) / 0.28) ** 2 : 0), bot = (u) => (u > 0.8 ? 0.12 * ((u - 0.8) / 0.2) ** 2.2 : 0);
  const rows = [[1, 1, 0.97], [0.93, 1, 0.80], [0.6, 0.95, 0.60], [0.34, 0.8, 0.72], [0.3, 0.75, 0.93], [0, 0, 0.86]];
  const v = (i, r, s) => { const u = i / nx, q = rows[r], t = 1 - 0.9 * Math.max(0, (u - 0.75) / 0.25); return [[lerp(x0, x1, u), lerp(bot(u), top(u), q[0]), s * th / 2 * q[1] * t], [q[2] * 0.96, q[2] * 0.98, q[2]]]; };
  const quad = (...q) => { for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k][0]); C.push(...q[k][1]); } };
  for (let i = 0; i < nx; i++) { for (const s of [-1, 1]) for (let r = 0; r < rows.length - 1; r++) quad(v(i, r, s), v(i + 1, r, s), v(i + 1, r + 1, s), v(i, r + 1, s)); quad(v(i, 0, -1), v(i + 1, 0, -1), v(i + 1, 0, 1), v(i, 0, 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; knife.add(m); return m; };
  add(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const box = (l, h, w, r) => { const s = new THREE.Shape(), a = h / 2 - r, b = w / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
    const e = new THREE.ExtrudeGeometry(s, { depth: l - 0.03, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 6 }); e.rotateY(Math.PI / 2); e.rotateX(Math.PI / 2); return e; };
  const fix = (l, h, w, r) => { const e = box(l, w, h, r); return e; };
  const red = new THREE.MeshPhongMaterial({ color: 0x8f3a20, specular: 0x442211, shininess: 30 }), gold = new THREE.MeshPhongMaterial({ color: 0xc98a14, specular: 0xffe08a, shininess: 40 });
  add(fix(0.8, 0.2, 0.13, 0.05), red, -1.84, 0.2); add(fix(0.09, 0.36, 0.18, 0.05), gold, -1.06, 0.18); add(fix(0.11, 0.25, 0.18, 0.05), gold, -1.92, 0.2);
  for (const x of [-1.25, -1.45, -1.65]) { const c = new THREE.CylinderGeometry(0.022, 0.022, 0.16, 12); c.rotateX(Math.PI / 2); add(c, gold, x, 0.2); }
}
const pose = (c) => ({ p: c.k / c.n * 2 - 1, yaw: c.axis === 'x' ? Math.PI / 2 : 0 });
function knifeAt(t) {
  const lo = HT - 0.07; let x = 0, z = 0, yaw, y, vis = true, off = 0;
  const set = (a) => { yaw = a.yaw; a.yaw ? x = a.p : z = a.p; };
  let i = -1; while (i + 1 < cuts.length && cuts[i + 1].t <= t) i++;
  if (i < 0) { set(pose(cuts[0])); y = lo + 0.95 * (1 - (t / cuts[0].t) ** 2.4); }
  else if (i === cuts.length - 1) { set(pose(cuts[i])); const u = clamp((t - cuts[i].t - 0.04) / 0.42); y = lo + 0.5 * ss(u * 1.6); off = -3.6 * u * u; vis = u < 1; }
  else { const a = pose(cuts[i]), b = pose(cuts[i + 1]), d = cuts[i + 1].t - cuts[i].t, u = (t - cuts[i].t) / d, m = ss((u - 0.12) / 0.66), turn = a.yaw !== b.yaw;
    yaw = lerp(a.yaw, b.yaw, m); x = lerp(a.yaw ? a.p : 0, b.yaw ? b.p : 0, m); z = lerp(a.yaw ? 0 : a.p, b.yaw ? 0 : b.p, m);
    y = lo + Math.sin(Math.PI * Math.pow(u, 0.8)) * (turn ? 0.55 : 0.42) * clamp(d / 0.42, 0.12, 1); }
  return { x: x + off, z, yaw, y, vis };
}
function cameraAt(t) {
  const u = ss(prog(t, T.tilt, T.tiltEnd)), e = lerp(53, 89.99, u) * Math.PI / 180, D = lerp(9.0, 7.75, u);
  cam.position.set(0, Math.sin(e) * D, Math.cos(e) * D); cam.up.set(0, Math.sin(e) > 0.999 ? 0 : 1, -1); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, 0, lerp(66, 0, u), W, H);
}
// ---- 2D
const bg = mk(W, H); { const g = bg.getContext('2d'), a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#050505'); a.addColorStop(0.28, '#121012'); a.addColorStop(0.5, '#0c0b0c'); a.addColorStop(1, '#020202'); g.fillStyle = a; g.fillRect(0, 0, W, H); }
function text(s, y, size, alpha, gold, scale = 1) {
  if (alpha <= 0) return; out.save(); out.globalAlpha = alpha; out.translate(W / 2, y); out.scale(scale, scale); out.font = `800 ${size}px OS`; out.textAlign = 'center'; out.textBaseline = 'middle';
  out.shadowColor = 'rgba(0,0,0,.85)'; out.shadowBlur = 12; out.shadowOffsetY = 5; let f = '#fff';
  if (gold) { f = out.createLinearGradient(0, -size / 2, 0, size / 2); f.addColorStop(0, '#ffd257'); f.addColorStop(1, '#f09a1c'); }
  out.fillStyle = f; out.lineWidth = size * 0.035; out.lineJoin = 'round'; out.strokeStyle = f; out.strokeText(s, 0, 0); out.shadowColor = 'transparent'; out.fillText(s, 0, 0); out.restore();
}
function drawGL(t) {
  const k = knifeAt(t); knife.visible = k.vis; knife.position.set(k.x, k.y, k.z); knife.rotation.y = k.yaw; cameraAt(t); R.render(S, cam);
}
const tmp = mk(W, H).getContext('2d', { willReadFrequently: true });
function blurred(t) {
  const a = knifeAt(t - 0.008), b = knifeAt(t + 0.008), mv = b.vis ? Math.abs(a.x - b.x) + Math.abs(a.z - b.z) + Math.abs(a.y - b.y) + Math.abs(a.yaw - b.yaw) : 0;
  const n = mv > 0.25 ? 20 : mv > 0.05 ? 7 : 1;
  for (let i = 0; i < n; i++) { drawGL(n === 1 ? t : t + ((i + 0.5) / n - 0.5) * 0.018); tmp.globalAlpha = 1 / (i + 1); tmp.drawImage(R.domElement, 0, 0); }
}
// photo framing: image px rect -> screen, with punch-ins
const FINAL = { y: 425, h: 1080 / 616 * 800 };
function photo2D(t) {
  const u = ss(prog(t, T.grow, T.growEnd)), half = sqHalf, s = lerp(half * 2 / CROP.s, W / 616, u);
  const top = lerp(H / 2 - half - CROP.y * s, FINAL.y, u);
  const c = [lerp(W / 2 - half, 0, u), lerp(H / 2 - half, FINAL.y, u), lerp(half * 2, W, u), lerp(half * 2, FINAL.h, u)];
  let z = 1 + 0.035 * prog(t, T.growEnd, T.punch1), fx = 308, fy = 330; const hit = (a) => 1 + 0.12 * Math.exp(-(t - a) * 14);
  if (t >= T.punch1) { z = (1.9 + 0.1 * (t - T.punch1)) * hit(T.punch1); fx = 290; fy = 215; }
  if (t >= T.punch2) { z = (2.0 + 0.12 * (t - T.punch2)) * hit(T.punch2); fx = 285; fy = 590; }
  if (t >= T.wide) { z = 1.0 + 0.02 * (t - T.wide) + 0.12 * Math.exp(-(t - T.wide) * 9); fx = 308; fy = 400; }
  let shx = 0, shy = 0; for (const a of [T.punch1, T.punch2, T.wide]) if (t >= a && t < a + 0.4) { const e = 20 * Math.exp(-(t - a) * 10); shx += e * Math.sin(t * 95); shy += e * Math.cos(t * 80); }
  const iw = 616 * s * z, ih = 800 * s * z, ox = W / 2 - 308 * s;
  // focus point drifts to the frame centre, clamped so the picture always covers the frame
  let X = ox + fx * s - fx * s * z, Y = top + fy * s - fy * s * z;
  if (z > 1.5) { X = c[0] + c[2] / 2 - fx * s * z; Y = c[1] + c[3] / 2 - fy * s * z; }
  if (u >= 1) { X = clamp(X + shx, c[0] + c[2] - iw, c[0]); Y = clamp(Y + shy, c[1] + c[3] - ih, c[1]); }
  out.save(); out.beginPath(); out.rect(...c); out.clip(); out.imageSmoothingQuality = 'high'; out.drawImage(pic, X, Y, iw, ih); out.restore();
}
cameraAt(99); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const sqHalf = new THREE.Vector3(1, HT, 0).project(cam).x * W / 2;

window.frame = (f) => {
  const t = f / FPS; out.globalAlpha = 1; out.drawImage(bg, 0, 0);
  if (t < T.growEnd) {
    build(t); photo.material.opacity = ss(prog(t, 26.3, 26.95)); blurred(t);
    // the 3D band only (table top + front edge); background elsewhere, knife may cross over it
    out.globalCompositeOperation = 'lighten'; out.drawImage(tmp.canvas, 0, 0); out.globalCompositeOperation = 'source-over';
  }
  text("GUESS WHO'S IN", 268, 74, 1 - prog(t, 26.5, 26.75)); text('THE PICTURE?', 360, 74, 1 - prog(t, 26.5, 26.75));
  const n = cuts.filter((c) => c.t <= t).length, nx = cuts.filter((c) => c.t <= t && c.axis === 'x').length, np = (nx + 1) * (n - nx + 1), ca = 1 - prog(t, T.counterOut, T.counterOut + 0.25);
  const pop = n && n < 40 ? 1 + 0.1 * Math.exp(-(t - cuts[n - 1].t) * 16) : 1;
  text(`${n} ${n === 1 ? 'CUT' : 'CUTS'}`, 1466, 42, ca); text(`${np.toLocaleString('en-US')} ${np === 1 ? 'PIXEL' : 'PIXELS'}`, 1560, 88, ca, false, pop);
  if (t >= T.grow) photo2D(t);
  const ta = prog(t, T.title, T.title + 0.12), sc = 1 + 0.35 * Math.exp(-(t - T.title) * 13) * Math.cos((t - T.title) * 24);
  text("IT'S A", 205, 100, ta, true, sc); text('GORILLA!', 325, 134, ta, true, sc);
  return document.getElementById('c').toDataURL('image/jpeg', 0.95);
};
window.ready = true;
