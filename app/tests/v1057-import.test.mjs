/** V10.5.7 — import transactionnel : échec et coupure à chaque étape. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {decodeSave} from '../src/save-codec.js';
import {advanceWorldWeek} from '../src/engine.js';

const K = 'wtc-v60-career', B = K + ':backup', PRE = K + ':preimport';
const idIn = (s, k) => decodeSave(s.getItem(k)).player.id;
const opts = {opponents: 60};
async function prepared(extra = {}) {
  const storage = makeStorage(extra), tab = await openTab(storage);
  tab.api.state = career('Avant', 'avant', opts);
  tab.api.persist(); advanceWorldWeek(tab.api.state); tab.api.persist();
  storage.setItem(PRE, JSON.stringify({...career('Restauration', 'restauration', opts), saveUpdatedAt: 7}));
  storage.ops.length = 0;
  return {storage, ...tab};
}

test('import valide : carrière importée partout, ancienne restaurable, restauration réversible', async () => {
  const {storage, api} = await prepared();
  const file = career('Nouvelle', 'nouvelle', opts);
  file.saveUpdatedAt = 4e12; // horodatage très futur : ne doit pas masquer les sauvegardes suivantes
  assert.deepEqual(api.applyImportedCareer(file, {reload: false}), {ok: true});
  assert.deepEqual([idIn(storage, K), idIn(storage, B), idIn(storage, PRE)], ['nouvelle', 'nouvelle', 'avant']);
  assert.equal(storage.getItem(api.importJournalKey), null);
  assert.ok(decodeSave(storage.getItem(K)).saveUpdatedAt < Date.now() + 60_000);
  const next = (await openTab(storage)).api;
  assert.equal(next.state.player.id, 'nouvelle');
  assert.equal(next.restorePreImportCareer({reload: false}).ok, true);
  assert.equal((await openTab(storage)).api.state.player.id, 'avant');
  assert.equal(idIn(storage, api.previousKey), 'nouvelle', 'la carrière remplacée reste récupérable');
});

const step = {vide: null, texte: 'x', liste: [], 'sans joueur': {opponents: [], tournaments: []}};
for (const [name, make] of [
  ...Object.entries(step).map(([n, v]) => [n, () => v]),
  ['adversaires absents', () => ({...career('I', 'i', opts), opponents: undefined})],
  ['adversaire null', () => ({...career('I', 'i', opts), opponents: [null]})],
  ['saison aberrante', () => ({...career('I', 'i', opts), season: 9999})]
]) test(`import invalide (${name}) : aucune écriture`, async () => {
  const {storage, api} = await prepared(), before = storage.dump();
  assert.equal(api.applyImportedCareer(make(), {reload: false}).ok, false);
  assert.deepEqual(storage.dump(), before);
  assert.deepEqual(storage.ops, []);
  assert.equal(api.state.player.id, 'avant');
});

test('échec à CHAQUE écriture de l’import : annulé, toutes les clés identiques à l’octet près', async () => {
  const probe = await prepared();
  assert.equal(probe.api.applyImportedCareer(career('Nouvelle', 'nouvelle', opts), {reload: false}).ok, true);
  const steps = probe.storage.ops.length;
  assert.ok(steps >= 8, String(steps));
  let cancelled = 0;
  for (let n = 1; n <= steps; n++) for (const mode of ['refus', 'panne durable', 'troncature']) {
    const {storage, api} = await prepared(), before = storage.dump(), file = career('Nouvelle', 'nouvelle', opts);
    let key = null;
    storage.onOp = (kind, k, i) => { if (i === n) key = kind === 'set' ? k : null; };
    const hit = k => key === k && (mode === 'panne durable' || storage.ops.length === n);
    if (mode === 'troncature') storage.mangle = (k, v) => storage.ops.length === n && k === key ? v.slice(0, 40) : v;
    // Une panne durable refuse toute nouvelle valeur sur cette clé, mais accepte d'y remettre l'ancienne.
    else storage.failSet = (k, v) => hit(k) && v !== before[k];
    const r = api.applyImportedCareer(file, {reload: false});
    storage.onOp = storage.failSet = storage.mangle = null;
    const at = `étape ${n}/${steps} ${probe.storage.ops[n - 1]} (${mode})`;
    if (r.ok) { assert.equal(idIn(storage, K), 'nouvelle', at); assert.equal(idIn(storage, PRE), 'avant', at); }
    else {
      cancelled++;
      assert.deepEqual(storage.dump(), before, at);
      assert.equal(api.state.player.id, 'avant', at);
      assert.equal((await openTab(storage)).api.state.player.id, 'avant', at);
    }
  }
  assert.ok(cancelled >= 8, `étapes annulées : ${cancelled}`);
});

test('coupure brutale à CHAQUE étape de l’import : au rechargement, l’ancienne carrière avant la validation finale', async () => {
  const {storage, api} = await prepared(), frames = [], day = api.state.dayIndex;
  storage.onOp = () => frames.push(storage.dump());
  assert.equal(api.applyImportedCareer(career('Nouvelle', 'nouvelle', opts), {reload: false}).ok, true);
  storage.onOp = null;
  for (const [i, seed] of frames.entries()) {
    const s = makeStorage({seed}), tab = await openTab(s);
    assert.equal(tab.api.bootFailure, null, `étape ${i}`);
    assert.equal(tab.api.state.player.id, 'avant', `étape ${i}`);
    assert.equal(tab.api.state.dayIndex, day, `étape ${i}`);
    // Et l'annulation est durable.
    assert.equal(s.getItem(api.importJournalKey), null);
    assert.equal((await openTab(s)).api.state.player.id, 'avant', `étape ${i}, second chargement`);
  }
  assert.equal((await openTab(storage)).api.state.player.id, 'nouvelle');
});

test('import sous quota réel de 5 Mio avec deux carrières de 500 adversaires', async () => {
  const storage = makeStorage(), {api} = await openTab(storage);
  api.state = career('Avant', 'avant');
  for (let w = 0; w < 60; w++) advanceWorldWeek(api.state);
  api.persist();
  const file = career('Nouvelle', 'nouvelle');
  for (let w = 0; w < 60; w++) advanceWorldWeek(file);
  const kept = JSON.stringify(api.state.opponents);
  assert.equal(api.applyImportedCareer(file, {reload: false}).ok, true);
  const pre = decodeSave(storage.getItem(PRE));
  assert.equal(JSON.stringify(pre.opponents), kept, 'copie de restauration complète, sans historiques tronqués');
});

test('fichier : bouton Importer, JSON incomplet refusé, carrière conservée', async () => {
  const {storage, api, document, texts} = await prepared(), before = storage.dump();
  globalThis.FileReader = class { readAsText(f) { this.result = f.body; this.onload(); } };
  const input = document.querySelector('#importFile');
  input.onchange({target: {files: [{size: 10, body: '{"player":'}], value: 'x'}});
  assert.match(texts(), /invalide ou incomplet/);
  assert.deepEqual(storage.dump(), before);
  input.onchange({target: {files: [{size: 9_000_000}], value: 'x'}});
  assert.match(texts(), /trop volumineux/);
  assert.equal(api.state.player.id, 'avant');
});
