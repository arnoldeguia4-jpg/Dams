// node render.mjs <outdir> "<0-10,40>" [scale]   RESUME=1 skips existing. SHARD=i/n renders every n-th frame.
import { createRequire } from 'module'; import { execSync } from 'child_process'; import http from 'http'; import fs from 'fs'; import path from 'path';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const [,, out, spec, sc = '1'] = process.argv, root = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'web'), mime = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); } }); }); await new Promise((s) => srv.listen(0, s));
const F = [];
const br = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 960, height: 540 } });
pg.on('console', (m) => { if (m.type() !== 'log' && !/GPU stall|willReadFrequently/.test(m.text())) console.log('[page]', m.text().slice(0, 1500)); }); pg.on('pageerror', (e) => console.log('[err]', (e.stack.slice(0, 600)), process.exit(1)));
await pg.goto(`http://localhost:${srv.address().port}/index.html?s=${sc}&v=${process.env.VERT || 1}`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 120000 }); const t0 = Date.now(); let n = 0;
console.log(JSON.stringify(await pg.evaluate(() => window.check()), null, 0));
await br.close(); srv.close();
