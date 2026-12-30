/** Lot 9 : objectifs selon le rang, bilan de saison, records. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/tab-loader.mjs';
import {makeStorage, openTab, career, seeded} from './helpers/browser.mjs';
import {beforeLot9} from './helpers/engine-lock.mjs';
import {encodeSave} from '../src/save-codec.js';
import {seasonReview, seasonReviewHtml, personalRecords} from '../src/season-review.js';
import * as E from '../src/engine.js';

const KEY = 'wtc-v60-career';
const open = (s, extra = {}) => { const storage = makeStorage({quotaBytes: 5e7, seed: {[KEY]: encodeSave(s)}, ...extra}); return openTab(storage).then(tab => ({...tab, storage})); };
const lastWeek = (name = 'Saison') => { const s = career(name, name.toLowerCase()); Object.assign(s, {season: 2, week: 52, dayIndex: 2 * 364 - 7, dayOfYear: 358}); s.player.seasonStats = {played: 30, wins: 18, losses: 12, titles: 1};
  s.seasonArchive = [{season: 1, ranking: 480, wins: 9, losses: 14, titles: 0, points: 40, objectives: null}];
  s.player.trophyHistory = [{id: 't', tournament: 'WTT Futures 25 Lyon', level: 'WTT Futures 25', season: 2, week: 20, surface: 'clay'}];
  s.player.history = [{win: true, opponent: 'Hugo <b>', opponentRanking: 88, tournament: 'WTT Futures 25 Lyon', surface: 'clay', season: 2, week: 20, round: 2, prize: 4000, points: 23, score: '6-1 6-1'},
    ...Array.from({length: 6}, (_, i) => ({win: i < 4, opponent: `R${i}`, opponentRanking: 300 + i, tournament: 'T', surface: 'hard', season: 2, week: 3 + i, round: 64, prize: 100, points: 1, score: '6-4 6-4'})),
    {win: true, opponent: 'Vieux', opponentRanking: 9, tournament: 'Ancien', surface: 'hard', season: 1, week: 3, round: 32, prize: 50, points: 1, score: '6-4 6-4'}];
  return s; };
const button = document => document.querySelector('.notice[data-season-review] button');

test('L12 : trois niveaux d’objectifs, primes identiques, niveau 1 inchangé', async () => {
  const old = await beforeLot9(), sum = g => g.goals.map(x => x.reward);
  for (const rank of [9999, 501, 201]) assert.deepEqual(E.createSeasonObjectives(4, rank), old.createSeasonObjectives(4));
  assert.deepEqual([200, 51].map(E.objectiveTier), [2, 2]); assert.deepEqual([50, 1].map(E.objectiveTier), [3, 3]);
  for (const rank of [120, 8]) { const g = E.createSeasonObjectives(4, rank); assert.deepEqual(sum(g), [300, 450, 1500]); assert.notDeepEqual(g.goals.map(x => x.label), old.createSeasonObjectives(4).goals.map(x => x.label)); }
});

test('Changement de saison : nouveaux objectifs selon le rang ; les objectifs en cours d’une ancienne carrière sont conservés', async () => {
  const s = lastWeek('Rang'); s.seasonObjectives.goals[0].claimed = true; s.player.pointHistory = [{dayIndex: 700, points: 3000}];
  const kept = structuredClone(s.seasonObjectives), {api, stop} = await open(s);
  assert.deepEqual(api.state.seasonObjectives, kept); assert.ok(api.state.player.ranking <= 50);
  seeded(2, () => api.advanceWeek());
  assert.equal(api.state.season, 3); assert.deepEqual(api.state.seasonObjectives.goals.map(g => g.id), ['wins', 'top20Wins', 'titles']); assert.ok(api.state.seasonObjectives.goals.every(g => !g.claimed)); stop();
});

test('Victoires contre le Top 100 et le Top 20 : comptées une fois, prime versée une seule fois', async () => {
  const s = career('Prime', 'prime'); s.seasonObjectives = E.createSeasonObjectives(1, 40); s.seasonObjectives.goals[1].target = 1;
  const {api, stop, storage} = await open(s), t = api.state.tournaments.find(t => t.week === api.state.week && /Futures 15/.test(t.level));
  seeded(6, () => api.enterTournament(t.id)); const m = api.match; api.currentOpponent.ranking = 15; m.finished = true; m.winner = 0; m.sets = [0, 1].map(() => ({games: [6, 4], points: [0, 0], tie: false, tiePoints: [0, 0], winner: 0})); m.pointTotals = [60, 40];
  api.completeMatch(); assert.equal(api.state.player.seasonStats.top20Wins, 1); assert.equal(api.state.player.seasonStats.top100Wins, 1);
  const paid = () => api.state.financeLedger.filter(l => l.type === 'Récompense objectif').length; assert.equal(paid(), 1);
  E.settleSeasonObjectives(api.state); api.completeMatch(); assert.equal(paid(), 1); api.persist(); stop();
  const again = await openTab(storage); E.settleSeasonObjectives(again.api.state); assert.equal(again.api.state.financeLedger.filter(l => l.type === 'Récompense objectif').length, 1); again.stop();
});

test('Bilan de saison : montré une fois, exact, repris après un rechargement en plein bilan, sans argent versé', async () => {
  const tab = await open(lastWeek()), {api, document, storage} = tab; assert.equal(button(document), null, 'rien à l’ouverture d’une carrière existante');
  seeded(2, () => api.advanceWeek()); const box = document.querySelector('.notice[data-season-review]'); assert.ok(box); const text = box.textContent;
  assert.match(text, /Bilan de la saison 2/); assert.match(text, /18 – 12/); assert.match(text, /Hugo <b>, #88/); assert.match(text, /WTT Futures 25 Lyon/); assert.match(text, /Terre battue|Dur \(4 sur 6\)/); assert.match(text, /Saison 3/); assert.equal(document.querySelector('.game-toast'), null, 'aucun message par-dessus le bilan'); assert.ok(api.notices.some(n => n.toast && /Nouvelle semaine/.test(n.message)));
  const money = api.state.player.money; api.persist(); tab.stop();
  const two = await openTab(storage); assert.ok(button(two.document), 'le bilan revient'); assert.equal(two.api.state.player.money, money);
  button(two.document).onclick(); assert.equal(two.api.state.seasonReviewed, 2); assert.equal(two.api.state.player.money, money); two.stop();
  const three = await openTab(storage); assert.equal(button(three.document), null); three.api.navigate('honors'); assert.match(three.document.querySelector('.history-report').textContent, /Bilan de la saison 2/); three.stop();
});

test('Records : relus dans l’historique, sans rien inventer pour une carrière neuve', async () => {
  const s = lastWeek(); s.season = 3; s.seasonArchive.unshift({season: 2, ranking: 210, wins: 18, losses: 12, titles: 1, points: 90, objectives: {goals: [{claimed: true}, {}, {}]}}); s.player.seasonStats = {played: 0, wins: 0, losses: 0, titles: 0};
  const r = personalRecords(s); assert.equal(r.bestWin.opponent, 'Vieux'); assert.equal(r.topTen, 1); assert.deepEqual(r.wins, {season: 2, wins: 5}); assert.equal(r.titles.season, 2); assert.equal(r.seasonEnd.ranking, 210); assert.equal(r.prize.prize, 4000);
  const v = seasonReview(s, 2); assert.deepEqual(v.goals, {done: 1, total: 3}); assert.equal(v.previous, 480); assert.equal(v.finals, 1); assert.equal(v.prize, 4600); assert.equal(seasonReview(s, 9), null);
  assert.doesNotMatch(seasonReviewHtml(v, {esc: x => String(x).replace(/</g, '&lt;'), money: String, label: String}), /Hugo <b>/);
  const {api, document, stop} = await open(career('Neuf', 'neuf')); api.navigate('honors'); assert.match(document.querySelector('#content').textContent, /Victoires contre le Top 10/); stop();
});
