import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {
  makePlayer, makeOpponent, createMatch, finishMatchSafely, migrateSaveData,
  TOURNAMENTS, advanceWorldWeek, advanceWorldDay, rankPlayers, rankingPoints,
  strategyMatchupBonus, recommendedStrategy, matchPrizeMoney, applyMatchResult,
  refreshOpponentPoolForNewSeason, validateSaveData
} from '../src/engine.js';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFileSync(join(root,name),'utf8');
const app=read('src/app.js');
const eng=read('src/engine.js');
const html=read('index.html');
const sw=read('sw.js');
const matchScreen=read('src/match-screen.js');
const manifest=read('manifest.webmanifest');

test('V10.7.0 version bump (title, meta, header, SW cache)',()=>{
  assert.match(app,/SAVE_VERSION='10\.7\.0'/);
  assert.match(html,/V10\.7\.0/);
  assert.match(html,/application-version" content="10\.7\.0"/);
  assert.match(html,/<small>V10\.7\.0<\/small>/);
  assert.match(sw,/wtc-v1070-career-cache/);
  assert.match(manifest,/"version"\s*:\s*"10\.7\.0"/);
  assert.match(eng,/migrated\.version='10\.7\.0'/);
  const migrated=migrateSaveData({version:'10.1.0',season:1,week:1,dayIndex:0,player:makePlayer(),opponents:[makeOpponent(0)],tournaments:[{id:'t',name:'T'}],events:[]});
  assert.equal(migrated.version,'10.7.0');
});

test('A : aucun plan tactique n’est dominant contre tous les styles',()=>{
  const styles=['allround','baseline','counter','aggressive','server','servevolley','tactical'];
  const strats=['balanced','aggressive','defensive','variation','backhand','net'];
  const wins={};
  for (const st of strats) wins[st]=0;
  for (const style of styles) {
    let best=null, bestV=-99;
    for (const st of strats) {
      const v=strategyMatchupBonus(st, style, 'hard') + strategyMatchupBonus(st, style, 'clay') + strategyMatchupBonus(st, style, 'grass');
      if (v>bestV) { bestV=v; best=st; }
    }
    wins[best]++;
  }
  assert.ok(wins.balanced < styles.length, `balanced wins every style niche: ${JSON.stringify(wins)}`);
  assert.ok(Object.values(wins).filter(n=>n>0).length>=4, `too few niches used: ${JSON.stringify(wins)}`);
  // Deterministic niche polarity (avoids flaky monte-carlo noise)
  assert.ok(strategyMatchupBonus('defensive','aggressive','clay') > strategyMatchupBonus('balanced','aggressive','clay') + 0.02);
  assert.ok(strategyMatchupBonus('variation','server','hard') > strategyMatchupBonus('balanced','server','hard') + 0.02);
  // Clay must not be a "Faire jouer" monoculture
  {
    const clayWins={};
    for (const st of strats) clayWins[st]=0;
    for (const style of styles) {
      let best=null,bestV=-99;
      for (const st of strats) {
        const v=strategyMatchupBonus(st, style, 'clay');
        if (v>bestV){bestV=v;best=st;}
      }
      clayWins[best]++;
    }
    assert.ok(clayWins.defensive <= 2, `Faire jouer dominates clay: ${JSON.stringify(clayWins)}`);
  }
  assert.equal(recommendedStrategy({style:'aggressive'},'clay'),'defensive');
});

test('B : classement 500 peuplé et n°1 réaliste sur 3 saisons',()=>{
  const p=makePlayer();
  const state={season:1,week:1,dayIndex:0,dayOfYear:1,player:p,opponents:Array.from({length:500},(_,i)=>makeOpponent(i)),tournaments:TOURNAMENTS.map(t=>({...t})),events:[],financeLedger:[],seasonArchive:[],weeklyHistory:[],randomEvents:[],travel:{lastCountry:'France',consecutiveWeeksAway:0},rivalries:{}};
  for (let w=0;w<52*3;w++) advanceWorldWeek(state);
  rankPlayers(state.player, state.opponents, state.dayIndex);
  const ranked=[...state.opponents].sort((a,b)=>(b.points||0)-(a.points||0));
  const withPts=ranked.filter(x=>(x.points||0)>0).length;
  assert.ok(withPts>=480, `only ${withPts}/500 have points`);
  assert.ok(ranked[0].points>=7500 && ranked[0].points<=14000, `n°1 points=${ranked[0].points}`);
  assert.ok(ranked[149].points>0, `n°150 empty (${ranked[149].points})`);
  assert.equal(state.opponents.length,500);
});

test('1 : calendrier saisonnier réaliste (4 Majeurs, surfaces, off-season)',()=>{
  const byLevel={};
  for (const t of TOURNAMENTS) byLevel[t.level]=(byLevel[t.level]||0)+1;
  assert.equal(byLevel['Majeur'],4);
  assert.equal(byLevel['WTT 1000'],9);
  assert.ok(byLevel['WTT 500']>=12 && byLevel['WTT 500']<=14);
  assert.ok(byLevel['WTT 250']>=35);
  const majors=TOURNAMENTS.filter(t=>t.level==='Majeur').sort((a,b)=>a.week-b.week);
  assert.deepEqual(majors.map(t=>t.surface),['hard','clay','grass','hard']);
  assert.ok(majors[0].week<=4);
  assert.ok(majors[1].week>=18 && majors[1].week<=24);
  assert.ok(majors[2].week>=24 && majors[2].week<=28);
  assert.ok(majors[3].week>=30 && majors[3].week<=36);
  const finals=TOURNAMENTS.find(t=>t.category==='finals');
  assert.ok(finals && finals.week>=42 && finals.week<=45);
  // Off-season weeks: no Majeur / 1000 / 500
  for (const w of [46,47,48,49,50,51,52]) {
    const top=TOURNAMENTS.filter(t=>t.week===w && (t.level==='Majeur'||t.level==='WTT 1000'||t.level==='WTT 500'));
    assert.equal(top.length,0, `top tier in off-season week ${w}`);
  }
  assert.doesNotMatch(eng,/week%4/);
});

test('2 : IA vieillit, dérive d’attributs, retraites et newcomers',()=>{
  const opponents=Array.from({length:500},(_,i)=>makeOpponent(i));
  opponents[0].age=36; opponents[0].level=50; opponents[0].attrs={...opponents[0].attrs};
  const beforeServe=opponents[10].attrs.serve;
  const beforeIds=new Set(opponents.map(o=>o.id));
  const state={season:2,dayIndex:364,opponents,events:[]};
  refreshOpponentPoolForNewSeason(state);
  assert.equal(state.opponents.length,500);
  assert.ok(state.opponents.some(o=>!beforeIds.has(o.id)),'expected newcomers');
  assert.ok(state.opponents.every(o=>Number.isFinite(o.age)));
  const young=state.opponents.find(o=>o.age<=21);
  assert.ok(young);
  assert.match(eng,/refreshOpponentPoolForNewSeason/);
  assert.match(eng,/o\.age = \(Number\(o\.age\) \|\| 20\) \+ 1/);
});

test('3 : entraînement bloqué si blessé',()=>{
  assert.match(app,/if\(p\.injury\)\{alert\(`Vous êtes blessé/);
  assert.match(app,/if\(injured\) return `Blessé/);
  assert.match(app,/data-training="\$\{attr\}"/);
});

test('4 : repos ne soigne pas deux fois la blessure',()=>{
  assert.match(app,/function restDays\(days\)/);
  assert.doesNotMatch(app,/function restDays[\s\S]{0,400}injury\.days\s*[-=]/);
  const p=makePlayer(); p.injury={type:'Contracture',days:6,severity:'Légère'};
  const state={season:1,week:1,dayIndex:0,dayOfYear:1,player:p,opponents:[makeOpponent(0)],tournaments:[],events:[]};
  advanceWorldDay(state);
  assert.equal(p.injury.days,5);
});

test('5 : inscription bloquée si voyage non finançable',()=>{
  assert.match(app,/travelCostTo\(t\)/);
  assert.match(app,/Fonds insuffisants pour le déplacement/);
  assert.match(app,/travelCostTo\(t\)>p\.money/);
  assert.match(app,/Déplacement trop cher/);
});

test('6 : sauvegardes partiellement corrompues normalisées',()=>{
  const p=makePlayer();
  const raw={
    version:'10.1.0',season:1,week:2,dayIndex:10,
    player:{...p,history:{oops:true},money:'2500',injury:'Entorse',attrs:{...p.attrs,serve:'x',forehand:55}},
    opponents:[makeOpponent(0)],
    tournaments:[{id:'atp-250-lyon',name:'ATP 250 Lyon',week:3,level:'ATP 250',status:'À venir'}],
    events:[{date:'x',text:'Victoire Challenger'}],
    careerObjectives:[{id:'challenger',label:'Remporter un Challenger'},{id:'slam',label:'Remporter un Grand Chelem'}]
  };
  assert.equal(validateSaveData(raw),true);
  const m=migrateSaveData(raw);
  assert.ok(Array.isArray(m.player.history));
  assert.equal(typeof m.player.money,'number');
  assert.ok(Number.isFinite(m.player.money));
  assert.equal(typeof m.player.injury,'object');
  assert.ok(Number.isFinite(m.player.injury.days));
  assert.ok(Number.isFinite(m.player.attrs.serve));
  assert.ok(m.careerObjectives.every(g=>!/Challenger|Grand Chelem/.test(g.label)));
  assert.ok(m.tournaments.every(t=>!/ATP|ITF|Challenger|Masters/.test(t.level||'')));
  assert.match(app,/function money\(n\)\{const v=Math\.round\(Number\(n\)\);return \(Number\.isFinite\(v\)\?v:0\)/);
});

test('7 : objectifs Contender / Majeur exigent un titre',()=>{
  assert.match(app,/trophies\.some\(h=>\/Contender/);
  assert.match(app,/trophies\.some\(h=>\/Majeur/);
  assert.doesNotMatch(app,/g\.id==='challenger'\?p\.stats\.titles/);
  assert.doesNotMatch(app,/g\.id==='slam'\?p\.stats\.titles/);
});

test('8 : prize money par tour + label Dotation totale',()=>{
  const slam={prize:10000000};
  assert.ok(matchPrizeMoney(slam,{win:true,roundReached:2}) > matchPrizeMoney(slam,{win:false,roundReached:2}));
  assert.ok(matchPrizeMoney(slam,{win:false,roundReached:2}) > matchPrizeMoney(slam,{win:false,roundReached:32}));
  assert.ok(matchPrizeMoney(slam,{win:true,qualifying:true}) < matchPrizeMoney(slam,{win:false,roundReached:64}));
  // Win at a non-final round must never pay less than a loss at that same round
  for (const round of [128,64,32,16,8,4]) {
    assert.ok(
      matchPrizeMoney(slam,{win:true,roundReached:round}) >= matchPrizeMoney(slam,{win:false,roundReached:round}),
      `round ${round} win < loss`
    );
  }
  const p=makePlayer(),o=makeOpponent(3),m=createMatch(p,o,'hard',3);
  finishMatchSafely(p,o,m,{strategy:'balanced'});
  const before=p.money;
  applyMatchResult(p,o,m,{name:'Test',prize:1000000,roundReached:32,qualifyingMatch:true});
  assert.ok(p.money-before < 5000);
  assert.match(app,/Dotation totale/);
});

test('9 : négociation sponsor échouée retire l’offre',()=>{
  assert.match(app,/sponsorOfferWithdrawn=true/);
  assert.match(app,/Offre retirée après négociation/);
  assert.match(app,/if\(state\.sponsorOfferWithdrawn\)\{alert\('Aucune offre disponible/);
});

test('10 : pluriel français des jours de blessure',()=>{
  assert.match(app,/function daysLabel\(n\)/);
  assert.match(app,/d<=1\?`\$\{d\} jour`:`\$\{d\} jours`/);
  assert.doesNotMatch(app,/jour\(s\)/);
});

test('11 : circuit fictif WTT — aucune marque réelle dans l’UI',()=>{
  // Migration maps may still list old trademarks as search patterns; UI/data must not.
  for (const src of [html, matchScreen]) {
    assert.doesNotMatch(src,/\bATP\b/);
    assert.doesNotMatch(src,/\bITF\b/);
    assert.doesNotMatch(src,/Masters 1000|United Cup|Laver Cup|Nitto|ROLAND-GARROS|Grand Chelem|Challenger/);
  }
  assert.doesNotMatch(app,/'Race ATP'|ATP Finals|ITF M15|Masters 1000|United Cup|Laver Cup|ROLAND-GARROS/);
  assert.doesNotMatch(app,/label:'Remporter un Challenger'|label:'Remporter un Grand Chelem'/);
  assert.match(matchScreen,/TERRE CENTRALE|COURT PRINCIPAL|COURT DUR/);
  assert.match(app,/Race WTT/);
  assert.match(eng,/WTT Finals/);
  assert.ok(TOURNAMENTS.every(t=>!/ATP|ITF|Challenger|Masters|Grand Chelem|United Cup|Laver|Nitto|Roland/i.test(`${t.name} ${t.level}`)));
});

test('12 : mentions légales accessibles (setup + Réglages)',()=>{
  assert.match(html,/id="setupLegal"/);
  assert.match(html,/<h3>Réglages<\/h3>/);
  assert.match(html,/data-view="legal"/);
  assert.match(app,/view==='legal'/);
  assert.match(app,/function legalBlocks\(/);
  assert.match(app,/if\(!state\)/);
  assert.match(app,/backToSetup/);
  // Lot 11 : plus aucune mention à trous
  assert.doesNotMatch(app,/\[Nom de l'éditeur\]|\[Contact\]|Grok Build/);
  assert.match(app,/Éditeur : <strong>\$\{PUBLISHER\}/); assert.match(app,/Hébergement : GitHub Pages — GitHub, Inc\./);
  assert.match(app,/localStorage/);
  assert.match(app,/Toutes les compétitions et tous les joueurs sont fictifs/);
  assert.match(app,/view==='settings'/); assert.match(html,/data-view="settings"/); assert.doesNotMatch(app,/v==='settings'\)v='legal'/);
});

test('migration 10.1.0 conserve carrière / argent / historique / tournoi actif',()=>{
  const p=makePlayer();
  p.money=123456;
  p.history=[{tournament:'Challenger Lyon',win:true,points:50,prize:1000}];
  p.trophyHistory=[{tournament:'ATP 250 Lyon',level:'ATP 250',season:1}];
  const active={id:'old-atp',week:4,level:'ATP 250',round:16,drawSize:32};
  const migrated=migrateSaveData({
    version:'10.1.0',season:2,week:4,dayIndex:400,player:p,
    opponents:[makeOpponent(0)],tournaments:[{id:'old-atp',name:'ATP 250 Lyon',week:4,level:'ATP 250',status:'En cours'}],
    events:[],activeTournament:active,liveTournamentId:'old-atp'
  });
  assert.equal(migrated.player.money,123456);
  assert.ok(Array.isArray(migrated.player.history));
  assert.match(migrated.player.history[0].tournament,/Contender/);
  assert.match(migrated.player.trophyHistory[0].level,/WTT 250/);
  assert.ok(migrated.activeTournament);
  assert.ok(migrated.tournaments.some(t=>t.level==='Majeur'));
});
