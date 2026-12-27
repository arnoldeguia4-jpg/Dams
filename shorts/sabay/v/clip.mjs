// node clip.mjs [step]  — runs window.clipReport over every shot (every `step` frames) and prints what goes through what
import { createRequire } from 'module'; const req = createRequire(import.meta.url); const { chromium } = req('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const step = +(process.argv[2] || 10); const root = path.resolve('web');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.ttf') ? 'font/ttf' : 'text/html' }); r.end(d); } }); });
await new Promise((res) => srv.listen(0, res));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: 540, height: 960 } });
pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const res = await pg.evaluate(async ([step, only]) => { const S = await import('./story.js'); const R = {};
  for (const s of S.SHOTS) { if (only && !new RegExp(only).test(s.id)) continue; const m = new Map(); for (let f = s.a; f <= s.b; f += step) for (const x of window.clipReport(f)) m.set(x, (m.get(x) || 0) + 1);
    if (m.size) R[s.id + ` (${s.a}-${s.b})`] = [...m].map(([k, v]) => `${k} x${v}`); }
  return R; }, [step, process.argv[3] || ""]);
let n = 0; for (const [k, v] of Object.entries(res)) { console.log(k); for (const x of v) console.log('   ', x); n += v.length; }
console.log(n ? `${n} problems` : 'clean: nothing goes through anything'); await b.close(); srv.close();
