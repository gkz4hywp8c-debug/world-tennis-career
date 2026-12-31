import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,rankPlayers,weeklyTournamentOffers,TOURNAMENTS,staffBonus,migrateSaveData,createTournamentDraw,createMatch} from '../src/engine.js';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');

test('création : trois champs obligatoires seulement et personnalisation avancée facultative',()=>{
  const setup=html.slice(html.indexOf('<div id="setup"'),html.indexOf('<div id="app"'));
  assert.match(setup,/id="playerName"[^>]*required/);
  assert.match(setup,/id="country"/); assert.match(setup,/id="style"/);
  assert.match(setup,/<details class="advanced-setup">/);
  for(const id of ['birthYear','hand','backhand','height','weight']) assert.match(setup,new RegExp(`id="${id}"`));
  assert.doesNotMatch(setup,/id="firstName"|id="lastName"/);
});

test('création : aucun tournoi imposé, et le premier tournoi accessible reste jouable',()=>{
  // Décision du propriétaire : ni inscription, ni débit, ni match lancé à la création ; arrivée sur l'Accueil.
  const create=app.slice(app.indexOf('function createCareer(){'),app.indexOf('const tutorial=createTutorial('));
  assert.ok(create.length>500);
  assert.doesNotMatch(create,/enterTournament|weeklyTournamentOffers|createMatch|activeTournament|navigate\('match'\)|player\(\)\.money|p\.money/);
  assert.match(create,/navigate\('home'\);tutorial\.offer\(\);/);
  const p=makePlayer({firstName:'Alex',lastName:'Martin',birthYear:2005});
  const opponents=Array.from({length:500},(_,i)=>makeOpponent(i));
  rankPlayers(p,opponents,0);
  const offers=weeklyTournamentOffers(TOURNAMENTS.map(t=>({...t,status:'À venir'})),1,p.ranking,1);
  assert.ok(offers.length>0); assert.match(offers[0].level,/Futures|Contender|Alliance|WTT/);
  const draw=createTournamentDraw(offers[0],p,opponents,p.ranking); assert.ok(draw.size>0);
  const rival=draw.qualifyingPool?.[0]||opponents[0]; const firstMatch=createMatch(p,rival,offers[0].surface,offers[0].bestOf||3);
  assert.equal(firstMatch.finished,false); assert.ok(firstMatch.opponentName);
});

test('première rencontre : les indications permanentes sont retirées du nouvel écran Match',()=>{
  assert.doesNotMatch(app,/Bienvenue sur le circuit professionnel/);
  assert.match(app,/function readPointTactics/);
  assert.match(app,/data-coach-plan|highlightsOnly|toggleHighlights/);
  assert.match(app,/scheduleAutoPoint|nextPoint/);
  assert.match(app,/dismissFirstMatchGuide\(\)/);
  assert.match(readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8'),/Service-Volée|Fond de court/);
});

test('palmarès : les deux anciennes pages sont réunies et les anciennes routes restent compatibles',()=>{
  assert.match(app,/view==='honors'/);
  assert.match(app,/Archives de carrière/);
  assert.match(app,/v==='legacy'\)v='honors'/);
  assert.doesNotMatch(html,/data-view="legacy"/);
});

test('équipe et finances sont regroupées dans une seule page sans perdre le journal financier',()=>{
  assert.match(app,/v==='finance'\)v='team'/);
  assert.match(app,/view==='team'/);
  assert.match(app,/Journal financier/);
  assert.match(html,/data-view="team"/);
});

test('déplacements et récupération sont intégrés à la préparation avec anciennes routes compatibles',()=>{
  assert.match(app,/v==='travel'\)v='training'/);
  assert.match(app,/Récupération & déplacements/);
  assert.match(app,/data-rest="1"/); assert.match(app,/data-rest="3"/);
});

test('les six métiers du staff ont un effet concret affiché et mesurable',()=>{
  for(const phrase of ['service, coups droit/revers','+3 énergie et 1 jour de blessure','−4 fatigue et +2 énergie','−4 stress et +1 confiance','Offres sponsor +18 %','+2 énergie chaque semaine']) assert.ok(app.includes(phrase),`Effet manquant : ${phrase}`);
  const p=makePlayer(); p.staff={coach:{rating:3},physio:{rating:3},fitness:{rating:3},mental:{rating:3},nutrition:{rating:3}};
  const bonus=staffBonus(p); assert.ok(bonus.serve>0&&bonus.recovery>0&&bonus.mental>0);
});

test('lisibilité mobile : zoom autorisé, tailles minimales et retours tactiles',()=>{
  assert.match(html,/name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/);
  assert.match(css,/pinch-zoom/); assert.match(css,/small \{ font-size: \.875rem/);
  assert.match(css,/min-height: 48px/); assert.match(css,/button:not\(:disabled\):active/);
});

test('migration V8.7 vers V8.9 conserve les carrières existantes sans réafficher le guide initial',()=>{
  const p=makePlayer({birthYear:2006}); const old={version:'8.7',season:2,week:5,dayIndex:368,player:p,opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'Test'}],events:[]};
  const migrated=migrateSaveData(old); assert.equal(migrated.version,'10.7.0');
  assert.equal(migrated.firstMatchGuidanceDismissed,true);
  for(const role of ['coach','physio','fitness','mental','agent','nutrition']) assert.ok(Object.hasOwn(migrated.player.staff,role));
});
