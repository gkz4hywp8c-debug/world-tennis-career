import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';
import {TOURNAMENTS, weeklyTournamentOffers} from '../src/engine.js';
import {lieu, placer, carteMonde} from '../src/carte.js';
import {album} from '../src/illustrations.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), esc = x => String(x).replace(/[<&"]/g, '');

const page = async change => { const s = career('Cinq', 'cinq'); change?.(s.player, s); return openTab(makeStorage({seed: {'wtc-v60-career': encodeSave(s)}})); };
let hote; const dom = async html => { hote ??= (await page()).document; const d = hote.createElement('div'); d.innerHTML = html; return d; };

test('carte : chaque tournoi du calendrier a une place, dans le cadre', () => {
  for (const t of TOURNAMENTS) { const p = lieu(t); assert.ok(p, `${t.name} (${t.country})`); assert.ok(p.every(v => v > .01 && v < .99), `${t.name} ${p}`); }
  assert.equal(lieu({name: 'Inconnu', country: 'Atlantide'}), null); assert.equal(lieu(null), null);
  const [ox] = lieu({name: 'WTT 500 Miami'}), [, ny] = lieu({name: 'WTT 250 Stockholm'}), [tx, ty] = lieu({name: 'WTT 250 Melbourne'}); assert.ok(ox < tx && ny < ty);
});
test('carte : les étiquettes ne se touchent jamais et ne cachent aucun point, toutes semaines et tous rangs', () => {
  const W = 286, H = W * 200 / 292; let vus = 0;
  for (let week = 1; week <= 52; week++) for (const rang of [1, 8, 40, 90, 180, 260, 400, 501, 900]) {
    const offres = weeklyTournamentOffers(TOURNAMENTS, week, rang).map(t => ({nom: t.name.startsWith(t.level) ? t.name.slice(t.level.length + 1) : t.name, pos: lieu(t)})); if (!offres.length) continue; vus++;
    const e = placer(offres).map(([x, y], i) => ({x: x * W, y: y * H, w: Math.max(66, Math.min(132, offres[i].nom.length * 8.2 + 22)), h: 44}));
    e.forEach((a, i) => { assert.ok(a.x - a.w / 2 >= 0 && a.x + a.w / 2 <= W && a.y - 22 >= 0 && a.y + 22 <= H, `bord s${week} #${rang}`);
      e.forEach((b, j) => { if (j > i) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= 44, `s${week} #${rang} ${offres[i].nom}/${offres[j].nom}`); });
      offres.forEach(o => assert.ok(Math.abs(a.x - o.pos[0] * W) > a.w / 2 || Math.abs(a.y - o.pos[1] * H) > 22, `point caché s${week} #${rang}`)); });
  }
  assert.ok(vus > 200);
});
test('carte : un vrai bouton par ville, une seule choisie, textes protégés', async () => {
  const html = carteMonde([{id: 'a', nom: 'Mi<b>ami', points: 560, pos: [.2, .5]}, {id: 'b', nom: 'Lyon', points: 250, pos: [.5, .3]}, {id: 'c', nom: 'Nulle part', points: 1, pos: null}], 'b', esc), d = await dom(html);
  assert.equal(d.querySelectorAll('button[data-epingle]').length, 2); assert.equal(d.querySelector('[aria-pressed="true"]').dataset.epingle, 'b'); assert.equal(d.querySelectorAll('b b').length, 0);
});
test('album : un autocollant par catégorie, du plus petit au plus grand, seulement les vrais titres', async () => {
  const niveaux = TOURNAMENTS.map(t => t.level), n = new Set(niveaux).size, vide = await dom(album(niveaux, [], esc));
  assert.equal(vide.querySelectorAll('.autocollant').length, n); assert.equal(vide.querySelectorAll('.colle').length, 0); assert.match(vide.querySelector('.tag').textContent, new RegExp(`^0 / ${n}$`));
  const d = await dom(album(niveaux, [{niveau: 'WTT 250', season: 1}, {niveau: 'WTT 250', season: 3}, {niveau: 'Majeur'}], esc)), c = [...d.querySelectorAll('.colle')];
  assert.equal(c.length, 2); assert.match(c[0].textContent, /WTT 250Saison 3×2/); assert.match(c[1].textContent, /MajeurGagné/);
  const noms = [...d.querySelectorAll('.autocollant b')].map(b => b.textContent); assert.equal(noms[0], 'Futures 15'); assert.equal(noms.at(-1), 'WTT Finals');
});
test('nouveaux fichiers disponibles hors connexion, aucune adresse externe', () => {
  for (const f of ['carte', 'illustrations']) { assert.ok(read('sw.js').includes(`'./src/${f}.js'`)); assert.doesNotMatch(read(`src/${f}.js`), /https?:|localStorage/); }
});

test('calendrier : toucher une ville affiche son tournoi, et un seul', async () => {
  const {api, document, window} = await page(); let fait = 0;
  for (let w = 1; w <= 12; w++) { api.state.week = w; api.navigate('tournaments'); const villes = [...document.querySelectorAll('[data-epingle]')]; assert.equal(villes.length, document.querySelectorAll('.tournament').length);
    for (const v of villes) { v.dispatchEvent(new window.Event('click', {bubbles: true})); const vus = [...document.querySelectorAll('.tournament')].filter(t => !t.hidden); assert.equal(vus.length, 1); assert.equal(vus[0].querySelector('[data-enter]').dataset.enter, v.dataset.epingle); assert.equal(document.querySelectorAll('[data-epingle][aria-pressed="true"]').length, 1); fait++; } }
  assert.ok(fait > 15);
});
test('entraînement : six cartes, chacune avec son dessin ; accueil : quatre jauges hors du volet', async () => {
  const {api, document} = await page(); api.navigate('training'); assert.equal(document.querySelectorAll('.train-option .dessin').length, 6); assert.equal(document.querySelectorAll('[data-rest]').length, 2); assert.equal(document.querySelectorAll('[data-training]').length, 4);
  api.navigate('home'); assert.equal(document.querySelectorAll('.accueil-haut [data-gauge]').length, 4); assert.equal(document.querySelectorAll('[data-gauge]').length, 4); assert.ok(document.querySelector('.accueil-plus .circuit-ladder'));
});
