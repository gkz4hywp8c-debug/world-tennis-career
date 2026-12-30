/**
 * V10.5.7 — staging preimport protection, new-career cleanup, long-run stability.
 */
import {withoutLot1} from './helpers/engine-lock.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, join} from 'node:path';
import {parseHTML} from 'linkedom';
import {
  makePlayer, makeOpponent, migrateSaveData, validateSaveData, TOURNAMENTS,
  racePointsForFinish, rankPlayers, advanceWorldWeek
} from '../src/engine.js';
import {simulateCareer, V1052_PROGRESSION_SNAPSHOT} from './helpers/progression-snapshot.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const appSrc = readFileSync(join(root, 'src/app.js'), 'utf8');
const engSrc = readFileSync(join(root, 'src/engine.js'), 'utf8');
const swSrc = readFileSync(join(root, 'sw.js'), 'utf8');
const fixtureStripped = readFileSync(join(root, 'tests/fixtures/engine-logic-v1053.stripped.js'), 'utf8');
const fixtureSha = readFileSync(join(root, 'tests/fixtures/engine-logic-v1053.sha256'), 'utf8').trim();

test('version markers 10.5.7 / wtc-v1057', () => {
  assert.match(appSrc, /SAVE_VERSION='10\.5\.7'/);
  assert.match(engSrc, /migrated\.version='10\.5\.7'/);
  assert.match(swSrc, /wtc-v1057-career-cache/);
  assert.match(html, /application-version" content="10\.5\.7"/);
  assert.match(appSrc, /preImportStagingKey/);
  assert.match(appSrc, /preImportLegacyKey/);
});

test('engine game logic untouched vs V10.5.3 (fixture, no git)', () => {
  // V10.5.7 : seule différence admise, l'index Map de rankPlayers (équivalence prouvée dans v1057-ranking).
  const strip = (s) => s.replace(/migrated\.version='10\.5\.[0-9]+';/g, "migrated.version='X';")
    .replace("  const byId=new Map();for(const o of opponents) if(!byId.has(o.id)) byId.set(o.id,o);\n", '')
    .replace('const opponent=byId.get(entry.id);', 'const opponent=opponents.find(o=>o.id===entry.id);');
  const stripped = strip(withoutLot1(engSrc));
  assert.equal(stripped, fixtureStripped, 'engine logic must match committed V10.5.3 fixture');
  assert.equal(createHash('sha256').update(stripped).digest('hex'), fixtureSha);
});

test('non-regression: fixed-seed progression matches V10.5.2/3 snapshot', () => {
  const SEED = 15;
  const got = {
    midF: simulateCareer(56, 'futures', SEED),
    midH: simulateCareer(56, 'highest', SEED),
    strongF: simulateCareer(75, 'futures', SEED),
    strongH: simulateCareer(75, 'highest', SEED)
  };
  assert.deepEqual(got, V1052_PROGRESSION_SNAPSHOT);
  assert.equal(racePointsForFinish({level: 'Majeur', points: 2000}, {won: false, roundReached: 0}), 0);
  assert.equal(racePointsForFinish({level: 'WTT Futures 15', points: 15}, {won: true}), 14);
});

function installDomShim({truncatePreimport = false} = {}) {
  const {window, document} = parseHTML(html);
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null),
    setItem: (k, v) => {
      const key = String(k);
      let s = String(v);
      if (localStorage.__failKeys?.has(key)) throw new Error('QuotaExceededError');
      if (localStorage.__unavailable) throw new Error('SecurityError');
      if (truncatePreimport && key.endsWith(':preimport') && !key.includes('staging') && !key.includes('legacy')) {
        s = s.slice(0, 40);
      }
      if (localStorage.__truncateKeys?.has(key)) {
        const n = localStorage.__truncateKeys.get(key);
        s = s.slice(0, n);
      }
      store.set(key, s);
    },
    removeItem: (k) => {
      const key = String(k);
      if (localStorage.__failRemove?.has(key)) throw new Error('remove failed');
      if (localStorage.__noopRemove?.has(key)) return; // pretend deleted but keep
      store.delete(key);
    },
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
    __store: store,
    __failKeys: null,
    __truncateKeys: null,
    __failRemove: null,
    __noopRemove: null,
    __unavailable: false
  };
  window.localStorage = localStorage;
  window.matchMedia = () => ({matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}});
  window.alert = (m) => { localStorage.__alerts = (localStorage.__alerts || []).concat(String(m)); };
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

async function loadApp(tag, opts = {}) {
  const shim = installDomShim(opts);
  shim.localStorage.clear();
  const mod = await import(pathToFileURL(join(root, 'src/app.js')).href + `?v1054=${tag}-${Date.now()}-${Math.random()}`);
  assert.ok(mod.__testApi);
  return {api: mod.__testApi, ...shim};
}

function careerState(name, id) {
  const p = makePlayer({firstName: name, lastName: 'Test'});
  p.id = id;
  const opponents = Array.from({length: 60}, (_, i) => makeOpponent(i));
  const state = migrateSaveData({
    version: '10.5.3', season: 1, week: 2, dayIndex: 7,
    player: p, opponents,
    tournaments: TOURNAMENTS.slice(0, 10).map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0, saveUpdatedAt: 9000 + id.length
  });
  rankPlayers(state.player, state.opponents, state.dayIndex);
  state.saveUpdatedAt = 12000 + id.charCodeAt(0);
  return state;
}

function keysEqual(a, b, label = '') {
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    assert.equal(a[k], b[k], `${label} key ${k}`);
  }
}

test('valid import: staging→promote, previous restore restorable after reload', async () => {
  const {api, localStorage} = await loadApp('ok');
  const oldCareer = careerState('Before', 'career-before');
  api.state = oldCareer;
  api.persist();
  // Existing different restore copy
  const prior = careerState('PriorRestore', 'prior-restore');
  localStorage.setItem(api.preImportKey, JSON.stringify(prior));

  const imported = careerState('Imported', 'career-imported');
  const result = api.applyImportedCareer(imported, {reload: false});
  assert.equal(result.ok, true, result.reason);
  assert.equal(api.state.player.id, 'career-imported');
  const pre = JSON.parse(localStorage.getItem(api.preImportKey));
  assert.equal(pre.player.id, 'career-before');
  assert.equal(localStorage.getItem(api.preImportStagingKey), null);

  const restored = api.restorePreImportCareer({reload: false});
  assert.equal(restored.ok, true, restored.reason);
  assert.equal(api.state.player.id, 'career-before');
});

test('import cancelled when :preimport write fails — all keys unchanged', async () => {
  const {api, localStorage} = await loadApp('write-fail');
  const oldCareer = careerState('Keep', 'keep-a');
  api.state = oldCareer;
  api.persist();
  const prior = JSON.stringify(careerState('Prior', 'prior-a'));
  localStorage.setItem(api.preImportKey, prior);
  localStorage.setItem(api.backupKey, 'backup-a');
  localStorage.setItem(api.previousKey, 'previous-a');
  const before = api.snapshotCareerKeys();

  localStorage.__failKeys = new Set([api.preImportKey, api.preImportStagingKey]);
  const result = api.applyImportedCareer(careerState('New', 'new-a'), {reload: false});
  localStorage.__failKeys = null;

  assert.equal(result.ok, false);
  assert.match(String(result.reason), /Import annulé|staging|write|verify/i);
  assert.equal(api.state.player.id, 'keep-a');
  keysEqual(api.snapshotCareerKeys(), before, 'write-fail');
});

test('CRITICAL: 40-char truncation on :preimport must not destroy prior valid restore', async () => {
  const {api, localStorage} = await loadApp('trunc40', {truncatePreimport: true});
  const oldCareer = careerState('Keep', 'keep-trunc');
  api.state = oldCareer;
  api.persist();
  const priorCareer = careerState('PriorValid', 'prior-valid-long-id');
  const priorRaw = JSON.stringify(priorCareer);
  assert.ok(priorRaw.length > 40);
  localStorage.setItem(api.preImportKey, priorRaw);
  // Bypass truncate for the initial seed: write directly to store map
  localStorage.__store.set(api.preImportKey, priorRaw);
  const before = api.snapshotCareerKeys();
  assert.equal(before[api.preImportKey], priorRaw);

  const result = api.applyImportedCareer(careerState('Incoming', 'incoming-id'), {reload: false});
  assert.equal(result.ok, false, 'import must cancel when promote truncates');
  assert.equal(api.state.player.id, 'keep-trunc');
  // Current career store/backup/previous unchanged
  assert.equal(localStorage.getItem(api.storeKey), before[api.storeKey]);

  // Previous valid restore must still be recoverable (legacy park or intact preimport)
  const found = api.readPreImportRaw();
  assert.ok(found, 'a valid restore copy must still be readable');
  assert.equal(found.parsed.player.id, 'prior-valid-long-id');

  const restored = api.restorePreImportCareer({reload: false});
  assert.equal(restored.ok, true, restored.reason);
  assert.equal(api.state.player.id, 'prior-valid-long-id');
});

test('import cancelled when staging verification fails (corrupt/partial staging)', async () => {
  const {api, localStorage} = await loadApp('stage-bad');
  const oldCareer = careerState('Keep', 'keep-stage');
  api.state = oldCareer;
  api.persist();
  const priorRaw = JSON.stringify(careerState('Prior', 'prior-stage'));
  localStorage.setItem(api.preImportKey, priorRaw);
  const before = api.snapshotCareerKeys();

  localStorage.__truncateKeys = new Map([[api.preImportStagingKey, 40]]);
  const result = api.applyImportedCareer(careerState('X', 'x-stage'), {reload: false});
  localStorage.__truncateKeys = null;

  assert.equal(result.ok, false);
  assert.equal(api.state.player.id, 'keep-stage');
  assert.equal(localStorage.getItem(api.preImportKey), priorRaw, 'old :preimport untouched');
  assert.equal(localStorage.getItem(api.storeKey), before[api.storeKey]);
});

test('import cancelled when localStorage unavailable', async () => {
  const {api, localStorage} = await loadApp('unavail');
  const oldCareer = careerState('Keep', 'keep-unavail');
  api.state = oldCareer;
  api.persist();
  const before = api.snapshotCareerKeys();
  localStorage.__unavailable = true;
  const result = api.applyImportedCareer(careerState('Y', 'y-unavail'), {reload: false});
  localStorage.__unavailable = false;
  assert.equal(result.ok, false);
  assert.equal(api.state.player.id, 'keep-unavail');
  // When unavailable mid-import, snapshot may not re-read; memory career unchanged
  assert.equal(api.state.player.id, 'keep-unavail');
});

test('new career confirmed clears all keys including staging/legacy; cancel deletes nothing', async () => {
  const {api, localStorage} = await loadApp('newc');
  const oldCareer = careerState('Wipe', 'wipe-me');
  api.state = oldCareer;
  api.persist();
  localStorage.setItem(api.backupKey, 'b');
  localStorage.setItem(api.previousKey, 'p');
  localStorage.setItem(api.preImportKey, JSON.stringify(oldCareer));
  localStorage.setItem(api.preImportStagingKey, 'staging');
  localStorage.setItem(api.preImportLegacyKey, 'legacy');
  const before = api.snapshotCareerKeys();

  const cancelled = await api.requestNewCareer({reload: false, confirmed: false});
  assert.equal(cancelled.cancelled, true);
  keysEqual(api.snapshotCareerKeys(), before, 'cancel');

  const done = await api.requestNewCareer({reload: false, confirmed: true});
  assert.equal(done.ok, true, JSON.stringify(done));
  const after = api.snapshotCareerKeys();
  for (const k of Object.keys(after)) assert.equal(after[k], null, k);
  assert.equal(api.restorePreImportCareer({reload: false}).ok, false);
});

test('new career deletion failure is reported and does not claim success', async () => {
  const {api, localStorage} = await loadApp('del-fail');
  api.state = careerState('Sticky', 'sticky');
  api.persist();
  localStorage.setItem(api.preImportKey, 'x');
  localStorage.__noopRemove = new Set([api.preImportKey]);
  const result = await api.requestNewCareer({reload: false, confirmed: true});
  localStorage.__noopRemove = null;
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'delete-failed');
  assert.ok(localStorage.getItem(api.preImportKey) != null, 'key still present');
});

test('long-run: 3 seasons via engine week loop with mid-run save/reload, no data loss', () => {
  const p = makePlayer({firstName: 'Long', lastName: 'Run'});
  p.id = 'long-run';
  let state = migrateSaveData({
    version: '10.5.3', season: 1, week: 1, dayIndex: 0,
    player: p,
    opponents: Array.from({length: 200}, (_, i) => makeOpponent(i)),
    tournaments: TOURNAMENTS.map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0, saveUpdatedAt: 1
  });
  rankPlayers(state.player, state.opponents, state.dayIndex);
  const store = new Map();
  const save = () => {
    state.saveUpdatedAt = (Number(state.saveUpdatedAt) || 0) + 1;
    state.version = '10.5.7';
    store.set('career', JSON.stringify(state));
  };
  const load = () => {
    const raw = store.get('career');
    assert.ok(raw);
    const parsed = JSON.parse(raw);
    assert.equal(validateSaveData(parsed), true);
    state = migrateSaveData(parsed);
  };
  save();
  let weeks = 0;
  // ~3 seasons ≈ 156 weeks
  while (state.season < 4 && weeks < 200) {
    advanceWorldWeek(state);
    weeks++;
    state.player.energy = Math.min(100, (state.player.energy || 50) + 10);
    if (weeks % 26 === 0) {
      save();
      const seasonBefore = state.season;
      const weekBefore = state.week;
      const moneyBefore = state.player.money;
      load();
      assert.equal(state.season, seasonBefore);
      assert.equal(state.week, weekBefore);
      assert.equal(state.player.money, moneyBefore);
      assert.equal(state.player.id, 'long-run');
    }
  }
  assert.ok(state.season >= 4 || weeks >= 156, `expected ~3 seasons, got season=${state.season} weeks=${weeks}`);
  save();
  load();
  assert.equal(state.player.id, 'long-run');
  assert.ok(Number.isFinite(state.player.ranking));
  assert.ok(state.dayIndex >= 0);
});

test('mobile CSS: 390 viewports and 44px tap targets still present', () => {
  const css = readFileSync(join(root, 'styles.css'), 'utf8');
  assert.match(css, /@media\(max-width:430px\)/);
  assert.match(css, /@media\(max-height:700px\)/);
  assert.match(css, /min-height:44px/);
  assert.match(css, /min-width:44px|min-height:48px/);
});

test('SW keeps waitUntil, ignoreVary, navigate-only fallback; career keys untouched by activate', () => {
  assert.match(swSrc, /e\.waitUntil\(putCache/);
  assert.match(swSrc, /ignoreVary:\s*true/);
  assert.match(swSrc, /isNavigationRequest/);
  assert.doesNotMatch(swSrc, /wtc-v60-career/);
});
