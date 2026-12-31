import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,createMatch,awardPoint,migrateSaveData} from '../src/engine.js';
import {renderMatchScreen,flashLabelForPoint} from '../src/match-screen.js';
import {buildPointSequence,buildTimeline,frameAt,projectCourt} from '../src/point-animation.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('V10.6.1 version, cache network-first et clé wtc-v60',()=>{
  assert.match(app,/SAVE_VERSION='10\.6\.1'/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  assert.match(html,/10\.6\.1/);
  assert.match(sw,/wtc-v1061-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  const migrated=migrateSaveData({version:'9.5.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.6.1');
});

test('break à 1-0 / 40-AD → 2-0 sans reset du set',()=>{
  const p=makePlayer({firstName:'Alex',lastName:'Martin'}),o=makeOpponent(4);
  const m=createMatch(p,o,'clay',3);
  m.server=1; // adverse sert → balle de break
  m.sets[0].games=[1,0];
  m.sets[0].points=[4,3]; // AD-40 pour Martin
  assert.equal(m.sets.length,1);
  awardPoint(m,0);
  assert.equal(m.sets.length,1,'ne doit pas pousser un nouveau set');
  assert.deepEqual(m.sets[0].games,[2,0]);
  assert.deepEqual(m.sets[0].points,[0,0]);
  assert.equal(m.sets[0].winner,undefined);
  assert.equal(m.server,0,'le service bascule après le jeu');
  assert.equal(flashLabelForPoint({label:'BREAK !'}),'BREAK !');
});

test('indicateur de service visible dès le premier point',()=>{
  const p=makePlayer({firstName:'Alex',lastName:'Martin'}),o=makeOpponent(2);
  const m=createMatch(p,o,'hard',3);
  assert.equal(m.server,0);
  assert.equal(m.pointNo,0);
  const out=renderMatchScreen({match:m,playerName:'Alex Martin',playerRanking:10,opponentName:o.name,opponentRanking:20,tournament:'T',surface:'Dur',round:'1',settings:{}});
  assert.match(out,/sb-row serving/);
  assert.match(out,/sb-serve-pip/);
  // Serve indicator follows scoreMatch.server during animation freeze
  const frozen={...m,server:1,sets:[{games:[2,0],points:[0,0],tie:false,tiePoints:[0,0]}]};
  const out2=renderMatchScreen({match:{...m,server:0},playerName:'Alex Martin',opponentName:o.name,tournament:'T',surface:'Dur',round:'1',scoreMatch:frozen,settings:{}});
  assert.match(out2,/sb-row serving/);
  assert.equal((out2.match(/sb-serve-pip/g)||[]).length,1);
  assert.match(out2,/>2</); // jeux Martin
});

test('mobile match masque la nav et grossit les plans',()=>{
  assert.match(css,/body\.view-match \.mobile-nav\{display:flex!important/);
  assert.match(css,/plan-label\{font-size:\.72rem|plan-label\{font-size:\.66rem/);
  assert.match(css,/flash-badge/);
  assert.match(app,/bigMoment|gamesChanged|BREAK !/);
});

test('balle au-dessus du filet et contact raquette au hit',()=>{
  const seq=buildPointSequence({server:0,sets:[{points:[0,0],tie:false,tiePoints:[0,0]}]},{shots:4,winner:0,kind:'winner',server:0,choices:{intent:'balanced',rallyPlan:'cross'},courtSideX:34});
  const tl=buildTimeline(seq);
  // Sample mid-flight over net corridor
  let cleared=false;
  for(let t=0;t<tl.total;t+=1/60){
    const f=frameAt(tl,t);
    if(f.ball.y>70&&f.ball.y<90){if(f.ball.h>=3.5)cleared=true;}
  }
  assert.ok(cleared,'la trajectoire doit passer nettement au-dessus du filet');
  for(const h of tl.hits){
    const f=frameAt(tl,h.t);
    const p=f.players[h.p];
    const a=p.angle*Math.PI/180;
    const head={x:p.x+Math.cos(a)*p.len,y:p.y-p.lift+Math.sin(a)*p.len};
    assert.ok(Math.hypot(head.x-f.ball.sx,head.y-f.ball.sy)<=2.2,`contact hit ${h.stroke}`);
    assert.equal(p.phase,'contact');
  }
  // Projection helper still available for depth
  assert.ok(projectCourt(50,80,8).y < projectCourt(50,80,0).y);
});
