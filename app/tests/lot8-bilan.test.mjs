/** Lot 8 : le bilan dit exactement ce que le moteur a calculé, sans rien changer aux matchs. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './helpers/tab-loader.mjs';
import {makeStorage, openTab, career, seeded, MIB} from './helpers/browser.mjs';
import {beforeLot8} from './helpers/engine-lock.mjs';
import {encodeSave, decodeSave} from '../src/save-codec.js';
import {buildReport, condition, detailReport, shortReport, reportHtml, keepRecentReports, REPORTS_KEPT} from '../src/match-report.js';
import * as E from '../src/engine.js';

const KEY = 'wtc-v60-career';
const source = readFileSync(new URL('../src/engine.js', import.meta.url), 'utf8');
/** Le moteur, avec ses fonctions privées de calcul visibles pour comparer. */
const inside = await import('data:text/javascript;base64,' + Buffer.from(source + '\nexport {pointProbability, SERVE_BASE};').toString('base64'));
const STRATEGIES = ['balanced', 'aggressive', 'defensive', 'net', 'variation', 'backhand'], PLANS = ['baseline', 'servevolley', 'variation'];
const setup = (M, i) => {
  const p = M.makePlayer({firstName: 'A', lastName: 'B'}), o = M.makeOpponent((i * 37) % 500);
  Object.keys(p.attrs).forEach((k, j) => { p.attrs[k] = 30 + (i * 7 + j * 13) % 70; });
  Object.assign(p, {form: 10 + i % 86, confidence: 15 + (i * 3) % 80, stress: (i * 11) % 101, energy: 8 + (i * 5) % 93, history: Array.from({length: i % 12}, (_, j) => ({win: (i + j) % 3 > 0}))});
  if (i % 2) p.staff = {coach: {rating: 3 + i % 3}, physio: {rating: 5, suspended: i % 4 === 1}};
  Object.assign(o, {form: 25 + (i * 7) % 70, confidence: i % 3 ? 20 + i % 60 : undefined, energy: 40 + i % 60});
  const m = M.createMatch(p, o, ['hard', 'clay', 'grass', 'indoor'][i % 4], i % 9 ? 3 : 5);
  if (i % 5 === 0) m.setAttitude = ['offensive', 'solid', 'net', 'defense'][i % 4];
  return [p, o, m, {strategy: STRATEGIES[i % 6], playPlan: PLANS[i % 3], risk: ['safe', 'normal', 'aggressive'][i % 3], intent: ['defensive', 'balanced', 'aggressive', 'variation'][i % 4]}];
};

test('1 000 matchs : à chaque point, la somme des causes est la probabilité du moteur', () => {
  let points = 0, worst = 0;
  for (let i = 0; i < 1000; i++) seeded(i + 1, () => {
    const [p, o, m, t] = setup(inside, i);
    for (let g = 0; g < 900 && !m.finished; g++) {
      const choices = {...m.detailed, ...t}, f = inside.pointFactors(p, o, m, choices), side = m.server === 0 ? 1 : -1;
      const total = inside.SERVE_BASE + side * Object.values(f).reduce((a, b) => a + b, 0);
      worst = Math.max(worst, Math.abs(total - inside.pointProbability(p, o, m, choices))); points++;
      inside.playPointResolved(p, o, m, t);
    }
  });
  assert.ok(points > 100000, `${points} points`); assert.ok(worst < 1e-12, `écart maximal ${worst}`);
});

test('1 000 matchs identiques avec et sans compteurs, hasard compris', async () => {
  const old = await beforeLot8();
  const play = M => Array.from({length: 1000}, (_, i) => seeded(i + 1, () => {
    const [p, o, m, t] = setup(M, i); M.finishMatchSafely(p, o, m, t);
    const {report, id, startedAt, lastPoint, ...rest} = m; return JSON.stringify([rest, o.adaptation, Math.random()]);
  }));
  assert.deepEqual(play(E), play(old));
});

test('1 000 matchs : le bilan enregistré et l’écran reprennent exactement les compteurs du moteur', () => {
  for (let i = 0; i < 1000; i++) seeded(i + 1, () => {
    const [p, o, m, t] = setup(E, i), sums = E.FACTORS.map(() => 0); let n = 0, won = 0, serve = 0;
    while (!m.finished) {
      const before = m.pointTotals[0], server = m.server, second = {...m.report}.points || 0, f = E.pointFactors(p, o, m, {...m.detailed, ...t});
      E.playPointResolved(p, o, m, t); won += m.pointTotals[0] - before; if (server === 0) serve++;
      if (m.report.points > second) { n++; E.FACTORS.forEach((k, j) => { sums[j] += f[k]; }); }
    }
    const r = buildReport(m, condition(p), condition(p)), win = m.winner === 0;
    assert.deepEqual(r.f, sums.map(x => Math.round(x / n * 1e4)));
    assert.equal(r.s[0] + r.r[0], won); assert.equal(won, m.pointTotals[0]); assert.equal(r.s[1], serve); assert.equal(r.s[1] + r.r[1], m.pointTotals[0] + m.pointTotals[1]);
    assert.equal(r.n + r.d[0] + r.d[1], m.pointTotals[0] + m.pointTotals[1], 'chaque point est soit expliqué, soit une double faute');
    const html = detailReport({report: r, win, surface: m.surface});
    assert.ok(html.includes(`(${r.s[0]} sur ${r.s[1]})`) && html.includes(`(${r.r[0]} sur ${r.r[1]})`));
    const level = `${r.f[0] >= 5 ? '+' : r.f[0] <= -5 ? '−' : ''}${(Math.abs(r.f[0]) / 100).toFixed(1).replace('.', ',')}`;
    assert.ok(html.includes(`<span>Niveau</span><b${Math.abs(r.f[0]) >= 5 ? ` class="${r.f[0] > 0 ? 'win' : 'loss'}"` : ''}>${level}</b>`));
  });
});

test('Conseil : il porte sur la cause la plus coûteuse, et rien n’est inventé sans cause nette', () => {
  const row = (causes, win = false, surface = 'clay') => ({win, surface, report: {f: E.FACTORS.map(k => causes[k] || 0), n: 90, s: [1, 2], r: [1, 2], a: [0, 0], d: [0, 0], e: [1, 1, 1, 1], b: [1, 1, 1, 1], c: [1, 1, 1, 1]}});
  assert.match(shortReport(row({energy: -200, level: -50})).advice, /énergie/); assert.match(shortReport(row({stress: -90})).advice, /repos/);
  assert.match(shortReport(row({surface: -90})).advice, /endurance, régularité et vitesse/); assert.match(shortReport(row({level: -300, energy: -100})).advice, /plus fort/);
  assert.match(shortReport(row({}, true)).advice, /Rien à corriger/); assert.match(shortReport(row({level: 200})).note, /favori/); assert.match(shortReport(row({level: -200}, true)).note, /adversaire était favori/);
  assert.equal(shortReport({win: true}), null); assert.equal(reportHtml({report: {f: 'x'}}), ''); assert.equal(reportHtml(undefined), '');
  assert.doesNotMatch(reportHtml(row({level: '<img src=x>'})), /<img/);
});

test('Parcours : bilan court et « Détail » après le match, relu dans l’historique après rechargement', async () => {
  const s = career('Bilan', 'bilan'), storage = makeStorage({quotaBytes: 5e7, seed: {[KEY]: encodeSave(s)}}), tab = await openTab(storage), {api, document} = tab;
  await seeded(4, async () => {
    const t = api.state.tournaments.find(t => t.week === api.state.week && /Futures 15/.test(t.level)); api.enterTournament(t.id);
    const energy = Math.round(api.state.player.energy), stress = Math.round(api.state.player.stress);
    api.finishMatch(); await new Promise(r => setTimeout(r, 0));
    const ok = [...document.querySelectorAll('.notice button')].find(b => /Confirmer/.test(b.textContent)); ok?.onclick(); await new Promise(r => setTimeout(r, 0));
    if (!api.state.player.history.length) api.completeMatch();
    const row = api.state.player.history[0]; assert.ok(row.report, 'bilan enregistré');
    assert.equal(row.report.b[0], energy); assert.equal(row.report.b[1], stress); assert.deepEqual(row.report.c, condition(api.state.player));
    const card = document.querySelector('.notice .match-report'); assert.ok(card); assert.match(card.textContent, /Conseil :/); assert.ok(card.querySelector('details summary').textContent === 'Détail'); assert.equal(card.querySelector('details').hasAttribute('open'), false);
  });
  const saved = JSON.stringify(api.state.player.history[0].report); api.persist(); tab.stop();
  const again = await openTab(storage); assert.equal(JSON.stringify(again.api.state.player.history[0].report), saved);
  again.api.navigate('stats'); assert.ok(again.document.querySelector('.history-report .match-report')); again.stop();
});

test('Stockage : 30 détails gardés, sauvegarde sous 3,5 Mio après 30 saisons, relecture sans perte', () => {
  const s = career('Long', 'long'), p = s.player, [q, o, m, t] = setup(E, 7); E.finishMatchSafely(q, o, m, t);
  const report = buildReport(m, condition(q), condition(q));
  for (let i = 0; i < 2400; i++) p.history.unshift({date: new Date(1.8e12 + i * 1e7).toISOString(), opponent: s.opponents[i % 500].name, win: i % 2 === 0, surface: 'hard', tournament: 'WTT 250 Lyon', score: '6-4 3-6 7-5', points: i % 40, prize: 900 + i, season: 1 + Math.floor(i / 80), week: 1 + i % 52, round: 32, roundLabel: '1er tour', opponentRanking: 1 + i % 500, report: {...report}});
  keepRecentReports(p.history);
  assert.equal(p.history.filter(h => h.report).length, REPORTS_KEPT); assert.equal(p.history.length, 2400); assert.ok(p.history[29].report && !p.history[30].report);
  const raw = encodeSave(s); assert.ok(raw.length * 2 * 3 < 3.5 * MIB, `${(raw.length * 6 / MIB).toFixed(2)} Mio pour trois copies`);
  assert.deepEqual(decodeSave(raw).player.history, JSON.parse(JSON.stringify(p.history)));
});

test('Un match commencé avant la mise à jour se termine normalement', () => seeded(3, () => {
  const [p, o, m, t] = setup(E, 12); for (let i = 0; i < 20; i++) E.playPointResolved(p, o, m, t);
  delete m.report; E.finishMatchSafely(p, o, m, t); const r = buildReport(m, condition(p), condition(p)); assert.ok(r.n < m.pointTotals[0] + m.pointTotals[1]);
  assert.equal(buildReport({pointTotals: [1, 0]}, [], []), null);
}));
