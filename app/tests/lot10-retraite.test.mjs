/** Lot 10 : retraite libre dès 32 ans, carrière toujours consultable, grands joueurs du circuit. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/tab-loader.mjs';
import {makeStorage, openTab, career, seeded} from './helpers/browser.mjs';
import {beforeLot10} from './helpers/engine-lock.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';
import {inspectSave} from '../src/save-guard.js';
import {isRetired, canRetire, careerSummary, legendsHtml} from '../src/legacy.js';
import * as E from '../src/engine.js';

const KEY = 'wtc-v60-career', tick = () => new Promise(r => setTimeout(r, 0));
const open = async s => { const storage = makeStorage({quotaBytes: 5e7, seed: {[KEY]: encodeSave(s)}}); return {...await openTab(storage), storage}; };
/** L'âge suit l'année de naissance : 2027 en saison 1. */
const aged = age => { const s = career('Fin', 'fin'); s.player.birthYear = 2027 - age; s.player.age = age; return s; };
const answer = async (tab, yes) => { const b = [...tab.document.querySelectorAll('.notice button')].find(x => (yes ? /Confirmer/ : /Annuler/).test(x.textContent)); assert.ok(b, 'question posée'); b.onclick ? b.onclick() : b.click(); await tick(); await tick(); };
const ask = async tab => { tab.api.navigate('team'); tab.document.querySelector('[data-retire]').click(); await tick(); };
const retired = async (age = 34) => { const tab = await open(aged(age)); await ask(tab); await answer(tab, true); await answer(tab, true); return tab; };

test('A8 — jamais proposée avant 32 ans, jamais imposée ensuite', async () => {
  for (const [age, shown] of [[31, false], [32, true], [47, true]]) { const tab = await open(aged(age)); tab.api.navigate('team'); assert.equal(!!tab.document.querySelector('[data-retire]'), shown, `${age} ans`); tab.stop(); }
});

test('A8 — une carrière de 47 ans déjà existante continue normalement, saison après saison', async () => {
  const s = aged(47); Object.assign(s, {week: 51, dayIndex: 350, dayOfYear: 351}); const tab = await open(s);
  await seeded(3, async () => { for (let i = 0; i < 4; i++) { tab.api.advanceWeek(); await tick(); tab.document.querySelectorAll('.notice').forEach(n => n.remove()); tab.api.notices.length = 0; } });
  assert.equal(tab.api.state.season, 2); assert.equal(tab.api.state.player.age, 48); assert.ok(!tab.api.state.retired); const t = tab.api.state.tournaments.find(t => t.week === tab.api.state.week && /Futures 15/.test(t.level));
  if (t) { tab.api.enterTournament(t.id); assert.ok(tab.api.state.activeTournament); } tab.stop();
});

test('A8 — deux confirmations ; annuler à l’une ou à l’autre ne change rien', async () => {
  for (const steps of [[false], [true, false]]) { const tab = await open(aged(35)); tab.api.persist(); const before = JSON.stringify(tab.api.state.player); await ask(tab); for (const yes of steps) await answer(tab, yes); assert.ok(!tab.api.state.retired); assert.equal(JSON.stringify(tab.api.state.player), before); tab.stop(); }
});

test('A8 — impossible en plein tournoi', async () => {
  const tab = await open(aged(35)), {api} = tab, t = api.state.tournaments.find(t => t.week === api.state.week && /Futures 15/.test(t.level)); seeded(4, () => api.enterTournament(t.id)); api.match = null;
  await ask(tab); assert.match(tab.document.body.textContent, /Terminez votre tournoi/); assert.ok(!api.state.retired); assert.ok(api.state.activeTournament); tab.stop();
});

test('A8 — carrière terminée : tout reste consultable, plus aucune action de jeu', async () => {
  const tab = await retired(), {api, document} = tab, s = api.state; assert.ok(isRetired(s)); assert.match(document.querySelector('#content').textContent, /Carrière terminée/);
  const skip = o => JSON.stringify({...o, events: 0, saveUpdatedAt: 0, settings: 0, travel: 0}), before = skip(s), t = s.tournaments.find(t => t.week === s.week && /Futures 15/.test(t.level));
  for (const run of [() => api.advanceWeek(), () => api.enterTournament(t.id), () => api.restDays(1), () => api.train('serve', 450), () => api.sponsorOffer(), () => api.signStaffContract('coach')]) { run(); await tick(); document.querySelectorAll('.notice').forEach(n => n.remove()); api.notices.length = 0; }
  assert.equal(skip(s), before);
  for (const v of ['home', 'tournaments', 'training', 'match']) { api.navigate(v); assert.match(document.querySelector('#content').textContent, /Reprendre la compétition/, v); }
  for (const v of ['player', 'stats', 'history', 'objectives', 'ranking', 'race', 'honors', 'rivalries', 'news', 'settings', 'team']) { api.navigate(v); assert.ok(document.querySelector('#content').textContent.trim().length > 20, v); assert.equal(document.querySelector('[data-retire]'), null); }
  tab.stop();
});

test('A8 — rechargement, export et import gardent la carrière terminée ; la reprise la rend intacte', async () => {
  const tab = await retired(), saved = JSON.parse(JSON.stringify(tab.api.state)); tab.api.persist(); tab.stop();
  const back = await openTab(makeStorage({quotaBytes: 5e7, seed: {[KEY]: tab.storage.getItem(KEY)}})); assert.ok(isRetired(back.api.state)); assert.deepEqual(back.api.state.retired, saved.retired);
  const file = JSON.parse(JSON.stringify(back.api.state)); back.stop(); assert.equal(inspectSave(file).ok, true); assert.ok(isRetired(file)); assert.deepEqual(decodeSave(encodeSave(file)), file);
  const again = await open(file), money = again.api.state.player.money, day = again.api.state.dayIndex; again.document.querySelector('[data-unretire]').click(); await tick(); await answer(again, true);
  assert.equal(again.api.state.retired, null); assert.equal(again.api.state.player.money, money); assert.equal(again.api.state.dayIndex, day); assert.doesNotMatch(again.document.querySelector('#content').textContent, /Carrière terminée/); again.stop();
});

test('A8 — sauvegarde jouée ensuite par une ancienne version : la carrière n’est pas bloquée ; retraite abîmée écartée', () => {
  const s = aged(36); s.retired = {season: 1, week: 1, dayIndex: s.dayIndex, age: 36, ranking: 40}; assert.ok(isRetired(s)); s.dayIndex += 7; assert.ok(!isRetired(s)); assert.ok(canRetire(s));
  for (const bad of ['x', {}, {season: 1}, {season: 1, week: 1, dayIndex: 'a', age: 3}]) { const c = aged(36); c.retired = bad; assert.equal(inspectSave(c).ok, true); assert.equal(c.retired, null); }
});

test('A8 — bilan de carrière : chiffres de la carrière, jamais inventés', () => {
  const s = aged(36); Object.assign(s, {season: 4, seasonArchive: [{season: 3, ranking: 12, titles: 1, wins: 30}, {season: 2, ranking: 12, titles: 3, wins: 40}, {season: 1, ranking: 90, titles: 0, wins: 9}]});
  Object.assign(s.player, {bestRanking: 8, ranking: 20, trophyHistory: [{tournament: 'Majeur Paris', level: 'Majeur', season: 2}], stats: {...s.player.stats, wins: 79, losses: 50, titles: 4, finals: 6, prizeMoney: 1234}});
  const c = careerSummary(s); assert.deepEqual([c.best, c.titles, c.finals, c.majors, c.wins, c.losses, c.prize], [8, 4, 6, 1, 79, 50, 1234]); assert.deepEqual(c.bestSeason, {season: 2, ranking: 12, titles: 3});
  const fresh = careerSummary(aged(33)); assert.equal(fresh.titles, 0); assert.equal(fresh.rival, null);
});

test('A9 — circuit identique avec et sans grands joueurs, hasard compris ; champions notés à leur départ', async () => {
  const old = await beforeLot10(), run = M => seeded(5, () => { const s = career('Temps', 'temps'); const out = []; for (let i = 0; i < 52 * 6; i++) M.advanceWorldWeek(s); for (const o of s.opponents) out.push([o.id, o.name, o.ranking, o.points, o.level, o.age, o.wins, o.losses]); return {s, out, next: Math.random()}; });
  const a = run(E), b = run(old); assert.deepEqual(a.out, b.out); assert.equal(a.next, b.next); assert.equal(b.s.legends, undefined);
  const l = a.s.legends; assert.ok(l.length > 0); for (const x of l) { assert.ok(x.best >= 1 && x.best <= 10 && x.topTen >= 1 && x.age >= 31 && !a.s.opponents.some(o => o.name === x.name)); }
  assert.match(legendsHtml(a.s, {esc: String}), /saison/); assert.match(legendsHtml({}, {esc: String}), /apparaîtront ici/);
});
