/** Mise à jour d'un joueur : version publiée installée avec une carrière en cours, puis nouvelle version, au même endroit.
 *  node mise-a-jour.mjs <app publiée> <nouvelle app> <captures>   (Chromium, service worker actif) */
import {createRequire} from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const {chromium} = createRequire(import.meta.url)('playwright'), [,, before, after, shots] = process.argv;
let root = before; const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg'};
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, {'content-type': types[path.extname(f)] || 'text/plain'}); r.end(d); }); }); await new Promise(r => server.listen(0, r));
const url = `http://localhost:${server.address().port}/`, browser = await chromium.launch(), ctx = await browser.newContext({viewport: {width: 390, height: 844}}), page = await ctx.newPage(), errors = [];
page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
const version = () => page.getAttribute('meta[name="application-version"]', 'content'), wait = ms => page.waitForTimeout(ms);
const close = async () => { for (let i = 0; i < 6; i++) { const b = page.locator('.notice button').last(); if (!await b.count()) break; await b.click({timeout: 1500}).catch(() => {}); await wait(150); } };
const read = () => page.evaluate(async () => { const {decodeSave} = await import('./src/save-codec.js'); const s = decodeSave(localStorage.getItem('wtc-v60-career')); const p = s.player; return {nom: p.firstName + ' ' + p.lastName, saison: s.season, semaine: s.week, jour: s.dayIndex, argent: p.money, xp: p.xp, points: p.points, attrs: p.attrs, historique: (p.history || []).length, adversaires: s.opponents.map(o => [o.id, o.name, o.points]), tournoi: s.activeTournament?.id ?? null, match: s.liveMatch ? [s.liveMatch.sets, s.liveMatch.server, s.liveMatch.fatigue] : null}; });
await page.goto(url); await page.fill('#playerName', 'Camille Martin'); await page.click('#createCareer'); await wait(500); await close(); // le 1er match commence
await page.evaluate(() => navigator.serviceWorker.ready); await wait(800);
await page.reload(); await wait(600); const old = await read(); assert.ok(old.match, 'un match est en cours'); const from = await version();
root = after; await page.reload(); await wait(1500); await page.reload(); await wait(800); const to = await version(), now = await read();
assert.notEqual(from, to); assert.deepEqual(now, old); if (shots) await page.screenshot({path: path.join(shots, 'maj-1.png')});
const names = () => page.evaluate(() => globalThis.caches.keys()), wanted = /CACHE='([^']+)'/.exec(fs.readFileSync(path.join(after, 'sw.js'), 'utf8'))[1]; let caches = await names();
for (let i = 0; i < 40 && caches.join() !== wanted; i++) { await wait(250); caches = await names(); }
assert.deepEqual(caches, [wanted], 'nouveau cache en place, ancien retiré');
await ctx.setOffline(true); server.closeAllConnections(); server.close(); await page.reload(); await wait(800); assert.equal(await version(), to, 'hors ligne'); assert.deepEqual(await read(), old); await ctx.setOffline(false);
if (shots) await page.screenshot({path: path.join(shots, 'maj-2.png')});
const js = errors.filter(e => !/ERR_INTERNET_DISCONNECTED|Failed to load|ERR_CONNECTION/.test(e)); assert.deepEqual(js, []);
console.log(`Mise à jour ${from} → ${to} : carrière identique (match en cours, argent, points, ${now.adversaires.length} adversaires), un seul cache (${caches[0]}), jeu ouvert hors ligne, aucune erreur.`);
await browser.close(); process.exit();
