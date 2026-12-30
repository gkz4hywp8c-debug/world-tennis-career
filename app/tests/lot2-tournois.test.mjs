/** Lot 2 — B01 : tableaux de 48 et 96 joueurs. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {open, reopen, finish, next, byLevel, skill, ready, enter, throughQualifying, bracketOk, toTitle} from './helpers/lot2.mjs';
import {career} from './helpers/browser.mjs';
import * as E from '../src/engine.js';

// ---- B01 ---------------------------------------------------------------------------------------
const PATHS = {
  'WTT Contender 50': [48, 32, 16, 8, 4, 2], 'WTT Contender 75': [48, 32, 16, 8, 4, 2], 'WTT Contender 100': [48, 32, 16, 8, 4, 2],
  'WTT 1000': [96, 64, 32, 16, 8, 4, 2], 'WTT Futures 25': [64, 32, 16, 8, 4, 2], 'WTT 250': [32, 16, 8, 4, 2], 'Majeur': [128, 64, 32, 16, 8, 4, 2]
};
const RANK = {'WTT Contender 50': 480, 'WTT Contender 75': 310, 'WTT Contender 100': 219, 'WTT 1000': 36, 'WTT Futures 25': 480, 'WTT 250': 110, 'Majeur': 100};
const LEVEL = {'WTT 1000': 80, 'Majeur': 80, 'WTT 250': 70, 'WTT Contender 100': 66};
const setup = level => ready(level, {rank: RANK[level], lvl: LEVEL[level] || 55});
for (const [level, path] of Object.entries(PATHS)) test(`B01 — ${level} : tours ${path.join(' → ')}, tableau complet, finale et titre comptés`, async () => {
  const tab = await open(setup(level)); enter(tab, level); throughQualifying(tab);
  assert.deepEqual(toTitle(tab), path);
  const s = tab.api.state;
  assert.equal(s.player.stats.finals, 1); assert.equal(s.player.stats.titles, 1);
  assert.ok(s.careerMoments.some(m => /finale/i.test(m.title)), 'moment « Première finale »');
  assert.equal(s.player.history[0].round, 2); assert.equal(s.player.history[0].roundLabel, 'finale');
});
const SCALE = {
  'WTT Contender 50': [12, 14, 21, 33, 52, 80, 118],
  'WTT 1000': [25, 55, 100, 170, 270, 430, 670, 1000]
};
for (const level of Object.keys(PATHS).filter(l => /Contender|1000/.test(l))) test(`B01 — ${level} : points versés à chaque tour, toujours croissants`, async () => {
  const got = [];
  for (let wins = 0; wins <= PATHS[level].length; wins++) {
    const tab = await open(setup(level)); enter(tab, level); throughQualifying(tab);
    const before = tab.api.state.player.points;
    for (let i = 0; i <= wins && tab.api.match; i++) { finish(tab, i < wins); if (tab.api.state.activeTournament) next(tab); }
    got.push(tab.api.state.player.points - before); assert.equal(tab.api.state.activeTournament, null);
  }
  assert.ok(got.every((x, i) => !i || x > got[i - 1]), got.join());
  if (SCALE[level]) assert.deepEqual(got, SCALE[level]);
});
test('B01 — têtes de série : les 16 (Contender) ou 32 (WTT 1000) mieux classés du tableau sont exemptés, et eux seuls', () => {
  for (const [level, n] of [['WTT Contender 50', 16], ['WTT Contender 100', 16], ['WTT 1000', 32]]) for (const [lvl, rank] of [[50, 480], [62, 180], [85, 20]]) {
    const s = career('Lot', 'lot2'); skill(s, lvl); s.player.ranking = rank;
    const rankOf = id => id === s.player.id ? rank : s.opponents.find(o => o.id === id).ranking;
    const d = E.createTournamentDraw(byLevel(level), s.player, s.opponents, rank);
    assert.equal(d.byes?.length, n); assert.equal(d.bracket.length, n);
    const played = d.bracket.flatMap(m => m.players); assert.equal(new Set([...played, ...d.byes]).size, d.size);
    assert.ok(Math.max(...d.byes.map(rankOf)) < Math.min(...played.map(rankOf)), `${level} #${rank}`);
  }
});
test('B01 — joueur tête de série : exempté de 1er tour, points du 1er tour s’il perd son premier match', async () => {
  const tab = await open(ready('WTT 1000', {rank: 5, lvl: 88})); enter(tab, 'WTT 1000');
  const a = tab.api.state.activeTournament;
  assert.equal(a.round, 64); assert.equal(a.bye, true); bracketOk(tab);
  assert.match(tab.api.state.events[0].text, /exempté/i);
  const copy = await reopen(tab); assert.equal(copy.api.state.activeTournament.round, 64);
  assert.deepEqual(toTitle(copy), [64, 32, 16, 8, 4, 2]);
  tab.focus(); const before = tab.api.state.player.points; finish(tab, false);
  assert.equal(tab.api.state.player.points - before, 25); assert.match(tab.api.state.tournaments.find(t => t.id === byLevel('WTT 1000').id).status, /2e tour/);
});
test('B01 — reprise d’une sauvegarde à chaque tour, avant et après le match', async () => {
  for (const level of ['WTT Contender 50', 'WTT 1000']) {
    let tab = await open(setup(level)); enter(tab, level); throughQualifying(tab);
    for (const round of PATHS[level]) {
      const rival = tab.api.currentOpponent.id; tab.api.persist();
      tab = await reopen(tab); tab.stop();
      assert.equal(tab.api.state.activeTournament.round, round); assert.equal(tab.api.currentOpponent.id, rival, 'même adversaire'); bracketOk(tab);
      finish(tab, true); if (round === 2) break;
      const draw = structuredClone(tab.api.state.activeTournament);
      tab = await reopen(tab); tab.stop();
      assert.deepEqual(tab.api.state.activeTournament, draw, `tableau conservé après le tour ${round}`);
      assert.equal(next(tab).ok, true);
    }
    assert.equal(tab.api.state.player.stats.titles, 1); assert.equal(tab.api.state.player.stats.finals, 1);
  }
});
/** Tableau tel que l'enregistrait la V10.5.7 : 48 → 24 → 12 → 6 → 3 → 1,5, avec une case vide à trois joueurs. */
const formerDraw = (s, size, wins) => {
  let ids = [s.player.id, ...s.opponents.slice(200, 200 + size - 1).map(o => o.id)], round = size;
  const name = id => id === s.player.id ? 'Lot Martin' : s.opponents.find(o => o.id === id)?.name || 'Joueur qualifié';
  const pairs = () => { const out = []; for (let i = 0; i < ids.length; i += 2) out.push({id: `r1-${i / 2}`, players: [ids[i], ids[i + 1] ?? null], names: [name(ids[i]), name(ids[i + 1])], winner: null, playerMatch: i === 0}); return out; };
  const rounds = [];
  for (let w = 0; w < wins; w++) { const b = pairs(); rounds.push(b.map(m => ({...m, winner: m.players[0]}))); ids = b.map(m => m.players[0]); round /= 2; }
  return {size, entry: 'Entrée directe', qualifiers: 8, wildCards: 2, qualifyingPool: [], round: size, roundIndex: 1 + wins, bracket: pairs(), playerAlive: true, playerRound: 0, rounds, createdDay: 0, now: round};
};
for (const [level, size, path] of [['WTT Contender 50', 48, PATHS['WTT Contender 50']], ['WTT 1000', 96, PATHS['WTT 1000']]]) test(`B01 — ancienne sauvegarde en plein ${level}, à chaque tour : même match, tableau complété, titre possible`, async () => {
  for (let wins = 0; wins < path.length; wins++) for (const live of [false, true]) {
    let rival, played;
    const tab = await open(s => {
      setup(level)(s); const t = byLevel(level), draw = formerDraw(s, size, wins), round = draw.now; delete draw.now;
      s.activeTournament = {id: t.id, entry: 'Entrée directe', drawSize: size, round, qualMatchesLeft: 0, roundsWon: wins, roundReached: round, draw, country: 'France', travelDistance: 1};
      s.lastTournamentWeek = s.week; s.lastTournamentSeason = 1; s.liveTournamentId = t.id;
      rival = draw.bracket[0].players[1];
      if (live) { rival ||= s.opponents[300].id; s.liveMatch = E.createMatch(s.player, s.opponents.find(o => o.id === rival), t.surface, 3); s.liveOpponentId = rival; }
      played = structuredClone(draw.rounds);
    });
    const a = tab.api.state.activeTournament, label = `${wins} victoire(s), match ${live ? 'en cours' : 'à venir'}`;
    assert.equal(a.round, path[wins], label); assert.deepEqual(a.draw.rounds, played, 'tours déjà joués intacts');
    if (!live) assert.equal(next(tab).ok, true);
    if (rival) assert.equal(tab.api.currentOpponent.id, rival, `${label} : même adversaire`);
    bracketOk(tab);
    assert.deepEqual(toTitle(tab), path.slice(wins), label);
    assert.equal(tab.api.state.player.stats.finals, 1); assert.equal(tab.api.state.player.stats.titles, 1);
  }
});
test('B01 — libellés des tours, sans demi-joueur', () => {
  assert.deepEqual([48, 32, 16, 8, 4, 2].map(n => E.roundLabel(n, 48)), ['1er tour', '2e tour', '8e de finale', 'quart de finale', 'demi-finale', 'finale']);
  assert.deepEqual([96, 64, 32, 16].map(n => E.roundLabel(n, 96)), ['1er tour', '2e tour', '3e tour', '8e de finale']);
});

test('B01 — les exemptions ne rendent pas le parcours plus facile : même niveau d’adversaire à chaque tour qu’avant', async () => {
  const {seeded} = await import('./helpers/browser.mjs');
  const {beforeLot2} = await import('./helpers/engine-lock.mjs');
  const old = await beforeLot2();
  const firstRounds = (engine, level, skill, ranking) => seeded(9, () => {
    const opponents = Array.from({length: 500}, (_, i) => engine.makeOpponent(i)), find = id => opponents.find(o => o.id === id);
    const p = engine.makePlayer({attrs: Object.fromEntries(Object.keys(engine.DEFAULT_ATTRS).map(k => [k, skill]))}); p.id = 'moi'; p.ranking = ranking;
    const events = engine.TOURNAMENTS.filter(t => t.level === level), found = [[], [], []];
    for (let n = 0; n < 24; n++) {
      const draw = engine.createTournamentDraw(events[n % events.length], p, opponents, ranking);
      let matches = draw.bracket.map(m => m.players), byes = draw.byes, bye = byes?.includes('moi');
      for (let r = 0; r < 3; r++) {
        const mine = matches.find(m => m.includes('moi'));
        if (mine) found[r].push(find(mine.find(id => id !== 'moi')).level); else assert.ok(bye && r === 0);
        let ids = matches.map(m => m.includes('moi') ? 'moi' : Math.random() < find(m[0]).level / (find(m[0]).level + find(m[1]).level) ? m[0] : m[1]);
        if (byes) ids = ids.flatMap((id, i) => [id, byes[i]]);
        byes = null; matches = Array.from({length: Math.floor(ids.length / 2)}, (_, i) => ids.slice(i * 2, i * 2 + 2));
      }
    }
    return found.map(x => x.length ? x.reduce((a, b) => a + b, 0) / x.length : null);
  });
  for (const [level, skill, ranking] of [['WTT 1000', 90, 3], ['WTT 1000', 84, 15], ['WTT 1000', 84, 40], ['WTT Contender 50', 50, 300], ['WTT Contender 50', 60, 150], ['WTT Contender 100', 70, 80]]) {
    const before = firstRounds(old, level, skill, ranking), now = firstRounds(E, level, skill, ranking);
    // Exempté, le joueur rencontre d'abord un vainqueur du 1er tour, jamais une autre tête de série : 5,5 points au plus.
    now.forEach((x, r) => x !== null && assert.ok(x > before[r] - (now[0] === null ? 5.5 : 1.5), `${level} #${ranking}, tour ${r + 1} : ${x.toFixed(1)} contre ${before[r].toFixed(1)} avant`));
  }
});
