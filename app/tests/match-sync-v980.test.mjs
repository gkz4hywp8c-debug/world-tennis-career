import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {migrateSaveData,makePlayer,makeOpponent,createMatch,playPointResolved,awardPoint} from '../src/engine.js';
import {
  buildPointSequence,buildTimeline,frameAt,projectCourt,
  pointLastHitter,pointOutcomeIsError,resultFlashProgress
} from '../src/point-animation.js';
import {renderMatchScreen,flashLabelForPoint} from '../src/match-screen.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const css=read('styles.css');
const sw=read('sw.js');
const html=read('index.html');
const anim=read('src/point-animation.js');

test('V10.5.7 version, cache network-first et clé wtc-v60',()=>{
  assert.match(app,/SAVE_VERSION='10\.5\.7'/);
  assert.match(html,/V10\.5\.7/);
  assert.match(sw,/wtc-v1057-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  const migrated=migrateSaveData({version:'9.7.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.5.7');
});

test('serveur animé = serveur du point sur plusieurs jeux',()=>{
  const p=makePlayer(),o=makeOpponent(2),m=createMatch(p,o,'hard',3);
  for(let i=0;i<12;i++){
    const beforeServer=m.server;
    playPointResolved(p,o,m,{intent:'balanced',rallyPlan:'cross',serveTarget:'body'});
    const last=m.lastPoint;
    assert.equal(last.server,beforeServer,'lastPoint.server is who served the point');
    const seq=buildPointSequence(m,last);
    assert.equal(seq[0].y>80,last.server===0,'bottom serves when server=0');
    assert.equal(seq[0].y<80,last.server===1,'top serves when server=1');
    const screen=renderMatchScreen({
      match:m,playerName:'Martin',playerRanking:1,opponentName:o.name,opponentRanking:2,
      tournament:'T',surface:'hard',round:'1',pointAnimating:true,
      scoreMatch:JSON.parse(JSON.stringify(m)),settings:{},paused:false,resultFlash:''
    });
    // Pip must follow the point server even if board server already flipped.
    const pipOnPlayer=screen.includes('sb-row serving') && /sb-row serving[\s\S]*?sb-name">MARTIN|serving[\s\S]*MARTIN/i.test(screen);
    if(last.server===0) assert.match(screen,/sb-row serving[\s\S]*?sb-name">MARTIN/i);
    else assert.match(screen,/sb-row serving[\s\S]*?sb-name">/i);
  }
});

test('auteur faute / coup gagnant = joueur qui marque',()=>{
  const combos=[
    {kind:'winner',winner:0,server:0,shots:4},
    {kind:'winner',winner:0,server:1,shots:5},
    {kind:'rally-winner',winner:1,server:0,shots:5},
    {kind:'point-won',winner:0,server:1,shots:6},
    {kind:'unforced-error',winner:1,server:0,shots:4},
    {kind:'unforced-error',winner:1,server:1,shots:5},
    {kind:'forced-error',winner:1,server:0,shots:4},
    {kind:'forced-error',winner:1,server:1,shots:6},
    {kind:'forced-error',winner:0,server:1,shots:5},
    {kind:'ace',winner:0,server:0,shots:1},
    {kind:'ace-against',winner:1,server:1,shots:1},
    {kind:'double-fault',winner:1,server:0,shots:1},
  ];
  for(const c of combos){
    const expect=pointLastHitter(c.kind,c.winner,c.server);
    const seq=buildPointSequence({server:c.server,sets:[{points:[0,0]}]},{...c,choices:{intent:'aggressive',rallyPlan:'cross'},courtSideX:34});
    const h=buildTimeline(seq).hits.at(-1).p;
    assert.equal(h,expect,`${c.kind} w${c.winner} s${c.server} shots${c.shots}`);
    if(pointOutcomeIsError(c.kind)) assert.ok(['net','miss'].includes(seq.at(-1).role));
    else if(c.kind.startsWith('ace')) assert.equal(seq.at(-1).role,'out');
    else assert.ok(['winner','miss','out'].includes(seq.at(-1).role));
  }
});

test('badge résultat masqué avant impact et purgeable entre points',()=>{
  assert.match(app,/pointResultFlash/);
  assert.match(app,/onResult:/);
  assert.match(anim,/resultFlashProgress/);
  const seq=buildPointSequence({server:0},{server:0,shots:5,kind:'winner',winner:0,choices:{},courtSideX:34});
  const tl=buildTimeline(seq);
  const at=resultFlashProgress(tl);
  assert.ok(at>0.5 && at<1);
  const early=frameAt(tl,tl.total*0.2);
  const late=frameAt(tl,tl.total*Math.min(0.99,at+0.02));
  assert.ok(early&&late);
  // Render without resultFlash → no FAUTE/COUP badge.
  const p=makePlayer(),o=makeOpponent(1),m=createMatch(p,o,'clay',3);
  m.lastPoint={winner:1,kind:'unforced-error',label:'FAUTE',shots:3,server:0};
  const quiet=renderMatchScreen({match:m,playerName:'A',playerRanking:1,opponentName:'B',opponentRanking:2,tournament:'T',surface:'clay',round:'1',pointAnimating:true,resultFlash:'',paused:false,settings:{}});
  assert.doesNotMatch(quiet,/>FAUTE</);
  // V10.4: routine FAUTE/POINT flashes suppressed — decisive badges still render.
  assert.equal(flashLabelForPoint(m.lastPoint),'');
  m.lastPoint={winner:0,kind:'ace',label:'ACE !',shots:1,server:0};
  const shown=renderMatchScreen({match:m,playerName:'A',playerRanking:1,opponentName:'B',opponentRanking:2,tournament:'T',surface:'clay',round:'1',pointAnimating:true,resultFlash:flashLabelForPoint(m.lastPoint),paused:false,settings:{}});
  assert.match(shown,/>ACE !</);
  assert.match(app,/pointResultFlash=''/);
  assert.match(app,/togglePause[\s\S]*renderView\(\)/);
});

test('échelle adversaire strictement inférieure au joueur proche',()=>{
  const far=projectCourt(50,22,0), near=projectCourt(50,142,0);
  assert.ok(far.s<near.s);
  const ratio=far.s/near.s;
  assert.ok(ratio>=0.70 && ratio<=0.80,`ratio ${ratio}`);
  assert.doesNotMatch(read('src/match-screen.js'),/base\.s \* 1\.85/);
  assert.doesNotMatch(anim,/farBoost/);
});

test('Retour auto-width et icônes centrées',()=>{
  assert.match(css,/match-back[^\{]*\{[^}]*width:auto!important/);
  assert.match(css,/min-width:44px/);
  assert.match(css,/padding:0 14px!important/);
  assert.match(css,/icon-btn:not\(\.match-back\)/);
  assert.match(css,/justify-content:center/);
  assert.match(css,/padding:0!important/);
});
