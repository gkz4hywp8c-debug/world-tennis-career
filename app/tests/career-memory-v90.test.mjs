import test from 'node:test';
import assert from 'node:assert/strict';
import {makePlayer,makeOpponent,createMatch,migrateSaveData,validateSaveData} from '../src/engine.js';
import {ensureCareerMemory,recordCompletedMatch,addTournamentTrophy,headToHead,preMatchRivalryLine} from '../src/career-memory.js';
import {readFileSync} from 'node:fs';

function stateFixture(){
 const player=makePlayer({firstName:'Alex',lastName:'Martin'});
 const opponent=makeOpponent(4);
 return {version:'8.9.3',season:1,week:2,dayIndex:9,player,opponents:[opponent],rivalries:{},events:[],tournaments:[]};
}

test('ancienne sauvegarde V8.9.3 migrée sans erreur et sans doublon',()=>{
 const s=stateFixture();s.player.history=[{date:'2026-12-01T10:00:00.000Z',opponent:s.opponents[0].name,win:true,tournament:'ITF M15',score:'6-4 6-2',surface:'hard'}];
 s.rivalries[s.opponents[0].id]={name:s.opponents[0].name,played:1,wins:1,losses:0,meetings:[{season:1,week:1,tournament:'ITF M15',win:true,score:'6-4 6-2',surface:'hard'}]};
 const migrated=migrateSaveData(s);ensureCareerMemory(migrated);ensureCareerMemory(migrated);
 assert.equal(migrated.version,'10.8.0');assert.equal(migrated.careerMoments.filter(m=>m.type==='first-win').length,1);
 assert.equal(Object.values(migrated.rivalries)[0].played,1);assert.equal(validateSaveData(migrated),true);
});

test('un titre crée exactement un trophée et un moment, même après rechargement',()=>{
 const s=stateFixture();const data={tournament:'Open de Test',level:'ATP 250',season:1,week:2,surface:'clay',opponent:'Mateo',score:'6-4 3-6 6-2',date:'24 décembre 2026'};
 const first=addTournamentTrophy(s,data);assert.equal(first.created,true);assert.equal(s.player.trophyHistory.length,1);assert.equal(s.careerMoments.filter(m=>m.type==='first-title').length,1);
 const reloaded=structuredClone(s);ensureCareerMemory(reloaded);const second=addTournamentTrophy(reloaded,data);
 assert.equal(second.created,false);assert.equal(reloaded.player.trophyHistory.length,1);assert.equal(reloaded.careerMoments.filter(m=>m.type==='first-title').length,1);
 assert.equal(reloaded.player.trophyHistory[0].opponent,'Mateo');assert.equal(reloaded.player.trophyHistory[0].score,'6-4 3-6 6-2');
});

test('face à face correct après une victoire puis une défaite',()=>{
 const s=stateFixture();const opponent=s.opponents[0];
 s.rivalries[opponent.id]={name:opponent.name,meetings:[{date:'2026-12-02',win:false,score:'4-6 3-6',surface:'clay'},{date:'2026-12-01',win:true,score:'6-4 6-3',surface:'hard'}]};
 const h=headToHead(s.rivalries[opponent.id]);assert.equal(h.wins,1);assert.equal(h.losses,1);assert.equal(h.played,2);assert.equal(h.streak,'1 défaite');assert.equal(h.last.surface,'clay');assert.equal(h.official,false);
});

test('première victoire ne se déclenche qu’une seule fois',()=>{
 const s=stateFixture();const args={win:true,opponent:'Mateo',opponentRanking:145,tournament:'ITF M15',score:'6-3 6-4',surface:'hard',round:32,firstSetLost:false,previousRank:500,nextRank:450};
 assert.equal(recordCompletedMatch(s,args).filter(m=>m.type==='first-win').length,1);
 assert.equal(recordCompletedMatch(s,args).filter(m=>m.type==='first-win').length,0);
 assert.equal(s.careerMoments.filter(m=>m.type==='first-win').length,1);
});

test('états vides propres pour un nouveau joueur',()=>{
 const s=stateFixture();ensureCareerMemory(s);assert.deepEqual(s.careerMoments,[]);assert.deepEqual(s.player.trophyHistory,[]);assert.equal(Object.values(s.rivalries).length,0);
});

test('rival officiel à partir de trois rencontres et série calculée',()=>{
 const h=headToHead({meetings:[{date:'2026-12-03',win:true},{date:'2026-12-02',win:true},{date:'2026-12-01',win:false}]});
 assert.equal(h.official,true);assert.equal(h.played,3);assert.equal(h.streak,'2 victoires');
});

test('classements franchis enregistrés une seule fois',()=>{
 const s=stateFixture();recordCompletedMatch(s,{win:false,opponent:'Mateo',opponentRanking:120,tournament:'Open',score:'4-6 4-6',surface:'hard',round:32,firstSetLost:false,previousRank:230,nextRank:180});
 assert.equal(s.careerMoments.filter(m=>m.type==='top-200').length,1);
});

test('écran Match inchangé hors court : mêmes zones, choix et bouton principal',()=>{
 const current=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');
 assert.match(current,/match-scoreboard|score-capsule/);assert.match(current,/data-coach-plan|toggleHighlights|moments-btn/);assert.match(current,/stadium-3d/);assert.match(current,/id=\"finishMatch\"/);
 assert.equal((current.match(/id=\"pointCourt\"/g)||[]).length,1);
});

test('la ligne de face-à-face existe avant le premier point seulement',()=>{const rival={meetings:[{date:'2026-12-02',win:true},{date:'2026-12-01',win:false}]};assert.equal(preMatchRivalryLine(rival,0),'Face à face, 1 victoire à 1 pour vous.');assert.equal(preMatchRivalryLine(rival,1),'');});

test('le prochain match n’est plus auto-créé dans Continuer (Match suivant volontaire)',()=>{
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 const complete=app.slice(app.indexOf('function completeMatch(){'),app.indexOf('\nfunction tournamentOpponent',app.indexOf('function completeMatch(){')));
 const resume=app.slice(app.indexOf('function resumePendingMatchContinue(){'),app.indexOf('\nconst STAFF_CATALOG',app.indexOf('function resumePendingMatchContinue(){')));
 const startNext=app.slice(app.indexOf('function startNextTournamentMatch(){'),app.indexOf('\nfunction resumePendingMatchContinue(){'));
 assert.match(complete,/pendingMatchContinue/);
 assert.match(complete,/resumePendingMatchContinue\(\)/);
 // Next match must NOT be spun up inside completeMatch nor Continuer — only via Match suivant.
 assert.doesNotMatch(complete,/match=prepareNewMatch|match=createMatch/);
 assert.match(resume,/onContinue:\(\)=>\{/);
 assert.match(resume,/if\(consumed\) return/);
 assert.doesNotMatch(resume,/match=prepareNewMatch|match=createMatch/);
 assert.match(resume,/Never auto-start the next match/);
 assert.match(startNext,/match=prepareNewMatch\(createMatch/);
});
