// Procedural 3D toon characters: rigged meshes (hips, spine, neck, head, arms, legs) with 3D eyes, eyelids, brows,
// a drawn mouth on a face shell, styled clothes from canvas textures. Ink outlines come from the engine's ND pass.
import { THREE, toon, scene, clamp, lerp, blinkAt } from './engine.js';
import { MO } from './mouth.js';

const D2R = Math.PI / 180;
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const SOFT_GRAD = (() => { const d = new Uint8Array([225, 255]); const t = new THREE.DataTexture(d, 2, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const mesh = (geo, mat, parent, p = [0, 0, 0], s = null, r = null) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
const grp = (parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); parent.add(g); return g; };
const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 16);
// limb segment hanging down from its pivot: capsule from y=0 to y=-len
const limb = (parent, r, len, mat, r2 = null) => { const g = r2 ? new THREE.CylinderGeometry(r, r2, len, 16) : capsule(r, Math.max(0.001, len - 2 * r)); const m = mesh(g, mat, parent, [0, -len / 2, 0]); return m; };
const lathe = (pts, mat, parent, p = [0, 0, 0], zs = 0.78) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 32, -Math.PI, Math.PI * 2); const m = mesh(g, mat, parent, p, [1, 1, zs]); return m; };

// ---------------- clothing textures (lathe UV: u=0.5 front centre, v=1 top) ----------------
const logoD = (g, x, y, s, fill = '#ffffff', ring = '#1d2a55') => { g.save(); g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = ring; g.fill(); g.lineWidth = s * 0.14; g.strokeStyle = fill; g.stroke(); g.fillStyle = fill; g.font = `bold ${s * 1.25}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', x, y + s * 0.06); g.restore(); };
const plainTex = (c, deco) => canvasTex(512, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 300; i++) g.fillRect(Math.random() * w, Math.random() * h, 3, 3); if (deco) deco(g, w, h); });
const TEX = {
  nanayM: () => plainTex('#2a8a8a', (g, w, h) => { for (let i = 0; i < 70; i++) { const x = (i * 83) % w, y = (i * 47) % h; g.fillStyle = i % 3 ? '#f6e6ee' : '#f2b8c8'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 6 * Math.cos(k * 1.26), y + 6 * Math.sin(k * 1.26), 4, 0, 7); g.fill(); } g.fillStyle = '#f2d24a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    g.fillStyle = '#1f6a6a'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.6, 0); g.fill(); }),
  nanayH: () => plainTex('#e8806a', (g, w, h) => { for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#fbe8dc' : '#f6c8a8'; g.beginPath(); g.arc((i * 71) % w, (i * 37) % h, 5, 0, 7); g.fill(); }
    g.fillStyle = '#fbf2e8'; for (let x = 0; x < w; x += 20) { g.beginPath(); g.arc(x + 10, h - 4, 9, Math.PI, 0); g.fill(); } g.fillStyle = '#d86a56'; g.fillRect(0, 0, w, 10); }),
  apronY: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8a820'; for (let i = 0; i < 30; i++) g.fillRect((i * 67) % w, (i * 43) % h, 10, 6); g.fillStyle = '#c89818'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); }),
  migsK: () => plainTex('#f4ecd8', (g, w, h) => { g.fillStyle = '#2a7a4a'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.64, 0); g.fill(); g.fillStyle = '#f4ecd8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 20); g.lineTo(w * 0.6, 0); g.fill();
    g.fillStyle = '#2a7a4a'; g.fillRect(0, h - 14, w, 14); g.fillRect(w * 0.6, 70, 44, 36); g.fillStyle = '#f2d24a'; g.beginPath(); g.arc(w * 0.6 + 22, 88, 10, 0, 7); g.fill(); g.fillStyle = '#e8dcc0'; for (const y of [50, 90, 130]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } }),
  togaG: () => plainTex('#1f5a3a', (g, w, h) => { g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.46, h); g.lineTo(w * 0.42, h); g.lineTo(w * 0.33, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.64, 0); g.lineTo(w * 0.54, h); g.lineTo(w * 0.58, h); g.lineTo(w * 0.67, 0); g.fill();
    g.fillStyle = '#f6f2e4'; g.beginPath(); g.moveTo(w * 0.44, 0); g.lineTo(w * 0.5, 26); g.lineTo(w * 0.56, 0); g.fill(); }),
  migsA: () => plainTex('#a8502a', (g, w, h) => { g.fillStyle = 'rgba(40,20,10,0.35)'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 12, h); for (let y = 0; y < h; y += 40) g.fillRect(0, y, w, 12); g.fillStyle = 'rgba(240,200,120,0.25)'; for (let x = 20; x < w; x += 40) g.fillRect(x, 0, 4, h);
    g.fillStyle = '#f2ead8'; g.fillRect(w * 0.4, 0, w * 0.2, h); g.fillStyle = '#8a3a1e'; g.fillRect(w * 0.385, 0, 8, h); g.fillRect(w * 0.6 - 8, 0, 8, h); g.fillStyle = '#e8dcc0'; for (const y of [60, 120, 180]) { g.beginPath(); g.arc(w * 0.39 + 4, y, 4, 0, 7); g.fill(); } }),
  lolaI: () => plainTex('#f2c0a0', (g, w, h) => { g.strokeStyle = '#fbf6ee'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = (i * 113) % w, y = 30 + (i * 59) % (h - 40); g.beginPath(); for (let k = 0; k < 6; k++) { g.moveTo(x, y); g.lineTo(x + 10 * Math.cos(k * 1.05), y + 10 * Math.sin(k * 1.05)); } g.stroke(); }
    g.fillStyle = '#fbf6ee'; for (let x = 0; x < w; x += 18) { g.beginPath(); g.arc(x + 9, 4, 8, 0, Math.PI); g.fill(); } g.fillStyle = '#c8704a'; for (const y of [60, 110, 160]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } }),
  benS: () => plainTex('#d8843a', (g, w, h) => { g.fillStyle = '#6a3a1e'; for (let y = 10; y < h; y += 36) g.fillRect(0, y, w, 10); g.fillStyle = '#f2e2c0'; for (let y = 24; y < h; y += 36) g.fillRect(0, y, w, 4);
    g.fillStyle = '#6a3a1e'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#f2e2c0'; for (const y of [44, 76]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } }),
  boySch: () => plainTex('#a8cdea', (g, w, h) => { g.fillStyle = '#94bde0'; for (let y = 0; y < h; y += 18) g.fillRect(0, y, w, 2);
    g.fillStyle = '#eef4fa'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.47, 30); g.lineTo(w * 0.5, 8); g.lineTo(w * 0.53, 30); g.lineTo(w * 0.64, 0); g.fill(); g.strokeStyle = '#7aa0c8'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#1d2a55'; g.beginPath(); g.moveTo(w * 0.485, 10); g.lineTo(w * 0.515, 10); g.lineTo(w * 0.525, 30); g.lineTo(w * 0.535, 150); g.lineTo(w * 0.5, 172); g.lineTo(w * 0.465, 150); g.lineTo(w * 0.475, 30); g.fill(); g.fillStyle = '#c8303a'; for (let y = 50; y < 160; y += 26) g.fillRect(w * 0.47, y, w * 0.06, 6);
    g.fillStyle = '#1d2a55'; g.fillRect(w * 0.3, 70, 52, 40); g.fillStyle = '#f2d24a'; g.font = 'bold 24px Arial'; g.textAlign = 'center'; g.fillText('SRHS', w * 0.3 + 26, 98); }),
  hoodieP: () => plainTex('#e8742a', (g, w, h) => { g.fillStyle = '#c85a1a'; g.fillRect(0, h - 26, w, 26); g.fillRect(w * 0.47, 0, w * 0.06, 40); g.fillStyle = '#f6f2ea'; g.beginPath(); g.arc(w * 0.44, 46, 5, 0, 7); g.arc(w * 0.56, 46, 5, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.strokeStyle = '#1d1420'; g.lineWidth = 8; g.font = 'bold 110px Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('P', w * 0.5, h * 0.5); g.fillText('P', w * 0.5, h * 0.5);
    g.fillStyle = '#c85a1a'; g.fillRect(w * 0.3, h * 0.72, w * 0.4, 30); }),
  teeP: () => plainTex('#e8b830', (g, w, h) => { g.fillStyle = '#2a3a6a'; for (let y = 70; y < h; y += 46) g.fillRect(0, y, w, 14); g.fillStyle = '#c8961e'; g.fillRect(0, 0, w, 12); g.fillStyle = '#d8a826'; g.fillRect(w * 0.58, 28, 46, 40); g.strokeStyle = '#2a3a6a'; g.lineWidth = 3; g.strokeRect(w * 0.58, 28, 46, 40); }),
  papa: () => plainTex('#8a2a36', (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(w * 0.18, 0, 10, h); g.fillRect(w * 0.82 - 10, 0, 10, h); g.fillStyle = '#741f2c'; g.fillRect(w * 0.475, 24, w * 0.05, h);
    g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.62, 0); g.fill(); g.fillStyle = '#8a2a36'; g.beginPath(); g.moveTo(w * 0.41, 0); g.lineTo(w * 0.5, 22); g.lineTo(w * 0.59, 0); g.fill();
    g.fillStyle = '#f6e6c8'; for (const y of [50, 90, 130, 170]) { g.beginPath(); g.arc(w * 0.5, y, 4.5, 0, 7); g.fill(); } g.fillStyle = '#741f2c'; g.fillRect(w * 0.6, h * 0.28, 52, 44); g.strokeStyle = '#f2c230'; g.lineWidth = 3; g.strokeRect(w * 0.6, h * 0.28, 52, 44); g.fillStyle = '#2a6ab0'; g.fillRect(w * 0.62, h * 0.22, 8, 30); }),
  papaY: () => plainTex('#e8f2e8', (g, w, h) => { g.fillStyle = 'rgba(40,130,80,0.55)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 16, h); for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 16); g.fillStyle = '#2a7a4a'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.6, 0); g.fill(); }),
  diaper: () => plainTex('#f6f6f2', (g, w, h) => { g.fillStyle = '#8ac0e8'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 61) % h, 6, 0, 7); g.fill(); } }),
  janine: () => plainTex('#9a7ac8', (g, w, h) => { g.fillStyle = '#a8cdea'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.6, 0); g.lineTo(w * 0.54, h); g.lineTo(w * 0.46, h); g.fill(); g.fillStyle = '#8466b4'; g.fillRect(0, h - 22, w, 22); g.fillStyle = '#f6f2ea'; for (const y of [70, 120, 170]) { g.beginPath(); g.arc(w * 0.42, y, 5, 0, 7); g.arc(w * 0.58, y, 5, 0, 7); g.fill(); }
    g.fillStyle = '#c8304a'; g.beginPath(); g.moveTo(w * 0.44, 6); g.lineTo(w * 0.56, 6); g.lineTo(w * 0.5, 34); g.fill(); g.beginPath(); g.arc(w * 0.5, 10, 11, 0, 7); g.fill(); }),
  girlSch: () => plainTex('#a8cdea', (g, w, h) => { g.fillStyle = '#94bde0'; for (let y = 0; y < h; y += 18) g.fillRect(0, y, w, 2); g.fillStyle = '#eef4fa'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.64, 0); g.fill();
    g.fillStyle = '#1d2a55'; g.beginPath(); g.moveTo(w * 0.42, 20); g.lineTo(w * 0.58, 20); g.lineTo(w * 0.5, 52); g.fill(); g.fillStyle = '#1d2a55'; g.fillRect(w * 0.62, 70, 44, 34); g.fillStyle = '#f2d24a'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('SRHS', w * 0.62 + 22, 94); }),
  liaT: () => plainTex('#e8806e', (g, w, h) => { g.fillStyle = '#f6e6d2'; for (const y of [h - 30, h - 18]) g.fillRect(0, y, w, 6); g.fillStyle = '#d46a5a'; g.fillRect(0, 0, w, 12); g.fillStyle = '#f6e6d2'; g.beginPath(); g.moveTo(w * 0.44, 0); g.lineTo(w * 0.5, 20); g.lineTo(w * 0.56, 0); g.fill();
    g.fillStyle = '#f2d24a'; g.save(); g.translate(w * 0.38, h * 0.36); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 16, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 0; x < w; x += 20) g.fillRect(x, 14, 3, h - 50); }),
  liaKid: () => plainTex('#8ac0e8', (g, w, h) => { for (let i = 0; i < 46; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 5 * Math.cos(k * 1.256), y + 5 * Math.sin(k * 1.256), 3, 0, 7); g.fill(); } g.fillStyle = '#f2d24a'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
    g.fillStyle = '#f6f2ea'; g.beginPath(); g.ellipse(w * 0.44, 6, 26, 14, 0.3, 0, 7); g.ellipse(w * 0.56, 6, 26, 14, -0.3, 0, 7); g.fill(); g.fillStyle = '#e0566e'; g.fillRect(0, h * 0.62, w, 8); }),
  beaKid: () => plainTex('#f28ab8', (g, w, h) => { g.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillRect(x, y, 3, 3); g.fillRect(x - 3, y + 1, 9, 1); } g.fillStyle = '#c8287a'; g.fillRect(0, h * 0.6, w, 12); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w * 0.5, h * 0.66, 12, 0, 7); g.fill(); }),
  berto: () => plainTex('#5a86b0', (g, w, h) => { g.fillStyle = '#4a7298'; g.fillRect(w * 0.47, 0, w * 0.06, h * 0.4); g.fillStyle = '#e8e8e8'; for (const y of [18, 46]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#8aa8c8'; g.fillRect(w * 0.6, h * 0.3, 46, 36); g.strokeStyle = '#3a5a7a'; g.setLineDash([4, 3]); g.lineWidth = 2; g.strokeRect(w * 0.6, h * 0.3, 46, 36); g.setLineDash([]); g.fillStyle = '#e8e0c8'; g.fillRect(w * 0.3, h * 0.55, 30, 22); }),
  bertoH: () => plainTex('#7a9a6a', (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.12)'; for (let y = 0; y < h; y += 14) g.fillRect(0, y, w, 4); g.fillStyle = '#6a8a5a'; g.fillRect(0, 0, w, 12); g.fillStyle = '#c8b890'; g.fillRect(w * 0.62, h * 0.4, 30, 26); g.strokeStyle = '#5a4a2a'; g.setLineDash([4, 3]); g.lineWidth = 2; g.strokeRect(w * 0.62, h * 0.4, 30, 26); }),
  bertoY: () => plainTex('#2a8a8a', (g, w, h) => { g.fillStyle = '#1a1a1e'; g.fillRect(0, h * 0.55, w, 14); g.fillRect(0, 0, w, 12); g.fillStyle = '#f6f2ea'; g.beginPath(); g.moveTo(w * 0.44, 0); g.lineTo(w * 0.5, 22); g.lineTo(w * 0.56, 0); g.fill(); g.fillStyle = '#f6f2ea'; g.font = 'bold 26px Arial Black'; g.textAlign = 'center'; g.fillText('TODA', w * 0.5, h * 0.42); }),
  docCoat: () => plainTex('#f8f8f6', (g, w, h) => { g.fillStyle = '#e2e4e6'; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillStyle = '#7ab0d8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.58, 0); g.fill(); g.strokeStyle = '#2a2a30'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.42, 6); g.quadraticCurveTo(w * 0.4, 90, w * 0.47, 110); g.stroke(); g.fillStyle = '#9aa4ac'; g.beginPath(); g.arc(w * 0.47, 114, 9, 0, 7); g.fill(); g.fillStyle = '#2a6ab0'; g.fillRect(w * 0.6, h * 0.3, 42, 10); }),
  nurse: () => plainTex('#f8f8f6', (g, w, h) => { g.fillStyle = '#3a8ad0'; g.fillRect(0, 0, w, 10); g.fillRect(w * 0.49, 0, w * 0.02, h); g.fillStyle = '#f2f2f2'; g.fillRect(w * 0.6, h * 0.28, 56, 22); g.strokeStyle = '#3a8ad0'; g.lineWidth = 2; g.strokeRect(w * 0.6, h * 0.28, 56, 22); g.fillStyle = '#1f3f7a'; g.font = 'bold 16px Arial'; g.textAlign = 'center'; g.fillText('LIA', w * 0.6 + 28, h * 0.28 + 17); g.fillStyle = '#e04a5a'; g.fillRect(w * 0.34, h * 0.3, 18, 6); g.fillRect(w * 0.34 + 6, h * 0.3 - 6, 6, 18); }),
  ricoJ: () => plainTex('#1f8a8a', (g, w, h) => { g.fillStyle = '#16706f'; g.fillRect(0, 0, w * 0.16, h); g.fillRect(w * 0.84, 0, w * 0.16, h); g.fillStyle = '#e8ecef'; g.fillRect(0, h * 0.62, w, 10); g.fillRect(0, h * 0.7, w, 6);
    g.fillStyle = '#d0d4d8'; g.fillRect(w * 0.5 - 2, 0, 4, h); g.fillStyle = '#145a5a'; g.fillRect(0, 0, w, 14); g.fillStyle = '#f2f2ee'; g.fillRect(w * 0.6, h * 0.28, 52, 20); g.fillStyle = '#145a5a'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('RICO', w * 0.6 + 26, h * 0.28 + 15);
    g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w * 0.36, h * 0.24); g.lineTo(w * 0.33, h * 0.38); g.lineTo(w * 0.36, h * 0.37); g.lineTo(w * 0.34, h * 0.5); g.lineTo(w * 0.39, h * 0.33); g.lineTo(w * 0.36, h * 0.34); g.closePath(); g.fill(); }),
  ricoT: () => plainTex('#e8e4dc', (g, w, h) => { g.fillStyle = '#c8c2b6'; for (let y = 0; y < h; y += 12) g.fillRect(0, y, w, 2); g.fillStyle = '#d8d2c6'; g.fillRect(0, 0, w, 12); }),
  lolaP: () => plainTex('#e8dcf0', (g, w, h) => { for (let i = 0; i < 70; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillStyle = i % 2 ? '#c86a9a' : '#8a6ac8'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 5 * Math.cos(k * 1.256), y + 5 * Math.sin(k * 1.256), 3.2, 0, 7); g.fill(); } g.fillStyle = '#f2d24a'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); } g.fillStyle = '#f6f2ea'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#7a5aa8'; g.fillRect(0, h - 16, w, 16); }),
  junjun: () => plainTex('#c8584a', (g, w, h) => { g.fillStyle = '#b04a3e'; g.fillRect(0, h - 16, w, 16); g.fillStyle = '#e8d8b0'; g.fillRect(w * 0.6, h * 0.5, 34, 28); g.strokeStyle = '#6a4a2a'; g.setLineDash([4, 3]); g.lineWidth = 2; g.strokeRect(w * 0.6, h * 0.5, 34, 28); g.setLineDash([]); g.fillStyle = '#f2f2ee'; g.font = 'bold 50px Arial Black'; g.textAlign = 'center'; g.fillText('7', w * 0.42, h * 0.55); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 0, w, 12); }),
  kidSch: () => plainTex('#f8f8f4', (g, w, h) => { g.fillStyle = '#d8d8d2'; g.fillRect(w * 0.48, 10, w * 0.04, 110); g.fillStyle = '#e8e8e2'; for (const y of [40, 80, 120]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#c8303a'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 22); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#2a6ab0'; g.fillRect(w * 0.62, h * 0.3, 40, 14); }),
  bebang: () => plainTex('#d8287a', (g, w, h) => { for (let i = 0; i < 55; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } g.fillStyle = '#9a1a5a'; g.fillRect(0, h - 18, w, 18); g.fillStyle = '#f2d24a'; g.beginPath(); g.arc(w * 0.5, 10, 26, 0, Math.PI); g.fill(); }),
  dado: () => plainTex('#e8c040', (g, w, h) => { g.fillStyle = '#d0a830'; for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 7); g.fillStyle = '#2a5aa8'; g.font = 'bold 34px Arial Black'; g.textAlign = 'center'; g.fillText('TODA', w * 0.5, h * 0.52); g.fillStyle = '#f2ece0'; g.fillRect(w * 0.26, 0, w * 0.06, h * 0.9); }),
  nanayJ: () => plainTex('#5a9ac8', (g, w, h) => { g.fillStyle = '#4a86b0'; for (let x = 0; x < w; x += 24) g.fillRect(x, 0, 8, h); g.fillStyle = '#f2f2ee'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 26); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#f2f2ee'; for (const y of [40, 70, 100]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } }),
  maestra: () => plainTex('#f2e6d8', (g, w, h) => { g.fillStyle = '#c84a4a'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#a03030'; for (const y of [50, 84, 118]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#c84a4a'; g.fillRect(w * 0.62, h * 0.3, 36, 6); }),
  lolo: () => plainTex('#9ab08a', (g, w, h) => { g.fillStyle = 'rgba(60,80,50,0.35)'; for (let x = 0; x < w; x += 34) g.fillRect(x, 0, 10, h); for (let y = 0; y < h; y += 34) g.fillRect(0, y, w, 10); g.fillStyle = '#f2ece0'; g.beginPath(); g.moveTo(w * 0.44, 0); g.lineTo(w * 0.5, 28); g.lineTo(w * 0.56, 0); g.fill(); }),
  rider: () => plainTex('#c33a2c', (g, w, h) => { g.fillStyle = '#2a2a30'; g.fillRect(0, 0, w * 0.18, h); g.fillRect(w * 0.82, 0, w * 0.18, h); g.fillRect(0, h - 26, w, 26);
    g.fillStyle = '#f2c230'; g.fillRect(0, h * 0.78, w, 8); g.fillStyle = '#d9d9d9'; g.fillRect(w * 0.5 - 2, 0, 4, h); g.fillStyle = '#2a2a30'; g.fillRect(0, 0, w, 16); logoD(g, w * 0.36, h * 0.36, 34, '#ffffff', '#1d2a55'); }),
  polo: () => plainTex('#7f9cb6', (g, w, h) => { g.fillStyle = '#6a86a0'; g.fillRect(w * 0.47, 0, w * 0.06, h * 0.45); g.fillStyle = '#e8e8e8'; for (const y of [20, 52, 84]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 18, 3); g.strokeStyle = '#5a7690'; g.lineWidth = 3; g.strokeRect(w * 0.6, h * 0.3, 46, 40); }),
  toga: () => plainTex('#17171d', (g, w, h) => { g.fillStyle = '#e8b830'; g.fillRect(w * 0.38, 0, w * 0.07, h); g.fillRect(w * 0.55, 0, w * 0.07, h); g.fillStyle = '#c9971e'; g.fillRect(w * 0.38, h * 0.85, w * 0.07, 6); g.fillRect(w * 0.55, h * 0.85, w * 0.07, 6); logoD(g, w * 0.7, h * 0.3, 18, '#f2c230', '#17171d'); }),
  togaL: () => plainTex('#17171d', (g, w, h) => { g.fillStyle = '#8a1e3a'; g.fillRect(w * 0.38, 0, w * 0.07, h); g.fillRect(w * 0.55, 0, w * 0.07, h); }),
  uniform: () => plainTex('#f6f6f2', (g, w, h) => { g.fillStyle = '#1f3f7a'; g.beginPath(); g.moveTo(w * 0.45, 8); g.lineTo(w * 0.55, 8); g.lineTo(w * 0.52, 60); g.lineTo(w * 0.48, 60); g.fill(); g.fillStyle = '#1f3f7a'; g.fillRect(w * 0.6, h * 0.3, 40, 8); }),
  dusterG: () => plainTex('#4f8a6a', (g, w, h) => { for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = (i * 53) % h; g.fillStyle = i % 2 ? '#d8eedc' : '#f6e7b0'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 6 * Math.cos(k * 1.256), y + 6 * Math.sin(k * 1.256), 4, 0, 7); g.fill(); } } }),
  dressRed: () => plainTex('#c0283a', (g, w, h) => { g.fillStyle = '#a01e2e'; g.fillRect(0, h * 0.55, w, 10); g.fillStyle = '#f2e6d8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.58, 0); g.fill(); }),
  blouseBlue: () => plainTex('#bcd6ee', (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#8aa8c8'; for (const y of [40, 70, 100]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#2a3a5a'; g.fillRect(0, h - 22, w, 22); }),
  teeGray: () => plainTex('#9a98a4', (g, w, h) => { g.fillStyle = '#ffffff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('♡', w * 0.5, h * 0.42); }),
  dressWhite: () => plainTex('#f6f2ea', (g, w, h) => { for (let i = 0; i < 50; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillStyle = '#f2b8c6'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } g.fillStyle = '#e88aa0'; g.fillRect(0, h * 0.5, w, 8); }),
  leather: () => plainTex('#6a3f26', (g, w, h) => { g.fillStyle = '#4a2a18'; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillRect(0, h - 24, w, 24); g.fillStyle = '#f2f2f2'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#c8c8c8'; g.fillRect(w * 0.497, 0, 3, h); }),
  cardigan: () => plainTex('#c8a878', (g, w, h) => { g.fillStyle = '#f2ece0'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#7a5a38'; for (const y of [60, 100, 140]) { g.beginPath(); g.arc(w * 0.56, y, 5, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2); }),
  school: () => plainTex('#f8f8f4', (g, w, h) => { g.fillStyle = '#e6e6e0'; g.fillRect(0, h - 20, w, 20); g.fillStyle = '#1f3f7a'; g.beginPath(); g.moveTo(w * 0.44, 4); g.lineTo(w * 0.56, 4); g.lineTo(w * 0.53, 26); g.lineTo(w * 0.47, 26); g.fill(); g.beginPath(); g.moveTo(w * 0.47, 24); g.lineTo(w * 0.53, 24); g.lineTo(w * 0.56, 90); g.lineTo(w * 0.5, 100); g.lineTo(w * 0.44, 90); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.46, 30); g.lineTo(w * 0.42, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.64, 0); g.lineTo(w * 0.54, 30); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#1f3f7a'; g.beginPath(); g.arc(w * 0.66, h * 0.36, 16, 0, 7); g.fill(); g.fillStyle = '#f2d24a'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('★', w * 0.66, h * 0.36 + 7); }),
  schoolT: () => plainTex('#f2a0c0', (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.25)'; for (let y = 0; y < h; y += 10) g.fillRect(0, y, w, 3); g.fillStyle = '#f8f8f4'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.55); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#e04a8a'; g.beginPath(); g.ellipse(w * 0.47, 22, 14, 8, 0.4, 0, 7); g.ellipse(w * 0.53, 22, 14, 8, -0.4, 0, 7); g.fill();
    g.strokeStyle = '#f2c230'; g.lineWidth = 4; g.beginPath(); g.arc(w * 0.5, -30, 70, 0.5, Math.PI - 0.5); g.stroke(); g.fillStyle = '#d88aa8'; for (const y of [h * 0.6, h * 0.75, h * 0.9]) { g.beginPath(); g.arc(w * 0.62, y, 5, 0, 7); g.fill(); } }),
  schoolB: () => plainTex('#f8f8f4', (g, w, h) => { g.fillStyle = '#1f3f7a'; g.fillRect(w * 0.48, 10, w * 0.04, 110); g.fillStyle = '#d8d8d2'; for (const y of [40, 80, 120]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#1f3f7a'; g.beginPath(); g.arc(w * 0.66, h * 0.36, 16, 0, 7); g.fill(); g.fillStyle = '#f2d24a'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('★', w * 0.66, h * 0.36 + 7); }),
  janitor: () => plainTex('#8fb0c8', (g, w, h) => { g.fillStyle = '#7a9cb6'; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillStyle = '#5a7a94'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.62, 0); g.fill(); g.fillStyle = '#e8eef2'; for (const y of [40, 80, 120, 160]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.strokeStyle = '#5a7a94'; g.lineWidth = 3; g.strokeRect(w * 0.34, h * 0.32, 40, 36); g.strokeRect(w * 0.58, h * 0.32, 40, 36); g.fillStyle = '#ffffff'; g.fillRect(w * 0.585, h * 0.2, 46, 16); g.fillStyle = '#1f3f7a'; g.font = 'bold 13px Arial'; g.textAlign = 'center'; g.fillText('LORNA', w * 0.585 + 23, h * 0.2 + 13); g.fillStyle = '#5a7a94'; g.fillRect(0, h - 18, w, 18); }),
  guard: () => plainTex('#f4f4f0', (g, w, h) => { g.fillStyle = '#1a1a22'; g.fillRect(0, 0, w * 0.16, 14); g.fillRect(w * 0.84, 0, w * 0.16, 14); g.fillStyle = '#d8d8d2'; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillStyle = '#f2c230'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 7 : 15; g.lineTo(w * 0.36 + r * Math.cos(a), h * 0.34 + r * Math.sin(a)); } g.fill();
    g.fillStyle = '#1a2a5a'; g.fillRect(w * 0.58, h * 0.3, 44, 14); g.strokeStyle = '#c8c8c2'; g.lineWidth = 3; g.strokeRect(w * 0.58, h * 0.4, 40, 34); }),
  togaJ: () => plainTex('#17171d', (g, w, h) => { g.fillStyle = '#e8b830'; g.fillRect(w * 0.38, 0, w * 0.07, h); g.fillRect(w * 0.55, 0, w * 0.07, h); g.fillStyle = '#c9971e'; g.fillRect(w * 0.38, h * 0.85, w * 0.07, 6); g.fillRect(w * 0.55, h * 0.85, w * 0.07, 6); }),
  togaS: () => plainTex('#17171d', (g, w, h) => { g.fillStyle = '#2a5ab0'; g.fillRect(w * 0.38, 0, w * 0.07, h); g.fillRect(w * 0.55, 0, w * 0.07, h); }),
  kidDress: () => plainTex('#f2c84a', (g, w, h) => { for (let i = 0; i < 40; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(w * 0.44, 6, 26, 14, 0.3, 0, 7); g.ellipse(w * 0.56, 6, 26, 14, -0.3, 0, 7); g.fill(); g.fillStyle = '#e8584a'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('♥', w * 0.62, h * 0.66); g.fillStyle = '#e0a830'; g.fillRect(0, h - 16, w, 16); }),
  engineer: () => plainTex('#3a5a7a', (g, w, h) => { g.fillStyle = '#f6f6f2'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.5); g.lineTo(w * 0.6, 0); g.fill(); g.strokeStyle = '#26405a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, h * 0.56); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, h * 0.56); g.stroke(); g.fillStyle = '#c8a840'; for (const y of [h * 0.62, h * 0.78]) { g.beginPath(); g.arc(w * 0.5, y, 5, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; g.fillRect(w * 0.64, h * 0.26, 36, 46); g.fillStyle = '#2a7ad0'; g.fillRect(w * 0.64, h * 0.26, 36, 10); g.strokeStyle = '#2a7ad0'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.64 + 18, 0); g.lineTo(w * 0.64 + 18, h * 0.26); g.stroke(); }),
  beaDress: () => plainTex('#e0408a', (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, h * 0.62, w, 12); }),
  joyceTop: () => plainTex('#3aa898', (g, w, h) => { g.fillStyle = '#ffffff'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 12, h); }),
  hoodie: () => plainTex('#3a3f4a', (g, w, h) => { g.fillStyle = '#2c3038'; g.fillRect(0, h - 28, w, 28); g.fillRect(w * 0.3, h * 0.58, w * 0.4, h * 0.22); g.strokeStyle = '#d8d8d8'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.46, 0); g.lineTo(w * 0.45, h * 0.3); g.moveTo(w * 0.54, 0); g.lineTo(w * 0.55, h * 0.3); g.stroke(); logoD(g, w * 0.5, h * 0.36, 40, '#f2c230', '#1d1a1e'); }),
  sundress: () => plainTex('#f2d24a', (g, w, h) => { for (let i = 0; i < 70; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 5 * Math.cos(k * 1.256), y + 5 * Math.sin(k * 1.256), 3.4, 0, 7); g.fill(); } g.fillStyle = '#e88a2a'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 10); }),
  leoShirt: () => plainTex('#2f6f8a', (g, w, h) => { g.fillStyle = '#25596f'; for (let x = 0; x < w; x += 36) g.fillRect(x, 0, 10, h); g.fillStyle = '#f2f2f2'; g.beginPath(); g.moveTo(w * 0.44, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.56, 0); g.fill(); }),
  blouse: () => plainTex('#e8b84a', (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(w * 0.42, 0, w * 0.16, 14); }),
  gown: () => plainTex('#fbf8f2', (g, w, h) => { g.strokeStyle = 'rgba(200,180,150,0.6)'; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 3, 0, 7); g.stroke(); } g.fillStyle = '#e8d8b8'; g.fillRect(0, h * 0.62, w, 8); g.fillStyle = '#f2e6c8'; for (let x = 0; x < w; x += 16) { g.beginPath(); g.arc(x, 4, 6, 0, Math.PI); g.fill(); } }),
  blazer: () => plainTex('#2a3a6a', (g, w, h) => { g.fillStyle = '#f6f6f2'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.55); g.lineTo(w * 0.6, 0); g.fill(); g.strokeStyle = '#1a2448'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, h * 0.6); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, h * 0.6); g.stroke(); g.fillStyle = '#c8a840'; for (const y of [h * 0.64, h * 0.8]) { g.beginPath(); g.arc(w * 0.5, y, 5, 0, 7); g.fill(); } g.fillStyle = '#f6f6f2'; g.fillRect(w * 0.66, h * 0.3, 30, 6); }),
  rinaKid: () => plainTex('#b8a8c8', (g, w, h) => { g.fillStyle = '#a898b8'; for (let x = 0; x < w; x += 30) g.fillRect(x, 0, 10, h); g.fillStyle = '#d8b878'; g.fillRect(w * 0.6, h * 0.55, 40, 34); g.strokeStyle = '#7a5a3a'; g.setLineDash([4, 4]); g.lineWidth = 2; g.strokeRect(w * 0.6, h * 0.55, 40, 34); g.setLineDash([]); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, 12); }),
  jomarKid: () => plainTex('#e8402a', (g, w, h) => { g.fillStyle = '#f2c230'; g.font = 'bold 90px Arial Black'; g.textAlign = 'center'; g.fillText('★', w * 0.5, h * 0.62); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 18, w, 18); }),
  college: () => plainTex('#f6f6f2', (g, w, h) => { g.fillStyle = '#3a4a8a'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.58, 0); g.fill(); g.strokeStyle = '#3a4a8a'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.44, 0); g.lineTo(w * 0.5, h * 0.55); g.lineTo(w * 0.56, 0); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(w * 0.46, h * 0.55, 36, 46); g.strokeStyle = '#3a4a8a'; g.strokeRect(w * 0.46, h * 0.55, 36, 46); g.fillStyle = '#e8b878'; g.fillRect(w * 0.47, h * 0.58, 14, 14); }),
  cora: () => plainTex('#8a2a7a', (g, w, h) => { for (let i = 0; i < 50; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillStyle = i % 2 ? '#e86ab8' : '#f2c84a'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + 8 * Math.cos(k * 1.05), y + 8 * Math.sin(k * 1.05), 6, 3, k * 1.05, 0, 7); g.fill(); } } g.strokeStyle = '#e8c040'; g.lineWidth = 6; g.beginPath(); g.arc(w * 0.5, -40, 90, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(w * 0.5, 52, 10, 0, 7); g.fill(); g.fillStyle = '#5a1a4a'; g.fillRect(0, h - 22, w, 22); }),
  coraOld: () => plainTex('#7a6a7a', (g, w, h) => { g.fillStyle = '#6a5a6a'; for (let y = 0; y < h; y += 26) g.fillRect(0, y, w, 8); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, 10); }),
  coraParty: () => plainTex('#c8186a', (g, w, h) => { g.fillStyle = 'rgba(255,230,120,0.8)'; for (let i = 0; i < 300; i++) g.fillRect(Math.random() * w, Math.random() * h, 3, 3); g.strokeStyle = '#f2d050'; g.lineWidth = 7; g.beginPath(); g.arc(w * 0.5, -40, 90, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = '#f2d050'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(w * 0.5 + (k - 2) * 16, 46 + Math.abs(k - 2) * -4, 7, 0, 7); g.fill(); } }),
  tonyo: () => plainTex('#c8b890', (g, w, h) => { g.fillStyle = 'rgba(120,90,50,0.35)'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 14, h); for (let y = 0; y < h; y += 40) g.fillRect(0, y, w, 14); g.fillStyle = '#8a7a5a'; for (const y of [24, 60, 96, 132]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#a89870'; g.fillRect(w * 0.6, h * 0.3, 40, 36); }),
  jomar: () => plainTex('#1a1a1e', (g, w, h) => { g.fillStyle = '#e8402a'; g.fillRect(0, h * 0.2, w, 18); g.fillStyle = '#f2c230'; g.font = 'bold 70px Arial Black'; g.textAlign = 'center'; g.fillText('$', w * 0.5, h * 0.75); g.strokeStyle = '#d8b030'; g.lineWidth = 5; g.beginPath(); g.arc(w * 0.5, -30, 80, 0.4, Math.PI - 0.4); g.stroke(); }),
  paolo: () => plainTex('#7ab89a', (g, w, h) => { g.fillStyle = '#5a9a7a'; g.fillRect(w * 0.47, 0, w * 0.06, h * 0.45); g.fillStyle = '#f2f2f2'; for (const y of [20, 52, 84]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.strokeStyle = '#4a8a6a'; g.lineWidth = 3; g.strokeRect(w * 0.6, h * 0.3, 46, 40); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 10); }),
  jeans: () => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#2f4a6e'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 200; i++) g.fillRect(Math.random() * w, Math.random() * h, 4, 1); g.fillStyle = '#5a3a1e'; g.fillRect(0, 0, w, 12); }),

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
    }),
  slacks: () => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#23252e'; g.fillRect(0, 0, w, h); g.fillStyle = '#121318'; g.fillRect(0, 0, w, 14); g.fillStyle = '#b89a4a'; g.fillRect(w * 0.47, 2, 14, 10); }),
  duster: (old = false) => canvasTex(512, 256, (g, w, h) => { g.fillStyle = old ? '#8a6fa8' : '#d8566e'; g.fillRect(0, 0, w, h);
    const fl = old ? ['#c9b6dc', '#f1e6f7'] : ['#ffd1da', '#fff3c4'];
    for (let i = 0; i < 70; i++) { const x = (i * 97) % w, y = (i * 53) % h; g.fillStyle = fl[i % 2]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 6 * Math.cos(k * 1.256), y + 6 * Math.sin(k * 1.256), 4, 0, 7); g.fill(); } g.fillStyle = '#f2b13a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, 0, w, 10); }),
  apron: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#e04a3a';
    for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 16, h); g.globalAlpha = 0.5; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 16); g.globalAlpha = 1;
    g.fillStyle = '#ffffff'; g.fillRect(w * 0.3, h * 0.52, w * 0.4, h * 0.2); g.strokeStyle = '#b0302a'; g.lineWidth = 4; g.strokeRect(w * 0.3, h * 0.52, w * 0.4, h * 0.2);
    g.fillStyle = '#b0302a'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('RINA', w * 0.5, h * 0.66); }),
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
  talkS: (g) => { g.beginPath(); g.moveTo(110, 156); g.quadraticCurveTo(128, 172, 146, 156); g.quadraticCurveTo(128, 160, 110, 156); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); },
  // frown-open talk shapes (sad / angry / crying speakers): the corners go down, never a smile while shouting or crying
  talkNS: (g) => { g.beginPath(); g.moveTo(112, 164); g.quadraticCurveTo(128, 150, 144, 164); g.quadraticCurveTo(128, 170, 112, 164); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); },
  talkNA: (g) => { g.beginPath(); g.moveTo(104, 170); g.quadraticCurveTo(128, 136, 152, 170); g.quadraticCurveTo(128, 182, 104, 170); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); },
  talkO: (g) => { g.beginPath(); g.ellipse(128, 158, 10, 11, 0, 0, 7); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); },
  wobble: (g) => { g.beginPath(); g.moveTo(104, 160); for (let i = 1; i <= 6; i++) g.lineTo(104 + i * 8, 160 + (i % 2 ? -4 : 3)); g.stroke(); },
  laugh: (g) => { g.beginPath(); g.moveTo(92, 144); g.quadraticCurveTo(128, 206, 164, 144); g.closePath(); g.fillStyle = '#5a1e22'; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(100, 146, 56, 9); g.fillStyle = '#e46a72'; g.beginPath(); g.ellipse(128, 174, 14, 7, 0, 0, 7); g.fill(); },
};
// expression = brows (inner/outer y offsets, tilt), lids (upper close 0..1), mouth, blush
const EXPR = {
  neutral: { mouth: 'neutral', lid: 0.1, brow: [0, 0] }, smile: { mouth: 'smile', lid: 0.15, brow: [0.004, 0] },
  grin: { mouth: 'grin', lid: 0.2, brow: [0.006, 0] }, laugh: { mouth: 'laugh', lid: 0.55, brow: [0.01, 0.1] },
  sad: { mouth: 'sad', lid: 0.35, brow: [0.004, -0.35] }, cry: { mouth: 'wobble', lid: 0.45, brow: [0.006, -0.4], tears: true },
  angry: { mouth: 'sad', lid: 0.32, brow: [-0.014, 0.62], blush: 0.45 },
  shock: { mouth: 'open', lid: -0.15, brow: [0.02, 0.1] }, stern: { mouth: 'neutral', lid: 0.25, brow: [-0.006, 0.35] },
  shy: { mouth: 'smile', lid: 0.35, brow: [0.004, -0.2], blush: 1 }, proud: { mouth: 'smile', lid: 0.3, brow: [0.006, 0.12] },
  hungry: { mouth: 'sad', lid: 0.3, brow: [0.002, -0.25] }, warm: { mouth: 'smile', lid: 0.3, brow: [0.004, -0.15], blush: 0.6 },
  moved: { mouth: 'wobble', lid: 0.35, brow: [0.008, -0.35], tears: true, blush: 0.5 },
  sleep: { mouth: 'smile', lid: 0.92, brow: [0.004, -0.1], blush: 0.5 }, drowsy: { mouth: 'smile', lid: 0.6, brow: [0.004, -0.15], blush: 0.4 },
};
const drawFace = (g, ex, talk, skin) => {
  g.clearRect(0, 0, FACE_W, FACE_H);
  const E = EXPR[ex] || EXPR.neutral;
  const bl = E.blush ?? 0.25; if (bl > 0) { g.fillStyle = `rgba(240,110,110,${0.35 * bl})`; for (const x of [66, 190]) { g.beginPath(); g.ellipse(x, 150, 20, 11, 0, 0, 7); g.fill(); } }
  if (E.tears) { g.fillStyle = 'rgba(120,190,255,0.85)'; for (const x of [70, 186]) { g.beginPath(); g.moveTo(x, 122); g.quadraticCurveTo(x - 8, 150, x, 160); g.quadraticCurveTo(x + 8, 150, x, 122); g.fill(); } }
  g.strokeStyle = '#4a1e1e'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
  // talk: 1 small, 2 open A, 3 round O, 4 closed between words (keeps a smile/sad shape, never a grin/laugh/open)
  // shocked speakers scream (round / wide open); sad, angry, crying speakers talk with the corners down
  const NEG = ['angry', 'sad', 'cry', 'hungry', 'moved', 'stern'];
  let m = E.mouth;
  if (talk) m = ex === 'shock' ? ['', 'talkO', 'open', 'talkO', 'open'][talk] || m
    : NEG.includes(ex) ? ['', 'talkNS', 'talkNA', 'talkO', ['sad', 'neutral', 'wobble'].includes(m) ? m : 'sad'][talk] || m
    : ['', 'talkS', 'talkA', 'talkO', ['smile', 'sad', 'neutral'].includes(m) ? m : 'neutral'][talk] || m;
  g.save(); g.translate(0, 46); MOUTHS[m](g); g.restore();
};

const irisTex = (col) => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, w, h);
  const cx = w * 0.25, cy = h * 0.5; g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, 21, 21, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(cx, cy, 21, 21, 0, Math.PI, 2 * Math.PI); g.fill();
  g.fillStyle = '#0d0d12'; g.beginPath(); g.ellipse(cx, cy, 10.5, 10.5, 0, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - 6, cy - 6, 4.5, 4.5, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 5, cy + 6, 2, 2, 0, 0, 7); g.fill(); });

// ---------------- hair ----------------
const capC = (head, r, mat, col, shades) => { const cm = toon(col); mesh(new THREE.SphereGeometry(r * 1.07, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), cm, head, [0, r * 0.1, 0], null, [-0.08, 0, 0]);
  mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, r * 0.05, 24, 1, false, -Math.PI / 2, Math.PI), cm, head, [0, r * 0.42, r * 0.4], [1, 1, 0.9], [0.18, 0, 0]);
  mesh(new THREE.SphereGeometry(r * 0.12, 10, 8), toon('#f6f4ee'), head, [0, r * 1.1, -r * 0.05]);
  mesh(new THREE.SphereGeometry(r * 1.0, 24, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.2), mat, head, [0, 0, -r * 0.05]);
  if (shades) { const sm = toon('#15151a'); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, r * 0.04, 20), sm, head, [s * r * 0.3, r * 0.62, r * 0.62], [1, 1, 0.8], [1.25, 0, 0]); mesh(new THREE.BoxGeometry(r * 0.25, r * 0.04, r * 0.04), sm, head, [0, r * 0.63, r * 0.66]); } };
const HAIR = {
  messy: (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.06, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), mat, head, [0, r * 0.06, -r * 0.05], null, [-0.25, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 0.8, 20, 12), mat, head, [0, r * 0.05, -r * 0.5], [1.15, 0.95, 0.75]);
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; mesh(new THREE.ConeGeometry(r * 0.2, r * 0.42, 8), mat, head, [Math.sin(a) * r * 0.75, r * (0.78 + 0.08 * Math.cos(i * 2.1)), Math.cos(a) * r * 0.55], null, [0.9 + 0.2 * Math.sin(i), 0, -a * 0.8]); }
    for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(r * 0.22, r * 0.5, 8), mat, head, [(i - 2) * r * 0.32, r * 0.92, -r * 0.2], null, [-0.3 + 0.2 * (i % 2), 0, (i - 2) * -0.35]); },
  neat: (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.43), mat, head, [0, r * 0.06, -r * 0.03], null, [-0.3, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 0.8, 20, 12), mat, head, [0, r * 0.05, -r * 0.5], [1.15, 0.95, 0.75]);
    mesh(new THREE.SphereGeometry(r * 0.5, 24, 12), mat, head, [r * 0.15, r * 0.86, r * 0.42], [1.5, 0.32, 0.75], [0.35, 0, -0.12]);
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.25, 12, 10), mat, head, [s * r * 0.9, r * 0.32, -r * 0.08], [0.45, 1.1, 1.1]); },
  bun: (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mat, head, [0, r * 0.08, -r * 0.03], null, [-0.42, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 0.38, 20, 12), mat, head, [0, r * 0.88, -r * 0.6]);
    mesh(new THREE.TorusGeometry(r * 0.3, r * 0.06, 8, 20), toon('#d2384a'), head, [0, r * 0.82, -r * 0.5], null, [1.0, 0, 0]);
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.3, 16, 10), mat, head, [s * r * 0.82, r * 0.2, -r * 0.05], [0.6, 1.2, 1]); },
  pony: (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.06, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mat, head, [0, r * 0.05, -r * 0.02], null, [-0.3, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 0.55, 20, 12), mat, head, [0, r * 0.72, r * 0.5], [1.6, 0.35, 0.7], [0.5, 0, 0]);
    const pt = mesh(new THREE.CapsuleGeometry(r * 0.22, r * 1.0, 6, 12), mat, head, [0, -r * 0.1, -r * 1.08], null, [0.35, 0, 0]);
    mesh(new THREE.TorusGeometry(r * 0.2, r * 0.05, 6, 14), toon('#e0566e'), head, [0, r * 0.45, -r * 0.92], null, [1.2, 0, 0]);
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.32, 14, 10), mat, head, [s * r * 0.85, r * 0.05, -r * 0.1], [0.5, 1.3, 1]); },
  bob: (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), mat, head, [0, r * 0.04, -r * 0.08], null, [-0.95, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 0.5, 20, 12), mat, head, [-r * 0.2, r * 0.75, r * 0.5], [1.6, 0.35, 0.7], [0.5, 0, 0.15]);
    for (const sd of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.42, 18, 12), mat, head, [sd * r * 0.86, -r * 0.12, -r * 0.12], [0.55, 1.35, 1.05], [0, 0, sd * 0.12]);
    mesh(new THREE.SphereGeometry(r * 0.8, 20, 12), mat, head, [0, -r * 0.2, -r * 0.55], [1.25, 1.0, 0.75]); },
  cap: (head, r, mat) => { const cm = toon('#2a5aa8'); mesh(new THREE.SphereGeometry(r * 1.07, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), cm, head, [0, r * 0.1, 0], null, [-0.08, 0, 0]);
    mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, r * 0.05, 24, 1, false, -Math.PI / 2, Math.PI), cm, head, [0, r * 0.42, r * 0.4], [1, 1, 0.9], [0.18, 0, 0]);
    mesh(new THREE.SphereGeometry(r * 1.0, 24, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.2), mat, head, [0, 0, -r * 0.05]); },
  capR: (head, r, mat) => capC(head, r, mat, '#d2384a', true),
  capP: (head, r, mat) => capC(head, r, mat, '#5a6a3a', false),
  capW: (head, r, mat) => { const cm = toon('#f6f4ee'), bd = toon('#d2384a'); mesh(new THREE.SphereGeometry(r * 1.07, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), cm, head, [0, r * 0.1, 0], null, [-0.08, 0, 0]);
    mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.06, r * 0.12, 32, 1, true), bd, head, [0, r * 0.32, -r * 0.02], null, [-0.08, 0, 0]);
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
// ---- "Ang Bahay ni Ate" outfits (all new) ----
const badge = (g, x, y, t, bg, fg) => { g.fillStyle = bg; g.fillRect(x, y, 64, 22); g.strokeStyle = fg; g.lineWidth = 2; g.strokeRect(x, y, 64, 22); g.fillStyle = fg; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText(t, x + 32, y + 16); };
Object.assign(TEX, {
  lizaC: () => plainTex('#9a86c8', (g, w, h) => { g.fillStyle = '#7a66a8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#b8a8e0'; g.fillRect(0, h - 16, w, 16);
    g.fillStyle = '#8a76b8'; g.fillRect(w * 0.33, h * 0.55, 46, 40); g.fillRect(w * 0.59, h * 0.55, 46, 40); g.fillStyle = '#f6f2fa'; g.fillRect(w * 0.6, h * 0.55 - 4, 4, 20); badge(g, w * 0.35, h * 0.24, 'LIZA', '#fbfbf6', '#5a3a8a'); }),
  lizaY: () => plainTex('#3a8a9a', (g, w, h) => { g.fillStyle = '#f6f2e6'; g.fillRect(w * 0.44, 0, w * 0.12, 30); g.fillStyle = '#2a6a7a'; for (let x = 0; x < w; x += 22) g.fillRect(x, 0, 3, h); g.fillStyle = '#f6f2e6'; for (const y of [50, 90, 130, 170]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#c8a040'; g.fillRect(0, h - 22, w, 8); }),
  lizaB: () => plainTex('#e8b030', (g, w, h) => { g.fillStyle = '#fbf6ea'; g.beginPath(); g.moveTo(w * 0.38, 0); g.quadraticCurveTo(w * 0.44, 44, w * 0.5, 50); g.quadraticCurveTo(w * 0.56, 44, w * 0.62, 0); g.fill(); g.strokeStyle = '#b07a18'; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 60; i++) { const x = (i * 89) % w, y = 60 + (i * 41) % (h - 70); g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } g.fillStyle = '#7a4a1e'; g.fillRect(0, h - 30, w, 10); g.fillStyle = '#e8c870'; g.fillRect(w * 0.47, h - 33, w * 0.06, 16); }),
  lizaT: () => plainTex('#7aa084', (g, w, h) => { g.fillStyle = '#fbfaf4'; g.beginPath(); g.moveTo(w * 0.39, 0); g.lineTo(w * 0.5, h * 0.62); g.lineTo(w * 0.61, 0); g.fill(); g.strokeStyle = '#5a7a62'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.48, h * 0.66); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.52, h * 0.66); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2); g.fillStyle = '#f2d24a'; g.beginPath(); g.arc(w * 0.66, h * 0.36, 8, 0, 7); g.fill(); g.fillStyle = '#e8eee6'; for (const y of [h * 0.72, h * 0.86]) { g.beginPath(); g.arc(w * 0.54, y, 5, 0, 7); g.fill(); } }),
  delia: () => plainTex('#2a4ab0', (g, w, h) => { g.fillStyle = 'rgba(240,210,110,0.9)'; for (let i = 0; i < 140; i++) { const x = (i * 67) % w, y = (i * 29) % h; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
    g.fillStyle = '#f2f2f8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#e8c040'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(w * 0.5 + (k - 3) * 13, 52 - Math.abs(k - 3) * 6, 6, 0, 7); g.fill(); } g.fillStyle = '#1a2a70'; g.fillRect(0, h * 0.68, w, 14); }),
  deliaY: () => plainTex('#e8843a', (g, w, h) => { for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = (i * 53) % h; g.fillStyle = i % 2 ? '#fff0c8' : '#f8c8a0'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + 7 * Math.cos(k * 1.05), y + 7 * Math.sin(k * 1.05), 5, 3, k * 1.05, 0, 7); g.fill(); } g.fillStyle = '#8a3a1a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } g.fillStyle = '#fbf2e6'; g.fillRect(0, 0, w, 9); }),
  deliaK: () => plainTex('#8a9098', (g, w, h) => { g.fillStyle = '#6a7078'; g.fillRect(0, 0, w, 10); g.fillStyle = '#fbfaf4'; g.beginPath(); g.arc(w * 0.5, -6, 40, 0, Math.PI); g.fill(); }),
  apronK: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#eef2e6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(46,130,80,0.75)'; for (let x = 0; x < w; x += 28) g.fillRect(x, 0, 12, h); for (let y = 0; y < h; y += 28) g.fillRect(0, y, w, 12); g.fillStyle = '#2e8250'; g.fillRect(w * 0.35, h * 0.55, w * 0.3, h * 0.2); }),
  kevinT: () => plainTex('#e8c020', (g, w, h) => { g.fillStyle = '#1a3a8a'; g.fillRect(0, 0, w * 0.14, h); g.fillRect(w * 0.86, 0, w * 0.14, h); g.beginPath(); g.arc(w * 0.5, -10, 44, 0, Math.PI); g.fill(); g.fillStyle = '#e8c020'; g.beginPath(); g.arc(w * 0.5, -14, 34, 0, Math.PI); g.fill();
    g.fillStyle = '#1a3a8a'; g.font = 'bold 76px Arial Black'; g.textAlign = 'center'; g.fillText('11', w * 0.5, h * 0.72); }),
  kevinB: () => plainTex('#17171c', (g, w, h) => { g.fillStyle = '#e83a6a'; g.font = 'bold 44px Arial Black'; g.textAlign = 'center'; g.fillText('KVN', w * 0.5, h * 0.62); g.fillStyle = '#3ad0e8'; g.fillRect(w * 0.36, h * 0.68, w * 0.28, 7);
    g.strokeStyle = '#e8c040'; g.lineWidth = 6; g.setLineDash([7, 4]); g.beginPath(); g.arc(w * 0.5, -40, 88, 0.42, Math.PI - 0.42); g.stroke(); g.setLineDash([]); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(w * 0.5, 52, 9, 0, 7); g.fill(); }),
  kevinR: () => plainTex('#f07a1a', (g, w, h) => { g.fillStyle = '#2a2a30'; g.fillRect(0, h * 0.42, w, 22); g.fillStyle = '#e8e8e8'; g.fillRect(0, h * 0.42 + 8, w, 5); g.fillStyle = '#fbf6ea'; g.font = 'bold 26px Arial Black'; g.textAlign = 'center'; g.fillText('RIDER', w * 0.5, h * 0.33);
    g.fillStyle = '#c85a0a'; g.fillRect(w * 0.49, 0, w * 0.02, h); }),
  pacing: () => plainTex('#c8b0e0', (g, w, h) => { g.strokeStyle = '#fbf6fb'; g.lineWidth = 2; for (let y = 16; y < h; y += 26) { g.beginPath(); for (let x = 0; x <= w; x += 12) g.lineTo(x, y + 4 * Math.sin(x * 0.2)); g.stroke(); }
    g.fillStyle = '#7a4a9a'; for (let i = 0; i < 24; i++) { const x = (i * 131) % w, y = 30 + (i * 61) % (h - 40); g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = i % 2 ? '#7a4a9a' : '#e8d070'; } g.fillStyle = '#fbf6fb'; g.fillRect(0, 0, w, 12); }),
  kapA: () => plainTex('#f4f6f8', (g, w, h) => { g.fillStyle = '#1f4a9a'; g.fillRect(0, 0, w, 16); g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.36, h * 0.34, 15, 0, 7); g.fill(); g.fillStyle = '#1f4a9a'; g.font = 'bold 12px Arial'; g.textAlign = 'center'; g.fillText('BRGY', w * 0.36, h * 0.34 + 4);
    g.fillStyle = '#c83a3a'; g.fillRect(w * 0.62, h * 0.28, 10, 60); g.fillStyle = '#e8e8e8'; g.fillRect(w * 0.6, h * 0.5, 40, 28); g.fillStyle = '#1f4a9a'; g.fillRect(w * 0.6 + 4, h * 0.5 + 4, 32, 6); }),
  patient: () => plainTex('#f2f2ee', (g, w, h) => { g.fillStyle = '#c8d8e8'; for (let x = 0; x < w; x += 30) g.fillRect(x, 0, 8, h); }),
  kumA: () => plainTex('#e85a8a', (g, w, h) => { g.fillStyle = '#fbe0ea'; for (let y = 0; y < h; y += 30) for (let x = (y / 30) % 2 * 15; x < w; x += 30) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }),
  kumB: () => plainTex('#3aa08a', (g, w, h) => { g.fillStyle = '#f2e8c0'; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, h); g.lineTo(x + 28, h); g.lineTo(x + 8, 0); g.fill(); } }),
  kumC: () => plainTex('#d8d0b0', (g, w, h) => { g.fillStyle = '#8a5a3a'; for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 6); g.fillStyle = '#f6f2e6'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 26); g.lineTo(w * 0.58, 0); g.fill(); }),
  stuA: () => plainTex('#3ab0b0', (g, w, h) => { g.fillStyle = '#2a8a8a'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.58, 0); g.fill(); badge(g, w * 0.35, h * 0.26, 'TRAINEE', '#fbfbf6', '#1a5a5a'); }),
});

export const DEFS = {
  nanay: { h: 1.52, headR: 0.15, headS: [0.98, 1.03, 1], eyeK: 0.92, skin: '#b87a50', hair: 'bun', hairC: '#2a1e1a', iris: '#2a1a10', torso: 'nanayM', sleeve: '#2a8a8a', sleeveLen: 0.45, pants: 'slacks', pantsC: '#4a3a5a', shoe: '#f2c230', apron: 'apronY', apronTie: '#c89818', earring: true, thin: 0.98, belly: 1.04 },
  nanayHm: { h: 1.52, headR: 0.15, headS: [0.98, 1.03, 1], eyeK: 0.92, skin: '#b87a50', hair: 'bun', hairC: '#2a1e1a', iris: '#2a1a10', torso: 'nanayH', sleeve: '#e8806a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#e8806a', pantsC: '#e8806a', shoe: '#b87a50', slipper: true, earring: true, thin: 0.98, belly: 1.04 },
  migsKid: { h: 1.12, headR: 0.15, eyeK: 1.14, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'migsK', sleeve: '#f4ecd8', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a7a4a', shoe: '#1a1a1e', thin: 0.95 },
  migsGrad: { h: 1.6, headR: 0.15, eyeK: 1.02, skin: '#c48a5e', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'togaG', sleeve: '#1f5a3a', sleeveLen: 1, pants: 'slacks', pantsC: '#1f5a3a', shoe: '#1a1a1e', grad: true, gradC: '#1f5a3a', tassel: '#f2c230', thin: 0.92 },
  migs: { h: 1.7, headR: 0.15, eyeK: 0.98, skin: '#c48a5e', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'migsA', sleeve: '#a8502a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a3040', shoe: '#e8e2d2', watch: true, thin: 0.93 },
  lolaI: { h: 1.42, headR: 0.15, headS: [0.98, 1.02, 1], eyeK: 0.88, skin: '#b88058', hair: 'bun', hairC: '#c8c4be', iris: '#2a1a10', torso: 'lolaI', sleeve: '#f2c0a0', sleeveLen: 0.5, pants: 'skirt', skirtC: '#6a2a3a', pantsC: '#6a2a3a', shoe: '#5a3a2a', slipper: true, glasses: true, earring: true, thin: 0.95, belly: 1.06 },
  benG: { h: 1.6, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.86, skin: '#9a6440', hair: 'neat', hairC: '#6e6a66', iris: '#2a1a10', torso: 'benS', sleeve: '#d8843a', sleeveLen: 0.4, pants: 'shorts', pantsC: '#6a6a4a', shoe: '#3a2a1e', slipper: true, belly: 1.1, towel: '#e8e2d2' },
  paolo: { h: 1.5, headR: 0.15, eyeK: 1.06, skin: '#c98a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'boySch', sleeve: '#a8cdea', sleeveLen: 0.4, pants: 'slacks', pantsC: '#4a4650', shoe: '#1a1a1e', thin: 0.92, watch: true },
  paoloD: { h: 1.5, headR: 0.15, eyeK: 1.06, skin: '#c98a5e', hair: 'capR', hairC: '#1a1414', iris: '#2a1a10', torso: 'hoodieP', sleeve: '#e8742a', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3a5e', shoe: '#f2f2f2', thin: 0.92, watch: true },
  paoloH: { h: 1.5, headR: 0.15, eyeK: 1.06, skin: '#c98a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'teeP', sleeve: '#e8b830', sleeveLen: 0.4, pants: 'shorts', pantsC: '#3a3a4a', shoe: '#2a6ab0', slipper: true, thin: 0.92 },
  papa: { h: 1.64, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.88, skin: '#a86c44', hair: 'capP', hairC: '#2a2428', iris: '#2a1a10', torso: 'papa', sleeve: '#8a2a36', sleeveLen: 0.4, pants: 'slacks', pantsC: '#3a4a3a', shoe: '#3a2a1e', slipper: true, belly: 1.08, towel: '#f2c230', watch: true },
  papaY: { h: 1.65, headR: 0.15, headS: [0.98, 1.04, 1], eyeK: 0.9, skin: '#a86c44', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'papaY', sleeve: '#cfe6d4', sleeveLen: 0.4, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#2a2a30', slipper: true },
  babyP: { h: 0.78, headR: 0.15, eyeK: 1.2, skin: '#c98a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'diaper', sleeve: '#c98a5e', sleeveLen: 0.05, pants: 'shorts', pantsC: '#f6f6f2', shoe: '#c98a5e', shortLeg: true, belly: 1.15 },
  janine: { h: 1.46, headR: 0.15, eyeK: 1.08, browK: 1.1, skin: '#e0b090', hair: 'pony', hairC: '#3a2018', iris: '#3a2416', torso: 'janine', sleeve: '#9a7ac8', sleeveLen: 0.95, pants: 'skirt', skirtC: '#5a2a3a', pantsC: '#5a2a3a', shoe: '#1a1a1e', earring: true, thin: 0.9 },
  tB: { h: 1.5, headR: 0.15, eyeK: 1.0, skin: '#b8784a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'boySch', sleeve: '#a8cdea', sleeveLen: 0.4, pants: 'slacks', pantsC: '#4a4650', shoe: '#1a1a1e', thin: 0.94 },
  tB2: { h: 1.52, headR: 0.15, eyeK: 0.98, skin: '#d8a67c', hair: 'messy', hairC: '#2a1a14', iris: '#2a1a10', torso: 'boySch', sleeve: '#a8cdea', sleeveLen: 0.4, pants: 'slacks', pantsC: '#4a4650', shoe: '#1a1a1e', glasses: true, belly: 1.06 },
  tG: { h: 1.45, headR: 0.15, eyeK: 1.04, skin: '#d29a70', hair: 'bob', hairC: '#231a16', iris: '#3a2416', torso: 'girlSch', sleeve: '#a8cdea', sleeveLen: 0.4, pants: 'skirt', skirtC: '#5a2a3a', pantsC: '#5a2a3a', shoe: '#1a1a1e', thin: 0.9 },
  tG2: { h: 1.44, headR: 0.15, eyeK: 1.04, skin: '#b8784a', hair: 'bun', hairC: '#231a16', iris: '#3a2416', torso: 'girlSch', sleeve: '#a8cdea', sleeveLen: 0.4, pants: 'skirt', skirtC: '#5a2a3a', pantsC: '#5a2a3a', shoe: '#1a1a1e', thin: 0.9, earring: true },
  lia: { h: 1.55, headR: 0.15, eyeK: 1.04, skin: '#d2986c', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'liaT', sleeve: '#e8806e', sleeveLen: 0.9, pants: 'jeans', pantsC: '#3a4a6e', shoe: '#f2f2f2', earring: true, thin: 0.9 },
  liaKid: { h: 1.1, headR: 0.15, eyeK: 1.14, skin: '#d2986c', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'liaKid', sleeve: '#8ac0e8', sleeveLen: 0.35, pants: 'skirt', skirtC: '#8ac0e8', pantsC: '#8ac0e8', shoe: '#6a5a4a', slipper: true, thin: 0.95 },
  liaSch: { h: 1.3, headR: 0.15, eyeK: 1.1, skin: '#d2986c', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'school', sleeve: '#f8f8f4', sleeveLen: 0.4, pants: 'skirt', skirtC: '#1f3f7a', pantsC: '#1f3f7a', shoe: '#3a2a22', thin: 0.92 },
  liaGrad: { h: 1.55, headR: 0.15, eyeK: 1.04, skin: '#d2986c', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'toga', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#1a1a1e', thin: 0.9, grad: true },
  liaNurse: { h: 1.56, headR: 0.15, eyeK: 1.03, skin: '#d2986c', hair: 'bun', hairC: '#231a16', iris: '#3a2416', torso: 'nurse', sleeve: '#f8f8f6', sleeveLen: 0.4, pants: 'slacks', pantsC: '#f2f2f0', shoe: '#f2f2f2', earring: true, thin: 0.9, watch: true },
  berto: { h: 1.64, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.86, skin: '#a86c44', hair: 'capW', hairC: '#3a3438', iris: '#2a1a10', torso: 'berto', sleeve: '#5a86b0', sleeveLen: 0.45, pants: 'slacks', pantsC: '#4a4a40', shoe: '#3a2a1e', slipper: true, belly: 1.06, apron: true },
  bertoH: { h: 1.64, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.86, skin: '#a86c44', hair: 'neat', hairC: '#5a5458', iris: '#2a1a10', torso: 'bertoH', sleeve: '#7a9a6a', sleeveLen: 0.4, pants: 'shorts', pantsC: '#4a4a40', shoe: '#3a6ab0', slipper: true, belly: 1.06 },
  bertoY: { h: 1.65, headR: 0.15, headS: [0.98, 1.04, 1], eyeK: 0.9, skin: '#a86c44', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'bertoY', sleeve: '#2a8a8a', sleeveLen: 0.4, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#2a2a30', slipper: true },
  beaKid: { h: 1.12, headR: 0.15, eyeK: 1.12, browK: 1.15, skin: '#e0b090', hair: 'bob', hairC: '#4a2a1a', iris: '#3a2416', torso: 'beaKid', sleeve: '#f28ab8', sleeveLen: 0.35, pants: 'skirt', skirtC: '#f28ab8', pantsC: '#f28ab8', shoe: '#ff4aa0', thin: 0.95, earring: true },
  beaSch: { h: 1.33, headR: 0.15, eyeK: 1.06, browK: 1.2, skin: '#e0b090', hair: 'bob', hairC: '#4a2a1a', iris: '#3a2416', torso: 'schoolT', sleeve: '#f2a0c0', sleeveLen: 0.4, pants: 'skirt', skirtC: '#1f3f7a', pantsC: '#1f3f7a', shoe: '#f2f2f2', earring: true, thin: 0.9, watch: true },
  doc: { h: 1.68, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.86, skin: '#d8a67c', hair: 'neat', hairC: '#3a3438', iris: '#2a1a10', torso: 'docCoat', sleeve: '#f8f8f6', sleeveLen: 1, pants: 'slacks', pantsC: '#3a4a5a', shoe: '#222', glasses: true, watch: true },
  rico: { h: 1.68, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.94, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'ricoJ', sleeve: '#1f8a8a', sleeveLen: 1, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#2a2a30', watch: true },
  ricoHome: { h: 1.68, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.94, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'ricoT', sleeve: '#e8e4dc', sleeveLen: 0.4, pants: 'shorts', pantsC: '#3a4a5a', shoe: '#3a6ab0', slipper: true },
  lola: { h: 1.42, headR: 0.155, eyeK: 0.86, skin: '#b8784a', hair: 'bun', hairC: '#b8b4b8', iris: '#2a1a10', torso: 'lolaP', sleeve: '#e8dcf0', sleeveLen: 0.5, pants: 'skirt', skirtC: '#5a3a6a', pantsC: '#5a3a6a', shoe: '#6a4a2a', slipper: true, earring: true, belly: 1.05 },
  junjun: { h: 1.06, headR: 0.15, eyeK: 1.14, skin: '#b8784a', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'junjun', sleeve: '#c8584a', sleeveLen: 0.4, pants: 'shorts', pantsC: '#4a4a3a', shoe: '#2a6ab0', slipper: true, shortLeg: true, thin: 0.95 },
  junjunS: { h: 1.08, headR: 0.15, eyeK: 1.14, skin: '#b8784a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'kidSch', sleeve: '#f8f8f4', sleeveLen: 0.4, pants: 'shorts', pantsC: '#2a3a6a', shoe: '#1a1a1e', shortLeg: true, thin: 0.95 },
  bebang: { h: 1.52, headR: 0.155, eyeK: 0.88, browK: 1.3, skin: '#d29a70', hair: 'bob', hairC: '#6a2a1a', iris: '#2a1a10', torso: 'bebang', sleeve: '#d8287a', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a2a3a', pantsC: '#2a2a3a', shoe: '#f2c230', slipper: true, earring: true, belly: 1.14 },
  dado: { h: 1.66, headR: 0.155, eyeK: 0.84, skin: '#9a6038', hair: 'cap', hairC: '#1d1a1e', iris: '#2a1a10', torso: 'dado', sleeve: '#9a6038', sleeveLen: 0.12, pants: 'shorts', pantsC: '#3a3a44', shoe: '#2a2a2a', slipper: true, belly: 1.15 },
  nanayJ: { h: 1.52, headR: 0.15, eyeK: 0.92, skin: '#b8784a', hair: 'pony', hairC: '#231c20', iris: '#2a1a10', torso: 'nanayJ', sleeve: '#5a9ac8', sleeveLen: 0.45, pants: 'skirt', skirtC: '#3a4a5a', pantsC: '#3a4a5a', shoe: '#5a3a2a', slipper: true, thin: 0.92 },
  maestra: { h: 1.55, headR: 0.15, eyeK: 0.92, skin: '#d8a67c', hair: 'bun', hairC: '#231c20', iris: '#2a1a10', torso: 'maestra', sleeve: '#f2e6d8', sleeveLen: 0.5, pants: 'skirt', skirtC: '#2a3a5a', pantsC: '#2a3a5a', shoe: '#3a1e1e', earring: true, glasses: true },
  lolo: { h: 1.6, headR: 0.15, eyeK: 0.84, skin: '#a86c44', hair: 'neat', hairC: '#c8c4c8', iris: '#2a1a10', torso: 'lolo', sleeve: '#9ab08a', sleeveLen: 0.45, pants: 'slacks', pantsC: '#4a4a52', shoe: '#3a2a1e', glasses: true },
  kB: { h: 1.08, headR: 0.15, eyeK: 1.12, skin: '#c48a60', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'kidSch', sleeve: '#f8f8f4', sleeveLen: 0.4, pants: 'shorts', pantsC: '#2a3a6a', shoe: '#1a1a1e', shortLeg: true },
  kG: { h: 1.06, headR: 0.15, eyeK: 1.14, skin: '#d8a67c', hair: 'pony', hairC: '#231c20', iris: '#2a1a10', torso: 'kidSch', sleeve: '#f8f8f4', sleeveLen: 0.4, pants: 'skirt', skirtC: '#2a3a6a', pantsC: '#2a3a6a', shoe: '#1a1a1e', thin: 0.95 },
  rina: { h: 1.56, headR: 0.15, eyeK: 1.02, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'blazer', sleeve: '#2a3a6a', sleeveLen: 1, pants: 'skirt', skirtC: '#2a3a5a', pantsC: '#2a3a5a', shoe: '#1a1a1e', earring: true, thin: 0.9 },
  rinaHome: { h: 1.56, headR: 0.15, eyeK: 1.02, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'teeGray', sleeve: '#9a98a4', sleeveLen: 0.45, pants: 'jeans', pantsC: '#4a5a7a', shoe: '#e8e8e8', thin: 0.9 },
  rinaCol: { h: 1.54, headR: 0.15, eyeK: 1.04, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'college', sleeve: '#f6f6f2', sleeveLen: 0.45, pants: 'skirt', skirtC: '#3a4a8a', pantsC: '#3a4a8a', shoe: '#1a1a1e', thin: 0.9 },
  rinaGrad: { h: 1.54, headR: 0.15, eyeK: 1.04, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'toga', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#1a1a1e', thin: 0.9, grad: true },
  rinaW: { h: 1.56, headR: 0.15, eyeK: 1.02, skin: '#d8a67c', hair: 'bun', hairC: '#2a1a14', iris: '#3a2416', torso: 'gown', sleeve: '#fbf8f2', sleeveLen: 0.35, pants: 'skirt', skirtC: '#fbf8f2', pantsC: '#fbf8f2', shoe: '#f2e6d8', earring: true, thin: 0.9, gown: true },
  rinaBake: { h: 1.56, headR: 0.15, eyeK: 1.02, skin: '#d8a67c', hair: 'bun', hairC: '#2a1a14', iris: '#3a2416', torso: 'sundress', sleeve: '#f2d24a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#c84a2a', pantsC: '#c84a2a', shoe: '#c84a2a', earring: true, thin: 0.9, apron: true },
  rinaKid: { h: 1.12, headR: 0.15, eyeK: 1.12, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'rinaKid', sleeve: '#b8a8c8', sleeveLen: 0.4, pants: 'skirt', skirtC: '#8a7a9a', pantsC: '#8a7a9a', shoe: '#6a5a4a', slipper: true, thin: 0.95 },
  jomarKid: { h: 1.0, headR: 0.15, eyeK: 1.1, skin: '#c98a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'jomarKid', sleeve: '#e8402a', sleeveLen: 0.4, pants: 'shorts', pantsC: '#2a5ab0', shoe: '#f2f2f2', shortLeg: true, belly: 1.1 },
  jomar: { h: 1.72, headR: 0.15, headS: [0.96, 1.06, 1], eyeK: 0.86, browK: 1.2, skin: '#c98a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'jomar', sleeve: '#1a1a1e', sleeveLen: 0.4, pants: 'jeans', pantsC: '#2a2a34', shoe: '#e8e8e8', watch: true },
  cora: { h: 1.52, headR: 0.155, eyeK: 0.88, browK: 1.3, skin: '#c98a5e', hair: 'bun', hairC: '#2a1a1e', iris: '#2a1a10', torso: 'cora', sleeve: '#8a2a7a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#5a1a4a', pantsC: '#5a1a4a', shoe: '#2a1a1e', earring: true, belly: 1.12 },
  coraP: { h: 1.52, headR: 0.155, eyeK: 0.88, browK: 1.3, skin: '#c98a5e', hair: 'bun', hairC: '#2a1a1e', iris: '#2a1a10', torso: 'coraParty', sleeve: '#c8186a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#c8186a', pantsC: '#c8186a', shoe: '#e8c040', earring: true, belly: 1.12, gown: true },
  coraOld: { h: 1.5, headR: 0.155, eyeK: 0.88, browK: 1.3, skin: '#c98a5e', hair: 'bun', hairC: '#8a8288', iris: '#2a1a10', torso: 'coraOld', sleeve: '#7a6a7a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#4a4a52', pantsC: '#4a4a52', shoe: '#5a4a3a', slipper: true, belly: 1.05 },
  tonyo: { h: 1.66, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.84, skin: '#b8784a', hair: 'neat', hairC: '#4a4448', iris: '#2a1a10', torso: 'tonyo', sleeve: '#c8b890', sleeveLen: 0.45, pants: 'slacks', pantsC: '#4a4a52', shoe: '#3a2a1e', glasses: true },
  tonyoB: { h: 1.66, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.84, skin: '#b8784a', hair: 'neat', hairC: '#4a4448', iris: '#2a1a10', torso: 'barong', sleeve: '#f4efe2', sleeveLen: 1, pants: 'slacks', pantsC: '#23252e', shoe: '#222', glasses: true },
  paoloOld: { h: 1.76, headR: 0.15, headS: [0.96, 1.08, 1], eyeK: 0.9, browK: 1.1, skin: '#c48a60', hair: 'neat', hairC: '#1a1414', iris: '#3a2416', torso: 'paolo', sleeve: '#7ab89a', sleeveLen: 0.45, pants: 'slacks', pantsC: '#3a3a44', shoe: '#5a3a2a', watch: true },
  paoloB: { h: 1.76, headR: 0.15, headS: [0.96, 1.08, 1], eyeK: 0.9, browK: 1.1, skin: '#c48a60', hair: 'neat', hairC: '#1a1414', iris: '#3a2416', torso: 'barong', sleeve: '#f4efe2', sleeveLen: 1, pants: 'slacks', pantsC: '#23252e', shoe: '#222', watch: true },
  jessaKid: { h: 1.1, headR: 0.15, eyeK: 1.14, skin: '#d29a70', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'kidDress', sleeve: '#f2c84a', sleeveLen: 0.35, pants: 'skirt', skirtC: '#f2c84a', pantsC: '#f2c84a', shoe: '#e8584a', slipper: true, thin: 0.95 },
  jessa: { h: 1.55, headR: 0.15, eyeK: 1.04, skin: '#d29a70', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'school', sleeve: '#f8f8f4', sleeveLen: 0.4, pants: 'skirt', skirtC: '#1f3f7a', pantsC: '#1f3f7a', shoe: '#1a1a1e', thin: 0.9 },
  jessaGrad: { h: 1.55, headR: 0.15, eyeK: 1.04, skin: '#d29a70', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'togaJ', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#1a1a1e', thin: 0.9, grad: true },
  jessaEng: { h: 1.57, headR: 0.15, eyeK: 1.02, skin: '#d29a70', hair: 'bun', hairC: '#2a1a14', iris: '#3a2416', torso: 'engineer', sleeve: '#3a5a7a', sleeveLen: 1, pants: 'slacks', pantsC: '#2a3444', shoe: '#1a1a1e', earring: true, thin: 0.9, watch: true },
  lorna: { h: 1.5, headR: 0.155, eyeK: 0.92, skin: '#c48a5e', hair: 'bun', hairC: '#3a3034', iris: '#2a1a10', torso: 'janitor', sleeve: '#8fb0c8', sleeveLen: 0.45, pants: 'slacks', pantsC: '#3a4a5a', shoe: '#2a2a30', belly: 1.05 },
  lornaHome: { h: 1.5, headR: 0.155, eyeK: 0.92, skin: '#c48a5e', hair: 'bun', hairC: '#2a2226', iris: '#2a1a10', torso: 'duster', sleeve: '#d8566e', sleeveLen: 0.4, pants: 'skirt', skirtC: '#b84a5e', pantsC: '#b84a5e', shoe: '#5a3a2a', slipper: true, belly: 1.05 },
  lornaOld: { h: 1.49, headR: 0.155, eyeK: 0.92, skin: '#c48a5e', hair: 'bun', hairC: '#9a949a', iris: '#2a1a10', torso: 'cardigan', sleeve: '#c8a878', sleeveLen: 0.9, pants: 'skirt', skirtC: '#5a4a6a', pantsC: '#5a4a6a', shoe: '#5a3a2a', earring: true, belly: 1.05 },
  trina: { h: 1.58, headR: 0.15, eyeK: 0.96, browK: 1.2, skin: '#e0b090', hair: 'bob', hairC: '#5a3020', iris: '#3a2416', torso: 'schoolT', sleeve: '#f2a0c0', sleeveLen: 0.9, pants: 'skirt', skirtC: '#1f3f7a', pantsC: '#1f3f7a', shoe: '#f2f2f2', earring: true, thin: 0.88, watch: true },
  trinaGrad: { h: 1.58, headR: 0.15, eyeK: 0.96, browK: 1.2, skin: '#e0b090', hair: 'bob', hairC: '#5a3020', iris: '#3a2416', torso: 'togaS', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#f2f2f2', earring: true, thin: 0.88, grad: true },
  ben: { h: 1.66, headR: 0.155, eyeK: 0.86, skin: '#a86c44', hair: 'cap', hairC: '#1d1a1e', iris: '#2a1a10', torso: 'guard', sleeve: '#f4f4f0', sleeveLen: 0.45, pants: 'slacks', pantsC: '#1a1a22', shoe: '#111', belly: 1.15, watch: true },
  ramos: { h: 1.68, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.84, skin: '#b8784a', hair: 'neat', hairC: '#8a8488', iris: '#2a1a10', torso: 'barong', sleeve: '#f4efe2', sleeveLen: 1, pants: 'slacks', pantsC: '#23252e', shoe: '#222', glasses: true },
  sB: { h: 1.62, headR: 0.15, eyeK: 0.95, skin: '#c48a60', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'schoolB', sleeve: '#f8f8f4', sleeveLen: 0.4, pants: 'slacks', pantsC: '#1f3f7a', shoe: '#1a1a1e' },
  sG: { h: 1.54, headR: 0.15, eyeK: 1.0, skin: '#d8a67c', hair: 'bob', hairC: '#231c20', iris: '#2a1a10', torso: 'school', sleeve: '#f8f8f4', sleeveLen: 0.4, pants: 'skirt', skirtC: '#1f3f7a', pantsC: '#1f3f7a', shoe: '#1a1a1e', earring: true, thin: 0.9 },
  gM: { h: 1.64, headR: 0.15, eyeK: 0.92, skin: '#b8784a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'togaS', sleeve: '#17171d', sleeveLen: 1, pants: 'slacks', pantsC: '#17171d', shoe: '#111', grad: true },
  gF: { h: 1.54, headR: 0.15, eyeK: 1.0, skin: '#d8a67c', hair: 'pony', hairC: '#3a2a22', iris: '#2a1a10', torso: 'togaS', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#111', grad: true, thin: 0.9 },
  c1: { h: 1.66, headR: 0.15, eyeK: 0.85, skin: '#b8784a', hair: 'neat', hairC: '#1d1a1e', iris: '#2a1a10', torso: 'barong', sleeve: '#f4efe2', sleeveLen: 1, pants: 'slacks', pantsC: '#23252e', shoe: '#222' },
  c2: { h: 1.55, headR: 0.15, eyeK: 0.9, skin: '#d29a70', hair: 'bob', hairC: '#231c20', iris: '#2a1a10', torso: 'dressRed', sleeve: '#c0283a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#c0283a', pantsC: '#c0283a', shoe: '#222', earring: true },
  c3: { h: 1.62, headR: 0.15, eyeK: 0.85, skin: '#c98a5e', hair: 'messy', hairC: '#2a2226', iris: '#2a1a10', torso: 'polo', sleeve: '#7f9cb6', sleeveLen: 0.45, pants: 'slacks', pantsC: '#2f3a4e', shoe: '#222' },
  c4: { h: 1.5, headR: 0.155, eyeK: 0.9, skin: '#cf9a74', hair: 'bun', hairC: '#8a8288', iris: '#2a1a10', torso: 'dusterG', sleeve: '#4f8a6a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#3a5a4a', pantsC: '#3a5a4a', shoe: '#5a3a2a', belly: 1.1 },
  c5: { h: 1.7, headR: 0.15, eyeK: 0.85, skin: '#a86c44', hair: 'neat', hairC: '#1d1a1e', iris: '#2a1a10', torso: 'leoShirt', sleeve: '#2f6f8a', sleeveLen: 0.45, pants: 'slacks', pantsC: '#23252e', shoe: '#222', belly: 1.1 },
  c6: { h: 1.56, headR: 0.15, eyeK: 0.92, skin: '#d8a67c', hair: 'pony', hairC: '#3a2a22', iris: '#2a1a10', torso: 'joyceTop', sleeve: '#3aa898', sleeveLen: 0.45, pants: 'skirt', skirtC: '#2a3a5a', pantsC: '#2a3a5a', shoe: '#222', earring: true },
};
// ---- "Ang Bahay ni Ate" cast (new outfits) ----
Object.assign(DEFS, {
  lizaY: { h: 1.54, headR: 0.15, eyeK: 1.06, skin: '#c8906a', hair: 'pony', hairC: '#1e1614', iris: '#3a2416', torso: 'lizaY', sleeve: '#3a8a9a', sleeveLen: 0.45, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#f2f2f2', earring: true, thin: 0.9 },
  lizaC: { h: 1.55, headR: 0.15, eyeK: 1.0, skin: '#c8906a', hair: 'bun', hairC: '#1e1614', iris: '#3a2416', torso: 'lizaC', sleeve: '#9a86c8', sleeveLen: 0.4, pants: 'slacks', pantsC: '#8a76b8', shoe: '#f2f2f2', watch: true, thin: 0.88 },
  lizaB: { h: 1.55, headR: 0.15, eyeK: 1.0, skin: '#c8906a', hair: 'pony', hairC: '#1e1614', iris: '#3a2416', torso: 'lizaB', sleeve: '#e8b030', sleeveLen: 0.4, pants: 'skirt', skirtC: '#f2e8d4', pantsC: '#f2e8d4', shoe: '#8a5a2a', earring: true, watch: true, thin: 0.88 },
  lizaT: { h: 1.55, headR: 0.15, eyeK: 1.0, skin: '#c8906a', hair: 'bun', hairC: '#1e1614', iris: '#3a2416', torso: 'lizaT', sleeve: '#7aa084', sleeveLen: 0.95, pants: 'slacks', pantsC: '#3a3a48', shoe: '#5a2a2a', earring: true, glasses: true, thin: 0.88 },
  deliaY: { h: 1.53, headR: 0.155, eyeK: 0.9, browK: 1.25, skin: '#b88058', hair: 'bun', hairC: '#1e1618', iris: '#2a1a10', torso: 'deliaY', sleeve: '#e8843a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#c8642a', pantsC: '#c8642a', shoe: '#6a3a2a', slipper: true, earring: true, belly: 1.06 },
  delia: { h: 1.53, headR: 0.155, eyeK: 0.88, browK: 1.3, skin: '#b88058', hair: 'bun', hairC: '#2a1a14', iris: '#2a1a10', torso: 'delia', sleeve: '#2a4ab0', sleeveLen: 0.5, pants: 'skirt', skirtC: '#1a2a70', pantsC: '#1a2a70', shoe: '#e8c040', earring: true, watch: true, belly: 1.1 },
  deliaK: { h: 1.52, headR: 0.155, eyeK: 0.9, browK: 1.2, skin: '#b88058', hair: 'bun', hairC: '#4a4044', iris: '#2a1a10', torso: 'deliaK', sleeve: '#8a9098', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a5a4a', pantsC: '#4a5a4a', shoe: '#6a4a2a', slipper: true, apron: 'apronK', apronTie: false, earring: true, belly: 1.08 },
  kevinT: { h: 1.3, headR: 0.15, eyeK: 1.1, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'kevinT', sleeve: '#e8c020', sleeveLen: 0.12, pants: 'shorts', pantsC: '#1a3a8a', shoe: '#e83a3a', thin: 0.94 },
  kevinB: { h: 1.7, headR: 0.15, headS: [0.96, 1.06, 1], eyeK: 0.9, browK: 1.15, skin: '#c48a5e', hair: 'capR', hairC: '#1a1414', iris: '#2a1a10', torso: 'kevinB', sleeve: '#17171c', sleeveLen: 0.4, pants: 'jeans', pantsC: '#5a6a8a', shoe: '#f2f2f2', watch: true, thin: 0.95 },
  kevinR: { h: 1.7, headR: 0.15, headS: [0.96, 1.06, 1], eyeK: 0.9, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'kevinR', sleeve: '#f07a1a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a2a34', shoe: '#2a2a2a', thin: 0.95 },
  pacing: { h: 1.4, headR: 0.155, headS: [0.98, 1.02, 1], eyeK: 0.86, skin: '#a87450', hair: 'bun', hairC: '#e4e0dc', iris: '#2a1a10', torso: 'pacing', sleeve: '#c8b0e0', sleeveLen: 0.55, pants: 'skirt', skirtC: '#3a6a5a', pantsC: '#3a6a5a', shoe: '#4a3a2a', slipper: true, earring: true, belly: 1.05, thin: 0.95 },
  kapA: { h: 1.64, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.86, skin: '#9a6440', hair: 'neat', hairC: '#9a9690', iris: '#2a1a10', torso: 'kapA', sleeve: '#f4f6f8', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a2e3a', shoe: '#1a1a1e', watch: true, belly: 1.14 },
  patient: { h: 1.6, headR: 0.15, eyeK: 0.8, skin: '#c8a07a', hair: 'neat', hairC: '#d8d4d0', iris: '#2a1a10', torso: 'patient', sleeve: '#f2f2ee', sleeveLen: 0.9, pants: 'slacks', pantsC: '#e8e8e2', shoe: '#c8a07a', thin: 0.9 },
  kumA: { h: 1.5, headR: 0.155, eyeK: 0.92, skin: '#d29a70', hair: 'bob', hairC: '#3a1a14', iris: '#2a1a10', torso: 'kumA', sleeve: '#e85a8a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a2a4a', pantsC: '#5a2a4a', shoe: '#e8c040', earring: true, belly: 1.08 },
  kumB: { h: 1.48, headR: 0.155, eyeK: 0.92, skin: '#b8784a', hair: 'pony', hairC: '#2a1a14', iris: '#2a1a10', torso: 'kumB', sleeve: '#3aa08a', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a3a4a', pantsC: '#2a3a4a', shoe: '#2a2a2a', glasses: true, belly: 1.05 },
  kumC: { h: 1.64, headR: 0.155, eyeK: 0.88, skin: '#a86c44', hair: 'neat', hairC: '#2a2428', iris: '#2a1a10', torso: 'kumC', sleeve: '#d8d0b0', sleeveLen: 0.4, pants: 'slacks', pantsC: '#4a4a40', shoe: '#3a2a1e', belly: 1.12 },
  stuA: { h: 1.5, headR: 0.15, eyeK: 1.04, skin: '#d29a70', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'stuA', sleeve: '#3ab0b0', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a8a8a', shoe: '#f2f2f2', thin: 0.9 },
  stuB: { h: 1.62, headR: 0.15, eyeK: 1.0, skin: '#b8784a', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'stuA', sleeve: '#3ab0b0', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a8a8a', shoe: '#1a1a1e', thin: 0.94 },
});


// ---- "Ang mga Bisitang Hindi Umalis" Ep1 outfits (all new) ----
Object.assign(TEX, {
  joyS: () => plainTex('#26407e', (g, w, h) => { g.strokeStyle = '#f4f6fa'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 70); g.lineTo(w * 0.6, 0); g.stroke(); g.fillStyle = '#1e3368'; g.beginPath(); g.moveTo(w * 0.41, 0); g.lineTo(w * 0.5, 62); g.lineTo(w * 0.59, 0); g.fill();
    g.strokeStyle = '#f4f6fa'; g.lineWidth = 3; g.strokeRect(w * 0.57, h * 0.42, 52, 46); g.fillStyle = '#e8c040'; g.fillRect(w * 0.58, h * 0.38, 4, 26); g.fillStyle = '#3a8ad0'; g.fillRect(w * 0.6, h * 0.38, 4, 22); badge(g, w * 0.36, h * 0.36, 'JOY RN', '#fbfbf6', '#26407e'); g.fillStyle = '#1e3368'; g.fillRect(0, h - 22, w, 8); }),
  joyH: () => plainTex('#ee7a62', (g, w, h) => { g.fillStyle = 'rgba(255,245,235,0.8)'; for (let i = 0; i < 46; i++) { const x = (i * 97) % w, y = 50 + (i * 43) % (h - 60); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 5 * Math.cos(k * 1.26), y + 5 * Math.sin(k * 1.26), 3.4, 0, 7); g.fill(); } }
    g.fillStyle = '#fbf2ea'; g.beginPath(); g.ellipse(w * 0.5, 0, 66, 34, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#d8604a'; g.lineWidth = 3; for (let x = w * 0.5 - 70; x < w * 0.5 + 70; x += 14) { g.beginPath(); g.arc(x, 34 - Math.abs(x - w * 0.5) * 0.4, 7, 0, Math.PI); g.stroke(); }
    g.fillStyle = '#c85a44'; g.fillRect(0, h - 34, w, 12); g.fillStyle = '#f2d08a'; g.fillRect(w * 0.47, h - 37, w * 0.06, 18); }),
  dennis: () => plainTex('#f4f2ec', (g, w, h) => { for (let y = 40; y < h; y += 26) { g.fillStyle = '#1f3f72'; g.fillRect(0, y, w, 11); g.fillStyle = '#c83a3a'; g.fillRect(0, y + 14, w, 3); }
    g.fillStyle = '#1f3f72'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, 40); g.lineTo(w * 0.44, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, 40); g.lineTo(w * 0.56, 0); g.fill();
    g.fillStyle = '#f4f2ec'; g.fillRect(w * 0.485, 0, w * 0.03, 70); g.fillStyle = '#e8e4da'; for (const y of [22, 48]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#1f3f72'; g.fillRect(w * 0.6, h * 0.32, 18, 14); }),
  berta: () => plainTex('#c8287a', (g, w, h) => { for (let i = 0; i < 40; i++) { const x = (i * 83) % w, y = (i * 57) % h; g.fillStyle = i % 2 ? '#f6c84a' : '#fbe8f2'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + 9 * Math.cos(k * 1.05), y + 9 * Math.sin(k * 1.05), 6, 3.5, k * 1.05, 0, 7); g.fill(); } g.fillStyle = '#8a1a54'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#7a1448'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#f6c84a'; g.fillRect(0, h - 30, w, 8); }),
  caloy: () => plainTex('#9a6a44', (g, w, h) => { g.strokeStyle = 'rgba(60,36,20,0.55)'; g.lineWidth = 4; for (let x = 0; x < w; x += 28) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(240,220,180,0.45)'; g.lineWidth = 2; for (let x = 14; x < w; x += 28) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, 42); g.lineTo(w * 0.44, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, 42); g.lineTo(w * 0.56, 0); g.fill(); g.fillStyle = '#e8dcc8'; for (const y of [24, 52]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#6a4428'; g.fillRect(w * 0.58, h * 0.34, 46, 40); g.fillStyle = '#e8c040'; g.fillRect(w * 0.6, h * 0.3, 4, 20); }),
  cheska: () => plainTex('#b89ae8', (g, w, h) => { g.fillStyle = '#9a7ad0'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 30, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#fbf6ff'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 22, 20); g.lineTo(w * 0.5 + s * 26, 92); g.stroke(); g.fillStyle = '#fbf6ff'; g.beginPath(); g.arc(w * 0.5 + s * 26, 96, 5, 0, 7); g.fill(); }
    g.fillStyle = '#ff5aa8'; g.font = 'bold 46px Arial Black'; g.textAlign = 'center'; g.fillText('CHESK', w * 0.5, h * 0.6); g.fillStyle = '#fbf6ff'; for (const [x, y] of [[w * 0.36, h * 0.38], [w * 0.64, h * 0.4]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 12, a = k * Math.PI / 5; g.lineTo(x + r * Math.sin(a), y - r * Math.cos(a)); } g.fill(); }
    g.fillStyle = '#9a7ad0'; g.fillRect(0, h - 40, w, 14); g.fillStyle = '#d8a27a'; g.fillRect(0, h - 26, w, 26); }),
  migo: () => plainTex('#4ab05a', (g, w, h) => { g.fillStyle = '#2f8a40'; g.beginPath(); g.arc(w * 0.5, -8, 40, 0, Math.PI); g.fill(); g.fillStyle = '#4ab05a'; g.beginPath(); g.arc(w * 0.5, -12, 32, 0, Math.PI); g.fill();
    const x = w * 0.5, y = h * 0.56; g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(x, y, 40, 28, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 34, y - 26, 16, 14, 0, 0, 7); g.fill(); g.fillRect(x - 26, y + 18, 10, 20); g.fillRect(x + 12, y + 18, 10, 20);
    g.beginPath(); g.moveTo(x - 36, y); g.lineTo(x - 64, y + 16); g.lineTo(x - 34, y + 12); g.fill(); g.fillStyle = '#e8642a'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 24 + k * 16, y - 26); g.lineTo(x - 16 + k * 16, y - 40); g.lineTo(x - 8 + k * 16, y - 26); g.fill(); } g.fillStyle = '#1d1420'; g.beginPath(); g.arc(x + 38, y - 30, 3, 0, 7); g.fill();
    g.fillStyle = '#2f8a40'; g.fillRect(0, h - 22, w, 8); }),
  agent: () => plainTex('#f2e8d0', (g, w, h) => { g.strokeStyle = 'rgba(150,120,70,0.35)'; g.lineWidth = 2; for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(w * 0.5 + s * (30 + k * 10), 40); g.quadraticCurveTo(w * 0.5 + s * (40 + k * 12), h * 0.5, w * 0.5 + s * (30 + k * 10), h - 30); g.stroke(); }
    g.fillStyle = '#e4d6b4'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#d8c8a0'; for (const y of [50, 90, 130, 170]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.strokeStyle = '#2a5ab0'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.47, h * 0.5); g.moveTo(w * 0.58, 0); g.lineTo(w * 0.53, h * 0.5); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.44, h * 0.5, w * 0.12, 64); g.strokeStyle = '#2a5ab0'; g.lineWidth = 3; g.strokeRect(w * 0.44, h * 0.5, w * 0.12, 64); g.fillStyle = '#2a5ab0'; g.fillRect(w * 0.445, h * 0.5 + 4, w * 0.11, 14); g.fillStyle = '#c8a07a'; g.fillRect(w * 0.47, h * 0.5 + 24, 18, 22); }),
});

// ---- "Ang mga Bisitang Hindi Umalis" Ep1 cast ----
Object.assign(DEFS, {
  joyS: { h: 1.56, headR: 0.15, eyeK: 1.02, skin: '#c99068', hair: 'pony', hairC: '#1c1412', iris: '#3a2416', torso: 'joyS', sleeve: '#26407e', sleeveLen: 0.4, pants: 'plain', pantsC: '#26407e', shoe: '#f2f2f4', watch: true, earring: true, thin: 0.88 },
  joyH: { h: 1.56, headR: 0.15, eyeK: 1.02, skin: '#c99068', hair: 'bun', hairC: '#1c1412', iris: '#3a2416', torso: 'joyH', sleeve: '#ee7a62', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2f4a6e', shoe: '#f2e8d8', slipper: true, earring: true, thin: 0.88 },
  dennis: { h: 1.7, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.9, browK: 1.15, skin: '#b8804e', hair: 'neat', hairC: '#16121a', iris: '#2a1a10', torso: 'dennis', sleeve: '#f4f2ec', sleeveLen: 0.35, pants: 'plain', pantsC: '#b8a27a', shoe: '#6a4428', watch: true, thin: 0.96 },
  berta: { h: 1.52, headR: 0.156, headS: [1.0, 1.02, 1], eyeK: 0.86, browK: 1.35, skin: '#c08a60', hair: 'bun', hairC: '#3a2a26', iris: '#2a1a10', torso: 'berta', sleeve: '#c8287a', sleeveLen: 0.5, pants: 'skirt', skirtC: '#a01e62', pantsC: '#a01e62', shoe: '#f2c84a', slipper: true, earring: true, pearls: true, headband: '#f6c84a', belly: 1.16 },
  caloy: { h: 1.62, headR: 0.152, headS: [0.98, 1.04, 1], eyeK: 0.84, skin: '#a8724a', hair: 'neat', hairC: '#e4e0da', iris: '#2a1a10', torso: 'caloy', sleeve: '#9a6a44', sleeveLen: 0.35, pants: 'plain', pantsC: '#4a4a52', shoe: '#3a2a1e', slipper: true, glasses: true, watch: true, thin: 0.92 },
  cheska: { h: 1.57, headR: 0.15, eyeK: 1.08, skin: '#d8a27a', hair: 'pony', hairC: '#6a3a24', iris: '#4a2a18', torso: 'cheska', sleeve: '#b89ae8', sleeveLen: 0.95, pants: 'skirt', skirtC: '#fbf8f4', pantsC: '#fbf8f4', shoe: '#ff7ab8', earring: true, thin: 0.84 },
  migo: { h: 1.18, headR: 0.152, eyeK: 1.14, skin: '#c99068', hair: 'messy', hairC: '#1a1414', iris: '#3a2416', torso: 'migo', sleeve: '#4ab05a', sleeveLen: 0.15, pants: 'shorts', pantsC: '#2a5ab0', shoe: '#f2c230', thin: 0.94 },
  migoP: { h: 1.18, headR: 0.152, eyeK: 1.14, skin: '#c99068', hair: 'messy', hairC: '#1a1414', iris: '#3a2416', torso: 'migo', sleeve: '#4ab05a', sleeveLen: 0.15, pants: 'shorts', pantsC: '#2a5ab0', shoe: '#f2c230', thin: 0.94, partyHat: true },
  agent: { h: 1.68, headR: 0.15, headS: [0.98, 1.04, 1], eyeK: 0.84, browK: 1.2, skin: '#b07a50', hair: 'neat', hairC: '#1a1618', iris: '#1a1010', torso: 'agent', sleeve: '#f2e8d0', sleeveLen: 0.35, pants: 'slacks', pantsC: '#23252e', shoe: '#1a1a1e', watch: true, glasses: true, belly: 1.06 },
});


// ---- "Ang mga Bisitang Hindi Umalis" Ep2 outfits (all new) ----
const moon = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; };
Object.assign(TEX, {
  joyN: () => plainTex('#2a8a8a', (g, w, h) => { for (let i = 0; i < 26; i++) { const x = (i * 89) % w, y = 30 + (i * 53) % (h - 40); if (i % 2) moon(g, x, y, 9, '#f6e8a8'); else { g.fillStyle = '#fbf6e0'; g.fillRect(x, y, 4, 4); g.fillRect(x - 3, y + 1.5, 10, 1.5); } }
    g.fillStyle = '#f6e8a8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 46); g.lineTo(w * 0.6, 0); g.lineTo(w * 0.56, 0); g.lineTo(w * 0.5, 36); g.lineTo(w * 0.44, 0); g.fill(); g.fillStyle = '#f6e8a8'; for (const y of [60, 100, 140]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#1f6a6a'; g.fillRect(0, h - 20, w, 8); }),
  joyT: () => plainTex('#fbfaf4', (g, w, h) => { g.fillStyle = '#e0a830'; g.fillRect(0, 0, w * 0.4, h); g.fillRect(w * 0.6, 0, w * 0.4, h); g.fillStyle = '#c8901e'; g.fillRect(w * 0.4 - 6, 0, 6, h); g.fillRect(w * 0.6, 0, 6, h);
    g.fillStyle = 'rgba(150,100,20,0.35)'; for (let y = 6; y < h; y += 10) { g.fillRect(0, y, w * 0.4 - 6, 2); g.fillRect(w * 0.6 + 6, y, w * 0.4, 2); } g.fillStyle = '#7a5a1a'; for (const y of [40, 90, 140, 190]) { g.beginPath(); g.arc(w * 0.4 - 14, y, 5, 0, 7); g.fill(); }
    g.fillStyle = '#e04a5a'; g.beginPath(); g.arc(w * 0.5, h * 0.42, 15, 0, 7); g.fill(); g.fillStyle = '#fbfaf4'; g.beginPath(); g.arc(w * 0.5, h * 0.42, 6, 0, 7); g.fill(); g.fillStyle = '#c8901e'; g.fillRect(0, h - 24, w, 10); }),
  joyK: () => plainTex('#b89ad8', (g, w, h) => { g.fillStyle = '#a080c8'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 26, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#fbf6ff'; g.lineWidth = 3; for (let y = 50; y < h; y += 40) { g.beginPath(); for (let x = 0; x <= w; x += 20) g.lineTo(x, y + 6 * Math.sin(x * 0.08)); g.stroke(); } g.fillStyle = '#8a6ab0'; g.fillRect(0, h - 22, w, 8); }),
  apronK: () => plainTex('#f6f2e8', (g, w, h) => { g.fillStyle = '#e8584a'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) if (((x + y) / 32) % 2 === 0) g.fillRect(x, y, 16, 16); g.fillStyle = '#f6f2e8'; g.fillRect(w * 0.3, h * 0.45, w * 0.4, h * 0.3); g.strokeStyle = '#e8584a'; g.lineWidth = 4; g.strokeRect(w * 0.3, h * 0.45, w * 0.4, h * 0.3); }),
  berta2: () => plainTex('#1f8a5a', (g, w, h) => { g.strokeStyle = '#f2c84a'; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const x = (i * 113) % w, y = (i * 67) % h; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.moveTo(x, y); g.lineTo(x + 12 * Math.cos(a), y + 12 * Math.sin(a)); } g.stroke(); g.fillStyle = '#f2c84a'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#f2c84a'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 64); g.lineTo(w * 0.62, 0); g.fill(); g.fillStyle = '#1f8a5a'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 52); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#f2c84a'; g.fillRect(0, h - 34, w, 10); g.fillStyle = '#0f6a44'; g.fillRect(0, h - 24, w, 6); }),
  dennis2: () => plainTex('#7a7f88', (g, w, h) => { g.fillStyle = '#6a6f78'; g.beginPath(); g.ellipse(w * 0.5, 0, 70, 40, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#e8e8ea'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 20, 26); g.lineTo(w * 0.5 + s * 22, 96); g.stroke(); }
    g.fillStyle = '#6a6f78'; g.fillRect(w * 0.34, h * 0.62, w * 0.32, 56); g.strokeStyle = '#5a5f68'; g.lineWidth = 3; g.strokeRect(w * 0.34, h * 0.62, w * 0.32, 56); g.fillStyle = '#e8e8ea'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('BATANGAS', w * 0.5, h * 0.48); g.fillStyle = '#5a5f68'; g.fillRect(0, h - 24, w, 12); }),
  cheska2: () => plainTex('#f2c230', (g, w, h) => { g.fillStyle = '#fbfaf4'; for (const s of [-1, 1]) g.fillRect(w * 0.5 + s * 150 - 6, 0, 12, h); g.fillStyle = '#e8a81e'; g.fillRect(w * 0.497, 0, 6, h); g.fillStyle = '#d8d8dc'; g.fillRect(w * 0.495, 0, 4, 40);
    g.fillStyle = '#ff5aa8'; g.font = 'bold 40px Arial Black'; g.textAlign = 'center'; g.fillText('CHESK', w * 0.36, h * 0.42); g.fillStyle = '#fbfaf4'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 12, a = k * Math.PI / 5; g.lineTo(w * 0.66 + r * Math.sin(a), h * 0.36 - r * Math.cos(a)); } g.fill(); g.fillStyle = '#e8a81e'; g.fillRect(0, h - 28, w, 14); }),
  caloy2: () => plainTex('#fbf6e6', (g, w, h) => { g.fillStyle = '#6a7a3a'; g.fillRect(0, 0, w * 0.38, h); g.fillRect(w * 0.62, 0, w * 0.38, h); g.fillStyle = 'rgba(40,50,20,0.35)'; for (let y = 4; y < h; y += 8) { g.fillRect(0, y, w * 0.38, 2); g.fillRect(w * 0.62, y, w * 0.38, 2); }
    g.fillStyle = '#5a6a2e'; g.fillRect(w * 0.38 - 8, 0, 8, h); g.fillRect(w * 0.62, 0, 8, h); g.fillStyle = '#d8c8a0'; for (const y of [50, 100, 150, 200]) { g.beginPath(); g.arc(w * 0.38 - 16, y, 5, 0, 7); g.fill(); } g.fillStyle = '#4a5a24'; g.fillRect(w * 0.12, h * 0.6, 50, 40); g.fillRect(w * 0.76, h * 0.6, 50, 40);
    g.fillStyle = '#c8b890'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.58, 0); g.fill(); }),
  migo2: () => plainTex('#e8463a', (g, w, h) => { for (let y = 30; y < h; y += 34) { g.fillStyle = '#fbfaf4'; g.fillRect(0, y, w, 12); } g.fillStyle = '#c8302a'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 24, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#f2c230'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 12 : 28, a = k * Math.PI / 5; g.lineTo(w * 0.5 + r * Math.sin(a), h * 0.52 - r * Math.cos(a)); } g.fill(); g.fillStyle = '#c8302a'; g.fillRect(0, h - 22, w, 8); }),
  agent2: () => plainTex('#1f2a4a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 110); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#c82a2a'; g.beginPath(); g.moveTo(w * 0.48, 10); g.lineTo(w * 0.52, 10); g.lineTo(w * 0.535, 100); g.lineTo(w * 0.5, 118); g.lineTo(w * 0.465, 100); g.fill();
    g.fillStyle = '#16203a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 26, 0); g.lineTo(w * 0.5 + s * 6, 120); g.lineTo(w * 0.5 + s * 44, 70); g.fill(); } g.fillStyle = '#d8d8dc'; for (const y of [140, 180]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.64, h * 0.34, 30, 8); }),
  nena: () => plainTex('#f2e0e8', (g, w, h) => { for (let i = 0; i < 40; i++) { const x = (i * 71) % w, y = (i * 47) % h; g.fillStyle = ['#8a5ac8', '#e8584a', '#3a8a6a'][i % 3]; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + 5 * Math.cos(k * 1.57), y + 5 * Math.sin(k * 1.57), 3.5, 0, 7); g.fill(); } } g.fillStyle = '#d8c0cc'; g.fillRect(0, h - 22, w, 8); }),
  apronN: () => plainTex('#3a8ad0', (g, w, h) => { g.fillStyle = '#fbfaf4'; for (let x = 8; x < w; x += 24) g.fillRect(x, 0, 6, h); g.fillStyle = '#2a6ab0'; g.fillRect(w * 0.32, h * 0.45, w * 0.36, h * 0.28); }),
  clerk: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#e8e8ec'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, 40); g.lineTo(w * 0.44, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, 40); g.lineTo(w * 0.56, 0); g.fill(); g.fillStyle = '#d0d0d6'; for (const y of [24, 60, 96]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.strokeStyle = '#1f4a7a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.43, 0); g.lineTo(w * 0.47, h * 0.45); g.moveTo(w * 0.57, 0); g.lineTo(w * 0.53, h * 0.45); g.stroke(); badge(g, w * 0.44, h * 0.45, 'LGU', '#fbfbf8', '#1f4a7a'); g.fillStyle = '#1f4a7a'; g.fillRect(0, h - 22, w, 8); }),
});
Object.assign(DEFS, {
  joyN: { ...DEFS.joyH, torso: 'joyN', sleeve: '#2a8a8a', sleeveLen: 0.95, pants: 'plain', pantsC: '#2a8a8a', shoe: '#f6e8a8', hair: 'bun' },
  joyT: { ...DEFS.joyH, torso: 'joyT', sleeve: '#e0a830', sleeveLen: 0.95, pants: 'skirt', skirtC: '#3a5a8a', pantsC: '#3a5a8a', shoe: '#f2f0ea', slipper: false, hair: 'pony', watch: true },
  joyK: { ...DEFS.joyH, torso: 'joyK', sleeve: '#b89ad8', sleeveLen: 0.3, pants: 'plain', pantsC: '#3a3a4a', shoe: '#f2e8d8', apron: 'apronK', apronTie: '#e8584a', hair: 'bun' },
  berta2: { ...DEFS.berta, torso: 'berta2', sleeve: '#1f8a5a', sleeveLen: 0.6, skirtC: '#1f8a5a', pantsC: '#1f8a5a', pearls: false, headband: '#f2c84a', shoe: '#f2c84a' },
  dennis2: { ...DEFS.dennis, torso: 'dennis2', sleeve: '#7a7f88', sleeveLen: 0.95, pantsC: '#26262c', shoe: '#fbfbf8' },
  cheska2: { ...DEFS.cheska, torso: 'cheska2', sleeve: '#f2c230', sleeveLen: 0.95, pants: 'plain', pantsC: '#f2c230', shoe: '#fbfbf8', hair: 'cap', hairC: '#6a3a24' },
  caloy2: { ...DEFS.caloy, torso: 'caloy2', sleeve: '#6a7a3a', sleeveLen: 0.95, pantsC: '#6a4a2e', shoe: '#2a1e16' },
  migo2: { ...DEFS.migo, torso: 'migo2', sleeve: '#e8463a', pantsC: '#f08a2a', shoe: '#3a8ad0' },
  agent2: { ...DEFS.agent, torso: 'agent2', sleeve: '#1f2a4a', sleeveLen: 0.95, pantsC: '#1f2a4a', glasses: false },
  nena: { h: 1.48, headR: 0.152, headS: [1.0, 1.0, 1], eyeK: 0.84, browK: 1.1, skin: '#b8865c', hair: 'bun', hairC: '#d8d4cc', iris: '#2a1a10', torso: 'nena', sleeve: '#f2e0e8', sleeveLen: 0.35, pants: 'skirt', skirtC: '#5a3a6a', pantsC: '#5a3a6a', shoe: '#c8a07a', slipper: true, glasses: true, earring: true, apron: 'apronN', apronTie: '#2a6ab0', belly: 1.08 },
  clerk: { h: 1.66, headR: 0.15, headS: [0.98, 1.04, 1], eyeK: 0.96, skin: '#c8946a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'clerk', sleeve: '#fbfbf8', sleeveLen: 0.35, pants: 'slacks', pantsC: '#2a2c34', shoe: '#1a1a1e', watch: true, thin: 0.94 },
});


// ---- "Ang mga Bisitang Hindi Umalis" Ep3 outfits (turnover Saturday, all new) ----
const lace = (g, x0, x1, y, r, c) => { g.fillStyle = c; for (let x = x0; x <= x1; x += r * 1.6) { g.beginPath(); g.arc(x, y, r, 0, Math.PI); g.fill(); } };
Object.assign(TEX, {
  joy3: () => plainTex('#fbfaf6', (g, w, h) => { g.fillStyle = '#f2efe6'; g.beginPath(); g.moveTo(w * 0.36, 0); g.quadraticCurveTo(w * 0.5, 70, w * 0.64, 0); g.fill(); lace(g, w * 0.36, w * 0.64, 6, 9, '#efe6d4'); g.strokeStyle = '#d8ccb4'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.36, 0); g.quadraticCurveTo(w * 0.5, 70, w * 0.64, 0); g.stroke();
    g.strokeStyle = '#d8b040'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.44, 0); g.quadraticCurveTo(w * 0.5, 62, w * 0.56, 0); g.stroke(); g.fillStyle = '#e0b440'; g.fillRect(w * 0.5 - 2, 56, 4, 20); g.fillRect(w * 0.5 - 7, 61, 14, 4);
    g.fillStyle = '#e8e0d0'; for (const y of [96, 130, 164, 198]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.strokeStyle = 'rgba(200,190,170,0.5)'; g.lineWidth = 1.5; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(w * 0.5 + s * (40 + k * 12), 80); g.lineTo(w * 0.5 + s * (44 + k * 12), h); g.stroke(); }
    g.fillStyle = '#1f2f5a'; g.fillRect(0, h - 20, w, 20); }),
  berta3: () => plainTex('#e0287a', (g, w, h) => { g.strokeStyle = 'rgba(255,200,230,0.45)'; g.lineWidth = 2; for (let x = -h; x < w; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); }
    g.fillStyle = '#b81a62'; g.beginPath(); g.moveTo(w * 0.38, 0); g.quadraticCurveTo(w * 0.5, 64, w * 0.62, 0); g.fill(); g.fillStyle = '#fbf6ee'; for (let k = 0; k < 11; k++) { const a = Math.PI * (0.12 + 0.76 * k / 10); g.beginPath(); g.arc(w * 0.5 - 62 * Math.cos(a), 6 + 50 * Math.sin(a), 6, 0, 7); g.fill(); }
    g.fillStyle = '#f2c84a'; g.fillRect(0, h - 34, w, 10); g.fillStyle = '#b81a62'; g.fillRect(0, h - 24, w, 24); g.fillStyle = '#f2c84a'; g.beginPath(); g.ellipse(w * 0.5, h - 29, 16, 10, 0, 0, 7); g.fill(); }),
  dennis3: () => plainTex('#9cc4e8', (g, w, h) => { g.strokeStyle = 'rgba(70,110,150,0.35)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = (i * 97) % w, y = 60 + (i * 41) % (h - 90); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + 10, x + 30, y + 2); g.stroke(); }
    g.fillStyle = '#86b0d8'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, 36); g.lineTo(w * 0.45, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, 36); g.lineTo(w * 0.55, 0); g.fill(); g.fillStyle = '#7aa4cc'; g.fillRect(w * 0.48, 0, w * 0.04, 76); g.fillStyle = '#f4f8fb'; for (const y of [20, 46, 70]) { g.beginPath(); g.arc(w * 0.5, y, 3.5, 0, 7); g.fill(); }
    g.fillStyle = '#6a4428'; g.fillRect(0, h - 22, w, 14); g.fillStyle = '#d8b850'; g.fillRect(w * 0.47, h - 24, 26, 18); g.fillStyle = '#6a4428'; g.fillRect(w * 0.48 + 6, h - 20, 14, 10); }),
  cheska3: () => plainTex('#c8a8f0', (g, w, h) => { g.fillStyle = '#b08ee0'; g.beginPath(); g.ellipse(w * 0.5, 0, 62, 34, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#fbfbff'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 22, 22); g.lineTo(w * 0.5 + s * 18, 84); g.stroke(); }
    g.fillStyle = '#ff3a8a'; g.beginPath(); g.roundRect(w * 0.31, h * 0.38, w * 0.38, 54, 12); g.fill(); g.fillStyle = '#fbfbff'; g.font = 'bold 30px Arial Black'; g.textAlign = 'center'; g.fillText('CHESK LIVE', w * 0.5, h * 0.38 + 38);
    g.fillStyle = '#ff3a8a'; g.beginPath(); g.arc(w * 0.335, h * 0.38 - 14, 7, 0, 7); g.fill(); g.fillStyle = '#b08ee0'; g.fillRect(0, h - 34, w, 12); g.fillStyle = '#d8a27a'; g.fillRect(0, h - 22, w, 22); }),
  migo3: () => plainTex('#3aa86a', (g, w, h) => { g.fillStyle = '#2a8a52'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 24, 0, 0, Math.PI); g.fill();
    const x = w * 0.5, y = h * 0.58; g.fillStyle = '#f2e8a0'; g.beginPath(); g.ellipse(x, y, 36, 24, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 18, y - 14); g.quadraticCurveTo(x + 30, y - 60, x + 46, y - 64); g.lineTo(x + 52, y - 50); g.quadraticCurveTo(x + 40, y - 46, x + 32, y - 8); g.fill(); g.beginPath(); g.ellipse(x + 50, y - 60, 14, 9, -0.3, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x - 30, y); g.quadraticCurveTo(x - 60, y + 4, x - 70, y + 22); g.lineTo(x - 32, y + 12); g.fill(); g.fillRect(x - 22, y + 16, 9, 18); g.fillRect(x + 12, y + 16, 9, 18); g.fillStyle = '#1d1420'; g.beginPath(); g.arc(x + 54, y - 62, 2.5, 0, 7); g.fill(); g.fillStyle = '#e8583a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x - 14 + k * 14, y - 4, 4, 0, 7); g.fill(); } g.fillStyle = '#2a8a52'; g.fillRect(0, h - 22, w, 8); }),
  agent3: () => plainTex('#7a1e2a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 110); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#e0b030'; g.beginPath(); g.moveTo(w * 0.48, 10); g.lineTo(w * 0.52, 10); g.lineTo(w * 0.535, 100); g.lineTo(w * 0.5, 118); g.lineTo(w * 0.465, 100); g.fill();
    g.fillStyle = '#5a141e'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.46, 120); g.lineTo(w * 0.42, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.54, 120); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#e0b030'; for (const y of [150, 190]) { g.beginPath(); g.arc(w * 0.5, y, 5, 0, 7); g.fill(); } g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.3, h * 0.36, 26, 8); }),
  marco: () => plainTex('#e8dcc0', (g, w, h) => { g.strokeStyle = 'rgba(150,130,90,0.25)'; g.lineWidth = 1.5; for (let x = 0; x < w; x += 9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, h); g.stroke(); }
    g.fillStyle = '#d8c8a4'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, 44); g.lineTo(w * 0.45, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, 44); g.lineTo(w * 0.55, 0); g.fill(); g.fillStyle = '#c4b08a'; for (const y of [56, 96, 136, 176]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.strokeStyle = '#c4b08a'; g.lineWidth = 2; g.strokeRect(w * 0.6, h * 0.32, 40, 38); g.fillStyle = '#2a2a30'; g.fillRect(w * 0.6 + 6, h * 0.3, 4, 18); }),
  reyes: () => plainTex('#3a3c44', (g, w, h) => { g.strokeStyle = 'rgba(200,200,210,0.18)'; g.lineWidth = 1.5; for (let x = 0; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 110); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#2a4a8a'; g.beginPath(); g.moveTo(w * 0.48, 10); g.lineTo(w * 0.52, 10); g.lineTo(w * 0.535, 100); g.lineTo(w * 0.5, 118); g.lineTo(w * 0.465, 100); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 20; y < 100; y += 14) g.fillRect(w * 0.475, y, w * 0.05, 4);
    g.fillStyle = '#2a2c32'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.46, 120); g.lineTo(w * 0.42, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.54, 120); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#1a1a1e'; for (const y of [150, 190]) { g.beginPath(); g.arc(w * 0.5, y, 5, 0, 7); g.fill(); } g.fillStyle = '#c8302a'; g.fillRect(w * 0.3, h * 0.36, 22, 10); }),
  kap: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#e8e8ec'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, 40); g.lineTo(w * 0.44, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, 40); g.lineTo(w * 0.56, 0); g.fill(); g.fillStyle = '#d0d0d6'; for (const y of [24, 60, 96]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    const x = w * 0.64, y = h * 0.4; g.fillStyle = '#1f4fa0'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.fillStyle = '#1f4fa0'; g.fillRect(w * 0.06, h * 0.34, 64, 8); g.fillStyle = '#c8302a'; g.fillRect(w * 0.06, h * 0.34 + 10, 64, 8); }),
});
Object.assign(DEFS, {
  joy3: { ...DEFS.joyH, torso: 'joy3', sleeve: '#fbfaf6', sleeveLen: 0.45, pants: 'slacks', pantsC: '#1f2f5a', shoe: '#7a2a2a', slipper: false, hair: 'pony', hairC: '#1c1412', watch: true },
  berta3: { ...DEFS.berta, torso: 'berta3', sleeve: '#e0287a', sleeveLen: 0.4, skirtC: '#b81a62', pantsC: '#b81a62', pearls: true, headband: '#1a1a1e', shoe: '#c8302a', slipper: false },
  dennis3: { ...DEFS.dennis, torso: 'dennis3', sleeve: '#9cc4e8', sleeveLen: 0.35, pants: 'slacks', pantsC: '#c8b48a', shoe: '#6a4428', watch: true },
  cheska3: { ...DEFS.cheska, torso: 'cheska3', sleeve: '#c8a8f0', sleeveLen: 0.95, pants: 'plain', pantsC: '#fbfbf8', shoe: '#ff7ab8', hair: 'pony', hairC: '#6a3a24' },
  caloy3: { ...DEFS.caloy, torso: 'barong', sleeve: '#f4efe2', sleeveLen: 0.4, pants: 'slacks', pantsC: '#6a6a72', shoe: '#2a1e16', slipper: false },
  migo3: { ...DEFS.migo, torso: 'migo3', sleeve: '#3aa86a', pants: 'shorts', pantsC: '#4a6a9a', shoe: '#e8583a' },
  agent3: { ...DEFS.agent, torso: 'agent3', sleeve: '#7a1e2a', sleeveLen: 0.95, pants: 'slacks', pantsC: '#5a141e', glasses: false, hairC: '#0e0c10' },
  marco: { h: 1.72, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.92, browK: 1.05, skin: '#d8a880', hair: 'neat', hairC: '#2a1e18', iris: '#3a2416', torso: 'marco', sleeve: '#e8dcc0', sleeveLen: 0.55, pants: 'jeans', pantsC: '#24324e', shoe: '#3a2418', watch: true, thin: 0.95 },
  reyes: { h: 1.66, headR: 0.152, headS: [0.98, 1.04, 1], eyeK: 0.86, browK: 1.15, skin: '#b8845a', hair: 'neat', hairC: '#b8b4b0', iris: '#2a1a10', torso: 'reyes', sleeve: '#3a3c44', sleeveLen: 0.95, pants: 'slacks', pantsC: '#2a2c32', shoe: '#1a1a1e', glasses: true, belly: 1.05 },
  kap: { h: 1.68, headR: 0.155, headS: [1.0, 1.02, 1], eyeK: 0.88, browK: 1.25, skin: '#a8703e', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'kap', sleeve: '#fbfbf8', sleeveLen: 0.35, pants: 'slacks', pantsC: '#1a1a20', shoe: '#1a1a1e', watch: true, belly: 1.1 },
});

// ---- "Ang mga Bisitang Hindi Umalis" Ep4 outfits (finale, all new) ----
Object.assign(HAIR, {
  hardhat: (head, r, mat) => { const hm = toon('#f2c230'), dk = toon('#d8a018'); mesh(new THREE.SphereGeometry(r * 1.12, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, head, [0, r * 0.22, 0]);
    mesh(new THREE.CylinderGeometry(r * 1.32, r * 1.32, r * 0.06, 32), hm, head, [0, r * 0.24, r * 0.06]); mesh(new THREE.TorusGeometry(r * 1.0, r * 0.06, 6, 24, Math.PI), dk, head, [0, r * 0.3, 0], [1, 1.03, 1.1], [0, Math.PI / 2, 0]);
    mesh(new THREE.SphereGeometry(r * 1.0, 24, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.2), mat, head, [0, 0, -r * 0.05]); },
  scarf: (head, r, mat) => { const sc = toon('#e8508a'), dt = toon('#fbe0ec'); mesh(new THREE.SphereGeometry(r * 1.09, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), sc, head, [0, r * 0.06, -r * 0.04], null, [-0.35, 0, 0]);
    for (let k = 0; k < 9; k++) { const a = k * 0.7; mesh(new THREE.SphereGeometry(r * 0.07, 8, 6), dt, head, [Math.sin(a) * r * 0.95, r * (0.55 + 0.25 * Math.cos(k * 1.3)), Math.cos(a) * r * 0.55 - r * 0.1]); }
    mesh(new THREE.SphereGeometry(r * 0.26, 14, 10), sc, head, [0, r * 0.1, -r * 1.02]); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(r * 0.16, r * 0.5, 8), sc, head, [s * r * 0.16, -r * 0.2, -r * 1.05], null, [0.3, 0, s * 0.4]);
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.3, 16, 10), mat, head, [s * r * 0.84, r * 0.1, -r * 0.05], [0.55, 1.1, 1]); },
});
const dots = (g, w, h, c, r, step) => { g.fillStyle = c; for (let y = 10; y < h; y += step) for (let x = ((y / step) % 2) * step / 2; x < w; x += step) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
const collar = (g, w, c, d = 40) => { g.fillStyle = c; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.47, d); g.lineTo(w * 0.5, 4); g.lineTo(w * 0.53, d); g.lineTo(w * 0.64, 0); g.fill(); };
Object.assign(TEX, {
  joy4: () => plainTex('#e8b02a', (g, w, h) => { dots(g, w, h, '#fffaf0', 5, 34); collar(g, w, '#fffaf0', 46); g.fillStyle = '#c8901a'; g.fillRect(w * 0.49, 40, w * 0.02, h - 70); g.fillStyle = '#fffaf0'; for (const y of [70, 110, 150, 190]) { g.beginPath(); g.arc(w * 0.5, y, 5, 0, 7); g.fill(); }
    g.fillStyle = '#e0b440'; g.fillRect(w * 0.5 - 2, 44, 4, 16); g.fillStyle = '#3a5a8a'; g.fillRect(0, h - 22, w, 22); g.fillStyle = '#c8a050'; g.fillRect(w * 0.46, h - 22, 22, 22); }),
  berta4: () => plainTex('#1c1a20', (g, w, h) => { for (let i = 0; i < 26; i++) { const x = (i * 83) % w, y = 40 + (i * 57) % (h - 60); g.fillStyle = '#e0b440'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + 8 * Math.cos(k * 1.26), y + 8 * Math.sin(k * 1.26), 6, 3, k * 1.26, 0, 7); g.fill(); } g.fillStyle = '#c8302a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    g.strokeStyle = '#e0b440'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.36, 0); g.quadraticCurveTo(w * 0.5, 60, w * 0.64, 0); g.stroke(); g.fillStyle = '#e0b440'; g.fillRect(0, h - 30, w, 6); g.fillStyle = '#1c1a20'; g.fillRect(0, h - 24, w, 24); }),
  bertaD: () => plainTex('#9ab4cc', (g, w, h) => { for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.fillStyle = 'rgba(255,255,255,0.75)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + 4 * Math.cos(k * 1.57), y + 4 * Math.sin(k * 1.57), 2.6, 0, 7); g.fill(); } g.fillStyle = '#e8c86a'; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
    g.fillStyle = '#86a0b8'; g.beginPath(); g.ellipse(w * 0.5, 0, 58, 30, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#fbfbf8'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.ellipse(w * 0.5, 0, 58, 30, 0, 0, Math.PI); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#86a0b8'; g.fillRect(w * 0.62, h * 0.55, 44, 40); g.strokeStyle = '#fbfbf8'; g.lineWidth = 2; g.strokeRect(w * 0.62 + 3, h * 0.55 + 3, 38, 34); }),
  dennis4: () => plainTex('#2a5a3a', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; for (let y = 0; y < h; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    collar(g, w, '#1f4a2e', 40); g.fillStyle = '#1f4a2e'; g.fillRect(w * 0.48, 0, w * 0.04, 80); g.fillStyle = '#f2efe2'; for (const y of [24, 52]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.strokeStyle = '#1f4a2e'; g.lineWidth = 3; g.strokeRect(w * 0.6, h * 0.3, 42, 40); g.fillStyle = '#e8c040'; g.fillRect(w * 0.6 + 6, h * 0.3 + 6, 10, 10); g.fillStyle = '#3a2a1a'; g.fillRect(0, h - 22, w, 14); g.fillStyle = '#c8c8cc'; g.fillRect(w * 0.47, h - 24, 24, 18); }),
  dennisW: () => plainTex('#8a8c90', (g, w, h) => { g.fillStyle = '#f2782a'; g.fillRect(0, 0, w * 0.4, h); g.fillRect(w * 0.6, 0, w * 0.4, h); g.fillStyle = '#e8eef2'; for (const y of [h * 0.45, h * 0.7]) { g.fillRect(0, y, w * 0.4, 14); g.fillRect(w * 0.6, y, w * 0.4, 14); }
    g.fillStyle = '#d8661e'; g.fillRect(w * 0.4 - 8, 0, 8, h); g.fillRect(w * 0.6, 0, 8, h); g.fillStyle = '#6a6c70'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#3a3c40'; g.fillRect(0, h - 22, w, 14); }),
  cheska4: () => plainTex('#fbfaf6', (g, w, h) => { g.fillStyle = '#ff6aa8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.55); g.lineTo(w * 0.6, 0); g.fill();
    g.fillStyle = '#ecebe4'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.47, h * 0.5); g.lineTo(w * 0.42, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.64, 0); g.lineTo(w * 0.53, h * 0.5); g.lineTo(w * 0.58, 0); g.fill();
    g.fillStyle = '#e0b440'; for (const y of [h * 0.6, h * 0.75]) { g.beginPath(); g.arc(w * 0.5, y, 6, 0, 7); g.fill(); } g.strokeStyle = '#d8d6ce'; g.lineWidth = 3; g.strokeRect(w * 0.64, h * 0.7, 46, 8); g.fillStyle = '#f6c0d8'; g.fillRect(w * 0.66, h * 0.3, 18, 22); }),
  cheskaK: () => plainTex('#f6f0e6', (g, w, h) => { for (let y = 0; y < h; y += 22) { g.fillStyle = 'rgba(232,80,138,0.22)'; g.fillRect(0, y, w, 10); } }),
  apronC: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f28ab8'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbe0ec'; for (let y = 8; y < h; y += 26) for (let x = (y % 52 ? 13 : 0); x < w; x += 26) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#fbfaf6'; g.beginPath(); g.arc(w * 0.5, h * 0.5, 54, 0, 7); g.fill(); g.fillStyle = '#c8a060'; g.beginPath(); g.arc(w * 0.5, h * 0.5, 44, 0, 7); g.fill(); g.fillStyle = '#fbfaf2'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(w * 0.5 + 22 * Math.cos(k * 1.26), h * 0.5 + 22 * Math.sin(k * 1.26), 11, 0, 7); g.fill(); } g.fillStyle = '#7a3a8a'; g.beginPath(); g.arc(w * 0.5, h * 0.5, 11, 0, 7); g.fill(); }),
  caloy4: () => plainTex('#6a5030', (g, w, h) => { g.strokeStyle = 'rgba(232,200,140,0.5)'; g.lineWidth = 3; for (let x = 0; x < w; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(40,24,12,0.55)'; g.lineWidth = 6; for (let x = 11; x < w; x += 44) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } collar(g, w, '#4a3820', 40); g.fillStyle = '#e8dcc0'; for (const y of [20, 50, 80]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } }),
  apronW: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a6a44'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,40,20,0.35)'; g.lineWidth = 2; for (let y = 0; y < h; y += 7) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#6a4e30'; g.fillRect(30, 120, 196, 70); g.strokeStyle = '#4a321c'; g.lineWidth = 3; g.strokeRect(30, 120, 196, 70); g.beginPath(); g.moveTo(128, 120); g.lineTo(128, 190); g.stroke();
    g.fillStyle = '#f2c230'; g.fillRect(52, 92, 10, 44); g.fillStyle = '#e04a3a'; g.fillRect(70, 96, 10, 40); g.fillStyle = '#c8c8cc'; g.fillRect(160, 98, 34, 26); }),
  migo4: () => plainTex('#d8302a', (g, w, h) => { g.fillStyle = '#b8241e'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f6d040'; g.font = 'bold 150px Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('8', w * 0.5, h * 0.55);
    g.fillStyle = '#fbfaf2'; for (let k = 0; k < 10; k++) { const a = k * 0.63; g.beginPath(); g.arc(w * 0.5 + 92 * Math.cos(a), h * 0.55 + 70 * Math.sin(a), 5, 0, 7); g.fill(); } g.fillStyle = '#b8241e'; g.fillRect(0, h - 22, w, 8); }),
  kap4: () => plainTex('#1f4a9a', (g, w, h) => { g.fillStyle = '#183a7a'; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillStyle = '#c8ccd4'; g.fillRect(w * 0.495, 0, w * 0.01, h);
    g.fillStyle = '#183a7a'; g.beginPath(); g.moveTo(w * 0.34, 0); g.lineTo(w * 0.47, 40); g.lineTo(w * 0.47, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.66, 0); g.lineTo(w * 0.53, 40); g.lineTo(w * 0.53, 0); g.fill();
    const x = w * 0.68, y = h * 0.36; g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = '#fbfaf2'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
    g.fillStyle = '#fbfaf2'; g.fillRect(w * 0.12, h * 0.34, 60, 10); g.fillStyle = '#c8302a'; g.fillRect(w * 0.12, h * 0.34 + 12, 60, 6); g.fillStyle = '#183a7a'; g.fillRect(0, h - 26, w, 26); }),
  reyes4: () => plainTex('#1f2a48', (g, w, h) => { g.strokeStyle = 'rgba(200,210,240,0.15)'; g.lineWidth = 1.5; for (let x = 0; x < w; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 110); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#c8302a'; g.beginPath(); g.moveTo(w * 0.48, 10); g.lineTo(w * 0.52, 10); g.lineTo(w * 0.535, 100); g.lineTo(w * 0.5, 118); g.lineTo(w * 0.465, 100); g.fill();
    g.fillStyle = '#161e36'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.46, 120); g.lineTo(w * 0.42, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.54, 120); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#c8ccd4'; for (const y of [150, 190]) { g.beginPath(); g.arc(w * 0.5, y, 5, 0, 7); g.fill(); } g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.3, h * 0.36, 24, 9); }),
  lazaro: () => plainTex('#f2782a', (g, w, h) => { collar(g, w, '#d8661e', 40); g.fillStyle = '#d8661e'; g.fillRect(w * 0.48, 0, w * 0.04, 80); g.fillStyle = '#fbfaf2'; for (const y of [24, 52]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.strokeStyle = '#d8661e'; g.lineWidth = 3; g.strokeRect(w * 0.6, h * 0.3, 42, 40); g.fillStyle = '#2a6ab0'; g.fillRect(w * 0.6 + 8, h * 0.28, 5, 24); g.fillStyle = '#c8302a'; g.fillRect(w * 0.6 + 18, h * 0.28, 5, 22); g.fillStyle = '#4a3a2a'; g.fillRect(0, h - 22, w, 14); }),
});
Object.assign(DEFS, {
  joy4: { ...DEFS.joyH, torso: 'joy4', sleeve: '#e8b02a', sleeveLen: 0.35, pants: 'skirt', skirtC: '#3a5a8a', pantsC: '#3a5a8a', shoe: '#f2e8d8', slipper: false, hair: 'bun', hairC: '#1c1412', watch: true, earring: true },
  berta4: { ...DEFS.berta, torso: 'berta4', sleeve: '#1c1a20', sleeveLen: 0.5, skirtC: '#1c1a20', pantsC: '#1c1a20', pearls: false, headband: '#e0b440', shoe: '#1c1a20', slipper: false, earring: true, watch: true },
  bertaD: { ...DEFS.berta, torso: 'bertaD', sleeve: '#9ab4cc', sleeveLen: 0.3, skirtC: '#9ab4cc', pantsC: '#9ab4cc', pearls: false, headband: false, earring: false, hair: 'bob', hairC: '#4a3c38', shoe: '#6a8aa8', slipper: true },
  dennis4: { ...DEFS.dennis, torso: 'dennis4', sleeve: '#2a5a3a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2f4a6e', shoe: '#3a2a1a', watch: true },
  dennisW: { ...DEFS.dennis, torso: 'dennisW', sleeve: '#8a8c90', sleeveLen: 0.3, pants: 'jeans', pantsC: '#4a5a6e', shoe: '#5a4a32', hair: 'hardhat', watch: false },
  cheska4: { ...DEFS.cheska, torso: 'cheska4', sleeve: '#fbfaf6', sleeveLen: 0.95, pants: 'plain', pantsC: '#fbfaf6', shoe: '#e0b440', hair: 'pony', hairC: '#6a3a24' },
  cheskaK: { ...DEFS.cheska, torso: 'cheskaK', sleeve: '#f6f0e6', sleeveLen: 0.45, pants: 'plain', pantsC: '#5a4a6a', shoe: '#e8508a', slipper: true, hair: 'scarf', hairC: '#6a3a24', apron: 'apronC', apronTie: '#e8508a', earring: false },
  caloy4: { ...DEFS.caloy, torso: 'caloy4', sleeve: '#6a5030', sleeveLen: 0.35, pants: 'slacks', pantsC: '#3a3a40', shoe: '#2a1e16', slipper: false },
  caloyW: { ...DEFS.caloy, torso: 'caloy4', sleeve: '#6a5030', sleeveLen: 0.35, pants: 'plain', pantsC: '#4a4a52', shoe: '#3a2a1e', slipper: true, apron: 'apronW', apronTie: '#4a321c' },
  migo4: { ...DEFS.migo, torso: 'migo4', sleeve: '#d8302a', sleeveLen: 0.15, pants: 'shorts', pantsC: '#2a3a6a', shoe: '#fbfaf2', partyHat: true },
  kap4: { ...DEFS.kap, torso: 'kap4', sleeve: '#1f4a9a', sleeveLen: 0.95 },
  reyes4: { ...DEFS.reyes, torso: 'reyes4', sleeve: '#1f2a48', sleeveLen: 0.95, pantsC: '#1f2a48' },
  lazaro: { h: 1.66, headR: 0.155, headS: [1.0, 1.0, 1], eyeK: 0.9, browK: 1.2, skin: '#a8703e', hair: 'hardhat', hairC: '#1a1414', iris: '#2a1a10', torso: 'lazaro', sleeve: '#f2782a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#5a3a1e', watch: true, belly: 1.08 },
});


// ===== "Alas-Nuwebe" outfits =====
const flowers = (g, w, h, c, step = 30) => { for (let y = 12; y < h; y += step) for (let x = ((y / step) % 2) * step / 2; x < w; x += step) { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 4 * Math.cos(k * 1.26), y + 4 * Math.sin(k * 1.26), 2.6, 0, 7); g.fill(); } g.fillStyle = '#f2c84a'; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); } };
const plaid = (g, w, h, a, b) => { g.globalAlpha = 0.5; g.fillStyle = a; for (let x = 0; x < w; x += 36) g.fillRect(x, 0, 12, h); for (let y = 0; y < h; y += 36) g.fillRect(0, y, w, 12); g.globalAlpha = 0.6; g.fillStyle = b; for (let x = 18; x < w; x += 36) g.fillRect(x, 0, 3, h); for (let y = 18; y < h; y += 36) g.fillRect(0, y, w, 3); g.globalAlpha = 1; };
const rosette = (g, x, y) => { g.fillStyle = '#c8202a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 14, y + 44); g.lineTo(x + s * 2, y + 36); g.fill(); } g.fillStyle = '#e8303a'; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(x + 13 * Math.cos(k * 0.63), y + 13 * Math.sin(k * 0.63), 7, 0, 7); g.fill(); } g.fillStyle = '#f2c84a'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); };
const btns = (g, x, ys, c, r = 4) => { g.fillStyle = c; for (const y of ys) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
Object.assign(TEX, {
  // Lorna: white blouse with tiny flowers under an open lavender cardigan, pearl buttons
  lornaN: () => plainTex('#a890c8', (g, w, h) => { g.fillStyle = '#9580b8'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2);
    g.fillStyle = '#fbf8f2'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.6, 0); g.lineTo(w * 0.57, h); g.lineTo(w * 0.43, h); g.fill(); g.save(); g.beginPath(); g.rect(w * 0.4, 0, w * 0.2, h); g.clip(); flowers(g, w, h, '#e8889a', 26); g.restore();
    g.fillStyle = '#fbf8f2'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 26); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#8a74aa'; g.fillRect(w * 0.385, 0, 8, h); g.fillRect(w * 0.6, 0, 8, h);
    btns(g, w * 0.377, [60, 110, 160, 210], '#f6f0e6', 5); g.fillStyle = '#8a74aa'; g.fillRect(w * 0.25, h * 0.6, 44, 4); g.fillRect(w * 0.68, h * 0.6, 44, 4); }),
  // young Lorna in Hong Kong: light-blue caregiver uniform, white collar, name pin
  lornaHK: () => plainTex('#9cc8e8', (g, w, h) => { collar(g, w, '#fbfbf8', 46); g.fillStyle = '#7aaed4'; g.fillRect(w * 0.494, 40, 6, h - 40); btns(g, w * 0.5, [70, 110, 150, 190], '#fbfbf8', 4);
    g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.56, 66, 70, 26); g.strokeStyle = '#2a6aa0'; g.lineWidth = 2; g.strokeRect(w * 0.56, 66, 70, 26); g.fillStyle = '#1f3a6a'; g.font = 'bold 16px Arial'; g.textAlign = 'center'; g.fillText('LORNA', w * 0.56 + 35, 85);
    g.fillStyle = '#7aaed4'; g.fillRect(w * 0.36, h * 0.62, 50, 40); g.fillStyle = '#fbfbf8'; g.fillRect(0, h - 26, w, 6); }),
  // Paolo the teacher: rust-orange polo, placket, chest pocket with a pen, TEACHER lanyard
  paoloT: () => plainTex('#c8582a', (g, w, h) => { collar(g, w, '#a8441e', 44); g.fillStyle = '#a8441e'; g.fillRect(w * 0.485, 0, w * 0.03, 90); btns(g, w * 0.5, [30, 60], '#f2e6d8', 4);
    g.strokeStyle = '#a8441e'; g.lineWidth = 3; g.strokeRect(w * 0.58, 70, 44, 46); g.fillStyle = '#1f3a8a'; g.fillRect(w * 0.58 + 10, 56, 6, 30); g.fillStyle = '#e8e8e8'; g.fillRect(w * 0.58 + 10, 54, 6, 6);
    g.strokeStyle = '#1f5aa0'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.43, 0); g.lineTo(w * 0.47, 120); g.moveTo(w * 0.57, 0); g.lineTo(w * 0.53, 120); g.stroke();
    g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.44, 118, w * 0.12, 64); g.strokeStyle = '#1f5aa0'; g.lineWidth = 3; g.strokeRect(w * 0.44, 118, w * 0.12, 64); g.fillStyle = '#1f5aa0'; g.fillRect(w * 0.44, 118, w * 0.12, 16);
    g.fillStyle = '#1d1420'; g.font = 'bold 13px Arial'; g.textAlign = 'center'; g.fillText('TEACHER', w * 0.5, 165); g.fillStyle = '#c8a888'; g.fillRect(w * 0.47, 138, w * 0.06, 16); }),
  // Paolo at 24 (homecoming): plain grey tee with a navy stripe
  paoloG: () => plainTex('#8a8e98', (g, w, h) => { g.fillStyle = '#2a3a6a'; g.fillRect(0, h * 0.42, w, 18); g.fillStyle = '#7a7e88'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  // kid Paolo: white school polo, name tag, a little pocket
  paoloK: () => plainTex('#f8f8f4', (g, w, h) => { collar(g, w, '#e4e4de', 40); g.fillStyle = '#e4e4de'; g.fillRect(w * 0.49, 0, w * 0.02, 80); btns(g, w * 0.5, [28, 56], '#c8c8c0', 4); g.strokeStyle = '#d4d4cc'; g.lineWidth = 3; g.strokeRect(w * 0.58, 70, 40, 40); g.fillStyle = '#1f3f7a'; g.fillRect(w * 0.6, 60, 20, 8); }),
  // Tatay Ben: faded green sando under an open plaid short-sleeve shirt
  benN: () => plainTex('#5a7a9a', (g, w, h) => { plaid(g, w, h, '#2a3a5a', '#e8d8a0'); g.fillStyle = '#6a9a6a'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.58, 0); g.lineTo(w * 0.56, h); g.lineTo(w * 0.44, h); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 40; i++) g.fillRect(w * 0.44 + Math.random() * w * 0.12, Math.random() * h, 4, 4); g.fillStyle = '#4a6a8a'; g.fillRect(w * 0.415, 0, 7, h); g.fillRect(w * 0.575, 0, 7, h); btns(g, w * 0.405, [60, 110, 160], '#e8e2d2', 4); }),
  // young Tatay: bright red plaid shirt (tricycle days); with the Mother's Day ribbon on the chest
  benY: () => plainTex('#c8483a', (g, w, h) => { plaid(g, w, h, '#7a1e1e', '#f2e6c8'); collar(g, w, '#9a2a24', 40); g.fillStyle = '#9a2a24'; g.fillRect(w * 0.49, 0, w * 0.02, h); btns(g, w * 0.5, [50, 95, 140, 185], '#f2e6c8', 4); }),
  benR: () => plainTex('#c8483a', (g, w, h) => { plaid(g, w, h, '#7a1e1e', '#f2e6c8'); collar(g, w, '#9a2a24', 40); g.fillStyle = '#9a2a24'; g.fillRect(w * 0.49, 0, w * 0.02, h); btns(g, w * 0.5, [50, 95, 140, 185], '#f2e6c8', 4); rosette(g, w * 0.6, 70); }),
  // young Grace (13): yellow dress with white collar and a bow
  graceK: () => plainTex('#f2c84a', (g, w, h) => { g.fillStyle = '#fbfbf2'; g.beginPath(); g.ellipse(w * 0.5, 0, 60, 34, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8508a'; g.beginPath(); g.moveTo(w * 0.5, 34); g.lineTo(w * 0.47, 20); g.lineTo(w * 0.47, 48); g.fill(); g.beginPath(); g.moveTo(w * 0.5, 34); g.lineTo(w * 0.53, 20); g.lineTo(w * 0.53, 48); g.fill();
    dots(g, w, h, '#fbe89a', 4, 30); g.fillStyle = '#e0a830'; g.fillRect(0, h * 0.78, w, 10); }),
  // Grace in Manila: teal blazer over a white top, gold buttons
  graceN: () => plainTex('#1f8a8a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.58, 0); g.lineTo(w * 0.5, 130); g.fill(); g.fillStyle = '#156e6e'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 130); g.lineTo(w * 0.44, 130); g.lineTo(w * 0.37, 20); g.fill();
    g.beginPath(); g.moveTo(w * 0.6, 0); g.lineTo(w * 0.5, 130); g.lineTo(w * 0.56, 130); g.lineTo(w * 0.63, 20); g.fill(); btns(g, w * 0.5, [150, 185], '#e8c04a', 5); g.fillStyle = '#156e6e'; g.fillRect(w * 0.3, h * 0.66, 50, 4); g.fillRect(w * 0.62, h * 0.66, 50, 4); }),
  // Lia: pink pajamas with yellow stars
  liaN: () => plainTex('#f2a0c0', (g, w, h) => { for (let y = 20; y < h; y += 46) for (let x = ((y / 46) % 2) * 23; x < w; x += 46) { g.fillStyle = '#fbe27a'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 9, a = k * 0.628 - 1.57; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.fill(); }
    g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); btns(g, w * 0.5, [60, 100, 140], '#fbfbf8', 5); }),
  // Doktora: white coat over a lilac top, stethoscope
  doktora: () => plainTex('#f8f8f6', (g, w, h) => { g.fillStyle = '#b8a0d8'; g.beginPath(); g.moveTo(w * 0.44, 0); g.lineTo(w * 0.56, 0); g.lineTo(w * 0.5, 110); g.fill(); g.fillStyle = '#e4e4e0'; g.fillRect(w * 0.42, 0, 5, h); g.fillRect(w * 0.58, 0, 5, h);
    g.strokeStyle = '#2a2a30'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.42, 0); g.quadraticCurveTo(w * 0.44, 110, w * 0.5, 120); g.quadraticCurveTo(w * 0.56, 110, w * 0.58, 0); g.stroke(); g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(w * 0.5, 126, 9, 0, 7); g.fill();
    g.strokeStyle = '#d4d4d0'; g.lineWidth = 3; g.strokeRect(w * 0.62, 70, 44, 40); g.fillStyle = '#2a5aa0'; g.fillRect(w * 0.62 + 8, 60, 5, 24); g.fillStyle = '#c8302a'; g.fillRect(w * 0.62 + 18, 62, 5, 22); }),
  // the Hong Kong employer (Madam): deep red top with a mandarin collar and frog buttons
  amah: () => plainTex('#8a1e2a', (g, w, h) => { g.fillStyle = '#e8c04a'; g.fillRect(w * 0.42, 0, w * 0.16, 10); for (const y of [40, 80, 120]) { g.fillRect(w * 0.47, y, w * 0.06, 5); g.beginPath(); g.arc(w * 0.47, y + 2, 5, 0, 7); g.fill(); } g.fillStyle = 'rgba(232,192,74,0.25)'; dots(g, w, h, 'rgba(232,192,74,0.25)', 6, 40); }),
});
Object.assign(DEFS, {
  lornaN: { h: 1.48, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#c08458', hair: 'bun', hairC: '#a8a4a8', iris: '#2a1a10', torso: 'lornaN', sleeve: '#a890c8', sleeveLen: 0.9, pants: 'skirt', skirtC: '#5a4a6a', pantsC: '#5a4a6a', shoe: '#8a6a5a', slipper: true, glasses: true, pearls: true, earring: true, belly: 1.06 },
  lornaR: { h: 1.49, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#c08458', hair: 'bun', hairC: '#6a6266', iris: '#2a1a10', torso: 'lornaN', sleeve: '#a890c8', sleeveLen: 0.9, pants: 'skirt', skirtC: '#5a4a6a', pantsC: '#5a4a6a', shoe: '#8a6a5a', earring: true, belly: 1.04 },
  lornaHK: { h: 1.5, headR: 0.15, headS: [0.98, 1.02, 1], eyeK: 0.94, skin: '#c08458', hair: 'bun', hairC: '#2a2226', iris: '#2a1a10', torso: 'lornaHK', sleeve: '#9cc8e8', sleeveLen: 0.35, pants: 'plain', pantsC: '#2a3a5a', shoe: '#fbfbf8', thin: 0.95 },
  paoloT: { h: 1.7, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.96, skin: '#c48a5e', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'paoloT', sleeve: '#c8582a', sleeveLen: 0.35, pants: 'plain', pantsC: '#b8a078', shoe: '#5a3a22', watch: true, thin: 0.95 },
  paoloG: { h: 1.7, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.98, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'paoloG', sleeve: '#8a8e98', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#e8e8e8', thin: 0.94 },
  paoloK: { h: 1.2, headR: 0.15, eyeK: 1.12, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'paoloK', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'shorts', pantsC: '#1f3f7a', shoe: '#1a1a1e', thin: 0.95 },
  benN: { h: 1.64, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.86, skin: '#9a6440', hair: 'neat', hairC: '#9a969a', iris: '#2a1a10', torso: 'benN', sleeve: '#5a7a9a', sleeveLen: 0.4, pants: 'shorts', pantsC: '#5a5a4a', shoe: '#2a6ab0', slipper: true, belly: 1.1, towel: '#f2f0e8' },
  benY: { h: 1.66, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.88, skin: '#9a6440', hair: 'cap', hairC: '#1a1414', iris: '#2a1a10', torso: 'benY', sleeve: '#c8483a', sleeveLen: 0.4, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#3a2a1e', slipper: true, belly: 1.02 },
  benR: { h: 1.66, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.88, skin: '#9a6440', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'benR', sleeve: '#c8483a', sleeveLen: 0.4, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#3a2a1e', belly: 1.02 },
  graceK: { h: 1.36, headR: 0.15, eyeK: 1.08, skin: '#d29a70', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'graceK', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f2c84a', pantsC: '#f2c84a', shoe: '#e8508a', thin: 0.92, headband: '#e8508a' },
  graceN: { h: 1.58, headR: 0.15, eyeK: 1.0, skin: '#d29a70', hair: 'bob', hairC: '#2a1a14', iris: '#3a2416', torso: 'graceN', sleeve: '#1f8a8a', sleeveLen: 0.95, pants: 'plain', pantsC: '#2a2a34', shoe: '#1a1a1e', earring: true, watch: true, thin: 0.9 },
  liaN: { h: 1.08, headR: 0.15, eyeK: 1.16, skin: '#d29a70', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'liaN', sleeve: '#f2a0c0', sleeveLen: 0.9, pants: 'plain', pantsC: '#f2a0c0', shoe: '#fbfbf8', slipper: true, thin: 0.95 },
  doktora: { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 0.92, skin: '#d8a67c', hair: 'bob', hairC: '#1a1414', iris: '#2a1a10', torso: 'doktora', sleeve: '#f8f8f6', sleeveLen: 0.95, pants: 'plain', pantsC: '#3a3a50', shoe: '#2a2a30', earring: true, watch: true, thin: 0.92 },
  amah: { h: 1.4, headR: 0.155, eyeK: 0.84, skin: '#e0b890', hair: 'bun', hairC: '#e8e6e2', iris: '#2a1a10', torso: 'amah', sleeve: '#8a1e2a', sleeveLen: 0.9, pants: 'plain', pantsC: '#2a2228', shoe: '#1a1a1e', glasses: true, belly: 1.04, thin: 0.95 },
});

// ===== "Hindi Ko Siya Anak" outfits =====
const car = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x - 12, y - 6, 24, 9); g.fillRect(x - 7, y - 12, 13, 7); g.fillStyle = '#2a2a30'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 7, y + 4, 3.5, 0, 7); g.fill(); } };
Object.assign(TEX, {
  // Rico at the talyer: navy work shirt, white "RICO" name patch, two chest pockets, grease smudges
  ricoW: () => plainTex('#23365e', (g, w, h) => { collar(g, w, '#1a2848', 44); btns(g, w * 0.5, [60, 100, 140, 180, 220], '#d8dce4', 4);
    g.fillStyle = '#1a2848'; for (const x of [w * 0.36, w * 0.64]) g.fillRect(x - 26, 76, 52, 42); g.fillStyle = '#fbfbf6'; g.fillRect(w * 0.64 - 34, 48, 68, 22); g.strokeStyle = '#c8302a'; g.lineWidth = 2; g.strokeRect(w * 0.64 - 34, 48, 68, 22);
    g.fillStyle = '#c8302a'; g.font = 'bold 17px Arial'; g.textAlign = 'center'; g.fillText('RICO', w * 0.64, 65); g.fillStyle = 'rgba(20,20,20,0.28)'; for (const [x, y, r] of [[w * 0.42, 170, 14], [w * 0.58, 200, 10], [w * 0.3, 210, 12]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0.4, 0, 7); g.fill(); }
    g.fillStyle = '#c8302a'; g.fillRect(w * 0.02, 150, 30, 70); }),
  // young Rico: grey tee with a small chest pocket and a faded print on the back
  ricoY: () => plainTex('#8a8e96', (g, w, h) => { g.fillStyle = '#7a7e86'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#7a7e86'; g.fillRect(w * 0.6, 64, 40, 40); g.fillStyle = '#6a6e76'; g.fillRect(w * 0.6, 64, 40, 6); }),
  // court: the borrowed white polo (tight), collar, three buttons, a thin pen in the pocket
  ricoC: () => plainTex('#f6f6f2', (g, w, h) => { collar(g, w, '#e2e2dc', 46); btns(g, w * 0.5, [56, 86, 116], '#b8b8b0', 4); g.strokeStyle = '#dcdcd4'; g.lineWidth = 3; g.strokeRect(w * 0.6, 70, 40, 40); g.fillStyle = '#2a5aa0'; g.fillRect(w * 0.6 + 8, 58, 5, 26);
    g.strokeStyle = 'rgba(0,0,0,0.08)'; g.lineWidth = 2; for (const x of [w * 0.4, w * 0.6]) { g.beginPath(); g.moveTo(x, 130); g.lineTo(x + 20, 200); g.stroke(); } }),
  // Ayla at home: lilac dress with little cars, white collar
  aylaH: () => plainTex('#b89ad8', (g, w, h) => { for (let y = 40; y < h; y += 52) for (let x = ((y / 52) % 2) * 30 + 14; x < w; x += 60) car(g, x, y, ['#e8484a', '#f2c84a', '#4a8ad0'][(x + y) % 3]); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 28, 0, 0, Math.PI); g.fill(); }),
  // Ayla's school uniform: white blouse, blue ribbon tie, yellow ID lace with a card
  aylaU: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#eef0f4', 40); g.fillStyle = '#1f3f7a'; g.beginPath(); g.moveTo(w * 0.5, 40); g.lineTo(w * 0.46, 70); g.lineTo(w * 0.54, 70); g.fill(); g.fillRect(w * 0.48, 36, w * 0.04, 10);
    g.strokeStyle = '#f2c230'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.47, 120); g.moveTo(w * 0.6, 0); g.lineTo(w * 0.53, 120); g.stroke(); g.fillStyle = '#fbfaf2'; g.fillRect(w * 0.45, 118, w * 0.1, 50); g.fillStyle = '#2a6ab0'; g.fillRect(w * 0.45, 118, w * 0.1, 12); g.fillStyle = '#d8a67c'; g.fillRect(w * 0.47, 136, 18, 20); }),
  // Ayla in the hospital: pale gown with tiny stars
  aylaG: () => plainTex('#cfe4f2', (g, w, h) => { dots(g, w, h, '#a8c8e4', 4, 34); g.fillStyle = '#b8d4ea'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); }),
  // young Celine: red spaghetti top under a denim jacket (open front)
  celineY: () => plainTex('#4a6a9a', (g, w, h) => { g.fillStyle = '#d2283a'; g.fillRect(w * 0.4, 0, w * 0.2, h); g.fillStyle = '#d8b49a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 24, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#d2283a'; g.lineWidth = 3; for (const x of [w * 0.44, w * 0.56]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 30); g.stroke(); }
    g.fillStyle = '#3a5a88'; for (const x of [w * 0.4, w * 0.6]) g.fillRect(x - 3, 0, 6, h); g.strokeStyle = '#e8b84a'; g.setLineDash([5, 5]); g.lineWidth = 2; for (const x of [w * 0.39, w * 0.61]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.setLineDash([]); g.fillStyle = '#c8a040'; btns(g, w * 0.66, [80], '#c8a040', 5); btns(g, w * 0.34, [80], '#c8a040', 5); }),
  // Celine back from abroad: white dress, gold belt and a gold necklace
  celineW: () => plainTex('#fbfaf6', (g, w, h) => { g.fillStyle = '#d8b49a'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.58, 0); g.fill(); g.strokeStyle = '#d8b040'; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.5, 0, 34, 0.3, Math.PI - 0.3); g.stroke();
    g.fillStyle = '#d8b040'; g.fillRect(0, h - 40, w, 12); g.fillStyle = '#e8eae4'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 3, h - 40); }),
  // Dexter: light-blue polo, navy collar tip, a small logo
  dexter: () => plainTex('#9cc8ec', (g, w, h) => { collar(g, w, '#86b6de', 46); btns(g, w * 0.5, [52, 80], '#fbfbf8', 4); g.fillStyle = '#1f3f7a'; g.fillRect(w * 0.36, 0, w * 0.28, 5); g.fillStyle = '#1f3f7a'; g.beginPath(); g.arc(w * 0.62, 76, 7, 0, 7); g.fill(); g.fillStyle = '#86b6de'; g.fillRect(0, h - 14, w, 14); }),
  // Nanay Carmen: green floral duster
  nanayC: () => plainTex('#4a9a6a', (g, w, h) => { flowers(g, w, h, '#f2e6c8', 34); g.fillStyle = '#3a7a52'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); btns(g, w * 0.5, [44, 74], '#f2e6c8', 4); }),
  // Nanay's checked apron
  apronC: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h); plaid(g, w, h, '#d84a5a', '#8a2a3a'); g.fillStyle = '#f6efe0'; g.fillRect(w * 0.3, h * 0.55, w * 0.4, h * 0.22); g.strokeStyle = '#c84a5a'; g.lineWidth = 3; g.strokeRect(w * 0.3, h * 0.55, w * 0.4, h * 0.22); }),
  // Abogada: maroon blazer over cream blouse, gold pin
  abogada: () => plainTex('#7a1e2e', (g, w, h) => { g.fillStyle = '#f4ead6'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 110); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#5a1420'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 30, 0); g.lineTo(w * 0.5 + s * 8, 110); g.lineTo(w * 0.5 + s * 50, 60); g.fill(); }
    btns(g, w * 0.5, [140, 180], '#d8b040', 5); g.fillStyle = '#d8b040'; g.beginPath(); g.arc(w * 0.63, 70, 6, 0, 7); g.fill(); }),
  // Social worker: beige blazer, teal top, an ID on a lace
  socialW: () => plainTex('#cbb48e', (g, w, h) => { g.fillStyle = '#2a8a8a'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 100); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#b89c74'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 30, 0); g.lineTo(w * 0.5 + s * 8, 100); g.lineTo(w * 0.5 + s * 48, 56); g.fill(); }
    g.strokeStyle = '#2a5aa0'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.43, 0); g.lineTo(w * 0.47, 112); g.moveTo(w * 0.57, 0); g.lineTo(w * 0.53, 112); g.stroke(); g.fillStyle = '#fbfaf2'; g.fillRect(w * 0.45, 110, w * 0.1, 48); g.fillStyle = '#2a5aa0'; g.fillRect(w * 0.45, 110, w * 0.1, 10); }),
  // Hukom: black robe with a white collar band
  hukom: () => plainTex('#141418', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.46, 0, w * 0.08, 30); g.fillStyle = '#222228'; for (let x = 0; x < w; x += 32) g.fillRect(x, 60, 4, h); }),
  // Celine's lawyer: charcoal suit, red tie
  lawyer: () => plainTex('#2e3038', (g, w, h) => { g.fillStyle = '#f4f4f0'; g.beginPath(); g.moveTo(w * 0.43, 0); g.lineTo(w * 0.5, 90); g.lineTo(w * 0.57, 0); g.fill(); g.fillStyle = '#a8202a'; g.beginPath(); g.moveTo(w * 0.485, 10); g.lineTo(w * 0.515, 10); g.lineTo(w * 0.525, 90); g.lineTo(w * 0.5, 104); g.lineTo(w * 0.475, 90); g.fill(); btns(g, w * 0.5, [130], '#1a1a1e', 5); }),
  // motorcycle rider + parents in the crowd
  rider: () => plainTex('#e8862a', (g, w, h) => { g.fillStyle = '#c8682a'; g.fillRect(0, 90, w, 16); g.fillStyle = '#fbfbf8'; g.fillRect(0, 96, w, 4); }),
  momA: () => plainTex('#e8708a', (g, w, h) => { flowers(g, w, h, '#fbe8ee', 40); }),
  momB: () => plainTex('#5aa0c8', (g, w, h) => { collar(g, w, '#4a8ab0', 36); btns(g, w * 0.5, [50, 80, 110], '#fbfbf8', 4); }),
  dadA: () => plainTex('#e8d8a8', (g, w, h) => { plaid(g, w, h, '#c8a85a', '#8a6a2a'); }),
  dadB: () => plainTex('#3a7a5a', (g, w, h) => { collar(g, w, '#2a6a4a', 40); btns(g, w * 0.5, [50, 80], '#f2f2ee', 4); }),
});
HAIR.braids = (head, r, mat) => { mesh(new THREE.SphereGeometry(r * 1.06, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mat, head, [0, r * 0.05, -r * 0.02], null, [-0.3, 0, 0]);
  mesh(new THREE.SphereGeometry(r * 0.55, 20, 12), mat, head, [r * 0.1, r * 0.72, r * 0.5], [1.6, 0.35, 0.7], [0.5, 0, -0.1]);
  const red = toon('#d8202a');
  // two braids hanging behind the ears, the left one a bit higher (Rico's crooked braid)
  for (const s of [-1, 1]) { const up = s < 0 ? 0.14 : 0; const x = s * r * 0.86, z = -r * 0.32;
    for (let k = 0; k < 4; k++) mesh(new THREE.SphereGeometry(r * (0.2 - k * 0.018), 12, 8), mat, head, [x + s * r * 0.04 * k, -r * (0.15 + k * 0.27) + r * up, z - r * 0.06 * k], [1, 1.25, 1]);
    const bw = -r * (0.15 + 4 * 0.27) + r * up + r * 0.12; for (const t of [-1, 1]) mesh(new THREE.ConeGeometry(r * 0.13, r * 0.22, 8), red, head, [x + s * r * 0.16 + t * r * 0.13, bw, z - r * 0.24], null, [0, 0, t * Math.PI / 2]);
    mesh(new THREE.SphereGeometry(r * 0.06, 8, 6), red, head, [x + s * r * 0.16, bw, z - r * 0.24]); }
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.3, 14, 10), mat, head, [s * r * 0.85, r * 0.12, -r * 0.1], [0.5, 1.15, 1]); };
const RK = { h: 1.7, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.95, skin: '#b87a4e', hair: 'messy', hairC: '#16120f', iris: '#2a1a10', shoe: '#4a3020', thin: 0.96 };
const AY = { headR: 0.15, eyeK: 1.16, skin: '#d8a67c', hair: 'braids', hairC: '#2a1c16', iris: '#3a2416', thin: 0.95 };
Object.assign(DEFS, {
  ricoW: { ...RK, torso: 'ricoW', sleeve: '#23365e', sleeveLen: 0.4, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#5a3a1e' },
  ricoY: { ...RK, eyeK: 0.98, torso: 'ricoY', sleeve: '#8a8e96', sleeveLen: 0.35, pants: 'jeans', pantsC: '#4a6a90', shoe: '#e8e8e4' },
  ricoC: { ...RK, torso: 'ricoC', sleeve: '#f6f6f2', sleeveLen: 0.35, pants: 'slacks', pantsC: '#23252e', shoe: '#2a1e16', thin: 1.04 },
  aylaS: { ...AY, h: 1.0, eyeK: 1.2, torso: 'aylaH', sleeve: '#b89ad8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#b89ad8', pantsC: '#b89ad8', shoe: '#e8484a' },
  aylaH: { ...AY, h: 1.14, torso: 'aylaH', sleeve: '#b89ad8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#b89ad8', pantsC: '#b89ad8', shoe: '#e8484a' },
  aylaU: { ...AY, h: 1.14, torso: 'aylaU', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#1f3f7a', pantsC: '#1f3f7a', shoe: '#1a1a1e' },
  aylaG: { ...AY, h: 1.14, torso: 'aylaG', sleeve: '#cfe4f2', sleeveLen: 0.4, pants: 'plain', pantsC: '#cfe4f2', shoe: '#fbfbf8', slipper: true },
  celineY: { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 0.98, skin: '#d8b49a', hair: 'bob', hairC: '#3a2018', iris: '#3a2416', torso: 'celineY', sleeve: '#4a6a9a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#1f2a44', shoe: '#e8e8e4', earring: true, thin: 0.9 },
  celineW: { h: 1.62, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 0.98, skin: '#d8b49a', hair: 'bob', hairC: '#5a3020', iris: '#3a2416', torso: 'celineW', sleeve: '#fbfaf6', sleeveLen: 0.2, pants: 'skirt', skirtC: '#fbfaf6', pantsC: '#fbfaf6', shoe: '#d8b040', earring: true, pearls: true, thin: 0.88, shades: true },
  celineX: { h: 1.62, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 0.98, skin: '#d8b49a', hair: 'bob', hairC: '#5a3020', iris: '#3a2416', torso: 'celineW', sleeve: '#fbfaf6', sleeveLen: 0.2, pants: 'skirt', skirtC: '#fbfaf6', pantsC: '#fbfaf6', shoe: '#d8b040', earring: true, pearls: true, thin: 0.88 },
  dexter: { h: 1.74, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.9, skin: '#e0b48e', hair: 'neat', hairC: '#2a1e18', iris: '#2a1a10', torso: 'dexter', sleeve: '#9cc8ec', sleeveLen: 0.35, pants: 'slacks', pantsC: '#6a6e78', shoe: '#5a3420', watch: true, thin: 0.95 },
  nanayC: { h: 1.5, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#b87a4e', hair: 'bun', hairC: '#7a7276', iris: '#2a1a10', torso: 'nanayC', sleeve: '#4a9a6a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a9a6a', pantsC: '#4a9a6a', shoe: '#c8584a', slipper: true, glasses: true, apron: 'apronC', apronTie: false, belly: 1.08, earring: true },
  abogada: { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 0.92, skin: '#c8946a', hair: 'bun', hairC: '#1a1414', iris: '#2a1a10', torso: 'abogada', sleeve: '#7a1e2e', sleeveLen: 0.95, pants: 'skirt', skirtC: '#2a2228', pantsC: '#2a2228', shoe: '#1a1a1e', glasses: true, earring: true, thin: 0.92 },
  socialW: { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 0.95, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#2a1a10', torso: 'socialW', sleeve: '#cbb48e', sleeveLen: 0.95, pants: 'plain', pantsC: '#3a3a44', shoe: '#5a3a22', earring: true, thin: 0.92 },
  hukom: { h: 1.66, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.84, skin: '#b8845a', hair: 'neat', hairC: '#a8a4a8', iris: '#2a1a10', torso: 'hukom', sleeve: '#141418', sleeveLen: 1, pants: 'slacks', pantsC: '#141418', shoe: '#111', glasses: true, belly: 1.06 },
  lawyer: { h: 1.72, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.86, skin: '#d0a07a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'lawyer', sleeve: '#2e3038', sleeveLen: 1, pants: 'slacks', pantsC: '#2e3038', shoe: '#111', watch: true },
  rider: { h: 1.66, headR: 0.15, eyeK: 0.9, skin: '#a8704a', hair: 'cap', hairC: '#1a1414', iris: '#2a1a10', torso: 'rider', sleeve: '#e8862a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#2a2a2a' },
  momA: { h: 1.56, headR: 0.15, eyeK: 0.95, skin: '#c8946a', hair: 'bob', hairC: '#2a1a14', iris: '#2a1a10', torso: 'momA', sleeve: '#e8708a', sleeveLen: 0.3, pants: 'plain', pantsC: '#3a3a50', shoe: '#c8584a', earring: true, thin: 0.92 },
  momB: { h: 1.58, headR: 0.15, eyeK: 0.95, skin: '#e0b48e', hair: 'pony', hairC: '#3a2418', iris: '#2a1a10', torso: 'momB', sleeve: '#5aa0c8', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#fbfbf8', thin: 0.92 },
  dadA: { h: 1.68, headR: 0.15, eyeK: 0.9, skin: '#a8704a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'dadA', sleeve: '#e8d8a8', sleeveLen: 0.35, pants: 'slacks', pantsC: '#4a4a52', shoe: '#3a2a1e', belly: 1.05 },
  dadB: { h: 1.7, headR: 0.15, eyeK: 0.9, skin: '#c8946a', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'dadB', sleeve: '#3a7a5a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2f3f5e', shoe: '#e8e8e4' },
});

const torsoTex = (k) => ({ kidShirt: TEX.kidShirt, barong: TEX.barong, duster: () => TEX.duster(false), dusterOld: () => TEX.duster(true), sando: TEX.sando }[k] || TEX[k] || (() => plainTex(k)))();

/** build a rigged character; returns { root, rig, def, setPose(p) } */
export const makeChar = (key) => {
  const d = DEFS[key], S = d.h / 1.7, R = d.headR, th = d.thin ?? 1, bel = d.belly ?? 1;
  const skin = toon(d.skin), hairM = toon(d.hairC), pantsM = toon(d.pantsC), shoeM = toon(d.shoe);
  const root = grp(scene); const body = grp(root); // body bobs
  const legLen = 0.78 * S, hipY = legLen + 0.04 * S;
  const hips = grp(body, [0, hipY, 0]);
  // pelvis / shorts
  const pants = d.pants === 'slacks' ? TEX.slacks() : d.pants === 'jeans' ? TEX.jeans() : d.pants === 'shorts' ? TEX.shorts(d.pantsC) : null;
  const pm = pants ? toon('#ffffff', pants) : pantsM;
  const tw = 0.17 * S * th;
  const sk = d.gown ? 0.74 : 0.42;
  if (d.pants === 'skirt') lathe([[0.001, -sk * S], [tw * bel * (d.gown ? 1.35 : 1.2), -sk * S], [tw * bel * 1.12, -0.2 * S], [tw * bel * 1.02, 0.02 * S], [tw * 0.9, 0.1 * S], [0.001, 0.1 * S]], d.skirtC ? toon(d.skirtC) : toon('#ffffff', torsoTex(d.torso)), hips, [0, 0, 0], 0.8);
  else lathe([[0.001, -0.1 * S], [tw * 0.92, -0.1 * S], [tw * 1.02, 0.0], [tw * 0.98, 0.1 * S], [0.001, 0.1 * S]], pm, hips, [0, 0, 0], 0.8);
  // spine + torso
  const spine = grp(hips, [0, 0.06 * S, 0]);
  const tl = 0.5 * S;
  const tMat = toon('#ffffff', torsoTex(d.torso));
  lathe([[0.001, 0], [tw * 0.98 * bel, 0], [tw * 1.06 * bel, tl * 0.25], [tw * 1.02 * Math.max(1, bel * 0.97), tl * 0.55], [tw * 1.12, tl * 0.82], [tw * 0.95, tl * 0.97], [0.05 * S, tl * 1.02], [0.001, tl * 1.03]], tMat, spine, [0, 0, 0], 0.72);
  if (d.apron) { const ap = toon('#ffffff', TEX[typeof d.apron === 'string' ? d.apron : 'apron']()); mesh(new THREE.CylinderGeometry(tw * 1.0 * bel, tw * 1.08 * bel, tl * 0.75, 24, 1, true, -0.95, 1.9), ap, spine, [0, tl * 0.3, 0.012], [1.03, 1, 0.78 * 1.04]);
    if (d.apronTie !== false) mesh(new THREE.TorusGeometry(tw * 1.03 * bel, 0.012, 6, 32), toon(d.apronTie || '#e04a3a'), spine, [0, tl * 0.5, 0], [1, 1, 0.76], [Math.PI / 2, 0, 0]); }
  if (d.torso === 'barong') { mesh(new THREE.TorusGeometry(0.058 * S, 0.014, 8, 20), toon('#f4efe2'), spine, [0, tl * 1.0, 0.004], [1, 1, 0.9], [Math.PI / 2 - 0.25, 0, 0]); }
  if (d.towel) { const tm = toon(d.towel, null, { side: THREE.DoubleSide }); const tg = grp(spine, [tw * 0.62, tl * 1.0, 0]);
    mesh(new THREE.CylinderGeometry(0.07 * S, 0.07 * S, 0.1 * S, 16, 1, true, 0, Math.PI), tm, tg, [0, -0.005 * S, 0], [1, 1, 1.25], [0, Math.PI / 2, Math.PI / 2]);
    mesh(new THREE.BoxGeometry(0.075 * S, 0.1 * S, 0.012 * S), tm, tg, [0, -0.05 * S, 0.095 * S], null, [0.25, 0, 0]);
    mesh(new THREE.BoxGeometry(0.085 * S, 0.22 * S, 0.012 * S), tm, tg, [0, -0.11 * S, -0.09 * S], null, [-0.15, 0, 0]); }
  if (d.pearls) { const pm2 = toon('#fbf6ee'); for (let k = 0; k < 15; k++) { const a = -1.3 + k * (2.6 / 14); mesh(new THREE.SphereGeometry(0.011 * S, 8, 6), pm2, spine, [Math.sin(a) * 0.066 * S, tl * 0.97 - 0.035 * S * Math.cos(a * 0.9), Math.cos(a) * 0.06 * S + 0.012 * S]); } }
  if (d.neckGog) { const gm = toon('#3a3a40'), gl = toon('#2a4a3a'); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.034 * S, 0.034 * S, 0.03 * S, 16), gm, spine, [s * 0.04 * S, tl * 0.94, 0.07 * S], null, [Math.PI / 2 - 0.3, 0, 0]); mesh(new THREE.CylinderGeometry(0.026 * S, 0.026 * S, 0.032 * S, 16), gl, spine, [s * 0.04 * S, tl * 0.94, 0.074 * S], null, [Math.PI / 2 - 0.3, 0, 0]); }
    mesh(new THREE.TorusGeometry(0.07 * S, 0.008 * S, 6, 24), gm, spine, [0, tl * 0.98, 0.0], [1, 1, 0.9], [Math.PI / 2 - 0.2, 0, 0]); }
  if (d.hood) { const hm = toon(d.hood); mesh(new THREE.TorusGeometry(0.075 * S, 0.03 * S, 10, 24), hm, spine, [0, tl * 1.0, -0.01 * S], [1, 1, 0.95], [Math.PI / 2 - 0.15, 0, 0]); mesh(new THREE.SphereGeometry(0.085 * S, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), hm, spine, [0, tl * 0.9, -0.08 * S], [1.1, 0.8, 0.7], [-1.9, 0, 0]);
    for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.004 * S, 0.004 * S, 0.12 * S, 6), toon('#f2f0ea'), spine, [s * 0.03 * S, tl * 0.88, tw * 0.95], null, [0.1, 0, 0]); }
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
  if (d.glasses) { const gm = toon('#3a2a22'); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(eyeR * 1.2, R * 0.016, 6, 24), gm, head, [s * R * 0.37, R * 0.1, R * 0.98], [1, 0.85, 1]); mesh(capsule(R * 0.02, R * 0.12), gm, head, [0, R * 0.14, R * 1.0], null, [0, 0, Math.PI / 2]); }
  if (d.earring) for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(R * 0.07, 10, 8), toon(d.earringC || '#f2c94c'), head, [s * R * 0.98, -R * 0.32, R * 0.05]);
  if (d.shades) { const sm = toon('#121216'); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(R * 0.24, R * 0.24, R * 0.05, 20), sm, head, [s * R * 0.37, R * 0.1, R * 0.99], [1.05, 1, 0.85], [Math.PI / 2, 0, 0]); mesh(new THREE.BoxGeometry(R * 0.3, R * 0.04, R * 0.04), sm, head, [0, R * 0.16, R * 1.02]); }
  // Kalawang extras: goggles on the forehead, welding goggles round the neck, a moustache, a hood behind the neck
  if (d.goggles) { const gm = toon('#2a2a30'), gl = toon('#8ad0e8'); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(R * 0.2, R * 0.2, R * 0.12, 18), gm, head, [s * R * 0.3, R * 0.72, R * 0.66], null, [0.85, 0, 0]); mesh(new THREE.CylinderGeometry(R * 0.15, R * 0.15, R * 0.13, 18), gl, head, [s * R * 0.3, R * 0.745, R * 0.69], null, [0.85, 0, 0]); }
    mesh(new THREE.TorusGeometry(R * 1.03, R * 0.05, 6, 32), gm, head, [0, R * 0.6, -R * 0.02], [1, 1, 1], [Math.PI / 2 - 0.55, 0, 0]); }
  if (d.moustache) mesh(capsule(R * 0.07, R * 0.34), toon(d.moustache), head, [0, -R * 0.29, R * 0.94], [1, 1, 0.7], [0, 0, Math.PI / 2]);
  if (d.headband) mesh(new THREE.TorusGeometry(R * 1.1, R * 0.06, 8, 32, Math.PI), toon(d.headband), head, [0, R * 0.08, -R * 0.02], [1, 1, 1], [-0.42, 0, 0]);
  if (d.partyHat) { const ph = grp(head, [R * 0.1, R * 1.08, 0]); ph.rotation.z = -0.18; mesh(new THREE.ConeGeometry(R * 0.5, R * 1.1, 20), toon('#3ab0e8'), ph, [0, R * 0.5, 0]); mesh(new THREE.TorusGeometry(R * 0.5, R * 0.07, 6, 20), toon('#f2c230'), ph, [0, 0, 0], null, [Math.PI / 2, 0, 0]); mesh(new THREE.SphereGeometry(R * 0.14, 10, 8), toon('#e8326a'), ph, [0, R * 1.08, 0]); }
  { const n0 = head.children.length; HAIR[d.hair](head, R, hairM); head.children.slice(n0).forEach((m) => { m.castShadow = false; }); }
  if (d.grad) { const cm = toon(d.gradC || '#15151a'); const cg = grp(head, [0, R * 0.95, -R * 0.05]); cg.rotation.x = -0.12;
    mesh(new THREE.CylinderGeometry(R * 0.82, R * 0.88, R * 0.35, 20), cm, cg, [0, 0, 0]);
    mesh(new THREE.BoxGeometry(R * 2.5, R * 0.08, R * 2.5), cm, cg, [0, R * 0.2, 0], null, [0, Math.PI / 4, 0]);
    const tm = toon(d.tassel || '#e8b830'); mesh(new THREE.SphereGeometry(R * 0.08, 8, 6), tm, cg, [0, R * 0.26, 0]);
    mesh(new THREE.CylinderGeometry(R * 0.02, R * 0.02, R * 0.9, 6), tm, cg, [R * 1.0, R * 0.25 - R * 0.45, R * 0.4]);
    mesh(new THREE.ConeGeometry(R * 0.08, R * 0.3, 8), tm, cg, [R * 1.0, -R * 0.35, R * 0.4], null, [Math.PI, 0, 0]); }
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
    // upper arm and forearm as two tubes meeting at a real elbow: a rounded joint, the bony point at the back, a slim wrist
    hose(skin, uaR * 1.0, uaR * 0.84, 0, 0.53, chain); hose(skin, uaR * 0.86, uaR * 0.6, 0.47, 1, chain);
    const elM = d.sleeve && d.sleeveLen >= 1 ? sleeveM : skin;
    mesh(new THREE.SphereGeometry(uaR * (d.sleeve && d.sleeveLen >= 1 ? 1.1 : 0.9), 14, 10), elM, el, [0, 0, 0]);
    mesh(new THREE.SphereGeometry(uaR * 0.42, 10, 8), elM, el, [0, 0, -uaR * (d.sleeve && d.sleeveLen >= 1 ? 0.82 : 0.66)], [1, 1.2, 0.8]);
    mesh(new THREE.SphereGeometry(uaR * 0.62, 12, 8), skin, hand, [0, uaR * 0.1, 0], [1, 0.8, 1.15]);
    if (d.sleeve) { if (d.sleeveLen >= 1) { hose(sleeveM, uaR * 1.12, uaR * 1.0, 0, 0.9, chain); hose(toon('#e8e1d0', null, { side: THREE.DoubleSide }), uaR * 1.04, uaR * 1.02, 0.86, 0.92, chain); }
      else hose(sleeveM, uaR * 1.3, uaR * 1.38, 0, 0.5 * d.sleeveLen + 0.04, chain); }
    // a real hand: palm + four two-joint fingers + a two-joint thumb (palm faces the body, thumb forward); fingers curl per pose in setPose
    mesh(new THREE.SphereGeometry(uaR * 1.0, 16, 12), skin, hand, [0, -uaR * 0.72, 0], [0.6, 1.0, 1.02]);
    const fing = [], fr = uaR * 0.23, fl = uaR * 0.52;
    for (const [k, z] of [[0, 0.6], [1, 0.2], [2, -0.2], [3, -0.58]]) { const ln = [1.0, 1.1, 1.02, 0.82][k];
      const b = grp(hand, [0, -uaR * 1.52, z * uaR]); mesh(capsule(fr, fl * ln), skin, b, [0, -fl * ln * 0.5, 0]);
      const m = grp(b, [0, -fl * ln, 0]); mesh(capsule(fr * 0.92, fl * ln * 0.85), skin, m, [0, -fl * ln * 0.42, 0]); fing.push({ b, m, k }); }
    const th = grp(hand, [-s * uaR * 0.12, -uaR * 0.55, uaR * 0.62]); th.rotation.set(0.75, 0, 0); mesh(capsule(fr * 1.08, fl * 0.75), skin, th, [0, -fl * 0.38, 0]);
    const th2 = grp(th, [0, -fl * 0.75, 0]); mesh(capsule(fr, fl * 0.6), skin, th2, [0, -fl * 0.3, 0]);
    if (d.redString && s === 1) mesh(new THREE.TorusGeometry(uaR * 0.86, uaR * 0.13, 6, 20), toon('#e0242c', null, { emissive: new THREE.Color('#5a0008') }), hand, [0, 0.03 * S, 0], null, [Math.PI / 2, 0, 0]);
    if (d.watch && s === -1) mesh(new THREE.TorusGeometry(uaR * 0.88, uaR * 0.2, 6, 20), toon('#c9a640'), hand, [0, 0.035 * S, 0], null, [Math.PI / 2, 0, 0]);
    arms.push({ s, sh, el, hand, fing, th, th2 });
  }
  const legs = [], thR = 0.072 * S * th;
  for (const s of [-1, 1]) {
    const hp = grp(hips, [s * tw * 0.5, -0.02 * S, 0]);
    const kn = grp(hp, [0, -legLen * 0.5, 0]);
    const ft = grp(kn, [0, -legLen * 0.48, 0]);
    const chain = [hp, kn, ft], bare = d.shortLeg || (d.pants === 'skirt' && !d.gown);
    const stub = d.stubL && s === -1;   // "Nasaan Ka Noon, Kuya?": Jerome's left leg ends below the knee (the empty pant leg is folded up)
    hose(bare ? skin : pm, thR, thR * 0.78, 0, stub ? 0.6 : 1, chain);
    if (stub) { mesh(new THREE.SphereGeometry(thR * 0.98, 14, 10), pm, kn, [0, -legLen * 0.48 * 0.2, 0], [1, 0.7, 1]); legs.push({ s, hp, kn, ft }); continue; }
    if (d.shortLeg) hose(toon('#ffffff', pants, { side: THREE.DoubleSide }), thR * 1.35, thR * 1.4, 0, 0.34, chain);
    if (d.slipper) { mesh(new THREE.BoxGeometry(thR * 1.7, 0.022 * S, thR * 3.4), shoeM, ft, [0, -0.012 * S, thR * 0.6]); mesh(new THREE.SphereGeometry(thR * 0.85, 12, 10), skin, ft, [0, 0.022 * S, thR * 0.8], [1, 0.6, 1.7]); }
    else mesh(new THREE.SphereGeometry(thR * 1.08, 16, 12), shoeM, ft, [0, 0.01 * S, thR * 0.75], [1, 0.62, 1.9]);
    legs.push({ s, hp, kn, ft });
  }
  // clean faces: no cast shadows and only a very soft shade band on the head
  { const soft = new Map(); neck.traverse((m) => { if (!m.isMesh) return; m.receiveShadow = false; m.castShadow = false;
      const mt = m.material; if (mt && mt.isMeshToonMaterial) { if (!soft.has(mt)) { const c = mt.clone(); c.gradientMap = SOFT_GRAD; soft.set(mt, c); } m.material = soft.get(mt); } }); }
  const rig = { R, tw, root, body, hips, spine, neck, head, eyes, arms, legs, hoses, face: { fg, ftex, key: null }, S, hipY, legLen, tl };
  return { root, rig, def: d, key };
};

// ---------------- posing ----------------
// arm poses: [shoulder x (fwd +), shoulder z (out +), elbow x (bend +), hand]
const ARMP = {
  down: [0.05, 0.12, 0.15], relax: [0.1, 0.16, 0.35], hips: [0.0, 0.7, 1.9, 1.45], cross: [0.75, 0.12, 2.0, 1.25],
  reach: [1.25, 0.1, 0.2], offer: [0.95, 0.12, 0.6], hold: [0.55, 0.12, 1.3], holdHi: [0.9, 0.05, 1.6],
  wave: [0.2, 2.6, 0.6], point: [1.45, 0.25, 0.05], chest: [0.45, 0.08, 2.1, 1.15], mouth: [0.6, 0.1, 2.4], open: [0.6, 0.55, 0.7],
  clap: [0.95, -0.05, 1.2, 1.0], hug: [1.1, 0.25, 1.0, 0.9], phone: [0.35, 0.3, 2.55, 0.2], lap: [0.32, 0.1, 0.95, 0.35], read: [0.5, 0.1, 1.95, 0.55], read2: [0.55, -0.05, 1.85, 0.75], count: [0.7, 0.05, 1.5, 0.4], face: [0.75, 0.1, 2.5, 0.7], shake: [0.6, 0.5, 0.9], wipe: [0.5, -0.05, 2.5], pocket: [-0.15, 0.06, 0.6], carry: [0.2, 0.5, 2.6], counter: [0.85, 0.1, 0.9],
  // close hugs + carrying a child: arms wrap round the other body; cradle = forearms across under the child; neck = arms round a taller person's neck
  wrap: [1.2, 0.15, 1.3, 1.25], wrapLo: [0.85, -0.28, 1.65, 0.5], cradle: [0.75, 0.06, 1.75, 0.95], neck: [1.95, -0.25, 1.35, 0.4],
};
// finger curl per pose: 0 = open hand, 1.5 = fist round a prop
const CURL = { relax: 0.45, down: 0.4, lap: 0.5, swing: 0.4, counter: 0.3, hips: 1.0, cross: 0.9, reach: 0.12, offer: 0.08, hold: 1.35, holdHi: 1.35, wave: 0.05, point: 1.4, chest: 0.35, mouth: 0.5, open: 0.08, clap: 0.1, hug: 0.55, phone: 1.3, read: 1.25, read2: 1.25, count: 0.9, face: 0.4, shake: 1.0, wipe: 0.4, pocket: 1.2, carry: 1.3, wrap: 0.6, wrapLo: 0.6, cradle: 0.5, neck: 0.6 };
const lerpP = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const armPose = (p) => (Array.isArray(p) ? p : ARMP[p] || ARMP.relax);

/**
 * p: { x,y,z, ry, mode:'stand'|'walk'|'run'|'sit'|'kneel'|'carried' (kneel: p.kneel 0..1), phase (walk cycle 0..1 per stride), armL, armR, armMix (0..1 to blend from relax),
 *      head:[yaw,pitch,roll] deg, ex, talk (frame or false), f (frame), seed, lean, bounce, gaze:[x,y] -1..1, blink override }
 */
export const setPose = (C, p) => {
  const r = C.rig, f = p.f ?? 0, seed = p.seed ?? 1, S = r.S;
  r.root.visible = p.visible !== false;
  r.root.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); r.root.rotation.set((p.rx ?? 0) * D2R, (p.ry ?? 0) * D2R, 0, 'YXZ');
  const mode = p.mode || 'stand';
  // reset
  r.body.position.set(0, 0, 0); r.body.rotation.set(0, 0, 0); r.spine.rotation.set(0, 0, 0); r.hips.rotation.set(0, 0, 0); r.hips.position.y = r.hipY;
  let aL = p.armLv || armPose(p.armL || 'relax'), aR = p.armRv || armPose(p.armR || 'relax');
  const breath = Math.sin(f * 0.09 + seed) * 0.5 + 0.5;
  r.spine.scale.set(1 + 0.012 * breath, 1 + 0.008 * breath, 1 + 0.015 * breath);
  if (mode === 'walk' || mode === 'run') {
    const run = mode === 'run', ph = (p.phase ?? f / 30) * Math.PI * 2, amp = run ? 0.85 : 0.5;
    for (const L of r.legs) { const a = Math.sin(ph + (L.s > 0 ? 0 : Math.PI)); L.hp.rotation.set(-a * amp, 0, 0); L.kn.rotation.set(Math.max(0, Math.cos(ph + (L.s > 0 ? 0 : Math.PI))) * (run ? 1.5 : 0.85) + 0.05, 0, 0); L.ft.rotation.set(a * 0.25 - 0.05, 0, 0); }
    r.body.position.y = Math.abs(Math.cos(ph)) * 0.03 * S * (run ? 1.6 : 1) - 0.015 * S;
    r.spine.rotation.x = (run ? 0.28 : 0.08) + (p.lean ?? 0); r.spine.rotation.y = Math.sin(ph) * 0.1; r.hips.rotation.y = -Math.sin(ph) * 0.12;
    const sw = (s) => [-Math.sin(ph + (s > 0 ? Math.PI : 0)) * (run ? 0.9 : 0.5), 0.12, run ? 1.4 : 0.35];
    if (!p.armL || p.armL === 'swing') aL = sw(-1); if (!p.armR || p.armR === 'swing') aR = sw(1);
  } else if (mode === 'kneel') {
    // one knee on the floor (right), left foot planted forward; k blends from standing (0) to the full kneel (1)
    const k = clamp(p.kneel ?? 1), lw = r.legLen;
    r.hips.position.y = lerp(r.hipY, 0.5 * lw + 0.035 * S, k);
    const ks = p.kneelSide ?? 1; for (const L of r.legs) { if (L.s * ks < 0) { L.hp.rotation.set(-1.45 * k, 0, -0.04); L.kn.rotation.set(1.42 * k, 0, 0); L.ft.rotation.set(0.03 * k, 0, 0); }
      else { L.hp.rotation.set(0.12 * k, 0, 0.05); L.kn.rotation.set(1.62 * k, 0, 0); L.ft.rotation.set(-0.55 * k, 0, 0); } }
    r.spine.rotation.x = (p.lean ?? 0.06) + 0.012 * Math.sin(f * 0.05 + seed);
  } else if (mode === 'carried') {
    // a child held on an adult's forearms: legs apart round the adult's waist, knees bent
    r.hips.position.y = r.hipY;
    const sh = p.legs === 'shoulder'; for (const L of r.legs) { L.hp.rotation.set(sh ? -1.35 : -1.05, 0, L.s * (sh ? 0.72 : 0.62)); L.kn.rotation.set(sh ? 1.5 : 1.25, 0, 0); L.ft.rotation.set(0.2, 0, 0); }
    r.spine.rotation.x = (p.lean ?? 0) + 0.01 * Math.sin(f * 0.05 + seed);
  } else if (mode === 'sit') {
    const sh = p.seatH ?? 0.46;
    r.hips.position.y = sh + 0.05 * S;
    const kb = p.straight ? 0.05 : 1.5; for (const L of r.legs) { L.hp.rotation.set(-1.5, 0, L.s * 0.06); L.kn.rotation.set(kb, 0, 0); L.ft.rotation.set(p.straight ? -1.2 : 0, 0, 0); }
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
    const sk = (A.s < 0 ? p.armL : p.armR) === 'shake' ? Math.sin(f * 0.6) * 0.25 : (A.s < 0 ? p.armL : p.armR) === 'clap' ? Math.max(0, Math.sin(f * 0.85)) * 0.35 : 0;
    A.sh.rotation.set(-P[0] - idleA * 0.5, sk - A.s * (P[3] || 0), A.s * (P[1] + idleA * 0.3 + wav * 0.3), 'XZY');
    A.el.rotation.set(-P[2] - wav, 0, 0);
    // talking beats: the free arm(s) of whoever talks lift and move with the voice; listeners' hands drift a little
    const nm = (A.s < 0 ? p.armL : p.armR) || 'relax', free = nm === 'relax' || nm === 'down' || nm === 'counter' || nm === 'swing' || nm === 'lap';
    const talkOn = p.talk !== undefined && p.talk !== false && mode !== 'walk' && mode !== 'run' && p.gest !== false;
    // talking: the hands stay down where they are (no lifting without a reason); only a small wrist and finger beat with the voice
    if (free && talkOn) { A.el.rotation.x -= 0.04 + 0.04 * Math.max(0, Math.sin(f * 0.11 + seed * 1.7 + A.s)); }
    else if (free) { A.el.rotation.x -= 0.06 + 0.05 * Math.sin(f * 0.045 + seed * 3 + A.s); }
    A.hand.rotation.set(0.12 * Math.sin(f * 0.06 + seed + A.s), 0, A.s * 0.1 * Math.sin(f * 0.05 + seed * 2));
    // fingers: curl per pose, a slow flex so the hands are never frozen
    const cu = CURL[nm] ?? 0.45, fx = 0.12 * Math.sin(f * 0.08 + seed * 2 + A.s), pt = nm === 'point';
    for (const F of A.fing) { const c = (pt && F.k === 0 ? 0.05 : pt ? 1.45 : cu) + fx * (1 + F.k * 0.25) + (talkOn && free ? 0.15 * Math.sin(f * 0.13 + F.k) : 0); F.b.rotation.set(0, 0, -A.s * c * 0.85); F.m.rotation.set(0, 0, -A.s * c * 1.0); F.b.rotation.x = (F.k - 1.5) * 0.06 * (1 - Math.min(1, c)); }
    A.th.rotation.set(0.75 - cu * 0.25, 0, -A.s * (0.25 + cu * 0.45)); A.th2.rotation.set(0, 0, -A.s * cu * 0.6);
  }
  r.root.updateMatrixWorld(true); for (const h of r.hoses) h.update(r.root, h.chain);
  // head
  const hd = p.head || [0, 0, 0], idl = [3 * Math.sin(f * 0.03 + seed), 2 * Math.sin(f * 0.05 + seed * 2), 2 * Math.sin(f * 0.04 + seed * 3)];
  const nod = p.talk !== undefined && p.talk !== false ? 2.2 * Math.sin(f * 0.16) + (+MO[f] >= 2 ? 1.2 : 0) : 0;
  r.neck.rotation.set((hd[1] + idl[1] + nod) * D2R * 0.4, (hd[0] + idl[0]) * D2R * 0.4, 0);
  r.head.rotation.set((hd[1] + idl[1] + nod) * D2R * 0.6, (hd[0] + idl[0]) * D2R * 0.6, (hd[2] + idl[2]) * D2R);
  // touch poses: the hand really reaches the spot (hand on the heart, hand over the mouth, hand to the cheek)
  for (const A of r.arms) { const nm = A.s < 0 ? p.armL : p.armR; if (nm !== 'chest' && nm !== 'mouth' && nm !== 'face') continue;
    r.root.updateMatrixWorld(true); const tg = new THREE.Vector3(), fw = new THREE.Vector3(0, 0, 1).transformDirection(r.spine.matrixWorld), sd = new THREE.Vector3(1, 0, 0).transformDirection(r.spine.matrixWorld);
    if (nm === 'chest') { r.spine.getWorldPosition(tg); tg.addScaledVector(new THREE.Vector3(0, 1, 0).transformDirection(r.spine.matrixWorld), r.tl * 0.7).addScaledVector(fw, r.tw * 0.75 + 0.03 * S).addScaledVector(sd, A.s * 0.03 * S); }
    else { r.head.getWorldPosition(tg); const hf = new THREE.Vector3(0, 0, 1).transformDirection(r.head.matrixWorld); tg.addScaledVector(hf, r.R * 1.02); tg.y -= r.R * (nm === 'mouth' ? 0.66 : 0.42); if (nm === 'face') tg.addScaledVector(sd, A.s * r.R * 0.78); else tg.addScaledVector(hf, r.R * 0.08); }
    reachTo(r, A, tg, S); }
  r.root.updateMatrixWorld(true); for (const h of r.hoses) h.update(r.root, h.chain);
  // face
  const ex = p.ex || 'neutral', E = EXPR[ex] || EXPR.neutral;
  const talking = p.talk !== undefined && p.talk !== false;
  // lip-sync from the voice track (tools/mouth.py): the mouth opens on syllables and closes on pauses
  const tk = talking ? [4, 1, 2, 3][+(MO[f] || 0)] : 0;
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

// small IK: turn the shoulder and bend the elbow until the palm sits at the target
const _rh = new THREE.Vector3();
const reachTo = (r, A, tg, S) => { const err = () => { r.root.updateMatrixWorld(true); A.hand.localToWorld(_rh.set(0, -0.0375 * S, 0)); return _rh.distanceToSquared(tg); };
  let best = err(); for (const d of [0.25, 0.12, 0.06, 0.03, 0.015]) for (let it = 0; it < 6; it++) { let moved = false;
    for (const [obj, ax] of [[A.sh, 'x'], [A.sh, 'z'], [A.sh, 'y'], [A.el, 'x']]) for (const sg of [1, -1]) { obj.rotation[ax] += sg * d; const e = err(); if (e < best - 1e-9) { best = e; moved = true; } else obj.rotation[ax] -= sg * d; }
    if (!moved) break; } return Math.sqrt(best); };
/** hold a phone to read: put it in front of the face (screen to the eyes, upright), then reach the hand to it (small IK on shoulder + elbow)
 *  so the palm is behind the phone and the fingers wrap its edges; nothing passes through the hand or the body. Returns the phone's world pose. */
const _pv = new THREE.Vector3(), _ph = new THREE.Vector3(), _pt = new THREE.Vector3(), _pe = new THREE.Vector3(), _pq = new THREE.Quaternion(), _pm = new THREE.Matrix4();
export const holdPhone = (C, phone, side = 1, o = {}) => { const r = C.rig, A = r.arms.find((a) => a.s === side), S = r.S;
  r.root.updateMatrixWorld(true); r.head.getWorldPosition(_pe); _pe.y += 0.02 * S;
  const ry = r.root.rotation.y, fw = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), rt = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
  const dist = (o.dist ?? 0.3) * S, drop = (o.drop ?? 0.27) * S;
  _pt.copy(_pe).addScaledVector(fw, dist).addScaledVector(rt, -side * (o.out ?? 0.035) * S); _pt.y -= drop;   // the phone's centre
  // phone orientation: screen (+z) to the eyes, top (+y) up and a little away
  const z = _pe.clone().sub(_pt).normalize(), up = new THREE.Vector3(0, 1, 0), x = up.clone().cross(z).normalize(), y = z.clone().cross(x).normalize();
  _pm.makeBasis(x, y, z); phone.quaternion.setFromRotationMatrix(_pm); phone.position.copy(_pt);
  // grip point: behind the phone, low and on the holder's side edge
  const grip = _pt.clone().addScaledVector(z, -0.03 * S).addScaledVector(y, -0.035 * S).addScaledVector(x, (side > 0 ? -1 : 1) * 0.012 * S);
  const err = () => { r.root.updateMatrixWorld(true); A.hand.localToWorld(_ph.set(0, -0.05 * S * 0.75, 0)); return _ph.distanceToSquared(grip); };
  let best = err(); const st = [0.25, 0.12, 0.06, 0.03, 0.015, 0.008];
  for (const d of st) for (let it = 0; it < 6; it++) { let moved = false;
    for (const [obj, ax] of [[A.sh, 'x'], [A.sh, 'z'], [A.sh, 'y'], [A.el, 'x']]) for (const sg of [1, -1]) { obj.rotation[ax] += sg * d; const e = err(); if (e < best - 1e-9) { best = e; moved = true; } else obj.rotation[ax] -= sg * d; }
    if (!moved) break; }
  // wrist: palm turned to the back of the phone; fingers wrap round the edge
  A.hand.updateMatrixWorld(true); A.hand.getWorldQuaternion(_pq); const inv = _pq.clone().invert(); const zl = z.clone().applyQuaternion(inv);
  A.hand.rotation.y += Math.atan2(zl.x, zl.z) * 0.5 * -side;
  for (const F of A.fing) { F.b.rotation.z = -A.s * 1.05; F.m.rotation.z = -A.s * 1.1; } A.th.rotation.set(0.35, 0, -A.s * 0.9);
  r.root.updateMatrixWorld(true); for (const h of r.hoses) h.update(r.root, h.chain);
  return Math.sqrt(best); };

/** put a prop in a character's hand (right hand default); returns the group */
export const attach = (C, obj, side = 1, off = [0, -0.06, 0.04]) => { const A = C.rig.arms.find((a) => a.s === side); obj.position.set(...off); A.hand.add(obj); return obj; };

// ===================== "Sinangla Ko ang Singsing" =====================
// the "C" (embroidered script letter in a ring) on Carla's clothes
const letterC = (g, x, y, s, fill = '#ffffff', ring = '#6a3a8a', bg = null) => { g.save(); if (bg) { g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = bg; g.fill(); } g.lineWidth = s * 0.16; g.strokeStyle = ring; g.beginPath(); g.arc(x, y, s, 0, 7); g.stroke();
  g.fillStyle = fill; g.font = `italic bold ${s * 1.45}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', x, y + s * 0.08); g.restore(); };
const ruffle = (g, w, y, c, r = 10) => { g.fillStyle = c; for (let x = 0; x < w; x += r * 2) { g.beginPath(); g.arc(x + r, y, r, 0, Math.PI); g.fill(); } };
HAIR.sunhat = (head, r, mat) => { HAIR.bun(head, r, mat); const st = toon('#e8d098'), bd = toon('#d8406a');
  mesh(new THREE.CylinderGeometry(r * 2.05, r * 2.15, r * 0.06, 28), st, head, [0, r * 0.72, -r * 0.05], null, [-0.12, 0, 0]);
  mesh(new THREE.SphereGeometry(r * 1.12, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), st, head, [0, r * 0.66, -r * 0.05], [1, 0.75, 1], [-0.12, 0, 0]);
  mesh(new THREE.CylinderGeometry(r * 1.13, r * 1.13, r * 0.16, 24, 1, true), bd, head, [0, r * 0.76, -r * 0.05], null, [-0.12, 0, 0]); };
HAIR.curls = (head, r, mat) => { HAIR.bob(head, r, mat); for (let i = 0; i < 12; i++) { const a = -2.1 + i * 0.38; mesh(new THREE.SphereGeometry(r * 0.24, 12, 10), mat, head, [Math.sin(a) * r * 0.98, -r * 0.35 + 0.1 * r * (i % 2), Math.cos(a) * r * 0.75 - r * 0.25]); } };
Object.assign(TEX, {
  // Carla: lavender blouse, white Peter Pan collar, the "C" embroidered high on the chest, small pearl buttons
  carlaB: () => plainTex('#b89ad8', (g, w, h) => { g.fillStyle = '#fbf8f4'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * 0.5 + s * 30, 4, 34, 24, s * 0.3, 0, Math.PI * 2); g.fill(); }
    btns(g, w * 0.5, [44, 84, 124, 164], '#fbf6ee', 5); letterC(g, w * 0.62, 72, 32, '#4a1a6a', '#4a1a6a', '#fbf6ee'); g.fillStyle = '#a088c8'; g.fillRect(0, h - 18, w, 18); }),
  apronCr: () => plainTex('#f4ead2', (g, w, h) => { g.fillStyle = '#e8d8b4'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 14, w, 14); g.fillStyle = '#e2d0a8'; g.fillRect(w * 0.36, h * 0.42, w * 0.28, h * 0.3); g.fillStyle = '#d0b888'; g.fillRect(w * 0.36, h * 0.42, w * 0.28, 5);
    letterC(g, w * 0.5, h * 0.6, 22, '#8a3a8a', '#8a3a8a'); g.fillStyle = '#b89ad8'; for (let x = 0; x < w; x += 24) { g.beginPath(); g.arc(x + 12, h - 14, 6, 0, 7); g.fill(); } }),
  // Carla on the street / at home: the same blouse with a denim vest (the C stays visible)
  carlaV: () => plainTex('#b89ad8', (g, w, h) => { g.fillStyle = '#fbf8f4'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * 0.5 + s * 30, 4, 34, 24, s * 0.3, 0, Math.PI * 2); g.fill(); }
    btns(g, w * 0.5, [44, 84, 124, 164], '#fbf6ee', 5); g.fillStyle = '#5a7aa8'; g.fillRect(0, 0, w * 0.3, h); g.fillRect(w * 0.7, 0, w * 0.3, h); g.fillStyle = '#4a6a98'; g.fillRect(w * 0.3 - 6, 0, 6, h); g.fillRect(w * 0.7, 0, 6, h);
    btns(g, w * 0.28, [60, 110, 160], '#c8a040', 5); letterC(g, w * 0.6, 72, 30, '#4a1a6a', '#4a1a6a', '#fbf6ee'); }),
  // party: navy dress, white belt, a gold "C" brooch
  carlaP: () => plainTex('#22305e', (g, w, h) => { g.fillStyle = '#2c3a70'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.5, 46); g.lineTo(w * 0.64, 0); g.fill(); g.fillStyle = '#fbfbf8'; g.fillRect(0, h * 0.74, w, 20); g.fillStyle = '#c8a040'; g.fillRect(w * 0.48, h * 0.74 - 3, 26, 26);
    letterC(g, w * 0.62, 74, 24, '#f2d870', '#c8a040', '#2a2a40'); }),
  // the new store: coral polo with the "C" logo
  carlaW: () => plainTex('#ec8a6a', (g, w, h) => { collar(g, w, '#fbf2e8', 40); btns(g, w * 0.5, [52, 82], '#fbf2e8', 5); g.fillStyle = '#d8745a'; g.fillRect(0, h - 20, w, 20); letterC(g, w * 0.62, 74, 34, '#ffffff', '#8a2a5a', '#8a2a5a'); }),
  apronK: () => plainTex('#8a2a5a', (g, w, h) => { g.fillStyle = '#a03a6a'; g.fillRect(0, 0, w, 12); letterC(g, w * 0.5, h * 0.5, 34, '#f6ead0', '#f6ead0'); g.fillStyle = '#f6ead0'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('KAKANIN', w * 0.5, h * 0.82); }),
  // Paolo: teal polo with a striped collar; the maroon blazer; the barangay sweeper vest
  paoT: () => plainTex('#1f8a8a', (g, w, h) => { collar(g, w, '#167070', 42); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.38, 10, w * 0.24, 4); btns(g, w * 0.5, [54, 84], '#e8f6f4', 5); g.fillStyle = '#167070'; g.fillRect(0, h - 18, w, 18); }),
  paoB: () => plainTex('#7a1e2e', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.56, h * 0.62); g.lineTo(w * 0.44, h * 0.62); g.fill();
    g.fillStyle = '#5e1420'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * w * 0.12, 0); g.lineTo(w * 0.5 + s * w * 0.06, h * 0.62); g.lineTo(w * 0.5 + s * w * 0.18, h * 0.3); g.fill(); }
    btns(g, w * 0.5, [h * 0.7, h * 0.85], '#c8a040', 6); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.7, 70, 26, 10); }),
  paoS: () => plainTex('#8a8a90', (g, w, h) => { g.fillStyle = '#f2742a'; g.fillRect(0, 0, w * 0.4, h); g.fillRect(w * 0.6, 0, w * 0.4, h); g.fillStyle = '#e8f0a0'; g.fillRect(0, h * 0.55, w * 0.4, 14); g.fillRect(w * 0.6, h * 0.55, w * 0.4, 14);
    g.fillStyle = '#1a1a1e'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('BRGY', w * 0.25, 90); }),
  // Aling Mercy: emerald blouse with gold buttons and piping
  mercyT: () => plainTex('#1f7a5a', (g, w, h) => { collar(g, w, '#16644a', 40); g.fillStyle = '#c8a040'; g.fillRect(w * 0.5 - 2, 40, 4, h - 40); btns(g, w * 0.5, [56, 96, 136, 176], '#e8c040', 6); g.fillRect(0, h - 10, w, 4); for (let y = 30; y < h; y += 40) { g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, y, w, 12); } }),
  // Trixie: pink wrap dress (diagonal wrap, ruffle edge); the party dress (champagne with sequins)
  trixT: () => plainTex('#f28ab4', (g, w, h) => { g.fillStyle = '#e8709e'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.66, h); g.lineTo(w * 0.72, h); g.lineTo(w * 0.42, 0); g.fill(); g.save(); g.translate(w * 0.36, 0); g.rotate(-0.95); ruffle(g, 320, 0, '#fbc8dc', 9); g.restore(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.6, h * 0.66, 18, 18); }),
  trixP: () => plainTex('#e8d2a8', (g, w, h) => { for (let i = 0; i < 260; i++) { g.fillStyle = ['#fbf2d8', '#c8a870', '#ffffff'][i % 3]; g.beginPath(); g.arc((i * 97) % w, (i * 57) % h, 3, 0, 7); g.fill(); } g.fillStyle = '#d8bc88'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.64, 0); g.fill(); }),
  // Nanay Rosing: pastel dress with tiny flowers, a white shawl over the shoulders
  rosingT: () => plainTex('#bfe0d8', (g, w, h) => { flowers(g, w, h, '#f2a0b8', 28); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w * 0.28, h * 0.5); g.fillRect(w * 0.72, 0, w * 0.28, h * 0.5); g.beginPath(); g.ellipse(w * 0.5, 0, 80, 30, 0, 0, Math.PI); g.fill(); }),
  // Aling Nenita: yellow flowered duster; party: lilac blouse
  nenitaT: () => plainTex('#f2d24a', (g, w, h) => { flowers(g, w, h, '#e8607a', 32); g.fillStyle = '#fbf6e0'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8c030'; g.fillRect(w * 0.6, h * 0.62, 50, 44); }),
  nenitaP: () => plainTex('#b8a0d8', (g, w, h) => { g.fillStyle = '#fbf6f8'; g.beginPath(); g.ellipse(w * 0.5, 0, 60, 28, 0, 0, Math.PI); g.fill(); dots(g, w, h, '#9a80c0', 4, 34); }),
  // extras: mall shoppers, party guests, the tanod, customers in the queue
  shp1: () => plainTex('#3a6ab8', (g, w, h) => { for (let y = 0; y < h; y += 26) { g.fillStyle = '#fbfbf8'; g.fillRect(0, y, w, 8); } }),
  shp2: () => plainTex('#e8a030', (g, w, h) => { collar(g, w, '#c88020', 36); btns(g, w * 0.5, [50, 90, 130], '#fbf6e0', 4); }),
  shp3: () => plainTex('#6a3a8a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('♥', w * 0.5, 110); }),
  gst1: () => plainTex('#c8384a', (g, w, h) => { collar(g, w, '#a82a3a', 38); btns(g, w * 0.5, [50, 90, 130], '#fbf6e0', 4); }),
  gst2: () => plainTex('#2a8ac8', (g, w, h) => { flowers(g, w, h, '#fbfbf8', 34); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  gst3: () => plainTex('#f2f0e8', (g, w, h) => { g.globalAlpha = 0.5; for (let x = 0; x < w; x += 18) { g.fillStyle = '#d8d0b8'; g.fillRect(x, 0, 2, h); } g.globalAlpha = 1; btns(g, w * 0.5, [40, 80, 120, 160], '#c8c0a8', 4); }),
  gst4: () => plainTex('#e86a9a', (g, w, h) => { plaid(g, w, h, '#c84a7a', '#fbe0ec'); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  tanodT: () => plainTex('#3a3a40', (g, w, h) => { g.fillStyle = '#1f3f8a'; g.fillRect(0, 0, w * 0.4, h); g.fillRect(w * 0.6, 0, w * 0.4, h); g.fillStyle = '#f2d24a'; g.font = 'bold 28px Arial'; g.textAlign = 'center'; g.fillText('TANOD', w * 0.25, 92); g.fillRect(0, h * 0.6, w * 0.4, 10); g.fillRect(w * 0.6, h * 0.6, w * 0.4, 10); }),
  cusA: () => plainTex('#4a9a6a', (g, w, h) => { collar(g, w, '#3a8a5a', 34); }),
  cusB: () => plainTex('#f2e6d0', (g, w, h) => { dots(g, w, h, '#d8605a', 5, 30); }),
  kidQ: () => plainTex('#f2c230', (g, w, h) => { g.fillStyle = '#e8402a'; g.beginPath(); g.arc(w * 0.5, 100, 26, 0, 7); g.fill(); }),
});
const CRL = { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.02, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', earring: true, earringC: '#fbf6ee', thin: 0.89 };
const PAO = { h: 1.74, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.94, skin: '#c98a5e', hair: 'neat', hairC: '#1a1210', iris: '#2a1a10', thin: 0.96 };
Object.assign(DEFS, {
  carla: { ...CRL, torso: 'carlaB', sleeve: '#b89ad8', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a6a98', pantsC: '#4a6a98', shoe: '#fbfbf8', apron: 'apronCr', apronTie: '#8a3a8a' },
  carlaV: { ...CRL, torso: 'carlaV', sleeve: '#b89ad8', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a6a98', pantsC: '#4a6a98', shoe: '#fbfbf8' },
  carlaP: { ...CRL, torso: 'carlaP', sleeve: '#22305e', sleeveLen: 0.3, pants: 'skirt', skirtC: '#22305e', pantsC: '#22305e', shoe: '#c8a040', pearls: true },
  carlaW: { ...CRL, torso: 'carlaW', sleeve: '#ec8a6a', sleeveLen: 0.35, pants: 'skirt', skirtC: '#3a3040', pantsC: '#3a3040', shoe: '#fbfbf8', apron: 'apronK', apronTie: '#f6ead0' },
  carlaY: { ...CRL, h: 1.5, torso: 'carlaV', sleeve: '#b89ad8', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a6a98', pantsC: '#4a6a98', shoe: '#fbfbf8', earring: false },
  pao: { ...PAO, torso: 'paoT', sleeve: '#1f8a8a', sleeveLen: 0.35, pants: 'plain', pantsC: '#c8b48a', shoe: '#7a4a2a', watch: true },
  paoB: { ...PAO, torso: 'paoB', sleeve: '#7a1e2e', sleeveLen: 1, pants: 'plain', pantsC: '#1e1e26', shoe: '#5a3420', watch: true },
  paoS: { ...PAO, torso: 'paoS', sleeve: '#8a8a90', sleeveLen: 0.35, pants: 'plain', pantsC: '#4a4a52', shoe: '#2a2a2e', slipper: true, hair: 'messy' },
  mercy: { h: 1.55, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.88, browK: 1.2, skin: '#c48a5e', hair: 'bun', hairC: '#3a2a2a', iris: '#2a1a10', torso: 'mercyT', sleeve: '#1f7a5a', sleeveLen: 0.45, pants: 'plain', pantsC: '#1e1e24', shoe: '#2a1a1a', glasses: true, earring: true, watch: true, belly: 1.05 },
  trixie: { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, skin: '#e8bc98', hair: 'curls', hairC: '#5a3020', iris: '#3a2416', torso: 'trixT', sleeve: '#f28ab4', sleeveLen: 0.25, pants: 'skirt', skirtC: '#f28ab4', pantsC: '#f28ab4', shoe: '#fbfbf8', headband: '#fbfbf8', earring: true, thin: 0.88 },
  trixieP: { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, skin: '#e8bc98', hair: 'curls', hairC: '#5a3020', iris: '#3a2416', torso: 'trixP', sleeve: '#e8d2a8', sleeveLen: 0.1, pants: 'skirt', skirtC: '#e8d2a8', pantsC: '#e8d2a8', shoe: '#c8a040', headband: '#c8a040', earring: true, thin: 0.88 },
  rosing: { h: 1.5, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.86, skin: '#c48a5e', hair: 'bun', hairC: '#6a5a5a', iris: '#2a1a10', torso: 'rosingT', sleeve: '#fbfaf6', sleeveLen: 0.5, pants: 'skirt', skirtC: '#bfe0d8', pantsC: '#bfe0d8', shoe: '#c8a888', slipper: true, earring: true, earringC: '#fbf6ee', thin: 0.92 },
  nenita: { h: 1.5, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#b87a50', hair: 'sunhat', hairC: '#3a2a2a', iris: '#2a1a10', torso: 'nenitaT', sleeve: '#f2d24a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f2d24a', pantsC: '#f2d24a', shoe: '#e04a3a', slipper: true, belly: 1.06 },
  nenitaP: { h: 1.5, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#b87a50', hair: 'bun', hairC: '#3a2a2a', iris: '#2a1a10', torso: 'nenitaP', sleeve: '#b8a0d8', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a3a6a', pantsC: '#4a3a6a', shoe: '#5a3a2a', earring: true, belly: 1.06 },
  shp1: { h: 1.7, headR: 0.15, eyeK: 0.96, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'shp1', sleeve: '#3a6ab8', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2f4a6e', shoe: '#fbfbf8', thin: 0.95 },
  shp2: { h: 1.56, headR: 0.15, eyeK: 1.0, skin: '#e0b090', hair: 'bob', hairC: '#2a1a14', iris: '#3a2416', torso: 'shp2', sleeve: '#e8a030', sleeveLen: 0.3, pants: 'skirt', skirtC: '#3a3a4a', pantsC: '#3a3a4a', shoe: '#1a1a1e', earring: true, thin: 0.9 },
  shp3: { h: 1.62, headR: 0.15, eyeK: 1.0, skin: '#b87a50', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'shp3', sleeve: '#6a3a8a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#4a6a90', shoe: '#e8508a', thin: 0.9 },
  gst1: { h: 1.68, headR: 0.15, eyeK: 0.9, skin: '#a8704a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'gst1', sleeve: '#c8384a', sleeveLen: 0.35, pants: 'plain', pantsC: '#2a2a30', shoe: '#2a1a1a', belly: 1.05 },
  gst2: { h: 1.54, headR: 0.15, eyeK: 0.96, skin: '#d29a70', hair: 'bun', hairC: '#2a1e1a', iris: '#2a1a10', torso: 'gst2', sleeve: '#2a8ac8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#1f3f6a', pantsC: '#1f3f6a', shoe: '#fbfbf8', earring: true },
  gst3: { h: 1.66, headR: 0.15, eyeK: 0.88, skin: '#9a6440', hair: 'neat', hairC: '#8a868a', iris: '#2a1a10', torso: 'gst3', sleeve: '#f2f0e8', sleeveLen: 1, pants: 'plain', pantsC: '#1e1e24', shoe: '#1a1a1e', moustache: '#5a5a5a' },
  gst4: { h: 1.55, headR: 0.15, eyeK: 1.0, skin: '#e0b48e', hair: 'bob', hairC: '#4a2a1a', iris: '#3a2416', torso: 'gst4', sleeve: '#e86a9a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#fbfbf8', pantsC: '#fbfbf8', shoe: '#e86a9a', thin: 0.9 },
  tanod: { h: 1.7, headR: 0.15, eyeK: 0.9, skin: '#a8704a', hair: 'capR', hairC: '#1a1414', iris: '#2a1a10', torso: 'tanodT', sleeve: '#3a3a40', sleeveLen: 0.35, pants: 'plain', pantsC: '#2a2a30', shoe: '#1a1a1e', belly: 1.04 },
  cusA: { h: 1.66, headR: 0.15, eyeK: 0.94, skin: '#b87a50', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'cusA', sleeve: '#4a9a6a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#5a5a4a', shoe: '#2a6ab0', slipper: true },
  cusB: { h: 1.52, headR: 0.15, eyeK: 0.96, skin: '#c48a5e', hair: 'bun', hairC: '#2a1e1a', iris: '#2a1a10', torso: 'cusB', sleeve: '#f2e6d0', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a3a2a', pantsC: '#5a3a2a', shoe: '#e04a3a', slipper: true, belly: 1.04 },
  kidQ: { h: 1.1, headR: 0.15, eyeK: 1.16, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'kidQ', sleeve: '#f2c230', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a5a8a', shoe: '#e8e030', slipper: true, thin: 0.95 },
});
export { ARMP, EXPR };

// ===== "Kalawang" outfits (all new) =====
const letterJ = (g, x, y, sz, fg, bg) => { g.fillStyle = bg; g.beginPath(); g.arc(x, y, sz * 0.72, 0, 7); g.fill(); g.strokeStyle = fg; g.lineWidth = 4; g.beginPath(); g.arc(x, y, sz * 0.72 - 4, 0, 7); g.stroke(); g.fillStyle = fg; g.font = `bold ${sz}px Arial Black`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('J', x, y + sz * 0.04); };
const zipper = (g, x, h, c = '#1a1a1e') => { g.fillStyle = c; g.fillRect(x - 3, 0, 6, h); g.fillStyle = '#c8ccd2'; g.fillRect(x - 4, 30, 8, 12); };
Object.assign(TEX, {
  // Jun: mustard hoodie, black zipper, "J" patch on the chest, kangaroo pocket, ribbed hem
  junH: () => plainTex('#d8a62a', (g, w, h) => { g.fillStyle = '#c0901e'; g.fillRect(0, h - 24, w, 24); g.fillRect(w * 0.34, h * 0.62, w * 0.32, h * 0.24); g.fillStyle = '#b08418'; g.fillRect(w * 0.34, h * 0.62, w * 0.32, 5);
    zipper(g, w * 0.5, h - 24); letterJ(g, w * 0.62, 78, 40, '#1d1a1e', '#f6efe0'); }),
  // Jun on the climb: grey raincoat hanging open over the hoodie (the J still shows)
  junR: () => plainTex('#7e868e', (g, w, h) => { g.fillStyle = '#d8a62a'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.66, h); g.lineTo(w * 0.34, h); g.fill(); zipper(g, w * 0.5, h);
    g.fillStyle = '#6a7278'; g.fillRect(w * 0.36, 0, 8, h); g.fillRect(w * 0.64 - 8, 0, 8, h); btns(g, w * 0.34, [50, 100, 150, 200], '#2a2a30', 5); letterJ(g, w * 0.57, 70, 30, '#1d1a1e', '#f6efe0');
    g.fillStyle = '#f2e04a'; g.fillRect(0, h * 0.74, w * 0.3, 8); g.fillRect(w * 0.7, h * 0.74, w * 0.3, 8); }),
  // Lolo Ising: faded blue sando under a patched denim overall bib, two straps, brass buttons
  loloI: () => plainTex('#5a86b8', (g, w, h) => { g.fillStyle = '#3a5a8a'; g.fillRect(w * 0.33, h * 0.38, w * 0.34, h * 0.62); g.fillRect(0, h * 0.72, w, h * 0.28);
    g.fillStyle = '#2f4a72'; g.fillRect(w * 0.36, 0, 18, h * 0.4); g.fillRect(w * 0.64 - 18, 0, 18, h * 0.4); btns(g, w * 0.37 + 9, [h * 0.42], '#d8b040', 7); btns(g, w * 0.63 - 9, [h * 0.42], '#d8b040', 7);
    g.fillStyle = '#c8a070'; g.fillRect(w * 0.42, h * 0.55, 34, 26); g.strokeStyle = '#7a5a30'; g.setLineDash([4, 3]); g.lineWidth = 2; g.strokeRect(w * 0.42, h * 0.55, 34, 26); g.setLineDash([]);
    g.fillStyle = '#4a6a9a'; g.fillRect(w * 0.53, h * 0.5, 40, 30); g.strokeStyle = '#d8b040'; g.lineWidth = 2; g.strokeRect(w * 0.53, h * 0.5, 40, 30); g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(w * 0.4, h * 0.85, 14, 8, 0.3, 0, 7); g.fill(); }),
  // Bianca: peach off-shoulder blouse with a ruffle line, small bow
  biancaT: () => plainTex('#f2b49a', (g, w, h) => { g.fillStyle = '#e8b48e'; g.fillRect(0, 0, w, 26); g.fillStyle = '#fbd4c0'; for (let x = 0; x < w; x += 22) { g.beginPath(); g.arc(x + 11, 30, 11, 0, Math.PI); g.fill(); }
    g.fillStyle = '#e0907a'; g.fillRect(0, 40, w, 4); g.fillStyle = '#d87a6a'; g.beginPath(); g.moveTo(w * 0.5, 56); g.lineTo(w * 0.46, 46); g.lineTo(w * 0.46, 66); g.fill(); g.beginPath(); g.moveTo(w * 0.5, 56); g.lineTo(w * 0.54, 46); g.lineTo(w * 0.54, 66); g.fill(); dots(g, w, h, 'rgba(255,255,255,0.35)', 3, 34); }),
  // Lance: black leather jacket open over a white tee, gold chain, zip pocket
  lanceT: () => plainTex('#17171b', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.6, 0); g.lineTo(w * 0.58, h); g.lineTo(w * 0.42, h); g.fill();
    g.strokeStyle = '#e8c040'; g.lineWidth = 5; g.beginPath(); g.arc(w * 0.5, 0, 52, 0.45, Math.PI - 0.45); g.stroke(); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(w * 0.5, 54, 7, 0, 7); g.fill();
    g.fillStyle = '#2a2a30'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.42, 70); g.lineTo(w * 0.39, 70); g.lineTo(w * 0.32, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.64, 0); g.lineTo(w * 0.58, 70); g.lineTo(w * 0.61, 70); g.lineTo(w * 0.68, 0); g.fill();
    g.fillStyle = '#c8ccd2'; g.fillRect(w * 0.24, 120, 40, 4); g.fillRect(w * 0.68, 120, 40, 4); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(w * 0.1, 20, 10, 160); g.fillRect(w * 0.85, 20, 10, 160); }),
  // Kapitana Lorna: red blouse, gold-trimmed white "KAPITANA" sash
  kapT: () => plainTex('#c8283a', (g, w, h) => { collar(g, w, '#a81e2e', 36); g.save(); g.translate(w * 0.5, h * 0.5); g.rotate(-0.55); g.fillStyle = '#fbf8ee'; g.fillRect(-w * 0.6, -18, w * 1.2, 36); g.fillStyle = '#e8c040'; g.fillRect(-w * 0.6, -18, w * 1.2, 4); g.fillRect(-w * 0.6, 14, w * 1.2, 4);
    g.fillStyle = '#1f3f8a'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KAPITANA', 0, 1); g.restore(); }),
  // school guard: navy polo, yellow badge, epaulettes
  guardK: () => plainTex('#1f2f5a', (g, w, h) => { collar(g, w, '#16224a', 40); btns(g, w * 0.5, [56, 90, 124], '#d8dce4', 4); g.fillStyle = '#e8c040'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 8 : 16, a = k * Math.PI / 5; g.lineTo(w * 0.63 + r * Math.sin(a), 70 - r * Math.cos(a)); } g.fill();
    g.fillStyle = '#e8c040'; g.fillRect(w * 0.06, 8, 40, 8); g.fillRect(w * 0.86, 8, 40, 8); }),
  // students: green campus polo; lavender striped top
  stuA: () => plainTex('#3a8a5a', (g, w, h) => { collar(g, w, '#2a6a44', 40); btns(g, w * 0.5, [50, 80], '#f2f2ea', 4); g.fillStyle = '#f2f2ea'; g.fillRect(w * 0.6, 66, 30, 18); }),
  stuB: () => plainTex('#c4b0e8', (g, w, h) => { for (let y = 0; y < h; y += 26) { g.fillStyle = '#fbfaf6'; g.fillRect(0, y, w, 8); } g.fillStyle = '#a890d0'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  // sitio folk: faded red tee with a pocket; yellow floral duster; brown checked polo
  vilA: () => plainTex('#b8483a', (g, w, h) => { g.fillStyle = '#a03a2e'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillRect(w * 0.6, 64, 36, 36); g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 60; i++) g.fillRect(Math.random() * w, Math.random() * h, 5, 2); }),
  vilB: () => plainTex('#f2d25a', (g, w, h) => { flowers(g, w, h, '#e8607a', 34); g.fillStyle = '#fbfaf2'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); }),
  vilC: () => plainTex('#8a6a4a', (g, w, h) => { plaid(g, w, h, '#5a4430', '#e8d8b0'); collar(g, w, '#6a5038', 38); btns(g, w * 0.5, [50, 90, 130], '#e8d8b0', 4); }),
  // kids: orange tee with a star; pink dress with white dots; blue striped tee
  kidA: () => plainTex('#f2862a', (g, w, h) => { g.fillStyle = '#fbf6e0'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 10 : 24, a = k * Math.PI / 5; g.lineTo(w * 0.5 + r * Math.sin(a), 90 - r * Math.cos(a)); } g.fill(); }),
  kidB: () => plainTex('#f28ab0', (g, w, h) => { dots(g, w, h, '#fbfbf8', 5, 30); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  kidC: () => plainTex('#3a7ad0', (g, w, h) => { for (let y = 10; y < h; y += 30) { g.fillStyle = '#f2f6fb'; g.fillRect(0, y, w, 10); } }),
});
HAIR.bunL = (head, r, mat) => { HAIR.pony(head, r, mat); };
const JN = { h: 1.72, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.98, skin: '#b47a50', hair: 'messy', hairC: '#16120f', iris: '#2a1a10', thin: 0.95 };
Object.assign(DEFS, {
  jun: { ...JN, torso: 'junH', sleeve: '#d8a62a', sleeveLen: 1, pants: 'jeans', pantsC: '#4a6a90', shoe: '#3a9a4a', slipper: true, hood: '#c8961e' },
  junR: { ...JN, torso: 'junR', sleeve: '#7e868e', sleeveLen: 1, pants: 'jeans', pantsC: '#4a6a90', shoe: '#3a9a4a', slipper: true, hood: '#6a7278', goggles: true },
  lolo: { h: 1.6, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.84, skin: '#9a6440', hair: 'neat', hairC: '#e8e6e2', iris: '#2a1a10', torso: 'loloI', sleeve: '#9a6440', sleeveLen: 0.05, pants: 'jeans', pantsC: '#3a5a8a', shoe: '#3a2a1e', moustache: '#f2f0ea', neckGog: true, belly: 1.04, browK: 1.2 },
  bianca: { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.02, skin: '#e0b490', hair: 'pony', hairC: '#3a2018', iris: '#3a2416', torso: 'biancaT', sleeve: '#e0b490', sleeveLen: 0.3, pants: 'skirt', skirtC: '#fbfaf6', pantsC: '#fbfaf6', shoe: '#fbfbf8', earring: true, thin: 0.88 },
  lance: { h: 1.76, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.92, skin: '#e0b48e', hair: 'neat', hairC: '#2a1a14', iris: '#2a1a10', torso: 'lanceT', sleeve: '#17171b', sleeveLen: 1, pants: 'plain', pantsC: '#1e1e24', shoe: '#fbfbf8', watch: true, shades: true, thin: 0.97 },
  lanceN: { h: 1.76, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.92, skin: '#e0b48e', hair: 'neat', hairC: '#2a1a14', iris: '#2a1a10', torso: 'lanceT', sleeve: '#17171b', sleeveLen: 1, pants: 'plain', pantsC: '#1e1e24', shoe: '#6a4a2a', watch: true, thin: 0.97 },
  kapitana: { h: 1.55, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#b8845a', hair: 'bun', hairC: '#2a2226', iris: '#2a1a10', torso: 'kapT', sleeve: '#c8283a', sleeveLen: 0.4, pants: 'plain', pantsC: '#2a2a34', shoe: '#e8c230', earring: true, belly: 1.06 },
  guardK: { h: 1.68, headR: 0.15, eyeK: 0.88, skin: '#a8704a', hair: 'cap', hairC: '#1a1414', iris: '#2a1a10', torso: 'guardK', sleeve: '#1f2f5a', sleeveLen: 0.4, pants: 'slacks', pantsC: '#16182a', shoe: '#111', belly: 1.05 },
  stuA: { h: 1.7, headR: 0.15, eyeK: 0.98, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'stuA', sleeve: '#3a8a5a', sleeveLen: 0.35, pants: 'plain', pantsC: '#d8ccb0', shoe: '#1a1a1e', thin: 0.94 },
  stuB: { h: 1.58, headR: 0.15, eyeK: 1.02, skin: '#d8a67c', hair: 'bob', hairC: '#2a1a14', iris: '#3a2416', torso: 'stuB', sleeve: '#c4b0e8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2f4a6e', shoe: '#e8508a', thin: 0.9 },
  vilA: { h: 1.66, headR: 0.15, eyeK: 0.9, skin: '#9a6440', hair: 'capP', hairC: '#1a1414', iris: '#2a1a10', torso: 'vilA', sleeve: '#b8483a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#5a5a4a', shoe: '#2a6ab0', slipper: true },
  vilB: { h: 1.54, headR: 0.15, eyeK: 0.94, skin: '#b87a50', hair: 'bun', hairC: '#2a1e1a', iris: '#2a1a10', torso: 'vilB', sleeve: '#f2d25a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f2d25a', pantsC: '#f2d25a', shoe: '#e04a3a', slipper: true, belly: 1.06 },
  vilC: { h: 1.62, headR: 0.15, eyeK: 0.86, skin: '#a86c44', hair: 'neat', hairC: '#9a969a', iris: '#2a1a10', torso: 'vilC', sleeve: '#8a6a4a', sleeveLen: 0.4, pants: 'plain', pantsC: '#4a4a40', shoe: '#3a2a1e', slipper: true },
  kidA: { h: 1.08, headR: 0.15, eyeK: 1.16, skin: '#b87a50', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'kidA', sleeve: '#f2862a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a5a8a', shoe: '#e8e030', slipper: true, thin: 0.95 },
  kidB: { h: 1.02, headR: 0.15, eyeK: 1.2, skin: '#c48a5e', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'kidB', sleeve: '#f28ab0', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f28ab0', pantsC: '#f28ab0', shoe: '#fbfbf8', slipper: true, thin: 0.95 },
  kidC: { h: 1.14, headR: 0.15, eyeK: 1.14, skin: '#9a6440', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'kidC', sleeve: '#3a7ad0', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3a30', shoe: '#e04a3a', slipper: true, thin: 0.95 },
});

// ===== "Sangla" revision: market vendors, more shoppers and party guests =====
Object.assign(TEX, {
  vnd1: () => plainTex('#e86a3a', (g, w, h) => { flowers(g, w, h, '#fbe0a0', 30); g.fillStyle = '#fbf6e0'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); }),
  vnd2: () => plainTex('#f2f0e6', (g, w, h) => { g.fillStyle = '#2a7a4a'; for (let y = 0; y < h; y += 30) g.fillRect(0, y, w, 6); collar(g, w, '#e8e4d8', 34); }),
  shp4: () => plainTex('#2a9a9a', (g, w, h) => { collar(g, w, '#1f7a7a', 34); btns(g, w * 0.5, [50, 90, 130], '#fbfbf8', 4); }),
  shp5: () => plainTex('#f2b8c8', (g, w, h) => { dots(g, w, h, '#fbfbf8', 5, 28); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  gst5: () => plainTex('#5a3a8a', (g, w, h) => { collar(g, w, '#4a2a7a', 36); btns(g, w * 0.5, [50, 90, 130], '#f2d24a', 4); }),
  gst6: () => plainTex('#f2d24a', (g, w, h) => { flowers(g, w, h, '#e8607a', 30); }),
  gst7: () => plainTex('#3a5a3a', (g, w, h) => { plaid(g, w, h, '#2a4a2a', '#c8d8a0'); collar(g, w, '#2a4a2a', 34); }),
  gst8: () => plainTex('#e8e0f2', (g, w, h) => { dots(g, w, h, '#8a6ab8', 4, 26); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  gst9: () => plainTex('#c86a2a', (g, w, h) => { collar(g, w, '#a85a1a', 36); g.fillStyle = '#fbf6e0'; g.fillRect(w * 0.47, 30, 10, h); }),
});
Object.assign(DEFS, {
  vnd1: { h: 1.52, headR: 0.155, eyeK: 0.92, skin: '#b87a50', hair: 'bun', hairC: '#3a2a22', iris: '#2a1a10', torso: 'vnd1', sleeve: '#e86a3a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a4a6a', pantsC: '#5a4a6a', shoe: '#e8c040', slipper: true, apron: 'apronCr', apronTie: '#c8402a', earring: true, belly: 1.06 },
  vnd2: { h: 1.66, headR: 0.15, eyeK: 0.9, skin: '#9a6440', hair: 'cap', hairC: '#1a1414', iris: '#2a1a10', torso: 'vnd2', sleeve: '#f2f0e6', sleeveLen: 0.35, pants: 'shorts', pantsC: '#4a4a3a', shoe: '#2a6ab0', slipper: true, belly: 1.04 },
  shp4: { h: 1.72, headR: 0.15, eyeK: 0.94, skin: '#c48a5e', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'shp4', sleeve: '#2a9a9a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2f4a6e', shoe: '#2a2a2e' },
  shp5: { h: 1.56, headR: 0.15, eyeK: 1.0, skin: '#e0b090', hair: 'pony', hairC: '#3a2418', iris: '#3a2416', torso: 'shp5', sleeve: '#f2b8c8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a2a3a', pantsC: '#2a2a3a', shoe: '#fbfbf8', earring: true },
  gst5: { h: 1.7, headR: 0.15, eyeK: 0.92, skin: '#b87a50', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'gst5', sleeve: '#5a3a8a', sleeveLen: 0.35, pants: 'plain', pantsC: '#2a2a30', shoe: '#2a1a1a' },
  gst6: { h: 1.52, headR: 0.15, eyeK: 0.96, skin: '#c48a5e', hair: 'curls', hairC: '#2a1a14', iris: '#2a1a10', torso: 'gst6', sleeve: '#f2d24a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a6a5a', pantsC: '#2a6a5a', shoe: '#fbfbf8', earring: true },
  gst7: { h: 1.66, headR: 0.15, eyeK: 0.9, skin: '#a8704a', hair: 'neat', hairC: '#6a6466', iris: '#2a1a10', torso: 'gst7', sleeve: '#3a5a3a', sleeveLen: 0.35, pants: 'plain', pantsC: '#3a3a2a', shoe: '#2a1a1a', moustache: "#1a1210" },
  gst8: { h: 1.54, headR: 0.15, eyeK: 1.0, skin: '#d8a67c', hair: 'bob', hairC: '#1a1210', iris: '#3a2416', torso: 'gst8', sleeve: '#e8e0f2', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a3a8a', pantsC: '#5a3a8a', shoe: '#c8384a', earring: true },
  gst9: { h: 1.7, headR: 0.15, eyeK: 0.94, skin: '#c98a5e', hair: 'messy', hairC: '#1a1210', iris: '#2a1a10', torso: 'gst9', sleeve: '#c86a2a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#fbfbf8' },
});

// ===== "Sa Akin Nagtagal, Sa Iba Ikinasal": all new outfits =====
// John's monogram: a small gold "J" in a ring (chest, every outfit)
const monoJ = (g, x, y, s, fg = '#f2d27a', bg = '#1d2a55') => { g.save(); g.fillStyle = bg; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = fg; g.lineWidth = s * 0.14; g.beginPath(); g.arc(x, y, s * 0.82, 0, 7); g.stroke();
  g.fillStyle = fg; g.font = `bold ${s * 1.25}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('J', x, y + s * 0.06); g.restore(); };
// barong tagalog: sheer ivory pina with an embroidered front panel and a pleated hem band
const barong = (g, w, h, base, thread) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = thread; g.lineWidth = 2;
  for (let x = w * 0.36; x <= w * 0.64; x += 14) { g.beginPath(); for (let y = 30; y < h - 20; y += 6) g.lineTo(x + 4 * Math.sin(y * 0.15 + x), y); g.stroke(); }
  for (let y = 40; y < h - 30; y += 34) for (const s of [-1, 1]) { const cx = w * 0.5 + s * w * 0.2; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047; g.moveTo(cx, y); g.lineTo(cx + 10 * Math.cos(a), y + 10 * Math.sin(a)); } g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.05)'; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1, h); g.fillStyle = thread; g.fillRect(0, h - 22, w, 4);
  g.fillStyle = base; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 22); g.lineTo(w * 0.6, 0); g.fill(); g.strokeStyle = thread; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 22); g.lineTo(w * 0.6, 0); g.stroke();
  btns(g, w * 0.5, [40, 70, 100], '#e8d8a8', 4); };
HAIR.veil = (head, r, mat) => { HAIR.bun(head, r, mat); const vm = toon('#fbfbf8', null, { transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  const v = new THREE.Mesh(new THREE.ConeGeometry(r * 1.5, r * 5.2, 24, 1, true, Math.PI * 0.6, Math.PI * 0.8), vm); v.position.set(0, -r * 1.7, -r * 0.75); v.rotation.set(-0.08, Math.PI, 0); head.add(v);
  for (let k = 0; k < 9; k++) { const a = -1.1 + k * 0.275; mesh(new THREE.SphereGeometry(r * 0.1, 10, 8), toon('#fbf6ee'), head, [Math.sin(a) * r * 0.95, r * 0.72 + Math.cos(a) * r * 0.12, -r * 0.35 + Math.cos(a) * r * 0.2]); } };
Object.assign(TEX, {
  // John: college (white tee + open blue flannel), seaman (white uniform shirt, epaulettes, ID), homecoming (olive field jacket), home (grey henley), barong
  johnC: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#2f5aa0'; g.fillRect(0, 0, w * 0.32, h); g.fillRect(w * 0.68, 0, w * 0.32, h); plaid(g, w * 0.32, h, '#1f3f7a', '#8ab0e8');
    g.save(); g.translate(w * 0.68, 0); plaid(g, w * 0.32, h, '#1f3f7a', '#8ab0e8'); g.restore(); g.fillStyle = '#e8e8e2'; g.beginPath(); g.ellipse(w * 0.5, 0, 40, 20, 0, 0, Math.PI); g.fill(); monoJ(g, w * 0.56, 80, 22); }),
  johnS: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#e8e8e2', 42); btns(g, w * 0.5, [50, 90, 130, 170], '#c8a040', 5); g.fillStyle = '#1d2a55'; g.fillRect(w * 0.04, 0, w * 0.16, 16); g.fillRect(w * 0.8, 0, w * 0.16, 16);
    g.fillStyle = '#c8a040'; for (const x of [w * 0.06, w * 0.82]) for (let k = 0; k < 2; k++) g.fillRect(x + k * 14, 4, 8, 8); g.fillStyle = '#d8e8f8'; g.fillRect(w * 0.6, 60, 54, 34); g.fillStyle = '#2a4a8a'; g.fillRect(w * 0.6, 60, 54, 8); monoJ(g, w * 0.38, 76, 20); }),
  johnJ: () => plainTex('#6a7448', (g, w, h) => { zipper(g, w * 0.5, h, '#3a4028'); for (const s of [-1, 1]) { g.fillStyle = '#5a6438'; g.fillRect(w * 0.5 + s * 60 - 30, 70, 60, 50); g.fillStyle = '#4a5430'; g.fillRect(w * 0.5 + s * 60 - 30, 70, 60, 10); }
    g.fillStyle = '#e8e4d8'; g.beginPath(); g.ellipse(w * 0.5, 0, 36, 18, 0, 0, Math.PI); g.fill(); monoJ(g, w * 0.66, 40, 16); }),
  johnH: () => plainTex('#8a8e96', (g, w, h) => { g.fillStyle = '#7a7e86'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); btns(g, w * 0.5, [34, 58, 82], '#e8e4d8', 4); g.fillStyle = '#6a6e76'; g.fillRect(0, h - 18, w, 18); monoJ(g, w * 0.64, 90, 20); }),
  johnB: () => plainTex('#f6f0dc', (g, w, h) => { barong(g, w, h, '#f6f0dc', 'rgba(170,140,80,0.55)'); monoJ(g, w * 0.66, 70, 14, '#f2d27a', '#8a6a2a'); }),
  // Kate: college (sunflower blouse, white collar), date (red wrap dress), home (oatmeal cardigan over a rose top), the gown (lace)
  kateC: () => plainTex('#f2c84a', (g, w, h) => { flowers(g, w, h, '#fbf6e6', 34); g.fillStyle = '#fbfbf8'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * 0.5 + s * 28, 4, 32, 20, s * 0.3, 0, Math.PI * 2); g.fill(); } btns(g, w * 0.5, [40, 76, 112], '#e8a030', 4); }),
  kateD: () => plainTex('#c8243a', (g, w, h) => { g.fillStyle = '#a81a2e'; g.beginPath(); g.moveTo(w * 0.34, 0); g.lineTo(w * 0.64, h); g.lineTo(w * 0.7, h); g.lineTo(w * 0.4, 0); g.fill(); g.fillStyle = '#f2d27a'; g.beginPath(); g.arc(w * 0.5, 44, 7, 0, 7); g.fill(); g.fillStyle = '#e8d8c8'; g.fillRect(0, h * 0.7, w, 10); }),
  kateR: () => plainTex('#e8a0a8', (g, w, h) => { g.fillStyle = '#e0d0b4'; g.fillRect(0, 0, w * 0.34, h); g.fillRect(w * 0.66, 0, w * 0.34, h); g.fillStyle = '#d0c0a0'; for (let y = 0; y < h; y += 10) { g.fillRect(0, y, w * 0.34, 2); g.fillRect(w * 0.66, y, w * 0.34, 2); }
    btns(g, w * 0.33, [50, 100, 150], '#8a6a4a', 5); g.fillStyle = '#d88a94'; g.beginPath(); g.ellipse(w * 0.5, 0, 40, 20, 0, 0, Math.PI); g.fill(); }),
  kateG: () => plainTex('#fbf8f2', (g, w, h) => { g.strokeStyle = 'rgba(200,180,150,0.6)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 3, 0, 7); g.stroke(); }
    g.fillStyle = '#efe2c8'; g.fillRect(0, h * 0.62, w, 10); lace(g, 0, w, 4, 7, '#f2e6c8'); g.fillStyle = '#f2e6c8'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(w * 0.38 + k * 18, h * 0.66, 5, 0, 7); g.fill(); } }),
  // Mike: college (green varsity jacket over a white tee), court (black-and-yellow tee, number 7), the white envelope night (navy polo), groom barong (cream with gold thread)
  mikeC: () => plainTex('#2a7a4a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.36, 0, w * 0.28, h); g.fillStyle = '#e8e8e2'; g.beginPath(); g.ellipse(w * 0.5, 0, 36, 16, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2f0e0'; for (const x of [w * 0.36, w * 0.64 - 8]) g.fillRect(x, 0, 8, h);
    g.fillStyle = '#f2d24a'; g.font = 'bold 60px Georgia'; g.textAlign = 'center'; g.fillText('M', w * 0.22, 120); g.fillStyle = '#1f5a36'; for (let y = h - 24; y < h; y += 8) g.fillRect(0, y, w, 4); }),
  mikeJ: () => plainTex('#1e1e22', (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, 10); g.fillRect(w * 0.08, 0, 10, h); g.fillRect(w * 0.9, 0, 10, h); g.fillStyle = '#f2c230'; g.font = 'bold 110px Arial Black'; g.textAlign = 'center'; g.fillText('7', w * 0.5, 170);
    g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 22, 0, 0, Math.PI); g.fill(); }),
  mikeH: () => plainTex('#22305e', (g, w, h) => { collar(g, w, '#1a2650', 40); btns(g, w * 0.5, [50, 84], '#e8e4d8', 4); g.fillStyle = '#f2f0e6'; g.fillRect(w * 0.38, 8, w * 0.24, 4); g.fillStyle = '#1a2650'; g.fillRect(w * 0.6, 70, 36, 40); }),
  mikeB: () => plainTex('#f2e8cc', (g, w, h) => { barong(g, w, h, '#f2e8cc', 'rgba(200,160,64,0.75)'); g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(w * 0.68, 60, 12, 0, 7); g.fill(); g.fillStyle = '#4a8a4a'; g.fillRect(w * 0.68 - 2, 70, 4, 22); }),
  // Mang Rudy: hospital gown (pale blue, tiny diamonds), wedding barong (ecru)
  rudyP: () => plainTex('#bcd8ea', (g, w, h) => { g.fillStyle = '#8ab0d0'; for (let y = 16; y < h; y += 30) for (let x = ((y / 30) % 2) * 15; x < w; x += 30) { g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y); g.lineTo(x, y + 5); g.lineTo(x - 5, y); g.fill(); } g.fillStyle = '#a8c8e0'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  rudyB: () => plainTex('#e8dcc0', (g, w, h) => barong(g, w, h, '#e8dcc0', 'rgba(150,120,70,0.55)')),
  // the priest (white alb, green stole with gold crosses); Bea (dusty-rose bridesmaid dress, sweetheart neck); the ship officer; the waiter
  pari: () => plainTex('#fbfbf6', (g, w, h) => { g.fillStyle = '#2a7a4a'; for (const s of [-1, 1]) g.fillRect(w * 0.5 + s * 36 - 16, 0, 32, h); g.fillStyle = '#e8c040'; for (const s of [-1, 1]) for (const y of [70, 170]) { g.fillRect(w * 0.5 + s * 36 - 3, y - 12, 6, 24); g.fillRect(w * 0.5 + s * 36 - 10, y - 4, 20, 6); }
    g.fillStyle = '#e8e8e0'; g.fillRect(0, h * 0.55, w, 8); }),
  beaB: () => plainTex('#d8a0a8', (g, w, h) => { g.fillStyle = '#e8b8c0'; for (const s of [-1, 1]) { g.beginPath(); g.arc(w * 0.5 + s * 24, 0, 30, 0, Math.PI); g.fill(); } g.fillStyle = '#c88a94'; g.fillRect(0, h * 0.6, w, 14); g.fillStyle = '#f6e6c8'; g.beginPath(); g.arc(w * 0.66, h * 0.62, 10, 0, 7); g.fill(); }),
  kap: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#e8e8e2', 40); btns(g, w * 0.5, [50, 90, 130], '#c8a040', 5); g.fillStyle = '#1d2a55'; g.fillRect(w * 0.04, 0, w * 0.16, 16); g.fillRect(w * 0.8, 0, w * 0.16, 16); g.fillStyle = '#c8a040'; for (const x of [w * 0.05, w * 0.81]) for (let k = 0; k < 4; k++) g.fillRect(x + k * 14, 4, 8, 8);
    g.fillStyle = '#c8a040'; g.fillRect(w * 0.24, 60, 40, 10); g.fillRect(w * 0.24, 74, 40, 4); }),
  wtr: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#1a1a1e'; g.fillRect(0, 0, w * 0.36, h); g.fillRect(w * 0.64, 0, w * 0.36, h); g.fillStyle = '#7a1a2a'; g.beginPath(); g.moveTo(w * 0.44, 10); g.lineTo(w * 0.56, 10); g.lineTo(w * 0.5, 22); g.fill(); g.fillRect(w * 0.44, 4, w * 0.12, 10); }),
  // enrollment line students + wedding guests
  stu1: () => plainTex('#e8603a', (g, w, h) => { g.fillStyle = '#fbf6e6'; g.font = 'bold 44px Arial Black'; g.textAlign = 'center'; g.fillText('2018', w * 0.5, 120); g.fillStyle = '#c84a2a'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); }),
  stu2: () => plainTex('#7ac0d8', (g, w, h) => { for (let y = 0; y < h; y += 30) { g.fillStyle = '#fbfbf8'; g.fillRect(0, y, w, 10); } collar(g, w, '#5aa0b8', 34); }),
  stu3: () => plainTex('#8a5ab8', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2d24a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(w * 0.3 + k * 50, 110 + (k % 2) * 30, 12, 0, 7); g.fill(); } }),
  stu4: () => plainTex('#3a4a5a', (g, w, h) => { zipper(g, w * 0.5, h, '#22303e'); g.fillStyle = '#e8e4d8'; g.fillRect(0, 60, w, 8); }),
  gw1: () => plainTex('#2a4a7a', (g, w, h) => { collar(g, w, '#1f3a64', 40); g.fillStyle = '#c8a040'; g.beginPath(); g.moveTo(w * 0.47, 36); g.lineTo(w * 0.53, 36); g.lineTo(w * 0.55, h * 0.7); g.lineTo(w * 0.5, h * 0.78); g.lineTo(w * 0.45, h * 0.7); g.fill(); }),
  gw2: () => plainTex('#e8b0c8', (g, w, h) => { flowers(g, w, h, '#fbfbf8', 30); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); }),
  gw3: () => plainTex('#f2eee0', (g, w, h) => barong(g, w, h, '#f2eee0', 'rgba(120,120,110,0.4)')),
  gw4: () => plainTex('#2a8a7a', (g, w, h) => { g.fillStyle = '#227a6a'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.64, 0); g.fill(); dots(g, w, h, '#a8e0d4', 3, 22); }),
  gw5: () => plainTex('#5a3a2a', (g, w, h) => { collar(g, w, '#4a2e20', 38); btns(g, w * 0.5, [50, 90, 130], '#e8d8b0', 4); g.fillStyle = '#e8d8b0'; g.fillRect(w * 0.6, 64, 30, 6); }),
  gw6: () => plainTex('#f2d8a0', (g, w, h) => { g.fillStyle = '#e8c070'; for (let y = 0; y < h; y += 24) g.fillRect(0, y, w, 6); g.fillStyle = '#fbf6e8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  crew: () => plainTex('#e8602a', (g, w, h) => { zipper(g, w * 0.5, h, '#b84a1e'); g.fillStyle = '#e8f0a0'; g.fillRect(0, h * 0.55, w, 12); g.fillStyle = '#1d2a55'; g.fillRect(w * 0.62, 50, 50, 26); }),
});
const JHN = { h: 1.74, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.96, skin: '#c48a5e', hair: 'neat', hairC: '#16120f', iris: '#2a1a10', thin: 0.96 };
const KTE = { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, skin: '#e0b090', hair: 'pony', hairC: '#3a2216', iris: '#3a2416', earring: true, earringC: '#fbf6ee', thin: 0.88 };
const MKE = { h: 1.76, headR: 0.15, headS: [0.95, 1.06, 1], eyeK: 0.92, skin: '#b07850', hair: 'messy', hairC: '#120e0c', iris: '#2a1a10', thin: 0.97 };
const RDY = { h: 1.62, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.84, skin: '#a8704a', hair: 'neat', hairC: '#d8d4d0', iris: '#2a1a10', moustache: '#c8c4c0', belly: 1.06 };
Object.assign(DEFS, {
  john: { ...JHN, torso: 'johnC', sleeve: '#2f5aa0', sleeveLen: 0.45, pants: 'jeans', pantsC: '#3a5478', shoe: '#fbfbf8' },
  johnS: { ...JHN, torso: 'johnS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'plain', pantsC: '#1d2a55', shoe: '#1a1a1e', watch: true },
  johnJ: { ...JHN, torso: 'johnJ', sleeve: '#6a7448', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3a52', shoe: '#5a3a24', watch: true },
  johnH: { ...JHN, torso: 'johnH', sleeve: '#8a8e96', sleeveLen: 0.6, pants: 'plain', pantsC: '#3a3a40', shoe: '#2a6ab0', slipper: true },
  johnB: { ...JHN, torso: 'johnB', sleeve: '#f6f0dc', sleeveLen: 1, pants: 'plain', pantsC: '#16161a', shoe: '#1a1210', watch: true },
  kate: { ...KTE, torso: 'kateC', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a82b8', pantsC: '#5a82b8', shoe: '#fbfbf8' },
  kateD: { ...KTE, hair: 'curls', torso: 'kateD', sleeve: '#c8243a', sleeveLen: 0.2, pants: 'skirt', skirtC: '#c8243a', pantsC: '#c8243a', shoe: '#e8d8c8', pearls: true },
  kateR: { ...KTE, hair: 'bun', torso: 'kateR', sleeve: '#e0d0b4', sleeveLen: 1, pants: 'plain', pantsC: '#5a4a5a', shoe: '#e8a0a8', slipper: true },
  kateG: { ...KTE, hair: 'veil', torso: 'kateG', sleeve: '#fbf8f2', sleeveLen: 0.35, pants: 'skirt', skirtC: '#fbf8f2', pantsC: '#fbf8f2', shoe: '#f2e6d8', gown: true, pearls: true },
  mike: { ...MKE, torso: 'mikeC', sleeve: '#2a7a4a', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3a52', shoe: '#e8e4d8' },
  mikeJ: { ...MKE, torso: 'mikeJ', sleeve: '#1e1e22', sleeveLen: 0.25, pants: 'shorts', pantsC: '#2a2a30', shoe: '#f2c230' },
  mikeH: { ...MKE, torso: 'mikeH', sleeve: '#22305e', sleeveLen: 0.35, pants: 'plain', pantsC: '#c8b48a', shoe: '#5a3a24', watch: true },
  mikeB: { ...MKE, hair: 'neat', torso: 'mikeB', sleeve: '#f2e8cc', sleeveLen: 1, pants: 'plain', pantsC: '#16161a', shoe: '#1a1210', watch: true },
  rudy: { ...RDY, torso: 'rudyP', sleeve: '#bcd8ea', sleeveLen: 0.3, pants: 'plain', pantsC: '#bcd8ea', shoe: '#c8c4c0', slipper: true },
  rudyB: { ...RDY, torso: 'rudyB', sleeve: '#e8dcc0', sleeveLen: 1, pants: 'plain', pantsC: '#2a2a30', shoe: '#1a1210', glasses: true },
  pari: { h: 1.68, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.86, skin: '#b87a50', hair: 'neat', hairC: '#5a5458', iris: '#2a1a10', torso: 'pari', sleeve: '#fbfbf6', sleeveLen: 1, pants: 'skirt', skirtC: '#fbfbf6', pantsC: '#fbfbf6', shoe: '#1a1a1e', gown: true, glasses: true },
  bea: { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.06, skin: '#d8a67c', hair: 'curls', hairC: '#2a1a14', iris: '#3a2416', torso: 'beaB', sleeve: '#d8a67c', sleeveLen: 0.05, pants: 'skirt', skirtC: '#d8a0a8', pantsC: '#d8a0a8', shoe: '#f2d27a', gown: true, earring: true, headband: '#f6e6c8', thin: 0.88 },
  kap: { h: 1.72, headR: 0.155, eyeK: 0.88, skin: '#c48a5e', hair: 'capW', hairC: '#3a3438', iris: '#2a1a10', torso: 'kap', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'plain', pantsC: '#1d2a55', shoe: '#1a1a1e', moustache: '#3a3438', belly: 1.05 },
  wtr: { h: 1.68, headR: 0.15, eyeK: 0.94, skin: '#b87a50', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'wtr', sleeve: '#fbfbf8', sleeveLen: 1, pants: 'plain', pantsC: '#1a1a1e', shoe: '#1a1a1e' },
  crew: { h: 1.7, headR: 0.15, eyeK: 0.92, skin: '#a8704a', hair: 'capR', hairC: '#1a1414', iris: '#2a1a10', torso: 'crew', sleeve: '#e8602a', sleeveLen: 1, pants: 'plain', pantsC: '#e8602a', shoe: '#2a2a2e' },
  stu1: { h: 1.7, headR: 0.15, eyeK: 0.98, skin: '#c48a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'stu1', sleeve: '#e8603a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2f4a6e', shoe: '#fbfbf8' },
  stu2: { h: 1.57, headR: 0.15, eyeK: 1.02, skin: '#e0b090', hair: 'bob', hairC: '#2a1a14', iris: '#3a2416', torso: 'stu2', sleeve: '#7ac0d8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a2a3a', pantsC: '#2a2a3a', shoe: '#1a1a1e', earring: true, thin: 0.9 },
  stu3: { h: 1.6, headR: 0.15, eyeK: 1.0, skin: '#b87a50', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'stu3', sleeve: '#8a5ab8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#4a6a90', shoe: '#e8508a', thin: 0.9 },
  stu4: { h: 1.73, headR: 0.15, eyeK: 0.92, skin: '#a8704a', hair: 'cap', hairC: '#1a1414', iris: '#2a1a10', torso: 'stu4', sleeve: '#3a4a5a', sleeveLen: 1, pants: 'plain', pantsC: '#c8b48a', shoe: '#2a2a2e' },
  gw1: { h: 1.7, headR: 0.15, eyeK: 0.9, skin: '#a8704a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'gw1', sleeve: '#2a4a7a', sleeveLen: 1, pants: 'plain', pantsC: '#1e1e26', shoe: '#2a1a1a' },
  gw2: { h: 1.55, headR: 0.15, eyeK: 0.98, skin: '#d29a70', hair: 'bun', hairC: '#2a1e1a', iris: '#2a1a10', torso: 'gw2', sleeve: '#e8b0c8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#8a3a5a', pantsC: '#8a3a5a', shoe: '#fbfbf8', earring: true },
  gw3: { h: 1.66, headR: 0.15, eyeK: 0.86, skin: '#9a6440', hair: 'neat', hairC: '#8a868a', iris: '#2a1a10', torso: 'gw3', sleeve: '#f2eee0', sleeveLen: 1, pants: 'plain', pantsC: '#1e1e24', shoe: '#1a1a1e', moustache: '#5a5a5a' },
  gw4: { h: 1.56, headR: 0.15, eyeK: 1.0, skin: '#e0b48e', hair: 'bob', hairC: '#4a2a1a', iris: '#3a2416', torso: 'gw4', sleeve: '#2a8a7a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a8a7a', pantsC: '#2a8a7a', shoe: '#c8a040', thin: 0.9 },
  gw5: { h: 1.72, headR: 0.15, eyeK: 0.94, skin: '#c98a5e', hair: 'messy', hairC: '#1a1210', iris: '#2a1a10', torso: 'gw5', sleeve: '#5a3a2a', sleeveLen: 1, pants: 'plain', pantsC: '#2a2a30', shoe: '#2a1a1a' },
  gw6: { h: 1.52, headR: 0.155, eyeK: 0.9, skin: '#b8845a', hair: 'curls', hairC: '#6a6266', iris: '#2a1a10', torso: 'gw6', sleeve: '#f2d8a0', sleeveLen: 0.4, pants: 'skirt', skirtC: '#6a4a2a', pantsC: '#6a4a2a', shoe: '#5a3a2a', glasses: true, belly: 1.05 },
});

// ===== "Pinatawad Niya Ako": all new outfits =====
// Kevin's monogram: a white "K" in a teal ring (chest, every outfit)
const monoK = (g, x, y, s, fg = '#fbfbf8', bg = '#1f7a7a') => { g.save(); g.fillStyle = bg; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = fg; g.lineWidth = s * 0.14; g.beginPath(); g.arc(x, y, s * 0.82, 0, 7); g.stroke();
  g.fillStyle = fg; g.font = `bold ${s * 1.2}px Arial Black`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('K', x, y + s * 0.06); g.restore(); };
const snow = (g, x, y, r, c) => { g.save(); g.strokeStyle = c; g.lineWidth = Math.max(2, r * 0.18); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } g.restore(); };
const knit = (g, w, h, c) => { g.strokeStyle = c; g.lineWidth = 2; for (let x = 0; x < w; x += 12) for (let y = 0; y < h; y += 10) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 8); g.lineTo(x + 12, y); g.stroke(); } };
HAIR.santa = (head, r, mat) => { HAIR.neat(head, r, mat); const red = toon('#d0202a'), wh = toon('#fbfbf6');
  const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.95, r * 1.5, 20), red); c.position.set(0, r * 1.25, -r * 0.1); c.rotation.set(-0.35, 0, 0.25); head.add(c);
  const t = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, r * 0.16, 8, 24), wh); t.rotation.x = Math.PI / 2 - 0.12; t.position.set(0, r * 0.62, -r * 0.05); head.add(t);
  const pm = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 12, 8), wh); pm.position.set(r * 0.42, r * 1.85, -r * 0.6); head.add(pm); };
Object.assign(TEX, {
  // Kevin: home (sage tee, ringer collar, pocket), office (pale-blue shirt, navy tie, ID lanyard), Christmas party (burgundy snowflake sweater over a shirt collar),
  // the dark months (charcoal zip hoodie), a year later (navy bomber over a white tee)
  kevH: () => plainTex('#8aa884', (g, w, h) => { g.fillStyle = '#5a7a56'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#7a9874'; g.fillRect(w * 0.58, 70, 46, 44); g.fillStyle = '#5a7a56'; g.fillRect(w * 0.58, 70, 46, 6); monoK(g, w * 0.38, 86, 20); g.fillStyle = '#5a7a56'; g.fillRect(0, h - 14, w, 14); }),
  kevO: () => plainTex('#cfe2f4', (g, w, h) => { g.strokeStyle = 'rgba(80,120,170,0.25)'; g.lineWidth = 2; for (let x = 0; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } collar(g, w, '#e2eefa', 40);
    g.fillStyle = '#1d2a55'; g.beginPath(); g.moveTo(w * 0.47, 34); g.lineTo(w * 0.53, 34); g.lineTo(w * 0.55, h * 0.72); g.lineTo(w * 0.5, h * 0.8); g.lineTo(w * 0.45, h * 0.72); g.fill(); g.fillStyle = '#3a5aa0'; for (let y = 50; y < h * 0.72; y += 22) g.fillRect(w * 0.46, y, w * 0.08, 5);
    g.strokeStyle = '#1f7a7a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.62, 150); g.lineTo(w * 0.66, 0); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.58, 150, 50, 66); g.fillStyle = '#1f7a7a'; g.fillRect(w * 0.58, 150, 50, 14); g.fillStyle = '#c8a888'; g.fillRect(w * 0.6, 170, 18, 22);
    monoK(g, w * 0.33, 80, 18); }),
  kevX: () => plainTex('#7a1e2a', (g, w, h) => { knit(g, w, h, 'rgba(0,0,0,0.12)'); g.fillStyle = '#fbf6ee'; g.fillRect(0, 96, w, 40); g.fillStyle = '#1f6a3a'; for (let x = 10; x < w; x += 40) { g.beginPath(); g.moveTo(x, 132); g.lineTo(x + 12, 104); g.lineTo(x + 24, 132); g.fill(); }
    for (let x = 30; x < w; x += 60) snow(g, x, 60, 12, '#fbf6ee'); for (let x = 0; x < w; x += 60) snow(g, x, 190, 10, '#fbf6ee'); g.fillStyle = '#e8f0f8'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5, 2); g.lineTo(w * 0.5 + s * 30, 2); g.lineTo(w * 0.5 + s * 14, 26); g.fill(); } monoK(g, w * 0.36, 60, 17, '#fbf6ee', '#5a1420'); }),
  kevN: () => plainTex('#3a3e46', (g, w, h) => { zipper(g, w * 0.5, h, '#2a2e34'); g.fillStyle = '#2e3238'; for (const s of [-1, 1]) g.fillRect(w * 0.5 + s * 70 - 40, 140, 80, 60); g.fillStyle = '#c8ccd2'; for (const s of [-1, 1]) g.fillRect(w * 0.5 + s * 18 - 2, 10, 4, 60); g.fillStyle = '#2a2e34'; g.fillRect(0, h - 16, w, 16); monoK(g, w * 0.36, 70, 16, '#c8ccd2', '#2a2e34'); }),
  kevC: () => plainTex('#22305a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.4, 0, w * 0.2, h); g.fillStyle = '#e8e8e2'; g.beginPath(); g.ellipse(w * 0.5, 0, 30, 14, 0, 0, Math.PI); g.fill(); zipper(g, w * 0.4, h, '#1a2448'); zipper(g, w * 0.6, h, '#1a2448');
    g.fillStyle = '#c8302a'; for (let y = h - 26; y < h - 6; y += 8) g.fillRect(0, y, w * 0.4, 4), g.fillRect(w * 0.6, y, w * 0.4, 4); monoK(g, w * 0.28, 70, 16, '#fbfbf8', '#c8302a'); }),
  // Joy: home (lavender lounge top with hearts), duty (teal scrubs, pens, ID), going out (wine satin blouse + gold necklace), a year later (cream cable cardigan over a red dress)
  jyH: () => plainTex('#c8b4e8', (g, w, h) => { g.fillStyle = '#fbf6fb'; for (let y = 18; y < h; y += 36) for (let x = ((y / 36) % 2) * 22; x < w; x += 44) { g.beginPath(); g.arc(x - 4, y, 5, 0, 7); g.arc(x + 4, y, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 9, y + 1); g.lineTo(x, y + 11); g.lineTo(x + 9, y + 1); g.fill(); }
    g.fillStyle = '#a890d0'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbf6fb'; g.fillRect(0, h - 12, w, 4); }),
  jyN: () => plainTex('#2a9a9a', (g, w, h) => { g.fillStyle = '#1f7a7a'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 60); g.lineTo(w * 0.6, 0); g.fill(); g.strokeStyle = '#7ad0d0'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 60); g.lineTo(w * 0.6, 0); g.stroke();
    g.fillStyle = '#248a8a'; g.fillRect(w * 0.28, 90, 52, 50); g.fillStyle = '#3a6ad0'; g.fillRect(w * 0.3, 78, 5, 22); g.fillStyle = '#e04a4a'; g.fillRect(w * 0.33, 80, 5, 20); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.62, 90, 56, 34); g.fillStyle = '#1f7a7a'; g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.fillText('JOY RN', w * 0.62 + 28, 113); }),
  jyO: () => plainTex('#7a1838', (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = 0; x < w; x += 26) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 14, h * 0.5, x, h); g.lineTo(x + 6, h); g.quadraticCurveTo(x + 20, h * 0.5, x + 6, 0); g.fill(); }
    g.strokeStyle = '#e8c860'; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.5, -10, 60, 0.4, Math.PI - 0.4); g.stroke(); g.fillStyle = '#f2d27a'; g.beginPath(); g.arc(w * 0.5, 50, 7, 0, 7); g.fill(); g.fillStyle = '#5a1028'; g.fillRect(0, h * 0.78, w, 10); }),
  jyC: () => plainTex('#c8202a', (g, w, h) => { g.fillStyle = '#efe4cc'; g.fillRect(0, 0, w * 0.38, h); g.fillRect(w * 0.62, 0, w * 0.38, h); g.strokeStyle = '#d8ccb0'; g.lineWidth = 4; for (const x0 of [w * 0.1, w * 0.26, w * 0.74, w * 0.9]) { g.beginPath(); for (let y = 0; y < h; y += 12) g.lineTo(x0 + 6 * Math.sin(y * 0.3), y); g.stroke(); }
    btns(g, w * 0.37, [50, 100, 150, 200], '#8a6a4a', 6); g.fillStyle = '#a81a22'; g.beginPath(); g.ellipse(w * 0.5, 0, 30, 18, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2d27a'; g.beginPath(); g.arc(w * 0.5, 34, 5, 0, 7); g.fill(); }),
  // Trina: emerald sequin party dress; Liza: navy scrubs with white piping; Andrea: red Christmas knit with white stars
  trn: () => plainTex('#127a5a', (g, w, h) => { for (let i = 0; i < 420; i++) { const x = (i * 53) % w, y = (i * 97) % h; g.fillStyle = i % 3 ? 'rgba(180,255,220,0.45)' : 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
    g.fillStyle = '#0a5a40'; g.beginPath(); g.moveTo(w * 0.36, 0); g.quadraticCurveTo(w * 0.5, 60, w * 0.64, 0); g.fill(); g.fillStyle = '#f2d27a'; g.fillRect(0, h * 0.62, w, 6); }),
  lzN: () => plainTex('#2a3a7a', (g, w, h) => { g.strokeStyle = '#fbfbf8'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 56); g.lineTo(w * 0.6, 0); g.stroke(); g.fillStyle = '#24346c'; g.fillRect(w * 0.6, 92, 52, 48); g.strokeStyle = '#fbfbf8'; g.lineWidth = 2; g.strokeRect(w * 0.6, 92, 52, 48);
    g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.3, 90, 56, 34); g.fillStyle = '#2a3a7a'; g.font = 'bold 17px Arial'; g.textAlign = 'center'; g.fillText('LIZA RN', w * 0.3 + 28, 113); g.fillStyle = '#f2c84a'; g.fillRect(w * 0.62, 80, 5, 20); }),
  andr: () => plainTex('#d8283a', (g, w, h) => { knit(g, w, h, 'rgba(0,0,0,0.1)'); g.fillStyle = '#fbf6ee'; g.fillRect(0, 70, w, 12); g.fillRect(0, 160, w, 12); for (let x = 20; x < w; x += 46) { snow(g, x, 122, 13, '#fbf6ee'); }
    g.fillStyle = '#fbf6ee'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#1f6a3a'; g.fillRect(0, h - 16, w, 16); }),
  // party guests + church crowd
  og1: () => plainTex('#1f6a3a', (g, w, h) => { collar(g, w, '#17582e', 38); btns(g, w * 0.5, [50, 90, 130], '#f2d27a', 4); dots(g, w, h, 'rgba(242,210,122,0.5)', 3, 26); }),
  og2: () => plainTex('#f2d27a', (g, w, h) => { g.fillStyle = '#e8c050'; for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 8); g.fillStyle = '#fbf6e8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  og3: () => plainTex('#2a2a3a', (g, w, h) => { g.fillStyle = '#c8302a'; g.font = 'bold 54px Arial Black'; g.textAlign = 'center'; g.fillText('HO HO HO', w * 0.5, 130); g.fillStyle = '#3a3a4a'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); }),
  og4: () => plainTex('#e85a8a', (g, w, h) => { flowers(g, w, h, '#fbf6fb', 32); g.fillStyle = '#fbf6fb'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 24, 0, 0, Math.PI); g.fill(); }),
  og5: () => plainTex('#5a4a8a', (g, w, h) => { collar(g, w, '#4a3a7a', 40); g.fillStyle = '#c8a040'; g.beginPath(); g.moveTo(w * 0.47, 36); g.lineTo(w * 0.53, 36); g.lineTo(w * 0.5, 150); g.fill(); plaid(g, w, h, '#3a2a6a', '#8a7ac8'); }),
  og6: () => plainTex('#3a9ac8', (g, w, h) => { g.fillStyle = '#fbfbf8'; for (let x = 0; x < w; x += 40) for (let y = 20; y < h; y += 40) snow(g, x + ((y / 40) % 2) * 20, y, 8, '#fbfbf8'); g.fillStyle = '#2a7aa8'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
});
const KVN = { h: 1.74, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.98, skin: '#b98256', hair: 'messy', hairC: '#17110e', iris: '#2a1a10', thin: 0.95 };
const JOY = { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.05, skin: '#d29a70', hair: 'pony', hairC: '#2a1612', iris: '#3a2416', earring: true, earringC: '#f2d27a', thin: 0.88 };
Object.assign(DEFS, {
  kev: { ...KVN, torso: 'kevH', sleeve: '#8aa884', sleeveLen: 0.3, pants: 'plain', pantsC: '#3a3e4a', shoe: '#3a6ab0', slipper: true },
  kevO: { ...KVN, torso: 'kevO', sleeve: '#cfe2f4', sleeveLen: 1, pants: 'plain', pantsC: '#2a2e3a', shoe: '#2a1a12', watch: true },
  kevX: { ...KVN, torso: 'kevX', sleeve: '#7a1e2a', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#2a1a12', watch: true },
  kevN: { ...KVN, torso: 'kevN', sleeve: '#3a3e46', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3044', shoe: '#e8e4dc' },
  kevC: { ...KVN, hair: 'neat', torso: 'kevC', sleeve: '#22305a', sleeveLen: 1, pants: 'plain', pantsC: '#c8b48a', shoe: '#5a3a24', watch: true },
  jyH: { ...JOY, hair: 'bun', torso: 'jyH', sleeve: '#c8b4e8', sleeveLen: 0.3, pants: 'plain', pantsC: '#a890d0', shoe: '#f2b8c8', slipper: true },
  jyN: { ...JOY, hair: 'bun', torso: 'jyN', sleeve: '#2a9a9a', sleeveLen: 0.3, pants: 'plain', pantsC: '#2a9a9a', shoe: '#fbfbf8', watch: true },
  jyO: { ...JOY, hair: 'curls', torso: 'jyO', sleeve: '#7a1838', sleeveLen: 0.95, pants: 'skirt', skirtC: '#1a1a22', pantsC: '#1a1a22', shoe: '#1a1a1e', watch: true, pearls: false },
  jyC: { ...JOY, torso: 'jyC', sleeve: '#efe4cc', sleeveLen: 1, pants: 'skirt', skirtC: '#c8202a', pantsC: '#c8202a', shoe: '#5a3a24', headband: '#c8202a' },
  trn: { h: 1.62, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.0, browK: 1.15, skin: '#e0b090', hair: 'curls', hairC: '#5a2a18', iris: '#3a2416', torso: 'trn', sleeve: '#e0b090', sleeveLen: 0.05, pants: 'skirt', skirtC: '#127a5a', pantsC: '#127a5a', shoe: '#f2d27a', earring: true, pearls: true, thin: 0.86 },
  lzN: { h: 1.56, headR: 0.15, headS: [0.98, 1.03, 1], eyeK: 1.04, skin: '#c8906a', hair: 'pony', hairC: '#1e1614', iris: '#3a2416', torso: 'lzN', sleeve: '#2a3a7a', sleeveLen: 0.3, pants: 'plain', pantsC: '#2a3a7a', shoe: '#fbfbf8', glasses: true, watch: true },
  andr: { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.08, skin: '#e0b48e', hair: 'bob', hairC: '#3a2014', iris: '#3a2416', torso: 'andr', sleeve: '#d8283a', sleeveLen: 1, pants: 'jeans', pantsC: '#3a5478', shoe: '#fbfbf8', earring: true, headband: '#fbf6ee', thin: 0.9 },
  og1: { h: 1.7, headR: 0.15, eyeK: 0.92, skin: '#a8704a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'og1', sleeve: '#1f6a3a', sleeveLen: 0.35, pants: 'plain', pantsC: '#2a2a30', shoe: '#2a1a1a' },
  og2: { h: 1.55, headR: 0.15, eyeK: 1.0, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'og2', sleeve: '#f2d27a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a3a5a', pantsC: '#2a3a5a', shoe: '#c8302a', earring: true },
  og3: { h: 1.72, headR: 0.15, eyeK: 0.94, skin: '#c98a5e', hair: 'santa', hairC: '#1a1210', iris: '#2a1a10', torso: 'og3', sleeve: '#2a2a3a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#fbfbf8' },
  og4: { h: 1.54, headR: 0.15, eyeK: 1.02, skin: '#c48a5e', hair: 'curls', hairC: '#2a1a14', iris: '#3a2416', torso: 'og4', sleeve: '#e85a8a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#3a2a4a', pantsC: '#3a2a4a', shoe: '#fbfbf8', earring: true },
  og5: { h: 1.68, headR: 0.15, eyeK: 0.9, skin: '#b87a50', hair: 'neat', hairC: '#4a4448', iris: '#2a1a10', torso: 'og5', sleeve: '#5a4a8a', sleeveLen: 1, pants: 'plain', pantsC: '#1e1e26', shoe: '#2a1a1a', glasses: true },
  og6: { h: 1.56, headR: 0.15, eyeK: 1.0, skin: '#e0b090', hair: 'santa', hairC: '#3a2216', iris: '#3a2416', torso: 'og6', sleeve: '#3a9ac8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#fbfbf8', pantsC: '#fbfbf8', shoe: '#c8302a' },
});
// ===================== "Lima Kami Dati sa Hapag" =====================
// Tonton (bunso, 27), Nanay Celia, Ate Grace, Kuya Nonoy, Tatay Romy (+ the kid versions), Mark, Rina, the grandchildren, the neighbour, mourners
const monoT = (g, x, y, s, fill = '#ffffff', ring = '#c8302a', bg = null) => { g.save(); if (bg) { g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = bg; g.fill(); } g.lineWidth = s * 0.16; g.strokeStyle = ring; g.beginPath(); g.arc(x, y, s, 0, 7); g.stroke();
  g.fillStyle = fill; g.font = `bold ${s * 1.3}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('T', x, y + s * 0.06); g.restore(); };
const reindeer = (g, x, y, s) => { g.fillStyle = '#8a5a32'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = '#6a4222'; g.lineWidth = s * 0.18; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * s * 0.5, y - s * 0.7); g.lineTo(x + d * s * 0.9, y - s * 1.6); g.lineTo(x + d * s * 1.4, y - s * 1.8); g.moveTo(x + d * s * 0.8, y - s * 1.3); g.lineTo(x + d * s * 0.4, y - s * 1.7); g.stroke(); }
  g.fillStyle = '#e8202a'; g.beginPath(); g.arc(x, y + s * 0.35, s * 0.28, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * s * 0.35, y - s * 0.15, s * 0.12, 0, 7); g.fill(); } };
const moonS = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0.6, 0.6 + Math.PI * 1.4); g.arc(x + r * 0.35, y - r * 0.1, r * 0.8, 0.6 + Math.PI * 1.4, 0.6, true); g.fill(); };
Object.assign(TEX, {
  // Tonton: Noche Buena (forest-green polo, red collar + placket, the white "T" crest, a red hem stripe); the December days (charcoal tee + red-black flannel open);
  // dark navy polo (hospital, wake); kid (red tee with a reindeer)
  tonH: () => plainTex('#1f6a3a', (g, w, h) => { collar(g, w, '#c8202a', 42); g.fillStyle = '#c8202a'; g.fillRect(w * 0.49, 36, w * 0.02, 60); btns(g, w * 0.5, [52, 80], '#fbf6e0', 5); g.fillStyle = '#fbf6e0'; g.fillRect(0, h - 26, w, 6); g.fillStyle = '#c8202a'; g.fillRect(0, h - 20, w, 12); monoT(g, w * 0.36, 84, 20, '#fbf6e0', '#fbf6e0', '#c8202a'); }),
  tonD: () => plainTex('#3a3a42', (g, w, h) => { g.fillStyle = '#e86a2a'; g.fillRect(w * 0.34, 96, w * 0.32, 10); monoT(g, w * 0.5, 140, 22, '#e86a2a', '#e86a2a'); for (const [x0, x1] of [[0, w * 0.3], [w * 0.7, w]]) { g.fillStyle = '#a8202a'; g.fillRect(x0, 0, x1 - x0, h); g.fillStyle = 'rgba(20,20,20,0.55)'; for (let x = x0; x < x1; x += 30) g.fillRect(x, 0, 10, h); for (let y = 0; y < h; y += 30) g.fillRect(x0, y, x1 - x0, 10); }
    g.fillStyle = '#7a141c'; g.fillRect(w * 0.3 - 6, 0, 6, h); g.fillRect(w * 0.7, 0, 6, h); btns(g, w * 0.27, [50, 100, 150, 200], '#e8e2d2', 4); }),
  tonB: () => plainTex('#1e2234', (g, w, h) => { collar(g, w, '#2c3148', 40); g.strokeStyle = '#c8ccd8'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.36, 2); g.lineTo(w * 0.47, 40); g.moveTo(w * 0.64, 2); g.lineTo(w * 0.53, 40); g.stroke(); btns(g, w * 0.5, [54, 82], '#c8ccd8', 4); monoT(g, w * 0.36, 84, 16, '#c8ccd8', '#c8ccd8'); }),
  tonK: () => plainTex('#d8302a', (g, w, h) => { g.fillStyle = '#fbf6e8'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); reindeer(g, w * 0.5, 130, 30); g.fillStyle = '#fbf6e8'; g.fillRect(0, h - 16, w, 6); }),
  // Nanay: Noche Buena (maroon blouse, gold flowers, a gold brooch); daily duster (teal, white flowers, pocket); black (wake); younger (pink blouse + white apron, flashback)
  nanX: () => plainTex('#7a1a2a', (g, w, h) => { flowers(g, w, h, '#e8c060', 40); g.fillStyle = '#5a1020'; g.beginPath(); g.moveTo(w * 0.38, 0); g.quadraticCurveTo(w * 0.5, 50, w * 0.62, 0); g.fill(); g.fillStyle = '#f2d27a'; g.beginPath(); g.arc(w * 0.6, 70, 10, 0, 7); g.fill(); g.fillStyle = '#c8a040'; g.fillRect(0, h * 0.78, w, 8); }),
  nanD: () => plainTex('#2a8a8a', (g, w, h) => { flowers(g, w, h, '#fbf6f0', 34); g.fillStyle = '#fbf6f0'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#1f7272'; g.fillRect(w * 0.6, h * 0.6, 54, 46); g.fillStyle = '#fbf6f0'; g.fillRect(w * 0.6, h * 0.6, 54, 5); }),
  nanB: () => plainTex('#1c1c22', (g, w, h) => { g.fillStyle = '#2a2a32'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 44); g.lineTo(w * 0.62, 0); g.fill(); g.strokeStyle = '#fbfbf8'; g.lineWidth = 2; g.beginPath(); g.arc(w * 0.5, -6, 54, 0.5, Math.PI - 0.5); g.stroke(); btns(g, w * 0.5, [64, 100, 136], '#5a5a66', 4); }),
  nanY: () => plainTex('#f29ab0', (g, w, h) => { dots(g, w, h, '#fbe6ec', 4, 26); g.fillStyle = '#fbe6ec'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  apronN: () => plainTex('#fbf8f0', (g, w, h) => { g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, 10); for (let x = 0; x < w; x += 30) { g.beginPath(); g.arc(x + 15, h - 10, 7, 0, 7); g.fill(); } g.fillStyle = '#2f7a3a'; g.beginPath(); g.moveTo(w * 0.5, h * 0.32); g.lineTo(w * 0.42, h * 0.6); g.lineTo(w * 0.58, h * 0.6); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.5, h * 0.3, 6, 0, 7); g.fill(); }),
  // Grace: kid (yellow dress, red bow); Cebu day (white blouse, blue pinstripes, a tied sash); black dress (wake); night call (lavender pajama with moons); homecoming (red dress, white collar, gold belt)
  grK: () => plainTex('#f2c84a', (g, w, h) => { g.fillStyle = '#fbf6e0'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#d8302a'; g.beginPath(); g.moveTo(w * 0.5, 40); g.lineTo(w * 0.43, 28); g.lineTo(w * 0.43, 52); g.fill(); g.beginPath(); g.moveTo(w * 0.5, 40); g.lineTo(w * 0.57, 28); g.lineTo(w * 0.57, 52); g.fill(); dots(g, w, h, 'rgba(255,255,255,0.6)', 4, 34); }),
  grC: () => plainTex('#f6f6f2', (g, w, h) => { g.strokeStyle = '#7a9ad8'; g.lineWidth = 3; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } collar(g, w, '#e8ecf4', 38); btns(g, w * 0.5, [50, 84, 118], '#c8ccd8', 4); g.fillStyle = '#2a4a8a'; g.fillRect(0, h * 0.74, w, 16); g.fillRect(w * 0.62, h * 0.74 - 8, 22, 32); }),
  grB: () => plainTex('#18181e', (g, w, h) => { g.fillStyle = '#26262e'; g.beginPath(); g.moveTo(w * 0.36, 0); g.quadraticCurveTo(w * 0.5, 54, w * 0.64, 0); g.fill(); lace(g, w * 0.36, w * 0.64, 4, 5, '#3a3a44'); }),
  grN: () => plainTex('#b8a8e0', (g, w, h) => { for (let y = 26; y < h; y += 52) for (let x = ((y / 52) % 2) * 30 + 14; x < w; x += 60) moonS(g, x, y, 10, '#fbf6d8'); collar(g, w, '#a090d0', 34); g.strokeStyle = '#fbfbf8'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.36, 2); g.lineTo(w * 0.47, 34); g.moveTo(w * 0.64, 2); g.lineTo(w * 0.53, 34); g.stroke(); btns(g, w * 0.5, [50, 84, 118], '#fbfbf8', 5); }),
  grX: () => plainTex('#c8202a', (g, w, h) => { g.fillStyle = '#fbf8f0'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * 0.5 + s * 30, 4, 34, 22, s * 0.3, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#e8c050'; g.fillRect(0, h * 0.72, w, 14); g.fillStyle = '#f2d27a'; g.fillRect(w * 0.48, h * 0.72 - 3, 22, 20); btns(g, w * 0.5, [54, 90, 126], '#fbf8f0', 5); }),
  // Nonoy: kid (blue stripes, Santa hat); airport (olive bomber with patches); black polo (wake); homecoming (navy puffer, red scarf stripe)
  noK: () => plainTex('#2a6ab0', (g, w, h) => { g.fillStyle = '#fbfbf8'; for (let y = 10; y < h; y += 34) g.fillRect(0, y, w, 12); g.fillStyle = '#1f4a8a'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); }),
  noA: () => plainTex('#5a6a3a', (g, w, h) => { zipper(g, w * 0.5, h, '#3a4422'); g.fillStyle = '#c86a2a'; g.fillRect(w * 0.5 - 40, 0, 80, 18); g.fillStyle = '#4a5a2e'; for (const s of [-1, 1]) g.fillRect(w * 0.5 + s * 70 - 30, 130, 60, 50); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(w * 0.66, 70, 14, 0, 7); g.fill(); g.fillStyle = '#c8302a'; g.fillRect(w * 0.3, 62, 30, 18); g.fillStyle = '#3a4422'; for (let y = h - 22; y < h; y += 7) g.fillRect(0, y, w, 3); }),
  noB: () => plainTex('#16161c', (g, w, h) => { collar(g, w, '#24242c', 40); btns(g, w * 0.5, [54, 82], '#5a5a66', 4); g.fillStyle = '#2a2a34'; g.fillRect(w * 0.62, 80, 40, 36); }),
  noX: () => plainTex('#1f2a4a', (g, w, h) => { for (let y = 20; y < h; y += 42) { g.fillStyle = '#2a3860'; g.fillRect(0, y, w, 30); g.fillStyle = '#16203a'; g.fillRect(0, y + 30, w, 3); } zipper(g, w * 0.5, h, '#c8ccd2'); g.fillStyle = '#c8202a'; g.fillRect(w * 0.36, 0, w * 0.28, 22); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.36, 8, w * 0.28, 4); }),
  // Tatay: flashback (red Christmas polo, white trim, a little gold star pin); airport (grey-green checked polo); hospital gown
  taY: () => plainTex('#c8202a', (g, w, h) => { collar(g, w, '#fbf6e8', 42); btns(g, w * 0.5, [54, 82], '#fbf6e8', 5); g.fillStyle = '#fbf6e8'; g.fillRect(0, h - 22, w, 8); g.fillStyle = '#f2d27a'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 14, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(w * 0.36 + Math.cos(a) * r, 84 + Math.sin(a) * r); } g.fill(); }),
  taA: () => plainTex('#8aa48a', (g, w, h) => { plaid(g, w, h, '#5a7a5a', '#e8ecd8'); collar(g, w, '#6a8a6a', 40); btns(g, w * 0.5, [54, 82], '#e8ecd8', 4); g.fillStyle = '#5a7a5a'; g.fillRect(w * 0.6, 80, 44, 40); }),
  // Mark (Grace's husband): sky-blue polo + a red bow tie; the kids: Gab (green tee, white star), Lia (pink dress with hearts); Rina (cream knit coat); Bea (pink coat, buttons); Migo (red overall); the neighbour (tank top); mourners
  markT: () => plainTex('#7ab8e8', (g, w, h) => { collar(g, w, '#5a9ad0', 40); btns(g, w * 0.5, [56, 86, 116], '#fbfbf8', 4); g.fillStyle = '#c8202a'; g.beginPath(); g.moveTo(w * 0.5, 30); g.lineTo(w * 0.44, 20); g.lineTo(w * 0.44, 40); g.fill(); g.beginPath(); g.moveTo(w * 0.5, 30); g.lineTo(w * 0.56, 20); g.lineTo(w * 0.56, 40); g.fill(); }),
  gabT: () => plainTex('#2f8a4a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 12 : 28, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(w * 0.5 + Math.cos(a) * r, 120 + Math.sin(a) * r); } g.fill(); g.fillStyle = '#1f6a3a'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); }),
  liaT: () => plainTex('#f28ab8', (g, w, h) => { for (let y = 20; y < h; y += 40) for (let x = ((y / 40) % 2) * 24 + 12; x < w; x += 48) { g.fillStyle = '#fbe6f0'; g.beginPath(); g.arc(x - 4, y, 5, 0, 7); g.arc(x + 4, y, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 9, y + 1); g.lineTo(x, y + 11); g.lineTo(x + 9, y + 1); g.fill(); } ruffle(g, w, 4, '#fbe6f0', 8); }),
  rnT: () => plainTex('#efe4cc', (g, w, h) => { knit(g, w, h, 'rgba(120,90,50,0.2)'); g.fillStyle = '#c8a878'; g.fillRect(w * 0.46, 0, w * 0.08, h); btns(g, w * 0.5, [50, 100, 150, 200], '#7a5a3a', 6); g.fillStyle = '#2a7a5a'; g.beginPath(); g.ellipse(w * 0.5, 0, 34, 18, 0, 0, Math.PI); g.fill(); }),
  beaT: () => plainTex('#f2a0c0', (g, w, h) => { g.fillStyle = '#fbf2f6'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); btns(g, w * 0.44, [60, 100, 140], '#fbf2f6', 6); btns(g, w * 0.56, [60, 100, 140], '#fbf2f6', 6); g.fillStyle = '#e8709a'; g.fillRect(0, h - 18, w, 18); }),
  migoT: () => plainTex('#d8302a', (g, w, h) => { g.fillStyle = '#fbf2e0'; g.fillRect(0, 0, w * 0.32, h * 0.4); g.fillRect(w * 0.68, 0, w * 0.32, h * 0.4); g.fillStyle = '#f2c230'; btns(g, w * 0.34, [50], '#f2c230', 8); btns(g, w * 0.66, [50], '#f2c230', 8); g.fillStyle = '#b82020'; g.fillRect(w * 0.4, 110, w * 0.2, 50); }),
  kapT: () => plainTex('#fbfbf6', (g, w, h) => { g.fillStyle = '#c98a5e'; g.beginPath(); g.ellipse(w * 0.5, 0, 80, 46, 0, 0, Math.PI); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * 0.5 + s * w * 0.42, 40, 60, 60, 0, 0, 7); g.fill(); } g.fillStyle = '#2a5aa0'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('MALABON', w * 0.5, 140); }),
  mr1: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#e8e8e2', 38); btns(g, w * 0.5, [50, 84, 118], '#c8c8c0', 4); }),
  mr2: () => plainTex('#26262e', (g, w, h) => { g.fillStyle = '#34343e'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); dots(g, w, h, 'rgba(255,255,255,0.12)', 3, 30); }),
});
const PK_SK = '#b98256';
const TON = { h: 1.7, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.98, skin: PK_SK, hair: 'messy', hairC: '#17110e', iris: '#2a1a10', thin: 0.95 };
const NAN = { h: 1.5, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#b07a52', hair: 'bun', hairC: '#6a6266', iris: '#2a1a10', earring: true, earringC: '#f2d27a', belly: 1.06 };
const GRA = { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, skin: '#c48a60', hair: 'pony', hairC: '#2a1612', iris: '#3a2416', earring: true, earringC: '#f2d27a', thin: 0.89 };
const NON = { h: 1.74, headR: 0.15, headS: [0.96, 1.06, 1], eyeK: 0.94, browK: 1.1, skin: PK_SK, hair: 'neat', hairC: '#1a1210', iris: '#2a1a10' };
const TAT = { h: 1.66, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.88, skin: '#a86c44', hair: 'neat', hairC: '#2a2428', iris: '#2a1a10', belly: 1.1 };
Object.assign(DEFS, {
  tonH: { ...TON, torso: 'tonH', sleeve: '#1f6a3a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#fbfbf8', watch: true },
  tonD: { ...TON, torso: 'tonD', sleeve: '#a8202a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#3a4458', shoe: '#e8e4dc' },
  tonB: { ...TON, torso: 'tonB', sleeve: '#1e2234', sleeveLen: 0.35, pants: 'plain', pantsC: '#1a1a20', shoe: '#1a1a1e', watch: true },
  tonK: { h: 1.0, headR: 0.15, eyeK: 1.16, skin: PK_SK, hair: 'messy', hairC: '#17110e', iris: '#2a1a10', torso: 'tonK', sleeve: '#d8302a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a3a6a', shoe: '#3a6ab0', slipper: true, shortLeg: true, thin: 0.95 },
  nanX: { ...NAN, torso: 'nanX', sleeve: '#7a1a2a', sleeveLen: 0.5, pants: 'skirt', skirtC: '#1e1e26', pantsC: '#1e1e26', shoe: '#5a3a2a', pearls: true },
  nanD: { ...NAN, torso: 'nanD', sleeve: '#2a8a8a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a8a8a', pantsC: '#2a8a8a', shoe: '#c8a080', slipper: true },
  nanB: { ...NAN, torso: 'nanB', sleeve: '#1c1c22', sleeveLen: 0.9, pants: 'skirt', skirtC: '#1c1c22', pantsC: '#1c1c22', shoe: '#1a1a1e', glasses: true },
  nanY: { ...NAN, hairC: '#1e1614', torso: 'nanY', sleeve: '#f29ab0', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a3a5a', pantsC: '#5a3a5a', shoe: '#c8a080', slipper: true, apron: 'apronN', apronTie: '#c8302a', belly: 1.0 },
  grK: { h: 1.2, headR: 0.15, eyeK: 1.12, skin: '#c48a60', hair: 'pony', hairC: '#2a1612', iris: '#3a2416', torso: 'grK', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f2c84a', pantsC: '#f2c84a', shoe: '#d8302a', slipper: true, thin: 0.95 },
  grC: { ...GRA, torso: 'grC', sleeve: '#f6f6f2', sleeveLen: 0.45, pants: 'skirt', skirtC: '#2a4a8a', pantsC: '#2a4a8a', shoe: '#e8dcc8', watch: true },
  grB: { ...GRA, hair: 'bun', torso: 'grB', sleeve: '#18181e', sleeveLen: 0.9, pants: 'skirt', skirtC: '#18181e', pantsC: '#18181e', shoe: '#1a1a1e' },
  grN: { ...GRA, hair: 'bun', torso: 'grN', sleeve: '#b8a8e0', sleeveLen: 0.95, pants: 'plain', pantsC: '#b8a8e0', shoe: '#f2e8f0', slipper: true, earring: false },
  grX: { ...GRA, hair: 'curls', torso: 'grX', sleeve: '#c8202a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#c8202a', pantsC: '#c8202a', shoe: '#f2d27a', pearls: true },
  noK: { h: 1.1, headR: 0.15, eyeK: 1.14, skin: PK_SK, hair: 'santa', hairC: '#1a1210', iris: '#2a1a10', torso: 'noK', sleeve: '#2a6ab0', sleeveLen: 0.35, pants: 'shorts', pantsC: '#3a3a44', shoe: '#e8e8e8', shortLeg: true, thin: 0.95 },
  noA: { ...NON, torso: 'noA', sleeve: '#5a6a3a', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3044', shoe: '#e8e4dc', watch: true },
  noB: { ...NON, torso: 'noB', sleeve: '#16161c', sleeveLen: 0.35, pants: 'plain', pantsC: '#1a1a20', shoe: '#1a1a1e', watch: true },
  noX: { ...NON, torso: 'noX', sleeve: '#1f2a4a', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#fbfbf8', watch: true },
  taY: { ...TAT, torso: 'taY', sleeve: '#c8202a', sleeveLen: 0.35, pants: 'slacks', pantsC: '#3a3a44', shoe: '#5a3a24', watch: true },
  taA: { ...TAT, hairC: '#6a6266', torso: 'taA', sleeve: '#8aa48a', sleeveLen: 0.35, pants: 'slacks', pantsC: '#4a4a52', shoe: '#3a2a1e', glasses: true },
  taP: { ...TAT, hairC: '#8a8488', torso: 'patient', sleeve: '#f2f2ee', sleeveLen: 0.45, pants: 'slacks', pantsC: '#e8e8e2', shoe: '#a86c44', glasses: true, belly: 1.0 },
  mark: { h: 1.72, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.92, skin: '#c98a5e', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'markT', sleeve: '#7ab8e8', sleeveLen: 0.35, pants: 'slacks', pantsC: '#c8b48a', shoe: '#5a3a24', glasses: true, watch: true },
  gab: { h: 1.15, headR: 0.15, eyeK: 1.12, skin: '#c48a60', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'gabT', sleeve: '#2f8a4a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#c8b48a', shoe: '#2a6ab0', shortLeg: true, thin: 0.95 },
  liaP: { h: 1.04, headR: 0.15, eyeK: 1.16, skin: '#c48a60', hair: 'pony', hairC: '#2a1612', iris: '#3a2416', torso: 'liaT', sleeve: '#f28ab8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f28ab8', pantsC: '#f28ab8', shoe: '#fbfbf8', thin: 0.95 },
  rnP: { h: 1.56, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, skin: '#d8a67c', hair: 'bob', hairC: '#3a2014', iris: '#3a2416', torso: 'rnT', sleeve: '#efe4cc', sleeveLen: 1, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#5a3a24', earring: true, thin: 0.9 },
  beaP: { h: 1.12, headR: 0.15, eyeK: 1.14, browK: 1.15, skin: '#d0a070', hair: 'bob', hairC: '#2a1a14', iris: '#3a2416', torso: 'beaT', sleeve: '#f2a0c0', sleeveLen: 1, pants: 'skirt', skirtC: '#e8709a', pantsC: '#e8709a', shoe: '#fbfbf8', thin: 0.95, earring: true },
  migo: { h: 0.86, headR: 0.15, eyeK: 1.2, skin: '#d0a070', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'migoT', sleeve: '#fbf2e0', sleeveLen: 0.3, pants: 'shorts', pantsC: '#d8302a', shoe: '#f2c230', shortLeg: true, belly: 1.12 },
  kap: { h: 1.66, headR: 0.155, eyeK: 0.86, skin: '#9a6038', hair: 'cap', hairC: '#1d1a1e', iris: '#2a1a10', torso: 'kapT', sleeve: '#9a6038', sleeveLen: 0.08, pants: 'shorts', pantsC: '#3a3a44', shoe: '#2a2a2a', slipper: true, belly: 1.12 },
  mr1: { h: 1.6, headR: 0.15, eyeK: 0.9, skin: '#b87a50', hair: 'bun', hairC: '#4a4448', iris: '#2a1a10', torso: 'mr1', sleeve: '#fbfbf8', sleeveLen: 0.4, pants: 'skirt', skirtC: '#1e1e26', pantsC: '#1e1e26', shoe: '#1a1a1e', earring: true },
  mr2: { h: 1.68, headR: 0.15, eyeK: 0.9, skin: '#a8704a', hair: 'neat', hairC: '#3a3438', iris: '#2a1a10', torso: 'mr2', sleeve: '#26262e', sleeveLen: 0.35, pants: 'plain', pantsC: '#2a2a30', shoe: '#2a1a1a' },
});
// ===================== "Laging Wala si Lola… Pero Laging Meron" =====================
// Lola Pacing (74, puto vendor), Ben (8 / 14 / 17 / 18 / 28), Tita Mercy, Mang Tomas, the registrar, Jun-Jun
const robotP = (g, x, y, s) => { g.fillStyle = '#c8ccd2'; g.fillRect(x - s, y - s * 0.8, s * 2, s * 1.6); g.fillStyle = '#3ad8e8'; for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * s * 0.45, y - s * 0.2, s * 0.22, 0, 7); g.fill(); }
  g.fillStyle = '#e04a3a'; g.fillRect(x - s * 0.5, y + s * 0.3, s, s * 0.18); g.strokeStyle = '#c8ccd2'; g.lineWidth = s * 0.12; g.beginPath(); g.moveTo(x, y - s * 0.8); g.lineTo(x, y - s * 1.3); g.stroke(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x, y - s * 1.35, s * 0.16, 0, 7); g.fill(); };
const putoI = (g, x, y, s, c = '#fbfaf2') => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, s, s * 0.6, 0, 0, 7); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(x, y - s * 0.35, s * 0.45, s * 0.18, 0, 0, 7); g.fill(); };
const patch = (g, x, y, r, c1, c2) => { g.fillStyle = c1; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y - r); g.lineTo(x + r, y + r * 0.4); g.lineTo(x, y + r * 1.2); g.lineTo(x - r, y + r * 0.4); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(x, y, r * 0.45, 0, 7); g.fill(); };
Object.assign(TEX, {
  // Lola: house duster (lavender, white flowers, lace neckline, a pocket with a hanky); market blouse (maroon, gold flowers) + green checked apron; grey knit cardigan over a blue blouse; hospital gown
  lpD: () => plainTex('#b89ad8', (g, w, h) => { flowers(g, w, h, '#fbf6fb', 32); g.fillStyle = '#fbf6fb'; g.beginPath(); g.ellipse(w * 0.5, 0, 58, 28, 0, 0, Math.PI); g.fill(); lace(g, w * 0.38, w * 0.62, 28, 6, '#fbf6fb');
    g.fillStyle = '#9a7ac0'; g.fillRect(w * 0.62, h * 0.62, 58, 48); g.fillStyle = '#f29ab0'; g.beginPath(); g.moveTo(w * 0.64, h * 0.62); g.lineTo(w * 0.7, h * 0.52); g.lineTo(w * 0.73, h * 0.62); g.fill(); }),
  lpM: () => plainTex('#9a2a3a', (g, w, h) => { flowers(g, w, h, '#f2c860', 38); collar(g, w, '#7a1a2a', 40); btns(g, w * 0.5, [52, 84, 116], '#f2e6c8', 5); }),
  apronL: () => plainTex('#3f8a4a', (g, w, h) => { g.globalAlpha = 0.45; g.fillStyle = '#fbfbf6'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 16, h); for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 16); g.globalAlpha = 1; g.fillStyle = '#2f6a3a'; g.fillRect(w * 0.36, h * 0.48, w * 0.28, 60); g.fillStyle = '#fbfbf6'; g.fillRect(w * 0.36, h * 0.48, w * 0.28, 6); }),
  lpC: () => plainTex('#8a8a94', (g, w, h) => { knit(g, w, h, 'rgba(255,255,255,0.18)'); g.fillStyle = '#5a7ab8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h); g.lineTo(w * 0.6, 0); g.fill(); flowers(g, 0, 0, '#fff'); btns(g, w * 0.4, [60, 110, 160, 210], '#e8dcc0', 6); g.fillStyle = '#6a6a74'; g.fillRect(0, h - 18, w, 18); }),
  lpP: () => plainTex('#cfe2ee', (g, w, h) => { dots(g, w, h, '#8ab0d0', 3, 22); g.fillStyle = '#b8d0e0'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.6, 0); g.fill(); }),
  // Ben 8: yellow tee with a robot; 14: school polo (patch); 17: red tee with a white stripe + "BULACAN" ; 18: teal checked polo; 28: office (light-blue shirt, navy dotted tie, ID lanyard); hoodie; black polo; the store (white tee + brown apron with a puto)
  bnK: () => plainTex('#f2c84a', (g, w, h) => { g.fillStyle = '#e8b030'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); robotP(g, w * 0.5, 130, 32); g.fillStyle = '#e8b030'; g.fillRect(0, h - 14, w, 14); }),
  bnT: () => plainTex('#fbfbf6', (g, w, h) => { collar(g, w, '#f0f0ea', 40); btns(g, w * 0.5, [54, 84, 114], '#c8ccd2', 4); patch(g, w * 0.36, 86, 18, '#1f3f7a', '#f2c230'); }),
  bnS: () => plainTex('#c8302a', (g, w, h) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 70, w, 16); g.fillStyle = '#a82020'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf6'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('BULACAN', w * 0.5, 140); }),
  bnE: () => plainTex('#2a8a8a', (g, w, h) => { plaid(g, w, h, '#1f6a6a', '#e8f2ee'); collar(g, w, '#1f6a6a', 40); btns(g, w * 0.5, [54, 84, 114, 144], '#e8f2ee', 4); g.fillStyle = '#1f6a6a'; g.fillRect(w * 0.6, 84, 44, 40); }),
  bnA: () => plainTex('#a8cdea', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; for (let x = 0; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } collar(g, w, '#d8e8f4', 38);
    g.fillStyle = '#1f2a5a'; g.beginPath(); g.moveTo(w * 0.47, 30); g.lineTo(w * 0.53, 30); g.lineTo(w * 0.55, 170); g.lineTo(w * 0.5, 190); g.lineTo(w * 0.45, 170); g.fill(); dots(g, 0, 0, '#fff', 1, 10); for (let y = 50; y < 180; y += 22) { g.fillStyle = '#c8302a'; g.beginPath(); g.arc(w * 0.5, y, 3, 0, 7); g.fill(); }
    g.strokeStyle = '#c8302a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.38, 2); g.lineTo(w * 0.34, 120); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.29, 120, 40, 52); g.fillStyle = '#2a6ab0'; g.fillRect(w * 0.29, 120, 40, 12); }),
  bnH: () => plainTex('#3a3d48', (g, w, h) => { zipper(g, w * 0.5, h, '#c8ccd2'); g.fillStyle = '#2e3038'; g.fillRect(w * 0.3, 150, w * 0.4, 70); g.fillStyle = '#e8b030'; g.fillRect(0, h - 22, w, 6); g.strokeStyle = '#fbfbf8'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 16, 0); g.lineTo(w * 0.5 + s * 22, 60); g.stroke(); } }),
  bnB: () => plainTex('#1a1a20', (g, w, h) => { collar(g, w, '#26262e', 40); g.strokeStyle = '#d8d8d0'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.36, 2); g.lineTo(w * 0.47, 40); g.moveTo(w * 0.64, 2); g.lineTo(w * 0.53, 40); g.stroke(); btns(g, w * 0.5, [54, 82], '#8a8a94', 4); }),
  bnP: () => plainTex('#fbfbf6', (g, w, h) => { g.fillStyle = '#e8e8e0'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); }),
  apronB: () => plainTex('#8a5a32', (g, w, h) => { g.fillStyle = '#6a4222'; g.fillRect(0, 0, w, 10); putoI(g, w * 0.5, h * 0.42, 34); g.fillStyle = '#f2e6c8'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('LOLA PACING', w * 0.5, h * 0.66); g.fillStyle = '#6a4222'; g.fillRect(w * 0.3, h * 0.75, w * 0.4, 40); }),
  // Tita Mercy: mustard office blouse with a pussy bow; maroon cardigan (hospital); black blouse (after the funeral); green floral (the store, a year later)
  mcD: () => plainTex('#d8a030', (g, w, h) => { g.fillStyle = '#b88020'; g.beginPath(); g.moveTo(w * 0.5, 30); g.lineTo(w * 0.42, 16); g.lineTo(w * 0.42, 46); g.fill(); g.beginPath(); g.moveTo(w * 0.5, 30); g.lineTo(w * 0.58, 16); g.lineTo(w * 0.58, 46); g.fill(); g.fillRect(w * 0.48, 30, 10, 70); btns(g, w * 0.5, [110, 140, 170], '#fbf2dc', 4); }),
  mcP: () => plainTex('#7a1e2e', (g, w, h) => { knit(g, w, h, 'rgba(255,255,255,0.12)'); g.fillStyle = '#e8dcc8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h); g.lineTo(w * 0.6, 0); g.fill(); btns(g, w * 0.4, [60, 110, 160], '#e8c060', 6); }),
  mcB: () => plainTex('#1c1c22', (g, w, h) => { g.fillStyle = '#2a2a32'; g.beginPath(); g.moveTo(w * 0.38, 0); g.quadraticCurveTo(w * 0.5, 50, w * 0.62, 0); g.fill(); lace(g, w * 0.38, w * 0.62, 6, 5, '#3a3a44'); }),
  mcX: () => plainTex('#2f8a5a', (g, w, h) => { flowers(g, w, h, '#f6e8a8', 36); g.fillStyle = '#fbf6e8'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); }),
  // Mang Tomas: orange-striped polo (his sari-sari store); a year later: grey checked polo; the registrar: white barong-style office shirt; Jun-Jun: green dino tee
  tmA: () => plainTex('#e8843a', (g, w, h) => { g.fillStyle = '#fbf2e0'; for (let y = 20; y < h; y += 44) g.fillRect(0, y, w, 10); collar(g, w, '#c8642a', 40); btns(g, w * 0.5, [54, 82], '#fbf2e0', 4); }),
  tmB: () => plainTex('#8a8e98', (g, w, h) => { plaid(g, w, h, '#5a5e68', '#e8eaf0'); collar(g, w, '#6a6e78', 40); btns(g, w * 0.5, [54, 82], '#e8eaf0', 4); }),
  regR: () => plainTex('#f4efe2', (g, w, h) => { g.strokeStyle = 'rgba(160,140,100,0.45)'; g.lineWidth = 2; for (let x = 0; x < w; x += 18) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, h); g.stroke(); } collar(g, w, '#e8e0cc', 40); btns(g, w * 0.5, [54, 84, 114, 144], '#c8b890', 4);
    g.fillStyle = '#1f3f7a'; g.fillRect(w * 0.6, 70, 46, 16); }),
  jjT: () => plainTex('#3a9a5a', (g, w, h) => { g.fillStyle = '#2a7a42'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); g.fillStyle = '#c8e85a'; g.beginPath(); g.ellipse(w * 0.5, 130, 40, 26, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w * 0.5 + 40, 104, 16, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(w * 0.5 - 30 + k * 18, 108); g.lineTo(w * 0.5 - 22 + k * 18, 92); g.lineTo(w * 0.5 - 14 + k * 18, 108); g.fill(); } g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(w * 0.5 + 46, 100, 3, 0, 7); g.fill(); }),
});
const LP = { h: 1.42, headR: 0.155, headS: [0.98, 1.02, 1], eyeK: 0.86, skin: '#b07a52', hair: 'bun', hairC: '#c8c4c4', iris: '#2a1a10', belly: 1.04, thin: 0.96 };
const BNA = { h: 1.7, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.98, skin: '#b9845a', hair: 'neat', hairC: '#17110e', iris: '#2a1a10', thin: 0.95 };
const MER = { h: 1.56, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.92, browK: 1.2, skin: '#b8804e', hair: 'bob', hairC: '#2a1e1a', iris: '#2a1a10', earring: true, earringC: '#e8e8f0', belly: 1.05 };
Object.assign(DEFS, {
  lpD: { ...LP, torso: 'lpD', sleeve: '#b89ad8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#b89ad8', pantsC: '#b89ad8', shoe: '#c8a080', slipper: true, earring: true, earringC: '#f2c94c' },
  lpDn: { ...LP, torso: 'lpD', sleeve: '#b89ad8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#b89ad8', pantsC: '#b89ad8', shoe: '#c8a080', slipper: true },
  lpM: { ...LP, torso: 'lpM', sleeve: '#9a2a3a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#4a3428', pantsC: '#4a3428', shoe: '#5a3a24', slipper: true, apron: 'apronL', apronTie: '#2f6a3a', earring: true, earringC: '#f2c94c', towel: '#f2f2ea' },
  lpMn: { ...LP, torso: 'lpM', sleeve: '#9a2a3a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#4a3428', pantsC: '#4a3428', shoe: '#5a3a24', slipper: true, apron: 'apronL', apronTie: '#2f6a3a', towel: '#f2f2ea' },
  lpC: { ...LP, hairC: '#d8d4d4', torso: 'lpC', sleeve: '#8a8a94', sleeveLen: 0.95, pants: 'skirt', skirtC: '#3a4a6a', pantsC: '#3a4a6a', shoe: '#5a3a24', glasses: true },
  lpP: { ...LP, hairC: '#dcd8d8', torso: 'lpP', sleeve: '#cfe2ee', sleeveLen: 0.4, pants: 'skirt', skirtC: '#cfe2ee', pantsC: '#cfe2ee', shoe: '#b07a52' },
  bnK: { h: 1.05, headR: 0.15, eyeK: 1.16, skin: '#b9845a', hair: 'messy', hairC: '#17110e', iris: '#2a1a10', torso: 'bnK', sleeve: '#f2c84a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a5ab0', shoe: '#e04a3a', slipper: true, shortLeg: true, thin: 0.95 },
  bnT: { h: 1.45, headR: 0.15, eyeK: 1.08, skin: '#b9845a', hair: 'messy', hairC: '#17110e', iris: '#2a1a10', torso: 'bnT', sleeve: '#fbfbf6', sleeveLen: 0.35, pants: 'slacks', pantsC: '#1f2a4a', shoe: '#3a3430', thin: 0.92 },
  bnTn: { h: 1.45, headR: 0.15, eyeK: 1.08, skin: '#b9845a', hair: 'messy', hairC: '#17110e', iris: '#2a1a10', torso: 'bnT', sleeve: '#fbfbf6', sleeveLen: 0.35, pants: 'slacks', pantsC: '#1f2a4a', shoe: '#fbfbf8', thin: 0.92 },
  bnS: { h: 1.6, headR: 0.15, eyeK: 1.02, skin: '#b9845a', hair: 'messy', hairC: '#17110e', iris: '#2a1a10', torso: 'bnS', sleeve: '#c8302a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a2a34', shoe: '#2a2a2e', slipper: true, thin: 0.92 },
  bnE: { ...BNA, h: 1.68, torso: 'bnE', sleeve: '#2a8a8a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#fbfbf8' },
  bnA: { ...BNA, torso: 'bnA', sleeve: '#a8cdea', sleeveLen: 1, pants: 'slacks', pantsC: '#3a3e48', shoe: '#2a1a14', watch: true },
  bnH: { ...BNA, torso: 'bnH', sleeve: '#3a3d48', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3044', shoe: '#e8e4dc', hood: '#3a3d48', watch: true },
  bnB: { ...BNA, torso: 'bnB', sleeve: '#1a1a20', sleeveLen: 0.35, pants: 'plain', pantsC: '#1c1c22', shoe: '#1a1a1e', watch: true },
  bnP: { ...BNA, torso: 'bnP', sleeve: '#fbfbf6', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#fbfbf8', apron: 'apronB', apronTie: '#6a4222', watch: true },
  mcD: { ...MER, glasses: true, torso: 'mcD', sleeve: '#d8a030', sleeveLen: 0.45, pants: 'skirt', skirtC: '#1e1e26', pantsC: '#1e1e26', shoe: '#1a1a1e' },
  mcP: { ...MER, torso: 'mcP', sleeve: '#7a1e2e', sleeveLen: 0.95, pants: 'plain', pantsC: '#2a2a34', shoe: '#5a3a24' },
  mcB: { ...MER, torso: 'mcB', sleeve: '#1c1c22', sleeveLen: 0.9, pants: 'skirt', skirtC: '#1c1c22', pantsC: '#1c1c22', shoe: '#1a1a1e' },
  mcX: { ...MER, torso: 'mcX', sleeve: '#2f8a5a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f2e6c8', pantsC: '#f2e6c8', shoe: '#c8a080', slipper: true },
  tmA: { h: 1.64, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.86, skin: '#9a6038', hair: 'neat', hairC: '#3a3438', iris: '#2a1a10', torso: 'tmA', sleeve: '#e8843a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#3a3a44', shoe: '#2a2a2a', slipper: true, belly: 1.12, moustache: '#2a2428' },
  tmB: { h: 1.63, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.86, skin: '#9a6038', hair: 'neat', hairC: '#8a8488', iris: '#2a1a10', torso: 'tmB', sleeve: '#8a8e98', sleeveLen: 0.35, pants: 'slacks', pantsC: '#4a4a52', shoe: '#3a2a1e', belly: 1.12, moustache: '#8a8488', glasses: true },
  regR: { h: 1.66, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.84, skin: '#c8946a', hair: 'neat', hairC: '#4a4448', iris: '#2a1a10', torso: 'regR', sleeve: '#f4efe2', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a2a32', shoe: '#1a1a1e', glasses: true, belly: 1.06 },
  jj: { h: 1.0, headR: 0.15, eyeK: 1.18, skin: '#b9845a', hair: 'messy', hairC: '#17110e', iris: '#2a1a10', torso: 'jjT', sleeve: '#3a9a5a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#e8a030', shoe: '#2a6ab0', shortLeg: true, thin: 0.95 },
});
// ===================== "Para sa'yo, Verlyn" =====================
// AKO (the narrator, 20s): home tee + shorts (night), mustard knit polo (courting), white "HOOPS" tee (court), maroon button-down (the date, the ending)
// VERLYN (20s, long hair, heart clip): pink heart pajamas (her room), yellow floral sundress (porch), denim jacket over a white tee (the fight), sage-green dress + cream cardigan (the date)
// MIGS (barkada): orange checked overshirt over a black tee, cap; MAMA (Ako's mother): teal house dress + checked apron; NANAY VILMA (Verlyn's mother): plum blouse with a brooch, glasses
HAIR.long = (head, r, mat) => { HAIR.bob(head, r, mat);
  mesh(new THREE.CapsuleGeometry(r * 0.78, r * 1.5, 6, 16), mat, head, [0, -r * 1.25, -r * 0.62], [1.22, 1, 0.42], [0.12, 0, 0]);
  for (const s of [-1, 1]) mesh(new THREE.CapsuleGeometry(r * 0.2, r * 1.15, 6, 10), mat, head, [s * r * 0.86, -r * 0.95, -r * 0.18], [1, 1, 0.8], [0.05, 0, s * 0.08]);
  const clip = toon('#f25a8a'); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(r * 0.12, 10, 8), clip, head, [r * 0.62 + s * r * 0.08, r * 0.62, r * 0.48], [1, 1, 0.6]);
  mesh(new THREE.ConeGeometry(r * 0.15, r * 0.2, 10), clip, head, [r * 0.62, r * 0.5, r * 0.48], null, [Math.PI, 0, 0]); };
const heartsT = (g, w, h, c, step = 34, s = 7) => { g.fillStyle = c; for (let y = 14; y < h; y += step) for (let x = ((y / step) % 2) * step / 2 + 10; x < w; x += step) { g.beginPath(); g.moveTo(x, y + s); g.bezierCurveTo(x - s * 1.4, y, x - s * 0.6, y - s * 1.1, x, y - s * 0.3); g.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y, x, y + s); g.fill(); } };
Object.assign(TEX, {
  akH: () => plainTex('#2a3a5e', (g, w, h) => { g.fillStyle = '#22304e'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 20, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#f2c84a'; g.lineWidth = 6; g.beginPath(); g.arc(w * 0.5, 120, 34, 0, 7); g.stroke();
    g.fillStyle = '#f2c84a'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MNL', w * 0.5, 120); g.fillStyle = '#f6f2ea'; g.fillRect(0, h - 16, w, 6); }),
  akP: () => plainTex('#d8a030', (g, w, h) => { knit(g, w, h, 'rgba(255,255,255,0.16)'); collar(g, w, '#b88020', 40); btns(g, w * 0.5, [54, 82], '#fbf2dc', 4); g.fillStyle = '#5a3a1e'; g.fillRect(0, h - 14, w, 14); g.fillStyle = '#fbf2dc'; g.fillRect(0, h - 20, w, 4); }),
  akC: () => plainTex('#f6f6f2', (g, w, h) => { g.fillStyle = '#2a5ab0'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 20, 0, 0, Math.PI); g.fill(); g.fillRect(0, h - 14, w, 14); g.fillStyle = '#2a5ab0'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('HOOPS', w * 0.5, 120);
    g.fillStyle = '#e8602a'; g.beginPath(); g.arc(w * 0.5, 170, 20, 0, 7); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.5 - 20, 170); g.lineTo(w * 0.5 + 20, 170); g.moveTo(w * 0.5, 150); g.lineTo(w * 0.5, 190); g.stroke(); }),
  akR: () => plainTex('#7a1e2e', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; for (let x = 0; x < w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } collar(g, w, '#5a1420', 42);
    g.fillStyle = '#5a1420'; g.fillRect(w * 0.49, 40, 8, h); btns(g, w * 0.5 + 4, [60, 100, 140, 180, 220], '#e8dcc8', 4); g.fillStyle = '#5a1420'; g.fillRect(w * 0.6, 70, 46, 40); g.fillStyle = '#e8dcc8'; g.fillRect(w * 0.6 + 6, 74, 34, 3); }),
  vlH: () => plainTex('#f6b8cc', (g, w, h) => { heartsT(g, w, h, '#fbf2f6', 36, 7); g.fillStyle = '#e8869e'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); lace(g, w * 0.4, w * 0.6, 26, 5, '#fbf2f6'); btns(g, w * 0.5, [60, 92, 124], '#fbf2f6', 5); }),
  vlD: () => plainTex('#f2d24a', (g, w, h) => { flowers(g, w, h, '#fbfbf6', 30); g.fillStyle = '#fbfbf6'; g.beginPath(); g.moveTo(w * 0.36, 0); g.quadraticCurveTo(w * 0.5, 54, w * 0.64, 0); g.fill(); g.fillStyle = '#e8805a'; g.fillRect(0, h * 0.55, w, 12); }),
  vlF: () => plainTex('#5a7ab0', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, h); g.stroke(); }
    g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.58, h); g.lineTo(w * 0.42, h); g.fill(); g.fillStyle = '#e8506a'; heartsT(g, 0, 0, '#000'); g.beginPath(); g.arc(w * 0.5, 110, 9, 0, 7); g.fill();
    g.fillStyle = '#46689e'; for (const s of [0.3, 0.7]) g.fillRect(w * s - 22, 60, 44, 36); btns(g, w * 0.36, [80, 130, 180], '#d8c8a0', 5); btns(g, w * 0.64, [80, 130, 180], '#d8c8a0', 5); }),
  vlR: () => plainTex('#f2e8d4', (g, w, h) => { knit(g, w, h, 'rgba(160,140,100,0.18)'); g.fillStyle = '#8ab09a'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 70); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.6, h); g.lineTo(w * 0.4, h); g.fill();
    flowers(g, 0, 0, '#fff'); g.fillStyle = '#f6f2ea'; for (let x = w * 0.42; x < w * 0.58; x += 18) for (let y = 90; y < h; y += 30) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } btns(g, w * 0.36, [70, 120, 170], '#c8a060', 5); btns(g, w * 0.64, [70, 120, 170], '#c8a060', 5);
    g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(w * 0.5, 54, 6, 0, 7); g.fill(); }),
  mgO: () => plainTex('#e8742a', (g, w, h) => { plaid(g, w, h, '#a84a1a', '#f6e2c8'); g.fillStyle = '#1a1a1e'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.6, h); g.lineTo(w * 0.4, h); g.fill();
    g.fillStyle = '#f2c84a'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('BRGY', w * 0.5, 120); collar(g, w, '#a84a1a', 30); btns(g, w * 0.37, [80, 130, 180], '#f6e2c8', 4); }),
  mmA: () => plainTex('#2a9a9a', (g, w, h) => { flowers(g, w, h, '#f6e8a8', 34); g.fillStyle = '#1f7a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); }),
  apronM: () => plainTex('#e85a5a', (g, w, h) => { g.globalAlpha = 0.5; g.fillStyle = '#fbfbf6'; for (let x = 0; x < w; x += 28) g.fillRect(x, 0, 14, h); for (let y = 0; y < h; y += 28) g.fillRect(0, y, w, 14); g.globalAlpha = 1; g.fillStyle = '#c83a3a'; g.fillRect(0, 0, w, 10); g.fillStyle = '#fbfbf6'; g.fillRect(w * 0.35, h * 0.55, w * 0.3, 40); }),
  nvA: () => plainTex('#6a2a5a', (g, w, h) => { dots(g, w, h, '#e8c8e0', 3, 24); g.fillStyle = '#4a1a40'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.64, 0); g.fill(); g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(w * 0.38, 80, 11, 0, 7); g.fill(); g.fillStyle = '#e8584a'; g.beginPath(); g.arc(w * 0.38, 80, 5, 0, 7); g.fill(); btns(g, w * 0.5, [60, 92, 124, 156], '#f6e8f0', 4); }),
});
const AKB = { h: 1.72, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.98, skin: '#b07c54', hair: 'neat', hairC: '#16100c', iris: '#2a1a10', thin: 0.95 };
const VLB = { h: 1.57, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.06, skin: '#d8a47a', hair: 'long', hairC: '#2a1812', iris: '#3a2416', earring: true, earringC: '#fbf6ee', thin: 0.88 };
Object.assign(DEFS, {
  akH: { ...AKB, hair: 'messy', torso: 'akH', sleeve: '#2a3a5e', sleeveLen: 0.35, pants: 'shorts', pantsC: '#5a5e66', shoe: '#2a2a30', slipper: true },
  akP: { ...AKB, torso: 'akP', sleeve: '#d8a030', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#fbfbf8', watch: true },
  akC: { ...AKB, torso: 'akC', sleeve: '#f6f6f2', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a5ab0', shoe: '#e8602a' },
  akR: { ...AKB, torso: 'akR', sleeve: '#7a1e2e', sleeveLen: 0.55, pants: 'slacks', pantsC: '#22242c', shoe: '#5a3a22', watch: true },
  vlH: { ...VLB, torso: 'vlH', sleeve: '#f6b8cc', sleeveLen: 0.95, pants: 'plain', pantsC: '#f6b8cc', shoe: '#fbf2f6', slipper: true },
  vlD: { ...VLB, torso: 'vlD', sleeve: '#f2d24a', sleeveLen: 0.2, pants: 'skirt', skirtC: '#f2d24a', pantsC: '#f2d24a', shoe: '#fbfbf8' },
  vlF: { ...VLB, torso: 'vlF', sleeve: '#5a7ab0', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a2a36', shoe: '#fbfbf8' },
  vlR: { ...VLB, torso: 'vlR', sleeve: '#f2e8d4', sleeveLen: 0.95, pants: 'skirt', skirtC: '#8ab09a', pantsC: '#8ab09a', shoe: '#c8a080', pearls: true },
  mgs: { h: 1.7, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.96, skin: '#9a6440', hair: 'capR', hairC: '#16100c', iris: '#2a1a10', torso: 'mgO', sleeve: '#e8742a', sleeveLen: 0.55, pants: 'jeans', pantsC: '#3a3e4a', shoe: '#f2f2ee', watch: true, thin: 0.98 },
  mma: { h: 1.55, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#b8804e', hair: 'bun', hairC: '#3a2a24', iris: '#2a1a10', torso: 'mmA', sleeve: '#2a9a9a', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a9a9a', pantsC: '#2a9a9a', shoe: '#c8a080', slipper: true, apron: 'apronM', apronTie: '#c83a3a', earring: true, belly: 1.05 },
  nvy: { h: 1.54, headR: 0.155, headS: [0.98, 1.03, 1], eyeK: 0.88, browK: 1.2, skin: '#c48a5e', hair: 'bob', hairC: '#2a1e1a', iris: '#2a1a10', torso: 'nvA', sleeve: '#6a2a5a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#2a2a34', pantsC: '#2a2a34', shoe: '#5a3a24', glasses: true, earring: true, belly: 1.06 },
});
// ===================== "Ang Tatlong Magkakaibigan sa Sitio Condring" =====================
// SARAH JEAN "Sargen" (braids): kid orange floral dress; college sky-blue blouse + ID lanyard; plaza lavender top + cream cardigan; karinderya coral tee + green apron; toga; bride; ending emerald wrap blouse
// NICE (long brown hair, pink clips): kid pink dress; college red off-shoulder polka top + denim skirt; party champagne lace gown (Sarah Jean's dress); toga
// ANGELICA (bob + headband): kid green dress; college mustard striped knit; toga. LIAM: black tee under a denim jacket; toga.
// HUNTER: heather-grey pocket tee + khaki shorts + tsinelas; navy suit + burgundy tie (stage); wedding barong; ending white polo
Object.assign(TEX, {
  sjK: () => plainTex('#f29a4a', (g, w, h) => { flowers(g, w, h, '#fbf2d8', 32); g.fillStyle = '#fbf2d8'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#d8702a'; g.fillRect(0, h * 0.62, w, 10); }),
  niK: () => plainTex('#f28ab8', (g, w, h) => { dots(g, w, h, '#fbe8f2', 5, 26); g.fillStyle = '#fbfbf8'; lace(g, w * 0.36, w * 0.64, 10, 7, '#fbfbf8'); g.fillStyle = '#d8608e'; g.fillRect(0, h * 0.6, w, 10); }),
  anK: () => plainTex('#5aa86a', (g, w, h) => { g.fillStyle = '#fbf6e0'; for (let y = 20; y < h; y += 40) g.fillRect(0, y, w, 8); g.fillStyle = '#3f8a4f'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  sjC: () => plainTex('#9ac8ea', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; for (let x = 0; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } collar(g, w, '#fbfbf8', 40); btns(g, w * 0.5, [60, 100, 140, 180], '#fbfbf8', 5);
    g.fillStyle = '#7aaed6'; g.fillRect(w * 0.6, 70, 40, 34); g.strokeStyle = '#2a4a8a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.43, 0); g.lineTo(w * 0.47, 120); g.moveTo(w * 0.57, 0); g.lineTo(w * 0.53, 120); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.45, 118, 26, 34); g.fillStyle = '#2a4a8a'; g.fillRect(w * 0.45 + 4, 122, 18, 10); }),
  sjP: () => plainTex('#efe4cc', (g, w, h) => { knit(g, w, h, 'rgba(160,140,100,0.2)'); g.fillStyle = '#b8a0d8'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 60); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.6, h); g.lineTo(w * 0.4, h); g.fill(); lace(g, w * 0.4, w * 0.6, 62, 4, '#fbf6ff'); btns(g, w * 0.37, [70, 120, 170], '#c8a060', 5); btns(g, w * 0.63, [70, 120, 170], '#c8a060', 5); }),
  sjW: () => plainTex('#f2806a', (g, w, h) => { g.fillStyle = '#e06a54'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 20, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbf2e8'; g.fillRect(0, h - 16, w, 5); }),
  apronK: () => plainTex('#2a7a5a', (g, w, h) => { g.fillStyle = '#fbf6e0'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 6, h); g.fillStyle = '#226a4c'; g.fillRect(w * 0.4, h * 0.45, w * 0.2, 40); }),
  sjE: () => plainTex('#1f7a6a', (g, w, h) => { g.fillStyle = '#186a5a'; g.beginPath(); g.moveTo(w * 0.34, 0); g.lineTo(w * 0.58, h * 0.7); g.lineTo(w * 0.62, h * 0.7); g.lineTo(w * 0.42, 0); g.fill(); g.fillStyle = '#f6e8c0'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.6, 0); g.fill();
    g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.64, 70, 9, 0, 7); g.fill(); g.fillStyle = '#c89a30'; g.fillRect(0, h * 0.72, w, 8); }),
  niC: () => plainTex('#d8283a', (g, w, h) => { dots(g, w, h, '#fbeef0', 4, 24); g.fillStyle = '#d8a67c'; g.fillRect(0, 0, w, 20); g.fillStyle = '#fbfbf8'; lace(g, 0, w, 22, 6, '#fbfbf8'); g.fillStyle = '#a81e2e'; g.fillRect(0, h * 0.7, w, 10); }),
  niY: () => plainTex('#f2dc9a', (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 53) % h, 2.5, 0, 7); g.fill(); } g.fillStyle = '#e8c870'; g.beginPath(); g.ellipse(w * 0.5, 0, 60, 30, 0, 0, Math.PI); g.fill(); lace(g, w * 0.36, w * 0.64, 30, 6, '#fbf6e6');
    g.fillStyle = '#c8a040'; g.fillRect(0, h * 0.52, w, 12); g.fillStyle = '#fbf6e6'; g.beginPath(); g.arc(w * 0.5, h * 0.52 + 6, 12, 0, 7); g.fill(); }),
  anC: () => plainTex('#e8b83a', (g, w, h) => { g.fillStyle = '#fbf2d8'; for (let y = 8; y < h; y += 34) g.fillRect(0, y, w, 12); knit(g, w, h, 'rgba(120,80,20,0.15)'); g.fillStyle = '#c8962a'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); }),
  liC: () => plainTex('#4a6a9a', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 18, h); g.stroke(); }
    g.fillStyle = '#1e1e24'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.58, h); g.lineTo(w * 0.42, h); g.fill(); g.fillStyle = '#e8e4d8'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('♪', w * 0.5, 110);
    g.fillStyle = '#3f5c88'; for (const s of [0.3, 0.7]) g.fillRect(w * s - 22, 60, 44, 36); btns(g, w * 0.36, [80, 130, 180], '#c8b080', 5); btns(g, w * 0.64, [80, 130, 180], '#c8b080', 5); }),
  huT: () => plainTex('#9a9ea4', (g, w, h) => { noise2(g, w, h); g.fillStyle = '#8a8e94'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); g.fillStyle = '#8a8e94'; g.fillRect(w * 0.6, 60, 40, 40); g.fillStyle = '#7a7e84'; g.fillRect(w * 0.6, 60, 40, 5); }),
  huS: () => plainTex('#1f2a4a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 110); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#7a1a2a'; g.beginPath(); g.moveTo(w * 0.48, 14); g.lineTo(w * 0.52, 14); g.lineTo(w * 0.535, 96); g.lineTo(w * 0.5, 110); g.lineTo(w * 0.465, 96); g.fill();
    g.fillStyle = '#16203a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 52, 0); g.lineTo(w * 0.5 + s * 14, 112); g.lineTo(w * 0.5 + s * 30, 112); g.lineTo(w * 0.5 + s * 70, 0); g.fill(); } btns(g, w * 0.5, [140, 180], '#2a2a30', 5);
    g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.64, 70, 26, 8); g.fillStyle = '#16203a'; g.fillRect(w * 0.62, 78, 40, 3); }),
  huB: () => plainTex('#f6f0dc', (g, w, h) => barong(g, w, h, '#f6f0dc', 'rgba(180,150,90,0.6)')),
  huE: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#1f7a6a', 36); btns(g, w * 0.5, [50, 84], '#1f7a6a', 4); g.fillStyle = '#1f7a6a'; g.fillRect(0, h - 14, w, 6); g.fillStyle = '#1f7a6a'; g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.fillText('SK', w * 0.66, 90); }),
  nwG: () => plainTex('#f2a0b8', (g, w, h) => { flowers(g, w, h, '#fbfbf8', 28); g.fillStyle = '#d8809a'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  emc: () => plainTex('#efe6cc', (g, w, h) => barong(g, w, h, '#efe6cc', 'rgba(120,110,80,0.45)')),
  kd1: () => plainTex('#3a8ad0', (g, w, h) => { g.fillStyle = '#fbfbf8'; for (let y = 10; y < h; y += 30) g.fillRect(0, y, w, 10); g.fillStyle = '#2a6ab0'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); }),
  kd2: () => plainTex('#f2c84a', (g, w, h) => { heartsT(g, w, h, '#fbfbf8', 30, 6); g.fillStyle = '#fbfbf8'; lace(g, w * 0.36, w * 0.64, 10, 7, '#fbfbf8'); }),
});
const noise2 = (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 900; i++) g.fillRect((i * 97) % w, (i * 61) % h, 2, 2); };
const SJB = { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.06, skin: '#c8926a', hair: 'braids', hairC: '#1e1410', iris: '#3a2416', earring: true, earringC: '#fbf6ee', thin: 0.88 };
const NIB = { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, browK: 1.2, skin: '#e0b090', hair: 'long', hairC: '#5a321e', iris: '#3a2416', earring: true, earringC: '#f2c94c', thin: 0.86 };
const ANB = { h: 1.56, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.02, browK: 1.15, skin: '#b8784a', hair: 'bob', hairC: '#1a1210', iris: '#2a1a10', headband: '#e85a8a', thin: 0.9 };
const LIB = { h: 1.74, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.96, skin: '#c48a5e', hair: 'messy', hairC: '#16100c', iris: '#2a1a10', thin: 0.95 };
const HUB = { h: 1.76, headR: 0.15, headS: [0.95, 1.06, 1], eyeK: 0.94, skin: '#b07c54', hair: 'neat', hairC: '#120e0c', iris: '#2a1a10', thin: 0.97 };
const KIDB = { h: 1.1, headR: 0.15, eyeK: 1.14, iris: '#2a1a10', sleeveLen: 0.3, pants: 'skirt', shoe: '#e8584a', slipper: true, thin: 0.95 };
Object.assign(DEFS, {
  sjK: { ...KIDB, skin: SJB.skin, hair: 'braids', hairC: SJB.hairC, torso: 'sjK', sleeve: '#f29a4a', skirtC: '#f29a4a', pantsC: '#f29a4a' },
  niK: { ...KIDB, skin: NIB.skin, hair: 'pony', hairC: NIB.hairC, torso: 'niK', sleeve: '#f28ab8', skirtC: '#f28ab8', pantsC: '#f28ab8', shoe: '#fbfbf8' },
  anK: { ...KIDB, skin: ANB.skin, hair: 'bob', hairC: ANB.hairC, torso: 'anK', sleeve: '#5aa86a', skirtC: '#5aa86a', pantsC: '#5aa86a', shoe: '#f2c230' },
  sjC: { ...SJB, torso: 'sjC', sleeve: '#9ac8ea', sleeveLen: 0.35, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8' },
  sjP: { ...SJB, torso: 'sjP', sleeve: '#efe4cc', sleeveLen: 0.95, pants: 'skirt', skirtC: '#5a4a7a', pantsC: '#5a4a7a', shoe: '#c8a080' },
  sjW: { ...SJB, torso: 'sjW', sleeve: '#f2806a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3a52', shoe: '#2a6ab0', slipper: true, apron: 'apronK', apronTie: '#1f5a40' },
  sjH: { ...SJB, torso: 'sjW', sleeve: '#f2806a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3a52', shoe: '#2a6ab0', slipper: true },
  sjG: { ...SJB, torso: 'toga', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#1a1a1e', grad: true },
  sjBr: { ...SJB, hair: 'veil', torso: 'gown', sleeve: '#fbf8f2', sleeveLen: 0.35, pants: 'skirt', skirtC: '#fbf8f2', pantsC: '#fbf8f2', shoe: '#f2e6d8', gown: true, pearls: true },
  sjE: { ...SJB, torso: 'sjE', sleeve: '#1f7a6a', sleeveLen: 0.55, pants: 'skirt', skirtC: '#f2e8d0', pantsC: '#f2e8d0', shoe: '#c8a060', earringC: '#e8c050' },
  niC: { ...NIB, torso: 'niC', sleeve: '#e0b090', sleeveLen: 0.02, pants: 'skirt', skirtC: '#4a6a9a', pantsC: '#4a6a9a', shoe: '#d8283a' },
  niY: { ...NIB, torso: 'niY', sleeve: '#e0b090', sleeveLen: 0.02, pants: 'skirt', skirtC: '#f2dc9a', pantsC: '#f2dc9a', shoe: '#e8c870', gown: true, pearls: true },
  niG: { ...NIB, torso: 'toga', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#d8283a', grad: true },
  anC: { ...ANB, torso: 'anC', sleeve: '#e8b83a', sleeveLen: 0.55, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#fbfbf8' },
  anG: { ...ANB, torso: 'toga', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#1a1a1e', grad: true },
  liC: { ...LIB, torso: 'liC', sleeve: '#4a6a9a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#22283a', shoe: '#fbfbf8', watch: true },
  liG: { ...LIB, torso: 'toga', sleeve: '#17171d', sleeveLen: 1, pants: 'slacks', pantsC: '#17171d', shoe: '#1a1a1e', grad: true },
  huT: { ...HUB, torso: 'huT', sleeve: '#9a9ea4', sleeveLen: 0.32, pants: 'shorts', pantsC: '#b8a47a', shoe: '#2a2a30', slipper: true },
  huS: { ...HUB, torso: 'huS', sleeve: '#1f2a4a', sleeveLen: 1, pants: 'slacks', pantsC: '#1f2a4a', shoe: '#5a3a22', watch: true },
  huB: { ...HUB, torso: 'huB', sleeve: '#f6f0dc', sleeveLen: 1, pants: 'plain', pantsC: '#16161a', shoe: '#1a1210', watch: true },
  huE: { ...HUB, torso: 'huE', sleeve: '#fbfbf8', sleeveLen: 0.32, pants: 'slacks', pantsC: '#c8b48a', shoe: '#5a3a22', watch: true },
  nwG: { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, skin: '#d8a67c', hair: 'pony', hairC: '#3a2216', iris: '#3a2416', torso: 'nwG', sleeve: '#f2a0b8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#fbfbf8', pantsC: '#fbfbf8', shoe: '#f2a0b8', earring: true, thin: 0.88 },
  emc: { h: 1.68, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.88, skin: '#a8704a', hair: 'neat', hairC: '#2a2428', iris: '#2a1a10', torso: 'emc', sleeve: '#efe6cc', sleeveLen: 1, pants: 'plain', pantsC: '#22242c', shoe: '#1a1210', glasses: true, belly: 1.04 },
  kd1: { h: 1.02, headR: 0.15, eyeK: 1.16, skin: '#c08a5e', hair: 'neat', hairC: '#16100c', iris: '#2a1a10', torso: 'kd1', sleeve: '#3a8ad0', sleeveLen: 0.3, pants: 'shorts', pantsC: '#c8b48a', shoe: '#fbfbf8', shortLeg: true },
  kd2: { h: 0.92, headR: 0.15, eyeK: 1.18, skin: '#c8926a', hair: 'braids', hairC: '#1e1410', iris: '#3a2416', torso: 'kd2', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f2c84a', pantsC: '#f2c84a', shoe: '#f28ab8', thin: 0.95 },
});
// ===================== "Ang Payong sa Bag Ko" =====================
Object.assign(TEX, {
  teH: () => plainTex('#b8a0d8', (g, w, h) => { flowers(g, w, h, 'rgba(255,255,255,0.55)', 34); g.fillStyle = '#9a80c0'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbf6ff'; g.fillRect(w * 0.6, 70, 38, 34); g.fillStyle = '#9a80c0'; g.fillRect(w * 0.6, 70, 38, 4); }),
  teO: () => plainTex('#e8b84a', (g, w, h) => { knit(g, w, h, 'rgba(120,80,20,0.12)'); collar(g, w, '#fbf6e8', 44); btns(g, w * 0.5, [60, 100, 140, 180], '#fbf6e8', 5);
    g.strokeStyle = '#1f4a8a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.47, 120); g.moveTo(w * 0.58, 0); g.lineTo(w * 0.53, 120); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.45, 118, 26, 34); g.fillStyle = '#1f4a8a'; g.fillRect(w * 0.45, 118, 26, 8); g.fillStyle = '#c8962a'; g.fillRect(0, h - 18, w, 8); }),
  teD: () => plainTex('#c8283a', (g, w, h) => { dots(g, w, h, 'rgba(255,240,240,0.6)', 3, 22); g.fillStyle = '#e0b090'; g.beginPath(); g.ellipse(w * 0.5, 0, 60, 30, 0, 0, Math.PI); g.fill(); lace(g, w * 0.34, w * 0.66, 30, 6, '#fbf2f2'); g.fillStyle = '#9a1a2a'; g.fillRect(0, h * 0.62, w, 10); }),
  teM: () => plainTex('#8ac8b0', (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.3)'; for (let y = 0; y < h; y += 28) g.fillRect(0, y, w, 8); g.fillStyle = '#6aa890'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  raT: () => plainTex('#5a6a7a', (g, w, h) => { collar(g, w, '#4a5a6a', 40); btns(g, w * 0.5, [56, 96, 136, 176], '#d8d8d0', 5); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.6, 62, 62, 24); g.fillStyle = '#c8283a'; g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.fillText('RAMIL', w * 0.6 + 31, 80);
    g.fillStyle = 'rgba(30,24,20,0.35)'; for (const [x, y, r] of [[0.3, 150, 14], [0.36, 170, 8], [0.72, 190, 12]]) { g.beginPath(); g.arc(w * x, y, r, 0, 7); g.fill(); } g.fillStyle = '#4a5a6a'; g.fillRect(w * 0.3, 100, 40, 34); }),
  raH: () => plainTex('#3a6a4a', (g, w, h) => { plaid(g, w, h, '#2a4a34', '#c8b070'); collar(g, w, '#2a4a34', 36); btns(g, w * 0.5, [60, 100, 140], '#e8e0c8', 4); g.fillStyle = '#f6f2e8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.58, 0); g.fill(); }),
  raR: () => plainTex('#f2c230', (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 40; i++) g.fillRect((i * 83) % w, (i * 47) % h, 3, 12); g.fillStyle = '#d8a820'; g.fillRect(w * 0.49, 0, 6, h); btns(g, w * 0.5, [50, 100, 150, 200], '#2a2a30', 5); g.fillStyle = '#e0b020'; g.fillRect(w * 0.28, 140, 50, 40); g.fillRect(w * 0.64, 140, 50, 40); }),
  raS: () => plainTex('#2a5a9a', (g, w, h) => { collar(g, w, '#1f4a80', 40); g.fillStyle = '#c8c8c0'; g.fillRect(w * 0.49, 30, 5, h - 30); g.fillStyle = '#f2c230'; g.fillRect(0, 150, w, 10); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.6, 62, 62, 24); g.fillStyle = '#1f4a80'; g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.fillText('RAMIL', w * 0.6 + 31, 80); }),
  daG: () => plainTex('#1e1e24', (g, w, h) => { g.fillStyle = '#3af0a0'; g.fillRect(0, 60, w, 8); g.fillRect(0, 76, w, 4); g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('BEAST', w * 0.5, 140); g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(w * 0.5, 0, 70, 40, 0, 0, Math.PI); g.fill(); }),
  daN: () => plainTex('#f2f0ea', (g, w, h) => { g.fillStyle = '#e85a3a'; for (let y = 10; y < h; y += 46) for (let x = (y % 92 ? 23 : 0); x < w; x += 46) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y + 18); g.lineTo(x - 12, y + 18); g.fill(); } g.fillStyle = '#2a8a9a'; for (let y = 30; y < h; y += 46) for (let x = 12; x < w; x += 46) g.fillRect(x, y, 10, 10);
    collar(g, w, '#e8e4d8', 46); g.strokeStyle = '#e8c050'; g.lineWidth = 4; g.beginPath(); g.arc(w * 0.5, 0, 46, 0.3, Math.PI - 0.3); g.stroke(); }),
  naD: () => plainTex('#5aa0b8', (g, w, h) => { flowers(g, w, h, '#fbf2d8', 30); g.fillStyle = '#4a8aa0'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); lace(g, 0, w, h - 14, 6, '#fbf6ee'); g.fillStyle = '#fbf6ee'; g.fillRect(w * 0.62, 100, 46, 40); }),
  coW: () => plainTex('#3a5a8a', (g, w, h) => { collar(g, w, '#fbfbf8', 40); btns(g, w * 0.5, [60, 100, 140], '#fbfbf8', 4); g.strokeStyle = '#c8283a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.47, 120); g.moveTo(w * 0.58, 0); g.lineTo(w * 0.53, 120); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.45, 118, 26, 34); }),
});
const TEB = { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, browK: 1.1, skin: '#d4a078', hair: 'pony', hairC: '#3a2216', iris: '#3a2416', earring: true, earringC: '#f2c94c', thin: 0.87 };
const RAB = { h: 1.72, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.92, skin: '#a8704a', hair: 'neat', hairC: '#16100c', iris: '#2a1a10', thin: 0.98 };
const DAB = { h: 1.78, headR: 0.15, headS: [0.95, 1.06, 1], eyeK: 0.94, skin: '#c48a5e', hair: 'messy', hairC: '#2a1a12', iris: '#2a1a10', thin: 1.04 };
const NAB = { h: 1.52, headR: 0.15, headS: [0.98, 1.03, 1], eyeK: 0.9, skin: '#b8805a', hair: 'bun', hairC: '#8a8480', iris: '#2a1a10', glasses: true, belly: 1.05, earring: true, earringC: '#e8e0c8' };
Object.assign(DEFS, {
  teH: { ...TEB, torso: 'teH', sleeve: '#b8a0d8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#f2a0b8', slipper: true },
  teO: { ...TEB, torso: 'teO', sleeve: '#e8b84a', sleeveLen: 0.55, pants: 'slacks', pantsC: '#22222a', shoe: '#2a1a14', watch: true },
  teD: { ...TEB, torso: 'teD', sleeve: '#d4a078', sleeveLen: 0.02, pants: 'skirt', skirtC: '#c8283a', pantsC: '#c8283a', shoe: '#f2e6d8' },
  teM: { ...TEB, torso: 'teM', sleeve: '#8ac8b0', sleeveLen: 0.3, pants: 'jeans', pantsC: '#4a5a7a', shoe: '#fbfbf8' },
  raT: { ...RAB, torso: 'raT', sleeve: '#5a6a7a', sleeveLen: 0.32, pants: 'slacks', pantsC: '#3a4250', shoe: '#2a2a30', watch: true },
  raH: { ...RAB, torso: 'raH', sleeve: '#3a6a4a', sleeveLen: 0.32, pants: 'shorts', pantsC: '#b8a47a', shoe: '#2a6ab0', slipper: true },
  raR: { ...RAB, torso: 'raR', sleeve: '#f2c230', sleeveLen: 1, pants: 'slacks', pantsC: '#3a4250', shoe: '#2a6ab0', slipper: true },
  raS: { ...RAB, torso: 'raS', sleeve: '#2a5a9a', sleeveLen: 1, pants: 'slacks', pantsC: '#2a5a9a', shoe: '#2a2a30', watch: true },
  daG: { ...DAB, torso: 'daG', sleeve: '#c48a5e', sleeveLen: 0.02, pants: 'shorts', pantsC: '#2a2a30', shoe: '#3af0a0', watch: true },
  daN: { ...DAB, torso: 'daN', sleeve: '#f2f0ea', sleeveLen: 0.32, pants: 'jeans', pantsC: '#1e2230', shoe: '#fbfbf8', watch: true },
  naD: { ...NAB, torso: 'naD', sleeve: '#5aa0b8', sleeveLen: 0.35, pants: 'skirt', skirtC: '#5aa0b8', pantsC: '#5aa0b8', shoe: '#c8a080', slipper: true },
  coW: { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.02, skin: '#e0b090', hair: 'bob', hairC: '#2a1a12', iris: '#3a2416', torso: 'coW', sleeve: '#3a5a8a', sleeveLen: 0.55, pants: 'skirt', skirtC: '#22222a', pantsC: '#22222a', shoe: '#2a1a14', earring: true, thin: 0.88 },
});
// ===================== "Masaya Na Siya sa Iba" =====================
// LIANNE: cream blouse + caramel cardigan with a pendant (now), pink polka-dot dress (the happy years), grey hoodie (the bad nights),
// teal sports top (jogging), white baker's shirt + red "LI" apron (baking / the bakeshop).
// PAOLO: sky-blue polo with a pocket (now), navy striped tee (then), white office shirt with a loosened tie (the fight).
// BEA: orange print blouse (café), yellow hoodie (home visits), lilac sports top (jogging). CELINE: white sundress with blue flowers. Customer: green shirt.
Object.assign(TEX, {
  lnC: () => plainTex('#f6efe2', (g, w, h) => { g.fillStyle = '#b87a44'; g.fillRect(0, 0, w * 0.3, h); g.fillRect(w * 0.7, 0, w * 0.3, h); knit(g, w, h, 'rgba(90,50,20,0.10)');
    g.fillStyle = '#9a6234'; g.fillRect(w * 0.29, 0, 6, h); g.fillRect(w * 0.7 - 6, 0, 6, h); btns(g, w * 0.32, [70, 120, 170], '#f2e0c0', 5);
    g.strokeStyle = '#d8b040'; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.5, 0, 52, 0.5, Math.PI - 0.5); g.stroke(); g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.5, 50, 8, 0, 7); g.fill(); }),
  lnF: () => plainTex('#f2a8c0', (g, w, h) => { dots(g, w, h, 'rgba(255,255,255,0.75)', 5, 26); g.fillStyle = '#e88aa8'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 26, 0, 0, Math.PI); g.fill(); lace(g, w * 0.36, w * 0.64, 28, 5, '#fff4f8'); g.fillStyle = '#c85a80'; g.fillRect(0, h * 0.64, w, 10); }),
  lnN: () => plainTex('#7a7e88', (g, w, h) => { g.fillStyle = '#6a6e78'; g.beginPath(); g.ellipse(w * 0.5, 0, 70, 40, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#f2f2f2'; g.lineWidth = 3; for (const x of [0.44, 0.56]) { g.beginPath(); g.moveTo(w * x, 30); g.lineTo(w * x, 100); g.stroke(); }
    g.fillStyle = '#6a6e78'; g.fillRect(w * 0.3, 150, w * 0.4, 60); g.fillStyle = '#5a5e68'; g.fillRect(w * 0.3, 150, w * 0.4, 4); }),
  lnJ: () => plainTex('#2aa8a0', (g, w, h) => { g.fillStyle = '#f2f2ee'; g.fillRect(w * 0.2, 0, 8, h); g.fillRect(w * 0.78, 0, 8, h); g.fillStyle = '#1f8a84'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); zipper(g, w * 0.5, 90, '#f2f2ee'); }),
  lnW: () => plainTex('#fbfaf6', (g, w, h) => { collar(g, w, '#efeae0', 40); btns(g, w * 0.5, [60, 100], '#c8c0b0', 4); }),
  lnAp: () => plainTex('#c8323a', (g, w, h) => { g.fillStyle = '#a82a32'; g.fillRect(0, 0, w, 14); g.fillStyle = '#fbf2e6'; g.beginPath(); g.arc(w * 0.5, h * 0.42, 34, 0, 7); g.fill();
    g.fillStyle = '#c8323a'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LI', w * 0.5, h * 0.42 + 2); g.fillStyle = '#a82a32'; g.fillRect(w * 0.3, h * 0.7, w * 0.4, 40); g.fillStyle = '#fbf2e6'; g.fillRect(w * 0.3, h * 0.7, w * 0.4, 4); }),
  paC: () => plainTex('#7ab8e0', (g, w, h) => { collar(g, w, '#5a98c8', 44); btns(g, w * 0.5, [40, 70], '#fbfbf8', 4); g.fillStyle = '#6aa8d4'; g.fillRect(w * 0.62, 90, 40, 40); g.fillStyle = '#f2f2ee'; g.fillRect(w * 0.62, 90, 40, 5); g.fillStyle = '#2a4a7a'; g.fillRect(w * 0.3, 100, 14, 14); }),
  paF: () => plainTex('#26355a', (g, w, h) => { g.fillStyle = '#e8e4d8'; for (let y = 40; y < h; y += 34) g.fillRect(0, y, w, 9); g.fillStyle = '#1e2a48'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 24, 0, 0, Math.PI); g.fill(); }),
  paW: () => plainTex('#f6f6f2', (g, w, h) => { collar(g, w, '#e8e8e2', 40); btns(g, w * 0.5, [80, 120, 160, 200], '#c8c8c0', 4); g.fillStyle = '#7a2a3a'; g.beginPath(); g.moveTo(w * 0.47, 36); g.lineTo(w * 0.53, 36); g.lineTo(w * 0.56, 150); g.lineTo(w * 0.5, 170); g.lineTo(w * 0.44, 150); g.fill(); g.fillStyle = '#5a1a2a'; g.fillRect(w * 0.46, 36, w * 0.08, 18); }),
  beC: () => plainTex('#f28a3a', (g, w, h) => { flowers(g, w, h, 'rgba(255,240,210,0.7)', 32); g.fillStyle = '#d8702a'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#2a2a30'; g.fillRect(0, h - 26, w, 12); g.fillStyle = '#e8c050'; g.fillRect(w * 0.47, h - 28, 26, 16); }),
  beH: () => plainTex('#f2c84a', (g, w, h) => { g.fillStyle = '#e0b030'; g.beginPath(); g.ellipse(w * 0.5, 0, 70, 40, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e0b030'; g.fillRect(w * 0.3, 150, w * 0.4, 60); g.fillStyle = '#c84a3a'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('☺', w * 0.5, 120); }),
  beJ: () => plainTex('#b89ad8', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 70, w, 6); g.fillRect(0, 84, w, 3); g.fillStyle = '#9a7ac0'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 24, 0, 0, Math.PI); g.fill(); }),
  ceC: () => plainTex('#fbfbf8', (g, w, h) => { flowers(g, w, h, '#5a8ad8', 30); g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(w * 0.34, 0); g.lineTo(w * 0.5, 44); g.lineTo(w * 0.66, 0); g.fill(); g.fillStyle = '#3a6ac0'; g.fillRect(0, h * 0.62, w, 8); }),
  cuC: () => plainTex('#5aa05a', (g, w, h) => { collar(g, w, '#4a8a4a', 38); btns(g, w * 0.5, [56, 96], '#f2f2ee', 4); g.fillStyle = '#4a8a4a'; g.fillRect(w * 0.6, 84, 40, 36); }),
});
const LNB = { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.06, browK: 1.1, skin: '#d8a47a', hair: 'long', hairC: '#221410', iris: '#3a2416', earring: true, earringC: '#e8c050', thin: 0.86 };
const PAB = { h: 1.75, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.94, skin: '#c4885a', hair: 'neat', hairC: '#1a120e', iris: '#2a1a10', thin: 1.0 };
const BEB = { h: 1.56, headR: 0.15, headS: [0.98, 1.03, 1], eyeK: 1.08, skin: '#b8784e', hair: 'bob', hairC: '#3a2418', iris: '#2a1a10', earring: true, earringC: '#f2a040', thin: 0.92, glasses: true };
const CEB = { h: 1.62, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, skin: '#e8bc94', hair: 'pony', hairC: '#7a4a2a', iris: '#4a2e1a', earring: true, earringC: '#fbf6ee', thin: 0.86 };
Object.assign(DEFS, {
  lnC: { ...LNB, torso: 'lnC', sleeve: '#b87a44', sleeveLen: 0.95, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8', watch: true },
  lnF: { ...LNB, torso: 'lnF', sleeve: '#f2a8c0', sleeveLen: 0.2, pants: 'skirt', skirtC: '#f2a8c0', pantsC: '#f2a8c0', shoe: '#fbf2f2' },
  lnN: { ...LNB, torso: 'lnN', sleeve: '#7a7e88', sleeveLen: 1, pants: 'plain', pantsC: '#3a3a44', shoe: '#c8a080', slipper: true },
  lnJ: { ...LNB, torso: 'lnJ', sleeve: '#2aa8a0', sleeveLen: 0.3, pants: 'shorts', pantsC: '#22242c', shoe: '#f25a6a' },
  lnB: { ...LNB, torso: 'lnW', sleeve: '#fbfaf6', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a2a30', shoe: '#2a1a14', apron: 'lnAp', apronTie: false, watch: true },
  paC: { ...PAB, torso: 'paC', sleeve: '#7ab8e0', sleeveLen: 0.32, pants: 'slacks', pantsC: '#c8b48a', shoe: '#5a3a22', watch: true },
  paF: { ...PAB, torso: 'paF', sleeve: '#26355a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8' },
  paW: { ...PAB, torso: 'paW', sleeve: '#f6f6f2', sleeveLen: 1, pants: 'slacks', pantsC: '#2a2e3a', shoe: '#1a1210', watch: true },
  beC: { ...BEB, torso: 'beC', sleeve: '#f28a3a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#3a5a8a', pantsC: '#3a5a8a', shoe: '#f2e6d8' },
  beH: { ...BEB, torso: 'beH', sleeve: '#f2c84a', sleeveLen: 1, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8' },
  beJ: { ...BEB, torso: 'beJ', sleeve: '#b89ad8', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a2a30', shoe: '#9a7ac0' },
  ceC: { ...CEB, torso: 'ceC', sleeve: '#e8bc94', sleeveLen: 0.02, pants: 'skirt', skirtC: '#fbfbf8', pantsC: '#fbfbf8', shoe: '#e8c8a8', watch: true },
  cuC: { h: 1.6, headR: 0.15, headS: [0.98, 1.03, 1], eyeK: 1.0, skin: '#c8926a', hair: 'bun', hairC: '#2a1a12', iris: '#2a1a10', torso: 'cuC', sleeve: '#5aa05a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a3a5a', pantsC: '#2a3a5a', shoe: '#2a1a14', earring: true, thin: 0.9 },
});
// ===================== "Walang Mararating" =====================
// NOEL: faded red tee with a patch (kid), charcoal tee with a yellow bolt + red reversed cap (kanto years), grey work shirt + hard hat + towel (construction),
// white tee + green "N" apron + cap (the turon stall), maroon polo + green apron (karinderya), navy polo with the gold "N" logo (the boss, every branch).
// TITA BABY: floral house duster (then), plum blouse with a brooch + glasses (now). CARLO: school polo with a gold medal (kid), checked shirt (now).
// MAMA CORA: cream top + blue cardigan (airport), maroon blouse (homecoming). PAPA: grey work shirt. BOGS: red "23" jersey + cap (kanto), white cook shirt + black apron (now).
// ANTON: orange work shirt + hard hat (site), teal polo + glasses (always with the notebook). The group, students, the queue, a tanod, the staff.
const noN = (g, x, y, r, bg, fg) => { g.fillStyle = bg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = fg; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 4, 0, 7); g.stroke(); g.fillStyle = fg; g.font = `bold ${Math.round(r * 1.25)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', x, y + 2); };
Object.assign(TEX, {
  noK: () => plainTex('#c8503a', (g, w, h) => { g.fillStyle = '#b8402e'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8d8a0'; g.fillRect(w * 0.6, 120, 34, 28); g.strokeStyle = '#7a3a2a'; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(w * 0.6, 120, 34, 28); g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 180, w, 30); }),
  noT: () => plainTex('#2e3036', (g, w, h) => { g.fillStyle = '#25272c'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w * 0.53, 60); g.lineTo(w * 0.45, 118); g.lineTo(w * 0.51, 118); g.lineTo(w * 0.46, 170); g.lineTo(w * 0.57, 104); g.lineTo(w * 0.51, 104); g.lineTo(w * 0.56, 60); g.fill(); }),
  noW: () => plainTex('#8a8e92', (g, w, h) => { collar(g, w, '#7a7e82', 36); btns(g, w * 0.5, [56, 96, 136], '#d8d8d2', 4); g.fillStyle = '#7a7e82'; g.fillRect(w * 0.3, 80, 40, 36); g.fillStyle = 'rgba(90,70,50,0.25)'; for (let i = 0; i < 14; i++) g.fillRect((i * 97) % w, 120 + (i * 37) % 120, 14, 8); }),
  noS: () => plainTex('#fbfbf6', (g, w, h) => { g.fillStyle = '#eeeee6'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  noC: () => plainTex('#4a6a8a', (g, w, h) => { g.fillStyle = '#3a5a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2f2ee'; g.fillRect(0, 150, w, 8); g.fillStyle = '#e8c050'; g.fillRect(w * 0.6, 90, 30, 6); }),
  noAp: () => plainTex('#2a8a4a', (g, w, h) => { g.fillStyle = '#1f6a3a'; g.fillRect(0, 0, w, 14); noN(g, w * 0.5, h * 0.4, 34, '#fbf2d8', '#2a8a4a'); g.fillStyle = '#1f6a3a'; g.fillRect(w * 0.3, h * 0.7, w * 0.4, 40); g.fillStyle = '#fbf2d8'; g.fillRect(w * 0.3, h * 0.7, w * 0.4, 4); }),
  noR: () => plainTex('#8a2a36', (g, w, h) => { collar(g, w, '#6a1e2a', 40); btns(g, w * 0.5, [50, 84], '#f2e6d0', 4); }),
  noB: () => plainTex('#1f2e52', (g, w, h) => { collar(g, w, '#16223e', 44); btns(g, w * 0.5, [42, 72], '#e8c050', 4); noN(g, w * 0.66, 100, 22, '#e8c050', '#1f2e52'); g.fillStyle = '#e8c050'; g.fillRect(0, h - 20, w, 6); }),
  tiB: () => plainTex('#5a9a8a', (g, w, h) => { flowers(g, w, h, 'rgba(250,210,120,0.85)', 30); g.fillStyle = '#4a8070'; g.beginPath(); g.ellipse(w * 0.5, 0, 60, 34, 0, 0, Math.PI); g.fill(); ruffle(g, w, 34, '#f2e6c8', 8); }),
  tiO: () => plainTex('#7a3a6a', (g, w, h) => { g.fillStyle = '#6a2a5a'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.62, 80, 11, 0, 7); g.fill(); g.fillStyle = '#fbf2d8'; g.beginPath(); g.arc(w * 0.62, 80, 5, 0, 7); g.fill(); btns(g, w * 0.5, [80, 120, 160], '#e8d8c0', 4); }),
  caK: () => plainTex('#f8f8f4', (g, w, h) => { collar(g, w, '#e8e8e2', 34); btns(g, w * 0.5, [50, 90, 130], '#d8d8d2', 4); g.strokeStyle = '#c8303a'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 96); g.lineTo(w * 0.58, 0); g.stroke(); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(w * 0.5, 108, 18, 0, 7); g.fill(); g.fillStyle = '#c89a20'; g.beginPath(); g.arc(w * 0.5, 108, 10, 0, 7); g.fill(); }),
  caA: () => plainTex('#e8eef6', (g, w, h) => { plaid(g, w, h, '#7a9ac8', '#c8d0e0'); collar(g, w, '#c8d4e8', 40); btns(g, w * 0.5, [56, 96, 136], '#f2f2ee', 4); }),
  coA: () => plainTex('#3a6aa8', (g, w, h) => { g.fillStyle = '#f6efe2'; g.fillRect(w * 0.32, 0, w * 0.36, h); knit(g, w, h, 'rgba(20,40,80,0.12)'); g.fillStyle = '#2e5a92'; g.fillRect(w * 0.31, 0, 6, h); g.fillRect(w * 0.69 - 6, 0, 6, h); btns(g, w * 0.34, [70, 120, 170], '#e8e8f2', 5); g.strokeStyle = '#d8b040'; g.lineWidth = 2; g.beginPath(); g.arc(w * 0.5, 0, 40, 0.6, Math.PI - 0.6); g.stroke(); }),
  coH: () => plainTex('#9a2a3a', (g, w, h) => { dots(g, w, h, 'rgba(255,230,210,0.45)', 3, 22); g.fillStyle = '#7a1e2a'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 28, 0, 0, Math.PI); g.fill(); lace(g, w * 0.38, w * 0.62, 26, 5, '#fbe8e0'); }),
  paN: () => plainTex('#6a6e66', (g, w, h) => { collar(g, w, '#5a5e56', 38); btns(g, w * 0.5, [56, 96, 136], '#c8c8c0', 4); g.fillStyle = '#5a5e56'; g.fillRect(w * 0.6, 80, 40, 36); }),
  boT: () => plainTex('#c8302a', (g, w, h) => { g.fillStyle = '#fbfbf6'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.58, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.42, 0); g.fill(); g.fillStyle = '#fbfbf6'; g.font = 'bold 74px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('23', w * 0.5, 120); g.fillStyle = '#a82a22'; g.fillRect(0, h - 20, w, 8); }),
  boA: () => plainTex('#f6f6f2', (g, w, h) => { g.fillStyle = '#e8e8e2'; for (const y of [50, 100]) for (const x of [0.42, 0.58]) { g.beginPath(); g.arc(w * x, y, 6, 0, 7); g.fill(); } g.fillStyle = '#d8d8d2'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  boAp: () => plainTex('#22242a', (g, w, h) => { g.fillStyle = '#16181c'; g.fillRect(0, 0, w, 14); noN(g, w * 0.5, h * 0.36, 30, '#e8c050', '#22242a'); g.fillStyle = '#e8c050'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('KAINAN NI NOEL', w * 0.5, h * 0.68); }),
  bk1: () => plainTex('#3a8a5a', (g, w, h) => { g.fillStyle = '#2e7a4a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2f2ee'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('☮', w * 0.5, 130); }),
  bk2: () => plainTex('#2a3a5a', (g, w, h) => { g.fillStyle = '#e8e4d8'; for (let y = 30; y < h; y += 30) g.fillRect(0, y, w, 8); }),
  anW: () => plainTex('#e87a2a', (g, w, h) => { collar(g, w, '#c8622a', 36); btns(g, w * 0.5, [56, 96], '#f2e6d0', 4); g.fillStyle = '#d8d8d2'; g.fillRect(0, 150, w, 10); g.fillRect(0, 170, w, 4); }),
  anC: () => plainTex('#2a8a8a', (g, w, h) => { collar(g, w, '#1f6a6a', 42); btns(g, w * 0.5, [44, 74], '#fbfbf6', 4); g.fillStyle = '#1f6a6a'; g.fillRect(w * 0.62, 84, 40, 38); g.fillStyle = '#f2c230'; g.fillRect(w * 0.64, 76, 4, 22); }),
  gr1: () => plainTex('#e87a9a', (g, w, h) => { dots(g, w, h, 'rgba(255,255,255,0.6)', 4, 24); g.fillStyle = '#c85a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); }),
  gr2: () => plainTex('#f2f0e6', (g, w, h) => { g.fillStyle = '#c8402a'; g.fillRect(w * 0.3, 40, w * 0.4, h); g.fillStyle = '#fbf2d8'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('SIOMAI', w * 0.5, 120); }),
  gr3: () => plainTex('#f2c84a', (g, w, h) => { flowers(g, w, h, 'rgba(255,255,255,0.6)', 34); collar(g, w, '#e0b030', 36); }),
  st1: () => TEX.kidSch(), st2: () => TEX.kidSch(), st3: () => TEX.kidSch(),
  q1: () => plainTex('#5aa0d8', (g, w, h) => { collar(g, w, '#3a80b8', 38); btns(g, w * 0.5, [56, 96], '#fbfbf6', 4); }),
  q2: () => plainTex('#e8b84a', (g, w, h) => { flowers(g, w, h, 'rgba(200,80,40,0.5)', 30); }),
  q3: () => plainTex('#6a4a8a', (g, w, h) => { g.fillStyle = '#f2f2ee'; for (let y = 40; y < h; y += 40) g.fillRect(0, y, w, 6); }),
  q4: () => plainTex('#d8584a', (g, w, h) => { g.fillStyle = '#b8402a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  tnd: () => plainTex('#2a5aa0', (g, w, h) => { g.fillStyle = '#f2f2ee'; g.fillRect(w * 0.32, 0, w * 0.36, h); g.fillStyle = '#f2d24a'; g.fillRect(0, 140, w * 0.32, 10); g.fillRect(w * 0.68, 140, w * 0.32, 10); g.fillStyle = '#fbfbf6'; g.font = 'bold 24px Arial'; g.textAlign = 'center'; g.fillText('TANOD', w * 0.17, 110); g.fillText('TANOD', w * 0.83, 110); }),
  sf1: () => plainTex('#fbfbf6', (g, w, h) => { collar(g, w, '#e8e8e2', 34); }),
});
const MRNOB = { headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.0, skin: '#b8784e', hair: 'neat', hairC: '#1a1210', iris: '#2a1a10', thin: 0.96 };
const MRTIB = { h: 1.56, headR: 0.155, headS: [1.0, 1.02, 1], eyeK: 0.95, skin: '#d2a27c', hair: 'bun', hairC: '#2a1a14', iris: '#2a1a10', belly: 1.12, earring: true, earringC: '#e8c050', thin: 1.05 };
const MRCOB = { h: 1.57, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, skin: '#c8926a', hair: 'pony', hairC: '#2a1a12', iris: '#3a2416', earring: true, earringC: '#f2e6d0', thin: 0.88 };
const MRBOB = { h: 1.72, headR: 0.155, headS: [1.0, 1.02, 1], eyeK: 0.95, skin: '#9a6a44', hair: 'cap', hairC: '#1a1414', iris: '#2a1a10', thin: 1.04 };
const MRANB = { h: 1.7, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 0.98, skin: '#c48a5e', hair: 'neat', hairC: '#120e0c', iris: '#2a1a10', glasses: true, thin: 0.94 };
Object.assign(DEFS, {
  noK: { ...MRNOB, h: 1.12, eyeK: 1.16, hair: 'messy', torso: 'noK', sleeve: '#c8503a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a4a6a', shoe: '#3a7ad0', slipper: true, shortLeg: true, thin: 0.92 },
  noT: { ...MRNOB, h: 1.66, hair: 'capR', torso: 'noT', sleeve: '#2e3036', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3e4a', shoe: '#2a2a30', slipper: true, thin: 0.9 },
  noW: { ...MRNOB, h: 1.72, hair: 'hardhat', torso: 'noW', sleeve: '#8a8e92', sleeveLen: 0.35, pants: 'jeans', pantsC: '#3a4258', shoe: '#5a3a22', towel: '#f2f0e6' },
  noC: { ...MRNOB, h: 1.72, torso: 'noC', sleeve: '#4a6a8a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#fbfbf8', watch: true },
  noS: { ...MRNOB, h: 1.72, hair: 'cap', torso: 'noS', sleeve: '#fbfbf6', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#fbfbf8', apron: 'noAp', apronTie: '#1a3a2a', watch: true },
  noR: { ...MRNOB, h: 1.73, torso: 'noR', sleeve: '#8a2a36', sleeveLen: 0.32, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#2a2a30', apron: 'noAp', apronTie: '#1a3a2a', watch: true },
  noB: { ...MRNOB, h: 1.74, torso: 'noB', sleeve: '#1f2e52', sleeveLen: 0.32, pants: 'slacks', pantsC: '#c8b48a', shoe: '#3a2418', watch: true },
  tiB: { ...MRTIB, torso: 'tiB', sleeve: '#5a9a8a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a9a8a', pantsC: '#5a9a8a', shoe: '#e8c8a0', slipper: true },
  tiO: { ...MRTIB, hairC: '#6a5a58', glasses: true, torso: 'tiO', sleeve: '#7a3a6a', sleeveLen: 0.55, pants: 'skirt', skirtC: '#2a2230', pantsC: '#2a2230', shoe: '#2a1a14' },
  caK: { ...MRNOB, h: 1.14, eyeK: 1.14, skin: '#d2a27c', torso: 'caK', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a3a6a', shoe: '#1a1a1e', shortLeg: true, thin: 0.9 },
  caA: { ...MRNOB, h: 1.71, skin: '#d2a27c', glasses: true, torso: 'caA', sleeve: '#e8eef6', sleeveLen: 0.95, pants: 'slacks', pantsC: '#2a2e3a', shoe: '#1a1210' },
  coA: { ...MRCOB, torso: 'coA', sleeve: '#3a6aa8', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#f2e6d8' },
  coH: { ...MRCOB, hair: 'bun', hairC: '#5a4a48', torso: 'coH', sleeve: '#9a2a3a', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a2a30', shoe: '#c8a080' },
  paN: { ...MRNOB, h: 1.74, skin: '#a86c44', hair: 'messy', torso: 'paN', sleeve: '#6a6e66', sleeveLen: 0.35, pants: 'jeans', pantsC: '#3a4258', shoe: '#3a2a1e', moustache: "#1a1210" },
  boT: { ...MRBOB, torso: 'boT', sleeve: '#9a6a44', sleeveLen: 0.02, pants: 'shorts', pantsC: '#c8302a', shoe: '#2a2a30', slipper: true },
  boA: { ...MRBOB, hair: 'capW', torso: 'boA', sleeve: '#f6f6f2', sleeveLen: 0.35, pants: 'slacks', pantsC: '#22242a', shoe: '#1a1a1e', apron: 'boAp', apronTie: '#1a3a2a' },
  bk1: { ...MRNOB, h: 1.68, skin: '#a87048', hair: 'messy', torso: 'bk1', sleeve: '#3a8a5a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a2a30', shoe: '#3a7ad0', slipper: true },
  bk2: { ...MRNOB, h: 1.64, skin: '#c48a5e', hair: 'capP', torso: 'bk2', sleeve: '#c48a5e', sleeveLen: 0.02, pants: 'jeans', pantsC: '#3a4258', shoe: '#2a2a30', slipper: true },
  anW: { ...MRANB, hair: 'hardhat', torso: 'anW', sleeve: '#e87a2a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#3a4258', shoe: '#5a3a22' },
  anC: { ...MRANB, torso: 'anC', sleeve: '#2a8a8a', sleeveLen: 0.32, pants: 'slacks', pantsC: '#3a3a44', shoe: '#5a3a22', watch: true },
  gr1: { ...MRCOB, h: 1.55, skin: '#d8a47a', hair: 'pony', hairC: '#3a2418', torso: 'gr1', sleeve: '#e87a9a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8' },
  gr2: { ...MRNOB, h: 1.7, skin: '#a87048', hair: 'capP', torso: 'gr2', sleeve: '#f2f0e6', sleeveLen: 0.3, pants: 'slacks', pantsC: '#3a3a44', shoe: '#2a2a30' },
  gr3: { ...MRCOB, h: 1.54, skin: '#c48a5e', hair: 'bob', hairC: '#1a1210', torso: 'gr3', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#3a5a3a', pantsC: '#3a5a3a', shoe: '#2a1a14' },
  st1: { ...MRNOB, h: 1.5, eyeK: 1.08, skin: '#c48a5e', hair: 'messy', torso: 'st1', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'slacks', pantsC: '#2a3a6a', shoe: '#1a1a1e', thin: 0.88 },
  st2: { ...MRCOB, h: 1.48, eyeK: 1.1, skin: '#d8a47a', hair: 'pony', torso: 'st2', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a3a6a', pantsC: '#2a3a6a', shoe: '#1a1a1e' },
  st3: { ...MRCOB, h: 1.5, eyeK: 1.1, skin: '#b8784e', hair: 'bob', torso: 'st3', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a3a6a', pantsC: '#2a3a6a', shoe: '#1a1a1e', glasses: true },
  q1: { ...MRNOB, h: 1.7, skin: '#c48a5e', torso: 'q1', sleeve: '#5aa0d8', sleeveLen: 0.32, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#fbfbf8' },
  q2: { ...MRCOB, h: 1.55, hair: 'bob', torso: 'q2', sleeve: '#e8b84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#8a4a2a', pantsC: '#8a4a2a', shoe: '#2a1a14' },
  q3: { ...MRNOB, h: 1.66, skin: '#a87048', hair: 'messy', torso: 'q3', sleeve: '#6a4a8a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3a44', shoe: '#2a2a30' },
  q4: { ...MRCOB, h: 1.58, hair: 'long', torso: 'q4', sleeve: '#d8584a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8' },
  tnd: { ...MRNOB, h: 1.7, skin: '#a87048', hair: 'capP', torso: 'tnd', sleeve: '#2a5aa0', sleeveLen: 0.35, pants: 'slacks', pantsC: '#2a2a30', shoe: '#1a1a1e', moustache: "#1a1210", thin: 1.05 },
  sf1: { ...MRCOB, h: 1.55, hair: 'bun', torso: 'sf1', sleeve: '#fbfbf6', sleeveLen: 0.3, pants: 'slacks', pantsC: '#2a2a30', shoe: '#1a1a1e', apron: 'noAp', apronTie: '#1a3a2a' },
});

// ===================== "Pasalubong ni Nanay" =====================
// Jomar (8 / 10 / 34), Kuya Ramil (14 in the white polo uniform / 40), Nanay Lorna (labandera / the "handaan" blouse / older), Lola Pining, Aling Sion, classmates, mourners, wedding guests, Jomar's daughter
Object.assign(TEX, {
  psJk: () => plainTex('#e8503a', (g, w, h) => { g.fillStyle = '#fbf2e0'; for (let y = 30; y < h; y += 46) g.fillRect(0, y, w, 12); g.fillStyle = '#c8402a'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); }),
  psJkB: () => plainTex('#3a7ac8', (g, w, h) => { collar(g, w, '#2a5aa0', 40); btns(g, w * 0.5, [52, 82, 112], '#fbfbf6', 4); g.fillStyle = '#2a5aa0'; g.fillRect(w * 0.6, 80, 38, 34); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.66, 96, 7, 0, 7); g.fill(); }),
  psJkT: () => plainTex('#3a9a5a', (g, w, h) => { g.fillStyle = '#2e7a4a'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2d24a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 14 : 34; g.lineTo(w * 0.5 + r * Math.cos(a), 130 + r * Math.sin(a)); } g.fill(); g.fillStyle = '#2e7a4a'; g.fillRect(0, h - 14, w, 14); }),
  psRk: () => plainTex('#5a6a8a', (g, w, h) => { g.fillStyle = '#4a5a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8e4d8'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('23', w * 0.5, 140); }),
  psRkU: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#ececE6', 42); btns(g, w * 0.5, [50, 82, 114, 146], '#d8d8d2', 4); g.fillStyle = '#ececE6'; g.fillRect(w * 0.6, 76, 40, 36); g.fillStyle = '#1a1a20'; g.fillRect(w * 0.47, 28, w * 0.06, 6); }),
  psRa: () => plainTex('#8a5a32', (g, w, h) => { plaid(g, w, h, '#6a4222', '#d8c0a0'); collar(g, w, '#6a4222', 40); btns(g, w * 0.5, [54, 84, 114], '#e8d8c0', 4); }),
  psRaW: () => plainTex('#fbfbf6', (g, w, h) => { collar(g, w, '#e8e8e2', 40); btns(g, w * 0.5, [54, 84, 114], '#c8c8c2', 4); g.fillStyle = '#1a1a1e'; g.fillRect(w * 0.18, 60, 14, 50); }),
  psNa: () => plainTex('#e89a6a', (g, w, h) => { flowers(g, w, h, 'rgba(255,250,240,0.8)', 30); g.fillStyle = '#fbf2e8'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#d07a4a'; g.fillRect(w * 0.6, h * 0.62, 56, 44); }),
  psNaD: () => plainTex('#fbfbf6', (g, w, h) => { collar(g, w, '#eeeee8', 38); btns(g, w * 0.5, [54, 84, 114], '#d8d8d2', 4); g.fillStyle = '#d8d8d2'; g.fillRect(w * 0.36, 0, 4, 40); g.fillRect(w * 0.64, 0, 4, 40); }),
  psNaO: () => plainTex('#7a9ac8', (g, w, h) => { dots(g, w, h, 'rgba(255,255,255,0.7)', 3, 22); g.fillStyle = '#5a7ab0'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 26, 0, 0, Math.PI); g.fill(); lace(g, w * 0.38, w * 0.62, 26, 5, '#fbf6fb'); }),
  psApron: () => plainTex('#e8e4dc', (g, w, h) => { g.fillStyle = '#c8c4bc'; g.fillRect(0, 0, w, 10); g.fillStyle = 'rgba(120,110,100,0.25)'; g.beginPath(); g.ellipse(w * 0.4, h * 0.6, 40, 26, 0.3, 0, 7); g.fill(); }),
  psLo: () => plainTex('#6a8a5a', (g, w, h) => { flowers(g, w, h, '#f2e6c8', 34); g.fillStyle = '#fbf2e0'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 26, 0, 0, Math.PI); g.fill(); }),
  psSi: () => plainTex('#5a3a6a', (g, w, h) => { g.fillStyle = '#4a2a5a'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.6, 0); g.fill(); lace(g, w * 0.34, w * 0.66, 10, 5, '#e8dcec'); btns(g, w * 0.5, [80, 120, 160], '#e8c050', 5); }),
  psJo: () => plainTex('#a8cdea', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; for (let x = 0; x < w; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } collar(g, w, '#d8e8f4', 38); btns(g, w * 0.5, [54, 84, 114, 144], '#fbfbf8', 4); g.fillStyle = '#8ab0d0'; g.fillRect(w * 0.6, 80, 40, 36); }),
  psJoW: () => plainTex('#1c1c22', (g, w, h) => { collar(g, w, '#2a2a32', 40); btns(g, w * 0.5, [54, 84, 114], '#5a5a64', 4); }),
  psJoH: () => plainTex('#e8e4d8', (g, w, h) => { g.fillStyle = '#d8d4c8'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 30, 0, 0, Math.PI); g.fill(); }),
  psJoS: () => plainTex('#2a6a5a', (g, w, h) => { collar(g, w, '#1f5a4a', 40); btns(g, w * 0.5, [54, 84], '#fbf2d8', 4); }),
  psApJ: () => plainTex('#c8302a', (g, w, h) => { g.fillStyle = '#a82020'; g.fillRect(0, 0, w, 10); g.fillStyle = '#fbf2d8'; g.font = 'bold 24px Arial'; g.textAlign = 'center'; g.fillText('PANSIT', w * 0.5, h * 0.5); g.fillText('NI NANAY', w * 0.5, h * 0.66); }),
  psDt: () => plainTex('#f29ab8', (g, w, h) => { dots(g, w, h, '#fbfbf6', 4, 22); ruffle(g, w, 30, '#fbe8f0', 8); }),
  psM1: () => plainTex('#1a1a20', (g, w, h) => { collar(g, w, '#26262e', 38); }), psM2: () => plainTex('#fbfbf6', (g, w, h) => { g.fillStyle = '#e8e8e2'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  psM3: () => plainTex('#2a2a34', (g, w, h) => { lace(g, w * 0.38, w * 0.62, 20, 5, '#3a3a44'); }),
  psG1: () => plainTex('#e8a0b8', (g, w, h) => { ruffle(g, w, 30, '#f8d8e4', 8); g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.5, 60, 8, 0, 7); g.fill(); }),
  psG2: () => plainTex('#f4efe2', (g, w, h) => { g.strokeStyle = 'rgba(160,140,100,0.45)'; g.lineWidth = 2; for (let x = 0; x < w; x += 18) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, h); g.stroke(); } collar(g, w, '#e8e0cc', 40); btns(g, w * 0.5, [54, 84, 114], '#c8b88a', 4); }),
  psG3: () => plainTex('#3a8a9a', (g, w, h) => { g.fillStyle = '#2a6a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbf6e8'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(w * 0.5 + 40 * Math.cos(k * 0.7), 30 + 10 * Math.sin(k * 0.7), 4, 0, 7); g.fill(); } }),
  psG4: () => plainTex('#2a3a5a', (g, w, h) => { collar(g, w, '#1f2a44', 40); g.fillStyle = '#c8302a'; g.beginPath(); g.moveTo(w * 0.46, 30); g.lineTo(w * 0.54, 30); g.lineTo(w * 0.55, 150); g.lineTo(w * 0.5, 165); g.lineTo(w * 0.45, 150); g.fill(); }),
});
const PSJ = { headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.0, skin: '#b8784e', hair: 'neat', hairC: '#1a1210', iris: '#2a1a10', thin: 0.96 };
const PSN = { h: 1.56, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.02, skin: '#b88058', hair: 'bun', hairC: '#1f1410', iris: '#2a1a10', earring: true, earringC: '#e8d8b0', thin: 0.92 };
const PSO = { h: 1.5, headR: 0.155, headS: [0.98, 1.02, 1], eyeK: 0.86, skin: '#b07a52', hair: 'bun', hairC: '#c8c4c4', iris: '#2a1a10', belly: 1.04, thin: 0.96 };
Object.assign(DEFS, {
  jk: { ...PSJ, h: 1.12, eyeK: 1.16, hair: 'messy', torso: 'psJk', sleeve: '#e8503a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a4a6a', shoe: '#3a7ad0', slipper: true, shortLeg: true, thin: 0.92 },
  jkB: { ...PSJ, h: 1.12, eyeK: 1.16, hair: 'neat', torso: 'psJkB', sleeve: '#3a7ac8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#2a2e3a', shoe: '#fbfbf8', thin: 0.92 },
  jkS: { ...PSJ, h: 1.18, eyeK: 1.14, hair: 'messy', torso: 'psJkT', sleeve: '#3a9a5a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a3a5a', shoe: '#fbfbf8', shortLeg: true, thin: 0.92 },
  jkT: { ...PSJ, h: 1.2, eyeK: 1.14, hair: 'messy', torso: 'psJkT', sleeve: '#3a9a5a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a3a5a', shoe: '#3a7ad0', slipper: true, shortLeg: true, thin: 0.92 },
  rk: { ...PSJ, h: 1.5, skin: '#a87048', eyeK: 1.06, hair: 'messy', torso: 'psRk', sleeve: '#5a6a8a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a2a30', shoe: '#2a2a30', slipper: true, thin: 0.88 },
  rkU: { ...PSJ, h: 1.5, skin: '#a87048', eyeK: 1.06, hair: 'neat', hairC: '#0e0a08', torso: 'psRkU', sleeve: '#fbfbf8', sleeveLen: 0.32, pants: 'slacks', pantsC: '#1a1a20', shoe: '#1a1a1e', thin: 0.88 },
  ra: { ...PSJ, h: 1.72, skin: '#a87048', hair: 'messy', torso: 'psRa', sleeve: '#8a5a32', sleeveLen: 0.32, pants: 'jeans', pantsC: '#3a4258', shoe: '#3a2a1e', moustache: '#1a1210', thin: 1.02 },
  raW: { ...PSJ, h: 1.72, skin: '#a87048', hair: 'neat', torso: 'psRaW', sleeve: '#fbfbf6', sleeveLen: 0.32, pants: 'slacks', pantsC: '#1a1a20', shoe: '#1a1a1e', moustache: '#1a1210', thin: 1.02 },
  na: { ...PSN, torso: 'psNa', sleeve: '#e89a6a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#6a4a3a', pantsC: '#6a4a3a', shoe: '#c8a080', slipper: true },
  naD: { ...PSN, torso: 'psNaD', sleeve: '#fbfbf6', sleeveLen: 0.32, pants: 'skirt', skirtC: '#1a1a20', pantsC: '#1a1a20', shoe: '#1a1a1e' },
  naW: { ...PSN, torso: 'psNaD', sleeve: '#fbfbf6', sleeveLen: 0.32, pants: 'skirt', skirtC: '#1a1a20', pantsC: '#1a1a20', shoe: '#1a1a1e', apron: 'psApron', apronTie: '#c8c4bc' },
  naO: { ...PSN, hairC: '#9a9496', h: 1.53, belly: 1.06, torso: 'psNaO', sleeve: '#7a9ac8', sleeveLen: 0.4, pants: 'skirt', skirtC: '#3a3a4a', pantsC: '#3a3a4a', shoe: '#c8a080', slipper: true },
  lo: { ...PSO, torso: 'psLo', sleeve: '#6a8a5a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a3a2a', pantsC: '#4a3a2a', shoe: '#c8a080', slipper: true },
  si: { ...PSO, h: 1.48, skin: '#c8926a', hairC: '#e8e4e4', glasses: true, earring: true, earringC: '#e8c050', torso: 'psSi', sleeve: '#5a3a6a', sleeveLen: 0.55, pants: 'skirt', skirtC: '#2a2230', pantsC: '#2a2230', shoe: '#2a1a14' },
  siY: { ...PSO, h: 1.5, skin: '#c8926a', hairC: '#5a4a48', glasses: true, earring: true, earringC: '#e8c050', torso: 'psSi', sleeve: '#5a3a6a', sleeveLen: 0.55, pants: 'skirt', skirtC: '#2a2230', pantsC: '#2a2230', shoe: '#2a1a14' },
  jo: { ...PSJ, h: 1.73, torso: 'psJo', sleeve: '#a8cdea', sleeveLen: 0.95, pants: 'slacks', pantsC: '#2a2e3a', shoe: '#3a2418', watch: true },
  joW: { ...PSJ, h: 1.73, torso: 'psJoW', sleeve: '#1c1c22', sleeveLen: 0.32, pants: 'slacks', pantsC: '#1a1a20', shoe: '#1a1a1e', watch: true },
  joH: { ...PSJ, h: 1.73, hair: 'messy', torso: 'psJoH', sleeve: '#b8784e', sleeveLen: 0.02, pants: 'shorts', pantsC: '#2a3a5a', shoe: '#2a2a30', slipper: true },
  joS: { ...PSJ, h: 1.73, torso: 'psJoS', sleeve: '#2a6a5a', sleeveLen: 0.32, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#2a2a30', apron: 'psApJ', apronTie: '#a82020', watch: true },
  dt: { ...PSN, h: 1.12, eyeK: 1.18, hair: 'pony', torso: 'psDt', sleeve: '#f29ab8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f2b8c8', pantsC: '#f2b8c8', shoe: '#fbfbf8', earring: false, thin: 0.9 },
  c4: { ...PSJ, h: 1.2, eyeK: 1.12, skin: '#c48a5e', hair: 'messy', torso: 'st1', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a3a6a', shoe: '#1a1a1e', shortLeg: true, thin: 0.88 },
  c5: { ...PSN, h: 1.18, eyeK: 1.12, skin: '#d8a47a', hair: 'braids', torso: 'st2', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a3a6a', pantsC: '#2a3a6a', shoe: '#1a1a1e', earring: false },
  c6: { ...PSJ, h: 1.2, eyeK: 1.12, skin: '#a87048', hair: 'neat', torso: 'st1', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a3a6a', shoe: '#1a1a1e', shortLeg: true, glasses: true, thin: 0.88 },
  c7: { ...PSN, h: 1.18, eyeK: 1.12, skin: '#b8784e', hair: 'bob', torso: 'st2', sleeve: '#f8f8f4', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a3a6a', pantsC: '#2a3a6a', shoe: '#1a1a1e', earring: false },
  m1: { ...PSJ, h: 1.68, skin: '#a87048', hair: 'messy', torso: 'psM1', sleeve: '#1a1a20', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a2a30', shoe: '#2a2a30' },
  m2: { ...PSN, h: 1.55, hair: 'bob', torso: 'psM2', sleeve: '#fbfbf6', sleeveLen: 0.3, pants: 'skirt', skirtC: '#1a1a20', pantsC: '#1a1a20', shoe: '#1a1a1e' },
  m3: { ...PSO, h: 1.5, hair: 'bun', hairC: '#b8b4b4', torso: 'psM3', sleeve: '#2a2a34', sleeveLen: 0.55, pants: 'skirt', skirtC: '#2a2a34', pantsC: '#2a2a34', shoe: '#1a1a1e' },
  g1: { ...PSN, h: 1.56, hair: 'long', torso: 'psG1', sleeve: '#e8a0b8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#e8a0b8', pantsC: '#e8a0b8', shoe: '#e8c8a0' },
  g2: { ...PSJ, h: 1.7, skin: '#c48a5e', torso: 'psG2', sleeve: '#f4efe2', sleeveLen: 0.95, pants: 'slacks', pantsC: '#2a2a30', shoe: '#1a1a1e' },
  g3: { ...PSN, h: 1.55, hair: 'curls', skin: '#d8a47a', torso: 'psG3', sleeve: '#3a8a9a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a6a7a', pantsC: '#2a6a7a', shoe: '#2a1a14' },
  g4: { ...PSJ, h: 1.7, skin: '#a87048', hair: 'neat', torso: 'psG4', sleeve: '#2a3a5a', sleeveLen: 0.95, pants: 'slacks', pantsC: '#2a2a30', shoe: '#1a1a1e', glasses: true },
});

// ===================== "Binigay Ko ang Lahat" =====================
// Leo (ihawan shirt + apron / oath polo / the dark weeks / chef whites), Bianca (Education uniform / casual / oath white), Marvin, Nanay Cora (then and 6 years later), Chef Reyes
HAIR.toque = (head, r, mat) => { HAIR.neat(head, r, mat); const wh = toon('#fbfbf8'), sh = toon('#e8e8e2');
  mesh(new THREE.CylinderGeometry(r * 0.98, r * 0.95, r * 0.5, 28), wh, head, [0, r * 0.82, -r * 0.04]); mesh(new THREE.CylinderGeometry(r * 1.0, r * 1.0, r * 0.08, 28), sh, head, [0, r * 0.6, -r * 0.04]);
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; mesh(new THREE.SphereGeometry(r * 0.48, 14, 10), wh, head, [Math.cos(a) * r * 0.55, r * 1.2, Math.sin(a) * r * 0.5 - r * 0.04]); } mesh(new THREE.SphereGeometry(r * 0.55, 14, 10), wh, head, [0, r * 1.3, -r * 0.04]); };
Object.assign(TEX, {
  bgLeo: () => plainTex('#3a6a8a', (g, w, h) => { g.fillStyle = '#2e5a78'; g.beginPath(); g.ellipse(w * 0.5, 0, 44, 20, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2d270'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('L', w * 0.66, 92); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; g.strokeRect(w * 0.6, 68, 36, 32); }),
  bgApL: () => plainTex('#7a2a22', (g, w, h) => { g.fillStyle = '#5a1e18'; g.fillRect(0, 0, w, 10); g.fillStyle = '#f2d270'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('IHAWAN', w * 0.5, h * 0.46); g.fillText('NI TATAY', w * 0.5, h * 0.6); g.fillStyle = 'rgba(30,20,20,0.35)'; g.beginPath(); g.ellipse(w * 0.35, h * 0.8, 30, 16, 0.4, 0, 7); g.fill(); }),
  bgLeoP: () => plainTex('#8ab8e0', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2; for (let x = 0; x < w; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } collar(g, w, '#a8cdea', 40); btns(g, w * 0.5, [54, 84, 114, 144], '#fbfbf8', 4); g.fillStyle = '#6a9ac8'; g.fillRect(w * 0.6, 80, 40, 36); g.fillStyle = '#1f3a6a'; g.font = 'bold 18px Arial'; g.fillText('L', w * 0.66, 102); }),
  bgLeoS: () => plainTex('#7a7a80', (g, w, h) => { g.fillStyle = '#6a6a70'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(60,60,64,0.5)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(30 + k * 40, 150 + (k % 2) * 30, 6, 0, 7); g.fill(); } }),
  bgChef: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#ececE6'; g.beginPath(); g.moveTo(w * 0.3, 0); g.lineTo(w * 0.7, 0); g.lineTo(w * 0.62, 30); g.lineTo(w * 0.38, 30); g.fill(); g.strokeStyle = '#d8d8d2'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.62, 20); g.lineTo(w * 0.62, h); g.stroke();
    for (const x of [0.42, 0.78]) btns(g, w * x, [56, 96, 136, 176], '#2a2a30', 6); g.fillStyle = '#1f3a2a'; g.font = 'bold italic 20px Arial'; g.textAlign = 'center'; g.fillText('Chef Leo', w * 0.3, 92); }),
  bgChefR: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#ececE6'; g.beginPath(); g.moveTo(w * 0.3, 0); g.lineTo(w * 0.7, 0); g.lineTo(w * 0.62, 30); g.lineTo(w * 0.38, 30); g.fill(); g.strokeStyle = '#d8d8d2'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.62, 20); g.lineTo(w * 0.62, h); g.stroke();
    for (const x of [0.42, 0.78]) btns(g, w * x, [56, 96, 136, 176], '#c8a040', 6); g.fillStyle = '#24345c'; g.font = 'bold 16px Arial'; g.textAlign = 'center'; g.fillText('EXECUTIVE', w * 0.3, 86); g.fillText('CHEF', w * 0.3, 106); g.fillStyle = '#c8302a'; g.fillRect(w * 0.18, 0, w * 0.64, 6); }),
  bgBia: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#ececE6', 36); g.fillStyle = '#1f3a7a'; g.beginPath(); g.moveTo(w * 0.44, 30); g.lineTo(w * 0.56, 30); g.lineTo(w * 0.6, 92); g.lineTo(w * 0.5, 80); g.lineTo(w * 0.4, 92); g.fill(); g.fillStyle = '#3a6ad0'; g.fillRect(w * 0.47, 28, w * 0.06, 52);
    g.fillStyle = '#2a5aa8'; g.fillRect(w * 0.18, 70, 34, 46); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.18 + 5, 76, 24, 16); g.strokeStyle = '#2a5aa8'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.18 + 17, 70); g.lineTo(w * 0.32, 20); g.stroke(); }),
  bgBiaC: () => plainTex('#f2a0b8', (g, w, h) => { flowers(g, w, h, 'rgba(255,255,255,0.75)', 22); ruffle(g, w, 26, '#fbe0e8', 8); g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.5, 44, 6, 0, 7); g.fill(); }),
  bgBiaW: () => plainTex('#fbfbf8', (g, w, h) => { lace(g, w * 0.3, w * 0.7, 22, 6, '#ececE6'); g.fillStyle = '#e8e4dc'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(w * 0.5, 40 + k * 24, 4, 0, 7); g.fill(); } g.fillStyle = '#1f3a6a'; g.fillRect(w * 0.64, 70, 26, 18); g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.68, 79, 5, 0, 7); g.fill(); }),
  bgMar: () => plainTex('#8a2a3a', (g, w, h) => { plaid(g, w, h, '#5a1a24', '#1a1a20'); collar(g, w, '#5a1a24', 40); g.fillStyle = '#1a1a20'; g.fillRect(w * 0.42, 30, w * 0.16, h); g.fillStyle = '#e8e4d8'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('M', w * 0.5, 110); }),
  bgMarP: () => plainTex('#1c1c22', (g, w, h) => { collar(g, w, '#2a2a32', 40); btns(g, w * 0.5, [54, 84], '#8a2a3a', 4); g.fillStyle = '#8a2a3a'; g.fillRect(0, h - 14, w, 6); }),
  bgCora: () => plainTex('#9a7ac0', (g, w, h) => { flowers(g, w, h, 'rgba(255,245,250,0.8)', 30); g.fillStyle = '#fbf2f6'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#7a5aa0'; g.fillRect(w * 0.6, h * 0.62, 56, 44); }),
  bgCoraO: () => plainTex('#2a8a8a', (g, w, h) => { dots(g, w, h, 'rgba(255,255,255,0.7)', 3, 22); collar(g, w, '#1f6a6a', 38); g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.38, 54, 8, 0, 7); g.fill(); lace(g, w * 0.38, w * 0.62, 26, 5, '#e8f6f6'); }),
  bgApC: () => plainTex('#f2e6c8', (g, w, h) => { g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, 10); for (let x = 0; x < w; x += 20) { g.fillStyle = 'rgba(200,48,42,0.25)'; g.fillRect(x, 0, 8, h); } }),
  bgG1: () => plainTex('#e8c8a0', (g, w, h) => { collar(g, w, '#d8b890', 40); btns(g, w * 0.5, [54, 84, 114], '#fbfbf6', 4); }),
  bgG2: () => plainTex('#5a8a5a', (g, w, h) => { flowers(g, w, h, 'rgba(255,255,240,0.6)', 26); }),
  bgW1: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#ececE6', 38); btns(g, w * 0.5, [54, 84, 114], '#d8d8d2', 4); g.fillStyle = '#1f3a6a'; g.fillRect(w * 0.64, 70, 26, 18); }),
  bgW2: () => plainTex('#fbfbf8', (g, w, h) => { lace(g, w * 0.34, w * 0.66, 22, 5, '#ececE6'); g.fillStyle = '#1f3a6a'; g.fillRect(w * 0.64, 70, 26, 18); }),
});
const BGL = { h: 1.73, headR: 0.152, headS: [0.97, 1.04, 1], eyeK: 0.96, skin: '#a8703e', hair: 'messy', hairC: '#16100c', iris: '#2a1a10', thin: 0.98 };
const BGB = { h: 1.6, headR: 0.15, headS: [0.96, 1.05, 1], eyeK: 1.04, skin: '#d8a47a', hair: 'long', hairC: '#2a1812', iris: '#2a1a10', earring: true, earringC: '#f2d24a', thin: 0.9 };
const BGM = { h: 1.76, headR: 0.152, headS: [1.0, 1.0, 1], eyeK: 0.9, browK: 1.15, skin: '#c48a5e', hair: 'neat', hairC: '#0e0a08', iris: '#2a1a10', watch: true, thin: 1.0 };
const BGC = { h: 1.55, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 0.92, skin: '#b88058', hair: 'bun', hairC: '#3a3034', iris: '#2a1a10', earring: true, earringC: '#e8d8b0', belly: 1.04, thin: 0.94 };
Object.assign(DEFS, {
  leo: { ...BGL, torso: 'bgLeo', sleeve: '#3a6a8a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#2a2a30', slipper: true, apron: 'bgApL', apronTie: '#5a1e18' },
  leoN: { ...BGL, torso: 'bgLeo', sleeve: '#3a6a8a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#2a2a30', slipper: true },
  leoP: { ...BGL, hair: 'neat', torso: 'bgLeoP', sleeve: '#8ab8e0', sleeveLen: 0.32, pants: 'slacks', pantsC: '#1f2430', shoe: '#3a2418', watch: true },
  leoS: { ...BGL, torso: 'bgLeoS', sleeve: '#7a7a80', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3a44', shoe: '#3a3a40', slipper: true },
  leoC: { ...BGL, hair: 'toque', torso: 'bgChef', sleeve: '#fbfbf8', sleeveLen: 0.9, pants: 'slacks', pantsC: '#1a1a20', shoe: '#1a1a1e', watch: true },
  leoCn: { ...BGL, hair: 'neat', torso: 'bgChef', sleeve: '#fbfbf8', sleeveLen: 0.9, pants: 'slacks', pantsC: '#1a1a20', shoe: '#1a1a1e', watch: true },
  bia: { ...BGB, torso: 'bgBia', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#1f3a7a', pantsC: '#1f3a7a', shoe: '#1a1a1e' },
  biaC: { ...BGB, torso: 'bgBiaC', sleeve: '#f2a0b8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a7a', shoe: '#fbfbf8' },
  biaW: { ...BGB, torso: 'bgBiaW', sleeve: '#fbfbf8', sleeveLen: 0.55, pants: 'skirt', skirtC: '#fbfbf8', pantsC: '#fbfbf8', shoe: '#e8d8c0', pearls: true },
  mar: { ...BGM, torso: 'bgMar', sleeve: '#8a2a3a', sleeveLen: 0.9, pants: 'jeans', pantsC: '#2a2a30', shoe: '#fbfbf8' },
  marP: { ...BGM, torso: 'bgMarP', sleeve: '#1c1c22', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a32', shoe: '#1a1a1e' },
  cora: { ...BGC, torso: 'bgCora', sleeve: '#9a7ac0', sleeveLen: 0.35, pants: 'skirt', skirtC: '#4a3a5a', pantsC: '#4a3a5a', shoe: '#c8a080', slipper: true },
  coraA: { ...BGC, torso: 'bgCora', sleeve: '#9a7ac0', sleeveLen: 0.35, pants: 'skirt', skirtC: '#4a3a5a', pantsC: '#4a3a5a', shoe: '#c8a080', slipper: true, apron: 'bgApC', apronTie: '#c8302a' },
  coraO: { ...BGC, hairC: '#8a8486', torso: 'bgCoraO', sleeve: '#2a8a8a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#2a3a4a', pantsC: '#2a3a4a', shoe: '#5a3a2a' },
  chef: { h: 1.7, headR: 0.155, headS: [1.0, 1.02, 1], eyeK: 0.86, browK: 1.2, skin: '#c48a5e', hair: 'toque', hairC: '#9a9496', iris: '#2a1a10', torso: 'bgChefR', sleeve: '#fbfbf8', sleeveLen: 0.9, pants: 'slacks', pantsC: '#2a2a30', shoe: '#1a1a1e', moustache: '#8a8486', glasses: true, belly: 1.1 },
  bgg1: { h: 1.68, headR: 0.15, eyeK: 0.92, skin: '#b07a52', hair: 'neat', hairC: '#1a1210', iris: '#2a1a10', torso: 'bgG1', sleeve: '#e8c8a0', sleeveLen: 0.32, pants: 'slacks', pantsC: '#3a3a44', shoe: '#3a2418' },
  bgg2: { h: 1.56, headR: 0.15, eyeK: 1.0, skin: '#c8926a', hair: 'bob', hairC: '#2a1a14', iris: '#2a1a10', torso: 'bgG2', sleeve: '#5a8a5a', sleeveLen: 0.32, pants: 'skirt', skirtC: '#2a3a2a', pantsC: '#2a3a2a', shoe: '#c8a080', earring: true, earringC: '#e8d8b0' },
  bgw1: { h: 1.7, headR: 0.15, eyeK: 0.94, skin: '#c48a5e', hair: 'neat', hairC: '#1a1210', iris: '#2a1a10', torso: 'bgW1', sleeve: '#fbfbf8', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a32', shoe: '#1a1a1e' },
  bgw2: { h: 1.58, headR: 0.15, eyeK: 1.02, skin: '#b8784e', hair: 'pony', hairC: '#1f1410', iris: '#2a1a10', torso: 'bgW2', sleeve: '#fbfbf8', sleeveLen: 0.32, pants: 'skirt', skirtC: '#fbfbf8', pantsC: '#fbfbf8', shoe: '#e8d8c0', earring: true, earringC: '#f2d24a' },
  bgw3: { h: 1.57, headR: 0.15, eyeK: 1.0, skin: '#d8a47a', hair: 'bob', hairC: '#2a1812', iris: '#2a1a10', torso: 'bgW2', sleeve: '#fbfbf8', sleeveLen: 0.32, pants: 'skirt', skirtC: '#fbfbf8', pantsC: '#fbfbf8', shoe: '#e8d8c0' },
  bgw4: { h: 1.72, headR: 0.15, eyeK: 0.92, skin: '#a87048', hair: 'messy', hairC: '#16100c', iris: '#2a1a10', torso: 'bgW1', sleeve: '#fbfbf8', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a32', shoe: '#1a1a1e', glasses: true },
});

// ===================== "Kwarenta" =====================
// Tatay Ruben (fish vendor: teal work polo + blue rubber apron with a fish / home shirt / 15 years later, grey, his own stall), Jen (Grade 5 uniform / home shirt / nurse), Aling Bebang (karinderya)
Object.assign(TEX, {
  kwRub: () => plainTex('#3a8a8a', (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 6; for (let y = 20; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    collar(g, w, '#2a6a6a', 40); btns(g, w * 0.5, [50, 76], '#f2f2ea', 4); g.fillStyle = '#2f7676'; g.fillRect(w * 0.62, 66, 40, 34); g.strokeStyle = '#1f5a5a'; g.lineWidth = 2; g.strokeRect(w * 0.62, 66, 40, 34);
    g.fillStyle = '#f2c230'; g.fillRect(w * 0.64, 60, 6, 18); g.fillStyle = 'rgba(40,40,30,0.18)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(60 + k * 70, 170 + (k % 2) * 30, 10, 0, 7); g.fill(); } }),
  kwApR: () => plainTex('#2a4a7a', (g, w, h) => { g.fillStyle = '#1f3a62'; g.fillRect(0, 0, w, 10); g.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = 0; x < w; x += 22) g.fillRect(x, 0, 3, h);
    g.fillStyle = '#e8eef2'; g.beginPath(); g.ellipse(w * 0.5, h * 0.42, 44, 18, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(w * 0.5 + 40, h * 0.42); g.lineTo(w * 0.5 + 66, h * 0.42 - 16); g.lineTo(w * 0.5 + 66, h * 0.42 + 16); g.fill();
    g.fillStyle = '#1f3a62'; g.beginPath(); g.arc(w * 0.5 - 26, h * 0.42 - 4, 5, 0, 7); g.fill(); g.fillStyle = '#163052'; g.fillRect(w * 0.3, h * 0.66, w * 0.4, 34); g.strokeStyle = '#4a6a9a'; g.lineWidth = 2; g.strokeRect(w * 0.3, h * 0.66, w * 0.4, 34); }),
  kwRubH: () => plainTex('#c8b890', (g, w, h) => { g.fillStyle = '#b8a880'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#8a3a2a'; g.fillRect(0, h - 16, w, 6);
    g.fillStyle = '#e8dcc0'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('DAGAT', w * 0.5, h * 0.5); g.fillStyle = 'rgba(80,60,30,0.2)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(80 + k * 80, 200, 12, 0, 7); g.fill(); } }),
  kwRubO: () => plainTex('#e8dcc0', (g, w, h) => { collar(g, w, '#d8c8a8', 40); btns(g, w * 0.5, [50, 76, 102], '#8a6a3a', 4); g.fillStyle = '#2a6a8a'; g.fillRect(0, h - 14, w, 8);
    g.fillStyle = '#2a6a8a'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('MANG RUBEN', w * 0.66, 84); g.fillStyle = '#2a6a8a'; g.beginPath(); g.ellipse(w * 0.66, 100, 16, 6, 0, 0, 7); g.fill(); }),
  kwJenS: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#ececE6', 34); g.fillStyle = '#2a4a9a'; g.beginPath(); g.moveTo(w * 0.44, 26); g.lineTo(w * 0.5, 36); g.lineTo(w * 0.56, 26); g.lineTo(w * 0.58, 52); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.42, 52); g.fill();
    g.fillStyle = '#2a4a9a'; g.fillRect(w * 0.62, 70, 44, 18); g.fillStyle = '#fbfbf8'; g.font = 'bold 14px Arial'; g.textAlign = 'center'; g.fillText('JEN', w * 0.62 + 22, 84); g.fillStyle = '#e8e8e2'; g.fillRect(w * 0.3, 96, 36, 30); }),
  kwJenH: () => plainTex('#f2c84a', (g, w, h) => { dots(g, w, h, 'rgba(255,255,255,0.55)', 4, 26); g.fillStyle = '#e8584a'; g.beginPath(); const x = w * 0.5, y = 96; g.moveTo(x, y + 18); g.bezierCurveTo(x - 30, y - 4, x - 14, y - 24, x, y - 8); g.bezierCurveTo(x + 14, y - 24, x + 30, y - 4, x, y + 18); g.fill();
    g.fillStyle = '#e0a830'; g.beginPath(); g.ellipse(w * 0.5, 0, 40, 18, 0, 0, Math.PI); g.fill(); }),
  kwJenN: () => plainTex('#f8f8f6', (g, w, h) => { g.fillStyle = '#3aa0a0'; g.fillRect(0, 0, w, 10); g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#f8f8f6'; g.beginPath(); g.moveTo(w * 0.43, 0); g.lineTo(w * 0.5, 22); g.lineTo(w * 0.57, 0); g.fill();
    g.fillStyle = '#f2f2f2'; g.fillRect(w * 0.6, h * 0.28, 60, 22); g.strokeStyle = '#3aa0a0'; g.lineWidth = 2; g.strokeRect(w * 0.6, h * 0.28, 60, 22); g.fillStyle = '#1f5a6a'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('JEN, RN', w * 0.6 + 30, h * 0.28 + 16);
    g.fillStyle = '#e04a5a'; g.fillRect(w * 0.32, h * 0.3, 18, 6); g.fillRect(w * 0.32 + 6, h * 0.3 - 6, 6, 18); g.fillStyle = '#3a6ab0'; g.fillRect(w * 0.31, h * 0.42, 4, 26); }),
  kwApB: () => plainTex('#f6f2e8', (g, w, h) => { g.fillStyle = '#d8287a'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) if (((x + y) / 32) % 2 === 0) g.fillRect(x, y, 16, 16); g.fillStyle = '#f6f2e8'; g.fillRect(w * 0.3, h * 0.45, w * 0.4, h * 0.3); g.strokeStyle = '#d8287a'; g.lineWidth = 3; g.strokeRect(w * 0.3, h * 0.45, w * 0.4, h * 0.3); }),
  kwV1: () => plainTex('#e8742a', (g, w, h) => { collar(g, w, '#c85a1a', 38); btns(g, w * 0.5, [52, 80], '#fbe8d8', 4); }),
  kwV2: () => plainTex('#6a8a3a', (g, w, h) => { g.fillStyle = 'rgba(255,255,220,0.3)'; for (let x = 0; x < w; x += 30) g.fillRect(x, 0, 10, h); g.fillStyle = '#5a7a2a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  kwV3: () => plainTex('#9a5ab0', (g, w, h) => { flowers(g, w, h, 'rgba(255,240,250,0.65)', 28); }),
});
const KWR = { h: 1.66, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 0.88, browK: 1.1, skin: '#a8683e', hair: 'neat', hairC: '#1a1412', iris: '#2a1a10', thin: 0.86, belly: 0.94 };
const KWJ = { h: 1.14, headR: 0.15, eyeK: 1.14, browK: 1.05, skin: '#c98a5e', hair: 'pony', hairC: '#1e1410', iris: '#2a1a10', thin: 0.95, earring: true, earringC: '#f2d24a' };
Object.assign(DEFS, {
  rub: { ...KWR, hair: 'capW', torso: 'kwRub', sleeve: '#3a8a8a', sleeveLen: 0.32, pants: 'shorts', pantsC: '#4a4a40', shoe: '#2a6ab0', slipper: true, apron: 'kwApR', apronTie: '#1f3a62', watch: true },
  rubK: { ...KWR, torso: 'kwRub', sleeve: '#3a8a8a', sleeveLen: 0.32, pants: 'shorts', pantsC: '#4a4a40', shoe: '#2a6ab0', slipper: true, apron: 'kwApR', apronTie: '#1f3a62', watch: true },
  rubH: { ...KWR, torso: 'kwRubH', sleeve: '#c8b890', sleeveLen: 0.28, pants: 'shorts', pantsC: '#4a4a40', shoe: '#2a6ab0', slipper: true },
  rubO: { ...KWR, hairC: '#a8a4a0', thin: 0.92, belly: 1.0, torso: 'kwRubO', sleeve: '#e8dcc0', sleeveLen: 0.34, pants: 'slacks', pantsC: '#3a4a5a', shoe: '#3a2a1e', slipper: true, apron: 'kwApR', apronTie: '#1f3a62', watch: true, glasses: true },
  jenS: { ...KWJ, torso: 'kwJenS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a3a6a', pantsC: '#2a3a6a', shoe: '#1a1a1e' },
  jenH: { ...KWJ, torso: 'kwJenH', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a6ab0', shoe: '#e8584a', slipper: true },
  jenN: { h: 1.56, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.02, browK: 1.05, skin: '#c98a5e', hair: 'bun', hairC: '#1e1410', iris: '#2a1a10', thin: 0.9, earring: true, earringC: '#f2d24a', torso: 'kwJenN', sleeve: '#f8f8f6', sleeveLen: 0.32, pants: 'slacks', pantsC: '#f2f2f0', shoe: '#f2f2f2', watch: true },
  bebK: { ...DEFS.bebang, apron: 'kwApB', apronTie: '#d8287a' },
  kv1: { h: 1.64, headR: 0.15, eyeK: 0.9, skin: '#b07a52', hair: 'cap', hairC: '#1a1210', iris: '#2a1a10', torso: 'kwV1', sleeve: '#e8742a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3a44', shoe: '#2a2a30', slipper: true, belly: 1.1 },
  kv2: { h: 1.62, headR: 0.15, eyeK: 0.88, skin: '#9a6440', hair: 'messy', hairC: '#1a1210', iris: '#2a1a10', torso: 'kwV2', sleeve: '#6a8a3a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#3a2a1e', slipper: true },
  kv3: { h: 1.5, headR: 0.152, eyeK: 0.9, skin: '#c48a5e', hair: 'bun', hairC: '#2a1a14', iris: '#2a1a10', torso: 'kwV3', sleeve: '#9a5ab0', sleeveLen: 0.3, pants: 'skirt', skirtC: '#3a2a4a', pantsC: '#3a2a4a', shoe: '#c8a07a', slipper: true, earring: true },
});

// ===================== "Maling Send" (series) =====================
// Daniel (mechanic, D Motors: blue work shirt with the big D / night home tee with the D), Bea (pink wrap dress / casual blouse), Marco (maroon polo, slick),
// Lia (lawyer friend: green blazer, glasses), Pareng Jun (jeepney driver, cap)
const dLogo = (g, x, y, r, bg, fg) => { g.fillStyle = bg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = fg; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 3, 0, 7); g.stroke();
  g.fillStyle = fg; g.font = `bold ${Math.round(r * 1.25)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', x, y + 2); g.textBaseline = 'alphabetic'; };
Object.assign(TEX, {
  msDan: () => plainTex('#2a5aa8', (g, w, h) => { collar(g, w, '#1e4688', 40); btns(g, w * 0.5, [54, 82, 110, 138], '#e8ecf4', 4); g.fillStyle = '#f2c230'; g.fillRect(0, h - 30, w, 8);
    dLogo(g, w * 0.5, 112, 34, '#fbfbf8', '#2a5aa8'); g.fillStyle = 'rgba(20,20,30,0.18)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(70 + k * 84, 200 + (k % 2) * 24, 9, 0, 7); g.fill(); }
    g.fillStyle = '#e8ecf4'; g.font = 'bold 13px Arial'; g.textAlign = 'center'; g.fillText('D MOTORS', w * 0.5, 162); }),
  msDanH: () => plainTex('#3a4a5a', (g, w, h) => { g.fillStyle = '#2e3c4a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); dLogo(g, w * 0.5, 104, 32, '#2a5aa8', '#fbfbf8'); g.fillStyle = '#f2c230'; g.fillRect(0, h - 18, w, 6); }),
  msBea: () => plainTex('#e86a9a', (g, w, h) => { flowers(g, w, h, 'rgba(255,240,246,0.55)', 30); g.fillStyle = '#c84a7a'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.5, h * 0.42); g.lineTo(w * 0.64, 0); g.lineTo(w * 0.58, 0); g.lineTo(w * 0.5, h * 0.3); g.lineTo(w * 0.42, 0); g.fill();
    g.fillStyle = '#f6d27a'; g.fillRect(0, h * 0.62, w, 10); }),
  msBeaC: () => plainTex('#f6ece0', (g, w, h) => { g.fillStyle = '#e86a9a'; for (let y = 14; y < h; y += 30) g.fillRect(0, y, w, 6); g.fillStyle = '#f6ece0'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f6d27a'; g.beginPath(); g.arc(w * 0.5, 40, 6, 0, 7); g.fill(); }),
  msMar: () => plainTex('#7a1e32', (g, w, h) => { collar(g, w, '#5a1424', 40); btns(g, w * 0.5, [52, 78], '#f2e0c8', 4); g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(w * 0.66, 82, 12, 6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = 0; x < w; x += 18) g.fillRect(x, 0, 2, h); }),
  msLia: () => plainTex('#2a6a52', (g, w, h) => { g.fillStyle = '#f6f6f2'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.5); g.lineTo(w * 0.6, 0); g.fill(); g.strokeStyle = '#1a4a38'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, h * 0.56); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, h * 0.56); g.stroke();
    g.fillStyle = '#e8c84a'; g.beginPath(); g.arc(w * 0.7, 74, 6, 0, 7); g.fill(); for (const y of [h * 0.62, h * 0.74]) { g.fillStyle = '#1a4a38'; g.beginPath(); g.arc(w * 0.52, y, 5, 0, 7); g.fill(); } g.fillStyle = '#1a4a38'; g.fillRect(w * 0.18, h * 0.66, 50, 4); g.fillRect(w * 0.68, h * 0.66, 50, 4); }),
  msJun: () => plainTex('#e8a030', (g, w, h) => { collar(g, w, '#c88020', 38); btns(g, w * 0.5, [52, 80], '#fbf2dc', 4); g.fillStyle = 'rgba(120,60,10,0.22)'; for (let y = 0; y < h; y += 34) g.fillRect(0, y, w, 12); }),
});
const MSD = { h: 1.7, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 0.92, browK: 1.1, skin: '#c08a5e', hair: 'neat', hairC: '#16100e', iris: '#2a1a10', thin: 0.94 };
const MSB = { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.08, browK: 1.0, skin: '#d8a67c', hair: 'long', hairC: '#3a2216', iris: '#3a2416', earring: true, earringC: '#f2d24a', thin: 0.86 };
Object.assign(DEFS, {
  msDan: { ...MSD, torso: 'msDan', sleeve: '#2a5aa8', sleeveLen: 0.34, pants: 'jeans', pantsC: '#2a3448', shoe: '#3a2a1e', watch: true },
  msDanH: { ...MSD, torso: 'msDanH', sleeve: '#3a4a5a', sleeveLen: 0.28, pants: 'shorts', pantsC: '#2a3448', shoe: '#2a2a30', slipper: true },
  msBea: { ...MSB, torso: 'msBea', sleeve: '#e86a9a', sleeveLen: 0.1, pants: 'skirt', skirtC: '#e86a9a', pantsC: '#e86a9a', shoe: '#f6d27a', gown: true },
  msBeaC: { ...MSB, torso: 'msBeaC', sleeve: '#f6ece0', sleeveLen: 0.2, pants: 'skirt', skirtC: '#2a2a3a', pantsC: '#2a2a3a', shoe: '#e86a9a' },
  msMar: { h: 1.72, headR: 0.15, headS: [0.96, 1.06, 1], eyeK: 0.84, browK: 1.3, skin: '#b8805a', hair: 'neat', hairC: '#0e0a08', iris: '#1a120c', thin: 0.92, torso: 'msMar', sleeve: '#7a1e32', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1e1e26', shoe: '#5a3a1e', watch: true },
  msLia: { h: 1.6, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.02, browK: 1.05, skin: '#c98a5e', hair: 'bob', hairC: '#1a1210', iris: '#2a1a10', thin: 0.9, glasses: true, earring: true, earringC: '#e8c84a', torso: 'msLia', sleeve: '#2a6a52', sleeveLen: 0.95, pants: 'slacks', pantsC: '#1e2a26', shoe: '#2a1a14', watch: true },
  msJun: { h: 1.64, headR: 0.155, eyeK: 0.88, skin: '#9a6440', hair: 'cap', hairC: '#1a1210', iris: '#2a1a10', torso: 'msJun', sleeve: '#e8a030', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2e3a5a', shoe: '#2a2a30', slipper: true, belly: 1.12 },
});
// Maling Send EP 2: wedding outfits (Daniel's barong with the D, Bea's gown + veil, Marco's dark suit, Lia's green dress)
Object.assign(TEX, {
  msDanW: () => plainTex('#f6f0e0', (g, w, h) => { g.strokeStyle = 'rgba(180,160,110,0.45)'; g.lineWidth = 2; for (let x = 20; x < w; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 30; y < h; y += 46) for (let x = 30; x < w; x += 60) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke(); } collar(g, w, '#e8dcc0', 36); btns(g, w * 0.5, [50, 76, 102, 128], '#c8a040', 4); dLogo(g, w * 0.72, 100, 26, '#2a5aa8', '#fbfbf8'); }),
  msMarW: () => plainTex('#1e2230', (g, w, h) => { g.fillStyle = '#f6f6f2'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.48); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#7a1e32'; g.beginPath(); g.moveTo(w * 0.47, 10); g.lineTo(w * 0.53, 10); g.lineTo(w * 0.52, h * 0.4); g.lineTo(w * 0.5, h * 0.46); g.lineTo(w * 0.48, h * 0.4); g.fill();
    g.strokeStyle = '#2e3446'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, h * 0.55); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, h * 0.55); g.stroke(); g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(w * 0.68, 70, 9, 0, 7); g.fill(); }),
  msLiaD: () => plainTex('#2a7a5a', (g, w, h) => { g.fillStyle = '#1e5a42'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8c84a'; g.beginPath(); g.arc(w * 0.5, 34, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.18)'; for (let y = 60; y < h; y += 40) g.fillRect(0, y, w, 4); }),
});
Object.assign(DEFS, {
  msDanW: { ...MSD, torso: 'msDanW', sleeve: '#f6f0e0', sleeveLen: 0.95, pants: 'slacks', pantsC: '#1e1e26', shoe: '#1a1414', watch: true },
  msBeaW: { ...MSB, hair: 'veil', torso: 'gown', sleeve: '#fbf8f2', sleeveLen: 0.35, pants: 'skirt', skirtC: '#fbf8f2', pantsC: '#fbf8f2', shoe: '#f2e6d8', gown: true, pearls: true },
  msMarW: { ...DEFS.msMar, torso: 'msMarW', sleeve: '#1e2230', sleeveLen: 0.95 },
  msLiaD: { ...DEFS.msLia, torso: 'msLiaD', sleeve: '#2a7a5a', sleeveLen: 0.25, pants: 'skirt', skirtC: '#2a7a5a', pantsC: '#2a7a5a', shoe: '#e8c84a' },
});
// ===================== "Next Time" =====================
// Mika: school uniform (white blouse, blue ribbon, ID lace), home (yellow tee with a heart, denim skirt), pyjamas (lilac with stars), toga with the honors sash,
// resto uniform (black polo + red apron + name tag), college (denim jacket over a white top). Ivan: rider jacket (black, red stripes), home tee, work polo.
const heart = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); g.fill(); };
const star = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); };
Object.assign(TEX, {
  ntMikaS: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#eef0f4', 36); g.fillStyle = '#1f3f8a'; g.beginPath(); g.moveTo(w * 0.5, 34); g.lineTo(w * 0.42, 70); g.lineTo(w * 0.5, 62); g.lineTo(w * 0.58, 70); g.fill(); g.beginPath(); g.arc(w * 0.5, 36, 9, 0, 7); g.fill();
    g.strokeStyle = '#2a5ac8'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 120); g.lineTo(w * 0.62, 0); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.44, 118, w * 0.12, 64); g.strokeStyle = '#2a5ac8'; g.lineWidth = 3; g.strokeRect(w * 0.44, 118, w * 0.12, 64); g.fillStyle = '#2a5ac8'; g.fillRect(w * 0.46, 126, w * 0.08, 20);
    btns(g, w * 0.5, [80, 104, 196], '#c8ccd4', 3); g.fillStyle = '#1f3f8a'; g.fillRect(w * 0.12, 70, 40, 5); }),
  ntMikaH: () => plainTex('#f2c84a', (g, w, h) => { g.fillStyle = '#e8b830'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 24, 0, 0, Math.PI); g.fill(); heart(g, w * 0.5, 120, 34, '#e8486a'); heart(g, w * 0.5, 118, 20, '#f6a8b8');
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, h - 26, w, 8); }),
  ntMikaN: () => plainTex('#b8a8e0', (g, w, h) => { for (let i = 0; i < 26; i++) star(g, (i * 97) % w, 20 + (i * 53) % (h - 30), 9, i % 2 ? '#fbf2c8' : '#ffffff'); collar(g, w, '#9a88c8', 34); btns(g, w * 0.5, [60, 100, 140, 180], '#fbfbf8', 4); }),
  ntMikaG: () => plainTex('#1a2a5a', (g, w, h) => { g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.46, h); g.lineTo(w * 0.42, h); g.lineTo(w * 0.33, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.64, 0); g.lineTo(w * 0.54, h); g.lineTo(w * 0.58, h); g.lineTo(w * 0.67, 0); g.fill();
    g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#f2c230'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('WITH HONORS', w * 0.22, 160); }),
  ntMikaR: () => plainTex('#1e1e24', (g, w, h) => { collar(g, w, '#2e2e36', 34); g.fillStyle = '#c8283a'; g.fillRect(w * 0.26, 90, w * 0.48, h - 90); g.fillStyle = '#a81e2e'; g.fillRect(w * 0.26, 90, w * 0.48, 8); g.strokeStyle = '#c8283a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.27, 92); g.lineTo(w * 0.38, 0); g.moveTo(w * 0.73, 92); g.lineTo(w * 0.62, 0); g.stroke();
    g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.62, 50, 70, 26); g.fillStyle = '#1e1e24'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('MIKA', w * 0.62 + 35, 69); g.fillStyle = '#fbf2dc'; g.fillRect(w * 0.42, 150, w * 0.16, 30); }),
  ntMikaC: () => plainTex('#4a78b8', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.37, 0); g.lineTo(w * 0.44, h); g.lineTo(w * 0.56, h); g.lineTo(w * 0.63, 0); g.fill(); g.fillStyle = '#e8486a'; heart(g, w * 0.5, 120, 14, '#e8486a');
    g.strokeStyle = '#2e5a92'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.37, 0); g.lineTo(w * 0.44, h); g.moveTo(w * 0.63, 0); g.lineTo(w * 0.56, h); g.stroke(); g.strokeStyle = '#e8c84a'; g.setLineDash([5, 5]); g.lineWidth = 2; g.strokeRect(w * 0.12, 120, 50, 40); g.strokeRect(w * 0.78, 120, 50, 40); g.setLineDash([]);
    btns(g, w * 0.36, [60, 110, 160], '#d8c070', 4); btns(g, w * 0.64, [60, 110, 160], '#d8c070', 4); }),
  ntIvan: () => plainTex('#1e1e22', (g, w, h) => { g.fillStyle = '#c8283a'; g.fillRect(w * 0.08, 0, 14, h); g.fillRect(w * 0.88, 0, 14, h); g.fillRect(0, 118, w, 10); g.fillStyle = '#3a3a42'; g.fillRect(w * 0.49, 0, 6, h); g.fillStyle = '#d8dce0'; g.fillRect(w * 0.488, 20, 8, 12);
    g.fillStyle = '#2e2e36'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText('I', w * 0.7, 80); }),
  ntIvanH: () => plainTex('#6a7a8a', (g, w, h) => { g.fillStyle = '#5a6a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.fillRect(0, 96, w, 12); g.fillRect(0, 124, w, 6); g.fillStyle = '#f2c230'; g.fillRect(0, 140, w, 4); }),
  ntIvanW: () => plainTex('#2a6aa8', (g, w, h) => { collar(g, w, '#1e5288', 38); btns(g, w * 0.5, [52, 80], '#e8ecf4', 4); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.7, 80, 16, 0, 7); g.fill(); g.fillStyle = '#2a6aa8'; g.font = 'bold 16px Arial'; g.textAlign = 'center'; g.fillText('IV', w * 0.7, 86);
    g.fillStyle = 'rgba(255,255,255,0.14)'; for (let y = 0; y < h; y += 26) g.fillRect(0, y, w, 3); }),
  ntMC: () => plainTex('#26263a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.46); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#b8202e'; g.beginPath(); g.moveTo(w * 0.44, 16); g.lineTo(w * 0.5, 26); g.lineTo(w * 0.56, 16); g.lineTo(w * 0.56, 36); g.lineTo(w * 0.5, 26); g.lineTo(w * 0.44, 36); g.fill();
    g.strokeStyle = '#3a3a52'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, h * 0.55); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, h * 0.55); g.stroke(); }),
  ntBoss: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#e8e8ec', 38); g.fillStyle = '#1e1e24'; for (const y of [56, 90, 124]) { g.beginPath(); g.arc(w * 0.44, y, 6, 0, 7); g.fill(); g.beginPath(); g.arc(w * 0.56, y, 6, 0, 7); g.fill(); }
    g.fillStyle = '#c8283a'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('MANAGER', w * 0.72, 78); g.fillStyle = '#c8283a'; g.fillRect(0, h - 22, w, 8); }),
});
const NTM = { h: 1.57, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.1, browK: 1.0, skin: '#d8a67c', hair: 'long', hairC: '#2a1810', iris: '#3a2416', earring: true, earringC: '#f2d24a', thin: 0.86 };
const NTI = { h: 1.71, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 0.92, browK: 1.15, skin: '#b8805a', hair: 'messy', hairC: '#120c0a', iris: '#2a1a10', thin: 0.93 };
Object.assign(DEFS, {
  ntMikaS: { ...NTM, hair: 'pony', torso: 'ntMikaS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#1f3f8a', pantsC: '#1f3f8a', shoe: '#1a1a1e', watch: true },
  ntMikaH: { ...NTM, torso: 'ntMikaH', sleeve: '#f2c84a', sleeveLen: 0.28, pants: 'skirt', skirtC: '#4a6a9a', pantsC: '#4a6a9a', shoe: '#e8486a', slipper: true },
  ntMikaN: { ...NTM, torso: 'ntMikaN', sleeve: '#b8a8e0', sleeveLen: 0.95, pants: 'slacks', pantsC: '#b8a8e0', shoe: '#f6d8e0', slipper: true },
  ntMikaG: { ...NTM, hair: 'long', torso: 'ntMikaG', sleeve: '#1a2a5a', sleeveLen: 1, pants: 'skirt', skirtC: '#1a2a5a', pantsC: '#1a2a5a', shoe: '#1a1a1e', grad: true, gradC: '#1a2a5a', tassel: '#f2c230' },
  ntMikaR: { ...NTM, hair: 'pony', torso: 'ntMikaR', sleeve: '#1e1e24', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1e1e24', shoe: '#1a1a1e', watch: true },
  ntMikaC: { ...NTM, torso: 'ntMikaC', sleeve: '#4a78b8', sleeveLen: 0.95, pants: 'slacks', pantsC: '#f2ece0', shoe: '#fbfbf8', watch: true },
  ntIvan: { ...NTI, torso: 'ntIvan', sleeve: '#1e1e22', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a3448', shoe: '#2a2a30', watch: true },
  ntIvanH: { ...NTI, torso: 'ntIvanH', sleeve: '#6a7a8a', sleeveLen: 0.28, pants: 'shorts', pantsC: '#2a3448', shoe: '#2a2a30', slipper: true },
  ntIvanW: { ...NTI, torso: 'ntIvanW', sleeve: '#2a6aa8', sleeveLen: 0.32, pants: 'slacks', pantsC: '#1e2a3a', shoe: '#3a2a1e', watch: true },
  ntMC: { h: 1.68, headR: 0.152, eyeK: 0.9, skin: '#c48a5e', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'ntMC', sleeve: '#26263a', sleeveLen: 0.95, pants: 'slacks', pantsC: '#26263a', shoe: '#1a1a1e', glasses: true },
  ntBoss: { h: 1.66, headR: 0.155, eyeK: 0.88, skin: '#a8704a', hair: 'neat', hairC: '#2a2a2a', iris: '#2a1a10', torso: 'ntBoss', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1e1e24', shoe: '#1a1a1e', belly: 1.12, watch: true },
});
// ===================== "Ikatlong Beses" =====================
// Lance: school polo (white, maroon piping, SIHS patch), maroon hoodie with an "L", toga (maroon + gold honors stole), home tee (grey, navy stripes).
// Jessa: school blouse (maroon ribbon, maroon skirt), mint blouse with little flowers, toga, college cardigan (beige over white). Migo: green "07" tee. Nanay: floral duster. Tatay: blue striped polo.
const ikPatch = (g, x, y, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 22, y - 20); g.lineTo(x + 22, y - 20); g.lineTo(x + 22, y + 8); g.lineTo(x, y + 24); g.lineTo(x - 22, y + 8); g.fill();
  g.fillStyle = '#f2d24a'; g.font = 'bold 13px Arial'; g.textAlign = 'center'; g.fillText('SIHS', x, y + 2); };
const flower = (g, x, y, r, c) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + r * Math.cos(k * 1.256), y + r * Math.sin(k * 1.256), r * 0.7, 0, 7); g.fill(); } g.fillStyle = '#f2d24a'; g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill(); };
const ikToga = (g, w, h) => { g.fillStyle = '#e8c040'; g.beginPath(); g.moveTo(w * 0.35, 0); g.lineTo(w * 0.45, h); g.lineTo(w * 0.41, h); g.lineTo(w * 0.32, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.65, 0); g.lineTo(w * 0.55, h); g.lineTo(w * 0.59, h); g.lineTo(w * 0.68, 0); g.fill();
  g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#e8c040'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('WITH HONORS', w * 0.2, 160); };
Object.assign(TEX, {
  ikLanceS: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#eef0f4', 38); g.strokeStyle = '#7a1e2e'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w * 0.47, 38); g.moveTo(w * 0.64, 0); g.lineTo(w * 0.53, 38); g.stroke();
    btns(g, w * 0.5, [56, 92, 128, 164, 200], '#c8ccd4', 4); g.strokeStyle = '#d8dce2'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.5, 40); g.lineTo(w * 0.5, h); g.stroke(); ikPatch(g, w * 0.66, 80, '#7a1e2e');
    g.fillStyle = '#1a1a1e'; g.fillRect(0, h - 18, w, 18); g.fillStyle = '#c8a040'; g.fillRect(w * 0.47, h - 18, 30, 18); }),
  ikLanceC: () => plainTex('#7a1e2e', (g, w, h) => { g.fillStyle = '#5a1420'; g.beginPath(); g.ellipse(w * 0.5, 0, 60, 30, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#f2ead8'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.46, 20); g.lineTo(w * 0.45, 80); g.moveTo(w * 0.54, 20); g.lineTo(w * 0.55, 80); g.stroke();
    g.fillStyle = '#f2ead8'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.fillText('L', w * 0.5, 150); g.fillStyle = '#6a1826'; g.fillRect(w * 0.3, 175, w * 0.4, 50); g.fillStyle = '#5a1420'; g.fillRect(0, h - 22, w, 22); }),
  ikLanceG: () => plainTex('#5a1424', ikToga),
  ikLanceH: () => plainTex('#8a929a', (g, w, h) => { g.fillStyle = '#7a828a'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#1e2a4a'; for (const y of [96, 118]) g.fillRect(0, y, w, 10); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.64, 60, 22, 20); }),
  ikJessaS: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#eef0f4', 36); g.fillStyle = '#7a1e2e'; g.beginPath(); g.moveTo(w * 0.5, 34); g.lineTo(w * 0.41, 78); g.lineTo(w * 0.5, 66); g.lineTo(w * 0.59, 78); g.fill(); g.beginPath(); g.arc(w * 0.5, 36, 10, 0, 7); g.fill();
    btns(g, w * 0.5, [96, 130, 164, 198], '#c8ccd4', 3); ikPatch(g, w * 0.68, 84, '#7a1e2e'); }),
  ikJessaC: () => plainTex('#9adcc4', (g, w, h) => { for (let i = 0; i < 22; i++) flower(g, (i * 89) % w, 30 + (i * 61) % (h - 40), 8, i % 2 ? '#fbfbf8' : '#f6a8b8'); g.fillStyle = '#7ac8ac'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); }),
  ikJessaG: () => plainTex('#5a1424', ikToga),
  ikJessaK: () => plainTex('#d8c4a0', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.45, h); g.lineTo(w * 0.55, h); g.lineTo(w * 0.62, 0); g.fill(); g.strokeStyle = '#b8a07a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.45, h); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.55, h); g.stroke();
    btns(g, w * 0.43, [70, 120, 170], '#8a6a4a', 5); g.fillStyle = 'rgba(160,130,90,0.25)'; for (let y = 0; y < h; y += 14) g.fillRect(0, y, w * 0.37, 4); for (let y = 0; y < h; y += 14) g.fillRect(w * 0.63, y, w * 0.37, 4); heart(g, w * 0.5, 90, 10, '#e8486a'); }),
  ikMigo: () => plainTex('#3a8a4a', (g, w, h) => { g.fillStyle = '#2a6a38'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.font = 'bold 70px Arial'; g.textAlign = 'center'; g.fillText('07', w * 0.5, 150); g.fillStyle = '#f2d24a'; g.fillRect(0, h - 26, w, 8); }),
  ikNanay: () => plainTex('#e86a7a', (g, w, h) => { for (let i = 0; i < 26; i++) flower(g, (i * 79) % w, 20 + (i * 47) % (h - 30), 11, i % 3 ? '#fbe8c8' : '#f2d24a'); g.fillStyle = '#c84a5a'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 30, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbe8c8'; g.fillRect(w * 0.3, 150, w * 0.4, 6); }),
  ikTatay: () => plainTex('#3a6aa8', (g, w, h) => { collar(g, w, '#2a5288', 38); btns(g, w * 0.5, [52, 80], '#e8ecf4', 4); g.fillStyle = 'rgba(255,255,255,0.22)'; for (let x = 0; x < w; x += 30) g.fillRect(x, 0, 5, h); g.fillStyle = '#2a5288'; g.fillRect(w * 0.62, 70, 50, 44); }),
});
const IKL = { h: 1.73, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 0.95, browK: 1.1, skin: '#c48a5e', hair: 'messy', hairC: '#140e0a', iris: '#2a1a10', thin: 0.92 };
const IKJ = { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.12, browK: 1.0, skin: '#e0b08a', hair: 'long', hairC: '#3a2214', iris: '#3a2416', earring: true, earringC: '#f6f2f8', thin: 0.85 };
Object.assign(DEFS, {
  ikLanceS: { ...IKL, torso: 'ikLanceS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1a1a1e', shoe: '#1a1414', watch: true },
  ikLanceC: { ...IKL, torso: 'ikLanceC', sleeve: '#7a1e2e', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#f2f2ee', hood: '#5a1420' },
  ikLanceG: { ...IKL, torso: 'ikLanceG', sleeve: '#5a1424', sleeveLen: 1, pants: 'slacks', pantsC: '#1a1a1e', shoe: '#1a1414', grad: true, gradC: '#5a1424', tassel: '#e8c040' },
  ikLanceH: { ...IKL, torso: 'ikLanceH', sleeve: '#8a929a', sleeveLen: 0.28, pants: 'shorts', pantsC: '#1e2a4a', shoe: '#2a2a30', slipper: true },
  ikJessaS: { ...IKJ, torso: 'ikJessaS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#7a1e2e', pantsC: '#7a1e2e', shoe: '#1a1a1e', watch: true },
  ikJessaC: { ...IKJ, torso: 'ikJessaC', sleeve: '#9adcc4', sleeveLen: 0.28, pants: 'skirt', skirtC: '#e8e2d2', pantsC: '#e8e2d2', shoe: '#f6a8b8' },
  ikJessaG: { ...IKJ, torso: 'ikJessaG', sleeve: '#5a1424', sleeveLen: 1, pants: 'skirt', skirtC: '#5a1424', pantsC: '#5a1424', shoe: '#1a1a1e', grad: true, gradC: '#5a1424', tassel: '#e8c040' },
  ikJessaK: { ...IKJ, torso: 'ikJessaK', sleeve: '#d8c4a0', sleeveLen: 0.95, pants: 'slacks', pantsC: '#3a4a6a', shoe: '#fbfbf8', watch: true },
  ikMigo: { h: 1.69, headR: 0.155, eyeK: 0.92, browK: 1.2, skin: '#a8704a', hair: 'neat', hairC: '#120c0a', iris: '#2a1a10', torso: 'ikMigo', sleeve: '#3a8a4a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a62', shoe: '#e8e2d2', belly: 1.04 },
  ikMigoS: { h: 1.69, headR: 0.155, eyeK: 0.92, browK: 1.2, skin: '#a8704a', hair: 'neat', hairC: '#120c0a', iris: '#2a1a10', torso: 'ikLanceS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1a1a1e', shoe: '#1a1414', belly: 1.04 },
  ikNanay: { h: 1.52, headR: 0.155, eyeK: 0.9, skin: '#c08a5e', hair: 'bun', hairC: '#2a1e18', iris: '#2a1a10', torso: 'ikNanay', sleeve: '#e86a7a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#e86a7a', pantsC: '#e86a7a', shoe: '#8a5a3a', slipper: true, earring: true, earringC: '#f2d24a', belly: 1.06 },
  ikTatay: { h: 1.68, headR: 0.155, eyeK: 0.86, browK: 1.2, skin: '#a8704a', hair: 'neat', hairC: '#3a3434', iris: '#2a1a10', torso: 'ikTatay', sleeve: '#3a6aa8', sleeveLen: 0.32, pants: 'slacks', pantsC: '#3a3430', shoe: '#3a2a1e', belly: 1.1, watch: true, glasses: true },
  ikX1: { h: 1.7, headR: 0.152, eyeK: 0.9, skin: '#b8805a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'ikLanceS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1a1a1e', shoe: '#1a1414' },
  ikX2: { h: 1.56, headR: 0.15, eyeK: 1.05, skin: '#d29a70', hair: 'bob', hairC: '#1a1210', iris: '#2a1a10', torso: 'ikJessaS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#7a1e2e', pantsC: '#7a1e2e', shoe: '#1a1a1e', thin: 0.88 },
  ikX3: { h: 1.66, headR: 0.155, eyeK: 0.95, skin: '#9a6440', hair: 'curls', hairC: '#1a1210', iris: '#2a1a10', torso: 'ikLanceS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1a1a1e', shoe: '#1a1414' },
  ikX4: { h: 1.55, headR: 0.15, eyeK: 1.08, skin: '#c8926a', hair: 'bun', hairC: '#2a1a12', iris: '#2a1a10', torso: 'ikJessaS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#7a1e2e', pantsC: '#7a1e2e', shoe: '#1a1a1e', thin: 0.86 },
});

// ===================== "Sabay Tayong Uuwi" =====================
// Miguel: 2006 fisherman (faded sky-blue tee with rope stripes + a towel on the shoulder, shorts, slippers), home tee (white with a red band),
//   2026 fishport owner (dark teal polo, white fish logo "M", greying hair). Ana: 2006 puto vendor (coral blouse, white dots, striped apron, red headband),
//   the sick months (lavender cardigan over a cream top), hospital gown, 2026 teacher (navy blouse, white collar, a shell brooch, bun with grey, glasses).
//   Rafael: doctor's coat (black hair 2006 / white hair 2026). Nora: teen (mint tee with a star) / adult (orange floral). Nora's boy, fishermen.
const sbFish = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 16 * s, 8 * s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 14 * s, y); g.lineTo(x + 26 * s, y - 9 * s); g.lineTo(x + 26 * s, y + 9 * s); g.fill(); };
const sbShell = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,80,60,0.6)'; g.lineWidth = 1.5;
  for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y + r); g.lineTo(x + k * r * 0.38, y - r * 0.85); g.stroke(); } };
Object.assign(TEX, {
  sbMigY: () => plainTex('#7aa8c8', (g, w, h) => { g.fillStyle = '#6a98b8'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#f2ead8'; g.lineWidth = 3; g.setLineDash([10, 6]);
    for (const y of [120, 136]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.setLineDash([]); sbFish(g, w * 0.66, 76, 0.9, '#f2ead8'); g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 40; i++) g.fillRect((i * 37) % w, (i * 53) % h, 14, 4); }),
  sbMigH: () => plainTex('#f4f2ec', (g, w, h) => { g.fillStyle = '#e8e4da'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#c33a2c'; g.fillRect(0, 108, w, 16); g.fillStyle = '#2a4a7a'; g.fillRect(0, 126, w, 5); }),
  sbMigO: () => plainTex('#1e5a5a', (g, w, h) => { collar(g, w, '#164848', 38); btns(g, w * 0.5, [52, 80], '#e8ecf4', 4); g.fillStyle = '#164848'; g.fillRect(0, h - 18, w, 18);
    g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(w * 0.68, 84, 22, 0, 7); g.fill(); sbFish(g, w * 0.66, 84, 0.75, '#1e5a5a'); }),
  sbAnaY: () => plainTex('#ee7a6a', (g, w, h) => { g.fillStyle = '#fbf2e8'; for (let y = 14; y < h; y += 26) for (let x = ((y / 26) % 2) * 13; x < w; x += 26) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#d8604e'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbf2e8'; g.fillRect(w * 0.3, 0, w * 0.4, 4); }),
  sbApron: () => plainTex('#fbf6ec', (g, w, h) => { g.fillStyle = '#3a8aa8'; for (let x = 0; x < w; x += 34) g.fillRect(x, 0, 12, h); g.fillStyle = '#fbf6ec'; g.fillRect(w * 0.36, h * 0.45, w * 0.28, h * 0.3); g.strokeStyle = '#3a8aa8'; g.lineWidth = 3; g.strokeRect(w * 0.36, h * 0.45, w * 0.28, h * 0.3); }),
  sbAnaS: () => plainTex('#b8a4d0', (g, w, h) => { g.fillStyle = '#f4ecd8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.46, h); g.lineTo(w * 0.54, h); g.lineTo(w * 0.6, 0); g.fill(); g.strokeStyle = '#9a86b4'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.46, h); g.moveTo(w * 0.6, 0); g.lineTo(w * 0.54, h); g.stroke(); btns(g, w * 0.44, [70, 120, 170], '#fbfbf8', 5); g.fillStyle = 'rgba(120,100,150,0.25)'; for (let y = 0; y < h; y += 12) { g.fillRect(0, y, w * 0.39, 3); g.fillRect(w * 0.61, y, w * 0.39, 3); } }),
  sbAnaO: () => plainTex('#24345a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.34, 0); g.lineTo(w * 0.47, 40); g.lineTo(w * 0.5, 6); g.lineTo(w * 0.53, 40); g.lineTo(w * 0.66, 0); g.fill();
    btns(g, w * 0.5, [64, 100, 136, 172], '#fbfbf8', 4); sbShell(g, w * 0.66, 76, 13, '#f6d8c4'); g.fillStyle = '#1a2846'; g.fillRect(0, h - 18, w, 18); }),
  sbNoraY: () => plainTex('#8ad8c0', (g, w, h) => { g.fillStyle = '#72c4ac'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 12 : 28; g.lineTo(w * 0.5 + r * Math.cos(a), 110 + r * Math.sin(a)); } g.fill(); }),
  sbNoraO: () => plainTex('#f0904a', (g, w, h) => { for (let i = 0; i < 24; i++) flower(g, (i * 83) % w, 20 + (i * 53) % (h - 30), 10, i % 2 ? '#fbf2d8' : '#c8402a'); g.fillStyle = '#d8743a'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 26, 0, 0, Math.PI); g.fill(); }),
  sbKid: () => plainTex('#e8c040', (g, w, h) => { g.fillStyle = '#d0a830'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#2a4a7a'; g.fillRect(0, 100, w, 14); sbFish(g, w * 0.5, 70, 1.0, '#2a4a7a'); }),
  sbF1: () => plainTex('#c8783a', (g, w, h) => { g.fillStyle = '#b0662e'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(255,255,255,0.18)'; for (let y = 20; y < h; y += 28) g.fillRect(0, y, w, 8); }),
  sbF2: () => plainTex('#5a6a3a', (g, w, h) => { g.fillStyle = '#4a5a2e'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8e2d2'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('DAGAT', w * 0.5, 130); }),
});
const SBM = { h: 1.72, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 0.94, browK: 1.15, skin: '#a8704a', hair: 'messy', hairC: '#140e0a', iris: '#2a1a10', thin: 0.94 };
const SBA = { h: 1.57, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.12, browK: 1.0, skin: '#d29a70', hair: 'long', hairC: '#24140e', iris: '#3a2416', earring: true, earringC: '#f6e8d8', thin: 0.85 };
Object.assign(DEFS, {
  sbMigY: { ...SBM, torso: 'sbMigY', sleeve: '#7aa8c8', sleeveLen: 0.28, pants: 'shorts', pantsC: '#3a3a42', shoe: '#2a2a30', slipper: true, towel: '#f2ece0' },
  sbMigH: { ...SBM, torso: 'sbMigH', sleeve: '#f4f2ec', sleeveLen: 0.28, pants: 'shorts', pantsC: '#2a3a5a', shoe: '#2a2a30', slipper: true },
  sbMigO: { ...SBM, hair: 'neat', hairC: '#5a5450', torso: 'sbMigO', sleeve: '#1e5a5a', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a2e', shoe: '#3a2a1e', watch: true, belly: 1.03 },
  sbAnaY: { ...SBA, torso: 'sbAnaY', sleeve: '#ee7a6a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#3a5a8a', pantsC: '#3a5a8a', shoe: '#c8786a', slipper: true, apron: 'sbApron', headband: '#c8302a' },
  sbAnaS: { ...SBA, skin: '#d8a88a', torso: 'sbAnaS', sleeve: '#b8a4d0', sleeveLen: 0.95, pants: 'skirt', skirtC: '#e8e2d2', pantsC: '#e8e2d2', shoe: '#8a6a5a', thin: 0.8 },
  sbAnaH: { ...SBA, skin: '#d8a88a', torso: 'patient', sleeve: '#f2f2ee', sleeveLen: 0.4, pants: 'slacks', pantsC: '#e8e8e2', shoe: '#e8e8e2', slipper: true, thin: 0.8, earring: false },
  sbAnaO: { ...SBA, hair: 'bun', hairC: '#3e2e28', torso: 'sbAnaO', sleeve: '#24345a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a4a52', pantsC: '#4a4a52', shoe: '#3a2a22', glasses: true, watch: true },
  sbRafY: { h: 1.75, headR: 0.15, headS: [0.97, 1.06, 1], eyeK: 0.86, browK: 1.1, skin: '#dcae86', hair: 'neat', hairC: '#16100c', iris: '#2a1a10', torso: 'docCoat', sleeve: '#f8f8f6', sleeveLen: 1, pants: 'slacks', pantsC: '#3a3a42', shoe: '#1a1414', glasses: true, watch: true },
  sbRafO: { h: 1.73, headR: 0.15, headS: [0.97, 1.06, 1], eyeK: 0.84, browK: 1.2, skin: '#d4a47c', hair: 'neat', hairC: '#ece8e2', iris: '#2a1a10', torso: 'docCoat', sleeve: '#f8f8f6', sleeveLen: 1, pants: 'slacks', pantsC: '#3a3a42', shoe: '#1a1414', glasses: true, watch: true, belly: 1.05 },
  sbNoraY: { h: 1.5, headR: 0.15, eyeK: 1.12, browK: 1.0, skin: '#b8805a', hair: 'pony', hairC: '#1a1210', iris: '#2a1a10', torso: 'sbNoraY', sleeve: '#8ad8c0', sleeveLen: 0.28, pants: 'shorts', pantsC: '#e8e2d2', shoe: '#f28ab8', slipper: true, thin: 0.86 },
  sbNoraO: { h: 1.55, headR: 0.15, eyeK: 1.05, browK: 1.05, skin: '#b8805a', hair: 'bob', hairC: '#1a1210', iris: '#2a1a10', torso: 'sbNoraO', sleeve: '#f0904a', sleeveLen: 0.32, pants: 'skirt', skirtC: '#2a4a6a', pantsC: '#2a4a6a', shoe: '#8a5a3a', slipper: true, earring: true, earringC: '#f2d24a' },
  sbKid: { h: 1.12, headR: 0.15, eyeK: 1.14, skin: '#b8805a', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'sbKid', sleeve: '#e8c040', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a4a7a', shoe: '#c33a2c', slipper: true, thin: 0.95 },
  sbF1: { h: 1.68, headR: 0.155, eyeK: 0.88, browK: 1.2, skin: '#9a6440', hair: 'capR', hairC: '#1a1414', iris: '#2a1a10', torso: 'sbF1', sleeve: '#c8783a', sleeveLen: 0.28, pants: 'shorts', pantsC: '#3a3430', shoe: '#2a2a30', slipper: true },
  sbF2: { h: 1.7, headR: 0.155, eyeK: 0.9, browK: 1.15, skin: '#8a5a3a', hair: 'neat', hairC: '#2a2428', iris: '#2a1a10', torso: 'sbF2', sleeve: '#5a6a3a', sleeveLen: 0.28, pants: 'shorts', pantsC: '#2a3a4a', shoe: '#2a2a30', slipper: true, moustache: '#1a1414', belly: 1.06 },
});

// ===================== "Kaya Ko Pa, 'Nak" =====================
// Paolo: 22 (sky-blue polo, collar + pocket + wet patches, jeans), teen (white school polo, name patch, navy slacks), engineer (slate polo + ID lanyard),
//   funeral (black tee + white ribbon), ending (cream barong-style polo with embroidery). Young Paolo: yellow tee with red stripes + star / white school polo.
// Rosa: 19 at the fiesta (red dress, white lace hem, flowers, gold earrings), labandera (faded pink floral blouse, towel, green striped skirt, headscarf),
//   50s (maroon blouse with tiny flowers, grey bun, gold earrings), the bus after the earrings are sold, hospital gown.
const kkStripe = (g, w, ys, c, t = 8) => { g.fillStyle = c; for (const y of ys) g.fillRect(0, y, w, t); };
const kkLace = (g, w, h, c) => { g.fillStyle = c; for (let x = 0; x < w; x += 22) { g.beginPath(); g.arc(x + 11, h - 6, 10, Math.PI, 0); g.fill(); } g.fillRect(0, h - 8, w, 8); };
Object.assign(TEX, {
  kkPaoY: () => plainTex('#7ab4dc', (g, w, h) => { collar(g, w, '#5a94bc', 40); btns(g, w * 0.5, [52, 82, 112], '#f4f8fc', 4); g.fillStyle = '#6aa4cc'; g.fillRect(w * 0.6, 70, 60, 54); g.strokeStyle = '#4a84ac'; g.lineWidth = 3; g.strokeRect(w * 0.6, 70, 60, 54);
    g.fillStyle = 'rgba(30,60,100,0.22)'; for (const [x, y, r] of [[80, 40, 46], [380, 30, 52], [200, 150, 40], [460, 170, 44], [30, 190, 38]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.4, 0, 7); g.fill(); } }),
  kkPaoT: () => plainTex('#f6f6f2', (g, w, h) => { collar(g, w, '#e6e6e0', 40); btns(g, w * 0.5, [52, 84, 116], '#c8ccd4', 4); g.fillStyle = '#1e3a7a'; g.beginPath(); g.moveTo(w * 0.62, 70); g.lineTo(w * 0.72, 70); g.lineTo(w * 0.72, 100); g.lineTo(w * 0.67, 112); g.lineTo(w * 0.62, 100); g.fill();
    g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.67, 88, 7, 0, 7); g.fill(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.24, 76, 70, 20); g.strokeStyle = '#1e3a7a'; g.lineWidth = 2; g.strokeRect(w * 0.24, 76, 70, 20); g.fillStyle = '#1e3a7a'; g.fillRect(w * 0.26, 84, 50, 4); }),
  kkPaoE: () => plainTex('#4a5e74', (g, w, h) => { collar(g, w, '#3a4e64', 40); btns(g, w * 0.5, [52, 80], '#e8ecf4', 4); g.strokeStyle = '#c8302a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.44, 130); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.56, 130); g.stroke();
    g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.42, 128, 52, 64); g.fillStyle = '#2a6ab0'; g.fillRect(w * 0.42, 128, 52, 14); g.fillStyle = '#c8a07a'; g.beginPath(); g.arc(w * 0.47, 162, 9, 0, 7); g.fill(); g.fillStyle = '#5a6a7a'; g.fillRect(w * 0.5, 156, 18, 4); g.fillRect(w * 0.5, 166, 14, 4); }),
  kkPaoF: () => plainTex('#1c1c20', (g, w, h) => { g.fillStyle = '#141418'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.66, 70); g.lineTo(w * 0.69, 100); g.lineTo(w * 0.66, 94); g.lineTo(w * 0.63, 100); g.fill(); g.beginPath(); g.arc(w * 0.66, 70, 7, 0, 7); g.fill(); }),
  kkPaoR: () => plainTex('#f2ead6', (g, w, h) => { collar(g, w, '#e4dcc6', 36); btns(g, w * 0.5, [50, 80, 110, 140], '#c8b890', 4); g.strokeStyle = '#c8b48a'; g.lineWidth = 2;
    for (const x of [w * 0.4, w * 0.6]) for (let y = 40; y < h - 10; y += 16) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.stroke(); } for (let y = 30; y < h; y += 26) { g.beginPath(); g.moveTo(w * 0.43, y); g.lineTo(w * 0.47, y + 10); g.lineTo(w * 0.43, y + 20); g.stroke(); g.beginPath(); g.moveTo(w * 0.57, y); g.lineTo(w * 0.53, y + 10); g.lineTo(w * 0.57, y + 20); g.stroke(); } }),
  kkBata: () => plainTex('#f2c63a', (g, w, h) => { g.fillStyle = '#e0b22a'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); kkStripe(g, w, [120, 140], '#d8402e', 10); g.fillStyle = '#fbfbf8'; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 9 : 22; g.lineTo(w * 0.5 + r * Math.cos(a), 72 + r * Math.sin(a)); } g.fill(); }),
  kkBataS: () => plainTex('#f8f8f4', (g, w, h) => { collar(g, w, '#e8e8e2', 36); btns(g, w * 0.5, [50, 80, 110], '#c8ccd4', 4); g.fillStyle = '#1e3a7a'; g.fillRect(w * 0.62, 70, 40, 34); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w * 0.62 + 20, 87, 6, 0, 7); g.fill(); }),
  kkRosaY: () => plainTex('#d8303a', (g, w, h) => { for (let i = 0; i < 26; i++) flower(g, (i * 83) % w, 20 + (i * 59) % (h - 40), 9, i % 2 ? '#fbe8e0' : '#f2a0a8'); g.fillStyle = '#fbf6ee'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 30, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#d8303a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); kkLace(g, w, h, '#fbf6ee'); g.fillStyle = '#a81e28'; g.fillRect(0, h * 0.62, w, 12); }),
  kkRosaYs: () => plainTex('#d8303a', (g, w, h) => { for (let i = 0; i < 30; i++) flower(g, (i * 71) % w, 12 + (i * 47) % (h - 30), 10, i % 2 ? '#fbe8e0' : '#f2a0a8'); kkLace(g, w, h, '#fbf6ee'); }),
  kkRosaW: () => plainTex('#e8a8b4', (g, w, h) => { for (let i = 0; i < 34; i++) flower(g, (i * 67) % w, 14 + (i * 41) % (h - 24), 8, i % 3 ? '#f6dce0' : '#c86a7a'); g.fillStyle = '#d8909c'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 28, 0, 0, Math.PI); g.fill();
    btns(g, w * 0.5, [60, 92, 124], '#fbfbf8', 5); g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 50; i++) g.fillRect((i * 53) % w, (i * 31) % h, 10, 3); g.fillStyle = '#c87888'; g.fillRect(w * 0.18, 140, 56, 50); }),
  kkSkirtW: () => plainTex('#3a6a4a', (g, w, h) => { for (let y = 0; y < h; y += 26) { g.fillStyle = (y / 26) % 2 ? '#2e5a3e' : '#4a7a54'; g.fillRect(0, y, w, 12); } g.fillStyle = '#d8b04a'; for (let y = 6; y < h; y += 52) g.fillRect(0, y, w, 3); }),
  kkRosaO: () => plainTex('#7a2a3a', (g, w, h) => { for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#e8b8a0' : '#c8687a'; g.beginPath(); g.arc((i * 61) % w, 10 + (i * 37) % (h - 16), 4, 0, 7); g.fill(); } g.fillStyle = '#6a2232'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#f2e6d4'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.6, 0); g.fill(); btns(g, w * 0.5, [56, 86, 116, 146], '#f2e6d4', 4); }),
  kkHost: () => plainTex('#6a3a9a', (g, w, h) => { g.fillStyle = 'rgba(255,240,200,0.7)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc((i * 47) % w, (i * 29) % h, 2.5, 0, 7); g.fill(); } collar(g, w, '#f2d24a', 34); }),
  kkClass: () => plainTex('#f8f8f4', (g, w, h) => { g.fillStyle = '#1e3a7a'; g.beginPath(); g.moveTo(w * 0.44, 6); g.lineTo(w * 0.56, 6); g.lineTo(w * 0.53, 40); g.lineTo(w * 0.56, 90); g.lineTo(w * 0.5, 100); g.lineTo(w * 0.44, 90); g.lineTo(w * 0.47, 40); g.fill(); collar(g, w, '#e8e8e2', 28); }),
  kkSkirtP: () => plainTex('#2a3a6a', (g, w, h) => { g.strokeStyle = 'rgba(200,60,60,0.55)'; g.lineWidth = 4; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }),
  kkTess: () => plainTex('#e8843a', (g, w, h) => { for (let i = 0; i < 22; i++) flower(g, (i * 79) % w, 20 + (i * 51) % (h - 30), 11, i % 2 ? '#fbe8c8' : '#b8401e'); g.fillStyle = '#d0702a'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 26, 0, 0, Math.PI); g.fill(); }),
  kkDJ: () => plainTex('#1e8a8a', (g, w, h) => { collar(g, w, '#167272', 36); g.fillStyle = '#fbfbf8'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('RADYO', w * 0.66, 96); g.fillText('BAYAN', w * 0.66, 128); }),
  kkTatay: () => plainTex('#5a5a62', (g, w, h) => { collar(g, w, '#4a4a52', 34); kkStripe(g, w, [90, 150], '#3a3a42', 6); }),
  kkCr1: () => plainTex('#3a8ad0', (g, w, h) => { g.fillStyle = '#2a7ac0'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); kkStripe(g, w, [100], '#fbfbf8', 12); }),
  kkCr2: () => plainTex('#e8c040', (g, w, h) => { for (let i = 0; i < 20; i++) flower(g, (i * 83) % w, 20 + (i * 53) % (h - 30), 10, '#c8402a'); }),
  kkCr3: () => plainTex('#5a8a4a', (g, w, h) => { collar(g, w, '#4a7a3a', 34); btns(g, w * 0.5, [50, 80], '#e8e2d2', 4); }),
  kkCr4: () => plainTex('#c86a9a', (g, w, h) => { g.fillStyle = '#b85a8a'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); for (let y = 30; y < h; y += 40) kkStripe(g, w, [y], 'rgba(255,255,255,0.3)', 6); }),
  kkM1: () => plainTex('#3aa8a0', (g, w, h) => { for (let i = 0; i < 20; i++) flower(g, (i * 83) % w, 20 + (i * 53) % (h - 30), 9, '#fbf2d8'); }),
  kkM2: () => plainTex('#f2a0a0', (g, w, h) => { g.fillStyle = '#e08888'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; for (let y = 14; y < h; y += 26) for (let x = ((y / 26) % 2) * 13; x < w; x += 26) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }),
});
const KKP = { h: 1.7, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 0.98, browK: 1.1, skin: '#b8805a', hair: 'messy', hairC: '#16100c', iris: '#2a1a10', thin: 0.92 };
const KKR = { h: 1.54, headR: 0.15, headS: [0.98, 1.03, 1], eyeK: 1.04, browK: 1.0, skin: '#c48a60', hair: 'bun', hairC: '#22140e', iris: '#3a2416', earring: true, earringC: '#f2c84a', thin: 0.88 };
Object.assign(DEFS, {
  kkPaoY: { ...KKP, torso: 'kkPaoY', sleeve: '#7ab4dc', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#e8e8e2', watch: true },
  kkPaoT: { ...KKP, h: 1.62, eyeK: 1.04, hair: 'neat', torso: 'kkPaoT', sleeve: '#f6f6f2', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1e2a4a', shoe: '#1a1414' },
  kkPaoE: { ...KKP, hair: 'neat', torso: 'kkPaoE', sleeve: '#4a5e74', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a30', shoe: '#3a2a1e', watch: true },
  kkPaoF: { ...KKP, hair: 'neat', torso: 'kkPaoF', sleeve: '#1c1c20', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1a1a1e', shoe: '#1a1414' },
  kkPaoR: { ...KKP, hair: 'neat', torso: 'kkPaoR', sleeve: '#f2ead6', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a30', shoe: '#3a2a1e', watch: true },
  kkBata: { h: 1.16, headR: 0.15, eyeK: 1.16, skin: '#b8805a', hair: 'messy', hairC: '#16100c', iris: '#2a1a10', torso: 'kkBata', sleeve: '#f2c63a', sleeveLen: 0.32, pants: 'shorts', pantsC: '#2a4a8a', shoe: '#d8402e', slipper: true, thin: 0.95 },
  kkBataS: { h: 1.16, headR: 0.15, eyeK: 1.16, skin: '#b8805a', hair: 'neat', hairC: '#16100c', iris: '#2a1a10', torso: 'kkBataS', sleeve: '#f8f8f4', sleeveLen: 0.32, pants: 'shorts', pantsC: '#1e2a4a', shoe: '#1a1414', thin: 0.95 },
  kkRosaY: { ...KKR, h: 1.56, skin: '#cc9468', hair: 'long', hairC: '#1a100c', torso: 'kkRosaY', sleeve: '#d8303a', sleeveLen: 0.22, pants: 'skirt', skirtC: '#d8303a', pantsC: '#d8303a', shoe: '#f2e6d8', gown: true, headband: '#fbf6ee', thin: 0.84 },
  kkRosaYs: { ...KKR, h: 1.56, skin: '#cc9468', hair: 'long', hairC: '#1a100c', torso: 'kkRosaYs', sleeve: '#d8303a', sleeveLen: 0.22, pants: 'skirt', skirtC: '#a81e28', pantsC: '#a81e28', shoe: '#8a5a3a', slipper: true, thin: 0.84 },
  kkRosa: { ...KKR, torso: 'kkRosaW', sleeve: '#e8a8b4', sleeveLen: 0.3, pants: 'skirt', skirtC: '#3a6a4a', pantsC: '#3a6a4a', shoe: '#8a5a3a', slipper: true, headband: '#3a8ab0' },
  kkRosaO: { ...KKR, hairC: '#5e5650', eyeK: 0.98, torso: 'kkRosaO', sleeve: '#7a2a3a', sleeveLen: 0.55, pants: 'skirt', skirtC: '#3a3036', pantsC: '#3a3036', shoe: '#6a4a3a', slipper: true, thin: 0.84 },
  kkRosaOn: { ...KKR, hairC: '#5e5650', eyeK: 0.98, torso: 'kkRosaO', sleeve: '#7a2a3a', sleeveLen: 0.55, pants: 'skirt', skirtC: '#3a3036', pantsC: '#3a3036', shoe: '#6a4a3a', slipper: true, thin: 0.84, earring: false },
  kkRosaH: { ...KKR, hairC: '#8a827c', eyeK: 0.94, skin: '#c89a7a', torso: 'patient', sleeve: '#f2f2ee', sleeveLen: 0.4, pants: 'slacks', pantsC: '#e8e8e2', shoe: '#e8e8e2', slipper: true, thin: 0.76, earring: false },
  kkHost: { h: 1.58, headR: 0.15, eyeK: 1.0, skin: '#d29a70', hair: 'bob', hairC: '#3a2216', iris: '#2a1a10', torso: 'kkHost', sleeve: '#6a3a9a', sleeveLen: 0.4, pants: 'slacks', pantsC: '#1a1a1e', shoe: '#1a1a1e', earring: true, earringC: '#f2d24a', thin: 0.9 },
  kkClass: { h: 1.56, headR: 0.15, eyeK: 1.08, skin: '#c8926a', hair: 'pony', hairC: '#1a1210', iris: '#2a1a10', torso: 'kkClass', sleeve: '#f8f8f4', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a3a6a', pantsC: '#2a3a6a', shoe: '#1a1414', thin: 0.86 },
  kkCl2: { ...KKP, h: 1.64, hair: 'neat', skin: '#9a6440', torso: 'kkPaoT', sleeve: '#f6f6f2', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1e2a4a', shoe: '#1a1414' },
  kkCl3: { ...KKP, h: 1.6, hair: 'messy', skin: '#d29a70', torso: 'kkPaoT', sleeve: '#f6f6f2', sleeveLen: 0.3, pants: 'slacks', pantsC: '#1e2a4a', shoe: '#1a1414', glasses: true },
  kkNurse: { h: 1.56, headR: 0.15, eyeK: 1.03, skin: '#d2986c', hair: 'bun', hairC: '#231a16', iris: '#3a2416', torso: 'kkNurseT', sleeve: '#f8f8f6', sleeveLen: 0.4, pants: 'slacks', pantsC: '#f2f2f2', shoe: '#f2f2f2', thin: 0.88 },
  kkTess: { h: 1.5, headR: 0.155, eyeK: 0.92, browK: 1.1, skin: '#b87a50', hair: 'bob', hairC: '#7a726c', iris: '#2a1a10', torso: 'kkTess', sleeve: '#e8843a', sleeveLen: 0.35, pants: 'skirt', skirtC: '#5a3a2a', pantsC: '#5a3a2a', shoe: '#5a3a2a', slipper: true, glasses: true, earring: true, belly: 1.06 },
  kkDJ: { h: 1.6, headR: 0.15, eyeK: 1.04, skin: '#d8a67c', hair: 'pony', hairC: '#2a1a14', iris: '#3a2416', torso: 'kkDJ', sleeve: '#1e8a8a', sleeveLen: 0.32, pants: 'jeans', pantsC: '#2a3040', shoe: '#e8e2d2', earring: true, thin: 0.88 },
  kkCash: { h: 1.56, headR: 0.15, eyeK: 0.96, skin: '#c8926a', hair: 'bun', hairC: '#2a1a14', iris: '#2a1a10', torso: 'kkCr3', sleeve: '#5a8a4a', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a2a30', shoe: '#1a1a1e', glasses: true },
  kkTatay: { h: 1.72, headR: 0.152, eyeK: 0.9, browK: 1.2, skin: '#a8704a', hair: 'neat', hairC: '#16100c', iris: '#2a1a10', torso: 'kkTatay', sleeve: '#5a5a62', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3040', shoe: '#2a2a30' },
  kkCr1: { h: 1.68, headR: 0.155, eyeK: 0.9, skin: '#9a6440', hair: 'capR', hairC: '#1a1414', iris: '#2a1a10', torso: 'kkCr1', sleeve: '#3a8ad0', sleeveLen: 0.28, pants: 'shorts', pantsC: '#3a3430', shoe: '#2a2a30', slipper: true },
  kkCr2: { h: 1.52, headR: 0.15, eyeK: 1.0, skin: '#c8926a', hair: 'bun', hairC: '#3a2a26', iris: '#2a1a10', torso: 'kkCr2', sleeve: '#e8c040', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a3a6a', pantsC: '#5a3a6a', shoe: '#5a3a2a', slipper: true, belly: 1.05 },
  kkCr3: { h: 1.7, headR: 0.155, eyeK: 0.88, browK: 1.2, skin: '#a8703e', hair: 'neat', hairC: '#6e6a66', iris: '#2a1a10', torso: 'kkCr3', sleeve: '#5a8a4a', sleeveLen: 0.3, pants: 'slacks', pantsC: '#3a3a42', shoe: '#3a2a1e', moustache: '#2a2428' },
  kkCr4: { h: 1.5, headR: 0.15, eyeK: 1.1, skin: '#d29a70', hair: 'pony', hairC: '#1a1210', iris: '#2a1a10', torso: 'kkCr4', sleeve: '#c86a9a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#e8e2d2', shoe: '#f28ab8', slipper: true, thin: 0.86 },
  kkKid: { h: 1.1, headR: 0.15, eyeK: 1.14, skin: '#b8805a', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'kkCr1', sleeve: '#3a8ad0', sleeveLen: 0.35, pants: 'shorts', pantsC: '#2a4a7a', shoe: '#c33a2c', slipper: true, thin: 0.95 },
  kkM1: { h: 1.52, headR: 0.15, eyeK: 1.0, skin: '#b8805a', hair: 'bun', hairC: '#1a1210', iris: '#2a1a10', torso: 'kkM1', sleeve: '#3aa8a0', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a4a6a', pantsC: '#2a4a6a', shoe: '#8a5a3a', slipper: true, towel: '#f2ece0' },
  kkM2: { h: 1.55, headR: 0.15, eyeK: 1.04, skin: '#d29a70', hair: 'pony', hairC: '#2a1a14', iris: '#2a1a10', torso: 'kkM2', sleeve: '#f2a0a0', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a3a2a', pantsC: '#5a3a2a', shoe: '#8a5a3a', slipper: true, earring: true },
});
Object.assign(DEFS, { kkPaoC: { ...DEFS.kkPaoY, torso: 'kkBataS', sleeve: '#f8f8f4' }, kkPaoEh: { ...DEFS.kkPaoE, hair: 'hardhat' }, kkPaoYd: { ...DEFS.kkPaoY, torso: 'kkPaoYd' } });
Object.assign(TEX, { kkPaoYd: () => plainTex('#7ab4dc', (g, w, h) => { collar(g, w, '#5a94bc', 40); btns(g, w * 0.5, [52, 82, 112], '#f4f8fc', 4); g.fillStyle = '#6aa4cc'; g.fillRect(w * 0.6, 70, 60, 54); }) });
Object.assign(TEX, { kkNurseT: () => plainTex('#f8f8f6', (g, w, h) => { collar(g, w, '#e8e8e4', 30); g.fillStyle = '#3a7ab8'; g.fillRect(w * 0.5 - 3, 30, 6, h - 30); g.fillStyle = '#3a7ab8'; g.fillRect(w * 0.62, 66, 54, 18); g.fillStyle = '#c8302a'; g.fillRect(w * 0.3, 70, 16, 4); g.fillRect(w * 0.3 + 6, 64, 4, 16); }) });
// ===== "Hiniram Ko Lang": Lito (navy/blue, wrench patch), Ben (orange/rust, star patch), Cora (kakanin seller, green + apron), the agent, the doctor, Aling Bining =====
const hrGrease = (g, w, h, n = 14) => { g.fillStyle = 'rgba(30,26,22,0.28)'; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse((i * 97) % w, 30 + (i * 61) % (h - 40), 8 + (i % 4) * 4, 4 + (i % 3) * 3, i, 0, 7); g.fill(); } };
const hrWrench = (g, x, y, c = '#f2c230') => { g.save(); g.translate(x, y); g.rotate(-0.7); g.fillStyle = c; g.fillRect(-4, -18, 8, 36); g.beginPath(); g.arc(0, -20, 10, 0, 7); g.fill(); g.fillStyle = '#1a1a1e'; g.fillRect(-3, -32, 6, 12); g.restore(); };
const hrStar = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); };
Object.assign(TEX, {
  hrLitoK: () => plainTex('#3a7ac8', (g, w, h) => { g.fillStyle = '#2a6ab8'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); kkStripe(g, w, [96, 112], '#fbfbf8', 8); hrWrench(g, w * 0.66, 70, '#f2c230'); }),
  hrBenK: () => plainTex('#e8742a', (g, w, h) => { g.fillStyle = '#d8641e'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); hrStar(g, w * 0.66, 72, 20, '#fbe8a8'); kkStripe(g, w, [140], '#b8501a', 10); }),
  hrLito: () => plainTex('#2f4e7a', (g, w, h) => { collar(g, w, '#223c62', 40); btns(g, w * 0.5, [52, 84, 116, 148], '#d8dde6', 4); g.fillStyle = '#e8d8b0'; g.fillRect(w * 0.6, 64, 70, 34); g.fillStyle = '#2f4e7a'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('LITO', w * 0.6 + 35, 88); hrWrench(g, w * 0.36, 86, '#c8ccd4'); hrGrease(g, w, h, 10); }),
  hrLitoN: () => plainTex('#5a6270', (g, w, h) => { g.fillStyle = '#4a5260'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(30,40,60,0.35)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse((i * 71) % w, 20 + (i * 43) % (h - 20), 14, 22, 0, 0, 7); g.fill(); } hrWrench(g, w * 0.66, 80, '#f2c230'); }),
  hrLitoB: () => plainTex('#1f6a5a', (g, w, h) => { collar(g, w, '#14524a', 40); btns(g, w * 0.5, [52, 84], '#e8f2ee', 4); g.fillStyle = '#f2c230'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('TALYER', w * 0.68, 92); hrWrench(g, w * 0.68, 128, '#f2c230'); kkStripe(g, w, [h - 22], '#14524a', 10); }),
  hrBen: () => plainTex('#d8642a', (g, w, h) => { g.fillStyle = '#c4541e'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); hrStar(g, w * 0.66, 82, 24, '#fbe8a8'); kkStripe(g, w, [140, 156], '#8a3412', 6); hrGrease(g, w, h, 12); }),
  hrBenT: () => plainTex('#7a4a2a', (g, w, h) => { g.fillStyle = '#6a3e22'; g.fillRect(w * 0.48, 0, w * 0.04, h); collar(g, w, '#e8742a', 30); g.fillStyle = '#5a3418'; g.fillRect(w * 0.3, 90, 50, 8); g.fillRect(w * 0.6, 90, 50, 8); hrStar(g, w * 0.36, 60, 14, '#f2c230'); }),
  hrBenH: () => plainTex('#8a8a82', (g, w, h) => { g.fillStyle = '#7a7a72'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); hrStar(g, w * 0.66, 82, 20, '#e8742a'); for (let y = 30; y < h; y += 34) kkStripe(g, w, [y], 'rgba(255,255,255,0.18)', 4); }),
  hrBenE: () => plainTex('#e8742a', (g, w, h) => { collar(g, w, '#c4541e', 38); btns(g, w * 0.5, [52, 84], '#fbf2e0', 4); g.fillStyle = '#fbf2e0'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('GURO', w * 0.68, 96); hrStar(g, w * 0.68, 128, 16, '#fbf2e0'); }),
  hrCora: () => plainTex('#4a8a5a', (g, w, h) => { for (let i = 0; i < 26; i++) flower(g, (i * 83) % w, 18 + (i * 47) % (h - 26), 9, i % 2 ? '#fbf2d8' : '#f2c230'); g.fillStyle = '#3a7a4a'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); }),
  hrCoraO: () => plainTex('#6a5a8a', (g, w, h) => { for (let i = 0; i < 26; i++) flower(g, (i * 83) % w, 18 + (i * 47) % (h - 26), 8, '#e8e0f2'); g.fillStyle = '#5a4a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); }),
  hrApron: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f6eed8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8402a'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) if (((x + y) / 32) % 2 === 0) g.fillRect(x, y, 16, 16); g.fillStyle = '#f6eed8'; g.fillRect(w * 0.25, h * 0.4, w * 0.5, h * 0.3); g.fillStyle = '#c8402a'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('SUMAN', w * 0.5, h * 0.6); }),
  hrAgent: () => plainTex('#2a3a5a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 70); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#1e2c48'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.47, 90); g.lineTo(w * 0.36, 60); g.fill(); g.beginPath(); g.moveTo(w * 0.6, 0); g.lineTo(w * 0.53, 90); g.lineTo(w * 0.64, 60); g.fill(); btns(g, w * 0.5, [104, 134], '#c8a040', 5); g.fillStyle = '#f2c230'; g.fillRect(w * 0.66, 70, 40, 24); }),
  hrDoc: () => plainTex('#f8f8f6', (g, w, h) => { g.fillStyle = '#e2e4e6'; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillStyle = '#e88aa8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 44); g.lineTo(w * 0.58, 0); g.fill(); g.strokeStyle = '#3a4a5a'; g.lineWidth = 4; g.beginPath(); g.arc(w * 0.5, 40, 30, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = '#7ab0d8'; g.fillRect(w * 0.64, 70, 44, 6); btns(g, w * 0.5, [80, 120], '#c8ccd4', 4); }),
  hrBining: () => plainTex('#c8486a', (g, w, h) => { g.fillStyle = '#fbe8ee'; for (let y = 12; y < h; y += 24) for (let x = ((y / 24) % 2) * 12; x < w; x += 24) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } g.fillStyle = '#b03858'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 26, 0, 0, Math.PI); g.fill(); }),
  hrStud: () => plainTex('#3aa86a', (g, w, h) => { g.fillStyle = '#2a985a'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('SABAY', w * 0.66, 92); g.fillText('TAYO', w * 0.66, 122); }),
});
const HRL = { h: 1.7, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 0.96, browK: 1.15, skin: '#a8704a', hair: 'neat', hairC: '#141010', iris: '#2a1a10', thin: 0.92 };
const HRB = { h: 1.66, headR: 0.155, headS: [1.0, 1.0, 1], eyeK: 1.06, browK: 1.0, skin: '#c48a60', hair: 'messy', hairC: '#1e1410', iris: '#3a2416', thin: 0.9 };
const HRC = { h: 1.5, headR: 0.152, headS: [0.98, 1.03, 1], eyeK: 0.98, browK: 1.0, skin: '#b87a50', hair: 'bun', hairC: '#3a302c', iris: '#2a1a10', earring: true, earringC: '#f2c84a', thin: 0.9, belly: 1.04 };
Object.assign(DEFS, {
  hrLitoK: { h: 1.16, headR: 0.15, eyeK: 1.12, skin: '#a8704a', hair: 'neat', hairC: '#141010', iris: '#2a1a10', torso: 'hrLitoK', sleeve: '#3a7ac8', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3a40', shoe: '#2a6ab0', slipper: true, thin: 0.95 },
  hrBenK: { h: 1.14, headR: 0.155, eyeK: 1.18, skin: '#c48a60', hair: 'messy', hairC: '#1e1410', iris: '#3a2416', torso: 'hrBenK', sleeve: '#e8742a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#6a4a2a', shoe: '#c8302a', slipper: true, thin: 0.95 },
  hrLito: { ...HRL, torso: 'hrLito', sleeve: '#2f4e7a', sleeveLen: 0.32, pants: 'jeans', pantsC: '#2a3040', shoe: '#3a2a1e', watch: true },
  hrLitoN: { ...HRL, torso: 'hrLitoN', sleeve: '#5a6270', sleeveLen: 0.3, pants: 'jeans', pantsC: '#22283a', shoe: '#2a2a30', watch: true },
  hrLitoH: { ...HRL, torso: 'patient', sleeve: '#f2f2ee', sleeveLen: 0.4, pants: 'slacks', pantsC: '#e8e8e2', shoe: '#e8e8e2', slipper: true },
  hrLitoB: { ...HRL, torso: 'hrLitoB', sleeve: '#1f6a5a', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a30', shoe: '#3a2a1e', watch: true },
  hrBen: { ...HRB, torso: 'hrBen', sleeve: '#d8642a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a3a44', shoe: '#e8e2d2', watch: true },
  hrBenT: { ...HRB, torso: 'hrBenT', sleeve: '#7a4a2a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a3040', shoe: '#1a1414', watch: true },
  hrBenH: { ...HRB, thin: 0.8, skin: '#b88058', torso: 'hrBenH', sleeve: '#8a8a82', sleeveLen: 0.3, pants: 'slacks', pantsC: '#4a4a50', shoe: '#6a5a4a', slipper: true, watch: true },
  hrBenE: { ...HRB, thin: 0.84, torso: 'hrBenE', sleeve: '#e8742a', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a30', shoe: '#3a2a1e', watch: true },
  hrCora: { ...HRC, torso: 'hrCora', sleeve: '#4a8a5a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#5a3a2a', pantsC: '#5a3a2a', shoe: '#8a5a3a', slipper: true, apron: 'hrApron', apronTie: false },
  hrCoraH: { ...HRC, torso: 'hrCora', sleeve: '#4a8a5a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#5a3a2a', pantsC: '#5a3a2a', shoe: '#8a5a3a', slipper: true },
  hrCoraO: { ...HRC, hairC: '#8a827c', eyeK: 0.94, torso: 'hrCoraO', sleeve: '#6a5a8a', sleeveLen: 0.5, pants: 'skirt', skirtC: '#3a3036', pantsC: '#3a3036', shoe: '#6a4a3a', slipper: true, glasses: true, thin: 0.86 },
  hrCoraE: { ...HRC, hairC: '#8a827c', eyeK: 0.94, torso: 'hrCora', sleeve: '#4a8a5a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#5a3a2a', pantsC: '#5a3a2a', shoe: '#8a5a3a', slipper: true, glasses: true, apron: 'hrApron', apronTie: false, thin: 0.86 },
  hrAgent: { h: 1.6, headR: 0.15, eyeK: 1.0, skin: '#d8a67c', hair: 'bob', hairC: '#1a1210', iris: '#2a1a10', torso: 'hrAgent', sleeve: '#2a3a5a', sleeveLen: 0.95, pants: 'slacks', pantsC: '#2a3a5a', shoe: '#1a1a1e', earring: true, glasses: true, thin: 0.88 },
  hrDoc: { h: 1.6, headR: 0.15, eyeK: 1.02, skin: '#d2986c', hair: 'pony', hairC: '#231a16', iris: '#3a2416', torso: 'hrDoc', sleeve: '#f8f8f6', sleeveLen: 0.95, pants: 'slacks', pantsC: '#3a4a5a', shoe: '#f2f2f2', thin: 0.88 },
  hrBining: { h: 1.5, headR: 0.155, eyeK: 0.94, browK: 1.1, skin: '#b87a50', hair: 'curls', hairC: '#4a3a34', iris: '#2a1a10', torso: 'hrBining', sleeve: '#c8486a', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a3a5a', pantsC: '#2a3a5a', shoe: '#c8486a', slipper: true, earring: true, belly: 1.06 },
  hrStud1: { h: 1.3, headR: 0.15, eyeK: 1.1, skin: '#b8805a', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'hrStud', sleeve: '#3aa86a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a3a5a', shoe: '#e8e2d2', thin: 0.95 },
  hrStud2: { h: 1.26, headR: 0.15, eyeK: 1.14, skin: '#d29a70', hair: 'pony', hairC: '#1a1210', iris: '#2a1a10', torso: 'hrStud', sleeve: '#3aa86a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3a40', shoe: '#c8486a', thin: 0.9 },
  hrStud3: { h: 1.34, headR: 0.152, eyeK: 1.06, skin: '#9a6440', hair: 'neat', hairC: '#141010', iris: '#2a1a10', torso: 'hrStud', sleeve: '#3aa86a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3040', shoe: '#2a6ab0', thin: 0.95 },
});

// ===== "Nasaan Ka Noon, Kuya?": Marco (blue, the "D" on the chest), Kuya Jerome (rust/olive work clothes), Nanay Ising (labandera), Tito Ramon (barong), Joy, the nurse, the emcee =====
const kyStripes = (g, w, h, c, step = 26, t = 6) => { g.fillStyle = c; for (let y = 10; y < h; y += step) g.fillRect(0, y, w, t); };
Object.assign(TEX, {
  kyMarcoK: () => plainTex('#f8f8f4', (g, w, h) => { collar(g, w, '#e8e8e2', 34); btns(g, w * 0.5, [50, 80, 110], '#c8ccd4', 4); g.fillStyle = '#2a5aa8'; g.fillRect(w * 0.6, 60, 44, 8); logoD(g, w * 0.64, 96, 16, '#ffffff', '#2a5aa8'); }),
  kyJeromeK: () => plainTex('#b8402a', (g, w, h) => { g.fillStyle = '#a8301e'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); kyStripes(g, w, h, 'rgba(255,240,220,0.22)', 40, 5); g.fillStyle = '#f2d27a'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('J', w * 0.66, 100); }),
  kyMarcoT: () => plainTex('#3a8ad0', (g, w, h) => { g.fillStyle = '#2a7ac0'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); kyStripes(g, w, h, '#fbfbf8', 60, 8); logoD(g, w * 0.64, 92, 18, '#ffffff', '#1d2a55'); }),
  kyJeromeY: () => plainTex('#4a6a9a', (g, w, h) => { g.fillStyle = '#3a5a8a'; g.fillRect(w * 0.47, 0, w * 0.06, h); collar(g, w, '#e8e2d2', 30); g.fillStyle = '#c8b088'; g.fillRect(w * 0.47, 0, w * 0.06, 50); btns(g, w * 0.44, [70, 110, 150], '#c8a060', 5); btns(g, w * 0.56, [70, 110, 150], '#c8a060', 5); g.fillStyle = '#3a5a8a'; g.fillRect(w * 0.3, 80, 50, 34); g.fillRect(w * 0.6, 80, 50, 34); }),
  kyMarco: () => plainTex('#2f6ab8', (g, w, h) => { collar(g, w, '#21569a', 40); btns(g, w * 0.5, [52, 82], '#e8eef8', 4); logoD(g, w * 0.66, 92, 22, '#ffffff', '#1d2a55'); kyStripes(g, w, h, '#21569a', 200, 10); g.fillStyle = '#21569a'; g.fillRect(0, h - 22, w, 8); }),
  kyMarcoW: () => plainTex('#26262c', (g, w, h) => { collar(g, w, '#1a1a1e', 40); btns(g, w * 0.5, [52, 82, 112], '#8a8a92', 4); logoD(g, w * 0.66, 92, 20, '#ffffff', '#1a1a1e'); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.3, 60, 18, 26); }),
  kyMarcoG: () => plainTex('#17171d', (g, w, h) => { g.fillStyle = '#2a5ab0'; g.fillRect(w * 0.38, 0, w * 0.07, h); g.fillRect(w * 0.55, 0, w * 0.07, h); g.fillStyle = '#f2c230'; g.fillRect(w * 0.38, 0, w * 0.24, 10); logoD(g, w * 0.7, 80, 16, '#17171d', '#f2c230'); }),
  kyMarcoE: () => plainTex('#2f6ab8', (g, w, h) => { collar(g, w, '#21569a', 40); g.fillStyle = '#f2c230'; g.fillRect(w * 0.25, 0, 22, h); g.fillRect(w * 0.7, 0, 22, h); g.fillStyle = '#e8eef4'; g.fillRect(w * 0.25, 120, 22, 8); g.fillRect(w * 0.7, 120, 22, 8); logoD(g, w * 0.6, 84, 18, '#ffffff', '#1d2a55'); }),
  kyJerome: () => plainTex('#5a5a3a', (g, w, h) => { g.fillStyle = '#4a4a2e'; g.fillRect(w * 0.48, 0, w * 0.04, h); collar(g, w, '#3a3a24', 36); g.fillStyle = '#4a4a2e'; g.fillRect(w * 0.3, 70, 52, 40); g.fillRect(w * 0.6, 70, 52, 40); btns(g, w * 0.44, [60, 100, 140], '#c8b080', 4); g.fillStyle = 'rgba(20,24,40,0.3)'; for (let i = 0; i < 24; i++) { g.beginPath(); g.ellipse((i * 71) % w, 20 + (i * 43) % (h - 20), 12, 20, 0, 0, 7); g.fill(); } }),
  kyJeromeS: () => plainTex('#e8742a', (g, w, h) => { g.fillStyle = '#d8641e'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2f27a'; g.fillRect(0, 100, w, 12); g.fillRect(0, 150, w, 12); g.fillStyle = 'rgba(120,100,80,0.35)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse((i * 97) % w, 30 + (i * 61) % (h - 40), 10, 6, i, 0, 7); g.fill(); } }),
  kyJeromeE: () => plainTex('#3a6a5a', (g, w, h) => { collar(g, w, '#2a5a4a', 40); btns(g, w * 0.5, [52, 84, 116, 148], '#e8f2ee', 4); g.fillStyle = '#2a5a4a'; g.fillRect(w * 0.6, 66, 54, 40); g.fillStyle = '#f2d27a'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('J', w * 0.66, 100); }),
  kyNanay: () => plainTex('#7a5aa0', (g, w, h) => { for (let i = 0; i < 28; i++) flower(g, (i * 83) % w, 18 + (i * 47) % (h - 26), 8, i % 2 ? '#f2e8fb' : '#f2c8d8'); g.fillStyle = '#6a4a90'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); }),
  kyNanayO: () => plainTex('#3a6a8a', (g, w, h) => { for (let i = 0; i < 28; i++) flower(g, (i * 83) % w, 18 + (i * 47) % (h - 26), 7, '#e0eef6'); g.fillStyle = '#2a5a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); }),
  kyJoy: () => plainTex('#f2a0b8', (g, w, h) => { g.fillStyle = '#e888a4'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); for (let y = 16; y < h; y += 30) for (let x = ((y / 30) % 2) * 15; x < w; x += 30) { g.fillStyle = '#fbf2f6'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }),
  kyEmcee: () => plainTex('#8a1e3a', (g, w, h) => { collar(g, w, '#fbf2e0', 34); btns(g, w * 0.5, [60, 96, 132], '#f2c230', 5); g.fillStyle = '#f2c230'; g.fillRect(w * 0.62, 64, 40, 8); }),
});
const KYM = { h: 1.7, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 1.0, browK: 1.05, skin: '#b8805a', hair: 'messy', hairC: '#16120f', iris: '#2a1a10', thin: 0.92 };
const KYJ = { h: 1.74, headR: 0.155, headS: [0.96, 1.06, 1], eyeK: 0.9, browK: 1.2, skin: '#9a6440', hair: 'neat', hairC: '#141010', iris: '#2a1a10', thin: 0.9 };
const KYN = { h: 1.5, headR: 0.152, headS: [0.98, 1.03, 1], eyeK: 0.92, browK: 1.0, skin: '#b07a52', hair: 'bun', hairC: '#7a7270', iris: '#2a1a10', earring: true, earringC: '#f2c84a', thin: 0.88, belly: 1.03 };
const KYR = { h: 1.68, headR: 0.158, headS: [1.0, 1.02, 1], eyeK: 0.86, browK: 1.25, skin: '#c48a60', hair: 'neat', hairC: '#2a2428', iris: '#2a1a10', moustache: '#1e1a1a', belly: 1.14 };
Object.assign(DEFS, {
  kyMarcoK: { h: 1.1, headR: 0.15, eyeK: 1.16, skin: '#b8805a', hair: 'messy', hairC: '#16120f', iris: '#2a1a10', torso: 'kyMarcoK', sleeve: '#f8f8f4', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a4a8a', shoe: '#c33a2c', slipper: true, thin: 0.95 },
  kyMarcoKb: { h: 1.1, headR: 0.15, eyeK: 1.16, skin: '#b8805a', hair: 'messy', hairC: '#16120f', iris: '#2a1a10', torso: 'kyMarcoK', sleeve: '#f8f8f4', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a4a8a', shoe: '#2a5ab0', footK: 1.3, slipper: true, thin: 0.95 },
  kyJeromeK: { h: 1.45, headR: 0.152, eyeK: 1.04, skin: '#9a6440', hair: 'neat', hairC: '#141010', iris: '#2a1a10', torso: 'kyJeromeK', sleeve: '#b8402a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3a40', shoe: '#9a6440', thin: 0.92 },
  kyJeromeKs: { h: 1.45, headR: 0.152, eyeK: 1.04, skin: '#9a6440', hair: 'neat', hairC: '#141010', iris: '#2a1a10', torso: 'kyJeromeK', sleeve: '#b8402a', sleeveLen: 0.3, pants: 'shorts', pantsC: '#3a3a40', shoe: '#2a6ab0', slipper: true, thin: 0.92 },
  kyMarcoT: { h: 1.42, headR: 0.15, eyeK: 1.08, skin: '#b8805a', hair: 'messy', hairC: '#16120f', iris: '#2a1a10', torso: 'kyMarcoT', sleeve: '#3a8ad0', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a3040', shoe: '#2a6ab0', slipper: true, thin: 0.93 },
  kyJeromeY: { ...KYJ, torso: 'kyJeromeY', sleeve: '#4a6a9a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a3040', shoe: '#3a2a1e', cap: false },
  kyMarco: { ...KYM, torso: 'kyMarco', sleeve: '#2f6ab8', sleeveLen: 0.32, pants: 'jeans', pantsC: '#2a3040', shoe: '#e8e2d2', watch: true },
  kyMarcoW: { ...KYM, torso: 'kyMarcoW', sleeve: '#26262c', sleeveLen: 0.32, pants: 'slacks', pantsC: '#1e1e24', shoe: '#1a1a1e', watch: true },
  kyMarcoG: { ...KYM, torso: 'kyMarcoG', sleeve: '#17171d', sleeveLen: 1, pants: 'slacks', pantsC: '#17171d', shoe: '#1a1a1e', grad: true, gradC: '#17171d', tassel: '#f2c230' },
  kyMarcoE: { ...KYM, hair: 'hardhat', torso: 'kyMarcoE', sleeve: '#2f6ab8', sleeveLen: 0.32, pants: 'jeans', pantsC: '#2a3040', shoe: '#6a4a2a', watch: true },
  kyMarcoC: { ...KYM, torso: 'kyMarco', sleeve: '#2f6ab8', sleeveLen: 0.32, pants: 'jeans', pantsC: '#2a3040', shoe: '#e8e2d2', watch: true },
  kyJerome: { ...KYJ, torso: 'kyJerome', sleeve: '#5a5a3a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a2e38', shoe: '#2a2420' },
  kyJeromeC: { ...KYJ, torso: 'kyJerome', sleeve: '#5a5a3a', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a2e38', shoe: '#2a2420', stubL: true },
  kyJeromeS: { ...KYJ, hair: 'hardhat', torso: 'kyJeromeS', sleeve: '#e8742a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a3a44', shoe: '#6a4a2a' },
  kyJeromeH: { ...KYJ, torso: 'patient', sleeve: '#f2f2ee', sleeveLen: 0.4, pants: 'slacks', pantsC: '#e8e8e2', shoe: '#e8e8e2', slipper: true },
  kyJeromeE: { ...KYJ, torso: 'kyJeromeE', sleeve: '#3a6a5a', sleeveLen: 0.32, pants: 'slacks', pantsC: '#2a2a30', shoe: '#3a2a1e', watch: true },
  kyNanay: { ...KYN, hairC: '#3a302c', torso: 'kyNanay', sleeve: '#7a5aa0', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a3a5a', pantsC: '#4a3a5a', shoe: '#8a5a3a', slipper: true },
  kyNanayO: { ...KYN, torso: 'kyNanayO', sleeve: '#3a6a8a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#2a3a4a', pantsC: '#2a3a4a', shoe: '#6a4a3a', slipper: true, glasses: true },
  kyNanayH: { ...KYN, thin: 0.8, torso: 'patient', sleeve: '#f2f2ee', sleeveLen: 0.5, pants: 'slacks', pantsC: '#e8e8e2', shoe: '#e8e8e2', slipper: true, glasses: true },
  kyRamon: { ...KYR, torso: 'barong', sleeve: '#f4efe2', sleeveLen: 0.95, pants: 'slacks', pantsC: '#1e1e24', shoe: '#1a1414', watch: true, glasses: true },
  kyJoy: { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.06, skin: '#d29a70', hair: 'pony', hairC: '#2a1612', iris: '#3a2416', torso: 'kyJoy', sleeve: '#f2a0b8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8', earring: true, earringC: '#f2d27a', thin: 0.88 },
  kyJoyT: { h: 1.5, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.1, skin: '#d29a70', hair: 'pony', hairC: '#2a1612', iris: '#3a2416', torso: 'kyJoy', sleeve: '#f2a0b8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a3a6a', pantsC: '#2a3a6a', shoe: '#fbfbf8', thin: 0.88 },
  kyNurse: { h: 1.58, headR: 0.15, eyeK: 1.02, skin: '#c8926a', hair: 'bun', hairC: '#1a1210', iris: '#2a1a10', torso: 'kkNurseT', sleeve: '#f8f8f6', sleeveLen: 0.3, pants: 'slacks', pantsC: '#f8f8f6', shoe: '#f2f2f2', thin: 0.88 },
  kyEmcee: { h: 1.6, headR: 0.15, eyeK: 1.0, skin: '#d8a67c', hair: 'bob', hairC: '#1a1210', iris: '#2a1a10', torso: 'kyEmcee', sleeve: '#8a1e3a', sleeveLen: 0.95, pants: 'skirt', skirtC: '#1e1e24', pantsC: '#1e1e24', shoe: '#1a1a1e', earring: true, thin: 0.88 },
});

// ===== "Luto ni Nanay": Celia (the "D" on her apron), young Celia, Aling Pacing (the cook), Señora Amanda (gown, pearls; later poor),
//   Mang Islaw (old cook), Mika (8), the clerk, the TV host, the judge, the kitchen staff and the guests =====
const luApron = (base, trim, logo = true) => () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = trim; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 16, w, 16);
  g.fillRect(w * 0.3, h * 0.62, w * 0.4, 6); g.strokeStyle = trim; g.lineWidth = 4; g.strokeRect(w * 0.3, h * 0.62, w * 0.4, h * 0.22); if (logo) logoD(g, w * 0.5, h * 0.36, 30, '#ffffff', trim); });
Object.assign(TEX, {
  luApronC: luApron('#f4efe2', '#c8402a'),
  luApronP: luApron('#f2e2b8', '#7a3a1e', false),
  luApronN: luApron('#f2e2b8', '#7a3a1e'),
  luApronI: luApron('#e8e8e2', '#4a4a52', false),
  luApronE: luApron('#fbfbf8', '#2a8a4a'),
  luCelia: () => plainTex('#8a9ab0', (g, w, h) => { collar(g, w, '#6a7a90', 30); btns(g, w * 0.5, [50, 80, 110], '#e8eef4', 4); g.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 0; x < w; x += 34) g.fillRect(x, 0, 8, h); }),
  luCeliaP: () => plainTex('#c8786a', (g, w, h) => { g.fillStyle = '#b8685a'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 22; i++) flower(g, (i * 83) % w, 20 + (i * 47) % (h - 30), 7, '#f6e8d8'); logoD(g, w * 0.66, 92, 16, '#ffffff', '#8a3a2a'); }),
  luCeliaE: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#e8e8e2', 36); btns(g, w * 0.44, [56, 92, 128], '#2a8a4a', 5); btns(g, w * 0.56, [56, 92, 128], '#2a8a4a', 5); g.fillStyle = '#2a8a4a'; g.fillRect(0, 18, w, 6); }),
  luKid: () => plainTex('#f2c84a', (g, w, h) => { g.fillStyle = '#e0b030'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); for (let y = 16; y < h; y += 30) for (let x = ((y / 30) % 2) * 15; x < w; x += 30) { g.fillStyle = '#fbf6e2'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }),
  luKidB: () => plainTex('#2a2a30', (g, w, h) => { g.fillStyle = '#1e1e24'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.3, 62, 16, 22); }),
  luPacing: () => plainTex('#3a8a8a', (g, w, h) => { g.fillStyle = '#2a7a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 26; i++) flower(g, (i * 83) % w, 18 + (i * 47) % (h - 26), 7, '#e8f6f2'); }),
  luAmanda: () => plainTex('#7a1e4a', (g, w, h) => { g.fillStyle = '#5a1236'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 30, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#e8c050'; g.lineWidth = 4; for (let y = 40; y < h; y += 46) { g.beginPath(); for (let x = 0; x <= w; x += 12) g.lineTo(x, y + 6 * Math.sin(x * 0.08)); g.stroke(); } g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.62, 70, 10, 0, 7); g.fill(); }),
  luAmandaG: () => plainTex('#c8a030', (g, w, h) => { g.fillStyle = '#e8c860'; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc((i * 61) % w, (i * 37) % h, 2.4, 0, 7); g.fill(); } g.fillStyle = '#a8801e'; g.beginPath(); g.ellipse(w * 0.5, 0, 60, 34, 0, 0, Math.PI); g.fill(); }),
  luAmandaO: () => plainTex('#8a8478', (g, w, h) => { g.fillStyle = '#7a7468'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(60,50,40,0.25)'; for (let i = 0; i < 14; i++) g.fillRect((i * 97) % w, (i * 53) % h, 22, 14); }),
  luIslaw: () => plainTex('#e8e4d8', (g, w, h) => { collar(g, w, '#d8d4c8', 30); btns(g, w * 0.5, [50, 80], '#8a8a92', 4); }),
  luIslawH: () => plainTex('#6a5a3a', (g, w, h) => { collar(g, w, '#5a4a2e', 34); btns(g, w * 0.5, [50, 80, 110], '#d8c8a0', 4); g.fillStyle = 'rgba(255,240,210,0.15)'; for (let y = 0; y < h; y += 26) g.fillRect(0, y, w, 6); }),
  luMika: () => plainTex('#f28aa8', (g, w, h) => { g.fillStyle = '#e8789a'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 18; i++) heartT(g, (i * 83) % w, 24 + (i * 47) % (h - 30), 7, '#fbf2f6'); }),
  luHost: () => plainTex('#1e2a5a', (g, w, h) => { collar(g, w, '#fbfbf8', 44); g.fillStyle = '#c8302a'; g.fillRect(w * 0.48, 30, w * 0.04, 70); btns(g, w * 0.5, [120, 150], '#e8c050', 5); }),
  luClerk: () => plainTex('#e8eef4', (g, w, h) => { collar(g, w, '#c8d4e0', 32); g.fillStyle = '#2a5aa8'; g.fillRect(w * 0.6, 62, 44, 30); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.62, 66, 40, 10); }),
  luJudge: () => plainTex('#141418', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.58, 0); g.fill(); }),
  luGuest1: () => plainTex('#2a6ab0', (g, w, h) => { collar(g, w, '#1e5a9a', 34); btns(g, w * 0.5, [52, 84], '#e8eef8', 4); }),
  luGuest2: () => plainTex('#e8b8c8', (g, w, h) => { for (let i = 0; i < 24; i++) flower(g, (i * 83) % w, 18 + (i * 47) % (h - 26), 7, '#fbfbf8'); }),
});
function heartT(g, x, y, r, c) { g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r); g.fill(); g.restore(); }
const LUC = { h: 1.58, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.04, browK: 1.0, skin: '#c48a60', hair: 'pony', hairC: '#1e1410', iris: '#2a1a10', earring: true, earringC: '#e8e2d2', thin: 0.88 };
const LUA = { h: 1.6, headR: 0.155, headS: [1.0, 1.03, 1], eyeK: 0.84, browK: 1.4, skin: '#e0b48c', hair: 'curls', hairC: '#3a1e1a', iris: '#2a1a10', earring: true, earringC: '#f2c84a', thin: 0.9, belly: 1.05 };
const LUI = { h: 1.6, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.82, browK: 1.3, skin: '#a8724a', hair: 'neat', hairC: '#d8d4cc', iris: '#2a1a10', moustache: '#d8d4cc', thin: 0.9, glasses: true };
Object.assign(DEFS, {
  luCelia: { ...LUC, torso: 'luCelia', sleeve: '#8a9ab0', sleeveLen: 0.3, pants: 'slacks', pantsC: '#3a3a44', shoe: '#2a2a30', slipper: true, apron: 'luApronC', apronTie: '#c8402a' },
  luCeliaP: { ...LUC, torso: 'luCeliaP', sleeve: '#c8786a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#4a4a5a', pantsC: '#4a4a5a', shoe: '#6a4a3a', slipper: true },
  luCeliaF: { ...LUC, torso: 'luCeliaP', sleeve: '#c8786a', sleeveLen: 0.3, pants: 'slacks', pantsC: '#2a2a32', shoe: '#2a2a30', apron: 'luApronN', apronTie: '#7a3a1e' },
  luCeliaE: { ...LUC, torso: 'luCeliaE', sleeve: '#fbfbf8', sleeveLen: 0.5, pants: 'slacks', pantsC: '#2a2a32', shoe: '#2a2a30', apron: 'luApronE', apronTie: '#2a8a4a' },
  luCeliaK: { h: 1.2, headR: 0.15, eyeK: 1.14, skin: '#c48a60', hair: 'pony', hairC: '#1e1410', iris: '#2a1a10', torso: 'luKid', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#e0b030', pantsC: '#e0b030', shoe: '#c8402a', slipper: true, thin: 0.95 },
  luCeliaKB: { h: 1.25, headR: 0.15, eyeK: 1.12, skin: '#c48a60', hair: 'pony', hairC: '#1e1410', iris: '#2a1a10', torso: 'luKidB', sleeve: '#2a2a30', sleeveLen: 0.4, pants: 'skirt', skirtC: '#1e1e24', pantsC: '#1e1e24', shoe: '#1a1a1e', thin: 0.95 },
  luCeliaKW: { h: 1.28, headR: 0.15, eyeK: 1.12, skin: '#c48a60', hair: 'pony', hairC: '#1e1410', iris: '#2a1a10', torso: 'luKidB', sleeve: '#2a2a30', sleeveLen: 0.4, pants: 'skirt', skirtC: '#1e1e24', pantsC: '#1e1e24', shoe: '#1a1a1e', thin: 0.95, apron: 'luApronI', apronTie: false },
  luPacing: { h: 1.52, headR: 0.152, headS: [0.98, 1.03, 1], eyeK: 0.92, browK: 1.0, skin: '#b8805a', hair: 'bun', hairC: '#2a201c', iris: '#2a1a10', earring: true, thin: 0.9, belly: 1.04, torso: 'luPacing', sleeve: '#3a8a8a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#4a3a3a', pantsC: '#4a3a3a', shoe: '#8a5a3a', slipper: true, apron: 'luApronP', apronTie: '#7a3a1e' },
  luAmanda: { ...LUA, torso: 'luAmanda', sleeve: '#7a1e4a', sleeveLen: 0.6, pants: 'skirt', skirtC: '#5a1236', pantsC: '#5a1236', shoe: '#e8c050', pearls: true, watch: true },
  luAmandaY: { ...LUA, hairC: '#2a1410', torso: 'luAmanda', sleeve: '#7a1e4a', sleeveLen: 0.6, pants: 'skirt', skirtC: '#5a1236', pantsC: '#5a1236', shoe: '#e8c050', pearls: true, watch: true },
  luAmandaG: { ...LUA, torso: 'luAmandaG', sleeve: '#c8a030', sleeveLen: 0.35, pants: 'skirt', skirtC: '#a8801e', pantsC: '#a8801e', shoe: '#e8c050', pearls: true, watch: true, gown: true, headband: '#e8c050' },
  luAmandaO: { ...LUA, hairC: '#8a8480', torso: 'luAmandaO', sleeve: '#8a8478', sleeveLen: 0.45, pants: 'skirt', skirtC: '#5a5448', pantsC: '#5a5448', shoe: '#5a4a3a', slipper: true, earring: false, thin: 0.84, belly: 1.0 },
  luIslaw: { ...LUI, torso: 'luIslaw', sleeve: '#e8e4d8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#4a4a52', shoe: '#2a2420', apron: 'luApronI', apronTie: '#4a4a52' },
  luIslawH: { ...LUI, torso: 'luIslawH', sleeve: '#6a5a3a', sleeveLen: 0.95, pants: 'slacks', pantsC: '#3a3a40', shoe: '#2a2420' },
  luMika: { h: 1.18, headR: 0.15, eyeK: 1.16, skin: '#c48a60', hair: 'pony', hairC: '#1e1410', iris: '#2a1a10', torso: 'luMika', sleeve: '#f28aa8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#e8789a', pantsC: '#e8789a', shoe: '#fbfbf8', slipper: true, thin: 0.95 },
  luHost: { h: 1.72, headR: 0.152, eyeK: 0.98, skin: '#c8926a', hair: 'neat', hairC: '#141010', iris: '#2a1a10', torso: 'luHost', sleeve: '#1e2a5a', sleeveLen: 0.95, pants: 'slacks', pantsC: '#1e2a5a', shoe: '#1a1a1e', watch: true, thin: 0.9 },
  luClerk: { h: 1.66, headR: 0.152, eyeK: 1.0, skin: '#b8805a', hair: 'neat', hairC: '#141010', iris: '#2a1a10', torso: 'luClerk', sleeve: '#e8eef4', sleeveLen: 0.3, pants: 'slacks', pantsC: '#2a2a30', shoe: '#1a1a1e', glasses: true, thin: 0.92 },
  luJudge: { h: 1.68, headR: 0.156, eyeK: 0.86, browK: 1.3, skin: '#b8805a', hair: 'neat', hairC: '#8a8480', iris: '#2a1a10', torso: 'luJudge', sleeve: '#141418', sleeveLen: 1, pants: 'slacks', pantsC: '#141418', shoe: '#1a1a1e', glasses: true, belly: 1.08 },
  luCook1: { h: 1.62, headR: 0.152, eyeK: 1.0, skin: '#a8724a', hair: 'cap', hairC: '#141010', iris: '#2a1a10', torso: 'luIslaw', sleeve: '#e8e4d8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#3a3a40', shoe: '#2a2420', apron: 'luApronI', apronTie: '#4a4a52', thin: 0.92 },
  luCook2: { h: 1.54, headR: 0.15, eyeK: 1.02, skin: '#c8926a', hair: 'bun', hairC: '#2a1a14', iris: '#2a1a10', torso: 'luIslaw', sleeve: '#e8e4d8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#3a3a40', shoe: '#2a2420', apron: 'luApronI', apronTie: '#4a4a52', thin: 0.88 },
  luGuest1: { h: 1.7, headR: 0.155, eyeK: 0.94, skin: '#d8a67c', hair: 'neat', hairC: '#1a1210', iris: '#2a1a10', torso: 'luGuest1', sleeve: '#2a6ab0', sleeveLen: 0.95, pants: 'slacks', pantsC: '#2a2a30', shoe: '#1a1a1e', watch: true, belly: 1.06 },
  luGuest2: { h: 1.58, headR: 0.15, eyeK: 1.02, skin: '#e0b48c', hair: 'long', hairC: '#3a2018', iris: '#3a2416', torso: 'luGuest2', sleeve: '#e8b8c8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#c87a9a', pantsC: '#c87a9a', shoe: '#fbfbf8', earring: true, thin: 0.88 },
  luApo: { h: 1.15, headR: 0.15, eyeK: 1.14, skin: '#e0b48c', hair: 'messy', hairC: '#2a1810', iris: '#2a1a10', torso: 'luGuest1', sleeve: '#2a6ab0', sleeveLen: 0.3, pants: 'shorts', pantsC: '#f2f2ee', shoe: '#c8302a', thin: 0.95, cap: false },
});

// ===== "Himig": Nestor (band shirt young / home polo / wet jacket / wedding barong / 40s sound-tech tee "N SOUNDS"),
//   Liza (panadera apron young / house dress / wedding gown / present: cream blouse + apron with the "D" logo), Aling Dory,
//   Himig (11, white blouse with an embroidered star), Ate Cora (loud leopard blouse), Marga (bank blazer / gown), Ma'am Gina, the doctor, extras =====
const hmStar = (g, x, y, r, c) => { g.save(); g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr_ = k % 2 ? r * 0.45 : r; g.lineTo(x + rr_ * Math.cos(a), y + rr_ * Math.sin(a)); } g.closePath(); g.fill(); g.restore(); };
const hmApron = (base, trim, logo = true) => () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = trim; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 16, w, 16);
  g.strokeStyle = trim; g.lineWidth = 4; g.strokeRect(w * 0.3, h * 0.62, w * 0.4, h * 0.22); if (logo) logoD(g, w * 0.5, h * 0.36, 30, '#ffffff', trim); });
Object.assign(TEX, {
  hmApronY: hmApron('#fbf2dc', '#c8643a', false),
  hmApronD: hmApron('#fbfbf8', '#c8643a', true),
  hmBand: () => plainTex('#1e1e26', (g, w, h) => { g.fillStyle = '#e8c050'; g.font = 'bold 44px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('♪', w * 0.5, 92); g.fillStyle = '#c8302a'; g.fillRect(0, h - 40, w, 10); g.fillStyle = '#2a2a34'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); }),
  hmPolo: () => plainTex('#3a6a8a', (g, w, h) => { collar(g, w, '#2a5a7a', 34); btns(g, w * 0.5, [50, 82], '#e8eef4', 4); g.fillStyle = 'rgba(255,255,255,0.16)'; for (let y = 0; y < h; y += 30) g.fillRect(0, y, w, 7); }),
  hmJacket: () => plainTex('#3a3a2e', (g, w, h) => { g.fillStyle = '#2a2a22'; g.fillRect(w * 0.49, 0, w * 0.02, h); g.fillStyle = '#5a5a4a'; g.fillRect(w * 0.3, 120, 60, 30); g.fillRect(w * 0.6, 120, 60, 30); g.fillStyle = 'rgba(160,200,255,0.18)'; for (let i = 0; i < 40; i++) g.fillRect((i * 83) % w, (i * 47) % h, 3, 12); }),
  hmTech: () => plainTex('#1a1c22', (g, w, h) => { g.fillStyle = '#2a2c34'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.62, 84, 22, 0, 7); g.fill(); g.fillStyle = '#1a1c22'; g.font = 'bold 26px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', w * 0.62, 86);
    g.fillStyle = '#e8c050'; g.font = 'bold 18px Arial'; g.fillText('SOUNDS', w * 0.62, 124); }),
  hmLizaH: () => plainTex('#e8a0a8', (g, w, h) => { g.fillStyle = '#d88a94'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 24; i++) flower(g, (i * 83) % w, 20 + (i * 47) % (h - 30), 7, '#fbf2f2'); }),
  hmLizaP: () => plainTex('#f2e6cc', (g, w, h) => { collar(g, w, '#e2d2b0', 36); btns(g, w * 0.5, [56, 92], '#c8643a', 5); }),
  hmLizaY: () => plainTex('#f2c84a', (g, w, h) => { g.fillStyle = '#e0b030'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); for (let y = 16; y < h; y += 30) for (let x = ((y / 30) % 2) * 15; x < w; x += 30) { g.fillStyle = '#fbf6e2'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }),
  hmDory: () => plainTex('#6a4a7a', (g, w, h) => { g.fillStyle = '#5a3a6a'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 22; i++) flower(g, (i * 83) % w, 18 + (i * 47) % (h - 26), 6, '#e8d8f0'); }),
  hmHimig: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#e8eaf2', 30); g.fillStyle = '#4a6ad0'; g.fillRect(0, 14, w, 5); hmStar(g, w * 0.64, 92, 20, '#f2c230'); hmStar(g, w * 0.64, 92, 11, '#fbe890'); }),
  hmHimigC: () => plainTex('#f2a0b8', (g, w, h) => { g.fillStyle = '#e888a4'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); hmStar(g, w * 0.5, 96, 26, '#fbfbf8'); }),
  hmCora: () => plainTex('#e8a030', (g, w, h) => { for (let i = 0; i < 90; i++) { g.fillStyle = '#5a3a1a'; g.beginPath(); g.ellipse((i * 61) % w, (i * 37) % h, 7, 5, i, 0, 7); g.fill(); g.fillStyle = '#e8a030'; g.beginPath(); g.arc((i * 61) % w, (i * 37) % h, 2.5, 0, 7); g.fill(); } g.fillStyle = '#c8186a'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); }),
  hmCoraN: () => plainTex('#5a2a4a', (g, w, h) => { g.fillStyle = '#4a1e3a'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 20; i++) flower(g, (i * 83) % w, 18 + (i * 47) % (h - 26), 6, '#c88ab0'); }),
  hmMarga: () => plainTex('#1e3a5a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 56); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#c8302a'; g.fillRect(w * 0.47, 10, w * 0.06, 14); btns(g, w * 0.5, [90, 124], '#e8c050', 5); g.fillStyle = '#e8c050'; g.fillRect(w * 0.64, 70, 40, 8); }),
  hmGina: () => plainTex('#2a7a6a', (g, w, h) => { collar(g, w, '#fbf2e0', 34); btns(g, w * 0.5, [60, 96, 132], '#f2c230', 5); }),
  hmDoc: () => plainTex('#fbfbfb', (g, w, h) => { collar(g, w, '#dfe4ea', 44); g.fillStyle = '#4a8ad0'; g.fillRect(w * 0.47, 30, w * 0.06, 60); g.fillStyle = '#c8ccd2'; g.fillRect(w * 0.62, 78, 50, 36); }),
  hmKid1: () => plainTex('#3a9ad0', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.font = 'bold 60px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('7', w * 0.5, 130); }),
  hmKid2: () => plainTex('#f2c84a', (g, w, h) => { for (let y = 20; y < h; y += 34) { g.fillStyle = '#e0503a'; g.fillRect(0, y, w, 10); } }),
});
const HMN = { h: 1.72, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.96, browK: 1.1, skin: '#b8805a', hairC: '#1a1210', iris: '#2a1a10', thin: 0.92 };
const HMNT = { ...HMN, hair: 'neat', hairC: '#3a3430', eyeK: 0.9, moustache: false, belly: 1.05 };
const HML = { h: 1.56, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.06, browK: 0.95, skin: '#d8a67c', hair: 'long', hairC: '#2a1812', iris: '#3a2416', earring: true, earringC: '#f2d27a', thin: 0.86 };
Object.assign(DEFS, {
  nsY: { ...HMN, hair: 'messy', torso: 'hmBand', sleeve: '#1e1e26', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#e8e8e2', watch: false },
  nsH: { ...HMN, hair: 'neat', torso: 'hmPolo', sleeve: '#3a6a8a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#5a3a2a', watch: true },
  nsWet: { ...HMN, hair: 'messy', torso: 'hmJacket', sleeve: '#3a3a2e', sleeveLen: 0.95, pants: 'jeans', pantsC: '#2a3448', shoe: '#2a2420' },
  nsWed: { ...HMN, hair: 'neat', torso: 'barong', sleeve: '#f4efe2', sleeveLen: 0.95, pants: 'slacks', pantsC: '#1e1e24', shoe: '#1a1414', watch: true },
  nsWed2: { ...HMNT, hair: 'neat', hairC: '#1a1210', torso: 'barong', sleeve: '#f4efe2', sleeveLen: 0.95, pants: 'slacks', pantsC: '#1e1e24', shoe: '#1a1414', watch: true },
  nsM: { ...HMNT, hairC: '#2a2420', torso: 'hmPolo', sleeve: '#3a6a8a', sleeveLen: 0.3, pants: 'slacks', pantsC: '#2a2a32', shoe: '#2a2420', watch: true },
  nsT: { ...HMNT, torso: 'hmTech', sleeve: '#1a1c22', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3448', shoe: '#1a1a1e', watch: true },
  lzY: { ...HML, hair: 'pony', torso: 'hmLizaY', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#c8643a', pantsC: '#c8643a', shoe: '#fbfbf8', slipper: true, apron: 'hmApronY', apronTie: '#c8643a' },
  lzYo: { ...HML, hair: 'pony', torso: 'hmLizaY', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#c8643a', pantsC: '#c8643a', shoe: '#fbfbf8', slipper: true },
  lzW: { ...HML, hair: 'veil', torso: 'gown', sleeve: '#fbf8f2', sleeveLen: 0.35, pants: 'skirt', skirtC: '#fbf8f2', pantsC: '#fbf8f2', shoe: '#fbfbf8', gown: true, pearls: true },
  lzH: { ...HML, hair: 'bun', torso: 'hmLizaH', sleeve: '#e8a0a8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#a86a7a', pantsC: '#a86a7a', shoe: '#e8e2d8', slipper: true },
  lzP: { ...HML, hair: 'bun', torso: 'hmLizaP', sleeve: '#f2e6cc', sleeveLen: 0.5, pants: 'slacks', pantsC: '#5a3a2a', shoe: '#5a3a2a', apron: 'hmApronD', apronTie: '#c8643a', watch: true },
  dory: { h: 1.5, headR: 0.152, headS: [0.98, 1.03, 1], eyeK: 0.86, browK: 1.15, skin: '#b8805a', hair: 'bun', hairC: '#c8c4bc', iris: '#2a1a10', earring: true, thin: 0.9, belly: 1.05, glasses: true, torso: 'hmDory', sleeve: '#6a4a7a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#3a2a3a', pantsC: '#3a2a3a', shoe: '#5a3a2a' },
  himig: { h: 1.36, headR: 0.15, eyeK: 1.14, skin: '#c8926a', hair: 'pony', hairC: '#1e1410', iris: '#2a1a10', torso: 'hmHimig', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#2a3a7a', pantsC: '#2a3a7a', shoe: '#1a1a1e', thin: 0.92 },
  himigC: { h: 1.36, headR: 0.15, eyeK: 1.14, skin: '#c8926a', hair: 'pony', hairC: '#1e1410', iris: '#2a1a10', torso: 'hmHimigC', sleeve: '#f2a0b8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#4a6a9a', shoe: '#fbfbf8', thin: 0.92 },
  hmCora: { h: 1.55, headR: 0.156, headS: [1.0, 1.03, 1], eyeK: 0.84, browK: 1.45, skin: '#c98a5e', hair: 'curls', hairC: '#3a1a1e', iris: '#2a1a10', earring: true, earringC: '#f2c84a', thin: 0.92, belly: 1.08, torso: 'hmCora', sleeve: '#e8a030', sleeveLen: 0.3, pants: 'skirt', skirtC: '#1e1e24', pantsC: '#1e1e24', shoe: '#c8186a', pearls: true },
  hmCoraN: { h: 1.55, headR: 0.156, headS: [1.0, 1.03, 1], eyeK: 0.84, browK: 1.45, skin: '#c98a5e', hair: 'curls', hairC: '#5a4a48', iris: '#2a1a10', earring: true, thin: 0.92, belly: 1.08, torso: 'hmCoraN', sleeve: '#5a2a4a', sleeveLen: 0.5, pants: 'skirt', skirtC: '#2a1e2a', pantsC: '#2a1e2a', shoe: '#5a3a2a', slipper: true },
  marga: { h: 1.6, headR: 0.15, eyeK: 0.92, browK: 1.2, skin: '#e0b48c', hair: 'bob', hairC: '#2a1410', iris: '#2a1a10', earring: true, earringC: '#f2f2f2', thin: 0.86, torso: 'hmMarga', sleeve: '#1e3a5a', sleeveLen: 0.95, pants: 'skirt', skirtC: '#1e3a5a', pantsC: '#1e3a5a', shoe: '#1a1a1e', watch: true },
  margaW: { h: 1.6, headR: 0.15, eyeK: 0.92, browK: 1.2, skin: '#e0b48c', hair: 'veil', hairC: '#2a1410', iris: '#2a1a10', earring: true, thin: 0.86, torso: 'gown', sleeve: '#fbf8f2', sleeveLen: 0.35, pants: 'skirt', skirtC: '#fbf8f2', pantsC: '#fbf8f2', shoe: '#fbfbf8', gown: true },
  gina: { h: 1.58, headR: 0.15, eyeK: 1.0, skin: '#d8a67c', hair: 'bob', hairC: '#1a1210', iris: '#2a1a10', torso: 'hmGina', sleeve: '#2a7a6a', sleeveLen: 0.95, pants: 'skirt', skirtC: '#1e1e24', pantsC: '#1e1e24', shoe: '#1a1a1e', earring: true, thin: 0.88, glasses: true },
  hmDoc: { h: 1.64, headR: 0.152, eyeK: 0.98, skin: '#d8a67c', hair: 'bun', hairC: '#1a1210', iris: '#2a1a10', torso: 'hmDoc', sleeve: '#fbfbfb', sleeveLen: 0.95, pants: 'slacks', pantsC: '#3a4a5a', shoe: '#1a1a1e', glasses: true, thin: 0.88 },
  hmKid1: { h: 1.2, headR: 0.15, eyeK: 1.12, skin: '#c8926a', hair: 'messy', hairC: '#1e1410', iris: '#2a1a10', torso: 'hmKid1', sleeve: '#3a9ad0', sleeveLen: 0.3, pants: 'shorts', pantsC: '#2a2a32', shoe: '#c8302a', thin: 0.95 },
  hmKid2: { h: 1.1, headR: 0.15, eyeK: 1.14, skin: '#d8a67c', hair: 'pony', hairC: '#2a1810', iris: '#2a1a10', torso: 'hmKid2', sleeve: '#f2c84a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#e0503a', pantsC: '#e0503a', shoe: '#fbfbf8', thin: 0.95 },
  hmKid3: { h: 1.28, headR: 0.15, eyeK: 1.1, skin: '#b8805a', hair: 'neat', hairC: '#1e1410', iris: '#2a1a10', torso: 'luGuest1', sleeve: '#2a6ab0', sleeveLen: 0.3, pants: 'shorts', pantsC: '#5a4a3a', shoe: '#fbfbf8', thin: 0.95 },
  hmBro: { h: 1.7, headR: 0.156, eyeK: 0.92, skin: '#b8805a', hair: 'neat', hairC: '#1a1210', iris: '#2a1a10', torso: 'luGuest1', sleeve: '#2a6ab0', sleeveLen: 0.3, pants: 'slacks', pantsC: '#3a3a40', shoe: '#2a2420', belly: 1.12, moustache: '#1a1210' },
  hmBand1: { h: 1.7, headR: 0.155, eyeK: 0.96, skin: '#a8724a', hair: 'cap', hairC: '#141010', iris: '#2a1a10', torso: 'hmBand', sleeve: '#1e1e26', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3a5a', shoe: '#1a1a1e', thin: 0.92 },
});

// ===== "Ampon" cast: Dianne (teen uniform, working student, toga, bride, adult blazer, ending dress), Tita Bebang (then / poor now / kakanin apron),
// Joy, Papa (seaman, hospital gown, at home), Eli (tapsilugan apron, casual, barong), the MC, the secretary, the exam proctor. Hero mark: the "D" pin / logo.
const apPin = (g, x, y, s = 16, fill = '#ffffff', ring = '#c8302a') => logoD(g, x, y, s, fill, ring);
Object.assign(TEX, {
  apDnT: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#1e2a5a', 34); g.fillStyle = '#1e2a5a'; g.fillRect(w * 0.47, 30, w * 0.06, 34); apPin(g, w * 0.64, 86, 17, '#ffffff', '#1e2a5a'); }),
  apDnS: () => plainTex('#e8b838', (g, w, h) => { g.fillStyle = '#d8a428'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); apPin(g, w * 0.5, 96, 24, '#ffffff', '#8a2a1a'); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(0, h - 30, w, 8); }),
  apDnB: () => plainTex('#1e2a4a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 70); g.lineTo(w * 0.62, 0); g.fill();
    g.strokeStyle = '#2e3c62'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 70); g.lineTo(w * 0.62, 0); g.stroke(); btns(g, w * 0.5, [98, 130], '#c8a040', 5); apPin(g, w * 0.66, 64, 15, '#1e2a4a', '#e8c050'); g.fillStyle = '#2e3c62'; g.fillRect(w * 0.27, 150, 52, 6); }),
  apDnC: () => plainTex('#5aa88a', (g, w, h) => { g.fillStyle = '#4a9a7a'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 24, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 22; i++) flower(g, (i * 83) % w, 20 + (i * 47) % (h - 30), 6, '#f2f8f2'); apPin(g, w * 0.64, 80, 15, '#ffffff', '#c8302a'); }),
  apBbT: () => plainTex('#c8287a', (g, w, h) => { g.fillStyle = '#a81e62'; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 26, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 16; i++) { flower(g, (i * 97) % w, 24 + (i * 53) % (h - 34), 12, '#f6c8e0'); flower(g, (i * 97 + 40) % w, 40 + (i * 61) % (h - 50), 5, '#f2d24a'); } }),
  apBbP: () => plainTex('#8a8296', (g, w, h) => { g.fillStyle = '#7a7286'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 24, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 14; i++) flower(g, (i * 97) % w, 24 + (i * 53) % (h - 34), 7, '#a8a0b2');
    g.fillStyle = '#9a8a78'; g.fillRect(w * 0.66, 120, 40, 30); g.strokeStyle = '#6a5a4a'; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(w * 0.66, 120, 40, 30); g.setLineDash([]); }),
  apBbK: () => plainTex('#e8d8c0', (g, w, h) => { collar(g, w, '#d8c4a4', 32); btns(g, w * 0.5, [56, 90], '#8a5a32', 4); }),
  apApK: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3a8a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf2d8'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 16, w, 16); g.strokeStyle = '#fbf2d8'; g.lineWidth = 4; g.strokeRect(w * 0.3, h * 0.6, w * 0.4, h * 0.22); }),
  apApE: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf2d8'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 16, w, 16); g.strokeStyle = '#fbf2d8'; g.lineWidth = 4; g.strokeRect(w * 0.3, h * 0.6, w * 0.4, h * 0.22);
    g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(w * 0.5, h * 0.34, 34, 22, 0, 0, 7); g.fill(); g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, h * 0.34, 20, 12, 0, 0, 7); g.fill(); g.fillStyle = '#f2a018'; g.beginPath(); g.arc(w * 0.5, h * 0.34, 7, 0, 7); g.fill(); }),
  apApS: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2a5a8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf2d8'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 16, w, 16); g.strokeStyle = '#fbf2d8'; g.lineWidth = 4; g.strokeRect(w * 0.3, h * 0.6, w * 0.4, h * 0.22); }),
  apJoy: () => plainTex('#e888c8', (g, w, h) => { g.fillStyle = '#d870b0'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.beginPath(); g.moveTo(w * 0.5, 120); g.bezierCurveTo(w * 0.5 - 50, 80, w * 0.5 - 28, 50, w * 0.5, 74); g.bezierCurveTo(w * 0.5 + 28, 50, w * 0.5 + 50, 80, w * 0.5, 120); g.fill(); g.fillStyle = '#fbfbf8'; for (let x = 10; x < w; x += 40) g.fillRect(x, h - 26, 20, 6); }),
  apMc: () => plainTex('#7a2a4a', (g, w, h) => { collar(g, w, '#f2e0c8', 36); btns(g, w * 0.5, [60, 96, 132], '#e8c050', 5); g.fillStyle = '#e8c050'; g.fillRect(0, 16, w, 4); }),
  apSec: () => plainTex('#f2f4f8', (g, w, h) => { collar(g, w, '#d8dce8', 34); g.strokeStyle = '#2a5aa0'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 96); g.lineTo(w * 0.58, 0); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.46, 96, 46, 58); g.strokeStyle = '#2a5aa0'; g.lineWidth = 3; g.strokeRect(w * 0.46, 96, 46, 58); g.fillStyle = '#2a5aa0'; g.fillRect(w * 0.47, 100, 40, 12); }),
  apPpS: () => plainTex('#fbfbf8', (g, w, h) => { collar(g, w, '#e8eaf0', 34); btns(g, w * 0.5, [54, 88, 122], '#e8c050', 5); g.fillStyle = '#1e2a5a'; g.fillRect(0, 6, 70, 18); g.fillRect(w - 70, 6, 70, 18); g.fillStyle = '#e8c050'; for (const x of [12, 30, w - 58, w - 40]) g.fillRect(x, 10, 10, 10);
    g.fillStyle = '#1e2a5a'; g.fillRect(w * 0.62, 70, 44, 8); g.fillStyle = '#e8c050'; g.fillRect(w * 0.62, 82, 44, 4); }),
  apPpH: () => plainTex('#a8c8e0', (g, w, h) => { g.fillStyle = '#98b8d0'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.6, 0); g.fill(); for (let y = 14; y < h; y += 28) for (let x = ((y / 28) % 2) * 14; x < w; x += 28) { g.fillStyle = '#7a9ab8'; g.fillRect(x, y, 5, 5); } }),
  apPpO: () => plainTex('#c8b890', (g, w, h) => { collar(g, w, '#b8a880', 34); btns(g, w * 0.5, [52, 86], '#fbfbf8', 4); g.fillStyle = 'rgba(90,70,40,0.18)'; for (let x = 0; x < w; x += 34) g.fillRect(x, 0, 6, h); }),
  apElA: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#e8e8e2'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 22, 0, 0, Math.PI); g.fill(); }),
  apElC: () => plainTex('#3a6aa8', (g, w, h) => { collar(g, w, '#2a5a90', 34); btns(g, w * 0.5, [54, 88], '#fbfbf8', 4); g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; for (let x = 0; x < w; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }),
  apProc: () => plainTex('#6a8a5a', (g, w, h) => { collar(g, w, '#fbf2e0', 34); btns(g, w * 0.5, [60, 96], '#fbf2e0', 4); }),
});
const APD = { h: 1.56, headR: 0.15, headS: [0.97, 1.04, 1], eyeK: 1.08, browK: 0.95, skin: '#c8926a', hairC: '#1a100c', iris: '#2a1a10', earring: true, earringC: '#f2d27a', thin: 0.86, lash: true };
const APP = { h: 1.7, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.92, browK: 1.1, skin: '#b8805a', hair: 'neat', hairC: '#2a2420', iris: '#2a1a10', thin: 0.92 };
const APB = { h: 1.54, headR: 0.156, headS: [1.0, 1.03, 1], eyeK: 0.84, browK: 1.45, skin: '#dcae84', hair: 'curls', iris: '#2a1a10', earring: true, earringC: '#f2c84a', thin: 0.92, belly: 1.08 };
const APE = { h: 1.74, headR: 0.155, headS: [0.98, 1.04, 1], eyeK: 0.98, browK: 1.0, skin: '#a8724a', hair: 'neat', hairC: '#141010', iris: '#2a1a10', thin: 0.92 };
Object.assign(DEFS, {
  dnT: { ...APD, h: 1.5, hair: 'long', torso: 'apDnT', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#1e2a5a', pantsC: '#1e2a5a', shoe: '#1a1a1e' },
  dnS: { ...APD, hair: 'braids', torso: 'apDnS', sleeve: '#e8b838', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8', watch: true },
  dnSA: { ...APD, hair: 'braids', torso: 'apDnS', sleeve: '#e8b838', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a6a', shoe: '#fbfbf8', apron: 'apApE', apronTie: '#c8302a' },
  dnG: { ...APD, hair: 'long', torso: 'toga', sleeve: '#17171d', sleeveLen: 1, pants: 'skirt', skirtC: '#17171d', pantsC: '#17171d', shoe: '#1a1a1e', grad: true },
  dnW: { ...APD, hair: 'veil', torso: 'gown', sleeve: '#fbf8f2', sleeveLen: 0.35, pants: 'skirt', skirtC: '#fbf8f2', pantsC: '#fbf8f2', shoe: '#fbfbf8', gown: true, pearls: true },
  dnB: { ...APD, h: 1.58, hair: 'long', torso: 'apDnB', sleeve: '#1e2a4a', sleeveLen: 0.95, pants: 'slacks', pantsC: '#1e2a4a', shoe: '#1a1a1e', watch: true },
  dnC: { ...APD, h: 1.58, hair: 'long', torso: 'apDnC', sleeve: '#5aa88a', sleeveLen: 0.45, pants: 'skirt', skirtC: '#3a7a62', pantsC: '#3a7a62', shoe: '#e8e2d8', watch: true },
  bbT: { ...APB, hairC: '#3a1a1e', torso: 'apBbT', sleeve: '#c8287a', sleeveLen: 0.3, pants: 'skirt', skirtC: '#5a1a3a', pantsC: '#5a1a3a', shoe: '#e8c050', slipper: true, pearls: true },
  bbP: { ...APB, hairC: '#8a8480', thin: 0.86, belly: 1.0, earring: false, torso: 'apBbP', sleeve: '#8a8296', sleeveLen: 0.45, pants: 'skirt', skirtC: '#4a4452', pantsC: '#4a4452', shoe: '#6a5a4a', slipper: true },
  bbK: { ...APB, hairC: '#8a8480', thin: 0.88, belly: 1.02, torso: 'apBbK', sleeve: '#e8d8c0', sleeveLen: 0.45, pants: 'skirt', skirtC: '#5a4a3a', pantsC: '#5a4a3a', shoe: '#6a5a4a', slipper: true, apron: 'apApK', apronTie: '#3a8a5a' },
  joy: { ...APD, h: 1.55, skin: '#dcae84', hair: 'long', hairC: '#4a2a1a', browK: 1.25, torso: 'apJoy', sleeve: '#e888c8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#5a7ab0', shoe: '#fbfbf8', watch: true },
  mcG: { ...APD, h: 1.6, skin: '#d8a67c', hair: 'bob', hairC: '#1a1210', torso: 'apMc', sleeve: '#7a2a4a', sleeveLen: 0.95, pants: 'skirt', skirtC: '#1e1e24', pantsC: '#1e1e24', shoe: '#1a1a1e', glasses: true },
  secA: { ...APD, h: 1.55, skin: '#d2986c', hair: 'pony', hairC: '#2a1812', torso: 'apSec', sleeve: '#f2f4f8', sleeveLen: 0.5, pants: 'skirt', skirtC: '#2a3a5a', pantsC: '#2a3a5a', shoe: '#1a1a1e' },
  ppS: { ...APP, torso: 'apPpS', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'slacks', pantsC: '#fbfbf8', shoe: '#1a1a1e', watch: true, moustache: '#2a2420' },
  ppH: { ...APP, hairC: '#9a9490', thin: 0.84, torso: 'apPpH', sleeve: '#a8c8e0', sleeveLen: 0.3, pants: 'slacks', pantsC: '#a8c8e0', shoe: '#e8e2d8', slipper: true, moustache: '#8a8480' },
  ppO: { ...APP, hairC: '#9a9490', thin: 0.86, torso: 'apPpO', sleeve: '#c8b890', sleeveLen: 0.3, pants: 'slacks', pantsC: '#4a4a52', shoe: '#5a3a2a', moustache: '#8a8480', watch: true },
  elA: { ...APE, torso: 'apElA', sleeve: '#fbfbf8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3448', shoe: '#1a1a1e', apron: 'apApE', apronTie: '#c8302a' },
  elC: { ...APE, torso: 'apElC', sleeve: '#3a6aa8', sleeveLen: 0.3, pants: 'jeans', pantsC: '#2a3448', shoe: '#5a3a2a', watch: true },
  elW: { ...APE, torso: 'barong', sleeve: '#f4efe2', sleeveLen: 0.95, pants: 'slacks', pantsC: '#1e1e24', shoe: '#1a1414', watch: true },
  procT: { ...APP, h: 1.62, skin: '#c8926a', hair: 'bun', hairC: '#3a3430', eyeK: 1.0, browK: 1.0, torso: 'apProc', sleeve: '#6a8a5a', sleeveLen: 0.5, pants: 'skirt', skirtC: '#2a2a32', pantsC: '#2a2a32', shoe: '#1a1a1e', glasses: true, earring: true, thin: 0.88 },
});
