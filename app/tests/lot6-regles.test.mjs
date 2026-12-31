/** Lot 6 — règles sportives préparées. Éteintes : le jeu d'aujourd'hui, à l'identique. Allumées : chaque règle fait ce qu'elle annonce. */
import test, {afterEach} from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync} from 'node:fs';
import './helpers/tab-loader.mjs'; import {career, makeStorage, openTab, seeded} from './helpers/browser.mjs'; import {encodeSave} from '../src/save-codec.js';
import * as E from '../src/engine.js'; import {beforeLot6} from './helpers/engine-lock.mjs'; import {sportRules, applyRules, NEW_RULES, SELECTIVE_POINTS, ENTRY_LIMITS} from '../src/rules.js'; import {restBlocked} from '../src/career-status.js';
const on = (names = Object.keys(NEW_RULES)) => { off(); for (const n of [].concat(names)) E.rules[n] = NEW_RULES[n]; };
function off() { for (const k in E.rules) delete E.rules[k]; }
const world = (seed = 1) => { const s = seeded(seed, () => career('A', 'a')); Object.assign(s, {week: 1, dayIndex: 0, dayOfYear: 1}); return s; };
const open = async state => { const {api, stop} = await openTab(makeStorage({quotaBytes: 5e7, seed: {'wtc-v60-career': encodeSave(state)}})); tabs.push(stop); return api; }, tabs = [];
sportRules.active = false; sportRules.existing = true; // chaque test choisit ses règles
afterEach(() => { sportRules.active = false; globalThis.NEW_RULES_ON = false; off(); while (tabs.length) tabs.pop()(); });

test('Livré : une carrière existante garde ses règles, même après une saison, et rien n’y est écrit', async () => {
  delete globalThis.NEW_RULES_ON; assert.match(readFileSync(new URL('../src/rules.js', import.meta.url), 'utf8'), /sportRules = \{active: true, existing: false\}/);
  const api = await open(world()); for (let w = 0; w < 56; w++) api.advanceWeek();
  assert.ok(api.state.season >= 2); assert.deepEqual(api.rules, {}); for (const k of ['rulesSeason', 'rulesAnnounced', 'weeklyCareKey', 'weeklyPressKey']) assert.ok(!(k in api.state), k);
});

test('Éteint : tableaux, matchs, saison et classement identiques au moteur d’avant, hasard compris', async () => {
  const old = await beforeLot6(), start = world(5), play = X => { const s = structuredClone(start), out = [];
    seeded(9, () => { for (const t of s.tournaments.filter(t => t.category === 'tour').slice(0, 24)) out.push(X.createTournamentDraw(t, s.player, s.opponents, s.player.ranking));
      for (let i = 0; i < 6; i++) { const m = X.createMatch({...s.player, energy: 90}, s.opponents[i * 60], 'clay'); m.id = 'm'; m.startedAt = 0; X.finishMatchSafely(s.player, s.opponents[i * 60], m, {}); out.push(m); }
      for (let d = 0; d < 400; d++) X.advanceWorldDay(s); out.push(s.player, s.opponents, Math.random()); });
    return JSON.stringify(out); };
  let n = 0; const uuid = crypto.randomUUID, now = Date.now; Date.now = () => 1; crypto.randomUUID = () => 'u' + n++; try { const a = play(old); n = 0; assert.ok(play(E) === a, 'résultats différents'); } finally { crypto.randomUUID = uuid; Date.now = now; }
});

test('6A — le tableau dépend de la catégorie, jamais du niveau du joueur ; complet et sans doublon', () => {
  const s = world(2), mean = d => { const l = d.bracket.flatMap(m => m.players).map(i => s.opponents.find(o => o.id === i)?.level).filter(Boolean); return l.reduce((a, b) => a + b, 0) / l.length; }, by = {};
  on('draw');
  for (const lvl of [48, 90]) for (const t of ['WTT Futures 15', 'WTT Contender 75', 'WTT 250', 'WTT 1000', 'Majeur'].map(l => s.tournaments.find(t => t.level === l))) for (let k = 0; k < 6; k++) {
    for (const a in s.player.attrs) s.player.attrs[a] = lvl; s.player.ranking = 15;
    const d = seeded(k + 1, () => E.createTournamentDraw(t, s.player, s.opponents, 15)), ids = [...d.bracket.flatMap(m => m.players), ...(d.byes || [])];
    assert.equal(ids.length, t.drawSize); assert.equal(new Set(ids).size, t.drawSize); assert.ok(d.bracket[0].players.includes(s.player.id) || d.byes?.[0] === s.player.id); ((by[t.level] ||= {})[lvl] ||= []).push(mean(d));
  }
  const avg = l => l.reduce((a, b) => a + b, 0) / l.length; for (const [l, v] of Object.entries(by)) assert.ok(Math.abs(avg(v[48]) - avg(v[90])) < 1.5, l);
  assert.ok(avg(by['WTT Futures 15'][48]) + 8 < avg(by['WTT 1000'][48]), JSON.stringify(by));
});

test('6A — une invitation ne transforme pas le joueur en tête de série', () => {
  const s = world(3); on('draw'); s.player.ranking = 150; const t = s.tournaments.find(t => t.level === 'WTT 250');
  const first = Array.from({length: 30}, (_, k) => { const m = seeded(k + 1, () => E.createTournamentDraw(t, s.player, s.opponents, 1)).bracket[0]; return s.opponents.find(o => o.id === m.players.find(i => i !== s.player.id)).ranking; });
  assert.ok(first.some(r => r <= 60), 'une tête de série ne rencontre jamais une autre tête de série au 1er tour : ' + first);
});

// Lot 13 : les WTT 250 sont fermés aux 24 premiers, il leur reste 26 semaines pour 19 résultats comptés.
test('6B — chaque rang garde au moins 34 semaines de tournoi par saison (26 pour les 24 premiers) ; petits tournois fermés aux mieux classés', async () => {
  const s = world(), weeks = [...new Set(s.tournaments.filter(t => t.category === 'tour').map(t => t.week))]; on('entry');
  for (const r of [1, 5, 10, 19, 20, 24, 25, 34, 35, 49, 50, 79, 80, 119, 120, 200, 350, 501]) { const without = weeks.filter(w => !s.tournaments.some(t => t.week === w && t.category === 'tour' && r <= t.maxRank && !E.tooStrong(t, r))); assert.ok(weeks.length - without.length >= (r < 25 ? 26 : 34), `rang ${r} : ${without.length} semaines vides`); }
  assert.equal(E.tooStrong({level: 'WTT Futures 15'}, ENTRY_LIMITS['WTT Futures 15'] - 1), true); assert.equal(E.tooStrong({level: 'WTT Futures 15'}, ENTRY_LIMITS['WTT Futures 15']), false); assert.equal(E.tooStrong({level: 'WTT 250'}, 24), true); assert.equal(E.tooStrong({level: 'WTT 250'}, 25), false); assert.equal(E.tooStrong({level: 'WTT 500'}, 1), false);
});

test('6C — coût en XP croissant, entraînement dégressif, déclin limité', () => {
  on(['cost', 'training', 'decline']); let last = 0; for (let v = 1; v < 100; v++) { const c = E.skillUpgradeCost(v); assert.ok(Number.isFinite(c) && c >= last); last = c; } assert.ok(Number.isFinite(E.skillUpgradeCost(100)));
  for (const [age, phys, tech] of [[28, 0, 0], [31, 1, 0], [34, 2, 1], [40, 3, 1]]) { const s = world(); s.player.birthYear = 2028 - age; for (const k in s.player.attrs) s.player.attrs[k] = 70; s.player.attrs.mental = 20; s.dayIndex = 363; s.dayOfYear = 364; s.week = 52; E.advanceWorldDay(s); assert.equal(s.season, 2);
    assert.deepEqual([s.player.age, 70 - s.player.attrs.speed, 70 - s.player.attrs.forehand, s.player.attrs.mental], [age, phys, tech, 20]); }
});

test('6C — entraînement : le bouton annonce exactement ce que la séance donne, éteint (+2) comme allumé', async () => {
  for (const [isOn, level, gain] of [[false, 55, 2], [false, 95, 2], [true, 55, 2], [true, 75, 1], [true, 92, .5]]) for (const [attr, cost, energy] of [['forehand', 450, 12], ['serve', 450, 12], ['speed', 500, 14]]) {
    globalThis.NEW_RULES_ON = isOn; const s = world(); Object.assign(s, {rulesSeason: 1, rulesAnnounced: true}); Object.assign(s.player, {energy: 90, money: 9000}); s.player.attrs[attr] = level;
    const api = await open(s); api.navigate('training'); const button = document.querySelector(`[data-training="${attr}"]`), p = () => api.state.player;
    assert.match(button.textContent, new RegExp(`\\+${String(gain).replace('.', ',')} niveau · −${energy}% énergie`)); const money = p().money, before = p().energy; button.onclick();
    assert.deepEqual([p().attrs[attr] - level, money - p().money, before - p().energy], [gain, cost, energy]); tabs.pop()();
  }
});

test('6D — forme du circuit entre 40 et 60 sur 10 saisons ; stress et confiance reviennent à l’équilibre', {timeout: 120000}, () => {
  on(['form', 'mental']); const s = world(4), med = []; Object.assign(s.player, {stress: 95, confidence: 12});
  seeded(4, () => { for (let d = 0; d < 3640; d++) { E.advanceWorldDay(s); if (d === 60) assert.ok(s.player.stress < 25 && s.player.confidence > 45, `${s.player.stress} ${s.player.confidence}`); if (d % 182 === 181) med.push(s.opponents.map(o => o.form).sort((a, b) => a - b)[250]); } });
  assert.ok(med.every(m => m >= 40 && m <= 60), med.join(' ')); assert.ok(Math.abs(s.player.form - 50) < 25);
});

test('6D — un soin et une interview par semaine, même après un rechargement ; repos possible si le stress est haut', async () => {
  globalThis.NEW_RULES_ON = true; const s = world(); Object.assign(s, {rulesSeason: 1, rulesAnnounced: true}); Object.assign(s.player, {energy: 40, money: 9000, stress: 60}); let api = await open(s);
  const care = () => { const m = api.state.player.money; api.train('recovery', 250); return m - api.state.player.money; }; assert.deepEqual([care(), care()], [250, 0]);
  const press = () => { const n = (api.state.pressHistory || []).length; api.navigate('news'); document.querySelector('[data-press-tap="humble"]').onclick(); return api.state.pressHistory.length - n; }; assert.deepEqual([press(), press()], [1, 0]);
  const saved = JSON.parse(JSON.stringify(api.state)); tabs.pop()(); api = await open(saved); assert.deepEqual([care(), press()], [0, 0]);
  api.state.player.energy = 60; api.advanceWeek(); assert.deepEqual([care(), press()], [250, 1]);
  on('mental'); assert.equal(restBlocked({energy: 100, fatigueLoad: 0, stress: 60}), false); assert.equal(restBlocked({energy: 100, fatigueLoad: 0, stress: 15}), true);
});

test('6D — l’adversaire se fatigue au fil du tournoi, comme le joueur', () => {
  const s = world(), o = {...s.opponents[0], energy: 100}; assert.equal(E.createMatch(s.player, o, 'hard', 3, {roundsPlayed: 3}).fatigue[1], 100);
  on('opponentFatigue'); assert.deepEqual([0, 3, 6].map(n => E.createMatch(s.player, o, 'hard', 3, {roundsPlayed: n}).fatigue[1]), [92, 74, 56]);
});

test('6E — 19 meilleurs résultats, historique conservé ; barème décroissant à chaque tour', () => {
  on(['best', 'points']); const h = Array.from({length: 25}, (_, i) => ({dayIndex: 10 + i * 7, points: i + 1})), p = {pointHistory: h, racePointHistory: h};
  assert.equal(E.rankingPoints(p, 200), Array.from({length: 19}, (_, i) => 25 - i).reduce((a, b) => a + b)); assert.equal(E.seasonRacePoints(p, 1), E.rankingPoints(p, 200)); assert.equal(h.length, 25); assert.equal(h[0].points, 1);
  for (const [level, t] of Object.entries(SELECTIVE_POINTS)) { const v = Object.keys(t).map(Number).sort((a, b) => a - b).map(k => E.tournamentPoints({level, points: 100}, k)); assert.ok(v.every((x, i) => !i || x < v[i - 1]), level); }
  assert.equal(E.tournamentPoints({level: 'WTT 250', points: 250}, 0), 0, 'défaite en qualifications');
});

test('6F — carrière existante : la saison se termine avec les anciennes règles, puis un seul message et rien de perdu', async () => {
  globalThis.NEW_RULES_ON = true; const s = world(7); Object.assign(s, {dayIndex: 350, dayOfYear: 351, week: 51}); s.player.pointHistory = [{dayIndex: 300, points: 40}, {dayIndex: 320, points: 12}]; const attrs = {...s.player.attrs};
  let api = await open(s); assert.equal(api.state.rulesSeason, 2); assert.deepEqual(api.rules, {});
  api.advanceWeek(); assert.deepEqual(api.rules, {}); const money = api.state.player.money; api.advanceWeek(); assert.equal(api.state.season, 2); assert.deepEqual(api.rules, NEW_RULES);
  const said = () => api.state.events.filter(e => /nouvelles règles/.test(e.text)).length; assert.equal(said(), 1); assert.deepEqual(api.state.player.attrs, attrs); assert.equal(api.state.player.money, money); assert.equal(api.state.player.points, 52);
  const saved = JSON.parse(JSON.stringify(api.state)); tabs.pop()(); api = await open(saved); assert.deepEqual(api.rules, NEW_RULES); api.advanceWeek(); assert.equal(said(), 1);
});

test('6F — nouvelle carrière : nouvelles règles tout de suite, sans message ; interrupteur éteint ensuite : retour aux anciennes', () => {
  sportRules.active = true; const s = world(); assert.equal(applyRules(s, {fresh: true}), false); assert.deepEqual([s.rulesSeason, E.rules], [1, NEW_RULES]); assert.equal(applyRules(s), false);
  sportRules.active = false; applyRules(s); assert.deepEqual(E.rules, {});
});

test('Allumé : à chaque point, les causes affichées au bilan font exactement la probabilité du moteur', async () => {
  const X = await import('data:text/javascript;base64,' + Buffer.from(readFileSync(new URL('../src/engine.js', import.meta.url), 'utf8') + '\nexport {pointProbability, SERVE_BASE};').toString('base64')); Object.assign(X.rules, NEW_RULES);
  const s = world(6); let points = 0, worst = 0;
  seeded(6, () => { for (let i = 0; i < 60; i++) { const o = s.opponents[i * 8], m = X.createMatch(s.player, o, ['hard', 'clay', 'grass', 'indoor'][i % 4], 3, {roundsPlayed: i % 7});
    while (!m.finished) { const sum = Object.values(X.pointFactors(s.player, o, m, {})).reduce((a, b) => a + b, 0); worst = Math.max(worst, Math.abs(X.SERVE_BASE + (m.server === 0 ? sum : -sum) - X.pointProbability(s.player, o, m, {}))); points++; X.playPointResolved(s.player, o, m, {}); } } });
  assert.ok(points > 3000 && worst < 1e-12, `${points} points, écart ${worst}`);
});

test('Livré — nouvelle carrière : solution allégée tout de suite, conservée après rechargement', async () => {
  delete globalThis.NEW_RULES_ON; const s = world(); Object.assign(s, {rulesSeason: 1, rulesAnnounced: true}); let api = await open(s); assert.deepEqual(api.rules, NEW_RULES);
  const saved = JSON.parse(JSON.stringify(api.state)); tabs.pop()(); api = await open(saved); assert.deepEqual(api.rules, NEW_RULES);
});

test('Lot 13 — les adversaires reçoivent les points du même barème que le joueur', () => {
  on(); const s = world(8); seeded(8, () => { for (let d = 0; d < 14; d++) E.advanceWorldDay(s); });
  const allowed = new Set(Object.values(SELECTIVE_POINTS).flatMap(Object.values)), got = s.opponents.flatMap(o => (o.racePointHistory || []).map(e => e.points)); assert.ok(got.length > 50); assert.ok(got.every(p => allowed.has(p)));
});
