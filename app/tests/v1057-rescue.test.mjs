/** V10.5.7 — démarrage corrompu ou incomplet : écran de secours, validation profonde. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {decodeSave, encodeSave} from '../src/save-codec.js';
import {inspectSave} from '../src/save-guard.js';
import {advanceWorldWeek, createMatch} from '../src/engine.js';

const K = 'wtc-v60-career', B = K + ':backup', P = K + ':previous', PRE = K + ':preimport';
const small = (id, stamp, change = () => {}) => { const s = career(id, id, {opponents: 60}); s.saveUpdatedAt = stamp; change(s); return s; };
const text = (...a) => JSON.stringify(small(...a));
const press = (el, n = 2) => { assert.ok(el, 'bouton présent'); for (let i = 0; i < n; i++) el.onclick(); };
const idIn = (s, k) => decodeSave(s.getItem(k)).player.id;

for (const [name, broken] of [['tronquée', text('x', 9000).slice(0, 5000)], ['vide de sens', '{"a":1}'], ['non JSON', 'zzz']]) {
  test(`principale ${name}, secours valide : reprise automatique, joueur prévenu`, async () => {
    const storage = makeStorage({seed: {[K]: broken, [B]: text('secours', 5000)}}), tab = await openTab(storage);
    assert.equal(tab.api.bootFailure, null);
    assert.equal(tab.api.state.player.id, 'secours');
    assert.match(tab.texts(), /illisible/);
    assert.equal(idIn(storage, K), 'secours');
  });
  test(`toutes les copies « ${name} » : écran de secours, rien écrit ni effacé`, async () => {
    const seed = {[K]: broken, [B]: broken, [P]: broken}, storage = makeStorage({seed}), tab = await openTab(storage);
    assert.ok(tab.document.querySelector('#rescue'));
    assert.ok(tab.document.querySelector('#setup').hidden, 'pas d’écran « nouvelle carrière » trompeur');
    assert.equal(tab.document.querySelectorAll('[data-rescue=download]').length, 3);
    tab.listeners.pagehide.forEach(fn => fn({}));
    assert.deepEqual(storage.dump(), seed);
    assert.deepEqual(storage.ops, []);
  });
}

test('le jeu plante au démarrage sur une carrière valide : secours, aucune écriture, restauration possible sans perdre la principale', async () => {
  const seed = {[K]: text('principale', 9000), [PRE]: text('ancienne', 100)}, storage = makeStorage({seed});
  // Affichage impossible : le démarrage échoue après la lecture de la sauvegarde.
  const tab = await openTab(storage, {before: ({document}) => document.querySelector('#content').remove()});
  assert.equal(tab.api.bootFailure.reason, 'startup');
  assert.equal(tab.document.documentElement.dataset.wtcReady, undefined);
  const copies = tab.document.querySelector('.rescue-list').textContent;
  assert.match(copies, /principale Martin/); assert.match(copies, /ancienne Martin/);
  const day = decodeSave(storage.getItem(K)).dayIndex;
  assert.equal(idIn(storage, K), 'principale');
  tab.listeners.pagehide.forEach(fn => fn({}));
  assert.deepEqual(storage.dump(), seed, 'démarrage raté : sauvegardes identiques à l’octet près');
  const before = storage.dump();
  const button = tab.document.querySelector(`[data-key="${PRE}"]`);
  press(button, 1); assert.deepEqual(storage.dump(), before, 'un seul appui ne change rien');
  press(button, 1);
  assert.equal(tab.reloads.length, 1);
  const again = await openTab(storage);
  assert.equal(again.api.state.player.id, 'ancienne');
  const kept = [B, P, PRE].find(k => storage.getItem(k) && idIn(storage, k) === 'principale');
  assert.ok(kept, 'la carrière principale reste disponible');
  assert.equal(decodeSave(storage.getItem(kept)).dayIndex, day);
});

test('les boutons exporter/importer/restaurer sont actifs même si l’affichage échoue', async () => {
  const tab = await openTab(makeStorage({seed: {[K]: text('a', 9000)}}), {before: ({document}) => document.querySelector('#content').remove()});
  assert.equal(typeof tab.document.querySelector('#exportSave').onclick, 'function');
  assert.equal(typeof tab.document.querySelector('#importFile').onchange, 'function');
  assert.equal(typeof tab.document.querySelector('[data-restore-preimport]').onclick, 'function');
});

test('app.js ne se charge pas du tout : rescue.js affiche seul l’écran de secours', async () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.indexOf('src/rescue.js') < html.indexOf('src/app.js') && html.indexOf('src/rescue.js') > 0);
  for (const f of ['rescue', 'save-store', 'save-codec', 'save-guard']) {
    const src = readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /from '\.\/(engine|app|career-memory|match-screen)/, f + ' ne dépend pas du jeu');
    assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes(`./src/${f}.js`), f + ' en précache');
  }
  const {document} = (await openTab(makeStorage())); // document neuf…
  delete document.documentElement.dataset.wtcReady;
  globalThis.localStorage = makeStorage({seed: {[K]: text('seule', 9000)}});
  await import('../src/rescue.js?seul'); // …où seul rescue.js s'exécute
  document.dispatchEvent(new document.defaultView.Event('DOMContentLoaded'));
  assert.match(document.querySelector('#rescue').textContent, /seule Martin/);
});

test('import depuis l’écran de secours : fichier invalide refusé, fichier valide confirmé puis chargé', async () => {
  const storage = makeStorage({seed: {[K]: 'cassé'}}), tab = await openTab(storage);
  const input = tab.document.querySelector('[data-rescue=import]');
  const pick = async body => { Object.defineProperty(input, 'files', {configurable: true, value: [{size: body.length, text: async () => body}]}); await input.onchange(); };
  await pick('{"player":');
  assert.match(tab.document.querySelector('.rescue-status').textContent, /Rien n’a été modifié/);
  await pick('{"player":{}}'); press(tab.document.querySelector('[data-rescue=import-confirm]'));
  assert.equal(storage.getItem(K), 'cassé'); assert.equal(tab.reloads.length, 0);
  await pick(text('importee', 50)); press(tab.document.querySelector('[data-rescue=import-confirm]'));
  assert.equal(tab.reloads.length, 1);
  assert.equal((await openTab(storage)).api.state.player.id, 'importee');
});

test('restauration de secours : échec à chaque écriture → toutes les copies inchangées', async () => {
  const seed = {[K]: text('p', 9000), [B]: text('b', 8000), [P]: text('q', 7000), [PRE]: text('r', 100)};
  const run = async fail => {
    const storage = makeStorage({seed}), tab = await openTab(storage, {before: ({document}) => document.querySelector('#content').remove()});
    const before = storage.dump(); storage.ops.length = 0;
    let n = 0; storage.failSet = () => ++n === fail;
    press(tab.document.querySelector(`[data-key="${PRE}"]`));
    storage.failSet = null;
    return {storage, tab, before, n};
  };
  const {n, storage} = await run(-1);
  assert.equal(idIn(storage, K), 'r');
  assert.ok(Object.keys(storage.dump()).some(k => k !== K && idIn(storage, k) === 'p'));
  assert.ok(n >= 3);
  for (let i = 1; i <= 3; i++) {
    const r = await run(i);
    assert.deepEqual(r.storage.dump(), r.before, `écriture ${i}`);
    assert.equal(r.tab.reloads.length, 0);
  }
});

test('sauvegarde d’une version plus récente du jeu : jamais écrasée ni remplacée', async () => {
  const future = encodeSave(career('Futur')).replace('{"wtcPacked":{"v":1', '{"wtcPacked":{"v":2');
  const seed = {[K]: future, [B]: text('vieille', 10)}, storage = makeStorage({seed}), tab = await openTab(storage);
  assert.match(tab.document.querySelector('#rescue').textContent, /version plus récente/);
  assert.equal(tab.document.querySelector('[data-rescue=restore]'), null);
  assert.deepEqual(storage.dump(), seed);
});

// ---- Validation profonde : chaque cas relevé à l'audit, de l'import à la semaine suivante --------
const bracket = [{players: ['a', 'b'], names: ['a', 'b']}];
const cases = {
  'événements objet': s => { s.events = {a: 1}; },
  'attributs adverses absents': s => s.opponents.forEach(o => delete o.attrs),
  'attributs adverses en texte': s => s.opponents.forEach(o => { o.attrs.serve = 'x'; }),
  'attributs joueur invalides': s => { s.player.attrs.serve = {}; s.player.attrs.mental = null; },
  'pointHistory objet': s => { s.player.pointHistory = {}; },
  'pointHistory adverse [null]': s => { s.opponents[0].pointHistory = [null]; },
  'points adverses en texte': s => { s.opponents[0].pointHistory = [{dayIndex: 0, points: '500'}]; },
  'rankingHistory objet': s => { s.player.rankingHistory = {}; },
  'trophyHistory [null]': s => { s.player.trophyHistory = [null]; },
  'historique [null]': s => { s.player.history = [null, 3]; },
  'careerMoments [null]': s => { s.careerMoments = [null]; },
  'rivalité sans liste': s => { s.rivalries = {a: {meetings: {}}}; },
  'rivalité null': s => { s.rivalries = {a: null}; },
  'match sans set': s => { s.liveMatch = {sets: [], finished: false}; s.liveOpponentId = s.opponents[0].id; },
  'match incomplet': s => { s.liveMatch = {sets: [{}], finished: false}; s.liveOpponentId = s.opponents[0].id; },
  'match contre un inconnu': s => { s.liveMatch = createMatch(s.player, s.opponents[0], 'clay'); s.liveOpponentId = 'personne'; },
  'tournoi sans tableau': s => { s.activeTournament = {id: s.tournaments[0].id, round: 32}; },
  'tableau vide': s => { s.activeTournament = {id: s.tournaments[0].id, round: 32, draw: {bracket: [null]}}; },
  'tournoi inconnu': s => { s.activeTournament = {id: 'nulle-part', round: 32, drawSize: 32, draw: {bracket}}; s.liveTournamentId = 'nulle-part'; },
  'journal financier objet': s => { s.financeLedger = {}; },
  'objectifs objet': s => { s.seasonObjectives = {goals: {}}; },
  'staff en texte': s => { s.player.staff = 'x'; },
  'contrat staff en texte': s => { s.player.staff = {coach: 'x', physio: {name: 'a', weeklyCost: 'NaN', remainingWeeks: null}}; },
  'weeklyHistory objet': s => { s.weeklyHistory = {}; },
  'argent NaN': s => { s.player.money = null; s.player.energy = 'plein'; },
  'adversaires en double': s => { s.opponents[1].id = s.opponents[0].id; },
  'aucun adversaire': s => { s.opponents = []; },
  'réglages et voyage invalides': s => { s.settings = 'x'; s.travel = []; s.sponsorOfferWithdrawn = 1; }
};
for (const [name, change] of Object.entries(cases)) test(`validation profonde — ${name} : importable, affichable, semaine suivante jouable`, async () => {
  const storage = makeStorage(), first = await openTab(storage);
  const file = JSON.parse(JSON.stringify(small('Cas', 5, change)));
  first.api.state = small('Avant', 1); first.api.persist();
  const r = first.api.applyImportedCareer(file, {reload: false});
  assert.equal(r.ok, true, r.reason);
  const tab = await openTab(storage), {api} = tab;
  assert.equal(api.bootFailure, null, String(api.bootFailure?.error?.stack));
  for (const view of ['home', 'tournaments', 'player', 'training', 'ranking', 'stats', 'race', 'news', 'honors', 'rivalries', 'team', 'objectives', 'history', 'match']) api.navigate(view);
  tab.stop();
  api.match = null; api.state.pendingMatchContinue = null; api.state.liveMatch = null;
  api.advanceWeek();
  const s = api.state;
  assert.equal(s.week, 3);
  assert.ok([s.player.money, s.player.energy, s.player.points, s.player.ranking].every(Number.isFinite));
  assert.ok(s.opponents.every(o => Number.isFinite(o.points) && Number.isFinite(o.ranking)));
  assert.equal(new Set(s.opponents.map(o => o.id)).size, s.opponents.length);
  assert.equal(api.saveStatus, 'primary');
});

test('une carrière saine traverse la validation sans la moindre modification', () => {
  const s = career('Saine');
  for (let i = 0; i < 60; i++) advanceWorldWeek(s);
  s.liveMatch = createMatch(s.player, s.opponents[0], 'clay'); s.liveOpponentId = s.opponents[0].id;
  const before = JSON.stringify(s), r = inspectSave(JSON.parse(before));
  assert.deepEqual([r.ok, r.repairs], [true, []]);
  assert.equal(JSON.stringify(r.data), before);
});
