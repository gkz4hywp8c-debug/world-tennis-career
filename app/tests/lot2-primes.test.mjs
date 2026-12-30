/** Lot 2 — primes : montants de chaque catégorie à chaque tour, un seul versement par match, anciens revenus intacts. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {KEY, open, reopen, settle, finish, next, clear, button, byLevel, at, ready, enter, rest, constant} from './helpers/lot2.mjs';
import {career, makeStorage, openTab} from './helpers/browser.mjs';
import {beforeLot2} from './helpers/engine-lock.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';
import * as E from '../src/engine.js';

/** Par tour : [joueurs en lice, prime si défaite, prime si victoire]. Montants écrits en clair, jamais recalculés. */
const PRIMES = {
  'WTT Futures 15': [[64, 68, 83], [32, 120, 150], [16, 210, 255], [8, 375, 450], [4, 675, 825], [2, 1200, 2400]],
  'WTT Futures 25': [[64, 112, 138], [32, 200, 250], [16, 350, 425], [8, 625, 750], [4, 1125, 1375], [2, 2000, 4000]],
  'WTT Contender 50': [[48, 135, 216], [32, 432, 540], [16, 756, 918], [8, 1350, 1620], [4, 2430, 2970], [2, 4320, 8640]],
  'WTT Contender 75': [[48, 180, 288], [32, 576, 720], [16, 1008, 1224], [8, 1800, 2160], [4, 3240, 3960], [2, 5760, 11520]],
  'WTT Contender 100': [[48, 275, 440], [32, 880, 1100], [16, 1540, 1870], [8, 2750, 3300], [4, 4950, 6050], [2, 8800, 17600]],
  'WTT 250': [[32, 5200, 6500], [16, 9100, 11050], [8, 16250, 19500], [4, 29250, 35750], [2, 52000, 104000]],
  'WTT 500': [[64, 7200, 8800], [32, 12800, 16000], [16, 22400, 27200], [8, 40000, 48000], [4, 72000, 88000], [2, 128000, 256000]],
  'WTT 1000': [[96, 13750, 22000], [64, 13750, 22000], [32, 13750, 27500], [16, 27500, 46750], [8, 57750, 88000], [4, 115500, 165000], [2, 170500, 640750]],
  Majeur: [[128, 25000, 35000], [64, 45000, 55000], [32, 80000, 100000], [16, 140000, 170000], [8, 250000, 300000], [4, 450000, 550000], [2, 800000, 1600000]],
  'WTT Finals': [[8, 112500, 135000], [4, 202500, 247500], [2, 360000, 720000]]
};
const CONTENDER = Object.keys(PRIMES).filter(l => /Contender/.test(l));
/** Gains cumulés du WTT 1000 validés le 30 décembre 2026 : défaite à chaque tour, puis titre. */
const WTT_1000 = {normal: [13750, 35750, 57750, 99000, 176000, 321750, 541750, 1012000], exempt: [13750, 35750, 77000, 154000, 299750, 519750, 990000]};
const pay = (engine, level, round, win) => engine.matchPrizeMoney(byLevel(level), {win, roundReached: round});
/** Total touché par un joueur entré au 1er tour et battu au tour n° `lost` (ou titré si `lost` dépasse la finale). */
const total = (level, lost) => PRIMES[level].reduce((sum, [round], i) => sum + (i <= lost ? pay(E, level, round, i < lost) : 0), 0); // montants demandés au jeu, jamais lus dans le tableau
/** Carrière entrée directement au 1er tour du tableau principal, sans exemption. */
const inDraw = async level => {
  for (const rank of {'WTT 250': [30, 20], 'WTT 500': [25, 40], 'WTT 1000': [36, 35, 34], Majeur: [90]}[level] || [219, 260, 300, 330, 180]) for (const lvl of [55, 45, 70, 84, 90]) {
    const tab = await open(ready(level, {rank, lvl})), t = tab.api.state.tournaments.find(x => x.id === byLevel(level).id);
    tab.api.enterTournament(t.id); tab.stop();
    const a = tab.api.state.activeTournament;
    if (a && !a.bye && !(a.qualMatchesLeft > 0)) return tab;
  }
  assert.fail(`aucune entrée directe sans exemption : ${level}`);
};
const purse = tab => {
  const p = tab.api.state.player, name = tab.api.currentTournament?.name;
  // Les objectifs de saison (titre, victoires) versent leur propre récompense : comptée à part.
  const goals = tab.api.state.financeLedger.filter(l => l.type === 'Récompense objectif').reduce((n, l) => n + l.amount, 0);
  return {money: p.money - goals, prize: p.stats.prizeMoney, history: p.history.reduce((n, h) => n + (h.prize || 0), 0),
    ledger: tab.api.state.financeLedger.filter(l => l.type === 'Prime de match').reduce((n, l) => n + l.amount, 0), played: p.stats.played, name};
};

for (const level in PRIMES) test(`Primes — ${level} : montant de chaque tour, en défaite et en victoire`, () => {
  const rounds = []; for (let r = byLevel(level).drawSize; r >= 2; r = E.nextRound(r)) rounds.push(r);
  assert.deepEqual(rounds, PRIMES[level].map(x => x[0]));
  for (const [round, loss, win] of PRIMES[level]) assert.deepEqual([pay(E, level, round, false), pay(E, level, round, true)], [loss, win], `tour ${round}`);
});

test('Primes — tout le calendrier : pourcentages d’origine inchangés, seul le barème du WTT 1000 diffère', async () => {
  const old = await beforeLot2();
  const changed = new Set();
  for (const t of E.TOURNAMENTS) for (let r = t.drawSize; r >= 2; r = E.nextRound(r)) for (const win of [true, false]) for (const qualifying of [true, false]) {
    const [a, b] = [old, E].map(e => e.matchPrizeMoney(t, {win, qualifying, roundReached: r}));
    // Ancienne référence du WTT 1000 : 0,25 % en défaite, 0,4 % en victoire, 16 % pour le titre. Remplacée à partir du 3e tour gagné.
    const fixed = t.drawSize === 96 && !qualifying && !(win && r === 2) ? Math.round(t.prize * (win ? .004 : .0025)) : a;
    if (fixed !== b) changed.add(`${t.level} ${r} ${win ? 'victoire' : 'défaite'}`);
  }
  assert.deepEqual([...changed].sort(), ['16 défaite', '16 victoire', '2 défaite', '2 victoire', '32 victoire', '4 défaite', '4 victoire', '8 défaite', '8 victoire'].map(x => `WTT 1000 ${x}`).sort());
});

test('Primes — WTT 1000 : montants validés, sans et avec exemption, au-dessus du WTT 500 et sous les Majeurs', () => {
  assert.deepEqual(WTT_1000.normal.map((_, i) => total('WTT 1000', i)), WTT_1000.normal);
  assert.deepEqual(WTT_1000.exempt.map((_, i) => total('WTT 1000', i + 1) - pay(E, 'WTT 1000', 96, true)), WTT_1000.exempt);
  const five = PRIMES['WTT 500'].map((_, i) => total('WTT 500', i)).concat(total('WTT 500', 6)), major = Array.from({length: 8}, (_, i) => total('Majeur', i));
  for (let k = 1; k <= 7; k++) { // k = 1 : titre, 2 : finale, 3 : demi-finale...
    assert.ok(WTT_1000.normal.at(-k) > five.at(-k)); assert.ok(WTT_1000.normal.at(-k) < major.at(-k));
    if (k <= 5) assert.ok(WTT_1000.exempt.at(-k) > five.at(-k), `exempté, stade ${k}`);
  }
  for (let wins = 0; wins <= 6; wins++) { assert.ok(WTT_1000.normal[wins] > five[wins], `${wins} victoires`); assert.ok(WTT_1000.exempt[wins] > five[wins], `exempté, ${wins} victoires`); }
});

test('Primes — cohérence : toujours plus à chaque tour, et davantage dans la catégorie supérieure', () => {
  for (const level in PRIMES) for (let i = 1; i <= PRIMES[level].length; i++) assert.ok(total(level, i) > total(level, i - 1), `${level}, tour ${i + 1}`);
  // Même nombre de tours : comparaison directe, du 1er tour au titre.
  for (const [low, high] of [['WTT Futures 15', 'WTT Futures 25'], ['WTT Futures 25', 'WTT Contender 50'], ['WTT Contender 50', 'WTT Contender 75'], ['WTT Contender 75', 'WTT Contender 100']])
    for (let i = 0; i <= 6; i++) assert.ok(total(high, i) > total(low, i), `${high} contre ${low}, tour ${i + 1}`);
  const fromEnd = (level, k) => total(level, PRIMES[level].length - k);
  for (let k = 0; k < 5; k++) assert.ok(fromEnd('WTT 250', k) > fromEnd('WTT Contender 100', k), `WTT 250, ${k} tour(s) avant le titre`);
});

for (const level of Object.keys(PRIMES).filter(l => l !== 'WTT Finals')) test(`Primes — ${level} joué dans l’application : perte à chaque tour après rechargement, puis titre`, async () => {
  const tab = await inDraw(level);
  const start = purse(tab);
  for (let i = 0; i < PRIMES[level].length; i++) {
    assert.equal(tab.api.state.activeTournament.round, PRIMES[level][i][0]);
    tab.api.persist();
    const loser = await reopen(tab); settle(loser, false);
    const after = purse(await reopen(loser));
    for (const k of ['money', 'prize', 'history', 'ledger']) assert.equal(after[k] - start[k], total(level, i), `défaite au tour ${i + 1}, ${k}`);
    tab.focus(); finish(tab, true);
    if (tab.api.state.activeTournament) assert.equal(next(tab).ok, true);
  }
  const end = purse(tab);
  for (const k of ['money', 'prize', 'history', 'ledger']) assert.equal(end[k] - start[k], total(level, PRIMES[level].length), `titre, ${k}`);
});

for (const [level, rank, lvl] of [['WTT Contender 50', 60, 55], ['WTT Contender 75', 60, 55], ['WTT Contender 100', 60, 55], ['WTT 1000', 5, 84]]) test(`Primes — ${level} avec exemption : ni prime ni victoire pour le tour non joué, puis bon montant à chaque tour`, async () => {
  const tab = await open(ready(level, {rank, lvl})), before = purse(tab), wins = tab.api.state.player.stats.wins, points = tab.api.state.player.pointHistory.length;
  enter(tab, level);
  const a = tab.api.state.activeTournament, p = tab.api.state.player;
  assert.equal(a.bye, true); assert.equal(a.round, PRIMES[level][1][0]);
  // L'exemption n'est pas une victoire : aucun match, aucun gain, aucun point.
  assert.equal(a.roundsWon || 0, 0); assert.equal(p.stats.wins, wins); assert.equal(p.pointHistory.length, points);
  for (const k of ['prize', 'history', 'ledger', 'played']) assert.equal(purse(tab)[k], before[k], k);
  const start = purse(tab), skipped = PRIMES[level][0][2];
  for (let i = 1; i < PRIMES[level].length; i++) {
    assert.equal(tab.api.state.activeTournament.round, PRIMES[level][i][0]);
    tab.api.persist();
    const loser = await reopen(tab); settle(loser, false);
    const back = await reopen(loser), after = purse(back), expected = total(level, i) - skipped;
    if (level === 'WTT 1000') assert.equal(expected, WTT_1000.exempt[i - 1]);
    for (const k of ['money', 'prize', 'history', 'ledger']) assert.equal(after[k] - start[k], expected, `défaite au tour ${i + 1}, ${k}`);
    assert.equal(back.api.state.player.stats.wins - wins, i - 1, 'victoires réellement jouées');
    if (i === 1) assert.equal(back.api.state.player.pointHistory.at(-1).points, E.racePointsForFinish(byLevel(level), {won: false, roundReached: PRIMES[level][0][0]}), 'points du 1er tour');
    tab.focus(); finish(tab, true);
    if (tab.api.state.activeTournament) assert.equal(next(tab).ok, true);
  }
  assert.equal(purse(tab).money - start.money, total(level, PRIMES[level].length) - skipped, 'titre');
  assert.equal(tab.api.state.player.stats.wins - wins, PRIMES[level].length - 1); assert.equal(tab.api.state.player.stats.titles, 1);
});

test('Primes — abandon et repos confirmé : gains déjà versés gardés, rien de plus, même après rechargement', async () => {
  for (const how of ['abandon avant le 1er match', 'semaine suivante', 'repos']) {
    const tab = await inDraw('WTT Contender 100');
    const start = purse(tab), won = how === 'abandon avant le 1er match' ? 0 : 440;
    if (won) finish(tab, true); else tab.api.match = null;
    clear(tab); tab.api.state.dayIndex += 5;
    if (how === 'repos') rest(tab, 3); else tab.api.advanceWeek();
    await new Promise(r => setTimeout(r, 5)); button(tab.document, 'Confirmer').click(); await new Promise(r => setTimeout(r, 5)); tab.stop();
    assert.equal(tab.api.state.activeTournament, null, how);
    assert.equal(purse(tab).prize - start.prize, won, how); assert.equal(purse(tab).ledger - start.ledger, won, how); assert.equal(purse(tab).played - start.played, won ? 1 : 0, how);
    tab.api.persist(); assert.equal(purse(await reopen(tab)).prize - start.prize, won, how);
  }
});

test('Versement unique — appels répétés, drapeau remis à zéro, rechargements : un match n’est payé qu’une fois', async () => {
  for (const win of [true, false]) {
    let tab = await inDraw('WTT Contender 50');
    settle(tab, win);
    const paid = purse(tab), round = tab.api.state.activeTournament?.round, points = tab.api.state.player.points, xp = tab.api.state.player.xp;
    const same = (t, why) => { const now = purse(t); for (const k of ['money', 'prize', 'history', 'ledger', 'played']) assert.equal(now[k], paid[k], `${why} : ${k}`); assert.equal(t.api.state.activeTournament?.round, round, why); assert.equal(t.api.state.player.points, points, why); assert.equal(t.api.state.player.xp, xp, why); };
    tab.api.completeMatch(); tab.api.completeMatch(); same(tab, 'appel répété');
    tab.api.match.resultSettled = false; tab.api.currentOpponent = tab.api.state.opponents[3]; tab.api.currentTournament = byLevel('WTT Contender 50');
    tab.api.completeMatch(); tab.stop(); same(tab, 'drapeau remis à zéro'); assert.equal(tab.api.match.resultSettled, true);
    tab.api.persist();
    for (let i = 0; i < 3; i++) { tab = await reopen(tab); tab.api.settleFinishedMatchIfNeeded(); tab.api.navigate('match'); tab.stop(); same(tab, `rechargement ${i + 1}`); }
    tab.api.match.resultSettled = false; tab.api.persist(); tab = await reopen(tab); tab.api.navigate('match'); tab.stop(); same(tab, 'drapeau perdu dans la sauvegarde');
  }
});

test('Versement unique — application fermée entre la fin du match et le versement : payé une fois à la reprise', async () => {
  const tab = await inDraw('WTT Contender 75');
  const start = purse(tab), m = tab.api.match;
  m.finished = true; m.winner = 0; m.sets = [0, 1].map(() => ({games: [6, 4], points: [0, 0], tie: false, tiePoints: [0, 0], winner: 0})); m.resultSettled = false; tab.api.persist();
  let back = tab;
  for (let i = 0; i < 3; i++) { back = await reopen(back); back.api.settleFinishedMatchIfNeeded(); back.api.navigate('match'); back.stop(); assert.equal(purse(back).money - start.money, 288, `reprise ${i + 1}`); assert.equal(purse(back).played - start.played, 1); }
  back.document.querySelector('.result-continue').click(); back.stop();
  next(back); settle(back, true); assert.equal(purse(back).money - start.money, 288 + 720, 'le match suivant est payé normalement');
});

test('Versement unique — WTT 1000 : quart et finale payés une seule fois, malgré rappels, drapeau perdu et rechargements', async () => {
  let tab = await inDraw('WTT 1000'); const start = purse(tab);
  for (let i = 0; i < 7; i++) {
    tab.focus(); settle(tab, true);
    const paid = total('WTT 1000', 7) - PRIMES['WTT 1000'].slice(i + 1).reduce((n, x) => n + x[2], 0);
    if (i === 4 || i === 6) for (let again = 0; again < 2; again++) {
      tab.api.completeMatch(); tab.api.match.resultSettled = false; tab.api.persist(); tab = await reopen(tab); tab.api.settleFinishedMatchIfNeeded(); tab.api.navigate('match'); tab.stop();
      assert.equal(purse(tab).money - start.money, paid, `match ${i + 1}`); assert.equal(purse(tab).played - start.played, i + 1);
    }
    tab.document.querySelector('.result-continue').click(); tab.stop();
    if (tab.api.state.activeTournament) next(tab);
  }
  assert.equal(purse(tab).money - start.money, 1012000); assert.equal(tab.api.state.player.stats.titles, 1);
});

test('Anciennes carrières — WTT 1000 en cours : primes déjà touchées gardées, seul le match suivant suit le nouveau barème', async () => {
  let tab = await inDraw('WTT 1000');
  for (let i = 0; i < 4; i++) { tab.focus(); finish(tab, true); next(tab); }
  // Sauvegarde telle que l'aurait laissée l'ancien barème : quatre victoires à 22 000 €.
  const s = tab.api.state, too = s.player.history.slice(0, 4).reduce((n, h) => n + h.prize - 22000, 0);
  s.player.history.slice(0, 4).forEach(h => { h.prize = 22000; }); s.financeLedger.filter(l => l.type === 'Prime de match').slice(0, 4).forEach(l => { l.amount = 22000; });
  s.player.money -= too; s.player.stats.prizeMoney -= too; tab.api.persist();
  const saved = purse(tab), opponent = tab.api.currentOpponent.id; tab = await reopen(tab);
  assert.deepEqual(purse(tab), saved); assert.equal(tab.api.currentOpponent.id, opponent); assert.equal(tab.api.state.activeTournament.round, 8);
  settle(tab, false); assert.equal(purse(tab).money - saved.money, 57750);
  assert.deepEqual(tab.api.state.player.history.slice(0, 5).map(h => h.prize), [57750, 22000, 22000, 22000, 22000]);
});

test('Anciennes carrières — revenus déjà enregistrés inchangés ; seuls les matchs suivants suivent les nouveaux montants', async () => {
  const s = career('Ancienne', 'primes');
  at(s, 1, byLevel('WTT Contender 50').week + 3); s.player.money = 43210; s.player.stats.prizeMoney = 9720;
  s.player.history = [[2, true, 8640], [4, true, 216], [16, true, 216], [48, false, 135]].map(([round, win, prize]) => ({date: '2026-01-05T10:00:00.000Z', opponent: 'Rival', win, surface: 'hard', tournament: 'WTT Contender 50 Lyon', score: '6-4, 6-4', points: 0, prize, season: 1, week: 2, round, roundLabel: ''}));
  s.financeLedger = s.player.history.map(h => ({season: 1, week: 2, type: 'Prime de match', amount: h.prize, reason: h.tournament}));
  s.seasonArchive = [{season: 0, prizeMoney: 1215, money: 5000}];
  const incomes = x => JSON.stringify([x.player.money, x.player.stats.prizeMoney, x.player.history.map(h => h.prize), x.financeLedger, x.seasonArchive.map(a => [a.season, a.prizeMoney, a.money])]);
  const wanted = incomes(s), storage = makeStorage({seed: {[KEY]: encodeSave(s)}});
  let tab = {...await openTab(storage), storage};
  assert.equal(incomes(tab.api.state), wanted);
  tab.api.persist(); assert.equal(incomes(decodeSave(storage.getItem(KEY))), wanted);
  tab = await reopen(tab); assert.equal(incomes(tab.api.state), wanted);
});

test('Neutralité — à tirage égal, un match Contender ou WTT 1000 ne change que l’argent : points, statistiques, forme et chances identiques', async () => {
  const old = await beforeLot2();
  const strip = x => JSON.parse(JSON.stringify(x, (k, v) => ['money', 'prizeMoney', 'prize', 'date', 'id', 'startedAt', 'createdAt'].includes(k) ? undefined : v));
  for (const level of [...CONTENDER, 'WTT 1000']) for (const [round] of PRIMES[level]) for (const winner of [0, 1]) {
    const run = engine => constant(.4, () => {
      const p = engine.makePlayer({}), o = engine.makeOpponent(400), t = {...byLevel(level), points: 0, dayIndex: 70, roundReached: round, opponentRanking: o.ranking};
      const m = engine.createMatch(p, o, t.surface, 3), chance = engine.winChance(p, o, m);
      m.finished = true; m.winner = winner; m.pointTotals = [60, 50];
      const r = engine.applyMatchResult(p, o, m, t);
      const pts = engine.racePointsForFinish(byLevel('WTT 1000'), {won: !winner, roundReached: 16});
      return strip({p, o, r, chance, pts});
    });
    assert.deepEqual(run(E), run(old));
  }
});
