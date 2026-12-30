/**
 * Shared fixed-seed career progression simulator (same logic as visual-v1032).
 * Used for V10.5.7 non-regression vs V10.5.2 snapshot.
 */
import {beforeLot2, beforeLot4} from './engine-lock.mjs';
import * as current from '../../src/engine.js';

/*
 * Lot 2 : la référence V10.5.2 ci-dessous, inchangée, a été enregistrée avec les bugs B01, B02, B03, B08 et B16.
 * Elle est donc rejouée sur le moteur d'avant le lot 2 (écarts autorisés défaits, voir engine-lock.mjs).
 */
function simulatorFor(engine) {
  const {
    migrateSaveData, makePlayer, makeOpponent, TOURNAMENTS,
    applyMatchResult, createMatch, rankPlayers, rankingPoints, defendingPointHistory,
    racePointsForFinish, grantRacePoints, advanceWorldWeek, createTournamentDraw,
    winChance, weeklyTournamentOffers, DEFAULT_ATTRS
  } = engine;
  // Moteur d'avant le lot 2 : tableaux divisés par deux, sans exemption.
  const nextRound = engine.nextRound || (n => n / 2);

  function mulberry32(a) {
    return function () {
      let t = a += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function skillAttrs(level) {
    return Object.fromEntries(Object.keys(DEFAULT_ATTRS).map(k => [k, level]));
  }

  function buildCareerState(attrLevel, seed) {
    const p = makePlayer({attrs: skillAttrs(attrLevel), style: 'allround'});
    p.pointHistory = defendingPointHistory(40, 0);
    p.points = rankingPoints(p, 0);
    const opponents = Array.from({length: 500}, (_, i) => makeOpponent(i));
    const state = migrateSaveData({
      version: '10.5.7', season: 1, week: 1, dayIndex: 0, dayOfYear: 1, lastSimulatedDay: 0,
      player: p, opponents,
      tournaments: TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
      events: [], racePoints: 0
    });
    rankPlayers(state.player, state.opponents, 0);
    state.__rand = mulberry32(seed);
    return state;
  }

  function pickEvent(state, mode) {
    const offers = weeklyTournamentOffers(state.tournaments, state.week, state.player.ranking, 999);
    if (mode === 'futures') {
      return offers.filter(t => /Futures/.test(t.level || '')).sort((a, b) => b.points - a.points)[0] || null;
    }
    return offers.filter(t => t.category !== 'team').sort((a, b) => b.points - a.points)[0] || null;
  }

  function resolveMatch(state, player, opponent, event, roundReached, qualifying) {
    const rand = state.__rand;
    const match = createMatch(player, opponent, event.surface || 'hard', event.bestOf || 3);
    const win = rand() < winChance(player, opponent, match, 'balanced') / 100;
    match.finished = true;
    match.winner = win ? 0 : 1;
    match.pointTotals = win ? [40, 22] : [22, 40];
    applyMatchResult(player, opponent, match, {
      ...event, points: 0, dayIndex: state.dayIndex, roundReached, qualifyingMatch: !!qualifying
    });
    return win;
  }

  function playTournament(state, event) {
    const rand = state.__rand;
    const p = state.player;
    const draw = createTournamentDraw(event, p, state.opponents, p.ranking);
    if (draw.entry === 'Qualifications') {
      const quals = /Futures/.test(event.level || '') ? 1 : 2;
      for (let q = 0; q < quals; q++) {
        const pool = draw.qualifyingPool.length ? draw.qualifyingPool : state.opponents.slice(400);
        const o = pool[Math.floor(rand() * pool.length)];
        if (!resolveMatch(state, p, o, event, 0, true)) {
          const pts = racePointsForFinish(event, {won: false, roundReached: 0});
          grantRacePoints(p, pts, state.dayIndex);
          state.racePoints = (state.racePoints || 0) + pts;
          return {won: false, roundReached: 0, pts};
        }
      }
    }
    let bracket = draw.bracket.map(m => ({players: [...m.players]}));
    let playersLeft = draw.size;
    let won = false, bye = !!draw.byes?.includes(p.id);
    let roundReached = playersLeft;
    while (bracket.length) {
      const my = bracket.find(m => m.players.includes(p.id));
      if (!my && playersLeft === draw.size && draw.byes?.includes(p.id)) {
        const level = id => state.opponents.find(o => o.id === id)?.level || 50;
        const ids = bracket.flatMap((m, i) => [rand() < level(m.players[0]) / (level(m.players[0]) + level(m.players[1])) ? m.players[0] : m.players[1], draw.byes[i]]);
        bracket = Array.from({length: ids.length / 2}, (_, i) => ({players: ids.slice(i * 2, i * 2 + 2)}));
        playersLeft = nextRound(playersLeft); roundReached = draw.size;
        continue;
      }
      if (!my) break;
      const oppId = my.players.find(id => id !== p.id);
      const opp = state.opponents.find(o => o.id === oppId) || state.opponents[Math.floor(rand() * 500)];
      const win = resolveMatch(state, p, opp, event, playersLeft, false);
      const winners = [];
      for (const m of bracket) {
        if (m.players.includes(p.id)) winners.push(win ? p.id : oppId);
        else {
          const a = state.opponents.find(o => o.id === m.players[0]);
          const b = state.opponents.find(o => o.id === m.players[1]);
          const sa = (a?.level || 50) * .7 + (a?.form || 50) * .3;
          const sb = (b?.level || 50) * .7 + (b?.form || 50) * .3;
          winners.push(rand() < sa / (sa + sb) ? m.players[0] : m.players[1]);
        }
      }
      if (!win) { roundReached = bye ? draw.size : playersLeft; break; }
      bye = false;
      if (playersLeft === draw.size && draw.byes?.length) winners.splice(0, winners.length, ...winners.flatMap((id, i) => [id, draw.byes[i]]));
      playersLeft = nextRound(playersLeft);
      if (winners.length <= 1 || playersLeft < 2) { won = true; roundReached = 1; break; }
      const next = [];
      for (let i = 0; i < winners.length; i += 2) next.push({players: [winners[i], winners[i + 1]]});
      bracket = next;
    }
    const pts = racePointsForFinish(event, {won, roundReached});
    grantRacePoints(p, pts, state.dayIndex);
    state.racePoints = (state.racePoints || 0) + pts;
    return {won, roundReached, pts};
  }

  function withSeededMathRandom(seed, fn) {
    const original = Math.random;
    let s = (seed >>> 0) ^ 0x9E3779B9;
    Math.random = () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    try { return fn(); }
    finally { Math.random = original; }
  }

  function simulateCareer(attrLevel, mode, seed) {
    return withSeededMathRandom(seed * 997 + attrLevel * 13, () => {
      const state = buildCareerState(attrLevel, seed);
      const snaps = {};
      // La référence a été enregistrée avec le bug B04 (imprévus éteints au changement de saison). On rejoue ici
      // l'ancien calendrier d'imprévus : les valeurs de référence, inchangées, prouvent que tout le reste est identique.
      let formerUntil = 0;
      for (let w = 0; w < 104; w++) {
        const event = pickEvent(state, mode);
        if (event) playTournament(state, event);
        state.player.energy = Math.min(100, (state.player.energy || 50) + 20);
        state.player.fatigueLoad = Math.max(0, (state.player.fatigueLoad || 0) - 14);
        if (state.player.injury) state.player.injury = null;
        const startWeek = state.week;
        state.eventCooldownUntil = formerUntil > startWeek ? startWeek + 1 : 0;
        if (advanceWorldWeek(state).surprise) formerUntil = startWeek + 3;
        if ([26, 52, 104].includes(w + 1)) {
          snaps[w + 1] = {rank: state.player.ranking, pts: state.player.points};
        }
      }
      return snaps;
    });
  }
  return {buildCareerState, pickEvent, playTournament, withSeededMathRandom, simulateCareer};
}
export const {buildCareerState, pickEvent, playTournament, withSeededMathRandom, simulateCareer} = simulatorFor(await beforeLot2());
/** La même carrière, jouée par le moteur du lot 2 (avant le départage sans nom du lot 4). */
export const simulateCareerLot2 = simulatorFor(await beforeLot4()).simulateCareer;
/** La même carrière, jouée par le moteur actuel. */
export const simulatorNow = simulatorFor(current);
export const simulateCareerNow = simulatorNow.simulateCareer;

/** Frozen V10.5.2 ranks for seed 15 (must stay identical). */
export const V1052_PROGRESSION_SNAPSHOT = {
  midF: {26: {rank: 363, pts: 108}, 52: {rank: 251, pts: 147}, 104: {rank: 209, pts: 161}},
  midH: {26: {rank: 448, pts: 94}, 52: {rank: 113, pts: 369}, 104: {rank: 22, pts: 1809}},
  strongF: {26: {rank: 131, pts: 253}, 52: {rank: 111, pts: 506}, 104: {rank: 114, pts: 331}},
  strongH: {26: {rank: 48, pts: 652}, 52: {rank: 24, pts: 1338}, 104: {rank: 22, pts: 1668}}
};
/** Mêmes carrières (graine 15) sur le moteur du lot 2. L'écart avec la référence ci-dessus vient des bugs corrigés, voir LOT-2-CORRECTIONS.md. */
export const LOT2_PROGRESSION_SNAPSHOT = {
  midF: {26: {rank: 363, pts: 108}, 52: {rank: 251, pts: 147}, 104: {rank: 205, pts: 161}},
  midH: {26: {rank: 465, pts: 92}, 52: {rank: 121, pts: 309}, 104: {rank: 25, pts: 1649}},
  strongF: {26: {rank: 131, pts: 253}, 52: {rank: 111, pts: 506}, 104: {rank: 114, pts: 323}},
  strongH: {26: {rank: 82, pts: 495}, 52: {rank: 26, pts: 1212}, 104: {rank: 22, pts: 1642}}
};
/** Moteur actuel : matchs identiques, mais les ex æquo ne sont plus départagés par le nom, ce qui déplace quelques rangs puis des inscriptions. Voir LOT-4-TECHNIQUE.md. */
export const LOT4_PROGRESSION_SNAPSHOT = {
  midF: {26: {rank: 362, pts: 108}, 52: {rank: 250, pts: 147}, 104: {rank: 231, pts: 155}},
  midH: {26: {rank: 465, pts: 92}, 52: {rank: 121, pts: 309}, 104: {rank: 24, pts: 1651}},
  strongF: {26: {rank: 131, pts: 253}, 52: {rank: 111, pts: 487}, 104: {rank: 114, pts: 348}},
  strongH: {26: {rank: 82, pts: 495}, 52: {rank: 27, pts: 1212}, 104: {rank: 23, pts: 1642}}
};
