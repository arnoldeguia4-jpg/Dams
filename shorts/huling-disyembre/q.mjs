import { createRequire } from 'module'; const req = createRequire(import.meta.url); const { chromium } = req('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('web');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); } }); });
await new Promise((res) => srv.listen(0, res));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
console.log(await pg.evaluate(async (expr) => { const S = await import('./story.js'); return eval(expr); }, process.argv[2]));
await b.close(); srv.close();
