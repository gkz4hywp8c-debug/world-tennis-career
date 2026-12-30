/** V10.5.7 — écrans : match/tournoi gagné, tournoi en cours, classement, notifications, état affiché. */
import './helpers/tab-loader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStorage, openTab, career} from './helpers/browser.mjs';
import {encodeSave} from '../src/save-codec.js';

const K = 'wtc-v60-career';
const open = async () => { const storage = makeStorage({seed: {[K]: encodeSave(career('Ecran', 'ecran'))}}); return {storage, ...await openTab(storage)}; };
const start = t => { const e = t.api.state.tournaments.find(x => x.week === t.api.state.week && /Futures/.test(x.level)); t.api.enterTournament(e.id); if (!t.api.match) t.api.startNextTournamentMatch(); t.stop(); return e; };
const finish = (t, win = true) => { const m = t.api.match; m.finished = true; m.winner = win ? 0 : 1; m.sets = [0, 1].map(() => ({games: win ? [6, 4] : [4, 6], points: [0, 0], tie: false, tiePoints: [0, 0]})); t.stop(); t.api.completeMatch(); t.stop(); };
const badge = t => t.document.querySelector('.result-badge')?.textContent;
const next = t => { t.document.querySelector('.result-continue').click(); if (!t.api.match || t.api.match.finished) t.api.startNextTournamentMatch(); t.stop(); };

test('MATCH GAGNÉ à chaque tour, TOURNOI GAGNÉ seulement après la finale', async () => {
  const t = await open(), event = start(t);
  let matches = 0;
  for (;;) {
    finish(t); matches++;
    if (!t.api.state.activeTournament) break;
    assert.equal(badge(t), 'MATCH GAGNÉ');
    assert.equal(t.document.querySelector('.notice-title'), null);
    assert.ok(!t.api.state.lastMatchCelebration.title);
    next(t);
    assert.ok(matches < 12);
  }
  assert.equal(badge(t), 'TOURNOI GAGNÉ');
  assert.match(t.document.querySelector('.notice').textContent, /Points : \+\d+/);
  t.document.querySelector('.result-continue').click(); t.stop();
  t.api.navigate('home');
  assert.ok(t.document.querySelector('.match-celebration').textContent.includes(`TOURNOI GAGNÉ · ${event.name}`));
  assert.equal(t.api.state.player.stats.titles, 1);
});

test('défaite : MATCH PERDU', async () => {
  const t = await open(); start(t); finish(t, false);
  assert.equal(badge(t), 'MATCH PERDU');
});

test('Tournoi en cours : adversaire, tour et enjeu affichés, sans rien changer au tableau', async () => {
  const t = await open(); start(t);
  while (t.api.state.activeTournament.qualMatchesLeft > 0) { finish(t); next(t); }
  finish(t); t.document.querySelector('.result-continue').click(); t.stop();
  const at = t.api.state.activeTournament, before = JSON.stringify(at), random = Math.random;
  Math.random = () => { throw new Error('tirage au sort pendant l’affichage'); };
  try { t.api.navigate('match'); } finally { Math.random = random; }
  assert.equal(JSON.stringify(at), before);
  const panel = t.document.querySelector('.tour-now'), duel = at.draw.bracket.find(m => m.players.includes('ecran'));
  const opponent = t.api.state.opponents.find(o => o.id === duel.players.find(id => id !== 'ecran'));
  assert.ok(panel.textContent.includes(opponent.name));
  assert.equal(panel.querySelector('.tag').textContent, t.document.querySelector('.bracket-path header .tag').textContent);
  t.document.querySelector('#startNextMatch').click(); t.stop();
  assert.equal(t.api.currentOpponent.id, opponent.id);
});

test('classement : filtres, recherche et « Me retrouver »', async () => {
  const t = await open(), s = t.api.state, rows = () => [...t.document.querySelectorAll('#rankList .rk')];
  const rival = s.opponents[200];
  s.rivalries[rival.id] = {name: rival.name, played: 1, wins: 1, losses: 0, meetings: [{win: true, score: '6-4 6-4', tournament: 'T'}]};
  t.api.navigate('ranking');
  const click = f => t.document.querySelector(`[data-rank=${f}]`).click();
  click('rivals');
  assert.equal(rows().length, 2);
  assert.ok(rows()[0].textContent.includes(rival.name));
  click('young');
  const ages = new Map(s.opponents.map(o => [o.name, o.age]));
  assert.ok(rows().length > 10 && rows().length <= 100);
  assert.ok(rows().filter(r => !r.classList.contains('you')).every(r => [...ages].some(([n, a]) => a <= 21 && r.textContent.includes(n))));
  click('top');
  assert.equal(t.document.querySelector('#rankList .rk.you'), null);
  t.document.querySelector('[data-find-me]').click();
  assert.ok(t.document.querySelector('#rankList .rk.you').classList.contains('found'));
  assert.ok(t.document.querySelector('[data-rank=me]').classList.contains('on'));
  t.api.navigate('race');
  t.document.querySelector('[data-find-me]').click();
  assert.ok(t.document.querySelector('.race-full .you').classList.contains('found'));
});

test('état affiché après un rafraîchissement : « copie de secours seule » n’est plus remplacé par « indisponible »', async () => {
  const t = await open();
  t.storage.failSet = k => k === K;
  t.api.state.player.money++; t.api.refresh();
  assert.equal(t.api.saveStatus, 'backup');
  assert.match(t.document.querySelector('#saveStatus').textContent, /Copie de secours seule/);
  t.storage.failSet = null;
  t.api.state.player.money++; t.api.refresh();
  assert.equal(t.document.querySelector('#saveStatus').textContent, 'Sauvegardé');
});

test('une action = une seule sauvegarde ; état inchangé = aucune écriture ; toute modification est écrite', async () => {
  const t = await open(), writes = () => t.storage.ops.filter(o => o[1] === K).length;
  t.api.advanceWeek(); t.api.advanceWeek();
  let n = writes();
  t.api.advanceWeek();
  assert.equal(writes() - n, 1);
  t.api.refresh(); n = writes();
  assert.equal(t.api.persist(), true);
  assert.equal(writes(), n);
  t.api.state.player.money += 1;
  assert.equal(t.api.persist(), true);
  assert.equal(writes(), n + 1);
});

test('notification : au-dessus du disque Match et de la barre d’actions', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.game-toast\{[^}]*bottom:calc\(110px \+ env\(safe-area-inset-bottom/);
  assert.match(css, /body\.view-match \.game-toast\{bottom:calc\(176px \+ env\(safe-area-inset-bottom/);
});
