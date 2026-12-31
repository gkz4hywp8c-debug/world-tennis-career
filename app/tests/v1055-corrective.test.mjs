/**
 * V10.5.7 — no auto next-match, import protect under Safari quota, UI markers.
 */
import {withoutLot1} from './helpers/engine-lock.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, join} from 'node:path';
import {parseHTML} from 'linkedom';
import {decodeSave} from '../src/save-codec.js';
import {
  makePlayer, makeOpponent, migrateSaveData, validateSaveData, TOURNAMENTS,
  createMatch, createTournamentDraw, applyMatchResult, rankPlayers, createSeasonObjectives
} from '../src/engine.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const appSrc = readFileSync(join(root, 'src/app.js'), 'utf8');
const engSrc = readFileSync(join(root, 'src/engine.js'), 'utf8');
const swSrc = readFileSync(join(root, 'sw.js'), 'utf8');
const cssSrc = readFileSync(join(root, 'styles.css'), 'utf8');

test('version markers 10.7.0 / wtc-v1070', () => {
  assert.match(appSrc, /SAVE_VERSION='10\.7\.0'/);
  assert.match(engSrc, /migrated\.version='10\.7\.0'/);
  assert.match(swSrc, /wtc-v1070-career-cache/);
  assert.match(html, /application-version" content="10\.7\.0"/);
});

test('engine game logic untouched aside from version stamp', () => {
  // V10.5.7 : seule différence admise, l'index Map de rankPlayers (équivalence prouvée dans v1057-ranking).
  const strip = (s) => s.replace(/migrated\.version='10\.5\.[0-9]+';/g, "migrated.version='X';")
    .replace("  const byId=new Map();for(const o of opponents) if(!byId.has(o.id)) byId.set(o.id,o);\n", '')
    .replace('const opponent=byId.get(entry.id);', 'const opponent=opponents.find(o=>o.id===entry.id);');
  const fixture = readFileSync(join(root, 'tests/fixtures/engine-logic-v1053.stripped.js'), 'utf8');
  assert.equal(strip(withoutLot1(engSrc)), fixture);
});

function installDomShim({quotaBytes = 5 * 1024 * 1024} = {}) {
  const {window, document} = parseHTML(html);
  const store = new Map();
  const usedBytes = () => {
    let t = 0;
    for (const v of store.values()) t += String(v).length * 2;
    return t;
  };
  const localStorage = {
    getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null),
    setItem: (k, v) => {
      const key = String(k);
      let s = String(v);
      if (localStorage.__failKeys?.has(key)) throw new Error('QuotaExceededError');
      if (localStorage.__unavailable) throw new Error('SecurityError');
      if (localStorage.__truncateKeys?.has(key)) s = s.slice(0, localStorage.__truncateKeys.get(key));
      const next = new Map(store);
      next.set(key, s);
      let t = 0;
      for (const x of next.values()) t += String(x).length * 2;
      if (t > quotaBytes) throw new Error('QuotaExceededError');
      store.set(key, s);
    },
    removeItem: (k) => {
      const key = String(k);
      if (localStorage.__failRemove?.has(key)) throw new Error('remove failed');
      if (localStorage.__noopRemove?.has(key)) return;
      store.delete(key);
    },
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
    __store: store,
    __usedBytes: usedBytes,
    __failKeys: null,
    __truncateKeys: null,
    __failRemove: null,
    __noopRemove: null,
    __unavailable: false,
    __alerts: []
  };
  window.localStorage = localStorage;
  window.matchMedia = () => ({matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}});
  window.alert = (m) => { localStorage.__alerts.push(String(m)); };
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
  Object.assign(globalThis, {
    window, document, localStorage, alert: window.alert, confirm: window.confirm,
    HTMLElement: window.HTMLElement, AudioContext: window.AudioContext, matchMedia: window.matchMedia,
    Node: window.Node, Element: window.Element, DocumentFragment: window.DocumentFragment,
    Event: window.Event, getComputedStyle: () => ({getPropertyValue: () => ''}),
    requestAnimationFrame: (cb) => setTimeout(cb, 0), cancelAnimationFrame: (id) => clearTimeout(id)
  });
  return {window, document, localStorage, getReloadCount: () => reloadCount};
}

async function loadApp(tag, opts = {}) {
  const shim = installDomShim(opts);
  shim.localStorage.clear();
  const mod = await import(pathToFileURL(join(root, 'src/app.js')).href + `?v1057=${tag}-${Date.now()}-${Math.random()}`);
  assert.ok(mod.__testApi);
  return {api: mod.__testApi, ...shim};
}

function fullCareer(name = 'Alex', id = null, {opponents = 500} = {}) {
  const p = makePlayer({firstName: name, lastName: 'Martin', country: 'France', hand: 'Droitier', backhandType: 'A deux mains', style: 'allround'});
  if (id) p.id = id;
  const state = migrateSaveData({
    version: '10.5.4', settings: {sound: true}, season: 1, week: 2, dayIndex: 7, player: p,
    opponents: Array.from({length: opponents}, (_, i) => makeOpponent(i)),
    tournaments: TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0, staff: {}, sponsors: [], records: {}, rivalries: {},
    financeLedger: [{type: 'Prime de match', amount: 112, reason: 'WTT Futures 25 Indian Wells'}],
    seasonObjectives: createSeasonObjectives(1),
    travel: {lastCountry: 'France', consecutiveWeeksAway: 0}
  });
  // Mark matchmaking filled so refresh() does not expand to 500 mid-test.
  state.matchmakingVersion = 4;
  rankPlayers(state.player, state.opponents, state.dayIndex);
  return state;
}

function clickContinuer(document) {
  const btn = document.querySelector('.notice[data-pending-continue] button, .notice .result-continue, .notice button.primary');
  assert.ok(btn, 'result Continuer button present');
  btn.click();
}

test('CRITICAL: Continuer after win does not auto-start next match; Match suivant is voluntary', async () => {
  const {api, document} = await loadApp('autonext', {quotaBytes: 50 * 1024 * 1024});
  const state = fullCareer('Alex', null, {opponents: 64});
  api.state = state;
  const t = state.tournaments.find(x => /Futures/.test(x.level || '') && x.week === state.week) || state.tournaments[0];
  const draw = createTournamentDraw(t, state.player, state.opponents, state.player.ranking || 501, {});
  state.activeTournament = {
    id: t.id, entry: draw.entry, drawSize: Math.min(draw.size, 32), round: 32,
    qualMatchesLeft: 0, roundsWon: 0, roundReached: 32, draw
  };
  api.currentTournament = t;
  api.currentOpponent = state.opponents[20];
  const match = createMatch(state.player, api.currentOpponent, t.surface, t.bestOf || 3);
  match.finished = true;
  match.winner = 0;
  match.sets = [{games: [6, 3], points: [0, 0], tie: false, tiePoints: [0, 0]}];
  match.resultSettled = false;
  api.match = match;
  const historyBefore = (state.player.history || []).length;
  api.completeMatch();
  assert.equal((api.state.player.history || []).length, historyBefore + 1, 'result recorded once');
  assert.ok(api.state.pendingMatchContinue, 'result modal pending');
  clickContinuer(document);
  assert.equal(api.state.pendingMatchContinue, null);
  assert.equal(api.match, null, 'no match auto-started');
  assert.ok(api.state.activeTournament, 'tournament still open for manual resume');
  assert.equal(api.tournamentAwaitingNextMatch(), true);
  const started = api.startNextTournamentMatch();
  assert.equal(started.ok, true, started.reason);
  assert.ok(api.match && !api.match.finished);
  const hist = (api.state.player.history || []).length;
  api.match.resultSettled = true;
  api.completeMatch();
  assert.equal((api.state.player.history || []).length, hist, 'no double record');
  // Stop live match timers so the suite file does not hang after assertions.
  api.stopPointAnimation();
  api.clearAutoPoint();
  api.match = null;
});

test('CRITICAL: fresh full career import under Safari 5MB quota succeeds with verified :preimport', async () => {
  const {api, localStorage} = await loadApp('import-quota', {quotaBytes: 5 * 1024 * 1024});
  const current = fullCareer('Alex');
  api.state = current;
  assert.equal(api.persist(), true);
  api.persist(); // create :previous
  // V10.5.7 : trois copies complètes tiennent désormais dans ~2 Mio (V10.5.6 : > 3 Mio).
  for (const key of [api.storeKey, api.backupKey, api.previousKey]) assert.ok(localStorage.getItem(key), key);
  assert.ok(localStorage.__usedBytes() < 3 * 1024 * 1024);
  const imported = fullCareer('Bob', 'career-imported');
  const result = api.applyImportedCareer(imported, {reload: false});
  assert.equal(result.ok, true, result.reason);
  assert.equal(api.state.player.id, 'career-imported');
  const pre = decodeSave(localStorage.getItem(api.preImportKey));
  assert.equal(pre.player.firstName, 'Alex');
  assert.ok(validateSaveData(pre));
});

test('import cancelled with precise message when staging write is refused; career intact', async () => {
  const {api, localStorage} = await loadApp('import-fail');
  const current = fullCareer('Keep', 'keep-me');
  api.state = current;
  api.persist();
  const before = api.snapshotCareerKeys();
  localStorage.__failKeys = new Set([api.preImportStagingKey, api.preImportKey]);
  const imported = fullCareer('No', 'no-import');
  const result = api.applyImportedCareer(imported, {reload: false});
  assert.equal(result.ok, false);
  assert.match(String(result.reason), /Import annulé/);
  assert.match(String(result.reason), /copie|restauration|écriture|quota|staging|temporaire/i);
  assert.equal(api.state.player.id, 'keep-me');
  for (const k of Object.keys(before)) {
    if (k.includes('staging') || k.includes('legacy')) continue;
    assert.equal(localStorage.getItem(k), before[k], k);
  }
});

test('partial :preimport truncate cannot destroy prior restore; import cancelled', async () => {
  const {api, localStorage} = await loadApp('truncate');
  const current = fullCareer('Now', 'now-id');
  api.state = current;
  api.persist();
  const prior = fullCareer('Prior', 'prior-id');
  localStorage.setItem(api.preImportKey, JSON.stringify(prior));
  localStorage.__truncateKeys = new Map([[api.preImportKey, 40]]);
  // Force promote path to hit truncated key; staging uses different key.
  const imported = fullCareer('Imp', 'imp-id');
  const result = api.applyImportedCareer(imported, {reload: false});
  assert.equal(result.ok, false);
  assert.equal(api.state.player.id, 'now-id');
  // Prior restore still readable via preimport or legacy/memory restore path
  const found = api.readPreImportRaw();
  assert.ok(found, 'prior restore survives');
  assert.equal(found.parsed.player.id, 'prior-id');
});

test('CRITICAL: persist conserves toutes les copies existantes si les écritures échouent', async () => {
  const {api, localStorage} = await loadApp('persist-safeguard', {quotaBytes: 20 * 1024 * 1024});
  api.state = fullCareer('Conservée', 'persist-old', {opponents: 12});
  assert.equal(api.persist(), true);
  assert.equal(api.persist(), true);
  const keys = [api.storeKey, api.backupKey, api.previousKey];
  const before = Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)]));
  for (const key of keys) assert.ok(before[key], 'expected existing recovery value for ' + key);

  const removed = [];
  const originalRemove = localStorage.removeItem;
  localStorage.removeItem = key => { removed.push(String(key)); return originalRemove.call(localStorage, key); };
  api.state = fullCareer('Nouvelle', 'persist-new', {opponents: 12});
  localStorage.__failKeys = new Set(keys);
  assert.equal(api.persist(), false);
  localStorage.__failKeys = null;

  assert.deepEqual(removed, [], 'persist must not delete recovery keys during a failed write');
  for (const key of keys) assert.equal(localStorage.getItem(key), before[key], key + ' must remain byte-identical');
  for (const key of keys) assert.equal(validateSaveData(JSON.parse(localStorage.getItem(key))), true, key + ' must remain valid');
});

test('UI: Match disc label gap, status-trio spacing, no home-logo-bg behind name, reduced double padding', () => {
  assert.match(cssSrc, /\.travel-compact \+ \.status-trio/);
  assert.match(cssSrc, /margin-top:\s*28px/);
  assert.match(cssSrc, /\.mobile-nav \.tab-match small/);
  assert.match(cssSrc, /margin-top:\s*16px/);
  assert.match(cssSrc, /Padding both main and \.content stacked/);
  assert.match(cssSrc, /#app main\{padding-bottom:calc\(92px/);
  assert.match(cssSrc, /\.content\{padding-bottom:8px\}/);
  assert.match(cssSrc, /sb-tools-row/);
  assert.match(cssSrc, /padding-bottom:14px/);
  // Home hero must not inject logo watermark behind the player name
  assert.doesNotMatch(appSrc, /home-logo-bg/);
  assert.match(cssSrc, /\.home-logo-bg\{display:none/);
  // Setup logo elsewhere remains
  assert.match(html, /logo-home/);
  assert.match(html, /tab-match-disc/);
});

test('loss Continuer clears match and does not auto-start', async () => {
  const {api, document} = await loadApp('loss', {quotaBytes: 50 * 1024 * 1024});
  const state = fullCareer('Alex', null, {opponents: 64});
  api.state = state;
  const t = state.tournaments.find(x => x.week === state.week) || state.tournaments[0];
  const draw = createTournamentDraw(t, state.player, state.opponents, 1, {});
  state.activeTournament = {
    id: t.id, entry: 'Tableau principal', drawSize: 32, round: 32,
    qualMatchesLeft: 0, roundsWon: 0, roundReached: 32, draw
  };
  api.currentTournament = t;
  api.currentOpponent = state.opponents[10];
  const match = createMatch(state.player, api.currentOpponent, t.surface, 3);
  match.finished = true;
  match.winner = 1;
  match.sets = [{games: [3, 6], points: [0, 0], tie: false, tiePoints: [0, 0]}];
  match.resultSettled = false;
  api.match = match;
  api.completeMatch();
  clickContinuer(document);
  assert.equal(api.match, null);
});
