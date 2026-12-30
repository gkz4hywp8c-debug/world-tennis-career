const T=new URL('../../../app/',import.meta.url).href;await import(T+'tests/helpers/tab-loader.mjs');
const {career,makeStorage,openTab,seeded}=await import(T+'tests/helpers/browser.mjs');const {encodeSave}=await import(T+'src/save-codec.js');const E=await import(T+'src/engine.js');
// force: set result; k = number of wins before losing (Infinity = title)
async function run(level,wins){const s=career('A','a');const t=E.TOURNAMENTS.find(x=>x.level===level&&x.category!=='team');s.week=t.week;s.dayIndex=(t.week-1)*7;s.dayOfYear=s.dayIndex+1;s.player.money=1e6;
 s.player.pointHistory=[{dayIndex:s.dayIndex,points:9000}];E.rankPlayers(s.player,s.opponents,s.dayIndex);
 const st=makeStorage({seed:{'wtc-v60-career':encodeSave(s)}});const {api,stop,alerts}=await openTab(st);
 const p0=api.state.player.points;const log=[];let title=false;
 await seeded(7,async()=>{api.enterTournament(t.id);let n=0;
 while(api.match&&n<12){const rnd=api.state.activeTournament.round,b=api.state.activeTournament.draw.bracket;const ghosts=b.filter(m=>m.players.some(x=>!x)).length;const inB=b.find(m=>m.players.includes('a'));const real=inB?.players.find(x=>x!=='a')===api.currentOpponent.id;
  const w=n<wins;const m=api.match;m.finished=true;m.winner=w?0:1;m.sets=[0,1].map(()=>({games:w?[6,4]:[4,6],points:[0,0],tiePoints:[0,0],tie:false,winner:w?0:1}));m.pointTotals=[60,50];m.pointNo=110;
  api.completeMatch();const h=api.state.player.history[0];log.push({tour:rnd,matchs:b.length,fantomes:ghosts,advDuTableau:real,label:h.roundLabel,res:w?'V':'D',pts:h.points,prime:h.prize});
  n++;if(!api.state.activeTournament){break;}api.notices.length=0;api.state.pendingMatchContinue=null;api.match=null;const r=api.startNextTournamentMatch();if(!r.ok){log.push(r);break;}}});
 stop();const P=api.state.player;return {level,size:t.drawSize,log,gain:P.points-p0,finales:P.stats.finals,titres:P.stats.titles,moments:api.state.careerMoments.map(m=>m.title),status:api.state.tournaments.find(x=>x.id===t.id).status,events:api.state.events.slice(0,2).map(e=>e.text)};}
const lv=process.argv[2];
const full=await run(lv,99);console.log(lv,'taille',full.size,'TITRE: finales',full.finales,'titres',full.titres,'moments',full.moments.join('|'));console.table(full.log);
const R=[];for(let k=0;k<full.log.length;k++){const r=await run(lv,k);R.push({victoires:k,tourPerdu:r.log.at(-1).tour,label:r.log.at(-1).label,points:r.gain,primePerdant:r.log.at(-1).prime,totalPrimes:r.log.reduce((a,x)=>a+(x.prime||0),0),finalesComptees:r.finales,statut:r.status});}
R.push({victoires:'titre',points:full.gain,totalPrimes:full.log.reduce((a,x)=>a+x.prime,0)});console.table(R);process.exit();
