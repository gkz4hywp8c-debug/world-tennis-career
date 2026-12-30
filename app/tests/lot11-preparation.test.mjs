/** Lot 11 — avertissement de qualifications (T7) et mentions légales (B12). */
import test from 'node:test'; import assert from 'node:assert/strict';
import './helpers/tab-loader.mjs'; import {career, makeStorage, openTab, seeded} from './helpers/browser.mjs'; import {encodeSave} from '../src/save-codec.js'; import * as E from '../src/engine.js';
test('T7 — l’avertissement dit vrai : même réponse que le tableau, pour chaque catégorie et chaque rang', () => {
  const s = seeded(1, () => career('A', 'a')); let yes = 0;
  for (const level of new Set(s.tournaments.filter(t => t.category === 'tour').map(t => t.level))) { const t = s.tournaments.find(x => x.level === level);
    for (const r of [1, 30, 60, 100, 120, 121, 151, 152, 153, 168, 169, 172, 200, 201, 220, 320, 340, 341, 400, 501]) { const quali = seeded(r, () => E.createTournamentDraw(t, s.player, s.opponents, r)).entry === 'Qualifications'; assert.equal(E.needsQualifying(t, r), quali, `${level} #${r}`); yes += quali; } }
  assert.ok(yes > 10);
});
test('T7 — le calendrier prévient, seulement quand il le faut', async () => {
  const s = seeded(2, () => career('A', 'a')); s.player.pointHistory = E.defendingPointHistory(100, 0); s.player.points = 100; E.rankPlayers(s.player, s.opponents, 0);
  const {api, document, stop} = await openTab(makeStorage({quotaBytes: 5e7, seed: {'wtc-v60-career': encodeSave(s)}})); const seen = new Set();
  for (let w = 1; w <= 20; w++) { api.state.week = w; api.navigate('tournaments'); for (const row of document.querySelectorAll('.tournament')) { const t = api.state.tournaments.find(x => x.id === row.querySelector('[data-enter]').dataset.enter), note = !!row.querySelector('.quali-note'); assert.equal(note, E.needsQualifying(t, api.state.player.ranking)); seen.add(note); } }
  assert.ok(seen.has(false)); stop();
});
test('B12 — aucune mention à trous à l’écran', async () => {
  const {api, document, stop} = await openTab(makeStorage({quotaBytes: 5e7, seed: {'wtc-v60-career': encodeSave(career('A', 'a'))}})); api.navigate('legal'); const text = document.querySelector('#content').textContent;
  assert.doesNotMatch(text, /\[|undefined|\$\{/); for (const w of ['Éditeur', 'Contact', 'GitHub, Inc.', 'confidentialité']) assert.match(text, new RegExp(w)); assert.equal(document.querySelector('.legal-block a').getAttribute('rel'), 'noopener'); stop();
});
