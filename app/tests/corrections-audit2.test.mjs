/** Deuxième audit d'interface : chaque bug corrigé a son contrôle. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';

const css = readFileSync(new URL('../cartoon.css', import.meta.url), 'utf8');
const open = async change => {
  const s = career('Audit', 'audit'); change?.(s.player, s);
  const t = await openTab(makeStorage({seed: {'wtc-v60-career': encodeSave(s)}}));
  return Object.assign(t, {$: q => t.document.querySelector(q), $$: q => [...t.document.querySelectorAll(q)], go: v => t.api.navigate(v)});
};
const blesse = p => { p.injury = {type: 'Contracture', days: 9, severity: 'Légère'}; };
const clic = (t, q) => t.$(q).dispatchEvent(new t.window.Event('click', {bubbles: true}));

test('accueil : « Jouer » disparaît quand l’inscription serait refusée, avec la raison et une issue', async () => {
  const cas = [
    [p => { blesse(p); p.energy = 60; }, /blessé : encore 9 jours/, /Se reposer/],
    [p => { blesse(p); p.energy = 100; p.fatigueLoad = 0; }, /blessé/, /Se reposer/], // un blessé peut toujours se reposer
    [p => { p.energy = 12; }, /Énergie trop basse/, /Se reposer/],
    [p => { p.money = 0; }, /Déplacement trop cher/, /Voir les tournois/]
  ];
  for (const [change, raison, issue] of cas) {
    const t = await open(change); t.go('home');
    assert.equal(t.$('.carte-match [data-enter]'), null);
    assert.match(t.$('.blocage').textContent, raison);
    assert.match(t.$('.carte-match .cta-play').textContent, issue);
    assert.equal(t.$$('#advanceDay').length, 1);
  }
  const t = await open(); t.go('home');
  assert.ok(t.$('.carte-match [data-enter]')); assert.equal(t.$('.blocage'), null);
});

test('blessé : l’entraînement de préparation est refusé, le repos reste possible', async () => {
  const t = await open(blesse); t.go('tournaments');
  assert.ok(t.$('[data-prep="training"]').disabled); assert.ok(!t.$('[data-prep="rest"]').disabled);
  const avant = JSON.stringify(t.api.state.player.attrs);
  t.$('[data-prep="training"]').onclick();
  assert.equal(JSON.stringify(t.api.state.player.attrs), avant); assert.ok(!t.api.state.preMatchPrep);
  const ok = await open(); ok.go('tournaments'); assert.ok(!ok.$('[data-prep="training"]').disabled);
});

test('classement : podium seulement quand il sert, jamais de doublon', async () => {
  const t = await open(); t.go('ranking');
  const podium = () => !t.$('.podium-monde').hidden;
  const saisir = v => { const c = t.$('#rankSearch'); c.value = v; c.dispatchEvent(new t.window.Event('input', {bubbles: true})); };
  for (const [f, vu] of [['top', true], ['hundred', true], ['movers', false], ['rivals', false], ['young', false], ['me', true]]) {
    clic(t, `[data-rank="${f}"]`); assert.equal(podium(), vu, f);
    assert.ok(t.$$('#rankList .podium').every(r => r.classList.contains('sur-podium') === vu), f);
  }
  saisir('a'); assert.equal(podium(), false); assert.ok(t.$$('#rankList .rk').length); assert.equal(t.$$('#rankList .sur-podium').length, 0);
  saisir(''); assert.equal(podium(), true);
});

test('textes : qualités, réglages en français, titres par équipes, euro insécable', async () => {
  const t = await open(p => { p.money = 2507350; p.trophyHistory = [{id: 't1', tournament: 'Alliance Cup', level: 'Compétition par équipes', season: 1, surface: 'hard'}]; });
  t.go('player');
  assert.ok(t.$('#ameliorer .fine').textContent.includes(t.$('.no-effect').textContent));
  assert.match(t.$('.profile-numbers').textContent, /\+ 1 par équipes/);
  t.go('honors'); assert.match(t.$('#content').textContent, /Titres remportés\d+\+ 1 par équipes/);
  t.go('settings'); for (const b of t.$$('[data-feedback-setting]')) assert.doesNotMatch(b.textContent, /\b(on|off)\b/i);
  t.go('team'); assert.match(t.$('.finance-strip b').textContent, /350\u00a0€$/);
  const u = await open(); u.go('player'); assert.equal(u.$('.plus-equipe'), null);
});

test('couleurs : moments marquants et courbe lisibles', () => {
  assert.match(css, /\.career-moment b\{color:var\(--k\)\}/);
  assert.match(css, /\.rk-hero polyline\{stroke:var\(--k\)/);
});

test('semaine avec imprévu : deux messages courts, l’un après l’autre', async () => {
  const t = await open(); t.go('tournaments');
  t.window.alert('Nouvelle semaine !\nSemaine 2 · Classement #501\nIMPRÉVU : Alerte — Une gêne.\n2 tournois à choisir');
  const toast = () => t.$('.game-toast');
  assert.match(toast().textContent, /Semaine 2/); assert.match(toast().textContent, /2 tournois/); assert.doesNotMatch(toast().textContent, /IMPRÉVU/);
  await new Promise(r => setTimeout(r, 3100));
  assert.equal(t.$$('.game-toast').length, 1); assert.equal(toast().textContent, 'IMPRÉVU : Alerte — Une gêne.'); assert.ok(toast().classList.contains('semaine'));
});
