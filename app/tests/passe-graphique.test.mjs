/** Passe graphique : ce qui a été corrigé à l'œil ne doit pas revenir. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';
import {ecranVictoire} from '../src/habillage.js';
const css = readFileSync(new URL('../cartoon.css', import.meta.url), 'utf8');

test('historique : chaque set reste entier, le texte du résultat est inchangé', async () => {
  const s = career('Vue', 'vue');
  s.player.history = [{win: true, opponent: 'Theo Morin', tournament: 'WTT 500', round: 1, score: '6-4, 7-6', points: 0, prize: 10, season: 1, surface: 'hard'}];
  const t = await openTab(makeStorage({seed: {'wtc-v60-career': encodeSave(s)}})); t.api.navigate('stats');
  const e = t.document.querySelector('.score-entier'); assert.equal(e.textContent, '6-4, 7-6'); assert.equal(e.querySelectorAll('i').length, 2);
  assert.equal(t.document.querySelector('.history-line>b').className, 'win');
});
test('victoire : la pièce est dessinée, pas un emoji invisible sur le jaune', () => {
  const h = ecranVictoire({message: 'VICTOIRE !\nScore : 6-4 6-2\nGains : 10 €\nBoutique : +20 pièces'}, {esc: x => String(x), visage: ''});
  assert.match(h, /<svg class="piece/); assert.doesNotMatch(h, /🪙/);
});
test('aucun choix n’a l’air déjà fait à l’entraînement ni en interview', () => {
  assert.match(css, /\.train-row button:not\(:disabled\)\{background:#fff!important\}/); assert.match(css, /\.press-taps button:not\(:disabled\)\{background:#fff!important\}/);
});
