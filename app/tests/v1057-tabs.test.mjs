/** V10.5.7 — deux onglets : une carrière plus récente n'est jamais écrasée. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {decodeSave, encodeSave} from '../src/save-codec.js';
import {advanceWorldWeek} from '../src/engine.js';

const K = 'wtc-v60-career';
const stored = s => decodeSave(s.getItem(K));
async function twoTabs() {
  const seed = career('Onglets', 'onglets', {opponents: 60});
  const storage = makeStorage({seed: {[K]: encodeSave(seed)}});
  const a = await openTab(storage), b = await openTab(storage);
  b.focus(); advanceWorldWeek(b.api.state); advanceWorldWeek(b.api.state);
  assert.equal(b.api.persist(), true);
  return {storage, a, b};
}

test('onglet périmé : sauvegarde refusée, rien écrit, joueur prévenu, export et rechargement proposés', async () => {
  const {storage, a, b} = await twoTabs(), before = storage.dump();
  a.focus(); advanceWorldWeek(a.api.state);
  assert.equal(a.api.persist(), false);
  assert.equal(a.api.saveStatus, 'conflict');
  assert.deepEqual(storage.dump(), before);
  assert.equal(stored(storage).dayIndex, b.api.state.dayIndex);
  const box = a.document.querySelector('#tabConflict');
  assert.match(box.textContent, /autre onglet/);
  assert.ok(box.querySelector('[data-conflict=export]'));
  box.querySelector('[data-conflict=reload]').onclick();
  assert.equal(a.reloads.length, 1);
  assert.equal((await openTab(storage)).api.state.dayIndex, b.api.state.dayIndex);
});

for (const type of ['pagehide', 'freeze']) test(`onglet périmé mis en arrière-plan (${type}) : n’écrase pas`, async () => {
  const {storage, a} = await twoTabs(), before = storage.dump();
  a.focus(); a.listeners[type].forEach(fn => fn({}));
  assert.deepEqual(storage.dump(), before);
});

test('événement storage : l’onglet périmé est prévenu sans attendre une action', async () => {
  const {storage, a} = await twoTabs();
  a.focus();
  a.listeners.storage.forEach(fn => fn({key: 'autre-site', newValue: 'x'}));
  assert.equal(a.document.querySelector('#tabConflict'), null);
  a.listeners.storage.forEach(fn => fn({key: K, newValue: storage.getItem(K)}));
  assert.ok(a.document.querySelector('#tabConflict'));
});

test('sauvegardes alternées : le dernier onglet actif garde la main, l’autre ne régresse jamais le stockage', async () => {
  const {storage, a, b} = await twoTabs();
  let last = stored(storage).saveUpdatedAt;
  for (let i = 0; i < 6; i++) {
    const t = i % 2 ? b : a;
    t.focus(); advanceWorldWeek(t.api.state);
    assert.equal(t.api.persist(), t === b);
    assert.ok(stored(storage).saveUpdatedAt >= last);
    last = stored(storage).saveUpdatedAt;
    assert.equal(stored(storage).dayIndex, b.api.state.dayIndex);
  }
});

test('import et restauration refusés depuis un onglet périmé', async () => {
  const {storage, a} = await twoTabs(), before = storage.dump();
  a.focus();
  const r = a.api.applyImportedCareer(career('Autre', 'autre', {opponents: 60}), {reload: false});
  assert.equal(r.ok, false); assert.match(r.reason, /autre onglet/);
  assert.deepEqual(storage.dump(), before);
});

test('nouvelle carrière dans un onglet : l’autre ne ressuscite pas l’ancienne', async () => {
  const {storage, a, b} = await twoTabs();
  b.focus();
  assert.equal((await b.api.requestNewCareer({reload: false, confirmed: true})).ok, true);
  a.focus(); a.listeners.storage.forEach(fn => fn({key: K, newValue: null}));
  assert.equal(a.api.persist(), false);
  assert.equal(storage.getItem(K), null);
});

test('une copie corrompue, même « plus récente », ne bloque pas la sauvegarde', async () => {
  const {storage, b} = await twoTabs();
  b.focus(); storage.setItem(K, '{"saveUpdatedAt":4000000000000,"player":');
  assert.equal(b.api.persist(), true);
});
