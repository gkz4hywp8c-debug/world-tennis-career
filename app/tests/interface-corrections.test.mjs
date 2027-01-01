/** Corrections d'interface : défilement, bandeau de victoire, annonce de la semaine, conseil du bilan, couleurs, match en paysage. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';
import {FACTORS} from '../src/engine.js';
import {shortReport} from '../src/match-report.js';

const css = readFileSync(new URL('../cartoon.css', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const open = () => openTab(makeStorage({seed: {'wtc-v60-career': encodeSave(career('Ecran', 'ecran'))}}));
const row = (causes, win) => ({win, surface: 'hard', report: {f: FACTORS.map(k => causes[k] || 0), n: 100, s: [1, 2], r: [1, 2], a: [0, 0], d: [0, 0], e: [0, 0, 0, 0], b: [0, 0, 0, 0], c: [0, 0, 0, 0]}});

test('changer de page remonte aussi le document (paysage et ordinateur)', () => {
  assert.match(app, /function navigate\(v\)\{[\s\S]{0,700}window\.scrollTo\?\.\(0,0\)/);
});

test('le bandeau de victoire ne s’affiche que sur l’accueil', async () => {
  const t = await open();
  t.api.state.lastMatchCelebration = {opponent: 'Hugo', score: '6-2 6-0', tournament: 'T', title: false};
  t.api.navigate('home'); assert.ok(t.document.querySelector('.match-celebration'));
  for (const v of ['tournaments', 'training', 'team', 'settings']) { t.api.navigate(v); assert.equal(t.document.querySelector('.match-celebration'), null, v); }
});

test('après une victoire, le conseil ne propose jamais un tournoi plus facile', () => {
  for (const k of ['level', 'form', 'confidence', 'results', 'tactics']) {
    assert.doesNotMatch(shortReport(row({[k]: -300}, true)).advice, /plus accessible|convenait mal|était plus fort/, k);
    assert.notEqual(shortReport(row({[k]: -300}, true)).advice, shortReport(row({[k]: -300}, false)).advice, k);
  }
});

test('annonce de la semaine courte, résultat ouvert en haut', () => {
  assert.doesNotMatch(app, /Consultez le calendrier pour choisir votre tournoi/);
  assert.match(app, /focus\(\{preventScroll:true\}\);box\.scrollTop=0/);
});

test('flèches du classement et « ··· » lisibles sur fond clair', () => {
  const light = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const cls of ['i.up', 'i.down']) { const c = css.match(new RegExp(`\\.rk\\.you ${cls.replace('.', '\\.')}\\{color:(#[0-9a-f]{6})`))[1]; for (const bg of ['#ffffff', '#eafbb0']) assert.ok(ratio(c, bg) >= 4.5, `${cls} sur ${bg}`); }
  assert.match(css, /\.list-gap\{color:var\(--mute\)\}/);
});

test('match en paysage sur téléphone : court plein écran et alerte de sauvegarde conservée', () => {
  const bloc = css.slice(css.indexOf('@media(orientation:landscape) and (max-height:500px)'));
  assert.match(bloc, /\.match-court-wrap\{position:absolute!important;inset:0!important/); assert.match(bloc, /#saveStatus\{position:fixed!important/);
});
