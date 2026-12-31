import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SUJETS, carteAide, menuAide, sujetAide} from '../src/aide.js';
import {statusAdvice, playerStatus} from '../src/career-status.js';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const texte = id => SUJETS.find(s => s.id === id).points.flat().join(' ');

test('aide : carte dans les Options, menu complet, guide relançable, hors ligne', () => {
  const app = read('src/app.js');
  assert.match(app, /shell\('Options'[^`]*`\$\{carteAide\(\)\}/); assert.match(app, /closest\('#openAide'\)\)\{ouvrirAide\(\{guide:\(\)=>tutorial\.menu\(\)\}\)/);
  assert.match(carteAide(), /id="openAide"/); assert.match(menuAide(), /data-aide="guide"/); assert.match(menuAide(), /data-aide="fermer"/);
  for (const s of SUJETS) { assert.ok(menuAide().includes(`data-aide="${s.id}"`)); assert.doesNotMatch(sujetAide(s), /undefined|NaN/); assert.ok(s.points.length >= 3); }
  assert.match(read('sw.js'), /\.\/src\/aide\.js/); assert.doesNotMatch(read('src/aide.js'), /https?:|localStorage|setItem/);
});
test('aide : les règles écrites sont celles du moteur', () => {
  const m = read('src/engine.js');
  assert.match(m, /games\[winner\]>=6 && s\.games\[winner\]-s\.games\[loser\]>=2/); assert.match(texte('regles'), /6 jeux gagne le set, avec 2 jeux/);
  assert.match(m, /key:'majeur'[^}]*bestOf:5/); assert.match(texte('regles'), /gagner 2 sets\. Dans un Majeur, il en faut 3/);
  assert.match(m, /week - 52/); assert.match(texte('classement'), /un an/);
  assert.match(read('src/app.js'), /energyGain=d===1\?16/); assert.match(texte('energie'), /16 %/);
  assert.match(statusAdvice({energy: 59, stress: 20}), /Reposez-vous/); assert.doesNotMatch(statusAdvice({energy: 60, stress: 20}), /avant de jouer/);
  assert.match(playerStatus({stress: 51})[1].effect, /perdre des points/);
});
