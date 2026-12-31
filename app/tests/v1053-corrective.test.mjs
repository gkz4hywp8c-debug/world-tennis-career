/**
 * V10.5.7 corrective — functional import protection + new-career key wipe.
 */
import {withoutLot1} from './helpers/engine-lock.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, join} from 'node:path';
import {parseHTML} from 'linkedom';
import {
  makePlayer, makeOpponent, migrateSaveData, validateSaveData, TOURNAMENTS,
  racePointsForFinish, rankPlayers
} from '../src/engine.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const appSrc = readFileSync(join(root, 'src/app.js'), 'utf8');
const engSrc = readFileSync(join(root, 'src/engine.js'), 'utf8');
const swSrc = readFileSync(join(root, 'sw.js'), 'utf8');

test('version markers 10.7.0 / wtc-v1070', () => {
  assert.match(appSrc, /SAVE_VERSION='10\.7\.0'/);
  assert.match(engSrc, /migrated\.version='10\.7\.0'/);
  assert.match(swSrc, /wtc-v1070-career-cache/);
  assert.match(html, /application-version" content="10\.7\.0"/);
});

function installDomShim() {
  const {window, document} = parseHTML(html);
  const store = new Map();
  const localStorage = {
    getItem: (k) => {
      const key = String(k);
      if (localStorage.__corruptGet?.has(key)) return localStorage.__corruptGet.get(key);
      return store.has(key) ? store.get(key) : null;
    },
    setItem: (k, v) => {
      const key = String(k);
      const s = String(v);
      if (localStorage.__failKeys?.has(key)) throw new Error('QuotaExceededError');
      store.set(key, s);
      if (localStorage.__corruptAfterSet?.has(key)) {
        // Corrupt only the first write so restorePrevious can rewrite a valid copy.
        store.set(key, localStorage.__corruptAfterSet.get(key));
        localStorage.__corruptAfterSet.delete(key);
      }
    },
    removeItem: (k) => { store.delete(String(k)); },
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
    __store: store,
    __failKeys: null,
    __corruptGet: null,
    __corruptAfterSet: null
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
  const mod = await import(pathToFileURL(join(root, 'src/app.js')).href + `?v1053=${tag}-${Date.now()}`);
  assert.ok(mod.__testApi);
  return {api: mod.__testApi, ...shim};
}

function careerState(name, id) {
  const p = makePlayer({firstName: name, lastName: 'Test'});
  p.id = id;
  const opponents = Array.from({length: 80}, (_, i) => makeOpponent(i));
  const state = migrateSaveData({
    version: '10.5.2', season: 1, week: 2, dayIndex: 7,
    player: p, opponents,
    tournaments: TOURNAMENTS.slice(0, 12).map(t => ({...t, status: 'À venir', worldMatches: 0, statusSeason: 1})),
    events: [], racePoints: 0, saveUpdatedAt: 1000 + id.length
  });
  rankPlayers(state.player, state.opponents, state.dayIndex);
  state.saveUpdatedAt = 5000 + Math.abs(id.charCodeAt(0));
  return state;
}

function keysEqual(a, b) {
  const keys = Object.keys(a);
  assert.deepEqual(keys.sort(), Object.keys(b).sort());
  for (const k of keys) assert.equal(a[k], b[k], `key ${k}`);
}

test('valid import writes verified :preimport and keeps old career restorable after reload', async () => {
  const {api, localStorage} = await loadApp('import-ok');
  const oldCareer = careerState('Before', 'career-before');
  api.state = oldCareer;
  assert.equal(api.persist(), true);
  const beforeKeys = api.snapshotCareerKeys();

  const imported = careerState('Imported', 'career-imported');
  const result = api.applyImportedCareer(imported, {reload: false});
  assert.equal(result.ok, true, result.reason);
  assert.equal(api.state.player.id, 'career-imported');

  const pre = JSON.parse(localStorage.getItem(api.preImportKey));
  assert.equal(pre.player.id, 'career-before');
  assert.ok(validateSaveData(pre));

  // Simulate app reload: restore from :preimport still works
  const restored = api.restorePreImportCareer({reload: false});
  assert.equal(restored.ok, true, restored.reason);
  assert.equal(api.state.player.id, 'career-before');
  assert.ok(localStorage.getItem(api.preImportKey), 'preimport survives restore');
  // Original store before import had before career — after restore current is before again
  assert.notEqual(beforeKeys[api.storeKey], null);
});

test('import cancelled when :preimport write is refused — all 4 keys unchanged, no import applied', async () => {
  const {api, localStorage} = await loadApp('import-write-fail');
  const oldCareer = careerState('Keep', 'keep-write');
  api.state = oldCareer;
  api.persist();
  localStorage.setItem(api.backupKey, JSON.stringify({...oldCareer, player: {...oldCareer.player, id: 'backup-marker'}}));
  localStorage.setItem(api.previousKey, JSON.stringify({...oldCareer, player: {...oldCareer.player, id: 'previous-marker'}}));
  localStorage.setItem(api.preImportKey, JSON.stringify({...oldCareer, player: {...oldCareer.player, id: 'pre-existing-restore'}}));
  const before = api.snapshotCareerKeys();

  // Fail staging so import aborts before touching :preimport
  localStorage.__failKeys = new Set([api.preImportStagingKey, api.preImportKey]);
  const imported = careerState('New', 'should-not-apply');
  const result = api.applyImportedCareer(imported, {reload: false});
  localStorage.__failKeys = null;

  assert.equal(result.ok, false);
  assert.match(String(result.reason), /Import annulé|staging|write|verify|restauration/i);
  assert.equal(api.state.player.id, 'keep-write');
  for (const k of [api.storeKey, api.backupKey, api.previousKey, api.preImportKey]) {
    assert.equal(api.snapshotCareerKeys()[k], before[k], k);
  }
});

test('import cancelled when :preimport verification fails — restores prior :preimport, keys otherwise intact', async () => {
  const {api, localStorage} = await loadApp('import-verify-fail');
  const oldCareer = careerState('Keep', 'keep-verify');
  api.state = oldCareer;
  api.persist();
  const priorPre = JSON.stringify({...oldCareer, player: {...oldCareer.player, id: 'prior-preimport'}, saveUpdatedAt: 42});
  localStorage.setItem(api.preImportKey, priorPre);
  localStorage.setItem(api.backupKey, 'backup-bytes');
  localStorage.setItem(api.previousKey, 'previous-bytes');
  const before = api.snapshotCareerKeys();

  // Corrupt only the :preimport promote write (staging/legacy stay intact)
  localStorage.__corruptAfterSet = new Map([[api.preImportKey, '{not-json']]);
  const imported = careerState('Bad', 'nope');
  const result = api.applyImportedCareer(imported, {reload: false});
  localStorage.__corruptAfterSet = null;

  assert.equal(result.ok, false);
  assert.match(String(result.reason), /Import annulé|restauration|verify|promote|mismatch/i);
  assert.equal(api.state.player.id, 'keep-verify');
  // Prior restore must remain recoverable (preimport restored or legacy parked)
  const found = api.readPreImportRaw();
  assert.ok(found);
  assert.equal(found.parsed.player.id, 'prior-preimport');
  assert.equal(localStorage.getItem(api.storeKey), before[api.storeKey]);
  assert.equal(localStorage.getItem(api.backupKey), before[api.backupKey]);
  assert.equal(localStorage.getItem(api.previousKey), before[api.previousKey]);
});

test('Nouvelle carrière confirmed deletes all 4 keys; cancel deletes nothing', async () => {
  const {api, localStorage} = await loadApp('new-career');
  const oldCareer = careerState('Wipe', 'wipe-me');
  api.state = oldCareer;
  api.persist();
  localStorage.setItem(api.backupKey, 'b');
  localStorage.setItem(api.previousKey, 'p');
  localStorage.setItem(api.preImportKey, JSON.stringify(oldCareer));
  const before = api.snapshotCareerKeys();
  assert.ok(before[api.storeKey] && before[api.preImportKey]);

  const cancelled = await api.requestNewCareer({reload: false, confirmed: false});
  assert.equal(cancelled.cancelled, true);
  keysEqual(api.snapshotCareerKeys(), before);

  const done = await api.requestNewCareer({reload: false, confirmed: true});
  assert.equal(done.ok, true);
  const after = api.snapshotCareerKeys();
  assert.equal(after[api.storeKey], null);
  assert.equal(after[api.backupKey], null);
  assert.equal(after[api.previousKey], null);
  assert.equal(after[api.preImportKey], null);

  // After wipe, restore must fail (nothing old to bring back)
  const restored = api.restorePreImportCareer({reload: false});
  assert.equal(restored.ok, false);
});

test('after new career wipe, reload cannot resurrect old :preimport', async () => {
  const {api, localStorage} = await loadApp('new-career-reload');
  const oldCareer = careerState('Ghost', 'ghost');
  api.state = oldCareer;
  api.persist();
  localStorage.setItem(api.preImportKey, JSON.stringify(oldCareer));
  await api.requestNewCareer({reload: false, confirmed: true});
  assert.equal(localStorage.getItem(api.preImportKey), null);
  // Simulate reload of empty storage
  assert.equal(localStorage.getItem(api.storeKey), null);
  assert.equal(localStorage.getItem(api.backupKey), null);
  assert.equal(localStorage.getItem(api.previousKey), null);
  const again = api.restorePreImportCareer({reload: false});
  assert.equal(again.ok, false);
});

/** Frozen V10.5.2 progression snapshot (seed 15) — engine logic unchanged aside from version stamp. */
test('non-regression: fixed-seed Futures climb matches V10.5.2 snapshot', async () => {
  const {simulateCareer, V1052_PROGRESSION_SNAPSHOT} = await import('./helpers/progression-snapshot.mjs');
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

test('engine game logic untouched vs V10.5.3 fixture (no git required)', () => {
  // V10.5.7 : seule différence admise, l'index Map de rankPlayers (équivalence prouvée dans v1057-ranking).
  const strip = (s) => s.replace(/migrated\.version='10\.5\.[0-9]+';/g, "migrated.version='X';")
    .replace("  const byId=new Map();for(const o of opponents) if(!byId.has(o.id)) byId.set(o.id,o);\n", '')
    .replace('const opponent=byId.get(entry.id);', 'const opponent=opponents.find(o=>o.id===entry.id);');
  const fixture = readFileSync(join(root, 'tests/fixtures/engine-logic-v1053.stripped.js'), 'utf8');
  assert.equal(strip(withoutLot1(engSrc)), fixture, 'engine.js must match committed V10.5.3 logic fixture');
});
