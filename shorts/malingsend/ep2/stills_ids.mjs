// node stills.mjs outdir [frames...]  (no frames: one per shot, at its middle)
import { createRequire } from 'module'; const req = createRequire(import.meta.url); const { chromium } = req('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, out, ...fr] = process.argv; const root = path.resolve('web');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.ttf') ? 'font/ttf' : 'text/html' }); r.end(d); } }); });
await new Promise((res) => srv.listen(0, res));
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => { if (m.type() === 'error') console.log('[c]', m.text().slice(0, 200)); });
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
let frames = fr.map(Number);
const IDS = (process.env.IDS || "").split(","); frames = await pg.evaluate(async (IDS) => { const S = await import("./story.js"); return S.SHOTS.filter((s) => IDS.includes(s.id)).map((s) => Math.round((s.a + s.b) / 2)); }, IDS);
for (const f of frames) { const d = await pg.evaluate((f) => { window.renderFrame(f); return document.getElementById('o').toDataURL('image/jpeg', 0.85); }, f); fs.writeFileSync(path.join(out, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
const ids = await pg.evaluate(async (fr) => { const S = await import('./story.js'); return fr.map((f) => S.shotAt(f).id); }, frames); fs.writeFileSync(path.join(out, 'ids.json'), JSON.stringify(Object.fromEntries(frames.map((f, i) => [f, ids[i]])))); console.log('done', frames.length); await b.close(); srv.close();
