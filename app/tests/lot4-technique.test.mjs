/** Lot 4 : noms de tours et de recrues, effacement protégé, sécurité de la page, publication. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import './helpers/tab-loader.mjs';
import {makeStorage, openTab, career, seeded} from './helpers/browser.mjs';
import {beforeLot4} from './helpers/engine-lock.mjs';
import {encodeSave} from '../src/save-codec.js';
import * as E from '../src/engine.js';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const KEY = 'wtc-v60-career';
const world = (M, seed, seasons) => seeded(seed, () => {
  const player = M.makePlayer({firstName: 'Zoé', lastName: 'Témoin'}); player.id = 'p';
  const s = {season: 1, week: 1, dayIndex: 0, dayOfYear: 1, player, events: [], tournaments: M.TOURNAMENTS.map(t => ({...t})),
    opponents: Array.from({length: 500}, (_, i) => M.makeOpponent(i)), rivalries: {r1: {name: 'Mateus Laurent', meetings: []}}};
  const years = [];
  for (let y = 0; y < seasons; y++) { for (let d = 0; d < 364; d++) M.advanceWorldDay(s); years.push(s.opponents.map(o => ({id: o.id, name: o.name, level: o.level}))); }
  return years;
});

test('N1 : aucune recrue numérotée ni homonyme sur 30 saisons', () => {
  const years = world(E, 11, 30);
  for (const list of years) {
    const names = list.map(o => o.name);
    assert.deepEqual(names.filter(n => /\d/.test(n)), []);
    assert.equal(new Set(names).size, 500);
    assert.ok(!names.includes('Zoé Témoin') && !names.includes('Mateus Laurent'), 'ni le joueur, ni un ancien rival');
  }
  assert.ok(years.at(-1).filter(o => /^opp-s/.test(o.id)).length > 300, 'le circuit a bien été renouvelé');
});

test('N1 : mêmes recrues, mêmes niveaux qu’avant le lot 4 ; seuls les noms changent', async () => {
  const old = await beforeLot4(), a = world(E, 5, 6), b = world(old, 5, 6);
  a.forEach((list, y) => {
    const before = new Map(b[y].map(o => [o.id, o]));
    for (const o of list) assert.equal(o.level, before.get(o.id).level);
  });
  assert.ok(b.at(-1).some(o => /\d/.test(o.name)), 'la référence contient bien des noms numérotés');
});

test('N1 : les 500 joueurs de départ et une carrière existante gardent leurs noms', async () => {
  const old = await beforeLot4();
  for (let i = 0; i < 500; i++) assert.equal(E.makeOpponent(i).name, old.makeOpponent(i).name);
  const s = career('Nom', 'nom'); s.opponents[3].name = 'Hugo Petit 2';
  const {api, stop} = await openTab(makeStorage({seed: {[KEY]: encodeSave(s)}}));
  assert.equal(api.state.opponents[3].name, 'Hugo Petit 2'); stop();
});

test('A11 : le tableau, l’en-tête et le bilan emploient le même nom pour chaque tour', async () => {
  for (const level of ['WTT Futures 15', 'WTT Contender 50', 'WTT 250', 'WTT 1000', 'Majeur']) {
    const s = career('Tour', 'tour'), t = s.tournaments.find(x => x.level === level);
    Object.assign(s, {week: t.week, dayIndex: (t.week - 1) * 7, dayOfYear: (t.week - 1) * 7 + 1});
    for (const k in s.player.attrs) s.player.attrs[k] = 90;
    const {api, document, stop} = await openTab(makeStorage({quotaBytes: 5e7, seed: {[KEY]: encodeSave(s)}}));
    api.state.player.ranking = 5; api.enterTournament(t.id);
    const at = api.state.activeTournament; assert.ok(at, level);
    api.match = null; at.qualMatchesLeft = 0; at.awaitingNext = true;
    api.navigate('tournaments');
    const steps = []; for (let n = at.drawSize; n >= 2; n = Math.floor(E.nextRound(n))) steps.push(n);
    const shown = [...document.querySelectorAll('.path-step b')].map(b => b.textContent.toLowerCase());
    assert.deepEqual(shown, steps.map(n => E.roundLabel(n, at.drawSize)), level);
    assert.equal(document.querySelector('.bracket .tag').textContent.toLowerCase(), E.roundLabel(at.round, at.drawSize));
    stop();
  }
});

test('« Nouvelle carrière » : un effacement refusé ne supprime rien, quelle que soit la copie en cause', async () => {
  const keys = [KEY, KEY + ':backup', KEY + ':preimport'];
  for (const blocked of keys) {
    const raw = encodeSave(career('Intacte', 'intacte')), storage = makeStorage({quotaBytes: 5e7, seed: Object.fromEntries(keys.map(k => [k, raw]))});
    const tab = await openTab(storage); tab.api.persist();
    const before = storage.dump(), player = tab.api.state.player.id;
    storage.failRemove = k => k === blocked;
    const result = await tab.api.requestNewCareer({reload: false, confirmed: true});
    storage.failRemove = null;
    assert.equal(result.reason, 'delete-failed'); assert.deepEqual(result.lost, []);
    assert.deepEqual(storage.dump(), before, blocked);
    assert.match(tab.texts(), /votre carrière est intacte/);
    assert.equal(tab.api.state.player.id, player);
    tab.api.state.player.money = 4321; assert.ok(tab.api.persist(), 'la partie continue et s’enregistre'); tab.stop();
    const again = await openTab(storage); assert.equal(again.api.state.player.money, 4321); again.stop();
  }
});

test('« Nouvelle carrière » : un effacement accepté supprime toujours tout', async () => {
  const storage = makeStorage({quotaBytes: 5e7, seed: {[KEY]: encodeSave(career('Fin', 'fin')), autre: 'x'}}), tab = await openTab(storage);
  tab.api.persist();
  assert.equal((await tab.api.requestNewCareer({reload: false, confirmed: true})).ok, true);
  assert.deepEqual(storage.dump(), {autre: 'x'}); tab.stop();
});

test('L04 : les qualités sans effet en match sont signalées, et la liste est exacte', async () => {
  const {api, document, stop} = await openTab(makeStorage({quotaBytes: 5e7, seed: {[KEY]: encodeSave(career('Qualité', 'q'))}}));
  api.navigate('player');
  const flagged = [...document.querySelectorAll('.upgrade-attribute')].filter(r => r.querySelector('.no-effect')).map(r => r.querySelector('[data-upgrade]').dataset.upgrade).sort();
  assert.equal(document.querySelectorAll('[data-upgrade]').length, Object.keys(E.DEFAULT_ATTRS).length, 'aucune qualité retirée');
  // Mesuré sur le moteur : la qualité ne change aucun point sur aucune surface, et ne sert pas à récupérer.
  const o = E.makeOpponent(200), play = (attrs, surface) => seeded(3, () => {
    const p = E.makePlayer({firstName: 'A', lastName: 'B'}); Object.assign(p.attrs, attrs);
    const m = E.createMatch(p, structuredClone(o), surface, 3); E.finishMatchSafely(p, structuredClone(o), m, {}); return JSON.stringify([m.sets, m.pointTotals]);
  });
  const silent = Object.keys(E.DEFAULT_ATTRS).filter(k => k !== 'recovery' && ['hard', 'clay', 'grass', 'indoor'].every(s => play({[k]: 1}, s) === play({[k]: 100}, s))).sort();
  assert.deepEqual(flagged, silent); stop();
});

test('R11 : la politique de sécurité autorise exactement les scripts de la page', () => {
  const html = read('../index.html'), csp = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  assert.deepEqual(csp.match(/'sha256-[^']+'/g).sort(), inline.sort());
  assert.match(csp, /default-src 'self'/); assert.match(csp, /object-src 'none'/); assert.match(csp, /base-uri 'none'/);
  assert.doesNotMatch(/script-src [^;]+/.exec(csp)[0], /unsafe|\*|https?:/);
  assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('<script'), 'déclarée avant tout script');
  assert.doesNotMatch(html, /\son[a-z]+="/); for (const f of ['app', 'match-screen', 'rescue', 'point-animation']) assert.doesNotMatch(read(`../src/${f}.js`), /<[a-z][^>`]*\son(click|change|input|load|error)=/);
});

test('R08 : la publication ne contient que le jeu, et tout ce que le mode hors ligne réclame', () => {
  const yml = read('../../.github/workflows/deploy-v10.5.5.yml'), items = /for item in ([^;]+); do/.exec(yml)[1].split(' ');
  assert.doesNotMatch(yml, /cp -a "\$APP_ROOT\/\." /);
  for (const f of items) assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
  assert.ok(!items.some(f => /test|node_modules|package|\.md/.test(f)));
  for (const [, f] of read('../sw.js').matchAll(/'\.\/([^']+)'/g)) assert.ok(items.some(i => f === i || f.startsWith(i + '/')), f);
  assert.match(yml, /branches: \[main\]/);
});

test('N2 : les branches de travail lancent les tests, sans aucun droit de publication', () => {
  const yml = read('../../.github/workflows/verify-v10.5.7.yml');
  assert.match(yml, /branches: \["fix\/\*\*", "feat\/\*\*", "audit\/\*\*", "release\/\*\*"\]/);
  assert.match(yml, /permissions:\n {2}contents: read\n/); assert.doesNotMatch(yml, /pages: write|deploy-pages|contents: write/);
});

test('N3 : une sauvegarde V4.4 est refusée proprement et la carrière en cours reste intacte', async () => {
  const storage = makeStorage({quotaBytes: 5e7, seed: {[KEY]: encodeSave(career('Actuel', 'actuel')), wtc_v4_1_save: '{"name":"Ancien"}'}}), {api, stop} = await openTab(storage);
  api.persist(); const before = storage.dump()[KEY];
  const r = api.applyImportedCareer({created: true, name: 'Ancien', country: 'France', age: 19, year: 2027, week: 4, points: 120, money: 900, stats: {wins: 3}, world: []}, {reload: false});
  assert.equal(r.ok, false); assert.equal(storage.dump()[KEY], before); assert.equal(storage.dump().wtc_v4_1_save, '{"name":"Ancien"}'); stop();
});

test('Progression — carrière de référence du lot 4', async () => {
  const {simulateCareerNow: run, LOT4_PROGRESSION_SNAPSHOT} = await import('./helpers/progression-snapshot.mjs');
  assert.deepEqual({midF: run(56, 'futures', 15), midH: run(56, 'highest', 15), strongF: run(75, 'futures', 15), strongH: run(75, 'highest', 15)}, LOT4_PROGRESSION_SNAPSHOT);
});

test('Probabilités — 3 600 matchs identiques, point par point, avant et après le lot 4', async () => {
  const old = await beforeLot4();
  const play = M => Array.from({length: 3600}, (_, i) => seeded(i + 1, () => {
    const p = M.makePlayer({firstName: 'A', lastName: 'B'}), o = M.makeOpponent((i * 37) % 500);
    for (const k in p.attrs) p.attrs[k] = 40 + i % 60;
    const m = M.createMatch(p, o, ['hard', 'clay', 'grass', 'indoor'][i % 4], i % 9 ? 3 : 5);
    M.finishMatchSafely(p, o, m, {strategy: ['balanced', 'defensive', 'net'][i % 3]});
    return `${m.winner} ${m.pointTotals} ${m.sets.map(s => s.games.join('-'))}`;
  }));
  assert.deepEqual(play(E), play(old));
});

test('Départage : le nom ne change plus rien au classement, même après 3 saisons', async () => {
  const run = (M, rename) => seeded(9, () => {
    const p = M.makePlayer({firstName: 'A', lastName: 'B'}); p.id = 'p'; p.pointHistory = M.defendingPointHistory(120, 0);
    const s = {season: 1, week: 1, dayIndex: 0, dayOfYear: 1, player: p, events: [], rivalries: {}, tournaments: M.TOURNAMENTS.map(t => ({...t})), opponents: Array.from({length: 500}, (_, i) => M.makeOpponent(i))};
    for (let d = 0; d < 3 * 364; d++) { M.advanceWorldDay(s); if (rename) { p.firstName = 'Zz'; s.opponents.forEach((o, i) => { o.name = `N${(i * 317) % 500}`; }); } }
    return [p.ranking, ...s.opponents.map(o => o.ranking)].join();
  });
  assert.equal(run(E, true), run(E, false));
  const old = await beforeLot4(); assert.notEqual(run(old, true), run(old, false), 'l’ancien moteur dépendait bien du nom');
});

test('Départage : une ancienne carrière garde son classement exact à l’ouverture, et après rechargement', async () => {
  const old = await beforeLot4(), s = career('Bob', 'bob');
  s.opponents.forEach((o, i) => { o.pointHistory = [{dayIndex: 0, points: 40 + i % 9}]; }); s.player.pointHistory = [{dayIndex: 0, points: 44}];
  old.rankPlayers(s.player, s.opponents, s.dayIndex);
  const ranks = x => [x.player.ranking, ...x.opponents.map(o => o.ranking)].join(), before = ranks(s), storage = makeStorage({quotaBytes: 5e7, seed: {[KEY]: encodeSave(s)}});
  for (let i = 0; i < 2; i++) { const {api, stop} = await openTab(storage); assert.equal(ranks(api.state), before); api.persist(); stop(); }
});
