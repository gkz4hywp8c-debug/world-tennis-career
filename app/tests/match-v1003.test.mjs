import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  makePlayer, makeOpponent, createMatch, playPointResolved,
  pointSituation, roundLabel, migrateSaveData, awardPoint
} from '../src/engine.js';
import {PointAnimationController} from '../src/point-animation.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const css=read('styles.css');
const sw=read('sw.js');
const html=read('index.html');
const eng=read('src/engine.js');
const anim=read('src/point-animation.js');

test('V10.6.0 version, cache network-first et clé wtc-v60',()=>{
  assert.match(app,/SAVE_VERSION='10\.6\.0'/);
  assert.match(html,/V10\.6\.0/);
  assert.match(html,/application-version" content="10\.6\.0"/);
  assert.match(sw,/wtc-v1060-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  const migrated=migrateSaveData({version:'10.0.2',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.6.0');
});

test('bug1 : départ Match pendant match fini déclenche completeMatch sans double comptage',()=>{
  assert.match(app,/settleFinishedMatchIfNeeded/);
  assert.match(app,/resultSettled/);
  assert.match(app,/needsSettle/);
  assert.match(app,/if\(match\.resultSettled\)/);
});

test('bug2 : Causerie active pause le match après reload',()=>{
  assert.match(app,/matchPaused=!!\(match\?\.coachTalk\)/);
  assert.match(app,/if\(match\?\.coachTalk\) matchPaused=true/);
  assert.match(app,/match\.coachTalk\|\|view!=='match'/);
  assert.match(app,/if\(match\?\.coachTalk\)\{matchPaused=true/);
});

test('bug3 : continuation tournoi / modal résultat persistée',()=>{
  assert.match(app,/pendingMatchContinue/);
  assert.match(app,/resumePendingMatchContinue/);
  assert.match(eng,/pendingMatchContinue/);
});

test('bug4 : scoreboard garde le score pré-point pendant l’animation décisive',()=>{
  assert.match(app,/Freeze the PRE-point score/);
  assert.doesNotMatch(app,/if\(bigMoment\) pointScoreSnapshot/);
  // Snapshot is taken before playPointResolved
  const idxSnap=app.indexOf('pointScoreSnapshot=JSON.parse(JSON.stringify(match))');
  const idxPlay=app.indexOf('playPointResolved(player(),currentOpponent,match,readPointTactics())');
  assert.ok(idxSnap>0 && idxPlay>idxSnap);
});

test('bug5 : cadrage desktop meet + mobile slice/cover',()=>{
  assert.match(app,/courtPreserveRatio/);
  assert.match(app,/xMidYMid meet/);
  assert.match(app,/xMidYMid slice/);
  assert.match(css,/object-fit:\s*contain\s*!important/);
  assert.match(css,/min-width:821px/);
  assert.match(css,/object-fit:\s*cover\s*!important/);
});

function stubRand(seq){
  const real=Math.random;
  const q=[...seq];
  Math.random=()=>q.length?q.shift():0.42;
  return ()=>{Math.random=real;};
}

test('bug6 : balle de match convertie → JEU, SET ET MATCH ; sauvée → SAUVÉE',()=>{
  assert.match(eng,/situation\.matchPoint&&winner===0\) label='JEU, SET ET MATCH !'/);
  assert.match(eng,/situation\.matchPoint&&winner===1\) label='SAUVÉE !'/);
  assert.match(eng,/label==='MATCH !' && !match\.finished/);
  const p=makePlayer(),o=makeOpponent(2);
  // Match point on return at 5-4 40-30 best-of-3 after winning set 1.
  const m=createMatch(p,o,'hard',3);
  m.sets=[{games:[6,3],points:[0,0],tie:false,tiePoints:[0,0],winner:0},{games:[5,4],points:[3,2],tie:false,tiePoints:[0,0]}];
  m.server=1; m.serveAttempt=1; m.fatigue=[92,92];
  const sit=pointSituation(m);
  assert.equal(sit.matchPoint,true);
  assert.equal(sit.breakPoint,true);
  // No 1st-serve fault (0.5), then returner wins (0.99 > serve win prob).
  const restore=stubRand([0.5,0.99,0.5,0.5,0.5]);
  playPointResolved(p,o,m,{intent:'balanced',target:'center',serveTarget:'body',returnPlan:'deep',rallyPlan:'cross',risk:'normal',strategy:'balanced',playPlan:'baseline'});
  restore();
  assert.equal(m.lastPoint.label,'JEU, SET ET MATCH !');
  assert.equal(m.finished,true);
  assert.equal(m.winner,0);
});

test('bug6b : match point perdu affiche SAUVÉE et non MATCH',()=>{
  const p=makePlayer(),o=makeOpponent(3);
  const m=createMatch(p,o,'hard',3);
  m.sets=[{games:[6,3],points:[0,0],tie:false,tiePoints:[0,0],winner:0},{games:[5,4],points:[3,2],tie:false,tiePoints:[0,0]}];
  m.server=1; m.serveAttempt=1; m.fatigue=[92,92];
  assert.equal(pointSituation(m).matchPoint,true);
  // No fault, then server (opponent) holds — match continues.
  const restore=stubRand([0.5,0.05,0.5,0.5]);
  playPointResolved(p,o,m,{intent:'balanced',target:'center',serveTarget:'body',returnPlan:'deep',rallyPlan:'cross',risk:'normal',strategy:'balanced',playPlan:'baseline'});
  restore();
  assert.equal(m.finished,false);
  assert.equal(m.lastPoint.label,'SAUVÉE !');
});

test('bug7 : toggle cam conserve l’animation via getSnapshot/reattach',()=>{
  assert.match(anim,/getSnapshot\(/);
  assert.match(anim,/reattach\(/);
  assert.match(app,/getSnapshot\(\)/);
  assert.match(app,/reattach\(/);
  const ctrl=new PointAnimationController();
  assert.equal(typeof ctrl.getSnapshot,'function');
  assert.equal(typeof ctrl.reattach,'function');
});

test('bug8 : statut élimination Qualifications capitalisé',()=>{
  assert.equal(roundLabel(0,32),'Qualifications');
  assert.equal(roundLabel(-1,32),'Qualifications');
  assert.match(eng,/return 'Qualifications'/);
});
