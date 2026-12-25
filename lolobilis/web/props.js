// Props for "Si Lolo Ben at ang 100 Metro": race course on the city street (runners go toward -z),
// timer board, ribbon, registration tarp + rice sack, an original generic jeepney, the flat cap, a 3D cane,
// force arrows for the physics beat, starter pistol, smoke, dust. Every sign is readable canvas text.
import { THREE, scene, pbr, box, cyl, sph, plane, rbox, group } from './engine.js';

export const SZ = 20, FZ = -80; // start line z, finish line z (100 m)

const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g, draw }; return t; };
const sign = (wm, hm, tex, o = {}) => { const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: o.double ? THREE.DoubleSide : THREE.FrontSide, ...(o.glow ? { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.glow } : {}) });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(wm, hm), m); p.position.set(o.x || 0, o.y || 0, o.z || 0); p.rotation.set(o.rx || 0, o.ry || 0, 0); p.castShadow = !!o.cast; p.receiveShadow = true; (o.parent || scene).add(p); return p; };
const font = (px, w = 900) => `${w} ${px}px "Arial Black", Arial, sans-serif`;
const metal = pbr('#9aa0a6', null, { roughness: 0.35, metalness: 0.9 }), white = pbr('#f2f0ea', null, { roughness: 0.6 });

export const P = {};

// ---------------- start + finish ----------------
export const buildCourse = () => {
  const G = group(); P.course = G;
  // start line + painted START
  plane(8, 0.3, white, { rx: -Math.PI / 2, y: 0.006, z: SZ, parent: G, cast: false });
  sign(3.2, 1.0, canvasTex(640, 200, (g, w, h) => { g.fillStyle = '#f2f0ea'; g.font = font(150); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('START', w / 2, h / 2 + 6); }), { rx: -Math.PI / 2, y: 0.007, z: SZ + 1.2, parent: G });
  // lane lines
  for (const x of [-1.4, 0, 1.4]) plane(0.06, 100, white, { rx: -Math.PI / 2, x, y: 0.005, z: (SZ + FZ) / 2, parent: G, cast: false });
  // finish line (checker) + banner on poles
  sign(8, 0.6, canvasTex(1024, 76, (g, w, h) => { const s = h / 2; for (let i = 0; i < w / s; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f0'; g.fillRect(i * s, j * s, s, s); } }), { rx: -Math.PI / 2, y: 0.007, z: FZ, parent: G });
  for (const s of [-1, 1]) cyl(0.07, 0.07, 3.8, metal, { x: s * 4.3, y: 1.9, z: FZ, parent: G });
  const ban = canvasTex(1600, 180, (g, w, h) => { g.fillStyle = '#c8282e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6c23a'; g.fillRect(0, h - 22, w, 22); g.fillRect(0, 0, w, 12);
    g.fillStyle = '#fff'; g.font = font(118); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINISH', w / 2, h / 2 - 2);
    g.font = font(46, 800); g.fillText('BRGY. FUN RUN', 230, h / 2); g.fillText('100 METRO', w - 220, h / 2); });
  for (const r of [0, Math.PI]) sign(8.4, 0.95, ban, { y: 3.3, z: FZ + (r ? -0.01 : 0.01), ry: r, parent: G });
  // ribbon: two halves pivoting on their outer posts
  const rib = pbr('#e02a2a', null, { roughness: 0.6, extra: { side: THREE.DoubleSide } });
  P.ribbon = [-1, 1].map((s) => { cyl(0.025, 0.025, 1.15, metal, { x: s * 3.05, y: 0.575, z: FZ, parent: G }); const pv = group({ x: s * 3.05, y: 1.06, z: FZ, parent: G });
    box(3.05, 0.05, 0.006, rib, { x: -s * 1.525, parent: pv }); return pv; });
  // timer board on the far side (faces +x, toward the camera side)
  P.timerTex = canvasTex(512, 200, () => {}); const tb = group({ x: -4.65, z: FZ + 2.2, parent: G }); P.timer = tb;
  cyl(0.06, 0.06, 2.6, metal, { y: 1.3, parent: tb }); box(0.18, 0.86, 1.9, pbr('#121416', null, { roughness: 0.5 }), { y: 3.0, parent: tb });
  sign(1.78, 0.72, P.timerTex, { x: 0.1, y: 3.0, ry: Math.PI / 2, parent: tb, glow: 1.2 });
  setTimer(0);
};
export const setTimer = (s, label = 'SEGUNDO') => { const t = P.timerTex, g = t.userData.g, w = 512, h = 200; g.fillStyle = '#0a0b0c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff3a2a'; g.font = '900 150px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.max(0, s).toFixed(2), w / 2, 86);
  g.fillStyle = '#f6c23a'; g.font = font(30, 800); g.fillText(label, w / 2, 178); t.needsUpdate = true; };

// ---------------- registration: tarp, table, rice sack ----------------
export const buildRegistration = () => {
  const G = group({ x: 5.4, y: 0.15, z: 13 }); P.reg = G;
  const tarp = canvasTex(1280, 720, (g, w, h) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4fa0'; g.fillRect(0, 0, w, 170); g.fillStyle = '#c8282e'; g.fillRect(0, 170, w, 18);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = font(104); g.fillText('BARANGAY FUN RUN!', w / 2, 92);
    g.fillStyle = '#1b1b1f'; g.font = font(150); g.fillText('100 METRO', w / 2, 300);
    g.fillStyle = '#c8282e'; g.font = font(72); g.fillText('PREMYO: 1 SAKONG BIGAS', w / 2, 440);
    g.fillStyle = '#1f4fa0'; g.font = font(56, 800); g.fillText('SABADO • 3:00 NG HAPON', w / 2, 545);
    g.fillStyle = '#3a3a40'; g.font = font(44, 700); g.fillText('LAHAT PWEDE SUMALI • KAHIT ANONG EDAD', w / 2, 640); });
  for (const s of [-1, 1]) cyl(0.04, 0.04, 2.9, metal, { x: 1.3, y: 1.45, z: s * 1.75, parent: G });
  sign(3.4, 1.9, tarp, { x: 1.28, y: 1.9, ry: -Math.PI / 2, parent: G, double: true, cast: true });
  // table with cloth, clipboard, rice sack
  rbox(0.8, 0.05, 1.6, 0.02, pbr('#2d5aa8', null, { roughness: 0.9 }), { y: 0.76, parent: G }); box(0.02, 0.7, 1.6, pbr('#2d5aa8', null, { roughness: 0.9 }), { x: -0.4, y: 0.4, parent: G });
  for (const [dx, dz] of [[-0.35, -0.75], [0.35, -0.75], [-0.35, 0.75], [0.35, 0.75]]) cyl(0.02, 0.02, 0.74, metal, { x: dx, y: 0.37, z: dz, parent: G, seg: 8 });
  box(0.24, 0.01, 0.32, pbr('#b08850', null, { roughness: 0.7 }), { y: 0.79, z: 0.45, parent: G }); box(0.21, 0.012, 0.28, white, { y: 0.796, z: 0.45, parent: G });
  const sack = canvasTex(400, 520, (g, w, h) => { g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,100,60,0.25)'; g.lineWidth = 2; for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#2a8a3a'; g.fillRect(0, 150, w, 160); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(96); g.fillText('BIGAS', w / 2, 220); g.font = font(44, 800); g.fillText('25 KILO', w / 2, 285);
    g.fillStyle = '#c8282e'; g.font = font(40, 800); g.fillText('PREMYO', w / 2, 90); });
  const sm = pbr('#efe6cf', null, { roughness: 0.95 }); const sk = group({ y: 0.79, z: -0.35, parent: G }); P.sack = sk;
  box(0.32, 0.5, 0.24, [sm, sm, sm, sm, sm, sm], { y: 0.25, parent: sk }); sign(0.32, 0.42, sack, { x: -0.161, y: 0.24, ry: -Math.PI / 2, parent: sk });
  cyl(0.1, 0.16, 0.12, sm, { y: 0.55, parent: sk }); cyl(0.03, 0.03, 0.04, pbr('#c8282e', null, {}), { y: 0.62, parent: sk });
};

// ---------------- jeepney (original generic design), long axis along z, front toward -z ----------------
export const buildJeep = () => {
  const J = group(); P.jeep = J;
  const paint = pbr('#e8e6e0', null, { roughness: 0.3, metalness: 0.6, extra: { envMapIntensity: 1.3 } }), chrome = pbr('#dfe3e8', null, { roughness: 0.15, metalness: 1, extra: { envMapIntensity: 1.6 } });
  const dark = pbr('#18181c', null, { roughness: 0.8 }), tyre = pbr('#141416', null, { roughness: 0.9 }), glass = pbr('#26303a', null, { roughness: 0.05, metalness: 0.9 });
  const side = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#e8e6e0'; g.fillRect(0, 0, w, h); const cols = ['#c8282e', '#f6c23a', '#1f4fa0'];
    cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, 150 + i * 22, w, 14); }); g.fillStyle = '#1f4fa0'; g.font = font(78); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BAYAN – PALENGKE', w / 2, 70);
    g.strokeStyle = '#c8282e'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 175, 236, 26, Math.PI, 0); g.stroke(); } });
  const sm = new THREE.MeshStandardMaterial({ map: side, roughness: 0.35, metalness: 0.4 });
  box(1.9, 1.0, 3.6, [sm, sm, paint, paint, paint, paint], { y: 1.0, z: 0.6, parent: J });       // passenger body
  box(1.78, 0.62, 3.4, dark, { y: 1.82, z: 0.65, parent: J });                                      // shadowed cabin
  rbox(2.04, 0.08, 4.1, 0.03, paint, { y: 2.18, z: 0.4, parent: J });                                // roof
  for (const x of [-0.93, 0.93]) for (const z of [-1.2, -0.1, 1.0, 2.36]) box(0.06, 0.66, 0.06, chrome, { x, y: 1.83, z, parent: J });
  box(1.72, 0.85, 1.35, paint, { y: 0.95, z: -1.85, parent: J });                                    // hood
  box(1.78, 0.62, 0.05, glass, { y: 1.78, z: -1.22, rx: -0.12, parent: J });                         // windshield
  box(1.5, 0.5, 0.06, chrome, { y: 0.95, z: -2.55, parent: J });                                     // grille
  for (let i = 0; i < 7; i++) box(0.03, 0.42, 0.02, dark, { x: -0.6 + i * 0.2, y: 0.95, z: -2.59, parent: J });
  for (const s of [-1, 1]) { cyl(0.13, 0.13, 0.06, pbr('#fff8e0', null, { extra: { emissive: '#fff2c8', emissiveIntensity: 1.2 } }), { x: s * 0.66, y: 1.0, z: -2.58, rx: Math.PI / 2, parent: J });
    box(0.12, 0.08, 0.04, pbr('#b01010', null, { extra: { emissive: '#ff2010', emissiveIntensity: 1.0 } }), { x: s * 0.8, y: 0.8, z: 2.42, parent: J }); }
  box(2.0, 0.12, 0.14, chrome, { y: 0.52, z: -2.62, parent: J }); box(2.0, 0.12, 0.14, chrome, { y: 0.52, z: 2.44, parent: J });
  const route = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#f6c23a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1f'; g.font = font(64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BAYAN', w / 2, h / 2 + 3); });
  sign(0.9, 0.17, route, { y: 2.32, z: -1.6, ry: Math.PI, parent: J });
  P.wheels = []; for (const z of [-1.75, 1.55]) for (const x of [-0.93, 0.93]) { const w = cyl(0.38, 0.38, 0.26, tyre, { x, y: 0.38, z, rz: Math.PI / 2, parent: J }); cyl(0.2, 0.2, 0.27, chrome, { x, y: 0.38, z, rz: Math.PI / 2, parent: J }); P.wheels.push(w); }
  return J;
};

// ---------------- small props ----------------
export const buildSmall = () => {
  const capM = pbr('#5a4632', null, { roughness: 0.85 });
  const cap = group(); P.cap = cap; const crown = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), capM); crown.scale.set(0.12, 0.06, 0.11); crown.castShadow = true; cap.add(crown);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 20, 1, false, -Math.PI / 2, Math.PI), capM); brim.position.set(0.1, 0.005, 0); brim.scale.set(1, 1, 1.45); brim.castShadow = true; cap.add(brim);
  const caneM = pbr('#6a4426', null, { roughness: 0.6 }); const cane = group(); P.cane = cane;
  cyl(0.013, 0.013, 0.86, caneM, { y: 0.43, parent: cane, seg: 10 }); const hook = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.013, 8, 16, Math.PI), caneM); hook.position.set(0.06, 0.86, 0); cane.add(hook);
  P.pistol = group(); box(0.15, 0.06, 0.03, pbr('#1a1a1e', null, { roughness: 0.4, metalness: 0.6 }), { parent: P.pistol }); box(0.04, 0.09, 0.03, pbr('#1a1a1e', null, {}), { x: -0.05, y: -0.06, parent: P.pistol });
  const soft = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.5, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  P.smoke = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#f0f0ec', transparent: true, depthWrite: false })); scene.add(P.smoke);
  P.dust = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#cbb89a', transparent: true, depthWrite: false, opacity: 0.8 })); scene.add(s); return s; });
  P.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#ffe8a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(P.flash);
  // force arrows + labels (drawn on top so they read over the legs)
  const arrow = (col) => { const g = group(), m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false, depthTest: false });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 12), m), hd = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 16), m); sh.renderOrder = hd.renderOrder = 60; g.add(sh, hd);
    g.userData.set = (L) => { sh.scale.y = Math.max(0.001, L); sh.position.y = L / 2; hd.position.y = L + 0.12; }; g.userData.set(1); return g; };
  P.arRed = arrow('#ff3b30'); P.arBlue = arrow('#2f8cff');
  const label = (txt, col) => { const t = canvasTex(900, 160, (g, w, h) => { g.fillStyle = 'rgba(12,12,16,0.82)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 34); g.fill(); g.strokeStyle = col; g.lineWidth = 10; g.stroke();
    g.fillStyle = '#fff'; g.font = font(78); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 3); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false })); s.renderOrder = 61; s.scale.set(0.6, 0.107, 1); scene.add(s); return s; };
  P.lbRed = label('TULAK MO SA LUPA', '#ff3b30'); P.lbBlue = label("TULAK NG LUPA SA'YO", '#2f8cff');
  for (const k of ['cap', 'cane', 'pistol', 'smoke', 'flash', 'arRed', 'arBlue', 'lbRed', 'lbBlue']) scene.add(P[k]);
};
export const buildProps = () => { buildCourse(); buildRegistration(); buildJeep(); buildSmall(); };
export const hideSmall = () => { for (const k of ['cap', 'cane', 'pistol', 'smoke', 'flash', 'arRed', 'arBlue', 'lbRed', 'lbBlue']) P[k].visible = false; P.dust.forEach((d) => (d.visible = false)); };
