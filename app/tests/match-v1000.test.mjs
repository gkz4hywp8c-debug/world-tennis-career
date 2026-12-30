import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  makePlayer, makeOpponent, createMatch, playPoint, playPointResolved,
  serveFaultChance, planMatchupBonus, surfaceParams, pointSituation,
  migrateSaveData, SURFACES
} from '../src/engine.js';
import {flashLabelForPoint, playPlanToTactics, momentumLean, renderMatchScreen} from '../src/match-screen.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const css=read('styles.css');
const sw=read('sw.js');
const html=read('index.html');

test('V10.5.7 version, cache network-first et clé wtc-v60',()=>{
  assert.match(app,/SAVE_VERSION='10\.5\.7'/);
  assert.match(html,/V10\.5\.7/);
  assert.match(sw,/wtc-v1057-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  const migrated=migrateSaveData({version:'9.9.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.5.7');
});

test('finishMatch anti-double-comptage (pause + recheck)',()=>{
  assert.match(app,/async function finishMatch\(\)\{/);
  assert.match(app,/const wasPaused=matchPaused/);
  assert.match(app,/matchPaused=true/);
  assert.match(app,/if\(!match\|\|match\.finished\)return;/);
  assert.match(app,/askConfirm\('Terminer immédiatement ce match \?'\)/);
});

test('badges POINT ! et DOUBLE FAUTE ADVERSE',()=>{
  // V10.4: suppress routine POINT ! spam; keep double-fault callouts.
  assert.equal(flashLabelForPoint({kind:'point-won',winner:0,server:0}),'');
  assert.equal(flashLabelForPoint({kind:'unforced-error',winner:1,server:0}),'');
  assert.equal(flashLabelForPoint({kind:'double-fault',winner:0,server:1}),'DOUBLE FAUTE ADVERSE');
  assert.equal(flashLabelForPoint({kind:'double-fault',winner:1,server:0}),'DOUBLE FAUTE');
  assert.equal(flashLabelForPoint({kind:'ace',winner:0,server:0}),'ACE !');
});

test('équilibre des 3 plans : DF Service-Volée / Variation plafonnés',()=>{
  const p=makePlayer(),o=makeOpponent(4);
  const rates={};
  for(const plan of ['baseline','servevolley','variation']){
    const m=createMatch(p,o,'hard',3);
    m.playPlan=plan; m.detailed={...m.detailed,...playPlanToTactics(plan)};
    m.server=0; m.serveAttempt=2; m.fatigue=[90,90];
    rates[plan]=serveFaultChance(m,playPlanToTactics(plan),2,0);
  }
  assert.ok(rates.servevolley < 0.18, `SV DF ${rates.servevolley}`);
  assert.ok(rates.variation < 0.2, `VAR DF ${rates.variation}`);
  assert.ok(rates.baseline <= rates.variation + 0.01);
});

test('avantage tactique plan × style adversaire',()=>{
  assert.ok(planMatchupBonus('servevolley','counter') > planMatchupBonus('servevolley','server'));
  assert.ok(planMatchupBonus('baseline','aggressive') > planMatchupBonus('baseline','counter'));
  assert.ok(planMatchupBonus('variation','server') > planMatchupBonus('variation','tactical'));
});

test('SURFACES branchés (serve/rally/stamina)',()=>{
  assert.equal(surfaceParams('clay').rally, SURFACES.clay.rally);
  assert.ok(surfaceParams('grass').serve > 1);
  assert.ok(surfaceParams('clay').rally > surfaceParams('hard').rally);
  assert.match(read('src/engine.js'),/surf\.serve/);
  assert.match(read('src/point-animation.js'),/surfKey==='clay'/);
});

test('moments clés adverses + momentum sans chiffres',()=>{
  const p=makePlayer(),o=makeOpponent(2),m=createMatch(p,o);
  m.sets=[{games:[5,6],points:[0,3],tie:false,tiePoints:[0,0]}];
  m.server=0;
  const against=pointSituation(m);
  assert.match(against.label,/BREAK CONTRE VOUS|SET ADVERSE|MATCH ADVERSE|BALLE/);
  assert.equal(typeof momentumLean(m),'number');
  const screen=renderMatchScreen({
    match:m,playerName:'Martin',playerRanking:1,opponentName:o.name,opponentRanking:2,
    tournament:'T',surface:'Dur',round:'1',settings:{matchSpeed:1,courtView:'3d'},paused:false,resultFlash:''
  });
  assert.match(screen,/momentum-rail/);
  assert.match(screen,/toggleCam/);
  assert.doesNotMatch(screen,/\d+%/);
});

test('causerie inter-set + AudioContext unique',()=>{
  assert.match(app,/applyCoachTalk/);
  assert.match(app,/match\.coachTalk/);
  assert.match(app,/ensureAudio/);
  assert.match(app,/sharedAudioCtx/);
  assert.match(css,/coach-talk/);
  assert.match(css,/circuit-ladder/);
});

test('vue 2D flatProject : joueurs dans le rectangle du court',()=>{
  const p=makePlayer(),o=makeOpponent(1),m=createMatch(p,o,'hard',3);
  m.courtView='2d';
  const html=renderMatchScreen({
    match:m,playerName:p.name,playerRanking:p.ranking,opponentName:o.name,opponentRanking:o.ranking,
    tournament:'T',surface:'Dur',round:'1',settings:{matchSpeed:1,courtView:'2d'},paused:false,resultFlash:''
  });
  assert.match(html,/cam-2d|view-2d|data-cam="2d"/);
  assert.match(html,/court-player-you/);
  const you=html.match(/court-player-you[^>]*data-base-x="([\d.]+)"[^>]*data-base-y="([\d.]+)"/);
  const opp=html.match(/court-player-opponent[^>]*data-base-x="([\d.]+)"[^>]*data-base-y="([\d.]+)"/);
  assert.ok(you&&opp,'player coords');
  const [[,yx,yy],[,ox,oy]]=[you,opp].map(m=>m);
  for(const [x,y] of [[+yx,+yy],[+ox,+oy]]){
    assert.ok(x>=28&&x<=172, `x ${x}`);
    assert.ok(y>=18&&y<=148, `y ${y}`);
  }
  assert.match(read('src/point-animation.js'),/export function flatProject/);
  assert.match(read('src/match-screen.js'),/flatProject/);
});
