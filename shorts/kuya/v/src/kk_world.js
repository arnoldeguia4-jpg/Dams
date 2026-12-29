  // ===================== "KAYA KO PA, 'NAK" =====================
  // klaba: Rosa's backyard labahan (house wall at z -4.4, clotheslines at z -2.2 / -3.0, the basin in front of her low stool, the radio stool, the poso)
  // kpista: the 1998 fiesta stage (deck top y 0.8, front edge z -0.8), banderitas over the crowd, string lights
  // kkalye: the barrio road along z (school gate arch at z -10), houses at x +-4.6; flood water (y 0.45) toggled
  // kopis: the school cashier window (local x 0) and the Manila engineering office (local x 10)
  // kbus: the night terminal: platform at x < 0.5, the bus at x 0.6..3.0 (z -5..5, floor y 1.0, windows on its -x side)
  // kradyo: the town radio studio (local x 0) and the new free laundry "LABAHAN AT AWITAN NI ROSA" (local x 14)
  { const K = H.kk = {}; const sw = []; K.sway = sw; const dyn = (o) => { o.traverse((m) => { if (m.isMesh) m.userData.dyn = true; }); return o; };
    const dirt = (c1, c2, c3, rep) => { const t = ctex(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); noise(g, w, h, 2600, [c2, c3]); }, true); t.repeat.set(rep, rep); return t; };
    const bamboo = ctex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? '#c8a868' : '#b8945a'; g.fillRect(x, 0, 16, h); g.fillStyle = '#9a7a44'; for (let y = 20; y < h; y += 64) g.fillRect(x, y + (x % 32), 16, 4); } }, true);
    const yero = ctex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#7a8288'); gr.addColorStop(0.5, '#b8c0c4'); gr.addColorStop(1, '#7a8288'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
      g.fillStyle = 'rgba(150,70,30,0.35)'; for (let i = 0; i < 18; i++) g.fillRect((i * 53) % w, (i * 37) % h, 22, 14); }, true);
    const clothCol = ['#e8486a', '#2a6aa8', '#f2c84a', '#3a8a5a', '#fbfbf8', '#c86a9a', '#8a3a2a', '#5ab4d8', '#f28a3a'];
    // a hanging piece of laundry: shirt / towel / dress on a line; sways (H.kk.sway)
    const laundry = (parent, x, y, z, i, kind = i % 3) => { const g = group({ parent, x, y, z }); const c = clothCol[i % clothCol.length]; const m = toon(c, null, { side: THREE.DoubleSide });
      if (kind === 0) { plane(0.46, 0.5, m, { parent: g, y: -0.27 }); for (const s of [-1, 1]) { const sl = plane(0.18, 0.16, m, { parent: g, x: s * 0.3, y: -0.1 }); sl.rotation.z = s * 0.5; } }
      else if (kind === 1) plane(0.36, 0.62, m, { parent: g, y: -0.32 });
      else { const d = plane(0.5, 0.78, m, { parent: g, y: -0.4 }); }
      for (const s of [-0.16, 0.16]) tbox(0.02, 0.05, 0.02, toon('#d8c89a'), { parent: g, x: s, y: -0.01, cast: false });
      g.userData.ph = i * 1.37; sw.push(g); return g; };
    const nipaWall = (parent, x, z, w, h, ry = 0) => { const g = group({ parent, x, z, ry }); tbox(w, h, 0.12, toon('#ffffff', bamboo), { parent: g, y: h / 2 });
      const r = tbox(w + 0.8, 0.04, 1.6, toon('#ffffff', yero), { parent: g, y: h + 0.35, z: 0.55 }); r.rotation.x = 0.42; return g; };

    // ================= klaba (the backyard labahan) =================
    { const G = group({ parent: root, x: X.klaba }); K.laba = G;
      plane(40, 30, toon('#ffffff', dirt('#9a8a5e', '#8a7a4e', '#7a9a4a', 10)), { parent: G, rx: -Math.PI / 2, y: 0.001 });
      // the back of Rosa's house: bamboo wall, yero eave, back door, window, steps, a water drum
      { const hw = nipaWall(G, 0, -4.4, 7.0, 2.6); tbox(0.9, 1.9, 0.06, toon('#ffffff', T.wood()), { parent: hw, x: 1.6, y: 0.95, z: 0.08 }); tbox(1.1, 0.16, 0.5, toon('#8a6a48'), { parent: hw, x: 1.6, y: 0.08, z: 0.35 });
        tbox(1.0, 0.7, 0.04, toon('#3a2a1a'), { parent: hw, x: -1.4, y: 1.6, z: 0.08 }); for (const xx of [-1.65, -1.4, -1.15]) tbox(0.03, 0.7, 0.05, toon('#6a4a2a'), { parent: hw, x: xx, y: 1.6, z: 0.1 });
        cyl(0.3, 0.3, 0.85, toon('#2a6ab0'), { parent: G, x: -3.0, y: 0.43, z: -3.9 }); }
      // bamboo fence on the sides
      for (const sx of [-6, 6]) for (let z = -4.2; z < 5; z += 0.16) cyl(0.04, 0.04, 1.3, toon(((z * 10) | 0) % 2 ? '#b8945a' : '#c8a868'), { parent: G, x: sx, y: 0.65, z, cast: false });
      for (const sx of [-6, 6]) for (const y of [0.4, 1.0]) cyl(0.03, 0.03, 9.2, toon('#8a6a3a'), { parent: G, x: sx, y, z: 0.4, rx: Math.PI / 2, cast: false });
      // the gate gap on the right fence is at z 2.2..3.2 (Aling Tess comes in there)
      // clotheslines: posts at x +-3.4, lines at z -2.2 and -3.0, y 1.75
      for (const lz of [-2.2, -3.0]) { for (const sx of [-3.4, 3.4]) cyl(0.05, 0.06, 1.85, toon('#6a4a2a'), { parent: G, x: sx, y: 0.92, z: lz }); cyl(0.008, 0.008, 6.8, toon('#e8e2d2'), { parent: G, y: 1.76, z: lz, rz: Math.PI / 2, cast: false });
        for (let i = 0; i < 9; i++) laundry(G, -3.0 + i * 0.75, 1.76, lz, i + (lz < -2.5 ? 4 : 0)); }
      // the washing place: the big basin in front of Rosa's low stool, the rinse basin, a basket of clothes, the radio stool, the poso + bucket
      const basin = (x, z, r, c, water, suds) => { const b = group({ parent: G, x, z }); const m = toon(c, null, { side: THREE.DoubleSide }); cyl(r, r * 0.8, 0.24, m, { parent: b, y: 0.12, open: true }); cyl(r * 0.8, r * 0.8, 0.01, toon(c), { parent: b, y: 0.006 });
        const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 6, 28), toon(c)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.24; b.add(rim);
        const wt = cyl(r * 0.96, r * 0.96, 0.01, toon(water), { parent: b, y: 0.19, cast: false }); b.userData.water = wt;
        if (suds) { const sd = group({ parent: b, y: 0.2 }); for (let k = 0; k < 16; k++) sph(0.035 + (k % 3) * 0.012, toon('#fbfbf8'), { parent: sd, x: r * 0.7 * Math.cos(k * 2.4) * (0.3 + (k % 5) * 0.16), z: r * 0.7 * Math.sin(k * 2.4) * (0.3 + (k % 5) * 0.16), cast: false }); b.userData.suds = sd;
          for (let k = 0; k < 4; k++) { const c2 = tbox(0.22, 0.03, 0.16, toon(clothCol[k + 2]), { parent: b, x: 0.1 * Math.cos(k * 1.7), y: 0.205, z: 0.1 * Math.sin(k * 1.7), cast: false }); c2.rotation.y = k; } }
        return b; };
      K.basin = basin(-0.3, 0.12, 0.4, '#2a8ad0', '#cfe8f4', true); K.rinse = basin(0.75, -0.25, 0.34, '#e8486a', '#bcd8e8', false);
      { const bk = group({ parent: G, x: 1.35, z: 0.45 }); cyl(0.26, 0.22, 0.3, toon('#c8a060', null, { side: THREE.DoubleSide }), { parent: bk, y: 0.15, open: true }); for (let k = 0; k < 6; k++) { const c2 = tbox(0.26, 0.06, 0.2, toon(clothCol[k]), { parent: bk, x: 0.06 * Math.sin(k * 2), y: 0.22 + 0.04 * k, z: 0.06 * Math.cos(k * 3) }); c2.rotation.y = k * 0.6; } K.basket = bk; }
      const stool = (x, z, h, w = 0.36) => { const s = group({ parent: G, x, z }); tbox(w, 0.04, 0.26, toon('#ffffff', T.wood()), { parent: s, y: h }); for (const sx of [-w / 2 + 0.04, w / 2 - 0.04]) tbox(0.04, h, 0.22, toon('#5a3a1e'), { parent: s, x: sx, y: h / 2 }); return s; };
      K.rStool = stool(-0.3, -0.5, 0.26); K.radioStool = stool(-1.25, -0.45, 0.36, 0.42); K.pStool = stool(1.05, 0.95, 0.3, 0.4);
      { const p = group({ parent: G, x: 2.2, z: -1.3 }); cyl(0.07, 0.08, 0.9, toon('#3a5a4a'), { parent: p, y: 0.45 }); tbox(0.06, 0.06, 0.5, toon('#2a4a3a'), { parent: p, y: 0.95, z: 0.2, rx: -0.4 }); cyl(0.03, 0.03, 0.16, toon('#2a4a3a'), { parent: p, y: 0.8, z: -0.1, rx: Math.PI / 2 });
        tbox(0.6, 0.06, 0.6, toon('#8e8a80'), { parent: p, y: 0.03 }); cyl(0.14, 0.11, 0.26, toon('#c8c8c0', null, { side: THREE.DoubleSide }), { parent: p, y: 0.19, z: -0.2, open: true }); }
      // banana plants + a papaya
      const banana = (x, z, s) => { const b = group({ parent: G, x, z }); b.scale.setScalar(s); cyl(0.09, 0.12, 1.6, toon('#7a9a4a'), { parent: b, y: 0.8 }); for (let k = 0; k < 6; k++) { const a = k * 1.05; const l = tbox(0.32, 0.02, 1.4, toon(k % 2 ? '#4a9a3a' : '#3a8a32'), { parent: b, x: Math.cos(a) * 0.55, y: 1.7, z: Math.sin(a) * 0.55 }); l.rotation.set(0.6 * Math.sin(a), -a + Math.PI / 2, 0.6 * Math.cos(a)); l.userData.r0 = l.rotation.clone(); (K.leaves ||= []).push(l); } };
      banana(-4.6, -2.0, 1.1); banana(4.6, -1.4, 1.0); banana(-5.2, 2.4, 0.9); banana(4.9, 3.6, 1.05);
      // chickens that keep pecking around the yard
      K.hens = []; for (let i = 0; i < 3; i++) { const h = group({ parent: G }); const c = i === 1 ? '#fbf6ec' : '#a8582a'; const b = sph(0.13, toon(c), { parent: h, y: 0.2 }); b.scale.set(0.8, 0.8, 1.2); const hd = group({ parent: h, y: 0.3, z: 0.12 }); sph(0.06, toon(c), { parent: hd }); cone(0.02, 0.06, toon('#e8b830'), { parent: hd, z: 0.07, rx: Math.PI / 2 }); tbox(0.02, 0.05, 0.05, toon('#d8302a'), { parent: hd, y: 0.06 });
        const tl = tbox(0.05, 0.14, 0.08, toon(i === 1 ? '#e8e2d2' : '#3a2a1a'), { parent: h, y: 0.3, z: -0.14, rx: -0.4 }); for (const s of [-0.04, 0.04]) cyl(0.008, 0.008, 0.12, toon('#e8b830'), { parent: h, x: s, y: 0.06, cast: false }); h.userData = { hd, i }; K.hens.push(h); }
      // soap bubbles drifting up from the basin
      K.bub = []; for (let i = 0; i < 10; i++) { const b = sph(0.025 + (i % 3) * 0.008, new THREE.MeshPhongMaterial({ color: '#f4fbff', transparent: true, opacity: 0.55, shininess: 120 }), { parent: G, cast: false }); b.userData.noND = true; K.bub.push(b); }
      // the night lamp on a post (line 35)
      { const lp = group({ parent: G, x: 0.9, z: -1.4 }); cyl(0.04, 0.05, 2.5, toon('#5a4228'), { parent: lp, y: 1.25 }); const gl = sph(0.07, unlit('#fff2c4'), { parent: lp, x: -0.25, y: 2.35, cast: false }); gl.userData.noND = true; tbox(0.3, 0.03, 0.03, toon('#5a4228'), { parent: lp, x: -0.13, y: 2.45 });
        const L = new THREE.PointLight('#ffd8a0', 0, 9, 1.3); L.position.set(0.65, 2.3, -1.4); G.add(L); L.userData.base = 2.4; H.lights.push(L); K.labaL = L; K.labaBulb = gl; }
      // a moon for the night shots
      K.moonL = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ color: '#fbf4d8', fog: false })); K.moonL.position.set(-6, 9, -24); G.add(K.moonL); K.moonL.userData.noND = true;
    }

    // ================= kpista (the fiesta stage, 1998) =================
    { const G = group({ parent: root, x: X.kpista }); K.pista = G;
      plane(40, 30, toon('#ffffff', dirt('#8e8a80', '#9a968c', '#828076', 10)), { parent: G, rx: -Math.PI / 2, y: 0.001 });
      tbox(4.6, 0.8, 2.6, toon('#ffffff', T.wood()), { parent: G, y: 0.4, z: -2.1 }); tbox(4.6, 0.05, 0.06, toon('#f2c230'), { parent: G, y: 0.8, z: -0.8 });
      const skirt = ctex(512, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f2f0ea' : '#c8302a'; g.fillRect(x, 0, 32, h); } }); plane(4.6, 0.78, toon('#ffffff', skirt), { parent: G, y: 0.4, z: -0.79 });
      for (let k = 0; k < 3; k++) tbox(0.9, 0.2 + k * 0.2, 0.3, toon('#8a6a48'), { parent: G, x: 2.75, y: 0.1 + k * 0.1, z: -1.3 - k * 0.3 });
      // backdrop + banner
      tbox(5.2, 3.2, 0.1, toon('#1e3a6a'), { parent: G, y: 2.0, z: -3.4 }); for (let i = 0; i < 9; i++) { const st = tbox(0.08, 2.6, 0.02, toon(i % 2 ? '#f2c230' : '#e8486a'), { parent: G, x: -2.2 + i * 0.55, y: 1.9, z: -3.33, cast: false }); }
      K.pistaBan = plane(3.8, 0.75, new THREE.MeshBasicMaterial({ map: sign('PISTA NG BARYO', '1998', 3.8, 0.75, '#fbf2d8', '#c8302a') }), { parent: G, y: 3.0, z: -3.32 }); H.texts.push(K.pistaBan);
      // speakers, the mic stand, a small trophy table
      for (const sx of [-2.5, 2.5]) { tbox(0.5, 0.9, 0.45, toon('#1a1a1e'), { parent: G, x: sx, y: 1.25, z: -2.6 }); for (const y of [1.05, 1.45]) cyl(0.14, 0.14, 0.02, toon('#3a3a42'), { parent: G, x: sx, y, z: -2.37, rx: Math.PI / 2 }); }
      { const ms = group({ parent: G, x: 0, y: 0.8, z: -1.35 }); K.micStand = ms; cyl(0.15, 0.15, 0.02, toon('#2a2a30'), { parent: ms, y: 0.01 }); cyl(0.012, 0.012, 1.4, toon('#3a3a42'), { parent: ms, y: 0.7 }); const hd = group({ parent: ms, y: 1.4, z: 0.04 }); cyl(0.02, 0.016, 0.12, toon('#1a1a1e'), { parent: hd, rx: 1.2 }); sph(0.028, toon('#5a5a62'), { parent: hd, y: 0.03, z: 0.05 }); }
      // banderitas: strings of little flags above the crowd + string lights; they flutter
      K.flags = []; for (let r = 0; r < 4; r++) { const z0 = -0.5 + r * 1.4; cyl(0.006, 0.006, 9, toon('#e8e2d2'), { parent: G, y: 3.35, z: z0, rz: Math.PI / 2, cast: false });
        for (let i = 0; i < 26; i++) { const fl = group({ parent: G, x: -4.4 + i * 0.35, y: 3.35 - 0.12 * Math.sin((i / 25) * Math.PI), z: z0 }); const sh = new THREE.Shape(); sh.moveTo(-0.11, 0); sh.lineTo(0.11, 0); sh.lineTo(0, -0.24); sh.closePath();
          const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), toon(clothCol[(i + r) % clothCol.length], null, { side: THREE.DoubleSide })); fl.add(m); fl.userData.ph = i * 0.7 + r; K.flags.push(fl); } }
      for (const sx of [-4.5, 4.5]) for (const z of [-0.5, 3.7]) cyl(0.05, 0.06, 3.5, toon('#6a4a2a'), { parent: G, x: sx, y: 1.75, z });
      K.pistaBulbs = []; for (let i = 0; i < 14; i++) { const b = sph(0.04, unlit(['#fff2a0', '#ffb0b0', '#b0e0ff'][i % 3]), { parent: G, x: -2.3 + i * 0.35, y: 2.6 - 0.15 * Math.sin((i / 13) * Math.PI), z: -3.25, cast: false }); b.userData.noND = true; K.pistaBulbs.push(b); }
      for (const [x, z] of [[-1.8, -1.0], [1.8, -1.0], [0, 1.5]]) { const L = new THREE.PointLight('#ffd8a0', 0, 9, 1.2); L.position.set(x, 3.0, z); G.add(L); L.userData.base = 2.2; H.lights.push(L); }
      // nipa houses + palms in the dark around the plaza
      for (const [x, z] of [[-7.5, -4], [7.5, -4.5], [-8, 3]]) { const h = group({ parent: G, x, z }); tbox(3, 2.4, 2.4, toon('#ffffff', bamboo), { parent: h, y: 1.2 }); const rf = cone(2.5, 1.2, toon('#8a6a3a'), { parent: h, y: 3.0, seg: 4 }); rf.rotation.y = Math.PI / 4; }
      K.moonP = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshBasicMaterial({ color: '#fbf4d8', fog: false })); K.moonP.position.set(5, 8, -22); G.add(K.moonP); K.moonP.userData.noND = true;
    }

    // ================= kkalye (the barrio road + the school gate; flood) =================
    { const G = group({ parent: root, x: X.kkalye }); K.kalye = G;
      plane(40, 40, toon('#ffffff', dirt('#7a8a4a', '#6a7a3e', '#8a9a5a', 12)), { parent: G, rx: -Math.PI / 2, y: 0.0 });
      { const rd = ctex(256, 256, (g, w, h) => { g.fillStyle = '#a8a49a'; g.fillRect(0, 0, w, h); noise(g, w, h, 1800, ['#9a968c', '#b6b2a8', '#8e8a80']); g.fillStyle = '#8a867c'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 2); }, true); rd.repeat.set(1, 8); plane(4.4, 30, toon('#ffffff', rd), { parent: G, rx: -Math.PI / 2, y: 0.004, z: -2 }); }
      const house = (x, z, ry, c, roof) => { const h = group({ parent: G, x, z, ry }); tbox(3.0, 2.5, 2.6, toon(c), { parent: h, y: 1.25 }); const rf = tbox(3.6, 0.05, 1.7, toon('#ffffff', yero), { parent: h, y: 2.75, z: 0.55 }); rf.rotation.x = 0.35; const rf2 = tbox(3.6, 0.05, 1.7, toon('#ffffff', yero), { parent: h, y: 2.75, z: -0.55 }); rf2.rotation.x = -0.35;
        tbox(0.8, 1.9, 0.04, toon(roof), { parent: h, x: 0.6, y: 0.95, z: 1.31 }); tbox(0.8, 0.6, 0.04, toon('#2a3a4a'), { parent: h, x: -0.7, y: 1.5, z: 1.31 }); tbox(0.95, 0.06, 0.12, toon('#e8e2d2'), { parent: h, x: -0.7, y: 1.18, z: 1.34 });
        for (let i = 0; i < 6; i++) cyl(0.03, 0.03, 0.9, toon('#e8e2d2'), { parent: h, x: -1.3 + i * 0.5, y: 0.45, z: 1.9, cast: false }); cyl(0.02, 0.02, 2.6, toon('#e8e2d2'), { parent: h, y: 0.85, z: 1.9, rz: Math.PI / 2, cast: false }); return h; };
      [[-4.8, 5.0, 90, '#e8d8a8', '#6a8aa8'], [-4.8, 0.6, 90, '#c8e0c8', '#a8584a'], [-4.8, -3.8, 90, '#f2c8b8', '#4a6a8a'], [4.8, 4.0, -90, '#d8e8f2', '#8a5a3a'], [4.8, -0.4, -90, '#f2e2a8', '#3a7a5a'], [4.8, -4.8, -90, '#e8c8e0', '#6a4a7a']].forEach((a) => house(...a));
      for (const [x, z] of [[-3.2, 7.5], [3.3, 6.8], [-3.3, -6.5], [3.4, -7.2]]) { const p = group({ parent: G, x, z }); for (let k = 0; k < 9; k++) cyl(0.12, 0.13, 0.55, toon(k % 2 ? '#8a6a4a' : '#7a5a3a'), { parent: p, y: 0.27 + k * 0.52 });
        for (let k = 0; k < 7; k++) { const a = k * 0.9; const l = tbox(0.45, 0.03, 2.0, toon(k % 2 ? '#3f8a3a' : '#2f7a34'), { parent: p, x: Math.cos(a) * 0.8, y: 4.5, z: Math.sin(a) * 0.8 }); l.rotation.set(0.5 * Math.sin(a), -a + Math.PI / 2, 0.5 * Math.cos(a)); l.userData.r0 = l.rotation.clone(); (K.leaves ||= []).push(l); } }
      // the school gate: two pillars and an arch with the sign, a fence, the school building behind
      { const sg = group({ parent: G, z: -10 }); for (const sx of [-2.4, 2.4]) tbox(0.5, 3.0, 0.5, toon('#e8e2d2'), { parent: sg, x: sx, y: 1.5 }); tbox(5.4, 0.7, 0.4, toon('#2a5a9a'), { parent: sg, y: 3.3 });
        K.gateS = plane(4.8, 0.55, new THREE.MeshBasicMaterial({ map: sign('PAARALAN NG BARYO', '', 4.8, 0.55, '#2a5a9a', '#fbf2d8') }), { parent: sg, y: 3.3, z: 0.21 }); H.texts.push(K.gateS);
        for (const sx of [-1, 1]) for (let x = 2.8; x < 9; x += 0.3) cyl(0.025, 0.025, 1.6, toon('#2a4a6a'), { parent: sg, x: sx * x, y: 0.8, cast: false });
        const sb = tbox(14, 3.6, 3, toon('#f2e2b8'), { parent: sg, y: 1.8, z: -5.5 }); for (let i = 0; i < 7; i++) tbox(1.0, 0.9, 0.04, toon('#5a8ab0'), { parent: sg, x: -6 + i * 2, y: 2.0, z: -3.98 }); tbox(14.4, 0.2, 3.4, toon('#c8402a'), { parent: sg, y: 3.7, z: -5.5 });
        cyl(0.03, 0.03, 4.5, toon('#c8ccd2'), { parent: sg, x: 4.2, y: 2.25, z: -2.5 }); K.flagPH = plane(0.9, 0.5, toon('#2a4aa8', null, { side: THREE.DoubleSide }), { parent: sg, x: 4.66, y: 4.2, z: -2.5 }); }
      // flood water: a brown sheet over everything at y 0.45 (ripples slide); rain from the world rain
      { const wt = ctex(256, 256, (g, w, h) => { g.fillStyle = '#7a6a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,210,180,0.28)'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, 7); g.stroke(); } }, true); wt.repeat.set(6, 10);
        K.flood = plane(24, 34, new THREE.MeshPhongMaterial({ map: wt, transparent: true, opacity: 0.9, shininess: 60 }), { parent: G, rx: -Math.PI / 2, y: 0.45, z: -2 }); K.floodT = wt; K.flood.visible = false;
        K.ripple = []; for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.01, 4, 24), new THREE.MeshBasicMaterial({ color: '#d8ccb0', transparent: true, opacity: 0.6 })); r.rotation.x = Math.PI / 2; G.add(r); r.visible = false; K.ripple.push(r); } }
      // Rosa's bayong of laundry hanging on a fence for the gate scene? no: she carries it (prop). A tricycle parked
      K.trikeK = mkTrike(G); K.trikeK.position.set(-3.0, 0, 2.2); K.trikeK.rotation.y = Math.PI;
    }

    // ================= kopis: the school cashier (local x 0) + the Manila office (local x 10) =================
    { const G = group({ parent: root, x: X.kopis }); K.opis = G;
      { const R = room(G, 0, 6, 4, 3.0, T.wall('#e8e2c8'), T.tiles(), [6, 4]);
        // the cashier booth: a wall with the window (the booth behind it is a small room)
        tbox(2.0, 3.0, 0.15, toon('#ffffff', T.wall('#d8d0b0')), { parent: R, x: -1.6, y: 1.5, z: -0.9 }); tbox(2.0, 3.0, 0.15, toon('#ffffff', T.wall('#d8d0b0')), { parent: R, x: 1.6, y: 1.5, z: -0.9 });
        tbox(1.2, 1.05, 0.15, toon('#ffffff', T.wall('#d8d0b0')), { parent: R, y: 0.52, z: -0.9 }); tbox(1.2, 1.15, 0.15, toon('#ffffff', T.wall('#d8d0b0')), { parent: R, y: 2.42, z: -0.9 });
        tbox(1.25, 0.05, 0.4, toon('#8a6a48'), { parent: R, y: 1.07, z: -0.85 }); for (let k = 0; k < 7; k++) cyl(0.008, 0.008, 0.8, toon('#c8ccd2'), { parent: R, x: -0.54 + k * 0.18, y: 1.5, z: -0.85, cast: false });
        K.cashS = plane(1.6, 0.36, new THREE.MeshBasicMaterial({ map: sign('CASHIER', '', 1.6, 0.36, '#2a5a9a', '#fbf2d8') }), { parent: R, y: 2.3, z: -0.81 }); H.texts.push(K.cashS);
        tbox(0.9, 0.75, 0.5, toon('#8a6a48'), { parent: R, y: 0.38, z: -1.35 }); tbox(0.4, 0.3, 0.3, toon('#e8e8e2'), { parent: R, x: 0.2, y: 0.9, z: -1.4 });
        // bulletin board and a bench for the queue
        { const bb = group({ parent: R, x: -2.2, y: 1.6, z: -0.8 }); tbox(1.1, 0.8, 0.04, toon('#a8784a'), { parent: bb }); for (let k = 0; k < 6; k++) tbox(0.22, 0.28, 0.01, toon(['#fbfbf8', '#f2e2a8', '#c8e0f2'][k % 3]), { parent: bb, x: -0.38 + (k % 3) * 0.38, y: k < 3 ? 0.18 : -0.18, z: 0.025, cast: false }); }
        bulb(R, 0, 2.8, 0.4, H, 2.4, '#f0f6ff', 8);
      }
      { const R = room(G, 10, 4.6, 3.8, 3.0, T.wall('#dfe6ea'), T.tiles(), [5, 4]); K.office = R;
        const day = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ec4ea'); gr.addColorStop(1, '#d8ecf6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
          for (let i = 0; i < 12; i++) { const bx = i * 46 - 10, bh = 150 + ((i * 97) % 220); g.fillStyle = ['#8a9aaa', '#a8b4c0', '#7a8a9a'][i % 3]; g.fillRect(bx, h - bh, 42, bh); g.fillStyle = 'rgba(220,240,255,0.6)'; for (let y = h - bh + 10; y < h; y += 20) for (let x = bx + 5; x < bx + 38; x += 10) g.fillRect(x, y, 6, 10); }
          g.strokeStyle = '#e8a83a'; g.lineWidth = 6; g.beginPath(); g.moveTo(380, h); g.lineTo(380, 120); g.lineTo(500, 120); g.stroke(); });
        K.offWinD = windowAt(R, 0.4, 1.6, -1.82, 1.8, 1.1, day); K.offWinN = windowAt(R, 0.4, 1.6, -1.815, 1.8, 1.1, winCity()); K.offWinN.visible = false;
        const dk = group({ parent: R, x: 0, z: -0.55 }); tbox(1.5, 0.05, 0.75, toon('#c8b08a'), { parent: dk, y: 0.75 }); for (const sx of [-0.7, 0.7]) tbox(0.05, 0.75, 0.7, toon('#6a5a4a'), { parent: dk, x: sx, y: 0.375 });
        { const lp = group({ parent: dk, x: -0.25, y: 0.775 }); tbox(0.4, 0.02, 0.28, toon('#3a3a42'), { parent: lp }); const sc = tbox(0.4, 0.26, 0.015, toon('#3a3a42'), { parent: lp, y: 0.13, z: -0.14, rx: -0.2 }); tbox(0.36, 0.22, 0.004, unlit('#cfe4f8'), { parent: lp, y: 0.13, z: -0.13, rx: -0.2, cast: false }); }
        { const bp = plane(0.62, 0.42, toon('#ffffff', ctex(256, 180, (g, w, h) => { g.fillStyle = '#2a5a9a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8f2ff'; g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40); g.strokeRect(50, 50, 80, 60); g.strokeRect(140, 40, 70, 90); g.beginPath(); g.moveTo(20, 140); g.lineTo(w - 20, 140); g.stroke(); })), { parent: dk, x: 0.35, y: 0.778, rx: -Math.PI / 2 }); }
        K.hatDesk = mkHelmet(dk); K.hatDesk.position.set(0.6, 0.86, -0.22); K.hatDesk.rotation.y = 0.6;
        const ch = group({ parent: R, x: 0, z: -1.15 }); tbox(0.5, 0.06, 0.48, toon('#2a2a30'), { parent: ch, y: 0.48 }); tbox(0.5, 0.6, 0.06, toon('#2a2a30'), { parent: ch, y: 0.82, z: -0.24 }); cyl(0.03, 0.03, 0.45, toon('#5a5a62'), { parent: ch, y: 0.24 });
        for (const [x, y, c] of [[-1.6, 1.7, '#fbfbf8'], [-1.0, 1.6, '#f2e2a8'], [1.7, 1.7, '#c8e0f2']]) { const pp = plane(0.5, 0.65, toon('#ffffff', ctex(128, 160, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a5a9a'; g.lineWidth = 2; for (let y = 20; y < h; y += 16) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); } })), { parent: R, x, y, z: -1.82 }); }
        tbox(0.5, 1.8, 0.45, toon('#8a8c90'), { parent: R, x: 1.9, y: 0.9, z: -1.5 }); bulb(R, 0, 2.8, 0, H, 2.4, '#f0f6ff', 8);
        // a plant that leans in the aircon breeze
        { const pl = group({ parent: R, x: -1.8, z: -1.3 }); cyl(0.16, 0.12, 0.3, toon('#c8643a'), { parent: pl, y: 0.15 }); for (let k = 0; k < 7; k++) { const l = tbox(0.08, 0.02, 0.55, toon('#3a8a3a'), { parent: pl, x: 0.15 * Math.cos(k), y: 0.5 + 0.05 * k, z: 0.15 * Math.sin(k) }); l.rotation.set(0.7 * Math.sin(k), k, 0.5); l.userData.r0 = l.rotation.clone(); (K.leaves ||= []).push(l); } }
      }
    }

    // ================= kbus: the bus terminal at night (rain) =================
    { const G = group({ parent: root, x: X.kbus }); K.busG = G;
      { const cc = ctex(256, 256, (g, w, h) => { g.fillStyle = '#6a6a6e'; g.fillRect(0, 0, w, h); noise(g, w, h, 1600, ['#5e5e62', '#76767a']); g.fillStyle = '#e8c83a'; g.fillRect(w - 18, 0, 10, h); }, true); cc.repeat.set(2, 10); plane(6, 40, toon('#ffffff', cc), { parent: G, rx: -Math.PI / 2, y: 0.003, x: -2.6 }); }
      { const as = ctex(256, 256, (g, w, h) => { g.fillStyle = '#2a2c34'; g.fillRect(0, 0, w, h); noise(g, w, h, 2000, ['#24262e', '#34363e']); }, true); as.repeat.set(6, 12); plane(20, 40, toon('#ffffff', as), { parent: G, rx: -Math.PI / 2, y: 0.001, x: 9.5 }); }
      // canopy over the platform
      for (const z of [-6, -2, 2, 6]) cyl(0.07, 0.07, 3.4, toon('#3a4a5a'), { parent: G, x: -3.4, y: 1.7, z }); tbox(3.6, 0.1, 14, toon('#5a6a7a'), { parent: G, x: -2.0, y: 3.45, z: 0 });
      K.termS = plane(2.4, 0.42, new THREE.MeshBasicMaterial({ map: sign('TERMINAL', 'PAPUNTANG MAYNILA', 2.4, 0.42, '#c8302a', '#fbf2d8') }), { parent: G, x: -1.0, y: 3.0, z: -3.2, ry: Math.PI / 2 }); H.texts.push(K.termS);
      for (const z of [-4.5, 0, 4.5]) { const b = group({ parent: G, x: -3.0, z }); tbox(0.5, 0.05, 1.6, toon('#2a6ab0'), { parent: b, y: 0.45 }); tbox(0.06, 0.45, 1.5, toon('#2a2a30'), { parent: b, x: -0.2, y: 0.7 }); for (const zz of [-0.7, 0.7]) tbox(0.45, 0.45, 0.05, toon('#3a3a42'), { parent: b, y: 0.22, z: zz }); }
      for (const z of [-4, 1, 6]) { const L = new THREE.PointLight('#f8f0d8', 0, 9, 1.3); L.position.set(-2.0, 3.2, z); G.add(L); L.userData.base = 2.0; H.lights.push(L); const gl = tbox(0.6, 0.04, 0.12, unlit('#fff8e0'), { parent: G, x: -2.0, y: 3.38, z, cast: false }); gl.userData.noND = true; }
      // the bus: panels (so the windows are open holes), seats inside, the front sign, lights; moves along -z in the last shot
      { const B = group({ parent: G, x: 1.8 }); K.bus = B; const bw = 2.4, L = 10, x0 = -bw / 2; const body = toon('#f2f2ee'), str = toon('#2a5aa8'), red = toon('#c8302a');
        tbox(bw, 0.12, L, toon('#3a3a42'), { parent: B, y: 1.0 }); tbox(bw, 0.1, L, body, { parent: B, y: 3.1 });
        tbox(0.06, 1.35, L, body, { parent: B, x: x0, y: 1.0 + 0.0 }); tbox(0.06, 0.4, L, body, { parent: B, x: x0, y: 2.9 }); tbox(0.065, 0.14, L, str, { parent: B, x: x0, y: 1.45 }); tbox(0.065, 0.08, L, red, { parent: B, x: x0, y: 1.28 });
        for (let z = -L / 2; z <= L / 2 + 0.01; z += 1.25) tbox(0.07, 1.0, 0.12, body, { parent: B, x: x0, y: 2.2, z });
        tbox(0.06, 2.4, L, body, { parent: B, x: -x0, y: 1.9 }); tbox(bw, 2.4, 0.06, body, { parent: B, y: 1.9, z: L / 2 }); tbox(bw, 0.9, 0.06, body, { parent: B, y: 1.25, z: -L / 2 }); tbox(bw, 1.0, 0.04, new THREE.MeshPhongMaterial({ color: '#2a3a4a', transparent: true, opacity: 0.6 }), { parent: B, y: 2.3, z: -L / 2 });
        tbox(bw, 0.55, L, toon('#1a1a1e'), { parent: B, y: 0.42 }); for (const z of [-3.4, 3.2]) for (const sx of [-1, 1]) cyl(0.48, 0.48, 0.3, toon('#1a1a1e'), { parent: B, x: sx * 1.05, y: 0.48, z, rz: Math.PI / 2 });
        K.busS = plane(1.8, 0.3, new THREE.MeshBasicMaterial({ map: sign('MAYNILA', '', 1.8, 0.3, '#1a1a1e', '#ffb030') }), { parent: B, y: 2.95, z: -L / 2 - 0.04, ry: Math.PI }); H.texts.push(K.busS);
        for (const sx of [-0.85, 0.85]) { const hl = sph(0.12, unlit('#fff6d8'), { parent: B, x: sx, y: 0.95, z: -L / 2 - 0.03, cast: false }); hl.userData.noND = true; const tl = tbox(0.2, 0.25, 0.04, unlit('#ff3a2a'), { parent: B, x: sx, y: 1.2, z: L / 2 + 0.03, cast: false }); tl.userData.noND = true; }
        for (let z = -3.8; z < 4.6; z += 1.25) for (const sx of [-0.62, 0.62]) { const s = group({ parent: B, x: sx, y: 1.06, z }); tbox(0.85, 0.12, 0.5, toon('#2a4a8a'), { parent: s, y: 0.38 }); tbox(0.85, 0.75, 0.1, toon('#2a4a8a'), { parent: s, y: 0.75, z: 0.26 }); tbox(0.06, 0.38, 0.4, toon('#3a3a42'), { parent: s, y: 0.19 }); }
        { const L2 = new THREE.PointLight('#e8f0ff', 0, 6, 1.4); L2.position.set(0, 2.9, 0); B.add(L2); L2.userData.base = 1.4; H.lights.push(L2); }
        dyn(B); }
      K.moonB = null;
    }

    // ================= kradyo: the radio studio (local x 0) + the free laundry (local x 14) =================
    { const G = group({ parent: root, x: X.kradyo }); K.radyoG = G;
      { const foam = ctex(256, 256, (g, w, h) => { g.fillStyle = '#3a3a48'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? '#323240' : '#44445a'; for (let k = 0; k < 4; k++) g.fillRect(x + 2, y + 2 + k * 8, 28, 4); } }, true);
        const R = room(G, 0, 4.4, 3.4, 2.8, foam, T.wood(), [4, 4]); K.studio = R;
        const dk = group({ parent: R, x: 0, z: -0.45 }); tbox(2.4, 0.06, 0.8, toon('#5a3e2a'), { parent: dk, y: 0.76 }); tbox(2.4, 0.74, 0.06, toon('#4a3222'), { parent: dk, y: 0.37, z: 0.36 });
        // console with sliders and blinking lights
        { const cn = group({ parent: dk, y: 0.79, z: -0.12 }); tbox(0.9, 0.06, 0.4, toon('#2a2a30'), { parent: cn }); K.leds = []; for (let i = 0; i < 12; i++) { const l = tbox(0.025, 0.012, 0.025, unlit(i % 4 === 0 ? '#ff4a3a' : '#4af08a'), { parent: cn, x: -0.38 + i * 0.07, y: 0.035, z: -0.12, cast: false }); l.userData.noND = true; K.leds.push(l); }
          K.faders = []; for (let i = 0; i < 8; i++) { const fd = tbox(0.03, 0.02, 0.05, toon('#c8ccd2'), { parent: cn, x: -0.3 + i * 0.085, y: 0.04, z: 0.05 }); K.faders.push(fd); } }
        // two mics on arms
        for (const sx of [-0.55, 0.55]) { const m = group({ parent: dk, x: sx, y: 0.79, z: -0.05 }); cyl(0.06, 0.06, 0.02, toon('#1a1a1e'), { parent: m }); cyl(0.01, 0.01, 0.4, toon('#3a3a42'), { parent: m, y: 0.2 }); const hd = group({ parent: m, y: 0.42, z: 0.12 }); cyl(0.035, 0.03, 0.16, toon('#1a1a1e'), { parent: hd, rx: 1.1 }); tbox(0.01, 0.01, 0.16, toon('#3a3a42'), { parent: m, y: 0.4, z: 0.06 }); }
        K.onAir = group({ parent: R, x: 0, y: 2.25, z: -1.62 }); tbox(0.9, 0.3, 0.06, toon('#1a1a1e'), { parent: K.onAir }); K.onAirL = plane(0.8, 0.22, new THREE.MeshBasicMaterial({ map: sign('ON AIR', '', 0.8, 0.22, '#e02a2a', '#fbfbf8') }), { parent: K.onAir, z: 0.035 }); K.onAirL.userData.noND = true;
        for (const sx of [-0.9, 0.9]) { const c = group({ parent: R, x: sx, z: -1.05 }); tbox(0.48, 0.06, 0.48, toon('#2a2a30'), { parent: c, y: 0.46 }); tbox(0.48, 0.55, 0.06, toon('#2a2a30'), { parent: c, y: 0.76, z: -0.22 }); cyl(0.03, 0.03, 0.44, toon('#5a5a62'), { parent: c, y: 0.22 }); }
        windowAt(R, -2.13, 1.55, -0.2, 1.1, 0.8, winNightP(), Math.PI / 2);
        bulb(R, 0, 2.6, -0.2, H, 2.0, '#ffd8a0', 7);
      }
      // the free laundry, night: the building, the sign, tubs on long tables, radios on the shelves, string lights, the loudspeaker pole
      { const B = group({ parent: G, x: 14 }); K.bldg = B;
        plane(30, 24, toon('#ffffff', dirt('#8e8a80', '#9a968c', '#828076', 10)), { parent: B, rx: -Math.PI / 2, y: 0.002 });
        tbox(8.4, 0.3, 4.0, toon('#e8e2d2'), { parent: B, y: 3.6, z: -3.0 }); tbox(8.4, 3.6, 0.2, toon('#f2e8cc'), { parent: B, y: 1.8, z: -5.0 }); for (const sx of [-4.1, 4.1]) tbox(0.25, 3.6, 4.0, toon('#f2e8cc'), { parent: B, x: sx, y: 1.8, z: -3.0 });
        for (const sx of [-2.8, 0, 2.8]) tbox(0.25, 3.4, 0.25, toon('#2a6ab0'), { parent: B, x: sx, y: 1.7, z: -1.05 }); tbox(8.4, 0.5, 0.25, toon('#2a6ab0'), { parent: B, y: 3.25, z: -1.05 });
        K.bldgS = plane(6.4, 0.9, new THREE.MeshBasicMaterial({ map: sign('LABAHAN AT AWITAN NI ROSA', 'LIBRE PARA SA MGA NANAY NG BARYO', 6.4, 0.9, '#fbf2d8', '#c8302a') }), { parent: B, y: 4.25, z: -1.0 }); H.texts.push(K.bldgS);
        tbox(6.6, 1.05, 0.12, toon('#2a6ab0'), { parent: B, y: 4.25, z: -1.08 });
        for (const sx of [-2.6, 0.0, 2.6]) { const t = group({ parent: B, x: sx, z: -3.4 }); tbox(1.8, 0.06, 0.8, toon('#8a6a48'), { parent: t, y: 0.7 }); for (const [a, b] of [[-0.82, -0.32], [0.82, -0.32], [-0.82, 0.32], [0.82, 0.32]]) tbox(0.06, 0.7, 0.06, toon('#5a3a1e'), { parent: t, x: a, z: b, y: 0.35 });
          for (const bx of [-0.45, 0.45]) { cyl(0.3, 0.24, 0.22, toon(clothCol[(sx * 3 + bx * 4 + 9) % 9 | 0], null, { side: THREE.DoubleSide }), { parent: t, x: bx, y: 0.84, open: true }); cyl(0.28, 0.28, 0.01, toon('#cfe8f4'), { parent: t, x: bx, y: 0.92, cast: false }); } }
        K.radios = []; for (let i = 0; i < 6; i++) { const sh = group({ parent: B, x: -3.3 + i * 1.32, y: 2.25, z: -4.75 }); tbox(0.9, 0.04, 0.35, toon('#8a6a48'), { parent: sh }); const r = mkRadioS(sh, ['#c8302a', '#2a6ab0', '#e8b830', '#3a8a5a', '#c8302a', '#6a3a9a'][i]); r.position.set(0, 0.02, 0); K.radios.push(r); }
        // the loudspeaker pole (the bayan's radio)
        { const p = group({ parent: B, x: 5.6, z: 0.6 }); cyl(0.07, 0.08, 5.0, toon('#5a5a62'), { parent: p, y: 2.5 }); for (const ry of [0.6, -0.9]) { const sp = group({ parent: p, y: 4.6, ry }); cone(0.26, 0.5, toon('#c8ccd2', null, { side: THREE.DoubleSide }), { parent: sp, z: 0.25, rx: -Math.PI / 2, open: true, seg: 16 }); } }
        K.bldgBulbs = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const b = sph(0.045, unlit(['#fff2a0', '#ffb0b0', '#b0e0ff'][(i + r) % 3]), { parent: B, x: -4 + i * 0.53, y: 3.0 - r * 0.25 - 0.18 * Math.sin((i / 15) * Math.PI), z: -0.6 + r * 1.2, cast: false }); b.userData.noND = true; K.bldgBulbs.push(b); }
        for (const [x, z] of [[-2.6, -2.5], [2.6, -2.5], [0, 0.8]]) { const L = new THREE.PointLight('#ffd8a0', 0, 10, 1.2); L.position.set(x, 3.0, z); B.add(L); L.userData.base = 2.4; H.lights.push(L); }
        // houses around + the moon above
        for (const [x, z] of [[-9, -2], [9.5, -3], [-8.5, 5], [8.5, 5.5]]) { const h = group({ parent: B, x, z }); tbox(3, 2.4, 2.4, toon('#ffffff', bamboo), { parent: h, y: 1.2 }); const rf = cone(2.5, 1.2, toon('#8a6a3a'), { parent: h, y: 3.0, seg: 4 }); rf.rotation.y = Math.PI / 4; const w = tbox(0.6, 0.5, 0.04, unlit('#ffd88a'), { parent: h, y: 1.4, z: 1.21, cast: false }); w.userData.noND = true; }
        K.moon = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshBasicMaterial({ color: '#fbf4d8', fog: false })); K.moon.position.set(-3, 10, -26); B.add(K.moon); K.moon.userData.noND = true;
        K.moonGlow = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshBasicMaterial({ color: '#fbf4d8', transparent: true, opacity: 0.18, fog: false })); K.moonGlow.position.set(-3, 10, -26.1); B.add(K.moonGlow); K.moonGlow.userData.noND = true;
      }
    }

    // the house (X.house) dressing for this story: broken radio bits on the floor, a candle on a pandesal, the champorado bowl, the pansit plate,
    // the adobo plate + the note; the door can swing; the chair near the front can be hidden
    { const hs = group({ parent: root, x: X.house }); K.hs = hs;
      K.bits = group({ parent: hs, x: 0.5, z: 0.75 }); for (let k = 0; k < 9; k++) { const b = tbox(0.05 + (k % 3) * 0.04, 0.04, 0.04 + (k % 2) * 0.05, toon(k % 3 ? '#c8302a' : '#2a2a30'), { parent: K.bits, x: 0.4 * Math.cos(k * 2.3) * (0.3 + (k % 4) * 0.2), y: 0.02, z: 0.3 * Math.sin(k * 2.3) * (0.3 + (k % 4) * 0.2) }); b.rotation.y = k; }
        { const ant = cyl(0.005, 0.005, 0.3, toon('#c8ccd2'), { parent: K.bits, x: -0.2, y: 0.01, z: 0.12, rz: Math.PI / 2 }); ant.rotation.y = 0.5; const knob = cyl(0.025, 0.025, 0.02, toon('#1a1a1e'), { parent: K.bits, x: 0.25, y: 0.01, z: -0.1 }); }
        K.bitsPan = group({ parent: K.bits, x: 0.05, z: 0.2 }); mkPandesalC(K.bitsPan, false); K.bits.visible = false;
      K.pdTable = group({ parent: hs, x: 0.32, y: 0.745, z: -0.12 }); K.pdFlame = mkPandesalC(K.pdTable, true); K.pdTable.visible = false;
      K.pansit = mkPlate(hs); K.pansit.position.set(0.75, 0.745, -0.2); K.pansit.visible = false;
      K.adobo = mkPlate(hs); K.adobo.position.set(0.5, 0.745, -0.25); K.adobo.visible = false;
      K.noteT = tbox(0.16, 0.004, 0.11, toon('#fbf6e0'), { parent: hs, x: 0.85, y: 0.748, z: -0.15, cast: false }); K.noteT.visible = false;
      K.puddle = plane(0.8, 0.5, new THREE.MeshBasicMaterial({ color: '#5a6a74', transparent: true, opacity: 0.3 }), { parent: hs, rx: -Math.PI / 2, x: 1.6, y: 0.006, z: 0.7 }); K.puddle.visible = false;
    }

    H.kkUpdate = (w) => { const k = w.kk || {}, f = w.f || 0, st = w.wind || 0;
      sw.forEach((g) => { const u = g.userData; g.rotation.set(0.12 * Math.sin(f * 0.06 + u.ph) * (1 + st * 3), 0.1 * Math.sin(f * 0.045 + u.ph * 1.3), 0.05 * Math.sin(f * 0.07 + u.ph)); });
      (K.leaves || []).forEach((l, i) => { const r = l.userData.r0; l.rotation.set(r.x + 0.05 * Math.sin(f * 0.07 + i * 0.9), r.y + 0.03 * Math.sin(f * 0.05 + i), r.z + 0.04 * Math.sin(f * 0.09 + i * 1.3)); });
      K.flags.forEach((fl) => { const u = fl.userData; fl.rotation.set(0.35 * Math.sin(f * 0.09 + u.ph), 0.25 * Math.sin(f * 0.07 + u.ph * 1.7), 0); });
      K.pistaBulbs.forEach((b, i) => (b.visible = (Math.floor(f / 12) + i) % 4 !== 0)); K.bldgBulbs.forEach((b, i) => (b.visible = (Math.floor(f / 14) + i) % 5 !== 0));
      K.hens.forEach((h) => { const i = h.userData.i, a = f * 0.006 + i * 2.1, r = 1.1 + 0.4 * i; h.position.set(2.0 + Math.cos(a) * r * (i === 2 ? -1 : 1), 0, 1.6 + Math.sin(a * 1.3) * 0.7 - i * 0.6); h.rotation.y = -a + (i === 2 ? Math.PI : 0) + Math.PI / 2; h.userData.hd.rotation.x = (Math.floor(f / 9 + i * 3) % 4 === 0) ? 0.9 : 0.1; });
      K.bub.forEach((b, i) => { const t = ((f * 0.4 + i * 9.3) % 90) / 90; b.visible = !!k.bubbles; b.position.set(-0.3 + 0.25 * Math.sin(i * 2.1) + 0.2 * t * Math.sin(f * 0.02 + i), 0.3 + t * 1.8, 0.12 + 0.2 * Math.cos(i * 1.7)); b.scale.setScalar(1 + t); b.material.opacity = 0.55 * (1 - t); });
      if (K.basin.userData.suds) K.basin.userData.suds.children.forEach((s, i) => { s.position.y = 0.012 * Math.sin(f * 0.2 + i); s.scale.setScalar(0.9 + 0.15 * Math.sin(f * 0.13 + i * 1.7)); });
      K.labaL.userData.base = k.labaNight ? 2.4 : 0; K.labaBulb.visible = !!k.labaNight; K.moonL.visible = !!k.labaNight; K.basket.visible = k.basket !== false;
      K.flood.visible = !!k.flood; K.floodT.offset.set(f * 0.0007, f * 0.0011); K.ripple.forEach((r, i) => { r.visible = !!k.flood && w.rain > 0; const t = ((f + i * 11) % 40) / 40; r.position.set(-2.2 + (i * 37 % 44) / 10, 0.46, -8 + (i * 53 % 120) / 10); r.scale.setScalar(0.3 + 2.0 * t); r.material.opacity = 0.6 * (1 - t); });
      K.flagPH.rotation.y = 0.25 * Math.sin(f * 0.08); K.trikeK.visible = !k.flood;
      K.offWinD.visible = !k.officeNight; K.offWinN.visible = !!k.officeNight;
      { const b = k.bus || [0, 0]; K.bus.position.set(1.8 + b[0], 0.02 * Math.sin(f * 0.6) * (b[1] ? 1 : 0.2), b[1]); }
      K.leds.forEach((l, i) => (l.visible = (Math.floor(f / (6 + i % 3)) + i) % 3 !== 0)); K.faders.forEach((fd, i) => (fd.position.z = 0.05 + 0.04 * Math.sin(f * 0.03 + i)));
      K.onAirL.material.color.set(Math.floor(f / 20) % 2 ? '#ffffff' : '#ff9090'); K.moonGlow.material.opacity = 0.14 + 0.06 * Math.sin(f * 0.03);
      K.radios.forEach((r, i) => { r.userData.lit.visible = !!k.radiosOn && Math.floor(f / 8 + i) % 2 === 0; r.rotation.z = k.radiosOn ? 0.01 * Math.sin(f * 0.8 + i) : 0; });
      K.bits.visible = !!k.bits; K.pdTable.visible = !!k.pandesal; K.pdFlame.visible = !!k.candleLit; if (K.pdFlame.visible) K.pdFlame.scale.set(1 + 0.12 * Math.sin(f * 0.7), 1 + 0.2 * Math.sin(f * 0.9 + 1), 1);
      K.pansit.visible = !!k.pansit; K.adobo.visible = !!k.adobo; K.noteT.visible = !!k.noteT; K.puddle.visible = !!k.puddle;
      if (H.hChair) H.hChair.visible = !k.noChair;
      if (H.hospBeat) { const flat = !!k.flat; H.hospBeat.forEach((d, i) => { if (flat) d.position.y = 0; }); }
    };
  }
