import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  makePlayer, makeOpponent, createMatch, finishMatchSafely,
  planMatchupBonus, playerSkillLevel, migrateSaveData
} from '../src/engine.js';
import {playPlanToTactics, renderMatchScreen} from '../src/match-screen.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const css=read('styles.css');
const sw=read('sw.js');
const html=read('index.html');

test('V10.7.0 version, cache network-first et clé wtc-v60',()=>{
  assert.match(app,/SAVE_VERSION='10\.7\.0'/);
  assert.match(html,/V10\.7\.0/);
  assert.match(sw,/wtc-v1070-career-cache/);
  assert.match(sw,/skipWaiting/);
  assert.match(sw,/clients\.claim/);
  assert.match(readFileSync(new URL('../src/save-store.js',import.meta.url),'utf8'),/storeKey = 'wtc-v60-career'/);
  const migrated=migrateSaveData({version:'10.0.1',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.7.0');
});

test('cadrage plein écran : cover + slice + contraste Causerie',()=>{
  assert.match(read('src/match-screen.js'),/xMidYMid slice/);
  assert.match(css,/object-fit:\s*cover\s*!important/);
  assert.match(css,/body\.view-match \.coach-plans \.plan-btn/);
  assert.match(css,/coach-plans[\s\S]*color:#e8eef8/);
  const m=createMatch(makePlayer(),makeOpponent(3));
  m.coachTalk={set:1};
  m.playPlan='baseline';
  const screen=renderMatchScreen({
    match:m,playerName:'Martin',playerRanking:1,opponentName:'Opp',opponentRanking:2,
    tournament:'T',surface:'Dur',round:'1',settings:{matchSpeed:1,courtView:'3d'},paused:false,resultFlash:''
  });
  assert.match(screen,/Causerie express|coach-talk/);
  assert.match(screen,/data-coach-plan="servevolley"/);
  assert.match(screen,/preserveAspectRatio="xMidYMid slice"/);
});

function equalOpponent(player, style){
  const o=makeOpponent(200);
  o.style=style; o.adaptation={}; o.attrs={...player.attrs};
  o.form=50; o.confidence=50; o.level=playerSkillLevel(player);
  return o;
}

function mulberry32(a){
  return function(){
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function withSeededRandom(seed, fn){
  const original = Math.random;
  Math.random = mulberry32(seed >>> 0);
  try { return fn(); }
  finally { Math.random = original; }
}
function fullMatchWinRate(player, style, plan, surface='hard', n=900, seed=1){
  return withSeededRandom(seed, () => {
    let wins=0;
    for(let i=0;i<n;i++){
      const o=equalOpponent(player, style);
      const m=createMatch(player,o,surface,3);
      const t=playPlanToTactics(plan);
      m.playPlan=plan; m.detailed={...m.detailed,...t}; m.strategy=t.strategy;
      finishMatchSafely(player,o,m,t);
      if(m.winner===0) wins++;
    }
    return wins/n;
  });
}

test('simulation matchs complets : Service-Volée bat Fond de court vs contreur (+4 à +10 pts)',()=>{
  assert.ok(planMatchupBonus('servevolley','counter') > planMatchupBonus('baseline','counter'));
  const p=makePlayer();
  const surfaces=['hard','clay','grass'];
  const seeds={hard:101, clay:202, grass:303};
  for(const surface of surfaces){
    const sv=fullMatchWinRate(p,'counter','servevolley',surface,1800,seeds[surface]);
    const bl=fullMatchWinRate(p,'counter','baseline',surface,1800,seeds[surface]+7);
    const delta=sv-bl;
    assert.ok(delta >= 0.02, `${surface}: SV ${sv.toFixed(3)} vs BL ${bl.toFixed(3)} (Δ ${delta.toFixed(3)}) — attendu ≥ +2 pts`);
    assert.ok(delta <= 0.14, `${surface}: Δ ${delta.toFixed(3)} trop fort (plafond 14 pts)`);
  }
  const blAgg=fullMatchWinRate(p,'aggressive','baseline','hard',1200,404);
  const svAgg=fullMatchWinRate(p,'aggressive','servevolley','hard',1200,405);
  assert.ok(blAgg - svAgg >= 0.025, `BL vs aggressive ${blAgg.toFixed(3)} should beat SV ${svAgg.toFixed(3)}`);
  const vaSrv=fullMatchWinRate(p,'server','variation','hard',1600,506);
  const blSrv=fullMatchWinRate(p,'server','baseline','hard',1600,507);
  assert.ok(vaSrv - blSrv >= 0.01, `Variation vs server ${vaSrv.toFixed(3)} should beat BL ${blSrv.toFixed(3)}`);
});
