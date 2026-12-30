/** V10.5.7 — classement mondial et Race : points, rangs, progression d'un débutant. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeStorage, openTab, career, seeded} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';
import {simulatorNow} from './helpers/progression-snapshot.mjs';
import {rankPlayers, rankingPoints, seasonRacePoints, raceLeaderboard, advanceWorldWeek, grantRacePoints, makePlayer, makeOpponent, racePointsForFinish} from '../src/engine.js';

/** Le moteur actuel, jamais une ancienne version (contre-audit, CA-09). */
const {buildCareerState, pickEvent, playTournament, withSeededMathRandom} = simulatorNow;

/** rankPlayers tel qu'en V10.5.5 (recherche Array.find), sauf le départage : depuis le lot 4, rang précédent puis identifiant, jamais le nom. */
function reference(player, opponents, dayIndex = 0) {
  const was = new Map(), all = [{id: player.id, name: `${player.firstName} ${player.lastName}`, points: rankingPoints(player, dayIndex), player: true},
    ...opponents.map(o => ({id: o.id, name: o.name, points: rankingPoints(o, dayIndex), player: false}))];
  all.forEach((entry, i) => was.set(entry, (i ? opponents[i - 1] : player).ranking || 9999));
  const text = x => String(x.id);
  all.sort((a, b) => b.points - a.points || was.get(a) - was.get(b) || (text(a) < text(b) ? -1 : text(a) > text(b) ? 1 : 0));
  all.forEach((entry, index) => {
    if (entry.player) { player.ranking = index + 1; player.points = entry.points; player.bestRanking = Math.min(player.bestRanking || 9999, index + 1); }
    else { const o = opponents.find(x => x.id === entry.id); if (o) o.ranking = index + 1; }
  });
  return all;
}
const world = (n, change = () => {}) => { const p = makePlayer({firstName: 'Alex', lastName: 'Martin'}); p.id = 'moi'; const o = Array.from({length: n}, (_, i) => makeOpponent(i)); change(p, o); return [p, o]; };
for (const [label, n, change] of [
  ['500 adversaires', 500],
  ['égalités de points, départagées par le rang précédent', 120, (p, o) => o.forEach((x, i) => { x.pointHistory = [{dayIndex: 0, points: 50 + i % 3}]; })],
  ['égalités entre recrues de même rang, départagées par l’identifiant', 90, (p, o) => o.forEach((x, i) => { x.ranking = 500; x.name = `Zed ${90 - i}`; x.pointHistory = [{dayIndex: 0, points: 50 + i % 2}]; })],
  ['homonymes à égalité', 40, (p, o) => o.forEach(x => { x.name = 'Alex Martin'; x.pointHistory = []; })],
  ['identifiants en double ou absents', 60, (p, o) => { o[7].id = o[3].id; o[9].id = undefined; o[11].id = undefined; o[12].id = 'moi'; }],
  ['joueur seul', 0]
]) test(`rankPlayers : mêmes rangs que la V10.5.5 — ${label}`, () => {
  const [p, o] = world(n, change), p2 = structuredClone(p), o2 = structuredClone(o);
  const strip = l => l.map(({id, name, points, player}) => ({id, name, points, player}));
  assert.deepEqual(strip(rankPlayers(p, o, 0)), strip(reference(p2, o2, 0)));
  assert.deepEqual(p, p2); assert.deepEqual(o, o2);
});

test('#501 : rang exact d’un débutant sous le dernier adversaire, quitté dès que ses points le dépassent', () => {
  const [p, o] = world(500); p.pointHistory = [];
  rankPlayers(p, o, 0);
  const last = Math.min(...o.map(x => x.points));
  assert.equal(p.ranking, 501);
  assert.ok(last > 0);
  grantRacePoints(p, last - 1, 0); rankPlayers(p, o, 0);
  assert.equal(p.ranking, 501);
  grantRacePoints(p, 2, 0); rankPlayers(p, o, 0);
  assert.ok(p.ranking < 501);
});

test('progression réaliste : un débutant quitte #501 pendant la 1re saison ; mondial et Race cohérents chaque semaine', () => {
  const left = [];
  for (const seed of [1, 2, 3, 4]) withSeededMathRandom(seed * 31, () => {
    const s = buildCareerState(55, seed), p = s.player;
    p.pointHistory = []; p.racePointHistory = []; rankPlayers(p, s.opponents, 0);
    let first = null, earned = 0;
    for (let w = 1; w <= 52; w++) {
      const event = pickEvent(s, 'futures');
      if (event) earned += playTournament(s, event).pts;
      if (w < 52) assert.equal(seasonRacePoints(p, 1), earned, 'Race = points gagnés dans la saison, comptés une fois');
      p.energy = Math.min(100, p.energy + 20); p.fatigueLoad = 0; p.injury = null;
      advanceWorldWeek(s);
      assert.equal(p.points, rankingPoints(p, s.dayIndex));
      // Rang = joueurs au-dessus, plus les ex æquo placés devant ; à égalité, tous se suivent, sans autre joueur intercalé.
      const above = s.opponents.filter(o => o.points > p.points).length, level = s.opponents.filter(o => o.points === p.points);
      assert.ok(p.ranking > above && p.ranking <= above + 1 + level.length);
      assert.equal(p.ranking, 1 + above + level.filter(o => o.ranking < p.ranking).length);
      const before = [p, ...s.opponents].map(x => x.ranking); rankPlayers(p, s.opponents, s.dayIndex);
      assert.deepEqual([p, ...s.opponents].map(x => x.ranking), before, 'recalculer ne change aucun rang');
      for (const x of [p, ...s.opponents]) assert.ok(seasonRacePoints(x, s.season) <= rankingPoints(x, s.dayIndex), `${x.id} : Race au-dessus du mondial`);
      if (p.ranking < 501) first ??= w;
    }
    left.push(first);
  });
  assert.ok(left.every(w => w && w <= 52), left.join());
});

test('match gagné : aucun point ; fin de tournoi : même gain, une seule fois, au mondial et à la Race, écran à jour', async () => {
  const storage = makeStorage({seed: {'wtc-v60-career': encodeSave(career('Points', 'points'))}});
  const {api, document, stop} = await openTab(storage);
  const p = api.state.player, before = p.points;
  const finish = win => { const m = api.match; m.finished = true; m.winner = win ? 0 : 1; m.sets = [0, 1].map(() => ({games: win ? [6, 4] : [4, 6], points: [0, 0], tie: false, tiePoints: [0, 0]})); stop(); api.completeMatch(); stop(); };
  const next = () => { document.querySelector('.result-continue').click(); if (!api.match || api.match.finished) api.startNextTournamentMatch(); stop(); };
  await seeded(5, () => {
    const t = api.state.tournaments.find(x => x.week === api.state.week && /Futures/.test(x.level));
    api.enterTournament(t.id); if (!api.match) api.startNextTournamentMatch();
    while (api.state.activeTournament.qualMatchesLeft > 0) { finish(true); next(); }
    finish(true);
    assert.equal(p.points, before, 'tournoi en cours : pas encore de points');
    const round = api.state.activeTournament.round;
    next();
    finish(false);
    const gain = racePointsForFinish(t, {won: false, roundReached: round});
    assert.ok(gain > 0);
    assert.equal(p.points - before, gain);
    assert.equal(seasonRacePoints(p, 1), gain);
    assert.equal(raceLeaderboard(p, api.state.opponents, 1).find(x => x.player).points, gain);
    api.navigate('ranking');
    assert.match(document.querySelector('.rk-hero').textContent, new RegExp(`#${p.ranking}`));
    assert.match(document.querySelector('.rk-hero').textContent, new RegExp(`${p.points} pts`));
  });
  stop();
});
