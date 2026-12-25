// node qa.mjs : steps every frame's scene logic (no rendering) and prints QA violations (legs run, body still).
import { createRequire } from 'module'; import { execSync } from 'child_process'; import http from 'http'; import fs from 'fs'; import path from 'path';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'web');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); } }); });
await new Promise((res) => srv.listen(0, res));
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => console.log('[pageerror]', e.message)); page.on('console', (m) => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 300)); });
await page.goto(`http://localhost:${srv.address().port}/index.html?qa=1`); await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const r = await page.evaluate(() => { for (let f = 0; f < window.TOTAL; f++) window.renderFrame(f); return { n: window.TOTAL, qa: window.QA }; });
console.log(`QA: ${r.n} frames checked, ${r.qa.length} violations`); r.qa.slice(0, 20).forEach((s) => console.log('  ' + s));
await b.close(); srv.close(); process.exit(r.qa.length ? 1 : 0);
