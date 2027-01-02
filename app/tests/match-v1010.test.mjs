import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  makePlayer, makeOpponent, createMatch, playPointResolved, winChance,
  rankingPoints, rankPlayers, migrateSaveData, defendingPointHistory,
  createTournamentDraw, raceLeaderboard, advanceWorldWeek,
  TOURNAMENTS
} from '../src/engine.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const eng=read('src/engine.js');
const html=read('index.html');
const sw=read('sw.js');
const matchScreen=read('src/match-screen.js');

test('V10.8.0 version bump (title, meta, header, SW cache)',()=>{
  assert.match(app,/SAVE_VERSION='10\.8\.0'/);
  assert.match(html,/V10\.8\.0/);
  assert.match(html,/application-version" content="10\.8\.0"/);
  assert.match(html,/<small>V10\.8\.0<\/small>/);
  assert.match(sw,/wtc-v1080-career-cache/);
  assert.match(eng,/migrated\.version='10\.8\.0'/);
  const migrated=migrateSaveData({version:'10.0.4',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.8.0');
});

test('bug1 : points de départ étalés + sim multi-niveaux — top stable sur 3 saisons',()=>{
  assert.match(eng,/defendingPointHistory/);
  assert.match(eng,/Simulate the full weekly circuit once per week/);
  const hist=defendingPointHistory(12000,0);
  assert.ok(hist.length>=8);
  assert.ok(hist.every(e=>e.dayIndex<=0));
  assert.equal(hist.reduce((s,e)=>s+e.points,0),12000);
  // Fresh opponent uses defending spread, not a single day-0 blob.
  const o=makeOpponent(0);
  assert.ok(o.pointHistory.length>1);
  assert.equal(rankingPoints(o,0),o.pointHistory.reduce((s,e)=>s+e.points,0));

  const p=makePlayer();
  const opponents=Array.from({length:120},(_,i)=>makeOpponent(i));
  const state={season:1,week:1,dayIndex:0,dayOfYear:1,lastSimulatedDay:0,player:p,opponents,tournaments:TOURNAMENTS.map(t=>({...t})),events:[],financeLedger:[],seasonArchive:[],weeklyHistory:[],randomEvents:[],travel:{lastCountry:'France',consecutiveWeeksAway:0}};
  // 3 seasons × 52 weeks — use smaller field (120) for speed.
  for(let w=0;w<52*3;w++) advanceWorldWeek(state);
  rankPlayers(p,opponents,state.dayIndex);
  const top=opponents.slice().sort((a,b)=>(b.points||0)-(a.points||0))[0];
  assert.ok(top.points>=5000 && top.points<=18000,`top points unrealistic: ${top.points}`);
  // After season rollover, day-0-only migration renews defending points.
  const collapsed=makeOpponent(1);
  collapsed.pointHistory=[{dayIndex:0,points:9000}];
  const mig=migrateSaveData({version:'10.0.4',season:2,week:1,dayIndex:365,player:makePlayer(),opponents:[collapsed],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.ok(mig.opponents[0].pointHistory.length>1);
  assert.ok(rankingPoints(mig.opponents[0],365)>1000);
});

test('bug2 : fatigueGap pénalise le joueur fatigué',()=>{
  // Correct polarity: (playerFreshness - oppFreshness) — tired player gets a negative bias.
  assert.match(eng,/fatigueGap=\(\(match\.fatigue\?\.\[0\]\?\?100\)-\(match\.fatigue\?\.\[1\]\?\?100\)\)\*\.00035/);
  assert.doesNotMatch(eng,/fatigueGap=\(\(match\.fatigue\?\.\[1\]\?\?100\)-\(match\.fatigue\?\.\[0\]\?\?100\)\)\*\.00035/);
  const p=makePlayer(),o=makeOpponent(40);
  Object.assign(o.attrs,{...p.attrs});
  const fresh=createMatch(p,o,'hard',3); fresh.fatigue=[100,100];
  const tired=createMatch(p,o,'hard',3); tired.fatigue=[28,100];
  assert.ok(winChance(p,o,tired,'balanced')<winChance(p,o,fresh,'balanced'));
  const bias=(f0,f1)=>((f0-f1)*.00035);
  assert.ok(bias(28,100)<0);
  assert.ok(bias(100,28)>0);
  assert.ok(Math.abs(bias(28,100))>0.02);
});

test('bug3 : un seul tournoi par semaine',()=>{
  assert.match(app,/tournamentWeekLocked/);
  assert.match(app,/lastTournamentWeek/);
  assert.match(app,/Déjà un tournoi cette semaine/);
  assert.match(app,/Vous avez déjà joué un tournoi cette semaine/);
});

test('bug4 : repos traverse les semaines → staff + sponsor une fois',()=>{
  assert.match(app,/closeWeek\(state,weekBefore,seasonBefore\)/);
  assert.match(app,/processStaffContracts\(seasonBefore,weekBefore\)/); // lot 4 : salaire daté de la semaine finie
  assert.match(eng,/export function processSponsorPayment/);
  // restDays must call both on week boundary
  assert.match(app,/state\.week!==weekBefore\|\|state\.season!==seasonBefore/);
});

test('bug5 : ATP Finals construits depuis la Race top 8',()=>{
  const p=makePlayer(); p.id='player-1'; p.ranking=501;
  p.racePointHistory=[{dayIndex:10,points:5000}];
  const os=Array.from({length:20},(_,i)=>makeOpponent(i));
  // Give race points so top 8 by race ≠ top 8 by ranking.
  os.forEach((o,i)=>{ o.racePointHistory=[{dayIndex:12,points:i<8?4000-i*100:50}]; o.ranking=i+1; });
  // Player leads the race but is ranked 501.
  const race=raceLeaderboard(p,os,1);
  assert.equal(race[0].player,true);
  const finals=TOURNAMENTS.find(t=>t.category==='finals');
  const draw=createTournamentDraw(finals,p,os,1,{raceField:race.slice(0,8)});
  assert.equal(draw.entry,'Entrée directe');
  assert.equal(draw.qualifiers,0);
  assert.equal(draw.qualifyingPool.length,0);
  assert.equal(draw.bracket.length,4);
  const ids=draw.bracket.flatMap(m=>m.players);
  assert.ok(ids.includes(p.id));
  assert.equal(new Set(ids).size,8);
  // Ranking-only elites who are not in Race top 8 must not flood the field.
  const raceIds=new Set(race.slice(0,8).map(r=>r.id));
  assert.ok(ids.every(id=>raceIds.has(id)));
  assert.match(app,/raceField:raceBoard\.slice\(0,8\)/);
  assert.match(app,/t\.category==='finals'\?0:/);
});

test('bug6 : préparation tactique honore match.strategy',()=>{
  assert.match(app,/match\?\.strategy\|\|match\?\.preparation\?\.strategy\|\|d\.strategy/);
  assert.doesNotMatch(app,/const strategy=d\.strategy\|\|match\?\.strategy/);
  assert.match(matchScreen,/strategy:'balanced'/); // play-plan still defaults balanced
});

test('bug7 : fatigue adverse initialisée depuis opponent.energy',()=>{
  const p=makePlayer(); const o=makeOpponent(5); o.energy=42;
  const m=createMatch(p,o,'hard',3);
  assert.equal(m.fatigue[0],p.energy);
  assert.equal(m.fatigue[1],42);
  o.energy=10; // below clamp floor
  const m2=createMatch(p,o,'clay',3);
  assert.equal(m2.fatigue[1],35);
});
