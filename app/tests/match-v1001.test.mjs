import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  makePlayer, makeOpponent, createMatch, playPointResolved,
  planMatchupBonus, surfaceParams, SURFACES, isHighlightSituation,
  migrateSaveData, pointSituation
} from '../src/engine.js';
import {playPlanToTactics, renderMatchScreen, flashLabelForPoint} from '../src/match-screen.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const css=read('styles.css');
const sw=read('sw.js');
const html=read('index.html');

test('V10.6.1 version, cache network-first et clé wtc-v60',()=>{
  assert.match(app,/SAVE_VERSION='10\.6\.1'/);
  assert.match(html,/V10\.6\.1/);
  assert.match(sw,/wtc-v1061-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  const migrated=migrateSaveData({version:'10.0.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.6.1');
});

test('duel tactique : table de matchup orientée correctement (matchs complets couverts en V10.4.0)',()=>{
  assert.ok(planMatchupBonus('servevolley','counter') - planMatchupBonus('baseline','counter') >= 0.006);
  assert.ok(planMatchupBonus('baseline','aggressive') - planMatchupBonus('servevolley','aggressive') >= 0.004);
  assert.ok(planMatchupBonus('variation','server') - planMatchupBonus('baseline','server') >= 0.003);
  assert.match(read('src/engine.js'),/toServer/);
});

test('SURFACES.rally lu dans le moteur',()=>{
  assert.equal(surfaceParams('clay').rally, SURFACES.clay.rally);
  assert.match(read('src/engine.js'),/surf\.rally/);
  assert.match(read('src/engine.js'),/surfRally|rallyBoost|rallyLoad/);
});

test('Moments forts : barre sans plans mid-set + helper highlights',()=>{
  assert.match(app,/highlightsOnly/);
  assert.match(app,/isHighlightSituation/);
  assert.match(app,/skipOrdinaryPoints/);
  assert.match(app,/toggleHighlights/);
  assert.doesNotMatch(read('src/match-screen.js'),/plan-capsule/);
  assert.match(read('src/match-screen.js'),/moments-btn|toggleHighlights/);
  assert.match(read('src/match-screen.js'),/data-coach-plan/);
  const p=makePlayer(),o=makeOpponent(2),m=createMatch(p,o);
  m.sets=[{games:[3,4],points:[0,0],tie:false,tiePoints:[0,0]}];
  m.server=1; m.sets[0].points=[3,2]; // 40-30 return = break point
  assert.equal(isHighlightSituation(m), true);
  m.sets=[{games:[1,1],points:[1,1],tie:false,tiePoints:[0,0]}];
  m.server=0;
  assert.equal(isHighlightSituation(m), false);
  const screen=renderMatchScreen({
    match:m,playerName:'Martin',playerRanking:1,opponentName:o.name,opponentRanking:2,
    tournament:'T',surface:'Dur',round:'1',settings:{matchSpeed:1,courtView:'3d',highlightsOnly:true},paused:false,resultFlash:''
  });
  assert.match(screen,/Moments forts/);
  assert.doesNotMatch(screen,/data-play-plan/);
  assert.doesNotMatch(screen,/\d+%/);
});

test('cadrage slice + fatigue visible + en-tête Actualités',()=>{
  assert.match(read('src/match-screen.js'),/xMidYMid slice/);
  assert.match(read('src/match-screen.js'),/effort-sign|breath|sweat/);
  assert.match(read('src/point-animation.js'),/fatigue/);
  assert.match(css,/page-head\{[^}]*display:\s*flex/s);
  assert.match(css,/head-rank/);
  assert.match(css,/breath-pulse|sweat-drip/);
  assert.match(css,/object-fit:\s*cover/);
});
