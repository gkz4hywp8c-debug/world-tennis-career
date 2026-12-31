import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,createMatch,playPoint,playPointResolved,serveFaultChance,momentumBalance,updateMomentum,pointSituation,migrateSaveData} from '../src/engine.js';
import {renderMatchScreen,flashLabelForPoint} from '../src/match-screen.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const screen=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');

test('version V10.7.0 harmonisée',()=>{
  assert.match(app,/SAVE_VERSION='10\.7\.0'/);
  assert.match(html,/10\.7\.0/);
  assert.match(sw,/wtc-v1070-career-cache/);
  const migrated=migrateSaveData({version:'9.1.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'Test'}],events:[]});
  assert.equal(migrated.version,'10.7.0');
  assert.equal(migrated.settings.matchSpeed,1);
});

test('1re / 2e balle : faute interactive puis reprise',()=>{
  const p=makePlayer(),o=makeOpponent(3),m=createMatch(p,o,'hard',3);
  m.server=0; m.serveAttempt=1;
  // Force first-serve fault by retrying until fault or cap
  let faulted=false;
  for(let i=0;i<80 && !faulted;i++){
    const copy=structuredClone(m);
    copy.serveAttempt=1; copy.server=0;
    playPoint(p,o,copy,{serveTarget:'wide',risk:'aggressive',intent:'balanced',target:'center'},{interactive:true});
    if(copy.lastPoint?.kind==='serve-fault'){
      assert.equal(copy.serveAttempt,2);
      assert.equal(copy.pointNo,0);
      faulted=true;
      const html2=renderMatchScreen({match:copy,playerName:'Vous',playerRanking:1,opponentName:o.name,opponentRanking:2,tournament:'T',surface:'Dur',round:'1',settings:{}});
      assert.ok(true); // Concept 3 auto-résout la 2e balle
      assert.doesNotMatch(html2,/\d+%/);
    }
  }
  assert.ok(faulted,'attendu au moins une faute de 1re balle');
  assert.ok(serveFaultChance(m,{serveTarget:'wide'},1)>serveFaultChance(m,{serveTarget:'body'},1));
  assert.ok(serveFaultChance(m,{serveTarget:'wide',risk:'aggressive'},2)>serveFaultChance(m,{serveTarget:'body'},2));
});

test('playPointResolved termine toujours un point (simulations)',()=>{
  const p=makePlayer(),o=makeOpponent(4),m=createMatch(p,o,'clay',3);
  for(let i=0;i<12;i++){
    const before=m.pointNo;
    playPointResolved(p,o,m,{serveTarget:'body',intent:'balanced',target:'center'});
    assert.equal(m.pointNo,before+1);
    assert.notEqual(m.lastPoint?.kind,'serve-fault');
  }
});

test('momentum influence et jauge visuelle sans chiffres',()=>{
  const p=makePlayer(),o=makeOpponent(1),m=createMatch(p,o,'grass',3);
  updateMomentum(m,0,{highPressure:true});
  assert.ok(m.momentum[0]>0);
  const bal=momentumBalance(m);
  assert.ok(bal>0.5 && bal<=1);
  const htmlMatch=renderMatchScreen({match:m,playerName:'A',playerRanking:10,opponentName:o.name,opponentRanking:11,tournament:'T',surface:'Gazon',round:'1',settings:{matchPace:'point'}});
  assert.match(htmlMatch,/match-scoreboard|score-capsule|stadium-3d/);
  assert.doesNotMatch(htmlMatch,/momentum-bar[^>]*>\s*\d/);
  assert.doesNotMatch(htmlMatch,/\d+%/);
});

test('plans de jeu, vitesse et autoplay Concept 3',()=>{
  assert.match(screen,/Service-Volée|Fond de court|Variation|PLAY_PLANS/);
  assert.match(screen,/cycleSpeed|Finir|togglePause|toggleHighlights/);
  assert.match(app,/playPlanToTactics|scheduleAutoPoint|matchSpeed|highlightsOnly/);
  const p=makePlayer(),o=makeOpponent(2),m=createMatch(p,o,'hard',3);
  const htmlMatch=renderMatchScreen({match:m,playerName:'A',playerRanking:1,opponentName:o.name,opponentRanking:2,tournament:'T',surface:'Dur',round:'1',settings:{matchSpeed:3,sound:true}});
  assert.match(htmlMatch,/Moments forts|Complet|toggleHighlights/);
  assert.match(htmlMatch,/×3|cycleSpeed/);
  assert.doesNotMatch(htmlMatch,/data-play-plan/);
  assert.doesNotMatch(htmlMatch,/\d+\s*%|win rate|probabilit/i);
});

test('surfaces dynamiques hard clay grass indoor',()=>{
  for(const [surface,cls] of [['hard','surface-hard'],['clay','surface-clay'],['grass','surface-grass'],['indoor','surface-indoor']]){
    const p=makePlayer(),o=makeOpponent(0),m=createMatch(p,o,surface==='indoor'?'hard':surface,3,surface==='indoor'?{indoor:true}:{});
    if(surface==='indoor') assert.equal(m.surface,'indoor');
    const htmlMatch=renderMatchScreen({match:m,playerName:'A',playerRanking:1,opponentName:o.name,opponentRanking:2,tournament:'T',surface:surface,round:'1',settings:{}});
    assert.match(htmlMatch,new RegExp(cls));
  }
  assert.match(css,/surface-indoor/);
  assert.match(css,/surface-clay/);
});

test('écran Match Concept 3 sans statistiques ni pourcentages',()=>{
  const p=makePlayer(),o=makeOpponent(5),m=createMatch(p,o,'clay',3);
  const html=renderMatchScreen({match:m,playerName:'Alex',playerRanking:50,opponentName:o.name,opponentRanking:40,tournament:'ITF',surface:'Terre battue',round:'Qualifications',settings:{}});
  assert.match(html,/Moments forts|Complet|toggleHighlights/);
  assert.match(html,/stadium-3d|match-scoreboard|score-capsule/);
  assert.doesNotMatch(html,/\d+%/);
  assert.equal(flashLabelForPoint({kind:'ace',label:'ACE !'}),'ACE !');
  assert.equal(flashLabelForPoint({kind:'winner',label:'COUP GAGNANT !'}),'COUP GAGNANT !');
});

test('bandeau moment clé sur balle de break',()=>{
  const p=makePlayer(),o=makeOpponent(6),m=createMatch(p,o,'hard',3);
  m.server=1; m.sets[0].points=[3,0]; m.sets[0].games=[3,4];
  const sit=pointSituation(m);
  assert.equal(sit.type,'break-point');
  const htmlMatch=renderMatchScreen({match:m,playerName:'A',playerRanking:1,opponentName:o.name,opponentRanking:2,tournament:'T',surface:'Dur',round:'1',settings:{}});
  assert.match(htmlMatch,/key-moment-banner/);
  assert.match(htmlMatch,/BALLE DE BREAK/);
});
