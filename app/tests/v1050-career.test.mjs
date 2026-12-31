import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {
  migrateSaveData, makePlayer, makeOpponent, TOURNAMENTS,
  createTournamentDraw, tournamentPoints, racePointsForFinish, displayEventPoints
} from '../src/engine.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = name => readFileSync(join(root, name), 'utf8');
const app = read('src/app.js');
const eng = read('src/engine.js');
const html = read('index.html');
const css = read('styles.css');
const sw = read('sw.js');
const manifest = read('manifest.webmanifest');

test('V10.8.0 version, cache wtc-v1080, save key wtc-v60', () => {
  assert.match(app, /SAVE_VERSION='10\.8\.0'/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  assert.match(html, /V10\.8\.0/);
  assert.match(html, /application-version" content="10\.8\.0"/);
  assert.match(sw, /wtc-v1080-career-cache/);
  assert.match(manifest, /"version"\s*:\s*"10\.8\.0"/);
  assert.match(eng, /migrated\.version='10\.8\.0'/);
});

test('V10.5 Moments forts forced once on migration from older saves', () => {
  const migrated = migrateSaveData({
    version: '10.3.3', season: 1, week: 1, dayIndex: 0,
    player: makePlayer(), opponents: [makeOpponent(0)],
    tournaments: [{id: 't', name: 'T'}], events: [],
    settings: {highlightsOnly: false, coachTalk: true}
  });
  assert.equal(migrated.version, '10.8.0');
  assert.equal(migrated.settings.highlightsOnly, true);
  assert.equal(migrated.settings.highlightsMigratedV105, true);
  // Second migrate keeps true without re-toggling user preference later
  migrated.settings.highlightsOnly = false;
  const again = migrateSaveData(migrated);
  assert.equal(again.settings.highlightsOnly, false);
  assert.equal(again.settings.highlightsMigratedV105, true);
});

test('V10.5 Major direct ~top 104 + qualifying band; qual loss 0 pts', () => {
  const major = TOURNAMENTS.find(t => /Majeur/.test(t.level));
  assert.ok(major);
  assert.equal(major.maxRank, 200);
  const p = makePlayer();
  const opps = Array.from({length: 500}, (_, i) => makeOpponent(i));
  assert.equal(createTournamentDraw(major, p, opps, 100).entry, 'Entrée directe');
  assert.equal(createTournamentDraw(major, p, opps, 104).entry, 'Entrée directe');
  assert.ok(['Wild card', 'Qualifications'].includes(createTournamentDraw(major, p, opps, 130).entry));
  assert.equal(createTournamentDraw(major, p, opps, 190).entry, 'Qualifications');
  assert.equal(tournamentPoints(major, 0), 0);
  assert.equal(racePointsForFinish(major, {won: false, roundReached: 0}), 0);
});

test('V10.5 Contender finishes pay more than Futures titles', () => {
  const f25 = displayEventPoints({level: 'WTT Futures 25', points: 25});
  const c50 = displayEventPoints({level: 'WTT Contender 50', points: 50});
  const c50r24 = tournamentPoints({level: 'WTT Contender 50', points: 50}, 24);
  assert.ok(c50 > f25 * 2, `C50 title ${c50} vs F25 ${f25}`);
  assert.ok(c50r24 >= 20, `Contender R24 should be meaningful (${c50r24})`);
});

test('V10.5 Plus Options + Causerie not under Mentions légales', () => {
  assert.match(html, /data-view="settings"/);
  assert.match(html, /<small>Options<\/small>/);
  assert.match(app, /view==='settings'/);
  assert.match(app, /data-feedback-setting="coachTalk"/);
  assert.match(app, /else if\(view==='legal'\) \{ html=shell\('Mentions légales'/);
  assert.doesNotMatch(app, /view==='legal'[\s\S]{0,400}coachTalk/);
});

test('V10.5 history records real roundLabel; journal uses S·S dates', () => {
  assert.match(app, /history\[0\]\.roundLabel/);
  assert.match(app, /isQualMatch\?'Qualifications':roundLabel\(playedRound/);
  assert.match(app, /function todayLabel\(\)\{return `S\$\{state\.season\} · S\$\{state\.week\}`;\}/);
  assert.match(eng, /const dateText = `S\$\{state\.season\} · S\$\{state\.week\}`;/);
  assert.doesNotMatch(app, /toLocaleDateString\('fr-FR'/);
});

test('V10.5 result mood card + rank/money + cyan Continuer', () => {
  assert.match(app, /mood:r\.win\?'win':'loss'/);
  assert.match(app, /Classement : #\$\{previousRank\} → #\$\{nextRank\}/);
  assert.match(app, /Gains : \$\{money\(r\.prize\)\}/);
  assert.match(app, /result-continue/);
  assert.match(css, /result-badge/);
  assert.match(css, /result-win/);
  assert.match(css, /result-continue\{/);
});

test('V10.5 tournament names wrap; bracket path; Adapter → plan; training locks', () => {
  assert.match(css, /\.tournament \.t-main b,\.tournament \.t-main small\{[^}]*white-space:normal/);
  assert.match(css, /home-secondary \.panel\.compact b/);
  assert.match(app, /bracket-path/);
  assert.match(app, /Adapter →/);
  assert.match(app, /train-lock/);
  assert.match(app, /Déjà entraîné cette semaine|Pas assez d’argent|Trop fatigué|Blessé/);
  assert.match(css, /\.train-lock/);
  assert.match(css, /\.prep-card\{/);
});
