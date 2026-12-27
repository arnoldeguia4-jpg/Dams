// node render.mjs <outdir> "0-10,40"
import { createRequire } from 'module'; import { execSync } from 'child_process'; import http from 'http'; import fs from 'fs'; import path from 'path';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const [,, out, spec] = process.argv, root = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'web');
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(root, q.url === '/' ? 'index.html' : q.url), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(q.url)] || (q.url === '/' ? 'text/html' : 'application/octet-stream') }); r.end(d); }));
await new Promise((r) => srv.listen(0, r)); fs.mkdirSync(out, { recursive: true });
const frames = spec.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const br = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await br.newPage(); pg.on('console', (m) => m.type() === 'error' && console.log(m.text())); pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/`); await pg.waitForFunction('window.ready', null, { timeout: 30000 });
for (const f of frames) fs.writeFileSync(path.join(out, String(f).padStart(5, '0') + '.jpg'), Buffer.from((await pg.evaluate((f) => window.frame(f), f)).split(',')[1], 'base64'));
await br.close(); srv.close();
