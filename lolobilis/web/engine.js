// Realistic engine: physically based materials, ACES tone mapping, sky + image-based lighting, soft sun shadows,
// a lens overlay (vignette, grain, slight chromatic fringe) and camera helpers. Size: ?w=1080&h=1920 (default vertical).
import * as THREE from './three.module.js';
export { THREE };

const qs = new URLSearchParams(location.search);
export const W = +(qs.get('w') || 1080), H = +(qs.get('h') || 1920), FPS = 30;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; cv.style.width = W + 'px'; cv.style.height = H + 'px';
export const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 3000);
scene.add(camera);

// ---------------- math / motion ----------------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const win = (f, a, b) => clamp((f - a) / (b - a));
export const deg = Math.PI / 180;

// ---------------- sky ----------------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: true,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, gnd: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, haze: { value: 0.5 }, clouds: { value: 0.5 } },
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `uniform vec3 top, hor, gnd, sunDir, sunCol; uniform float haze, clouds; varying vec3 vP;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float t=0., a=.5; for(int i=0;i<6;i++){ t+=a*n(p); p*=2.03; a*=.5; } return t; }
    void main(){ vec3 d = normalize(vP); float y = d.y;
      vec3 c = y > 0. ? mix(hor, top, pow(clamp(y,0.,1.), 0.55)) : mix(hor, gnd, pow(clamp(-y*3.,0.,1.),0.7));
      float s = max(dot(d, normalize(sunDir)), 0.);
      c += sunCol * (pow(s, 900.) * 30. + pow(s, 12.) * 0.35 * haze + pow(s, 3.) * 0.18 * haze);
      if (y > 0.01) { vec2 uv = d.xz / (y + 0.12) * 1.6; float cl = smoothstep(0.52 - clouds*0.25, 0.82, fbm(uv + 3.7));
        vec3 cc = mix(vec3(1.0), sunCol, 0.35) * (0.85 + 0.4*pow(s,4.)); c = mix(c, cc, cl * smoothstep(0.01, 0.2, y) * 0.85); }
      gl_FragColor = vec4(c, 1.); }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 48, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

// ---------------- lights ----------------
export const sun = new THREE.DirectionalLight('#fff2dc', 3.2); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
scene.add(sun); scene.add(sun.target);
export const hemi = new THREE.HemisphereLight('#bcd4ff', '#6a5a48', 0.35); scene.add(hemi);
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene(); const envSky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMat); envScene.add(envSky);
const envGround = new THREE.Mesh(new THREE.CircleGeometry(9, 24), new THREE.MeshBasicMaterial({ color: '#6a6458' })); envGround.rotation.x = -Math.PI / 2; envGround.position.y = -0.5; envScene.add(envGround);
let envRT = null;

/**
 * setLight({ sunEl, sunAz, sunColor, sunI, top, hor, gnd, haze, clouds, fog, fogDensity, exposure, hemiI, focus:[x,y,z], span })
 * sunEl/sunAz in degrees; focus/span frame the shadow camera around the action.
 */
export const setLight = (L) => {
  const el = (L.sunEl ?? 35) * deg, az = (L.sunAz ?? 40) * deg; const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  skyMat.uniforms.top.value.set(L.top || '#3a6ab0'); skyMat.uniforms.hor.value.set(L.hor || '#cfe0ee'); skyMat.uniforms.gnd.value.set(L.gnd || '#5a5448');
  skyMat.uniforms.sunDir.value.copy(dir); skyMat.uniforms.sunCol.value.set(L.sunColor || '#fff0d8'); skyMat.uniforms.haze.value = L.haze ?? 0.6; skyMat.uniforms.clouds.value = L.clouds ?? 0.5;
  const F = L.focus || [0, 0, 0], span = L.span || 30;
  sun.color.set(L.sunColor || '#fff0d8'); sun.intensity = L.sunI ?? 3.2; sun.position.set(F[0] + dir.x * 120, F[1] + dir.y * 120, F[2] + dir.z * 120); sun.target.position.set(...F);
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 400 }); sun.shadow.camera.updateProjectionMatrix();
  hemi.intensity = L.hemiI ?? 0.35; hemi.color.set(L.top || '#bcd4ff'); hemi.groundColor.set(L.gnd || '#6a5a48');
  scene.fog = L.fog ? new THREE.FogExp2(L.fog, L.fogDensity ?? 0.006) : null;
  renderer.toneMappingExposure = L.exposure ?? 1;
  const key = JSON.stringify(L); if (setLight.key !== key) { setLight.key = key; if (envRT) envRT.dispose(); envRT = pmrem.fromScene(envScene, 0.02); scene.environment = envRT.texture; }
  scene.environmentIntensity = L.envI ?? 1;
};

// ---------------- materials + primitives ----------------
/** PBR material. t = {map, rough, normal} from tex.js; rep = texture repeat */
export const pbr = (color = '#ffffff', t = null, o = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.roughness ?? 1, metalness: o.metalness ?? 0, ...o.extra });
  if (t) { const rep = o.rep || [1, 1]; for (const [k, s] of [['map', t.map], ['roughnessMap', t.rough], ['normalMap', t.normal]]) { if (!s) continue; const c = s.clone(); c.needsUpdate = true; c.repeat.set(...rep); m[k] = c; } if (o.ns) m.normalScale.set(o.ns, o.ns); }
  return m;
};
const put = (mesh, o = {}) => {
  mesh.position.set(o.x || 0, o.y || 0, o.z || 0); mesh.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s) mesh.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.recv ?? true; (o.parent || scene).add(mesh); return mesh;
};
export const box = (w, h, d, m, o) => put(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), o);
export const cyl = (rt, rb, h, m, o = {}) => put(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 24, 1, o.open || false), m), o);
export const sph = (r, m, o = {}) => put(new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 32, (o.seg || 32) / 2), m), o);
export const plane = (w, h, m, o = {}) => put(new THREE.Mesh(new THREE.PlaneGeometry(w, h, o.sx || 1, o.sy || 1), m), o);
export const group = (o = {}) => { const g = new THREE.Group(); g.position.set(o.x || 0, o.y || 0, o.z || 0); g.rotation.y = o.ry || 0; (o.parent || scene).add(g); return g; };
/** rounded box (soft edges catch highlights: the single cheapest realism win for furniture and cars) */
export const rbox = (w, h, d, r, m, o = {}) => {
  const shape = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, ww = w - 2 * r, hh = h - 2 * r;
  shape.moveTo(x, y - r); shape.lineTo(x + ww, y - r); shape.quadraticCurveTo(x + ww + r, y - r, x + ww + r, y); shape.lineTo(x + ww + r, y + hh); shape.quadraticCurveTo(x + ww + r, y + hh + r, x + ww, y + hh + r);
  shape.lineTo(x, y + hh + r); shape.quadraticCurveTo(x - r, y + hh + r, x - r, y + hh); shape.lineTo(x - r, y); shape.quadraticCurveTo(x - r, y - r, x, y - r);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2);
  return put(new THREE.Mesh(g, m), o);
};

// ---------------- lens overlay ----------------
const lensMat = new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  uniforms: { time: { value: 0 }, vig: { value: 0.45 }, grain: { value: 0.035 }, aspect: { value: W / H } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `uniform float time, vig, grain, aspect; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*7.13)*43758.5453); }
    void main(){ vec2 p = vUv - .5; p.x *= aspect; float r = length(p) / length(vec2(.5*aspect,.5));
      float v = smoothstep(.45, 1.15, r) * vig; float g = (h(vUv*1000.) - .5) * grain;
      float a = clamp(v + abs(g), 0., 1.); gl_FragColor = vec4(vec3(step(0., g) * abs(g) / max(a, 1e-4)), a); }`,
});
const lens = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lensMat); lens.frustumCulled = false; lens.renderOrder = 999; scene.add(lens);
export const lensFx = (o) => { for (const k in o) if (lensMat.uniforms[k]) lensMat.uniforms[k].value = o[k]; };


// ---------------- colour grade (one main colour per scene) + 2D HUD layer ----------------
const gradeMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
  uniforms: { col: { value: new THREE.Color('#ffffff') }, k: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `uniform vec3 col; uniform float k; void main(){ gl_FragColor = vec4(mix(vec3(1.), col, k), 1.); }` });
const gradeQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), gradeMat); gradeQ.frustumCulled = false; gradeQ.renderOrder = 997; scene.add(gradeQ);
/** grade('#ffd8a0', 0.25): multiply the frame toward one colour */
export const grade = (c = '#ffffff', k = 0) => { gradeMat.uniforms.col.value.set(c); gradeMat.uniforms.k.value = k; gradeQ.visible = k > 0; };
export const hudCv = document.createElement('canvas'); hudCv.width = W; hudCv.height = H; export const hud = hudCv.getContext('2d');
const hudTex = new THREE.CanvasTexture(hudCv);
const hudMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { map: { value: hudTex } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv); gl_FragColor = c; }` });
const hudQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), hudMat); hudQ.frustumCulled = false; hudQ.renderOrder = 998; hudQ.visible = false; scene.add(hudQ);
/** hudBegin() clears the HUD canvas; draw with `hud` (2D context, 1080x1920 px); hudEnd(true) shows it this frame */
export const hudBegin = () => { hud.setTransform(1, 0, 0, 1, 0, 0); hud.clearRect(0, 0, W, H); };
export const hudEnd = (on) => { hudQ.visible = !!on; if (on) hudTex.needsUpdate = true; };

// ---------------- camera ----------------
export const setCam = ({ pos, look, fov = 38, roll = 0 }) => {
  camera.position.set(...pos); camera.up.set(Math.sin(roll * deg), Math.cos(roll * deg), 0); camera.lookAt(...look); camera.fov = fov; camera.updateProjectionMatrix();
};
const lerpV = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** keys [{f, pos, look, fov}] -> camera at frame f (smootherstep glide between keys) */
export const camFromKeys = (keys, f) => {
  let k = 0; while (k + 1 < keys.length && keys[k + 1].f <= f) k++;
  const A = keys[k], B = keys[k + 1]; if (!B) return A;
  const e = ss((f - A.f) / (B.f - A.f)); return { pos: lerpV(A.pos, B.pos, e), look: lerpV(A.look, B.look, e), fov: lerp(A.fov ?? 38, B.fov ?? 38, e), roll: lerp(A.roll ?? 0, B.roll ?? 0, e) };
};
export const render = (f = 0) => { sky.position.copy(camera.position); lensFx({ time: f / FPS }); renderer.render(scene, camera); };

/**
 * Always-moving follow camera: it never stops, but keeps the subject framed.
 * follow({ target: [x,y,z] (point to look at, e.g. the face), t, len, move: 'arcL|arcR|craneUp|craneDown|push|pull|orbit' (combine with '+'),
 *          dist, height (camera height above the target), yaw (deg, 0 = camera on +z side), fov, swing (deg), crane (m) })
 */
export const follow = (o) => {
  const e = ss(o.t / o.len), m = (o.move || 'arcR').split('+'), has = (k) => m.includes(k);
  let yaw = o.yaw || 0, dist = o.dist || 3, hgt = o.height ?? 0, sw = o.swing ?? 22, cr = o.crane ?? 1.2;
  if (has('arcR')) yaw += lerp(-sw / 2, sw / 2, e); if (has('arcL')) yaw += lerp(sw / 2, -sw / 2, e); if (has('orbit')) yaw += lerp(-sw, sw, e);
  if (has('craneUp')) hgt += lerp(-cr / 2, cr / 2, e); if (has('craneDown')) hgt += lerp(cr / 2, -cr / 2, e);
  if (has('push')) dist *= lerp(1.35, 0.8, e); if (has('pull')) dist *= lerp(0.8, 1.35, e);
  // handheld drift on top, so the frame breathes even at the ends of a move
  const tt = o.t + (o.seed || 0) * 50; yaw += 1.6 * Math.sin(tt * 0.043); hgt += 0.05 * Math.sin(tt * 0.061);
  const T = o.target, y = yaw * deg, pos = [T[0] + Math.sin(y) * dist, T[1] + hgt, T[2] + Math.cos(y) * dist];
  const look = [T[0] + 0.03 * Math.sin(tt * 0.05), T[1] - 0.04 * Math.max(0, hgt) * 0.3 + 0.02 * Math.sin(tt * 0.07), T[2]];
  return { pos, look, fov: (o.fov || 40) * (has('zoom') ? lerp(1.15, 0.85, e) : 1), roll: 0.6 * Math.sin(tt * 0.03) };
};
