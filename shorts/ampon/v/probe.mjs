// node stills.mjs outdir [frames...]  (no frames: one per shot, at its middle)
import { createRequire } from 'module'; const req = createRequire(import.meta.url); const { chromium } = req('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, out, ...fr] = process.argv; const root = path.resolve('web');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.ttf') ? 'font/ttf' : 'text/html' }); r.end(d); } }); });
await new Promise((res) => srv.listen(0, res));

const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => { if (m.type() === 'error') console.log('[c]', m.text().slice(0, 200)); });
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
let frames = fr.map(Number); await pg.evaluate((nt) => { window.__probe = true; window.__noTurnEase = nt; window.__noSmooth = true; }, !!process.env.NOTURN);
if (!frames.length) frames = await pg.evaluate(async () => { const S = await import('./story.js'); return S.SHOTS.map((s) => Math.round((s.a + s.b) / 2)); });
const A0 = +fr[0], B0 = +fr[1]; const res = await pg.evaluate(({A0, B0}) => { const o = []; for (let f = A0; f <= B0; f++) { window.renderFrame(f); o.push([f, ...window.__cam.pos, ...window.__cam.q, window.__cam.shot, window.__cam.ry]); } return o; }, {A0, B0}); fs.writeFileSync(out, JSON.stringify(res)); console.log("probe", res.length); await b.close(); srv.close(); process.exit(0);
const ids = await pg.evaluate(async (fr) => { const S = await import('./story.js'); return fr.map((f) => S.shotAt(f).id); }, frames); fs.writeFileSync(path.join(out, 'ids.json'), JSON.stringify(Object.fromEntries(frames.map((f, i) => [f, ids[i]])))); console.log('done', frames.length); await b.close(); srv.close();
