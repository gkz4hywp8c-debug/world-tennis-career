import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {migrateSaveData,makePlayer,makeOpponent,createMatch} from '../src/engine.js';
import {projectCourt,buildPointSequence,frameAt,buildTimeline} from '../src/point-animation.js';
import {renderMatchScreen} from '../src/match-screen.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const css=read('styles.css');
const sw=read('sw.js');
const html=read('index.html');
const screen=read('src/match-screen.js');
const anim=read('src/point-animation.js');

test('V10.5.7 version, cache network-first et clé wtc-v60',()=>{
  assert.match(app,/SAVE_VERSION='10\.5\.7'/);
  assert.match(html,/V10\.5\.7/);
  assert.match(sw,/wtc-v1057-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  assert.match(sw,/networkFirst|NETWORK_FIRST/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  const migrated=migrateSaveData({version:'9.6.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.5.7');
});

test('badges flash/pause au filet, adversaire non couvert',()=>{
  assert.match(css,/point-flash\.flash-net/);
  assert.match(css,/top:46%!important|inset:46%/);
  assert.match(screen,/flash-net/);
  assert.match(screen,/flash-pause/);
  assert.match(screen,/PAUSE/);
  assert.match(screen,/data-draw-scale/);
  const p=makePlayer(),o=makeOpponent(1),m=createMatch(p,o,'clay',3);
  m.lastPoint={winner:1,kind:'unforced-error',label:'Faute',shots:3,server:0};
  const out=renderMatchScreen({match:m,playerName:'Martin',playerRanking:120,opponentName:'Morin',opponentRanking:80,tournament:'RG',surface:'clay',round:'1er tour',pointAnimating:true,paused:false,settings:{},resultFlash:'FAUTE'});
  assert.match(out,/flash-net/);
  assert.match(out,/FAUTE|Faute|flash-badge/i);
  const silent=renderMatchScreen({match:m,playerName:'Martin',playerRanking:120,opponentName:'Morin',opponentRanking:80,tournament:'RG',surface:'clay',round:'1er tour',pointAnimating:true,paused:false,settings:{},resultFlash:''});
  assert.doesNotMatch(silent,/>FAUTE</);
  const paused=renderMatchScreen({match:m,playerName:'Martin',playerRanking:120,opponentName:'Morin',opponentRanking:80,tournament:'RG',surface:'clay',round:'1er tour',pointAnimating:false,paused:true,settings:{}});
  assert.match(paused,/PAUSE/);
  assert.doesNotMatch(paused,/FAUTE/);
});

test('layout Match desktop ≥821px sans chevauchement',()=>{
  assert.match(css,/@media\(min-width:821px\)/);
  assert.match(css,/grid-template-rows:auto auto minmax\(280px,1fr\) auto/);
  assert.match(css,/object-fit:contain/);
  assert.match(screen,/preserveAspectRatio="xMidYMid slice"/);
});

test('entraînement : gain bouton = gain moteur (+2)',()=>{
  assert.match(app,/'Service',gainLabel\('serve'\),'−12% énergie'/);
  assert.match(app,/Coup droit/); assert.match(app,/−12% énergie/); // le « +2 niveau » affiché est contrôlé à l'écran dans lot6-regles
  assert.match(app,/'Vitesse',gainLabel\('speed'\),'−14% énergie'/);
  assert.match(app,/function trainingGain/);
  assert.match(app,/trainingGain\(attr/);
  assert.match(app,/return 2/);
  assert.match(app,/trainingEnergyCost/);
  assert.match(app,/attr==='speed'\)return 14/);
  assert.match(app,/'Soins récupération','\+28% énergie'/); assert.match(app,/trainBtn\('secondary','recovery',250/);
});

test('balle bornée + adversaire agrandi + projecteurs inclinés',()=>{
  const far=projectCourt(50,22,0);
  const near=projectCourt(50,142,0);
  assert.ok(far.s<near.s,`far ${far.s} < near ${near.s}`);
  assert.ok(far.s/near.s>=0.70 && far.s/near.s<=0.80,`ratio ${far.s/near.s}`);
  assert.ok(near.s>far.s);
  const high=projectCourt(50,40,40);
  assert.ok(high.y>=10,`ball sky clamp ${high.y}`);
  assert.match(anim,/clamp\([^,]+,\s*10,\s*152\)/);
  assert.match(anim,/ballR=clamp/);
  assert.match(screen,/floodlight-mast/);
  assert.match(screen,/floodlight-mast left[\s\S]*line x1="50"/);
  assert.doesNotMatch(screen,/base\.s \* 1\.85|farBoost/);
  assert.match(anim,/pointLastHitter|pointOutcomeIsError/);
  assert.doesNotMatch(screen.slice(screen.indexOf('floodlights'),screen.indexOf('floodlights')+900),/<rect x="28" y="8" width="2" height="22"/);
});

test('filtres calendrier wrap + zones tactiles + labels ≥11px',()=>{
  assert.match(css,/\.filter-pills\{flex-wrap:wrap!important/);
  assert.match(css,/sb-head > span[\s\S]*font-size:11px!important/);
  assert.match(css,/plan-btn \.plan-label\{font-size:11px!important/);
  assert.match(css,/match-back\{[\s\S]*min-height:44px!important/);
  assert.match(css,/icon-btn\{[\s\S]*min-height:44px!important|icon-btn[\s\S]*height:44px!important/);
});

test('historique vide masqué + actualités presse réelle',()=>{
  assert.match(app,/weeklyHistory\|\|\[\]\)\.length\?/);
  assert.match(app,/Pas encore d’historique hebdomadaire|Pas encore d'historique hebdomadaire/);
  assert.match(app,/pressReputation/);
  assert.match(app,/Réputation presse|Très bonne presse|Presse favorable|Image neutre|Presse critique/);
  assert.doesNotMatch(app,/IMAGE PUBLIQUE<\/small><b>\$\{\(p\.popularity\|\|50\)>75\?'Star montante'/);
  assert.doesNotMatch(app,/'En développement'/);
});
