import { createRequire } from 'module'; import { execSync } from 'child_process'; import http from 'http'; import fs from 'fs'; import path from 'path';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'web'); const mime = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(root, q.url.split('?')[0].replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); } }); });
await new Promise((res) => srv.listen(0, res));
const b = await pw.chromium.launch(); const page = await b.newPage(); page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${srv.address().port}/index.html`); await page.waitForFunction(() => window.ready === true);
for (const [fn, out] of [['renderAvatar', 'out/roger_profile_800.png'], ['renderBanner', 'out/roger_banner_2560x1440.png'], ['renderCard', 'out/roger_character_profile.png']]) { const d = await page.evaluate((fn) => window[fn](), fn); fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); console.log(out); }
await b.close(); srv.close();
