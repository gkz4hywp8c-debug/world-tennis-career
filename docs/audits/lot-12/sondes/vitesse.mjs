/** Une longue carrière s'ouvre-t-elle vite dans la vraie version ?  node vitesse.mjs <app> <sauvegarde.json>... */
import {createRequire} from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const {chromium} = createRequire(import.meta.url)('playwright'), [,, app, ...saves] = process.argv;
const T = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png'};
const srv = http.createServer((q, r) => fs.readFile(path.join(app, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, {'content-type': T[path.extname(q.url.split('?')[0]) || '.html'] || 'text/plain'}); r.end(d); })); await new Promise(r => srv.listen(0, r));
const b = await chromium.launch(), url = `http://localhost:${srv.address().port}/`;
for (const f of saves) { const c = await b.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block'}), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
  const d = JSON.parse(fs.readFileSync(f)); let refus = ''; await p.goto(url + 'manifest.webmanifest'); await p.evaluate(d => { for (const k in d) localStorage.setItem(k, d[k]); }, d).catch(e => refus = e.message.slice(0, 80));
  const t0 = Date.now(); await p.goto(url); await p.waitForFunction(() => document.querySelector('#content')?.textContent.trim()); const open = Date.now() - t0, vues = {};
  for (const v of ['player', 'ranking', 'tournaments', 'stats', 'honors']) vues[v] = await p.evaluate(v => { const e = document.querySelector(`[data-view="${v}"]`); if (!e) return null; const t = performance.now(); e.click(); document.body.offsetHeight; return Math.round(performance.now() - t); }, v);
  const mio = Object.entries(d).reduce((a, [k, v]) => a + 2 * (k.length + v.length), 0) / 2 ** 20;
  console.log(path.basename(f), `${mio.toFixed(2)} Mio`, `ouverture ${open} ms`, JSON.stringify(vues), 'erreurs', err.length, refus); await c.close(); }
await b.close(); process.exit();
