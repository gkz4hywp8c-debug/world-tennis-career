/** V10.5.7 — sauvegarde sous quota : comportement réel sur des carrières de plusieurs saisons. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {MIB, makeStorage, openTab, career, seeded} from './helpers/browser.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';
import {inspectSave} from '../src/save-guard.js';
import {advanceWorldWeek} from '../src/engine.js';

const K = 'wtc-v60-career', B = K + ':backup', P = K + ':previous';
const read = (s, k) => decodeSave(s.getItem(k));
const days = s => [K, B, P].map(k => s.getItem(k) ? read(s, k).dayIndex : null);

/** Player results as dense as a busy season: two matches a week, 40 rivals. */
function playWeek(state, w) {
  for (let i = 0; i < 2; i++) {
    const o = state.opponents[(w * 7 + i * 3) % 40];
    const row = {win: (w + i) % 3 > 0, opponent: o.name, opponentId: o.id, tournament: 'WTT 250 Lyon', score: '6-4 3-6 7-5', points: 12, prize: 900, season: state.season, round: 16, roundLabel: '8es', surface: 'clay'};
    state.player.history.unshift(row);
    const r = state.rivalries[o.id] ||= {name: o.name, meetings: []};
    r.meetings.push({season: state.season, week: state.week, win: row.win, score: row.score, surface: 'clay', tournament: row.tournament});
    (state.player.pointHistory ||= []).push({dayIndex: state.dayIndex, points: 12});
  }
  advanceWorldWeek(state);
}

test('codec : aller-retour strictement identique, y compris valeurs inhabituelles', () => {
  const s = career('Codec');
  for (let w = 0; w < 30; w++) playWeek(s, w);
  Object.assign(s.opponents[0], {name: 'É"\\\u2028 😀 名', extra: {a: [1, null, 'x']}, pointHistory: [{dayIndex: 1.5, points: 3}]});
  s.opponents[1].attrs = {serve: '50', x: null};
  s.opponents[2].pointHistory = [null];
  s.opponents[3].pointHistory = [{dayIndex: 5, points: -4}, {dayIndex: 1, points: 9007199254}, {points: 1, dayIndex: 2}];
  s.opponents[4].attrs = {}; s.opponents[5].pointHistory = {};
  s.opponents[6].attrs.serve = 0.1 + 0.2; s.opponents[7].attrs.serve = Number.MAX_VALUE;
  s.rivalries.odd = {name: 'x', meetings: 'non-liste'}; s.rivalries.nul = null;
  delete s.opponents[8].racePointHistory;
  const plain = JSON.stringify(s), raw = encodeSave(s);
  assert.ok(raw.length < plain.length * 0.6, `${raw.length} / ${plain.length}`);
  assert.equal(JSON.stringify(decodeSave(raw)), JSON.stringify(JSON.parse(plain)));
  assert.equal(JSON.stringify(s), plain, 'encodeSave ne modifie pas la carrière');
});

test('codec : anciennes sauvegardes JSON lisibles, copie compacte altérée refusée', () => {
  const s = career('Codec');
  assert.deepEqual(decodeSave(JSON.stringify(s)), JSON.parse(JSON.stringify(s)));
  const raw = encodeSave(s);
  assert.throws(() => decodeSave(raw.slice(0, -50)));
  const at = raw.indexOf('"data":"') + 5000;
  assert.throws(() => decodeSave(raw.slice(0, at) + String.fromCharCode(raw.charCodeAt(at) ^ 1) + raw.slice(at + 1)), /contrôle/);
  assert.throws(() => decodeSave(raw.replace('{"wtcPacked":{"v":2', '{"wtcPacked":{"v":3')), /plus récent/);
});

test('quota 5 Mio : 10 saisons, 2 matchs par semaine — sauvegarde principale réussie chaque semaine, rien de perdu au rechargement', async () => {
  const storage = makeStorage(), tab = await openTab(storage), {api} = tab;
  const s = seeded(7, () => career('Longue', 'longue'));
  api.state = s;
  seeded(11, () => {
    for (let w = 1; w <= 520; w++) {
      playWeek(s, w);
      assert.ok(w % 4 !== 0 || api.persist(), `semaine ${w} : ${api.saveStatus}`);
      if (w % 4 === 0) assert.equal(read(storage, K).dayIndex, s.dayIndex);
    }
  });
  assert.ok(s.season >= 11);
  const plain = JSON.stringify(s).length * 2;
  assert.ok(plain * 2 > 5 * MIB, 'témoin : deux copies JSON ordinaires ne tiendraient pas');
  assert.ok(storage.used() < 5 * MIB);
  assert.equal(read(storage, B).dayIndex, s.dayIndex, 'copie de secours à jour');
  const again = (await openTab(storage)).api;
  assert.equal(again.state.dayIndex, s.dayIndex);
  assert.equal(again.state.player.history.length, s.player.history.length);
});

test('ancienne sauvegarde JSON déjà au bord du quota : reprise sans perte ni échec', async () => {
  const s = seeded(3, () => career('Bord', 'bord'));
  for (let w = 0; w < 60; w++) playWeek(s, w);
  s.version = '10.5.5'; s.saveUpdatedAt = 5000;
  const old = JSON.stringify(s), storage = makeStorage({seed: {[K]: old}});
  storage.setItem(P, JSON.stringify({...career('Ancienne', 'ancienne', {opponents: 100}), saveUpdatedAt: 10}));
  assert.ok(storage.used() > 2.5 * MIB);
  const {api} = await openTab(storage);
  assert.equal(api.saveStatus, 'primary');
  assert.equal(api.state.dayIndex, s.dayIndex);
  assert.deepEqual(read(storage, B).player.history, JSON.parse(old).player.history);
});

test(':previous est retirée seulement si une copie plus récente est écrite, relue et valide', async () => {
  // Trois copies au départ ; la carrière grossit, il n'en tient plus que deux : :previous doit céder.
  // Taille mesurée après deux semaines : les historiques du circuit se remplissent alors d'un coup, de façon variable.
  const s = career('Serré', 'serre'); for (let w = 0; w < 2; w++) playWeek(s, w);
  const one = encodeSave(s).length * 2, storage = makeStorage({quotaBytes: Math.round(one * 3.1)});
  const {api} = await openTab(storage);
  api.state = s;
  // Le jeu rattrape les erreurs levées pendant un effacement : les fautes sont notées ici et vérifiées à la fin.
  const faults = [];
  storage.onOp = (kind, key) => {
    if (kind !== 'remove') return;
    if (key !== P) return faults.push(`${key} retirée`);
    const kept = [K, B].map(k => storage.getItem(k)).filter(Boolean).map(decodeSave).filter(d => inspectSave(d).ok);
    if (!kept.some(d => d.saveUpdatedAt >= read(storage, P).saveUpdatedAt)) faults.push('aucune copie plus récente valide');
  };
  for (let w = 2; w < 42; w++) {
    playWeek(s, w); assert.equal(api.persist(), true, `semaine ${w} : ${api.saveStatus}`);
    if (w === 3) assert.ok(inspectSave(read(storage, P)).ok, 'les trois copies tiennent au départ');
  }
  assert.deepEqual(faults, [], 'seule :previous est retirée, et une copie plus récente valide existe');
  assert.ok(storage.ops.some(([k, key]) => k === 'remove' && key === P), 'le cas a bien été exercé');
  assert.equal(days(storage)[0], s.dayIndex); assert.equal(days(storage)[1], s.dayIndex);
});

for (const [label, blocked, status, fresh] of [
  ['principale refusée', [K], 'backup', [B]],
  ['secours refusée', [B], 'primary', [K]],
  ['précédente refusée', [P], 'primary', [K, B]],
  ['principale et secours refusées', [K, B], 'failed', []],
  ['toutes refusées', [K, B, P], 'failed', []]
]) test(`échec d’écriture — ${label} : statut « ${status} », copies antérieures intactes`, async () => {
  const storage = makeStorage(), tab = await openTab(storage), {api, document} = tab;
  api.state = career('Clé', 'cle', {opponents: 60});
  api.persist(); advanceWorldWeek(api.state); api.persist();
  const before = storage.dump();
  storage.ops.length = 0;
  storage.failSet = k => blocked.includes(k);
  advanceWorldWeek(api.state);
  assert.equal(api.persist(), status === 'primary');
  assert.equal(api.saveStatus, status);
  assert.equal(document.querySelector('#saveStatus').dataset.state, status);
  assert.equal(/uniquement sur la copie de secours/.test(tab.texts()), status === 'backup');
  assert.equal(/n’est pas enregistrée/.test(tab.texts()), status === 'failed');
  assert.deepEqual(storage.ops.filter(o => o[0] === 'remove'), [], 'aucune suppression');
  for (const k of [K, B, P]) if (blocked.includes(k)) assert.equal(storage.getItem(k), before[k], k + ' inchangée');
  for (const k of fresh) assert.equal(read(storage, k).dayIndex, api.state.dayIndex, k);
  // Rechargement brutal : le jeu reprend la meilleure copie réellement écrite.
  const expected = fresh.length ? api.state.dayIndex : read({getItem: k => before[k]}, K).dayIndex;
  assert.equal((await openTab(storage)).api.state.dayIndex, expected);
  // Le stockage revient : tout se resynchronise.
  tab.focus(); storage.failSet = null;
});

test('échec puis retour du stockage : la sauvegarde principale reprend', async () => {
  const storage = makeStorage(), {api} = await openTab(storage);
  api.state = career('Retour', 'retour', {opponents: 60});
  storage.failSet = () => true; assert.equal(api.persist(), false); assert.equal(api.saveStatus, 'failed');
  storage.failSet = k => k === K; api.persist(); assert.equal(api.saveStatus, 'backup');
  storage.failSet = null; assert.equal(api.persist(), true); assert.equal(api.saveStatus, 'primary');
  assert.equal(read(storage, K).saveUpdatedAt, api.state.saveUpdatedAt);
});

test('écriture tronquée silencieusement : détectée, ancienne valeur remise', async () => {
  const storage = makeStorage(), {api} = await openTab(storage);
  api.state = career('Tronquée', 'tronquee', {opponents: 60}); api.persist();
  const before = storage.getItem(K), n = storage.getItem(K).length;
  advanceWorldWeek(api.state);
  storage.mangle = (k, v) => k === K && v !== before ? v.slice(0, n / 2) : v;
  assert.equal(api.persist(), false); assert.equal(api.saveStatus, 'backup');
  assert.equal(storage.getItem(K), before);
});

test('coupure brutale entre deux écritures d’une sauvegarde : toujours une carrière valide et récente', async () => {
  const storage = makeStorage(), {api} = await openTab(storage);
  api.state = career('Coupure', 'coupure', {opponents: 60}); api.persist();
  advanceWorldWeek(api.state);
  const oldDay = read(storage, K).dayIndex, frames = [];
  storage.onOp = () => frames.push(storage.dump());
  api.persist(); storage.onOp = null; frames.push(storage.dump());
  assert.ok(frames.length >= 4);
  for (const seed of frames) {
    const tab = await openTab(makeStorage({seed}));
    assert.equal(tab.api.bootFailure, null);
    assert.ok([oldDay, api.state.dayIndex].includes(tab.api.state.dayIndex));
  }
  assert.ok(frames.length && api.state.player.id === 'coupure');
});
