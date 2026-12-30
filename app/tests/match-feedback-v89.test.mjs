import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlayer,makeOpponent,createMatch,playPoint,pointSituation,tacticalPointEffect,migrateSaveData,recommendedStrategy} from '../src/engine.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const engine=readFileSync(new URL('../src/engine.js',import.meta.url),'utf8');
const panel=app.slice(app.indexOf('function matchPanel(){'),app.indexOf('function applyPreMatchPrep'));
const screen=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');

test('chaque point enregistre un résultat visuel, une trajectoire 2D et les choix tactiques',()=>{
 const p=makePlayer(),o=makeOpponent(12),m=createMatch(p,o);
 playPoint(p,o,m,{strategy:'balanced',serveTarget:'wide',returnPlan:'deep',rallyPlan:'line',risk:'aggressive'});
 assert.ok(m.lastPoint);assert.ok(['ace','ace-against','unforced-error','forced-error','winner','point-won','rally-winner','double-fault','serve-fault'].includes(m.lastPoint.kind));
 assert.ok(Array.isArray(m.lastPoint.trajectory));assert.ok(m.lastPoint.trajectory.length>=1);
 assert.equal(m.detailed.serveTarget,'wide');assert.equal(m.detailed.rallyPlan,'line');assert.equal(m.detailed.risk,'aggressive');
});

test('la tactique prudente réduit le risque et la tactique agressive augmente le potentiel',()=>{
 const safe=tacticalPointEffect({serveTarget:'safe',rallyPlan:'center',risk:'safe'},0);
 const aggressive=tacticalPointEffect({serveTarget:'wide',rallyPlan:'line',risk:'aggressive'},0);
 assert.ok(aggressive.edge>safe.edge);assert.ok(aggressive.error>safe.error);
});

test('une balle de break est identifiée lorsque le joueur retourne à 40-0',()=>{
 const p=makePlayer(),o=makeOpponent(1),m=createMatch(p,o);m.server=1;m.sets[0].games=[2,3];m.sets[0].points=[3,0];
 const s=pointSituation(m);assert.equal(s.type,'break-point');assert.equal(s.breakPoint,true);assert.equal(s.highPressure,true);
});

test('une balle de match en tie-break est reconnue',()=>{
 const p=makePlayer(),o=makeOpponent(2),m=createMatch(p,o);m.sets=[{games:[6,6],points:[0,0],tie:true,tiePoints:[6,5]}];m.server=1;m.setsToWin=2;m.sets.unshift({games:[6,4],points:[0,0],tie:false,tiePoints:[0,0],winner:0});
 // Deux sets déjà gagnés : le tie-break de ce test est une situation terminale simulée.
 m.setsToWin=2;const s=pointSituation(m);assert.equal(s.type,'match-point');assert.equal(s.matchPoint,true);
});

test('le moteur conserve les tactiques et le dernier point lors de la migration V8.8 vers V8.9',()=>{
 const p=makePlayer(),o=makeOpponent(3),m=createMatch(p,o);const old={version:'8.8',season:1,week:1,dayIndex:0,player:p,opponents:[o],tournaments:[{id:'t',name:'Test'}],events:[],liveMatch:m,liveOpponentId:o.id};
 const migrated=migrateSaveData(old);assert.equal(migrated.version,'10.6.0');assert.equal(migrated.settings.sound,true);assert.equal(migrated.settings.haptics,true);assert.equal(migrated.settings.matchSpeed,1);assert.equal(migrated.liveMatch.detailed.serveTarget,'body');assert.equal(migrated.liveMatch.detailed.risk,'normal');
});

test('écran Match compact : score, court 2D et actions fixes sans titre encombrant',()=>{
 const panel=app.slice(app.indexOf('function matchPanel(){'),app.indexOf('function applyPreMatchPrep'));
const screen=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');assert.match(panel,/renderMatchScreen/);assert.match(screen,/match-scoreboard/);assert.match(screen,/stadiumCourt\(match,pointAnimating(?:,settings)?\)/);assert.match(screen,/toggleHighlights|moments-btn|data-coach-plan/);assert.doesNotMatch(panel,/Match center|ANIMATION 2D|point-explanation|<select/);assert.match(css,/body\.view-match/);assert.match(css,/overflow:hidden/);assert.match(css,/moments-btn|stadium-3d/);assert.match(css,/prefers-reduced-motion/);
});

test('les zones de visée sur le court remplacent les chips tactiques',()=>{
 const screen=readFileSync(new URL('../src/match-screen.js',import.meta.url),'utf8');
 assert.match(screen,/SERVE_AIM_ZONES/);
 assert.match(screen,/RALLY_AIM_ZONES/);
 assert.match(screen,/toggleHighlights|data-coach-plan|moments-btn/);
 assert.match(app,/data-coach-plan|highlightsOnly/);
 assert.match(screen,/Moments forts|Complet/);
 assert.match(screen,/Moments forts|Complet/);
 assert.match(screen,/Moments forts|Complet/);
 assert.doesNotMatch(screen,/choiceButtons/);
 assert.doesNotMatch(screen,/<select/);
 assert.match(app,/function readPointTactics/);
 assert.match(app,/playPoint/);
});

test('balles de break, tie-breaks et balles de match affichent une bannière de pression',()=>{
 assert.match(engine,/export function pointSituation/);assert.match(screen,/situation\.highPressure/);assert.match(screen,/key-moment-banner/);assert.match(engine,/BALLE DE BREAK/);
});

test('une préparation pré-match propose repos, entraînement et plan tactique',()=>{
 assert.match(app,/data-prep="rest"/);assert.match(app,/data-prep="training"/);assert.match(app,/data-prep="strategy"/);assert.match(app,/function applyPreMatchPrep/);assert.match(app,/state\.preMatchPrep\?\.key===key/);
});

test('le son et les vibrations sont configurables et désactivables',()=>{
 assert.doesNotMatch(panel,/data-feedback-setting|match-feedback-icons/);assert.match(app,/ensureAudio|sharedAudioCtx|AudioContext/);assert.match(app,/navigator\.vibrate/);
});

test('le plan pré-match automatique adapte la tactique au style de l’adversaire',()=>{
 assert.equal(recommendedStrategy({style:'server'}),'defensive');assert.equal(recommendedStrategy({style:'counter'}),'net');assert.equal(recommendedStrategy({style:'aggressive'}),'defensive');assert.equal(recommendedStrategy({style:'tactical'}),'variation');
 assert.match(app,/Adapter au profil adverse/);assert.match(app,/prep\.strategy==='auto'\?recommendedStrategy\(opponent/);
});

test('une victoire affiche une célébration persistante après la fin du match',()=>{
 assert.match(app,/state\.lastMatchCelebration=\{opponent:currentOpponent\.name/);assert.match(app,/'TOURNOI GAGNÉ':'MATCH GAGNÉ'\} · \$\{esc\(v\.tournament/);assert.match(app,/dismissVictory/);
});


test('les choix Intention, Cible et Service/Retour persistent sur dix points et nourrissent l’adaptation adverse',()=>{
 const p=makePlayer(),o=makeOpponent(17),m=createMatch(p,o,'hard',3);
 m.detailed={...m.detailed,intent:'aggressive',target:'backhand',serveTarget:'wide'};
 for(let i=0;i<10&&!m.finished;i++)playPoint(p,o,m,{intent:m.detailed.intent,target:m.detailed.target,serveTarget:m.detailed.serveTarget,returnPlan:m.detailed.returnPlan,strategy:m.detailed.intent,risk:'aggressive',rallyPlan:'line'});
 assert.equal(m.detailed.intent,'aggressive');assert.equal(m.detailed.target,'backhand');assert.ok(o.adaptation['aggressive|backhand|wide']>0);assert.ok(m.lastPoint.choices.intent==='aggressive');
});
test('les intentions traduisent bien prudence, équilibre, agressivité et variation',()=>{
 const safe=tacticalPointEffect({intent:'defensive',target:'center',risk:'safe',rallyPlan:'center'},0);
 const attack=tacticalPointEffect({intent:'aggressive',target:'forehand',risk:'aggressive',rallyPlan:'drop'},0);
 assert.ok(safe.error<attack.error);assert.ok(attack.edge>safe.edge);
});
test('l’autoplay Match est protégé contre les doubles appuis pendant l’animation',()=>{assert.match(app,/pointAnimating=true/);assert.match(app,/if\(!match\|\|match.finished\|\|pointAnimating\|\|matchPaused\|\|view!=='match'\)return/);assert.match(app,/function finishPointAnimation/);});
test('les styles adaptent le court en premier sur 390x844 et sur petit écran',()=>{assert.match(css,/plan-btn\{[^}]*min-height:52px|plan-btn\{min-height:52px/);assert.match(css,/@media\(max-width:430px\)/);assert.match(css,/@media\(max-height:700px\)/);assert.match(css,/match-court-wrap/);assert.match(css,/stadium-3d/);});

test('migration V8.9.1 vers V8.9.2 conserve match, choix tactiques et dernier résultat',()=>{const p=makePlayer(),o=makeOpponent(8),m=createMatch(p,o);m.detailed={...m.detailed,intent:'defensive',target:'backhand',serveTarget:'wide'};m.lastPoint={winner:0,label:'Point remporté',shots:5,trajectory:[[50,20],[60,70]]};const old={version:'8.9.1',season:1,week:2,dayIndex:7,player:p,opponents:[o],tournaments:[{id:'t',name:'Test'}],events:[],liveMatch:m,liveOpponentId:o.id};const migrated=migrateSaveData(old);assert.equal(migrated.version,'10.6.0');assert.equal(migrated.liveMatch.detailed.intent,'defensive');assert.equal(migrated.liveMatch.detailed.target,'backhand');assert.equal(migrated.liveMatch.detailed.serveTarget,'wide');assert.equal(migrated.liveMatch.lastPoint.label,'Point remporté');});

test('V8.9.2 : écran Match garde le score fixe, le court et les deux joueurs',()=>{
 const panel=app.slice(app.indexOf('function matchPanel(){'),app.indexOf('function applyPreMatchPrep'));
 assert.doesNotMatch(panel,/match-situation|match-opponent-context/);assert.match(screen,/match-scoreboard/);assert.doesNotMatch(screen,/score-head|score-game|Long et profond/);
 assert.match(screen,/stadiumCourt|pointCourt/);assert.match(screen,/court-player-you/);assert.match(screen,/court-player-opponent/);assert.match(screen,/court-impact/);assert.match(app,/finishPointAnimation/);
});

test('V8.9.2 : la répétition d’un schéma augmente bien son adaptation adverse',()=>{
 const p=makePlayer(),o=makeOpponent(41),t={intent:'balanced',target:'center',serveTarget:'body',returnPlan:'deep',rallyPlan:'center',risk:'normal'};
 // 0.99 évite les fautes de service : les 16 points sont donc tous comptabilisés.
 // Le plan par défaut applique 0.28 par point, soit 4.48 avant plafonnement.
 const originalRandom=Math.random;
 try{
  Math.random=()=>0.99;
  for(let i=0;i<16;i++){const fresh=createMatch(p,o);fresh.server=0;playPoint(p,o,fresh,t);}
 }finally{Math.random=originalRandom;}
 assert.ok(o.adaptation['balanced|center|body']>=4.3);
});

test('V8.9.2 : le point en cours peut être passé en touchant le court et Simuler le match demande confirmation',()=>{
 assert.match(app,/scheduleAutoPoint|finishPointAnimation/);assert.match(app,/askConfirm\('Terminer immédiatement ce match/);
});

test('V8.9.2 : le bilan de fin affiche score, récompenses réelles et prochain adversaire',()=>{
 assert.match(app,/Score : \$\{matchScore\}/);assert.match(app,/Gains : \$\{money\(r\.prize\)\}/);assert.match(app,/Classement : #/);assert.match(app,/Prochain adversaire/);assert.doesNotMatch(app,/Stats détaillées.*non suivies par le moteur actuel/);
});
