/** Suite de l'audit : set gagné annoncé, causerie hors du match, journal du circuit, bonus d'un sponsor terminé. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {open, constant, at} from './helpers/lot2.mjs';
import {career} from './helpers/browser.mjs';
import * as E from '../src/engine.js';
import {flashLabelForPoint} from '../src/match-screen.js';

const seeded = g => () => { g = g * 1103515245 + 12345 & 0x7fffffff; return g / 0x80000000; };
const joueurs = () => { const s = career('Ana', 'ana'), o = s.opponents[0]; o.attrs = {...s.player.attrs}; o.energy = s.player.energy = 100; return [s.player, o]; };
test('chaque set gagné affiche « SET ! », chaque set perdu « SET PERDU », tie-break et break compris', () => {
  const vus = {tie: 0, autre: 0, perdu: 0}; const r = Math.random;
  try { for (let g = 1; g <= 90; g++) { Math.random = seeded(g); const [p, o] = joueurs(), m = E.createMatch(p, o, {id: 't', name: 'T', surface: 'hard', bestOf: 3}); m.setsToWin = 2;
    while (!m.finished) { const n = m.sets.length, tie = m.sets.at(-1).tie; E.playPointResolved(p, o, m); if (m.finished || m.sets.length === n) continue;
      const mot = flashLabelForPoint(m.lastPoint, m); if (m.lastPoint.winner === 0) { assert.equal(mot, 'SET !'); vus[tie ? 'tie' : 'autre']++; } else { assert.equal(mot, 'SET PERDU'); vus.perdu++; } } }
  } finally { Math.random = r; }
  assert.ok(vus.tie > 0 && vus.autre > 0 && vus.perdu > 0, JSON.stringify(vus));
});
test('tie-break : le bandeau annonce la balle de set, des deux côtés', () => {
  const [p, o] = joueurs(), m = E.createMatch(p, o, {id: 't', name: 'T', surface: 'hard'}); m.setsToWin = 2;
  const dit = pts => { Object.assign(m.sets[0], {games: [6, 6], tie: true, tiePoints: pts}); const s = E.pointSituation(m); return [s.label, s.against, s.type]; };
  assert.deepEqual(dit([6, 4]), ['BALLE DE SET · TIE-BREAK', false, 'tie-break']); assert.deepEqual(dit([4, 6]), ['BALLE DE SET ADVERSE · TIE-BREAK', true, 'tie-break']);
  assert.deepEqual(dit([6, 6]), ['TIE-BREAK · 6–6', false, 'tie-break']);
});
test('journal du circuit : plus de « journée de préparation », même dans une ancienne sauvegarde', async () => {
  const vieux = {date: 'S1 · S1', text: 'Journée de préparation : récupération et évolution de la forme du circuit.'};
  const tab = await open(s => { s.events = [...Array(20).fill(vieux), {date: 'S1 · S1', text: 'Vraie nouvelle'}]; }), {api} = tab;
  api.navigate('news'); const t = tab.document.querySelector('#content').textContent; assert.match(t, /Vraie nouvelle/); assert.doesNotMatch(t, /Journée de préparation/);
  api.state.events = []; api.advanceWeek(); assert.ok(api.state.events.length); assert.ok(api.state.events.every(e => !/Journée de préparation/.test(e.text))); tab.stop();
});
test('bonus « Visibilité sponsor » : seulement pendant le contrat', () => {
  for (const [reste, attendu] of [[0, 0], [1, 1], [5, 1]]) { const s = at(career('Ana', 'ana'), 1, 10); s.financeLedger = []; s.player.sponsorContract = {name: 'Apex', weekly: 100, remainingWeeks: reste, nextPaymentDayIndex: s.dayIndex};
    const suite = [.05, .95]; let i = 0; const r = Math.random; s.opponents = []; Math.random = () => suite[i++] ?? .5; try { E.closeWeek(s, 10, 1); } finally { Math.random = r; }
    assert.equal(s.financeLedger.filter(x => x.type === 'Bonus sponsor').length, attendu, `reste ${reste}`); }
});
