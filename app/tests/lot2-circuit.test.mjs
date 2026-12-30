/** Lot 2 — B02 (classement et Race), B08 (recrues), B16 (double champion), B03 (renouvellement du circuit). */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {at, reopen, finish, next, clear, byLevel, throughQualifying, toTitle, rest, inFutures} from './helpers/lot2.mjs';
import {career, seeded} from './helpers/browser.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';
import {inspectSave} from '../src/save-guard.js';
import * as E from '../src/engine.js';

// ---- B02 ---------------------------------------------------------------------------------------
const quiet = (s, days) => { for (let i = 0; i < days; i++) { s.eventCooldownUntil = s.week + 1; E.advanceWorldDay(s); } };
test('B02 — adversaires : en fin de saison, classement mondial = Race', () => seeded(1, () => {
  const s = at(career('A', 'a'), 1, 1); quiet(s, 364 + 363);
  assert.equal(s.season, 2);
  // Un résultat du 364e jour précédent compte encore ce jour-là si l'adversaire n'a pas rejoué (même règle que le joueur, B06).
  const kept = o => o.pointHistory.filter(x => x.dayIndex === s.dayIndex - 364).reduce((a, x) => a + x.points, 0);
  const off = s.opponents.filter(o => /^opp-\d+$/.test(o.id) && E.rankingPoints(o, s.dayIndex) - kept(o) !== E.seasonRacePoints(o, 2));
  assert.equal(off.length, 0, `${off.length} adversaires en écart`);
  const world = [...s.opponents].sort((a, b) => a.ranking - b.ranking).slice(0, 8).map(o => o.id), race = E.raceLeaderboard(s.player, s.opponents, 2).filter(x => !x.player).slice(0, 8).map(x => x.id);
  assert.deepEqual(new Set(world), new Set(race));
}));
test('B02 — adversaires : le résultat de la même semaine un an plus tôt est remplacé, jamais cumulé', () => seeded(2, () => {
  const s = at(career('A', 'a'), 1, 1); quiet(s, 364 + 6 * 7 + 6); // 7e jour de la semaine 7, saison 2
  assert.equal(s.dayOfYear % 7, 0);
  const both = s.opponents.slice(0, 39).filter(o => o.pointHistory.some(x => x.dayIndex === s.dayIndex) && o.pointHistory.some(x => x.dayIndex === s.dayIndex - 364));
  assert.equal(both.length, 0);
}));
test('B02 — le résultat d’il y a un an disparaît le jour même où l’adversaire rejoue (contre-audit, CA-10)', () => seeded(2, () => {
  const s = at(career('A', 'a'), 2, 7); quiet(s, 6 - s.dayIndex % 7 - 1); assert.equal(s.dayOfYear % 7, 6);
  for (const o of s.opponents) { o.energy = 100; o.pointHistory = o.pointHistory.filter(x => x.dayIndex !== s.dayIndex - 363); o.pointHistory.push({dayIndex: s.dayIndex - 363, points: 77}); }
  const races = new Map(s.opponents.map(o => [o.id, (o.wins || 0) + (o.losses || 0)])); quiet(s, 1);
  const played = s.opponents.filter(o => (o.wins || 0) + (o.losses || 0) > races.get(o.id)), kept = o => o.pointHistory.some(x => x.dayIndex === s.dayIndex - 364 && x.points === 77);
  assert.ok(played.length > 30); assert.equal(played.filter(kept).length, 0, 'ancien résultat remplacé');
  const idle = s.opponents.filter(o => !played.includes(o)); assert.ok(idle.length > 0 && idle.every(kept), 'sans match, il compte encore ce jour-là');
}));
test('B02 — WTT Finals simulées : les huit premiers de la Race, pas du classement mondial', () => seeded(3, () => {
  const s = at(career('A', 'a'), 1, 43); quiet(s, 5);
  s.opponents.forEach((o, i) => { o.racePointHistory = [{dayIndex: s.dayIndex, points: i >= 20 && i < 28 ? 5000 + i : 10}]; o.energy = 90; });
  quiet(s, 1); assert.equal(s.dayOfYear % 7, 0);
  const played = s.opponents.filter(o => o.racePointHistory.some(x => x.dayIndex === s.dayIndex && x.points >= 200)).map(o => o.id);
  assert.ok(played.length >= 7 && played.length <= 40);
  const champion = s.worldResults.find(r => r.event === 'WTT Finals');
  assert.ok(s.opponents.slice(20, 28).some(o => o.name === champion.winner), champion.winner);
  assert.equal(s.opponents.slice(20, 28).filter(o => o.racePointHistory.some(x => x.dayIndex === s.dayIndex && x.points >= 200)).length >= 7, true);
}));
test('B02 — barème des adversaires inchangé face à celui du joueur', () => {
  const t = byLevel('WTT Futures 25'); assert.equal(E.racePointsForFinish(t, {won: true}), 23);
  seeded(4, () => { const s = at(career('A', 'a'), 1, t.week); quiet(s, 6); assert.equal(s.worldResults.find(r => r.level === 'WTT Futures 25').points, 39); });
});
test('B08 — une recrue ne reçoit plus les points d’un rang lu dans les chiffres de son identifiant', () => seeded(5, () => {
  const s = at(career('A', 'a'), 2, 1), last = [...s.opponents].sort((a, b) => a.level - b.level).slice(0, 5);
  last.forEach((o, i) => { o.id = `opp-s${4 + i}-n${i}`; o.pointHistory = []; o.points = 0; o.racePointHistory = []; o.energy = 0; });
  quiet(s, 60); // « opp-s4-n0 » était lu 40 : points d'un 41e mondial
  for (const o of last) assert.ok(o.points < 80, `${o.id} : ${o.points} points, #${o.ranking}`);
}));
test('B16 — le joueur gagne : un seul champion, les adversaires se partagent les places suivantes', async () => {
  const tab = await inFutures(), {api} = tab; throughQualifying(tab); toTitle(tab); clear(tab);
  const s = api.state, name = `${s.player.firstName} ${s.player.lastName}`;
  seeded(6, () => quiet(s, 6 - s.dayIndex % 7));
  const r = s.worldResults.find(x => x.event === tab.t.name); assert.equal(r.winner, name);
  assert.ok(!s.opponents.some(o => o.name === r.winner));
  const fin = s.opponents.find(o => o.name === r.loser); assert.ok(fin.racePointHistory.some(x => x.dayIndex === s.dayIndex && x.points === 23), 'finaliste : 23 points, pas 39');
});
test('B16 — tournoi encore en cours le 7e jour : résultat du circuit en attente, puis un seul champion', async () => {
  for (const win of [true, false]) {
    const tab = await inFutures(), {api} = tab; throughQualifying(tab); finish(tab, true); clear(tab);
    for (let i = 0; i < 6; i++) { rest(tab, 1); clear(tab); }
    assert.equal(api.state.dayOfYear % 7, 0); assert.ok(!api.state.worldResults.some(r => r.event === tab.t.name), 'pas de champion avant la fin');
    const again = await reopen(tab); again.t = tab.t; next(again);
    if (win) toTitle(again); else finish(again, false);
    const s = again.api.state, day = s.dayIndex, champions = s.opponents.filter(o => o.racePointHistory.some(x => x.dayIndex === day && x.points === 39)).length;
    assert.equal(champions, win ? 0 : 1); assert.equal(s.pendingWorldEvent ?? null, null);
    const total = s.opponents.reduce((a, o) => a + o.points, 0); clear(again); seeded(1, () => quiet(s, 1));
    assert.ok(Math.abs(s.opponents.reduce((a, o) => a + o.points, 0) - total) < total * .1, 'rien n’est versé deux fois');
  }
});

// ---- B03 ---------------------------------------------------------------------------------------
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const tops = s => { const l = s.opponents.map(o => o.level).sort((a, b) => b - a); return {top10: mean(l.slice(0, 10)), top100: mean(l.slice(0, 100)), median: l[250]}; };
const seasons = (s, n, each) => { for (let i = 0; i < n; i++) { s.season++; s.dayIndex += 364; E.refreshOpponentPoolForNewSeason(s); each?.(s); } return s; };
for (const seed of [1, 2, 3, 4]) test(`B03 — 30 saisons, graine ${seed} : le niveau du circuit ne s’effondre plus`, () => seeded(seed, () => {
  const s = career('A', 'a');
  seasons(s, 30, () => { const t = tops(s); assert.ok(t.top10 >= 87 && t.top10 <= 98, `saison ${s.season} : top 10 à ${t.top10}`); assert.ok(t.top100 >= 75 && t.top100 <= 90, `saison ${s.season} : top 100 à ${t.top100}`); assert.ok(t.median >= 50 && t.median <= 62, `saison ${s.season} : médiane à ${t.median}`); assert.equal(s.opponents.length, 500); });
  assert.equal(new Set(s.opponents.map(o => o.id)).size, 500); assert.ok(inspectSave(s).ok);
}));
test('B03 — reproductible, et sans aucun lien avec le niveau, le rang ou les résultats du joueur', () => {
  const run = change => seeded(9, () => { const s = career('A', 'a'); change(s.player); return JSON.stringify(seasons(s, 12).opponents); });
  const a = run(() => {});
  assert.equal(run(() => {}), a);
  assert.equal(run(p => { for (const k in p.attrs) p.attrs[k] = 99; p.ranking = 1; p.stats.wins = 900; p.stats.titles = 80; }), a);
});
test('B03 — les 500 adversaires d’origine évoluent exactement comme avant ; seules les recrues ont un potentiel', async () => {
  const {beforeLot2} = await import('./helpers/engine-lock.mjs'), old = await beforeLot2();
  const run = refresh => seeded(3, () => { const s = career('A', 'a'); s.season = 2; s.dayIndex = 364; refresh(s); return s.opponents; });
  const now = run(E.refreshOpponentPoolForNewSeason), was = run(old.refreshOpponentPoolForNewSeason), kept = l => l.filter(o => /^opp-\d+$/.test(o.id));
  // Lot 10 : seules notes ajoutées, celles des saisons finies dans le Top 10. Tout le reste est comparé sans exception.
  for (const o of kept(now)) { const was10 = o.career.topTen !== undefined; assert.deepEqual([was10, o.career.topTen, o.career.best], was10 ? [true, 1, o.ranking] : [false, undefined, undefined]); assert.equal(was10, o.ranking <= 10); delete o.career.topTen; delete o.career.best; }
  assert.deepEqual(kept(now), kept(was)); assert.ok(kept(now).length < 500);
  assert.ok(now.every(o => /^opp-\d+$/.test(o.id) ? o.career.potential === undefined : o.career.potential >= 44 && o.career.potential <= 94));
  assert.deepEqual(now.map(o => [o.id, o.age]), was.map(o => [o.id, o.age]), 'mêmes départs, mêmes âges');
  // Lot 4 (N1) : seul un nom numéroté peut avoir changé, et il n'est jamais remplacé par un autre nom numéroté.
  now.forEach((o, i) => { if (/^opp-\d+$/.test(o.id) || !/ \d+$/.test(was[i].name)) assert.equal(o.name, was[i].name); else assert.doesNotMatch(o.name, /\d/); });
});
test('B03 — carrière déjà effondrée : le haut niveau revient, sans toucher aux joueurs en place', () => seeded(7, () => {
  const s = career('A', 'a'); s.season = 21; s.dayIndex = 20 * 364;
  s.opponents.forEach((o, i) => { for (const k in o.attrs) o.attrs[k] = 45 + i % 7; o.level = 45 + i % 7; o.age = 18 + i % 17; o.id = `opp-s${3 + i % 18}-n${i}`; o.career = {peakLevel: o.level, seasons: 3}; });
  const before = tops(s).top10; assert.ok(before < 52);
  seasons(s, 1); assert.ok(s.opponents.filter(o => !/^opp-s21-|^opp-s22-/.test(o.id)).every(o => o.career.potential === undefined && o.level < 54));
  seasons(s, 7); const t = tops(s); assert.ok(t.top10 >= 87, `top 10 à ${t.top10}`); assert.ok(t.top100 >= 72, `top 100 à ${t.top100}`);
}));

// ---- Sauvegardes ---------------------------------------------------------------------------------
test('Sauvegarde — les nouvelles données passent par l’encodage et le contrôle sans perte', () => seeded(8, () => {
  const s = seasons(career('A', 'a'), 3); s.pendingWorldEvent = null; s.invitationAvailable = true; s.invitationUntilWeek = 12;
  assert.deepEqual(decodeSave(encodeSave(s)), JSON.parse(JSON.stringify(s)));
  const i = inspectSave(JSON.parse(JSON.stringify(s))); assert.ok(i.ok); assert.deepEqual(i.repairs, []);
}));
test('Progression — carrière de référence du lot 2 (l’ancienne, inchangée, reste vérifiée dans v1053 et v1054)', async () => {
  const {simulateCareerLot2: simulateCareerNow, LOT2_PROGRESSION_SNAPSHOT} = await import('./helpers/progression-snapshot.mjs');
  assert.deepEqual({midF: simulateCareerNow(56, 'futures', 15), midH: simulateCareerNow(56, 'highest', 15), strongF: simulateCareerNow(75, 'futures', 15), strongH: simulateCareerNow(75, 'highest', 15)}, LOT2_PROGRESSION_SNAPSHOT);
});
