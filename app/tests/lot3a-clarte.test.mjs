/** Lot 3A — clarté : énergie, courbe, objectifs, repos, interviews, état du joueur, points à défendre, listes, rappel d'export. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';
import {createMatch, grantRacePoints, playPointResolved, rankingPoints} from '../src/engine.js';
import {seeded} from './helpers/browser.mjs';
import * as C from '../src/career-status.js';

const KEY = 'wtc-v60-career', NOTE = 'wtc-export-note';
const at = (s, day) => { s.dayIndex = day; s.season = Math.floor(day / 364) + 1; s.week = Math.floor(day % 364 / 7) + 1; s.dayOfYear = day % 364 + 1; s.lastSimulatedDay = day; s.tournamentStatusSeason = s.season; for (const t of s.tournaments) t.statusSeason = s.season; };
const open = async (change, extra = {}) => { const s = career('Clair', 'clair'); change?.(s); const storage = makeStorage({seed: {[KEY]: encodeSave(s), ...extra}}); return {...await openTab(storage), storage}; };
const text = (tab, sel) => tab.document.querySelector(sel)?.textContent ?? '';
const show = (tab, view) => { tab.api.navigate(view); return tab.document.querySelector('#content'); };
const click = (tab, sel) => { tab.document.querySelector(sel).dispatchEvent(new tab.window.Event('click', {bubbles: true})); };
const gauge = (tab, id) => tab.document.querySelector(`[data-gauge="${id}"]`);

// ---- L05 et A1 ----
test('L05 — l’accueil montre l’énergie réelle, et plus la fatigue parmi les chiffres clés', async () => {
  const tab = await open(s => { s.player.energy = 52; s.player.fatigueLoad = 91; }); show(tab, 'home');
  assert.equal(gauge(tab, 'energy').querySelector('b').textContent, '52%'); assert.doesNotMatch(text(tab, '.hero-stats'), /Fatigue|91/);
});
test('A1 — énergie, stress, confiance et forme affichés avec leurs vraies valeurs', async () => {
  const tab = await open(s => Object.assign(s.player, {energy: 28, stress: 88, confidence: 15, form: 71})); show(tab, 'home');
  for (const [id, value, word] of [['energy', '28%', 'Épuisé'], ['stress', '88/100', 'Sous pression'], ['confidence', '15/100', 'Fragile'], ['form', '71/100', 'Haute']]) {
    assert.equal(gauge(tab, id).querySelector('b').textContent, value); assert.equal(gauge(tab, id).querySelector('strong').textContent, word);
  }
});
test('A1 — stress et confiance à 0 sont affichés 0, sans valeur de remplacement', async () => {
  const tab = await open(s => Object.assign(s.player, {stress: 0, confidence: 0})); show(tab, 'home');
  assert.equal(gauge(tab, 'stress').querySelector('b').textContent, '0/100'); assert.equal(gauge(tab, 'confidence').querySelector('b').textContent, '0/100');
  assert.equal(C.playerStatus({}).find(g => g.id === 'stress').value, 20);
});
test('A1 — chaque explication correspond au moteur : effet du stress seulement au-dessus de 20, aucun effet de la fatigue', () => {
  const s = career('Moteur', 'moteur'), o = s.opponents[250];
  const play = change => seeded(7, () => { const p = {...s.player, energy: 100, ...change}, m = createMatch(p, o, 'hard'); while (!m.finished) playPointResolved(p, o, m); return JSON.stringify([m.sets, m.pointTotals, m.pointNo]); });
  assert.equal(play({stress: 0}), play({stress: 20})); assert.notEqual(play({stress: 20}), play({stress: 100}));
  assert.equal(play({fatigueLoad: 0}), play({fatigueLoad: 100})); assert.notEqual(play({energy: 100}), play({energy: 28}));
  assert.equal(C.playerStatus({stress: 20})[1].effect, 'Aucun effet en match'); assert.notEqual(C.playerStatus({stress: 21})[1].effect, 'Aucun effet en match');
});
test('A1 — le conseil suit l’état : blessure, énergie, fatigue, stress, confiance', () => {
  const ok = {energy: 100, stress: 10, confidence: 60, form: 50, fatigueLoad: 0}, say = x => C.statusAdvice({...ok, ...x});
  assert.match(say({}), /prêt/); assert.match(say({injury: {days: 2}}), /blessé/); assert.match(say({energy: 40}), /Reposez-vous/); assert.match(say({fatigueLoad: 80}), /blessure/);
  assert.match(say({stress: 90, energy: 95}), /jour de repos/); assert.match(say({stress: 90}), /préparateur mental/, 'repos refusé à 100 % d’énergie'); assert.match(say({confidence: 20}), /confiance/);
});

// ---- L06 ----
test('L06 — la courbe montre les 26 dernières semaines, dans l’ordre : une progression monte', async () => {
  const history = Array.from({length: 60}, (_, i) => ({dayIndex: i * 7 + 6, week: i % 52 + 1, season: 1, ranking: 500 - i * 5, points: i}));
  const tab = await open(s => { s.player.rankingHistory = history; }); show(tab, 'ranking');
  assert.deepEqual(C.rankingCurve({rankingHistory: history}), history.slice(-26).map(h => h.ranking));
  const ys = tab.document.querySelector('.rk-hero polyline').getAttribute('points').split(' ').map(p => Number(p.split(',')[1]));
  assert.equal(ys.length, 26); assert.ok(ys.every((y, i) => !i || y < ys[i - 1]), 'le meilleur rang est en haut');
  assert.match(text(tab, '.curve-note'), /#330.*#205/); assert.equal(tab.api.state.player.rankingHistory.length, 60);
});

// ---- L08 ----
test('L08 — Top 100 et Top 10 atteints restent accomplis après une baisse', async () => {
  for (const [best, want] of [[80, ['✓ Accompli', 'À accomplir']], [9, ['✓ Accompli', '✓ Accompli']], [101, ['À accomplir', 'À accomplir']]]) {
    const tab = await open(s => { s.player.bestRanking = best; }); assert.ok(tab.api.state.player.ranking > 100);
    const rows = [...show(tab, 'objectives').querySelectorAll('.staff-row')], state = re => rows.find(r => re.test(r.querySelector('span').textContent)).querySelector('b').textContent;
    assert.deepEqual([state(/top 100$/), state(/top 10$/)], want);
  }
});

// ---- L10 et L11 ----
test('L11 — les boutons Repos annoncent la baisse de stress réellement appliquée', async () => {
  for (const [stress, days, want] of [[80, 1, 71], [80, 3, 53], [5, 1, 0], [0, 1, 11]]) {
    const tab = await open(s => Object.assign(s.player, {stress, energy: 40})); show(tab, 'training');
    assert.ok(text(tab, `[data-rest="${days}"]`).includes(`stress ${stress} → ${want}`), `${stress}, ${days} j`);
    tab.document.querySelector(`[data-rest="${days}"]`).click(); assert.equal(tab.api.state.player.stress, want); assert.ok(tab.texts().includes(`stress ${stress} → ${want}`));
  }
});
test('L11 — la préparation Repos annonce et applique la même baisse', async () => {
  const tab = await open(s => Object.assign(s.player, {stress: 60, energy: 40})); show(tab, 'tournaments');
  assert.match(text(tab, '[data-prep="rest"]'), /stress 60 → 57/); tab.document.querySelector('[data-prep="rest"]').click();
  assert.equal(tab.api.state.player.stress, 57); assert.equal(tab.api.state.player.energy, 56); assert.match(text(tab, '.prep-confirm'), /stress 60 → 57/);
});
test('L10 — chaque interview annonce ses effets, et ce sont ceux qu’elle applique', async () => {
  for (const [kind, e] of Object.entries(C.PRESS_EFFECTS)) {
    const tab = await open(s => Object.assign(s.player, {popularity: 30, pressReputation: 50, stress: 40})); show(tab, 'news'); const button = `[data-press-tap="${kind}"]`;
    assert.ok(text(tab, button).includes(`${C.signed(e.popularity)} popularité · ${C.signed(e.image)} image · ${C.signed(e.stress)} stress`));
    tab.document.querySelector(button).click(); const p = tab.api.state.player;
    assert.deepEqual([p.popularity - 30, p.pressReputation - 50, p.stress - 40], [e.popularity, e.image, e.stress]); assert.match(text(tab, '.game-toast'), /Popularité \+\d · Image .\d · Stress \+\d/);
  }
});

// ---- A3 ----
// Lot 4 (contre-audit, CA-04) : les points expirent au jour près. L'ancien calcul par semaine entière les annonçait trop tard en milieu de semaine.
test('A3 — points à défendre : au jour près, sur quatre périodes de sept jours', () => {
  const day = 364 + 7 * 10 + 2, p = {pointHistory: [[7 * 10 + 3, 30], [7 * 12, 45], [7 * 13 + 6, 5], [7 * 14, 99], [7 * 9, 77], [day - 7, 60]].map(([dayIndex, points]) => ({dayIndex, points}))};
  assert.deepEqual(C.pointsToDefend(p, day), {total: 179, list: [{week: 11, points: 30}, {week: 12, points: 45}, {week: 13, points: 0}, {week: 14, points: 104}]});
  for (let k = 0; k < 4; k++) assert.equal(rankingPoints(p, day + 7 * k) - rankingPoints(p, day + 7 * (k + 1)), [30, 45, 0, 104][k], 'comme le moteur');
  assert.deepEqual(C.pointsToDefend({}, day).total, 0);
});
test('A3 — sans nouveau résultat, le total baisse exactement du montant affiché ; un résultat le remplace', () => {
  for (const start of [364, 364 + 51 * 7, 364 * 3 + 5]) {
    const p = {pointHistory: Array.from({length: 53}, (_, i) => ({dayIndex: start - 364 + i * 7, points: 10 + i})).filter(e => e.dayIndex <= start)};
    const before = rankingPoints(p, start), {total, list} = C.pointsToDefend(p, start); assert.ok(total > 0);
    assert.equal(rankingPoints(p, (Math.floor(start / 7) + 4) * 7), before - total);
    grantRacePoints(p, 200, start); assert.equal(C.pointsToDefend(p, start).list[0].points, 0); assert.equal(C.pointsToDefend(p, start).total, total - list[0].points);
  }
});
test('A3 — affiché au classement et au calendrier', async () => {
  const tab = await open(s => { at(s, 364 + 7); s.player.pointHistory = [{dayIndex: 7, points: 40}, {dayIndex: 300, points: 25}]; });
  for (const view of ['ranking', 'tournaments']) { show(tab, view); assert.match(text(tab, '.defend .tag'), /40 pts/); assert.match(text(tab, '.defend p'), /de 65 à 25 pts/); }
});

// ---- A6 ----
const history = n => Array.from({length: n}, (_, i) => ({win: i % 2 === 0, opponent: `Adversaire ${i}`, tournament: 'T', score: '6-4', points: 1, prize: 1, round: 32, surface: 'hard'}));
test('A6 — l’historique s’ouvre sur 20 matchs et reste entièrement consultable, dans l’ordre', async () => {
  const tab = await open(s => { s.player.history = history(130); }); show(tab, 'stats');
  const names = () => [...tab.document.querySelectorAll('[data-long="matches"] .history-line span')].map(x => x.firstChild.textContent);
  assert.equal(names().length, 20); assert.match(text(tab, '[data-more]'), /110/); let guard = 0;
  while (tab.document.querySelector('[data-more="matches"]') && guard++ < 9) click(tab, '[data-more="matches"]');
  assert.deepEqual(names(), Array.from({length: 130}, (_, i) => `Adversaire ${i}`)); assert.equal(tab.api.state.player.history.length, 130);
  tab.api.renderView(); assert.equal(names().length, 130, 'la liste ouverte le reste après un réaffichage'); show(tab, 'home'); show(tab, 'stats'); assert.equal(names().length, 20);
});
test('A6 — Race : tête, vous et vos voisins ; les 501 joueurs à la demande', async () => {
  const tab = await open(); show(tab, 'race'); const rows = () => tab.document.querySelectorAll('#raceList .rank-line').length;
  assert.ok(rows() < 40); assert.ok(tab.document.querySelector('#raceList .you')); click(tab, '[data-race-all]'); assert.equal(rows(), 501); assert.equal(tab.document.querySelector('.list-gap'), null);
  click(tab, '[data-race-all]'); assert.ok(rows() < 40);
});
test('A6 — rivalités et adversaires du classement : 20 lignes, puis la suite', async () => {
  const tab = await open(s => { for (const o of s.opponents.slice(0, 50)) s.rivalries[o.id] = {name: o.name, meetings: [{win: true, score: '6-4', tournament: 'T', surface: 'hard'}]}; });
  show(tab, 'rivalries'); assert.equal(tab.document.querySelectorAll('.rivalry-row').length, 20); click(tab, '[data-more]'); assert.equal(tab.document.querySelectorAll('.rivalry-row').length, 50);
  show(tab, 'ranking'); click(tab, '[data-rank="rivals"]'); assert.equal(tab.document.querySelectorAll('#rankList .rk').length, 20); click(tab, '#rankList [data-more]'); assert.equal(tab.document.querySelectorAll('#rankList .rk').length, 51);
});

// ---- R1 et R2 ----
test('R2 — rappel d’export : 12 semaines sans export, puis un an après le dernier ; « Plus tard » le repousse de 8 semaines', () => {
  globalThis.localStorage = makeStorage();
  assert.equal(C.exportDue('a', 11), false); assert.equal(C.exportDue('a', 12), true);
  C.writeExportNote('a', {later: 12}); assert.equal(C.exportDue('a', 19), false); assert.equal(C.exportDue('a', 20), true);
  C.writeExportNote('a', {exported: 20}); assert.equal(C.exportDue('a', 71), false); assert.equal(C.exportDue('a', 72), true);
  assert.equal(C.exportDue('b', 30), true, 'chaque carrière a son rappel'); assert.equal(C.exportDue('a', 15), false); assert.deepEqual(C.exportNote('a', 11), {exported: null, later: null}, 'ancienne sauvegarde restaurée');
  for (const bad of ['{', '[]', 'null', '{"a":5}', '{"a":{"exported":"x"}}']) { localStorage.setItem(NOTE, bad); assert.equal(C.exportDue('a', 30), true, bad); }
  localStorage.failSet = () => true; C.writeExportNote('a', {later: 30}); assert.equal(C.exportDue('a', 30), true, 'stockage plein : aucun plantage');
});
test('R2 — « Plus tard » n’écrit que sa propre clé : la carrière enregistrée ne change pas', async () => {
  const tab = await open(s => at(s, 7 * 20)); show(tab, 'home'); assert.ok(tab.document.querySelector('.export-reminder'));
  const before = tab.storage.dump(); click(tab, '[data-export-later]'); const after = tab.storage.dump();
  assert.equal(tab.document.querySelector('.export-reminder'), null); assert.deepEqual(Object.keys(after).filter(k => after[k] !== before[k]), [NOTE]); show(tab, 'home'); assert.equal(tab.document.querySelector('.export-reminder'), null);
  assert.equal(NOTE.startsWith(KEY), false, 'hors des clés de carrière et de la surveillance entre onglets');
});
test('R1 — protection du stockage : demandée seulement si le joueur touche le bouton', async () => {
  let asked = 0, granted = false; const real = Object.getOwnPropertyDescriptor(globalThis, 'navigator'), wait = () => new Promise(r => setTimeout(r, 5));
  Object.defineProperty(globalThis, 'navigator', {configurable: true, value: {storage: {persisted: async () => granted, persist: async () => { asked++; return granted = true; }}}});
  try {
    const tab = await open(); show(tab, 'home'); show(tab, 'settings'); await wait();
    assert.equal(asked, 0); assert.match(text(tab, '#storageState'), /non protégé/); assert.equal(tab.document.querySelector('[data-protect-storage]').hidden, false);
    click(tab, '[data-protect-storage]'); await wait(); assert.equal(asked, 1); assert.match(text(tab, '#storageState'), /Stockage protégé/);
  } finally { Object.defineProperty(globalThis, 'navigator', real); }
});

// ---- Garde-fous ----
test('Aucun écran ne modifie la carrière : toutes les pages ouvertes, la sauvegarde reste identique', async () => {
  const tab = await open(s => { at(s, 364 + 70); s.player.history = history(60); }); tab.api.refresh(); const career = () => { const {saveUpdatedAt, ...s} = decodeSave(tab.storage.getItem(KEY)); return s; };
  const before = career(), random = Math.random; Math.random = () => { throw new Error('tirage pendant l’affichage'); };
  try { for (const v of ['home', 'ranking', 'race', 'stats', 'rivalries', 'news', 'objectives', 'settings', 'history', 'honors', 'team', 'player', 'training', 'tournaments']) show(tab, v); } finally { Math.random = random; }
  tab.api.persist(); assert.deepEqual(career(), before);
});
test('career-status.js : lecture seule, et disponible hors ligne', () => {
  assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes('./src/career-status.js'));
  const p = Object.freeze({energy: 50, stress: 0, pointHistory: Object.freeze([]), rankingHistory: Object.freeze([])}); C.playerStatus(p); C.statusAdvice(p); C.stressAfterRest(p, 9); C.pointsToDefend(p, 400); C.rankingCurve(p); C.bestRank(p);
});
