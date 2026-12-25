// Three realistic sets: CITY STREET (origin, street runs into -z), PARK (x +300), LIVING ROOM (x -300).
import { THREE, scene, pbr, box, cyl, sph, plane, rbox, group } from './engine.js';
import * as T from './tex.js';

export const SET = { street: [0, 0, 0], park: [300, 0, 0], room: [-300, 0, 0] };

// ---------------- shared props ----------------
const leafMats = {};
const leafMat = (key, tint) => { if (leafMats[key]) return leafMats[key]; const map = T.leafCard(key, tint, key.length * 7 + 3);
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }); const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide });
  return (leafMats[key] = { m, d }); };
const barkMat = pbr('#ffffff', T.bark(), { rep: [2, 3], ns: 1.5 });
export const tree = (x, z, o = {}) => {
  const R = T.rnd(o.seed || Math.round(x * 13 + z * 7) + 99), h = o.h || 6 + R() * 3, g = group({ x, z, y: o.y || 0, parent: o.parent });
  cyl(0.12 * h / 7, 0.24 * h / 7, h * 0.62, barkMat, { y: h * 0.31, parent: g, seg: 12 });
  const blobs = []; const nb = o.blobs || 7;
  for (let i = 0; i < nb; i++) { const a = R() * Math.PI * 2, r = (i === 0 ? 0 : 0.6 + R() * 1.2) * h / 7, y = h * (0.62 + R() * 0.3), b = [Math.cos(a) * r, y, Math.sin(a) * r, (1.1 + R() * 0.8) * h / 7]; blobs.push(b);
    if (i) { const br = cyl(0.03, 0.08, Math.hypot(r, y - h * 0.5), barkMat, { parent: g, seg: 6 }); br.position.set(b[0] / 2, (y + h * 0.5) / 2, b[2] / 2); br.lookAt(g.localToWorld(new THREE.Vector3(b[0], y, b[2]))); br.rotateX(Math.PI / 2); } }
  const per = o.cards || 70, n = blobs.length * per, L = leafMat(o.leaf || 'leaf', o.tint || [70, 104, 40]);
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), L.m, n); im.customDepthMaterial = L.d; im.castShadow = true; im.receiveShadow = true;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color(); let i = 0;
  for (const [bx, by, bz, br] of blobs) for (let k = 0; k < per; k++) {
    const u = R() * 2 - 1, th = R() * Math.PI * 2, rr = Math.cbrt(R()) * br, sq = Math.sqrt(1 - u * u);
    p.set(bx + rr * sq * Math.cos(th), by + rr * u * 0.75, bz + rr * sq * Math.sin(th)); e.set(R() * 6.3, R() * 6.3, R() * 6.3); q.setFromEuler(e); const sz = (0.7 + R() * 0.6) * h / 7; s.set(sz, sz, sz);
    M.compose(p, q, s); im.setMatrixAt(i, M); const sh = 0.55 + 0.45 * ((p.y - by + br) / (2 * br)) + 0.1 * R(); im.setColorAt(i, c.setRGB(sh, sh, sh)); i++;
  }
  g.add(im); return g;
};
const metal = pbr('#2a2c30', null, { roughness: 0.45, metalness: 0.8 });
export const lamp = (x, z, parent, ry = 0) => { const g = group({ x, z, parent, ry }); cyl(0.06, 0.09, 5, metal, { y: 2.5, parent: g, seg: 12 }); cyl(0.12, 0.14, 0.4, metal, { y: 0.2, parent: g });
  box(0.9, 0.06, 0.06, metal, { x: 0.42, y: 4.95, parent: g }); const head = rbox(0.5, 0.12, 0.24, 0.04, metal, { x: 0.82, y: 4.9, parent: g });
  box(0.4, 0.02, 0.18, pbr('#fff4d8', null, { extra: { emissive: '#ffe2a8', emissiveIntensity: 0.4 } }), { x: 0.82, y: 4.83, parent: g, cast: false }); return g; };
export const CARS = [];
export const car = (x, z, color, ry = 0, parent) => { const g = group({ x, z, ry, parent }); CARS.push(g); const paint = pbr(color, null, { roughness: 0.28, metalness: 0.55, extra: { envMapIntensity: 1.4 } });
  const glass = pbr('#1a2028', null, { roughness: 0.05, metalness: 0.9 }), tyre = pbr('#18181a', null, { roughness: 0.9 }), rim = pbr('#b8bcc2', null, { roughness: 0.3, metalness: 1 });
  rbox(4.3, 0.72, 1.8, 0.18, paint, { y: 0.62, parent: g }); rbox(2.3, 0.6, 1.62, 0.2, glass, { x: -0.25, y: 1.2, parent: g }); rbox(2.2, 0.06, 1.55, 0.03, paint, { x: -0.25, y: 1.5, parent: g });
  for (const [dx, dz] of [[1.35, 0.82], [-1.35, 0.82], [1.35, -0.82], [-1.35, -0.82]]) { cyl(0.34, 0.34, 0.24, tyre, { x: dx, y: 0.34, z: dz, rx: Math.PI / 2, parent: g }); cyl(0.2, 0.2, 0.25, rim, { x: dx, y: 0.34, z: dz, rx: Math.PI / 2, parent: g }); }
  for (const s of [-1, 1]) { box(0.04, 0.12, 0.3, pbr('#fff8e8', null, { extra: { emissive: '#fff2d0', emissiveIntensity: 0.3 } }), { x: 2.14, y: 0.75, z: s * 0.6, parent: g }); box(0.04, 0.1, 0.3, pbr('#a01010', null, { roughness: 0.3 }), { x: -2.14, y: 0.78, z: s * 0.6, parent: g }); }
  return g; };
const bench = (x, z, ry, parent) => { const g = group({ x, z, ry, parent }); const wood = pbr('#ffffff', T.planks('bench', '#8a5a36', 7), { rep: [0.3, 0.3] });
  for (let i = 0; i < 3; i++) box(1.8, 0.04, 0.12, wood, { y: 0.45, z: -0.16 + i * 0.16, parent: g }); for (let i = 0; i < 2; i++) box(1.8, 0.1, 0.03, wood, { y: 0.62 + i * 0.16, z: -0.26, rx: -0.15, parent: g });
  for (const s of [-0.8, 0.8]) { box(0.05, 0.45, 0.5, metal, { x: s, y: 0.22, parent: g }); box(0.05, 0.42, 0.05, metal, { x: s, y: 0.7, z: -0.26, parent: g }); } return g; };

// ---------------- CITY STREET ----------------
const buildStreet = () => {
  const G = group({ x: SET.street[0] });
  plane(8, 220, pbr('#ffffff', T.asphalt(), { rep: [2, 55], ns: 0.8 }), { rx: -Math.PI / 2, z: -80, parent: G, cast: false });
  const lineM = pbr('#e8e4d6', null, { roughness: 0.7 }), yel = pbr('#e0b030', null, { roughness: 0.7 });
  for (let i = 0; i < 40; i++) plane(0.15, 3, lineM, { rx: -Math.PI / 2, z: 18 - i * 6, y: 0.004, parent: G, cast: false });
  for (const s of [-1, 1]) plane(0.12, 220, yel, { rx: -Math.PI / 2, x: s * 3.7, y: 0.004, z: -80, parent: G, cast: false });
  for (let i = 0; i < 8; i++) plane(0.5, 3.2, lineM, { rx: -Math.PI / 2, x: -3.1 + i * 0.9, z: -1.8, ry: 0, y: 0.005, parent: G, cast: false });
  const curb = pbr('#ffffff', T.pavers(), { rep: [0.2, 30] }), walk = pbr('#ffffff', T.pavers(), { rep: [1.5, 110] });
  for (const s of [-1, 1]) { box(3.2, 0.15, 220, walk, { x: s * 5.6, y: 0.075, z: -80, parent: G }); box(0.22, 0.16, 220, pbr('#b8b4ac', null, { roughness: 0.85 }), { x: s * 4.08, y: 0.08, z: -80, parent: G }); }
  // building rows
  const R = T.rnd(7), facades = [['b1', '#9a4a34', '#c0b6a6'], ['b2', '#7a3a2a', '#a89e90'], ['b3', '#a86a48', '#d0c8b8']];
  const pfs = [['p1', '#d9cdb4'], ['p2', '#c9b6a0'], ['p3', '#b8c4c8'], ['p4', '#e0d2b0']];
  for (const s of [-1, 1]) { let z = 22, i = 0;
    while (z > -190) { const w = 9 + Math.floor(R() * 3) * 4.5, h = 10.5 + Math.floor(R() * 4) * 3.5, brick = R() > 0.45;
      const fm = brick ? (() => { const [k, b, m] = facades[i % 3]; return pbr('#ffffff', T.facade(k, b, m, 3, 2, i + 2), { rep: [w / 9, h / 7], ns: 1 }); })() : (() => { const [k, b] = pfs[i % 4]; return pbr('#ffffff', T.plasterFacade(k, b, 3, 2, i + 9), { rep: [w / 9, h / 7] }); })();
      const roof = pbr('#5a5650', null, { roughness: 0.9 }); const d = 12, bx = s * (7.2 + d / 2);
      const mats = [fm, fm, roof, roof, fm, fm]; box(d, h, w, mats, { x: bx, y: h / 2, z: z - w / 2, parent: G });
      box(d + 0.5, 0.5, w + 0.2, pbr('#cfc8ba', null, { roughness: 0.8 }), { x: bx - s * 0.25, y: h + 0.25, z: z - w / 2, parent: G });
      // ground floor shopfront: dark glass + awning
      box(0.12, 3.0, w - 0.6, pbr('#ffffff', T.shop('s' + (i % 4), ['#7a2a2a', '#2a4a3a', '#2a3a5a', '#8a6a2a'][i % 4], i), { rep: [Math.round((w - 0.6) / 4.5), 1], ns: 1, extra: { envMapIntensity: 1.2 } }), { x: s * 7.15, y: 1.5, z: z - w / 2, parent: G, cast: false });
      if (R() > 0.4) { const aw = box(1.4, 0.08, w - 1, pbr(['#7a2a2a', '#2a4a3a', '#2a3a5a', '#8a6a2a'][i % 4], null, { roughness: 0.9 }), { x: s * 6.5, y: 3.3, z: z - w / 2, rz: s * 0.25, parent: G }); }
      z -= w + 0.05; i++; }
  }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { if ((i + (s > 0 ? 1 : 0)) % 2) lamp(s * 4.5, 10 - i * 18, G, s > 0 ? Math.PI : 0); else tree(s * 5.4, 4 - i * 18, { h: 6.5, parent: G, seed: i * 5 + s + 50, cards: 60 }); }
  car(-2, -14, '#8a1c1c', Math.PI / 2, G); car(2, -30, '#d8d8d4', -Math.PI / 2, G); car(-2.2, -48, '#1e3a6a', Math.PI / 2, G); car(2.1, -70, '#2a2a2c', -Math.PI / 2, G); car(-2, -95, '#c8b890', Math.PI / 2, G);
  // traffic light
  const tl = group({ x: -4.3, z: -3.6, parent: G }); cyl(0.07, 0.07, 3.4, metal, { y: 1.7, parent: tl }); const hd = box(0.32, 0.9, 0.3, pbr('#1e2022', null, { roughness: 0.5 }), { y: 3.6, parent: tl });
  for (const [k, c, on] of [[0, '#ff3020', 0], [1, '#ffb020', 0], [2, '#30ff70', 1]]) sph(0.09, pbr(c, null, { extra: { emissive: c, emissiveIntensity: on ? 3 : 0.05 } }), { x: 0, y: 3.88 - k * 0.28, z: 0.16, parent: tl, cast: false });
};

// ---------------- PARK ----------------
export const parkH = (x, z) => { const u = x / 300 + 10, v = z / 300 + 10; const d = Math.hypot(x, z); return (T.fbm(u % 1, v % 1, 3, 4, 5) - 0.5) * 6 * Math.min(1, Math.max(0, (d - 14) / 40)) + Math.max(0, (-z - 80) * 0.15); };
const pathX = (z) => 1.2 * Math.sin(z * 0.08) - 0.5;
const buildPark = () => {
  const [ox] = SET.park, G = group({ x: ox });
  const geo = new THREE.PlaneGeometry(400, 400, 160, 160); geo.rotateX(-Math.PI / 2); const pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, parkH(pa.getX(i), pa.getZ(i))); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, pbr('#ffffff', T.grass(), { rep: [90, 90], ns: 0.8 })); ground.receiveShadow = true; G.add(ground);
  // dirt path ribbon
  const pts = [], uvs = [], idx = []; let n = 0;
  for (let z = 30; z > -70; z -= 0.5) { const x = pathX(z); for (const s of [-1, 1]) { const xx = x + s * 1.1; pts.push(xx, parkH(xx, z) + 0.02, z); uvs.push(s > 0 ? 1 : 0, (30 - z) / 2.2); } if (n) idx.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n - 1, 2 * n + 1, 2 * n); n++; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); pg.setIndex(idx); pg.computeVertexNormals();
  const pm = pbr('#ffffff', T.dirt(), { rep: [1, 1], ns: 1 }); const path = new THREE.Mesh(pg, pm); path.receiveShadow = true; G.add(path);
  // grass blades near the action
  const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.014, 0, 0, 0.014, 0, 0, 0.001, 1, 0.03], 3)); blade.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  const NB = 180000, bm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide }); const im = new THREE.InstancedMesh(blade, bm, NB); im.receiveShadow = true;
  const R = T.rnd(17), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); let k = 0;
  while (k < NB) { const x = (R() - 0.5) * 30, z = 14 - R() * 40; const dp = Math.abs(x - pathX(z)); if (dp < 1.05 + R() * 0.25) continue; const edge = Math.min(1, (15 - Math.abs(x)) / 5, (z + 26) / 8, (14 - z) / 3), hgt = (0.04 + R() * 0.08) * Math.max(0.05, edge) * Math.min(1, (dp - 1) * 2);
    e.set((R() - 0.5) * 0.6, R() * 6.3, (R() - 0.5) * 0.6); q.setFromEuler(e); M.compose(new THREE.Vector3(x, parkH(x, z), z), q, new THREE.Vector3(1, hgt, 1)); im.setMatrixAt(k, M);
    const t = R(); im.setColorAt(k, c.setRGB(0.09 + 0.08 * t, 0.17 + 0.1 * t, 0.035 + 0.025 * t)); k++; }
  G.add(im);
  const TR = T.rnd(3);
  for (let i = 0; i < 26; i++) { let x, z; do { x = (TR() - 0.5) * 70; z = 10 - TR() * 90; } while (Math.abs(x - pathX(z)) < 4 || (Math.abs(x) < 6 && z > -8));
    tree(x, z, { y: parkH(x, z) - 0.1, h: 7 + TR() * 5, parent: G, seed: i + 300, blobs: 8, cards: 80, leaf: i % 3 ? 'leaf' : 'leaf2', tint: i % 3 ? [70, 104, 40] : [96, 120, 44] }); }
  bench(3.2, -4, -Math.PI / 2 + 0.1, G); bench(-3.4, -22, Math.PI / 2, G); lamp(2.6, -12, G, Math.PI); lamp(-2.6, -30, G);
  // distant tree line
  for (let i = 0; i < 40; i++) { const x = -150 + i * 7.5 + TR() * 3, z = -110 - TR() * 30; tree(x, z, { y: parkH(x, z) - 0.2, h: 12 + TR() * 6, parent: G, seed: i + 900, blobs: 5, cards: 40 }); }
};

// ---------------- LIVING ROOM ----------------
const buildRoom = () => {
  const [ox] = SET.room, G = group({ x: ox }), W = 7, D = 6, Hh = 3;
  const floor = pbr('#ffffff', T.planks('oak', '#a2724a', 61), { rep: [3.5, 3.5], ns: 0.6 }), wall = pbr('#ffffff', T.plaster('wall', '#e6dccb', 71), { rep: [3, 1.5], ns: 0.4 });
  box(W, 0.1, D, floor, { y: -0.05, parent: G }); box(W, 0.1, D, pbr('#f0ece4', null, { roughness: 0.95 }), { y: Hh + 0.05, parent: G });
  // back wall with a window opening (x -1.2..1.2, y 0.9..2.5)
  const bz = -D / 2; box(W / 2 - 1.2, Hh, 0.2, wall, { x: -(W / 2 + 1.2) / 2, y: Hh / 2, z: bz, parent: G }); box(W / 2 - 1.2, Hh, 0.2, wall, { x: (W / 2 + 1.2) / 2, y: Hh / 2, z: bz, parent: G });
  box(2.4, 0.9, 0.2, wall, { y: 0.45, z: bz, parent: G }); box(2.4, Hh - 2.5, 0.2, wall, { y: 2.5 + (Hh - 2.5) / 2, z: bz, parent: G });
  const frame = pbr('#f4f2ee', null, { roughness: 0.5 }); for (const x of [-1.2, 0, 1.2]) box(0.07, 1.6, 0.14, frame, { x, y: 1.7, z: bz, parent: G }); for (const y of [0.9, 1.7, 2.5]) box(2.44, 0.07, 0.14, frame, { y, z: bz, parent: G });
  box(2.6, 0.05, 0.3, frame, { y: 0.88, z: bz + 0.12, parent: G });
  for (const s of [-1, 1]) box(0.2, Hh, D, wall, { x: s * W / 2, y: Hh / 2, parent: G });
  const base = pbr('#f4f2ee', null, { roughness: 0.6 }); box(W, 0.12, 0.03, base, { y: 0.06, z: bz + 0.11, parent: G }); for (const s of [-1, 1]) box(0.03, 0.12, D, base, { x: s * (W / 2 - 0.11), y: 0.06, parent: G });
  // curtains
  for (const s of [-1, 1]) { const cm = pbr('#ffffff', T.fabric('curtain', '#b89a6a', 5), { rep: [4, 4] }); for (let i = 0; i < 6; i++) cyl(0.07, 0.09, 2.3, cm, { x: s * (1.35 + i * 0.09), y: 1.55, z: bz + 0.2, seg: 10, parent: G }); }
  // outside: a garden seen through the window
  plane(80, 40, pbr('#ffffff', T.grass(), { rep: [20, 10] }), { rx: -Math.PI / 2, z: bz - 20, y: -0.3, parent: G, cast: false });
  for (let i = 0; i < 6; i++) tree(-6 + i * 2.6, bz - 7 - (i % 2) * 4, { h: 6 + (i % 3), parent: G, seed: 700 + i, cards: 50 });
  // rug, sofa, coffee table, lamp, shelf, plant, frames
  plane(3.2, 2.2, pbr('#ffffff', T.rug(), { ns: 0.5 }), { rx: -Math.PI / 2, y: 0.006, z: 0.3, parent: G, cast: false });
  const sofaM = pbr('#ffffff', T.fabric('sofa', '#4a5a6c', 81), { rep: [3, 3] }), sofa = group({ x: -2.3, z: 0.2, ry: Math.PI / 2, parent: G });
  rbox(2.3, 0.42, 0.95, 0.08, sofaM, { y: 0.3, parent: sofa }); rbox(2.3, 0.6, 0.25, 0.1, sofaM, { y: 0.72, z: -0.38, parent: sofa });
  for (const s of [-1, 1]) rbox(0.24, 0.62, 0.95, 0.09, sofaM, { x: s * 1.1, y: 0.42, parent: sofa }); for (const s of [-1, 1]) rbox(0.95, 0.16, 0.75, 0.07, sofaM, { x: s * 0.48, y: 0.58, z: 0.05, parent: sofa });
  rbox(0.4, 0.38, 0.14, 0.06, pbr('#ffffff', T.fabric('pillow', '#c9a24a', 4), { rep: [2, 2] }), { x: 0.75, y: 0.78, z: -0.22, rx: -0.2, parent: sofa });
  const wood = pbr('#ffffff', T.planks('walnut', '#5a3a26', 64), { rep: [0.5, 0.5], ns: 0.4 });
  rbox(1.2, 0.05, 0.65, 0.02, wood, { x: -0.6, y: 0.42, z: 0.3, parent: G }); for (const [dx, dz] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) box(0.05, 0.4, 0.05, wood, { x: -0.6 + dx, y: 0.2, z: 0.3 + dz, parent: G });
  cyl(0.05, 0.04, 0.11, pbr('#e8e2d8', null, { roughness: 0.3 }), { x: -0.4, y: 0.5, z: 0.4, parent: G }); box(0.3, 0.03, 0.22, pbr('#8a2a2a', null, { roughness: 0.7 }), { x: -0.8, y: 0.46, z: 0.25, ry: 0.3, parent: G });
  const fl = group({ x: -2.9, z: -1.7, parent: G }); cyl(0.16, 0.18, 0.03, metal, { y: 0.015, parent: fl }); cyl(0.015, 0.015, 1.55, metal, { y: 0.8, parent: fl });
  cyl(0.18, 0.25, 0.32, pbr('#f2e8d2', null, { roughness: 0.9, extra: { emissive: '#ffd8a0', emissiveIntensity: 0.6, side: THREE.DoubleSide } }), { y: 1.65, open: true, parent: fl, cast: false });
  const bulb = new THREE.PointLight('#ffcf90', 6, 9, 2); bulb.position.set(0, 1.6, 0); bulb.castShadow = true; bulb.shadow.mapSize.set(1024, 1024); bulb.shadow.bias = -0.002; fl.add(bulb);
  const sh = group({ x: 2.9, z: -1.2, ry: -Math.PI / 2, parent: G }); for (let i = 0; i < 5; i++) box(1.6, 0.04, 0.35, wood, { y: 0.02 + i * 0.48, parent: sh }); for (const s of [-1, 1]) box(0.04, 1.98, 0.35, wood, { x: s * 0.8, y: 0.99, parent: sh });
  const BR = T.rnd(77), bc = ['#7a2a2a', '#2a4a6a', '#d8c8a0', '#3a5a3a', '#8a6a3a', '#1e1e22', '#b85a2a'];
  for (let r = 0; r < 4; r++) { let x = -0.74; while (x < 0.7) { const w = 0.03 + BR() * 0.04, h = 0.24 + BR() * 0.16; if (BR() > 0.15) box(w, h, 0.22 + BR() * 0.06, pbr(bc[Math.floor(BR() * 7)], null, { roughness: 0.75 }), { x: x + w / 2, y: 0.04 + r * 0.48 + h / 2, parent: sh }); x += w + 0.005; } }
  const pot = group({ x: 2.6, z: -2.4, parent: G }); cyl(0.2, 0.15, 0.38, pbr('#b8643a', null, { roughness: 0.85 }), { y: 0.19, parent: pot }); tree(0, 0, { h: 1.5, parent: pot, y: 0.2, seed: 41, blobs: 4, cards: 45, leaf: 'plant', tint: [52, 96, 40] });
  for (const [x, y, w, h, c] of [[-1.9, 1.9, 0.6, 0.8, '#3a5a7a'], [-2.6, 1.7, 0.4, 0.5, '#a86a3a']]) { const fr = box(w, h, 0.03, pbr('#1e1e20', null, { roughness: 0.4 }), { x, y, z: bz + 0.12, parent: G }); box(w - 0.08, h - 0.08, 0.01, pbr(c, null, { roughness: 0.6 }), { x, y, z: bz + 0.14, parent: G, cast: false }); }
};

export const build = () => { buildStreet(); buildPark(); buildRoom(); };

// ---------------- HOSPITAL ROOM (x -600) + paper cranes ----------------
SET.hosp = [-600, 0, 0];
/** origami crane, ~len metres nose to tail, built from flat paper facets */
export const craneGeo = (() => { const g = new THREE.BufferGeometry(), P = [], add = (...t) => P.push(...t.flat());
  const nose = [0.5, 0.32, 0], neck = [0.12, 0.02, 0], tail = [-0.5, 0.3, 0], tailB = [-0.12, 0.02, 0], top = [0, 0.18, 0], bot = [0, -0.12, 0], wl = [-0.05, 0.2, 0.55], wr = [-0.05, 0.2, -0.55];
  add(neck, nose, [0.16, 0.06, 0.04]); add(neck, [0.16, 0.06, -0.04], nose); add(tailB, [-0.16, 0.06, 0.04], tail); add(tailB, tail, [-0.16, 0.06, -0.04]);
  add(nose, [0.5, 0.32, 0], [0.46, 0.27, 0.0]); add([0.5, 0.32, 0], [0.56, 0.26, 0], [0.47, 0.28, 0]); // head fold
  add(bot, neck, top); add(bot, top, tailB); add(bot, tailB, top); add(bot, top, neck); // body diamond (both sides)
  add([0.1, 0.12, 0], wl, [-0.12, 0.12, 0]); add([0.1, 0.12, 0], [-0.12, 0.12, 0], wr); // wings
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; })();
export const craneMats = ['#f2ece0', '#e86a6a', '#f2c94c', '#6ab0e8', '#8ad09a', '#c89ae8', '#f29ac0'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide, flatShading: true }));
export const crane = (len, mat, o = {}) => { const m = new THREE.Mesh(craneGeo, mat); m.scale.setScalar(len); m.castShadow = true; m.receiveShadow = true; if (o.parent) o.parent.add(m); else scene.add(m); return m; };
const screenTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#04140c'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(40,120,70,0.35)'; g.lineWidth = 1; for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = '#4dff8a'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= 512; x += 2) { const p = x % 128, y = p > 50 && p < 56 ? 60 : p > 56 && p < 62 ? 200 : p > 62 && p < 68 ? 110 : p > 80 && p < 96 ? 120 - 14 * Math.sin((p - 80) / 16 * Math.PI) : 120; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
export const HOSP = {};
const buildHosp = () => {
  const [ox] = SET.hosp, G = group({ x: ox }), W = 7, D = 6, Hh = 3; HOSP.G = G;
  const floor = pbr('#ffffff', T.pavers(), { rep: [5, 5], ns: 0.3, extra: { color: '#d8e2dc', roughness: 0.35 } });
  const wallM = pbr('#ffffff', T.plaster('hosp', '#cfe0d8', 73), { rep: [3, 1.5], ns: 0.3 });
  box(W, 0.1, D, floor, { y: -0.05, parent: G }); box(W, 0.1, D, pbr('#f2f4f2', null, { roughness: 0.95 }), { y: Hh + 0.05, parent: G });
  const bz = -D / 2; box(W / 2 - 1.3, Hh, 0.2, wallM, { x: -(W / 2 + 1.3) / 2, y: Hh / 2, z: bz, parent: G }); box(W / 2 - 1.3, Hh, 0.2, wallM, { x: (W / 2 + 1.3) / 2, y: Hh / 2, z: bz, parent: G });
  box(2.6, 0.95, 0.2, wallM, { y: 0.475, z: bz, parent: G }); box(2.6, Hh - 2.45, 0.2, wallM, { y: 2.45 + (Hh - 2.45) / 2, z: bz, parent: G });
  const fr = pbr('#e8ecec', null, { roughness: 0.4, metalness: 0.3 }); for (const x of [-1.3, 0, 1.3]) box(0.06, 1.5, 0.14, fr, { x, y: 1.7, z: bz, parent: G }); for (const y of [0.95, 2.45]) box(2.66, 0.06, 0.14, fr, { y, z: bz, parent: G });
  for (const s of [-1, 1]) box(0.2, Hh, D, wallM, { x: s * W / 2, y: Hh / 2, parent: G });
  box(W, 0.9, 0.04, pbr('#a8c4b8', null, { roughness: 0.6 }), { y: 0.45, z: bz + 0.12, parent: G, cast: false }); // wainscot
  // outside: city lights / trees through the window
  plane(80, 40, pbr('#ffffff', T.grass(), { rep: [20, 10] }), { rx: -Math.PI / 2, z: bz - 20, y: -4, parent: G, cast: false });
  for (let i = 0; i < 6; i++) tree(-9 + i * 3.6, bz - 16 - (i % 2) * 5, { y: -4, h: 10, parent: G, seed: 800 + i, cards: 50 });
  // ceiling light panel
  box(1.2, 0.04, 0.6, pbr('#ffffff', null, { extra: { emissive: '#f4fbff', emissiveIntensity: 1.2 } }), { y: Hh - 0.02, z: 0.3, parent: G, cast: false });
  HOSP.ceil = new THREE.RectAreaLight ? null : null; HOSP.lamp = new THREE.PointLight('#eef6ff', 3, 9, 2); HOSP.lamp.position.set(0, Hh - 0.3, 0.3); G.add(HOSP.lamp);
  HOSP.warm = new THREE.PointLight('#ffc888', 0, 8, 1.6); HOSP.warm.position.set(1.2, 1.5, -0.2); HOSP.warm.castShadow = true; HOSP.warm.shadow.mapSize.set(1024, 1024); HOSP.warm.shadow.bias = -0.002; G.add(HOSP.warm);
  // bed along x, head at -x
  const bed = group({ x: -0.2, z: -1.0, parent: G }); HOSP.bed = bed;
  const steel = pbr('#c8ccd0', null, { roughness: 0.3, metalness: 0.9 }), sheet = pbr('#ffffff', T.fabric('sheet', '#eef2f4', 3), { rep: [3, 3] });
  for (const [dx, dz] of [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]]) cyl(0.025, 0.025, 0.55, steel, { x: dx, y: 0.3, z: dz, parent: bed, seg: 10 });
  box(2.1, 0.08, 0.95, steel, { y: 0.55, parent: bed }); rbox(2.0, 0.16, 0.9, 0.05, sheet, { y: 0.66, parent: bed });
  rbox(0.08, 0.9, 0.95, 0.03, pbr('#e4e8ea', null, { roughness: 0.4 }), { x: -1.08, y: 0.85, parent: bed }); rbox(0.08, 0.55, 0.95, 0.03, pbr('#e4e8ea', null, { roughness: 0.4 }), { x: 1.08, y: 0.7, parent: bed });
  rbox(0.5, 0.14, 0.62, 0.06, sheet, { x: -0.78, y: 0.82, rz: -0.5, parent: bed });
  HOSP.blanket = rbox(1.25, 0.1, 1.0, 0.05, pbr('#ffffff', T.fabric('blanket', '#9cc4dc', 9), { rep: [4, 4] }), { x: 0.42, y: 0.8, parent: bed });
  box(1.2, 0.04, 0.03, steel, { x: 0.2, y: 0.92, z: 0.48, parent: bed }); for (const x of [-0.35, 0.75]) cyl(0.015, 0.015, 0.2, steel, { x, y: 0.82, z: 0.48, parent: bed, seg: 8 });
  // IV pole + monitor
  const iv = group({ x: -1.7, z: -1.6, parent: G }); cyl(0.015, 0.015, 2, steel, { y: 1, parent: iv, seg: 8 }); cyl(0.25, 0.25, 0.03, steel, { y: 0.02, parent: iv });
  rbox(0.16, 0.24, 0.05, 0.03, pbr('#e8f4ff', null, { roughness: 0.1, extra: { transparent: true, opacity: 0.8 } }), { x: 0.08, y: 1.82, parent: iv }); cyl(0.004, 0.004, 1.2, pbr('#e8f4ff', null, { roughness: 0.2 }), { x: 0.2, y: 1.2, rz: 0.35, parent: iv, seg: 6 });
  const mon = group({ x: -1.95, z: -2.3, parent: G }); box(0.08, 1.2, 0.08, steel, { y: 0.6, parent: mon }); rbox(0.62, 0.42, 0.14, 0.03, pbr('#2a2e32', null, { roughness: 0.4 }), { y: 1.42, parent: mon, ry: 0.4 });
  HOSP.screen = plane(0.54, 0.32, new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }), { x: 0.03, y: 1.42, z: 0.075, ry: 0.4, parent: mon, cast: false }); HOSP.screen.position.x = Math.sin(0.4) * 0.075; HOSP.screen.position.z = Math.cos(0.4) * 0.075;
  const glow = new THREE.PointLight('#40ff90', 0.6, 2.5, 2); glow.position.set(0.2, 1.42, 0.4); mon.add(glow); HOSP.screenTex = screenTex;
  // bedside table with paper and a jar of cranes
  const tb = group({ x: 1.45, z: -1.5, parent: G }); const wd = pbr('#ffffff', T.planks('hospwood', '#c8a47a', 66), { rep: [0.4, 0.4] });
  rbox(0.5, 0.65, 0.45, 0.02, wd, { y: 0.33, parent: tb }); cyl(0.09, 0.08, 0.22, pbr('#dff2ff', null, { roughness: 0.05, metalness: 0, extra: { transparent: true, opacity: 0.45 } }), { x: -0.08, y: 0.77, parent: tb });
  for (let i = 0; i < 4; i++) crane(0.09, craneMats[(i + 2) % 7], { parent: tb }).position.set(-0.1 + (i % 2) * 0.04, 0.72 + i * 0.04, (i % 2) * 0.03 - 0.02);
  for (let i = 0; i < 5; i++) box(0.15, 0.002, 0.15, craneMats[i + 1], { x: 0.12, y: 0.66 + i * 0.003, z: 0.05, ry: i * 0.3, parent: tb, cast: false });
  // garlands of hanging cranes across the window (count grows with the story: HOSP.garland list, show n)
  HOSP.garland = []; const R = T.rnd(99);
  for (let s = 0; s < 9; s++) { const x = -1.2 + s * 0.3, top = 2.42; cyl(0.002, 0.002, 1.35, pbr('#f4f0e8', null, {}), { x, y: top - 0.67, z: bz + 0.25, parent: G, seg: 4, cast: false });
    for (let k = 0; k < 11; k++) { const c = crane(0.1, craneMats[Math.floor(R() * 7)], { parent: G }); c.position.set(x, top - 0.08 - k * 0.12, bz + 0.25); c.rotation.y = R() * 6.3; HOSP.garland.push(c); } }
  // chair
  const ch = group({ x: 0.35, z: -0.05, ry: -Math.PI / 2, parent: G }); HOSP.chair = ch; rbox(0.5, 0.08, 0.5, 0.03, pbr('#5a7a8a', null, { roughness: 0.7 }), { y: 0.46, parent: ch }); rbox(0.5, 0.5, 0.06, 0.03, pbr('#5a7a8a', null, { roughness: 0.7 }), { y: 0.75, z: -0.24, parent: ch });
  for (const [dx, dz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) cyl(0.015, 0.015, 0.45, steel, { x: dx, y: 0.22, z: dz, parent: ch, seg: 8 });
  // door on the right wall with a small window
  box(0.06, 2.1, 1.0, pbr('#b8c8c0', null, { roughness: 0.5 }), { x: W / 2 - 0.12, y: 1.05, z: 1.2, parent: G });
};
const _build = build;
export const buildAll = () => { buildStreet(); };
