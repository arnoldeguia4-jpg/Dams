// Procedural 3D toon characters: rigged meshes (hips, spine, neck, head, arms, legs) with 3D eyes, eyelids, brows,
// a drawn mouth on a face shell, styled clothes from canvas textures. Ink outlines come from the engine's ND pass.
import { THREE, toon, scene, clamp, lerp, blinkAt } from './engine.js';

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

// ---- "Ang Sablay ni Nica" outfits (all new) ----
const sash = (g, w, h, x0 = 0.34, x1 = 0.66, wd = 58) => { g.save(); g.fillStyle = '#1f7a4a'; g.beginPath(); g.moveTo(w * x0, 0); g.lineTo(w * x0 + wd, 0); g.lineTo(w * x1 + wd * 0.5, h); g.lineTo(w * x1 - wd * 0.5, h); g.fill();
  g.strokeStyle = '#f2c230'; g.lineWidth = 4; for (const e of [0, 1]) { g.beginPath(); for (let k = 0; k <= 16; k++) { const u = k / 16, x = (w * x0 + e * wd) * (1 - u) + (w * x1 + (e - 0.5) * wd) * u, y = h * u; g.lineTo(x + (k % 2 ? 5 : -5), y); } g.stroke(); }
  g.fillStyle = '#f2c230'; for (let k = 1; k < 8; k++) { const u = k / 8, x = (w * x0 + wd * 0.5) * (1 - u) + w * x1 * u, y = h * u; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 7, y); g.lineTo(x, y + 7); g.lineTo(x - 7, y); g.fill(); } g.restore(); };
const nMark = (g, x, y, s, fill = '#d8a830', ink = '#fbf6ea') => { g.save(); g.fillStyle = fill; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = s * 0.16; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s * 0.42, y + s * 0.5); g.lineTo(x - s * 0.42, y - s * 0.5); g.lineTo(x + s * 0.42, y + s * 0.5); g.lineTo(x + s * 0.42, y - s * 0.5); g.stroke(); g.restore(); };
Object.assign(TEX, {
  nicaG: () => plainTex('#fbfaf4', (g, w, h) => { g.fillStyle = '#ece8dc'; g.fillRect(w * 0.49, 0, 5, h); g.fillStyle = '#e4dccc'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 30); g.lineTo(w * 0.58, 0); g.fill(); sash(g, w, h); }),
  paoloV: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#e8e8ec'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.47, 36); g.lineTo(w * 0.44, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.6, 0); g.lineTo(w * 0.53, 36); g.lineTo(w * 0.56, 0); g.fill(); g.fillStyle = '#c8c8cc'; for (const y of [50, 90, 130]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } sash(g, w, h, 0.36, 0.64, 46); }),
  nicaN: () => plainTex('#b8a0e0', (g, w, h) => { g.fillStyle = '#4a6a9a'; g.fillRect(0, 0, w * 0.41, h); g.fillRect(w * 0.59, 0, w * 0.41, h); g.strokeStyle = '#e8c070'; g.lineWidth = 2; g.setLineDash([6, 5]); for (const x of [w * 0.41 - 8, w * 0.59 + 8]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.setLineDash([]);
    g.fillStyle = 'rgba(30,50,90,0.25)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); g.fillStyle = '#3a5a8a'; for (const x of [w * 0.22, w * 0.78]) g.fillRect(x - 30, 60, 60, 44); g.fillStyle = '#d8b060'; for (const y of [50, 110, 170]) { g.beginPath(); g.arc(w * 0.41 - 18, y, 5, 0, 7); g.fill(); }
    g.fillStyle = '#9a80c8'; g.beginPath(); g.ellipse(w * 0.5, 0, 40, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbf6ff'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 13, a = k * Math.PI / 5; g.lineTo(w * 0.5 + r * Math.sin(a), h * 0.5 - r * Math.cos(a)); } g.fill(); }),
  nicaA: () => plainTex('#c8b4e8', (g, w, h) => { g.fillStyle = '#b09ad8'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 24, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 20; y < h; y += 30) g.fillRect(0, y, w, 8); }),
  apronNica: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e8584a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6ea'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) if (((x + y) / 32) % 2 === 0) g.fillRect(x, y, 16, 16); g.fillStyle = '#fbf6ea'; g.fillRect(w * 0.28, h * 0.5, w * 0.44, h * 0.3); g.strokeStyle = '#c8402a'; g.lineWidth = 4; g.strokeRect(w * 0.28, h * 0.5, w * 0.44, h * 0.3); nMark(g, w * 0.66, h * 0.22, 16, '#2a6ab0'); }),
  nicaC: () => plainTex('#f2e8d4', (g, w, h) => { g.fillStyle = '#3a2a3a'; g.beginPath(); g.moveTo(w * 0.41, 0); g.lineTo(w * 0.5, h * 0.5); g.lineTo(w * 0.59, 0); g.fill(); g.fillStyle = '#e6d8be'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 28, 0); g.lineTo(w * 0.5 + s * 6, h * 0.55); g.lineTo(w * 0.5 + s * 46, h * 0.32); g.fill(); }
    g.strokeStyle = '#c8b48e'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 28, 0); g.lineTo(w * 0.5 + s * 6, h * 0.55); g.stroke(); } g.fillStyle = '#c8a040'; for (const y of [h * 0.62, h * 0.78]) { g.beginPath(); g.arc(w * 0.5, y, 6, 0, 7); g.fill(); } nMark(g, w * 0.62, h * 0.3, 15, '#d8a830', '#3a2a3a'); g.fillStyle = '#d8c8a8'; g.fillRect(w * 0.3, h * 0.7, 46, 5); }),
  jomarJ: () => plainTex('#d82a2a', (g, w, h) => { g.fillStyle = '#fbfaf4'; for (const s of [-1, 1]) g.fillRect(w * 0.5 + s * 170 - 6, 0, 12, h); g.fillStyle = '#fbfaf4'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 50); g.lineTo(w * 0.62, 0); g.fill(); g.fillStyle = '#d82a2a'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 38); g.lineTo(w * 0.58, 0); g.fill();
    g.fillStyle = '#fbfaf4'; g.font = 'bold 96px Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('23', w * 0.5, h * 0.58); g.strokeStyle = '#1a1a1e'; g.lineWidth = 3; g.strokeText('23', w * 0.5, h * 0.58); g.fillStyle = '#1a1a1e'; g.fillRect(0, h - 16, w, 8); }),
  jomarL: () => plainTex('#1e1a1c', (g, w, h) => { g.fillStyle = '#e8463a'; g.fillRect(w * 0.42, 0, w * 0.16, h); g.fillStyle = '#fbfaf4'; g.font = 'bold 30px Arial Black'; g.textAlign = 'center'; g.fillText('J', w * 0.5, h * 0.45); g.fillStyle = '#c0c0c8'; g.fillRect(w * 0.42 - 4, 0, 4, h); g.fillRect(w * 0.58, 0, 4, h);
    g.fillStyle = 'rgba(255,255,255,0.12)'; for (const x of [w * 0.15, w * 0.8]) g.fillRect(x, 20, 18, h - 40); g.fillStyle = '#c0c0c8'; for (const x of [w * 0.25, w * 0.75]) g.fillRect(x - 24, h * 0.62, 48, 4); }),
  rudyP: () => plainTex('#f2ead4', (g, w, h) => { g.strokeStyle = '#a8946a'; g.lineWidth = 2; for (let i = 0; i < 28; i++) { const x = (i * 97) % w, y = 20 + (i * 59) % (h - 30); g.beginPath(); for (let k = 0; k < 6; k++) { g.moveTo(x, y); g.lineTo(x + 12 * Math.cos(k * 1.05), y + 12 * Math.sin(k * 1.05)); } g.stroke(); g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); }
    g.fillStyle = '#e2d6b8'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.47, 40); g.lineTo(w * 0.44, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.53, 40); g.lineTo(w * 0.56, 0); g.fill(); g.fillStyle = '#8a7650'; for (const y of [40, 80]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#3a2a1e'; g.fillRect(0, h - 24, w, 14); g.fillStyle = '#e8c040'; g.fillRect(w * 0.44, h - 28, w * 0.12, 22); g.fillStyle = '#3a2a1e'; g.fillRect(w * 0.47, h - 22, w * 0.06, 10); }),
  coraM: () => plainTex('#c8186a', (g, w, h) => { g.fillStyle = '#e0408a'; for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, 40 + k * 14 + (x / 16 % 2 ? 7 : 0)); g.lineTo(w, 30 + k * 14); g.lineTo(0, 30 + k * 14); g.fill(); }
    g.fillStyle = '#a0104e'; g.beginPath(); g.ellipse(w * 0.5, 0, 52, 28, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbf6ee'; for (let k = 0; k < 13; k++) { const a = -1.2 + k * 0.2; g.beginPath(); g.arc(w * 0.5 + Math.sin(a) * 60, 10 + 26 * Math.cos(a), 5, 0, 7); g.fill(); } g.fillStyle = '#7a0a3a'; g.fillRect(0, h - 20, w, 20); }),
  loloA: () => plainTex('#fbfaf2', (g, w, h) => { g.fillStyle = '#ece6d6'; g.fillRect(w * 0.47, 0, w * 0.06, h * 0.5); g.fillStyle = '#c8b890'; for (const y of [20, 50, 80, 110]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); } g.strokeStyle = 'rgba(160,150,120,0.35)'; g.lineWidth = 2; for (let x = 10; x < w; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.fillStyle = '#e4dcc6'; g.fillRect(w * 0.2, h * 0.55, 60, 50); g.fillRect(w * 0.7, h * 0.55, 60, 50); }),
  bining: () => plainTex('#3a8a6a', (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.25)'; for (let y = 0; y < h; y += 20) g.fillRect(0, y, w, 6); }),
  apronB: () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f6eede'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const x = (i * 71) % w, y = (i * 47) % h; g.fillStyle = ['#e8584a', '#f2c230', '#8a5ac8'][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 6 * Math.cos(k * 1.26), y + 6 * Math.sin(k * 1.26), 4, 0, 7); g.fill(); } g.fillStyle = '#3a8a4a'; g.fillRect(x - 1, y + 6, 2, 10); } g.fillStyle = '#e8584a'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); }),
  iskoU: () => plainTex('#3a6ab0', (g, w, h) => { g.fillStyle = '#2a5a9a'; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillStyle = '#1f4a80'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 34); g.lineTo(w * 0.62, 0); g.fill(); g.fillStyle = '#e8eef2'; for (const y of [50, 95, 140, 185]) { g.beginPath(); g.arc(w * 0.5, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.6, h * 0.3, 74, 32); g.strokeStyle = '#c82a2a'; g.lineWidth = 3; g.strokeRect(w * 0.6, h * 0.3, 74, 32); g.fillStyle = '#c82a2a'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ISKO', w * 0.6 + 37, h * 0.3 + 17); g.fillStyle = '#f2c230'; g.fillRect(0, h - 26, w, 8); }),
  offc: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#e8e8ec'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.47, 36); g.lineTo(w * 0.44, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.6, 0); g.lineTo(w * 0.53, 36); g.lineTo(w * 0.56, 0); g.fill(); g.strokeStyle = '#2a8a4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.43, 0); g.lineTo(w * 0.48, h * 0.42); g.moveTo(w * 0.57, 0); g.lineTo(w * 0.52, h * 0.42); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.45, h * 0.42, w * 0.1, 50); g.strokeStyle = '#2a8a4a'; g.lineWidth = 3; g.strokeRect(w * 0.45, h * 0.42, w * 0.1, 50); g.fillStyle = '#2a8a4a'; g.fillRect(w * 0.46, h * 0.42 + 8, w * 0.08, 12); }),
});
Object.assign(DEFS, {
  nicaG: { h: 1.56, headR: 0.15, eyeK: 1.04, skin: '#c98a5e', hair: 'pony', hairC: '#1e1612', iris: '#3a2416', torso: 'nicaG', sleeve: '#fbfaf4', sleeveLen: 1, pants: 'skirt', skirtC: '#fbfaf4', pantsC: '#fbfaf4', shoe: '#1a1a1e', thin: 0.9, earring: true, grad: true, gradC: '#1a1a22', tassel: '#f2c230' },
  nicaN: { h: 1.56, headR: 0.15, eyeK: 1.04, skin: '#c98a5e', hair: 'pony', hairC: '#1e1612', iris: '#3a2416', torso: 'nicaN', sleeve: '#4a6a9a', sleeveLen: 1, pants: 'jeans', pantsC: '#2a3450', shoe: '#fbfbf8', thin: 0.9, earring: true },
  nicaA: { h: 1.56, headR: 0.15, eyeK: 1.04, skin: '#c98a5e', hair: 'bun', hairC: '#1e1612', iris: '#3a2416', torso: 'nicaA', sleeve: '#c8b4e8', sleeveLen: 0.3, pants: 'plain', pantsC: '#2a2a34', shoe: '#e8584a', apron: 'apronNica', apronTie: '#c8402a', thin: 0.9, headband: '#e8584a' },
  nicaC: { h: 1.57, headR: 0.15, eyeK: 1.03, skin: '#c98a5e', hair: 'bun', hairC: '#1e1612', iris: '#3a2416', torso: 'nicaC', sleeve: '#f2e8d4', sleeveLen: 1, pants: 'plain', pantsC: '#f2e8d4', shoe: '#c8a040', thin: 0.9, earring: true, watch: true },
  paoloV: { h: 1.32, headR: 0.15, eyeK: 1.1, skin: '#b8784a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'paoloV', sleeve: '#fbfbf8', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a2c3a', shoe: '#1a1a1e', thin: 0.92 },
  jomarJ: { h: 1.72, headR: 0.15, headS: [0.96, 1.06, 1], eyeK: 0.88, browK: 1.2, skin: '#c98a5e', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'jomarJ', sleeve: '#c98a5e', sleeveLen: 0.08, pants: 'shorts', pantsC: '#d82a2a', shoe: '#fbfbf8', watch: true },
  jomarL: { h: 1.72, headR: 0.15, headS: [0.96, 1.06, 1], eyeK: 0.88, browK: 1.2, skin: '#c98a5e', hair: 'capR', hairC: '#1a1414', iris: '#2a1a10', torso: 'jomarL', sleeve: '#1e1a1c', sleeveLen: 1, pants: 'jeans', pantsC: '#2a2a34', shoe: '#e8463a', watch: true },
  rudyP: { h: 1.66, headR: 0.156, headS: [1.0, 1.03, 1], eyeK: 0.84, browK: 1.3, skin: '#a8704a', hair: 'neat', hairC: '#2a2226', iris: '#2a1a10', torso: 'rudyP', sleeve: '#f2ead4', sleeveLen: 0.4, pants: 'slacks', pantsC: '#3a3a44', shoe: '#2a1a12', belly: 1.14, watch: true },
  coraM: { h: 1.52, headR: 0.155, eyeK: 0.88, browK: 1.3, skin: '#c08a60', hair: 'bun', hairC: '#3a1e22', iris: '#2a1a10', torso: 'coraM', sleeve: '#c8186a', sleeveLen: 0.5, pants: 'skirt', skirtC: '#2a2232', pantsC: '#2a2232', shoe: '#c8186a', earring: true, belly: 1.1 },
  loloA: { h: 1.58, headR: 0.152, headS: [0.98, 1.03, 1], eyeK: 0.82, skin: '#9a6440', hair: 'neat', hairC: '#ecebe6', iris: '#2a1a10', torso: 'loloA', sleeve: '#fbfaf2', sleeveLen: 0.95, pants: 'slacks', pantsC: '#6a5a44', shoe: '#3a2a1e', slipper: true, glasses: true, thin: 0.94 },
  bining: { h: 1.46, headR: 0.155, eyeK: 0.84, skin: '#b07a52', hair: 'bun', hairC: '#c8c4be', iris: '#2a1a10', torso: 'bining', sleeve: '#3a8a6a', sleeveLen: 0.4, pants: 'skirt', skirtC: '#3a3a4a', pantsC: '#3a3a4a', shoe: '#c8a060', slipper: true, apron: 'apronB', apronTie: '#e8584a', glasses: true, earring: true, belly: 1.08, headband: '#e8584a' },
  isko: { h: 1.62, headR: 0.152, eyeK: 0.86, skin: '#9a6440', hair: 'neat', hairC: '#3a3438', iris: '#2a1a10', torso: 'iskoU', sleeve: '#3a6ab0', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a4a7a', shoe: '#1a1a1e', belly: 1.06 },
  iskoO: { h: 1.6, headR: 0.152, eyeK: 0.84, skin: '#9a6440', hair: 'neat', hairC: '#e8e6e2', iris: '#2a1a10', torso: 'iskoU', sleeve: '#3a6ab0', sleeveLen: 0.4, pants: 'slacks', pantsC: '#2a4a7a', shoe: '#1a1a1e', belly: 1.06, glasses: true },
  offc: { h: 1.66, headR: 0.15, headS: [0.98, 1.04, 1], eyeK: 0.96, skin: '#c8946a', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'offc', sleeve: '#fbfbf8', sleeveLen: 0.35, pants: 'slacks', pantsC: '#2a2c34', shoe: '#1a1a1e', watch: true, thin: 0.95 },
});

// ---- "Puro Lalaki ang Barkada" outfits (all new) ----
const kMark = (g, x, y, s, fill = '#e8b830', ink = '#1a2a4a') => { g.save(); g.fillStyle = fill; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = s * 0.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * 0.35, y - s * 0.55); g.lineTo(x - s * 0.35, y + s * 0.55); g.moveTo(x + s * 0.4, y - s * 0.55); g.lineTo(x - s * 0.3, y); g.lineTo(x + s * 0.42, y + s * 0.55); g.stroke(); g.restore(); };
const bigK = (g, x, y, s, col, edge) => { g.save(); g.font = `bold ${s}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = s * 0.12; g.strokeStyle = edge; g.strokeText('K', x, y); g.fillStyle = col; g.fillText('K', x, y); g.restore(); };
const vest = (g, w, h, base = '#f28a1e') => { g.save(); g.fillStyle = base; g.fillRect(w * 0.3, 0, w * 0.15, h); g.fillRect(w * 0.55, 0, w * 0.15, h); g.fillRect(0, 0, w * 0.2, h); g.fillRect(w * 0.8, 0, w * 0.2, h);
  g.fillStyle = '#e8eef2'; for (const y of [h * 0.55, h * 0.75]) { g.fillRect(0, y, w * 0.45, 12); g.fillRect(w * 0.55, y, w * 0.45, 12); } g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(w * 0.31, 0, 5, h); g.fillRect(w * 0.69 - 5, 0, 5, h); g.restore(); };
const idLace = (g, w, h, c = '#2a5aa8') => { g.save(); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, h * 0.5); g.lineTo(w * 0.58, 0); g.stroke(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.47, h * 0.5, w * 0.06, 34); g.fillStyle = c; g.fillRect(w * 0.47, h * 0.5, w * 0.06, 8); g.restore(); };
const hatC = (base, col) => (head, r, mat) => { HAIR[base](head, r, mat); const hm = toon(col);
  mesh(new THREE.SphereGeometry(r * 1.13, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, head, [0, r * 0.22, -r * 0.02], [1, 0.92, 1.05], [-0.1, 0, 0]);
  mesh(new THREE.CylinderGeometry(r * 1.22, r * 1.24, r * 0.06, 32), hm, head, [0, r * 0.24, r * 0.04], [1, 1, 1.12], [-0.1, 0, 0]);
  mesh(new THREE.BoxGeometry(r * 0.16, r * 0.14, r * 2.0), hm, head, [0, r * 1.25, -r * 0.05], null, [-0.1, 0, 0]); };
Object.assign(HAIR, { hatW: hatC('bun', '#f8f8f4'), hatO: hatC('messy', '#f28a1e'), hatY: hatC('neat', '#f2c230'), hatB: hatC('messy', '#2a7ad0'), hatG: hatC('neat', '#3aa86a') });
Object.assign(TEX, {
  kimT: () => plainTex('#f2862a', (g, w, h) => { g.fillStyle = '#fbfbf8'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2862a'; g.beginPath(); g.ellipse(w * 0.5, 0, 40, 18, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.33, 0, 8, h); g.fillRect(w * 0.67 - 8, 0, 8, h); bigK(g, w * 0.5, h * 0.52, 110, '#fbfbf8', '#1a2a4a'); g.fillStyle = '#1a2a4a'; g.fillRect(0, h - 26, w, 10); }),
  kimC: () => plainTex('#fbfbf8', (g, w, h) => { g.fillStyle = '#2a5aa8'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 6, 0); g.lineTo(w * 0.5 + s * 40, 34); g.lineTo(w * 0.5 + s * 56, 0); g.fill(); }
    g.fillStyle = '#e8e8ec'; g.fillRect(w * 0.49, 0, 6, h); g.fillStyle = '#c8c8cc'; for (const y of [50, 95, 140, 185]) { g.beginPath(); g.arc(w * 0.5 + 3, y, 4, 0, 7); g.fill(); } kMark(g, w * 0.41, 72, 15); g.fillStyle = '#2a5aa8'; g.fillRect(w * 0.56, 60, 36, 4); }),
  kimG: () => plainTex('#14141c', (g, w, h) => { g.save(); g.fillStyle = '#b01e2a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 18, 0); g.lineTo(w * 0.5 + s * 58, 0); g.lineTo(w * 0.5 + s * 34, h); g.lineTo(w * 0.5 + s * 4, h); g.fill(); }
    g.strokeStyle = '#f2c230'; g.lineWidth = 5; for (const s of [-1, 1]) for (const e of [18, 58]) { g.beginPath(); g.moveTo(w * 0.5 + s * e, 0); g.lineTo(w * 0.5 + s * (e === 18 ? 4 : 34), h); g.stroke(); } g.restore(); kMark(g, w * 0.5 + 60, 120, 14); }),
  kimB: () => plainTex('#1f2f5a', (g, w, h) => { g.fillStyle = '#fbfaf4'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.62); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#16244a';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + s * 52, 0); g.lineTo(w * 0.5 + s * 10, h * 0.62); g.lineTo(w * 0.5 + s * 64, h * 0.35); g.fill(); } g.fillStyle = '#d8b050'; for (const y of [h * 0.7, h * 0.86]) { g.beginPath(); g.arc(w * 0.5, y, 6, 0, 7); g.fill(); }
    kMark(g, w * 0.5 - 70, 70, 16, '#e8c050', '#1f2f5a'); g.fillStyle = '#fbfaf4'; g.fillRect(w * 0.5 + 60, 66, 30, 6); }),
  nanayD: () => plainTex('#f4d8e0', (g, w, h) => { const fl = (x, y, c) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k * 1.256; g.beginPath(); g.arc(x + 13 * Math.cos(a), y + 13 * Math.sin(a), 10, 0, 7); g.fill(); } g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); };
    for (let i = 0; i < 14; i++) fl((i * 131) % w, 30 + (i * 67) % (h - 40), i % 2 ? '#d84a7a' : '#4a8ad0'); g.fillStyle = '#c83a6a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  nanayL: () => plainTex('#b8a0d8', (g, w, h) => { g.fillStyle = '#a088c8'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 24, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#fbf6ee'; g.lineWidth = 3; for (let x = w * 0.42; x < w * 0.6; x += 14) { g.beginPath(); g.arc(x, 26, 6, 0, Math.PI); g.stroke(); } }),
  kuyaT: () => plainTex('#e8e4da', (g, w, h) => { g.fillStyle = '#d83a3a'; g.fillRect(0, 0, w * 0.3, 18); g.fillRect(w * 0.7, 0, w * 0.3, 18); g.fillStyle = '#d83a3a'; g.font = 'bold 54px Arial'; g.textAlign = 'center'; g.fillText('23', w * 0.5, h * 0.6); g.fillStyle = 'rgba(120,100,70,0.25)'; g.beginPath(); g.arc(w * 0.44, h * 0.8, 18, 0, 7); g.fill(); }),
  kuyaO: () => plainTex('#6a7a5a', (g, w, h) => { g.fillStyle = '#5a6a4a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(255,255,255,0.18)'; for (let y = 30; y < h; y += 44) g.fillRect(0, y, w, 10); }),
  titoB: () => plainTex('#e8d8a8', (g, w, h) => { g.strokeStyle = 'rgba(160,40,40,0.55)'; g.lineWidth = 6; for (let x = 0; x < w; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#c8a860'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5, 4); g.lineTo(w * 0.5 + s * 40, 34); g.lineTo(w * 0.5 + s * 54, 0); g.fill(); } g.strokeStyle = '#e8c030'; g.lineWidth = 5; g.beginPath(); g.arc(w * 0.5, 4, 40, 0.3, Math.PI - 0.3); g.stroke();
    g.fillStyle = '#3a2a1e'; g.fillRect(0, h - 40, w, 22); g.fillStyle = '#5a3a24'; g.fillRect(w * 0.56, h - 58, 70, 44); g.fillStyle = '#e8c030'; g.fillRect(w * 0.47, h - 42, 26, 18); }),
  ludingP: () => plainTex('#3a8ac8', (g, w, h) => { g.fillStyle = '#fbfbf8'; for (let y = 10; y < h; y += 34) for (let x = (y / 34 % 2) * 17; x < w; x += 34) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } g.fillStyle = '#2a6aa8'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 24, 0, 0, Math.PI); g.fill();
    g.strokeStyle = '#fbfbf8'; g.lineWidth = 4; g.setLineDash([8, 6]); g.beginPath(); g.ellipse(w * 0.5, 0, 52, 28, 0, 0, Math.PI); g.stroke(); g.setLineDash([]); }),
  bogsT: () => plainTex('#f2d23a', (g, w, h) => { g.save(); g.translate(w * 0.5, h * 0.55); g.rotate(-0.5); g.fillStyle = '#8a4a1e'; g.beginPath(); g.ellipse(0, 22, 26, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -8, 20, 22, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(0, 8, 8, 0, 7); g.fill(); g.fillStyle = '#3a2a1e'; g.fillRect(-4, -80, 8, 70); g.restore();
    g.fillStyle = '#e0a820'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); }),
  migsT: () => plainTex('#2a7ad0', (g, w, h) => { g.fillStyle = '#1f5aa0'; g.beginPath(); g.ellipse(w * 0.5, 0, 56, 40, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; g.fillRect(w * 0.3, 0, 6, h); g.fillRect(w * 0.7 - 6, 0, 6, h); g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('7', w * 0.5, h * 0.6); }),
  dodongT: () => plainTex('#3aa86a', (g, w, h) => { g.fillStyle = '#2a8a5a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#fbfbf8'; for (let x = 0; x < w; x += 40) g.fillRect(x, h * 0.45, 22, 14); }),
  jepoyT: () => plainTex('#d83a3a', (g, w, h) => { g.fillStyle = '#b82a2a'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 14 : 32; g.lineTo(w * 0.5 + r * Math.cos(a), h * 0.5 + r * Math.sin(a)); } g.fill(); }),
  bogsE: () => plainTex('#f2d23a', (g, w, h) => { vest(g, w, h, '#f28a1e'); idLace(g, w, h); }),
  migsE: () => plainTex('#fbfbf8', (g, w, h) => { vest(g, w, h, '#c8e83a'); idLace(g, w, h, '#2a8a4a'); }),
  dodongE: () => plainTex('#3aa86a', (g, w, h) => { vest(g, w, h, '#f28a1e'); idLace(g, w, h, '#2a5aa8'); }),
  jepoyE: () => plainTex('#d83a3a', (g, w, h) => { vest(g, w, h, '#c8e83a'); idLace(g, w, h, '#d83a3a'); }),
});
const KIM = { h: 1.56, headR: 0.15, eyeK: 1.05, skin: '#c48a5e', hairC: '#1e1612', iris: '#3a2416', thin: 0.9, earring: true };
Object.assign(DEFS, {
  kimT: { ...KIM, h: 1.5, hair: 'pony', torso: 'kimT', sleeve: '#f2862a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#2a3a5e', shoe: '#fbfbf8', watch: true },
  kimC: { ...KIM, hair: 'pony', torso: 'kimC', sleeve: '#fbfbf8', sleeveLen: 0.4, pants: 'jeans', pantsC: '#2a3450', shoe: '#2a2a30' },
  kimG: { ...KIM, hair: 'pony', torso: 'kimG', sleeve: '#14141c', sleeveLen: 1, pants: 'skirt', skirtC: '#14141c', pantsC: '#14141c', shoe: '#1a1a1e', grad: true, gradC: '#14141c', tassel: '#b01e2a' },
  kimB: { ...KIM, h: 1.58, hair: 'bun', torso: 'kimB', sleeve: '#1f2f5a', sleeveLen: 1, pants: 'plain', pantsC: '#1f2f5a', shoe: '#d8b050', watch: true },
  nanayD: { h: 1.5, headR: 0.155, eyeK: 0.88, browK: 1.25, skin: '#b8784a', hair: 'bun', hairC: '#2a1e1a', iris: '#2a1a10', torso: 'nanayD', sleeve: '#f4d8e0', sleeveLen: 0.3, pants: 'skirt', skirtC: '#f4d8e0', pantsC: '#f4d8e0', shoe: '#4a8ad0', slipper: true, earring: true, belly: 1.08 },
  nanayL: { h: 1.5, headR: 0.155, eyeK: 0.88, browK: 1.25, skin: '#b8784a', hair: 'bun', hairC: '#6a6266', iris: '#2a1a10', torso: 'nanayL', sleeve: '#b8a0d8', sleeveLen: 0.45, pants: 'skirt', skirtC: '#4a3a6a', pantsC: '#4a3a6a', shoe: '#5a4a3a', slipper: true, earring: true, belly: 1.06 },
  kuyaT: { h: 1.72, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.9, browK: 1.2, skin: '#a86c44', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'kuyaT', sleeve: '#a86c44', sleeveLen: 0.08, pants: 'shorts', pantsC: '#d83a3a', shoe: '#1a1a1e', slipper: true, towel: '#fbfbf8' },
  kuyaO: { h: 1.72, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.9, browK: 1.2, skin: '#a86c44', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'kuyaO', sleeve: '#6a7a5a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#3a3a44', shoe: '#3a2a1e', slipper: true, belly: 1.06 },
  titoB: { h: 1.64, headR: 0.158, headS: [1.0, 1.02, 1], eyeK: 0.84, browK: 1.3, skin: '#a8704a', hair: 'neat', hairC: '#3a3438', iris: '#2a1a10', torso: 'titoB', sleeve: '#e8d8a8', sleeveLen: 0.4, pants: 'slacks', pantsC: '#4a4a3a', shoe: '#2a1a12', belly: 1.18, watch: true },
  luding: { h: 1.46, headR: 0.156, eyeK: 0.84, browK: 1.35, skin: '#c48a60', hair: 'bob', hairC: '#6a3a2a', iris: '#2a1a10', torso: 'ludingP', sleeve: '#3a8ac8', sleeveLen: 0.3, pants: 'skirt', skirtC: '#3a8ac8', pantsC: '#3a8ac8', shoe: '#e8584a', slipper: true, earring: true, glasses: true, belly: 1.12, headband: '#f28ab8' },
  bogsT: { h: 1.66, headR: 0.156, eyeK: 0.94, skin: '#9a6440', hair: 'messy', hairC: '#1a1414', iris: '#2a1a10', torso: 'bogsT', sleeve: '#f2d23a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#3a4a5a', shoe: '#e8e8e8', belly: 1.1 },
  migsT: { h: 1.74, headR: 0.15, headS: [0.97, 1.05, 1], eyeK: 0.92, skin: '#c48a5e', hair: 'neat', hairC: '#1a1414', iris: '#2a1a10', torso: 'migsT', sleeve: '#c48a5e', sleeveLen: 0.08, pants: 'jeans', pantsC: '#2a2a34', shoe: '#f2f2f2', thin: 0.92, headband: '#fbfbf8' },
  dodongT: { h: 1.62, headR: 0.15, eyeK: 1.0, skin: '#b8784a', hair: 'capR', hairC: '#1a1414', iris: '#2a1a10', torso: 'dodongT', sleeve: '#3aa86a', sleeveLen: 0.35, pants: 'shorts', pantsC: '#5a4a3a', shoe: '#2a6ab0', slipper: true, thin: 0.95 },
  jepoyT: { h: 1.6, headR: 0.15, eyeK: 1.04, skin: '#d29a70', hair: 'neat', hairC: '#2a1a14', iris: '#2a1a10', torso: 'jepoyT', sleeve: '#d83a3a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#3a4a6e', shoe: '#1a1a1e', glasses: true, thin: 0.93 },
});
Object.assign(DEFS, {
  bogsE: { ...DEFS.bogsT, hair: 'hatO', torso: 'bogsE', sleeve: '#f2d23a', pants: 'jeans', pantsC: '#2a3a5e', shoe: '#5a3a1e', watch: true },
  migsE: { ...DEFS.migsT, hair: 'hatW', hairC: '#1a1414', torso: 'migsE', sleeve: '#fbfbf8', sleeveLen: 0.4, headband: undefined, shoe: '#5a3a1e', watch: true },
  dodongE: { ...DEFS.dodongT, hair: 'hatY', torso: 'dodongE', pants: 'jeans', pantsC: '#2a3450', shoe: '#5a3a1e', slipper: false },
  jepoyE: { ...DEFS.jepoyT, hair: 'hatB', torso: 'jepoyE', shoe: '#5a3a1e' },
  kimH: { ...KIM, h: 1.58, hair: 'hatW', torso: 'kimB', sleeve: '#1f2f5a', sleeveLen: 1, pants: 'plain', pantsC: '#1f2f5a', shoe: '#d8b050', watch: true },
});

// ---- "Ang Singsing ng Tatay" outfits (all new) ----
const collar = (g, w, c, s = 46) => { g.fillStyle = c; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + k * 4, 0); g.lineTo(w * 0.5 + k * s * 0.7, s * 0.75); g.lineTo(w * 0.5 + k * s * 1.15, 0); g.fill(); } };
const btns = (g, x, c, ys = [60, 105, 150, 195]) => { g.fillStyle = c; for (const y of ys) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } };
const pocket = (g, x, y, c, edge) => { g.fillStyle = c; g.fillRect(x, y, 44, 40); g.fillStyle = edge; g.fillRect(x, y, 44, 8); };
const pin = (g, x, y, c = '#e8c050') => { g.fillStyle = c; g.fillRect(x, y, 40, 12); g.fillStyle = '#2a2a30'; g.fillRect(x + 4, y + 4, 32, 3); };
Object.assign(TEX, {
  ramW: () => plainTex('#6a7a4a', (g, w, h) => { g.fillStyle = '#5a6a3a'; g.beginPath(); g.ellipse(w * 0.5, 0, 48, 24, 0, 0, Math.PI); g.fill(); for (let k = 0; k < 3; k++) { g.fillStyle = '#4a5a2e'; g.fillRect(w * 0.42 + k * 16, 22, 4, 26); }
    pocket(g, w * 0.32, 70, '#5a6a3a', '#4a5a2e'); g.fillStyle = '#e8c050'; g.fillRect(w * 0.34, 62, 4, 22); g.fillStyle = '#d83a2a'; g.fillRect(w * 0.37, 58, 4, 26);
    g.fillStyle = '#7a4a22'; g.fillRect(0, h - 46, w, 30); g.fillStyle = '#c89a3a'; g.fillRect(w * 0.47, h - 44, 26, 26); g.fillStyle = '#5a3418'; for (const x of [0.2, 0.68]) g.fillRect(w * x, h - 30, 50, 30); }),
  ramL: () => plainTex('#eeeae0', (g, w, h) => { g.fillStyle = '#b8784a'; g.beginPath(); g.ellipse(w * 0.5, 0, 70, 52, 0, 0, Math.PI); g.fill(); for (const x of [0.18, 0.82]) { g.fillStyle = '#b8784a'; g.fillRect(w * x - 30, 0, 60, 30); }
    g.fillStyle = 'rgba(160,140,100,0.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse((i * 97) % w, 80 + (i * 53) % 150, 18, 10, 0, 0, 7); g.fill(); } g.fillStyle = '#c83a2a'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.62, 0); g.fill(); }),
  ramP: () => plainTex('#cfe0f2', (g, w, h) => { g.strokeStyle = 'rgba(40,80,150,0.45)'; g.lineWidth = 5; for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    collar(g, w, '#e8f0fa'); btns(g, w * 0.5, '#f4f4f0'); pocket(g, w * 0.3, 70, 'rgba(255,255,255,0.35)', 'rgba(40,80,150,0.5)'); g.fillStyle = '#3a2a1e'; g.fillRect(0, h - 34, w, 18); g.fillStyle = '#b8b8c0'; g.fillRect(w * 0.47, h - 36, 28, 22); }),
  ramB: () => plainTex('#2a2220', (g, w, h) => { g.fillStyle = '#f6f2ea'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.6); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#8a5a2e'; g.beginPath(); g.moveTo(w * 0.48, 18); g.lineTo(w * 0.52, 18); g.lineTo(w * 0.535, h * 0.55); g.lineTo(w * 0.5, h * 0.62); g.lineTo(w * 0.465, h * 0.55); g.fill();
    g.fillStyle = '#1a1414'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + k * 52, 0); g.lineTo(w * 0.5 + k * 12, h * 0.6); g.lineTo(w * 0.5 + k * 66, h * 0.32); g.fill(); } g.fillStyle = '#c8a050'; for (const y of [h * 0.7, h * 0.86]) { g.beginPath(); g.arc(w * 0.5, y, 6, 0, 7); g.fill(); }
    g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(w * 0.5 - 76, 70); g.lineTo(w * 0.5 - 62, 56); g.lineTo(w * 0.5 - 48, 70); g.lineTo(w * 0.5 - 62, 84); g.fill(); g.fillStyle = '#f6f2ea'; g.fillRect(w * 0.5 + 58, 64, 30, 8); }),
  andC: () => plainTex('#f2a8b8', (g, w, h) => { collar(g, w, '#fbf6f2'); btns(g, w * 0.5, '#fbf6f2', [60, 100]); pin(g, w * 0.6, 64); g.fillStyle = '#d87890'; g.fillRect(0, 0, w, 10); }),
  andS: () => plainTex('#f2d25a', (g, w, h) => { const fl = (x, y) => { g.fillStyle = '#fbfaf2'; for (let k = 0; k < 5; k++) { const a = k * 1.256; g.beginPath(); g.arc(x + 9 * Math.cos(a), y + 9 * Math.sin(a), 7, 0, 7); g.fill(); } g.fillStyle = '#e8784a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); };
    for (let i = 0; i < 16; i++) fl((i * 113) % w, 30 + (i * 71) % (h - 40)); g.fillStyle = '#e8b830'; g.beginPath(); g.ellipse(w * 0.5, 0, 50, 26, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#fbfaf2'; g.lineWidth = 3; g.beginPath(); g.ellipse(w * 0.5, 0, 54, 30, 0, 0, Math.PI); g.stroke(); }),
  andA: () => plainTex('#1c1c24', (g, w, h) => { g.fillStyle = '#fbfaf6'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, h * 0.55); g.lineTo(w * 0.62, 0); g.fill(); g.fillStyle = '#0e0e14'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + k * 60, 0); g.lineTo(w * 0.5 + k * 14, h * 0.55); g.lineTo(w * 0.5 + k * 70, h * 0.3); g.fill(); }
    g.fillStyle = '#d8c070'; g.beginPath(); g.arc(w * 0.5, h * 0.66, 7, 0, 7); g.fill(); g.fillStyle = '#e0c8a0'; g.fillRect(w * 0.5 + 64, 70, 26, 6); }),
  andL: () => plainTex('#7a2a3a', (g, w, h) => { g.fillStyle = '#e8dcc8'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.5, h * 0.5); g.lineTo(w * 0.6, 0); g.fill(); g.fillStyle = '#5a1a28'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + k * 56, 0); g.lineTo(w * 0.5 + k * 12, h * 0.5); g.lineTo(w * 0.5 + k * 66, h * 0.28); g.fill(); }
    g.fillStyle = '#c8a8a0'; for (const y of [h * 0.62, h * 0.8]) { g.beginPath(); g.arc(w * 0.5, y, 6, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(w * 0.2, h * 0.7, 40, 6); }),
  milT: () => plainTex('#9ad8c0', (g, w, h) => { collar(g, w, '#fbfbf6', 40); g.fillStyle = '#6ab8a0'; g.fillRect(w * 0.49, 30, 6, h); btns(g, w * 0.5 + 3, '#fbfbf6', [70, 120, 170]); g.fillStyle = '#e8584a'; g.beginPath(); g.moveTo(w * 0.47, 6); g.lineTo(w * 0.53, 6); g.lineTo(w * 0.5, 30); g.fill();
    pin(g, w * 0.62, 70, '#f2f2ee'); idLace(g, w, h, '#2a8a6a'); }),
  milW: () => plainTex('#fbfaf4', (g, w, h) => { g.fillStyle = '#efe6d8'; for (let y = 20; y < h; y += 36) for (let x = (y / 36 % 2) * 18; x < w; x += 36) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } g.strokeStyle = '#e8d8c0'; g.lineWidth = 4; for (let x = 0; x < w; x += 22) { g.beginPath(); g.arc(x, 4, 10, 0, Math.PI); g.stroke(); } }),
  milB: () => plainTex('#2a7a5a', (g, w, h) => { g.fillStyle = '#f2ece0'; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.5, 40); g.lineTo(w * 0.58, 0); g.fill(); g.fillStyle = '#1f5a42'; for (const k of [-1, 1]) g.fillRect(w * 0.5 + k * 40 - (k < 0 ? 20 : 0), 0, 20, h);
    g.fillStyle = '#f2ece0'; for (let y = 50; y < h; y += 46) { g.beginPath(); g.arc(w * 0.5 - 30, y, 5, 0, 7); g.fill(); } g.fillStyle = '#e8c050'; g.beginPath(); g.arc(w * 0.5, 52, 8, 0, 7); g.fill(); }),
  paoB: () => plainTex('#7a1e2e', (g, w, h) => { g.fillStyle = '#16161c'; g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.5, h * 0.62); g.lineTo(w * 0.62, 0); g.fill(); g.fillStyle = '#5a1420'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5 + k * 58, 0); g.lineTo(w * 0.5 + k * 14, h * 0.62); g.lineTo(w * 0.5 + k * 70, h * 0.3); g.fill(); }
    g.fillStyle = '#e8e2d2'; g.beginPath(); g.moveTo(w * 0.5 + 60, 62); g.lineTo(w * 0.5 + 92, 62); g.lineTo(w * 0.5 + 80, 80); g.fill(); g.fillStyle = '#c8c8d0'; g.fillRect(w * 0.5 - 4, h * 0.72, 8, 8); }),
  ernV: () => plainTex('#3a5a8a', (g, w, h) => { vest(g, w, h, '#f2862a'); g.fillStyle = '#2a2a30'; g.fillRect(w * 0.3, 50, 34, 44); g.fillStyle = '#fbfbf6'; g.fillRect(w * 0.31, 56, 28, 4); }),
  ysaD: () => plainTex('#c8a8e8', (g, w, h) => { g.fillStyle = '#fbfaf4'; g.beginPath(); g.ellipse(w * 0.5, 0, 60, 34, 0, 0, Math.PI); g.fill(); g.fillStyle = '#c8a8e8'; g.beginPath(); g.ellipse(w * 0.5, 0, 46, 22, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#f2c84a'; for (let i = 0; i < 10; i++) { const x = (i * 89) % w, y = 50 + (i * 61) % (h - 60); g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 4 : 10; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.fill(); } g.fillStyle = '#e86a9a'; g.fillRect(0, h - 40, w, 12); }),
  apronBake: () => plainTex('#fbf6ee', (g, w, h) => { g.fillStyle = '#e87a8a'; for (let x = 0; x < w; x += 28) g.fillRect(x, 0, 12, 14); g.fillStyle = '#c8584a'; g.fillStyle = '#c8884a'; g.beginPath(); g.ellipse(w * 0.5, h * 0.48, 40, 16, -0.3, 0, 7); g.fill(); g.strokeStyle = '#f6e0b8'; g.lineWidth = 3; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(w * 0.5 + k * 18 - 6, h * 0.48 - 8); g.lineTo(w * 0.5 + k * 18 + 6, h * 0.48 + 8); g.stroke(); } g.fillStyle = '#f2c8d0'; g.fillRect(w * 0.38, h * 0.62, 90, 50); }),
  toolBelt: () => plainTex('#8a5a2e', (g, w, h) => { g.fillStyle = '#6a4220'; for (const x of [0.12, 0.38, 0.62]) { g.fillRect(w * x, h * 0.45, 90, h * 0.55); } g.fillStyle = '#c8c8d0'; g.fillRect(w * 0.15, h * 0.2, 8, 70); g.fillStyle = '#f2c230'; g.fillRect(w * 0.42, h * 0.3, 30, 18); g.fillStyle = '#3a2410'; g.fillRect(0, 0, w, 18); }),
});
const RAM = { h: 1.7, headR: 0.152, headS: [0.97, 1.05, 1], eyeK: 0.9, skin: '#a86c44', hairC: '#1a1414', iris: '#2a1a10' };
const AND = { h: 1.56, headR: 0.148, eyeK: 1.06, skin: '#d8a07a', hairC: '#2a1a14', iris: '#3a2416', thin: 0.88, earring: true };
const MIL = { h: 1.54, headR: 0.15, eyeK: 1.0, skin: '#c48a5e', hairC: '#1a1210', iris: '#2a1a10', thin: 0.92, earring: true };
Object.assign(DEFS, {
  ramW: { ...RAM, hair: 'messy', torso: 'ramW', sleeve: '#6a7a4a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#3a4a64', shoe: '#6a4a2a', towel: '#e8e2d0' },
  ramL: { ...RAM, hair: 'messy', torso: 'ramL', sleeve: '#a86c44', sleeveLen: 0.05, pants: 'jeans', pantsC: '#4a5468', shoe: '#5a4a3a', towel: '#f2f0e6' },
  ramP: { ...RAM, hair: 'neat', torso: 'ramP', sleeve: '#cfe0f2', sleeveLen: 0.4, pants: 'slacks', pantsC: '#8a7a5a', shoe: '#3a2a1e' },
  ramG: { ...RAM, hair: 'neat', torso: 'barong', sleeve: '#f4efe2', sleeveLen: 1, pants: 'slacks', pantsC: '#1a1a22', shoe: '#1a1a1e' },
  ramB: { ...RAM, hair: 'neat', hairC: '#2a2426', torso: 'ramB', sleeve: '#2a2220', sleeveLen: 1, pants: 'slacks', pantsC: '#2a2220', shoe: '#5a3418', watch: true },
  ramH: { ...RAM, hair: 'neat', hairC: '#2a2426', torso: 'ramP', sleeve: '#cfe0f2', sleeveLen: 0.4, pants: 'slacks', pantsC: '#5a4a3a', shoe: '#5a3418', watch: true },
  andC: { ...AND, hair: 'pony', torso: 'andC', sleeve: '#f2a8b8', sleeveLen: 0.35, pants: 'slacks', pantsC: '#2a2a34', shoe: '#1a1a1e', apron: 'apronBake', apronTie: '#e87a8a', headband: '#e87a8a' },
  andS: { ...AND, hair: 'pony', torso: 'andS', sleeve: '#f2d25a', sleeveLen: 0.3, pants: 'jeans', pantsC: '#3a4a74', shoe: '#fbfaf4' },
  andA: { ...AND, hair: 'bob', torso: 'andA', sleeve: '#1c1c24', sleeveLen: 1, pants: 'skirt', skirtC: '#1c1c24', pantsC: '#1c1c24', shoe: '#b01e2a', pearls: true, watch: true },
  andL: { ...AND, hair: 'bob', hairC: '#3a2a24', torso: 'andL', sleeve: '#7a2a3a', sleeveLen: 1, pants: 'slacks', pantsC: '#2a2228', shoe: '#3a2a24', glasses: true },
  milT: { ...MIL, hair: 'bun', torso: 'milT', sleeve: '#9ad8c0', sleeveLen: 0.35, pants: 'skirt', skirtC: '#2a3a3a', pantsC: '#2a3a3a', shoe: '#1a1a1e' },
  milW: { ...MIL, hair: 'bun', torso: 'milW', sleeve: '#fbfaf4', sleeveLen: 0.5, pants: 'skirt', skirtC: '#fbfaf4', pantsC: '#fbfaf4', shoe: '#f2f0e8', gown: true, pearls: true, headband: '#f2b8c6' },
  milB: { ...MIL, hair: 'bun', torso: 'milB', sleeve: '#2a7a5a', sleeveLen: 0.8, pants: 'skirt', skirtC: '#e8dcc8', pantsC: '#e8dcc8', shoe: '#8a5a2e', watch: true },
  paoB: { h: 1.76, headR: 0.148, headS: [0.96, 1.06, 1], eyeK: 0.88, browK: 1.2, skin: '#d8a882', hair: 'neat', hairC: '#120e0e', iris: '#2a1a10', torso: 'paoB', sleeve: '#7a1e2e', sleeveLen: 1, pants: 'slacks', pantsC: '#16161c', shoe: '#5a2a1a', watch: true, thin: 0.92 },
  ern: { h: 1.64, headR: 0.158, eyeK: 0.84, browK: 1.35, skin: '#9a6440', hair: 'hatY', hairC: '#3a3438', iris: '#2a1a10', torso: 'ernV', sleeve: '#3a5a8a', sleeveLen: 0.35, pants: 'jeans', pantsC: '#3a3a44', shoe: '#5a3a1e', belly: 1.2 },
  ysa: { h: 1.2, headR: 0.15, eyeK: 1.15, skin: '#c48a5e', hair: 'pony', hairC: '#1a1210', iris: '#2a1a10', torso: 'ysaD', sleeve: '#c8a8e8', sleeveLen: 0.25, pants: 'skirt', skirtC: '#c8a8e8', pantsC: '#c8a8e8', shoe: '#e86a9a', headband: '#f2c84a' },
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
  if (d.earring) for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(R * 0.07, 10, 8), toon('#f2c94c'), head, [s * R * 0.98, -R * 0.32, R * 0.05]);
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
    const chain = [hp, kn, ft], bare = d.shortLeg || (d.pants === 'skirt' && !d.gown);
    hose(bare ? skin : pm, thR, thR * 0.78, 0, 1, chain);
    if (d.shortLeg) hose(toon('#ffffff', pants, { side: THREE.DoubleSide }), thR * 1.35, thR * 1.4, 0, 0.34, chain);
    if (d.slipper) { mesh(new THREE.BoxGeometry(thR * 1.7, 0.022 * S, thR * 3.4), shoeM, ft, [0, -0.012 * S, thR * 0.6]); mesh(new THREE.SphereGeometry(thR * 0.85, 12, 10), skin, ft, [0, 0.022 * S, thR * 0.8], [1, 0.6, 1.7]); }
    else mesh(new THREE.SphereGeometry(thR * 1.08, 16, 12), shoeM, ft, [0, 0.01 * S, thR * 0.75], [1, 0.62, 1.9]);
    legs.push({ s, hp, kn, ft });
  }
  // clean faces: no cast shadows and only a very soft shade band on the head
  { const soft = new Map(); neck.traverse((m) => { if (!m.isMesh) return; m.receiveShadow = false; m.castShadow = false;
      const mt = m.material; if (mt && mt.isMeshToonMaterial) { if (!soft.has(mt)) { const c = mt.clone(); c.gradientMap = SOFT_GRAD; soft.set(mt, c); } m.material = soft.get(mt); } }); }
  const rig = { root, body, hips, spine, neck, head, eyes, arms, legs, hoses, face: { fg, ftex, key: null }, S, hipY, legLen, tl };
  return { root, rig, def: d, key };
};

// ---------------- posing ----------------
// arm poses: [shoulder x (fwd +), shoulder z (out +), elbow x (bend +), hand]
const ARMP = {
  down: [0.05, 0.12, 0.15], relax: [0.1, 0.16, 0.35], hips: [0.0, 0.7, 1.9, 1.45], cross: [0.75, 0.12, 2.0, 1.25],
  reach: [1.25, 0.1, 0.2], offer: [0.95, 0.12, 0.6], hold: [0.55, 0.12, 1.3], holdHi: [0.9, 0.05, 1.6],
  wave: [0.2, 2.6, 0.6], point: [1.45, 0.25, 0.05], chest: [0.45, 0.08, 2.1, 1.15], mouth: [0.6, 0.1, 2.4], open: [0.6, 0.55, 0.7],
  clap: [0.95, -0.05, 1.2, 1.0], hug: [1.1, 0.25, 1.0, 0.9], phone: [0.35, 0.3, 2.55, 0.2], count: [0.7, 0.05, 1.5, 0.4], face: [0.75, 0.1, 2.5, 0.7], shake: [0.6, 0.5, 0.9], wipe: [0.5, -0.05, 2.5], pocket: [-0.15, 0.06, 0.6], carry: [0.2, 0.5, 2.6], counter: [0.85, 0.1, 0.9],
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
  r.root.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); r.root.rotation.set((p.rx ?? 0) * D2R, (p.ry ?? 0) * D2R, 0, 'YXZ');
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
