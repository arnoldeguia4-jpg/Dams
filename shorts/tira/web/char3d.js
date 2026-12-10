// Procedural 3D toon characters: rigged meshes (hips, spine, neck, head, arms, legs) with 3D eyes, eyelids, brows,
// a drawn mouth on a face shell, styled clothes from canvas textures. Ink outlines come from the engine's ND pass.
import { THREE, toon, scene, clamp, lerp, blinkAt } from './engine.js';

const D2R = Math.PI / 180;
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const mesh = (geo, mat, parent, p = [0, 0, 0], s = null, r = null) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
const grp = (parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); parent.add(g); return g; };
const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 16);
// limb segment hanging down from its pivot: capsule from y=0 to y=-len
const limb = (parent, r, len, mat, r2 = null) => { const g = r2 ? new THREE.CylinderGeometry(r, r2, len, 16) : capsule(r, Math.max(0.001, len - 2 * r)); const m = mesh(g, mat, parent, [0, -len / 2, 0]); return m; };
const lathe = (pts, mat, parent, p = [0, 0, 0], zs = 0.78) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 32, -Math.PI, Math.PI * 2); const m = mesh(g, mat, parent, p, [1, 1, zs]); return m; };

// ---------------- clothing textures (lathe UV: u=0.5 front centre, v=1 top) ----------------
const logoD = (g, x, y, s, fill = '#ffffff', ring = '#1d2a55') => { g.save(); g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = ring; g.fill(); g.lineWidth = s * 0.14; g.strokeStyle = fill; g.stroke(); g.fillStyle = fill; g.font = `bold ${s * 1.25}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', x, y + s * 0.06); g.restore(); };
const TEX = {
  kidShirt: () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#e8a23a'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 60; i++) g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    g.fillStyle = '#c9822a'; g.fillRect(0, h - 22, w, 22); g.fillRect(0, 0, w, 14); // hem + neckband
    g.fillStyle = '#b5742a'; g.fillRect(w * 0.62, h * 0.55, 34, 26); // patch
    g.strokeStyle = '#7a4a1a'; g.setLineDash([4, 4]); g.lineWidth = 2; g.strokeRect(w * 0.62, h * 0.55, 34, 26); g.setLineDash([]);
    logoD(g, w * 0.5, h * 0.42, 40, '#fff6e0', '#2a3d7a'); }),
  shorts: (c = '#5a4a3a') => canvasTex(256, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, w, 16); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(w * 0.5 - 1, 16, 2, h); }),
  barong: () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(150,130,90,0.55)'; g.lineWidth = 2;
    for (const cx of [w * 0.4, w * 0.6]) for (let y = 30; y < h - 20; y += 26) { g.beginPath(); g.ellipse(cx, y, 9, 6, 0.5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx, y + 6); g.lineTo(cx, y + 20); g.stroke(); }
    for (let x = 0; x < w; x += 18) { g.beginPath(); g.moveTo(x, h - 30); g.quadraticCurveTo(x + 9, h - 40, x + 18, h - 30); g.stroke(); }
    g.fillStyle = '#d9cfb8'; for (let y = 24; y < h * 0.7; y += 34) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#a07a2a'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; g.fillText('D', w * 0.66, h * 0.34); }),
  slacks: () => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#23252e'; g.fillRect(0, 0, w, h); g.fillStyle = '#121318'; g.fillRect(0, 0, w, 14); g.fillStyle = '#b89a4a'; g.fillRect(w * 0.47, 2, 14, 10); }),
  duster: (old = false) => canvasTex(512, 256, (g, w, h) => { g.fillStyle = old ? '#8a6fa8' : '#d8566e'; g.fillRect(0, 0, w, h);
    const fl = old ? ['#c9b6dc', '#f1e6f7'] : ['#ffd1da', '#fff3c4'];
    for (let i = 0; i < 70; i++) { const x = (i * 97) % w, y = (i * 53) % h; g.fillStyle = fl[i % 2]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 6 * Math.cos(k * 1.256), y + 6 * Math.sin(k * 1.256), 4, 0, 7); g.fill(); } g.fillStyle = '#f2b13a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, 0, w, 10); }),
  apron: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#e04a3a';
    for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 16, h); g.globalAlpha = 0.5; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 16); g.globalAlpha = 1;
    g.fillStyle = '#ffffff'; g.fillRect(w * 0.3, h * 0.52, w * 0.4, h * 0.2); g.strokeStyle = '#b0302a'; g.lineWidth = 4; g.strokeRect(w * 0.3, h * 0.52, w * 0.4, h * 0.2);
    g.fillStyle = '#b0302a'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('NENA', w * 0.5, h * 0.66); }),
  sando: () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#e9ecef'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9ced4'; for (let y = 0; y < h; y += 10) g.fillRect(0, y, w, 2);
    g.fillStyle = '#2d6fb5'; g.font = 'bold 40px Arial Black'; g.textAlign = 'center'; g.fillText('23', w * 0.5, h * 0.5); }),
};

// ---------------- face shell (mouth, blush) and eyes ----------------
const FACE_W = 256, FACE_H = 256;
const MOUTHS = {
  smile: (g) => { g.beginPath(); g.moveTo(98, 150); g.quadraticCurveTo(128, 178, 158, 150); g.stroke(); },
  grin: (g) => { g.beginPath(); g.moveTo(94, 146); g.quadraticCurveTo(128, 196, 162, 146); g.closePath(); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(104, 148, 48, 8); },
  neutral: (g) => { g.beginPath(); g.moveTo(108, 158); g.quadraticCurveTo(128, 162, 148, 158); g.stroke(); },
  sad: (g) => { g.beginPath(); g.moveTo(104, 166); g.quadraticCurveTo(128, 148, 152, 166); g.stroke(); },
  open: (g) => { g.beginPath(); g.ellipse(128, 160, 15, 13, 0, 0, 7); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); g.fillStyle = '#e46a72'; g.beginPath(); g.ellipse(128, 167, 9, 5, 0, 0, 7); g.fill(); },
  talkA: (g) => { g.beginPath(); g.moveTo(104, 152); g.quadraticCurveTo(128, 186, 152, 152); g.quadraticCurveTo(128, 160, 104, 152); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); },
  talkO: (g) => { g.beginPath(); g.ellipse(128, 158, 10, 11, 0, 0, 7); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); },
  wobble: (g) => { g.beginPath(); g.moveTo(104, 160); for (let i = 1; i <= 6; i++) g.lineTo(104 + i * 8, 160 + (i % 2 ? -4 : 3)); g.stroke(); },
  laugh: (g) => { g.beginPath(); g.moveTo(92, 144); g.quadraticCurveTo(128, 206, 164, 144); g.closePath(); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(100, 146, 56, 9); g.fillStyle = '#e46a72'; g.beginPath(); g.ellipse(128, 174, 14, 7, 0, 0, 7); g.fill(); },
};
// expression = brows (inner/outer y offsets, tilt), lids (upper close 0..1), mouth, blush
const EXPR = {
  neutral: { mouth: 'neutral', lid: 0.1, brow: [0, 0] }, smile: { mouth: 'smile', lid: 0.15, brow: [0.004, 0] },
  grin: { mouth: 'grin', lid: 0.2, brow: [0.006, 0] }, laugh: { mouth: 'laugh', lid: 0.55, brow: [0.01, 0.1] },
  sad: { mouth: 'sad', lid: 0.35, brow: [0.004, -0.35] }, cry: { mouth: 'wobble', lid: 0.45, brow: [0.006, -0.4], tears: true },
  shock: { mouth: 'open', lid: -0.15, brow: [0.02, 0.1] }, stern: { mouth: 'neutral', lid: 0.25, brow: [-0.006, 0.35] },
  shy: { mouth: 'smile', lid: 0.35, brow: [0.004, -0.2], blush: 1 }, proud: { mouth: 'smile', lid: 0.3, brow: [0.006, 0.12] },
  hungry: { mouth: 'sad', lid: 0.3, brow: [0.002, -0.25] }, warm: { mouth: 'smile', lid: 0.3, brow: [0.004, -0.15], blush: 0.6 },
  moved: { mouth: 'wobble', lid: 0.35, brow: [0.008, -0.35], tears: true, blush: 0.5 },
};
const drawFace = (g, ex, talk, skin) => {
  g.clearRect(0, 0, FACE_W, FACE_H);
  const E = EXPR[ex] || EXPR.neutral;
  const bl = E.blush ?? 0.25; if (bl > 0) { g.fillStyle = `rgba(240,110,110,${0.35 * bl})`; for (const x of [66, 190]) { g.beginPath(); g.ellipse(x, 150, 20, 11, 0, 0, 7); g.fill(); } }
  if (E.tears) { g.fillStyle = 'rgba(120,190,255,0.85)'; for (const x of [70, 186]) { g.beginPath(); g.moveTo(x, 122); g.quadraticCurveTo(x - 8, 150, x, 160); g.quadraticCurveTo(x + 8, 150, x, 122); g.fill(); } }
  g.strokeStyle = '#4a1e1e'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
  let m = E.mouth; if (talk) m = ['talkA', 'talkO', 'smile', 'talkA'][talk % 4] || m; if (talk && m === 'smile') m = 'neutral';
  g.save(); g.translate(0, 46); MOUTHS[m](g); g.restore();
};

const irisTex = (col) => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, w, h);
  const cx = w * 0.25, cy = h * 0.5; g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, 21, 21, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(cx, cy, 21, 21, 0, Math.PI, 2 * Math.PI); g.fill();
  g.fillStyle = '#0d0d12'; g.beginPath(); g.ellipse(cx, cy, 10.5, 10.5, 0, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - 6, cy - 6, 4.5, 4.5, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 5, cy + 6, 2, 2, 0, 0, 7); g.fill(); });

// ---------------- hair ----------------
const HAIR = {
  messy: (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.06, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), mat, head, [0, r * 0.06, -r * 0.05], null, [-0.25, 0, 0]);
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; mesh(new THREE.ConeGeometry(r * 0.2, r * 0.42, 8), mat, head, [Math.sin(a) * r * 0.75, r * (0.78 + 0.08 * Math.cos(i * 2.1)), Math.cos(a) * r * 0.55], null, [0.9 + 0.2 * Math.sin(i), 0, -a * 0.8]); }
    for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(r * 0.22, r * 0.5, 8), mat, head, [(i - 2) * r * 0.32, r * 0.92, -r * 0.2], null, [-0.3 + 0.2 * (i % 2), 0, (i - 2) * -0.35]); },
  neat: (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mat, head, [0, r * 0.06, -r * 0.03], null, [-0.3, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 0.5, 24, 12), mat, head, [r * 0.15, r * 0.86, r * 0.42], [1.5, 0.32, 0.75], [0.35, 0, -0.12]);
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.25, 12, 10), mat, head, [s * r * 0.9, r * 0.32, -r * 0.08], [0.45, 1.1, 1.1]); },
  bun: (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mat, head, [0, r * 0.08, -r * 0.03], null, [-0.42, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 0.38, 20, 12), mat, head, [0, r * 0.88, -r * 0.6]);
    mesh(new THREE.TorusGeometry(r * 0.3, r * 0.06, 8, 20), toon('#d2384a'), head, [0, r * 0.82, -r * 0.5], null, [1.0, 0, 0]);
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.3, 16, 10), mat, head, [s * r * 0.82, r * 0.2, -r * 0.05], [0.6, 1.2, 1]); },
  cap: (head, r, mat) => { const cm = toon('#2a5aa8'); mesh(new THREE.SphereGeometry(r * 1.07, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), cm, head, [0, r * 0.1, 0], null, [-0.08, 0, 0]);
    mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, r * 0.05, 24, 1, false, -Math.PI / 2, Math.PI), cm, head, [0, r * 0.42, r * 0.4], [1, 1, 0.9], [0.18, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 1.0, 24, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.2), mat, head, [0, 0, -r * 0.05]); },
};


// tapered tube through a 3-joint chain, sampled on a Catmull-Rom curve between parameters t0..t1
const HL = 14, HR = 12, _v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
const mkHose = (mat, rA, rB, t0, t1) => {
  const g = new THREE.BufferGeometry(), n = (HL + 1) * (HR + 1), pos = new Float32Array(n * 3), idx = [];
  for (let i = 0; i < HL; i++) for (let j = 0; j < HR; j++) { const a = i * (HR + 1) + j, b = a + HR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], false, 'centripetal');
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3(), up = new THREE.Vector3();
  const update = (root, chain) => {
    chain.forEach((o, k) => { o.getWorldPosition(_v[k]); root.worldToLocal(_v[k]); curve.points[k].copy(_v[k]); });
    // keep the bend rounded but not ballooning: nudge the middle point toward the chord
    for (let i = 0; i <= HL; i++) {
      const t = t0 + (t1 - t0) * i / HL; curve.getPointAt(t, P); curve.getTangentAt(Math.min(0.999, Math.max(0.001, t)), T);
      if (i === 0) { up.set(0, 0, 1); if (Math.abs(T.dot(up)) > 0.9) up.set(1, 0, 0); N.crossVectors(T, up).normalize(); }
      else { N.sub(T.clone().multiplyScalar(N.dot(T))).normalize(); }
      B.crossVectors(T, N); const r = rA + (rB - rA) * t;
      for (let j = 0; j <= HR; j++) { const a = j / HR * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * (HR + 1) + j) * 3;
        pos[k] = P.x + r * (c * N.x + s * B.x); pos[k + 1] = P.y + r * (c * N.y + s * B.y); pos[k + 2] = P.z + r * (c * N.z + s * B.z); }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  return { mesh: m, update };
};

// ---------------- character definitions ----------------
export const DEFS = {
  // young porter Dams, ~12
  bata: { h: 1.25, headR: 0.15, skin: '#c98a5e', hair: 'messy', hairC: '#1d1a1e', iris: '#3a2416', torso: 'kidShirt', sleeve: '#e8a23a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#5a4a3a', shortLeg: true, shoe: '#3f6fb4', slipper: true, towel: '#f2f2ee', thin: 0.92 },
  // grown-up Dams in barong
  dams: { h: 1.72, headR: 0.15, headS: [0.95, 1.1, 1], eyeK: 0.84, browK: 1.3, skin: '#c98a5e', hair: 'neat', hairC: '#1d1a1e', iris: '#3a2416', torso: 'barong', sleeve: '#f4efe2', sleeveLen: 1, pants: 'slacks', pantsC: '#23252e', shoe: '#1a1a1e', redString: true, watch: true, thin: 1 },
  nena: { h: 1.5, headR: 0.155, eyeK: 0.92, skin: '#d29a70', hair: 'bun', hairC: '#3a3036', iris: '#3a2416', torso: 'duster', sleeve: '#d8566e', sleeveLen: 0.4, pants: 'skirt', pantsC: '#d8566e', shoe: '#7a4a3a', slipper: true, apron: true, belly: 1.18, earring: true, thin: 1 },
  nenaOld: { h: 1.46, headR: 0.155, eyeK: 0.9, skin: '#cf9a74', hair: 'bun', hairC: '#b9b4b8', iris: '#3a2416', torso: 'dusterOld', sleeve: '#8a6fa8', sleeveLen: 0.4, pants: 'skirt', pantsC: '#8a6fa8', shoe: '#7a4a3a', slipper: true, apron: true, belly: 1.2, earring: true, glasses: true, wrinkles: true, thin: 1 },
  iba: { h: 1.66, headR: 0.15, headS: [1, 1.06, 1], eyeK: 0.85, browK: 1.3, skin: '#b8784a', hair: 'cap', hairC: '#1d1a1e', iris: '#2a1a10', torso: 'sando', sleeve: null, sleeveLen: 0, pants: 'shorts', pantsC: '#3b6b4a', shortLeg: true, shoe: '#e0b030', slipper: true, belly: 1.1, thin: 1 },
};
const torsoTex = (k) => ({ kidShirt: TEX.kidShirt, barong: TEX.barong, duster: () => TEX.duster(false), dusterOld: () => TEX.duster(true), sando: TEX.sando }[k]());

/** build a rigged character; returns { root, rig, def, setPose(p) } */
export const makeChar = (key) => {
  const d = DEFS[key], S = d.h / 1.7, R = d.headR, th = d.thin ?? 1, bel = d.belly ?? 1;
  const skin = toon(d.skin), hairM = toon(d.hairC), pantsM = toon(d.pantsC), shoeM = toon(d.shoe);
  const root = grp(scene); const body = grp(root); // body bobs
  const legLen = 0.78 * S, hipY = legLen + 0.04 * S;
  const hips = grp(body, [0, hipY, 0]);
  // pelvis / shorts
  const pants = d.pants === 'slacks' ? TEX.slacks() : d.pants === 'shorts' ? TEX.shorts(d.pantsC) : null;
  const pm = pants ? toon('#ffffff', pants) : pantsM;
  const tw = 0.17 * S * th;
  if (d.pants === 'skirt') lathe([[0.001, -0.42 * S], [tw * bel * 1.2, -0.42 * S], [tw * bel * 1.12, -0.2 * S], [tw * bel * 1.02, 0.02 * S], [tw * 0.9, 0.1 * S], [0.001, 0.1 * S]], toon('#ffffff', torsoTex(d.torso)), hips, [0, 0, 0], 0.8);
  else lathe([[0.001, -0.1 * S], [tw * 0.92, -0.1 * S], [tw * 1.02, 0.0], [tw * 0.98, 0.1 * S], [0.001, 0.1 * S]], pm, hips, [0, 0, 0], 0.8);
  // spine + torso
  const spine = grp(hips, [0, 0.06 * S, 0]);
  const tl = 0.5 * S;
  const tMat = toon('#ffffff', torsoTex(d.torso));
  lathe([[0.001, 0], [tw * 0.98 * bel, 0], [tw * 1.06 * bel, tl * 0.25], [tw * 1.02 * Math.max(1, bel * 0.97), tl * 0.55], [tw * 1.12, tl * 0.82], [tw * 0.95, tl * 0.97], [0.05 * S, tl * 1.02], [0.001, tl * 1.03]], tMat, spine, [0, 0, 0], 0.72);
  if (d.apron) { const ap = toon('#ffffff', TEX.apron()); mesh(new THREE.CylinderGeometry(tw * 1.0 * bel, tw * 1.08 * bel, tl * 0.75, 24, 1, true, -0.95, 1.9), ap, spine, [0, tl * 0.3, 0.012], [1.03, 1, 0.78 * 1.04]);
    mesh(new THREE.TorusGeometry(tw * 1.03 * bel, 0.012, 6, 32), toon('#e04a3a'), spine, [0, tl * 0.5, 0], [1, 1, 0.76], [Math.PI / 2, 0, 0]); }
  if (d.torso === 'barong') { mesh(new THREE.TorusGeometry(0.058 * S, 0.014, 8, 20), toon('#f4efe2'), spine, [0, tl * 1.0, 0.004], [1, 1, 0.9], [Math.PI / 2 - 0.25, 0, 0]); }
  if (d.towel) { const tm = toon(d.towel, null, { side: THREE.DoubleSide }); const tg = grp(spine, [tw * 0.62, tl * 1.0, 0]);
    mesh(new THREE.CylinderGeometry(0.07 * S, 0.07 * S, 0.1 * S, 16, 1, true, 0, Math.PI), tm, tg, [0, -0.005 * S, 0], [1, 1, 1.25], [0, Math.PI / 2, Math.PI / 2]);
    mesh(new THREE.BoxGeometry(0.075 * S, 0.1 * S, 0.012 * S), tm, tg, [0, -0.05 * S, 0.095 * S], null, [0.25, 0, 0]);
    mesh(new THREE.BoxGeometry(0.085 * S, 0.22 * S, 0.012 * S), tm, tg, [0, -0.11 * S, -0.09 * S], null, [-0.15, 0, 0]); }
  // neck + head
  const neck = grp(spine, [0, tl * 1.0, 0]);
  mesh(new THREE.CylinderGeometry(0.045 * S, 0.05 * S, 0.1 * S, 12), skin, neck, [0, 0.03 * S, 0]);
  const head = grp(neck, [0, 0.08 * S + R * 0.92, 0.01]);
  if (d.headS) head.scale.set(...d.headS);
  mesh(new THREE.SphereGeometry(R, 40, 28), skin, head, [0, 0, 0], [1, 1.04, 0.98]);
  mesh(new THREE.SphereGeometry(R * 0.86, 32, 20), skin, head, [0, -R * 0.32, R * 0.12], [1.02, 0.8, 0.9]); // jaw / cheeks
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(R * 0.2, 12, 10), skin, head, [s * R * 0.98, -R * 0.08, 0], [0.5, 1, 0.8]); // ears
  mesh(new THREE.SphereGeometry(R * 0.13, 16, 12), toon(d.skin), head, [0, -R * 0.16, R * 0.95], [1.05, 0.9, 0.9]); // nose
  // face shell
  const fc = document.createElement('canvas'); fc.width = FACE_W; fc.height = FACE_H; const fg = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace;
  const shell = mesh(new THREE.SphereGeometry(R * 1.004, 40, 28, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 0.8, 1.6), new THREE.MeshToonMaterial({ map: ftex, transparent: true, alphaTest: 0.05, depthWrite: false, gradientMap: skin.gradientMap }), head, [0, 0, 0], [1, 1.04, 0.98]);
  shell.userData.noND = true; shell.castShadow = false; shell.renderOrder = 2;
  // eyes: eyeball (with iris texture), upper lid
  const eyeR = R * 0.27 * (d.eyeK ?? 1), it = irisTex(d.iris), eyeM = toon('#ffffff', it), lidM = toon(d.skin);
  const eyes = [];
  for (const s of [-1, 1]) {
    const pos = new THREE.Vector3(s * R * 0.36, R * 0.12, 0).setZ(Math.sqrt(R * R - (R * 0.36) ** 2 - (R * 0.12) ** 2) - eyeR * 0.68);
    const eg = grp(head, pos.toArray());
    const ball = mesh(new THREE.SphereGeometry(eyeR, 24, 16), eyeM, eg, [0, 0, 0], [1, 1.12, 1]);
    const lid = mesh(new THREE.SphereGeometry(eyeR * 1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidM, eg, [0, 0, 0], [1.04, 1.16, 1.04]);
    const brow = mesh(capsule(R * 0.05 * (d.browK ?? 1), R * 0.3), hairM, head, [s * R * 0.37, R * 0.5, 0], null, [0, 0, Math.PI / 2]);
    brow.position.z = Math.sqrt(Math.max(0, R * R * 1.02 - brow.position.x ** 2 - brow.position.y ** 2)) - R * 0.02;
    eyes.push({ s, eg, ball, lid, brow, by: brow.position.y, bz: brow.position.z });
  }
  if (d.glasses) { const gm = toon('#3a2a22'); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(eyeR * 1.45, R * 0.025, 6, 24), gm, head, [s * R * 0.37, R * 0.1, R * 0.98], [1, 0.85, 1]); mesh(capsule(R * 0.02, R * 0.12), gm, head, [0, R * 0.14, R * 1.0], null, [0, 0, Math.PI / 2]); }
  if (d.earring) for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(R * 0.07, 10, 8), toon('#f2c94c'), head, [s * R * 0.98, -R * 0.32, R * 0.05]);
  HAIR[d.hair](head, R, hairM);
  // arms + legs: smooth tapered "hose" tubes rebuilt every frame through the joints (no ball-joint seams)
  const hoses = [];
  const hose = (mat, rA, rB, t0, t1, chain, side = false) => { const h = mkHose(mat, rA, rB, t0, t1, side); root.add(h.mesh); h.chain = chain; hoses.push(h); return h; };
  const armLen = 0.62 * S, uaR = 0.05 * S * (th < 1 ? 0.88 : 1), sleeveM = d.sleeve ? toon(d.sleeve, null, { side: THREE.DoubleSide }) : skin;
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = grp(spine, [s * tw * 1.0, tl * 0.84, 0]);
    mesh(new THREE.SphereGeometry(uaR * 1.12, 16, 12), d.sleeve ? sleeveM : skin, sh, [0, 0, 0], [1, 1, 0.95]);
    const el = grp(sh, [0, -armLen * 0.5, 0]);
    const hand = grp(el, [0, -armLen * 0.46, 0]);
    const chain = [sh, el, hand];
    hose(skin, uaR * 0.98, uaR * 0.8, 0, 1, chain);
    if (d.sleeve) { if (d.sleeveLen >= 1) { hose(sleeveM, uaR * 1.12, uaR * 1.0, 0, 0.9, chain); hose(toon('#e8e1d0', null, { side: THREE.DoubleSide }), uaR * 1.04, uaR * 1.02, 0.86, 0.92, chain); }
      else hose(sleeveM, uaR * 1.3, uaR * 1.38, 0, 0.5 * d.sleeveLen + 0.04, chain); }
    mesh(new THREE.SphereGeometry(uaR * 1.18, 16, 12), skin, hand, [0, -uaR * 0.75, 0], [0.82, 1.08, 0.62]);
    mesh(capsule(uaR * 0.34, uaR * 0.5), skin, hand, [0, -uaR * 0.45, uaR * 0.62], null, [0.9, 0, 0]); // thumb (forward)
    if (d.redString && s === 1) mesh(new THREE.TorusGeometry(uaR * 0.86, uaR * 0.13, 6, 20), toon('#e0242c', null, { emissive: new THREE.Color('#5a0008') }), hand, [0, 0.03 * S, 0], null, [Math.PI / 2, 0, 0]);
    if (d.watch && s === -1) mesh(new THREE.TorusGeometry(uaR * 0.88, uaR * 0.2, 6, 20), toon('#c9a640'), hand, [0, 0.035 * S, 0], null, [Math.PI / 2, 0, 0]);
    arms.push({ s, sh, el, hand });
  }
  const legs = [], thR = 0.072 * S * th;
  for (const s of [-1, 1]) {
    const hp = grp(hips, [s * tw * 0.5, -0.02 * S, 0]);
    const kn = grp(hp, [0, -legLen * 0.5, 0]);
    const ft = grp(kn, [0, -legLen * 0.48, 0]);
    const chain = [hp, kn, ft], bare = d.shortLeg || d.pants === 'skirt';
    hose(bare ? skin : pm, thR, thR * 0.78, 0, 1, chain);
    if (d.shortLeg) hose(toon('#ffffff', pants, { side: THREE.DoubleSide }), thR * 1.35, thR * 1.4, 0, 0.34, chain);
    if (d.slipper) { mesh(new THREE.BoxGeometry(thR * 1.7, 0.022 * S, thR * 3.4), shoeM, ft, [0, -0.012 * S, thR * 0.6]); mesh(new THREE.SphereGeometry(thR * 0.85, 12, 10), skin, ft, [0, 0.022 * S, thR * 0.8], [1, 0.6, 1.7]); }
    else mesh(new THREE.SphereGeometry(thR * 1.08, 16, 12), shoeM, ft, [0, 0.01 * S, thR * 0.75], [1, 0.62, 1.9]);
    legs.push({ s, hp, kn, ft });
  }
  const rig = { root, body, hips, spine, neck, head, eyes, arms, legs, hoses, face: { fg, ftex, key: null }, S, hipY, legLen, tl };
  return { root, rig, def: d, key };
};

// ---------------- posing ----------------
// arm poses: [shoulder x (fwd +), shoulder z (out +), elbow x (bend +), hand]
const ARMP = {
  down: [0.05, 0.12, 0.15], relax: [0.1, 0.16, 0.35], hips: [0.0, 0.7, 1.9, 1.45], cross: [0.75, 0.12, 2.0, 1.25],
  reach: [1.25, 0.1, 0.2], offer: [0.95, 0.12, 0.6], hold: [0.55, 0.12, 1.3], holdHi: [0.9, 0.05, 1.6],
  wave: [0.2, 2.6, 0.6], point: [1.45, 0.25, 0.05], chest: [0.45, 0.08, 2.1, 1.15], mouth: [0.6, 0.1, 2.4], open: [0.6, 0.55, 0.7],
  shake: [0.6, 0.5, 0.9], wipe: [0.5, -0.05, 2.5], pocket: [-0.15, 0.06, 0.6], carry: [0.2, 0.5, 2.6], counter: [0.85, 0.1, 0.9],
};
const lerpP = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const armPose = (p) => (Array.isArray(p) ? p : ARMP[p] || ARMP.relax);

/**
 * p: { x,y,z, ry, mode:'stand'|'walk'|'run'|'sit', phase (walk cycle 0..1 per stride), armL, armR, armMix (0..1 to blend from relax),
 *      head:[yaw,pitch,roll] deg, ex, talk (frame or false), f (frame), seed, lean, bounce, gaze:[x,y] -1..1, blink override }
 */
export const setPose = (C, p) => {
  const r = C.rig, f = p.f ?? 0, seed = p.seed ?? 1, S = r.S;
  r.root.visible = p.visible !== false;
  r.root.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); r.root.rotation.y = (p.ry ?? 0) * D2R;
  const mode = p.mode || 'stand';
  // reset
  r.body.position.set(0, 0, 0); r.body.rotation.set(0, 0, 0); r.spine.rotation.set(0, 0, 0); r.hips.rotation.set(0, 0, 0); r.hips.position.y = r.hipY;
  let aL = armPose(p.armL || 'relax'), aR = armPose(p.armR || 'relax');
  const breath = Math.sin(f * 0.09 + seed) * 0.5 + 0.5;
  r.spine.scale.set(1 + 0.012 * breath, 1 + 0.008 * breath, 1 + 0.015 * breath);
  if (mode === 'walk' || mode === 'run') {
    const run = mode === 'run', ph = (p.phase ?? f / 30) * Math.PI * 2, amp = run ? 0.85 : 0.5;
    for (const L of r.legs) { const a = Math.sin(ph + (L.s > 0 ? 0 : Math.PI)); L.hp.rotation.set(-a * amp, 0, 0); L.kn.rotation.set(Math.max(0, Math.cos(ph + (L.s > 0 ? 0 : Math.PI))) * (run ? 1.5 : 0.85) + 0.05, 0, 0); L.ft.rotation.set(a * 0.25 - 0.05, 0, 0); }
    r.body.position.y = Math.abs(Math.cos(ph)) * 0.03 * S * (run ? 1.6 : 1) - 0.015 * S;
    r.spine.rotation.x = (run ? 0.28 : 0.08) + (p.lean ?? 0); r.spine.rotation.y = Math.sin(ph) * 0.1; r.hips.rotation.y = -Math.sin(ph) * 0.12;
    const sw = (s) => [-Math.sin(ph + (s > 0 ? Math.PI : 0)) * (run ? 0.9 : 0.5), 0.12, run ? 1.4 : 0.35];
    if (!p.armL || p.armL === 'swing') aL = sw(-1); if (!p.armR || p.armR === 'swing') aR = sw(1);
  } else if (mode === 'sit') {
    const sh = p.seatH ?? 0.46;
    r.hips.position.y = sh + 0.05 * S;
    for (const L of r.legs) { L.hp.rotation.set(-1.5, 0, L.s * 0.06); L.kn.rotation.set(1.5, 0, 0); L.ft.rotation.set(0, 0, 0); }
    r.spine.rotation.x = 0.05 + (p.lean ?? 0);
  } else {
    const w = Math.sin(f * 0.035 + seed * 2.3); // weight shift
    for (const L of r.legs) { L.hp.rotation.set(0, 0, L.s * 0.03 + w * 0.025); L.kn.rotation.set(0.04, 0, 0); L.ft.rotation.set(0, 0, -w * 0.025); }
    r.hips.position.x = w * 0.012 * S; r.hips.rotation.z = -w * 0.03; r.spine.rotation.z = w * 0.035;
    r.spine.rotation.x = (p.lean ?? 0) + 0.015 * Math.sin(f * 0.05 + seed);
  }
  if (p.bow) r.spine.rotation.x += p.bow;
  // arms
  const idleA = 0.04 * Math.sin(f * 0.07 + seed);
  for (const A of r.arms) {
    let P = A.s < 0 ? aL : aR; if (p.armMix !== undefined) P = lerpP(ARMP.relax, P, p.armMix);
    const wav = (A.s < 0 ? p.armL : p.armR) === 'wave' ? Math.sin(f * 0.5) * 0.35 : 0;
    const sk = (A.s < 0 ? p.armL : p.armR) === 'shake' ? Math.sin(f * 0.6) * 0.25 : 0;
    A.sh.rotation.set(-P[0] - idleA * 0.5, sk - A.s * (P[3] || 0), A.s * (P[1] + idleA * 0.3 + wav * 0.3), 'XZY');
    A.el.rotation.set(-P[2] - wav, 0, 0);
    A.hand.rotation.set(0, 0, 0);
  }
  r.root.updateMatrixWorld(true); for (const h of r.hoses) h.update(r.root, h.chain);
  // head
  const hd = p.head || [0, 0, 0], idl = [3 * Math.sin(f * 0.03 + seed), 2 * Math.sin(f * 0.05 + seed * 2), 2 * Math.sin(f * 0.04 + seed * 3)];
  const nod = p.talk !== undefined && p.talk !== false ? 3 * Math.sin(f * 0.35) : 0;
  r.neck.rotation.set((hd[1] + idl[1] + nod) * D2R * 0.4, (hd[0] + idl[0]) * D2R * 0.4, 0);
  r.head.rotation.set((hd[1] + idl[1] + nod) * D2R * 0.6, (hd[0] + idl[0]) * D2R * 0.6, (hd[2] + idl[2]) * D2R);
  // face
  const ex = p.ex || 'neutral', E = EXPR[ex] || EXPR.neutral;
  const talking = p.talk !== undefined && p.talk !== false;
  const tk = talking ? 1 + (((Math.floor(f / 3) + Math.floor(Math.sin(f * 1.7) * 2)) % 4) + 4) % 4 : 0;
  const fk = ex + '|' + tk;
  if (r.face.key !== fk) { drawFace(r.face.fg, ex, tk, C.def.skin); r.face.ftex.needsUpdate = true; r.face.key = fk; }
  const bl = p.blink ?? blinkAt(f, seed);
  const lid = clamp(Math.max(E.lid ?? 0.1, bl), -0.2, 1);
  const gz = p.gaze || [0, 0];
  for (const e of r.eyes) {
    e.lid.rotation.x = lerp(-1.45, 0.12, clamp((lid + 0.2) / 1.2));
    e.ball.rotation.set(-gz[1] * 0.35, gz[0] * 0.45, 0);
    const [up, tilt] = E.brow; e.brow.position.y = e.by + up * (S * 10) * 0.1 + (ex === 'shock' ? 0.01 : 0);
    e.brow.rotation.z = Math.PI / 2 + e.s * tilt;
  }
};

/** put a prop in a character's hand (right hand default); returns the group */
export const attach = (C, obj, side = 1, off = [0, -0.06, 0.04]) => { const A = C.rig.arms.find((a) => a.s === side); obj.position.set(...off); A.hand.add(obj); return obj; };
export { ARMP, EXPR };
