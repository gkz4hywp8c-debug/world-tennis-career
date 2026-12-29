/**
 * End-to-end: real app.js completeMatch/finishMatch via a DOM + localStorage shim.
 * Catches regressions like the V10.5.0 `activeRound is not defined` crash.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, join} from 'node:path';
import {parseHTML} from 'linkedom';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const appSrc = readFileSync(join(root, 'src/app.js'), 'utf8');

test('completeMatch source never references activeRound', () => {
  assert.doesNotMatch(appSrc, /round:activeRound/);
  assert.match(appSrc, /round:isQualMatch\?0:playedRound/);
  assert.match(appSrc, /SAVE_VERSION='10\.5\.6'/);
});

function installDomShim() {
  const {window, document} = parseHTML(html);
  // localStorage polyfill
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(String(k), String(v)); },
    removeItem: (k) => { store.delete(String(k)); },
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; }
  };
  window.localStorage = localStorage;
  window.matchMedia = () => ({matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}});
  window.alert = () => {};
  window.confirm = () => true;
  window.HTMLElement = window.HTMLElement || class {};
  window.customElements = window.customElements || {define() {}, get() { return undefined; }};
  window.AudioContext = class { constructor(){ this.state='running'; } createOscillator(){ return {connect(){}, start(){}, stop(){}, frequency:{value:0}, type:''}; } createGain(){ return {connect(){}, gain:{value:0}}; } get destination(){ return {}; } close(){} };
  window.webkitAudioContext = window.AudioContext;
  try {
    Object.defineProperty(window, 'navigator', {
      configurable: true,
      value: {vibrate: () => {}, serviceWorker: undefined, userAgent: 'node-e2e'}
    });
  } catch {
    /* linkedom may expose a read-only navigator — fine for our path */
  }
  window.URL = window.URL || {createObjectURL: () => 'blob:test', revokeObjectURL: () => {}};
  window.URL.createObjectURL = () => 'blob:test';
  window.URL.revokeObjectURL = () => {};
  // Node globals used by ESM browser modules
  globalThis.window = window;
  globalThis.document = document;
  globalThis.localStorage = localStorage;
  globalThis.alert = window.alert;
  globalThis.confirm = window.confirm;
  globalThis.HTMLElement = window.HTMLElement;
  globalThis.AudioContext = window.AudioContext;
  globalThis.matchMedia = window.matchMedia;
  globalThis.Node = window.Node;
  globalThis.Element = window.Element;
  globalThis.DocumentFragment = window.DocumentFragment;
  globalThis.CustomEvent = window.CustomEvent || class CustomEvent extends Event {
    constructor(type, init={}){ super(type); this.detail = init.detail; }
  };
  globalThis.Event = window.Event;
  globalThis.getComputedStyle = () => ({getPropertyValue: () => ''});
  globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  return {window, document, localStorage, store};
}

test('e2e Finir → completeMatch saves history, real round, money and rank', async () => {
  const {localStorage} = installDomShim();
  localStorage.clear();

  const mod = await import(pathToFileURL(join(root, 'src/app.js')).href + `?e2e=${Date.now()}`);
  const api = mod.__testApi;
  assert.ok(api, 'app must export __testApi');
  assert.equal(api.SAVE_VERSION, '10.5.6');

  // Import engine helpers through a fresh path for state setup
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const {
    makePlayer, makeOpponent, createMatch, createTournamentDraw, TOURNAMENTS,
    migrateSaveData, finishMatchSafely, rankPlayers
  } = eng;

  const p = makePlayer({attrs: Object.fromEntries(
    Object.keys(eng.DEFAULT_ATTRS || {serve:56,forehand:56,backhand:56,speed:56,tactics:56,mental:56,recovery:56})
      .map(k => [k, 56])
  )});
  // Ensure money baseline
  const moneyBefore = Number(p.money) || 2500;
  p.money = moneyBefore;
  p.pointHistory = [];
  p.points = 40;
  const opponents = Array.from({length: 500}, (_, i) => makeOpponent(i));
  const state = migrateSaveData({
    version: '10.5.0', season: 1, week: 3, dayIndex: 14, dayOfYear: 15, lastSimulatedDay: 14,
    player: p, opponents,
    tournaments: TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0, settings: {highlightsOnly: true, coachTalk: true}
  });
  rankPlayers(state.player, state.opponents, state.dayIndex);
  const rankBefore = state.player.ranking;

  const event = TOURNAMENTS.find(t => /Futures 15/.test(t.level));
  assert.ok(event);
  const draw = createTournamentDraw(event, state.player, state.opponents, state.player.ranking);
  const my = draw.bracket.find(m => m.players.includes(state.player.id));
  assert.ok(my, 'player must be in main draw or after qual');
  const oppId = my.players.find(id => id !== state.player.id);
  const opponent = state.opponents.find(o => o.id === oppId) || state.opponents[400];

  const match = createMatch(state.player, opponent, event.surface || 'hard', event.bestOf || 3);
  // Force a finished win via Finir path
  finishMatchSafely(state.player, opponent, match, {strategy: 'balanced', intent: 'balanced', target: 'center', risk: 'normal'});
  // Ensure player win for money/rank movement
  if (match.winner !== 0) {
    match.winner = 0;
    match.finished = true;
    match.sets = [{games: [6, 3], points: [0, 0], tie: false, tiePoints: [0, 0]}, {games: [6, 2], points: [0, 0], tie: false, tiePoints: [0, 0]}];
  }

  const playedRound = draw.size || 64;
  api.state = state;
  api.match = match;
  api.currentOpponent = opponent;
  api.currentTournament = event;
  state.activeTournament = {
    id: event.id, draw, drawSize: draw.size, round: playedRound, roundReached: playedRound,
    qualMatchesLeft: 0, entry: draw.entry, roundsWon: 0
  };
  state.liveMatch = match;
  state.liveOpponentId = opponent.id;
  state.liveTournamentId = event.id;
  state.rivalries ||= {};
  match.resultSettled = false;

  // Must not throw (this is the V10.5.0 crash)
  assert.doesNotThrow(() => api.completeMatch());

  assert.equal(match.resultSettled, true);
  assert.ok(state.player.history.length >= 1, 'history must record the match');
  const h = state.player.history[0];
  assert.equal(h.round, playedRound);
  assert.ok(h.roundLabel, 'roundLabel must be set');
  assert.notEqual(h.roundLabel, 'Qualifications');
  assert.match(String(h.roundLabel), /1er tour|64es|32es|16es|8es|Quarts|Demi|Finale|joueurs/);
  assert.ok(Number(h.prize) >= 0);
  assert.ok(state.player.money !== moneyBefore || h.prize === 0, 'money should update when prize > 0 or stay if 0');
  // Rank may stay same if points tiny, but ranking pipeline must have run
  assert.ok(Number.isFinite(state.player.ranking));
  assert.ok(state.pendingMatchContinue, 'result modal payload required');
  assert.match(state.pendingMatchContinue.summary, /Gains :/);
  assert.match(state.pendingMatchContinue.summary, /Classement :/);
  assert.doesNotMatch(state.pendingMatchContinue.summary, /%/);
  assert.ok(state.pendingMatchContinue.mood === 'win' || state.pendingMatchContinue.mood === 'loss');
});

test('e2e qualifying loss awards 0 Race points and settles', async () => {
  installDomShim();
  const mod = await import(pathToFileURL(join(root, 'src/app.js')).href + `?e2e-qual=${Date.now()}`);
  const api = mod.__testApi;
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const {makePlayer, makeOpponent, createMatch, TOURNAMENTS, migrateSaveData, finishMatchSafely, rankPlayers, racePointsForFinish} = eng;

  const p = makePlayer();
  p.money = 3000;
  p.pointHistory = [];
  p.points = 40;
  const opponents = Array.from({length: 500}, (_, i) => makeOpponent(i));
  const state = migrateSaveData({
    version: '10.5.0', season: 1, week: 2, dayIndex: 7, dayOfYear: 8,
    player: p, opponents,
    tournaments: TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0
  });
  rankPlayers(state.player, state.opponents, state.dayIndex);
  const event = TOURNAMENTS.find(t => /Majeur/.test(t.level));
  const opponent = state.opponents[180];
  const match = createMatch(state.player, opponent, event.surface || 'hard', 5);
  finishMatchSafely(state.player, opponent, match, {strategy: 'balanced'});
  match.winner = 1; // loss
  match.finished = true;
  match.sets = [{games: [3, 6], points: [0, 0], tie: false, tiePoints: [0, 0]}, {games: [2, 6], points: [0, 0], tie: false, tiePoints: [0, 0]}, {games: [1, 6], points: [0, 0], tie: false, tiePoints: [0, 0]}];

  const ptsBefore = state.player.points;
  state.rivalries = {};
  state.financeLedger = [];
  api.state = state;
  api.match = match;
  api.currentOpponent = opponent;
  api.currentTournament = event;
  state.activeTournament = {
    id: event.id, draw: {bracket: [], size: 128, qualifyingPool: opponents.slice(150, 200)},
    drawSize: 128, round: 128, roundReached: 0, qualMatchesLeft: 2, entry: 'Qualifications', roundsWon: 0
  };
  match.resultSettled = false;

  assert.doesNotThrow(() => api.completeMatch());
  assert.equal(state.player.history[0].round, 0);
  assert.equal(state.player.history[0].roundLabel, 'Qualifications');
  assert.equal(racePointsForFinish(event, {won: false, roundReached: 0}), 0);
  // Qual loss must not grant tournament race points on the history entry
  assert.equal(Number(state.player.history[0].points) || 0, 0);
  assert.ok(state.pendingMatchContinue?.mood === 'loss');
  assert.ok(state.player.points === ptsBefore || Number.isFinite(state.player.points));
});

test('e2e unfinished finished-match save settles after update', async () => {
  const {localStorage} = installDomShim();
  localStorage.clear();
  const mod = await import(pathToFileURL(join(root, 'src/app.js')).href + `?e2e-stuck=${Date.now()}`);
  const api = mod.__testApi;
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const {makePlayer, makeOpponent, createMatch, TOURNAMENTS, migrateSaveData, finishMatchSafely, rankPlayers} = eng;

  const p = makePlayer();
  const opponents = Array.from({length: 120}, (_, i) => makeOpponent(i));
  const state = migrateSaveData({
    version: '10.5.0', season: 1, week: 1, dayIndex: 0, dayOfYear: 1,
    player: p, opponents,
    tournaments: TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: []
  });
  rankPlayers(state.player, state.opponents, 0);
  const event = TOURNAMENTS.find(t => /Futures 25/.test(t.level));
  const opponent = state.opponents[80];
  const match = createMatch(state.player, opponent, event.surface || 'hard', 3);
  finishMatchSafely(state.player, opponent, match, {strategy: 'balanced'});
  match.finished = true;
  match.winner = 0;
  match.resultSettled = false; // stuck V10.5.0 crash state

  state.rivalries = {};
  state.financeLedger = [];
  api.state = state;
  api.match = match;
  api.currentOpponent = opponent;
  api.currentTournament = event;
  state.activeTournament = {
    id: event.id, draw: {bracket: [{players: [state.player.id, opponent.id], names: ['P', opponent.name], winner: null}], size: 64, rounds: []},
    drawSize: 64, round: 64, qualMatchesLeft: 0, entry: 'Entrée directe', roundsWon: 0
  };

  assert.doesNotThrow(() => api.settleFinishedMatchIfNeeded());
  assert.equal(match.resultSettled, true);
  assert.ok(state.player.history.length >= 1);
});

test('e2e double completeMatch does not duplicate history or points', async () => {
  installDomShim();
  const mod = await import(pathToFileURL(join(root, 'src/app.js')).href + `?e2e-dbl=${Date.now()}`);
  const api = mod.__testApi;
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const {makePlayer, makeOpponent, createMatch, createTournamentDraw, TOURNAMENTS, migrateSaveData, finishMatchSafely, rankPlayers} = eng;
  const p = makePlayer();
  p.pointHistory = [];
  p.points = 40;
  const opponents = Array.from({length: 500}, (_, i) => makeOpponent(i));
  const state = migrateSaveData({
    version: '10.5.0', season: 1, week: 3, dayIndex: 14, dayOfYear: 15,
    player: p, opponents,
    tournaments: TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0
  });
  rankPlayers(state.player, state.opponents, state.dayIndex);
  const event = TOURNAMENTS.find(t => /Futures 25/.test(t.level));
  const draw = createTournamentDraw(event, state.player, state.opponents, state.player.ranking);
  const my = draw.bracket.find(m => m.players.includes(state.player.id));
  const oppId = my.players.find(id => id !== state.player.id);
  const opponent = state.opponents.find(o => o.id === oppId) || state.opponents[300];
  const match = createMatch(state.player, opponent, event.surface || 'hard', 3);
  finishMatchSafely(state.player, opponent, match, {strategy: 'balanced'});
  match.winner = 0;
  match.finished = true;
  match.sets = [
    {games: [6, 4], points: [0, 0], tie: false, tiePoints: [0, 0]},
    {games: [6, 3], points: [0, 0], tie: false, tiePoints: [0, 0]}
  ];
  state.rivalries = {};
  state.financeLedger = [];
  api.state = state;
  api.match = match;
  api.currentOpponent = opponent;
  api.currentTournament = event;
  state.activeTournament = {
    id: event.id, draw, drawSize: draw.size, round: draw.size || 64, roundReached: draw.size || 64,
    qualMatchesLeft: 0, entry: draw.entry, roundsWon: 0
  };
  match.resultSettled = false;
  api.completeMatch();
  const histLen = state.player.history.length;
  const pts = state.player.points;
  const race = state.racePoints;
  assert.doesNotThrow(() => api.completeMatch());
  assert.equal(state.player.history.length, histLen);
  assert.equal(state.player.points, pts);
  assert.equal(state.racePoints, race);
});
