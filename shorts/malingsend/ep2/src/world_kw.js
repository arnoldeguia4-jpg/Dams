  // ===================== "KWARENTA" =====================
  // LAKO (the palengke street, fronts face +z): sidewalk z -3.4..0, road z 0..8; the back row at z -3.75:
  //   BIGASAN (x -6.5) with the rice-sack pile at (-5.4, -2.3); the KARINDERYA NI ALING BEBANG (x -1.2): counter (centre z -2.75, top 0.92, 2.6 x 0.6) with the pots,
  //   Bebang behind it at z -3.25 facing +z; the eating table in front (x -1.2, z -1.45, top 0.74, 2.2 x 0.6) with benches at z -1.95 / -0.95 (seat 0.44);
  //   HIPON AT ISDA (x 4.6) with the shrimp tub at (3.4, -2.0); the electric post at (-3.6, -0.35); the mango tree at (7.6, -2.3) with the bench under it
  //   (x 7.6, z -1.55, seat 0.44, sitters face +z); Tatay's sidecar bike (H.kwBike, any set, via w.kwBike = [x, z, ry]). The opposite row at z 8.2.
  { const G = group({ parent: root, x: X.lako }); const K = H.kw = {}; K.G = G;
    const asp = T.asphalt(); asp.repeat.set(9, 2); plane(44, 9, toon('#ffffff', asp), { parent: G, rx: -Math.PI / 2, y: 0.001, z: 4.4 });
    const sw = T.tiles(); sw.repeat.set(14, 2); plane(44, 3.5, toon('#ffffff', sw), { parent: G, rx: -Math.PI / 2, y: 0.003, z: -1.75 }); tbox(44, 0.1, 0.12, toon('#b0a898'), { parent: G, y: 0.05, z: 0.0, cast: false });
    for (let x = -18; x < 20; x += 3) tbox(1.4, 0.004, 0.14, toon('#e8e4d6'), { parent: G, x, y: 0.004, z: 4.2, cast: false });
    const facade = (x, wdt, col, roof, txt, sub, sc, sf) => { const g = group({ parent: G, x, z: -3.75 }); tbox(wdt, 3.6, 0.3, toon('#ffffff', T.wall(col)), { parent: g, y: 1.8, tm: 2 });
      tbox(wdt + 0.3, 0.12, 1.2, toon(roof), { parent: g, y: 3.0, z: 0.5, rx: 0.12 }); const s = plane(wdt * 0.82, 0.46, new THREE.MeshBasicMaterial({ map: sign(txt, sub, wdt * 0.82, 0.46, sc, sf) }), { parent: g, y: 3.35, z: 0.17 }); H.texts.push(s); return g; };
    // BIGASAN
    const bg = facade(-6.5, 4.4, '#e8d8b0', '#7a4a3a', 'BIGASAN', 'NFA • DINORADO • MALAGKIT', '#fbf6e4', '#7a3a1e'); plane(2.2, 2.0, toon('#3a2a22'), { parent: bg, y: 1.0, z: 0.16 });
    for (let k = 0; k < 5; k++) { const b = group({ parent: bg, x: -0.8 + k * 0.4, y: 0.9, z: 0.4 }); tbox(0.36, 0.06, 0.36, toon('#ffffff', T.wood()), { parent: b }); const m = sph(0.15, toon(['#fbfbf4', '#f2ead0', '#e8e0d0', '#fbf6ea', '#d8c8a0'][k]), { parent: b, y: 0.06 }); m.scale.set(1, 0.4, 1); }
    tbox(2.2, 0.86, 0.5, toon('#ffffff', T.wood()), { parent: bg, y: 0.43, z: 0.45 });
    K.sacks = group({ parent: G, x: -5.4, z: -2.3 }); { const m = toon('#ece2c8'), st = toon('#c83a2a'), bl = toon('#2a5aa0');
      for (const [x, y, z, r] of [[-0.3, 0.0, 0, 0.1], [0.3, 0.0, 0.05, -0.08], [0.0, 0.44, 0.02, 0.05], [0.62, 0.0, -0.35, 0.3], [-0.55, 0.0, -0.4, -0.2]]) { const s = group({ parent: K.sacks, x, y, z, ry: r }); tbox(0.56, 0.44, 0.36, m, { parent: s, y: 0.22 }); tbox(0.5, 0.08, 0.37, st, { parent: s, y: 0.26 }); tbox(0.3, 0.05, 0.372, bl, { parent: s, y: 0.16 }); } }
    // KARINDERYA NI ALING BEBANG
    const kr = facade(-1.2, 4.6, '#f6e2b8', '#c8302a', 'KARINDERYA NI ALING BEBANG', 'KANIN • ULAM • SABAW', '#1f6a3a', '#f6f2e4'); K.krSign = H.texts[H.texts.length - 1];
    plane(3.6, 2.1, toon('#4a3428'), { parent: kr, y: 1.05, z: 0.16 }); for (let k = 0; k < 3; k++) tbox(0.9, 0.04, 0.3, toon('#8a5a32'), { parent: kr, x: -1.1 + k * 1.1, y: 1.9, z: 0.3 });
    const awn = ctex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#fbf2e0' : '#1f8a4a'; g.fillRect(x, 0, 32, h); } }); tbox(4.6, 0.04, 1.6, toon('#ffffff', awn), { parent: G, x: -1.2, y: 2.55, z: -2.6, rx: 0.14, cast: false });
    for (const sx of [-2.2, 2.2]) cyl(0.035, 0.035, 2.5, toon('#5a6a74'), { parent: G, x: -1.2 + sx, y: 1.25, z: -1.85 });
    { const c = group({ parent: G, x: -1.2, z: -2.75 }); tbox(2.6, 0.88, 0.6, toon('#ffffff', T.wood()), { parent: c, y: 0.44 }); tbox(2.66, 0.04, 0.66, toon('#e8e4d8'), { parent: c, y: 0.9 });
      K.pots = []; for (let k = 0; k < 5; k++) { const p = mkPot(c, 0.13, '#c8ccd2', ['#8a3a1e', '#e8a030', '#4a7a3a', '#c8582a', '#6a3a1e'][k], false); p.position.set(-1.0 + k * 0.5, 0.92, 0.05); K.pots.push(p); }
      const gl = tbox(2.5, 0.3, 0.02, new THREE.MeshPhongMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.3 }), { parent: c, y: 1.12, z: 0.3, cast: false }); gl.userData.noND = true;
      const rice = group({ parent: c, x: 1.05, y: 0.92, z: -0.15 }); cyl(0.17, 0.15, 0.26, toon('#d8d8d2'), { parent: rice, y: 0.13 }); sph(0.15, toon('#fbfbf6'), { parent: rice, y: 0.26 }).scale.set(1, 0.4, 1); }
    K.eatT = group({ parent: G, x: -1.2, z: -1.45 }); { const wd = toon('#ffffff', T.wood()); tbox(2.2, 0.05, 0.6, toon('#f2e6c8'), { parent: K.eatT, y: 0.74 }); for (const [a, b] of [[-1.0, -0.25], [1.0, -0.25], [-1.0, 0.25], [1.0, 0.25]]) tbox(0.06, 0.72, 0.06, toon('#6a4a2a'), { parent: K.eatT, x: a, z: b, y: 0.36 });
      K.benches = []; for (const z of [-0.5, 0.5]) { const b = group({ parent: K.eatT, z }); tbox(2.2, 0.05, 0.3, wd, { parent: b, y: 0.44 }); for (const sx of [-0.95, 0.95]) tbox(0.06, 0.44, 0.26, toon('#5a3a1e'), { parent: b, x: sx, y: 0.22 }); K.benches.push(b); }
      K.meals = []; for (const x of [-0.75, -0.25, 0.3, 0.8]) for (const z of [-0.16, 0.16]) { const p = group({ parent: K.eatT, x, y: 0.775, z }); cyl(0.11, 0.08, 0.02, toon('#fbfaf6'), { parent: p, y: 0.01 }); sph(0.06, toon('#fbfbf6'), { parent: p, x: -0.03, y: 0.03 }).scale.set(1, 0.45, 1); sph(0.04, toon(['#8a3a1e', '#e8a030', '#c8582a'][(K.meals.length) % 3]), { parent: p, x: 0.04, y: 0.03 }).scale.set(1.2, 0.5, 1); K.meals.push(p); } }
    // HIPON AT ISDA
    const hs = facade(4.6, 4.4, '#cfe2e8', '#2a5a8a', 'HIPON AT ISDA', 'SARIWA ARAW-ARAW', '#2a5a8a', '#f6f2e4'); plane(2.4, 2.0, toon('#2a3a44'), { parent: hs, y: 1.0, z: 0.16 });
    { const ct = group({ parent: hs, z: 0.55 }); tbox(2.6, 0.82, 0.6, toon('#e8f0f0'), { parent: ct, y: 0.41 }); tbox(2.66, 0.05, 0.66, toon('#2a8aa0'), { parent: ct, y: 0.84 });
      for (let k = 0; k < 4; k++) { const tr = group({ parent: ct, x: -0.9 + k * 0.6, y: 0.87 }); tbox(0.5, 0.05, 0.46, toon('#e8e8e4'), { parent: tr }); for (let j = 0; j < 6; j++) { const f = sph(0.032, toon(['#a8b4bc', '#c86a5a', '#8ab0c8', '#e88a6a'][k]), { parent: tr, x: -0.16 + (j % 3) * 0.16, y: 0.05, z: -0.1 + Math.floor(j / 3) * 0.2, cast: false }); f.scale.set(3.0, 0.9, 1.1); } } }
    const tub = (parent, col, fill, n, fc) => { const t = group({ parent }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.3, 24, 1, true), toon(col, null, { side: THREE.DoubleSide })); b.position.y = 0.15; b.castShadow = true; t.add(b);
      cyl(0.3, 0.3, 0.02, toon(col), { parent: t, y: 0.01 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 6, 28), toon(col)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.3; t.add(rim);
      cyl(0.33, 0.33, 0.02, toon(fill), { parent: t, y: 0.26, cast: false }); for (let k = 0; k < n; k++) { const a = k * 2.4, r = 0.08 + (k % 4) * 0.055; const f = sph(0.03, toon(fc), { parent: t, x: r * Math.cos(a), y: 0.285, z: r * Math.sin(a), cast: false }); f.scale.set(2.6, 0.8, 1); f.rotation.y = a; }
      for (let k = 0; k < 7; k++) tbox(0.06, 0.05, 0.06, new THREE.MeshPhongMaterial({ color: '#e8f6fa', transparent: true, opacity: 0.8, shininess: 100 }), { parent: t, x: 0.22 * Math.cos(k * 0.9 + 0.3), y: 0.29, z: 0.2 * Math.sin(k * 0.9 + 0.3), ry: k, cast: false });
      return t; };
    K.tub = tub;
    K.shrimp = group({ parent: G, x: 3.4, z: -2.0 }); { const t = tub(K.shrimp, '#d83a3a', '#9ab0b8', 16, '#f2805a'); t.scale.set(1.15, 1.6, 1.15); }
    // the electric post
    { const p = group({ parent: G, x: -3.6, z: -0.35 }); cyl(0.12, 0.15, 6.5, toon('#9a9890'), { parent: p, y: 3.25 }); tbox(1.4, 0.1, 0.1, toon('#6a6862'), { parent: p, y: 5.9 }); for (const sx of [-0.55, 0.55]) cyl(0.03, 0.03, 0.12, toon('#e8e4d8'), { parent: p, x: sx, y: 6.0 });
      cyl(0.2, 0.2, 0.5, toon('#5a5a5a'), { parent: p, y: 5.2, z: 0.18 }); const ad = plane(0.4, 0.55, toon('#ffffff', ctex(128, 176, (g, w, h) => { g.fillStyle = '#f2d24a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, 40); g.fillStyle = '#2a2a2a'; for (let k = 0; k < 5; k++) g.fillRect(14, 60 + k * 20, w - 28, 8); })), { parent: p, y: 1.7, z: 0.16 }); ad.userData.noND = true; }
    // the mango tree + bench
    K.tree = group({ parent: G, x: 7.6, z: -2.3 }); { const T0 = K.tree; const bark = toon('#6a4a2a'); cyl(0.2, 0.28, 2.4, bark, { parent: T0, y: 1.2 });
      for (const [a, l] of [[0.6, 1.4], [-0.7, 1.3], [2.2, 1.2]]) { const br = cyl(0.09, 0.13, l, bark, { parent: T0, y: 2.3 }); br.rotation.z = a * 0.6; br.rotation.y = a; br.position.x = Math.sin(a) * 0.4; br.position.z = Math.cos(a) * 0.2; }
      for (let i = 0; i < 9; i++) { const a = i * 0.7; sph(1.0 + 0.2 * (i % 3), toon(i % 2 ? '#2f6a2a' : '#3f7e34'), { parent: T0, x: 1.5 * Math.cos(a) * (i % 3 ? 1 : 0.4), y: 3.3 + 0.45 * (i % 3), z: 1.1 * Math.sin(a) * (i % 3 ? 1 : 0.4) - 0.1, seg: 12 }); }
      for (let k = 0; k < 9; k++) { const a = k * 0.77; const m = sph(0.07, toon(k % 3 ? '#9ac040' : '#f2c230'), { parent: T0, x: 1.6 * Math.cos(a), y: 2.6 + 0.2 * (k % 2), z: 1.15 * Math.sin(a) + 0.2, cast: false }); m.scale.set(1, 1.4, 1); }
      for (let k = 0; k < 4; k++) { const r = cyl(0.09, 0.16, 0.12, bark, { parent: T0, x: 0.3 * Math.cos(k * 1.6), y: 0.04, z: 0.3 * Math.sin(k * 1.6) }); r.rotation.z = 0.3; } }
    K.bench = group({ parent: G, x: 7.6, z: -1.55 }); { const wd = toon('#ffffff', T.wood()); tbox(1.8, 0.05, 0.36, wd, { parent: K.bench, y: 0.44 }); for (const sx of [-0.8, 0.8]) tbox(0.07, 0.44, 0.32, toon('#5a3a1e'), { parent: K.bench, x: sx, y: 0.22 }); }
    // lamp posts, far stalls, the opposite row (reverse shots)
    for (const x of [-11, 12]) { const lp = group({ parent: G, x, z: -0.4 }); cyl(0.05, 0.06, 3.6, toon('#2a2a30'), { parent: lp, y: 1.8 }); tbox(0.6, 0.06, 0.12, toon('#2a2a30'), { parent: lp, x: 0.3, y: 3.6 }); }
    const hc = ['#e8d0b0', '#c8d8b8', '#d8c8e0', '#f0d8a8', '#b8d0d8', '#e8c8b8'];
    for (let k = 0; k < 4; k++) { const g = group({ parent: G, x: k % 2 ? 15 : -14, z: -3.75 }); g.position.x = [-13.4, 11.5, -18.4, 16.4][k]; tbox(4.6, 3.4 + (k % 2) * 0.6, 0.3, toon('#ffffff', T.wall(hc[k])), { parent: g, y: 1.8, tm: 2 }); tbox(4.9, 0.12, 1.0, toon(k % 2 ? '#3a6a8a' : '#8a5a3a'), { parent: g, y: 3.1, z: 0.45, rx: 0.12 }); windowAt(g, -1.0, 1.6, 0.16, 1.1, 0.85, winDay()); tbox(0.9, 2.0, 0.06, toon('#6a4a2a'), { parent: g, x: 1.1, y: 1.0, z: 0.16 }); }
    for (let k = 0; k < 8; k++) { const g = group({ parent: G, x: -17.5 + k * 5, z: 8.2, ry: Math.PI }); tbox(4.7, 3.4, 0.3, toon('#ffffff', T.wall(hc[(k + 3) % 6])), { parent: g, y: 1.7, tm: 2 }); tbox(5.0, 0.12, 1.0, toon(k % 2 ? '#7a4a3a' : '#2a6a5a'), { parent: g, y: 3.0, z: 0.45, rx: 0.12 }); windowAt(g, -1.0, 1.6, 0.16, 1.1, 0.85, winDay()); }
    for (const [x, z, c] of [[1.4, -2.9, '#2a8a5a'], [9.6, -3.1, '#e8b830']]) { const cr = group({ parent: G, x, z }); tbox(0.5, 0.3, 0.36, toon(c), { parent: cr, y: 0.15 }); tbox(0.5, 0.3, 0.36, toon('#3a6ab0'), { parent: cr, y: 0.45, ry: 0.2 }); }
    // Tatay's sidecar bike (padyak): bike frame along +z, the sidecar on its right (+x) with the blue banyera of fish on ice
    K.bike = group({ parent: root }); K.bike.name = 'padyak'; { const B = K.bike, mt = toon('#2a6ab0'), bk = toon('#1a1a1e'), ch = toon('#c8ccd2');
      const wheel = (x, z, r = 0.32) => { const w = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 28), bk); w.rotation.y = Math.PI / 2; w.position.set(x, r + 0.03, z); w.castShadow = true; B.add(w); for (let k = 0; k < 6; k++) { const s = cyl(0.006, 0.006, r * 2, ch, { parent: B, x, y: r + 0.03, z, cast: false }); s.rotation.x = k * Math.PI / 6; } return w; };
      K.wheels = [wheel(0, 0.62), wheel(0, -0.5), wheel(0.95, 0.0, 0.25)];
      const bar = (a, b, r = 0.025, m = mt) => { const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A); const c = cyl(r, r, d.length(), m, { parent: B }); c.position.copy(A).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; };
      bar([0, 0.35, -0.5], [0, 0.85, 0.05]); bar([0, 0.35, -0.5], [0, 0.4, 0.2]); bar([0, 0.4, 0.2], [0, 0.85, 0.05]); bar([0, 0.85, 0.05], [0, 0.92, 0.45]); bar([0, 0.92, 0.45], [0, 0.35, 0.62]);
      bar([-0.26, 1.05, 0.48], [0.26, 1.05, 0.48], 0.018, ch); bar([0, 0.92, 0.45], [0, 1.05, 0.48], 0.02, ch); tbox(0.14, 0.05, 0.24, bk, { parent: B, y: 0.92, z: 0.0 });
      cyl(0.06, 0.06, 0.03, ch, { parent: B, x: 0.05, y: 0.36, z: 0.2, rz: Math.PI / 2 }); bar([0.0, 0.36, 0.2], [0, 0.35, -0.5], 0.008, bk);
      const sc = group({ parent: B, x: 0.95, z: 0.0 }); K.side = sc; tbox(0.95, 0.06, 0.75, toon('#2a6ab0'), { parent: sc, y: 0.5 }); for (const [x, z] of [[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]]) tbox(0.04, 0.24, 0.04, toon('#1f4a8a'), { parent: sc, x, y: 0.64, z });
      tbox(0.95, 0.24, 0.03, toon('#2a6ab0'), { parent: sc, y: 0.64, z: 0.37 }); tbox(0.95, 0.24, 0.03, toon('#2a6ab0'), { parent: sc, y: 0.64, z: -0.37 }); tbox(0.03, 0.24, 0.75, toon('#2a6ab0'), { parent: sc, x: 0.47, y: 0.64 });
      bar([0, 0.4, 0.0], [0.5, 0.5, 0.0], 0.02, ch); bar([0, 0.8, 0.0], [0.5, 0.55, 0.0], 0.02, ch);
      K.bikeTub = tub(sc, '#3a8ad0', '#c8dce4', 14, '#a8b4bc'); K.bikeTub.position.y = 0.53; K.bikeTub.scale.setScalar(0.95);
      B.traverse((o) => { o.userData.dyn = true; }); (H.movers ||= []).push(B); }
    // a loose banyera (on the house floor / at the stall)
    K.tubFree = group({ parent: root }); tub(K.tubFree, '#3a8ad0', '#c8dce4', 14, '#a8b4bc'); K.tubFree.traverse((o) => { o.userData.dyn = true; });
    // ---- the house (bahay) for Kwarenta: one cup + a plate of pandesal on T1, the open empty baunan, the basket, the bag on the chair ----
    { const P = H.pk, G2 = P.door.parent; K.cup = group({ parent: G2, x: -1.95 + 0.42, y: 0.79, z: -2.45 }); cyl(0.045, 0.036, 0.1, toon('#f2f2ee'), { parent: K.cup, y: 0.05 }); cyl(0.04, 0.04, 0.005, toon('#5a3a1e'), { parent: K.cup, y: 0.095, cast: false }); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 12), toon('#f2f2ee')); hd.position.set(0.05, 0.05, 0); K.cup.add(hd);
      K.pan = group({ parent: G2, x: -1.15, y: 0.79, z: -3.05 }); cyl(0.12, 0.09, 0.02, toon('#fbfaf6'), { parent: K.pan, y: 0.01 }); for (const [x, z] of [[-0.04, -0.02], [0.05, -0.03], [0.0, 0.05]]) { const b = sph(0.045, toon('#c8863a'), { parent: K.pan, x, y: 0.04, z, cast: false }); b.scale.set(1.2, 0.8, 1); }
      K.baunO = group({ parent: G2, x: -0.65, y: 0.79, z: -2.5, ry: 0.3 }); { const bm = toon('#e8584a'); tbox(0.26, 0.07, 0.18, toon('#f6f2ea'), { parent: K.baunO, y: 0.035 }); tbox(0.27, 0.012, 0.19, bm, { parent: K.baunO, y: 0.0 }); const ld = tbox(0.27, 0.025, 0.19, bm, { parent: K.baunO, y: 0.02, z: -0.14, rx: -1.2 }); ld.position.y = 0.1; cyl(0.005, 0.005, 0.18, toon('#c8ccd2'), { parent: K.baunO, x: 0.05, y: 0.075, rz: Math.PI / 2 }); }
      K.basket = group({ parent: G2, x: -0.1, y: 0.79, z: -2.6 }); { const bm = toon('#c8a060'); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.18, 16, 1, true), toon('#c8a060', null, { side: THREE.DoubleSide })); b.position.y = 0.09; K.basket.add(b); cyl(0.16, 0.16, 0.01, bm, { parent: K.basket, y: 0.005 });
        const hd2 = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 6, 20, Math.PI), toon('#a8804a')); hd2.position.y = 0.18; K.basket.add(hd2); for (let k = 0; k < 4; k++) tbox(0.4, 0.008, 0.008, toon('#a8804a'), { parent: K.basket, y: 0.04 + k * 0.04, ry: k * 0.4, cast: false }); }
      K.lunchN = group({ parent: K.basket, y: 0.12 }); { tbox(0.22, 0.08, 0.15, toon('#3aa0a0'), { parent: K.lunchN }); const th = cyl(0.04, 0.04, 0.2, toon('#c8302a'), { parent: K.lunchN, x: 0.08, y: 0.08, z: 0.04 }); }
    }
    // ---- the classroom: Grade 5 board ----
    // ---- Tatay's own stall in the palengke (the ending): stand fan, plastic chair ----
    { K.fan = group({ parent: root, x: X.mkt + 1.25, z: -1.8 }); cyl(0.12, 0.14, 0.03, toon('#e8e8e4'), { parent: K.fan, y: 0.015 }); cyl(0.015, 0.015, 1.15, toon('#c8ccd2'), { parent: K.fan, y: 0.6 }); const hdF = group({ parent: K.fan, y: 1.2 }); cyl(0.18, 0.18, 0.08, new THREE.MeshPhongMaterial({ color: '#cfe8f6', transparent: true, opacity: 0.55 }), { parent: hdF, rx: Math.PI / 2 }); K.fanBl = group({ parent: hdF, z: 0.0 }); for (let k = 0; k < 3; k++) { const bl = tbox(0.06, 0.15, 0.01, toon('#3a8ad0'), { parent: K.fanBl, cast: false }); bl.position.set(Math.sin(k * 2.09) * 0.07, Math.cos(k * 2.09) * 0.07, 0); bl.rotation.z = -k * 2.09; } hdF.rotation.y = -0.6; K.fanHd = hdF; }
  }
