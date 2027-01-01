import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,createMatch,playPoint,migrateSaveData} from '../src/engine.js';
import {buildPointSequence} from '../src/point-animation.js';
import {renderMatchScreen,playPlanToTactics,selectedPlayPlan} from '../src/match-screen.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const screen=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const manifest=readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8');

test('version V10.8.0 harmonisée HTML, app, cache et manifeste',()=>{
  assert.match(app,/SAVE_VERSION='10\.8\.0'/);
  assert.match(html,/World Tennis Career V10\.8\.0/);
  assert.match(html,/application-version" content="10\.8\.0"/);
  assert.match(manifest,/"version"\s*:\s*"10\.8\.0"/);
  assert.match(sw,/wtc-v1080-career-cache/);
  const migrated=migrateSaveData({version:'9.0.4',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'Test'}],events:[]});
  assert.equal(migrated.version,'10.8.0');
});

test('navigation principale en 5 onglets Accueil Calendrier Match Entraînement Carrière',()=>{
  assert.match(html,/data-view="home"[^>]*>[\s\S]*?Accueil</);
  assert.match(html,/data-view="tournaments"[^>]*>[\s\S]*?Calendrier</);
  assert.match(html,/data-view="match"[^>]*>[\s\S]*?Match</);
  assert.match(html,/data-view="training"[^>]*>[\s\S]*?Entraînement</);
  assert.match(html,/data-view="team"[^>]*>[\s\S]*?Carrière</);
  assert.match(html,/class="mobile-nav"/);
  assert.match(html,/id="moreBtn"/);
});

test('Concept 3 : plans de jeu sans pourcentages',()=>{
  const p=makePlayer({firstName:'Alex',lastName:'Martin'}),o=makeOpponent(2);
  const m=createMatch(p,o,'clay',3);
  const htmlMatch=renderMatchScreen({match:m,playerName:'Alex Martin',playerRanking:501,opponentName:o.name,opponentRanking:448,tournament:'ITF M15 Antalya',surface:'Terre battue',round:'Qualifications'});
  assert.match(htmlMatch,/toggleHighlights|Moments forts|Complet/);
  assert.match(htmlMatch,/stadium-3d|match-scoreboard|score-capsule/);
  assert.doesNotMatch(htmlMatch,/data-play-plan/);
  assert.doesNotMatch(htmlMatch,/\d+%/);
  assert.doesNotMatch(htmlMatch,/Coup gagnant|Sûr|probabilit/i);
  assert.match(screen,/Service-Volée|Fond de court|Variation/);
});

test('les plans de jeu alimentent le moteur et l’animation',()=>{
  assert.match(app,/playPlanToTactics/);
  assert.match(app,/data-coach-plan|highlightsOnly|toggleHighlights/);
  const net=playPlanToTactics('servevolley');
  assert.equal(net.rallyPlan,'net');
  assert.equal(net.target,'net');
  const drop=playPlanToTactics('variation');
  assert.equal(drop.rallyPlan,'drop');
  const p=makePlayer(),o=makeOpponent(5),m=createMatch(p,o,'hard',3);
  Object.assign(m.detailed,playPlanToTactics('baseline'));
  m.playPlan='baseline';
  playPoint(p,o,m,{...m.detailed,strategy:'balanced'});
  assert.ok(m.lastPoint);
  const seq=buildPointSequence(m,m.lastPoint);
  assert.ok(seq.length>=2);
  Object.assign(m.detailed,playPlanToTactics('servevolley'));
  m.server=1;
  const seqNet=buildPointSequence(m,{shots:4,winner:0,kind:'winner',server:1,choices:{...m.detailed}});
  assert.ok(seqNet.length>=2);
  assert.ok(seqNet.every(pt=>Number.isFinite(pt.x)&&pt.x>=12&&pt.x<=88));
  assert.equal(selectedPlayPlan({playPlan:'variation'}),'variation');
});

test('écran Match Concept 3 : capsule score, plans, vitesse, Finir, pas de stats',()=>{
  const p=makePlayer(),o=makeOpponent(1),m=createMatch(p,o);
  const htmlMatch=renderMatchScreen({match:m,playerName:'Vous',playerRanking:100,opponentName:o.name,opponentRanking:90,tournament:'Test',surface:'Dur',round:'1er tour',settings:{matchSpeed:2}});
  assert.match(htmlMatch,/match-scoreboard|score-capsule/);
  assert.match(htmlMatch,/toggleHighlights|moments-btn/);
  assert.match(htmlMatch,/id="cycleSpeed"/);
  assert.match(htmlMatch,/id="finishMatch"/);
  assert.match(htmlMatch,/Finir</);
  assert.doesNotMatch(htmlMatch,/Points gagnés|Tacticien|%\s*·|win rate/i);
  assert.match(css,/stadium-3d|moments-btn/);
  assert.match(screen,/PLAY_PLANS|playPlanToTactics/);
});

test('sauvegarde accessible depuis Carrière et le menu Plus',()=>{
  assert.match(html,/id="exportSave"/);
  assert.match(html,/id="newSave"/);
  assert.match(app,/id="exportSaveDesktop"/);
  assert.match(app,/id="importFileDesktop"/);
  assert.match(app,/id="newSaveDesktop"/);
  assert.match(app,/Sauvegarde & Carrière/);
  assert.match(css,/save-career/);
});

test('écrans allégés : Accueil CTA, calendrier S’inscrire, entraînement attributs',()=>{
  assert.match(app,/PROCHAIN TOURNOI/);assert.match(app,/cta-play"[^>]*>Jouer</);
  assert.match(app,/Semaine suivante/);
  assert.match(app,/S'inscrire/);
  assert.match(app,/<h1>Tournois<\/h1>/);
  assert.match(app,/status-trio/);
  assert.match(app,/Carrière & finances/);
  assert.match(app,/Signer un sponsor/);
});
