import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  makePlayer, makeOpponent, createMatch, playPointResolved,
  pointSituation, migrateSaveData
} from '../src/engine.js';
import {flashLabelForPoint} from '../src/match-screen.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const eng=read('src/engine.js');
const html=read('index.html');
const sw=read('sw.js');
const manifest=read('manifest.webmanifest');
const matchScreen=read('src/match-screen.js');

test('V10.8.0 version bump (title, meta, header, SW cache)',()=>{
  assert.match(app,/SAVE_VERSION='10\.8\.0'/);
  assert.match(html,/V10\.8\.0/);
  assert.match(html,/application-version" content="10\.8\.0"/);
  assert.match(html,/<small>V10\.8\.0<\/small>/);
  assert.match(sw,/wtc-v1080-career-cache/);
  assert.match(manifest,/"version"\s*:\s*"10\.8\.0"/);
  assert.match(eng,/migrated\.version='10\.8\.0'/);
  const migrated=migrateSaveData({version:'10.0.3',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.8.0');
});

test('bug A : modal VICTOIRE unique après reload — single-flight + Continuer une fois',()=>{
  assert.match(app,/pendingContinueArmed/);
  assert.match(app,/id:'pending-match-continue'/);
  assert.match(app,/if\(consumed\) return/);
  assert.match(app,/data-pending-continue/);
  assert.match(app,/if\(pendingContinueArmed\) return/);
  assert.match(app,/if\(notices\.some\(n=>n\.id==='pending-match-continue'\)\) return/);
  assert.match(app,/document\.querySelector\('\.notice\[data-pending-continue\]'\)/);
  // init must NOT call resume a second time — only renderView/refresh path
  assert.match(app,/pendingMatchContinue is resumed once from renderView/);
  assert.doesNotMatch(app,/settleFinishedMatchIfNeeded\(\);\s*resumePendingMatchContinue/);
  // completeMatch routes through the same single-flight helper
  const completeIdx=app.indexOf('function completeMatch');
  const completeBody=app.slice(completeIdx, completeIdx+3500);
  assert.match(completeBody,/resumePendingMatchContinue\(\)/);
  assert.doesNotMatch(completeBody,/noticeWithContinue\(summary/);
});

function stubRand(seq){
  const real=Math.random;
  const q=[...seq];
  Math.random=()=>q.length?q.shift():0.42;
  return ()=>{Math.random=real;};
}

test('bug B : match point gagné sur double faute adverse → JEU, SET ET MATCH !',()=>{
  assert.match(eng,/Match-ending badges outrank the raw double-fault/);
  assert.match(eng,/situation\.matchPoint&&dfWinner===0\) label='JEU, SET ET MATCH !'/);
  assert.match(matchScreen,/Decisive labels always win/);
  // UI layer must prefer decisive label even when kind stays double-fault
  assert.equal(
    flashLabelForPoint({kind:'double-fault',label:'JEU, SET ET MATCH !',winner:0,server:1}),
    'JEU, SET ET MATCH !'
  );
  assert.equal(
    flashLabelForPoint({kind:'double-fault',label:'DOUBLE FAUTE ADVERSE',winner:0,server:1}),
    'DOUBLE FAUTE ADVERSE'
  );

  const p=makePlayer(),o=makeOpponent(7);
  // Match point on return: set 1 won, set 2 at 5-4 40-30, opponent on 2nd serve.
  const m=createMatch(p,o,'hard',3);
  m.sets=[{games:[6,3],points:[0,0],tie:false,tiePoints:[0,0],winner:0},{games:[5,4],points:[3,2],tie:false,tiePoints:[0,0]}];
  m.server=1; m.serveAttempt=2; m.fatigue=[90,90];
  const sit=pointSituation(m);
  assert.equal(sit.matchPoint,true);
  // Force 2nd-serve double fault (makeTrajectory also consumes rand — start on 2nd serve).
  const restore=stubRand([0]);
  playPointResolved(p,o,m,{intent:'balanced',target:'center',serveTarget:'body',returnPlan:'deep',rallyPlan:'cross',risk:'normal',strategy:'balanced',playPlan:'baseline'});
  restore();
  assert.equal(m.lastPoint.kind,'double-fault');
  assert.equal(m.lastPoint.server,1);
  assert.equal(m.lastPoint.winner,0);
  assert.equal(m.lastPoint.label,'JEU, SET ET MATCH !');
  assert.equal(m.finished,true);
  assert.equal(m.winner,0);
  assert.equal(flashLabelForPoint(m.lastPoint),'JEU, SET ET MATCH !');
});

test('bug B bis : double faute adverse hors balle de match garde DOUBLE FAUTE ADVERSE',()=>{
  const p=makePlayer(),o=makeOpponent(8);
  const m=createMatch(p,o,'hard',3);
  m.sets=[{games:[2,1],points:[1,1],tie:false,tiePoints:[0,0]}];
  m.server=1; m.serveAttempt=2; m.fatigue=[90,90];
  assert.equal(pointSituation(m).matchPoint,false);
  const restore=stubRand([0]);
  playPointResolved(p,o,m,{intent:'balanced',target:'center',serveTarget:'body',returnPlan:'deep',rallyPlan:'cross',risk:'normal',strategy:'balanced',playPlan:'baseline'});
  restore();
  assert.equal(m.lastPoint.kind,'double-fault');
  assert.equal(m.lastPoint.label,'DOUBLE FAUTE ADVERSE');
  assert.equal(flashLabelForPoint(m.lastPoint),'DOUBLE FAUTE ADVERSE');
  assert.equal(m.finished,false);
});
