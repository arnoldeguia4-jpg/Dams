// Engine: toon materials, ink + DOF + grade post chain, painted primitives, canvas cards, light presets, motion helpers.
import * as THREE from './three.module.js';
export { THREE };

const _p = new URLSearchParams(location.search); export const W = +(_p.get("w") || 1080), H = Math.round(W * 16 / 9), FPS = 30;
export const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(40, W / H, 0.02, 2500);

// ---------------- motion helpers ----------------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }; // smootherstep
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
export const spring = (t, k = 7, d = 5) => { t = Math.max(0, t); return 1 - Math.exp(-d * t) * Math.cos(k * t); };
export const win = (f, a, b) => clamp((f - a) / (b - a));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
const crV = (pts, t) => { // Catmull-Rom through pts
  const n = pts.length - 1, s = clamp(t) * n, i = Math.min(n - 1, Math.floor(s)), u = s - i;
  const P = (k) => pts[clamp(k, 0, n)];
  return [0, 1, 2].map((c) => cr(P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c], u));
};
/** keys: [{f, pos, look, fov, roll, ease?, path?}] -> camera state at frame f (each key glides from the previous one) */
export const camFromKeys = (keys, f) => {
  let k = 0; while (k + 1 < keys.length && keys[k + 1].f <= f) k++;
  const A = keys[k], B = keys[k + 1];
  if (!B) return { pos: A.pos, look: A.look, fov: A.fov ?? 40, roll: A.roll ?? 0 };
  const e = (B.ease || ss)((f - A.f) / (B.f - A.f));
  const pos = B.path ? crV([A.pos, ...B.path, B.pos], e) : lerpV(A.pos, B.pos, e);
  return { pos, look: lerpV(A.look, B.look, e), fov: lerp(A.fov ?? 40, B.fov ?? 40, e), roll: lerp(A.roll ?? 0, B.roll ?? 0, e) };
};
/** flip-shake: sign alternates every frame, decays over n frames */
export const kick = (f, at, amp = 0.05, n = 7) => (f >= at && f < at + n ? amp * (1 - (f - at) / n) * ((f - at) % 2 ? -1 : 1) : 0);
export const idle = (f, seed) => ({ dx: 0.012 * Math.sin(f * 0.07 + seed), bob: 0.006 * Math.sin(f * 0.11 + seed * 2), tilt: 1.2 * Math.sin(f * 0.05 + seed * 3) });
export const blinkAt = (f, seed) => { const per = 42 + Math.floor(25 * ((Math.sin(seed * 91.7) + 1) / 2)), ph = (f + seed * 13) % per; return ph < 2 ? 1 : ph < 4 ? 0.5 : 0; };
export const q = (x, s = 0.02) => Math.round(x / s) * s;

// ---------------- materials ----------------
// painterly value noise (tileable): soft blotches + directional brush strokes; projected in object space along the dominant axis
const paintTex = (() => { const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); const wrap = (fn) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { g.save(); g.translate(dx, dy); fn(); g.restore(); } };
  for (let i = 0; i < 70; i++) { const x = r() * n, y = r() * n, R = 40 + r() * 80, v = r() > .5 ? 255 : 0, al = .05 + r() * .09; wrap(() => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${v},${v},${v},${al})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  g.lineCap = 'round'; for (let i = 0; i < 620; i++) { const x = r() * n, y = r() * n, l = 14 + r() * 54, a = -.35 + (r() - .5) * .9, v = r() > .5 ? 255 : 0, w = 2 + r() * 9, al = .03 + r() * .08; wrap(() => { g.strokeStyle = `rgba(${v},${v},${v},${al})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5 + 5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })();
export const painted = (mat, amt = 1) => { mat.onBeforeCompile = (sh) => { sh.uniforms.uPaint = { value: paintTex }; sh.uniforms.uAmt = { value: amt };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON; varying vec3 vVN; varying vec3 vVP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 sc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vOP = position * sc + modelMatrix[3].xyz * .37; vON = normal; vVN = normalMatrix * normal; vVP = (modelViewMatrix * vec4(position, 1.)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uPaint; uniform float uAmt; varying vec3 vOP; varying vec3 vON; varying vec3 vVN; varying vec3 vVP;')
    .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 an = abs(vON); vec2 uvP = an.y > max(an.x, an.z) ? vOP.xz : an.x > an.z ? vOP.zy : vOP.xy; float n1 = texture2D(uPaint, uvP * .42).r, n2 = texture2D(uPaint, uvP * 1.7 + .31).r; float n = (n1 * .6 + n2 * .4 - .5) * 2. * uAmt;
        diffuseColor.rgb *= 1. + n * 1.05; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (n > 0. ? vec3(1.1, 1.03, .88) : vec3(.9, .94, 1.12)), min(1., abs(n) * 2.)); }`)
    .replace('#include <opaque_fragment>', `{ float fr = pow(1. - clamp(abs(dot(normalize(vVN), normalize(-vVP))), 0., 1.), 3.); outgoingLight += diffuseColor.rgb * fr * .38 * uAmt; }\n#include <opaque_fragment>`); };
  mat.customProgramCacheKey = () => 'painted' + amt; return mat; };
export const toon = (c, map = null, extra = {}) => painted(new THREE.MeshLambertMaterial({ color: new THREE.Color(c), map, ...extra }), map ? .6 : 1);
export const unlit = (c, map = null, extra = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), map, ...extra });

const ndWorld = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD;
    void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD;
    void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
export const ndCardMat = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD;
    void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD;
    void main(){ if(texture2D(map, vUv).a < .5) discard; gl_FragColor = vec4(0.,0.,0., -vD); }`,
  side: THREE.DoubleSide,
});

// ---------------- primitives ----------------
/** box with UVs scaled to metres (texture repeats every `tm` m) */
export const tbox = (w, h, d, mat, o = {}) => {
  const mn = Math.min(w, h, d), bev = o.bev ?? Math.min(.045, mn * .32), rnd = bev > .008, sg = rnd ? 3 : 1, g = new THREE.BoxGeometry(w, h, d, sg, sg, sg), uv = g.attributes.uv, tm = o.tm ?? 1;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const per = (sg + 1) ** 2; for (let f = 0; f < 6; f++) for (let k = 0; k < per; k++) { const i = f * per + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tm, uv.getY(i) * dims[f][1] / tm); }
  if (rnd) { const P = g.attributes.position, N = g.attributes.normal, hx = [w / 2, h / 2, d / 2], v = [0, 0, 0]; // pull the outer vertex ring onto a rounded corner
    for (let i = 0; i < P.count; i++) { const q0 = [P.getX(i), P.getY(i), P.getZ(i)]; let l = 0; const inner = q0.map((c, a) => { const lim = hx[a] - bev, s = Math.sign(c); return Math.abs(c) > hx[a] - 1e-6 ? s * lim : s * lim * (lim > 0 ? 1 : 0); }); const n0 = [N.getX(i), N.getY(i), N.getZ(i)];
      // ring vertices (|c| < hx) sit at the start of the bevel, border ones at 45 degrees
      for (let a = 0; a < 3; a++) { v[a] = Math.abs(n0[a]) > .5 ? n0[a] : Math.abs(q0[a]) > hx[a] - 1e-6 ? Math.sign(q0[a]) : 0; l += v[a] * v[a]; } l = Math.sqrt(l);
      P.setXYZ(i, inner[0] + v[0] / l * bev, inner[1] + v[1] / l * bev, inner[2] + v[2] / l * bev); N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), f = Math.floor(i / per); const [uu, vv] = [[d / 2 - Z, Y + h / 2], [Z + d / 2, Y + h / 2], [X + w / 2, d / 2 - Z], [X + w / 2, Z + d / 2], [X + w / 2, Y + h / 2], [w / 2 - X, Y + h / 2]][f]; uv.setXY(i, uu / tm, vv / tm); } }
  return place(new THREE.Mesh(g, mat), o);
};
export const place = (m, o = {}) => {
  m.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);
  if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz;
  if (o.s) m.scale.setScalar(o.s);
  m.castShadow = o.cast ?? true; m.receiveShadow = true;
  (o.parent || scene).add(m); return m;
};
export const cyl = (rt, rb, h, mat, o = {}) => place(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 24, 1, !!o.open), mat), o);
export const sph = (r, mat, o = {}) => place(new THREE.Mesh(new THREE.SphereGeometry(r, o.seg ?? 24, 16), mat), o);
export const cone = (r, h, mat, o = {}) => place(new THREE.Mesh(new THREE.ConeGeometry(r, h, o.seg ?? 20), mat), o);
export const plane = (w, h, mat, o = {}) => place(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), { cast: false, ...o });
export const group = (o = {}) => place(new THREE.Group(), o);

// ---------------- foliage (instanced, hidden from the depth pass) ----------------
export const windU = { value: 0 };
const leafMat = (sway) => { const m = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide, vertexColors: true }); m.onBeforeCompile = (sh) => { sh.uniforms.uT = windU; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <beginnormal_vertex>', sway ? 'vec3 objectNormal = vec3(0., 1., 0.);' : '#include <beginnormal_vertex>').replace('#include <project_vertex>', `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.); mvPosition.x += ${sway ? 'position.y * .22 * instanceMatrix[1].y' : '.03'} * sin(uT * 2.2 + instanceMatrix[3].x * 1.3 + instanceMatrix[3].z * .9); mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`);
    if (sway) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); else sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; m.customProgramCacheKey = () => 'leaf' + sway; return m; };
const rndS = (seed) => { let s = seed * 7919 + 17; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const geo = (pos, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return g; };
// one tuft = 5 curved blades
const tuftGeo = (() => { const p = [], c = [], r = rndS(3); for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(), x = Math.cos(a) * .05, z = Math.sin(a) * .05, l = .08 + r() * .07, h = .65 + r() * .4, w = .028, px = -Math.sin(a) * w, pz = Math.cos(a) * w, mx = x + Math.cos(a) * l * .4, mz = z + Math.sin(a) * l * .4, tx = x + Math.cos(a) * l * 1.6, tz = z + Math.sin(a) * l * 1.6;
  p.push(x - px, 0, z - pz, x + px, 0, z + pz, mx - px * .8, h * .55, mz - pz * .8, x + px, 0, z + pz, mx + px * .8, h * .55, mz + pz * .8, mx - px * .8, h * .55, mz - pz * .8, mx - px * .8, h * .55, mz - pz * .8, mx + px * .8, h * .55, mz + pz * .8, tx, h, tz); const lo = [.62, .7, .6], mi = [.95, 1, .85], hi = [1.35, 1.3, 1.0]; c.push(...lo, ...lo, ...mi, ...lo, ...mi, ...mi, ...mi, ...mi, ...hi); } return geo(p, c); })();
const grassMat = leafMat(1), foliMat = leafMat(0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
/** spots: fn(r) -> [x, z, scale] | null */
export const grassField = (parent, n, spots, cols = ['#58b030', '#74c83a', '#8ad848', '#4aa034'], y = 0, h = .17) => { const im = new THREE.InstancedMesh(tuftGeo, grassMat, n), r = rndS(n); let k = 0; for (let i = 0; i < n; i++) { const s = spots(r); if (!s) continue; const hh = h * (s[2] || 1) * (.7 + r() * .6); _q.setFromEuler(_e.set(0, r() * 6.28, 0)); _m.compose(new THREE.Vector3(s[0], y, s[1]), _q, new THREE.Vector3(hh * 1.5 + .06, hh, hh * 1.5 + .06)); im.setMatrixAt(k, _m); im.setColorAt(k, _c.set(cols[Math.floor(r() * cols.length)])); k++; } im.count = k; im.userData.noND = true; im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; parent.add(im); return im; };
const leafGeo = (() => { const g = geo([0, 0, 0, .28, .5, .05, 0, 1, 0, 0, 0, 0, 0, 1, 0, -.28, .5, .05], [.75, .8, .8, 1, 1, 1, 1.2, 1.15, 1, .75, .8, .8, 1.2, 1.15, 1, .95, 1, 1]); return g; })();
/** leafy blob: leaves on lumpy spheres; blobs [[x,y,z,r],...]. Normals are baked from the blob so it shades like a volume. */
export const foliage = (parent, blobs, per = 130, cols = ['#3f9a34', '#56b03a', '#2f8438', '#78c444'], size = .34, seed = 1, cast = true) => { const r = rndS(seed + 11); let pos = [], col = [], nor = []; const v = new THREE.Vector3(), base = leafGeo.attributes.position, bc = leafGeo.attributes.color;
  for (const [bx, by, bz, br] of blobs) { const n = Math.round(per * Math.max(.5, br)); for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u), N = [s * Math.cos(a), u, s * Math.sin(a)], rr = br * (.8 + r() * .28), sz = size * (.7 + r() * .7) * (.6 + br * .4); _e.set(r() * 1.6 - .8 + (1 - u) * .7, a * -1 + 1.57 + r() - .5, r() * 1.6 - .8); _q.setFromEuler(_e); _c.set(cols[Math.floor(r() * cols.length)]).multiplyScalar(.72 + .36 * (u * .5 + .5)); for (let k = 0; k < 6; k++) { v.set(base.getX(k) * sz, base.getY(k) * sz - sz * .5, base.getZ(k) * sz).applyQuaternion(_q); pos.push(bx + N[0] * rr + v.x, by + N[1] * rr + v.y, bz + N[2] * rr + v.z); col.push(_c.r * bc.getX(k), _c.g * bc.getY(k), _c.b * bc.getZ(k)); nor.push(...N); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); const m = new THREE.Mesh(g, leafStatic); m.castShadow = cast; m.receiveShadow = true; parent.add(m); for (const [bx, by, bz, br] of blobs) sph(br * .84, toon(cols[2]), { x: bx, y: by, z: bz, parent, seg: 10, cast: false }); return m; };
const leafStatic = (() => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; return m; })();
/** feather palm / banana fronds from an origin */
export const fronds = (parent, n, len, leaf, cols = ['#3c9a3a', '#5cb444', '#2c8038'], seed = 1, up = .55) => { const r = rndS(seed + 5), pos = [], col = [], nor = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * .3, L = len * (.85 + r() * .3), rise = up * (.5 + r() * .8), K = 15, pt = (t) => [Math.cos(a) * L * t, L * (rise * t - (rise + .35) * t * t * 1.15), Math.sin(a) * L * t]; _c.set(cols[i % cols.length]); for (let k = 1; k <= K; k++) { const t = k / K, A = pt((k - 1) / K), B = pt(t), w = leaf * Math.sin(Math.PI * Math.min(1, t * .86 + .12)) * (.85 + r() * .3); for (const s of [-1, 1]) { const ex = B[0] + Math.cos(a) * w * .45 - Math.sin(a) * s * w, ez = B[2] + Math.sin(a) * w * .45 + Math.cos(a) * s * w, ey = B[1] - w * .42, M = [A[0] * .3 + B[0] * .7, A[1] * .3 + B[1] * .7 + .02, A[2] * .3 + B[2] * .7]; pos.push(...A, ex, ey, ez, ...B, ...A, ex, ey, ez, ...M); const sh = .8 + r() * .45; for (let q = 0; q < 6; q++) { const d = q === 1 || q === 4 ? 1.25 : .8; col.push(_c.r * sh * d, _c.g * sh * d, _c.b * sh * d); nor.push(Math.cos(a) * .3, .9, Math.sin(a) * .3); } } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); const m = new THREE.Mesh(g, leafStatic); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

// ---------------- sky ----------------
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: `varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 vW; void main(){ float t = clamp(vW.y*1.9+.02,0.,1.); gl_FragColor = vec4(mix(hor, top, pow(t,.62)),1.); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
export const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyMat);
sky.userData.noND = true; sky.renderOrder = -10; scene.add(sky);

// ---------------- lights ----------------
export const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
export const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x8a7a66, 1.0); scene.add(hemi);
scene.fog = new THREE.Fog(0xb8d0ec, 30, 400);
export const LIGHTS = {
  day: { az: 25, el: 50, sun: '#fff3df', si: 2.6, sky: '#cfe3ff', gnd: '#8a7a66', hi: 1.15, top: '#3e7fd2', hor: '#b8d0ec', fog: [40, 420], card: [1, 1, 1], sat: 1.08, gain: 1.0 },
  lab: { az: 4, el: 50, sun: '#fff1d8', si: 2.4, sky: '#e6eeff', gnd: '#a08c70', hi: 1.3, top: '#5d93d9', hor: '#cfe0f2', fog: [60, 500], card: [1, 1, 1], sat: 1.06, gain: 1.0 },
  golden: { az: 20, el: 18, sun: '#ffcf96', si: 2.3, sky: '#c9a4c8', gnd: '#5a4a6a', hi: 0.95, top: '#ffc47c', hor: '#f3b2a0', fog: [40, 360], card: [1.06, 0.93, 0.8], sat: 1.1, gain: 1.0 },
  night: { az: -30, el: 40, sun: '#a9c0ff', si: 1.6, sky: '#8a9ed8', gnd: '#3a3c5c', hi: 1.35, top: '#141c3c', hor: '#33427a', fog: [30, 300], card: [0.62, 0.68, 0.95], sat: 0.95, gain: 1.0 },
  underwater: { az: 0, el: 70, sun: '#7fd0d8', si: 1.2, sky: '#3a8a9a', gnd: '#1a3a40', hi: 1.3, top: '#0f3a4a', hor: '#1f5f6a', fog: [3, 42], card: [0.62, 0.82, 0.88], sat: 0.95, gain: 1.0 },
  fog: { az: 20, el: 14, sun: '#ffe0b8', si: 1.6, sky: '#d8d4cc', gnd: '#8a8478', hi: 1.2, top: '#c9c6c0', hor: '#e6e2da', fog: [2, 26], card: [0.95, 0.94, 0.92], sat: 0.95, gain: 1.0 },
  museum: { az: 20, el: 60, sun: '#ffe6c0', si: 1.8, sky: '#c9b8a0', gnd: '#3a3030', hi: 1.1, top: '#2a2a34', hor: '#4a4450', fog: [60, 400], card: [1.0, 0.95, 0.88], sat: 1.05, gain: 1.0 },
  stage: { az: 10, el: 40, sun: '#ffd9a0', si: 3.0, sky: '#8a6a7a', gnd: '#3a2430', hi: 0.7, top: '#2a1622', hor: '#5a2a38', fog: [40, 300], card: [1.08, 0.97, 0.86], sat: 1.12, gain: 1.0 },
};
Object.assign(LIGHTS, {
  noon: { az: 38, el: 42, sun: '#fff0cc', si: 3.3, sky: '#9cc8ff', gnd: '#7c9a5a', hi: 1.55, top: '#0f5fd0', hor: '#8fd4f4', fog: [45, 330], card: [1, 1, 1], sat: 1.22, gain: 1.03, cloud: '#ffffff' },
  dusk: { az: 48, el: 20, sun: '#ffb060', si: 3.5, sky: '#b49cf0', gnd: '#8a5a5a', hi: 1.3, top: '#3a3aa8', hor: '#ffae7c', fog: [45, 330], card: [1.05, .95, .86], sat: 1.2, gain: 1.03, cloud: '#ffc4a4' },
  gabi: { az: -32, el: 40, sun: '#8fb0ff', si: 1.9, sky: '#6a84ee', gnd: '#3c3a78', hi: 1.35, top: '#0c1650', hor: '#3c58b8', fog: [30, 240], card: [.8, .85, 1.03], sat: 1.15, gain: 1.03, cloud: '#5a70c8' },
  ulan: { az: -14, el: 52, sun: '#b4ccf4', si: 1.5, sky: '#809ce0', gnd: '#3e4a68', hi: 1.4, top: '#1e3068', hor: '#5c7cb0', fog: [14, 110], card: [.84, .9, 1.0], sat: 1.1, gain: 1.03, cloud: '#6a80b0' },
  loob: { az: 12, el: 50, sun: '#fff0cc', si: 2.9, sky: '#e4e2ff', gnd: '#c08a5a', hi: 1.5, top: '#1f6fd8', hor: '#8fd4f4', fog: [60, 500], card: [1, .99, .96], sat: 1.2, gain: 1.03, cloud: '#ffffff' },
  loobgabi: { az: 24, el: 46, sun: '#8ea6ff', si: 1.5, sky: '#7a80e0', gnd: '#5a3a60', hi: 1.3, top: '#0c1650', hor: '#3c58b8', fog: [60, 500], card: [.86, .86, 1], sat: 1.14, gain: 1.03, cloud: '#5a70c8' },
  presinto: { az: 10, el: 52, sun: '#fff6e0', si: 2.7, sky: '#cfe2ff', gnd: '#8a8aa0', hi: 1.45, top: '#1f6fd8', hor: '#8fd4f4', fog: [60, 500], card: [1, 1, 1], sat: 1.18, gain: 1.03, cloud: '#ffffff' },
  tensyon: { az: 42, el: 32, sun: '#ffc27c', si: 3.1, sky: '#8a8cf0', gnd: '#5a4a6a', hi: 1.25, top: '#2a2a90', hor: '#a088d0', fog: [45, 330], card: [1, .95, .93], sat: 1.18, gain: 1.03, cloud: '#b0a0d4' },
  alaala: { az: -28, el: 40, sun: '#a0b4ff', si: 1.7, sky: '#7484d8', gnd: '#3a3a5e', hi: 1.3, top: '#141c50', hor: '#4458a0', fog: [18, 150], card: [.84, .88, 1], sat: .72, gain: 1.03, cloud: '#6070b0' },
});
export const look = { sat: 1.08, gain: 1, card: [1, 1, 1], flash: 0, cInf: 0, focus: 5, vig: 0.28, fade: 0, inkR: 2.4, zoomB: 0, whip: [0, 0], iris: 2, bloom: 0, rays: 0, sunUV: [0.75, 0.9], dust: 0, time: 0, warm: 0 };
const cTmp = new THREE.Color(), cTmp2 = new THREE.Color();
const mixHex = (a, b, t) => '#' + cTmp.set(a).lerp(cTmp2.set(b), t).getHexString();
/** apply a preset (or a blend of two presets with t) around an action point `at` */
export const applyLight = (name, at = [0, 0, 0], name2 = null, t = 0, span = 14) => {
  const A = LIGHTS[name], B = name2 ? LIGHTS[name2] : A;
  const m = (k) => lerp(A[k], B[k], t), mh = (k) => mixHex(A[k], B[k], t);
  const az = THREE.MathUtils.degToRad(m('az')), el = THREE.MathUtils.degToRad(m('el'));
  sun.position.set(at[0] + 40 * Math.cos(el) * Math.sin(az), at[1] + 40 * Math.sin(el), at[2] + 40 * Math.cos(el) * Math.cos(az));
  sun.target.position.set(...at); sun.color.set(mh('sun')); sun.intensity = m('si');
  const sc = sun.shadow.camera; sc.left = sc.bottom = -span; sc.right = sc.top = span; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
  hemi.color.set(mh('sky')); hemi.groundColor.set(mh('gnd')); hemi.intensity = m('hi');
  skyMat.uniforms.top.value.set(mh('top')); skyMat.uniforms.hor.value.set(mh('hor'));
  scene.fog.color.set(mh('hor')); scene.fog.near = lerp(A.fog[0], B.fog[0], t); scene.fog.far = lerp(A.fog[1], B.fog[1], t);
  look.card = [0, 1, 2].map((i) => lerp(A.card[i], B.card[i], t)); look.sat = m('sat'); look.gain = m('gain'); look.cloud = A.cloud || '#ffffff';
};

// ---------------- cards ----------------
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(30,20,40,0.55)'); gr.addColorStop(0.5, 'rgba(30,20,40,0.35)'); gr.addColorStop(1, 'rgba(30,20,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; })();
const cards = new Map();
const mkCard = (id, cw, ch, opts) => {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: opts.soft ? 0.02 : 0.5, alphaToCoverage: !opts.soft, transparent: !!opts.soft, depthWrite: !opts.soft, side: THREE.DoubleSide, fog: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.userData.nd = opts.soft ? null : ndCardMat(tex); if (opts.soft) mesh.userData.noND = true;
  mesh.castShadow = !opts.soft && !opts.noShadow;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  scene.add(mesh);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false }));
  blob.rotation.x = -Math.PI / 2; blob.userData.noND = true; blob.renderOrder = 1; scene.add(blob);
  const card = { id, c, g: c.getContext('2d'), tex, mesh, blob, key: null, used: false, opts };
  cards.set(id, card); return card;
};
export const beginCards = () => { for (const c of cards.values()) c.used = false; };
export const endCards = () => { for (const c of cards.values()) if (!c.used) { c.mesh.visible = false; c.blob.visible = false; } };
/** a card: { id, kind:'char'|'fx', pos:[x,y,z], h (m), draw(g), key, yaw:'cam'|'full'|number, blob, soft, res:[w,h] } */
export const putCard = (a) => {
  const res = a.res || (a.kind === 'char' ? [1200, 2000] : [512, 512]);
  const card = cards.get(a.id) || mkCard(a.id, res[0], res[1], a);
  card.used = true;
  if (card.key !== a.key) { card.g.clearRect(0, 0, card.c.width, card.c.height); a.draw(card.g); card.tex.needsUpdate = true; card.key = a.key; }
  const m = card.mesh; m.visible = true; m.castShadow = a.kind === 'char' || a.shadow === true;
  const h = a.h ?? 2.25, w = h * res[0] / res[1];
  m.scale.set(w, h, 1);
  let [x, y, z] = a.pos;
  if (a.kind === 'char') y += (975 - 500) / 1000 * h * -1 + h / 2 + (1000 - 975) / 1000 * h * 0; // soles at pos.y
  if (a.kind === 'char') y = a.pos[1] + h / 2 - (1000 - 975) / 1000 * h;
  m.position.set(x, y, z);
  if (a.yaw === 'full') m.quaternion.copy(camera.quaternion);
  else if (typeof a.yaw === 'number') m.rotation.set(a.tiltX || 0, a.yaw, 0);
  else { m.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), 0); }
  if (a.roll) m.rotateZ(a.roll);
  m.material.color.setRGB(...(a.unlit ? [1, 1, 1] : look.card));
  m.material.opacity = a.opacity ?? 1;
  m.renderOrder = a.order ?? 0;
  const b = card.blob; b.visible = a.kind === 'char' && a.blob !== false;
  if (b.visible) { const bw = (a.blobW ?? 0.8) * h / 2.25; b.scale.set(bw, bw * 0.55, 1); b.position.set(x, a.pos[1] + 0.006, z); }
  return card;
};

// ---------------- post ----------------
const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const rtColor = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, samples: 4 });
const rtND = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, rtOpts);
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadScene = new THREE.Scene();
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quadScene.add(quad);
const QV = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }`;
const inkMat = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rtColor.texture }, tN: { value: rtND.texture }, res: { value: new THREE.Vector2(W, H) }, r: { value: 2.4 }, inkCol: { value: new THREE.Color('#0b0a0c') } },
  vertexShader: QV,
  fragmentShader: `uniform sampler2D tC; uniform sampler2D tN; uniform vec2 res; uniform float r; uniform vec3 inkCol; varying vec2 vUv;
    void main(){
      vec3 col = texture2D(tC, vUv).rgb; vec4 C = texture2D(tN, vUv);
      if (C.a <= 0. || r < .1) { gl_FragColor = vec4(col,1.); return; }
      float dC = C.a; vec3 nC = C.rgb*2.-1.; float ink = 0.;
      for (int i=0;i<8;i++){
        float a = float(i)*0.785398; vec2 o = vec2(cos(a), sin(a))*r/res;
        vec4 N = texture2D(tN, vUv+o);
        if (N.a < 0.) continue;
        float dN = N.a == 0. ? 1e4 : N.a;
        if (dN - dC > max(0.03, 0.03*dC)) ink = 1.;
        else if (N.a > 0. && abs(dN-dC) < 0.08*dC) { vec3 nN = N.rgb*2.-1.; if (dot(nC,nN) < 0.8) ink = max(ink, 0.85); }
      }
      ink *= 1. - smoothstep(140., 520., dC);
      gl_FragColor = vec4(mix(col, inkCol, ink), 1.);
    }`,
});
const N_TAPS = 48;
const finalMat = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rtInk.texture }, tN: { value: rtND.texture }, res: { value: new THREE.Vector2(W, H) }, cInf: { value: 0 }, focus: { value: 5 }, maxC: { value: 26 },
    sat: { value: 1.08 }, gain: { value: 1 }, vig: { value: 0.28 }, flash: { value: 0 }, fade: { value: 0 },
    zoomB: { value: 0 }, whip: { value: new THREE.Vector2() }, iris: { value: 2 }, irisC: { value: new THREE.Vector2(0.5, 0.55) },
    bloom: { value: 0 }, rays: { value: 0 }, sunUV: { value: new THREE.Vector2(0.75, 0.9) }, dust: { value: 0 }, time: { value: 0 }, warm: { value: 0 } },
  vertexShader: QV,
  fragmentShader: `uniform sampler2D tC; uniform sampler2D tN; uniform vec2 res; uniform float cInf, focus, maxC, sat, gain, vig, flash, fade, zoomB, iris, bloom, rays, dust, time, warm; uniform vec2 whip, irisC, sunUV; varying vec2 vUv;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float depthAt(vec2 uv){ float a = texture2D(tN, uv).a; return a == 0. ? 1e4 : abs(a); }
    float coc(float d){ return clamp(cInf*abs(1.-focus/d), 0., maxC); }
    void main(){
      vec3 col = texture2D(tC, vUv).rgb;
      if (cInf > 0.3) {
        float d0 = depthAt(vUv), c0 = coc(d0);
        vec3 acc = col; float wsum = 1.;
        float R = max(c0, 0.0);
        if (R > 0.5) {
          for (int i=1;i<${N_TAPS};i++){
            float fi = float(i), rr = sqrt(fi/${N_TAPS}.)*R, a = fi*2.39996;
            vec2 o = vec2(cos(a), sin(a))*rr/res;
            float ds = depthAt(vUv+o), cs = coc(ds);
            float w = (ds >= d0 - 0.05*d0) ? 1. : smoothstep(rr-1., rr+1., cs);
            acc += texture2D(tC, vUv+o).rgb*w; wsum += w;
          }
          col = acc/wsum;
        }
      }
      if (zoomB > 0.001 || length(whip) > 0.0005) {   // transition blurs: radial zoom + directional whip
        vec3 acc2 = vec3(0.); vec2 dz = (vUv - vec2(.5)) * zoomB;
        for (int i = 0; i < 28; i++) { float t = float(i) / 27. - .5 + (h21(vUv * 913. + float(i)) - .5) / 27.; acc2 += texture2D(tC, vUv - dz * (t + .5) + whip * t).rgb; }
        col = mix(col, acc2 / 28., 1.);
      }
      if (bloom > 0.001) {   // soft bloom: blurred bright parts added back
        vec3 b = vec3(0.);
        for (int i = 0; i < 12; i++) { float a = float(i) * 0.5236; for (int r = 1; r < 4; r++) { vec2 o = vec2(cos(a), sin(a)) * float(r) * 9. / res; vec3 c = texture2D(tC, vUv + o).rgb; b += max(c - 0.62, 0.); } }
        col += b / 36. * bloom * 2.2;
      }
      if (rays > 0.001) {    // god rays: march toward the sun position, accumulating bright sky/light
        vec2 d = (sunUV - vUv) / 32.; vec2 uv = vUv; float il = 1.; vec3 acc3 = vec3(0.);
        for (int i = 0; i < 32; i++) { uv += d; float sky = step(5e3, depthAt(uv)); vec3 c = texture2D(tC, uv).rgb; float br = max(dot(c, vec3(.33)) - 0.45, 0.) * sky; acc3 += c * br * il; il *= 0.95; }
        col += acc3 * rays * 0.2 * vec3(1.0, 0.92, 0.75);
      }
      if (dust > 0.001) {    // floating dust motes catching the light
        vec2 g = vUv * vec2(1., res.y / res.x) * 22.; g.y -= time * 0.35; g.x += sin(time * 0.3 + g.y * 0.2) * 0.4;
        vec2 id = floor(g), f = fract(g) - 0.5; float rnd = h21(id); vec2 off = vec2(h21(id + 3.1), h21(id + 7.7)) - 0.5;
        float m = smoothstep(0.08, 0.0, length(f - off * 0.6)) * step(0.82, rnd) * (0.5 + 0.5 * sin(time * 2. + rnd * 30.));
        col += vec3(1.0, 0.93, 0.78) * m * dust;
      }
      if (warm > 0.001) col *= mix(vec3(1.), vec3(1.08, 0.98, 0.86), warm);
      col *= gain;
      float l = dot(col, vec3(.2126,.7152,.0722)); col = mix(vec3(l), col, sat);
      col = col/(1.+max(col-0.85,0.)*0.6);
      vec2 p = vUv-.5; col *= 1. - vig*smoothstep(.25,.85,length(p*vec2(1.,.75))*1.4);
      col = mix(col, vec3(1.), flash); col = mix(col, vec3(0.), fade);
      if (iris < 1.5) { vec2 q = (vUv - irisC) * vec2(1., res.y / res.x); float dq = length(q); col = mix(col, vec3(0.), smoothstep(iris - 0.003, iris + 0.003, dq)); col = mix(col, vec3(0.), (1. - smoothstep(0., 0.008, abs(dq - iris))) * step(0.01, iris)); }
      gl_FragColor = linearToOutputTexel(vec4(clamp(col,0.,1.),1.));
    }`,
});

const swapped = [];
const ndPass = () => {
  scene.fog && (scene.userData.fog = scene.fog); const fog = scene.fog; scene.fog = null;
  const bg = scene.background; scene.background = null;
  scene.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    if (o.userData.noND) { o.visible = false; swapped.push([o, null]); return; }
    swapped.push([o, o.material]); o.material = o.userData.nd || ndWorld;
  });
  renderer.shadowMap.enabled = false;
  renderer.setRenderTarget(rtND); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
  renderer.shadowMap.enabled = true;
  for (const [o, m] of swapped) { if (m) o.material = m; else o.visible = true; }
  swapped.length = 0; scene.fog = fog; scene.background = bg;
};

export const renderAll = () => {
  sky.position.copy(camera.position);
  camera.updateMatrixWorld();
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  ndPass();
  inkMat.uniforms.r.value = look.inkR;
  quad.material = inkMat; renderer.setRenderTarget(rtInk); renderer.render(quadScene, quadCam);
  const u = finalMat.uniforms;
  u.cInf.value = look.cInf; u.focus.value = look.focus; u.sat.value = look.sat; u.gain.value = look.gain; u.vig.value = look.vig; u.flash.value = look.flash; u.fade.value = look.fade; u.zoomB.value = look.zoomB || 0; u.whip.value.set(...(look.whip || [0, 0])); u.iris.value = look.iris ?? 2; u.bloom.value = look.bloom || 0; u.rays.value = look.rays || 0; u.sunUV.value.set(...(look.sunUV || [0.75, 0.9])); u.dust.value = look.dust || 0; u.time.value = look.time || 0; u.warm.value = look.warm || 0;
  quad.material = finalMat; renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
};

export const setCam = (st, shake = [0, 0]) => {
  camera.position.set(...st.pos);
  camera.fov = st.fov; camera.updateProjectionMatrix();
  camera.up.set(0, 1, 0); camera.lookAt(...st.look);
  camera.rotateZ(THREE.MathUtils.degToRad(st.roll || 0));
  if (shake[0] || shake[1]) { camera.translateX(shake[0]); camera.translateY(shake[1]); }
};
