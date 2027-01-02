// "Ang Tatlong Magkakaibigan sa Sitio Condring" frame renderer: 3D characters (char3d.js) + sets (world.js), then 2D phone/app overlays (ov.js) on canvas #o.
import { THREE, camera, applyLight, LIGHTS, look, renderAll, setCam, camFromKeys, kick } from './engine.js';
import { mkWatchH, mkWheelP, mkWrench, build, mkRadioS, mkPandesalC, mkChamp, mkCassette, mkTrophy, mkLabaBasin, mkThermos, mkDiploma, mkPlate, mkLaptop, mkMilkTea, mkPhone, mkPaper, mkBag, mkMic, mkBox, mkEnvelope, mkBill, mkKey, mkPlank, mkFolder, mkSuitcase, mkLetter, mkReceipt, mkMoney, mkTatayBox, mkBilao, mkGiftNice, mkHammer, mkFrame, mkHandset, mkBunny, mkShoebox, mkTape, mkToyJeep, mkBottle, mkCone, mkDoll, mkShopBag, mkDrawing, mkCardF, mkGoldBag, mkMilk, mkBimpo, mkDnaEnv, mkBaby, mkWallet, mkCane, mkFishball, mkUmbrellaY, mkSackP, mkRingS, mkRingBox, mkTicket, mkSupotS, mkCanS, mkCash, mkGBox, mkBouquet, mkFlute, mkDuffel, mkBall, mkHelmet } from './world.js';
import { drawOverlays } from './ov.js';
import { mkPutoBilao, mkBlouse, mkBankEnv, mkKarton, mkFrameMa, mkBookO, mkPlates, mkExam, mkBand } from './ampon_world.js';
import { mkHeadphones, mkEnvW, mkPaperH, mkTuyo, mkSupotB, mkClip, mkPhotoB, mkMugH } from './himig_world.js';
import { mkKawali, mkSandok, mkBook, mkSteelBox, mkPaySlip, mkPayPile, mkPlateA, mkKnife, mkMicH } from './luto_world.js';
import { makeChar, setPose, holdPhone, armPose } from './char3d.js';
import * as STORY from './story.js';
import { transAt } from './transitions.js';
const { shotAt, worldAt, actorsAt, lookAt, TOTAL } = STORY;
const TRANSITIONS = STORY.TRANSITIONS || [];

const LG = new FontFace('LG', 'url(f/LuckiestGuy-Regular.ttf)'); await LG.load(); document.fonts.add(LG);
LIGHTS.street = { az: -35, el: 38, sun: '#9fb4ff', si: 1.1, sky: '#6f7fb8', gnd: '#3a3444', hi: 1.0, top: '#0e1430', hor: '#2c3466', fog: [18, 70], card: [1, 1, 1], sat: 1.05, gain: 1.0 };
LIGHTS.hall = { az: 15, el: 60, sun: '#ffe6c0', si: 1.4, sky: '#e8d8c0', gnd: '#5a4030', hi: 1.15, top: '#2a1a22', hor: '#4a3038', fog: [40, 200], card: [1, 1, 1], sat: 1.08, gain: 1.0 };
LIGHTS.hosp = { az: 30, el: 45, sun: '#f4f8ff', si: 1.6, sky: '#e8f2ff', gnd: '#a0a8a0', hi: 1.35, top: '#7ab0e0', hor: '#d0e4f2', fog: [40, 300], card: [1, 1, 1], sat: 1.0, gain: 1.0 };
LIGHTS.night = { az: -35, el: 38, sun: '#8fa4e8', si: 0.7, sky: '#5a6aa0', gnd: '#2a2434', hi: 0.75, top: '#0a1028', hor: '#202a58', fog: [18, 70], card: [1, 1, 1], sat: 1.0, gain: 1.0 };
LIGHTS.resto = { az: 20, el: 50, sun: '#ffd0a0', si: 1.3, sky: '#e8b890', gnd: '#5a3020', hi: 1.0, top: '#2a1418', hor: '#5a2a28', fog: [30, 200], card: [1.05, 0.95, 0.88], sat: 1.08, gain: 1.0 };
LIGHTS.dawn = { az: -40, el: 14, sun: '#ffc890', si: 2.3, sky: '#f0c8b0', gnd: '#6a5a6a', hi: 1.05, top: '#5a7ac8', hor: '#ffb48a', fog: [60, 400], card: [1.05, 0.96, 0.9], sat: 1.12, gain: 1.0 };
LIGHTS.gloom = { az: -20, el: 45, sun: '#c8d0e0', si: 1.4, sky: '#9aa4b8', gnd: '#5a5a60', hi: 1.1, top: '#5a6478', hor: '#9aa0ac', fog: [30, 220], card: [0.95, 0.97, 1], sat: 0.9, gain: 1.0 };
LIGHTS.storm = { az: -35, el: 50, sun: '#8a9ac8', si: 0.8, sky: '#55607e', gnd: '#2a2a34', hi: 0.9, top: '#0a0e1c', hor: '#262c44', fog: [8, 40], card: [1, 1, 1], sat: 0.85, gain: 0.95 };
LIGHTS.home = { az: 25, el: 50, sun: '#ffcf98', si: 0.95, sky: '#c89a78', gnd: '#3a2a22', hi: 0.95, top: '#1a1020', hor: '#3a2430', fog: [30, 200], card: [1.04, 0.96, 0.9], sat: 1.06, gain: 1.0 };
LIGHTS.day = { az: -35, el: 48, sun: '#fff2dc', si: 2.0, sky: '#cfe4f6', gnd: '#7a6a5a', hi: 1.15, top: '#5aa0e0', hor: '#cfe4f2', fog: [60, 400], card: [1, 1, 1], sat: 1.08, gain: 1.0 };
LIGHTS.mkt = { az: 15, el: 62, sun: '#fff0d8', si: 1.5, sky: '#eadfcc', gnd: '#8a8478', hi: 1.3, top: '#9ab8d8', hor: '#e8e0d0', fog: [40, 220], card: [1.02, 1, 0.97], sat: 1.06, gain: 1.0 };
LIGHTS.dusk = { az: -30, el: 12, sun: '#ff9a6a', si: 1.3, sky: '#a87a8a', gnd: '#3a2a34', hi: 0.95, top: '#2a2a5a', hor: '#e0886a', fog: [30, 180], card: [1.04, 0.95, 0.92], sat: 1.04, gain: 1.0 };
LIGHTS.mktE = { az: -20, el: 30, sun: '#ffc890', si: 1.3, sky: '#c8a8a0', gnd: '#5a4a48', hi: 1.15, top: '#3a3a6a', hor: '#c88a70', fog: [30, 200], card: [1.04, 0.96, 0.9], sat: 1.04, gain: 1.0 };
LIGHTS.mktN = { az: -25, el: 45, sun: '#c0c8f0', si: 0.9, sky: '#8a90b8', gnd: '#3a3440', hi: 1.15, top: '#10142e', hor: '#2a3060', fog: [25, 120], card: [0.95, 0.93, 1], sat: 1.0, gain: 1.0 };
LIGHTS.mall = { az: 20, el: 60, sun: '#fff6e8', si: 1.4, sky: '#f2ece0', gnd: '#a09888', hi: 1.35, top: '#d8d0c0', hor: '#f0e8dc', fog: [40, 220], card: [1, 1, 1], sat: 1.08, gain: 1.0 };
LIGHTS.flash = { az: -50, el: 25, sun: '#ffc890', si: 1.5, sky: '#f0d0a8', gnd: '#7a5a48', hi: 1.15, top: '#c8a080', hor: '#f0c898', fog: [30, 200], card: [1.06, 0.96, 0.86], sat: 0.85, gain: 1.0 };
LIGHTS.party = { az: 10, el: 55, sun: '#ffd8a8', si: 0.9, sky: '#8a7090', gnd: '#3a2a2a', hi: 1.0, top: '#0e1028', hor: '#2a2448', fog: [30, 160], card: [1.04, 0.97, 0.92], sat: 1.08, gain: 1.0 };
const H = build();
const CH = {}; import { DEFS } from './char3d.js';
{ const SK = ['#c08a5e', '#d8a67c', '#9a6440', '#b8784a', '#c98a5e', '#a8704a', '#d29a70', '#b88a60', '#c8926a']; const HR = ['bun', 'neat', 'bob', 'messy', 'long', 'neat', 'pony', 'curls', 'neat'];
  for (let i = 1; i <= 9; i++) DEFS['gsB' + i] = { ...DEFS['gst' + (((i + 3) % 9) + 1)], skin: SK[i - 1], hair: HR[i - 1] }; }
Object.assign(DEFS, { gM2: { ...DEFS.gM, skin: '#c48a5e', hair: 'messy' }, gF2: { ...DEFS.gF, hair: 'bob', skin: '#b8784a' }, gM3: { ...DEFS.gM, skin: '#d8a67c', torso: 'toga', h: 1.7 }, gF3: { ...DEFS.gF, hair: 'bun', skin: '#c8926a', torso: 'toga' } });
for (const k of ['kkPaoY', 'kkPaoT', 'kkPaoE', 'kkPaoF', 'kkPaoR', 'kkBata', 'kkBataS', 'kkRosaY', 'kkRosaYs', 'kkRosa', 'kkRosaO', 'kkRosaOn', 'kkRosaH', 'kkHost', 'kkClass', 'kkCl2', 'kkCl3', 'kkNurse', 'kkTess', 'kkDJ', 'kkCash', 'kkTatay', 'kkCr1', 'kkCr2', 'kkCr3', 'kkCr4', 'kkKid', 'kkM1', 'kkM2', 'kkPaoC', 'kkPaoEh', 'kkPaoYd']) CH[k] = makeChar(k);
for (const k of ['kyMarcoKb', 'gM3', 'gM2', 'gF3', 'liaGrad', 'rinaGrad', 'trinaGrad', 'kyMarcoK', 'kyJeromeK', 'kyJeromeKs', 'kyMarcoT', 'kyJeromeY', 'kyMarco', 'kyMarcoW', 'kyMarcoG', 'kyMarcoE', 'kyMarcoC', 'kyJerome', 'kyJeromeC', 'kyJeromeS', 'kyJeromeH', 'kyJeromeE', 'kyNanay', 'kyNanayO', 'kyNanayH', 'kyRamon', 'kyJoy', 'kyJoyT', 'kyNurse', 'kyEmcee', 'kkCr2', 'kkCr3', 'kkM1', 'kkM2', 'kkCl2', 'kkCl3', 'kkCr1', 'kkCr4', 'kkTatay', 'kkKid']) if (!CH[k] && DEFS[k]) CH[k] = makeChar(k);
for (const k of ['hrLitoK', 'hrBenK', 'hrLito', 'hrLitoN', 'hrLitoH', 'hrLitoB', 'hrBen', 'hrBenT', 'hrBenH', 'hrBenE', 'hrCora', 'hrCoraH', 'hrCoraO', 'hrCoraE', 'hrAgent', 'hrDoc', 'hrBining', 'hrStud1', 'hrStud2', 'hrStud3', 'kkCr1', 'kkCl3', 'kkKid', 'kkCl2', 'kkCr3', 'kkTatay']) if (!CH[k] && DEFS[k]) CH[k] = makeChar(k);
for (const k of ['pari','gM3','gF3','hrStud1','hrStud2','hrStud3','kkCl2','kkCl3','kkCr1','kkCr2','kkCr3','kkCr4','kkM1','kkM2','luGuest1','luGuest2','hmKid1','hmBro','dnT','dnS','dnSA','dnG','dnW','dnB','dnC','bbT','bbP','bbK','joy','mcG','secA','ppS','ppH','ppO','elA','elC','elW','procT']) if (!CH[k] && DEFS[k]) CH[k] = makeChar(k);
for (const k of ['nsY','nsH','nsWet','nsWed','nsWed2','nsM','nsT','lzY','lzYo','lzW','lzH','lzP','dory','himig','himigC','hmCora','hmCoraN','marga','margaW','gina','hmDoc','hmKid1','hmKid2','hmKid3','hmBro','hmBand1']) if (!CH[k] && DEFS[k]) CH[k] = makeChar(k);
for (const k of ['luCelia','luCeliaP','luCeliaF','luCeliaE','luCeliaK','luCeliaKB','luCeliaKW','luPacing','luAmanda','luAmandaY','luAmandaG','luAmandaO','luIslaw','luIslawH','luMika','luHost','luClerk','luJudge','luCook1','luCook2','luGuest1','luGuest2','luApo']) if (!CH[k] && DEFS[k]) CH[k] = makeChar(k);
import { scene } from './engine.js';
const mkCupN = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 16), new THREE.MeshToonMaterial({ color: '#f2f2ee' })); c.position.y = 0.05; p.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.025, 16), new THREE.MeshToonMaterial({ color: '#d83a2a' })); b.position.y = 0.075; p.add(b); return p; };
const mkCamP = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, 0.03), new THREE.MeshToonMaterial({ color: '#1a1a1e' })); p.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), new THREE.MeshToonMaterial({ color: '#4a5a6a' })); l.rotation.x = Math.PI / 2; l.position.z = 0.02; p.add(l); p.visible = false; return p; };
const T3 = (c) => new THREE.MeshToonMaterial({ color: c });
const mkTray = (parent) => { const p = new THREE.Group(); parent.add(p); const t = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.24), T3('#8a5a2e')); p.add(t); for (const [x, z] of [[-0.1, -0.05], [0.0, 0.06], [0.1, -0.04]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.07, 14), T3('#f6f2ea')); c.position.set(x, 0.045, z); p.add(c); const k = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.005, 14), T3('#5a3418')); k.position.set(x, 0.078, z); p.add(k); } p.visible = false; return p; };
const mkNb = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.02), T3('#7a1e2a')); p.add(b); const pg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.021), T3('#f6f0e0')); pg.position.x = 0.006; p.add(pg); p.visible = false; return p; };
const mkBrief = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.09), T3('#16161a')); p.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 8, 16, Math.PI), T3('#2a2a30')); h.position.y = 0.15; p.add(h); for (const x of [-0.12, 0.12]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.095), T3('#c8a040')); l.position.set(x, 0.12, 0); p.add(l); } p.visible = false; return p; };
const mkPlans = (parent) => { const p = new THREE.Group(); parent.add(p); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 14), T3('#dce8f4')); r.rotation.z = Math.PI / 2; p.add(r); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.04, 14), T3('#2a5aa0')); b.rotation.z = Math.PI / 2; p.add(b); return p; };
const mkBlock = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.2), T3('#9a9a94')); b.castShadow = true; p.add(b); for (const x of [-0.1, 0.1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.202, 0.12), T3('#6a6a64')); h.position.x = x; p.add(h); } return p; };
const mkSandp = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.08), T3('#8a5a2e')); p.add(b); const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.01, 0.085), T3('#c8a870')); s2.position.y = -0.024; p.add(s2); return p; };
const PR = { phone: mkPhone(scene), phone2: mkPhone(scene), box: mkBox(scene), paper: mkPaper(scene), bag: mkBag(scene), bill: mkBill(scene), key: mkKey(scene), plank: mkPlank(scene), folder: mkFolder(scene), case1: mkSuitcase(scene, '#c8287a'), case2: mkSuitcase(scene, '#3a8ad0'), case3: mkSuitcase(scene, '#f2c230'), letter: mkLetter(scene), receipt: mkReceipt(scene), money: mkMoney(scene), tbox: mkTatayBox(scene, false), cam: mkCamP(scene), tray: mkTray(scene), nb: mkNb(scene), brief: mkBrief(scene), env: mkEnvelope(scene), bilao: mkBilao(scene), gift: mkGiftNice(scene), hammer: mkHammer(scene), frame: mkFrame(scene), plans: mkPlans(scene), block: mkBlock(scene), sandp: mkSandp(scene) };
Object.assign(PR, { handset: mkHandset(scene), handsetB: mkHandset(scene, '#2a2a30'), bunny: mkBunny(scene), shoebox: mkShoebox(scene), tape: mkTape(scene), cell: mkPhone(scene) });
Object.assign(PR, { jeep: mkToyJeep(scene), bottle: mkBottle(scene), cone: mkCone(scene), doll: mkDoll(scene), sbag: mkShopBag(scene), sbag2: mkShopBag(scene, '#2a8ac8'), drawing: mkDrawing(scene), cardF: mkCardF(scene), gbag: mkGoldBag(scene), milk: mkMilk(scene), bimpo: mkBimpo(scene), dna: mkDnaEnv(scene), baby: mkBaby(scene), wallet: mkWallet(scene), pansit: mkBilao(scene), cell2: mkPhone(scene), mic: mkMic(scene) });
Object.assign(PR, { cane: mkCane(scene), fish: mkFishball(scene), umbY: mkUmbrellaY(scene), sack: mkSackP(scene), key2: mkKey(scene) });
const mkBroomP = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.25, 8), T3('#c8a060')); h.position.y = -0.45; p.add(h); const b = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 10), T3('#d8c080')); b.position.y = -1.15; p.add(b); return p; };
Object.assign(PR, { ring: mkRingS(scene), ringB: mkRingBox(scene), tk: mkTicket(scene), supot: mkSupotS(scene), can: mkCanS(scene), cash: mkCash(scene), gbox: mkGBox(scene), broomP: mkBroomP(scene), ringT: mkRingS(scene) });
Object.assign(PR, { bouquet: mkBouquet(scene), bouquet2: mkBouquet(scene), flute: mkFlute(scene), flute2: mkFlute(scene), duffel: mkDuffel(scene), ball: mkBall(scene), helmet: mkHelmet(scene), env: mkEnvelope(scene), mic: mkMic(scene), ringK: mkRingS(scene), ringBox: mkRingBox(scene), suit: mkSuitcase(scene, '#2a3a5a') });
const mkSopasC = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.1, 18), T3('#f2f0ea')); b.position.y = 0.05; p.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 18), T3('#3a8ad0')); l.position.y = 0.105; p.add(l); const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.16), T3('#c8302a')); s2.position.y = -0.006; p.add(s2); return p; };
Object.assign(PR, { cupK: mkCupN(scene), cupJ: mkCupN(scene), sopasC: mkSopasC(scene), flute3: mkFlute(scene), phoneJ: mkPhone(scene), phoneK: mkPhone(scene), bibingka: mkBilao(scene), box2: mkBox(scene) });
Object.assign(PR, { tapeR: mkTape(scene) });
const mkRobotP = (parent) => { const p = new THREE.Group(); parent.add(p); const m = T3('#c8ccd2'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.06), m); p.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.06), m); h.position.y = 0.09; p.add(h);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#3ad8e8' })); e.position.set(s * 0.018, 0.095, 0.031); p.add(e); } const a = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 6), T3('#e04a3a')); a.position.y = 0.14; p.add(a); p.visible = false; return p; };
const mkPutoP = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.04, 16), T3('#fbfaf2')); p.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.01, 12), T3('#f2c230')); c.position.y = 0.024; p.add(c); p.visible = false; return p; };
Object.assign(PR, { robotP: mkRobotP(scene), putoP: mkPutoP(scene), bilaoH: mkBilao(scene), bill2: mkBill(scene), phoneL: mkPhone(scene), paper2: mkPaper(scene) });
Object.assign(PR, { laptop: mkLaptop(scene), mtea: mkMilkTea(scene), dipl: mkDiploma(scene), plate: mkPlate(scene), books: mkNb(scene), bagN: mkBag(scene) });

// "Kwarenta": two ₱20 bills (kwarenta), the folded note, the clear water bottle, the red baunan (closed / open with the bills + note), the pandesal paper bag, the nurse's lunch bag
const mkBills40 = (parent) => { const p = new THREE.Group(); parent.add(p); for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.003), T3(k ? '#e8884a' : '#f09a5a')); b.position.set(k * 0.012, k * 0.008, k * 0.004); b.rotation.z = k * 0.12; p.add(b); const m = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), T3('#c86a2a')); m.position.set(k * 0.012 + 0.03, k * 0.008, k * 0.004 + 0.002); p.add(m); } p.visible = false; return p; };
const mkNoteK = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.003), T3('#fbf3d6')); p.add(b); for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.004), T3('#4a5aa0')); l.position.set(0, 0.018 - k * 0.016, 0.002); p.add(l); } p.visible = false; return p; };
const mkWater = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.2, 16), new THREE.MeshPhongMaterial({ color: '#d8eef8', transparent: true, opacity: 0.55, shininess: 100 })); b.position.y = 0.1; p.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.12, 16), new THREE.MeshPhongMaterial({ color: '#a8d8f0', transparent: true, opacity: 0.6 })); w.position.y = 0.065; p.add(w); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.03, 12), T3('#2a6ab0')); c.position.y = 0.215; p.add(c); p.visible = false; return p; };
const mkBaunan = (parent, open) => { const p = new THREE.Group(); parent.add(p); const red = T3('#e8584a'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.16), red); b.position.y = 0.035; p.add(b);
  if (!open) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.022, 0.17), T3('#f6f2ea')); l.position.y = 0.08; p.add(l); const c = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.172), red); c.position.y = 0.075; p.add(c); }
  else { const in1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.14), T3('#f6f2ea')); in1.position.y = 0.068; p.add(in1); const l = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.022, 0.17), T3('#f6f2ea')); l.position.set(0, 0.11, -0.12); l.rotation.x = -1.25; p.add(l);
    for (let k = 0; k < 2; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.003, 0.06), T3(k ? '#e8884a' : '#f09a5a')); bl.position.set(-0.03 + k * 0.012, 0.075 + k * 0.003, 0.0 + k * 0.01); bl.rotation.y = k * 0.15; p.add(bl); }
    const n = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.003, 0.06), T3('#fbf3d6')); n.position.set(0.06, 0.08, 0.02); n.rotation.y = -0.3; p.add(n); for (let k = 0; k < 3; k++) { const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.003, 0.005), T3('#4a5aa0')); l2.position.set(0.06, 0.082, 0.0 + k * 0.016); l2.rotation.y = -0.3; p.add(l2); } }
  p.visible = false; return p; };
const mkLunchBag = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.12), T3('#3aa0a0')); b.position.y = -0.1; p.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 14, Math.PI), T3('#2a7a7a')); h.position.y = -0.02; p.add(h); p.visible = false; return p; };
const mkPanBag = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.08), T3('#d8b888')); b.position.y = -0.1; p.add(b); p.visible = false; return p; };
const mkPan1 = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), T3('#c8863a')); b.scale.set(1.25, 0.85, 1); p.add(b); p.visible = false; return p; };
Object.assign(PR, { pan1: mkPan1(scene), bills40: mkBills40(scene), bills40b: mkBills40(scene), noteK: mkNoteK(scene), water: mkWater(scene), baunC: mkBaunan(scene, false), baunE: mkBaunan(scene, false), baunO: mkBaunan(scene, true), lunchBag: mkLunchBag(scene), panBag: mkPanBag(scene) });
// "Ang Payong sa Bag Ko": the folded umbrella, the small plastic with the bills + note, the thermos, the towel, the gym dumbbell
const mkFoldU = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.24, 12), T3('#2a5aa8')); b.rotation.x = Math.PI / 2; p.add(b); const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.2), T3('#1f4a8a')); s.position.set(0, 0.03, 0); p.add(s); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 10), T3('#3a2a1e')); h.rotation.x = Math.PI / 2; h.position.z = -0.14; p.add(h); return p; };
const mkPlastic = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.008, 0.08), new THREE.MeshToonMaterial({ color: '#e8f2f6', transparent: true, opacity: 0.75 })); p.add(b); const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.006, 0.05), T3('#6ab06a')); m.position.y = 0.001; p.add(m); const n = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.007, 0.04), T3('#fbf6e4')); n.position.set(0.02, 0.003, 0.01); p.add(n); return p; };
const mkDumb = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 10), T3('#c8ccd0')); h.rotation.z = Math.PI / 2; p.add(h); for (const x of [-0.1, 0.1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 14), T3('#1a1a1e')); w.rotation.z = Math.PI / 2; w.position.x = x; p.add(w); } return p; };
Object.assign(PR, { foldU: mkFoldU(scene), foldU2: mkFoldU(scene), plastic: mkPlastic(scene), thermP: mkThermos(scene), towel: mkBimpo(scene), dumb: mkDumb(scene), phT: mkPhone(scene), phR: mkPhone(scene), phD: mkPhone(scene), bagT: mkBag(scene), umbO: mkUmbrellaY(scene) });
// Walang Mararating: the cement sack on the shoulder, Anton's notebook, the bottles, the turon on a stick, the palamig cup, the pot (bayanihan), Mama's suitcase, the scissors
const mkTuron = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10), T3('#c8862a')); b.rotation.z = Math.PI / 2; p.add(b); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.18, 6), T3('#e8d8a8')); st.position.set(0.12, 0, 0); st.rotation.z = Math.PI / 2; p.add(st); return p; };
const mkCupP = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.11, 14), new THREE.MeshToonMaterial({ color: '#e8b870', transparent: true, opacity: 0.85 })); p.add(c); const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), T3('#d8302a')); s2.position.set(0.01, 0.08, 0); p.add(s2); return p; };
const mkGlassT = (parent) => { const p = new THREE.Group(); parent.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.08, 14), new THREE.MeshToonMaterial({ color: '#e8c070', transparent: true, opacity: 0.8 })); p.add(c); return p; };
const mkScis = (parent) => { const p = new THREE.Group(); parent.add(p); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, 0.12), T3('#c8ccd2')); b.rotation.y = s * 0.2; b.position.z = 0.05; p.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 12), T3('#c8202a')); r.position.set(s * 0.02, 0, -0.03); r.rotation.x = Math.PI / 2; p.add(r); } return p; };
const mkPotP = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.2, 20), T3('#b8bec4')); p.add(b); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), T3('#2a2a30')); h.position.set(s * 0.18, 0.06, 0); h.rotation.y = Math.PI / 2; p.add(h); } return p; };
Object.assign(PR, { sackM: mkSackP(scene), nbA: mkNb(scene), nbN: mkNb(scene), btl1: mkBottle(scene), btl2: mkBottle(scene), glassB: mkGlassT(scene), glassN: mkGlassT(scene), turon: mkTuron(scene), turon2: mkTuron(scene), cupP: mkCupP(scene), cupP2: mkCupP(scene),
  potA: mkPotP(scene), caseM: mkSuitcase(scene, '#8a2a3a'), phN: mkPhone(scene), phM: mkPhone(scene), scis: mkScis(scene), plateK: mkPlate(scene), plateK2: mkPlate(scene), plateB: mkPlate(scene), medal: mkPlate(scene) });
// Pasalubong ni Nanay: the white polo (folded / held open), the banana-leaf balot packs, the pansit plate, the light-up shoe lights, the spoon
const mkPoloF = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.22), T3('#fbfbf8')); p.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.05), T3('#e6e6e0')); c.position.set(0, 0.035, -0.07); p.add(c); for (const x of [-0.03, 0.03]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 4), T3('#c8c8c2')); k.position.set(0, 0.027, x); p.add(k); } return p; };
const mkPoloH = (parent) => { const p = new THREE.Group(); parent.add(p); const m = T3('#fbfbf8'); const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.015), m); b.position.y = -0.22; p.add(b); for (const s of [-1, 1]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 0.015), m); sl.position.set(s * 0.25, -0.06, 0); sl.rotation.z = s * 0.5; p.add(sl); } const c = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.02), T3('#e6e6e0')); c.position.y = 0.01; p.add(c); return p; };
const mkBalot = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.15), T3('#4a9a3a')); p.add(b); const s = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.065, 0.02), T3('#e8d8a8')); p.add(s); const pl = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.07, 0.16), new THREE.MeshToonMaterial({ color: '#eef6f8', transparent: true, opacity: 0.3 })); p.add(pl); return p; };
const mkPlateP = (parent) => { const p = new THREE.Group(); parent.add(p); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.02, 24), T3('#f4f4f0')); p.add(pl); const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), T3('#d8a850')); m.scale.set(1, 0.35, 1); m.position.y = 0.02; p.add(m); for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 4), T3(['#e8702a', '#4a9a3a'][k % 2])); c.position.set(0.035 * Math.cos(k), 0.04, 0.035 * Math.sin(k)); p.add(c); } return p; };
const mkLite = (c) => (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.018, 0.2), new THREE.MeshBasicMaterial({ color: c })); p.add(b); return p; };
const mkSpoon = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), T3('#c8ccd2')); h.rotation.x = Math.PI / 2; p.add(h); const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), T3('#c8ccd2')); b.scale.set(1, 0.4, 1.3); b.position.z = 0.08; p.add(b); return p; };
Object.assign(PR, { poloF: mkPoloF(scene), poloH: mkPoloH(scene), balot: mkBalot(scene), balot2: mkBalot(scene), balot3: mkBalot(scene), plateP: mkPlateP(scene), plateE: mkPlate(scene), liteR1: mkLite('#ff3a4a')(scene), liteR2: mkLite('#ff3a4a')(scene), liteB1: mkLite('#3ab0ff')(scene), liteB2: mkLite('#3ab0ff')(scene), spoon: mkSpoon(scene), cupN: mkCupN(scene), cupJ2: mkCupN(scene), phR2: mkPhone(scene), trayR: mkTray(scene), potW: mkPotP(scene), caneS: mkCane(scene) });

// "Binigay Ko ang Lahat": a barbecue stick, the pamaypay, the sawsawan garapon
const mkStickP = (parent) => { const p = new THREE.Group(); parent.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 6), T3('#d8c090')); p.add(s); for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.032), T3(j % 2 ? '#8a3a22' : '#a0482a')); m.position.y = 0.04 + j * 0.045; p.add(m); } p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return p; };
const mkFanP = (parent) => { const p = new THREE.Group(); parent.add(p); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), T3('#8a6a3a')); h.position.y = -0.08; p.add(h); const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.008), T3('#d8b878')); f.position.y = 0.08; p.add(f); for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.01, 0.01), T3('#b8945a')); l.position.set(0, 0.02 + k * 0.04, 0.005); p.add(l); } return p; };
const mkJarP = (parent) => { const p = new THREE.Group(); parent.add(p); const j = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.2, 16), new THREE.MeshPhongMaterial({ color: '#8a4a22', transparent: true, opacity: 0.88, shininess: 90 })); j.position.y = 0.1; p.add(j); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.03, 16), T3('#e8c050')); l.position.y = 0.215; p.add(l); const lb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.005), T3('#fbf2d8')); lb.position.set(0, 0.1, 0.073); p.add(lb); return p; };
Object.assign(PR, { stick: mkStickP(scene), stick2: mkStickP(scene), fanP: mkFanP(scene), jarP: mkJarP(scene) });
// "Next Time" props: the medal on a ribbon, the laundry basin on its low table, the bundle of clothes Lola throws, the shift-leader badge
const mkMedalN = (parent) => { const p = new THREE.Group(); parent.add(p); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 20), T3('#f2c230')); d.rotation.x = Math.PI / 2; p.add(d); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 16), T3('#d8a020')); s.rotation.x = Math.PI / 2; p.add(s);
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.006), T3(sx < 0 ? '#1f3f8a' : '#c8283a')); r.position.set(sx * 0.05, 0.15, -0.004); r.rotation.z = sx * 0.35; p.add(r); } return p; };
const mkBasinT = (parent) => { const p = new THREE.Group(); parent.add(p); const t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.6), T3('#8a5a32')); t.position.y = 0.6; t.castShadow = true; p.add(t); for (const [a, b] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), T3('#5a3a1e')); l.position.set(a, 0.3, b); p.add(l); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.2, 24, 1, true), new THREE.MeshToonMaterial({ color: '#2a8ad0', side: THREE.DoubleSide })); b.position.y = 0.725; p.add(b); const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.01, 24), T3('#2a8ad0')); bb.position.y = 0.63; p.add(bb);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.01, 24), T3('#cfe8f4')); w.position.y = 0.79; p.add(w); for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), T3('#fbfbf8')); f.position.set(0.18 * Math.cos(k * 0.7), 0.8, 0.16 * Math.sin(k * 0.7)); f.scale.set(1.4, 0.4, 1); p.add(f); }
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.18), T3(['#e8486a', '#2a6aa8', '#f2c84a', '#3a8a5a', '#fbfbf8'][k])); c.position.set(-0.32 + 0.03 * k, 0.64 + 0.04 * k, -0.18); c.rotation.y = 0.3 * k; p.add(c); } return p; };
const mkClothesN = (parent) => { const p = new THREE.Group(); parent.add(p); for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.26 - 0.02 * k, 0.05, 0.2), T3(['#c86a9a', '#2a6aa8', '#f2c84a', '#3a8a5a', '#e8e2d8', '#8a3a2a'][k])); c.position.set(0.02 * Math.sin(k * 2), 0.05 * k, 0.02 * Math.cos(k * 3)); c.rotation.y = 0.5 * k; p.add(c); } return p; };
const mkBadgeN = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.035, 0.006), T3('#f2c230')); p.add(b); return p; };
const mkGuitar = (parent) => { const p = new THREE.Group(); parent.add(p); const T = (c) => new THREE.MeshToonMaterial({ color: c });
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 24), T('#c8843a')); b1.rotation.x = Math.PI / 2; b1.position.y = -0.1; p.add(b1);
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 24), T('#c8843a')); b2.rotation.x = Math.PI / 2; b2.position.y = 0.12; p.add(b2);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.092, 16), T('#2a1a10')); hole.rotation.x = Math.PI / 2; hole.position.y = 0.04; p.add(hole);
  const nk = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.03), T('#4a2a14')); nk.position.y = 0.44; p.add(nk); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.035), T('#2a1a10')); hd.position.y = 0.69; p.add(hd);
  p.visible = false; return p; };
Object.assign(PR, { guitar: mkGuitar(scene), medalN: mkMedalN(scene), basinT: mkBasinT(scene), clothesN: mkClothesN(scene), clothesN2: mkClothesN(scene), badgeN: mkBadgeN(scene), giftI: mkGBox(scene), duffelN: mkDuffel(scene), helmetN: mkHelmet(scene) });

Object.assign(PR, { putoB: mkPutoBilao(scene), putoB2: mkPutoBilao(scene), blouse: mkBlouse(scene), bankEnv: mkBankEnv(scene), karton: mkKarton(scene), frameMa: mkFrameMa(scene), frameMa2: mkFrameMa(scene), bookA: mkBookO(scene), bookA2: mkBookO(scene), plates: mkPlates(scene), exam: mkExam(scene), exam2: mkExam(scene), exam3: mkExam(scene), exam4: mkExam(scene), exam5: mkExam(scene), band: mkBand(scene) });
Object.assign(PR, { hp: mkHeadphones(scene), envW: mkEnvW(scene), envW3: mkEnvW(scene, 3), envW2: mkEnvW(scene), paperH: mkPaperH(scene), paperH2: mkPaperH(scene), tuyo: mkTuyo(scene), supotB: mkSupotB(scene), supotB2: mkSupotB(scene), clipH: mkClip(scene), photoB: mkPhotoB(scene), mugH: mkMugH(scene), mugH2: mkMugH(scene), guitar2: mkGuitar(scene), micH2: mkMicH(scene), keyH: mkKey(scene), duffelH: mkDuffel(scene), caseH: mkSuitcase(scene, '#5a2a3a'), bqH: mkBouquet(scene), medalH: mkMedalN(scene), champH: mkChamp(scene) });
// "Sabay Tayong Uuwi": the kabibe on a red string, a puto, the fish basin a fisherman carries
const mkShellP = (parent) => { const p = new THREE.Group(); parent.add(p); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), T3('#f6d8c4')); sh.scale.set(1, 0.35, 0.9); sh.rotation.x = Math.PI / 2; p.add(sh);
  for (let k = -2; k <= 2; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.08, 0.006), T3('#d8a888')); r.position.set(k * 0.014, 0.0, 0.012); r.rotation.z = k * 0.28; p.add(r); }
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.003, 6, 24), T3('#c8302a')); st.position.y = 0.06; p.add(st); return p; };
const mkPutoS = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.03, 16), T3('#fbf8ee')); p.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 10), T3('#f2c230')); c.position.y = 0.017; p.add(c); return p; };
const mkBasinP = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.2, 20, 1, true), new THREE.MeshToonMaterial({ color: '#2a6ab0', side: THREE.DoubleSide })); p.add(b);
  const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.01, 20), T3('#2a6ab0')); bt.position.y = -0.1; p.add(bt);
  for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), T3('#b8c4cc')); f.scale.set(2.2, 0.6, 1); f.position.set(0.1 * Math.cos(k), 0.06, 0.1 * Math.sin(k)); f.rotation.y = k; p.add(f); } return p; };
Object.assign(PR, { shell: mkShellP(scene), puto: mkPutoS(scene), basinF: mkBasinP(scene), basinF2: mkBasinP(scene) });
// "Kaya Ko Pa, 'Nak": the red radio (whole / taped), the champorado bowl, the cassette, the ledger notebook, the phone, the mic, the trophy, the laundry basin, the bayong
const mkBayong = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.34, 6, 1, true), new THREE.MeshToonMaterial({ color: '#c8a060', side: THREE.DoubleSide })); b.position.y = -0.17; p.add(b);
  const bo = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 6), T3('#b8904e')); bo.position.y = -0.34; p.add(bo); for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.202, 0.2, 0.025, 6, 1, true), new THREE.MeshToonMaterial({ color: ['#c8302a', '#2a6ab0', '#3a8a5a'][k], side: THREE.DoubleSide })); st.position.y = -0.08 - k * 0.09; p.add(st); }
  ['#e8486a', '#fbfbf8', '#f2c84a'].forEach((c, k) => { const cl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.16), T3(c)); cl.position.set(0.03 * k, -0.02 + k * 0.03, 0); cl.rotation.y = k; p.add(cl); });
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 16, Math.PI), T3('#8a6a3a')); p.add(h); p.visible = false; return p; };
const mkLedger = (parent) => { const p = new THREE.Group(); parent.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.012), T3('#3a6a9a')); p.add(b); const pg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.19, 0.013), T3('#fbf6e0')); pg.position.x = 0.004; p.add(pg); p.visible = false; return p; };
Object.assign(PR, { watchL: mkWatchH(scene, 1), watchB: mkWatchH(scene, -1), watchL2: mkWatchH(scene, 1), watchB2: mkWatchH(scene, -1), wheelK: mkWheelP(scene), wrenchL: mkWrench(scene), wrenchB: mkWrench(scene), envL: mkEnvelope(scene), envL2: mkEnvelope(scene), shoeL: mkShoebox(scene), caseB: mkSuitcase(scene, '#7a4a2a'), sumanB: mkBilao(scene), sumanE: mkBilao(scene), letterB: mkPaper(scene), rcpt: mkReceipt(scene), boardP: mkPaper(scene) });
Object.assign(PR, { radio: mkRadioS(scene, '#c8302a'), radioT: mkRadioS(scene, '#c8302a', { tape: true }), champ: mkChamp(scene), champ2: mkChamp(scene), cass: mkCassette(scene), ledger: mkLedger(scene), phoneP: mkPhone(scene), phoneR: mkPhone(scene),
  micH: mkMic(scene), trophy: mkTrophy(scene), labaB: mkLabaBasin(scene), bayong: mkBayong(scene), letterP: mkPaper(scene), hatP: mkHelmet(scene), pdHand: (() => { const g = new THREE.Group(); scene.add(g); mkPandesalC(g, true); return g; })(), shirtW: (() => { const g = new THREE.Group(); scene.add(g); const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.22), T3('#5ab4d8')); g.add(m); return g; })() });
// "Nasaan Ka Noon, Kuya?": the biscuit tin of remittance receipts (closed / open), the J-M tsinelas, the crutch, the prosthetic leg, Tito Ramon's land paper, the medal
import { mkTin, mkMedal as mkMedalK } from './world.js';
const kyTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const mkRcptPile = (parent) => { const p = new THREE.Group(); parent.add(p);
  for (let k = 0; k < 22; k++) { const t = kyTex(120, 160, (g, w, h) => { g.fillStyle = k % 3 ? '#f6f2e6' : '#fbf6d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, 20); g.fillStyle = '#fbfbf8'; g.font = 'bold 13px Arial'; g.fillText('PADALA', 8, 15); g.fillStyle = '#3a3a4a'; g.font = '12px Arial'; g.fillText('Fr: JEROME', 8, 44); g.fillText('To: ISING', 8, 62); g.fillRect(8, 74, 80, 3); g.fillRect(8, 86, 60, 3); g.font = 'bold 16px Arial'; g.fillText('P 6,000', 8, 120); });
    const pm = T3('#f2eee2'); const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.002, 0.1), [pm, pm, new THREE.MeshToonMaterial({ map: t }), pm, pm, pm]); const rr = 0.3 + (k % 5) * 0.16; m.position.set(0.11 * Math.cos(k * 2.4) * rr, 0.002 + k * 0.0012, 0.08 * Math.sin(k * 2.4) * rr); m.rotation.y = k * 0.9; p.add(m); }
  p.visible = false; return p; };
const mkTsinelas = (parent) => { const p = new THREE.Group(); parent.add(p);
  for (const [s, L] of [[-1, 'J'], [1, 'M']]) { const g = new THREE.Group(); g.position.set(s * 0.06, 0, 0); g.rotation.y = s * 0.12; p.add(g);
    const t = kyTex(64, 128, (c, w, h) => { c.fillStyle = '#2a6ab0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbfbf8'; c.font = 'bold 54px Arial'; c.textAlign = 'center'; c.fillText(L, w / 2, h * 0.66); });
    const bm = T3('#1e4a8a'); const sole = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.24), [bm, bm, new THREE.MeshToonMaterial({ map: t }), bm, bm, bm]); sole.position.y = 0.007; g.add(sole);
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 6, 14, Math.PI), T3('#e8e2d2')); st.position.set(0, 0.014, -0.03); g.add(st); }
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); p.visible = false; return p; };
const mkCrutch = (parent) => { const p = new THREE.Group(); parent.add(p); const al = T3('#b8bec8'), gr = T3('#2a2a30');
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.85, 8), al); r.position.set(s * 0.045, 0.62, 0); r.rotation.z = -s * 0.05; p.add(r); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.42, 8), al); pole.position.y = 0.2; p.add(pole); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 8), gr); tip.position.y = 0.02; p.add(tip);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.05), gr); pad.position.y = 1.06; p.add(pad); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 8), gr); hd.rotation.z = Math.PI / 2; hd.position.y = 0.72; p.add(hd);
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); p.visible = false; return p; };
const mkProsth = (parent) => { const p = new THREE.Group(); parent.add(p); const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.16, 12), T3('#c8a080')); sk.position.y = 0.42; p.add(sk);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), T3('#b8bec8')); pole.position.y = 0.2; p.add(pole); const ft = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), T3('#2a2420')); ft.scale.set(1, 0.6, 1.9); ft.position.set(0, 0.03, 0.04); p.add(ft);
  p.traverse((o) => { if (o.isMesh) o.castShadow = true; }); p.visible = false; return p; };
const mkTinO = (parent) => { const g = new THREE.Group(); parent.add(g); const t = mkTin(g, false); t.visible = true; t.userData.lid.position.set(0.24, -0.135, 0.06); const r = mkRcptPile(g); r.visible = true; r.position.set(0, 0.11, 0); r.scale.setScalar(0.9);
  const sl = mkTsinelas(g); sl.visible = true; sl.position.set(-0.03, 0.125, 0.02); sl.scale.setScalar(0.5); g.visible = false; return g; };
const mkLandP = (parent) => { const p = new THREE.Group(); parent.add(p); const t = kyTex(170, 230, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a3a'; g.font = 'bold 15px Georgia'; g.textAlign = 'center'; g.fillText('KASULATAN', w / 2, 26); for (let y = 46; y < 180; y += 14) g.fillRect(16, y, w - 32 - (y % 3) * 12, 3); g.strokeStyle = '#2a3a8a'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 205); g.bezierCurveTo(60, 180, 80, 220, 140, 198); g.stroke(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.23), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); p.add(m); p.visible = false; return p; };
Object.assign(PR, { tinC: mkTin(scene, false), tinO: mkTinO(scene), rcptH: mkRcptPile(scene), tsin: mkTsinelas(scene), tsinW: mkTsinelas(scene), crutch: mkCrutch(scene), prosth: mkProsth(scene), landP: mkLandP(scene), medalK: mkMedalK(scene), bagJ: mkBag(scene), letterN: mkPaper(scene), phoneM: mkPhone(scene), phoneR2: mkPhone(scene), grocR: mkBox(scene) });
Object.assign(PR, { kawali: mkKawali(scene), sandok: mkSandok(scene), book: mkBook(scene, false), bookO: mkBook(scene, true), sbox: mkSteelBox(scene, false), paySlip: mkPaySlip(scene), payPile: mkPayPile(scene), plateA: mkPlateA(scene), plateA2: mkPlateA(scene), knife: mkKnife(scene), micH: mkMicH(scene) });
for (const k in PR) PR[k].visible = false;
const PV = new THREE.Vector3(), PV2 = new THREE.Vector3();
const jointOf = (c, part, side = 1) => { const r = CH[c].rig; if (part === 'head') return r.head; if (part === 'neck') return r.neck; if (part === 'spine') return r.spine; if (part === 'foot') return r.legs.find((l) => l.s === side).ft; if (part === 'sh') return r.arms.find((a) => a.s === side).sh; if (part === 'el') return r.arms.find((a) => a.s === side).el; return r.arms.find((a) => a.s === side).hand; };

const TXT = [...H.texts]; window.__TXT = TXT;
const camState = (S, f) => { const T = transAt(f, TRANSITIONS), st0 = camFromKeys(S.cam, f); return { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) }; };
const V3 = new THREE.Vector3();
const part = (m) => { m.updateWorldMatrix(true, false); const p = m.geometry.parameters; let inn = 0, out = 0;
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 3; j++) { V3.set((i / 6 - 0.5) * p.width, (j / 3 - 0.5) * p.height, 0).applyMatrix4(m.matrixWorld);
    const c = V3.clone().applyMatrix4(camera.matrixWorldInverse); const q = V3.project(camera);
    if (c.z < 0 && Math.abs(q.x) <= 0.995 && Math.abs(q.y) <= 0.995) inn++; else out++; }
  return inn > 0 && out > 0; };
const HIDE = new Map();
const hideFor = (S) => { if (HIDE.has(S.id)) return HIDE.get(S.id); const P = TXT.map(() => []);
  for (let f = S.a; f <= S.b; f++) { setCam(camState(S, f)); camera.updateMatrixWorld(true); TXT.forEach((m, k) => P[k].push(part(m))); }
  const n = S.b - S.a + 1, frac = P.map((p) => p.filter(Boolean).length / n), hid = new Set();
  frac.forEach((c, k) => { if (c > 0.5) hid.add(k); });
  hid.frac = frac.map((c) => c.toFixed(2)); hid.P = P; HIDE.set(S.id, hid); return hid; };
const opacityAt = (S, hid, k, f) => { if (hid.has(k)) return 0; const p = hid.P[k], i = f - S.a; let o = 1;
  for (let d = -8; d <= 8; d++) { const j = i + d; if (j >= 0 && j < p.length && p[j]) o = Math.min(o, Math.abs(d) / 9); } return o; };
const OG = document.getElementById('o').getContext('2d');
window.renderFrame = (f) => {
  const S = shotAt(f), hid = hideFor(S), w = { f, ...worldAt(f) }, T = transAt(f, TRANSITIONS);
  const st0 = camFromKeys(S.cam, f), st = { ...st0, fov: st0.fov * T.fov, roll: (st0.roll || 0) + (T.roll || 0) };
  // no camera shake at all (user, 2026-12-29): the camera only glides forward/back/sideways; kicks and shake are ignored
  const sh = [0, 0];
  for (const k in CH) CH[k].root.visible = false; for (const k in PR) PR[k].visible = false;
  const acts = actorsAt(f, H, CH).concat(window.__extraActs || []);
  if (window.__poseOv) for (const a of acts) if (a.c === window.__poseOv.c) Object.assign(a, window.__poseOv);
  window.__acts = acts;
  // arms ease from one pose to the next over ~10 frames (no snapping): average the pose of the last frames
  if (!window.__noEase) { const NB = 10, hist = []; for (let k = 1; k < NB; k++) if (f - k >= S.a) hist.push(actorsAt(f - k, H, CH)); 
    for (const a of acts) { if (!a.c || a.mode === 'walk' || a.mode === 'run') continue; for (const side of ['armL', 'armR']) { const cur = armPose(a[side] || 'relax'), sum = cur.map((v) => v), n0 = [1];
      let n = 1; for (const h of hist) { const b = h.find((x) => x.c === a.c); if (!b || b.mode === 'walk' || b.mode === 'run') continue; const q = armPose(b[side] || 'relax'); for (let i = 0; i < 4; i++) sum[i] = (sum[i] || 0) + (q[i] || 0); n++; }
      if (n > 1) a[side + 'v'] = [0, 1, 2, 3].map((i) => ((sum[i] || 0)) / n); } } }
  // a standing/sitting character never snaps to a new facing: its turn is eased over the last ~9 frames (user, 2026-12-29)
  if (!window.__noEase && !window.__noTurnEase && !window.__rawOnly) { const NB = 10, hist = []; for (let k = 1; k < NB; k++) if (f - k >= S.a) hist.push(actorsAt(f - k, H, CH));
    for (const a of acts) { if (!a.c || a.ry == null) continue; let sx = Math.sin(a.ry * Math.PI / 180), cx = Math.cos(a.ry * Math.PI / 180), n = 1;
      for (const h of hist) { const b = h.find((x) => x.c === a.c); if (!b || b.ry == null) continue; sx += Math.sin(b.ry * Math.PI / 180); cx += Math.cos(b.ry * Math.PI / 180); n++; }
      if (n > 1) { const m = Math.atan2(sx, cx) * 180 / Math.PI; let dd = ((a.ry - m) % 360 + 540) % 360 - 180; if (Math.abs(dd) > 2) a.ry = a.ry - dd; } } }
  window.__ry = acts.filter((a) => a.c).map((a) => [a.c, Math.round((a.ry || 0) * 10) / 10]);
  for (const a of acts) if (a.c && CH[a.c]) setPose(CH[a.c], { f, ...a });
  for (const a of acts) if (a.p && PR[a.p]) { const o = PR[a.p]; o.visible = true; o.rotation.set(a.rx || 0, (a.ry || 0) * Math.PI / 180, a.rz || 0); o.scale.setScalar(a.s || 1);
    if (a.on) { jointOf(a.on, a.part, a.side ?? 1).getWorldPosition(PV); const off = a.off || [0, -0.08, 0], cr = CH[a.on].root.rotation.y, c = Math.cos(cr), s_ = Math.sin(cr); o.position.set(PV.x + off[0] * c + off[2] * s_, PV.y + off[1], PV.z - off[0] * s_ + off[2] * c); if (a.follow) o.rotation.y += cr; } else if (a.at) o.position.set(...a.at);
    // a phone held to read: it sits in front of the palm (never inside the hand or body) with its screen turned to the holder's eyes;
    // the screen stays dark unless a.screen is set, and its content is only shown as an overlay card while the text is being read
    if (a.read && CH[a.read]) { o.rotation.set(0, 0, 0); a.gripErr = holdPhone(CH[a.read], o, a.side ?? 1, a); }
    if (o.userData.screen) o.userData.screen.material.color.set(a.screen ? (a.screenCol || '#9fd4ff') : '#08090c'); }
  if (S.track) { const tr = typeof S.track === 'function' ? S.track(f) : S.track; jointOf(tr.c, tr.part, tr.side ?? 1).getWorldPosition(PV); const L = [PV.x + (tr.lo?.[0] || 0), PV.y + (tr.lo?.[1] || 0), PV.z + (tr.lo?.[2] || 0)];
    if (tr.c2 && CH[tr.c2] && CH[tr.c2].root.visible) { const Q = new THREE.Vector3(); jointOf(tr.c2, 'head').getWorldPosition(Q); const m = tr.mix ?? 0.5; L[0] += (Q.x - L[0]) * m; L[1] += (Q.y + (tr.lo?.[1] || 0) - L[1]) * m; L[2] += (Q.z - L[2]) * m;
      let dx = Q.x - PV.x, dz = Q.z - PV.z; const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n; const r = (tr.skew || 0) * Math.PI / 180, px = (dz * Math.cos(r) - dx * Math.sin(r)) * tr.s2, pz = (-dx * Math.cos(r) - dz * Math.sin(r)) * tr.s2;
      tr.off = [px * tr.dist, tr.up ?? 0.05, pz * tr.dist]; }
    st.look = L; st.pos = [L[0] + tr.off[0], L[1] + tr.off[1], L[2] + tr.off[2]]; if (tr.fov) st.fov = tr.fov * T.fov; if (tr.roll != null) st.roll = tr.roll; }
  { // the camera never stands still: a slow push-in through every shot plus a soft handheld drift
    const P = st.pos, L = st.look, dx = L[0] - P[0], dy = L[1] - P[1], dz = L[2] - P[2], dist = Math.hypot(dx, dy, dz) || 1, tIn = f - S.a;
    const push = Math.min(0.0006 * tIn, 0.07) * (S.noPush ? 0 : 1), hs = 0.012 * Math.min(2.5, Math.max(1, dist * 0.35));
    st.pos = [P[0] + dx * push + hs * Math.sin(f * 0.037 + 1), P[1] + dy * push + hs * 0.6 * Math.sin(f * 0.051 + 2), P[2] + dz * push + hs * Math.sin(f * 0.029 + 3)];
    st.look = [L[0] + hs * 0.4 * Math.sin(f * 0.031), L[1] + hs * 0.3 * Math.sin(f * 0.043 + 1), L[2] + hs * 0.4 * Math.sin(f * 0.027 + 2)]; }
  // smooth camera (user, 2026-12-29: no shaking): the raw path is averaged over nearby frames of the same shot, so a head that
  // snaps between poses can never jolt the camera; it only glides forward/back/sideways
  window.__raw = { pos: [...st.pos], look: [...st.look] }; if (window.__rawOnly) return;
  if (window.__camSmooth) { st.pos = window.__camSmooth.pos; st.look = window.__camSmooth.look; }
  setCam(st, sh);
  if (S.track) { camera.updateMatrixWorld(true); TXT.forEach((t) => { if (t !== H.notice && part(t)) t.userData.cut = true; else t.userData.cut = false; }); } else TXT.forEach((t) => { t.userData.cut = false; });
  applyLight(S.light || 'street', S.at || [0, 0, 2], null, 0, S.span || 9);
  H.update(w);
  for (const l of H.lights) l.intensity = (l.userData.base ?? 2.6) * (w.lampK ?? 1);
  TXT.forEach((m, k) => { const o = opacityAt(S, hid, k, f); m.visible = (m === H.notice ? !!w.notice : true) && (m.userData.gate ?? true) && o > 0.01 && !m.userData.cut; m.material.transparent = true; m.material.opacity = o; });
  const d = S.dof ? S.dof(f) : { c: 0 }, L = lookAt(f);
  look.cInf = d.c; look.focus = d.pt ? camera.position.distanceTo(new THREE.Vector3(...d.pt)) : 10;
  look.flash = L.flash || 0; Object.assign(look, T.look);
  Object.assign(look, { bloom: 0.28, rays: 0, dust: S.set === 'kbus' || S.set === 'kkalye' ? 0.1 : 0.3, warm: 0.12, time: f / 30, vig: 0.34 }, S.fx || {});
  if (L.fade) look.fade = Math.max(look.fade || 0, L.fade);
  window.__cam = { pos: camera.position.toArray(), q: camera.quaternion.toArray(), shot: S.id, ry: window.__ry };
  if (!window.__probe) renderAll();
  OG.drawImage(document.getElementById('c'), 0, 0); drawOverlays(OG, f, STORY.OVERLAYS || []);
  return true;
};

// ---------- pass-through check (window.clipReport): nothing may go through a wall, furniture or another character ----------
// solids = static set meshes (walls: taller than 1.6 m; furniture: the rest, above 0.3 m), with their world boxes.
// characters = a 0.17 m circle around the feet from 0.3 m to 1.5 m; at least GAP between two characters.
// vehicles and carts = H.movers (groups), their world boxes against the walls, furniture and characters.
const GAP = 0.42, CR = 0.17;
const OWN = new Set(); for (const k in CH) CH[k].root.traverse((o) => OWN.add(o)); for (const k in PR) PR[k].traverse((o) => OWN.add(o));
const MOV = new Set(); for (const m of H.movers || []) m.traverse((o) => MOV.add(o));
for (const t of TXT) OWN.add(t);
const SOL = []; scene.updateMatrixWorld(true);
scene.traverse((o) => { if (!o.isMesh || OWN.has(o) || MOV.has(o) || !o.geometry) return; const b = new THREE.Box3().setFromObject(o); const sz = b.getSize(new THREE.Vector3());
  if (sz.y < 0.06 && (sz.x > 1.5 || sz.z > 1.5)) return;        // floors, roads, rugs
  if (Math.max(sz.x, sz.y, sz.z) < 0.08 || b.max.y < 0.3 || b.min.y > 1.9) return;   // tiny things, things on the floor, ceilings and lamps
  if (sz.x > 6 && sz.z > 6) return;                            // ground, sky domes
  SOL.push({ o, b, wall: sz.y > 1.6, name: o.name || o.parent?.name || '', dyn: !!o.userData.dyn }); });
const seen = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const inView = (x, y, z) => { V3.set(x, y, z); const c = V3.clone().applyMatrix4(camera.matrixWorldInverse); if (c.z > 0) return false; const q = V3.project(camera); return Math.abs(q.x) < 1 && Math.abs(q.y) < 1; };
const circBox = (x, z, r, b, y0, y1) => { if (b.max.y < y0 || b.min.y > y1) return false; const dx = Math.max(b.min.x - x, 0, x - b.max.x), dz = Math.max(b.min.z - z, 0, z - b.max.z); return dx * dx + dz * dz < r * r; };
window.clipReport = (f) => { window.renderFrame(f); const acts = actorsAt(f, H, CH).filter((a) => a.c && CH[a.c]); const out = [];
  const vis = acts.filter((a) => inView(a.x, (a.y || 0) + 1.2, a.z));
  for (const s of SOL) if (s.dyn) s.b.setFromObject(s.o);
  for (const a of vis) { if (a.noClip) continue; const sitting = a.mode === 'sit' || a.mode === 'carried';
    for (const s of SOL) { if (!s.wall && sitting) continue; if (Math.abs(s.b.min.x - a.x) > 6 && Math.abs(s.b.max.x - a.x) > 6) continue; if (!seen(s.o)) continue;
      if (circBox(a.x, a.z, CR, s.b, (a.y || 0) + 0.3, (a.y || 0) + 1.5)) out.push(`${a.c} in ${s.wall ? 'WALL' : 'furniture'} ${s.name}@${s.b.min.x.toFixed(2)},${s.b.min.z.toFixed(2)}..${s.b.max.x.toFixed(2)},${s.b.max.z.toFixed(2)}`); }
    for (const b of acts) if (b !== a && a.c < b.c && !b.noClip && !(a.hugs === b.c || b.hugs === a.c)) { const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < GAP) out.push(`${a.c}~${b.c} ${d.toFixed(2)}m`); } }
  for (const m of H.movers || []) { if (!seen(m)) continue; const mb = new THREE.Box3().setFromObject(m); const c = mb.getCenter(new THREE.Vector3()); if (!inView(c.x, c.y, c.z)) continue;
    for (const s of SOL) if (seen(s.o) && s.b.intersectsBox(mb) && s.b.max.y > mb.min.y + 0.15) out.push(`${m.name || 'mover'} through ${s.wall ? 'WALL' : 'furniture'} ${s.name}`);
    for (const a of acts) if (!a.noClip && circBox(a.x, a.z, CR, mb, 0.3, 1.5)) out.push(`${m.name || 'mover'} through ${a.c}`); }
  return [...new Set(out)]; };
window.solNear = (x0, x1, z0, z1) => SOL.filter((s) => s.b.max.x > x0 && s.b.min.x < x1 && s.b.max.z > z0 && s.b.min.z < z1 && s.b.max.y > 0.2).map((s) => [s.wall ? 'W' : 'F', s.b.min.x.toFixed(2), s.b.min.z.toFixed(2), s.b.max.x.toFixed(2), s.b.max.z.toFixed(2), s.b.min.y.toFixed(2), s.b.max.y.toFixed(2)].join(' '));
window.TOTAL = TOTAL;
window.hideReport = () => STORY.SHOTS.map((S) => S.id + ":" + [...hideFor(S)].join(",") + " " + hideFor(S).frac.map((v, k) => v > 0 ? k + "=" + v : "").filter(Boolean).join(" "));
window.CH = CH; window.CAM = camera;
window.ready = true;

{ const rf = window.renderFrame, K = 12, SG = 5;
  window.renderFrame = (f) => { if (window.__noSmooth) return rf(f); const S = shotAt(f), b = S.b ?? f, acc = { pos: [0, 0, 0], look: [0, 0, 0] }; let wsum = 0;
    window.__rawOnly = true;
    for (let k = -K; k <= K; k++) { const g = Math.min(b, Math.max(S.a, f + k)); rf(g); const w = Math.exp(-(k * k) / (2 * SG * SG)); wsum += w;
      for (let i = 0; i < 3; i++) { acc.pos[i] += w * window.__raw.pos[i]; acc.look[i] += w * window.__raw.look[i]; } }
    window.__rawOnly = false; window.__camSmooth = { pos: acc.pos.map((v) => v / wsum), look: acc.look.map((v) => v / wsum) };
    const r = rf(f); window.__camSmooth = null; return r; }; }
