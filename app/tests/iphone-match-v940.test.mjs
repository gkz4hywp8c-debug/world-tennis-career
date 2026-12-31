import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,createMatch,migrateSaveData} from '../src/engine.js';
import {renderMatchScreen} from '../src/match-screen.js';
import {frameAt,buildTimeline,buildPointSequence} from '../src/point-animation.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');

test('V10.6.1 version et cache network-first',()=>{
  assert.match(app,/SAVE_VERSION='10\.6\.1'/);
  assert.match(html,/10\.6\.1/);
  assert.match(sw,/wtc-v1061-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  assert.match(sw,/fetch\(e\.request\)\.then/);
  const migrated=migrateSaveData({version:'9.3.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.6.1');
});

test('scoreboard Match 2 lignes lisible sans stats',()=>{
  const p=makePlayer({firstName:'Alex',lastName:'Martin'}),o=makeOpponent(2);
  const m=createMatch(p,o,'clay',3); m.server=0; m.sets[0].points=[2,1]; m.sets[0].games=[3,2];
  const out=renderMatchScreen({match:m,playerName:'Alex Martin',playerRanking:10,opponentName:o.name,opponentRanking:12,tournament:'RG',surface:'Terre battue',round:'1',settings:{}});
  assert.match(out,/match-scoreboard/);
  assert.match(out,/>Sets</);
  assert.match(out,/>Jeux</);
  assert.match(out,/>Points</);
  assert.match(out,/sb-row/);
  assert.match(out,/sb-points/);
  assert.match(out,/MARTIN/);
  assert.doesNotMatch(out,/\d+%/);
  assert.doesNotMatch(out,/win rate|probabilit/i);
  assert.match(css,/font-variant-numeric:\s*tabular-nums/);
  assert.match(css,/100dvh/);
  assert.match(css,/safe-area-inset-top/);
  assert.match(css,/safe-area-inset-bottom/);
});

test('animation frame expose ombre hauteur et traînée multi-points',()=>{
  const seq=buildPointSequence({server:0,sets:[{points:[0,0],tie:false,tiePoints:[0,0]}]},{shots:4,winner:0,kind:'winner',server:0,choices:{intent:'balanced',rallyPlan:'cross'},courtSideX:34});
  const tl=buildTimeline(seq);
  const mid=frameAt(tl,tl.total*0.35,{surface:'clay'});
  assert.ok(mid.ball.h>=0);
  assert.ok(mid.trail===null || mid.trail.points?.length>=2 || mid.trail.x1!=null);
  const bounceT=(tl.times||[]).find((tm,i)=>tl.seq[i]?.role==='bounce');
  if(bounceT!=null){
    const f=frameAt(tl,bounceT+0.05,{surface:'clay'});
    assert.ok(f.ring||f.dust);
  }
});
