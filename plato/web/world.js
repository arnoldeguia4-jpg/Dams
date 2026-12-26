// Sets for "Ang Plato ni Buboy": sala + height chart (x 0), dining (x 40), altar (x 80), porch (x 120), storm (x -60).
import { THREE, scene, toon, unlit, tbox, cyl, sph, cone, plane, group, LIGHTS } from './engine.js';
import { planks, plaster, ctex } from './paint.js';
LIGHTS.day = { az: -28, el: 44, sun: '#ffe2ae', si: 2.3, sky: '#ffe2c0', gnd: '#8a5a50', hi: 1.05, top: '#5fb4ea', hor: '#ffe6b8', fog: [60, 500], card: [1, 1, 1], sat: 1.1, gain: 1 };
LIGHTS.sad = { ...LIGHTS.day, sun: '#c9d2ff', si: 1.5, sky: '#b4bfe6', gnd: '#5a4a62', hi: .85, sat: .98 };
LIGHTS.dine = { ...LIGHTS.day, az: 14, el: 52, sun: '#ffc987', si: 2.1, sky: '#f0b98a', gnd: '#6a3f4a', hi: .9, sat: 1.08 };
LIGHTS.altar = { ...LIGHTS.day, az: 8, el: 38, sun: '#ffb068', si: 1.6, sky: '#8f86c8', gnd: '#3a2a4a', hi: .75, sat: 1.05 };
LIGHTS.gold = { ...LIGHTS.day, az: 35, el: 24, sun: '#ffb65c', si: 2.5, sky: '#ffc995', gnd: '#8a5a50', hi: .95, top: '#ff9a6a', hor: '#ffe39a' };
LIGHTS.storm = { ...LIGHTS.day, az: -20, el: 60, sun: '#9fb4ff', si: 1.0, sky: '#6d7fc0', gnd: '#1f2440', hi: .8, top: '#10142e', hor: '#38427a', card: [.8, .85, 1.05], sat: .95 };
const T = (w, h, d) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d'), w, h); return ctex(c, false); };
const FONT = '"DejaVu Sans", sans-serif';
const sawali = (a, b) => { const t = T(512, 512, (g) => { g.fillStyle = a; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = (i + j) % 2; g.fillStyle = v ? b : a; g.fillRect(i * 32, j * 32, 32, 32); g.strokeStyle = 'rgba(90,45,20,.28)'; g.lineWidth = 2; for (let k = 8; k < 32; k += 8) { g.beginPath(); v ? (g.moveTo(i * 32 + k, j * 32 + 2), g.lineTo(i * 32 + k, j * 32 + 30)) : (g.moveTo(i * 32 + 2, j * 32 + k), g.lineTo(i * 32 + 30, j * 32 + k)); g.stroke(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const outdoors = (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#6fc3ee'); gr.addColorStop(1, '#fff0c4'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6fb564'; g.beginPath(); g.ellipse(70, 250, 130, 70, 0, 0, 7); g.fill(); g.fillStyle = '#4f9a58'; g.beginPath(); g.ellipse(210, 260, 110, 80, 0, 0, 7); g.fill(); };
const win = (x, y, z, w = 1.1) => { tbox(w + .2, w + .2, .1, toon('#8a5230'), { x, y, z }); plane(w, w, unlit('#ffffff', T(256, 256, outdoors)), { x, y, z: z + .06 }); for (const k of [-1, 0, 1]) tbox(.045, w, .05, toon('#a8683a'), { x: x + k * w / 4, y, z: z + .08 }); tbox(w, .045, .05, toon('#a8683a'), { x, y, z: z + .08 }); tbox(w + .34, .07, .26, toon('#a8683a'), { x, y: y - w / 2 - .12, z: z + .12 }); };
export const MARK = (v) => .62 + v * .115;     // height of mark number v on the post
export const build = () => {
  const H = {};
  const floor = (X, base = '#a8683a') => plane(9, 9, toon('#ffffff', planks(base, 7)), { x: X, rx: -Math.PI / 2, z: 1 });
  // ---------- sala + height chart ----------
  floor(0); tbox(9, 4, .2, toon('#ffffff', sawali('#e9c07a', '#dcab62')), { y: 2, z: -1.7, tm: 1.3 }); tbox(9, .12, .1, toon('#8a5230'), { y: .06, z: -1.55 }); tbox(9, .1, .1, toon('#8a5230'), { y: 2.6, z: -1.55 });
  win(1.55, 1.45, -1.62, 1.0);
  const chart = (last) => T(520, 1640, (g) => { g.fillStyle = '#c98d55'; g.fillRect(0, 0, 520, 1640); g.strokeStyle = 'rgba(110,58,28,.35)'; g.lineWidth = 5; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(40 + i * 74, 0); g.bezierCurveTo(20 + i * 74, 500, 70 + i * 74, 1000, 36 + i * 74, 1640); g.stroke(); }
    const Y = (v) => 1640 - MARK(v) * 1000; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(70,34,20,.55)'; g.fillRect(257, 0, 6, 1640);
    const mk = (x, v, yr, col) => { g.strokeStyle = col; g.lineWidth = 12; g.beginPath(); g.moveTo(x - 104, Y(v)); g.lineTo(x + 104, Y(v)); g.stroke(); g.fillStyle = col; g.font = `900 62px ${FONT}`; g.fillText(yr, x, Y(v) - 40); };
    ['2021', '2022', '2023'].forEach((y, i) => mk(130, i + 2.7, y, '#173f8c')); ['2021', '2022', '2023', '2024', '2025', '2026'].forEach((y, i) => mk(390, i + 1.0, y, '#a3163f'));
    g.font = `900 66px ${FONT}`; g.fillStyle = '#173f8c'; g.fillText('BUBOY', 130, Y(8.1)); g.fillStyle = '#a3163f'; g.fillText('NENE', 390, Y(8.1));
    if (last) { mk(130, 6.0, '2026', '#173f8c'); g.fillStyle = '#e8303f'; const x = 130, y = Y(7.25); g.beginPath(); g.moveTo(x, y + 44); g.bezierCurveTo(x - 90, y - 16, x - 44, y - 58, x, y - 22); g.bezierCurveTo(x + 44, y - 58, x + 90, y - 16, x, y + 44); g.fill(); } });
  tbox(.6, 2.6, .12, toon('#a8683a'), { x: -.3, y: 1.3, z: -1.52 });
  H.chart = plane(.52, 1.64, toon('#ffffff', chart(false)), { x: -.3, y: .82, z: -1.455 }); H.chart2 = plane(.52, 1.64, toon('#ffffff', chart(true)), { x: -.3, y: .82, z: -1.455 });
  tbox(.8, .5, .4, toon('#ffffff', planks('#9a5a34', 4)), { x: 1.55, y: .25, z: -1.3 }); for (const [x, c] of [[1.35, '#4fb06a'], [1.72, '#5fc27a']]) { cyl(.09, .07, .15, toon('#d9643f'), { x, y: .57, z: -1.3 }); for (let i = 0; i < 5; i++) sph(.07, toon(c), { x: x + .07 * Math.cos(i * 1.3), y: .7 + (i % 2) * .05, z: -1.3 + .05 * Math.sin(i * 1.3) }); }
  // ---------- dining ----------
  { const X = 40; floor(X, '#9c5f36'); tbox(9, 4, .2, toon('#ffffff', plaster('#5fb0a4')), { x: X, y: 2, z: -1.7, tm: 2.5 }); tbox(9, .95, .1, toon('#ffffff', planks('#e9c48c', 3)), { x: X, y: .47, z: -1.56, tm: 1.2 }); tbox(9, .07, .14, toon('#a8683a'), { x: X, y: .97, z: -1.54 });
    win(X, 1.75, -1.62, .85);
    for (const k of [-1, 1]) { tbox(.62, .05, .22, toon('#a8683a'), { x: X + k * 1.05, y: 1.62, z: -1.5 }); for (let i = 0; i < 3; i++) cyl(.06, .05, .15, toon(['#ff7f6a', '#ffd23f', '#6fb7ff'][i]), { x: X + k * 1.05 - .19 + i * .19, y: 1.72, z: -1.5 }); }
    const cl = T(256, 256, (g) => { g.fillStyle = '#fff4dc'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(232,80,80,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, 256); g.fillRect(0, i * 64, 256, 32); } }); cl.wrapS = cl.wrapT = THREE.RepeatWrapping;
    tbox(2.3, .05, .9, toon('#ffffff', cl), { x: X, y: .7, z: .1, tm: .5 }); tbox(2.3, .22, .03, toon('#ffffff', cl), { x: X, y: .58, z: .56, tm: .5 }); for (const k of [-1, 1]) tbox(.09, .68, .09, toon('#8a5230'), { x: X + k * 1.0, y: .34, z: .42 });
    const wd = toon('#ffffff', planks('#c98443', 5)); for (const x of [-.72, 0, .72]) { for (const a of [-1, 1]) tbox(.055, 1.24, .055, wd, { x: X + x + a * .22, y: .62, z: -.78 }); for (const y of [1.18, 1.0, .82]) tbox(.44, .09, .045, wd, { x: X + x, y, z: -.78 }); tbox(.5, .05, .4, wd, { x: X + x, y: .46, z: -.56 }); }
    cyl(.008, .008, 1.2, toon('#2a1a20'), { x: X, y: 3.1, z: -.2 }); cone(.2, .16, toon('#e8503f'), { x: X, y: 2.52, z: -.2 }); sph(.06, unlit('#fff0b8'), { x: X, y: 2.42, z: -.2, cast: false }); }
  // ---------- altar ----------
  { const X = 80; floor(X, '#8a5230'); tbox(9, 4, .2, toon('#ffffff', sawali('#d9a865', '#c99450')), { x: X, y: 2, z: -1.7, tm: 1.3 });
    tbox(1.5, .84, .5, toon('#ffffff', planks('#8a4f2c', 9)), { x: X, y: .42, z: -1.3 }); tbox(1.62, .06, .58, toon('#a8683a'), { x: X, y: .87, z: -1.3 }); tbox(1.1, .02, .44, toon('#fffaf0'), { x: X, y: .905, z: -1.24 });
    H.flames = []; for (const x of [-.42, .42]) { cyl(.075, .09, .04, toon('#e8c25a'), { x: X + x, y: .93, z: -1.12 }); cyl(.035, .035, .24, unlit('#ffe9c4'), { x: X + x, y: 1.06, z: -1.12 }); H.flames.push(cone(.026, .1, unlit('#ffd257'), { x: X + x, y: 1.235, z: -1.12, cast: false })); }
    for (let i = 0; i < 15; i++) { const a = Math.PI * (i / 14); sph(.026, unlit(i % 7 === 3 ? '#ffc93a' : '#fff3dc'), { x: X - .27 * Math.cos(a), y: 1.0 - .055 * Math.sin(a), z: -1.04 }); } }
  // ---------- porch ----------
  { const X = 120; plane(60, 40, toon('#8cc668'), { x: X, y: -.42, z: -14, rx: -Math.PI / 2 }); tbox(5, .1, 2.2, toon('#ffffff', planks('#b87440', 7)), { x: X, y: -.05, z: 0 }); tbox(5, .4, .1, toon('#8a5230'), { x: X, y: -.25, z: 1.05 });
    for (const x of [-1.15, 1.15]) tbox(.13, 3.2, .13, toon('#a8683a'), { x: X + x, y: 1.6, z: -.9 }); for (const y of [.3, .62]) for (const k of [-1, 1]) tbox(1.2, .07, .07, toon('#c98443'), { x: X + k * 1.75, y, z: -.9 });
    for (const [x, z, s] of [[-3.4, -9, 1.2], [3.2, -8, 1], [5.4, -13, 1.5], [-6, -14, 1.6]]) { cyl(.12 * s, .17 * s, 3.4 * s, toon('#9a6a44'), { x: X + x, y: 1.3 * s, z }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, m = sph(.8 * s, toon(i % 2 ? '#4fa35a' : '#63b768'), { x: X + x + .75 * s * Math.cos(a), y: 3.0 * s - .1, z: z + .5 * s * Math.sin(a) }); m.scale.set(1, .22, .5); m.rotation.z = -Math.cos(a) * .5; } }
    H.sunD = sph(1.7, unlit('#fff0b0'), { x: X + .2, y: 3.0, z: -26, cast: false }); for (const [x, s] of [[-7, 3.4], [3, 2.6], [10, 4]]) { const m = sph(s, toon('#6fae5c'), { x: X + x, y: -.6, z: -20 }); m.scale.y = .5; } }
  // ---------- storm ----------
  { const X = -60; plane(40, 30, toon('#33506a'), { x: X, y: -.02, z: -8, rx: -Math.PI / 2 });
    const wt = T(512, 512, (g) => { g.fillStyle = '#3f5f9c'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 46; i++) { const x = (i * 137) % 512, y = (i * 83) % 512; g.strokeStyle = i % 3 ? '#6f92cf' : '#dbe9ff'; g.lineWidth = i % 3 ? 9 : 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 18, x + 84, y); g.stroke(); } }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(6, 1.2); H.river = wt;
    plane(24, 2.6, unlit('#ffffff', wt), { x: X, y: .012, z: -2.5, rx: -Math.PI / 2 });
    for (const [x, z, s] of [[-2.1, -5.5, 1], [1.9, -6, 1.2], [4.5, -7, 1.3], [-4.6, -7, 1.3]]) { const g0 = group({ x: X + x, z }); g0.rotation.z = -.16; cyl(.12 * s, .2 * s, 3.4 * s, toon('#3d3550'), { parent: g0, y: 1.7 * s }); for (let i = 0; i < 6; i++) { const m = sph(.75 * s, toon(i % 2 ? '#2c4a5a' : '#38596a'), { parent: g0, x: .4 + .7 * s * Math.cos(i), y: 3.4 * s + .16 * Math.sin(i * 2), z: .3 * Math.sin(i) }); m.scale.set(1.2, .24, .5); m.rotation.z = -.35 - Math.cos(i) * .4; } }
    for (const [x, z, r] of [[-1.3, -.9, .16], [1.35, -.7, .2], [.95, -3.95, .42]]) { const m = sph(r, toon('#6a7290'), { x: X + x, y: r * .3, z }); m.scale.y = .65; } }
  return H;
};
