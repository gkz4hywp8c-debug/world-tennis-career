/** Lot 2, finalisation — bloc A : place du joueur dans les résultats du circuit ; bloc B : aucun match payé deux fois après restauration. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {KEY, open, reopen, settle, finish, next, clear, byLevel, at, ready, throughQualifying, rest, tick, button} from './helpers/lot2.mjs';
import {seeded, openTab} from './helpers/browser.mjs';
import {decodeSave} from '../src/save-codec.js';
import * as E from '../src/engine.js';

// ---- Bloc A ------------------------------------------------------------------------------------
const LEVELS = ['WTT Futures 15', 'WTT Futures 25', 'WTT Contender 50', 'WTT Contender 75', 'WTT Contender 100', 'WTT 250', 'WTT 500', 'WTT 1000', 'Majeur', 'WTT Finals'];
const RANK = {'WTT 250': 40, 'WTT 500': 25, 'WTT 1000': 20, Majeur: 60, 'WTT Finals': 3};
const SHARES = [1, .6, .36, .36, .18, .18, .18, .18], MUL = p => p <= 25 ? 1.55 : p <= 100 ? 1.85 : p <= 250 ? 1.2 : 1;
const quiet = (s, days) => seeded(6, () => { for (let i = 0; i < days; i++) { s.eventCooldownUntil = s.week + 1; E.advanceWorldDay(s); } });
const nameOf = s => `${s.player.firstName} ${s.player.lastName}`;

/** Inscrit le joueur, puis gagne ses matchs jusqu'au tour voulu (joueurs en lice). */
async function upTo(level, round) {
  const tab = await open(s => { ready(level, {rank: RANK[level] || 219, lvl: 70})(s); s.opponents.forEach(o => { o.energy = 100; }); if (level === 'WTT Finals') s.player.racePointHistory = [{dayIndex: s.dayIndex, points: 90000}]; });
  const s = tab.api.state, t = s.tournaments.find(x => x.id === byLevel(level).id);
  tab.api.enterTournament(t.id); tab.stop(); assert.ok(s.activeTournament, level);
  throughQualifying(tab);
  while (s.activeTournament.round > round) { finish(tab, true); assert.equal(next(tab).ok, true); }
  return {...tab, t};
}
/** Points versés aux adversaires par le tournoi simulé (only : seul tournoi de la semaine ; faced : adversaire dont un match direct est aussi compté). */
function awards(s, run, only = null, faced = null) {
  if (only) for (const x of s.tournaments) if (x.id !== only.id && x.week === only.week) x.week = 99;
  const extra = o => o.name === faced ? 1 : 0, before = new Map(s.opponents.map(o => [o.id, (o.wins || 0) + (o.losses || 0) + extra(o)])), wins = new Map(s.opponents.map(o => [o.id, (o.wins || 0) + extra(o)]));
  run();
  const played = s.opponents.filter(o => (o.wins || 0) + (o.losses || 0) > before.get(o.id));
  for (const o of played) assert.equal((o.wins || 0) + (o.losses || 0), before.get(o.id) + 1, `${o.name} : un seul tournoi dans la semaine`);
  const first = (o, key) => o[key].find(x => x.dayIndex === s.dayIndex)?.points;
  for (const o of played) assert.equal(first(o, 'pointHistory'), first(o, 'racePointHistory'), 'mêmes points au classement et à la Race');
  return {points: played.map(o => first(o, 'pointHistory')).sort((a, b) => b - a), champions: played.filter(o => (o.wins || 0) > wins.get(o.id)).map(o => o.name), played};
}
const expected = (t, without) => SHARES.filter((_, i) => i !== without).map(x => Math.max(1, Math.round(t.points * x * MUL(t.points))));
const weekOf = (s, key) => s.player[key].filter(x => Math.floor(x.dayIndex / 7) === Math.floor(s.dayIndex / 7));

for (const level of LEVELS) test(`Bloc A — ${level} : finale perdue, un seul champion, un seul finaliste`, async () => {
  const tab = await upTo(level, 2), {t} = tab, s = tab.api.state, rival = tab.api.currentOpponent, trophies = (s.trophies || s.player.trophies || []).length;
  finish(tab, false); clear(tab);
  const got = awards(s, () => quiet(s, 6 - s.dayIndex % 7), t);
  const r = s.worldResults.filter(x => x.event === t.name);
  assert.equal(r.length, 1); assert.equal(r[0].winner, rival.name, 'le champion est celui qui a battu le joueur'); assert.equal(r[0].loser, nameOf(s));
  assert.deepEqual(got.champions, [rival.name]);
  const n = Math.min(7, got.points.length); assert.deepEqual(got.points.slice(0, n), expected(t, 1).slice(0, n), 'place de finaliste prise par le joueur');
  assert.ok(got.played.length <= t.drawSize - 1, `${got.played.length} adversaires`);
  const pts = E.racePointsForFinish(t, {won: false, roundReached: 2});
  for (const key of ['pointHistory', 'racePointHistory']) assert.deepEqual(weekOf(s, key).filter(x => x.points === pts).length, 1, key);
  assert.equal(s.player.stats.finals, 1); assert.equal(s.player.stats.titles, 0); assert.equal((s.trophies || s.player.trophies || []).length, trophies);
  assert.match(s.tournaments.find(x => x.id === t.id).status, /finale/i);
});
for (const level of LEVELS) test(`Bloc A — ${level} : titre puis demi-finale perdue, chaque place attribuée une fois`, async () => {
  for (const [round, win, taken] of [[2, true, 0], [4, false, 2]]) {
    const tab = await upTo(level, round), {t} = tab, s = tab.api.state, rival = tab.api.currentOpponent;
    finish(tab, win); clear(tab);
    const got = awards(s, () => quiet(s, 6 - s.dayIndex % 7), t), r = s.worldResults.find(x => x.event === t.name), n = Math.min(7, got.points.length);
    assert.deepEqual(got.points.slice(0, n), expected(t, taken).slice(0, n), win ? 'titre' : 'demi-finale');
    if (win) { assert.equal(r.winner, nameOf(s)); assert.equal(r.loser, rival.name); assert.deepEqual(got.champions, []); }
    else { assert.equal(got.champions.length, 1); assert.ok([r.winner, r.loser].includes(rival.name), 'le vainqueur du joueur est en finale'); assert.notEqual(r.loser, nameOf(s)); }
  }
});
test('Bloc A — semaine complète : le vainqueur du joueur ne dispute aucun autre tournoi, et le résultat survit à un rechargement', async () => {
  for (const level of ['WTT Futures 25', 'WTT Contender 50', 'WTT 250']) {
    const first = await upTo(level, 2), rival = first.api.currentOpponent.name; finish(first, false);
    const tab = await reopen(first), s = tab.api.state;
    const got = awards(s, () => quiet(s, 6 - s.dayIndex % 7)), r = s.worldResults.find(x => x.event === first.t.name);
    assert.equal(r.winner, rival); assert.equal(r.loser, nameOf(s)); assert.equal(got.champions.filter(x => x === rival).length, 1);
    assert.equal(new Set(s.worldResults.map(x => x.winner)).size, s.worldResults.length, 'jamais deux titres la même semaine');
  }
});
test('Bloc A — finale perdue après le 7e jour, et finale abandonnée : même règle', async () => {
  for (const abandon of [false, true]) {
    const tab = await upTo('WTT Contender 50', 4), s = tab.api.state; finish(tab, true); clear(tab);
    for (let i = 0; i < 6; i++) { rest(tab, 1); clear(tab); }
    assert.equal(s.dayOfYear % 7, 0); assert.ok(!s.worldResults.some(r => r.event === tab.t.name));
    const again = await reopen(tab), z = again.api.state;
    const rivalId = z.activeTournament.draw.bracket[0].players.find(id => id !== z.player.id), rival = z.opponents.find(o => o.id === rivalId).name;
    const got = awards(z, () => { if (!abandon) { next(again); finish(again, false); } }, null, abandon ? null : rival);
    if (abandon) { again.api.advanceWeek(); await tick(); const done = z.opponents.map(o => o.id); button(again.document, 'Confirmer').click(); await tick(); again.stop(); assert.ok(done.length); }
    const seen = abandon ? z.events.concat(z.worldResults).length : z.worldResults.find(r => r.event === tab.t.name);
    if (abandon) { const c = z.opponents.find(o => o.name === rival); assert.ok(c.racePointHistory.some(x => x.points === expected(tab.t, 1)[0]), 'l’adversaire de la finale abandonnée est champion'); assert.ok(seen); }
    else { assert.equal(seen.winner, rival); assert.equal(seen.loser, nameOf(z)); assert.deepEqual(got.points.slice(0, 7), expected(tab.t, 1)); }
    assert.equal(z.pendingWorldEvent ?? null, null);
  }
});
test('Bloc A — ancienne sauvegarde : finale déjà perdue avant la correction, une seule place de finaliste', async () => {
  const tab = await upTo('WTT Contender 50', 2), s = tab.api.state; finish(tab, false); clear(tab); delete s.playerRun;
  const again = await (tab.api.persist(), reopen(tab)), z = again.api.state, got = awards(z, () => quiet(z, 6 - z.dayIndex % 7), tab.t);
  assert.deepEqual(got.points.slice(0, 7), expected(tab.t, 1)); assert.equal(z.worldResults.find(r => r.event === tab.t.name).loser, nameOf(z));
});
