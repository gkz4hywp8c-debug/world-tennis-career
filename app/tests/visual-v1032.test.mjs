import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {
  migrateSaveData, makePlayer, makeOpponent, TOURNAMENTS,
  matchPrizeMoney, strategyMatchupBonus, applyMatchResult, createMatch,
  rankPlayers, rankingPoints, defendingPointHistory,
  racePointsForFinish, grantRacePoints, displayEventPoints, tournamentPoints,
  advanceWorldWeek, createTournamentDraw, winChance, weeklyTournamentOffers,
  DEFAULT_ATTRS
} from '../src/engine.js';
import {PNG} from './_png-corners.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = name => readFileSync(join(root, name), 'utf8');
const app = read('src/app.js');
const eng = read('src/engine.js');
const html = read('index.html');
const css = read('styles.css');
const sw = read('sw.js');
const manifest = read('manifest.webmanifest');
const screen = read('src/match-screen.js');

test('V10.7.0 version bump (title, meta, header, SW cache)', () => {
  assert.match(app, /SAVE_VERSION='10\.7\.0'/);
  assert.match(html, /V10\.7\.0/);
  assert.match(html, /application-version" content="10\.7\.0"/);
  assert.match(html, /<small>V10\.7\.0<\/small>/);
  assert.match(sw, /wtc-v1070-career-cache/);
  assert.match(manifest, /"version"\s*:\s*"10\.7\.0"/);
  assert.match(eng, /migrated\.version='10\.7\.0'/);
  const migrated = migrateSaveData({
    version: '10.7.0', season: 1, week: 1, dayIndex: 0,
    player: makePlayer(), opponents: [makeOpponent(0)],
    tournaments: [{id: 't', name: 'T'}], events: []
  });
  assert.equal(migrated.version, '10.7.0');
  assert.ok(new Set(migrated.tournaments.map(t => t.id)).size === migrated.tournaments.length);
});

test('tap targets: icon-btn, rk-tabs, filters, setup, links, Match chrome ≥44px', () => {
  assert.match(css, /\.icon-btn\{[^}]*min-height:44px/);
  assert.match(css, /\.rk-tabs button\{[^}]*min-height:44px/);
  assert.match(css, /\.filter-pills button\{[^}]*min-height:44px/);
  assert.match(css, /\.filter-pills button\{[^}]*min-width:44px/);
  assert.match(css, /\.advanced-setup summary\{[^}]*min-height:44px/);
  assert.match(css, /button\.linkish[^}]*min-height:44px|#backToSetup\.linkish[^}]*min-height:44px|\.setup-legal \.linkish[^}]*min-height:44px/);
  assert.match(css, /team-full details > summary[^}]*min-height:44px|\.panel\.team-full details > summary[^}]*min-height:44px/);
  assert.match(css, /setup-card select[^}]*min-height:44px/);
  assert.match(css, /body\.view-match \.speed-btn\{[^}]*min-height:48px/);
  assert.match(css, /body\.view-match \.finish-btn\{[^}]*min-height:48px/);
  assert.match(css, /body\.view-match \.moments-btn\{[^}]*min-height:48px/);
  assert.match(css, /body\.view-match #moreBtn/);
  assert.match(css, /body\.view-match #tutorial/);
  assert.match(css, /body\.view-match[\s\S]{0,120}#moreBtn[\s\S]{0,200}min-height:44px!important|body\.view-match #moreBtn[\s\S]{0,180}44px!important/);
  assert.doesNotMatch(css, /@media\(max-width:430px\)\{[^}]*body\.view-match \.icon-btn:not\(\.match-back\)\{[^}]*height:34px/);
  assert.match(css, /body\.view-match \.match-scoreboard \.icon-btn:not\(\.match-back\)/);
  assert.match(screen, /id="cycleSpeed"/);
  assert.match(screen, /id="finishMatch"/);
});

test('primary CTA gap between play triangle and label', () => {
  assert.match(css, /\.cta-play[^}]*gap:12px|\.primary\.cta-play\{[^}]*gap:12px/);
});

test('icons full-bleed seamless clay (corners = brand orange)', () => {
  for (const name of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png']) {
    const path = join(root, 'icons', name);
    assert.ok(existsSync(path), name);
    const corners = PNG.cornerRGB(path);
    for (const [label, rgb] of Object.entries(corners)) {
      assert.equal(rgb[0], 232, `${name} ${label} R`);
      assert.equal(rgb[1], 106, `${name} ${label} G`);
      assert.equal(rgb[2], 58, `${name} ${label} B`);
    }
  }
});

test('tournament ids are unique', () => {
  const ids = TOURNAMENTS.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length, `dups: ${ids.filter((id, i) => ids.indexOf(id) !== i)}`);
  assert.ok(!ids.includes('w250-w42-londres') || ids.filter(id => id === 'w250-w42-londres').length === 1);
  assert.ok(ids.filter(id => id.startsWith('w250-w42-')).length >= 1);
  assert.ok(ids.filter(id => id.startsWith('w250-w44-')).length >= 1);
});

test('prize money: win at a round never pays less than a loss at that round', () => {
  const slam = {prize: 10_000_000};
  for (const round of [128, 64, 32, 16, 8, 4, 2]) {
    const winPay = matchPrizeMoney(slam, {win: true, roundReached: round});
    const lossPay = matchPrizeMoney(slam, {win: false, roundReached: round});
    assert.ok(winPay >= lossPay, `round ${round}: win ${winPay} < loss ${lossPay}`);
  }
  assert.ok(matchPrizeMoney(slam, {win: false, roundReached: 2}) > matchPrizeMoney(slam, {win: false, roundReached: 32}));
});

test('clay: Faire jouer does not dominate all styles (deterministic niches)', () => {
  const styles = ['allround', 'baseline', 'counter', 'aggressive', 'server', 'servevolley', 'tactical'];
  const strats = ['balanced', 'aggressive', 'defensive', 'variation', 'backhand', 'net'];
  const wins = Object.fromEntries(strats.map(s => [s, 0]));
  for (const style of styles) {
    let best = null, bestV = -99;
    for (const st of strats) {
      const v = strategyMatchupBonus(st, style, 'clay');
      if (v > bestV) { bestV = v; best = st; }
    }
    wins[best]++;
  }
  assert.ok(wins.defensive <= 2, `defensive too dominant on clay: ${JSON.stringify(wins)}`);
  assert.ok(Object.values(wins).filter(n => n > 0).length >= 3, `too few niches on clay: ${JSON.stringify(wins)}`);
  assert.ok(strategyMatchupBonus('defensive', 'aggressive', 'clay') > strategyMatchupBonus('balanced', 'aggressive', 'clay'));
  assert.ok(strategyMatchupBonus('backhand', 'baseline', 'clay') > strategyMatchupBonus('defensive', 'baseline', 'clay'));
});

test('qualifying loss and team events award 0 Race points', () => {
  assert.equal(tournamentPoints({level: 'Majeur', points: 2000}, 0), 0);
  assert.equal(racePointsForFinish({level: 'Majeur', points: 2000}, {won: false, roundReached: 0}), 0);
  assert.equal(tournamentPoints({level: 'WTT 250', points: 250}, 0), 0);
  assert.equal(tournamentPoints({level: 'WTT Futures 25', points: 25}, 0), 0);
  assert.equal(racePointsForFinish({level: 'Compétition par équipes', points: 0, category: 'team'}, {won: true}), 0);
  assert.equal(displayEventPoints({level: 'Compétition par équipes', points: 0}), 0);
});

test('displayed event points match real title awards', () => {
  const f15 = {level: 'WTT Futures 15', points: 15};
  const f25 = {level: 'WTT Futures 25', points: 25};
  const c50 = {level: 'WTT Contender 50', points: 50};
  assert.equal(displayEventPoints(f15), racePointsForFinish(f15, {won: true}));
  assert.equal(displayEventPoints(f25), racePointsForFinish(f25, {won: true}));
  assert.ok(displayEventPoints(f15) >= 12 && displayEventPoints(f15) <= 18);
  assert.ok(displayEventPoints(f25) >= 20 && displayEventPoints(f25) <= 28);
  assert.ok(displayEventPoints(c50) > displayEventPoints(f25) * 2);
  assert.match(app, /displayEventPoints\(next\)/);
  assert.match(app, /displayEventPoints\(t\)/);
});

/** Mulberry32 — fixed seed for career progression sims. */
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
    version: '10.7.0', season: 1, week: 1, dayIndex: 0, dayOfYear: 1, lastSimulatedDay: 0,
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
  // winChance returns 0–100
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
  let won = false;
  let roundReached = playersLeft;
  while (bracket.length) {
    const my = bracket.find(m => m.players.includes(p.id));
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
    if (!win) { roundReached = playersLeft; break; }
    playersLeft /= 2;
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

/** Seed Math.random so advanceWorldWeek injuries/surprises stay deterministic. */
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

/** Real weekly flow: world advances, AI renewal/expiry, finish awards via racePointsForFinish. */
function simulateCareer(attrLevel, mode, seed) {
  return withSeededMathRandom(seed * 997 + attrLevel * 13, () => {
    const state = buildCareerState(attrLevel, seed);
    const snaps = {};
    for (let w = 0; w < 104; w++) {
      const event = pickEvent(state, mode);
      if (event) playTournament(state, event);
      state.player.energy = Math.min(100, (state.player.energy || 50) + 20);
      state.player.fatigueLoad = Math.max(0, (state.player.fatigueLoad || 0) - 14);
      if (state.player.injury) state.player.injury = null;
      advanceWorldWeek(state);
      if ([26, 52, 104].includes(w + 1)) {
        snaps[w + 1] = {rank: state.player.ranking, pts: state.player.points};
      }
    }
    return snaps;
  });
}

test('realistic Futures climb with world advancing (fixed seed)', () => {
  assert.match(app, /points:0/);
  assert.match(app, /racePointsForFinish/);
  assert.match(app, /grantRacePoints/);
  assert.match(app, /\/Futures\/\.test\(t\.level\|\|''\)\?1:2/);

  const SEED = 15;
  const midF = simulateCareer(56, 'futures', SEED);
  const midH = simulateCareer(56, 'highest', SEED);
  const strongF = simulateCareer(75, 'futures', SEED);
  const strongH = simulateCareer(75, 'highest', SEED);

  console.log('progression ranks', JSON.stringify({midF, midH, strongF, strongH}));

  // Mid Futures-only: #350–450 / #250–350 / #200–300 (bands allow seed noise)
  assert.ok(midF[26].rank >= 330 && midF[26].rank <= 460, `mid F w26 #${midF[26].rank}`);
  assert.ok(midF[52].rank >= 220 && midF[52].rank <= 360, `mid F w52 #${midF[52].rank}`);
  assert.ok(midF[104].rank >= 180 && midF[104].rank <= 320, `mid F w104 #${midF[104].rank}`);
  assert.ok(midF[104].rank <= midF[26].rank + 20, `mid F must not collapse in Y2 #${midF[26].rank}→#${midF[104].rank}`);
  assert.ok(Math.min(midF[26].rank, midF[52].rank, midF[104].rank) > 50, 'Futures-only must never reach top 50');

  // Strong Futures-only climbs faster than mid but never top 50
  assert.ok(strongF[26].rank < midF[26].rank - 40, `strong F must beat mid at w26 #${strongF[26].rank} vs #${midF[26].rank}`);
  assert.ok(strongF[52].rank <= 150, `strong F w52 #${strongF[52].rank}`);
  assert.ok(strongF[104].rank <= 150, `strong F w104 #${strongF[104].rank}`);
  assert.ok(Math.min(strongF[26].rank, strongF[52].rank, strongF[104].rank) > 50, 'strong Futures-only must never reach top 50');

  // Climb path (highest): strong reaches top 150 by w52 and top 100 by w104
  assert.ok(strongH[52].rank <= 150, `strong H w52 #${strongH[52].rank}`);
  assert.ok(strongH[104].rank <= 100, `strong H w104 #${strongH[104].rank}`);
  assert.ok(strongH[52].rank < strongF[52].rank, 'climbing tiers must beat Futures-only for strong');
  assert.ok(midH[26].rank > 40 && strongH[26].rank > 20);
});

test('V10.4 Match 3D pills + tab bar visible on Match', () => {
  assert.match(css, /V10\.4\.0 — Match 3D pills/);
  assert.match(css, /body\.view-match \.moments-btn/);
  assert.match(css, /border-radius:999px !important/);
  assert.match(css, /body\.view-match \.mobile-nav\{display:flex!important/);
  assert.match(css, /0 6px 0 var\(--btn-cyan-edge\)/);
  assert.match(css, /body\.view-match \.coach-plans \.plan-btn/);
  assert.match(css, /body\.view-match \.flash-badge/);
  assert.match(css, /min-height:48px !important/);
});

test('V10.4 Moments forts default, fewer flashes, crowd reactions', () => {
  assert.match(app, /highlightsOnly:true/);
  assert.match(app, /highlightsOnly !== false|highlightsOnly!==false/);
  assert.match(screen, /highlightsOnly !== false/);
  assert.match(screen, /crowdReactionForPoint/);
  assert.match(screen, /LA FOULE EXPLOSE/);
  assert.match(screen, /EN FEU !/);
  assert.doesNotMatch(screen, /if \(last\.kind === 'point-won'\) return 'POINT !'/);
  assert.match(app, /skipped<220/);
});

test('V10.4 fewer week taps via toast + lighter Causerie', () => {
  assert.match(app, /function showToast/);
  assert.match(app, /game-toast/);
  assert.match(app, /\^Nouvelle semaine !/);
  assert.match(app, /coachTalk:true/);
  assert.match(app, /coachTalk===false/);
  assert.match(app, /coachTalkAutoTimer/);
  assert.match(app, /data-feedback-setting="coachTalk"/);
  assert.match(screen, /Un tap pour enchaîner/);
  assert.doesNotMatch(screen, /data-coach="calm"/);
  assert.match(app, /applyCoachTalk\('skip'\)/);
});

test('V10.4 early career: beatable Futures R1 + cheaper travel', () => {
  assert.match(eng, /ranking >= 420 \? -6\.5/);
  assert.match(app, /Futures trips stay affordable/);
  assert.match(app, /35\+Math\.min\(90,Math\.round\(distance\*10\)\)/);
  const p = makePlayer();
  const opps = Array.from({length: 500}, (_, i) => makeOpponent(i));
  const fut = TOURNAMENTS.find(t => /Futures 15/.test(t.level));
  const draw = createTournamentDraw(fut, p, opps, 501);
  const oppId = draw.bracket.find(m => m.players.includes(p.id))?.players.find(id => id !== p.id);
  const opp = opps.find(o => o.id === oppId);
  const m = createMatch(p, opp, fut.surface, 3);
  const wc = winChance(p, opp, m, 'balanced');
  assert.ok(wc >= 55, `starter Futures R1 winChance ${wc}`);
});
