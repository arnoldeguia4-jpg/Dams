// Stone giant: every bone is a cluster of cut-plane polytopes. Can crumble rock by rock.
import { T, V, mat, mesh, scene, rockGeo, ik, rng, sup, mix, clamp } from './engine.js';
import { tree } from './world.js';
const G = { root: new T.Group(), rocks: [] }; export default G; scene.add(G.root);
let sd = 200; const C = ['#878da6', '#4b5071'], C2 = ['#9298b2', '#585d82'];
const rk = (par, p, s, o = {}) => { const m = mesh(rockGeo(sd++, s[0], s[1], s[2], o.n || 15, o.j || .15), mat({ col: C[0], shade: C[1], flat: 1, moss: o.moss ? 1 : 0 }), par); m.position.set(...p); if (o.r) m.rotation.set(...o.r); G.rocks.push(m); m.vol = s[0]; return m; };
const grp = (p) => { const g = new T.Group(); p.add(g); return g; };
const pelvis = grp(G.root), chest = grp(G.root), head = grp(chest); G.head = head; G.chest = chest;
rk(pelvis, [0, 0, 0], [1.5, .95, 1.05]); rk(pelvis, [.55, .75, .35], [.8, .65, .7]); rk(pelvis, [-.6, .8, .3], [.85, .6, .7]); rk(pelvis, [0, 1.0, -.1], [1.2, .8, .9]);
rk(chest, [.05, .55, .35], [1.0, .75, .85]); rk(chest, [-1.0, 1.55, .35], [1.25, 1.1, 1.0]); rk(chest, [1.0, 1.6, .35], [1.25, 1.05, 1.0]); rk(chest, [0, 1.7, -.5], [1.9, 1.5, 1.05], { moss: 1 }); rk(chest, [0, 2.6, -.35], [1.35, .85, .9], { moss: 1 });
for (const s of [-1, 1]) rk(chest, [s * 2.05, 2.25, 0], [1.2, 1.05, 1.15], { moss: 1 });
{ const g = grp(chest); g.position.set(1.7, 3.15, -.35); tree(g, 0, 0, .55, 91, -.1); tree(g, .75, -.4, .4, 92, -.2); G.shr = g; }
head.position.set(0, 2.95, 1.05); rk(head, [0, .75, -.1], [.98, .92, .95], { moss: 1 }); rk(head, [0, .95, .70], [.92, .24, .36], { n: 12 }); rk(head, [.52, .35, .55], [.42, .36, .38]); rk(head, [-.52, .35, .55], [.42, .36, .38]); rk(head, [0, .42, .85], [.23, .30, .28], { n: 11 });
const jaw = grp(head); jaw.position.set(0, .15, 0); rk(jaw, [0, -.18, .52], [.84, .32, .52]); 
const eyeM = mat({ col: '#ffc21a', glow: 1, id: .93 }), eyeR = mat({ col: '#ff2a1f', glow: 1, id: .95 }), dk = mat({ col: '#1a1724', glow: 1, id: .97 }), fang = mat({ col: '#fffbe8', shade: '#cfc5c4', flat: 1 });
G.eyes = [-1, 1].map((s) => { const g = grp(head); g.position.set(s * .37, .68, .82); mesh(sup(.23, .12, .06, 3), dk, g); mesh(sup(.17, .075, .06, 2.5), eyeM, g).position.z = .035; mesh(sup(.05, .06, .05, 2), eyeR, g).position.z = .075; g.rotation.z = s * .22; return g; });
for (const s of [-1, 1]) for (const [x, h] of [[.48, .36], [.2, .2]]) { const c = mesh(new T.ConeGeometry(.095, h, 5), fang, jaw); c.position.set(s * x, .19, .92); }
const bone = (L, list) => { const g = grp(G.root); for (const [y, s, x = 0, z = 0] of list) rk(g, [x, y * L, z], s); return g; };
const AU = 2.5, AF = 2.7, LU = 1.75, LS = 1.75;
const arms = [1, -1].map((s) => { const a = { s, up: bone(AU, [[.28, [.82, .95, .8]], [.72, [.72, .85, .72], .1 * s, .1]]), fo: bone(AF, [[.08, [.78, .7, .78]], [.42, [.95, 1.05, .92]], [.82, [.98, .85, .95]]]), hand: grp(G.root), f: [] }; rk(a.hand, [0, .75, 0], [.92, .85, .55]); for (let i = 0; i < 4; i++) { const f = grp(a.hand); f.position.set((i - 1.5) * .46, 1.35, 0); rk(f, [0, .30, 0], [.25, .42, .28], { n: 11 }); const t = grp(f); t.position.y = .62; rk(t, [0, .28, 0], [.235, .38, .26], { n: 11 }); a.f.push([f, t]); } const th = grp(a.hand); th.position.set(-s * .85, .55, .15); rk(th, [0, .4, 0], [.29, .5, .3], { n: 11 }); a.th = th; return a; });
const legs = [1, -1].map((s) => ({ s, th: bone(LU, [[.35, [.95, 1.05, .95]], [.85, [.85, .8, .85]]]), sh: bone(LS, [[.35, [.9, .95, .9]], [.8, [.95, .75, .95]]]), ft: (() => { const g = grp(G.root); rk(g, [0, .38, .1], [1.0, .5, 1.1]); rk(g, [-.5, .28, 1.05], [.38, .32, .42], { n: 11 }); rk(g, [.4, .28, 1.1], [.42, .32, .4], { n: 11 }); return g; })() }));
const UP = V(0, 1, 0), basis = (y, zr) => { const Y = y.clone().normalize(), X = Y.clone().cross(zr).normalize(), Z = X.clone().cross(Y); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)); };
export const GD = { x: 0, z: 0, yaw: 0, py: 3.55, pz: 0, lean: .32, twist: 0, side: 0, hp: .1, hy: 0, jaw: .1, L: [4.6, 2.0, 3.2], R: [-4.8, 2.0, 2.6], Lc: .35, Rc: .35, Ld: [.1, -1, .25], Rd: [-.1, -1, .25], Rz: [0, .2, 1], Lz: [0, .2, 1], mouth: 0 };
export const gblend = (a, b, t) => { a = { ...GD, ...a }; b = { ...GD, ...b }; const o = {}; for (const k in b) o[k] = Array.isArray(b[k]) ? b[k].map((v, i) => mix(a[k][i], v, t)) : mix(a[k], b[k], t); return o; };
G.set = (p) => {
  p = { ...GD, ...p }; G.root.visible = true; G.root.position.set(p.x, 0, p.z); G.root.rotation.y = p.yaw; for (const m of G.rocks) { m.matrixAutoUpdate = true; m.visible = true; } head.visible = true; G.shr.visible = true; for (const e of G.eyes) e.visible = true;
  pelvis.position.set(0, p.py, p.pz); pelvis.rotation.set(p.lean * .4, p.twist * .4, 0); chest.position.set(0, p.py + 1.05, p.pz + .15); chest.rotation.set(p.lean, p.twist, p.side, 'YXZ'); chest.updateMatrix(); head.rotation.set(p.hp - p.lean * .6, p.hy, 0, 'YXZ'); jaw.rotation.x = p.jaw;
  for (const a of arms) { const q = a.s > 0 ? 'L' : 'R', sh = V(a.s * 2.25, 2.05, .15).applyMatrix4(chest.matrix), k = ik(sh, V(...p[q]), AU, AF, V(a.s * 1, .5, -.6)); a.up.position.copy(sh); a.up.quaternion.copy(basis(k.mid.clone().sub(sh), V(0, .1, 1))); a.fo.position.copy(k.mid); a.fo.quaternion.copy(basis(k.end.clone().sub(k.mid), V(0, .3, 1))); a.hand.position.copy(k.end); a.hand.quaternion.copy(basis(V(...p[q + 'd']), V(...(p[q + 'z'] || [0, .2, 1])))); const c = p[q + 'c']; for (const [f, t] of a.f) { f.rotation.x = c * 1.55; t.rotation.x = c * 1.6; } a.th.rotation.set(c * .7, 0, a.s * mix(.75, -.55, c)); }
  for (const l of legs) { const hip = V(l.s * .95, p.py - .25, p.pz), an = V(l.s * 1.55, .75, 0), k = ik(hip, an, LU, LS, V(l.s * .5, 0, 1)); l.th.position.copy(hip); l.th.quaternion.copy(basis(k.mid.clone().sub(hip), V(0, 0, 1))); l.sh.position.copy(k.mid); l.sh.quaternion.copy(basis(an.clone().sub(k.mid), V(0, 0, 1))); l.ft.position.set(l.s * 1.55, 0, 0); l.ft.rotation.y = l.s * .22; }
  G.root.updateMatrixWorld(true);
};
G.armR = [arms[1].up, arms[1].fo]; G.at = (o, x, y, z) => V(x, y, z).applyMatrix4(o.matrixWorld);
const m4 = new T.Matrix4(), P = V(0, 0, 0), Q = new T.Quaternion(), S = V(0, 0, 0), dq = new T.Quaternion();
G.crumble = (t, headGone = true) => { // t seconds after impact, top falls first
  if (headGone) { head.visible = false; } const q = rng(4); for (const m of G.rocks) { const a = q(), b = q(), c = q(); m.matrixWorld.decompose(P, Q, S); const y0 = P.y, d = .25 + (9.5 - y0) * .10 + a * .25, tt = t - d; if (y0 > 6) G.shr.visible = t < .3; if (tt <= 0) { P.x += .02 * Math.sin(t * 60 + a * 9); } else { const fl = m.vol * .55, g = 7.5, T0 = Math.sqrt(2 * Math.max(0, y0 - fl) / g), u = Math.min(tt, T0); P.y = Math.max(fl, y0 - .5 * g * u * u); const h = Math.min(u, T0); const an = Math.atan2(P.z, P.x) + (b - .5); P.x += Math.cos(an) * h * (.6 + c * 1.6); P.z += Math.sin(an) * h * (.5 + c * 1.2); dq.setFromAxisAngle(V(b - .5, a - .5, c - .5).normalize(), h * (1 + a * 1.6)); Q.premultiply(dq); P.z = Math.min(P.z, 7.6 + a * .6); if (tt > T0) { const e = tt - T0; P.y += .18 * Math.abs(Math.sin(e * 9)) * Math.exp(-e * 6); } }
    m4.compose(P, Q, S); m.matrix.copy(m.parent.matrixWorld).invert().multiply(m4); m.matrixAutoUpdate = false; }
};
G.hide = () => { G.root.visible = false; }; G.hide();
