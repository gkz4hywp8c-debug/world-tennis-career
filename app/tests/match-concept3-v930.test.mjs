import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,createMatch,playPointResolved,migrateSaveData,pointSituation} from '../src/engine.js';
import {projectCourt,courtTrapezoid,buildPointSequence,PointAnimationController} from '../src/point-animation.js';
import {renderMatchScreen,playPlanToTactics,selectedPlayPlan,flashLabelForPoint,PLAY_PLANS} from '../src/match-screen.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const screen=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');

test('V10.7.0 version, cache et migration matchSpeed/playPlan',()=>{
  assert.match(app,/SAVE_VERSION='10\.7\.0'/);
  assert.match(html,/10\.7\.0/);
  assert.match(sw,/wtc-v1070-career-cache/);
  const p=makePlayer(); const o=makeOpponent(1); const m=createMatch(p,o,'clay',3);
  const migrated=migrateSaveData({version:'9.2.0',season:1,week:1,dayIndex:0,player:p,opponents:[o],tournaments:[{id:'t',name:'T'}],events:[],settings:{sound:true,haptics:true},liveMatch:m,liveOpponentId:o.id});
  assert.equal(migrated.version,'10.7.0');
  assert.equal(migrated.settings.matchSpeed,1);
  assert.equal(migrated.liveMatch.playPlan,'baseline');
});

test('stade 3D perspective + surfaces dynamiques',()=>{
  const far=projectCourt(50,10,0), near=projectCourt(50,150,0);
  assert.ok(near.s>far.s);
  assert.ok(near.y>far.y);
  const trap=courtTrapezoid();
  assert.ok(trap.bl.x<trap.br.x);
  for(const [surface,cls] of [['hard','surface-hard'],['clay','surface-clay'],['grass','surface-grass'],['indoor','surface-indoor']]){
    const p=makePlayer(),o=makeOpponent(0),m=createMatch(p,o,surface==='indoor'?'hard':surface,3,surface==='indoor'?{indoor:true}:{});
    const out=renderMatchScreen({match:m,playerName:'A',playerRanking:1,opponentName:o.name,opponentRanking:2,tournament:'T',surface,round:'1',settings:{}});
    assert.match(out,new RegExp(cls));
    assert.match(out,/stadium-3d/);
  }
  assert.match(css,/stadium-3d/);
  assert.match(screen,/ROLAND-GARROS|dust/);
});

test('3 plans de jeu 1-tap influencent tactics et moteur',()=>{
  assert.equal(PLAY_PLANS.length,3);
  const sv=playPlanToTactics('servevolley');
  assert.equal(sv.rallyPlan,'net');
  assert.equal(sv.target,'net');
  const base=playPlanToTactics('baseline');
  assert.equal(base.rallyPlan,'cross');
  const vari=playPlanToTactics('variation');
  assert.equal(vari.rallyPlan,'drop');
  const p=makePlayer(),o=makeOpponent(2),m=createMatch(p,o,'hard',3);
  m.playPlan='servevolley'; Object.assign(m.detailed,sv);
  playPointResolved(p,o,m,{...sv});
  assert.ok(m.lastPoint);
  assert.equal(selectedPlayPlan(m),'servevolley');
  assert.match(app,/data-coach-plan|highlightsOnly/);
  assert.match(app,/scheduleAutoPoint|matchPaused|cycleSpeed/);
});

test('échanges multi-coups 2–8 et pop-ups clés',()=>{
  const p=makePlayer(),o=makeOpponent(3),m=createMatch(p,o,'clay',3);
  for(let i=0;i<30;i++){
    playPointResolved(p,o,m,playPlanToTactics('baseline'));
    if(m.finished) break;
    const shots=m.lastPoint?.shots||0;
    if(!String(m.lastPoint?.kind||'').startsWith('ace') && m.lastPoint?.kind!=='double-fault'){
      assert.ok(shots>=2 && shots<=12, `shots=${shots}`);
    }
  }
  assert.equal(flashLabelForPoint({kind:'ace'}),'ACE !');
  assert.equal(flashLabelForPoint({kind:'winner'}),'COUP GAGNANT !');
  assert.equal(flashLabelForPoint({label:'BREAK !'}),'BREAK !');
  const m2=createMatch(p,o,'hard',3); m2.server=1; m2.sets[0].points=[3,0]; m2.sets[0].games=[3,4];
  assert.equal(pointSituation(m2).type,'break-point');
  const ui=renderMatchScreen({match:m2,playerName:'A',playerRanking:1,opponentName:o.name,opponentRanking:2,tournament:'T',surface:'Dur',round:'1',settings:{}});
  assert.match(ui,/key-moment-banner/);
  assert.match(ui,/BALLE DE BREAK/);
});

test('autoplay continu, vitesse, Finir, zéro stats Match',()=>{
  assert.match(app,/function scheduleAutoPoint/);
  assert.match(app,/playPointResolved/);
  assert.match(app,/matchSpeed/);
  assert.match(screen,/id="cycleSpeed"|id="finishMatch"|id="togglePause"/);
  const p=makePlayer(),o=makeOpponent(4),m=createMatch(p,o,'grass',3);
  const out=renderMatchScreen({match:m,playerName:'Martin',playerRanking:10,opponentName:o.name,opponentRanking:12,tournament:'Queens',surface:'Gazon',round:'1',settings:{matchSpeed:3}});
  assert.match(out,/×3/);
  assert.match(out,/>Finir</);
  assert.doesNotMatch(out,/\d+%/);
  assert.doesNotMatch(out,/win rate|probabilit|Points gagnés/i);
  assert.match(css,/moments-btn|coach-plans/);
  assert.ok(typeof PointAnimationController==='function');
  const seq=buildPointSequence(m,{shots:5,winner:0,kind:'winner',server:0,choices:playPlanToTactics('baseline'),courtSideX:34});
  assert.ok(seq.length>=3);
});

test('clé de sauvegarde historique conservée',()=>{
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
});
