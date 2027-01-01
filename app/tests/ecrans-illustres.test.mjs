/** Écrans illustrés : accueil, tournois, classement, victoire, fiche joueur, et détails d'interface. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';
import {imageCourt, drapeau, niveau, dessinQualites, ecranVictoire} from '../src/habillage.js';
import {STEPS, STAGES} from '../src/tutorial.js';

const open = async () => { const t = await openTab(makeStorage({seed: {'wtc-v60-career': encodeSave(career('Ecran', 'ecran'))}})); return t; };
const esc = s => String(s).replace(/</g, '&lt;');

test('images : chaque surface a son court, valeurs inconnues acceptées', () => {
  assert.equal(new Set(['hard', 'clay', 'grass', 'indoor'].map(imageCourt)).size, 4);
  assert.equal(imageCourt('inconnue'), imageCourt('hard'));
  assert.equal(drapeau('France'), '🇫🇷'); assert.equal(drapeau('Autre'), '🌍');
  assert.equal(niveau({a: 40, b: 60}), 50); assert.equal(niveau(), 0);
  const d = dessinQualites([['Service', 48], ['Revers', 200], ['Mental', undefined]]); assert.match(d, /aria-label="Service 48/); assert.doesNotMatch(d.replace(/Mental NaN/g, ''), /points="[^"]*NaN/);
});

test('victoire : aucune ligne du résumé ne se perd, rien n’est interprété comme du code', () => {
  const html = ecranVictoire({message: 'VICTOIRE !\nScore : 6-2 6-0\nClassement : #501 → #480 (▲21)\nPoints : +33 (total 40)\nGains : 138 €\nBoutique : +20 pièces\nLigne <b>nouvelle', title: false, opponent: '<i>Hugo', report: '<p>bilan</p>'}, {esc, visage: ''});
  for (const x of ['VICTOIRE !', '6-2 · 6-0', '#501 → #480', 'Points : +33 (total 40)', '+138 €', '+20', 'Ligne &lt;b>nouvelle', '&lt;i>Hugo', '<p>bilan</p>']) assert.ok(html.includes(x), x);
  assert.match(ecranVictoire({message: 'VICTOIRE !', title: true}, {esc, visage: ''}), /TOURNOI GAGNÉ/);
});

test('les écrans s’affichent sans valeur manquante et gardent leurs commandes', async () => {
  const t = await open(), $ = q => t.document.querySelector(q);
  for (const v of ['home', 'tournaments', 'ranking', 'player', 'team', 'settings']) { t.api.navigate(v); assert.doesNotMatch($('#content').textContent, /undefined|NaN|\[object/, v); }
  t.api.navigate('home'); assert.ok($('.carte-joueur')); assert.ok($('.carte-match .hero-cta button')); assert.ok($('#advanceDay'));
  t.api.navigate('tournaments'); assert.ok($('#weekNext')); assert.equal(t.document.querySelectorAll('[data-filter]').length, 7); assert.ok($('.defend'));
  t.api.navigate('ranking'); assert.equal(t.document.querySelectorAll('.marche').length, 3); assert.equal(t.document.querySelectorAll('[data-rank]').length, 6); assert.ok($('#rankSearch')); assert.ok($('.defend'));
  t.api.navigate('player'); assert.ok($('.dessin-qualites')); assert.ok($('#ameliorer [data-upgrade]')); assert.ok($('[data-vers="ameliorer"]'));
  t.api.navigate('team'); assert.match($('.weeks legend').textContent, /semaines/);
});

test('« Restaurer avant-import » n’apparaît que s’il y a une copie', async () => {
  const t = await open(); t.api.navigate('settings');
  const b = [...t.document.querySelectorAll('#content [data-restore-preimport]')]; assert.ok(b.length); assert.ok(b.every(x => x.hidden));
  t.window.localStorage?.setItem?.(t.api.preImportKey, 'x'); globalThis.localStorage.setItem(t.api.preImportKey, 'x'); t.api.navigate('settings');
  assert.ok([...t.document.querySelectorAll('#content [data-restore-preimport]')].every(x => !x.hidden));
});

test('le guide vouvoie, comme le reste du jeu ; le nouveau fichier marche hors ligne', () => {
  const i = {first: 'Alex', rank: 501, busy: false, result: {won: true, games: [6, 4]}, point: 0};
  for (const t of [...STAGES, ...STEPS.flatMap(s => [s.text(i), s.text({...i, busy: true, point: 1, result: {won: false, games: [4, 6]}})])]) assert.doesNotMatch(t.replace(/<[^>]+>/g, ''), /(^|[\s«(])(tu|te|toi|ton|ta|tes|t’\S+)(?=[\s.,!?»]|$)/i);
  assert.match(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), /'\.\/src\/habillage\.js'/);
});
