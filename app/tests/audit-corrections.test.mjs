/** Audit de janvier 2027 : blessures, voyages, repos qui finit la semaine, points à défendre, stress et revenus affichés. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {open, clear, rest, tick, constant, at} from './helpers/lot2.mjs';
import * as E from '../src/engine.js';
import * as C from '../src/career-status.js';

const KINE = {role: 'physio', name: 'K', level: 'Local', rating: 3, weeklyCost: 10, totalWeeks: 8, remainingWeeks: 8, prepaid: 0};
const calme = s => { s.player.energy = 100; s.player.fatigueLoad = 0; s.player.stress = 10; s.player.money = 1e5; };

test('une blessure soignée par le kiné disparaît : jamais « encore 0 jour »', async () => {
  const tab = await open(s => { calme(s); s.player.injury = {type: 'Contracture', days: 8, severity: 'Légère'}; s.player.staff = {physio: KINE}; }), {api} = tab;
  constant(.99, () => api.advanceWeek()); clear(tab); assert.equal(api.state.player.injury, null);
  api.navigate('training'); assert.doesNotMatch(tab.document.querySelector('#content').textContent, /Blessé/);
});
test('un blessé en pleine énergie peut se reposer, et guérit', async () => {
  const tab = await open(s => { calme(s); s.player.injury = {type: 'Contracture', days: 3, severity: 'Légère'}; }), {api} = tab;
  api.navigate('training'); assert.equal(tab.document.querySelector('[data-rest="3"]').disabled, false);
  constant(.99, () => rest(tab, 3)); assert.match(tab.texts(), /blessure est guérie/); assert.equal(api.state.player.injury, null);
  clear(tab); Object.assign(api.state.player, {energy: 100, fatigueLoad: 0, stress: 10}); api.navigate('training'); assert.equal(tab.document.querySelector('[data-rest="3"]').disabled, true);
});
test('voyages : tous les pays du calendrier ont une région, l’Europe reste l’Europe', () => {
  for (const c of ['Autriche', 'Pays-Bas', 'Monaco', 'Suède', 'Russie', 'Belgique', 'Suisse']) assert.equal(E.travelDistanceBetween('France', c), 6, c);
  assert.equal(E.travelDistanceBetween('Chine', 'Japon'), 6); for (const c of ['Chine', 'Émirats', 'Argentine', 'Australie', 'Canada']) assert.equal(E.travelDistanceBetween('France', c), 12, c);
});
for (const fini of ['repos', 'semaine']) test(`fin de semaine par ${fini} : offre de sponsor, historique, salaire et imprévu, une seule fois`, async () => {
  const tab = await open(s => { calme(s); at(s, 1, 10); s.player.energy = 20; s.player.sponsorContract = {name: 'Apex', weekly: 100, remainingWeeks: 5, tier: 'x', nextPaymentDayIndex: s.dayIndex + 7}; s.player.staff = {physio: KINE}; s.sponsorOfferWithdrawn = true; s.weeklyHistory = []; s.randomEvents = []; s.financeLedger = []; }), {api} = tab;
  let n = 0; const r = Math.random; Math.random = () => .1;
  try { if (fini === 'repos') for (const d of [3, 3, 1]) { rest(tab, d); n++; if (n < 3) clear(tab); } else api.advanceWeek(); } finally { Math.random = r; }
  const s = api.state; assert.equal(s.week, 11); assert.equal(s.sponsorOfferWithdrawn, false);
  assert.deepEqual(s.weeklyHistory.map(w => [w.season, w.week]), [[1, 10]]); assert.equal(s.randomEvents.length, 1); if (fini === 'repos') assert.match(tab.texts(), /IMPRÉVU/);
  for (const type of ['Paiement sponsor hebdomadaire', 'Salaire équipe']) assert.equal(s.financeLedger.filter(x => x.type === type).length, 1, type);
});
test('un repos à l’intérieur de la semaine ne la termine pas', async () => {
  const tab = await open(s => { calme(s); at(s, 1, 10); s.player.energy = 20; s.weeklyHistory = []; s.sponsorOfferWithdrawn = true; }); rest(tab, 3); await tick();
  assert.equal(tab.api.state.week, 10); assert.equal(tab.api.state.weeklyHistory.length, 0); assert.equal(tab.api.state.sponsorOfferWithdrawn, true);
});
test('points à défendre : la perte annoncée est celle du classement, même avec 19 résultats comptés', () => {
  const avant = E.rules.best;
  try { for (const best of [undefined, 19]) { if (best) E.rules.best = best; else delete E.rules.best;
    for (let g = 1; g < 40; g++) { const p = {pointHistory: Array.from({length: g}, (_, i) => ({dayIndex: 400 + i * 9 % 364, points: 1 + i * 37 % 90}))};
      for (const d of [763, 780, 801]) { const {list, total} = C.pointsToDefend(p, d), now = E.rankingPoints(p, d); assert.equal(now - total, E.rankingPoints(p, d + 28)); assert.ok(list.every(w => w.points >= 0)); } } }
  } finally { if (avant) E.rules.best = avant; else delete E.rules.best; }
});
test('revenus et stress affichés : ce que le jeu fait vraiment', async () => {
  const tab = await open(s => { calme(s); s.player.stress = 70; s.player.sponsorContract = {name: 'Apex', weekly: 1000, remainingWeeks: 5, tier: 'x', nextPaymentDayIndex: s.dayIndex + 7}; s.player.staff = {agent: {...KINE, role: 'agent', rating: 5}}; }), {api, document} = tab;
  const texte = () => document.querySelector('#content').textContent.replace(/\s/g, ' ');
  api.navigate('team'); assert.match(texte(), /Revenus \/ sem ?1 500 €/); assert.match(texte(), /500 € grâce à votre agent/);
  api.navigate('home'); const nouvelles = !!E.rules.mental; assert.equal(/Il ne baisse pas tout seul/.test(texte()), !nouvelles); assert.equal(/vers 20 avec les jours/.test(texte()), nouvelles);
  constant(.99, () => api.advanceWeek()); assert.equal(api.state.financeLedger.find(x => x.type === 'Paiement sponsor hebdomadaire').amount, 1500);
  api.state.player.staff.agent.suspended = true; api.navigate('team'); assert.match(texte(), /Revenus \/ sem ?1 000 €/); tab.stop();
});
