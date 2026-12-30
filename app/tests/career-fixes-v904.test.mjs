import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,TOURNAMENTS,advanceWorldDay,migrateSaveData,createMatch,playPoint,recommendedStrategy,travelDistanceBetween} from '../src/engine.js';
import {renderMatchScreen} from '../src/match-screen.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const screen=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');

test('les boutons d’interview appellent pressAction et l’historique affiche réponse et effet',()=>{
  assert.match(app,/pressPositive.*pressAction\('humble'\)/);
  assert.match(app,/pressConfident.*pressAction\('ambitious'\)/);
  assert.doesNotMatch(app,/pressChoice\(/);
  assert.match(app,/function pressHistoryRows/);
  assert.match(app,/x\.answer\|\|x\.text/);
  assert.match(app,/answer,delta,kind/);
  assert.match(app,/state\.pressHistory\.unshift\(entry\)/);
  assert.match(app,/pressHistoryRows\(\)/);
});

test('le plan tactique préparé alimente réellement les points et reste visible',()=>{
  assert.match(app,/match\?\.strategy\|\|match\?\.preparation\?\.strategy\|\|d\.strategy\|\|'balanced'/);
  assert.doesNotMatch(app,/function readPointTactics\(\)\{[^}]*strategy:'balanced'/);
  assert.match(app,/playPlanToTactics/);
  assert.match(app,/data-coach-plan|highlightsOnly|toggleHighlights/);
  assert.doesNotMatch(app,/if\(group==='intent'\)\{d\.intent=value;match\.strategy=value/);
  assert.match(app,/match=prepareNewMatch\(createMatch\(player\(\),currentOpponent/);
  assert.match(screen,/match-meta-line|preparation/);
  assert.equal(recommendedStrategy({style:'counter'}),'net');
  const p=makePlayer(),o=makeOpponent(4),m=createMatch(p,o,'hard',3);
  m.strategy='net';
  playPoint(p,o,m,{intent:'balanced',target:'center',strategy:m.strategy,serveTarget:'body',returnPlan:'deep'});
  assert.equal(m.lastPoint.strategy,'net');
  const htmlMatch=renderMatchScreen({match:m,playerName:'Vous',playerRanking:500,opponentName:o.name,opponentRanking:o.ranking,tournament:'Test',surface:'Dur',round:'1er tour',preparation:{label:'Monter au filet'}});
  assert.match(htmlMatch,/Monter au filet/);
  assert.match(htmlMatch,/match-scoreboard|score-capsule/);
});

test('le changement de saison remet les tournois à À venir, y compris une sauvegarde déjà en saison 2',()=>{
  const p=makePlayer();
  const tournaments=TOURNAMENTS.filter(t=>t.week===1&&t.level==='WTT Futures 15').map(t=>({...t,status:'Champion',worldMatches:12,statusSeason:1}));
  const state={season:1,week:52,dayIndex:363,dayOfYear:364,lastSimulatedDay:363,player:p,opponents:[makeOpponent(0)],tournaments,events:[]};
  advanceWorldDay(state);
  assert.equal(state.season,2);
  assert.equal(state.tournaments[0].status,'À venir');
  assert.equal(state.tournaments[0].worldMatches,0);

  const savedPlayer=makePlayer({birthYear:2005});
  savedPlayer.seasonStats={played:0,wins:0,losses:0,titles:0};
  const old={version:'9.0.3.1',season:2,week:1,dayIndex:364,player:savedPlayer,opponents:[makeOpponent(0)],tournaments:[{id:'m15-w1',name:'ITF M15 Antalya',week:1,level:'ITF M15',status:'Champion',worldMatches:9}],events:[]};
  const migrated=migrateSaveData(old);
  assert.equal(migrated.tournaments[0].status,'À venir');
  assert.equal(migrated.tournaments[0].worldMatches,0);
  assert.equal(migrated.version,'10.6.0');
});

test('Exporter, Importer et Nouvelle carrière sont disponibles sur ordinateur',()=>{
  assert.match(html,/id="exportSave"/);
  assert.match(html,/id="importFile"/);
  assert.match(html,/id="newSave"/);
  assert.match(app,/id="exportSaveDesktop"/);
  assert.match(app,/id="importFileDesktop"/);
  assert.match(app,/id="newSaveDesktop"/);
  assert.match(app,/Sauvegarde & Carrière/);
  assert.match(app,/Exporter/);
  assert.match(app,/Nouvelle carrière/);
  assert.match(css,/save-career/);
  assert.match(app,/askConfirm\('Créer une nouvelle carrière/);
});

test('un sponsor peut être signé depuis Équipe & finances',()=>{
  assert.match(app,/function sponsorPanel/);
  assert.match(app,/id="sponsorOffer"/);
  assert.match(app,/Signer un sponsor/);
  assert.match(app,/\$\{sponsorPanel\(\)\}/);
  assert.match(app,/sponsorOffer\(\)/);
});

test('la création borne l’année de naissance, la taille et le poids',()=>{
  assert.match(app,/readBoundedField\('#birthYear',1990,2010/);
  assert.match(app,/readBoundedField\('#height',150,215/);
  assert.match(app,/readBoundedField\('#weight',45,120/);
  assert.match(html,/id="birthYear"[^>]*min="1990"[^>]*max="2010"/);
  assert.match(html,/id="height"[^>]*min="150"[^>]*max="215"/);
  assert.match(html,/id="weight"[^>]*min="45"[^>]*max="120"/);
});

test('le calendrier affiche le tableau, l’invitation et le pays du tournoi actif',()=>{
  assert.match(app,/bracketPanel\(\)/);
  assert.match(app,/invitationAvailable/);
  assert.match(app,/acceptInvitation/);
  assert.match(app,/wildcard-banner/);
  assert.match(app,/country:t\.country/);
  assert.equal(travelDistanceBetween('France','France'),1);
  assert.ok(travelDistanceBetween('France','Australie')>travelDistanceBetween('France','Espagne'));
});
