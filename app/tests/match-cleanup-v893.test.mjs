import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makePlayer, makeOpponent, createMatch, playPoint } from '../src/engine.js';
import { renderMatchScreen } from '../src/match-screen.js';

const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const screen = readFileSync(new URL('../src/match-screen.js', import.meta.url), 'utf8');
const args = (match, pointAnimating=false) => ({match,playerName:match.playerName,playerRanking:42,opponentName:match.opponentName,opponentRanking:61,tournament:'Tournoi test',surface:'Dur',round:'1er tour',pointAnimating});

test('Le rendu Match Concept 3 contient score capsule, plans et un court unique', () => {
  const p=makePlayer(),o=makeOpponent(0),m=createMatch(p,o,'hard',3);
  const html=renderMatchScreen(args(m));
  assert.equal((html.match(/class="match-scoreboard"/g)||[]).length,1);
  assert.equal((html.match(/id="pointCourt"/g)||[]).length,1);
  assert.match(html,/toggleHighlights|Moments forts/);
  assert.match(html,/id="finishMatch"/);
});

test('Le rendu Match ne contient aucun des textes et éléments supprimés', () => {
  const p=makePlayer(),o=makeOpponent(1),m=createMatch(p,o);
  const html=renderMatchScreen(args(m));
  for(const forbidden of ['match-situation','match-opponent-context','match-insights','Points gagnés','Tacticien précis','G point-won','P forced-error','Animation 2D','ADV.','VOUS','data-feedback-setting','match-feedback-icons']) assert.equal(html.includes(forbidden),false,`Élément interdit : ${forbidden}`);
});

test('L’autoplay Match est protégé pendant l’animation', () => {
  assert.match(app,/token!==pointAnimationToken/);
  assert.match(app,/const token=\+\+pointAnimationToken/);
  assert.match(app,/scheduleAutoPoint/);
  assert.match(app,/pointAnimating=true/);
});

test('Après 20 points rapides, chaque rendu conserve score, plans et un court', () => {
  const p=makePlayer({firstName:'Alex',lastName:'Martin'}),o=makeOpponent(3),m=createMatch(p,o,'hard',3);
  for(let i=0;i<20;i++){
    playPoint(p,o,m,{intent:i%2?'balanced':'aggressive',target:i%2?'backhand':'net',serveTarget:'body',returnPlan:'deep'});
    const html=renderMatchScreen(args(m,false));
    assert.equal((html.match(/class="match-scoreboard"/g)||[]).length,1,`Score dupliqué au point ${i+1}`);
    assert.equal((html.match(/id="pointCourt"/g)||[]).length,1,`Court dupliqué au point ${i+1}`);
    assert.match(html,/toggleHighlights|Moments forts/);
  }
  assert.equal(m.pointNo,20);
});

test('Les transitions globales Match restent coupées, la balle reste animable', () => {
  assert.match(css,/body\.view-match \*:not\(\.point-flash\):not\(\.key-moment-banner\)\{transition:none!important;animation:none!important/);
  assert.match(screen,/data-point-ball/);assert.doesNotMatch(screen,/<animateMotion/);
});

test('Les plans de jeu sont cliquables sans statistiques', () => {
  const p=makePlayer(),o=makeOpponent(4),m=createMatch(p,o);
  const html=renderMatchScreen(args(m));
  assert.match(html,/moments-btn|toggleHighlights/);
  assert.match(html,/Moments forts|Complet|toggleHighlights/);
  assert.doesNotMatch(html,/\d+%/);
  assert.match(css,/moments-btn|plan-btn/);
});
