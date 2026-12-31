/**
 * V10.5.7 stability: saves validation/import/persist, SW await/waitUntil, visual separators.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {makePlayer, makeOpponent, validateSaveData, migrateSaveData, TOURNAMENTS} from '../src/engine.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(join(root, 'src/app.js'), 'utf8');
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const css = readFileSync(join(root, 'styles.css'), 'utf8');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const manifest = readFileSync(join(root, 'manifest.webmanifest'), 'utf8');

function baseSave(overrides = {}) {
  const p = makePlayer();
  p.stats = {played: 0, wins: 0, losses: 0, titles: 0, streak: 0, bySurface: {hard: {w: 0, l: 0}, clay: {w: 0, l: 0}, grass: {w: 0, l: 0}, indoor: {w: 0, l: 0}}};
  return {
    version: '10.5.0',
    season: 1,
    week: 1,
    dayIndex: 0,
    player: p,
    opponents: [makeOpponent(0)],
    tournaments: TOURNAMENTS.slice(0, 2).map(t => ({...t, status: 'À venir'})),
    ...overrides
  };
}

test('V10.6.1 version markers in app/html/manifest/sw', () => {
  assert.match(app, /SAVE_VERSION='10\.6\.1'/);
  assert.match(html, /application-version" content="10\.6\.1"/);
  assert.match(manifest, /"version":"10\.6\.1"/);
  assert.match(sw, /wtc-v1061-career-cache/);
});

test('validateSaveData rejects empty/incomplete/corrupt payloads', () => {
  assert.equal(validateSaveData(null), false);
  assert.equal(validateSaveData([]), false);
  assert.equal(validateSaveData({}), false);
  assert.equal(validateSaveData({player: {}, opponents: [], tournaments: []}), false);
  const missingStats = baseSave();
  delete missingStats.player.stats;
  assert.equal(validateSaveData(missingStats), true, 'missing stats is migratable');
  const arrayStats = baseSave();
  arrayStats.player.stats = [];
  assert.equal(validateSaveData(arrayStats), false);
  const emptyStats = baseSave();
  emptyStats.player.stats = {};
  assert.equal(validateSaveData(emptyStats), true, 'empty stats object is migratable');
  const badSeason = baseSave({season: 0});
  assert.equal(validateSaveData(badSeason), false);
  const badDay = baseSave({dayIndex: -5});
  assert.equal(validateSaveData(badDay), false);
  const hugeDay = baseSave({dayIndex: 999999});
  assert.equal(validateSaveData(hugeDay), false);
  const badWeek = baseSave({week: 99});
  assert.equal(validateSaveData(badWeek), false);
  const liveBad = baseSave({liveMatch: {sets: [], finished: false}, liveOpponentId: 'missing'});
  assert.equal(validateSaveData(liveBad), false);
});

test('migrateSaveData fills empty stats and bumps to 10.6.1', () => {
  const raw = baseSave();
  raw.player.stats = {};
  raw.version = '10.5.0';
  const m = migrateSaveData(raw);
  assert.equal(m.version, '10.6.1');
  assert.equal(typeof m.player.stats, 'object');
  assert.equal(Number(m.player.stats.played), 0);
  assert.equal(Number(m.player.stats.bestStreak), 0);
  assert.equal(Number(m.player.stats.prizeMoney), 0);
  assert.equal(Number(m.player.stats.finals), 0);
  assert.equal(m.player.stats.bySurface.hard.w, 0);
  assert.equal(m.player.stats.bySurface.indoor.l, 0);
  assert.ok(Array.isArray(m.player.history));
  assert.equal(validateSaveData(m), true);
});

// V10.5.7 : la logique vit dans save-store.js / replaceCareer(). Le comportement (quota, échec sur
// chaque clé, coupure à chaque étape) est exécuté dans v1057-*.test.mjs ; ici, seul l'ordre est vérifié.
const store = readFileSync(join(root, 'src/save-store.js'), 'utf8');

test('importSave never overwrites before validate + rolls back on persist failure', () => {
  assert.match(app, /if\(f\.size>8_000_000\)/);
  const body = app.slice(app.indexOf('function replaceCareer('), app.indexOf('function applyImportedCareer('));
  const order = ['prepareCareer(', 'hasConflict()', 'snapshotKeys()', 'protectCareer(', 'openJournal()', 'commitSave(', 'closeJournal()', 'rollbackKeys('].map(s => body.indexOf(s));
  assert.ok(order.every(i => i > 0), String(order));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(app, /Quota localStorage — import annulé/);
  assert.match(app, /savePreImportSnapshot/);
});

test('persist reports primary success only and never removes a career copy itself', () => {
  const body = app.slice(app.indexOf('function persist('), app.indexOf('function reportSave('));
  assert.match(body, /function persist\(\)\{\s*if\(!state\)return false/);
  assert.match(body, /return result\.status==='primary'/);
  assert.doesNotMatch(body, /removeItem/);
  assert.match(app, /Échec sauvegarde locale/);
});

test('load prefers newest valid candidate among store/backup/previous', () => {
  assert.match(store, /\[storeKey, backupKey, previousKey\]\.map/);
  assert.match(store, /\.sort\(\(a, b\) => b\.stamp - a\.stamp\)/);
  assert.match(app, /prepareCareer\(openedSave\.candidates\[0\]\.data\)/);
});

test('service worker awaits cache writes and keeps ignoreVary navigate-only fallback', () => {
  assert.match(sw, /e\.waitUntil\(\s*caches\.open\(CACHE\)/);
  assert.match(sw, /e\.waitUntil\(\s*caches\.keys\(\)/);
  assert.match(sw, /e\.waitUntil\(putCache\(/);
  assert.doesNotMatch(sw, /putCache\([^)]+\)\.catch\(\(\)=>undefined\);(?!\s*\})/);
  // No bare fire-and-forget putCache without waitUntil in fetch handler
  const puts = [...sw.matchAll(/putCache\(/g)];
  assert.ok(puts.length >= 2);
  assert.match(sw, /ignoreVary:\s*true/);
  assert.match(sw, /isNavigationRequest/);
  assert.match(sw, /if \(isNavigationRequest\(e\.request\)\) return matchCache\('\.\/index\.html'\)/);
  assert.match(sw, /keys\.filter\(k => k !== CACHE\)\.map\(k => caches\.delete\(k\)\)/);
});

test('visual: train-sep space + cyan prep/rest 3D', () => {
  assert.match(css, /\.train-sep\{white-space:pre\}/);
  assert.match(app, /train-sep/);
  assert.match(css, /prep-card\[data-prep="rest"\]/);
  assert.match(css, /#5ee7ff/);
  assert.match(css, /#2ec4ff/);
  assert.doesNotMatch(css, /prep-card\{[^}]*#1a2f55/);
});

test('completeMatch uses playedRound not activeRound; settles unfinished once', () => {
  assert.doesNotMatch(app, /round:activeRound/);
  assert.match(app, /round:isQualMatch\?0:playedRound/);
  assert.match(app, /if\(match\.resultSettled\)\{ if\(state\.pendingMatchContinue\) resumePendingMatchContinue\(\); return; \}/);
  assert.match(app, /match\.resultSettled=true;/);
  assert.match(app, /settleFinishedMatchIfNeeded/);
  assert.match(app, /match\.resultSettled=false; persist\(\);\s*completeMatch\(\)/);
});

test('mobile emulated: 390 viewports + interrupt/lock handlers still present', () => {
  assert.match(css, /@media\(max-width:430px\)/);
  assert.match(css, /@media\(max-height:700px\)/);
  // Short iPhone with tab bar (390x664 class)
  assert.match(css, /max-height:7[0-9]{2}px|max-height:664px|max-height:700px/);
  assert.match(app, /visibilitychange|document\.hidden|pagehide/);
  assert.match(app, /persist\(\)/);
  assert.match(sw, /skipWaiting/);
  assert.match(sw, /clients\.claim/);
});
