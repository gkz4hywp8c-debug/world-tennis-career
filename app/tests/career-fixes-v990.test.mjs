import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  roundLabel, makePlayer, makeOpponent, createMatch, playPoint,
  advanceWorldWeek, migrateSaveData, serveFaultChance
} from '../src/engine.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const css=read('styles.css');
const sw=read('sw.js');
const html=read('index.html');
const matchScreen=read('src/match-screen.js');
const iconsSrc=read('src/icons.js');

test('V10.7.0 version, cache network-first et clé wtc-v60',()=>{
  assert.match(app,/SAVE_VERSION='10\.7\.0'/);
  assert.match(html,/V10\.7\.0/);
  assert.match(sw,/wtc-v1070-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  assert.match(sw,/NETWORK_FIRST|network-first|caches\.match/i);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  const migrated=migrateSaveData({version:'9.8.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.7.0');
});

test('roundLabel suit la vraie taille du tableau 32/64/128',()=>{
  assert.equal(roundLabel(32,32),'1er tour');
  assert.equal(roundLabel(16,32),'8e de finale');
  assert.equal(roundLabel(8,32),'quart de finale');
  assert.equal(roundLabel(4,32),'demi-finale');
  assert.equal(roundLabel(2,32),'finale');
  assert.equal(roundLabel(64,64),'1er tour');
  assert.equal(roundLabel(32,64),'2e tour');
  assert.equal(roundLabel(16,64),'8e de finale');
  assert.equal(roundLabel(128,128),'1er tour');
  assert.equal(roundLabel(64,128),'2e tour');
  assert.equal(roundLabel(32,128),'3e tour');
  assert.equal(roundLabel(16,128),'8e de finale');
  assert.equal(roundLabel(1,32),'titre');
});

test('adversaire peut faire double faute (server===1)',()=>{
  const p=makePlayer(),o=makeOpponent(3);
  let sawFault=false,sawDf=false;
  for(let i=0;i<400;i++){
    const m=createMatch(p,o,'hard',3);
    m.server=1;
    m.serveAttempt=1;
    m.fatigue=[90,40];
    // Force high fault chance path by exhausting attempts with interactive off
    const r=playPoint(p,o,m,{serveTarget:'wide',risk:'aggressive'},{interactive:false});
    if(r.lastPoint?.kind==='serve-fault' && r.lastPoint.server===1) sawFault=true;
    if(r.lastPoint?.kind==='double-fault' && r.lastPoint.server===1){
      sawDf=true;
      assert.equal(r.lastPoint.winner,0);
      assert.match(r.lastPoint.label,/DOUBLE FAUTE/);
      break;
    }
  }
  assert.ok(sawDf,'opponent double-fault should occur');
  // serveFaultChance accepts side argument
  const m=createMatch(p,o);
  assert.ok(serveFaultChance(m,{},1,1)>0);
  assert.ok(serveFaultChance(m,{},2,1)>0);
});

test('stats.finals incrémenté en finale dans completeMatch',()=>{
  assert.match(app,/active\.round===2\)\{player\(\)\.stats\.finals=/);
  assert.match(app,/stats\.finals\|\|0\)\+1/);
});

test('lastMatchCelebration effacé à la semaine suivante / nouveau match',()=>{
  assert.match(app,/state\.lastMatchCelebration=null;state\.sponsorOfferWithdrawn=false;state\.weeklyTrainingKey=null;const previousWeek/);
  assert.match(app,/function enterTournament[\s\S]{0,120}state\.lastMatchCelebration=null/);
});

test('historique hebdomadaire S1 · S52 avant incrément de saison',()=>{
  const p=makePlayer();
  const state={
    season:1,week:52,dayIndex:363,dayOfYear:364,lastSimulatedDay:363,
    player:p,opponents:[makeOpponent(0),makeOpponent(1),makeOpponent(2)],
    tournaments:[],events:[],worldResults:[],financeLedger:[],weeklyHistory:[],
    rivalries:{},seasonArchive:[],randomEvents:[],seasonObjectives:null,
    travel:{lastCountry:'France',consecutiveWeeksAway:0}
  };
  p.energy=80;p.fatigueLoad=10;p.money=5000;p.ranking=400;p.points=10;
  p.pointHistory=[{dayIndex:0,points:10}];
  advanceWorldWeek(state);
  const entry=state.weeklyHistory[0];
  assert.equal(entry.week,52);
  assert.equal(entry.season,1,'week 52 must keep outgoing season');
  assert.ok(state.season>=2);
});

test('repos +16% / avance le jour / désactivable à 100%',()=>{
  assert.match(app,/energyGain=d===1\?16:d\*12/);
  assert.match(app,/for\(let i=0;i<d;i\+\+\)\{const weekBefore=state\.week/);
  assert.match(app,/advanceWorldDay\(state,\{hold:i===d-1\}\)/); // lot 4 : le dernier jour laisse le joueur s'inscrire
  assert.match(app,/\+16% énergie · −12 fatigue/);
  assert.match(app,/restWhy\?'disabled'/);
  assert.match(app,/'Service',gainLabel\('serve'\),'−12% énergie'/);
  assert.match(app,/trainBtn\('secondary','serve',450/);
  assert.match(app,/'Vitesse',gainLabel\('speed'\),'−14% énergie'/);
  assert.match(app,/trainBtn\('primary','speed',500/);
});

test('bande match iPhone sans 64px, projecteurs propres, meet, icônes',()=>{
  assert.doesNotMatch(css,/body\.view-match \.content\{margin-bottom:calc\(64px/);
  assert.match(css,/body\.view-match \.content\{margin-bottom:env\(safe-area-inset-bottom/);
  assert.match(readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8'),/preserveAspectRatio=\"xMidYMid slice\"/);
  assert.doesNotMatch(matchScreen,/M48 44 L55 15/);
  assert.doesNotMatch(matchScreen,/M50 17 L60 29/);
  assert.match(matchScreen,/floodlight-mast left[\s\S]*line x1="50" y1="44" x2="50" y2="16"/);
  assert.match(iconsSrc,/speed: '<path d="M13\.2 3\.5/);
  assert.doesNotMatch(iconsSrc,/speed: '<path d="M5 16\.5h3\.2L12 7\.5/);
  assert.match(iconsSrc,/trophy:[\s\S]*M9 4\.6H6\.2/); // handles
});

test('dernier point animé avant completeMatch + hold badge',()=>{
  assert.doesNotMatch(app,/if\(match\.finished\)\{pointAnimating=false;pointScoreSnapshot=null;completeMatch\(\);return;\}/);
  assert.match(app,/const hold=speed>=2\?240:480/);
  assert.match(app,/pointFlashHoldTimer/);
  assert.match(app,/pointAnimationController\.pause\(\)/);
  assert.match(app,/pointAnimationController\.resume\(\)/);
  assert.match(app,/JEU, SET ET MATCH !/);
});

test('tournoi joué affiche Champion/Terminé, jamais Verrouillé',()=>{
  assert.doesNotMatch(app,/Verrouillé/);
  assert.match(app,/Énergie min\. 20 %/);
  assert.match(app,/t\.status==='Champion'\?'Champion'/);
});
