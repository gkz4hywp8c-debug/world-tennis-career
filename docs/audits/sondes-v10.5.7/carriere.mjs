// carrière complète via l'application, matchs point par point
const T=new URL('../../../app/',import.meta.url).href;await import(T+'tests/helpers/tab-loader.mjs');
const {career,makeStorage,openTab,seeded}=await import(T+'tests/helpers/browser.mjs');const {encodeSave}=await import(T+'src/save-codec.js');const E=await import(T+'src/engine.js');const {playPlanToTactics}=await import(T+'src/match-screen.js');
const seed=+process.argv[2],N=+process.argv[3],mode=process.argv[4]||'actif';const LIM=+process.argv[5]||100000;const t0=Date.now();
const s0=career('A','a');s0.week=1;s0.dayIndex=0;s0.dayOfYear=1;const st=makeStorage({seed:{'wtc-v60-career':encodeSave(s0)}});const {api,stop,alerts}=await openTab(st);
const bad={};const flag=(k,x)=>{(bad[k]||=[]).push(x);};const rows=[];let blocked=0,played=0,quit=0;
const nan=(o,p='')=>{for(const k in o){const v=o[k];if(typeof v==='number'&&!Number.isFinite(v))flag('NaN',p+k);}};
await seeded(seed,async()=>{for(let y=1;y<=N&&Date.now()-t0<LIM;y++){let lv={};
 for(let w=0;w<52;w++){let s=api.state;const p=s.player;
  // entraînement + XP
  if(mode==='actif'){if(p.money>1200&&p.energy>70&&!p.injury){const a=['forehand','serve','speed'].sort((x,y)=>p.attrs[x]-p.attrs[y])[0];const b=[...document.querySelectorAll('[data-training]')];api.navigate('training');const el=document.querySelector(`[data-training="${a}"]`);el?.onclick?.();}
   const K=['firstServe','secondServe','power','precision','concentration','return','agility','tactics','backhand','consistency','endurance','mental','serve','forehand','speed'];for(let g=0;g<20;g++){const k=K.sort((x,y)=>p.attrs[x]-p.attrs[y])[0];if(!E.spendSkillXP(p,k).ok)break;}}
  if(!(p.sponsorContract?.remainingWeeks>0)){api.navigate('team');document.querySelector('[data-sponsor-action="accept"]')?.onclick?.();api.notices.length=0;}
  const MO=process.argv[6]||'';if(MO.includes('auto')){api.navigate('tournaments');const q=document.querySelector('#prepStrategy');document.querySelector('[data-prep="strategy"]')?.onclick?.();}else if(p.energy<70){api.navigate('tournaments');document.querySelector('[data-prep="rest"]')?.onclick?.();}
  const race=E.raceLeaderboard(p,s.opponents,s.season).findIndex(x=>x.player)+1;
  const offers=E.weeklyTournamentOffers(s.tournaments,s.week,p.ranking,race).filter(t=>t.category!=='team');
  const t=offers[0];if(t&&t.level.match(/Contender|1000/)&&process.argv[6]==='sans48')0;
  if(t&&p.energy>=72&&!p.injury&&(p.fatigueLoad||0)<65){api.enterTournament(t.id);if(!api.match){blocked++;}
   let g=0;while(api.match&&g++<12){const m=api.match,o=api.currentOpponent;if(!o){flag('sansAdv',t.id);break;}lv[t.level]||=[0,0,0];
    E.finishMatchSafely(p,o,m,{...playPlanToTactics(m.playPlan||'baseline'),strategy:m.strategy||'balanced'});const won=m.winner===0;lv[t.level][won?0:1]++;played++;const rb=p.ranking;
    const act=api.state.activeTournament?.round;api.completeMatch();s=api.state;if(!won&&s.activeTournament)flag('tournoiPasFerme',t.id);
    if(won&&!s.activeTournament)lv[t.level][2]++;api.notices.length=0;s.pendingMatchContinue=null;api.match=null;
    if(!s.activeTournament)break;if(MO.includes('repos')){for(let q=0;q<3&&s.player.energy<90;q++){const wk=s.week;if(s.dayOfYear%7>=6||s.dayOfYear%7===0)break;api.navigate('training');document.querySelector('[data-rest="1"]')?.onclick?.();api.notices.length=0;}}const r=api.startNextTournamentMatch();if(!r.ok){quit++;flag('suite:'+r.reason,t.id);break;}}}
  nan(api.state.player,'p.');if(api.saveStatus!=='primary')flag('save',api.saveStatus);
  api.match=null;const wk=api.state.week;api.advanceWeek();api.notices.length=0;if(api.state.week===wk)flag('semaineBloquee',wk);
  const R=api.state,ids=[R.player,...R.opponents].map(x=>x.ranking).sort((a,b)=>a-b);if(ids.some((v,i)=>v!==i+1))flag('rangs',R.week);
 }
 const s=api.state,p=s.player,a=s.seasonArchive[0];const top=[...s.opponents].sort((a,b)=>a.ranking-b.ranking);
 rows.push({s:y,stress:Math.round(p.stress??20),age:p.age,rang:a.ranking,best:p.bestRanking,pts:a.points,V:a.wins,D:a.losses,titres:a.titles,kE:Math.round(p.money/1000),niv:(['serve','firstServe','secondServe','power','precision','concentration','return','agility','speed','tactics','forehand','backhand','consistency','endurance','mental'].reduce((x,k)=>x+p.attrs[k],0)/15).toFixed(0),nivTop10:(top.slice(0,10).reduce((x,o)=>x+o.level,0)/10).toFixed(0),finales:p.stats.finals,detail:Object.entries(lv).map(([k,v])=>k.replace('WTT ','')+':'+v.join('/')).join(' ')});}
});stop();console.log('graine',seed,mode,process.argv[6]||'simple','matchs',played,'refus',blocked,'anomalies',JSON.stringify(Object.fromEntries(Object.entries(bad).map(([k,v])=>[k,[v.length,v[0]]]))),((Date.now()-t0)/1000).toFixed(0)+'s','stockage',(st.used()/1048576).toFixed(2)+'Mio');
for(const r of rows)console.log(JSON.stringify(r));process.exit();
