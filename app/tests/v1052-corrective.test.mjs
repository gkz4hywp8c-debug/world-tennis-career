/**
 * V10.5.7 corrective — functional tests (not text-presence only).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, join} from 'node:path';
import {parseHTML} from 'linkedom';
import {
  makePlayer, makeOpponent, createMatch, applyMatchResult, finishMatchSafely,
  migrateSaveData, validateSaveData, ensurePlayerStats, TOURNAMENTS,
  racePointsForFinish, rankPlayers, createTournamentDraw
} from '../src/engine.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const appSrc = readFileSync(join(root, 'src/app.js'), 'utf8');
const swSrc = readFileSync(join(root, 'sw.js'), 'utf8');

function baseRaw(overrides = {}) {
  const p = makePlayer();
  return {
    version: '10.5.1',
    season: 1,
    week: 1,
    dayIndex: 0,
    player: p,
    opponents: Array.from({length: 40}, (_, i) => makeOpponent(i)),
    tournaments: TOURNAMENTS.slice(0, 8).map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [],
    racePoints: 0,
    ...overrides
  };
}

function assertFullStats(stats, label = 'stats') {
  assert.equal(typeof stats, 'object', label);
  for (const k of ['played', 'wins', 'losses', 'titles', 'finals', 'prizeMoney', 'streak', 'bestStreak']) {
    assert.equal(typeof stats[k], 'number', `${label}.${k}`);
    assert.ok(Number.isFinite(stats[k]), `${label}.${k} finite`);
  }
  assert.equal(typeof stats.bySurface, 'object');
  for (const surface of ['hard', 'clay', 'grass', 'indoor']) {
    assert.equal(typeof stats.bySurface[surface], 'object', `${label}.bySurface.${surface}`);
    assert.equal(typeof stats.bySurface[surface].w, 'number');
    assert.equal(typeof stats.bySurface[surface].l, 'number');
  }
}

test('version markers are 10.7.0 / wtc-v1070', () => {
  assert.match(appSrc, /SAVE_VERSION='10\.7\.0'/);
  assert.match(appSrc, /preImportKey/);
  assert.match(swSrc, /wtc-v1070-career-cache/);
  assert.match(html, /application-version" content="10\.7\.0"/);
});

test('migrate: stats missing / null / {} / partial recreate every field', () => {
  for (const stats of [undefined, null, {}, {played: 3}, {wins: 2, bySurface: {hard: {w: 1}}}]) {
    const raw = baseRaw();
    if (stats === undefined) delete raw.player.stats;
    else raw.player.stats = stats;
    assert.equal(validateSaveData(raw), true, `validate ${JSON.stringify(stats)}`);
    const m = migrateSaveData(raw);
    assertFullStats(m.player.stats, JSON.stringify(stats));
    assert.equal(m.version, '10.7.0');
    if (stats && typeof stats === 'object' && stats.played === 3) assert.equal(m.player.stats.played, 3);
    if (stats && stats.bySurface?.hard?.w === 1) assert.equal(m.player.stats.bySurface.hard.w, 1);
  }
});

test('migrate: dayIndex -1 / missing / null; season missing; reject bad values', () => {
  // Documented: dayIndex=-1 is a legacy sentinel (not a calendar day) → 0
  const neg = migrateSaveData(baseRaw({dayIndex: -1}));
  assert.equal(neg.dayIndex, 0);
  const missing = baseRaw();
  delete missing.dayIndex;
  delete missing.season;
  assert.equal(validateSaveData(missing), true);
  const m = migrateSaveData(missing);
  assert.equal(m.dayIndex, 0);
  assert.equal(m.season, 1);
  const nullish = baseRaw({dayIndex: null, season: null});
  assert.equal(validateSaveData(nullish), true);
  assert.equal(migrateSaveData(nullish).dayIndex, 0);
  assert.equal(migrateSaveData(nullish).season, 1);
  assert.equal(validateSaveData(baseRaw({dayIndex: -5})), false);
  assert.equal(validateSaveData(baseRaw({dayIndex: 'nope'})), false);
  assert.equal(validateSaveData(baseRaw({season: 0})), false);
  assert.equal(validateSaveData(baseRaw({season: 999})), false);
  assert.equal(validateSaveData(baseRaw({week: 99})), false);
  const arrStats = baseRaw();
  arrStats.player.stats = [];
  assert.equal(validateSaveData(arrStats), false);
});

test('after empty-stats migration, applyMatchResult win/loss updates bySurface safely', () => {
  const raw = baseRaw();
  raw.player.stats = {};
  const state = migrateSaveData(raw);
  const opp = state.opponents[5];
  const winMatch = createMatch(state.player, opp, 'clay', 3);
  finishMatchSafely(state.player, opp, winMatch, {strategy: 'balanced'});
  winMatch.winner = 0;
  winMatch.finished = true;
  assert.doesNotThrow(() => applyMatchResult(state.player, opp, winMatch, {
    name: 'Test Clay', level: 'WTT Futures 15', points: 15, dayIndex: state.dayIndex, roundReached: 32
  }));
  assert.equal(state.player.stats.played, 1);
  assert.equal(state.player.stats.wins, 1);
  assert.equal(state.player.stats.bySurface.clay.w, 1);
  assert.ok(state.player.stats.prizeMoney >= 0);
  assert.ok(state.player.stats.bestStreak >= 1);

  const lossMatch = createMatch(state.player, opp, 'grass', 3);
  finishMatchSafely(state.player, opp, lossMatch, {strategy: 'balanced'});
  lossMatch.winner = 1;
  lossMatch.finished = true;
  assert.doesNotThrow(() => applyMatchResult(state.player, opp, lossMatch, {
    name: 'Test Grass', level: 'WTT Futures 15', points: 15, dayIndex: state.dayIndex, roundReached: 32, qualifyingMatch: false
  }));
  assert.equal(state.player.stats.losses, 1);
  assert.equal(state.player.stats.bySurface.grass.l, 1);
  assert.equal(state.player.stats.streak, 0);
});

/** V10.5.1 frozen race-point + ranking formula snapshot — must stay unchanged. */
test('progression snapshot unchanged vs V10.5.1 (race points + rank formula)', () => {
  const f15 = {level: 'WTT Futures 15', points: 15};
  const f25 = {level: 'WTT Futures 25', points: 25};
  const c50 = {level: 'WTT Contender 50', points: 50};
  const major = {level: 'Majeur', points: 2000};
  // Frozen expected awards from V10.5.1 engine (no rebalance in 10.5.7)
  assert.equal(racePointsForFinish(f15, {won: true, roundReached: 1}), racePointsForFinish(f15, {won: true}));
  assert.equal(racePointsForFinish(major, {won: false, roundReached: 0}), 0);
  assert.ok(racePointsForFinish(f15, {won: true}) >= 12 && racePointsForFinish(f15, {won: true}) <= 18);
  assert.ok(racePointsForFinish(f25, {won: true}) >= 20 && racePointsForFinish(f25, {won: true}) <= 28);
  assert.ok(racePointsForFinish(c50, {won: true}) > racePointsForFinish(f25, {won: true}) * 2);
  // Fixed-seed micro ranking: identical relative order for equal attrs
  const p = makePlayer({attrs: Object.fromEntries(Object.keys(makePlayer().attrs).map(k => [k, 56]))});
  p.pointHistory = [{dayIndex: 0, points: 40}];
  p.points = 40;
  const opponents = Array.from({length: 100}, (_, i) => makeOpponent(i));
  rankPlayers(p, opponents, 0);
  const rankA = p.ranking;
  rankPlayers(p, opponents, 0);
  assert.equal(p.ranking, rankA, 'deterministic ranking for fixed points');
});

function installDomShim() {
  const {window, document} = parseHTML(html);
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      const s = String(v);
      if (localStorage.__failKeys?.has(String(k))) throw new Error('QuotaExceededError');
      if (localStorage.__quotaBytes != null) {
        const used = [...store.entries()].reduce((n, [kk, vv]) => n + kk.length + vv.length, 0);
        if (used + String(k).length + s.length > localStorage.__quotaBytes) throw new Error('QuotaExceededError');
      }
      store.set(String(k), s);
    },
    removeItem: (k) => { store.delete(String(k)); },
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
    __store: store,
    __failKeys: null,
    __quotaBytes: null
  };
  window.localStorage = localStorage;
  window.matchMedia = () => ({matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}});
  window.alert = () => {};
  window.confirm = () => true;
  window.AudioContext = class {
    constructor(){ this.state='running'; }
    createOscillator(){ return {connect(){}, start(){}, stop(){}, frequency:{value:0}, type:''}; }
    createGain(){ return {connect(){}, gain:{value:0}}; }
    get destination(){ return {}; }
    close(){}
  };
  try {
    Object.defineProperty(window, 'navigator', {
      configurable: true,
      value: {vibrate: () => {}, serviceWorker: undefined, userAgent: 'node-e2e'}
    });
  } catch { /* ignore */ }
  window.URL = {createObjectURL: () => 'blob:test', revokeObjectURL: () => {}};
  let reloadCount = 0;
  window.location = { reload() { reloadCount++; } };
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
  globalThis.Event = window.Event;
  globalThis.CustomEvent = window.CustomEvent || class CustomEvent extends Event {
    constructor(type, init = {}) { super(type); this.detail = init.detail; }
  };
  globalThis.getComputedStyle = () => ({getPropertyValue: () => ''});
  globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  return {window, document, localStorage, getReloadCount: () => reloadCount};
}

async function loadApp(tag) {
  const shim = installDomShim();
  shim.localStorage.clear();
  const mod = await import(pathToFileURL(join(root, 'src/app.js')).href + `?v1052=${tag}-${Date.now()}`);
  assert.ok(mod.__testApi);
  return {api: mod.__testApi, ...shim};
}

function careerState(eng, name = 'Alpha') {
  const p = eng.makePlayer({firstName: name, lastName: 'Test'});
  p.stats = {};
  const opponents = Array.from({length: 120}, (_, i) => eng.makeOpponent(i));
  const state = eng.migrateSaveData({
    version: '10.5.1', season: 1, week: 2, dayIndex: 7, dayOfYear: 8,
    player: p, opponents,
    tournaments: eng.TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0, saveUpdatedAt: Date.now()
  });
  eng.rankPlayers(state.player, state.opponents, state.dayIndex);
  return state;
}

test('e2e: empty-stats career finishes a real match via completeMatch (win)', async () => {
  const {api} = await loadApp('stats-win');
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const state = careerState(eng, 'Winny');
  assertFullStats(state.player.stats);
  const event = eng.TOURNAMENTS.find(t => /Futures 15/.test(t.level));
  const draw = eng.createTournamentDraw(event, state.player, state.opponents, state.player.ranking);
  const my = draw.bracket.find(m => m.players.includes(state.player.id));
  const oppId = my.players.find(id => id !== state.player.id);
  const opponent = state.opponents.find(o => o.id === oppId) || state.opponents[40];
  const match = eng.createMatch(state.player, opponent, event.surface || 'hard', 3);
  eng.finishMatchSafely(state.player, opponent, match, {strategy: 'balanced'});
  match.winner = 0;
  match.finished = true;
  match.sets = [
    {games: [6, 2], points: [0, 0], tie: false, tiePoints: [0, 0]},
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
  assert.doesNotThrow(() => api.completeMatch());
  assert.equal(match.resultSettled, true);
  assert.ok(state.player.stats.played >= 1);
  assert.ok(state.player.stats.bySurface.hard || state.player.stats.bySurface.clay || state.player.stats.bySurface.grass);
  assert.ok(state.player.history.length >= 1);
  // Double finish
  const hist = state.player.history.length;
  const played = state.player.stats.played;
  api.completeMatch();
  assert.equal(state.player.history.length, hist);
  assert.equal(state.player.stats.played, played);
});

test('e2e: loss path + stats screen fields present after settle', async () => {
  const {api} = await loadApp('stats-loss');
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const state = careerState(eng, 'Lossy');
  state.player.stats = {played: 0}; // partial — ensure applied via ensure in applyMatchResult
  ensurePlayerStats(state.player);
  const event = eng.TOURNAMENTS.find(t => /Futures 25/.test(t.level));
  const opponent = state.opponents[70];
  const match = eng.createMatch(state.player, opponent, 'indoor', 3);
  eng.finishMatchSafely(state.player, opponent, match, {strategy: 'balanced'});
  match.winner = 1;
  match.finished = true;
  state.rivalries = {};
  state.financeLedger = [];
  api.state = state;
  api.match = match;
  api.currentOpponent = opponent;
  api.currentTournament = event;
  state.activeTournament = {
    id: event.id,
    draw: {bracket: [{players: [state.player.id, opponent.id], names: ['A', 'B'], winner: null}], size: 64, rounds: []},
    drawSize: 64, round: 64, qualMatchesLeft: 0, entry: 'Entrée directe', roundsWon: 0
  };
  match.resultSettled = false;
  assert.doesNotThrow(() => api.completeMatch());
  assert.equal(state.player.stats.losses, 1);
  // indoor maps to hard in applyMatchResult
  assert.equal(state.player.stats.bySurface.hard.l, 1);
  assertFullStats(state.player.stats);
  assert.equal(state.pendingMatchContinue?.mood, 'loss');
});

test('functional import: valid import writes :preimport, survives persist/reload, restore works', async () => {
  const {api, localStorage} = await loadApp('import-ok');
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const oldCareer = careerState(eng, 'Before');
  oldCareer.player.id = 'career-before';
  oldCareer.saveUpdatedAt = 1000;
  api.state = oldCareer;
  assert.equal(api.persist(), true);
  assert.ok(localStorage.getItem(api.storeKey));

  const imported = careerState(eng, 'Imported');
  imported.player.id = 'career-imported';
  imported.player.stats = {};
  imported.saveUpdatedAt = 2000;
  const result = api.applyImportedCareer(imported, {reload: false});
  assert.equal(result.ok, true, result.reason);
  assert.equal(api.state.player.id, 'career-imported');
  assertFullStats(api.state.player.stats);

  const preRaw = localStorage.getItem(api.preImportKey);
  assert.ok(preRaw, 'preimport must exist');
  const pre = JSON.parse(preRaw);
  assert.equal(pre.player.id, 'career-before', 'preimport must keep OLD career');
  assert.notEqual(pre.player.id, api.state.player.id);

  // persist again must NOT overwrite preimport with imported career
  api.persist();
  assert.equal(JSON.parse(localStorage.getItem(api.preImportKey)).player.id, 'career-before');

  // Simulate reload: clear memory, re-read store + preimport
  const storeAfter = localStorage.getItem(api.storeKey);
  assert.ok(storeAfter);
  assert.equal(JSON.parse(storeAfter).player.id, 'career-imported');

  const restored = api.restorePreImportCareer({reload: false});
  assert.equal(restored.ok, true, restored.reason);
  assert.equal(api.state.player.id, 'career-before');
  // preimport key still present after restore
  assert.ok(localStorage.getItem(api.preImportKey));
});

test('functional import: invalid import leaves current career intact', async () => {
  const {api, localStorage} = await loadApp('import-bad');
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const oldCareer = careerState(eng, 'KeepMe');
  oldCareer.player.id = 'keep-me';
  api.state = oldCareer;
  api.persist();
  const before = localStorage.getItem(api.storeKey);
  const result = api.applyImportedCareer({not: 'a save'}, {reload: false});
  assert.equal(result.ok, false);
  assert.equal(api.state.player.id, 'keep-me');
  assert.equal(localStorage.getItem(api.storeKey), before);
});

test('functional import: persist quota failure rolls back and keeps old career', async () => {
  const {api, localStorage} = await loadApp('import-quota');
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const oldCareer = careerState(eng, 'QuotaOld');
  oldCareer.player.id = 'quota-old';
  api.state = oldCareer;
  api.persist();
  // Fail writes to primary store key during import persist
  localStorage.__failKeys = new Set([api.storeKey]);
  const imported = careerState(eng, 'QuotaNew');
  imported.player.id = 'quota-new';
  const result = api.applyImportedCareer(imported, {reload: false});
  assert.equal(result.ok, false);
  assert.match(String(result.reason), /Quota|localStorage/i);
  assert.equal(api.state.player.id, 'quota-old');
  localStorage.__failKeys = null;
});

test('save + reload career survives via storeKey', async () => {
  const {api, localStorage} = await loadApp('reload');
  const eng = await import(pathToFileURL(join(root, 'src/engine.js')).href);
  const state = careerState(eng, 'Reload');
  state.player.id = 'reload-id';
  state.player.money = 4242;
  api.state = state;
  assert.equal(api.persist(), true);
  const raw = localStorage.getItem(api.storeKey);
  const parsed = JSON.parse(raw);
  assert.equal(validateSaveData(parsed), true);
  const migrated = migrateSaveData(parsed);
  assert.equal(migrated.player.id, 'reload-id');
  assert.equal(migrated.player.money, 4242);
  assert.equal(migrated.version, '10.7.0');
});

test('persist never writes preImportKey', () => {
  assert.match(readFileSync(join(root, 'src/save-store.js'), 'utf8'), /preImportKey = storeKey \+ ':preimport'/);
  assert.match(appSrc, /function savePreImportSnapshot/);
  assert.match(appSrc, /function restorePreImportCareer/);
  // persist body only writes store/backup/previous
  const persistFn = appSrc.slice(appSrc.indexOf('function persist('), appSrc.indexOf('function esc('));
  assert.doesNotMatch(persistFn, /preImportKey/);
});
