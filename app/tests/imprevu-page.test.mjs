/** Le second message « IMPRÉVU » reste dans la page qui l'a annoncé et n'efface rien ailleurs. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';
const open = () => openTab(makeStorage({seed: {'wtc-v60-career': encodeSave(career('Page', 'page'))}}));
const attendre = ms => new Promise(r => setTimeout(r, ms));
const semaine = 'Nouvelle semaine !\nSemaine 3\nIMPRÉVU : Invitation — essai\n2 tournois à choisir';

test('dans sa page, l’imprévu suit le message de semaine', async () => {
  const a = await open(); globalThis.alert(semaine); assert.doesNotMatch(a.document.querySelector('.game-toast').textContent, /IMPRÉVU/);
  await attendre(3100); assert.match(a.document.querySelector('.game-toast').textContent, /IMPRÉVU/);
});
test('une autre page ouverte entre-temps garde son propre message', async () => {
  await open(); globalThis.alert(semaine);
  const b = await open(); globalThis.alert('Repos appliqué'); await attendre(2500);
  globalThis.alert('Repos appliqué'); await attendre(800);
  assert.equal(b.document.querySelector('.game-toast')?.textContent, 'Repos appliqué');
});
