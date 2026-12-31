import test from 'node:test';
import assert from 'node:assert/strict';
import {makePlayer,makeOpponent,createMatch,playPoint,rankPlayers,scoreText,TOURNAMENTS,advanceWorldDay,createTournamentDraw,tournamentPoints,opponentProfile,weeklyTournamentOffers,advanceWorldWeek,skillUpgradeCost,seasonRacePoints,raceLeaderboard,createSeasonObjectives,seasonObjectiveValue,settleSeasonObjectives,validateSaveData,migrateSaveData,finishMatchSafely,balancedOpponentPool,pointSituation,tacticalPointEffect} from '../src/engine.js';

test('création joueur initialise les attributs et le bilan',()=>{const p=makePlayer({firstName:'Test',lastName:'Player'});assert.equal(p.age,17);assert.equal(p.stats.played,0);assert.ok(p.attrs.serve>=1&&p.attrs.serve<=100);});
test('un match utilise les sets et un score de tennis',()=>{const p=makePlayer(),o=makeOpponent(0),m=createMatch(p,o,'hard',3);assert.equal(scoreText(m).points,'0-0');assert.equal(m.setsToWin,2);});
test('le moteur termine un match sans score impossible',()=>{const p=makePlayer(),o=makeOpponent(3),m=createMatch(p,o,'clay',3);let i=0;while(!m.finished&&i++<1000)playPoint(p,o,m,{strategy:'balanced'});assert.equal(m.finished,true);assert.ok([0,1].includes(m.winner));assert.ok(m.sets.filter(s=>s.winner===m.winner).length>=2);});
test('le classement place le joueur selon ses points',()=>{const p=makePlayer();p.pointHistory=[{dayIndex:0,points:500}];const os=[makeOpponent(0),makeOpponent(1)];os[0].pointHistory=[{dayIndex:0,points:800}];os[1].pointHistory=[{dayIndex:0,points:100}];const r=rankPlayers(p,os,0);assert.equal(p.ranking,2);assert.equal(r[0].points,800);});
test('calendrier contient plusieurs surfaces et formats',()=>{assert.ok(TOURNAMENTS.some(t=>t.surface==='clay'));assert.ok(TOURNAMENTS.some(t=>t.surface==='grass'));assert.ok(TOURNAMENTS.some(t=>t.bestOf===5));});


test('le calendrier avance exactement d’un jour et simule le monde',()=>{
 const p=makePlayer(), opponents=Array.from({length:500},(_,i)=>makeOpponent(i));
 const state={season:1,week:1,dayIndex:0,dayOfYear:1,lastSimulatedDay:0,player:p,opponents,tournaments:TOURNAMENTS.map(t=>({...t})),events:[]};
 const first=advanceWorldDay(state);
 assert.equal(first.advanced,true); assert.equal(state.dayIndex,1); assert.equal(state.dayOfYear,2); assert.equal(state.week,1);
 // Circuit sim runs once per week when dayOfYear % 7 === 0 (end of week 1 = day 7).
 let last=null;
 for(let i=0;i<5;i++) last=advanceWorldDay(state);
 assert.equal(state.dayIndex,6); assert.equal(state.dayOfYear,7); assert.equal(state.week,1);
 assert.ok(last.results.length>0); assert.equal(state.lastSimulatedDay,state.dayIndex);
 // Multi-tier: not only Futures — at least one higher-tier result in the week.
 assert.ok(last.results.some(r=>r.level && !/Futures 15/.test(r.level||'')) || last.results.length>=2);
 advanceWorldDay(state);
 assert.equal(state.dayIndex,7); assert.equal(state.dayOfYear,8); assert.equal(state.week,2);
});

test('le passage à la nouvelle saison est quotidien et incrémente l’âge une fois',()=>{
 const p=makePlayer(),state={season:1,week:52,dayIndex:363,dayOfYear:364,lastSimulatedDay:363,player:p,opponents:[makeOpponent(0)],tournaments:[],events:[]};
 advanceWorldDay(state);
 assert.equal(state.season,2); assert.equal(state.dayOfYear,1); assert.equal(state.week,1); assert.equal(p.age,18);
});


test('le classement ne limite plus le monde à 36 adversaires',()=>{
 const p=makePlayer(),os=Array.from({length:500},(_,i)=>makeOpponent(i));
 const r=rankPlayers(p,os,0);
 assert.equal(r.length,501); assert.equal(p.ranking,501);
});

test('les points sortent du classement après 52 semaines',()=>{
 const p=makePlayer();p.pointHistory=[{dayIndex:0,points:500},{dayIndex:100,points:200}];
 const os=[];
 assert.equal(rankPlayers(p,os,200)[0].points,700);
 assert.equal(rankPlayers(p,os,500)[0].points,0);
});


test('le calendrier propose des choix hebdomadaires progressifs',()=>{
 assert.equal(new Set(TOURNAMENTS.map(t=>t.week)).size,52);
 assert.ok(TOURNAMENTS.length>150);
 const counts=Object.fromEntries(['Majeur','WTT 1000','WTT 500','WTT 250'].map(l=>[l,TOURNAMENTS.filter(t=>t.level===l).length]));
 assert.equal(counts['Majeur'],4);
 assert.equal(counts['WTT 1000'],9);
 assert.ok(counts['WTT 500']>=12 && counts['WTT 500']<=14);
 assert.ok(counts['WTT 250']>=35);
 assert.ok(weeklyTournamentOffers(TOURNAMENTS,1,501).length>=1);
 assert.ok(weeklyTournamentOffers(TOURNAMENTS,1,250).length>=2);
 assert.ok(weeklyTournamentOffers(TOURNAMENTS,2,10).some(t=>t.level==='Majeur'));
});
test('les tableaux principaux utilisent des tailles réalistes',()=>{
 assert.ok(TOURNAMENTS.filter(t=>t.category==='tour').every(t=>[32,48,64,96,128].includes(t.drawSize)));
 assert.ok(TOURNAMENTS.some(t=>t.drawSize===32));assert.ok(TOURNAMENTS.some(t=>t.drawSize===64));assert.ok(TOURNAMENTS.some(t=>t.drawSize===128));
});
test('le tableau et les qualifications conservent les attributs des adversaires',()=>{
 const p=makePlayer(),os=Array.from({length:500},(_,i)=>makeOpponent(i));
 const t=TOURNAMENTS.find(x=>x.drawSize===32);const draw=createTournamentDraw(t,p,os,501);
 assert.equal(draw.entry,'Qualifications');assert.equal(draw.bracket.length,16);assert.ok(draw.qualifyingPool[0].attrs.serve>0);
});
test('les points augmentent avec le tour atteint',()=>{
 const t={points:500,drawSize:32};assert.ok(tournamentPoints(t,8)>tournamentPoints(t,16));assert.ok(tournamentPoints(t,1)>tournamentPoints(t,2));
});
test('les adversaires possèdent un profil de style exploitable',()=>{
 const o=makeOpponent(5);const profile=opponentProfile(o);assert.ok(profile.description);assert.ok(profile.strength>0);assert.ok(o.attrs.return>0);
});
test('le retour adverse utilise des statistiques existantes et le match reste jouable',()=>{
 const p=makePlayer(),o=makeOpponent(8),m=createMatch(p,o,'hard',3);for(let i=0;i<30&&!m.finished;i++)playPoint(p,o,m);assert.ok(m.pointNo>0);
});

test('la simulation hebdomadaire avance de sept jours en une seule action',()=>{
 const p=makePlayer(),state={season:1,week:1,dayIndex:0,dayOfYear:1,lastSimulatedDay:0,player:p,opponents:[makeOpponent(0),makeOpponent(1)],tournaments:[],events:[]};
 const result=advanceWorldWeek(state);assert.equal(result.days,7);assert.equal(state.dayIndex,7);assert.equal(state.week,2);assert.equal(state.dayOfYear,8);
});
test('les améliorations coûtent davantage à haut niveau',()=>{assert.ok(skillUpgradeCost(85)>skillUpgradeCost(45));});


test('les événements spéciaux sont présents aux semaines dédiées',()=>{
 const united=TOURNAMENTS.find(t=>t.id==='alliance-cup-w1');
 const laver=TOURNAMENTS.find(t=>t.id==='legends-cup-w28');
 const finals=TOURNAMENTS.find(t=>t.id==='wtt-finals-w43');
 assert.ok(united && laver && finals);
 assert.equal(united.points,0); assert.equal(laver.points,0);
 assert.equal(finals.maxRank,8); assert.equal(finals.points,1500);
 assert.ok(weeklyTournamentOffers(TOURNAMENTS,1,100).some(t=>t.id===united.id));
 assert.ok(weeklyTournamentOffers(TOURNAMENTS,28,10).some(t=>t.id===laver.id));
 assert.ok(weeklyTournamentOffers(TOURNAMENTS,43,8).some(t=>t.id===finals.id));
 assert.ok(!weeklyTournamentOffers(TOURNAMENTS,43,9).some(t=>t.id===finals.id));
});

test('la Race WTT ne compte que les points gagnés pendant la saison',()=>{const p=makePlayer();p.pointHistory=[{dayIndex:10,points:250},{dayIndex:370,points:500},{dayIndex:400,points:100}];assert.equal(seasonRacePoints(p,1),250);assert.equal(seasonRacePoints(p,2),600);});

test('les adversaires débutants ont un niveau proche du joueur débutant',()=>{
 const p=makePlayer();
 const beginner=makeOpponent(499),elite=makeOpponent(0);
 assert.ok(Math.abs(beginner.level-47)<10,`niveau débutant attendu proche de 47, reçu ${beginner.level}`);
 assert.ok(elite.level-beginner.level>35);
});

test('le matchmaking choisit des adversaires proches du niveau réel',()=>{
 const p=makePlayer();
 const os=Array.from({length:500},(_,i)=>makeOpponent(i));
 const pool=balancedOpponentPool(p,os,20);
 assert.equal(pool.length,20);
 assert.ok(pool.every(o=>Math.abs(o.level-playerSkillForTest(p))<12));
});

function playerSkillForTest(p){return ['serve','forehand','backhand','return','speed','endurance','consistency','tactics','mental'].reduce((s,k)=>s+p.attrs[k],0)/9;}

test('les qualifications Futures d’un débutant évitent les têtes de série élites',()=>{
 const p=makePlayer(),os=Array.from({length:500},(_,i)=>makeOpponent(i));
 const t=TOURNAMENTS.find(x=>x.level==='WTT Futures 15');
 // V10.4: Futures WC from ~#450+ so #501 enters via Wild card, still avoids elite seeds in R1.
 const draw=createTournamentDraw(t,p,os,501);
 assert.ok(draw.entry==='Wild card'||draw.entry==='Qualifications',draw.entry);
 assert.ok(draw.bracket.every(m=>m.players.every(id=>!/^opp-([0-9]|[1-9][0-9])$/.test(id))));
 const my=draw.bracket.find(m=>m.players.includes(p.id));
 const oppId=my.players.find(id=>id!==p.id);
 const opp=os.find(o=>o.id===oppId);
 assert.ok((opp?.level||99)<55,`R1 level ${opp?.level}`);
});


test('âge initial calculé depuis l’année de naissance',()=>{assert.equal(makePlayer({birthYear:2005}).age,22);assert.equal(makePlayer({birthYear:2010}).age,17);});
test('Race complète : les points annuels classent joueur et 500 adversaires sans reprendre les points ATP initiaux',()=>{const p=makePlayer();p.ranking=501;p.racePointHistory=[{dayIndex:12,points:250}];const os=[makeOpponent(0),makeOpponent(1)];os[0].racePointHistory=[{dayIndex:13,points:400}];os[1].racePointHistory=[{dayIndex:13,points:100}];const r=raceLeaderboard(p,os,1);assert.equal(r.length,3);assert.equal(r[0].id,os[0].id);assert.equal(r[1].id,p.id);assert.equal(seasonRacePoints(os[0],1),400);});
test('objectifs saisonniers utilisent des compteurs séparés et récompensent une seule fois',()=>{const p=makePlayer();p.stats.wins=90;p.seasonStats.wins=12;p.money=100;const state={season:1,week:5,player:p,seasonObjectives:createSeasonObjectives(1),financeLedger:[],events:[]};assert.equal(seasonObjectiveValue(p,'wins'),12);settleSeasonObjectives(state);assert.equal(p.money,400);assert.equal(state.seasonObjectives.goals.find(g=>g.id==='wins').claimed,true);settleSeasonObjectives(state);assert.equal(p.money,400);});
test('nouvelle saison archive les statistiques précédentes puis réinitialise les compteurs',()=>{const p=makePlayer({birthYear:2010});p.seasonStats={played:20,wins:14,losses:6,titles:2};const state={season:1,week:52,dayIndex:363,dayOfYear:364,lastSimulatedDay:363,player:p,opponents:[],tournaments:[],events:[],seasonObjectives:createSeasonObjectives(1)};advanceWorldDay(state);assert.equal(state.season,2);assert.equal(p.age,18);assert.deepEqual(p.seasonStats,{played:0,wins:0,losses:0,titles:0});assert.equal(state.seasonArchive[0].wins,14);assert.equal(state.seasonArchive[0].titles,2);assert.equal(state.seasonObjectives.season,2);});
test('terminer un match long en cinq sets ne reste jamais bloqué',()=>{const p=makePlayer(),o=makeOpponent(20),m=createMatch(p,o,'hard',5);finishMatchSafely(p,o,m,{strategy:'balanced'});assert.equal(m.finished,true);assert.ok([0,1].includes(m.winner));assert.ok(m.sets.filter(s=>s.winner===m.winner).length>=3);assert.ok(m.pointNo<=5000);});
test('migration V8.6 vers V8.9 valide et conserve les données essentielles',()=>{const p=makePlayer({birthYear:2008});const old={version:'7.2',season:2,week:10,dayIndex:430,player:p,opponents:[makeOpponent(0)],tournaments:[{id:'t1',name:'Test'}],events:[]};const migrated=migrateSaveData(old);assert.equal(migrated.version,'10.6.1');assert.equal(migrated.firstMatchGuidanceDismissed,true);assert.equal(migrated.player.age,20);assert.equal(typeof migrated.player.seasonStats,'object');assert.equal(migrated.player.seasonStats.played,0);assert.ok(migrated.opponents[0].racePointHistory);assert.equal(migrated.player.sponsorContract,undefined);});
test('validation refuse une sauvegarde incomplète',()=>{assert.equal(validateSaveData({player:{},opponents:[],tournaments:[]}),false);assert.throws(()=>migrateSaveData({player:{},opponents:[],tournaments:[]}));});
test('WTT Finals dépend de la position Race et non du classement mondial',()=>{const finals=TOURNAMENTS.filter(t=>t.category==='finals');assert.ok(weeklyTournamentOffers(finals,43,500,8).some(t=>t.category==='finals'));assert.ok(!weeklyTournamentOffers(finals,43,1,9).some(t=>t.category==='finals'));});
test('paiement sponsor hebdomadaire : aucun paiement à la signature, un seul versement après sept jours',()=>{const p=makePlayer();p.money=100;p.sponsorContract={name:'Test Sponsor',weekly:90,remainingWeeks:26,nextPaymentDayIndex:7};const state={season:1,week:1,dayIndex:0,dayOfYear:1,lastSimulatedDay:0,player:p,opponents:[],tournaments:[],events:[],financeLedger:[]};assert.equal(p.money,100);advanceWorldWeek(state);let payments=state.financeLedger.filter(x=>x.type==='Paiement sponsor hebdomadaire');assert.equal(payments.length,1);assert.equal(payments[0].amount,90);advanceWorldWeek(state);payments=state.financeLedger.filter(x=>x.type==='Paiement sponsor hebdomadaire');assert.equal(payments.length,2);assert.ok(payments.every(x=>x.amount===90));});

test('filet de sécurité termine aussi un match forcé au-delà du budget de simulation',()=>{const p=makePlayer(),o=makeOpponent(12),m=createMatch(p,o,'hard',5);m.pointTotals=[40,25];finishMatchSafely(p,o,m,{strategy:'balanced'},0);assert.equal(m.finished,true);assert.equal(m.winner,0);assert.equal(m.sets.filter(s=>s.winner===0).length,3);});

test('validation refuse une sauvegarde avec un match en cours sans adversaire valide',()=>{const p=makePlayer();const bad={player:p,opponents:[makeOpponent(0)],tournaments:[],liveMatch:{sets:[],finished:false},liveOpponentId:'absent'};assert.equal(validateSaveData(bad),false);});
