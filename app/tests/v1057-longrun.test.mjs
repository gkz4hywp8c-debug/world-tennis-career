/** V10.5.7 — carrières longues : historiques complets, place occupée, export/import. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {makeStorage, openTab, career, MIB} from './helpers/browser.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';

const K = 'wtc-v60-career', PRE = `${K}:preimport`;
/** 30 saisons, 80 matchs par saison, historiques et face-à-face complets. */
function veteran(seasons = 30) {
  const s = career('Vétéran', 'veteran'), p = s.player;
  p.history = []; s.rivalries = {};
  for (let i = 0; i < seasons * 80; i++) {
    const o = s.opponents[(i * 37) % 500], season = 1 + Math.floor(i / 80), week = 1 + Math.floor(i % 80 * 52 / 80), win = i % 3 > 0;
    const t = s.tournaments[(i * 11) % s.tournaments.length], score = win ? `6-${i % 5} 7-${5 + i % 2}` : `${i % 5}-6 6-${7}`;
    const date = new Date(1.7e12 + i * 86400123).toISOString();
    p.history.unshift({date, opponent: o.name, win, surface: t.surface, tournament: t.name, score, points: i % 40, prize: 100 + i, season, week, opponentRanking: 1 + i % 500, round: 32, roundLabel: '16es', firstSetLost: !win, opponentStyle: 'Polyvalent'});
    (s.rivalries[o.id] ||= {name: o.name, played: 0, wins: 0, losses: 0, meetings: []}).meetings.unshift({date, season, week, tournament: t.name, win, score, surface: t.surface});
  }
  s.season = seasons; s.dayIndex = (seasons - 1) * 364 + 7;
  return s;
}

test('30 saisons (2 400 matchs) : rien n’est retiré, et les trois copies tiennent dans 5 Mio', async () => {
  const s = veteran(), raw = encodeSave(s);
  assert.equal(JSON.stringify(decodeSave(raw)), JSON.stringify(s));
  assert.ok(raw.length * 6 < 4 * MIB, `${(raw.length * 6 / MIB).toFixed(2)} Mio pour trois copies`);
  const storage = makeStorage({seed: {[K]: raw}}), {api} = await openTab(storage);
  for (let i = 0; i < 3; i++) { api.advanceWeek(); assert.equal(api.saveStatus, 'primary'); }
  for (const k of [K, `${K}:backup`, `${K}:previous`]) assert.equal(decodeSave(storage.getItem(k)).player.history.length, 2400, k);
  assert.equal(Object.values(api.state.rivalries).reduce((n, r) => n + r.meetings.length, 0), 2400);
});

test('export JSON → import sur une autre carrière → restauration de l’ancienne, sans perte', async () => {
  const old = veteran(8), storage = makeStorage({seed: {[K]: encodeSave(career('Autre', 'autre'))}}), a = await openTab(storage);
  const file = JSON.stringify(old, null, 2);
  assert.equal(a.api.applyImportedCareer(JSON.parse(file), {reload: false}).ok, true);
  const b = await openTab(storage);
  assert.equal(b.api.state.player.id, 'veteran');
  assert.deepEqual(b.api.state.player.history, old.player.history);
  assert.equal(decodeSave(storage.getItem(PRE)).player.id, 'autre');
  b.api.restorePreImportCareer({reload: false});
  await new Promise(r => setTimeout(r, 0));
  b.document.querySelector('.notice [data-ok], .notice .primary')?.click();
  await new Promise(r => setTimeout(r, 0));
  assert.equal((await openTab(storage)).api.state.player.id, 'autre');
});

test('codec : tables illisibles refusées, valeurs inhabituelles conservées', () => {
  const s = career('Tables', 'tables');
  s.events = [{date: '2026-02-30T00:00:00.000Z', text: '', n: null, x: 1.5, big: 1e15, neg: -3, ok: true, no: false, deep: {a: [1, {b: 2}]}},
    {date: '2026-01-02T03:04:05.678Z', text: 'é\u2028"\\', nan: NaN, z: -0, skip: undefined}];
  s.financeLedger = [1, 'pas une ligne'];
  const raw = encodeSave(s), back = decodeSave(raw);
  assert.equal(JSON.stringify(back), JSON.stringify(s));
  const broken = JSON.parse(raw); broken.wtcPacked.texts = broken.wtcPacked.texts.slice(0, 3);
  assert.throws(() => decodeSave(JSON.stringify(broken)));
  const extra = JSON.parse(raw); extra.wtcPacked.raw.push(1);
  assert.throws(() => decodeSave(JSON.stringify(extra)));
});

test('format compact 1 (premières versions d’essai V10.5.7) : lu sans perte, puis réécrit au format 2', async () => {
  const {plain, raw} = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/save-format1.json.gz', import.meta.url))));
  assert.ok(raw.startsWith('{"wtcPacked":{"v":1'));
  assert.equal(JSON.stringify(decodeSave(raw)), plain);
  const storage = makeStorage({seed: {[K]: raw}}), {api} = await openTab(storage);
  assert.equal(api.state.player.id, 'format1');
  assert.equal(api.state.player.history.length, 1);
  api.advanceWeek();
  assert.ok(storage.getItem(K).startsWith('{"wtcPacked":{"v":2'));
});
